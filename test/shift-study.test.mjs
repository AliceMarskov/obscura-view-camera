import test from 'node:test'
import assert from 'node:assert/strict'
import {frames,blurDiameter,add,mul,project,objectRay} from '../src/optics.ts'
import {lenses,lensByKey} from '../src/shift-study/profiles.ts'
import {placement} from '../src/shift-study/placement.ts'
import {basePose,makeRig,stations,diagonalEq,meter,anchorMargin,framingBand,filmRadiusLimit,
  fitPose,focusAtPoint,sampleAt,toIdeal,stitchData} from '../src/shift-study/model.ts'

const m55=lensByKey('m55'),s55=lensByKey('s55')
const normal=basePose(stations[0])
const close=(a,b,tol=1e-6)=>assert.ok(Math.abs(a-b)<tol,a+' / '+b)

test('44×33 sensors share the same centred projection and diagonal equivalent',()=>{
  const p={...normal,shift:0,pitch:8}
  const r=makeRig(p,s55),q=makeRig(p,m55)
  assert.deepEqual(frames(r),frames(q))
  close(diagonalEq(55),43.44,.01)
  close(diagonalEq(80),63.19,.01)
  close(meter(p,m55).radius,27.39,.001)
  for(const l of lenses){
    const f=makeRig(p,l)
    assert.equal(f.width,43.8);assert.equal(f.height,32.9)
    assert.ok(f.digital)
    if(l.mtf)for(const chart of l.mtf){
      assert.equal(chart.s.length,chart.m.length)
      assert.ok(chart.s.concat(chart.m).every(v=>v>=0&&v<=100))
    }
  }
})
test('rise, shift and back rotation use the correct long and short edges',()=>{
  const p={...normal,shift:10}
  close(meter(p,m55).radius,34.33966,.0001)
  close(meter({...p,axis:'horizontal'},m55).radius,35.89168,.0001)
  close(meter({...p,portrait:true},m55).radius,35.89168,.0001)
  close(filmRadiusLimit(43.8,32.9,'vertical'),10.66,.001)
  close(filmRadiusLimit(43.8,32.9,'horizontal'),8.824,.001)
  assert.equal(fitPose({...p,shift:14},lensByKey('v55')).shift,8)
  assert.equal(fitPose({...p,shift:-17},lensByKey('gf30')).shift,-15)
  assert.equal(fitPose({...p,shift:20},s55).shift,18)
  assert.equal(fitPose({...p,tilt:6},m55).tilt,0)
  assert.equal(fitPose({...p,tilt:6},s55).tilt,0)
})
test('change of viewpoint versus lens-fixed stitching is visible in foreground parallax',()=>{
  const p={...normal,shift:8,pitch:0,yaw:0}
  const a=frames(makeRig(p,m55)),b=frames(makeRig(p,s55))
  close(a.lens.o[1]-b.lens.o[1],8)
  assert.deepEqual(frames(makeRig({...p,lockLens:true},m55)),b)
  const disparity=l=>{
    const delta=shift=>{
      const {lens,film}=frames(makeRig({...p,shift},l))
      const height=d=>project([p.x*1000,p.y*1000,p.z*1000-d],lens,film).y
      return height(1000)-height(10000)
    }
    return delta(8)-delta(-8)
  }
  close(disparity(s55),0)
  close(disparity(m55),stitchData(p,m55).disparity)
  close(stitchData({...p,shift:18},s55).height,68.9)
  close(stitchData({...p,shift:18},s55).overlap,14.9)
})
test('front tilt focus picking reconstructs the same conjugate even with lens shift',()=>{
  for(const direction of [false,true]){
    const p={...normal,shift:5,tilt:4,swing:direction,focus:2}
    const r=makeRig(p,lensByKey('v55'))
    const {lens,film}=frames(r)
    const obj=add(lens.o,mul(lens.n,-2000))
    close(focusAtPoint(r,obj),2)
    close(blurDiameter(obj,lens,film,r),0)
    const sample=project(obj,lens,film)
    const chief=objectRay(lens,film,r.focal,sample.x,sample.y,0,0)
    assert.deepEqual(chief.origin,lens.o)
  }
})
test('the measured rod profile inverts barrel distortion about the shifted optical axis',()=>{
  const l=lensByKey('hr50')
  const r=makeRig({...normal,focus:Infinity,shift:15},l)
  close(r.focal,51.68)
  const h=30,offset=15
  const observed=h*(1+sampleAt(l.field.distortion,h)/100)
  close(toIdeal(r,{x:0,y:offset-observed}).y,offset-h,.00001)
  close(sampleAt(r.digital.illumination,30),.689)
  assert.equal(sampleAt(l.field.distortion,46),undefined)
  assert.equal(makeRig({...normal,profile:false},l).digital.distortion,undefined)
  assert.equal(makeRig(normal,m55).circle,Infinity)
})
test('the lower coastal station exposes the difference between 10 mm and 18 mm travel',()=>{
  const s=stations[1],p=basePose(s)
  assert.equal(framingBand(p,m55,s).pick,null)
  close(anchorMargin({...p,shift:10},m55,s).top,-1.4812,.001)
  const band=framingBand(p,s55,s)
  assert.equal(band.pick,12.6)
  assert.ok(anchorMargin({...p,shift:band.pick},s55,s).top>1)
  assert.ok(anchorMargin({...normal,shift:5},m55,stations[0]).top>0)
})

test('all presets retain their original lens positions and the sand limits respond to lateral travel',()=>{
  for(const s of stations){
    const p=basePose(s)
    assert.deepEqual(placement(s.scene,p).pose,p,s.name)
  }
  const below={...normal,x:.2,z:18.1,y:.76}
  const safe=placement('coast-station',below)
  assert.ok(safe.ground>1.65)
  assert.ok(safe.pose.y>=safe.ground+.12)
  assert.deepEqual(placement('coast-station',safe.pose).pose,safe.pose)
  for(const lens of lenses){
    for(const pitch of [-60,0,60]){
      const rig=makeRig({...safe.pose,pitch,shift:-lens.shift},lens)
      const {lens:front}=frames(rig)
      assert.ok(front.o[1]-rig.focal/(2*rig.aperture)>safe.ground*1000+50)
    }
  }
})

test('the free camera respects the table, backdrop, open door and scale envelopes',()=>{
  const table=placement('lamp-workshop',{...normal,z:1.15,y:-.145})
  assert.ok(table.pose.z<=.57&&table.pose.y>=-.0571)
  assert.ok(placement('weighbridge',{...normal,x:1.6,z:1.9}).pose.z>=2.41)
  assert.ok(placement('weighbridge',{...normal,x:-1.3,z:1.9}).pose.z>=2.13)
})
