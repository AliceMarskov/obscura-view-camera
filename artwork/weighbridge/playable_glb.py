"""Shared surface-atlas GLB writer for the office and its rear bay."""
import json
import struct

import numpy as np
from packed_radiance import ENCODING,encode as pack_half_radiance

RANGE = 4.

def encode_radiance(rgb,scale=RANGE):
    # An unlit glTF colour texture is decoded to linear by the loader. Encode
    # just this transfer function, without Blender's AgX or display exposure.
    rgb=np.clip(rgb/scale,0,1)
    srgb=np.where(rgb<.0031308,12.92*rgb,1.055*np.power(rgb,1/2.4)-.055)
    return np.round(srgb[::-1]*255).astype(np.uint8)

# Simple deterministic GLB writer: one draw call per receiving atlas, one for
# small vertex-lit details, and a distinct transparent pane for ray picking.
class GLB:
    def __init__(self):
        self.binary=bytearray()
        self.doc={'asset':{'version':'2.0','generator':'Obscura daylight bake'},
                  'extensionsUsed':['KHR_materials_unlit'],'scenes':[{'nodes':[]}],'scene':0,
                  'nodes':[],'meshes':[],'materials':[],'accessors':[],'bufferViews':[],
                  'buffers':[],'textures':[],'images':[],
                  'samplers':[{'magFilter':9729,'minFilter':9987,'wrapS':33071,'wrapT':33071}]}
    def view(self,data):
        while len(self.binary)%4:self.binary.append(0)
        offset=len(self.binary)
        self.binary.extend(data)
        self.doc['bufferViews'].append({'buffer':0,'byteOffset':offset,'byteLength':len(data)})
        return len(self.doc['bufferViews'])-1
    def accessor(self,values,kind,enum,normalized=False):
        a={'bufferView':self.view(values.tobytes()),'componentType':enum,
           'count':len(values),'type':kind}
        if kind=='VEC3' and enum==5126:
            a.update(min=values.min(axis=0).tolist(),max=values.max(axis=0).tolist())
        if normalized:a['normalized']=True
        self.doc['accessors'].append(a)
        return len(self.doc['accessors'])-1
    def texture(self,data):
        # PNG scanlines with adaptive difference from the previous pixel,
        # preserving exact sRGB values without an external imaging dependency.
        import zlib,binascii
        def chunk(tag,raw):
            return struct.pack('>I',len(raw))+tag+raw+struct.pack('>I',binascii.crc32(tag+raw)&0xffffffff)
        h,w,_=data.shape
        sub=data.copy();sub[:,1:]=data[:,1:]-data[:,:-1]
        raw=np.column_stack((np.ones(h,np.uint8),sub.reshape(h,-1))).tobytes()
        png=b'\x89PNG\r\n\x1a\n'+chunk(b'IHDR',struct.pack('>IIBBBBB',w,h,8,2,0,0,0))+chunk(b'IDAT',zlib.compress(raw,7))+chunk(b'IEND',b'')
        view=self.view(png);i=len(self.doc['images'])
        self.doc['images'].append({'bufferView':view,'mimeType':'image/png'})
        self.doc['textures'].append({'sampler':0,'source':i})
        return i
    def add(self,obj,key,image,colors,linear=None,scale=RANGE):
        mesh=obj.data
        mesh.calc_loop_triangles()
        tris=np.empty(len(mesh.loop_triangles)*3,dtype=np.int32)
        mesh.loop_triangles.foreach_get('loops',tris)
        positions=np.empty(len(mesh.vertices)*3,np.float32)
        mesh.vertices.foreach_get('co',positions)
        matrix=np.array(obj.matrix_world,dtype=np.float32)
        positions=positions.reshape(-1,3)@matrix[:3,:3].T+matrix[:3,3]
        positions=positions[:,[0,2,1]]
        positions[:,2]*=-1
        verts=np.empty(len(mesh.loops),np.int32)
        mesh.loops.foreach_get('vertex_index',verts)
        attrs={}
        mat={'name':obj.name,'pbrMetallicRoughness':{'metallicFactor':0.,'roughnessFactor':1.},
             'extensions':{'KHR_materials_unlit':{}}, 'doubleSided':True}
        if key in ('window','door-glass'):
            mat['pbrMetallicRoughness']['baseColorFactor']=[.25,.32,.30,.025] if key=='window' else [0.,0.,0.,.07]
            mat['alphaMode']='BLEND'
            codes=verts[:,None]
        elif image is not None:
            tex=self.texture(image)
            mat['pbrMetallicRoughness']['baseColorTexture']={'index':tex}
            coords=np.empty(len(mesh.loops)*2,np.float32)
            mesh.uv_layers['BakedRadiance'].data.foreach_get('uv',coords)
            uv=coords.reshape(-1,2);uv[:,1]=1-uv[:,1]
            q=np.clip(np.rint(uv*65535),0,65535).astype(np.int32)
            codes=np.column_stack((verts,q))
        else:
            rgb=np.clip(np.rint(colors/RANGE*65535),0,65535).astype(np.int32)
            codes=np.column_stack((verts,rgb))
        if key not in ('window','door-glass'):
            mat['extras']={'bakedRadianceScale':scale}
        if linear is not None:
            # Keep the glTF sRGB preview for ordinary viewers. The workbench
            # samples these radiances at half precision before film exposure.
            height,width,_=linear.shape
            if not np.isfinite(linear).all() or linear.min()<0 or linear.max()>65504:
                raise ValueError(f'{key}: radiance outside finite positive half-float range')
            packed=np.ascontiguousarray(linear[::-1],dtype='<f2').view('<u2')
            mat['extras']['bakedRadianceHalf']={'width':width,'height':height,
                'encoding':ENCODING,'bufferView':self.view(pack_half_radiance(packed))}
        unique,ind=np.unique(codes,axis=0,return_inverse=True)
        attrs['POSITION']=self.accessor(np.ascontiguousarray(positions[unique[:,0]],np.float32),'VEC3',5126)
        if image is not None:
            attrs['TEXCOORD_0']=self.accessor(np.ascontiguousarray(unique[:,1:],np.uint16),'VEC2',5123,True)
        elif colors is not None:
            attrs['COLOR_0']=self.accessor(np.ascontiguousarray(unique[:,1:],np.float32)/65535.,'VEC3',5126)
        index=ind[tris].astype(np.uint32 if len(unique)>65535 else np.uint16)
        ix=self.accessor(index,'SCALAR',5125 if index.dtype==np.uint32 else 5123)
        i=len(self.doc['meshes'])
        self.doc['materials'].append(mat)
        self.doc['meshes'].append({'name':obj.name,'primitives':[{'attributes':attrs,'indices':ix,'material':i}]})
        self.doc['nodes'].append({'mesh':i,'name':obj.name})
        self.doc['scenes'][0]['nodes'].append(i)
    def save(self,path):
        while len(self.binary)%4:self.binary.append(0)
        self.doc['buffers'].append({'byteLength':len(self.binary)})
        header=json.dumps(self.doc,separators=(',',':')).encode()
        header+=b' '*((-len(header))%4)
        path.parent.mkdir(parents=True,exist_ok=True)
        path.write_bytes(struct.pack('<4sII',b'glTF',2,28+len(header)+len(self.binary))+
                         struct.pack('<I4s',len(header),b'JSON')+header+
                         struct.pack('<I4s',len(self.binary),b'BIN\0')+self.binary)

