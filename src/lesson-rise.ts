import {coverage,frames,project,type Rig,type V} from './optics.ts'
import {clampStep,coastRig} from './equipment.ts'
import type {Step} from './lesson-focus.ts'

// World-space reference chords on the red boards and the tip of the lantern.
// The two measured widths join exactly the same posts at two different heights.
export const tip:V=[-2100,10250,-6500]
export const door:V[]=[[640,88,60],[6360,88,60],[6360,2960,60],[640,2960,60]]
export const riseSteps=['仰拍','升前组','比透视','看像圈','自己试']
export const riseStart=():Rig=>coastRig('standard150')
export function adjustRise(r:Rig,pitch:number,rise:number):Rig{
  return {...r,pitch:clampStep(pitch,-12,15),front:{...r.front,rise:clampStep(rise,-10,38)}}
}
// All five marks are in front of the lens throughout the restricted exercise.
export function perspective(r:Rig){
  const {lens,film}=frames(r)
  const [tower,...posts]=[tip,...door].map(p=>project(p,lens,film)!)
  const [a,b,c,d]=posts
  const foot=a.x-b.x,lintel=d.x-c.x
  const narrowing=100*(1-lintel/foot)
  const margin=r.height/2+tower.y
  const footMargin=r.height/2-Math.max(a.y,b.y)
  const used=Math.max(...[-1,1].flatMap(i=>[-1,1].map(j=>coverage(lens,film,r,i*r.width/2,j*r.height/2))))
  const upright=Math.abs(narrowing)<1e-5
  const framed=[tower,...posts].every(p=>Math.abs(p.x)<=r.width/2&&Math.abs(p.y)<=r.height/2&&coverage(lens,film,r,p.x,p.y)<=1)
  const pass=framed&&upright&&margin>=4&&margin<=8&&used<=1
  return {tower,posts,foot,lintel,narrowing,margin,footMargin,used,upright,framed,pass}
}
// Match *only* the finial's vertical position. Pitch rotates around the
// mechanical pivot while front rise moves the pupil, so a field-angle formula
// based on one stationary viewpoint would make an unfair comparison.
export function matchedPitch(base:Rig){
  const target=perspective(base).margin
  let lo=0,hi=15
  for(let i=0;i<24;i++){
    const pitch=(lo+hi)/2
    const r={...base,pitch,front:{...base.front,rise:0}}
    if(perspective(r).margin<target)lo=pitch
    else hi=pitch
  }
  return clampStep((lo+hi)/2,0,15)
}
export const examplePitch=matchedPitch(riseStart())
export function risePreset(step:Step){
  const start=riseStart()
  if(step===4)return adjustRise(start,0,25)
  if(step===3||step===5)return adjustRise(start,examplePitch,0)
  return adjustRise(start,0,0)
}
export type Perspective=ReturnType<typeof perspective>
