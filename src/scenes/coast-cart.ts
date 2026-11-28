import * as T from 'three'

// Station millimetres. The cart uses the boat bay beside the lookout tower.
export const cartGauge=1320
export const cartBayCenter=2027.5
// The landing spans both doorways. After the first four courses, each bay
// has its own timber run down to the beach. Dimensions are station mm.
// Two toe boards continue past the older cross trimmer on the shorter run.
export const boatRamp={left:492,division:3500,right:6490,head:198,landingEnd:838,workingToe:4170,shortRunJoint:2430,otherToe:2790}
export function rampLevel(z:number){
  return 76-.014*(z-boatRamp.head)-.096*Math.max(0,z-boatRamp.landingEnd)
}

/** Grade the boat approach into the natural dune. Under the deck there is
 * room for the joists. At the toe the sand meets the running surface, then
 * blends back into the undisturbed beach on both sides and down the track. */
export function slipwaySand(x:number,z:number,natural:number){
  if(z<0||z>10700||x<-5200||x>8250)return natural
  const smooth=T.MathUtils.smoothstep,{left,division,right,workingToe,shortRunJoint,otherToe}=boatRamp
  const innerToe=T.MathUtils.lerp(workingToe,otherToe,smooth(x,division-250,division+310))
  const toe=T.MathUtils.lerp(innerToe,shortRunJoint,smooth(x,division+680,division+1320))
  const road=cartCourse(z),release=smooth(z,toe+180,10600)
  // Sand is cleared beside the working run as well as between the wheels.
  // Let the natural dune return beyond the side of the ramp and its apron.
  const workingShoulder=smooth(z,100,930)*(1-smooth(z,6700,9400))
  const west=T.MathUtils.lerp(left,road.x-1450,release)-1660*workingShoulder
  const east=T.MathUtils.lerp(right,road.x+1740,release)
  const width=smooth(x,west-1380,west-160)*(1-smooth(x,east+80,east+1460))
  const influence=width*smooth(z,0,185)*(1-release)
  const burial=smooth(z,toe-1190,toe-15)
  // The wheels keep the centre's terminal board exposed. Only the outer
  // shoulders collect a drift over the edge, leaving a rollable sand lip.
  const edge=smooth(Math.abs(x-road.x),990,1560)
  const bank=burial*(-10+edge*(12+13*Math.sin(x/330+z/770)))
  // Wind takes loose sand out between the sleeper ends on the sea side.
  // The sleepers remain bedded and the loaded wheel tracks meet the toe.
  const westEdge=left-145+55*Math.sin(z/365)
  const hollow=(centre:number,width:number)=>Math.exp(-(((z-centre)/width)**2))
  const scour=(136*hollow(2050,375)+158*hollow(3040,359))
    *Math.exp(-(((x-westEdge)/475)**2))*(1-burial)
  const bed=rampLevel(Math.min(z,toe))-158*(1-burial)+bank-scour
  return T.MathUtils.lerp(natural,bed,influence)
}

export type CartPass='working'|'seaward'|'landward'
export type SandGrid={size:number;step:number;left:number;back:number}
export type SandNoise=(x:number,z:number)=>number

// A steering correction and its derivative. The heading stays continuous
// where an older approach merges into the working route.
function sidestep(z:number,start:number,end:number,amount:number){
  const t=T.MathUtils.clamp((z-start)/(end-start),0,1)
  return {x:amount*t*t*(3-2*t),slope:amount*6*t*(1-t)/(end-start)}
}
function turn(z:number,start:number,bend:number,heading:number){
  const run=Math.max(0,z-start),t=Math.min(run/bend,1)
  return {x:heading*(bend*(t**3-.5*t**4)+Math.max(0,run-bend)),slope:heading*t*t*(3-2*t)}
}
export function cartCourse(z:number,pass:CartPass='working'){
  const entry=turn(z,1140,7700,-.565)
  let x=cartBayCenter+entry.x,slope=entry.slope
  if(z>5420){
    const a=sidestep(z,5420,9340,-230),b=sidestep(z,10150,13900,360),c=sidestep(z,14160,18490,-415)
    x+=a.x+b.x+c.x;slope+=a.slope+b.slope+c.slope
  }
  if(pass!=='working'){
    const coast=pass==='seaward'
    const arc=coast?turn(z,5940,4380,-.218):turn(z,8120,3150,.184)
    const swerve=coast?sidestep(z,11060,15140,-435):sidestep(z,10850,13920,235)
    x+=arc.x+swerve.x;slope+=arc.slope+swerve.slope
  }
  return {x,normalScale:1/Math.hypot(1,slope),slope}
}

/** Press a pair of narrow wheels through the existing sand and footprints.
 * The packed floor, displaced lip and partial wind infill all live in the same
 * height field used by the lens, the ground normals and the lighting bake. */
