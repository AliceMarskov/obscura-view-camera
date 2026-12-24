import {frames,length,sub} from '../optics.ts'
import {anchorMargin,fitPose,fixedLens,makeRig,meter,type Pose,type Station} from './model.ts'
import type {Lens} from './profiles.ts'
import type {LoupeZoom} from '../focus-feedback.ts'

export type Shot={station:Station;pose:Pose;lens:Lens;zoom:LoupeZoom}

export function compareShots(a:Shot,b:Shot){
  if(a.station.scene!==b.station.scene)throw Error('Only compare cameras in the same set')
  function read({lens,pose,zoom}:Shot){
    const m=meter(pose,lens),rig=makeRig(pose,lens)
    const point=anchorMargin(pose,lens,a.station)
    const max=lens.mtf?.reduce((v,t)=>Math.max(v,t.end??(t.s.length-1)*t.pitch),0)
    return {subject:a.station.subject,point,pose,zoom,lens,m,pupil:frames(rig).lens.o,
      fixed:fixedLens(pose,lens),limit:max||null,
      inChart:max?m.chartHeight<=max:null,
      shiftLeft:Math.max(0,lens.shift-Math.abs(pose.shift))}
  }
  const first=read(a),second=read(b)
  const x=a.pose,y=b.pose
  const stationOffset=1000*Math.hypot(x.x-y.x,x.y-y.y,x.z-y.z)
  const pupilOffset=length(sub(first.pupil,second.pupil))
  const parallel=x.pitch===y.pitch&&(x.yaw-y.yaw)%360===0
  const sameGate=x.portrait===y.portrait
  return {first,second,stationOffset,pupilOffset,parallel,sameGate}
}

// Put B on A's support with the same rail settings, but retain B's choice
// of mount and lens data. Mechanical limits are applied before previewing.
export function matchCamera(a:Shot,b:Shot):Shot{
  const pose=fitPose({...a.pose,profile:b.pose.profile,lockLens:b.pose.lockLens},b.lens)
  return {station:a.station,pose,lens:b.lens,zoom:a.zoom}
}
