import {dot,sub,frames,focusPlane,neutral,type V,type Rig} from './optics.ts'
import {opticalLines} from './depth-geometry.ts'
import {circleCriterion,focusFeedback} from './focus-feedback.ts'
import {clampStep,extensionLimits,rigForFraming} from './equipment.ts'

export type Target={label:string;point:V}
export type Pair=[Target,Target]
export type Step=1|2|3|4|5
export type FocusAxis='tilt'|'swing'
export type Adjustment=FocusAxis|'extension'|'aperture'
export const beam:Target={label:'游砣边缘',point:[-1236.2959,1180.0079,1281.1366]}
export const ticket:Target={label:'磅单',point:[-715.1843,792.2979,789.8772]}
export const desk:Target={label:'桌沿',point:[-794.95,774.49,920.69]}
export const pair:Pair=[beam,ticket]
// Chief-ray hits on the knurl, ceramic rim and frayed wire in the 210 mm view.
// Surveyed once in world mm. The test intersects the actual geometry again.
export const lampPair:Pair=[
  {label:'黄铜滚花',point:[89.79209,-123.94209,-606.33359]},
  {label:'瓷口',point:[148.05177,-123.83947,-631.83462]}
]
export const cord:Target={label:'线头',point:[188.42229,-172.15428,-605.32774]}
export const focusTargets=(axis:FocusAxis)=>axis==='swing'?lampPair:pair
export const steps=['只调皮腔','找交点','两点合焦','看景深','自己试']
export const openStop=5.6
export const lessonStart=(axis:FocusAxis='tilt'):Rig=>({...rigForFraming(axis==='swing'?'lamp-workshop':'weighbridge','long210'),aperture:openStop})
const deg=Math.PI/180
export type XY={x:number;y:number}
export const projected=(r:Rig,point:V,axis:FocusAxis='tilt'):XY=>{
  const {lens,film}=frames(r),p=sub(point,lens.o)
  return {x:dot(p,film.n),y:dot(p,axis==='tilt'?film.y:film.x)}
}
// Orthogonal sections in the frame of the camera. Looking down the swing
// axis, the subject is to the left and camera right is up on the drawing.
// The sign is opposite because rotate() uses right-handed X and Y rotations.
export function sectionAngle(r:Rig,axis:FocusAxis){
  return axis==='tilt'?r.front.tilt:-r.front.swing
}
function centred(r:Rig,axis:FocusAxis){
  return !r.front[axis==='tilt'?'swing':'tilt']&&!r.front.rise&&!r.front.shift&&!r.rear.tilt&&!r.rear.swing&&!r.rear.rise&&!r.rear.shift
}
export function focusSetting(r:Rig,point:V,axis:FocusAxis='tilt'){
  if(!centred(r,axis))return null
  const {lens,film}=frames(r),p=sub(point,lens.o)
  const d=-dot(p,film.n),u=-dot(p,lens.n)
  if(d<=0||u<=r.focal)return null
  const e=r.focal*d/(u-r.focal),[min,max]=extensionLimits(r.focal)
  return e<min||e>max?null:clampStep(e,min,max,.01)
}
export type Solution={angle:number;extension:number;hingeY:number|null}
export function solvePair(r:Rig,targets:Pair,axis:FocusAxis='tilt'):{goal:Solution|null;hint:string}{
  const reject=(hint:string)=>({goal:null,hint})
  const swing=axis==='swing',motion=swing?'摆动':'俯仰',apart=swing?'左右':'上下'
  if(!centred(r,axis))return reject('这一步要固定后组，前组只做'+motion+'。')
  const [a,b]=targets.map(t=>projected(r,t.point,axis))
  if(Math.hypot(a.x-b.x,a.y-b.y)<1)return reject('两点在图上几乎重合，请选两处'+apart+'分开的细节。')
  // For d = −x, the focus equation is (cos α − f/e)d + sin α·y = f.
  const det=a.x*b.y-a.y*b.x
  if(Math.abs(det)<1e-6)return reject('目标线穿过镜心，请把两处细节在画面上'+apart+'分开。')
  const sin=r.focal*(a.x-b.x)/det
  if(Math.abs(sin)>Math.sin(18*deg)+1e-10)return reject('所需的'+motion+'超过 18°。请把两点'+apart+'拉开一些，或减小前后距离。')
  const angle=clampStep((swing?-1:1)*Math.asin(sin)/deg,-18,18,.01)
  const turned={...r,front:{...neutral(),[axis]:angle}}
  const extension=focusSetting(turned,targets[0].point,axis)
  if(extension===null)return reject('超出皮腔行程，请换一个稍远的目标。')
  const goalRig={...turned,extension}
  if(targets.some(t=>focusFeedback(goalRig,t.point).status==='unavailable'))
    return reject('合焦时有一点超出画幅或像圈。请把选点往画面中央移。')
  return {goal:{angle,extension,hingeY:Math.abs(sin)<1e-9?null:r.focal/sin},hint:''}
}
export function preset(step:Step,axis:FocusAxis='tilt'){
  const start=lessonStart(axis),targets=focusTargets(axis)
  const angle=step===1||step===5?0:step===4?solvePair(start,targets,axis).goal!.angle:8
  const rig={...start,front:{...neutral(),[axis]:angle}}
  return {...rig,extension:focusSetting(rig,targets[0].point,axis)!}
}
export function section(r:Rig,axis:FocusAxis='tilt'){
  const {lens,film}=frames(r),plane=focusPlane(lens,film,r.focal),lines=opticalLines(lens,film,r.focal)
  return {
    joint:lines?projected(r,lines.scheimpflug.point,axis):null,
    hinge:lines?projected(r,lines.hinge.point,axis):null,
    plane:plane?{a:dot(plane.normal,film.n),b:dot(plane.normal,axis==='tilt'?film.y:film.x),c:plane.distance}:null
  }
}
export function assess(r:Rig,t:Target,axis:FocusAxis='tilt') {
  const f=focusFeedback(r,t.point)
  const open=r.aperture===openStop?f:focusFeedback({...r,aperture:openStop},t.point)
  const visible=f.status!=='unavailable'
  // Use a fixed wide-open tolerance for the focus indicator. Stopping down
  // may put a point within depth of field, but cannot change the plane.
  const sharp=visible&&open.diameter<=.005
  const state=!visible?'画外':sharp?'合焦':f.withinDepth?'景深内':'失焦'
  return {...t,...f,visible,sharp,state,xy:projected(r,t.point,axis)}
}
export const circleLimit=circleCriterion
export type Reading=ReturnType<typeof assess>
