"""Bake camera-independent surface coordinates and sample the verified camera radiance.

The original Cycles scene supplies sharp, scene-linear appearance and position passes.
Position agreement rejects occluded points. The general UV/corner bake covers surfaces
outside all reference views. The renderer still projects and focuses real geometry.
"""
import ctypes as ct
from pathlib import Path
import bpy
import numpy as np
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view


def denoise(rgb,normal=None,albedo=None):
    # Use the same Intel Open Image Denoise bundled with Blender's Cycles.
    import os
    dll_dir=Path(bpy.app.binary_path).parent/'blender.shared'
    lib=ct.CDLL(str(dll_dir/'OpenImageDenoise.dll')) if os.name=='nt' else ct.CDLL('libOpenImageDenoise.so')
    v=ct.c_void_p; u=ct.c_size_t; i=ct.c_int; s=ct.c_char_p; b=ct.c_bool
    apis={'oidnNewDevice':(v,[i]),'oidnCommitDevice':(None,[v]),'oidnNewFilter':(v,[v,s]),
        'oidnSetSharedFilterImage':(None,[v,s,v,i,u,u,u,u,u]),'oidnSetFilterBool':(None,[v,s,b]),
        'oidnCommitFilter':(None,[v]),'oidnExecuteFilter':(None,[v]),'oidnReleaseFilter':(None,[v]),
        'oidnReleaseDevice':(None,[v]),'oidnGetDeviceError':(i,[v,ct.POINTER(s)])}
    for name,(r,p) in apis.items():
        fn=getattr(lib,name);fn.argtypes=p;fn.restype=r
    rgb=np.ascontiguousarray(rgb,np.float32);res=np.empty_like(rgb)
    dev=lib.oidnNewDevice(1);lib.oidnCommitDevice(dev);f=lib.oidnNewFilter(dev,b'RT')
    h,w=rgb.shape[:2]
    lib.oidnSetSharedFilterImage(f,b'color',rgb.ctypes.data,3,w,h,0,0,0)
    if normal is not None:
        normal=np.ascontiguousarray(normal,np.float32)
        lib.oidnSetSharedFilterImage(f,b'normal',normal.ctypes.data,3,w,h,0,0,0)
    if albedo is not None:
        albedo=np.ascontiguousarray(albedo,np.float32)
        lib.oidnSetSharedFilterImage(f,b'albedo',albedo.ctypes.data,3,w,h,0,0,0)
    lib.oidnSetSharedFilterImage(f,b'output',res.ctypes.data,3,w,h,0,0,0)
    lib.oidnSetFilterBool(f,b'hdr',True);lib.oidnCommitFilter(f);lib.oidnExecuteFilter(f)
    err=s();code=lib.oidnGetDeviceError(dev,ct.byref(err))
    lib.oidnReleaseFilter(f);lib.oidnReleaseDevice(dev)
    if code:raise RuntimeError(err.value)
    return np.maximum(res,0)

def read_pass(path):
    img=bpy.data.images.load(str(path),check_existing=False)
    a=np.empty(len(img.pixels),np.float32);img.pixels.foreach_get(a)
    rgb=a.reshape(img.size[1],img.size[0],4)[:,:,:3].copy()
    bpy.data.images.remove(img)
    return rgb

