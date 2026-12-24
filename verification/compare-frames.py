"""Compare matching browser proofs without alignment, denoising or resampling."""
from pathlib import Path
import json
import argparse

import numpy as np
from PIL import Image


def detail(a):
    # Linear high-frequency contrast proxy in displayed code values, not MTF.
    luma = a @ np.array([.2126, .7152, .0722], dtype='f')
    return float(np.sqrt(sum(np.mean(np.diff(luma, axis=i)**2) for i in (0,1))))


def difference(a, b):
    before,after = [np.asarray(Image.open(f).convert('RGB'), dtype='f') for f in (a,b)]
    if after.shape != before.shape:
        raise ValueError('Image size changed: '+a.name)
    delta = after-before
    absolute = np.max(np.abs(delta),axis=2)
    value = detail(before)
    return dict(pixels=absolute.size, different=int(np.count_nonzero(absolute)),
                aboveOne=int(np.count_nonzero(absolute>1)), aboveThree=int(np.count_nonzero(absolute>3)),
                mean=float(np.mean(np.abs(delta))), rms=float(np.sqrt(np.mean(delta*delta))),
                bias=delta.mean(axis=(0,1),dtype='d').tolist(),
                p999=float(np.quantile(absolute,.999)), worst=int(absolute.max()),
                edgeContrastRatio=detail(after)/value if value else None)


def compare(first,second):
    metadata=[json.loads((path/'frames.json').read_text(encoding='utf8')) for path in (first,second)]
    a,b=[v['shots'] for v in metadata]
    if set(a)!=set(b) or not a:
        raise ValueError('Different sets of photographs')
    result={}
    for key in a:
        for field in ('rig','crop','width','height','samples'):
            if a[key][field]!=b[key][field]:
                raise ValueError('Mismatched exposure '+key+' / '+field)
        data=difference(first/(key+'.png'),second/(key+'.png'))
        print('%-34s  %7d >1  max %d  avg %.5f  99.9%% %.2f  edge %.5f' % (
            key, data['aboveOne'], data['worst'], data['mean'], data['p999'], data['edgeContrastRatio']))
        result[key]=data
    return dict(sources=[m['sourceHash'] for m in metadata], browsers=[m['edge'] for m in metadata], frames=result)


if __name__ == '__main__':
    cli=argparse.ArgumentParser(description=__doc__)
    for argument in ('first','second','output'):
        cli.add_argument(argument,type=Path)
    args=cli.parse_args()
    report=compare(args.first,args.second)
    args.output.write_text(json.dumps(report,indent=2)+'\n',encoding='utf8')
