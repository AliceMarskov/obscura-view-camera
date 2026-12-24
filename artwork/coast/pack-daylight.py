"""Pack the linear data charts losslessly, retaining RGB even at transparent borders."""
from pathlib import Path
import json
import math
import shutil
import sys
import numpy as np
from PIL import Image

def exterior(core,field):
    # Blender's bottom row is y=0. The empty area above the hood holds six
    # lower-frequency diffuse charts without changing the original UVs.
    assert core.shape==(512,1024,4) and field.shape==(80,512,4)
    extended=core.copy()
    extended[:80,512:]=field[::-1]
    return extended

if '--extend' in sys.argv:
    base,secondary,output=map(Path,sys.argv[1:4])
    core=np.asarray(Image.open(base))
    data=exterior(core,np.load(secondary))
    Image.fromarray(data).save(output,lossless=True,method=6,exact=True)
    assert np.array_equal(data,np.asarray(Image.open(output)))
    sys.exit(0)

src,dst=map(Path,sys.argv[1:3])
apron=np.load(src/'apron-sun.npy')
layout=json.loads((src/'survey.json').read_text())
survey=layout['apron']
size=survey['pixels']
assert apron.shape==(size,size)
def patch(x,z,radius):
    # PNG/WebP image rows count from the top. The 3D texture origin is below.
    u=round((x-survey['left'])*size/survey['span']-.5)
    v=round((z-survey['nearZ']+survey['span'])*size/survey['span']-.5)
    return apron[v-radius:v+radius+1,u-radius:u+radius+1]/255.
def reading(x,z,radius=4):
    return float(patch(x,z,radius).mean())
# Older surveys measured the shelter's roof edge on the level side yard.
checks=survey.get('daylightChecks',{
    'open':[(-1600,13400),(-4100,16300),(-4900,16700)],
    'shaded':[(3820,16300)],
    'edge':[(3420,16300),(3480,16300),(3540,16300)]})
# Sample large patches on open sand so a heel print cannot count as deep shade.
assert min(reading(x,z,60) for x,z in checks['open'])>.82, 'missing sun on the approach or its seaward margin'
assert max(reading(x,z) for x,z in checks['shaded'])<.12, 'missing cast shadow at a surveyed receiver'
bright,middle,dark=[reading(x,z) for x,z in checks['edge']]
assert .25<middle<.75 and bright>middle+.16 and middle>dark+.16, 'finite solar penumbra is missing'
# Both fixed foregrounds should contain sunlit sand among the shadows at
# the edge of the track. Each patch covers about 76 cm square on the ground.
for x,z in checks.get('mixed',[]):
    sunlight=patch(x,z,60)
    assert (sunlight>.8).mean()>.2 and (sunlight<.2).mean()>.2, 'foreground shadow has lost its sunlit gaps'
for input_name,output_name in [('transfer','coast-diffuse'),('ground','coast-yard-light'),('cedar-light','coast-cedar-light'),('apron-sun','coast-apron-sun')]:
    data=apron if input_name=='apron-sun' else np.load(src/(input_name+'.npy'))
    if input_name=='transfer':
        data=exterior(data,np.load(src/'outer.npy'))
    Image.fromarray(data).save(dst/(output_name+'.webp'),lossless=True,method=6,exact=True)
if 'marram' in layout:
    grid=layout['marram'];nx,ny,nz=grid['count'];cols=grid['columns']
    leaves=np.load(src/'marram-light.npy')
    assert leaves.shape==(nz*math.ceil(ny/cols),nx*cols,3)
    assert leaves[:,:,0].min()<60 and leaves[:,:,1].max()==255, 'missing shading inside the grass'
    Image.fromarray(leaves).save(dst/'coast-marram-light.webp',lossless=True,method=6)
shutil.copyfile(src/'coast-sky.hdr',dst/'coast-sky.hdr')
