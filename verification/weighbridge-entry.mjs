// Capture the same three ground-glass views from the entrance tripod in both editions.
import assert from 'node:assert/strict'
import {mkdir,writeFile} from 'node:fs/promises'
import path from 'node:path'
import {pathToFileURL} from 'node:url'
import {chromium} from 'playwright-core'
import {frames,project} from '../src/optics.ts'
import {sceneRig,swapLens} from '../src/equipment.ts'
import {filmWindow} from '../src/focus-feedback.ts'

const [source,out]=process.argv.slice(2)
await mkdir(out,{recursive:true})
const uri=pathToFileURL(path.resolve(source))
uri.searchParams.set('upright','1')
uri.hash='scene=weighbridge'
const browser=await chromium.launch({channel:'msedge'})
const errors=[]
try{
  const page=await browser.newPage({viewport:{width:1550,height:1030},offline:true,serviceWorkers:'block'})
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())})
  const button=n=>page.getByRole('button',{name:n,exact:true})
  const menu=n=>page.getByRole('combobox',{name:n,exact:true})
  const film=page.locator('.exposure canvas'),glass=page.locator('.exposure')
  const settle=()=>page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
  async function snap(name){
    await settle()
    await page.waitForFunction(()=>!document.querySelector('.loading-scene')&&document.querySelector('.exposure canvas')?.dataset.converged==='true',null,{timeout:150000})
    assert.equal(await page.getByRole('alert').count(),0)
    const data=await film.evaluate(c=>c.toDataURL().split(',')[1])
    await writeFile(path.join(out,name+'.png'),Buffer.from(data,'base64'))
    console.log(name)
  }
  async function dial(name,value){
    await button('选择'+name).click()
    const entry=page.getByRole('spinbutton',{name:name+'数值',exact:true})
    await entry.fill(String(value)); await entry.press('Enter')
    assert.equal(Number(await entry.inputValue()),value)
  }
  async function crop(rig,zoom,position){
    const basis=frames(rig),p=project(position,basis.lens,basis.film)
    const target=filmWindow(rig,zoom,p)
    await button(zoom+'×').click();await settle()
    const area=await glass.boundingBox()
    for(let i=0;i<8;i++){
      const current=await glass.evaluate(e=>[+e.dataset.centerX,+e.dataset.centerY])
      const dx=(target.x-current[0])*area.width/target.width,dy=(current[1]-target.y)*area.height/target.height
      if(Math.abs(dx)<2&&Math.abs(dy)<2)break
      const x=area.x+area.width/2,y=area.y+area.height/2
      await page.mouse.move(x,y);await page.mouse.down()
      await page.mouse.move(x+Math.max(-area.width*.42,Math.min(area.width*.42,dx)),y+Math.max(-area.height*.42,Math.min(area.height*.42,dy)),{steps:4})
      await page.mouse.up();await settle()
    }
  }
  await page.goto(uri.href);await menu('套用取景').selectOption('wide90')
  const wide=sceneRig('weighbridge')
  await snap('doorway')
  await button('皮腔 / 整机').click()
  await dial('整机偏航',-5.2)
  await snap('wide-right')
  wide.yaw=-5.2
  await crop(wide,2,[160,230,1620]);await snap('floor')
  await button('1×').click()
  await crop(wide,4,[2075,2715,1850]);await snap('cornice')
  await button('1×').click()
  await menu('套用取景').selectOption('standard150');await snap('yard')
  await menu('套用取景').selectOption('long210');await snap('scale')
  await menu('套用取景').selectOption('wide90');await menu('镜头').selectOption('long210')
  await button('皮腔 / 整机').click()
  const tele=swapLens(sceneRig('weighbridge'),'long210')
  // Aim the 210 mm back at the writing desk using the body's yaw dial.
  const yaw=8
  await dial('整机偏航',yaw);tele.yaw=yaw
  await dial('皮腔长度',221.68);tele.extension=221.68
  await crop(tele,2,[-345,783,580]);await snap('table')
  await button('1×').click()
  Object.assign(tele,{yaw:-3.8,pitch:-26,extension:224.6})
  for(const [name,v] of [['整机偏航',tele.yaw],['整机俯仰',tele.pitch],['皮腔长度',tele.extension]])await dial(name,v)
  await crop(tele,2,[395,0,1820]);await snap('floor-detail')
  await button('1×').click()
  await menu('套用取景').selectOption('wide90');await button('皮腔 / 整机').click()
  await dial('整机偏航',-31);await snap('side-entry')
  await menu('镜头').selectOption('long210');await dial('整机俯仰',2.1);await dial('皮腔长度',220)
  Object.assign(tele,{yaw:-31,pitch:2.1,extension:220})
  await crop(tele,4,[2825,1540,790]);await snap('passage-detail')
  await button('1×').click();await menu('套用取景').selectOption('wide90')
  await button('皮腔 / 整机').click();await dial('整机偏航',170);await snap('inside-return')
  assert.deepEqual(errors,[])
} finally {await browser.close()}
