import * as T from 'three'
import {batch,beam,bevelBox,box} from './model.ts'
import {coastIrradiance,stationMaterials,type StationMaterials} from './coast-materials.ts'
import {boatSill} from './coast-cart.ts'
import {boatLaunchRamp} from './coast-ramp.ts'
import {lookoutBoard} from './coast-lookout.ts'
import {loftChart,upperWindows,westWindow} from './coast-window.ts'
import {brickChimney,gableRake} from './coast-roof.ts'
import {coastGroundHeight} from './coast-land.ts'
import {doorHingePosts,doorHingeRows,doorRails,oxideExposure,patinaSpan} from './coast-timber-finish.ts'

type V=[number,number,number]
type Opening=[number,number,number,number]
// Millimetres along a clad face, measured from the actual drip or flashing.
type Runoff=[outletX:number,top:number,halfWidth:number,fall:number,strength:number,sillPattern?:number,nailOffset?:number]
function sillRunoff(x:number,base:number,width:number,fall:number,nailOffset?:number):Runoff[]{
  const pattern=Math.abs(Math.round(x/101)+Math.round(width/53))%4
  return [[x,base,width*.67,fall,1,pattern,nailOffset]]
}
const width=7000, length=9500, eave=3500, ridge=7000, roofFront=215

function randomSequence(seed:number){
  return ()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
}

// Riven shakes taper into the course above. The exposed butt is thicker,
// irregularly split, and slightly cupped across the grain. Each piece gets
// an independent cut from a physical-scale sample of silvered cedar.
class ShakeSkin {
  private positions:number[]=[]
  private texcoords:number[]=[]
  private tones:number[]=[]
  private weathering:number[]=[]
  private drainage:number[]=[]
  private patina:number[]=[]
  private sections:number[]=[]
  private indices:number[]=[]
  private footings:{x:number;z:number;start:number;end:number}[]=[]
  private random=randomSequence(1897)

