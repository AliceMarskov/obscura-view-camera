import test from 'node:test'
import assert from 'node:assert/strict'
import {frames,add,mul,sub,dot,focusPlane} from '../src/optics.ts'
import {opticalLines} from '../src/depth-geometry.ts'
import {assess,preset,beam,ticket,desk,focusSetting,pair,solvePair,section} from '../src/lesson-focus.ts'

const near=(a,b,tol=1e-6)=>assert.ok(Math.abs(a-b)<tol,a+' != '+b)
const hit=({a,b,c},{x,y})=>a*x+b*y-c
test('projected S and H determine the actual plane, with no fictitious intersection at parallelism',()=>{
  for(const tilt of [-18,-12,-.01,0,.01,8,12.93,18]){
    const r=preset(2)
    r.front.tilt=tilt
    const {plane,joint,hinge}=section(r)
    assert.ok(plane)
    if(tilt===0){
      assert.equal(joint,null);assert.equal(hinge,null);near(plane.b,0)
    }else{
      near(hit(plane,joint),0,.0001)
      near(hit(plane,hinge),0,.0001)
      near(joint.x,r.extension,.0001)
      near(hinge.x,0,.0001)
      near(hinge.y*Math.sin(tilt*Math.PI/180),r.focal,.0001)
      const {film,lens}=frames(r)
      const h=opticalLines(lens,film,r.focal).hinge
      near(dot(lens.n,sub(h.point,lens.o)),-r.focal,.0001)
    }
  }
  const inf=preset(1)
  inf.extension=inf.focal
  assert.equal(section(inf).plane,null)
})
test('with fixed front tilt, the joint moves and the hinge stays put',()=>{
  const r=preset(2),A=section(r),q={...r,extension:focusSetting(r,ticket.point)},B=section(q)
  assert.ok(Math.abs(A.joint.y-B.joint.y)>5)
  near(A.hinge.y,B.hinge.y)
  assert.equal(assess(q,ticket).sharp,true)
  assert.equal(assess(q,beam).sharp,false)
})
test('the two-point construction reproduces the ground glass with the actual dial resolution',()=>{
  const start=preset(1),{goal}=solvePair(start,pair)
  near(goal.angle,12.93)
  near(goal.extension,238.96)
  near(focusSetting(start,beam.point),236.78)
  near(focusSetting(start,ticket.point),230)
  for(const t of pair){
    assert.equal(assess(preset(4),t).sharp,true)
    assert.equal(assess(preset(4),t).inFrame,true)
  }
  const r=preset(4),q={...r,aperture:32}
  assert.equal(assess(r,desk).state,'失焦')
  assert.equal(assess({...r,aperture:22},desk).state,'失焦')
  assert.equal(assess(q,desk).state,'景深内')
  assert.equal(assess(q,desk).sharp,false)
  assert.deepEqual(section(r),section(q))
})
test('a smaller spread between focus readings predicts the two-point tilt but is not focus by itself',()=>{
  const r=preset(2)
  for(const [tilt,gap] of [[0,6.78],[8,2.61],[12,.50],[12.93,0],[15,-1.14]]){
    const q={...r,front:{...r.front,tilt}}
    near(focusSetting(q,beam.point)-focusSetting(q,ticket.point),gap)
    if(!gap)for(const t of pair)assert.equal(assess(q,t).withinDepth,false)
  }
})
test('arbitrary two points when the camera is rotated, tilted either way or level',()=>{
  for(const tilt of [-11,0,6,14]){
    const r=preset(1)
    r.front.tilt=tilt;r.pitch=11;r.yaw=-32;r.extension=239
    const {lens,film}=frames(r),p=focusPlane(lens,film,r.focal)
    const targets=[-130,125].map((y,i)=>{
      const distance=(p.distance-y*dot(p.normal,film.y))/dot(p.normal,film.n)
      return {label:'test',point:add(add(add(lens.o,mul(film.n,distance)),mul(film.y,y)),mul(film.x,i*240-100))}
    })
    const start={...r,front:{...r.front,tilt:0}}
    const {goal}=solvePair(start,targets)
    near(goal.angle,tilt);near(goal.extension,239)
    if(tilt===0)assert.equal(goal.hingeY,null)
  }
})
test('reject coincident targets, out-of-travel tilt, singular geometry and unsupported swing',()=>{
  const r=preset(1),{lens,film}=frames(r)
  const t=(x,y)=>({label:'test',point:add(lens.o,add(mul(film.n,x),mul(film.y,y)))})
  for(const v of [[beam,beam],[t(-800,0),t(-1100,0)],[t(-1100,10),t(-2000,15)],[t(-400,80),t(-400,-80)]]){
    const result=solvePair(r,v)
    assert.equal(result.goal,null);assert.ok(result.hint)
  }
  r.front.swing=5
  assert.equal(solvePair(r,pair).goal,null)
})
