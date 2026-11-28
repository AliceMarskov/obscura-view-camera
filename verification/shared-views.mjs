// Exercise the two live views and the print in the shipping offline file.
// node verification/shared-views.mjs FILE OUTPUT [weighbridge|coast-station|lamp-workshop]
import assert from 'node:assert/strict'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import path from 'node:path'
import {pathToFileURL} from 'node:url'
import {chromium} from 'playwright-core'

const [file,out,only]=process.argv.slice(2)
const probes={weighbridge:[3584,2560,'SRGB8_ALPHA8'],'coast-station':[3072,1536,'RGBA8'],'lamp-workshop':[1920,1392,'RGBA8']}
assert(!only||Object.hasOwn(probes,only))
assert(file&&out)
await mkdir(out,{recursive:true})
const hash=data=>createHash('sha256').update(data).digest('hex')
const browser=await chromium.launch({channel:'msedge'})
try{
  for(const scene of only?[only]:Object.keys(probes))for(const mobile of [false,true]){
    const layout=mobile?'mobile':'desktop',dir=path.join(only?out:path.join(out,scene),layout)
    await mkdir(dir,{recursive:true})
    const context=await browser.newContext({offline:true,serviceWorkers:'block',viewport:mobile?{width:390,height:844}:{width:1550,height:1060},deviceScaleFactor:mobile?2:1,isMobile:mobile,hasTouch:mobile})
    try{
      const page=await context.newPage(),errors=[]
      page.on('pageerror',e=>errors.push(e.message))
      page.on('console',msg=>{if(msg.type()==='error')errors.push(msg.text())})
      page.setDefaultTimeout(70000)
      await page.addInitScript(([width,height,internalFormat])=>{
        // Follow an actual surface-light texture present in both scene graphs.
        const storage=WebGL2RenderingContext.prototype.texStorage2D
        window.surfaceLightAllocations=[]
        WebGL2RenderingContext.prototype.texStorage2D=function(target,levels,format,w,h){
          if(w===width&&h===height&&format===this[internalFormat])window.surfaceLightAllocations.push(this)
          return storage.call(this,target,levels,format,w,h)
        }
      },probes[scene])
      const url=pathToFileURL(path.resolve(file))
      url.hash='scene='+scene
      await page.goto(url.href,{waitUntil:'commit'})
      const button=name=>page.getByRole('button',{name,exact:true})
      const view=page.getByRole('combobox',{name:'观察视图',exact:true})
      const film=page.locator('.exposure > canvas'),stage=page.locator('.scene-canvas')
      const frames=()=>page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
      const settled=async()=>{
        await frames()
        await page.waitForFunction(()=>!document.querySelector('.loading-scene,.opening-film')&&document.querySelector('.exposure > canvas')?.dataset.converged==='true')
      }
      const meta={sha256:hash(await readFile(file)),edge:browser.version(),shots:{}}
      const pixels=async canvas=>Buffer.from(await canvas.evaluate(c=>c.toDataURL('image/png').split(',')[1]),'base64')
      const save=async(id,canvas)=>{
        const data=await pixels(canvas)
        meta.shots[id]=hash(data)
        await writeFile(path.join(dir,id+'.png'),data)
      }
      const rememberStage=()=>stage.evaluate(c=>{
        window.stageReference=c.getContext('2d').getImageData(0,0,c.width,c.height).data
      })
      const stageDifference=()=>stage.evaluate(c=>{
        const a=window.stageReference,b=c.getContext('2d').getImageData(0,0,c.width,c.height).data
        let maximum=0,changed=0,total=0
        for(let i=0;i<b.length;i++)if(a[i]!==b[i]){
          const delta=Math.abs(a[i]-b[i]);maximum=Math.max(maximum,delta);total+=delta;changed++
        }
        return {maximum,changed,mean:total/b.length,channels:b.length}
      })
      const compareFilm=remember=>film.evaluate((c,remember)=>{
        const copy=document.createElement('canvas');copy.width=c.width;copy.height=c.height
        const ctx=copy.getContext('2d');ctx.drawImage(c,0,0)
        const data=ctx.getImageData(0,0,c.width,c.height).data
        if(remember)window.filmReference=data
        const original=window.filmReference;let maximum=0,changed=0
        if(original.length!==data.length)throw Error('The film dimensions changed')
        for(let i=0;i<data.length;i+=4){
          let pixel=0
          for(let c=0;c<4;c++)pixel=Math.max(pixel,Math.abs(data[i+c]-original[i+c]))
          maximum=Math.max(maximum,pixel);if(pixel)changed++
        }
        return {maximum,changed,pixels:c.width*c.height}
      },remember)
      const verifyFilm=async id=>{
        const diff=await compareFilm(false)
        // Redrawing the same 8-bit conversion may round a few channels up
        // or down one code. Reject a moved pixel, an overlay or a lost frame.
        assert(diff.maximum<=1&&diff.changed<=diff.pixels*.0005,`${id} altered the film: ${JSON.stringify(diff)}`)
        return diff
      }
      await settled()
      await page.getByRole('combobox',{name:'套用取景'}).selectOption('long210')
      await button('4×').click()
      await button('钉住测点 A').click()
      await page.locator('.exposure').press('ArrowRight')
      await settled()
      await page.waitForFunction(()=>document.querySelector('.pinned-loupe canvas').dataset.samples==='48')
      await save('film',film)
      await compareFilm(true)
      await save('pin',page.locator('.pinned-loupe canvas'))
      if(mobile)await button('机位').click()
      await frames()
      await save('perspective',stage)
      meta.windowTexture=await page.evaluate(()=>({allocations:window.surfaceLightAllocations.length,contexts:new Set(window.surfaceLightAllocations).size}))
      const copies=await stage.getAttribute('data-shared-view')==='film'?1:2
      assert.deepEqual(meta.windowTexture,{allocations:copies,contexts:copies},'Duplicate GPU allocation for the tracked scene texture')
      if(copies===1)await rememberStage()
      await button('光学平面').click();await frames();await save('perspective-off',stage)
      await button('光学平面').click();await frames();await save('perspective-on',stage)
      if(copies===1){
        meta.planeRoundTrip=await stageDifference()
        // A tiny number of outline pixels vary when the guides are rebuilt.
        // A fractional viewport shift changes hundreds of thousands of channels.
        assert(meta.planeRoundTrip.mean<.01,'Toggling the focus plane shifted the stationary view')
      }
      await view.selectOption('side')
      await button('光线').click()
      await button('景深').click()
      await frames();await save('side',stage)
      await view.selectOption('top');await frames();await save('top',stage)
      await view.selectOption('detail');await frames();await save('camera',stage)
      if(await stage.getAttribute('data-shared-view')==='film'){
        // Clear just the presentation surface, then deliver its restoration
        // notification. The independent WebGL loss is tested in view-recovery.
        await rememberStage()
        await stage.evaluate(c=>{
          const ctx=c.getContext('2d')
          ctx.clearRect(0,0,c.width,c.height)
          c.dispatchEvent(new Event('contextrestored'))
        })
        await frames()
        meta.repaint=await stageDifference()
        // Independent draws of the coast differ by one quantisation step on
        // a few pixels of wood and vegetation, even at a stationary camera.
        assert(meta.repaint.maximum<=(scene==='weighbridge'?0:1),'Restored presentation buffer does not match the original')
      }
      if(mobile)await button('毛玻璃').click()
      await settled()
      const restoredFilm=await pixels(film)
      if(hash(restoredFilm)!==meta.shots.film)await writeFile(path.join(dir,'return-film.png'),restoredFilm)
      meta.filmAfterObserver=await verifyFilm('Observer redraw')
      assert.equal(hash(await pixels(page.locator('.pinned-loupe canvas'))),meta.shots.pin,'Pin was overwritten')
      // A print can also be made with the observation tab open on a phone.
      if(mobile){await button('机位').click();await frames()}
      await button('拍摄接触印样').click()
      const download=page.waitForEvent('download')
      await button('保存 PNG').click()
      const saved=await download
      await saved.saveAs(path.join(dir,'print.png'))
      meta.shots.print=hash(await readFile(path.join(dir,'print.png')))
      await page.getByRole('dialog').press('Escape')
      if(mobile)await button('毛玻璃').click()
      await settled()
      meta.filmAfterPrint=await verifyFilm('Print')
      await save('after-print',film)
      assert.deepEqual(errors,[])
      await writeFile(path.join(dir,'checks.json'),JSON.stringify(meta,null,2))
      console.log(layout,Object.keys(meta.shots).join(' '))
    }finally{await context.close()}
  }
}finally{await browser.close()}
