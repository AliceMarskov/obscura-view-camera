const standalone=document.documentElement.hasAttribute('data-standalone')

export function waitingForAssetGroup(scene:string){
  return standalone&&document.readyState==='loading'&&!document.getElementById('ready-'+scene)
}
export function waitForAssetGroup(scene:string):Promise<void>{
  if(!waitingForAssetGroup(scene))return Promise.resolve()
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
