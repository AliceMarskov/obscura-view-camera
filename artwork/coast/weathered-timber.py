"""A periodic 192 × 256 mm piece of riven wood and its paint adhesion.

R = fibre height, G = adhesion of an individual paint scale, B = porous
earlywood, A = openings in the fibres. All four channels are linear data.
"""
from pathlib import Path
import numpy as np
from PIL import Image


def timber_stock():
    size, width, length = 1024, 192., 256.
    rng = np.random.default_rng(45913)
    y, x = (np.indices((size, size), dtype=np.float32) + .5) / size

    def noise(u, v, nx, ny):
        grid = rng.uniform(-1, 1, (ny, nx)).astype(np.float32)
        sx, sy = u*nx, v*ny
        ix, iy = np.floor(sx).astype(int), np.floor(sy).astype(int)
        a, b = sx-ix, sy-iy
        a, b = a*a*(3-2*a), b*b*(3-2*b)
        low = (1-a)*grid[iy % ny, ix % nx]+a*grid[iy % ny, (ix+1) % nx]
        high = (1-a)*grid[(iy+1) % ny, ix % nx]+a*grid[(iy+1) % ny, (ix+1) % nx]
        return low*(1-b)+high*b

    bent = x + (.89*noise(x,y,7,4) + .29*noise(x,y,14,8))/width
    bands = 39*bent + 1.3*noise(bent,y,9,3) + .16*noise(bent,y,34,7)
    late = np.exp(-((np.sin(np.pi*bands)/.48)**2))
    pores = .65*noise(bent,y,203,37) + .35*noise(bent,y,425,105)
    porous = np.clip(.57-.48*late+.27*pores+.18*noise(bent,y,57,13),0,1)
    height = .42+.27*late+.115*pores+.07*noise(bent,y,138,19)

    # Fine checks grow along a local fibre. A few split in two as they open.
    cracks = np.zeros_like(x)
    for _ in range(340):
        cx,cy = rng.random(2)*[width,length]
        extent = 3+rng.random()**2*43
        radius = .14+.47*rng.random()**1.8
        swing = rng.uniform(-1.4,1.4)
        px = np.arange(np.floor((cx-5)*size/width),np.ceil((cx+5)*size/width)+1,dtype=int)
        py = np.arange(np.floor((cy-extent)*size/length),np.ceil((cy+extent)*size/length)+1,dtype=int)
        dx=(px[None,:]+.5)*width/size-cx
        along=((py[:,None]+.5)*length/size-cy)/extent
        taper=np.maximum(0,1-along*along)
        across=dx-swing*along-.35*np.sin(rng.random()*6+3.8*along)
        line=taper*np.exp(-(across/(radius*(.32+.68*taper)))**2)
        region=np.ix_(py % size,px % size)
        cracks[region]=np.maximum(cracks[region],line)
    height=np.clip(height-.38*cracks,0,1)

    # Discrete flakes share broken boundaries. Bond strength differs between
    # adjacent scales, even in a patch exposed to the same amount of spray.
    nc,nr=50,29
    pu=(bent+.006*noise(x,y,63,24))*nc
    pv=(y+.010*noise(x,y,39,41))*nr
    ix,iy=np.floor(pu).astype(int),np.floor(pv).astype(int)
    seeds=rng.uniform(.10,.90,(nr,nc,2))
    bond=rng.uniform(.10,.88,(nr,nc))
    first=np.full_like(x,np.inf); second=first.copy(); cell=np.zeros_like(x)
    for dy in range(-2,3):
        for dx in range(-2,3):
            col,row=(ix+dx)%nc,(iy+dy)%nr
            d=(ix+dx+seeds[row,col,0]-pu)**2+(iy+dy+seeds[row,col,1]-pv)**2
            near=d<first
            second=np.where(near,first,np.minimum(second,d))
            cell=np.where(near,bond[row,col],cell)
            first=np.minimum(first,d)
    edge=np.exp(-((np.sqrt(second)-np.sqrt(first))/.12)**2)
    adhesion=np.clip(.15+.64*cell+.13*late+.10*pores-.19*edge-.15*cracks,0,1)
    # Image rows run down. Stock coordinates follow the length of the board.
    # Keep alpha well above zero so browser image decoders can round-trip the
    # RGB data even if they store intermediate pixels premultiplied by alpha.
    return np.uint8(255*np.stack([height,adhesion,porous,(180+75*cracks)/255],axis=-1)+.5)


if __name__ == '__main__':
    output=Path(__file__).resolve().parents[2]/'public/scenery/coast-timber-detail.webp'
    Image.fromarray(timber_stock()).save(output,lossless=True,method=6,exact=True)
