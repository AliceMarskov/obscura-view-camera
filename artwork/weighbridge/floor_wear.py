"""Author the office's unique floor finish in metres. Run with Python + Pillow."""
from pathlib import Path
from random import Random
import math
import sys
import numpy as np

WIDTH, DEPTH, BOARD = 4.20, 6.55, .14


def planks():
    rng = Random(361)
    for i in range(30):
        start = 0.
        while start < DEPTH:
            end = min(DEPTH, start + (rng.uniform(.65, 2.9) if start == 0 else rng.uniform(1.8, 3.7)))
            if DEPTH - end < .45:
                end = DEPTH
            yield i, start, end
            start = end


def create(target):
    from PIL import Image, ImageDraw
    rng = np.random.default_rng(7917)
    width, height = 2400, 3744
    sx, sy = width/WIDTH, height/DEPTH
    target.mkdir(parents=True, exist_ok=True)
    # A photograph of wood has unequal illumination at its opposite edges.
    # Separate the smooth boundary term before it is used as repeating stock.
    # This preserves grain direction, including across a texture repeat.
    photo=Image.open(Path(__file__).resolve().parents[2]/'public/scenery/studio-walnut.webp').convert('RGB')
    log=np.log(np.maximum(np.asarray(photo,dtype='f')/255,1/255))
    f_h,f_w=log.shape[:2]
    jump=np.zeros_like(log)
    jump[0]=log[-1]-log[0];jump[-1]=-jump[0]
    jump[:,0]+=log[:,-1]-log[:,0];jump[:,-1]+=log[:,0]-log[:,-1]
    eigen=2*np.cos(2*np.pi*np.arange(f_h)[:,None]/f_h)+2*np.cos(2*np.pi*np.arange(f_w)/f_w)-4
    eigen[0,0]=1
    correction=np.fft.fft2(jump,axes=(0,1))/eigen[:,:,None];correction[0,0]=0
    even=log-np.fft.ifft2(correction,axes=(0,1)).real
    # Remove the broad photographic exposure gradient as well, retaining the
    # annual rings and scratches between 1 mm and a few centimetres.
    fy=np.fft.fftfreq(f_h)[:,None];fx=np.fft.fftfreq(f_w)
    smooth=np.exp(-2*np.pi**2*23**2*(fx*fx+fy*fy))
    broad=np.fft.ifft2(np.fft.fft2(even,axes=(0,1))*smooth[:,:,None],axes=(0,1)).real
    even-=.62*(broad-broad.mean(axis=(0,1)))
    Image.fromarray(np.rint(255*np.exp(even)).clip(0,255).astype('B')).save(target/'balanced-oak.png')
    x = (np.arange(width, dtype='f') + .5)/sx - WIDTH/2
    y = (np.arange(height, dtype='f')[:, None] + .5)/sy
    def field(nx, ny):
        image = Image.fromarray(rng.integers(0, 256, (ny, nx), dtype=np.uint8))
        return np.array(image.resize((width,height),Image.Resampling.BICUBIC),dtype='f')/255 - .5
    cloud = field(25, 41)
    mottling = field(135, 199)
    grit = rng.normal(0, 1, (height,width)).astype('f')
    variation = np.zeros_like(cloud)
    pores = np.zeros_like(cloud)
    nails = Image.new('L',(width,height)); nail = ImageDraw.Draw(nails)
    def pixel(u,v): return ((u+WIDTH/2)*sx,v*sy)
    for col,start,end in planks():
        cols = slice(col*80,(col+1)*80)
        rows = slice(round(start*sy),round(end*sy))
        u = (np.arange(80,dtype='f')[None,:]+.5)/sx
        v = y[rows] - start
        pos = u + .0037*np.sin(v*2.1+rng.uniform(0,6)) + .0021*np.sin(v*5.6+rng.uniform(0,6))
        for _ in range(rng.integers(1,4)):
            a,b = rng.uniform(-.04,.18),rng.uniform(0,end-start)
            dist = ((u-a)/.025)**2+((v-b)/.070)**2
            pos = pos + .021*np.exp(-dist*.30)*np.tanh((u-a)/.011)
            variation[rows,cols] -= .17*np.exp(-dist*4)
        phase = pos*rng.uniform(525,750)+rng.uniform(0,20)
        summer = (.5+.5*np.sin(phase+.5*np.sin(phase*.43)))**4
        fine = np.sin(pos*2970+.3*np.sin(v*17))*np.sin(pos*1710+v*5)
        variation[rows,cols] += rng.uniform(-.12,.13) - .15*summer + .039*fine
        pores[rows,cols] = summer
        for joint,sign in ((start,1),(end,-1)):
            for off in (.030,.110):
                cx,cy = pixel(-2.1+col*BOARD+off+rng.uniform(-.003,.003),
                              joint+sign*rng.uniform(.024,.032))
                radius = rng.uniform(1.0,1.55)
                nail.ellipse((cx-radius,cy-radius,cx+radius,cy+radius),fill=int(rng.uniform(115,219)))

    # Dry worn tracks connect the side threshold, seat and weighing beam.
    aisle = np.exp(-((x - (.07+.5*np.sin(y*.91)))/(.33+.16*np.sin(y*.6)**2))**2)
    side_path = np.exp(-((y-(1.68+.30*x))/.42)**2)*np.clip((x+.18)*1.35,0,1)
    worn = np.clip((aisle*.76+side_path*.75)*(.77+.52*cloud+.25*mottling),0,1)
    dirt = np.zeros_like(cloud)
    def stain(cx,cy,rx,ry,amount,angle=0):
        pad=max(rx,ry)*2.2
        a,b = max(0,math.floor((cx-pad+2.1)*sx)),min(width,math.ceil((cx+pad+2.1)*sx))
        c,d = max(0,math.floor((cy-pad)*sy)),min(height,math.ceil((cy+pad)*sy))
        if a>=b or c>=d:return
        X,Y=x[a:b]-cx,y[c:d]-cy
        A=X*math.cos(angle)+Y*math.sin(angle);B=Y*math.cos(angle)-X*math.sin(angle)
        mask=(A/rx)**2+(B/ry)**2 + .75*cloud[c:d,a:b]+.34*mottling[c:d,a:b]
        dirt[c:d,a:b] += amount*np.clip(1.15-mask,0,1)**.78*(.87+.42*mottling[c:d,a:b])
    for cx,cy,rx,ry,a in [(-1.45,1.18,.32,.35,.74),(-1.07,1.73,.20,.26,.5),
                             (-.27,.99,.27,.17,.33),(.63,1.46,.30,.34,.45),
                             (1.90,1.72,.18,.55,.65),(-.67,2.73,.19,.32,.31),
                             (.25,2.35,.30,.19,.28),(-.16,3.30,.16,.22,.32)]:
        stain(cx,cy,rx,ry,a)
    for _ in range(92):
        stain(rng.uniform(-2.07,2.07),rng.uniform(.05,6.52),rng.uniform(.012,.065),
              rng.uniform(.018,.11),rng.uniform(.09,.35),rng.uniform(-2,2))
    for cx,cy in [(-1.38,1.55),(-1.15,.86),(.52,1.60),(1.77,1.86)]:
        for _ in range(65):
            r=rng.uniform(.0018,.008)
            stain(cx+rng.normal(0,.075),cy+rng.normal(0,.09),r,r*1.4,rng.uniform(.22,.70))
    # Drying margins collect fines at the perimeter of an irregular wet patch.
    # The two marks nearest the mechanism extend across the real board joints.
    for cx,cy,rx,ry in [(-1.37,1.76,.22,.33),(-.85,2.28,.17,.24),(.76,1.81,.21,.12),
                        (1.57,1.90,.25,.16),(-.16,2.91,.15,.23)]:
        X=(x-cx)/rx;Y=(y-cy)/ry
        radius=np.sqrt(X*X+Y*Y)+.33*cloud+.17*mottling+.065*np.sin(X*4.4+Y*2.7)
        rim=np.exp(-((radius-1)/.067)**2)*np.clip(.61+1.6*cloud+.91*mottling,0,1)
        dirt+=.70*rim+.21*np.clip(1-radius,0,1)
    edge=np.maximum(np.exp(-((2.1-np.abs(x))/.085)**2),np.exp(-(y/.10)**2))
    dirt=np.clip(dirt+.50*edge*(.85+cloud),0,1)
    # Partial rubber heel arcs and paired chair scratches break at board seams.
    scuffs=Image.new('L',(width,height)); ds=ImageDraw.Draw(scuffs)
    gouges=Image.new('L',(width,height)); dg=ImageDraw.Draw(gouges)
    for _ in range(106):
        cx=float(rng.normal(.16,.79));cy=float(rng.uniform(.6,5.2));angle=rng.uniform(0,6.28)
        for _ in range(rng.integers(2,7)):
            radius=rng.uniform(.034,.061); arc=rng.uniform(.17,.96)
            pts=[pixel(cx+radius*math.cos(a),cy+.7*radius*math.sin(a)) for a in np.linspace(angle,angle+arc,13)]
            ds.line(pts,fill=int(rng.uniform(48,142)),width=int(rng.integers(1,3)))
    for cx,cy,angle in [(-.66,1.89,2.3),(-.53,2.19,1.1),(.36,1.65,.84),(.81,2.12,1.78),
                        (.14,2.74,2.06),(1.43,2.02,-.61),(-.36,3.16,.82)]:
        for k in range(11):
            a=angle+rng.uniform(-.8,.7);arc=rng.uniform(.24,1.32);radius=.055+k*.0019
            pts=[pixel(cx+radius*math.cos(t),cy+.86*radius*math.sin(t)) for t in np.linspace(a,a+arc,18)]
            ds.line(pts,fill=int(rng.uniform(75,160)),width=int(rng.integers(1,3)))
    for i in range(86):
        chair=i<49
        cx,cy=(rng.uniform(.18,.94),rng.uniform(.99,1.91)) if chair else (rng.uniform(-1.91,1.98),rng.uniform(.4,5.3))
        length=rng.uniform(.039,.22);angle=rng.normal(1.22,.22) if chair else rng.uniform(0,6.28)
        for k in range(1 if i%3 else 2):
            pts=[pixel(cx+length*t*math.cos(angle)+k*.003,cy+length*t*math.sin(angle)+.004*t*t) for t in (0,.34,.72,1.)]
            dg.line(pts,fill=int(rng.uniform(59,190)),width=int(rng.integers(1,3)))
    # Repeated chair movements abrade a few longer runs on the same boards.
    # The fibres lighten inside each cut, with the dark edge only on one side.
    for cx,cy,a,L in [(.38,1.39,1.16,.34),(.72,1.49,1.32,.26),(.21,1.76,.92,.25),
                      (.66,1.88,1.16,.30),(-.68,2.10,.30,.15),(-.93,2.37,1.66,.23)]:
        for _ in range(4):
            offset=rng.uniform(-.006,.006)
            for t0,t1 in [(0,.40),(.43,.76),(.81,1)]:
                pts=[pixel(cx+L*t*math.cos(a)+offset,cy+L*t*math.sin(a)+.008*t*t)
                     for t in np.linspace(t0,t1,7)]
                ds.line([(u+1.7,v) for u,v in pts],fill=106,width=2)
                dg.line(pts,fill=int(rng.uniform(113,191)),width=int(rng.integers(1,3)))
    def mask(im):return np.asarray(im,dtype='f')/255
    heel,cut,head=mask(scuffs),mask(gouges),mask(nails)
    tone = 1+variation+.19*cloud+.096*mottling+.033*grit
    # Linear-light reflectance. Warm fresh fibres show through grey worn finish.
    channels=[]
    for base,washed,oil,scratch in zip((.201,.161,.129),(.355,.316,.268),(.044,.033,.023),(.41,.327,.231)):
        dry=(base+.72*worn*(washed-base))*tone
        c=dry*(1-.70*dirt)+oil*.70*dirt
        c=c*(1-.54*heel)*(1-.70*head)+scratch*.38*cut
        channels.append(np.rint(255*(1.055*np.maximum(c,.001)**(1/2.4)-.055)).clip(0,255).astype('B'))
    Image.fromarray(np.stack(channels,axis=2)).save(target/'boards-color.png',compress_level=5)
    rough=np.clip(.77-.22*worn+.12*dirt+.08*pores+.07*mottling,0,1)
    height_map=np.clip(.54-.17*pores-.11*head-.15*cut+.065*grit+.09*mottling,0,1)
    relief=np.zeros((height,width,3),np.uint8)
    relief[:,:,0]=np.rint(rough*255);relief[:,:,1]=np.rint(height_map*255)
    Image.fromarray(relief).save(target/'boards-relief.png',compress_level=5)


if __name__=='__main__':
    create(Path(sys.argv[1]))
