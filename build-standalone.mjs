import {build} from 'esbuild'
import {mkdir,readFile} from 'node:fs/promises'
import {sceneryAssets} from './scenery-assets.mjs'
import path from 'node:path'
import {crc32,gunzipSync,gzipSync} from 'node:zlib'

import {selectEdition,publishHTML,checkProgram} from './editions.mjs'

const args=process.argv.slice(2)
const edition=selectEdition(args)
const study=edition.id==='shift-study'
const paths=args.filter(arg=>!arg.startsWith('--'))
const flags=['--large-format','--shift-study','--weighbridge','--lamp']
if(paths.length>1||args.some(arg=>arg.startsWith('--')&&!flags.includes(arg)&&!arg.startsWith('--office-model=')))
  throw Error('Unsupported standalone build arguments')
const output=path.resolve(paths[0]??path.join('dist',edition.file))
const officeModel=process.argv.find(arg=>arg.startsWith('--office-model='))?.slice('--office-model='.length)
const startScene=process.argv.includes('--weighbridge')?'weighbridge':process.argv.includes('--lamp')?'lamp-workshop':'coast-station'
const text=file=>readFile(file,'utf8')
const mime={'.webp':'image/webp','.hdr':'application/octet-stream','.bin':'application/octet-stream','.glb':'model/gltf-binary'}
const packedSky=name=>name.endsWith('-sky.bin')||name.endsWith('.hdr')

function packGzip(bytes){
  const packed=gzipSync(bytes,{level:9})
  // Some large members have arrived with a stale trailer even though
  // the deflated bytes were intact. Check against the full source buffer.
  const checksum=crc32(bytes)
  if(packed.readUInt32LE(packed.length-8)!==checksum)packed.writeUInt32LE(checksum,packed.length-8)
  if(!gunzipSync(packed).equals(bytes))throw new Error('Offline gzip round-trip failed')
  return packed.toString('base64')
}

async function packScenery(){
  return Object.fromEntries(await Promise.all(sceneryAssets.map(async name=>{
    const type=mime[path.extname(name)]
    if(!type)throw new Error('Unknown scenery format: '+name)
    const bytes=await readFile(name==='weighbridge.glb'&&officeModel?officeModel:path.join('public/scenery',name))
    if(packedSky(name)||name.endsWith('.glb'))return ['./scenery/'+name,'data:application/gzip;base64,'+packGzip(bytes)]
    return ['./scenery/'+name,'data:'+type+';base64,'+bytes.toString('base64')]
  })))
}

const [bundle,index,calibration,icon,assets,licenses]=await Promise.all([
  build({entryPoints:{main:edition.entry,loader:'src/standalone-program.ts',
    ...(study?{}:{calibration:'src/calibration.ts'}),'coast-field-worker':'src/coast-field-worker.ts'},
    outdir:'dist',write:false,bundle:true,format:'iife',platform:'browser',target:'es2022',
    jsx:'automatic',minify:true,legalComments:'inline',define:{'process.env.NODE_ENV':'"production"'}}),
  text(edition.template),study?'':text('calibration.html'),readFile('public/aperture.svg'),packScenery(),
  Promise.all([
    text('LICENSE'),text('ASSETS.md'),text('node_modules/meshoptimizer/LICENSE.md').then(s=>'meshoptimizer\n'+s),
    ...['react','react-dom','scheduler','three','lucide-react','fflate'].map(async name=>
      name+'\n'+await text('node_modules/'+name+'/LICENSE'))
  ])
])
const files=Object.fromEntries(bundle.outputFiles.map(file=>[path.basename(file.path),file.text]))
checkProgram(edition,files['main.js'])
const favicon='data:image/svg+xml;base64,'+icon.toString('base64')
function replaceOnce(source,token,replacement){
  if(source.split(token).length!==2)throw new Error('Template changed: '+token)
  return source.replace(token,()=>replacement)
}
const inlineScript=source=>source.replace(/<\/script/gi,'<\\/script')
const calibrationBody=calibration.match(/<body\s+class="cal-page">([\s\S]*?)<\/body>/)?.[1]
if(!study&&!calibrationBody)throw new Error('Missing calibration page')
const controls=study?'':replaceOnce(calibrationBody,'<script type="module" src="./assets/calibration.js"></script>','')
  .replaceAll('src="./aperture.svg"','src="'+favicon+'"')

