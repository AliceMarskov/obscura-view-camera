// Build a diagnostic copy from the matching source without changing the shipping bundle or assets.
// node verification/coast-startup-profile.mjs FILE.html OUTPUT_DIRECTORY [--mobile] [--office|--lamp]
import assert from 'node:assert/strict'
import {mkdir,readFile,unlink,writeFile} from 'node:fs/promises'
import path from 'node:path'
import {pathToFileURL} from 'node:url'
import {gzipSync} from 'node:zlib'
import {createHash} from 'node:crypto'
import ts from 'typescript'
import {build} from 'esbuild'
import {chromium} from 'playwright-core'

const [file,out,...flags]=process.argv.slice(2)
const mobile=flags.includes('--mobile')
const scene=flags.includes('--office')?'weighbridge':flags.includes('--lamp')?'lamp-workshop':'coast-station'
assert(file&&out)
const selected={
  'bench.ts':['Bench.constructor','Bench.configureEnvironment','Bench.prepareViewMaterials','Bench.captureSubjectLight','Bench.setRig'],
  'ground-glass.ts':['createViewRenderer','GroundGlass.constructor','GroundGlass.render','GroundGlass.prepareMaterials','GroundGlass.drawObserverView'],
  'focus-contour.ts':['attach'],'probe-surfaces.ts':['ProbeSurfaces.constructor'],
  'coast.ts':['coastStation'],'coast-land.ts':['createCoastLand','coastSand','coastOcean','coastGrass','sandMaterial','yardRelief','toeSandTexture'],
  'coast-sand-deposits.ts':['depositYardSand'],'coast-sand-traffic.ts':['settleTrafficEdges','pressCrewFootprints','scuffApproach'],
  'coast-cart.ts':['pressCartRuts'],'coast-dune-grass.ts':['duneEdgeGrass'],'coast-station.ts':['createCoastStation','ShakeSkin.geometry','ShakeSkin.plane'],
  'coast-ramp.ts':['boatLaunchRamp'],'coast-loose-grit.ts':['gritOnSlipway'],'coast-strand.ts':['strandDebris'],
  'coast-shelter.ts':['coastShelter'],'coast-radiance.ts':['unpackCoastRadiance'],
  'coast-materials.ts':['coastIrradiance','stationMaterials'],'model.ts':['batch'],
  'coast-sand-bake.ts':['unpackSandSurvey'],'coast-terrain.ts':['prepareCoastTerrain'],
  'coast-timber-finish.ts':['nailSeatTexture'],'coast-grains.ts':['looseGrainTexture'],
  'scenery-field.ts':['readSceneryField'],'scenery-sky.ts':['ScenerySkyLoader.parse'],
  'weighbridge.ts':['loadWeighbridge','officeFile','officeModelLoader','radianceTexture','restoreMeasuredVertexLight'],
}
const plugin={name:'coast-startup-timers',setup(build){
  build.onLoad({filter:/\.ts$/},async args=>{
    const file=path.basename(args.path),names=selected[file]
    if(!names&&file!=='photographic.ts')return
    let code=await readFile(args.path,'utf8')
    if(file==='photographic.ts')code=code.replace('pending=false;for(const update', "window.coastStep('images-ready',performance.now());pending=false;for(const update")
    if(file==='bench.ts'){
      code=code.replace('const firstFilm=filmReady', "if(filmReady&&!window.stageRenderReady){window.stageRenderReady=true;window.coastStep('ready-to-render',performance.now())}const firstFilm=filmReady")
      code=code.replace('this.modelReady=true\n      this.film.setState',"window.coastStep('office-model-ready',performance.now());this.modelReady=true\n      this.film.setState")
      code=code.replace('const room=new RoomEnvironment()', "const roomBakeStart=performance.now();const room=new RoomEnvironment()").replace('room.dispose();pmrem.dispose()', "room.dispose();pmrem.dispose();window.coastStep('camera-model-probe',roomBakeStart)")
      code=code.replace('this.gl.compile(this.scene,this.camera)',"{const start=performance.now();this.gl.compile(this.scene,this.camera);window.coastStep('observer-prepare-materials',start)}")
      code=code.replace('const env=pmrem.fromScene(scene,','const probeStart=performance.now();const env=pmrem.fromScene(scene,')
               .replace('this.subjectRadiance[slot]=env;',"window.coastStep(slot===1?'probe observer':'probe film',probeStart);this.subjectRadiance[slot]=env;")
    }
    if(file==='ground-glass.ts')code=code.replace('renderer.render(scene,camera)',
      "const observationStart=performance.now();renderer.render(scene,camera);window.coastDraw('observer',observationStart,renderer)")
      .replace('this.renderer.render(scene, camera)',
      "const drawStart=performance.now();this.renderer.render(scene,camera);window.coastDraw('film',drawStart,this.renderer)")
    if(names){
      const source=ts.createSourceFile(file,code,ts.ScriptTarget.Latest,true),inserts=[]
      function visit(node){
        if((ts.isFunctionDeclaration(node)||ts.isConstructorDeclaration(node)||ts.isMethodDeclaration(node))&&node.body){
          const bare=ts.isConstructorDeclaration(node)?'constructor':node.name?.getText(source)
          const label=ts.isClassDeclaration(node.parent)?node.parent.name.text+'.'+bare:bare
          if(names.includes(label)||names.includes(bare)){
            inserts.push([node.body.getStart(source)+1,'const coastStart=performance.now();try{'])
            inserts.push([node.body.end-1,'}finally{window.coastStep('+JSON.stringify(label)+',coastStart)}'])
          }
        }
        ts.forEachChild(node,visit)
      }
      visit(source)
      for(const [at,insert] of inserts.sort((a,b)=>b[0]-a[0]))code=code.slice(0,at)+insert+code.slice(at)
    }
    return {contents:code,loader:'ts'}
  })
}}
await mkdir(out,{recursive:true})
const diagnostic=path.resolve(out,'diagnostic.html')
const bundled=await build({entryPoints:['src/standalone-workbench.ts'],outdir:out,write:false,bundle:true,
  format:'iife',platform:'browser',target:'es2022',jsx:'automatic',minify:true,legalComments:'inline',plugins:[plugin],
  define:{'process.env.NODE_ENV':'"production"'}})
