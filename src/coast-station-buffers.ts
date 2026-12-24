import * as T from 'three'
import type {StationMaterials} from './scenes/coast-materials.ts'
import type {grassStock} from './scenes/coast-land.ts'

type Channel={array:T.TypedArray;itemSize:number;normalized:boolean}
type Piece<K extends string>={stock:K;name:string;shadow:boolean;receive:boolean;channels:Record<string,Channel>;
  index?:Channel;sphere?:[number,number,number,number]}
export type StationBuffers={pieces:Piece<keyof StationMaterials>[];seats:[number,number,number][];nextIsland:number}
export type GrassBuffers=Piece<keyof ReturnType<typeof grassStock>>[]

// The station builder outputs one identity-transform mesh per material. Hand
// off its finished typed arrays; images and shader hooks live on the main thread.
export function packPieces<K extends string>(group:T.Group,materials:Record<K,T.Material>){
  const stocks=new Map((Object.keys(materials) as K[]).map(k=>[materials[k],k]))
  const transfer=new Set<ArrayBuffer>()
  function channel({array,itemSize,normalized}:T.BufferAttribute):Channel{
    transfer.add(array.buffer as ArrayBuffer)
    return {array,itemSize,normalized}
  }
  const pieces=group.children.map(child=>{
    const mesh=child as T.Mesh<T.BufferGeometry,T.MeshStandardMaterial>,stock=stocks.get(mesh.material)
    if(!stock||!mesh.isMesh)throw new Error('Unexpected coastal mesh')
    const g=mesh.geometry,b=g.boundingSphere
    return {stock,name:mesh.name,shadow:mesh.castShadow,receive:mesh.receiveShadow,
      channels:Object.fromEntries(Object.entries(g.attributes).map(([k,a])=>[k,channel(a as T.BufferAttribute)])),
      index:g.index?channel(g.index):undefined,sphere:b?[b.center.x,b.center.y,b.center.z,b.radius] as Piece<K>['sphere']:undefined}
  })
  return {pieces,transfer:[...transfer]}
}

export function packStation(group:T.Group,materials:StationMaterials){
  const {pieces,transfer}=packPieces(group,materials)
  const seats=(materials.ramp.userData.nailSeats as T.Vector3[]).map(v=>v.toArray() as [number,number,number])
  const station:StationBuffers={pieces,seats,nextIsland:materials.loftWood.userData.nextIsland}
  return {station,transfer}
}

export function restoreStation(data:StationBuffers,materials:StationMaterials){
  materials.ramp.userData.nailSeats=data.seats.map(v=>new T.Vector3(...v))
  materials.loftWood.userData.nextIsland=data.nextIsland
  return restorePieces('coast.station',data.pieces,materials)
}
export function restorePieces<K extends string>(name:string,pieces:Piece<K>[],materials:Record<K,T.Material>){
  const group=new T.Group()
  group.name=name
  const attribute=(a:Channel)=>new T.BufferAttribute(a.array,a.itemSize,a.normalized)
  for(const p of pieces){
    const g=new T.BufferGeometry()
    for(const [key,a] of Object.entries(p.channels))g.setAttribute(key,attribute(a))
    if(p.index)g.setIndex(attribute(p.index))
    if(p.sphere){
      const [x,y,z,r]=p.sphere
      g.boundingSphere=new T.Sphere(new T.Vector3(x,y,z),r)
    }
    const mesh=new T.Mesh(g,materials[p.stock])
    mesh.name=p.name;mesh.castShadow=p.shadow;mesh.receiveShadow=p.receive;group.add(mesh)
  }
  return group
}
