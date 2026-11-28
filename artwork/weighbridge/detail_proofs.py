"""Full-film and loupe Cycles proofs of the three tactile subjects.

blender -b detail.blend -P artwork/weighbridge/detail_proofs.py -- --out DIRECTORY
"""
import argparse
import json
import sys
from pathlib import Path

import bpy
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Vector


def visible_point(scene, cam, point):
    ray = (Vector(point)-cam.location).normalized()
    start = cam.location.copy()
    graph = bpy.context.evaluated_depsgraph_get()
    for _ in range(32):
        ok, hit, normal, face, obj, tr = scene.ray_cast(graph,start,ray,distance=80)
        if not ok:
            break
        if not obj.hide_render and obj.name != 'WB.window.clear.glass':
            return obj, hit
        start = hit + .0003*ray
    raise ValueError(f'No visible object at {point}')


def main():
    parser=argparse.ArgumentParser()
    parser.add_argument('--out',type=Path,required=True)
    parser.add_argument('--samples',type=int,default=160)
    parser.add_argument('--albedo',action='store_true',help='Render a sharp 4× diffuse-colour reference without illumination')
    parser.add_argument('--shots',nargs='*',choices=('ticket','cuff','sill'),default=['ticket','cuff','sill'])
    args=parser.parse_args(sys.argv[sys.argv.index('--')+1:])
    out=args.out.resolve()
    files=out/('albedo' if args.albedo else 'cycles')
    files.mkdir(parents=True,exist_ok=True)
    scene=bpy.context.scene
    scene.render.resolution_x=1000
    scene.render.resolution_y=800
    scene.render.resolution_percentage=100
    scene.render.image_settings.file_format='PNG'
    settings = [('ticket','beam','long210',(-.708,-.812,.797)),
                ('cuff','desk','desk210',(.576,-1.496,.421)),
                ('sill','desk','desk210',(-.32,-.115,.960))]
    records={}
    for name,shot,preset,point in settings:
        cam=scene.objects['Study.camera.'+shot]
        scene.camera=cam
        obj,hit=visible_point(scene,cam,point)
        expected={'ticket':'Counterfoil pad top','cuff':'Study.coat.near.sleeve','sill':'WB.sill.top'}
        if obj.name != expected[name]:
            raise ValueError(f'{name}: sight line reaches {obj.name} instead of {expected[name]}')
        axis=cam.matrix_world.to_quaternion()@Vector((0,0,-1))
        distance=(hit-cam.location).dot(axis)
        cam.data.lens=210/(1-.210/distance)
        cam.data.sensor_width=120
        cam.data.shift_x=cam.data.shift_y=0
        uv=world_to_camera_view(scene,cam,hit)
        u=max(.125,min(.875,uv.x))
        v=max(.125,min(.875,1-uv.y))
        records[name]=dict(preset=preset,camera=cam.name,subject=obj.name,point=list(hit),
                           station=list(cam.location),focalMm=210.,extensionMm=cam.data.lens,
                           distanceM=distance,fstop=32.,gateMm=[120.,96.],shift=[0.,0.],
                           u=u,v=v,screen=[uv.x,1-uv.y],resolution=[1000,800],
                           renderExposureEV=scene.view_settings.exposure,
                           fullFrame=f'{name}-1x.png',loupe=f'{name}-4x.png')
    (out/'regions.json').write_text(json.dumps(records,indent=2,ensure_ascii=False),encoding='utf8')
    prefs=bpy.context.preferences.addons['cycles'].preferences
    for backend in ('OPTIX','CUDA'):
        try:
            prefs.compute_device_type=backend
            prefs.refresh_devices()
            if any(d.type==backend for d in prefs.devices):
                for d in prefs.devices:
                    d.use=d.type==backend
                scene.cycles.device='GPU'
                break
        except (TypeError,RuntimeError):
            continue
    scene.cycles.samples=args.samples
    scene.cycles.use_denoising=True
    scene.cycles.adaptive_threshold=.012
    if args.albedo:
        scene.view_layers[0].use_pass_diffuse_color=True
        scene.use_nodes=True
        tree=scene.node_tree
        tree.nodes.clear()
        layers=tree.nodes.new('CompositorNodeRLayers')
        output=tree.nodes.new('CompositorNodeComposite')
        tree.links.new(layers.outputs['DiffCol'],output.inputs['Image'])
        scene.view_settings.view_transform='Standard'
        scene.view_settings.look='None'
        scene.view_settings.exposure=0.
        scene.view_settings.gamma=1.
    for name in args.shots:
        r=records[name]
        cam=scene.objects[r['camera']]
        scene.camera=cam
        cam.data.lens=r['extensionMm']
        cam.data.dof.use_dof=not args.albedo
        cam.data.dof.focus_distance=r['distanceM']
        cam.data.dof.aperture_fstop=r['fstop']*cam.data.lens/r['focalMm']
        frames=[(4,r['loupe'])]
        if not args.albedo:
            frames.append((1,r['fullFrame']))
        for zoom,file in frames:
            cam.data.sensor_width=120./zoom
            cam.data.shift_x=(r['u']-.5)*zoom if zoom>1 else 0.
            cam.data.shift_y=(.5-r['v'])*.8*zoom if zoom>1 else 0.
            scene.render.filepath=str(files/file)
            bpy.ops.render.render(write_still=True)


if __name__=='__main__':
    main()
