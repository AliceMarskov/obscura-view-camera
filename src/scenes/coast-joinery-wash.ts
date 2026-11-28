import * as T from 'three'
import {sceneryLoading} from './photographic.ts'

// Fixed-point smooth interpolation. All intermediate products fit exactly
// in a JS number and match the offline baker, including half-way roundings.
const scale=65536
const byteUnit=100*scale*257

function gridAxis(pixels:number,cells:number){
  const first=new Uint16Array(pixels),next=new Uint16Array(pixels),weight=new Uint32Array(pixels)
  for(let i=0;i<pixels;i++){
    const at=(i+.5)*cells/pixels,cell=Math.floor(at),t=at-cell
    first[i]=cell;next[i]=(cell+1)%cells
    weight[i]=Math.round(t*t*(3-2*t)*scale)
  }
  return {first,next,weight}
}

function washGrid(view:DataView,offset:number,nx:number,ny:number,width:number,height:number){
  const stock=new Uint16Array(nx*ny)
  for(let i=0;i<stock.length;i++)stock[i]=view.getUint16(offset+2*i,true)
  const x=gridAxis(width,nx),y=gridAxis(height,ny),row=new Uint16Array(nx)
  return {
    selectRow(v:number){
      const top=y.first[v]*nx,bottom=y.next[v]*nx,weight=y.weight[v]
      for(let i=0;i<nx;i++){
        const value=stock[top+i]
        row[i]=Math.floor((scale*value+weight*(stock[bottom+i]-value)+scale/2)/scale)
      }
    },
    sample(u:number){
      const left=row[x.first[u]]
      return scale*left+x.weight[u]*(row[x.next[u]]-left)
    }
  }
}

/** CWS1 carries the two authored noise grids and the few texels which round
 * differently from the original 8-bit image. Returned rows are in GPU order. */
export function decodeJoineryWash(buffer:ArrayBuffer){
  const view=new DataView(buffer)
  if(buffer.byteLength<20||view.getUint32(0)!==0x43575331)throw Error('木构风化贴图格式有误')
  const width=view.getUint16(4,true),height=view.getUint16(6,true)
  const ax=view.getUint16(8,true),ay=view.getUint16(10,true),bx=view.getUint16(12,true),by=view.getUint16(14,true)
  const patches=view.getUint32(16,true),bStart=20+2*ax*ay,patchStart=bStart+2*bx*by
  const count=width*height
  if(!count||count>0x1000000||!ax||!ay||!bx||!by||ax>width||bx>width||ay>height||by>height||
     patches>count||patchStart+4*patches!==buffer.byteLength)throw Error('木构风化贴图尺寸不符')
  const fine=washGrid(view,20,ax,ay,width,height),broad=washGrid(view,bStart,bx,by,width,height)
  const data=new Uint8Array(count)
  for(let y=0;y<height;y++){
    fine.selectRow(y);broad.selectRow(y)
    const start=(height-1-y)*width
    for(let x=0;x<width;x++)data[start+x]=Math.floor((58*fine.sample(x)+42*broad.sample(x)+byteUnit/2)/byteUnit)
  }
  let previous=-1
  for(let offset=patchStart;offset<buffer.byteLength;offset+=4){
    const entry=view.getUint32(offset,true),index=entry>>>8
    if(index<=previous||index>=count)throw Error('木构风化贴图校正位置有误')
    data[index]=entry&255;previous=index
  }
  return {data,width,height}
}

export function joineryWashTexture(){
  const map=new T.DataTexture(new Uint8Array([128]),1,1,T.RedFormat)
  map.name='Coast · weathering of joinery and rake boards'
  map.colorSpace=T.NoColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping
  map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter
  map.generateMipmaps=true;map.anisotropy=8;map.needsUpdate=true
  if(typeof document!=='undefined'){
    let disposed=false
    map.addEventListener('dispose',()=>{disposed=true})
    new T.FileLoader(sceneryLoading).setResponseType('arraybuffer').load('./scenery/coast-joinery-wash.bin',bytes=>{
      if(disposed)return
      map.image=decodeJoineryWash(bytes as ArrayBuffer);map.needsUpdate=true
    })
  }
  return map
}
