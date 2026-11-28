import {sceneryLoading} from './scenes/photographic.ts'
import type {SandSurvey} from './scenes/coast-sand-bake.ts'
import {readCoastSurvey} from './coast-survey'
import {startCoastFields} from './coast-field-job'
import {coastGrass,hasSandFields,installSandFields,withYardGround} from './scenes/coast-land.ts'
import {createCoastStation} from './scenes/coast-station.ts'
import {stationMaterials} from './scenes/coast-materials.ts'
import {restoreStation} from './coast-station-buffers.ts'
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

export async function prepareCoastTerrain(stillWanted=()=>true,opening?:CoastOpening){
  const job=hasSandFields()?undefined:startCoastFields(!!opening)
  job?.supply(()=>survey?{survey}:{url:surveyURL()})
  // Use these same materials in the final scene. Their images can decode while
  // the worker prepares the sand and the renderer opens its graphics contexts.
  const materials=opening?stationMaterials():undefined
  if(opening)opening.sky=coastSkyMap()
  const place=opening&&job&&job.ground.then(ground=>{
    if(ground&&stillWanted())opening.grass=withYardGround(ground,()=>coastGrass())
  })
  const [fields,station]=await Promise.all([job?.done,job?.station,place])
  if(fields?.survey)survey=fields.survey
  if(job&&window.coastFieldJob===job)delete window.coastFieldJob
  if(fields&&stillWanted()&&!hasSandFields())installSandFields(fields)
  if(!fields&&stillWanted()&&!hasSandFields())await loadSurvey()
  if(opening&&materials&&stillWanted())opening.station=station?restoreStation(station,materials):createCoastStation(materials)
}
