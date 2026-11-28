import assert from 'node:assert/strict'
import {test} from 'node:test'
import {coastRig, rigForFraming, sceneRig, swapLens} from '../src/equipment.ts'
import {coastFramings} from '../src/scenes/coast-framing.ts'
import {add, blurDiameter, frames, length, project, sub} from '../src/optics.ts'
import {filmWindow, filmToScreen} from '../src/focus-feedback.ts'
import {Box3,BufferGeometry,DataUtils,DoubleSide,Float32BufferAttribute,FrontSide,Group,MeshBasicMaterial,Raycaster,Triangle,Vector3,Vector4} from 'three'
import {createCoastStation} from '../src/scenes/coast-station.ts'
import {coastSun,coastGroundHeight,coastSand,coastGrass,coastOcean,depositedSandDepth,landwardDuneHeight,toeSandTexture,toeSurvey} from '../src/scenes/coast-land.ts'
import {coastShelter} from '../src/scenes/coast-shelter.ts'
import {marramFibreTangents} from '../src/scenes/coast-marram-light.ts'
import {cartBayCenter,cartCourse,cartGauge,pressCartRuts,boatSill,boatRamp,rampLevel} from '../src/scenes/coast-cart.ts'
import {pressCrewFootprints,settleTrafficEdges} from '../src/scenes/coast-sand-traffic.ts'
import {boatLaunchRamp} from '../src/scenes/coast-ramp.ts'
import {stationMaterials} from '../src/scenes/coast-materials.ts'
import {lookoutBoard} from '../src/scenes/coast-lookout.ts'
import {loftChart,upperWindows} from '../src/scenes/coast-window.ts'
import {brickChimney,gableRake} from '../src/scenes/coast-roof.ts'
import {patinaSpan} from '../src/scenes/coast-timber-finish.ts'
import {createScenePreset} from '../src/scenes.ts'

const presets=['wide90','standard150','long210']

test('the offshore horizon recedes with eye height on the curved water surface',()=>{
  const water=coastOcean(),earthRadius=6371000000,ray=new Raycaster()
  for(const height of [1400,3000]){
    const distance=Math.sqrt(2*earthRadius*height),dip=2*height/distance
    const eye=new Vector3(0,height-615,0)
    ray.set(eye,new Vector3(0,-.96*dip,-1).normalize())
    assert.equal(ray.intersectObject(water).length,0,'just above the horizon sees sky')
    ray.set(eye,new Vector3(0,-1.02*dip,-1).normalize())
    const hit=ray.intersectObject(water)[0]
    assert.ok(hit&&hit.distance>distance*.78&&hit.distance<distance,'just below the horizon sees real water')
  }
})

test('the opening view includes the lookout finial, the boat doors and foreground with a level 150 mm camera',()=>{
  const standard=sceneRig('coast-station'),wide=coastRig('wide90')
  assert.equal(standard.focal,150)
  assert.equal(standard.pitch,0)
  assert.equal(standard.rear.tilt,0)
  assert.ok(standard.front.rise>0)
  function onGlass(rig,point){
    const {lens,film}=frames(rig),projection=project(point,lens,film)
    assert.ok(projection)
    return filmToScreen(filmWindow(rig,1),projection)
  }
  const finial=[-2100,10250,-6500],doorFoot=[6450,75,60],doorHead=[6450,2930,60]
  const tip=onGlass(standard,finial),foot=onGlass(standard,doorFoot),head=onGlass(standard,doorHead)
  assert.ok(tip.x>.25&&tip.x<.5&&tip.y>.025&&tip.y<.15,'leave sky above the finial')
  assert.ok(foot.x>.8&&foot.x<.97&&foot.y>.58&&foot.y<.78,'leave sand below the front doors')
  assert.ok(Math.abs(foot.x-head.x)<1e-7,'the door jamb must remain plumb')
  const wideHeight=onGlass(wide,doorFoot).y-onGlass(wide,finial).y
  assert.ok(wideHeight<.75*(foot.y-tip.y),'the dune station should show more shore around the station')
})

test('the three coastal compositions move the tripod and can photograph their named subjects',()=>{
  const stations=presets.map(id=>coastRig(id).station)
  for(let i=1;i<stations.length;i++)assert.ok(length(sub(stations[i-1],stations[i]))>1000,'distinct compositions need distinct camera positions')
  for(const id of presets){
    const rig=coastRig(id),{lens,film}=frames(rig),point=coastFramings[id].point
    const image=project(point,lens,film)
    assert.ok(image&&Math.abs(image.x)<rig.width/2&&Math.abs(image.y)<rig.height/2,id+' subject falls on the plate')
    assert.ok(blurDiameter(point,lens,film,rig)<.035,id+' subject is in focus at its preset bellows length')
  }
})

test('the launch-road plate keeps the standard lens and gives the right jamb and ramp room',()=>{
  const old=coastRig('standard150'),road=rigForFraming('coast-station','launch-road')
  assert.equal(road.focal,150);assert.equal(road.aperture,old.aperture);assert.equal(road.pitch,0)
  const mark=(r,p)=>{
    const f=frames(r);return filmToScreen(filmWindow(r,1),project(p,f.lens,f.film))
  }
  const jamb=[7000,100,0],j=mark(road,jamb),head=mark(road,[7000,3100,0])
  const toe=mark(road,[2028,rampLevel(boatRamp.workingToe),boatRamp.workingToe])
  const sill=mark(road,[2028,rampLevel(boatRamp.head),boatRamp.head])
  assert.ok(j.x<mark(old,jamb).x-.10 && j.x>.72 && Math.abs(j.x-head.x)<1e-6)
  assert.ok(toe.y>sill.y+.035 && toe.y<.72,'the slope is legible and leaves room for the approach')
  assert.ok(road.station[1]-coastGroundHeight(road.station[0],road.station[2])>1500)
})

test('the landward ridges are real dunes behind the house with open sea on the other side',()=>{
  const sand=coastSand(),water=coastOcean(),ray=new Raycaster()
  const height=(x,z)=>{
    ray.set(new Vector3(x,8000,z),new Vector3(0,-1,0))
    const hit=ray.intersectObjects(sand.children,false)[0]
    assert.ok(hit,'the bend in the beach must lie on the rendered terrain')
    assert.ok(Math.abs(hit.point.y-coastGroundHeight(x,z))<65,'relief and the rendered surface agree')
    return hit.point.y
  }
  assert.ok(height(25500,-20000)>1700)
  assert.ok(height(35000,-26400)<1050,'a blowout interrupts the near crest')
  assert.ok(height(43000,-40200)>2250,'the second ridge rises behind the interruption')
  assert.ok(height(-11000,-31000)<-900)
  assert.ok(ray.intersectObject(water)[0].point.y>-700,'the seaward sand there is submerged')
  const {lens,film}=frames(coastRig('wide90'))
  const near=project([25500,height(25500,-20000),-20000],lens,film)
  const older=project([43000,height(43000,-40200),-40200],lens,film)
  for(const p of [near,older]){
    const uv=filmToScreen(filmWindow(coastRig('wide90'),1),p)
    assert.ok(uv.x>.7&&uv.x<.98&&uv.y>.46&&uv.y<.56,'the ridges stay low on the land side of the plate')
  }
})

