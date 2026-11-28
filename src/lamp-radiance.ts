import * as T from 'three'
import {loadProbe,prefilteredTexture} from './environment-probe.ts'
import {readSceneryField} from './scenery-field.ts'

/** Restore the GPU-baked CubeUV mip chain, without reprojecting the panorama
 * or convolving its already filtered radiance a second time. */
export async function unpackLampRadiance(buffer:ArrayBuffer){
  const header=new DataView(buffer)
  const packed=header.getUint32(0)===0x4c463031
  const gallery=header.getUint32(0)===0x47505731
  if(!packed&&!gallery&&header.getUint32(0)!==0x4c504d31)throw Error('Unknown interior reflection format')
  const width=header.getUint16(4,true),height=header.getUint16(6,true)
  if(gallery?(width!==336||height!==256):(width!==768||height!==1024))throw Error('Unexpected interior reflection dimensions')
  const size=width*height
  const rgba=new Uint16Array(size*4)
  if(packed){
    const [rgb]=readSceneryField(buffer,width,height,3,16,1)
    for(let i=0,j=0;i<rgb.length;i+=3,j+=4){
      rgba[j]=rgb[i];rgba[j+1]=rgb[i+1];rgba[j+2]=rgb[i+2]
    }
  }else if(gallery){
    const bitmap=await createImageBitmap(new Blob([buffer.slice(8)],{type:'image/webp'}))
    if(bitmap.width!==width||bitmap.height!==height){bitmap.close();throw Error('Incomplete gallery reflection')}
    const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height
    const ctx=canvas.getContext('2d')!
    ctx.drawImage(bitmap,0,0);bitmap.close()
    const data=ctx.getImageData(0,0,width,height).data
    const lut=Uint16Array.from({length:256},(_,i)=>T.DataUtils.toHalfFloat((385**(i/255)-1)/48))
    for(let i=0;i<rgba.length;i++)rgba[i]=lut[data[i]]
  }else{
    const stream=new Blob([buffer.slice(8)]).stream().pipeThrough(new DecompressionStream('deflate'))
    const planes=new Uint8Array(await new Response(stream).arrayBuffer())
    if(planes.length!==size*6)throw Error('Incomplete workshop reflection')
    for(let c=0;c<3;c++){
      const lo=(2*c)*size,hi=lo+size
      for(let y=0;y<height;y++){
        let low=0,high=0
        for(let i=y*width,end=i+width;i<end;i++){
          low=(low+planes[lo+i])&255;high=(high+planes[hi+i])&255
          rgba[4*i+c]=low|(high<<8)
        }
      }
    }
  }
  for(let i=3;i<rgba.length;i+=4)rgba[i]=0x3c00
  return prefilteredTexture(rgba,width,height,gallery?'Gallery interior radiance':'Workshop interior radiance')
}

export function loadLampRadiance(complete:(texture:T.DataTexture|null)=>void,file='lamp-room-reflection.bin'){
  loadProbe(file,unpackLampRadiance,complete)
}
