import {useEffect,useLayoutEffect,useRef,useState,type PointerEvent,type CSSProperties} from 'react'
import {Download,X} from 'lucide-react'
import type {Rig} from './optics'
import {seamSample,type Probe,type StitchPlan} from './stitch-plan'
import {printSeries,releasePrint,type CaptureDeck,type Print} from './stitch-print'
import './stitch-review.css'

type Props={deck:CaptureDeck;probe:Probe;plan:StitchPlan;restore:Rig;close:()=>void;technical?:boolean}
const distance=(d:number)=>d<1000?d.toFixed(0)+' mm':(d/1000).toFixed(2)+' m'
const mode=(fixed:boolean)=>fixed?'固定镜头':'固定机身'

function Inspect({print,probe}:{print:Print;probe:Probe}){
  const {plan,px,py,seams}=print,{vertical:v,count}=plan
  const [seam,select]=useState(0),[position,move]=useState(.5),[layer,look]=useState(2)
  const glass=useRef<HTMLCanvasElement>(null)
  const strip=seams[seam],size=v?strip.first.height:strip.first.width
  const span=v?px:py,axis=v?py:px
  const along=Math.max(size/2,Math.min(span-size/2,Math.round(position*span)))
  const offset=along-size/2
  // Intersect the high-detail geometry only when the user settles on a patch.
  const [sample,report]=useState<ReturnType<typeof seamSample>>()
  useEffect(()=>{
    report(undefined)
    const timer=setTimeout(()=>report(seamSample(plan,seam,along/span,probe)),95)
    return ()=>clearTimeout(timer)
  },[plan,seam,along,span,probe])
  const names=v?(count===3?['上片','中片','下片']:['上片','下片']):(count===3?['左片','中片','右片']:['左片','右片'])
  useLayoutEffect(()=>{
    const ctx=glass.current!.getContext('2d')!
    ctx.clearRect(0,0,size,size)
    ctx.drawImage(layer===1?strip.second:strip.first,v?-offset:0,v?0:-offset)
    if(layer===2){
      ctx.globalAlpha=.5
      ctx.drawImage(strip.second,v?-offset:0,v?0:-offset)
      ctx.globalAlpha=1
    }
  },[layer,strip,offset,size,v])
  function inspect(e:PointerEvent<HTMLDivElement>){
    const rect=e.currentTarget.getBoundingClientRect(),u=(e.clientX-rect.left)/rect.width,t=(e.clientY-rect.top)/rect.height
    const at=(v?t:u)*axis
    select(seams.length===1||Math.abs(at-seams[0].at)<=Math.abs(at-seams[1].at)?0:1)
    move(Math.max(0,Math.min(1,v?u:t)))
  }
  const a=strip.at
  return <div className="seam-grid">
    <div className="seam-full">
      <div className="seam-print" style={{aspectRatio:px/py,'--photo-ratio':px/py,width:'min(100%,'+(px/py*56)+'dvh)'} as CSSProperties}
        onPointerDown={e=>{if(e.isPrimary){e.currentTarget.setPointerCapture(e.pointerId);inspect(e)}}}
        onPointerMove={e=>{if(e.currentTarget.hasPointerCapture(e.pointerId))inspect(e)}}>
        <img src={print.url} alt="按位移拼合的实拍画面" draggable={false}/>
        {seams.map((s,i)=><i key={i} data-on={i===seam} style={v?{top:100*s.at/py+'%',width:'100%'}:{left:100*s.at/px+'%',height:'100%'}}/>)}
        <span style={{left:100*((v?along:a)-size/2)/px+'%',top:100*((v?a:along)-size/2)/py+'%',width:100*size/px+'%',height:100*size/py+'%'}}/>
      </div>
      <p>{print.width.toFixed(1)} × {print.height.toFixed(1)} mm　相邻重叠 {print.overlap.toFixed(1)} mm</p>
    </div>
    <div className="seam-reader">
      <div className="seam-choose">
        {seams.length===1?<b>接缝放大</b>:seams.map((_,i)=><button key={i} aria-pressed={i===seam} onClick={()=>select(i)}>{(v?['上','下']:['左','右'])[i]}接缝</button>)}
      </div>
      <canvas ref={glass} className="seam-crop" aria-label="同一重叠区域的两次取景" width={size} height={size}/>
      <div className="seam-options">{[names[seam],names[seam+1],'叠看'].map((name,j)=>
        <button key={j} onClick={()=>look(j)} aria-pressed={layer===j}>{name}</button>)}</div>
      <label className="seam-position">{v?'左右':'上下'}移动
        <input type="range" aria-label="沿接缝移动" min={0} max={1000} value={Math.round(1000*position)} onChange={e=>move(+e.target.value/1000)}/>
      </label>
      <div className="seam-stats">{sample===undefined?'正在测距…':sample?<><span>轴向距离 {distance(sample.depth)}</span>
        <b>预计错位 {sample.offset.toFixed(2)} mm · {(print.scale*sample.offset).toFixed(1)} px</b></>:<span>这里没有可测距的实物</span>}</div>
    </div>
  </div>
}

