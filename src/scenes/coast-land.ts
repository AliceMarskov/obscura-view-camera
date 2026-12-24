import * as T from 'three'
import {coastalSkyField,coastalSunlight,coastDaylight,coastSkyMap,coastSun} from './coast-sky.ts'
import {duneEdgeGrass,edgeMaterials} from './coast-dune-grass.ts'
import {boatRamp,cartCourse,pressCartRuts,rampLevel,slipwaySand} from './coast-cart.ts'
import {depositYardSand} from './coast-sand-deposits.ts'
import {pressCrewFootprints,scuffApproach,settleTrafficEdges} from './coast-sand-traffic.ts'
import {looseGrainShader,looseGrainTexture} from './coast-grains.ts'
import {marramFibreTangents,marramLight} from './coast-marram-light.ts'
import {sceneryTexture} from './photographic.ts'
import skyCard from './coast-cards.json' with {type:'json'}
import {sandLayout} from './coast-sand-grid.ts'
import {sandReader,SandRow,SandGridPrediction,sandShapeHash,type SandSurvey,type SandTileSurvey} from './coast-sand-bake.ts'

export {coastSun}
// Lower-left of the solar chart in Three's X / -Z axes, in world millimetres.
export const coastApronSurvey={left:-12000,nearZ:21500,span:16000,pixels:2560}
const tau=2*Math.PI
const smooth=T.MathUtils.smoothstep

function randomSequence(seed:number){
  return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
}

// A sheltered apron by the doors, two wind-built ridges, and a broad fall to the shore.
// The same surface seats the grasses, the building and the photographic targets.
function shoreZ(x:number){
  const spit=smooth(x,14000,53200)*(1-smooth(x,77500,98200))
  return -22500+1900*Math.sin(x/12500)+.085*x-spit*(44700+3000*Math.sin(x/9400))
}
function laneX(z:number){return 2450-.425*z+460*Math.sin(z/4200)}
// A low blowout opens the sand ridge towards the water west of the boathouse.
function beachGap(x:number,z:number){
  return (1-smooth(x+.035*z,-7000,-4000))*(1-smooth(z,9300,15300))
}

// Separate accumulations along the landward bank leave low wind-scoured
// saddles. The lee falls towards the track. All distances are in mm.
export function landwardDuneHeight(x:number,z:number){
  if(z<4000||z>31000||x< -10000||x>14500)return 0
  const nx=1/Math.sqrt(1+.615**2),nz=.615*nx
  const xx=x-840,zz=z-16000
  const along=-nz*xx+nx*zz,across=nx*xx+nz*zz
  if(along<=-10000||along>=13200||across< -5500||across>9600)return 0
  const bend=380*Math.sin(along/1430+.35)+160*Math.sin(along/750-.5)+65*Math.sin(along/420)
  const run=across-bend
  const ends=smooth(along,-10000,-2400)*(1-smooth(along,6300,13200))
  const lobe=(centre:number,width:number)=>Math.exp(-(((along-centre)/width)**2))
  const caps=840*lobe(-3400,1600)+740*lobe(-520,1060)+1050*lobe(2000,1350)
    +660*lobe(4730,930)+1020*lobe(6780,1380)
  // Two wind-scoured hollows in the bank above the middle of the cart road.
  // Their low shoulders admit grazing sun to the tops of the sand tongues.
  const scour=610*lobe(-3830,1000)+415*lobe(-1760,760)+125*lobe(3660,335)
  const crest=ends*(750+caps-scour+50*Math.sin(along/340+.83)+50*Math.cos(along/570))
  const lift=crest-(run<0?.56:.253)*(Math.sqrt(run*run+210*210)-210)
  return lift>170?lift-85:Math.max(0,lift)**2/340
}

// Marram holds individual banks on the seaward shoulder. Sandfall towards
// the water is shorter than the windward ramp and gives each lobe a shaded foot.
function seawardBank(x:number,z:number){
  if(z<3700||z>18100||x> -2700||x< -10200)return 0
  const crest=-4380-.342*(z-5100)+150*Math.sin(z/790)+70*Math.sin(z/430+.6)
  const across=x-crest
  if(Math.abs(across)>2600)return 0
  const lobe=(centre:number,width:number)=>Math.exp(-(((z-centre)/width)**2))
  const h=255*lobe(6100,870)+335*lobe(8220,1110)+280*lobe(11070,1070)
    +305*lobe(13650,1340)+205*lobe(16170,880)
  const width=across<0?610+75*Math.sin(z/680):1090
  return h*Math.exp(-((across/width)**2))*smooth(z,3700,5150)*(1-smooth(z,16800,18100))
    *(1-smooth(Math.abs(across),1950,2600))
}

// Two ridges on the landward return of the beach. The older, more distant
// ridge shows through a blowout in the nearer crest; both run into dry land.
function backshoreCrest(x:number,outer:boolean){
  return outer?-38100-.28*(x-32500)+1750*Math.sin((x-31600)/8550):
    -17300-.39*(x-19000)+1290*Math.sin((x-16700)/5870)+410*Math.sin(x/2310)
}
// Alongshore centre, ridge (inner/outer), colonies, half-length in mm.
const backshoreBeds=[
  [22100,0,19,1800],[25800,0,41,2050],[28000,0,21,1040],[37000,0,26,1830],
  [41500,0,39,2500],[46700,0,23,1310],[52300,0,18,1160],[42600,1,29,2100],
  [54400,1,21,1660],[64600,1,32,2360]
] as const
// Exposed roots and last year's straw darken the sheltered side of a colony.
// The same patches seat the live leaves and supply the bake's ground colour.
function backshoreLitter(x:number,z:number){
  if(z> -11000||x<19600||x>69000)return 0
  let cover=0
  for(const [at,outer,,span] of backshoreBeds){
    const along=(x-at)/span
    if(Math.abs(along)>1.4)continue
    const lee=(z-backshoreCrest(x,Boolean(outer))-440-190*Math.sin(x/565))/1040
    if(Math.abs(lee)>1.6)continue
    cover=Math.max(cover,1-smooth(along*along+lee*lee,.12,1.75))
  }
  return cover*(.68+.19*Math.sin(x/810+z/611)+.12*Math.cos(x/429-z/725))
}
function backshoreHeight(x:number,z:number){
  if(x<=12400||x>=92500||z>=-3900||z<=-65400)return 0
  const lobe=(at:number,width:number)=>Math.exp(-(((x-at)/width)**2))
  const near=backshoreCrest(x,false)-z,far=backshoreCrest(x,true)-z
  const first=smooth(x,12400,23700)*(1-smooth(x,60300,78600))
    *(1250+785*lobe(26300,3710)+470*lobe(41900,5900)-706*lobe(33500,2970))
  const second=smooth(x,27600,39400)*(1-smooth(x,71400,92500))
    *(1770+695*lobe(43800,5540)+740*lobe(66100,7150)-485*lobe(53000,4620))
  const bank=(cross:number,lee:number,wind:number)=>Math.exp(-((cross/(cross<0?lee:wind))**2))
  return first*bank(near,4430,7740)+second*bank(far,5600,9160)
}

export function duneHeight(x:number,z:number){
  const foundationDistance=Math.hypot(Math.max(0,-x,x-7200),Math.max(0,z,-9800-z))
  const freedom=smooth(foundationDistance,170,2400)
  const hump=(cx:number,cz:number,w:number,l:number)=>Math.exp(-(((x-cx)/w)**2+((z-cz)/l)**2))
  const dunes=740*hump(-6750,-1800,3900,10300)+940*hump(13600,-5000,4200,11000)+410*hump(-14300,-10000,5200,6300)
  // Marram catches blown sand at the seaward side, making a broken bank
  // around the yard. Its low lobes guide the eye into the door apron.
  const toe=340*hump(-4200,3900,2200,1470)+360*hump(-7090,6300,2050,1650)
    +210*hump(-2670,1350,1710,970)+230*hump(-9530,8410,2740,1360)
  const undulation=85*Math.sin(x/2800+z/1600)+55*Math.cos(x/860-z/3200)+27*Math.sin(x/570+z/890)
  const path=smooth(Math.abs(x-laneX(z)),950,2550)
  const hummock=74*Math.sin(x/640+z/970+.8*Math.cos(z/670))+35*Math.sin(z/410-x/1350)
  const drift=117*hump(-365,-870,620,1320)+43*hump(200,190,540,740)+64*hump(6600,180,790,840)
  const shoulder=120*hump(-5390,12600,1030,1550)+95*hump(-6450,15100,1040,1250)+64*hump(-7260,17850,900,1300)
  const ridge=freedom*(dunes*(.43+.57*path)+(undulation+hummock)*(.34+.66*path)+toe+shoulder)+drift+landwardDuneHeight(x,z)+seawardBank(x,z)+backshoreHeight(x,z)
  const ground=T.MathUtils.lerp(ridge,-405+.11*ridge,beachGap(x,z))
  const shore=smooth(z-shoreZ(x),-4500,4200)
  return slipwaySand(x,z,T.MathUtils.lerp(-1260,ground,shore))
}

