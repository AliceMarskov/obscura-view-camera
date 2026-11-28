"""Unwrap the castings in maker coordinates and bake their physical lobes in Cycles."""
import math
import bpy
import numpy as np
from bpy_extras.mesh_utils import mesh_linked_uv_islands
from surface_radiance import denoise


CASTINGS = ('Main cast girder','Casting front moulding','Flared pedestal','Upper cast cheeks',
            'Transverse brace','Machined base plate','Cast maker plate','Inset maker plate face',
            'Bronze pivot boss','Pivot nut','Girder head','Pillow bearing')


def bake_foundry(scene, obj, size):
    # Generated coordinates on the fittings describe steel in metres. Keep
    # their object frame intact, and put receiving UVs on an independent layer.
    bpy.ops.object.select_all(action='DESELECT')
    obj.select_set(True)
    bpy.context.view_layer.objects.active=obj
    mesh=obj.data
    charts=mesh.uv_layers.new(name='BakedRadiance')
    mesh.uv_layers.active=charts
    bpy.ops.object.mode_set(mode='EDIT')
    try:
        bpy.ops.mesh.select_all(action='SELECT')
        bpy.ops.uv.smart_project(angle_limit=math.radians(54),island_margin=.003,
                                 area_weight=.25,correct_aspect=False,scale_to_bounds=True)
    finally:
        bpy.ops.object.mode_set(mode='OBJECT')
    # Allocate the highest density to the measured elevation and the exposed
    # upper lip. Side and rear castings still have their own complete charts.
    coords=np.empty((len(mesh.loops),2),np.float32)
    charts=mesh.uv_layers['BakedRadiance']
    charts.data.foreach_get('uv',coords.ravel())
    for island in mesh_linked_uv_islands(mesh):
        faces=[mesh.polygons[i] for i in island]
        area=sum(face.area for face in faces)
        if area<=0:continue
        n=sum((np.asarray(face.normal)*face.area for face in faces),np.zeros(3))/area
        weight=1. if n[1]<-.65 else .85 if n[2]>.65 else .51
        loops=np.array([i for face in faces for i in face.loop_indices])
        middle=coords[loops].mean(axis=0)
        coords[loops]=middle+(coords[loops]-middle)*weight
    charts.data.foreach_set('uv',coords.ravel())
    bpy.ops.object.mode_set(mode='EDIT')
    try:
        bpy.ops.uv.select_all(action='SELECT')
        bpy.ops.uv.pack_islands(rotate=True,rotate_method='CARDINAL',scale=True,
                                margin_method='FRACTION',margin=.003,shape_method='CONCAVE')
    finally:
        bpy.ops.object.mode_set(mode='OBJECT')
    target=bpy.data.images.new('Foundry linear pass',size,size,alpha=False,float_buffer=True)
    target.colorspace_settings.name='Non-Color'
    targets=[]
    for mat in set(mesh.materials):
        if mat is None:continue
        node=mat.node_tree.nodes.new('ShaderNodeTexImage')
        node.image=target
        mat.node_tree.nodes.active=node
        targets.append((mat,node))
    scene.camera=bpy.data.objects['wide']
    scene.render.bake.view_from='ACTIVE_CAMERA'
    saved=scene.cycles.samples
    scene.cycles.samples=max(saved,96)
    def component(kind, filters=()):
        bpy.ops.object.bake(type=kind,pass_filter=set(filters),target='IMAGE_TEXTURES',
                            uv_layer='BakedRadiance',normal_space='OBJECT',
                            margin=6,margin_type='EXTEND',use_clear=True)
        rgba=np.empty(size*size*4,np.float32)
        target.pixels.foreach_get(rgba)
        return rgba.reshape(size,size,4)[:,:,:3].copy()
    try:
        # Cycles' colour pass includes closure weights. The matte contribution
        # is its product with the separately filtered direct and bounced light.
        # The glossy pass carries the reference-angle reflection and its colour.
        diffuse=component('DIFFUSE',['COLOR'])
        normal=component('NORMAL')*2-1
        lighting=component('DIFFUSE',['DIRECT','INDIRECT'])
        glossy=denoise(component('GLOSSY',['DIRECT','INDIRECT','COLOR']),normal,diffuse)
        # The small solar disc casts repeatable, high-frequency shadows in the
        # iron's pores. Preserve this direct pass before filtering the skylight
        # and bounce; otherwise a denoiser erases the casting's shallow relief.
        background=scene.world.node_tree.nodes.get('Background').inputs['Strength']
        strength=background.default_value
        try:
            background.default_value=0
            scene.cycles.samples=24
            sun=component('DIFFUSE',['DIRECT'])
        finally:
            background.default_value=strength
        bounce=denoise(np.maximum(0,lighting-sun),normal,diffuse)
        return diffuse*(sun+bounce)+glossy
    finally:
        scene.cycles.samples=saved
        for mat,node in targets:
            mat.node_tree.nodes.remove(node)
        bpy.data.images.remove(target)
