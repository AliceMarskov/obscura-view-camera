import {DataTexture,RepeatWrapping,ShaderChunk,Vector3} from 'three'
import {ScenerySkyLoader} from './scenery-sky.ts'

// Afternoon light still reaches the red doors. The azimuth runs from the
// front of the boathouse (+Z) towards the landward side (+X).
const altitude=15*Math.PI/180,azimuth=61*Math.PI/180
export const coastSun=new Vector3(Math.cos(altitude)*Math.sin(azimuth),Math.sin(altitude),Math.cos(altitude)*Math.cos(azimuth))
// Relative scene-linear energy. The export uses the same colour and beam
// strength as the directional light in the two live views.
export const coastDaylight={
  sunRGB:[1,.575,.255] as [number,number,number],sunEnergy:6.45,solarDiameter:.53,
  zenith:[.163,.397,.83],horizon:[.98,1.27,1.64],sunwardHorizon:[2.56,1.94,1.28],
  marineHorizon:[.39,.60,.83],marineExtinctionPerMetre:.0021
}
export function coastSkyMap(){
  const texture=typeof document==='undefined'?new DataTexture():new ScenerySkyLoader(2048,1024).load('./scenery/coast-sky.bin')
  texture.wrapS=RepeatWrapping
  return texture
}

// The static charts integrate a finite solar disk. Using the live point-sun
// map in the same region would discard part of the measured partial shade.
export function coastalSunlight(visibility:string){
  return ShaderChunk.lights_fragment_begin.replace(
    /getDirectionalLightInfo\( directionalLight,[\s\S]+?(?=RE_Direct\( directLight,)/,
    block=>block.replace('getDirectionalLightInfo( directionalLight, directLight );',
      'getDirectionalLightInfo( directionalLight, directLight );\n\t\tliveSun=1.;')
      .replace('directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap',
        'liveSun = ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap')
      +`directLight.color *= ${visibility};\n\t\t`)
}

// Standard equirectangular axes: east is +X and up is +Y. The HDR has its
// sunward meridian baked in, so it also works directly in the Cycles world.
export const coastalSkyField=`
  uniform sampler2D atlanticSky;
  vec3 coastalSky(vec3 ray){return texture2D(atlanticSky,equirectUv(normalize(ray))).rgb;}
`