test('the paint on each door plank retains pigment under the middle rail',()=>{
  const door=createCoastStation().children.find(mesh=>mesh.material?.name==='Coast · painted boathouse doors')
  const ray=new Raycaster(new Vector3(),new Vector3(0,0,-1)),dose=door.geometry.getAttribute('oxideDose')
  function at(x,y){
    ray.ray.origin.set(x,y,300)
    const hit=ray.intersectObject(door)[0]
    assert.ok(hit)
    const {a,b,c}=hit.face,w=hit.barycoord
    return w.x*dose.getX(a)+w.y*dose.getX(b)+w.z*dose.getX(c)
  }
  const exposed=[]
  for(let b=1;b<9;b++){
    const x=640+(b+.5)*138.75,field=at(x,1970)
    assert.ok(at(x,1315)<field*.5)
    exposed.push(field)
  }
  assert.ok(Math.max(...exposed)-Math.min(...exposed)>.38,'adjacent boards must not share one age')
})

test('moving the whole camera and subject together leaves projection and depth of field unchanged',()=>{
  const offset=[1800,-340,2520]
  const rig=coastRig('long210'),moved={...rig,station:add(rig.station,offset)}
  const a=frames(rig),b=frames(moved),point=add(coastFramings.long210.point,[30,15,-130])
  const target=add(point,offset)
  for(const part of ['lens','film']){
    assert.ok(length(sub(b[part].o,add(a[part].o,offset)))<1e-8)
    assert.deepEqual(b[part].n,a[part].n)
  }
  const before=project(point,a.lens,a.film),after=project(target,b.lens,b.film)
  assert.ok(before&&after&&Math.hypot(after.x-before.x,after.y-before.y)<1e-8)
  assert.ok(Math.abs(blurDiameter(point,a.lens,a.film,rig)-blurDiameter(target,b.lens,b.film,moved))<1e-8)
  const swapped=swapLens(rig,'wide90')
  assert.deepEqual(swapped.station,rig.station,'changing the lens keeps the camera at the same station')
  assert.ok(length(sub(frames(swapped).lens.o,a.lens.o))<1e-8)
})

test('each focusing mark is on the first visible surface along its actual lens ray, within one millimetre',()=>{
  const {group}=createScenePreset('coast-station')
  group.updateMatrixWorld(true)
  const meshes=[]
  group.traverseVisible(o=>{if(o.isMesh&&!o.userData.opticalBackground)meshes.push(o)})
  for(const id of presets){
    const p=new Vector3(...coastFramings[id].point),origin=new Vector3(...frames(coastRig(id)).lens.o)
    const ray=new Raycaster(origin,p.clone().sub(origin).normalize())
    const front=ray.intersectObjects(meshes,false)[0]
    assert.ok(front&&front.point.distanceTo(p)<1,id+' targets a hidden surface or empty space')
  }
})

test('the projecting boat-door hood blocks direct sun on the upper shingles while lower courses see the sun',()=>{
  const building=createCoastStation()
  building.updateMatrixWorld(true)
  const ray=new Raycaster(),towardWall=new Vector3(0,0,-1)
  function sunlightAt(y){
    ray.set(new Vector3(320,y,700),towardWall)
    const wall=ray.intersectObject(building,true)[0]
    assert.ok(wall&&wall.point.z>=0&&wall.point.z<30,'measure the actual exterior shake face')
    ray.set(wall.point.clone().addScaledVector(coastSun,.1),coastSun)
    return ray.intersectObject(building,true)[0]
  }
  const canopy=sunlightAt(3000)
  assert.ok(canopy&&canopy.point.y>3030&&canopy.distance<600,'the hood should cast an eave shadow on the front wall')
  assert.equal(sunlightAt(1780),undefined,'the lower shingle must remain in direct afternoon sunlight')
})

test('the west soffit shelters the top of the wall and meets the gable return',()=>{
  const station=createCoastStation()
  station.updateMatrixWorld(true)
  const up=new Vector3(0,1,0)
  for(const x of [-100,-175,-228]){
    const hit=new Raycaster(new Vector3(x,2950,-200),up).intersectObject(station,true)[0]
    assert.ok(hit&&hit.face.normal.y<-.9&&hit.point.y>3180&&hit.point.y<3240,'the survey should see real boarding from below')
  }
  const end=new Raycaster(new Vector3(-94,3275,600),new Vector3(0,0,-1)).intersectObject(station,true)[0]
  assert.ok(end&&end.point.z>200&&end.point.z<240,'the timber return must close the exposed end at the facade')
})

test('the shelter shades its own yard and its roof shadow stays clear of both wheel tracks',()=>{
  const shelter=coastShelter()
  shelter.updateMatrixWorld(true)
  const shaded=(x,z)=>new Raycaster(new Vector3(x,coastGroundHeight(x,z)+4,z),coastSun).intersectObject(shelter,true).length>0
  for(let z=400;z<=20000;z+=350){
    const {x,normalScale}=cartCourse(z)
    for(const offset of [-cartGauge/2,0,cartGauge/2])assert.equal(shaded(x+offset/normalScale,z),false)
  }
  for(const [x,z] of [[-1600,13400],[-4100,16300],[-5900,16300]])assert.equal(shaded(x,z),false)
  assert.equal(shaded(6500,16300),true)
})

