"""Build the separate smaller trial in .preview without changing any source map.

Requires avifenc from AOMedia libavif, Python, NumPy and Pillow (AVIF + WebP).
Only approved opaque colour textures are transcoded. Optical data and glass
reflection lookups are never interpreted as subsampled video.
"""
from __future__ import annotations

import argparse
from hashlib import sha256
from io import BytesIO
import json
from pathlib import Path
from subprocess import check_output, run, DEVNULL
from tempfile import TemporaryDirectory

import numpy as np
from PIL import Image

from pack_pupil_study import embedded_views, webp, write_scene
from pack_web_model import scene_bytes

ROOT = Path(__file__).resolve().parents[2]
SOURCE = ROOT / 'public' / 'scenery'
DERIVED = ROOT / '.preview' / 'compact-assets'
OFFICE = 'weighbridge.glb'
WINDOWS = ['coast-west-window.webp', 'coast-upper-windows.webp']
# Keep the six reflection probes, all lighting layers, paper, desktop,
# scale and inscriptions, geometry, normals and vertex light as supplied.
QUALITY = {
    'floor':96, 'cloth':90, 'sill':96, 'room':96, 'joinery':96,
    'seat':93, 'rear-bay':93, 'envelope':93, 'side-door':93,
    'passage':93, 'cornice':96
}
PROTECT_SHADOWS = ('facade', 'yard')


def unpack(raw):
    with Image.open(BytesIO(raw)) as image:
        if image.mode != 'RGB' or image.info.get('icc_profile'):
            raise ValueError('Only untagged opaque RGB8 textures can follow this recipe')
        return np.asarray(image)


def encode_rgb(pixels, quality, encoder, work):
    # Full-range identity matrix, sRGB transfer and no chroma subsampling.
    # This avoids YCbCr shifts in the dim, nearly neutral office walls.
    png, coded = work / 'input.png', work / 'encoded.avif'
    Image.fromarray(pixels).save(png, compress_level=1)
    run([encoder, '-j','6','-s','5','-q',str(quality),'--cicp','1/13/0',
         '-r','full','-y','444',str(png),str(coded)],check=True,stdout=DEVNULL)
    return coded.read_bytes()


def guarded_codes(pixels):
    # High-gain exterior maps amplify ringing at small, bright window edges.
    # Leave the ends untouched. Change any other code by at most 1 in 255.
    x = pixels.astype(np.int16)
    return webp(np.where((x<28)|(x>252),x,3*((x+1)//3)).astype(np.uint8))


def variant(label, raw, quality, encoder, work, report):
    original = unpack(raw)
    result = encode_rgb(original,quality,encoder,work) if quality else guarded_codes(original)
    restored = unpack(result)
    if restored.shape != original.shape or len(result) >= len(raw):
        raise ValueError('Unexpected dimensions or byte count: '+label)
    diff = restored.astype('f')-original
    peak = int(np.abs(diff).max())
    if peak > (12 if quality else 1):
        raise ValueError('Excessive deviation in '+label)
    if not quality and np.any(diff[(original<28)|(original>252)]):
        raise ValueError('Shadow or highlight changed: '+label)
    report[label] = dict(sourceBytes=len(raw),bytes=len(result),quality=quality,
                         maxCodeError=peak,meanAbsCodeError=float(np.abs(diff).mean()),
                         channelBias=diff.mean((0,1),dtype='d').tolist())
    print(f'{label}: {len(raw):,} -> {len(result):,}', flush=True)
    return result


def make_office(output, encoder, work, report):
    doc,binary = scene_bytes(SOURCE/OFFICE)
    blobs = embedded_views(doc,binary)
    changed = set()
    for name in [*QUALITY,*PROTECT_SHADOWS]:
        material = next(m for m in doc['materials'] if m['name']=='Weighbridge '+name)
        if set(material['extras']) != {'bakedRadianceScale'}:
            raise ValueError('No longer a simple radiance texture: '+name)
        index = material['pbrMetallicRoughness']['baseColorTexture']['index']
        ext = doc['textures'][index]['extensions']
        image = doc['images'][ext['EXT_texture_webp']['source']]
        view = image['bufferView']
        if view in changed:
            raise ValueError('Two materials use the same texture')
        changed.add(view)
        blobs[view] = variant(name,blobs[view],QUALITY.get(name),encoder,work,report)
        if name in QUALITY:
            image['mimeType'] = 'image/avif'
            ext['EXT_texture_avif'] = ext.pop('EXT_texture_webp')
    for key in ['extensionsUsed','extensionsRequired']:
        if 'EXT_texture_avif' not in doc[key]:
            doc[key].append('EXT_texture_avif')
    write_scene(doc,blobs,output)
    # Test stored spans, including meshopt data and every unmodified light
    # component, independently of regenerated offsets and four-byte padding.
    check,stored = scene_bytes(output)
    if embedded_views(check,stored) != blobs:
        raise ValueError('Repacked office data mismatch')


def digest(path):
    return sha256(path.read_bytes()).hexdigest()


def build(encoder):
    version=check_output([encoder,'--version'],text=True).splitlines()[0]
    print(version,flush=True)
    DERIVED.parent.mkdir(parents=True,exist_ok=True)
    with TemporaryDirectory(dir=DERIVED.parent) as temp:
        root=Path(temp)
        report={}
        make_office(root/OFFICE,encoder,root,report)
        entries={}
        for name in WINDOWS+[OFFICE]:
            src=SOURCE/name
            target=root/(name.replace('.webp','.avif'))
            if name!=OFFICE:
                target.write_bytes(variant(name,src.read_bytes(),90,encoder,root,report))
            entries[name]=dict(original=digest(src),file=target.name,
                               sha256=digest(target),size=target.stat().st_size)
        manifest=dict(schema=1,encoder=version,files=entries,surfaces=report)
        (root/'manifest.json').write_text(json.dumps(manifest,indent=2)+'\n',encoding='utf8')
        DERIVED.mkdir(parents=True,exist_ok=True)
        if DERIVED.is_symlink() or DERIVED.resolve().parent!=DERIVED.parent.resolve():
            raise ValueError('Unexpected output folder')
        for filename in [v['file'] for v in entries.values()]+['manifest.json']:
            (root/filename).replace(DERIVED/filename)
        print('Verified compact sources written to',DERIVED)


if __name__=='__main__':
    cli=argparse.ArgumentParser(description=__doc__)
    cli.add_argument('--encoder',default='avifenc')
    build(cli.parse_args().encoder)
