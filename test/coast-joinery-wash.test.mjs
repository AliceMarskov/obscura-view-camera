import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFile} from 'node:fs/promises'
import {test} from 'node:test'
import {decodeJoineryWash} from '../src/scenes/coast-joinery-wash.ts'

const bytes=await readFile(new URL('../public/scenery/coast-joinery-wash.bin',import.meta.url))
const packed=Uint8Array.from(bytes).buffer
test('the complete joinery wash equals the original blue channel, including its GPU row order',()=>{
  const {data,width,height}=decodeJoineryWash(packed)
  assert.deepEqual([width,height],[1536,1536])
  // Recorded from the three-channel production WebP before splitting the material.
  assert.equal(createHash('sha256').update(data).digest('hex'),'e35d7cd86c1f7ad069327de10d3fb515e35660bac3c339c42dea9a304a487d00')
})

test('an incomplete wash file and an invalid correction index are rejected',()=>{
  assert.throws(()=>decodeJoineryWash(packed.slice(0,-1)))
  const corrupt=packed.slice(0)
  new DataView(corrupt).setUint32(corrupt.byteLength-4,0xffffffff,true)
  assert.throws(()=>decodeJoineryWash(corrupt))
})