test('both foregrounds alternate sunlit sand and distant ridge shadow along the same wheel lane',()=>{
  const terrain=coastSand()
  terrain.updateMatrixWorld(true)
  const casters=terrain.children.filter(tile=>tile.castShadow)
  assert.ok(casters.length&&casters.every(tile=>tile.receiveShadow&&tile.material.shadowSide===FrontSide),
    'the open upper surface must face the sun in the live shadow pass')
  const down=new Vector3(0,-1,0)
  function sunwardHit(x,z,near=450){
    const surface=new Raycaster(new Vector3(x,6000,z),down).intersectObjects(casters)[0]
    assert.ok(surface,'the surveyed receiver belongs to the photographed sand mesh')
    // Start above the sand and ignore the first 45 cm to isolate the large
    // shadow from a lip of sand at the receiver's own heel print.
    const origin=surface.point.clone().addScaledVector(down,-4)
    return new Raycaster(origin,coastSun,near,16000).intersectObjects(casters)[0]
  }
  // The sun clears a saddle less than 40 cm away from each shaded mark.
  for(const [[x,z],[litX,litZ]] of [
    [[-5900,17700],[-5900,17320]], [[-3100,13250],[-3450,13325]]
  ]){
    assert.equal(landwardDuneHeight(x,z),0,'the receiver is on the original beach')
    const hit=sunwardHit(x,z)
    assert.ok(hit&&hit.distance>2500&&hit.distance<5000)
    assert.ok(landwardDuneHeight(hit.point.x,hit.point.z)>800,'the new ridge is the actual blocker')
    assert.equal(sunwardHit(litX,litZ),undefined)
  }
  for(const [x,z] of [[-7000,17000],[-2800,7900],[900,6100],[1850,2750]])
    assert.equal(sunwardHit(x,z),undefined,'the seaward margin and approach still see the sun')
  // The west-facing foot of the grass bank shades itself at close range.
  assert.ok(sunwardHit(-5580,6850,0)?.distance<50)
  assert.equal(sunwardHit(-4880,6850,0),undefined)
})

test('the two sand depressions displace grains at the wheel gauge and meet the worn parts of the sill',()=>{
  const back=boatRamp.workingToe+380
  const grid={size:192,step:20,left:cartCourse(back+1920).x-1920,back}
  const heights=new Float32Array(grid.size**2),deposit=new Uint8Array(heights.length).fill(250)
  const pressure=pressCartRuts(heights,deposit,grid,()=>0)
  const sill=boatSill(640,3415,true,new MeshBasicMaterial())
  function readSill(x){
    const hit=new Raycaster(new Vector3(x,500,150),new Vector3(0,-1,0)).intersectObject(sill)[0]
    assert.ok(hit)
    return hit.point.y
  }
  for(const j of [15,90,168]){
    const route=cartCourse(grid.back+(j+.5)*grid.step)
    const index=x=>j*grid.size+Math.round((x-grid.left)/grid.step-.5)
    for(const side of [-1,1]){
      const x=route.x+side*cartGauge/(2*route.normalScale)
      const k=index(x)
      assert.ok(heights[k]<-4&&pressure[k]>180&&deposit[k]<225)
      assert.ok(heights.slice(k+3,k+8).some(h=>h>1),'the wheel pushed a lip up beside the rut')
    }
    assert.equal(heights[index(route.x)],0,'the sand between the wheels keeps its relief')
  }
  assert.equal(cartCourse(160).x,cartBayCenter)
  for(const s of [-1,1])assert.ok(readSill(cartBayCenter)-readSill(cartBayCenter+s*cartGauge/2)>7)
})

test('three curved approaches merge onto the same deck without a steering kink',()=>{
  const passes=['seaward','working','landward']
  for(const pass of passes){
    for(const z of [198,2430,4170,5300]){
      const route=cartCourse(z,pass),deck=cartCourse(z)
      assert.ok(route.x===deck.x&&route.slope===deck.slope)
    }
    for(const z of [1140,5420,5940,8120,8840,9340,10150,10320,10850,11060,11270,13900,13920,14160,15140,18490]){
      const heading=(cartCourse(z+1,pass).x-cartCourse(z-1,pass).x)/2
      const {slope,normalScale}=cartCourse(z,pass)
      assert.ok(Math.abs(slope-heading)<.00006)
      assert.ok(Math.abs(Math.hypot(normalScale,normalScale*heading)-1)<.00004)
    }
  }
  const [left,middle,right]=passes.map(pass=>cartCourse(15600,pass).x)
  assert.ok(middle-left>cartGauge&&right-middle>cartGauge*.85,'the approaches separate out on the open beach')
})

test('older wheel marks fade in stretches and later footsteps interrupt the pressed sand',()=>{
  const grid={size:384,step:22,left:-7800,back:11000}
  const h=new Float32Array(grid.size**2),density=new Uint8Array(h.length).fill(250)
  const wind=(x,z)=>.56*Math.sin(x*1.13+z*.94)+.42*Math.cos(z*.73-x*1.68)
  const pressure=pressCartRuts(h,density,grid,wind)
  for(const pass of ['seaward','working','landward']){
    const depths=[]
    for(let j=30;j<320;j+=2){
      const route=cartCourse(grid.back+(j+.5)*grid.step,pass)
      const x=route.x+cartGauge/(2*route.normalScale)
      const i=Math.round((x-grid.left)/grid.step-.5)
      if(i>=0&&i<grid.size)depths.push(-h[j*grid.size+i])
    }
    assert.ok(depths.filter(d=>d<10).length>10,'some of the track fills back in')
    assert.ok(depths.filter(d=>d>24).length>15,'a surviving run still cuts a visible groove')
  }
  const before=h.slice()
  pressCrewFootprints(h,density,grid,wind,'recent')
  let inRuts=0,onShoulder=0
  for(let k=0;k<h.length;k++)if(before[k]-h[k]>8){
    if(pressure[k]>100)inRuts++
    if(pressure[k]===0)onShoulder++
  }
  assert.ok(inRuts>40&&onShoulder>200,'the same walking paths cross both a groove and untracked sand')
})

test('loose sand slumps off steep rims into depressions and leaves shallow ripples intact',()=>{
  const grid={size:90,step:20,left:cartCourse(14500).x-900,back:14500}
  const k=35*grid.size+42,h=new Float32Array(grid.size**2),d=new Uint8Array(h.length).fill(247)
  for(let i=0;i<h.length;i++)h[i]=3*Math.sin((i%grid.size)/6)
  const shallow=h.slice()
  settleTrafficEdges(h,d,grid)
  assert.deepEqual(h,shallow)
  h[k]+=93;h[k+1]-=71
  const original=h[k]-h[k+1],sum=values=>values.reduce((a,b)=>a+b,0),volume=sum(h)
  settleTrafficEdges(h,d,grid)
  assert.ok(h[k]-h[k+1]<original*.30)
  assert.ok(h[k]>0&&h[k+1]<0,'the softened depression and its lip stay on their original sides')
  assert.ok(Math.abs(sum(h)-volume)<.003,'redistribution must conserve the volume of sand')
})

