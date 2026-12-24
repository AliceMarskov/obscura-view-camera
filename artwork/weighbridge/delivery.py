"""Reassemble the tested compact textures on any build host without an encoder.

Run with --freeze only after reviewing a fresh compact_scenery.py output.
The release path reads the reviewed texture files and verifies the complete
model hash. Geometry, per-vertex light, reflection fields and other images
are read from the common original. No image is re-encoded during release.
"""
import argparse
from hashlib import sha256
import json
from pathlib import Path
from tempfile import TemporaryDirectory
from glb_io import scene_bytes, embedded_views, write_scene

ROOT = Path(__file__).resolve().parents[2]
FULL = ROOT / 'public' / 'scenery'
REVIEWED = ROOT / 'artwork' / 'compact'
ASSEMBLED = ROOT / '.preview' / 'compact-assets'
OFFICE = 'weighbridge.glb'
WINDOWS = ['coast-west-window.webp', 'coast-upper-windows.webp']
AVIF = ('floor', 'cloth', 'sill', 'room', 'joinery', 'seat', 'rear-bay', 'envelope',
        'side-door', 'passage', 'cornice')
GUARDED = ('facade', 'yard')


def check(file, expected):
    if sha256(file.read_bytes()).hexdigest() != expected:
        raise ValueError(f'Compact asset digest mismatch: {file.name}')


def parts(doc):
    used = set()
    for name in AVIF + GUARDED:
        m = next(m for m in doc['materials'] if m['name'] == 'Weighbridge ' + name)
        if set(m['extras']) != {'bakedRadianceScale'}:
            raise ValueError('Unexpected material: ' + name)
        tex = doc['textures'][m['pbrMetallicRoughness']['baseColorTexture']['index']]
        ext = tex['extensions']
        image = doc['images'][ext['EXT_texture_webp']['source']]
        index = image['bufferView']
        if index in used:
            raise ValueError('Shared texture: ' + name)
        used.add(index)
        if name in AVIF:
            ext['EXT_texture_avif'] = ext.pop('EXT_texture_webp')
            image['mimeType'] = 'image/avif'
        yield index, name + ('.avif' if name in AVIF else '.webp')
    for field in ('extensionsUsed','extensionsRequired'):
        doc[field].append('EXT_texture_avif')


def assemble(source, output):
    manifest = source / 'manifest.json'
    info = json.loads(manifest.read_text(encoding='utf8'))
    entries = info['files']
    if info['schema'] != 1 or set(entries) != {OFFICE, *WINDOWS}:
        raise ValueError('Unexpected compact manifest')
    for name, entry in entries.items():
        check(FULL/name, entry['original'])
        if entry['file'] != name.replace('.webp','.avif'):
            raise ValueError('Unexpected variant filename')
    doc, binary = scene_bytes(FULL/OFFICE)
    blobs = embedded_views(doc, binary)
    for idx, file in parts(doc):
        blobs[idx] = (source/file).read_bytes()
    write_scene(doc, blobs, output/OFFICE)
    for name in WINDOWS:
        file = entries[name]['file']
        (output/file).write_bytes((source/file).read_bytes())
    for entry in entries.values():
        check(output/entry['file'],entry['sha256'])
    (output/'manifest.json').write_bytes(manifest.read_bytes())


def run(freeze):
    ASSEMBLED.parent.mkdir(exist_ok=True)
    with TemporaryDirectory(dir=ASSEMBLED.parent) as tmp:
        folder = Path(tmp)
        if freeze:
            original, _ = scene_bytes(FULL/OFFICE)
            compact, binary = scene_bytes(ASSEMBLED/OFFICE)
            blobs = embedded_views(compact, binary)
            inputs = folder / 'inputs'
            inputs.mkdir()
            for index, filename in parts(original):
                (inputs/filename).write_bytes(blobs[index])
            for file in ['manifest.json']+[n.replace('.webp','.avif') for n in WINDOWS]:
                (inputs/file).write_bytes((ASSEMBLED/file).read_bytes())
            assemble(inputs, folder)
            archive, destination = inputs, REVIEWED
        else:
            assemble(REVIEWED, folder)
            archive, destination = folder, ASSEMBLED
        destination.mkdir(exist_ok=True)
        for file in sorted(archive.iterdir(), key=lambda p:p.name=='manifest.json'):
            file.replace(destination/file.name)
    print('Verified 13 office textures and two reflection fields against the approved hashes.')


if __name__=='__main__':
    cli=argparse.ArgumentParser(description=__doc__)
    cli.add_argument('--freeze',action='store_true')
    run(cli.parse_args().freeze)
