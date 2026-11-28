"""Register the sharp Cycles surface samples to the live mesh's UV charts.

python artwork/weighbridge/calibrate_details.py base.glb folder/captures.json checked.glb
"""
import argparse
import json
import math
import struct
from io import BytesIO
from pathlib import Path

import numpy as np
from PIL import Image


def linear(rgb):
    return np.where(rgb <= .04045, rgb/12.92, ((rgb+.055)/1.055)**2.4)


def srgb(rgb):
    rgb=np.clip(rgb,0.,1.)
    return np.where(rgb <= .0031308, 12.92*rgb, 1.055*rgb**(1/2.4)-.055)


class Asset:
    def __init__(self,path):
        raw=path.read_bytes()
        n=struct.unpack_from('<I',raw,12)[0]
        self.doc=json.loads(raw[20:20+n])
        self.bin=memoryview(raw)[28+n:]
        self.changed={}

    def data(self,index):
        view=self.doc['bufferViews'][index]
        start=view.get('byteOffset',0)
        return self.bin[start:start+view['byteLength']]

    def accessor(self,index):
        item=self.doc['accessors'][index]
        array=np.frombuffer(self.data(item['bufferView']),{5126:'<f4',5123:'<u2',5125:'<u4'}[item['componentType']])
        array=array.reshape(item['count'],-1)
        return array.astype(np.float32)/65535 if item.get('normalized') else array

    def material_image(self,mat):
        idx=mat['pbrMetallicRoughness']['baseColorTexture']['index']
        return self.doc['images'][self.doc['textures'][idx]['source']]['bufferView']

    def save(self,path):
        data=bytearray()
        for i,view in enumerate(self.doc['bufferViews']):
            while len(data)%4:data.append(0)
            raw=self.changed.get(i)
            if raw is None:raw=self.data(i)
            view['byteOffset']=len(data);view['byteLength']=len(raw)
            data.extend(raw)
        while len(data)%4:data.append(0)
        self.doc['buffers'][0]['byteLength']=len(data)
        header=json.dumps(self.doc,separators=(',',':'),ensure_ascii=False).encode()
        header+=b' '*(-len(header)%4)
        path.parent.mkdir(parents=True,exist_ok=True)
        staging=path.with_suffix(path.suffix+'.part')
        with staging.open('wb') as f:
            f.write(struct.pack('<4sIII4s',b'glTF',2,28+len(header)+len(data),len(header),b'JSON'))
            f.write(header);f.write(struct.pack('<I4s',len(data),b'BIN\0'));f.write(data)
        staging.replace(path)

    def add_accessor(self,values,kind,component):
        array=np.ascontiguousarray(values)
        view=len(self.doc['bufferViews'])
        self.changed[view]=array.tobytes()
        self.doc['bufferViews'].append({'buffer':0,'byteLength':array.nbytes})
        access={'bufferView':view,'componentType':component,'count':len(array),'type':kind}
        if kind=='VEC3' and component==5126:
            access.update(min=array.min(axis=0).tolist(),max=array.max(axis=0).tolist())
        self.doc['accessors'].append(access)
        return len(self.doc['accessors'])-1


def read_captures(manifest):
    views=[]
    for info in json.loads(manifest.read_text(encoding='utf8')):
        arrays=[np.load(manifest.parent/info[key],mmap_mode='r') for key in ('color','position','index')]
        colour,position,index=arrays
        if index.ndim==3:index=index[:,:,0]
        if colour.shape[:2]!=index.shape or position.shape[:2]!=index.shape:
            raise ValueError(f'Unregistered capture {info["name"]}')
        object_ids=np.load(manifest.parent/info['objectIndex'],mmap_mode='r')
        views.append((colour[:,:,:3],position[:,:,:3],index,
                      np.asarray(info['matrix'],np.float32),np.asarray(info['origin'],np.float32),object_ids))
    if not views:raise ValueError('No registered radiance captures')
    return views


