// Read scene-linear diffuse terms at the pinhole, upstream of exposure,
// film response and the ground glass. No post-processing of a finished shot.
import assert from 'node:assert/strict'
import path from 'node:path'
import {readFile,writeFile} from 'node:fs/promises'
import {build} from 'esbuild'
import {chromium} from 'playwright-core'
import {localSite} from '../../verification/local-site.mjs'
const folder=path.resolve(process.argv[2]),label=process.argv[3]||'baseline'
const views=JSON.parse(await readFile(path.join(folder,'views.json'),'utf8'))
const code=`
import * as T from 'three'
import {pupilCamera,createViewRenderer} from './ground-glass'
import {filmWindow} from './focus-feedback'
import {illuminate} from './scene-light'
import {prepareCoastTerrain,coastSurvey} from './coast-terrain'
import {createScenePreset} from './scenes'
import {onSceneryReady,sceneryIsReady} from './scenes/photographic'
const selector={value:0}
window.checkLight=async views=>{
  const opening={}
  const renderer=createViewRenderer(document.createElement('canvas'))
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap
  renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true
  await prepareCoastTerrain(()=>true,opening,false)
  const subject=createScenePreset('coast-station',coastSurvey(),undefined,opening)
  const scene=new T.Scene()
  scene.add(subject.group)
  scene.environment=opening.radiance.filmLarge
  scene.environmentIntensity=.235
  illuminate(scene)('coast-station',true,4096)
  if(!sceneryIsReady())await new Promise(r=>{const done=onSceneryReady(()=>{done();r()})})
  const unique=new Set()
  subject.group.traverse(o=>{
    if(!o.isMesh)return
    const m=o.material
    if(m.transparent){o.visible=false;return}
    if(unique.has(m))return
    unique.add(m)
    const key=m.customProgramCacheKey()
    const sand=m.name==='Wind-rippled beach sand'
    if(!sand&&!key.startsWith('coast.'))return
    const hook=m.onBeforeCompile
    m.customProgramCacheKey=()=>key+'-meter'
    m.onBeforeCompile=(s,r)=>{
      hook.call(m,s,r)
      if(sand){
        s.vertexShader='varying vec3 shorePoint;\\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\\nshorePoint=position*.001;')
        s.fragmentShader='varying vec3 shorePoint;\\n'+s.fragmentShader
      }
      s.uniforms.checkPass=selector
      s.fragmentShader='uniform float checkPass;\\n'+s.fragmentShader.replace('#include <opaque_fragment>',[
        'vec3 coefficient=max(vec3(.00001),material.diffuseColor);',
        'if(checkPass<.5) outgoingLight=reflectedLight.indirectDiffuse/coefficient;',
        'else if(checkPass<1.5) outgoingLight=reflectedLight.directDiffuse/coefficient;',
        'else outgoingLight=vec3(shorePoint.x,-shorePoint.z,shorePoint.y);',
        '#include <opaque_fragment>'
      ].join('\\n'))
    }
  })
  for(const [key,{rig,width,height}] of Object.entries(views)){
    const cam=pupilCamera(rig,0,0,filmWindow(rig,1))
    const image=new T.WebGLRenderTarget(width,height,{type:T.HalfFloatType})
    for(const [id,pass] of ['Indirect','Direct','Position'].entries()){
      selector.value=id
      renderer.setRenderTarget(image);renderer.render(scene,cam)
      const data=new Uint16Array(width*height*4)
      renderer.readRenderTargetPixels(image,0,0,width,height,data)
      const bytes=new Uint8Array(data.buffer)
      for(let offset=0;offset<bytes.length;offset+=262144){
        let s=''
        for(let j=offset;j<Math.min(bytes.length,offset+262144);j+=16384)s+=String.fromCharCode(...bytes.subarray(j,j+16384))
        await window.output(key,pass,btoa(s),offset===0)
      }
    }
    image.dispose()
  }
  renderer.dispose()
}
`
const {outputFiles}=await build({stdin:{contents:code,resolveDir:path.resolve('src')},write:false,
  platform:'browser',format:'iife',minify:true,bundle:true})
const site=await localSite('dist',async (name,res)=>{
  if(name==='/scenery/coast-diffuse.webp'){
    res.writeHead(200,{'Content-Type':'image/webp'})
    res.end(await readFile('public/scenery/coast-diffuse.webp'));return true
  }
  if(name==='/index.html'){
    res.writeHead(200,{'Content-Type':'text/html'});res.end('<!doctype html><link rel="icon" href="data:,">');return true
  }
})
const b=await chromium.launch({channel:'msedge'})
const errors=[]
try{
  const page=await b.newPage({viewport:{width:1550,height:1060}})
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,520))})
  await page.exposeFunction('output',async (key,pass,bytes,first)=>{
    assert.ok(Object.hasOwn(views,key)&&['Indirect','Direct','Position'].includes(pass))
    await writeFile(path.join(folder,[label,key,pass].join('-')+'.f16'),Buffer.from(bytes,'base64'),{flag:first?'w':'a'})
  })
  await page.goto(site.url)
  await page.addScriptTag({content:outputFiles[0].text})
  await page.evaluate(v=>window.checkLight(v),views)
  assert.deepEqual(errors,[])
  console.log(label,Object.keys(views),'ok')
}finally{await b.close();site.close()}
