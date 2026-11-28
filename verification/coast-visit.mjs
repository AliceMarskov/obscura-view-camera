// node verification/coast-visit.mjs BEFORE.html AFTER.html result.json [pairs] [--mobile]
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {copyFile,mkdir,mkdtemp,readFile,rmdir,unlink,writeFile} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import path from 'node:path'
import {pathToFileURL} from 'node:url'
import {chromium} from 'playwright-core'

const [before,after,out,pairs='3',...options]=process.argv.slice(2)
const mobile=options.includes('--mobile'),viewport=mobile?{width:390,height:844}:{width:1550,height:1060}
const openingScene=options.find(o=>o.startsWith('--scene='))?.slice(8)??'coast-station'
assert(['coast-station','weighbridge','lamp-workshop'].includes(openingScene))
assert(openingScene==='coast-station'||options.includes('--opening-only'))
const freshFile=options.includes('--fresh-file')
const frameDirectory=options.find(o=>o.startsWith('--archive-frames='))?.slice('--archive-frames='.length)
const bothViews=options.includes('--both-views')&&!mobile
const openObserver=options.includes('--open-observer')
assert(!openObserver||mobile&&options.includes('--opening-only'),'Observer reveal requires a single-view phone visit')
const filmOnlyControl=options.includes('--film-only-control')
assert(!filmOnlyControl||!bothViews,'The single-view control cannot wait for the observer')
const terrainOnly=options.find(o=>o.startsWith('--terrain='))?.slice(10)
const secondFactor=options.some(o=>o.startsWith('--handoff='))?'handoff':'observer'
const factorPrefix='--'+secondFactor+'='
const secondOnly=options.find(o=>o.startsWith(factorPrefix))?.slice(factorPrefix.length)
assert(Boolean(terrainOnly)===Boolean(secondOnly),'Supply both single-change editions for a four-way comparison')
const sources=terrainOnly?{before,terrain:terrainOnly,[secondFactor]:secondOnly,after}:{before,after}
const cpuRate=Number(options.find(o=>o.startsWith('--cpu='))?.slice(6)??1)
assert(Number.isFinite(cpuRate)&&cpuRate>=1,'Use --cpu with a slowdown factor of at least 1')
const report={openingScene,viewport,deviceScaleFactor:mobile?2:1,mobileEmulation:mobile,cpuRate,freshFile,bothViews,openObserver,filmOnlyControl,files:{},runs:[]}
for(const [label,file] of Object.entries(sources)){
  const bytes=await readFile(file)
  report.files[label]={name:path.basename(file),bytes:bytes.length,sha256:createHash('sha256').update(bytes).digest('hex')}
}
await mkdir(path.dirname(out),{recursive:true})
if(frameDirectory)await mkdir(frameDirectory,{recursive:true})

function installWatch(trackObserver){
  const watch=window.coastVisit={start:0,times:{}}
  function frame(){
    const c=document.querySelector('.exposure canvas'),t=watch.times
    if(t){
      const mark=(name,surface=c)=>{
        if(t[name+'Submitted']!==undefined)return
        const start=watch.start
        t[name+'Submitted']=Math.round(performance.now()-start)
        const owner=surface.dataset.sharedView==='film'?c:surface
        const gl=owner.getContext('webgl2'),sync=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0)
        gl.flush()
        function poll(){
          const state=gl.clientWaitSync(sync,0,0)
          if(state===gl.TIMEOUT_EXPIRED){requestAnimationFrame(poll);return}
          gl.deleteSync(sync)
          if(state===gl.WAIT_FAILED){t.error='GPU sync failed';return}
          t[name+'GPU']=Math.round(performance.now()-start)
        }
        requestAnimationFrame(poll)
      }
      if(c && !document.querySelector('.loading-scene,.opening-film') && Number(c.dataset.samples)>0){
        mark('first')
        if(c.dataset.converged==='true'){mark('settled');t.samples=Number(c.dataset.samples)}
      }
      if(trackObserver&&watch.start===0&&t.observerSubmitted===undefined){
        const tag=document.querySelector('[data-tag="camera"]'),stage=document.querySelector('.scene-canvas')
        if(stage?.clientWidth&&tag?.style.left)mark('observer',stage)
      }
    }
    requestAnimationFrame(frame)
  }
  requestAnimationFrame(frame)
  document.addEventListener('change',e=>{
    if(e.target?.getAttribute('aria-label')!=='场景')return
    // The scene's first draw must have written new samples. setState alone leaves the old count in the DOM.
    const c=document.querySelector('.exposure canvas')
    watch.times=null;watch.start=performance.now()
    const observer=new MutationObserver(records=>{
      if(!records.some(r=>r.attributeName==='data-samples'))return
      watch.times={};observer.disconnect()
    })
    observer.observe(c,{attributes:true,attributeFilter:['data-samples']})
  },true)
}

