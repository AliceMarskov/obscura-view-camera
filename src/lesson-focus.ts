import {dot,sub,frames,focusPlane,neutral,type V,type Rig} from './optics.ts'
import {opticalLines} from './depth-geometry.ts'
import {circleCriterion,focusFeedback} from './focus-feedback.ts'
import {clampStep,extensionLimits,rigForFraming} from './equipment.ts'

export type Target={label:string;point:V}
export type Pair=[Target,Target]
export type Step=1|2|3|4|5
export type Adjustment='tilt'|'extension'|'aperture'
export const beam:Target={label:'游砣边缘',point:[-1236.2959,1180.0079,1281.1366]}
export const ticket:Target={label:'磅单',point:[-715.1843,792.2979,789.8772]}
export const desk:Target={label:'桌沿',point:[-794.95,774.49,920.69]}
export const pair:Pair=[beam,ticket]
export const steps=['只调皮腔','找交点','两点合焦','看景深','自己试']
export const openStop=5.6
export const lessonStart=():Rig=>({...rigForFraming('weighbridge','long210'),aperture:openStop})
const deg=Math.PI/180
export type XY={x:number;y:number}
export const projected=(r:Rig,point:V):XY=>{
  const {lens,film}=frames(r),p=sub(point,lens.o)
  return {x:dot(p,film.n),y:dot(p,film.y)}
}
// This exercise has fixed back orientation, centred standards and no swing.
// The optical section looks along the horizontal tilt axis. x is positive
// towards the back. Points at different lateral positions project into it.
function centred(r:Rig){
  return !r.front.swing&&!r.front.rise&&!r.front.shift&&!r.rear.tilt&&!r.rear.swing&&!r.rear.rise&&!r.rear.shift
}
export function focusSetting(r:Rig,point:V){
  if(!centred(r))return null
  const {lens,film}=frames(r),p=sub(point,lens.o)
  const d=-dot(p,film.n),u=-dot(p,lens.n)
  if(d<=0||u<=r.focal)return null
  const e=r.focal*d/(u-r.focal),[min,max]=extensionLimits(r.focal)
  return e<min||e>max?null:clampStep(e,min,max,.01)
}
export type Solution={tilt:number;extension:number;hingeY:number|null}
export function solvePair(r:Rig,targets:Pair):{goal:Solution|null;hint:string}{
  const reject=(hint:string)=>({goal:null,hint})
  if(!centred(r))return reject('这一作图法需要固定后组，前组只做俯仰。')
  const [a,b]=targets.map(t=>projected(r,t.point))
  if(Math.hypot(a.x-b.x,a.y-b.y)<1)return reject('两点在侧视图中几乎重合，换一个高低或远近不同的位置。')
  // For d = −x, the focus equation is (cos α − f/e)d + sin α·y = f.
  const det=a.x*b.y-a.y*b.x
  if(Math.abs(det)<1e-6)return reject('目标线穿过镜心，换一处高低差更大的位置。')
  const sin=r.focal*(a.x-b.x)/det
  if(Math.abs(sin)>Math.sin(18*deg))return reject('这两点需要的俯仰超过 18°。请加大画面中两点的高度差，或改用摆动。')
  const angle=Math.asin(sin)/deg
  const tilt=clampStep(angle,-18,18,.01)
  const extension=focusSetting({...r,front:{...neutral(),tilt}},targets[0].point)
  if(extension===null)return reject('这两点超出皮腔行程。换一处距离更近的目标试试。')
  return {goal:{tilt,extension,hingeY:Math.abs(sin)<1e-9?null:r.focal/sin},hint:''}
}
export function preset(step:Step){
  const start=lessonStart()
  const solved=solvePair(start,pair).goal!
  const tilt=step===1||step===5?0:step===4?solved.tilt:8
  const rig={...start,front:{...neutral(),tilt}}
  return {...rig,extension:focusSetting(rig,beam.point)!}
}
export function section(r:Rig){
  const {lens,film}=frames(r),plane=focusPlane(lens,film,r.focal),lines=opticalLines(lens,film,r.focal)
  return {
    joint:lines?projected(r,lines.scheimpflug.point):null,
    hinge:lines?projected(r,lines.hinge.point):null,
    plane:plane?{a:dot(plane.normal,film.n),b:dot(plane.normal,film.y),c:plane.distance}:null
  }
}
export function assess(r:Rig,t:Target) {
  const f=focusFeedback(r,t.point)
  const open=r.aperture===openStop?f:focusFeedback({...r,aperture:openStop},t.point)
  const visible=f.status!=='unavailable'
  // Use a fixed wide-open tolerance for the focus indicator. Stopping down
  // may put a point within depth of field, but cannot change the plane.
  const sharp=visible&&open.diameter<=.005
  const state=!visible?'画外':sharp?'合焦':f.withinDepth?'景深内':'失焦'
  return {...t,...f,visible,sharp,state,xy:projected(r,t.point)}
}
export const circleLimit=circleCriterion
export type Reading=ReturnType<typeof assess>
