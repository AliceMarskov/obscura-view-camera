import type * as T from 'three'
import type {V} from './optics.ts'
import {lampWorkshop,lampFramings} from './scenes/lamp-workshop.ts'
import {coastStation,type CoastOpening} from './scenes/coast.ts'
import type {SandSurvey} from './scenes/coast-sand-bake.ts'
import type {SandReuse} from './scenes/coast-land.ts'
import {coastFramings} from './scenes/coast-framing.ts'
import {weighbridge,weighbridgeFramings} from './scenes/weighbridge.ts'
import {tabletopPose} from './tabletop-framing.ts'
import {measure,type TargetKey,type Targets} from './scenes/model.ts'

export type SceneId='weighbridge'|'coast-station'|'lamp-workshop'
export type LensId='wide90'|'standard150'|'long210'
export type {Targets,TargetKey}
export type SceneSpec={
  id:SceneId
  name:string
  description:string
  defaultLens:LensId
  defaultAperture:number
  /** Axial distance from neutral lens to the intended subject, in mm. */
  focusDistance:number
  initialPitch?:number
  initialYaw?:number
  focusTarget?:TargetKey
  initialRise?:number
  groundY?:number
  targetNames:Record<TargetKey,string>
  background:string
  observer:{position:V;target:V}
  /** Bounds of the teaching volume, in world millimetres. */
  bounds:{min:V;max:V}
}
export type LensSpec={
  id:LensId
  name:string
  description:string
  focal:number
  /** Nominal image-circle diameter at infinity, in mm. */
  circle:number
  apertures:number[]
}

// Generic teaching lenses. Circle and stop data describe these simulated
// presets; no manufacturer's illumination or resolution curve is implied.
export const lensPresets:LensSpec[]=[
  {id:'wide90',name:'90 mm 广角',description:'宽视野，适合立面和移轴构图。',focal:90,circle:216,apertures:[5.6,8,11,16,22,32,45]},
  {id:'standard150',name:'150 mm 标准',description:'接近 4×5 画幅对角线，便于观察视点、焦面与像场。',focal:150,circle:180,apertures:[4,5.6,8,11,16,22,32,45]},
  {id:'long210',name:'210 mm 长焦',description:'同一视点截取更小的画面，放大局部纹理。',focal:210,circle:295,apertures:[5.6,8,11,16,22,32,45,64]},
]

const lampStart=tabletopPose(lampFramings.long210)
const coastStart=tabletopPose(coastFramings.standard150)
const weighbridgeStart=tabletopPose(weighbridgeFramings.wide90)
export const scenePresets:SceneSpec[]=[
  {id:'weighbridge',name:'货场地磅房',description:'在窗光下观察秤梁和磅单，透过窗格拍摄院内的钢磅台。',
    defaultLens:'wide90',defaultAperture:22,focusTarget:'cylinder',focusDistance:weighbridgeStart.focusDistance,
    initialPitch:weighbridgeStart.pitch,initialYaw:weighbridgeStart.yaw,initialRise:weighbridgeFramings.wide90.rise,groundY:0,
    targetNames:{sphere:'秤梁游砣',cylinder:'过磅单',arch:'仓门'},background:'#d5dfec',
    observer:{position:[-1400,2210,5300],target:[-350,1150,600]},bounds:{min:[-2300,-145,-19000],max:[3500,2820,8600]}},
  {id:'coast-station',name:'科德角 · 海岸救生站',description:'沿沙坡走到船库门边，观察日光下的红门、檐影里的雪松木瓦，以及从浅沙反回墙根的暖光。',
    defaultLens:'standard150',defaultAperture:coastFramings.standard150.aperture,focusTarget:'sphere',
    focusDistance:coastStart.focusDistance,initialPitch:coastStart.pitch,initialYaw:coastStart.yaw,initialRise:coastFramings.standard150.rise,groundY:0,
    targetNames:{sphere:'门边木瓦',cylinder:'门铰链',arch:'背阴木瓦'},background:'#c2d3de',
    observer:{position:[-8500,3800,8500],target:[-500,1500,1000]},bounds:{min:[-14500,-1400,-14500],max:[11500,11200,23200]}},

  {id:'lamp-workshop',name:'修灯铺',description:'靠近拆下的旧灯，观察黄铜滚花、瓷座缺口和棉线断头在侧窗光下的细节。',
    defaultLens:'long210',defaultAperture:lampFramings.long210.aperture,focusTarget:'sphere',
    focusDistance:lampStart.focusDistance,initialPitch:lampStart.pitch,initialYaw:lampStart.yaw,groundY:-945,
    targetNames:{sphere:'黄铜滚花',cylinder:'瓷座缺口',arch:'棉线断头'},background:'#625c53',
    observer:{position:[980,365,785],target:[12,-125,-255]},bounds:{min:[-720,-185,-1640],max:[730,520,-400]}},

]

export function createScenePreset(id:SceneId,survey?:SandSurvey,retained?:SandReuse,opening?:CoastOpening):{group:T.Group;targets:Targets;spec:SceneSpec} {
  const spec=scenePresets.find(p=>p.id===id)
  if(!spec)throw new RangeError('Unknown scene: '+id)
  const group=id==='coast-station'?coastStation(survey,retained,opening):id==='lamp-workshop'?lampWorkshop():weighbridge()
  return {group,targets:measure(group),spec}
}
