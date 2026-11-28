import * as T from 'three'
import {sandLayout} from './coast-sand-grid.ts'
import {sandSurface} from './coast-sand-surface.ts'

/** Shell chips and wrack caught on the sand. Use the triangles actually
 * drawn by the beach so millimetre-sized objects sit against its surface. */
export function strandDebris(land:T.Group){
  const sand=land.getObjectByName('Coast · sand dunes')!
  const tiles=sand.children.filter((o):o is T.Mesh=>o instanceof T.Mesh)
  const layout=sandLayout()
  const surfaces=tiles.map((tile,i)=>{
    if(!tile.geometry.boundingBox)tile.geometry.computeBoundingBox()
    return {box:tile.geometry.boundingBox!,height:sandSurface(tile.geometry,layout[i])}
  })
  let seed=7531
  const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
  const points:number[]=[],colors:number[]=[],indices:number[]=[]
  const tint=new T.Color()
  function append(x:number,y:number,z:number,brightness:number){
    points.push(x,y,z);colors.push(tint.r*brightness,tint.g*brightness,tint.b*brightness)
  }
  function elevation(x:number,z:number){
    const surface=surfaces.find(({box})=>x>=box.min.x&&x<box.max.x&&z>=box.min.z&&z<box.max.z)
    if(!surface)return
    const height=surface.height(x,z)
    return Number.isFinite(height)?height:undefined
  }
  const palette=[0xbcb4a3,0xc1b9a6,0x907e68,0x6b665e,0xa5a09a,0x625b52]
  for(let cluster=0;cluster<185;cluster++){
    const cx=-13300+19100*random(),cz=650+20200*random()
    const count=1+Math.floor(8*random()**2),spread=55+450*random()
    for(let k=0;k<count;k++){
      const x=cx+spread*(random()-.5),z=cz+spread*(random()-.5),y=elevation(x,z)
      if(y===undefined)continue
      const angle=6.283*random(),c=Math.cos(angle),s=Math.sin(angle)
      const size=5+19*random()**2,elongation=.38+random()*.57
      const start=points.length/3,edges=5+Math.floor(random()*3)
      tint.setHex(palette[Math.floor(random()*palette.length)])
      append(x+size*.18*c,y+size*(.1+.24*random()),z+size*.18*s,.91)
      for(let j=0;j<edges;j++){
        const a=6.283*(j+.27*random())/edges,r=size*(.7+.36*random())
        const dx=Math.cos(a)*r,dz=Math.sin(a)*r*elongation
        append(x+c*dx-s*dz,y+1+.09*size*Math.cos(2*a),z+s*dx+c*dz,.69+.3*random())
        indices.push(start,start+1+(j+1)%edges,start+1+j)
      }
      if(k===0&&random()<.29){
        const first=points.length/3,length=32+91*random(),bend=(random()-.45)*22
        tint.setHex(0x615545)
        for(let j=0;j<=4;j++){
          const t=j/4,l=length*t,side=bend*Math.sin(Math.PI*t)
          for(const w of [1,-1])append(x+c*l-s*(side+w*1.8),y+3+2*Math.sin(Math.PI*t),z+s*l+c*(side+w*1.8),.9)
          if(j){const b=first+j*2;indices.push(b-2,b,b-1,b-1,b,b+1)}
        }
      }
    }
  }
  const geometry=new T.BufferGeometry().setIndex(indices)
  geometry.setAttribute('position',new T.Float32BufferAttribute(points,3))
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geometry.computeVertexNormals()
  const pieces=new T.Mesh(geometry,new T.MeshStandardMaterial({vertexColors:true,roughness:.87,side:T.DoubleSide}))
  pieces.name='Sand · shell chips and wrack'
  pieces.castShadow=true;pieces.receiveShadow=true
  return pieces
}
