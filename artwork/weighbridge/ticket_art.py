"""Draw the office's original letterpress weigh ticket. Run with Python, Pillow and NumPy."""
from pathlib import Path
from random import Random

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont


W, H = 1600, 1140  # 195 × 139 mm
ROOT = Path(__file__).resolve().parent


def print_font(size, family='serif'):
    fonts = {'serif': ('times.ttf', 'DejaVuSerif.ttf'),
             'bold': ('timesbd.ttf', 'DejaVuSerif-Bold.ttf'),
             'small': ('cour.ttf', 'DejaVuSansMono.ttf')}
    for name in fonts[family]:
        try:
            return ImageFont.truetype(name, size)
        except OSError:
            continue
    return ImageFont.load_default(size=size)


def paper_stock(rng):
    # Pigmentation only: folds and shadows come from the geometry and daylight.
    yy, xx = np.mgrid[:H, :W]
    edge = np.minimum.reduce([xx, yy, W - 1 - xx, H - 1 - yy])
    grain = rng.normal(0, 1.15, (H, W))
    for sx, sy, amplitude in ((26,19,5.2), (130,107,2.1), (390,340,1.4)):
        source = rng.normal(125, 35, (sy, sx)).clip(0,255).astype('uint8')
        field = Image.fromarray(source).resize((W,H), Image.Resampling.BICUBIC)
        grain += (np.array(field,dtype='float32')-125) * amplitude/35
    tone = np.zeros((H,W), dtype='float32')
    # A thumb tends to find the lower free corner. A thin marginal band has yellowed.
    tone += 13*np.exp(-edge/17)
    for x,y,rx,ry,amount in ((.91,.89,.060,.067,13),(.025,.49,.019,.18,7),
                              (.99,.12,.030,.047,7),(.38,.985,.24,.023,4)):
        tone += amount*np.exp(-((xx/W-x)/rx)**2-((yy/H-y)/ry)**2)
    pixels = np.array([217,208,184]) + grain[:,:,None]*[.85,.82,.73] - tone[:,:,None]*[.74,1.05,1.32]
    image=Image.fromarray(pixels.clip(0,255).astype('uint8'))
    # Short pulp fibres and scattered embedded flecks. These are not repeated.
    fibers=Image.new('RGBA',(W,H))
    draw=ImageDraw.Draw(fibers)
    random=Random(803)
    for _ in range(3900):
        x,y=random.randrange(W),random.randrange(H)
        draw.line((x,y,x+random.randint(1,7),y+random.choice((-2,-1,0,1,2))),
                  fill=(104,92,70,random.randint(7,33)),width=1)
    for _ in range(245):
        x,y=random.randrange(W),random.randrange(H)
        draw.ellipse((x,y,x+random.randint(1,3),y+random.randint(1,2)),fill=(107,86,64,44))
    return Image.alpha_composite(image.convert('RGBA'),fibers).convert('RGB')


# Each stroke follows a pencil run, with variable spacing and a slight right slant.
DIGITS={
    '0':[[(.57,.04),(.27,.05),(.13,.26),(.12,.68),(.26,.93),(.54,.95),(.71,.73),(.77,.31),(.66,.08),(.46,.06)]],
    '1':[[(.18,.25),(.51,.02),(.42,.93)],[(.18,.95),(.67,.93)]],
    '2':[[(.11,.24),(.25,.08),(.48,.02),(.65,.08),(.70,.27),(.61,.43),(.37,.65),(.08,.94),(.72,.90)]],
    '3':[[(.13,.16),(.37,.05),(.63,.09),(.64,.25),(.48,.43),(.30,.49),(.57,.51),(.68,.68),(.57,.88),(.36,.97),(.13,.89)]],
    '4':[[(.60,.01),(.12,.62),(.75,.58)],[(.58,.27),(.49,.98)]],
    '5':[[(.72,.05),(.27,.07),(.15,.48),(.36,.39),(.59,.40),(.72,.55),(.66,.79),(.50,.95),(.24,.95),(.11,.87)]],
    '6':[[(.69,.04),(.49,.08),(.24,.32),(.11,.64),(.18,.87),(.36,.96),(.57,.87),(.70,.65),(.64,.49),(.48,.44),(.25,.52),(.15,.68)]],
    '7':[[(.10,.12),(.70,.04),(.42,.51),(.25,.98)],[(.24,.55),(.60,.49)]],
    '8':[[(.42,.47),(.19,.28),(.22,.12),(.39,.04),(.59,.07),(.68,.21),(.54,.37),(.26,.57),(.10,.77),(.17,.91),(.37,.96),(.61,.86),(.67,.67),(.56,.54),(.39,.47)]],
    '9':[[(.63,.39),(.43,.49),(.22,.48),(.14,.32),(.22,.12),(.42,.03),(.59,.09),(.67,.30),(.60,.61),(.39,.94)]],
    '/': [[(.08,.98),(.67,.04)]], '.': [[(.18,.91),(.20,.98)]],
    ':': [[(.21,.26),(.22,.33)],[(.18,.77),(.19,.84)]],
}


