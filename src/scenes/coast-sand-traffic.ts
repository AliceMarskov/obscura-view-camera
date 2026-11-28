import {MathUtils} from 'three'
import {boatRamp,cartCourse,type CartPass,type SandGrid,type SandNoise} from './coast-cart.ts'

const smooth=MathUtils.smoothstep

function randomSequence(seed:number){
  return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
}

function patch(grid:SandGrid,x:number,z:number,radius:number,apply:(dx:number,dz:number,k:number)=>void){
  const {left,back,size,step}=grid
  const x0=Math.max(0,Math.floor((x-radius-left)/step)),x1=Math.min(size,Math.ceil((x+radius-left)/step))
  const z0=Math.max(0,Math.floor((z-radius-back)/step)),z1=Math.min(size,Math.ceil((z+radius-back)/step))
  for(let j=z0;j<z1;j++)for(let i=x0;i<x1;i++)apply(left+(i+.5)*step-x,back+(j+.5)*step-z,i+j*size)
}

// Short, overlapping hollows in the turn onto the slip. A detached lip
// survives on one flank; wind has filled most of the floor in the older ones.
export function scuffApproach(heights:Float32Array,density:Uint8Array,grid:SandGrid,noise:SandNoise){
  const random=randomSequence(77139)
  for(let group=0;group<264;group++){
    const cz=boatRamp.workingToe+450+random()*17100,route=cartCourse(cz)
    const offset=-3160+random()*6240,cx=route.x+offset
    const quiet=offset<-1180?.64:.20
    if(random()<quiet+.19*noise(cx/860+12,cz/920))continue
    const angle=Math.atan(route.slope)+2.3*(random()-.5)
    const spread=170+390*random(),count=2+Math.floor(8*random()),age=.43+.57*random()
    const softPatch=smooth(cz,6800,10700)*(1-smooth(cz,18900,21400))
      *smooth(noise(cx/610+16,cz/790-8)+.43*noise(cx/1210,cz/1310),-.29,.62)
    for(let n=0;n<count;n++){
      const x=cx+(random()-random())*spread,z=cz+(random()-random())*spread*1.22
      const half=73+random()**1.5*157,width=48+random()*82
      const a=angle+(random()-.5)*1.8,si=Math.sin(a),co=Math.cos(a)
      const depth=age*(16+random()**1.1*43)*(1+.80*softPatch),curve=(random()-.5)*.88,push=random()<.7?1:-1
      patch(grid,x,z,1.65*Math.max(half,width),(dx,dz,k)=>{
        const v=(dx*si+dz*co)/half
        const u=(dx*co-dz*si)/width+curve*v*v
        const irregular=noise((x+dx)/69+4,(z+dz)/73)*.18
        const r=Math.hypot(u*(1+.12*v),v)+irregular
        if(r>1.5)return
        // The pushed side has a short wall and a loose lip. The opposite
        // side feathers back to the track instead of forming a round crater.
        const pushed=smooth(push*u+.35*v,-.26,.94)
        const hollow=1-smooth(r,.15+.22*pushed,1.12-.14*pushed)
        const spill=(1-smooth(Math.abs(r-1.02),.055,.42))*pushed
        const loose=.47+.53*smooth(density[k],166,239)
        heights[k]+=depth*loose*(.57*spill-hollow)
        density[k]=Math.round(MathUtils.lerp(density[k],183,.34*hollow)+.24*spill*(252-density[k]))
      })
    }
  }
}

