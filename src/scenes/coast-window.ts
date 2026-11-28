/** Six lights in the west sash closest to the boat doors. The atlas is a
 * field of outgoing hemispheres, sampled on the actual tilted glass sheets. */
export const westWindow = {cols:2, rows:3, samplesU:4, samplesV:3, margin:.065, tile:112, range:2.5}
// Four lights on each of the eight lookout faces, twelve in the paired
// gable sash and two in its attic light. All look both into and out of doors.
export const upperWindows = {cols:6, rows:8, samplesU:2, samplesV:2, margin:.11, tile:64, range:2.5, fullSphere:true}
export const loftChart = {size:1024, grid:16, gutter:4, range:4}

export const sheetFresnel = `
  float sheetReflectance(float cosine) {
    const float index=1.52;
    float inside=sqrt(1.-(1.-cosine*cosine)/(index*index));
    float perpendicular=(cosine-index*inside)/(cosine+index*inside);
    float parallel=(index*cosine-inside)/(index*cosine+inside);
    float s=perpendicular*perpendicular,p=parallel*parallel;
    return s/(1.+s)+p/(1.+p);
  }`

export const upperWindowField = `
  uniform sampler2D upperRadiance;
  varying vec2 paneUV,paneCell;
  vec3 upperTile(vec2 probe,vec2 angle,float broad) {
    vec2 pixels=vec2(${upperWindows.tile*2}.,${upperWindows.tile}.);
    const vec2 grid=vec2(${upperWindows.cols*upperWindows.samplesU}.,${upperWindows.rows*upperWindows.samplesV}.);
    vec2 atlas=vec2(textureSize(upperRadiance,0));
    vec2 origin=probe*pixels;
    if(broad>.5){
      float sharpHeight=grid.y*pixels.y;
      if(atlas.y<2.*sharpHeight){
        pixels*=.5;
        vec2 cell=floor(probe+.5);
        float index=cell.y*grid.x+cell.x;
        float across=2.*grid.x;
        origin=vec2(mod(index,across)*pixels.x,sharpHeight+floor(index/across)*pixels.y);
      }else{
        origin.y+=sharpHeight;
      }
    }
    vec2 p=angle*pixels-.5;
    float y=clamp(p.y,0.,pixels.y-1.)+.5;
    // Bilinear wrapping within this panorama, including at its longitude seam.
    float x=floor(p.x);
    vec3 a=texture2D(upperRadiance,(origin+vec2(mod(x,pixels.x)+.5,y))/atlas).rgb;
    vec3 b=texture2D(upperRadiance,(origin+vec2(mod(x+1.,pixels.x)+.5,y))/atlas).rgb;
    return ${upperWindows.range}*mix(a,b,fract(p.x));
  }
  vec3 upperReflection(vec3 ray,float broad) {
    vec2 angle=.5+vec2(atan(-ray.z,-ray.x)/(2.*PI),asin(clamp(ray.y,-1.,1.))/PI);
    vec2 f=clamp((paneUV-${upperWindows.margin})/${1-2*upperWindows.margin},0.,1.);
    vec2 base=paneCell*2.;
    return mix(mix(upperTile(base,angle,broad),upperTile(base+vec2(1.,0.),angle,broad),f.x),
      mix(upperTile(base+vec2(0.,1.),angle,broad),upperTile(base+vec2(1.),angle,broad),f.x),f.y);
  }
  ${sheetFresnel}
`

export const westWindowField = `
  uniform sampler2D westRadiance;
  varying vec2 paneUV, paneCell;
  vec3 readWestLight(vec2 probe, vec2 angle, float film) {
    const vec2 grid=vec2(${westWindow.cols*westWindow.samplesU}.,${westWindow.rows*westWindow.samplesV}.);
    const float pixels=${westWindow.tile}.;
    vec2 texel=clamp(angle*pixels,vec2(.5),vec2(pixels-.5))/pixels;
    return ${westWindow.range}*texture2D(westRadiance,
      (probe+texel+vec2(film*grid.x,0.))/vec2(grid.x*2.,grid.y)).rgb;
  }
  vec3 westReflection(vec3 ray, float film) {
    // Outward is -X, image right is -Z, up is +Y. Each tile covers 180°.
    vec2 angle=.5+vec2(atan(-ray.z,max(.00001,-ray.x)),asin(clamp(ray.y,-1.,1.)))/PI;
    const vec2 count=vec2(${westWindow.samplesU}.,${westWindow.samplesV}.);
    vec2 pos=clamp((paneUV-${westWindow.margin})/${1-2*westWindow.margin},0.,1.)*(count-1.);
    vec2 lo=floor(pos),hi=min(lo+1.,count-1.),f=fract(pos),base=paneCell*count;
    vec3 lower=mix(readWestLight(base+lo,angle,film),readWestLight(base+vec2(hi.x,lo.y),angle,film),f.x);
    vec3 upper=mix(readWestLight(base+vec2(lo.x,hi.y),angle,film),readWestLight(base+hi,angle,film),f.x);
    return mix(lower,upper,f.y);
  }
  ${sheetFresnel}
`
