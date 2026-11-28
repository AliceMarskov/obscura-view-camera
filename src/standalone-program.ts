import {gunzipSync} from 'three/examples/jsm/libs/fflate.module.js'
import {startCoastFields} from './coast-field-job'
import {decodeBase64} from './base64'
import {embeddedAssetURL,prepareEmbeddedOffice} from './embedded-asset'

// Keep the single-file edition self-contained, including on file:// origins.
const packed=document.getElementById('workbench-program')!
const initial=new URLSearchParams(location.hash.slice(1)).get('scene')??document.documentElement.dataset.startScene
if(initial==='coast-station'||!['lamp-workshop','weighbridge'].includes(initial??'')){
  const job=startCoastFields(true)
  document.addEventListener('ready-coast-terrain',()=>{
    const terrain=document.getElementById('asset-coast-terrain.bin') as HTMLScriptElement|null
    if(terrain)job.supply(()=>{
      const packed=decodeBase64(terrain.textContent!)
      embeddedAssetURL(terrain,packed)
      return {packed:packed.buffer}
    })
  },{once:true})
}else if(initial==='weighbridge'){
  document.addEventListener('ready-weighbridge',prepareEmbeddedOffice,{once:true})
}
const bytes=decodeBase64(packed.textContent!)
packed.remove()
async function start(){
  const source=typeof DecompressionStream==='undefined'?new TextDecoder().decode(gunzipSync(bytes)):
    await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).text()
  const script=document.createElement('script')
  script.textContent=source
  document.body.append(script);script.remove()
}
void start()
