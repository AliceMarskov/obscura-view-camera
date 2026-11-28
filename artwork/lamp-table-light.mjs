// Run from the project root with Node 24 and Python/Pillow.
// Integrate visibility of the physical window over the real, static props.
import {spawnSync} from 'node:child_process'
import {Vector3} from 'three'
import {lampWorkshop} from '../src/scenes/lamp-workshop.ts'
import {lampTableChart as chart} from '../src/scenes/lamp-table-light.ts'
import {lampWindow as sash,windowPanes,paneLuminance} from '../src/scenes/lamp-window.ts'

const {width,height,spacing}=chart
const count=width*height
const mask=new Uint8Array(count),incident=new Float32Array(count),windowLight=new Float32Array(count),room=new Float32Array(count)
const subjects=lampWorkshop(),meshes=[]
subjects.updateMatrixWorld(true)
subjects.traverse(mesh=>{
  if(!mesh.isMesh||!(mesh.material.userData.lampSubject||mesh.material.userData.lampLightControl))return
  const geometry=mesh.geometry,attr=geometry.getAttribute('position'),vertices=[]
  for(let i=0;i<attr.count;i++)vertices.push(new Vector3().fromBufferAttribute(attr,i).applyMatrix4(mesh.matrixWorld))
  const m=mesh.material
  let transmission=0
  if(m.transmission>0){
    // Representative normal-incidence transmission of both walls. The
    // material's thickness already includes the two traversals of the glass.
    const path=m.thickness/m.attenuationDistance,reflectance=((m.ior-1)/(m.ior+1))**2
    const {r,g,b}=m.attenuationColor
    const beer=.2126*r**path+.7152*g**path+.0722*b**path
    transmission=Math.round(255*m.transmission*(1-reflectance)**2*beer)
  }
  meshes.push({vertices,indices:geometry.index?.array??Array.from(vertices.keys()),
    shadow:new Float64Array(2*vertices.length),transmission})
})
// A ray which hits the outer and inner shells of the same smoky shade passes
// through one glass object. Opaque meshes win over that transmissive silhouette.
meshes.sort((a,b)=>b.transmission-a.transmission)

function raster(x0,y0,x1,y1,x2,y2,value){
  if(y0>y1){[y0,y1]=[y1,y0];[x0,x1]=[x1,x0]}
  if(y1>y2){[y1,y2]=[y2,y1];[x1,x2]=[x2,x1]}
  if(y0>y1){[y0,y1]=[y1,y0];[x0,x1]=[x1,x0]}
  if(y2<=y0||y2<.5||y0>=height-.5)return
  const slope=(x2-x0)/(y2-y0)
  const lower=y1>y0?(x1-x0)/(y1-y0):0,upper=y2>y1?(x2-x1)/(y2-y1):0
  const bottom=Math.min(height,Math.ceil(y2-.5))
  for(let j=Math.max(0,Math.ceil(y0-.5));j<bottom;j++){
    const y=j+.5
    const a=x0+slope*(y-y0),b=y<y1?x0+lower*(y-y0):x1+upper*(y-y1)
    const lo=Math.max(0,Math.ceil(Math.min(a,b)-.5)),hi=Math.min(width,Math.ceil(Math.max(a,b)-.5))
    if(hi>lo)mask.fill(value,j*width+lo,j*width+hi)
  }
}

function cut(poly,y,above){
  const result=[]
  for(let i=0;i<poly.length;i++){
    const a=poly[(i+poly.length-1)%poly.length],b=poly[i]
    const inside=above?b.y>=y:b.y<=y,was=above?a.y>=y:a.y<=y
    if(inside!==was)result.push(a.clone().lerp(b,(y-a.y)/(b.y-a.y)))
    if(inside)result.push(b)
  }
  return result
}

function silhouette(source,directional){
  mask.fill(255)
  const maxY=directional?Infinity:source.y-.03
  const project=p=>{
    const dy=p.y-chart.y
    const s=directional?dy/source.y:dy/(source.y-p.y)
    return [(p.x-(directional?source.x:source.x-p.x)*s-chart.x)/spacing,
      (p.z-(directional?source.z:source.z-p.z)*s-chart.z)/spacing]
  }
  for(const {vertices,indices,shadow,transmission} of meshes){
    for(let i=0;i<vertices.length;i++){
      const projected=project(vertices[i])
      shadow[2*i]=projected[0];shadow[2*i+1]=projected[1]
    }
    for(let k=0;k<indices.length;k+=3){
      const a=indices[k],b=indices[k+1],c=indices[k+2]
      const low=Math.min(vertices[a].y,vertices[b].y,vertices[c].y),high=Math.max(vertices[a].y,vertices[b].y,vertices[c].y)
      if(high<=chart.y||low>=maxY)continue
      if(low>=chart.y&&high<=maxY){
        raster(shadow[2*a],shadow[2*a+1],shadow[2*b],shadow[2*b+1],shadow[2*c],shadow[2*c+1],transmission)
      }else{
        let clipped=[vertices[a],vertices[b],vertices[c]]
        if(low<chart.y)clipped=cut(clipped,chart.y,true)
        if(high>maxY)clipped=cut(clipped,maxY,false)
        const p=clipped.map(project)
        for(let j=1;j<p.length-1;j++)raster(...p[0],...p[j],...p[j+1],transmission)
      }
    }
  }
}

const [wx,wy,wz]=sash.center
// Stratified, slightly jittered positions avoid aligning grid samples with the muntins.
const strata=32,unit=n=>n-Math.floor(n)
for(let j=0;j<strata;j++)for(let i=0;i<strata;i++){
  const sample=i+j*strata+1
  const u=(i+unit(sample*.754877666))/strata-.5,t=(j+unit(sample*.569840296))/strata
  const x=u*sash.width,h=(t-.5)*sash.height
  const pane=windowPanes.find(p=>Math.abs(x-p.x)<p.width/2&&Math.abs(h-p.y)<p.height/2)
  if(!pane)continue
  const source=new Vector3(wx,wy+h,wz-x),dy=source.y-chart.y
  const sky=paneLuminance(pane)
  silhouette(source,false)
  for(let row=0;row<height;row++){
    const dz=chart.z+(row+.5)*spacing-source.z,other=dy*dy+dz*dz
    for(let x=0,p=row*width;x<width;x++,p++){
      const dx=chart.x+(x+.5)*spacing-source.x,d2=dx*dx+other
      const weight=sky*dy*Math.max(0,dx)/(d2*d2)
      incident[p]+=weight;windowLight[p]+=weight*mask[p]
    }
  }
}
console.log('Integrated window visibility')
const directions=96
for(let i=0;i<directions;i++){
  const r=Math.sqrt((i+.5)/directions),azimuth=i*Math.PI*(3-Math.sqrt(5))
  silhouette(new Vector3(r*Math.cos(azimuth),Math.sqrt(1-r*r),r*Math.sin(azimuth)),true)
  for(let p=0;p<count;p++)room[p]+=mask[p]
}
const pixels=Buffer.alloc(count*3)
for(let p=0;p<count;p++){
  pixels[3*p]=Math.round(windowLight[p]/incident[p])
  pixels[3*p+1]=Math.round(room[p]/directions)
}
const encoded=spawnSync('python',['-c',`import sys
from PIL import Image
im=Image.frombytes('RGB',(${width},${height}),sys.stdin.buffer.read())
im.save('public/scenery/lamp-table-light.webp',lossless=True,method=6)`],{input:pixels})
if(encoded.status!==0)throw Error(String(encoded.stderr))
console.log('Baked indirect visibility and window visibility to public/scenery/lamp-table-light.webp')
