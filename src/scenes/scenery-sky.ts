import {DataTextureLoader,DataUtils,HalfFloatType,LinearSRGBColorSpace} from 'three'
import {sceneryLoading} from './photographic.ts'
import {readSceneryField} from '../scenery-field.ts'

/** Same RGBE-to-binary16 conversion and sampling settings as the source HDR.
 * The exponent lookup covers the 256 possible byte values in each channel. */
export class ScenerySkyLoader extends DataTextureLoader {
  private width:number
  private height:number
  constructor(width:number,height:number){super(sceneryLoading);this.width=width;this.height=height}
  parse(buffer:ArrayBuffer){
    const {width,height}=this
    const [rgbe]=readSceneryField(buffer,width,height,4,8,1)
    const data=new Uint16Array(rgbe.length),lookup:Uint16Array[]=[]
    for(let i=0;i<rgbe.length;i+=4){
      const exponent=rgbe[i+3]
      const scale=2**(exponent-128)/255
      const row=lookup[exponent]??=Uint16Array.from({length:256},(_,v)=>DataUtils.toHalfFloat(Math.min(65504,v*scale)))
      data[i]=row[rgbe[i]]
      data[i+1]=row[rgbe[i+1]]
      data[i+2]=row[rgbe[i+2]]
      data[i+3]=0x3c00
    }
    return {width,height,data,type:HalfFloatType,colorSpace:LinearSRGBColorSpace,flipY:true,generateMipmaps:false}
  }
}
