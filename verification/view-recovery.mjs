// Exercise the real, offline workbench using the browser's context-loss extension.
// node verification/view-recovery.mjs path/to/file.html output-directory
import assert from 'node:assert/strict'
import {mkdir,writeFile} from 'node:fs/promises'
import path from 'node:path'
import {pathToFileURL} from 'node:url'
import {chromium} from 'playwright-core'

const [file,output,only]=process.argv.slice(2)
assert(file&&output)
await mkdir(output,{recursive:true})
const cases=[
  {id:'coast-loupe',scene:'coast-station',mobile:true,pin:true,print:true},
  {id:'office-reference',scene:'weighbridge',mobile:true,reference:true,hidden:true},
  {id:'coast-observer',scene:'coast-station',observer:true},
  {id:'office-both',scene:'weighbridge',both:true},
  {id:'lamp-film',scene:'lamp-workshop'},
  {id:'coast-live-probe',scene:'coast-station',both:true,live:'coast-environment.bin'},
  {id:'lamp-live-probe',scene:'lamp-workshop',both:true,live:'lamp-room-reflection.bin'}
]
const browser=await chromium.launch({channel:'msedge'}),results=[]
const selectors={film:'.exposure > canvas',observer:'.scene-canvas',pin:'.pinned-loupe canvas'}
async function frames(page){await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))}
async function settled(page,pin=false){
  await frames(page)
  await page.waitForFunction(pin=>!document.querySelector('.loading-scene,.opening-film')&&
    document.querySelector('.exposure > canvas')?.dataset.converged==='true'&&
    (!pin||document.querySelector('.pinned-loupe canvas')?.dataset.samples==='48'),pin)
}
async function snapshot(page,role,before){
  return page.locator(selectors[role]).evaluate((c,{role,before})=>{
    const copy=document.createElement('canvas');copy.width=c.width;copy.height=c.height
    const ctx=copy.getContext('2d',{willReadFrequently:true});ctx.drawImage(c,0,0)
    const {data}=ctx.getImageData(0,0,c.width,c.height)
    let changed=0,max=0,sum=0,opaque=0
    if(before)(window.recoveryOriginals??={})[role]=data
    const original=window.recoveryOriginals[role]
    if(original.length!==data.length)throw Error('Crop dimensions changed')
    for(let i=0;i<data.length;i+=4){
      let d=0
      for(let k=0;k<4;k++){const delta=Math.abs(data[i+k]-original[i+k]);d=Math.max(d,delta);sum+=delta}
      if(d)changed++
      max=Math.max(max,d)
      if(data[i+3]===255)opaque++
    }
    return {pixels:c.width*c.height,opaque,changed,max,mean:sum/data.length,samples:c.dataset.samples}
  },{role,before})
}
async function interrupt(page,roles){
  return page.evaluate(async targets=>{
    const canvases=targets.map(selector=>{
      const view=document.querySelector(selector)
      return view.dataset.sharedView==='film'?document.querySelector('.exposure > canvas'):view
    })
    const states=[...new Set(canvases)].map(canvas=>{
      const gl=canvas.getContext('webgl2'),ext=gl.getExtension('WEBGL_lose_context')
      if(!ext)throw Error('WEBGL_lose_context is unavailable')
      const event=type=>new Promise(resolve=>canvas.addEventListener(type,resolve,{once:true}))
      return {canvas,gl,ext,lost:event('webglcontextlost'),restored:event('webglcontextrestored')}
    })
    for(const {ext} of states)ext.loseContext()
    await Promise.all(states.map(s=>s.lost))
    await new Promise(r=>setTimeout(r,300))
    const during=states.map(({canvas,gl})=>({lost:gl.isContextLost(),samples:canvas.dataset.samples}))
    for(const {ext} of states)ext.restoreContext()
    await Promise.all(states.map(s=>s.restored))
    if(states.some(s=>s.gl.isContextLost()))throw Error('Browser did not restore a context')
    return during
  },roles.map(r=>selectors[r]))
}
async function photo(page,role,filename){
  const data=await page.locator(selectors[role]).evaluate(c=>c.toDataURL().split(',')[1])
  await writeFile(path.join(output,filename+'.png'),Buffer.from(data,'base64'))
}
try{
  for(const test of cases.filter(c=>!only||c.id===only)){
    const mobile=!!test.mobile
    const ctx=await browser.newContext({offline:true,serviceWorkers:'block',viewport:mobile?{width:390,height:844}:{width:1550,height:1060},deviceScaleFactor:mobile?2:1,hasTouch:mobile,isMobile:mobile})
    try{
      const page=await ctx.newPage(),errors=[]
      page.setDefaultTimeout(100000)
      page.on('pageerror',e=>errors.push(e.message))
      page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())})
      page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,180))})
      if(test.live)await page.addInitScript(({scene,asset})=>{
        window.testProbePrograms=0
        const source=WebGL2RenderingContext.prototype.shaderSource
        WebGL2RenderingContext.prototype.shaderSource=function(shader,code){
          if(code.includes('#define SHADER_NAME SphericalGaussianBlur'))window.testProbePrograms++
          return source.call(this,shader,code)
        }
        document.addEventListener('ready-'+scene,()=>{
          const probe=document.getElementById('asset-'+asset)
          if(!probe||probe.dataset.objectUrl)throw Error('Baked probe already loaded')
          probe.textContent='AQIDBA=='
          window.testLiveProbe=true
        },{once:true})
      },{scene:test.scene,asset:test.live})
      const url=pathToFileURL(path.resolve(file));url.hash='scene='+test.scene
      await page.goto(url.href,{waitUntil:'domcontentloaded'})
      await settled(page)
      assert.equal(await page.getByRole('combobox',{name:'场景',exact:true}).inputValue(),test.scene)
      const originalProbePrograms=test.live?await page.evaluate(()=>window.testLiveProbe&&window.testProbePrograms):0
      if(test.live)assert(originalProbePrograms>0,'Expected live environment convolution before context loss')
      const button=name=>page.getByRole('button',{name,exact:true})
      await page.getByRole('combobox',{name:'套用取景'}).selectOption('long210')
      await button('4×').click()
      if(test.pin||test.reference){
        await button('峰值对焦').click()
        await page.locator('.exposure').press('ArrowRight')
      }
      if(test.pin){
        await button('钉住测点 A').click()
        await page.locator('.exposure').press('ArrowDown')
      }
      if(test.reference)await button('清晰度参照').click()
      await settled(page,test.pin)
      const state=()=>page.evaluate(()=>{
        const g=document.querySelector('.exposure')
        return {zoom:g.dataset.zoom,x:g.dataset.centerX,y:g.dataset.centerY,
          lens:document.querySelector('select[aria-label="镜头"]').value,
          imprint:document.querySelector('.imprint').textContent,
          reference:g.querySelector('canvas').dataset.sharpReference,readings:document.querySelector('.readings').textContent}
      })
      const original=await state()
      assert.equal(original.zoom,'4');assert.equal(original.lens,'long210')
      const views=test.both?['film','observer']:test.observer?['observer']:['film']
      const checked=test.pin?[...views,'pin']:views
      for(const role of checked){
        const image=await snapshot(page,role,true)
        assert.equal(image.opaque,image.pixels)
        await photo(page,role,test.id+'-'+role+'-before')
      }
      if(test.hidden){await button('机位').click();await frames(page)}
      const during=await interrupt(page,views)
      assert(during.every(s=>s.lost))
      if(views.includes('film'))assert.equal(during[0].samples,'0')
      if(test.hidden){
        await frames(page)
        assert.equal(await page.locator(selectors.film).getAttribute('data-samples'),'0')
        await button('毛玻璃').click()
      }
      await settled(page,test.pin)
      assert.deepEqual(await state(),original)
      const differences={}
      for(const role of checked){
        differences[role]=await snapshot(page,role,false)
        await photo(page,role,test.id+'-'+role+'-restored')
      }
      const recoveredProbePrograms=test.live?await page.evaluate(()=>window.testProbePrograms):0
      if(test.live)assert(recoveredProbePrograms>originalProbePrograms,'Expected live environment convolution after recovery')
      const result={id:test.id,edge:browser.version(),mobile,original,during,differences,errors,
        ...(test.live&&{probePrograms:{before:originalProbePrograms,after:recoveredProbePrograms}})}
      console.log(JSON.stringify(result))
      await writeFile(path.join(output,test.id+'.json'),JSON.stringify(result,null,2))
      for(const image of Object.values(differences)){
        assert.equal(image.opaque,image.pixels,'Lost output did not redraw')
        assert(image.max<=3&&image.mean<.01,'Lighting or composition changed after recovery')
      }
      if(test.reference){
        await button('清晰度参照').click()
        await settled(page)
        assert(Number(await page.locator(selectors.film).getAttribute('data-samples'))>=128)
      }
      if(test.print){
        await button('拍摄接触印样').click()
        const proof=page.locator('.proof-tray canvas')
        await proof.waitFor({state:'visible'})
        assert(await proof.evaluate(c=>{const a=c.getContext('2d').getImageData(c.width/2,c.height/2,70,70).data;return new Set(a).size>20}))
        assert(await button('保存 PNG').isEnabled())
      }
      assert.deepEqual(errors,[])
      results.push(result)
    }finally{await ctx.close()}
  }
  assert.equal(results.length,only?1:cases.length)
}finally{await browser.close()}
