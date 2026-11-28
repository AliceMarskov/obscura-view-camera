import assert from 'node:assert/strict'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import path from 'node:path'
import {pathToFileURL} from 'node:url'
import {chromium} from 'playwright-core'
import {lampRig,extensionLimits} from '../src/equipment.ts'
import {createScenePreset} from '../src/scenes.ts'
import {dot,sub,rotate,frames,project,blurDiameter} from '../src/optics.ts'
import {filmToScreen,filmWindow} from '../src/focus-feedback.ts'

// node verification/lamp-workshop.mjs [standalone.html | http://…] [--phone | --overview | --wear | --linen] [--stock] [--output=directory]
const location=process.argv.slice(2).find(a=>!a.startsWith('--'))??'dist/暗箱-大画幅取景台.html'
const url=/^https?:/.test(location)?new URL(location):pathToFileURL(path.resolve(location))
const local=url.protocol==='file:'
const glassStock=process.argv.includes('--stock')
// Retain the everyday glass stock on the photographic plates. The default
// repeatable control isolates the texture of the subject from the glass.
if(!glassStock)url.searchParams.set('grain','0')
url.searchParams.set('upright','1')
if(local){
  // A dedicated workshop build must boot this scene on a fresh double-click.
  const source=await readFile(path.resolve(location),'utf8')
  if(!source.includes('data-start-scene="lamp-workshop"'))url.hash='scene=lamp-workshop'
}else url.searchParams.set('scene','lamp-workshop')
const output=process.argv.find(a=>a.startsWith('--output='))?.slice('--output='.length)
const directory=path.resolve(output??process.env.LAMP_REVIEW_DIR??'.preview/lamp-review')
const phone=process.argv.includes('--phone'),overview=process.argv.includes('--overview')
const wearReview=process.argv.includes('--wear')
const linenReview=process.argv.includes('--linen')
await mkdir(directory,{recursive:true})
const browser=await chromium.launch({channel:'msedge',args:process.env.LFC_NATIVE_GPU==='0'?
  ['--use-angle=swiftshader','--enable-unsafe-swiftshader']:[]})
const context=await browser.newContext({offline:local,serviceWorkers:'block',acceptDownloads:true,
  viewport:phone?{width:390,height:844}:{width:1440,height:900},isMobile:phone,hasTouch:phone,deviceScaleFactor:phone?2:1})
