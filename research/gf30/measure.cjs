// External verification harness. No Lens Bench source or catalogue is embedded.
// Tested against anvcor/lens-bench e680eb120bc1a343a45c5dd838adaca3091b756b.
// See README.md for staging the reference checkout and running with Node permissions.
const fs=require('node:fs'), path=require('node:path'), assert=require('node:assert/strict')
const hash=b=>require('node:crypto').createHash('sha256').update(b).digest('hex')
const lib=path.resolve(process.argv[2])
const check={
  'optics.cjs':'fb8872b9b98453ca2da07a7bc0f9ecab74fe059ec55d5d63357e25c34ed486ad',
  'glassdb.js':'5e032391e8f95597568666f063691bb9daa4d052f6ee80c7b72ed21ee688cefb',
  'gf30.json':'2d428f28c6455aff09f67e8faae628ebc354f5520693db13895ec776c0473d2d',
  'focus.json':'21ba9da8e7109a2d9735bc71fdb330910f6ec59675524465325a2ccd70bab6c9'}
const get=n=>fs.readFileSync(path.join(lib,n),'utf8')
for(const k in check)assert.equal(hash(get(k)),check[k],k+' revision mismatch')
global.GLASSDB_RAW=get('glassdb.js').split(String.fromCharCode(96))[1]
const O=require(path.join(lib,'optics.cjs'))
const lens=JSON.parse(get('gf30.json')), test=JSON.parse(get('focus.json'))
const ref=JSON.parse(fs.readFileSync(path.join(__dirname,'references.json'),'utf8'))
const wl=lens.wl.map(([nm,w])=>({nm:+nm,w:+w})), lam=wl[lens.pri].nm/1000
const freqs=[10,20,30,40],axes=['S','M'],rads=Math.PI/180
const R=[247.1074,23.0054,50.33,20.0711,438.6617,25.3736,31.0189,-25.1959,-52.7669,-35.4528,278.337,-45.9945,0,24.223,12.2052,-44.2557,-112.1941,21.3658,-16.084,-17.8071,-256.0233,46.0954,-32.9055,-207.148,300.0012,-118.6089,31.46,-39.5818,0,0]
// WO 2024/195273 A1, Tables 10 and 11. ED is a design effective diameter, not a measured housing.
const inf=[3.31,7.02,1.23,7.4,1,.7976,8.77,9.74,.84,1.03,10.55,6.9392,2.83,7.49,5.33,.43,1,7.13,.5,1.67,.12,6.56,1.713,2.09,1.4763,1.22,12.44,48.1062,3.2,1.0097]
const ed=[48.495,35.233,34.090,28.839,27.740,25.932,25.928,24.900,22.428,22.203,21.344,19.140,13.242,14.318,13.473,13.980,14.488,15.609,18.131,18.719,22.286,25.510,26.703,28.610,29.861,29.943,33.617,36.500,83.326,85.114]
const sdAp=ed.map(n=>n/2)
const max=a=>Math.max(...a),mean=a=>a.reduce((x,y)=>x+y,0)/a.length
const round=(x,d=6)=>Number(x.toFixed(d))
const uniq=a=>Array.from(new Set(a.map(h=>round(h,9)))).sort((x,y)=>x-y)
const comp=a=>({mae:mean(a.map(Math.abs)),max:max(a.map(Math.abs)),bias:mean(a),n:a.length})
const rigs=[['zero',0,0],['rise10',0,10],['rise15',0,15],['right10',10,0],['right15',15,0]]
const sensor=rigs.map(([name,dx,dy])=>({name,dx,dy,centre:Math.hypot(dx,dy),
  corners:[[1,1],[-1,1],[-1,-1],[1,-1]].map(([x,y])=>({point:(y>0?'T':'B')+(x>0?'R':'L'),h:Math.hypot(x*21.9+dx,y*16.45+dy)}))}))