def surface_samples(p,normal,group,views,object_ids=None):
    """Only use pixels an original camera saw on this physical surface."""
    total=np.zeros(len(p),np.float32); values=np.zeros_like(p)
    for rgb,pos,ids,m,origin,objects in views:
        h,w=ids.shape
        clip=p@m[:,:3].T+m[:,3]
        depth=clip[:,3]
        xy=(clip[:,:2]/np.maximum(depth[:,None],.001)*.5+.5)*[w,h]-.5
        eye=origin-p
        face=np.sum(eye*normal,axis=1)/np.maximum(.0001,np.linalg.norm(eye,axis=1))
        border=np.minimum(np.min(xy,axis=1),np.min([w-1,h-1]-xy,axis=1))
        use=np.flatnonzero((depth>.02)&(face>.017)&(border>1))
        if not len(use):continue
        density=np.linalg.norm(m[0,:3])*.5*w/depth[use]
        x,y=np.floor(xy[use]).astype(int).T
        fx,fy=(xy[use]-np.column_stack([x,y])).T
        local=np.zeros((len(use),3),np.float32); weight_sum=np.zeros(len(use),np.float32)
        # A paper leaf is 0.1–0.3 mm thick. Isolate its plane even when a
        # whole pixel covers a broad patch on a nearly grazing face.
        plane_tol=np.clip(.40/density,.000045,.00018) if group in (1,2) else np.clip(.8/density,.00023,.0022)
        tangent_tol=np.clip(2.2/(density*np.clip(face[use],.07,1)),.00035,.026)
        for dx,dy,k in ((0,0,(1-fx)*(1-fy)),(1,0,fx*(1-fy)),(0,1,(1-fx)*fy),(1,1,fx*fy)):
            xx=x+dx; yy=y+dy
            delta=pos[yy,xx]-p[use]
            match=(np.abs(ids[yy,xx]-group)<.2)
            if object_ids is not None:
                match &= (object_ids[use]==0)|(object_ids[use]==objects[yy,xx].reshape(-1))
            match &= (np.abs(np.sum(delta*normal[use],axis=1))<=plane_tol)
            match &= (np.sum(delta*delta,axis=1)<=tangent_tol*tangent_tol)
            a=k*match
            local+=rgb[yy,xx]*a[:,None]; weight_sum+=a
        good=np.flatnonzero(weight_sum>.22)
        if not len(good):continue
        j=use[good]
        weight=(density[good]/1000)**2 * np.sqrt(face[j]) * np.clip(border[j]/25,.025,1) * weight_sum[good]
        total[j]+=weight
        values[j]+=local[good]/weight_sum[good,None]*weight[:,None]
    valid=total>0
    values[valid]/=total[valid,None]
    return values,valid


def raster_triangles(uv,w,h,tri_ids):
    """Assign every covered texel to its original triangle in UV space."""
    owners=np.full((h,w),-1,np.int32)
    bary=np.zeros((h,w,2),np.float32)
    for i in tri_ids:
        a,b,c=uv[i]*[w,h]-.5
        lo=np.maximum(0,np.ceil(np.minimum(np.minimum(a,b),c)).astype(int))
        hi=np.minimum([w,h],np.floor(np.maximum(np.maximum(a,b),c)).astype(int)+1)
        x0,y0=lo;x1,y1=hi
        if x0>=x1 or y0>=y1:continue
        ab=b-a;ac=c-a;det=ab[0]*ac[1]-ab[1]*ac[0]
        if abs(det)<1e-7:continue
        x=np.arange(x0,x1)[None,:]-a[0];y=np.arange(y0,y1)[:,None]-a[1]
        s=(x*ac[1]-y*ac[0])/det;t=(ab[0]*y-ab[1]*x)/det
        mask=(s>=-1e-6)&(t>=-1e-6)&(s+t<=1.000001)
        owners[y0:y1,x0:x1][mask]=i
        sub=bary[y0:y1,x0:x1]
        sub[:,:,0][mask]=s[mask];sub[:,:,1][mask]=t[mask]
    return owners,bary


def local_mean(x,radius):
    for axis in (0,1):
        count=x.shape[axis]
        padding=[(0,0)]*x.ndim;padding[axis]=(radius+1,radius)
        summed=np.cumsum(np.pad(x,padding,mode='edge'),axis=axis,dtype=np.float64)
        a=[slice(None)]*x.ndim;b=a.copy()
        a[axis]=slice(2*radius+1,2*radius+count+1);b[axis]=slice(0,count)
        x=((summed[tuple(a)]-summed[tuple(b)])/(2*radius+1)).astype(np.float32)
    return x


