"""Two Cycles light transports on the real station.

One pass lights the set with the sky. A second isolates diffuse solar bounces.
The browser supplies the direct sun, optical projection, and specular reflection.
Use --outer for the remaining diffuse charts and --meter-views for checks.
"""
from pathlib import Path
import json
import math
import sys

import bpy
import numpy as np
from mathutils import Matrix, Vector

folder=Path(sys.argv[sys.argv.index('--')+1]).resolve()
survey=json.loads((folder/'survey.json').read_text())
sys.path.insert(0,str(Path(__file__).resolve().parent))
from marine_sky import atlantic_sky
from marram_canopy import MarramCanopy
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'weighbridge'))
from surface_radiance import denoise,read_pass

bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
scene.render.engine='CYCLES'
scene.cycles.samples=120
scene.cycles.max_bounces=5
scene.cycles.diffuse_bounces=4
scene.cycles.use_adaptive_sampling=False
prefs=bpy.context.preferences.addons['cycles'].preferences
for backend in ('OPTIX','CUDA'):
    try:
        prefs.compute_device_type=backend
        prefs.refresh_devices()
        if any(d.type==backend for d in prefs.devices):
            for d in prefs.devices:d.use=d.type==backend
            scene.cycles.device='GPU'
            break
    except (TypeError,RuntimeError):pass
# Scene-linear, diffuse hemispherical reflectances used for bounced light.
palette={'cedar':(.30,.245,.20),'trim':(.39,.33,.25),'oxide':(.28,.073,.046),
         'wood':(.16,.137,.101),'loft':(.25,.19,.13),'masonry':(.26,.14,.095),'lookout':(.31,.28,.232),'ramp-boards':(.278,.251,.217),'iron':(.048,.043,.039),'sand':(.45,.37,.26),
         'grass':(.24,.19,.085),'grass-cutout':(.24,.19,.085),
         'grass-live':(.16,.20,.070),'grass-dry':(.33,.24,.112),'strand':(.28,.24,.18)}
mats={}
for name,color in palette.items():
    mat=bpy.data.materials.new(name)
    mat.use_nodes=True
    nodes=mat.node_tree.nodes
    nodes.remove(nodes.get('Principled BSDF'))
    bsdf=nodes.new('ShaderNodeBsdfDiffuse')
    bsdf.inputs['Color'].default_value=(*color,1)
    mat.node_tree.links.new(bsdf.outputs[0],nodes.get('Material Output').inputs['Surface'])
    mats[name]=mat
# The same alpha cutoff as the viewer keeps gaps between the distant leaves
# open to both sky and sun. Foreground leaves are individual mesh ribbons.
card=mats['grass-cutout'].node_tree
image=card.nodes.new('ShaderNodeTexImage')
image.image=bpy.data.images.load(str(Path(__file__).resolve().parents[2]/'public/scenery/coast-marram.webp'))
threshold=card.nodes.new('ShaderNodeMath')
threshold.operation='GREATER_THAN'
threshold.inputs[1].default_value=.47
card.links.new(image.outputs['Alpha'],threshold.inputs[0])
mix=card.nodes.new('ShaderNodeMixShader')
card.links.new(threshold.outputs[0],mix.inputs[0])
card.links.new(card.nodes.new('ShaderNodeBsdfTransparent').outputs[0],mix.inputs[1])
card.links.new(card.nodes.get('Diffuse BSDF').outputs[0],mix.inputs[2])
card.links.new(mix.outputs[0],card.nodes.get('Material Output').inputs['Surface'])
canopy=None
if 'marram' in survey:
    rgba=np.empty(len(image.image.pixels),np.float32);image.image.pixels.foreach_get(rgba)
    canopy=MarramCanopy(survey['marram'],survey['sun'],rgba.reshape(image.image.size[1],image.image.size[0],4)[:,:,3])
    for kind in ('grass','grass-live','grass-dry'):
        tree=mats[kind].node_tree
        vertex=tree.nodes.new('ShaderNodeVertexColor');vertex.layer_name='Leaf reflectance'
        colour=vertex.outputs['Color']
        tree.links.new(colour,tree.nodes.get('Diffuse BSDF').inputs['Color'])
        forward=tree.nodes.new('ShaderNodeVectorMath');forward.operation='MULTIPLY'
        forward.inputs[1].default_value=survey['marram']['backScatter']
        tree.links.new(colour,forward.inputs[0])
        remaining=tree.nodes.new('ShaderNodeVectorMath');remaining.operation='SUBTRACT'
        remaining.inputs[0].default_value=(1,1,1);tree.links.new(colour,remaining.inputs[1])
        limited=tree.nodes.new('ShaderNodeVectorMath');limited.operation='MINIMUM'
        tree.links.new(forward.outputs[0],limited.inputs[0]);tree.links.new(remaining.outputs[0],limited.inputs[1])
        thin=tree.nodes.new('ShaderNodeBsdfTranslucent')
        tree.links.new(limited.outputs[0],thin.inputs['Color'])
        both=tree.nodes.new('ShaderNodeAddShader')
        tree.links.new(thin.outputs[0],both.inputs[0]);tree.links.new(tree.nodes.get('Diffuse BSDF').outputs[0],both.inputs[1])
        tree.links.new(both.outputs[0],tree.nodes.get('Material Output').inputs['Surface'])

