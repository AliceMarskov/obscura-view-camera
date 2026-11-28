/** Export the actual shore meshes in Blender metres for the diffuse-light bake. */
import {mkdir,writeFile} from 'node:fs/promises'
import path from 'node:path'
import * as T from 'three'
import {createCoastStation} from '../../src/scenes/coast-station.ts'
import {coastSand,coastGrass,coastSun,coastApronSurvey,coastSandFinish} from '../../src/scenes/coast-land.ts'
import {coastShelter} from '../../src/scenes/coast-shelter.ts'
import {strandDebris} from '../../src/scenes/coast-strand.ts'
import {cedarPatina,oxideFinish,patinaSpan} from '../../src/scenes/coast-timber-finish.ts'
import {coastDaylight} from '../../src/scenes/coast-sky.ts'
import {marramSurvey} from '../../src/scenes/coast-marram-light.ts'
import {loftChart,upperWindows,westWindow} from '../../src/scenes/coast-window.ts'

const dir=path.resolve(process.argv[2])
await mkdir(dir,{recursive:true})
const pieces=[],bytes=[]
const origin=new T.Vector3()
function sandGain(mesh){
  const {data,width,height}=mesh.material.aoMap.image
  const channels=data.length/(width*height)
  const uv=mesh.geometry.getAttribute('uv1'),tint=mesh.geometry.getAttribute('color')
  const gain=new Float32Array(3*uv.count),base=mesh.material.color.toArray(),finish=coastSandFinish
  for(let i=0;i<uv.count;i++){
    const u=T.MathUtils.clamp(uv.getX(i)*width-.5,0,width-1),v=T.MathUtils.clamp(uv.getY(i)*height-.5,0,height-1)
    const x=Math.floor(u),z=Math.floor(v),right=Math.min(x+1,width-1),top=Math.min(z+1,height-1)
    const row=j=>T.MathUtils.lerp(data[(j*width+x)*channels],data[(j*width+right)*channels],u-x)
    const packing=T.MathUtils.lerp(row(z),row(top),v-z)/255
    const loose=T.MathUtils.smoothstep(packing,finish.low,finish.high),density=packing**finish.exponent
    for(let c=0;c<3;c++)gain[3*i+c]=base[c]*tint.array[3*i+c]*density*T.MathUtils.lerp(finish.packed[c],finish.loose[c],loose)
  }
  return Buffer.from(gain.buffer)
}
function save(mesh,kind){
  const geo=mesh.geometry,attr=geo.getAttribute('position')
  const p=new Float32Array(attr.count*3)
  for(let i=0;i<attr.count;i++){
    origin.fromBufferAttribute(attr,i).applyMatrix4(mesh.matrixWorld)
    p.set([origin.x/1000,-origin.z/1000,origin.y/1000],i*3)
  }
  const ind=geo.index?Uint32Array.from(geo.index.array):Uint32Array.from({length:attr.count},(_,i)=>i)
  const section=geo.getAttribute('shakeSection')
  const door=geo.getAttribute('oxideDose')
  const timber=geo.getAttribute('lookoutAge')??geo.getAttribute('deckAge')
  const leafColours=kind.startsWith('grass')&&kind!=='grass-cutout'
  pieces.push({kind,vertices:attr.count,indices:ind.length,...(kind==='sand'?{sandGain:true}:{}),
    ...(leafColours?{leafColours:true}:{}),...(door?{oxideDose:true}:{}),
    ...(section?{cedarWear:true,patinaUV:true}:{}),...(timber?{weatheredTimber:true}:{})})
  bytes.push(Buffer.from(p.buffer),Buffer.from(ind.buffer))
  if(kind==='loft')bytes.push(Buffer.from(geo.getAttribute('loftUV').array.buffer))
  if(kind==='masonry')bytes.push(Buffer.from(geo.getAttribute('color').array.buffer))
  if(kind==='grass-cutout')bytes.push(Buffer.from(Float32Array.from(geo.getAttribute('uv').array).buffer))
  if(kind==='sand')bytes.push(sandGain(mesh))
  if(leafColours)bytes.push(Buffer.from(geo.getAttribute('color').array.buffer))
  if(door)bytes.push(Buffer.from(door.array.buffer))
  if(section){
    const runoff=geo.getAttribute('shakeDrain'),weather=geo.getAttribute('shakeWeather')
    const wear=new Float32Array(4*attr.count)
    for(let i=0;i<attr.count;i++){
      const pattern=section.getY(i)-1
      const u=T.MathUtils.clamp(.5+.5*runoff.getX(i)/runoff.getZ(i),.002,.998)
      const v=T.MathUtils.clamp(runoff.getY(i)/runoff.getW(i),.002,.998)
      const damp=.68*(1-T.MathUtils.smoothstep(weather.getW(i),28,420))
      wear.set([((Math.max(0,pattern)%2)+u)/2,(Math.floor(Math.max(0,pattern)/2)+v)/2,
        damp,pattern<0?0:section.getX(i)===0?1:.72],4*i)
    }
    bytes.push(Buffer.from(wear.buffer))
    bytes.push(Buffer.from(geo.getAttribute('shakePatina').array.buffer))
  }
  if(timber){
    const finish=new Float32Array(attr.count*5),colour=geo.getAttribute('color'),wheel=geo.getAttribute('wheelPolish')
    for(let i=0;i<attr.count;i++){
      const x=attr.getX(i),y=attr.getY(i),z=attr.getZ(i)
      if(kind==='lookout'){
        const joint=(1-T.MathUtils.smoothstep(timber.getX(i),4,115))*.79
        const base=T.MathUtils.smoothstep(y,7310,7420)*(1-T.MathUtils.smoothstep(y,7445,7615))
        finish.set([(x+.79*z)/patinaSpan+.37,y/patinaSpan+.09,.72*joint+.54*base,timber.getZ(i)*.94,.94],5*i)
      }else{
        const gain=(colour.getX(i)+colour.getY(i)+colour.getZ(i))/3
        finish.set([(.91*x+5700)/patinaSpan,(.91*z+3110)/patinaSpan,.69*timber.getX(i),
          (.855+.21*timber.getY(i))*(1-.62*wheel.getX(i)),gain],5*i)
      }
    }
    bytes.push(Buffer.from(finish.buffer))
  }
}
const grouped=createCoastStation()
grouped.updateMatrixWorld(true)
// Locate each survey in its fitted pane, including its slight setting angle.
function windowSurvey(name,setting){
  const probes=[],glazing=grouped.children.find(o=>o.material?.name===name)
  const {position,uv,windowCell}=glazing.geometry.attributes
  for(let row=0;row<setting.rows;row++)for(let col=0;col<setting.cols;col++){
    const corners={}
    for(let i=0;i<position.count;i++)if(windowCell.getX(i)===col&&windowCell.getY(i)===row)
      corners[[uv.getX(i),uv.getY(i)]]=new T.Vector3().fromBufferAttribute(position,i)
    if(!corners[[0,0]])continue
    const origin=corners[[0,0]]
    const normal=corners[[1,0]].clone().sub(origin).cross(corners[[0,1]].clone().sub(origin)).normalize()
    for(let j=0;j<setting.samplesV;j++)for(let i=0;i<setting.samplesU;i++){
      const inset=t=>setting.margin+(1-2*setting.margin)*t
      const u=inset(i/(setting.samplesU-1)),v=inset(j/(setting.samplesV-1))
      const p=origin.clone().lerp(corners[[1,0]],u).lerp(corners[[0,1]].clone().lerp(corners[[1,1]],u),v)
      probes.push({x:col*setting.samplesU+i,y:row*setting.samplesV+j,eye:[p.x*.001,-p.z*.001,p.y*.001],
        ...(setting.fullSphere?{normal:[-normal.x,-normal.z,normal.y]}:{})})
    }
  }
  return {...setting,probes}
}
grouped.traverse(o=>{
  if(!o.isMesh||o.material.transparent)return
  const m=o.material
  save(o,m.userData.coastBake??(o.name==='coast.cedar-shakes'?'cedar':m.map?
    (m.userData.tile?'trim':m.bumpMap&&m.bumpMap!==m.map?'oxide':'wood'):m.metalness>.3?'iron':'wood'))
})
const shelter=coastShelter()
shelter.updateMatrixWorld(true)
shelter.traverse(o=>{if(o.isMesh)save(o,'wood')})
const terrain=coastSand()
for(const tile of terrain.children)save(tile,'sand')
save(strandDebris(terrain),'strand')
for(const patch of coastGrass().children)save(patch,patch.material.userData.coastBake??(patch.material.map?'grass-cutout':'grass'))
await writeFile(path.join(dir,'mesh.bin'),Buffer.concat(bytes))
await writeFile(path.join(dir,'meshes.json'),JSON.stringify(pieces))
// World-space receiver positions in mm. The paired exposures must resolve the
// crest's penumbra as well as the open approach to the two slipways.
const daylightChecks={
  open:[[-400,6700],[-2800,7900],[-5600,11650]],
  shaded:[[-3100,13250],[-5900,17700]],
  edge:[[-3400,14500],[-3270,14500],[-3150,14500]],
  // The first pair straddles dune shadows and the second crosses boot prints.
  // The last two sample the partly sunlit ridges halfway to the ramp.
  mixed:[[-5680,17320],[-3450,13325],[-7000,17000],[-4700,12600],[-650,10850],[-1550,12320]]
}
await writeFile(path.join(dir,'survey.json'),JSON.stringify({apron:{...coastApronSurvey,daylightChecks},sun:[coastSun.x,-coastSun.z,coastSun.y],daylight:coastDaylight,cedarPatina,oxideFinish,marram:marramSurvey,loftChart,
  window:windowSurvey('Coast · west window glass',westWindow),upper:windowSurvey('Coast · upper sash glass',upperWindows)}))
console.log('Exported meshes',pieces.length,'triangles',pieces.reduce((s,p)=>s+p.indices/3,0))
