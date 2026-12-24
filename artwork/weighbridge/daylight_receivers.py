"""Sample the incident light and the full-res surface colour in the shipping UVs."""
import argparse
import hashlib
import json
from pathlib import Path
import sys

import bpy
import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
from entry_bake import join_group
from pupil_bake import configure, master_mesh, registered_receiver, sample


SIZES = {'continuous-walls': (2304, 2304), 'wall-finish': (2560, 1280), 'floor': (2048, 3072)}


def surfaces(scene, label):
    return [obj for obj in scene.objects if obj.type == 'MESH' and not obj.hide_render and (
        label == 'continuous-walls' and obj.name.startswith(('WB.wall.west.', 'WB.wall.east.')) or
        label == 'wall-finish' and obj.name.startswith('WB.wall.front.') or
        label == 'floor' and obj.name == 'Office.floor.boards')]


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument('master', type=Path)
    cli.add_argument('output', type=Path)
    cli.add_argument('--audit', action='store_true', help='Also measure the window returns and wood floor for comparison')
    cli.add_argument('--only', choices=tuple(SIZES), help='Measure just this receiver without rebaking the others')
    args = cli.parse_args(sys.argv[sys.argv.index('--')+1:])
    args.output.mkdir(parents=True, exist_ok=True)
    inputs = [Path(bpy.data.filepath), args.master, Path(__file__),
              *[Path(__file__).with_name(name+'.py') for name in
                ('pupil_bake','entry_bake','receiver_groups','surface_radiance')]]
    signature = json.dumps([bpy.app.version_string]+[hashlib.sha256(p.read_bytes()).hexdigest() for p in inputs])
    stamp = args.output/'inputs.json'
    if any(args.output.glob('*.npy')) and (not stamp.exists() or stamp.read_text()!=signature):
        raise ValueError('Inputs changed. Select a fresh bake destination.')
    stamp.write_text(signature)
    scene = bpy.context.scene
    configure(scene)
    for label,(w,h) in SIZES.items():
        if (args.only and label != args.only) or (not args.only and label!='continuous-walls' and not args.audit):
            continue
        xyz,uv,tris = master_mesh(args.master, label)
        used, remap = np.unique(tris, return_inverse=True)
        coords = uv[used].copy()
        if label == 'wall-finish':
            # This shipped chart carries KHR_texture_transform scale (1, 2).
            coords[:,1] *= 2
        obj = join_group(scene, surfaces(scene,label), label)
        obj = registered_receiver(obj,(xyz[used],coords,remap.reshape(tris.shape)))
        sample(scene,obj,args.output,label+'-colour',(w,h),'DIFFUSE',('COLOR',),1)
        sample(scene,obj,args.output,label+'-light',(w//4,h//4),'DIFFUSE',
               ('DIRECT','INDIRECT'),160,True)


if __name__ == '__main__':
    main()
