import * as T from 'three'
import {bevelBox,box} from './model.ts'
import {lookoutBoard} from './coast-lookout.ts'
import type {StationMaterials} from './coast-materials.ts'

/** Split at stock lengths. Square-cut ends remain plumb; the grain runs up
 * the rake. A recessed backing closes the joints against the roof lining. */
export function gableRake(parent:T.Group,m:StationMaterials,x0:number,x1:number,top0:number,top1:number,z:number,front:boolean){
  const run=x1-x0,rise=top1-top0,length=Math.hypot(run,rise),face=front?1:-1
  const joints=rise>0?[0,.36,.689,1]:[0,.274,.625,1]
  for(let i=1;i<joints.length;i++){
    const a=joints[i-1],b=joints[i],mid=(a+b)/2,stock=new T.Group()
    stock.matrixAutoUpdate=false
    stock.matrix.set(face*run/length,0,0,x0+mid*run, face*rise/length,1,0,top0+mid*rise-46, 0,0,face,z, 0,0,0,1)
    parent.add(stock)
    const seed=(rise>0?208:484)+(front?0:161)+i*23
    lookoutBoard(stock,m,0,0,0,(b-a)*length-1.3,92,52,seed,{exposure:1.12})
    if(i<joints.length-1){
      // Covers the gap behind the exposed ends; the lining stops inboard.
      const u=face*((b-a)*length/2)
      box(stock,m.lining,u,0,-24,100,82,20)
    }
  }
}

const mix=T.MathUtils.lerp,smooth=T.MathUtils.smoothstep
const noise=(n:number)=>{const x=Math.sin(n*77.419+8.31)*36173.71;return x-Math.floor(x)}
const clay=new T.Color(0x985f49),fired=new T.Color(0x795042),lime=new T.Color(0x8a8376)
const carbon=new T.Color(.037,.032,.030)

export function brickChimney(parent:T.Group,m:StationMaterials,x:number,z:number,bottom:number,courses:number){
  const pitch=75,w=476,d=564,h=courses*pitch,top=bottom+h+53
  let stock=courses*123
  function masonry(cx:number,y:number,cz:number,W:number,H:number,D:number,mortar=false){
    const seed=++stock,k=noise(seed)
    const piece=bevelBox(parent,m.brick,cx,y,cz,W,H,D,mortar?1.2:2.1+3.1*k)
    const geom=piece.geometry,p=geom.attributes.position
    const rgb=new Float32Array(3*p.count),body=new Float32Array(4*p.count)
    const base=mortar?lime:clay.clone().lerp(fired,.16+.5*k).multiplyScalar(.83+.35*noise(seed+41))
    const corner=[noise(seed+22)>.5?1:-1,noise(seed+34)>.28?1:-1,noise(seed+9)>.5?1:-1]
    for(let i=0;i<p.count;i++){
      let X=p.getX(i),Y=p.getY(i),Z=p.getZ(i)
      const damaged=mortar?0:smooth(k,.56,.98)*(1-smooth(Math.hypot(corner[0]*W/2-X,corner[1]*H/2-Y,corner[2]*D/2-Z),0,24))
      X-=corner[0]*damaged*4.3;Y-=corner[1]*damaged*3.5;Z-=corner[2]*damaged*2.8
      p.setXYZ(i,X,Y,Z)
      const qx=X+cx-x,qz=Z+cz-z,down=top-y-Y
      const wind=.5+.5*Math.sin(qx*.009+qz*.005+courses)
      const inside=(1-smooth(Math.abs(qx),150,193))*(1-smooth(Math.abs(qz),178,234))
      const soot=Math.max((1-smooth(down,5,148+170*wind))*(.43+.39*wind),inside*.93)
      rgb.set([mix(base.r,carbon.r,soot),mix(base.g,carbon.g,soot),mix(base.b,carbon.b,soot)],3*i)
      body.set([qx,down,qz,mortar?-1:k],4*i)
    }
    geom.computeVertexNormals()
    geom.setAttribute('color',new T.BufferAttribute(rgb,3))
    geom.setAttribute('brickSite',new T.BufferAttribute(body,4))
  }
  // Behind the four top courses the flue stays open. The corbel carries
  // the projecting cap, with lime mortar recessed a few mm from the brick.
  const throat=h-4*pitch
  masonry(x,bottom+throat/2,z,w-12,throat,d-12,true)
  for(let j=0;j<courses;j++){
    const y=bottom+pitch*(j+.5),rim=j>=courses-3?mix(12,26,(j-courses+3)/2):0
    const width=w+rim*2,depth=d+rim*2
    for(const side of [-1,1]){
      if(j>=courses-4){
        masonry(x,y,z+side*(depth/2-48),width-13,pitch,82,true)
        masonry(x+side*(width/2-48),y,z,82,pitch,depth-173,true)
      }
      const lengths=j%2?[width*.25,width*.5,width*.25]:[width*.5,width*.5]
      let a=-width/2
      for(const l of lengths){masonry(x+a+l/2,y,z+side*(depth/2-41),l-7,pitch-7,82);a+=l}
      const count=j%2?2:3,brick=(depth-164)/count
      for(let i=0;i<count;i++)masonry(x+side*(width/2-39),y,z+(i+.5-count/2)*brick,78,pitch-7,brick-7)
    }
  }
  for(const side of [-1,1]){
    // Split capstones straddle the joint below, with a visible inner return.
    for(const half of [-1,1])masonry(x+half*(w+90)/4,top-26.5,z+side*(d/2-20),(w+90)/2-3.8,53,125)
    masonry(x+side*(w/2-16),top-26.5,z,119,53,d-166)
  }
}