test('overlapping boot soles bear on the existing bed and push a finite rim onto it',()=>{
  const grid={size:256,step:23,left:-7140,back:11800}
  const height=new Float32Array(grid.size**2),density=new Uint8Array(height.length).fill(245)
  const smoothing=new Uint8Array(height.length)
  const wind=(x,z)=>.56*Math.sin(x*1.13+z*.94)+.42*Math.cos(z*.73-x*1.68)
  pressCrewFootprints(height,density,grid,wind,'earlier',smoothing)
  const old=height.slice()
  pressCrewFootprints(height,density,grid,wind,'recent',smoothing)
  const first=height.slice()
  let cut=0,pushed=0,crossings=0,surviving=0,pressed=0
  for(let k=0;k<height.length;k++){
    const change=first[k]-old[k]
    cut+=Math.max(0,-change);pushed+=Math.max(0,change)
    if(old[k]<-7&&change<-8)crossings++
    if(old[k]<-7&&Math.abs(change)<1)surviving++
    if(change<-8&&smoothing[k]>160)pressed++
  }
  assert.ok(crossings>20&&surviving>crossings,'fresh soles cut across parts of the older trail')
  assert.ok(pushed>.18*cut&&pushed<.80*cut,'each rim draws its sand from the cut')
  assert.ok(pressed>100,'a sole smooths the short wind ripples on its bearing surface')
  pressCrewFootprints(height,density,grid,wind,'recent',smoothing)
  let repeatedCut=0
  for(let k=0;k<height.length;k++)repeatedCut+=Math.max(0,first[k]-height[k])
  assert.ok(repeatedCut<.38*cut,'a boot landing twice in the same print cannot keep digging at the original rate')
})

test('the boarding carries both wheel paths, seats into the beach and clears the outward door sweep',()=>{
  const materials=stationMaterials(),deck=boatLaunchRamp(materials),sand=coastSand()
  deck.updateMatrixWorld(true)
  const boards=deck.children.filter(mesh=>mesh.material===materials.ramp)
  const bearers=deck.children.filter(mesh=>mesh.material===materials.rampFrame)
  const under=new Raycaster(new Vector3(),new Vector3(0,1,0))
  for(const z of [2050,3040]){
    const bed=coastGroundHeight(646,z)
    under.ray.origin.set(646,bed+2,z)
    const joist=under.intersectObjects(bearers)[0]
    assert.ok(joist&&joist.face.normal.y<-.9&&joist.distance>65&&joist.distance<135,
      'wind scours a pocket under the seaward bearer between its bedded sleepers')
  }
  const ray=new Raycaster(new Vector3(),new Vector3(0,-1,0))
  function height(meshes,x,z){
    ray.ray.origin.set(x,640,z)
    return ray.intersectObjects(meshes,false)[0]?.point.y
  }
  // The front corner of a 1,360 mm leaf sweeps a circle about its hinge.
  // Beyond its maximum reach the outside ramp can stand proud of the sill.
  const swingLimitZ=109+Math.hypot(1360,65)
  for(const part of deck.children){
    const bounds=new Box3().setFromObject(part)
    if(bounds.min.z<=swingLimitZ)assert.ok(bounds.max.y<88,'every board, support and fastener within the sweep clears the door')
  }
  const nails=deck.children.filter(mesh=>mesh.material===materials.bolt)
  assert.ok(nails.length>boards.length,'each row needs fasteners')
  for(const nail of nails){
    const normal=new Vector3(0,1,0).applyQuaternion(nail.quaternion)
    const crown=nail.position.clone().addScaledVector(normal,1)
    // A projecting tip can shade a nail on a different board below it.
    ray.set(crown.clone().addScaledVector(normal,3),normal.clone().negate())
    const surface=ray.intersectObjects(boards,false)[0]
    assert.ok(surface?.face&&surface.face.normal.dot(normal)>.996,'nail heads must follow the actual sloped or cupped plank')
    assert.ok(Math.abs(crown.y-surface.point.y)<.8,'a nail must sit flush in the board')
  }
  ray.ray.direction.set(0,-1,0)
  for(const [x,z] of [[1200,490],[5160,490],[1850,1590],[6100,1550],[1850,3200]]){
    const top=height(boards,x,z)??height(boards,x,z+12)
    assert.ok(Math.abs(top-rampLevel(z))<10,'the landing, working track and outside bearing remain near their original grade')
  }
  assert.equal(height(boards,5060,3200),undefined,'the second run stops short of the working slipway')
  for(const targetZ of [400,1660,2940,3850]){
    let paired=false
    for(const dz of [0,12,24]){
      const z=targetZ+dz,route=cartCourse(z),radius=cartGauge/(2*route.normalScale)
      const centre=height(boards,route.x,z)
      const tracks=[-radius,radius].map(d=>height(boards,route.x+d,z))
      if(centre===undefined||tracks.includes(undefined))continue
      assert.ok(tracks.every(y=>centre-y>2.5&&centre-y<10),'the wheel wear must depress the wood at the real axle gauge')
      paired=true;break
    }
    assert.ok(paired,'both wheels need a board in this section')
  }
  for(const side of [-1,1]){
    const z=boatRamp.workingToe+20,route=cartCourse(z),x=route.x+side*cartGauge/(2*route.normalScale)
    assert.ok(Math.abs(height(sand.children,x,z)-(rampLevel(boatRamp.workingToe)-5.8))<23,'no step between a wheel path and the rendered sand')
  }
  const toeZ=boatRamp.workingToe-50,route=cartCourse(toeZ)
  const boardAboveSand=x=>height(boards,x,toeZ)-height(sand.children,x,toeZ)
  for(const side of [-1,1]){
    const exposed=boardAboveSand(route.x+side*cartGauge/(2*route.normalScale))
    assert.ok(exposed>1&&exposed<20,'the cart leaves a strip of wood clear at either wheel')
  }
  for(const x of [715,3110]){
    const buried=-boardAboveSand(x)
    assert.ok(buried>40&&buried<98,'blown sand laps over the quiet shoulders of the last plank')
  }
  assert.ok(-boardAboveSand(1550)>5&&-boardAboveSand(1550)<28,'a thinner tongue remains between the tracks')
  assert.equal(height(boards,1580,4021),undefined,'this ray passes through the last open joint')
  const fill=height(boards,1580,4012)-height(sand.children,1580,4021)
  assert.ok(fill>2&&fill<18,'sand reaches into the joint just below the wood')
  const grit=deck.children.find(mesh=>mesh.material===materials.grit)
  assert.ok(grit,'coarse sand at the edge of a deposit has physical relief')
  const positions=grit.geometry.attributes.position,triangles=grit.geometry.index
  assert.ok(triangles.count>=36,'a visible scattering of coarse grains must exist')
  const stride=3*Math.max(1,Math.floor(triangles.count/36))
  for(let t=0;t<triangles.count;t+=stride){
    const crown=triangles.getX(t),x=positions.getX(crown),z=positions.getZ(crown)
    const above=positions.getY(crown)-height(boards,x,z)
    assert.ok(above>=-.15&&above<2.5,'a shell or quartz grain sits on its actual board')
    if(z>boatRamp.workingToe-550){
      const route=cartCourse(z)
      assert.ok(Math.abs(Math.abs((x-route.x)*route.normalScale)-cartGauge/2)>45,'both wheel centres stay swept')
    }
  }
  const bed=toeSandTexture(),{width,height:rows,data}=bed.image
  for(const sample of [[1490,4140],[1580,4020],[4930,boatRamp.shortRunJoint],[3760,2720],[3510,1930]]){
    const i=Math.floor((sample[0]-toeSurvey.left)*width/toeSurvey.spanX)
    const j=Math.floor((sample[1]-toeSurvey.back)*rows/toeSurvey.spanZ)
    const x=toeSurvey.left+(i+.5)*toeSurvey.spanX/width,z=toeSurvey.back+(j+.5)*toeSurvey.spanZ/rows
    const index=4*(j*width+i),surface=rampLevel(z)+DataUtils.fromHalfFloat(data[index])
    assert.ok(Math.abs(surface-coastGroundHeight(x,z))<=.26,'dust shading must meet the same physical sand surface')
    assert.ok(Math.abs(DataUtils.fromHalfFloat(data[index+1])-depositedSandDepth(x,z))<.18,'the material reads the local deposit depth')
  }
  bed.dispose()
  const eye=new Vector3(...frames(coastRig('standard150')).lens.o)
  for(const z of [2300,3100,3850]){
    const rail=new Vector3(boatRamp.left,rampLevel(z),z)
    const sightline=new Raycaster(eye,rail.clone().sub(eye).normalize(),0,eye.distanceTo(rail)-60)
    assert.equal(sightline.intersectObjects(sand.children,false).length,0,'the original low tripod must see the working edge past the dune shoulder')
  }
  // Sweep the lower edge of each leaf about the actual outside hinge barrel.
  for(const [hinge,sign] of [[671,1],[3380,-1],[3620,1],[6329,-1]]){
    for(let degrees=0;degrees<=90;degrees+=3)for(let distance=-32;distance<=1360;distance+=24){
      const theta=degrees*Math.PI/180,x=hinge+sign*(distance*Math.cos(theta)+65*Math.sin(theta))
      const z=109+distance*Math.sin(theta)-65*Math.cos(theta)
      assert.ok(coastGroundHeight(x,z)<88,'sand must stay below the leaf as it opens')
    }
  }
})

