import {chromium} from 'playwright-core'
import path from 'node:path'
import {pathToFileURL} from 'node:url'
import {mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {localSite} from './local-site.mjs'

const [target='dist',out='.preview/field-lessons/match']=process.argv.slice(2)
const file=target.endsWith('.html')
const host=file?null:await localSite(target)
await mkdir(out,{recursive:true})
const browser=await chromium.launch({channel:'msedge'})
try{
  for(const mobile of [false,true]){
    const context=await browser.newContext({offline:file,hasTouch:mobile,isMobile:mobile,viewport:mobile?{width:390,height:844}:{width:1440,height:960}})
    const page=await context.newPage()
    const errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,280))})
    page.setDefaultTimeout(40000)
    const button=name=>page.getByRole('button',{name,exact:true})
    const wait=async()=>{
      await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))))
      await page.waitForFunction(()=>!document.querySelector('.loader,.notice')&&document.querySelector('.live canvas')?.dataset.converged==='true')
    }
    const open=async()=>{await button('对照读数').click();await page.locator('.compare-sheet').waitFor()}
    const shot=async name=>{
      await page.screenshot({path:path.join(out,(mobile?'mobile-':'desktop-')+name+'.jpg'),quality:94})
      const overflow=await page.evaluate(()=>[document.body,...document.querySelectorAll('.compare-sheet,.viewhead,.readings')].map(x=>x.scrollWidth-x.clientWidth))
      assert.ok(Math.max(...overflow)<2,'overflow '+overflow)
    }
    const readings=()=>page.locator('.compare-sheet').innerText()
    try{
      await page.goto((file?pathToFileURL(path.resolve(target)).href:host.url+'shift-study.html')+'#scene=coast-station&station=低机位看塔尖&lens=m55&shift=10&aperture=8',{waitUntil:'domcontentloaded'})
      await wait();await button('留作 A').click()
      await page.locator('.systems button').nth(1).click()
      await wait();await open()
      assert.match(await readings(),/相距 10.0 mm/)
      await button('关闭对照读数').click()
      await button('取中间值').click();await wait()
      await shot('technical')
      await open()
      assert.match(await readings(),/裁掉/)
      assert.match(await readings(),/留白/)
      await shot('readings')
      await button('关闭对照读数').click()
      await page.getByRole('combobox',{name:'拍摄机位'}).selectOption({label:'沿沙路看木坡'})
      await page.locator('.systems button').nth(2).click()
      await wait();await open()
      assert.match(await readings(),/脚架相距/)
      assert.match(await readings(),/移轴会限制到 \+8 mm/)
      await button('用 B 的镜头在 A 机位重拍').click()
      await wait()
      assert.equal(await page.getByRole('combobox',{name:'拍摄机位'}).inputValue(),'低机位看塔尖')
      assert.equal(await page.getByRole('spinbutton',{name:'上下移轴数值'}).inputValue(),'8.0')
      await open();assert.match(await readings(),/脚架位置相同/)
      await button('关闭对照读数').click()
      await page.locator('.systems button').nth(3).click()
      await button('15').click();await wait()
      await open();assert.match(await readings(),/图外 · 至 27.2 mm/)
      await shot('gf30')
      await page.keyboard.press('Escape')
      if(mobile){
        await page.setViewportSize({width:320,height:672});await wait();await shot('small')
      }
      await button('调回 A').click()
      await wait()
      assert.match(await page.locator('.lens-title').innerText(),/Mamiya/)
      assert.deepEqual(errors,[])
      console.log(mobile?'mobile':'desktop','four systems, lens limit, support and entrance pupil OK')
    }catch(e){
      console.error(errors,(await page.locator('body').innerText()).slice(-900))
      throw e
    }finally{await context.close()}
  }
}finally{await browser.close();host?.close()}
