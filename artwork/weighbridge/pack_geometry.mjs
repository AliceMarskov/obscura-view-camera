// Add the standard glTF lossless mesh codec to the office's packed export.
import assert from 'node:assert/strict'
import {readFile,writeFile} from 'node:fs/promises'
import {MeshoptEncoder,MeshoptDecoder} from 'meshoptimizer'

const [input,output]=process.argv.slice(2)
const source=await readFile(input),jsonLength=source.readUInt32LE(12)
assert.equal(source.toString('ascii',0,4),'glTF')
assert.equal(source.readUInt32LE(4),2)
assert.equal(source.readUInt32LE(8),source.length)
assert.equal(source.toString('ascii',16,20),'JSON')
assert.equal(source.toString('ascii',24+jsonLength,28+jsonLength),'BIN\0')
const doc=JSON.parse(source.toString('utf8',20,20+jsonLength))
const binary=source.subarray(28+jsonLength)
const ext='EXT_meshopt_compression'
assert.equal(doc.buffers.length,1)
assert.equal(binary.length,(doc.buffers[0].byteLength+3)&~3)
assert(!doc.extensionsUsed?.includes(ext),'Start from the uncompressed geometry')
await Promise.all([MeshoptEncoder.ready,MeshoptDecoder.ready])

const sizes={SCALAR:1,VEC2:2,VEC3:3,VEC4:4},component={5121:1,5123:2,5125:4,5126:4}
const indices=new Set(doc.meshes.flatMap(m=>m.primitives.map(p=>p.indices)))
const accessors=new Map()
for(const [i,a] of doc.accessors.entries()){
  // The Blender exporter gives each array its own tightly packed view.
  assert(a.bufferView!==undefined&&!a.sparse&&!a.byteOffset&&!accessors.has(a.bufferView))
  accessors.set(a.bufferView,{accessor:a,index:indices.has(i)})
}
const pieces=[]
let stored=0,decoded=0
for(const [i,v] of doc.bufferViews.entries()){
  assert.equal(v.buffer,0)
  const start=v.byteOffset??0,bytes=binary.subarray(start,start+v.byteLength)
  assert.equal(bytes.length,v.byteLength)
  const pad=(4-stored%4)%4
  pieces.push(Buffer.alloc(pad));stored+=pad
  let payload=bytes
  if(accessors.has(i)){
    const {accessor:a,index}=accessors.get(i)
    const stride=sizes[a.type]*component[a.componentType]
    assert.equal(a.count*stride,bytes.length)
    assert(!v.byteStride||v.byteStride===stride)
    // INDICES preserves the first vertex of each triangle as well as winding.
    const mode=index?'INDICES':'ATTRIBUTES'
    payload=MeshoptEncoder.encodeGltfBuffer(bytes,a.count,stride,mode)
    const check=Buffer.alloc(bytes.length)
    MeshoptDecoder.decodeGltfBuffer(check,a.count,stride,payload,mode)
    assert(check.equals(bytes),'Mesh round trip failed for buffer view '+i)
    v.extensions={...v.extensions,[ext]:{buffer:0,byteOffset:stored,byteLength:payload.length,
      byteStride:stride,count:a.count,mode}}
    v.buffer=1;v.byteOffset=decoded
    decoded+=(bytes.length+3)&~3
  }else{
    v.byteOffset=stored
  }
  pieces.push(payload);stored+=payload.length
}
doc.buffers[0].byteLength=stored
doc.buffers.push({byteLength:decoded,extensions:{[ext]:{fallback:true}}})
doc.extensionsUsed=[...(doc.extensionsUsed??[]),ext]
doc.extensionsRequired=[...(doc.extensionsRequired??[]),ext]
pieces.push(Buffer.alloc((4-stored%4)%4))
const content=Buffer.concat(pieces),json=Buffer.from(JSON.stringify(doc))
const header=Buffer.alloc((json.length+3)&~3,32);json.copy(header)
const preamble=Buffer.alloc(20),binHeader=Buffer.alloc(8)
preamble.write('glTF');preamble.writeUInt32LE(2,4)
preamble.writeUInt32LE(28+header.length+content.length,8)
preamble.writeUInt32LE(header.length,12);preamble.write('JSON',16)
binHeader.writeUInt32LE(content.length);binHeader.write('BIN\0',4)
await writeFile(output,Buffer.concat([preamble,header,binHeader,content]))
console.log(accessors.size+' mesh buffers, all decoded bytes verified')