def fill_nearby(texture,seeds,allowed,steps):
    # Extend the best samples first. Padding is layered out from the sampled
    # island. Never replace a valid texel belonging to a neighbouring island.
    mask=seeds.copy()
    h,w=mask.shape
    for _ in range(steps):
        changed=np.zeros_like(mask)
        for dx,dy in ((1,0),(-1,0),(0,1),(0,-1),(1,1),(-1,-1),(-1,1),(1,-1)):
            source=(slice(max(0,-dy),min(h,h-dy)),slice(max(0,-dx),min(w,w-dx)))
            dest=(slice(max(0,dy),min(h,h+dy)),slice(max(0,dx),min(w,w+dx)))
            take=mask[source] & ~mask[dest] & ~changed[dest] & allowed[dest]
            texture[dest][take]=texture[source][take]
            changed[dest]|=take
        if not changed.any():break
        mask|=changed
    return mask


def leaf_edges(asset,mesh,prim,tri,idx,normal,base,uv,views,edge_view):
    # At this scale an entire 0.12 mm cut paper edge is thinner than one UV
    # texel. Draw those actual side faces using per-corner radiance; a mipmap
    # of a broad page must never leak white into its thin, shadowed edge.
    sides=np.stack([np.linalg.norm(tri[:,i]-tri[:,(i+1)%3],axis=1) for i in range(3)])
    mask=(np.abs(normal[:,2])<.18)&(sides.min(axis=0)<.0021)
    part=tri[mask];n=normal[mask]
    if not len(part):raise ValueError('No cut paper edges')
    center=part.mean(axis=1)
    parents=list(range(len(part)))
    def root(i):
        while parents[i]!=i:
            parents[i]=parents[parents[i]];i=parents[i]
        return i
    corners={}
    for i,triangle in enumerate(part):
        for vertex in triangle:
            tag=tuple(np.rint(vertex*1e7).astype(int))
            if tag in corners:parents[root(i)]=root(corners[tag])
            else:corners[tag]=i
    pieces=np.array([root(i) for i in range(len(part))])
    objids=np.zeros(len(part),np.int32)
    for colour,pos,ids,m,origin,objects in edge_view:
        h,w=ids.shape; clip=center@m[:,:3].T+m[:,3]
        xy=((clip[:,:2]/np.maximum(.001,clip[:,3:4])*.5+.5)*[w,h]).astype(int)
        valid=(xy[:,0]>=0)&(xy[:,0]<w)&(xy[:,1]>=0)&(xy[:,1]<h)
        x=np.clip(xy[:,0],0,w-1);y=np.clip(xy[:,1],0,h-1)
        delta=pos[y,x]-center
        valid&=(ids[y,x]==2)&(np.linalg.norm(delta,axis=1)<.0008)&(np.abs(np.sum(delta*n,axis=1))<.00008)
        hits=objects[y,x].reshape(-1).astype(int)
        for piece in np.unique(pieces):
            use=(pieces==piece)&valid
            if use.any():objids[pieces==piece]=np.bincount(hits[use]).argmax()
    by_corner=(part*.70+center[:,None,:]*.30).reshape(-1,3)
    repeats=np.repeat(n,3,axis=0)
    got,ok=surface_samples(by_corner,repeats,2,views+edge_view,np.repeat(objids,3))
    old_uv=uv[mask].reshape(-1,2);height,width=base.shape[:2]
    x=np.clip((old_uv[:,0]*width).astype(int),0,width-1);y=np.clip((old_uv[:,1]*height).astype(int),0,height-1)
    out=base[y,x].copy()
    # Estimate the daylight separately along each physical edge of each leaf.
    # Unsupported (occluded) ends extend their own leaf's measured response.
    keys=np.repeat(pieces,3)
    for piece in np.unique(pieces):
        ids=np.flatnonzero(keys==piece)
        valid=ids[ok[ids]]
        if not len(valid):
            out[ids]=np.median(out[ids],axis=0)
            continue
        other=got[valid]
        for first in range(0,len(ids),100):
            test=ids[first:first+100]
            dist=np.linalg.norm(by_corner[test,None,:]-by_corner[None,valid,:],axis=2)
            # Use only similarly oriented faces when that side was visible.
            dist+=np.clip(1-repeats[test]@repeats[valid].T,0,2)*.2
            k=min(7,len(valid))
            nearest=np.argpartition(dist,k-1,axis=1)[:,:k]
            out[test]=np.median(other[nearest],axis=1)
    positions=np.ascontiguousarray(part.reshape(-1,3)[:,[0,2,1]],dtype='<f4');positions[:,2]*=-1
    scale=max(.015625,float(out.max()))
    material=len(asset.doc['materials'])
    asset.doc['materials'].append({'name':'Illuminated cut edges of the paper leaves','doubleSided':True,
        'pbrMetallicRoughness':{'metallicFactor':0,'roughnessFactor':1},
        'extensions':{'KHR_materials_unlit':{}},'extras':{'bakedRadianceScale':scale}})
    order=asset.doc['accessors'][prim['indices']]
    enum=order['componentType']
    asset.changed[order['bufferView']]=np.ascontiguousarray(idx[~mask],dtype={5123:'<u2',5125:'<u4'}[enum]).tobytes()
    order['count']=int((~mask).sum())*3
    edge_prim={'attributes':{'POSITION':asset.add_accessor(positions,'VEC3',5126),
                  'COLOR_0':asset.add_accessor((out/scale).astype('<f4'),'VEC3',5126)},
               'indices':asset.add_accessor(np.arange(len(out),dtype='<u2'),'SCALAR',5123),'material':material}
    mesh['primitives'].append(edge_prim)
    print('Thin paper sides',len(part),'triangles;',len(np.unique(objids[objids>0])),'identified stock objects;',ok.sum(),'measured corners',flush=True)


