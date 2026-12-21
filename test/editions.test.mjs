import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtemp,readFile,writeFile,link,unlink,rmdir} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import path from 'node:path'
import {editions,selectEdition,checkProgram,publishHTML,releasePlan} from '../editions.mjs'

const board=editions['large-format'],study=editions['shift-study']
test('publication requires an exact edition tag and does not mix release filenames',()=>{
  for(const [app,other] of [[board,study],[study,board]]){
    const plan=releasePlan(app.id+'-v'+app.version)
    assert.equal(plan.EDITION,app.id)
    assert.equal(plan.DOCUMENT+'.html',app.file)
    assert.ok(plan.STEM.endsWith('-v'+app.version))
    assert.ok(plan.TITLE.includes(app.title))
    assert.equal(Boolean(plan.PAIR),app===study)
    if(plan.PAIR)assert.ok(plan.PAIR.includes(board.version)&&plan.PAIR.includes(study.version))
    if(app.version!==other.version)assert.throws(()=>releasePlan(app.id+'-v'+other.version))
    assert.throws(()=>releasePlan('v'+app.version))
    assert.throws(()=>releasePlan(app.id+'-v'+app.version+'-extra'))
  }
})
test('default build stays on 4×5, with distinct executable identities',()=>{
  assert.equal(selectEdition([]),board)
  assert.equal(selectEdition(['--shift-study']),study)
  assert.throws(()=>selectEdition(['--large-format','--shift-study']))
  for(const entry of [board,study]){
    assert.doesNotThrow(()=>checkProgram(entry,'obscura-'+entry.id))
    assert.throws(()=>checkProgram(entry,'obscura-large-format obscura-shift-study'))
    assert.throws(()=>checkProgram(entry,'invalid'))
  }
  assert.throws(()=>checkProgram(board,'obscura-shift-study'))
  assert.throws(()=>checkProgram(study,'obscura-large-format'))
})

test('offline builds reject swapped names, protect archives and replace hard links safely',async()=>{
  const folder=await mkdtemp(path.join(tmpdir(),'obscura-build-'))
  const target=path.join(folder,board.file),saved=path.join(folder,'frozen.html')
  const reference='<html data-standalone><title>'+board.title+'</title></html>'
  try{
    await writeFile(target,reference)
    await link(target,saved)
    await assert.rejects(publishHTML(target,'wrong',study),/filename/)
    await assert.rejects(publishHTML(saved,'wrong',study),/different document/)
    await assert.rejects(publishHTML(path.join(folder,'v1.0.0',board.file),reference,board),/archive/)
    await publishHTML(target,'rebuilt',board)
    assert.equal(await readFile(target,'utf8'),'rebuilt')
    assert.equal(await readFile(saved,'utf8'),reference)
  }finally{
    await Promise.allSettled([unlink(target),unlink(saved)])
    await rmdir(folder)
  }
})
