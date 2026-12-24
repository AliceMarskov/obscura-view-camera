import {useEffect,useRef,useState} from 'react'
import type {SceneId} from './scenes'
import {budget,cacheSize,clearSandCache,desktopCache,watchCache} from './sand-cache'
import './edition-menu.css'
import {compactEdition,downloadPage} from './ManualEdition'

function SandStorage(){
  const [key]=useState(desktopCache),[size,setSize]=useState<number>()
  const [error,setError]=useState(false),[clearing,setClearing]=useState(false)
  useEffect(()=>{
    if(!key)return
    let active=true
    const check=()=>void cacheSize(key).then(bytes=>{if(active)setSize(bytes)})
    check()
    const stop=watchCache(check)
    return ()=>{active=false;stop()}
  },[key])
  if(!key)return null
  async function remove(){
    if(!key)return
    setClearing(true)
    try{await clearSandCache(key);setSize(0);setError(false)}
    catch{setError(true)}
    finally{setClearing(false)}
  }
  return <span className="sand-storage">
    <span aria-live="polite">沙地缓存　{error?'清除失败':size===undefined?'…':(size/1e6).toFixed(1)+' / '+budget/1e6+' MB'}</span>
    <button type="button" aria-label="清除沙地缓存" disabled={!size||clearing} onClick={remove}>清除</button>
  </span>
}

// The host identifies the installed companion. A standalone file has no local peer.
export function EditionMenu({scene}:{scene:SceneId}){
  const {edition,version,companion,standalone}=document.documentElement.dataset
  const study=edition==='shift-study'
  const [open,setOpen]=useState(false)
  const toggle=useRef<HTMLButtonElement>(null)
  const view='大画幅取景台',shift='中画幅移轴对照台'
  const peer=companion+(study&&standalone===undefined?'?':'#')+'scene='+scene
  useEffect(()=>{
    if(!open)return
    function outside(e:Event){
      if(!toggle.current?.parentElement?.contains(e.target as Node))setOpen(false)
    }
    function escape(e:KeyboardEvent){
      if(e.key==='Escape'){setOpen(false);toggle.current?.focus()}
    }
    document.addEventListener('pointerdown',outside)
    document.addEventListener('focusin',outside)
    document.addEventListener('keydown',escape)
    return ()=>{
      document.removeEventListener('pointerdown',outside)
      document.removeEventListener('focusin',outside)
      document.removeEventListener('keydown',escape)
    }
  },[open])
  return <>
    <button type="button" className="edition-toggle" ref={toggle} aria-label="应用与版本"
      aria-expanded={open} onClick={()=>setOpen(v=>!v)}/>
    {open&&<span className="edition-nav">
      <span><strong>{study?shift:view}</strong>　v{version}</span>
      <span>{study?'Shift Lab · 公开测试':'Obscura View Camera'}　·　手机版试用</span>
      <span>{compactEdition()?'轻量版 · 部分贴图有损压缩':'原精度版'}</span>
      {companion&&<a href={peer}>切换到{study?view:shift}　→</a>}
      <SandStorage/>
      <a href={downloadPage()} target="_blank" rel="noreferrer">原精度版与轻量版下载 ↗</a>
      <a href="https://github.com/AliceMarskov/obscura-view-camera#readme" target="_blank" rel="noreferrer">中英文说明 · GitHub ↗</a>
    </span>}
  </>
}
