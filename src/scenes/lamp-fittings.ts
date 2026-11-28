import * as T from 'three'
import {turn,surface} from './model.ts'
import {faceRadius,lipCutHeight,lipSection,porcelainGeometry,porcelainProfile} from './lamp-porcelain.ts'

const tau=2*Math.PI
const vec=(x:number,y:number,z:number)=>new T.Vector3(x,y,z)
const clamp=(n:number)=>Math.max(0,Math.min(1,n))
const mix=(a:number,b:number,t:number)=>a+(b-a)*t
const fract=(n:number)=>n-Math.floor(n)
const smooth=(n:number)=>{const t=clamp(n);return t*t*(3-2*t)}

function hash(x:number,y:number){
  let k=Math.imul(x+2753,1103515245)^Math.imul(y+913,1597334677)
  k=Math.imul(k^(k>>>16),2246822519)
  return ((k^(k>>>13))>>>0)/4294967296
}

/** Repeat across the seam of a turned surface. */
function grain(u:number,v:number,cellsX:number,cellsY:number) {
  const x=fract(u)*cellsX,y=v*cellsY,i=Math.floor(x),j=Math.floor(y)
  const k=(i+1)%cellsX
  return mix(mix(hash(i,j),hash(k,j),smooth(x-i)),mix(hash(i,j+1),hash(k,j+1),smooth(x-i)),smooth(y-j))
}

function texture(bytes:Uint8Array,w:number,h:number,colour=false){
  const t=new T.DataTexture(bytes,w,h)
  t.wrapS=t.wrapT=T.RepeatWrapping
  t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter
  t.generateMipmaps=true;t.anisotropy=8
  if(colour)t.colorSpace=T.SRGBColorSpace
  t.needsUpdate=true
  return t
}

function pixel(bytes:Uint8Array,index:number,r:number,g:number,b:number){
  bytes[index]=r;bytes[index+1]=g;bytes[index+2]=b;bytes[index+3]=255
}

function agedBrass(grip=false){
  const w=grip?1024:768,h=grip?256:384,colour=new Uint8Array(w*h*4),finish=new Uint8Array(w*h*4),height=new Uint8Array(w*h*4)
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const u=x/w,v=grip?(7+15*y/h)/52:y/h,i=4*(x+w*y)
    const islands=.56*grain(u,v,9,5)+.31*grain(u,v,28,15)+.13*grain(u,v,75,45)
    const oxide=smooth((islands-.37)*3.6),fine=7*(hash(x,y)-.5)
    const freckle=smooth((grain(u,v,205,120)-.71)*6)
    const pits=clamp((grain(u,v,154,77)-.79)*5)*oxide
    const marks=14*freckle+27*pits
    pixel(colour,i,207-75*oxide-marks+fine,176-67*oxide-marks+fine,112-43*oxide-.7*marks+fine)
    // Handling polishes the brass that remains exposed. The oxide islands
    // scatter a much broader, weaker reflection of the same window.
    pixel(finish,i,255,64+82*oxide+35*pits,247-104*oxide-36*pits)
    const bump=156-41*pits-20*freckle+fine
    pixel(height,i,bump,bump,bump)
  }
  // Short arcs from turning and straight scuffs accumulated on handled areas.
  for(let n=0;n<173;n++){
    const x0=w*hash(n,221),y0=h*hash(n,222),len=3+38*hash(n,223)**2
    const slope=(hash(n,224)-.55)*(n%4===0?.95:.12)
    for(let j=0;j<=len;j+=.65){
      const xx=(Math.floor(x0+j)+w)%w,yy=Math.floor(y0+j*slope+.3*Math.sin(j*.12))
      if(yy<0||yy>=h)continue
      const i=4*(xx+w*yy),fade=.55*Math.sin(Math.PI*j/len)
      for(let c=0;c<3;c++)colour[i+c]=mix(colour[i+c],[205,174,107][c],fade)
      finish[i+1]=mix(finish[i+1],83,fade);height[i]=height[i+1]=height[i+2]=mix(height[i],73,fade)
    }
  }
  if(grip){
    // Rub marks follow a short part of the arc. Their width varies through
    // a stroke, and interruptions expose the older metal between strokes.
    for(let n=0;n<47;n++){
      const side=n%3===0?.424:-.025
      const start=(side+(hash(n,337)-.5)*.24)*w
      const cy=(.30+.50*hash(n,338))*h,length=(.009+.073*hash(n,339)**2)*w
      for(let j=0;j<length;j+=.55){
        const along=j/length
        const weight=Math.sin(Math.PI*along)*(.25+.69*hash(n,341))
        const column=(Math.floor(start+j)%w+w)%w
        const row=cy+(hash(n,340)-.35)*j*.23+1.1*Math.sin(along*4+n)
        for(let k=-1;k<=1;k++){
          const yy=Math.round(row)+k,i=4*(column+w*yy)
          const marked=weight*Math.max(0,1-Math.abs(yy-row)/1.35)
          for(let c=0;c<3;c++)colour[i+c]=mix(colour[i+c],[220,195,144][c],.70*marked)
          finish[i+1]=mix(finish[i+1],117,marked)
          height[i]=height[i+1]=height[i+2]=mix(height[i],58,marked)
        }
      }
    }
  }
  const map=texture(colour,w,h,true),orm=texture(finish,w,h),relief=texture(height,w,h)
  if(grip)for(const field of [map,orm,relief]){
    field.repeat.y=52/15;field.offset.y=-7/15
  }
  return new T.MeshStandardMaterial({map,metalness:1,roughness:1,roughnessMap:orm,metalnessMap:orm,
    bumpMap:relief,bumpScale:grip?.105:.10})
}

