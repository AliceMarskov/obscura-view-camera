import type {DataTexture} from 'three'
import {unzlibSync} from 'three/examples/jsm/libs/fflate.module.js'
import {prefilteredTexture} from './environment-probe.ts'
import {readSceneryField} from './scenery-field.ts'

/** The four entries are the actual two views captured under both shadow
 * settings. Empty delta entries share the exact same texture as their base. */
export function unpackCoastRadiance(buffer:ArrayBuffer){
  const header=new DataView(buffer)
  const width=384,height=512,pixels=width*height
  if(header.byteLength>=4&&header.getUint32(0)===0x4c463031){
    const [a,b,c,d]=readSceneryField(buffer,width,height,4,16,4)
    const filmSmall=prefilteredTexture(a,width,height,'Coast · film 2048')
    const filmLarge=b===a?filmSmall:prefilteredTexture(b,width,height,'Coast · film 4096')
    const observerSmall=c===a?filmSmall:prefilteredTexture(c,width,height,'Coast · observer (compact)')
    const observerLarge=d===c?observerSmall:prefilteredTexture(d,width,height,'Coast · observer (full)')
    return {filmSmall,filmLarge,observerSmall,observerLarge}
  }
  if(header.byteLength<24||header.getUint32(0)!==0x43505231||
     header.getUint16(4,true)!==width||header.getUint16(6,true)!==height){
    throw Error('科德角反光贴图格式有误')
  }
  const lengths=Array.from({length:4},(_,i)=>header.getUint32(8+4*i,true))
  if(!lengths[0]||24+lengths.reduce((a,b)=>a+b)!==buffer.byteLength)throw Error('科德角反光贴图不完整')
  let offset=24
  function restore(i:number,name:string,base?:DataTexture){
    const length=lengths[i]
    if(!length&&base)return base
    const planes=unzlibSync(new Uint8Array(buffer,offset,length))
    offset+=length
    if(planes.byteLength!==pixels*8)throw Error('科德角反光贴图尺寸不符')
    const bits=new Uint16Array(pixels*4)
    const previous=base?.image.data as Uint16Array|undefined
    for(let c=0;c<4;c++){
      const lo=2*c*pixels,hi=lo+pixels
      for(let y=0;y<height;y++){
        let low=0,high=0
        for(let j=y*width,end=j+width;j<end;j++){
          low=(low+planes[lo+j])&255
          high=(high+planes[hi+j])&255
          const dst=4*j+c
          bits[dst]=(low|(high<<8))^(previous?previous[dst]:0)
        }
      }
    }
    return prefilteredTexture(bits,width,height,name)
  }
  const filmSmall=restore(0,'Coast · film 2048')
  const filmLarge=restore(1,'Coast · film 4096',filmSmall)
  const observerSmall=restore(2,'Coast · observer (compact)',filmSmall)
  const observerLarge=restore(3,'Coast · observer (full)',observerSmall)
  return {filmSmall,filmLarge,observerSmall,observerLarge}
}

export type CoastRadiance=ReturnType<typeof unpackCoastRadiance>
export function disposeCoastRadiance(maps:CoastRadiance){
  for(const texture of new Set(Object.values(maps)))texture.dispose()
}
