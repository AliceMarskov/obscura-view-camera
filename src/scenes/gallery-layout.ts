/** Millimetres. The left end wall is z = 0. The hall extends towards +z. */
export const galleryLayout={
  left:-6000,right:6000,entrance:27800,rightEnd:-3400,
  spring:2880,crown:5150,slotWidth:520,shellThickness:240,
  clearRoof:{start:8700,end:16100},
  bays:[
    {left:-6000,right:-90,axis:-3000,end:0,reflectorStart:580,reflectorEnd:10250,reflectorWidth:1140,reflectorBottom:4050},
    {left:90,right:6000,axis:2200,end:-3400,reflectorStart:-2670,reflectorEnd:6900,reflectorWidth:1110,reflectorBottom:4100}
  ],
  bench:{x:-3280,z:830,width:3420,depth:440,height:500},
  partition:{left:2880,right:6000,front:2460,back:1630,height:2520},
  door:{x:2650,width:1120,height:2640,wall:-3400},
  clerestory:{x:6000,low:2545,high:2880,start:-3150,end:8600,headDepth:670}
} as const

export type GalleryBay=typeof galleryLayout.bays[number]

/** Elliptical barrel profile with a vertical tangent at the springing line. */
export function vaultHeight(bay:GalleryBay,x:number){
  const run=x<bay.axis?bay.axis-bay.left:bay.right-bay.axis
  const t=Math.min(1,Math.abs((x-bay.axis)/run))
  return galleryLayout.spring+(galleryLayout.crown-galleryLayout.spring)*Math.sqrt(1-t*t)
}
