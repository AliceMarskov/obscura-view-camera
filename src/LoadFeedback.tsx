import {useSyncExternalStore} from 'react'
import {Aperture} from 'lucide-react'
import {loadState,retryMissing,watchLoading,type LoadState} from './load-status'
import './load-feedback.css'

export const useLoadState=()=>useSyncExternalStore(watchLoading,loadState)
export function OpeningView({state,name}:{state:LoadState;name:string}){
  const pending=state.expected>0&&state.prepared<state.expected
  return <div className="opening-progress">
    <Aperture size={34} strokeWidth={1.35}/>
    <strong>{name}</strong>
    {pending?<><progress aria-label="已完成的载入任务" max={state.expected} value={state.prepared}/>
      <small>载入场景　{state.prepared} / {state.expected}</small></>:
      <small>正在准备取景画面…</small>}
  </div>
}

export function PreviewLabel({state}:{state:LoadState}){
  if(!state.preview)return null
  if(state.missing.length)return <div className="preview-label retry-preview" role="alert">
    <span>部分细节未载入　{state.loaded} / {state.total}</span>
    <button onPointerDown={e=>e.stopPropagation()} onClick={retryMissing}>重试</button>
  </div>
  return <div className="preview-label" role="status" aria-live="polite">
    <strong>构图预览</strong>
    <span>正在载入细节　{state.loaded} / {state.total}</span>
  </div>
}

export function MissingAsset({state}:{state:LoadState}){
  if(!state.missing.length)return null
  const offline=document.documentElement.hasAttribute('data-standalone')
  return <div className="missing-asset" role="alert">
    <span>{offline?'离线素材读取失败，请检查文件是否完整。':'场景素材未能载入，已暂停输出。'}
      <small>{state.missing[0]}{state.missing.length>1?' 等 '+state.missing.length+' 项':''}</small>
      {document.documentElement.hasAttribute('data-compact')&&<small>轻量版需要 AVIF 解码。若重试无效，请使用原精度版。</small>}
    </span>
    <button onClick={retryMissing}>重试</button>
  </div>
}
