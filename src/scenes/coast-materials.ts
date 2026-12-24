import * as T from 'three'
import {sceneryTexture} from './photographic.ts'
import {coastalSunlight,coastDaylight,coastSun} from './coast-sky.ts'
import {looseGrainShader,looseGrainTexture} from './coast-grains.ts'
import {coastSandFinish,toeSandTexture,toeSurvey} from './coast-land.ts'
import {rampLevel} from './coast-cart.ts'
import {loftChart,upperWindowField,westWindowField} from './coast-window.ts'
import {cedarPatina,hingeStainGLSL,nailSeatTexture,nailSurvey,oxideFinish,patinaSpan,patinaTexture,timberFinishTexture,timberGLSL} from './coast-timber-finish.ts'
import {joineryWashTexture} from './coast-joinery-wash.ts'
import cards from './coast-cards.json' with {type:'json'}

/** Fallback for surfaces absent from the orthographic charts. All distances
 * here are millimetres. The directional chart lookup below uses metres. */
export function coastIrradiance(geometry:T.BufferGeometry) {
  const p=geometry.getAttribute('position'), n=geometry.getAttribute('normal')
  const rgb=new Float32Array(p.count*3)
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
    const front=n.getZ(i)>.3 && z>-170 && z<520 && x>-80 && x<7080
    const side=Math.abs(n.getX(i))>.3 && (Math.abs(x)<130||Math.abs(x-7000)<130) && z<130 && z>-9760
    const ground=Math.exp(-Math.max(0,y-65)/740)
    // The front gable has a horizontal door hood, projecting 350 mm at y=3090.
    const lip=front?3090:side?3200:0
    const depth=lip-y,projection=front?350:221
    const edge0=front?425-x:-lengthOfWall-z, edge1=front?6575-x:-z
    // View factor of a finite horizontal rectangular shade for a vertical
    // receiver. Normalize against its upper (sky) half-hemisphere.
    let blocked=0
    if(lip&&depth>0){
      const slant=Math.hypot(projection,depth)
      const near=Math.atan2(edge0,depth)-depth/slant*Math.atan2(edge0,slant)
      const far=Math.atan2(edge1,depth)-depth/slant*Math.atan2(edge1,slant)
      blocked=(far-near)/Math.PI
    }
    const vertical=1-Math.abs(n.getY(i))
    const sand=ground*vertical
    rgb[3*i]=1+(.145*sand)-blocked*.35
    rgb[3*i+1]=1+(.035*sand)-blocked*.43
    rgb[3*i+2]=1-(.105*sand)-blocked*.54
  }
  geometry.setAttribute('coastIndirect',new T.BufferAttribute(rgb,3))
}
const lengthOfWall=9500

