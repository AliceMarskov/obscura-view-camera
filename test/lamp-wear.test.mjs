import test from 'node:test'
import assert from 'node:assert/strict'
import {buildLampFittings} from '../src/scenes/lamp-fittings.ts'
import {lipCutHeight,porcelainProfile} from '../src/scenes/lamp-porcelain.ts'
import {lampWorkshop} from '../src/scenes/lamp-workshop.ts'
import cut from '../src/scenes/lamp-cloth.json' with {type:'json'}
import {Raycaster,Vector3} from 'three'

const {group}=buildLampFittings()
const parts=new Map()
group.traverse(object=>{if(object.material?.name)parts.set(object.material.name,object)})
const quantile=(array,q)=>array.sort((a,b)=>a-b)[Math.floor(q*array.length)]

test('the contacted arc has lower polished crests and retains deposits below those crests',()=>{
  const {geometry}=parts.get('lamp.brass-collar')
  const p=geometry.attributes.position,finish=geometry.attributes.knurlFinish
  function arc(turn){
    const heights=[],rub=[],deposits=[]
    for(let i=0;i<p.count;i++){
      const u=Math.atan2(p.getX(i),p.getZ(i))/(2*Math.PI)
      if(Math.abs(u-turn)>.025||Math.abs(p.getY(i)-15.6)>1.05)continue
      heights.push(Math.hypot(p.getX(i),p.getZ(i))-18.46)
      rub.push(finish.getX(i))
      if(finish.getX(i)<.03)deposits.push(finish.getY(i))
    }
    assert.ok(heights.length>50&&deposits.length>10)
    return {height:quantile(heights,.8),polish:quantile(rub,.85),deposit:quantile(deposits,.85)}
  }
  const worn=arc(-.03),protectedArc=arc(.24)
  assert.ok(worn.height<protectedArc.height*.8)
  assert.ok(worn.polish>protectedArc.polish+.5)
  assert.ok(worn.deposit>.45)
})

test('the rim breaks across its thickness and exposes unglazed, rough ceramic',()=>{
  const {material}=parts.get('lamp.porcelain'),stock=material.clearcoatMap.image
  const ring=porcelainProfile.reduce((best,p,i,a)=>p.y>a[best].y?i:best,0)
  const glazeAt=phase=>{
    const x=Math.floor(stock.width*phase),y=Math.floor(stock.height*ring/(porcelainProfile.length-1))
    return stock.data.slice(4*(y*stock.width+x),4*(y*stock.width+x)+2)
  }
  const broken=glazeAt(.949),intact=glazeAt(.249)
  assert.ok(lipCutHeight(.949,13.45)-lipCutHeight(.949,17.4)>1.5)
  assert.ok(lipCutHeight(.249,17.4)>porcelainProfile[ring].y)
  assert.ok(broken[0]<10&&intact[0]>245,'clear coating must end at the break')
  assert.ok(broken[1]>intact[1]+95,'bare body must catch a broader reflection')
})

const room=lampWorkshop()
const cloth=room.children.find(o=>o.material?.name==='lamp.table-linen')
const snags=room.children.find(o=>o.material?.name==='lamp.linen-snags')

test('a pulled yarn crosses the physical workcloth and rises between its ends',()=>{
  const ray=new Raycaster(new Vector3(122,0,-567.6),new Vector3(0,-1,0))
  const base=ray.intersectObject(cloth)[0].point.y
  const p=snags.geometry.attributes.position,heights=[]
  for(let i=0;i<p.count;i++){
    if(Math.abs(p.getX(i)-122.3)<3 && Math.abs(p.getZ(i)+567.65)<1)heights.push(p.getY(i)-base)
  }
  assert.ok(Math.max(...heights)>.24&&Math.min(...heights)<-.05)
  assert.equal(cloth.material.map.name,'lamp-linen-cloth.webp')
})

test('the cloth covers the four corners, drapes over the edges and keeps millimetre yarn pitch',()=>{
  const down=(x,z)=>new Raycaster(new Vector3(x,0,z),new Vector3(0,-1,0)).intersectObject(cloth)[0]
  for(const x of [-729,0,729])for(const z of [-1326,-872,-418]){
    assert.ok(down(x,z)?.point.y>-181,'top must cover the actual wooden board')
  }
  for(const [x,z,dx,dz] of [[-770,-872,1,0],[770,-872,-1,0],[0,-1360,0,1],[0,-380,0,-1]]){
    assert.ok(new Raycaster(new Vector3(x,-212,z),new Vector3(dx,0,dz),0,55).intersectObject(cloth).length>0)
  }
  const yarnUV=(x,z)=>down(x,z).uv.clone().applyMatrix3(cloth.material.normalMap.matrix)
  const step=yarnUV(199,-587).sub(yarnUV(127,-587))
  assert.ok(Math.abs(Math.hypot(step.x*72,step.y*64)-72)<.02)
  for(const pitch of [cut.tileWidth/cut.warpEnds,cut.tileDepth/cut.weftPicks]){
    assert.ok(pitch>.4&&pitch<.6,'a millimetre of cloth should contain roughly two threads')
  }
  assert.ok(Math.abs(down(155.23,-624).point.y+177)<.12,'foot sits on the pressed surface')
})

test('two wisps lift clear of the cloth while their roots and the stray lint stay low',()=>{
  const p=snags.geometry.attributes.position
  const nearby=(x,z)=>{
    const heights=[]
    const floor=new Raycaster(new Vector3(x,0,z),new Vector3(0,-1,0)).intersectObject(cloth)[0].point.y
    for(let i=0;i<p.count;i++){
      if(Math.hypot(p.getX(i)-x,p.getZ(i)-z)<1.25)heights.push(p.getY(i)-floor)
    }
    return heights
  }
  const gathered=nearby(136.2,-618.9),small=nearby(155.5,-611.9),isolated=nearby(128.4,-607.6)
  assert.ok(isolated.length>0&&gathered.length>isolated.length*3)
  assert.ok(Math.min(...gathered)<0&&Math.min(...small)<0,'the lifted ends emerge from the weave')
  assert.ok(Math.max(...gathered)>.90&&Math.max(...gathered)<1.22)
  assert.ok(Math.max(...small)>.54&&Math.max(...small)<.85)
  assert.ok(Math.max(...isolated)<.35,'the nearby single staple must not acquire a matching highlight')
  assert.equal(nearby(146,-614).length,0,'bare weave should remain between the wisps')
})
