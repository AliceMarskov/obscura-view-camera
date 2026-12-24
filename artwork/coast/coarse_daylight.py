"""Six orthographic receiver surveys in unused rows of the daylight atlas.
Only the diffuse sky and bounce terms are sampled. Direct sun stays dynamic.
"""
from pathlib import Path
import numpy as np

def capture_outer(scene,folder,capture,read_pass):
    for obj in scene.objects:
        if obj.pass_index==1 or obj.name.startswith(('Open-sand reference','Probe reference')):
            obj.visible_camera=False
    # Blender space. Each entry contains the viewing side and the image-right
    # unit vector. 80 squares across a 16 m footprint, with 3x supersampling.
    centre=np.array([1.5,4.9,5.2])
    length=16.
    axes=[((0,-1,0),(1,0,0)),((0,1,0),(-1,0,0)),
          ((-1,0,0),(0,-1,0)),((1,0,0),(0,1,0)),
          ((0,0,1),(1,0,0)),((0,0,-1),(1,0,0))]
    final=np.zeros((80,512,4),np.uint8)
    def neighbourhood(a):
        return a.reshape(80,3,80,3,-1).transpose(0,2,1,3,4).reshape(80,80,9,-1)
    for i,(normal,right) in enumerate(axes):
        back=np.array(normal)
        # Outside the entire scene footprint. The lower survey sees through
        # the sand only along primary rays; reflected light still sees sand.
        eye=centre+12*back
        key='outer-'+str(i)
        gain,pos=capture(key,tuple(eye),tuple(-back),240,240,length,tuple(right))
        n=read_pass(folder/(key+'-sky-Normal-0001.exr'))
        depth=neighbourhood((pos-centre)@back)[:,:,:,0]
        cos=neighbourhood(n@back)[:,:,:,0]
        rad=neighbourhood(gain)
        valid=(cos>.32)&(np.abs(depth)<7.92)
        # Prefer the median visible depth to suppress tiny bolts and thin
        # rims. Average only samples that belong to the same local surface.
        ordered=np.sort(np.where(valid,depth,np.inf),axis=2)
        median=np.take_along_axis(ordered,(valid.sum(2)//2)[:,:,None],axis=2)
        keep=valid&(np.abs(depth-median)<.17)
        count=keep.sum(2)
        rgb=np.sum(rad*keep[:,:,:,None],axis=2)/np.maximum(1,count[:,:,None])
        at=np.where(count>0,median[:,:,0],0)
        data=np.dstack((rgb/2,.5+at/length))
        data[count<2]=0
        final[:,i*84:i*84+80]=np.rint(np.clip(data,0,1)*255).astype('u1')
    np.save(Path(folder)/'outer.npy',final)
    return final
