"""Read numerical points from the three published Fuji plots and WO Fig. 12.
The published files remain in the input directory. No graphics are redistributed.
Usage: python read-plots.py /path/to/chart-inputs
"""
from pathlib import Path
from PIL import Image
import numpy as np
import sys,json
src=Path(sys.argv[1])
heights=[0,2.5,5,7.5,10,12.5,15,17.5,20,22.5,25,27]
fuji={}
for i,f,x0,pitch in [(95,10,23.9,14.18),(96,20,23.6,14.17),(97,40,23.5,14.15)]:
    a=np.asarray(Image.open(src/f'mtf{i}.png').convert('RGB'),float)
    assert a.shape==(322,458,3)
    R,G,B=a[:141,:412,:].transpose(2,0,1)
    # red dashed M and continuous blue S. Take an ink-weighted centre per column.
    rows=[]
    for h in heights:
        record={'h':h}
        for channel,ink in [('S',B-R),('M',R-B)]:
            y,x=np.where((ink>45)&(np.arange(412)>=x0-1))
            xs,ys=[],[]
            for px in np.unique(x):
                mask=x==px
                xs.append(px)
                ys.append(np.average(y[mask],weights=ink[y[mask],px]))
            pos=x0+h*pitch
            if not h and channel=='S': continue
            if min(abs(np.array(xs)-pos))>6.2: raise ValueError((f,channel,h,'gap'))
            row=np.interp(pos,xs,ys)
            record[channel]=min(1.,round(float((281.9-row)/264.7),4))
        if not h: record['S']=record['M']  # co-located at the axis
        rows.append(record)
    fuji[str(f)]=rows
    print(f,rows)
# WO 2024/195273 A1, original PDF, pdftoppm -scale-to 4800 -f 126 -l 126 -singlefile -gray -png patent.pdf plate12
# The drawing is rotated. The dotted zero axis has a small scan skew.
A=np.asarray(Image.open(src/'plate12.png').convert('L'))<128
assert A.shape==(4800,3392)
def at(angle):
    # Field axis labelled omega from 0 to 54.6 degrees. Read at interior samples only.
    x=round(1428-(1428-606)*angle/54.6)
    centre=1773.8+2.1*(1428-x)/822
    v=[]
    for px in range(x-2,x+3):
        z=np.flatnonzero(A[1740:1824,px])+1740
        # Exclude the dashed coordinate line. Falling on the line means near zero.
        use=z[np.abs(z-centre)>3]
        v.append((centre-np.median(use))/30.8 if len(use) else 0)
    return round(float(np.median(v)),2)
patent=[dict(angle=a,dist=at(a)) for a in [15,20,25,30,35,40,45,48,50,52,54.6]]
print('Fig.12',patent)
Path('references.json').write_bytes((json.dumps(dict(fuji=fuji,patent=patent),indent=1)+'\n').encode())
