// Verify the allowlist for a website. A recursive copy of dist can ship ZIPs,
// standalone documents, an alternate profile and superseded bundles.
import {createHash} from 'node:crypto'
import {readFile} from 'node:fs/promises'
import {strict as assert} from 'node:assert'
import path from 'node:path'
import {assetPlan} from '../scenery-assets.mjs'
import {editions,guideImages} from '../editions.mjs'
import previews from '../public/overview/index.json' with {type:'json'}

const compact=process.argv.includes('--compact')
const root=compact?'dist/compact':'dist'
const manifest=JSON.parse(await readFile(root+'/.obscura-web.json','utf8'))
const files=manifest.files
assert.equal(manifest.profile,compact?'compact':'original')
const digest=data=>createHash('sha256').update(data).digest('hex')
const plan=await assetPlan(compact)
const allowed=new Set(['aperture.svg','LICENSE','meshoptimizer-LICENSE.txt','ASSETS.md','calibration.html',
  ...guideImages,'assets/coast-field-worker.js',
  ...previews.map(p=>'overview/'+p.asset),...Array.from(plan.keys(),k=>'scenery/'+k)])
for(const entry of Object.values(editions)){
  assert.equal(manifest.versions[entry.id],entry.version)
  allowed.add(entry.template)
}
const queue=['assets/main.js','assets/shift-study.js','assets/calibration.js']
for(const js of [...queue])allowed.add(js.replace(/\.js$/,'.css'))
for(const name of queue){
  allowed.add(name)
  const code=await readFile(root+'/'+name,'utf8')
  for(const [,chunk] of code.matchAll(/(?:\bfrom\s*|\bimport\s*\(?\s*)["']\.\/(shared-[A-Z2-7]{8}\.js)["']/g)){
    if(!queue.includes('assets/'+chunk))queue.push('assets/'+chunk)
  }
}
assert.deepEqual(new Set(Object.keys(files)),allowed,'Unexpected or missing site member')
const groups=new Map()
for(const [name,record] of Object.entries(files)){
  const bytes=await readFile(path.join(root,name))
  assert.equal(record.size,bytes.length,name+' changed size')
  assert.equal(record.sha256,digest(bytes),name+' changed contents')
  if(name.startsWith('scenery/'))assert.ok(bytes.equals(await readFile(plan.get(name.slice(8)))),name+' differs from the cooking input')
  if(name.startsWith('overview/'))assert.equal(record.sha256,previews.find(p=>'overview/'+p.asset===name)?.hash)
  if(name.endsWith('.html')&&name!=='calibration.html'){
    const html=bytes.toString('utf8')
    assert.equal(html.slice(0,2048).includes(' data-compact'),compact)
    for(const [,file] of html.matchAll(/(?:src|href|content)="\.\/((?:assets\/|manual-)[^"?]+)(?:\?[^"]*)?"/g))
      assert.ok(allowed.has(file),'Unlisted reference '+file)
  }
  const group=name.startsWith('scenery/')?name.startsWith('scenery/coast-')?'coast':
    name.startsWith('scenery/weighbridge')?'weighbridge':'lamp':name.split('/')[0]==='overview'?'overview':'website'
  const g=groups.get(group)??{files:0,bytes:0}
  g.files++;g.bytes+=record.size
  groups.set(group,g)
}
for(const [id,row] of groups)console.log(id.padEnd(14),row.files,(row.bytes/1e6).toFixed(3)+' MB')
console.log(manifest.profile,allowed.size,'web files checked, no inactive scenes or offline downloads')
