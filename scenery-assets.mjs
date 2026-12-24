import {readFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import path from 'node:path'

// The same catalogue feeds the hosted viewer and the disconnected HTML.
export const sceneryAssets=[
  'coast-terrain.bin','coast-west-window.webp','coast-upper-windows.webp','coast-loft-light.webp','coast-environment.bin',
  'coast-cedar.webp','coast-cedar-light.webp','coast-diffuse.webp','coast-yard-light.webp','coast-apron-sun.webp','coast-marram.webp','coast-marram-light.webp','coast-oxide-red.webp','coast-sand.webp','coast-grains.webp','coast-timber-detail.webp','coast-sill-traces.webp','coast-wall-patina.webp','coast-joinery-wash.bin','coast-sky.bin',
  'lamp-pane-visibility.bin','lamp-indirect.webp','lamp-room-reflection.bin','lamp-table-light.webp','lamp-workcloth.webp',
  'lamp-linen-cloth.webp','lamp-linen-yarn.bin',
  'pbr-walnut-color.webp','pbr-walnut-normal.webp','pbr-walnut-orm.webp',
  'weighbridge.glb','weighbridge-sky.bin',
]

// The standard build always reads the accepted originals. Only an explicit
// --compact build may use these derived files. Do not ship both sets together.
export const replacements={
  'weighbridge.glb':'weighbridge.glb',
  'coast-west-window.webp':'coast-west-window.avif',
  'coast-upper-windows.webp':'coast-upper-windows.avif'
}
export const compactRoot='.preview/compact-assets'
export function deliveryName(file,compact){
  if(!sceneryAssets.includes(file))throw Error('Asset outside the shipping catalogue: '+file)
  return compact&&Object.hasOwn(replacements,file)?replacements[file]:file
}
export async function assetPlan(compact=false){
  const full=file=>path.join('public/scenery',file)
  const digest=bytes=>createHash('sha256').update(bytes).digest('hex')
  const files=new Map(sceneryAssets.map(file=>[deliveryName(file,compact),full(file)]))
  if(compact){
    const record=JSON.parse(await readFile(path.join(compactRoot,'manifest.json'),'utf8'))
    if(record.schema!==1||Object.keys(record.files).length!==Object.keys(replacements).length)
      throw Error('Rebuild compact assets before packaging')
    for(const [original,name] of Object.entries(replacements)){
      const target=path.join(compactRoot,name),entry=record.files[original]
      const [a,b]=await Promise.all([readFile(full(original)),readFile(target)])
      if(entry?.file!==name||digest(a)!==entry.original||digest(b)!==entry.sha256||b.length>=a.length)
        throw Error('Stale or damaged compact asset: '+name)
      files.set(name,target)
    }
  }
  if(files.size!==sceneryAssets.length)throw Error('Conflicting asset names')
  return files
}
