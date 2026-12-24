import * as T from 'three'
import {readImage,startOverview,useOverview} from './coast-overview.ts'
import {recoverAsset,reportBase} from '../load-status.ts'

// Texture loading belongs to the scene. A completed load invalidates both
// the observer rendering and any aperture samples made before images arrived.
export const sceneryLoading=new T.LoadingManager()
const listeners=new Set<()=>void>()
let pending=false
let offset=0
sceneryLoading.onStart=(_,done)=>{pending=true;offset=done;reportBase(0,0)}
sceneryLoading.onProgress=(_,done,total)=>reportBase(done-offset,total-offset)
sceneryLoading.onLoad=()=>{pending=false;for(const update of listeners)update()}
export const sceneryIsReady=()=>!pending
export function onSceneryReady(update:()=>void){
  listeners.add(update)
  return ()=>{listeners.delete(update)}
}

// Three's LoadingManager finishes a failed request as well as a successful
// one. A required map must stay pending until download AND decode succeed.
export async function requiredAsset(file:string,load:(retry:boolean)=>Promise<void>){
  sceneryLoading.itemStart(file)
  try{await recoverAsset(file,load)}
  finally{sceneryLoading.itemEnd(file)}
}

export function binaryAsset(file:string,decode:(data:ArrayBuffer)=>void|Promise<void>){
  return requiredAsset(file,async retry=>{
    const url=sceneryLoading.resolveURL('./scenery/'+file)
    const response=await fetch(url,retry?{cache:'reload'}:undefined)
    if(!response.ok)throw Error(file+' HTTP '+response.status)
    await decode(await response.arrayBuffer())
  })
}
export function imageAsset(file:string,receive:(image:HTMLImageElement)=>void){
  return requiredAsset(file,async retry=>{
    receive(await readImage(sceneryLoading.resolveURL('./scenery/'+file),retry))
  })
}
// Materials can specify different UV channels, wrapping and colour spaces
// for one image. Three shares GPU storage for compatible sampler settings
// when the Texture objects reference the same Source. Keep no scene alive.
const images=new Map<string,WeakRef<T.Source>>()
const awaitingImage=new WeakMap<T.Source,T.Texture[]>()
let upload:((map:T.Texture)=>void)|undefined
/** Feed decoded originals to this opening's renderer while geometry is built.
 * Only real material bindings are touched, never the temporary source leases. */
export function uploadDuringAssembly(renderer:T.WebGLRenderer,leases:T.Texture[]|undefined){
  upload=map=>{
    if(!leases?.includes(map)&&!renderer.getContext().isContextLost())renderer.initTexture(map)
  }
  return ()=>{upload=undefined}
}
const refined=new Set<()=>void>()
export function onDetailReady(update:()=>void){
  refined.add(update)
  return ()=>{refined.delete(update)}
}
export function startCoastOverview(){
  startOverview(requiredAsset,(file,source)=>images.set(file+'@0',new WeakRef(source)),()=>{
    for(const update of refined)update()
  },()=>!pending?Promise.resolve():new Promise<void>(resolve=>{
    const off=onSceneryReady(()=>{off();resolve()})
  }),map=>upload?.(map))
}
export function sceneryTexture(file:string,smallScreenLimit?:number) {
  const map=new T.Texture()
  map.colorSpace=T.SRGBColorSpace
  map.anisotropy=8
  if(typeof document==='undefined')return map
  if(useOverview(file,map))return map
  const limit=smallScreenLimit&&matchMedia('(pointer: coarse), (max-width: 900px)').matches?smallScreenLimit:0
  const key=file+'@'+limit,cached=images.get(key)?.deref()
  if(cached){
    map.source=cached
    const waiting=awaitingImage.get(cached)
    if(waiting)waiting.push(map)
    else map.needsUpdate=true
    return map
  }
  const source=map.source,waiting=[map]
  images.set(key,new WeakRef(source));awaitingImage.set(source,waiting)
  void imageAsset(file,image=>{
    source.data=image
    if(limit&&Math.max(image.width,image.height)>limit){
      const scale=limit/Math.max(image.width,image.height),canvas=document.createElement('canvas')
      canvas.width=Math.round(image.width*scale);canvas.height=Math.round(image.height*scale)
      const ctx=canvas.getContext('2d')
      if(ctx){ctx.drawImage(image,0,0,canvas.width,canvas.height);source.data=canvas}
    }
    for(const texture of waiting){texture.needsUpdate=true;upload?.(texture)}
    awaitingImage.delete(source)
  })
  return map
}

export type Finish='limestone'|'cobbles'|'slate'|'walnut'|'paint'|'plaster'|'terracotta'

/** Maps share a physical UV scale. AO and roughness use R/G of the same linear texture. */
export function pbr(finish:Finish,tile?:[number,number]){
  const load=(channel:'color'|'normal'|'orm')=>{
    const map=sceneryTexture(`pbr-${finish}-${channel}.webp`,512)
    map.name=`${finish}.${channel}`
    map.colorSpace=channel==='color'?T.SRGBColorSpace:T.NoColorSpace
    map.wrapS=map.wrapT=T.RepeatWrapping
    return map
  }
  const orm=load('orm')
  const material=new T.MeshStandardMaterial({map:load('color'),normalMap:load('normal'),
    roughnessMap:orm,aoMap:orm,roughness:1,metalness:0})
  if(tile)material.userData.tile=tile
  return material
}
export function photographic(file:string,tile?:[number,number],roughness=.88) {
  const map=sceneryTexture(file+'.webp')
  const material=new T.MeshStandardMaterial({map,roughness})
  if(tile){
    map.wrapS=map.wrapT=T.MirroredRepeatWrapping
    material.userData.tile=tile
  }
  return material
}
/** Coordinates in a rectified surface image, top left at 0,0. */
export function patch(parent:T.Object3D,material:T.Material,w:number,h:number,
  left:number,top:number,right:number,bottom:number,z:number){
  const geo=new T.PlaneGeometry((right-left)*w,(bottom-top)*h)
  const uv=geo.getAttribute('uv')
  for(let i=0;i<uv.count;i++)uv.setXY(i,left+(right-left)*uv.getX(i),1-bottom+(bottom-top)*uv.getY(i))
  const mesh=new T.Mesh(geo,material)
  mesh.position.set(((left+right)/2-.5)*w,(1-(top+bottom)/2)*h,z)
  parent.add(mesh)
  return mesh
}