test('a curved grass blade keeps its specular frame across the fibres as it bends',()=>{
  const section=new BufferGeometry()
  section.setAttribute('position',new Float32BufferAttribute([
    -1,0,0, 1,0,0, -1,14,3, 1,14,3, -1,20,14, 1,20,14
  ],3))
  section.setIndex([0,2,1,1,2,3,2,4,3,3,4,5]);section.computeVertexNormals()
  marramFibreTangents(section)
  const tangent=new Vector3(),normal=new Vector3()
  for(let i=0;i<6;i++){
    tangent.fromBufferAttribute(section.attributes.tangent,i)
    normal.fromBufferAttribute(section.attributes.normal,i)
    assert.ok(Math.abs(tangent.dot(normal))<.01&&Math.abs(tangent.x)>.99)
  }
})

test('old marram leaves keep their roots when a new sand ridge forms around a real crown',()=>{
  const x=-6060,z=16360
  assert.ok(depositedSandDepth(x,z)>45,'sediment collects where this clump grows')
  let buried=0,emerging=0
  for(const patch of coastGrass().children.filter(mesh=>mesh.material.name==='Marram · weathered straw')){
    const p=patch.geometry.attributes.position
    // Eight cross-sections of three vertices form each bent ribbon.
    for(let base=1;base<p.count;base+=24){
      if(Math.abs(p.getX(base)-x)>155||Math.abs(p.getZ(base)-z)>135)continue
      const clearance=i=>p.getY(i)-coastGroundHeight(p.getX(i),p.getZ(i))
      if(clearance(base)>=-52)continue
      buried++
      for(let i=base+3;i<base+24;i+=3){
        if(clearance(i)>5){emerging++;break}
      }
    }
  }
  assert.ok(emerging>10&&buried-emerging>5,'some straw tips emerge while shorter fallen leaves disappear into the drift')
})

test('the checked cedar butt has two lips, a recessed underlap and a closed tip',()=>{
  const wall=createCoastStation().getObjectByName('coast.cedar-shakes')
  const ray=new Raycaster(new Vector3(),new Vector3(0,0,-1))
  function depth(x,y){
    ray.ray.origin.set(x,y,150)
    const hit=ray.intersectObject(wall)[0]
    assert.ok(hit,'a timber surface must close the wall behind a check')
    return hit.point.z
  }
  // This is a visible front-elevation shake in the 210 mm door-corner view.
  for(const y of [1656,1662]){
    const inside=depth(235,y)
    assert.ok(inside>0&&inside<4,'the exposed underlap is immediately behind the lip')
    assert.ok(depth(232,y)-inside>5&&depth(239,y)-inside>5)
  }
  const tip=[232,235,238,242].map(x=>depth(x,1678))
  assert.ok(Math.max(...tip)-Math.min(...tip)<.4,'the opened fibres must rejoin above the split')
})

test('opposing straps expose their pins in the bearing gaps and their fixed rivets stand proud',()=>{
  const station=createCoastStation()
  station.updateMatrixWorld(true)
  const ray=new Raycaster(new Vector3(),new Vector3(0,0,-1))
  const front=(x,y)=>{
    ray.ray.origin.set(x,y,300)
    return ray.intersectObjects(station.children,false)[0]
  }
  for(const [axis,sign] of [[671,1],[6329,-1]]){
    const bearing=front(axis,760),gap=front(axis,745),cap=front(axis,808)
    assert.equal(bearing.object.material.name,'Coast · aged strap iron')
    assert.equal(gap.object.material.name,'Coast · burnished pivot')
    assert.equal(cap.object.material,gap.object.material)
    assert.ok(cap.point.z>bearing.point.z&&bearing.point.z-gap.point.z>4)
    const head=front(axis-30*sign,725),plate=front(axis-30*sign,716)
    assert.equal(head.object.material.name,'Coast · iron fasteners')
    assert.ok(head.point.z-plate.point.z>2&&head.point.z-plate.point.z<4)
  }
})

