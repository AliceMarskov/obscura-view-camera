import {useId,useState} from 'react'
import {frames,type Rig} from './optics'
import {depthAtFilmSample} from './depth-geometry'
import {section,sectionAngle,solvePair,type Reading,type Step,type XY,type FocusAxis} from './lesson-focus'

const width=458,height=290
const smallNumber=(v:number)=>Math.abs(v)<1e-9?0:v
const color={board:'#eabe78',film:'#88bfef',object:'#85e1b3',goal:'#f8eee1'}
type Segment={a:number;b:number;c:number}
// Clip in camera coordinates. Dividing by the slope alone fails for vertical
// lines, parallel standards and the neighbourhood of the infinity setting.
function ends({a,b,c}:Segment,min:XY,max:XY){
  const p:XY[]=[]
  const add=(x:number,y:number)=>{
    if(x>=min.x-.001&&x<=max.x+.001&&y>=min.y-.001&&y<=max.y+.001&&
       p.every(item=>Math.hypot(item.x-x,item.y-y)>.001))p.push({x,y})
  }
  if(Math.abs(b)>1e-9)for(const x of [min.x,max.x])add(x,(c-a*x)/b)
  if(Math.abs(a)>1e-9)for(const y of [min.y,max.y])add((c-b*y)/a,y)
  return p.length===2?p:null
}
export function FocusDrawing({rig:r,readings,step,axis}:{rig:Rig;readings:Reading[];step:Step;axis:FocusAxis}){
  const {joint,hinge,plane}=section(r,axis)
  const swing=axis==='swing',rotation=sectionAngle(r,axis)
  const [fit,showAll]=useState(false)
  const [guess,guessAt]=useState<{rig:Rig;to:number}|null>(null)
  const id=useId()
  const theta=rotation*Math.PI/180
  const cos=Math.cos(theta),sin=Math.sin(theta)
  const {lens,film}=frames(r)
  const A=readings[0].xy,B=readings[1].xy
  const trial=step===2&&joint&&guess?.rig===r?readings[guess.to]:null
  const through=trial&&joint?{a:joint.y-trial.xy.y,b:trial.xy.x-joint.x,c:joint.y*trial.xy.x-joint.x*trial.xy.y}:null
  const hTarget=step>=3?solvePair(r,[readings[0],readings[1]],axis).goal?.hingeY:null
  const goal={a:A.y-B.y,b:B.x-A.x,c:A.y*B.x-A.x*B.y}
  const jointY=joint?.y??0
  const limit=swing?2550:2000
  const outside=Math.abs(jointY)>limit
  const extent=fit?Math.abs(jointY):Math.min(limit,Math.abs(jointY))
  const top=Math.max(swing?230:420,extent*(jointY>0?1:0),...readings.map(d=>d.xy.y))
  const bottom=Math.min(swing?-230:-400,-extent*(jointY<0?1:0),...readings.map(d=>d.xy.y))
  const span=Math.max(swing?730:2730,...readings.map(d=>-d.xy.x+110))
  const inset=swing?172:0
  const k=Math.min((width-inset-58)/(span+r.extension),(height-67)/(top-bottom))
  const origin={x:(width+inset+k*(span-r.extension))*.5,y:height*.5+(top+bottom)*k*.5}
  const X=(x:number)=>origin.x+x*k,Y=(y:number)=>origin.y-y*k
  const min={x:-origin.x/k,y:(origin.y-height)/k},max={x:(width-origin.x)/k,y:origin.y/k}
  const line=(l:Segment,stroke:string,w:number,dash?:string)=>{
    const pts=ends(l,min,max)
    return pts&&<line x1={X(pts[0].x)} y1={Y(pts[0].y)} x2={X(pts[1].x)} y2={Y(pts[1].y)}
      stroke={stroke} strokeWidth={w} strokeDasharray={dash}/>
  }
  const tagged=(p:XY|undefined|null,key:string,dx:number,dy:number,fill:string)=>{
    if(!p||Y(p.y)<2||Y(p.y)>height-2)return null
    return <g data-joint={key}>
      <circle cx={X(p.x)} cy={Y(p.y)} r="4.5" stroke="#171916" strokeWidth="1.6" fill={fill}/>
      <text x={X(p.x)+dx} y={Y(p.y)+dy} textAnchor={dx<0?'end':'start'} fill={fill}>{key}</text>
    </g>
  }
  const tilt=Math.abs(rotation)
  const focusAngle=plane?Math.atan2(Math.abs(plane.b),Math.abs(plane.a))*180/Math.PI:null
  const focusAngleText=focusAngle===null?'∞':smallNumber(focusAngle).toFixed(1)+'°'
  const angleArc=(radius:number,angle:number,stroke:string)=>{
    if(!joint||!plane||plane.a>=0||Math.abs(angle)<.5||outside&&!fit)return null
    const sign=joint.y<0?-1:1
    const end=angle*Math.PI/180
    const x=X(joint.x),y=Y(joint.y)
    return <path d={`M ${x} ${y+sign*radius} a ${radius} ${radius} 0 0 ${sign>0?1:0} ${-radius*Math.sin(end)} ${sign*radius*(Math.cos(end)-1)}`}
      stroke={stroke} strokeWidth="2" fill="none" strokeLinecap="round"/>
  }
  const range=step===4?Array.from({length:33},(_,i)=>{
    const y=(i/32-.5)*(swing?r.width:r.height)
    const {near,far}=depthAtFilmSample(lens,film,r,swing?y:0,swing?0:y)
    return [near,far].map(t=>{
      const w=Math.max(1e-5,t)
      return {x:-r.extension/w,y:-y/w}
    })
  }):[]
  const band=[...range.map(v=>v[0]),...range.map(v=>v[1]).reverse()]
  const desc=!joint?'镜头平面与感光面平行':outside&&!fit?'S 在图'+(joint.y>0?'上':'下')+'方，延长线超出视窗':
    'S 为三面交线的投影'
  // At tabletop distances S may be metres away while the two details are
  // only 60 mm apart. Draw an independent, equally scaled detail section.
  const xs=readings.map(v=>v.xy.x),ys=readings.map(v=>v.xy.y)
  const mx=(Math.min(...xs)+Math.max(...xs))/2,my=(Math.min(...ys)+Math.max(...ys))/2
  const scale=Math.min(2.2,100/(Math.max(...xs)-Math.min(...xs)),146/(Math.max(...ys)-Math.min(...ys)))
  const U=(x:number)=>87+scale*(x-mx),V=(y:number)=>145-scale*(y-my)
  const detail=(l:Segment,stroke:string,thick:number,dash?:string)=>{
    const pts=ends(l,{x:mx-77/scale,y:my-105/scale},{x:mx+77/scale,y:my+105/scale})
    return pts&&<line x1={U(pts[0].x)} y1={V(pts[0].y)} x2={U(pts[1].x)} y2={V(pts[1].y)}
      stroke={stroke} strokeWidth={thick} strokeDasharray={dash}/>
  }
  return <section className="lesson-drawing" aria-label="沙姆定律作图">
    <header><h2>{swing?'俯视作图':'侧视作图'}</h2><span>{swing?'沿摆动轴看 · 图上方为相机右侧':'沿俯仰轴看 · 以机背为竖直'}</span>
      {outside&&<button onClick={()=>showAll(!fit)}>{fit?'看局部':'看全交点'}</button>}
    </header>
    <div className="lesson-legend">
      <span style={{color:color.board}}>镜头平面</span><span style={{color:color.film}}>感光面</span>
      <span style={{color:color.object}}>合焦平面</span>{step>=3&&<span className="target-line">目标 AB</span>}
    </div>
    <svg viewBox={'0 0 '+width+' '+height} role="img" aria-label={desc+(swing?'。前组摆动 ':'。前组俯仰 ')+r.front[axis]+'°，合焦平面与感光面夹角 '+focusAngleText}>
      <defs>
        <clipPath id={id+'-cut'}><rect x="10" y="40" width="154" height="210" rx="5"/></clipPath>
        <pattern id={id} width="26" height="26" patternUnits="userSpaceOnUse" x={origin.x} y={origin.y}>
          <path d="M0 26V0H26" fill="none" stroke="#fbf1cb" strokeOpacity=".09"/>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={'url(#'+id+')'}/>
      {step===4&&<polygon fill={color.object} fillOpacity=".19" points={band.map(p=>X(p.x)+','+Y(p.y)).join(' ')}/>}
      {line({a:0,b:1,c:0},'#8c8a7a',.7,'6 5')}
      {step>=3&&<>
        {line({a:1,b:0,c:0},color.film,.95,'3 4')}
        {line({a:cos,b:-sin,c:-r.focal},color.board,.95,'3 4')}
      </>}
      <rect x={X(0)} y={Y(54)} width={r.extension*k} height={108*k} fill="#574a39" stroke="#aa9479" strokeWidth=".9"/>
      {Array.from({length:7},(_,i)=><path key={i} d={'M'+X((i+1)*r.extension/8)+' '+Y(54)+'V'+Y(-54)} stroke="#211e19" strokeWidth="2"/>)}
      {line({a:1,b:0,c:r.extension},color.film,1.8)}
      {line({a:cos,b:-sin,c:0},color.board,1.8)}
      {step>=3&&line(goal,color.goal,1.5,'5 5')}
      {through&&line(through,trial?.sharp?'#fbf6e9':'#ff9e76',3.6,'6 5')}
      {plane&&line(plane,color.object,2.3)}
      {angleArc(37,tilt,color.board)}
      {focusAngle!==null&&angleArc(58,focusAngle,color.object)}
      <line x1={X(r.extension)} y1={Y(swing?60:48)} x2={X(r.extension)} y2={Y(swing?-60:-48)} stroke={color.film} strokeWidth="4"/>
      <ellipse cx={X(0)} cy={Y(0)} rx="4.5" ry="10" transform={'rotate('+rotation+' '+X(0)+' '+Y(0)+')'} stroke={color.board} fill="#1b201f" strokeWidth="2"/>
      <text x={X(0)-10} y={Y(0)+25} textAnchor="end" fill="#d1c6b3">镜心</text>
      {swing&&<>
        <line x1="164" y1="145" x2={X(mx)} y2={Y(my)} stroke="#e7dab8" strokeDasharray="2 4"/>
        <rect x={X(mx)-77*k/scale} y={Y(my)-105*k/scale} width={154*k/scale} height={210*k/scale} fill="none" stroke="#f4dec1"/>
        {readings.map(({xy},i)=><circle key={i} cx={X(xy.x)} cy={Y(xy.y)} r="2.2" fill="#f3e4c9"/>)}
        <rect x="10" y="40" width="154" height="210" rx="5" fill="#171a19" stroke="#70654f"/>
        <text x="87" y="29" textAnchor="middle" fill="#e5d5ba">器物局部</text>
        <g clipPath={'url(#'+id+'-cut)'}>
          {step===4&&<polygon fill={color.object} fillOpacity=".23" points={band.map(p=>U(p.x)+','+V(p.y)).join(' ')}/>}
          {step>=3&&detail(goal,color.goal,1.5,'5 5')}
          {through&&detail(through,trial?.sharp?'#fbf6e9':'#ff9e76',3.6,'6 5')}
          {plane&&detail(plane,color.object,2.3)}
        </g>
        <path d={'M26 264v5h'+scale*20+'v-5'} stroke="#aaa38d" fill="none"/>
        <text x={34+scale*20} y="273" fill="#cec4ae">20 mm</text>
      </>}
      {readings.map(({xy,state,sharp},i)=>{
        const x=swing?U(xy.x):X(xy.x),y=swing?V(xy.y):Y(xy.y)
        const dx=swing?(i===1?-15:15):i===2?18:i===0?-9:-13
        const dy=swing?(i===0?21:-20):i===2?24:i===0?-21:26
        const cl=sharp?color.object:state==='景深内'?'#cee8ba':'#ffbe8f'
        return <g key={i} data-subject={'ABC'[i]}>
          <line x1={x} y1={y} x2={x+dx} y2={y+dy-Math.sign(dy)*5} stroke={cl} strokeWidth="1.1"/>
          <circle cx={x} cy={y} r="4.5" stroke={cl} fill={sharp?color.object:'#231f1c'} strokeWidth="1.8"/>
          <text x={x+dx} y={y+dy+4} textAnchor="middle" fill={cl}>{'ABC'[i]}</text>
        </g>
      })}
      {tagged(joint,'S',8,jointY>=0?-7:16,'#fff4df')}
      {hTarget!=null&&<circle cx={X(0)} cy={Y(hTarget)} r="8" stroke="#fff6dd" strokeDasharray="3 2" fill="none"/>}
      {step>=3&&tagged(hinge,'H',-9,jointY>=0?15:-9,color.object)}
    </svg>
    <div className="lesson-rules"><div>前后组夹角 <b style={{color:color.board}}>{tilt.toFixed(2)}°</b></div>
      <div>焦面与感光面 <b style={{color:color.object}}>{focusAngleText}</b></div></div>
    {step===2&&joint&&(!outside||fit)?<div className="lesson-connect">
      <div><button aria-pressed={trial===readings[0]} onClick={()=>guessAt({rig:r,to:0})}>连接 S 和 A</button>
        <button aria-pressed={trial===readings[1]} onClick={()=>guessAt({rig:r,to:1})}>连接 S 和 B</button></div>
      <p aria-live="polite">{trial?trial.sharp?'这条线与绿线重合。延长两面找到 S，再连一个已合焦的点。':
        '橙色虚线错开了。S 只给出一个点，另一个点必须已经合焦。':'金线和蓝线交在 S。看毛玻璃，选一个清晰点与 S 连线。'}</p>
    </div>:<p>{!joint?plane?'三面平行。只动皮腔，焦面平移，没有有限交点。':'当前对焦在无穷远。伸长皮腔，观察焦面从远处移来。':
      outside&&!fit?desc+'。':step===4?'绿色细线是合焦平面，两侧浅绿区域表示当前片幅内的景深。':
      '金、蓝两条虚线交于 H。金线是前焦平面，蓝线过镜心、平行于感光面。镜心距 H '+(Math.abs(hinge!.y)/1000).toFixed(2)+'\u00a0m。'}</p>}
  </section>
}
