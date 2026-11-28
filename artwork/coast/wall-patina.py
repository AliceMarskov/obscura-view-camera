"""An original 12.288 m field of weathered cedar. One texel spans 8 mm."""
import argparse
from io import BytesIO
from pathlib import Path
import struct
import numpy as np
from PIL import Image


def patina(size=1536, fibre_grids=None):
    rng=np.random.default_rng(42017)
    y,x=(np.indices((size,size),dtype=np.float32)+.5)/size
    def noise(nx,ny,keep=False):
        stock=rng.uniform(-1,1,(ny,nx)).astype(np.float32)
        if keep and fibre_grids is not None:
            fibre_grids.append(np.floor((stock.astype(np.float64)+1)*32767.5+.5).astype('<u2'))
        u,v=x*nx,y*ny
        i,j=u.astype(int),v.astype(int)
        a,b=u-i,v-j
        a,b=a*a*(3-2*a),b*b*(3-2*b)
        return ((1-b)*((1-a)*stock[j,i]+a*stock[j,(i+1)%nx])
                +b*((1-a)*stock[(j+1)%ny,i]+a*stock[(j+1)%ny,(i+1)%nx])).astype(np.float32)
    def soft(lo,hi,v):
        t=np.clip((v-lo)/(hi-lo),0,1)
        return t*t*(3-2*t)
    # Torn, sometimes disconnected margins. All layers wrap, including the
    # footprints of colonies which straddle an edge of the survey.
    boundary=.39*noise(71,57)+.27*noise(143,112)+.16*noise(279,255)+.13*noise(624,473)
    fibre=noise(560,106,True)*.58+noise(255,66,True)*.42
    cloud=noise(14,11)
    dark=np.zeros_like(x);bloom=np.zeros_like(x)
    for _ in range(158):
        centre=rng.uniform(0,size,2)
        spread=rng.uniform(10,48);strength=rng.uniform(.48,.96)
        for _ in range(rng.integers(2,7)):
            cx,cy=centre+rng.normal(0,[spread,spread*.73])
            w=rng.uniform(6,35); h=w*rng.uniform(.63,2.9)
            skew=rng.uniform(-.32,.32)
            ix=np.arange(int(cx-2*w-.65*h)-1,int(cx+2*w+.65*h)+2)
            iy=np.arange(int(cy-2*h)-1,int(cy+2*h)+2)
            area=np.ix_(iy%size,ix%size)
            dy=(iy[:,None]+.5-cy)/h
            dx=(ix[None,:]+.5-cx-skew*dy*h)/w
            r=np.sqrt(dx*dx+dy*dy)+boundary[area]+.16*fibre[area]
            stain=(1-soft(.10,1.26,r))*strength*(.84+.23*fibre[area])
            dark[area]=np.maximum(dark[area],stain)
            if rng.random()<.42:
                # Occasional flecks of grey deposit on an old drying margin.
                rim=(1-soft(.045,.26,np.abs(r-.83)))*soft(-.23,.59,boundary[area]+.5*fibre[area])
                bloom[area]=np.maximum(bloom[area],rim*rng.uniform(.35,.72))
    # A finer peppering in the sheltered wood joins larger marks optically
    # at a distance. Some patches are bare and sun-bleached in between.
    pepper=soft(.13,.75,fibre+.48*boundary)*soft(-.08,.70,cloud+.40*noise(43,39))
    core=soft(.33,.74,dark+.18*boundary+.13*fibre)
    dark=np.clip(.84*dark+.43*core*(.84+.16*fibre)+.33*pepper*(1-dark),0,1)
    bloom=np.maximum(bloom,.38*soft(.15,.81,-cloud+.35*fibre)*soft(.23,.78,boundary-.26*fibre))
    return np.uint8(np.clip(np.stack([dark,bloom,.5+.5*fibre],axis=-1),0,1)*255+.5)


weight_scale=65536


def grid_axis(pixels, count):
    uv=(np.arange(pixels)+.5)*count/pixels
    i=uv.astype(int)
    t=uv-i
    return i,(i+1)%count,np.floor(t*t*(3-2*t)*weight_scale+.5).astype(np.int64)


def wash_recipe(blue, grids):
    """Rebuild full-resolution wash from its two source grids plus exact rounding corrections."""
    h,w=blue.shape
    response=np.zeros((h,w),np.int64)
    for grid,amount in zip(grids,(58,42),strict=True):
        ny,nx=grid.shape
        x,right,wx=grid_axis(w,nx)
        y,below,wy=grid_axis(h,ny)
        values=grid.astype(np.int64)
        rows=(weight_scale*values[y]+wy[:,None]*(values[below]-values[y])+weight_scale//2)//weight_scale
        response+=amount*(weight_scale*rows[:,x]+wx*(rows[:,right]-rows[:,x]))
    unit=100*weight_scale*257
    estimate=((response+unit//2)//unit).astype(np.uint8)
    # The GPU's data texture starts at the bottom row. Address the corrections
    # in the same order so the viewer never needs an extra image-sized copy.
    exact=blue[::-1].ravel()
    indices=np.flatnonzero(estimate[::-1].ravel()!=exact)
    corrections=((indices<<8)|exact[indices]).astype('<u4')
    header=struct.pack('<4s6HI',b'CWS1',w,h,*grids[0].shape[::-1],*grids[1].shape[::-1],len(indices))
    return header+b''.join(g.tobytes() for g in grids)+corrections.tobytes()


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--output-dir',type=Path,default=Path(__file__).resolve().parents[2]/'public/scenery')
    parser.add_argument('--check',action='store_true',help='Verify the saved masks and wash recipe against the authored field')
    args=parser.parse_args()
    grids=[]
    master=patina(fibre_grids=grids)
    packed=wash_recipe(master[:,:,2],grids)
    # Only R/G are uploaded from this opaque image. Neutral blue also gives
    # an ordinary image preview a stable background in authoring tools.
    master[:,:,2]=128
    masks=args.output_dir/'coast-wall-patina.webp'
    wash=args.output_dir/'coast-joinery-wash.bin'
    if args.check:
        with Image.open(masks) as picture:
            np.testing.assert_array_equal(np.asarray(picture.convert('RGB')),master)
        if wash.read_bytes()!=packed:
            raise ValueError('Joinery wash recipe differs from its source')
    else:
        args.output_dir.mkdir(parents=True,exist_ok=True)
        encoded=BytesIO()
        Image.fromarray(master).save(encoded,format='WEBP',lossless=True,method=6,quality=80)
        masks.write_bytes(encoded.getvalue())
        wash.write_bytes(packed)
    print(f'{masks.stat().st_size:,} mask bytes, {len(packed):,} wash bytes, {struct.unpack_from("<I",packed,16)[0]:,} corrected texels')