  plane(origin:V,u:V,v:V,span:number,high:number,options:{
    course?:number; tone?:number; pieceVariation?:number; gable?:[number,number]; shed?:[number,number]; openings?:Opening[];
    close?:(across:number,up:number)=>boolean; runoff?:Runoff[]; backgroundPatina?:number
  }={}){
    const rand=this.random,course=options.course??148
    const [spring,crown]=options.gable??[0,0]
    const nx=u[1]*v[2]-u[2]*v[1],ny=u[2]*v[0]-u[0]*v[2],nz=u[0]*v[1]-u[1]*v[0]
    // Fix the survey to the wall, independently of the grain UV selected for
    // each shake. A stain can cross several courses and several stock cuts.
    const sx=3490+.39*origin[0]-.73*origin[2]+nx*910
    const sy=980+.27*origin[2]+origin[1]+nz*731
    const exposure=ny>.38?.49:nx<-.4?.99:.84
    let drip:Runoff|undefined
    const put=(x:number,y:number,z:number,s:number,t:number,c:number,temperature:number,heightMm:number,silver:number,section=0)=>{
      this.positions.push(origin[0]+x*u[0]+y*v[0]+z*nx,origin[1]+x*u[1]+y*v[1]+z*ny,origin[2]+x*u[2]+y*v[2]+z*nz)
      this.texcoords.push(s,t)
      this.tones.push(c*(1+temperature),c,c*(1-temperature))
      this.weathering.push(heightMm,silver,drip?.[4]??0,origin[1]+x*u[1]+y*v[1]+z*ny+10000)
      const nailSpread=drip?.[6]??0
      this.sections.push(section,drip?.[5]===undefined?0:1+drip[5],drip?Math.round(255*nailSpread/drip[2]):0)
      let weather=options.backgroundPatina??1
      if(weather<1){
        const low=1-T.MathUtils.smoothstep(y,140,720)
        const seep=drip?(1-T.MathUtils.smoothstep(Math.abs(x-drip[0])/drip[2],.5,1.4))*
          (1-T.MathUtils.smoothstep(Math.abs(y-drip[1])/drip[3],.06,1)):0
        weather+=(1-weather)*Math.max(.67*low,.58*seep)
      }
      this.patina.push((x+sx)/patinaSpan,(y+sy)/patinaSpan,weather*exposure*(section>0?.76:1))
      if(drip)this.drainage.push(x-drip[0],drip[1]-y,drip[2],drip[3])
      else this.drainage.push(0,0,1,1)
    }
    const quad=(a:number,b:number,c:number,d:number)=>this.indices.push(a,b,c,a,c,d)
    const shake=(left:number,bottom:number,w:number,h:number)=>{
      if(w<9||h<8)return
      drip=undefined
      let best=Infinity
      for(const source of options.runoff??[]){
        const [at,top,spread,fall]=source
        if(bottom>top+14||bottom+h<top-fall||left>at+spread*1.8||left+w<at-spread*1.8)continue
        const distance=Math.abs(left+w*.5-at)/spread
        if(distance<best){best=distance;drip=source}
      }
      const close=options.close?.(left,bottom)??false
      const segments=close?8:2,rows=close?[0,.025,.16,.53,.86,1]:[0,.12,.60,1]
      const columns=segments+1,s=rand()*3,t=rand()*3
      // Rain and salt wash cross course boundaries. Individual splits retain
      // small stock differences without assigning a new exposure to each board.
      const onRoof=ny>.38,wash=.53+.21*Math.sin(left/710+.51*Math.sin(bottom/920))+.11*Math.cos(bottom/740-left/1390)
      const silver=T.MathUtils.clamp(wash+.47*(rand()-.5),0,1)
      const tint=(options.tone??1)*(.86+.10*(wash-.5)+(options.pieceVariation??.30)*(rand()-.5))
      const warmth=.11*(.64-silver)+.045*(rand()-.5)
      const skew=(rand()-.5)*7,butt=(onRoof?7:5.5)+(onRoof?10:16)*rand()**1.65
      const cup=(rand()-.22)*8.1,warp=(rand()-.5)*6.3,twist=(rand()-.5)*6
      const drop=(rand()-.50)*(onRoof?16:8),slant=(rand()-.5)*8
      const split=rand()<.12?1+Math.floor(rand()*(segments-1)):-1
      const grainScale=.78+.49*rand(),grainLean=(rand()-.5)*.17
      const tipWear=1.1+rand()*2.7,chip=2+rand()*4.5
      const ends=Array.from({length:columns},(_,k)=>{
        const u=k/segments
        return drop+(u-.5)*slant+Math.sin(Math.PI*u)*warp+(k===split?chip:0)+(rand()-.5)*1.6
      })
      // Only the exposed end of a split opens. The two sides converge onto
      // the same fibre higher up, leaving solid cedar behind the crack tip.
      const detail=randomSequence(Math.imul(Math.round(left),1597)^Math.imul(Math.round(bottom),8171)^Math.round(origin[2]))
      const dampWall=Math.abs(ny)<.05&&v[1]>.99&&h>=20
      const mid=left+w*.5
      const firstVertex=this.positions.length/3
      const sheltered=origin[1]+bottom>2790
      const broken=close&&w>77&&h>66&&detail()<(sheltered?.065:.42)
      const seam=broken?2+Math.floor(detail()*(segments-3)):-1
      const checkWidth=1.7+6.4*detail()**1.4,checkLength=(15+54*detail())/h
      const lean=(detail()-.5)*9,sliver=(detail()-.47)*3.4
      if(broken){
        rows.push(checkLength*.55,checkLength)
        rows.sort((a,b)=>a-b)
      }
      if(close&&!sheltered&&detail()<.23){
        const corner=detail()<.5?0:segments
        ends[corner]+=4+11*detail()
      }
      const face=(k:number,f:number,side=0)=>{
        const q=k/segments
        const inCheck=side!==0&&k===seam&&f<checkLength
        const open=inCheck?1-f/checkLength:0
        const x=left+w*q+f*skew+open*(lean*(1-open)+side*checkWidth*(.30+.70*open)*.5)
        const rawY=bottom+h*f+ends[k]*(1-f)
        const roofY=spring-origin[1]+(crown-spring)*Math.min(x,span-x)/(span*.5)
        const shedY=options.shed?T.MathUtils.lerp(options.shed[0],options.shed[1],x/span)-origin[1]:Infinity
        const y=Math.min(rawY,options.gable?roofY-12:Infinity,shedY)
        const lift=butt+cup*(2*q-1)**2+twist*(q-.5)
        const z=2.5+(1-f)*lift-(1-T.MathUtils.smoothstep(f*h,0,3))*tipWear*.36+open*side*sliver
        return {x,y,z,q}
      }
      const panel=(first:number,last:number,side:number)=>{
        const start=this.positions.length/3,span=last-first+1
        for(const f of rows)for(let k=first;k<=last;k++){
          const {x,y,z}=face(k,f,side)
          put(x,y,z,s+(x-left-f*skew+grainLean*f*h)*grainScale/435,t+f*h/545,tint,warmth,f*h,silver)
        }
        for(let row=0;row<rows.length-1;row++)for(let k=0;k<span-1;k++){
          const a=start+row*span+k;quad(a,a+1,a+span+1,a+span)
        }
        const lip=this.positions.length/3
        for(let k=first;k<=last;k++){
          const {x,y,z}=face(k,0,side),endU=s+(x-left)*grainScale/435
          put(x,y,z,endU,t,tint*.94,warmth,0,silver*.46,1)
          put(x,y+1.3,1,endU,t-z/545,tint*.88,warmth,0,silver*.46,1)
        }
        for(let k=0;k<span-1;k++)quad(lip+2*k,lip+2*k+1,lip+2*k+3,lip+2*k+2)
        if(!broken)return
        // A pair of inward-facing cheeks gives the gap a real depth visible
        // from the oblique camera. Each meets the cut lip at the bottom.
        const cheek=this.positions.length/3
        for(const f of rows.filter(value=>value<=checkLength)){
          const {x,y,z}=face(seam,f,side),grainU=s+(x-left)*grainScale/435
          put(x,y,z,grainU,t+f*h/545,tint*.80,warmth+.045,f*h,silver*.28,2)
          put(x,y+(1-f/checkLength)*1.3,1,grainU+(z-1)/435,t+f*h/545,tint*.70,warmth+.045,f*h,silver*.28,2)
          const j=this.positions.length/3-4
          if(j<cheek)continue
          if(side<0)quad(j,j+1,j+3,j+2);else quad(j,j+2,j+3,j+1)
        }
      }
      if(broken){
        panel(0,seam,-1);panel(seam,segments,1)
        // The next course closes the mouth. Behind the rest of a deep check
        // the sheathing is just under the cedar, even in a grazing view.
        const backing=this.positions.length/3
        for(const f of rows.filter(value=>value<=checkLength)){
          const a=face(seam,f,-1),b=face(seam,f,1)
          for(const x of [a.x-1,b.x+1]){
            put(x,a.y+.5,.65,s+(x-left)/435,t+f*h/545+.32,tint*.67,warmth,f*h,silver*.18,3)
          }
          const j=this.positions.length/3-4
          if(j>=backing)quad(j,j+1,j+3,j+2)
        }
      }
      else panel(0,segments,0)
      if(close)for(const k of [0,segments]){
        const a=face(k,0),b=face(k,1),j=this.positions.length/3
        for(const q of [a,b]){
          put(q.x,q.y,q.z,s+k*w*grainScale/(segments*435),t+(q.y-bottom)/545,tint*.90,warmth,240,silver*.60)
          put(q.x,q.y,0,s+k*w*grainScale/(segments*435)+.015,t+(q.y-bottom)/545,tint*.84,warmth,240,silver*.60)
        }
        if(k===0)quad(j,j+2,j+3,j+1);else quad(j,j+1,j+3,j+2)
      }
      if(dampWall&&origin[1]+bottom<880)this.footings.push({
        x:origin[0]+mid*u[0],z:origin[2]+mid*u[2],start:firstVertex,end:this.positions.length/3
      })
    }
    for(let y=0,row=0;y<high;y+=course,row++){
      const top=Math.min(high,y+course+14),inset=options.gable?Math.max(0,(y+origin[1]-spring)*span/(2*(crown-spring))):0
      const min=options.shed?Math.max(0,span*(y+origin[1]-options.shed[0])/(options.shed[1]-options.shed[0])):inset,max=span-inset
      const holes=(options.openings??[]).filter(([,lo,,hi])=>y<hi&&top>lo)
      let x=min-(row%2?83:0)-rand()*46
      while(x<max){
        const next=x+122+rand()*122
        let runs:Opening[]=[[Math.max(min,x)+1.2,y,Math.min(max,next)-1.3,top]]
        for(const [low,base,highX,head] of holes){
          runs=runs.flatMap(([a,lo,b,hi])=>{
            if(b<=low||a>=highX||lo>=head||hi<=base)return [[a,lo,b,hi]]
            const pieces:Opening[]=[]
            if(a<low)pieces.push([a,lo,low,hi]);if(b>highX)pieces.push([highX,lo,b,hi])
            if(lo<base)pieces.push([Math.max(a,low),lo,Math.min(b,highX),base])
            if(hi>head)pieces.push([Math.max(a,low),head,Math.min(b,highX),hi])
            return pieces
          })
        }
        for(const [a,lo,b,hi] of runs)shake(a,lo,b-a,hi-lo)
        x=next
      }
    }
  }

  geometry(){
    for(const f of this.footings){
      const ground=coastGroundHeight(f.x,f.z)
      for(let i=f.start;i<f.end;i++)this.weathering[4*i+3]=this.positions[3*i+1]-ground
    }
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(this.positions,3))
    geo.setAttribute('uv',new T.Float32BufferAttribute(this.texcoords,2))
    geo.setAttribute('color',new T.Float32BufferAttribute(this.tones,3))
    geo.setAttribute('shakeWeather',new T.Float32BufferAttribute(this.weathering,4))
    geo.setAttribute('shakeDrain',new T.Float32BufferAttribute(this.drainage,4))
    geo.setAttribute('shakePatina',new T.Float32BufferAttribute(this.patina,3))
    geo.setAttribute('shakeSection',new T.Uint8BufferAttribute(this.sections,3))
    geo.setIndex(this.indices);geo.computeVertexNormals();geo.computeBoundingSphere()
    return geo
  }
}