export function StitchReview({deck,probe,plan,restore,close,technical}:Props){
  const ref=useRef<HTMLDialogElement>(null),results=useRef(new Map<boolean,Print>())
  const controller=useRef(new AbortController()),inFlight=useRef(false)
  const [view,show]=useState<Print|null>(null),[busy,status]=useState('准备拍摄…'),[failed,fail]=useState(false)
  const {count,vertical,step}=plan
  const reach=(count-1)*step/2,fixed=view?.plan.fixed??plan.fixed
  async function take(next:boolean){
    const cached=results.current.get(next)
    if(cached){show(cached);fail(false);return}
    const {signal}=controller.current
    inFlight.current=true
    fail(false)
    try{
      const print=await printSeries(deck,{...plan,fixed:next},restore,signal,status)
      if(signal.aborted){releasePrint(print);return}
      results.current.set(next,print)
      show(print)
    }catch{if(!signal.aborted)fail(true)}
    finally{inFlight.current=false;if(!signal.aborted)status('')}
  }
  useEffect(()=>{
    const dlg=ref.current!,prints=results.current
    dlg.showModal()
    void take(plan.fixed)
    return ()=>{
      controller.current.abort()
      if(inFlight.current)deck.setRig(restore)
      prints.forEach(releasePrint);prints.clear()
      dlg.close()
    }
  },[])
  return <dialog ref={ref} className="stitch-review" aria-label="接片预览" onCancel={close}>
    <section>
      <div className="seam-title"><h2>{count===3?'三张接片':'两张接片'} · {vertical?'上下':'左右'}各 {reach.toFixed(1)} mm</h2>
        <button aria-label="关闭接片" onClick={close}><X size={19}/></button></div>
      <div className="seam-modes">
        {[true,false].map(lock=><button key={String(lock)} aria-pressed={lock===fixed}
          disabled={!!busy} onClick={()=>take(lock)}>{lock?'固定镜头 · 移后背':'固定机身 · 移镜头'}</button>)}
      </div>
      {busy&&<div role="status" className="seam-busy">{busy}</div>}
      {view&&<div hidden={!!busy}><Inspect print={view} probe={probe}/></div>}
      {failed&&<p role="alert">拍摄中断了。请保持窗口大小不变，再选一种拍法重试。</p>}
      <div className="seam-foot">
        <div>
          <p>沿虚线拖动选框，对照两张原片。{fixed?'镜头不动，近景和远景都应重合。':'入瞳随镜头移动，越近的物体越容易错开。'}</p>
          <small>假设远处对齐，按第一张选框中心的物距估算片上偏移和成片像素差。未计遮挡、畸变和像素取整。
            {technical?'固定机身仅作原理对照，这台技术相机实际移动后背。':restore.digital?'固定镜头需支架或反向补偿。':''}</small>
        </div>
        {view&&!busy&&<a href={view.url} download={'暗箱-接片-'+mode(fixed)+'-'+reach.toFixed(1)+'mm.png'}><Download size={15}/>保存接片</a>}
      </div>
    </section>
  </dialog>
}
