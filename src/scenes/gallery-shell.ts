import * as T from 'three'
import type {V} from '../optics.ts'
import {batch,beam,bevelBox,box} from './model.ts'
import {galleryLayout as plan,vaultHeight,type GalleryBay} from './gallery-layout.ts'
import {galleryMaterials} from './gallery-materials.ts'

type Materials=ReturnType<typeof galleryMaterials>
const metre=1000

// Geometry is retained per architectural surface so that the floor, a return
// wall and each vault can receive different daylight without extra draw calls
// per piece of stone. All positions and distances are construction millimetres.
class Surface {
  positions:number[]=[]
  normals:number[]=[]
  uv:number[]=[]
  indices:number[]=[]
  cuts:number[]=[]
  vertex(x:number,y:number,z:number,nx:number,ny:number,nz:number,u:number,v:number){
    const i=this.positions.length/3
    this.positions.push(x,y,z);this.normals.push(nx,ny,nz);this.uv.push(u,v)
    return i
  }
  quad(a:number,b:number,c:number,d:number,flip=false){
    if(flip)this.indices.push(a,c,b,a,d,c)
    else this.indices.push(a,b,c,a,c,d)
  }
  mesh(name:string,material:T.Material){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(this.positions,3))
    g.setAttribute('normal',new T.Float32BufferAttribute(this.normals,3))
    g.setAttribute('uv',new T.Float32BufferAttribute(this.uv,2))
    if(this.cuts.length)g.setAttribute('galleryCut',new T.Float32BufferAttribute(this.cuts,2))
    g.setIndex(this.indices);g.computeBoundingSphere()
    const mesh=new T.Mesh(g,material)
    mesh.name=name;mesh.castShadow=mesh.receiveShadow=true
    return mesh
  }
}

function seeded(seed:number){
  return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
}

// Cut stone plates meet at narrow recessed beds. The stone lip has a real
// bevel: facing a grazing light, the two edges of a joint differ in tone.
function stonePanels(root:T.Group,materials:Materials,name:string,origin:V,u:V,v:V,w:number,h:number,
  options:{pitch:number;width:number;seed:number;floor?:boolean}){
  const surface=new Surface(),rand=seeded(options.seed),floor=options.floor??false
  const nx=u[1]*v[2]-u[2]*v[1],ny=u[2]*v[0]-u[0]*v[2],nz=u[0]*v[1]-u[1]*v[0]
  const n=[nx,ny,nz],gap=floor?2.6:2.1,bevel=floor?.8:1.1
  function point(s:number,t:number,d:number,normal:number[],cut:number[]){
    const i=surface.vertex(origin[0]+s*u[0]+t*v[0]+d*nx,origin[1]+s*u[1]+t*v[1]+d*ny,
      origin[2]+s*u[2]+t*v[2]+d*nz,normal[0],normal[1],normal[2],s/metre,t/metre)
    surface.cuts.push(...cut);return i
  }
  function slab(left:number,bottom:number,right:number,top:number){
    if(right-left<12||top-bottom<10)return
    const cut=[Math.floor(rand()*4800),Math.floor(rand()*1850)]
    const corners=[[left,bottom],[right,bottom],[right,top],[left,top]]
    const inset=[[left+bevel,bottom+bevel],[right-bevel,bottom+bevel],[right-bevel,top-bevel],[left+bevel,top-bevel]]
    const verts=inset.map(([s,t])=>point(s,t,0,n,cut))
    surface.quad(verts[0],verts[1],verts[2],verts[3])
    for(let j=0;j<4;j++){
      const k=(j+1)%4,ds=[0,1,0,-1][j],dt=[-1,0,1,0][j]
      const normal=n.map((x,i)=>(x+ds*u[i]+dt*v[i])*Math.SQRT1_2)
      const a=point(...inset[j] as [number,number],0,normal,cut)
      const b=point(...corners[j] as [number,number],-bevel,normal,cut)
      const c=point(...corners[k] as [number,number],-bevel,normal,cut)
      const d=point(...inset[k] as [number,number],0,normal,cut)
      surface.quad(a,b,c,d)
    }
  }
  const cols=Math.max(1,Math.round(w/options.width)),step=w/cols
  for(let y=0,row=0;y<h;y+=options.pitch,row++){
    // Long continuous joints follow the travel direction on the honed floor.
    const offset=floor?0:((row%3)*.32)*step
    for(let col=-1;col<cols;col++){
      const left=Math.max(0,(col*step)+offset),right=Math.min(w,(col+1)*step+offset)
      slab(left+(left>0?gap/2:0),y+(row?gap/2:0),right-(right<w?gap/2:0),Math.min(h,y+options.pitch-gap/2))
    }
  }
  root.add(surface.mesh(name,floor?materials.floor:materials.wall))
}

