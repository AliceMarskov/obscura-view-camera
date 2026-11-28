import type {installSandFields,YardGround} from './scenes/coast-land.ts'
import type {SandSurvey} from './scenes/coast-sand-bake.ts'
import {gunzipSync} from 'three/examples/jsm/libs/fflate.module.js'
import {decodeBase64} from './base64'
import type {StationBuffers} from './coast-station-buffers.ts'

type Fields=Parameters<typeof installSandFields>[0]&{survey?:SandSurvey}
export type CoastFieldSource={packed:ArrayBuffer}|{url:string}|{survey:SandSurvey}
type Message={ground:YardGround}|{failed:true}|Pick<Fields,'ripples'|'tiles'|'survey'>&Pick<Fields['yard'],'bytes'|'soil'>
type Job={ground:Promise<YardGround|null>;done:Promise<Fields|null>;station?:Promise<StationBuffers|null>;supply:(source:()=>CoastFieldSource)=>void}
declare global{interface Window{coastFieldJob?:Job}}

function buildStation(url:string,port:MessagePort,ground:Promise<YardGround|null>):Promise<StationBuffers|null>{
  return new Promise(resolve=>{
    let worker:Worker|undefined
    const finish=(result:StationBuffers|null)=>{worker?.terminate();worker=undefined;resolve(result)}
    try{
      worker=new Worker(url)
      worker.onerror=e=>{e.preventDefault();finish(null)}
      worker.onmessageerror=()=>finish(null)
      worker.onmessage=({data}:{data:{station:StationBuffers}})=>finish(data.station??null)
      worker.postMessage({station:port},[port])
      void ground.then(field=>{if(!field)finish(null)})
    }catch{port.close();finish(null)}
  })
}

function createJob(withStation:boolean):Job{
  let sendGround!:(ground:YardGround|null)=>void,sendFields!:(fields:Fields|null)=>void
  const ground=new Promise<YardGround|null>(resolve=>{sendGround=resolve})
  const done=new Promise<Fields|null>(resolve=>{sendFields=resolve})
  let url:string|undefined,worker:Worker|undefined,received:YardGround|undefined,supplied=false
  function finish(fields:Fields|null){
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
    worker=new Worker(url??'./assets/coast-field-worker.js')
    worker.onmessage=({data}:{data:Message})=>{
      if('ground' in data){received=data.ground;sendGround(received);return}
      if('failed' in data||!received){finish(null);return}
      finish({yard:{...received,bytes:data.bytes,soil:data.soil},ripples:data.ripples,tiles:data.tiles,survey:data.survey})
    }
    worker.onerror=e=>{e.preventDefault();finish(null)}
    worker.onmessageerror=()=>finish(null)
  }catch{finish(null)}
  const channel=worker&&withStation&&typeof MessageChannel!=='undefined'?new MessageChannel():undefined
  const station=channel?buildStation(url??'./assets/coast-field-worker.js',channel.port1,ground):undefined
  return {ground,done,station,supply(source){
    if(supplied||!worker)return
    supplied=true
    try{
      const input=source()
      const transfer:Transferable[]='packed' in input?[input.packed]:[]
      if(channel)transfer.push(channel.port2)
      worker.postMessage(channel?{...input,stationGround:channel.port2}:input,transfer)
    }catch{finish(null)}
  }}
}

export function startCoastFields(withStation=false){return window.coastFieldJob??=createJob(withStation)}
