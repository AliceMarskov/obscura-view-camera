import * as T from 'three'
import {boatRamp,cartCourse,cartGauge,rampLevel} from './coast-cart.ts'
import {box} from './model.ts'
import {gritOnSlipway} from './coast-loose-grit.ts'
import type {StationMaterials} from './coast-materials.ts'

// Four common landing courses, then two adjoining runs of transverse planks.
// The joists under a butt joint also carry its pair of nails.
const joists=[646,1260,1980,2700,3450,3550,4270,4990,5710,6400]
type Point=[number,number,number]
type CutFace='sawn'|'split'

// Positive reach projects into the adjoining run. A broken lip can move
// independently of its other half, but both lips meet again in solid timber.
type BoardEnd={reach:number;curl:number;skew:number;check?:{length:number;halfMouth:number;at:number;lip:number}}
const exposedEnds:Readonly<Partial<Record<number,BoardEnd>>>={
  4:{reach:-50,curl:-13,skew:18},
  5:{reach:59,curl:21,skew:-27},
  6:{reach:-95,curl:-19,skew:13},
  7:{reach:123,curl:17,skew:-29,check:{length:312,halfMouth:15,at:.66,lip:31}},
  8:{reach:46,curl:11,skew:23},
  9:{reach:-72,curl:-16,skew:-20,check:{length:162,halfMouth:10,at:.25,lip:-18}},
}
const firstToeEnd:BoardEnd={reach:31,curl:-19,skew:32,check:{length:222,halfMouth:13,at:.38,lip:14}}
const lastToeEnd:BoardEnd={reach:-87,curl:-23,skew:-24}

// The short, right-hand section has been packed up at its inside corner.
// A low seat under the two toe boards keeps their middles exposed after
// their ends have settled into the sand. It carries both the wood and nails.
const innerRunner=3680,flatRunner=5710,spliceZ=1135
const lastSleeper=boatRamp.shortRunJoint-310,frontTrimmer=boatRamp.shortRunJoint-108
const settledZ=lastSleeper+600,firstToeSeat=boatRamp.shortRunJoint+115
function rightLift(x:number,z:number){
  const smooth=T.MathUtils.smoothstep
  const across=Math.max(0,(flatRunner-x)/(flatRunner-innerRunner))
  const rise=.152*Math.max(0,Math.min(z,lastSleeper)-spliceZ)
    *T.MathUtils.clamp((settledZ-z)/(settledZ-lastSleeper),0,1)
  const seat=smooth(x,3690,4230)*(1-smooth(x,4510,5410))
  const toe=54*smooth(z,boatRamp.shortRunJoint-48,firstToeSeat)*(1-.56*smooth(z,firstToeSeat,boatRamp.otherToe))
  return rise*across**1.30+seat*toe
}