const brassStart=vec(-45,14.52,24)
const brassRotation=new T.Quaternion().setFromUnitVectors(vec(0,1,0),vec(.46,.43,-.78).normalize())
const columns=56,rows=13,lower=8.7,rowStep=.96,rootRadius=18.46
const cylindrical=(theta:number,y:number,r:number)=>vec(r*Math.sin(theta),y,r*Math.cos(theta))
const toothAngle=(row:number,col:number)=>tau*(col+.5*(row%2))/columns
// Wear lies on two opposed arcs of the collar, offset along its length like
// a thumb and forefinger. Coordinates belong to the part, in turns and mm.
function gripPressure(phase:number,y:number){
  const pad=(angle:number,level:number,width:number,thickness:number)=>{
    const turn=fract(phase-angle+.5)-.5
    const across=(y-level-5*turn)/thickness
    return Math.exp(-1.5*((turn/width)**2+across*across))
  }
  return Math.max(pad(-.032,15.6,.142,4.05),.82*pad(.427,13.3,.17,4.7))
}
function toothProfile(row:number,col:number){
  const column=(col%columns+columns)%columns,angle=toothAngle(row,column)
  const pressure=gripPressure(angle/tau,lower+row*rowStep)
  const wear=clamp(pressure*(.84+.37*hash(column,row+67)))
  const nick=smooth((hash(column,row+93)-.963)/.037)
  const lift=(.22+.14*hash(column,row))*(1-.43*wear-.28*nick)
  return {wear,nick,lift}
}

/** Centroid of the visible crest's vertical diagonal, in tabletop mm. */
export function lampBrassFocusPoint(){
  const view=vec(-.22,.28,1).applyQuaternion(brassRotation.clone().invert())
  const row=6,col=Math.round(Math.atan2(view.x,view.z)*columns/tau)
  return cylindrical(toothAngle(row,col),lower+row*rowStep,rootRadius+toothProfile(row,col).lift).applyQuaternion(brassRotation).add(brassStart)
}

