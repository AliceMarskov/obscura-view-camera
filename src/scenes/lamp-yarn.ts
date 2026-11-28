import * as T from 'three'
import {unzlibSync} from 'three/examples/jsm/libs/fflate.module.js'
import {sceneryLoading} from './photographic.ts'
import cut from './lamp-cloth.json' with {type:'json'}

// RGB transport holds height, reflectance and two small corrections. The
// appended rows contain exact normals for the few larger corrections.
export function restoreYarnField(pixels:Uint8ClampedArray, size:number):Uint8Array {
  const count=size*size, tail=4*count
  if(size<1||pixels.length<tail+size*4||pixels.length%(size*4)!==0)
    throw new Error('台布纱线数据的尺寸有误')
  const normals=new Uint8ClampedArray(511*511*2)
  const sx=cut.reliefMm*size/(510*cut.tileWidth),sy=cut.reliefMm*size/(510*cut.tileDepth)
  for(let dy=-255,entry=0;dy<=255;dy++){
    const y=dy*sy
    for(let dx=-255;dx<=255;dx++){
      const x=dx*sx, length=Math.sqrt(1+x*x+y*y)
      normals[entry++]=Math.round((.5-.5*x/length)*255*1e8)/1e8
      normals[entry++]=Math.round((.5+.5*y/length)*255*1e8)/1e8
    }
  }
  const result=new Uint8Array(tail)
  let exception=tail
  for(let y=0;y<size;y++){
    const row=y*size, above=((y+size-1)%size)*size, below=((y+1)%size)*size
    for(let x=0;x<size;x++){
      const offset=4*(row+x), code=pixels[offset+2]
      if(code===255){
        if(exception>=pixels.length)throw new Error('台布纱线数据缺少法线')
        result[offset]=pixels[exception]
        result[offset+1]=pixels[exception+1]
        exception+=4
      }else{
        const dx=pixels[4*(row+(x+1===size?0:x+1))]-pixels[4*(row+(x===0?size-1:x-1))]
        const dy=pixels[4*(below+x)]-pixels[4*(above+x)]
        const entry=2*((dy+255)*511+dx+255), r=code&15,g=code>>4
        result[offset]=normals[entry]+((r>>1)^-(r&1))
        result[offset+1]=normals[entry+1]+((g>>1)^-(g&1))
      }
      result[offset+2]=pixels[offset]
      result[offset+3]=pixels[offset+1]
    }
  }
  if(pixels.length!==tail+Math.max(1,Math.ceil((exception-tail)/(4*size)))*4*size)
    throw new Error('台布纱线数据的行数有误')
  return result
}

export async function readYarnTransport(buffer:ArrayBuffer){
  const view=new DataView(buffer)
  if(view.byteLength<28||view.getUint32(0)!==0x54595231||view.getUint8(6)!==1||view.getUint8(7)!==0)
    throw new Error('台布数据的格式有误')
  const width=view.getUint16(4,true),count=width*width
  if(!width||width>4096)throw new Error('台布尺寸有误')
  let offset=28
  const parts=Array.from({length:5},(_,i)=>{
    const length=view.getUint32(8+4*i,true),part=new Uint8Array(buffer,offset,length)
    offset+=length
    return part
  })
  if(offset!==buffer.byteLength)throw new Error('台布数据的长度有误')
  const tail=unzlibSync(parts[3]),table=unzlibSync(parts[4])
  if(table.length!==256||tail.length%(3*width)!==0)throw new Error('台布补正数据不完整')
  const rgba=new Uint8ClampedArray(4*(count+tail.length/3))
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=width
  const ctx=canvas.getContext('2d',{willReadFrequently:true})!
  for(let c=0;c<3;c++){
    const p=parts[c]
    if(p[0]!==87)throw new Error('台布通道格式有误')
    const url=URL.createObjectURL(new Blob([p.subarray(1)],{type:'image/webp'}))
    try{
      const image=new Image()
      image.src=url
      await image.decode()
      if(image.naturalWidth!==width||image.naturalHeight!==width)throw new Error('台布通道的尺寸有误')
      ctx.drawImage(image,0,0)
      const plane=ctx.getImageData(0,0,width,width).data
      for(let j=0;j<plane.length;j+=4)rgba[j+c]=c===1?(plane[j]+table[rgba[j]])&255:plane[j]
    }finally{URL.revokeObjectURL(url)}
  }
  for(let i=0,j=4*count;i<tail.length;i+=3,j+=4){
    rgba[j]=tail[i];rgba[j+1]=tail[i+1];rgba[j+2]=tail[i+2]
  }
  for(let i=3;i<rgba.length;i+=4)rgba[i]=255
  return {rgba,width}
}

export function yarnTexture(){
  const map=new T.DataTexture(new Uint8Array([128,128,0,255]),1,1)
  map.name='Workshop linen · yarn'
  map.colorSpace=T.NoColorSpace
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.minFilter=T.LinearMipmapLinearFilter
  map.magFilter=T.LinearFilter
  map.generateMipmaps=true
  map.flipY=true
  map.anisotropy=8
  map.needsUpdate=true
  if(typeof document!=='undefined'){
    const url='./scenery/lamp-linen-yarn.bin',job='lamp-yarn-restore'
    sceneryLoading.itemStart(job)
    new T.FileLoader(sceneryLoading).setResponseType('arraybuffer').load(url,data=>{
      readYarnTransport(data as ArrayBuffer).then(({rgba,width})=>{
        map.image={data:restoreYarnField(rgba,width),width,height:width}
        map.needsUpdate=true
      }).catch(error=>{console.error(error);sceneryLoading.itemError(job)})
        .finally(()=>sceneryLoading.itemEnd(job))
    },undefined,()=>sceneryLoading.itemEnd(job))
  }
  return map
}
