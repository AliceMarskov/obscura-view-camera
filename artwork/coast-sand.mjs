// Losslessly cook the dense sand in front of the doors. Distant, inexpensive tiles keep
// their authoring recipe. Run with --check to compare the cooked asset against the source.
import assert from 'node:assert/strict'
import {readFile,writeFile} from 'node:fs/promises'
import {gzipSync} from 'node:zlib'
import {Color,Vector3} from 'three'
import {duneHeight,duneNormal,sandSkyAccess,sandTint,yardElevation} from '../src/scenes/coast-land.ts'
import {cookedTileMinimum,sandLayout} from '../src/scenes/coast-sand-grid.ts'
import {floatBits,SandGridPrediction,sandShapeHash} from '../src/scenes/coast-sand-bake.ts'

const file=process.argv.find(arg=>arg.startsWith('--output='))?.slice('--output='.length)??new URL('../public/scenery/coast-terrain.bin',import.meta.url)
const layouts=sandLayout()
const selected=layouts.map((t,i)=>({t,i})).filter(({t})=>t.count>=cookedTileMinimum)
const header=Buffer.alloc(8)
header.write('SND3');header.writeUInt32LE(selected.length,4)
const buffers=[header],n=new Vector3(),a=new Color(),b=new Color(),f=Math.fround
let vertexCount=0,exceptions=0
function code(actual,predicted){
  const diff=(floatBits(actual)-floatBits(predicted))|0
  return ((diff<<1)^(diff>>31))>>>0
}
function append(stream,value){
  while(value>=128){stream.push(128+(value&127));value>>>=7}
  stream.push(value)
}
for(const {t,i} of selected){
  const streams=[[],[],[],[]]
  const grid=new SandGridPrediction(),{height,normalX,normalZ}=grid
  const position=new Float32Array(t.count*3),normal=new Float32Array(t.count*3)
  let vertex=0
  for(let j=0;j<t.rows.length;j++){
    const z=t.zs[j]
    grid.beginRow(t.rows[j],z)
    for(const x of t.rows[j]){
      const relief=yardElevation(x,z),y=duneHeight(x,z)+relief,stored=f(y)
      append(streams[0],code(stored,height.predict()+relief));height.push(stored-relief)
      duneNormal(x,z,n)
      const nx=f(n.x),ny=f(n.y),nz=f(n.z)
      position.set([x,stored,z],3*vertex)
      n.toArray(normal,3*vertex)
      vertex++
      append(streams[1],code(nx,normalX.predict()));normalX.push(nx)
      append(streams[2],code(nz,normalZ.predict()));normalZ.push(nz)
      sandTint(x,z,y,a);sandTint(x,z,stored,b)
      const precise=f(sandSkyAccess(x,y,z))!==f(sandSkyAccess(x,stored,z))||
        f(a.r)!==f(b.r)||f(a.g)!==f(b.g)||f(a.b)!==f(b.b)
      append(streams[3],2*code(ny,Math.sqrt(Math.max(0,1-nx*nx-nz*nz)))+Number(precise))
      exceptions+=Number(precise)
    }
  }
  const desc=Buffer.alloc(28)
  desc.writeUInt32LE(i,0);desc.writeUInt32LE(t.count,4)
  streams.forEach((s,j)=>desc.writeUInt32LE(s.length,8+j*4))
  desc.writeUInt32LE(sandShapeHash(position,normal),24)
  buffers.push(desc,...streams.map(s=>Buffer.from(s)));vertexCount+=t.count
}
const raw=Buffer.concat(buffers),gzip=gzipSync(raw,{level:9})
if(process.argv.includes('--check'))assert(gzip.equals(await readFile(file)),'Stale coast survey; run node artwork/coast-sand.mjs')
else await writeFile(file,gzip)
console.log({tiles:selected.length,vertexCount,preciseMaterialHeights:exceptions,rawBytes:raw.length,packedBytes:gzip.length})