function diamondCut(){
  // Raised flat-topped diamonds, with four separately lit planes on each tooth.
  // Adjacent footprints tessellate the cylinder; no crossed lines are baked into the colour.
  const positions:number[]=[],uv:number[]=[],normals:number[]=[],finish:number[]=[],colours:number[]=[]
  function triangle(a:T.Vector3,b:T.Vector3,c:T.Vector3,angle:number,lift:number,wear:number,soil:number){
    const face=b.clone().sub(a).cross(c.clone().sub(a)).normalize()
    for(const p of [a,b,c]){
      positions.push(p.x,p.y,p.z)
      const crest=smooth((Math.hypot(p.x,p.z)-rootRadius)/lift)
      const rubbed=crest*(.09+.91*wear),deposit=(1-crest)*soil
      finish.push(rubbed,deposit)
      colours.push(.90+.57*rubbed-.56*deposit,.84+.64*rubbed-.55*deposit,.73+.66*rubbed-.47*deposit)
      const radial=vec(p.x,0,p.z).normalize()
      const normal=face.clone().lerp(radial,.21+.47*rubbed).normalize()
      normals.push(normal.x,normal.y,normal.z)
      const phase=Math.atan2(p.x,p.z)/tau,center=angle/tau
      uv.push(phase+Math.round(center-phase),p.y/52)
    }
  }
  for(let row=0;row<rows;row++)for(let col=0;col<columns;col++){
    const theta=toothAngle(row,col),y=lower+row*rowStep
    const corners=[[0,rowStep],[-Math.PI/columns,0],[0,-rowStep],[Math.PI/columns,0]]
    const {lift,wear,nick}=toothProfile(row,col)
    const ring=(radius:number,size:number,edge:number)=>corners.flatMap(([a,b],side)=>{
      const bite=side===Math.floor(4*hash(col,row+76))?nick:0
      const span=size*(1-edge*(.09*(hash(col,row*4+side)-.5)+.41*bite))
      const bevel=.016+edge*(.045+.145*wear+.050*hash(col,row+side))
      return [-1,1].map(offset=>{
        const [nextA,nextB]=corners[(side+offset+4)%4]
        return cylindrical(theta+mix(a,nextA,bevel)*span,y+mix(b,nextB,bevel)*span,radius-bite*edge*.06)
      })
    })
    const base=ring(rootRadius,1,0),shoulder=ring(rootRadius+.78*lift,.50+.27*wear,.45)
    const crest=ring(rootRadius+lift,.23+.12*hash(col,row+44)+.26*wear,1)
    const soil=.44+.56*grain(theta/tau,y/52,11,8)
    const face=(a:T.Vector3,b:T.Vector3,c:T.Vector3)=>triangle(a,b,c,theta,lift,wear,soil)
    for(let k=0;k<base.length;k++){
      const next=(k+1)%base.length
      face(base[k],base[next],shoulder[next])
      face(base[k],shoulder[next],shoulder[k])
      face(shoulder[k],shoulder[next],crest[next])
      face(shoulder[k],crest[next],crest[k])
    }
    for(let k=1;k<crest.length-1;k++)face(crest[0],crest[k],crest[k+1])
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geo.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(colours,3))
  geo.setAttribute('knurlFinish',new T.Float32BufferAttribute(finish,2))
  return geo
}

function thread(parent:T.Group,mat:T.Material,r:number,y:number,turns:number,pitch:number,wire:number){
  const points:T.Vector3[]=[]
  const steps=Math.ceil(turns*30)
  for(let i=0;i<=steps;i++)points.push(cylindrical(tau*turns*i/steps,y+pitch*turns*i/steps,r))
  const path=new T.CatmullRomCurve3(points)
  parent.add(new T.Mesh(new T.TubeGeometry(path,steps,wire,5,false),mat))
}