function roofSlab(parent:T.Group,material:T.Material,a:number,b:number,zFront:number,zBack:number,
    yA:number,yB:number,thickness:number){
  // Square-cut the rafter ends vertically so the sloping rake and level
  // fascia meet on one plumb face at the exposed corner.
  const length=Math.hypot(b-a,yB-yA),dx=(b-a)/length,dy=(yB-yA)/length
  const g=new T.BoxGeometry(b-a,thickness,zFront-zBack)
  const p=g.getAttribute('position'),uv=g.getAttribute('uv'),n=g.getAttribute('normal')
  for(let i=0;i<p.count;i++){
    const q=p.getX(i)/(b-a)+.5
    const y=p.getY(i)+T.MathUtils.lerp(yA,yB,q)-thickness/2,z=p.getZ(i)+(zFront+zBack)/2
    const x=T.MathUtils.lerp(a,b,q)
    uv.setXY(i,(Math.abs(n.getY(i))>.6?z:y)/435,(x*dx+y*dy)/545)
    p.setXYZ(i,x,y,z)
  }
  g.computeVertexNormals();parent.add(new T.Mesh(g,material))
}

function millwork(parent:T.Group,m:StationMaterials,x:number,y:number,z:number,w:number,h:number,d:number,r=3,stock=m.joinery){
  const mesh=bevelBox(parent,stock,x,y,z,w,h,d,r)
  const p=mesh.geometry.getAttribute('position'),n=mesh.geometry.getAttribute('normal'),uv=mesh.geometry.getAttribute('uv')
  // Longitudinal fibres follow the stock through the head, jambs and return.
  const axis=w>h&&w>d?0:h>d?1:2
  const cutEnd=stock===m.sillWood?new Float32Array(p.count):undefined
  for(let i=0;i<p.count;i++){
    const endNormal=Math.abs(axis===0?n.getX(i):axis===1?n.getY(i):n.getZ(i))
    if(cutEnd)cutEnd[i]=T.MathUtils.smoothstep(endNormal,.60,.96)
    if(endNormal>.70){
      const cross=axis===0?p.getZ(i):p.getX(i),depth=axis===1?p.getZ(i):p.getY(i)
      uv.setXY(i,cross/435+z/585,depth/545+(x+y)/975)
      continue
    }
    const cross=axis===0?(Math.abs(n.getY(i))>.6?p.getZ(i):p.getY(i)):
      axis===1?(Math.abs(n.getZ(i))>.6?p.getX(i):p.getZ(i)):(Math.abs(n.getX(i))>.6?p.getY(i):p.getX(i))
    const along=axis===0?p.getX(i):axis===1?p.getY(i):p.getZ(i)
    uv.setXY(i,cross/435+z/585,along/545+(x+y)/975)
  }
  if(cutEnd)mesh.geometry.setAttribute('cutEnd',new T.BufferAttribute(cutEnd,1))
  return mesh
}

// The boxed eave has a weathered fascia, a recessed boarded soffit and a
// narrow bed moulding against the siding. Their profiles really occlude the sky.
function sideEave(parent:T.Group,m:StationMaterials,west:boolean,edgeY:number){
  const outside=west?-1:1,wall=west?0:width
  const at=(distance:number)=>wall+outside*distance
  const front=roofFront+4,back=-length-214
  millwork(parent,m,at(23),edgeY-62,(front+back)/2,39,33,front-back,3,m.eaveWood)
  const joints=[front,-2130,-5310,-7930,back]
  for(let i=1;i<joints.length;i++){
    const a=joints[i-1],b=joints[i],z=(a+b)/2
    millwork(parent,m,at(221),edgeY-44,z,52,86,a-b-2,2.7,m.eaveWood)
  }
  for(let course=0;course<2;course++){
    const distance=63+course*93
    const seams=course===0?[front,-1250,-4360,-7450,back]:[front,-2700,-6030,-8410,back]
    for(let i=1;i<seams.length;i++){
      const a=seams[i-1],b=seams[i]
      const board=millwork(parent,m,at(distance),edgeY-53-distance*.055,(a+b)/2,94,16,a-b-2.4,1.8,m.eaveWood)
      board.rotation.z=-outside*.055
    }
  }
  // Close each gable return behind its rake board. The raking top hides
  // the end grain of the horizontal soffit when seen from the boat doors.
  for(const z of [front,back]){
    const seam=edgeY+36,top=eave-53,knee=top-seam
    const boards:[number,number][][]=[
      [[0,edgeY-62],[239,edgeY-73],[239,top-239],[knee+.7,seam-.7],[0,seam-.7]],
      [[0,seam+.7],[knee-.7,seam+.7],[0,top]]
    ]
    for(const [i,outline] of boards.entries()){
      const shape=new T.Shape(outline.map(([d,y])=>new T.Vector2(at(d),y)))
      const g=new T.ExtrudeGeometry(shape,{depth:23.8,bevelEnabled:true,bevelSize:.65,bevelThickness:.6,bevelSegments:1})
      g.translate(0,0,z-12)
      const p=g.getAttribute('position'),uv=g.getAttribute('uv')
      for(let k=0;k<p.count;k++)uv.setXY(k,p.getY(k)/435+i*.31,Math.abs(p.getX(k)-wall)/545+z/794+i*.81)
      parent.add(new T.Mesh(g,m.eaveWood))
    }
    for(const [depth,y] of [[32,seam-51],[166,seam-63],[32,seam+28],[75,seam+23]]){
      const nail=new T.Mesh(new T.CylinderGeometry(2.6,2.95,1.3,10),m.iron)
      nail.rotation.x=Math.PI/2;nail.position.set(at(depth),y,z+(z===front?12.6:-12.8));parent.add(nail)
    }
  }
}

// Fitted interior stock uses longitudinal grain and a separate, non-overlapping
// light chart. Each board has six islands, including both ends and the underside.
function interiorBoard(parent:T.Group,m:StationMaterials,x:number,y:number,z:number,w:number,h:number,d:number){
  const timber=box(parent,m.loftWood,x,y,z,w,h,d)
  const geo=timber.geometry,{uv,position,normal}=geo.attributes
  const chart=uv.clone(),stock=m.loftWood.userData
  const start:number=stock.nextIsland??0
  stock.nextIsland=start+6
  if(stock.nextIsland>loftChart.grid**2)throw new Error('Interior daylight chart is full')
  const tile=loftChart.size/loftChart.grid
  for(let i=0;i<uv.count;i++){
    const id=start+Math.floor(i/4),remap=(tile-loftChart.gutter*2)
    chart.setXY(i,((id%loftChart.grid)*tile+loftChart.gutter+uv.getX(i)*remap)/loftChart.size,
      (Math.floor(id/loftChart.grid)*tile+loftChart.gutter+uv.getY(i)*remap)/loftChart.size)
    const X=position.getX(i),Y=position.getY(i),Z=position.getZ(i)
    const along=w>=h&&w>=d?X:h>=d?Y:Z
    const cross=Math.abs(normal.getX(i))>.5?(h>=d?Z:Y):Math.abs(normal.getY(i))>.5?(w>=d?Z:X):(w>=h?Y:X)
    uv.setXY(i,cross/460+.137*start,along/760+.083*start)
  }
  geo.setAttribute('loftUV',chart)
  return timber
}