def mesh_object(name,p,tri,kind):
    mesh=bpy.data.meshes.new(name)
    mesh.from_pydata(p,[],tri)
    mesh.materials.append(mats[kind])
    obj=bpy.data.objects.new(name,mesh)
    obj.pass_index={'sand':1,'cedar':2}.get(kind,0)
    scene.collection.objects.link(obj)
    return obj

pieces=json.loads((folder/'meshes.json').read_text())
if any(piece.get('patinaUV') or piece.get('weatheredTimber') for piece in pieces):
    field=bpy.data.images.load(str(Path(__file__).resolve().parents[2]/'public/scenery/coast-wall-patina.webp'))
    field.colorspace_settings.name='Non-Color'
    pw,ph=field.size
    texels=np.empty(pw*ph*4,np.float32);field.pixels.foreach_get(texels)
    patina=texels.reshape(ph,pw,4)
    bpy.data.images.remove(field)
    def sample_patina(u,v):
        # Blender's image buffer and the viewer's flipped texture both start
        # at the lower left. Bilinear interpolation wraps across the border.
        x,y=(u%1)*pw-.5,(v%1)*ph-.5
        i,j=np.floor(x).astype(int),np.floor(y).astype(int)
        a,b=(x-i)[:,None],(y-j)[:,None]
        def row(k):
            return (1-a)*patina[k%ph,i%pw,:2]+a*patina[k%ph,(i+1)%pw,:2]
        return ((1-b)*row(j)+b*row(j+1)).T
    for kind in {p['kind'] for p in pieces if p.get('weatheredTimber')}:
        tree=mats[kind].node_tree
        layer=tree.nodes.new('ShaderNodeVertexColor');layer.layer_name='Timber reflectance'
        tree.links.new(layer.outputs['Color'],tree.nodes.get('Diffuse BSDF').inputs['Color'])
sand_socket=mats['sand'].node_tree.nodes.get('Diffuse BSDF').inputs['Color']
if any(item.get('sandGain') for item in pieces):
    # Use the stock's mean scene-linear reflectance for diffuse bounces.
    # The fine individual grains remain in the viewer's colour texture.
    grain=bpy.data.images.load(str(Path(__file__).resolve().parents[2]/'public/scenery/coast-sand.webp'))
    pixels=np.empty(len(grain.pixels),np.float32)
    grain.pixels.foreach_get(pixels)
    mean=pixels.reshape(-1,4)[:,:3].mean(axis=0,dtype=np.float64)
    bpy.data.images.remove(grain)
    sand_nodes=mats['sand'].node_tree
    tint=sand_nodes.nodes.new('ShaderNodeVertexColor');tint.layer_name='Ground reflectance'
    product=sand_nodes.nodes.new('ShaderNodeMixRGB');product.blend_type='MULTIPLY';product.inputs[0].default_value=1
    sand_nodes.links.new(tint.outputs['Color'],product.inputs[2])
    sand_nodes.links.new(product.outputs[0],sand_socket)
    sand_socket=product.inputs[1];sand_socket.default_value=(*mean,1)
