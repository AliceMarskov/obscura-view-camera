import {useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent} from 'react'
import {createRoot} from 'react-dom/client'
import {initialScene,initialLesson,lessonScenes,type Lesson} from './scene-entry'
import {useLoadState,PreviewLabel,MissingAsset,OpeningView} from './LoadFeedback'
import {loadState} from './load-status'
import {EditionMenu} from './EditionMenu'
import {GraduationCap} from 'lucide-react'
import {FocusDrawing} from './FocusDrawing'
import {LessonControls,LessonMarks,LessonReadings} from './FocusLesson'
import {assess,focusTargets,desk,cord,type Pair,type Step,type Adjustment} from './lesson-focus'
import {course,CourseTitle,FieldLessons,lessonRig} from './FieldLessons'
import {perspective} from './lesson-rise'
import {RiseControls,RiseDrawing,RiseMarks,RiseReadings} from './RiseLesson'
import {Aperture, BookOpen, Box, Check, ChevronDown, Focus, Frame, GalleryHorizontalEnd, Grid2X2, Maximize2, Minus, Mountain, Plus, RotateCcw, RectangleHorizontal, RectangleVertical, Scan, Waves, Image as PrintIcon, Pin, X, Volume2, VolumeX} from 'lucide-react'
import {Bench, type Layers, type Standard, type View} from './bench'
import {createViewRenderer} from './ground-glass'
import {coastTerrainReady,openCoast,prepareCoastTerrain} from './coast-terrain'
import type {CoastOpening} from './scenes/coast'
import {scenePresets, lensPresets, type SceneId, type LensId} from './scenes'
import {onSceneryReady,sceneryIsReady} from './scenes/photographic'
import {sceneRig, rigForFraming, stationsFor, swapLens, extensionLimits, clampStep, lensById, lensFor, turnFilmBack, movementStep, type FramingId} from './equipment'
import {coastDetails,isCoastDetail} from './scenes/coast-framing'
import {castingStudy,previousDoorway,weighbridgeDesk} from './scenes/weighbridge'
import {measureOfficeOpening} from './scenes/weighbridge-window-light'
import {frames, focusPlane, signedAxisFocus, axisDepthOfField, coverage, cross, dot, length, type Movement, type Rig} from './optics'
import {filmWindow, screenToFilm, panFilmWindow, type FilmPoint, type FilmWindow, type LoupeZoom} from './focus-feedback'
import {InstrumentPanel, type ControlTab} from './InstrumentPanel'
import {FieldManual} from './FieldManual'
import {StitchPanel} from './StitchPanel'
import {StitchReview} from './StitchReview'
import {fieldPlan} from './stitch-plan'
import {ScreenGrid} from './ScreenGrid'
import {calibrationLink,entrySelection,rememberScene,startsUpright,preference,rememberPreference,sharedFiles,waitingForAssetGroup,waitForAssetGroup} from './navigation'
import {ContactProof} from './ContactProof'
import {opticalLines} from './depth-geometry'
import {soundEnabled,setSoundEnabled,mechanicalSound} from './sound'
import './style.css'

document.documentElement.dataset.runningEdition='obscura-large-format'
const entry=entrySelection()
// Normal launches, including file://, always open the photographic workbench.
const startLesson=initialLesson(location.search)
const startingScene:SceneId=initialScene('large-format',location.search,entry.scene)
if(startingScene==='weighbridge'&&document.documentElement.hasAttribute('data-office-study'))measureOfficeOpening()
const startingFraming=!startLesson&&startingScene==='coast-station'&&isCoastDetail(entry.shot)?entry.shot:undefined
const startingDetail=startingFraming?coastDetails[startingFraming]:undefined
const zero:FilmPoint={x:0,y:0}
const viewNames:Record<View,string>={perspective:'环境全景',detail:'相机特写',side:'光路侧视',top:'俯视'}
const meters=(v:number)=>Number.isFinite(v)?(v/1000).toFixed(v<10000?2:1):'∞'
type Drag={id:number; x:number; y:number; width:number; height:number; start:FilmWindow; moved:boolean}

