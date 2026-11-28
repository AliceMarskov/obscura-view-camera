import * as T from 'three'
import type {GLTFParser} from 'three/examples/jsm/loaders/GLTFLoader.js'

type WestWall = {plaster:number;plasterScale:number;room:number;roomScale:number;sunMask:number;sunRGB:number[]}
type FixedDaylight = {light:number;lightScale:number;fineScale:number;additive?:boolean}
type Iron = {maps:number[];eyes:number[][];gains:number[];baseScale:number}

// A single GPU fence lets a phone report its own first frame from the file
// it actually opened. This probe is enabled only in the lighting study.
export function measureOfficeOpening(){
  function watch(){
    if(document.querySelector('[role="alert"]'))return
    const canvas=document.querySelector<HTMLCanvasElement>('.exposure canvas')
    if(!canvas||!Number(canvas.dataset.samples)||document.querySelector('.loading-scene,.opening-film')){
      requestAnimationFrame(watch)
      return
    }
    const gl=canvas.getContext('webgl2')
    const fence=gl?.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0)
    if(!gl||!fence)return
    gl.flush()
    function check(){
      const result=gl!.clientWaitSync(fence!,0,0)
      if(result===gl!.TIMEOUT_EXPIRED){requestAnimationFrame(check);return}
      gl!.deleteSync(fence!)
      if(result===gl!.WAIT_FAILED)return
      performance.mark('office-first-photo')
      document.dispatchEvent(new Event('office-first-photo'))
    }
    requestAnimationFrame(check)
  }
  requestAnimationFrame(watch)
}

async function surfaceMap(parser:GLTFParser,index:number,color=true):Promise<T.Texture>{
  const map:T.Texture=await parser.getDependency('texture',index)
  map.colorSpace=color?T.SRGBColorSpace:T.NoColorSpace
  map.anisotropy=8
  map.needsUpdate=true
  return map
}

export async function applyWallLight(material:T.MeshBasicMaterial,parser:GLTFParser,wall?:WestWall,daylight?:FixedDaylight){
  const [plaster,room,sun,light]=await Promise.all([wall&&surfaceMap(parser,wall.plaster),
    wall&&surfaceMap(parser,wall.room),wall&&surfaceMap(parser,wall.sunMask,false),
    daylight&&surfaceMap(parser,daylight.light)])
  material.onBeforeCompile=shader=>{
    if(wall)Object.assign(shader.uniforms,{
      wallPlaster:{value:plaster},wallRoom:{value:room},sunVisibility:{value:sun},
      plasterGain:{value:wall.plasterScale},roomGain:{value:wall.roomScale},
      sunRGB:{value:new T.Vector3().fromArray(wall.sunRGB)}
    })
    if(daylight)Object.assign(shader.uniforms,{
      fieldLight:{value:light},fieldGains:{value:new T.Vector2(daylight.fineScale,daylight.lightScale)}
    })
    const declarations=[
      wall?'uniform sampler2D wallPlaster,wallRoom,sunVisibility; uniform float plasterGain,roomGain; uniform vec3 sunRGB;':'',
      daylight?'uniform sampler2D fieldLight; uniform vec2 fieldGains;':''
    ].join('\n')
    const uv=wall?'uvRest':'vMapUv'
    const fine=`texture2D(map,${uv}).rgb`
    const field=`texture2D(fieldLight,${uv}).rgb * fieldGains.y`
    const response=daylight?`(${fine} * fieldGains.x ${daylight.additive?'+':'*'} ${field})`:fine
    const surface=`diffuseColor.rgb *= ${response};`
    shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\n'+declarations)
      .replace('#include <map_fragment>',wall?`
      float row=vMapUv.y*2304.0;
      if(row>980.0 && row<1964.0){
        vec2 west=vec2(vMapUv.x,(row-980.0)/984.0);
        vec3 paint=texture2D(wallPlaster,west).rgb*plasterGain;
        vec3 ambient=texture2D(wallRoom,west).rgb*roomGain;
        diffuseColor.rgb*=paint*(ambient+texture2D(sunVisibility,west).r*sunRGB);
      }else{
        vec2 uvRest=vec2(vMapUv.x,(row-(row>=1964.0?960.0:0.0))/1344.0);
        ${surface}
      }`:surface)
  }
  material.customProgramCacheKey=()=>`office-wall-west-${Boolean(wall)}-field-${Boolean(daylight)}-add-${Boolean(daylight?.additive)}`
  material.addEventListener('dispose',()=>{plaster?.dispose();room?.dispose();sun?.dispose();light?.dispose()})
}

