"""Replace the foundry receiver in an Obscura GLB without rebaking other receivers.

python artwork/weighbridge/replace_receiver.py full.glb foundry.glb rebuilt.glb
Both inputs must come from export_playable.py. The donor may use --only-foundry.
"""
import argparse
import json
import struct
from pathlib import Path


def unpack(path):
    data=path.read_bytes()
    magic,version,length,header_length,tag=struct.unpack_from('<4sIII4s',data)
    if (magic,version,length,tag)!=(b'glTF',2,len(data),b'JSON'):
        raise ValueError(f'Invalid GLB header in {path}')
    doc=json.loads(data[20:20+header_length])
    bin_length,tag=struct.unpack_from('<I4s',data,20+header_length)
    binary=memoryview(data)[28+header_length:]
    if tag!=b'BIN\0' or bin_length!=len(binary) or len(doc['buffers'])!=1:
        raise ValueError(f'Expected an embedded Obscura GLB in {path}')
    views=[binary[v.get('byteOffset',0):v.get('byteOffset',0)+v['byteLength']]
           for v in doc['bufferViews']]
    return doc,views


def receiver(doc):
    meshes=[m for m in doc['meshes'] if m.get('name')=='Weighbridge foundry']
    if len(meshes)!=1 or len(meshes[0]['primitives'])!=1:
        raise ValueError('Both inputs must contain one dedicated Weighbridge foundry mesh')
    p=meshes[0]['primitives'][0]
    mat=doc['materials'][p['material']]
    texture=doc['textures'][mat['pbrMetallicRoughness']['baseColorTexture']['index']]
    image=doc['images'][texture['source']]
    return p,mat,texture,image


def replace(base,donor,destination):
    b,views=unpack(base)
    d,src=unpack(donor)
    bp,bm,bt,bi=receiver(b)
    dp,dm,dt,di=receiver(d)
    if set(bp['attributes'])!=set(dp['attributes']):
        raise ValueError('Foundry vertex format differs between inputs')
    def copy_view(old,new):
        # Each receiver in the project exporter owns its views and accessors.
        views[old]=src[new]
        b['bufferViews'][old]=dict(d['bufferViews'][new])
        return old
    def copy_accessor(old,new):
        bi=b['accessors'][old]['bufferView'];accessor=dict(d['accessors'][new])
        accessor['bufferView']=copy_view(bi,accessor['bufferView'])
        b['accessors'][old]=accessor
    for name,i in bp['attributes'].items():
        copy_accessor(i,dp['attributes'][name])
    copy_accessor(bp['indices'],dp['indices'])
    bi['bufferView']=copy_view(bi['bufferView'],di['bufferView'])
    bi['mimeType']=di['mimeType']
    half=bm['extras']['bakedRadianceHalf'].copy()
    donor_half=dm['extras']['bakedRadianceHalf'].copy()
    donor_half['bufferView']=copy_view(half['bufferView'],donor_half['bufferView'])
    # Preserve the destination's texture/image indices and copy the exact
    # transfer scale, codec, dimensions and row layout of the new half buffer.
    bm['extras']=dict(dm['extras'],bakedRadianceHalf=donor_half)
    if b['samplers'][bt['sampler']]!=d['samplers'][dt['sampler']]:
        raise ValueError('Foundry sampler differs between inputs')
    payload=bytearray()
    for v,blob in zip(b['bufferViews'],views):
        payload.extend(bytes((-len(payload))%4))
        v['byteOffset']=len(payload);v['byteLength']=len(blob)
        payload.extend(blob)
    payload.extend(bytes((-len(payload))%4))
    b['buffers'][0]['byteLength']=len(payload)
    header=json.dumps(b,separators=(',',':')).encode()
    header+=b' '*((-len(header))%4)
    destination.parent.mkdir(parents=True,exist_ok=True)
    destination.write_bytes(struct.pack('<4sIII4s',b'glTF',2,28+len(header)+len(payload),len(header),b'JSON')
                            +header+struct.pack('<I4s',len(payload),b'BIN\0')+payload)


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    for arg in ['base','donor','destination']:
        parser.add_argument(arg,type=Path)
    args=parser.parse_args()
    if args.destination.resolve() in (args.base.resolve(),args.donor.resolve()):
        parser.error('Choose a separate output file')
    replace(args.base,args.donor,args.destination)