type Walk={pass:CartPass;from:number;to:number;near:number;far:number;bend:number;sway:number;gait:number;strength:number;out:boolean;followers?:number}
// Offsets are measured from a cart's course. The people walking beside it
// can cut a corner, cross to the opposite wheel or step out onto the shoulder.
const earlier:Walk[]=[
  {pass:'seaward',from:4290,to:21230,near:-910,far:285,bend:11700,sway:410,gait:552,strength:.88,out:false},
  {pass:'working',from:4820,to:20980,near:1140,far:620,bend:14300,sway:340,gait:618,strength:.78,out:true},
  {pass:'landward',from:6070,to:20820,near:470,far:-360,bend:15300,sway:275,gait:530,strength:.78,out:false},
  {pass:'seaward',from:8210,to:20530,near:-620,far:-850,bend:15600,sway:380,gait:680,strength:.62,out:true},
  {pass:'working',from:7300,to:19210,near:2140,far:1050,bend:12400,sway:450,gait:559,strength:.68,out:false},
  {pass:'working',from:8420,to:18110,near:-2010,far:235,bend:13600,sway:325,gait:573,strength:.91,out:true},
  {pass:'seaward',from:9910,to:19550,near:-990,far:1250,bend:15700,sway:230,gait:534,strength:.84,out:false},
]
const recent:Walk[]=[
  {pass:'working',from:4240,to:21480,near:840,far:-205,bend:12740,sway:335,gait:478,strength:1.12,out:false},
  {pass:'seaward',from:4760,to:20410,near:-1090,far:195,bend:12400,sway:290,gait:624,strength:.92,out:true},
  {pass:'working',from:11980,to:17520,near:1780,far:-1610,bend:14800,sway:260,gait:466,strength:.97,out:false},
  {pass:'working',from:6830,to:18560,near:-710,far:320,bend:13100,sway:390,gait:587,strength:1.03,out:true},
  // Several crew members walk together on firm sand, then separate around
  // the deeper wheel groove. Only parts of the older trail show through.
  {pass:'working',from:7780,to:19120,near:-1020,far:-2310,bend:13450,sway:270,gait:529,strength:1.19,out:false,followers:1},
  {pass:'seaward',from:9600,to:18350,near:-1060,far:1110,bend:13700,sway:320,gait:515,strength:1.17,out:true,followers:1},
  {pass:'working',from:12250,to:16630,near:-2630,far:180,bend:14350,sway:165,gait:475,strength:1.23,out:true},
  {pass:'working',from:15230,to:19240,near:380,far:-1510,bend:16910,sway:205,gait:545,strength:1.13,out:false},
]

// The bearing surface of a boot bridges ridges and older hollows. Sample
// outside the imprint so a second step can shear off the first one's lip.
function bedHeight(heights:Float32Array,grid:SandGrid,x:number,z:number){
  const u=MathUtils.clamp((x-grid.left)/grid.step-.5,0,grid.size-1)
  const v=MathUtils.clamp((z-grid.back)/grid.step-.5,0,grid.size-1)
  const i=Math.floor(u),j=Math.floor(v),nextX=Math.min(i+1,grid.size-1)
  const row=j*grid.size,nextRow=Math.min(j+1,grid.size-1)*grid.size
  return MathUtils.lerp(MathUtils.lerp(heights[row+i],heights[row+nextX],u-i),
    MathUtils.lerp(heights[nextRow+i],heights[nextRow+nextX],u-i),v-j)
}

type Footfall={x:number;z:number;heading:number;side:number;half:number;width:number;depth:number;heelLoad:number;toeLoad:number;drag:number}

