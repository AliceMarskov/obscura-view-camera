const standalone=document.documentElement.hasAttribute('data-standalone')
export const sharedFiles=standalone&&document.documentElement.hasAttribute('data-shared-assets')
const available=new Set<string>()
const groups=new Map<string,Promise<void>>()
let loadGroup:(scene:string)=>Promise<void>
export function useLocalFiles(loader:typeof loadGroup){loadGroup=loader}

export function waitingForAssetGroup(scene:string){
  if(sharedFiles)return !available.has(scene)
  return standalone&&document.readyState==='loading'&&!document.getElementById('ready-'+scene)
}
export function waitForAssetGroup(scene:string):Promise<void>{
  if(!waitingForAssetGroup(scene))return Promise.resolve()
  if(sharedFiles){
    if(!groups.has(scene))groups.set(scene,loadGroup(scene).then(()=>{available.add(scene)}))
    return groups.get(scene)!
  }
  return new Promise(resolve=>{
    function done(){
      document.removeEventListener('ready-'+scene,done)
      document.removeEventListener('DOMContentLoaded',done)
      resolve()
    }
    document.addEventListener('ready-'+scene,done)
    document.addEventListener('DOMContentLoaded',done)
  })
}

export function preference(key:string):string|null {
  try {return localStorage.getItem('obscura.'+key)} catch {return null}
}

export function rememberPreference(key:string,value:string) {
  try {localStorage.setItem('obscura.'+key,value)} catch { /* Private file origins may disallow storage. */ }
}

export function startsUpright() {
  const requested=new URLSearchParams(location.search).get('upright')
  const saved=requested??preference('upright')
  return saved===null?!!document.documentElement.dataset.startScene:saved==='1'
}

export function entrySelection() {
  const params=new URLSearchParams(standalone?location.hash.slice(1):location.search)
  return {scene:params.get('scene')??document.documentElement.dataset.startScene,shot:params.get('shot')}
}

export function rememberScene(id:string,shot?:string) {
  const url=new URL(location.href)
  url.searchParams.delete('lesson')
  const params=standalone?new URLSearchParams(url.hash.slice(1)):url.searchParams
  params.set('scene',id)
  if(shot)params.set('shot',shot)
  else params.delete('shot')
  if(standalone)url.hash=params.toString()
  history.replaceState(history.state,'',url)
}

export function calibrationLink() {
  return standalone?'?view=calibration'+location.hash:'./calibration.html'
}
