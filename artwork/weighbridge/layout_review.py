"""Build one offline HTML proof from the four original Cycles renders."""

import argparse
import base64
from html import escape
import json
from pathlib import Path


SHOTS = (
    ('wide', '门口看全屋', 90, '看门扇遮住多少画面，秤、桌椅和窗外货场怎样分出前后。'),
    ('yard', '隔窗看货场', 150, '顺着窗框和磅台边线看向仓房，留意哪一根窗棂切到了主体。'),
    ('beam', '秤梁与磅单', 210, '看秤梁和磅单能否同框，读数和登记这两件事在画面里离得多远。'),
    ('desk', '窗下的记录桌', 210, '看桌上纸笔、搭在椅背的衣服和窗台，各自留下多少构图余地。'),
)


def photo(path, alt, camera, hidden=False):
    encoded = base64.b64encode(path.read_bytes()).decode('ascii')
    reading = f'f/{camera["fstop"]:g}　对焦 {camera["focusM"]:.2f} m' if camera else ''
    tag = (f'<img alt="{escape(alt)}" data-reading="{escape(reading)}"'
           f'{" hidden" if hidden else ""} src="data:image/png;base64,{encoded}">')
    return tag, reading


def build(source: Path, output: Path):
    buttons, figures = [], []
    settings_file = source / 'setup.json'
    settings = json.loads(settings_file.read_text(encoding='utf-8')) if settings_file.is_file() else {}
    for i, (stem, title, lens, note) in enumerate(SHOTS):
        camera = settings.get(stem)
        if camera and camera['focalMm'] != lens:
            raise ValueError(f'{stem} lens differs from its review label')
        alt = f'{title}，{lens} 毫米机位试拍'
        image, reading = photo(source / f'{stem}.png', alt, camera)
        switch = ''
        second = source / 'beam-ticket.png'
        settings2 = source / 'focus-variant.json'
        if stem == 'beam' and camera and second.is_file() and settings2.is_file():
            alternate = json.loads(settings2.read_text(encoding='utf-8'))
            image += photo(second, f'{title}，焦点在磅单', alternate, hidden=True)[0]
            switch = ('<div class="focus" role="group" aria-label="对焦位置">'
                      '<button type="button" data-photo="0" aria-pressed="true">对焦秤梁</button>'
                      '<button type="button" data-photo="1" aria-pressed="false">对焦磅单</button></div>')
        current = ' aria-current="true"' if i == 0 else ''
        hidden = '' if i == 0 else ' hidden'
        buttons.append(f'<button type="button" data-select="{stem}" aria-controls="f-{stem}"{current}>'
                       f'<span>{escape(title)}</span><small>{lens} mm</small></button>')
        figures.append(f'<figure id="f-{stem}"{hidden}>'
                       f'<button class="print" type="button" aria-label="查看原图：{escape(title)}">'
                       f'{image}</button><figcaption><div><strong>{escape(title)}</strong>'
                       f' <small class="reading">{escape(reading)}</small></div><span>{escape(note)}</span>'
                       f'{switch}</figcaption></figure>')
    html = TEMPLATE.replace('[[NAV]]', '\n'.join(buttons)).replace('[[PRINTS]]', '\n'.join(figures))
    output.parent.mkdir(parents=True, exist_ok=True)
    output.write_text(html, encoding='utf-8')


