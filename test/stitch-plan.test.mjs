import test from 'node:test'
import assert from 'node:assert/strict'
import {frames,sub,add,mul,objectRay,project,dot} from '../src/optics.ts'
import {fieldPlan,placements,seamSample,printSize} from '../src/stitch-plan.ts'
import {lampRig} from '../src/equipment.ts'
import {basePose,stations,makeRig,studyPlan} from '../src/shift-study/model.ts'
import {lenses} from '../src/shift-study/profiles.ts'

const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,a+' != '+b)
function verify(plan){
  const rigs=placements(plan),{vertical:v,fixed}=plan
  for(let j=0;j<rigs.length-1;j++){
    const r=rigs[j],{lens,film}=frames(r),next=frames(rigs[j+1])
    near(Math.hypot(...sub(lens.o,next.lens.o)),fixed?0:plan.step)
    near(Math.hypot(...sub(film.o,next.film.o)),fixed?plan.step:0)
    for(const z of [580,1200,12000]){
      let pt
      const result=seamSample(plan,j,.51,(_,m)=>{
        const ray=objectRay(lens,film,r.focal,m.x,m.y,0,0)
        pt=add(ray.origin,mul(ray.direction,-z/dot(ray.direction,film.n)))
        return pt
      })
      const a=project(pt,lens,film),b=project(pt,next.lens,next.film)
      const residual=(v?a.y-b.y:b.x-a.x)-plan.step
      near(Math.abs(residual),result.offset)
      near(result.depth,z)
      near(result.offset,fixed?0:r.extension*plan.step/z)
    }
  }
  assert.equal(seamSample(plan,0,.3,()=>null),null)
}

test('4×5 double exposure uses the retained axis of the chosen rig, never overtravels or changes it',()=>{
  const r=lampRig('long210')
  r.front.rise=3;r.rear.shift=-40
  const saved=structuredClone(r)
  const p=fieldPlan(r)
  assert.equal(p.step,16)
  assert.deepEqual(printSize(p),{width:136,height:96,overlap:104})
  verify(p);verify({...p,fixed:false})
  assert.deepEqual(saved,r)
  r.front.tilt=1;assert.equal(fieldPlan(r),null)
  r.front.tilt=0;r.rear.swing=3;assert.equal(fieldPlan(r),null)
  r.rear.swing=0;r.rear.shift=48;assert.equal(fieldPlan(r),null)
})
test('actual neighbouring exposures predict the same parallax as a second central projection at every shift direction',()=>{
  for(const lens of lenses)for(const axis of ['horizontal','vertical'])for(const portrait of [true,false]){
    const pose={...basePose(stations[6]),shift:-lens.shift,axis,portrait}
    const plan=studyPlan(pose,lens)
    const shots=placements(plan)
    assert.deepEqual(shots[0],makeRig({...pose,shift:(axis==='vertical'?1:-1)*lens.shift},lens))
    assert.deepEqual(shots[2],makeRig({...pose,shift:(axis==='vertical'?-1:1)*lens.shift},lens))
    for(const fixed of [false,true])verify({...plan,fixed})
  }
})