function metricBox(group:T.Group,material:T.Material,x:number,y:number,z:number,w:number,h:number,d:number){
  const part=box(group,material,x,y,z,w,h,d)
  const p=part.geometry.getAttribute('position'),n=part.geometry.getAttribute('normal'),uv=part.geometry.getAttribute('uv')
  for(let i=0;i<p.count;i++){
    const px=x+p.getX(i),py=y+p.getY(i),pz=z+p.getZ(i)
    const top=Math.abs(n.getY(i))>.7,end=Math.abs(n.getZ(i))>.7
    uv.setXY(i,(top||end?px:py)/metre,(end?py:pz)/metre)
  }
  return part
}

// A vault has an actual open slot and two load-bearing shells. Its ellipsoid
// is unwrapped in arc length for the imprint of the formwork and tie plugs.
function vault(root:T.Group,frame:T.Group,bay:GalleryBay,m:Materials){
  const body=new Surface(),gables=new Surface()
  const {spring,crown,entrance,shellThickness:thickness,slotWidth}=plan
  const halfSlot=slotWidth/2,height=crown-spring,start=bay.end-120,end=entrance+170
  for(const side of [-1,1]){
    const run=side<0?bay.axis-bay.left:bay.right-bay.axis
    const cutoff=Math.acos(halfSlot/run),segments=52
    let path=0,previousX=bay.axis+side*run,previousY:number=spring
    const bottom:number[][]=[],top:number[][]=[]
    for(let j=0;j<=segments;j++){
      const t=cutoff*j/segments,x=bay.axis+side*run*Math.cos(t),y=spring+height*Math.sin(t)
      path+=Math.hypot(x-previousX,y-previousY);previousX=x;previousY=y
      const unit=Math.hypot(Math.cos(t)/run,Math.sin(t)/height)
      const nx=side*Math.cos(t)/(run*unit),ny=Math.sin(t)/(height*unit)
      bottom.push([start,end].map(z=>body.vertex(x,y,z,-nx,-ny,0,path/metre,z/metre)))
      top.push([start,end].map(z=>body.vertex(x,y+thickness,z,nx,ny,0,path/metre,z/metre)))
      if(j){
        const a=bottom[j-1],b=bottom[j],c=top[j-1],d=top[j]
        body.quad(a[0],b[0],b[1],a[1],side>0);body.quad(c[0],d[0],d[1],c[1],side<0)
      }
      if(j===segments){
        const lip=[[y,start],[y,end],[y+thickness,end],[y+thickness,start]].map(([sy,z])=>
          body.vertex(x,sy,z,-side,0,0,sy/metre,z/metre))
        body.quad(lip[0],lip[1],lip[2],lip[3],side<0)
      }
    }
    // The arched tympana are solid, including below the luminous slit.
    for(const [z,sign] of [[bay.end,1],[entrance,-1]])for(let j=0;j<segments;j++){
      const t=j/segments*Math.PI/2,t2=(j+1)/segments*Math.PI/2
      const x0=bay.axis+side*run*Math.cos(t),x1=bay.axis+side*run*Math.cos(t2)
      const y0=spring+height*Math.sin(t),y1=spring+height*Math.sin(t2)
      const pts=[[x0,spring],[x1,spring],[x1,y1],[x0,y0]].map(([x,y])=>
        gables.vertex(x,y,z,0,0,sign,x/metre,y/metre))
      gables.quad(pts[0],pts[1],pts[2],pts[3],side*sign>0)
    }
    const glassY=crown+190,innerX=bay.axis+side*(halfSlot-16),outerX=bay.axis+side*halfSlot
    metricBox(frame,m.frame,outerX,crown+34,(start+end)*.5,44,122,end-start)
    metricBox(frame,m.frame,innerX,glassY-12,(start+end)*.5,31,42,end-start)
  }
  root.add(body.mesh('gallery.barrel.'+bay.axis,m.vault))
  const closure=gables.mesh('gallery.tympanum.'+bay.axis,m.vault)
  // Each end wall has an interior face to the hall and an exterior to daylight.
  const concrete=m.vault
  concrete.shadowSide=T.DoubleSide
  root.add(closure)
  const glassY=crown+190
  const panes=bay.axis<0?[[start,end,true] as const]:[
    [start,plan.clearRoof.start,true] as const,[plan.clearRoof.start,plan.clearRoof.end,false] as const,
    [plan.clearRoof.end,end,true] as const]
  m.skylight.shadowSide=T.DoubleSide
  for(const [back,front,diffuser] of panes){
    const glass=new Surface()
    const corners=[[bay.axis-halfSlot,back],[bay.axis+halfSlot,back],[bay.axis+halfSlot,front],[bay.axis-halfSlot,front]]
    const quad=corners.map(([x,z])=>glass.vertex(x,glassY,z,0,-1,0,x/metre,z/metre))
    glass.quad(quad[0],quad[1],quad[2],quad[3])
    const glazing=glass.mesh('gallery.glazing.'+bay.axis,m.skylight)
    // Laminated diffusers transmit broad sky irradiance but suppress the solar
    // disk. Clear glazing in the right-hand strip admits its direct beam.
    glazing.castShadow=diffuser;glazing.receiveShadow=false;glazing.userData.opticalBackground=true
    root.add(glazing)
  }
  const span=end-start,div=Math.ceil(span/1380)
  const bars=new T.Group();bars.name='gallery.glazing-bars'
  for(let i=0;i<=div;i++)metricBox(bars,m.frame,bay.axis,glassY-25,start+i*span/div,slotWidth-28,48,30)
  const mullions=batch(bars)
  // A 30 mm glazing bar, as seen from the stone below, subtends less
  // than the width of the sun. A hard directional shadow exaggerates it.
  mullions.traverse(obj=>{if(obj instanceof T.Mesh)obj.castShadow=false})
  root.add(mullions)
}

