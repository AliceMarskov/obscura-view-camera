import * as T from 'three'
import {imageAsset} from './photographic.ts'

export const lampReturnRange=2
export function lampReturnReceivers(set:T.Group){
  const surfaces:T.Mesh<T.BufferGeometry,T.MeshStandardMaterial>[]=[]
  set.traverse(object=>{
    if(object instanceof T.Mesh && object.material instanceof T.MeshStandardMaterial)surfaces.push(object)
  })
  return surfaces
}

/** Unit-albedo outgoing diffuse radiance from paths with at least one
 * reflection before the receiver. Specular return stays view-dependent. */
export function applyLampReturn(set:T.Group){
  if(typeof document==='undefined')return
  const receivers=lampReturnReceivers(set),patched=new Set<T.Material>()
  const ready={value:0},power={value:1}
  for(const {geometry,material} of receivers){
    const count=geometry.getAttribute('position').count
    geometry.setAttribute('lampReturn',new T.Uint8BufferAttribute(new Uint8Array(count*3),3,true))
    if(patched.has(material))continue
    patched.add(material)
    material.userData.lampReturnPower=power
    const previous=material.onBeforeCompile,cacheKey=material.customProgramCacheKey()
    material.onBeforeCompile=function(shader,renderer){
      previous.call(this,shader,renderer)
      shader.uniforms.returnReady=ready;shader.uniforms.returnPower=power
      shader.vertexShader='attribute vec3 lampReturn; varying vec3 localReturn;\n'+shader.vertexShader
        .replace('#include <begin_vertex>',`#include <begin_vertex>\nlocalReturn=${lampReturnRange.toFixed(1)}*lampReturn*lampReturn;`)
      const sum='vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;'
      shader.fragmentShader='varying vec3 localReturn; uniform float returnReady,returnPower;\n'+shader.fragmentShader
        .replace(sum,'reflectedLight.indirectDiffuse=mix(reflectedLight.indirectDiffuse,material.diffuseColor*localReturn*returnPower,returnReady);\n'+sum)
    }
    material.customProgramCacheKey=()=>cacheKey+'.localDiffuseReturn'
  }
  void imageAsset('lamp-indirect.webp',image=>{
    const canvas=document.createElement('canvas');canvas.width=image.width;canvas.height=image.height
    const dc=canvas.getContext('2d')!;dc.drawImage(image,0,0)
    const bytes=dc.getImageData(0,0,canvas.width,canvas.height).data
    let offset=4
    if(bytes[0]!==76||bytes[1]!==82||bytes[2]!==1)throw Error('Invalid lamp return')
    for(const {geometry} of receivers){
      const attr=geometry.getAttribute('lampReturn') as T.BufferAttribute
      const count=bytes[offset]+256*bytes[offset+1]+65536*bytes[offset+2]
      if(count!==attr.count||offset+4*(1+count)>bytes.length)throw Error('Incorrect lamp return count')
      offset+=4
      for(let j=0;j<count;j++,offset+=4)for(let c=0;c<3;c++)
        attr.array[3*j+c]=bytes[offset+c]
      attr.needsUpdate=true
    }
    ready.value=1
  })
}