def capture_views(scene,folder,reuse=False):
    folder.mkdir(exist_ok=True,parents=True)
    # All composited files written here are raw linear EXR. Drop the proof
    # image's display transform if a saved master has one.
    scene.use_nodes=True
    scene.render.use_compositing=True
    nodes=scene.node_tree.nodes;nodes.clear()
    links=scene.node_tree.links
    layer=nodes.new('CompositorNodeRLayers')
    comp=nodes.new('CompositorNodeComposite');links.new(layer.outputs['Image'],comp.inputs['Image'])
    scene.view_layers[0].use_pass_position=True
    out=nodes.new('CompositorNodeOutputFile');out.base_path=str(folder)
    out.format.file_format='OPEN_EXR';out.format.color_mode='RGB';out.format.color_depth='32'
    links.new(layer.outputs['Position'],out.inputs[0])
    scene.render.image_settings.file_format='OPEN_EXR';scene.render.image_settings.color_mode='RGB'
    scene.render.image_settings.color_depth='32'
    old_spp=scene.cycles.samples
    scene.cycles.samples=max(160,old_spp)
    scene.cycles.use_denoising=True;scene.cycles.use_adaptive_sampling=True
    scene.cycles.adaptive_threshold=.013
    glass=bpy.data.objects['WB.window.clear.glass']
    glass.visible_camera=False
    sources=[]
    study=scene.objects.get('Study.camera.beam')
    wide=scene.objects['Study.camera.wide'] if study else scene.objects['wide']
    yard=scene.objects['Study.camera.yard'] if study else scene.objects['standard']
    detail=study or scene.objects['detail']
    close=detail.copy()
    close.data=detail.data.copy()
    scene.collection.objects.link(close)
    # Photograph the same rays as the ground-glass loupe, with four times
    # the linear sampling density. Film shift is measured in gate widths.
    zoom=4
    close.data.lens=detail.data.lens*zoom
    if study:
        poise=scene.objects['Poise cheek']
        center=sum((poise.matrix_world @ Vector(p) for p in poise.bound_box),Vector())/8
        projected=world_to_camera_view(scene,detail,center)
        px,py=projected.x,projected.y
    else:
        px,py=.355,1-.418
    close.data.shift_x=zoom*(detail.data.shift_x+px-.5)
    close.data.shift_y=zoom*(detail.data.shift_y+(py-.5)*round(1792*.8)/1792)
    views=[('wide',wide),('standard',yard),('detail',detail)]
    if study:
        views.append(('desk',scene.objects['Study.camera.desk']))
    views.append(('detail-loupe',close))
    for key,cam in views:
        scene.camera=cam
        cam.data.dof.use_dof=False
        scene.render.resolution_x=1792
        scene.render.resolution_y=round(1792*.8)
        scene.render.resolution_percentage=100
        out.file_slots[0].path='position-'+key+'-'
        col=folder/(key+'.exr')
        pos=folder/('position-'+key+'-'+str(scene.frame_current).zfill(4)+'.exr')
        scene.render.filepath=str(col)
        bpy.context.view_layer.update()
        matrix=cam.calc_matrix_camera(bpy.context.evaluated_depsgraph_get(),x=scene.render.resolution_x,y=scene.render.resolution_y)@cam.matrix_world.inverted()
        if not (reuse and col.exists() and pos.exists()):
            bpy.ops.render.render(write_still=True)
        sources.append((read_pass(col),read_pass(pos),np.asarray(matrix,dtype=np.float32),np.array(cam.location,np.float32)))
    scene.camera=detail
    camera_data=close.data
    bpy.data.objects.remove(close,do_unlink=True)
    bpy.data.cameras.remove(camera_data)
    scene.cycles.samples=old_spp;scene.cycles.use_denoising=False;scene.cycles.use_adaptive_sampling=False
    scene.render.use_compositing=False
    glass.visible_camera=True
    return sources

def sample(points,normals,base,sources):
    """Project by world position; one sampled surface must agree in depth."""
    out=base.copy()
    # Process in strips to keep float buffer residency low on laptops.
    for first in range(0,len(points),45000):
        stop=min(first+45000,len(points))
        P=points[first:stop];N=normals[first:stop]
        best=np.zeros(len(P),np.float32)
        result=out[first:stop]
        for rgb,pos,m,origin in sources:
            h,w=rgb.shape[:2]
            clip=P@m[:,:3].T+m[:,3]
            depth=clip[:,3]
            xy=(clip[:,:2]/np.maximum(depth,.001)[:,None]*.5+.5)*[w,h]-.5
            x=xy[:,0];y=xy[:,1]
            towards=origin-P
            facing=(towards*N).sum(axis=1)/np.maximum(.00001,np.linalg.norm(towards,axis=1))
            pix_per_m=np.linalg.norm(m[0,:3])*.5*w/np.maximum(.001,depth)
            priority=np.maximum(facing,.05)*pix_per_m
            use=(depth>.04)&(x>1)&(y>1)&(x<w-2)&(y<h-2)&(facing>-.04)&(priority>best)
            ix=np.flatnonzero(use)
            if not len(ix):continue
            u=x[ix];v=y[ix]
            x0=np.floor(u).astype(int);y0=np.floor(v).astype(int)
            fracx=u-x0;fracy=v-y0
            total=np.zeros(len(ix),np.float32);value=np.zeros((len(ix),3),np.float32)
            # Increase the depth tolerance on glancing views, bounded to avoid
            # stamping the window frame or the balance onto the distant yard.
            tol=np.clip(2.5/(pix_per_m[ix]*np.clip(facing[ix],.15,1)),.0012,.10)
            for ox,oy,weight in [(0,0,(1-fracx)*(1-fracy)),(1,0,fracx*(1-fracy)),(0,1,(1-fracx)*fracy),(1,1,fracx*fracy)]:
                footprint=pos[y0+oy,x0+ox]-P[ix]
                good=np.einsum('ij,ij->i',footprint,footprint)<tol**2
                weight=weight*good
                value+=rgb[y0+oy,x0+ox]*weight[:,None]
                total+=weight
            ok=total>.18
            result[ix[ok]]=value[ok]/total[ok,None]
            best[ix[ok]]=priority[ix[ok]]
    return out
