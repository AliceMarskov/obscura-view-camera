import {initial,frames,axisFocus,dot,sub,rotate,type Rig,type Movement} from './optics.ts'
import {lensPresets,scenePresets,type SceneId,type LensId} from './scenes.ts'
import {lampFramings} from './scenes/lamp-workshop.ts'
import {coastFramings,coastDetails,isCoastDetail,type CoastDetailId} from './scenes/coast-framing.ts'
import {castingStudy,previousDoorway,weighbridgeDesk,weighbridgeFramings} from './scenes/weighbridge.ts'
import {tabletopPose} from './tabletop-framing.ts'

export const sceneById=(id:SceneId)=>scenePresets.find(s=>s.id===id)!
export const lensById=(id:LensId)=>lensPresets.find(l=>l.id===id)!
export const lensFor=(r:Rig)=>lensPresets.find(l=>l.focal===r.focal)!
export const extensionLimits=(f:number):[number,number]=>[f,Math.min(355,Math.ceil(f*1.75))]
export const movementStep=(key:keyof Movement)=>key==='tilt'||key==='swing'?.01:.1
/** The reversible holder turns within its standard. Film coordinates stay
 * expressed in the upright standard axes, while the rectangular gate turns. */
export function turnFilmBack(r:Rig):Rig{return {...r,width:r.height,height:r.width}}
export function clampStep(v:number,lo:number,hi:number,step=.1){
  return Math.max(lo,Math.min(hi,Number((Math.round(v/step)*step).toFixed(5))))
}
function focusedRig(id:LensId,aperture:number,distance:number,pitch=0,yaw=0,rise=0):Rig{
  const lens=lensById(id)
  const rig=initial()
  return {...rig,front:{...rig.front,rise},pitch,yaw,focal:lens.focal,circle:lens.circle,aperture,
    extension:clampStep(lens.focal*distance/(distance-lens.focal),...extensionLimits(lens.focal),.01)}
}
export function sceneRig(id:SceneId):Rig{
  const spec=sceneById(id)
  const stations=stationsFor(id)
  if(stations)return stationRig(stations,spec.defaultLens)
  return focusedRig(spec.defaultLens,spec.defaultAperture,spec.focusDistance,spec.initialPitch,spec.initialYaw,spec.initialRise)
}
export function stationsFor(id:SceneId){
  if(id==='weighbridge')return weighbridgeFramings
  if(id==='coast-station')return coastFramings
}
function atStation(framing:(typeof coastFramings)[LensId],id:LensId):Rig{
  const {focusDistance,pitch,yaw}=tabletopPose(framing)
  return {...focusedRig(id,framing.aperture,focusDistance,pitch,yaw,framing.rise),station:[...framing.station]}
}
export function stationRig(stations:typeof coastFramings,id:LensId):Rig{return atStation(stations[id],id)}
export function weighbridgeExtraRig(id:'desk210'|'doorway210'){
  if(id==='desk210')return atStation(weighbridgeDesk,'long210')
  return {...atStation(previousDoorway,'long210'),pitch:-6.9,yaw:38,extension:222.62}
}
export type FramingId=LensId|'doorway210'|'desk210'|keyof typeof castingStudy|CoastDetailId
export function rigForFraming(scene:SceneId,id:FramingId):Rig{
  if(id==='castOrigin210'||id==='castShift210')return atStation(castingStudy[id],'long210')
  if(isCoastDetail(id))return atStation(coastDetails[id],coastDetails[id].lens)
  if(id==='doorway210'||id==='desk210')return weighbridgeExtraRig(id)
  const stations=stationsFor(scene)
  return stations?stationRig(stations,id):lampRig(id)
}
export const coastRig=(id:LensId)=>stationRig(coastFramings,id)
export function lampRig(id:LensId):Rig{
  const framing=lampFramings[id],{focusDistance,pitch,yaw}=tabletopPose(framing)
  return focusedRig(id,framing.aperture,focusDistance,pitch,yaw)
}
/** Keep camera location, movements and the on-axis object conjugate while
 * changing the lens. The film may be oblique to both optical and rail axes. */
export function swapLens(r:Rig,id:LensId):Rig{
  const next=lensById(id),{lens,film}=frames(r),u=axisFocus(lens,film,r.focal)
  const currentGap=dot(film.n,sub(film.o,lens.o)),rail=rotate([0,0,1],r.pitch,r.yaw)
  const limits=extensionLimits(next.focal)
  const gap=dot(lens.n,film.n)*next.focal*(Number.isFinite(u)&&u>next.focal?u/(u-next.focal):1)
  const extension=Number.isFinite(u)&&u<=next.focal?limits[1]:clampStep(r.extension+(gap-currentGap)/dot(film.n,rail),...limits,.01)
  const aperture=next.apertures.reduce((a,b)=>Math.abs(b-r.aperture)<Math.abs(a-r.aperture)?b:a)
  return {...r,focal:next.focal,circle:next.circle,extension,aperture}
}
