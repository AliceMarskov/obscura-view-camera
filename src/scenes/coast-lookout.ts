import * as T from 'three'
import type {StationMaterials} from './coast-materials.ts'

type StockOptions={exposure?:number;nails?:boolean;mitre?:boolean;rake?:number}
// Frame pieces and mitred cornice faces share the same section. Dimensions
// and damage are in mm; +z faces the weather on each side of the octagon.
export function lookoutBoard(parent:T.Group,m:StationMaterials,x:number,y:number,z:number,
  w:number,h:number,depth:number,seed:number,options:StockOptions={}){
  const horizontal=w>h,long=Math.max(w,h),exposure=options.exposure??.84,rake=options.rake??0
  const pick=(n:number)=>{const v=Math.sin(seed*76.31+n*113.7)*9754.53;return v-Math.floor(v)}
  const smooth=T.MathUtils.smoothstep,grainAngle=pick(1)*6.28
  const steps=Math.min(64,Math.max(9,Math.ceil(long/28)))
  const geom=new T.BoxGeometry(w,h,depth,horizontal?steps:8,horizontal?8:steps,2)
  const p=geom.attributes.position,n=geom.attributes.normal,uv=geom.attributes.uv
  const state=new Float32Array(p.count*4),heads=new Float32Array(p.count*4)
  const pins=horizontal?
    [[-w/2+Math.min(.16*w,21+pick(2)*23),h*(pick(3)*.25-.08)],
     [w/2-Math.min(.19*w,24+pick(4)*17),h*(pick(5)*.2-.09)]]:
    [[w*(pick(2)*.24-.12),-h/2+Math.min(.20*h,37+pick(3)*44)],
     [w*(pick(4)*.23-.1),h/2-Math.min(.18*h,57+pick(5)*30)]]
  const notches=Array.from({length:5},(_,i)=>({
    at:(pick(13+i)-.5)*long,span:20+74*pick(27+i),cut:1.8+7.6*pick(44+i)**2,side:pick(68+i)<.43?1:-1,
  }))
  const edgeStops=[0,.023,.09,.28,.5,.73,.91,.977,1]
  function face(a:number,b:number,c:number){
    const cross=horizontal?b:a,along=horizontal?a:b,half=(horizontal?h:w)/2
    const rim=half-Math.abs(cross),end=long/2-Math.abs(along)
    const front=T.MathUtils.clamp(c/depth+.5,0,1)
    let nick=0
    for(const groove of notches){
      if(cross*groove.side<0)continue
      const v=Math.abs((along-groove.at)/groove.span)
      const fray=.79+.21*Math.sin(along/6.3+grainAngle)*Math.sin(along/3.8)
      nick+=groove.cut*(1-smooth(v,0,1))*fray
    }
    const recession=exposure*(1-smooth(rim,0,half*.31))*nick
    const crosstip=cross-Math.sign(cross)*recession*front
    const butt=exposure*(1-smooth(end,0,12))*(1+.9*Math.sin(cross/5.7+grainAngle))
    const foot=!horizontal&&w>50&&pick(70)>.24?1-smooth(b+h/2,4,70+88*pick(3)):0
    const fibreAt=w*(pick(46)>.5?.23:-.22)+2.2*Math.sin((b+h/2)/42+grainAngle)
    const opening=foot*(1-smooth(Math.abs(cross-fibreAt),.3,6.5))*front
    const lengthwise=along-Math.sign(along)*butt+opening*9*(1-smooth(b+h/2,0,26))
    let px=horizontal?lengthwise:crosstip
    const py=horizontal?crosstip:lengthwise
    const bevel=2.6*(1-smooth(Math.min(end,rim),0,3.1))
    const pz=c+py*rake-front*(bevel+1.4*recession)-6*opening
    if(options.mitre)px+=2*a/w*(pz-depth/2)*Math.tan(Math.PI/8)
    return {px,py,pz,rim,end,front,recession}
  }
  for(let i=0;i<p.count;i++){
    let a=p.getX(i),b=p.getY(i)
    if(horizontal)b=(edgeStops[Math.round(8*(b/h+.5))]-.5)*h
    else a=(edgeStops[Math.round(8*(a/w+.5))]-.5)*w
    const c=p.getZ(i),f=face(a,b,c)
    const across=horizontal?b:a,along=horizontal?a:b
    const cut=Math.abs(horizontal?n.getX(i):n.getY(i))>.8
    uv.setXY(i,pick(80)*4+(across+(cut?0:(depth/2-c)))/435,
      pick(81)*4+(cut?c:along)/545)
    state.set([f.end,f.rim,exposure,cut?-1:f.front],4*i)
    heads.set(options.nails===false?[0,-999,0,-999]:
      [a-pins[0][0],pins[0][1]-b,a-pins[1][0],pins[1][1]-b],4*i)
    p.setXYZ(i,f.px,f.py,f.pz)
  }
  geom.setAttribute('lookoutAge',new T.BufferAttribute(state,4))
  geom.setAttribute('lookoutNails',new T.BufferAttribute(heads,4))
  geom.computeVertexNormals()
  const timber=new T.Mesh(geom,m.lookout)
  timber.position.set(x,y,z);parent.add(timber)
  if(options.nails!==false)for(const [a,b] of pins){
    const f=face(a,b,depth/2)
    const pin=new T.Mesh(new T.CylinderGeometry(4.4,5.2,2.6,10),m.bolt)
    pin.rotation.x=Math.PI/2+Math.atan(rake)
    pin.position.set(x+f.px,y+f.py,z+f.pz+.3);parent.add(pin)
  }
  return timber
}
