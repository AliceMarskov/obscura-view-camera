// Stage the same six public artifacts locally, on branch CI and for tagged builds.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {copyFile,mkdir,readFile,readdir,writeFile} from 'node:fs/promises'
import path from 'node:path'
import {editions,releasePlan} from '../editions.mjs'

const tags=Object.values(editions).map(app=>app.id+'-v'+app.version)
const hash=bytes=>createHash('sha256').update(bytes).digest('hex')
for(const tag of process.argv[2]==='--both'?tags:[process.argv[2]]){
  const {DOCUMENT,STEM,PAIR,EDITION}=releasePlan(tag)
  const dir=path.join('dist','releases',tag)
  const release=await readFile('docs/releases/'+tag+'.md','utf8')
  const files=new Map()
  for(const profile of ['original','compact']){
    const suffix=profile==='original'?'':'-Compact'
    const base=profile==='original'?'dist':'dist/compact'
    for(const ext of ['html','zip'])files.set(STEM+suffix+'.'+ext,path.join(base,DOCUMENT+'.'+ext))
    files.set(PAIR+suffix+'.zip',path.join(base,'暗箱-双版本离线包.zip'))
    const header=(await readFile(path.join(base,DOCUMENT+'.html'))).subarray(0,2048).toString('utf8')
    assert.ok(header.includes('data-edition="'+EDITION+'" data-version="'+editions[EDITION].version+'"'))
    assert.equal(header.includes(' data-compact'),profile==='compact')
  }
  assert.equal(files.size,6)
  await mkdir(dir,{recursive:true})
  for(const other of await readdir(dir))assert.ok(files.has(other)||other==='SHA256SUMS.txt','Unreviewed release member: '+other)
  const sums=[]
  for(const [name,src] of files){
    assert.ok(release.includes('/download/'+tag+'/'+name+')'),'Missing download in release notes: '+name)
    const dest=path.join(dir,name)
    const content=await readFile(src)
    await copyFile(src,dest)
    assert.ok(content.equals(await readFile(dest)))
    sums.push(hash(content)+'  '+name)
    console.log(name,content.length)
  }
  await writeFile(path.join(dir,'SHA256SUMS.txt'),sums.join('\n')+'\n')
}
