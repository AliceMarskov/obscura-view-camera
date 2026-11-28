import {mkdir,writeFile} from 'node:fs/promises'
import path from 'node:path'
import {BackSide,Matrix3,SRGBColorSpace,Vector3} from 'three'
import {lampWorkshop} from '../../src/scenes/lamp-workshop.ts'
import {lampReturnReceivers,lampReturnRange} from '../../src/scenes/lamp-return.ts'
import {lampWindow,windowPanes} from '../../src/scenes/lamp-window.ts'

const dir=path.resolve(process.argv[2]),set=lampWorkshop()
await mkdir(dir,{recursive:true})
set.updateMatrixWorld(true)
const surfaces=[],blocks=[]
const toLinear=c=>c<=.04045?c/12.92:((c+.055)/1.055)**2.4
function meanMap(map,colour){
  if(!map?.image?.data)return [1,1,1]
  const {width,height,data}=map.image,step=Math.max(1,Math.floor(width*height/48000))
  let count=0
  const sum=[0,0,0]
  for(let i=0;i<width*height;i+=step){
    for(let c=0;c<3;c++){
      const v=data[4*i+c]/255
      sum[c]+=colour&&map.colorSpace===SRGBColorSpace?toLinear(v):v
    }
    count++
  }
  return sum.map(v=>v/count)
}
for(const mesh of lampReturnReceivers(set)){
  const g=mesh.geometry,m=mesh.material,pos=g.attributes.position,norm=g.attributes.normal
  const p=new Float32Array(3*pos.count),n=new Float32Array(p.length),v=new Vector3()
  const t=new Matrix3().getNormalMatrix(mesh.matrixWorld)
  for(let i=0;i<pos.count;i++){
    v.fromBufferAttribute(pos,i).applyMatrix4(mesh.matrixWorld)
    p.set([v.x/1000,-v.z/1000,v.y/1000],3*i)
    v.fromBufferAttribute(norm,i).applyNormalMatrix(t)
    if(m.side===BackSide)v.negate()
    n.set([v.x,-v.z,v.y],3*i)
  }
  const indices=g.index?Uint32Array.from(g.index.array):Uint32Array.from({length:pos.count},(_,i)=>i)
  if(m.side===BackSide)for(let i=0;i<indices.length;i+=3)[indices[i+1],indices[i+2]]=[indices[i+2],indices[i+1]]
  blocks.push(Buffer.from(p.buffer),Buffer.from(n.buffer),Buffer.from(indices.buffer))
  const map=meanMap(m.map,true),colour=m.color.toArray().map((c,i)=>c*map[i])
  let roughness=m.roughness*meanMap(m.roughnessMap,false)[1],metalness=m.metalness*meanMap(m.metalnessMap,false)[2]
  const finish=g.getAttribute('knurlFinish')
  if(m.name==='lamp.linen-snags'){
    const dye=g.getAttribute('color'),mean=[0,0,0]
    for(let i=0;i<dye.count;i++)for(let c=0;c<3;c++)mean[c]+=dye.getComponent(i,c)
    for(let c=0;c<3;c++)colour[c]*=mean[c]/dye.count
  }
  if(finish){
    const tint=g.getAttribute('color'),meanTint=[0,0,0]
    let microRoughness=0,metal=0
    for(let i=0;i<finish.count;i++){
      const rub=finish.getX(i),deposit=finish.getY(i)
      for(let c=0;c<3;c++)meanTint[c]+=tint.getComponent(i,c)
      microRoughness+=(1-rub)*Math.min(.9,roughness+.085+.20*deposit)+rub*.235
      metal+=(1-rub)*metalness*(1-.48*deposit)+rub*.96
    }
    roughness=microRoughness/finish.count;metalness=metal/finish.count
    for(let c=0;c<3;c++)colour[c]*=meanTint[c]/finish.count
  }
  const file=m.map?.name==='walnut.color'?'pbr-walnut-color.webp':
    m.map?.name==='lamp-linen-cloth.webp'?m.map.name:m.map&&!m.map.image?.data?'lamp-workcloth.webp':null
  surfaces.push({name:mesh.name||m.name||'surface',count:pos.count,indices:indices.length,colour,file,
    roughness,metalness,
    transmission:m.transmission??0,attenuation:m.attenuationColor?.toArray(),ior:m.ior??1.5})
}
await writeFile(path.join(dir,'geometry.bin'),Buffer.concat(blocks))
await writeFile(path.join(dir,'set.json'),JSON.stringify({surfaces,lampWindow,windowPanes,range:lampReturnRange}))
console.log(surfaces.length,'receivers,',surfaces.reduce((n,s)=>n+s.indices/3,0),'triangles')
