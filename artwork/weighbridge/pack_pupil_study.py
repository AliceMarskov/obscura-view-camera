"""Build the local lighting study from the current browser GLB and Cycles passes."""
import argparse
import io
import json
import os
import struct
import tempfile
from pathlib import Path

import numpy as np
from PIL import Image

from pack_web_model import scene_bytes
from packed_radiance import decode, encode


def webp(pixels):
    buf = io.BytesIO()
    Image.fromarray(pixels).save(buf, 'WEBP', lossless=True, method=4, exact=True)
    return buf.getvalue()


def color_map(rgb):
    scale = float(rgb.max())
    linear = np.clip(rgb / scale, 0, 1)
    encoded = np.where(linear <= .0031308, 12.92*linear, 1.055*linear**(1/2.4)-.055)
    return np.rint(255*encoded).astype('u1'), scale


def embedded_views(doc, bin_data):
    payloads = []
    for view in doc['bufferViews']:
        physical = view.get('extensions', {}).get('EXT_meshopt_compression', view)
        start = physical.get('byteOffset', 0)
        assert physical['buffer'] == 0
        payloads.append(bin_data[start:start+physical['byteLength']])
    return payloads


def write_scene(doc, payloads, output):
    binary = bytearray()
    decoded = 0
    for view, payload in zip(doc['bufferViews'], payloads, strict=True):
        physical = view.get('extensions', {}).get('EXT_meshopt_compression', view)
        if physical is not view:
            assert view['buffer'] == 1
            view['byteOffset'] = decoded
            decoded += (view['byteLength'] + 3) & ~3
        binary.extend(bytes(-len(binary) % 4))
        physical.update(byteOffset=len(binary), byteLength=len(payload))
        binary.extend(payload)
    doc['buffers'][0]['byteLength'] = len(binary)
    if decoded:
        doc['buffers'][1]['byteLength'] = decoded
    binary.extend(bytes(-len(binary) % 4))
    header = json.dumps(doc, separators=(',', ':')).encode()
    header += b' ' * (-len(header) % 4)
    output.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=output.parent) as folder:
        staged = Path(folder)/'scene.glb'
        with staged.open('wb') as file:
            file.write(struct.pack('<4sIII4s', b'glTF',2,len(header)+len(binary)+28,len(header),b'JSON'))
            file.write(header)
            file.write(struct.pack('<I4s',len(binary),b'BIN\0'))
            file.write(binary)
        os.replace(staged, output)


def build(model, folder, output):
    if model.resolve()==output.resolve():
        raise ValueError('Keep the original model separate from the study')
    doc, bin_data = scene_bytes(model)
    views, images, textures = doc['bufferViews'], doc['images'], doc['textures']
    payloads = embedded_views(doc, bin_data)

    def image_texture(pixels, view_id=None):
        if view_id is None:
            view_id = len(views)
            views.append({'buffer': 0})
            payloads.append(b'')
        payloads[view_id] = webp(pixels)
        image = len(images)
        images.append({'bufferView': view_id, 'mimeType': 'image/webp'})
        textures.append({'sampler': 0, 'extensions': {'EXT_texture_webp': {'source': image}}})
        return len(textures)-1

    def lookup(label):
        mat = next(m for m in doc['materials'] if m['name'] == 'Weighbridge '+label)
        extras = mat['extras']
        layer = extras['bakedRadianceHalf']
        i = layer['bufferView']
        return mat, extras, layer, i, decode(payloads[i], layer)

    def load(name):
        return np.load(folder/(name+'.npy'))

    _, extras, layer, i, words = lookup('continuous-walls')
    assert words.shape == (2304, 2304, 3)
    # The west inner faces occupy rows 987..1950. Leave 20+ px of original
    # guard beside the unchanged east and return charts in their compact map.
    rest = np.concatenate((words[:992], words[1952:]), axis=0)
    payloads[i] = encode(rest)
    layer['height'] = rest.shape[0]
    plaster, albedo_scale = color_map(load('plaster'))
    ambient, ambient_scale = color_map(load('bounce')+load('sky'))
    direct = load('sun')
    full = direct[:, :, 0]
    lit = full > np.percentile(full, 94)
    sun_rgb = np.mean(direct[lit] / full[lit, None], axis=0) * full.max()
    visible = np.rint(255*full/full.max()).astype('u1')
    extras['westWindowLight'] = {
        'plaster': image_texture(plaster), 'plasterScale': albedo_scale,
        'room': image_texture(ambient), 'roomScale': ambient_scale,
        'sunMask': image_texture(visible), 'sunRGB': sun_rgb.tolist(),
    }

    mat, extras, layer, i, words = lookup('foundry')
    # Bake the matte contribution separately. Subtracting a low-resolution
    # reference lobe from the old combined appearance creates dark fringes.
    base, scale = color_map(load('iron-matte'))
    base_index = image_texture(base, i)
    old_texture = mat['pbrMetallicRoughness']['baseColorTexture']['index']
    textures[old_texture]['extensions'] = textures.pop()['extensions']
    assert base_index == len(textures)
    del extras['bakedRadianceHalf']
    extras.pop('bakedRadianceScale', None)
    eyes = json.loads((folder/'pupils.json').read_text())
    maps, scales = [], []
    for layer_index, _ in enumerate(eyes):
        size = 1664 if layer_index in (1, 2) else 640
        packed, gain = color_map(load(f'gloss-{layer_index}-{size}'))
        maps.append(image_texture(packed))
        scales.append(gain)
    if len(eyes) != 6:
        raise ValueError('Expected six surveyed positions')
    extras['pupilReflection'] = {'maps': maps, 'eyes': eyes, 'gains': scales, 'baseScale': scale}
    write_scene(doc, payloads, output)
    print('Browser GLB:', model.stat().st_size, '->', output.stat().st_size)


if __name__ == '__main__':
    cli = argparse.ArgumentParser(description=__doc__)
    for arg in ('model', 'passes', 'output'):
        cli.add_argument(arg, type=Path)
    args = cli.parse_args()
    build(args.model, args.passes, args.output)
