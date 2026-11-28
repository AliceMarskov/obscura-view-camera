import assert from 'node:assert/strict'
import {mkdir,writeFile} from 'node:fs/promises'
import path from 'node:path'
import {pathToFileURL} from 'node:url'
import {chromium} from 'playwright-core'

const input=process.argv[2]??'../暗箱-大画幅取景台.html',phone=process.argv.includes('--phone')
const local=!/^https?:/.test(input),url=local?pathToFileURL(path.resolve(input)):new URL(input)
if(!local)url.searchParams.set('scene','lamp-workshop')
const dir=path.resolve(process.env.LAMP_REVIEW_DIR??'.preview/lamp-lighting/after')
await mkdir(dir,{recursive:true})
const browser=await chromium.launch({channel:'msedge'})
try{
  const viewport=phone?{width:390,height:844}:{width:1440,height:900}
  const ctx=await browser.newContext({viewport,isMobile:phone,hasTouch:phone,deviceScaleFactor:phone?2:1,offline:local})
  const page=await ctx.newPage(),errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.addInitScript(()=>{
    const read=document.createElement('canvas')
    read.width=40;read.height=32
    const dc=read.getContext('2d',{willReadFrequently:true})
    function readPixels(canvas){
      dc.drawImage(canvas,0,0,read.width,read.height)
      return dc.getImageData(0,0,read.width,read.height).data
    }
    function difference(a,b){
      let total=0
      for(let i=0;i<a.length;i+=4)total+=Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2])
      return total/(a.length*.75)
    }
    const results={}
    window.responseAudit={results,arm(label,type){
      const canvas=document.querySelector('.exposure canvas'),base=readPixels(canvas)
      document.addEventListener(type,function start(e){
        if(type==='pointermove'&&!e.buttons)return
        document.removeEventListener(type,start,true)
        const time=performance.now()
        function changed(){
          if(difference(base,readPixels(canvas))>.55){
            results[label]=performance.now()-time
          }else requestAnimationFrame(changed)
        }
        requestAnimationFrame(changed)
      },true)
    }}
    function boot(){
      const shutter=document.querySelector('button[aria-label="拍摄接触印样"]')
      if(shutter&&results.controls===undefined)results.controls=performance.now()
      if(shutter&&!shutter.disabled&&!document.querySelector('.loading-scene')){
        if(results.shutter===undefined)results.shutter=performance.now()
        const canvas=document.querySelector('.exposure canvas')
        if(canvas&&Number(canvas.dataset.samples)>0){
          const px=readPixels(canvas);let min=255,max=0
          for(let i=0;i<px.length;i+=4){min=Math.min(min,px[i]);max=Math.max(max,px[i])}
          if(max-min>25){results.firstScene=performance.now();return}
        }
      }
      requestAnimationFrame(boot)
    }
    requestAnimationFrame(boot)
  })
  await page.goto(url.href)
  await page.waitForFunction(()=>window.responseAudit.results.firstScene!==undefined,null,{timeout:180000})
  const spans=()=>window.lampSpans?.concat(performance.getEntriesByType('mark').filter(x=>x.name.startsWith('qa:')).map(e=>({name:e.name,begin:e.startTime})))
  const coldBoot=await page.evaluate(()=>({...window.responseAudit.results}))
  const coldSpans=await page.evaluate(spans)
  if(process.argv.includes('--reload')){
    await page.reload()
    await page.waitForFunction(()=>window.responseAudit.results.firstScene!==undefined,null,{timeout:180000})
  }
  const ready=()=>page.waitForFunction(()=>document.querySelector('.exposure canvas')?.dataset.converged==='true',null,{timeout:180000})
  const btn=name=>page.getByRole('button',{name,exact:true})
  await ready()
  await page.evaluate(()=>window.responseAudit.arm('magnify','pointerdown'))
  if(phone)await btn('4×').tap();else await btn('4×').click()
  await page.waitForFunction(()=>window.responseAudit.results.magnify!==undefined)
  await ready();await btn('选择皮腔长度').click()
  const wheel=page.getByRole('slider',{name:'皮腔长度',exact:true})
  await wheel.scrollIntoViewIfNeeded()
  const box=await wheel.boundingBox(),x=box.x+box.width*.35,y=box.y+box.height*.5
  const old=Number(await wheel.getAttribute('aria-valuenow'))
  if(!phone)await page.mouse.move(x,y)
  await page.evaluate(()=>window.responseAudit.arm('rack','pointermove'))
  if(phone){
    const client=await ctx.newCDPSession(page)
    const dispatch=(type,points)=>client.send('Input.dispatchTouchEvent',{type,touchPoints:points})
    await dispatch('touchStart',[{x,y}]);await dispatch('touchMove',[{x:x+62,y}]);await dispatch('touchEnd',[])
  }else{
    await page.mouse.down();await page.mouse.move(x+62,y);await page.mouse.up()
  }
  await page.waitForFunction(()=>window.responseAudit.results.rack!==undefined)
  const next=Number(await wheel.getAttribute('aria-valuenow'));assert.notEqual(next,old)
  const result={browserVersion:browser.version(),mode:phone?'portrait touch emulation':'desktop',viewport,offline:local,
    domInteractive:await page.evaluate(()=>performance.getEntriesByType('navigation')[0].domInteractive),
    milliseconds:await page.evaluate(()=>window.responseAudit.results),coldBoot,extension:[old,next],errors,
    spans:await page.evaluate(spans),coldSpans}
  await writeFile(path.join(dir,'response-'+(phone?'phone':'desktop')+'.json'),JSON.stringify(result,null,2))
  assert.deepEqual(errors,[]);console.log(JSON.stringify(result))
}finally{await browser.close()}
