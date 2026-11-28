// Most source values came from 16-bit codes. A small later cloth/trim pass
// wrote true floats. Store those measured triples at their original indices.
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {MeshoptDecoder,MeshoptEncoder} from 'meshoptimizer'

const file=await readFile(process.argv[2])
const jsonSize=file.readUInt32LE(12)
const doc=JSON.parse(file.toString('utf8',20,20+jsonSize))
const part=doc.meshes.find(mesh=>mesh.name==='Weighbridge fine').primitives[0]
const a=doc.accessors[part.attributes.COLOR_0]
const v=doc.bufferViews[a.bufferView].extensions.EXT_meshopt_compression
assert(a.type==='VEC3'&&a.componentType===5126&&!a.normalized&&!a.byteOffset)
assert(v.mode==='ATTRIBUTES'&&v.byteStride===12&&v.count===a.count&&v.buffer===0)
const offset=28+jsonSize+(v.byteOffset??0)
const src=file.subarray(offset,offset+v.byteLength)
await Promise.all([MeshoptEncoder.ready,MeshoptDecoder.ready])
const old=Buffer.alloc(a.count*12),codes=Buffer.alloc(a.count*8),exceptions=[]
MeshoptDecoder.decodeGltfBuffer(old,a.count,12,src,'ATTRIBUTES')
for(let i=0;i<a.count;i++){
  let exact=true
  for(let c=0;c<3;c++){
    const value=old.readFloatLE(i*12+c*4),code=Math.round(value*65535)
    assert(Number.isFinite(value)&&value>=0&&value<=1,'Invalid linear vertex colour')
    exact&&=Math.fround(code/65535)===value
    codes.writeUInt16LE(code,i*8+c*2)
  }
  if(!exact)exceptions.push(i)
}
const packed=MeshoptEncoder.encodeGltfBuffer(codes,a.count,8,'ATTRIBUTES')
const check=Buffer.alloc(codes.length)
MeshoptDecoder.decodeGltfBuffer(check,a.count,8,packed,'ATTRIBUTES')
assert(check.equals(codes))
const patch=Buffer.alloc(exceptions.length*16)
const restored=Buffer.alloc(old.length)
for(let i=0;i<a.count;i++)for(let c=0;c<3;c++){
  restored.writeFloatLE(check.readUInt16LE(i*8+c*2)/65535,i*12+c*4)
}
for(const [k,i] of exceptions.entries()){
  patch.writeUInt32LE(i,k*16)
  old.copy(patch,k*16+4,i*12,i*12+12)
  patch.copy(restored,i*12,k*16+4,k*16+16)
}
assert(restored.equals(old),'Expanded colours must exactly match every original float')
const length=Buffer.alloc(4)
length.writeUInt32LE(packed.length)
process.stdout.write(Buffer.concat([length,packed,patch]))
