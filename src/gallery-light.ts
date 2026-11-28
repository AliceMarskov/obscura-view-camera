import * as T from 'three'
import {prepareAreaLights} from './area-light.ts'
import {galleryLayout as hall} from './scenes/gallery-layout.ts'

// Direction from the receiving surface towards the exterior sun. Through the
// offset right crown this projects a diagonal down the front partition.
export const gallerySun=new T.Vector3(-.321,1,2.49).normalize()
export const galleryProbe=new T.Vector3(-1110,1170,4240)

export function galleryLights(){
  prepareAreaLights()
  const lights=new T.Group();lights.name='gallery.daylight'
  function aperture(name:string,x:number,y:number,z:number,w:number,h:number,
    facing:'up'|'down'|'west'|'rear'|'soffit',rgb:T.Color,radiance:number){
    const source=new T.RectAreaLight(rgb,radiance,w,h)
    source.name=name;source.position.set(x,y,z)
    if(facing==='west'){
      source.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(
        new T.Vector3(0,0,-1),new T.Vector3(0,1,0),new T.Vector3(1,0,0)))
    }else source.rotation.x={up:Math.PI/2,down:-Math.PI/2,rear:0,soffit:-Math.PI/4}[facing]
    lights.add(source)
  }
  for(const [i,bay] of hall.bays.entries()){
    const left=i===0,openSky=left?new T.Color(1,.95,.89):new T.Color(.80,.89,1)
    const start=bay.end+100,end=hall.entrance-100
    const veil=(bay.reflectorEnd+bay.reflectorStart)*.5
    const length=bay.reflectorEnd-bay.reflectorStart
    // The perforated sheet transmits part of the sky and redirects the
    // intercepted flux into the vault. Model those two paths separately.
    const sky=left?15:3.5
    for(const [a,b,through] of [
      [start,bay.reflectorStart,1],
      [bay.reflectorStart,bay.reflectorEnd,.38],
      [bay.reflectorEnd,end,1]
    ]){
      if(b-a<45)continue
      const shade=left||b>bay.reflectorEnd?1:.29
      aperture('gallery.sky',bay.axis,hall.crown+60,(a+b)/2,
        hall.slotWidth,b-a,'down',openSky,sky*through*shade)
    }
    aperture('gallery.vault.reflector',bay.axis,bay.reflectorBottom+175,veil,
      bay.reflectorWidth,length,'up',left?new T.Color(1,.97,.91):new T.Color(.90,.95,1),left?2.4:.36)
    // The first diffuse return is integrated over the physical floor area
    // of each bay. This illuminates soffits that cannot see the sky slit.
    const floorStart=left?bay.end:hall.partition.front
    aperture('gallery.floor.bounce',(.5*(bay.left+bay.right)),2,(floorStart+end)/2,
      bay.right-bay.left,end-floorStart,'up',new T.Color(1,.85,.71),left?.34:.067)
  }
  const c=hall.clerestory
  // The recessed opening looks onto a shaded courtyard at the door end.
  // Beyond the stone screen it looks onto the sunlit face of the courtyard.
  for(const [start,end,L] of [[c.start,hall.partition.front,.95],[hall.partition.front,c.end,17]]){
    aperture('gallery.clerestory',c.x-2,(c.low+c.high)/2,(start+end)/2,
      end-start,c.high-c.low,'west',new T.Color(.89,.94,1),L)
  }
  // Return from the lit concrete at the far end of the first bay, and
  // the smaller solid angle of hall light seen through the vestibule door.
  aperture('gallery.soffit.return',-3270,4540,1870,3100,1780,'soffit',new T.Color(1,.89,.76),1.45)
  aperture('gallery.door.return',hall.door.x,1480,hall.door.wall+900,hall.door.width,2150,'rear',new T.Color(1,.88,.74),.49)
  return lights
}

