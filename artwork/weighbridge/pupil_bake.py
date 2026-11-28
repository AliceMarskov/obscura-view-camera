"""Bake only the window-side wall and the angular glossy response of the castings.

Run in Blender on the complete daylight office. UVs come from the shipped
mesh's full-resolution master. The rest of the furnished room stays in Cycles.
"""
import argparse
import hashlib
import json
import struct
import sys
from pathlib import Path

import bpy
import numpy as np
from mathutils import Vector
from mathutils.kdtree import KDTree

sys.path.insert(0, str(Path(__file__).resolve().parent))
from receiver_groups import category, keep_object_coordinates
from surface_radiance import denoise


# Metres, Blender Z-up. The +0.50 m validation station is intentionally absent.
PUPILS = [
    (.91, -4.01, 1.65), (-.93, -3.09, 1.57), (.12, -3.09, 1.57),
    (-1.05, -2.06, 1.78), (.20, -4.63, 1.40), (1.31, -4.02, 1.43),
]
WEST_ROWS = (980, 1964)


def configure(scene):
    scene.render.engine = 'CYCLES'
    scene.render.use_compositing = False
    scene.cycles.use_denoising = False
    scene.cycles.use_adaptive_sampling = False
    prefs = bpy.context.preferences.addons['cycles'].preferences
    for backend in ('OPTIX', 'CUDA'):
        try:
            prefs.compute_device_type = backend
            prefs.refresh_devices()
            if any(d.type == backend for d in prefs.devices):
                for d in prefs.devices:
                    d.use = d.type == backend
                scene.cycles.device = 'GPU'
                return
        except (RuntimeError, TypeError):
            pass
    scene.cycles.device = 'CPU'


def master_mesh(path, label):
    data = path.read_bytes()
    length = struct.unpack_from('<I', data, 12)[0]
    doc = json.loads(data[20:20 + length])
    binary = memoryview(data)[28 + length:]
    primitive = next(m for m in doc['meshes'] if m['name'] == 'Weighbridge ' + label)['primitives'][0]

    def read(index):
        a = doc['accessors'][index]
        view = doc['bufferViews'][a['bufferView']]
        dtype = {5123: '<u2', 5125: '<u4', 5126: '<f4'}[a['componentType']]
        return np.frombuffer(binary[view.get('byteOffset', 0):][:view['byteLength']], dtype).reshape(a['count'], -1)

    xyz = read(primitive['attributes']['POSITION'])[:, [0, 2, 1]].copy()
    xyz[:, 1] *= -1
    uv = read(primitive['attributes']['TEXCOORD_0']) / 65535.
    return xyz, uv, read(primitive['indices']).reshape(-1, 3)


def registered_receiver(obj, master):
    # Keep the exact shipping triangle diagonal and per-corner UV even on
    # bevels. Re-tessellating a source quad can cut across two long UV charts.
    xyz, uv, triangles = master
    old = obj.data
    old_points = [obj.matrix_world @ v.co for v in old.vertices]
    tree = KDTree(len(old_points))
    owners = [set() for _ in old_points]
    for i, v in enumerate(old_points):
        tree.insert(v, i)
    tree.balance()
    for face in old.polygons:
        for index in face.vertices:
            owners[index].add(face.index)
    choices = []
    for point in xyz:
        found = tree.find_range(Vector(point), .000002)
        if not found:
            raise ValueError(f'A vertex of {obj.name} does not exist in the master')
        choices.append(set.union(*(owners[i] for _, i, _ in found)))
    inverse = obj.matrix_world.inverted()
    mesh = bpy.data.meshes.new(obj.name + ' shipping charts')
    mesh.from_pydata([inverse @ Vector(p) for p in xyz], [], triangles.tolist())
    for m in old.materials:
        mesh.materials.append(m)
    uv_layer = mesh.uv_layers.new(name='PupilBake')
    mapped = uv[triangles].copy()
    mapped[:,:,1] = 1-mapped[:,:,1]
    uv_layer.data.foreach_set('uv', mapped.astype('f').ravel())
    normals = []
    ambiguous = 0
    for face, (a,b,c) in zip(mesh.polygons, triangles):
        candidates = choices[a] & choices[b] & choices[c]
        if not candidates:
            # The exported tessellation may split a non-planar bevel on its
            # other diagonal. Preserve the matching boundary and shading lobe.
            candidates = (choices[a]&choices[b]) | (choices[b]&choices[c]) | (choices[a]&choices[c])
            ambiguous += 1
        source = max((old.polygons[i] for i in candidates), key=lambda f: f.normal.dot(face.normal))
        face.material_index = source.material_index
        face.use_smooth = source.use_smooth
        for v in (a,b,c):
            point = Vector(xyz[v])
            loop = min(source.loop_indices, key=lambda l:(old_points[old.loops[l].vertex_index]-point).length_squared)
            normals.append(tuple(old.corner_normals[loop].vector))
    mesh.normals_split_custom_set(normals)
    mesh.update()
    obj.data = mesh
    bpy.context.view_layer.update()
    print('Registered', obj.name, len(triangles), 'triangles, alternate diagonals', ambiguous, flush=True)
    return obj


