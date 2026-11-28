"""Elevations of the actual fired and pointed surfaces under the scene lighting."""
from pathlib import Path
import bpy
import bmesh
import numpy as np
from mathutils import Matrix, Vector
from surface_radiance import read_pass


SIZE=(3840,1856)
# Chart origins, camera film widths and elevation centres. Physical margins
# on either side of a chart boundary keep mip transitions on real masonry.
TILES=[
    ('door',-3.444,3.04,1.36,3216,1584,8,8,False),
    ('east',3.00,13.025,1.36,1800,576,3256,8,True),
    ('boundary',-27.025,-3.397,.55,3200,220,8,1624,False),
]


def masonry_frame(scene):
    anchor = scene.objects.get('Study.warehouse.texture.frame')
    return anchor.matrix_world.copy() if anchor else Matrix.Identity(4)


def pointed_colour(rgb,visible,factor=4):
    """Only exposed mortar contributes. Fill unseen backing from its nearest
    scale in the pyramid so grazing pixels/mip levels retain the joint colour.
    """
    h,w=visible.shape
    weight=visible.astype(np.float32)
    total=(rgb*weight[:,:,None]).reshape(h//factor,factor,w//factor,factor,3).sum(axis=(1,3))
    weight=weight.reshape(h//factor,factor,w//factor,factor).sum(axis=(1,3))
    pyramid=[(total,weight)]
    while min(weight.shape)>1:
        ph=weight.shape[0]%2;pw=weight.shape[1]%2
        a=np.pad(total,((0,ph),(0,pw),(0,0)),mode='edge')
        b=np.pad(weight,((0,ph),(0,pw)),mode='edge')
        h,w=b.shape
        total=a.reshape(h//2,2,w//2,2,3).sum(axis=(1,3))
        weight=b.reshape(h//2,2,w//2,2).sum(axis=(1,3))
        pyramid.append((total,weight))
    fallback=pyramid[0][0].sum(axis=(0,1))/max(1,pyramid[0][1].sum())
    rebuilt=np.broadcast_to(fallback,total.shape)
    for total,weight in reversed(pyramid):
        if rebuilt.shape!=total.shape:
            rebuilt=rebuilt.repeat(2,axis=0).repeat(2,axis=1)[:weight.shape[0],:weight.shape[1]]
        rebuilt=np.where(weight[:,:,None]>0,total/np.maximum(weight[:,:,None],1),rebuilt)
    return rebuilt


def capture_masonry(scene,folder,reuse=False):
    folder.mkdir(parents=True,exist_ok=True)
    settings=scene.render
    # The thin brick returns, projecting lintels, coping and downpipes all
    # still cast shadows and bounce sunlight. Suppress only their camera rays.
    visibility={o:o.visible_camera for o in scene.objects if o.type in ('MESH','CURVE','FONT')}
    indices={o:o.pass_index for o in visibility}
    for o in visibility:
        mortar=o.name in ('WB.store.front.masonry','WB.yard.boundary.masonry')
        o.visible_camera=mortar or o.name.startswith(('WB.store.brick.','WB.store.joint.'))
        o.pass_index=2 if mortar else 1 if o.name.startswith('WB.store.brick.') else 3
    layer=scene.view_layers[0]
    old_camera=scene.camera
    samples=scene.cycles.samples
    scene.cycles.samples=max(samples,96)
    scene.cycles.use_denoising=True
    scene.cycles.use_adaptive_sampling=True
    setting=layer.use_pass_object_index
    layer.use_pass_object_index=True
    scene.use_nodes=True
    settings.use_compositing=True
    nodes=scene.node_tree.nodes
    nodes.clear()
    render=nodes.new('CompositorNodeRLayers')
    comp=nodes.new('CompositorNodeComposite')
    scene.node_tree.links.new(render.outputs['Image'],comp.inputs['Image'])
    ids=nodes.new('CompositorNodeOutputFile')
    ids.base_path=str(folder)
    ids.format.file_format='OPEN_EXR';ids.format.color_mode='RGB';ids.format.color_depth='32'
    scene.node_tree.links.new(render.outputs['IndexOB'],ids.inputs[0])
    data=bpy.data.cameras.new('Pointing and fired faces')
    data.type='ORTHO';data.sensor_fit='HORIZONTAL';data.clip_start=.01
    cam=bpy.data.objects.new(data.name,data)
    scene.collection.objects.link(cam)
    frame=masonry_frame(scene)
    cam.rotation_euler=(frame.to_quaternion() @ Vector((0,1,0))).to_track_quat('-Z','Y').to_euler()
    scene.camera=cam
    brick=np.zeros((SIZE[1],SIZE[0],3),np.float32)
    mortar=np.zeros((SIZE[1]//4,SIZE[0]//4,3),np.float32)
    try:
        for name,x0,x1,zc,w,h,left,bottom,rotate in TILES:
            data.ortho_scale=x1-x0
            cam.location=frame @ Vector(((x0+x1)/2,11.5,zc))
            settings.resolution_x=w;settings.resolution_y=h;settings.resolution_percentage=100
            col=folder/(name+'.exr')
            tags=folder/(name+'-ids-'+str(scene.frame_current).zfill(4)+'.exr')
            settings.filepath=str(col);ids.file_slots[0].path=name+'-ids-'
            if not (reuse and col.exists() and tags.exists()):
                bpy.ops.render.render(write_still=True)
            rgb=read_pass(col)
            mask=read_pass(tags)[:,:,0]
            seen=np.abs(mask-2)<.1
            if np.count_nonzero(seen)<100:raise ValueError('Missing mortar mask in '+name)
            # Restrict reconstructed joint colour to mortar. Adjacent brick
            # colour must not enter the thin joint through an antialiased edge.
            interior=seen.copy()
            for axis in (0,1):
                interior &= np.roll(seen,1,axis=axis)&np.roll(seen,-1,axis=axis)
            if interior.sum()<seen.sum()*.06:interior=seen
            joints=pointed_colour(rgb,interior)
            for dest,src,scale in ((brick,rgb,1),(mortar,joints,4)):
                if rotate:src=np.rot90(src)
                y=bottom//scale;x=left//scale
                dest[y:y+src.shape[0],x:x+src.shape[1]]=src
    finally:
        for o,vis in visibility.items():o.visible_camera=vis;o.pass_index=indices[o]
        scene.camera=old_camera
        bpy.data.objects.remove(cam,do_unlink=True);bpy.data.cameras.remove(data)
        scene.cycles.samples=samples;scene.cycles.use_adaptive_sampling=False;scene.cycles.use_denoising=False
        settings.use_compositing=False;layer.use_pass_object_index=setting
    return {'facade':brick,'mortar':mortar}


def map_masonry(obj):
    mesh=obj.data
    frame=masonry_frame(bpy.context.scene)
    inverse=np.array(frame.inverted(),np.float32)
    # The door surround gets more samples per metre. Cut the actual polygons
    # at that transition, so UV interpolation never crosses between charts.
    bm=bmesh.new();bm.from_mesh(mesh)
    bmesh.ops.bisect_plane(bm,geom=list(bm.verts)+list(bm.edges)+list(bm.faces),
                          dist=1e-6,plane_co=frame @ Vector((3.02,0,0)),
                          plane_no=frame.to_quaternion() @ Vector((1,0,0)))
    bm.to_mesh(mesh);bm.free();mesh.update()
    coords=np.empty((len(mesh.vertices),3),np.float32)
    mesh.vertices.foreach_get('co',coords.ravel())
    ids=np.empty(len(mesh.loops),np.int32);mesh.loops.foreach_get('vertex_index',ids)
    coords=coords@inverse[:3,:3].T+inverse[:3,3]
    centers=np.empty((len(mesh.polygons),3),np.float32)
    mesh.polygons.foreach_get('center',centers.ravel())
    xs=centers@inverse[0,:3]+inverse[0,3]
    rows=np.where(xs < -3.42,2,np.where(xs < 3.02,0,1))
    counts=np.array([f.loop_total for f in mesh.polygons])
    tiles=np.repeat(rows,counts);coords=coords[ids]
    uv=np.empty((len(ids),2),np.float32)
    for i,(_,x0,x1,zc,w,h,left,bottom,rotate) in enumerate(TILES):
        use=tiles==i
        x=(coords[use,0]-x0)*w/(x1-x0)
        z=(coords[use,2]-zc)*w/(x1-x0)+h/2
        u,v=(z,w-x) if rotate else (x,z)
        uv[use,0]=(left+u)/SIZE[0];uv[use,1]=(bottom+v)/SIZE[1]
    if np.min(uv)<0 or np.max(uv)>1:raise ValueError('Masonry leaves its receiving chart')
    layer=mesh.uv_layers.new(name='BakedRadiance')
    layer.data.foreach_set('uv',uv.ravel())
