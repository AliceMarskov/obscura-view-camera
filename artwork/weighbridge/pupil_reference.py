"""Render independent, finite-aperture Cycles references at the tested pupils."""
import argparse
import json
import sys
from pathlib import Path

import bpy
import numpy as np
from mathutils import Matrix, Vector

sys.path.insert(0, str(Path(__file__).resolve().parent))
from pupil_bake import configure
from receiver_groups import category
from surface_radiance import read_pass


def main():
    cli = argparse.ArgumentParser()
    cli.add_argument('cameras', type=Path)
    cli.add_argument('output', type=Path)
    args = cli.parse_args(sys.argv[sys.argv.index('--')+1:])
    folder = args.output.resolve()
    folder.mkdir(exist_ok=True, parents=True)
    scene = bpy.context.scene
    configure(scene)
    scene.cycles.samples = 384
    scene.cycles.use_adaptive_sampling = True
    scene.cycles.adaptive_threshold = .009
    scene.cycles.use_denoising = True
    for obj in scene.objects:
        obj.pass_index = int(obj.type == 'MESH' and category(scene, obj) == 'foundry')
    layer = scene.view_layers[0]
    layer.use_pass_object_index = layer.use_pass_normal = True
    scene.use_nodes = scene.render.use_compositing = True
    tree = scene.node_tree
    tree.nodes.clear()
    image = tree.nodes.new('CompositorNodeRLayers')
    tree.links.new(image.outputs['Image'], tree.nodes.new('CompositorNodeComposite').inputs[0])
    out = tree.nodes.new('CompositorNodeOutputFile')
    out.base_path = str(folder)
    out.format.file_format = scene.render.image_settings.file_format = 'OPEN_EXR'
    out.format.color_depth = scene.render.image_settings.color_depth = '32'
    tree.links.new(image.outputs['IndexOB'], out.inputs[0])
    out.file_slots.new('normal')
    tree.links.new(image.outputs['Normal'], out.inputs[1])
    cam = scene.camera
    cam.data.sensor_fit = 'HORIZONTAL'
    cam.data.clip_start = .01
    scene.render.resolution_percentage = 100
    scene.render.use_border = False

    def axis(v):
        return Vector((v[0], -v[2], v[1]))

    for shot in json.loads(args.cameras.read_text(encoding='utf8')):
        key = shot['id']
        r, lens = shot['rig'], shot['lens']
        cam.location = axis(lens['o']) / 1000
        cam.rotation_euler = Matrix(tuple(axis(lens[k]) for k in ('x','y','n'))).transposed().to_euler()
        zoom, x, y = shot['crop']
        assert x == y == 0 and not any(r['rear'].values()) and not any(r['front'].values())
        cam.data.lens = r['extension']
        cam.data.sensor_width = r['width']/zoom
        cam.data.shift_x = cam.data.shift_y = 0
        cam.data.dof.use_dof = True
        cam.data.dof.focus_object = None
        cam.data.dof.aperture_blades = 0
        cam.data.dof.focus_distance = r['focal']*r['extension']/(r['extension']-r['focal'])/1000
        cam.data.dof.aperture_fstop = r['aperture'] * r['extension']/r['focal']
        scene.render.resolution_x, scene.render.resolution_y = shot['width'], shot['height']
        scene.render.pixel_aspect_x = 1
        scene.render.pixel_aspect_y = r['height']/r['width']*shot['width']/shot['height']
        for slot, attr in zip(out.file_slots, ('mask','normal')):
            slot.path = key+'-'+attr+'-'
        raw = folder/(key+'.exr')
        scene.render.filepath = str(raw)
        bpy.ops.render.render(write_still=True)
        np.save(folder/(key+'.npy'), read_pass(raw)[::-1])
        for attr in ('mask', 'normal'):
            pix = read_pass(next(folder.glob(key+'-'+attr+'-*.exr')))[::-1]
            np.save(folder/(key+'-'+attr+'.npy'), pix[:,:,0] if attr=='mask' else pix)


if __name__ == '__main__':
    main()
