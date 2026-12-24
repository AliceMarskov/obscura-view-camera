import {useEffect,useRef,useState} from 'react'
import {X} from 'lucide-react'
import {illustration,ManualEdition} from '../ManualEdition'

const zh={
  title:'试拍手册',intro:'两套系统均按 43.8 × 32.9 mm 计算。先选场景和机位，再换镜头。换镜会保留脚架位置，换机位会重新载入预设。移动端为试用版。',
  coast:'同一脚架，塔尖为什么被裁掉了？',
  caption:'科德角 · 低机位看塔尖。左图为 GFX 转接玛米亚 55 mm，上移 10 mm。右图为 CFV 100C 配技术相机 55 mm，上移取景 12.6 mm。两张均为 f/8。',
  steps:[
    '选「低机位看塔尖」，保持机身水平。用玛米亚 55 mm 上移 10 mm，点「留作 A」。塔尖还差约 1.48 mm 才能入画。',
    '切到技术相机，选 55 mm，点「取中间值」。塔尖上方留出约 1.09 mm。打开「对照读数」，分开看脚架、机身朝向、入瞳位置和行程余量。',
    '如果挪过机位，点「用 B 的镜头在 A 机位重拍」。B 会恢复 A 的拍摄位置、方向和放大区域，沿用 B 的安装方式。超出器材行程的参数会在重拍前列出。'
  ],
  focus:'取景与对焦',controls:'在 1× 下拖动画面可转动整机，点击实物可对焦。放大到 2× 或 4× 后，拖动只改变查看位置。旋转后背可以改为竖幅。「保存整幅」始终输出完整画面，长边 1440 像素。',
  stitch:'接片时应该固定哪一端？',pair:'修灯铺 · 黄铜与瓷口。玛米亚 55 mm，f/16，横移 ±8 mm。左边固定镜头，右边移动镜头。注意瓷口右缘的重影。',
  move:'把镜头倾斜归零，选择非零移轴量，点「三张接片」。沿接缝拖动金框，再点「叠看」。固定镜头时，近景和远景都能对齐。改为固定机身，入瞳随镜头移动，越近的物体越容易错开。',
  why:'片上错位按第一张原片的取样距离估算。假设两片按无穷远对齐，未计遮挡、畸变和像素取整。GFX 固定镜头需要额外支撑或反向补偿。技术相机的固定机身选项只作原理对照。',
  limits:'怎样看镜头资料',info:'按「镜头资料」核对厂商行程、像圈、曲线和出处。玛米亚的 645 原画幅仅作覆盖参考。MTF 图外没有推算锐度。取景按薄透镜和有限孔径模拟，未模拟衍射和真实镜头像差。'
}
const en={
  title:'Shift Lab field guide',intro:'Both systems use a 43.8 × 32.9 mm sensor. Select a scene and position first. Changing lenses keeps the tripod in place. Choosing another position recalls its preset. The controls are in Chinese. Mobile support is in preview.',
  coast:'Why is the finial missing from one frame?',
  caption:'Cape Cod, low station. Left, GFX with an adapted Mamiya 55 mm at +10 mm. Right, CFV 100C with a 55 mm lens and 12.6 mm of upward framing. Both at f/8.',
  steps:[
    'Choose 低机位看塔尖 at Cape Cod. Keep the camera level, raise the Mamiya 55 mm by 10 mm and press 留作 A to save A. The finial projects 1.48 mm beyond the sensor.',
    'Switch to 技术相机 and select the 55 mm lens. Press 取中间值 to use the midpoint of the framing range. Headroom is now 1.09 mm. Open 对照读数 to compare tripod position, aim, entrance pupils and remaining travel.',
    'In that dialog, 用 B 的镜头在 A 机位重拍 repeats A’s position, orientation and loupe setting with B’s lens and mount. Check the listed adjustments before accepting.'
  ],
  focus:'Framing and focus',controls:'At 1× drag to aim or tap an object to focus. At 2× and 4× drag to move the loupe. 横幅 and 竖幅 rotate the back. 保存整幅 exports the whole frame, 1440 pixels on the long side.',
  stitch:'Which end should stay still?',pair:'Lamp repair shop, 黄铜与瓷口. Mamiya 55 mm at f/16, shifted ±8 mm horizontally. The lens is fixed on the left and moves on the right. Look at the double rim.',
  move:'Set tilt to zero, choose a nonzero shift and press 三张接片. Drag the gold box along a seam. Select 叠看 to overlay the original sheets. 固定镜头 keeps the lens fixed. With 固定机身 the pupil moves, displacing nearby edges more.',
  why:'Offsets use the depth in the first frame, aligned at infinity. The estimate ignores occlusion, distortion and pixel rounding. Fixing a GFX lens requires a support or reverse compensation. The fixed-body technical camera is included for demonstration.',
  limits:'Reading lens data',info:'镜头资料 shows travel, coverage, charts and sources. A 645 film frame is only a reference for adapted lenses. Sharpness is never extrapolated beyond the available MTF data. The thin-lens model uses a finite pupil and omits diffraction and physical lens aberrations.'
}
export function StudyManual({close}:{close:()=>void}){
  const ref=useRef<HTMLDialogElement>(null)
  const [english,set]=useState(false),t=english?en:zh
  useEffect(()=>{const d=ref.current!;d.showModal();return ()=>d.close()},[])
  return <dialog className="study-guide" ref={ref} aria-label="试拍手册" onCancel={close}
    onClick={e=>{if(e.target===ref.current)close()}}>
    <header><h2>{t.title}</h2><button aria-label="关闭手册" onClick={close}><X/></button></header>
    <div className="info-pane" lang={english?'en':'zh-CN'}>
      <div className="row"><button aria-pressed={!english} onClick={()=>set(false)}>中文</button>
        <button aria-pressed={english} onClick={()=>set(true)}>English</button></div>
      <p>{t.intro}</p>
      <h3>{t.coast}</h3>
      <figure><img width="964" height="361" src={illustration('shift')} alt={t.caption}/><figcaption>{t.caption}</figcaption></figure>
      <ol>{t.steps.map(s=><li key={s}>{s}</li>)}</ol>
      <h3>{t.focus}</h3><p>{t.controls}</p>
      <h3>{t.stitch}</h3>
      <figure><img width="404" height="200" src={illustration('seams')} alt={t.pair}/><figcaption>{t.pair}</figcaption></figure>
      <p>{t.move}</p><p>{t.why}</p>
      <h3>{t.limits}</h3><p>{t.info}</p>
      <ManualEdition english={english}/>
    </div>
  </dialog>
}