function brassSocket(group:T.Group,brass:T.MeshStandardMaterial,inner:T.Material){
  const shell=new T.Group();shell.name='lamp.brass-socket'
  shell.position.copy(brassStart);shell.quaternion.copy(brassRotation);group.add(shell)
  turn(shell,brass,0,0,0,[[13.2,12],[13.2,.95],[13.7,.18],[15.7,0],[16.4,.7],[16.4,5.6],
    [17.3,6.4],[18.85,6.8],[19.05,7.5],[18.45,8.4],[18.45,20.8],[19,21.45],[19,22.05],
    [18.5,22.6],[17.3,23.2],[17.15,34.8],[16.7,35.5],[16.7,36.6],[17.05,37],
    [16.75,38.1],[14.65,39.9],[13.15,42.2],[11.4,44.1],[10.8,44.8],[10.8,50],
    [11.3,50.5],[11.25,51.6],[10.7,52.4],[5,52.5],[4.8,50.6]],84)
  const collar=agedBrass(true)
  collar.name='lamp.brass-collar'
  collar.vertexColors=true
  collar.onBeforeCompile=shader=>{
    shader.vertexShader='attribute vec2 knurlFinish; varying vec2 gripFinish;\n'+shader.vertexShader
    shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ngripFinish=knurlFinish;')
    shader.fragmentShader='varying vec2 gripFinish;\n'+shader.fragmentShader
    shader.fragmentShader=shader.fragmentShader.replace('#include <metalnessmap_fragment>',`#include <metalnessmap_fragment>
      roughnessFactor=mix(min(.90,roughnessFactor+.085+.20*gripFinish.y),.235,gripFinish.x);
      metalnessFactor=mix(metalnessFactor*(1.-.48*gripFinish.y),.96,gripFinish.x);`)
  }
  collar.customProgramCacheKey=()=>'worn-knurl'
  shell.add(new T.Mesh(diamondCut(),collar))
  thread(shell,brass,16.43,1.05,5.8,.79,.26)
  turn(shell,inner,0,0,0,[[0,13.5],[12.5,13.5],[12.8,.85],[13.25,.8],[13.27,14.3],[0,14.3]],66)
  thread(shell,brass,12.77,1.5,3.5,2.9,.52)
  turn(shell,brass,0,12.1,0,[[0,0],[3.3,0],[3.6,.7],[3.4,1.2],[0,1.2]],20)
  const screw=new T.Group(),axis=vec(-.4,0,.916).normalize()
  screw.position.copy(axis).multiplyScalar(17.08);screw.position.y=31
  screw.quaternion.setFromUnitVectors(vec(0,1,0),axis);shell.add(screw)
  turn(screw,brass,0,0,0,[[2.1,0],[2.3,.32],[1.95,.65],[0,.77]],24)
  const slot=new T.Mesh(new T.BoxGeometry(3.3,.06,.42),inner);slot.position.y=.76;slot.rotation.y=.52;screw.add(slot)
}

