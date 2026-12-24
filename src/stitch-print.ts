import type {Rig} from './optics'
import {placements,printSize,type StitchPlan} from './stitch-plan'

export type Strip={at:number;first:HTMLCanvasElement;second:HTMLCanvasElement}
export type Print={url:string;width:number;height:number;overlap:number;seams:Strip[];scale:number;px:number;py:number;plan:StitchPlan}
export type CaptureDeck={
  setRig:(r:Rig)=>void
  exposeSheet:(check:()=>void)=>Promise<HTMLCanvasElement>
}
export function releasePrint(photo:Print){
  URL.revokeObjectURL(photo.url)
  for(const s of photo.seams){s.first.width=0;s.second.width=0}
}

// The renderer lends one canvas per exposure. Copy only the narrow overlap
// needed by the loupe before taking the next shot. No second WebGL context.
export async function printSeries(deck:CaptureDeck,plan:StitchPlan,restore:Rig,signal:AbortSignal,progress:(s:string)=>void){
  const {vertical,base,step,count}=plan,gate=vertical?base.height:base.width
  const mm=printSize(plan),rigs=placements(plan)
  const result=document.createElement('canvas'),ctx=result.getContext('2d')!
  const seams:Strip[]=[]
  const check=()=>signal.throwIfAborted()
  let scale=0,cross=0,half=0
  try{
    for(const [i,r] of rigs.entries()){
      check()
      progress('正在拍摄第 '+(i+1)+' 张，共 '+count+' 张')
      deck.setRig(r)
      const image=await deck.exposeSheet(check)
      check()
      const length=vertical?image.height:image.width,across=vertical?image.width:image.height
      if(!i){
        scale=length/gate;cross=across
        result.width=vertical?cross:Math.round(mm.width*scale)
        result.height=vertical?Math.round(mm.height*scale):cross
        half=Math.min(100,Math.floor(mm.overlap*scale*.5)-1,Math.floor(across/2))
        if(half<2)throw Error('接片重叠不足')
        for(let j=0;j<count-1;j++)seams.push({at:Math.round((gate/2+(j+.5)*step)*scale),
          first:document.createElement('canvas'),second:document.createElement('canvas')})
      }
      if(cross!==across||scale!==length/gate)throw Error('取景尺寸已改变')
      const offset=Math.round(i*step*scale)
      for(const [j,seam] of seams.entries()){
        if(j!==i-1&&j!==i)continue
        const strip=j===i?seam.first:seam.second
        strip.width=vertical?cross:half*2;strip.height=vertical?half*2:cross
        const start=seam.at-half-offset
        strip.getContext('2d')!.drawImage(image,vertical?0:-start,vertical?-start:0)
      }
      const start=i?seams[i-1].at:0
      ctx.save();ctx.beginPath()
      ctx.rect(vertical?0:start,vertical?start:0,result.width,result.height)
      ctx.clip()
      ctx.drawImage(image,vertical?0:offset,vertical?offset:0)
      ctx.restore()
    }
  }finally{
    // Restore the exact pre-exercise rig, including tilt state and zoom.
    if(!signal.aborted)deck.setRig(restore)
  }
  check()
  const blob=await new Promise<Blob|null>(done=>result.toBlob(done,'image/png'))
  check()
  if(!blob)throw Error('无法生成接片')
  return {...mm,url:URL.createObjectURL(blob),seams,scale,px:result.width,py:result.height,plan}
}
