import {DataTextureLoader,DataTexture,DataUtils,HalfFloatType,LinearSRGBColorSpace,LinearFilter} from 'three'
import {sceneryLoading,binaryAsset} from './photographic.ts'
import {readSceneryField} from '../scenery-field.ts'

/** Same RGBE-to-binary16 conversion and sampling settings as the source HDR.
 * The exponent lookup covers the 256 possible byte values in each channel. */
export class ScenerySkyLoader extends DataTextureLoader {
  private width:number
  private height:number
  constructor(width:number,height:number){super(sceneryLoading);this.width=width;this.height=height}
  sky(file:string,onReady?:(map:DataTexture)=>void){
    const map=new DataTexture()
    map.minFilter=map.magFilter=LinearFilter
    void binaryAsset(file,buffer=>{
      const {data,width,height,flipY,colorSpace,type}=this.parse(buffer)
      map.image={data,width,height}
      map.type=type;map.flipY=flipY;map.colorSpace=colorSpace;map.needsUpdate=true
      onReady?.(map)
    })
    return map
  }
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