const metres=(n:number)=>(n/1000).toFixed(4)
const triple=(x:number,y:number,z:number)=>`vec3(${[x,y,z].map(metres).join(',')})`
const {partition,bench,door}=hall
const benchBox=`${triple(bench.x-bench.width/2,bench.height-85,bench.z-bench.depth/2)},${triple(bench.x+bench.width/2,bench.height,bench.z+bench.depth/2)}`
const partitionBox=`${triple(partition.left,0,partition.back)},${triple(partition.right,partition.height,partition.front)}`
const paths=`
varying vec3 galleryWorld;
float galleryBoxHit(vec3 p,vec3 d,vec3 lo,vec3 hi){
  vec3 inv=1./(sign(d+vec3(.000001))*max(abs(d),vec3(.00001)));
  vec3 a=(lo-p)*inv,b=(hi-p)*inv,low=min(a,b),high=max(a,b);
  float near=max(low.x,max(low.y,low.z)),far=min(high.x,min(high.y,high.z));
  return far>max(.001,near)&&near>.001?near:1e5;
}
float galleryPath(vec3 p,vec3 e){
  vec3 d=e-p;
  // The stone head above the recessed side window cuts off steep upward
  // paths while admitting a lateral wash of sky onto the partition.
  float windowFraction=1.;
  if(e.x>5.99&&p.y>${metres(hall.clerestory.high)}&&e.y<${metres(hall.clerestory.high)}){
    float edgeT=clamp((${metres(hall.clerestory.x-hall.clerestory.headDepth)}-p.x)/max(.001,d.x),.001,1.);
    float edgeZ=p.z+edgeT*d.z;
    if(edgeZ>${metres(hall.clerestory.start)}&&edgeZ<${metres(hall.clerestory.end)}){
      // Integrate the visible vertical extent of the window. Treating its
      // centre as a point would cast a sharp diagonal on the far tympanum.
      float top=(${metres(hall.clerestory.high)}-p.y*(1.-edgeT))/edgeT;
      windowFraction=.03+.97*clamp((top-${metres(hall.clerestory.low)})/${metres(hall.clerestory.high-hall.clerestory.low)},0.,1.);
    }
  }
  // The recessed end wall and the full-height west end close the lateral
  // path between bays. The doorway admits a restricted view of the hall.
  if(p.z<-.02&&e.z>0.){
    float t=-p.z/d.z;
    vec3 at=p+t*d;
    if(at.x<0.)return .02;
  }
  if(p.z<${metres(door.wall-10)}&&e.z>${metres(door.wall)}){
    float t=(${metres(door.wall)}-p.z)/d.z;
    vec3 at=p+t*d;
    if(abs(at.x-${metres(door.x)})>${metres(door.width*.5)}||at.y>${metres(door.height)})return .015;
  }
  // The mass between the two barrels cuts off a high ray between bays.
  if(p.x*e.x<0.&&p.y-d.y*p.x/d.x>${metres(hall.spring)})return .025;
  if(p.y<${metres(partition.height+20)}&&galleryBoxHit(p,d,${partitionBox})<.999)return .025;
  if(p.y<${metres(bench.height)}&&galleryBoxHit(p,d,${benchBox})<.999)return .025;
  return windowFraction;
}
float galleryVisibility(vec3 viewCentre,vec3 halfWidth,vec3 halfHeight){
  vec3 p=galleryWorld;
  mat3 back=transpose(mat3(viewMatrix));
  vec3 e=(cameraPosition+back*viewCentre)*.001;
  vec3 edge=back*(dot(halfWidth,halfWidth)>dot(halfHeight,halfHeight)?halfWidth:halfHeight)*.001;
  return .50*galleryPath(p,e)+.25*galleryPath(p,e-.67*edge)+.25*galleryPath(p,e+.67*edge);
}
`
const physical=T.ShaderChunk.lights_physical_pars_fragment.replace(
  'vec3 lightColor = rectAreaLight.color;',
  'vec3 lightColor=rectAreaLight.color*galleryVisibility(lightPos,halfWidth,halfHeight);')

// Keep one copy of the LTC and visibility integrals in the shader. Textually
// unrolling every window pane produces a very large first-use driver compile.
const areaLoop=T.ShaderChunk.lights_fragment_begin.replace(
  /#pragma unroll_loop_start\s+for \( int i = 0; i < NUM_RECT_AREA_LIGHTS; i \+\+ \) \{([^]*?)#pragma unroll_loop_end/,
  'for (int i=0;i<min(NUM_RECT_AREA_LIGHTS,galleryLoopBound);i++) {$1')

