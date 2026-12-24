import * as T from 'three'
import {GLTFLoader,type GLTFParser} from 'three/examples/jsm/loaders/GLTFLoader.js'
import {gunzipSync,unzlibSync} from 'three/examples/jsm/libs/fflate.module.js'
import {frames,initial,sub,type V} from '../optics.ts'
import {marker} from './model.ts'
import {sceneryLoading} from './photographic.ts'
import {applyPupilReflection,applyWallLight} from './weighbridge-window-light.ts'
import {takeEmbeddedOffice} from '../embedded-asset.ts'

// Visible points surveyed on the packed Blender layout, in workbench mm.
export const weighbridgeMarks={
  sphere:[-1275.7688,1124.5232,1363.6320] as V,
  cylinder:[-729.7339,792.2488,746.5749] as V,
  arch:[1680.7251,1356.4492,-11684.1040] as V,
}

// Blender places its camera at the entrance pupil. The workbench moves its
// entire body about a tripod pivot and then moves the front standard.
function view(name:string,pupil:V,aim:V,point:V,aperture:number,rise:number){
  const [x,y,z]=sub(aim,pupil)
  const pitch=Math.atan2(y,Math.hypot(x,z))*180/Math.PI
  const yaw=Math.atan2(-x,-z)*180/Math.PI
  const rig=initial()
  Object.assign(rig,{pitch,yaw})
  rig.front.rise=rise
  const station=sub(pupil,frames(rig).lens.o)
  return {name,station,pitch,yaw,rise,point,aperture}
}
export const weighbridgeFramings={
  wide90:view('从门口看全屋',[200,1400,4630],[-490,1400,460],weighbridgeMarks.cylinder,22,-7.8),
  standard150:view('隔窗看磅台和仓房',[-1050,1780,2060],[-290,700,-5100],[1549.9996,-145,-8699.2445],22,-5.52),
  long210:view('秤梁与磅单',[-930,1570,3090],[-1020,980,1100],[-1236.2959,1180.0079,1281.1366],32,0),
}
export const weighbridgeDesk=view('窗下的记录桌',[1310,1430,4020],[0,540,720],[-710.6454,792.3389,807.2744],32,0)
// The earlier off-axis inspection can still be recalled from its original tripod.
export const previousDoorway=view('从门边斜拍秤架',[910,1650,4010],[-550,1650,0],weighbridgeMarks.sphere,22,-12)

const castingEdge:V=[-1250,858,1310]
export const castingStudy={
  castOrigin210:view('秤架亮边 · 原位',[-930,1570,3090],castingEdge,castingEdge,32,0),
  castShift210:view('秤架亮边 · 向右横移 50 cm',[-430,1570,3090],castingEdge,castingEdge,32,0),
}

export function weighbridge(){
  const group=new T.Group()
  group.name='Weighbridge office'
  for(const key of ['sphere','cylinder','arch'] as const)marker(group,key,...weighbridgeMarks[key])
  return group
}

// The high-precision light maps share the ordinary glTF UVs. Decode the
// scene-linear RGB half values without an intermediate 8-bit image or canvas.
type BakedMap={bufferView:number;width:number;height:number;encoding?:string}

export function bakedLightTexture(packed:ArrayBuffer,width:number,height:number,encoding?:string){
  return radianceTexture(unzlibSync(new Uint8Array(packed)),width,height,encoding)
}

