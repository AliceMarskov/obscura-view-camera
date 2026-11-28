import {gunzipSync} from 'three/examples/jsm/libs/fflate.module.js'
import {decodeBase64} from './base64.ts'

// Keep a local fallback URL if a worker fails after taking ownership of the
// terrain buffer. Both loaders share this Blob and release the base64 text.
export function embeddedAssetURL(member:HTMLScriptElement,decoded?:Uint8Array<ArrayBuffer>){
  if(member.dataset.objectUrl)return member.dataset.objectUrl
  const text=member.textContent
  if(!text)throw new Error('离线素材为空 '+member.id)
  const packed=decoded??decodeBase64(text)
  const bytes=member.dataset.packed==='gzip'?new Uint8Array(gunzipSync(packed)):packed
  const url=URL.createObjectURL(new Blob([bytes],{type:member.type}))
  member.dataset.objectUrl=url
  member.textContent=''
  return url
}

// The two inline bundles share the member element. Release the expanded
// buffer as soon as the scene takes it; its packed Blob is reusable later.
type OfficeMember=HTMLScriptElement & {expandedOffice?:Promise<ArrayBuffer|undefined>}
export function prepareEmbeddedOffice(){
  const member=document.getElementById('weighbridge-model') as OfficeMember|null
  if(!member||typeof DecompressionStream!=='function')return
  member.expandedOffice=(async()=>{
    const response=await fetch(embeddedAssetURL(member))
    if(!response.body)return undefined
    return new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
  })().catch(()=>undefined)
}

export function takeEmbeddedOffice(){
  const member=document.getElementById('weighbridge-model') as OfficeMember|null
  const pending=member?.expandedOffice
  if(member)delete member.expandedOffice
  return pending
}
