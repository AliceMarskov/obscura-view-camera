"""Export the sunny office to a glTF with light baked on actual three-dimensional surfaces.

Run in Blender 4.3 with the weighbridge master .blend open. Large visible surfaces use
non-overlapping radiance charts. The engraved reader and fired brick faces have
dedicated metric UVs. The viewer restores scene-linear range before the film pass.
"""
import argparse
import hashlib
import math
import sys
from pathlib import Path

import bpy
import bmesh
import numpy as np
from mathutils import Vector
sys.dont_write_bytecode=True
sys.path.insert(0,str(Path(__file__).resolve().parent))
from surface_radiance import capture_views,denoise,sample
from metric_charts import scale_layout,raster_surface
from masonry_atlas import capture_masonry,map_masonry,masonry_frame
from detail_charts import detail_radiance
from foundry_bake import bake_foundry
from receiver_groups import category,keep_object_coordinates
from wall_finish import wall_radiance
from playable_glb import GLB, copy_groups, encode_radiance, RANGE


parser = argparse.ArgumentParser()
parser.add_argument('--out',type=Path,required=True)
parser.add_argument('--samples',type=int,default=80)
parser.add_argument('--view-cache',type=Path,default=Path('.preview/weighbridge/surface-views'))
parser.add_argument('--reuse-views',action='store_true',help='Reuse sharp radiance and position after verifying the source scene is identical')
partial=parser.add_mutually_exclusive_group()
partial.add_argument('--keep-interior-from',type=Path,help='Warehouse-only revision: preserve verified room and balance primitives from this GLB')
partial.add_argument('--only-foundry',action='store_true',help='Bake just the iron receiver from the complete master, with all surrounding geometry occluding and bouncing daylight')
partial.add_argument('--refresh-from',type=Path,help='Refresh specific surface finishes of the same layout and daylight bake')
parser.add_argument('--receivers',nargs='+',help='Only the named receiver groups changed; all other geometry and lighting must match the base bake')
args = parser.parse_args(sys.argv[sys.argv.index('--')+1:])
if bool(args.refresh_from)!=bool(args.receivers):
    parser.error('--receivers and --refresh-from must be supplied together')
scene = bpy.context.scene
scene.render.engine = 'CYCLES'
scene.render.use_compositing = False
scene.cycles.samples = args.samples
scene.cycles.use_denoising = False
scene.cycles.use_adaptive_sampling = False
prefs = bpy.context.preferences.addons['cycles'].preferences
for backend in ('OPTIX','CUDA'):
    try:
        prefs.compute_device_type=backend
        prefs.refresh_devices()
        if any(d.type==backend for d in prefs.devices):
            for d in prefs.devices:
                d.use=d.type==backend
            scene.cycles.device='GPU'
            break
    except (RuntimeError,TypeError):
        continue

def collect():
    groups={}
    materials,anchors={},{}
    for obj in list(scene.objects):
        if obj.hide_render or obj.type not in ('MESH','CURVE','FONT'):
            continue
        key=category(scene,obj)
        if key=='sill':
            part=obj.data.attributes.new(name='SillTimber',type='INT',domain='FACE')
            part.data.foreach_set('value',np.full(len(part.data),1 if obj.name=='WB.sill.top' else 2,np.int32))
        keep_object_coordinates(scene,obj,materials,anchors)
        if key in ('fine','facade') and obj.name.startswith('WB.'):
            # Chamfers below a millimetre disappear at the distant warehouse.
            # Real brick faces and mortar joints remain separate geometry.
            for mod in list(obj.modifiers):
                if mod.type in ('BEVEL','WEIGHTED_NORMAL'):
                    obj.modifiers.remove(mod)
        groups.setdefault(key,[]).append(obj)
    merged={}
    for key,objects in groups.items():
        bpy.ops.object.select_all(action='DESELECT')
        for obj in objects:
            obj.select_set(True)
        bpy.context.view_layer.objects.active=objects[0]
        bpy.ops.object.convert(target='MESH')
        if len(objects)>1:
            bpy.ops.object.join()
        obj=bpy.context.view_layer.objects.active
        # All scale/poise parts share their maker's coordinate frame. Their
        # anisotropy, polishing and enamel wear are defined in this local frame.
        if key not in ('scale','poise','foundry'):
            bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
        obj.name='Weighbridge '+key
        merged[key]=obj
    # The front faces do not overlap in elevation. Reveals and brick returns
    # sample their own light, independently of the exposed face of each brick.
    facing=masonry_frame(scene).to_quaternion() @ Vector((0,-1,0))
    for key,remaining in [('facade','fine'),('mortar','yard')]:
        front=merged[key]
        side_mesh=front.data.copy()
        sides=bpy.data.objects.new(key+' returns',side_mesh)
        scene.collection.objects.link(sides)
        for mesh,keep_front in ((front.data,True),(side_mesh,False)):
            bm=bmesh.new()
            bm.from_mesh(mesh)
            drop=[f for f in bm.faces if (f.normal.dot(facing)>.9999)!=keep_front]
            bmesh.ops.delete(bm,geom=drop,context='FACES')
            bm.to_mesh(mesh)
            bm.free()
            mesh.update()
        bpy.ops.object.select_all(action='DESELECT')
        for ob in (sides,merged[remaining]):ob.select_set(True)
        bpy.context.view_layer.objects.active=merged[remaining]
        bpy.ops.object.join()
    return merged