def copy_groups(result,path,labels,retained_indices=None):
    """Copy immutable geometry/UV/radiance bytes from an approved bake."""
    packed=path.read_bytes()
    n=struct.unpack_from('<I',packed,12)[0]
    doc=json.loads(packed[20:20+n])
    payload=memoryview(packed)[28+n:]
    copied=set()
    def copy_view(index):
        view=doc['bufferViews'][index]
        start=view.get('byteOffset',0)
        return result.view(payload[start:start+view['byteLength']])
    def copy_accessor(index):
        a=dict(doc['accessors'][index])
        a['bufferView']=copy_view(a['bufferView'])
        result.doc['accessors'].append(a)
        return len(result.doc['accessors'])-1
    def copy_texture(index):
        img=doc['images'][doc['textures'][index]['source']]
        result.doc['images'].append({'mimeType':img['mimeType'],'bufferView':copy_view(img['bufferView'])})
        result.doc['textures'].append({'sampler':0,'source':len(result.doc['images'])-1})
        return len(result.doc['textures'])-1
    for mesh in doc['meshes']:
        name=mesh['name'];label=name.removeprefix('Weighbridge ')
        if label not in labels:continue
        prim=mesh['primitives'][0]
        mat=doc['materials'][prim['material']]
        half=mat.get('extras',{}).get('bakedRadianceHalf')
        if half:
            half['bufferView']=copy_view(half['bufferView'])
        tex=mat['pbrMetallicRoughness'].get('baseColorTexture')
        if tex:
            tex['index']=copy_texture(tex['index'])
        probe=mat.get('extras',{}).get('doorReflection')
        if probe:
            probe['texture']=copy_texture(probe['texture'])
        idx=len(result.doc['meshes'])
        result.doc['materials'].append(mat)
        attrs={k:copy_accessor(a) for k,a in prim['attributes'].items()}
        if retained_indices is not None and label in retained_indices:
            indices=retained_indices[label]
            ix=result.accessor(indices,'SCALAR',5125 if indices.dtype.itemsize==4 else 5123)
        else:
            ix=copy_accessor(prim['indices'])
        result.doc['meshes'].append({'name':name,'primitives':[{'attributes':attrs,'indices':ix,'material':idx}]})
        result.doc['nodes'].append({'mesh':idx,'name':name})
        result.doc['scenes'][0]['nodes'].append(idx)
        copied.add(label)
    if copied!=labels:raise ValueError(f'The earlier bake is missing {labels-copied}')
    return labels
