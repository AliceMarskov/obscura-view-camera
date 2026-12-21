// Export actual full-frame PNGs through the public Shift Lab controls.
// node verification/shift-samples.mjs FILE OUTPUT
import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {pathToFileURL} from 'node:url'
import path from 'node:path'

const [file='dist/暗箱-中画幅移轴对照台.html',out='.preview/shift-samples']=process.argv.slice(2)
const series=[
  ['coast-m55','coast-station','低机位看塔尖','m55',10,8],
  ['coast-s55','coast-station','低机位看塔尖','s55',12.6,8],
  ['room-55','weighbridge','门边看窗与秤','m55',-3.5,8],
  ['room-30','weighbridge','门边看窗与秤','gf30',-3.5,8],
  ['lamp-open','lamp-workshop','灯罩与灯座','m80',0,1.9],
  ['lamp-f11','lamp-workshop','灯罩与灯座','m80',0,11]
]
await mkdir(out,{recursive:true})
const browser=await chromium.launch({channel:process.env.OBSCURA_BROWSER??'msedge'})
try{
  for(const [id,scene,station,lens,shift,aperture] of series){
    const url=pathToFileURL(path.resolve(file))
    url.hash=new URLSearchParams({scene,station,lens,shift,aperture}).toString()
    const context=await browser.newContext({offline:true,viewport:{width:1540,height:960}})
    try{
      const page=await context.newPage(),errors=[]
      page.on('pageerror',e=>errors.push(e.message))
      page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())})
      page.setDefaultTimeout(120000)
      await page.goto(url.href,{waitUntil:'domcontentloaded'})
      await page.waitForFunction(()=>!document.querySelector('.loader')&&document.querySelector('.live canvas')?.dataset.converged==='true')
      assert.equal(await page.getByLabel('拍摄机位',{exact:true}).inputValue(),station)
      const [download]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'保存整幅 PNG'}).click()])
      const png=await readFile(await download.path())
      assert.ok(download.suggestedFilename().endsWith('-'+lens+'-vertical-'+shift+'mm-f'+aperture+'.png'))
      assert.deepEqual([png.readUInt32BE(16),png.readUInt32BE(20)],[1440,1082])
      await writeFile(path.join(out,id+'.png'),png)
      if(id==='coast-m55'){
        await page.getByRole('button',{name:'留作 A'}).click()
        await page.locator('.systems button').filter({hasText:'技术相机'}).click()
        await page.getByRole('button',{name:'取中间值'}).click()
        await page.waitForFunction(()=>document.querySelector('.live canvas')?.dataset.converged==='true'&&document.querySelector('.live label')?.textContent.includes('12.6'))
        await page.waitForTimeout(1600)
        await page.screenshot({path:path.join(out,'comparison.png')})
      }
      assert.deepEqual(errors,[])
      console.log(id,download.suggestedFilename())
    }finally{await context.close()}
  }
}finally{await browser.close()}