async function visit(file){
  const browser=await chromium.launch({channel:'msedge'})
  try{
    const context=await browser.newContext({viewport,offline:true,serviceWorkers:'block',isMobile:mobile,hasTouch:mobile,deviceScaleFactor:report.deviceScaleFactor})
    const page=await context.newPage(),errors=[]
    if(cpuRate>1){
      const cdp=await context.newCDPSession(page)
      await cdp.send('Emulation.setCPUThrottlingRate',{rate:cpuRate})
    }
    page.on('pageerror',e=>errors.push(e.message))
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
    page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())})
    page.setDefaultTimeout(120000)
    if(filmOnlyControl)await page.addInitScript(()=>{
      const observer=new MutationObserver(()=>{
        if(!document.documentElement)return
        const style=document.createElement('style')
        style.textContent='.scene-canvas,.observer-surfaces{display:none!important}'
        document.documentElement.append(style)
        observer.disconnect()
      })
      observer.observe(document,{subtree:true,childList:true})
    })
    await page.addInitScript(installWatch,bothViews)
    if(options.includes('--phases'))await page.addInitScript(()=>{
      const stages=window.coastPhases={}
      document.addEventListener('ready-coast-station',()=>{stages.coastData=performance.now()},{once:true})
      document.addEventListener('ready-lamp-workshop',()=>{stages.lampData=performance.now()},{once:true})
      document.addEventListener('ready-weighbridge',()=>{stages.officeData=performance.now()},{once:true})
      document.addEventListener('DOMContentLoaded',()=>{stages.dom=performance.now()},{once:true})
      const compile=WebGL2RenderingContext.prototype.compileShader
      WebGL2RenderingContext.prototype.compileShader=function(shader){
        const key=this.canvas.closest('.exposure')?'filmSetup':'observerSetup'
        stages[key]??=performance.now()
        return compile.call(this,shader)
      }
    })
    if(options.includes('--profile'))await page.addInitScript(()=>{
      const times=window.visitBreakdown={}
      const mark=k=>{times[k]=Math.round(performance.now())}
      document.addEventListener('ready-coast-station',()=>mark('coastParsed'))
      document.addEventListener('ready-weighbridge',()=>mark('officeParsed'))
      document.addEventListener('DOMContentLoaded',()=>mark('documentReady'))
      if(window.createImageBitmap){
        const create=window.createImageBitmap.bind(window)
        window.createImageBitmap=(...args)=>{
          if(times.firstBitmapStart===undefined)mark('firstBitmapStart')
          times.bitmaps=(times.bitmaps??0)+1
          return create(...args).then(bitmap=>{mark('lastBitmapEnd');return bitmap})
        }
      }
      window.Worker=new Proxy(Worker,{construct(target,args){
        const w=Reflect.construct(target,args);mark('workerStart');w.addEventListener('message',()=>mark('workerEnd'),{once:true});return w
      }})
      const observer=new MutationObserver(()=>{
        if(document.querySelector('.exposure canvas')){
          mark('canvases');observer.disconnect()
        }
      })
      observer.observe(document,{childList:true,subtree:true})
      const proto=WebGL2RenderingContext.prototype
      // Distinguish the camera model's environment bake (also runs in a
      // hidden observer context) from the first draw of actual office objects.
      const shaders=new WeakMap(),programs=new WeakMap()
      const source=proto.shaderSource,attach=proto.attachShader
      proto.shaderSource=function(shader,code){
        shaders.set(shader,code.match(/#define SHADER_NAME ([^\s]+)/)?.[1]??'unnamed')
        return source.call(this,shader,code)
      }
      proto.attachShader=function(program,shader){
        programs.set(program,shaders.get(shader))
        return attach.call(this,program,shader)
      }
      const link=proto.linkProgram
      const contextName=gl=>gl.canvas.closest('.exposure')?
        (document.querySelector('.scene-canvas')?.dataset.sharedView==='film'?'shared':'film'):'observer'
      proto.linkProgram=function(program){
        const role=contextName(this)
        times[role+'.programs']=(times[role+'.programs']??0)+1
        return link.call(this,program)
      }
      for(const name of ['getProgramInfoLog','texSubImage2D','bufferData','drawElements','getProgramParameter']){
        const fn=proto[name]
        proto[name]=function(...args){
          const t=performance.now(),value=fn.apply(this,args),key=contextName(this)+'.'+name
          times[key]=(times[key]??0)+(performance.now()-t)
          if(name==='getProgramInfoLog'){
            const group=key.split('.')[0]+'.waitByProgram',n=programs.get(args[0])??'unknown'
            const waits=times[group]??={}
            waits[n]=(waits[n]??0)+(performance.now()-t)
          }
          return value
        }
      }
    })
    const url=pathToFileURL(path.resolve(file))
    if(openingScene!=='coast-station')url.hash=new URLSearchParams({scene:openingScene}).toString()
    await page.goto(url.href,{waitUntil:'commit'})
    const menu=page.getByRole('combobox',{name:'场景',exact:true})
    async function settled(scene){
      await page.waitForFunction(both=>{
        const visit=window.coastVisit,t=visit?.times
        return t?.error||t?.settledGPU!=null&&t.firstGPU!=null&&(!both||visit.start!==0||t.observerGPU!=null)
      },bothViews)
      const times=await page.evaluate(()=>window.coastVisit.times)
      assert(!times.error);assert.equal(await menu.inputValue(),scene);assert.equal(await page.getByRole('alert').count(),0)
      return times
    }
    const first=await settled(openingScene)
    const lens=await page.getByRole('combobox',{name:'镜头',exact:true}).inputValue()
    if(openingScene==='coast-station')assert.equal(lens,'standard150')
    async function pixels(){
      const snapshot=await page.locator('.exposure canvas').first().evaluate(async (c,keep)=>{
        const image=document.createElement('canvas');image.width=c.width;image.height=c.height
        const ctx=image.getContext('2d');ctx.drawImage(c,0,0)
        const data=ctx.getImageData(0,0,c.width,c.height).data
        const digest=new Uint8Array(await crypto.subtle.digest('SHA-256',data))
        const hash=[...digest].map(x=>x.toString(16).padStart(2,'0')).join('')
        return {hash,png:keep?image.toDataURL().split(',')[1]:null}
      },Boolean(frameDirectory))
      if(snapshot.png)await writeFile(path.join(frameDirectory,snapshot.hash+'.png'),Buffer.from(snapshot.png,'base64'))
      return snapshot.hash
    }
    const firstImage=await pixels()
    let observerImage
    if(bothViews&&options.includes('--verify-observer')){
      observerImage=await page.locator('.scene-canvas').evaluate(async canvas=>{
        const copy=document.createElement('canvas')
        copy.width=canvas.width;copy.height=canvas.height
        const ctx=copy.getContext('2d')
        ctx.drawImage(canvas,0,0)
        const pixels=ctx.getImageData(0,0,copy.width,copy.height).data
        const digest=await crypto.subtle.digest('SHA-256',pixels)
        return Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,'0')).join('')
      })
    }
    const device=await page.locator('.exposure canvas').first().evaluate(c=>{
      const gl=c.getContext('webgl2'),ext=gl.getExtension('WEBGL_debug_renderer_info')
      return {width:c.width,height:c.height,renderer:ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER),
        deviceMemory:navigator.deviceMemory,compact:matchMedia('(pointer:coarse), (max-width:900px)').matches,
        overflow:document.documentElement.scrollWidth-innerWidth}
    })
    if(options.includes('--opening-only')){
      const phases=await page.evaluate(()=>{
        if(!window.coastPhases)return
        const nav=performance.getEntriesByType('navigation')[0]
        return {...window.coastPhases,fileEnd:nav.responseEnd}
      })
      const onDeviceFirstMs=await page.evaluate(()=>{
        if(!document.documentElement.hasAttribute('data-office-study'))return null
        return performance.getEntriesByName('office-first-photo','mark')[0]?.startTime??0
      })
      if(onDeviceFirstMs!==null)assert(onDeviceFirstMs>0,'试验版应记录本机毛玻璃首帧')
      const breakdown=await page.evaluate(()=>window.visitBreakdown)
      let reveal
      if(openObserver){
        const button=page.getByRole('button',{name:'机位',exact:true})
        await button.evaluate(el=>{
          const canvas=document.querySelector('.scene-canvas'),tag=document.querySelector('[data-tag="camera"]')
          if(canvas.clientWidth||tag.style.left)throw Error('机位观察已打开，无法测量第一次切换')
          el.addEventListener('click',()=>{
            const start=performance.now(),timing=window.observerReveal={start}
            function drawn(){
              if(!canvas.clientWidth||!tag.style.left){requestAnimationFrame(drawn);return}
              timing.submitted=performance.now()-start
              const owner=canvas.dataset.sharedView==='film'?document.querySelector('.exposure > canvas'):canvas
              const gl=owner.getContext('webgl2'),fence=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0)
              gl.flush()
              function complete(){
                const state=gl.clientWaitSync(fence,0,0)
                if(state===gl.TIMEOUT_EXPIRED){requestAnimationFrame(complete);return}
                gl.deleteSync(fence)
                if(state===gl.WAIT_FAILED){timing.error='GPU sync failed';return}
                timing.gpu=performance.now()-start
              }
              requestAnimationFrame(complete)
            }
            requestAnimationFrame(drawn)
          },{once:true,capture:true})
        })
        await button.click()
        await page.waitForFunction(()=>window.observerReveal?.gpu||window.observerReveal?.error)
        reveal=await page.evaluate(()=>({...window.observerReveal,totalBreakdown:window.visitBreakdown}))
        assert(!reveal.error)
      }
      assert.deepEqual(errors,[])
      return {first,firstImage,observerImage,device,lens,edge:browser.version(),phases,onDeviceFirstMs,breakdown,reveal}
    }
    await menu.selectOption('lamp-workshop');await settled('lamp-workshop')
    await menu.selectOption('coast-station');const returned=await settled('coast-station')
    const returnedImage=await pixels()
    assert.deepEqual(errors,[])
    return {first,returned,firstImage,returnedImage,device,edge:browser.version()}
  }finally{await browser.close()}
}
// Across four rounds every edition is first once and follows every other
// edition once. A fresh browser alone does not clear the OS or driver caches.
const fourWay=[
  ['before','terrain','after',secondFactor],['terrain',secondFactor,'before','after'],
  [secondFactor,'after','terrain','before'],['after','before',secondFactor,'terrain']
]
for(let i=0;i<Number(pairs);i++){
  const order=options.includes('--baseline-only')?['before']:terrainOnly?fourWay[i%4]:i%2?['after','before']:['before','after']
  for(const version of order){
    const source=sources[version]
    const folder=freshFile?await mkdtemp(path.join(tmpdir(),'obscura-visit-')):undefined
    const target=folder?path.join(folder,'暗箱-大画幅取景台.html'):source
    let r
    try{
      if(folder)await copyFile(source,target)
      r=await visit(target)
    }finally{
      if(folder){await unlink(target);await rmdir(folder)}
    }
    report.runs.push({version,round:i+1,...r})
    await writeFile(out,JSON.stringify(report,null,2)+'\n')
    console.log(i+1,version,r.first.firstGPU,r.returned?.firstGPU,r.firstImage.slice(0,10),r.returnedImage?.slice(0,10))
  }
}
