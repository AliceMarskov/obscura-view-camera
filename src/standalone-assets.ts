import {sceneryLoading} from './scenes/photographic'
import {embeddedAssetURL} from './embedded-asset'
import {sharedFiles,useLocalFiles} from './navigation'
import {recoverAsset,reportBase} from './load-status'

// Both the image and HDR loaders use this manager. Only the active scene
// decodes and uploads images, even though the document carries every asset.
const payload=document.getElementById('scenery-assets')!
const assets:Record<string,string>=JSON.parse(payload.textContent!)
payload.remove()
if(sharedFiles)useLocalFiles(async scene=>{
  if(document.readyState==='loading')await new Promise<void>(resolve=>
    document.addEventListener('DOMContentLoaded',()=>resolve(),{once:true}))
  const entries=Object.entries(assets).filter(([name])=>{
    const group=name.startsWith('./scenery/coast-')?'coast-station':
      name.startsWith('./scenery/weighbridge')?'weighbridge':'lamp-workshop'
    return scene===group
  })
  let done=0
  reportBase(0,entries.length)
  await Promise.all(entries.map(async ([name,key])=>{
    const id=key.slice(1)
    await recoverAsset(name.split('/').pop()!,()=>new Promise<void>((resolve,reject)=>{
      const script=document.createElement('script')
      script.src='./scenery/'+id+'.js'
      script.onload=()=>{
        script.remove()
        if(document.getElementById(id)?.textContent)resolve()
        else reject()
      }
      script.onerror=()=>{script.remove();reject()}
      document.head.append(script)
    }))
    if(id==='asset-coast-terrain.bin')document.dispatchEvent(new Event('ready-coast-terrain'))
    reportBase(++done,entries.length)
  }))
  document.dispatchEvent(new Event('ready-'+scene))
})
sceneryLoading.setURLModifier(path=>{
  const embedded=assets[path]
  if(!embedded)throw new Error('离线文件中缺少素材 '+path)
  if(embedded[0]!=='#')return embedded
  const member=document.getElementById(embedded.slice(1)) as HTMLScriptElement|null
  if(!member)throw new Error('离线文件中缺少素材 '+path)
  const url=embeddedAssetURL(member)
  member.remove()
  return assets[path]=url
})
