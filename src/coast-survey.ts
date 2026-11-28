import {gunzipSync} from 'three/examples/jsm/libs/fflate.module.js'
import {unpackSandSurvey,type SandSurvey} from './scenes/coast-sand-bake.ts'

export async function decodeCoastSurvey(response:Response):Promise<SandSurvey>{
  if(!response.ok)throw new Error('Cannot read coast terrain')
  const bytes=response.body&&typeof DecompressionStream!=='undefined'
    ?new Uint8Array(await new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())
    :gunzipSync(new Uint8Array(await response.arrayBuffer()))
  return unpackSandSurvey(bytes)
}

export async function readCoastSurvey(url:string){
  return decodeCoastSurvey(await fetch(url))
}