function gableInterior(parent:T.Group,m:StationMaterials,gable:T.Shape,holes:Opening[]){
  const back=-1810
  const core=new T.Mesh(new T.ExtrudeGeometry(gable,{depth:length-405+back,bevelEnabled:false}),m.substrate)
  core.position.z=-length+405;parent.add(core)
  const sheathing=gable.clone()
  for(const [left,bottom,right,top] of holes){
    const cut=new T.Path()
    cut.moveTo(left,bottom);cut.lineTo(left,top);cut.lineTo(right,top);cut.lineTo(right,bottom);cut.closePath()
    sheathing.holes.push(cut)
  }
  const front=new T.Mesh(new T.ExtrudeGeometry(sheathing,{depth:26,bevelEnabled:false}),m.substrate)
  front.position.z=-101;parent.add(front)
  // The two sashes and the small attic light open into the same closed loft.
  // One bent behind them carries a tie and a diagonal brace in real depth.
  interiorBoard(parent,m,3500,3700,back/2,6060,86,-back)
  for(let i=0;i<14;i++){
    const x=1745+i*265,top=ridge-Math.abs(x-width/2)-163
    interiorBoard(parent,m,x,(top+3710)/2,back+21,263,top-3710,38)
  }
  interiorBoard(parent,m,3500,5070,-910,3460,156,144)
  interiorBoard(parent,m,4320,4700,-948,155,1920,156)
  const dx=1480,dy=1230
  interiorBoard(parent,m,3650,4510,-825,148,Math.hypot(dx,dy),144).rotation.z=-Math.atan2(dx,dy)
  interiorBoard(parent,m,3500,5940,-1380,1310,112,124)
  interiorBoard(parent,m,3480,6165,-1400,94,550,115)
}

function pane(parent:T.Group,m:StationMaterials,x:number,y:number,z:number,w:number,h:number,cols=2,rows=2,pattern=0,openCab=false,glazing=m.glass,firstLight=0){
  if(!openCab&&glazing!==m.upperGlass){
    box(parent,m.room,x,y,z-235,w+40,h+40,16)
    millwork(parent,m,x-w*.19,y+h*.37,z-206,w*.61,56,44,2,m.insideWood)
    millwork(parent,m,x+w*(pattern%2?.24:-.30),y,z-203,38,h,52,2,m.insideWood)
    if(pattern%2===0)millwork(parent,m,x+w*.15,y-h*.32,z-194,w*.54,48,65,2,m.lining)
  }
  for(const dx of [-w/2,w/2])box(parent,m.insideWood,x+dx,y,z-71,49,h+42,213)
  for(const dy of [-h/2,h/2])box(parent,m.insideWood,x,y+dy,z-71,w+43,49,213)
  const pw=(w-32)/cols,ph=(h-32)/rows
  for(let row=0;row<rows;row++)for(let col=0;col<cols;col++){
    const sheet=new T.PlaneGeometry(pw,ph)
    if(glazing===m.westGlass||glazing===m.upperGlass){
      const id=firstLight+row*cols+col
      const cell=glazing===m.westGlass?[col,row]:[id%upperWindows.cols,Math.floor(id/upperWindows.cols)]
      sheet.setAttribute('windowCell',new T.Float32BufferAttribute([...cell,...cell,...cell,...cell],2))
    }
    const glass=new T.Mesh(sheet,glazing)
    glass.position.set(x+(col+.5-cols/2)*pw,y+(row+.5-rows/2)*ph,z-41)
    glass.rotation.set(.012*Math.sin(pattern+row*2.3+col),.016*Math.sin(pattern*2+col+row*.4),0)
    parent.add(glass)
  }
  const sash=(a:number,b:number,c:number,width:number,height:number,depth:number,id:number,outer:boolean)=>{
    if(openCab)return lookoutBoard(parent,m,a,b,c,width,height,depth,101*pattern+id,
      {exposure:outer?.81:.48,nails:outer})
    const bevel=width>height?(outer?1.5:1.8):(outer?1.7:1.6)
    return millwork(parent,m,a,b,c,width,height,depth,bevel,m.sash)
  }
  for(const dx of [-w/2,w/2])sash(x+dx,y,z+24,73,h+110,42,dx<0?12:15,true)
  for(const dy of [-h/2,h/2])sash(x,y+dy,z+26,w+119,72,42,dy<0?29:31,true)
  const sill=openCab?lookoutBoard(parent,m,x,y-h/2-22,z+37,w+150,46,114,53+pattern*91,{exposure:1.22}):
    millwork(parent,m,x,y-h/2-22,z+37,w+150,46,114,2.6,m.sillWood)
  sill.rotation.x=.072
  if(!openCab){
    const head=millwork(parent,m,x,y+h/2+47,z+49,w+165,37,133)
    head.rotation.x=.085
    box(parent,m.insideWood,x,y-h/2-52,z+36,w+57,30,68)
    if(rows===3){
      millwork(parent,m,x,y-h/2-41,z+86,w+138,12,14,1.6,m.sillWood)
    }
  }
  for(let i=1;i<cols;i++)sash(x+w*(i/cols-.5),y,z-28,24,h-46,26,67+i,false)
  for(let j=1;j<rows;j++)sash(x,y+h*(j/rows-.5),z-27,w-42,28,27,79+j,false)
}

function fastener(parent:T.Group,m:T.Material,x:number,y:number,z:number,r:number){
  const rings=[[0,-2],[r*.82,-2],[r,-.7],[r*.97,.7],[r*.72,2.1],[r*.28,2.9],[0,3]]
  const mesh=new T.Mesh(new T.LatheGeometry(rings.map(([rx,h])=>new T.Vector2(rx,h)),10),m)
  mesh.rotation.x=Math.PI/2;mesh.position.set(x,y,z);parent.add(mesh)
}

