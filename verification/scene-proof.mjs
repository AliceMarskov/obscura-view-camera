// Photograph the shipping offline edition through the same controls as the workbench.
// node verification/scene-proof.mjs capture FILE OUT [scene] [--reflections]
// node verification/scene-proof.mjs time BEFORE AFTER OUT [pairs] [scene]
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import path from 'node:path'
import {pathToFileURL} from 'node:url'
import {chromium} from 'playwright-core'
import {rigForFraming,stationRig} from '../src/equipment.ts'
import {coastFramings} from '../src/scenes/coast-framing.ts'

const [mode,...args]=process.argv.slice(2)
const viewport={width:1550,height:1060}
const scenes=['coast-station','lamp-workshop','weighbridge']
const lenses=['wide90','standard150','long210']
const hash=bytes=>createHash('sha256').update(bytes).digest('hex')
const json=(file,value)=>writeFile(file,JSON.stringify(value,null,2)+'\n')

async function session(file,scene,timing,action){
  const browser=await chromium.launch({channel:'msedge'})
  try{
    const context=await browser.newContext({viewport,deviceScaleFactor:1,offline:true,serviceWorkers:'block'})
    const errors=[]
    context.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())})
    const page=await context.newPage()
    page.setDefaultTimeout(180000)
    page.on('pageerror',e=>errors.push(e.message))
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
    if(timing)await page.addInitScript(()=>{
      const watch=window.proofTimes={}
      function frame(){
        const glass=document.querySelector('.exposure canvas')
        if(glass&&watch.uiMs===undefined)watch.uiMs=Math.round(performance.now())
        if(glass&&!document.querySelector('.loading-scene')&&Number(glass.dataset.samples)>0){
          if(watch.firstPhotoMs===undefined)watch.firstPhotoMs=Math.round(performance.now())
          // Bench positions or hides this tag after rendering the observer.
          // It is initially visible with no inline position on either edition.
          const tag=document.querySelector('[data-tag="camera"]')
          if(watch.bothViewsMs===undefined&&tag&&(tag.hidden||tag.style.left))
            watch.bothViewsMs=Math.round(performance.now())
          if(watch.settledMs===undefined&&glass.dataset.converged==='true')watch.settledMs=Math.round(performance.now())
          if(watch.settledMs&&watch.bothViewsMs)return
        }
        requestAnimationFrame(frame)
      }
      requestAnimationFrame(frame)
    })
    const url=pathToFileURL(path.resolve(file))
    if(!timing)url.searchParams.set('upright','1')
    if(!timing||scene!=='coast-station')url.hash=new URLSearchParams({scene}).toString()
    await page.goto(url.href,{waitUntil:'commit'})
    await page.getByRole('combobox',{name:'场景',exact:true}).waitFor()
    assert.equal(await page.getByRole('combobox',{name:'场景',exact:true}).inputValue(),scene)
    const result=await action(page,browser.version())
    assert.deepEqual(errors,[])
    return result
  }finally{await browser.close()}
}

