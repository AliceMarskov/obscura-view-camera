import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir, readFile, writeFile} from 'node:fs/promises'
import path from 'node:path'
import {pathToFileURL} from 'node:url'
import {chromium} from 'playwright-core'
import {Raycaster,Vector3} from 'three'
import {coastRig, extensionLimits, rigForFraming, swapLens} from '../src/equipment.ts'
import {coastFramings} from '../src/scenes/coast-framing.ts'
import {createCoastStation} from '../src/scenes/coast-station.ts'
import {coastGroundHeight,coastSand} from '../src/scenes/coast-land.ts'
import {boatRamp,cartCourse,cartGauge,rampLevel} from '../src/scenes/coast-cart.ts'
import {frames, project, dot, sub, rotate, blurDiameter} from '../src/optics.ts'
import {filmWindow, filmToScreen} from '../src/focus-feedback.ts'
import {tabletopPose} from '../src/tabletop-framing.ts'

// node verification/coast-station.mjs [url | standalone.html] [--phone] [--opening | --overview | --approach | --weathering | --slipway | --foredune | --footsteps | --joinery | --upper-windows | --launch-road | --passage | --sky] [--output=directory]
const args=process.argv.slice(2)
const input=args.find(a=>!a.startsWith('--'))??'http://127.0.0.1:4187/'
const url=/^https?:/.test(input)?new URL(input):pathToFileURL(path.resolve(input))
const joinery=args.includes('--joinery'),windowControl=args.find(a=>a.startsWith('--window-control='))?.slice('--window-control='.length)
const upper=args.includes('--upper-windows')
const loftPair=args.includes('--loft-focus')
const upperControl=args.find(a=>a.startsWith('--upper-control='))?.slice('--upper-control='.length)
const launchRoad=args.includes('--launch-road'),passage=args.includes('--passage')
const skyReview=args.includes('--sky')
const offline=url.protocol==='file:',phone=args.includes('--phone'),opening=args.includes('--opening')||joinery||upper||loftPair||launchRoad||passage||skyReview,approach=args.includes('--approach')
const weathering=args.includes('--weathering'),slipway=args.includes('--slipway')
const footsteps=args.includes('--footsteps'),foredune=footsteps||args.includes('--foredune')
const overview=args.includes('--overview')||opening||approach||weathering||slipway||foredune
const scene='coast-station', lenses=['wide90','standard150','long210']
url.searchParams.set('upright','1')
// The footstep prints use the stock seen on the normal workbench. Other
// reviews also measure small RGB differences and use grain-free plates.
if(!footsteps&&!launchRoad&&!passage&&!skyReview)url.searchParams.set('grain','0')
let standaloneSha256
if(offline){
  const html=await readFile(path.resolve(input))
  standaloneSha256=createHash('sha256').update(html).digest('hex')
  if(!html.includes('data-start-scene="'+scene+'"'))url.hash='scene='+scene
}else url.searchParams.set('scene',scene)
const outArg=args.find(a=>a.startsWith('--output='))?.slice('--output='.length)
const dir=path.resolve(outArg??process.env.COAST_REVIEW_DIR??path.join('.preview','coast',offline?'offline':'hosted',phone?'phone':'desktop'))
await mkdir(dir,{recursive:true})
const browser=await chromium.launch({channel:'msedge'})
try{
  const ctx=await browser.newContext({offline,serviceWorkers:'block',acceptDownloads:true,
    viewport:phone?{width:390,height:844}:approach||weathering||slipway||foredune||launchRoad||passage||skyReview?{width:1792,height:1100}:{width:1440,height:900},deviceScaleFactor:phone?2:1,isMobile:phone,hasTouch:phone})
  const page=await ctx.newPage(),errors=[],external=[]
  if(windowControl){
    assert.ok(joinery&&!offline,'the reflection control needs the hosted joinery view')
    await page.route('**/scenery/coast-west-window.webp',route=>route.fulfill({path:path.resolve(windowControl),contentType:'image/webp'}))
  }
  if(upperControl){
    assert.ok(upper&&!offline)
    await page.route('**/scenery/coast-upper-windows.webp',route=>route.fulfill({path:path.resolve(upperControl),contentType:'image/webp'}))
  }
  const recordError=message=>{errors.push(message.slice(0,1800));console.error(message.slice(0,1800))}
  page.on('pageerror',e=>recordError(e.message))
  page.on('console',m=>{if(m.type()==='error')recordError(m.text())})
  if(offline)await ctx.route('**/*',route=>{
    const req=route.request(),resource=new URL(req.url())
    if(['blob:','data:','about:'].includes(resource.protocol)||(req.isNavigationRequest()&&resource.protocol==='file:'&&resource.pathname===url.pathname))return route.continue()
    external.push(req.url());return route.abort()
  })
  const button=name=>page.getByRole('button',{name,exact:true}),select=name=>page.getByRole('combobox',{name,exact:true})
  const glass=page.locator('.exposure'),canvas=glass.locator('canvas')
  const settle=async()=>{
    await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))))
    await page.waitForFunction(()=>!document.querySelector('.loading-scene')&&document.querySelector('.exposure canvas')?.dataset.converged==='true',null,{timeout:240000})
      .catch(e=>{throw new Error('Ground glass did not settle. '+errors.join('\n'),{cause:e})})
  }
  const save=async name=>{
    const data=await canvas.evaluate(c=>c.toDataURL('image/png').split(',')[1])
    await writeFile(path.join(dir,name+'.png'),Buffer.from(data,'base64'))
  }
  const snapshot=async name=>{await settle();await save(name)}
  async function contactProof(name){
    await button('拍摄接触印样').click()
    const preview=page.getByLabel('带曝光铭文的全幅正像印样')
    await preview.waitFor({state:'visible',timeout:240000})
    const [download]=await Promise.all([page.waitForEvent('download'),button('保存 PNG').click()])
    const file=path.join(dir,name+'.png')
    await download.saveAs(file)
    const png=await readFile(file)
    assert.equal(await preview.evaluate(c=>c.toDataURL().split(',')[1]),png.toString('base64'))
    assert.ok(png.readUInt32BE(16)>=1200)
    await button('关闭').click()
  }
  async function sheet(name,tiles){
    const raws=await Promise.all(tiles.map(async ([id,caption])=>[caption,(await readFile(path.join(dir,id+'.png'))).toString('base64')]))
    const encoded=await page.evaluate(async photos=>{
      const d=document.createElement('canvas'),w=520,h=416,pad=12
      d.width=pad+(w+pad)*photos.length;d.height=h+51
      const dc=d.getContext('2d');dc.fillStyle='#242420';dc.fillRect(0,0,d.width,d.height)
      dc.fillStyle='#eeeae0';dc.font='16px "Microsoft YaHei", sans-serif'
      for(let i=0;i<photos.length;i++){
        const [caption,bytes]=photos[i],img=new Image()
        img.src='data:image/png;base64,'+bytes;await img.decode()
        const x=pad+(w+pad)*i;dc.drawImage(img,x,pad,w,h)
        dc.fillText(caption,x,pad+h+24)
      }
      return d.toDataURL('image/jpeg',.94).split(',')[1]
    },raws)
    await writeFile(path.join(dir,name+'.jpg'),Buffer.from(encoded,'base64'))
  }
  async function dial(name,value){
    await button('选择'+name).click()
    const field=page.getByRole('spinbutton',{name:name+'数值',exact:true})
    await field.fill(String(value));await field.press('Enter');assert.equal(Number(await field.inputValue()),value)
  }
  function focusedExtension(rig,surface){
    const {lens,film}=frames(rig),r=sub(surface,lens.o)
    const gap=rig.focal*dot(film.n,r)/(rig.focal+dot(lens.n,r))
    const delta=(gap-dot(film.n,sub(film.o,lens.o)))/dot(film.n,rotate([0,0,1],rig.pitch,rig.yaw))
    return Number((rig.extension+delta).toFixed(2))
  }
  async function centerLoupe(u,v){
    await button('1×').click()
    await glass.scrollIntoViewIfNeeded()
    const box=await glass.boundingBox(),position={x:box.width*u,y:box.height*v}
    if(phone)await glass.tap({position});else await glass.click({position})
    assert.equal(await glass.getAttribute('data-zoom'),'2')
    const film={x:(.5-u)*120,y:(v-.5)*96}
    await button('4×').click()
    assert.equal(await glass.getAttribute('data-zoom'),'4')
    // The initial 2× crop clamps at the film edges. Pan the live magnifier
    // with keyboard increments if the selected shingle lies outside its centre.
    const target=filmWindow({width:120,height:96},4,film)
    const start=await glass.evaluate(e=>({x:Number(e.dataset.centerX),y:Number(e.dataset.centerY)}))
    const adjust=async (error,step,positive,negative)=>{
      for(let i=0;i<Math.round(Math.abs(error)/step);i++)await glass.press(error>0?positive:negative)
    }
    await adjust(target.x-start.x,target.width*.1,'ArrowRight','ArrowLeft')
    await adjust(target.y-start.y,target.height*.1,'ArrowUp','ArrowDown')
    const final=await glass.evaluate(e=>({x:Number(e.dataset.centerX),y:Number(e.dataset.centerY)}))
    return filmToScreen(filmWindow({width:120,height:96},4,final),film)
  }
  // Sample a square on the selected siding, in source pixels. Measuring the
  // sharp centre-pupil image at each extension accounts for focus breathing.
  async function patch(position){
    return canvas.evaluate((c,{x,y})=>{
      const d=document.createElement('canvas'),size=Math.round(c.width*.23)
      d.width=d.height=size
      const dc=d.getContext('2d',{willReadFrequently:true})
      dc.drawImage(c,c.width*x-size/2,c.height*y-size/2,size,size,0,0,size,size)
      const bytes=dc.getImageData(0,0,size,size).data,level=[]
      for(let i=0;i<bytes.length;i+=4)level.push(Math.round(.2126*bytes[i]+.7152*bytes[i+1]+.0722*bytes[i+2]))
      return {size,level}
    },position)
  }
  function compare(photo,ref){
    const {level:a,size:n}=photo,b=ref.level
    let weighted=0,refWeighted=0,error=0
    for(let i=0;i<a.length;i++)error+=Math.abs(a[i]-b[i])
    for(let y=1;y<n-1;y++)for(let x=1;x<n-1;x++){
      const k=y*n+x
      weighted+=(a[k+1]-a[k-1])**2+(a[k+n]-a[k-n])**2
      refWeighted+=(b[k+1]-b[k-1])**2+(b[k+n]-b[k-n])**2
    }
    const norm=2*(n-2)**2
    return {pixelError:error/a.length,edgeRms:Math.sqrt(weighted/norm),referenceRms:Math.sqrt(refWeighted/norm),detailFraction:Math.sqrt(weighted/Math.max(1,refWeighted))}
  }
  async function measure(name,position){
    await snapshot(name)
    const actual=await patch(position)
    await button('清晰度参照').click();await settle()
    const reference=await patch(position)
    await button('清晰度参照').click()
    return compare(actual,reference)
  }
  await page.goto(url.href)
  try{await select('场景').waitFor({timeout:90000})}
  catch(e){throw new Error('Workbench did not open: '+[...errors,await page.locator('body').innerText()].join('\n').slice(0,2200),{cause:e})}
  assert.equal(await select('场景').inputValue(),scene)
  assert.equal(await select('镜头').inputValue(),'standard150','the first view should be the 150 mm exterior portrait')
  if(offline)assert.equal(await page.evaluate(()=>navigator.onLine),false)
  const report={browser:browser.version(),offline,phone,standaloneSha256,views:{standard150:await page.locator('[data-reading="focus"]').innerText()}}
  const seating=select('套用取景')
  await snapshot('opening')
  await page.screenshot({path:path.join(dir,'opening-workbench.png')})
  if(skyReview){
    report.sky={}
    // Average small areas of the finished glass to keep film grain out of
    // the colour readings. Every comparison uses the usual coast film stock.
    const readColours=points=>canvas.evaluate((film,locations)=>{
      const size=Math.max(5,Math.round(film.height*.012)),card=document.createElement('canvas')
      card.width=card.height=size
      const ctx=card.getContext('2d',{willReadFrequently:true})
      return locations.map(([u,v])=>{
        ctx.drawImage(film,Math.round(film.width*u-size/2),Math.round(film.height*v-size/2),size,size,0,0,size,size)
        const {data}=ctx.getImageData(0,0,size,size),rgb=[0,0,0]
        for(let i=0;i<data.length;i+=4)for(let c=0;c<3;c++)rgb[c]+=data[i+c]
        return rgb.map(v=>v/(size*size))
      })
    },points)
    for(const shot of ['wide90','long210','launch-road']){
      const rig=rigForFraming(scene,shot)
      await seating.selectOption(shot);await snapshot(shot)
      assert.equal(await glass.getAttribute('data-zoom'),'1')
      report.sky[shot]={focal:rig.focal,station:rig.station,yaw:rig.yaw,pitch:rig.pitch,
        aperture:rig.aperture,extension:rig.extension,focus:await page.locator('[data-reading="focus"]').innerText()}
    }
    const [left,right]=await readColours([[.07,.43],[.93,.43]])
    assert.ok(left[2]>left[0]+8&&right[0]>right[2]+5,'the two sides of the low sky should resolve on the film')
    report.skyColours={left,right}
    await button('皮腔 / 整机').click()
    // At the same tripod, first look out to sea, then compare the same
    // elevation on either side of the sky with the same lens and exposure.
    for(const [shot,yaw,pitch] of [['open-sea',34,0],['offshore-sky',34,9],['sunward-sky',-84,9]]){
      await dial('整机偏航',yaw);await dial('整机俯仰',pitch);await snapshot(shot)
      assert.equal(await select('镜头').inputValue(),'standard150')
      report.sky[shot]={yaw,pitch}
      if(pitch===9)report.skyColours[shot]=(await readColours([[.5,.5]]))[0]
    }
    const offshore=report.skyColours['offshore-sky'],sunward=report.skyColours['sunward-sky']
    assert.ok(sunward[0]-sunward[2]>offshore[0]-offshore[2]+24,'the warm sector follows the world as the camera turns')
  }
  if(passage){
    report.passage={}
    for(const shot of ['launch-road','wide90','long210']){
      await seating.selectOption(shot);await snapshot(shot)
      assert.equal(await glass.getAttribute('data-zoom'),'1')
      const rig=rigForFraming(scene,shot)
      report.passage[shot]={station:rig.station,yaw:rig.yaw,pitch:rig.pitch,aperture:rig.aperture,
        focus:await page.locator('[data-reading="focus"]').innerText(),extension:rig.extension}
      if(shot==='launch-road'){
        const z=2940,mark=[cartCourse(z).x,rampLevel(z),z]
        const extension=focusedExtension(rig,mark),setting={...rig,extension}
        const {lens,film}=frames(setting),uv=filmToScreen(filmWindow(setting,1),project(mark,lens,film))
        await button('皮腔 / 整机').click();await dial('皮腔长度',extension)
        await centerLoupe(uv.x,uv.y);await snapshot('boarding')
        report.passage.boarding={mark,extension,zoom:await glass.getAttribute('data-zoom')}
      }
    }
    await seating.selectOption('plank-ends')
    assert.equal(await select('镜头').inputValue(),'long210')
    assert.equal(await glass.getAttribute('data-zoom'),'2')
    await button('4×').click();await snapshot('plank-ends-4x')
    if(phone)assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),390)
  }
  if(launchRoad){
    const shot='launch-road',rig=rigForFraming(scene,'launch-road')
    await seating.selectOption(shot);await settle()
    assert.ok(page.url().includes('shot='+shot))
    await page.reload();await settle()
    assert.equal(await select('镜头').inputValue(),'standard150')
    assert.equal(await glass.getAttribute('data-zoom'),'1')
    assert.equal(await button('全开对焦').getAttribute('aria-pressed'),'false')
    const distance=await page.locator('[data-reading="focus"]').innerText()
    assert.ok(Number.parseFloat(distance)>Number.parseFloat(report.views.standard150)+6)
    await snapshot('launch-road')
    await page.screenshot({path:path.join(dir,'launch-workbench.png')})
    report.launch={station:rig.station,yaw:rig.yaw,rise:rig.front.rise,extension:rig.extension,
      aperture:rig.aperture,focus:distance,details:{}}
    await button('皮腔 / 整机').click()
    for(const [name,mark] of [['middle-sand',[-820,40,11250]],['oxide-boards',[3170,1720,62]],
                            ['tower-sill',[-2060,4900,-5500]]]){
      const extension=focusedExtension(rig,mark),setting={...rig,extension}
      const {lens,film}=frames(setting),loc=filmToScreen(filmWindow(setting,1),project(mark,lens,film))
      assert.ok(loc.x>.125&&loc.x<.875&&loc.y>.125&&loc.y<.875&&blurDiameter(mark,lens,film,setting)<.006)
      await dial('皮腔长度',extension);await centerLoupe(loc.x,loc.y)
      await snapshot(name)
      report.launch.details[name]={mark,extension,crop:await glass.evaluate(e=>[+e.dataset.centerX,+e.dataset.centerY])}
    }
    await seating.selectOption('wide90');await snapshot('wide90')
    await seating.selectOption('long210');await snapshot('long210')
    const corner=coastRig('long210'),building=createCoastStation()
    building.updateMatrixWorld(true)
    await button('皮腔 / 整机').click()
    report.corner={station:corner.station,aperture:corner.aperture,details:{}}
    for(const [name,mark] of [['sunlit-cedar',coastFramings.long210.point],['soffit',[-160,3207,-560]],['wall-foot',[-18,560,-240]]]){
      const pose=tabletopPose({station:corner.station,point:mark})
      const setting={...corner,pitch:pose.pitch,yaw:pose.yaw},eye=new Vector3(...frames(setting).lens.o)
      const ray=new Raycaster(eye,new Vector3(...mark).sub(eye).normalize())
      const hit=ray.intersectObject(building,true)[0]
      assert.ok(hit&&hit.point.distanceTo(new Vector3(...mark))<35)
      if(name==='soffit')assert.ok(hit.face.normal.y<-.90)
      else assert.equal(hit.object.name,'coast.cedar-shakes')
      const point=hit.point.toArray(),extension=focusedExtension(setting,point)
      await dial('整机俯仰',pose.pitch);await dial('整机偏航',pose.yaw);await dial('皮腔长度',extension)
      await centerLoupe(.5,.5);await snapshot(name)
      report.corner.details[name]={point,extension,pitch:pose.pitch,yaw:pose.yaw}
    }
    await seating.selectOption('standard150');await settle()
    assert.equal(await page.locator('[data-reading="focus"]').innerText(),report.views.standard150)
  }
  if(loftPair){
    await seating.selectOption('gable-loft')
    await button('4×').click();await button('皮腔 / 整机').click()
    await dial('皮腔长度',216.57);await snapshot('loft-frame-4x')
    await dial('皮腔长度',215.68);await snapshot('loft-timber-4x')
    assert.equal(await button('全开对焦').getAttribute('aria-pressed'),'true')
    report.loftFocus={aperture:5.6,zoom:4,near:216.57,far:215.68}
  }
  if(upper){
    const photos={}
    for(const [id,station,aim,focusPoint,zoom] of [
      ['lantern','standard150',[-2100,8050,-5700],[-2100,8050,-5700],4],
      ['double-sash','standard150',[3500,4540,0],[3500,4540,0],4],
      ['chimney','standard150',[3450,7710,-3830],[3450,7710,-3548],4],
      ['rake','long210',[1520,4950,220],[1520,4950,240],2],
      ['loft-frame','long210',[3460,4560,-40],[3460.5,4517.3,64.5],2],
      ['loft-timber','long210',[3460,4560,-40],[4072.4,4889.1,-753],2],
    ]){
      await button('1×').click();await seating.selectOption(station)
      await select('镜头').selectOption('long210')
      await button('前组').click();await dial('升降',0)
      const base=swapLens(coastRig(station),'long210')
      const pose=tabletopPose({station:base.station,point:aim})
      const rig={...base,front:{...base.front,rise:0},yaw:pose.yaw,pitch:pose.pitch,aperture:22}
      const focus=focusedExtension(rig,focusPoint)
      await button('皮腔 / 整机').click()
      await dial('整机俯仰',pose.pitch);await dial('整机偏航',pose.yaw)
      await dial('工作光圈',22);await dial('皮腔长度',focus)
      const wide=station==='long210',focusButton=button('全开对焦')
      if((await focusButton.getAttribute('aria-pressed')==='true')!==wide)await focusButton.click()
      await button(zoom+'×').click();await snapshot(id)
      photos[id]={station:rig.station,aim,focusPoint,pitch:pose.pitch,yaw:pose.yaw,extension:focus,zoom,aperture:wide?5.6:22}
    }
    report.upperWindows=photos
    if(args.includes('--check-upper-presets')){
      for(const [id,capture] of [['lookout-glass','lantern'],['gable-loft','loft-frame']]){
        await seating.selectOption(id)
        const link=new URL(page.url()),params=offline?new URLSearchParams(link.hash.slice(1)):link.searchParams
        assert.equal(params.get('shot'),id)
        await page.reload();await settle()
        assert.equal(await select('镜头').inputValue(),'long210')
        assert.equal(await glass.getAttribute('data-zoom'),String(photos[capture].zoom))
        assert.equal(await button('全开对焦').getAttribute('aria-pressed'),String(id==='gable-loft'))
        await button('皮腔 / 整机').click();await button('选择皮腔长度').click()
        const mm=Number(await page.getByRole('spinbutton',{name:'皮腔长度数值'}).inputValue())
        assert.equal(mm,photos[capture].extension)
      }
    }
  }
  if(weathering||slipway){
    const readings=report[slipway?'slipway':'weathering']={}
    const front=['doors-and-slip','wide90',[3480,1280,530],2]
    // Aim the physical camera and loupe at the same survey marks in each
    // edition. Store lens, pupil, position and focus along with each print.
    const subjects=slipway?[front,
      ['raised-corner','standard150',[3820,rampLevel(1980)+80,1980],4],
      ['across-slip','long210',[3690,rampLevel(1970)+75,1970],1],
      ['plank-ends','long210',[3670,rampLevel(2175)+100,2175],2],
      ['open-check','long210',[3520,rampLevel(2015)+147,2015],4],
    ]:[
      ['lantern','standard150',[-2090,8490,-5480],4],
      front,
      ['deck-relief','long210',[2270,rampLevel(2140),2140],1],
      ['split-tip','long210',[513,rampLevel(3055)+13,3055],2],
      ['gable','standard150',[3370,4550,24],4],
    ]
    let photographedEnds
    for(const [name,station,aim,zoom] of subjects){
      await button('1×').click()
      await seating.selectOption(station)
      await select('镜头').selectOption('long210')
      await button('前组').click();await dial('升降',0)
      const base=swapLens(coastRig(station),'long210'),pose=tabletopPose({station:base.station,point:aim})
      const rig={...base,front:{...base.front,rise:0},yaw:pose.yaw,pitch:pose.pitch,aperture:32}
      const focus=focusedExtension(rig,aim)
      await button('皮腔 / 整机').click()
      await dial('整机俯仰',pose.pitch);await dial('整机偏航',pose.yaw)
      await dial('工作光圈',32);await dial('皮腔长度',focus)
      await button(zoom+'×').click();await snapshot(name)
      if(name==='plank-ends')photographedEnds=await patch({x:.52,y:.54})
      readings[name]={station:rig.station,lens:rig.focal,aperture:32,zoom,pitch:pose.pitch,yaw:pose.yaw,focus,aim}
    }
    if(slipway){
      await seating.selectOption('plank-ends')
      assert.ok(page.url().includes('shot=plank-ends'))
      for(const entry of ['menu','link']){
        if(entry==='link')await page.reload()
        await settle()
        assert.equal(await select('镜头').inputValue(),'long210')
        assert.equal(await glass.getAttribute('data-zoom'),'2')
        assert.ok(compare(await patch({x:.52,y:.54}),photographedEnds).pixelError<2,
          entry+' must reproduce the manually focused photograph of the plank ends')
      }
    }
    await button('1×').click()
  }
  if(approach){
    // Swapping the lens on the opening tripod is a separate photograph from
    // walking to the dedicated 90 mm station. Keep both on the contact sheet.
    await select('镜头').selectOption('wide90')
    await snapshot('wide-from-opening')
    const rig=swapLens(coastRig('standard150'),'wide90')
    const reading=await page.locator('[data-reading="focus"]').innerText()
    assert.ok(Math.abs(Number.parseFloat(reading)-Number.parseFloat(report.views.standard150))<.8)
    report.approach={station:rig.station,aperture:rig.aperture,rise:rig.front.rise,extension:rig.extension,focus:reading}
    const rect=await glass.boundingBox(),position={x:rect.width*.57,y:rect.height*.84}
    if(phone)await glass.tap({position});else await glass.click({position})
    assert.equal(await glass.getAttribute('data-zoom'),'2')
    await snapshot('wide-sand-2x')
    await button('1×').click()
    await seating.selectOption('standard150')
  }
  if(!phone&&!overview)await contactProof('150-contact-proof')
  if(!overview){
    const rig=coastRig('standard150'),frontTilt=-3,extension=153.05
    const sandAt=(x,z)=>[x,coastGroundHeight(x,z),z]
    const ground=sandAt(-4700,14100)
    const points=[ground,coastFramings.standard150.point,[-2100,10250,-6500]]
    function diameters(setting){
      const {lens,film}=frames(setting)
      return points.map(p=>blurDiameter(p,lens,film,setting))
    }
    const adjusted={...rig,front:{...rig.front,tilt:frontTilt},extension}
    const before=diameters(rig),after=diameters(adjusted)
    const {lens,film}=frames(adjusted)
    function onGlass(point){
      const hit=project(point,lens,film)
      assert.ok(hit)
      const {x,y}=filmToScreen(filmWindow(adjusted,1),hit)
      assert.ok(x>0&&x<1&&y>0&&y<1,'the review subject must be visible on the whole plate')
      return {x,y}
    }
    points.forEach(onGlass)
    assert.ok(after[0]<before[0]*.4&&after.every(d=>d<.08),'keep the nearest sand, door and lantern within 0.08 mm on film')
    await button('前组').click()
    await dial('俯仰',frontTilt)
    await dial('皮腔长度',extension)
    await snapshot('sand-tilt')
    // Follow the actual grass stand and the outer sand lip as the tripod moves.
    const wheel=cartCourse(12400)
    for(const [name,point] of [['marram-lee',sandAt(-5340,12530)],
      ['cart-lip',sandAt(wheel.x-(cartGauge/2+85)/wheel.normalScale,12400)]]){
      const {x,y}=onGlass(point)
      await centerLoupe(x,y)
      await snapshot(name)
    }
    await button('1×').click()
    report.sandFocus={ground,frontTilt,extension,aperture:rig.aperture,before,after}
  }
  for(const id of opening?[]:lenses){
    await seating.selectOption(id);assert.equal(await select('镜头').inputValue(),id)
    await snapshot(id)
    report.views[id]=await page.locator('[data-reading="focus"]').innerText()
    if(foredune&&id!=='long210'){
      // Only move the ground-glass magnifier. The distant focus and the
      // depth of field of the original landscape plate remain in effect.
      const rig=coastRig(id),u=id==='wide90'?.38:.71,v=.78
      const box=await glass.boundingBox(),position={x:box.width*u,y:box.height*v}
      if(phone)await glass.tap({position});else await glass.click({position})
      assert.equal(await glass.getAttribute('data-zoom'),'2')
      await snapshot(id+'-foreground')
      const crop=await glass.evaluate(e=>[Number(e.dataset.centerX),Number(e.dataset.centerY)])
      assert.equal(await page.locator('[data-reading="focus"]').innerText(),report.views[id])
      report.foredune??={}
      report.foredune[id]={station:rig.station,yaw:rig.yaw,pitch:rig.pitch,rise:rig.front.rise,
        aperture:rig.aperture,extension:rig.extension,focus:report.views[id],zoom:2,crop}
      await button('1×').click()
      if(footsteps){
        // Fixed survey marks for returns with both editions, even if the
        // sand erodes. Focus the actual lens before placing the 4x loupe.
        const mark=id==='wide90'?[-6560,140,16887]:[-3920,40,13103]
        const extension=focusedExtension(rig,mark),close={...rig,extension}
        const {lens,film}=frames(close),point=project(mark,lens,film)
        assert.ok(point&&blurDiameter(mark,lens,film,close)<.01)
        const {x,y}=filmToScreen(filmWindow(close,1),point)
        assert.ok(x>0&&x<1&&y>0&&y<1)
        await button('皮腔 / 整机').click()
        await dial('皮腔长度',extension)
        await centerLoupe(x,y)
        await snapshot(id+'-footprints')
        report.footsteps??={}
        report.footsteps[id]={mark,extension,aperture:rig.aperture,zoom:4,
          focus:await page.locator('[data-reading="focus"]').innerText(),
          crop:await glass.evaluate(e=>[Number(e.dataset.centerX),Number(e.dataset.centerY)])}
        await button('1×').click()
        await dial('皮腔长度',rig.extension)
      }
    }
  }
  if(!opening&&!phone)await sheet('three-stations',lenses.map((id,i)=>[id,[90,150,210][i]+' mm · '+coastFramings[id].name]))
  if(!opening)await page.screenshot({path:path.join(dir,'workbench.png')})
  if(phone)assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=390),'mobile workbench should fit the screen')
  if(!overview){
    if(!phone){
      const subjectDistance=Number.parseFloat(report.views.long210)
      await select('镜头').selectOption('wide90')
      const swapped=Number.parseFloat(await page.locator('[data-reading="focus"]').innerText())
      assert.ok(Math.abs(swapped-subjectDistance)<.08,'a lens change must keep the close station and subject conjugate')
      await seating.selectOption('wide90')
      const walked=Number.parseFloat(await page.locator('[data-reading="focus"]').innerText())
      assert.ok(walked>swapped*1.5,'choosing the dune station must change the subject distance')
      await seating.selectOption('long210')
    }
    await button('全开对焦').click()
    assert.equal(await button('全开对焦').getAttribute('aria-pressed'),'true')
    // A separate raycast test verifies that the focus mark is the first
    // physical surface along the lens ray through the siding.
    const preset=coastRig('long210'),surface=coastFramings.long210.point
    const focus=focusedExtension(preset,surface)
    async function measureSurface(mm,name){
      await dial('皮腔长度',mm)
      const rig={...preset,extension:mm,aperture:5.6},f=frames(rig)
      const hit=project(surface,f.lens,f.film)
      assert.ok(hit,'shingle is behind camera')
      const {x:u,y:v}=filmToScreen(filmWindow(rig,1),hit)
      assert.ok(u>.035&&u<.965&&v>.035&&v<.965,'shingle is outside composition: '+JSON.stringify({u,v}))
      const position=await centerLoupe(u,v)
      return {u,v,blurMm:blurDiameter(surface,f.lens,f.film,rig),...await measure(name,position)}
    }
    const focused=await measureSurface(focus,'cedar-focused')
    const wrong=Math.min(extensionLimits(preset.focal)[1],Number((focus+12).toFixed(2)))
    const defocused=await measureSurface(wrong,'cedar-defocused')
    report.detail={surface,extension:focus,defocusedExtension:wrong,focused,defocused}
    console.log(JSON.stringify(report.detail))
    await writeFile(path.join(dir,'measurements.json'),JSON.stringify(report,null,2))
    assert.ok(focused.referenceRms>1,'4× cedar should contain measurable detail')
    assert.ok(focused.detailFraction>defocused.detailFraction+.12,'re-focusing should restore cedar grain')
    assert.ok(focused.pixelError<defocused.pixelError,'the focused shingle should better match its own clear reference')
    if(!phone)await sheet('cedar-focus-pair',[['cedar-focused','木瓦 · 210 mm · 4× 合焦'],['cedar-defocused','同一位置 · 皮腔伸长 12 mm']])
    // Swing the same camera to each detail, then focus on its first surface.
    await button('皮腔 / 整机').click()
    const building=createCoastStation(),beach=coastSand()
    building.updateMatrixWorld(true)
    const boards=[]
    building.traverse(mesh=>{if(mesh.material?.name==='Coast · launch ramp boards')boards.push(mesh)})
    const endHeight=rampLevel(2400)-20
    const endSurvey=new Raycaster(new Vector3(boatRamp.left-150,endHeight,2400),new Vector3(1,0,0))
    const end=endSurvey.intersectObjects(boards,false)[0]
    assert.ok(end&&end.point.x<boatRamp.left+150,'find the exposed end of the cross plank')
    report.detail.surfaces={}
    for(const [id,point] of [
      ['under-eave',[-18,3290,-230]],['sand-bounce',[-18,330,-230]],
      ['window-runoff',[-12,1060,-2155]],['damp-foot',[-12,260,-1480]],
      ['door-paint',[1500,254,60]],['iron-strap',[741,760,78]],['cart-sill',[1367.5,71,166]],
      ['ramp-fastening',[580,rampLevel(2100),2100]],['ramp-board-end',end.point.toArray()],
      ['ramp-toe',[1500,rampLevel(4140),4140]],
      ['ramp-pocket',[1730,rampLevel(4010),4010]],
      ['door-approach',[2028,100,72]]
    ]){
      if(phone&&!['ramp-toe','window-runoff','door-paint'].includes(id))continue
      const pose=tabletopPose({station:preset.station,point})
      await dial('整机俯仰',pose.pitch);await dial('整机偏航',pose.yaw)
      const rig={...preset,pitch:pose.pitch,yaw:pose.yaw}
      const eye=new Vector3(...frames(rig).lens.o)
      const target=id.startsWith('ramp-')?[building,beach]:[building]
      const hit=new Raycaster(eye,new Vector3(...point).sub(eye).normalize()).intersectObjects(target,true)[0]
      assert.ok(hit,'no visible surface on the '+id+' focus ray')
      if(id==='ramp-fastening'||id==='ramp-board-end')assert.equal(hit.object.material.name,'Coast · launch ramp boards')
      const surface=hit.point.toArray(),extension=focusedExtension(rig,surface)
      await dial('皮腔长度',extension)
      report.detail.surfaces[id]={surface,extension,material:hit.object.material.name,pitch:pose.pitch,yaw:pose.yaw}
      if(id==='door-approach'){
        await button('1×').click();await button('全开对焦').click();await dial('工作光圈',22)
      }else await centerLoupe(.5,.5)
      await snapshot(id)
    }
    // Two visible timbers in the same optical view. The transparent pane
    // transmits the rear target; the glazing bars and reveals still occlude it.
    const windowPose=tabletopPose({station:preset.station,point:[10,2110,-1570]})
    if(await button('全开对焦').getAttribute('aria-pressed')!=='true')await button('全开对焦').click()
    await dial('整机俯仰',windowPose.pitch);await dial('整机偏航',windowPose.yaw)
    const windowRig={...preset,pitch:windowPose.pitch,yaw:windowPose.yaw,aperture:5.6}
    const eye=new Vector3(...frames(windowRig).lens.o),opaque=building.children.filter(mesh=>!mesh.material.transparent)
    const windowTargets=[]
    for(const [id,aim,material] of [
      ['window-frame',[-45,2070,-1210],'Coast · window sash'],
      ['window-inner',[177,2210,-1974.3],'Coast · inner timber'],
    ]){
      const ray=new Raycaster(eye,new Vector3(...aim).sub(eye).normalize())
      const front=ray.intersectObjects(opaque,false)[0]
      assert.equal(front?.object.material.name,material,id+' must be visible from the tripod')
      if(id==='window-inner'){
        const glass=ray.intersectObjects(building.children.filter(mesh=>mesh.material.transparent),false)[0]
        assert.ok(glass&&glass.distance<front.distance,'light from the rear timber must pass through the pane')
      }
      const point=front.point.toArray(),extension=focusedExtension(windowRig,point)
      await dial('皮腔长度',extension)
      await centerLoupe(.505,.50)
      await snapshot(id)
      windowTargets.push({id,point,extension})
    }
    for(const [i,target] of windowTargets.entries()){
      const focusRig={...windowRig,extension:target.extension},f=frames(focusRig)
      target.blur=windowTargets.map(p=>blurDiameter(p.point,f.lens,f.film,focusRig))
      assert.ok(target.blur[i]<.002&&target.blur[1-i]>.10,'the two timbers must resolve at distinct bellows settings')
    }
    report.windowFocus={pitch:windowPose.pitch,yaw:windowPose.yaw,targets:windowTargets}
    if(!phone){
      await sheet('three-details',[['cedar-focused','船库门边 · 木瓦'],['under-eave','侧墙 · 檐下'],['sand-bounce','侧墙 · 靠近沙地']])
      await seating.selectOption('long210');await settle()
      await contactProof('210-contact-proof')
    }
  }
  if(joinery){
    const results={}
    for(const [id,near] of [['side-window',218.80],['door-hinge',220.63]]){
      await seating.selectOption(id)
      assert.ok(page.url().includes('shot='+id))
      await page.reload();await settle()
      assert.equal(await select('镜头').inputValue(),'long210')
      assert.equal(await button('全开对焦').getAttribute('aria-pressed'),'true')
      assert.equal(await glass.getAttribute('data-zoom'),'4')
      assert.equal(Number(await page.getByRole('spinbutton',{name:'皮腔长度数值'}).inputValue()),near)
      const x=id==='side-window'?.505:.5
      await centerLoupe(x,.5)
      const label=id==='side-window'?'window-frame':'iron-strap'
      await snapshot(label)
      results[label]={extension:near,x,y:.5,aperture:5.6}
      if(id==='side-window'){
        await dial('皮腔长度',217.58);await snapshot('window-inner')
        results['window-inner']={...results[label],extension:217.58}
      }
    }
    report.joinery=results
  }
  assert.deepEqual(errors,[]);assert.deepEqual(external,[])
  await writeFile(path.join(dir,'measurements.json'),JSON.stringify(report,null,2))
  console.log('PASS',scene,offline?'offline':'hosted',phone?'phone':'desktop',dir)
}finally{await browser.close()}
