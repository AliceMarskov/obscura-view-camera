import path from 'node:path'
import {open, rename, unlink} from 'node:fs/promises'
import pkg from './package.json' with {type:'json'}

export const editions={
  'large-format':{
    id:'large-format', version:pkg.version, file:'暗箱-大画幅取景台.html',
    entry:'src/standalone-workbench.ts', template:'index.html', bundle:'main',
    title:'暗箱 · 大画幅取景台', illustrations:['scenes','focus','plane','swing','rise'], legacy:'100302c235e62813ed453eae3efe4f77ac55e04c9777b20d68c0a5d9cd736d78'
  },
  'shift-study':{
    id:'shift-study', version:pkg.shiftStudyVersion, file:'暗箱-中画幅移轴对照台.html',
    entry:'src/shift-study/standalone.ts', template:'shift-study.html', bundle:'shift-study',
    title:'暗箱 · 中画幅移轴对照台', illustrations:['shift','seams'], legacy:'47f076cff526f3792b096d513efee4f5fc4d7b9b091a98c3bd47bae3ee1a7372'
  }
}
export const guideImages=Object.values(editions).flatMap(entry=>entry.illustrations.map(key=>'manual-'+key+'.webp'))

export function selectEdition(args){
  const choices=Object.keys(editions).filter(id=>args.includes('--'+id))
  if(choices.length>1)throw Error('Choose one camera edition per build')
  return editions[choices[0]??'large-format']
}

export function releasePlan(tag){
  const board=editions['large-format'],lab=editions['shift-study']
  const product=Object.values(editions).find(item=>tag===item.id+'-v'+item.version)
  if(!product)throw Error('Release tag does not match an edition and version: '+tag)
  const boardStem='Obscura-4x5-v'+board.version
  const studyStem='Obscura-Shift-Lab-v'+lab.version
  return {
    EDITION:product.id,DOCUMENT:path.basename(product.file,'.html'),
    STEM:product===board?boardStem:studyStem,
    TITLE:product.title+' / '+(product===board?'Obscura View Camera':'Obscura Shift Lab')+' v'+product.version,
    PAIR:boardStem+'-Shift-Lab-v'+lab.version
  }
}

export function checkProgram(edition,program){
  for(const item of Object.values(editions)){
    if(program.includes('obscura-'+item.id)!==(item===edition))
      throw Error('Wrong application entry for '+edition.id)
  }
}

// Use atomic replacement even when an earlier release has a hard link elsewhere.
export async function publishHTML(output,html,edition){
  const name=path.basename(output).toLowerCase()
  if(path.resolve(output).split(path.sep).some(part=>/^((shift-study|large-format)-)?v\d+\.\d+\.\d+$/i.test(part)))
    throw Error('Use a build directory, not a versioned archive')
  if(!name.endsWith('.html')||Object.values(editions).some(other=>other!==edition&&name===other.file))
    throw Error('Wrong output filename for '+edition.id)
  if(/^obscura-(4x5|shift-study)-v/i.test(name))throw Error('Versioned release files are read-only build inputs')
  const previous=await open(output,'r').catch(error=>{
    if(error.code!=='ENOENT')throw error
  })
  if(previous){
    try{
      const header=Buffer.alloc(2048)
      await previous.read(header,0,header.length,0)
      const head=header.toString()
      if(!head.includes('<title>'+edition.title+'</title>')||!head.includes('data-standalone')||
         (head.includes('data-edition=')&&!head.includes('data-edition="'+edition.id+'"')))
        throw Error('Refusing to replace a different document: '+output)
    }finally{await previous.close()}
  }
  const tmp=output+'.'+process.pid+'.tmp'
  const staged=await open(tmp,'wx')
  try{
    try{await staged.writeFile(html)}finally{await staged.close()}
    await rename(tmp,output)
  }catch(error){
    await unlink(tmp).catch(()=>{})
    throw error
  }
}
