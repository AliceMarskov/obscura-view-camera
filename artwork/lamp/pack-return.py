"""Pack local unit-albedo diffuse return, with one run per viewer mesh."""
import json,sys
from pathlib import Path
import numpy as np
from PIL import Image
survey=Path(sys.argv[1]);target=Path(sys.argv[2])
setup=json.loads((survey/'set.json').read_bytes())
light=np.load(survey/'daylight.npy')
assert light.shape==(sum(s['count'] for s in setup['surfaces']),3)
assert np.quantile(light,.9999)<setup['range'],'Increase the light chart range'
blocks=[np.array([[76,82,1]],np.uint8)]
cursor=0
for s in setup['surfaces']:
    count=s['count']
    blocks.append(np.array([[count&255,(count>>8)&255,count>>16]],np.uint8))
    blocks.append(np.rint(255*np.sqrt(np.minimum(light[cursor:cursor+count]/setup['range'],1))).astype(np.uint8))
    cursor+=count
pixels=np.concatenate(blocks);width=768
image=np.zeros(((len(pixels)+width-1)//width,width,3),np.uint8)
image.reshape(-1,3)[:len(pixels)]=pixels
Image.fromarray(image).save(target,lossless=True,exact=True,method=6)
