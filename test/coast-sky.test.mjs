import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {FloatType} from 'three'
import {HDRLoader} from 'three/examples/jsm/loaders/HDRLoader.js'
import {rigForFraming} from '../src/equipment.ts'
import {frames,objectRay,unit} from '../src/optics.ts'
import cards from '../src/scenes/coast-cards.json' with {type:'json'}

const bytes=await readFile(new URL('../public/scenery/coast-sky.hdr',import.meta.url))
const sky=new HDRLoader().setDataType(FloatType).parse(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength))
function radiance(azimuth,elevation){
  const x=Math.floor((azimuth/(2*Math.PI)+.5)*sky.width)%sky.width
  // The HDR scanlines start at the north pole. HDRLoader flips them on upload.
  const y=Math.min(sky.height-1,Math.floor((.5-elevation/Math.PI)*sky.height))
  const offset=(y*sky.width+x)*4
  return sky.data.subarray(offset,offset+3)
}

test('open beach and both slopes match independent integration of the original HDR sky',()=>{
  for(const [nx,nz] of [[0,0],[.08,.04],[-.08,-.04],[.03,-.06],[-.03,.06]]){
    const y=Math.sqrt(1-nx*nx-nz*nz),sum=[0,0,0]
    // The production card uses every half-sphere texel of the packed RGBE.
    // Check actual tilted cosines here at a different quadrature density.
    const side=128,step=Math.PI/(2*side)
    for(let j=0;j<side;j++){
      const e=(j+.5)*step,h=Math.cos(e)
      for(let i=0;i<4*side;i++){
        const a=(i+.5)*step-Math.PI
        const cosine=Math.max(0,h*(nx*Math.cos(a)+nz*Math.sin(a))+y*Math.sin(e))
        const rgb=radiance(a,e)
        for(let c=0;c<3;c++)sum[c]+=rgb[c]*h*cosine*step*step/Math.PI
      }
    }
    for(let c=0;c<3;c++){
      const predicted=cards.up[c]+nx*cards.dx[c]+nz*cards.dz[c]
      assert.ok(Math.abs(predicted-sum[c])/sum[c]<((nx||nz) ? .022 : .008),
        'indirect daylight on normal '+[nx,y,nz]+' channel '+c+' '+predicted+' vs '+sum[c])
    }
  }
})

test('low offshore and sunward sky differ in hue on the actual 150 mm rays',()=>{
  const rig=rigForFraming('coast-station','launch-road'),{lens,film}=frames(rig)
  function warmth(x,y){
    const ray=objectRay(lens,film,rig.focal,(.5-x)*rig.width,(y-.5)*rig.height,0,0)
    const [dx,dy,dz]=unit(ray.direction)
    const [red,,blue]=radiance(Math.atan2(dz,dx),Math.asin(dy))
    return red/blue
  }
  const across=[.07,.30,.50,.70,.93].map(x=>warmth(x,.43))
  assert.ok(across[0]<.85 && across.at(-1)>1.1,'the low sky goes from cool to warm within the photographed gate')
  assert.ok(across.slice(1).every((value,i)=>value>across[i]),'the azimuthal transition crosses the middle of the frame')
  for(const x of [.07,.50,.93])assert.ok(warmth(x,.1)<warmth(x,.43),'the sky gets bluer above the haze')
})

test('sky radiance joins across the panorama seam and the marine horizon',()=>{
  const texel=Math.PI/sky.height
  function close(a,b,tolerance){
    for(let c=0;c<3;c++)assert.ok(Math.abs(a[c]-b[c])<tolerance*Math.max(.1,a[c],b[c]))
  }
  for(const elevation of [0,.04,.2,1.45])
    close(radiance(-Math.PI+.0001,elevation),radiance(Math.PI-.0001,elevation),.04)
  for(const azimuth of [-2.7,-1.4,-.6,.7,2.2])
    close(radiance(azimuth,-texel/2),radiance(azimuth,texel/2),.09)
})
