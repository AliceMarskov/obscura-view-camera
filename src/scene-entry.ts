// Also imported by the inline loader. Keep this module independent of Three.
export const lessonScenes={focus:'weighbridge',swing:'lamp-workshop',rise:'coast-station'} as const
export type Lesson=keyof typeof lessonScenes
export function initialLesson(search:string):Lesson|null{
  const s=new URLSearchParams(search).get('lesson')
  return s==='focus'||s==='rise'||s==='swing'?s:null
}
export function initialScene(edition:string|undefined,search:string,scene:string|null|undefined){
  const lesson=edition==='large-format'?initialLesson(search):null
  if(lesson)return lessonScenes[lesson]
  return scene==='lamp-workshop'||scene==='weighbridge'?scene:'coast-station'
}
