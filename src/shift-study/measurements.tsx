import {useEffect,useRef,useState} from 'react'
import {ExternalLink, X} from 'lucide-react'
import {sources,type Lens} from './profiles'
import {meter,fieldAngle,filmCorner,requiredRadius,sampleAt,stitchData,fixedLens,makeRig,type Pose} from './model'

export function family(lens:Lens){
  if(lens.system==='technical')return '哈苏 CFV 100C · 单轴技术相机'
  return lens.system==='adapted'?'GFX100S / II · Fotodiox TLT ROKR':'GFX100S / II · G 卡口'
}
export const sign=(n:number,dp=1)=>(n>0?'+':'')+n.toFixed(dp).replace(/\.0+$/,'')
export function risk(p:Pose,l:Lens){
  const m=meter(p,l)
  if(p.tilt!==0)return '倾斜后需实拍检查边角'
  if(l.system==='adapted'){
    if(m.radius>filmCorner)return '最远角超出 645 原片角半径'
    if(Math.abs(m.x)+m.width/2>(p.portrait?20.75:28)||Math.abs(m.y)+m.height/2>(p.portrait?28:20.75))
      return '已越过 645 原片边界，仍在角半径内'
    return '落在 645 原画幅内'
  }
  return l.circle?'标称像圈 Ø '+l.circle+' mm · 参考值':'按厂商行程限位，像圈待测'
}
export function Coverage({p,l}:{p:Pose;l:Lens}){
  const m=meter(p,l)
  const adapted=l.system==='adapted'
  const span=Math.max(40,(l.circle??0)/2+3,m.radius+3)
  const w=m.width,h=m.height
  return <svg className="coverage" role="img" aria-label="感光面在镜头像场内的位置" viewBox={[-span,-span,2*span,2*span].join(' ')}>
    {l.circle&&<circle r={l.circle/2} className="image-circle"/>}
    {adapted&&<>
      <circle r={filmCorner} className="image-circle dashed"/>
      <rect x={p.portrait?-20.75:-28} y={p.portrait?-28:-20.75} width={p.portrait?41.5:56} height={p.portrait?56:41.5} className="original"/>
    </>}
    <path d={`M ${-span} 0 H ${span} M 0 ${-span} V ${span}`} className="ax"/>
    <rect x={m.x-w/2} y={-m.y-h/2} width={w} height={h} className="sensor"/>
    <path className="diagonal" d={`M 0 0 L ${m.x+(m.x<0?-1:1)*w/2} ${-m.y-(m.y<0?-1:1)*h/2}`}/>
    <circle r="1.3" fill="#f7d9a5"/>
  </svg>
}
function Chart({p,l}:{p:Pose;l:Lens}){
  const [choice,select]=useState(0)
  const mtf=l.mtf?.[choice],m=meter(p,l)
  const horizontal=p.axis==='horizontal'
  const max=mtf?(mtf.end??(mtf.s.length-1)*mtf.pitch):l.shift
  const xs=mtf?mtf.s.map((_,i)=>Math.min(i*mtf.pitch,max)):Array.from({length:21},(_,i)=>i*max/20)
  const radii=(side:boolean)=>xs.map(s=>requiredRadius(m.width,m.height,side?s:0,side?0:s))
  const a=mtf?.s??radii(false),b=mtf?.m??radii(true)
  const cursor=mtf?m.chartHeight:Math.abs(p.shift)
  const left=mtf?0:25,right=mtf?100:45
  const x=(v:number)=>38+v*390/max
  const y=(v:number)=>146-128*(v-left)/(right-left)
  const path=(values:number[])=>values.map((v,i)=>(i?'L':'M')+x(xs[i])+' '+y(v)).join(' ')
  const labels=mtf?['弧矢 S','子午 M']:['竖移','横移']
  const read=(series:number[])=>mtf?sampleAt(series,cursor,mtf.pitch,max):undefined
  return <section className="graph">
    <div className="line"><strong>{mtf?'原厂 MTF 读图':'移轴量与最远角半径'}</strong>
      {l.mtf&&<select aria-label="选择 MTF 曲线" value={choice} onChange={e=>select(+e.target.value)}>{l.mtf.map((v,i)=>
        <option value={i} key={i}>{v.setting} · {v.frequency} 线对/mm</option>)}</select>}</div>
    <svg viewBox="0 0 448 172" aria-label="镜头数据曲线">
      {[0,.25,.5,.75,1].map(t=><g key={t}>
        <path d={`M38 ${146-128*t}H428`} stroke="#494640" strokeWidth=".7"/>
        <text x={31} y={150-128*t} textAnchor="end">{left+(right-left)*t}{mtf?'%':''}</text>
        <text x={x(max*t)} y="164" textAnchor="middle">{+((max*t).toFixed(1))}</text>
      </g>)}
      <path d={path(a)} stroke="#f3c27e" strokeWidth="2" fill="none"/>
      <path d={path(b)} stroke="#88cfc1" strokeWidth="2" fill="none" strokeDasharray="5 3"/>
      {!mtf&&l.system==='adapted'&&<path d={`M38 ${y(filmCorner)}H428`} stroke="#e2e1d6" strokeDasharray="2 4"/>}
      {cursor<=max&&<path d={`M${x(cursor)} 14V146`} stroke="#fcf6e6"/>}
    </svg>
    <div className="legend"><span>{labels[0]}</span><span>{labels[1]}</span><small>横轴为{mtf?'像高':'位移'} mm</small></div>
    {mtf?<p>当前最大折算像高 {cursor.toFixed(2)} mm。{cursor>max?
      '落在此图的取样范围之外，无法从图上读出该处的反差。':
      `图上约为 S ${read(a)?.toFixed(0)}% / M ${read(b)?.toFixed(0)}%。`}
      图表按资料所示条件取样，读数有近似误差。曲线只表示指定频率的反差，未用于合成锐度或夜景光斑。</p>:
      <p>当前{horizontal?'横移':'竖移'} {Math.abs(p.shift).toFixed(1)} mm，最远角半径 {m.radius.toFixed(2)} mm。{l.system==='adapted'?'水平虚线是 645 底片的角半径。':''}图为平行状态下的几何关系，镜头实测 MTF 暂缺。</p>}
  </section>
}

