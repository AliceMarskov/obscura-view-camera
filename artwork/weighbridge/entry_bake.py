"""Bake the working office in situ, under its one sun and open-air sky.

blender -b office.blend -P entry_bake.py -- previous.glb output-directory [receiver ...]
Receiver pieces are resumable. Start a fresh output directory for each master.
"""
import hashlib
import json
import sys
import struct
from pathlib import Path
import bpy
import numpy as np

sys.path.insert(0,str(Path(__file__).resolve().parent))
from playable_glb import GLB,copy_groups,encode_radiance
from surface_radiance import denoise
from receiver_groups import category,keep_object_coordinates
from door_glass import capture as capture_glass,single_interface


# Large horizontal surfaces have a common metric chart; mouldings follow their
# profile and the two long walls have separate interior/exterior UVs.
SIZES={'floor':(2048,3072),'desktop':(1664,1152),'seat':(704,768),'joinery':(1536,1408),'fittings':(1536,1536),
       'ticket':(1280,1024),'paper-stock':(1280,1152),'cornice':(2304,560),
       'side-door':(1440,1536),'passage':(1344,1408),'envelope':(1344,1536),
       'room':(1408,1152),'rear-bay':(1280,1280),'continuous-walls':(2304,2304)}


def receiver(o):
    n=o.name
    if n in ('WB.window.clear.glass','Entry.fanlight.glass'):return 'window'
    if n=='Entry.clear.glass':return 'door-glass'
    if n.startswith(('WB.wall.east.','WB.wall.west.')):return 'continuous-walls'
    if n=='Office.continuous.cornice':return 'cornice'
    if n=='Office.floor.boards':return 'floor'
    if n in ('Office.subfloor','Office.ceiling'):return 'envelope'
    if n.startswith('Entry.passage.'):return 'passage'
    if n.startswith('Entry.'):return 'side-door'
    if n.startswith(('Study.door.','Study.rear.','Study.vestibule')):return 'rear-bay'
    if n.startswith(('Edge-joined oak board','Desk edge bead')):return 'desktop'
    if n=='Seat pan':return 'seat'
    if n.startswith(('Clerk desk leg','Kneehole apron','Side skirt','Narrow upper drawer',
                     'Chair leg and back stile','Side stretcher','Ladder rail','Study.desk.shelf')):return 'joinery'
    if o.get('detail_receiver') in ('ticket','paper-stock'):return o['detail_receiver']
    if n.startswith(('WB.window.','WB.glass.putty','Office.skirting')):return 'room'
    if category(bpy.context.scene,o)=='fittings':return 'fittings'
    return None


def join_group(scene,parts,key):
    materials,anchors={},{}
    for part in parts:keep_object_coordinates(scene,part,materials,anchors)
    bpy.ops.object.select_all(action='DESELECT')
    for item in parts:item.select_set(True)
    bpy.context.view_layer.objects.active=parts[0]
    bpy.ops.object.convert(target='MESH')
    if len(parts)>1:bpy.ops.object.join()
    o=bpy.context.object
    bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
    o.name='Weighbridge '+key
    return o


def charts(obj,key,size):
    mesh=obj.data
    if key=='cornice':return mesh.uv_layers['BakedRadiance']
    if key=='ticket':
        orig=mesh.uv_layers['TicketPaper'];vv=np.empty(len(mesh.loops)*2,np.float32)
        orig.data.foreach_get('uv',vv)
        layer=mesh.uv_layers.new(name='BakedRadiance')
        uv=vv.reshape(-1,2)
        layer.data.foreach_set('uv',((8+uv*(np.array(size)-16))/size).astype('f').ravel())
        return layer
    layer=mesh.uv_layers.new(name='BakedRadiance');mesh.uv_layers.active=layer
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.smart_project(angle_limit=.98,island_margin=.006,area_weight=.35,correct_aspect=False,scale_to_bounds=True)
    bpy.ops.object.mode_set(mode='OBJECT')
    layer=mesh.uv_layers['BakedRadiance']
    if key not in ('floor','desktop','seat','envelope','continuous-walls'):return layer
    points=np.array([v.co[:] for v in mesh.vertices])
    uvs=np.empty((len(mesh.loops),2),np.float32);layer.data.foreach_get('uv',uvs.ravel())
    # All the real bevels, edge grain, backs and ends keep disjoint charts.
    reserve={'floor':.085,'desktop':.255,'seat':.27,'envelope':.17,'continuous-walls':.15}[key]
    uvs[:,1]=.006+uvs[:,1]*(reserve-.014)
    primary=[]
    for f in mesh.polygons:
        if key=='continuous-walls':
            if abs(abs(f.center.x)-2.1)<.0002 and abs(f.normal.x)>.99:primary.append(f)
        elif key=='envelope':
            if (f.normal.z<-.99 and abs(f.center.z-2.77)<.001) or (f.normal.z>.99 and abs(f.center.z+.018)<.001):primary.append(f)
        else:
            level={'floor':0.,'desktop':.7855,'seat':.455}[key]
            if f.normal.z>.72 and abs(f.center.z-level)<.004:primary.append(f)
    assert primary,key
    all_ids=np.concatenate([np.asarray(f.vertices[:]) for f in primary])
    lo=points[all_ids,:2].min(axis=0);span=points[all_ids,:2].max(axis=0)-lo
    g=8/np.array(size)
    for f in primary:
        xyz=points[list(f.vertices)]
        if key=='continuous-walls':
            side=int(f.center.x>0)
            xy=(xyz[:,[1,2]]-[-6.79,-.24])/[7.03,3.13]
            v0=reserve+side*(1-reserve)/2;v1=v0+(1-reserve)/2
        elif key=='envelope':
            xy=(xyz[:,:2]-lo)/span
            v0=reserve+(1-reserve)*.22 if f.center.z>1 else reserve
            v1=1 if f.center.z>1 else reserve+(1-reserve)*.22
        else:
            xy=(xyz[:,:2]-lo)/span;v0=reserve;v1=1.
        uvs[list(f.loop_indices)]=[g[0],v0+g[1]]+xy*[1-2*g[0],v1-v0-2*g[1]]
    layer.data.foreach_set('uv',uvs.ravel())
    return layer


