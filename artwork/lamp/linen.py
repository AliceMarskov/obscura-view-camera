"""Author the full cloth and its repeating yarn material in millimetres."""
from pathlib import Path
import json

import numpy as np
from PIL import Image
from yarn_field import pack_yarn

out = Path(__file__).resolve().parents[2] / 'public/scenery'
cut = json.loads((Path(__file__).resolve().parents[2] / 'src/scenes/lamp-cloth.json').read_text())
tau = 2*np.pi

def save(name, rgba):
    pixels = np.rint(np.clip(rgba, 0, 1)*255).astype('uint8')
    Image.fromarray(pixels).save(out/name, lossless=True, exact=True, method=6)

def broken_staples(height, pigment, rng):
    """Short fibres felt into adjacent crossings in small patches of the cloth."""
    rows,cols=height.shape
    mm_x,mm_y=cut['tileWidth']/cols,cut['tileDepth']/rows
    for _ in range(245):
        cx,cy=rng.uniform(0,cols),rng.uniform(0,rows)
        spread=rng.uniform(.28,1.75)
        for _ in range(rng.integers(2,12)):
            x=cx+rng.normal(0,spread)/mm_x; y=cy+rng.normal(0,spread)/mm_y
            angle=rng.integers(2)*np.pi/2+rng.normal(0,.46)
            co,si=np.cos(angle),np.sin(angle)
            length=rng.uniform(.42,1.62); radius=rng.uniform(.027,.064)
            bend=rng.uniform(-.19,.19); wiggle=rng.uniform(-.048,.048)
            reach=length/2+abs(bend)+abs(wiggle)+2*radius
            xs=np.arange(int(np.floor(x-reach/mm_x)),int(np.ceil(x+reach/mm_x))+1)
            ys=np.arange(int(np.floor(y-reach/mm_y)),int(np.ceil(y+reach/mm_y))+1)
            dx,dy=(xs-x)*mm_x,(ys[:,None]-y)*mm_y
            t=.5+(co*dx+si*dy)/length
            arc=np.clip(t,0,1)*np.pi
            side=co*dy-si*dx-bend*np.sin(arc)-wiggle*np.sin(3*arc)
            crown=np.sqrt(np.maximum(0,1-(side/radius)**2))
            cover=crown*np.sin(arc)**.45
            here=np.ix_(ys%rows,xs%cols)
            dye=rng.uniform(.68,.98) if rng.random()<.77 else rng.uniform(.34,.58)
            pigment[here]+=cover*(dye-pigment[here])
            bridge=np.maximum(.06-height[here],0)+rng.uniform(.018,.039)*crown
            height[here]+=cover*bridge


