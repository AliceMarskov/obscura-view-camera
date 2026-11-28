import {galleryShell} from './gallery-shell.ts'
import {galleryMarks} from './gallery-framing.ts'
import {marker} from './model.ts'

export function skylightGallery(){
  const group=galleryShell()
  for(const key of ['sphere','cylinder','arch'] as const)marker(group,key,...galleryMarks[key])
  return group
}
