import * as T from 'three'
import type {V} from '../optics.ts'
import {batch,bevelBox,box,marker,surface,turn} from './model.ts'
import {pbr} from './photographic.ts'
import {lampEnamel,lampLinen,lampSmokeGlass,lampOpalGlass} from './lamp-surfaces.ts'
import {looseTableYarns,worktableClothGeometry,worktableLinen} from './lamp-worklinen.ts'
import clothCut from './lamp-cloth.json' with {type:'json'}
import {buildLampFittings,lampBrassFocusPoint} from './lamp-fittings.ts'
import {lampWindow,windowPanes,windowSash} from './lamp-window.ts'
import {applyLampTableLight} from './lamp-table-light.ts'
import {applyLampObjectLight} from './lamp-object-light.ts'
import {applyLampReturn} from './lamp-return.ts'

const top=-177
const fittingOrigin=new T.Vector3(142,top,-640)
const fittingScale=1.47
const brassPoint=()=>lampBrassFocusPoint().multiplyScalar(fittingScale).add(fittingOrigin).toArray() as V

// These are physical locations in one set. Changing the framing directs the
// user's camera, leaving all props and the room's illumination in place.
export const lampFramings:{
  wide90:{point:V;aim:V;aperture:number}
  standard150:{point:V;aim:V;aperture:number}
  long210:{point:V;aim:V;aperture:number}
}={
  wide90:{point:[0,-60,-733],aim:[0,0,-750],aperture:22},
  standard150:{point:[-48,-59,-650],aim:[-71,-35,-705],aperture:16},
  long210:{point:brassPoint(),aim:[146,top+22,-627],aperture:11}
}

function enamelShade(room:T.Group){
  const housing=new T.Group()
  const axis=new T.Vector3(.76,.42,-.54).normalize(),radius=177
  housing.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),axis)
  housing.position.set(-251,top+radius*Math.sqrt(1-axis.y*axis.y),-673)
  housing.scale.set(1.13,1.52,1.13)
  room.add(housing)
  const green=lampEnamel(false),ivory=lampEnamel(true)
  const shape=[[156.8,0],[157.4,1.4],[157.1,2.6],[156.1,4.3],[154,7],[151.7,11.8],
    [149,17.0],[145,23],[139.5,30],[133,36.8],[124,45],[112,54.5],[95,66],[71.5,81],
    [49,95],[37,105],[34,110],[30.4,112],[28,112.4]]
  // Parameterize the meridian by millimetres of surface travel; equal UV
  // intervals on a lathe would stretch the enamel wear over the broad skirt.
  function glazedShell(material:T.Material,profile:number[][]){
    const mesh=turn(housing,material,0,0,0,profile,128),uv=mesh.geometry.getAttribute('uv')
    const distances=[0]
    for(let i=1;i<profile.length;i++){
      const [r,y]=profile[i],[r0,y0]=profile[i-1]
      distances.push(distances[i-1]+Math.hypot((r-r0)*housing.scale.x,(y-y0)*housing.scale.y))
    }
    const length=distances[profile.length-1]
    for(let i=0;i<uv.count;i++)uv.setY(i,distances[i%profile.length]/length)
  }
  glazedShell(green,shape)
  glazedShell(ivory,shape.map(([r,y])=>[r-1.85,y-2.15]).reverse())
  const rawRim=new T.MeshStandardMaterial({color:0x8a7760,roughness:.43,metalness:.6})
  turn(housing,rawRim,0,0,0,[[155,-2.15],[156,-2.53],[157.5,-2.1],[158.6,-.9],[158.8,.3],[158,1.8],[156.8,2]],144)
  const socket=surface(0x33302a,.55,.58)
  turn(housing,socket,0,0,0,[[25,110],[30,110],[31,112],[31,115],[29.4,116],[26.7,117],[26.7,129],[24.5,131]],96)
  // The interior is genuinely hollow with a visible porcelain socket and
  // screw collar at the back, rather than a pale disk painted over its mouth.
  turn(housing,ivory,0,0,0,[[17,86],[21.7,85],[23.4,87],[24.6,95],[25.1,104],[28.5,110.2]],64)
  turn(housing,socket,0,0,0,[[0,106],[15.5,104],[16.9,89],[17.8,85],[18.9,85.3]],64)
}