def radiance(scene,obj,key):
    w,h=SIZES[key];layer=charts(obj,key,(w,h))
    image=bpy.data.images.new(key+' surface light',w,h,float_buffer=True,alpha=False)
    image.colorspace_settings.name='Non-Color'
    targets=[]
    for mat in set(obj.data.materials):
        nodes=mat.node_tree.nodes;old=nodes.active
        tex=nodes.new('ShaderNodeTexImage');tex.image=image;nodes.active=tex
        targets.append((nodes,old,tex))
    def sample(kind,passes,spp):
        scene.cycles.samples=spp
        bpy.ops.object.bake(type=kind,pass_filter=set(passes),target='IMAGE_TEXTURES',
                            use_selected_to_active=False,uv_layer=layer.name,
                            margin=8,margin_type='EXTEND',use_clear=True)
        rgb=np.empty((h,w,4),np.float32);image.pixels.foreach_get(rgb.ravel())
        return rgb[:,:,:3].copy()
    try:
        albedo=sample('DIFFUSE',('COLOR',),1)
        incident=denoise(sample('DIFFUSE',('DIRECT','INDIRECT'),112))
        field=albedo*incident
        # Matte receiving faces store view-independent illumination. Bake the
        # broad varnish or metal lobe for the joinery and writing materials.
        if key not in ('cornice','envelope','continuous-walls'):
            field+=denoise(sample('GLOSSY',('COLOR','DIRECT','INDIRECT'),96),albedo=albedo)
        if not np.isfinite(field).all() or np.max(field)<=0:raise ValueError(key+' invalid daylight')
        return field
    finally:
        for nodes,old,tex in targets:nodes.remove(tex);nodes.active=old
        bpy.data.images.remove(image)


def main():
    argv=sys.argv[sys.argv.index('--')+1:];base,out=map(lambda s:Path(s).resolve(),argv[:2])
    out.mkdir(parents=True,exist_ok=True)
    scene=bpy.context.scene
    assert scene.get('daylight_entry')
    labels=set(SIZES)|{'window','door-glass'}
    selected=set(argv[2:] or labels)
    if selected-labels:raise ValueError('Unknown receiver')
    stamp=out/'master.sha256'
    digest=hashlib.sha256(Path(bpy.data.filepath).read_bytes()).hexdigest()
    if stamp.exists() and stamp.read_text()!=digest:raise ValueError('The master changed. Use a fresh bake directory.')
    stamp.write_text(digest)
    scene.render.engine='CYCLES';scene.cycles.use_adaptive_sampling=False
    scene.render.use_compositing=False;scene.cycles.use_denoising=False
    prefs=bpy.context.preferences.addons['cycles'].preferences
    for backend in ('OPTIX','CUDA'):
        try:
            prefs.compute_device_type=backend;prefs.refresh_devices()
            if any(d.type==backend for d in prefs.devices):
                for d in prefs.devices:d.use=d.type==backend
                scene.cycles.device='GPU';break
        except (RuntimeError,TypeError):pass
    groups={}
    for o in scene.objects:
        if o.type in ('MESH','CURVE','FONT') and not o.hide_render and (key:=receiver(o)):
            groups.setdefault(key,[]).append(o)
    assert set(groups)==labels,set(groups)
    with base.open('rb') as f:
        header=f.read(20);length=struct.unpack_from('<I',header,12)[0]
        old={m['name'][12:] for m in json.loads(f.read(length))['meshes']}
    scene.render.bake.view_from='ACTIVE_CAMERA';scene.camera=scene.objects['Study.camera.wide']
    if 'door-glass' in selected and not (out/'door-glass.glb').exists():
        reflection=capture_glass(scene,groups['door-glass'][0],out)
    for key in ['floor','desktop','cornice','side-door','seat','ticket','paper-stock','passage',
                'room','envelope','rear-bay','continuous-walls','joinery','fittings','window','door-glass']:
        if key not in selected or (out/(key+'.glb')).exists():continue
        obj=join_group(scene,groups[key],key);part=GLB()
        if key=='window':part.add(obj,key,None,None)
        elif key=='door-glass':
            single_interface(obj);part.add(obj,key,None,None)
            scale=max(.04,float(reflection.max()))
            ix=part.texture(encode_radiance(reflection,scale))
            part.doc['materials'][-1]['extras']={'doorReflection':{'texture':ix,'scale':scale}}
        else:
            field=radiance(scene,obj,key);scale=max(.04,float(field.max()))
            part.add(obj,key,encode_radiance(field,scale),None,scale=scale,
                     linear=field if key=='continuous-walls' else None)
            del field
        tmp=out/(key+'.part')
        part.save(tmp);tmp.replace(out/(key+'.glb'))
        print('BAKED',key,flush=True)
    if all((out/(k+'.glb')).is_file() for k in groups):
        result=GLB();copy_groups(result,base,old-set(groups))
        for key in groups:copy_groups(result,out/(key+'.glb'),{key})
        result.save(out/'weighbridge.glb');print('OFFICE READY',flush=True)


if __name__=='__main__':main()
