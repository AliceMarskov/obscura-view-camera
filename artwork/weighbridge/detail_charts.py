"""Surface charts for the clerk's papers, workwear and long painted sill."""
import math

import bmesh
import bpy
import numpy as np
from mathutils import Vector
from surface_radiance import denoise


def _sill_uv(obj, width, height):
    # Split the two long timbers at mid-span, preserving all original points
    # and normals. Both halves can now use almost the entire texture width.
    mesh=obj.data
    bm=bmesh.new(); bm.from_mesh(mesh)
    bmesh.ops.bisect_plane(bm,geom=list(bm.verts)+list(bm.edges)+list(bm.faces),
                          dist=1e-7,plane_co=(.145,0,0),plane_no=(1,0,0))
    bm.to_mesh(mesh); bm.free(); mesh.update()
    part=mesh.attributes.get('SillTimber')
    if part is None: raise ValueError('Missing sill timber identities')
    points=np.array([v.co[:] for v in mesh.vertices])
    # Broad facets including the chamfer share continuous projections. The
    # concealed underside and back keep separate, lower-density allocations.
    by_chart={}
    for face in mesh.polygons:
        normal=np.array(face.normal[:])
        axis=int(abs(normal).argmax())
        sign=1 if normal[axis]>0 else -1
        side=int(face.center.x>.145) if axis!=0 else 0
        label=(part.data[face.index].value,axis,sign,side)
        by_chart.setdefault(label,[]).append(face.index)
    layer=mesh.uv_layers.new(name='BakedRadiance')
    uvs=np.empty((len(mesh.loops),2),np.float32)
    charts=[]
    for (piece,axis,sign,side),ids in by_chart.items():
        axes=(1,2) if axis==0 else (0,2) if axis==1 else (0,1)
        polygons=[mesh.polygons[i] for i in ids]
        loops=[i for face in polygons for i in face.loop_indices]
        vertex_ids=[v for face in polygons for v in face.vertices]
        xy=points[vertex_ids][:,axes]
        span=xy.max(axis=0)-xy.min(axis=0)
        relative=(xy-xy.min(axis=0))/np.maximum(1e-8,span)
        # Ends/undersides are usually occluded, but remain photographable.
        density=.26 if (axis==1 and sign>0) or (axis==2 and sign<0) else 1
        charts.append((loops,relative,span,density))
    pad=7
    def pack(density):
        rectangles=[]
        for i,(_,_,span,weight) in enumerate(charts):
            w,h=np.maximum(3,np.ceil(span*density*weight)).astype(int)
            if w+2*pad>width: return None
            rectangles.append((w,h,i))
        rectangles.sort(key=lambda r:(-r[1],-r[0]))
        x=y=row=0; positions=[]
        for w,h,i in rectangles:
            if x+w+2*pad>width: x=0; y+=row; row=0
            if y+h+2*pad>height: return None
            positions.append((i,x+pad,y+pad,w,h))
            x+=w+2*pad; row=max(row,h+2*pad)
        return positions
    low,high=1.,4000.
    for _ in range(18):
        mid=(low+high)/2
        if pack(mid) is None: high=mid
        else: low=mid
    for i,x,y,w,h in pack(low):
        loops,rel,_,_=charts[i]
        uvs[loops]=(np.array([x+.5,y+.5])+rel*np.array([w-1,h-1]))/[width,height]
    print('Sill exposed facet millimetres per texel:',1000/low,flush=True)
    layer.data.foreach_set('uv',uvs.ravel())
    return layer.name


def detail_chart(obj,key,width,height):
    mesh=obj.data
    if key=='sill':return _sill_uv(obj,width,height)
    if key=='ticket':
        original=mesh.uv_layers['TicketPaper']
        uvs=np.empty((len(mesh.loops),2),np.float32)
        original.data.foreach_get('uv',uvs.ravel())
        # Keep texture filtering and the upper leaves' curled boundaries clear
        # of the outside of the map. The material still uses the original UV.
        dest=mesh.uv_layers.new(name='BakedRadiance')
        dims=np.array([width,height],np.float32)
        dest.data.foreach_set('uv',((5.5+uvs*(dims-11))/dims).ravel())
        return dest.name
    charts=mesh.uv_layers.new(name='BakedRadiance')
    mesh.uv_layers.active=charts
    bpy.ops.object.mode_set(mode='EDIT')
    try:
        bpy.ops.mesh.select_all(action='SELECT')
        bpy.ops.uv.smart_project(angle_limit=math.radians(66),island_margin=.0035,
                                 area_weight=.6,correct_aspect=False,scale_to_bounds=True)
    finally:
        bpy.ops.object.mode_set(mode='OBJECT')
    return 'BakedRadiance'


def detail_radiance(scene,obj,key,size,samples):
    """Denoise incoming light before applying the undenoised ink and fibers."""
    width,height=size
    bpy.ops.object.select_all(action='DESELECT');obj.select_set(True)
    bpy.context.view_layer.objects.active=obj
    uv=detail_chart(obj,key,width,height)
    image=bpy.data.images.new('Daylight on '+key,width,height,float_buffer=True,alpha=False)
    image.colorspace_settings.name='Non-Color'
    targets=[]
    for mat in set(obj.data.materials):
        if not mat:continue
        nodes=mat.node_tree.nodes
        old=nodes.active
        tex=nodes.new('ShaderNodeTexImage');tex.image=image;nodes.active=tex
        targets.append((nodes,old,tex))
    def component(kind,filters):
        bpy.ops.object.bake(type=kind,pass_filter=set(filters),target='IMAGE_TEXTURES',
                            uv_layer=uv,margin=6,margin_type='EXTEND',use_clear=True)
        out=np.empty(width*height*4,np.float32);image.pixels.foreach_get(out)
        return out.reshape(height,width,4)[:,:,:3].copy()
    old_camera,old_samples=scene.camera,scene.cycles.samples
    try:
        scene.camera=scene.objects.get('Study.camera.desk') or old_camera
        scene.render.bake.view_from='ACTIVE_CAMERA'
        scene.cycles.samples=1
        albedo=component('DIFFUSE',{'COLOR'})
        scene.cycles.samples=max(samples,96)
        diffuse=denoise(component('DIFFUSE',{'DIRECT','INDIRECT'}))
        result=albedo*diffuse
        del diffuse
        glossy=denoise(component('GLOSSY',{'COLOR','DIRECT','INDIRECT'}),albedo=albedo)
        result+=glossy
        if not np.isfinite(result).all() or result.max()<=0:
            raise ValueError(f'Invalid {key} radiance')
        return result
    finally:
        scene.cycles.samples=old_samples;scene.camera=old_camera
        for nodes,old,tex in targets:
            nodes.remove(tex);nodes.active=old
        bpy.data.images.remove(image)
