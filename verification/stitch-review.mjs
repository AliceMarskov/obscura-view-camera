import {chromium} from 'playwright-core'
import {mkdir,readFile} from 'node:fs/promises'
import {pathToFileURL} from 'node:url'
import path from 'node:path'
import assert from 'node:assert/strict'
import {localSite} from './local-site.mjs'

const [input='dist',out='.preview/field-lessons/seams',arg='']=process.argv.slice(2)
const file=arg==='--offline',url=file?null:await localSite(input)
await mkdir(out,{recursive:true})
const browser=await chromium.launch({channel:'msedge'})
try{
for(const mobile of [false,true])for(const study of [true,false]){
  const context=await browser.newContext({offline:file,viewport:mobile?{width:390,height:844}:{width:1440,height:960},hasTouch:mobile,isMobile:mobile})
  const page=await context.newPage(),errors=[]
  const prefix=(mobile?'phone':'desktop')+(study?'-shift':'-bench')
  const button=name=>page.getByRole('button',{name,exact:true})
  const click=name=>button(name).click()
  const canvas=study?'.live canvas':'.exposure canvas'
  const report=()=>page.locator('.seam-stats').innerText()
  const ready=async()=>{
    await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))))
    await page.waitForFunction(sel=>document.querySelector(sel)?.dataset.converged==='true'&&!document.querySelector('.opening-film,.loader,.loading-scene'),canvas)
  }
  page.setDefaultTimeout(35000)
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,225))})
  const wait=async(requireHit=true)=>{
    await page.locator('dialog.stitch-review img:visible').waitFor()
    await page.locator('dialog.stitch-review img').evaluate(im=>im.decode())
    await page.waitForFunction(hit=>!document.querySelector('.seam-busy')&&document.querySelector('.seam-stats')?.textContent.includes(hit?'px':''),requireHit)
  }
  const shot=async name=>{
    const size=await page.locator('dialog.stitch-review').evaluate(e=>({w:e.scrollWidth-e.clientWidth,h:e.scrollHeight-e.clientHeight}))
    await page.screenshot({path:path.join(out,prefix+'-'+name+'.jpg'),quality:94})
    console.log(prefix,name,size,await report())
    assert.ok(size.w<2)
    assert.deepEqual(errors,[])
  }
  const open=async()=>{if(study)await click('三张接片')
    else{await click('移轴接片');await click('比较两种接法')}}
  try{
    const root=file?pathToFileURL(path.resolve(input,study?'暗箱-中画幅移轴对照台.html':'暗箱-大画幅取景台.html')).href:url.url+(study?'shift-study.html':'')
    await page.goto(root+(study?'#scene=weighbridge&lens=m55&shift=10&aperture=16':file?'?upright=1#scene=lamp-workshop':'?upright=1&scene=lamp-workshop'),{waitUntil:'domcontentloaded'})
    await ready()
    if(study){await click('横移');await ready()}
    else{await click('2×');await click('钉住测点 A');await ready()}
    const shotBefore=await page.locator('.readings').innerText()
    await open();await wait(false)
    const panel=page.locator('.seam-print')
    if(study)await click('左接缝')
    const box=await panel.boundingBox()
    await panel.click({position:{x:box.width*.34,y:box.height*(study?.63:.5)}})
    await page.waitForTimeout(280);await wait()
    const value=()=>page.locator('.seam-position input').inputValue()
    const v=await value(),mode=study?'机身':'镜头'
    await shot(mode==='机身'?'body':'lens')
    const first=await report()
    await click(study?'固定镜头 · 移后背':'固定机身 · 移镜头')
    await wait();await shot(mode==='机身'?'lens':'body')
    assert.equal(await value(),v)
    const second=await report()
    assert.match(study?second:first,/错位 0\.00 mm · 0\.0 px/)
    assert.doesNotMatch(study?first:second,/错位 0\.00 mm · 0\.0 px/)
    await click('左片')
    const crop=()=>page.locator('.seam-crop').evaluate(c=>c.toDataURL())
    const original=await crop()
    await click(study?'中片':'右片')
    assert.notEqual(await crop(),original)
    await click('叠看')
    const [download]=await Promise.all([page.waitForEvent('download'),page.getByRole('link',{name:'保存接片'}).click()])
    const data=await readFile(await download.path())
    console.log('PNG',data.readUInt32BE(16),data.readUInt32BE(20))
    await click('关闭接片');await ready()
    assert.equal(await page.locator('.readings').innerText(),shotBefore)
    if(!study){
      assert.equal(await page.locator('.pinned-loupe').count(),1)
      assert.equal(await page.locator('.exposure').getAttribute('data-zoom'),'2')
    }else{
      await click('竖移');await click('横幅');await ready()
      await open();await wait(false);await page.waitForTimeout(300);await shot('vertical')
      await click('下接缝');await wait(false)
      await page.keyboard.press('Escape');await ready()
    }
    await open()
    await click('关闭接片')
    await ready()
    assert.equal(await page.locator('dialog').count(),0)
    assert.deepEqual(errors,[])
  }catch(e){console.log(errors,(await page.locator('body').innerText()).slice(-860))
    await page.screenshot({path:path.join(out,prefix+'-error.jpg')})
    throw e
  }finally{await context.close()}
}
}finally{await browser.close();url?.close()}