const apronSize=27200,apronLeft=-14500,apronBack=-3600
// Reflectance relative to the quartz stock, from exposed compact sand to
// freshly deposited dry grains. The bake samples the same curve as the film.
export const coastSandFinish={packed:[.79,.86,.94],loose:[1.39,1.26,1.025],low:.67,high:.955,exponent:1.17}
let yardCache:ReturnType<typeof sampleYard>|undefined
let openingGround:ReturnType<typeof groundSampler>|undefined
function yardField(){return yardCache??=sampleYard(yardRelief())}
export function yardElevation(x:number,z:number){
  if(x<=apronLeft||x>=apronLeft+apronSize||z<=apronBack||z>=apronBack+apronSize)return 0
  return (openingGround??yardField()).elevation(x,z)
}

// Independent of footprints, ruts and local wind crust. These tiles can be
// meshed while the cart relief itself is still being constructed.
export function outsideYard(tile:ReturnType<typeof sandLayout>[number]){
  return tile.zs.at(-1)!<=apronBack||tile.zs[0]>=apronBack+apronSize||
    tile.rows[0].at(-1)!<=apronLeft||tile.rows[0][0]>=apronLeft+apronSize
}
export function coastGroundHeight(x:number,z:number){
  return duneHeight(x,z)+yardElevation(x,z)
}
export function depositedSandDepth(x:number,z:number){
  return (openingGround??yardField()).buriedDepth(x,z)
}
function grassRootHeight(x:number,z:number){
  return coastGroundHeight(x,z)-depositedSandDepth(x,z)
}

// Vertex reflectance before packing and the quartz stock are applied. The
// contact survey also uses this finish on the last grains carried onto wood.
export function sandTint(x:number,z:number,y:number,out:T.Color){
  const path=Math.exp(-(((x-laneX(z))/1700)**2))
  const wind=(1-.5*path)*(.81+.16*Math.sin(x/2300+z/1600))
  const damp=smooth(y,-650,-80),mottle=.95+.025*Math.sin(x/440+z/1570)+.02*Math.cos(z/660-x/1220)
  const packed=mottle*(1-.075*path)
  const heavySand=(1-smooth(x-laneX(z),-1020,-220))*smooth(z,0,6800)
  const litter=backshoreLitter(x,z)
  return out.setRGB(packed*(1-.14*heavySand)*(.64+.36*damp)*wind**.12*(1-.36*litter),
    packed*(1-.11*heavySand)*(.70+.30*damp)*wind**.11*(1-.23*litter),
    packed*(1-.08*heavySand)*(.74+.26*damp)*wind**.09*(1-.29*litter))
}

// A close survey of the two toes for the last grains lying on exposed wood.
// Signed bed height and deposited depth are in real millimetres. Half floats
// retain the thin dust fringe as well as the deeper drifts under broken ends.
export const toeSurvey={left:352,back:1840,spanX:6360,spanZ:3010}
let toeSamples:Uint16Array<ArrayBuffer>|undefined
const toeWidth=512,toeHeight=224
export function makeToeSamples(field=yardField()){
    const width=toeWidth,height=toeHeight
    const samples=new Uint16Array(width*height*4),tint=new T.Color()
    const half=T.DataUtils.toHalfFloat
    for(let j=0;j<height;j++)for(let i=0;i<width;i++){
      const x=toeSurvey.left+(i+.5)*toeSurvey.spanX/width
      const z=toeSurvey.back+(j+.5)*toeSurvey.spanZ/height,k=4*(i+j*width)
      const y=coastGroundHeight(x,z)
      samples[k]=half(y-rampLevel(z))
      samples[k+1]=half(field.buriedDepth(x,z))
      samples[k+2]=half(field.packingAt(x,z)/255)
      sandTint(x,z,y,tint)
      samples[k+3]=half(.2126*tint.r+.7152*tint.g+.0722*tint.b)
    }
    return samples
}
export function toeSandTexture(){
  const map=new T.DataTexture(toeSamples??=makeToeSamples(),toeWidth,toeHeight,T.RGBAFormat,T.HalfFloatType)
  map.name='Slipway · sand height and deposited depth'
  map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter
  map.generateMipmaps=true;map.needsUpdate=true
  return map
}

/** One unique relief field across the sand around the boat doors. The wind is
 * interrupted by footsteps, a cart's wheel tracks and pockets of loose sand.
 * R/G hold signed surface slopes, B direct-sun visibility, A diffuse sky visibility. */
