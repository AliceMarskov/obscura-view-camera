// Run the built application on this computer only, including its web cache.
// npm run build && npm run preview
import {localSite} from './local-site.mjs'
const port=Number(process.argv[2]??18735)
if(!Number.isInteger(port)||port<1024||port>65535)throw Error('Choose a port between 1024 and 65535')
const server=await localSite(process.argv.includes('--compact')?'dist/compact':'dist',undefined,port)
console.log('4×5',server.url,'\nShift Lab',server.url+'shift-study.html')
process.once('SIGINT',()=>server.close())
process.once('SIGTERM',()=>server.close())