// Circumferential position in turns, elevation in millimetres, half widths.
const chips=[
  [-.145,14.83,.021,.92],
  [.017,14.5,.038,.89],[.153,14.9,.008,.58],[-.248,2.3,.024,1],[.287,37.7,.014,1.2]
]
function chipField(u:number,y:number){
  let d=4
  for(const [angle,cy,du,dy] of chips){
    const x=(fract(u-angle+.5)-.5)/du
    if(Math.abs(x)>1.6||Math.abs(y-cy)>3*dy)continue
    const b=(y-cy)/dy+.29*x+.18*Math.sin(6*x)
    const fracture=Math.max(Math.abs(x)*.93,Math.abs(b)*.90,Math.abs(x+.86*b)*.76,Math.abs(b-.49*x)*.80)
    const edge=.45*(grain(u,y/40,102,39)-.5)+.20*(grain(u,y/40,240,85)-.5)
    d=Math.min(d,fracture+edge)
  }
  return d
}
function ceramicSkin(){
  const w=1536,h=640,colour=new Uint8Array(w*h*4),finish=new Uint8Array(w*h*4),relief=new Uint8Array(w*h*4)
  const cuts=Array.from({length:w},(_,x)=>lipSection((x+.5)/w))
  for(let y=0;y<h;y++){
    const ring=(y+.5)/h*(porcelainProfile.length-1),k=Math.floor(ring)
    const a=porcelainProfile[k],b=porcelainProfile[k+1]
    const height=mix(a.y,b.y,ring-k),radius=mix(a.x,b.x,ring-k),v=height/40
    for(let x=0;x<w;x++){
      const u=(x+.5)/w,i=4*(x+w*y)
      const cloud=grain(u,v,10,4),wear=grain(u,v,42,16),grit=grain(u,v,151,53)
      const distance=chipField(u,height)
      const loss=height-lipCutHeight(u,radius)
      const lip=smooth((loss+.16+.13*(grit-.5))/.23)
      const bare=Math.max(lip,1-smooth((distance-.97)/.12))
      const chip=Math.max(smooth((loss+.025)/.19),1-smooth((distance-.78)/.20))
      // A short fissure leaves one end of the missing flake. It narrows as
      // it travels down the intact glaze. Away from the rim the glaze is quiet.
      const run=37.08-height,phase=fract(u+.5)-.5
      const tip=-.081-.0019*run+.0011*Math.sin(run*2.1)
      const hair=radius>16.5&&run>0&&run<3.55
        ? (1-smooth(Math.abs(phase-tip)/(.00037+.00055*(1-run/3.55))))*smooth((3.55-run)/.8):0
      const cx=u*49+.7*(grain(u,v,13,7)-.5),cy=v*13+.8*(grain(u,v,9,14)-.5)
      const ix=Math.floor(cx),iy=Math.floor(cy)
      let nearest=9,second=9
      for(let yy=-1;yy<=1;yy++)for(let xx=-1;xx<=1;xx++){
        const gx=ix+xx,gy=iy+yy,k=(gx%49+49)%49
        const a=gx+.14+.72*hash(k+87,gy)-cx,b=gy+.14+.72*hash(k,gy+75)-cy
        const s=a*a+b*b
        if(s<nearest){second=nearest;nearest=s}else if(s<second)second=s
      }
      const craze=clamp(1-(Math.sqrt(second)-Math.sqrt(nearest))/.043)*smooth((cloud-.46)*4.5)
      const crack=Math.max(.57*craze,hair)
      const stains=8*(cloud-.5)+3*(wear-.5)-46*crack
      const cutR=faceRadius(cuts[x],ring,radius),surface=height>34?cutR/108:height/108
      const gritFace=grain(u,surface,224,224),pore=smooth((grain(u,surface,460,460)-.72)*6)
      const deposits=17*smooth((loss+.12)/.32)*(1-smooth((loss-.21)/.63))
      const specks=60*(gritFace-.5)+10*(grain(u,surface,596,596)-.5)-42*pore-deposits
      pixel(colour,i,mix(231+stains-20*bare,190+specks,chip),
        mix(226+stains-24*bare,173+specks,chip),mix(210+stains-26*bare,148+specks,chip))
      pixel(finish,i,255*(1-bare),mix(38+30*wear+15*crack,186+40*gritFace,bare),0)
      const heightSample=150-18*crack+bare*(-40+62*(gritFace-.5)-28*pore)
      pixel(relief,i,heightSample,heightSample,heightSample)
    }
  }
  const surfaceMap=texture(finish,w,h),albedo=texture(colour,w,h,true),bump=texture(relief,w,h)
  for(const map of [surfaceMap,albedo,bump])map.wrapT=T.ClampToEdgeWrapping
  const glaze=new T.MeshPhysicalMaterial({map:albedo,roughness:1,roughnessMap:surfaceMap,
    clearcoat:.30,clearcoatMap:surfaceMap,clearcoatRoughness:.13,bumpMap:bump,bumpScale:.20})
  glaze.name='lamp.porcelain'
  return glaze
}