test('the loft brace can be focused through the gable opening independently of the sash',()=>{
  const rig=rigForFraming('coast-station','gable-loft'),lens=frames(rig).lens
  assert.deepEqual(rig.station,coastFramings.long210.station)
  const station=createCoastStation(),eye=new Vector3(...lens.o)
  const fromCamera=point=>new Raycaster(eye,new Vector3(...point).sub(eye).normalize()).intersectObjects(station.children,false)
  const frame=fromCamera([3500,4540,35])[0],through=fromCamera([3190,4380,-40])
  assert.equal(through[0].object.material.name,'Coast · upper sash glass')
  assert.equal(through[1].object.material.name,'Coast · loft and lookout framing')
  assert.ok(through[1].point.distanceTo(new Vector3(4072.4,4889.1,-753))<1)
  assert.ok(through[1].distance-through[0].distance>1000)
  const near=frame.point.toArray(),far=through[1].point.toArray()
  const bellows=point=>{
    const d=-lens.n.reduce((sum,value,i)=>sum+value*(point[i]-lens.o[i]),0)
    return Math.round(100*rig.focal*d/(d-rig.focal))/100
  }
  assert.equal(bellows(near),rig.extension)
  assert.ok(bellows(near)-bellows(far)>.7)
  for(const [point,other] of [[near,far],[far,near]]){
    const r={...rig,extension:bellows(point),aperture:5.6},f=frames(r)
    assert.ok(blurDiameter(point,f.lens,f.film,r)<.002)
    assert.ok(blurDiameter(other,f.lens,f.film,r)>.10)
  }
})

test('lookout sightlines cross two different panes or terminate on the boarded ceiling',()=>{
  const r=rigForFraming('coast-station','lookout-glass'),eye=new Vector3(...frames(r).lens.o)
  assert.deepEqual(r.station,coastFramings.standard150.station)
  const station=createCoastStation(),glass=station.children.find(o=>o.material.name==='Coast · upper sash glass')
  assert.equal(glass.material.side,DoubleSide)
  const cell=glass.geometry.getAttribute('windowCell'),ids=new Set()
  for(let i=0;i<cell.count;i++)ids.add(cell.getX(i)+upperWindows.cols*cell.getY(i))
  assert.deepEqual([...ids].sort((a,b)=>a-b),Array.from({length:46},(_,i)=>i))
  const shoot=p=>new Raycaster(eye,new Vector3(...p).sub(eye).normalize()).intersectObjects(station.children,false)
  const [front,back]=shoot([-2340,7570,-5160])
  assert.ok(front.object===glass&&back.object===glass&&back.distance-front.distance>2500)
  assert.ok(front.face.normal.dot(back.face.normal)<-.9)
  const [pane,soffit]=shoot([-2100,8050,-5700])
  assert.ok(pane.object===glass&&soffit.object.material.name==='Coast · loft and lookout framing')
  assert.ok(soffit.point.y>8300&&soffit.point.y<8460)
  const chart=soffit.object.geometry.getAttribute('loftUV'),cells=new Set()
  for(let i=0;i<chart.count;i++){
    const u=chart.getX(i)*loftChart.grid,v=chart.getY(i)*loftChart.grid
    cells.add(Math.floor(u)+loftChart.grid*Math.floor(v))
    for(const t of [u,v])assert.ok(t%1>=.0624&&t%1<=.9376,'guard band keeps sunlight on its own timber face')
  }
  assert.equal(cells.size,soffit.object.material.userData.nextIsland)
})

test('the corbelled chimney has a recessed flue and the rake joints have solid backing',()=>{
  const model=new Group(),m=stationMaterials()
  brickChimney(model,m,0,0,0,19)
  model.updateMatrixWorld(true)
  const top=19*75+53
  const down=(x,z)=>new Raycaster(new Vector3(x,top+100,z),new Vector3(0,-1,0)).intersectObjects(model.children,false)[0]
  assert.ok(top-down(0,0).point.y>=350)
  assert.ok(Math.abs(top-down(90,255).point.y)<1,'the cap must really stand above the throat')
  const upper=[],body=[]
  for(const mesh of model.children){
    const {brickSite:site,color}=mesh.geometry.attributes
    for(let i=0;i<site.count;i++){
      if(site.getW(i)<0||Math.abs(site.getZ(i))<249)continue
      const depth=site.getY(i)
      if(depth<35)upper.push(color.getX(i))
      if(depth>480&&depth<810)body.push(color.getX(i))
    }
  }
  const mean=a=>a.reduce((s,x)=>s+x,0)/a.length
  assert.ok(mean(upper)<.76*mean(body),'the exterior crown should carry more soot than the shaft')
  const rake=new Group()
  gableRake(rake,m,0,3700,3250,6950,215,true);rake.updateMatrixWorld(true)
  const cast=x=>new Raycaster(new Vector3(x,3250+x-46,500),new Vector3(0,0,-1)).intersectObjects(rake.children,true)[0]
  for(const f of [.36,.689]){
    const joint=cast(f*3700),face=cast(f*3700-95)
    assert.ok(joint&&face&&joint.distance>face.distance+18)
    assert.equal(joint.object.material,m.lining)
    assert.equal(face.object.material,m.lookout)
  }
})

test('the two registered window focuses share a tripod and transmit the rear timber through the surveyed glass',()=>{
  const rig=rigForFraming('coast-station','side-window'),building=createCoastStation()
  building.updateMatrixWorld(true)
  assert.deepEqual(rig.station,coastRig('long210').station)
  assert.deepEqual([rig.focal,rig.pitch,rig.yaw,rig.extension],[210,5.2,-16.6,218.8])
  const outer=[-45,2070,-1210],inner=[177,2210,-1974.3]
  const eye=new Vector3(...frames(rig).lens.o)
  const ray=new Raycaster(eye,new Vector3(...inner).sub(eye).normalize())
  const hits=ray.intersectObjects(building.children,false)
  assert.equal(hits[0].object.material.name,'Coast · west window glass')
  assert.equal(hits.find(hit=>!hit.object.material.transparent).object.material.name,'Coast · inner timber')
  const cells=hits[0].object.geometry.getAttribute('windowCell')
  const addresses=new Set(Array.from({length:cells.count},(_,i)=>cells.getX(i)+','+cells.getY(i)))
  assert.equal(addresses.size,6)
  for(const [extension,on,off] of [[218.80,outer,inner],[217.58,inner,outer]]){
    const setting={...rig,extension,aperture:5.6},{lens,film}=frames(setting)
    assert.ok(blurDiameter(on,lens,film,setting)<.002)
    assert.ok(blurDiameter(off,lens,film,setting)>.2)
  }
})