function pressBoot(heights:Float32Array,density:Uint8Array,grid:SandGrid,noise:SandNoise,foot:Footfall,old:boolean,smoothing?:Uint8Array){
  const {x,z,heading,side,half,width,depth,heelLoad,toeLoad,drag}=foot
  const reach=half*(1.84+drag)
  if(x+reach<grid.left||z+reach<grid.back||x-reach>grid.left+grid.size*grid.step||z-reach>grid.back+grid.size*grid.step)return
  const co=Math.cos(heading),si=Math.sin(heading),across=width*1.72,along=half*1.48
  const left=bedHeight(heights,grid,x-co*across,z+si*across),right=bedHeight(heights,grid,x+co*across,z-si*across)
  const back=bedHeight(heights,grid,x-si*along,z-co*along),front=bedHeight(heights,grid,x+si*along,z+co*along)
  const centre=(left+right+back+front)*.25
  const slopeU=(right-left)/(2*across),slopeV=(front-back)/(2*along)
  const ridges:number[]=[],weights:number[]=[]
  let removed=0,totalWeight=0
  patch(grid,x,z,reach,(dx,dz,k)=>{
    const du=co*dx-si*dz,dv=si*dx+co*dz
    const u=side*du/width,v=dv/half
    if(Math.abs(u)>2.12||v< -1.55||v>1.82+drag)return
    const crumble=noise((x+dx)/54+21,(z+dz)/62-11)
    const hu=Math.abs(u-.06)/.79,hv=Math.abs(v+.61)/.40
    const heel=.60*Math.hypot(hu,hv)+.40*Math.max(hu,hv)+.09*crumble
    const toe=Math.hypot((u+.10+.11*v)/.98,(v-.42)/.62)+.12*crumble
    // The outside of the sole connects heel and ball; the inside arch can
    // leave a little untouched sand between them. Wear cuts a partial print.
    const instep=Math.hypot((u-.38)/.49,(v+.08)/.59)
    const contact=Math.max(heelLoad*(1-smooth(heel,old?.13:.49,1.04)),
      toeLoad*(1-smooth(toe,old?.18:.44,1.06)),Math.min(heelLoad,toeLoad)*.64*(1-smooth(instep,.30,1.)))
    const loose=smooth(density[k],160,243)
    if(contact>0){
      const bed=centre+du*slopeU+dv*slopeV
      const cut=contact*Math.max(0,heights[k]-bed+depth*(.55+.45*loose))
      heights[k]-=cut
      removed+=cut
      if(cut>0){
        density[k]=Math.round(MathUtils.lerp(density[k],old?184:155,contact*(old?.45:.73)))
        if(smoothing)smoothing[k]=Math.max(smoothing[k],Math.round((old?167:245)*contact))
      }
    }
    // Some displaced grains hang on the outside edge; the rest spill into a
    // low fan ahead of the toe. Let part of a crest collapse into that fan.
    const outline=Math.min(heel,toe,instep)
    const outside=smooth(.73*u+.53*v+.49*crumble,-.32,.91)
    const held=smooth(crumble+.25*u,-.52,.56)
    const rim=(1-smooth(Math.abs(outline-1.09),.06,.45))*(.27+.73*held)*outside
    const apron=smooth(outline,.89,1.14)*(1-smooth(outline,1.22,1.87))*(.15+.48*outside)
    const spillX=.06+.55*(v-.68)+.24*crumble
    const kick=drag*(1-smooth(Math.hypot((u-spillX)/1.18,(v-1.19)/(.48+drag)),.17,1.))*toeLoad
    const weight=(rim+apron+kick)*(.83+.17*crumble)
    if(weight>0){ridges.push(k);weights.push(weight);totalWeight+=weight}
  })
  // The remaining volume is compacted into the bed or dispersed by wind.
  const lift=totalWeight?removed*(old?.41:.63)/totalWeight:0
  const crestLimit=depth*(old?.32:.40+.12*drag)
  for(let i=0;i<ridges.length;i++){
    const k=ridges[i]
    // The top broadens as loose sand slips off. Saturate smoothly to avoid
    // both a pointed toe mound and an artificial flat ledge at the limit.
    const height=crestLimit*Math.tanh(lift*weights[i]/crestLimit)
    heights[k]+=height
    const spill=smooth(height,0,24)
    density[k]=Math.round(MathUtils.lerp(density[k],251,.52*spill))
    if(smoothing)smoothing[k]=Math.round(smoothing[k]*(1-.73*spill))
  }
}

