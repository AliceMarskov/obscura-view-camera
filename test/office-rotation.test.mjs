import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {Raycaster,Texture,Triangle,Vector3} from 'three'
import {frames,objectRay,tripodPivot,unit} from '../src/optics.ts'
import {filmWindow,screenToFilm} from '../src/focus-feedback.ts'
import {sceneRig,turnFilmBack,stationRig,weighbridgeExtraRig} from '../src/equipment.ts'
import {officeModelLoader,weighbridgeFramings} from '../src/scenes/weighbridge.ts'

test('the shipping office encloses every tripod and photographs the right wall through a full body rotation',async t=>{
  const model=await readFile(new URL('../public/scenery/weighbridge.glb',import.meta.url))
  // This geometry-only test also intercepts the browser's WebP texture loader.
  const loader=(await officeModelLoader()).register(()=>({name:'EXT_texture_webp',loadTexture:async()=>new Texture()}))
  const {scene}=await loader.parseAsync(model.buffer.slice(model.byteOffset,model.byteOffset+model.byteLength),'')
  const glass=scene.children.find(m=>m.material?.name==='Weighbridge door-glass')
  assert.equal(glass.geometry.getIndex().count,6,'the two surfaces of the thin pane are integrated once')
  assert.equal(glass.material.color.getHex(),0,'unlit glazing cannot add a constant grey veil')
  const header=JSON.parse(model.toString('utf8',20,20+model.readUInt32LE(12)))
  const probe=glass.material.userData.doorReflection
  assert.ok(probe.scale>0)
  const probeImage=header.images[header.textures[probe.texture].source]
  const imageStart=28+model.readUInt32LE(12)+header.bufferViews[probeImage.bufferView].byteOffset
  assert.deepEqual([model.readUInt32BE(imageStart+16),model.readUInt32BE(imageStart+20)],[1176,196])
  const architecture=['room','wall-finish','rear-bay','continuous-walls','side-door','passage','floor','cornice','envelope']
  const shell=scene.children.filter(m=>architecture.some(label=>m.material?.name==='Weighbridge '+label))
  assert.equal(shell.length,architecture.length)
  scene.scale.multiplyScalar(1000);scene.updateMatrixWorld(true)
  const triangle=new Triangle(),nearest=new Vector3()
  const stations=[...Object.keys(weighbridgeFramings).map(id=>[id,stationRig(weighbridgeFramings,id)]),
    ['desk210',weighbridgeExtraRig('desk210')],['doorway210',weighbridgeExtraRig('doorway210')]]
  // Triangle distance from the mechanical pivot bounds every possible body rotation.
  // 48 mm in both front translations and a fully open 210/4 pupil overbound every lens.
  const radius=Math.hypot(48,162+48,90)+210/8
  for(const [id,rig] of stations){
    const pivot=new Vector3(...rig.station).add(new Vector3(...tripodPivot))
    let closest=Infinity
    for(const mesh of shell){
      const g=mesh.geometry,p=g.getAttribute('position'),ix=g.getIndex()
      g.computeBoundingBox()
      for(let k=0;k<ix.count;k+=3){
        triangle.a.fromBufferAttribute(p,ix.getX(k)).applyMatrix4(mesh.matrixWorld)
        triangle.b.fromBufferAttribute(p,ix.getX(k+1)).applyMatrix4(mesh.matrixWorld)
        triangle.c.fromBufferAttribute(p,ix.getX(k+2)).applyMatrix4(mesh.matrixWorld)
        if(triangle.getArea()<1e-7)continue
        triangle.closestPointToPoint(pivot,nearest)
        closest=Math.min(closest,pivot.distanceTo(nearest))
      }
    }
    t.diagnostic(id+' minimum room clearance over the entire pupil envelope ≥ '+Math.floor(closest-radius)+' mm')
    assert.ok(closest-radius>(id==='wide90'?970:320),id+' architectural clearance')
  }
  const original=sceneRig('weighbridge')
  Object.assign(original,{pitch:-10.7,yaw:-7.1,aperture:32,extension:92.56})
  original.front.rise=0
  const cast=new Raycaster()
  function first(r,u,v){
    const w=filmWindow(r,1),p=screenToFilm(w,u,v,true),{lens,film}=frames(r)
    const ray=objectRay(lens,film,r.focal,p.x,p.y,0,0)
    cast.set(new Vector3(...ray.origin),new Vector3(...unit(ray.direction)))
    return cast.intersectObjects(shell,false)[0]
  }
  const edge=first(original,.96,.50),arrow=first(original,.827,.734)
  assert.equal(edge.object.material.name,'Weighbridge side-door')
  assert.ok(Math.abs(edge.point.x-2061)<4&&edge.distance>2900,'the former cut now shows the real architrave at the side opening')
  assert.equal(arrow.object.material.name,'Weighbridge side-door')
  assert.ok(arrow.point.y>135&&arrow.point.y<170&&arrow.distance>2950,'the lower ray lands on the bottom rail, metres from the pupil')
  const entrance=sceneRig('weighbridge')
  assert.equal(first(entrance,.96,.50).object.material.name,'Weighbridge side-door','90 mm includes the bolt stile at the edge of the frame')
  const turned={...entrance,yaw:-5.2}
  const leaf=first(turned,.70,.50),reveal=first(turned,.87,.50),passage=first(turned,.92,.50)
  assert.ok(leaf.distance<reveal.distance&&reveal.distance<passage.distance)
  assert.equal(passage.object.material.name,'Weighbridge passage','clear glazing allows a view into the adjoining space')
  assert.ok(passage.point.x>2700,'the far passage wall is behind the full depth of the opening')
  let rays=0
  for(const base of [original,turnFilmBack(original)])for(let yaw=-180;yaw<180;yaw+=10){
    for(const pitch of [-45,-10.7,0,25,45])for(const [u,v] of [[.01,.01],[.99,.01],[.5,.5],[.01,.99],[.99,.99]]){
      const h=first({...base,yaw,pitch},u,v)
      rays++
      if(h){assert.ok(h.distance>970);continue}
      // The glazed opening on the north facade is the only way to see sky.
      const r=cast.ray,point=r.at(-r.origin.z/r.direction.z,new Vector3())
      assert.ok(r.direction.z<0 && point.x>=-1480 && point.x<=1780 && point.y>=940 && point.y<=2360,
        'open shell at yaw '+yaw+', pitch '+pitch)
    }
  }
  t.diagnostic(rays+' rays across both film orientations')
  const at=(origin,direction)=>{
    cast.set(new Vector3(...origin),new Vector3(...direction))
    return cast.intersectObjects(shell,false)[0]
  }
  const boards=[-5,5].map(x=>at([x,350,2700],[0,-1,0]))
  for(const h of boards)assert.equal(h.object.material.name,'Weighbridge floor')
  assert.ok(boards[0].uv.distanceTo(boards[1].uv)<.003,'footprints and window light are registered across a real board joint')
  const trim=[4180,4220].map(z=>at([1700,2732,z],[1,0,0]))
  for(const h of trim)assert.equal(h.object.material.name,'Weighbridge cornice')
  assert.ok(trim[0].uv.distanceTo(trim[1].uv)<.007,'the moulded profile crosses the old room extension in a continuous chart')
})
