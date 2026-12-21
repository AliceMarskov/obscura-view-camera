// Numerical audit of the saved tables. Does not require a copy of Lens Bench.
const assert=require('node:assert/strict')
const fs=require('node:fs')
const R=require('./results.json'),L=require('./references.json')
const error=(a,b,abs=1e-6)=>assert.ok(Math.abs(a-b)<abs,a+' vs '+b)
const sample=(h,table=R.main)=>{
  const row=table.find(v=>Math.abs(v.h-h)<1e-6)
  assert.ok(row,'Missing sample at '+h)
  return row
}
const avg=a=>a.reduce((x,y)=>x+y,0)/a.length
const table=fs.readFileSync('corners.csv','utf8').trim().split(/\r?\n/)
assert.equal(table.length,21)
assert.equal(R.corners.length,20)
assert.deepEqual(table[0].split(','),Object.keys(R.corners[0]))
assert.deepEqual(R.ref,L)
assert.equal(R.constants.version,'e680eb120bc1a343a45c5dd838adaca3091b756b')
const seen=new Set()
for(const [index,c] of R.corners.entries()){
  assert.equal(c.source,'model_not_measured')
  assert.deepEqual(table[index+1].split(','),Object.values(c).map(String))
  assert.ok(['TL','TR','BR','BL'].includes(c.corner))
  const x=c.xShift+(c.corner[1]==='R'?21.9:-21.9),y=c.yShift+(c.corner[0]==='T'?16.45:-16.45)
  const key=c.name+':'+c.corner
  assert.ok(!seen.has(key))
  seen.add(key)
  error(c.height,Math.hypot(x,y))
  const f=sample(c.height)
  const mid=sample(Math.hypot(c.xShift,c.yShift))
  error(c.lossAxis_EV,-Math.log2(f.ri))
  error(c.lossFrameCenter_EV,Math.log2(mid.ri/f.ri))
  error(c.distPct,100*(c.height/(c.height-c.deltaR_mm)-1))
  error(c.shiftLabIdealEV,-Math.log2(Math.cos(Math.atan(c.height/30))**4))
  for(const [i,nu] of [10,20,30,40].entries())for(const a of ['S','M']){
    const v=c[a+nu]
    assert.ok(v>0&&v<1)
    error(f.diff[a][i],v)
  }
}
for(const [id,far] of Object.entries({zero:27.3900,rise10:34.3397,rise15:38.3238,right10:35.8917,right15:40.4006})){
  const corners=R.corners.filter(c=>c.name===id)
  assert.equal(corners.length,4)
  error(Math.max(...corners.map(c=>c.height)),far,.0001)
}
for(const [nu,rows] of Object.entries(L.fuji)){
  assert.equal(rows.length,12)
  assert.equal(rows.at(-1).h,27)
  for(const mode of ['diff','geo']){
    const d=rows.flatMap(t=>['S','M'].map(k=>100*Math.abs(sample(t.h)[mode][k][R.constants.frequencies.indexOf(+nu)]-t[k])))
    error(avg(d),R.stats.fuji[mode][nu].mae)
    error(Math.max(...d),R.stats.fuji[mode][nu].max)
  }
}
error(avg(R.patent.map(p=>Math.abs(p.model-p.dist))),R.stats.patentD.mae)
assert.ok(R.stats.grid192.mtfPP.max<.1)
assert.ok(R.stats.scalar.mtfPP.max<1e-4)
assert.ok(R.stats.geometricCross.max<1e-6)
assert.ok(R.stats.codeV30.mae<.65)
console.log('Verified 20 corner rows, 72 manufacturer chart samples, 11 patent points, grid and path checks.')