export function pressCrewFootprints(heights:Float32Array,density:Uint8Array,grid:SandGrid,noise:SandNoise,age:'earlier'|'recent',smoothing?:Uint8Array){
  const old=age==='earlier',random=randomSequence(old?94021:15069)
  for(const walk of old?earlier:recent){
    const phase=random()*Math.PI*2
    const across=(z:number)=>walk.near+(walk.far-walk.near)*smooth(z,walk.bend-1950,walk.bend+1950)
      +walk.sway*(Math.sin(z/1730+phase)+.32*Math.sin(z/695+phase*2))
    for(let person=0;person<1+(walk.followers??0);person++){
      const half=123+25*random(),width=50+15*random(),offsetPhase=phase+random()*2
      const stepLength=walk.gait*(.91+.15*random()),stagger=random()*stepLength
      const follow=(z:number)=>person*(120+255*Math.sin(z/1070+offsetPhase))
      const lateral=(z:number)=>across(z)+follow(z)
      let z=walk.out?walk.from+stagger:walk.to-stagger
      for(let step=0;z>=walk.from&&z<=walk.to;step++){
        const side=step%2===0?1:-1,route=cartCourse(z,walk.pass)
        const slope=route.slope+(lateral(z+60)-lateral(z-60))/120
        const direction=Math.atan(slope)+(walk.out?0:Math.PI)
        const separation=(72+random()*38)*side
        const x=route.x+lateral(z)+Math.cos(direction)*separation
        const footZ=z-Math.sin(direction)*separation
        // Shorten the projected Z advance on a diagonal crossing. The stride
        // and the distance between left and right feet are in world mm.
        z+=(walk.out?1:-1)*stepLength*(.76+.46*random())/Math.hypot(1,slope)
        if(random()<(old?.20:.045))continue
        const soft=smooth(noise(x/580+47,footZ/695-14),-.61,.59)
        const depth=(36+(old?22:48)*soft+23*random())*walk.strength*(old?.67:1)
        const load=random(),heelLoad=load<.18?.22+load:.76+.22*random()
        const toeLoad=load>.84?.35+.16*random():.81+.19*random()
        pressBoot(heights,density,grid,noise,{x,z:footZ,side,half,width,
          heading:direction+side*(.05+.17*random())+(random()-.5)*.37,
          depth,heelLoad,toeLoad,drag:.14+.72*random()**1.5},old,smoothing)
      }
    }
  }
}

// Sand knocked up by a wheel or boot falls into neighbouring low spots.
// Work with the excess slope only, so shallow ripples keep their amplitude.
// Working in opposite pairs keeps the volume in the apron constant.
export function settleTrafficEdges(heights:Float32Array,density:Uint8Array,grid:SandGrid){
  const {size,step,left,back}=grid,delta=new Float32Array(heights.length)
  const rows:{first:number;last:number}[]=[]
  for(let j=1;j<size-1;j++){
    const z=back+(j+.5)*step
    if(z<boatRamp.workingToe+300||z>22000)continue
    const lo=Math.max(1,Math.floor((cartCourse(z,'seaward').x-1620-left)/step))
    const hi=Math.min(size-2,Math.ceil((cartCourse(z,'landward').x+1610-left)/step))
    if(lo<=hi)rows.push({first:j*size+lo,last:j*size+hi})
  }
  function transfer(k:number,q:number,distance:number,rate:number){
    const difference=heights[k]-heights[q],drop=Math.abs(difference)
    if(drop<=.58*distance)return
    const packing=MathUtils.clamp((250-.5*(density[k]+density[q]))/85,0,1)
    const excess=drop-distance*(.58+.18*packing)
    if(excess<=0)return
    const sand=Math.sign(difference)*excess*rate
    delta[k]-=sand;delta[q]+=sand
  }
  if(!rows.length)return
  const firstReceiver=rows[0].first-1,lastReceiver=rows[rows.length-1].last+size+1
  const diagonal=step*Math.SQRT2
  for(let pass=0;pass<6;pass++){
    for(const {first,last} of rows)for(let k=first;k<=last;k++){
      transfer(k,k+1,step,.145)
      transfer(k,k+size,step,.145)
      transfer(k,k+size-1,diagonal,.075)
      transfer(k,k+size+1,diagonal,.075)
    }
    // Include the neighbours just outside the survey; they also received sand.
    for(let k=firstReceiver;k<=lastReceiver;k++){
      heights[k]+=delta[k];delta[k]=0
    }
  }
}