function radianceTexture(bytes:Uint8Array,width:number,height:number,encoding?:string){
  if(bytes.byteLength!==width*height*6)throw new Error('地磅房光照贴图尺寸不符')
  const rgba=new Uint16Array(width*height*4)
  if(encoding==='green-gradient16-zigzag-planes'){
    // The horizontal difference is predicted from the row above. The typed
    // arrays wrap at 16 bits, including subnormals and signed differences.
    const samples=width*height*3
    const row=new Uint16Array(width*3),pixel=new Uint16Array(3)
    let src=0,dst=0
    for(let y=0;y<height;y++){
      pixel.fill(0)
      for(let column=0;column<row.length;){
        for(let c=0;c<3;c++,column++,src++){
          const code=(bytes[src]<<8)|bytes[samples+src]
          row[column]+=(code>>>1)^-(code&1)
          pixel[c]+=row[column]
        }
        rgba[dst++]=pixel[0]+pixel[1]
        rgba[dst++]=pixel[0]
        rgba[dst++]=pixel[0]+pixel[2]
        rgba[dst++]=0x3c00
      }
    }
  }else if(encoding==='delta-zigzag16be-planes'){
    // Adjacent half-float bit patterns rarely differ by much. Restore their
    // exact bits, resetting the three independent predictors at each row.
    const samples=width*height*3
    let src=0,dst=0
    const previous=new Uint16Array(3)
    for(let y=0;y<height;y++){
      previous.fill(0)
      for(let x=0;x<width;x++){
        for(let c=0;c<3;c++,src++){
          const code=(bytes[src]<<8)|bytes[samples+src]
          previous[c]+=(code>>>1)^-(code&1)
          rgba[dst++]=previous[c]
        }
        rgba[dst++]=0x3c00
      }
    }
  }else if(encoding==null){
    const rgb=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength)
    for(let src=0,dst=0;src<bytes.length;src+=6,dst+=4){
      rgba[dst]=rgb.getUint16(src,true)
      rgba[dst+1]=rgb.getUint16(src+2,true)
      rgba[dst+2]=rgb.getUint16(src+4,true)
      rgba[dst+3]=0x3c00
    }
  }else{
    throw new Error('无法读取地磅房光照贴图的编码')
  }
  const map=new T.DataTexture(rgba,width,height,T.RGBAFormat,T.HalfFloatType)
  map.colorSpace=T.LinearSRGBColorSpace
  map.flipY=false
  map.generateMipmaps=true
  map.minFilter=T.LinearMipmapLinearFilter
  map.magFilter=T.LinearFilter
  map.anisotropy=8
  map.needsUpdate=true
  return map
}

async function inflate(buffer:ArrayBuffer,format:'gzip'|'deflate'):Promise<ArrayBuffer>{
  if(typeof DecompressionStream==='function'){
    const stream=new Blob([buffer]).stream().pipeThrough(new DecompressionStream(format))
    return new Response(stream).arrayBuffer()
  }
  const decode=format==='gzip'?gunzipSync:unzlibSync
  return new Uint8Array(decode(new Uint8Array(buffer))).buffer
}

function bakedMaps(parser:GLTFParser){
  const maps=new Map<number,BakedMap>()
  for(const material of parser.json.materials){
    const half=material.extras?.bakedRadianceHalf
    if(half)maps.set(material.pbrMetallicRoughness.baseColorTexture.index,half)
  }
  return {name:'Weighbridge baked radiance',loadTexture(index:number){
    const half=maps.get(index)
    if(!half)return null
    return parser.getDependency('bufferView',half.bufferView).then(async(data:ArrayBuffer)=>{
      const unpacked=await inflate(data,'deflate')
      return radianceTexture(new Uint8Array(unpacked),half.width,half.height,half.encoding)
    })
  }}
}

// Each tile is a 192 px face with a two-pixel guard. Its axes match the
// local Cycles capture at the door. Both sides use the incident viewing ray.
const glazingDirections=`
  uniform sampler2D officeReflection;
  uniform float officeReflectionScale;
  varying vec3 glassPosition;
  vec3 reflectedOffice(vec3 d) {
    vec3 a=abs(d);
    vec2 p;
    float face;
    if(a.x>=a.y && a.x>=a.z){
      face=d.x>0.0?0.0:1.0;
      p=vec2(d.x>0.0?d.z:-d.z,d.y)/a.x;
    }else if(a.y>=a.z){
      face=d.y>0.0?2.0:3.0;
      p=vec2(d.x,d.y>0.0?d.z:-d.z)/a.y;
    }else{
      face=d.z>0.0?4.0:5.0;
      p=vec2(d.z>0.0?-d.x:d.x,d.y)/a.z;
    }
    vec2 uv=(2.0+192.0*(vec2(.5)+vec2(.5,-.5)*p))/196.0;
    return texture2D(officeReflection,vec2((face+uv.x)/6.0,uv.y)).rgb*officeReflectionScale;
  }
`

