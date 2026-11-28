import * as T from 'three'
import {sceneryTexture} from './photographic.ts'

// The cut-face image supplies mineral colour. Millimetre coordinates keep
// pores, form ties and tool marks the same size when the lens is changed.
function stock(filename:string) {
  const texture=sceneryTexture(filename)
  texture.wrapS=texture.wrapT=T.MirroredRepeatWrapping
  texture.anisotropy=8
  return texture
}

const surfaceVaryings='varying vec3 galleryPosition, galleryNormal; varying vec2 galleryUV;'
const geology=`
  float galleryHash(vec2 c){
    vec3 h=fract(vec3(c.x,c.y,c.x)*vec3(.1031,.1030,.0973));
    h+=dot(h,h.yzx+33.33);
    return fract((h.x+h.y)*h.z);
  }
  float galleryNoise(vec2 p){
    vec2 c=floor(p),f=fract(p);f=f*f*(3.-2.*f);
    return mix(mix(galleryHash(c),galleryHash(c+vec2(1.,0.)),f.x),
               mix(galleryHash(c+vec2(0.,1.)),galleryHash(c+vec2(1.)),f.x),f.y);
  }
  vec2 stoneSection(vec3 p,vec3 n){
    vec3 a=abs(n);
    if(a.y>max(a.x,a.z))return p.xz;
    return a.x>a.z?p.zy:p.xy;
  }
  float mineralLuma(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}
  vec3 galleryRelief(vec3 position,vec3 base,vec2 heightGradient,float side){
    // World/view units and height are both mm. Keeping the length of the
    // screen derivatives makes the same cavity respond identically at 1×/4×.
    vec3 a=dFdx(position),b=dFdy(position),rx=cross(b,base),ry=cross(base,a);
    float determinant=dot(a,rx)*side;
    vec3 gradient=sign(determinant)*(heightGradient.x*rx+heightGradient.y*ry);
    return normalize(max(.000001,abs(determinant))*base-gradient);
  }
`

