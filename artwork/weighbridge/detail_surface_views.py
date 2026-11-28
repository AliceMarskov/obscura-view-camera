"""Raw, sharp surface photographs for reprojecting appearance onto the detail receivers.

blender -b detail.blend -P artwork/weighbridge/detail_surface_views.py -- --out fine-views --regions regions.json
"""
import argparse
import json
import sys
from pathlib import Path

import bpy
import numpy as np
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Vector

sys.dont_write_bytecode=True
sys.path.insert(0,str(Path(__file__).resolve().parent))
from surface_radiance import read_pass


def group(obj):
    receiver=obj.get('detail_receiver')
    groups={'ticket':1,'paper-stock':2,'cloth':3,'sill':4,'threads':7}
    if receiver in groups:
        return groups[receiver]
    if obj.name.startswith(('Edge-joined oak board','Desk edge bead')):
        return 5
    if obj.name in ('WB.window.painted.sash','WB.glass.putty.edges'):
        return 6
    return 0


def write_json(path,value):
    tmp=path.with_suffix('.tmp')
    tmp.write_text(json.dumps(value,ensure_ascii=False,indent=2),encoding='utf8')
    tmp.replace(path)


def setup_camera(scene,regions,name):
    base=regions['ticket' if name in ('ticket','paper-edge') else ('sill' if name=='desktop' else name)]
    cam=scene.objects[base['camera']]
    if name=='paper-edge':
        # Keep the primary shot's azimuth. Lower the eye to see the fore-edges
        # nearly head-on, still above the desk, so individual sheets occlude
        # one another as they do in the room. This is an auxiliary surface view.
        paper=scene.objects['Counterfoil pad top']
        target=sum((paper.matrix_world@Vector(p) for p in paper.bound_box),Vector())/8
        toward=cam.location-target;toward.z=0;toward.normalize()
        target+=toward*.052
        target.z-=.005
        copy=cam.copy();copy.data=cam.data.copy()
        scene.collection.objects.link(copy);cam=copy
        cam.location=target+toward*1.15+Vector((0,0,.128))
        cam.rotation_euler=(target-cam.location).to_track_quat('-Z','Y').to_euler()
    scene.camera=cam
    cam.data.sensor_width=120.
    cam.data.shift_x=cam.data.shift_y=0.
    cam.data.lens=base['extensionMm']
    cam.data.dof.use_dof=False
    cam.data.dof.aperture_fstop=base['fstop']*base['extensionMm']/210
    zoom,u,v=4.,base['u'],base['v']
    if name=='paper-edge':
        d=(target-cam.location).length
        cam.data.lens=210/(1-.210/d)
        zoom=120/(.254*cam.data.lens/d)
        u=v=.5
    if name=='desktop':
        # All four corners of each tabletop board must fit, including the
        # near edge of the first board. Zoom is set by the actual projections.
        objects=[obj for obj in scene.objects if group(obj)==5]
        uv=np.array([world_to_camera_view(scene,cam,obj.matrix_world@Vector(p))[:2]
                     for obj in objects for p in obj.bound_box])
        lo,hi=uv.min(axis=0),uv.max(axis=0)
        zoom=min(1.65,.91/(hi[0]-lo[0]),.88/(hi[1]-lo[1]))
        u,lower=(lo+hi)*.5
        v=1-lower
    cam.data.sensor_width=120/zoom
    cam.data.shift_x=(u-.5)*zoom
    cam.data.shift_y=(.5-v)*.8*zoom
    bpy.context.view_layer.update()
    deps=bpy.context.evaluated_depsgraph_get()
    matrix=cam.calc_matrix_camera(deps,x=scene.render.resolution_x,y=scene.render.resolution_y)@cam.matrix_world.inverted()
    return cam,np.array(matrix,dtype=float),float(zoom)


