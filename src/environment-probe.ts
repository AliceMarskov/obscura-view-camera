import * as T from 'three'
import {sceneryLoading} from './scenes/photographic.ts'

/** This atlas already contains every roughness level in Three's CubeUV layout. */
export function prefilteredTexture(rgba:Uint16Array,width:number,height:number,name:string){
  const map=new T.DataTexture(rgba,width,height,T.RGBAFormat,T.HalfFloatType)
  map.name=name
  map.mapping=T.CubeUVReflectionMapping
  map.colorSpace=T.LinearSRGBColorSpace
  map.magFilter=map.minFilter=T.LinearFilter
  map.flipY=false
  map.generateMipmaps=false
  map.needsUpdate=true
  return map
}

export function loadProbe<TMap>(file:string,decode:(bytes:ArrayBuffer)=>TMap|Promise<TMap>,complete:(map:TMap|null)=>void){
  const item=file+'-decode'
  sceneryLoading.itemStart(item)
  const finish=(map:TMap|null)=>{
    try{complete(map)}finally{sceneryLoading.itemEnd(item)}
  }
  new T.FileLoader(sceneryLoading).setResponseType('arraybuffer').load('./scenery/'+file,data=>{
    Promise.resolve().then(()=>decode(data as ArrayBuffer)).then(finish,()=>finish(null))
  },undefined,()=>finish(null))
}