// Parsing the catalogue should not copy any inactive scene's base64 text. The office
// loader accepts gzip directly; HDR files are inflated only when their scene requests them.
const catalogue={},groups={'coast-station':[],'lamp-workshop':[],weighbridge:[]}
for(const [route,uri] of Object.entries(assets)){
  const filename=path.basename(route),model=filename==='weighbridge.glb'
  const id=model?'weighbridge-model':'asset-'+filename
  const type=model?'application/gzip':mime[path.extname(filename)]
  const encoding=packedSky(filename)?' data-packed="gzip"':''
  catalogue[route]='#'+id
  const scene=filename.startsWith('coast-')?'coast-station':filename.startsWith('weighbridge')?'weighbridge':'lamp-workshop'
  groups[scene].push('<script type="'+type+'" id="'+id+'"'+encoding+'>'+uri.slice(uri.indexOf(',')+1)+'</script>')
  if(filename==='coast-terrain.bin')groups[scene].push('<script>document.dispatchEvent(new Event("ready-coast-terrain"))</script>')
}
const sceneOrder=[startScene,...Object.keys(groups).filter(id=>id!==startScene)]
const template=study?'':`<template id="calibration-screen"><style>${files['calibration.css']}</style>${controls}</template>`
const boot=`${template}
<script type="application/json" id="scenery-assets">${JSON.stringify(catalogue)}</script>
<script type="application/gzip" id="coast-field-worker">${packGzip(Buffer.from(files['coast-field-worker.js']))}</script>
<script type="application/gzip" id="workbench-program">${packGzip(Buffer.from(files['main.js']))}</script>
<script type="text/plain" id="third-party-notices">${inlineScript(licenses.join('\n\n'))}</script>
<script>
if(${study}||new URLSearchParams(location.search).get('view')!=='calibration'){
  document.getElementById('calibration-screen')?.remove();
  ${inlineScript(files['loader.js'])}
}
</script>
${sceneOrder.map(scene=>groups[scene].join('\n')+
  '<script id="ready-'+scene+'">document.dispatchEvent(new Event("ready-'+scene+'"))</script>').join('\n')}
${study?'':`<script>
if(new URLSearchParams(location.search).get('view')==='calibration'){
  document.title='光路校准台 · 暗箱';
  document.querySelector('meta[name="theme-color"]').content='#f4f1eb';
  document.getElementById('screen-style').remove();
  const content=document.getElementById('calibration-screen').content;
  document.body.className='cal-page';
  document.body.replaceChildren(content);
  const back=new URL(location.href);
  back.searchParams.delete('view');
  for(const link of document.querySelectorAll('a[href="./"]'))link.href=back.href;
  ${inlineScript(files['calibration.js'])}
}
</script>`}
`
const opening=startScene?' data-start-scene="'+startScene+'"':''
let html=replaceOnce(index,'<html lang="zh-CN">','<html lang="zh-CN" data-standalone data-edition="'+edition.id+'" data-version="'+edition.version+'"'+(officeModel?' data-office-study':'')+opening+'>')
html=replaceOnce(html,'href="./aperture.svg"','href="'+favicon+'"')
if(!study)for(const id of ['scenes','focus','plane']){
  const name='manual-'+id+'.webp'
  html=replaceOnce(html,'content="./'+name+'"','content="data:image/webp;base64,'+
    (await readFile('public/'+name)).toString('base64')+'"')
}
html=replaceOnce(html,'<link rel="stylesheet" href="./assets/'+edition.bundle+'.css">',
  '<style id="screen-style">'+files['main.css']+'</style>')
html=replaceOnce(html,'<script type="module" src="./assets/'+edition.bundle+'.js"></script>',boot)
await mkdir(path.dirname(output),{recursive:true})
await publishHTML(output,html,edition)
console.log(output+' ('+Object.keys(assets).length+' assets, '+(Buffer.byteLength(html)/1e6).toFixed(2)+' MB)')