export type YardGround={size:number;heights:Float32Array<ArrayBuffer>;burial:Int16Array<ArrayBuffer>}
export function yardRelief(groundReady?:(field:YardGround)=>void){
  const size=1280,step=apronSize/size,random=randomSequence(2083)
  const noiseGrid=Float32Array.from({length:256*256},()=>2*random()-1)
  function noise(x:number,z:number){
    const ix=Math.floor(x),iz=Math.floor(z),u=x-ix,v=z-iz,a=u*u*(3-2*u),b=v*v*(3-2*v)
    const p=ix&255,q=iz&255,r=(ix+1)&255,s=(iz+1)&255
    return (1-b)*((1-a)*noiseGrid[q*256+p]+a*noiseGrid[q*256+r])+b*((1-a)*noiseGrid[s*256+p]+a*noiseGrid[s*256+r])
  }
  const n=size*size,heights=new Float32Array(n),bytes=new Uint8Array(4*n),deposit=new Uint8Array(n)
  for(let j=0;j<size;j++){
    const z=apronBack+(j+.5)*step,pathX=laneX(z)
    for(let i=0;i<size;i++){
      const x=apronLeft+(i+.5)*step,k=i+j*size,crowd=1-smooth(Math.abs(x-pathX),580,3200)
      const broad=noise(x/1150+9,z/1260+19),medium=noise(x/360,z/220),fine=noise(x/102+4,z/103)
      const pocket=noise(x/176+.52*medium,z/226+.53*broad)
      const disturbed=.28+.72*smooth(medium+.55*broad,-.72,.58)
      // Oblique wind crests survive in patches outside the wheel track. The
      // steep lee and the long windward flank catch different amounts of sun.
      const wind=.78*x+.63*z+115*Math.sin(z/880+x/1190)+260*broad+85*medium
      const phase=tau*wind/248
      const gust=smooth(noise(x/560-7,z/410+12)+.32*broad,-.14,.65)
      const bank=gust*(1-.65*crowd)
      const cross=tau*(.94*x+.31*z+128*medium+160*broad)/207
      const crest=(Math.cos(phase)+.26*Math.sin(2*phase))*(1+9*bank)+2*(1-gust)*Math.cos(cross)
      // Blown sand spills over the landward toe of the marram bank. A loose
      // crest avalanches on its short lee face, splitting around older tread.
      const toe=(1-smooth(Math.abs(x-pathX+820),1700,3900))*smooth(z,3400,9300)*(1-smooth(z,19900,22700))
      let slip=0
      if(toe>0){
        const along=-.64*x+.77*z,across=.77*x+.64*z
        const shear=noise(along/316+3,across/540-8),deflection=noise(along/150,across/320)
        const travel=(across+77*shear+30*deflection+108*broad)/133
        const u=travel-Math.floor(travel),peak=.29+.05*medium
        const flank=u<peak?smooth(u,0,peak):1-smooth(u,peak,1)
        const broken=smooth(noise(along/121-12,across/218+4)+.35*medium,-.36,.53)
        slip=toe*(1+19*broken*broken)*(flank-.43)*(.70+.30*disturbed)
      }
      heights[k]=(15-5*toe)*medium+(6-2*toe)*fine+26*broad+crest+slip-(15-6*toe)*smooth(pocket+.25*fine,.18,.64)*disturbed
      const exposed=toe*(.46+.54*smooth(pocket+.48*medium+.29*broad,-.58,.72))
      deposit[k]=T.MathUtils.clamp(245+6*broad+4*fine+7*medium-13*crowd*disturbed-61*exposed,144,255)
    }
  }
  // The seaward shoulder collects loose sand. Small overlapping avalanches
  // leave short curved slip faces separated by smooth, wind-scoured patches.
  // Each face has a steep lee and a much longer windward run in world mm.
  function slipFace(x:number,z:number,a:number,half:number,run:number,rise:number,curl:number){
    const co=Math.cos(a),si=Math.sin(a)
    const radius=half+run+Math.abs(curl)
    for(let j=Math.max(0,Math.floor((z-radius-apronBack)/step));j<Math.min(size,(z+radius-apronBack)/step);j++){
      for(let i=Math.max(0,Math.floor((x-radius-apronLeft)/step));i<Math.min(size,(x+radius-apronLeft)/step);i++){
        const dx=apronLeft+(i+.5)*step-x,dz=apronBack+(j+.5)*step-z
        const along=(-si*dx+co*dz)/half
        if(Math.abs(along)>=1)continue
        const across=co*dx+si*dz-curl*along*along
        const lip=across<0?1-smooth(-across,0,run*.36):1-smooth(across,0,run)
        const hollow=1-smooth(Math.abs(across+run*.63),run*.11,run*.71)
        const end=1-smooth(Math.abs(along),.18,1),k=i+j*size
        heights[k]+=rise*end*(lip-.38*hollow)
        const deposited=lip*end*Math.min(1,rise/19)
        deposit[k]=Math.round((deposit[k]+(249-deposit[k])*.73*deposited)*(1-.055*hollow*end))
      }
    }
  }
  for(let z0=-2400;z0<22300;z0+=275)for(let x0=-12100;x0<9500;x0+=315){
    const x=x0+(random()-.5)*430,z=z0+(random()-.5)*380
    const patch=noise(x/820+12,z/690-4)+.50*noise(x/360,z/580+8)
    if(random()>.14+.76*smooth(patch,-.65,.6)||z<1500&&x>-300&&x<7400)continue
    const loose=smooth(Math.abs(x-laneX(z)),290,1850),a=.52+.64*noise(x/670,z/1220)+.75*(random()-.5)
    // Passing wheels pare down the small crests; the loose shoulders retain
    // wider spill lips whose shaded side spans several terrain samples.
    const scale=1-(.54-.31*loose)*smooth(z,3800,11600)*(1-smooth(Math.abs(x-laneX(z)+650),2250,5100))
    slipFace(x,z,a,(84+random()*154)*scale,(60+random()*101)*scale,(15+random()*28)*(.75+.25*loose)*scale,(random()-.45)*85*scale)
  }
  // Short overlapping lobes at the foot of the two blowouts. They taper
  // into the cart shoulder before the subsequent wheels and feet press it.
  for(const [x,z,a,half,run,height,curl] of [
    [220,10060,.59,460,280,54,102],[-290,10690,.38,650,330,77,-120],
    [-510,11150,.48,438,285,67,70],[-1150,11640,.78,570,360,81,135],
    [-1230,11940,.51,350,220,46,-50],[-1510,12620,.35,615,295,68,142],
    [-1890,13220,.65,412,257,55,-81],
    [-4307,17415,.47,360,205,44,76],[-4510,17710,.68,282,186,38,-63]
  ])slipFace(x,z,a,half,run,height,curl)
  // Wind combs the sand displaced by feet into shorter, crossing tongues.
  // A separate seed leaves the layout of the actual walks independent of wind.
  const drift=randomSequence(109735)
  for(let z0=6100;z0<21400;z0+=87)for(let x0=-3900;x0<2100;x0+=94){
    const z=z0+(drift()-.5)*150,x=laneX(z)+x0+(drift()-.5)*159
    const broken=.40+.54*smooth(noise(x/390+34,z/455-2)+.53*noise(x/740,z/980),-.61,.62)
    const bank=(1-smooth(Math.abs(x0+900),1950,3350))*smooth(z,6100,9400)*(1-smooth(z,19400,21400))
    if(drift()>bank*broken)continue
    const a=.93+1.36*noise(x/435-5,z/510)+1.55*(drift()-.5)
    slipFace(x,z,a,28+drift()*44,29+drift()*40,6+drift()*13,(drift()-.42)*42)
  }
  // A tongue of wind-sorted sand follows the seaward shoulder of the cart
  // road. Its centimetre-high crests fade into the compacted working lane.
  // Use the same surface for geometry, normals and the sun horizon.
  const settled=new Uint8Array(n)
  for(let j=0;j<size;j++){
    const z=apronBack+(j+.5)*step
    if(z<4400||z>21700)continue
    const route=cartCourse(z),extent=smooth(z,4400,8300)*(1-smooth(z,19900,21700))
    const shoulder=-1840+250*Math.sin(z/1750)+180*Math.sin(z/870+1)
    for(let i=0;i<size;i++){
      const x=apronLeft+(i+.5)*step,k=i+j*size,lateral=(x-route.x)*route.normalScale
      if(lateral<-3950||lateral>1480)continue
      const broad=noise(x/1190+26,z/1520-6),relief=noise(x/335,z/480+6)
      const wind=(1-smooth(Math.abs(lateral-shoulder-260*broad),590,1570))*extent
      const wheels=(1-smooth(Math.abs(lateral),710,1450))*extent
      // The crest lines cross the cart's heading. A patch can lose its
      // crest altogether when the supply of loose sand tapers off.
      const train=smooth(noise(x/495-9,z/710+16)+.27*relief,-.51,.48)
      const sweep=.41*x+.91*z+72*Math.sin(z/680+x/820)+112*broad+33*relief
      const phase=sweep/192+.18*Math.sin(x/390-z/530),u=phase-Math.floor(phase)
      // Where enough loose sand collects, the lee face steepens and shades
      // its foot. Flattened wheel lanes and breaks in a train keep their grade.
      const peak=.33-.061*train+.037*relief
      const crest=u<peak?smooth(u,0,peak):1-smooth(u,peak,1)
      const strength=(19+22*smooth(broad+.53*relief,-.61,.39))*(.16+.84*train)
      const amount=Math.max(wind*(.60+.32*train),wheels*(.25+.22*smooth(relief,-.51,.57)))
      const form=17*broad+5*relief+(crest-.46)*strength*wind
      heights[k]=T.MathUtils.lerp(heights[k],form,amount)
      const sorted=wind>wheels?230+23*crest:213
      deposit[k]=Math.round(T.MathUtils.lerp(deposit[k],sorted,.79*amount))
      settled[k]=Math.round(255*amount)
    }
  }
  // Level the bedding and the first few metres where the wheels leave the
  // boards. Preserve undisturbed sand around it, including its old relief.
  for(let j=0;j<size;j++){
    const z=apronBack+(j+.5)*step
    if(z<0||z>7900)continue
    const route=cartCourse(z),road=smooth(z,boatRamp.shortRunJoint,7500)
    const left=T.MathUtils.lerp(boatRamp.left,route.x-1050,road)
    const right=T.MathUtils.lerp(boatRamp.right,route.x+1050,road)
    for(let i=0;i<size;i++){
      const x=apronLeft+(i+.5)*step,k=i+j*size
      const packed=smooth(x,left-660,left)*(1-smooth(x,right,right+560))
        *smooth(z,0,180)*(1-smooth(z,boatRamp.workingToe+250,7900))
      heights[k]*=1-.90*packed
      deposit[k]=Math.round(T.MathUtils.lerp(deposit[k],211,.68*packed))
    }
  }
  const grid={size,step,left:apronLeft,back:apronBack}
  scuffApproach(heights,deposit,grid,noise)
  pressCrewFootprints(heights,deposit,grid,noise,'earlier',settled)
  const traffic=pressCartRuts(heights,deposit,grid,noise)
  for(let k=0;k<n;k++)traffic[k]=Math.max(traffic[k],settled[k])
  pressCrewFootprints(heights,deposit,grid,noise,'recent',traffic)
  settleTrafficEdges(heights,deposit,grid)
  const burial=depositYardSand(heights,deposit,grid)
  groundReady?.({heights,burial,size})
  // The centimetre relief is below the tessellation of the landscape. Trace
  // its sun horizon once, so a heel print casts shade only on its lee wall.
  const sunRun=Math.hypot(coastSun.x,coastSun.z)
  const taps=[1.2,2.4,3.8,5.6,7.9,11.5,16.7,24.3].map(d=>{
    const x=Math.round(coastSun.x/sunRun*d),z=Math.round(coastSun.z/sunRun*d)
    return {x,z,index:z*size+x,rise:Math.hypot(x,z)*step*coastSun.y/sunRun}
  })
  const directions=[1,-1,size,-size,size+1,-size-1,size-1,-size+1]
  const diagonal=step*Math.SQRT2
  for(let j=0;j<size;j++)for(let i=0;i<size;i++){
    const k=i+j*size,dx=(heights[j*size+Math.min(size-1,i+1)]-heights[j*size+Math.max(0,i-1)])/(2*step)
    const dz=(heights[Math.min(size-1,j+1)*size+i]-heights[Math.max(0,j-1)*size+i])/(2*step)
    const inner=smooth(Math.min(i,j,size-i-1,size-j-1),0,12)
    bytes[4*k]=T.MathUtils.clamp(Math.round(128-82*dx*inner),0,255);bytes[4*k+1]=T.MathUtils.clamp(Math.round(128-82*dz*inner),0,255)
    let obstruction=0
    if(i>24&&j>24&&i<size-25&&j<size-25)for(const tap of taps){
      obstruction=Math.max(obstruction,heights[k+tap.index]-heights[k]-tap.rise)
    }
    bytes[4*k+2]=255*(1-.98*smooth(obstruction,0,8)*inner)
    let skyAccess=1
    if(i>5&&j>5&&i<size-6&&j<size-6){
      const h=heights[k]
      for(let d=0;d<directions.length;d++){
        const dir=directions[d],run=d<4?step:diagonal
        const slope=Math.max(0,heights[k+dir]-h,(heights[k+2*dir]-h)/2,(heights[k+4*dir]-h)/4)/run
        skyAccess-=.125*slope*slope/(1+slope*slope)
      }
    }
    bytes[4*k+3]=255*(1-inner*(1-skyAccess))
  }
  const soil=new Uint8Array(2*n)
  for(let i=0;i<n;i++){soil[2*i]=deposit[i];soil[2*i+1]=traffic[i]}
  return {bytes,soil,heights,burial,size}
}
function sampleChannel(data:Float32Array|Int16Array|Uint8Array,size:number,stride=1){
  const step=apronSize/size
  return (x:number,z:number)=>{
    const u=(x-apronLeft)/step-.5,v=(z-apronBack)/step-.5
    const i=Math.floor(u),j=Math.floor(v)
    if(i<0||j<0||i+1>=size||j+1>=size)return 0
    const a=u-i,b=v-j,k=i+size*j
    const h=(1-b)*((1-a)*data[k*stride]+a*data[(k+1)*stride])+b*((1-a)*data[(k+size)*stride]+a*data[(k+size+1)*stride])
    return h*smooth(Math.min(u,v,size-u-1,size-v-1),0,12)
  }
}
function groundSampler({heights,burial,size}:YardGround){
  return {elevation:sampleChannel(heights,size),buriedDepth:sampleChannel(burial,size)}
}
function sampleYard(yard:ReturnType<typeof yardRelief>){
  const {bytes,soil,size}=yard
  return {...groundSampler(yard),bytes,soil,size,packingAt:sampleChannel(soil,size,2)}
}
// Building footings and grass roots only need the finished elevations. They can
// be placed while the worker traces visibility and fills the sand vertex buffers.
export function withYardGround<T>(ground:YardGround,build:()=>T){
  const previous=openingGround
  openingGround=groundSampler(ground)
  try{return build()}finally{openingGround=previous}
}

