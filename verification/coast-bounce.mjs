import assert from 'node:assert/strict'
import path from 'node:path'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {build} from 'esbuild'
import {chromium} from 'playwright-core'

// This control isolates the probe only, including the specular term. It does
// not remove sand from the Cycles diffuse bake. For total diffuse contribution
// use the black-sand control in artwork/coast/meter_views.py instead.
const output=path.resolve(process.argv[2]??'.preview/coast/lighting')
await mkdir(output,{recursive:true})
const source=`
import * as T from 'three'
import {Bench} from './bench.ts'
import {coastRig} from './equipment.ts'
import {tabletopPose} from './tabletop-framing.ts'
import {frames,project} from './optics.ts'
import {filmToScreen,filmWindow} from './focus-feedback.ts'
import {onSceneryReady,sceneryIsReady} from './scenes/photographic.ts'

const bench=new Bench(document.querySelector('#stage'),document.querySelector('#film'),document.querySelector('aside'),
  {axis:()=> 'tilt',select:()=>{},move:()=>{},focus:()=>{}},'coast-station',true)
const sceneReady=sceneryIsReady()?Promise.resolve():new Promise(done=>onSceneryReady(done))
const base=coastRig('long210'),point=[-12,560,-240],aim=[-30,570,-90]
const pose=tabletopPose({point,aim,station:base.station})
const f=base.focal,rig={...base,pitch:pose.pitch,yaw:pose.yaw,extension:f*pose.focusDistance/(pose.focusDistance-f)}
const sand=[]
for(const scene of [bench.scene,bench.photoScene]){
  const dunes=scene.getObjectByName('Coast · sand dunes')
  if(!dunes)throw Error('The actual sand terrain is missing')
  dunes.traverse(o=>{if(o.isMesh)sand.push({mesh:o,material:o.material})})
}
const black=new T.MeshBasicMaterial({color:0x000000})
const zones={sheltered:[-12,560,-240],sunlit:[320,560,10]}
window.takeSandPass=async absorbing=>{
  await sceneReady
  for(const target of bench.subjectRadiance)target.dispose()
  bench.subjectRadiance=[]
  bench.lightObserver('coast-station');bench.lightFilm('coast-station')
  try{
    if(absorbing)for(const {mesh} of sand)mesh.material=black
    bench.captureSubjectLight()
  }finally{for(const {mesh,material} of sand)mesh.material=material}
  bench.setRig(rig)
  const png=await bench.capture(),glass=bench.film,target=glass.full.average
  if(target.texture.type!==T.HalfFloatType)throw Error('This reference run requires floating point colour')
  const values={},coords={}
  for(const [name,p] of Object.entries(zones)){
    const {lens,film}=frames(rig),q=filmToScreen(filmWindow(rig,1),project(p,lens,film))
    // The delivered print's top-left and the bottom-left GL readback differ.
    const size=15,x=Math.round(q.x*(target.width-1))-7,y=Math.round((1-q.y)*(target.height-1))-7
    if(x<0||y<0||x+size>target.width||y+size>target.height)throw Error('Meter outside full gate')
    const pixels=new Uint16Array(size*size*4)
    glass.renderer.readRenderTargetPixels(target,x,y,size,size,pixels)
    const rgb=[0,0,0]
    for(let i=0;i<pixels.length;i+=4){
      const alpha=T.DataUtils.fromHalfFloat(pixels[i+3])
      if(!(alpha>0))throw Error('Meter sampling uncovered film')
      for(let c=0;c<3;c++)rgb[c]+=T.DataUtils.fromHalfFloat(pixels[i+c])/alpha/(size*size)
    }
    values[name]=rgb;coords[name]=q
  }
  return {png,values,coords,rig,sandMeshes:sand.length/2}
}
`
const {outputFiles}=await build({stdin:{contents:source,resolveDir:path.resolve('src')},bundle:true,format:'iife',write:false})
const browser=await chromium.launch({channel:'msedge'})
try{
  const page=await browser.newPage({viewport:{width:820,height:670}}),errors=[]
  page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,400))})
  await page.route('http://coast.test/**',async route=>{
    const {pathname}=new URL(route.request().url())
    if(pathname.startsWith('/scenery/'))return route.fulfill({body:await readFile(path.resolve('public/scenery',path.basename(pathname)))})
    return route.fulfill({contentType:'text/html',body:'<!DOCTYPE html><style>body{margin:0}#stage{position:absolute;width:1px;height:1px}#film{width:800px;height:640px}</style><canvas id="stage"></canvas><canvas id="film"></canvas><aside></aside>'})
  })
  await page.goto('http://coast.test/?grain=0')
  await page.addScriptTag({content:outputFiles[0].text})
  const report={},pictures=[]
  for(const [name,absorbing] of [['real-sand',false],['absorbing-sand',true]]){
    const {png,...info}=await page.evaluate(v=>window.takeSandPass(v),absorbing)
    await writeFile(path.join(output,name+'.png'),Buffer.from(png.split(',')[1],'base64'))
    report[name]=info
    pictures.push(png)
  }
  const plate=await page.evaluate(async inputs=>{
    const c=document.createElement('canvas'),g=c.getContext('2d'),w=600,h=480
    c.width=1236;c.height=531
    g.fillStyle='#24231f';g.fillRect(0,0,c.width,c.height);g.font='16px "Microsoft YaHei",sans-serif';g.fillStyle='#f1ede2'
    for(let i=0;i<2;i++){
      const image=new Image();image.src=inputs[i];await image.decode()
      const x=12+(w+12)*i;g.drawImage(image,x,12,w,h)
      g.fillText(i===0?'环境反射保留沙地':'仅从环境反射中去掉沙地，保留烘焙的漫反射',x,h+39)
    }
    return c.toDataURL('image/jpeg',.94).split(',')[1]
  },pictures)
  await writeFile(path.join(output,'sand-bounce-comparison.jpg'),Buffer.from(plate,'base64'))
  const compare=(a,b)=>{
    const relative=a.map((v,k)=>(v-b[k])/v)
    const luma=rgb=>.2126*rgb[0]+.7152*rgb[1]+.0722*rgb[2]
    return {relativeRGB:relative,relativeLuma:(luma(a)-luma(b))/luma(a)}
  }
  report.contribution=Object.fromEntries(['sheltered','sunlit'].map(zone=>[zone,
    compare(report['real-sand'].values[zone],report['absorbing-sand'].values[zone])]))
  report.method='RGB values are averaged from the linear full-gate aperture accumulation before tone mapping. Only the sand in the environment capture is made black. The sand material in the final view, sky, sun, small hemispheric term and local irradiance correction are identical.'
  await writeFile(path.join(output,'meter.json'),JSON.stringify(report,null,2))
  console.log(JSON.stringify(report.contribution))
  const {sheltered,sunlit}=report.contribution
  assert.ok(sheltered.relativeLuma>sunlit.relativeLuma&&sunlit.relativeLuma>=0,'sheltered siding should depend more strongly on reflected light from sand')
  assert.ok(sheltered.relativeRGB[0]>sheltered.relativeRGB[2],'reflected sand light should be warmer than open sky')
  assert.deepEqual(errors,[])
}finally{await browser.close()}