if any(item.get('cedarWear') for item in pieces):
    # Weather changes the light returned to the neighbouring shingles. The
    # calibration cards still use the original, uniform cedar material.
    rain=bpy.data.images.load(str(Path(__file__).resolve().parents[2]/'public/scenery/coast-sill-traces.webp'))
    rain.colorspace_settings.name='Non-Color'
    w,h=rain.size
    pixels=np.empty(w*h*4,np.float32);rain.pixels.foreach_get(pixels)
    sill_traces=pixels.reshape(h,w,4)[::-1,:,:3]
    bpy.data.images.remove(rain)
    wet_cedar=mats['cedar'].copy()
    wet_cedar.name='Weathered cedar reflectance'
    nodes=wet_cedar.node_tree
    tint=nodes.nodes.new('ShaderNodeVertexColor');tint.layer_name='Cladding reflectance'
    nodes.links.new(tint.outputs['Color'],nodes.nodes.get('Diffuse BSDF').inputs['Color'])
with (folder/'mesh.bin').open('rb') as f:
    for item in pieces:
        p=np.fromfile(f,dtype='<f4',count=item['vertices']*3).reshape(-1,3)
        t=np.fromfile(f,dtype='<u4',count=item['indices']).reshape(-1,3)
        kind=item['kind']
        obj=mesh_object(kind,p.tolist(),t.tolist(),kind)
        if kind=='loft':
            uv=np.fromfile(f,dtype='<f4',count=item['vertices']*2).reshape(-1,2)
            obj.data.uv_layers.new(name='Board daylight').data.foreach_set('uv',uv[t.ravel()].ravel())
        if kind=='masonry':
            rgba=np.ones((len(p),4),np.float32)
            rgba[:,:3]=np.fromfile(f,dtype='<f4',count=len(p)*3).reshape(-1,3)
            tint=obj.data.color_attributes.new('Fired clay and mortar','FLOAT_COLOR','POINT')
            tint.data.foreach_set('color',rgba.ravel())
            tree=mats[kind].node_tree
            colour=tree.nodes.new('ShaderNodeVertexColor');colour.layer_name=tint.name
            tree.links.new(colour.outputs['Color'],tree.nodes.get('Diffuse BSDF').inputs['Color'])
        if (kind.startswith('grass') or kind=='strand') and not {'--window','--upper-windows'}.intersection(sys.argv):
            obj.visible_camera=False
        if item.get('sandGain'):
            gains=np.fromfile(f,dtype='<f4',count=item['vertices']*3).reshape(-1,3)
            colour=obj.data.color_attributes.new('Ground reflectance','FLOAT_COLOR','POINT')
            rgba=np.ones((len(gains),4),dtype=np.float32);rgba[:,:3]=gains
            colour.data.foreach_set('color',rgba.ravel())
        if kind=='grass-cutout':
            uv=np.fromfile(f,dtype='<f4',count=item['vertices']*2).reshape(-1,2)
            obj.data.uv_layers.new().data.foreach_set('uv',uv[t.ravel()].ravel())
            if canopy:canopy.add(p,t,uv)
        if item.get('leafColours'):
            rgba=np.ones((len(p),4),np.float32)
            rgba[:,:3]=np.clip(np.fromfile(f,dtype='<f4',count=len(p)*3).reshape(-1,3),0,1)
            leaf=obj.data.color_attributes.new('Leaf reflectance','FLOAT_COLOR','POINT')
            leaf.data.foreach_set('color',rgba.ravel())
            canopy.add(p,t)
        if item.get('oxideDose'):
            dose=np.fromfile(f,dtype='<f4',count=len(p))[:,None]
            finish=survey['oxideFinish']
            gain=(1-dose)*np.array(finish['sheltered'])+dose*np.array(finish['faded'])
            rgba=np.ones((len(p),4),np.float32)
            rgba[:,:3]=palette['oxide']*gain+dose*np.array(finish['chalk'])
            colour=obj.data.color_attributes.new('Oxide paint reflectance','FLOAT_COLOR','POINT')
            colour.data.foreach_set('color',rgba.ravel())
            tree=mats[kind].node_tree
            vertex=tree.nodes.new('ShaderNodeVertexColor');vertex.layer_name=colour.name
            tree.links.new(vertex.outputs['Color'],tree.nodes.get('Diffuse BSDF').inputs['Color'])
        if item.get('cedarWear'):
            u,v,damp,affected=np.fromfile(f,dtype='<f4',count=item['vertices']*4).reshape(-1,4).T
            h,w=sill_traces.shape[:2]
            flow=sill_traces[np.minimum((v*h).astype(int),h-1),np.minimum((u*w).astype(int),w-1)]
            wet=np.minimum(1,.71*flow[:,0]+.64*flow[:,1])*affected
            rgba=np.ones((len(wet),4),np.float32)
            rgba[:,:3]=palette['cedar']*(1-wet[:,None]*np.array([.795,.757,.838]))*(1-damp[:,None]*np.array([.63,.58,.71]))
            if item.get('patinaUV'):
                u,v,exposure=np.fromfile(f,dtype='<f4',count=len(p)*3).reshape(-1,3).T
                stain,bloom=sample_patina(u,v)
                amount=np.clip(stain*exposure*(1-.43*wet),0,1)
                finish=survey['cedarPatina']
                rgba[:,:3]*=1+amount[:,None]*(np.array(finish['stain'])-1)
                rgba[:,:3]+=(bloom*exposure*.8)[:,None]*np.array(finish['bloom'])
            obj.data.materials[0]=wet_cedar
            colour=obj.data.color_attributes.new('Cladding reflectance','FLOAT_COLOR','POINT')
            colour.data.foreach_set('color',rgba.ravel())
        if item.get('weatheredTimber'):
            u,v,end,weight,tone=np.fromfile(f,dtype='<f4',count=len(p)*5).reshape(-1,5).T
            stain,bloom=sample_patina(u,v)
            factor=.89 if kind=='lookout' else .61
            amount=np.clip((factor*stain+end)*weight,0,1)
            rgba=np.ones((len(p),4),dtype=np.float32)
            rgba[:,:3]=tone[:,None]*palette[kind]*(1-amount[:,None]*np.array([.72,.68,.73]))
            if kind=='ramp-boards':rgba[:,:3]+=(bloom*(1-amount))[:,None]*np.array([.043,.041,.034])
            colour=obj.data.color_attributes.new('Timber reflectance','FLOAT_COLOR','POINT')
            colour.data.foreach_set('color',rgba.ravel())
