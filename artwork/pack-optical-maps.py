"""Cook the two sky maps, two reflection atlases and the linen transport.

The HDR, camera readbacks and original yarn field remain artist inputs.
Run from any directory. --check compares the cooked files without writing.
"""
import argparse
from io import BytesIO
from pathlib import Path
import re
import struct
import zlib

import numpy as np
from PIL import Image

SCENERY = Path(__file__).resolve().parents[1] / 'public' / 'scenery'


def signed(values, bits):
    half = 1 << (bits - 1)
    return ((values.astype('int32') + half) & (2 * half - 1)) - half


def encode_plane(values, bits, method):
    mask = (1 << bits) - 1
    if values.min() == values.max():
        payload = (int(values.flat[0]) & mask).to_bytes(bits // 8, 'little')
        return struct.pack('<BI', 255, len(payload)) + payload
    plane = signed(values, bits)
    left = np.zeros_like(plane)
    top = np.zeros_like(plane)
    left[:, 1:] = plane[:, :-1]
    top[1:] = plane[:-1]
    kind = method & 7
    if kind == 4:
        corner = np.zeros_like(plane)
        corner[1:, 1:] = plane[:-1, :-1]
        pred = np.clip(left + top - corner, np.minimum(left, top), np.maximum(left, top))
    elif kind == 1:
        pred = left
    elif kind == 2:
        pred = top
    else:
        assert kind == 0
        pred = 0
    delta = signed(plane - pred, bits)
    if method & 8:
        delta = (delta << 1) ^ (delta >> (bits - 1))
    raw = b''.join((delta >> shift).astype('u1').tobytes() for shift in range(0, bits, 8))
    payload = zlib.compress(raw, 6)
    return struct.pack('<BI', method, len(payload)) + payload


def field(maps, parents, recipes):
    height, width, channels = maps[0].shape
    bits = maps[0].itemsize * 8
    out = bytearray(struct.pack('<4sHHBBB', b'LF01', width, height, channels, bits, len(maps)))
    out.extend(255 if p is None else p for p in parents)
    for image, parent, (flags, methods) in zip(maps, parents, recipes, strict=True):
        if parent is not None and np.array_equal(image, maps[parent]):
            out.append(3)
            continue
        out.extend([int(parent is not None), flags])
        values = (image if parent is None else image - maps[parent]).astype('int32')
        if flags & 1:
            values[:, :, 0] -= values[:, :, 1]
        if flags & 2:
            values[:, :, 2] -= values[:, :, 1]
        for c, method in enumerate(methods):
            out.extend(encode_plane(values[:, :, c], bits, method))
    return bytes(out)


def read_probe(payload, width, height, channels):
    raw = np.frombuffer(zlib.decompress(payload), 'u1').reshape(channels * 2, height, width)
    full = np.cumsum(raw, axis=2, dtype='u1').astype('<u2')
    return (full[::2] | (full[1::2] << 8)).transpose(1, 2, 0)


def read_sky(raw):
    dims = re.search(rb'\n-Y (\d+) \+X (\d+)\n', raw)
    height, width = map(int, dims.groups())
    f = BytesIO(raw[dims.end():])
    pixels = np.empty((height, width, 4), 'u1')
    for y in range(height):
        assert f.read(4) == bytes([2, 2, width >> 8, width & 255])
        for c in range(4):
            row = bytearray()
            while len(row) < width:
                count = f.read(1)[0]
                assert count != 0
                row.extend(f.read(1) * (count - 128) if count > 128 else f.read(count))
            assert len(row) == width
            pixels[y, :, c] = np.frombuffer(row, 'u1')
    assert not f.read()
    return pixels


def yarn(raw):
    rgb = np.asarray(Image.open(BytesIO(raw)).convert('RGB'))
    size = rgb.shape[1]
    height, dye, code = rgb[:size].transpose(2, 0, 1)
    samples = np.bincount(height.ravel(), minlength=256)
    sums = np.bincount(height.ravel(), weights=dye.ravel(), minlength=256)
    table = np.rint(sums / np.maximum(1, samples)).astype('u1')
    parts = []
    for plane in (height, dye - table[height], code):
        out = BytesIO()
        Image.fromarray(plane).save(out, 'WEBP', lossless=True, method=5, quality=85)
        parts.append(b'W' + out.getvalue())
    parts += [zlib.compress(rgb[size:].tobytes(), 9), zlib.compress(table.tobytes(), 9)]
    return struct.pack('<4sHBB5I', b'TYR1', size, 1, 0, *map(len, parts)) + b''.join(parts)


def outputs():
    raw = (SCENERY / 'lamp-room-light.bin').read_bytes()
    tag, w, h = struct.unpack_from('<4sHH', raw)
    assert tag == b'LPM1'
    yield 'lamp-room-reflection.bin', field([read_probe(raw[8:], w, h, 3)], [None], [(3, [12, 12, 12])])
    raw = (SCENERY / 'coast-reflection.bin').read_bytes()
    tag, w, h, *lengths = struct.unpack_from('<4sHH4I', raw)
    assert tag == b'CPR1'
    offset, maps, parents = 24, [], [None, 0, 0, 2]
    for length, parent in zip(lengths, parents):
        if length:
            data = read_probe(raw[offset:offset + length], w, h, 4)
            maps.append(data if parent is None else data ^ maps[parent])
            offset += length
        else:
            maps.append(maps[parent])
    assert offset == len(raw)
    yield 'coast-environment.bin', field(maps, parents, [
        (3, [12, 12, 12, 4]), (3, [8, 8, 8, 0]), (0, [8, 8, 0, 0]), (0, [8, 8, 0, 0])])
    for name, recipe in [('coast-sky', (0, [1, 1, 1, 2])), ('weighbridge-sky', (3, [9, 9, 1, 0]))]:
        sky = read_sky((SCENERY / (name + '.hdr')).read_bytes())
        yield name + '.bin', field([sky], [None], [recipe])
    yield 'lamp-linen-yarn.bin', yarn((SCENERY / 'lamp-linen-field.webp').read_bytes())


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check', action='store_true')
    args = parser.parse_args()
    for filename, packed in outputs():
        dst = SCENERY / filename
        if args.check:
            assert dst.read_bytes() == packed, filename
        else:
            dst.write_bytes(packed)
        print(filename, len(packed))
