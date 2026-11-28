"""Extend the office behind its existing tripods, preserving registered front atlases.

blender -b detail.blend -P rear_bay.py -- original.glb output-directory
"""
import json
import struct
import sys
from pathlib import Path

import bpy
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree

sys.path.insert(0, str(Path(__file__).resolve().parent))
from playable_glb import GLB, copy_groups, encode_radiance
from room import batch, box
from surface_radiance import denoise
from wall_finish import wall_radiance

src, out = (Path(v).resolve() for v in sys.argv[sys.argv.index('--')+1:])
out.mkdir(parents=True, exist_ok=True)
scene = bpy.context.scene
if scene.get('rear_bay_m'):
    raise ValueError('Start from the packed detail master before the room extension')
extension = 2.35
scene['rear_bay_m'] = extension
old = list(scene.objects)
jamb = [o for o in old if o.name.startswith(('Study.vestibule','Study.door.lining','Study.skirting'))]
returns = [o for o in old if o.name.startswith('Study.rear.')]
rear = [o for o in old if o.name.startswith(('Study.vestibule','Study.door.','Study.rear.'))]
assert len(returns)==2 and len(jamb)>=4 and len(rear)>16

# Identify the exact original triangles by distance to the evaluated source mesh.
# The front window, wall textures and plank UV registrations stay byte-identical.
def surface_tree(objects):
    coords, tris = [], []
    graph = bpy.context.evaluated_depsgraph_get()
    for ob in objects:
        evaluated = ob.evaluated_get(graph)
        mesh = evaluated.to_mesh()
        mesh.calc_loop_triangles()
        offset = len(coords)
        coords.extend(evaluated.matrix_world @ v.co for v in mesh.vertices)
        tris.extend(tuple(offset+i for i in t.vertices) for t in mesh.loop_triangles)
        evaluated.to_mesh_clear()
    return BVHTree.FromPolygons(coords, tris, all_triangles=True)

raw = src.read_bytes()
size = struct.unpack_from('<I',raw,12)[0]
doc = json.loads(raw[20:20+size])
payload = memoryview(raw)[28+size:]
def array(index):
    a=doc['accessors'][index]
    v=doc['bufferViews'][a['bufferView']]
    return np.frombuffer(payload[v.get('byteOffset',0):][:v['byteLength']],
                         {5126:'<f4',5123:'<u2',5125:'<u4'}[a['componentType']]).reshape(a['count'],-1)

retained = {}
for kind, objects in [('room',jamb),('wall-finish',returns)]:
    tree=surface_tree(objects)
    mesh=next(m for m in doc['meshes'] if m['name']=='Weighbridge '+kind)
    prim=mesh['primitives'][0]
    p=array(prim['attributes']['POSITION'])[:,[0,2,1]].copy()
    p[:,1]*=-1
    triangles=array(prim['indices']).reshape(-1,3)
    keep=np.ones(len(triangles),bool)
    for i,indices in enumerate(triangles):
        vertices=p[indices]
        centre=vertices.mean(axis=0)
        if kind=='wall-finish':
            x=vertices[:,0]
            if (x.min()>2.099 and x.max()<2.351) or (x.min()>-2.351 and x.max()<-2.099):
                keep[i]=False
                continue
        if centre[1]>.03:continue
        # The registered room atlas was built with the original un-bevelled
        # faces on some narrow trim. Its rectangular jamb can therefore sit
        # several millimetres outside the evaluated master's bevel at a corner.
        # The full entrance footprint is clear of the office walls and boards.
        if kind=='room':
            x,y,z=vertices.T
            if (np.abs(x).max()<1.80 and y.max()<=-4.179 and
                    (z.max()>.015 or y.min()<-4.465)):
                keep[i]=False
                continue
            skirting=(x.min()>=2.073 and x.max()<=2.103) or (x.min()>=-2.103 and x.max()<=-2.073)
            skirting=skirting or (y.min()>=-4.203 and y.max()<=-4.173) or (y.min()>=-.026 and y.max()<=.003)
            if skirting and z.min()>=0 and z.max()<=.114 and np.abs(x).max()<2.103:
                keep[i]=False
                continue
        if tree.find_nearest(Vector(centre),.00004)[0] is not None:
            # A junction touching at an edge or vertex does not own the face.
            keep[i]=not all(tree.find_nearest(Vector(.6*v+.4*centre),.00004)[0] is not None for v in vertices)
    assert np.any(~keep) and np.any(keep)
    retained[kind]=triangles[keep].ravel()
    print('Replaced source triangles',kind,int(np.sum(~keep)),flush=True)
del raw,payload
for ob in rear:
    ob.location.y -= extension
old_skirting=scene.objects['Study.skirting']
green=old_skirting.data.materials[0]
bpy.data.objects.remove(old_skirting,do_unlink=True)
def mat(name):return bpy.data.materials[name]
end=-4.2-extension
# New timbers meet the existing boards at a real end joint. Walls, ceiling
# and subfloor have different original lengths; each starts at its own end.
bay=[]
walls=[]
for side,lo,hi in [('west',-2.35,-2.1),('east',2.1,2.35)]:
    for band,a,b in [('lower',-.24,1.105),('upper',1.105,2.89)]:
        original=scene.objects['WB.wall.'+side+'.'+band]
        finish=original.data.materials[0]
        bpy.data.objects.remove(original,do_unlink=True)
        walls.append(box('WB.wall.'+side+'.'+band,lo,hi,end-.24,.24,a,b,finish))
for name,a,b in [('WB.wall.ceiling',2.77,3.02),('WB.floor.subfloor',-.25,-.018)]:
    bay.append(box('Bay.'+name,-2.36,2.36,end-.26,-4.46,a,b,scene.objects[name].data.materials[0]))
