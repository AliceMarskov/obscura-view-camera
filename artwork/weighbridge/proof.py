"""Package the six offline camera renders as a local review sheet, with no network assets."""
import argparse
import base64
import io
import json
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

parser=argparse.ArgumentParser()
parser.add_argument("renders",type=Path)
parser.add_argument("destination",type=Path)
args=parser.parse_args()
dest=args.destination
dest.mkdir(parents=True,exist_ok=True)
sets=(('wide','overcast'),('standard','standard-overcast'),('detail','detail-overcast'))
photos=[]
for pair in sets:
    encoded=[]
    for name in pair:
        with Image.open(args.renders/(name+'.png')) as frame:
            stream=io.BytesIO()
            frame.convert('RGB').save(stream, 'JPEG', quality=95, subsampling=0)
            encoded.append('data:image/jpeg;base64,'+base64.b64encode(stream.getvalue()).decode('ascii'))
    photos.append(encoded)

page="""<!doctype html>
<html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>货场地磅房 · 自然光试拍</title>
<style>
*{box-sizing:border-box}body{margin:0;color:#efece5;background:#222321;font:15px/1.5 system-ui,"Microsoft YaHei",sans-serif}
main{max-width:1240px;margin:auto;padding:20px 24px 15px}
header,nav,.group{display:flex;align-items:center;gap:14px}header{justify-content:space-between;flex-wrap:wrap;margin-bottom:15px}
h1{font:500 24px/1.2 Georgia,"Songti SC","SimSun",serif;margin:0}
nav{flex-wrap:wrap}.group{gap:2px;border:1px solid #61615a;border-radius:5px;padding:3px}
button{font:inherit;border:0;background:transparent;color:#d2d1c8;cursor:pointer;padding:5px 11px;border-radius:2px;min-height:34px}
button:focus-visible{outline:2px solid #bad4c3;outline-offset:2px}
button[aria-pressed="true"]{color:#1a211c;background:#e2e2d7}
figure{margin:0}.plate{height:min(75vh,820px);height:min(75svh,820px);display:grid;place-items:center;background:#171817;overflow:auto;overscroll-behavior:contain}
img{display:block;width:100%;height:100%;min-height:0;object-fit:contain;cursor:zoom-in}.plate.full{display:block}.full img{width:max(100%,1400px);height:auto;cursor:zoom-out}
figcaption{display:flex;justify-content:space-between;align-items:baseline;gap:10px;margin-top:9px;color:#c6c6bd}
#zoom{font-size:13px;text-decoration:underline}
@media(max-width:650px){main{padding:16px 10px}header{align-items:flex-start;gap:12px}h1{width:100%;font-size:22px}
nav{gap:8px}.plate{height:auto;aspect-ratio:5/4}.plate.full{height:65svh;aspect-ratio:auto}figcaption{font-size:13px}button{padding:5px 8px}}
</style><main><header><h1>货场地磅房 · 自然光试拍</h1><nav aria-label="试拍设置"><div id="lens" class="group" role="group" aria-label="镜头"></div><div id="weather" class="group" role="group" aria-label="天气"></div></nav></header>
<figure><div class="plate" id="plate"><img id="photo" alt=""></div><figcaption><span id="caption" aria-live="polite"></span><button id="zoom" aria-pressed="false">看原尺寸</button></figcaption></figure><small style="color:#a8aaa0">同一机位的晴天与阴天使用相同曝光。</small></main>
<script>
const pictures=PHOTOS;
const lenses=['90 mm','150 mm','210 mm'], skies=['晴天','阴天'];
const captions=['从门边看秤架和窗外的货场','透过窗框看钢磅台与库房','斜拍秤梁的刻线和游砣'];
let lens=0, sky=0;
const get=id=>document.getElementById(id);
function scale(on){get('plate').classList.toggle('full',on);get('zoom').setAttribute('aria-pressed',String(on));get('zoom').textContent=on?'适应窗口':'看原尺寸';get('plate').scrollTo(0,0)}
function paint(){scale(false);get('photo').src=pictures[lens][sky];get('photo').alt=skies[sky]+'，'+captions[lens];get('caption').textContent=lenses[lens]+' · '+skies[sky]+'　'+captions[lens];for(const [id,value] of [['lens',lens],['weather',sky]]){[...get(id).children].forEach((b,i)=>b.setAttribute('aria-pressed',String(i===value)))}}
for(const [id,items] of [['lens',lenses],['weather',skies]]){items.forEach((label,i)=>{const b=document.createElement('button');b.textContent=label;b.onclick=()=>{if(id==='lens')lens=i;else sky=i;paint()};get(id).append(b)})}
get('zoom').onclick=()=>scale(!get('plate').classList.contains('full'));get('photo').onclick=get('zoom').onclick;paint();
</script></html>"""
(dest/'地磅房试拍.html').write_text(page.replace('PHOTOS',json.dumps(photos)),encoding='utf-8')
w,h=700,560
sheet=Image.new('RGB',(w*2+42,h+70),'#eae7df')
draw=ImageDraw.Draw(sheet)
font=ImageFont.truetype('C:/Windows/Fonts/msyh.ttc',21)
for i,(frame,title) in enumerate([('wide','晴天'),('overcast','阴天')]):
    x=14+i*(w+14)
    with Image.open(args.renders/(frame+'.png')) as im:
        sheet.paste(im.convert('RGB').resize((w,h),Image.Resampling.LANCZOS),(x,14))
    draw.text((x,h+27),title+'  ·  90 mm',font=font,fill='#30312e',anchor='lt')
sheet.save(dest/'地磅房-晴阴同机位.jpg',quality=95,subsampling=0)
