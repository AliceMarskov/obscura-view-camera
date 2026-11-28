"""Cycles diffuse-indirect bake of the actual workshop in metres.

blender -b --factory-startup --python-exit-code 1 -P artwork/lamp/bake-return.py -- SURVEY
Use --closed for a shutter, --white-wall to uncover the plaster, or
--no-cutter to remove the rear window flag. --meter-direct also records
the direct daylight, independently of the interactive renderer.
"""
import json
from pathlib import Path
import sys
import bpy
import numpy as np
from mathutils.kdtree import KDTree

args=sys.argv[sys.argv.index('--')+1:]
folder=Path(args[0]).resolve()
stock=Path(__file__).resolve().parents[2]/'public/scenery'
survey=json.loads((folder/'set.json').read_bytes())
variant=next((name for name in ('closed','white-wall','no-cutter') if '--'+name in args),'daylight')
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
scene.render.engine='CYCLES'
scene.cycles.samples=384
scene.cycles.max_bounces=6
scene.cycles.diffuse_bounces=4
scene.cycles.use_adaptive_sampling=False
prefs=bpy.context.preferences.addons['cycles'].preferences
for backend in ('OPTIX','CUDA'):
    try:
        prefs.compute_device_type=backend
        prefs.refresh_devices()
        if any(d.type==backend for d in prefs.devices):
            for d in prefs.devices:d.use=d.type==backend
            scene.cycles.device='GPU'
            break
    except TypeError:
        continue
scene.world=bpy.data.worlds.new('Enclosed studio')
scene.world.use_nodes=True
scene.world.node_tree.nodes['Background'].inputs['Strength'].default_value=0
texture_means={}
def mean_texture(name):
    if not name:return np.ones(3)
    if name not in texture_means:
        image=bpy.data.images.load(str(stock/name))
        if name=='lamp-linen-cloth.webp':image.alpha_mode='CHANNEL_PACKED'  # Alpha stores pile compression.
        pixels=np.empty(4*image.size[0]*image.size[1],np.float32)
        image.pixels.foreach_get(pixels)
        pixels=pixels.reshape(-1,4)
        if name=='lamp-linen-cloth.webp':
            yarn=bpy.data.images.load(str(stock/'lamp-linen-field.webp'))
            yarn.alpha_mode='CHANNEL_PACKED';yarn.colorspace_settings.name='Non-Color'
            weave=np.empty(4*yarn.size[0]*yarn.size[1],np.float32)
            yarn.pixels.foreach_get(weave)
            # Same unresolved yarn colour as the interactive BRDF, averaged
            # over a complete weave repeat at each macro compression value.
            # Blender's bottom-up rows begin with the overflow strip. The
            # square field above it stores linear yarn reflectance in green.
            start=4*yarn.size[0]*(yarn.size[1]-yarn.size[0])
            tone=.09+2.40*weave[start+1::4].mean(dtype=np.float64)
            pixels[:,:3]*=(1+(tone-1)*(.60+.40*pixels[:,3:4]))
            bpy.data.images.remove(yarn)
        texture_means[name]=pixels[:,:3].mean(axis=0,dtype=np.float64)
        bpy.data.images.remove(image)
    return texture_means[name]

window=survey['lampWindow']
wx,wy,wz=window['center']
for pane in survey['windowPanes']:
    bpy.ops.mesh.primitive_plane_add(size=1,location=(wx*.001,(pane['x']-wz)*.001,(wy+pane['y'])*.001))
    opening=bpy.context.object
    # Local X runs along Blender +Y, local Y along +Z, outward normal +X.
    opening.rotation_mode='QUATERNION'
    opening.rotation_quaternion=(.5,.5,.5,.5)
    opening.scale=(pane['width']*.001,pane['height']*.001,1)
    m=bpy.data.materials.new('Outdoor light through glass')
    m.use_nodes=True;nodes=m.node_tree.nodes
    emission=nodes.new('ShaderNodeEmission')
    emission.inputs['Color'].default_value=(*pane['chroma'],1)
    emission.inputs['Strength'].default_value=0 if variant=='closed' else window['radiance']*pane['sky']
    # Emission is one-sided, just as each rectangular light is in the viewer.
    mix=nodes.new('ShaderNodeMixShader');black=nodes.new('ShaderNodeBsdfDiffuse')
    black.inputs['Color'].default_value=(0,0,0,1)
    links=m.node_tree.links
    links.new(nodes.new('ShaderNodeNewGeometry').outputs['Backfacing'],mix.inputs[0])
    links.new(emission.outputs[0],mix.inputs[1]);links.new(black.outputs[0],mix.inputs[2])
    links.new(mix.outputs[0],nodes['Material Output'].inputs['Surface'])
    opening.data.materials.append(m)

