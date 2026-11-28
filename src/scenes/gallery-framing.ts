import type {V} from '../optics.ts'
import type {TabletopFraming} from '../tabletop-framing.ts'

type Station=TabletopFraming & {name:string;station:V}
export const galleryMarks:Record<'sphere'|'cylinder'|'arch',V>={
  sphere:[-3280,475,1050],
  cylinder:[3050,1380,2460],
  arch:[3138.36712,2102.12364,-7459.5]
}
export const galleryFramings:Record<'wide90'|'standard150'|'long210',Station>={
  wide90:{name:'沿长凳望向门厅',station:[-4500,1300,8600],pitch:0,yaw:-23,rise:5,point:galleryMarks.sphere,aperture:22},
  standard150:{name:'双拱下的长凳',station:[-735,1410,19250],pitch:0,yaw:-1.4,rise:20.2,point:galleryMarks.sphere,aperture:22},
  long210:{name:'洞石上的斜光',station:[1250,1500,6600],pitch:0,yaw:-22,rise:0,point:galleryMarks.cylinder,aperture:11}
}
