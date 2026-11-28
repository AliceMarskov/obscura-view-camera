import test from 'node:test'
import assert from 'node:assert/strict'
import {deflateSync} from 'node:zlib'
import * as T from 'three'
import {bakedLightTexture} from '../src/scenes/weighbridge.ts'

test('a baked half-float light map preserves sub-code shadow values, over-white and glTF row order',()=>{
  const colors=[.00050,.00069,.00084, 4,.97,1.25, .002,.004,.008, 0,.125,.25]
  const bits=colors.map(n=>T.DataUtils.toHalfFloat(n))
  const rgb=Buffer.alloc(bits.length*2)
  bits.forEach((n,i)=>rgb.writeUInt16LE(n,i*2))
  const packed=Uint8Array.from(deflateSync(rgb))
  const map=bakedLightTexture(packed.buffer,2,2)
  const rgba=Array.from(map.image.data)
  assert.deepEqual(rgba.filter((_,i)=>i%4!==3),bits)
  assert.deepEqual(rgba.filter((_,i)=>i%4===3),Array(4).fill(0x3c00))
  assert.equal(map.flipY,false)
  assert.equal(map.type,T.HalfFloatType)
  assert.equal(map.colorSpace,T.LinearSRGBColorSpace)
  assert.equal(map.generateMipmaps,true)
  assert.equal(map.minFilter,T.LinearMipmapLinearFilter)
  assert.throws(()=>bakedLightTexture(packed.buffer,1,2),/尺寸/)
  assert.throws(()=>bakedLightTexture(packed.buffer,2,2,'unknown'),/编码/)
  map.dispose()
})

test('lossless packed rows recover exact half bits across channel deltas and a row reset',()=>{
  // First row: (0, 0x3800, 0x4000), (0x0001, 0x37ff, 0).
  // Second row starts its own predictors, including a negative modular delta.
  const hi=[0,0x70,0x80,0,0,0x7f,0,0,0,0,0,0]
  const lo=[0,0,0,2,1,0xff,1,0,4,2,6,3]
  const packed=Uint8Array.from(deflateSync(Uint8Array.from([...hi,...lo])))
  const map=bakedLightTexture(packed.buffer,2,2,'delta-zigzag16be-planes')
  assert.deepEqual(Array.from(map.image.data),[0,0x3800,0x4000,0x3c00,1,0x37ff,0,0x3c00,
    0xffff,0,2,0x3c00,0,3,0,0x3c00])
  map.dispose()
})

test('two-dimensional green prediction restores exact half words across row and channel wraparound',()=>{
  // Fixture from the offline Python encoder. G and the two colour differences
  // have different signs here so swapping their order cannot pass by accident.
  const planes=Buffer.from('706f1000007f6f6f0f00007f00ff000104fdfffefb0807f4','hex')
  const packed=Uint8Array.from(deflateSync(planes))
  const map=bakedLightTexture(packed.buffer,2,2,'green-gradient16-zigzag-planes')
  assert.deepEqual([...map.image.data],[0,0x3800,0x4000,0x3c00,1,0x37ff,0,0x3c00,
    0xffff,0,2,0x3c00,0,3,0,0x3c00])
  map.dispose()
})