const js=bundled.outputFiles.find(f=>!f.path.endsWith('.css')).text
const html=await readFile(file,'utf8')
const start='<script type="application/gzip" id="workbench-program">'
assert(html.includes(start))
const at=html.indexOf(start)+start.length
let instrumented=html.slice(0,at)+gzipSync(Buffer.from(js)).toString('base64')+html.slice(html.indexOf('</script>',at))
if(flags.includes('--station-worker')){
  const workerPlugin={name:'time-station-worker',setup(builder){
    builder.onLoad({filter:/coast-field-worker\.ts$/},async ({path:file})=>{
      const src=await readFile(file,'utf8')
      const code=src.replace('const stocks=stationGeometryMaterials(),fit=frameCoastStation(stocks)',
        'const frameStart=performance.now();const stocks=stationGeometryMaterials(),fit=frameCoastStation(stocks);const frameEnd=performance.now()')
        .replace('const packet=packStation','const fitStart=performance.now(); const packet=packStation')
        .replace('{station:packet.station}', '{station:packet.station,clocks:[frameStart,frameEnd,fitStart,performance.now()].map(t=>t+performance.timeOrigin)}')
      assert(code.includes('clocks:[')&&code.includes('const frameEnd'))
      return {contents:code,loader:'ts'}
    })
  }}
  const worker=await build({entryPoints:['src/coast-field-worker.ts'],write:false,bundle:true,
    format:'iife',platform:'browser',target:'es2022',minify:true,legalComments:'inline',plugins:[workerPlugin]})
  const tag='<script type="application/gzip" id="coast-field-worker">'
  const pos=instrumented.indexOf(tag)+tag.length
  assert(instrumented.includes(tag))
  instrumented=instrumented.slice(0,pos)+gzipSync(worker.outputFiles[0].contents).toString('base64')+instrumented.slice(instrumented.indexOf('</script>',pos))
}
await writeFile(diagnostic,instrumented)
const browser=await chromium.launch({channel:'msedge'})
try{
  const viewport=mobile?{width:390,height:844}:{width:1550,height:1060}
  const page=await browser.newPage({viewport,deviceScaleFactor:mobile?2:1,isMobile:mobile,hasTouch:mobile,offline:true})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  await page.addInitScript(()=>{
    const steps=window.coastSteps=[]
    window.coastStep=(name,start)=>steps.push({name,start,end:performance.now()})
    const draws=window.coastDraws={}
    window.coastDraw=(view,start,renderer)=>{
      if(!draws[view])draws[view]={start,end:performance.now(),calls:renderer.info.render.calls,
        triangles:renderer.info.render.triangles,programs:renderer.info.programs.length}
    }
    window.addEventListener('DOMContentLoaded',()=>window.coastStep('DOMContentLoaded',performance.now()))
    const marks=window.coastMarks={}
    document.addEventListener('ready-coast-station',()=>{marks.assets=performance.now()})
    document.addEventListener('ready-weighbridge',()=>{marks.officeAssets=performance.now()})
    document.addEventListener('ready-lamp-workshop',()=>{marks.lampAssets=performance.now()})
    window.Worker=new Proxy(Worker,{construct(target,args){
      const w=Reflect.construct(target,args)
      const t=performance.now()
      w.addEventListener('message',e=>{
        const event=e.data?.ground?'worker-ground':e.data?.station?'station-buffers':e.data?.failed?'worker-failed':'worker-finished'
        window.coastStep(event,t)
        if(e.data.clocks){
          const [start,end,fit,done]=e.data.clocks.map(t=>t-performance.timeOrigin)
          steps.push({name:'frame-station',start,end},{name:'fit-station',start:fit,end:done})
        }
      })
      return w
    }})
    function frame(){
      const canvas=document.querySelector('.exposure canvas')
      if(canvas&&marks.ui===undefined)marks.ui=performance.now()
      if(canvas&&!document.querySelector('.loading-scene')&&Number(canvas.dataset.samples)>0){
        if(marks.first===undefined){
          marks.first=performance.now()
          const gl=canvas.getContext('webgl2'),sync=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0)
          gl.flush()
          function poll(){
            const state=gl.clientWaitSync(sync,0,0)
            if(state===gl.TIMEOUT_EXPIRED){requestAnimationFrame(poll);return}
            gl.deleteSync(sync)
            if(state===gl.WAIT_FAILED)throw Error('GPU fence failed')
            marks.firstGPU=performance.now()
          }
          requestAnimationFrame(poll)
        }
        if(canvas.dataset.converged==='true'){marks.settled=performance.now();return}
      }
      requestAnimationFrame(frame)
    }
    requestAnimationFrame(frame)
  })
  const url=pathToFileURL(diagnostic)
  if(scene!=='coast-station')url.hash='scene='+scene
  await page.goto(url.href,{waitUntil:'commit'})
  await page.waitForFunction(()=>window.coastMarks.settled>0&&window.coastMarks.firstGPU>0,null,{timeout:180000})
  assert.equal(await page.getByRole('combobox',{name:'场景',exact:true}).inputValue(),scene)
  assert.deepEqual(errors,[])
  const profile=await page.evaluate(()=>({steps:window.coastSteps,marks:window.coastMarks,draws:window.coastDraws,navigation:performance.getEntriesByType('navigation')[0].toJSON()}))
  profile.sourceHash=createHash('sha256').update(html).digest('hex')
  profile.viewport=viewport
  profile.edge=browser.version()
  await writeFile(path.join(out,'profile.json'),JSON.stringify(profile,null,2))
  console.log(profile.marks)
  for(const s of profile.steps.filter(s=>s.end-s.start>25||s.name==='images-ready').sort((a,b)=>a.start-b.start))
    console.log(s.name,Math.round(s.start),Math.round(s.end),Math.round(s.end-s.start))
}finally{await browser.close();await unlink(diagnostic)}
