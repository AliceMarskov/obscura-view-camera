// Exercise the field guide from a disconnected file or a hosted URL in both layouts.
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import path from 'node:path'
import {pathToFileURL} from 'node:url'
import {chromium} from 'playwright-core'

const [entry,out]=process.argv.slice(2)
assert.ok(entry&&out,'Supply the workbench file or URL and a screenshot directory')
const online=/^https?:/.test(entry)
const url=online?entry:pathToFileURL(path.resolve(entry)).href
await mkdir(out,{recursive:true})
const browser=await chromium.launch({channel:'msedge'})
try{
  for(const mobile of [false,true]){
    const layout=mobile?'mobile':'desktop'
    const context=await browser.newContext({
      offline:!online,serviceWorkers:'block',hasTouch:mobile,isMobile:mobile,
      viewport:mobile?{width:390,height:844}:{width:1440,height:960},deviceScaleFactor:1
    })
    try{
      const page=await context.newPage(),errors=[]
      page.setDefaultTimeout(120000)
      page.on('pageerror',err=>errors.push(err.message))
      page.on('request',req=>{if(!online&&/^https?:/.test(req.url()))errors.push(req.url())})
      page.on('response',resp=>{if(resp.status()>=400)errors.push(resp.status()+' '+resp.url())})
      await page.goto(url,{waitUntil:'commit'})
      const menu=page.getByRole('combobox',{name:'场景',exact:true})
      const upright=page.getByRole('button',{name:'正像辅助',exact:true})
      await menu.waitFor()
      const scenes=await menu.locator('option').evaluateAll(opts=>opts.map(o=>o.value).sort())
      assert.deepEqual(scenes,['coast-station','lamp-workshop','weighbridge'])
      assert.equal(await menu.inputValue(),'coast-station')
      assert.equal(await page.getByText('手机版试用',{exact:true}).isVisible(),mobile)
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
      if(mobile){
        for(const width of [320,390]){
          await page.setViewportSize({width,height:844})
          assert.ok(await page.locator('.studio-head button,.kit select').evaluateAll(items=>
            items.every(item=>item.getBoundingClientRect().right<=document.documentElement.clientWidth+1)),
            'The trial label must leave room for every header control at '+width+' px')
        }
      }
      const settled=()=>page.waitForFunction(()=>!document.querySelector('.opening-film,.loading-scene')&&document.querySelector('.exposure canvas')?.dataset.converged==='true')
      await settled()
      if(await upright.getAttribute('aria-pressed')==='false')await upright.click()
      await settled()
      await page.screenshot({path:path.join(out,layout+'.png')})
      await page.getByRole('button',{name:'实验手册',exact:true}).click()
      const dialog=page.getByRole('dialog')
      await dialog.locator('.manual-samples img').evaluate(async img=>{await img.decode();if(img.naturalWidth!==1508)throw Error('Missing scene triptych')})
      const illustrations=dialog.locator('.lesson-figures img')
      const widths=await illustrations.evaluateAll(images=>Promise.all(images.map(async img=>{await img.decode();return img.naturalWidth})))
      assert.deepEqual(widths,[903,945])
      assert.equal(await dialog.locator('.lesson-guide li').count(),5)
      await page.screenshot({path:path.join(out,layout+'-manual-zh.png')})
      await dialog.getByRole('button',{name:'放大配图 2'}).click()
      assert.equal(await dialog.locator('.lesson-figures figure:visible').count(),1)
      await dialog.getByRole('button',{name:'并排显示'}).click()
      await dialog.getByRole('button',{name:'English',exact:true}).click()
      for(const name of ['Cape Cod','Lamp Repair Shop','Freight Yard Weighbridge'])
        assert.equal(await dialog.getByRole('heading',{name:new RegExp(name)}).count(),1)
      await page.screenshot({path:path.join(out,layout+'-manual.png')})
      const sections=dialog.locator('.lesson-guide summary')
      assert.equal(await sections.count(),3)
      await sections.first().click()
      assert.match(await dialog.locator('.lesson-guide').innerText(),/238\.96/)
      await sections.nth(1).click()
      assert.match(await dialog.locator('.lesson-guide').innerText(),/330\.89/)
      await sections.nth(2).click()
      assert.equal(await dialog.locator('.lesson-link:visible').count(),2)
      assert.ok(await dialog.evaluate(d=>d.scrollWidth<=d.clientWidth+1))
      await dialog.getByRole('button',{name:'中文',exact:true}).click()
      await dialog.getByRole('button',{name:'关闭',exact:true}).click()
      for(const scene of ['lamp-workshop','weighbridge']){
        await menu.selectOption(scene)
        await page.waitForFunction(id=>document.querySelector('.kit select')?.value===id,scene)
        await settled()
        assert.equal(await page.getByRole('alert').count(),0)
      }
      assert.deepEqual(errors,[])
      console.log(layout,online?'hosted':'offline','· three scenes, bilingual guide and illustrations verified')
    }finally{await context.close()}
  }
}finally{await browser.close()}
