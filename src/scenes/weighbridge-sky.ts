import {EquirectangularReflectionMapping, type Texture} from 'three'
import {ScenerySkyLoader} from './scenery-sky.ts'

/** Scene-linear sky as seen through the office window. */
export function weighbridgeSky(onReady:(texture:Texture)=>void):Texture {
  const sky=new ScenerySkyLoader(512,256).load('./scenery/weighbridge-sky.bin',onReady)
  sky.mapping=EquirectangularReflectionMapping
  return sky
}