# An isolated 10 cm vertical card over the same simulated sand, in each azimuth.
mesh_object('Open-sand reference front',[(25,-10,1),(25.1,-10,1),(25.1,-10,1.1),(25,-10,1.1)],[(0,1,2),(0,2,3)],'cedar')
mesh_object('Open-sand reference west',[(25,-12,1),(25,-12.1,1),(25,-12.1,1.1),(25,-12,1.1)],[(0,1,2),(0,2,3)],'cedar')
mesh_object('Open-sand reference soffit',[(25,-13,3.25),(25.1,-13,3.25),(25.1,-13.1,3.25),(25,-13.1,3.25)],[(0,1,2),(0,2,3)],'cedar')
# The runtime environment probe is beside the building at 1.45 m. An
# up-facing card there establishes its irradiance for the ground transfer.
if canopy and not {'--meter-views','--outer'}.intersection(sys.argv):
    canopy.save(folder)
    del canopy
mesh_object('Probe reference',[(-.33,-.55,1.45),(-.27,-.55,1.45),(-.27,-.49,1.45),(-.33,-.49,1.45)],[(0,1,2),(0,2,3)],'cedar')
world=bpy.data.worlds.new('Atlantic sky')
scene.world=world
world.use_nodes=True
nodes=world.node_tree.nodes
bg=nodes.get('Background')
sky=nodes.new('ShaderNodeTexEnvironment')
sky.image=atlantic_sky(folder,survey)
world.node_tree.links.new(sky.outputs['Color'],bg.inputs['Color'])
sun_data=bpy.data.lights.new('Afternoon sun','SUN')
sun=bpy.data.objects.new('Afternoon sun',sun_data)
scene.collection.objects.link(sun)
sun.rotation_euler=(-Vector(survey['sun'])).to_track_quat('-Z','Y').to_euler()
daylight=survey['daylight']
sun_data.color=daylight['sunRGB']
sun_data.angle=math.radians(daylight['solarDiameter'])
cam_data=bpy.data.cameras.new('Irradiance survey')
cam=bpy.data.objects.new('Irradiance survey',cam_data)
scene.collection.objects.link(cam)
scene.camera=cam
cam_data.type='ORTHO'
cam_data.clip_start=.001
scene.render.resolution_percentage=100
if '--window' in sys.argv or '--upper-windows' in sys.argv:
    from window_radiance import bake_loft,capture_window
    sun_data.energy=daylight['sunEnergy']
    if '--upper-windows' in sys.argv:
        bake_loft(scene,folder,survey['loftChart'])
        capture_window(scene,cam,folder,survey['upper'])
    else:
        capture_window(scene,cam,folder,survey['window'])
    sys.exit(0)
