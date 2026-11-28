import * as T from 'three'
import {gunzipSync} from 'three/examples/jsm/libs/fflate.module.js'
import {sceneryLoading} from './photographic.ts'
import {windowPanes} from './lamp-window.ts'

/** Each receiver starts with a three-byte vertex count, followed by six
 * normalized bytes per vertex in the order of the actual window panes. */
export function paneVisibilityRuns(bytes:Uint8Array, counts:number[]){
  if(bytes[0]!==76||bytes[1]!==80||bytes[2]!==2)throw new Error('窗格遮挡数据的版本有误')
  const runs:Uint8Array[]=[]
  let offset=3
  for(const vertices of counts){
    const count=bytes[offset]+256*bytes[offset+1]+65536*bytes[offset+2]
    offset+=3
    const end=offset+6*count
    if(count!==vertices||end>bytes.length)throw new Error('窗格遮挡数据与模型顶点不符')
    runs.push(bytes.subarray(offset,end))
    offset=end
  }
  if(offset!==bytes.length)throw new Error('窗格遮挡数据的长度有误')
  return runs
}

// Six visibilities, one for each finite window opening in the light loop.
// A bright pane can disappear behind the next fitting while the other five
// continue to illuminate the same point.
export function applyLampObjectLight(set:T.Group){
  const receivers:T.InterleavedBuffer[]=[]
  const code=T.ShaderChunk.lights_fragment_begin.replace('rectAreaLight = rectAreaLights[ i ];',`
    rectAreaLight = rectAreaLights[ i ];
    #if NUM_RECT_AREA_LIGHTS == ${windowPanes.length}
      #if UNROLLED_LOOP_INDEX < 3
        rectAreaLight.color *= lowerWindow[UNROLLED_LOOP_INDEX];
      #else
        rectAreaLight.color *= upperWindow[UNROLLED_LOOP_INDEX-3];
      #endif
    #endif`)
  set.traverse(object=>{
    if(!(object instanceof T.Mesh)||!(object.material.userData.lampSubject||object.material.userData.lampPaneReceiver))return
    const material:T.MeshStandardMaterial=object.material
    const count=object.geometry.getAttribute('position').count
    const visibility=new T.InterleavedBuffer(new Uint8Array(count*6).fill(255),6)
    receivers.push(visibility)
    object.geometry.setAttribute('lampLower',new T.InterleavedBufferAttribute(visibility,3,0,true))
    object.geometry.setAttribute('lampUpper',new T.InterleavedBufferAttribute(visibility,3,3,true))
    const previous=material.onBeforeCompile,cacheKey=material.customProgramCacheKey()
    material.onBeforeCompile=function(shader,renderer){
      previous.call(this,shader,renderer)
      shader.vertexShader='attribute vec3 lampLower,lampUpper; varying vec3 lowerWindow,upperWindow;\n'+shader.vertexShader
        .replace('#include <project_vertex>','#include <project_vertex>\nlowerWindow=lampLower;upperWindow=lampUpper;')
      shader.fragmentShader='varying vec3 lowerWindow,upperWindow;\n'+shader.fragmentShader
        .replace('#include <lights_fragment_begin>',code)
    }
    material.customProgramCacheKey=()=>cacheKey+'.sixPaneVisibility'
  })
  if(typeof document==='undefined')return
  new T.FileLoader(sceneryLoading).setResponseType('arraybuffer').load('./scenery/lamp-pane-visibility.bin',data=>{
    const bytes=gunzipSync(new Uint8Array(data as ArrayBuffer))
    const runs=paneVisibilityRuns(bytes,receivers.map(buffer=>buffer.count))
    for(const [i,buffer] of receivers.entries()){
      buffer.array.set(runs[i])
      buffer.needsUpdate=true
    }
  })
}
