import type {StudyView} from './view'
import {makeRig,stitchData,type Pose} from './model'
import type {Lens} from './profiles'

/** Photograph three separate positions. Align by physical shift at infinity,
 * leaving the seams visible when the entrance pupil moves relative to the subject. */
export async function stitch(bench:StudyView,p:Pose,l:Lens,progress:(s:string)=>void){
  const s=Math.abs(p.shift)
  if(!s||p.tilt)throw new Error('接片需要非零移轴量和零倾斜。')
  const vertical=p.axis==='vertical',r=makeRig(p,l),gate=vertical?r.height:r.width
  const result=document.createElement('canvas'),ctx=result.getContext('2d')!
  let scale=1
  try{
    const order=vertical?[s,0,-s]:[-s,0,s]
    for(const [index,shift] of order.entries()){
      progress('接片取景 '+(index+1)+' / 3')
      bench.setRig(makeRig({...p,shift},l))
      const image=await bench.capture()
      if(index>0&&scale!==(vertical?image.height:image.width)/gate)throw new Error('三张画幅的采样尺寸应当相同。')
      if(index===0){
        scale=(vertical?image.height:image.width)/gate
        result.width=vertical?image.width:Math.round((gate+2*s)*scale)
        result.height=vertical?Math.round((gate+2*s)*scale):image.height
      }
      const offset=Math.round(index*s*scale)
      const start=index===0?0:Math.round((gate/2+(index-.5)*s)*scale)
      // Later frames overwrite from the middle of each overlap to the end.
      ctx.save()
      ctx.beginPath()
      ctx.rect(vertical?0:start,vertical?start:0,result.width,result.height)
      ctx.clip()
      ctx.drawImage(image,vertical?0:offset,vertical?offset:0)
      ctx.restore()
    }
    const d=stitchData(p,l)
    return {url:result.toDataURL('image/png'),width:d.width,height:d.height,overlap:d.overlap}
  }finally{
    bench.setRig(r)
  }
}