def receiver(scene, parts, source, west=False):
    materials, anchors = {}, {}
    bpy.ops.object.select_all(action='DESELECT')
    for obj in parts:
        keep_object_coordinates(scene, obj, materials, anchors)
        obj.select_set(True)
    bpy.context.view_layer.objects.active = parts[0]
    bpy.ops.object.convert(target='MESH')
    bpy.ops.object.join()
    obj = bpy.context.object
    if not west:
        return registered_receiver(obj, source)
    mesh = obj.data
    mesh.calc_loop_triangles()
    xyz, uv, index = source
    # Isolate the two inside faces, including the junction between the
    # upper limewash and lower enamel. Reveals use a separate UV chart.
    ids = np.unique(index[np.all(np.abs(xyz[index, 0]+2.1)<.0002, axis=1)])
    world = np.array([tuple(obj.matrix_world @ v.co) for v in mesh.vertices])
    result = np.full((len(mesh.loops), 2), -2., 'f')
    matched = 0
    distances = []
    for tri in mesh.loop_triangles:
        pts = world[list(tri.vertices)]
        if not np.all(np.abs(pts[:, 0] + 2.1) < .0002):
            continue
        gap = np.linalg.norm(pts[:,None,:]-xyz[ids], axis=2)
        distances.extend(np.min(gap, axis=1))
        mapped = uv[ids[np.argmin(gap, axis=1)]].copy()
        mapped[:, 1] = (mapped[:, 1] * 2304 - WEST_ROWS[0]) / (WEST_ROWS[1] - WEST_ROWS[0])
        mapped[:, 1] = 1. - mapped[:, 1]
        result[list(tri.loops)] = mapped
        matched += 1
    print('UV registration', obj.name, matched, len(index), np.percentile(distances, [50, 95, 99, 100]), flush=True)
    if max(distances) > .0001 or matched != 4:
        raise ValueError(f'Source mesh registration failed: {matched} triangles, {max(distances)} m')
    layer = mesh.uv_layers.new(name='PupilBake')
    layer.data.foreach_set('uv', result.ravel())
    # Keep the original active rendering UV for any source material using it.
    return obj


