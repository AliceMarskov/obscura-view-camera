import * as T from 'three'
import {sceneryTexture} from './photographic.ts'

function hash(x:number,y:number) {
  let n=Math.imul(x,374761393)+Math.imul(y,668265263)
  n=Math.imul(n^(n>>>13),1274126177)
  return ((n^(n>>>16))>>>0)/4294967296
}
function noise(x:number,y:number) {
  const i=Math.floor(x),j=Math.floor(y)
  const a=x-i,b=y-j, u=a*a*(3-2*a),v=b*b*(3-2*b)
  return (hash(i,j)*(1-u)+hash(i+1,j)*u)*(1-v)+(hash(i,j+1)*(1-u)+hash(i+1,j+1)*u)*v
}
function texture(bytes:Uint8Array,w:number,h:number,srgb=false) {
  const map=new T.DataTexture(bytes,w,h)
  if(srgb)map.colorSpace=T.SRGBColorSpace
  map.wrapS=map.wrapT=T.RepeatWrapping;map.generateMipmaps=true
  map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter;map.anisotropy=8
  map.needsUpdate=true
  return map
}

/** A plain weave with irregular yarn widths, alternating over/under and a
 * separate height signal. The physical UV scale fixes the size of a thread. */
export function lampLinen(color:number,tile:[number,number]){
  const size=256,height=new Uint8Array(size*size*4)
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const u=x/size,v=y/size
    const a=u*47+.11*Math.sin(v*Math.PI*4)+.08*Math.sin(v*Math.PI*14)
    const b=v*39+.08*Math.sin(u*Math.PI*6)+.05*Math.sin(u*Math.PI*16)
    const warp=Math.sin(Math.PI*(a-Math.floor(a)))
    const weft=Math.sin(Math.PI*(b-Math.floor(b)))
    const even=(Math.floor(a)+Math.floor(b))%2===0
    const yarn=even?warp*(.66+.34*weft):weft*(.66+.34*warp)
    const nap=hash(x,y)-.5
    const i=4*(x+size*y)
    const h=Math.round(80+118*yarn+10*nap)
    height[i]=height[i+1]=height[i+2]=h;height[i+3]=255
  }
  const map=sceneryTexture('lamp-workcloth.webp',960)
  map.wrapS=map.wrapT=T.MirroredRepeatWrapping
  map.repeat.set(tile[0]/90,tile[1]/90)
  const tint=new T.Color(color).multiply(new T.Color(2.65,3.15,4.15))
  const material=new T.MeshStandardMaterial({color:tint,map,bumpMap:texture(height,size,size),
    bumpScale:.12,roughness:.96})
  material.userData.tile=tile
  return material
}

/** Isolated craze lines and their few branches. They belong to the old
 * glaze, run continuously round the shell and never modulate the lighting. */
function glazeLines(w:number,h:number,interior:boolean){
  const mask=new Uint8Array(w*h)
  for(let i=0;i<(interior?35:15);i++){
    const u=hash(i,113),v=.04+hash(i,298)*.67
    const strength=interior?26+hash(i,190)*35:14+hash(i,309)*22
    const draw=(x:number,y:number,angle:number,length:number,seed:number,weight:number)=>{
      for(let step=0;step<length;step++){
        angle+=(noise(seed,step*.065)-.5)*.15+(hash(seed,step)-.5)*.25
        x+=.65*Math.cos(angle);y+=.65*Math.sin(angle)
        const j=Math.floor(y)
        if(j<1||j>=h-2)break
        const k=Math.floor(x),a=x-k,b=y-j
        for(let m=0;m<2;m++)for(let n=0;n<2;n++){
          const column=(w+(k+n)%w)%w,offset=(j+m)*w+column
          const coverage=(n?a:1-a)*(m?b:1-b)*weight
          mask[offset]=Math.max(mask[offset],coverage)
        }
        if(step<length-12&&step%41===23&&seed<100){
          draw(x,y,angle+(hash(seed,step+31)<.5?-.86:.75),
            Math.floor(length*.31),seed+100,weight*.64)
        }
      }
    }
    draw(u*w,v*h,hash(i,67)*Math.PI*2,Math.round(30+hash(i,39)*103),i,strength)
  }
  return mask
}

/** Handled areas lose glaze at the rolled rim. The broad field keeps the
 * reflection of the room; deep chips expose a rough, brown ferrous layer. */