test('the polished crown can reflect the fixed afternoon sun into the 210 mm pupil',()=>{
  const station=createCoastStation(),rig=rigForFraming('coast-station','door-hinge')
  station.updateMatrixWorld(true)
  assert.deepEqual(rig.station,coastRig('long210').station)
  assert.deepEqual([rig.pitch,rig.yaw,rig.extension],[-10.8,-32,220.63])
  const eye=new Vector3(...frames(rig).lens.o)
  // The bright arc in the registered print, on the rolled upper shoulder.
  const look=new Vector3(674.4,808,123).sub(eye).normalize()
  const hit=new Raycaster(eye,look).intersectObjects(station.children,false)[0]
  assert.equal(hit.object.material.name,'Coast · burnished pivot')
  assert.ok(Math.hypot(hit.point.x-671,hit.point.z-109)>13)
  const half=look.clone().negate().add(coastSun).normalize()
  assert.ok(hit.normal.normalize().dot(half)>.998,'the exposed surface returns sunlight toward the pupil')
  const sunRay=new Raycaster(hit.point.clone().addScaledVector(coastSun,.2),coastSun,0,30000)
  assert.equal(sunRay.intersectObjects(station.children,false).length,0,'the door hood must not shadow the photographed rim')
})

test('both dimensions of a sawn sill end carry timber at its physical texture scale',()=>{
  const station=createCoastStation()
  const sill=station.children.find(mesh=>mesh.material?.name==='Coast · weathered window sill')
  const {position,uv,cutEnd}=sill.geometry.attributes
  const a=new Vector3(),b=new Vector3(),c=new Vector3()
  let checked=0
  for(let i=0;i<position.count;i+=3){
    const j=i+1,k=i+2
    if([i,j,k].some(index=>cutEnd.getX(index)<.999))continue
    a.fromBufferAttribute(position,i)
    b.fromBufferAttribute(position,j).sub(a)
    c.fromBufferAttribute(position,k).sub(a)
    const physical=b.cross(c).length()
    if(physical<40)continue
    const mapped=435*545*Math.abs((uv.getX(j)-uv.getX(i))*(uv.getY(k)-uv.getY(i))-
      (uv.getX(k)-uv.getX(i))*(uv.getY(j)-uv.getY(i)))
    assert.ok(mapped/physical>.97&&mapped/physical<1.03,'an end must not collapse onto a stripe of grain')
    checked++
  }
  assert.ok(checked>16)
})

test('one gable stain crosses different pieces of timber at the actual wall scale',()=>{
  const wall=createCoastStation().getObjectByName('coast.cedar-shakes')
  const ray=new Raycaster(new Vector3(),new Vector3(0,0,-1))
  let origin,firstStock,changedStock=false
  for(const [x,y] of [[2110,5140],[2440,5330],[3200,5330],[3820,5460],[2300,5460],[3200,5140]]){
    ray.ray.origin.set(x,y,300)
    const hit=ray.intersectObject(wall)[0]
    assert.ok(hit,'the survey point must fall on a visible gable shake')
    const {a,b,c}=hit.face
    const field=Triangle.getInterpolatedAttribute(wall.geometry.attributes.shakePatina,a,b,c,hit.barycoord,new Vector3())
    const offset=[field.x*patinaSpan-x,field.y*patinaSpan-y]
    origin??=offset
    assert.ok(Math.hypot(offset[0]-origin[0],offset[1]-origin[1])<.1,'the stain must remain in register within 0.1 mm')
    firstStock??=hit.uv.x-x/435
    if(Math.abs(hit.uv.x-x/435-firstStock)>.35)changedStock=true
  }
  assert.ok(changedStock,'sample more than one cut of the original cedar grain')
})

test('the lookout runoff starts at each real iron head and both heads stand just proud of the timber',()=>{
  const materials=stationMaterials(),cab=new Group()
  const rail=lookoutBoard(cab,materials,0,0,0,1080,82,34,741,{exposure:1.1})
  cab.updateMatrixWorld(true)
  const heads=cab.children.filter(mesh=>mesh.material===materials.bolt)
  assert.equal(heads.length,2)
  const ray=new Raycaster(new Vector3(),new Vector3(0,0,-1))
  for(const [i,head] of heads.entries()){
    ray.ray.origin.set(head.position.x,head.position.y,120)
    const wood=ray.intersectObject(rail)[0],iron=ray.intersectObject(head)[0]
    assert.ok(wood&&iron&&iron.distance<wood.distance&&wood.distance-iron.distance<3)
    const {a,b,c}=wood.face
    const delta=Triangle.getInterpolatedAttribute(rail.geometry.attributes.lookoutNails,a,b,c,wood.barycoord,new Vector4())
    assert.ok((i===0?Math.hypot(delta.x,delta.y):Math.hypot(delta.z,delta.w))<1,'the rust trail must start under its pin')
  }
})

test('a split ramp tip rises above its neighbour and the opening closes back into solid wood',()=>{
  const materials=stationMaterials(),ramp=boatLaunchRamp(materials)
  const planks=ramp.children.filter(mesh=>mesh.material===materials.ramp)
  const side=new Raycaster(new Vector3(),new Vector3(1,0,0))
  const top=new Raycaster(new Vector3(),new Vector3(0,-1,0))
  function readEnd(z){
    side.ray.origin.set(boatRamp.left-100,rampLevel(z)-20,z)
    const edge=side.intersectObjects(planks,false)[0]
    assert.ok(edge)
    top.ray.origin.set(edge.point.x+3,380,z)
    const crown=top.intersectObject(edge.object)[0]
    assert.ok(crown,'the cut edge should carry a top face on the same board')
    return {setback:edge.point.x-boatRamp.left,lift:crown.point.y-rampLevel(z),board:edge.object}
  }
  const lip=readEnd(3055),check=readEnd(3081),neighbour=readEnd(3250)
  assert.equal(check.board,lip.board)
  assert.notEqual(neighbour.board,lip.board)
  assert.ok(check.setback-lip.setback>200&&check.setback-lip.setback<450,'the end splits along the grain')
  assert.ok(lip.lift>18&&lip.lift-neighbour.lift>5,'the projecting lip has measurable relief')
  top.ray.origin.set(boatRamp.left+check.setback+60,380,3081)
  assert.ok(top.intersectObject(lip.board)[0],'the two lips rejoin behind the check')
})

