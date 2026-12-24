// Check both bilingual illustrated manuals on a built site or extracted files.
import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import path from 'node:path'
import {mkdir} from 'node:fs/promises'
import {pathToFileURL} from 'node:url'
import {editions} from '../editions.mjs'
import {localSite} from './local-site.mjs'

const [root='dist',out='.preview/manuals',...flags]=process.argv.slice(2)
const offline=flags.includes('--offline'),compact=flags.includes('--compact')
const remote=/^https?:/.test(root),site=offline||remote?null:await localSite(root)
const base=site?.url??root
await mkdir(out,{recursive:true})
const browser=await chromium.launch({channel:process.env.OBSCURA_BROWSER??'msedge'})
try{
 for(const entry of Object.values(editions))for(const phone of [false,true]){
  const study=entry.id==='shift-study'
  const viewport=phone?{width:390,height:844}:{width:1440,height:960}
  const c=await browser.newContext({offline,viewport,hasTouch:phone,isMobile:phone,serviceWorkers:'block'})
  try{
    const p=await c.newPage(),errors=[]
    p.setDefaultTimeout(90000)
    p.on('pageerror',e=>errors.push(e.message))
    p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,200))})
    p.on('request',r=>{if(/^https?:/.test(r.url())&&(offline||new URL(r.url()).origin!==new URL(base).origin))errors.push(r.url())})
    const prefix=entry.id+(phone?'-phone':'-desktop')
    const url=offline?pathToFileURL(path.resolve(root,entry.file)).href:new URL(entry.template,base).href
    const target=(lens,shift)=>url+'#'+new URLSearchParams({scene:'coast-station',station:'低机位看塔尖',lens,shift,aperture:'8'})
    const button=name=>p.getByRole('button',{name,exact:true})
    const ready=async()=>p.waitForFunction(()=>!document.querySelector('.loader,.loading-scene,.opening-film')&&
      document.querySelector('.exposure canvas,.live canvas')?.dataset.converged==='true')
    const frame=async key=>{
      await p.screenshot({path:path.join(out,prefix+'-'+key+'.png')})
      assert.ok(await p.evaluate(()=>document.body.scrollWidth<=innerWidth+1&&[...document.querySelectorAll('dialog,.studio-head,.mast')].every(e=>e.scrollWidth<=e.clientWidth+1)))
    }
    await p.goto(study?target('m55','10'):url,{waitUntil:'commit'});await ready()
    assert.equal(await p.locator('html').getAttribute('data-version'),entry.version)
    assert.equal(await p.locator('html').evaluate(x=>x.hasAttribute('data-compact')),compact)
    assert.equal(await p.locator('.teaching').count(),0)
    if(!offline&&!remote)assert.equal(site.log.filter(x=>x.name.startsWith('/manual-')).length,0)
    await button('应用与版本').click()
    const menu=p.locator('.edition-nav')
    assert.match(await menu.innerText(),compact?/轻量版 · 部分贴图/:/原精度版/)
    await p.keyboard.press('Escape')
    const guide=button(study?'试拍手册':'实验手册')
    await guide.click()
    const dlg=p.locator('dialog[open]')
    await dlg.waitFor()
    await frame('zh')
    const tags=entry.id+'-v'+entry.version
    assert.ok((await dlg.locator('.guide-edition a').getAttribute('href')).endsWith('/tag/'+tags))
    assert.ok((await dlg.locator('.guide-edition').innerText()).includes('v'+entry.version))
    if(!study)for(const toggle of await dlg.locator('summary').all())await toggle.click()
    assert.equal(await dlg.locator('img').count(),entry.illustrations.length)
    await dlg.locator('img').evaluateAll(ims=>Promise.all(ims.map(async im=>{
      await im.decode();if(!im.naturalWidth||!im.alt||getComputedStyle(im).display==='none')throw Error('Invalid manual image')
    })))
    await button('English').click()
    await dlg.evaluate(el=>{el.scrollTop=0})
    await frame('en')
    assert.match(await dlg.innerText(),study?/Mamiya 55 mm/:/330.89 mm/)
    assert.match(await dlg.locator('.guide-edition').innerText(),/AVIF/)
    if(phone){
      await p.setViewportSize({width:320,height:650});await frame('narrow')
      await p.setViewportSize(viewport)
    }
    await p.keyboard.press('Escape');await ready()
    if(study){
      assert.match(await p.locator('.readings').innerText(),/超出 1.5 mm/)
      await p.goto(target('s55','12.6'),{waitUntil:'commit'})
      await p.waitForFunction(()=>document.querySelector('.lens-title')?.textContent.includes('Sironar'))
      await ready()
      assert.match(await p.locator('.readings').innerText(),/余量 1.1 mm/)
      await frame('second-link')
    }
    if(site)site.log.length=0
    assert.deepEqual(errors,[])
    console.log(prefix,'versions, language, image decode, compact marker and routing OK')
  }finally{await c.close()}
 }
}finally{await browser.close();site?.close()}
