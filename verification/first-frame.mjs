// node verification/first-frame.mjs <dist or offline .html> <out> [--study] [--mobile]
//   [--scene=weighbridge] [--mbps=10 --latency=80] [--rounds=3] [--reload] [--save]
import {chromium} from 'playwright-core'
import {localSite} from './local-site.mjs'
import {pathToFileURL} from 'node:url'
import {mkdir,writeFile} from 'node:fs/promises'
import path from 'node:path'
import assert from 'node:assert/strict'

const [entry,out,...args]=process.argv.slice(2)
const option=key=>args.find(s=>s.startsWith('--'+key+'='))?.split('=')[1]
const mobile=args.includes('--mobile'),study=args.includes('--study'),throttle=Number(option('mbps')||0)
const scene=option('scene')||'coast-station'
const file=entry.endsWith('.html'),rounds=Number(option('rounds')||1)
const site=file?null:await localSite(entry)
const url=site?new URL(study?'shift-study.html':'index.html',site.url):pathToFileURL(path.resolve(entry))
if(scene!=='coast-station'){
  if(study||file)url.hash='scene='+scene
  else url.searchParams.set('scene',scene)
}
if(args.includes('--lesson'))url.searchParams.set('lesson','focus')
await mkdir(out,{recursive:true})
try{
 for(let index=1;index<=rounds;index++){
  const browser=await chromium.launch({channel:'msedge'})
  try{
    const page=await browser.newPage({isMobile:mobile,hasTouch:mobile,viewport:mobile?{width:390,height:844}:{width:1550,height:1060},
      deviceScaleFactor:mobile?2:1,offline:file,serviceWorkers:'block'})
    const errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())})
    page.on('requestfailed',r=>errors.push(r.failure()?.errorText+' '+r.url().slice(0,85)))
    page.on('console',m=>{if(m.type()==='error'||m.text().includes('INVALID_OPERATION'))errors.push(m.text().slice(0,450))})
    if(throttle){
      const c=await page.context().newCDPSession(page)
      await c.send('Network.enable')
      await c.send('Network.emulateNetworkConditions',{offline:false,latency:Number(option('latency')||80),
        downloadThroughput:throttle*1e6/8,uploadThroughput:2e6/8,connectionType:'cellular4g'})
    }
    await page.addInitScript(()=>{
      const t=window.measured={events:{},long:[],workers:[],api:{}}
      const ms=()=>Math.round(performance.now())
      new PerformanceObserver(l=>t.long.push(...l.getEntries().map(e=>[Math.round(e.startTime),e.duration]))).observe({type:'longtask',buffered:true})
      window.Worker=new Proxy(Worker,{construct(target,args){
        const worker=Reflect.construct(target,args),w=[ms()]
        t.workers.push(w)
        worker.addEventListener('message',e=>w.push([ms(),Object.keys(e.data||{})]))
        return worker
      }})
      const proto=WebGL2RenderingContext.prototype
      for(const key of ['compileShader','texStorage2D','texSubImage2D','bufferData','drawElements','drawArrays','getProgramParameter','getUniformLocation']){
        const original=proto[key]
        proto[key]=function(...args){
          if(t.events.submit)return original.apply(this,args)
          const s=performance.now()
          t.events[key]??=Math.round(s)
          const result=original.apply(this,args)
          const duration=performance.now()-s
          const v=t.api[key]??={sum:0,max:0,calls:0}
          v.calls++;v.sum+=duration;v.max=Math.max(v.max,duration)
          return result
        }
      }
      function fence(canvas,name){
        const gl=canvas.getContext('webgl2'),sync=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0)
        gl.flush()
        function poll(){
          const result=gl.clientWaitSync(sync,0,0)
          if(result===gl.TIMEOUT_EXPIRED){requestAnimationFrame(poll);return}
          gl.deleteSync(sync)
          if(result===gl.WAIT_FAILED)throw Error('GPU fence failed')
          t.events[name]=ms()
        }
        requestAnimationFrame(poll)
      }
      function frame(){
        const film=document.querySelector('canvas[data-samples],.exposure>canvas,.bay.live canvas')
        const e=t.events
        if(film)e.ui??=ms()
        if(film&&Number(film.dataset.samples)>0&&!document.querySelector('.loading-scene,.loader,.opening-film')){
          if(!e.submit){
            e.submit=ms()
            t.size=[film.width,film.height];t.first=film.dataset.detail||'full'
            const gl=film.getContext('webgl2'),ext=gl.getExtension('WEBGL_debug_renderer_info')
            if(ext)t.gpu=gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)
            fence(film,'firstGPU')
          }
          if(film.dataset.detail!=='preview'&&!e.finalSubmit){
            e.finalSubmit=ms()
            fence(film,'fullGPU')
          }
          if(film.dataset.converged==='true'){
            t.count=film.dataset.samples
            e.settled=ms();fence(film,'settledGPU');return
          }
        }
        requestAnimationFrame(frame)
      }
      requestAnimationFrame(frame)
    })
    for(const stage of args.includes('--reload')?['cold','warm']:['cold']){
      const label=stage+'-'+index
      if(site)site.log.length=0
      if(stage==='cold')await page.goto(url.href,{waitUntil:'commit'})
      else await page.reload({waitUntil:'commit'})
      const save=async name=>{
        const data=await page.locator('canvas[data-samples]').first().evaluate(c=>c.toDataURL().split(',')[1])
        await writeFile(path.join(out,label+'-'+name+'.png'),Buffer.from(data,'base64'))
      }
      if(args.includes('--save')&&index===1&&stage==='cold'){
        await page.waitForFunction(()=>window.measured?.events.firstGPU,null,{timeout:90000})
        if(await page.evaluate(()=>window.measured.first==='preview'))await save('preview')
      }
      try{
        await page.waitForFunction(()=>window.measured?.events.settledGPU&&window.measured?.events.fullGPU||document.querySelector('.missing-asset,.error'),null,{timeout:90000})
        assert.deepEqual(errors,[])
        assert.equal(await page.locator('.missing-asset,.error').count(),0)
      }catch(error){
        console.log(errors,await page.evaluate(()=>[document.body.innerText.slice(0,240),window.measured]))
        throw error
      }
      const data=await page.evaluate(()=>({...window.measured,version:document.documentElement.dataset.version,
        retainedJob:Boolean(window.coastFieldJob),scene:document.querySelector('select[aria-label="场景"]')?.value,
        files:performance.getEntriesByType('resource').filter(r=>r.name.startsWith('http')).map(r=>[new URL(r.name).pathname,Math.round(r.startTime),Math.round(r.responseEnd),r.encodedBodySize,r.transferSize])}))
      if(!args.includes('--lesson'))assert.equal(data.scene,scene)
      if(args.includes('--save')&&index===1)await save('full')
      const traffic=site?.log.map(r=>[r.name,r.requested-site.log[0].requested,r.bytes])??[]
      Object.assign(data,{traffic,mobile,study,scene,mbps:throttle,latency:throttle?Number(option('latency')||80):0,edge:browser.version(),source:entry,errors})
      await writeFile(path.join(out,label+'.json'),JSON.stringify(data,null,2))
      const {ui,compileShader,submit,firstGPU,fullGPU,settledGPU}=data.events
      console.log(label,data.first,[ui,compileShader,submit,firstGPU,fullGPU,settledGPU].join('/'),data.workers.map(w=>w.at(-1)[0]).join('/'),Math.max(...data.long.map(l=>l[1])),traffic.reduce((s,r)=>s+r[2],0))
      if(args.includes('--cached')){
        if(stage==='cold'){
          await page.evaluate(async()=>{
            const start=performance.now()
            const key=new URL('scenery/generated-sand',location.href)
            while(!await caches.match(key)){
              if(performance.now()-start>12000)throw Error('The sand cache was not written')
              await new Promise(resolve=>setTimeout(resolve,50))
            }
          })
        }else assert.ok(data.workers.some(w=>w.some(a=>a[1]?.includes('cached'))),'missing warm cache hit')
      }
    }
  }finally{await browser.close()}
 }
}finally{site?.close()}