const page=await context.newPage(),errors=[],unexpected=[]
const touch=phone?await context.newCDPSession(page):null
if(local&&touch){
  await touch.send('Network.enable')
  await touch.send('Network.emulateNetworkConditions',{offline:true,latency:0,downloadThroughput:-1,uploadThroughput:-1})
}
page.on('pageerror',error=>errors.push(error.message))
page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,340))})
// A file build must neither fetch online resources nor depend on adjacent files.
if(local)await context.route('**/*',route=>{
  const request=route.request(),asset=new URL(request.url())
  if(['blob:','data:','about:'].includes(asset.protocol)||(request.isNavigationRequest()&&asset.pathname===url.pathname&&asset.protocol==='file:'))return route.continue()
  unexpected.push(request.url());return route.abort()
})
const button=name=>page.getByRole('button',{name,exact:true})
const menu=name=>page.getByRole('combobox',{name,exact:true})
const canvas=page.locator('.exposure canvas'),holder=page.locator('.exposure')
async function ready(){
  await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))))
  await page.waitForFunction(()=>!document.querySelector('.loading-scene')&&document.querySelector('.exposure canvas')?.dataset.converged==='true',null,{timeout:240000})
}
async function saveFrame(file){
  const encoded=await canvas.evaluate(c=>c.toDataURL('image/png').split(',')[1])
  await writeFile(path.join(directory,file+'.png'),Buffer.from(encoded,'base64'))
}
async function setExtension(mm){
  await button('选择皮腔长度').click()
  const field=page.getByRole('spinbutton',{name:'皮腔长度数值',exact:true})
  await field.fill(String(mm));await field.press('Enter')
  assert.ok(Math.abs(Number(await field.inputValue())-mm)<.006)
}
// Solve the exact thin-lens focus plane for the bellows travel, including an
// oblique film, body rotations and the rail's advance projected onto its normal.
function focusExtension(rig,point){
  const {lens,film}=frames(rig),r=sub(point,lens.o)
  const gap=rig.focal*dot(film.n,r)/(rig.focal+dot(lens.n,r))
  const advance=(gap-dot(film.n,sub(film.o,lens.o)))/dot(film.n,rotate([0,0,1],rig.pitch,rig.yaw))
  const mm=Number((rig.extension+advance).toFixed(2)),[lo,hi]=extensionLimits(rig.focal)
  assert.ok(mm>=lo&&mm<=hi,'the physical fixture must be reachable with the focusing rack')
  return mm
}
async function dragGlass(x,y,dx,dy){
  if(touch){
    await touch.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]})
    for(let i=1;i<=4;i++)await touch.send('Input.dispatchTouchEvent',{
      type:'touchMove',touchPoints:[{x:x+dx*i/4,y:y+dy*i/4}]
    })
    await touch.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
  }else{
    await page.mouse.move(x,y);await page.mouse.down()
    await page.mouse.move(x+dx,y+dy,{steps:4});await page.mouse.up()
  }
}
async function aim(rig,point){
  const {lens,film}=frames(rig),sample=project(point,lens,film)
  assert.ok(sample,'target must lie in front of the lens')
  const whole=filmToScreen(filmWindow(rig,1),sample)
  assert.ok(whole.x>0&&whole.x<1&&whole.y>0&&whole.y<1,'target is outside this composition: '+JSON.stringify(whole))
  await button('4×').click()
  const desired=filmWindow(rig,4,sample),rect=await holder.boundingBox()
  const current=async()=>filmWindow(rig,4,await holder.evaluate(e=>({x:Number(e.dataset.centerX),y:Number(e.dataset.centerY)})))
  for(let i=0;i<8;i++){
    const frame=await current()
    const dx=(desired.x-frame.x)/frame.width*rect.width,dy=(frame.y-desired.y)/frame.height*rect.height
    if(Math.abs(dx)<2&&Math.abs(dy)<2)break
    const scale=Math.min(1,.56*rect.width/Math.max(1,Math.abs(dx)),.56*rect.height/Math.max(1,Math.abs(dy)))
    const midX=rect.x+rect.width*.5,midY=rect.y+rect.height*.5
    await dragGlass(midX-dx*scale/2,midY-dy*scale/2,dx*scale,dy*scale)
  }
  const landed=await current()
  assert.ok(Math.abs(landed.x-desired.x)/landed.width<.012&&Math.abs(landed.y-desired.y)/landed.height<.012,
    'dragging the loupe should reach the intended film position')
  const position=filmToScreen(landed,sample)
  assert.ok(position.x>.065&&position.x<.935&&position.y>.065&&position.y<.935,'target must lie inside the measurable loupe area')
  return position
}
async function patchAt(position,filmWidth,widthMm){
  return canvas.evaluate((c,{position,filmWidth,widthMm})=>{
    const radius=Math.max(4,Math.round(c.width*(widthMm/filmWidth)/2)),size=2*radius
    const tile=document.createElement('canvas');tile.width=tile.height=size
    const ctx=tile.getContext('2d',{willReadFrequently:true})
    ctx.drawImage(c,Math.round(position.x*c.width)-radius,Math.round(position.y*c.height)-radius,size,size,0,0,size,size)
    const data=ctx.getImageData(0,0,size,size).data
    const luma=Array.from({length:size*size},(_,i)=>Math.round(.2126*data[i*4]+.7152*data[i*4+1]+.0722*data[i*4+2]))
    const means=[0,0,0]
    for(let i=0;i<data.length;i+=4)for(let k=0;k<3;k++)means[k]+=data[i+k]/(size*size)
    return {size,luma,means:means.map(v=>Number(v.toFixed(1)))}
  },{position,filmWidth,widthMm})
}
function statistics(physical,reference){
  assert.equal(physical.size,reference.size)
  const n=physical.size,a=physical.luma,b=reference.luma,ordered=[...b].sort((x,y)=>x-y)
  let error=0,edgePower=0,refPower=0
  for(let i=0;i<a.length;i++)error+=Math.abs(a[i]-b[i])
  // Root-mean-square two-pixel contrast in two axes; compare each exposure
  // with its own centre-pupil projection to avoid errors from focus breathing.
  for(let row=0;row<n-2;row++)for(let col=0;col<n-2;col++){
    const i=row*n+col
    edgePower+=(a[i]-a[i+2])**2+(a[i]-a[i+2*n])**2
    refPower+=(b[i]-b[i+2])**2+(b[i]-b[i+2*n])**2
  }
  const norm=2*(n-2)**2,tones=[.05,.5,.95].map(p=>ordered[Math.floor(p*ordered.length)])
  return {error:error/a.length,edgeRms:Math.sqrt(edgePower/norm),referenceRms:Math.sqrt(refPower/norm),
    ratio:Math.sqrt(edgePower/Math.max(1,refPower)),referenceRange:tones[2]-tones[0],referenceTones:tones,rgbMeans:physical.means}
}
async function pair(rig,point,filename){
  await setExtension(rig.extension)
  const position=await aim(rig,point)
  await ready();await saveFrame(filename)
  // The ceramic fracture is only a few mm across. A 1.3 mm square on film
  // covers about 2.5 mm on the subject; the larger region also sees the
  // inside of the socket behind it. Keep both, without conflating depths.
  const filmWidth=filmWindow(rig,4).width
  const regions=()=>Promise.all([patchAt(position,filmWidth,1.3),patchAt(position,filmWidth,3.2)])
  const [detail,surround]=await regions()
  await button('清晰度参照').click();await ready()
  if(filename==='brass-focused')await saveFrame('brass-reference')
  else await saveFrame(filename+'-reference')
  const [reference,surroundReference]=await regions()
  await button('清晰度参照').click()
  return {...statistics(detail,reference),surround:statistics(surround,surroundReference)}
}
async function contactSheet(frames,filename){
  const inputs=await Promise.all(frames.map(async ([file,label])=>[label,(await readFile(path.join(directory,file+'.png'))).toString('base64')]))
  const output=await page.evaluate(async frames=>{
    const width=500,height=400,margin=13
    const sheet=document.createElement('canvas');sheet.width=frames.length*(width+margin)+margin;sheet.height=height+49
    const ctx=sheet.getContext('2d');ctx.fillStyle='#23211e';ctx.fillRect(0,0,sheet.width,sheet.height)
    ctx.fillStyle='#efe8d9';ctx.font='16px "Microsoft YaHei",sans-serif'
    for(let i=0;i<frames.length;i++){
      const [title,base64]=frames[i],img=new Image();img.src='data:image/png;base64,'+base64;await img.decode()
      const x=margin+i*(width+margin)
      ctx.drawImage(img,x,margin,width,height);ctx.fillText(title,x,margin+height+24)
    }
    return sheet.toDataURL('image/jpeg',.94).split(',')[1]
  },inputs)
  await writeFile(path.join(directory,filename+'.jpg'),Buffer.from(output,'base64'))
}
try{
  await page.goto(url.href)
  assert.equal(await menu('场景').inputValue(),'lamp-workshop')
  assert.equal(await menu('镜头').inputValue(),'long210')
  if(local)assert.equal(await page.evaluate(()=>navigator.onLine),false)
  const selections=[['wide90','90 mm'],['standard150','150 mm'],['long210','210 mm']]
  for(const [id] of phone?[selections[2]]:selections){
    await menu('套用取景').selectOption(id)
    assert.equal(await menu('镜头').inputValue(),id)
    await ready();await saveFrame(phone?'phone-210':'view-'+id)
  }
  if(!phone)await contactSheet(selections.map(([id,label])=>['view-'+id,label]),'three-lenses')
  await page.screenshot({path:path.join(directory,phone?'phone.png':'desktop.png')})
  if(phone)assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),390)
  if(wearReview||linenReview){
    // Fixed world-space marks from the approved set. If the edge is worn
    // down later the second photograph must still use the same bellows.
    const marks=linenReview?[
      ['linen',[127,-177.55,-567]],
      ['socket-foot',[146,-177.55,-613.8]]
    ]:[
      ['brass',[89.81585,-123.81332,-606.24787]],
      ['porcelain',[147.92895,-123.68315,-631.27636]],
      ['linen',[127,-177.55,-567]]
    ]
    const preset=lampRig('long210'),framesTaken=[]
    for(const aperture of linenReview?[32]:[5.6,32]){
      const open=button('全开对焦')
      if((await open.getAttribute('aria-pressed')==='true')!==(aperture===5.6))await open.click()
      assert.equal(await open.getAttribute('aria-pressed'),String(aperture===5.6))
      if(aperture===32){
        // At grazing angles f/5.6 shows a very thin strip of material.
        // Stopping down gives an independent reading with more of it sharp.
        await button('皮腔 / 整机').click();await button('选择工作光圈').click()
        const field=page.getByRole('spinbutton',{name:'工作光圈数值',exact:true})
        await field.fill('32');await field.press('Enter')
        assert.equal(Number(await field.inputValue()),32)
      }
      for(const [mark,point] of marks){
        const name=aperture===32?mark+'-f32':mark
        const extension=focusExtension(preset,point),rig={...preset,extension,aperture}
        await button('1×').click();await setExtension(extension)
        if(linenReview&&mark==='socket-foot'){await ready();await saveFrame('socket-foot-full-f32')}
        const at=await aim(rig,point);await ready();await saveFrame('wear-'+name)
        const center=await holder.evaluate(e=>[Number(e.dataset.centerX),Number(e.dataset.centerY)])
        framesTaken.push({name,point,extension,center,at,pitch:rig.pitch,yaw:rig.yaw,focal:rig.focal,aperture})
      }
    }
    await writeFile(path.join(directory,'wear-frames.json'),JSON.stringify(framesTaken,null,2))
  }else if(!overview){
    const {targets}=createScenePreset('lamp-workshop'),preset=lampRig('long210'),metrics=[]
    await button('全开对焦').click()
    assert.equal(await button('全开对焦').getAttribute('aria-pressed'),'true')
    const surfaces=[['sphere','brass','黄铜滚花'],['cylinder','porcelain','瓷口'],['arch','cord','散线']]
    for(const [key,name] of phone?surfaces.slice(0,1):surfaces){
      const point=targets[key],extension=focusExtension(preset,point)
      const rig={...preset,aperture:5.6,extension}
      const {lens,film}=frames(rig)
      assert.ok(blurDiameter(point,lens,film,rig)<.003)
      const prefix=(phone?'phone-':'')+name
      await button('1×').click();await setExtension(extension)
      await ready();await saveFrame(prefix+'-whole')
      const sharp=await pair(rig,point,prefix+'-focused')
      // In the working print compare the neighbouring real subjects, including
      // the much smaller rack movement between the ceramic lip and the fibres.
      const other=key==='cylinder'?'arch':'cylinder'
      const compareAt=glassStock?focusExtension(preset,targets[other]):Number((extension-11).toFixed(2))
      const wrong={...rig,extension:compareAt}
      const blurred=await pair(wrong,point,prefix+'-defocused')
      metrics.push({name,extension,comparisonExtension:compareAt,sharp,blurred})
      console.log(JSON.stringify(metrics.at(-1)))
    }
    if(!phone){
      await contactSheet(surfaces.map(([,id,title])=>[id+'-focused',title+' · 210 mm · 4×']), 'three-details')
      const alternate=glassStock?'滚花 · 焦点移到瓷口':'滚花 · 皮腔缩短 11 mm'
      await contactSheet([['brass-focused','滚花 · 合焦'],['brass-defocused',alternate],['brass-reference','滚花 · 清晰度参照']],'brass-focus-comparison')
      await menu('套用取景').selectOption('wide90');await menu('套用取景').selectOption('long210')
      await button('1×').click();await ready()
      await button('拍摄接触印样').click()
      await page.getByLabel('带曝光铭文的全幅正像印样').waitFor({state:'visible',timeout:240000})
      const [download]=await Promise.all([page.waitForEvent('download'),button('保存 PNG').click()])
      assert.equal(download.suggestedFilename(),'Obscura-4x5-Proof.png')
      const file=path.join(directory,'210-contact-proof.png');await download.saveAs(file)
      const png=await readFile(file)
      assert.deepEqual([...png.subarray(0,8)],[137,80,78,71,13,10,26,10])
      assert.ok(png.readUInt32BE(16)>=1200)
      const preview=await page.getByLabel('带曝光铭文的全幅正像印样').evaluate(c=>c.toDataURL().split(',')[1])
      assert.equal(png.toString('base64'),preview,'download must match the proof actually viewed')
    }
    await writeFile(path.join(directory,phone?'phone-measurements.json':'measurements.json'),JSON.stringify(metrics,null,2))
    for(const {name,sharp,blurred} of metrics){
      assert.ok(sharp.referenceRange>=12&&sharp.referenceRms>=1,name+' should retain measurable detail at 4×')
      assert.ok(sharp.error+.6<blurred.error,name+' focused photograph must better match the sharp reference')
      assert.ok(sharp.ratio>blurred.ratio+.08,name+' fine spatial contrast must return when in focus')
    }
  }
  assert.deepEqual(unexpected,[]);assert.deepEqual(errors,[])
  console.log('PASS lamp workshop',local?'offline':'hosted',phone?'phone':'desktop',directory)
}finally{await browser.close()}
