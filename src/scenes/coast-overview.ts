import {Source,type Texture} from 'three'
import {recoverAsset,reportDetail} from '../load-status.ts'
import {releasePendingSand} from '../sand-cache.ts'

type Level={asset:string;width:number;height:number;scale:number}
declare const __COAST_OVERVIEW__:Record<string,Level>|null
const levels=typeof __COAST_OVERVIEW__==='undefined'?null:__COAST_OVERVIEW__
type Slot={file:string;level:Level;source:Source;maps:Texture[];original?:HTMLImageElement}
type Stream={slots:Map<string,Slot>;stop:AbortController}
let stream:Stream|undefined

export function readImage(url:string,retry=false,signal?:AbortSignal){
  return new Promise<HTMLImageElement>((resolve,reject)=>{
    const image=new Image()
    function finish(){
      image.onload=image.onerror=null
      signal?.removeEventListener('abort',abort)
    }
    function abort(){finish();image.removeAttribute('src');reject(signal!.reason)}
    if(signal?.aborted){abort();return}
    signal?.addEventListener('abort',abort,{once:true})
    image.crossOrigin='anonymous'
    image.onload=()=>{finish();resolve(image)}
    image.onerror=()=>{finish();reject(new Error('Image unavailable'))}
    if(retry&&!/^(blob|data):/.test(url)){
      const fresh=new URL(url,document.baseURI)
      fresh.searchParams.set('retry',String(Date.now()))
      url=fresh.href
    }
    image.src=url
  })
}

async function original(slot:Slot,signal:AbortSignal,retry:boolean){
  const image=await readImage('./scenery/'+slot.file,retry,signal)
  const {width,height}=slot.level
  if(image.naturalWidth!==width||image.naturalHeight!==height)throw Error('Unexpected texture dimensions')
  return image
}

export function useOverview(file:string,map:Texture){
  const slot=stream?.slots.get(file)
  if(!slot)return false
  slot.maps.push(map)
  map.source=slot.source
  if(slot.source.data)map.needsUpdate=true
  return true
}

export function stopOverview(){
  releasePendingSand()
  if(!stream)return
  stream.stop.abort()
  stream=undefined
  reportDetail(0,0)
}

// The same geometry, depth, sun chart and optics are used at both levels.
// Stage full images separately; one synchronous switch invalidates the whole
// exposure. Never blend pupil samples obtained with two texture sets.
export function startOverview(
  initial:(file:string,load:(retry:boolean)=>Promise<void>)=>Promise<void>,
  install:(file:string,source:Source)=>void,
  invalidate:()=>void,
  waitForBase:()=>Promise<void>,
  warm:(map:Texture)=>void,
){
  if(!levels||typeof document==='undefined'||document.documentElement.hasAttribute('data-standalone'))return
  stopOverview()
  const slots=new Map<string,Slot>()
  const stop=new AbortController(),{signal}=stop
  stream={slots,stop}
  for(const [file,level] of Object.entries(levels))slots.set(file,{file,level,source:new Source(null),maps:[]})
  let loaded=0
  reportDetail(loaded,slots.size)
  const coarse=Array.from(slots.values(),slot=>initial(slot.file,async retry=>{
    const {asset,width,height,scale}=slot.level
    let image:HTMLImageElement
    try{
      image=await readImage('./overview/'+asset,false,signal)
      if(image.naturalWidth!==width/scale||image.naturalHeight!==height/scale)throw Error('Invalid overview')
    }catch{
      if(signal.aborted)return
      // The optional overview must not prevent a full-resolution startup.
      image=slot.original=await original(slot,signal,retry)
    }
    slot.source.data=image
    for(const map of slot.maps)map.needsUpdate=true
  }))
  async function refine(){
    await Promise.all(coarse)
    // All of the base images, including the 1 MB shadow chart, have to
    // finish first. Eight eager requests can starve the terrain on 4G.
    await waitForBase()
    if(signal.aborted)return
    await Promise.all(Array.from(slots.values(),async slot=>{
      slot.original??=await recoverAsset(slot.file,retry=>original(slot,signal,retry),signal)
      if(!signal.aborted&&++loaded<slots.size)reportDetail(loaded,slots.size)
    }))
    if(signal.aborted)return
    for(const slot of slots.values()){
      // WebGL2 storage has an immutable size. Release all old bindings
      // before changing Source, including maps shared by both viewports.
      const source=new Source(slot.original!)
      for(const map of slot.maps){
        map.dispose()
        map.source=source
        map.needsUpdate=true
        warm(map)
      }
      install(slot.file,source)
    }
    stream=undefined
    invalidate()
    reportDetail(slots.size,slots.size)
  }
  void refine().catch(error=>{if(!signal.aborted)throw error})
}