function doorHinge(parent:T.Group,m:StationMaterials,left:number,y:number,sign:number){
  const g=new T.BufferGeometry(),p:number[]=[],indices:number[]=[]
  const profile=[[0,30],[35,30],[42,29],[48,29],[63,26],[70,25],[81,23],[155,20],[255,16],[364,13],[399,13],[426,8],[449,1]]
  const reach=y===2160?1:1.55
  // A forged strap makes two short bends over the stile. Sample both bends
  // through the strip, keeping the long part supported on the planking.
  for(let i=0;i<profile.length;i++){
    const [x,w]=profile[i],z=-26*T.MathUtils.smoothstep(x,40,70)
    const along=x*sign*reach
    p.push(along,-w,z+5.4,along,0,z+7.6,along,w,z+5.3,along,w,z,along,-w,z)
    if(i===0)continue
    for(let j=0;j<5;j++){
      const a=(i-1)*5+j,b=(i-1)*5+(j+1)%5
      indices.push(a,a+5,b+5,a,b+5,b)
    }
  }
  const end=p.length/3-5
  for(let k=1;k<4;k++)indices.push(0,k,k+1,end,end+k+1,end+k)
  if(sign<0)for(let i=0;i<indices.length;i+=3)[indices[i+1],indices[i+2]]=[indices[i+2],indices[i+1]]
  g.setAttribute('position',new T.Float32BufferAttribute(p,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(p.length/3*2),2))
  g.setIndex(indices);g.computeVertexNormals()
  const strap=new T.Mesh(g,m.iron)
  strap.position.set(left,y,89);parent.add(strap)
  bevelBox(parent,m.iron,left-29*sign,y,95,44,100,12,1.2)
  const axle=left+sign
  const turn=(material:T.Material,profile:number[][])=>{
    const geometry=new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r,h)),24)
    if(material===m.pivot){
      // Preserve the turned section in millimetres after baking the doors
      // into world space. The shaft and the raised head share one material.
      const positions=geometry.getAttribute('position'),section=[]
      for(let i=0;i<positions.count;i++)
        section.push(Math.hypot(positions.getX(i),positions.getZ(i)),positions.getY(i))
      geometry.setAttribute('pinSection',new T.Float32BufferAttribute(section,2))
    }
    const piece=new T.Mesh(geometry,material)
    piece.position.set(axle,y,109);parent.add(piece)
  }
  turn(m.pivot,[[0,-49],[7,-49],[7.8,-47],[7.8,44],[13.8,44.7],[14.5,47.4],[13,50],[7,51.5],[0,51.5]])
  for(const [base,tip,side] of [[-44,-16,-1],[-14,14,1],[16,44,-1]]){
    turn(m.iron,[[7.85,base],[11.3,base],[12.3,base+1.4],[12.3,tip-1.2],[11.5,tip],[7.85,tip]])
    bevelBox(parent,m.iron,axle+side*sign*9,y+(base+tip)/2,100,17,tip-base-2,12,1.2)
  }
  for(const [dx,dy,r] of [[26,0,9],[104,0,8],[213,0,7],[365,0,6],[-29,-35,7],[-29,35,7]]){
    const front=dx<0?101:89-26*T.MathUtils.smoothstep(dx,40,70)+7.6
    fastener(parent,m.bolt,left+dx*sign*(dx>0?reach:1),y+dy,front+.1,r)
  }
}

function boatDoors(parent:T.Group,m:StationMaterials,shakes:ShakeSkin){
  const left=640,right=6360,floor=88,top=2960
  box(parent,m.substrate,(right+left)/2,(top+floor)/2,7,right-left+180,top-floor+90,74)
  const random=randomSequence(537)
  const pier=170,bayWidth=(right-left-pier)/2,leafWidth=bayWidth/2
  parent.add(boatSill(left,left+bayWidth,true,m.sill),boatSill(right-bayWidth,right,false,m.sill))
  // Splash reaches neighbouring planks unequally. Keep the height and split
  // tied to a particular board even when the model or camera rotates.
  function paintWear(x:number,seed:number){
    const patches=[[1490,300,1],[2860,210,.59],[3740,194,.71],[5450,298,.78],[6200,142,.51]]
    const damp=Math.max(...patches.map(([at,r,g])=>g*Math.exp(-(((x-at)/r)**2))))
    return [9+25*seed+182*damp*(.46+.85*seed),12+Math.pow(seed,2)*142+damp*(92+138*seed)]
  }
  for(let leaf=0;leaf<4;leaf++){
    const start=left+leaf*leafWidth+(leaf>=2?pier:0),count=10,board=leafWidth/count
    for(let b=0;b<count;b++){
      const bottom=floor+random()*8,w=board-2.4,h=top-bottom
      // Sample enough heights to resolve the few centimetres of paint
      // protected beneath each rail, including in the diffuse bake.
      const geo=new T.BoxGeometry(w,h,31,1,64,1)
      const p=geo.getAttribute('position'),uv=geo.getAttribute('uv'),s=random()*5,t=random()*1.4,stock:number[]=[]
      const x=start+(b+.5)*board,loss=paintWear(x,s%1),wear:number[]=[],dose:number[]=[]
      for(let i=0;i<p.count;i++){
        uv.setXY(i,s+p.getX(i)/435,t+p.getY(i)/545)
        stock.push(p.getX(i)*2/w,s%1,0)
        wear.push(...loss)
        dose.push(oxideExposure(s%1,x,(top+bottom)/2+p.getY(i),'board'))
      }
      geo.setAttribute('paintStock',new T.Float32BufferAttribute(stock,3))
      geo.setAttribute('paintWear',new T.Float32BufferAttribute(wear,2))
      geo.setAttribute('oxideDose',new T.Float32BufferAttribute(dose,1))
      const mesh=new T.Mesh(geo,m.door);mesh.position.set(x,(top+bottom)/2,43+random()*5)
      parent.add(mesh)
    }
    function moulding(x:number,y:number,w:number,h:number,depth:number,horizontal:boolean){
      const lowRail=horizontal&&y<250
      const g=new T.BoxGeometry(w,h,depth,lowRail?96:1,horizontal?4:32,1),p=g.getAttribute('position'),uv=g.getAttribute('uv')
      const normal=g.getAttribute('normal')
      const s=random()*3,t=random()*3,stock:number[]=[],wear:number[]=[],dose:number[]=[],loss=paintWear(x,s%1)
      const weather=randomSequence(Math.round(x)*73)
      const spalls=Array.from({length:lowRail?9:0},()=>({at:(weather()-.5)*w,r:8+22*weather(),depth:2+6*weather()}))
      for(let i=0;i<p.count;i++){
        if(horizontal){
          const row=Math.round(4*(p.getY(i)/h+.5))
          const front=p.getZ(i)>0
          p.setY(i,([0,.12,.5,.87,1][row]-.5)*h)
          if(front)p.setZ(i,p.getZ(i)-(row===4?19:row===0?10:0))
          if(lowRail&&row<=1&&front){
            const lx=p.getX(i)
            const chip=Math.max(...spalls.map(s=>s.depth*Math.max(0,1-Math.abs(lx-s.at)/s.r)))
            p.setY(i,p.getY(i)+chip*(row===0?1:.12))
            p.setZ(i,p.getZ(i)-chip*(row===0?.76:.14))
          }
        }
        let across=horizontal?p.getY(i):p.getX(i),along=horizontal?p.getX(i):p.getY(i)
        // Carry the stock around the depth of the top bevel and the end grain.
        if(horizontal&&Math.abs(normal.getY(i))>.5)across+=normal.getY(i)*(depth/2-p.getZ(i))
        if(horizontal&&Math.abs(normal.getX(i))>.5)along+=normal.getX(i)*(depth/2-p.getZ(i))
        if(!horizontal&&Math.abs(normal.getX(i))>.5)across+=normal.getX(i)*(depth/2-p.getZ(i))
        uv.setXY(i,s+across/435,t+along/545)
        stock.push(horizontal?p.getY(i)*2/h:p.getX(i)*2/w,s%1,horizontal?1:2)
        wear.push(...loss)
        dose.push(oxideExposure(s%1,x+p.getX(i),y+p.getY(i),horizontal?'rail':'stile'))
      }
      g.setAttribute('paintStock',new T.Float32BufferAttribute(stock,3))
      g.setAttribute('paintWear',new T.Float32BufferAttribute(wear,2))
      g.setAttribute('oxideDose',new T.Float32BufferAttribute(dose,1))
      g.computeVertexNormals()
      const rail=new T.Mesh(g,m.door);rail.position.set(x,y,69);parent.add(rail)
    }
    for(const x of [start+34,start+leafWidth-34])moulding(x,1527,65,top-floor-6,36,false)
    for(const [y,h] of doorRails)moulding(start+leafWidth/2,y,leafWidth-129,h,68,true)
  }
  box(parent,m.insideWood,3500,1523,53,pier+31,2935,147)
  box(parent,m.trim,3500,1523,85,pier-12,2937,112)
  box(parent,m.fascia,3500,2948,95,pier+54,75,166)
  for(const x of [left-62,right+62])millwork(parent,m,x,1515,34,115,2935,126,4,m.sillWood)
  millwork(parent,m,3500,3010,38,6000,114,137,4)
  for(const [start,end] of [[421,3470],[3530,6579]]){
    const mid=(start+end)/2
    millwork(parent,m,mid,3048,160,end-start-44,40,337)
    const hood=millwork(parent,m,mid,3106,153,end-start,49,412)
    hood.rotation.x=.14
    millwork(parent,m,mid,3056,348,end-start,39,37)
    millwork(parent,m,mid,3040,332,end-start-23,22,32)
    shakes.plane([start-9,3102,370],[1,0,0],[0,.139,-.990],end-start+18,395,{course:120,tone:.57})
    for(const x of [start+98,mid,end-98]){
      const shape=new T.Shape()
      shape.moveTo(0,0);shape.lineTo(0,170);shape.lineTo(237,170);shape.lineTo(237,142)
      shape.quadraticCurveTo(208,140,190,118);shape.bezierCurveTo(114,115,105,87,88,58)
      shape.quadraticCurveTo(62,24,32,22);shape.lineTo(24,0);shape.closePath()
      const corbel=new T.Mesh(new T.ExtrudeGeometry(shape,{depth:58,curveSegments:5,bevelEnabled:true,bevelSegments:1,bevelSize:2,bevelThickness:1.7}),m.lining)
      corbel.rotation.y=-Math.PI/2;corbel.position.set(x+29,2895,65);parent.add(corbel)
    }
  }
  for(const {at,sign,lower} of doorHingePosts)for(const y of doorHingeRows){
    if(lower||y!==doorHingeRows[0])doorHinge(parent,m,at,y,sign)
  }
  for(const x of [left+leafWidth-54,3500+pier/2+leafWidth-54]){
    box(parent,m.iron,x,1217,94,39,132,12)
    const r=new T.Mesh(new T.TorusGeometry(34,6,7,24),m.iron)
    r.position.set(x,1204,108);parent.add(r)
    for(const dy of [-47,47])fastener(parent,m.bolt,x,1217+dy,105,6)
    box(parent,m.iron,x+54,1390,108,238,24,10)
    for(const dx of [-7,65,129])box(parent,m.bolt,x+dx,1390,113,22,51,14)
  }
}

