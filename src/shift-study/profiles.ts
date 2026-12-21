// Read from the diagrams in the cited brochures. Rounded readings, not optical prescriptions.
// S = sagittal, M = meridional. Each series ends at its last readable image height.
export type Modulation={setting:string;frequency:number;pitch:number;s:number[];m:number[];end?:number}
export type FieldData={
  distortion:number[]
  illumination:Record<number, number[]>
  mtf:Modulation[]
  scale:string
}
const rodenstock='https://linhof.com/wp-content/uploads/2020/11/Objektive_digitiale_Fotografie_d_10469.pdf'
const fuji='https://www.fujifilm-x.com/global/products/'
export const sources={
  cfv:['哈苏 CFV 100C 数据表','https://cdn.hasselblad.com/f/77891/3674f473f2/907x_cfv_100c_datasheet_multi_202610.pdf#page=2'],
  gfx:['GFX100S II 规格',fuji+'cameras/gfx100s-ii/specifications/'],
  gfx1:['GFX100S 规格',fuji+'cameras/gfx100s/'],
  stc:['ALPA 12 STC 行程','https://www.alpa.swiss/alpa-12-stc'],
  kit:['STC 与 70 mm 套装','https://www.alpa.swiss/products/020-500-025-alpa-12-stc-70-mm-cfv-100c'],
  sironar:['罗敦司得规格 · 第 22 页','https://allphotolenses.com/public/files/pdfs/4241230d38f952771e20d1f423c1c0a3.pdf#page=22'],
  hr50:['HR 50 参数','https://www.alpa.swiss/products/160-118-051-rodenstock-alpa-hr-alpagon-4-0-50-mm-sb34-in-aperture-unit'],
  hr70:['HR 70 参数','https://www.alpa.swiss/products/160-118-070-rodenstock-alpa-hr-alpagon-5-6-70-mm-lb-in-aperture-unit'],
  chart50:['HR 50 曲线 · 第 18 页',rodenstock+'#page=18'],
  chart70:['HR 70 曲线 · 第 19 页',rodenstock+'#page=19'],
  m645:['玛米亚镜头表 · 第 8 页','https://www.cameramanuals.org/mamiya_pdf/mamiya-sekor_c_m645_lenses.pdf#page=8'],
  negative:['645 画幅规格','https://www.cameramanuals.org/mamiya_pdf/mamiya_m645.pdf#page=7'],
  rokr:['Fotodiox M645-GFX-TR','https://fotodioxpro.com/products/m645-gfx-tr'],
  test55:['55 N 胶片测试 · 第 1 页','https://ianbfoto.com/downloads/Mamiya%20645/Mamiya%20645%20Lens%20Tests%20-%20Popular%20Photography.pdf#page=1'],
  gf30:['GF30 规格与 MTF',fuji+'lenses/gf30mmf56-ts/specifications/'],
  gf110:['GF110 规格与 MTF',fuji+'lenses/gf110mmf56-ts-macro/specifications/'],
  release:['富士移轴镜头公告','https://www.fujifilm.com/us/en/news/digital-cameras/fujifilm-unveils-tilt-shift-lenses-for-GFX-System'],
  laowa35:['老蛙 35 规格','https://www.venuslens.net/product/the-laowa-35mm-f-2-8-zero-d-tilt-shift-0-5x-macro/'],
  mtf35:['老蛙 35 设计曲线','https://www.venuslens.com/camera-lens-93'],
  mtf55:['老蛙 55 设计曲线','https://www.venuslens.com/camera-lens-82'],
  laowa55:['老蛙 55 规格','https://www.venuslens.net/product/laowa-55mm-f-2-8-tilt-shift-1x-macro/']
}
const hr50:FieldData={
  scale:'畸变与照度按无穷远，MTF 按无穷远。',
  distortion:[0,-.05,-.14,-.29,-.49,-.73,-.96,-1.18,-1.33,-1.41],
  illumination:{
    4:[1,.937,.862,.768,.655,.543,.443,.354,.28,.217],
    5.6:[1,.98,.951,.907,.842,.761,.666,.567,.467,.368],
    8:[1,.98,.951,.907,.842,.767,.689,.612,.538,.465],
    11:[1,.98,.951,.907,.842,.767,.689,.612,.538,.465]
  },
  mtf:[
    {setting:'f/4 · ∞',frequency:40,pitch:5,s:[73,74,75,72,64,56,50,46,42,36],m:[73,73,72,70,67,63,59,51,40,25]},
    {setting:'f/5.6 · ∞',frequency:40,pitch:5,s:[74,74,76,76,73,69,63,56,49,40],m:[74,73,72,71,69,66,62,56,46,30]}
  ]
}
const hr70:FieldData={
  scale:'畸变按无穷远，照度与 MTF 按 0.03×。',
  distortion:[0,-.01,-.03,-.06,-.11,-.19,-.26,-.35,-.46,-.58,-.70],
  illumination:{
    5.6:[1,.980,.951,.909,.849,.774,.687,.599,.519,.442,.365],
    8:[1,.987,.966,.935,.888,.831,.768,.707,.650,.560,.432],
    11:[1,.987,.966,.935,.888,.831,.768,.707,.650,.560,.432],
    16:[1,.987,.966,.935,.888,.831,.768,.707,.650,.560,.432]
  },
  mtf:[
    {setting:'f/5.6 · 0.03×',frequency:40,pitch:5,s:[77,77,75,71,65,58,52,49,44,36,22],m:[77,76,72,69,65,62,56,51,47,39,26]},
    {setting:'f/8 · 0.03×',frequency:40,pitch:5,s:[74,75,76,75,72,68,65,64,63,52,29],m:[74,74,74,74,72,70,67,64,60,51,35]}
  ]
}
// Fujifilm plots use 2.5 mm samples here, with the last mark at 27.2 mm.
// The web page gives no aperture series for these charts.
const gf=(frequency:number,s:number[],m:number[]):Modulation=>({
  frequency,setting:'原厂图',s,m,pitch:2.5,end:27.2
})
const gf30=[
  gf(40,[96,95,95,92,87,80,77,81,86,84,73,64],[96,94,88,86,84,81,83,86,83,75,72,76]),
  gf(20,[99,99,98,98,96,95,94,95,96,95,91,84],[99,98,97,96,95,94,95,96,95,92,91,92]),
  gf(10,[100,100,100,100,100,99,99,99,100,100,98,96],[100,100,99,99,99,99,99,99,99,98,98,98])
]
const gf110=[
  gf(40,[97,97,96,95,94,92,90,87,85,83,81,80],[97,97,97,96,96,96,96,96,95,92,90,88]),
  gf(20,[99,99,99,99,99,98,98,97,96,96,95,95],[99,99,99,99,99,99,99,99,99,98,98,97]),
  gf(10,[100,99,100,99,99,99,99,99,99,99,98,98],[100,100,100,100,100,100,100,100,100,99,99,99])
]
// Venus Optics' full-frame charts end near 21.6 mm. Read only the plotted field.
const venus=(frequency:number,s:number[],m:number[]):Modulation=>({
  frequency,setting:'f/2.8 · ∞',s,m,pitch:2,end:21.5
})
const v35=[
  venus(30,[89,88,87,86,85,84,81,77,73,68,65,64],[89,88,87,86,85,84,82,80,78,76,74,73]),
  venus(10,[99,99,98,98,98,98,98,97,96,96,95,94],[99,99,98,98,98,98,98,97,97,96,96,96])
]
const v55=[
  venus(30,[82,82,82,83,83,83,81,77,73,70,68,68],[82,81,80,79,78,77,76,75,74,74,75,77]),
  venus(10,[98,98,98,98,98,98,98,96,95,94,92,90],[98,97,97,97,97,97,97,97,97,97,97,97])
]
export const systems={
  adapted:'玛米亚 645', technical:'技术相机', laowa:'老蛙 T/S', fuji:'富士 T/S'
}
export type System=keyof typeof systems
export type Lens={
  id:string;system:System;name:string;short:string;f:number;open:number;stops:number[]
  close:number;shift:number;tilt:number;blades?:number;circle?:number
  construction:string;note:string;links:(keyof typeof sources)[]
  field?:FieldData;mtf?:Modulation[]
}
const baseStops=[2.8,4,5.6,8,11,16,22]
const manual={system:'adapted' as const,shift:10,tilt:10,links:['m645','negative','rokr'] as Lens['links']}
const sironar={system:'technical' as const,shift:18,tilt:0,circle:125,open:4.5,stops:[4.5,5.6,8,11,16,22],
  construction:'Rodenstock Focus-Mount · f/8–11 时标称像圈 125 mm',
  note:'移轴行程参照 ALPA 12 STC。镜板、调焦座、法兰位置和通光口需按实际装配核对。',
  links:['sironar','stc'] as Lens['links']}
