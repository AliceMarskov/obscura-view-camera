import type {V} from '../optics.ts'

type CoastFraming={station:V;aim?:V;point:V;aperture:number;name:string;yaw?:number;pitch?:number;rise?:number}
const cedarFace:V=[263.5922,1779.8713,14.1774]

// Locations in the same full-size set. The corner post at the boat doors
// is the survey origin. Wide and standard use front rise with a level back.
export const coastFramings:Record<'wide90'|'standard150'|'long210',CoastFraming>={
  wide90:{station:[-8440,1350,20060],pitch:0,yaw:-16.6,rise:3,point:cedarFace,aperture:22,name:'从沙坡望向海岸'},
  standard150:{station:[-6090,845,17980],pitch:0,yaw:-16.2,rise:15,point:cedarFace,aperture:32,name:'海平线上的救生站'},
  long210:{station:[-1600,1600,3740],aim:[365,2300,-100],point:cedarFace,aperture:11,name:'檐下的木瓦墙角'}
}

// Additional tripods and close views recalled by the workbench's framing menu.
type DetailFraming=CoastFraming&{lens:keyof typeof coastFramings;zoom:1|2|4;center:{x:number;y:number};wideOpen:boolean}
const tripod=coastFramings.long210.station
export const coastDetails={
  'launch-road':{lens:'standard150',station:[-9300,1980,24600],pitch:0,yaw:-19.7,rise:2,point:cedarFace,
    aperture:32,name:'沿沙路看木坡',zoom:1,center:{x:0,y:0},wideOpen:false},
  'plank-ends':{lens:'long210',station:tripod,point:[3670,20,2175],aperture:32,name:'木坡的板头',
    zoom:2,center:{x:0,y:0},wideOpen:false},
  'side-window':{lens:'long210',station:tripod,aim:[10,2110,-1570],point:[-45,2070,-1210],aperture:11,name:'侧窗与窗后撑木',
    zoom:4,center:{x:-.6,y:0},wideOpen:true},
  'door-hinge':{lens:'long210',station:tripod,aim:[741,760,78],point:[729.70,764.07,96.11],aperture:11,name:'红门合页',
    zoom:4,center:{x:0,y:0},wideOpen:true},
  'lookout-glass':{lens:'long210',station:coastFramings.standard150.station,point:[-2100,8050,-5700],aperture:22,name:'瞭望塔的八面窗',
    zoom:4,center:{x:0,y:0},wideOpen:false},
  'gable-loft':{lens:'long210',station:tripod,aim:[3460,4560,-40],point:[3460.5,4517.3,64.5],aperture:22,name:'山墙双窗与斜撑',
    zoom:2,center:{x:0,y:0},wideOpen:true}
} satisfies Record<string,DetailFraming>
export type CoastDetailId=keyof typeof coastDetails
export function isCoastDetail(id:string|null|undefined):id is CoastDetailId{
  return !!id&&Object.hasOwn(coastDetails,id)
}