function tower(parent:T.Group,m:StationMaterials,shakes:ShakeSkin){
  const cx=-2100,cz=-6500,halfX=1350,halfZ=760,cut=215,top=6870
  const turn=-44*Math.PI/180,cs=Math.cos(turn),sn=Math.sin(turn)
  const corners:[number,number][]=[[-halfX+cut,halfZ],[halfX-cut,halfZ],[halfX,halfZ-cut],[halfX,-halfZ+cut],
    [halfX-cut,-halfZ],[-halfX+cut,-halfZ],[-halfX,-halfZ+cut],[-halfX,halfZ-cut]]
  const outline=corners.map(([x,z])=>[x*cs+z*sn,-x*sn+z*cs])
  for(let i=0;i<outline.length;i++){
    const [x,z]=outline[i],[nextX,nextZ]=outline[(i+1)%outline.length]
    const dx=nextX-x,dz=nextZ-z,span=Math.hypot(dx,dz),u:V=[dx/span,0,dz/span]
    const windows=(i===0||i===4)?[{y:5690,h:725,w:535},{y:1570,h:700,w:525}]:[]
    const openings:Opening[]=windows.map(({y,w,h})=>[(span-w)/2,y-h/2-65,(span+w)/2,y+h/2-65])
    // The whole shaft is clad in the same silvered cedar. Face-to-face
    // tonal changes come from the sun, sky and the overhanging lantern.
    const runoff=windows.flatMap(({y,w,h})=>sillRunoff(span/2,y-h/2-65-24,w+84,y>4000?1480:810,w/2+18))
    if(i===0)runoff.push([span*.13,top-65,148,1090,.45])
    if(i===2){
      // The covered passage meets this diagonal face. Splash darkens the
      // courses immediately above the slope, particularly at its low end.
      for(const f of [.19,.76]){
        const worldX=cx+x+dx*f,join=2000+1390*(worldX+1605)/1640-65
        runoff.push([span*f,join+300,118,390,.57])
      }
    }
    shakes.plane([cx+x,65,cz+z],u,[0,1,0],span,top-65,{course:124,tone:.93,pieceVariation:.22,openings,runoff,backgroundPatina:.36})
    const side=new T.Group()
    side.position.set(cx+(x+nextX)/2,0,cz+(z+nextZ)/2);side.rotation.y=Math.atan2(-u[2],u[0]);parent.add(side)
    // Continuous board sheathing backs the shake joints and closes the
    // mitres. Frame the openings so daylight still passes through a sash.
    let lower=30
    for(const win of [...windows].reverse()){
      const sill=win.y-win.h/2,head=win.y+win.h/2
      box(side,m.substrate,0,(sill+lower)/2,-38,span+34,sill-lower,69)
      const flank=(span-win.w)/2
      for(const s of [-1,1])box(side,m.substrate,s*(win.w+flank)/2,win.y,-38,flank+15,win.h,69)
      lower=head
    }
    box(side,m.substrate,0,(top+lower)/2,-38,span+34,top-lower,69)
    for(const {y,h,w} of windows){
      pane(side,m,0,y,0,w,h,2,2,i)
      for(const sign of [-1,1])fastener(side,m.iron,sign*(w/2+18),y-h/2-24,94,4.8)
    }
    for(const [y,w,h] of [[2520,66,44],[2590,43,30],[6480,62,59],[6740,133,105]]){
      box(side,m.trim,0,y,18,span+22,h,w)
    }
    if(span>1000)for(const x of [-span*.36,span*.36]){
      beam(side,m.fascia,[x,6470,24],[x,6900,257],66,60)
      box(side,m.insideWood,x,6890,142,78,80,274)
    }
  }
  const lantern=new T.Group();lantern.position.set(cx,0,cz);parent.add(lantern)
  const oct=(y:number,h:number,rTop:number,rBase:number,material:T.Material)=>{
    const mesh=new T.Mesh(new T.CylinderGeometry(rTop,rBase,h,8,1,false,Math.PI/8),material)
    mesh.position.y=y;lantern.add(mesh)
  }
  lantern.rotation.y=turn
  // End-to-end timbers meet around the octagon. The underboard closes the
  // narrow joints behind the mitres, including from underneath.
  const band=(y:number,h:number,rTop:number,rBase:number,seed:number,exposure:number)=>{
    oct(y,h,rTop-16,rBase-16,m.lining)
    const apothem=Math.cos(Math.PI/8),mean=(rTop+rBase)/2
    for(let i=0;i<8;i++){
      const angle=i*Math.PI/4,side=new T.Group(),rad=mean*apothem
      side.position.set(rad*Math.sin(angle),0,rad*Math.cos(angle));side.rotation.y=angle;lantern.add(side)
      lookoutBoard(side,m,0,y,-14,2*mean*Math.sin(Math.PI/8)-4.5,h,28,seed+i*19,
        {mitre:true,rake:(rTop-rBase)*apothem/h,exposure})
    }
  }
  band(6830,225,1560,1360,883,.99)
  band(6954,60,1585,1570,709,1.14)
  oct(7150,364,1490,1535,m.substrate)
  band(7332,60,1530,1510,285,1.20)
  oct(7379,36,1500,1490,m.lining)
  band(8505,100,1505,1505,491,.73)
  band(8606,117,1680,1504,360,.68)
  band(8678,58,1720,1680,741,1.17)
  const cabR=1460,dist=cabR*Math.cos(Math.PI/8)
  // The crown closes the cab above; individually fitted pine boards and
  // two head beams form its visible soffit when photographed from below.
  for(let i=-5;i<=5;i++){
    const z=i*225,half=Math.min(dist-35,dist*Math.SQRT2-Math.abs(z)-116)
    interiorBoard(lantern,m,0,8447,z,2*half,26,222)
  }
  for(const z of [-490,490])interiorBoard(lantern,m,0,8385,z,2*dist-88,96,106)
  const roofBase=8710,apex=9935,capApothem=1720*Math.cos(Math.PI/8),capRise=apex-roofBase,slope=Math.hypot(capRise,capApothem)
  for(let i=0;i<8;i++){
    const angle=i*Math.PI/4,side=new T.Group()
    side.position.set(dist*Math.sin(angle),0,dist*Math.cos(angle));side.rotation.y=angle;lantern.add(side)
    const aperture=2*cabR*Math.sin(Math.PI/8)
    pane(side,m,0,7932,0,aperture-75,1005,2,2,i,true,m.upperGlass,4*i)
    lookoutBoard(side,m,-aperture/2+12,7930,12,91,1110,123,982+i*13,{exposure:1.08})
    lookoutBoard(side,m,0,7405,9,aperture,55,58,916+i*13,{exposure:.86,nails:false})
    const bearing=angle+turn,sin=Math.sin(bearing),cos=Math.cos(bearing),u:V=[cos,0,-sin]
    const faceW=2*1540*Math.sin(Math.PI/8),d=1540*Math.cos(Math.PI/8)
    shakes.plane([cx+sin*d-u[0]*faceW/2,6980,cz+cos*d-u[2]*faceW/2],u,[0,1,0],faceW,331,
      {course:89,tone:1.03,runoff:[[faceW*.088,341,104,295,.68],[faceW*.87,337,75,192,.47]]})
    const capW=2*1720*Math.sin(Math.PI/8),v:V=[-capApothem*sin/slope,capRise/slope,-capApothem*cos/slope]
    shakes.plane([cx+sin*capApothem-u[0]*capW/2,roofBase+3,cz+cos*capApothem-u[2]*capW/2],
      u,v,capW,slope,{gable:[roofBase+3,roofBase+3+slope],course:111,tone:.65,
        runoff:[[capW*(.48+.025*Math.sin(i*4)),slope-98,59+12*(i%3),520+(i%3)*185,.79]]})
  }
  oct((roofBase+apex)/2,apex-roofBase,22,1720,m.roofEdge)
  for(let i=0;i<8;i++){
    const angle=(i+.5)*Math.PI/4
    beam(lantern,m.fascia,[1720*Math.sin(angle),roofBase+3,1720*Math.cos(angle)],[0,apex+12,0],26,24)
  }
  oct(9897,86,48,139,m.iron)
  oct(9853,11,140,150,m.iron)
  oct(9949,51,53,86,m.iron)
  oct(10011,89,19,34,m.iron)
  oct(10150,200,1,16,m.bolt)
  const ball=new T.Mesh(new T.SphereGeometry(43,12,8),m.iron)
  ball.position.y=10040;lantern.add(ball)
}

