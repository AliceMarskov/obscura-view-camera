import * as T from 'three'

// r, y in the fitting's original millimetres, from the foot over the rim
// and back down its inner wall. The cross-section is also the texture axis.
const outline=[
  [16,4],[17,.6],[21.6,.35],[23.75,.7],[24.45,1.35],[24.6,2.2],[24.6,10.5],
  [24.25,11.3],[23.3,11.85],[22.75,12.35],[22.6,13.2],[23.2,13.65],[23.85,14.1],
  [24.05,14.75],[23.9,15.4],[22.6,16.4],[21.35,18.1],[19.7,21.35],[18.45,25.9],
  [18,30.8],[17.85,35.65],[17.8,36.95],[17.5,37.8],[16.8,38.45],[15.85,38.65],
  [14.75,38.6],[13.9,38.35],[13.4,37.85],[13.2,36.65],[13.25,34.8],[13.3,32.2],[14.1,31.4]
]
export const porcelainProfile:T.Vector2[]=[]
for(let i=0;i<outline.length-1;i++){
  const [r,y]=outline[i],[nextR,nextY]=outline[i+1]
  const steps=Math.max(y,nextY)>34?Math.ceil(Math.hypot(nextR-r,nextY-y)/.45):1
  for(let j=0;j<steps;j++)porcelainProfile.push(new T.Vector2(T.MathUtils.lerp(r,nextR,j/steps),T.MathUtils.lerp(y,nextY,j/steps)))
}
const [endRadius,endHeight]=outline[outline.length-1]
porcelainProfile.push(new T.Vector2(endRadius,endHeight))

// An oblique fracture crosses the thickness of the main lip. The small
// strike at the other side only takes a flake from the outside edge.
const mainBreak=[0,.33,1.43,1.83,2.32,3.08,2.74,2.48,1.26,.68,0]
const flake=[0,.14,.88,1.32,.80,.19,0]
function brokenEdge(u:number,r:number,center:number,span:number,depths:number[],slope:number){
  const phase=T.MathUtils.euclideanModulo(u-center+.5,1)-.5
  const offset=(17.1-r)*.0018
  const t=(phase+offset)/span*.5+.5
  if(t<=0||t>=1)return 40
  const index=t*(depths.length-1),i=Math.floor(index)
  const depth=T.MathUtils.lerp(depths[i],depths[i+1],index-i)
  const step=Math.max(0, (16.2-r)*.17+phase*7)
  return 38.93-depth+Math.max(0,17.65-r)*slope+step
}
export function lipCutHeight(u:number,r:number){
  return Math.min(brokenEdge(u,r,-.051,.044,mainBreak,.36),brokenEdge(u,r,.076,.018,flake,.64))
}

type BreakSection={outer:number;inner:number;outerR:number;innerR:number}
export function lipSection(u:number):BreakSection|null{
  let outer=-1,outerR=0
  for(let j=1;j<porcelainProfile.length;j++){
    const a=porcelainProfile[j-1],b=porcelainProfile[j]
    if(Math.max(a.y,b.y)<34)continue
    const da=a.y-lipCutHeight(u,a.x),db=b.y-lipCutHeight(u,b.x)
    if((da>0)===(db>0))continue
    const t=da/(da-db),ring=j-1+t,r=T.MathUtils.lerp(a.x,b.x,t)
    if(db>0){outer=ring;outerR=r}
    else if(outer>=0)return {outer,outerR,inner:ring,innerR:r}
  }
  return null
}
export function faceRadius(section:BreakSection|null,ring:number,original:number){
  if(!section||ring<=section.outer||ring>=section.inner)return original
  return T.MathUtils.lerp(section.outerR,section.innerR,(ring-section.outer)/(section.inner-section.outer))
}

export function porcelainGeometry(chipField:(u:number,y:number)=>number){
  const lathe=new T.LatheGeometry(porcelainProfile,248)
  const positions=lathe.attributes.position,uv=lathe.attributes.uv
  const broken=new Float32Array(positions.count)
  const sections=Array.from({length:249},(_,i)=>lipSection(i/248))
  const point=new T.Vector3()
  for(let i=0;i<positions.count;i++){
    point.fromBufferAttribute(positions,i)
    const u=uv.getX(i),angle=u*Math.PI*2
    let r=Math.hypot(point.x,point.z),y=point.y
    const foot=(T.MathUtils.euclideanModulo(u+.503,1)-.5)*Math.PI*2*24.5
    if(Math.abs(foot)<3.6 && y<11.4)y+=(4.55+3.35*Math.sqrt(1-(foot/3.6)**2))*(1-y/11.4)
    const ring=i%porcelainProfile.length,section=sections[Math.floor(i/porcelainProfile.length)]
    const loss=y-lipCutHeight(u,r)
    // Replace the missing part of the cross-section with one continuous face
    // between the two intersections. This avoids folding old lathe rings
    // on top of one another at the edge where the vertical wall meets it.
    if(section&&ring>section.outer&&ring<section.inner){
      r=faceRadius(section,ring,r)
      y=lipCutHeight(u,r)
      const edgeFade=Math.sin(Math.PI*(ring-section.outer)/(section.inner-section.outer))
      y+=.064*edgeFade*(Math.sin(175*u+2.3*r)+.48*Math.cos(361*u-3.8*r))
    }
    const spall=1-T.MathUtils.smoothstep(chipField(u,y),.35,1.25)
    r-=spall*.84
    broken[i]=T.MathUtils.smoothstep(loss,-.04,.22)
    y-=spall*.22
    positions.setXYZ(i,Math.sin(angle)*r,y,Math.cos(angle)*r)
  }
  lathe.computeVertexNormals()
  const mesh=lathe.toNonIndexed(),pos=mesh.attributes.position,norm=mesh.attributes.normal
  const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),n=new T.Vector3()
  const indices=lathe.index!
  for(let i=0;i<pos.count;i+=3){
    a.fromBufferAttribute(pos,i);b.fromBufferAttribute(pos,i+1);c.fromBufferAttribute(pos,i+2)
    const face=b.sub(a).cross(c.sub(a)).normalize()
    if(face.lengthSq()<.5)continue
    for(let j=0;j<3;j++){
      n.fromBufferAttribute(norm,i+j).lerp(face,.82*broken[indices.getX(i+j)]).normalize()
      norm.setXYZ(i+j,n.x,n.y,n.z)
    }
  }
  lathe.dispose()
  return mesh
}