def density(key,centre,normal):
    x,y,z=centre
    if key=='wall-finish':
        if (abs(x+2.1)<.001 and normal.x>.99) or (abs(y)<.001 and normal.y<-.99):
            return 1.
        if (abs(x-2.1)<.001 and normal.x<-.99) or (abs(y+4.2)<.001 and normal.y>.99):
            return .73
        return .06
    if key=='room':
        from_centre=Vector((0,-2,1.4))-centre
        return 1.0 if normal.dot(from_centre)>0 else .17
    if key=='yard':
        if abs(x)>12 or y < -2 or y>20:
            return .025
        if normal.z<-.55 or normal.y>.65:
            return .12
        return 1.0 if y<11 and abs(x)<4 else .63
    return 1.

def island_data(obj,key):
    mesh=obj.data
    charts=[]
    for face in mesh.polygons:
        points=np.array([mesh.vertices[i].co[:] for i in face.vertices])
        n=np.array(face.normal[:])
        if np.linalg.norm(n)<.5:
            n=np.array([0.,0.,1.])
        # Fix the projection to model axes to keep narrow planks and beam faces
        # straight and prevent distortion on non-square polygons.
        axes=np.eye(3)
        axis=axes[np.argmin(np.abs(axes@n))]
        u=np.cross(axis,n)
        u/=max(np.linalg.norm(u),1e-8)
        v=np.cross(n,u)
        coords=np.column_stack((points@u,points@v))
        minimum=coords.min(axis=0)
        span=coords.max(axis=0)-minimum
        norm=(coords-coords.min(axis=0))/np.maximum(span,1e-9)
        origin=points[0]+u*(minimum[0]-points[0]@u)+v*(minimum[1]-points[0]@v)
        charts.append((span*density(key,face.center,face.normal),norm,face.loop_indices[:],origin,u*span[0],v*span[1],n))
    return charts

def layout(obj,key,size,gutter=3):
    charts=island_data(obj,key)
    # Shelf pack with independent padding. Binary-search the texel density.
    def pack(scale):
        rectangles=[]
        for i,chart in enumerate(charts):
            span=chart[0]
            w,h=np.minimum(np.maximum(2,np.ceil(span*scale)),size*.60).astype(int)
            turn=w<h
            rectangles.append((h if turn else w,w if turn else h,turn,i))
        rectangles.sort(key=lambda r:(-r[1],-r[0]))
        x=y=row=0; placed=[]
        for w,h,turn,idx in rectangles:
            if x+w+2*gutter>size:
                x=0;y+=row;row=0
            if y+h+2*gutter>size:return None
            placed.append((idx,x+gutter,y+gutter,w,h,turn))
            x+=w+2*gutter;row=max(row,h+2*gutter)
        return placed
    lo,hi=.001,5000
    best=pack(lo)
    if best is None: raise ValueError(f'{key}: atlas too small for {len(charts)} charts')
    for _ in range(18):
        mid=(lo+hi)/2; placed=pack(mid)
        if placed is None:hi=mid
        else:lo=mid;best=placed
    layer=obj.data.uv_layers.new(name='BakedRadiance')
    array=np.zeros((len(obj.data.loops),2),dtype=np.float32)
    for idx,x,y,w,h,turn in best:
        _,coord,loops,*unused=charts[idx]
        if turn:coord=coord[:,[1,0]]
        array[list(loops)] = (np.array((x+.5,y+.5))+coord*np.array((w-1,h-1)))/size
    layer.data.foreach_set('uv',array.ravel())
    return layer.name,charts,best

