import {installSandFields,makeRippleSamples,sandBuffers,yardRelief,withYardGround,type YardGround} from './scenes/coast-land.ts'
import {sandLayout} from './scenes/coast-sand-grid.ts'
import type {CoastFieldSource} from './coast-field-job'
import {decodeCoastSurvey,readCoastSurvey} from './coast-survey'
import {frameCoastStation} from './scenes/coast-station.ts'
import {stationGeometryMaterials} from './scenes/coast-materials.ts'
import {packStation} from './coast-station-buffers.ts'

// The single-file edition transfers compressed bytes in the first message.
// A hosted visit can start fetching while the yard is generated. Send ground
// heights early so the main thread can already place the station and grass.
async function prepare(source:CoastFieldSource&{stationGround?:MessagePort}){
  // Give the browser the packed bytes before working on tracks and ripples.
  // Both hosted and single-file editions keep the same procedural fallback.
  const pending='packed' in source?decodeCoastSurvey(new Response(source.packed)):
    'url' in source?readCoastSurvey(source.url):Promise.resolve(source.survey)
  const surveyReady=pending.catch(()=>undefined)
  const yard=yardRelief(ground=>{
    // The building need not wait for a busy UI thread to relay the survey.
    source.stationGround?.postMessage(ground)
    source.stationGround?.close()
    self.postMessage({ground})
  })
  const ripples=makeRippleSamples()
  installSandFields({yard,ripples})
  const tiles=new Map<number,ReturnType<typeof sandBuffers>>()
  const layout=sandLayout()
  const survey=await surveyReady
  for(const [id,tile] of layout.entries())tiles.set(id,sandBuffers(tile,survey?.get(id)))
  const {bytes,soil}=yard
  const transfer:Transferable[]=[bytes.buffer,soil.buffer,ripples.buffer]
  for(const arrays of tiles.values())for(const a of Object.values(arrays))transfer.push(a.buffer)
  // unpackSandSurvey makes all channels subarrays of one decoded buffer.
  // Give that buffer back once for later visits. A warm visit already owns it.
  const loaded='survey' in source?undefined:survey
  const channel=loaded?.values().next().value?.channels[0]
  if(channel)transfer.push(channel.buffer as ArrayBuffer)
  self.postMessage({bytes,soil,ripples,tiles,survey:loaded},{transfer})
}
self.onmessage=(event:MessageEvent<CoastFieldSource|{station:MessagePort}>)=>{
  self.onmessage=null
  if('station' in event.data){
    const port=event.data.station
    const stocks=stationGeometryMaterials(),fit=frameCoastStation(stocks)
    port.onmessageerror=()=>{port.close();self.postMessage({failed:true})}
    port.onmessage=({data}:MessageEvent<YardGround>)=>{
      port.close()
      const packet=packStation(withYardGround(data,fit),stocks)
      self.postMessage({station:packet.station},{transfer:packet.transfer})
    }
  }else void prepare(event.data).catch(()=>self.postMessage({failed:true}))
}
