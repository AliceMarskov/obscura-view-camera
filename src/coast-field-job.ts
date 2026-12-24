import type {installSandFields,YardGround} from './scenes/coast-land.ts'
import type {SandSurvey} from './scenes/coast-sand-bake.ts'
import {gunzipSync} from 'three/examples/jsm/libs/fflate.module.js'
import {decodeBase64} from './base64'
import type {GrassBuffers,StationBuffers} from './coast-station-buffers.ts'
import {desktopCache,type SandCacheKey} from './sand-cache'

type Fields=Parameters<typeof installSandFields>[0]&{survey?:SandSurvey;cached?:boolean}
export type CoastFieldSource={packed:ArrayBuffer}|{url:string}|{survey:SandSurvey}|{download:MessagePort}
type Geometry=Required<Pick<Fields,'tiles'>>
type Yard=Geometry&Pick<Fields['yard'],'bytes'|'soil'>&Pick<Fields,'toe'|'cached'>
type Near=Geometry&Pick<Fields,'ripples'|'survey'>
type Message={ground:YardGround}|{failed:true}|Yard|Near|(Yard&Near)
type Job={ground:Promise<YardGround|null>;done:Promise<Fields|null>;station?:Promise<StationBuffers|null>;
  grass?:Promise<GrassBuffers|null>;supply:(source:()=>CoastFieldSource)=>void}
declare global{interface Window{coastFieldJob?:Job}}

type Models={station:StationBuffers;grass:GrassBuffers}
function buildModel<K extends keyof Models>(kind:K,url:string,port:MessagePort,ground:Promise<YardGround|null>):Promise<Models[K]|null>{
  return new Promise(resolve=>{
    let worker:Worker|undefined
    const finish=(result:Models[K]|null)=>{worker?.terminate();worker=undefined;resolve(result)}
    try{
      worker=new Worker(url)
      worker.onerror=e=>{e.preventDefault();finish(null)}
      worker.onmessageerror=()=>finish(null)
      worker.onmessage=({data}:{data:Partial<Models>})=>finish(data[kind]??null)
      worker.postMessage({[kind]:port},[port])
      void ground.then(field=>{if(!field)finish(null)})
    }catch{port.close();finish(null)}
  })
}

// Don't let the browser discover the 3D survey only after fetching and
// parsing the worker script. The port passes the compressed bytes once.
function startDownload(input:CoastFieldSource,transfer:Transferable[]):CoastFieldSource{
  if('packed' in input)transfer.push(input.packed)
  if(!('url' in input)||!input.url.startsWith('http'))return input
  const {port1,port2}=new MessageChannel()
  transfer.push(port2)
  void fetch(input.url,{priority:'high'}).then(r=>r.ok?r.arrayBuffer():null).catch(()=>null).then(bytes=>{
    port1.postMessage(bytes,bytes?[bytes]:[])
    port1.close()
  })
  return {download:port2}
}
function createJob(withStation:boolean):Job{
  const cache:SandCacheKey|undefined=withStation?desktopCache():undefined
  const workerPath='./assets/coast-field-worker.js'+(document.documentElement.dataset.sandRevision?'?v='+document.documentElement.dataset.sandRevision:'')
  let sendGround!:(ground:YardGround|null)=>void,sendFields!:(fields:Fields|null)=>void
  const ground=new Promise<YardGround|null>(resolve=>{sendGround=resolve})
  const done=new Promise<Fields|null>(resolve=>{sendFields=resolve})
  let url:string|undefined,worker:Worker|undefined,received:YardGround|undefined,supplied=false
  let mesh:Worker|undefined,outer:Yard|undefined,inner:Near|undefined
  function finish(fields:Fields|null){
    mesh?.terminate()
    mesh=undefined
    worker?.terminate()
    worker=undefined
    if(url)URL.revokeObjectURL(url)
    sendGround(null)
    sendFields(fields)
  }
  try{
    const embedded=document.getElementById('coast-field-worker')
    if(embedded){
      const script=new Uint8Array(gunzipSync(decodeBase64(embedded.textContent!)))
      url=URL.createObjectURL(new Blob([script],{type:'text/javascript'}))
    }
    const script=url??workerPath
    worker=new Worker(script)
    const accept=({data}:{data:Message})=>{
      if('ground' in data){received=data.ground;sendGround(received);return}
      if('failed' in data){finish(null);return}
      if('bytes' in data)outer=data
      if('ripples' in data)inner=data
      if(!received||!outer||!inner)return
      if(outer.tiles!==inner.tiles)for(const [id,tile] of inner.tiles)outer.tiles.set(id,tile)
      finish({yard:{...received,bytes:outer.bytes,soil:outer.soil},toe:outer.toe,ripples:inner.ripples,tiles:outer.tiles,survey:inner.survey,cached:outer.cached})
    }
    worker.onmessage=accept
    worker.onerror=e=>{e.preventDefault();finish(null)}
    worker.onmessageerror=()=>finish(null)
    // Split the expensive near tiles from the height/visibility work on
    // multicore devices. Keep the small-device path and exact same fallback.
    if(navigator.hardwareConcurrency>=6&&typeof MessageChannel!=='undefined'){
      try{mesh=new Worker(script)}catch{/* Worker quota: keep a single terrain worker. */}
      if(mesh){
        mesh.onmessage=accept;mesh.onerror=worker.onerror;mesh.onmessageerror=worker.onmessageerror
      }
    }
  }catch{finish(null)}
  const channel=worker&&withStation&&typeof MessageChannel!=='undefined'?new MessageChannel():undefined
  const station=channel?buildModel('station',url??workerPath,channel.port1,ground):undefined
  const bank=channel&&mesh&&navigator.hardwareConcurrency>=8&&matchMedia('(pointer:fine) and (min-width:901px)').matches?new MessageChannel():undefined
  const grass=bank?buildModel('grass',url??workerPath,bank.port1,ground):undefined
  return {ground,done,station,grass,supply(source){
    if(supplied||!worker)return
    supplied=true
    try{
      const transfer:Transferable[]=[]
      const input=startDownload(source(),transfer)
      const stationGround=channel?.port2
      if(mesh){
        const {port1,port2}=new MessageChannel()
        mesh.postMessage({source:input,ground:port1,cache},[...transfer,port1])
        const ports=[port2]
        if(stationGround)ports.push(stationGround)
        if(bank)ports.push(bank.port2)
        worker.postMessage({stationGround,grassGround:bank?.port2,meshGround:port2,cache},ports)
      }else{
        if(stationGround)transfer.push(stationGround)
        worker.postMessage({source:input,stationGround,cache},transfer)
      }
    }catch{finish(null)}
  }}
}

export function startCoastFields(withStation=false){return window.coastFieldJob??=createJob(withStation)}
