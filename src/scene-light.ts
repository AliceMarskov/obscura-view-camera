import * as T from 'three'
import {workshopLights} from './lamp-light'
import {filmStocks,neutralStock} from './film-stock'
import type {GroundGlass} from './ground-glass'
import type {SceneId} from './scenes'
import {coastSun} from './scenes/coast-land'
import {coastDaylight} from './scenes/coast-sky'

export function configureFilm(film:GroundGlass,scene:T.Scene,id:SceneId){
  const flags=new URLSearchParams(location.search), raw=flags.get('raw')==='1'
  film.renderer.toneMapping=raw ? T.NoToneMapping : T.AgXToneMapping
  film.setAppearance(raw ? neutralStock : filmStocks[id],!raw && flags.get('grain')!=='0')
  scene.environmentIntensity=id==='coast-station'?.235:1
  // Approved coastal print B. Keep the scene-linear metering path unchanged.
  film.renderer.toneMappingExposure=id==='weighbridge'?2**1.55:id==='coast-station'?1.25*(raw?1:2**(-1/3)):1.82
}

export function illuminate(scene:T.Scene) {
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

export function disposeObjects(group:T.Object3D,closeImages=true){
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
