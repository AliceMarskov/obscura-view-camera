import * as T from 'three'
import {marramFibreTangents} from './coast-marram-light.ts'

type GrassMesh={position:number[];color:number[];indices:number[];dry:boolean}
type Stand=[x:number,z:number,radiusX:number,radiusZ:number,crowns:number,leafLength:number,liveFraction:number,driftHeight?:number]

// Rooted colonies on the landward toe of the dune, in station millimetres.
// Old stands hold the bank; smaller runners reach out into the open sand.
const stands:Stand[]=[
  [-7420,13600,590,310,12,410,.46],[-6240,14040,410,175,7,355,.66],
  [-6870,15020,460,245,9,365,.48],[-6260,14740,320,165,5,320,.72],
  [-5540,14640,230,120,4,245,.58,66],[-5840,15290,140,100,2,198,.82],
  [-6790,15910,330,180,7,350,.42],[-6370,16100,210,115,5,320,.76,88],
  [-5820,15770,150,105,3,250,.66],[-6630,16580,205,100,4,296,.52],
  [-6060,16360,150,90,3,263,.47,92],[-6470,16990,95,65,2,208,.63],
  [-6150,17030,72,49,2,189,.78,45],[-5770,16080,62,48,1,173,.71,33],
  [-10010,16090,560,320,9,410,.47],[-8940,16480,390,240,6,349,.71],
  [-8150,15630,320,194,5,336,.52],[-9950,17310,380,200,6,360,.54],
  [-9020,17020,270,140,4,310,.68,85],[-8010,16900,250,150,5,317,.75],
  [-7230,17480,250,120,4,264,.52],[-9790,18280,270,190,5,358,.45],
  [-9280,18510,215,124,4,301,.73,75],[-8600,18260,174,120,3,264,.54],
  [-9630,18900,116,75,2,229,.65],[-8890,18830,95,60,2,201,.72],
  [-8020,18300,115,65,2,193,.61],[-5500,12480,440,245,8,344,.49],
  [-5020,11170,310,173,5,302,.70],
  // Upwind shoulders of three established colonies. Leave open blowouts
  // between the fans and smaller runners at the margins of the cart lane.
  [-4830,6930,505,254,11,442,.61],[-5370,7140,230,146,5,337,.76],
  [-5610,9770,625,248,13,432,.46],[-6170,10020,287,141,5,350,.72],
  [-6970,12740,530,278,11,435,.55],[-7480,12520,222,146,4,342,.62],
  [-7870,15180,407,207,8,405,.44],[-8460,16950,320,160,6,330,.69],
  [-9010,17870,243,125,4,312,.52],
]

// Taller dry fans on the exposed shoulder seen against the dark west wall.
// The lower crowns on either side leave gaps of sky and pale sand between them.
const crestFans:Stand[]=[
  [-4820,3890,478,206,12,510,.34],[-4330,3690,239,144,5,375,.53],
  [-4500,2530,406,211,10,459,.39],[-3620,1690,278,138,6,369,.56],
  [-4870,5940,335,154,8,459,.41]
]

// These are established crowns, also used when placing the individual leaves.
export const sandCatchingStands=stands.flatMap(([x,z,rx,rz,,,,height])=>
  height?[{x,z,rx,rz,height}]:[])