const targets=uniq([0,...sensor.flatMap(s=>[s.centre,...s.corners.map(c=>c.h)]),43])
const hAll=uniq([...targets,...test.h,...ref.fuji[10].map(r=>r.h),...Array.from({length:44},(_,i)=>i)])
function setup({stock=true,wide=lens.fno,mask=true,offset=0,cfg=0}={}){
  const {surfaces:p,warnings}=O.parsePrescription(lens.tx)
  assert.equal(warnings.length,0);assert.equal(p.length,30)
  const c=lens.cfgs[cfg]
  for(const [i,d] of Object.entries(c.thi))p[i].T=d
  if(!stock){p[11].T=cfg===0?inf[11]:3.1340;p[22].T=cfg===0?inf[22]:5.5182}
  const opts={stopIdx:lens.stop-1,primary:lens.pri,lambdas:wl,fno:cfg?c.fno:wide,apertureMode:lens.apmode,
    rayAiming:lens.aim,objDist:c.obj,defocus:offset,freqs,mtfMode:'diff'}
  const sys=O.buildSystem(p,opts),angle=h=>O.angleForHeight(sys,h,lam)
  if(mask)sys.vig={th:lens.vigH.map(angle),...c.vig}
  assert.equal(lens.vigCoord,'stop');assert.ok(sys.aiming)
  return {sys,opts,angle,p}
}
const base=setup()
const surf=base.p
assert.ok(surf.every((s,i)=>Math.abs((s.R&&isFinite(s.R)?s.R:0)-R[i])<1e-6))
assert.ok(surf.every((s,i)=>[11,22].includes(i)||Math.abs(s.T-inf[i])<1e-7))
const fD=(p)=>O.firstOrder(p,.58756,12).efl
const constants={version:'e680eb120bc1a343a45c5dd838adaca3091b756b',wave:wl,primary:lens.pri,frequencies:freqs,
  fE:base.sys.efl,fD:fD(surf),fDpatentGaps:fD(setup({stock:false}).p),stopRadius:base.sys.sdStop,zImg:base.sys.zImg,
  magNear:setup({cfg:3}).sys.mag,nearDistance:setup({cfg:3}).sys.zImg+lens.cfgs[3].obj,
  fDnear:fD(setup({cfg:3}).p),diagonalDeg:2*base.angle(Math.hypot(21.9,16.45)),fullDeg:2*base.angle(43)}
