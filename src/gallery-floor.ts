import * as T from 'three'
import type {V} from './optics'

/** A mirrored view of the actual hall, in linear radiance before exposure.
 * A station reuses its reflection across pupil samples, loupe pans and prints. */
export class GalleryFloorReflection {
  private camera=new T.PerspectiveCamera(77,1.8,100,85000)
  private projection={value:new T.Matrix4()}
  private image:{value:T.Texture|null}={value:null}
  private target:T.WebGLRenderTarget
  private floor:T.Mesh[]=[]
  private eye=new T.Vector3(Infinity,Infinity,Infinity)

  constructor(private renderer:T.WebGLRenderer,group:T.Group){
    const floating=renderer.extensions.has('EXT_color_buffer_float')
    this.target=new T.WebGLRenderTarget(1024,576,{type:floating?T.HalfFloatType:T.UnsignedByteType,
      generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter})
    group.traverse(o=>{
      if(o instanceof T.Mesh&&o.material.name==='gallery.floor')this.floor.push(o)
    })
    const material=this.floor[0]?.material as T.MeshStandardMaterial|undefined
    if(!material)return
    const original=material.onBeforeCompile,key=material.customProgramCacheKey()
    const projection=this.projection,image=this.image
    material.onBeforeCompile=function(shader,context){
      original.call(this,shader,context)
      if(context!==renderer)return
      shader.uniforms.galleryMirror=image
      shader.uniforms.galleryMirrorProjection=projection
      shader.fragmentShader='uniform sampler2D galleryMirror;\nuniform mat4 galleryMirrorProjection;\n'+shader.fragmentShader
      shader.fragmentShader=shader.fragmentShader.replace('return envMapColor.rgb * envMapIntensity;',`
        vec4 projected=galleryMirrorProjection*vec4(galleryWorld*1000.,1.);
        vec2 uv=.5+.5*projected.xy/max(projected.w,1.);
        vec2 edge=min(uv,1.-uv);
        float inside=smoothstep(.0,.045,min(edge.x,edge.y))*step(1.,projected.w);
        // The stone's microfacet spread filters the reflected architecture.
        // The same local roughness also controls Fresnel/BRDF integration.
        float lod=log2(1.+64.*pow(roughness,2.6));
        vec3 reflected=textureLod(galleryMirror,clamp(uv,0.,1.),lod).rgb;
        return mix(envMapColor.rgb*envMapIntensity,reflected,inside);
      `)
    }
    material.customProgramCacheKey=()=>key+'.planar'
    material.needsUpdate=true
  }

  update(scene:T.Scene,origin:V){
    if(!scene.environment||!this.floor.length)return
    const eye=new T.Vector3(...origin)
    if(this.eye.distanceToSquared(eye)<32**2)return
    const camera=this.camera
    camera.position.set(eye.x,-eye.y,eye.z)
    // All three stations face the gallery end. The guard band surrounds
    // any part of the floor reachable with the standards at those stations.
    camera.lookAt(camera.position.x+200,camera.position.y+360,camera.position.z-1000)
    camera.updateMatrixWorld();camera.updateProjectionMatrix()
    this.projection.value.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
    // Oblique near plane removes the paving and its bed below the floor.
    const plane=new T.Plane(new T.Vector3(0,1,0),-1).applyMatrix4(camera.matrixWorldInverse)
    const clip=new T.Vector4(...plane.normal.toArray(),plane.constant)
    const corner=new T.Vector4(Math.sign(clip.x),Math.sign(clip.y),1,1).applyMatrix4(camera.projectionMatrixInverse)
    clip.multiplyScalar(2/clip.dot(corner))
    const m=camera.projectionMatrix.elements
    m[2]=clip.x;m[6]=clip.y;m[10]=clip.z+1;m[14]=clip.w
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
    const previous=this.renderer.getRenderTarget()
    try{
      this.floor.forEach(mesh=>{mesh.visible=false})
      this.renderer.setRenderTarget(this.target)
      this.renderer.render(scene,camera)
      this.image.value=this.target.texture
      this.eye.copy(eye)
    }finally{
      this.renderer.setRenderTarget(previous)
      this.floor.forEach(mesh=>{mesh.visible=true})
    }
  }

  dispose(){this.target.dispose()}
}