export function edgeMaterials(grass:T.MeshPhysicalMaterial){
  const greenMaterial=grass.clone(),strawMaterial=grass.clone()
  greenMaterial.name='Marram · living folded leaves';greenMaterial.roughness=.36;greenMaterial.userData.coastBake='grass-live'
  strawMaterial.name='Marram · weathered straw';strawMaterial.roughness=.57;strawMaterial.anisotropy=.64;strawMaterial.userData.coastBake='grass-dry'
  greenMaterial.onBeforeCompile=strawMaterial.onBeforeCompile=grass.onBeforeCompile
  return {greenMaterial,strawMaterial}
}
export function duneEdgeGrass(ground:(x:number,z:number)=>number,random:()=>number,grass:T.MeshPhysicalMaterial,edge=edgeMaterials(grass)){
  const buffers=new Map<string,GrassMesh>(),tau=2*Math.PI
  const {greenMaterial,strawMaterial}=edge
  const base=new T.Color(),tip=new T.Color(),colour=new T.Color()
  function ribbon(buf:GrassMesh,x:number,z:number,angle:number,length:number,live:boolean,old:boolean,exposed:boolean){
    const first=buf.position.length/3,root=ground(x,z)-16,dx=Math.cos(angle),dz=Math.sin(angle)
    const arc=length*(live?.52+.48*random():.42+.40*random())*(old?.49:1)
    const reach=length*(live?.54+.52*random():.68+.48*random()),curl=reach*(random()-.5)*.65
    const endGround=ground(x+reach*dx-curl*dz,z+reach*dz+curl*dx)
    const end=old?endGround-root+3+random()*22:length*(live?.10+.37*random():.035+.32*random())
    const halfWidth=(live?1.57+1.68*random():1.16+1.60*random())*Math.min(1.2,.58+length/660)
    const fold=live?.47+.28*random():.10+.24*random(),roll=(random()-.5)*1.8,twist=(random()-.46)*1.52
    const hue=random(),light=.76+.46*random()
    base.setHex(live?0x475831:0x847449).multiplyScalar(light)
    const bleached=exposed&&!live&&!old
    tip.setHex(live?(hue>.57?0xc2bc6c:0x9aaa5d):
      old?0xb9a47b:bleached?(hue>.5?0xf1d993:0xe8cd82):hue>.58?0xe9cf8b:0xd7b976).multiplyScalar(light)
    const steps=7
    for(let j=0;j<=steps;j++){
      const t=j/steps,s=1-t,forward=reach*(.37*t+.63*t*t),side=curl*t*t
      const px=x+dx*forward-dz*side,pz=z+dz*forward+dx*side
      const py=root+3*t*s*(.88*s+t)*arc+t*t*t*end
      const a=reach*(.37+1.26*t),b=2*curl*t
      let tx=a*dx-b*dz,tz=a*dz+b*dx,ty=3*arc*(.88-1.52*t-.36*t*t)+3*t*t*end
      const n=Math.hypot(tx,ty,tz);tx/=n;ty/=n;tz/=n
      const flat=Math.hypot(tx,tz),bx=-tz/flat,bz=tx/flat
      const nx=-ty*bz,ny=flat,nz=ty*bx
      const c=Math.cos(roll+t*twist),sn=Math.sin(roll+t*twist)
      const wx=bx*c+nx*sn,wy=ny*sn,wz=bz*c+nz*sn
      const w=halfWidth*Math.max(.012,1-t**1.68),rib=fold*w
      // Pigment changes along the leaf. Other leaves, including neighbours
      // above a fallen tip, control its illumination in the canopy survey.
      colour.copy(base).lerp(tip,.08+.89*T.MathUtils.smoothstep(t,.10,bleached?.57:.83))
      buf.position.push(px-wx*w,py-wy*w,pz-wz*w,
        px+(nx*c-bx*sn)*rib,py+ny*c*rib,pz+(nz*c-bz*sn)*rib,
        px+wx*w,py+wy*w,pz+wz*w)
      for(const reflectance of [.91,1.05,.96]){
        buf.color.push(colour.r*reflectance,colour.g*reflectance,colour.b*reflectance)
      }
      if(j){
        const a=first+3*j
        buf.indices.push(a-3,a,a-2,a-2,a,a+1,a-2,a+1,a-1,a-1,a+1,a+2)
      }
    }
  }
  function grow([cx,cz,rx,rz,count,length,vigour]:Stand,exposed:boolean){
    const heading=tau*random()
    for(let i=0;i<count;i++){
      const a=i*2.39996+heading+(random()-.5)*.55,r=i?Math.sqrt(i/count)*(.81+.26*random()):0
      const x=cx+rx*r*Math.cos(a),z=cz+rz*r*Math.sin(a),key=Math.floor(x/4800)+'/'+Math.floor(z/4800)
      const leaves=[false,true].map(dry=>{
        const id=key+(dry?'s':'g')
        if(!buffers.has(id))buffers.set(id,{position:[],color:[],indices:[],dry})
        return buffers.get(id)!
      })
      const mature=1.09-.31*r,shoots=5+Math.floor(random()*5),fan=tau*random()
      for(let node=0;node<shoots;node++){
        const azimuth=fan+tau*node/shoots+(random()-.5)*.50,rootSpread=(11+36*random())*mature
        const sx=x+rootSpread*Math.cos(azimuth),sz=z+rootSpread*Math.sin(azimuth),number=6+Math.floor(random()*9)
        for(let j=0;j<number;j++){
          const live=random()<vigour+.12*(.5-r),old=!live&&random()<.45
          const bearing=azimuth+(random()-.5)*1.85
          const bladeAngle=Math.atan2(Math.sin(bearing)+(exposed?.28:.12),Math.cos(bearing)+(exposed?.69:.27))
          ribbon(leaves[live?0:1],sx+(random()-.5)*15,sz+(random()-.5)*15,bladeAngle,
            length*mature*(.49+.73*random()),live,old,exposed)
        }
      }
    }
  }
  for(const stand of stands)grow(stand,false)
  for(const stand of crestFans)grow(stand,true)
  return Array.from(buffers.values(),data=>{
    const geo=new T.BufferGeometry().setIndex(data.indices)
    geo.setAttribute('position',new T.Float32BufferAttribute(data.position,3))
    geo.setAttribute('color',new T.Float32BufferAttribute(data.color,3));geo.computeVertexNormals()
    marramFibreTangents(geo)
    const mesh=new T.Mesh(geo,data.dry?strawMaterial:greenMaterial)
    mesh.castShadow=mesh.receiveShadow=true
    return mesh
  })
}
