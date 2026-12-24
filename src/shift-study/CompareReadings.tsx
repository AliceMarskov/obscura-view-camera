import {useEffect,useRef} from 'react'
import {X} from 'lucide-react'
import {systems} from './profiles'
import {compareShots,matchCamera,type Shot} from './comparison'
import {sign,risk} from './measurements'

type Props={a:Shot;b:Shot;match:(shot:Shot)=>void;close:()=>void}
type Reading=ReturnType<typeof compareShots>['first']
function edgeText({point}:Reading){
  if(!point)return '投影在机后'
  if(point.side<0)return '在侧边外'
  if(point.bottom<0)return '在下边外'
  return (point.top<0?'裁掉 ':'留白 ')+Math.abs(point.top).toFixed(2)+' mm'
}
const mm=(x:number)=>x<1000?x.toFixed(1)+' mm':(x/1000).toFixed(2)+' m'
export function CompareReadings({a,b,match,close}:Props){
  const ref=useRef<HTMLDialogElement>(null)
  useEffect(()=>{ref.current?.showModal()},[])
  const {first,second,pupilOffset,stationOffset,parallel,sameGate}=compareShots(a,b)
  const replay=matchCamera(a,b)
  const label=(t:Reading)=>(t.lens.system==='technical'?'CFV 100C':'GFX')+' · '+systems[t.lens.system]
  const row=(name:string,value:(s:Reading)=>string)=><tr><th scope="row">{name}</th><td>{value(first)}</td><td>{value(second)}</td></tr>
  const limits=[]
  if(replay.pose.shift!==a.pose.shift)limits.push('移轴会限制到 '+sign(replay.pose.shift)+' mm')
  if(replay.pose.tilt!==a.pose.tilt)limits.push('倾斜会调整到 '+sign(replay.pose.tilt,2)+'°')
  if(replay.pose.focus!==a.pose.focus)limits.push('物距会调整到 '+replay.pose.focus+' m')
  if(replay.pose.aperture!==a.pose.aperture)limits.push('光圈会调整到 f/'+replay.pose.aperture)
  return <dialog ref={ref} className="compare-sheet" aria-label="两次取景的差别" onCancel={close}
    onClick={e=>{if(e.target===ref.current)close()}}>
    <header><h2>两次取景的差别</h2><button aria-label="关闭对照读数" onClick={close}><X/></button></header>
    <div className="info-pane">
      <p>{stationOffset<.001?'脚架位置相同':'脚架相距 '+mm(stationOffset)}，{parallel?'机身朝向相同':'机身朝向不同'}。模型中的两个入瞳{pupilOffset<.001?'重合':'相距 '+mm(pupilOffset)}。
        {stationOffset<.001&&pupilOffset>=.001&&'移动镜头也会改变视点，近景最容易看出差别。'}
        {(!sameGate||a.zoom!==b.zoom||a.zoom!==1||b.zoom!==1)&&'读数按两张完整画幅计算，不受放大镜影响。'}</p>
      <table><thead><tr><th scope="col">拍摄设置</th><th scope="col">A · 已保留</th><th scope="col">B · 当前</th></tr></thead>
        <tbody>
          {row('系统',label)}
          {row('镜头',s=>s.lens.name)}
          {row('起始机位',s=>s===first?a.station.name:b.station.name)}
          {row('俯仰 / 偏航',s=>sign(s.pose.pitch)+'° / '+sign(s.pose.yaw)+'°')}
          {row('画幅 / 放大',s=>(s.pose.portrait?'竖幅':'横幅')+' / '+s.zoom+'×')}
          {row('光圈 / 物距',s=>'f/'+s.pose.aperture+' / '+(isFinite(s.pose.focus)?s.pose.focus+' m':'∞'))}
          {row('移轴',s=>(s.pose.axis==='vertical'?'竖移 ':'横移 ')+sign(s.pose.shift)+' mm')}
          {row('同向余量',s=>s.shiftLeft.toFixed(1)+' mm')}
          {row('移动部件',s=>s.fixed?'后背':'镜头')}
          {row('前组角度',s=>s.pose.tilt?(s.pose.swing?'摆动 ':'倾斜 ')+sign(s.pose.tilt,2)+'°':'0°')}
          {row('水平 × 垂直',s=>s.m.horizontal.toFixed(1)+'° × '+s.m.vertical.toFixed(1)+'°')}
          {first.subject&&row(first.subject,edgeText)}
          {row('所需像圈',s=>s.pose.tilt?'倾斜中':'Ø '+(s.m.radius*2).toFixed(2)+' mm')}
          {row('覆盖参考',s=>risk(s.pose,s.lens))}
          {row('最大折算像高',s=>s.m.chartHeight.toFixed(2)+' mm')}
          {row('MTF 图范围',s=>s.limit?(s.inChart?'图内':'图外')+' · 至 '+s.limit.toFixed(1)+' mm':'缺少曲线')}
        </tbody>
      </table>
      <p>投影和视点按薄透镜模型计算。行程够用，像圈仍可能太小。原厂曲线以外的锐度未知。{first.subject&&'两列都以 A 机位的'+first.subject+'为参照，是否受到遮挡要看画面。'}</p>
      <div className="match-camera"><button onClick={()=>match(replay)}>用 B 的镜头在 A 机位重拍</button>
        <small>沿用 A 的构图设置和放大位置，保留 B 的固定方式。{limits.length?limits.join('，')+'。':''}</small>
      </div>
    </div>
  </dialog>
}
