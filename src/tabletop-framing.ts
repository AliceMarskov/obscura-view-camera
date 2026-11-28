import {dot,frames,initial,sub,tripodPivot,type V} from './optics.ts'

export type TabletopFraming={point:V;aim?:V;aperture:number;station?:V;pitch?:number;yaw?:number;rise?:number}

/** Aim the whole camera around its physical tripod pivot and measure the
 * focus point along the resulting optical axis (all world units are mm). */
export function tabletopPose(framing:TabletopFraming) {
  const station:V=framing.station??[0,0,0]
  const [x,y,z]=sub(sub(framing.aim??framing.point,station),tripodPivot)
  const horizontal=Math.hypot(x,z)
  const pitchRad=Math.atan2(y,horizontal)-Math.asin(-tripodPivot[1]/Math.hypot(horizontal,y))
  const tenths=(angle:number)=>Math.round(angle*1800/Math.PI)/10
  const pitch=framing.pitch??tenths(pitchRad),yaw=framing.yaw??tenths(Math.atan2(-x,-z))
  const rig=initial()
  rig.front.rise=framing.rise??0
  const {lens}=frames({...rig,pitch,yaw,station})
  return {pitch,yaw,focusDistance:-dot(lens.n,sub(framing.point,lens.o))}
}