def sample(scene, obj, folder, name, size, kind, passes, samples, filtered=False):
    target = folder / (name + '.npy')
    if target.exists():
        return
    w, h = size
    image = bpy.data.images.new(name, w, h, alpha=False, float_buffer=True)
    image.colorspace_settings.name = 'Non-Color'
    nodes = []
    for mat in set(obj.data.materials):
        tree = mat.node_tree.nodes
        active = tree.active
        node = tree.new('ShaderNodeTexImage')
        node.image = image
        tree.active = node
        nodes.append((tree, active, node))
    try:
        bpy.ops.object.select_all(action='DESELECT')
        obj.select_set(True)
        bpy.context.view_layer.objects.active = obj
        scene.cycles.samples = samples
        bpy.ops.object.bake(type=kind, pass_filter=set(passes), target='IMAGE_TEXTURES',
                            uv_layer='PupilBake', margin=5, margin_type='EXTEND', use_clear=True)
        pixels = np.empty((h, w, 4), np.float32)
        image.pixels.foreach_get(pixels.ravel())
        rgb = np.ascontiguousarray(pixels[::-1, :, :3])
        if filtered:
            rgb = denoise(rgb)
        if not np.isfinite(rgb).all() or np.max(rgb) <= 0:
            raise ValueError(name + ' bake is empty or invalid')
        with target.with_suffix('.tmp').open('wb') as stream:
            np.save(stream, rgb)
        target.with_suffix('.tmp').replace(target)
        print('PASS', name, size, float(rgb.max()), flush=True)
    finally:
        for tree, active, node in nodes:
            tree.remove(node)
            tree.active = active
        bpy.data.images.remove(image)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('master', type=Path)
    parser.add_argument('output', type=Path)
    args = parser.parse_args(sys.argv[sys.argv.index('--') + 1:])
    out = args.output
    out.mkdir(parents=True, exist_ok=True)
    inputs = [Path(bpy.data.filepath), args.master, Path(__file__), Path(__file__).with_name('surface_radiance.py')]
    signature = json.dumps([hashlib.sha256(p.read_bytes()).hexdigest() for p in inputs]+[bpy.app.version_string])
    stamp = out/'bake-inputs.json'
    if stamp.exists() and stamp.read_text()!=signature or not stamp.exists() and any(out.glob('*.npy')):
        raise ValueError('Bake inputs changed. Choose a fresh output directory.')
    stamp.write_text(signature)
    scene = bpy.context.scene
    configure(scene)
    west = receiver(scene, [o for o in scene.objects if o.name in ('WB.wall.west.upper', 'WB.wall.west.lower')],
                    master_mesh(args.master, 'continuous-walls'), west=True)
    sun = scene.objects['Exterior sun']
    sky = scene.world.node_tree.nodes['Background'].inputs['Strength']
    strength, hidden = sky.default_value, sun.hide_render
    try:
        sample(scene, west, out, 'plaster', (2304, 984), 'DIFFUSE', ('COLOR',), 1)
        sky.default_value = 0
        sample(scene, west, out, 'sun', (1536, 656), 'DIFFUSE', ('DIRECT',), 48)
        sky.default_value = strength
        sample(scene, west, out, 'bounce', (576, 246), 'DIFFUSE', ('INDIRECT',), 160, True)
        sun.hide_render = True
        sample(scene, west, out, 'sky', (576, 246), 'DIFFUSE', ('DIRECT',), 160, True)
    finally:
        sky.default_value, sun.hide_render = strength, hidden
    parts = [o for o in scene.objects if o.type == 'MESH' and not o.hide_render and category(scene, o) == 'foundry']
    iron = receiver(scene, parts, master_mesh(args.master, 'foundry'))
    scene.camera = scene.objects['wide']
    scene.render.bake.view_from = 'ACTIVE_CAMERA'
    sample(scene, iron, out, 'iron-color', (2560, 2560), 'DIFFUSE', ('COLOR',), 1)
    sample(scene, iron, out, 'iron-light', (2560, 2560), 'DIFFUSE', ('DIRECT','INDIRECT'), 112)
    try:
        sky.default_value = 0
        sample(scene, iron, out, 'iron-sun', (2560, 2560), 'DIFFUSE', ('DIRECT',), 32)
    finally:
        sky.default_value = strength
    if not (out/'iron-matte.npy').exists():
        matte = np.load(out/'iron-color.npy')
        direct = np.load(out/'iron-sun.npy')
        indirect = np.maximum(0., np.load(out/'iron-light.npy')-direct)
        np.save(out/'iron-matte.npy', matte*(direct+denoise(indirect, albedo=matte)))
    for i, location in enumerate(PUPILS):
        scene.camera.location = location
        bpy.context.view_layer.update()
        size = 1664 if i in (1, 2) else 640
        sample(scene, iron, out, f'gloss-{i}-{size}', (size, size), 'GLOSSY',
               ('COLOR', 'DIRECT', 'INDIRECT'), 96, True)
    (out / 'pupils.json').write_text(json.dumps([[x, z, -y] for x, y, z in PUPILS]))


if __name__ == '__main__':
    main()