async function installDoorGlazing(material:T.MeshBasicMaterial,parser:GLTFParser){
  const capture=material.userData.doorReflection
  const texture:T.Texture=await parser.getDependency('texture',capture.texture)
  texture.colorSpace=T.SRGBColorSpace
  texture.generateMipmaps=false
  texture.minFilter=T.LinearFilter
  texture.needsUpdate=true
  material.depthWrite=false
  material.forceSinglePass=true
  material.onBeforeCompile=shader=>{
    shader.uniforms.officeReflection={value:texture}
    shader.uniforms.officeReflectionScale={value:capture.scale}
    shader.vertexShader=shader.vertexShader
      .replace('#include <common>','#include <common>\nvarying vec3 glassPosition;')
      .replace('#include <worldpos_vertex>','#include <worldpos_vertex>\nglassPosition=(modelMatrix*vec4(transformed,1.0)).xyz;')
    shader.fragmentShader=shader.fragmentShader
      .replace('#include <common>','#include <common>\n'+glazingDirections)
      .replace('#include <opaque_fragment>',`
        vec3 viewToEye=normalize(cameraPosition-glassPosition);
        vec3 pane=normalize(cross(dFdx(glassPosition),dFdy(glassPosition)));
        float f0=pow((1.47-1.0)/(1.47+1.0),2.0);
        float f=f0+(1.0-f0)*pow(1.0-clamp(abs(dot(pane,viewToEye)),0.0,1.0),5.0);
        // Multiple internal reflections of a thin parallel plate.
        diffuseColor.a=2.0*f/(1.0+f);
        outgoingLight=reflectedOffice(reflect(-viewToEye,pane));
        #include <opaque_fragment>
      `)
  }
  material.customProgramCacheKey=()=> 'weighbridge-door-glass'
  material.addEventListener('dispose',()=>texture.dispose())
}

// Initialise the geometry codec only when the office is requested. A local
// file can still be opened in browsers which disable WebAssembly by policy.
export async function officeModelLoader(){
  const loader=new GLTFLoader(new T.LoadingManager())
  try{
    const {MeshoptDecoder}=await import('meshoptimizer/meshopt_decoder.module.js')
    if(MeshoptDecoder.supported){
      await MeshoptDecoder.ready
      return loader.setMeshoptDecoder(MeshoptDecoder)
    }
  }catch{ /* A content policy can also reject WebAssembly compilation. */ }
  const {MeshoptDecoder}=await import('meshoptimizer/meshopt_decoder_reference.js')
  return loader.setMeshoptDecoder({...MeshoptDecoder,
    useWorkers(count){if(count)throw new Error('The JavaScript mesh decoder runs on the calling thread')},
    async decodeGltfBufferAsync(count,size,source,mode,filter){
      const decoded=new Uint8Array(count*size)
      MeshoptDecoder.decodeGltfBuffer(decoded,count,size,source,mode,filter)
      return decoded
    }
  })
}