function reflector(root:T.Group,frame:T.Group,bay:GalleryBay,m:Materials){
  const sheet=new Surface(),w=bay.reflectorWidth,far=bay.reflectorStart,near=bay.reflectorEnd
  const cx=bay.axis-(bay.axis<0?105:0)
  const surfaceY=(s:number)=>bay.reflectorBottom+218*(2*s/w)**2+(bay.axis<0?55:-36)*2*s/w
  const vertex=(u:number,z:number,heightOffset=0)=>{
    const slope=1744*u/(w*w)+(bay.axis<0?110:-72)/w,den=Math.hypot(1,slope)
    return sheet.vertex(cx+u,surfaceY(u)+heightOffset,z,-slope/den,1/den,0,(u+w/2)/metre,z/metre)
  }
  // Continuous curved sheet with real through-holes. Each perforation joins
  // the surrounding eight-sided cell, with a 2.4 mm turned edge below.
  const cols=16,rows=Math.round((near-far)/(w/cols*.88))
  const dx=w/cols,dz=(near-far)/rows
  const rim=[[-1,-1],[0,-1],[1,-1],[1,0],[1,1],[0,1],[-1,1],[-1,0]]
  const radius=.345*Math.min(dx,dz)
  function band(left:number,right:number,back:number,front:number){
    const a=vertex(left,back),b=vertex(left,front),c=vertex(right,front),d=vertex(right,back)
    sheet.quad(a,b,c,d)
  }
  for(let row=0;row<rows;row++){
    const shift=(row%2)*dx/2,back=far+row*dz,front=back+dz
    if(shift){band(-w/2,-w/2+shift,back,front);band(w/2-shift,w/2,back,front)}
    for(let col=0;col<cols-(row%2);col++){
      const s=-w/2+(col+.5)*dx+shift,z=(front+back)/2
      const outside:number[]=[],inside:number[]=[],under:number[]=[]
      for(const [a,b] of rim){
        const length=Math.hypot(a,b),x=s+radius*a/length,depth=z+radius*b/length
        outside.push(vertex(s+a*dx*.5,z+b*dz*.5));inside.push(vertex(x,depth));under.push(vertex(x,depth,-2.4))
      }
      for(let j=0;j<8;j++){
        const k=(j+1)%8
        sheet.quad(outside[j],inside[j],inside[k],outside[k])
        sheet.quad(inside[j],under[j],under[k],inside[k])
      }
    }
  }
  root.add(sheet.mesh('gallery.perforated.'+bay.axis,m.reflector))
  // Folded aluminium edge profiles, tubular end stiffeners and tension rods.
  for(const side of [-1,1]){
    const x=cx+side*w/2,y=surfaceY(side*w/2)
    metricBox(frame,m.frame,x,y+4,(far+near)/2,13,19,near-far+12)
    for(const t of [0,.36,.72,1]){
      const z=far+(near-far)*t,ceiling=vaultHeight(bay,x)
      const rod=new T.Mesh(new T.CylinderGeometry(7,7,ceiling-y,10),m.frame)
      rod.position.set(x,y+(ceiling-y)/2,z);frame.add(rod)
      metricBox(frame,m.iron,x,y+18,z,30,31,37)
      metricBox(frame,m.frame,x,ceiling-9,z,64,18,76)
    }
  }
  for(const z of [far,near])for(let i=0;i<18;i++){
    const a=w*(i/18-.5),b=w*((i+1)/18-.5)
    beam(frame,m.frame,[cx+a,surfaceY(a)+3,z],[cx+b,surfaceY(b)+3,z],16,14)
  }
}

