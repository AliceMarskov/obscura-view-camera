import test from 'node:test'
import assert from 'node:assert/strict'
import {BoxGeometry,Group,Mesh,MeshPhysicalMaterial,MeshStandardMaterial,Vector3} from 'three'
import {lampOccluders} from '../artwork/lamp-occluders.mjs'
import {lampSubjects} from '../src/scenes/lamp-workshop.ts'

test('window visibility clips at the source and counts a transparent shell once',()=>{
  const set=new Group(),glass=new MeshPhysicalMaterial({transmission:.9,ior:1.5})
  const shell=new Mesh(new BoxGeometry(2,2,2),glass);shell.position.x=4;set.add(shell)
  const block=new Mesh(new BoxGeometry(1,2,2),new MeshStandardMaterial());block.position.x=8;set.add(block)
  set.position.set(0,10,0)
  const {visibility}=lampOccluders(set)
  const ray=limit=>visibility(0,10,.2,1,0,0,limit)
  assert.equal(ray(2.9),1)
  assert.ok(Math.abs(ray(6)-.9*(1-.04)**2)<1e-6)
  assert.equal(ray(10),0)
  assert.equal(visibility(0,11.01,0,1,0,0,10),1)
  assert.equal(lampOccluders(new Group()).visibility(0,0,0,0,1,0,20),1)
})

test('the neighbouring opal and enamel shades touch no part of each other',()=>{
  const set=lampSubjects(),a=new Vector3(),b=new Vector3()
  let enamel,opal
  set.updateMatrixWorld(true)
  set.traverse(o=>{
    if(o.material?.name==='lamp.enamel.green')enamel=o
    if(o.material?.name==='lamp.opal-glass')opal=o
  })
  assert.ok(enamel&&opal)
  const {visibility}=lampOccluders(enamel)
  const p=opal.geometry.attributes.position,index=opal.geometry.index
  for(let i=0;i<index.count;i+=3)for(let j=0;j<3;j++){
    a.fromBufferAttribute(p,index.getX(i+j)).applyMatrix4(opal.matrixWorld)
    b.fromBufferAttribute(p,index.getX(i+(j+1)%3)).applyMatrix4(opal.matrixWorld).sub(a)
    const length=b.length()
    if(length===0)continue
    b.divideScalar(length)
    assert.equal(visibility(a.x,a.y,a.z,b.x,b.y,b.z,length),1,'opal glass intersects the green enamel')
  }
})
