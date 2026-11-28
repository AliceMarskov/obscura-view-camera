import * as T from 'three'
import {batch,beam,box} from './model.ts'
import {sceneryTexture} from './photographic.ts'

/** The timber shelter stands east of the boat approach. Its roof casts a
 * physical shadow in the side yard, clear of the route through the boat doors. */
export function coastShelter(){
  const frame=new T.Group(),wood=sceneryTexture('coast-cedar.webp')
  const posts=new T.MeshStandardMaterial({map:wood,color:0xa19a89,roughness:.91})
  const roof=new T.MeshStandardMaterial({map:wood,color:0x726e66,roughness:.94})
  posts.userData.tile=[340,650];roof.userData.tile=[550,800]
  const halfWidth=3130,halfLength=3170,eave=3040,ridge=4090
  for(const x of [-halfWidth,halfWidth]){
    box(frame,posts,x,eave-100,0,140,200,halfLength*2+320)
    for(const z of [-halfLength,-halfLength/3,halfLength/3,halfLength]){
      box(frame,posts,x,(eave-370)/2,z,145,eave+370,145)
      for(const direction of [-1,1]){
        if(Math.abs(z+direction*650)>halfLength)continue
        beam(frame,posts,[x,eave-710,z],[x,eave-170,z+direction*650],100)
      }
    }
  }
  for(let z=-halfLength-175;z<=halfLength+200;z+=490){
    for(const side of [-1,1])beam(frame,posts,[side*(halfWidth+245),eave-145,z],[0,ridge,z],98,112)
  }
  const run=halfWidth+300,rise=(ridge-eave)*run/halfWidth
  for(const side of [-1,1]){
    const board=box(frame,roof,side*run/2,ridge-rise/2+40,0,Math.hypot(run,rise),75,2*halfLength+550)
    board.rotation.z=-side*Math.atan2(rise,run)
  }
  frame.position.set(13955,15,20890)
  frame.rotation.y=-.855
  frame.name='Boat yard · timber drying shelter'
  return batch(frame)
}
