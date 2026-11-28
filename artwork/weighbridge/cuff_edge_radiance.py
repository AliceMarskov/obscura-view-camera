"""Calibrate the two visible sides of the near cuff's turned-back hem.

python cuff_edge_radiance.py input.glb fine-views/captures.json output.glb
"""
import argparse
from io import BytesIO
import json
from pathlib import Path

import numpy as np
from PIL import Image
from calibrate_details import Asset, linear, read_captures, surface_samples


def near_cuff_sides(asset,manifest):
    mesh=next(m for m in asset.doc['meshes'] if m['name']=='Weighbridge cloth')
    if len(mesh['primitives'])!=1:
        raise ValueError('Use the calibrated cloth before its turned hem was separated')
    source=mesh['primitives'][0]
    attrs=source['attributes']
    srcmat=asset.doc['materials'][source['material']]
    indices=asset.accessor(source['indices']).reshape(-1,3)
    corners=asset.accessor(attrs['POSITION'])[indices]
    points=corners[:,:,[0,2,1]].copy();points[:,:,1]*=-1
    uv=asset.accessor(attrs['TEXCOORD_0'])[indices]
    normals=np.cross(points[:,1]-points[:,0],points[:,2]-points[:,0])
    normals/=np.maximum(1e-15,np.linalg.norm(normals,axis=1,keepdims=True))
    records=json.loads(manifest.read_text(encoding='utf8'))
    record=next(r for r in records if r['name']=='cuff')
    objmap=json.loads((manifest.parent/record['objectMap']).read_text(encoding='utf8'))
    sid=next(e['id'] for e in objmap if e['name']=='Study.coat.near.sleeve')
    view=read_captures(manifest)[records.index(record)]
    objids=view[-1]
    visible=objids==sid
    actual=view[1][visible]
    # Restrict the search to the bottom 55 mm of the actual, visible near
    # sleeve. Its crown, the other sleeve, chair and jacket body stay untouched.
    low,high=np.min(actual,axis=0)-.003,np.max(actual,axis=0)+.003
    high[2]=low[2]+.055
    centre=points.mean(axis=1)
    scope=np.all(points.min(1)<=high,axis=1)&np.all(points.max(1)>=low,axis=1)
    eye=view[4]-centre
    facing=np.sum(normals*eye,axis=1)/np.maximum(.0001,np.linalg.norm(eye,axis=1))
    scope=np.flatnonzero(scope&(facing<-.005))
    mat_range=srcmat['extras']['bakedRadianceScale']
    im=Image.open(BytesIO(asset.data(asset.material_image(srcmat)))).convert('RGB')
    old=linear(np.asarray(im).astype(np.float32)/255)*mat_range
    h,w=old.shape[:2]
    # A folded return can be seen from its opposite side. Keep the old
    # front colour unmodified, and store an independent measured back colour.
    chosen=[];vertices=[];colours=[];triangles=[]
    templates={}
    for item in scope:
        tri=points[item]
        max_edge=max(np.linalg.norm(tri[i]-tri[i-1]) for i in range(3))
        subdivisions=max(2,int(np.ceil(max_edge/.00062)))
        if subdivisions not in templates:
            pairs=[(i,j) for i in range(subdivisions+1) for j in range(subdivisions+1-i)]
            lookup={pair:i for i,pair in enumerate(pairs)}
            grid=np.array(pairs)/subdivisions
            weights=np.column_stack((1-grid.sum(axis=1),grid)).astype(np.float32)
            faces=[]
            for i,j in pairs:
                if i+j==subdivisions:continue
                faces.append((lookup[i,j],lookup[i,j+1],lookup[i+1,j]))
                if i+j+1<subdivisions:
                    faces.append((lookup[i+1,j],lookup[i,j+1],lookup[i+1,j+1]))
            templates[subdivisions]=(weights,np.array(faces,np.uint32))
        weights,faces=templates[subdivisions]
        xyz=weights@tri
        samples,ok=surface_samples(xyz,np.broadcast_to(-normals[item],xyz.shape),3,[view],
                                   np.full(len(xyz),sid,dtype=np.int32))
        if ok.sum()<2:continue
        texcoords=weights@uv[item]
        old_col=old[np.clip((texcoords[:,1]*h).astype(int),0,h-1),
                    np.clip((texcoords[:,0]*w).astype(int),0,w-1)].copy()
        old_col[ok]=samples[ok]
        # Endpoints are often behind the neighbouring thread or outside the
        # silhouette. Extend the nearest sample on *this triangle* by at most
        # two millimetres. The protected, unsampled material keeps its base.
        missing=np.flatnonzero(~ok)
        if len(missing):
            available=np.flatnonzero(ok)
            dist=np.linalg.norm(xyz[missing,None,:]-xyz[None,available,:],axis=-1)
            nearest=np.argmin(dist,axis=1)
            close=dist[np.arange(len(missing)),nearest]<.002
            old_col[missing[close]]=samples[available[nearest[close]]]
        chosen.append(item)
        start=sum(len(a) for a in vertices)
        vertices.append(weights@corners[item]);colours.append(old_col)
        triangles.append(faces+start)
    if not chosen:
        raise ValueError('No visible reverse sides on the cuff')
    retained=np.ones(len(indices),dtype=bool);retained[chosen]=False
    def index_accessor(arr):return asset.add_accessor(arr.astype('<u4').reshape(-1,1),'SCALAR',5125)
    source['indices']=index_accessor(indices[retained])
    frontmat={**srcmat,'doubleSided':False,'name':'Weighbridge cloth / cuff outside'}
    mats=asset.doc['materials']
    mesh['primitives'].append(dict(source,indices=index_accessor(indices[chosen]),material=len(mats)))
    mats.append(frontmat)
    observed=np.concatenate(colours)
    scale=float(max(observed.max(),.01))
    backmat={'name':'Weighbridge cloth / folded cuff lining','doubleSided':False,
             'pbrMetallicRoughness':{'metallicFactor':0,'roughnessFactor':1},
             'extensions':{'KHR_materials_unlit':{}},'extras':{'bakedRadianceScale':scale}}
    mesh['primitives'].append({
        'material':len(mats),'indices':index_accessor(np.concatenate(triangles)),
        'attributes':{'POSITION':asset.add_accessor(np.concatenate(vertices).astype('<f4'),'VEC3',5126),
                      'COLOR_0':asset.add_accessor(np.maximum(0,observed/scale).astype('<f4'),'VEC3',5126)}})
    mats.append(backmat)
    print('Measured opposite sides:',len(chosen),'source faces,',len(observed),'surface samples;',
          'linear median',np.median(observed,axis=0).tolist(),flush=True)


def main():
    parser=argparse.ArgumentParser()
    parser.add_argument('asset',type=Path);parser.add_argument('captures',type=Path);parser.add_argument('output',type=Path)
    args=parser.parse_args()
    if args.asset.resolve()==args.output.resolve():raise ValueError('Use a separate output')
    asset=Asset(args.asset)
    near_cuff_sides(asset,args.captures)
    asset.save(args.output)


if __name__=='__main__':
    main()
