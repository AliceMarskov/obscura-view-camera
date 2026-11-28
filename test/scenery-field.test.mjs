import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {test} from 'node:test'
import {HDRLoader} from 'three/examples/jsm/loaders/HDRLoader.js'
import {ScenerySkyLoader} from '../src/scenes/scenery-sky.ts'
import {unpackLampRadiance} from '../src/lamp-radiance.ts'
import {unpackCoastRadiance} from '../src/coast-radiance.ts'

async function source(name){
  return Uint8Array.from(await readFile(new URL('../public/scenery/'+name,import.meta.url))).buffer
}
test('both shipping skies reconstruct every source HDR half-float',async()=>{
  for(const [name,w,h] of [['coast-sky',2048,1024],['weighbridge-sky',512,256]]){
    const original=new HDRLoader().parse(await source(name+'.hdr'))
    const packed=new ScenerySkyLoader(w,h).parse(await source(name+'.bin'))
    assert.equal(packed.type,original.type)
    assert.deepEqual(packed.data,original.data)
  }
})
test('both shipping reflection fields retain the captured half-floats and shared coast layer',async()=>{
  const original=await unpackLampRadiance(await source('lamp-room-light.bin'))
  const packed=await unpackLampRadiance(await source('lamp-room-reflection.bin'))
  assert.deepEqual(packed.image.data,original.image.data)
  const oldCoast=unpackCoastRadiance(await source('coast-reflection.bin'))
  const coast=unpackCoastRadiance(await source('coast-environment.bin'))
  for(const name of Object.keys(coast))assert.deepEqual(coast[name].image.data,oldCoast[name].image.data)
  assert.equal(coast.observerLarge,coast.observerSmall)
})
test('shipping fields reject truncation, bad dimensions and forward references',async()=>{
  const bytes=await source('coast-environment.bin')
  assert.throws(()=>unpackCoastRadiance(bytes.slice(0,-1)))
  for(const [index,value] of [[4,0],[10,8],[11,1]]){
    const bad=bytes.slice(0)
    new Uint8Array(bad)[index]=value
    assert.throws(()=>unpackCoastRadiance(bad))
  }
})
