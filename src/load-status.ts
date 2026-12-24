// One viewer per page. Only the initial, usable materials are part of Three's
// loading barrier. The optional web preview can then refine in the background.
export type LoadState=Readonly<{
  preview:boolean
  loaded:number
  total:number
  missing:string[]
  prepared:number
  expected:number
}>
const observers=new Set<()=>void>()
const failed=new Map<()=>void,string>()
let current:LoadState={preview:false,loaded:0,total:0,missing:[],prepared:0,expected:0}

export function watchLoading(listener:()=>void){
  observers.add(listener)
  return ()=>{observers.delete(listener)}
}
export function loadState(){return current}
export function reportDetail(loaded:number,total:number){
  current={...current,preview:loaded<total,loaded,total,missing:Array.from(failed.values())}
  for(const listener of observers)listener()
}
export function reportBase(prepared:number,expected:number){
  current={...current,prepared,expected}
  for(const listener of observers)listener()
}
function refresh(){reportDetail(current.loaded,current.total)}
export function retryMissing(){
  for(const retry of [...failed.keys()])retry()
}

// Never turn a failed transfer into a successful, black texture. Hold the
// caller's loading slot open across retries. Other successful jobs survive.
export async function recoverAsset<T>(name:string,attempt:(retry:boolean)=>Promise<T>,signal?:AbortSignal):Promise<T>{
  let retry=false
  for(;;){
    signal?.throwIfAborted()
    try{return await attempt(retry)}
    catch(error){
      if(typeof document==='undefined'&&!signal)throw error
      signal?.throwIfAborted()
      await new Promise<void>(resolve=>{
        function resume(){
          signal?.removeEventListener('abort',resume)
          failed.delete(resume)
          refresh()
          resolve()
        }
        failed.set(resume,name)
        signal?.addEventListener('abort',resume,{once:true})
        refresh()
      })
      retry=true
    }
  }
}
