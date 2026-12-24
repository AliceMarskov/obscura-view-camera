import test from 'node:test'
import assert from 'node:assert/strict'
import {frames,add,sub,mul,dot,focusPlane,objectRay,coverage} from '../src/optics.ts'
import {assess,cord,focusSetting,lampPair,projected,section,preset,solvePair} from '../src/lesson-focus.ts'
import {examplePitch,adjustRise,risePreset,perspective} from '../src/lesson-rise.ts'
import {createScenePreset} from '../src/scenes.ts'
import {ProbeSurfaces} from '../src/probe-surfaces.ts'

const near=(a,b,tol=1e-6)=>assert.ok(Math.abs(a-b)<tol,a+' != '+b)
const hit=({a,b,c},{x,y})=>a*x+b*y-c

test('all three tabletop probes are on real visible surfaces of the 210 mm set',()=>{
  const surfaces=new ProbeSurfaces(createScenePreset('lamp-workshop').group)
  for(const s of [1,4]){
    const rig=preset(s,'swing'),{lens,film}=frames(rig)
    for(const target of [...lampPair,cord]){
      const t=assess(rig,target,'swing')
      assert.ok(t.visible)
      const ray=objectRay(lens,film,rig.focal,t.film.x,t.film.y,0,0)
      const match=surfaces.pick(ray.origin,ray.direction)
      assert.ok(match)
      assert.ok(Math.hypot(...sub(match,target.point))<.02)
    }
  }
})
test('the top section is perpendicular to the swing axis at every orientation, including negative swings',()=>{
  for(const swing of [-18,-13.44,-.01,0,.01,8,13.44,18]){
    const r=preset(1,'swing')
    r.front.swing=swing;r.yaw=44;r.pitch=-20
    const {lens,film}=frames(r)
    const {plane,joint,hinge}=section(r,'swing')
    if(swing===0){
      assert.equal(joint,null);assert.equal(hinge,null)
    }else{
      near(hit(plane,joint),0,.0001)
      near(hit(plane,hinge),0,.0001)
      near(joint.x,r.extension,.0001)
      near(hinge.y*Math.sin(swing*Math.PI/180),-r.focal,.0001)
    }
    const p=focusPlane(lens,film,r.focal)
    const samples=[-47,38].map((x,i)=>{
      const z=(p.distance-x*dot(p.normal,film.x))/dot(p.normal,film.n)
      const point=add(add(add(lens.o,mul(film.n,z)),mul(film.x,x)),mul(film.y,i*45-25))
      near(hit(plane,projected(r,point,'swing')),0)
      return {point,label:'test'}
    })
    const start={...r,front:{...r.front,swing:0}}
    const {goal}=solvePair(start,samples,'swing')
    near(goal.angle,swing);near(goal.extension,r.extension)
    if(!swing)assert.equal(goal.hingeY,null)
  }
})
test('the knurl and ceramic rim converge independently of aperture, the wire stays outside depth even at f/64',()=>{
  const start=preset(1,'swing')
  const {goal}=solvePair(start,lampPair,'swing')
  near(goal.angle,13.44);near(goal.extension,330.89)
  for(const [s,gap] of [[1,10.16],[2,4.13],[4,-.01]]){
    const r=preset(s,'swing')
    near(focusSetting(r,lampPair[0].point,'swing')-focusSetting(r,lampPair[1].point,'swing'),gap)
  }
  const r=preset(4,'swing')
  for(const t of lampPair)assert.ok(assess(r,t,'swing').sharp)
  assert.equal(assess({...r,aperture:64},cord,'swing').state,'失焦')
  assert.deepEqual(section(r,'swing'),section({...r,aperture:64},'swing'))
  const {goal:alt}=solvePair(start,[lampPair[0],cord],'swing')
  near(alt.angle,5.89)
  for(const t of [lampPair[0],cord])assert.ok(assess({...r,front:{...r.front,swing:alt.angle},extension:alt.extension},t,'swing').sharp)
})
test('perspective lesson matches headroom and measures projected widths, independent of world yaw',()=>{
  assert.equal(examplePitch,5.1)
  const base=risePreset(1),pitch=risePreset(3),level=adjustRise(base,0,15)
  assert.deepEqual(base.station,pitch.station)
  near(perspective(base).margin,-9.7612,.0001)
  near(perspective(level).margin,perspective(pitch).margin,.07)
  near(perspective(pitch).narrowing,1.198,.001)
  assert.equal(perspective(pitch).pass,false)
  assert.equal(perspective(level).pass,true)
  for(const yaw of [-26,-10,0])near(perspective({...level,yaw}).narrowing,0)
  const corners=risePreset(4)
  assert.ok(perspective(corners).used>1)
  assert.ok(perspective(adjustRise(base,0,19)).used<1)
  const {lens,film}=frames(corners)
  for(const x of [-60,60]){
    assert.ok(coverage(lens,film,corners,x,-48)>1)
    assert.ok(coverage(lens,film,corners,x,48)<1)
  }
})
test('all controls retain finite projections through both end stops',()=>{
  const base=risePreset(5)
  for(const pitch of [-12,0,15])for(const rise of [-10,0,38]){
    const m=perspective(adjustRise(base,pitch,rise))
    assert.ok([m.margin,m.footMargin,m.narrowing,m.used].every(Number.isFinite))
    assert.ok(!m.pass)
  }
})