scene.render.film_transparent=True
scene.use_nodes=True
nt=scene.node_tree
nt.nodes.clear()
layer=nt.nodes.new('CompositorNodeRLayers')
vl=scene.view_layers[0]
vl.use_pass_diffuse_direct=True
vl.use_pass_diffuse_indirect=True
vl.use_pass_position=True
vl.use_pass_object_index=True
vl.use_pass_normal=True
target=nt.nodes.new('CompositorNodeOutputFile')
target.base_path=str(folder)
target.format.file_format='OPEN_EXR'
target.format.color_mode='RGB'
target.format.color_depth='32'
keys=['DiffDir','DiffInd','Position','IndexOB','Normal']
for i,key in enumerate(keys):
    if i:target.file_slots.new(key)
    nt.links.new(layer.outputs[key],target.inputs[i])
if '--meter-views' in sys.argv:
    from meter_views import capture_views
    capture_views(folder,scene,cam,sun_data,bg,target,daylight,sand_socket)
    sys.exit(0)
def survey_view(eye,forward,width,height,span,right=None):
    cam.location=eye
    if right is not None:
        back=-Vector(forward)
        cam.rotation_euler=Matrix((Vector(right),back.cross(Vector(right)),back)).transposed().to_euler()
    else:
        cam.rotation_euler=(0,0,0) if forward==(0,0,-1) else Vector(forward).to_track_quat('-Z','Y').to_euler()
    cam_data.ortho_scale=span
    scene.render.resolution_x,scene.render.resolution_y=width,height

def capture(key,eye,forward,width,height,span,right=None,guide_relief=False):
    survey_view(eye,forward,width,height,span,right)
    combined=None
    for mode in ('sky','sun'):
        sun_data.energy=0 if mode=='sky' else daylight['sunEnergy']
        bg.inputs['Strength'].default_value=1 if mode=='sky' else 0
        base=key+'-'+mode+'-'
        for slot,name in zip(target.file_slots,keys):slot.path=base+name+'-'
        bpy.ops.render.render()
        indirect=read_pass(folder/(base+'DiffInd-0001.exr'))
        if mode=='sky':
            combined=read_pass(folder/(base+'DiffDir-0001.exr'))+indirect
            position=read_pass(folder/(base+'Position-0001.exr'))
        else:combined+=indirect
    if guide_relief:
        normals=read_pass(folder/(key+'-sky-Normal-0001.exr'))
        # These passes have had the receiver's albedo divided out. Give the
        # RT filter that same unit albedo at each hit, with black for a miss.
        albedo=np.broadcast_to((np.linalg.norm(normals,axis=2)>.01)[:,:,None],normals.shape)
        combined=denoise(combined,normal=normals,albedo=albedo)
    else:
        combined=denoise(combined)
    return np.maximum(combined,0),position

if '--outer' in sys.argv:
    from coarse_daylight import capture_outer
    scene.render.use_persistent_data=True
    scene.cycles.samples=128
    capture_outer(scene,folder,capture,read_pass)
    sys.exit(0)
def reference(key,eye,direction):
    gain,_=capture(key,eye,direction,48,48,.055)
    return np.median(gain[8:-8,8:-8],axis=(0,1))
front_ref=reference('open-front',(25.05,-10.18,1.05),(0,1,0))
side_ref=reference('open-side',(24.82,-12.05,1.05),(1,0,0))
assert np.min(front_ref)>.05 and np.min(side_ref)>.05
# PNG rows are written via Blender in bottom-up scene coordinates.
# Low alpha is reserved for a missing surface. Alpha otherwise encodes relief depth.
atlas=np.zeros((512,1024,4),np.float32)
report={}
for key,eye,forward,span,h,offset,ref in [
    ('front',(3.5,-.65,3.6),(0,1,0),7.2,512,0,front_ref),
    ('west',(-.65,4.75,1.8),(1,0,0),9.6,192,512,side_ref)]:
    rad,pos=capture(key,eye,forward,512,h,span)
    depth=-pos[:,:,1 if key=='front' else 0]
    valid=(np.sum(np.abs(pos),axis=2)>.01)&(depth>-.32)&(depth<.63)
    data=atlas[:h,offset:offset+512]
    data[:,:,:3]=np.clip(rad/ref/2,0,1)
    data[:,:,3]=np.where(valid,(depth+.34)/1.0,0)
    report[key]={'reference':ref.tolist(),'coverage':float(valid.mean()),
                 'gain_p10_p50_p90':np.percentile(rad[valid]/ref,[10,50,90]).tolist()}
