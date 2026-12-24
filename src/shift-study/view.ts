import * as T from 'three'
import {GroundGlass} from '../ground-glass'
import {frames,objectRay,type Rig} from '../optics'
import type {FilmPoint} from '../focus-feedback'
import {ProbeSurfaces} from '../probe-surfaces'
import {illuminate,configureFilm,disposeObjects} from '../scene-light'
import {CoastCache} from '../coast-cache'
import {coastSurvey} from '../coast-terrain'
import {releaseSandFields} from '../scenes/coast-land'
import type {CoastOpening} from '../scenes/coast'
import {loadProbe} from '../environment-probe'
import {unpackCoastRadiance,disposeCoastRadiance,type CoastRadiance} from '../coast-radiance'
import {applyWindowReflection} from '../lamp-light'
import {loadLampRadiance} from '../lamp-radiance'
import {weighbridgeSky} from '../scenes/weighbridge-sky'
import {loadWeighbridge} from '../scenes/weighbridge'
import {onDetailReady,onSceneryReady,sceneryIsReady} from '../scenes/photographic'
import {stopOverview} from '../scenes/coast-overview'
import {loadState,recoverAsset} from '../load-status'
import {createScenePreset,type SceneId} from '../scenes'

function waitForTextures(){
  if(sceneryIsReady())return Promise.resolve()
  return new Promise<void>(resolve=>{
    const off=onSceneryReady(()=>{off();resolve()})
  })
}

// The study has one sensor and one scene. No mechanical model, cutaway,
// focus-plane meshes, duplicate scene or observer materials are constructed.
export class StudyView{
  readonly film:GroundGlass
  private scene=new T.Scene()
  private light=illuminate(this.scene)
  private subject?:ReturnType<typeof createScenePreset>
  private surfaces?:ProbeSurfaces
  private coastCache=new CoastCache()
  private coastMap?:CoastRadiance
  private lampMap?:T.DataTexture
  private sky?:T.Texture
  private fallback?:T.WebGLRenderTarget
  private transmission=new Set<{value:T.Texture|null}>()
  private frame=0
  private ready=false
  private closed=false
  private rig:Rig
  private clearDetail:()=>void

  constructor(canvas:HTMLCanvasElement,rig:Rig,renderer?:T.WebGLRenderer){
    this.rig=rig
    this.film=new GroundGlass(canvas,rig,renderer)
    this.clearDetail=onDetailReady(()=>this.film.setState(this.rig))
    this.film.resize(canvas.clientWidth)
    canvas.addEventListener('webglcontextrestored',this.restore)
    this.frame=requestAnimationFrame(this.draw)
  }
  private draw=()=>{
    if(this.ready&&this.film.pending)this.film.render(this.scene)
    this.frame=requestAnimationFrame(this.draw)
  }
  private restore=()=>{
    if(this.ready&&this.fallback)this.prepareEnvironment()
  }
  private prepareEnvironment(){
    const id=this.subject!.spec.id
    if(id==='weighbridge')return
    const renderer=this.film.renderer
    const lamp=id==='lamp-workshop'
    const shadow=Math.min(renderer.capabilities.maxTextureSize,!lamp&&innerWidth>=760?4096:2048)
    this.light(id,false,shadow)
    const map=lamp?this.lampMap:shadow===4096?this.coastMap?.filmLarge:this.coastMap?.filmSmall
    if(map)this.scene.environment=map
    else{
      // Fallback for missing probe files. Keep refractive objects out of their own reflection.
      const hidden=new Set<T.Material|T.Object3D>()
      const source=this.scene.getObjectByName('lamp.window.emission')
      if(source?.visible)hidden.add(source)
      this.scene.traverse(obj=>{
        if(obj instanceof T.Mesh&&obj.material instanceof T.MeshPhysicalMaterial&&
          obj.material.transmission>0&&obj.material.visible)hidden.add(obj.material)
      })
      const background=this.scene.background
      const generator=new T.PMREMGenerator(renderer)
      this.fallback?.dispose()
      try{
        hidden.forEach(obj=>obj.visible=false)
        this.scene.environment=null
        if(lamp)this.scene.background=new T.Color(0)
        const position=lamp?new T.Vector3(109,-72,-581):new T.Vector3(-300,1450,520)
        this.fallback=generator.fromScene(this.scene,0,lamp?6:30,lamp?65000:12000000,{size:lamp?256:128,position})
        this.scene.environment=this.fallback.texture
      }finally{
        generator.dispose()
        this.scene.background=background
        hidden.forEach(obj=>obj.visible=true)
      }
    }
    this.light(id,true,shadow)
    renderer.shadowMap.needsUpdate=true
  }