export async function applyPupilReflection(material:T.MeshBasicMaterial,parser:GLTFParser,iron:Iron){
  const maps=await Promise.all(iron.maps.map(index=>surfaceMap(parser,index)))
  material.color.multiplyScalar(iron.baseScale)
  material.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,{
      pupilEye:{value:iron.eyes.map(p=>new T.Vector3().fromArray(p).multiplyScalar(1000))},
      lobeGain:{value:iron.gains}
    })
    maps.forEach((map,i)=>{shader.uniforms['lobe'+i]={value:map}})
    shader.vertexShader=shader.vertexShader.replace('#include <common>',`
      #include <common>
      uniform vec3 pupilEye[6];
      varying vec3 castingPosition;
      varying float pupilMode,trackWeight;`)
      .replace('#include <worldpos_vertex>',`
        #include <worldpos_vertex>
        castingPosition=(modelMatrix*vec4(position,1.0)).xyz;
        pupilMode=-1.0;
        vec3 travel=pupilEye[2]-pupilEye[1];
        float t=dot(cameraPosition-pupilEye[1],travel)/dot(travel,travel);
        trackWeight=1.0-smoothstep(20.0,160.0,distance(cameraPosition,pupilEye[1]+clamp(t,0.,1.)*travel));
        for(int i=0;i<6;i++){
          if(distance(cameraPosition,pupilEye[i])<=20.0)pupilMode=float(i);
        }`)
    shader.fragmentShader=shader.fragmentShader.replace('#include <common>',`
      #include <common>
      varying vec3 castingPosition;
      varying float pupilMode,trackWeight;
      uniform vec3 pupilEye[6];
      uniform float lobeGain[6];
      ${maps.map((_,i)=>'uniform sampler2D lobe'+i+';').join('\n')}
      vec3 castingLobe(int k,vec2 uv){
        ${maps.map((_,i)=>'if(k=='+i+')return texture2D(lobe'+i+',uv).rgb*lobeGain['+i+'];').join('\n')}
        return vec3(0.0);
      }`).replace('#include <opaque_fragment>',`
      if(pupilMode>=-.5 && pupilMode<5.5){
        outgoingLight+=castingLobe(int(pupilMode+.5),vMapUv);
      }else{
        vec3 toEye=normalize(cameraPosition-castingPosition);
        vec3 track=vec3(0.0);
        if(trackWeight>0.0){
          float a=length(toEye-normalize(pupilEye[1]-castingPosition));
          float b=length(toEye-normalize(pupilEye[2]-castingPosition));
          track=mix(castingLobe(1,vMapUv),castingLobe(2,vMapUv),a/max(a+b,.000001));
        }
        if(trackWeight<.99999){
          vec3 gloss=vec3(0.0);
          float weights=0.0;
          for(int i=0;i<6;i++){
            vec3 separation=toEye-normalize(pupilEye[i]-castingPosition);
            float w=1.0/max(.0000001,dot(separation,separation));
            gloss+=w*castingLobe(i,vMapUv);
            weights+=w;
          }
          outgoingLight+=mix(gloss/weights,track,trackWeight);
        }else{
          outgoingLight+=track;
        }
      }
      #include <opaque_fragment>`)
  }
  material.customProgramCacheKey=()=>'office-casting-pupil-v1'
  material.addEventListener('dispose',()=>maps.forEach(map=>map.dispose()))
}
