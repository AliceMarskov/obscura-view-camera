// Per-row prediction keeps the common smooth slope cheap to store. Corrections restore
// the original Float32 bit patterns, including at the broken ends of the timber ramp.
const float=new Float32Array(1),bits=new Int32Array(float.buffer)
export function floatBits(value:number){float[0]=value;return bits[0]}
function restored(guess:number,code:number){
  float[0]=guess;bits[0]+=(code>>>1)^-(code&1)
  return float[0]
}
export class SandRow{
  a=0;b=0;c=0;d=0
  predict(){return 4*(this.a+this.c)-6*this.b-this.d}
  push(value:number){this.d=this.c;this.c=this.b;this.b=this.a;this.a=value}
}

// Smooth dune height and slopes change along both grid axes. Four preceding
// rows predict the current one. Two preceding columns predict its residual.
// Corrections are always made against the original Float32 bits.
class SandGridChannel extends SandRow{
  private rows:Float64Array[]=[]
  private column=0
  private hasHistory=false
  private vertical=0
  beginRow(width:number,hasHistory:boolean){
    if(this.rows[0]?.length!==width)this.rows=Array.from({length:5},()=>new Float64Array(width))
    else this.rows.unshift(this.rows.pop()!)
    this.column=0
    this.hasHistory=hasHistory
    this.a=this.b=this.c=this.d=0
  }
  override predict(){
    if(!this.hasHistory)return super.predict()
    const i=this.column,r=this.rows
    this.vertical=4*(r[1][i]+r[3][i])-6*r[2][i]-r[4][i]
    return this.vertical+(2*this.a-this.b)
  }
  override push(value:number){
    this.rows[0][this.column++]=value
    super.push(this.hasHistory?value-this.vertical:value)
  }
}

export class SandGridPrediction{
  readonly height=new SandGridChannel()
  readonly normalX=new SandGridChannel()
  readonly normalZ=new SandGridChannel()
  private previousRow?:readonly number[]
  private previousZ=0
  private step=0
  private rowsSeen=0
  beginRow(row:readonly number[],z:number){
    const step=z-this.previousZ
    const aligned=this.previousRow===row||(this.previousRow?.length===row.length&&row.every((x,i)=>x===this.previousRow![i]))
    if(!aligned||this.rowsSeen>=2&&Math.abs(step-this.step)>1e-6)this.rowsSeen=0
    const useGrid=this.rowsSeen>=4
    this.height.beginRow(row.length,useGrid)
    this.normalX.beginRow(row.length,useGrid)
    this.normalZ.beginRow(row.length,useGrid)
    this.rowsSeen++
    this.previousRow=row;this.previousZ=z;this.step=step
  }
}

// A different engine or a changed relief recipe may supply a different
// predictor. Trust the cooked tile only if its final shape matches the bake.
export function sandShapeHash(position:Float32Array,normal:Float32Array){
  let hash=0x811c9dc5
  for(const values of [position,normal]){
    const words=new Uint32Array(values.buffer,values.byteOffset,values.length)
    for(let i=0;i<words.length;i++)hash=Math.imul(hash^words[i],0x01000193)
  }
  return hash>>>0
}

export type SandTileSurvey={count:number;channels:Uint8Array[];shapeHash?:number}
export type SandSurvey=ReadonlyMap<number,SandTileSurvey>
export function unpackSandSurvey(bytes:Uint8Array):SandSurvey{
  const view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength)
  if(bytes.length<8)throw new Error('Incomplete sand survey')
  const version=view.getUint32(0,true),grid=version===0x33444e53
  if(!grid&&version!==0x32444e53)throw new Error('Unknown sand survey')
  const entries=view.getUint32(4,true),survey=new Map<number,SandTileSurvey>()
  let start=8
  for(let i=0;i<entries;i++){
    const headerSize=grid?28:24
    if(start+headerSize>bytes.length)throw new Error('Incomplete sand tile header')
    const tile=view.getUint32(start,true),count=view.getUint32(start+4,true),channels=[]
    if(tile>=22||count===0||survey.has(tile))throw new Error('Invalid sand tile')
    const shapeHash=grid?view.getUint32(start+24,true):undefined
    const sizes=[0,1,2,3].map(j=>view.getUint32(start+8+4*j,true));start+=headerSize
    for(const size of sizes){
      if(size<count||start+size>bytes.length)throw new Error('Incomplete sand tile')
      const data=bytes.subarray(start,start+size)
      let words=0,length=0
      for(const byte of data){
        length++
        if(length===5&&byte>15)throw new Error('Invalid terrain residual')
        if(byte<128){words++;length=0}
      }
      if(words!==count||length)throw new Error('Wrong number of terrain samples')
      channels.push(data);start+=size
    }
    survey.set(tile,{count,channels,shapeHash})
  }
  if(start!==bytes.length)throw new Error('Unexpected sand survey length')
  return survey
}

export function sandReader(channels:Uint8Array[]){
  const cursor=[0,0,0,0]
  function read(ch:number){
    const data=channels[ch]
    let i=cursor[ch],b=data[i++],value=b&127,shift=7
    while(b>=128){b=data[i++];value|=(b&127)<<shift;shift+=7}
    cursor[ch]=i
    return value>>>0
  }
  return {
    value:(ch:number,guess:number)=>restored(guess,read(ch)),
    // The last channel also marks the rare materials whose rounding needs the double-height source.
    normalY(nx:number,nz:number){
      const code=read(3)
      return {y:restored(Math.sqrt(Math.max(0,1-nx*nx-nz*nz)),code>>>1),sourceHeight:Boolean(code&1)}
    }
  }
}
