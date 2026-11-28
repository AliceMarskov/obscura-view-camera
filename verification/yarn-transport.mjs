// Compare the shipping field with the original WebP using the browser's own
// image decoder, including every texel of the final material bound by Three.
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import path from 'node:path'
import {build} from 'esbuild'
import {chromium} from 'playwright-core'

const bundle=await build({stdin:{contents:`
  import {readYarnTransport,restoreYarnField} from './src/scenes/lamp-yarn.ts'
  const bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer
  function compare(a,b) {
    if(a.length!==b.length)throw Error('Mismatched buffer size')
    for(let i=0;i<a.length;i++)if(a[i]!==b[i])throw Error('Mismatch at byte '+i)
    return a.length
  }
  window.compareYarn=async([source,packed])=>{
    const img=await createImageBitmap(new Blob([bytes(source)],{type:'image/webp'}))
    const canvas=document.createElement('canvas')
    canvas.width=img.width;canvas.height=img.height
    const ctx=canvas.getContext('2d')
    ctx.drawImage(img,0,0);img.close()
    const original=ctx.getImageData(0,0,canvas.width,canvas.height).data
    const {rgba,width}=await readYarnTransport(bytes(packed))
    return {transport:compare(original,rgba),material:compare(restoreYarnField(original,canvas.width),restoreYarnField(rgba,width))}
  }`,resolveDir:path.resolve('.')},bundle:true,write:false,format:'iife'})
const files=await Promise.all(['lamp-linen-field.webp','lamp-linen-yarn.bin'].map(async name=>
  (await readFile(path.join('public/scenery',name))).toString('base64')))
const browser=await chromium.launch({channel:'msedge'})
try{
  const page=await browser.newPage({offline:true})
  await page.addScriptTag({content:bundle.outputFiles[0].text})
  const result=await page.evaluate(input=>window.compareYarn(input),files)
  assert.ok(result.transport>0&&result.material>0)
  console.log('All yarn bytes match in Edge '+browser.version(),result)
}finally{await browser.close()}
