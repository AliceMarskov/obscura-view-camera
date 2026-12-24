// One replaceable, origin-local cache entry for *computed* coast fields.
// Both hosted cameras share it. No models, images, poses, or photographs.
import type {installSandFields} from './scenes/coast-land.ts'

type Input=Parameters<typeof installSandFields>[0]
export type SandCacheKey={name:string;url:string;revision:string}
export const budget=14_000_000
const lifetime=30*86400_000
const side=1280,area=side*side,tip=512*224*4,grain=768*768*4
const rawSize=area*12+tip*2+grain

export function desktopCache():SandCacheKey|undefined{
  if(typeof document==='undefined'||!isSecureContext||!('caches' in globalThis)||
    typeof CompressionStream==='undefined'||typeof DecompressionStream==='undefined')return
  const {standalone,sandRevision}=document.documentElement.dataset
  if(standalone!==undefined||!sandRevision||!/^https?:$/.test(location.protocol)||
    !matchMedia('(min-width:901px) and (pointer:fine)').matches||
    /Android|iPhone|iPad|Mobile/.test(navigator.userAgent))return
  const base=new URL('.',document.baseURI)
  return {name:'obscura-sand:'+base.pathname,url:new URL('scenery/generated-sand',base).href,revision:sandRevision}
}

function valid(entry:Response,key:SandCacheKey){
  const stored=Number(entry.headers.get('x-stored')),bytes=Number(entry.headers.get('x-bytes'))
  return entry.headers.get('x-revision')===key.revision&&stored>0&&stored<=Date.now()&&
    Date.now()-stored<lifetime&&bytes>0&&bytes<=budget
}

// Check lengths before allocating any field. A stale or corrupt cache is
// disposable; the authoritative algorithm can run with no browser storage.
export async function encodeSand({yard,ripples,toe}:Input){
  if(!toe||yard.size!==side||yard.heights.length!==area||yard.burial.length!==area||
    yard.bytes.length!==area*4||yard.soil.length!==area*2||toe.length!==tip||ripples.length!==grain)return
  const raw=new Blob([yard.heights,yard.burial,yard.bytes,yard.soil,toe,ripples])
  if(raw.size!==rawSize)return
  const compressed=await new Response(raw.stream().pipeThrough(new CompressionStream('gzip'))).blob()
  return compressed.size<=budget?compressed:undefined
}

export async function decodeSand(input:Blob){
  if(input.size>budget||input.size===0)return
  const reader=input.stream().pipeThrough(new DecompressionStream('gzip')).getReader()
  const bytes=new Uint8Array(rawSize)
  let length=0
  for(;;){
    const chunk=await reader.read()
    if(chunk.done)break
    if(length+chunk.value.length>rawSize){await reader.cancel();return}
    bytes.set(chunk.value,length)
    length+=chunk.value.length
  }
  if(length!==rawSize)return
  let offset=0
  // Each channel has a separate transferable backing buffer.
  function take(size:number){
    const start=offset
    offset+=size
    return bytes.buffer.slice(start,offset)
  }
  const yard={size:side,heights:new Float32Array(take(area*4)),burial:new Int16Array(take(area*2)),
    bytes:new Uint8Array(take(area*4)),soil:new Uint8Array(take(area*2))}
  return {yard,toe:new Uint16Array(take(tip*2)),ripples:new Uint8Array(take(grain))}
}

export async function readSandCache(key:SandCacheKey){
  try{
    const entry=await caches.match(key.url,{cacheName:key.name})
    if(!entry||!valid(entry,key))return
    const blob=await entry.blob()
    if(blob.size!==Number(entry.headers.get('x-bytes')))return
    return await decodeSand(blob)
  }catch{/* A privacy setting, failed checksum, or eviction is a normal miss. */}
}

let generation=0
const changed='obscura:sand-storage'
export async function cacheSize(key:SandCacheKey){
  try{
    const entry=await caches.match(key.url,{cacheName:key.name})
    return entry?Number(entry.headers.get('x-bytes'))||0:0
  }catch{return 0}
}

export function watchCache(listener:()=>void){
  window.addEventListener(changed,listener)
  return ()=>window.removeEventListener(changed,listener)
}

export async function clearSandCache(key:SandCacheKey){
  generation++
  await caches.delete(key.name)
  window.dispatchEvent(new Event(changed))
}

async function storeSand(key:SandCacheKey,fields:Input,request:number){
  try{
    if(generation!==request)return
    const estimate=await navigator.storage?.estimate()
    if(estimate?.quota!==undefined&&estimate.quota-(estimate.usage??0)<budget*2)return
    const data=await encodeSand(fields)
    if(!data||generation!==request)return
    const cache=await caches.open(key.name)
    if(generation!==request)return
    await cache.put(key.url,new Response(data,{headers:{'x-revision':key.revision,
      'x-stored':String(Date.now()),'x-bytes':String(data.size)}}))
    if(generation!==request){await caches.delete(key.name);return}
    window.dispatchEvent(new Event(changed))
  }catch{/* Storage is strictly optional. Do not block the glass or retry in a loop. */}
}

let cancelPending:(()=>void)|undefined
export function releasePendingSand(){
  cancelPending?.()
  cancelPending=undefined
}

export function saveAfterExposure(canvas:HTMLCanvasElement,key:SandCacheKey,{yard,toe,ripples}:Input){
  releasePendingSand()
  if(!toe||generation!==0)return
  const request=generation
  // Avoid retaining the vertex arrays while a slow connection finishes.
  const observer=new MutationObserver(()=>{
    if(canvas.dataset.converged!=='true'||canvas.dataset.detail!=='full')return
    observer.disconnect()
    cancelPending=undefined
    const save=()=>void storeSand(key,{yard,toe,ripples},request)
    if(typeof requestIdleCallback==='function')requestIdleCallback(save,{timeout:2500})
    else window.setTimeout(save,100)
  })
  observer.observe(canvas,{attributes:true,attributeFilter:['data-converged']})
  cancelPending=()=>observer.disconnect()
}
