import * as T from 'three'
import {sceneryTexture} from './photographic.ts'

export function looseGrainTexture(){
  const map=sceneryTexture('coast-grains.webp')
  map.name='Cape sand · mineral slopes and grain coverage'
  map.colorSpace=T.NoColorSpace
  map.wrapS=map.wrapT=T.RepeatWrapping
  return map
}

// A 96 mm patch in station coordinates. Mipmaps integrate the individual
// grains once they are smaller than a film sample, including in the loupe.
export const looseGrainShader=`
  uniform sampler2D looseGrains;
  vec4 mineralSample(vec2 mm) {
    vec2 bent=mm+vec2(4.2,-3.6)*sin(mm.yx/vec2(245.,197.));
    return texture2D(looseGrains,bent/96.);
  }
`