let rippleSamples:Uint8Array<ArrayBuffer>|undefined
let readySandTiles:Map<number,SandBuffers>|undefined
export function releaseSandFields(){yardCache=undefined;toeSamples=undefined;rippleSamples=undefined;readySandTiles=undefined}
export function hasSandFields(){return !!yardCache&&!!rippleSamples}
export function installSandFields(fields:{yard:ReturnType<typeof yardRelief>;ripples:Uint8Array<ArrayBuffer>;tiles?:Map<number,SandBuffers>;toe?:Uint16Array<ArrayBuffer>}){
  yardCache=sampleYard(fields.yard);rippleSamples=fields.ripples
  toeSamples=fields.toe
  readySandTiles=fields.tiles
}
export function prepareToe(yard:ReturnType<typeof yardRelief>){
  return withYardGround(yard,()=>makeToeSamples(sampleYard(yard)))
}
const rippleSize=768,ripplePeriod=2048
export function makeRippleSamples(){
  // Relief below the triangle spacing. Build small wind lips in millimetres;
  // preserve their slopes and horizon separately from the mineral colour.
  const size=rippleSize,period=ripplePeriod,pitch=period/size,count=size*size,random=randomSequence(1408)
  const height=new Float32Array(count),normal=new Uint8Array(count*4)
  for(let j=0;j<size;j++){
    const v=tau*j/size
    for(let i=0;i<size;i++){
      const u=tau*i/size,k=i+j*size
      const wandering=1.15*Math.sin(2*u+v+.52*Math.sin(v))+1.7*Math.sin(u-v)+.35*Math.cos(3*u+2*v)
      const wave=2*u+12*v+wandering
      const other=2*u+11*v+1.2*Math.cos(u+v)
      const fork=.15+.75*smooth(Math.sin(u-2*v)+.5*Math.cos(2*u+v),-.25,.90)
      const ripple=(1-fork)*(Math.sin(wave)-.22*Math.sin(2*wave))+fork*(Math.sin(other)-.22*Math.sin(2*other))
      height[k]=1.8*ripple+.42*Math.cos(5*u-2*v)+.65*(random()-.5)
    }
  }
  for(let mark=0;mark<1030;mark++){
    const x=random()*period,z=random()*period
    const a=.57+.58*Math.sin(tau*(x-z)/period)+(random()-.5)*1.66,co=Math.cos(a),si=Math.sin(a)
    const half=17+random()*36,run=19+random()*32,rise=4.2+random()*10,curve=(random()-.45)*21
    const radius=half+run+Math.abs(curve)
    for(let j=Math.floor((z-radius)/pitch);j<(z+radius)/pitch;j++)for(let i=Math.floor((x-radius)/pitch);i<(x+radius)/pitch;i++){
      const dx=i*pitch-x,dz=j*pitch-z,along=(-si*dx+co*dz)/half
      if(Math.abs(along)>=1)continue
      const across=co*dx+si*dz-curve*along*along
      const crest=across<0?1-smooth(-across,0,run*.47):1-smooth(across,0,run)
      const dip=1-smooth(Math.abs(across+run*.68),run*.09,run*.68)
      height[((j+size)%size)*size+(i+size)%size]+=rise*(1-smooth(Math.abs(along),.12,1))*(crest-.35*dip)
    }
  }
  const ds=2*period/size
  const sunRun=Math.hypot(coastSun.x,coastSun.z)
  const rays=[1.5,3,5,8,12,18,28].map(t=>{
    const dx=Math.round(coastSun.x*t/sunRun),dz=Math.round(coastSun.z*t/sunRun)
    return [dx,dz,Math.hypot(dx,dz)*pitch*coastSun.y/sunRun]
  })
  for(let j=0;j<size;j++)for(let i=0;i<size;i++){
    const k=i+j*size
    const dx=(height[j*size+(i+1)%size]-height[j*size+(i+size-1)%size])/ds
    const dy=(height[((j+1)%size)*size+i]-height[((j+size-1)%size)*size+i])/ds
    const length=Math.hypot(dx,dy,1)
    let blocked=0
    for(const [x,z,rise] of rays)blocked=Math.max(blocked,height[((j+z)%size)*size+(i+x)%size]-height[k]-rise)
    // R/G carry the two horizontal components of the unit normal. The third
    // channel records pale loose grains on a crest and damp sand in the trough.
    normal.set([128-127*dx/length,128-127*dy/length,255*smooth(height[k],-4.3,9.6),255*(1-smooth(blocked,0,2.2))],4*k)
  }
  return normal
}
function sandMaterial(){
  const size=rippleSize,period=ripplePeriod,normal=rippleSamples??=makeRippleSamples()
  function filtered(map:T.DataTexture){
    map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter
    map.generateMipmaps=true;map.anisotropy=8;map.needsUpdate=true
    return map
  }
  const relief=yardField(),yard=filtered(new T.DataTexture(relief.bytes,relief.size,relief.size))
  yard.channel=1;yard.name='Boat yard · sand relief and visibility'
  const soil=filtered(new T.DataTexture(relief.soil,relief.size,relief.size,T.RGFormat))
  soil.channel=1;soil.name='Boat yard · density and smoothed grain relief'
  const ripples=filtered(new T.DataTexture(normal,size,size))
  ripples.name='Coastal sand · ripple slopes';ripples.wrapS=ripples.wrapT=T.RepeatWrapping
  const quartz=sceneryTexture('coast-sand.webp')
  quartz.name='Coastal sand · quartz and shell';quartz.wrapS=quartz.wrapT=T.MirroredRepeatWrapping
  const daylight=sceneryTexture('coast-yard-light.webp')
  daylight.colorSpace=T.NoColorSpace
  const apronSun=sceneryTexture('coast-apron-sun.webp')
  apronSun.colorSpace=T.NoColorSpace;apronSun.format=T.RedFormat
  const survey=coastApronSurvey,finish=coastSandFinish
  const material=new T.MeshStandardMaterial({color:new T.Color(1.12,1.20,1.23),map:quartz,normalMap:ripples,roughnessMap:yard,aoMap:soil,vertexColors:true,roughness:.92})
  const grains=looseGrainTexture()
  material.name='Wind-rippled beach sand'
  material.addEventListener('dispose',()=>{daylight.dispose();apronSun.dispose();grains.dispose()})
  material.onBeforeCompile=shader=>{
    shader.uniforms.yardDaylight={value:daylight}
    shader.uniforms.apronSun={value:apronSun}
    shader.uniforms.looseGrains={value:grains}
    shader.vertexShader='attribute float coastSkyAccess; varying float sandSkyAccess; varying vec2 yardPosition;\n'+shader.vertexShader
      .replace('#include <begin_vertex>','#include <begin_vertex>\nsandSkyAccess = coastSkyAccess; yardPosition=position.xz;')
    shader.fragmentShader=looseGrainShader+'\nvarying float sandSkyAccess; varying vec2 yardPosition; uniform sampler2D yardDaylight, apronSun;\n'+shader.fragmentShader.replace('#include <roughnessmap_fragment>',`
      vec4 yard = texture2D(roughnessMap, vRoughnessMapUv);
      vec2 sunUV=(vec2(yardPosition.x,-yardPosition.y)+vec2(${-survey.left}.,${survey.nearZ}.))/${survey.span}.;
      vec2 sunEdge=min(sunUV,1.-sunUV);
      float chartWeight=smoothstep(0.,.018,min(sunEdge.x,sunEdge.y));
      float measuredSun=texture2D(apronSun,sunUV).r;
      float liveSun=1.;
      float roughnessFactor = roughness;
      vec2 soil=texture2D(aoMap, vAoMapUv).rg;
      float packing=soil.r;
      diffuseColor.rgb *= pow(packing,${finish.exponent}) * mix(vec3(${finish.packed}),vec3(${finish.loose}),smoothstep(${finish.low},${finish.high},packing));
    `).replace('#include <normal_fragment_maps>',`
      vec2 driftPhase=vec2(yardPosition.y/1020.,yardPosition.x/640.);
      vec2 driftUV=(yardPosition+vec2(94.,74.)*sin(driftPhase))/${period}.;
      vec4 micro=texture2D(normalMap,driftUV);
      vec2 ripple=micro.rg*2.0-1.0;
      // The height derivatives are measured in the station's X and Z axes.
      // A view-derived tangent frame skews them on the shallow 150 mm sightline.
      vec2 slope = (yard.rg*255.0-128.0)/82.0;
      vec3 base = inverseTransformDirection(normal, viewMatrix);
      float loose=mix(.38,1.,smoothstep(${finish.low},${finish.high},packing))*smoothstep(3500.,8800.,yardPosition.y);
      vec2 jacobian=vec2(94./1020.,74./640.)*cos(driftPhase);
      vec2 rippleSlope=ripple*inversesqrt(max(.0784,1.-dot(ripple,ripple)));
      float rippleStrength=1.-.84*soil.g;
      vec2 fineSlope=(rippleSlope+jacobian.yx*rippleSlope.yx)*mix(.22,.91,loose)*rippleStrength;
      float grainSun=mix(1.,micro.a,loose*rippleStrength);
      vec3 grains=mix(vec3(.87,.91,.96),vec3(1.29,1.16,.99),micro.b);
      diffuseColor.rgb*=mix(vec3(1.),grains,loose*rippleStrength);
      vec4 mineral=mineralSample(yardPosition);
      float looseMineral=mix(.40,.78,smoothstep(.66,.94,packing));
      diffuseColor.rgb*=1.+(mineral.b-.5)*1.20*looseMineral;
      vec2 totalSlope = slope + fineSlope + (mineral.rg*2.-1.)*looseMineral;
      normal = normalize(mat3(viewMatrix)*(base/max(.25,base.y)+vec3(totalSlope.x,0.,totalSlope.y)));
    `).replace('#include <lights_fragment_end>',`
      #include <lights_fragment_end>
      vec2 daylightUV=(vec2(yardPosition.x,-yardPosition.y)+vec2(14000.,23000.))/28000.;
      vec4 field=texture2D(yardDaylight,daylightUV);
      vec2 boundary=min(daylightUV,1.-daylightUV);
      float valid=field.a*smoothstep(0.,.015,min(boundary.x,boundary.y));
      // Cycles diffuse direct (sky) + diffuse indirect (sky and sun) are
      // outgoing linear radiance for a white Lambertian receiver.
      vec3 bakedSky=field.rgb*2.;
      // Past the 28 m ground chart the boat-door reflection probe sits in
      // shadow, unlike the open beach. Use the integral of the same coastal
      // sky and its two tangent derivatives on the gently sloping beach.
      vec3 openBeach=vec3(${skyCard.up.join(',')})+
        vec3(${skyCard.dx.join(',')})*base.x+vec3(${skyCard.dz.join(',')})*base.z;
      reflectedLight.indirectDiffuse=mix(max(openBeach,vec3(0.))*sandSkyAccess*yard.a,bakedSky,valid)*diffuseColor.rgb;
    `).replace('#include <aomap_fragment>','')
    // The chart measures the fraction of the solar disk visible through the
    // static casters. Taking the minimum with a point-sun shadow here would
    // black out part of its penumbra. Use the live map beyond the survey.
    const lighting=coastalSunlight('min(grainSun,mix(min(yard.b,liveSun),measuredSun,chartWeight))')
    shader.fragmentShader=shader.fragmentShader.replace('#include <lights_fragment_begin>',lighting)
  }
  return material
}