const laowa={system:'laowa' as const,open:2.8,shift:8,tilt:10,blades:15,stops:baseStops,
  note:'按老蛙对中画幅的说明限制至 ±8 mm。±12 mm 对应全画幅。厂家设计曲线只画到约 21.6 mm，无法据此判断 GFX 移轴后的极角。'}
export const lenses:Lens[]=[
  {...manual,id:'m55',name:'Mamiya-Sekor C 55mm f/2.8',short:'55 / 2.8',f:55,open:2.8,stops:baseStops,close:.45,
   construction:'参照 55 N · 6 组 8 片 · 最大 0.18×',links:[...manual.links,'test55'],
   note:'近摄参数取自 55 N，其他版本可能不同。胶片测试记录约 0.75% 桶形畸变，单一读数不足以重建整条曲线。'},
  {...manual,id:'m80',name:'Mamiya-Sekor C 80mm f/1.9',short:'80 / 1.9',f:80,open:1.9,stops:[1.9,...baseStops],close:.70,
   construction:'6 组 7 片 · 最大 0.15×',note:'使用 80/1.9 的规格。移到极角后的画质和夜灯彗差，仍需用手上这支镜头拍摄验证。'},
  {...sironar,id:'s45',name:'Apo-Sironar digital 45mm f/4.5',short:'45 / 4.5',f:45,close:.60},
  {...sironar,id:'s55',name:'Apo-Sironar digital 55mm f/4.5',short:'55 / 4.5',f:55,close:.90},
  {id:'hr50',system:'technical',name:'HR Alpagon 50mm f/4',short:'HR 50',f:51.68,open:4,stops:[4,5.6,8,11,16],close:.80,
   shift:18,tilt:0,circle:90,field:hr50,mtf:hr50.mtf,links:['stc','hr50','chart50'],
   construction:'ALPA 标称 50 mm · 有效 51.68 mm · 像圈 90 mm',
   note:'采用 HR Digaron-W 50 的图表近似对应的 Alpagon 光学设计。SB34 需配合相应延长件。'},
  {id:'hr70',system:'technical',name:'HR Alpagon 70mm f/5.6 LB',short:'HR 70',f:70,open:5.6,stops:[5.6,8,11,16],close:.80,
   shift:18,tilt:0,circle:100,field:hr70,mtf:hr70.mtf,links:['stc','hr70','chart70','kit'],
   construction:'ALPA LB · 有效 70 mm · 像圈 100 mm',
   note:'ALPA 有配 CFV 100C 的 70 mm 套装。曲线参照 HR Digaron-W 70 的光学设计。'},
  {...laowa,id:'v35',f:35,name:'Laowa 35mm f/2.8 Zero-D T/S',short:'35 / 2.8',close:.228,links:['laowa35','mtf35'],mtf:v35,construction:'12 组 14 片 · 15 叶片 · 最大 0.5×'},
  {...laowa,id:'v55',f:55,name:'Laowa 55mm f/2.8 T/S Macro',short:'55 / 2.8',close:.27,links:['laowa55','mtf55'],mtf:v55,construction:'11 组 14 片 · 15 叶片 · 最大 1×'},
  {id:'gf30',system:'fuji',name:'Fujinon GF30mmF5.6 T/S',short:'30 / 5.6',f:30,open:5.6,stops:[5.6,8,11,16,22,32],close:.30,
   shift:15,tilt:8.5,blades:9,circle:85,links:['gf30','release'],mtf:gf30,
   construction:'11 组 16 片 · 9 叶片 · 视角 84.7° · 最大 0.21×',
   note:'富士公布的像圈约 85 mm。广角可在室内同一位置取得更大范围，注意和 55 mm 对照主体大小。'},
  {id:'gf110',system:'fuji',name:'Fujinon GF110mmF5.6 T/S Macro',short:'110 / 5.6',f:110,open:5.6,stops:[5.6,8,11,16,22,32],close:.43,
   shift:15,tilt:10,blades:9,links:['gf110','release'],mtf:gf110,
   construction:'9 组 11 片 · 9 叶片 · 视角 27.9° · 最大 0.5×',
   note:'等效约 87 mm，适合在修灯铺试拍黄铜与瓷座。按厂家行程限位，覆盖以所需像圈表示。'}
]
export function lensByKey(id:string){
  const lens=lenses.find(item=>item.id===id)
  if(!lens)throw new Error('镜头资料缺失')
  return lens
}
