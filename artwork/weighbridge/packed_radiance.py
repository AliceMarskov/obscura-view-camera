"""Losslessly pack RGB binary16 surface radiance or repack an existing weighbridge GLB."""
import argparse
import hashlib
import json
import os
from pathlib import Path
import struct
import tempfile
import zlib

import numpy as np


LEGACY_ENCODING = 'delta-zigzag16be-planes'
ENCODING = 'green-gradient16-zigzag-planes'


def encode(words):
    """Two spatial differences on G, R-G and B-G, modulo 2**16."""
    if words.ndim != 3 or words.shape[2] != 3 or words.dtype != np.dtype('<u2'):
        raise ValueError('Expected RGB binary16 words in little-endian row order')
    delta = np.empty_like(words)
    delta[..., 0] = words[..., 1]
    delta[..., 1] = words[..., 0] - words[..., 1]
    delta[..., 2] = words[..., 2] - words[..., 1]
    delta[:, 1:] = delta[:, 1:] - delta[:, :-1]
    delta[1:] = delta[1:] - delta[:-1]
    zigzag = (delta << 1) ^ (-(delta >> 15))
    planes = (zigzag >> 8).astype('u1').tobytes() + zigzag.astype('u1').tobytes()
    return zlib.compress(planes, 9)


def decode(payload, layer):
    raw = zlib.decompress(payload)
    shape = (layer['height'], layer['width'], 3)
    if len(raw) != shape[0] * shape[1] * 6:
        raise ValueError('Radiance dimensions do not match the decoded data')
    encoding = layer.get('encoding')
    if encoding is None:
        return np.frombuffer(raw, '<u2').reshape(shape)
    if encoding not in (LEGACY_ENCODING, ENCODING):
        raise ValueError(f'Unknown radiance encoding: {encoding}')
    high, low = np.frombuffer(raw, 'u1').reshape(2, -1)
    zigzag = (high.astype('u2') << 8) | low
    delta = (zigzag >> 1) ^ (-(zigzag & 1))
    delta = delta.reshape(shape)
    if encoding == LEGACY_ENCODING:
        return np.cumsum(delta, axis=1, dtype='<u2')
    np.cumsum(delta, axis=0, dtype='<u2', out=delta)
    np.cumsum(delta, axis=1, dtype='<u2', out=delta)
    green, red_difference, blue_difference = delta.transpose(2, 0, 1)
    return np.stack((green + red_difference, green, green + blue_difference), axis=2)


def repack(data):
    magic, version, length = struct.unpack_from('<4sII', data)
    if (magic, version, length) != (b'glTF', 2, len(data)):
        raise ValueError('Expected a glTF 2.0 binary file')
    n, kind = struct.unpack_from('<I4s', data, 12)
    if kind != b'JSON':
        raise ValueError('Missing glTF JSON chunk')
    doc = json.loads(data[20:20+n])
    bin_offset = 20+n
    n, kind = struct.unpack_from('<I4s', data, bin_offset)
    if kind != b'BIN\0':
        raise ValueError('Missing embedded glTF binary buffer')
    start = bin_offset+8
    trailing_chunks = data[start+n:]
    size = doc['buffers'][0]['byteLength']
    if size > n or n-size > 3 or start+n > len(data):
        raise ValueError('Invalid embedded buffer length')
    source = memoryview(data)[start:start+size]
    views = doc['bufferViews']
    offsets = [v.get('byteOffset', 0) for v in views]
    lengths = [v['byteLength'] for v in views]
    layers = {}
    for material in doc['materials']:
        layer = material.get('extras', {}).get('bakedRadianceHalf')
        if layer:
            layers.setdefault(layer['bufferView'], []).append((material['name'], layer))
    if not layers:
        raise ValueError('No bakedRadianceHalf layers in the input')
    changes = {}
    for index, users in layers.items():
        name, layer = users[0]
        if views[index]['buffer'] != 0 or any(other != layer for _,other in users):
            raise ValueError(f'Inconsistent embedded radiance layer in {name}')
        old = source[offsets[index]:offsets[index]+lengths[index]]
        values = decode(old, layer)
        digest = hashlib.sha256(values.tobytes()).hexdigest()
        if layer.get('encoding') == ENCODING:
            print(f'{name}: already encoded, sha256 {digest}')
            continue
        new = encode(values)
        for _,other in users:
            other['encoding'] = ENCODING
        if hashlib.sha256(decode(new, layer).tobytes()).hexdigest() != digest:
            raise RuntimeError(f'The radiance round trip failed in {name}')
        changes[index] = new
        print(f'{name}: {len(old)} -> {len(new)} bytes, sha256 {digest}')
    if not changes:
        return data

    # Preserve alignment of all following views; leave unrelated spans and
    # additional GLB chunks byte-for-byte intact, including unreferenced data.
    binary = bytearray()
    cursor = 0
    embedded = [i for i,v in enumerate(views) if v['buffer']==0]
    changed = sorted(changes, key=offsets.__getitem__)
    for index in changed:
        at = offsets[index]
        end = at+lengths[index]
        if at < cursor or end > len(source):
            raise ValueError('Radiance buffer bounds are invalid')
        if any(i != index and offsets[i] < end and offsets[i]+lengths[i] > at for i in embedded):
            raise ValueError('A radiance view overlaps data used by another view')
        binary.extend(source[cursor:at])
        binary.extend(changes[index])
        binary.extend(bytes((lengths[index]-len(changes[index])) % 4))
        cursor = end
    binary.extend(source[cursor:])
    for i in embedded:
        shift = sum((len(changes[j])-lengths[j]+3)//4*4
                    for j in changed if offsets[j]<offsets[i])
        if shift:
            views[i]['byteOffset'] = offsets[i]+shift
        if i in changes:
            views[i]['byteLength'] = len(changes[i])
        else:
            at = views[i].get('byteOffset', 0)
            if memoryview(binary)[at:at+lengths[i]] != source[offsets[i]:offsets[i]+lengths[i]]:
                raise RuntimeError(f'Content changed in unrelated buffer view {i}')
    doc['buffers'][0]['byteLength'] = len(binary)
    binary.extend(bytes(-len(binary)%4))
    header = json.dumps(doc, separators=(',', ':')).encode('utf8')
    header += b' '*(-len(header)%4)
    stream = (struct.pack('<I4s', len(header), b'JSON') + header +
              struct.pack('<I4s', len(binary), b'BIN\0') + binary + trailing_chunks)
    return struct.pack('<4sII', magic, version, 12+len(stream)) + stream


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('input', type=Path)
    parser.add_argument('output', type=Path)
    args = parser.parse_args()
    result = repack(args.input.read_bytes())
    args.output.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=args.output.parent) as folder:
        staged = Path(folder)/args.output.name
        staged.write_bytes(result)
        os.replace(staged, args.output)
