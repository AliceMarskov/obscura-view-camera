import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFile} from 'node:fs/promises'
import {test} from 'node:test'
import {gunzipSync} from 'node:zlib'
import {CoastCache} from '../src/coast-cache.ts'
import {decodeCoastSurvey} from '../src/coast-survey.ts'
import {coastGroundHeight,coastSand,cookedSandBuffers,depositedSandDepth,installSandFields,releaseSandFields,sandBuffers,withYardGround,yardRelief} from '../src/scenes/coast-land.ts'
import {unpackSandSurvey} from '../src/scenes/coast-sand-bake.ts'
import {sandLayout} from '../src/scenes/coast-sand-grid.ts'

const packed=await readFile(new URL('../public/scenery/coast-terrain.bin',import.meta.url))
const bytes=gunzipSync(packed)

test('streaming and bundled gzip readers unpack the same shipping terrain',async()=>{
  const expected=unpackSandSurvey(new Uint8Array(bytes))
  assert.deepEqual(await decodeCoastSurvey(new Response(packed)),expected)
  const stream=Object.getOwnPropertyDescriptor(globalThis,'DecompressionStream')
  try{
    Object.defineProperty(globalThis,'DecompressionStream',{configurable:true,value:undefined})
    assert.deepEqual(await decodeCoastSurvey(new Response(packed)),expected)
  }finally{
    if(stream)Object.defineProperty(globalThis,'DecompressionStream',stream)
    else delete globalThis.DecompressionStream
  }
})

test('the cooked sand reproduces the shipping mesh, including optical picking and all shader attributes',()=>{
  const survey=unpackSandSurvey(bytes)
  assert.equal([...survey.values()].reduce((n,t)=>n+t.count,0),511108)
  const sand=coastSand(survey),hash=createHash('sha256')
  for(const tile of sand.children){
    for(const name of ['position','normal','color','uv','uv1','coastSkyAccess','index']){
      const data=(name==='index'?tile.geometry.index:tile.geometry.attributes[name]).array
      hash.update(Buffer.from(data.buffer,data.byteOffset,data.byteLength))
    }
  }
  // Captured from the procedural coast before putting any geometry in the package.
  assert.equal(hash.digest('hex'),'20b08c656830cf722f155e09216eb4729724762666b42311abf1bc101a985c44')
  const cache=new CoastCache()
  cache.keep({group:sand},false)
  let size=0
  for(const [id,geo] of cache.tiles){
    assert.equal(geo,sand.children[id].geometry)
    size+=geo.index.array.byteLength+Object.values(geo.attributes).reduce((sum,a)=>sum+a.array.byteLength,0)
  }
  assert.equal(cache.subject,undefined)
  assert(size>0&&size<=12*1024**2)
  const subject={group:sand}
  cache.keep(subject,true)
  assert.equal(cache.subject,subject)
  assert.equal(cache.tiles.size,0)
  cache.clear()
  assert.equal(cache.subject,undefined)
})

test('damaged or mismatched tile data are rejected before the renderer uses them',()=>{
  assert.throws(()=>unpackSandSurvey(bytes.subarray(0,-1)))
  const corrupt=Buffer.from(bytes)
  const start=bytes.toString('ascii',0,4)==='SND3'?36:32
  corrupt.fill(255,start,start+6)
  assert.throws(()=>unpackSandSurvey(corrupt))
})

test('all shipped grid tiles decode without falling back to the procedural recipe',()=>{
  const layout=sandLayout()
  for(const [id,data] of unpackSandSurvey(bytes)){
    assert.equal(typeof data.shapeHash,'number')
    assert.ok(cookedSandBuffers(layout[id],data))
  }
})

test('legacy row data and mismatched grid predictions have separate recovery paths',()=>{
  const legacy=Buffer.alloc(36)
  legacy.write('SND2');legacy.writeUInt32LE(1,4);legacy.writeUInt32LE(1,12)
  for(let k=0;k<4;k++)legacy.writeUInt32LE(1,16+4*k)
  const data=unpackSandSurvey(legacy).get(0)
  const tile={count:1,rows:[[140]],zs:[20],triangles:0}
  assert.deepEqual([...cookedSandBuffers(tile,data).position],[140,0,20])
  const mismatch={...data,shapeHash:0}
  assert.equal(cookedSandBuffers(tile,mismatch),undefined)
  assert.deepEqual(sandBuffers(tile,mismatch),sandBuffers(tile))
})

test('building footings and grass roots use the final ground even before the sand lighting is ready',()=>{
  const points=[[4030,3830],[513,3950],[-5050,15100],[0,-1600],[-14500,-3600],[500000,0]]
  const sample=()=>points.map(([x,z])=>[coastGroundHeight(x,z),depositedSandDepth(x,z)])
  let early
  const yard=yardRelief(ground=>{early=withYardGround(ground,sample)})
  try{
    installSandFields({yard,ripples:new Uint8Array(0)})
    assert.deepEqual(early,sample())
  }finally{releaseSandFields()}
})
