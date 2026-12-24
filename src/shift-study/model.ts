import {add,sub,mul,rotate,tripodPivot,frames,initial,dot,project,type V,type Rig} from '../optics.ts'
import type {SceneId} from '../scenes.ts'
import type {FilmPoint} from '../focus-feedback.ts'
import {printSize,type StitchPlan} from '../stitch-plan.ts'
import type {Lens} from './profiles.ts'

export type Axis='vertical'|'horizontal'
export type Pose={
  x:number; y:number; z:number; pitch:number; yaw:number; focus:number
  aperture:number; shift:number; axis:Axis; tilt:number; swing:boolean
  portrait:boolean; lockLens:boolean; profile:boolean
}
export type Station={
  scene:SceneId;name:string;point:V;yaw:number;pitch:number;focus:number;rise:number
  target?:V;subject?:string
}
// Scene positions in metres. Tower finial, window and balance are in the existing 3-D sets.
export const stations:Station[]=[
  {scene:'coast-station',name:'沙坡上的救生站',point:[-6.09,1.15,17.98],yaw:-18.5,pitch:0,focus:19,rise:5,
    target:[-2.1,10.25,-6.5],subject:'塔尖'},
  {scene:'coast-station',name:'低机位看塔尖',point:[-4.7,.76,12.8],yaw:-23.5,pitch:0,focus:15,rise:8,
    target:[-2.1,10.25,-6.5],subject:'塔尖'},
  {scene:'coast-station',name:'沿沙路看木坡',point:[-9.3,1.98,24.6],yaw:-19.7,pitch:0,focus:26,rise:1,
    target:[-2.1,10.25,-6.5],subject:'塔尖'},
  {scene:'coast-station',name:'船库门边',point:[-1.6,1.6,3.74],yaw:-27.1,pitch:0,focus:4.15,rise:6},
  {scene:'weighbridge',name:'门边看窗与秤',point:[.2,1.4,4.63],yaw:9.4,pitch:0,focus:3.9,rise:-3.5,
    target:[.15,2.36,0],subject:'窗框上沿'},
  {scene:'weighbridge',name:'隔窗看货场',point:[-1.05,1.78,2.06],yaw:-6.1,pitch:0,focus:11,rise:-7},
  {scene:'weighbridge',name:'秤梁与磅单',point:[-.93,1.57,3.09],yaw:2.6,pitch:-16.5,focus:1.86,rise:0},
  {scene:'lamp-workshop',name:'灯罩与灯座',point:[0,.10,.41],yaw:0,pitch:-6,focus:1.08,rise:0},
  {scene:'lamp-workshop',name:'黄铜与瓷口',point:[0,0,0],yaw:-11.5,pitch:-12,focus:.64,rise:0}
]
export const digitalSize:[number,number]=[43.8,32.9]
export const negativeSize:[number,number]=[56,41.5]
export const filmCorner=Math.hypot(...negativeSize)/2
const rad=Math.PI/180
const bounded=(v:number,min:number,max:number)=>Math.min(max,Math.max(min,v))
export const diagonalEq=(f:number)=>f*Math.hypot(36,24)/Math.hypot(...digitalSize)
export const fieldAngle=(size:number,f:number)=>2*Math.atan(size/(2*f))/rad
export const requiredRadius=(w:number,h:number,x:number,y:number)=>Math.hypot(w/2+Math.abs(x),h/2+Math.abs(y))
export const filmRadiusLimit=(w:number,h:number,axis:Axis)=>{
  const [along,across]=axis==='vertical'?[h,w]:[w,h]
  return Math.sqrt(filmCorner**2-(across/2)**2)-along/2
}
export function basePose(s:Station):Pose{
  const [x,y,z]=s.point
  return {x,y,z,yaw:s.yaw,pitch:s.pitch,shift:s.rise,axis:'vertical',tilt:0,swing:false,
    focus:s.focus,aperture:8,portrait:false,lockLens:false,profile:true}
}
export function focusMinimum(lens:Lens){
  // Use rated magnification if known. The working variable is object-side
  // distance from a thin lens, not a manufacturer's sensor-to-object scale.
  const magnification:Record<string,number>={m55:.18,m80:.15,v35:.5,v55:1,gf30:.21,gf110:.5}
  const m=magnification[lens.id]
  const u=m?lens.f*(1+1/m):(lens.close*1000+Math.sqrt((lens.close*1000)**2-4000*lens.f*lens.close))/2
  return Math.ceil(u)/1000
}
export function fitPose(p:Pose,lens:Lens):Pose{
  const aperture=lens.stops.reduce((best,v)=>Math.abs(v-p.aperture)<Math.abs(best-p.aperture)?v:best)
  let tilt=bounded(p.tilt,-lens.tilt,lens.tilt)
  if(lens.system==='adapted'&&p.shift!==0)tilt=0
  return {...p,aperture,tilt,shift:bounded(p.shift,-lens.shift,lens.shift),
    focus:p.focus===Infinity?Infinity:Math.max(p.focus,focusMinimum(lens))}
}
export const fixedLens=(p:Pose,l:Lens)=>l.system==='technical'||p.lockLens
export function makeRig(pose:Pose,lens:Lens):Rig{
  const p=fitPose(pose,lens)
  const f=lens.f
  const r=initial()
  r.width=digitalSize[p.portrait?1:0]
  r.height=digitalSize[p.portrait?0:1]
  r.focal=f
  r.circle=lens.circle??Infinity
  r.aperture=p.aperture
  r.yaw=p.yaw
  r.pitch=p.pitch
  // Keep the nominal entrance pupil fixed when changing the direction.
  const location:V=[p.x*1000,p.y*1000,p.z*1000]
  r.station=add(location,sub(rotate(tripodPivot,p.pitch,p.yaw),tripodPivot))
  const axis=p.axis==='vertical'?'rise':'shift'
  if(fixedLens(p,lens))r.rear[axis]=-p.shift
  else r.front[axis]=p.shift
  if(p.swing)r.front.swing=p.tilt
  else r.front.tilt=p.tilt
  const u=p.focus*1000
  r.extension=f*Math.cos(p.tilt*rad)/(1-f/u)
  const field=p.profile?lens.field:undefined
  r.digital={open:lens.open,blades:lens.blades??0,criterion:.03,
    distortion:field?.distortion,illumination:field?.illumination[p.aperture]}
  return r
}