def yarns():
    rng = np.random.default_rng(46371)
    size = 1536
    uv=(np.arange(size,dtype='float32')+.5)/size
    u,v=np.meshgrid(uv,1-uv)
    nw,nf=cut['warpEnds'],cut['weftPicks']
    assert nw%2==nf%2==0  # alternating crossings must also meet at the tile edges

    def along_yarn(field, yarn, along):
        pos=along*field.shape[1]; first=np.floor(pos).astype('int32'); t=pos-first
        t=(t*t*(3-2*t)).astype('float32')
        return (1-t)*field[yarn,first%field.shape[1]]+t*field[yarn,(first+1)%field.shape[1]]

    def thread(across,along,count,spacing_scatter):
        # Uneven reed spacing and beat-up change the centres, not just yarn
        # widths. Neighbouring courses bunch gently and the repeat still closes.
        scatter=rng.normal(0,1,count)
        run=(np.roll(scatter,1)+2*scatter+np.roll(scatter,-1))/3
        spacing=np.clip(1+spacing_scatter*(.64*scatter+.63*run),.72,1.31)
        boundaries=np.r_[0,np.cumsum(spacing)]; boundaries/=boundaries[-1]
        # Adjacent yarns share some compression. Vary its direction and
        # extent locally so whole bands do not swing back and forth together.
        drift_rng=np.random.default_rng(24680+count)
        def local_sett(ends,picks):
            field=drift_rng.uniform(-1,1,(ends,picks)).astype('float32')
            pos=across*ends; col=np.floor(pos).astype('int32'); t=pos-col
            t=(t*t*(3-2*t)).astype('float32')
            return (1-t)*along_yarn(field,col%ends,along)+t*along_yarn(field,(col+1)%ends,along)
        bunch=.38*local_sett(14,11)+.17*local_sett(29,24)
        phase=across+bunch/count
        course=(np.floor(phase)*count+np.interp(phase%1,boundaries,np.arange(count+1))).astype('float32')
        left=np.floor(course-.5).astype('int32'); t=(course-.5-left).astype('float32')
        for slots,amplitude in [(11,.29),(24,.092)]:
            centre=rng.uniform(-1,1,(count,slots)).astype('float32')
            drift=(1-t)*along_yarn(centre,left%count,along)+t*along_yarn(centre,(left+1)%count,along)
            course+=amplitude*drift
        idx=np.floor(course).astype('int32'); k=idx%count; side=(course-idx-.5).astype('float32')
        twist_phase=rng.uniform(0,tau,count).astype('float32')
        knob=np.zeros_like(along)
        for spread in [.029,.012,.006]:
            distance=(along-rng.random(count)[k]+.5)%1-.5
            knob+=rng.uniform(0,.37,count)[k]*np.exp(-(distance/spread)**2)
        fill=along_yarn(rng.uniform(-.11,.11,(count,16)).astype('float32'),k,along)
        gauge=rng.uniform(.78,.95,count).astype('float32')[k]+knob+fill
        cap=np.sqrt(np.maximum(0,1-(2*side/gauge)**2))
        twist=np.sin(tau*(2.6*side+along*72)+twist_phase[k])
        # A long run of one colour reads as a reed. Spun staples show their
        # lighter and darker portions for only part of the length of a yarn.
        dye=rng.uniform(-.028,.031,count).astype('float32')[k]+.15*knob
        dye+=along_yarn(rng.uniform(-.18,.18,(count,27)).astype('float32'),k,along)
        dye+=along_yarn(rng.uniform(-.14,.14,(count,72)).astype('float32'),k,along)
        # Staple fibres run a short distance along one yarn. Their width, hue
        # and twist vary independently. They disappear where that yarn dives.
        fuzz=np.zeros_like(along); lift=np.zeros_like(along)
        for segments,chance in [(30,.39),(61,.24)]:
            cell=along*segments; slot=np.floor(cell).astype(int)%segments
            def stock(): return rng.random((count,segments))[k,slot]
            t=cell-np.floor(cell)-(.24+.52*stock())
            c=(stock()-.5)*.78+t*(stock()-.5)*.29+.018*np.sin(tau*t*2+twist_phase[k])
            w=.041+.085*stock(); length=.11+.28*stock()
            staple=np.exp(-((side-c)/w)**2-(t/length)**4)*(stock()<chance)
            hue=stock();fuzz+=staple*np.where(hue>.34,.20+.33*hue,-.20-.20*hue)
            lift+=staple*(.008+.023*stock())
        fibrils=np.cos(tau*(side*3.6+along*(43 if count==nw else 47))+.77*np.sin(tau*along*4+twist_phase[k]))
        dye+=fuzz+.085*fibrils
        return course,idx,cap,knob,twist,dye,lift

    a,i,warp,sw,tw,dw,lw=thread(u,v,nw,.12)
    b,j,weft,sf,tf,df,lf=thread(v,-u,nf,.17)
    over_w=np.cos(np.pi*(i+b-.5)); over_f=-np.cos(np.pi*(j+a-.5))
    # Millimetre crowns turn down into the shed under the crossing yarn.
    # The recess between two yarns exposes darker, finer fibres lower down.
    floor=-.037
    hw=np.where(warp>0,.027+(.052+.024*sw+lw)*warp+.028*over_w+.005*tw*warp,floor)
    hf=np.where(weft>0,.028+(.054+.024*sf+lf)*weft+.029*over_f+.005*tf*weft,floor)
    height=np.maximum(hw,hf)
    def yarn_colour(cap,over,dye,twist,base):
        return (base+dye+.048*twist)*(.38+.62*cap)*(.85+.15*over)
    pigment=np.where(hw>hf,yarn_colour(warp,over_w,dw,tw,.77),yarn_colour(weft,over_f,df,tf,.75))
    loose=rng.standard_normal(u.shape)
    pigment=np.where((warp==0)&(weft==0),.119+.02*loose,pigment+.014*loose)
    broken_staples(height,pigment,np.random.default_rng(9321))
    dx=(np.roll(height,-1,1)-np.roll(height,1,1))/(2*cut['tileWidth']/size)
    dy=(np.roll(height,-1,0)-np.roll(height,1,0))/(2*cut['tileDepth']/size)
    length=np.sqrt(1+dx*dx+dy*dy)
    # RG holds the two signed components of the unit normal; B is the same
    # surface in mm above its lowest interstice. Store linear yarn reflectance
    # in A so minified crossings average their light rather than a dye code.
    reflectance=np.square(np.clip(pigment,0,1))
    sample=np.stack((.5-.5*dx/length,.5+.5*dy/length,(height-floor)/cut['reliefMm'],reflectance),axis=2)
    rgba=np.rint(np.clip(sample,0,1)*255).astype('uint8')
    (out/'lamp-linen-field.webp').write_bytes(pack_yarn(rgba,cut))


