// Exercise deliberately delayed and failed material requests through the
// production entry points. No hooks into the application's state are needed.
import assert from 'node:assert/strict'
import path from 'node:path'
import {mkdir,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {localSite} from './local-site.mjs'

const out=path.resolve(process.argv[2]??'.preview/overview')
await mkdir(out,{recursive:true})
let intercept
const site=await localSite('dist',(url,res)=>intercept?.(url,res))
const browser=await chromium.launch({channel:'msedge'})
const report=[]
try{
  for(const study of [false,true])for(const mobile of [false,true]){
    const prefix=(study?'shift':'board')+'-'+(mobile?'mobile':'desktop')
    const page=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1550,height:1060},
      hasTouch:mobile,isMobile:mobile,deviceScaleFactor:mobile?2:1})
    const errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    page.on('console',m=>{if((m.type()==='error'&&!m.text().includes('404'))||m.text().includes('INVALID_OPERATION'))errors.push(m.text().slice(0,200))})
    const url=site.url+(study?'shift-study.html':'index.html')
    const film=page.locator(study?'.live canvas':'.exposure>canvas')
    const button=name=>page.getByRole('button',{name,exact:true})
    const scene=page.getByRole('combobox',{name:'场景',exact:true})
    const zoom=button('4×'),focus=button(study?'峰值':'峰值对焦'),print=button(study?'保存整幅 PNG':'拍摄接触印样')
    const stitch=button(study?'三张接片':'移轴接片')
    const shot=async key=>page.screenshot({path:path.join(out,prefix+'-'+key+'.jpg'),quality:91})
    const settled=async()=>{
      await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))))
      await page.waitForFunction(()=>!document.querySelector('.preview-label,.opening-film,.loading-scene,.loader,.missing-asset')&&document.querySelector('canvas[data-samples]')?.dataset.converged==='true')
    }
    const preview=async()=>{
      await page.waitForFunction(()=>document.querySelector('canvas[data-detail="preview"]')&&document.querySelector('.preview-label'))
      assert.equal(await film.getAttribute('data-converged'),'false')
      for(const control of [zoom,focus,print,stitch])assert.equal(await control.isDisabled(),true)
      assert.ok(await button(study?'留作 A':'选择皮腔长度').isDisabled())
      assert.ok(await scene.isEnabled())
      assert.ok(await page.evaluate(()=>document.body.scrollWidth<=innerWidth+1&&[...document.querySelectorAll('.preview-label,.missing-asset')].every(el=>el.getBoundingClientRect().right<=innerWidth+1)))
    }
    const ready=async()=>{
      await settled()
      assert.equal(await film.getAttribute('data-detail'),'full')
      for(const control of [zoom,focus,print,stitch])assert.ok(await control.isEnabled())
    }
    const raw=async key=>{
      const png=await film.evaluate(c=>c.toDataURL().split(',')[1])
      await writeFile(path.join(out,prefix+'-'+key+'.png'),Buffer.from(png,'base64'))
    }
    // A single essential missing shadow must block normal exposure.
    // A missing full-size detail may still allow composition and retry.
    const missing=new Set(['/scenery/coast-apron-sun.webp','/scenery/coast-timber-detail.webp'])
    let requests=[]
    intercept=async (name,res)=>{
      requests.push(name)
      if(missing.delete(name)){res.writeHead(404);res.end();return true}
    }
    page.setDefaultTimeout(65000)
    await page.goto(url)
    await page.locator('.missing-asset').waitFor()
    assert.ok(await page.locator('.missing-asset').innerText().then(s=>s.includes('coast-apron-sun')))
    assert.ok(await print.isDisabled())
    await shot('base-retry')
    await button('重试').click()
    await preview()
    await page.locator('.retry-preview').waitFor()
    const before=await film.evaluate(c=>c.toDataURL().slice(-600))
    if(study){
      const box=await film.boundingBox()
      await page.mouse.move(box.x+box.width/2,box.y+box.height/2)
      await page.mouse.down()
      await page.mouse.move(box.x+box.width*.54,box.y+box.height*.55,{steps:5})
      await page.mouse.up()
    }else{
      const input=page.getByRole('spinbutton',{name:'俯仰数值',exact:true})
      await input.fill('1.25')
      await input.press('Enter')
    }
    await page.waitForFunction(original=>document.querySelector('canvas[data-detail="preview"]')?.toDataURL().slice(-600)!==original,before)
    await shot('compose')
    const values=()=>page.locator(study?'.readings b':'.drive-panel__fields b').allTextContents()
    const settings=await values()
    await button('重试').click();await ready()
    assert.deepEqual(await values(),settings)
    assert.equal(requests.filter(n=>n.includes('coast-apron-sun.')).length,2)
    assert.equal(requests.filter(n=>n.includes('coast-timber-detail.')).length,2)
    assert.equal(requests.filter(n=>n.includes('coast-terrain.')).length,1)
    assert.equal(requests.filter(n=>n.includes('weighbridge')||n.includes('lamp-')).length,0)
    await shot('recovered')
    await button('复位').click()
    await settled()
    await raw('full')
    await zoom.click();await focus.click();await settled();await shot('peaking')
    if(!study){
      await focus.click()
      await page.getByRole('combobox',{name:'套用取景'}).selectOption('long210')
      await zoom.click();await settled();await raw('210mm')
    }
    await page.close()
    assert.deepEqual(errors,[])
    report.push({prefix,settings,requests,errors})
    console.log(prefix,'missing shadow, preview controls, retry, same settings, 4x OK')
  }
  await writeFile(path.join(out,'result.json'),JSON.stringify(report,null,2))
}finally{await browser.close();site.close()}
