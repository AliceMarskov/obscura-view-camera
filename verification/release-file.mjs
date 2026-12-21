import assert from 'node:assert/strict'
import {readFile,stat} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {gunzipSync} from 'node:zlib'
import {sceneryAssets} from '../scenery-assets.mjs'
import {selectEdition,checkProgram} from '../editions.mjs'

const edition=selectEdition(process.argv.slice(2))
const args=process.argv.slice(2).filter(arg=>!['--shift-study','--large-format'].includes(arg))
const file=args.shift()||'dist/'+edition.file
const bytes=await readFile(file),html=bytes.toString('utf8')
const checksum=createHash('sha256').update(bytes).digest('hex')
const [comparison,baseline]=args
// The project-wide ceiling is separate from comparison with the last build.
const budget=106_000_000
if(comparison!=='--smaller-than')
  assert.ok(bytes.length<=budget,`${file} exceeds the three-scene budget (${bytes.length} / ${budget} bytes)`)
if(comparison){
  assert.ok(['--smaller-than','--compare'].includes(comparison)&&baseline,'Expected --compare or --smaller-than BASELINE.html')
  const previous=(await stat(baseline)).size,delta=bytes.length-previous
  if(comparison==='--smaller-than')assert.ok(delta<0,'The trial must be smaller than the archived edition')
  console.log(`Previous ${previous} bytes; change ${delta>=0?'+':''}${delta} bytes (${(100*delta/previous).toFixed(2)}%)`)
}
assert.ok(html.includes('<title>'+edition.title+'</title>'),'Wrong edition title: expected '+edition.id)
const legacy=checksum===edition.legacy
if(!legacy){
  assert.ok(html.includes('<html lang="zh-CN" data-standalone data-edition="'+edition.id+'" data-version="'+edition.version+'"'),'Wrong edition or version')
  const code=html.match(/<script type="application\/gzip" id="workbench-program">([A-Za-z0-9+/=]+)<\/script>/)
  assert.ok(code,'Missing application bundle')
  checkProgram(edition,gunzipSync(Buffer.from(code[1],'base64')).toString('utf8'))
}
if(edition.id==='large-format'){
  assert.match(html,/<template id="calibration-screen">/)
  const guide=html.match(/<meta name="manual-scenes" content="data:image\/webp;base64,([A-Za-z0-9+/=]+)">/)
  assert.ok(guide,'Offline manual is missing its scene illustrations')
  assert.ok(Buffer.from(guide[1],'base64').equals(await readFile('public/manual-scenes.webp')),'Manual images differ')
  if(!legacy){
    assert.ok(!html.slice(0,2048).includes('data-focus-lesson'),'Release opens in lesson mode')
    for(const name of ['manual-focus','manual-plane']){
      const src=html.split('<meta name="'+name+'" content="data:image/webp;base64,')[1]?.split('"',1)[0]
      assert.ok(src&&Buffer.from(src,'base64').equals(await readFile('public/'+name+'.webp')),name+' missing or out of date')
    }
  }
}else if(!legacy){
  assert.doesNotMatch(html,/<template id="calibration-screen">/)
  assert.doesNotMatch(html,/<meta name="manual-(focus|plane|scenes)"/)
}
const notices=html.match(/id="third-party-notices">([\s\S]*?)<\/script>/)?.[1]??''
for(const name of ['LICENSE','ASSETS.md']){
  const text=(await readFile(name,'utf8')).trim().replaceAll('\r\n','\n')
  assert.ok(notices.replaceAll('\r\n','\n').includes(text),`Missing embedded ${name}`)
}
for(const name of ['react','react-dom','scheduler','three','lucide-react','fflate','meshoptimizer']){
  assert.ok(notices.includes('\n'+name+'\n'),`Missing notice for ${name}`)
}
const assets=JSON.parse(html.match(/id="scenery-assets">([\s\S]*?)<\/script>/)?.[1]??'{}')
assert.deepEqual(Object.keys(assets).sort(),sceneryAssets.map(name=>'./scenery/'+name).sort())
for(const [file,url] of Object.entries(assets)){
  let decoded
  if(url.startsWith('#asset-')){
    const id=url.slice(1)
    assert.equal(id,'asset-'+file.split('/').pop())
    const tag='id="'+id+'"',at=html.indexOf(tag),start=html.indexOf('>',at)
    assert.ok(at>=0 && start>at,'Missing asset member '+id)
    decoded=Buffer.from(html.slice(start+1,html.indexOf('</script>',start)),'base64')
    if(html.slice(at,start).includes('data-packed="gzip"'))decoded=gunzipSync(decoded)
  }else if(url==='#weighbridge-model'){
    assert.equal(file,'./scenery/weighbridge.glb')
    const packed=html.match(/<script type="application\/gzip" id="weighbridge-model">([A-Za-z0-9+/=]+)<\/script>/)?.[1]
    assert.ok(packed,'Missing embedded model')
    decoded=gunzipSync(Buffer.from(packed,'base64'))
  }else{
    assert.ok(url.startsWith('data:')&&url.includes(';base64,'),`External asset: ${file}`)
    decoded=Buffer.from(url.slice(url.indexOf(',')+1),'base64')
    if(url.startsWith('data:application/gzip;'))decoded=gunzipSync(decoded)
  }
  assert.ok(decoded.equals(await readFile('public/'+file.slice(2))),`Changed bytes: ${file}`)
}
console.log(`${edition.id} ${legacy?'baseline':edition.version} · ${bytes.length} bytes · ${Object.keys(assets).length} embedded assets · SHA-256 ${checksum}`)