def write_entries(canvas):
    rng=Random(7321)
    def stroke(points,width=4):
        canvas.line(points, fill=rng.randint(160,210), width=width, joint='curve')
    def digits(x,y,text,size):
        for char in text:
            if char==' ':
                x+=.32*size
                continue
            stretch=size*rng.uniform(.84,1.06)
            drop=rng.uniform(-.035,.035)*size
            for line in DIGITS[char]:
                pts=[(x+(u+.17*(1-v))*stretch+rng.uniform(-.55,.55),
                      y+v*size+drop+rng.uniform(-.6,.6)) for u,v in line]
                stroke(pts,rng.choice((3,4)))
            x+=stretch*rng.uniform(.76,.89)
    digits(250,282,'17 / 3 / 64',43)
    digits(1030,280,'14:35',41)
    digits(256,388,'247 / 16',45)
    for y,value in [(563,'8 760'),(659,'3 180'),(751,'5 580')]:
        digits(1050,y,value,57)
    # Two pen lifts through the clerk's short, joined signature.
    stroke([(958,973),(989,931),(1009,910),(1021,907),(1025,917),(1019,944),
            (1004,958),(991,959),(1000,953),(1034,938),(1054,927),
            (1043,953),(1054,955),(1070,938),(1080,934),(1074,953),
            (1087,954),(1110,938),(1120,941),(1110,952),(1124,952),(1151,940)],5)
    stroke([(980,978),(1044,965),(1149,957),(1196,954)],3)


def draw_ticket():
    rng=np.random.default_rng(1742)
    stock=paper_stock(rng)
    form=Image.new('L',(W,H))
    draw=ImageDraw.Draw(form)
    def text(x,y,value,size=31,family='serif',anchor='la'):
        draw.text((x,y),value,font=print_font(size,family),fill=224,anchor=anchor)
    def rule(x0,y0,x1,y1,width=3):
        draw.line((x0,y0,x1,y1),fill=213,width=width)
    text(88,66,'GOODS DEPOT',52,'bold')
    text(89,138,'T R A F F I C    O F F I C E',18,'small')
    text(1490,70,'No.  07316',40,'small','ra')
    rule(86,187,1508,187,4)
    text(798,209,'PUBLIC WEIGHBRIDGE  —  WEIGHT TICKET',38,'bold','ma')
    for y in (267,363,478,537,630,723,818,868):
        rule(88,y,1506,y,4 if y in (267,478,537,818,868) else 3)
    for x in (88,1506):
        rule(x,267,x,868,4)
    rule(900,267,900,478);rule(920,478,920,818);rule(1340,478,1340,818)
    text(107,292,'Date',31);text(922,292,'Time',31)
    text(107,392,'Vehicle',31);text(922,391,'Office copy',29)
    text(109,486,'PARTICULARS OF LOAD',27,'small')
    text(958,486,'WEIGHT',27,'small');text(1364,486,'UNIT',25,'small')
    for y,title in ((554,'Gross weight'),(647,'Tare of vehicle'),(740,'Net weight')):
        text(123,y,title,39);text(1362,y+8,'kg',31)
    text(108,830,'Weighed on the depot platform scale.',23)
    text(110,908,'Retain this counterfoil before delivery.',27)
    text(870,880,'Clerk',24)
    rule(876,981,1482,981,2)
    text(110,1052,'DEPOT  /  W.B.  4',19,'small')
    # Ink coverage varies slightly with paper tooth. All marks share the same substrate.
    intensity=np.array(form,dtype='float32')
    intensity*=np.clip(rng.normal(.96,.10,intensity.shape),.50,1.0)
    form=Image.fromarray(intensity.astype('uint8'))
    stock.paste((52,77,99),mask=form)
    pencil=Image.new('L',(W,H));write_entries(ImageDraw.Draw(pencil))
    stock.paste((54,59,57),mask=pencil.filter(ImageFilter.GaussianBlur(.28)))
    return stock


if __name__=='__main__':
    draw_ticket().save(ROOT/'ticket-face.png',optimize=True)
