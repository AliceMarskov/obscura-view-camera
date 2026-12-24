import {useEffect,useLayoutEffect,useMemo,useRef,useState,type PointerEvent as Pointer} from 'react'
import {createRoot} from 'react-dom/client'
import {EditionMenu} from '../EditionMenu'
import {useLoadState,PreviewLabel,MissingAsset,OpeningView} from '../LoadFeedback'
import {Aperture,BookOpen,Camera,Check,Columns2,Download,Focus,GalleryHorizontalEnd,Grid3x3,Info,RotateCcw,RotateCw,ScanLine,X} from 'lucide-react'
import {StudyManual} from './StudyManual'
import {StudyView} from './view'
import {placement} from './placement'
import {createViewRenderer} from '../ground-glass'
import {coastTerrainReady,openCoast,prepareCoastTerrain} from '../coast-terrain'
import type {CoastOpening} from '../scenes/coast'
import {waitForAssetGroup} from '../navigation'
import {scenePresets,type SceneId} from '../scenes'
import {filmWindow,panFilmWindow,screenToFilm,type FilmPoint,type LoupeZoom} from '../focus-feedback'
import {Dial,type DialProps} from '../Dial'
import {anchorMargin,basePose,fitPose,fixedLens,focusAtPoint,focusMinimum,framingBand,makeRig,meter,stations,studyPlan,toIdeal,type Pose} from './model'
import {lenses,systems,type System,type Lens} from './profiles'
import {Coverage,Measurements,family,risk,sign} from './measurements'
import {StitchReview} from '../StitchReview'
import {CompareReadings} from './CompareReadings'
import './study.css'

type Setting='shift'|'tilt'|'focus'|'aperture'|'x'|'y'|'z'|'pitch'|'yaw'
type Photo={frames:{clean:HTMLCanvasElement;peaking:HTMLCanvasElement};caption:string;zoom:LoupeZoom;pose:Pose;lens:Lens;center:FilmPoint;station:typeof stations[number]}
type Drag={id:number;x:number;y:number;center:FilmPoint;moved:boolean;pitch:number;yaw:number}
const zero={x:0,y:0}
const settings:Record<Setting,string>={shift:'移轴',tilt:'倾斜',focus:'物距',aperture:'光圈',x:'左右',y:'高度',z:'前后',pitch:'俯仰',yaw:'偏航'}
const controls:Setting[]=['shift','tilt','focus','aperture']
const movement:Setting[]=['y','z','x','pitch','yaw']
document.documentElement.dataset.runningEdition='obscura-shift-study'
const startArgs=new URLSearchParams(location.hash.slice(1))
// Following a second trial link in this tab may change only the fragment.
// Restart the entry loader so the right offline asset group is opened too.
window.addEventListener('hashchange',()=>{
  const requested=new URLSearchParams(location.hash.slice(1))
  if(['scene','station','lens'].some(k=>requested.has(k)))location.reload()
})
const openingStation=stations.find(s=>s.scene===startArgs.get('scene')&&s.name===startArgs.get('station'))
  ??stations.find(s=>s.scene===startArgs.get('scene'))??stations[0]
const firstLens=lenses.find(l=>l.id===startArgs.get('lens'))??lenses[0]
function openingPose(){
  const p=basePose(openingStation)
  for(const key of ['shift','pitch','tilt','aperture','y','z','focus'] as const){
    const value=startArgs.get(key)
    if(!value||!Number.isFinite(+value))continue
    if(key==='pitch'&&Math.abs(+value)>60||key==='focus'&&(+value<=0||+value>5000))continue
    if(key==='y'&&(+value<.45||+value>3.2||openingStation.scene!=='coast-station'))continue
    if(key==='z'&&(+value<2||+value>40||openingStation.scene!=='coast-station'))continue
    p[key]=+value
  }
  return fitPose(p,firstLens)
}
const fmt=(n:number,d=2)=>Number(n.toFixed(d)).toString()
const names:Record<SceneId,string>={'coast-station':'科德角',weighbridge:'地磅房','lamp-workshop':'修灯铺'}
function StaticView({photo,grid,peak}:{photo:Photo;grid:boolean;peak:boolean}){
  const ref=useRef<HTMLDivElement>(null)
  const canvas=peak?photo.frames.peaking:photo.frames.clean
  useLayoutEffect(()=>{
    const container=ref.current!
    container.replaceChildren(canvas)
    return ()=>canvas.remove()
  },[canvas])
  const ratio=canvas.width/canvas.height
  return <div className="bay saved">
    <div className="frame" style={{aspectRatio:ratio,width:`min(100cqw, ${100*ratio}cqh)`}}>
      <div ref={ref}/>{grid&&<div className="grid"/>}
    </div>
    <label>A · {photo.caption} · {photo.zoom}×</label>
  </div>
}

