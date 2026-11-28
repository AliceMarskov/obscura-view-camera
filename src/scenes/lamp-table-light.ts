import * as T from 'three'
import {sceneryTexture} from './photographic.ts'

// One texel covers 0.75 mm of the tabletop. Rows in the baked image run in +Z.
export const lampTableChart={x:-658,z:-1430,y:-177.55,spacing:.75,width:1920,height:1392} as const

export function applyLampTableLight(materials:T.MeshStandardMaterial[]){
  const map=sceneryTexture('lamp-table-light.webp')
  map.name='Tabletop window and room visibility'
  map.colorSpace=T.NoColorSpace;map.flipY=false
  const {x,z,y,spacing,width,height}=lampTableChart
  const transform=new T.Vector4(x,z,1/(width*spacing),1/(height*spacing))
  for(const material of materials){
    material.userData.lampTableReceiver=true
    const previous=material.onBeforeCompile.bind(material)
    const originalKey=material.customProgramCacheKey()
    material.onBeforeCompile=(shader,renderer)=>{
      previous(shader,renderer)
      shader.uniforms.tableVisibility={value:map}
      shader.uniforms.tableChart={value:transform}
      shader.uniforms.tablePlaneY={value:y}
      shader.vertexShader='varying vec3 vLampTable;\n'+shader.vertexShader
      shader.vertexShader=shader.vertexShader.replace('#include <project_vertex>',
        '#include <project_vertex>\nvLampTable=(modelMatrix*vec4(transformed,1.)).xyz;')
      shader.fragmentShader='varying vec3 vLampTable; uniform sampler2D tableVisibility; uniform vec4 tableChart; uniform float tablePlaneY;\n'+shader.fragmentShader
      shader.fragmentShader=shader.fragmentShader.replace('#include <aomap_fragment>',`#include <aomap_fragment>
        vec2 tableUV=(vLampTable.xz-tableChart.xy)*tableChart.zw;
        vec2 extent=min(tableUV,1.-tableUV);
        float onTable=smoothstep(0.,.016,min(extent.x,extent.y))*
          (1.-smoothstep(5.,22.,abs(vLampTable.y-tablePlaneY)));
        vec2 lightVisibility=mix(vec2(1.),texture2D(tableVisibility,tableUV).rg,onTable);
        reflectedLight.directDiffuse*=lightVisibility.r;
        reflectedLight.directSpecular*=lightVisibility.r;
        reflectedLight.indirectDiffuse*=lightVisibility.g;`)
    }
    material.customProgramCacheKey=()=>originalKey+'-table-visibility-v1'
  }
  // Both receivers belong to the same static set and share the same texture.
  materials[0].addEventListener('dispose',()=>map.dispose())
}
