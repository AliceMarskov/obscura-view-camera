"""Export a browser GLB from the complete daylight bake. Requires Pillow with WebP."""
import argparse
import io
import json
import os
from pathlib import Path
import struct
import subprocess
import sys
import tempfile

from PIL import Image
from packed_radiance import repack
from atlas import trim_radiance

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from pack_webp import smallest_exact


def scene_bytes(source):
    raw = source.read_bytes()
    if struct.unpack_from('<4sII', raw) != (b'glTF', 2, len(raw)):
        raise ValueError('Expected a binary glTF 2 model')
    length, kind = struct.unpack_from('<I4s', raw, 12)
    if kind != b'JSON':
        raise ValueError('Missing JSON chunk')
    doc = json.loads(raw[20:20 + length])
    binary_length, kind = struct.unpack_from('<I4s', raw, 20 + length)
    if kind != b'BIN\0' or length + 28 + binary_length != len(raw):
        raise ValueError('Expected one embedded binary buffer')
    return doc, memoryview(raw)[28 + length:]


def encode_scene(source, output):
    if source.resolve() == output.resolve():
        raise ValueError('Keep the complete bake separate from the browser export')
    doc, binary = scene_bytes(source)
    views = doc['bufferViews']
    images = doc['images']
    textures = doc['textures']
    baked = set()
    regular = set()
    probes = set()
    for material in doc['materials']:
        extras = material.get('extras', {})
        colour = material['pbrMetallicRoughness'].get('baseColorTexture')
        if colour:
            texture = colour['index']
            (baked if 'bakedRadianceHalf' in extras else regular).add(texture)
        if 'doorReflection' in extras:
            probes.add(extras['doorReflection']['texture'])
    baked_images = {textures[t]['source'] for t in baked}
    regular_images = {textures[t]['source'] for t in regular}
    probe_images = {textures[t]['source'] for t in probes}
    if baked_images & (regular_images | probe_images):
        raise ValueError('A compatibility thumbnail would replace an active material')

    replacements, crops = trim_radiance(doc, binary)
    converted = set()
    for index in sorted(baked_images | (regular_images - probe_images)):
        image = images[index]
        view_index = image['bufferView']
        view = views[view_index]
        start = view.get('byteOffset', 0)
        data = binary[start:start + view['byteLength']]
        with Image.open(io.BytesIO(data)) as original:
            if original.format != 'PNG' or original.mode not in ('RGB', 'RGBA'):
                raise ValueError('Run the export from the original PNG bake')
            encoded = io.BytesIO()
            if index in baked_images:
                # External glTF viewers can still see the room. The workbench samples
                # the full precision RGB16F buffer on these three surfaces.
                preview = original.crop(crops[index]) if index in crops else original
                preview.thumbnail((256, 256), Image.Resampling.BOX)
                preview.save(encoded, 'PNG', optimize=True)
            else:
                encoded.write(smallest_exact(original))
                if encoded.getbuffer().nbytes >= len(data):
                    continue
                converted.add(index)
                image['mimeType'] = 'image/webp'
            replacements[view_index] = encoded.getvalue()

    if converted:
        for texture in textures:
            if texture.get('source') in converted:
                texture.setdefault('extensions', {})['EXT_texture_webp'] = {'source': texture.pop('source')}
        doc.setdefault('extensionsUsed', []).append('EXT_texture_webp')
        doc.setdefault('extensionsRequired', []).append('EXT_texture_webp')

    payload = bytearray()
    for index, view in enumerate(views):
        start, length = view.get('byteOffset', 0), view['byteLength']
        content = replacements.get(index, binary[start:start + length])
        payload.extend(bytes(-len(payload) % 4))
        view.update(byteOffset=len(payload), byteLength=len(content))
        payload.extend(content)
    doc['buffers'][0]['byteLength'] = len(payload)
    payload.extend(bytes(-len(payload) % 4))
    header = json.dumps(doc, separators=(',', ':')).encode()
    header += b' ' * (-len(header) % 4)
    output.parent.mkdir(parents=True, exist_ok=True)
    glb = (struct.pack('<4sIII4s', b'glTF', 2, 28 + len(header) + len(payload), len(header), b'JSON')
           + header + struct.pack('<I4s', len(payload), b'BIN\0') + payload)
    with tempfile.TemporaryDirectory(dir=output.parent) as folder:
        intermediate, packed = Path(folder)/'surfaces.glb', Path(folder)/'packed.glb'
        intermediate.write_bytes(repack(glb))
        subprocess.run(['node', str(Path(__file__).with_name('pack_geometry.mjs')), intermediate, packed], check=True)
        os.replace(packed, output)
    print(f'{len(converted)} lossless WebP textures, {len(baked_images)} compatibility thumbnails, '
          f'{source.stat().st_size:,} -> {output.stat().st_size:,} bytes')


if __name__ == '__main__':
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument('source', type=Path)
    cli.add_argument('output', type=Path)
    options = cli.parse_args()
    encode_scene(options.source, options.output)
