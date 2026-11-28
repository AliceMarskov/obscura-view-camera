// Sample the same window from the photographed surfaces themselves. Static
// geometry lets the ground glass reuse the result for every ray in the pupil.
import {writeFile} from 'node:fs/promises'
import {gzipSync} from 'node:zlib'
import {BackSide,Vector3} from 'three'
import {lampWorkshop} from '../src/scenes/lamp-workshop.ts'
import {lampWindow,windowPanes} from '../src/scenes/lamp-window.ts'
import {lampOccluders} from './lamp-occluders.mjs'

const set=lampWorkshop()
const blockers=lampOccluders(set,o=>!o.material.isMeshBasicMaterial)
const meshes=set.children.filter(o=>o.isMesh&&(o.material.userData.lampSubject||o.material.userData.lampPaneReceiver))
const count=meshes.reduce((sum,m)=>sum+2*m.geometry.getAttribute('position').count+1,1)
const pixels=Buffer.alloc(3*count)
pixels.set([76,80,2])
const [wx,wy,wz]=lampWindow.center
const directions=[]
const unit=n=>n-Math.floor(n)
for(const [i,pane] of windowPanes.entries()){
  for(let row=0;row<4;row++)for(let col=0;col<4;col++){
    const idx=16*i+row*4+col+1
    const x=pane.x+((col+unit(idx*.754877666))/4-.5)*pane.width
    const h=pane.y+((row+unit(idx*.569840296))/4-.5)*pane.height
    directions.push({pane:i,x:wx,y:wy+h,z:wz-x})
  }
}
const normal=new Vector3(),position=new Vector3()
function lightAt(p,n){
  const offset=.045
  const x=p.x+offset*n.x,y=p.y+offset*n.y,z=p.z+offset*n.z
  const received=new Float64Array(6),unoccluded=new Float64Array(6)
  for(const s of directions){
    const dx=s.x-x,dy=s.y-y,dz=s.z-z,rx=n.x*dx+n.y*dy+n.z*dz
    if(rx<=0)continue
    const length2=dx*dx+dy*dy+dz*dz,dist=Math.sqrt(length2)
    const w=rx*(-dx)/(length2*length2)
    unoccluded[s.pane]+=w
    received[s.pane]+=w*blockers.visibility(x,y,z,dx/dist,dy/dist,dz/dist,dist)
  }
  return received.map((value,i)=>Math.round(255*(unoccluded[i]?value/unoccluded[i]:1)))
}
let offset=3
for(const [index,mesh] of meshes.entries()){
  const pos=mesh.geometry.getAttribute('position'),norm=mesh.geometry.getAttribute('normal')
  pixels.writeUIntLE(pos.count,offset,3);offset+=3
  const memo=new Map()
  for(let i=0;i<pos.count;i++){
    position.fromBufferAttribute(pos,i);normal.fromBufferAttribute(norm,i).normalize()
    if(mesh.material.side===BackSide)normal.negate()
    // Adjacent corners at a crease may share a position but have different normals.
    const key=[position.x,position.y,position.z,normal.x,normal.y,normal.z].map(a=>Math.round(a*1000)).join(',')
    let light=memo.get(key)
    if(!light){light=lightAt(position,normal);memo.set(key,light)}
    pixels.set(light,offset);offset+=6
  }
  console.log('Material',index+1,'of',meshes.length,'·',memo.size,'surface samples')
}
if(offset!==pixels.length)throw new Error('Incorrect vertex visibility count')
await writeFile('public/scenery/lamp-pane-visibility.bin',gzipSync(pixels,{level:9}))