combined={'DIRECT','INDIRECT','COLOR','DIFFUSE','GLOSSY','EMIT'}
def bake(obj,key,size,sources):
    bpy.ops.object.select_all(action='DESELECT');obj.select_set(True)
    bpy.context.view_layer.objects.active=obj
    if key in ('fine','inscription'):
        attr=obj.data.color_attributes.new(name='Radiance',type='FLOAT_COLOR',domain='CORNER')
        obj.data.color_attributes.active_color=attr
        bpy.ops.object.bake(type='COMBINED',pass_filter=combined,target='VERTEX_COLORS')
        result=np.empty(len(attr.data)*4,dtype=np.float32)
        attr.data.foreach_get('color',result)
        rgb=result.reshape(-1,4)[:,:3]
        if key=='inscription':
            # The raised brass letters are fractions of a millimetre above
            # enamel. A screened colour sample can mix the field into a glyph.
            return None,rgb
        mesh=obj.data
        verts=np.empty(len(mesh.vertices)*3,np.float32);mesh.vertices.foreach_get('co',verts)
        indexes=np.empty(len(mesh.loops),np.int32);mesh.loops.foreach_get('vertex_index',indexes)
        counts=np.empty(len(mesh.polygons),np.int32);mesh.polygons.foreach_get('loop_total',counts)
        centers=np.empty(len(mesh.polygons)*3,np.float32);mesh.polygons.foreach_get('center',centers)
        normals=np.empty_like(centers);mesh.polygons.foreach_get('normal',normals)
        pts=verts.reshape(-1,3)[indexes]
        direction=np.repeat(centers.reshape(-1,3),counts,axis=0)-pts
        pts+=direction*np.minimum(.16,.015/np.maximum(.000001,np.linalg.norm(direction,axis=1)))[:,None]
        rgb=sample(pts,np.repeat(normals.reshape(-1,3),counts,axis=0),rgb,sources)
        print('Baked corner luminance',np.percentile(rgb,[10,50,90,99]),flush=True)
        return None,rgb
    if key=='scale':
        width,height=size
        uv,coordinates=scale_layout(obj,width,height)
    else:
        width=height=size
        uv,charts,rects=layout(obj,key,size)
    image=bpy.data.images.new(key+' linear radiance',width,height,float_buffer=True,alpha=False)
    image.colorspace_settings.name='Non-Color'
    for mat in set(obj.data.materials):
        if mat is None:continue
        target=mat.node_tree.nodes.new('ShaderNodeTexImage')
        target.image=image;mat.node_tree.nodes.active=target
    camera_key='Study.camera.beam' if key in ('fittings','scale','poise') else 'Study.camera.wide'
    scene.camera=scene.objects.get(camera_key) or scene.objects['detail' if key in ('fittings','scale','poise') else 'wide']
    scene.render.bake.view_from='ACTIVE_CAMERA'
    bpy.ops.object.bake(type='COMBINED',pass_filter=combined,target='IMAGE_TEXTURES',
                         uv_layer=uv,margin=3,use_clear=True)
    pixels=np.empty(width*height*4,dtype=np.float32)
    image.pixels.foreach_get(pixels)
    rgb=denoise(pixels.reshape(height,width,4)[:,:,0:3])
    if key=='scale':
        points,normal=raster_surface(obj,coordinates,width,height)
    else:
        points=np.zeros((height,width,3),np.float32)
        normal=np.zeros_like(points)
        for idx,x,y,w,h,turn in rects:
            origin,du,dv,n=charts[idx][3:]
            if turn:du,dv=dv,du
            u=np.clip(np.arange(-3,w+3)/(w-1),0,1)[None,:,None]
            v=np.clip(np.arange(-3,h+3)/(h-1),0,1)[:,None,None]
            points[y-3:y+h+3,x-3:x+w+3]=origin+u*du+v*dv
            normal[y-3:y+h+3,x-3:x+w+3]=n
    valid=np.max(np.abs(normal),axis=2)>.2
    pts=points[valid];directions=normal[valid]
    if key in ('scale','poise'):
        matrix=np.array(obj.matrix_world,dtype=np.float32)
        pts=pts@matrix[:3,:3].T+matrix[:3,3]
        directions=directions@np.linalg.inv(matrix[:3,:3])
        directions/=np.maximum(1e-8,np.linalg.norm(directions,axis=1,keepdims=True))
        # Distant photographic rays sample multiple incisions per pixel.
        # Retain the local Cycles bake outside the sharp loupe reference.
        sources=sources[-1:]
    rgb[valid]=sample(pts,directions,rgb[valid],sources)
    print('Baked atlas',key,np.percentile(rgb,[10,50,90,99]),flush=True)
    return encode_radiance(rgb),None