def cloth():
    rng = np.random.default_rng(17521)
    w,h=1664,1092
    u,v=np.meshgrid((np.arange(w)+.5)/w,1-(np.arange(h)+.5)/h)
    depth=cut['tableDepth']+cut['frontDrop']+cut['backDrop']
    z=(v-.5)*depth+cut['tableCenterZ']+(cut['frontDrop']-cut['backDrop'])/2
    x=(u-.5)*(cut['tableWidth']+2*cut['sideDrop'])
    def noise(nx,ny):
        small=Image.fromarray(rng.integers(0,256,(ny,nx),dtype='uint8'))
        return np.asarray(small.resize((w,h),Image.Resampling.BICUBIC)).astype(float)/255-.5
    broad,mottle,small=noise(23,16),noise(93,64),noise(317,233)
    def patch(cx,cz,rx,rz,slant=0):
        return np.exp(-(((x-cx-slant*(z-cz))/rx)**2+((z-cz)/rz)**2))
    # Partial printing from the base of a greasy socket. Broken arcs have a
    # dry core and an irregular wicked edge, with a quiet gap to the next mark.
    dx,dz=x-123,z+599
    angle=np.arctan2(dz,dx)
    radius=np.hypot(dx,1.035*dz)
    def sector(center,width):
        dist=np.angle(np.exp(1j*(angle-center)))
        return np.exp(-(dist/width)**4)
    spread=.45*np.sin(5*angle)+.56*np.cos(3*angle)+1.06*small
    dist=radius-33.2-spread
    deposits=(.82*sector(1.05,.63)+.56*sector(2.42,.39)+.34*sector(-.25,.23))
    ring=deposits*(.65*np.exp(-(dist/1.35)**2)+.35*np.exp(-((dist-.3)/3.0)**2))
    ring*=np.clip(.79+.42*small+.18*np.sin(21*angle),.18,1)
    grease=ring+.18*patch(112,-581,23,14,-.27)+.21*patch(-161,-702,45,25,.37)+.13*patch(293,-533,28,12)
    rubbed=.83*patch(94,-547,78,30,.90)+.46*patch(-177,-569,97,29,-.66)+.82*patch(155,-652,37,30)
    # Register the flattened nap to the actual bearing footprints. A tapered,
    # uneven halo extends a few courses beyond each foot into the photograph.
    def bearing(cx,cz,r,halo):
        dist=np.hypot(x-cx,z-cz)-r+1.45*small+.64*mottle
        return np.exp(-(np.maximum(0,dist)/halo)**2)
    pressure=np.maximum.reduce([bearing(cut['socketX'],cut['socketZ'],cut['socketRadius'],5.8),
        .77*bearing(cut['socketX']-4.8,cut['socketZ']+4.6,cut['socketRadius']-1.1,3.7),
        bearing(-95,-822,48,4.5),bearing(154,-816,139,6.2)])
    value=13*broad+8*mottle+5*small+4*rubbed-3*pressure
    colour=np.stack((93+value-21*grease,88+value-24*grease,77+value-23*grease),axis=2)/255
    pile=np.clip(1-.78*pressure-.41*rubbed-.33*grease,.18,1)
    save('lamp-linen-cloth.webp',np.dstack((colour,pile)))


if __name__=='__main__':
    yarns()
    cloth()
