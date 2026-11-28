import * as T from 'three'
import type {createScenePreset} from './scenes.ts'

type Subject=ReturnType<typeof createScenePreset>
const MiB=1024*1024

function geometries(group:T.Object3D){
  const result=new Set<T.BufferGeometry>()
  group.traverse(o=>{if(o instanceof T.Mesh)result.add(o.geometry)})
  return result
}
function bytes(geometry:T.BufferGeometry){
  const arrays=new Set<ArrayBufferLike>()
  for(const a of Object.values(geometry.attributes))arrays.add('data' in a?a.data.array.buffer:a.array.buffer)
  if(geometry.index)arrays.add(geometry.index.array.buffer)
  let size=0
  for(const buffer of arrays)size+=buffer.byteLength
  return size
}

// Keep at most one inactive coast on the CPU. Its GPU resources are released
// on switching scenes. On phones retain just a bounded set of sand tiles.
export class CoastCache{
  subject?:Subject
  tiles=new Map<number,T.BufferGeometry>()
  keep(subject:Subject,roomy:boolean){
    this.clear()
    if(roomy){
      let total=0
      for(const geo of geometries(subject.group))total+=bytes(geo)
      if(total<=256*MiB){this.subject=subject;return}
    }
    const sand=subject.group.getObjectByName('Coast · sand dunes')
    if(!sand)return
    let remaining=12*MiB
    const tiles=sand.children.map((mesh,index)=>({geo:(mesh as T.Mesh).geometry,index}))
    tiles.sort((a,b)=>b.geo.attributes.position.count-a.geo.attributes.position.count)
    for(const {geo,index} of tiles){
      const size=bytes(geo)
      if(size<=remaining){this.tiles.set(index,geo);remaining-=size}
    }
  }
  clear(){this.subject=undefined;this.tiles.clear()}
}