for i in range(30):
    x=-2.10+i*.14
    original=scene.objects['WB.floor.boards.'+str(i%5)]
    bay.append(box('Bay.floorboard',x+.0008,x+.1392,end+.00085,-4.20085,-.021,0,original.data.materials[0],.00065))
bay.append(batch('Bay.skirting',[(-2.102,-2.074,end,0,.001,.113),(2.074,2.102,end,0,.001,.113),
    (-2.10,-.74,end-.002,end+.026,.001,.113),(.49,2.1,end-.002,end+.026,.001,.113),(-2.10,2.1,-.025,.002,.001,.113)],green,.002))
bay.append(batch('Bay.cornice',[(-2.106,-2.077,end,-4.2,2.71,2.775),(2.077,2.106,end,-4.2,2.71,2.775)],
                 scene.objects['WB.room.ceiling.cornice'].data.materials[0],.004))
bpy.context.view_layer.update()
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(out/'rear-bay.blend'),compress=True)

# Bake the replacement surfaces in situ, with the original complete set
# participating in every visibility and bounce ray.
prefs=bpy.context.preferences.addons['cycles'].preferences
for backend in ('OPTIX','CUDA'):
    try:
        prefs.compute_device_type=backend
        prefs.refresh_devices()
        if any(d.type==backend for d in prefs.devices):
            for d in prefs.devices:d.use=d.type==backend
            scene.cycles.device='GPU'
            break
    except (TypeError,RuntimeError):pass
bpy.ops.object.select_all(action='DESELECT')
for ob in bay+rear:ob.select_set(True)
bpy.context.view_layer.objects.active=bay[0]
bpy.ops.object.convert(target='MESH')
bpy.ops.object.join()
obj=bpy.context.object
obj.name='Weighbridge rear-bay'
bpy.ops.object.mode_set(mode='EDIT')
bpy.ops.mesh.select_all(action='SELECT')
bpy.ops.uv.smart_project(angle_limit=1.12,island_margin=.004)
bpy.ops.object.mode_set(mode='OBJECT')
obj.data.uv_layers.active.name='BakedRadiance'
width=1536
img=bpy.data.images.new('Rear bay irradiance',width,width,alpha=False,float_buffer=True)
img.colorspace_settings.name='Non-Color'
for m in set(obj.data.materials):
    node=m.node_tree.nodes.new('ShaderNodeTexImage')
    node.image=img
    m.node_tree.nodes.active=node
scene.render.engine='CYCLES'
scene.cycles.samples=48
scene.cycles.use_adaptive_sampling=False
def sample(kind,passes,samples):
    scene.cycles.samples=samples
    bpy.ops.object.bake(type=kind,pass_filter=passes,target='IMAGE_TEXTURES',uv_layer='BakedRadiance',
                        margin=4,margin_type='EXTEND',use_clear=True,use_selected_to_active=False)
    pix=np.empty(width*width*4,np.float32)
    img.pixels.foreach_get(pix)
    return pix.reshape(width,width,4)[:,:,:3].copy()
irradiance=denoise(sample('DIFFUSE',{'DIRECT','INDIRECT'},64))
radiance=irradiance*sample('DIFFUSE',{'COLOR'},1)
radiance+=denoise(sample('GLOSSY',{'DIRECT','INDIRECT','COLOR'},48))
assert np.isfinite(radiance).all() and radiance.max()>0
result=GLB()
labels={m['name'].removeprefix('Weighbridge ') for m in doc['meshes']}
assert 'door' in labels and 'rear-bay' not in labels
copy_groups(result,src,labels-{'door'},retained)
scale=float(max(.032,radiance.max()))
result.add(obj,'rear-bay',encode_radiance(radiance,scale),None,scale=scale)
# The old rear partition left a baked contact shadow on the long side walls.
# Give each entire inside face one metric UV chart from window to new door.
# Outside faces have independent charts, including the hidden tops and ends.
wall_size=2560
gutter=9/wall_size
bpy.ops.object.select_all(action='DESELECT')
for ob in walls:ob.select_set(True)
bpy.context.view_layer.objects.active=walls[0]
bpy.ops.object.join()
wall=bpy.context.object
wall.name='Weighbridge continuous-walls'
layer=wall.data.uv_layers.new(name='BakedRadiance')
other=0
for face in wall.data.polygons:
    coords=np.array([wall.data.vertices[v].co for v in face.vertices])
    axis=int(np.abs(face.normal[:]).argmax())
    inside=axis==0 and abs(abs(face.center.x)-2.1)<.001
    if inside:
        band=int(face.center.z>1.105)
        side=int(face.center.x>0)
        y0=[.0,.183][band]+side*.45
        y1=[.183,.45][band]+side*.45
        rect=(0,y0,1,y1)
        xy=coords[:,[1,2]]
    else:
        col,row=other%5,other//5
        other+=1
        rect=(col/5,.90+row*.025,(col+1)/5,.925+row*.025)
        xy=np.delete(coords,axis,axis=1)
    lo=(rect[0]+gutter,rect[1]+gutter)
    span=(rect[2]-rect[0]-2*gutter,rect[3]-rect[1]-2*gutter)
    uv=lo+(xy-xy.min(axis=0))/np.maximum(np.ptp(xy,axis=0),1e-9)*span
    for i,value in zip(face.loop_indices,uv):layer.data[i].uv=value
wall.data.uv_layers.active=layer
scene.cycles.samples=256
field=wall_radiance(scene,wall,wall_size,layer.name)
wall_scale=float(max(.125,field.max()))
result.add(wall,'continuous-walls',encode_radiance(field,wall_scale),None,linear=field,scale=wall_scale)
result.save(out/'weighbridge.glb')
print('Rear bay complete',scale,flush=True)
