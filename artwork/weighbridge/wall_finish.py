"""Bake painted wall finishes in surface UVs, independent of the three camera positions."""
import bpy
import numpy as np

from surface_radiance import denoise


def wall_radiance(scene, obj, size, uv):
    # Filter the noisy light passes before combining them with the actual paint
    # colour. Filtering the completed image wipes away small variations in paint.
    target = bpy.data.images.new('Painted walls - linear bake', size, size,
                                 alpha=False, float_buffer=True)
    target.colorspace_settings.name = 'Non-Color'
    active = []
    for mat in dict.fromkeys(obj.data.materials):
        nodes = mat.node_tree.nodes
        old = nodes.active
        tex = nodes.new('ShaderNodeTexImage')
        tex.image = target
        nodes.active = tex
        active.append((nodes, old, tex))
    old_samples = scene.cycles.samples
    old_camera = scene.camera
    old_view = scene.render.bake.view_from
    def capture(kind, passes):
        bpy.ops.object.bake(type=kind, pass_filter=passes, target='IMAGE_TEXTURES',
                            uv_layer=uv, margin=10, margin_type='EXTEND', use_clear=True)
        pixels = np.empty(size * size * 4, np.float32)
        target.pixels.foreach_get(pixels)
        return pixels.reshape(size, size, 4)[:, :, :3].copy()
    try:
        scene.camera = bpy.data.objects['wide']
        scene.render.bake.view_from = 'ACTIVE_CAMERA'
        scene.cycles.samples = max(old_samples, 256)
        direct_and_bounced = denoise(capture('DIFFUSE', {'DIRECT','INDIRECT'}))
        scene.cycles.samples = 1
        colour = capture('DIFFUSE', {'COLOR'})
        result = direct_and_bounced * colour
        del direct_and_bounced, colour
        scene.cycles.samples = max(old_samples, 256)
        result += denoise(capture('GLOSSY', {'COLOR','DIRECT','INDIRECT'}))
        if not np.isfinite(result).all() or result.max() <= 0:
            raise ValueError('Painted wall bake contains no valid daylight')
        return result
    finally:
        scene.cycles.samples = old_samples
        scene.camera = old_camera
        scene.render.bake.view_from = old_view
        for nodes, old, tex in active:
            nodes.remove(tex)
            nodes.active = old
        bpy.data.images.remove(target)