export function pressCartRuts(heights:Float32Array,deposit:Uint8Array,grid:SandGrid,noise:SandNoise){
  const {size,step,left,back}=grid,old=new Float32Array(heights.length),pressure=new Uint8Array(old.length)
  const smooth=T.MathUtils.smoothstep
  // Older runs have broader, partially filled grooves. Enter only the
  // surviving portion of a pass; the same cart rolls on the same two wheels.
  const runs=['landward','seaward','working'] as const
  for(const pass of runs){
    old.set(heights)
    const fresh=pass==='working',coast=pass==='seaward',seed=fresh?17:coast?43:71
    for(let j=1;j<size-1;j++){
      const z=back+(j+.5)*step
      if(z<boatRamp.workingToe-160)continue
      const route=cartCourse(z,pass),loose=smooth(z,boatRamp.workingToe,boatRamp.workingToe+1600)
      const run=smooth(z,boatRamp.workingToe-160,boatRamp.workingToe+320)
      const separation=fresh?1:smooth(Math.abs(route.x-cartCourse(z).x),180,830)
      if(!separation)continue
      for(const side of [-1,1]){
        const wheelX=route.x+side*cartGauge/(2*route.normalScale)
        const qs=side*4.3+seed
        const sand=noise(z/475+seed,qs),crust=noise(z/168,qs+7)
        const tongue=noise(z/980,qs+3)+.53*noise(z/303+9,qs-4)
        const breakup=smooth(z,7250,9720)*smooth(tongue,-.38,.51)
        const leeFill=(z-(side<0?14420:16140))/(side<0?640:510)
        const freshTrace=(1-.80*breakup)*(1-.52*Math.exp(-leeFill*leeFill))
        const oldStrength=coast?(side<0?.87:.76):(side<0?.74:.62)
        const oldTrace=oldStrength*(1-.90*smooth(tongue,-.08,.68))
        const packing=run*separation*(fresh?freshTrace:oldTrace)*(.94+.06*sand)
        const softBed=smooth(z,6500,9400)*smooth(noise(z/810+9,qs+6)+.48*sand,-.28,.58)
        const floor=23+loose*(13+7*sand+6*softBed)+(fresh?0:10)
        const wall=floor+29+(fresh?14:37)*loose+12*(.5+.5*crust)+11*softBed
        const bank=.20+1.52*smooth(noise(z/230+34,qs)+.58*noise(z/76,qs+2),-.55,.63)
        const minX=Math.max(2,Math.floor((wheelX-262-left)/step)),maxX=Math.min(size-3,Math.ceil((wheelX+262-left)/step))
        const ahead=Math.min(8,j,size-1-j),lateral=Math.round(ahead*route.slope)
        for(let i=minX;i<=maxX;i++){
          const x=left+(i+.5)*step,k=i+j*size
          const crumble=noise(x/93+seed,z/119+3)
          const cross=(x-wheelX)*route.normalScale+6*crust+7*crumble
          const radius=Math.abs(cross),contact=packing*(1-smooth(radius,floor*.67,wall))
          const lipAt=wall+10+17*crumble
          const outer=cross*side>0
          const lip=(1-smooth(Math.abs(radius-lipAt),3,(outer?63:39)+9*sand))*packing*(.73+.34*crumble)
            *(outer?bank:.55+.27*bank)
          if(!contact&&!lip)continue
          const available=Math.min(i,size-1-i)
          const stride=ahead*size+T.MathUtils.clamp(lateral,-available,available)
          const base=(2*old[k]+old[k-stride]+old[k+stride]+old[k-2]+old[k+2])/6
          const depth=6+loose*((fresh?38:34)+11*sand+9*crust+5*crumble+(fresh?27:9)*softBed)
          // The outer shoulder receives displaced sand in short stretches.
          // Between spills the wheel still passes over the same floor.
          const spill=smooth(tongue+.75*crumble,-.52,.52)
          const lipHeight=2+loose*(13+(outer?10:3)*spill+(outer?9:3)*softBed)
          heights[k]=T.MathUtils.lerp(old[k],base,.68*contact)-depth*contact+lipHeight*lip
          const compact=Math.min(deposit[k],(fresh?183:201)+7*loose+9*crumble-(fresh?20:8)*softBed)
          const trough=T.MathUtils.lerp(deposit[k],compact,.82*contact)
          deposit[k]=Math.round(T.MathUtils.lerp(trough,251,Math.min(1,.63*lip)))
          pressure[k]=Math.max(pressure[k],Math.round(255*contact))
        }
      }
    }
  }
  return pressure
}


/** A solid, sloped wooden doorsill. Repeated crossings dish the top face and
 * polish the wood at the gauge of the same cart that marks the sand. */
export function boatSill(left:number,right:number,workingBay:boolean,material:T.Material){
  const section=[[2,83],[56,84],[87,81],[151,78],[194,76],[194,17],[2,17]]
  const points:number[]=[],uv:number[]=[],color:number[]=[],polish:number[]=[],indices:number[]=[]
  const rows=section.length,span=right-left,divisions=Math.ceil(span/18)
  for(let i=0;i<=divisions;i++){
    const x=left+span*i/divisions
    for(let j=0;j<rows;j++){
      const [z,h]=section[j],distance=Math.abs(Math.abs(x-cartBayCenter)-cartGauge/2)
      const rubbed=workingBay&&j<5?Math.exp(-((distance/(65+.12*z))**2)):0
      const wear=rubbed*(.83+.17*Math.sin(Math.PI*z/194))
      points.push(x,h-8.5*wear,z)
      uv.push(z/410,x/620)
      color.push(.67+.49*wear,.63+.44*wear,.56+.40*wear);polish.push(wear)
      if(i<divisions){const a=i*rows+j,b=i*rows+(j+1)%rows;indices.push(a,b,a+rows,b,b+rows,a+rows)}
    }
  }
  for(let j=1;j<rows-1;j++)indices.push(0,j+1,j,divisions*rows,divisions*rows+j,divisions*rows+j+1)
  const geo=new T.BufferGeometry().setIndex(indices)
  geo.setAttribute('position',new T.Float32BufferAttribute(points,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geo.setAttribute('color',new T.Float32BufferAttribute(color,3));geo.setAttribute('wheelPolish',new T.Float32BufferAttribute(polish,1))
  geo.computeVertexNormals()
  return new T.Mesh(geo,material)
}
