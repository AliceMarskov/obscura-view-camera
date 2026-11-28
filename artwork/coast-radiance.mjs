// From the project root: node artwork/coast-radiance.mjs [--check]
// Capture the production probe in both renderers. The camera controls and
// helpers are already excluded by Bench.captureSubjectLight.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFile,writeFile} from 'node:fs/promises'
import path from 'node:path'
import {deflateSync} from 'node:zlib'
import {build} from 'esbuild'
import {chromium} from 'playwright-core'
import {REVISION} from 'three'
import {unpackCoastRadiance} from '../src/coast-radiance.ts'

const width=384,height=512,pixels=width*height
const sha=bytes=>createHash('sha256').update(bytes).digest('hex')
const instrument=`
  import {Bench} from './src/bench'
  import {onSceneryReady,sceneryIsReady} from './src/scenes/photographic'
  const canvas=id=>document.getElementById(id)
  const bench=new Bench(canvas('stage'),canvas('film'),document.querySelector('aside'),
    {axis:()=> 'tilt',select:()=>{},move:()=>{},focus:()=>{}},'coast-station',true)
  window.readProbes=async()=>{
    if(!sceneryIsReady())await new Promise(resolve=>{const stop=onSceneryReady(()=>{stop();resolve()})})
    if(bench.subjectRadiance.length!==2)throw Error('Expected two freshly rendered coast probes')
    const output=[]
    for(const [i,renderer] of [bench.film.renderer,bench.gl].entries()){
      const target=bench.subjectRadiance[i],w=target.width,h=target.height
      if(w!==384||h!==512)throw Error('CubeUV layout changed')
      const half=new Uint16Array(w*h*4)
      renderer.readRenderTargetPixels(target,0,0,w,h,half)
      const bytes=new Uint8Array(half.buffer),parts=[]
      for(let j=0;j<bytes.length;j+=24576)parts.push(String.fromCharCode(...bytes.subarray(j,j+24576)))
      output.push(btoa(parts.join('')))
    }
    bench.dispose()
    return output
  }
`
const {outputFiles}=await build({stdin:{contents:instrument,resolveDir:process.cwd()},bundle:true,
  write:false,format:'iife',platform:'browser',target:'es2022',minify:true,define:{'process.env.NODE_ENV':'"production"'}})
const browser=await chromium.launch({channel:'msedge'})
const captures={}
try{
  for(const [label,viewport] of [['Small',{width:390,height:844}],['Large',{width:1550,height:1060}]]){
    const context=await browser.newContext({viewport,deviceScaleFactor:1,hasTouch:label==='Small'})
    const page=await context.newPage(),errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
    await page.route('http://coast-bake.test/**',async route=>{
      const file=new URL(route.request().url()).pathname
      if(file.startsWith('/scenery/'))return route.fulfill({body:await readFile(path.join('public/scenery',path.basename(file)))})
      return route.fulfill({contentType:'text/html',body:'<!doctype html><meta name="viewport" content="width=device-width"><style>canvas{display:none}</style><canvas id="stage"></canvas><canvas id="film"></canvas><aside></aside>'})
    })
    await page.goto('http://coast-bake.test/')
    await page.addScriptTag({content:outputFiles[0].text})
    const data=await page.evaluate(()=>window.readProbes())
    for(const [i,view] of ['film','observer'].entries()){
      const bytes=Buffer.from(data[i],'base64')
      assert.equal(bytes.length,pixels*8)
      let lit=0
      for(let n=0;n<bytes.length;n+=8)if(bytes.readUInt16LE(n)>0)lit++
      assert(lit>pixels/2,'Captured an empty or incomplete probe')
      captures[view+label]=bytes
    }
    assert.deepEqual(errors,[])
    await context.close()
  }
}finally{await browser.close()}

// Keep all four binary16 bit patterns, including alpha and HDR highlights.
// Variant deltas plus row prediction compress common sky/sea texels losslessly.
function pack(bytes,base){
  if(base&&bytes.equals(base))return Buffer.alloc(0)
  const planes=Buffer.alloc(pixels*8)
  for(let c=0;c<8;c++){
    let previous=0
    for(let i=0;i<pixels;i++){
      const j=i*8+c
      const value=bytes[j]^(base?base[j]:0)
      planes[c*pixels+i]=value-(i%width?previous:0)
      previous=value
    }
  }
  return deflateSync(planes,{level:9})
}
const chunks=[pack(captures.filmSmall),pack(captures.filmLarge,captures.filmSmall),
  pack(captures.observerSmall,captures.filmSmall),pack(captures.observerLarge,captures.observerSmall)]
const header=Buffer.alloc(24)
header.write('CPR1');header.writeUInt16LE(width,4);header.writeUInt16LE(height,6)
chunks.forEach((block,i)=>header.writeUInt32LE(block.length,8+i*4))
const result=Buffer.concat([header,...chunks])
const maps=unpackCoastRadiance(Uint8Array.from(result).buffer)
const capturedHashes={}
for(const [name,texture] of Object.entries(maps)){
  const data=texture.image.data
  assert(Buffer.from(data.buffer,data.byteOffset,data.byteLength).equals(captures[name]),name+' failed the bit-exact readback check')
  capturedHashes[name]=sha(captures[name])
}
const record={three:REVISION,width,height,
  format:'RGBA16F, linear CubeUV',positionMm:[-300,1450,520],shadowMapSizes:{filmSmall:2048,filmLarge:4096,observer:2048},
  captureSHA256:capturedHashes,packedBytes:result.length}
if(process.argv.includes('--check')){
  const saved=JSON.parse(await readFile('artwork/coast/probe-record.json','utf8'))
  assert.deepEqual(saved.captureSHA256,record.captureSHA256,'Live GPU readback differs from the recorded bake')
  assert(result.equals(await readFile('public/scenery/coast-reflection.bin')),'Packed asset differs from the regenerated one')
}else{
  await writeFile('public/scenery/coast-reflection.bin',result)
  await writeFile('artwork/coast/probe-record.json',JSON.stringify(record,null,2)+'\n')
}
console.log('Verified',result.length,'bytes; packed layers:',chunks.map(c=>c.length))
