// Verify both optional field exercises through the production controls.
import {chromium} from 'playwright-core'
import {mkdir} from 'node:fs/promises'
import {pathToFileURL} from 'node:url'
import path from 'node:path'
import assert from 'node:assert/strict'
import {localSite} from './local-site.mjs'
const [input='dist',out='.preview/field-lessons/check']=process.argv.slice(2)
const hosted=/^https?:/.test(input),file=/\.html$/.test(input)&&!hosted
const server=file||hosted?null:await localSite(input)
const url=server?.url??(file?pathToFileURL(path.resolve(input)).href:input)
const browser=await chromium.launch({channel:process.env.OBSCURA_BROWSER??'msedge'})
await mkdir(out,{recursive:true})
try{
  for(const mobile of [false,true]){
    const viewport=mobile?{width:390,height:844}:{width:1440,height:960}
    const context=await browser.newContext({viewport,hasTouch:mobile,isMobile:mobile,offline:file})
    const page=await context.newPage()
    const errors=[],requests=[]
    page.setDefaultTimeout(35000)
    page.on('pageerror',e=>errors.push(e.message))
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,240))})
    page.on('request',r=>{if(/^https?:/.test(r.url()))requests.push(r.url())})
    const button=name=>page.getByRole('button',{name,exact:true})
    const click=async name=>button(name).click()
    const states=()=>page.locator('.lesson-readings button').evaluateAll(xs=>xs.map(x=>x.dataset.state))
    const wait=async()=>{
      await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))))
      await page.waitForFunction(()=>!document.querySelector('.opening-film,.loading-scene')&&document.querySelector('.exposure canvas')?.dataset.converged==='true')
    }
    const shot=async(name)=>{
      await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))))
      const box=await page.evaluate(()=>({w:innerWidth,h:innerHeight,overflow:document.body.scrollWidth-innerWidth,bottom:document.body.scrollHeight-innerHeight,
        overflowed:[...document.querySelectorAll('.studio-head,.lesson-controls,.lesson-drawing,.glass-panel,.lesson-readings,.rise-readings')].filter(el=>el.clientWidth&&(el.scrollWidth>el.clientWidth+1||el.scrollHeight>el.clientHeight+1)).map(el=>el.className)}))
      await page.screenshot({path:path.join(out,(mobile?'mobile-':'desktop-')+name+'.jpg'),quality:94,fullPage:true})
      console.log(name,JSON.stringify(box))
      assert.ok(box.overflow<=1)
      if(box.w>=360&&box.h>=720)assert.ok(box.bottom<=3)
      assert.deepEqual(box.overflowed,[])
      assert.deepEqual(errors,[])
    }
    const set=async(name,value)=>{
      const dial=page.getByRole('spinbutton',{name:name+'数值'})
      await dial.fill(''+value);await dial.press('Enter')
      assert.equal(Number(await dial.inputValue()),value)
    }
    async function sizes(name){
      if(!process.argv.includes('--sizes'))return
      for(const [width,height] of mobile?[[320,640],[360,780],[820,1180]]:[[1366,768],[1280,720],[1024,768]]){
        await page.setViewportSize({width,height});await wait()
        await shot(name+'-'+width)
      }
      await page.setViewportSize(viewport);await wait()
    }
    try{
      await page.goto(url+'?lesson=swing&scene=coast-station&shot=side-window',{waitUntil:'domcontentloaded'})
      await wait()
      assert.equal(requests.filter(s=>/scenery\/coast|scenery\/weighbridge/.test(s)).length,0)
      assert.deepEqual(await states(),['合焦','失焦'])
      await shot('swing-one')
      await click('找交点');await click('连接 S 和 B')
      assert.match(await page.locator('.lesson-connect p').innerText(),/错开/)
      await click('连接 S 和 A');await shot('swing-section')
      await click('两点合焦');await click('示范摆动');await click('对焦 A')
      await click('毛玻璃');await wait()
      assert.deepEqual(await states(),['合焦','合焦']);await shot('swing-two')
      await sizes('swing-two')
      await click('同时看 A、B');await wait()
      await page.waitForFunction(()=>Number(document.querySelector('.pinned-loupe canvas')?.dataset.samples)>4)
      await shot('swing-zoom')
      await click('看景深');await click('f/64');await wait()
      assert.deepEqual(await states(),['合焦','合焦','失焦'])
      await shot('swing-cord')
      await click('自己试');await wait();await click('重选 B')
      const frame=page.locator('.exposure'),box=await frame.boundingBox()
      await frame.click({position:{x:box.width*.704,y:box.height*.611}})
      await click('示范摆动');await click('对焦 A');await wait()
      assert.deepEqual(await states(),['合焦','合焦'])
      await click('带回取景台');await wait()
      const scene=page.getByRole('combobox',{name:'场景',exact:true})
      assert.equal(await scene.inputValue(),'lamp-workshop')
      await click('旋转后背');await click('2×');await click('钉住测点 A')
      await wait()
      const before=await page.locator('.imprint').innerText()
      await click('实拍课');await shot('picker');await click('建筑透视')
      await page.locator('.rise-readings').waitFor();await wait();await shot('rise-start')
      const readings=()=>page.locator('.rise-readings').innerText()
      assert.match(await readings(),/裁掉 9.76 mm/)
      await set('整机俯仰',5.1);await wait()
      assert.match(await readings(),/上窄 1.20%/)
      await click('升前组');await set('前组升降',15);await wait()
      assert.match(await readings(),/留白 5.33 mm/)
      await click('比透视');await wait();await shot('rise-pitch')
      await button('调平后上升 15 mm 只移动前组').click();await wait();await shot('rise-level')
      await click('看像圈');await wait();await shot('rise-corners')
      await click('作图');await shot('rise-coverage')
      await click('毛玻璃');await click('试试 19 mm')
      assert.match(await readings(),/99.1%/)
      await click('自己试');await set('整机俯仰',0)
      await click('前组升降　0.0 mm');await set('前组升降',15);await wait()
      assert.match(await page.locator('.lesson-text').innerText(),/拍到了/)
      await shot('rise-done')
      await sizes('rise-done')
      if(mobile){
        await page.setViewportSize({width:320,height:640});await wait();await shot('rise-small')
        await page.setViewportSize(viewport);await wait()
      }
      await click('切换课程');await click('前组摆动');await page.locator('.lesson-readings').waitFor();await wait()
      await click('退出演示');await scene.waitFor();await wait()
      assert.equal(await scene.inputValue(),'lamp-workshop')
      assert.equal(await page.locator('.imprint').innerText(),before)
      assert.equal(await page.locator('.exposure').getAttribute('data-zoom'),'2')
      assert.equal(await page.locator('.pinned-loupe').count(),1)
      await page.goto(url+'?lesson=rise&scene=weighbridge',{waitUntil:'domcontentloaded'})
      await wait()
      assert.match(await readings(),/裁掉 9.76 mm/)
      await click('退出演示');await wait();assert.equal(await scene.inputValue(),'coast-station')
      if(file)assert.deepEqual(requests,[])
      assert.deepEqual(errors,[])
    }catch(e){
      console.error(errors,(await page.locator('body').innerText()).slice(0,1000))
      throw e
    }finally{await context.close()}
  }
}finally{await browser.close();server?.close()}