export function lampEnamel(interior:boolean){
  const w=1536,h=384,color=new Uint8Array(w*h*4),rough=new Uint8Array(w*h*4)
  const base=interior?[199,187,160]:[46,74,57]
  const lines=glazeLines(w,h,interior)
  const scars=[[.11,.019,.016,.028],[.183,.008,.005,.011],[.295,.016,.013,.024],
    [.44,.006,.038,.017],[.46,.014,.006,.020],[.632,.017,.009,.022],[.793,.012,.019,.022],
    [.86,.011,.006,.018],[.035,.012,.008,.017],[.376,.141,.009,.005],[.58,.29,.007,.002]]
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const u=x/w, v=interior?1-y/(h-1):y/(h-1)
    const cloud=noise(u*24,v*6)-.5,grain=hash(x,y)-.5,pit=noise(u*530,v*218)
    const fine=noise(u*113,v*33)-.5
    const stain=interior?Math.max(0,.49-noise(u*14,v*4+3))*(13+26*Math.max(0,-fine)):0
    let wear=0
    for(const [cx,cy,rx,ry] of scars){
      const dx=(u-cx)/rx,dy=(v-cy)/ry
      if(Math.abs(dx)<1.5&&Math.abs(dy)<1.5)wear=Math.max(wear,1.0-dx*dx-dy*dy+(pit-.5)*1.3)
    }
    const chippedRim=v<.008+Math.max(0,cloud)*.011&&noise(u*181,v*144)>.59
    const chip=chippedRim?Math.max(.82,Math.min(1,wear*4)):Math.min(1,wear*4)
    const hair=lines[Math.min(h-1,Math.round(v*(h-1)))*w+x]
    const speck=(interior && hash(x+7,y+5)>.987 && pit>.51)?19:0
    const variation=cloud*13+fine*8+grain*5+(pit-.5)*5-stain-hair-speck
    const i=4*(x+w*y)
    for(let c=0;c<3;c++){
      const oxide=[93,65,41][c]+pit*15
      color[i+c]=(base[c]+variation)*(1-chip)+oxide*chip
    }
    color[i+3]=255
    const r=Math.round((interior?109:45)+41*cloud+10*grain+121*chip+hair*.5+stain)
    rough[i]=rough[i+1]=rough[i+2]=r;rough[i+3]=255
  }
  const glaze=new T.MeshPhysicalMaterial({map:texture(color,w,h,true),roughnessMap:texture(rough,w,h),
    roughness:1,metalness:.035,clearcoat:.45,clearcoatRoughness:interior?.25:.105,side:T.DoubleSide})
  glaze.name=interior?'lamp.enamel.ivory':'lamp.enamel.green'
  return glaze
}

function glassSkin(opal:boolean){
  const w=512,h=320,rough=new Uint8Array(w*h*4),albedo=new Uint8Array(w*h*4),height=new Uint8Array(w*h*4)
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
    const u=i/w,v=j/h,grain=hash(i,j)-.5
    const dust=noise(u*27,v*11)*.62+noise(u*136,v*64)*.38
    const foot=Math.max(0,1-v*5),lip=Math.max(0,(v-.75)*4)
    const grime=Math.max(0,(dust-.47)*2.9)*(opal?lip:foot+.22)
    const speck=grain>.44?Math.max(0,(dust-.44)*3.1):0
    const offset=(j*w+i)*4
    const r=(opal?44:10)+dust*17+grime*76+speck*14
    rough[offset]=rough[offset+1]=rough[offset+2]=r;rough[offset+3]=255
    // Shallow flow marks from the mould gently disrupt the reflected sash.
    const ripple=10*Math.sin(2*Math.PI*(u*13+.6*v))+7*Math.sin(2*Math.PI*(u*27-v*.9))
    const skin=124+ripple+23*(noise(u*98,v*41)-.5)+6*speck
    height[offset]=height[offset+1]=height[offset+2]=skin;height[offset+3]=255
    for(let c=0;c<3;c++)albedo[offset+c]=248-((opal?38:27)+c*6)*(grime+speck*.33)
    albedo[offset+3]=255
  }
  return {map:texture(albedo,w,h,true),roughnessMap:texture(rough,w,h),roughness:1,
    bumpMap:texture(height,w,h),bumpScale:opal?.38:.51}
}

export function lampOpalGlass(){
  const glass=new T.MeshPhysicalMaterial({...glassSkin(true),color:0xc1c8c3,ior:1.49,clearcoat:.18,
    clearcoatRoughness:.12})
  glass.name='lamp.opal-glass'
  return glass
}

/** Thin-wall approximation for the shallow fluted shell. An effective path
 * through both walls displaces the real scene background; finite pigment
 * absorption tints that transmitted light while the reflected sash stays neutral. */
export function lampSmokeGlass(){
  const m=new T.MeshPhysicalMaterial({...glassSkin(false),color:0xe7e5dc,ior:1.51,
    transmission:.935,thickness:7.6,attenuationDistance:34,attenuationColor:0xb8b8a5,
    transparent:true,opacity:.995})
  // On a dark curtain even a small white diffuse term makes a transparent
  // shade look solid. Most of the untransmitted base light is absorbed by
  // smoke glass. Weathered patches near its foot scatter a little of it.
  const transmission=T.ShaderChunk.transmission_fragment.replace(
    'totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );',
    `float haze=.035+.48*smoothstep(.11,.42,roughnessFactor);
     totalDiffuse=mix(totalDiffuse*haze,transmitted.rgb,material.transmission);`)
  m.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <transmission_fragment>',transmission)
  }
  m.name='lamp.smoke-glass'
  m.customProgramCacheKey=()=>'smoked-glass-absorption'
  return m
}