# Weld corners with the same shading normal for sampling, then return each
# value to its original WebGL vertex. Hard creases keep independent samples.
positions=[];normals=[];faces=[];materials=[];ranges=[]
vertex_base=0
with (folder/'geometry.bin').open('rb') as file:
    for s in survey['surfaces']:
        count=s['count']
        p=np.fromfile(file,'<f4',count*3).reshape(-1,3)
        n=np.fromfile(file,'<f4',count*3).reshape(-1,3)
        indices=np.fromfile(file,'<u4',s['indices']).reshape(-1,3)
        a,b,c=p[indices].transpose((1,0,2))
        indices=indices[np.linalg.norm(np.cross(b-a,c-a),axis=1)>1e-13]
        keys=np.column_stack((np.rint(p*1e7),np.rint(n*1e5))).astype(np.int32)
        _,first,back=np.unique(keys,axis=0,return_index=True,return_inverse=True)
        back=back.ravel()
        # A lathe can end in a zero-area ring. Cycles' point baker needs
        # a real incident triangle for each vertex in the bake target.
        used=np.unique(back[indices])
        remap=np.full(len(first),-1,np.int32);remap[used]=np.arange(len(used))
        detached=np.flatnonzero(remap<0)
        if len(detached):
            tree=KDTree(len(used))
            for i,idx in enumerate(first[used]):tree.insert(p[idx],i)
            tree.balance()
            for idx in detached:remap[idx]=tree.find(p[first[idx]])[1]
        positions.append(p[first[used]]);normals.append(n[first[used]])
        faces.append(remap[back[indices]]+vertex_base)
        ranges.append(remap[back]+vertex_base)
        vertex_base+=len(used)
        materials.append(np.full(len(indices),len(materials),np.int32))
    assert file.read(1)==b''
mesh=bpy.data.meshes.new('Workshop receivers')
mesh.from_pydata(np.concatenate(positions).tolist(),[],np.concatenate(faces).tolist())
mesh.update()
mesh.validate()
obj=bpy.data.objects.new('Lamp bench and studio',mesh)
scene.collection.objects.link(obj)
mesh.polygons.foreach_set('use_smooth',np.ones(len(mesh.polygons),bool))
mesh.normals_split_custom_set_from_vertices(np.concatenate(normals).tolist())
for s in survey['surfaces']:
    m=bpy.data.materials.new(s['name']);m.use_nodes=True
    node=m.node_tree.nodes.get('Principled BSDF')
    rgb=np.array(s['colour'])*mean_texture(s['file'])
    if (variant,s['name']) in {('white-wall','lamp.black-cloth'),('no-cutter','lamp.window.cutter')}:
        clear=m.node_tree.nodes.new('ShaderNodeBsdfTransparent')
        m.node_tree.links.new(clear.outputs[0],m.node_tree.nodes['Material Output'].inputs['Surface'])
    node.inputs['Base Color'].default_value=(*np.clip(rgb,0,1),1)
    node.inputs['Roughness'].default_value=s['roughness']
    # Keep a measurable diffuse closure on a bare metal transport proxy.
    # The runtime BRDF suppresses diffuse at metalness one.
    node.inputs['Metallic'].default_value=min(.98,s['metalness'])
    if s['transmission']:
        node.inputs['Transmission Weight'].default_value=s['transmission']
        node.inputs['IOR'].default_value=s['ior']
        node.inputs['Base Color'].default_value=(*s['attenuation'],1)
    mesh.materials.append(m)
mesh.polygons.foreach_set('material_index',np.concatenate(materials))
attr=mesh.color_attributes.new('Local diffuse return','FLOAT_COLOR','POINT')
mesh.color_attributes.active_color=attr
bpy.ops.object.select_all(action='DESELECT')
obj.select_set(True);bpy.context.view_layer.objects.active=obj
bpy.ops.object.bake(type='DIFFUSE',pass_filter={'INDIRECT'},target='VERTEX_COLORS')
values=np.empty((len(mesh.vertices),4),np.float32)
attr.data.foreach_get('color',values.ravel())
light=values[:,:3]
assert np.isfinite(light).all() and (light>=0).all()
if variant=='closed':assert light.max()<1e-6
else:assert np.quantile(light,.95)>.015
np.save(folder/(variant+'.npy'),np.concatenate([light[r] for r in ranges]))
print('Baked',variant,len(light),'surface sites. Median / 95th percentile',np.quantile(light,[.5,.95]))
if '--meter-direct' in args:
    bpy.ops.object.bake(type='DIFFUSE',pass_filter={'DIRECT'},target='VERTEX_COLORS')
    attr.data.foreach_get('color',values.ravel())
    np.save(folder/(variant+'-direct.npy'),np.concatenate([values[r,:3] for r in ranges]))