function shakeRoof(parent:T.Group,m:StationMaterials,shakes:ShakeSkin,x0:number,x1:number,z0:number,z1:number,y0:number,y1:number,tone:number){
  const across=Math.hypot(x1-x0,y1-y0),dx=(x1-x0)/across,dy=(y1-y0)/across
  const dir=dx>0?1:-1
  roofSlab(parent,m.lining,Math.min(x0,x1),Math.max(x0,x1),z0,z1,dx>0?y0:y1,dx>0?y1:y0,80)
  shakes.plane([x0,y0,dir>0?z1:z0],[0,0,dir],[dx,dy,0],z0-z1,across,{course:171,tone})
  for(const z of [z0,z1])roofSlab(parent,m.fascia,Math.min(x0,x1),Math.max(x0,x1),z+24,z-24,dx>0?y0:y1,dx>0?y1:y0,89)
}

function outbuildings(parent:T.Group,m:StationMaterials,shakes:ShakeSkin){
  const cottage=(left:number,right:number,front:number,back:number,spring:number,crown:number,windowAt=.5)=>{
    const span=right-left,mid=(left+right)/2
    box(parent,m.substrate,mid,(spring+65)/2,(front+back)/2,span-230,spring-65,front-back-290)
    const pediment=new T.Shape()
    pediment.moveTo(left,spring-32);pediment.lineTo(right,spring-32)
    pediment.lineTo(mid,crown-12);pediment.closePath()
    const sheathing=new T.Mesh(new T.ExtrudeGeometry(pediment,{depth:front-back-20,bevelEnabled:false}),m.substrate)
    sheathing.position.z=back+10;parent.add(sheathing)
    const windowX=span*windowAt
    const hole:Opening[]=[[windowX-370,910,windowX+370,1670]]
    shakes.plane([left,65,front],[1,0,0],[0,1,0],span,crown-65,{gable:[spring,crown],openings:hole,tone:.93})
    pane(parent,m,left+windowX,1355,front,740,745,2,2)
    shakes.plane([left,65,back],[0,0,1],[0,1,0],front-back,spring-65,{tone:.93})
    shakes.plane([right,65,front],[0,0,-1],[0,1,0],front-back,spring-65,{tone:.94})
    shakes.plane([right,65,back],[-1,0,0],[0,1,0],span,crown-65,{gable:[spring,crown]})
    const over=150,edge=spring-over*(crown-spring)/(span/2)
    shakeRoof(parent,m,shakes,left-over,mid,front+185,back-135,edge,crown,.48)
    shakeRoof(parent,m,shakes,right+over,mid,front+185,back-135,edge,crown,.48)
    for(const x of [left,right])box(parent,m.trim,x,spring/2,front,53,spring,68)
  }
  cottage(-4520,-1420,-8500,-12600,2030,3470)
  cottage(6330,9140,-2050,-7360,3010,5110,.78)
  // The covered passage links the tower entrance and boat hall. Its front
  // starts behind the first sash so the near corner stays open to the beach.
  const left=-1460,front=-3430,back=-9550,low=2120,high=3370
  box(parent,m.substrate,left/2,1040,(front+back)/2,-left-160,2035,front-back-200)
  const outerSashZ=-4560,outerStart=outerSashZ-back
  shakes.plane([left,65,back],[0,0,1],[0,1,0],front-back,low-65,{tone:.84,
    openings:[[outerStart-313,820,outerStart+313,1732]],runoff:sillRunoff(outerStart,790,718,710)})
  shakes.plane([left,65,front],[1,0,0],[0,1,0],-left,high-65,{shed:[low,high],tone:.96,
    openings:[[385,824,1005,1730]],runoff:sillRunoff(695,790,706,715)})
  pane(parent,m,left+695,1340,front,620,921,2,2,1)
  const outer=new T.Group();outer.rotation.y=-Math.PI/2;outer.position.set(left-34,0,outerSashZ);parent.add(outer)
  pane(outer,m,0,1340,0,625,914,2,2,1)
  shakeRoof(parent,m,shakes,left-145,35,front+150,back-125,low-120,high+20,.49)
}

