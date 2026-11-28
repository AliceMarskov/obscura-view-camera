import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {DoubleSide,Quaternion,Raycaster,Vector3} from 'three'
import {lampWorkshop} from '../src/scenes/lamp-workshop.ts'
import {lampWindow,windowPanes,paneLuminance} from '../src/scenes/lamp-window.ts'
import {lampTableChart as chart} from '../src/scenes/lamp-table-light.ts'

// The production bake rasterises projected silhouettes into a chart. This
// independent check traces geometric rays at the centre of individual texels.
const points=[[-350,-510],[66,-604],[94,-644],[134,-648],[162,-617],[200,-640],
  [276,-746],[245,-907],[485,-890]]
const texels=points.map(([x,z])=>[Math.floor((x-chart.x)/chart.spacing),Math.floor((z-chart.z)/chart.spacing)])
const rgb=JSON.parse(execFileSync('python',['-c',`import json,sys
from PIL import Image
im=Image.open('public/scenery/lamp-table-light.webp')
print(json.dumps([im.getpixel(tuple(p)) for p in json.loads(sys.argv[1])]))`,JSON.stringify(texels)],{encoding:'utf8'}))
const scene=lampWorkshop(),opaque=[],glass=[]
scene.updateMatrixWorld(true)
scene.traverse(mesh=>{
  if(!mesh.isMesh||!(mesh.material.userData.lampSubject||mesh.material.userData.lampLightControl))return
  const mat=mesh.material
  mat.side=DoubleSide
  mesh.geometry.computeBoundingBox()
  if(mat.transmission>0){
    const {r,g,b}=mat.attenuationColor,power=mat.thickness/mat.attenuationDistance
    const rgbTrans=.2126*r**power+.7152*g**power+.0722*b**power
    const fresnel=((mat.ior-1)/(mat.ior+1))**2
    glass.push({mesh,through:mat.transmission*rgbTrans*(1-fresnel)**2})
  }else opaque.push(mesh)
})
const caster=new Raycaster(),hits=[]
function through(origin,source){
  const travel=source.clone().sub(origin)
  caster.near=.004;caster.far=travel.length()
  caster.set(origin,travel.normalize())
  for(const mesh of opaque){
    hits.length=0;mesh.raycast(caster,hits)
    if(hits.length)return 0
  }
  let transmission=1
  for(const {mesh,through} of glass){
    hits.length=0;mesh.raycast(caster,hits)
    if(hits.length)transmission=Math.min(transmission,through)
  }
  return transmission
}
function radicalInverse(value){
  let f=.5,result=0
  while(value){result+=f*(value&1);value>>=1;f*=.5}
  return result
}
const samples=196,center=new Vector3(...lampWindow.center),normal=new Vector3(...lampWindow.normal)
const frame=new Quaternion().setFromUnitVectors(new Vector3(0,0,1),normal)
const sources=[]
for(const pane of windowPanes)for(let i=0;i<samples;i++){
  const u=(i+.5)/samples-.5,v=(radicalInverse(i)+.367)%1-.5
  const y=pane.y+v*pane.height
  sources.push({pos:new Vector3(pane.x+u*pane.width,y,0).applyQuaternion(frame).add(center),
    energy:paneLuminance(pane)*pane.width*pane.height})
}
let largest=0
for(const [i,[u,v]] of texels.entries()){
  const receiver=new Vector3(chart.x+(u+.5)*chart.spacing,chart.y,chart.z+(v+.5)*chart.spacing)
  let full=0,seen=0
  for(const {pos,energy} of sources){
    const d=receiver.clone().sub(pos),weight=energy*Math.max(0,-d.y)*Math.max(0,d.dot(normal))/d.lengthSq()**2
    full+=weight;seen+=weight*through(receiver,pos)
  }
  const reference=seen/full,baked=rgb[i][0]/255,error=Math.abs(reference-baked)
  largest=Math.max(largest,error)
  console.log('Point',points[i].join(','),'ray',reference.toFixed(3),'map',baked.toFixed(3))
  assert.ok(error<.055,'Direct window visibility differs from independent surface rays')
}
console.log('PASS tabletop window visibility; largest absolute difference',largest.toFixed(4))