function bench(root:T.Group,m:Materials){
  const b=plan.bench,joinery=new T.Group()
  const rail=bevelBox(joinery,m.wood,b.x,b.height-28,b.z,b.width,56,b.depth,6)
  rail.name='Walnut seat'
  for(const z of [b.z-b.depth/2+41,b.z+b.depth/2-41]){
    metricBox(joinery,m.wood,b.x,419,z,b.width-400,64,38)
  }
  for(const x of [b.x-b.width/2+263,b.x+b.width/2-263]){
    for(const z of [b.z-b.depth/2+62,b.z+b.depth/2-62]){
      bevelBox(joinery,m.woodLeg,x,224,z,71,444,71,3.2)
      metricBox(joinery,m.iron,x,4,z,52,8,52)
      // End grain of the pegged mortise; slightly proud of the leg face.
      const pin=new T.Mesh(new T.CylinderGeometry(7,7,4,12),m.wood)
      pin.rotation.x=Math.PI/2;pin.position.set(x,407,z+35);joinery.add(pin)
    }
    metricBox(joinery,m.wood,x,395,b.z,61,96,b.depth-118)
  }
  joinery.name='gallery.bench'
  root.add(batch(joinery))
}

function clerestoryCourt(root:T.Group,structure:T.Group,m:Materials){
  const w=plan.clerestory,span=w.end-w.start,mid=(w.start+w.end)/2
  const pane=new T.MeshPhysicalMaterial({color:0xb0c4cb,roughness:.18,metalness:0,
    transparent:true,opacity:.12,depthWrite:false,side:T.DoubleSide})
  const glazing=box(root,pane,w.x+135,(w.low+w.high)/2,mid,6,w.high-w.low,span)
  glazing.name='gallery.side-glass';glazing.userData.opticalBackground=true
  // Recessed frames give the narrow strip a return, sill and visible
  // glazing depth. The foliage beyond is seen in parallax through the bay.
  for(let z=w.start;z<=w.end;z+=1260)metricBox(structure,m.frame,w.x+84,(w.low+w.high)/2,z,63,w.high-w.low,27)
  metricBox(structure,m.frame,w.x+97,w.low+10,mid,192,20,span)
  metricBox(structure,m.frame,w.x+84,w.high-9,mid,154,18,span)
  metricBox(structure,m.vault,w.x+(100-w.headDepth)/2,w.high+32,mid,w.headDepth+100,64,span)
  const outside=new T.MeshBasicMaterial({color:new T.Color(.69,.83,.95),side:T.DoubleSide})
  const sky=box(root,outside,13200,5800,-6800,12,13500,43000)
  sky.name='gallery.courtyard-sky';sky.userData.opticalBackground=true
  const canopy=new Surface(),random=seeded(1439)
  const leaves=new T.MeshStandardMaterial({color:0x77816a,emissive:0x354136,roughness:.91,side:T.DoubleSide})
  const bark=new T.MeshStandardMaterial({color:0x736b5c,emissive:0x211e1b,roughness:.94})
  for(const [x,z,height] of [[8670,-7800,4380],[8130,-4850,5010],[9360,-2900,4490]]){
    beam(structure,bark,[x,0,z],[x+70,height*.7,z+130],69,79)
    for(let branch=0;branch<7;branch++){
      const theta=6.283*random(),length=490+650*random(),sway=Math.cos(theta)*length
      const bx=x+sway,bz=z+Math.sin(theta)*length,by=height-530+730*random()
      beam(structure,bark,[x+48,height*.55,z+100],[bx,by,bz],22,34)
      for(let j=0;j<80;j++){
        const angle=6.283*random(),rad=Math.sqrt(random()),cx=bx+Math.cos(angle)*rad*390,cz=bz+Math.sin(angle)*rad*460
        const cy=by+(2*random()-1)*190,r=23+25*random(),h=9+7*random()
        const dx=Math.cos(theta+j)*r,dz=Math.sin(theta+j)*r
        const a=canopy.vertex(cx-dx,cy,cz-dz,-.48,.8,.36,0,0),b=canopy.vertex(cx,cy+h,cz,-.48,.8,.36,.5,1)
        const c=canopy.vertex(cx+dx,cy+4,cz+dz,-.48,.8,.36,1,.1),d=canopy.vertex(cx,cy-h*.5,cz,-.48,.8,.36,.5,-.7)
        canopy.quad(a,b,c,d)
      }
    }
  }
  root.add(canopy.mesh('gallery.courtyard-trees',leaves))
}

