"""Refocus the packed 210 mm composition on the weight ticket. Run after layout_study.py.

blender -b layout.blend -P artwork/weighbridge/layout_focus.py -- --out DIRECTORY
"""
import argparse
import json
import sys
from pathlib import Path

import bpy
from mathutils import Vector


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--out', type=Path, required=True)
    args = parser.parse_args(sys.argv[sys.argv.index('--') + 1:])
    output = args.out.resolve()
    scene = bpy.context.scene
    camera = scene.objects['Study.camera.beam']
    scene.camera = camera
    data = camera.data
    settings = json.loads((output / 'setup.json').read_text(encoding='utf-8'))['beam']
    paper = scene.objects['Counterfoil pad top']
    corners = [paper.matrix_world @ Vector(p) for p in paper.bound_box]
    centre = sum(corners, Vector()) / len(corners)
    axis = camera.matrix_world.to_quaternion() @ Vector((0, 0, -1))
    distance = (centre - camera.matrix_world.translation).dot(axis)
    nominal = settings['focalMm']
    assert nominal == 210 and distance > nominal / 1000
    # Focus by moving the film at fixed entrance pupil. The film gate, f-number
    # and entrance pupil diameter stay fixed, with the real change in framing.
    extension = nominal / (1 - nominal / (1000 * distance))
    data.lens = extension
    data.dof.use_dof = True
    data.dof.focus_distance = distance
    data.dof.aperture_fstop = settings['fstop'] * extension / nominal
    prefs = bpy.context.preferences.addons['cycles'].preferences
    if scene.cycles.device == 'GPU':
        for backend in ('OPTIX', 'CUDA'):
            try:
                prefs.compute_device_type = backend
                prefs.refresh_devices()
                if any(dev.type == backend for dev in prefs.devices):
                    for dev in prefs.devices:
                        dev.use = dev.type == backend
                    break
            except (RuntimeError, TypeError):
                continue
    scene.render.filepath = str(output / 'beam-ticket.png')
    bpy.ops.render.render(write_still=True)
    metadata = dict(focalMm=nominal, extensionMm=extension, focusM=distance,
                    fstop=settings['fstop'], focusPoint=list(centre))
    (output / 'focus-variant.json').write_text(json.dumps(metadata, indent=2), encoding='utf-8')


if __name__ == '__main__':
    main()