// Fraction of the diffuse sky visible from a horizontal grain beside the station.
function wallOcclusion(distance:number,left:number,right:number,height:number){
  if(distance<0||height<=0)return 0
  const d=Math.max(1,distance),r=Math.hypot(d,height)
  const edge=(x:number)=>Math.atan(x/d)-d/r*Math.atan(x/r)
  return (edge(right)-edge(left))/tau
}

export function sandSkyAccess(x:number,y:number,z:number){
  const front=wallOcclusion(z,-x,7200-x,3570-y)
  const west=wallOcclusion(-x,-9800-z,-z,3570-y)
  const east=wallOcclusion(x-7200,-9800-z,-z,3570-y)
  return 1-.85*(front+west+east)
}

export function duneNormal(x:number,z:number,out:T.Vector3){
  return out.set(duneHeight(x-60,z)-duneHeight(x+60,z),120,duneHeight(x,z-60)-duneHeight(x,z+60)).normalize()
}

export function cookedSandBuffers(tile:ReturnType<typeof sandLayout>[number],data:SandTileSurvey){
  if(data.count!==tile.count)return undefined
  const buffers=buildSandBuffers(tile,data)
  return data.shapeHash===undefined||sandShapeHash(buffers.position,buffers.normal)===data.shapeHash?buffers:undefined
}

export function sandBuffers(tile:ReturnType<typeof sandLayout>[number],data?:SandTileSurvey){
  return (data&&cookedSandBuffers(tile,data))??buildSandBuffers(tile)
}

function buildSandBuffers(tile:ReturnType<typeof sandLayout>[number],data?:SandTileSurvey){
  const {count,rows,zs,triangles}=tile
  const baked=data?sandReader(data.channels):undefined
  const grid=data?.shapeHash!==undefined?new SandGridPrediction():undefined
  const position=new Float32Array(count*3),normal=new Float32Array(count*3),color=new Float32Array(count*3)
  const uv=new Float32Array(count*2),yardUV=new Float32Array(count*2),sky=new Float32Array(count)
  const indices=count>65535?new Uint32Array(triangles*3):new Uint16Array(triangles*3)
  const tint=new T.Color(),n=new T.Vector3()
  let vertex=0,index=0,previousStart=0
  for(let j=0;j<rows.length;j++){
    const row=rows[j],z=zs[j],start=vertex
    grid?.beginRow(row,z)
    const base=grid?.height??new SandRow(),normalX=grid?.normalX??new SandRow(),normalZ=grid?.normalZ??new SandRow()
    for(const x of row){
      const p=vertex*3,u=vertex*2
      let y:number
      if(baked){
        // Track indentations and sand deposits are already available to the
        // material and grass. Reuse them when predicting the stored height.
        const relief=grid?yardElevation(x,z):0
        y=baked.value(0,grid?base.predict()+relief:base.predict())
        base.push(y-relief)
        const nx=baked.value(1,normalX.predict()),nz=baked.value(2,normalZ.predict())
        normalX.push(nx);normalZ.push(nz)
        const next=baked.normalY(nx,nz)
        n.set(nx,next.y,nz);position[p+1]=y
        if(next.sourceHeight)y=coastGroundHeight(x,z)
      }else{
        y=coastGroundHeight(x,z);position[p+1]=y
        duneNormal(x,z,n)
      }
      position[p]=x;position[p+2]=z
      uv[u]=(x+.14*z+120*Math.sin(z/1600))/1150
      uv[u+1]=(z-.14*x+170*Math.sin(x/1050)+110*Math.sin(z/2100))/1150
      yardUV[u]=(x-apronLeft)/apronSize;yardUV[u+1]=(z-apronBack)/apronSize
      sky[vertex]=sandSkyAccess(x,y,z)
      sandTint(x,z,y,tint).toArray(color,p)
      n.toArray(normal,p)
      vertex++
    }
    // Stitch the two sorted rows, including the extra vertices at a broken plank end.
    if(j>0){
      const previous=rows[j-1]
      let a=0,b=0
      while(a+1<previous.length||b+1<row.length){
        const nextA=previous[a+1]??Infinity,nextB=row[b+1]??Infinity
        if(nextA<=nextB){indices[index++]=previousStart+a;indices[index++]=start+b;indices[index++]=previousStart+a+1;a++}
        if(nextB<=nextA){indices[index++]=previousStart+a;indices[index++]=start+b;indices[index++]=start+b+1;b++}
      }
    }
    previousStart=start
  }
  return {indices,position,uv,yardUV,sky,color,normal}
}

