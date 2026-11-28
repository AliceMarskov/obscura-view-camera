import * as T from 'three'
import {sceneryTexture} from './photographic.ts'
import cut from './lamp-cloth.json' with {type:'json'}
import {yarnTexture} from './lamp-yarn.ts'

const width=cut.tableWidth+2*cut.sideDrop
const depth=cut.tableDepth+cut.backDrop+cut.frontDrop
const centerZ=cut.tableCenterZ+(cut.frontDrop-cut.backDrop)/2
const angle=cut.grainAngle*Math.PI/180,cs=Math.cos(angle),sn=Math.sin(angle)

// Sample the small rolled edges and the bearing surface of the socket more
// closely. The top, corners and hanging skirts share vertices and one UV chart.
function fabricStations(low:number,high:number,left:number,right:number,foot:number){
  const stops=new Set([low-left,high+right])
  for(let i=low+18;i<high-18;i+=18)stops.add(i)
  for(const distance of [-27,-12,-5,0,3,7,13,23,42,63]){
    stops.add(low-distance);stops.add(high+distance)
  }
  for(let i=-52;i<=52;i+=4)stops.add(Math.round(foot+i))
  return [...stops].sort((a,b)=>a-b)
}

export function worktableClothGeometry(top:number){
  const half=cut.tableWidth/2,back=cut.tableCenterZ-cut.tableDepth/2,front=back+cut.tableDepth
  const xs=fabricStations(-half,half,cut.sideDrop,cut.sideDrop,cut.socketX)
  const zs=fabricStations(back,front,cut.backDrop,cut.frontDrop,cut.socketZ)
  const cloth=new T.PlaneGeometry(1,1,xs.length-1,zs.length-1)
  const p=cloth.attributes.position,uv=cloth.attributes.uv
  for(const [j,z] of zs.entries())for(const [i,x] of xs.entries()){
    const bx=T.MathUtils.clamp(x,-half,half),bz=T.MathUtils.clamp(z,back,front)
    const dx=x-bx,dz=z-bz,over=Math.hypot(dx,dz)
    const corner=over?2*Math.abs(dx*dz)/(over*over):0
    const flute=.58*Math.sin(.047*x+.023*z)+.34*Math.sin(.081*x-.063*z+1.4)
    const radius=7.5+2.8*flute+corner*(10+4*flute)
    const roll=radius*(-Math.expm1(-over/radius)),out=over?roll/over:1
    const edge=Math.min(half-Math.abs(bx),bz-back,front-bz)
    const gathering=(1.6+.95*flute)*Math.exp(-edge/27)
    const r=Math.hypot(bx-cut.socketX,bz-cut.socketZ)
    const pressed=1-T.MathUtils.smoothstep(r,cut.socketRadius-1,cut.socketRadius+6)
    const ridge=.90*Math.exp(-((r-cut.socketRadius-8)**2)/28)*(.57+.43*Math.cos(Math.atan2(bz-cut.socketZ,bx-cut.socketX)-1))
    const rest=.17+.24*Math.sin(.019*bx+.011*bz)+.12*Math.sin(bz*.043-bx*.008)
    const y=top+T.MathUtils.lerp(rest,-.035,pressed)+ridge+gathering-(over-roll)
    p.setXYZ(j*xs.length+i,bx+dx*out,y,bz+dz*out)
    uv.setXY(j*xs.length+i,x/width+.5,(z-centerZ)/depth+.5)
  }
  cloth.computeVertexNormals()
  return cloth
}

