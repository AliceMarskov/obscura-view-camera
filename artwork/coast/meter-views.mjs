// Build pinhole-equivalent views for a lighting comparison. Film offsets
// include front rise and bellows extension. No approximation of defocus is
// used when comparing irradiance on the same surfaces.
import {writeFile} from 'node:fs/promises'
import path from 'node:path'
import {stationRig,coastRig} from '../../src/equipment.ts'
import {coastFramings} from '../../src/scenes/coast-framing.ts'
import {dot,sub,frames,project} from '../../src/optics.ts'

const xyz=([x,y,z])=>[x,-z,y]
const metres=p=>xyz(p).map(v=>v/1000)
const views={}
const pose=coastFramings.long210
const moved=stationRig({...coastFramings,long210:{...pose,station:[pose.station[0]+650,...pose.station.slice(1)]}},'long210')
for(const [key,rig] of Object.entries({corner:coastRig('long210'),moved,normal:coastRig('standard150'),wide:coastRig('wide90')})){
  const {lens,film}=frames(rig),r=sub(film.o,lens.o)
  const landmarks=[pose.point,[440,2980,5],[720,2370,75],[-15,2210,-465],[610,1150,40]].map(point=>{
    const p=project(point,lens,film)
    return {world:metres(point),uv:[.5-p.x/rig.width,.5-p.y/rig.height]}
  })
  views[key]={rig,width:720,height:576,origin:metres(lens.o),axes:[film.x,film.y,film.n].map(xyz),
    shift:[-dot(r,film.x)/rig.width,-dot(r,film.y)/rig.width],lens:36*dot(r,film.n)/rig.width,landmarks}
}
await writeFile(path.join(process.argv[2],'views.json'),JSON.stringify(views,null,2)+'\n')
