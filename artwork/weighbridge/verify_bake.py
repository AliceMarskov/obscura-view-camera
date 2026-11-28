"""Check a wall-aligned UV light map against an independent linear camera render."""
import json
from pathlib import Path

import bpy
import numpy as np
from mathutils import Vector


def pixels(image):
    values = np.empty(len(image.pixels), dtype=np.float32)
    image.pixels.foreach_get(values)
    return values.reshape(image.size[1], image.size[0], 4)[:, :, :3].copy()


def check(scene, shutter, out: Path):
    # A removable neutral calibration strip, just in front of the west wall.
    # It is present in both bake and reference, never in the scout photographs.
    x, y0, y1, z0, z1 = -2.085, -3.52, -.30, 1.25, 2.51
    width, height = 368, 144
    mesh = bpy.data.meshes.new("Calibration strip with independent light UV")
    mesh.from_pydata([(x,y0,z0),(x,y1,z0),(x,y1,z1),(x,y0,z1)], [], [(0,1,2,3)])
    mesh.update()
    uv = mesh.uv_layers.new(name='LightMap')
    for loop, coord in zip(mesh.loops, [(0,0),(1,0),(1,1),(0,1)]):
        uv.data[loop.index].uv = coord
    receiver = bpy.data.objects.new("West wall / removable density standard", mesh)
    scene.collection.objects.link(receiver)
    material = bpy.data.materials.new('Diffuse calibration surface, reflectance 0.18')
    material.use_nodes = True
    nodes, links = material.node_tree.nodes, material.node_tree.links
    nodes.clear()
    output = nodes.new('ShaderNodeOutputMaterial')
    diffuse = nodes.new('ShaderNodeBsdfDiffuse')
    albedo = .18
    diffuse.inputs['Color'].default_value = (albedo,albedo,albedo,1.)
    links.new(diffuse.outputs['BSDF'], output.inputs['Surface'])
    tex = nodes.new('ShaderNodeTexImage')
    mesh.materials.append(material)
    bpy.ops.object.select_all(action='DESELECT')
    receiver.select_set(True)
    bpy.context.view_layer.objects.active = receiver
    cam = bpy.data.cameras.new('Calibration orthographic')
    camera = bpy.data.objects.new(cam.name,cam)
    scene.collection.objects.link(camera)
    camera.location = (x+.06,(y0+y1)/2,(z0+z1)/2)
    camera.rotation_euler = Vector((-1.,0,0)).to_track_quat('-Z','Y').to_euler()
    cam.type = 'ORTHO'
    cam.ortho_scale = y1-y0
    cam.clip_start = .002
    scene.camera = camera
    scene.render.resolution_x = width
    scene.render.resolution_y = height
    scene.cycles.use_adaptive_sampling = False
    scene.cycles.use_denoising = False
    scene.cycles.samples = 256
    scene.render.bake.margin = 0
    scene.render.image_settings.file_format = 'OPEN_EXR'
    scene.render.image_settings.color_depth = '32'
    scene.render.image_settings.color_mode = 'RGB'
    def make_lightmap(label):
        image = bpy.data.images.new(label, width, height, alpha=False, float_buffer=True)
        image.colorspace_settings.name = 'Non-Color'
        tex.image = image
        nodes.active = tex
        bpy.ops.object.bake(type='DIFFUSE', pass_filter={'DIRECT','INDIRECT'}, target='IMAGE_TEXTURES')
        image.file_format = 'OPEN_EXR'
        image.filepath_raw = str(out/(label+'.exr'))
        image.save()
        return pixels(image)
    def linear_photo(label):
        path = out/(label+'.exr')
        scene.render.filepath = str(path)
        bpy.ops.render.render(write_still=True)
        raw = bpy.data.images.load(str(path),check_existing=False)
        rgb = pixels(raw)
        bpy.data.images.remove(raw)
        return rgb
    shutter.hide_render = True
    open_map = make_lightmap('wall-lightmap')
    reference = linear_photo('wall-reference')
    shutter.hide_render = False
    closed_map = make_lightmap('wall-lightmap-sealed')
    observed = linear_photo('wall-reference-sealed')
    shutter.hide_render = True
    rgb_y = np.array([.2126,.7152,.0722])
    # Integrate tiles in scene-linear radiance so shadow penumbras, antialias
    # filters and Monte Carlo noise don't dominate the comparison.
    def tiles(rgb):
        lum = (rgb@rgb_y)[8:-8,8:-8]
        return lum.reshape(8,16,22,16).mean(axis=(1,3))
    baked, direct = tiles(albedo*open_map), tiles(reference)
    sealed_peak = float(np.max(closed_map))
    reference_peak = float(np.max(observed))
    mae = float(np.abs(baked-direct).sum()/direct.sum())
    report = {
        'bake': 'Cycles diffuse direct + indirect, albedo excluded',
        'reflectance': albedo, 'maxDiffuseBounces': scene.cycles.diffuse_bounces,
        'samples': scene.cycles.samples, 'size': [width,height],
        'wallX': x, 'wallY': [y0,y1], 'wallZ': [z0,z1],
        'measurement': 'linear RGB to Rec.709 Y, averaged over 16 x 16 texels',
        'meanReference': float(direct.mean()), 'meanLightmapTimesAlbedo': float(baked.mean()),
        'relativeMeanAbsoluteError': mae, 'closedLightmapPeak': sealed_peak,
        'closedReferencePeak': reference_peak,
    }
    (out/'wall-validation.json').write_text(json.dumps(report,indent=2),encoding='utf-8')
    print(json.dumps(report),flush=True)
    assert np.isfinite(mae) and direct.mean() > .001 and mae < .06, 'Open-window reconstruction failed'
    assert sealed_peak < 1e-5 and reference_peak < 1e-5, 'Sealed room still receives light'