TEMPLATE = """<!doctype html>
<html lang="zh-CN">
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="dark"><title>地磅房 · 机位试拍</title>
<style>
:root{font-family:"Microsoft YaHei",system-ui,sans-serif;color:#e7e4db;background:#181a18;--line:#41433e;--muted:#b3b4a9;--paper:#e5d2a6}
*{box-sizing:border-box}body{margin:0}button{font:inherit;color:inherit;cursor:pointer}
button:focus-visible{outline:2px solid var(--paper);outline-offset:3px}button[hidden],[hidden]{display:none!important}
.wrap{max-width:1600px;margin:auto;padding:24px clamp(16px,4vw,68px)}
header{display:flex;align-items:baseline;gap:24px;border-bottom:1px solid var(--line);padding-bottom:14px;margin-bottom:18px}
h1{font-family:"Songti SC",SimSun,serif;font-weight:500;font-size:clamp(27px,3vw,43px);letter-spacing:.09em;margin:0}
header p{color:var(--muted);line-height:1.55;font-size:14px;margin:0}
main{display:grid;grid-template-columns:minmax(0,1fr) clamp(180px,20vw,260px);gap:clamp(16px,2.5vw,44px)}
nav{grid-column:2;grid-row:1;align-self:start;display:grid;gap:5px}
nav button,.action{background:transparent;border:1px solid transparent;text-align:left;border-radius:3px;min-height:46px}
nav button{display:flex;justify-content:space-between;align-items:baseline;gap:8px;align-content:center;flex-wrap:wrap;padding:11px 12px}
nav button small{font-family:Georgia,serif;white-space:nowrap;color:var(--muted)}
nav button[aria-current]{border-color:#78715f;background:#302f27;color:#f1e4c5}nav button:hover,.action:hover{background:#33352f}
.stage{min-width:0;grid-column:1;grid-row:1}figure{margin:0}
.print{display:grid;place-items:center;background:#101210;border:0;padding:0;width:100%;cursor:zoom-in;border-radius:2px}
.print img{display:block;width:auto;height:auto;max-height:min(75vh,900px);max-width:100%}
figcaption{display:flex;flex-wrap:wrap;gap:2px 18px;align-items:baseline;margin-top:13px;line-height:1.7}
figcaption small{margin-inline-start:6px;color:var(--muted);white-space:nowrap}
figcaption strong{white-space:nowrap;font-weight:550}figcaption span{color:var(--muted);font-size:14px}
.action{border-color:var(--line);text-align:center;padding:7px 15px;min-height:40px}
.tools{margin-top:14px}.tools .action{font-size:14px}
.focus{display:flex;gap:4px;width:100%;margin-top:5px}
.focus button{font-size:14px;padding:8px 12px;color:var(--muted);background:none;border:1px solid var(--line);border-radius:3px}
.focus button[aria-pressed="true"]{background:#38352d;color:#f2dfb5;border-color:#78715f}
dialog{background:#161816;color:inherit;border:0;padding:0;margin:0;inset:0;max-width:none;max-height:none;width:100vw;height:100vh;height:100dvh}
dialog::backdrop{background:#050705e8}dialog[open]{display:flex;flex-direction:column}
.bar{display:flex;gap:14px;align-items:center;justify-content:space-between;padding:8px 13px;border-bottom:1px solid var(--line);font-size:14px}
.scroll{overflow:auto;flex:1;display:grid;overscroll-behavior:contain;align-items:safe center;justify-items:safe center}
.scroll img{display:block;max-width:none;max-height:none;user-select:none;-webkit-user-drag:none}
.scroll[data-pan]{cursor:grab}.scroll.dragging{cursor:grabbing}
@media(max-width:820px){
  .wrap{padding-top:16px}header{display:block;margin-bottom:12px}header p{margin-top:5px}
  main{display:flex;flex-direction:column;gap:13px}nav{align-self:stretch;grid-template-columns:1fr 1fr;gap:4px}
  nav button{border-color:var(--line);font-size:14px;padding:8px;min-height:42px}
  .print img{max-height:70vh}figcaption{display:block}figcaption span{display:block}
}
</style>
<div class="wrap">
<header><h1>地磅房</h1><p>机位试拍 · 本轮看空间、陈设和构图。材质、做旧与光照细节留待下一轮。</p></header>
<main><nav aria-label="选择机位">[[NAV]]</nav><section class="stage" aria-label="机位样片">
[[PRINTS]]
<div class="tools"><button class="action" type="button" id="zoom">查看原图</button></div>
</section></main></div>
<dialog id="viewer" aria-labelledby="enlarged-title"><div class="bar"><span id="enlarged-title"></span><button class="action" type="button" id="close">关闭原图</button></div>
<div class="scroll" tabindex="0" aria-label="原图，可滚动查看"><img alt=""></div></dialog>
<script>
const nav=[...document.querySelectorAll('[data-select]')], figures=[...document.querySelectorAll('figure')];
const viewer=document.querySelector('#viewer'),pane=viewer.querySelector('.scroll'),enlarged=pane.querySelector('img');
function select(index){
  nav.forEach((item,i)=>{if(i===index)item.setAttribute('aria-current','true');else item.removeAttribute('aria-current');figures[i].hidden=i!==index});
}
nav.forEach((item,i)=>{item.addEventListener('click',()=>select(i));item.addEventListener('keydown',event=>{
  if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(event.key))return;
  event.preventDefault();const next=(i+(['ArrowRight','ArrowDown'].includes(event.key)?1:-1)+nav.length)%nav.length;
  select(next);nav[next].focus();
})});
function activePhoto(figure){return figure.querySelector('.print img:not([hidden])')}
for(const figure of figures){
  const images=[...figure.querySelectorAll('.print img')],switches=[...figure.querySelectorAll('[data-photo]')];
  switches.forEach((button,index)=>button.addEventListener('click',()=>{
    images.forEach((img,i)=>{img.hidden=i!==index;switches[i].setAttribute('aria-pressed',String(i===index))});
    figure.querySelector('.reading').textContent=images[index].dataset.reading;
  }));
}
function openImage(x=.5,y=.5){
  const figure=figures.find(f=>!f.hidden),source=activePhoto(figure);
  enlarged.src=source.src;enlarged.alt=source.alt;
  enlarged.width=source.naturalWidth;enlarged.height=source.naturalHeight;
  const target=figure.querySelector('[data-photo][aria-pressed="true"]');
  document.querySelector('#enlarged-title').textContent=figure.querySelector('strong').textContent+(target?' · '+target.textContent:'')+' · 原图';
  viewer.showModal();pane.focus({preventScroll:true});
  pane.toggleAttribute('data-pan',pane.scrollWidth>pane.clientWidth||pane.scrollHeight>pane.clientHeight);
  pane.scrollLeft=(pane.scrollWidth*x)-pane.clientWidth/2;pane.scrollTop=(pane.scrollHeight*y)-pane.clientHeight/2;
}
for(const figure of figures)figure.querySelector('.print').addEventListener('click',event=>{
  const rect=activePhoto(figure).getBoundingClientRect();
  if(!event.detail||event.clientX<rect.left||event.clientX>rect.right||event.clientY<rect.top||event.clientY>rect.bottom)openImage();
  else openImage((event.clientX-rect.left)/rect.width,(event.clientY-rect.top)/rect.height);
});
document.querySelector('#zoom').addEventListener('click',()=>openImage());
document.querySelector('#close').addEventListener('click',()=>viewer.close());
let drag=null;
pane.addEventListener('pointerdown',event=>{
  if(event.pointerType!=='mouse'||event.button!==0||!pane.hasAttribute('data-pan'))return;
  drag={x:event.clientX,y:event.clientY,left:pane.scrollLeft,top:pane.scrollTop};
  pane.setPointerCapture(event.pointerId);pane.classList.add('dragging');
});
pane.addEventListener('pointermove',event=>{
  if(drag)pane.scrollTo(drag.left+drag.x-event.clientX,drag.top+drag.y-event.clientY);
});
pane.addEventListener('lostpointercapture',()=>{drag=null;pane.classList.remove('dragging')});
</script></html>
"""


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('source', type=Path, help='Directory containing wide/yard/beam/desk PNG renders')
    parser.add_argument('output', type=Path)
    args = parser.parse_args()
    build(args.source, args.output)
