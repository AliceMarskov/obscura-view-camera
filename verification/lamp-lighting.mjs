import assert from 'node:assert/strict'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import path from 'node:path'
import {build} from 'esbuild'
import {chromium} from 'playwright-core'

// Run from the package root. The optional source directory allows reproducing
// the previous lighting rig without editing the current one.
const dest=path.resolve(process.argv[2]??'.preview/lamp-lighting/after/passes')
const source=path.resolve(process.argv[3]??'src')
const exposure=1.82
await mkdir(dest,{recursive:true})
const instrument=`
import * as T from 'three'
import {Bench} from './bench.ts'
import {lampRig} from './equipment.ts'
import {onSceneryReady} from './scenes/photographic.ts'
const ready=new Promise(done=>onSceneryReady(()=>setTimeout(done,60)))
const stage=document.querySelector('#stage'),film=document.querySelector('#film')
const bench=new Bench(stage,film,document.querySelector('aside'),
  {axis:()=> 'tilt',select:()=>{},move:()=>{},focus:()=>{}},'lamp-workshop')
const scene=bench.photoScene,glass=bench.film
const groups=new Map()
scene.traverse(light=>{
  if(!light.isLight || !light.intensity || !light.visible)return
  const group=light.isRectAreaLight?'window':light.isHemisphereLight?'hemisphere':
    light.isDirectionalLight&&light.castShadow?'directional':light.isDirectionalLight?'fill':light.type
  if(!groups.has(group))groups.set(group,[])
  groups.get(group).push(light)
})
const panes=Array.from(groups.keys())
const meterPatches={
  'brass-crest':[.239,.364,.290,.384],'brass-bore':[.178,.492,.225,.520],
  'porcelain-left':[.428,.389,.450,.439],'porcelain-right':[.594,.390,.617,.438],
  'under-socket':[.43,.627,.51,.636],'forward-cloth':[.43,.698,.51,.709],
}
window.setup=async()=>{
  await ready
  for(const lights of groups.values())for(const light of lights)light.userData.diagnosticStrength=light.intensity
  scene.traverse(o=>{if(o.material?.userData.lampReturnPower)returns.add(o.material.userData.lampReturnPower)})
  glass.renderer.toneMappingExposure=${exposure}
  bench.setLayers({depth:false,planes:false,grid:false,rays:false})
  return {groups:panes,localReturn:returns.size>0,pose:lampRig('long210'),environmentIntensity:scene.environmentIntensity,
    lights:Array.from(groups.values()).flat().map(l=>({name:l.name,type:l.type,position:l.position.toArray(),strength:l.intensity}))}
}
let baseEnvironment
const returns=new Set()
window.capturePass=async(mode)=>{
  if(baseEnvironment===undefined)baseEnvironment=scene.environmentIntensity
  const power=mode==='half'?.5:1,complete=mode==='all'||mode==='half'
  for(const [group,lights] of groups)for(const light of lights)
    light.intensity=complete||mode===group?power*light.userData.diagnosticStrength:0
  scene.environmentIntensity=complete||mode==='environment'||mode==='room-reflection'?power*baseEnvironment:0
  for(const u of returns)u.value=complete||mode==='environment'||mode==='room-diffuse'?power:0
  const emitter=scene.getObjectByName('lamp.window.emission')
  emitter?.traverse(o=>{
    if(!o.material)return
    o.userData.baseRadiance??=o.material.color.clone()
    o.material.color.copy(o.userData.baseRadiance).multiplyScalar(complete||mode==='window'?power:0)
  })
  bench.setRig(lampRig('long210'))
  const image=await bench.capture(),target=glass.full.average
  if(target.texture.type!==T.HalfFloatType)throw Error('Scene-linear HDR target required for metering.')
  const patches={}
  for(const [name,[x0,y0,x1,y1]] of Object.entries(meterPatches)){
    const x=Math.round(x0*target.width),y=Math.round((1-y1)*target.height),
      w=Math.max(1,Math.round((x1-x0)*target.width)),h=Math.max(1,Math.round((y1-y0)*target.height))
    const px=new Uint16Array(w*h*4)
    glass.renderer.readRenderTargetPixels(target,x,y,w,h,px)
    let value=0
    for(let i=0;i<px.length;i+=4)
      value+=.2126*T.DataUtils.fromHalfFloat(px[i])+.7152*T.DataUtils.fromHalfFloat(px[i+1])+.0722*T.DataUtils.fromHalfFloat(px[i+2])
    patches[name]=value/(w*h)
  }
  return {image,patches}
}
`
const {outputFiles}=await build({stdin:{contents:instrument,resolveDir:source},bundle:true,write:false,format:'iife'})
const browser=await chromium.launch({channel:'msedge'})
try{
  const page=await browser.newPage({viewport:{width:802,height:650}}),errors=[]
  const report=error=>{errors.push(error);if(errors.length<=2)console.error(error)}
  page.on('pageerror',e=>report(e.message))
  page.on('console',m=>{if(m.type()==='error')report(m.text().slice(-450))})
  await page.route('http://lamp.test/**',async route=>{
    const {pathname}=new URL(route.request().url())
    if(pathname.startsWith('/scenery/')){
      try{return await route.fulfill({body:await readFile(path.resolve('public/scenery',path.basename(pathname)))})}
      catch(error){errors.push(error.message);return route.fulfill({status:404,body:'Scene asset missing'})}
    }
    return route.fulfill({contentType:'text/html',body:'<!DOCTYPE html><style>body{margin:0}#stage{position:absolute;width:1px;height:1px}#film{width:800px;height:640px}</style><canvas id="stage"></canvas><canvas id="film"></canvas><aside></aside>'})
  })
  await page.goto('http://lamp.test/?grain=0')
  await page.addScriptTag({content:outputFiles[0].text})
  const setup=await page.evaluate(()=>window.setup()),measurements={}
  console.log('Scene ready',setup.groups.join(', '))
  const isolated=setup.localReturn?['room-diffuse','room-reflection','half']:[]
  for(const pass of ['all','off','environment',...setup.groups,...isolated]){
    const {image,patches}=await page.evaluate(p=>window.capturePass(p),pass)
    await writeFile(path.join(dest,pass+'.png'),Buffer.from(image.split(',')[1],'base64'))
    measurements[pass]=patches
    console.log('Saved',pass)
  }
  // In the linear aperture integral, isolated sources recover the complete
  // light field. The off pass retains any emissive surface in the view.
  const channels=['environment',...setup.groups]
  for(const [patch,actual] of Object.entries(measurements.all)){
    assert.ok(Number.isFinite(actual)&&actual>0,`Unlit or invalid ${patch} patch`)
    const off=measurements.off[patch]
    const sum=channels.reduce((sum,name)=>sum+measurements[name][patch]-off,off)
    assert.ok(Math.abs(sum-actual)<Math.max(.0005,actual*.04),`Light channels do not reconstruct ${patch}: ${sum} vs ${actual}`)
    if(setup.localReturn){
      assert.ok(off<.0001,patch+' receives light when the window and its return are closed')
      assert.ok(Math.abs(2*measurements.half[patch]-actual)<Math.max(.0004,.025*actual),patch+' should follow source radiance')
      const diffuse=measurements['room-diffuse'][patch],reflection=measurements['room-reflection'][patch]
      assert.ok(Math.abs(diffuse+reflection-measurements.environment[patch])<Math.max(.0004,.03*actual),patch+' indirect terms should add')
    }
  }
  assert.deepEqual(errors,[])
  const result={description:'Whole gate, 210 mm f/11, fixed tone-map exposure. Patch means are scene-linear luminance read before display tone mapping or film grade. Each pass preserves the indirect-light capture of the complete scene.',exposure,...setup,measurements}
  await writeFile(path.join(dest,'meter.json'),JSON.stringify(result,null,2))
  console.log('PASS lighting isolation',dest,setup.groups.join(', '))
}finally{await browser.close()}