function App(){
  const [sceneId,setSceneId]=useState<SceneId>(startingScene)
  const [stationFraming,setStationFraming]=useState<FramingId|undefined>(startingFraming)
  const [rig,setRig]=useState(()=>startLesson?lessonRig(startLesson,1):startingFraming?rigForFraming(startingScene,startingFraming):sceneRig(startingScene))
  const [kind,selectKind]=useState<Lesson>(startLesson??'focus')
  const focusAxis=kind==='swing'?'swing':'tilt'
  const [lesson,teach]=useState<Step|null>(startLesson?1:null)
  const lessonRef=useRef({kind,lesson})
  lessonRef.current={kind,lesson}
  const [targets,retarget]=useState<Pair>(()=>focusTargets(focusAxis))
  const [guides,showGuides]=useState(true)
  const [picking,pick]=useState<number|null>(null),[problem,report]=useState('')
  const [display,displayAs]=useState<'photo'|'diagram'|'model'>('photo')
  const [tracking,track]=useState<number|'dual'|null>(null)
  const returnFromLesson=useRef<null|(()=>Promise<void>)>(null)
  const stations=stationsFor(sceneId)
  const lens=lensFor(rig)
  const [tab,setTab]=useState<ControlTab>(startingDetail?.wideOpen?'body':'front'),[axis,setAxis]=useState<keyof Movement>(startLesson==='swing'?'swing':'tilt')
  const [mechanismPick,setMechanismPick]=useState(0)
  const [view,setView]=useState<View>(startLesson?course[startLesson].view:'perspective'),[layers,setLayers]=useState<Layers>({planes:true,rays:false,grid:!startLesson})
  const [largeStage,setLargeStage]=useState(false),[panel,setPanel]=useState<'help'|'stitch'|'lessons'|'seams'|null>(null)
  const [loading,setLoading]=useState(true)
  const assets=useLoadState()
  const [booting,setBooting]=useState(true)
  const [upright,setUpright]=useState(()=>!!startLesson||startsUpright()),[grid,setGrid]=useState(false),[peaking,setPeaking]=useState(false)
  const [hint,setHint]=useState(()=>!startLesson&&!startsUpright()&&!preference('seenInversion'))
  const [audible,setAudible]=useState(soundEnabled)
  const [proof,setProof]=useState<{exposure:Promise<string>;rig:Rig;scene:string;controller:AbortController}|null>(null)
  const [pin,setPin]=useState<{center:FilmPoint;zoom:LoupeZoom}|null>(null)
  const pinCanvas=useRef<HTMLCanvasElement>(null)
  const [wideOpen,setWideOpen]=useState(startingDetail?.wideOpen??false),[zoom,setZoom]=useState<LoupeZoom>(startingDetail?.zoom??1)
  const [sharpReference,setSharpReference]=useState(false)
  const [center,setCenter]=useState<FilmPoint>(startingDetail?.center??zero),[dragging,setDragging]=useState(false),[error,setError]=useState('')
  const waiting=loading||assets.preview||!!assets.missing.length||!!error
  const canvas=useRef<HTMLCanvasElement>(null),glass=useRef<HTMLCanvasElement>(null),tags=useRef<HTMLDivElement>(null)
  const bench=useRef<Bench|null>(null),drag=useRef<Drag|null>(null),activeAxis=useRef(axis)
  const sceneRequest=useRef(0)
  activeAxis.current=axis
  const effective=useMemo(()=>wideOpen?{...rig,aperture:lens.apertures[0]}:rig,[rig,wideOpen,lens])
  const model=useMemo(()=>{
    const {lens,film}=frames(effective)
    const used=Math.max(...[-1,1].flatMap(x=>[-1,1].map(y=>coverage(lens,film,effective,x*effective.width/2,y*effective.height/2))))
    const plane=focusPlane(lens,film,effective.focal)
    const angle=plane?Math.atan2(length(cross(plane.normal,lens.n)),Math.abs(dot(plane.normal,lens.n)))*180/Math.PI:null
    return {distance:signedAxisFocus(lens,film,effective.focal),depth:axisDepthOfField(effective),used,angle,lines:opticalLines(lens,film,effective.focal)}
  },[effective])
  const crop=filmWindow(rig,zoom,center)
  const rise=useMemo(()=>lesson&&kind==='rise'?perspective(rig):null,[kind,lesson,rig])
  const readings=useMemo(()=>lesson&&kind!=='rise'?[...targets,...(lesson===4?[kind==='swing'?cord:desk]:[])].map(t=>assess(rig,t,focusAxis)):[],[kind,focusAxis,lesson,rig,targets])
  const neutral=useMemo(()=>stationFraming?rigForFraming(sceneId,stationFraming):sceneRig(sceneId),[sceneId,stationFraming])
  const resetExtension=neutral.focal===rig.focal?neutral.extension:swapLens(neutral,lens.id).extension

  function move(side:Standard,key:keyof Movement,value:number){
    const {lesson:step,kind:topic}=lessonRef.current
    if(step&&(side!=='front'||topic==='rise'||key!==(topic==='swing'?'swing':'tilt')||step===1||step===4))return
    const limit=key==='tilt'||key==='swing'?18:48
    setRig(r=>({...r,[side]:{...r[side],[key]:clampStep(value,-limit,limit,movementStep(key))}}))
  }
  function body(key:'extension'|'pitch'|'yaw'|'aperture',v:number){
    if(key==='extension'&&loadState().preview)return
    const {lesson:step,kind:topic}=lessonRef.current
    if(step&&(topic==='rise'||(step===4?key!=='aperture':key!=='extension')))return
    setRig(r=>({...r,[key]:key==='extension'?clampStep(v,...extensionLimits(r.focal),.01):v}))
    if(key==='aperture')setWideOpen(false)
  }
  useEffect(()=>{
    let active=true,renderer:ReturnType<typeof createViewRenderer>|undefined
    const stopListening=onSceneryReady(()=>{if(bench.current)setLoading(false)})
    function releaseRenderer(){renderer?.dispose();renderer=undefined}
    async function open(){
      try{
        const coast:CoastOpening={}
        await waitForAssetGroup(startingScene)
        if(!active)return
        if(startingScene==='coast-station'){
          renderer=await openCoast(glass.current!,coast,()=>active,!startingDetail||startingDetail.zoom===1)
        }
        if(!active){releaseRenderer();return}
        bench.current=new Bench(canvas.current!,glass.current!,tags.current!,{
          axis:()=>activeAxis.current,select:side=>{setTab(side);setMechanismPick(n=>n+1)},move,focus:v=>body('extension',v),sceneError:setError
        },startingScene,false,renderer?{renderer,coast}:undefined)
        renderer=undefined // The bench now owns it.
        if(startLesson){
          bench.current.setRig(lessonRig(startLesson,1))
          bench.current.setView(course[startLesson].view)
        }
        setLoading(!sceneryIsReady())
      }catch(err){
        releaseRenderer()
        if(!active)return
        setLoading(false);setError('三维取景未能启动。请打开浏览器硬件加速后重新载入。');console.error(err)
      }
      if(active)setBooting(false)
    }
    void open()
    return ()=>{active=false;stopListening();releaseRenderer();bench.current?.dispose();bench.current=null}
  },[])
  useEffect(()=>{bench.current?.setRig(effective)},[effective,booting])
  useEffect(()=>{bench.current?.setLayers(layers)},[layers,booting])
  useEffect(()=>{bench.current?.setLoupe(zoom,center)},[zoom,center.x,center.y,booting])
  useEffect(()=>{bench.current?.setPeaking(peaking)},[peaking])
  useEffect(()=>{bench.current?.setSharpReference(sharpReference)},[sharpReference])
  useEffect(()=>{bench.current?.setFocusPin(pin?pinCanvas.current:null,pin?.center,pin?.zoom)},[pin,booting])
  useEffect(()=>{
    if(!hint||loading)return
    rememberPreference('seenInversion','1')
    const id=window.setTimeout(()=>setHint(false),4500)
    return ()=>clearTimeout(id)
  },[loading,hint])

  function flip(){setUpright(!upright);if(!lesson)rememberPreference('upright',upright?'0':'1');setHint(false)}
  function expose(){
    if(!bench.current||waiting)return
    mechanicalSound('shutter')
    const controller=new AbortController()
    setProof({exposure:bench.current.capturePrint(controller.signal),controller,rig:effective,scene:scenePresets.find(s=>s.id===sceneId)!.name})
  }

  function magnify(next:LoupeZoom,at:FilmPoint=center){
    if(next!==1&&loadState().preview)return
    track(null)
    drag.current=null;setDragging(false)
    if(next===1){setSharpReference(false);setPin(null)}
    setZoom(next);setCenter(next===1?zero:filmWindow(rig,next,at))
  }
  async function prepareSubject(id:SceneId){
    const request=++sceneRequest.current
    if(waitingForAssetGroup(id)||id==='coast-station'&&!coastTerrainReady()){
      setLoading(true)
      await waitForAssetGroup(id)
      if(request!==sceneRequest.current||!bench.current)return false
      if(id==='coast-station')await prepareCoastTerrain(()=>request===sceneRequest.current&&!!bench.current)
    }
    return request===sceneRequest.current&&!!bench.current
  }
  async function changeScene(id:SceneId){
    if(id===sceneId){sceneRequest.current++;setLoading(!sceneryIsReady());return}
    if(!await prepareSubject(id))return
    if(bench.current)setError('')
    const next={...sceneRig(id),width:rig.width,height:rig.height}
    bench.current?.setScene(id,next);bench.current?.setView('perspective')
    setLoading(!sceneryIsReady())
    setView('perspective');setSceneId(id);setRig(next);setWideOpen(false);magnify(1)
    setStationFraming(undefined);rememberScene(id)
    setTab('front');setAxis('tilt')
  }
  function changeLens(id:LensId){setWideOpen(false);setRig(r=>swapLens(r,id))}
  function goStep(n:Step,topic:Lesson=kind){
    pick(null);report('');retarget(focusTargets(topic==='swing'?'swing':'tilt'))
    teach(n);setRig(lessonRig(topic,n));setWideOpen(false);showGuides(true)
    magnify(1);displayAs(topic==='rise'?'photo':n===2||n===3?'diagram':'photo');setPeaking(false);setGrid(false);setUpright(true)
  }
  async function enterLesson(topic:Lesson){
    if(loading||!bench.current)return
    setPanel(null)
    const id=lessonScenes[topic],nextView=course[topic].view
    if(!await prepareSubject(id))return
    // Keep the previous camera and loupe; only one 3D renderer is ever active.
    if(!lesson)returnFromLesson.current=async()=>{
      if(!await prepareSubject(sceneId))return
      bench.current!.setScene(sceneId,rig);bench.current!.setRig(effective);bench.current!.setView(view)
      setSceneId(sceneId);setStationFraming(stationFraming);setRig(rig);setView(view)
      setLayers(layers);setWideOpen(wideOpen);setTab(tab);setAxis(axis);setLargeStage(largeStage)
      setZoom(zoom);setCenter(center);setPin(pin);setSharpReference(sharpReference)
      setUpright(upright);setGrid(grid);setPeaking(peaking);setLoading(!sceneryIsReady())
    }
    setError('');setHint(false);setLargeStage(false);setAxis(topic==='swing'?'swing':topic==='rise'?'rise':'tilt')
    const next=lessonRig(topic,1)
    bench.current.setScene(id,next);bench.current.setRig(next);bench.current.setView(nextView)
    setSceneId(id);setView(nextView);setLayers({planes:true,rays:false,grid:false})
    setLoading(!sceneryIsReady());selectKind(topic);goStep(1,topic)
  }
  async function leaveLesson(keep:boolean){
    const restore=returnFromLesson.current
    if(!keep&&restore)await restore()
    else{
      setStationFraming(kind==='rise'?'standard150':kind==='focus'?'long210':undefined)
      setTab('front');setAxis(kind==='rise'?'rise':focusAxis);setView('perspective')
      setLargeStage(false);setLayers({planes:true,rays:false,grid:true})
      bench.current?.setView('perspective');magnify(1);rememberScene(sceneId)
    }
    teach(null);returnFromLesson.current=null;pick(null);track(null);setError('')
  }
  function adjustLesson(key:Adjustment,value:number){
    if(key==='tilt'||key==='swing')move('front',key,value)
    else body(key,value)
  }
  function inspect(index:number|'dual'){
    pick(null);report('');displayAs('photo')
    if(index===tracking){magnify(1);return}
    setSharpReference(false);setPin(null);track(index)
  }
  useEffect(()=>{
    if(!lesson||tracking===null)return
    const primary=readings[tracking==='dual'?1:tracking],a=readings[0]
    if(!primary?.visible||!primary.film||(tracking==='dual'&&!a.visible)){magnify(1);return}
    setCenter(filmWindow(rig,4,primary.film));setZoom(4)
    setPin(tracking==='dual'&&a.film?{center:a.film,zoom:4}:null)
  },[tracking,readings,lesson])
  function selectPoint(i:number|null){
    magnify(1);pick(i);report('');displayAs('photo')
  }
  function applyFraming(id:FramingId){
    const next=rigForFraming(sceneId,id)
    setStationFraming(stations?id:undefined)
    setRig({...next,width:rig.width,height:rig.height})
    const detail=isCoastDetail(id)?coastDetails[id]:undefined
    setWideOpen(detail?.wideOpen??false);setSharpReference(false);setPin(null);magnify(detail?.zoom??1,detail?.center??zero)
    if(detail?.wideOpen){setTab('body');setMechanismPick(n=>n+1)}
    rememberScene(sceneId,detail?id:undefined)
  }
  function reset(){setRig(r=>({...neutral,width:r.width,height:r.height}));setWideOpen(false);setTab('front');setAxis('tilt');magnify(1);bench.current?.setView('perspective');setView('perspective')}
  const portrait=rig.height>rig.width
  function turnBack(){mechanicalSound('back');setPin(null);setRig(turnFilmBack);setCenter(c=>filmWindow(turnFilmBack(rig),zoom,c));drag.current=null;setDragging(false)}
  function pointerDown(e:ReactPointerEvent<HTMLDivElement>){
    if(!e.isPrimary||e.button!==0||drag.current)return
    const rect=e.currentTarget.getBoundingClientRect()
    e.currentTarget.setPointerCapture(e.pointerId)
    drag.current={id:e.pointerId,x:e.clientX,y:e.clientY,width:rect.width,height:rect.height,start:crop,moved:false}
  }
  function pointerMove(e:ReactPointerEvent<HTMLDivElement>){
    const d=drag.current;if(!d||e.pointerId!==d.id)return
    const dx=e.clientX-d.x,dy=e.clientY-d.y
    if(!d.moved&&Math.hypot(dx,dy)<3)return
    d.moved=true
    if(zoom>1){track(null);setDragging(true);setCenter(panFilmWindow(rig,zoom,d.start,dx/d.width,dy/d.height,upright))}
  }
  function endPointer(e:ReactPointerEvent<HTMLDivElement>,cancel=false){
    const d=drag.current;if(!d||e.pointerId!==d.id)return
    drag.current=null;setDragging(false)
    if(cancel||d.moved)return
    const r=e.currentTarget.getBoundingClientRect()
    const point=screenToFilm(d.start,(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height,upright)
    if(lesson===5&&picking!==null){
      const hit=bench.current?.pickFilm(point)
      if(!hit||!assess(rig,{label:'',point:hit}).visible){
        report('这里没有可见的实物，请在像圈内重新点选。');return
      }
      const next:Pair=[...targets]
      next[picking]={label:'自选点',point:hit}
      retarget(next);report('');pick(null);return
    }
    magnify(zoom===1?2:zoom,point)
  }

  return <>{(loading||!assets.preview||largeStage)&&<MissingAsset state={assets}/>}
  {booting&&<div className="opening-film" role="status"><OpeningView state={assets}
    name={scenePresets.find(s=>s.id===sceneId)!.name}/></div>}
  <div inert={booting} className={'studio'+(largeStage?' stage-first':'')+(lesson?' teaching':'')} data-screen={lesson?display:undefined}>
    <header className="studio-head">
      <h1 className="studio-brand edition-brand"><Aperture/><span>暗箱</span><em>Obscura</em><small className="mobile-edition">手机版试用</small><EditionMenu scene={sceneId}/></h1>
      {lesson?<><CourseTitle kind={kind} open={()=>setPanel('lessons')} disabled={loading}/>
        <div className="lesson-view" role="group" aria-label="演示视图">
          <button aria-pressed={display==='photo'} onClick={()=>displayAs('photo')}>毛玻璃</button>
          <button aria-pressed={display==='diagram'} onClick={()=>displayAs('diagram')}>作图</button>
          <button aria-pressed={display==='model'} onClick={()=>displayAs('model')}>机位</button>
        </div>
        <button className="lesson-leave" disabled={loading} onClick={()=>leaveLesson(false)}>退出演示</button>
      </>:<><div className="view-switch" role="group" aria-label="主观察窗">
        <button aria-pressed={!largeStage} onClick={()=>setLargeStage(false)}><Scan/>毛玻璃</button>
        <button aria-pressed={largeStage} onClick={()=>setLargeStage(true)}><Box/>机位</button>
      </div>
      <div className="kit">
        <label><Mountain/><select aria-label="场景" disabled={loading} value={sceneId} onChange={e=>changeScene(e.target.value as SceneId)}>{scenePresets.map(s=><option key={s.id} value={s.id}>{s.name}</option>)}</select><ChevronDown/></label>
        <label><Aperture/><select aria-label="镜头" value={lens.id} onChange={e=>changeLens(e.target.value as LensId)}>{lensPresets.map(l=><option key={l.id} value={l.id}>{l.name}</option>)}</select><ChevronDown/></label>
      </div>
      <div className="head-actions">
        <button className="lesson-enter" aria-label="实拍课" title="实拍课 · 俯仰、摆动与建筑透视" disabled={loading||!!error} onClick={()=>setPanel('lessons')}><GraduationCap/><span>实拍课</span></button>
        <button title="拍摄接触印样" aria-label="拍摄接触印样" disabled={waiting} onClick={expose}><PrintIcon/><span>印样</span></button>
        <button title="移轴接片" aria-label="移轴接片" disabled={waiting} onClick={()=>setPanel('stitch')}><GalleryHorizontalEnd/><span>接片</span></button>
        <button title="实验手册" aria-label="实验手册" onClick={()=>setPanel('help')}><BookOpen/><span>手册</span></button>
      </div></>}
    </header>
    {error&&<div className="error" role="alert">{error} <a href={calibrationLink()}>光路校准台</a></div>}
    <main className="studio-desk">
      <section className="glass-panel" aria-label="实时毛玻璃">
        <div className="panel-head glass-head"><h2><Frame/>毛玻璃取景</h2>
          {lesson?<><span className="lesson-place">{course[kind].subject}</span>
            {rise?<button className="lesson-dual" aria-pressed={guides} onClick={()=>showGuides(!guides)}>门框参照线</button>:
            <button className="lesson-dual" aria-pressed={tracking==='dual'} disabled={waiting||!readings[0].visible||!readings[1].visible}
              onClick={()=>inspect('dual')}>{tracking==='dual'?'回到全图':'同时看 A、B'}</button>}
          </>:<>{sceneId==='lamp-workshop'||stations?<select className="framing-menu" aria-label="套用取景" title={stations?'套用拍摄机位、镜头与调焦设置':'选择镜头，并将整机角度、皮腔和光圈调到这处取景'} value="" onChange={e=>applyFraming(e.target.value as FramingId)}>
            <option value="" disabled>{stations?'拍摄机位':'套用取景'}</option>
            {lensPresets.map((l,i)=><option key={l.id} value={l.id}>{l.focal} mm · {stations?stations[l.id].name:['整桌旧灯','两只灯罩','灯口与线头'][i]}</option>)}
            {sceneId==='coast-station'&&Object.entries(coastDetails).map(([id,detail])=>
              <option key={id} value={id} disabled={assets.preview&&detail.zoom>1}>{lensById(detail.lens).focal} mm · {detail.name}</option>)}
            {sceneId==='weighbridge'&&<><option value="desk210">210 mm · {weighbridgeDesk.name}</option><option value="doorway210">210 mm · {previousDoorway.name}</option></>}
            {sceneId==='weighbridge'&&document.documentElement.hasAttribute('data-office-study')&&Object.entries(castingStudy).map(([id,s])=>
              <option key={id} value={id}>210 mm · {s.name}</option>)}
          </select>:<span className="format">4 × 5 in</span>}
          <button className="back-orientation" aria-pressed={portrait} aria-label="旋转后背" title="将片夹转动 90°" onClick={turnBack}>{portrait?<RectangleVertical/>:<RectangleHorizontal/>}{portrait?'竖幅':'横幅'}</button>
          <button className="open-aperture" disabled={waiting} aria-label="全开对焦" aria-pressed={wideOpen} onClick={()=>{mechanicalSound('shutter');setWideOpen(!wideOpen)}}><Aperture/>全开对焦</button>
          </>}
        </div>
        <div className="glass-hood">
          <div className="film-frame" style={{'--film-ratio':rig.width/rig.height} as React.CSSProperties}>
            <div className="imprint" aria-hidden="true"><span>{rig.width} × {rig.height} mm</span><span>{rig.focal} mm　f/{effective.aperture}</span></div>
            <div className="exposure" role="region" tabIndex={0} aria-label="放大取景区" title={zoom===1?'点取局部放大':'拖动画面平移放大镜，点按重新居中'}
              data-zoom={zoom} data-center-x={crop.x} data-center-y={crop.y} data-dragging={dragging||undefined}
              onPointerDown={pointerDown} onPointerMove={pointerMove} onPointerUp={endPointer} onPointerCancel={e=>endPointer(e,true)} onLostPointerCapture={e=>endPointer(e,true)}
              onKeyDown={e=>{
                if(e.key==='Home'){e.preventDefault();setCenter(zero);return}
                if(e.key==='Enter'){e.preventDefault();magnify(zoom===1?2:zoom===2?4:1);return}
                if(zoom===1)return
                const offsets:Record<string,[number,number]>={ArrowLeft:[-.1,0],ArrowRight:[.1,0],ArrowUp:[0,-.1],ArrowDown:[0,.1]}
                const xy=offsets[e.key];if(xy){e.preventDefault();setCenter(panFilmWindow(rig,zoom,crop,xy[0],xy[1],upright))}
              }}>
              <canvas ref={glass} aria-label={sharpReference?'同一构图的清晰度参照':'物理毛玻璃成像'} style={{transform:upright?'none':'rotate(180deg)'}}/>
              {loading&&<div className="loading-scene" role="status">正在载入场景…</div>}
              {!loading&&!largeStage&&<PreviewLabel state={assets}/>}
              {hint&&!loading&&!upright&&<div className="inversion-hint" role="status">毛玻璃呈上下、左右倒像，可点「正像」翻转。</div>}
              {grid&&<ScreenGrid crop={crop} width={rig.width} height={rig.height} upright={upright}/>}
              {rise&&guides&&!loading&&<RiseMarks m={rise} crop={crop} upright={upright}/>}
              {lesson&&!rise&&zoom===1&&!loading&&<LessonMarks readings={readings} crop={crop} upright={upright}/>}
              {zoom>1&&<div className="loupe-map" style={{aspectRatio:rig.width/rig.height}} aria-hidden="true"><i style={{width:100/zoom+'%',height:100/zoom+'%',left:50+(upright?-1:1)*crop.x/rig.width*100+'%',top:50+(upright?1:-1)*crop.y/rig.height*100+'%'}}/></div>}
            </div>
            {pin&&<figure className="pinned-loupe"><canvas ref={pinCanvas} aria-label="测点 A 实时毛玻璃" style={{transform:upright?'none':'rotate(180deg)'}}/>
              <figcaption>A · {pin.zoom}×</figcaption><button aria-label="移除测点 A" title="移除测点 A" onClick={()=>{setPin(null);track(null)}}><X size={12}/></button></figure>}
            {lesson&&zoom>1&&<button className="sharp-reference" onClick={()=>magnify(1)}>返回全图</button>}
            {!lesson&&zoom>1&&<button className="pin-control" aria-label={pin?'重新钉住测点 A':'钉住测点 A'} title="固定此处，同时观察另一处的焦点" onClick={()=>setPin({center:{x:crop.x,y:crop.y},zoom})}><Pin size={12}/>{pin?'重定位 A':'钉住 A'}</button>}
            {!lesson&&zoom>1&&<button className="sharp-reference" type="button" aria-label="清晰度参照" aria-pressed={sharpReference}
              title={sharpReference?'返回当前光圈的毛玻璃成像':'查看相同位置仅用镜头中心光线成像时的细节'}
              onClick={()=>setSharpReference(v=>!v)}><Focus/><span>{sharpReference?'参照中 · 返回取景':'清晰度参照'}</span></button>}
            <div className="engraving" aria-hidden="true"/>
          </div>
        </div>
        <div className="glass-tools"><div className="zoom-buttons" role="group" aria-label="放大倍率">{([1,2,4] as const).map(n=><button key={n} disabled={waiting&&n!==1} aria-pressed={zoom===n} onClick={()=>magnify(n)}>{n}×</button>)}</div>
          <div className="glass-toggles">
            <button className="peaking" aria-label="峰值对焦" aria-pressed={peaking&&!sharpReference} disabled={waiting||sharpReference} title={sharpReference?'返回光学取景后可查看峰值':'标出合焦纹理边缘'} onClick={()=>setPeaking(!peaking)}><Waves/><span>峰值</span></button>
            <button aria-label="构图网格" aria-pressed={grid} onClick={()=>setGrid(!grid)}><Grid2X2/><span>网格</span></button>
            <button aria-label="正像辅助" aria-pressed={upright} onClick={flip}><RotateCcw/><span>正像</span></button>
          </div>
        </div>
        {rise?<RiseReadings m={rise}/>:lesson?<LessonReadings readings={readings} inspect={inspect}/>:<div className="readings" aria-label="光学读数">
          <div><span>轴上合焦距离</span><b data-reading="focus">{model.distance<0?'无实焦':<>{meters(model.distance)} <small>m</small></>}</b></div>
          <div><span>轴上景深</span><b>{model.depth?meters(model.depth.near)+' – '+meters(model.depth.far):'—'} <small>m</small></b></div>
          <div><span>像场利用率</span><b className={model.used>1?'warning':''}>{Math.round(100*model.used)}<small>%</small></b></div>
        </div>}
      </section>
      {lesson&&(rise?<RiseDrawing rig={rig} m={rise} step={lesson}/>:
        <FocusDrawing key={kind+'-diagram-'+lesson} rig={rig} readings={readings} step={lesson} axis={focusAxis}/>)}
      <section className="stage-panel" aria-label="三维观察区">
        <div className="panel-head"><h2><Box/>机位观察</h2>
          <select className="stage-select" aria-label="观察视图" value={view} onChange={e=>{const v=e.target.value as View;setView(v);bench.current?.setView(v)}}>{Object.entries(viewNames).map(([v,n])=><option key={v} value={v}>{n}</option>)}</select>
          <button className="stage-expand" aria-label={largeStage?'返回毛玻璃':'放大机位'} onClick={()=>setLargeStage(!largeStage)}>{largeStage?<Scan/>:<Maximize2/>}</button>
        </div>
        <div className="viewport"><div className="observer-surfaces">
          <canvas ref={canvas} className="scene-canvas" data-shared-view="film" aria-label="可旋转的三维机位与焦平面"/>
        </div><div className="object-tags" ref={tags}><span data-tag="camera">相机</span><span data-tag="focus">焦平面</span></div>
          {layers.planes&&(view==='side'||view==='top')&&<div className="plane-reading" title="取两平面之间较小的夹角，平行时为 0°">
            {model.angle===null?'焦平面在无穷远':<>焦面与镜头板夹角 <b>{model.angle.toFixed(2)}°</b></>}
          </div>}
          {layers.depth&&(view==='side'||view==='top')&&<div className="depth-key" aria-label="景深示意图例"><span>近界</span><span>远界</span>{model.lines&&<><span>铰链 J {meters(model.lines.hingeDistance)} m</span><span>沙姆交线</span></>}</div>}
          <div className="scene-tools">{([[Plus,'放大观察视图',()=>bench.current?.zoom(.82)],[Minus,'缩小观察视图',()=>bench.current?.zoom(1.22)],[Focus,'视图归位',()=>bench.current?.home()]] as const).map(([Icon,t,fn])=><button key={t} aria-label={t} title={t} onClick={fn}><Icon/></button>)}</div>
        </div>
        <div className="layers">{([['planes','光学平面'],['rays','光线'],['grid','地面网格'],['depth','景深']] as const).filter(([k])=>k!=='depth'||view==='side'||view==='top').map(([k,n])=><button key={k} aria-pressed={!!layers[k]} onClick={()=>setLayers(l=>({...l,[k]:!l[k]}))}><i>{layers[k]&&<Check/>}</i>{n}</button>)}</div>
      </section>
      {lesson?rise?<RiseControls key={'rise-'+lesson} rig={rig} step={lesson} m={rise} set={setRig} go={goStep} keep={()=>leaveLesson(true)}/>:
        <LessonControls key={kind+'-lesson-'+lesson} axis={focusAxis} step={lesson} readings={readings} targets={targets} rig={rig} edit={adjustLesson}
        go={goStep} picking={picking} pick={selectPoint} problem={problem} keep={()=>leaveLesson(true)}/>:
        <InstrumentPanel key={sceneId+':'+mechanismPick} rig={rig} tab={tab} axis={axis} defaultExtension={resetExtension} defaultAperture={neutral.aperture}
          onTab={setTab} onAxis={setAxis} move={move} body={body} reset={reset} composing={assets.preview}/>}
    </main>
    {panel==='help'&&<FieldManual close={()=>setPanel(null)} learn={enterLesson} soundSwitch={<button className="manual-sound" aria-label="机械声效" aria-pressed={audible} onClick={()=>{setSoundEnabled(!audible);setAudible(!audible)}}>{audible?<Volume2 size={15}/>:<VolumeX size={15}/>}机械声效 · {audible?'开':'关'}</button>}/>}
    {panel==='lessons'&&<FieldLessons scene={sceneId} close={()=>setPanel(null)} choose={enterLesson}/>}
    {proof&&<ContactProof {...proof} close={()=>{proof.controller.abort();setProof(null)}}/>}
    <StitchPanel open={panel==='stitch'} close={()=>setPanel(null)} sceneId={sceneId} rig={effective} compare={()=>setPanel('seams')}
      capture={()=>{if(!bench.current)throw new Error('取景尚未就绪');return bench.current.capture()}}/>
    {panel==='seams'&&bench.current&&<StitchReview deck={bench.current} probe={(r,p)=>bench.current?.pickFilm(p,r)??null}
      plan={fieldPlan(effective)!} restore={effective} close={()=>setPanel(null)}/>}
  </div></>
}
const root=createRoot(document.getElementById('root')!)
if(!sharedFiles&&waitingForAssetGroup(startingScene)){
  root.render(<div className="opening-film" role="status">正在准备毛玻璃取景…</div>)
  void waitForAssetGroup(startingScene).then(()=>root.render(<App/>))
}else root.render(<App/>)
