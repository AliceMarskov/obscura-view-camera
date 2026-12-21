import type {SceneId} from '../scenes.ts'
import {coastGroundHeight} from '../scenes/coast-land.ts'
import type {Pose} from './model.ts'

// Metres relative to each set's survey origin. Keep the shifted pupil and
// near plane clear even with the widest opening and the camera turned down.
const clearance=.12
const bounds={
  'coast-station':{x:[-14,10],y:[.45,3.2],z:[2,40],offset:0},
  weighbridge:{x:[-1.85,1.85],y:[.5,2.4],z:[1.9,6.2],offset:0},
  'lamp-workshop':{x:[-.5,.5],y:[-.177+clearance,.705],z:[-.25,.69-clearance],offset:.945}
}

export function placement(id:SceneId,p:Pose){
  const limit=bounds[id]
  const x=Math.max(limit.x[0],Math.min(limit.x[1],p.x))
  let minZ=limit.z[0]
  if(id==='weighbridge'){
    // Conservative envelopes around the open side door and the end of
    // the scale. The rest of the desk and chair lie beyond the front stop.
    if(x>=1.25-clearance&&p.y<2.17+clearance)minZ=2.30+clearance
    if(x>=-1.70-clearance&&x<=-.82+clearance&&p.y<1.30+clearance)minZ=2.02+clearance
  }
  const z=Math.max(minZ,Math.min(limit.z[1],p.z))
  const ground=id==='coast-station'?coastGroundHeight(x*1000,z*1000)/1000:-limit.offset
  let low=limit.y[0]
  if(id==='coast-station'){
    let top=ground
    for(const dx of [-90,0,90])for(const dz of [-90,0,90])
      top=Math.max(top,coastGroundHeight(x*1000+dx,z*1000+dz)/1000)
    low=Math.max(low,Math.ceil((top+clearance)*100)/100)
  }
  const y=Math.max(low,Math.min(limit.y[1],p.y))
  const pose=x===p.x&&y===p.y&&z===p.z?p:{...p,x,y,z}
  // Round presentation limits so decimal controls always step on their grid.
  const cm=(value:number)=>Math.round(value*100)/100
  return {pose,ground,limits:{x:limit.x,y:[cm(low+limit.offset),cm(limit.y[1]+limit.offset)],z:[cm(minZ),limit.z[1]]}}
}