type SandBuffers=ReturnType<typeof sandBuffers>
function bindSand({indices,position,uv,yardUV,sky,color,normal}:SandBuffers){
  const mesh=new T.BufferGeometry()
  mesh.setIndex(new T.BufferAttribute(indices,1))
  mesh.setAttribute('position',new T.BufferAttribute(position,3))
  mesh.setAttribute('uv',new T.BufferAttribute(uv,2))
  mesh.setAttribute('uv1',new T.BufferAttribute(yardUV,2))
  mesh.setAttribute('coastSkyAccess',new T.BufferAttribute(sky,1))
  mesh.setAttribute('color',new T.BufferAttribute(color,3))
  mesh.setAttribute('normal',new T.BufferAttribute(normal,3))
  return mesh
}

export type SandReuse=ReadonlyMap<number,T.BufferGeometry>
export function coastSand(survey?:SandSurvey,retained?:SandReuse){
  const material=sandMaterial(),group=new T.Group(),layout=sandLayout()
  material.shadowSide=T.FrontSide
  group.name='Coast · sand dunes'
  for(const [index,tile] of layout.entries()){
    const geometry=retained?.get(index)??bindSand(readySandTiles?.get(index)??sandBuffers(tile,survey?.get(index)))
    const mesh=new T.Mesh(geometry,material)
    mesh.castShadow=tile.casts;mesh.receiveShadow=true;group.add(mesh)
  }
  readySandTiles=undefined
  return group
}

class SkySurround extends T.Mesh{override raycast():void{}}

function sky(map:T.Texture){
  const geo=new T.SphereGeometry(1,72,44),uv=geo.getAttribute('uv')
  for(let i=0;i<uv.count;i++)uv.setX(i,1-uv.getX(i))
  const material=new T.MeshBasicMaterial({map,side:T.BackSide,fog:false,depthWrite:false})
  // Keep the celestial sphere at infinity at every tripod and pupil position.
  material.onBeforeCompile=shader=>{
    shader.vertexShader=shader.vertexShader.replace('#include <project_vertex>',`
      vec4 mvPosition=vec4(mat3(viewMatrix)*transformed,1.);
      gl_Position=projectionMatrix*mvPosition;
      gl_Position.z=gl_Position.w;
    `)
  }
  const sky=new SkySurround(geo,material);sky.name='environment.daylight';sky.userData.opticalBackground=true
  sky.frustumCulled=false;sky.renderOrder=-10000
  return sky
}

export function coastOcean(skyMap:T.Texture=coastSkyMap()){
  const material=new T.MeshPhysicalMaterial({color:0x6993ad,roughness:.27,ior:1.333,vertexColors:true,fog:false})
  material.onBeforeCompile=shader=>{
    shader.uniforms.atlanticSky={value:skyMap}
    shader.vertexShader='attribute float breaker; varying float shoreFoam; varying vec2 seaMetres;\n'+shader.vertexShader
      .replace('#include <begin_vertex>','#include <begin_vertex>\nshoreFoam=breaker; seaMetres=position.xz*.001;')
    shader.fragmentShader='varying float shoreFoam; varying vec2 seaMetres;\n'+shader.fragmentShader
      .replace('#include <common>','#include <common>\n'+coastalSkyField+`
        float seaCell(vec2 cell){
          vec3 p=fract(cell.xyx*vec3(.1031,.1030,.0973));
          p+=dot(p,p.yzx+33.33);
          return fract((p.x+p.y)*p.z);
        }
        // Return both the envelope and its slope, so wave groups have a
        // continuous surface at their ends as well as along their crests.
        vec3 seaPatch(vec2 p){
          vec2 cell=floor(p),f=fract(p),w=f*f*(3.-2.*f);
          float a=seaCell(cell),b=seaCell(cell+vec2(1.,0.));
          float c=seaCell(cell+vec2(0.,1.)),d=seaCell(cell+1.);
          vec2 derivative=6.*f*(1.-f)*vec2(mix(b-a,d-c,w.y),mix(c-a,d-b,w.x));
          return vec3(mix(mix(a,b,w.x),mix(c,d,w.x),w.y),derivative);
        }
        vec2 seaWaveSlope(vec2 k,float amplitude,float offset){
          vec2 bendScale=vec2(.23,.084),groupScale=vec2(.16,.103);
          vec3 bend=seaPatch(seaMetres*bendScale+vec2(offset,4.1*offset));
          vec3 group=seaPatch(seaMetres*groupScale+vec2(7.3*offset,31.));
          float phase=dot(seaMetres,k)+4.2*(bend.x-.5)+offset;
          // Fade each wavelength before it falls below the footprint of one
          // film sample. A loupe can resolve more waves from the same tripod.
          float resolved=1.-smoothstep(.75,3.1,fwidth(phase));
          return amplitude*resolved*((.12+.88*group.x)*cos(phase)*(k+4.2*bend.yz*bendScale)
            +.88*sin(phase)*group.yz*groupScale);
        }
      `)
      .replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb = mix(diffuseColor.rgb,vec3(0.88,0.93,0.95),shoreFoam);')
      .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor,0.80,shoreFoam);')
      .replace('#include <normal_fragment_maps>',`
        #include <normal_fragment_maps>
        vec2 slope=seaWaveSlope(vec2(.19,.55),.085,2.4)
                  +seaWaveSlope(vec2(-.82,2.12),.038,.6)
                  +seaWaveSlope(vec2(1.8,4.91),.014,4.1);
        vec3 swell=inverseTransformDirection(normal,viewMatrix);
        normal=normalize(mat3(viewMatrix)*(swell-vec3(slope.x,0.,slope.y)));
      `)
      .replace('#include <opaque_fragment>',`
        vec3 eye=normalize(vViewPosition),ray=inverseTransformDirection(-eye,viewMatrix);
        vec3 reflection=inverseTransformDirection(reflect(-eye,normal),viewMatrix);
        // Average the sky over the wind-roughened surface. Near shore the
        // diffuse breakers interrupt the sky reflection; sun glints stay live.
        vec3 waterSky=.5*coastalSky(reflection)+.25*coastalSky(reflection+vec3(0.,.13,0.))+.25*coastalSky(reflection-vec3(0.,.13,0.));
        float nv=max(0.,dot(eye,normal));
        float grazing=min(1.,sqrt(nv*nv+.12*.12));
        float fresnel=.0204+.9796*pow(1.-grazing,5.);
        vec3 body=reflectedLight.directDiffuse+reflectedLight.indirectDiffuse;
        outgoingLight=mix(body,waterSky,fresnel*(1.-shoreFoam))+reflectedLight.directSpecular;
        vec3 horizon=coastalSky(vec3(ray.x,.0001,ray.z));
        float transmission=exp(-length(vViewPosition)*.001*${coastDaylight.marineExtinctionPerMetre});
        outgoingLight=mix(horizon,outgoingLight,transmission);
        #include <opaque_fragment>
      `)
  }
  // Preserve the existing shore break. Distant rows follow the curvature
  // of the sea so the horizon depends on the camera height and pitch.
  const offshore=[310,460,680,1000,1400,1850,2400,3050,3800,4650,5600,6700,8000].map(m=>m*1000)
  const nearX=Array.from({length:96},(_,i)=>430000*i/95-215000)
  const nearZ=Array.from({length:86},(_,i)=>{const f=1-i/85;return -12000-208000*(.12*f+.88*f*f)})
  const distant=offshore.map(d=>-d).reverse(),xs=[...distant,...nearX,...offshore],zs=[...distant,...nearZ]
  const geometry=new T.PlaneGeometry(1,1,xs.length-1,zs.length-1)
  const positions=geometry.getAttribute('position'),colors=new Float32Array(positions.count*3),foam=new Float32Array(positions.count)
  for(let i=0;i<positions.count;i++){
    const x=xs[i%xs.length],z=zs[Math.floor(i/xs.length)]
    const crest=.53*Math.sin(z/840+x/3200+1.35*Math.sin(x/4700))+.32*Math.cos(z/510+x/2700)+.15*Math.sin(z/1400-x/2200)
    const curvature=(x*x+z*z)/(2*6371000000)
    const resolvedSwell=1-smooth(-z,110000,310000)
    positions.setXYZ(i,x,-615+43*crest*resolvedSwell-curvature,z)
    const r=.74+.16*crest
    colors.set([r,r+.018,r+.035],i*3)
    const toBeach=z-shoreZ(x)+420*Math.cos(x/3100)
    const breaker=Math.exp(-(((toBeach+1160)/780)**2))+.54*Math.exp(-(((toBeach+4920)/960)**2))
    foam[i]=Math.min(1,breaker*(.84+.26*Math.sin(x/1950+.7*crest)))
  }
  geometry.setAttribute('breaker',new T.BufferAttribute(foam,1))
  geometry.setAttribute('color',new T.BufferAttribute(colors,3));geometry.computeVertexNormals()
  const sea=new T.Mesh(geometry,material);sea.name='Coast · Atlantic water';return sea
}

