import {MathUtils} from 'three'
import {boatRamp,cartCourse,cartGauge} from './coast-cart.ts'
import {sandCatchingStands} from './coast-dune-grass.ts'

type Grid={size:number;step:number;left:number;back:number}
type Pocket=[x:number,toe:number,halfWidth:number,inward:number,outward:number,rise:number,slant:number]
const {workingToe,shortRunJoint,otherToe}=boatRamp
// The narrow deposits between the wheels and the broader deposits at the
// shoulders have separate sources. Distances and thicknesses are millimetres.
const pockets:Pocket[]=[
  [750,workingToe,345,475,530,91,-.24],
  [1580,workingToe,287,279,505,36,.30],
  [1975,workingToe,133,185,335,28,-.17],
  [3125,workingToe,359,385,580,69,.23],
  [4930,shortRunJoint,322,315,420,54,.19],
  [5560,shortRunJoint,185,185,310,36,-.39],
  [6240,shortRunJoint,410,450,620,82,.33],
  // Wind enters the broken inside return. Its lee piles against the short
  // ends and tails away before the cart lane or the exposed middle boards.
  [3595,otherToe+12,450,440,680,54,-.28],
  [4130,otherToe+89,330,211,381,36,.26],
]
const smooth=MathUtils.smoothstep

/** Deposit into the surveyed sand surface before taking its normals and sky
 * horizon. Only a patch around each obstacle is visited. Grass burial is kept
 * separately so last season's blades are still rooted in their original bed. */
export function depositYardSand(heights:Float32Array,density:Uint8Array,grid:Grid){
  const burial=new Int16Array(heights.length)
  function stamp(x:number,z:number,spanX:number,spanZ:number,apply:(dx:number,dz:number,k:number)=>void){
    const x0=Math.max(0,Math.floor((x-spanX-grid.left)/grid.step))
    const x1=Math.min(grid.size,Math.ceil((x+spanX-grid.left)/grid.step))
    const z0=Math.max(0,Math.floor((z-spanZ-grid.back)/grid.step))
    const z1=Math.min(grid.size,Math.ceil((z+spanZ-grid.back)/grid.step))
    for(let j=z0;j<z1;j++)for(let i=x0;i<x1;i++){
      apply(grid.left+(i+.5)*grid.step-x,grid.back+(j+.5)*grid.step-z,i+j*grid.size)
    }
  }
  function settle(k:number,mm:number){
    heights[k]+=mm
    burial[k]+=Math.round(mm)
    const fresh=smooth(mm,0,40)
    density[k]=Math.round(MathUtils.lerp(density[k],248,.89*fresh))
  }
  for(const [x,toe,halfWidth,inward,outward,rise,slant] of pockets){
    stamp(x,toe,halfWidth+80,Math.max(inward,outward)+165,(dx,dz,k)=>{
      const u=(dx-.15*dz-13*Math.sin(dz/57+dx/106)-8*Math.cos(dz/29+x))/halfWidth
      const crest=(rise<46?32:-24)+slant*dx+30*Math.sin(dx/61+x)+12*Math.sin(dx/27+.6)
      const s=dz-crest
      const flanks=1-smooth(Math.abs(u),.13,1)
      const taper=1-smooth(Math.abs(s)/(s<0?inward:outward),.025,1)
      if(!flanks||!taper)return
      const route=cartCourse(toe+dz)
      const fromTyre=Math.abs(Math.abs((x+dx-route.x)*route.normalScale)-cartGauge/2)
      const swept=toe===workingToe?smooth(fromTyre,74,211):1
      // A pair of shallow, drifting ridges break up each advancing tongue.
      const ribs=1+.12*Math.sin(dx/57+dz/77)+.065*Math.sin(dx/28-dz/43)
      settle(k,rise*flanks*taper*swept*ribs)
    })
  }
  for(const {x,z,rx,rz,height} of sandCatchingStands){
    const upwind=145+.69*rx,downwind=365+1.65*rx,width=102+.82*rz
    stamp(x,z,downwind+width,downwind*.52+width,(dx,dz,k)=>{
      // Oblique wind enters from the bare beach. Sediment stops in the stems,
      // then tapers well downwind. A shallow scoured crescent lies upwind.
      const along=.923*dx+.385*dz
      const across=-.385*dx+.923*dz
      const ridge=along-.23*rx
      const length=ridge<0?upwind:downwind
      const v=ridge/length
      const tail=Math.max(0,v)
      const w=width*(1-.53*Math.min(1,tail))
      const bend=31*Math.sin(along/143+x*.003)+.08*along
      const u=(across-bend)/w
      const radius=Math.hypot(v,u)
      const mound=1-smooth(radius,.07,1)
      const front=Math.hypot((along+.72*upwind)/(.63*upwind),across/(1.16*width))
      const scour=1-smooth(front,.14,1)
      const ripples=1+.065*Math.sin(along/34+across/67)*smooth(radius,.22,.75)
      const mm=Math.round(height*(mound*ripples-.17*scour))
      if(mm)settle(k,mm)
    })
  }
  return burial
}
