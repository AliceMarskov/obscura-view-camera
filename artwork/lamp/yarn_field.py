"""Cook the square physical yarn tile into an opaque, lossless WebP data texture."""
from io import BytesIO
from pathlib import Path
import json
import numpy as np
from PIL import Image


def predicted_normals(height, cut):
    h = height.astype('int16')
    dx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * (cut['reliefMm']*h.shape[1] / (510*cut['tileWidth']))
    dy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * (cut['reliefMm']*h.shape[0] / (510*cut['tileDepth']))
    normal = np.stack((-dx, dy), axis=-1) / np.sqrt(1 + dx*dx + dy*dy)[...,None]
    # Some sampled slopes sit exactly on a half-byte boundary. Snap numerical
    # roundoff there before ties-to-even (also used by Uint8ClampedArray).
    return np.rint(np.round((normal*.5 + .5)*255, 8)).astype('int16')


def pack_yarn(rgba, cut):
    size = rgba.shape[0]
    if rgba.shape != (size, size, 4) or rgba.dtype != np.uint8:
        raise ValueError('Expected a square RGBA8 yarn tile')
    prediction = predicted_normals(rgba[...,2], cut)
    diff = rgba[...,:2].astype('int16') - prediction
    residual = 2*np.abs(diff) - (diff < 0)
    escape = (residual >= 15).any(axis=2)
    codes = (residual[...,0] | (residual[...,1] << 4)).astype('uint8')
    codes[escape] = 255
    image = np.stack((rgba[...,2], rgba[...,3], codes), axis=-1)
    # Outliers keep their original two normal bytes in reading order. Keep
    # the transport opaque so a canvas readback cannot premultiply any data.
    count = int(escape.sum())
    tail = np.zeros((max(1, (count+size-1)//size), size, 3), dtype='uint8')
    tail.reshape(-1,3)[:count,:2] = rgba[...,:2][escape]
    stream = BytesIO()
    Image.fromarray(np.vstack((image, tail))).save(stream, format='WEBP', lossless=True, method=6, quality=100)
    packed = stream.getvalue()
    with Image.open(BytesIO(packed)) as saved:
        sample = np.array(saved.convert('RGB'))
    h, reflectance, code = sample[:size].transpose(2,0,1)
    fields = np.stack((code & 15, code >> 4), axis=-1).astype('int16')
    correction = (fields >> 1) ^ -(fields & 1)
    normals = (predicted_normals(h, cut) + correction).astype('uint8')
    normals[code == 255] = sample[size:].reshape(-1,3)[:count,:2]
    if not np.array_equal(np.dstack((normals,h,reflectance)), rgba):
        raise ValueError('The yarn transport changed a material channel')
    return packed


if __name__ == '__main__':
    import argparse
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument('source', type=Path)
    cli.add_argument('output', type=Path)
    args = cli.parse_args()
    settings = Path(__file__).resolve().parents[2] / 'src/scenes/lamp-cloth.json'
    with Image.open(args.source) as source:
        data = pack_yarn(np.array(source.convert('RGBA')), json.loads(settings.read_text()))
    args.output.write_bytes(data)