// The original colour attribute contained 16-bit values and a small set of
// independently measured float triples. Expand once, before either camera
// uploads the geometry, so both see the exact same values as the old asset.
export function restoreMeasuredVertexLight(geometry:T.BufferGeometry,bytes:ArrayBuffer,count:number){
  const old=geometry.getAttribute('color')
  if(!old?.normalized||old.itemSize!==3||bytes.byteLength!==count*16)throw new Error('地磅房顶点光照数据不完整')
  const rgb=new Float32Array(old.count*3)
  for(let i=0;i<old.count;i++){
    rgb[i*3]=old.getX(i)
    rgb[i*3+1]=old.getY(i)
    rgb[i*3+2]=old.getZ(i)
  }
  const patches=new DataView(bytes)
  for(let at=0;at<bytes.byteLength;at+=16){
    const i=patches.getUint32(at,true)
    if(i>=old.count)throw new Error('地磅房顶点光照序号越界')
    for(let c=0;c<3;c++)rgb[i*3+c]=patches.getFloat32(at+4+c*4,true)
  }
  geometry.setAttribute('color',new T.BufferAttribute(rgb,3))
}

async function officeFile(){
  const prepared=await takeEmbeddedOffice()
  if(prepared)return prepared
  const loader=new T.FileLoader(sceneryLoading).setResponseType('arraybuffer')
  const source=await loader.loadAsync('./scenery/weighbridge.glb') as ArrayBuffer
  const signature=new Uint8Array(source,0,2)
  return signature[0]===0x1f&&signature[1]===0x8b?inflate(source,'gzip'):source
}

export async function loadWeighbridge(){
  const [buffer,modelLoader]=await Promise.all([officeFile(),officeModelLoader()])
  // Only the outer GLB is a scenery asset. Embedded images have GLTFLoader's
  // private blob URLs, including in the file:// edition.
  // The compatibility thumbnails are for generic glTF viewers. Only the
  // full-precision baked maps are needed here, including on the phone.
  const {scene,parser}=await modelLoader.register(bakedMaps).parseAsync(buffer,'')
  // GLTFLoader can resolve a material with a null map after an image
  // decoding error. Reject the incomplete model instead of showing white
  // boards, silently losing the shadows and allowing a bad exposure.
  for(const [i,item] of parser.json.materials.entries()){
    if(!item.pbrMetallicRoughness?.baseColorTexture)continue
    const material=await parser.getDependency('material',i)
    if(!material.map)throw Error('地磅房贴图解码失败 '+item.name)
  }
  scene.scale.multiplyScalar(1000)
  const materials=new Set<T.MeshBasicMaterial>()
  const calibrated=new Set<T.BufferGeometry>()
  scene.traverse(object=>{
    if(!(object instanceof T.Mesh))return
    if(object.geometry.userData.floatVertexLight)calibrated.add(object.geometry)
    for(const material of Array.isArray(object.material)?object.material:[object.material]){
      if(material instanceof T.MeshBasicMaterial)materials.add(material)
    }
  })
  const vertexLight=Array.from(calibrated,async geometry=>{
    const patch=geometry.userData.floatVertexLight
    restoreMeasuredVertexLight(geometry,await parser.getDependency('bufferView',patch.bufferView),patch.count)
  })
  const surfaces=Array.from(materials,async material=>{
    if(material.userData.doorReflection){
      await installDoorGlazing(material,parser)
    }else if(material.userData.pupilReflection){
      if(material.map)material.map.anisotropy=8
      await applyPupilReflection(material,parser,material.userData.pupilReflection)
    }else if(material.map&&material.userData.fixedDaylight){
      material.map.anisotropy=8
      await applyWallLight(material,parser,material.userData.westWindowLight,material.userData.fixedDaylight)
    }else if(material.map&&material.userData.bakedRadianceHalf){
      // GLTFLoader tags all base-colour maps as sRGB during material assembly.
      material.map.colorSpace=T.LinearSRGBColorSpace
      if(material.userData.westWindowLight)await applyWallLight(material,parser,material.userData.westWindowLight)
    }else{
      if(material.map)material.map.anisotropy=8
      const scale=material.userData.bakedRadianceScale
      if(typeof scale==='number')material.color.multiplyScalar(scale)
    }
  })
  await Promise.all([...vertexLight,...surfaces])
  return scene
}