export function worktableLinen(){
  const cloth=sceneryTexture('lamp-linen-cloth.webp'),yarn=yarnTexture()
  cloth.name='lamp-linen-cloth.webp'
  // The single cloth map follows the whole cut. Its second chart is measured
  // in yarn lengths. This matrix also rotates the tangent basis for the normals.
  yarn.matrixAutoUpdate=false
  const x0=-width/2,z0=centerZ-depth/2
  yarn.matrix.set(cs*width/cut.tileWidth,sn*depth/cut.tileWidth,(cs*x0+sn*z0)/cut.tileWidth,
    -sn*width/cut.tileDepth,cs*depth/cut.tileDepth,(-sn*x0+cs*z0)/cut.tileDepth,0,0,1)
  const material=new T.MeshStandardMaterial({map:cloth,roughness:.97,side:T.DoubleSide,
    normalMap:yarn,normalScale:new T.Vector2(.61,.61)})
  material.name='lamp.table-linen'
  const normals=T.ShaderChunk.normal_fragment_maps
    .replace('vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;',`
      vec2 threadXY=yarnSample.rg*2.-1.;
      vec3 mapN=vec3(threadXY,sqrt(max(.003,1.-dot(threadXY,threadXY))));`)
    .replace('mapN.xy *= normalScale;', 'mapN.xy *= normalScale * pileHeight;')
  material.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <normalmap_pars_fragment>',`#include <normalmap_pars_fragment>
      // Resolve the first crossing of the eye ray with a yarn crown. When the
      // weave becomes smaller than the pixel footprint use the filtered tile.
      vec4 sampleYarn(vec2 uv,float pile) {
        vec2 dx=dFdx(uv),dy=dFdy(uv);
        vec2 footprint=(abs(dx)+abs(dy))*vec2(${cut.warpEnds.toFixed(1)},${cut.weftPicks.toFixed(1)});
        float resolved=1.-smoothstep(.34,1.,max(footprint.x,footprint.y));
        vec3 n=normalize(vNormal)*(gl_FrontFacing?1.:-1.);
        mat3 frame=getTangentFrame(-vViewPosition,n,vNormalMapUv);
        vec3 eye=normalize(vViewPosition);
        vec2 lengths=max(vec2(length(frame[0]),length(frame[1])),vec2(.0001));
        vec2 slope=vec2(dot(eye,frame[0]),dot(eye,frame[1]))/(lengths*max(.24,dot(eye,n)));
        if(resolved>.01){
          vec2 travel=slope*(${cut.reliefMm}*pile*resolved)/vec2(${cut.tileWidth.toFixed(1)},${cut.tileDepth.toFixed(1)});
          vec2 start=uv+.60*travel;
          float previous=1.-textureGrad(normalMap,start,dx,dy).b;
          for(int i=1;i<=9;i++){
            float depth=float(i)/9.;
            vec2 at=start-depth*travel;
            float clearance=1.-depth-textureGrad(normalMap,at,dx,dy).b;
            if(clearance<=0.){
              float fraction=previous/max(previous-clearance,.0001);
              uv=at+travel*((1.-clamp(fraction,0.,1.))/9.);
              break;
            }
            previous=clearance;
          }
        }
        return textureGrad(normalMap,uv,dx,dy);
      }`)
      .replace('#include <map_fragment>',`#include <map_fragment>
      float pileHeight=sampledDiffuseColor.a;
      vec2 rest=(vMapUv-.5)*vec2(${width.toFixed(1)},${depth.toFixed(1)})+vec2(0.,${centerZ.toFixed(1)});
      vec2 delta=rest-vec2(${cut.socketX},${cut.socketZ});
      float r=length(delta);
      float rimDistance=(r-${cut.socketRadius})/10.;
      vec2 drawIn=delta/max(r,1.)*exp(-rimDistance*rimDistance)*.012;
      vec2 drift=vec2(.005*sin(rest.y*.036+rest.x*.008)+.003*sin(rest.x*.052-rest.y*.019),
                      .005*sin(rest.x*.032-rest.y*.009)+.002*sin(rest.y*.047+rest.x*.018));
      vec2 snag=(rest-vec2(122.,-567.))/vec2(11.,4.2);
      vec4 yarnSample=sampleYarn(vNormalMapUv+drift+drawIn+vec2(.002,.018)*exp(-dot(snag,snag)),pileHeight);
      float yarnTone=.09+2.40*yarnSample.a;
      diffuseColor.rgb*=mix(1.,yarnTone,.60+.40*pileHeight);
      diffuseColor.a=opacity;`)
      .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
        roughnessFactor=mix(.73,roughnessFactor,pileHeight);`)
      .replace('#include <normal_fragment_maps>',normals)
  }
  material.customProgramCacheKey=()=>'worktable-weave'
  return material
}

/** Snagged ends lift from two crossings of the actual cloth. Their local
 * silhouettes and shadows stay on the table when the camera is refocused. */
