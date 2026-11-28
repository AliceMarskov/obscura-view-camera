import {sceneryLoading} from './scenes/photographic'
import {embeddedAssetURL} from './embedded-asset'

// Both the image and HDR loaders use this manager. Only the active scene
// decodes and uploads images, even though the document carries every asset.
const payload=document.getElementById('scenery-assets')!
const assets:Record<string,string>=JSON.parse(payload.textContent!)
payload.remove()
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
void import('./main')