function fluted(parent:T.Object3D,material:T.Material,profile:number[][],ribs:number,amplitude:number,segments:number){
  const geometry=new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),segments)
  const pos=geometry.getAttribute('position'),row=profile.length
  for(let i=0;i<pos.count;i++){
    const angle=Math.floor(i/row)*Math.PI*2/segments
    const [r,y,intensity]=profile[i%row]
    const rise=intensity??1
    // Pressed glass varies along each rib. A small deviation of the surface
    // normal bends a reflected window bar even when its silhouette hardly moves.
    const drift=.12*Math.sin(2*angle+.014*y)+.085*Math.sin(5*angle-.026*y)
    const rib=(.5+.5*Math.cos(ribs*angle+drift))**2
    const flow=.48*Math.sin(3*angle+.021*y)+.26*Math.sin(7*angle-.043*y)
    const radius=r+rise*(amplitude*rib+flow)
    pos.setX(i,radius*Math.sin(angle));pos.setZ(i,radius*Math.cos(angle))
  }
  geometry.computeVertexNormals()
  // use the same smooth normal on the two coincident ends of the UV seam.
  const n=geometry.getAttribute('normal'),v=new T.Vector3(),last=row*segments
  for(let i=0;i<row;i++){
    v.fromBufferAttribute(n,i).add(new T.Vector3().fromBufferAttribute(n,last+i)).normalize()
    n.setXYZ(i,v.x,v.y,v.z);n.setXYZ(last+i,v.x,v.y,v.z)
  }
  const mesh=new T.Mesh(geometry,material);parent.add(mesh)
  return mesh
}

function glassShades(room:T.Group){
  const smoke=lampSmokeGlass()
  const tall=new T.Group();tall.position.set(154,top,-816);tall.scale.set(1.19,1.065,1.19);room.add(tall)
  // Neck and base are rolled beads. Long vertical ribs taper out before the
  // lip. Their changing normals reflect the same side window as the brass.
  fluted(tall,smoke,[[111,0,0],[117,2,0],[119,5,.1],[119.8,11,.25],[120,20,.45],[120,31,.68],
    [118,36,1],[112,42,1],[101,57,1],[89,85,1],[78,135,1],[72,191,1],[66,240,1],
    [63.5,268,.98],[61,287,.92],[55,306,.71],[45,323,.39],[36,332,.02],[36,340,0],
    [37,344,0],[39.3,344.7,0],[40.2,346.3,0],[39.6,348.2,0],[37,349,0],[34.2,347.9,0],
    [33.8,345,0],[34.1,336.2,0]],16,6.9,176)
  const opal=lampOpalGlass()
  const small=new T.Group(),a=new T.Vector3(.78,.08,.57).normalize()
  small.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),a)
  small.position.set(-26,top+81,-682);small.scale.setScalar(1.075);room.add(small)
  const ribs=17,profile=[[12,-80,0],[21,-80,.03],[30,-77,.15],[39,-72,.30],[48,-65,.5],
    [57,-55,.74],[65,-42,.9],[70,-30,1],[73,-15,1],[74,0,1],[73,15,1],[69,29,1],
    [61,44,.9],[51,55,.7],[42,62,.48],[34,66,.12],[31.5,68,0],[31.5,77,0],[34,78,0],
    [34.5,80,0],[34.3,81.5,0],[32.6,82.4,0],[29.9,81.8,0],[29.2,80,0],[29.3,71,0]]
  fluted(small,opal,profile,ribs,2.9,136)
  // Inner shell is visible through the open socket opening.
  const inner=new T.MeshStandardMaterial({color:0x848a7e,roughness:.63,side:T.BackSide})
  const cavity=profile.slice(0,17).map(([r,h,v])=>[Math.max(0,r-3.0),h,v])
  cavity.push([29.3,71,0])
  fluted(small,inner,cavity,ribs,1.7,85)
}

