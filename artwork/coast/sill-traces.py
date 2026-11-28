"""Four original sill drainage fields, laid out 2 by 2, top row first.

R is the broad stain, G the concentrated rivulets and B the faint dried rim.
Distances are normalized to each measured sill width and its fall on the wall.
"""
from pathlib import Path
import numpy as np
from PIL import Image


def smooth(lo,hi,value):
    k=np.clip((value-lo)/(hi-lo),0,1)
    return k*k*(3-2*k)


def deposit(seed, outlets):
    rng=np.random.default_rng(seed)
    size=384
    y,x=(np.indices((size,size))+.5)/size
    broad=np.zeros_like(x)
    streams=np.zeros_like(x)
    residue=np.zeros_like(x)
    for at,reach,power in outlets:
        end=np.clip(reach+.07*np.sin(x*53),.09,1.03)
        fade=1-smooth(end*.46,end,y)
        radius=rng.uniform(.032,.059)
        wave=rng.uniform(0,6.28)
        curve=rng.uniform(-.034,.034)*y+.009*np.sin(y*9+wave)+.0038*np.sin(y*43+wave)
        u=x-at-curve
        width=radius*(.92+.15*np.sin(y*24+wave)-.56*y)
        plume=np.exp(-.72*(u/width)**2)*fade*power
        broad=1-(1-broad)*(1-.90*plume)
        # One rivulet branches around fibres, then starves before the broad
        # discoloured patch ends. A narrower one follows an adjacent channel.
        for offset,scale,stop in [(0,.38,1),(.56,.17,.73),(-.62,.15,.57)]:
            fork=offset*radius*(.24+.76*smooth(0,.32,y))
            grain=.0025*np.sin(52*y+wave+offset)+.0014*np.sin(111*y-wave)
            across=u-fork-grain
            finger=np.exp(-.85*(across/(width*scale))**2)
            finger*=1-smooth(end*.51*stop,end*stop,y)
            strength=np.clip(finger*(.66+.18*np.cos(y*17+wave)+.15*np.cos(45*y+offset))*power,0,1)
            streams=1-(1-streams)*(1-strength)
        boundary=np.exp(-((np.abs(u)-.96*width)/(.105*width))**2)
        residue=np.maximum(residue,boundary*plume*.65)
    source=smooth(.001,.012,y)
    return np.uint8(255*np.clip(np.stack((broad,streams,residue),axis=-1)*source[...,None],0,1)+.5)


if __name__=='__main__':
    layouts=[
        [(.155,.94,1),(.238,.67,.90),(.365,.85,.93),(.466,.38,.62),(.629,.72,.87),(.811,.59,.78),(.851,.80,.98)],
        [(.148,.75,.96),(.206,.32,.56),(.322,.69,.87),(.504,.91,.97),(.594,.53,.77),(.78,.49,.65),(.845,.77,.95)],
        [(.150,.90,.95),(.273,.44,.70),(.407,.56,.74),(.525,.40,.48),(.676,.85,.98),(.804,.60,.77),(.851,.74,.92)],
        [(.149,.78,.95),(.214,.65,.77),(.413,.47,.76),(.568,.84,.92),(.689,.36,.51),(.824,.62,1)],
    ]
    plates=[deposit(2731+i*733,layout) for i,layout in enumerate(layouts)]
    atlas=np.vstack((np.hstack(plates[:2]),np.hstack(plates[2:])))
    out=Path(__file__).resolve().parents[2]/'public/scenery/coast-sill-traces.webp'
    Image.fromarray(atlas).save(out,lossless=True,method=6)
