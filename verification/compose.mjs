// Start from a real throttled navigation and operate the camera as soon as the
// preview is visible. Check the NEXT exposure for the change, not just the UI.
import {localSite} from './local-site.mjs'
import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {mkdir,writeFile} from 'node:fs/promises'
import path from 'node:path'
const out=process.argv[2]??'.preview/compose'
await mkdir(out,{recursive:true})
const site=await localSite('dist'),browser=await chromium.launch({channel:'msedge'})
try{
 for(const study of [false,true])for(const mobile of [false,true]){
  const label=(study?'shift':'board')+'-'+(mobile?'mobile':'desktop')
  const page=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1550,height:1060},deviceScaleFactor:mobile?2:1,
    isMobile:mobile,hasTouch:mobile})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
  const client=await page.context().newCDPSession(page)
  await client.send('Network.enable')
  await client.send('Network.emulateNetworkConditions',{offline:false,latency:80,downloadThroughput:10e6/8,uploadThroughput:2e6/8,connectionType:'cellular4g'})
  site.log.length=0
  await page.addInitScript(()=>{
    const info=window.composing={}
    let changed=false,drew=false
    const watch=new MutationObserver(mutations=>{
      if(changed&&mutations.some(m=>m.target.width<m.target.height&&Number(m.target.dataset.samples)>0))drew=true
    })
    watch.observe(document,{subtree:true,attributes:true,attributeFilter:['data-samples']})
    addEventListener('click',e=>{
      if(e.target.closest('button[aria-label="旋转后背"],.tools button')&&document.querySelector('.preview-label')){
        changed=true
        info.clicked=Math.round(performance.now())
      }
    },true)
    function frame(){
      const c=document.querySelector('canvas[data-samples]')
      if(c&&Number(c.dataset.samples)>0&&c.dataset.detail==='preview'&&document.querySelector('.preview-label')){
        info.preview??=Math.round(performance.now())
        if(changed&&drew&&c.width<c.height&&!info.portrait){
          info.portrait=Math.round(performance.now())
          const gl=c.getContext('webgl2'),s=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0)
          gl.flush()
          function fence(){
            const status=gl.clientWaitSync(s,0,0)
            if(status===gl.TIMEOUT_EXPIRED){requestAnimationFrame(fence);return}
            if(status===gl.WAIT_FAILED)throw Error('GPU wait failed')
            gl.deleteSync(s);info.changedGPU=Math.round(performance.now())
          }
          requestAnimationFrame(fence)
        }
      }
      if(c?.dataset.converged==='true'&&c.dataset.detail==='full')info.done=Math.round(performance.now())
      if(!info.done)requestAnimationFrame(frame)
    }
    requestAnimationFrame(frame)
  })
  await page.goto(site.url+(study?'shift-study.html':'index.html?upright=1'),{waitUntil:'commit'})
  await page.waitForFunction(()=>window.composing.preview||window.composing.done)
  const button=name=>page.getByRole('button',{name,exact:true})
  const print=button(study?'保存整幅 PNG':'拍摄接触印样')
  assert.ok(await print.isDisabled())
  const turn=study?button('横幅'):button('旋转后背')
  await turn.click()
  await page.waitForFunction(()=>window.composing.changedGPU||window.composing.done)
  const save=key=>page.screenshot({path:path.join(out,label+'-'+key+'.jpg'),quality:93})
  await save('composing')
  await page.waitForFunction(()=>window.composing.done)
  const result=await page.evaluate(()=>window.composing)
  assert.ok(result.clicked<=result.portrait&&result.changedGPU<result.done,JSON.stringify(result))
  assert.ok(await print.isEnabled())
  const film=page.locator(study?'.live canvas':'.exposure canvas')
  assert.ok(await film.evaluate(c=>c.width<c.height))
  await save('final')
  assert.deepEqual(errors,[])
  console.log(label,result)
  await writeFile(path.join(out,label+'.json'),JSON.stringify({result,requests:site.log},null,2))
  await page.close()
 }
}finally{await browser.close();site.close()}
