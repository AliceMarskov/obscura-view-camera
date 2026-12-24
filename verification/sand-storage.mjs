// Desktop only. Check the real cache entry, disposal, invalidation and
// recovery in a new, non-persistent browser context. Never use a user profile.
import {localSite} from './local-site.mjs'
import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import path from 'node:path'
import {mkdir,writeFile} from 'node:fs/promises'
const output=process.argv[2]||'.preview/storage'
await mkdir(output,{recursive:true})
const site=await localSite('dist'),browser=await chromium.launch({channel:'msedge'})
const report=[]
try{
  const page=await browser.newPage({viewport:{width:1550,height:1060}})
  page.setDefaultTimeout(75000)
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.addInitScript(()=>{
    if(location.search.includes('cores=4'))Object.defineProperty(navigator,'hardwareConcurrency',{value:4})
    window.inspectJobs=[]
    window.Worker=new Proxy(Worker,{construct(type,args){
      const worker=Reflect.construct(type,args),log=[]
      window.inspectJobs.push(log)
      worker.addEventListener('message',({data})=>log.push({keys:Object.keys(data),cached:!!data.cached}))
      return worker
    }})
  })
  const key=new URL('scenery/generated-sand',site.url).href
  const meta=async()=>page.evaluate(async url=>{
    const entry=await caches.match(url)
    if(!entry)return null
    return {size:(await entry.blob()).size,revision:entry.headers.get('x-revision'),time:entry.headers.get('x-stored')}
  },key)
  const written=async()=>{
    const end=Date.now()+10000
    while(Date.now()<end){
      const m=await meta()
      if(m&&m.size>10000000&&m.revision===await page.locator('html').getAttribute('data-sand-revision'))return m
      await page.evaluate(()=>new Promise(r=>setTimeout(r,50)))
    }
    throw Error('No valid sand record')
  }
  const visit=async(label,file,cached)=>{
    site.log.length=0
    await page.goto(new URL(file,site.url).href)
    await page.waitForFunction(()=>document.querySelector('canvas[data-detail="full"]')?.dataset.converged==='true')
    const jobs=await page.evaluate(()=>window.inspectJobs)
    const served=jobs.flat().some(j=>j.cached)
    assert.equal(served,cached,label)
    if(file.includes('cores=4'))assert.equal(jobs.length,2)
    const result={label,used:served,jobs:jobs.length}
    report.push(result)
    console.log(result)
    return result
  }
  const button=name=>page.getByRole('button',{name,exact:true})
  await visit('write','index.html',false)
  const first=await written()
  assert.ok(first.size<=14000000)
  await page.evaluate(async()=>{
    const other=await caches.open('test-unrelated')
    await other.put('/art',new Response('untouched'))
  })
  await visit('other camera','shift-study.html',true)
  assert.deepEqual(await meta(),first)
  await button('应用与版本').click()
  await page.locator('.sand-storage').filter({hasText:'13.5 / 14 MB'}).waitFor()
  await page.screenshot({path:path.join(output,'cache.jpg'),quality:93})
  await button('清除沙地缓存').click()
  await page.locator('.sand-storage').filter({hasText:'0.0 / 14 MB'}).waitFor()
  assert.equal(await meta(),null)
  assert.equal(await page.evaluate(async()=>await (await caches.match('/art')).text()),'untouched')
  await visit('after clear','index.html?cores=4',false)
  await written()
  await visit('two workers','index.html?cores=4',true)
  for(const broken of ['wrong-version','bad-gzip']){
    await page.evaluate(async({key,broken})=>{
      const name=(await caches.keys()).find(n=>n.startsWith('obscura-sand:'))
      const store=await caches.open(name)
      const headers=new Headers((await store.match(key)).headers)
      if(broken==='wrong-version')headers.set('x-revision','obsolete')
      const wrong=new Uint8Array([10,100,100])
      headers.set('x-bytes',String(wrong.byteLength))
      await store.put(key,new Response(wrong,{headers}))
    },{key,broken})
    await visit(broken,'index.html',false)
    await written()
  }
  await visit('direct classroom','index.html?lesson=focus',false)
  assert.deepEqual(await page.evaluate(()=>window.inspectJobs),[])
  assert.ok(site.log.every(r=>!r.name.includes('coast-')&&!r.name.includes('/overview/')))
  assert.deepEqual(errors,[])
  const phone=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true})
  await phone.goto(site.url)
  await phone.waitForFunction(()=>document.querySelector('canvas[data-detail="full"]')?.dataset.converged==='true')
  await phone.getByRole('button',{name:'应用与版本',exact:true}).click()
  assert.equal(await phone.locator('.sand-storage').count(),0)
  assert.deepEqual(await phone.evaluate(()=>caches.keys()),[])
  await writeFile(path.join(output,'checks.json'),JSON.stringify({first,report,phone:'no storage'},null,2))
}finally{await browser.close();site.close()}
