import {useId,useState} from 'react'
import {Dial} from './Dial'
import type {Rig} from './optics'
import type {FilmWindow,FilmPoint} from './focus-feedback'
import {filmToScreen} from './focus-feedback'
import type {Step} from './lesson-focus'
import {adjustRise,examplePitch,riseSteps,risePreset,type Perspective} from './lesson-rise'

const ink='#ecdfc7',accent='#f0c985',line='#8edec1',orange='#f8a77c'
const marginText=(v:number)=>Math.abs(v)<.005?'齐边':(v<0?'裁掉 ':'留白 ')+Math.abs(v).toFixed(2)+' mm'
const convergence=(m:Perspective)=>m.upright?'竖线平行':(m.narrowing>0?'上窄 ':'上宽 ')+Math.abs(m.narrowing).toFixed(2)+'%'

export function RiseReadings({m}:{m:Perspective}){
  return <div className="rise-readings" aria-label="片上投影读数">
    <div>塔尖<b data-bad={m.margin<0}>{marginText(m.margin)}</b></div>
    <div>门框<b>{convergence(m)}</b></div>
    <div>像圈利用率<b data-bad={m.used>1}>{(100*m.used).toFixed(1)}%</b></div>
  </div>
}
// Inverted, upright and magnified photographs all use the same film coordinates.
export function RiseMarks({m,crop,upright}:{m:Perspective;crop:FilmWindow;upright:boolean}){
  const to=(p:FilmPoint)=>filmToScreen(crop,p,upright)
  const top=to(m.tower)
  return <svg className="lesson-marks rise-marks" viewBox="0 0 1000 800" aria-hidden="true">
    {[[0,3],[1,2]].map(([i,j])=>{
      const a=to(m.posts[i]),b=to(m.posts[j])
      return <g key={i}>
        <path d={'M'+1000*a.x+' 0V800'} stroke="#1b1915" strokeWidth="2.5" opacity=".7"/>
        <path d={'M'+1000*a.x+' 0V800'} stroke={ink} strokeDasharray="7 6" strokeWidth="1.5"/>
        <path d={'M'+1000*a.x+' '+800*a.y+'L'+1000*b.x+' '+800*b.y} stroke={m.upright?line:accent} strokeWidth="2"/>
      </g>
    })}
    <circle cx={1000*top.x} cy={800*top.y} r="10" stroke={line} strokeWidth="2" fill="none"/>
  </svg>
}

export function RiseDrawing({rig:r,m,step}:{rig:Rig;m:Perspective;step:Step}){
  const id=useId(),circle=step===4
  const [a,b,c,d]=m.posts
  const x=(p:FilmPoint)=>-p.x,y=(p:FilmPoint)=>p.y
  const path=[a,b,c,d].map(p=>x(p)+','+y(p)).join(' ')
  const k=circle?1.22:6.9
  const cx=circle?145:225-k*(x(a)+x(b))/2
  const cy=circle?143-k*r.front.rise:144-k*(y(a)+y(b)+y(c)+y(d))/4
  const radius=r.circle*.5*r.extension/r.focal
  return <section className="lesson-drawing rise-diagram" aria-label="透视与像圈作图">
    <header><h2>{circle?'底片在像圈里的位置':'红门两侧的竖线'}</h2>
      <span>{circle?'正像 · 150 mm':'正像 · 按实际比例放大'}</span></header>
    <div className="lesson-legend"><span style={{color:line}}>{circle?'像圈':'门框投影'}</span>
      <span className="target-line" style={{color:ink}}>{circle?'底片边界':'竖直参考线'}</span></div>
    <svg viewBox="0 0 458 285" role="img" aria-label={circle?'像圈利用率 '+(m.used*100).toFixed(1)+'%':convergence(m)}>
      <defs>
        <pattern id={id} width="24" height="24" patternUnits="userSpaceOnUse">
          <path d="M0 24V0H24" stroke={ink} strokeOpacity=".085" fill="none"/>
        </pattern>
        <clipPath id={id+'-image'}><circle cx="0" cy={r.front.rise} r={radius}/></clipPath>
      </defs>
      <rect width="458" height="285" fill={'url(#'+id+')'}/>
      <g transform={'translate('+cx+' '+cy+') scale('+k+')'}>
        {circle?<>
          <circle cx="0" cy={r.front.rise} r={radius} stroke={line} fill="#263a32"/>
          <rect x="-60" y="-48" width="120" height="96" fill="#bd7757"/>
          <rect x="-60" y="-48" width="120" height="96" fill="#16251f" clipPath={'url(#'+id+'-image)'}/>
          <rect x="-60" y="-48" width="120" height="96" stroke={ink} strokeDasharray="5 3" fill="none"/>
          <circle cx={x(m.tower)} cy={y(m.tower)} r="2.6" fill={accent}/>
          <path d={'M-4 '+r.front.rise+'h8m-4 -4v8'} stroke={line} fill="none"/>
        </>:<>
          {[a,b].map((p,i)=><path key={i} d={'M'+x(p)+' -100V100'} stroke={ink} strokeWidth=".22" strokeDasharray=".8 .8"/>)}
        </>}
        <polygon points={path} fill="#854838" fillOpacity=".6" stroke={line} strokeWidth={1.9/k}/>
      </g>
      {circle?<g fill={ink}>
        <text x="283" y="101">当前像圈直径</text><text x="283" y="124" fill={line}>{(radius*2).toFixed(1)} mm</text>
        <text x="283" y="168">片幅</text><text x="283" y="191">120 × 96 mm</text>
        <text x="283" y="233" fill={m.used>1?orange:line}>{m.used>1?'上角超出像圈':'四角均有覆盖'}</text>
      </g>:<g textAnchor="middle" fill={ink}>
        <text x="225" y="25">门楣宽 {m.lintel.toFixed(2)} mm</text>
        <text x="225" y="148" fill={m.upright?line:accent}>{convergence(m)}</text>
        <text x="225" y="274">门槛宽 {m.foot.toFixed(2)} mm</text>
      </g>}
    </svg>
    <div className="lesson-rules"><div>整机俯仰 <b>{r.pitch.toFixed(1)}°</b></div><div>前组升降 <b>{r.front.rise.toFixed(1)} mm</b></div></div>
    <p>{circle?'按正像显示，画面上方两角最先越界。绿色十字是光轴，金点是塔尖。':'量的是两根门柱在底片上的水平间距。斜对着船库拍摄，门楣有坡度，门柱仍然可以竖直。'}</p>
  </section>
}