def calibrate(asset,mesh,key,group,views,proofs,edge_view):
    prim=mesh['primitives'][0];a=prim['attributes']
    mat=asset.doc['materials'][prim['material']]
    idx=asset.accessor(prim['indices']).flatten().reshape(-1,3)
    p=asset.accessor(a['POSITION'])[:,[0,2,1]].copy();p[:,1]*=-1
    if key=='fine':
        # Thread geometry already carries corner colour. Match only a sample
        # that falls on physically visible stitching from the same receiver.
        color=asset.accessor(a['COLOR_0']).copy()
        rng=mat['extras']['bakedRadianceScale']
        normals=np.zeros_like(p);tri=p[idx]
        n=np.cross(tri[:,1]-tri[:,0],tri[:,2]-tri[:,0])
        for vertex in idx.T: np.add.at(normals,vertex,n)
        normals/=np.maximum(1e-10,np.linalg.norm(normals,axis=1))[:,None]
        near=np.flatnonzero((p[:,0]>0)&(p[:,0]<1.2)&(p[:,1]<-.55)&(p[:,1]>-1.9)&(p[:,2]>.22)&(p[:,2]<1.08))
        samples,valid=surface_samples(p[near],normals[near],group,views)
        color[near[valid]]=np.clip(samples[valid]/rng,0,1)
        asset.changed[asset.doc['accessors'][a['COLOR_0']]['bufferView']]=color.astype('<f4').tobytes()
        print('Matched thread vertices',valid.sum(),flush=True)
        return
    image_view=asset.material_image(mat)
    original=Image.open(BytesIO(asset.data(image_view))).convert('RGB')
    if key=='cloth':
        original=original.resize((2560,2560),Image.Resampling.BILINEAR)
    # Work in the same upper-left origin as the glTF UV accessor and PNG.
    texture=linear(np.asarray(original,np.float32)/255)*mat['extras']['bakedRadianceScale']
    h,w=texture.shape[:2]
    uv=asset.accessor(a['TEXCOORD_0'])[idx]
    tri=p[idx]
    n=np.cross(tri[:,1]-tri[:,0],tri[:,2]-tri[:,0])
    n/=np.maximum(1e-15,np.linalg.norm(n,axis=1))[:,None]
    tri_ids=np.arange(len(idx))
    if key=='room':
        center=tri.mean(axis=1)
        tri_ids=tri_ids[(center[:,0]>-1.65)&(center[:,0]<1.9)&(center[:,1]>-.002)&(center[:,1]<.24)&(center[:,2]>.93)&(center[:,2]<2.37)]
    owners,bary=raster_triangles(uv,w,h,tri_ids)
    inside=owners>=0; good=np.zeros_like(inside)
    for y in range(0,h,26):
        sl=slice(y,min(y+26,h))
        need=np.where(inside[sl])
        ix=owners[sl][need]
        if not len(ix):continue
        s,t=bary[sl][need].T
        xyz=tri[ix,0]+s[:,None]*(tri[ix,1]-tri[ix,0])+t[:,None]*(tri[ix,2]-tri[ix,0])
        val,ok=surface_samples(xyz,n[ix],group,views)
        selection=(need[0][ok],need[1][ok])
        texture[sl][selection]=val[ok]
        good[sl][selection]=True
    del bary,owners
    if key=='ticket':
        input_paper=Image.open(Path(__file__).with_name('ticket-face.png')).convert('RGB')
        # UV was inset 5.5 pixels at both sides. Extend the true pigment into
        # the bleed before recovering low-frequency illumination from the views.
        body=linear(np.asarray(input_paper.resize((w-10,h-10),Image.Resampling.LANCZOS),np.float32)/255)
        albedo=np.pad(body,((5,5),(5,5),(0,0)),mode='edge')
        mass=good.astype(np.float32)[:,:,None]
        lit=local_mean(texture*mass,13)/np.maximum(.00001,local_mean(albedo*mass,13))
        smooth=albedo*lit
        local_colour=local_mean(albedo,6)
        contrast=(local_colour[:,:,0]-albedo[:,:,0])/np.maximum(.02,local_colour[:,:,0])
        ink=np.clip((contrast-.035)/.13,0,1)*.92
        texture[good]=texture[good]*(1-ink[good,None])+smooth[good]*ink[good,None]
    if key!='room':
        # Bring valid colours through the last few intra-island edge texels,
        # then extend beyond silhouettes for anisotropic and mipmap filters.
        fill_nearby(texture,good,inside,2)
        fill_nearby(texture,inside,~inside,9)
    else:
        # The frame shares its map with unrelated floor/wall geometry. Only
        # extend into empty padding, never across another receiving chart.
        fill_nearby(texture,good,inside,2)
        all_owners,unused=raster_triangles(uv,w,h,np.arange(len(idx)))
        available=all_owners<0
        del all_owners,unused
        fill_nearby(texture,inside,available,3)
    rng=mat['extras']['bakedRadianceScale']
    rng=max(rng,float(np.quantile(texture[good],.99996))*1.04) if good.any() else rng
    mat['extras']['bakedRadianceScale']=rng
    if key=='paper-stock' and edge_view:
        leaf_edges(asset,mesh,prim,tri,idx,n,texture,uv,views,edge_view)
    pixels=np.rint(srgb(texture/rng)*255).astype('uint8')
    im=Image.fromarray(pixels);stream=BytesIO();im.save(stream,format='PNG',compress_level=7)
    asset.changed[image_view]=stream.getvalue()
    coverage=np.count_nonzero(good)/max(1,np.count_nonzero(inside))
    print('Receiver',key,'visible texels',np.count_nonzero(good),'coverage',round(coverage,3),flush=True)
    proofs[key]=[int(np.count_nonzero(good)),round(coverage,4)]


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('asset',type=Path);parser.add_argument('captures',type=Path);parser.add_argument('output',type=Path)
    parser.add_argument('--surfaces',nargs='+')
    parser.add_argument('--paper-edge',type=Path,help='Low-angle capture of the actual side surfaces of individual paper leaves')
    args=parser.parse_args()
    asset=Asset(args.asset);views=read_captures(args.captures);proofs={}
    edge=read_captures(args.paper_edge) if args.paper_edge else []
    groups={'ticket':1,'paper-stock':2,'cloth':3,'sill':4,'desktop':5,'room':6,'fine':7}
    for mesh in asset.doc['meshes']:
        name=mesh['name'].removeprefix('Weighbridge ')
        if name in groups and (not args.surfaces or name in args.surfaces):
            calibrate(asset,mesh,name,groups[name],views,proofs,edge)
    expected=set(args.surfaces or groups)-{'fine'}
    if set(proofs)!=expected or ('ticket' in proofs and proofs['ticket'][1]<.96):
        raise ValueError('Incomplete detail coverage '+str(proofs))
    asset.save(args.output)
    print('Written',args.output,args.output.stat().st_size,flush=True)


if __name__=='__main__':
    main()