export function galleryShell(){
  const root=new T.Group(),structure=new T.Group(),m=galleryMaterials(),{door,partition:p,clerestory:window}=plan
  root.name='gallery.shell';structure.name='gallery.structure'
  const panels={width:1420,pitch:525,seed:27}
  const thickness=190
  function endWall(name:string,left:number,right:number,z:number,base:number,top:number){
    metricBox(structure,m.joint,(left+right)/2,(top+base)/2,z-thickness/2-3,right-left,top-base,thickness)
    stonePanels(root,m,name,[left,base,z],[1,0,0],[0,1,0],right-left,top-base,panels)
  }
  function sideWall(name:string,x:number,start:number,end:number,base:number,top:number,right:boolean){
    const sign=right?1:-1
    metricBox(structure,m.joint,x+sign*(thickness/2+3),(top+base)/2,(end+start)/2,thickness,top-base,end-start)
    stonePanels(root,m,name,[x,base,right?start:end],[0,0,sign],[0,1,0],end-start,top-base,{...panels,seed:31})
  }
  endWall('gallery.bench-wall',plan.left,0,0,0,plan.spring)
  const jamb0=door.x-door.width/2,jamb1=door.x+door.width/2
  endWall('gallery.door-left',0,jamb0,door.wall,0,plan.spring)
  endWall('gallery.door-right',jamb1,plan.right,door.wall,0,plan.spring)
  endWall('gallery.door-head',jamb0,jamb1,door.wall,door.height,plan.spring)
  sideWall('gallery.bench-return',0,plan.rightEnd,0,0,plan.spring,false)
  sideWall('gallery.left-wall',plan.left,0,plan.entrance,0,plan.spring,false)
  sideWall('gallery.right-jamb',plan.right,plan.rightEnd,window.start,0,plan.spring,true)
  sideWall('gallery.right-sill',plan.right,window.start,window.end,0,window.low,true)
  sideWall('gallery.right-wall',plan.right,window.end,plan.entrance,0,plan.spring,true)
  // The right barrel springs just above its clerestory. Nearby gallery
  // partitions screen most of the slot, leaving a thin view outside.
  clerestoryCourt(root,structure,m)
  // A short vestibule beyond the end door. A second opening produces a
  // visible reveal and depth through the doorway when the tripod shifts.
  for(const x of [jamb0-120,jamb1+120]){
    metricBox(structure,m.reveal,x,door.height/2,door.wall-2140,240,door.height,4140)
  }
  metricBox(structure,m.reveal,door.x,door.height+84,door.wall-2096,door.width+480,168,4128)
  metricBox(structure,m.reveal,door.x,1440,door.wall-4180,door.width+400,2880,160)
  metricBox(structure,m.woodLeg,door.x+235,1175,door.wall-4084,675,2350,49)
  for(const x of [jamb0,jamb1])metricBox(structure,m.joint,x,door.height/2,door.wall-96,23,door.height,175)
  metricBox(structure,m.joint,door.x,door.height-6,door.wall-96,door.width,15,175)
  // The screen is independent of the back wall; its short return is visible
  // at the left edge and its cap takes the daylight from the right bay.
  stonePanels(root,m,'gallery.partition-front',[p.left,0,p.front],[1,0,0],[0,1,0],p.right-p.left,p.height,panels)
  stonePanels(root,m,'gallery.partition-return',[p.left,0,p.back],[0,0,1],[0,1,0],p.front-p.back,p.height,panels)
  stonePanels(root,m,'gallery.partition-back',[p.right,0,p.back],[-1,0,0],[0,1,0],p.right-p.left,p.height,panels)
  stonePanels(root,m,'gallery.partition-cap',[p.left,p.height,p.front],[1,0,0],[0,0,-1],p.right-p.left,p.front-p.back,panels)
  metricBox(structure,m.joint,(p.left+p.right)/2,p.height/2-4,(p.front+p.back)/2,p.right-p.left-7,p.height,p.front-p.back-8)
  // Position the long floor joint slightly left of the centre line.
  const floorStart=plan.entrance+240,floorEnd=door.wall-4280
  let left=plan.left-80
  for(const right of [-4580,-3310,-2020,-805,460,1750,3090,4540,plan.right+80]){
    stonePanels(root,m,'gallery.floor',[left,0,floorStart],[1,0,0],[0,0,-1],right-left,floorStart-floorEnd,
      {pitch:1480,width:2000,seed:Math.round(right),floor:true})
    left=right
  }
  metricBox(structure,m.joint,0,-84,(floorStart+floorEnd)/2,plan.right-plan.left+210,160,floorStart-floorEnd+12)
  // Deep central longitudinal beam and the pier at its end.
  metricBox(structure,m.vault,0,plan.spring+206,(plan.rightEnd+plan.entrance)/2,184,420,plan.entrance-plan.rightEnd+200)
  metricBox(structure,m.vault,0,plan.spring/2,-82,205,plan.spring,275)
  metricBox(structure,m.vault,0,plan.spring/2,plan.entrance+70,plan.right-plan.left+260,plan.spring,180)
  for(const bay of plan.bays){vault(root,structure,bay,m);reflector(root,structure,bay,m)}
  bench(root,m)
  root.add(batch(structure))
  return root
}