type Props={rig:Rig;step:Step;m:Perspective;set:(r:Rig)=>void;go:(s:Step)=>void;keep:()=>void}
export function RiseControls({rig:r,step,m,set,go,keep}:Props){
  const [tilt,choose]=useState(step===1||step===5)
  const level=()=>set(adjustRise(r,0,15)),pitch=()=>set(adjustRise(r,examplePitch,0))
  const prompt=step===1?['先把塔尖拍进来',
    m.margin<0?'保持前组居中，慢慢仰起整台相机。看到塔尖以后，留意红门两边与竖直虚线的夹角。':
    '塔尖进来了。再仰高一点，比较门楣和门槛的宽度。门框为什么会显得上窄下宽？']:
    step===2?['保持机背竖直，升高前组',
    m.margin<0?'这次相机已经调平。只升高镜头，让塔尖重新入画。注意两条门柱还会不会向上靠拢。':
    m.used>1?'门柱依然平行，但上方两角已经超出像圈。把前组降到 15 mm 左右。':
    '前组上升，取景范围随之上移。机背仍然竖直，门柱保持平行。你也可以放大看门框。']:
    step===3?['同样的留白，两种透视',
    '来回切换两种拍法，盯住右边的门柱。脚架没动，塔尖留白只差 0.06 mm，门框的形状却变了。']:
    step===4?['镜头还能往上升多少？',
    m.used>1?'慢慢降下前组，直到画面上方的暗角消失。去「作图」看看，为什么机构还有余量，画面却已经缺了角？':
    '四角都有覆盖了。再慢慢上升，找出像圈刚好覆盖整张底片的位置。']:
    ['留住塔尖，也让门框竖直',
      m.pass?'拍到了。门柱平行，门槛完整，塔尖上方留了 4–8 mm，四角都在像圈内。':
      '试着让门柱竖直，塔尖在底片上方留出 4–8 mm，同时拍全门槛，四角不能越出像圈。']
  const start=risePreset(step)
  return <section className="lesson-controls instruments drive-panel" aria-label="建筑透视实操">
    <div className="lesson-tabs" role="group" aria-label="透视演示步骤">{riseSteps.map((name,i)=>
      <button key={name} aria-pressed={step===i+1} onClick={()=>go((i+1) as Step)}>{name}</button>)}</div>
    <div className="lesson-text"><h2>{prompt[0]}</h2><p aria-live="polite">{prompt[1]}</p></div>
    {step===3?<div className="rise-pair">{[true,false].map(first=>
      <button key={String(first)} aria-pressed={first?!!r.pitch:!r.pitch} onClick={first?pitch:level}>
        <b>{first?'仰拍 '+examplePitch+'°':'调平后上升 15 mm'}</b>
        <span>{first?'转动整台相机':'只移动前组'}</span></button>)}</div>:
      <>
        {step===5&&<div className="drive-panel__tabs">
          <button aria-pressed={tilt} onClick={()=>choose(true)}>整机俯仰　{r.pitch.toFixed(1)}°</button>
          <button aria-pressed={!tilt} onClick={()=>choose(false)}>前组升降　{r.front.rise.toFixed(1)} mm</button>
        </div>}
        {tilt?<Dial key="pitch" name="整机俯仰" en="PITCH" unit="°" lo={-12} hi={15} step={.1} value={r.pitch}
          resetValue={start.pitch} change={v=>set(adjustRise(r,v,r.front.rise))}/>:
          <Dial key="rise" name="前组升降" en="RISE" unit="mm" lo={-10} hi={38} step={.1} value={r.front.rise}
            resetValue={start.front.rise} change={v=>set(adjustRise(r,r.pitch,v))}/>}
      </>}
    <div className="lesson-actions">
      {step===1&&<button onClick={pitch}>仰拍 {examplePitch}°</button>}
      {step===2&&<button onClick={level}>上升 15 mm</button>}
      {step===4&&<button onClick={()=>set(adjustRise(r,0,19))}>试试 19 mm</button>}
      {step!==3&&<button onClick={()=>go(step)}>重来</button>}
      {step===5?<button className="lesson-next" onClick={keep}>带回取景台</button>:
        <button className="lesson-next" onClick={()=>go((step+1) as Step)}>{step===4?'自己试':'下一步'} →</button>}
    </div>
  </section>
}