// Independent geometric MTF diagnostic using the same equivalent stop ellipse as the diffraction calculation.
// In this lens the plain 'geo' mode has no hard radii to clip off-axis samples.
function geometric(env,th,vig,N){
  const {sys}=env, waves=wl.map(w=>w.nm/1000),grid=O.pupilGrid(N),n=grid.length
  const u=new Float64Array(n),v=new Float64Array(n),x=new Float64Array(n),y=new Float64Array(n),valid=new Uint8Array(n)
  grid.forEach(([a,b],i)=>{u[i]=a*vig.ax; v[i]=vig.cy+b*vig.ay})
  const batch=O.batchBind(sys,waves)
  batch.pupil(th,lam,n,u,v,x,y,valid)
  const sums=axes.map(()=>freqs.map(()=>[0,0])), out=O.batchOut(n)
  let total=0
  for(const [i,{w}] of wl.entries()){
    batch.launch(th,n,x,y,new Int32Array(n).fill(i),true,null,out)
    for(let j=0;j<n;j++)if(valid[j]&&out.OK[j]){
      total+=w
      for(let a=0;a<2;a++){
        const t=(a?out.Y[j]:out.X[j])*2*Math.PI
        for(let k=0;k<freqs.length;k++){
          sums[a][k][0]+=w*Math.cos(t*freqs[k]);sums[a][k][1]+=w*Math.sin(t*freqs[k])
        }
      }
    }
  }
  assert.ok(total>n*0.995*wl.reduce((s,l)=>s+l.w,0))
  return Object.fromEntries(axes.map((a,i)=>[a,sums[i].map(s=>Math.hypot(...s)/total)]))
}
function dist(env,t,w=lam){
  return O.aberrations(env.sys,{...env.opts,lambdas:[{nm:w*1000,w:1}],primary:0,nAberField:5,maxFov:t}).dist[0].pts.at(-1)[0]
}
function evaluate(env,heights,nGrid,geo=false){
  const {sys,opts,angle}=env
  const f=heights.map(angle)
  const mtf=O.mtfVsField(sys,{...opts,fieldsMTF:f,nGrid})
  const ri=O.relativeIllumination(sys,{...opts,riNrd:nGrid,riFields:f})
  assert.equal(ri.vigMode,'ellipse');assert.equal(heights[0],0)
  return heights.map((h,i)=>{
    const t=f[i],m=mtf.rows[i],r=ri.rows[i]
    assert.ok(Math.abs(m.imgHc-h)<1e-6&&Math.abs(r.imgH-h)<1e-6)
    assert.ok(r.ri>0&&m.T.concat(m.S).every(v=>v>0&&v<=1.00001))
    const d=dist(env,t)
    return {h,angle:t,dist:d,radialMM:h-h/(1+d/100),ri:r.ri,loss:-r.ev,chief:r.chiefDeg,
      diff:{S:m.S,M:m.T},...(geo?{geo:geometric(env,t,m.vig,Math.min(nGrid,96))}:{})}
  })
}
const at=(arr,h)=>{let v=arr.find(t=>Math.abs(t.h-h)<1e-6);assert.ok(v,'Missing h '+h);return v}
function delta(data,other){
  const errors=(key,fn=v=>v)=>comp(other.map(v=>fn(v[key])-fn(at(data,v.h)[key])))
  const m=other.flatMap(v=>axes.flatMap(a=>v.diff[a].map((y,i)=>100*(y-at(data,v.h).diff[a][i]))))
  return {mtfPP:comp(m),lossEV:errors('loss'),distPP:errors('dist')}
}
const main=evaluate(base,hAll,128,true)
const stats={fuji:{}}
for(const mode of ['diff','geo']){
  stats.fuji[mode]={}
  for(const f of [10,20,40]){
    const err=ref.fuji[f].flatMap(t=>axes.map(a=>100*(at(main,t.h)[mode][a][freqs.indexOf(f)]-t[a])))
    stats.fuji[mode][f]=comp(err)
  }
}
const cv=test.st[0]
stats.codeV30=comp(test.h.flatMap((h,i)=>axes.map(a=>100*(at(main,h).diff[a][2]-cv[a==='M'?'T':'S'][i]))))
const patent=ref.patent.map(t=>({...t,model:dist(base,t.angle,.58756),originalGaps:dist(setup({stock:false}),t.angle,.58756)}))
stats.patentD=comp(patent.map(v=>v.model-v.dist))
console.log('Baseline',constants,JSON.stringify(stats))
const variants={}
for(const [key,params,n] of [['grid64',{},64],['grid192',{},192],['patentGaps',{stock:false},128],['f56',{wide:5.6},128],['plus10um',{offset:.01},128],['minus10um',{offset:-.01},128]]){
  const alt=evaluate(setup(params),targets,n)
  stats[key]=delta(main,alt)
  variants[key]=alt
  console.log(key,stats[key].mtfPP.max)
}
// Alternative test only. The effective clear diameters in Table 10 are useful
// constraints, but do not specify the production barrel or identify the stop at f/8.
const edRI={},edMTF={}
for(const wide of [5.76,8,11]){
  const alt=setup({wide,mask:false})
  const {sys,opts,angle}=alt
  const ri=O.relativeIllumination(sys,{...opts,riFields:targets.map(angle),riNrd:160,sdAp})
  assert.equal(ri.vigMode,'aperture')
  edRI[wide]=ri.rows.map((v,i)=>({h:targets[i],loss:-v.ev}))
  sys.vig=O.setVig(sys,{...opts,sdAp,vigFields:targets.map(angle)})
  const m=O.mtfVsField(sys,{...opts,fieldsMTF:targets.map(angle),nGrid:128})
  edMTF[wide]=m.rows.map((r,i)=>({h:targets[i],S:r.S,M:r.T}))
}
// Diagnostic: compare the per-ray path, including a bisection solve, with the
// batched implementation at identical pupil density. Also verify the no-vig
// geometric routine against the plain geometric OTF on a round stop.
const probes=[0,27.39,Math.hypot(21.9,31.45),Math.hypot(36.9,16.45)]
const roundStop=setup({mask:false})
const nativeGeo=O.mtfVsField(roundStop.sys,{...roundStop.opts,fieldsMTF:probes.map(roundStop.angle),nGrid:64,mtfMode:'geo'})
const roundErrors=probes.flatMap((h,i)=>{
  const g=geometric(roundStop,roundStop.angle(h),{ax:1,ay:1,cy:0},64)
  return axes.flatMap(a=>g[a].map((z,j)=>z-nativeGeo.rows[i][a==='S'?a:'T'][j]))
})
stats.geometricCross=comp(roundErrors)
const quick=evaluate(base,probes,40)
O._cfg({batch:false,newton:false})
const slow=evaluate(setup(),probes,40)
O._cfg({batch:true,newton:true})
stats.scalar=delta(quick,slow)
// A 40 lp/mm diffraction-limited, incoherent, unobstructed circular pupil.
// This is a theoretical reference, not a claim about the manufacturer's method.
const ideal=w=>{const nu=w/1e6*40*5.6;return 2/Math.PI*(Math.acos(nu)-nu*Math.sqrt(1-nu*nu))}
stats.greenLimit=ideal(546.1)
stats.weightedLimit=wl.reduce((acc,v)=>acc+ideal(v.nm)*v.w,0)/wl.reduce((acc,v)=>acc+v.w,0)
console.log('Checks',stats.geometricCross,stats.scalar,stats.greenLimit)
const corners=sensor.flatMap(pos=>pos.corners.map(c=>{
  const {h}=c,r=at(main,h)
  return {source:'model_not_measured',name:pos.name,xShift:pos.dx,yShift:pos.dy,corner:c.point,height:r.h,
    ...Object.fromEntries(freqs.flatMap((f,i)=>axes.map(a=>[a+f,r.diff[a][i]]))),
    distPct:r.dist,deltaR_mm:r.radialMM,RI_axis:r.ri,lossAxis_EV:r.loss,lossFrameCenter_EV:r.loss-at(main,pos.centre).loss,
    S40geom:r.geo.S[3],M40geom:r.geo.M[3],S40patentGaps:at(variants.patentGaps,h).diff.S[3],M40patentGaps:at(variants.patentGaps,h).diff.M[3],
    EDloss_EV:at(edRI[5.76],h).loss,shiftLabIdealEV:2*Math.log2(1+(r.h/30)**2)}
}))
for(const p of sensor){
 const [a,b]=p.corners.map(c=>at(main,c.h))
 const entry=at(main,Math.max(...p.corners.map(c=>c.h)))
 const r=at(main,p.centre)
 console.log(p.name,entry.h,entry.diff.S[3],entry.diff.M[3],entry.dist,entry.loss,entry.loss-r.loss)
}
assert.ok(stats.codeV30.mae<3&&Math.abs(constants.fD-30.9009)<.05)
assert.ok(stats.grid192.mtfPP.max<0.2&&stats.grid192.lossEV.max<.001)
assert.ok(stats.scalar.mtfPP.max<.001&&stats.geometricCross.max<1e-6)
assert.ok(stats.patentD.max<0.15)
for(const c of corners)assert.ok(c.height<=42.5&&Math.abs(2**(-c.lossAxis_EV)-c.RI_axis)<1e-9)
const clean=(k,v)=>typeof v==='number'?round(v,8):v
const result={scope:'Predictions for the patent model at infinity, not measured production lens data. Only ref.fuji and ref.patent are digitized plot readings.',constants,stats,corners,ref,main,variants,patent,edRI,edMTF}
fs.writeFileSync('results.json',JSON.stringify(result,clean,1)+'\n')
fs.writeFileSync('corners.csv',[Object.keys(corners[0]).join(','),...corners.map(t=>Object.values(t).map(v=>clean(null,v)).join(','))].join('\n')+'\n')