test('the short slipway lifts off the long one, remains seated on its runners and reads at both distant tripods',()=>{
  const m=stationMaterials(),deck=boatLaunchRamp(m)
  deck.updateMatrixWorld(true)
  const boards=deck.children.filter(mesh=>mesh.material===m.ramp)
  const frame=deck.children.filter(mesh=>mesh.material===m.rampFrame)
  const ray=new Raycaster(),down=new Vector3(0,-1,0),up=new Vector3(0,1,0)
  function surface(x,z,meshes=boards){
    ray.set(new Vector3(x,500,z),down)
    const hit=ray.intersectObjects(meshes,false)[0]
    assert.ok(hit)
    return hit.point.y
  }
  for(const z of [1810,2040,2230]){
    const bearing=surface(3680,z)-surface(3680,z,frame)
    assert.ok(bearing>38&&bearing<63,'one plank thickness between its wearing face and bearer')
  }
  for(const z of [1720,2045,2160]){
    ray.set(new Vector3(3560,rampLevel(z)+3,z),up)
    const soffit=ray.intersectObjects(boards,false)[0]
    assert.ok(soffit?.face.normal.y<-.85&&soffit.point.y-rampLevel(z)>42,'an upward sightline crosses air and hits the underside')
  }
  const x=3580,z=2110,low=surface(3370,z),high=surface(x,z)
  assert.ok(high-low>155&&high-low<250)
  assert.ok(surface(3680,z)-rampLevel(z)>surface(3680,2370)-rampLevel(2370)+24,'the front boards dip past the last sleeper')
  assert.ok(Math.abs(surface(3680,1030)-rampLevel(1030))<8,'the lift tapers into the level landing')
  for(const [id,minPixels] of [['wide90',5],['standard150',10]]){
    const rig=coastRig(id),{lens,film}=frames(rig),view=filmWindow(rig,1)
    const rows=[high,low].map(y=>filmToScreen(view,project([x,y,z],lens,film)))
    assert.ok(rows.every(p=>p.x>0&&p.x<1&&p.y>0&&p.y<1))
    assert.ok((rows[1].y-rows[0].y)*853>minPixels,'the corner must be visible at 1× with the '+id+' lens')
  }
  // At 1.96 m from the doors the lifted run casts a strip onto the existing
  // approach. The same board sees clear sky toward the sun farther west.
  const shaded=surface(3250,1960),lit=surface(2900,1960)
  ray.set(new Vector3(3250,shaded+.7,1960),coastSun)
  const blocker=ray.intersectObjects(boards,false)[0]
  assert.ok(blocker&&new Box3().setFromObject(blocker.object).max.x>boatRamp.division+800
    &&blocker.point.y>shaded+80,'the caster belongs to the short run even where its lip projects beyond the old joint')
  ray.set(new Vector3(2900,lit+.7,1960),coastSun)
  assert.equal(ray.intersectObjects(boards,false).length,0)
})

test('the short run mixes broad and narrow planks of measurably different thickness',()=>{
  const m=stationMaterials(),deck=boatLaunchRamp(m),widths=[],gauges=[]
  const ray=new Raycaster(),down=new Vector3(0,-1,0),up=new Vector3(0,1,0)
  for(const plank of deck.children.filter(mesh=>mesh.material===m.ramp)){
    const box=new Box3().setFromObject(plank),x=6000
    if(box.min.x>x||box.max.x<x||box.min.z<boatRamp.landingEnd)continue
    widths.push(box.max.z-box.min.z)
    const z=(box.max.z+box.min.z)/2
    ray.set(new Vector3(x,500,z),down)
    const top=ray.intersectObject(plank)[0]
    ray.set(new Vector3(x,-580,z),up)
    const bottom=ray.intersectObject(plank)[0]
    assert.ok(top&&bottom)
    gauges.push(top.point.y-bottom.point.y)
  }
  assert.equal(widths.length,12,'the original ten courses and both salvaged toe boards')
  assert.ok(Math.max(...widths)/Math.min(...widths)>1.7,'a narrow repair and a wide weatherboard should be distinct at shooting distance')
  assert.ok(Math.max(...gauges)-Math.min(...gauges)>9&&gauges.every(mm=>mm>36&&mm<67))
})

test('a snapped plank ends in two different lips, and the two extra courses return to the beach',()=>{
  const m=stationMaterials(),deck=boatLaunchRamp(m),sand=coastSand()
  const boards=deck.children.filter(mesh=>mesh.material===m.ramp)
  const ray=new Raycaster(new Vector3(),new Vector3(0,-1,0))
  function hit(meshes,x,z){
    ray.ray.origin.set(x,500,z)
    return ray.intersectObjects(meshes,false)[0]
  }
  function course(z){return hit(boards,4300,z).object}
  const long=course(1720),short=course(1855),split=course(2015)
  assert.ok(hit([long],3480,1720)&&!hit([short],3580,1855),'a retracting board exposes at least 100 mm beside the projecting one')
  assert.ok(hit([split],3435,2040)&&!hit([split],3435,1980),'one lip has lost a piece along the grain')
  assert.ok(hit([split],3510,1980)&&hit([split],3510,2040))
  assert.ok(!hit([split],3710,2015)&&hit([split],3810,2015),'the opening goes through the plank and rejoins behind both lips')
  const cut=split.geometry.getAttribute('plankEdgeMm'),uv=split.geometry.getAttribute('uv'),grain=[]
  for(let i=0;i<cut.count;i++)if(cut.getX(i)===-3)grain.push(uv.getY(i))
  assert.ok(Math.max(...grain)-Math.min(...grain)>.32,'the exposed fibres run along the length of the split')
  const loose=hit([split],3495,1980).point.y-hit([split],3680,1980).point.y
  const seated=hit([short],3630,1855).point.y-hit([short],3680,1855).point.y
  assert.ok(loose>36&&Math.abs(seated)<10,'the loose lip lifts independently while the adjacent short board stays down')

  const near=course(2530),far=course(2740)
  assert.notEqual(near,far)
  assert.ok(!hit(boards,4300,boatRamp.otherToe+30),'clear beach beyond the last board')
  const clear=(board,x,z)=>hit([board],x,z).point.y-hit(sand.children,x,z).point.y
  assert.ok(clear(near,4300,2530)>75,'part of the inner extension still shows above the sand')
  assert.ok(clear(far,3630,2740)<-12&&clear(far,6060,2740)<-12,'real sand laps over both ends of the last cross plank')
  const centre=clear(far,4300,2740)
  assert.ok(centre>18&&centre<55,'a short length of its crown remains exposed between the drifts')
})
