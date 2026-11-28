import {boatRamp} from './coast-cart.ts'

const side=16600
export const cookedTileMinimum=80000

function coordinates(start:number,span:number,steps:number,lo:number,hi:number,detailLo:number,detailHi:number){
  const axis=[start]
  for(let i=0;i<steps;i++){
    const a=start+span*i/steps,b=start+span*(i+1)/steps
    const slices=span!==side?1:b>detailLo&&a<detailHi?18:b>lo&&a<hi?9:1
    for(let s=1;s<=slices;s++)axis.push(a+(b-a)*s/slices)
  }
  return axis
}

function refine(axis:number[],inside:(v:number)=>boolean){
  const result=[axis[0]]
  for(let i=1;i<axis.length;i++){
    const a=axis[i-1],b=axis[i]
    if(inside((a+b)/2))result.push((2*a+b)/3,(a+2*b)/3)
    result.push(b)
  }
  return result
}

function tile(x0:number,z0:number,width:number,depth:number,steps:number){
  const xs=coordinates(x0,width,steps,-10200,z0===0?7150:3300,-10300,1250)
  const baseZ=coordinates(z0,depth,steps,200,20800,8600,19800)
  const working=(z:number)=>z>boatRamp.workingToe-510&&z<boatRamp.workingToe+240
  const short=(z:number)=>z>boatRamp.shortRunJoint-510&&z<boatRamp.otherToe+300
  const apron=width===side&&depth===side&&z0===0
  const zs=apron?refine(baseZ,z=>working(z)||short(z)):baseZ
  const workingXs=apron&&x0===0?refine(xs,x=>x>330&&x<3600):xs
  const otherXs=apron&&x0===0?refine(xs,x=>x>3200&&x<6660):xs
  const rows=zs.map(z=>working(z)?workingXs:short(z)?otherXs:xs)
  const count=rows.reduce((n,row)=>n+row.length,0)
  const triangles=2*count-rows[0].length-rows[rows.length-1].length-2*(rows.length-1)
  return {zs,rows,count,triangles,casts:x0<14500&&x0+width>-10000&&z0<31000&&z0+depth>4000}
}

export function sandLayout(){
  const tiles=[]
  for(let row=-2;row<2;row++)for(let col=-2;col<2;col++)tiles.push(tile(col*side,row*side,side,side,39))
  const edge=2*side,outer=205000,inland=6*side,offshore=-4*side
  tiles.push(tile(-outer,-edge,outer-edge,outer+edge,40),tile(0,offshore,edge,-edge-offshore,78),
    tile(edge,offshore,inland-edge,edge-offshore,180),tile(edge,edge,inland-edge,outer-edge,40),
    tile(inland,-edge,outer-inland,outer+edge,40),tile(-edge,edge,2*edge,outer-edge,30))
  return tiles
}
