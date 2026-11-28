import test from 'node:test'
import assert from 'node:assert/strict'
import {Frustum,Matrix4,Vector3} from 'three'
import {workshopLights} from '../src/lamp-light.ts'
import {lampWorkshop} from '../src/scenes/lamp-workshop.ts'
import {lampWindow,windowPanes} from '../src/scenes/lamp-window.ts'
import {lampRig} from '../src/equipment.ts'
import {pupilCamera} from '../src/ground-glass.ts'

const room=lampWorkshop()
room.updateMatrixWorld(true)

test('the emitting rectangles match the six visible openings in area, direction and linear radiance',()=>{
  const sources=workshopLights().children
  const openings=room.getObjectByName('lamp.window.emission').children
  assert.equal(sources.length,6)
  assert.equal(openings.length,sources.length)
  let openArea=0
  for(const [i,source] of sources.entries()){
    const mesh=openings[i],plane=mesh.geometry.parameters
    const normal=new Vector3(0,0,1).transformDirection(mesh.matrixWorld)
    assert.ok(source.isRectAreaLight)
    assert.ok(source.position.distanceTo(mesh.getWorldPosition(new Vector3()))<1e-7)
    assert.ok(normal.dot(new Vector3(0,0,-1).applyQuaternion(source.quaternion))>1-1e-9)
    assert.deepEqual([source.width,source.height],[plane.width,plane.height])
    assert.deepEqual(source.color.clone().multiplyScalar(source.intensity).toArray(),mesh.material.color.toArray())
    openArea+=source.width*source.height
  }
  assert.ok(openArea<lampWindow.width*lampWindow.height)
  assert.ok(windowPanes[0].sky<windowPanes[3].sky)
})

test('passive flags and muslin stay outside all three stock frames across the working pupil',()=>{
  const panels=['lamp.black-cloth','lamp.muslin','lamp.window.cutter'].map(name=>room.getObjectByName(name))
  for(const panel of panels)assert.equal(panel.material.emissive.getHex(),0)
  assert.ok(panels[0].material.color.r<.03&&panels[1].material.color.r>.65)
  for(const id of ['wide90','standard150','long210']){
    const rig=lampRig(id),radius=rig.focal/(2*rig.aperture)
    for(const [u,v] of [[0,0],[-1,0],[1,0],[0,1],[0,-1]]){
      const camera=pupilCamera(rig,u*radius,v*radius)
      const frustum=new Frustum().setFromProjectionMatrix(new Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
      for(const panel of panels){
        const pos=panel.geometry.attributes.position
        const vertices=Array.from({length:pos.count},(_,i)=>new Vector3().fromBufferAttribute(pos,i).applyMatrix4(panel.matrixWorld))
        assert.ok(frustum.planes.some(plane=>vertices.every(v=>plane.distanceToPoint(v)<0)),id+' can see '+panel.name)
      }
    }
  }
})
