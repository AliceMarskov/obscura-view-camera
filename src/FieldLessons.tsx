import {ArrowRight,ChevronDown} from 'lucide-react'
import {Dialog} from './FieldManual'
import {lessonScenes,type Lesson} from './scene-entry'
import {preset,type Step} from './lesson-focus'
import {risePreset} from './lesson-rise'
import type {View} from './bench'
import type {SceneId} from './scenes'

export const course={
  focus:{title:'前组俯仰',place:'地磅房 · 210 mm',subject:'秤梁与磅单',view:'side',
    question:'近处的游砣和远处的磅单，怎样才能同时清楚？'},
  swing:{title:'前组摆动',place:'修灯铺 · 210 mm',subject:'滚花与瓷口',view:'top',
    question:'两只灯口一左一右，焦面该往哪边转？'},
  rise:{title:'建筑透视',place:'科德角 · 150 mm',subject:'瞭望塔与红门',view:'side',
    question:'怎样把塔尖拍进来，又让门柱保持竖直？'}
} satisfies Record<Lesson,{title:string;place:string;subject:string;view:View;question:string}>

export const lessonRig=(kind:Lesson,step:Step)=>kind==='rise'?risePreset(step):preset(step,kind==='swing'?'swing':'tilt')

export function CourseTitle({kind,open,disabled}:{kind:Lesson;open:()=>void;disabled:boolean}){
  const info=course[kind]
  return <button type="button" className="teaching-title" aria-label="切换课程" disabled={disabled} onClick={open}>
    <b>{info.title}</b><ChevronDown size={14}/><span>{info.place}</span></button>
}
export function FieldLessons({scene,choose,close}:{scene:SceneId;choose:(id:Lesson)=>void;close:()=>void}){
  return <Dialog title="实拍课" close={close}>
    <p>选一处细节，边取景边调相机。退出演示时，可以回到原来的机位和设置。</p>
    <div className="field-lessons">
      {(['focus','swing','rise'] as const).map((id,i)=>{
        const {title,place,question}=course[id]
        return <button key={id} onClick={()=>choose(id)} aria-label={title}>
          <small>0{i+1}</small>
          <span><b>{title}</b><em>{place}{lessonScenes[id]===scene?'　·　当前场景':''}</em>
            <span>{question}</span></span><ArrowRight size={17}/>
        </button>
      })}
    </div>
  </Dialog>
}
