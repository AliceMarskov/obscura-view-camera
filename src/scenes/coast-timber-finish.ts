import * as T from 'three'
import {boatRamp} from './coast-cart.ts'
import {sceneryTexture} from './photographic.ts'

export const patinaSpan=12288
// Scene-linear finish factors. The export passes these to Cycles as well.
export const cedarPatina={stain:[.28,.33,.27],bloom:[.080,.078,.070]}
export function patinaTexture(){
  const map=sceneryTexture('coast-wall-patina.webp')
  map.name='Shore timber · deposited stains and dried margins'
  map.colorSpace=T.NoColorSpace;map.format=T.RGFormat;map.wrapS=map.wrapT=T.RepeatWrapping
  return map
}

export const doorHingeRows=[760,2160,2750] as const
export const doorRails=[[155,102],[1390,105],[2760,116]] as const
export const oxideFinish={sheltered:[.84,.73,.69],faded:[1.08,1.05,1.01],chalk:[.087,.065,.049]}

/** Relative long-term exposure of the paint on one piece of timber.
 * Sheltered pigment survives below a projecting rail and behind the hood.
 * y is the height in the station, in millimetres. */
export function oxideExposure(seed:number,x:number,y:number,part:'board'|'rail'|'stile'){
  const smooth=T.MathUtils.smoothstep
  const stock=.16+.72*smooth(seed,.10,.90)+.075*Math.sin(x/485+.4)
  let exposure=1-.63*smooth(y,2520,2930)
  if(part==='board'){
    for(const [centre,thickness] of doorRails){
      const below=centre-thickness/2-y
      // Covered wood stays sheltered up to the top of the rail. Keeping
      // those hidden vertices protected also preserves the edge below it.
      if(below>=-thickness&&below<220){
        const reach=112+72*seed+20*Math.sin(x/170)
        exposure*=.13+.87*smooth(below,5,reach)
      }
    }
  }
  return T.MathUtils.clamp(stock*exposure*(part==='stile'?.77:part==='rail'?.86:1),0,1)
}
export const doorHingePosts=[
  {at:670,sign:1,lower:true},{at:3381,sign:-1,lower:false},
  {at:3619,sign:1,lower:false},{at:6330,sign:-1,lower:true},
] as const

// The lower corners of each stationary iron plate feed two narrow streaks.
// Coordinates and handedness come from the same survey as the hardware.
export const hingeStainGLSL=`
  float rustOnTimber(vec3 mm,float pore){
    if(mm.z<25.||mm.z>148.)return 0.;
    float rust=0.;
    ${doorHingePosts.map(({at,sign,lower})=>`
    if(abs(mm.x-${at}.)<67.){
      float down=-1.;
      ${doorHingeRows.filter((_,i)=>lower||i!==0).map(y=>`
      if(down<0. && mm.y<=${y-45}.)down=${y-45}.-mm.y;`).join('')}
      if(down>=0. && down<630.){
        float trail=(mm.x-${at}.)*${sign}.+38.+2.3*sin(down/67.)+1.1*sin(down/24.+.4)+2.*(pore-.5);
        float t=down/630.;
        float fringe=exp(-pow(abs(trail)/(11.-5.*t),2.));
        float core=exp(-pow(abs(trail)/(3.6-1.8*t),2.));
        float second=exp(-pow(abs(trail-18.+2.*sin(down/93.))/3.5,2.));
        rust=(.50*fringe+.49*core+.35*second*(1.-smoothstep(.12,.58,t)))*(1.-smoothstep(.12,1.,t))*(.86+.18*pore);
      }
    }`).join('')}
    return clamp(rust,0.,1.);
  }
`

export function timberFinishTexture(){
  const map=sceneryTexture('coast-timber-detail.webp')
  map.name='Coast · open fibres and old paint adhesion'
  map.colorSpace=T.NoColorSpace
  map.wrapS=map.wrapT=T.RepeatWrapping
  return map
}

// A small field centred on the fasteners actually driven into the ramp. Iron
// staining follows the long grain; a smaller ring retains rough grey fibres.
export const nailSurvey={left:boatRamp.left-32,back:boatRamp.head-32,
  spanX:boatRamp.right-boatRamp.left+64,spanZ:boatRamp.workingToe-boatRamp.head+64}
export function nailSeatTexture(seats:readonly T.Vector3[]){
  const w=1536,h=1024,bytes=new Uint8Array(w*h*2),{left,back,spanX,spanZ}=nailSurvey
  const xStep=spanX/w,zStep=spanZ/h
  for(const {x,z} of seats){
    const cx=(x-left)/xStep-.5,cz=(z-back)/zStep-.5
    const seed=.5+.5*Math.sin(x*.079+z*.052),reach=14+17*seed,direction=seed>.44?1:-1
    for(let j=Math.max(0,Math.floor(cz-4));j<=Math.min(h-1,Math.ceil(cz+4));j++){
      for(let i=Math.max(0,Math.floor(cx-10));i<=Math.min(w-1,Math.ceil(cx+10));i++){
        const dx=(i-cx)*xStep,dz=(j-cz)*zStep,k=2*(j*w+i)
        const ray=dx*direction
        const radius=Math.hypot(dx,dz)
        const halo=1-T.MathUtils.smoothstep(radius,4.6,11+3*seed)
        const bleed=Math.exp(-((ray/(ray>0?reach:9))**2+((dz-1.6*Math.sin(dx/11+seed))/3.6)**2))
        bytes[k]=Math.max(bytes[k],Math.round(255*Math.min(1,.46*halo+.66*bleed)))
        bytes[k+1]=Math.max(bytes[k+1],Math.round(255*halo))
      }
    }
  }
  const map=new T.DataTexture(bytes,w,h,T.RGFormat)
  map.name='Boat ramp · iron seats and tannin stains'
  map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter;map.generateMipmaps=true;map.needsUpdate=true
  return map
}

// Stock UVs run across and along the piece. Bump heights are in the same mm
// as the viewing geometry. Smooth sampling keeps pores from sparkling at 1×.
export const timberGLSL=`
  uniform sampler2D timberDetail;
  vec4 readTimber(vec2 stockUV){
    vec4 sampleData=texture2D(timberDetail,stockUV*vec2(435./192.,545./256.));
    sampleData.a=clamp((sampleData.a*255.-180.)/75.,0.,1.);
    return sampleData;
  }
  float cutRings(vec2 uv){
    vec2 mm=uv*vec2(435.,545.);
    float bend=38.*sin(mm.x/38.);
    float arc=mm.x*.17+mm.y+.0028*bend*bend+2.6*sin(mm.x/53.+mm.y/85.);
    float phase=arc/3.3+.27*sin(arc/8.2)+.11*sin(mm.x/7.6);
    return (1.-smoothstep(.18,.63,abs(sin(3.14159*phase))))*(1.-smoothstep(.19,.53,fwidth(phase)));
  }
`
