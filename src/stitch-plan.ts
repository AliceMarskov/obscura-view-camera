import {coverage,dot,frames,sub,type Rig,type V} from './optics.ts'
import {screenToFilm,type FilmPoint} from './focus-feedback.ts'

export type StitchPlan={base:Rig;vertical:boolean;step:number;count:2|3;fixed:boolean}
export function parallel(r:Rig){
  return !r.front.tilt&&!r.front.swing&&!r.rear.tilt&&!r.rear.swing
}
/** Same nominal field shift in both modes. Counter-moving the back keeps
 * the entrance pupil still. Front movement adds real foreground parallax. */
export function placements({base,vertical,step,count,fixed}:StitchPlan){
  const axis=vertical?'rise':'shift',side=fixed?'rear':'front'
  if(!parallel(base)||!(step>0&&step<(vertical?base.height:base.width)))throw Error('需要平行的前后组和有重叠的画幅。')
  return Array.from({length:count},(_,i)=>{
    const amount=(i-(count-1)/2)*step*(vertical?-1:1)*(fixed?-1:1)
    return {...base,[side]:{...base[side],[axis]:base[side][axis]+amount}}
  })
}
export function printSize(p:StitchPlan){
  const {base,vertical,step,count}=p,extra=(count-1)*step
  return {width:base.width+(vertical?0:extra),height:base.height+(vertical?extra:0),
    overlap:(vertical?base.height:base.width)-step}
}
export function fieldPlan(r:Rig):StitchPlan|null{
  // Macro work can throw one view of the object outside a small loupe.
  const reach=Math.min(r.extension>1.2*r.focal?8:15,48-Math.abs(r.rear.shift),48-Math.abs(r.front.shift))
  if(!parallel(r)||reach<1)return null
  return {base:r,vertical:false,step:reach*2,count:2,fixed:true}
}
export type Probe=(r:Rig,p:FilmPoint)=>V|null
// Sample the centre of the common strip in the first sheet of this seam.
// Positive u is right on an upright print, positive v is down. The comparison
// is in continuous film coordinates before distortion or pixel rounding.
export function seamSample(p:StitchPlan,index:number,along:number,probe:Probe){
  const r=placements(p)[index],{lens,film}=frames(r)
  const m=screenToFilm({x:0,y:0,width:r.width,height:r.height},
    p.vertical?along:.5+p.step/(2*r.width),p.vertical?.5+p.step/(2*r.height):along)
  if(coverage(lens,film,r,m.x,m.y)>1)return null
  const point=probe(r,m)
  if(!point)return null
  const depth=-dot(sub(point,lens.o),film.n)
  if(!(depth>0&&Number.isFinite(depth)))return null
  // Displacement remaining at this depth after translation at infinity,
  // between neighbouring sheets, not across the whole panorama.
  return {depth,offset:p.fixed?0:p.step*r.extension/depth}
}
