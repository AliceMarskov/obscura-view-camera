import * as T from 'three'
import {sceneryLoading,sceneryTexture,startCoastOverview,uploadDuringAssembly} from './scenes/photographic.ts'
import {createViewRenderer} from './ground-glass'
import {illuminate} from './scene-light'
import {desktopCache,saveAfterExposure} from './sand-cache'
import {loadProbe} from './environment-probe'
import {unpackCoastRadiance} from './coast-radiance'
import type {SandSurvey} from './scenes/coast-sand-bake.ts'
import {readCoastSurvey} from './coast-survey'
import {startCoastFields} from './coast-field-job'
import {coastGrass,grassStock,hasSandFields,installSandFields,withYardGround} from './scenes/coast-land.ts'
import {createCoastStation} from './scenes/coast-station.ts'
import {stationMaterials,type StationMaterials} from './scenes/coast-materials.ts'
import {restoreStation,restorePieces} from './coast-station-buffers.ts'
import {coastSkyMap} from './scenes/coast-sky.ts'
import type {CoastOpening} from './scenes/coast.ts'

let survey:SandSurvey|undefined
let pending:Promise<void>|undefined
export function coastSurvey(){return survey}
export function coastTerrainReady(){return hasSandFields()}
function surveyURL(){return new URL(sceneryLoading.resolveURL('./scenery/coast-terrain.bin'),document.baseURI).href}

// Also serves file:// via the embedded asset registry. A missing optional survey
// leaves the exact procedural terrain available to hosted installations and authoring tools.
function loadSurvey():Promise<void>{
  if(survey)return Promise.resolve()
  return pending??=(async()=>{
    survey=await readCoastSurvey(surveyURL())
  })().catch(()=>{/* Use the original terrain on this visit, allow a later retry. */}).finally(()=>{pending=undefined})
}

// Queue shaders for the actual photographic materials while the building
// is still on its way. This uses the same hemisphere, shadow mode, CubeUV
// probe and linear target as the ground glass. No substitute mesh is drawn.
function prepareShaders(renderer:T.WebGLRenderer,stock:StationMaterials,probe:T.Texture){
  if(!renderer.extensions.has('KHR_parallel_shader_compile')||renderer.getContext().isContextLost())return
  const scene=new T.Scene(),geometry=new T.BufferGeometry(),target=new T.WebGLRenderTarget(1,1)
  scene.environment=probe
  illuminate(scene)('coast-station',true)
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=T.PCFShadowMap
  // The ramp needs the actual nail positions and sand survey at compile time.
  for(const m of new Set(Object.values(stock)))if(m!==stock.ramp)scene.add(new T.Mesh(geometry,m))
  const saved=renderer.getRenderTarget()
  try{
    renderer.setRenderTarget(target)
    renderer.compile(scene,new T.PerspectiveCamera())
  }finally{
    renderer.setRenderTarget(saved)
    target.dispose()
    geometry.dispose()
  }
}

export async function openCoast(canvas:HTMLCanvasElement,opening:CoastOpening,active:()=>boolean,overview=true){
  // Start the workers before the browser synchronously creates its GL context.
  let renderer:T.WebGLRenderer|undefined
  const prepared=prepareCoastTerrain(active,opening,overview,(stock,probe)=>{
    if(renderer&&active())prepareShaders(renderer,stock,probe)
  },canvas)
  renderer=createViewRenderer(canvas)
  const stop=uploadDuringAssembly(renderer,opening.maps)
  try{
    await prepared
    return renderer
  }catch(error){renderer.dispose();throw error}
  finally{stop()}
}

export async function prepareCoastTerrain(stillWanted=()=>true,opening?:CoastOpening,overview=true,prime?:(stock:StationMaterials,probe:T.Texture)=>void,canvas?:HTMLCanvasElement){
  const job=hasSandFields()?undefined:startCoastFields(!!opening)
  job?.supply(()=>survey?{survey}:{url:surveyURL()})
  // Use these same materials in the final scene. Their images can decode while
  // the worker prepares the sand and the renderer opens its graphics contexts.
  if(opening&&overview)startCoastOverview()
  const materials=opening?stationMaterials():undefined
  const foliage=opening?grassStock():undefined
  if(opening){
    opening.sky=coastSkyMap()
    // Issue the sunlight, grass and probe requests while the workers are
    // running, after the program has loaded. Share sources with the meshes.
    opening.maps=['coast-apron-sun.webp','coast-yard-light.webp'].map(name=>sceneryTexture(name))
  }
  const light=opening&&new Promise<void>(resolve=>{
    loadProbe('coast-environment.bin',unpackCoastRadiance,maps=>{
      opening.radiance=maps
      resolve()
      if(maps&&materials)prime?.(materials,maps.filmLarge)
    })
  })
  const place=opening&&job&&foliage&&Promise.all([job.ground,job.grass]).then(async ([ground,grass])=>{
    if(grass&&stillWanted()){opening.grass=restorePieces('Coast · marram grass',grass,foliage);return}
    // Let decoded texture callbacks and shader submission run before doing
    // this last CPU batch. Do not wait for a slow network or an idle tab.
    if(ground&&typeof requestIdleCallback==='function'){
      await new Promise<void>(resolve=>requestIdleCallback(()=>resolve(),{timeout:90}))
    }
    if(ground&&stillWanted())opening.grass=withYardGround(ground,()=>coastGrass(foliage))
  })
  const [fields,station]=await Promise.all([job?.done,job?.station,place,light])
  if(fields?.survey)survey=fields.survey
  if(job&&window.coastFieldJob===job)delete window.coastFieldJob
  if(fields&&stillWanted()&&!hasSandFields()){
    installSandFields(fields)
    const key=canvas&&!fields.cached&&desktopCache()
    if(canvas&&key)saveAfterExposure(canvas,key,fields)
  }
  if(!fields&&stillWanted()&&!hasSandFields())await loadSurvey()
  if(opening&&materials&&stillWanted())opening.station=station?restoreStation(station,materials):createCoastStation(materials)
}
