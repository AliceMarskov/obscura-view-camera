// Render the actual EXRs through Three's standard lightMap shader in Edge.
// From optical-bench: node artwork/weighbridge/verify-wall-web.mjs .preview/weighbridge/walls
import {readFile, writeFile} from 'node:fs/promises'
import {resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {build} from 'esbuild'
import {chromium} from 'playwright-core'

const root = fileURLToPath(new URL('../../', import.meta.url))
const directory = resolve(process.argv[2] ?? '.preview/weighbridge/walls')
const manifest = JSON.parse(await readFile(resolve(directory, 'west-wall.json'), 'utf8'))
const allowed = new Set(manifest.charts.map(chart => chart.file))
const source = `
import * as T from 'three'
import {EXRLoader} from 'three/examples/jsm/loaders/EXRLoader.js'
window.check = async (charts) => {
  const gl = new T.WebGLRenderer({canvas: document.querySelector('canvas'), antialias: false})
  const scene = new T.Scene()
  const camera = new T.OrthographicCamera(-1,1,1,-1,.1,10)
  camera.position.z = 1
  const result = []
  for(const chart of charts){
    const [width, height] = chart.size
    const map = await new EXRLoader().setDataType(T.FloatType).loadAsync('/'+chart.file)
    map.colorSpace = T.LinearSRGBColorSpace
    map.magFilter = map.minFilter = T.NearestFilter
    map.channel = 1
    const tint = [.23,.47,.73]
    const material = new T.MeshStandardMaterial({
      color: new T.Color(...tint), lightMap: map, lightMapIntensity: Math.PI,
      metalness: 0, roughness: 1, toneMapped: false
    })
    const geometry = new T.PlaneGeometry(2,2)
    const uv = geometry.getAttribute('uv').clone()
    const {uvMin, uvMax} = chart.inward
    // Give the test surface the same light UV corners as the inward face.
    for(let i=0;i<uv.count;i++)
      uv.setXY(i,uvMin[0]+uv.getX(i)*(uvMax[0]-uvMin[0]),
                 uvMin[1]+uv.getY(i)*(uvMax[1]-uvMin[1]))
    geometry.setAttribute('uv1', uv)
    const wall = new T.Mesh(geometry,material)
    scene.add(wall)
    // Supersample enough that each GPU checkpoint lands inside its source texel.
    const target = new T.WebGLRenderTarget(2*width,2*height,{type:T.FloatType})
    gl.setSize(target.width,target.height,false)
    gl.setRenderTarget(target)
    gl.render(scene,camera)
    let maxAbsoluteError = 0, maxRelativeError = 0
    for(const {pixel,rgb} of chart.samples){
      const [x,y] = pixel.map((n,k) => Math.floor(
        ((n+.5)/chart.size[k]-uvMin[k])/(uvMax[k]-uvMin[k])*2*chart.size[k]))
      const measured = new Float32Array(4)
      gl.readRenderTargetPixels(target,x,y,1,1,measured)
      for(let k=0;k<3;k++){
        const expected = rgb[k]*tint[k]
        const error = Math.abs(expected - measured[k])
        maxAbsoluteError = Math.max(maxAbsoluteError,error)
        maxRelativeError = Math.max(maxRelativeError,error/Math.max(.005,expected))
      }
    }
    result.push({file:chart.file,texels:chart.samples.length,maxAbsoluteError,maxRelativeError})
    gl.setRenderTarget(null)
    wall.removeFromParent()
    target.dispose(); geometry.dispose(); material.dispose(); map.dispose()
  }
  gl.dispose()
  return result
}
`
const js = await build({stdin:{contents:source,resolveDir:root},bundle:true,write:false,format:'iife'})
const browser = await chromium.launch({channel:'msedge'})
try{
  const page = await browser.newPage()
  const errors = []
  page.on('pageerror',e=>errors.push(String(e)))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  await page.route('http://wall-check.test/**',async route=>{
    const path = new URL(route.request().url()).pathname.slice(1)
    if(path==='')return route.fulfill({contentType:'text/html',body:'<canvas></canvas>'})
    if(allowed.has(path))return route.fulfill({body:await readFile(resolve(directory,path))})
    return route.fulfill({status:404})
  })
  await page.goto('http://wall-check.test/')
  await page.addScriptTag({content:js.outputFiles[0].text})
  const result = await page.evaluate(charts=>window.check(charts),manifest.charts)
  console.log(JSON.stringify(result))
  if(errors.length)throw Error(errors.join('\n'))
  if(result.some(chart=>!(chart.maxRelativeError<.015)))throw Error('GPU and Cycles lightmap values differ')
  await writeFile(resolve(directory,'west-wall-browser.json'),JSON.stringify(result,null,2))
}finally{await browser.close()}