export function looseTableYarns(room:T.Group,cloth:T.Mesh){
  const fibre=new T.MeshStandardMaterial({vertexColors:true,roughness:.97})
  fibre.name='lamp.linen-snags';fibre.userData.lampSubject=true
  const caster=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0))
  cloth.updateWorldMatrix(true,false)
  function foot(x:number,z:number){
    caster.ray.origin.set(x,0,z)
    const hit=caster.intersectObject(cloth,false)[0]
    if(!hit)throw new Error('Loose yarn outside the cloth')
    return hit.point
  }
  // The few pulled yarns remain attached to two crossings, unlike the short
  // detached staples which have collected beside the socket.
  const picks=[
    [119.7,-567.8,123.6,-567.5,.38,.067],[130.1,-560.4,130.6,-558.3,.22,.049],
    [94.6,-582.2,97.2,-582.0,.21,.054],[151,-573.3,153.0,-573.0,.26,.057],
    [121.3,-574.4,122.9,-574.7,.24,.052],[164.8,-604.2,166.4,-604.5,.25,.053],
    [26,-610,29.9,-610,.31,.07],[-114,-551,-113.2,-547.8,.42,.061],
    [-231,-670,-226,-669.6,.34,.072],[260,-716,260.8,-712.6,.26,.053],
    [-415,-624,-414.1,-620.3,.37,.071],[-557,-814,-554.5,-814.3,.30,.055],
    [17,-731,19.1,-731.4,.24,.054],[245,-855,245.7,-852.0,.33,.067]
  ]
  function addFibre(curve:T.CatmullRomCurve3,steps:number,gauge:number,colour:T.Color,ends:'bound'|'split'|'loose'='bound',turn?:number){
    const sides=turn===undefined?5:10,thread=new T.TubeGeometry(curve,steps,gauge,sides,false)
    const p=thread.attributes.position,colours=[],v=new T.Vector3()
    const face=new T.Vector3(),baseAngle=Math.atan2(thread.binormals[0].y,thread.normals[0].y)
    for(let j=0;j<=steps;j++){
      const t=j/steps,core=curve.getPointAt(t)
      const taper=ends==='loose'?.12+.88*Math.sin(Math.PI*t)**.50:ends==='split'?1-.88*t*t:1
      // A small bundle of bast fibres lies flat where it is caught in the
      // cloth. As it comes free its oval section turns with the curved stem.
      let flatten=0
      if(turn!==undefined){
        const peeled=T.MathUtils.smoothstep(t,.24,.89),angle=baseAngle+turn*peeled
        face.copy(thread.normals[j]).multiplyScalar(Math.cos(angle)).addScaledVector(thread.binormals[j],Math.sin(angle))
        flatten=.72-.33*peeled
      }
      for(let k=0;k<=sides;k++){
        const i=j*(sides+1)+k
        v.fromBufferAttribute(p,i).sub(core)
        v.addScaledVector(face,-flatten*v.dot(face)).multiplyScalar(taper).add(core)
        p.setXYZ(i,v.x,v.y,v.z);colours.push(colour.r,colour.g,colour.b)
      }
    }
    if(turn!==undefined){
      thread.computeVertexNormals()
      // TubeGeometry duplicates the vertex at the UV seam. Smooth the seam
      // after reshaping so it cannot create a false lengthwise highlight.
      const n=thread.attributes.normal,other=new T.Vector3()
      for(let j=0;j<=steps;j++){
        const a=j*(sides+1),b=a+sides
        v.fromBufferAttribute(n,a).add(other.fromBufferAttribute(n,b)).normalize()
        n.setXYZ(a,v.x,v.y,v.z);n.setXYZ(b,v.x,v.y,v.z)
      }
    }
    thread.setAttribute('color',new T.Float32BufferAttribute(colours,3))
    room.add(new T.Mesh(thread,fibre))
  }
  const shades=[0x908777,0x746e60,0x8a806c,0x777566,0x968b72].map(c=>new T.Color(c))
  for(const [index,[x,z,ex,ez,lift,gauge]] of picks.entries()){
    const alongX=Math.abs(ex-x)>Math.abs(ez-z)
    const length=Math.hypot(ex-x,ez-z)*Math.sign(alongX?ex-x:ez-z)
    const a=foot(x,z),b=foot(x+length*(alongX?cs:-sn),z+length*(alongX?sn:cs))
    const side=new T.Vector3(b.z-a.z,0,a.x-b.x).normalize()
    const points=[0,.23,.49,.69,1].map(t=>{
      const p=a.clone().lerp(b,t)
      p.y+=Math.sin(Math.PI*t)**(.72+(index%4)*.19)*lift-.073-.12*(2*t-1)**4
      return p.addScaledVector(side,(.13+.06*(index%4))*Math.sin(2*Math.PI*t+.55*index)*Math.sin(Math.PI*t))
    })
    const path=new T.CatmullRomCurve3(points)
    // A snag is made of twisted plies, which return into the fabric at the
    // two crossings. A single round tube catches an implausible straight glint.
    for(const hand of [-1,1]){
      const ply=Array.from({length:18},(_,i)=>{
        const t=i/17,phase=t*Math.PI*(3.9+.6*(index%4)),p=path.getPoint(t)
        p.addScaledVector(side,hand*gauge*.57*Math.sin(phase))
        p.y+=hand*gauge*.57*Math.cos(phase)
        return p
      })
      addFibre(new T.CatmullRomCurve3(ply),15,gauge*.64,shades[(index+(hand===1?1:0))%shades.length])
    }
    // A few split staples break away from the thicker rubbed yarn. Their tip
    // tapers and turns back toward the surface in the same grazing window light.
    if(index%3!==1){
      const joint=path.getPoint(.43),forward=b.clone().sub(a).normalize()
      const sign=index%2===0?1:-1
      for(let f=0;f<1+index%2;f++){
        const turn=side.clone().multiplyScalar(sign*(.6+.32*f))
        const mid=joint.clone().addScaledVector(forward,.49+.19*f).addScaledVector(turn,.44)
        const tip=joint.clone().addScaledVector(forward,.9+.35*f).addScaledVector(turn,.84)
        mid.y+=.14+.13*f;tip.y-=.04+.1*f
        addFibre(new T.CatmullRomCurve3([joint,mid,tip]),6,gauge*(.40+.05*f),shades[(index+2)%shades.length],'split')
      }
    }
  }

  // Tiny tangled wisps in the lee of the ceramic rim. Local centres, lengths
  // and directions are in table space, so parallax and refocusing still work.
  // A few free ends peel out of the two existing tangles. The paths are
  // offsets in mm from the cloth below each point, including the buried root.
  type FreeEnd={strand:number,radius:number,turn:number,path:[number,number,number][]}
  type Tuft={x:number,z:number,span:number,angle:number,count:number,ends?:FreeEnd[]}
  const tufts:Tuft[]=[
    {x:136.2,z:-618.9,span:1.84,angle:.35,count:8,ends:[
      {strand:3,radius:.098,turn:-.73,path:[
        [-1.02,-.075,.22],[-.68,-.026,.17],[-.37,.014,.11],[-.10,.072,.045],
        [.11,.30,-.026],[.27,.60,-.09],[.46,.85,-.105],[.78,1.01,-.016],
        [1.12,.99,.12],[1.36,.90,.23]]},
      {strand:4,radius:.063,turn:.48,path:[
        [-.51,-.064,.16],[-.33,-.012,.13],[-.10,.042,.17],[.02,.19,.24],
        [.12,.39,.34],[.11,.53,.46],[-.018,.61,.54],[-.22,.60,.61]]}
    ]},
    {x:138.1,z:-617.9,span:.69,angle:1.08,count:2},
    {x:134.5,z:-615.6,span:.74,angle:-.58,count:1},
    {x:155.5,z:-611.9,span:1.22,angle:-.82,count:4,ends:[
      {strand:2,radius:.077,turn:-.90,path:[
        [.70,-.068,-.19],[.41,-.024,-.15],[.17,.014,-.09],[.07,.095,-.04],
        [-.08,.25,.01],[-.30,.42,.065],[-.54,.49,.16],[-.74,.52,.29],
        [-.89,.57,.35],[-1.03,.55,.38]]}
    ]},
    {x:128.4,z:-607.6,span:.86,angle:1.76,count:1},
    {x:114.5,z:-572.4,span:.91,angle:.81,count:3}
  ]
  const lintTones=[0x857e70,0xa29785,0x736d60,0x9a9180,0xb0a797].map(c=>new T.Color(c))
  let seed=27199
  const random=()=>{
    seed=(Math.imul(seed,1664525)+1013904223)>>>0
    return seed/4294967296
  }
  for(const {x,z,span,angle,count,ends} of tufts){
    const surface=foot(x,z)
    for(let i=0;i<count;i++){
      const bearing=angle+(random()-.5)*2.5,dx=Math.cos(bearing),dz=Math.sin(bearing)
      const spread=i===0?span*1.09:span*(.31+.43*random())
      const centre=surface.clone().add(new T.Vector3((random()-.5)*span*.44,0,(random()-.5)*span*.48))
      const curl=span*(.10+random()*.16),hand=random()<.5?-1:1
      const lift=.10+.18*random(),skew=(random()-.5)*.56
      const gauge=(i===0?.044:.029)+random()*.022
      const dye=lintTones[Math.floor(random()*lintTones.length)]
      const end=ends?.find(e=>e.strand===i)
      if(end){
        const points=end.path.map(([dx,h,dz])=>{
          const p=foot(x+dx,z+dz)
          p.y+=h
          return p
        })
        addFibre(new T.CatmullRomCurve3(points),22,end.radius,dye,'loose',end.turn)
        continue
      }
      const points=[0,.19,.37,.52,.71,.86,1].map(t=>{
        const along=(t-.49)*spread+curl*.49*Math.sin(2*Math.PI*t+skew)
        const across=curl*hand*(Math.sin((2.2*t+skew)*Math.PI)+.32*Math.sin(3.7*Math.PI*t))
        const y=.018+lift*(.67*Math.sin(Math.PI*t)**2+.33*t)
        return new T.Vector3(centre.x+dx*along-dz*across,centre.y+y,centre.z+dz*along+dx*across)
      })
      addFibre(new T.CatmullRomCurve3(points),11,gauge,dye,'loose')
    }
  }
}
