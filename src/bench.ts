import * as T from 'three'
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js'
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js'
import {applyWindowReflection,workshopLights} from './lamp-light'
import {loadLampRadiance} from './lamp-radiance'
import {loadProbe} from './environment-probe'
import {disposeCoastRadiance,unpackCoastRadiance,type CoastRadiance} from './coast-radiance'
import {createCameraModel} from './camera-model'
import {coastSurvey} from './coast-terrain'
import {CoastCache} from './coast-cache'
import {releaseSandFields} from './scenes/coast-land'
import {createScenePreset,lensPresets,type SceneId} from './scenes'
import {sceneRig} from './equipment'
import {filmStocks,neutralStock} from './film-stock'
import {focusSlice} from './focus-slice'
import {FocusOutline} from './focus-outline'
import {FocusContour} from './focus-contour'
import {DepthGuide} from './depth-guide'
import {focusGuideBundles} from './focus-rays'
import {type LoupeZoom,type FilmPoint} from './focus-feedback'
import {GroundGlass} from './ground-glass'
import type {CoastOpening} from './scenes/coast'
import {ProbeSurfaces} from './probe-surfaces'
import {onSceneryReady,sceneryIsReady,sceneryLoading} from './scenes/photographic'
import {loadWeighbridge,previousDoorway,weighbridgeDesk,weighbridgeFramings} from './scenes/weighbridge'
import {weighbridgeSky} from './scenes/weighbridge-sky'
import {coastSun,coastGroundHeight} from './scenes/coast-land'
import {coastDaylight} from './scenes/coast-sky'
import {ObserverGroundGrid} from './observer-grid'
import {frames,localFrame,objectRay,rotate,sub,tripodPivot,type Frame,type Rig,type V,type Movement} from './optics'

