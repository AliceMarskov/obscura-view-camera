// Run with a self-contained workbench HTML and an output directory.
// A 210 mm lens on the doorway tripod, away from the three baked reference views.
import assert from 'node:assert/strict'
import {mkdir,writeFile,readFile} from 'node:fs/promises'
import path from 'node:path'
import {pathToFileURL} from 'node:url'
import {chromium} from 'playwright-core'

const [input,output]=process.argv.slice(2)
assert(input&&output)
await mkdir(output,{recursive:true})
const url=pathToFileURL(path.resolve(input))
url.searchParams.set('scene','weighbridge')
url.searchParams.set('upright','1')
const browser=await chromium.launch({channel:'msedge'})
try{
  const context=await browser.newContext({viewport:{width:2320,height:1309},deviceScaleFactor:1,offline:true})
  const page=await context.newPage()
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  page.on('request',request=>{if(/^https?:/.test(request.url()))errors.push(request.url())})
  await page.goto(url.href)
  const menu=name=>page.getByRole('combobox',{name,exact:true})
  const button=name=>page.getByRole('button',{name,exact:true})
  const glass=page.locator('.exposure')
  const film=glass.locator('canvas').first()
  async function setDial(name,value){
    await button('选择'+name).click()
    const field=page.getByRole('spinbutton',{name:name+'数值'})
    await field.fill(String(value))
    await field.press('Enter')
    assert.equal(Number(await field.inputValue()),value)
  }
  const readings={}
  async function save(name){
    await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))))
    await page.waitForFunction(()=>!document.querySelector('.loading-scene')&&document.querySelector('.exposure canvas')?.dataset.converged==='true',null,{timeout:180000})
    const pic=await film.evaluate(c=>({url:c.toDataURL(),width:c.width,height:c.height,samples:c.dataset.samples}))
    await writeFile(path.join(output,name+'.png'),Buffer.from(pic.url.split(',')[1],'base64'))
    readings[name]={width:pic.width,height:pic.height,samples:pic.samples,focus:await page.locator('[data-reading="focus"]').innerText()}
  }
  await menu('套用取景').selectOption('doorway210')
  await button('皮腔 / 整机').click()
  await setDial('整机俯仰',-6.9)
  await setDial('整机偏航',38)
  await setDial('皮腔长度',222.62)
  await save('field')
  await page.screenshot({path:path.join(output,'workbench.jpg')})
  for(const [name,u,v] of [['rail',.475,.618],['wall',.725,.675]]){
    const box=await glass.boundingBox()
    await glass.click({position:{x:box.width*u,y:box.height*v}})
    await button('4×').click()
    await save(name)
    await button('清晰度参照').click()
    await save(name+'-pinhole')
    await button('1×').click()
  }
  const box=await glass.boundingBox()
  await glass.click({position:{x:box.width*.475,y:box.height*.618}})
  await button('4×').click()
  await setDial('皮腔长度',234.62)
  await save('rail-defocused')
  await setDial('皮腔长度',222.62)
  await save('rail-restored')
  assert((await readFile(path.join(output,'rail-restored.png'))).equals(await readFile(path.join(output,'rail.png'))))
  if(process.argv.includes('--saved-view')){
    await menu('套用取景').selectOption('doorway210')
    await save('saved-view')
    assert((await readFile(path.join(output,'saved-view.png'))).equals(await readFile(path.join(output,'field.png'))))
  }
  assert.deepEqual(errors,[])
  await writeFile(path.join(output,'capture.json'),JSON.stringify(readings,null,2))
}finally{await browser.close()}