def checked_capture(capture,folder):
    # A cached camera or facade projection contains both light and world
    # positions: a moved desk or a rotated warehouse invalidates its samples.
    # Reuse a completed set only if the packed master and capture code match.
    folder.mkdir(parents=True,exist_ok=True)
    digest=hashlib.sha256()
    with open(bpy.data.filepath,'rb') as master:
        for block in iter(lambda:master.read(1024*1024),b''):
            digest.update(block)
    digest.update(Path(capture.__code__.co_filename).read_bytes())
    digest.update(str((scene.frame_current,args.samples,bpy.app.version)).encode())
    stamp=folder/'capture.sha256'
    token=digest.hexdigest()
    reuse=args.reuse_views and stamp.exists() and stamp.read_text().strip()==token
    value=capture(scene,folder,reuse)
    stamp.write_text(token+'\n',encoding='ascii')
    return value

requested=set(args.receivers or [])
projected={'fittings','fine','room','yard','poise','scale'}
sources=[] if args.only_foundry or (requested and not requested&projected) else checked_capture(capture_views,args.view_cache.resolve())
masonry={} if args.only_foundry or (requested and not requested&{'facade','mortar'}) else checked_capture(capture_masonry,args.view_cache.resolve()/'elevations')
groups=collect()
result=GLB()
copied=set()
if args.keep_interior_from:
    copied=copy_groups(result,args.keep_interior_from,{'window','room','wall-finish','fittings','scale','poise','foundry','inscription'})
if args.refresh_from:
    if not requested<=groups.keys():raise ValueError(f'Unknown receivers: {requested-groups.keys()}')
    copied=copy_groups(result,args.refresh_from,groups.keys()-requested)
detail_sizes={'ticket':(1600,1140),'cloth':(2048,2048),'sill':(3584,2560),
              'paper-stock':(1024,1024),'desktop':(1792,1792),'door':(1024,1024)}
for label,size in [('window',0),('wall-finish',2560),('room',2048),('yard',2048),('fittings',2048),
                   ('facade',0),('mortar',0),('foundry',2560),('inscription',0),
                   ('scale',(4096,848)),('poise',1024),('fine',0),*detail_sizes.items()]:
    if label in copied or (args.only_foundry and label!='foundry'):continue
    if label not in groups and label in detail_sizes:continue
    obj=groups[label]
    print('Exporting',label,len(obj.data.polygons),flush=True)
    linear=None;scale=RANGE
    if label in detail_sizes:
        radiance=detail_radiance(scene,obj,label,size,args.samples)
        # An atlas-specific range preserves the shadow steps on the coat and
        # the surface can be sampled on phones as an ordinary sRGB texture.
        scale=float(max(.015625,np.max(radiance)))
        image,colors=encode_radiance(radiance,scale),None
        print('Detail radiance range',label,scale,flush=True)
        del radiance
    elif label=='wall-finish':
        bpy.ops.object.select_all(action='DESELECT')
        obj.select_set(True)
        bpy.context.view_layer.objects.active=obj
        uv,_,_=layout(obj,label,size,gutter=11)
        linear=wall_radiance(scene,obj,size,uv)
        image,colors=encode_radiance(linear),None
    elif label=='foundry':
        linear=bake_foundry(scene,obj,size)
        image,colors=encode_radiance(linear),None
    elif label in masonry:
        map_masonry(obj)
        image,colors=encode_radiance(masonry.pop(label)),None
    else:
        image,colors=(None,None) if label=='window' else bake(obj,label,size,sources)
    result.add(obj,label,image,colors,linear,scale)
    del image,colors,linear
result.save(args.out)
print('Written',args.out,args.out.stat().st_size,flush=True)