export type Standard='front'|'rear'
export type View='perspective'|'detail'|'side'|'top'
export type Layers={planes:boolean;rays:boolean;grid:boolean;depth?:boolean}
export type Targets=Record<'sphere'|'cylinder'|'arch',V>
const vec=(p:V)=>new T.Vector3(...p)
const mat=(b:Frame)=>new T.Matrix4().makeBasis(vec(b.x),vec(b.y),vec(b.n)).setPosition(vec(b.o))
function sameStandard(a:Movement,b:Movement){
  return a.shift===b.shift&&a.rise===b.rise&&a.tilt===b.tilt&&a.swing===b.swing
}
function onlyApertureChanged(a:Rig,b:Rig){
  return a.aperture!==b.aperture&&a.focal===b.focal&&a.extension===b.extension&&a.pitch===b.pitch&&a.yaw===b.yaw
    &&a.width===b.width&&a.height===b.height&&a.circle===b.circle&&sameStandard(a.front,b.front)&&sameStandard(a.rear,b.rear)
    &&a.station?.[0]===b.station?.[0]&&a.station?.[1]===b.station?.[1]&&a.station?.[2]===b.station?.[2]
}
const clearGroup=(group:T.Group)=>{
  group.traverse(o=>{if(o instanceof T.Mesh||o instanceof T.Line||o instanceof T.Points){o.geometry.dispose();o.material.dispose()}})
  group.clear()
}
function segment(points:T.Vector3[],color:number){
  const geometry=new T.BufferGeometry().setFromPoints(points)
  return new T.Line(geometry,new T.LineBasicMaterial({color,transparent:true,opacity:.85}))
}
function polygon(points:T.Vector3[],color:number,opacity:number){
  const g=new T.Group(),vertices:number[]=[]
  for(let i=1;i<points.length-1;i++)vertices.push(...points[0].toArray(),...points[i].toArray(),...points[i+1].toArray())
  const shape=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  g.add(new T.Mesh(shape,new T.MeshBasicMaterial({color,side:T.DoubleSide,transparent:true,opacity,depthWrite:false,polygonOffset:true,polygonOffsetFactor:1})))
  g.add(segment([...points,points[0]],color))
  return g
}
function illuminate(scene:T.Scene) {
  const sun=new T.DirectionalLight()
  let windowLights:T.Group|undefined
  const skylight=new T.HemisphereLight()
  sun.castShadow=true;sun.shadow.mapSize.set(2048,2048)
  scene.add(sun,sun.target,skylight)
  return (id:SceneId,probeReady=false,shadowSize=sun.shadow.mapSize.x)=>{
    if(shadowSize!==sun.shadow.mapSize.x||(id!=='coast-station'&&sun.shadow.map)){
      sun.shadow.map?.dispose()
      sun.shadow.map=null
      sun.shadow.mapSize.set(shadowSize,shadowSize)
      sun.shadow.needsUpdate=true
    }
    sun.visible=skylight.visible=id!=='lamp-workshop'&&id!=='weighbridge'
    if(id==='lamp-workshop'){
      windowLights??=workshopLights()
      if(!windowLights.parent)scene.add(windowLights)
      return
    }
    if(windowLights){
      windowLights.removeFromParent()
      disposeObjects(windowLights)
      windowLights=undefined
    }
    if(id==='weighbridge')return
    if(id==='coast-station'){
      const centre=new T.Vector3(0,2800,2300),span=16600
      sun.position.copy(centre).addScaledVector(coastSun,32500)
      sun.target.position.copy(centre)
      sun.color.setRGB(...coastDaylight.sunRGB);sun.intensity=coastDaylight.sunEnergy
      Object.assign(sun.shadow.camera,{left:-span,right:span,top:span,bottom:-span,near:500,far:65000})
      sun.shadow.camera.updateProjectionMatrix();sun.shadow.bias=-.000012;sun.shadow.normalBias=.95;sun.shadow.radius=1
      // Low-frequency fill for the broad sky. The local probe carries the
      // much larger directional difference between open water and the sun.
      skylight.color.setRGB(.723,.85,.873);skylight.groundColor.setRGB(.83,.68,.46)
      skylight.intensity=probeReady?.43:.45
      return
    }
  }
}
export class Bench {
  private scene=new T.Scene()
  private photoScene=new T.Scene()
  private camera=new T.PerspectiveCamera(34,1,4,480000)
  private gl:T.WebGLRenderer
  private observerInput:HTMLElement
  private observerDensity=Math.min(devicePixelRatio,1.6)
  private film:GroundGlass
  private controls:OrbitControls
  private cameraModel=createCameraModel()
  private floor:ObserverGroundGrid
  private lightObserver=illuminate(this.scene)
  private lightFilm=illuminate(this.photoScene)
  private helpers=new T.Group()
  private planeFaces=new T.Group()
  private focusAnchor:T.Vector3|null=null
  private constructionOutline=new FocusOutline()
  private contour=new FocusContour()
  private depthGuide=new DepthGuide()
  private rays=new T.Group()
  private environmentMap:T.WebGLRenderTarget|null=null
  private officeCameraLightPending=false
  private subjectRadiance:T.WebGLRenderTarget[]=[]
  private lampEnvironment:T.DataTexture|null=null
  private lampEnvironmentRequested=false
  private coastRadiance:CoastRadiance|null=null
  private coastRadianceRequested=false
  private coastShadowSize=0
  private prepareFilm=false
  private prepareObserver=false
  private coastCache=new CoastCache()
  private closed=false
  private rig:Rig
  private dirty=true
  private observerVisible=false
  private observerShadowDirty=true
  private filmVisible=false
  private animation=0
  private observer:ResizeObserver
  private drag:{side:Standard|'body';x:number;y:number;axis:keyof Movement;value:number;id:number}|null=null
  private clean: (()=>void)[]=[]
  private view:View='perspective'
  private sectionPlanes:T.Plane[]=[]
  private layers:Layers={planes:true,rays:true,grid:true}
  private subject:ReturnType<typeof createScenePreset>
  private photoSubject:T.Group
  private observerMaterials=new Map<T.Material,T.Material>()
  private surfaceBindings=new Map<T.Mesh,T.Material|T.Material[]>()
  private transmissionSamplers=new Set<{value:T.Texture|null}>()
  private surfaces:ProbeSurfaces
  private modelReady=true
  private modelLoad:Promise<void>|null=null
  private officeSky?:T.Texture
  get targets():Targets{return this.subject.targets}
  constructor(private canvas:HTMLCanvasElement,private filmCanvas:HTMLCanvasElement,private tags:HTMLElement,
    private actions:{axis:()=>keyof Movement;select:(s:Standard|'body')=>void;move:(s:Standard,k:keyof Movement,v:number)=>void;focus:(v:number)=>void;sceneError?:(text:string)=>void},sceneId:SceneId='coast-station',private liveProbe=false,
    opening?:{renderer:T.WebGLRenderer;coast:CoastOpening}){
    this.rig=sceneRig(sceneId)
    this.observerInput=canvas.closest<HTMLElement>('.observer-surfaces')??canvas
    canvas.dataset.sharedView='film'
    this.film=new GroundGlass(filmCanvas,this.rig,opening?.renderer)
    this.gl=this.film.renderer
    const repaint=()=>{this.dirty=true}
    canvas.addEventListener('contextrestored',repaint)
    this.clean.push(()=>canvas.removeEventListener('contextrestored',repaint))
    this.scene.background=new T.Color('#e4e5da')
    this.scene.fog=new T.FogExp2('#e4e5da',.00024)
    this.subject=createScenePreset(sceneId,coastSurvey(),undefined,opening?.coast)
    this.photoSubject=this.subject.group.clone(true)
    this.surfaces=new ProbeSurfaces(this.photoSubject)
    this.photoScene.background=new T.Color(this.subject.spec.background)
    this.floor=new ObserverGroundGrid(this.observerDensity)
    this.scene.add(this.subject.group,this.floor);this.photoScene.add(this.photoSubject)
    this.helpers.add(this.planeFaces,this.constructionOutline)
    this.scene.add(this.cameraModel.group,this.helpers,this.rays,this.depthGuide)
    this.watchContext()
    this.configureEnvironment()
    this.prepareViewMaterials(this.subject.group)
    this.loadSceneModel()
    if(sceneryIsReady())this.captureSubjectLight()
    this.clean.push(onSceneryReady(()=>{
      this.captureSubjectLight()
      this.film.setState(this.rig);this.film.renderer.shadowMap.needsUpdate=true
      this.observerShadowDirty=true;this.dirty=true
    }))
    this.controls=new OrbitControls(this.camera,this.observerInput)
    this.controls.enablePan=true;this.controls.minDistance=230;this.controls.maxDistance=125000
    this.controls.maxPolarAngle=Math.PI*.489;this.controls.zoomSpeed=.85
    this.controls.addEventListener('change',()=>{this.dirty=true})
    this.setView('perspective');this.setRig(this.rig)
    this.observer=new ResizeObserver(()=>this.resizeViews())
    this.observer.observe(this.observerInput);this.observer.observe(filmCanvas);this.resizeViews()
    const on=<K extends keyof HTMLElementEventMap>(type:K,fn:(e:HTMLElementEventMap[K])=>void)=>{
      this.observerInput.addEventListener(type,fn,true);this.clean.push(()=>this.observerInput.removeEventListener(type,fn,true))
    }
    on('pointerdown',e=>{
      if(e.button!==0||e.shiftKey||!e.isPrimary)return
      const rect=this.observerInput.getBoundingClientRect(),ray=new T.Raycaster()
      ray.setFromCamera(new T.Vector2(2*(e.clientX-rect.left)/rect.width-1,1-2*(e.clientY-rect.top)/rect.height),this.camera)
      let obj:T.Object3D|null=ray.intersectObject(this.cameraModel.group,true)[0]?.object??null
      while(obj&&!obj.userData.standard&&!obj.userData.control)obj=obj.parent
      if(!obj)return
      const side:Standard|'body'=obj.userData.control==='extension'?'body':obj.userData.standard,axis=this.actions.axis()
      this.drag={side,axis,value:side==='body'?this.rig.extension:this.rig[side][axis],x:e.clientX,y:e.clientY,id:e.pointerId}
      this.controls.enabled=false;e.stopImmediatePropagation();this.observerInput.setPointerCapture(e.pointerId);this.actions.select(side)
    })
    on('pointermove',e=>{
      if(!this.drag||this.drag.id!==e.pointerId)return
      const d=this.drag,vertical=d.axis==='tilt'||d.axis==='rise'
      if(d.side==='body'){this.actions.focus(d.value+(e.clientX-d.x)*.22);return}
      this.actions.move(d.side,d.axis,d.value+(vertical?d.y-e.clientY:e.clientX-d.x)*(d.axis==='tilt'||d.axis==='swing'?.12:.32))
    })
    const stop=()=>{if(this.drag){this.drag=null;this.controls.enabled=true}}
    on('pointerup',stop);on('pointercancel',stop);on('lostpointercapture',stop)
    const render=()=>{
      // The coast and lamp acquire their final environment after image decode.
      // Drawing earlier compiles and shades both views for an incomplete scene.
      const needsEnvironment=this.subject.spec.id!=='weighbridge'
      const filmReady=this.modelReady&&this.filmVisible&&this.film.pending&&(!needsEnvironment||this.photoScene.environment!==null)
      const observerReady=this.modelReady&&this.observerVisible&&this.film.available&&(!needsEnvironment||this.scene.environment!==null)
      const firstFilm=filmReady&&this.prepareFilm
      if(firstFilm){
        this.prepareFilm=false
        if(this.film.renderer.extensions.has('KHR_parallel_shader_compile'))
          this.film.prepareMaterials(this.photoScene)
      }
      if(observerReady&&this.prepareObserver){
        this.prepareObserver=false
        if(this.gl.extensions.has('KHR_parallel_shader_compile')){
          this.gl.compile(this.scene,this.camera)
          if(this.subject.spec.id==='lamp-workshop')this.prepareGlassBackground()
        }
      }
      // Present the optical image before starting the observer's first draw.
      // An observer-only view takes its normal immediate path.
      if(observerReady&&!firstFilm&&this.dirty){
        if(this.officeCameraLightPending)this.applyOfficeCameraEnvironment()
        this.contour.show(this.layers.planes)
        const filmShadowDirty=this.gl.shadowMap.needsUpdate
        this.gl.shadowMap.needsUpdate=this.observerShadowDirty
        try{
          const office=this.subject.spec.id==='weighbridge'
          this.film.drawObserverView(this.scene,this.camera,this.canvas,this.observerDensity,this.filmVisible,office?2**1.55:1,office)
          this.observerShadowDirty=false
        }finally{
          this.gl.shadowMap.needsUpdate=filmShadowDirty
          this.contour.show(false)
        }
        this.updateTags();this.dirty=false
      }
      if(filmReady)this.film.render(this.photoScene)
      this.animation=requestAnimationFrame(render)
    }
    render()
  }
  private resizeViews(){
    const w=this.observerInput.clientWidth,h=this.observerInput.clientHeight
    this.observerVisible=w>0&&h>0
    this.filmVisible=this.filmCanvas.clientWidth>0&&this.filmCanvas.clientHeight>0
    if(this.observerVisible){
      this.camera.aspect=w/h;this.adaptFieldOfView();this.camera.updateProjectionMatrix()
      const width=Math.max(1,Math.floor(w*this.observerDensity)),height=Math.max(1,Math.floor(h*this.observerDensity))
      if(this.canvas.width!==width||this.canvas.height!==height){this.canvas.width=width;this.canvas.height=height}
      this.dirty=true
    }
    if(this.filmVisible)this.film.resize(this.filmCanvas.clientWidth)
  }
  private watchContext(){
    const renderer=this.gl,canvas=renderer.domElement
    const lost=()=>{
      this.environmentMap?.dispose();this.environmentMap=null
      this.officeCameraLightPending=this.subject.spec.id==='weighbridge'
      for(const [i,probe] of this.subjectRadiance.entries()){
        if(probe){
          const scene=i===0?this.photoScene:this.scene
          scene.environment=null;probe.dispose()
        }
      }
      this.subjectRadiance=[]
      this.transmissionSamplers.clear()
    }
    const restored=()=>{
      this.prepareObserver=this.prepareFilm=this.subject.spec.id!=='weighbridge'
      this.observerShadowDirty=this.dirty=true
      if(sceneryIsReady())this.captureSubjectLight()
      renderer.shadowMap.needsUpdate=true
    }
    canvas.addEventListener('webglcontextlost',lost)
    canvas.addEventListener('webglcontextrestored',restored)
    if(renderer.getContext().isContextLost())lost()
    this.clean.push(()=>{
      canvas.removeEventListener('webglcontextlost',lost)
      canvas.removeEventListener('webglcontextrestored',restored)
    })
  }
  private prepareGlassBackground(){
    // The smoked glass samples an opaque colour pass. Three renders it to a
    // linear target before drawing the display-transformed observer view.
    // Request both sets of programs before the first draw queries either.
    const target=this.gl.getRenderTarget()
    const linear=new T.WebGLRenderTarget(1,1)
    try{
      this.gl.setRenderTarget(linear)
      this.gl.compile(this.scene,this.camera)
    }finally{
      this.gl.setRenderTarget(target)
      linear.dispose()
    }
  }
  private loadSceneModel(){
    const subject=this.subject
    this.modelLoad=null
    this.modelReady=subject.spec.id!=='weighbridge'
    if(this.modelReady)return
    const job='weighbridge-model-decode'
    sceneryLoading.itemStart(job)
    this.film.renderer.clear()
    this.modelLoad=loadWeighbridge().then(model=>{
      if(this.closed||this.subject!==subject){disposeObjects(model);return}
      subject.group.add(model)
      const photo=model.clone(true)
      this.prepareViewMaterials(model)
      this.photoSubject.add(photo)
      this.applyOfficeSection()
      this.surfaces=new ProbeSurfaces(this.photoSubject)
      this.modelReady=true
      this.film.setState(this.rig);this.dirty=true
    }).catch(error=>{
      if(!this.closed&&this.subject===subject){
        this.actions.sceneError?.('地磅房模型未能载入。请重新选择场景或重新打开文件。')
        console.error(error)
      }
    }).finally(()=>sceneryLoading.itemEnd(job))
  }
  private prepareViewMaterials(model:T.Group){
    const meshes:T.Mesh[]=[],originals=new Set<T.Material>()
    model.traverse(object=>{
      if(!(object instanceof T.Mesh))return
      meshes.push(object);this.surfaceBindings.set(object,object.material)
      for(const material of Array.isArray(object.material)?object.material:[object.material])originals.add(material)
    })
    // Three sorts opaque meshes by material ID. Keep the original surface
    // order at thin joins where two nearly coplanar faces can overlap.
    const materialId=(m:T.Material)=>(m as T.Material & {readonly id:number}).id
    for(const original of [...originals].sort((a,b)=>materialId(a)-materialId(b))){
      // The two passes share their textures and vertex buffers. Each keeps
      // its own uniforms for focus contours, lighting, glass and clipping.
      const material=original.clone()
      material.onBeforeCompile=original.onBeforeCompile
      const key=original.customProgramCacheKey()
      material.customProgramCacheKey=()=>key
      if(original instanceof T.MeshPhysicalMaterial&&original.transmission>0){
        this.trackTransmission(original);this.trackTransmission(material)
      }
      this.observerMaterials.set(original,material)
    }
    const section=(material:T.Material)=>this.observerMaterials.get(material)!
    for(const mesh of meshes)mesh.material=Array.isArray(mesh.material)?mesh.material.map(section):section(mesh.material)
    this.contour.attach(model,this.gl)
  }
  private trackTransmission(material:T.Material){
    // Three supplies a camera-specific colour buffer to physical glass. Hold
    // its uniform so we can free the multisampled buffer on leaving the shop.
    const hook=material.onBeforeCompile,key=material.customProgramCacheKey()
    material.onBeforeCompile=(shader,renderer)=>{
      hook.call(material,shader,renderer)
      const sampler=shader.uniforms.transmissionSamplerMap
      if(sampler)this.transmissionSamplers.add(sampler)
    }
    material.customProgramCacheKey=()=>key
  }
  private releaseViewMaterials(){
    for(const target of new Set([...this.transmissionSamplers].map(s=>s.value?.renderTarget)))target?.dispose()
    this.transmissionSamplers.clear()
    // Rebind authoring materials before parking the CPU model or disposing
    // it. They own the extra maps used by the scene-specific shader hooks.
    for(const [mesh,original] of this.surfaceBindings)mesh.material=original
    this.surfaceBindings.clear()
    for(const material of this.observerMaterials.values())material.dispose()
    this.observerMaterials.clear()
  }
  private configureEnvironment(){
    const {id,groundY=-1550}=this.subject.spec
    this.officeCameraLightPending=id==='weighbridge'
    this.prepareFilm=this.prepareObserver=id==='coast-station'||id==='lamp-workshop'
    if(id==='weighbridge'){
      this.officeSky??=weighbridgeSky(texture=>{
        if(this.closed||this.subject.spec.id!=='weighbridge')return
        this.photoScene.background=texture
        this.film.setState(this.rig)
      })
      if(this.officeSky.image?.data)this.photoScene.background=this.officeSky
    }
    if(id==='lamp-workshop'){
      applyWindowReflection(this.subject.group)
      if(!this.liveProbe&&!this.lampEnvironmentRequested){
        this.lampEnvironmentRequested=true
        loadLampRadiance(texture=>{
          if(this.closed)texture?.dispose()
          else this.lampEnvironment=texture
        })
      }
    }
    // A shadow texel on the coast otherwise spans a whole shingle lip.
    // The construction view can use the coarser map retained by small screens.
    const filmShadow=Math.min(this.film.renderer.capabilities.maxTextureSize,id==='coast-station'&&innerWidth>=760?4096:2048)
    if(id==='coast-station'){
      this.coastShadowSize=filmShadow
      if(!this.liveProbe&&!this.coastRadianceRequested&&(filmShadow===4096||filmShadow===2048)){
        this.coastRadianceRequested=true
        loadProbe('coast-environment.bin',unpackCoastRadiance,maps=>{
          if(this.closed){if(maps)disposeCoastRadiance(maps)}
          else this.coastRadiance=maps
        })
      }
    }
    this.lightObserver(id,false,2048)
    this.lightFilm(id,false,filmShadow)
    this.floor.fit(this.subject.spec,this.subject.group.getObjectByName('Coast · sand dunes'))
    this.floor.visible=this.layers.grid
    if(id!=='coast-station')this.cameraModel.setGround(groundY)
    this.scene.background=new T.Color(id==='lamp-workshop'?'#97938c':'#e4e5da')
    this.scene.fog=id==='weighbridge'?null:new T.FogExp2(this.subject.spec.background,id==='coast-station'?.000004:.00011)
    const flags=new URLSearchParams(location.search), raw=flags.get('raw')==='1'
    this.film.renderer.toneMapping=raw ? T.NoToneMapping : T.AgXToneMapping
    this.film.setAppearance(raw ? neutralStock : filmStocks[id],!raw && flags.get('grain')!=='0')
    this.scene.environment=null
    this.photoScene.environment=null
    this.subjectRadiance.forEach(target=>target.dispose());this.subjectRadiance=[]
    this.photoScene.environmentIntensity=id==='coast-station'?.235:1
    this.scene.environmentIntensity=this.photoScene.environmentIntensity
    this.camera.far=id==='coast-station'?12000000:480000
    this.camera.updateProjectionMatrix()
    this.film.renderer.toneMappingExposure=id==='weighbridge'?2**1.55:id==='coast-station'?1.25:1.82
  }
  private setCameraEnvironment(texture:T.Texture){
    this.cameraModel.group.traverse(object=>{
      if(object instanceof T.Mesh && object.material instanceof T.MeshStandardMaterial){
        object.material.envMap=texture
        object.material.envMapIntensity=.65
      }
    })
  }
  private applyOfficeCameraEnvironment(){
    if(!this.environmentMap){
      const room=new RoomEnvironment(),pmrem=new T.PMREMGenerator(this.gl)
      try{this.environmentMap=pmrem.fromScene(room,.03)}finally{room.dispose();pmrem.dispose()}
    }
    this.setCameraEnvironment(this.environmentMap.texture)
    this.officeCameraLightPending=false
  }
  private captureSubjectLight(){
    if(this.subject.spec.id==='weighbridge')return
    if(this.subject.spec.id==='coast-station'&&this.coastRadiance){
      const full=this.coastShadowSize===4096
      const maps=this.coastRadiance
      this.photoScene.environment=full?maps.filmLarge:maps.filmSmall
      this.scene.environment=full?maps.observerLarge:maps.observerSmall
      this.lightObserver('coast-station',true);this.lightFilm('coast-station',true)
      this.setCameraEnvironment(this.scene.environment)
      return
    }
    if(this.subject.spec.id==='lamp-workshop'&&this.lampEnvironment){
      this.photoScene.environment=this.scene.environment=this.lampEnvironment
      this.setCameraEnvironment(this.lampEnvironment)
      return
    }
    if(this.subjectRadiance[0]&&this.subjectRadiance[1])return
    // Capture one local radiance probe after all scene images have decoded.
    // Windows, foliage, paving and sky become diffuse bounce and reflections
    // at the material roughness. The optical and observer scenes retain the
    // lighting measured at their own sky, background and shadow resolution.
    const excluded:(T.Object3D|T.Material)[]=[this.cameraModel.group,this.floor,this.helpers,this.rays,this.depthGuide]
    // A local probe describes light incident on the glass. Exclude the glass
    // itself from that capture, which also avoids a transmission buffer for
    // the disposable cube camera. Hide the glass in both material variants.
    this.photoSubject.traverse(object=>{
      if(object instanceof T.Mesh && object.material instanceof T.MeshPhysicalMaterial && object.material.transmission>0)
        excluded.push(object.material,this.observerMaterials.get(object.material)!)
    })
    const visible=excluded.map(item=>item.visible)
    // Preserve the window jamb and its highlights on the small brass faces.
    const lamp=this.subject.spec.id==='lamp-workshop'
    const coast=this.subject.spec.id==='coast-station'
    const size=lamp?256:128
    const position=coast?new T.Vector3(-300,1450,520):new T.Vector3(109,-72,-581)
    try {
      excluded.forEach(item=>{item.visible=false})
      const renderer=this.gl
      for(const [slot,scene] of [this.photoScene,this.scene].entries()){
        if(this.subjectRadiance[slot]||renderer.getContext().isContextLost())continue
        const light=slot===0?this.lightFilm:this.lightObserver
        light(this.subject.spec.id,false)
        scene.environment=null
        renderer.shadowMap.needsUpdate=true
        const sky=lamp?scene.getObjectByName('lamp.window.emission'):undefined
        const background=scene.background
        if(lamp)scene.background=new T.Color(0,0,0)
        if(sky)sky.visible=false // Direct window radiance is already integrated over its panes.
        const pmrem=new T.PMREMGenerator(renderer)
        try {
          const env=pmrem.fromScene(scene,0,coast?30:6,coast?12000000:65000,{size,position})
          this.subjectRadiance[slot]=env;scene.environment=env.texture
        }finally{pmrem.dispose();scene.background=background;if(sky)sky.visible=true}
      }
      this.lightObserver(this.subject.spec.id,true);this.lightFilm(this.subject.spec.id,true)
      renderer.shadowMap.needsUpdate=this.observerShadowDirty=true
      if(this.scene.environment)this.setCameraEnvironment(this.scene.environment)
    }finally{
      excluded.forEach((item,i)=>{item.visible=visible[i]})
    }
  }
  private updateTags(){
    const {film}=frames(this.rig)
    const tag=(name:string,p:T.Vector3,show:boolean)=>{
      const el=this.tags.querySelector<HTMLElement>('[data-tag="'+name+'"]');if(!el)return
      p.project(this.camera)
      el.hidden=!show||p.z>1||p.z< -1||Math.abs(p.x)>.95||p.y>.96||p.y<-.90
      el.style.left=(p.x*.5+.5)*100+'%';el.style.top=(-p.y*.5+.5)*100+'%'
    }
    tag('camera',vec(film.o).addScaledVector(vec(film.y),95),true)
    tag('focus',this.focusAnchor?.clone()??new T.Vector3(),this.layers.planes&&!!this.focusAnchor)
  }
  private adaptFieldOfView(){
    const fov={perspective:36,detail:33,side:28,top:29}[this.view]
    const scale=Math.max(1,(this.view==='detail'?1.35:1.86)/this.camera.aspect)
    this.camera.fov=2*Math.atan(Math.tan(T.MathUtils.degToRad(fov/2))*scale)*180/Math.PI
  }
  private updateRayDepth(){
    const diagram=this.view==='side'||this.view==='top'
    for(const ray of this.rays.children){
      if(ray instanceof T.LineSegments||ray instanceof T.Points)ray.material.depthTest=!diagram
    }
  }
  private applyOfficeSection(){
    // Only the observer's materials receive section planes. The photographic
    // pass keeps the room enclosed, including when using the same renderer.
    this.subject.group.traverse(object=>{
      if(!(object instanceof T.Mesh))return
      for(const material of Array.isArray(object.material)?object.material:[object.material])
        material.clippingPlanes=this.sectionPlanes
    })
  }
  setView(view:View){
    this.constructionOutline.visible=view==='side'||view==='top'
    this.view=view;this.updateRayDepth();const c=this.camera
    this.updateDepthGuide()
    // In the two section views, open the roof or the wall facing the
    // observer. The photographic scene and its lighting remain enclosed.
    this.sectionPlanes=[]
    const office=this.subject.spec.id==='weighbridge'
    if(office){
      // Open the model behind the tripod for the observer's external view.
      this.sectionPlanes=[new T.Plane(new T.Vector3(0,0,-1),4930),new T.Plane(new T.Vector3(0,-1,0),2650)]
      if(view==='side')this.sectionPlanes.push(new T.Plane(new T.Vector3(1,0,0),2050))
      this.applyOfficeSection()
    }
    if(view==='perspective'){
      if(this.rig.station){
        const {lens}=frames(this.rig),station=vec(this.rig.station)
        c.position.copy(station).addScaledVector(vec(lens.n),2300).addScaledVector(vec(lens.x),-1200)
        c.position.y=station.y+850
        this.controls.target.copy(station).addScaledVector(vec(lens.n),-1900)
        this.controls.target.y=station.y+50
      }else{
        const pose=this.subject.spec.observer
        c.position.set(...pose.position);this.controls.target.set(...pose.target)
      }
    }else if(this.rig.station){
      const station=vec(this.rig.station??[0,0,0])
      if(view==='detail'){
        c.position.copy(station).add(new T.Vector3(395,175,470))
        this.controls.target.copy(station).add(new T.Vector3(0,-40,80))
      }else if(this.subject.spec.id==='weighbridge'){
        // Keep the entire tripod and the object at its own selected station
        // in the section; the distant warehouse is off-axis for the close-up.
        const preset=[...Object.values(weighbridgeFramings),weighbridgeDesk,previousDoorway].find(p=>p.station.every((v,i)=>v===this.rig.station![i]))
        const target=vec(preset?.point??this.subject.targets.sphere)
        const middle=station.clone().lerp(target,.5)
        if(view==='side')middle.y=(Math.max(station.y,target.y)+210)/2
        const distance=Math.max(3500,Math.abs(station.z-target.z)*1.55+750,Math.abs(station.x-target.x)*1.55+750)
        this.controls.target.copy(middle)
        c.position.copy(middle).add(view==='side'?new T.Vector3(-distance,180,0):new T.Vector3(0,distance,1))
      }else{
        // Frame the current tripod and its field in the diagram.
        const target=new T.Vector3(0,950,0),middle=station.clone().lerp(target,.5)
        const distance=Math.max(2400,station.distanceTo(target)*1.35)
        this.controls.target.copy(middle)
        c.position.copy(middle).add(view==='side'?new T.Vector3(-distance,220,0):new T.Vector3(0,distance,1))
      }
    }else if(view==='detail'){
      c.position.set(350,155,-275);this.controls.target.set(0,-16,85)
    }else if(view==='side'){
      const z=this.subject.spec.bounds.min[2]*.4
      c.position.set(-z*3.6,80,z);this.controls.target.set(0,-56,z)
    }else{
      const z=this.subject.spec.bounds.min[2]*.4
      c.position.set(0,-z*3.6,z);this.controls.target.set(0,-80,z-1)
    }
    this.controls.enableRotate=true;this.adaptFieldOfView();c.updateProjectionMatrix();this.controls.update();this.dirty=true
  }
  zoom(scale:number){
    this.camera.position.sub(this.controls.target).multiplyScalar(scale).clampLength(this.controls.minDistance,this.controls.maxDistance).add(this.controls.target);this.controls.update();this.dirty=true
  }
  home(){this.setView(this.view)}
  setScene(id:SceneId,startingRig=this.rig){
    if(this.subject.spec.id===id)return
    this.film.resumeFilmDisplay()
    this.releaseViewMaterials()
    if(this.subject.spec.id==='coast-station'&&this.coastRadiance)disposeCoastRadiance(this.coastRadiance)
    if(this.subject.spec.id==='lamp-workshop')this.lampEnvironment?.dispose()
    if(this.subject.spec.id==='weighbridge'){
      this.officeSky?.dispose();this.environmentMap?.dispose();this.environmentMap=null
    }
    this.scene.remove(this.subject.group);this.photoScene.remove(this.photoSubject)
    this.floor.clear()
    const coast=this.subject.spec.id==='coast-station'
    if(coast&&id==='lamp-workshop'&&sceneryIsReady()&&!this.liveProbe){
      const memory=(navigator as Navigator & {deviceMemory?:number}).deviceMemory??0
      const compact=matchMedia('(pointer:coarse), (max-width:900px)').matches
      this.coastCache.keep(this.subject,!compact&&memory>=8)
    }
    disposeObjects(this.subject.group,this.coastCache.subject!==this.subject)
    if(id==='weighbridge'){
      this.evictCoast()
      releaseSandFields()
    }
    const next=id==='coast-station'&&this.coastCache.subject?this.coastCache.subject:
      createScenePreset(id,coastSurvey(),this.coastCache.tiles)
    if(id==='coast-station')this.coastCache.clear()
    this.subject=next;this.photoSubject=next.group.clone(true)
    this.surfaces=new ProbeSurfaces(this.photoSubject)
    this.scene.add(next.group);this.photoScene.add(this.photoSubject)
    this.photoScene.background=new T.Color(next.spec.background)
    this.configureEnvironment()
    this.prepareViewMaterials(next.group)
    this.loadSceneModel()
    if(sceneryIsReady())this.captureSubjectLight()
    this.gl.shadowMap.needsUpdate=this.observerShadowDirty=true
    this.film.setLoupe(1)
    this.setView(this.view);this.setRig(startingRig)
    this.resizeViews()
  }
  setPeaking(enabled:boolean){this.film.setPeaking(enabled)}
  setSharpReference(enabled:boolean){this.film.setSharpReference(enabled)}
  setFocusPin(canvas:HTMLCanvasElement|null,center?:FilmPoint,zoom?:LoupeZoom){this.film.setFocusPin(canvas,center,zoom)}
  setLoupe(zoom:LoupeZoom,center?:FilmPoint){this.film.setLoupe(zoom,center)}
  probeOccluded(key:string,lensOrigin:V,point:V){return this.surfaces.occluded(key,lensOrigin,point)}
  pickFilm(p:FilmPoint):V|null{
    const {lens,film}=frames(this.rig)
    const ray=objectRay(lens,film,this.rig.focal,p.x,p.y,0,0)
    return this.surfaces.pick(ray.origin,ray.direction)
  }
  setLayers(layers:Layers){
    const depthChanged=!!this.layers.depth!==!!layers.depth
    this.layers=layers;this.helpers.visible=layers.planes;this.rays.visible=layers.rays
    if(depthChanged)this.updateDepthGuide()
    this.floor.visible=layers.grid
    this.dirty=true
  }
  setRig(r:Rig){
    const apertureOnly=onlyApertureChanged(this.rig,r)
    const stationChanged=this.rig.station!==r.station
    this.rig=r
    this.film.setState(r,lensPresets.find(lens=>lens.focal===r.focal)?.apertures[0]??Infinity)
    if(this.filmCanvas.clientWidth)this.film.resize(this.filmCanvas.clientWidth)
    const {lens,film}=frames(r),bounds=this.subject.spec.bounds
    const slice=focusSlice(lens,film,r,bounds)
    this.updateRays(lens,film,r,slice.vertices)
    this.updateDepthGuide()
    if(apertureOnly){
      // The iris changes ray bundles and depth of field. All shadow casters
      // and the plane of sharp focus keep their positions.
      if(this.layers.rays||this.depthGuide.visible)this.dirty=true
      return
    }
    this.cameraModel.group.position.set(...(r.station??[0,0,0] as V))
    if(r.station){
      const ground=this.subject.spec.id==='coast-station'?coastGroundHeight(r.station[0],r.station[2]):this.subject.spec.groundY??0
      this.cameraModel.setGround(ground-r.station[1])
    }
    if(stationChanged)this.setView(this.view)
    this.cameraModel.update(mat(localFrame(r.front,0)),mat(localFrame(r.rear,r.extension)),r.height>r.width)
    this.cameraModel.bodyAssembly.rotation.set(r.pitch*Math.PI/180,r.yaw*Math.PI/180,0,'YXZ')
    this.cameraModel.bodyAssembly.position.set(...sub(tripodPivot,rotate(tripodPivot,r.pitch,r.yaw)))
    clearGroup(this.planeFaces)
    const corners=[[-1,-1],[1,-1],[1,1],[-1,1]]
    for(const [frame,w,h,color] of [[lens,176,172,0xc98c4e],[film,r.width,r.height,0x4d8081]] as const){
      const points=corners.map(([x,y])=>vec(frame.o).addScaledVector(vec(frame.x),x*w/2).addScaledVector(vec(frame.y),y*h/2))
      this.planeFaces.add(polygon(points,color,.048))
    }
    const patch=slice.vertices.map(vec)
    this.contour.update(lens,film,r,bounds,slice.vertices.length>=3)
    this.constructionOutline.setSlice(slice.vertices,Math.max(...sub(bounds.max,bounds.min)))
    this.focusAnchor=null
    if(patch.length){
      this.planeFaces.add(polygon(patch,0x297a59,.14))
      this.focusAnchor=slice.axisPoint?vec(slice.axisPoint):patch.reduce((sum,p)=>sum.add(p),new T.Vector3()).divideScalar(patch.length)
    }
    const label=this.tags.querySelector<HTMLElement>('[data-tag="focus"]')
    if(label){
      label.textContent=slice.axisPoint?'轴上合焦点':'焦平面'
      label.classList.toggle('axis-focus',!!slice.axisPoint)
      label.title=slice.axisPoint?'镜头光轴与物方焦平面的交点':'片幅内的物方焦平面'
    }
    this.cameraModel.setLens(r.focal)
    this.observerShadowDirty=true;this.dirty=true
  }
  private updateRays(lens:Frame,film:Frame,r:Rig,vertices:V[]){
    clearGroup(this.rays)
    const rayVertices:T.Vector3[]=[],focusPoints:T.Vector3[]=[]
    for(const bundle of focusGuideBundles(lens,film,r,this.subject.spec.bounds,vertices)){
      for(const ray of bundle.paths)rayVertices.push(vec(bundle.sensor),vec(ray.pupil),vec(ray.pupil),vec(ray.end))
      if(bundle.focus&&!bundle.center)focusPoints.push(vec(bundle.focus))
    }
    if(rayVertices.length){
      const material=new T.LineBasicMaterial({color:0xee9139,fog:false,toneMapped:false,
        transparent:true,opacity:.92,depthTest:false,depthWrite:false})
      const lines=new T.LineSegments(new T.BufferGeometry().setFromPoints(rayVertices),material)
      lines.renderOrder=10;this.rays.add(lines)
    }
    if(focusPoints.length){
      const markers=new T.Points(new T.BufferGeometry().setFromPoints(focusPoints),new T.ShaderMaterial({
        uniforms:{pixelRatio:{value:this.observerDensity}},depthTest:false,depthWrite:false,transparent:true,
        vertexShader:'uniform float pixelRatio; void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_PointSize=7.*pixelRatio;}',
        fragmentShader:`void main(){
          float r=length(gl_PointCoord-.5);
          vec3 color=mix(vec3(1.,.78,.33),vec3(.32,.16,.06),smoothstep(.26,.36,r));
          gl_FragColor=vec4(color,1.-smoothstep(.40,.50,r));
        }`
      }))
      markers.renderOrder=11;this.rays.add(markers)
    }
    this.updateRayDepth()
  }
  private updateDepthGuide(){
    const view=this.view
    this.depthGuide.visible=!!this.layers.depth&&(view==='side'||view==='top')
    if(!this.depthGuide.visible||(view!=='side'&&view!=='top'))return
    const {lens,film}=frames(this.rig)
    this.depthGuide.update(lens,film,this.rig,this.subject.spec.bounds,view)
  }
  private async waitForSubject(){
    const subject=this.subject
    await this.modelLoad
    if(this.closed||subject!==this.subject||!this.modelReady)throw Error('取景场景已更换或载入失败。')
  }
  async capture(){await this.waitForSubject();return this.film.captureFullFrame(this.photoScene)}
  async capturePrint(signal?:AbortSignal){await this.waitForSubject();return this.film.capturePrint(this.photoScene,signal)}
  private evictCoast(){
    if(this.coastCache.subject)disposeObjects(this.coastCache.subject.group)
    this.coastCache.clear()
  }
  dispose(){
    this.closed=true;this.lampEnvironment?.dispose()
    this.releaseViewMaterials()
    this.evictCoast();releaseSandFields()
    if(this.coastRadiance)disposeCoastRadiance(this.coastRadiance)
    this.officeSky?.dispose()
    cancelAnimationFrame(this.animation);this.observer.disconnect();this.controls.dispose();this.clean.forEach(f=>f())
    disposeObjects(this.scene)
    const photoLights=this.photoScene.getObjectByName('lamp.daylight')
    if(photoLights)disposeObjects(photoLights)
    this.subjectRadiance.forEach(target=>target.dispose())
    for(const scene of [this.scene,this.photoScene])scene.traverse(object=>{
      if(object instanceof T.SpotLight||object instanceof T.DirectionalLight)object.shadow.dispose()
    })
    this.environmentMap?.dispose();this.film.dispose()
  }
}
function disposeObjects(group:T.Object3D,closeImages=true){
  const geometries=new Set<T.BufferGeometry>(),materials=new Set<T.Material>(),textures=new Set<T.Texture>()
  group.traverse(o=>{
    if(!(o instanceof T.Mesh||o instanceof T.Line||o instanceof T.Points))return
    geometries.add(o.geometry)
    for(const m of Array.isArray(o.material)?o.material:[o.material]){
      materials.add(m)
      for(const value of Object.values(m))if(value instanceof T.Texture)textures.add(value)
    }
  })
  geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose())
  for(const texture of textures){
    texture.dispose()
    if(closeImages&&typeof ImageBitmap!=='undefined'&&texture.image instanceof ImageBitmap)texture.image.close()
  }
}
