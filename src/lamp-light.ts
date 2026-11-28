import * as T from 'three'
import {prepareAreaLights} from './area-light.ts'
import {lampWindow,windowPanes} from './scenes/lamp-window.ts'

export function workshopLights(){
  prepareAreaLights()
  const group=new T.Group()
  group.name='lamp.daylight'
  for(const [i,pane] of windowPanes.entries()){
    const light=new T.RectAreaLight(new T.Color(...pane.chroma),lampWindow.radiance*pane.sky,pane.width,pane.height)
    light.name='lamp.window.pane.'+i
    light.position.set(lampWindow.center[0],lampWindow.center[1]+pane.y,lampWindow.center[2]-pane.x)
    light.rotation.y=-Math.PI/2 // RectAreaLight emits along local −Z.
    group.add(light)
  }
  return group
}

// The standard rectangular-light path integrates the base GGX and diffuse
// lobes. Evaluate the clear varnish over the same six finite openings.
const baseSpec='reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );'
const withCoat=T.ShaderChunk.lights_physical_pars_fragment.replace(baseSpec,baseSpec+`
  #ifdef USE_CLEARCOAT
    vec2 ccUV=LTC_Uv(geometryClearcoatNormal,viewDir,material.clearcoatRoughness);
    vec4 ccT=texture2D(ltc_1,ccUV),ccF=texture2D(ltc_2,ccUV);
    mat3 ccInv=mat3(vec3(ccT.x,0.,ccT.y),vec3(0.,1.,0.),vec3(ccT.z,0.,ccT.w));
    clearcoatSpecularDirect+=lightColor*(.04*ccF.x+.96*ccF.y)*LTC_Evaluate(geometryClearcoatNormal,viewDir,position,ccInv,rectCoords);
  #endif`)

export function applyWindowReflection(group:T.Group){
  const patched=new Set<T.Material>()
  group.traverse(object=>{
    if(!(object instanceof T.Mesh))return
    const material=object.material
    if(!(material instanceof T.MeshPhysicalMaterial)||!material.clearcoat||patched.has(material))return
    patched.add(material)
    const previous=material.onBeforeCompile,cacheKey=material.customProgramCacheKey()
    material.onBeforeCompile=function(shader,renderer){
      previous.call(this,shader,renderer)
      shader.fragmentShader=shader.fragmentShader.replace('#include <lights_physical_pars_fragment>',withCoat)
    }
    material.customProgramCacheKey=()=>cacheKey+'.lampPaneCoat'
  })
}
