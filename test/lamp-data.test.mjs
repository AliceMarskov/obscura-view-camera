import test from 'node:test'
import assert from 'node:assert/strict'
import {restoreYarnField} from '../src/scenes/lamp-yarn.ts'
import {paneVisibilityRuns} from '../src/scenes/lamp-object-light.ts'

test('six pane values remain in vertex order; mismatched geometry cannot consume a partial stream',()=>{
  const bytes=Uint8Array.of(76,80,2,1,0,0,3,9,18,27,61,255,2,0,0,1,2,3,4,5,6,7,8,9,10,11,12)
  const [first,second]=paneVisibilityRuns(bytes,[1,2])
  assert.deepEqual([...first],[3,9,18,27,61,255])
  assert.deepEqual([...second],[1,2,3,4,5,6,7,8,9,10,11,12])
  assert.throws(()=>paneVisibilityRuns(bytes,[1,1]))
  assert.throws(()=>paneVisibilityRuns(bytes.subarray(0,-1),[1,2]))
  assert.throws(()=>paneVisibilityRuns(bytes,[1]))
})

test('yarn field restores signed corrections and absolute normals from the overflow row',()=>{
  const opaque=Uint8ClampedArray.of(89,12,0x21,255,91,153,255,255,27,5,0,255,90,8,0,255,
    85,184,0,255,0,0,0,255)
  const field=restoreYarnField(opaque,2)
  assert.deepEqual([...field],[127,129,89,12,85,184,91,153,128,128,27,5,128,128,90,8])
  assert.throws(()=>restoreYarnField(opaque.subarray(0,16),2))
})

test('exact half-byte normal slopes use the same ties-to-even rule as the yarn exporter',()=>{
  const size=1536
  const opaque=new Uint8ClampedArray(4*size*(size+1))
  const at=(x,y)=>4*(size*y+x)
  opaque[at(6,5)]=51
  opaque[at(5,6)]=34
  opaque[at(14,15)]=51
  opaque[at(15,16)]=34
  const field=restoreYarnField(opaque,size)
  assert.deepEqual([...field.subarray(at(5,5),at(5,5)+2)],[80,164])
  assert.deepEqual([...field.subarray(at(15,15),at(15,15)+2)],[176,164])
})