function App(){
  const [station,setStation]=useState(openingStation)
  const scene=station.scene
  const [l,setLens]=useState(firstLens)
  const [p,setPose]=useState(openingPose)
  const [booted,boot]=useState(false),[loading,load]=useState(true),[error,fail]=useState('')
  const [busy,work]=useState(''),[tip,showTip]=useState(''),[info,showInfo]=useState(false)
  const [grid,setGrid]=useState(false),[peak,setPeak]=useState(false)
  const [zoom,setZoom]=useState<LoupeZoom>(1),[center,setCenter]=useState(zero)
  const [setting,choose]=useState<Setting>('shift')
  const [pin,setPin]=useState<Photo|null>(null),[compare,showCompare]=useState(false)
  const [panorama,setPanorama]=useState(false)
  const [manual,showManual]=useState(false)
  const [readingPair,readPair]=useState(false)
  const [ready,setReady]=useState(false)
  const bench=useRef<StudyView|null>(null),glass=useRef<HTMLCanvasElement>(null)
  const drag=useRef<Drag|null>(null)
  const positionInfo=useMemo(()=>booted&&!loading?placement(scene,p):null,[booted,loading,scene,p])
  const rig=useMemo(()=>makeRig(p,l),[p,l])
  const m=meter(p,l),edge=anchorMargin(p,l,station)
  const band=useMemo(()=>framingBand(p,l,station),[p,l,station])
  const tech=l.system==='technical',fixed=fixedLens(p,l),vertical=p.axis==='vertical'
  const heightOffset=scene==='lamp-workshop'?.945:0
  const disabled=!!busy||loading||!booted||!!error
  const assets=useLoadState()
  const waiting=disabled||assets.preview||!!assets.missing.length
  const position=movement.includes(setting)
  const aspect=rig.width/rig.height
  const uiStatus=error||busy||(loading?'正在准备场景…':!ready&&!assets.preview?'正在成像…':'')
  const zoomLabel=zoom+'×'
  const base=basePose(station)
  const caption=l.name+'  ·  '+(vertical?'竖移 ':'横移 ')+sign(p.shift)+' mm  ·  f/'+p.aperture
    +(fixed?' · 固定镜头':' · 固定机身')+(p.tilt?' · '+(p.swing?'摆动':'倾斜')+sign(p.tilt,2)+'°':'')+(p.pitch?' · 俯仰 '+sign(p.pitch)+'°':'')
    +(p.y!==base.y?' · 高 '+fmt(p.y+heightOffset)+' m':'')+(p.z!==base.z?' · 前后 '+fmt(p.z)+' m':'')
  const selected=setting==='tilt'&&!l.tilt?'shift':setting

  useEffect(()=>{
    let active=true
    async function start(){
      const coast:CoastOpening={}
      await waitForAssetGroup(openingStation.scene)
      if(!active)return
      let renderer:ReturnType<typeof createViewRenderer>|undefined
      try{
        if(openingStation.scene==='coast-station'){
          renderer=await openCoast(glass.current!,coast,()=>active)
        }
        if(!active)return
        const safe=placement(openingStation.scene,p).pose
        const initial=makeRig(safe,l)
        const b=new StudyView(glass.current!,initial,renderer)
        renderer=undefined
        bench.current=b
        await b.open(openingStation.scene,initial,coast)
        if(!active)return
        if(safe!==p)showTip('已将机位调整至可拍摄范围')
        setPose(safe)
        load(false)
        boot(true)
      }finally{renderer?.dispose()}
    }
    start().catch(e=>{console.error(e);fail('启动失败。请用支持 WebGL 2 的浏览器打开。')})
    const observer=new MutationObserver(()=>setReady(glass.current?.dataset.converged==='true'))
    observer.observe(glass.current!,{attributes:true,attributeFilter:['data-converged']})
    return ()=>{active=false;observer.disconnect();bench.current?.dispose()}
  },[])
  useEffect(()=>{bench.current?.setRig(rig)},[rig,booted])
  useEffect(()=>{bench.current?.film.setLoupe(zoom,center)},[zoom,center,booted])
  useEffect(()=>{bench.current?.film.setPeaking(peak)},[peak,booted])
  useEffect(()=>{
    if(!tip)return
    const t=setTimeout(()=>showTip(''),3500)
    return ()=>clearTimeout(t)
  },[tip])
  function magnify(z:LoupeZoom){
    if(z!==1&&waiting)return
    setZoom(z)
    setCenter(z===1?zero:filmWindow(rig,z,center))
  }
  function update(changes:Partial<Pose>){
    const next=fitPose({...p,...changes},l)
    const safe=placement(scene,next).pose
    if(safe.y!==next.y)showTip('已调整高度，镜心与地面或台面保持间距')
    else if(safe.z!==next.z||safe.x!==next.x)showTip('已到安全机位边界')
    setPose(safe)
  }
  function pickLens(next:Lens){
    if(l.id===next.id)return
    showTip('')
    const q=fitPose(p,next)
    if(q.shift!==p.shift)showTip('按新机构行程限位到 '+sign(q.shift)+' mm')
    else if(q.focus!==p.focus)showTip('已调到这支镜头的近摄限位')
    else if(q.tilt!==p.tilt||q.aperture!==p.aperture)showTip('已按镜头可用档位调整')
    setPose(q);setLens(next)
    if(selected==='tilt'&&!next.tilt)choose('shift')
  }
  function pickSystem(system:System){
    if(system===l.system)return
    const options=lenses.filter(a=>a.system===system)
    pickLens(options.reduce((a,b)=>Math.abs(a.f-l.f)<=Math.abs(b.f-l.f)?a:b))
  }
  async function visit(s:typeof station){
    if(disabled)return
    showTip('')
    let q=fitPose({...basePose(s),portrait:p.portrait,profile:p.profile,lockLens:p.lockLens},l)
    if(s.scene!==scene){
      load(true)
      try{
        await waitForAssetGroup(s.scene)
        if(s.scene==='coast-station'&&!coastTerrainReady())await prepareCoastTerrain()
        if(!bench.current)return
        q=placement(s.scene,q).pose
        await bench.current.open(s.scene,makeRig(q,l))
        load(false)
        setPin(null);showCompare(false)
      }catch(e){console.error(e);fail('切换场景失败，请重新打开文件。');return}
    }
    setStation(s);setPose(q);magnify(1);choose('shift')
  }
  function pinA(){
    const film=bench.current?.film
    if(!ready||waiting||!film?.available||film.pending)return
    showTip('')
    setPin({frames:film.snapshot(),caption,zoom,pose:p,lens:l,center,station})
    showCompare(true)
  }
  function restore(){
    if(!pin)return
    setLens(pin.lens);setPose(pin.pose);setZoom(pin.zoom);setStation(pin.station)
    setCenter(pin.center);choose('shift');showCompare(false)
  }
  async function save(){
    if(waiting)return
    work('正在输出整幅…')
    try{
      const a=document.createElement('a')
      a.download='暗箱-'+names[scene]+'-'+l.id+'-'+p.axis+'-'+p.shift+'mm-f'+p.aperture+'.png'
      a.href=await bench.current!.capturePrint()
      a.click()
    }catch{showTip('本次取景被中断，请重试。')}finally{work('')}
  }
  function runStitch(){
    if(!bench.current||waiting)return
    if(p.tilt||!p.shift){showTip('先把倾斜归零，选一个非零的移轴量。');return}
    setPanorama(true)
  }
  function changeValue(k:Setting,v:number){
    if(k==='y')v-=heightOffset
    if(k==='tilt'&&l.system==='adapted'&&v!==0){update({tilt:v,shift:0});return}
    update({[k]:v})
  }
  function controlsFor(k:Setting):DialProps{
    const dial={name:settings[k],en:'',value:p[k],unit:'°',lo:-30,hi:30,step:.1,resetValue:base[k],
      change:(v:number)=>changeValue(k,v)}
    switch(k){
      case 'shift':return {...dial,name:vertical?'上下移轴':'左右移轴',unit:'mm',lo:-l.shift,hi:l.shift,resetValue:0}
      case 'tilt':return {...dial,name:p.swing?'镜头摆动':'镜头倾斜',lo:-l.tilt,hi:l.tilt,step:.05}
      case 'aperture':return {...dial,unit:'f/',lo:l.open,hi:l.stops.at(-1)!,steps:l.stops,resetValue:8}
      case 'focus':return {...dial,unit:'m',value:p.focus,
        lo:focusMinimum(l),hi:Math.max(Math.ceil(Number.isFinite(p.focus)?p.focus:0),scene==='coast-station'?80:scene==='weighbridge'?25:3),
        step:scene==='lamp-workshop'?.001:.01,resetValue:Math.max(base.focus,focusMinimum(l))}
      case 'pitch':return {...dial,lo:-60,hi:60}
      case 'yaw':return {...dial,lo:-180,hi:180}
      default:{
        const [lo,hi]=positionInfo?.limits[k]??[-15,40]
        return {...dial,unit:'m',lo,hi,step:.01,value:p[k]+(k==='y'?heightOffset:0),
          resetValue:base[k]+(k==='y'?heightOffset:0)}
      }
    }
  }
  function reframe(level:boolean){
    const aim=p.pitch+Math.atan(m.y/rig.extension)*180/Math.PI
    const rise=level?rig.extension*Math.tan(aim*Math.PI/180):0
    if(level&&Math.abs(rise)>l.shift)showTip('匹配原中心需 '+sign(rise)+' mm，已到行程端点。')
    update({axis:'vertical',shift:rise,pitch:level?0:Math.max(-60,Math.min(60,aim))})
    choose(level?'shift':'pitch')
  }
  function pointerDown(e:Pointer<HTMLDivElement>){
    if(disabled||e.button!==0||!e.isPrimary)return
    e.currentTarget.setPointerCapture(e.pointerId)
    drag.current={id:e.pointerId,x:e.clientX,y:e.clientY,center,moved:false,pitch:p.pitch,yaw:p.yaw}
  }
  function pointerMove(e:Pointer<HTMLDivElement>){
    const d=drag.current
    if(!d||d.id!==e.pointerId||disabled)return
    const dx=e.clientX-d.x,dy=e.clientY-d.y,rect=e.currentTarget.getBoundingClientRect()
    if(!d.moved&&Math.hypot(dx,dy)<4)return
    d.moved=true
    if(zoom>1)setCenter(panFilmWindow(rig,zoom,filmWindow(rig,zoom,d.center),dx/rect.width,dy/rect.height,true))
    else update({pitch:Math.max(-60,Math.min(60,d.pitch+dy*m.vertical/rect.height)),
      yaw:Math.max(-180,Math.min(180,d.yaw+dx*m.horizontal/rect.width))})
  }
  function pointerUp(e:Pointer<HTMLDivElement>){
    const d=drag.current
    if(!d||d.id!==e.pointerId)return
    drag.current=null
    if(d.moved||waiting)return
    const box=e.currentTarget.getBoundingClientRect()
    const pt=screenToFilm(filmWindow(rig,zoom,center),(e.clientX-box.left)/box.width,(e.clientY-box.top)/box.height)
    const hit=bench.current?.pickFilm(toIdeal(rig,pt))
    if(!hit){showTip('这里没有可测距的实体');return}
    const distance=focusAtPoint(rig,hit)
    if(distance===null){showTip('当前倾斜下，焦面无法到达这里');return}
    const v=Math.round(distance*1000)/1000
    update({focus:v});choose('focus');setCenter(filmWindow(rig,zoom===1?2:zoom,pt))
    showTip(v<focusMinimum(l)?'物体太近，已停在最近对焦处':'已对焦 · '+v.toFixed(3)+' m')
  }
  const quick=[0,3,5,8,10,15,18].filter(v=>v<=l.shift)
  const title=(k:Setting)=>k==='shift'?(vertical?'竖移':'横移'):k==='tilt'?(p.swing?'摆动':'倾斜'):settings[k]
  const showValue=(k:Setting)=>{
    if(k==='aperture')return 'f/'+p.aperture
    if(k==='focus')return Number.isFinite(p.focus)?fmt(p.focus,3)+' m':'∞'
    if(k==='shift')return sign(p.shift)+' mm'
    if(k==='tilt'||k==='pitch'||k==='yaw')return sign(p[k],2)+'°'
    return fmt(p[k]+(k==='y'?heightOffset:0))+' m'
  }
  const marginText=edge&&(edge.side<0?'在画面侧边外':edge.bottom<0?'在画面下方':edge.top<0?'超出 '+(-edge.top).toFixed(1)+' mm':'余量 '+edge.top.toFixed(1)+' mm')
  return <main>
    {(loading||!assets.preview)&&<MissingAsset state={assets}/>}
    <header className="mast">
      <h1 className="edition-brand"><Aperture size={24}/>暗箱 <em>移轴对照</em><EditionMenu scene={scene}/></h1>
      <div className="location">
        <select aria-label="场景" value={scene} disabled={disabled} onChange={e=>visit(stations.find(s=>s.scene===e.target.value)!)}>
          {scenePresets.map(s=><option key={s.id} value={s.id}>{names[s.id]}</option>)}
        </select>
        <select aria-label="拍摄机位" value={station.name} disabled={disabled} onChange={e=>visit(stations.find(s=>s.name===e.target.value)!)}>
          {stations.filter(s=>s.scene===scene).map(s=><option key={s.name}>{s.name}</option>)}
        </select>
      </div>
      <div className="actions">
        <button onClick={()=>showInfo(true)}><Info/>镜头资料</button>
        <button aria-label="试拍手册" title="试拍手册 · Field guide" onClick={()=>showManual(true)}><BookOpen/><span>手册</span></button>
        <button onClick={save} disabled={waiting} aria-label="保存整幅 PNG"><Download/><span>保存整幅</span></button>
      </div>
    </header>
    <div className="workspace">
      <section className="view">
        <div className="viewhead">
          {compare&&pin?<button className="pair-readings" onClick={()=>readPair(true)} disabled={waiting}>对照读数</button>:<span>{family(l)}</span>}
          <div className="row">
            <button disabled={!ready||waiting} onClick={pinA}><Camera/>{pin?'更新 A':'留作 A'}</button>
            {pin&&<><button disabled={disabled} aria-pressed={compare} onClick={()=>showCompare(!compare)}><Columns2/>{compare?'单幅':'对照'}</button>
             <button disabled={disabled} onClick={restore}>调回 A</button><button aria-label="清除 A" disabled={disabled} onClick={()=>{setPin(null);showCompare(false)}}><X/></button></>}
          </div>
        </div>
        <div className={'stage'+(compare&&pin?' split':'')}>
          {compare&&pin&&<StaticView photo={pin} grid={grid} peak={peak}/>}
          <div className="bay live">
            <div className="frame" style={{aspectRatio:aspect,width:`min(100cqw, ${100*aspect}cqh)`}}
                onPointerDown={pointerDown} onPointerMove={pointerMove} onPointerUp={pointerUp}
                onLostPointerCapture={()=>{drag.current=null}} onPointerCancel={()=>{drag.current=null}}>
              <canvas ref={glass} aria-label="三维实景取景"/>
              {!loading&&<PreviewLabel state={assets}/>}
              {grid&&<div className="grid"/>}
              {tip&&<p className="notice" role="status">{tip}</p>}
            </div>
            {compare&&pin&&<label>B · {caption} · {zoomLabel}</label>}
            {uiStatus&&<div role="status" className={disabled?'loader':'rendering'}>{loading&&!error?
              <OpeningView state={assets} name={booted?'正在切换场景':names[scene]}/>:uiStatus}</div>}
          </div>
        </div>
        <div className="tools">
          <div className="row">{([1,2,4] as const).map(z=><button key={z} disabled={waiting} aria-pressed={zoom===z} onClick={()=>magnify(z)}>{z}×</button>)}</div>
          <small>{assets.preview?'拖动调整朝向 · 细节就绪后可对焦':zoom===1?'点选对焦 · 拖动画面调整朝向':'拖动查看细节 · 点选对焦'}</small>
          <div className="row">
            <button aria-pressed={peak} disabled={waiting} onClick={()=>setPeak(!peak)}><Focus/>峰值</button>
            <button aria-pressed={grid} onClick={()=>setGrid(!grid)}><Grid3x3/>网格</button>
            <button disabled={disabled} onClick={()=>{update({portrait:!p.portrait});magnify(1)}}><RotateCw/>{p.portrait?'竖幅':'横幅'}</button>
          </div>
        </div>
        <div className="readings">
          <div><small>等效焦距</small><b>{m.eq.toFixed(1)} mm</b></div>
          <div><small>水平 × 垂直</small><b>{m.horizontal.toFixed(1)}° × {m.vertical.toFixed(1)}°</b></div>
          <div><small>机身俯仰</small><b>{sign(p.pitch)}°</b></div>
          <div>{edge?<><small>{station.subject} · 片上</small><b className={edge.top<0||edge.side<0?'warn':''}>{marginText}</b></>:
            <><small>物距</small><b>{showValue('focus')}</b></>}</div>
        </div>
      </section>
      <aside>
       <fieldset disabled={disabled}>
        <section className="kits">
          <div className="line"><h2>机身与镜头</h2><button onClick={()=>visit(station)}><RotateCcw/>复位</button></div>
          <div className="systems">{(Object.keys(systems) as System[]).map(id=>
            <button key={id} aria-pressed={l.system===id} onClick={()=>pickSystem(id)}>
              <small>{id==='technical'?'CFV 100C':'GFX'}</small>{systems[id]}
            </button>)}</div>
          <div className="options">{lenses.filter(s=>s.system===l.system).map(v=>
            <button key={v.id} aria-pressed={l.id===v.id} onClick={()=>pickLens(v)}>{v.short}</button>)}</div>
          <button className="lens-title" onClick={()=>showInfo(true)}>{l.name}<Info/></button>
        </section>
        <section className="control">
          <div className="switches">
            <button aria-pressed={!position} onClick={()=>choose('shift')}>镜头调节</button>
            <button aria-pressed={position} onClick={()=>choose('y')}>移动机位</button>
          </div>
          <div className={'keys'+(position?' move':'')}>
            {(position?movement:controls).map(k=><button key={k} disabled={k==='tilt'&&!l.tilt||k==='focus'&&waiting} aria-pressed={selected===k} onClick={()=>choose(k)}>
              <small>{title(k)}</small><b>{k==='tilt'&&!l.tilt?'无组件':showValue(k)}</b>
            </button>)}
          </div>
          <div className="drive-panel">
            {selected==='focus'&&!Number.isFinite(p.focus)?
              <button className="at-infinity" onClick={()=>update({focus:base.focus})}>∞ 已对焦至无穷远 · 返回手动调焦</button>:
              <Dial key={l.id+selected} {...controlsFor(selected)}/>}
          </div>
          {selected==='shift'&&<>
            <div className="options shifts">{quick.map(s=><button key={s} aria-pressed={Math.abs(p.shift)===s} onClick={()=>update({shift:p.shift<0?-s:s})}>{s}</button>)}
              <button title="移轴方向反转" onClick={()=>update({shift:-p.shift})}>±</button></div>
            <div className="row axes">
              <button aria-pressed={vertical} onClick={()=>update({axis:'vertical'})}>竖移</button>
              <button aria-pressed={!vertical} onClick={()=>update({axis:'horizontal'})}>横移</button>
              {!tech&&<button className="lock" aria-pressed={fixed} onClick={()=>update({lockLens:!p.lockLens})}>{fixed&&<Check/>}固定镜头</button>}
              {tech&&<small>镜头固定 · 移动后背</small>}
            </div>
          </>}
          {selected==='tilt'&&<><div className="options"><button aria-pressed={!p.swing} onClick={()=>update({swing:false})}>俯仰</button>
            <button aria-pressed={p.swing} onClick={()=>update({swing:true})}>摆动</button><button onClick={()=>update({tilt:0})}>归零</button></div>
            {l.system==='adapted'&&<small>转接环反向需转 180°。倾斜与平移单独试拍，切换时另一项归零。</small>}</>}
          {selected==='focus'&&<div className="options">
            <button onClick={()=>update({focus:focusMinimum(l)})}>最近</button>
            <button onClick={()=>update({focus:station.focus})}>机位原焦点</button>
            <button aria-pressed={p.focus===Infinity} onClick={()=>update({focus:Infinity})}>无穷远</button>
          </div>}
          {selected==='aperture'&&<div className="options">{l.stops.map(f=><button aria-pressed={p.aperture===f} key={f} onClick={()=>update({aperture:f})}>{f}</button>)}</div>}
          {position&&<><div className="options"><button onClick={()=>update({pitch:0})}>调平</button>
            <button onClick={()=>update({y:p.y+.3})} disabled={!positionInfo||p.y+heightOffset>=positionInfo.limits.y[1]}>升高 30 cm</button>
            <button onClick={()=>update({x:base.x,y:base.y,z:base.z,pitch:base.pitch,yaw:base.yaw})}>回原位</button></div>
            <small>{positionInfo&&<>镜心离地约 {(p.y-positionInfo.ground).toFixed(2)} m · </>}高度按场景基准面计。前后数值减小即靠近主体。</small></>}
        </section>
        <section className="meter">
          <div className="coverage-row">
            <Coverage p={p} l={l}/>
            <div><small>所需像圈 · 平行时</small><strong>Ø {(2*m.radius).toFixed(2)} mm</strong>
            <p className={l.system==='adapted'&&Math.abs(p.shift)>m.sideLimit?'warn':''}>{risk(p,l)}</p></div>
          </div>
          <div className="line"><small>{fixed?'镜头固定':'机身固定'} · {vertical?'竖':'横'}移 ±{l.shift} mm</small>
            <button className="link" onClick={()=>showInfo(true)}>像场与曲线 ↗</button></div>
          {l.field&&<button className="profile" aria-pressed={p.profile} onClick={()=>update({profile:!p.profile})}>
            {p.profile?<Check/>:<ScanLine/>} {p.profile?(rig.digital?.illumination?'原厂畸变与照度':'原厂畸变 · 理想照度'):'理想直线投影'}</button>}
          {band&&<div className="line band"><small>塔尖与门槛同框<br/><b>{band.hint}</b></small>
            {band.pick!==null&&<button onClick={()=>{update({shift:band.pick!});choose('shift')}}>取中间值</button>}</div>}
        </section>
        <section className="comparisons">
          <div className="options">
            <button title="保持画面中心的方向，以整机俯仰代替竖移" disabled={!vertical||!!p.tilt} onClick={()=>reframe(false)}>改用俯仰</button>
            <button title="将相机调平，竖移到接近原画面中心的方向" disabled={!vertical||!!p.tilt} onClick={()=>reframe(true)}>调平移轴</button>
            <button disabled={waiting} onClick={runStitch}><GalleryHorizontalEnd/>三张接片</button>
          </div>
        </section>
       </fieldset>
      </aside>
    </div>
    {info&&<Measurements p={p} l={l} close={()=>showInfo(false)}/>}
    {manual&&<StudyManual close={()=>showManual(false)}/>}
    {readingPair&&pin&&<CompareReadings a={pin} b={{station,lens:l,pose:p,zoom}} close={()=>readPair(false)}
      match={({pose,station,zoom})=>{
        setPose(pose);setStation(station);setZoom(zoom);setCenter(pin.center)
        choose('shift');showTip('B 已回到 A 的机位');readPair(false)
      }}/>}
    {panorama&&bench.current&&<StitchReview deck={bench.current} plan={studyPlan(p,l)} restore={rig} technical={tech}
      probe={(r,t)=>bench.current?.pickFilm(toIdeal(r,t),r)??null} close={()=>setPanorama(false)}/>}
  </main>
}

createRoot(document.getElementById('root')!).render(<App/>)
