import type {SceneId} from './scenes.ts'

/** Print controls only. The optics and exposure integration stay in scene-linear radiance. */
export type FilmStock = {
  temperature:number
  contrast:number
  saturation:number
  shadows: [number,number,number]
  highlights: [number,number,number]
}

export const neutralStock: FilmStock = {
  temperature:0, contrast:1, saturation:1, shadows:[1,1,1], highlights:[1,1,1]
}

export const filmStocks: Record<SceneId,FilmStock> = {
  weighbridge:{...neutralStock,temperature:.38},
  'coast-station': {temperature:0,contrast:1.065,saturation:1.04,shadows:[.955,.995,1.055],highlights:[1.012,1,.99]},
  'lamp-workshop': {temperature:0, contrast:1.05, saturation:.96, shadows:[.985,.99,1.01], highlights:[1.01,1,.985]},
}
