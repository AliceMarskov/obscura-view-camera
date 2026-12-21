import {useEffect,useRef,useState} from 'react'
import type {SceneId} from './scenes'
import './edition-menu.css'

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
      {companion&&<a href={peer}>切换到{study?view:shift}　→</a>}
      <a href="https://github.com/AliceMarskov/obscura-view-camera#readme" target="_blank" rel="noreferrer">中英文说明与下载 · GitHub ↗</a>
    </span>}
  </>
}
