import {initialScene} from './scene-entry'
import {startCoastFields} from './coast-field-job'

// Start the same job the viewer will consume. The two URLs have different
// scene parameter conventions; lesson and interior entries must stay quiet.
const {edition}=document.documentElement.dataset
const args=new URLSearchParams(edition==='shift-study'?location.hash.slice(1):location.search)
if(initialScene(edition,location.search,args.get('scene'))==='coast-station'){
  startCoastFields(true).supply(()=>({url:new URL('./scenery/coast-terrain.bin',document.baseURI).href}))
}
