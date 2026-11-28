import assert from 'node:assert/strict'
import {test} from 'node:test'
import {BufferGeometry,Float32BufferAttribute,Mesh,MeshBasicMaterial,Raycaster,Vector3} from 'three'
import {indexUpperSurface} from '../src/scenes/coast-surface.ts'
import {sandSurface} from '../src/scenes/coast-sand-surface.ts'
import {sandBuffers} from '../src/scenes/coast-land.ts'

test('coastal debris lands on the same top-facing triangle as a full vertical ray',()=>{
  const positions=[],indices=[]
  function triangle(a,b,c){
    const i=positions.length/3
    positions.push(...a,...b,...c)
    indices.push(i,i+1,i+2)
  }
  triangle([-3,0,-3],[-3,2,3],[3,1,-3])
  triangle([3,1,-3],[-3,2,3],[3,3,3])
  triangle([-2,5,-2],[-2,5,2],[2,5,-2]) // overlapping ledge
  triangle([-2,6,-2],[2,6,-2],[-2,6,2]) // its reversed face
  triangle([-2,9,-2],[-2,9,2],[2,9,-2]) // above the ray origin
  const geometry=new BufferGeometry().setIndex(indices)
  geometry.setAttribute('position',new Float32BufferAttribute(positions,3))
  geometry.computeBoundingBox()
  const surface=indexUpperSurface(geometry,geometry.boundingBox,1,7)
  const mesh=new Mesh(geometry,new MeshBasicMaterial())
  const ray=new Raycaster(),down=new Vector3(0,-1,0),normal=new Vector3()
  for(let x=-3.5;x<=3.5;x+=.5)for(let z=-3.5;z<=3.5;z+=.5){
    ray.set(new Vector3(x,7,z),down)
    const hit=ray.intersectObject(mesh)[0]
    assert.equal(surface(x,z,normal),hit?.point.y??-Infinity)
    if(hit)assert.ok(normal.distanceTo(hit.face.normal)<1e-12)
  }
})

test('sand row queries hit the original triangles across changes in row density and at shared edges',()=>{
  const rows=[[-10,-3,2,10],[-10,-7,-6,-5,-4,-3,-2,2,7,10],[-10,-7,2,10],[-10,0,10]]
  const zs=[0,.3,3,7],count=rows.flat().length
  const tile={rows,zs,count,triangles:2*count-rows[0].length-rows.at(-1).length-2*(rows.length-1)}
  const {position,indices}=sandBuffers(tile)
  for(let i=0;i<position.length;i+=3)position[i+1]=Math.sin(i*.7)*12
  const geo=new BufferGeometry().setIndex(Array.from(indices))
  geo.setAttribute('position',new Float32BufferAttribute(position,3));geo.computeBoundingBox()
  const full=indexUpperSurface(geo,geo.boundingBox,1,2500),byRow=sandSurface(geo,tile)
  const depths=[...zs.map(Math.fround),...Array.from({length:101},(_,i)=>(i-5)*.079)]
  for(const z of depths)for(let x=-11;x<=11;x+=.25)assert.equal(byRow(x,z),full(x,z))
})
