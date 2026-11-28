// Bake the real, prefiltered workshop reflection at its working position.
// Run from the project root with Microsoft Edge installed.
import {build} from 'esbuild'
import {chromium} from 'playwright-core'
import {deflateSync} from 'node:zlib'
import {readFile,writeFile} from 'node:fs/promises'
import path from 'node:path'
import {DataUtils} from 'three'

const gallery=process.argv.includes('--gallery')
const instrument=`
  import {Bench} from './src/bench'
  import {onSceneryReady} from './src/scenes/photographic'
  const ready=new Promise(resolve=>onSceneryReady(resolve))
  const bench=new Bench(document.querySelector('#stage'),document.querySelector('#film'),document.querySelector('aside'),
    {axis:()=> 'tilt',select:()=>{},move:()=>{},focus:()=>{}},'${gallery?'skylight-gallery':'lamp-workshop'}',true)
  window.readProbe=async()=>{
    await ready
    const target=bench.subjectRadiance[0],width=target.width,height=target.height
    const pixels=new Uint16Array(width*height*4)
    bench.film.renderer.readRenderTargetPixels(target,0,0,width,height,pixels)
    const bytes=new Uint8Array(pixels.buffer),parts=[]
    for(let i=0;i<bytes.length;i+=32768)parts.push(String.fromCharCode(...bytes.subarray(i,i+32768)))
    bench.dispose()
    return {width,height,data:btoa(parts.join(''))}
  }
`
const {outputFiles}=await build({stdin:{contents:instrument,resolveDir:process.cwd()},bundle:true,write:false,format:'iife'})
const browser=await chromium.launch({channel:'msedge'})
try{
  const page=await browser.newPage(),errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.route('http://lamp.test/**',async route=>{
    const {pathname}=new URL(route.request().url())
    if(pathname.startsWith('/scenery/'))return route.fulfill({body:await readFile(path.join('public/scenery',path.basename(pathname)))})
    return route.fulfill({contentType:'text/html',body:'<!DOCTYPE html><style>canvas{display:none}</style><canvas id="stage"></canvas><canvas id="film"></canvas><aside></aside>'})
  })
  await page.goto('http://lamp.test/')
  await page.addScriptTag({content:outputFiles[0].text})
  const {width,height,data}=await page.evaluate(()=>window.readProbe())
  if(errors.length)throw Error(errors.join('\n'))
  const src=Buffer.from(data,'base64'),size=width*height,channels=gallery?3:6,planes=Buffer.alloc(size*channels)
  let nonzero=0
  // Six byte planes keep small exponents together. Horizontal prediction is
  // reversible modulo 256 and keeps the complete binary16 mantissa.
  for(let channel=0;channel<channels;channel++){
    let last=0
    for(let i=0;i<size;i++){
      const byte=gallery?Math.min(255,Math.round(255*Math.log2(1+48*DataUtils.fromHalfFloat(src.readUInt16LE(8*i+2*channel)))/Math.log2(385))):src[8*i+channel]
      if(!channel&&byte)nonzero++
      planes[channel*size+i]=byte-(i%width?last:0);last=byte
    }
  }
  if(nonzero<1000)throw Error('The reflection target is empty')
  const header=Buffer.alloc(8);header.write(gallery?'GPW1':'LPM1');header.writeUInt16LE(width,4);header.writeUInt16LE(height,6)
  let packed
  if(gallery){
    // Encode the smooth radiance field in log light before WebP filtering.
    // Sharp reflections of the bench and door come from the planar pass.
    const rgb=Buffer.alloc(size*3)
    for(let c=0;c<3;c++){
      let sum=0
      for(let i=0;i<size;i++){
        sum=((i%width?sum:0)+planes[c*size+i])&255;rgb[i*3+c]=sum
      }
    }
    const encoded=await page.evaluate(({data,w,h})=>{
      const bytes=atob(data),can=document.createElement('canvas');can.width=w;can.height=h
      const context=can.getContext('2d'),im=context.createImageData(w,h)
      for(let i=0;i<w*h;i++){
        for(let c=0;c<3;c++)im.data[4*i+c]=bytes.charCodeAt(i*3+c)
        im.data[4*i+3]=255
      }
      context.putImageData(im,0,0);return can.toDataURL('image/webp',.97).split(',')[1]
    },{data:rgb.toString('base64'),w:width,h:height})
    packed=Buffer.from(encoded,'base64')
  }else packed=deflateSync(planes,{level:9})
  const payload=Buffer.concat([header,packed])
  const out=process.argv.slice(2).find(arg=>!arg.startsWith('--'))??'public/scenery/'+(gallery?'gallery-daylight':'lamp-room-light')+'.bin'
  await writeFile(out,payload)
  console.log(width+' × '+height+', '+payload.length+' bytes: '+out)
}finally{await browser.close()}