type CoastFinish='plain'|'paint'|'cedar'|'saltWood'|'glass'|'westGlass'|'upperGlass'|'loft'|'brick'|'forged'|'pivot'|'sillWood'|'sill'|'deck'|'lookout'
function makeCoastalMaterial(parameters:T.MeshStandardMaterialParameters,finish:CoastFinish,daylight:T.Texture,cedarLight:T.Texture,stockDetail:T.Texture,patina:T.Texture) {
  const material=new T.MeshStandardMaterial(parameters)
  const joineryWash=finish==='lookout'?joineryWashTexture():undefined
  if(joineryWash)material.addEventListener('dispose',()=>joineryWash.dispose())
  const format=typeof document!=='undefined'&&document.documentElement.hasAttribute('data-compact')?'avif':'webp'
  const windowMap=finish==='westGlass'?sceneryTexture('coast-west-window.'+format):finish==='upperGlass'?sceneryTexture('coast-upper-windows.'+format):undefined
  if(windowMap){
    windowMap.generateMipmaps=false;windowMap.minFilter=T.LinearFilter;windowMap.anisotropy=1
    material.addEventListener('dispose',()=>windowMap.dispose())
  }
  const loftLight=finish==='loft'?sceneryTexture('coast-loft-light.webp'):undefined
  if(loftLight){loftLight.generateMipmaps=false;loftLight.minFilter=T.LinearFilter;material.addEventListener('dispose',()=>loftLight.dispose())}
  const rain=finish==='cedar'?sceneryTexture('coast-sill-traces.webp'):undefined
  if(rain){rain.colorSpace=T.NoColorSpace;material.addEventListener('dispose',()=>rain.dispose())}
  const dust=finish==='deck'?{grains:looseGrainTexture(),quartz:sceneryTexture('coast-sand.webp')}:undefined
  let sandBed:T.DataTexture|undefined,nailMap:T.DataTexture|undefined
  if(dust){
    dust.quartz.wrapS=dust.quartz.wrapT=T.MirroredRepeatWrapping
    material.addEventListener('dispose',()=>{dust.grains.dispose();dust.quartz.dispose();sandBed?.dispose();nailMap?.dispose()})
  }
  material.onBeforeCompile=shader=>{
    shader.uniforms.shoreTransfer={value:daylight}
    if(['cedar','paint','deck','sillWood','lookout'].includes(finish)){
      shader.uniforms.timberDetail={value:stockDetail}
      shader.fragmentShader=timberGLSL+shader.fragmentShader
    }
    if(finish==='cedar'||finish==='lookout'||finish==='deck'){
      shader.uniforms.shorePatina={value:patina}
      shader.fragmentShader='uniform sampler2D shorePatina;\n'+shader.fragmentShader
    }
    if(finish==='sillWood'||finish==='paint')shader.fragmentShader=hingeStainGLSL+shader.fragmentShader
    shader.vertexShader=shader.vertexShader
      .replace('#include <common>','#include <common>\nattribute vec3 coastIndirect; varying vec3 coastalDiffuse,shorePoint,shoreNormal; varying vec2 coastalFace;')
      .replace('#include <begin_vertex>','#include <begin_vertex>\ncoastalDiffuse=coastIndirect; coastalFace=position.xy; shorePoint=position*.001; shoreNormal=normal;')
    shader.fragmentShader=shader.fragmentShader
      .replace('#include <common>',`
        #include <common>
        varying vec3 coastalDiffuse,shorePoint,shoreNormal;
        varying vec2 coastalFace;
        uniform sampler2D shoreTransfer;
        // The Cycles atlas divides each white-receiver value by a reference
        // card of the same orientation. Restore that radiometric scale before
        // applying albedo. The local probe is retained for specular light.
        const vec3 openFront=vec3(${cards.front.join(',')});
        const vec3 openWest=vec3(${cards.west.join(',')});
        const vec3 openDown=vec3(${cards.down.join(',')});
        // Six 80x80 directional depth surveys occupy the unallocated
        // strip above the soffits. Reject other receivers along a ray.
        vec4 outerCard(int index,vec3 p,vec3 face){
          if(face.z<=.32)return vec4(0.);
          ivec2 origin=ivec2(512+84*index,432);
          vec2 pos=clamp((p.xy+8.)*5.-.5,vec2(0.),vec2(78.999));
          vec2 fraction=fract(pos);
          vec4 sum=vec4(0.);
          // Test each tap against the tangent plane before filtering.
          // Interpolating depth between roof and sky invents a surface.
          for(int y=0;y<2;++y)for(int x=0;x<2;++x){
            ivec2 delta=ivec2(x,y);
            vec4 value=texelFetch(shoreTransfer,origin+ivec2(pos)+delta,0);
            vec2 d=vec2(delta)-fraction;
            float separation=abs(dot(face,vec3(.2*d,(value.a-.5)*16.-p.z)));
            float w=(1.-abs(d.x))*(1.-abs(d.y))*step(.01,value.a)*(1.-smoothstep(.055,.20,separation));
            sum+=vec4(2.*value.rgb,1.)*w;
          }
          return sum*(face.z*face.z*smoothstep(.32,.65,face.z));
        }
        vec3 exteriorLight(vec3 incoming, vec3 albedo){
          vec3 q=shorePoint-vec3(1.5,5.2,-4.9),n=normalize(shoreNormal);
          if(any(greaterThan(abs(q),vec3(7.95))))return incoming;
          vec3 zAxis=vec3(sign(n.z),1.,sign(n.z));
          vec3 xAxis=vec3(-sign(n.x),1.,sign(n.x));
          vec3 yAxis=vec3(1.,-sign(n.y),sign(n.y));
          vec4 c=outerCard(n.z>0.?0:1,q*zAxis,n*zAxis)
                +outerCard(n.x<0.?2:3,q.zyx*xAxis,n.zyx*xAxis)
                +outerCard(n.y>0.?4:5,q.xzy*yAxis,n.xzy*yAxis);
          return mix(incoming,albedo*c.rgb/max(.001,c.a),smoothstep(.02,.74,c.a));
        }
        vec3 localShoreLight(vec3 fallback, vec3 albedo) {
          // The underside sees a different hemisphere from either vertical
          // elevation. Its own orthographic Cycles pass is normalized against
          // a downward-facing card above sunlit sand.
          if(shoreNormal.y<-.32 && shorePoint.y>2.76 && shorePoint.y<3.66){
            float along=(shorePoint.z+9.74)/.0065;
            float across=(.065-shorePoint.x)/.0065;
            float hoodX=(shorePoint.x-.30)/.0125;
            float hoodZ=(shorePoint.z+.06)/.0125;
            vec2 pixel;
            if(along>=0. && along<1536. && across>=0. && across<64.){
              float strip=floor(along/512.);
              pixel=vec2(512.+clamp(along-512.*strip,.5,511.5),192.+64.*strip+clamp(across,.5,63.5));
            }else if(hoodX>=0. && hoodX<512. && hoodZ>=0. && hoodZ<48.){
              pixel=vec2(512.+clamp(hoodX,.5,511.5),384.+clamp(hoodZ,.5,47.5));
            }else return fallback;
            vec4 underside=texture2D(shoreTransfer,pixel/vec2(1024.,512.));
            float hit=step(.015,underside.a)*(1.-smoothstep(.015,.055,abs(underside.a+2.70-shorePoint.y)));
            return mix(fallback,albedo*(2.*underside.rgb*openDown),hit);
          }
          bool front=shoreNormal.z>.25 && shorePoint.z>-.32 && shorePoint.z<.63;
          bool west=shoreNormal.x<-.25 && shorePoint.x>-.63 && shorePoint.x<.32;
          if(!front && !west) return fallback;
          vec2 uv=front?vec2((shorePoint.x+.1)/7.2,shorePoint.y/7.2):vec2((shorePoint.z+9.55)/9.6,shorePoint.y/3.6);
          if(any(lessThan(uv,vec2(0.)))||any(greaterThan(uv,vec2(1.))))return fallback;
          vec4 atlas=texture2D(shoreTransfer,uv*(front?vec2(.5,1.):vec2(.5,.375))+(front?vec2(0.):vec2(.5,0.)));
          float depth=front?shorePoint.z:-shorePoint.x;
          float match=step(.012,atlas.a)*(1.-smoothstep(.022,.080,abs(atlas.a-.34-depth)));
          return mix(fallback,albedo*(2.*atlas.rgb*(front?openFront:openWest)),match);
        }`)
      .replace('#include <lights_fragment_end>',`
        #include <lights_fragment_end>
        vec3 coarseLight=exteriorLight(reflectedLight.indirectDiffuse*coastalDiffuse,material.diffuseColor);
        vec3 fieldLight=localShoreLight(coarseLight,material.diffuseColor);
        reflectedLight.indirectDiffuse=fieldLight;
      `)
    if(finish==='cedar'){
      shader.uniforms.cedarTransport={value:cedarLight}
      shader.uniforms.sillTraces={value:rain}
      shader.vertexShader=shader.vertexShader.replace('#include <common>',`
        #include <common>
        attribute vec4 shakeWeather;
        attribute vec3 shakeSection;
        attribute vec4 shakeDrain;
        attribute vec3 shakePatina;
        varying vec3 wallSurvey;
        varying vec4 surfaceWear;
        varying vec3 sectionAndSill;
        varying vec4 runoff;
      `).replace('#include <begin_vertex>',`
        #include <begin_vertex>
        surfaceWear=shakeWeather;
        sectionAndSill=shakeSection;
        runoff=shakeDrain;
        wallSurvey=shakePatina;
      `)
      shader.fragmentShader=shader.fragmentShader.replace('#include <common>',`
        #include <common>
        varying vec4 surfaceWear;
        varying vec3 sectionAndSill;
        varying vec4 runoff;
        varying vec3 wallSurvey;
        uniform sampler2D cedarTransport;
        uniform sampler2D sillTraces;
        vec4 coastalCedarField(vec3 point,vec3 norm){
          bool front=norm.z>.57 && point.z>-.005 && point.z<.046;
          bool west=norm.x<-.57 && point.x>-.046 && point.x<.005;
          if(!front&&!west)return vec4(0.);
          vec2 uv=front?vec2((point.x+.1)/7.2,point.y/7.2):vec2((point.z+9.55)/9.6,point.y/3.6);
          if(any(lessThanEqual(uv,vec2(0.)))||any(greaterThanEqual(uv,vec2(1.))))return vec4(0.);
          vec2 chart=front?vec2(1536.):vec2(1536.,576.);
          vec2 pixel=clamp(uv*chart,vec2(.5),chart-.5)+vec2(front?0.:1536.,0.);
          return texture2D(cedarTransport,pixel/vec2(3072.,1536.));
        }
      `).replace('#include <map_fragment>',`
      #include <map_fragment>
      vec4 fibreStock=readTimber(vMapUv);
      float fibres=dot(diffuseColor.rgb/max(diffuse,vec3(.001)),vec3(.2126,.7152,.0722));
      // Separate centimetre-scale stock colour from the narrow split fibres.
      // This mip covers roughly 30 mm of stock at its physical UV scale.
      float stockLod=log2(max(1.,float(textureSize(map,0).x)*.069));
      float stock=dot(textureLod(map,vMapUv,stockLod).rgb,vec3(.2126,.7152,.0722));
      float grain=clamp(pow(max(.025,fibres)/mix(.36,max(.15,stock),.70),1.06),.59,1.65);
      float value=dot(diffuseColor.rgb,vec3(.2126,.7152,.0722));
      vec3 timber=mix(diffuseColor.rgb,vec3(value),.21)*vec3(1.075,.985,.93)*grain;
      // A weathered butt retains pockets of brown between the raised silver
      // fibres. This changes reflectance only. The overlying piece casts the shadow.
      float growth=texture2D(map,vMapUv*vec2(.53,.32)+vec2(.17,.31)).r;
      float dryEnd=1.-smoothstep(4.,74.,surfaceWear.x);
      float silver=surfaceWear.y*(.35+.65*dryEnd)*smoothstep(.12,.49,growth+.15*(fibres-.32));
      float grey=dot(timber,vec3(.2126,.7152,.0722));
      diffuseColor.rgb=mix(timber,vec3(grey*1.16+.025,grey*1.15+.024,grey*1.12+.022),silver);
      diffuseColor.rgb*=1.+.27*dryEnd*surfaceWear.y*smoothstep(.24,.47,growth);
      float fibreValue=dot(diffuseColor.rgb,vec3(.2126,.7152,.0722));
      diffuseColor.rgb*=clamp(pow(max(.012,fibreValue)/.30,.29),.62,1.52);
      float height=surfaceWear.x;
      float cutFace=sectionAndSill.x;
      float pore=fibreStock.b,check=fibreStock.a;
      float salt=(.38+.62*surfaceWear.y)*smoothstep(.12,.68,pore)*(.48+.52*dryEnd);
      float neutral=dot(diffuseColor.rgb,vec3(.2126,.7152,.0722));
      diffuseColor.rgb=mix(diffuseColor.rgb,neutral*vec3(1.035,1.025,1.015)+vec3(.016),.41*salt)
        *(.95+.11*fibreStock.r-.26*check);
      float weatheredFace=smoothstep(.3,.85,max(abs(shoreNormal.x),abs(shoreNormal.z)));
      diffuseColor.rgb=mix(diffuseColor.rgb,neutral*vec3(.995,1.02,1.035)+vec3(.048,.044,.036),
        weatheredFace*(.24+.27*surfaceWear.y));
      if(cutFace>.5 && cutFace<1.5){
        float rings=cutRings(vMapUv);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(neutral*.97,neutral*.83,neutral*.68),.53)*(.88+.28*rings);
      }else if(cutFace>2.5){
        diffuseColor.rgb=mix(diffuseColor.rgb,neutral*vec3(.82,.70,.53),.60)*.52;
      }else if(cutFace>1.5){
        diffuseColor.rgb=mix(diffuseColor.rgb,neutral*vec3(.93,.68,.47),.45);
      }
      float water=0.;
      if(sectionAndSill.y>.5){
        // All pieces below one sill share the same continuous drainage field.
        // A projecting lip breaks a water trail locally without resetting it.
        float pattern=sectionAndSill.y-1.;
        vec2 uv=vec2(.5+.5*runoff.x/runoff.z,runoff.y/runoff.w);
        uv.x+=.0045*(pore-.5)+.0035*(growth-.38);
        vec2 local=clamp(uv,vec2(.002),vec2(.998));
        vec2 cell=vec2(mod(pattern,2.),floor(pattern/2.));
        vec2 address=.5*(cell+local);
        vec3 flow=texture2D(sillTraces,vec2(address.x,1.-address.y)).rgb;
        float fedMask=smoothstep(-.009,.006,uv.y)*(1.-smoothstep(.985,1.,uv.y));
        float retained=.79+.33*pore+.12*check-.085*dryEnd;
        water=clamp((flow.r*.71+flow.g*.64)*fedMask*retained,0.,1.);
        diffuseColor.rgb*=mix(vec3(1.),vec3(.205,.243,.162),water*(cutFace>.5?.72:1.));
        diffuseColor.rgb+=flow.b*.009*vec3(.91,.94,.84);
        if(sectionAndSill.z>0.){
          // The two iron clouts in a tower sill feed separate narrow runs.
          float down=max(0.,runoff.y);
          float reach=runoff.x<0.?395.:275.;
          float centre=runoff.z*sectionAndSill.z/255.+1.8*sin(down/55.)+1.6*(pore-.5);
          float radius=abs(abs(runoff.x)-centre);
          float bleed=exp(-pow(radius/mix(9.,3.3,min(1.,down/reach)),2.));
          float rust=bleed*fedMask*(1.-smoothstep(32.,reach,down))*(.71+.24*pore);
          diffuseColor.rgb*=mix(vec3(1.),vec3(.70,.41,.25),rust);
        }
      }else if(surfaceWear.z>.0){
        float t=clamp(runoff.y/runoff.w,0.,1.);
        float fork=smoothstep(.045,.51,t);
        float bend=(coastNoise(vec2(runoff.y*.0034,runoff.w*.021))-.5)*.25;
        float across=runoff.x/runoff.z+bend+.07*(pore-.5);
        float width=mix(1.22,.72,t);
        float fade=1.-smoothstep(.48,1.,t+.08*(growth-.42));
        float broad=(1.-smoothstep(.15*width,1.43*width,abs(across)))*fade;
        float path=abs(across+.23*fork+.065*sin(runoff.y/59.));
        float thin=1.-smoothstep(.045,.30,path);
        float branch=(1.-smoothstep(.025,.21,abs(across-.38*fork+.075*sin(runoff.y/80.))))*fork;
        float fed=smoothstep(-12.,7.,runoff.y)*surfaceWear.z;
        water=clamp(fed*(.62*broad+.48*thin*fade+.35*branch*fade)*(.82+.24*pore),0.,1.);
        // Tannin darkens a porous face while a pale edge can still pick up
        // light on the projecting butt directly in front of the stain.
        diffuseColor.rgb*=mix(vec3(1.),vec3(.28,.32,.235),water*(cutFace>.5?.61:1.));
      }
      vec2 wallMm=vec2((abs(shoreNormal.x)>.5?shorePoint.z:shorePoint.x),shorePoint.y)*1000.;
      float dampTop=260.+210.*coastNoise(wallMm*vec2(.0028,.0021))+84.*(pore-.5);
      float splash=1.-smoothstep(18.,dampTop,surfaceWear.w);
      float dirt=splash*(.42+.39*coastNoise(wallMm*vec2(.017,.006))+.20*pore);
      diffuseColor.rgb*=mix(vec3(1.),vec3(.37,.42,.29),dirt);
      vec3 field=texture2D(shorePatina,wallSurvey.xy).rgb;
      float settledDirt=clamp(field.r*wallSurvey.z*(.78+.29*pore+.14*dryEnd+.17*check)*(1.-.43*water),0.,1.);
      float saltEdge=field.g*wallSurvey.z*(.60+.40*fibreStock.b);
      diffuseColor.rgb=diffuseColor.rgb*mix(vec3(1.),vec3(${cedarPatina.stain}),settledDirt)+saltEdge*vec3(${cedarPatina.bloom});
      float endLift=1.-smoothstep(0.,31.,height);
      float timberHeight=(fibreStock.r-.5)*(.82+.46*endLift)-.39*check;
    `).replace('#include <normal_fragment_maps>',`
      #include <normal_fragment_maps>
      vec2 mmPixel=max(vec2(.22),vec2(length(dFdx(shorePoint)),length(dFdy(shorePoint)))*1000.);
      normal=perturbNormalArb(-vViewPosition,normal,clamp(vec2(dFdx(timberHeight),dFdy(timberHeight))/mmPixel,vec2(-.43),vec2(.43)),faceDirection);
    `).replace('#include <roughnessmap_fragment>',`
      #include <roughnessmap_fragment>
      roughnessFactor=clamp(.78+.12*pore+.05*endLift-.075*water+.055*settledDirt+.06*saltEdge,.65,.98);
    `).replace('#include <color_fragment>',`
      #include <color_fragment>
      vec4 cedarField=coastalCedarField(shorePoint,shoreNormal);
      float measured=smoothstep(.035,.12,cedarField.a);
      float liveSun=1.;
      float cedarVisibility=clamp((cedarField.a-.125)/.875,0.,1.);
      // A nearly grazing bake cannot separate visibility from the cosine of
      // its receiver. Keep live shading on these steep lips and end-grain faces.
      float sunCosine=dot(normalize(shoreNormal),vec3(${coastSun.toArray()}));
      float cedarSunWeight=measured*smoothstep(.15,.24,sunCosine);
    `).replace('reflectedLight.indirectDiffuse=fieldLight;',`
      vec3 cedarCard=shoreNormal.z>.57 && shorePoint.z>-.005 && shorePoint.z<.046?openFront:openWest;
      reflectedLight.indirectDiffuse=mix(fieldLight,material.diffuseColor*(2.*cedarField.rgb*cedarCard),measured);`)
      .replace('#include <lights_fragment_begin>',coastalSunlight('mix(liveSun,cedarVisibility,cedarSunWeight)'))
    }
    if(finish==='sill'||finish==='deck'){
      shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nattribute float wheelPolish; varying float wornTop;')
        .replace('#include <begin_vertex>','#include <begin_vertex>\nwornTop=wheelPolish;')
      shader.fragmentShader='varying float wornTop;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
        #include <map_fragment>
        float oldOak=dot(diffuseColor.rgb,vec3(.2126,.7152,.0722));
        vec2 stockMm=shorePoint.zx*1000.;
        float longCheck=coastNoise(stockMm*vec2(.13,.009)+vec2(7.,13.));
        float openPore=smoothstep(.77,.93,longCheck)*(.45+.55*coastNoise(stockMm*vec2(.032,.003)));
        diffuseColor.rgb=mix(diffuseColor.rgb,oldOak*${finish==='deck'?'vec3(1.06,1.025,.95)':'vec3(.99,1.01,1.04)'},.76-.28*wornTop)
          *${finish==='deck'?'(1.02+.065*wornTop)':'(.70+.24*wornTop)'}*(1.-.40*openPore*(1.-.72*wornTop));
      `).replace('#include <roughnessmap_fragment>',
        '#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.54,wornTop);')
    }
    if(dust){
      shader.uniforms.looseGrains={value:dust.grains}
      shader.uniforms.sandStock={value:dust.quartz}
      shader.uniforms.toeBed={value:sandBed??=toeSandTexture()}
      shader.uniforms.nailSeats={value:nailMap??=nailSeatTexture(material.userData.nailSeats??[])}
      const {left,back,spanX,spanZ}=toeSurvey,datum=rampLevel(back)
      const pitch=(rampLevel(back+spanZ)-datum)/spanZ
      shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nattribute float plankEdgeMm; attribute vec4 deckAge; varying vec4 boardAge; varying float fromSeam;')
        .replace('#include <begin_vertex>','#include <begin_vertex>\nfromSeam=plankEdgeMm;boardAge=deckAge;')
      shader.fragmentShader=looseGrainShader+'\nuniform sampler2D toeBed,sandStock,nailSeats; varying vec4 boardAge; varying float fromSeam;\n'+shader.fragmentShader
        .replace('#include <color_fragment>',`
          #include <color_fragment>
          vec2 mm=shorePoint.xz*1000.;
          vec4 boardFibre=readTimber(vMapUv);
          vec2 hole=texture2D(nailSeats,(mm-vec2(${nailSurvey.left}.,${nailSurvey.back}.))/vec2(${nailSurvey.spanX}.,${nailSurvey.spanZ}.)).rg
            *smoothstep(.65,.94,shoreNormal.y);
          float burnish=wornTop*(1.-hole.g);
          diffuseColor.rgb*=1.+(boardFibre.r-.5)*(.22-.15*burnish)-.21*boardFibre.a*(1.-.7*burnish);
          float boardGrey=dot(diffuseColor.rgb,vec3(.2126,.7152,.0722));
          vec3 beachPatina=texture2D(shorePatina,(mm*.91+vec2(5700.,3110.))/${patinaSpan}.).rgb;
          float ribbon=coastNoise(vMapUv*vec2(34.,3.3))*.64+.36*coastNoise(vMapUv*vec2(79.,9.));
          float seamTrap=(1.-smoothstep(0.,19.,max(0.,fromSeam)))*(.24+.73*ribbon);
          float stain=clamp((.61*beachPatina.r+.69*boardAge.x+seamTrap*.31)*
            (.64+.43*ribbon+.21*boardAge.y)*(1.-.62*burnish),0.,1.);
          float silver=smoothstep(.21,.72,ribbon+.17*boardFibre.b-.24*boardAge.y)*(.53+.31*burnish);
          diffuseColor.rgb=mix(diffuseColor.rgb,boardGrey*vec3(.985,1.025,1.04)+vec3(.028,.03,.029),silver);
          diffuseColor.rgb*=mix(vec3(1.),vec3(.27,.31,.29),stain);
          diffuseColor.rgb+=vec3(.043,.041,.034)*beachPatina.g*(1.-stain);
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(boardGrey)*vec3(.96,.98,1.02),.67*hole.g)
            *mix(vec3(1.),vec3(.52,.50,.48),hole.r);
          float fibreWidth=mix(.35,2.,boardAge.w);
          float footprint=max(.35,fwidth(boardAge.z));
          float fissure=boardAge.w*(1.-smoothstep(.3*fibreWidth,fibreWidth+.5*footprint,abs(boardAge.z)))
            *min(1.,2.*fibreWidth/footprint);
          diffuseColor.rgb*=1.-.61*fissure;
          if(fromSeam< -2.5){
            vec3 splitWood=boardGrey*vec3(1.12,1.01,.84);
            diffuseColor.rgb=mix(diffuseColor.rgb,splitWood,.48)*(.88+.26*boardFibre.r);
          }else if(fromSeam< -1.5){
            float rings=cutRings(vMapUv);
            diffuseColor.rgb=mix(diffuseColor.rgb,boardGrey*vec3(.92,.85,.77),.56)*(.78+.39*rings-.21*boardFibre.a);
          }
          vec2 bedUv=(mm-vec2(${left}.,${back}.))/vec2(${spanX}.,${spanZ}.);
          vec4 bed=texture2D(toeBed,bedUv);
          float boardAboveSand=shorePoint.y*1000.-(${datum}+(${pitch})*(mm.y-${back}.)+bed.r);
          float joint=1.-smoothstep(1.,15.,max(0.,fromSeam));
          float streak=coastNoise(mm*vec2(.017,.074))*.70+coastNoise(mm*vec2(.062,.035))*.30;
          float supply=smoothstep(1.5,18.,bed.g)*(1.-.96*wornTop);
          float reach=8.+14.*streak+joint*12.;
          float looseEdge=coastNoise(mm*.15)*.56+coastNoise(mm*vec2(.039,.061))*.44;
          float fringe=1.-smoothstep(3.,reach+3.,boardAboveSand+8.*(.5-looseEdge));
          float deposit=clamp(supply*fringe*(.98+.06*streak+.06*joint),0.,1.);
          deposit*=float(all(greaterThanEqual(bedUv,vec2(0.))) && all(lessThanEqual(bedUv,vec2(1.))))*smoothstep(.4,.88,shoreNormal.y);
          vec4 mineral=mineralSample(mm);
          float resolved=1.-smoothstep(.45,1.9,max(length(dFdx(mm)),length(dFdy(mm))));
          float single=1.-smoothstep(deposit-.046,deposit+.046,mineral.a);
          float dustCover=mix(deposit,single,resolved)*smoothstep(0.,.035,deposit);
          vec2 quartzUv=(vec2(mm.x+.14*mm.y,mm.y-.14*mm.x)+vec2(120.*sin(mm.y/1600.),170.*sin(mm.x/1050.)+110.*sin(mm.y/2100.)))/1150.;
          vec3 densityTint=pow(bed.b,${coastSandFinish.exponent})*
            mix(vec3(${coastSandFinish.packed}),vec3(${coastSandFinish.loose}),smoothstep(${coastSandFinish.low},${coastSandFinish.high},bed.b));
          vec3 grainColour=texture2D(sandStock,quartzUv).rgb*vec3(1.12,1.20,1.23)*bed.a*densityTint*(1.+.93*(mineral.b-.5));
          diffuseColor.rgb=mix(diffuseColor.rgb,grainColour,dustCover);
        `).replace('roughnessFactor=mix(roughnessFactor,.54,wornTop);',
          'roughnessFactor=mix(mix(roughnessFactor,.54,burnish),.95,dustCover);')
        .replace('#include <normal_fragment_maps>',`
          #include <normal_fragment_maps>
          float grainHeight=boardFibre.r*(.39-.34*burnish)-.09*boardFibre.a;
          vec2 surfacePixel=max(vec2(.18),vec2(length(dFdx(shorePoint)),length(dFdy(shorePoint)))*1000.);
          normal=perturbNormalArb(-vViewPosition,normal,clamp(vec2(dFdx(grainHeight),dFdy(grainHeight))/surfacePixel,vec2(-.34),vec2(.34)),faceDirection);
          vec2 facets=(mineral.rg*2.-1.)*.77;
          vec2 stepUV=1./vec2(textureSize(toeBed,0));
          vec2 delta=vec2(textureOffset(toeBed,bedUv,ivec2(1,0)).r-textureOffset(toeBed,bedUv,ivec2(-1,0)).r,
            textureOffset(toeBed,bedUv,ivec2(0,1)).r-textureOffset(toeBed,bedUv,ivec2(0,-1)).r);
          vec2 grad=delta/(2.*stepUV*vec2(${spanX}.,${spanZ}.))+vec2(0.,${pitch});
          vec3 bankNormal=normalize(vec3(-grad.x,1.,-grad.y));
          float lapped=1.-smoothstep(0.,9.,boardAboveSand);
          vec3 grainN=normalize(mat3(viewMatrix)*(mix(normalize(shoreNormal),bankNormal,lapped)+vec3(facets.x,0.,facets.y)));
          normal=normalize(mix(normal,grainN,dustCover));
        `)
    }
    if(finish==='saltWood')shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
      #include <map_fragment>
      // Exposed millwork silvers alongside the shakes. Recessed undersides
      // retain the ochre of the stock, while the outdoor faces leach unevenly.
      float fibres=texture2D(map,vMapUv*vec2(.74,.30)+vec2(.27,.33)).r;
      float weather=(.28+.72*smoothstep(-.9,.05,shoreNormal.y))*smoothstep(.12,.55,fibres);
      float tone=dot(diffuseColor.rgb,vec3(.2126,.7152,.0722));
      vec3 silvered=vec3(tone*1.04,tone*1.065,tone*1.08)+vec3(.009);
      diffuseColor.rgb=mix(diffuseColor.rgb,silvered,.34+.58*weather)*(.79+.32*weather);
    `)
    if(finish==='sillWood'){
      shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nattribute float cutEnd; varying float endGrain;')
        .replace('#include <begin_vertex>','#include <begin_vertex>\nendGrain=cutEnd;')
      shader.fragmentShader='varying float endGrain;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
      #include <map_fragment>
      vec4 sillStock=readTimber(vMapUv);
      float top=smoothstep(.35,.89,shoreNormal.y);
      float old=dot(diffuseColor.rgb,vec3(.2126,.7152,.0722));
      diffuseColor.rgb=mix(diffuseColor.rgb,old*vec3(.87,.93,.92)+vec3(.013),.48+.38*top)
        *(.85+.25*sillStock.r-.38*sillStock.a);
      vec3 sawn=vec3(.011,.013,.012)+old*vec3(.92,.88,.78)*(.73+.31*cutRings(vMapUv)+.14*sillStock.b);
      diffuseColor.rgb=mix(diffuseColor.rgb,sawn,endGrain);
      float rust=rustOnTimber(shorePoint*1000.,sillStock.b);
      diffuseColor.rgb=mix(diffuseColor.rgb,.19*diffuseColor.rgb+vec3(.125,.041,.010),rust*.91);
    `)
    }
    if(['paint','forged','pivot','cedar','sill','deck','lookout','westGlass','upperGlass','brick'].includes(finish)){
      shader.fragmentShader=shader.fragmentShader.replace('#include <common>',`
      #include <common>
      float coastHash(vec2 p){ vec3 p3=fract(vec3(p.xyx)*.1031); p3+=dot(p3,p3.yzx+33.33); return fract((p3.x+p3.y)*p3.z); }
      float coastNoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
        return mix(mix(coastHash(i),coastHash(i+vec2(1,0)),f.x),mix(coastHash(i+vec2(0,1)),coastHash(i+vec2(1)),f.x),f.y);}
    `)
    }
    if(finish==='brick'){
      shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 brickSite; varying vec4 claySite;')
        .replace('#include <begin_vertex>','#include <begin_vertex>\nclaySite=brickSite;')
      shader.fragmentShader='varying vec4 claySite;\n'+shader.fragmentShader
        .replace('#include <color_fragment>',`
          #include <color_fragment>
          vec2 faceMm=vec2(claySite.x+.83*claySite.z,-claySite.y);
          float down=claySite.y;
          float coarse=.64*coastNoise(faceMm*.014)+.36*coastNoise(faceMm*.042);
          float joint=abs(mod(down-53.+37.5,75.)-37.5);
          float bed=1.-smoothstep(4.,26.,joint);
          float pore=coastNoise(faceMm*.39+claySite.w*17.),speck=coastNoise(faceMm*.88+11.);
          float pixel=max(length(dFdx(faceMm)),length(dFdy(faceMm)));
          float fine=1.-smoothstep(.7,4.3,pixel);
          float plume=smoothstep(.43,.72,.57*coastNoise(faceMm*vec2(.021,.005))+.43*coarse);
          float ash=(1.-smoothstep(26.,268.,down))*plume;
          float salt=smoothstep(.46,.68,coarse+.18*bed)*smoothstep(65.,207.,down)*
            (1.-smoothstep(430.,910.,down))*(.25+.60*bed);
          diffuseColor.rgb*=.83+.28*coarse+.16*fine*(speck-.5);
          diffuseColor.rgb*=1.-.34*ash;
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.34,.325,.278),(claySite.w<0.?.78:.60)*salt);
          float pits=smoothstep(.63,.86,pore)*smoothstep(.43,.74,speck)*fine;
          diffuseColor.rgb*=1.-.24*pits;
          float firedSurface=.58*coarse+fine*.48*pore-.82*pits;
        `).replace('#include <normal_fragment_maps>',`
          #include <normal_fragment_maps>
          vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition),tx=cross(dy,normal),ty=cross(normal,dx);
          float faceArea=dot(dx,tx);
          normal=normalize(max(abs(faceArea),1.e-8)*normal-sign(faceArea)*(tx*dFdx(firedSurface)+ty*dFdy(firedSurface)));
        `)
    }
    if(finish==='pivot'){
      shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nattribute vec2 pinSection; varying vec2 turnedPin;')
        .replace('#include <begin_vertex>','#include <begin_vertex>\nturnedPin=pinSection;')
      shader.fragmentShader='varying vec2 turnedPin;\n'+shader.fragmentShader
    }
    if(finish==='forged'||finish==='pivot')shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec3 mm=shorePoint*1000.;
      vec3 an=abs(shoreNormal);
      vec2 ironUV=an.y>an.z && an.y>an.x?mm.xz:an.x>an.z?mm.zy:mm.xy;
      float oxide=coastNoise(ironUV*vec2(.031,.016))*.55+coastNoise(ironUV*.081)*.28+coastNoise(ironUV*.35)*.17;
      float pit=coastNoise(ironUV*.57);
      float rust=smoothstep(.44,.72,oxide)*${finish==='pivot'?'.21':'1.'};
      vec3 iron=diffuseColor.rgb*(.81+.31*pit);
      vec3 scaled=mix(vec3(.058,.034,.021),vec3(.15,.064,.026),smoothstep(.5,.78,oxide));
      diffuseColor.rgb=mix(iron,scaled,rust*.74);
      float ironHeight=.46*rust-.24*smoothstep(.67,.9,pit);
      ${finish==='pivot'?`
      // Contact polishes just the rolled perimeter of the 29 mm head. Its
      // curved surface chooses the highlight under the same sun as the door.
      float rim=smoothstep(44.7,46.1,turnedPin.y)*smoothstep(9.5,13.5,turnedPin.x);
      rim*=.89+.11*pit;
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.56,.55,.51),rim);
      ironHeight*=1.-.90*rim;
      `:''}
    `).replace('#include <roughnessmap_fragment>',`
      #include <roughnessmap_fragment>
      roughnessFactor=clamp(roughnessFactor+.18*rust+.065*(pit-.5),.30,.96);
      ${finish==='pivot'?'roughnessFactor=mix(roughnessFactor,.215+.035*oxide,rim);':''}
    `).replace('#include <metalnessmap_fragment>',`
      #include <metalnessmap_fragment>
      metalnessFactor*=1.-.85*rust;
      ${finish==='pivot'?'metalnessFactor=mix(metalnessFactor,.97,rim);':''}
    `).replace('#include <normal_fragment_maps>',`
      #include <normal_fragment_maps>
      vec3 pos=-vViewPosition;
      vec3 ex=dFdx(pos),ey=dFdy(pos);
      vec3 sx=cross(ey,normal),sy=cross(normal,ex);
      float det=dot(ex,sx);
      normal=normalize(normal-clamp((dFdx(ironHeight)*sx+dFdy(ironHeight)*sy)*sign(det)/max(.00001,abs(det)),vec3(-.27),vec3(.27)));
    `)
    if(finish==='paint'){
      shader.uniforms.coastBareWood={value:material.bumpMap}
      shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 paintStock; attribute vec2 paintWear; attribute float oxideDose; varying vec3 stock; varying vec3 paintRise;')
        .replace('#include <begin_vertex>','#include <begin_vertex>\nstock=paintStock; paintRise=vec3(paintWear,oxideDose);')
      shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D coastBareWood; varying vec3 stock; varying vec3 paintRise;').replace('#include <map_fragment>',`
      #include <map_fragment>
      vec3 timber=texture2D(coastBareWood,vMapUv).rgb;
      vec4 fibresUnderPaint=readTimber(vMapUv);
      bool rail=stock.z>.5&&stock.z<1.5;
      vec2 grain=rail?vec2(coastalFace.y-.78*(shorePoint.z*1000.-103.),coastalFace.x):coastalFace;
      float stain=coastNoise(grain*vec2(.015,.004));
      float fibres=coastNoise(grain*vec2(.16,.012));
      float edge=1.-smoothstep(.015,.105,1.-abs(stock.x));
      float piece=coastNoise(vec2(coastalFace.x*.006,stock.y*31.));
      float binding=fibresUnderPaint.g,pores=fibresUnderPaint.b;
      // Local binder failure exposes islands along the fibres within a
      // board. The measured dose remains its broad reflectance in Cycles.
      float patchAge=coastNoise(grain*vec2(.0082,.0026)+vec2(25.,stock.y*13.));
      float ageing=clamp(paintRise.z*(.85+.30*stain+.81*(patchAge-.5))+.12*paintRise.z*(1.-binding),0.,1.);
      diffuseColor.rgb=diffuseColor.rgb*mix(vec3(${oxideFinish.sheltered}),vec3(${oxideFinish.faded}),ageing)
        +vec3(${oxideFinish.chalk})*ageing;
      float wick=smoothstep(.46,.81,coastNoise(grain*vec2(.077,.0019)+vec2(stock.y*43.,19.))+.12*(pores-.5));
      float height=coastalFace.y-88.;
      float reach=paintRise.x*(.68+.53*stain)+paintRise.y*(.16+.63*piece)*wick;
      float loss=reach-height+32.*(fibres-.5)+25.*(stain-.5);
      if(rail){
        float lower=1.-smoothstep(-.98,.15,stock.x);
        float bevel=smoothstep(.46,1.,stock.x);
        float abrasion=coastNoise(grain*vec2(.095,.0065))* .66+coastNoise(grain*vec2(.21,.013))*.34;
        float wet=clamp(.26+paintRise.x/235.,0.,1.);
        loss=coastalFace.y<250.?122.*(.60*lower+.32*bevel+.27*wet+.63*abrasion-.86):-92.+49.*edge*piece;
      }
      // Adjacent scales peel at different stages. First the faded oxide
      // reveals its older undercoat, then the more absorbent timber.
      loss+=102.*(.49-binding)+39.*(pores-.5)+24.*fibresUnderPaint.a;
      float aa=clamp(fwidth(loss)*.57,1.1,24.);
      float exposed=smoothstep(-aa,aa,loss);
      float undercoat=smoothstep(-aa,aa,loss+14.+8.*pores)*(1.-exposed);
      float rim=1.-smoothstep(1.,5.+aa,abs(loss+1.2));
      float chalk=(1.-smoothstep(2.,119.,-loss))*(.34+.59*stain);
      float woodValue=dot(timber,vec3(.2126,.7152,.0722));
      vec3 bare=vec3(.011,.012,.011)+woodValue*mix(vec3(.51,.43,.34),vec3(.77,.77,.70),.38+.62*pores)
        *(.68+.58*fibresUnderPaint.r-.36*fibresUnderPaint.a);
      diffuseColor.rgb*=vec3(1.30,.97,1.06)*mix(.82,1.11,stain)*mix(.86,1.13,stock.y);
      // Chalking lifts the porous oxide paint, most visibly in the channels
      // absorbed by fresh red pigment. Bare cedar keeps its own reflectance.
      diffuseColor.rgb=diffuseColor.rgb*vec3(1.235,1.235,1.31)
        +vec3(.0018,.0035,.0082)*(.65+.70*stain);
      float riven=fibresUnderPaint.a*smoothstep(.30,.66,stain+.22*stock.y);
      float sunChalk=.055+.12*coastNoise(grain*vec2(.032,.002))+.17*chalk;
      diffuseColor.rgb=mix(diffuseColor.rgb,woodValue*vec3(.62,.44,.31),sunChalk)*(.94+.11*pores);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.11,.042,.025),riven*.45);
      // Narrow runs of sun-bleached, weakly bonded paint above the splash
      // zone break up the individual boards, even at the full-plate scale.
      float patches=coastNoise(grain*vec2(.010,.0028)+vec2(7.,stock.y*15.));
      float ribbon=coastNoise(grain*vec2(.105,.007)+vec2(30.,3.));
      float fleck=coastNoise(grain*vec2(.24,.028)+vec2(11.,17.));
      float scored=smoothstep(.43,.68,patches+.14*(stock.y-.5))
        *smoothstep(.61,.77,.61*ribbon+.23*fleck+.16*(1.-binding)+.09*(pores-.5));
      float oldChip=max(smoothstep(.43,.75,fibresUnderPaint.a)*smoothstep(.53,.73,stain+.12*stock.y),scored);
      float brittle=smoothstep(.53,.70,.61*patchAge+.24*(1.-binding)+.15*stain);
      float lifted=brittle*smoothstep(.52,.68,.55*ribbon+.27*(1.-binding)+.18*fleck)
        *smoothstep(.14,.72,paintRise.z)*(rail?.37:.86);
      vec3 faded=mix(diffuseColor.rgb+vec3(.042,.053,.042),bare*1.08,.42+.23*scored);
      diffuseColor.rgb=mix(diffuseColor.rgb,faded,oldChip*(rail?.30:.71)*(.54+.72*ageing)*(1.-exposed));
      diffuseColor.rgb=mix(diffuseColor.rgb,mix(bare,vec3(.30,.152,.092),.37),lifted*(1.-exposed));
      diffuseColor.rgb=mix(diffuseColor.rgb,mix(bare,vec3(.25,.115,.070),.50),undercoat*.91);
      diffuseColor.rgb=mix(diffuseColor.rgb,bare*vec3(1.16,1.11,1.02),rim*.37);
      diffuseColor.rgb=mix(diffuseColor.rgb,bare,exposed)*(1.-(stock.z<.5?.38:.11)*edge);
      diffuseColor.rgb=mix(diffuseColor.rgb,.49*diffuseColor.rgb+vec3(.072,.020,.005),
        .58*rustOnTimber(shorePoint*1000.,pores));
    `).replace('#include <roughnessmap_fragment>',`
      #include <roughnessmap_fragment>
      roughnessFactor=clamp(mix(.68+.12*binding+.10*ageing,.88+.055*pores,max(exposed,lifted))+.04*chalk,.54,.98);
    `).replace('#include <normal_fragment_maps>',`
      #include <normal_fragment_maps>
      float paintSkin=.37*(1.-max(exposed,lifted))+.22*rim+(fibresUnderPaint.r-.5)*mix(.22,.93,max(exposed,lifted))-.32*riven;
      vec2 footprint=max(vec2(.22),1000.*vec2(length(dFdx(shorePoint)),length(dFdy(shorePoint))));
      vec2 slope=clamp(vec2(dFdx(paintSkin),dFdy(paintSkin))/footprint,vec2(-.37),vec2(.37));
      normal=perturbNormalArb(-vViewPosition,normal,slope,faceDirection);
    `)
    }
    if(finish==='lookout'){
      shader.uniforms.shoreJoineryWash={value:joineryWash}
      shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 lookoutAge,lookoutNails; varying vec4 cabAge,cabNails;')
        .replace('#include <begin_vertex>','#include <begin_vertex>\ncabAge=lookoutAge;cabNails=lookoutNails;')
      shader.fragmentShader=shader.fragmentShader.replace('#include <common>',`
        #include <common>
        varying vec4 cabAge,cabNails;
        uniform sampler2D shoreJoineryWash;
        float nailTrail(vec2 d,float grain,float reach){
          if(d.y< -8. || d.y>reach)return 0.;
          float t=clamp(d.y/reach,0.,1.);
          float across=d.x-2.1*sin(d.y/27.)-1.9*(grain-.5);
          float stain=exp(-pow(abs(across)/(7.0-4.8*t),2.))*(1.-smoothstep(.11,1.,t));
          return max(.86*exp(-dot(d,d)/97.),stain*smoothstep(-3.,7.,d.y));
        }
      `).replace('#include <map_fragment>',`
        #include <map_fragment>
        vec4 fibres=readTimber(vMapUv);
        vec2 wall=vec2(shorePoint.x+.79*shorePoint.z,shorePoint.y);
        vec2 weatherUV=wall*(1000./${patinaSpan}.)+vec2(.37,.09);
        float stain=texture2D(shorePatina,weatherUV).r;
        float weather=texture2D(shoreJoineryWash,weatherUV).r;
        float grain=coastNoise(vMapUv*vec2(57.,12.));
        float ribbon=.60*coastNoise(vMapUv*vec2(22.,3.4))+.40*coastNoise(vMapUv*vec2(123.,15.));
        float joint=(1.-smoothstep(4.,115.,cabAge.x))*(.58+.42*grain);
        float edge=1.-smoothstep(.7,18.,cabAge.y);
        float wash=clamp((.30+.43*weather+.15*fibres.b+edge*.24)*cabAge.z,0.,1.);
        float baseWet=smoothstep(7.31,7.42,shorePoint.y)*(1.-smoothstep(7.445,7.52+.19*ribbon,shorePoint.y));
        float peeled=smoothstep(.40,.67,.42*ribbon+.28*(1.-fibres.g)+.30*weather+.12*edge);
        float trap=clamp((.89*stain+.72*joint+baseWet*(.24+.60*ribbon))*cabAge.z*(.75+.37*grain),0.,1.);
        float grey=dot(diffuseColor.rgb,vec3(.2126,.7152,.0722));
        vec3 dry=grey*vec3(.93,.995,1.01)+vec3(.040,.043,.040);
        float remnant=smoothstep(.48,.71,.42*grain+.58*fibres.g-.20*wash+.15*weather);
        diffuseColor.rgb=mix(diffuseColor.rgb,dry,.28+.68*wash)*(.91+.13*fibres.r-.28*fibres.a);
        diffuseColor.rgb=mix(diffuseColor.rgb,grey*vec3(1.09,.99,.82)+vec3(.053,.047,.034),.44*remnant);
        diffuseColor.rgb=mix(diffuseColor.rgb,grey*vec3(.67,.55,.42)*(.73+.48*fibres.r),peeled*(.33+.36*wash));
        diffuseColor.rgb*=mix(vec3(1.),vec3(.28,.32,.26),trap);
        if(cabAge.w< -.5)diffuseColor.rgb*=.81+.26*cutRings(vMapUv);
        float rust=max(nailTrail(cabNails.xy,fibres.b,126.),.77*nailTrail(cabNails.zw,fibres.b,79.))*clamp(cabAge.w,0.,1.);
        diffuseColor.rgb=mix(diffuseColor.rgb,.27*diffuseColor.rgb+vec3(.104,.041,.014),rust*.86);
        float fibreHeight=(fibres.r-.5)*(.78+.70*edge)-.47*fibres.a-.25*trap;
      `).replace('#include <normal_fragment_maps>',`
        #include <normal_fragment_maps>
        normal=perturbNormalArb(-vViewPosition,normal,vec2(dFdx(fibreHeight),dFdy(fibreHeight)),faceDirection);
      `).replace('#include <roughnessmap_fragment>',`
        #include <roughnessmap_fragment>
        roughnessFactor=clamp(.78+.12*wash+.07*fibres.b-.07*rust,.67,.98);
      `)
    }
    if(loftLight){
      shader.uniforms.loftDaylight={value:loftLight}
      shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nattribute vec2 loftUV; varying vec2 loftCoord;')
        .replace('#include <begin_vertex>','#include <begin_vertex>\nloftCoord=loftUV;')
      shader.fragmentShader='uniform sampler2D loftDaylight; varying vec2 loftCoord;\n'+shader.fragmentShader
        .replace('#include <opaque_fragment>',`
          outgoingLight=diffuseColor.rgb*(${loftChart.range}.*texture2D(loftDaylight,loftCoord).rgb)
            +.09*(reflectedLight.directSpecular+reflectedLight.indirectSpecular);
          #include <opaque_fragment>`)
    }
    if(windowMap){
      const upper=finish==='upperGlass'
      shader.uniforms[upper?'upperRadiance':'westRadiance']={value:windowMap}
      if(upper){
        shader.fragmentShader=shader.fragmentShader.replace('#include <lights_fragment_begin>','float liveSun=0.;\n'+coastalSunlight('liveSun'))
      }
      shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nattribute vec2 windowCell; varying vec2 paneUV,paneCell;')
        .replace('#include <begin_vertex>','#include <begin_vertex>\npaneUV=uv; paneCell=windowCell;')
      shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\n'+(upper?upperWindowField:westWindowField))
        .replace('#include <opaque_fragment>',`
          vec3 eye=inverseTransformDirection(normalize(vViewPosition),viewMatrix);
          vec3 tangent=normalize(cross(vec3(0.,1.,0.),shoreNormal));
          vec2 sheet=${upper?'vec2(dot(shorePoint,tangent),shorePoint.y)':'shorePoint.zy'};
          // Slight draw lines in the old sheet change the direction, never
          // the colour, of the reflected light entering each pupil sample.
          vec3 n=normalize(shoreNormal+vec3(0.,.003*sin(sheet.y*23.+sheet.x*11.),0.)
            +${upper?'tangent':'vec3(0.,0.,1.)'}*.0045*sin(sheet.x*34.+1.3*sin(sheet.y*7.)));
          vec3 ray=reflect(-eye,n);
          float edge=min(min(paneUV.x,1.-paneUV.x),min(paneUV.y,1.-paneUV.y));
          float residue=.10+.17*(1.-smoothstep(.01,.19,edge))+.055*coastNoise(sheet*17.);
          outgoingLight=mix(${upper?'upperReflection':'westReflection'}(ray,0.),${upper?'upperReflection':'westReflection'}(ray,1.),residue);
          ${upper?`
          // Cycles' environment pass excludes the discrete sun. Add its
          // finite disk where the reflected ray and the actual shadow agree.
          const vec3 sunDirection=vec3(${coastSun.toArray().join(',')});
          const float radius=${coastDaylight.solarDiameter*Math.PI/360};
          float offset=length(ray-sunDirection),footprint=max(.00012,.5*length(fwidth(ray)));
          float disk=1.-smoothstep(radius-footprint,radius+footprint,offset);
          float side=step(0.,dot(eye,n)*dot(sunDirection,n));
          outgoingLight+=vec3(${coastDaylight.sunRGB.map(v=>v.toFixed(6)).join(',')})*
            (${coastDaylight.sunEnergy}*disk/(PI*radius*radius))*liveSun*side*(1.-residue);`:''}
          diffuseColor.a=sheetReflectance(clamp(abs(dot(eye,n)),.001,1.));
          #include <opaque_fragment>
        `)
    }
    if(finish==='glass'){
      shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
      float grazing=1.-abs(dot(normalize(vViewPosition),normal));
      float fresnel=.04+.96*pow(grazing,5.);
      diffuseColor.a=.026+1.94*fresnel/(1.+fresnel);
      #include <opaque_fragment>
    `)
    }
  }
  material.customProgramCacheKey=()=>'coast.'+finish+'.v9'
  return material
}

// Older web releases used the same file name for a different light atlas.
// File builds must keep the exact member key for offline lookup.
declare const __COAST_DAYLIGHT__:string
export function stationMaterials() {
  const daylight=sceneryTexture(typeof __COAST_DAYLIGHT__==='undefined'?'coast-diffuse.webp':__COAST_DAYLIGHT__)
  daylight.colorSpace=T.NoColorSpace
  const cedarLight=sceneryTexture('coast-cedar-light.webp')
  cedarLight.colorSpace=T.NoColorSpace
  const stockDetail=timberFinishTexture(),patina=patinaTexture()
  const coastalMaterial=(p:T.MeshStandardMaterialParameters,f:CoastFinish='plain')=>makeCoastalMaterial(p,f,daylight,cedarLight,stockDetail,patina)
  const wood=sceneryTexture('coast-cedar.webp')
  wood.wrapS=wood.wrapT=T.MirroredRepeatWrapping
  wood.anisotropy=8
  const paint=sceneryTexture('coast-oxide-red.webp')
  paint.wrapS=paint.wrapT=T.MirroredRepeatWrapping;paint.anisotropy=8
  const stock=stationPalette(coastalMaterial,wood,paint)
  stock.shake.addEventListener('dispose',()=>{stockDetail.dispose();patina.dispose();daylight.dispose();cedarLight.dispose()})
  return stock
}

export function stationGeometryMaterials(){
  return stationPalette(p=>new T.MeshStandardMaterial(p),null,null)
}

function stationPalette(coastalMaterial:(p:T.MeshStandardMaterialParameters,f?:CoastFinish)=>T.MeshStandardMaterial,wood:T.Texture|null,paint:T.Texture|null){
  const timber=(color:number,roughness:number,vertexColors=false)=>
    coastalMaterial({color,roughness,map:wood,bumpMap:wood,bumpScale:1.05,vertexColors},vertexColors?'cedar':'plain')
  const trim=timber(0xd8ccba,.87)
  trim.userData.tile=[420,550]
  const door=coastalMaterial({map:paint,bumpMap:wood,bumpScale:.68,roughness:.81},'paint')
  const fascia=timber(0xc0b8a6,.87),sash=timber(0xe9dcc2,.79)
  fascia.userData.tile=[450,550]
  const lining=timber(0x827465,.9)
  lining.userData.tile=[450,550]
  const ramp=coastalMaterial({name:'Coast · launch ramp boards',map:wood,bumpMap:wood,bumpScale:.68,
    color:0xe9e1d4,roughness:.94,vertexColors:true},'deck')
  ramp.userData.coastBake='ramp-boards'
  const rampFrame=coastalMaterial({name:'Coast · slipway framing',color:0x838177,map:wood,bumpMap:wood,
    bumpScale:.85,roughness:.94},'sillWood')
  rampFrame.userData.coastBake='wood'
  const grit=coastalMaterial({name:'Coast · loose quartz and shell grit',vertexColors:true,roughness:.94},'plain')
  grit.userData.coastBake='strand'
  const shake=timber(0xd9d9d4,.88,true)
  shake.name='Coast · split cedar siding'
  const sillWood=coastalMaterial({name:'Coast · weathered window sill',map:wood,bumpMap:wood,bumpScale:.78,color:0xbdb5a3,roughness:.82},'sillWood')
  const lookout=coastalMaterial({name:'Coast · lookout joinery',color:0xc0b6a4,map:wood,bumpMap:wood,bumpScale:.82,roughness:.87},'lookout')
  lookout.userData.coastBake='lookout'
  const insideWood=timber(0x95816c,.88)
  insideWood.name='Coast · inner timber'
  const loftWood=coastalMaterial({name:'Coast · loft and lookout framing',map:wood,bumpMap:wood,bumpScale:.64,color:0xd9c8a8,roughness:.94},'loft')
  loftWood.userData.coastBake='loft'
  const brick=coastalMaterial({name:'Coast · chimney brick and lime mortar',vertexColors:true,roughness:.95},'brick')
  brick.userData.coastBake='masonry'
  sash.name='Coast · window sash'
  door.name='Coast · painted boathouse doors'
  door.userData.coastBake='oxide'
  return {
    ramp,rampFrame,grit,shake,sillWood,joinery:timber(0xcfbfa6,.87),
    lookout,
    sill:coastalMaterial({name:'Boat sill · wheel-polished oak',map:wood,bumpMap:wood,bumpScale:.75,color:0xcbbaa3,roughness:.91,vertexColors:true},'sill'),
    eaveWood:coastalMaterial({color:0xc4beb1,map:wood,bumpMap:wood,bumpScale:1.45,roughness:.92},'saltWood'),sash,trim,door,fascia,lining,
    substrate:coastalMaterial({color:0x574e43,roughness:.98}),
    stone:coastalMaterial({color:0x837d6f,roughness:.97}),
    iron:coastalMaterial({name:'Coast · aged strap iron',color:0x42413c,roughness:.68,metalness:.61},'forged'),
    bolt:coastalMaterial({name:'Coast · iron fasteners',color:0x57534a,roughness:.56,metalness:.67},'forged'),
    pivot:coastalMaterial({name:'Coast · burnished pivot',color:0x807e73,roughness:.38,metalness:.81},'pivot'),
    westGlass:coastalMaterial({name:'Coast · west window glass',transparent:true,depthWrite:false},'westGlass'),
    upperGlass:coastalMaterial({name:'Coast · upper sash glass',side:T.DoubleSide,transparent:true,depthWrite:false},'upperGlass'),loftWood,
    glass:coastalMaterial({color:0xecf4f1,roughness:.1,metalness:1,transparent:true,opacity:.2,depthWrite:false},'glass'),
    room:coastalMaterial({color:0x252824,roughness:.95}),insideWood,
    roofEdge:coastalMaterial({color:0x68615a,roughness:.84}),
    brick
  }
}

export type StationMaterials=ReturnType<typeof stationMaterials>