async function capture(){
  const [file,out,...options]=args
  const only=options.find(option=>!option.startsWith('--'))
  await mkdir(out,{recursive:true})
  const metadata={sourceHash:hash(await readFile(file)),viewport,shots:{}}
  for(const scene of only?[only]:scenes){
    assert(scenes.includes(scene))
    await session(file,scene,false,async(page,version)=>{
      metadata.edge=version
      const button=name=>page.getByRole('button',{name,exact:true})
      const menu=page.getByRole('combobox',{name:'套用取景',exact:true})
      const glass=page.locator('.exposure')
      const canvas=glass.locator('canvas').first()
      async function save(id,rig){
        await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
        await page.waitForFunction(()=>!document.querySelector('.loading-scene')&&document.querySelector('.exposure canvas')?.dataset.converged==='true')
        assert.equal(await page.getByRole('alert').count(),0)
        const {raw,width,height,samples}=await canvas.evaluate(c=>({raw:c.toDataURL().split(',')[1],width:c.width,height:c.height,samples:Number(c.dataset.samples)}))
        const png=Buffer.from(raw,'base64'),name=scene+'-'+id
        assert(samples>=64)
        const crop=await glass.evaluate(g=>[Number(g.dataset.zoom),Number(g.dataset.centerX),Number(g.dataset.centerY)])
        metadata.shots[name]={rig,crop,width,height,samples,readings:await page.locator('.readings').innerText(),sha256:hash(png)}
        await writeFile(path.join(out,name+'.png'),png)
        await json(path.join(out,'frames.json'),metadata)
        console.log('Saved',name,crop,width,height,samples)
      }
      for(const lens of lenses){
        await menu.selectOption(lens)
        await save(lens,rigForFraming(scene,lens))
      }
      async function loupe(name,u,v,rig){
        await button('1×').click()
        const box=await glass.boundingBox()
        await glass.click({position:{x:box.width*u,y:box.height*v}})
        await button('4×').click()
        await save(name,rig)
      }
      if(scene==='coast-station'){
        const rig=rigForFraming(scene,'long210')
        await loupe('eave-4x',.514,.282,rig)
        await loupe('side-shingles-4x',.300,.350,rig)
        if(options.includes('--patina')){
          // Restore the tripod for each subject. The two points are on the
          // photographed cedar faces, immediately below the sill and on the gable.
          for(const [id,point] of [['sill-runoff',[-14,1061,-2149]],['gable-stain',[2406,5184,5]]]){
            await menu.selectOption('long210')
            const framing={...coastFramings.long210,aim:point,point}
            const close=stationRig({...coastFramings,long210:framing},'long210')
            await button('皮腔 / 整机').click()
            for(const [label,value] of [['整机俯仰',close.pitch],['整机偏航',close.yaw],['皮腔长度',close.extension]]){
              await button('选择'+label).click()
              const dial=page.getByRole('spinbutton',{name:label+'数值',exact:true})
              await dial.fill(String(value));await dial.press('Enter')
              assert.equal(Number(await dial.inputValue()),value)
            }
            await button('4×').click()
            await save(id+'-4x',close)
          }
          await menu.selectOption('plank-ends')
          await save('plank-ends-2x',rigForFraming(scene,'plank-ends'))
        }
        if(options.includes('--reflections'))for(const detail of ['side-window','door-hinge','lookout-glass','gable-loft']){
          await menu.selectOption(detail)
          const aperture=button('全开对焦')
          if(await aperture.getAttribute('aria-pressed')==='true')await aperture.click()
          const detailRig=rigForFraming(scene,detail)
          await save(detail+'-'+(detail==='gable-loft'?'2x':'4x'),detailRig)
          if(detail==='side-window'){
            await button('选择皮腔长度').click()
            const field=page.getByRole('spinbutton',{name:'皮腔长度数值'})
            await field.fill('217.58');await field.press('Enter')
            assert.equal(Number(await field.inputValue()),217.58)
            await save('side-brace-4x',{...detailRig,extension:217.58})
          }
        }
        if(args.includes('--reflections')){
          await menu.selectOption('standard150')
          await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
          await page.waitForFunction(()=>document.querySelector('.exposure canvas')?.dataset.converged==='true')
          await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
          const raw=await page.locator('.scene-canvas').evaluate(c=>c.toDataURL().split(',')[1])
          await writeFile(path.join(out,'observer.png'),Buffer.from(raw,'base64'))
        }
      }
      if(scene!=='weighbridge')return
      const rig=rigForFraming(scene,'long210')
      assert.equal(rig.aperture,32)
      async function detail(name,u,v,extension){
        if(extension!==rig.extension){
          await button('皮腔 / 整机').click()
          await button('选择皮腔长度').click()
          const field=page.getByRole('spinbutton',{name:'皮腔长度数值'})
          await field.fill(String(extension));await field.press('Enter')
          assert.equal(Number(await field.inputValue()),extension)
        }
        await loupe(name,u,v,{...rig,extension})
      }
      await detail('beam-4x',.335,.298,rig.extension)
      await detail('ticket-4x',.7602721,.5979594,230.08)
      if(options.includes('--pupils')){
        // The two surveyed pupils belong to the lighting study. Expose those
        // existing presets in the release UI without changing the scene file.
        await page.evaluate(()=>document.documentElement.setAttribute('data-office-study',''))
        await button('1×').click()
        for(const id of ['castOrigin210','castShift210']){
          await menu.selectOption(id)
          await button('2×').click()
          await save(id+'-2x',rigForFraming(scene,id))
        }
      }
      if(options.includes('--surfaces')){
        const wide=rigForFraming(scene,'wide90')
        await menu.selectOption('wide90')
        await loupe('floor-4x',.29,.85,wide)
        await menu.selectOption('wide90')
        await loupe('window-return-4x',.61,.217,wide)
        await menu.selectOption('wide90')
        await button('皮腔 / 整机').click()
        await button('选择整机偏航').click()
        const yaw=page.getByRole('spinbutton',{name:'整机偏航数值'})
        await yaw.fill('-41');await yaw.press('Enter')
        assert.equal(Number(await yaw.inputValue()),-41)
        await save('east-wall90',{...wide,yaw:-41})
      }
      if(options.includes('--materials')){
        for(const [name,lens,x,y] of [
          ['sun-on-floor','wide90',.404,.914],['jacket','wide90',.748,.618],
          ['sill','wide90',.602,.504],['panelling','wide90',.956,.564],
          ['warehouse','standard150',.461,.27],['platform','standard150',.644,.578],
          ['desk','desk210',.488,.578]
        ]){
          await menu.selectOption(lens)
          await loupe(name+'-4x',x,y,rigForFraming(scene,lens))
        }
      }
      if(options.includes('--return-office')){
        const selector=page.getByRole('combobox',{name:'场景',exact:true})
        for(const other of ['lamp-workshop','coast-station','weighbridge']){
          await selector.selectOption(other)
          await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
          await page.waitForFunction(()=>!document.querySelector('.loading-scene')&&document.querySelector('.exposure canvas')?.dataset.converged==='true')
          assert.equal(await selector.inputValue(),other)
          assert.equal(await page.getByRole('alert').count(),0)
        }
        await menu.selectOption('wide90')
        await save('returned-wide90',rigForFraming(scene,'wide90'))
        assert.equal(metadata.shots[scene+'-returned-wide90'].sha256,metadata.shots[scene+'-wide90'].sha256)
      }
    })
  }
}

async function timings(){
  const [before,after,out,count='3',only]=args
  if(only)assert(scenes.includes(only))
  await mkdir(out,{recursive:true})
  const results=[]
  for(let round=0;round<Number(count);round++){
    for(const scene of only?[only]:['coast-station','weighbridge']){
      const order=round%2===0?['before','after']:['after','before']
      for(const edition of order){
        const row=await session(edition==='before'?before:after,scene,true,async(page,version)=>{
          await page.waitForFunction(()=>window.proofTimes.settledMs>0&&window.proofTimes.bothViewsMs>0)
          return {round:round+1,scene,edition,edge:version,...await page.evaluate(()=>window.proofTimes)}
        })
        results.push(row)
        await json(path.join(out,'opening-times.json'),{viewport,results})
        console.log(JSON.stringify(row))
      }
    }
  }
}
if(mode==='capture')await capture()
else if(mode==='time')await timings()
else throw new Error('Choose capture or time')
