// Authoring only. Run in the project root with sharp 0.34.5 available here
// (or pass the directory containing a private installation as argument 1).
// The full-resolution originals and the two offline applications never use
// derived textures. Keep pixel-aligned atlas tiles and independent channels.
import {createRequire} from 'node:module'
import path from 'node:path'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'

const sharp=createRequire(process.argv[2]?path.resolve(process.argv[2],'package.json'):import.meta.url)('sharp')
const input=path.resolve('public/scenery'),target=path.resolve('public/overview')
const jobs=[
  ['cedar-light',4,'visibility'],['yard-light',4,'linear'],
  ['wall-patina',8,'linear'],['timber-detail',8,'linear'],['grains',8,'linear'],
  ['loft-light',4,'srgb'],['upper-windows',8,'srgb'],['west-window',8,'srgb']
]
const hash=b=>createHash('sha256').update(b).digest('hex')
const linear=Float64Array.from({length:256},(_,i)=>i/255<=.04045?i/3294.6:((i/255+.055)/1.055)**2.4)
const srgb=x=>Math.round(255*(x<=.0031308?12.92*x:1.055*x**(1/2.4)-.055))
await mkdir(target,{recursive:true})
const entries=[]
for(const [name,factor,space] of jobs){
  const file='coast-'+name+'.webp'
  const source=await readFile(path.join(input,file))
  const {data,info}=await sharp(source).raw().toBuffer({resolveWithObject:true})
  const {width:w,height:h,channels:n}=info,width=w/factor,height=h/factor
  if(!Number.isInteger(width)||!Number.isInteger(height))throw new Error(file+' does not divide into whole tiles')
  const pixels=Buffer.alloc(width*height*n)
  const isColor=space==='srgb'
  // A bulk image resize would premultiply the independent relief and
  // coverage channels by alpha. A zero in the cedar chart is an invalid
  // point, not a shingle in deep shade.
  for(let y=0;y<h;y+=factor)for(let x=0;x<w;x+=factor){
    const sums=[0,0,0,0]
    let hits=0
    for(let j=y;j<y+factor;j++)for(let i=x;i<x+factor;i++){
      const offset=n*(i+j*w)
      if(space==='visibility'&&!data[offset+3])continue
      for(let c=0;c<n;c++)sums[c]+=isColor?linear[data[offset+c]]:data[offset+c]
      hits++
    }
    if(!hits)continue
    const at=n*(x/factor+y/factor*width)
    for(let c=0;c<n;c++)pixels[at+c]=isColor?srgb(sums[c]/hits):Math.round(sums[c]/hits)
  }
  const encoded=await sharp(pixels,{raw:{width,height,channels:n}}).webp({lossless:true,effort:6}).toBuffer()
  const asset=name+'-'+hash(encoded).slice(0,12)+'.webp'
  await writeFile(path.join(target,asset),encoded)
  entries.push({file,asset,width:w,height:h,scale:factor,bytes:encoded.length,sourceHash:hash(source),hash:hash(encoded)})
  console.log(file,w,h,source.length,'→',encoded.length)
}
await writeFile(path.join(target,'index.json'),JSON.stringify(entries,null,2)+'\n')