function lampStem(room:T.Group){
  const holder=new T.Group();holder.position.set(-95,top,-822);holder.scale.setScalar(1.08);room.add(holder)
  const wood=pbr('walnut',[114,345]);wood.color.setHex(0x8e6240);wood.roughness=.79
  const brass=surface(0x8e754c,.51,.76)
  const stem=[[0,0],[44,0],[47,2],[47,6],[44,8],[39,10],[38,12],[39,14],[40,16],[38,20],[32,21],
    [28,26],[25,34],[21,48],[18,66],[16.5,82],[17,99],[20,114],[24,124],[27,129],[28,134],
    [28,137],[25,140],[22,140.7],[23,144],[25,146],[25,149],[22,151],[19,151.8],[18,165],
    [18.5,187],[20.6,207],[23,225],[25.2,242],[25.7,256],[23,269],[18,282],[16,289],
    [16.4,298],[17.8,303],[17,307],[14.3,309],[13,314],[13,317],[17.4,319],
    [19,322],[18,326],[15.4,328],[14.1,332],[0,332]]
  turn(holder,wood,0,0,0,stem.map(([r,h])=>[r,h*1.34]),72)
  turn(holder,brass,0,440,0,[[0,0],[15,0],[16.5,2],[16.4,4],[13.5,6],[11.3,7],[11.3,18],[10.8,20],[0,20]],48)
  for(let y=449;y<=457;y+=1.7)turn(holder,brass,0,y,0,[[11,0],[11.7,.4],[11.6,.8],[11.1,.98]],48)
  const worn=surface(0x877f63,.49,.41)
  const reflector=new T.Group();reflector.position.set(-13,top+80,-836)
  reflector.rotation.x=1.28;reflector.rotation.z=.22;room.add(reflector)
  turn(reflector,worn,0,0,0,[[0,0],[24,0],[26,2],[55,10],[76,20],[83,27],[83.5,29],[82.6,30],
    [81,29],[75,23],[54,12],[24,3],[0,2.1]],80)
}

