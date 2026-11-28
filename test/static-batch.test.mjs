import assert from 'node:assert/strict'
import test from 'node:test'
import * as T from 'three'
import {batch} from '../src/scenes/model.ts'
import {packStation,restoreStation} from '../src/coast-station-buffers.ts'
import {stationMaterials} from '../src/scenes/coast-materials.ts'

test('indexed static batches preserve triangle order, seams, tiling and per-corner attributes',()=>{
  const material=new T.MeshStandardMaterial()
  material.userData.tile=[17,23]
  const source=new T.Group()
  for(const [i,g] of [new T.BoxGeometry(4,3,2),new T.BoxGeometry(5,1,3).toNonIndexed()].entries()){
    const count=g.attributes.position.count
    g.setAttribute('wear',new T.Uint8BufferAttribute(Array.from({length:count},(_,j)=>(j*19)%256),1,true))
    const mesh=new T.Mesh(g,material)
    mesh.position.set(i*9,3,5);mesh.rotation.y=.37;mesh.scale.set(1.2,.8,1)
    source.add(mesh)
  }
  const flat=batch(source).children[0].geometry
  const indexed=batch(source,{keepIndices:true}).children[0].geometry
  assert(indexed.index)
  assert(indexed.attributes.position.count<flat.attributes.position.count)
  const expanded=indexed.toNonIndexed()
  for(const name of Object.keys(flat.attributes)){
    assert.equal(expanded.attributes[name].normalized,flat.attributes[name].normalized)
    assert.deepEqual(expanded.attributes[name].array,flat.attributes[name].array)
  }
  assert(source.children[0].geometry.index,'authoring geometry still has its index')
})

test('merged indices can reference vertices beyond the 16-bit limit',()=>{
  const source=new T.Group(),stock=new T.MeshStandardMaterial()
  for(let i=0;i<2;i++){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(new Float32Array(40000*3),3))
    g.setIndex([0,39998,39999]);source.add(new T.Mesh(g,stock))
  }
  const indices=batch(source,{keepIndices:true}).children[0].geometry.index.array
  assert(indices instanceof Uint32Array)
  assert.deepEqual(Array.from(indices),[0,39998,39999,40000,79998,79999])
})

test('the background-built station keeps typed channels, shading and nail positions after transfer',()=>{
  const stocks=stationMaterials(),scene=new T.Group(),g=new T.BoxGeometry(10,3,2)
  const count=g.attributes.position.count
  g.setAttribute('wear',new T.Uint8BufferAttribute(new Uint8Array(count).fill(129),1,true))
  g.computeBoundingSphere()
  const mesh=new T.Mesh(g,stocks.ramp)
  mesh.name='plank';mesh.receiveShadow=true;scene.add(mesh)
  stocks.ramp.userData.nailSeats=[new T.Vector3(1.5,2,3)]
  stocks.loftWood.userData.nextIsland=18
  const packet=packStation(scene,stocks),fresh=stationMaterials()
  const restored=restoreStation(structuredClone(packet.station,{transfer:packet.transfer}),fresh)
  const plank=restored.getObjectByName('plank')
  assert.equal(g.attributes.position.array.byteLength,0,'geometry handed off without copying')
  assert.equal(plank.material,fresh.ramp)
  assert.equal(plank.geometry.attributes.wear.array[0],129)
  assert(plank.geometry.attributes.wear.normalized&&plank.geometry.index.array instanceof Uint16Array)
  assert.deepEqual(plank.geometry.boundingSphere,g.boundingSphere)
  assert(plank.receiveShadow&&!plank.castShadow)
  assert.deepEqual(fresh.ramp.userData.nailSeats,[new T.Vector3(1.5,2,3)])
  assert.equal(fresh.loftWood.userData.nextIsland,18)
})
