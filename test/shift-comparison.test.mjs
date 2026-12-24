import test from 'node:test'
import assert from 'node:assert/strict'
import {basePose,sampleAt,stations} from '../src/shift-study/model.ts'
import {lensByKey} from '../src/shift-study/profiles.ts'
import {compareShots,matchCamera} from '../src/shift-study/comparison.ts'
const a={station:stations[1],pose:{...basePose(stations[1]),shift:10},lens:lensByKey('m55'),zoom:1}
const b={station:stations[0],pose:basePose(stations[0]),lens:lensByKey('s55'),zoom:4}
test('an unavailable field measurement never turns into a numeric contrast or illumination',()=>{
  for(const h of [Infinity,NaN,11,-.1])assert.equal(sampleAt([95,82,70],h),undefined)
  assert.equal(sampleAt([],0),undefined)
  assert.equal(sampleAt([95,82,70],10),70)
})
test('same support is not the same entrance pupil when a lens is shifted',()=>{
  const original=structuredClone(a),other=structuredClone(b)
  const actual=compareShots(a,b)
  assert.ok(actual.stationOffset>5000)
  assert.equal(actual.parallel,false)
  const match=matchCamera(a,b)
  const pair=compareShots(a,match)
  assert.equal(pair.stationOffset,0);assert.equal(pair.parallel,true)
  assert.ok(Math.abs(pair.pupilOffset-10)<1e-6)
  assert.equal(pair.first.shiftLeft,0)
  assert.equal(pair.second.shiftLeft,8)
  assert.deepEqual(a,original);assert.deepEqual(b,other)
  assert.equal(match.lens.id,'s55')
  const fixed=compareShots({...a,pose:{...a.pose,lockLens:true}},match)
  assert.ok(fixed.pupilOffset<.00001)
})
test('a repeat respects the new lens travel and aperture and never invents edge MTF data',()=>{
  const result=matchCamera(a,{...b,lens:lensByKey('v55')})
  assert.equal(result.pose.shift,8)
  const fuji=compareShots(a,matchCamera(a,{...b,lens:lensByKey('gf30')}))
  assert.equal(fuji.first.inChart,null)
  assert.equal(fuji.second.limit,27.2)
  assert.equal(fuji.second.inChart,false)
  const fast={...a,lens:lensByKey('m80'),pose:{...a.pose,aperture:1.9,focus:.85}}
  assert.equal(matchCamera(fast,b).pose.aperture,4.5)
  assert.throws(()=>compareShots(a,{...b,station:stations[5]}))
})