function roomAndTable(room:T.Group){
  const tableMat=pbr('walnut',[840,375]);tableMat.color.setHex(0xb6a99d)
  bevelBox(room,tableMat,0,top-20,clothCut.tableCenterZ,clothCut.tableWidth,32,clothCut.tableDepth,2)
  for(const x of [-624,624])for(const z of [-1270,-466])box(room,tableMat,x,top-397,z,42,775,52)
  const cloth=worktableLinen(),backdrop=lampLinen(0x35282b,[44,47])
  backdrop.name='lamp.backcloth';backdrop.userData.lampPaneReceiver=true
  applyLampTableLight([cloth,tableMat])
  const laidCloth=new T.Mesh(worktableClothGeometry(top),cloth)
  room.add(laidCloth);looseTableYarns(room,laidCloth)
  const curtain=new T.PlaneGeometry(2260,1140,100,33),points=curtain.getAttribute('position')
  for(let i=0;i<points.count;i++){
    const x=points.getX(i),y=points.getY(i)
    const hanging=x+.036*y+4*Math.sin(y*.008)
    const drape=17*Math.sin(hanging*.013)+10*Math.cos(hanging*.023+.4)+4*Math.sin(hanging*.044)
    points.setZ(i,-1140+drape+8*Math.sin(y*.006+x*.004))
    points.setY(i,y+315)
  }
  curtain.computeVertexNormals();room.add(new T.Mesh(curtain,backdrop))
  const board=surface(0x342e29,.96)
  box(room,board,0,260,-1220,2280,1430,48)
  // Deep reveals and muntins divide a single overcast window. The upper
  // panes see more sky than the lower panes, which also face the street.
  const sash=surface(0x443e34,.71),window=new T.Group()
  sash.userData.lampLightControl=true
  const {width,height,radiance}=lampWindow
  window.name='lamp.window'
  window.position.set(...lampWindow.center)
  window.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),new T.Vector3(...lampWindow.normal))
  for(const x of [-width/2,width/2])box(window,sash,x,0,6,windowSash.jamb,height+32,60)
  for(const y of [-height/2,height/2])box(window,sash,0,y,6,width,windowSash.rail,60)
  for(const x of windowSash.verticals)box(window,sash,x,0,0,windowSash.mullion,height,37)
  box(window,sash,0,windowSash.horizontal,0,width,windowSash.transom,39)
  const openings=new T.Group();openings.name='lamp.window.emission'
  window.add(openings)
  for(const p of windowPanes){
    const m=new T.MeshBasicMaterial({color:new T.Color(...p.chroma).multiplyScalar(radiance*p.sky)})
    const pane=new T.Mesh(new T.PlaneGeometry(p.width,p.height),m)
    pane.position.set(p.x,p.y,0);openings.add(pane)
  }
  const bounce=new T.Group()
  bounce.add(window)
  // A 23 cm black wing on the rear jamb feathers the key off the drape.
  const wool=new T.MeshStandardMaterial({color:new T.Color(.021,.019,.017),roughness:1})
  wool.userData.lampLightControl=true
  const wing=box(bounce,wool,lampWindow.center[0]+115,lampWindow.center[1],lampWindow.center[2]-width/2-9,230,height+30,4)
  wing.name='lamp.window.cutter'
  // Plaster opposite the window and the wall behind the photographer return
  // light to polished metal. Their reverse faces are open to the observer.
  const wall=new T.Mesh(new T.PlaneGeometry(1760,1340),surface(0xa19b8a,.98))
  wall.position.set(705,295,-480);wall.rotation.y=-Math.PI/2;bounce.add(wall)
  const cameraWall=new T.Mesh(new T.PlaneGeometry(1920,1470),surface(0x756f62,.97))
  cameraWall.position.set(0,250,690);cameraWall.rotation.y=Math.PI;bounce.add(cameraWall)
  const ceiling=new T.Mesh(new T.PlaneGeometry(1930,2050),surface(0xb7b1a0,.93))
  ceiling.rotation.x=Math.PI/2;ceiling.position.set(-34,965,-360);bounce.add(ceiling)
  // Black wool covers part of the plaster opposite the window. A small
  // unlit muslin card above it returns a softer edge to the curved fittings.
  const flag=new T.Mesh(new T.PlaneGeometry(920,790),wool)
  flag.name='lamp.black-cloth';flag.position.set(662,201,-596);flag.rotation.y=-Math.PI/2
  const card=new T.Mesh(new T.PlaneGeometry(285,365),new T.MeshStandardMaterial({
    color:new T.Color(.72,.70,.64),roughness:.96}))
  card.material.userData.lampLightControl=true
  card.name='lamp.muslin';card.position.set(537,617,-772)
  card.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),new T.Vector3(-.80,-.45,.39).normalize())
  bounce.add(flag,card)
  return bounce
}

export function lampSubjects(){
  const subjects=new T.Group()
  enamelShade(subjects);lampStem(subjects);glassShades(subjects)
  const fittings=buildLampFittings()
  fittings.group.position.copy(fittingOrigin);fittings.group.scale.setScalar(fittingScale);subjects.add(fittings.group)
  marker(fittings.group,'sphere',...fittings.targets.brass.toArray() as V)
  marker(fittings.group,'cylinder',...fittings.targets.porcelain.toArray() as V)
  marker(fittings.group,'arch',...fittings.targets.cord.toArray() as V)
  subjects.traverse(o=>{if(o instanceof T.Mesh)o.material.userData.lampSubject=true})
  return subjects
}

export function lampWorkshop(){
  const room=new T.Group();room.name='Lamp repair bench'
  const pane=roomAndTable(room)
  room.add(lampSubjects())
  const set=batch(room);set.add(pane)
  applyLampObjectLight(set)
  applyLampReturn(set)
  return set
}
