import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFile} from 'node:fs/promises'
import {test} from 'node:test'
import {CubeUVReflectionMapping,HalfFloatType,LinearFilter,LinearSRGBColorSpace,REVISION} from 'three'
import {disposeCoastRadiance,unpackCoastRadiance} from '../src/coast-radiance.ts'

const packed=await readFile(new URL('../public/scenery/coast-reflection.bin',import.meta.url))
const record=JSON.parse(await readFile(new URL('../artwork/coast/probe-record.json',import.meta.url),'utf8'))
const bytes=Uint8Array.from(packed).buffer

test('all coast reflection layers retain the original linear half-float GPU readbacks',()=>{
  const maps=unpackCoastRadiance(bytes)
  assert.equal(record.three,REVISION)
  assert.equal(record.packedBytes,packed.length)
  for(const [key,map] of Object.entries(maps)){
    assert.equal(map.image.width,record.width)
    assert.equal(map.image.height,record.height)
    assert.equal(map.mapping,CubeUVReflectionMapping)
    assert.equal(map.colorSpace,LinearSRGBColorSpace)
    assert.equal(map.type,HalfFloatType)
    assert.equal(map.minFilter,LinearFilter)
    assert.equal(map.flipY,false)
    assert.equal(map.generateMipmaps,false)
    assert.equal(createHash('sha256').update(map.image.data).digest('hex'),record.captureSHA256[key])
  }
  const unique=new Set(Object.values(maps))
  let released=0
  for(const t of unique)t.addEventListener('dispose',()=>released++)
  disposeCoastRadiance(maps)
  assert.equal(released,unique.size)
})

test('incomplete or incompatible coast atlases are rejected before binding a partial environment',()=>{
  for(const bytesMissing of [1,100,packed.length-8])
    assert.throws(()=>unpackCoastRadiance(bytes.slice(0,packed.length-bytesMissing)))
  const incompatible=bytes.slice(0)
  new DataView(incompatible).setUint16(4,128,true)
  assert.throws(()=>unpackCoastRadiance(incompatible))
})
