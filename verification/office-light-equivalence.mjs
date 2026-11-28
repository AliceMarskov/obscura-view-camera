// Audit a second-pass model against the accepted pupil study, including
// the colours exposed by the same loader/geometry expansion as the browser.
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {Texture} from 'three'
import {officeModelLoader,restoreMeasuredVertexLight} from '../src/scenes/weighbridge.ts'

async function open(file){
  const raw=await readFile(file)
  const loader=(await officeModelLoader()).register(()=>({name:'EXT_texture_webp',loadTexture:async()=>new Texture()}))
  const {scene,parser}=await loader.parseAsync(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength),'')
  const doc=parser.json,start=28+raw.readUInt32LE(12)
  const bytes=i=>{
    const v=doc.bufferViews[i],s=v.extensions?.EXT_meshopt_compression??v
    return raw.subarray(start+(s.byteOffset??0),start+(s.byteOffset??0)+s.byteLength)
  }
  const index=doc.meshes.findIndex(m=>m.name==='Weighbridge fine')
  const mesh=scene.children.find(m=>parser.associations.get(m)?.meshes===index)
  assert(mesh?.isMesh)
  return {doc,bytes,geometry:mesh.geometry,parser}
}

const [old,next]=await Promise.all(process.argv.slice(2,4).map(open))
assert.deepEqual(old.doc.meshes.map(m=>m.name),next.doc.meshes.map(m=>m.name))
const altered=new Set()
for(const name of ['continuous-walls','wall-finish']){
  const m=old.doc.materials.find(m=>m.name==='Weighbridge '+name)
  altered.add(m.extras.bakedRadianceHalf.bufferView)
  const tex=old.doc.textures[m.pbrMetallicRoughness.baseColorTexture.index]
  altered.add(old.doc.images[tex.source].bufferView)
}
const fine=old.doc.meshes.find(m=>m.name==='Weighbridge fine').primitives[0]
altered.add(old.doc.accessors[fine.attributes.COLOR_0].bufferView)
for(let i=0;i<old.doc.bufferViews.length;i++){
  if(!altered.has(i))assert(old.bytes(i).equals(next.bytes(i)),'Unrelated buffer changed: '+i)
}
for(const [i,m] of old.doc.materials.entries()){
  if(!['Weighbridge continuous-walls','Weighbridge wall-finish'].includes(m.name)){
    assert.deepEqual(next.doc.materials[i],m)
  }
}
const patch=next.geometry.userData.floatVertexLight
restoreMeasuredVertexLight(next.geometry,await next.parser.getDependency('bufferView',patch.bufferView),patch.count)
const colours=geometry=>geometry.getAttribute('color').array
assert.deepEqual(colours(old.geometry),colours(next.geometry))
console.log(JSON.stringify({unchangedViews:old.doc.bufferViews.length-altered.size,originalViews:old.doc.bufferViews.length,
  identicalFloatChannels:colours(old.geometry).length,floatExceptions:patch.count}))
