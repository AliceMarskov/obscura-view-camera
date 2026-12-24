// Project the original environment onto the upper hemisphere. For a
// horizontal Lambertian receiver this integral is exact up to sampling.
// X and Z are the two first derivatives as the surface starts to tilt.
import {readFile,writeFile} from 'node:fs/promises'
import path from 'node:path'
import {readSceneryField} from '../../src/scenery-field.ts'
const width=2048,height=1024
const source=await readFile('public/scenery/coast-sky.bin')
const [image]=readSceneryField(source.buffer.slice(source.byteOffset,source.byteOffset+source.byteLength),width,height,4,8,1)
const card={up:[0,0,0],dx:[0,0,0],dz:[0,0,0]}
const step=Math.PI/height
for(let j=0;j<height/2;j++){
  const elevation=(height/2-j-.5)*step
  const omega=Math.cos(elevation)*step*step/Math.PI
  for(let i=0;i<width;i++){
    const azimuth=(i+.5-width/2)*step,p=(j*width+i)*4
    const power=2**(image[p+3]-128)/255*omega
    const x=Math.cos(elevation)*Math.cos(azimuth),z=Math.cos(elevation)*Math.sin(azimuth)
    for(let c=0;c<3;c++){
      const light=power*image[p+c]
      card.up[c]+=light*Math.sin(elevation)
      card.dx[c]+=light*x
      card.dz[c]+=light*z
    }
  }
}
const folder=path.resolve(process.argv[2])
const report=JSON.parse(await readFile(path.join(folder,'transport.json'),'utf8'))
const values={front:report.front.reference,west:report.west.reference,down:report['west-soffit'].reference,...card}
await writeFile(process.argv[3],JSON.stringify(values,null,2)+'\n')