type BladeBuffer={position:number[];color:number[];index:number[]}
function duneForeground(x:number,z:number){return z>10500&&z<22500&&x>-13600&&x<1000}

export function grassStock(){
  const material=new T.MeshPhysicalMaterial({side:T.DoubleSide,vertexColors:true,
    roughness:.50,anisotropy:.76,ior:1.46})
  const foliage=marramLight()
  foliage.apply(material)
  material.addEventListener('dispose',()=>foliage.chart.dispose())
  material.name='Weathered beach grass'
  const dryGrass=new T.MeshStandardMaterial({map:sceneryTexture('coast-marram.webp'),side:T.DoubleSide,
    vertexColors:true,alphaTest:.47,roughness:.94})
  dryGrass.name='Marram · tangled leaves and dry seed heads'
  foliage.apply(dryGrass,true)
  return {material,dryGrass,...edgeMaterials(material)}
}

export function coastGrass(stock=grassStock()){
  const {material,dryGrass}=stock
  const grass=new T.Group()
  grass.name='Coast · marram grass'
  const baseColor=new T.Color(),tipColor=new T.Color(),color=new T.Color()
  let random=randomSequence(69721)
  const patches=new Map<string,BladeBuffer>()
  const undergrowth=new Map<string,{position:number[];normal:number[];uv:number[];color:number[];index:number[]}>()
  const clippings=[[.001,.244,.13],[.247,.62,.386],[.624,.999,.74]]
  // Bent sections describe the dense interior of a tuft. Their root positions
  // and headings stay fixed as the view moves. Real stalks break the silhouette.
  function tangledLeaves(tile:string,x:number,y:number,z:number,scale:number,azimuth:number,live:number){
    const [left,right,root]=clippings[Math.floor(random()*clippings.length)]
    const height=(320+250*random())*scale,width=height*(right-left)*3*(.92+.2*random())
    const rootU=(root-left)/(right-left),co=Math.cos(azimuth),si=Math.sin(azimuth)
    const tint=.66+.29*random(),twist=.24+.28*random()
    // At the two near dune stations even the inside of each crown resolves
    // into individual leaves. Keep the cutout understory for distant banks.
    if(duneForeground(x,z))return
    const data=undergrowth.get(tile)??{position:[],normal:[],uv:[],color:[],index:[]}
    undergrowth.set(tile,data)
    const first=data.position.length/3
    for(let row=0;row<3;row++)for(let col=0;col<4;col++){
      const u=col/3,v=row/2,fromRoot=u-rootU,across=width*fromRoot*(.51+.49*v)
      const curve=height*(twist*fromRoot*fromRoot+.13*v*v+.12*fromRoot*v)
      data.position.push(x+co*across-si*curve,y+height*(v-.17-.18*fromRoot*fromRoot),z+si*across+co*curve)
      const norm=new T.Vector3(co*fromRoot*.79,.86+.12*v,si*fromRoot*.79+.12).normalize()
      data.normal.push(norm.x,norm.y,norm.z)
      data.uv.push(left+(right-left)*u,v)
      const light=tint*(.61+.39*v)
      data.color.push(light*(1-.48*live),light*(.92-.03*live),light*(.74-.35*live))
      if(row<2&&col<3){const p=first+row*4+col;data.index.push(p,p+1,p+4,p+4,p+1,p+5)}
    }
  }
  function seedStem(data:BladeBuffer,x:number,y:number,z:number,s:number){
    const angle=random()*tau,dx=.28+.39*Math.cos(angle),dz=.10+.33*Math.sin(angle),h=(435+280*random())*s
    // A slender, compact panicle with individual husks, carried above the bent blades.
    const profile=[[0,1.1],[.55,.9],[.79,.8],[.81,2.4],[.85,3.9],[.9,3.6],[.96,2.4],[1,.22]]
    const first=data.position.length/3,straw=new T.Color().setHex(random()<.5?0xc3a366:0xd1bc89)
    for(let j=0;j<profile.length;j++){
      const [k,r]=profile[j],bx=x+dx*h*k*k,bz=z+dz*h*k*k,by=y+h*(k-.09*k*k)
      for(let edge=0;edge<3;edge++){
        const a=edge*tau/3+angle,tone=(j<3?.56:1)*(.74+.13*edge)
        data.position.push(bx+s*r*Math.cos(a),by,bz+s*r*Math.sin(a));data.color.push(straw.r*tone,straw.g*tone,straw.b*tone)
        if(j){const cur=first+j*3+edge,next=first+j*3+(edge+1)%3;data.index.push(cur-3,cur,next-3,next-3,cur,next)}
      }
    }
  }
  function drySkirt(data:BladeBuffer,x:number,z:number,s:number){
    // Last season's leaves bend back to the sand. Each ribbon has its own
    // root, length, sun-facing side and shadow, including through the loupe.
    const draw=randomSequence((Math.imul(Math.round(x),73856093)^Math.imul(Math.round(z),19349663))>>>0)
    const count=16+Math.floor(32*draw())
    for(let i=0;i<count;i++){
      const a=tau*draw(),cx=Math.cos(a),sz=Math.sin(a),spread=18+54*draw()
      const rootX=x+s*spread*cx,rootZ=z+s*spread*sz,rootY=grassRootHeight(rootX,rootZ)-15
      const reach=s*(115+300*draw()),arch=s*(43+125*draw()),tip=s*(3+68*draw())
      const side=(draw()-.5)*reach*.45,width=s*(1.3+1.5*draw()),twist=draw()*2-1
      const tone=.68+.62*draw(),hue=draw(),first=data.position.length/3
      const tipY=grassRootHeight(rootX+cx*reach-sz*side,rootZ+sz*reach+cx*side)+tip
      for(let j=0;j<=4;j++){
        const t=j/4,run=reach*(.33*t+.67*t*t),bend=side*t*t
        const bx=rootX+cx*run-sz*bend,bz=rootZ+sz*run+cx*bend
        const by=(1-t)*rootY+t*tipY+4*t*(1-t)*arch
        const w=width*(1-.96*t*t),angle=a+twist*t
        const stemLight=tone*(.48+.52*Math.sin(t*1.75))
        for(const edge of [-1,1]){
          data.position.push(bx-edge*Math.sin(angle)*w,by+edge*w*.44,bz+edge*Math.cos(angle)*w)
          data.color.push((.27+.18*hue)*stemLight,(.21+.085*hue)*stemLight,(.10+.034*hue)*stemLight)
        }
        if(j){const p=first+2*j;data.index.push(p-2,p,p-1,p-1,p,p+1)}
      }
    }
  }
  function tuft(x:number,z:number,scale:number,bladeCount:number,close:boolean,low=false){
    if(!low&&(Math.hypot(x+6460,z-19140)<3500||Math.hypot(x+9000,z-21500)<2850))return
    scale*=1-.57*beachGap(x,z)
    const tile=`${Math.floor(x/6800)}:${Math.floor(z/6500)}`
    const data=patches.get(tile)??{position:[],color:[],index:[]};patches.set(tile,data)
    const y=grassRootHeight(x,z)-24,age=random(),green=random()*.014
    const live=T.MathUtils.clamp(.48+.27*Math.sin(x/440+z/810)+.52*(random()-.4),0,1)
    const axis=(random()-.5)*1.65
    const foreground=duneForeground(x,z)
    const shoots=randomSequence((Math.imul(Math.round(x),19349663)^Math.imul(Math.round(z),83492791))>>>0)
    // Several short rhizomes form a crown. The live leaves fan from these
    // joints, with quieter gaps between them in the close view.
    const crown=foreground?Array.from({length:4+Math.floor(4*shoots())},()=>{
      const a=tau*shoots(),r=scale*(14+69*shoots())
      return [r*Math.cos(a),r*Math.sin(a)]
    }):[]
    tangledLeaves(tile,x,y,z,scale,axis,live)
    if(close)tangledLeaves(tile,x+scale*(72+random()*72),y,z+scale*(random()-.5)*106,scale*(.69+.27*random()),axis+1.14,live)
    bladeCount=Math.ceil(bladeCount*(close?1.30:.55))
    for(let i=0;i<bladeCount;i++){
      const t=random()*tau,distance=Math.sqrt(random())*160*scale
      const dx=Math.cos(t),dz=Math.sin(t),shoot=crown.length?crown[i%crown.length]:undefined
      const bx=x+(shoot?shoot[0]+.14*distance*dx:distance*dx),bz=z+(shoot?shoot[1]+.14*distance*dz:distance*dz)
      const rootY=grassRootHeight(bx,bz)-36
      const dry=random()<.48+.29*age
      const fallen=close&&dry&&random()<.32
      const h=(225+455*random())*scale*(dry?.86:1),width=(1.1+1.65*random())*scale*(foreground?1.34:1)
      const lx=(dx*(.25+random()*.77)+.38)*h,lz=(dz*(.30+random()*.54)+.15)*h
      const twist=random()*1.9-.95,angle=t+random()*.9-.45,sag=(dry?.40:.19)+random()*(dry?.50:.38)
      const first=data.position.length/3,shade=.75+.45*random(),folded=close&&!dry
      const straw=foreground?shoots()>.22+.59*live:dry
      baseColor.setHex(straw?0x817047:0x455730).multiplyScalar(shade)
      tipColor.setHex(straw?(fallen?0xbba575:0xe1cb86):foreground?0xa8b65d:0xb7bb77).multiplyScalar(shade);tipColor.g+=green*.32
      const segments=foreground?5:close?3:2,stride=folded?3:2
      for(let j=0;j<=segments;j++){
        const k=j/segments,theta=angle+k*twist,sideX=-Math.sin(theta),sideZ=Math.cos(theta)
        const midX=bx+lx*(fallen?1.38*k:k*k),midZ=bz+lz*(fallen?1.38*k:k*k)
        const midY=fallen?grassRootHeight(midX,midZ)-7+scale*(28+58*Math.sin(k*Math.PI)):rootY+h*(k-sag*k*k*k)
        const w=width*(1-.97*k*k),rib=.27*w
        color.copy(baseColor).lerp(tipColor,.10+.89*smooth(k,.10,.82))
        data.position.push(midX+sideX*w,midY,midZ+sideZ*w)
        data.color.push(color.r*.86,color.g*.86,color.b*.86)
        if(folded){data.position.push(midX+Math.cos(theta)*rib,midY+.3*w,midZ+Math.sin(theta)*rib);data.color.push(color.r*1.12,color.g*1.12,color.b*1.12)}
        data.position.push(midX-sideX*w,midY,midZ-sideZ*w);data.color.push(color.r,color.g,color.b)
        if(j>0){const a=first+stride*j,b=a-stride;data.index.push(b,a,b+1,b+1,a,a+1);if(folded)data.index.push(b+1,a+1,b+2,b+2,a+1,a+2)}
      }
    }
    const spikes=close?Math.floor(bladeCount*(.045+.055*age)):Math.floor(bladeCount*.025)
    for(let i=0;i<spikes;i++)seedStem(data,x+(random()-.5)*240*scale,y,z+(random()-.5)*240*scale,scale)
    if(foreground)drySkirt(data,x,z,scale)
  }
  // Colony edges are irregular: live shoots, straw and bare blow-outs share the same dune.
  // A continuous worn approach from the boat doors leaves space around the near wall.
  const colonies:[number,number,number,number,number][]=[
    [-5400,4200,3300,2900,54],[-8500,9500,3200,4000,42],[-4400,-2300,3000,7500,75],
    [-6800,-10500,7800,4500,95],[-14500,1400,6200,10800,57],
    [9400,4200,5600,7500,54],[13700,-8700,6500,5300,70],[4000,-14000,6700,3200,68],
    [23000,-5600,6000,6900,36],[-20500,-13700,6900,4200,47],[-9500,18800,5500,2800,34]
  ]
  for(const [cx,cz,w,l,count] of colonies)for(let i=0;i<count;i++){
    const angle=tau*random(),d=Math.sqrt(random()),x=cx+w*d*Math.cos(angle),z=cz+l*d*Math.sin(angle)
    if((x>-1150&&x<7900&&z<1450&&z>-10200)||Math.abs(x-laneX(z))<1650||z<shoreZ(x)+1600)continue
    const hero=x>-11500&&x<7000&&z>-5800&&z<14300
    const scale=.5+.52*random()+.24*(1-d)
    tuft(x,z,scale,hero?23+Math.floor(19*random()):10+Math.floor(11*random()),hero)
    if(hero&&random()<.44)tuft(x+130+160*random(),z+80*random(),scale*.69,12,true)
  }
  // Connected marram hummocks on the sea side. The toe of this bank crosses
  // the left foreground, with a smaller wedge reaching the foot of the shingle wall.
  const tussocks:[number,number,number,number,number][]=[
    [-4750,3870,1620,720,31],[-4440,2420,1360,880,23],[-3130,1420,1230,580,26],
    [-1930,160,970,610,25],[-720,-1050,810,530,26],[-590,-2960,1060,490,21],
    [-4350,-3890,2000,1040,23],[-6850,5590,1640,1040,24],
    [-6450,10500,1930,1050,33],[-7300,13220,1680,920,30],[-7950,14850,1240,790,20]
  ]
  function plantBank(cx:number,cz:number,w:number,l:number,count:number){
    for(let i=0;i<count;i++){
      const a=tau*random(),rad=Math.sqrt(random()),x=cx+w*rad*Math.cos(a)+.06*l*Math.sin(a),z=cz+l*rad*Math.sin(a)
      if(x>-170&&z<300)continue
      const scale=.55+.48*(1-rad)+.34*random()
      tuft(x,z,scale,32+Math.floor(29*random()),true)
      if(i%3===0)tuft(x+110*scale,z-120*scale,scale*.78,25,true)
    }
  }
  for(const bank of tussocks)plantBank(...bank)
  // Independent planting seeds preserve the established bank and door-corner
  // composition when the more finely modelled foreground colonies change.
  random=randomSequence(2985112627)
  plantBank(-4960,6100,1580,780,62)
  plantBank(-4450,7700,990,870,44)
  plantBank(-5210,9540,1230,630,37)
  random=randomSequence(4021571886)
  for(const [cx,cz,wx,wz,count,scale] of [
    [-4070,7870,330,260,8,.45],
    [-3250,4350,410,290,9,.58],[-1190,680,320,270,11,.66],[-620,-280,220,200,9,.78],
    [-360,-860,330,290,15,.74],[-255,-250,130,165,8,.49],[-185,150,180,115,6,.34],
    // A few colonies follow the high ground on the landward dune. Open
    // notches between them let the low sun reach the sand beside the ruts.
    [2550,12840,760,330,9,.59],[820,15850,620,210,12,.62],
    [210,16980,330,450,10,.55],[-1850,20050,700,420,14,.65],[-2760,21550,440,590,7,.48],
    [1470,14510,410,255,10,.59],[150,17710,470,270,11,.67],[-2410,21310,580,280,8,.58]
  ]){
    for(let i=0;i<count;i++){
      const angle=tau*random(),radius=Math.sqrt(random())
      const x=cx+wx*radius*Math.cos(angle),z=cz+wz*radius*Math.sin(angle)
      if(x> -85&&z<80)continue
      tuft(x,z,scale*(1.24-.47*radius),28+Math.floor(24*random()),true,true)
    }
  }
  // Marram occupies separated pockets of the two ridges. Plant on the
  // actual slope, with gaps at the blowouts and a few tufts near the skyline.
  random=randomSequence(46281183)
  for(const [along,outer,count,length] of backshoreBeds){
    for(let i=0;i<count;i++){
      const x=along+(random()+random()-1)*length
      const z=backshoreCrest(x,Boolean(outer))+(random()+random()-.89)*1150
      const scale=.41+.34*random()
      tuft(x,z,scale,9,false)
      // Creeping rhizomes make low mats with an uneven windward margin.
      // A few isolated stalks extend beyond each patch on the skyline.
      for(let j=0;j<3;j++)tuft(x+(random()-.5)*460,z+(random()-.5)*310,scale*(.48+.40*random()),5,false)
    }
  }
  for(const data of patches.values()){
    const geometry=new T.BufferGeometry().setIndex(data.index)
    geometry.setAttribute('position',new T.Float32BufferAttribute(data.position,3));geometry.setAttribute('color',new T.Float32BufferAttribute(data.color,3))
    geometry.computeVertexNormals()
    marramFibreTangents(geometry)
    const patch=new T.Mesh(geometry,material);patch.castShadow=true;patch.receiveShadow=true;grass.add(patch)
  }
  for(const data of undergrowth.values()){
    const geometry=new T.BufferGeometry().setIndex(data.index)
    geometry.setAttribute('position',new T.Float32BufferAttribute(data.position,3))
    geometry.setAttribute('normal',new T.Float32BufferAttribute(data.normal,3))
    geometry.setAttribute('uv',new T.Float32BufferAttribute(data.uv,2))
    geometry.setAttribute('color',new T.Float32BufferAttribute(data.color,3))
    const patch=new T.Mesh(geometry,dryGrass);patch.castShadow=true;patch.receiveShadow=true;grass.add(patch)
  }
  grass.add(...duneEdgeGrass(grassRootHeight,randomSequence(108163),material,stock))
  return grass
}

export function createCoastLand(map:T.Texture=coastSkyMap(),survey?:SandSurvey,retained?:SandReuse,grass?:T.Group){
  const group=new T.Group();group.name='Atlantic dune and shore'
  group.add(coastSand(survey,retained),coastOcean(map),grass??coastGrass(),sky(map))
  return group
}
