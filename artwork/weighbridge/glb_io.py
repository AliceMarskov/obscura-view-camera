"""Read and write the embedded buffers of the office GLB without image libraries."""
import json
import os
import struct
import tempfile
from pathlib import Path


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
    if len(doc["bufferViews"]) != len(payloads):
        raise ValueError("Mismatched buffer views")
    for view, payload in zip(doc["bufferViews"], payloads):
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
