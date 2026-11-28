import * as T from 'three'
import {boatRamp,cartCourse,cartGauge,rampLevel} from './coast-cart.ts'
import {coastGroundHeight,depositedSandDepth} from './coast-land.ts'
import {indexUpperSurface} from './coast-surface.ts'

/** The occasional coarser grain left beyond the continuous sand surface.
 * Clusters are seated on the board triangles, including their cupped edges.
 * A separate seed leaves the construction and nail positions untouched. */
export function gritOnSlipway(boards:T.Mesh[],material:T.Material){
  let state=641931
  const random=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296}
  const normal=new T.Vector3()
  const smooth=T.MathUtils.smoothstep
  const points:number[]=[],colours:number[]=[],indices:number[]=[]
  const mineral=new T.Color(),palette=[0xb5a58e,0xc3b49b,0xb9ae9a,0xccbea5,0x857868,0xd4ccba,0x9d917a]
  function grain(x:number,y:number,z:number,normal:T.Vector3){
    const radius=.36+1.35*random()**1.8+(random()<.065?.88:0)
    const thin=.39+.54*random(),direction=2*Math.PI*random(),co=Math.cos(direction),si=Math.sin(direction)
    const facets=5+Math.floor(random()*2),first=points.length/3
    mineral.setHex(palette[Math.floor(random()*palette.length)]).multiplyScalar(.70+.27*random())
    points.push(x+.18*radius*co,y+radius*(.32+.32*random()),z+.18*radius*si)
    colours.push(mineral.r,mineral.g,mineral.b)
    for(let i=0;i<facets;i++){
      const a=2*Math.PI*(i+.21*random())/facets,r=radius*(.77+.31*random())
      const u=r*Math.cos(a),v=r*Math.sin(a)*thin,dx=co*u-si*v,dz=si*u+co*v
      const bed=y-(normal.x*dx+normal.z*dz)/normal.y
      points.push(x+dx,bed-.08*radius,z+dz)
      const value=.77+.23*random()
      colours.push(mineral.r*value,mineral.g*value,mineral.b*value)
      indices.push(first,first+1+(i+1)%facets,first+1+i)
    }
  }
  for(const board of boards){
    board.geometry.computeBoundingBox()
    const box=board.geometry.boundingBox!
    const working=(box.min.x+box.max.x)/2<boatRamp.division
    const near=Math.max((working?boatRamp.workingToe:boatRamp.shortRunJoint)-520,box.min.z),length=box.max.z-near
    if(length<=0)continue
    const surface=indexUpperSurface(board.geometry,box,100,400)
    const width=box.max.x-box.min.x
    const clusters=Math.ceil(width*length/86)
    for(let i=0;i<clusters;i++){
      const x=box.min.x+width*random(),z=near+length*random()
      const depth=depositedSandDepth(x,z)
      if(depth<2)continue
      const sand=coastGroundHeight(x,z)
      let top=rampLevel(z)
      if(!working){
        // The warped board can meet a drift well above the ramp datum.
        if(sand<box.min.y-50||sand>box.max.y+6)continue
        top=surface(x,z)
        if(!Number.isFinite(top))continue
      }
      const clear=top-sand
      const distanceToSeam=Math.min(box.max.z-z,z-box.min.z)
      const reach=distanceToSeam<15?49:34
      const supply=smooth(depth,2,21)*(1-smooth(clear,6,reach))*smooth(clear,-6,1)
      const route=cartCourse(z),wheel=Math.abs(Math.abs((x-route.x)*route.normalScale)-cartGauge/2)
      if(random()>supply*(working?smooth(wheel,64,145):1))continue
      const count=1+Math.floor(5*random()**1.6),spread=3+11*random()
      for(let g=0;g<count;g++){
        const gx=x+(random()-.5)*2*spread,gz=z+(random()-.5)*spread
        const y=surface(gx,gz,normal)
        if(!Number.isFinite(y)||normal.y<.65)continue
        const aboveSand=y-coastGroundHeight(gx,gz)
        if(aboveSand<.2||aboveSand>reach)continue
        grain(gx,y,gz,normal)
      }
    }
  }
  const geometry=new T.BufferGeometry().setIndex(indices)
  geometry.setAttribute('position',new T.Float32BufferAttribute(points,3))
  geometry.setAttribute('color',new T.Float32BufferAttribute(colours,3))
  geometry.computeVertexNormals()
  return new T.Mesh(geometry,material)
}
