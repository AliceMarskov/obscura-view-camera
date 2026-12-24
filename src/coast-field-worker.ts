import {coastGrass,grassStock,makeRippleSamples,outsideYard,prepareToe,sandBuffers,yardRelief,withYardGround,type YardGround} from './scenes/coast-land.ts'
import {sandLayout,cookedTileMinimum} from './scenes/coast-sand-grid.ts'
import type {CoastFieldSource} from './coast-field-job'
import type {SandSurvey} from './scenes/coast-sand-bake.ts'
import {decodeCoastSurvey,readCoastSurvey} from './coast-survey'
import {frameCoastStation} from './scenes/coast-station.ts'
import {stationGeometryMaterials} from './scenes/coast-materials.ts'
import {packPieces,packStation} from './coast-station-buffers.ts'
import {readSandCache,type SandCacheKey} from './sand-cache.ts'

type Request={station:MessagePort}|{grass:MessagePort}|{stationGround?:MessagePort;grassGround?:MessagePort;meshGround:MessagePort;cache?:SandCacheKey}|
  {source:CoastFieldSource;ground:MessagePort;cache?:SandCacheKey}|{source:CoastFieldSource;stationGround?:MessagePort;cache?:SandCacheKey}
function receive<T>(port:MessagePort,more=false){
  return new Promise<T>((resolve,reject)=>{
    port.onmessage=({data})=>{if(!more)port.close();if(data)resolve(data);else reject()}
    port.onmessageerror=()=>{port.close();reject()}
  })
}
async function surveyFor(source:CoastFieldSource){
  if('survey' in source)return source.survey
  if('url' in source)return readCoastSurvey(source.url)
  const bytes='packed' in source?source.packed:await receive<ArrayBuffer>(source.download)
  return decodeCoastSurvey(new Response(bytes))
}
function tilePacket(){
  const tiles=new Map<number,ReturnType<typeof sandBuffers>>()
  const transfer:Transferable[]=[]
  const layout=sandLayout()
  function add(part:'all'|'near'|'middle'|'outside',survey?:SandSurvey){
    for(const [id,tile] of layout.entries()){
      const band=outsideYard(tile)?'outside':tile.count>=cookedTileMinimum?'near':'middle'
      if(part!=='all'&&part!==band)continue
      const arrays=sandBuffers(tile,survey?.get(id))
      tiles.set(id,arrays)
      for(const a of Object.values(arrays))transfer.push(a.buffer)
    }
  }
  return {add,tiles,transfer}
}
function sendNear({tiles,transfer}:ReturnType<typeof tilePacket>,source:CoastFieldSource,survey:SandSurvey|undefined,
  ripples:Uint8Array<ArrayBuffer>,yard?:ReturnType<typeof yardRelief>,toe?:Uint16Array<ArrayBuffer>,cached=false){
  transfer.push(ripples.buffer)
  // Survey channels are subarrays of one decoded buffer. Transfer it once.
  const loaded='survey' in source?undefined:survey
  const channel=loaded?.values().next().value?.channels[0]
  if(channel)transfer.push(channel.buffer as ArrayBuffer)
  const message={ripples,tiles,survey:loaded}
  if(!yard){self.postMessage(message,{transfer});return}
  const {bytes,soil}=yard
  if(toe)transfer.push(toe.buffer)
  self.postMessage({...message,bytes,soil,toe,cached},{transfer:[...transfer,bytes.buffer,soil.buffer]})
}
async function prepare(request:Request){
  if('grass' in request){
    const stock=grassStock(),ground=await receive<YardGround>(request.grass)
    const grass=withYardGround(ground,()=>coastGrass(stock))
    const {pieces,transfer}=packPieces(grass,stock)
    self.postMessage({grass:pieces},{transfer})
    return
  }
  if('station' in request){
    const stocks=stationGeometryMaterials(),fit=frameCoastStation(stocks)
    const ground=await receive<YardGround>(request.station)
    const packet=packStation(withYardGround(ground,fit),stocks)
    self.postMessage({station:packet.station},{transfer:packet.transfer})
    return
  }
  const surveyReady='source' in request?surveyFor(request.source).catch(()=>undefined):undefined
  const packet=tilePacket()
  if('ground' in request){
    packet.add('outside')
    const warm=request.cache?await receive<{ripples?:Uint8Array<ArrayBuffer>}>(request.ground,true):null
    const ripples=warm?.ripples??makeRippleSamples()
    const [ground,survey]=await Promise.all([receive<YardGround>(request.ground),surveyReady])
    withYardGround(ground,()=>packet.add('near',survey))
    sendNear(packet,request.source,survey,ripples)
    return
  }
  function sendGround(ground:YardGround){
    // Keep a copy in this worker for horizon tracing and the outer dunes.
    for(const port of [stationGround,meshGround,grassGround]){
      port?.postMessage(ground)
      port?.close()
    }
    self.postMessage({ground})
  }
  const stationGround=request.stationGround,meshGround='meshGround' in request?request.meshGround:null
  const grassGround='grassGround' in request?request.grassGround:null
  if(request.cache){
    const hit=await Promise.race([readSandCache(request.cache),
      new Promise<undefined>(resolve=>setTimeout(resolve,400))])
    meshGround?.postMessage({ripples:hit?.ripples},hit?[hit.ripples.buffer]:[])
    if(hit){
      const {heights,burial,size,bytes,soil}=hit.yard,ground={heights,burial,size}
      sendGround(ground)
      if('source' in request){
        const survey=await surveyReady
        withYardGround(ground,()=>packet.add('all',survey))
        sendNear(packet,request.source,survey,hit.ripples,hit.yard,hit.toe,true)
        return
      }
      withYardGround(ground,()=>packet.add('middle'))
      const {tiles,transfer}=packet
      self.postMessage({tiles,bytes,soil,toe:hit.toe,cached:true},{transfer:[...transfer,bytes.buffer,soil.buffer,hit.toe.buffer]})
      return
    }
  }
  const yard=yardRelief(sendGround)
  if('meshGround' in request){
    const {tiles,transfer}=packet,{bytes,soil}=yard
    withYardGround(yard,()=>packet.add('middle'))
    const toe=prepareToe(yard)
    self.postMessage({tiles,bytes,soil,toe},{transfer:[...transfer,bytes.buffer,soil.buffer,toe.buffer]})
  }else{
    const ripples=makeRippleSamples()
    const survey=await surveyReady
    withYardGround(yard,()=>packet.add('all',survey))
    sendNear(packet,request.source,survey,ripples,yard,request.cache?prepareToe(yard):undefined)
  }
}
self.onmessage=(event:MessageEvent<Request>)=>{
  self.onmessage=null
  void prepare(event.data).catch(()=>self.postMessage({failed:true}))
}
