import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFile,access} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import path from 'node:path'
import {editions,releasePlan,guideImages} from '../editions.mjs'
import {replacements} from '../scenery-assets.mjs'
import {compressMember,expandMember} from '../verification/offline-gzip.mjs'
const read=f=>readFile(f,'utf8')

test('the offline encoder preserves the payload and rejects corrupt data, checksums and lengths',()=>{
  const raw=Buffer.alloc(3*1024*1024+33)
  for(let i=0;i<raw.length;i++)raw[i]=(i*397+(i>>8))&255
  const packed=compressMember(raw)
  assert.ok(expandMember(packed).equals(raw))
  for(const at of [Math.floor(packed.length/2),packed.length-8,packed.length-4]){
    const damaged=Buffer.from(packed)
    damaged[at]^=1
    assert.throws(()=>expandMember(damaged))
  }
  assert.throws(()=>expandMember(packed.subarray(0,-7)))
})

test('Chinese and English guides point to the same versioned downloads and local images',async()=>{
  const expected=new Set()
  for(const app of Object.values(editions)){
    const tag=app.id+'-v'+app.version
    const {STEM,PAIR}=releasePlan(tag)
    for(const variant of ['','-Compact']){
      for(const suffix of ['.html','.zip'])expected.add(tag+'/'+STEM+variant+suffix)
      if(app.id==='large-format')expected.add(tag+'/'+PAIR+variant+'.zip')
    }
    const html=await read(app.template)
    assert.deepEqual([...html.matchAll(/<meta name="manual-([\w-]+)" content="\.\/manual-\1\.webp">/g)].map(m=>m[1]),app.illustrations)
    assert.ok(!html.includes('data-compact'))
  }
  for(const lang of ['zh-CN','en']){
    const root=lang==='en'?'README.en.md':'README.md'
    const text=await read(root)
    assert.deepEqual(new Set([...text.matchAll(/\/releases\/download\/([^)]+)\)/g)].map(m=>m[1])),expected)
    for(const exercise of ['focus','swing','rise'])assert.ok(text.includes('?lesson='+exercise+')'))
    for(const file of [root,...['field-exercises','focus-lesson','optics','shift-lab'].map(id=>'docs/'+id+'.'+lang+'.md'),'docs/asset-delivery.md']){
      const doc=await read(file)
      for(const [,link] of doc.matchAll(/\]\(([^)]+)\)/g)){
        if(!link.startsWith('http')&&!link.startsWith('#'))await access(path.resolve(path.dirname(file),link.split('#')[0]))
      }
    }
  }
  for(const img of guideImages)assert.equal((await readFile('public/'+img)).toString('ascii',8,12),'WEBP')
})
test('the compact recipe references the current originals, with no second copy of the complete office',async()=>{
  const record=JSON.parse(await read('artwork/compact/manifest.json'))
  const digest=buf=>createHash('sha256').update(buf).digest('hex')
  for(const [from,to] of Object.entries(replacements)){
    const entry=record.files[from]
    assert.equal(entry.original,digest(await readFile('public/scenery/'+from)))
    assert.equal(entry.file,to)
    if(to.endsWith('.avif'))assert.equal(entry.sha256,digest(await readFile('artwork/compact/'+to)))
  }
  assert.equal(Object.keys(record.surfaces).length,15)
  for(const [label,spec] of Object.entries(record.surfaces)){
    const f=label.startsWith('coast-')?replacements[label]:label+(spec.quality?'.avif':'.webp')
    assert.equal((await readFile('artwork/compact/'+f)).length,spec.bytes)
  }
})