function porcelainHolder(group:T.Group,brass:T.Material,inner:T.Material){
  const holder=new T.Group();holder.name='lamp.porcelain-holder';holder.position.set(9,-.35,-10);group.add(holder)
  holder.add(new T.Mesh(porcelainGeometry(chipField),ceramicSkin()))
  turn(holder,inner,0,0,0,[[0,20.8],[13.45,20.8],[13.55,34],[13.3,34.7],[12.9,34.3],[12.9,22],[0,22]],68)
  thread(holder,brass,12.83,23.7,3.35,3.05,.66)
  turn(holder,brass,0,0,0,[[12.6,34.2],[12.7,35.25],[13.08,35.65],[13.65,35.4],[13.65,34.25]],72)
  const tab=new T.Mesh(new T.BoxGeometry(7.1,.8,3.5),brass);tab.position.set(.7,22.5,-.4);tab.rotation.z=-.16;holder.add(tab)
  return visiblePoint(holder,holder.position.clone().add(cylindrical(-.048*tau,36.65,16.8)))
}

/** A real tube forms the cable; the over/under yarns carry both colour and tangent-space relief. */
function jacketMaterial(length:number,radius:number){
  const w=256,h=256,colour=new Uint8Array(w*h*4),normal=new Uint8Array(w*h*4)
  const relief=new Float32Array(w*h),repeatLength=8
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const u=x/w,v=y/h,i=x+y*w,warp=2*u+10*v,weft=2*u-10*v
    const a=Math.round(warp),b=Math.round(weft)
    const across=2*(warp-a),back=2*(weft-b)
    const topWarp=(a+b)%2===0
    const warpHeight=Math.sqrt(clamp(1-across*across))*.85+(topWarp?.16:0)
    const weftHeight=Math.sqrt(clamp(1-back*back))*.85+(topWarp?0:.16)
    const warpOnTop=warpHeight>weftHeight,d=warpOnTop?across:back
    const nap=.5+.5*Math.sin(tau*(d*2.4+(warpOnTop?weft:warp)*.5))
    const lift=Math.max(warpHeight,weftHeight)
    relief[i]=lift+.044*nap
    const value=(warpOnTop?9:0)+9*nap+9*lift+3*(hash(x,y)-.5)
    pixel(colour,4*i,52+value,41+.89*value,35+.76*value)
  }
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const du=relief[y*w+(x+1)%w]-relief[y*w+(x+w-1)%w]
    const dv=relief[((y+1)%h)*w+x]-relief[((y+h-1)%h)*w+x]
    const n=vec(-du*.32*w/(2*repeatLength),-dv*.32*h/(2*tau*radius),1).normalize()
    pixel(normal,4*(x+w*y),128+127*n.x,128+127*n.y,128+127*n.z)
  }
  const map=texture(colour,w,h,true),normalMap=texture(normal,w,h)
  map.repeat.set(length/repeatLength,1);normalMap.repeat.copy(map.repeat)
  return new T.MeshStandardMaterial({map,normalMap,roughness:.85})
}

// Thin cotton fibres split and taper; TubeGeometry's stock square-cut, constant
// diameter ends would read as a row of insulated wires under the loupe.
function fibre(parent:T.Group,material:T.Material,knots:T.Vector3[],radius:number,endScale=.07){
  const curve=new T.CatmullRomCurve3(knots),rings=knots.length*2,sides=5
  const geo=new T.TubeGeometry(curve,rings,radius,sides,false),pos=geo.attributes.position
  for(let i=0;i<=rings;i++){
    const t=i/rings,center=curve.getPointAt(t),scale=1-(1-endScale)*smooth((t-.25)/.75)
    for(let j=0;j<=sides;j++){
      const k=i*(sides+1)+j
      pos.setXYZ(k,mix(center.x,pos.getX(k),scale),mix(center.y,pos.getY(k),scale),mix(center.z,pos.getZ(k),scale))
    }
  }
  parent.add(new T.Mesh(geo,material))
}

