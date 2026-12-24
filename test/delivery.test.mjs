import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFile,readdir} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {initialScene} from '../src/scene-entry.ts'
import {loadState,recoverAsset,retryMissing} from '../src/load-status.ts'
import {budget,encodeSand,decodeSand} from '../src/sand-cache.ts'
import {assetPlan,deliveryName,replacements,sceneryAssets} from '../scenery-assets.mjs'
import entries from '../public/overview/index.json' with {type:'json'}

test('the standalone preloader respects lesson, scene and edition independently',()=>{
  for(const id of [undefined,null,'invalid','coast-station','weighbridge','lamp-workshop']){
    const scene=id==='weighbridge'||id==='lamp-workshop'?id:'coast-station'
    assert.equal(initialScene('large-format','?lesson=focus',id),'weighbridge')
    assert.equal(initialScene('large-format','?lesson=swing',id),'lamp-workshop')
    assert.equal(initialScene('large-format','?lesson=rise',id),'coast-station')
    assert.equal(initialScene('shift-study','?lesson=swing',id),scene)
    assert.equal(initialScene('large-format','?lesson=constructor',id),scene)
    assert.equal(initialScene('large-format','?upright=1',id),scene)
    assert.equal(initialScene('shift-study','?lesson=focus',id),scene)
  }
})
test('ordinary builds never depend on optional transcodes or package two tiers of the same map',async()=>{
  const full=await assetPlan()
  assert.equal(full.size,32)
  assert.equal(full.size,new Set(sceneryAssets).size)
  assert.ok([...full.values()].every(p=>p.replaceAll('\\','/').startsWith('public/scenery/')))
  const compact=sceneryAssets.map(file=>deliveryName(file,true))
  assert.equal(new Set(compact).size,full.size)
  assert.equal(compact.filter(n=>n.endsWith('.avif')).length,2)
  for(const [name,replacement] of Object.entries(replacements)){
    assert.ok(full.has(name))
    assert.equal(deliveryName(name,false),name)
    assert.ok(compact.includes(replacement))
    if(name!==replacement)assert.ok(!compact.includes(name))
  }
  assert.throws(()=>deliveryName('../archive.webp',true))
})
test('a critical load does not resolve on failure, and only failed assets are retried',async()=>{
  const controller=new AbortController(),{signal}=controller
  const good=await recoverAsset('ok',async()=>42,signal)
  const seen=[]
  const task=recoverAsset('sun',async retry=>{
    seen.push(retry)
    if(!retry)throw Error('unavailable')
    return 3
  },signal)
  await Promise.resolve()
  assert.deepEqual(loadState().missing,['sun'])
  retryMissing()
  assert.equal(await task,3)
  assert.equal(good,42)
  assert.deepEqual(seen,[false,true])
  assert.deepEqual(loadState().missing,[])
  const abandoned=recoverAsset('old',async()=>{throw Error('failed')},signal)
  await Promise.resolve()
  controller.abort()
  await assert.rejects(abandoned,{name:'AbortError'})
  assert.deepEqual(loadState().missing,[])
})
test('hosted mips have the expected provenance, cover only the detail set and fit the preview budget',async()=>{
  const dir=new URL('../public/overview/',import.meta.url)
  const digest=bytes=>createHash('sha256').update(bytes).digest('hex')
  assert.equal(new Set(entries.map(e=>e.file)).size,entries.length)
  const names=entries.map(e=>e.asset)
  assert.deepEqual((await readdir(dir)).filter(n=>n.endsWith('.webp')).sort(),names.sort())
  assert.ok(entries.reduce((sum,e)=>sum+e.bytes,0)<400000)
  const full=new Set(sceneryAssets)
  for(const entry of entries){
    const {file,asset,hash,bytes,sourceHash,width,height,scale}=entry
    assert.ok(full.has(file)&&file.startsWith('coast-')&&!full.has(asset))
    assert.notEqual(file,'coast-apron-sun.webp')
    const overview=await readFile(new URL(asset,dir))
    assert.equal(digest(overview),hash)
    assert.equal(overview.length,bytes)
    assert.equal(digest(await readFile(new URL('../scenery/'+file,dir))),sourceHash)
    assert.equal(overview.toString('ascii',12,16),'VP8L')
    const packed=overview.readUInt32LE(21)
    assert.equal((packed&16383)+1,width/scale)
    assert.equal(((packed>>>14)&16383)+1,height/scale)
  }
})
test('the bounded desktop cache keeps float heights, signed drift, light and grain bytes losslessly',async()=>{
  const size=1280,n=size*size
  const yard={size,heights:new Float32Array(n),burial:new Int16Array(n),bytes:new Uint8Array(n*4),soil:new Uint8Array(n*2)}
  const fields={yard,ripples:new Uint8Array(768*768*4),toe:new Uint16Array(512*224*4)}
  const views=({yard,ripples,toe})=>[yard.heights,yard.burial,yard.bytes,yard.soil,toe,ripples]
  for(const [i,v] of views(fields).entries()){v[0]=i+1;v[v.length-1]=-i-5;v[173]=53.6661}
  const data=await encodeSand(fields)
  assert.ok(data.size<budget)
  const decoded=await decodeSand(data)
  assert.equal(decoded.yard.size,size)
  for(const [i,v] of views(decoded).entries()){
    const source=views(fields)[i]
    assert.ok(Buffer.from(v.buffer).equals(Buffer.from(source.buffer)))
  }
  assert.equal(new Set(views(decoded).map(v=>v.buffer)).size,6)
  assert.equal(await decodeSand(new Blob([new Uint8Array(budget+1)])),undefined)
  await assert.rejects(decodeSand(data.slice(0,-3)))
})
