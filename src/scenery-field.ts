import {unzlibSync} from 'three/examples/jsm/libs/fflate.module.js'

/** LF01 stores integer texels. Filtering and optional map/channel differences
 * are reversible in the source bit depth, including binary16 bit patterns. */
export function readSceneryField<B extends 8|16>(buffer:ArrayBuffer,width:number,height:number,channels:number,bits:B,mapCount:number){
  const view=new DataView(buffer)
  if(view.byteLength<11+mapCount||view.getUint32(0)!==0x4c463031||
     view.getUint16(4,true)!==width||view.getUint16(6,true)!==height||
     view.getUint8(8)!==channels||view.getUint8(9)!==bits||view.getUint8(10)!==mapCount)
    throw new Error('场景贴图的格式或尺寸有误')
  const size=width*height,mask=(1<<bits)-1,sign=1<<(bits-1)
  const Storage=bits===16?Uint16Array:Uint8Array
  const maps:(Uint8Array|Uint16Array)[]=[]
  let offset=11+mapCount
  for(let m=0;m<mapCount;m++){
    const parent=view.getUint8(11+m),mode=view.getUint8(offset++)
    if(mode>3||(parent!==255&&parent>=m)||(mode!==0&&parent===255))throw new Error('场景贴图的参考层有误')
    const base=maps[parent]
    if(mode===3){maps.push(base);continue}
    const map=new Storage(size*channels),colorFlags=view.getUint8(offset++)
    if(colorFlags>3)throw new Error('场景贴图的颜色通道有误')
    for(let c=0;c<channels;c++){
      const method=view.getUint8(offset++),length=view.getUint32(offset,true)
      offset+=4
      const payload=new Uint8Array(buffer,offset,length)
      offset+=length
      if(method===255){
        if(length!==bits/8)throw new Error('场景贴图的常量通道有误')
        const value=payload[0]|((payload[1]??0)<<8)
        for(let i=c;i<map.length;i+=channels)map[i]=value
        continue
      }
      const filter=method&7
      if(method>12||filter>4)throw new Error('场景贴图的预测方式有误')
      const bytes=unzlibSync(payload)
      if(bytes.length!==size*bits/8)throw new Error('场景贴图的通道不完整')
      const previous=new Int32Array(width)
      for(let y=0,i=0;y<height;y++){
        let left=0,corner=0
        for(let x=0;x<width;x++,i++){
          const top=previous[x]
          let delta=bytes[i]|(bits===16?bytes[size+i]<<8:0)
          if(method&8)delta=(delta>>>1)^-(delta&1)
          let prediction=0
          if(filter===1)prediction=left
          else if(filter===2)prediction=top
          else if(filter===3)prediction=left+top-corner
          else if(filter===4)prediction=Math.max(Math.min(left,top),Math.min(Math.max(left,top),left+top-corner))
          const value=(prediction+delta)&mask
          map[i*channels+c]=value
          corner=top
          left=((value+sign)&mask)-sign
          previous[x]=left
        }
      }
    }
    for(let i=0;i<map.length;i+=channels){
      if(colorFlags&1)map[i]+=map[i+1]
      if(colorFlags&2)map[i+2]+=map[i+1]
    }
    if(mode===1)for(let i=0;i<map.length;i++)map[i]+=base[i]
    if(mode===2)for(let i=0;i<map.length;i++)map[i]^=base[i]
    maps.push(map)
  }
  if(offset!==buffer.byteLength)throw new Error('场景贴图末尾有多余数据')
  return maps as (B extends 16?Uint16Array:Uint8Array)[]
}
