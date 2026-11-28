// node verification/weighbridge-detail.mjs CANDIDATE.html OUTPUT_DIR regions.json
// The crop coordinates are measured in the Cycles source. Use the workbench's
// own film controls and mouse gestures to reach them on the offline build.
import assert from 'node:assert/strict'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import path from 'node:path'
import {pathToFileURL} from 'node:url'
import {chromium} from 'playwright-core'

const [input,output,regionsFile]=process.argv.slice(2)
assert(input&&output&&regionsFile,'Provide HTML, output directory, and regions.json')
const regions=JSON.parse(await readFile(regionsFile,'utf8'))
await mkdir(output,{recursive:true})
const url=pathToFileURL(path.resolve(input))
url.searchParams.set('scene','weighbridge')
url.searchParams.set('upright','1')
const report={htmlSha256:createHash('sha256').update(await readFile(input)).digest('hex'), captures:{},gestures:[]}
const errors=[]
const browser=await chromium.launch({channel:'msedge'})
function observe(page) {
  page.on('pageerror',error=>errors.push(error.message))
  page.on('console',message=>{if(message.type()==='error')errors.push(message.text())})
  page.on('request',req=>{if(/^https?:/.test(req.url()))errors.push('Network: '+req.url())})
}
const settle=page=>page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))))
async function waitFilm(page,sharp=false) {
  await settle(page)
  await page.waitForFunction(want=>{
    const film=document.querySelector('.exposure canvas')
    return !document.querySelector('.loading-scene') && film?.dataset.converged==='true'
      && film.dataset.sharpReference===String(want)
  },sharp,{timeout:180000})
}
async function matchResolution(page,film,[width,height]) {
  // In a tall desktop viewport the width of the left panel governs the
  // native framebuffer. Match the Cycles dimensions by resizing the window.
  let screenWidth=1600
  for(let attempt=0;attempt<10;attempt++) {
    await page.setViewportSize({width:screenWidth,height:1250})
    await settle(page)
    const size=await film.evaluate(c=>[c.width,c.height])
    if(size[0]===width&&size[1]===height)return
    screenWidth+=Math.sign(width-size[0])*Math.max(1,Math.round(Math.abs(width-size[0])/.68))
  }
  assert.deepEqual(await film.evaluate(c=>[c.width,c.height]),[width,height],'Actual framebuffer must match source pixels')
}
const readWindow=glass=>glass.evaluate(el=>({x:Number(el.dataset.centerX),y:Number(el.dataset.centerY),zoom:Number(el.dataset.zoom)}))
async function drag(page,glass,deltaX,deltaY) {
  const b=await glass.boundingBox()
  const x=Math.round(b.x+b.width/2), y=Math.round(b.y+b.height/2)
  await page.mouse.move(x,y)
  await page.mouse.down()
  await page.mouse.move(x+deltaX,y+deltaY,{steps:3})
  await page.mouse.up()
  await settle(page)
}
async function centreCrop(page,glass,targetX,targetY) {
  const b=await glass.boundingBox()
  for(let i=0;i<4;i++) {
    const got=await readWindow(glass)
    const dx=Math.round((targetX-got.x)/30*b.width)
    const dy=Math.round((got.y-targetY)/24*b.height)
    if(!dx&&!dy)break
    await drag(page,glass,Math.max(-b.width*.35,Math.min(b.width*.35,dx)),Math.max(-b.height*.35,Math.min(b.height*.35,dy)))
  }
  const got=await readWindow(glass)
  assert.equal(got.zoom,4)
  assert(Math.abs(got.x-targetX)*b.width/30<=1.1 && Math.abs(got.y-targetY)*b.height/24<=1.1,
    'Off-axis crop must match Cycles to a native display pixel')
}
async function difference(page,first,second) {
  return page.evaluate(async inputs=>{
    const photos=await Promise.all(inputs.map(async src=>{
      const im=new Image()
      im.src='data:image/png;base64,'+src
      await im.decode()
      const c=document.createElement('canvas');c.width=im.width;c.height=im.height
      const ctx=c.getContext('2d');ctx.drawImage(im,0,0)
      return ctx.getImageData(0,0,im.width,im.height).data
    }))
    const [a,b]=photos
    let sum=0,max=0,changed=0
    for(let i=0;i<a.length;i+=4){
      const dr=Math.abs(a[i]-b[i]),dg=Math.abs(a[i+1]-b[i+1]),db=Math.abs(a[i+2]-b[i+2])
      sum+=dr+dg+db
      max=Math.max(max,dr,dg,db)
      if(dr||dg||db)changed++
    }
    return {mean:sum/(a.length/4*3),max,changedPixels:changed,totalPixels:a.length/4}
  },[first.toString('base64'),second.toString('base64')])
}
try{
  const context=await browser.newContext({viewport:{width:1600,height:1250},deviceScaleFactor:1,offline:true})
  const page=await context.newPage()
  observe(page)
  await page.goto(url.href)
  const button=name=>page.getByRole('button',{name,exact:true})
  const framing=page.getByRole('combobox',{name:'套用取景'})
  const glass=page.locator('.exposure')
  const film=glass.locator('canvas').first()
  await film.waitFor()
  await matchResolution(page,film,regions.ticket.resolution)

  async function setDial(name,value) {
    await button('选择'+name).click()
    const field=page.getByRole('spinbutton',{name:name+'数值'})
    await field.fill(String(value));await field.press('Enter')
    assert.equal(Number(await field.inputValue()),value)
  }
  async function controls() {
    const settings={}
    for(const tab of ['前组','后组','皮腔 / 整机']){
      await button(tab).click()
      settings[tab]=await page.locator('.drive-panel__fields button').evaluateAll(els=>
        Object.fromEntries(els.map(el=>[el.getAttribute('aria-label').replace(/^选择/,''),el.getAttribute('aria-description')])))
    }
    return settings
  }
  async function capture(stem,registration,sharp=false) {
    await waitFilm(page,sharp)
    const shot=await film.evaluate(c=>({png:c.toDataURL('image/png').split(',')[1],width:c.width,height:c.height,
      samples:Number(c.dataset.samples),reference:c.dataset.sharpReference==='true'}))
    assert.deepEqual([shot.width,shot.height],registration.resolution)
    const bytes=Buffer.from(shot.png,'base64')
    await writeFile(path.join(output,stem+'.png'),bytes)
    const {png,...meta}=shot
    const optic=await page.locator('.readings').innerText()
    report.captures[stem]={...meta,crop:await readWindow(glass),opticalReadout:optic,
      settings:await controls(),referenceRegistration:registration,sha256:createHash('sha256').update(bytes).digest('hex')}
    console.log('captured',stem,report.captures[stem].crop)
    return bytes
  }
  for(const [label,r] of Object.entries(regions)){
    assert(['ticket','cuff','sill'].includes(label))
    const extension=Number(r.extensionMm.toFixed(2))
    await framing.selectOption(r.preset)
    await button('皮腔 / 整机').click()
    await setDial('工作光圈',r.fstop)
    await setDial('皮腔长度',extension)
    assert.equal(await page.getByRole('combobox',{name:'镜头',exact:true}).inputValue(),'long210')
    assert.equal(await button('正像辅助').getAttribute('aria-pressed'),'true')
    await capture(label+'-1x',r)
    const b=await glass.boundingBox()
    await glass.click({position:{x:b.width*r.u,y:b.height*r.v}})
    await button('4×').click()
    const targetX=(.5-r.u)*120,targetY=(r.v-.5)*96
    await centreCrop(page,glass,targetX,targetY)
    const focused=await capture(label+'-4x',r)
    if(label==='ticket'){
      await button('清晰度参照').click()
      await capture('ticket-pinhole',r,true)
      await button('清晰度参照').click()
      await setDial('皮腔长度',Number((extension+12).toFixed(2)))
      const defocused=await capture('ticket-defocused',r)
      const defocusDelta=await difference(page,focused,defocused)
      assert(defocusDelta.mean>1,'Defocusing must change the actual photo')
      await setDial('皮腔长度',extension)
      const restored=await capture('ticket-restored',r)
      const restoredDelta=await difference(page,focused,restored)
      // GPU draws may round a few output channels on opposite sides of an
      // 8-bit quantization boundary. A film registration error changes edges.
      assert(restoredDelta.max<=1 && restoredDelta.mean<.001,'Returning the focus dial must restore the image to display precision')
      report.refocus={defocusDelta,restoredDelta}
      const before=await readWindow(glass)
      await drag(page,glass,84,-42)
      const after=await readWindow(glass)
      assert(Math.hypot(after.x-before.x,after.y-before.y)>1)
      await centreCrop(page,glass,targetX,targetY)
      report.gestures.push({before,after,returned:await readWindow(glass)})
    }
    if(label==='cuff')await page.screenshot({path:path.join(output,'desktop.jpg')})
  }
  await context.close()
  const mobile=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1,offline:true})
  const phone=await mobile.newPage()
  observe(phone)
  await phone.goto(url.href)
  const menu=phone.getByRole('combobox',{name:'套用取景'})
  assert(await menu.isVisible())
  await menu.selectOption('desk210')
  const mobileButton=name=>phone.getByRole('button',{name,exact:true})
  await mobileButton('皮腔 / 整机').tap()
  await mobileButton('选择皮腔长度').tap()
  const focusField=phone.getByRole('spinbutton',{name:'皮腔长度数值'})
  const phoneExtension=Number(await focusField.inputValue())
  assert(Math.abs(phoneExtension-222.37)<.1,'Touch layout must load the desk camera and its focus setting')
  await waitFilm(phone)
  await phone.screenshot({path:path.join(output,'mobile-desk.jpg')})
  await focusField.fill(regions.cuff.extensionMm.toFixed(2))
  await focusField.press('Enter')
  const cellphone=phone.locator('.exposure')
  const bounds=await cellphone.boundingBox()
  await phone.touchscreen.tap(bounds.x+bounds.width*regions.cuff.u,bounds.y+bounds.height*regions.cuff.v)
  await mobileButton('4×').tap()
  await waitFilm(phone)
  const beforeTouch=await readWindow(cellphone)
  assert.equal(beforeTouch.zoom,4)
  const touch=await mobile.newCDPSession(phone)
  const grab={x:bounds.x+bounds.width*.5,y:bounds.y+bounds.height*.5}
  await touch.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[grab]})
  await touch.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:grab.x+20,y:grab.y-14}]})
  await touch.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
  await waitFilm(phone)
  const afterTouch=await readWindow(cellphone)
  assert(Math.hypot(afterTouch.x-beforeTouch.x,afterTouch.y-beforeTouch.y)>.8)
  const noOverflow=await phone.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)
  assert(noOverflow)
  await phone.screenshot({path:path.join(output,'mobile.jpg')})
  report.phone={viewport:phone.viewportSize(),lens:await phone.getByRole('combobox',{name:'镜头',exact:true}).inputValue(),
    phoneExtension,inspectedExtension:Number(await focusField.inputValue()),beforeTouch,afterTouch,noOverflow}
  await mobile.close()
  assert.deepEqual(errors,[])
  await writeFile(path.join(output,'capture.json'),JSON.stringify(report,null,2))
}finally{await browser.close()}
