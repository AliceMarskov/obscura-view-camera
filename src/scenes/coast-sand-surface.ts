import {Ray,Vector3,type BufferGeometry} from 'three'
import type {sandLayout} from './coast-sand-grid.ts'

// sandBuffers stitches each pair of rows from left to right. Both the left
// and right x limits of its triangles are monotone, even where a row splits
// at the ramp. This lets a vertical ray search the mesh without indexing
// its million faces into a second set of spatial cells.
export function sandSurface(geometry:BufferGeometry,tile:ReturnType<typeof sandLayout>[number]){
  const position=geometry.getAttribute('position'),indices=geometry.index!
  const rows=tile.rows.length,starts=new Uint32Array(rows),zs=Float32Array.from(tile.zs)
  for(let j=1;j<rows;j++)starts[j]=starts[j-1]+tile.rows[j-1].length+tile.rows[j].length-2
  const ray=new Ray(new Vector3(),new Vector3(0,-1,0))
  const a=new Vector3(),b=new Vector3(),c=new Vector3(),hit=new Vector3()
  function strip(row:number,x:number){
    let lo=starts[row],hi=starts[row+1]
    while(lo<hi){
      const mid=(lo+hi)>>>1,i=3*mid
      const right=Math.max(position.getX(indices.getX(i)),position.getX(indices.getX(i+1)),position.getX(indices.getX(i+2)))
      if(right<x)lo=mid+1;else hi=mid
    }
    let height=-Infinity
    for(let face=lo;face<starts[row+1];face++){
      const i=3*face
      a.fromBufferAttribute(position,indices.getX(i))
      b.fromBufferAttribute(position,indices.getX(i+1))
      c.fromBufferAttribute(position,indices.getX(i+2))
      if(Math.min(a.x,b.x,c.x)>x)break
      if(ray.intersectTriangle(a,b,c,true,hit))height=Math.max(height,hit.y)
    }
    return height
  }
  return (x:number,z:number)=>{
    if(z<zs[0]||z>zs[rows-1])return -Infinity
    let lo=0,hi=rows-2
    while(lo<hi){
      const mid=(lo+hi)>>>1
      if(zs[mid+1]<z)lo=mid+1;else hi=mid
    }
    ray.origin.set(x,2500,z)
    const height=strip(lo,x)
    return lo+2<rows&&z===zs[lo+1]?Math.max(height,strip(lo+1,x)):height
  }
}
