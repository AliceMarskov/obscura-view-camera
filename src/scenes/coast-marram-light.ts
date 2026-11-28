import * as T from 'three'
import {sceneryTexture} from './photographic.ts'
import {coastalSunlight} from './coast-sky.ts'

// Station coordinates in mm. Layers ascend in Y; within each layer X runs
// across the image and +Z down the rows. The offline survey reads this layout.
export const marramSurvey={
  origin:[-12800,-640,-3200],cell:[100,64,100],count:[144,40,250],columns:8,
  backScatter:[.46,.38,.23]
}

// Every strip builds a quad from (a,b,c), (c,b,d), with a→b and c→d
// following the leaf. A rolled blade scatters a highlight across those
// fibres. Supply an orthonormal frame to Three's anisotropic GGX material.
export function marramFibreTangents(geometry:T.BufferGeometry){
  const p=geometry.getAttribute('position'),normal=geometry.getAttribute('normal')
  const indices=geometry.index!.array,along=new Float32Array(p.count*3)
  function addSegment(a:number,b:number){
    const dx=p.getX(b)-p.getX(a),dy=p.getY(b)-p.getY(a),dz=p.getZ(b)-p.getZ(a)
    const i=3*a,j=3*b
    along[i]+=dx;along[i+1]+=dy;along[i+2]+=dz
    along[j]+=dx;along[j+1]+=dy;along[j+2]+=dz
  }
  for(let q=0;q<indices.length;q+=6){
    addSegment(indices[q],indices[q+1]);addSegment(indices[q+2],indices[q+5])
  }
  const tangent=new Int8Array(4*p.count),axis=new T.Vector3(),n=new T.Vector3()
  for(let i=0;i<p.count;i++){
    n.fromBufferAttribute(normal,i)
    axis.fromArray(along,3*i).cross(n)
    if(axis.lengthSq()<1e-10){
      if(Math.abs(n.z)<.9)axis.set(0,0,1);else axis.set(0,1,0)
      axis.cross(n)
    }
    axis.normalize()
    tangent[4*i]=Math.round(127*axis.x);tangent[4*i+1]=Math.round(127*axis.y)
    tangent[4*i+2]=Math.round(127*axis.z);tangent[4*i+3]=127
  }
  geometry.setAttribute('tangent',new T.Int8BufferAttribute(tangent,4,true))
}

/** Each red/green pair measures access to the sun and sky inside the bank. */
export function marramLight(){
  const chart=sceneryTexture('coast-marram-light.webp')
  chart.colorSpace=T.NoColorSpace;chart.flipY=false;chart.generateMipmaps=false
  chart.minFilter=chart.magFilter=T.LinearFilter
  const {origin,cell,count,columns,backScatter}=marramSurvey
  const layers=Math.ceil(count[1]/columns)
  function apply(material:T.MeshStandardMaterial,card=false){
    material.onBeforeCompile=shader=>{
      shader.uniforms.marramLight={value:chart}
      shader.vertexShader=`
        uniform sampler2D marramLight;
        varying vec2 grassAccess;
        vec2 canopySlice(vec2 p, float y) {
          vec2 tile=vec2(mod(y,${columns}.),floor(y/${columns}.));
          vec2 size=vec2(${count[0]}.,${count[2]}.);
          return texture2D(marramLight,(tile*size+clamp(p,vec2(.5),size-.5))/(size*vec2(${columns}.,${layers}.))).rg;
        }
      `+shader.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        vec3 g=((modelMatrix*vec4(position,1.)).xyz-vec3(${origin}))/vec3(${cell});
        float y=clamp(g.y-.5,0.,${count[1]-1}.);
        vec3 edge=min(g,vec3(${count})-g);
        float inside=smoothstep(0.,2.,min(min(edge.x,edge.y),edge.z));
        grassAccess=mix(vec2(1.),mix(canopySlice(g.xz,floor(y)),canopySlice(g.xz,ceil(y)),fract(y)),inside);
      `)
      // The live map includes buildings and coarser grass shadows. Keep the
      // stronger obstruction when it and the canopy survey see the same leaves.
      const direct=coastalSunlight('min(liveSun, grassAccess.r)').replace(
        'directLight.color *= min(liveSun, grassAccess.r);',
        `directLight.color *= min(liveSun, grassAccess.r); {
         vec3 throughLeaf=min(diffuseColor.rgb*vec3(${backScatter}),max(vec3(0.),1.-diffuseColor.rgb));
         reflectedLight.directDiffuse += directLight.color * BRDF_Lambert(throughLeaf)
           * max(0.,-dot(geometryNormal,directLight.direction)); }`)
      shader.fragmentShader='varying vec2 grassAccess;\n'+shader.fragmentShader
        .replace('#include <lights_fragment_begin>','float liveSun=1.;\n'+direct)
        .replace('#include <lights_fragment_end>',`
          #include <lights_fragment_end>
          reflectedLight.indirectDiffuse *= mix(.16,1.,grassAccess.g);
          reflectedLight.indirectSpecular *= mix(.22,1.,grassAccess.g);
        `)
      if(card)shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_begin>',
        '#include <normal_fragment_begin>\nif (!gl_FrontFacing) normal = -normal;')
    }
  }
  return {apply,chart}
}