export function createCoastStation(m=stationMaterials()):T.Group {
  return frameCoastStation(m)()
}

// The survey only affects the ramp grit and the wetness of the lowest siding.
// Frame the building as soon as the offline loader starts; fit those surfaces
// when the terrain worker supplies the measured heights.
export function frameCoastStation(m:StationMaterials) {
  const trim=new T.Group(),shakes=new ShakeSkin()
  box(trim,m.stone,3500,33,-length/2,width-70,70,length-60)
  box(trim,m.lining,3500,64,-length/2,width-15,40,length-12)
  box(trim,m.substrate,3500,(eave+75)/2,-length/2,width-380,eave-75,length-380)
  const gable=new T.Shape()
  gable.moveTo(0,eave);gable.lineTo(width,eave);gable.lineTo(width/2,ridge);gable.closePath()
  const frontHoles:Opening[]=[[530,0,6470,2930],[2800,3810,4200,4940],[3308,5618,3692,6272]]
  gableInterior(trim,m,gable,frontHoles.slice(1))
  const wallCourse=122
  const gableRunoff=[...sillRunoff(3500,3853-27-65,1615,690),...sillRunoff(3500,6010-321-91,460,730)]
  shakes.plane([0,65,0],[1,0,0],[0,1,0],width,ridge-65,{course:wallCourse,gable:[eave,ridge],openings:frontHoles,runoff:gableRunoff,close:(x,y)=>x<1550&&y<3400})
  shakes.plane([width,65,-length],[-1,0,0],[0,1,0],width,ridge-65,{course:wallCourse,gable:[eave,ridge]})
  const sideHoles:Opening[]=[]
  const sideDrips:Runoff[]=[]
  let pattern=0
  for(const z of [-1680,-4190,-6650]){
    const local=length+z
    sideHoles.push([local-485,1230,local+485,2445])
    sideDrips.push(...sillRunoff(local,1880-585-94,1065,pattern===0?1060:730))
    const s=new T.Group();s.position.set(0,0,z);s.rotation.y=-Math.PI/2;trim.add(s)
    pane(s,m,0,1880,0,980,1170,westWindow.cols,westWindow.rows,pattern,false,pattern===0?m.westGlass:m.glass)
    pattern++
  }
  shakes.plane([0,65,-length],[0,0,1],[0,1,0],length,eave-65,{course:wallCourse,openings:sideHoles,runoff:sideDrips,close:(s)=>s>length-2800})
  shakes.plane([width,65,0],[0,0,-1],[0,1,0],length,eave-65,{course:wallCourse})
  for(const x of [38,width-38])millwork(trim,m,x,1780,14,69,3420,55,3,m.eaveWood)
  for(const x of [12,width-12])millwork(trim,m,x,1780,-32,52,3420,76,3,m.eaveWood)
  boatDoors(trim,m,shakes)
  const slipway=new T.Group()
  trim.add(slipway)
  for(const [i,x] of [3137,3863].entries())pane(trim,m,x,4440,1,640,1095,2,3,i,false,m.upperGlass,32+6*i)
  box(trim,m.trim,3500,4440,25,79,1255,79)
  box(trim,m.trim,3500,5053,54,1590,55,118)
  box(trim,m.fascia,3500,3853,53,1615,55,131)
  pane(trim,m,3500,6010,2,376,642,1,2,1,false,m.upperGlass,44)
  const rise=(ridge-eave)/(width*.5),left=-221,right=width+221,yEdge=eave-221*rise
  const travel=Math.hypot(width/2-left,ridge-yEdge),dx=(width/2-left)/travel,dy=(ridge-yEdge)/travel
  roofSlab(trim,m.lining,left,width/2,roofFront,-length-210,yEdge,ridge,87)
  roofSlab(trim,m.lining,width/2,right,roofFront,-length-210,ridge,yEdge,87)
  const flashing:Runoff[]=[]
  for(const [chimneyX,z] of [[3450,-3830],[2640,-6760]]){
    const foot=(chimneyX-238-left)/dx
    flashing.push([z+length+210-260,foot,180,2130,.66],[z+length+210+250,foot,96,1160,.46])
  }
  shakes.plane([left,yEdge,-length-210],[0,0,1],[dx,dy,0],length+210+roofFront,travel,{course:171,tone:.66,runoff:flashing})
  shakes.plane([right,yEdge,roofFront],[0,0,-1],[-dx,dy,0],length+210+roofFront,travel,{course:171,tone:.66})
  for(const z of [roofFront,-length-210]){
    gableRake(trim,m,left-17,width/2,yEdge+8,ridge+12,z,z===roofFront)
    gableRake(trim,m,width/2,right+17,ridge+12,yEdge+8,z,z===roofFront)
  }
  sideEave(trim,m,true,yEdge)
  sideEave(trim,m,false,yEdge)
  box(trim,m.roofEdge,width/2,ridge+18,-length/2,83,49,length+465)
  tower(trim,m,shakes)
  outbuildings(trim,m,shakes)
  brickChimney(trim,m,3450,-3830,ridge-325,19)
  brickChimney(trim,m,2640,-6760,ridge-1100,23)
  return ()=>{
    slipway.add(boatLaunchRamp(m))
    const shell=batch(trim,{keepIndices:true}),skin=new T.Mesh(shakes.geometry(),m.shake)
    skin.name='coast.cedar-shakes';skin.castShadow=true;skin.receiveShadow=true;shell.add(skin)
    shell.traverse(o=>{if(o instanceof T.Mesh)coastIrradiance(o.geometry)})
    shell.name='coast.station'
    return shell
  }
}
