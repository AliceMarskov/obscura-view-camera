"""Bake both original west-wall meshes for the sunny weighbridge scout."""
import json
import math
from pathlib import Path

import bpy
import numpy as np


UV_NAME = "WestWallLightUV"


def wall_chart(mesh, width, height):
    """Use the upper atlas for the inward (+X) face; pack the others separately."""
    faces = list(mesh.polygons)
    if len(faces) != 6 or any(len(f.loop_indices) != 4 for f in faces):
        raise ValueError(f"{mesh.name}: expected a six-sided wall slab")
    inside = max(faces, key=lambda face: face.normal.x)
    if inside.normal.x < .999:
        raise ValueError(f"{mesh.name}: no inward (+X) wall face")
    layer = mesh.uv_layers.get(UV_NAME) or mesh.uv_layers.new(name=UV_NAME)
    pad_x, pad_y = 4/width, 4/height
    small_row = .13
    for index, face in enumerate([inside]+[face for face in faces if face != inside]):
        uv_min = (pad_x, small_row+pad_y) if index == 0 else ((index-1)/5+pad_x, pad_y)
        uv_max = (1-pad_x, 1-pad_y) if index == 0 else (index/5-pad_x, small_row-pad_y)
        normal = face.normal
        if abs(normal.x) > .5:
            axes = (1, 2)
        elif abs(normal.y) > .5:
            axes = (0, 2)
        else:
            axes = (0, 1)
        coords = [mesh.vertices[mesh.loops[i].vertex_index].co for i in face.loop_indices]
        low = [min(point[a] for point in coords) for a in axes]
        high = [max(point[a] for point in coords) for a in axes]
        for i, point in zip(face.loop_indices, coords):
            layer.data[i].uv = [
                uv_min[j]+(point[a]-low[j])/(high[j]-low[j])*(uv_max[j]-uv_min[j])
                for j, a in enumerate(axes)
            ]
        if index == 0:
            inward = {"face": face.index, "uvMin": uv_min, "uvMax": uv_max,
                      "localY": [low[0], high[0]], "localZ": [low[1], high[1]]}
    return inward


def bake_wall(scene, obj, out, height):
    mesh = obj.data
    width = 512
    if len(mesh.materials) != 1:
        raise ValueError(f"{obj.name}: expected one wall finish")
    original = mesh.materials[0]
    previous_uv = mesh.uv_layers.active.name if mesh.uv_layers.active else None
    previous_render = next((uv.name for uv in mesh.uv_layers if uv.active_render), None)
    inward = wall_chart(mesh, width, height)
    material = original.copy()
    mesh.materials[0] = material
    image = bpy.data.images.new(obj.name+" daylight", width, height, alpha=False, float_buffer=True)
    suffix = obj.name.split(".")[-1]
    filename = "west-"+suffix+"-light.exr"
    try:
        image.colorspace_settings.name = "Non-Color"
        target = material.node_tree.nodes.new("ShaderNodeTexImage")
        target.image = image
        material.node_tree.nodes.active = target
        bpy.ops.object.select_all(action='DESELECT')
        obj.select_set(True)
        bpy.context.view_layer.objects.active = obj
        bpy.ops.object.bake(type='DIFFUSE', pass_filter={'DIRECT', 'INDIRECT'},
                            target='IMAGE_TEXTURES', uv_layer=UV_NAME, margin=2,
                            use_clear=True, use_selected_to_active=False)
        image.filepath_raw = str(out/filename)
        image.file_format = 'OPEN_EXR'
        image.save()
        pixels = np.empty(width*height*4, dtype=np.float32)
        image.pixels.foreach_get(pixels)
        rgb = pixels.reshape(height, width, 4)[:, :, :3]
        if not np.isfinite(rgb).all():
            raise ValueError(f"{obj.name}: non-finite light samples")
        # GPU/browser round-trip checkpoints. V=0 is at the bottom.
        samples = []
        for y in (.28, .42, .64, .8):
            for x in (.18, .39, .61, .84):
                i, j = int(x*width), int(y*height)
                samples.append({"pixel": [i,j], "rgb": rgb[j,i].tolist()})
        if not any(max(s["rgb"]) > 0.001 for s in samples):
            raise ValueError(f"{obj.name}: unexpected dark bake")
        return {"mesh": obj.name, "finish": original.name, "file": filename,
                "size": [width, height], "inward": inward, "samples": samples}
    finally:
        mesh.materials[0] = original
        bpy.data.materials.remove(material)
        bpy.data.images.remove(image)
        if previous_uv is not None:
            mesh.uv_layers.active = mesh.uv_layers[previous_uv]
        if previous_render is not None:
            mesh.uv_layers[previous_render].active_render = True


def bake_west(scene, out):
    """Leave the independent light UV on the original slabs; retain their finish."""
    out = Path(out)
    out.mkdir(parents=True, exist_ok=True)
    saved_selection = list(bpy.context.selected_objects)
    saved_active = bpy.context.view_layer.objects.active
    cycles = scene.cycles
    saved_settings = cycles.samples, cycles.use_adaptive_sampling, cycles.use_denoising
    try:
        cycles.samples, cycles.use_adaptive_sampling, cycles.use_denoising = 256, False, False
        charts = [bake_wall(scene, scene.objects["WB.wall.west."+part], out, height)
                  for part, height in (("upper", 224), ("lower", 176))]
        manifest = {
            "pass": "Cycles diffuse direct + indirect, with receiver color excluded",
            "uvLayer": UV_NAME, "linearColorSpace": "Linear Rec.709",
            "threeJsMeshStandardLightMapIntensity": math.pi,
            "samplesPerTexel": cycles.samples, "diffuseBounces": cycles.diffuse_bounces,
            "charts": charts,
        }
        (out/"west-wall.json").write_text(json.dumps(manifest, indent=2), encoding="utf8")
        print("Baked the two original west wall slabs in", out, flush=True)
        return manifest
    finally:
        cycles.samples, cycles.use_adaptive_sampling, cycles.use_denoising = saved_settings
        bpy.ops.object.select_all(action='DESELECT')
        for obj in saved_selection:
            obj.select_set(True)
        bpy.context.view_layer.objects.active = saved_active