export function Measurements({p,l,close}:{p:Pose;l:Lens;close:()=>void}){
  const ref=useRef<HTMLDialogElement>(null)
  useEffect(()=>{ref.current?.showModal()},[])
  const m=meter(p,l),r=makeRig(p,l)
  const tech=l.system==='technical'
  const refs=[...(tech?['cfv']:['gfx','gfx1']),...l.links] as (keyof typeof sources)[]
  const shiftSteps=[0,3,5,8,10,15,18].filter(v=>v<=l.shift)
  const data=stitchData(p,l),field=l.field
  const distortion=field&&p.profile?sampleAt(field.distortion,m.chartHeight):undefined
  const illumination=r.digital?.illumination?sampleAt(r.digital.illumination,m.chartHeight):undefined
  return <dialog ref={ref} onCancel={close} aria-label="镜头资料与测算" onClick={e=>{if(e.target===ref.current)close()}}>
    <header><div><small>{family(l)}</small><h2>{l.name}</h2></div><button aria-label="关闭资料" onClick={close}><X/></button></header>
    <div className="info-pane">
      <p>{l.construction}。最近对焦规格 {l.close} m，{l.shift} mm 单向行程。{l.note}</p>
      <p>{tech?'哈苏 CFV 100C 为 11656 × 8742。按 ALPA 12 STC 单轴 ±18 mm，换方向需旋转安装，未加倾斜附件。':'GFX100S 和 100S II 的 4:3 输出均为 11648 × 8736。'}
        {l.system==='adapted'&&'无镜片转接。移轴 ±10 mm，倾斜单向 10°，反向需将环旋转 180°。这里分别试移轴、倾斜，不假定两者可任意组合。'}
        两套系统的传感器均为 43.8 × 32.9 mm。位移正号表示向上或向右取景。镜头固定时，感光面朝相反方向移动。</p>
      <div className="numbers">
        <div><small>全画幅对角等效</small><b>{m.eq.toFixed(1)} mm</b></div>
        <div><small>零移轴水平视角</small><b>{fieldAngle(m.width,l.f).toFixed(1)}°</b></div>
        <div><small>零移轴垂直视角</small><b>{fieldAngle(m.height,l.f).toFixed(1)}°</b></div>
      </div>
      <p>全画幅横拍后裁成 4:3（32 × 24 mm），同一水平视角对应 {(l.f*32/43.8).toFixed(1)} mm。以无穷远为准，全画幅 35 mm 这样裁切后，相当于中画幅横拍约 47.9 mm。</p>
      <Chart p={p} l={l}/>
      {field&&<p>{field.scale} 畸变按半径每 5 mm 读图，径向反算取景位置。{!p.profile?'已关闭曲线。':distortion===undefined?'最远角超出畸变图范围。':`当前折算角点畸变约 ${distortion.toFixed(2)}%。`}
        {!r.digital?.illumination?'该设置按理想孔径计算照度。':illumination===undefined?'最远角超出照度图范围。':`相对照度约 ${(illumination*100).toFixed(0)}%。`}光圈与距离偏离原图条件时仅作近似。</p>}
      <h3>这块感光面需要多大的像圈</h3>
      <table><thead><tr><th>移轴量</th><th>竖移所需直径</th><th>横移所需直径</th></tr></thead>
      <tbody>{shiftSteps.map(s=><tr key={s}><th>{s} mm</th><td>{(2*requiredRadius(m.width,m.height,0,s)).toFixed(2)} mm</td>
        <td>{(2*requiredRadius(m.width,m.height,s,0)).toFixed(2)} mm</td></tr>)}</tbody></table>
      <p>远角半径 = √[(片宽/2 + |横移|)² + (片高/2 + |竖移|)²]，表中取两倍。{l.system==='adapted'&&
        `原片 56 × 41.5 mm，角半径 ${filmCorner.toFixed(2)} mm。当前方向达到这个半径需移 ${m.sideLimit.toFixed(2)} mm。超过原片短边后，单凭半径不能确认卡口或挡板有没有遮挡。`}
        行程、通光范围和边角成像质量要分开判断。没有像圈资料的镜头，画面显示几何范围。</p>
      <h3>接片与视差</h3>
      <p>拍 −{Math.abs(p.shift)}、0、+{Math.abs(p.shift)} mm 三张，理论外框 {data.width.toFixed(1)} × {data.height.toFixed(1)} mm，相邻重叠 {data.overlap.toFixed(1)} mm。
        {fixedLens(p,l)?'镜头固定，模型中入瞳位置相同。':`固定机身时，按镜组整体平移近似。两端入瞳相距 ${(2*Math.abs(p.shift)).toFixed(1)} mm，1 m 和 10 m 两层在两端画面间的相对错位估计为 ${data.disparity.toFixed(2)} mm（片上）。`}
        仅在平行、无倾斜时适用。GFX 的固定镜头模式模拟支架或反向补偿，需核实实物安装方式。</p>
      <h3>如何读这组试拍</h3>
      <p>物距从模型镜心量起，近摄范围按最大倍率或最近对焦规格换算。机位高度采用场景基准面。取景角度按直线投影、焦距和实际画幅推算。光圈提供常用档位，采用薄透镜、有限孔径积分与恒定显示曝光，峰值阈值 0.03 mm。已知叶片数按等面积正多边形近似，其余按圆孔。缺少照度曲线时用理想 cos⁴ 模型。近摄呼吸、镜片偏心、夜灯彗差、鬼影、衍射与真实传感器噪声需要实拍核验。导出图为屏幕取景样片。</p>
      <p>科德角同框范围按塔尖、两扇红门最外侧的门槛端点计算。三点都落进画面，仍须看前景有没有遮住它们。地磅房沿用固定日光和六处秤架反光采样，挪机位适合比较遮挡与构图。</p>
      <h3>资料出处</h3><div className="refs">{refs.map(k=><a key={k} href={sources[k][1]} target="_blank" rel="noreferrer">{sources[k][0]} <ExternalLink size={13}/></a>)}</div>
    </div>
  </dialog>
}
