"""Develop the independent Cycles EXRs on the workbench exposure scale."""
import argparse
import json
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter


def print_linear(rgb, shot):
    # The column vectors below are the ones in three's AgXToneMapping; image
    # arrays multiply them as row vectors. Use the same glass lift, fixed EV,
    # colour balance and cosine falloff. No per-image histogram matching.
    h, w = rgb.shape[:2]
    y, x = np.ogrid[:h, :w]
    r = shot['rig']
    zoom = shot['crop'][0]
    dx = ((x+.5)/w-.5)*r['width']/zoom
    dy = ((y+.5)/h-.5)*r['height']/zoom
    d = r['extension']
    illum = (r['focal']*d / (dx*dx+dy*dy+d*d))**2
    color = (rgb*illum[:,:,None]+.0015)*[1.057,1,.943]*2**1.55
    color = color @ [[.6274,.0691,.0164],[.3293,.9195,.0880],[.0433,.0113,.8956]]
    color = color @ [[.856627,.137319,.111898],[.095121,.761242,.076799],[.048252,.101439,.811302]]
    ev = np.clip((np.log2(np.maximum(color,1.e-10))+12.47393)/16.5,0,1)
    c2 = ev*ev
    c4 = c2*c2
    color = 15.5*c4*c2 - 40.14*c4*ev + 31.96*c4-6.868*c2*ev+.4298*c2+.1191*ev-.00232
    color = color @ [[1.127101,-.141330,-.141330],[-.110607,1.157824,-.110607],[-.016494,-.016494,1.251936]]
    color = np.maximum(0,color)**2.2
    color = np.clip(color @ [[1.6605,-.1246,-.0182],[-.5876,1.1329,-.1006],[-.0728,-.0083,1.1187]],0,1)
    srgb = np.where(color<.0031308, 12.92*color, 1.055*color**(1/2.4)-.055)
    return np.rint(255*srgb).astype('u1')


def compare(root):
    results = {}
    rgb = lambda f: np.asarray(Image.open(f).convert('RGB'), dtype=np.int16)
    for s in json.loads((root/'reference-cameras.json').read_text(encoding='utf8')):
        key = s['id']
        base = root/'cycles'/key
        reference = print_linear(np.load(base.with_suffix('.npy')), s)
        Image.fromarray(reference).save(base.with_suffix('.png'))
        mask = np.load(base.with_name(key+'-mask.npy')) > .99
        mask = np.asarray(Image.fromarray(mask).convert('L').filter(ImageFilter.MinFilter(7))) == 255
        normals = np.load(base.with_name(key+'-normal.npy'))
        bevel = mask & (normals[:,:,2] > .25) & (normals[:,:,2] < .94)
        stats = {}
        for title, area in [('cast', mask), ('bevel', bevel)]:
            errors = {}
            for edition in ('control','after'):
                photo = rgb(root/edition/('weighbridge-'+key+'.png'))
                diff = np.abs(photo[area]-reference[area])
                errors[edition] = {'MAE':float(diff.mean()), 'p95':float(np.percentile(diff,95))}
            stats[title] = {'pixels':int(area.sum()), **errors}
        results[key] = stats
    (root/'reference-errors.json').write_text(json.dumps(results, indent=2))
    print(json.dumps(results, indent=2))


if __name__ == '__main__':
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument('root', type=Path)
    compare(cli.parse_args().root)