export function boatLaunchRamp(m:StationMaterials){
  const group=new T.Group()
  let state=481902
  const random=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296}
  const nail=new T.LatheGeometry([[0,-1],[4.45,-1],[4.88,-.35],[4.86,.08],[4.1,.68],[2,.97],[0,1]]
    .map(([r,h])=>new T.Vector2(r,h)),14)
  const seats:T.Vector3[]=[]
  const down=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0)),up=new T.Vector3(0,1,0)
  const {left,division,right,head,landingEnd,workingToe,shortRunJoint,otherToe}=boatRamp

  function plank(butt:number,x1:number,z0:number,z1:number,liftedEnd:number,end?:BoardEnd){
    const x0=butt-(end?.reach??0)
    const width=z1-z0,seed=random(),tint=.71+.33*random(),cup=.8+3.4*random()
    const s=random()*5,t=random()*7,phase=random()*Math.PI*2,thickness=47+6*random()
    // A few exposed ends have split along the grain. The missing sliver runs
    // through the full thickness and has a real end face on each side.
    const oldCheck=random()<.40?20+91*random():0
    const seam=.24+.49*random(),mouth=1.9+3.2*random(),leftCheck=random()<.6
    const pick=(i:number)=>{const v=Math.sin(z0*.57+butt*.078+i*71.31)*4711.81;return v-Math.floor(v)}
    const age=T.MathUtils.smoothstep((z0+z1)/2,landingEnd-60,landingEnd+510)
    const rightPanel=butt>=division&&z0>=landingEnd
    const innerEdge=rightPanel&&butt<division+80
    const supports=rightPanel?joists.filter(x=>x>division).map(x=>x===3550?innerRunner:x):joists
    const cupMm=2+10*pick(104)**1.6,twistMm=(pick(108)-.50)*22
    const offsetFromProp=((z0+z1)/2-lastSleeper-18)/105
    const nearProp=Math.exp(-offsetFromProp*offsetFromProp)
    const tipMm=3+6*pick(114)+nearProp*26,stock=.55+.88*pick(33)
    const gaugeVariation=rightPanel?age*(-7+16*pick(124)):0
    // Two older courses on the working run have raised trailing arrises.
    // The wheels have worn passages through them, and the nails retain the seats.
    const rowCentre=(z0+z1)/2
    const course=(centre:number,spread:number)=>Math.exp(-Math.pow((rowCentre-centre)/spread,2))
    const rolledLip=!rightPanel&&z0>landingEnd?31*course(2530,104)+23*course(3270,115):0
    const check=end?.check
    const splitLength=check?.length??(liftedEnd?290+155*pick(5):oldCheck)
    const splitAt=check?.at??(liftedEnd?.17+.12*pick(7):seam)
    const splitWidth=(check?.halfMouth??(liftedEnd?6+5*pick(2):mouth))/width
    const splitLeft=check?true:liftedEnd?liftedEnd<0:leftCheck
    const ends=[x0,x1].map((at,side)=>{
      const outboard=Math.min(Math.abs(at-left),Math.abs(at-right))<45
      const betweenBays=Math.abs(at-division)<45
      // A sheltered butt joint over a bearer stays fairly square. An end
      // projecting into the sand can lose a corner or a longer tongue.
      const loss=outboard?.42+.78*pick(side+92):betweenBays?.13+.49*pick(side+92)**2:.06+.16*pick(side+92)
      return {loss,retreat:6+49*pick(side+4)**1.5,corner:pick(side+64)>.5?1:0,peak:.26+.53*pick(side+18),
        twist:(pick(side+28)-.46)*34,cup:3+8*pick(side+24),wet:.24+.76*pick(side+12)}
    })
    const bands=[0,3/width,.11,.25,.42,.56,.72,.84,.94,1-3/width,1,...ends.map(e=>e.peak)]
    if(splitLength)bands.push(splitAt-splitWidth,splitAt,splitAt+splitWidth)
    if(check)bands.push(splitAt-.43*splitWidth,splitAt+.39*splitWidth,splitAt-1.6/width,splitAt+1.6/width)
    bands.sort((a,b)=>a-b)
    const midRoute=cartCourse((z0+z1)/2)
    const xs=new Set<number>([x0,x1])
    if(end)for(const mm of [5,12])xs.add(x0+mm)
    if(check)for(const mm of [35,89,149,216])xs.add(x0+check.length+mm)
    for(const run of [18,44,82,145,225,350,splitLength])if(run>0&&run<(x1-x0)/2){
      xs.add(x0+run);xs.add(x1-run)
    }
    for(let x=x0+230;x<x1;x+=230)xs.add(x)
    if(rightPanel)for(const x of [innerRunner-45,innerRunner,innerRunner+48,4270,4990,flatRunner]){
      if(x>x0&&x<x1)xs.add(x)
    }
    for(const side of [-1,1])for(const offset of [-216,-146,-74,0,74,146,216]){
      const x=midRoute.x+side*cartGauge/(2*midRoute.normalScale)+offset
      if(x>x0&&x<x1)xs.add(x)
    }
    const cuts=[...xs].sort((a,b)=>a-b)
    function wheelMark(x:number,z:number){
      const route=cartCourse(z)
      const dist=Math.abs(Math.abs((x-route.x)*route.normalScale)-cartGauge/2)
      return Math.exp(-((dist/(79+8*seed))**2))
    }
    const smooth=T.MathUtils.smoothstep
    const checkFade=(x:number)=>1-smooth(x-x0,splitLength-32,splitLength+214)
    const fibreBend=(x:number)=>1.9*Math.sin((x-x0)/73+phase)+.8*Math.sin((x-x0)/31-.4*phase)
    function damage(at:number,v:number){
      const fromLeft=at-x0<x1-at,e=ends[fromLeft?0:1],dist=Math.max(0,Math.min(at-x0,x1-at))
      const near=1-smooth(dist,0,260),tail=1-smooth(dist,0,465)
      const corner=1-smooth(Math.abs(v-e.corner),.012,.39)
      const scallop=1-smooth(Math.abs(v-e.peak),.015,.26)
      const chipped=innerEdge&&fromLeft?age*near*(6+35*pick(115))*(.21+.79*corner+.23*scallop):0
      const retreat=age*near*e.loss*(e.retreat*(.23+.77*corner)+24*scallop+4*(1+Math.sin(v*36+phase)))+chipped
      const fork=Math.max(0,1-Math.abs(v-splitAt)/splitWidth)
      const mouth=splitLength*(check?fork**(v<splitAt?1.35:.71):fork)
      const splitSide=1-smooth(v,splitAt-splitWidth,splitAt+splitWidth)
      const snapped=check&&fromLeft?near*.25*check.length*splitSide:0
      // The tip of a check ends inside solid wood. Recede the end locally;
      // the lip can lift on one side while the rest stays nailed to its joists.
      const cracked=fromLeft===splitLeft?mouth*(1-smooth(dist,0,2*splitLength+195)):0
      const lip=check?.lip??(liftedEnd?21+12*pick(47):0)
      const tongue=fromLeft===splitLeft?(1-smooth(dist,0,splitLength+78))*splitSide*lip:0
      const skew=fromLeft&&end?near*end.skew*(v-.5):0
      const finish=age*e.wet*(.64*tail+.36*near*(corner+scallop))
      const lift=age*(near*e.twist*(v-.40)+tail*e.cup*(2*v-1)**2)+tongue
      return {inset:(fromLeft?1:-1)*(retreat+cracked)+skew+snapped,lift,finish}
    }
    function point(at:number,v:number,bottom:boolean):Point{
      const u=(at-x0)/(x1-x0)
      const scar=damage(at,v),run=at-x0
      const loss=end?(1-smooth(Math.abs(v-ends[0].corner),.04,.54))*(.55+.45*pick(67)):0
      const undercut=end&&bottom?(3+13*loss)*(1-smooth(run,0,71)):0
      const x=at+scar.inset+undercut
      const retreat=age*(1-smooth(Math.min(v,1-v),.0,.25))*(v<.5?1:-1)
        *(1+4*seed+3.6*Math.sin(phase+at/146)+2.1*Math.sin(at/53+.4))*smooth(Math.abs(x-midRoute.x),770,1340)
      const fade=check?checkFade(x):0,bend=check?fibreBend(x):0
      const z=z0+v*width+1.1*Math.sin(phase+2.8*u)+.8*(2*v-1)*Math.sin(phase+6.2*u)+retreat
        +fade*bend*(1-smooth(Math.abs((v-splitAt)*width),9,32))
      const edge=v===0||v===1
      // Weather rounds off the end across the grain. Behind the through
      // split the surface closes into a shallow fissure a few millimetres wide.
      const blunt=end?(2.5+7.5*loss)*(1-smooth(run,0,15)):0
      const acrossFibre=z-(z0+width*splitAt+fade*bend)
      const fissure=fade*(1-smooth(Math.abs(acrossFibre),.65,5.2))*3.8
      const depth=bottom?thickness+gaugeVariation-(edge?1.7:0):(edge?3.2:0)+blunt+fissure
      const quiet=smooth(Math.abs((x-midRoute.x)*midRoute.normalScale),cartGauge/2+60,cartGauge/2+380)
      let bearing=Infinity
      for(const joist of supports)bearing=Math.min(bearing,Math.abs(x-joist))
      const sag=age*(.5+4.9*seed)*smooth(bearing,40,310)
      const y=rampLevel(z)-1.8+seed*3.6+cup*(2*v-1)**2+1.6*Math.sin((x-x0)/760+phase)-5.8*wheelMark(x,z)
      // Individual boards cup between fastenings. A few loose ends twist
      // above the shared rail; the landward end of each cross plank stays seated.
      const endFlex=innerEdge?.60+.40*smooth(x,x0+68,innerRunner):1
      const cupping=age*smooth(x,2930,3350)*smooth(bearing,10,158)*endFlex
        *(cupMm*(2*v-1)**2+twistMm*(v-.5))
      const tip=innerEdge?tipMm*smooth(z,1360,2130)*(1-smooth(x,x0+15,innerRunner-18))
        *(.62+.38*(pick(117)>.5?v:1-v)):0
      // The nail line is a fulcrum. A loose lip rises or falls over its own
      // projecting length. Continue the twist a little farther on one edge.
      const endWarp=end?end.curl*(1-smooth(x,x0,innerRunner-9))*(.42+.58*(end.skew>0?v:1-v)):0
      const raised=rightPanel?rightLift(x,z):0
      const scoured=smooth(Math.abs(Math.abs((x-midRoute.x)*midRoute.normalScale)-cartGauge/2),94,253)
      const lip=rolledLip*scoured*smooth(bearing,9,160)*(.28+.72*smooth(x,1350,3220))*smooth(v,.38,.94)
      return [x,y+raised+gaugeVariation+tip+endWarp+lip+quiet*(scar.lift*endFlex*smooth(bearing,8,82)-sag+cupping)-depth,z]
    }

    const positions:number[]=[],uv:number[]=[],colors:number[]=[],polish:number[]=[],edgeDistance:number[]=[],stockAge:number[]=[],indices:number[]=[]
    function add(p:Point,top:boolean,cut?:CutFace){
      const [x,y,z]=p
      const v=T.MathUtils.clamp((z-z0)/width,0,1),decay=damage(x,v).finish
      // Repeated crossings abrade a wider band than a single wheel cuts.
      // Keep some patina in the hollows of a cupped board and at its joints.
      const route=cartCourse(z),side=Math.sign(x-route.x)
      const cross=(x-route.x)*route.normalScale-side*cartGauge/2
      const wander=(19*Math.sin(z/545)+14*Math.sin(z/274+side)) * smooth(z,head,landingEnd+600)
      const breadth=99+31*seed+11*Math.sin(z/893+side)
      const traffic=top?Math.exp(-(((cross-wander)/breadth)**2)):0
      const cheek=smooth(Math.min(v,1-v)*width,0,20)
      const wear=traffic*(.55+.45*cheek)*(.71+.29*pick(63))
      positions.push(...p)
      const stockDepth=y-rampLevel(z)-(rightPanel?rightLift(x,z)+gaugeVariation:0)
      if(cut==='sawn')uv.push(s+(z-z0)/440,t+stockDepth/345)
      else uv.push(s+(z-z0+(top?0:stockDepth))/455,t+(x-x0)/685)
      const tone=tint*stock*(cut==='sawn'?.78:1)
      const exposed=tone*(1+.38*wear)+.17*wear
      colors.push(exposed*(1.035-.057*stock+.055*wear),exposed*(.97+.035*seed),exposed*(.895+.089*stock+.03*seed-.047*wear))
      polish.push(wear)
      const fade=top&&check?checkFade(x):0
      const across=top&&check?z-(z0+width*splitAt+fade*fibreBend(x)):0
      stockAge.push(Math.min(1,(cut==='split'?decay*.64:decay)+(cut==='sawn'?.24:0)),pick(17),across,fade)
      edgeDistance.push(cut==='split'?-3:cut==='sawn'?-2:top?Math.max(0,Math.min(z-z0,z1-z)):-1)
    }
    // An independent strip per edge preserves the cross-grain chamfers and
    // hard sawn ends, while normals are continuous along a board's crown.
    function strip(first:Point[],second:Point[],top:boolean,reverse:boolean,cut?:CutFace){
      const start=polish.length
      for(let i=0;i<first.length;i++){
        add(first[i],top,cut);add(second[i],top,cut)
        if(i===0)continue
        const a=start+2*(i-1)
        if(reverse)indices.push(a,a+2,a+1,a+1,a+2,a+3)
        else indices.push(a,a+1,a+2,a+1,a+3,a+2)
      }
    }
    for(let i=1;i<bands.length;i++){
      const a=bands[i-1],b=bands[i]
      strip(cuts.map(x=>point(x,a,false)),cuts.map(x=>point(x,b,false)),true,false)
      strip(cuts.map(x=>point(x,a,true)),cuts.map(x=>point(x,b,true)),false,true)
    }
    for(const v of [0,1])strip(cuts.map(x=>point(x,v,true)),cuts.map(x=>point(x,v,false)),false,v===1)
    for(const x of [x0,x1]){
      const bottom=bands.map(v=>point(x,v,true)),top=bands.map(v=>point(x,v,false))
      if(!check||x!==x0){strip(bottom,top,false,x===x0,'sawn');continue}
      // Both walls of a check expose long fibres. Split the normals and UVs
      // at the mouth and where the lips meet inside the board.
      const edges=[0,bands.indexOf(splitAt-splitWidth),bands.indexOf(splitAt),bands.indexOf(splitAt+splitWidth),bands.length-1]
      for(let i=1;i<edges.length;i++){
        const start=edges[i-1],stop=edges[i]+1
        strip(bottom.slice(start,stop),top.slice(start,stop),false,true,i===2||i===3?'split':'sawn')
      }
    }
    const geo=new T.BufferGeometry().setIndex(indices)
    geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
    geo.setAttribute('wheelPolish',new T.Float32BufferAttribute(polish,1))
    geo.setAttribute('plankEdgeMm',new T.Float32BufferAttribute(edgeDistance,1))
    geo.setAttribute('deckAge',new T.Float32BufferAttribute(stockAge,4))
    geo.computeVertexNormals()
    const timber=new T.Mesh(geo,m.ramp)
    group.add(timber)
    for(const rail of supports){
      if(rail<x0-18||rail>x1+18)continue
      const fastening=T.MathUtils.clamp(rail,x0+27,x1-27)
      const pair=rail===joists[0]||innerEdge&&rail===innerRunner||rail-x0<140||x1-rail<140
      for(const fraction of pair?[.23,.76]:[random()>.5?.28:.70]){
        const x=fastening+(random()-.5)*13
        let z=rightPanel?Math.min(z0+width*fraction,otherToe-59):z0+width*fraction
        if(check&&x<x0+check.length+70){
          const centre=z0+width*splitAt+checkFade(x)*fibreBend(x),clear=check.halfMouth+14
          if(Math.abs(z-centre)<clear)z=T.MathUtils.clamp(centre+(z<centre?-clear:clear),z0+14,z1-14)
        }
        const twist=random()*Math.PI
        down.ray.origin.set(x,300,z)
        const surface=down.intersectObject(timber)[0]
        if(surface?.face){
          const head=new T.Mesh(nail,m.bolt)
          head.quaternion.setFromUnitVectors(up,surface.face.normal)
          head.rotateY(twist)
          head.position.copy(surface.point).addScaledVector(surface.face.normal,-.72)
          seats.push(surface.point)
          group.add(head)
        }
      }
    }
  }

  function courses(begin:number,end:number,count:number,bayLeft:number,bayRight:number,landing:boolean){
    const widths=Array.from({length:count},()=>.80+.40*random())
    if(!landing&&bayLeft>division){
      // A narrow replacement between two of the original wide cross planks.
      widths[2]*=.74; widths[5]*=1.24; widths[6]*=.65; widths[8]*=1.32
    }
    const sum=widths.reduce((a,b)=>a+b)
    let near=begin
    for(let i=0;i<count;i++){
      const far=near+(end-begin)*widths[i]/sum,gap=2.4+random()*2.7
      const ends=[bayLeft+(random()-.5)*18,bayRight+(random()-.5)*16]
      if(landing)ends.splice(1,0,[2700,4270,3450,2700][i])
      else if(i===7||i===14)ends.splice(1,0,bayLeft<division?1980:4990)
      for(let j=1;j<ends.length;j++){
        const working=bayLeft<division
        const split=landing?0:working&&i===6&&j===ends.length-1?1:
          working&&i===13&&j===1?-1:!working&&i===3&&j===1?-1:0
        plank(ends[j-1]+3,ends[j]-3,near+gap,far-gap,split,!working&&!landing&&j===1?exposedEnds[i]:undefined)
      }
      near=far
    }
  }
  courses(head,landingEnd,4,left,right,true)
  courses(landingEnd,workingToe,20,left,division-9,false)
  courses(landingEnd,shortRunJoint,10,division+9,right,false)
  // Two salvaged courses laid against the old trimmer. The narrower one
  // finishes in the drift; its mounting is shared with the main slipway.
  plank(division+12,right-56,shortRunJoint+5,shortRunJoint+198,0,firstToeEnd)
  plank(division+12,right-134,shortRunJoint+207,otherToe-3,0,lastToeEnd)
  m.ramp.userData.nailSeats=seats
  const boards=group.children.filter((piece):piece is T.Mesh=>piece instanceof T.Mesh&&piece.material===m.ramp)
  group.add(gritOnSlipway(boards,m.grit))

  // The runners follow the change in pitch at the landing. Cross sleepers
  // are bedded into the graded sand; the deck bears on actual timber.
  type Level=(x:number,z:number)=>number
  function sawnSupport(x:number,from:number,to:number,w:number,bottom:Level,top:Level,sections=1){
    const geometry=new T.BoxGeometry(w,2,to-from,sections,1,1)
    const {position:p,normal,uv}=geometry.attributes
    const transverse=w>to-from
    const cut=new Float32Array(p.count)
    for(let i=0;i<p.count;i++){
      const px=x+p.getX(i),pz=(from+to)/2+p.getZ(i)
      const height=p.getY(i)>0?top(px,pz):bottom(px,pz)
      const along=transverse?px:pz,across=transverse?pz:px
      const end=Math.abs(transverse?normal.getX(i):normal.getZ(i))>.5
      const depth=height-top(px,pz)
      const cross=Math.abs(normal.getY(i))>.5?across:depth
      uv.setXY(i,(end?across:cross)/435+.32,(end?depth:along)/545+.27)
      cut[i]=end?1:0
      p.setXYZ(i,px,height,pz)
    }
    geometry.setAttribute('cutEnd',new T.BufferAttribute(cut,1))
    geometry.computeVertexNormals()
    group.add(new T.Mesh(geometry,m.rampFrame))
  }
  const rightDeck:Level=(x,z)=>rampLevel(z)+rightLift(x,z)
  for(const x of joists){
    const end=x<division?workingToe-14:otherToe-63
    for(const [a,b] of [[head,landingEnd],[landingEnd,end]]){
      if(a===landingEnd&&x>division&&x<flatRunner){
        const rail=x===3550?innerRunner:x
        const splices=[a,spliceZ,lastSleeper,shortRunJoint-48,firstToeSeat,settledZ,b]
        for(let i=1;i<splices.length;i++){
          sawnSupport(rail,splices[i-1],splices[i],104,(x,z)=>rightDeck(x,z)-153,(x,z)=>rightDeck(x,z)-50)
        }
        continue
      }
      // A weathered end-grain face where the older seaward bearer stops
      // short of the last plank. It is visible through the two scoured pockets.
      if(x===joists[0]){
        sawnSupport(x,a,b,112,(_,z)=>rampLevel(z)-160,(_,z)=>rampLevel(z)-50)
        continue
      }
      const h0=rampLevel(a),h1=rampLevel(b)
      const runner=box(group,m.lining,x,(h0+h1)/2-99,(a+b)/2,104,106,Math.hypot(b-a,h1-h0))
      runner.rotation.x=Math.atan2(h0-h1,b-a)
    }
  }
  // The old cross trimmer remains under the joint with the two toe boards.
  const trimLeft=innerRunner-55,trimRight=6455,trimWidth=trimRight-trimLeft
  sawnSupport((trimLeft+trimRight)/2,frontTrimmer,shortRunJoint-44,trimWidth,
    (x,z)=>rightDeck(x,z)-130,(x,z)=>rightDeck(x,z)-50,24)
  for(const [a,b,toe] of [[left,division,workingToe],[division,right,otherToe]]){
    for(const z of (toe===workingToe?[465,1490,2550,toe-420]:[465,1420,lastSleeper,toe-135])){
      box(group,m.lining,(a+b)/2,rampLevel(z)-198,z,b-a-46,94,134)
      if(a===division&&z>spliceZ)for(const rail of [innerRunner,4270,4990]){
        sawnSupport(rail,z-58,z+58,137,()=>rampLevel(z)-152,(x,t)=>rightDeck(x,t)-152)
      }
    }
  }
  return group
}