def main():
    parser=argparse.ArgumentParser()
    parser.add_argument('--out',required=True,type=Path)
    parser.add_argument('--regions',required=True,type=Path)
    parser.add_argument('--width',type=int,default=2400)
    parser.add_argument('--samples',type=int,default=192)
    parser.add_argument('--shots',nargs='+',default=['ticket','cuff','sill','desktop'],
                        choices=('ticket','cuff','sill','desktop','paper-edge'))
    args=parser.parse_args(sys.argv[sys.argv.index('--')+1:])
    out=args.out.resolve();out.mkdir(parents=True,exist_ok=True)
    regions=json.loads(args.regions.read_text(encoding='utf8'))
    s=bpy.context.scene
    s.render.resolution_x=args.width;s.render.resolution_y=round(args.width*.8)
    s.render.resolution_percentage=100
    prefs=bpy.context.preferences.addons['cycles'].preferences
    for backend in ('OPTIX','CUDA'):
        try:
            prefs.compute_device_type=backend;prefs.refresh_devices()
            if any(dev.type==backend for dev in prefs.devices):
                for dev in prefs.devices:
                    dev.use=dev.type==backend
                s.cycles.device='GPU';break
        except (TypeError,RuntimeError):
            continue
    s.cycles.samples=args.samples;s.cycles.use_denoising=True
    s.cycles.use_adaptive_sampling=True;s.cycles.adaptive_threshold=.008
    view=s.view_layers[0]
    view.use_pass_position=True;view.use_pass_object_index=True
    view.use_pass_normal=True
    view.cycles.denoising_store_passes=True
    objects=sorted((obj for obj in s.objects if obj.type in ('MESH','FONT','CURVE','SURFACE','META')),
                   key=lambda obj:obj.name)
    object_manifest=[dict(id=0,name='World',group=0)]
    for index,obj in enumerate(objects,1):
        obj.pass_index=index
        object_manifest.append(dict(id=index,name=obj.name,group=group(obj)))
    write_json(out/'objects.json',object_manifest)
    group_lut=np.array([entry['group'] for entry in object_manifest],np.uint8)
    # Discard the print compositor and display exposure for the capture only.
    # No source meshes, lighting or glass visibility have been changed.
    s.view_settings.view_transform='Raw';s.view_settings.look='None'
    s.view_settings.exposure=0.;s.view_settings.gamma=1.
    s.use_nodes=True;s.render.use_compositing=True
    nodes=s.node_tree.nodes;nodes.clear();links=s.node_tree.links
    layer=nodes.new('CompositorNodeRLayers')
    composite=nodes.new('CompositorNodeComposite')
    links.new(layer.outputs['Image'],composite.inputs[0])
    output=nodes.new('CompositorNodeOutputFile')
    output.base_path=str(out);output.format.file_format='OPEN_EXR'
    output.format.color_depth='32';output.format.color_mode='RGB';output.format.exr_codec='ZIP'
    sockets=[('position','Position'),('index','IndexOB'),('normal','Normal'),('raw','Noisy Image')]
    for i,(short,long) in enumerate(sockets):
        if i:
            output.file_slots.new(short)
        links.new(layer.outputs[long],output.inputs[i])
    s.render.image_settings.file_format='OPEN_EXR';s.render.image_settings.color_mode='RGB'
    s.render.image_settings.color_depth='32';s.render.image_settings.exr_codec='ZIP'
    manifest=out/'captures.json'
    entries=json.loads(manifest.read_text(encoding='utf8')) if manifest.exists() else []
    for name in args.shots:
        cam,matrix,zoom=setup_camera(s,regions,name)
        for i,(key,_) in enumerate(sockets):
            output.file_slots[i].path=f'{name}-{key}-'
        s.render.filepath=str(out/f'{name}-color.exr')
        bpy.ops.render.render(write_still=True)
        def rawpass(key):
            return read_pass(out/f'{name}-{key}-{s.frame_current:04d}.exr')
        colours=read_pass(out/f'{name}-color.exr')
        locations=rawpass('position')
        ids=rawpass('index')[:,:,0]
        if np.max(np.abs(ids-np.rint(ids)))>1e-4:
            raise ValueError(f'{name}: object index unexpectedly anti-aliased')
        ids=np.rint(ids).astype(np.uint16)
        if ids.max()>=len(group_lut):
            raise ValueError(f'{name}: unexpected object id')
        groups=group_lut[ids]
        expected={'ticket':1,'cuff':3,'sill':4,'desktop':5,'paper-edge':2}[name]
        keep=groups==expected
        if keep.sum()<.01*keep.size or not np.isfinite(colours).all() or not np.isfinite(locations[keep]).all():
            raise ValueError(f'{name}: missing target or invalid raw pass')
        # Check projection and vertical convention on the receiver's own pixels.
        iy,ix=np.nonzero(keep)
        k=slice(None,None,max(1,len(iy)//8192));iy,ix=iy[k],ix[k]
        points=locations[iy,ix]
        clip=points@matrix[:,:3].T+matrix[:,3]
        projected=(clip[:,:2]/clip[:,3:4]*.5+.5)*[s.render.resolution_x,s.render.resolution_y]-.5
        residual=np.linalg.norm(projected-np.stack([ix,iy],axis=1),axis=1)
        if np.median(residual)>1.5:
            raise ValueError(f'{name}: projection mismatch {np.median(residual):.3f} pixels')
        data={'color':colours,'position':locations,'index':groups,'objectIndex':ids,
              'normal':rawpass('normal'),'noisyColor':rawpass('raw')}
        record=dict(name=name,matrix=matrix.tolist(),origin=list(cam.location),pixelOrder='bottom-up',
                    width=s.render.resolution_x,height=s.render.resolution_y,samples=args.samples,
                    zoom=zoom,gateWidthMm=cam.data.sensor_width,shift=[cam.data.shift_x,cam.data.shift_y],
                    extensionMm=cam.data.lens,focusBlur=False,objectMap='objects.json',
                    medianProjectionErrorPx=float(np.median(residual)),targetPixels=int(keep.sum()))
        for key,val in data.items():
            path=out/f'{name}-{key}.npy';np.save(path,val)
            record[key]=path.name
        entries=[e for e in entries if e['name']!=name]+[record]
        write_json(manifest,entries)
        print('Surface capture ready',name,record['targetPixels'],record['medianProjectionErrorPx'],flush=True)


if __name__=='__main__':
    main()