# Upward surveys resolve the depth of the real boarding and its recess.
# Each strip starts on a texel boundary in the unused half of the elevation atlas.
down_ref=reference('open-down',(25.05,-13.05,3.05),(0,0,1))
assert np.min(down_ref)>.045
for key,eye,right,w,h,span,row in [
    ('west-soffit',(-.143,4.748,3.04),(0,-1,0),1536,64,9.984,192),
    ('hood-soffit',(3.5,-.24,2.74),(1,0,0),512,48,6.4,384)]:
    rad,pos=capture(key,eye,(0,0,1),w,h,span,right)
    height=pos[:,:,2]
    valid=(height>2.75)&(height<3.69)
    assert valid.mean()>.12,key+' underside survey missed its timber'
    data=np.dstack((np.clip(rad/down_ref/2,0,1),np.where(valid,height-2.70,0)))
    for i in range(w//512):
        atlas[row+i*h:row+(i+1)*h,512:]=data[:,i*512:(i+1)*512]
    report[key]={'reference':down_ref.tolist(),'coverage':float(valid.mean()),
                 'gain_p10_p50_p90':np.percentile(rad[valid]/down_ref,[10,50,90]).tolist()}
np.save(folder/'transfer.npy',np.rint(np.clip(atlas[::-1],0,1)*255).astype(np.uint8))
# Shingle lips are often narrower than a texel of the live yard shadow map.
# Record their real cast shadow separately from multiple-bounce illumination.
# An unobstructed card calibrates the direct pass per unit cosine.
sun_dir=np.array(survey['sun'])
sun_dir/=np.linalg.norm(sun_dir)
open_sun=read_pass(folder/'open-front-sun-DiffDir-0001.exr')
beam=np.median(open_sun[8:-8,8:-8,0])/-sun_dir[1]
assert beam>.1
detail_width=1536
cedar=np.zeros((detail_width,2*detail_width,4),np.uint8)
for key,eye,axis,span,h,offset,ref in [
    ('cedar-front',(3.5,-.65,3.6),(0,1,0),7.2,1536,0,front_ref),
    ('cedar-west',(-.65,4.75,1.8),(1,0,0),9.6,576,detail_width,side_ref)]:
    rad,pos=capture(key,eye,axis,detail_width,h,span)
    component=1 if key=='cedar-front' else 0
    depth=-pos[:,:,component]
    obj_id=read_pass(folder/(key+'-sky-IndexOB-0001.exr'))[:,:,0]
    normal=read_pass(folder/(key+'-sun-Normal-0001.exr'))
    direct=read_pass(folder/(key+'-sun-DiffDir-0001.exr'))[:,:,0]
    cosine=np.einsum('ijk,k->ij',normal,sun_dir)
    visible=np.where(cosine>.15,np.clip(direct/(beam*np.maximum(.15,cosine)),0,1),1)
    valid=(np.abs(obj_id-2)<.25)&(depth>-.005)&(depth<.046)&(-normal[:,:,component]>.57)
    assert valid.mean()>.12
    transfer=np.dstack((np.clip(rad/ref/2,0,1),.125+.875*visible))
    transfer[~valid]=0
    # Guard the filter footprint at tile breaks, window frames and board edges.
    for _ in range(2):
        padded=np.pad(transfer,((1,1),(1,1),(0,0)),mode='edge')
        vacant=transfer[:,:,3]==0
        for dy,dx in [(1,0),(-1,0),(0,1),(0,-1)]:
            neighbour=padded[1+dy:h+1+dy,1+dx:detail_width+1+dx]
            use=vacant&(neighbour[:,:,3]>0)
            transfer[use]=neighbour[use]
            vacant[use]=False
    cedar[:h,offset:offset+detail_width]=np.rint(transfer*255).astype(np.uint8)
    report[key]={'coverage':float(valid.mean()),'texel_mm':1000*span/detail_width,
                 'shadow_fraction':float(np.mean(visible[valid]<.45))}
np.save(folder/'cedar-light.npy',cedar[::-1])
probe_ref=reference('probe-up',(-.30,-.52,1.54),(0,0,-1))
# Keep a boot-width hollow several texels wide even in full skylight. Surface
# normals guide the denoiser across the lip instead of averaging the two faces.
ground_pixels=1280
scene.cycles.samples=192
ground,pos=capture('yard',(0,-9,16),(0,0,-1),ground_pixels,ground_pixels,28,guide_relief=True)
scene.cycles.samples=120
valid=np.abs(read_pass(folder/'yard-sky-IndexOB-0001.exr')[:,:,0]-1)<.25
ground_gain=ground/probe_ref
data=np.dstack((np.clip(ground/2,0,1),valid))
np.save(folder/'ground.npy',np.rint(data[::-1]*255).astype(np.uint8))
report['sand']={'reference':probe_ref.tolist(),'coverage':float(valid.mean()),
                'texel_mm':28000/ground_pixels,
                'gain_p10_p50_p90':np.percentile(ground_gain[valid],[10,50,90]).tolist(),
                'base_diffuse_rgb':list(sand_socket.default_value[:3])}
if '--check-sand' in sys.argv:
    # The transport maps are already complete. Change only the sand albedo
    # and repeat the timber readings before tone mapping. The two west
    # patches are on the same vertical line, below the returning eave.
    socket=sand_socket
    reflectance=socket.default_value[:]
    # A third exposure absorbs only the sand within 2 m of the west patch.
    # This distinguishes near-ground fill from reflection off the bright yard.
    tree=mats['sand'].node_tree
    position=tree.nodes.new('ShaderNodeNewGeometry')
    horizontal=tree.nodes.new('ShaderNodeVectorMath');horizontal.operation='MULTIPLY'
    horizontal.inputs[1].default_value=(1,1,0)
    tree.links.new(position.outputs['Position'],horizontal.inputs[0])
    radius=tree.nodes.new('ShaderNodeVectorMath');radius.operation='DISTANCE'
    radius.inputs[1].default_value=(0,.24,0)
    tree.links.new(horizontal.outputs['Vector'],radius.inputs[0])
    outside=tree.nodes.new('ShaderNodeMath');outside.operation='GREATER_THAN';outside.inputs[1].default_value=2
    tree.links.new(radius.outputs['Value'],outside.inputs[0])
    stock=tree.nodes.new('ShaderNodeVectorMath');stock.operation='SCALE';stock.inputs[0].default_value=reflectance[:3]
    tree.links.new(outside.outputs[0],stock.inputs['Scale'])
    readings={}
    for patch,eye,forward in [('shaded',(-.47,.24,.56),(1,0,0)),('shaded-high',(-.47,.24,2.88),(1,0,0)),
                              ('sunlit',(.32,-.48,.56),(0,1,0))]:
        levels={}
        modes=[('sand',reflectance),('absorbing',(0,0,0,1))]
        if patch.startswith('shaded'):modes.append(('absorbing-near',reflectance))
        for mode,albedo in modes:
            socket.default_value=albedo
            near_link=tree.links.new(stock.outputs['Vector'],socket) if mode=='absorbing-near' else None
            key='meter-'+patch+'-'+mode
            diffuse,_=capture(key,eye,forward,80,80,.075)
            direct=read_pass(folder/(key+'-sun-DiffDir-0001.exr'))
            hits=read_pass(folder/(key+'-sky-IndexOB-0001.exr'))[:,:,0]
            keep=np.abs(hits-2)<.25
            assert keep.mean()>.8
            levels[mode]=(diffuse+direct)[keep].mean(axis=0)
            if near_link is not None:tree.links.remove(near_link)
        normal,black=levels['sand'],levels['absorbing']
        weights=np.array([.2126,.7152,.0722])
        readings[patch]={'rgb_with':normal.tolist(),'rgb_without':black.tolist(),
                         'removed_fraction':float(1-(black@weights)/(normal@weights))}
        if 'absorbing-near' in levels:
            readings[patch]['within_two_metres_removed_fraction']=float(1-(levels['absorbing-near']@weights)/(normal@weights))
    socket.default_value=reflectance
    assert readings['shaded']['removed_fraction']>readings['sunlit']['removed_fraction']>0
    report['sand_reflection_check']=readings

# Isolate direct solar visibility at the actual sand surface. The second
# exposure has the very same triangles and normals but no casters. Dividing
# cancels surface orientation and material, so the live shader can still light
# its fine slopes. Vegetation is visible to shadow rays in the first exposure.
nt.nodes.remove(target)
direct_output=nt.nodes.new('CompositorNodeOutputFile')
direct_output.base_path=str(folder)
direct_output.format.file_format='OPEN_EXR'
direct_output.format.color_depth='32'
nt.links.new(layer.outputs['DiffDir'],direct_output.inputs[0])
vl.use_pass_position=vl.use_pass_object_index=vl.use_pass_normal=vl.use_pass_diffuse_indirect=False
scene.cycles.samples=32
scene.cycles.diffuse_bounces=0
sun_data.energy=daylight['sunEnergy']
bg.inputs['Strength'].default_value=0
apron=survey['apron']
span=apron['span']
pixels=apron['pixels']
eye=((apron['left']+span/2)/1000,(span/2-apron['nearZ'])/1000,16)
survey_view(eye,(0,0,-1),pixels,pixels,span/1000)
receivers=[o for o in scene.objects if o.type=='MESH']
for obj in receivers:
    obj.visible_camera=obj.pass_index==1
for mode in ('occupied','open'):
    if mode=='open':
        for obj in receivers:
            if obj.pass_index==1:obj.visible_shadow=False
            else:obj.hide_render=True
        vl.use_pass_normal=vl.use_pass_object_index=True
        for name in ('Normal','IndexOB'):
            socket=direct_output.file_slots.new('receiver-'+name+'-')
            nt.links.new(layer.outputs[name],socket)
    direct_output.file_slots[0].path='sand-'+mode+'-'
    bpy.ops.render.render()
occupied=read_pass(folder/'sand-occupied-0001.exr')[:,:,0]
opened=read_pass(folder/'sand-open-0001.exr')[:,:,0]
ground_id=read_pass(folder/'receiver-IndexOB-0001.exr')[:,:,0]
is_ground=np.abs(ground_id-1)<.25
normal=read_pass(folder/'receiver-Normal-0001.exr')
cosine=np.einsum('ijk,k->ij',normal,sun_dir)
measured=is_ground&(opened>beam*.004)
disk_radius=math.sin(math.radians(daylight['solarDiameter']/2))
# On a back-facing heightfield facet the ray enters the sand immediately.
# An open reference can have zero signal here even with every caster removed.
# Keep that known zero separate from the thin band of uncertain grazing hits.
lee=is_ground&(~measured)&(cosine< -disk_radius)
valid=measured|lee
visibility=np.zeros_like(opened)
np.divide(occupied,opened,out=visibility,where=measured)
visibility=np.clip(visibility,0,1)
# Interpolate the remaining grazing pixels between their measured neighbours.
coverage=float(valid.mean())
facing=is_ground&(cosine>.08)
assert is_ground.mean()>.995 and facing.any() and measured[facing].mean()>.985
for _ in range(4):
    if valid.all():break
    weights=np.pad(valid.astype(np.float32),1,mode='edge')
    samples=np.pad(visibility*valid,1,mode='edge')
    count=weights[:-2,1:-1]+weights[2:,1:-1]+weights[1:-1,:-2]+weights[1:-1,2:]
    total=samples[:-2,1:-1]+samples[2:,1:-1]+samples[1:-1,:-2]+samples[1:-1,2:]
    fill=(~valid)&(count>0)
    visibility[fill]=total[fill]/count[fill]
    valid|=fill
np.save(folder/'apron-sun.npy',np.rint(visibility[::-1]*255).astype(np.uint8))
report['apron_sun']={'texel_mm':span/pixels,'usable_direct_fraction':coverage,
                     'measured_fraction':float(measured.mean()),'back_facing_fraction':float(lee.mean()),
                     'occluded_fraction':float(np.mean(visibility<.5))}
assert coverage>.97 and .025<report['apron_sun']['occluded_fraction']<.75
(folder/'transport.json').write_text(json.dumps(report,indent=2))
print('Diffuse transfer',report,flush=True)
