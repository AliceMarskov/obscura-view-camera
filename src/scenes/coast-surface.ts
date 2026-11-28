import * as T from 'three'

/** Vertical ray against the original triangles, in mesh-local millimetres.
 * Each cell lists all upward faces overlapping its footprint, including
 * triangles spanning a cell boundary. Overhangs keep their highest hit. */
export function indexUpperSurface(geometry:T.BufferGeometry,box:T.Box3,cellSize:number,originY:number){
  const cols=Math.max(1,Math.ceil((box.max.x-box.min.x)/cellSize))
  const rows=Math.max(1,Math.ceil((box.max.z-box.min.z)/cellSize))
  const cells=Array.from({length:cols*rows},()=>[] as number[])
  const col=(x:number)=>T.MathUtils.clamp(Math.floor((x-box.min.x)/cellSize),0,cols-1)
  const row=(z:number)=>T.MathUtils.clamp(Math.floor((z-box.min.z)/cellSize),0,rows-1)
  const positions=geometry.getAttribute('position'),indices=geometry.index!
  const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),hit=new T.Vector3()
  function triangle(i:number){
    a.fromBufferAttribute(positions,indices.getX(i))
    b.fromBufferAttribute(positions,indices.getX(i+1))
    c.fromBufferAttribute(positions,indices.getX(i+2))
  }
  for(let i=0;i<indices.count;i+=3){
    triangle(i)
    if((b.z-a.z)*(c.x-a.x)<=(b.x-a.x)*(c.z-a.z))continue
    const left=col(Math.min(a.x,b.x,c.x)),right=col(Math.max(a.x,b.x,c.x))
    const first=row(Math.min(a.z,b.z,c.z)),last=row(Math.max(a.z,b.z,c.z))
    for(let j=first;j<=last;j++)for(let k=left;k<=right;k++)cells[j*cols+k].push(i)
  }
  const ray=new T.Ray(new T.Vector3(),new T.Vector3(0,-1,0))
  return (x:number,z:number,normal?:T.Vector3)=>{
    ray.origin.set(x,originY,z)
    let height=-Infinity
    for(const i of cells[row(z)*cols+col(x)]){
      triangle(i)
      if(ray.intersectTriangle(a,b,c,true,hit)&&hit.y>height){
        height=hit.y
        if(normal)T.Triangle.getNormal(a,b,c,normal)
      }
    }
    return height
  }
}