function lampCord(group:T.Group){
  const cord=new T.Group();cord.name='lamp.cotton-cord';group.add(cord)
  const radius=3.25
  const path=new T.CatmullRomCurve3([[35,3.35,23],[43,3.35,18],[66,3.4,5],[81,3.5,-12],[81,3.5,-25],
    [62,3.4,-32],[40,3.45,-28],[36,3.35,-18],[46,3.6,-12],[64,6.4,-15],[75,9.5,-23],
    [67,9.4,-34],[47,6.5,-38],[29,3.4,-31],[14,3.25,-27]].map(([x,y,z])=>vec(x,y,z)))
  const outer=new T.TubeGeometry(path,136,radius,28,false)
  const start=path.getPoint(0),out=path.getTangent(0).negate().normalize(),side=vec(out.z,0,-out.x).normalize()
  const up=out.clone().cross(side).normalize()
  const jacket=outer.attributes.position
  for(let j=0;j<=28;j++){
    const fade=.8*Math.sin(j*tau*3/28)+.65*Math.sin(j*tau*8/28)
    jacket.setXYZ(j,jacket.getX(j)+fade*out.x,jacket.getY(j)+fade*out.y,jacket.getZ(j)+fade*out.z)
  }
  cord.add(new T.Mesh(outer,jacketMaterial(path.getLength(),radius)))
  const cotton=[surface(0xb4a68e,.98),surface(0x94806b,.98),surface(0x665348,.96)]
  const binding=[surface(0x46352d,.95),surface(0x635144,.93),cotton[2]]
  const copper=surface(0xc48153,.47,.70),rubber=surface(0x4c3f38,.93)
  // Continue the dark outer weave over its torn lip. Each end starts on the
  // jagged perimeter, retains a half-twist, then separates into loose strands.
  for(let i=0;i<28;i++){
    const edge=vec(jacket.getX(i),jacket.getY(i),jacket.getZ(i))
    const spoke=edge.clone().sub(start)
    spoke.addScaledVector(out,-spoke.dot(out)).normalize()
    const around=out.clone().cross(spoke)
    const length=1.9+4.6*hash(i,801),hand=i%2?1:-1
    const root=edge.clone().addScaledVector(out,-1.45).addScaledVector(spoke,-.12).addScaledVector(around,-hand*.52)
    const joint=edge.clone().addScaledVector(out,length*.45).addScaledVector(around,hand*.42).addScaledVector(spoke,.16)
    const tip=edge.clone().addScaledVector(out,length).addScaledVector(around,hand*(.82+hash(i,802))).addScaledVector(spoke,-.54)
    tip.y=Math.max(.22,tip.y-.55*hash(i,803))
    fibre(cord,binding[i%3],[root,edge,joint,tip],.31+.06*hash(i,804),.20)
    for(let j=0;j<2;j++){
      const end=tip.clone().addScaledVector(out,.3+1.5*hash(i,811+j)).addScaledVector(around,(j-.5)*.81)
      end.y=Math.max(.15,end.y-.42)
      fibre(cord,binding[(i+j)%3],[joint,tip,end],.113)
    }
  }
  // A layered packing of yarn behind the two insulated cores closes the jacket.
  // Its uneven underside is visible only between the unpicked brown strands.
  for(let i=0;i<12;i++){
    const angle= tau*i/12,spoke=side.clone().multiplyScalar(Math.cos(angle)).addScaledVector(up,Math.sin(angle))
    const root=start.clone().addScaledVector(spoke,2.60).addScaledVector(out,-2.6)
    const arc=start.clone().addScaledVector(spoke,1.80).addScaledVector(out,-.35+hash(i,842))
    const end=start.clone().addScaledVector(spoke,.51).addScaledVector(out,1.2+1.3*hash(i,843))
    fibre(cord,binding[i%3],[root,arc,end],.63,.38)
  }
  for(const handedness of [-1,1]){
    const lead=start.clone().addScaledVector(side,handedness*1.15)
    const tip=lead.clone().addScaledVector(out,handedness>0?6.8:4.5).addScaledVector(side,handedness*1.40)
    tip.y=handedness>0?3.7:2.2
    const joint=lead.clone().lerp(tip,.50);joint.y+=.55
    fibre(cord,rubber,[lead.clone().addScaledVector(out,-2.8),joint,tip],1.04,.75)
    for(let j=0;j<5;j++){
      const a=tau*j/5,tipOffset=side.clone().multiplyScalar(.34*Math.cos(a)).addScaledVector(up,.34*Math.sin(a))
      const root=tip.clone().add(tipOffset)
      const end=root.clone().addScaledVector(out,2.1+5.8*hash(j+handedness,36))
        .addScaledVector(side,handedness*(.8+2.6*hash(j,78))).addScaledVector(tipOffset,1.4)
      end.y=Math.max(.34,end.y-1.4*hash(j,41))
      const mid=root.clone().lerp(end,.58).addScaledVector(side,.48*Math.cos(a))
      fibre(cord,copper,[root,mid,end],.16,.72)
    }
  }
  for(let i=0;i<20;i++){
    const a=i*tau/20+.13,length=2.4+12.5*hash(i,12)**1.25,spread=(hash(i,13)-.5)*13
    const offset=side.clone().multiplyScalar(Math.cos(a)).addScaledVector(up,Math.sin(a))
    const root=start.clone().addScaledVector(offset,radius*.88).addScaledVector(out,-1.25)
    const curl=(i%2?1:-1)*(.9+1.7*hash(i,19)),splay=1+hash(i,98)*2.8
    const knots=[0,.21,.45,.69,1].map(t=>{
      const p=root.clone().addScaledVector(out,length*t)
        .addScaledVector(side,spread*t*t+curl*Math.sin(t*Math.PI*1.4))
        .addScaledVector(offset,splay*Math.sin(t*Math.PI*.83))
      p.y=Math.max(.15,mix(root.y,1.8*hash(i,15),t)+Math.sin(t*Math.PI*1.7+a)*1.45*t)
      return p
    })
    fibre(cord,cotton[i%3],knots,.13+.12*hash(i,65))
    // The last few millimetres unpick into two or three stray filaments.
    for(let j=0;j<2;j++){
      const end=knots[4].clone().addScaledVector(side,(hash(i+13*j,66)-.5)*3.4)
        .addScaledVector(out,2.8*hash(i+j,76))
      end.y=Math.max(.15,end.y+1.2*(hash(i+j,73)-.35))
      const mid=knots[3].clone().lerp(end,.59).addScaledVector(side,.65*(j?1:-1))
      mid.y+=.3*hash(i,74)
      fibre(cord,cotton[(i+j)%3],[knots[3],mid,end],.072+.04*hash(i,97))
    }
  }
  return visiblePoint(cord,start.clone().addScaledVector(out,4.5).addScaledVector(up,.45))
}

// A frayed yarn can pass in front of another. Use the forward surface hit for the
// normal viewing direction, keeping the mark on the exposed material at 4×.
function visiblePoint(object:T.Object3D,aim:T.Vector3){
  object.updateWorldMatrix(true,true)
  const outward=vec(-.22,.28,1).normalize(),from=aim.clone().addScaledVector(outward,180)
  return new T.Raycaster(from,outward.negate()).intersectObject(object,true)[0]?.point??aim
}

/** Table-local components and calibration marks, all in mm. +Z faces the camera. */
export function buildLampFittings(){
  const group=new T.Group();group.name='lamp.foreground'
  const brass=agedBrass(),inner=surface(0x352e24,.61,.25)
  brassSocket(group,brass,inner)
  const porcelain=porcelainHolder(group,brass,inner),cord=lampCord(group)
  return {group,targets:{brass:lampBrassFocusPoint(),porcelain,cord}}
}