type FragmentFinish={map:string;roughness:string;bump:string;hasCut?:boolean}
function finish(material:T.MeshStandardMaterial,name:string,fragment:FragmentFinish){
  material.name='gallery.'+name
  material.onBeforeCompile=shader=>{
    const cutVarying=fragment.hasCut?'varying vec2 stoneOffset;':''
    const cutAttribute=fragment.hasCut?'attribute vec2 galleryCut;':''
    shader.vertexShader=surfaceVaryings+cutAttribute+cutVarying+'\n'+shader.vertexShader.replace('#include <project_vertex>',`
      #include <project_vertex>
      galleryPosition=(modelMatrix*vec4(transformed,1.)).xyz;
      galleryNormal=normalize(mat3(modelMatrix)*objectNormal);
      galleryUV=uv;
      ${fragment.hasCut?'stoneOffset=galleryCut;':''}
    `)
    shader.fragmentShader=surfaceVaryings+cutVarying+'\n'+geology+'\n'+shader.fragmentShader
    shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',fragment.map)
    shader.fragmentShader=shader.fragmentShader.replace('#include <roughnessmap_fragment>',
      '#include <roughnessmap_fragment>\n'+fragment.roughness)
    shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_maps>',`
      normal=galleryRelief(-vViewPosition,normal,${fragment.bump},faceDirection);
    `)
  }
  material.customProgramCacheKey=()=>'gallery.'+name+'.surface1'
  return material
}

function travertine(map:T.Texture,floor:boolean){
  // Open cavities in the wall stone retain their rough broken interior.
  // Floor slabs have been filled and honed: the pores keep some colour and
  // interrupt the reflected light, but their actual relief is much shallower.
  const mat=new T.MeshStandardMaterial({map,color:floor?0xb1a494:0xc7b39a,roughness:floor?.25:.74})
  mat.userData.finish=floor?'honed and filled':'honed, open-pore'
  return finish(mat,floor?'floor':'wall',{
    hasCut:true,
    map:`
      vec2 cut=stoneSection(galleryPosition,normalize(galleryNormal))+stoneOffset;
      vec2 uv=cut/vec2(1580.,970.);
      vec3 mineral=texture2D(map,uv).rgb;
      float tone=mineralLuma(mineral);
      vec2 closeCell=cut/vec2(13.4,8.9),id=floor(closeCell);
      float seed=galleryHash(id);
      vec2 centre=.28+.44*vec2(galleryHash(id+7.),galleryHash(id+21.));
      vec2 radii=vec2(.5+2.1*seed,.27+.82*galleryHash(id+8.));
      float dist=length((fract(closeCell)-centre)*vec2(13.4,8.9)/radii);
      float width=max(.17,fwidth(dist));
      float mouth=(1.-smoothstep(.77-width,1.+width,dist))*smoothstep(.55,.85,seed);
      mouth*=1.-smoothstep(1.3,4.8,max(fwidth(cut.x),fwidth(cut.y)));
      float mineralPore=1.-smoothstep(.23,.57,tone);
      float pores=clamp(mineralPore+.68*mouth,0.,1.);
      float band=galleryNoise(cut/vec2(1480.,116.)+vec2(83.,45.));
      float block=galleryHash(stoneOffset+28.);
      float reflectance=clamp(pow(max(.04,tone)/.59,${floor?'1.62':'1.38'}),.24,1.60);
      vec3 mineralHue=clamp(mineral/max(.06,tone),vec3(.75),vec3(1.23));
      diffuseColor.rgb*=reflectance*mix(vec3(1.),mineralHue,.27)
        *mix(.94,1.055,band)*(1.-${floor?'.22':'.38'}*mouth);
      diffuseColor.rgb*=mix(vec3(.86,.88,.92),vec3(1.13,1.10,1.08),block);
      // Sample the wall at the adjacent point on each film-pixel ray.
      // A forward difference avoids 2×2 derivative blocks on a magnified print.
      vec2 sampleStepX=dFdx(uv),sampleStepY=dFdy(uv);
      vec2 neighbor=vec2(mineralLuma(texture2D(map,uv+sampleStepX).rgb),
                         mineralLuma(texture2D(map,uv+sampleStepY).rgb));
      vec2 adjHeight=.62*neighbor-.86*(1.-smoothstep(vec2(.23),vec2(.57),neighbor));
      vec2 stoneGradient=${floor?'.38':'1.4'}*(adjHeight-vec2(.62*tone-.86*mineralPore)
                         -.38*vec2(dFdx(mouth),dFdy(mouth)));
    `,
    roughness:`roughnessFactor=clamp(roughnessFactor+${floor?'.23':'.16'}*pores+.05*(band-.5),.18,.97);`,
    bump:'stoneGradient'
  })
}

function shutteredConcrete(map:T.Texture){
  const mat=new T.MeshStandardMaterial({color:0xa19a8e,map,roughness:.85})
  return finish(mat,'vault',{
    map:`
      // Unwrapped coordinates follow the arch in metres, independent of
      // how finely the curved shell was triangulated.
      vec2 p=galleryUV*1000.;
      float row=floor(p.x/1200.);
      vec2 form=p+vec2(0.,mod(row,2.)*550.);
      vec2 panel=floor(form/vec2(1200.,2400.));
      vec2 within=fract(form/vec2(1200.,2400.));
      vec2 seam=min(within,1.-within)*vec2(1200.,2400.);
      vec2 halfPixel=max(vec2(.5),.5*fwidth(p));
      // Integrate each narrow join across the film pixel. A point sample of
      // the longitudinal join breaks into dashes towards the far wall.
      vec2 cover=clamp((seam+1.65+halfPixel)/(2.*halfPixel),0.,1.)
                -clamp((seam-1.65+halfPixel)/(2.*halfPixel),0.,1.);
      float joint=max(cover.x,cover.y);
      float board=galleryHash(panel+3.);
      vec2 timberUV=p/vec2(2280.,1520.)+vec2(board,2.5*galleryHash(panel));
      float grain=mineralLuma(texture2D(map,timberUV).rgb);
      // Bleed water and form oil leave broad cloudy patches; finer streaks
      // follow the form board, stopping where the next pour met it.
      vec2 pour=p+vec2(185.,421.)*board;
      float cloud=galleryNoise(pour/vec2(410.,576.)+2.);
      float streak=galleryNoise(pour/vec2(92.,320.)+cloud*1.7);
      float fleck=galleryNoise(pour/vec2(34.,70.)+2.1*streak+15.);
      float footprint=2.*max(halfPixel.x,halfPixel.y);
      fleck=mix(fleck,.5,smoothstep(21.,76.,footprint));
      vec2 tie=(fract((form+vec2(165.,260.))/vec2(600.,1200.))-.5)*vec2(600.,1200.);
      float radius=length(tie),edge=min(24.,max(.8,.5*footprint));
      float resolved=1.-smoothstep(11.,47.,footprint);
      float plug=(1.-smoothstep(11.3-edge,11.3+edge,radius))*resolved;
      float rim=clamp((radius-10.5+edge)/(2.*edge),0.,1.)
               -clamp((radius-13.0+edge)/(2.*edge),0.,1.);
      float ring=rim*resolved;
      float tone=.99+.13*(board-.5)+.16*(cloud-.5)+.13*(streak-.5)
        +.10*(fleck-.5)+1.86*(grain-.35)-.20*joint-.17*plug-.18*ring;
      diffuseColor.rgb*=tone*mix(vec3(.977,.993,1.018),vec3(1.026,1.005,.981),cloud);
      float cementHeight=.65*grain+.20*fleck-.65*joint-.50*plug-.55*ring;
    `,
    roughness:'roughnessFactor=clamp(roughnessFactor+.10*(fleck-.5)+.09*ring,.68,.98);',
    bump:'vec2(dFdx(cementHeight),dFdy(cementHeight))'
  })
}

function oiledWood(map:T.Texture,vertical:boolean){
  const mat=new T.MeshStandardMaterial({color:0x65452e,map,roughness:.43})
  return finish(mat,vertical?'woodLeg':'wood',{
    map:`
      vec3 n=abs(normalize(galleryNormal)),p=galleryPosition;
      vec2 timber=${vertical?'vec2(n.x>n.z?p.z:p.x,p.y)':'vec2(n.y>n.z?p.z:p.y,p.x)'};
      vec2 grainUV=timber/vec2(226.,810.);
      float fibre=mineralLuma(texture2D(map,grainUV).rgb);
      float summer=galleryNoise(timber/vec2(21.,480.)+1.3);
      float cut=clamp(.96+.97*(fibre-.36)+.23*(summer-.5),.54,1.42);
      diffuseColor.rgb*=vec3(cut,cut*(.98+.04*summer),cut*(.96+.06*summer));
      float woodHeight=.22*fibre+.07*summer;
    `,
    roughness:'roughnessFactor+=.12*(summer-.5);',
    bump:'vec2(dFdx(woodHeight),dFdy(woodHeight))'
  })
}

export function galleryMaterials(){
  const travertineStock=stock('gallery-travertine.webp'),boardStock=stock('coast-cedar.webp')
  const hardware=(name:string,color:number,roughness:number,metalness:number)=>{
    const mat=new T.MeshStandardMaterial({color,roughness,metalness})
    mat.name='gallery.'+name
    return mat
  }
  const reflector=hardware('reflector',0xd0c8b8,.36,.64)
  reflector.side=T.DoubleSide
  const skylight=new T.MeshBasicMaterial({color:new T.Color(2.65,3.85,5.9),side:T.DoubleSide})
  skylight.name='gallery.skylight'
  return {
    wall:travertine(travertineStock,false),floor:travertine(travertineStock,true),
    vault:shutteredConcrete(stock('gallery-formwork.webp')),wood:oiledWood(boardStock,false),woodLeg:oiledWood(boardStock,true),
    reflector,skylight,frame:hardware('frame',0x968f80,.50,.56),
    iron:hardware('iron',0x46443d,.62,.47),joint:hardware('joint',0x7e7669,.92,0),
    reveal:hardware('reveal',0x40372e,.83,0)
  }
}

export type GalleryMaterials=ReturnType<typeof galleryMaterials>