// Integrate the visibility of the bright solar disc and its narrow glazing
// halo. The roof-to-receiver separation grows towards the bottom of the wall.
// Offsetting comparison depth by the receiver's slope keeps a grazing stone
// face from shadowing itself as the filter footprint expands.
const shadowFilter=T.ShaderChunk.shadowmap_pars_fragment.replace(
  /(float getShadow\([^]*?#if defined\( SHADOWMAP_TYPE_PCF \))[^]*?(?=#elif defined\( SHADOWMAP_TYPE_PCF_SOFT \))/,
  `$1
    float gap = max(0., ${metres(hall.crown+100)}-galleryWorld.y);
    float radius = clamp(gap*.018/${gallerySun.y.toFixed(5)},.003,.36)/25.4;
    vec3 gx=dFdx(shadowCoord.xyz), gy=dFdy(shadowCoord.xyz);
    float jacobian=gx.x*gy.y-gx.y*gy.x;
    vec2 slope=abs(jacobian)>1e-12
      ?vec2(gy.y*gx.z-gx.y*gy.z,gx.x*gy.z-gy.x*gx.z)/jacobian:vec2(0.);
    shadow=0.;
    for(int sampleIndex=0;sampleIndex<32;sampleIndex++){
      float f=float(sampleIndex)+.5;
      vec2 delta=radius*sqrt(f/32.)*vec2(cos(f*2.39996323),sin(f*2.39996323));
      shadow+=texture2DCompare(shadowMap,shadowCoord.xy+delta,shadowCoord.z+dot(slope,delta))/32.;
    }
  `)

// Parallax-correct the floor's specular lookup against the major surfaces.
// The cubemap contains the actual photographed doors, bench and wall colour.
const floorReflection=`
  vec3 q=galleryWorld,d=reflectVec;
  float t=1e5;
  if(d.z<-.0001){
    float west=-q.z/d.z;
    if(west>0.&&(q+west*d).x<0.)t=min(t,west);
    float east=(${metres(hall.rightEnd)}-q.z)/d.z;
    if(east>0.)t=min(t,east);
  }
  if(abs(d.x)>.0001){
    float side=((d.x>0.?${metres(hall.right)}:${metres(hall.left)})-q.x)/d.x;
    if(side>0.)t=min(t,side);
  }
  if(d.y>.001)t=min(t,(${metres(hall.crown)}-q.y)/d.y);
  t=min(t,galleryBoxHit(q,d,${partitionBox}));
  t=min(t,galleryBoxHit(q,d,${benchBox}));
  if(t<90.)reflectVec=normalize(q+t*d-${triple(galleryProbe.x,galleryProbe.y,galleryProbe.z)});
`
export function applyGalleryLight(group:T.Group){
  const seen=new Set<T.MeshStandardMaterial>()
  group.traverse(object=>{
    if(!(object instanceof T.Mesh))return
    for(const material of Array.isArray(object.material)?object.material:[object.material]){
      if(!(material instanceof T.MeshStandardMaterial)||seen.has(material))continue
      seen.add(material)
      const previous=material.onBeforeCompile,key=material.customProgramCacheKey()
      const floor=material.name==='gallery.floor'
      material.onBeforeCompile=function(shader,renderer){
        previous.call(this,shader,renderer)
        shader.uniforms.galleryLoopBound={value:64}
        shader.fragmentShader='uniform int galleryLoopBound;\n'+shader.fragmentShader
        shader.vertexShader='varying vec3 galleryWorld;\n'+shader.vertexShader.replace('#include <project_vertex>',
          '#include <project_vertex>\ngalleryWorld=(modelMatrix*vec4(transformed,1.)).xyz*.001;')
        let env=T.ShaderChunk.envmap_physical_pars_fragment.replace(
          'return PI * envMapColor.rgb * envMapIntensity;', 'return .24*PI*envMapColor.rgb*envMapIntensity;')
        if(floor)env=env.replace('reflectVec = inverseTransformDirection( reflectVec, viewMatrix );',
          'reflectVec = inverseTransformDirection( reflectVec, viewMatrix );\n'+floorReflection)
        shader.fragmentShader=shader.fragmentShader.replace('#include <lights_physical_pars_fragment>',physical)
          .replace('#include <lights_fragment_begin>',areaLoop)
          .replace('#include <shadowmap_pars_fragment>',shadowFilter)
          .replace('#include <envmap_physical_pars_fragment>',env)
          .replace('#include <common>','#include <common>\n'+paths)
      }
      material.customProgramCacheKey=()=>key+'.gallery.'+(floor?'floor':'surface')
      material.needsUpdate=true
    }
  })
}