  private release(next?:SceneId){
    this.ready=false
    this.surfaces=undefined
    this.scene.background=this.scene.environment=null
    this.sky?.dispose()
    this.fallback?.dispose()
    this.fallback=undefined
    this.sky=undefined
    for(const target of new Set([...this.transmission].map(t=>t.value?.renderTarget)))target?.dispose()
    this.transmission.clear()
    if(this.coastMap)disposeCoastRadiance(this.coastMap)
    this.lampMap?.dispose()
    this.coastMap=undefined
    this.lampMap=undefined
    if(this.subject){
      if(this.subject.spec.id==='coast-station'&&next==='lamp-workshop'&&!loadState().preview){
        const memory=(navigator as Navigator & {deviceMemory?:number}).deviceMemory??0
        this.coastCache.keep(this.subject,memory>=8&&!matchMedia('(pointer:coarse), (max-width:900px)').matches)
      }
      if(this.subject.spec.id==='coast-station')stopOverview()
      this.scene.remove(this.subject.group)
      disposeObjects(this.subject.group,this.coastCache.subject!==this.subject)
      this.subject=undefined
    }
    if(!next||next==='weighbridge'){
      if(this.coastCache.subject)disposeObjects(this.coastCache.subject.group)
      this.coastCache.clear()
      releaseSandFields()
    }
  }
  async open(id:SceneId,rig:Rig,opening?:CoastOpening){
    this.release(id)
    const subject=id==='coast-station'&&this.coastCache.subject?this.coastCache.subject:
      createScenePreset(id,coastSurvey(),this.coastCache.tiles,opening)
    this.subject=subject
    if(id==='coast-station')this.coastCache.clear()
    this.scene.add(subject.group)
    this.scene.background=new T.Color(subject.spec.background)
    configureFilm(this.film,this.scene,id)
    this.setRig(rig)
    this.light(id)
    if(id==='weighbridge'){
      this.sky=weighbridgeSky(texture=>{if(this.subject===subject)this.scene.background=texture})
      const model=await recoverAsset('weighbridge.glb',loadWeighbridge)
      if(this.subject!==subject){disposeObjects(model);return}
      subject.group.add(model)
      this.scene.background=this.sky
    }else if(id==='coast-station'){
      if(opening?.radiance!==undefined)this.coastMap=opening.radiance??undefined
      else loadProbe('coast-environment.bin',unpackCoastRadiance,maps=>{
        if(!maps)return
        if(this.subject===subject)this.coastMap=maps
        else disposeCoastRadiance(maps)
      })
    }else{
      applyWindowReflection(subject.group)
      const seen=new Set<T.Material>()
      subject.group.traverse(obj=>{
        if(!(obj instanceof T.Mesh)||!(obj.material instanceof T.MeshPhysicalMaterial)||
          !obj.material.transmission||seen.has(obj.material))return
        const mat=obj.material,hook=mat.onBeforeCompile,key=mat.customProgramCacheKey()
        seen.add(mat)
        mat.onBeforeCompile=(shader,renderer)=>{
          hook.call(mat,shader,renderer)
          const sampler=shader.uniforms.transmissionSamplerMap
          if(sampler)this.transmission.add(sampler)
        }
        mat.customProgramCacheKey=()=>key
      })
      loadLampRadiance(map=>{
        if(!map)return
        if(this.subject===subject)this.lampMap=map
        else map.dispose()
      })
    }
    await waitForTextures()
    if(this.closed||this.subject!==subject)return
    this.prepareEnvironment()
    this.surfaces=new ProbeSurfaces(subject.group)
    if(this.film.renderer.extensions.has('KHR_parallel_shader_compile'))this.film.prepareMaterials(this.scene)
    this.ready=true
  }
  pickFilm(point:FilmPoint,r=this.rig){
    const {lens,film}=frames(r)
    const ray=objectRay(lens,film,r.focal,point.x,point.y,0,0)
    return this.surfaces?.pick(ray.origin,ray.direction)??null
  }
  setRig(r:Rig){
    this.rig=r
    this.film.setState(r)
  }
  exposeSheet(check:()=>void){return this.film.captureCanvas(this.scene,check)}
  capturePrint(){return this.film.capturePrint(this.scene)}
  dispose(){
    stopOverview()
    this.clearDetail()
    this.closed=true
    cancelAnimationFrame(this.frame)
    this.film.renderer.domElement.removeEventListener('webglcontextrestored',this.restore)
    this.release()
    this.light('weighbridge')
    this.scene.traverse(o=>{if(o instanceof T.DirectionalLight)o.shadow.dispose()})
    this.film.dispose()
  }
}