export function sampleAt(data:readonly number[],h:number,step=5,end=(data.length-1)*step){
  if(!Number.isFinite(h)||h<0||h>end||data.length<2)return undefined
  const i=Math.min(Math.floor(h/step),data.length-2)
  const next=i===data.length-2?end:(i+1)*step
  return data[i]+(data[i+1]-data[i])*(h-i*step)/(next-i*step)
}
export function opticalGain(r:Rig,h:number){
  const data=r.digital?.distortion
  if(!data)return 1
  let gain=1
  for(let i=0;i<4;i++)gain=1/(1+(sampleAt(data,h*gain)??0)/100)
  return gain
}
export function toIdeal(r:Rig,point:FilmPoint):FilmPoint{
  const x=point.x+r.rear.shift-r.front.shift,y=point.y+r.rear.rise-r.front.rise
  const gain=opticalGain(r,Math.hypot(x,y)*r.focal/r.extension)
  return {x:point.x+x*(gain-1),y:point.y+y*(gain-1)}
}
export function focusAtPoint(r:Rig,point:V){
  const {lens,film}=frames(r),x=sub(point,lens.o)
  const u=-dot(x,lens.n),v=-dot(x,film.n)
  if(u<=r.focal||v<=0)return null
  const gap=r.focal*v/(u-r.focal)
  const inv=(gap-r.focal*dot(lens.n,film.n))/(gap*r.focal)
  return inv>=0?1/inv/1000:null
}
export function anchorMargin(p:Pose,l:Lens,station:Station){
  if(!station.target)return null
  return pointMargin(makeRig(p,l),station.target)
}
function pointMargin(r:Rig,point:V){
  const {lens,film}=frames(r)
  const hit=project(mul(point,1000),lens,film)
  if(!hit)return null
  const x=hit.x+r.rear.shift-r.front.shift,y=hit.y+r.rear.rise-r.front.rise
  const h=Math.hypot(x,y)*r.focal/r.extension
  const distortion=sampleAt(r.digital?.distortion??[0,0],h)??0
  const edge=hit.y+y*distortion/100
  const side=hit.x+x*distortion/100
  return {top:r.height/2+edge,side:r.width/2-Math.abs(side),bottom:r.height/2-edge}
}
// Check the crest and both outer sill ends on a level camera. Bounds are for
// nominal projection; foreground occlusion and off-axis quality need inspection.
export function framingBand(p:Pose,l:Lens,s:Station){
  if(s.subject!=='塔尖'||!s.target||p.axis!=='vertical'||p.tilt||p.pitch)return null
  const marks:V[]=[s.target,[.64,.076,.194],[6.36,.076,.194]]
  function gaps(shift:number){
    const r=makeRig({...p,shift},l)
    const values=marks.map(point=>pointMargin(r,point))
    if(values.some(v=>!v||v.side<0))return null
    return {top:Math.min(...values.map(v=>v!.top)),bottom:Math.min(...values.map(v=>v!.bottom))}
  }
  const a=gaps(-l.shift),b=gaps(l.shift)
  if(!a||!b)return {hint:'三处标记横向放不下',pick:null}
  if(b.top<0)return {hint:'上移到顶仍差 '+(-b.top).toFixed(1)+' mm',pick:null}
  if(a.bottom<0)return {hint:'下移到头仍会裁掉门槛',pick:null}
  function limit(top:boolean){
    let lo=-l.shift,hi=l.shift
    for(let i=0;i<18;i++){
      const mid=(lo+hi)/2,margin=gaps(mid)
      if(!margin)return null
      if(top?margin.top<0:margin.bottom>=0)lo=mid
      else hi=mid
    }
    return top?Math.ceil((hi-.0002)*10)/10:Math.floor((lo+.0002)*10)/10
  }
  const low=limit(true),high=limit(false)
  if(low===null||high===null||low>high)return {hint:'三处标记无法同时入框',pick:null}
  return {hint:low.toFixed(1)+' 至 '+high.toFixed(1)+' mm',pick:Math.round(5*(low+high))/10}
}
export function meter(p:Pose,l:Lens){
  const r=makeRig(p,l)
  const x=r.front.shift-r.rear.shift,y=r.front.rise-r.rear.rise
  const v=r.extension
  const {lens,film}=frames(r)
  const radius=requiredRadius(r.width,r.height,x,y)
  let normalizedHeight=0
  for(const i of [-1,1])for(const j of [-1,1]){
    const ray=add(sub(film.o,lens.o),add(mul(film.x,i*r.width/2),mul(film.y,j*r.height/2)))
    const z=dot(ray,lens.n)
    normalizedHeight=Math.max(normalizedHeight,Math.hypot(dot(ray,lens.x),dot(ray,lens.y))*r.focal/z)
  }
  const chartHeight=normalizedHeight*opticalGain(r,normalizedHeight)
  function span(size:number,along:number,across:number){
    const direction=(a:number)=>Math.atan(a*opticalGain(r,Math.hypot(a,across)*l.f/v)/v)
    return (direction(size/2+along)+direction(size/2-along))/rad
  }
  return {radius,chartHeight,x,y,width:r.width,height:r.height,horizontal:span(r.width,x,y),vertical:span(r.height,y,x),
    eq:diagonalEq(l.f),sideLimit:filmRadiusLimit(r.width,r.height,p.axis)}
}
export function studyPlan(p:Pose,l:Lens):StitchPlan{
  const pose=fitPose(p,l)
  return {base:makeRig({...pose,shift:0},l),vertical:p.axis==='vertical',step:Math.abs(pose.shift),count:3,fixed:fixedLens(p,l)}
}
export function stitchData(p:Pose,l:Lens){
  const plan=studyPlan(p,l)
  const separation=plan.fixed?0:2*plan.step
  return {...printSize(plan),disparity:separation*plan.base.extension*(1/1000-1/10000)}
}
