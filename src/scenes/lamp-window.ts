/** Workshop coordinates and dimensions in mm, linear RGB radiance. The
 * reflection seen in a polished part and the light falling on it share a sash. */
export const lampWindow={
  center:[-775,355,-145],
  normal:[1,0,0],
  width:626,
  height:890,
  radiance:12,
  chroma:[1,.98,.94]
} as const

// Sash coordinates in mm. Local x points along world −z and local y along +y.
export const windowSash={
  jamb:32,rail:30,mullion:21,transom:29,
  verticals:[-.18*lampWindow.width,.15*lampWindow.width],
  horizontal:-.10*lampWindow.height
}

export function workshopSky(y:number){
  const t=y/lampWindow.height+.5
  const sky=.62+.65*t+.11*Math.sin(Math.PI*t)
  const chroma:[number,number,number]=[
    lampWindow.chroma[0]*(1.045-.08*t),lampWindow.chroma[1],lampWindow.chroma[2]*(.92+.16*t)
  ]
  return {sky,chroma}
}

const [leftBar,rightBar]=windowSash.verticals
const x0=(windowSash.jamb-lampWindow.width)/2,x1=-x0,bar=windowSash.mullion/2
const y0=(windowSash.rail-lampWindow.height)/2,y1=-y0,cross=windowSash.transom/2
const openingsX=[[x0,leftBar-bar],[leftBar+bar,rightBar-bar],[rightBar+bar,x1]]
const openingsY=[[y0,windowSash.horizontal-cross],[windowSash.horizontal+cross,y1]]
export const windowPanes=openingsY.flatMap(([bottom,top])=>openingsX.map(([left,right])=>({
  x:(left+right)/2,y:(bottom+top)/2,width:right-left,height:top-bottom,
  ...workshopSky((bottom+top)/2)
})))

export function paneLuminance(pane:typeof windowPanes[number]){
  const [r,g,b]=pane.chroma
  return pane.sky*(.2126*r+.7152*g+.0722*b)
}
