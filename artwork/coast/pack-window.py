"""Pack directional daylight at a fitted sash, plus its weathered reflection lobe."""
import json
from pathlib import Path
import sys
import numpy as np
from window_atlas import compact_upper, save_window

folder,destination=map(Path,sys.argv[1:3])
survey=json.loads((folder/'survey.json').read_text())
upper='--upper-windows' in sys.argv
settings=survey['upper' if upper else 'window']
with np.load(folder/('upper-window-radiance.npz' if upper else 'window-radiance.npz')) as data:
    light=data['radiance'].astype(np.float32)
    sky=data['sky'].astype(np.float32)
ny,nx,h,w,channels=light.shape
assert (ny,nx,h,w)==(settings['rows']*settings['samplesV'],settings['cols']*settings['samplesU'],settings['tile'],settings['tile']*(2 if upper else 1))
assert np.isfinite(light).all() and light.max()>.8 and sky.max()>.8

# The fine lobe follows the setting of each pane. For the small weathered
# fraction, integrate a broad cosine-power lobe over incident exterior rays.
# Coordinates beneath the normal's horizon correspond to the interior.
span=np.pi*(2 if upper else 1)
el,az=np.meshgrid(((np.arange(h)+.5)/h-.5)*np.pi,((np.arange(w)+.5)/w-.5)*span,indexing='ij')
directions=np.stack((np.cos(el)*np.cos(az),np.cos(el)*np.sin(az),np.sin(el)),axis=-1)
tangent=np.stack((-np.sin(az),np.cos(az),np.zeros_like(el)),axis=-1)
bitangent=np.cross(directions,tangent)
soft=np.zeros_like(light)
soft_sky=np.zeros_like(sky)
weight=np.zeros((h,w),np.float32)
def response(k,samples,power):
    c=((k+.5)/samples)**(1/(1+power))
    s=np.sqrt(1-c*c)
    turn=k*np.pi*(3-np.sqrt(5))
    ray=directions*c+s*(tangent*np.cos(turn)+bitangent*np.sin(turn))
    ix=((np.arctan2(ray[:,:,1],ray[:,:,0])/span+.5)*w).astype(int)
    ix=ix%w if upper else np.clip(ix,0,w-1)
    iy=np.clip(((np.arcsin(np.clip(ray[:,:,2],-1,1))/np.pi+.5)*h).astype(int),0,h-1)
    return ray,ix,iy

if upper:
    # A far pane is seen from inside the cab. Convolve the incident lobe on
    # that side only, using the physical normal of its slightly mis-set sheet.
    taps=[response(k,40,45) for k in range(40)]
    for p in settings['probes']:
        y,x=p['y'],p['x']
        n=np.array(p['normal'])
        side=np.where(directions@n<0,-1.,1.)
        weight.fill(0)
        for ray,ix,iy in taps:
            valid=np.clip(12*side*(ray@n),0,1).astype(np.float32)
            soft[y,x]+=light[y,x,iy,ix]*valid[...,None]
            soft_sky[y,x]+=sky[y,x,iy,ix]*valid[...,None]
            weight+=valid
        soft[y,x]/=weight[...,None]
        soft_sky[y,x]/=weight[...,None]
else:
    for k in range(96):
        ray,ix,iy=response(k,96,4)
        exterior=np.clip(ray[:,:,0]*12,0,1).astype(np.float32)
        soft+=light[:,:,iy,ix,:]*exterior[...,None]
        soft_sky+=sky[:,:,iy,ix,:]*exterior[...,None]
        weight+=exterior
    soft/=weight[...,None]
    soft_sky/=weight[...,None]

def layout(field):
    return field.transpose(0,2,1,3,4).reshape(ny*h,nx*w,channels)

def write_linear(path,linear,upper_lobes=False):
    assert np.isfinite(linear).all() and (linear>1).mean()<.004
    linear=np.clip(linear,0,1)
    encoded=np.where(linear<=.0031308,12.92*linear,1.055*linear**(1/2.4)-.055)
    pixels=np.rint(255*encoded).astype(np.uint8)
    if upper_lobes:
        pixels=compact_upper(pixels,nx,ny,h)
    save_window(path,pixels)

def pack(path,sharp,broad):
    field=np.concatenate((layout(sharp),layout(broad)),axis=0 if upper else 1)
    write_linear(path,field[::-1]/settings['range'],upper_lobes=upper)

pack(destination,light,soft)
# The validation copy retains the lighting of the buildings and the sand.
# Only radiance from a reflection ray escaping directly to the sky is removed.
pack(folder/('upper-without-sky.webp' if upper else 'window-without-sky.webp'),light-sky,soft-soft_sky)
if upper:
    irradiance=np.load(folder/'loft-daylight.npy')
    assert np.max(irradiance)>.2 and np.mean(irradiance>0)>.18
    write_linear(destination.with_name('coast-loft-light.webp'),irradiance[::-1]/survey['loftChart']['range'])
print(destination,'broad sky B/G',soft_sky[:,:,:,:,2].mean()/soft_sky[:,:,:,:,1].mean())
