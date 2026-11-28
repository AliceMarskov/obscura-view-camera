import {RectAreaLightUniformsLib} from 'three/examples/jsm/lights/RectAreaLightUniformsLib.js'

let ready=false

/** Three replaces its shared LTC textures on every init; both renderers and
 * every scene can keep using the same four tables for their whole lifetime. */
export function prepareAreaLights(){
  if(ready)return
  RectAreaLightUniformsLib.init()
  ready=true
}
