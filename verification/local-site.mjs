import {createServer} from 'node:http'
import {gzipSync} from 'node:zlib'
import {readFile,readdir} from 'node:fs/promises'
import path from 'node:path'

// An allowlisted static copy kept in RAM, so the measurement starts after
// slow disk reads and gzip. Serve only on loopback; never expose the repo.
const mime={html:'text/html; charset=utf-8',js:'text/javascript',css:'text/css',webp:'image/webp',
  bin:'application/octet-stream',glb:'model/gltf-binary',avif:'image/avif',svg:'image/svg+xml'}
export async function localSite(root,intercept,port=0){
  const files=new Map(),log=[]
  for(const dir of ['','assets/','scenery/','overview/']){
    const entries=await readdir(path.join(root,dir)).catch(error=>{
      if(dir==='overview/'&&error.code==='ENOENT')return []
      throw error
    })
    for(const name of entries){
      const ext=path.extname(name).slice(1)
      if(!Object.hasOwn(mime,ext)||(!dir&&!['index.html','shift-study.html','calibration.html','aperture.svg'].includes(name)&&!name.startsWith('manual-')))continue
      const file=await readFile(path.join(root,dir,name)),compress=!['webp','avif','glb'].includes(ext)
      files.set('/'+dir+name,{type:mime[ext],bytes:compress?gzipSync(file,{level:6}):file,compress})
    }
  }
  const server=createServer(async(req,res)=>{
    const name=req.url.split('?')[0].replace(/^\/$/,'/index.html')
    const f=files.get(name)
    if(!f){res.writeHead(404);res.end();return}
    if(!port)log.push({name,requested:Date.now(),bytes:f.bytes.length})
    if(intercept&&await intercept(name,res))return
    if(res.destroyed)return
    res.writeHead(200,{'Content-Type':f.type,'Cache-Control':'public,max-age=600','Content-Length':f.bytes.length,
      ...(f.compress?{'Content-Encoding':'gzip'}:{})})
    res.end(f.bytes)
  })
  // 10080 (occasionally picked by Windows for port zero) is blocked by browsers.
  for(;;){
    await new Promise((done,fail)=>{server.once('error',fail);server.listen(port,'127.0.0.1',done)})
    if(server.address().port!==10080)break
    await new Promise(r=>server.close(r))
    if(port)throw Error('The browser blocks port 10080')
  }
  return {log,url:'http://127.0.0.1:'+server.address().port+'/',close:()=>{server.closeAllConnections();server.close()}}
}
