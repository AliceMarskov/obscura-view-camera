// Exercise the actual user controls in both offline launchers, or both hosted entries.
import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import path from 'node:path'
import {pathToFileURL} from 'node:url'
import {readFile,mkdir} from 'node:fs/promises'
import {editions} from '../editions.mjs'

const target=process.argv[2]??'dist'
const output=process.argv[3]
const hosted=/^https?:/.test(target)
const browser=await chromium.launch({channel:process.env.OBSCURA_BROWSER??'msedge'})
const errors=[]
if(output)await mkdir(output,{recursive:true})

function source(id){
  const product=editions[id]
  return hosted?new URL(product.template,target).href:pathToFileURL(path.resolve(target,product.file)).href
}
async function run(id,mobile){
  const study=id==='shift-study'
  const context=await browser.newContext({
    viewport:mobile?{width:390,height:844}:{width:1536,height:960},
    deviceScaleFactor:mobile?1.5:1,isMobile:mobile,hasTouch:mobile,offline:!hosted,serviceWorkers:'block'
  })
  const page=await context.newPage()
  page.setDefaultTimeout(90000)
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,300))})
  page.on('request',r=>{
    if(/^https?:/.test(r.url())&&(!hosted||new URL(r.url()).origin!==new URL(target).origin))
      errors.push('Unexpected request: '+r.url())
  })
  const button=name=>page.getByRole('button',{name,exact:true})
  const film=study?'.live canvas':'.exposure canvas'
  const wait=async()=>{
    await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))))
    await page.waitForFunction(selector=>!document.querySelector('.loader,.loading-scene,.opening-film')&&
      document.querySelector(selector)?.dataset.converged==='true',film)
  }
  const shot=async label=>{
    if(output)await page.screenshot({path:path.join(output,id+'-'+(mobile?'mobile':'desktop')+'-'+label+'.jpg'),quality:92})
  }
  const scene=async value=>{
    await page.getByRole('combobox',{name:'场景',exact:true}).selectOption(value)
    await wait()
  }
  const dial=async (k,v)=>{
    const input=page.getByRole('spinbutton',{name:k+'数值',exact:true})
    await input.fill(String(v))
    await input.press('Enter')
    await wait()
  }
  const compare=async()=>{
    await wait()
    const diff=await page.evaluate(()=>{
      const a=document.querySelector('.saved canvas'),b=document.querySelector('.live canvas')
      if(a.width!==b.width||a.height!==b.height)return -1
      const c=document.createElement('canvas')
      c.width=a.width;c.height=a.height
      const ctx=c.getContext('2d',{willReadFrequently:true})
      const pixels=source=>{
        ctx.drawImage(source,0,0)
        return ctx.getImageData(0,0,c.width,c.height).data
      }
      const left=a.getContext('2d').getImageData(0,0,a.width,a.height).data,right=pixels(b)
      let maximum=0
      for(let i=0;i<left.length;i++)maximum=Math.max(maximum,Math.abs(left[i]-right[i]))
      return maximum
    })
    assert.equal(diff,0,'A and B must match exactly with unchanged settings')
  }
  const panorama=async()=>{
    await button('三张接片').click()
    const im=page.locator('.stitch-review img')
    await im.waitFor()
    const value=await im.evaluate(async el=>{
      await el.decode()
      const canvas=document.createElement('canvas')
      canvas.width=el.naturalWidth;canvas.height=el.naturalHeight
      const ctx=canvas.getContext('2d')
      ctx.drawImage(el,0,0)
      const data=ctx.getImageData(0,0,canvas.width,canvas.height).data
      let sum=0,opaque=true
      for(let i=0;i<data.length;i+=4){
        sum+=data[i]+data[i+1]+data[i+2]
        if(data[i+3]!==255)opaque=false
      }
      return {width:canvas.width,height:canvas.height,opaque,sum}
    })
    assert.ok(value.opaque&&value.sum>0)
    await button('关闭接片').click()
    await wait()
    return value
  }
  try{
    await page.goto(source(id),{waitUntil:'domcontentloaded'})
    await wait()
    assert.equal(await page.title(),editions[id].title)
    assert.equal(await page.locator('html').getAttribute('data-running-edition'),'obscura-'+id)
    assert.equal(await page.locator('html').getAttribute('data-version'),editions[id].version)
    await button('应用与版本').click()
    assert.equal(await button('应用与版本').evaluate(el=>getComputedStyle(el).backgroundColor),'rgba(0, 0, 0, 0)')
    const panel=page.locator('.edition-nav')
    assert.ok((await panel.innerText()).includes('v'+editions[id].version))
    const link=panel.getByRole('link',{name:/切换到/})
    const paired=process.argv.includes('--pair')
    assert.equal(await link.count(),hosted||paired?1:0)
    if(hosted||paired){
      const href=await link.evaluate(a=>a.href)
      const other=source(study?'large-format':'shift-study')
      assert.equal(href,other+(study&&hosted?'?':'#')+'scene=coast-station')
      await shot('menu')
    }
    await page.keyboard.press('Escape')
    assert.equal(await panel.count(),0)
    if(mobile){
      for(const width of [320,360,390]){
        await page.setViewportSize({width,height:844})
        await button('应用与版本').click()
        assert.ok(await page.locator('header button,header select,.edition-nav').evaluateAll(elements=>
          elements.every(el=>el.getBoundingClientRect().right<=document.documentElement.clientWidth+1)),
          'Header and menu must fit at '+width+' px')
        await page.keyboard.press('Escape')
      }
    }
    await button('应用与版本').evaluate(el=>el.blur())
    await page.mouse.move(1,1)
    assert.equal(await page.locator(study?'.observer-surfaces':'.systems').count(),0)
    assert.equal(await page.locator('.teaching,.lesson-controls').count(),0)
    assert.equal(await button('实拍课').count(),study?0:1)
    assert.ok(await page.evaluate(()=>document.body.scrollWidth<=innerWidth+1))
    await shot('home')
    if(!study){
      await button('4×').click()
      await button('全开对焦').click()
      await wait()
      await button('全开对焦').click()
      await button('1×').click()
      await scene('lamp-workshop')
      await scene('weighbridge')
      if(hosted||paired){
        await button('应用与版本').click()
        await link.click()
        await page.waitForFunction(()=>document.querySelector('.live canvas')?.dataset.converged==='true')
        assert.equal(await page.getByRole('combobox',{name:'场景',exact:true}).inputValue(),'weighbridge')
        await button('应用与版本').click()
        await link.click()
        await wait()
        assert.equal(await page.getByRole('combobox',{name:'场景',exact:true}).inputValue(),'weighbridge')
      }
      await scene('coast-station')
      await shot('return')
      console.log(id,mobile?'mobile':'desktop','three scenes, 4× and aperture OK')
      return
    }
    const lock=page.locator('.lock')
    await lock.click()
    for(const index of [0,1,0]){
      await page.locator('.kits .options button').nth(index).click()
      assert.equal(await lock.getAttribute('aria-pressed'),'true')
    }
    await button('移动机位').click()
    await page.locator('.keys button').nth(2).click()
    await dial('左右',.2)
    await page.locator('.keys button').nth(1).click()
    await dial('前后',18.1)
    await page.locator('.keys button').first().click()
    await dial('高度',.76)
    const h=Number(await page.getByLabel('高度数值',{exact:true}).inputValue())
    assert.ok(h>=1.79&&h<2,'lens above the dune')
    await shot('dune')
    await button('复位').click()
    await scene('weighbridge')
    assert.equal(await lock.getAttribute('aria-pressed'),'true')
    const single=await panorama()
    await button('峰值').click()
    await wait()
    await button('留作 A').click()
    await compare()
    await button('峰值').click()
    await button('网格').click()
    await compare()
    assert.equal(await page.locator('.grid').count(),2)
    await shot('split')
    const dual=await panorama()
    assert.equal(single.width,1440)
    assert.deepEqual([dual.width,dual.height],[single.width,single.height])
    assert.ok(Math.abs(dual.sum-single.sum)/(dual.width*dual.height*3)<.01)
    const [file]=await Promise.all([page.waitForEvent('download'),button('保存整幅 PNG').click()])
    const bytes=await readFile(await file.path())
    assert.deepEqual([bytes.readUInt32BE(16),bytes.readUInt32BE(20)],[1440,1082])
    await button('横幅').click()
    await wait()
    assert.deepEqual(await page.locator(film).evaluate(c=>[c.width,c.height]),[1082,1440])
    await button('调回 A').click()
    await wait()
    await button('清除 A').click()
    await scene('lamp-workshop')
    await button('4×').click()
    await wait()
    await button('留作 A').click()
    await compare()
    await button('清除 A').click()
    await scene('coast-station')
    await page.locator('.systems button').nth(1).click()
    await page.locator('.kits .options button').filter({hasText:'HR 50'}).click()
    await wait()
    await shot('return')
    console.log(id,mobile?'mobile':'desktop',{h,panorama:[dual.width,dual.height],matched:true})
  }finally{await context.close()}
}
try{
  for(const mobile of [false,true])for(const id of Object.keys(editions))await run(id,mobile)
  assert.deepEqual(errors,[])
}finally{
  if(errors.length)console.error(errors.slice(0,5))
  await browser.close()
}
