import {useState} from 'react'
import {Dial,type DialProps} from './Dial'
import {extensionLimits,lensFor} from './equipment'
import type {Rig} from './optics'
import {filmToScreen,type FilmWindow} from './focus-feedback'
import {circleLimit,focusSetting,preset,solvePair,steps,type Reading,type Step,type Adjustment,type Pair,type FocusAxis} from './lesson-focus'
import './focus-lesson.css'

export function LessonMarks({readings,crop,upright}:{readings:Reading[];crop:FilmWindow;upright:boolean}){
  return <div className="lesson-marks" aria-hidden="true">{readings.map((r,i)=>{
    if(!r.visible||!r.film)return null
    const p=filmToScreen(crop,r.film,upright)
    if(p.x<0||p.x>1||p.y<0||p.y>1)return null
    return <span key={i} style={{left:p.x*100+'%',top:p.y*100+'%'}} data-key={'ABC'[i]} data-state={r.state}><b>{'ABC'[i]}</b></span>
  })}</div>
}
export function LessonReadings({readings,inspect}:{readings:Reading[];inspect:(i:number)=>void}){
  return <div className="lesson-readings" aria-label="片上弥散圈直径">{readings.map((v,i)=>
    <button key={i} disabled={!v.visible} onClick={()=>inspect(i)} data-state={v.state}
      title={'放大检查'+v.label+'。全开弥散圈不超过 0.005 mm 标为合焦，当前光圈不超过 '+circleLimit.toFixed(2)+' mm 标为景深内。'}>
      <span>{'ABC'[i]}　{v.label}</span>
      <strong>{v.state}</strong>
      <small>{v.visible?v.diameter.toFixed(3)+' mm':'—'}</small>
    </button>)}</div>
}
type Props={
  rig:Rig;step:Step;targets:Pair;readings:Reading[];axis:FocusAxis
  edit:(k:Adjustment,v:number)=>void;go:(s:Step)=>void
  picking:number|null;pick:(i:number|null)=>void;problem:string
  keep:()=>void
}
export function LessonControls({rig:r,step,readings:pts,targets,edit,go,picking,pick,problem,keep,axis}:Props){
  const swing=axis==='swing',motion=swing?'摆动':'俯仰',angle=r.front[axis]
  const [which,choose]=useState<Adjustment>(step===1?'extension':step===4?'aperture':axis)
  const [lo,hi]=extensionLimits(r.focal),stops=lensFor(r).apertures
  const params:Record<Adjustment,DialProps>={
    extension:{name:'皮腔长度',en:'FOCUS',unit:'mm',lo,hi,value:r.extension,step:.01,resetValue:preset(step,axis).extension,change:v=>edit('extension',v)},
    tilt:{name:'前组俯仰',en:'TILT',unit:'°',lo:-18,hi:18,value:r.front.tilt,step:.01,resetValue:0,change:v=>edit('tilt',v)},
    swing:{name:'前组摆动',en:'SWING',unit:'°',lo:-18,hi:18,value:r.front.swing,step:.01,resetValue:0,change:v=>edit('swing',v)},
    aperture:{name:'光圈',en:'IRIS',unit:'f/',lo:stops[0],hi:stops.at(-1)!,steps:stops,value:r.aperture,resetValue:stops[0],change:v=>edit('aperture',v)}
  }
  const eA=focusSetting(r,targets[0].point,axis),eB=focusSetting(r,targets[1].point,axis)
  const {goal,hint}=solvePair(r,targets,axis)
  const aligned=goal&&Math.abs(goal.angle-angle)<.006
  const both=pts[0].sharp&&pts[1].sharp
  function demo(k:Adjustment,v:number|null){
    if(v===null)return
    edit(k,v);choose(k)
  }
  function guide(){
    if(both)return eA!==eB?'A、B 都已合焦。两次读数虽有细微差别，弥散圈已经小于合焦容差。':'A、B 都已合焦。试着微调皮腔，看看哪处先失焦。'
    if(!goal)return hint
    if(!aligned){
      if(goal.hingeY===null)return '两点到机背的距离相同，让前后组平行。'
      const delta=goal.angle-angle
      return '把'+motion+'角往'+(delta>0?'正':'负')+'方向调，让 H 落在 AB 延长线上。'+(Math.abs(delta)<.5?
        '切到精调，还差 '+Math.abs(delta).toFixed(2)+'°。':'看看两次对焦的皮腔读数有没有更接近。')
    }
    if(goal.extension===r.extension)return '已到最接近的刻度。试着分别对焦两点，或改选间隔更大的两处细节。'
    const action=goal.extension>r.extension?'伸长':'缩短'
    return '角度合适了。现在'+action+'皮腔，'+(goal.hingeY===null?'让焦面平移到 A、B。':'观察绿线怎样绕 H 转动。再对焦 A，检查 B 是否也已合焦。')
  }
  const path=guide()
  const copy=step===1?[
    '只动皮腔，能让两处同时清楚吗？',
    swing?'黄铜滚花和瓷口看起来差不多高，沿机身方向却相差约 36 mm。点「同时看 A、B」，来回对焦，记下两次读数。':
    '沿机身方向，A 比 B 近约 56 cm。先看游砣的边缘，再缩短皮腔，看磅单上的字迹。试试「同时看 A、B」。']:
    step===2?['把镜头平面与感光面延长',
      angle===0?'现在前后组平行。把前组'+motion+' 8°，看金线和蓝线会在哪里相交。':
      pts[0].sharp?'A 已经合焦。沿'+motion+'轴看，三面的交线缩成了一个点 S。试着在作图里连线，然后只调皮腔，对焦 B。':
      pts[1].sharp?'现在 B 合焦了。连起 S 与 B 就得到新的焦面。注意，S 本身并不能确定焦面的方向。':
      '延长线交于 S。还差一个已合焦的点才能画出焦面，试试分别对焦 A 和 B。']:
    step===3?['先定'+motion+'，再调皮腔',path]:
    step===4?swing?['收到 f/64，线头也能进景深吗？',
      r.aperture<64?'点 C 放大线头，逐档收小光圈。看看它的弥散圈能否小于 0.10 mm，同时留意绿线的位置。':
      '线头仍在景深外。收光圈有极限。下一步把 B 改选在线头上，再试着让它和滚花一起合焦。']:
      ['收小光圈，桌沿也会清楚吗？',
      pts[2].withinDepth?'C 已进景深，但仍在绿色焦面之外。再开到 f/5.6，看它重新变糊。':
      'A、B 已合焦，C 还在焦面外。逐档收小光圈，直到 C 的弥散圈不超过 0.10 mm。留意绿线有没有动。']:
    ['换两个地方，再试一次',problem||(picking!==null?'在毛玻璃上点选实物，定为 '+('AB'[picking])+'。建议两处在画面里'+(swing?'一左一右。':'一高一低。'):
      !goal||both||aligned?path:'分别对焦 A、B，记下皮腔读数。试转一点前组，差距变小就继续，变大就往回转。')]
  const fields:Adjustment[]=step===1?['extension']:step===4?['aperture']:[axis,'extension']
  return <section className="lesson-controls instruments drive-panel" aria-label="沙姆定律实操">
    <div className="lesson-tabs" role="group" aria-label="分步演示，每步载入相应的相机预设">{steps.map((title,j)=>
      <button key={title} aria-pressed={j+1===step} title={'从预设开始 · '+title} onClick={()=>go((j+1) as Step)}>{title}</button>)}</div>
    <div className="lesson-text"><h2>{copy[0]}</h2><p aria-live="polite">{copy[1]}</p></div>
    {(step===3||step===5)&&<div className="lesson-difference" aria-label="当前角度下各点合焦所需的皮腔长度">
      <span>对焦 A <b>{eA?.toFixed(2)??'超程'}</b></span>
      <span>对焦 B <b>{eB?.toFixed(2)??'超程'}</b></span>
      <span>相差 <b>{eA!==null&&eB!==null?Math.abs(eA-eB).toFixed(2)+' mm':'—'}</b></span>
    </div>}
    {step===5&&<div className="lesson-pick">{[0,1].map(i=>
      <button key={i} aria-pressed={picking===i} onClick={()=>pick(picking===i?null:i)}>{picking===i?'取消选点':'重选 '+'AB'[i]}</button>)}
      <button onClick={()=>go(5)}>恢复原点</button>
    </div>}
    {fields.length>1&&<div className="drive-panel__tabs">
      {fields.map(k=><button key={k} aria-pressed={which===k} onClick={()=>choose(k)}>
        {params[k].name}　{params[k].value.toFixed(2)}{params[k].unit}</button>)}
    </div>}
    <Dial key={which} {...params[which]}/>
    <div className="lesson-actions">
      {step<=2&&<>
        {step===2&&<button onClick={()=>demo(axis,angle===0?8:0)}>{angle===0?motion+' 8°':'前组归零'}</button>}
        <button disabled={eA===null} onClick={()=>demo('extension',eA)}>对焦 A</button>
        <button disabled={eB===null} onClick={()=>demo('extension',eB)}>对焦 B</button>
      </>}
      {(step===3||step===5)&&<>
        <button disabled={!goal} onClick={()=>goal&&demo(axis,goal.angle)}>示范{motion}</button>
        <button disabled={eA===null} onClick={()=>demo('extension',eA)}>对焦 A</button>
        <button disabled={eB===null} onClick={()=>demo('extension',eB)}>对焦 B</button>
      </>}
      {step===4&&(swing?[5.6,22,45,64]:[5.6,16,22,32]).map(a=><button key={a} aria-pressed={r.aperture===a}
        onClick={()=>demo('aperture',a)}>f/{a}</button>)}
      {step<5?<button className="lesson-next" onClick={()=>go((step+1) as Step)}>{step===4?'自己试':'下一步'} →</button>:
        <button className="lesson-next" onClick={keep}>带回取景台</button>}
    </div>
  </section>
}
