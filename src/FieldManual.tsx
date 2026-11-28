import {useEffect,useRef,useState,type ReactNode} from 'react'
import {X} from 'lucide-react'
import {calibrationLink} from './navigation'
export function Dialog({title,close,children}:{title:string;close:()=>void;children:ReactNode}){
  const dlg=useRef<HTMLDialogElement>(null)
  useEffect(()=>{const el=dlg.current!;el.showModal();return ()=>el.close()},[])
  return <dialog ref={dlg} aria-label={title} onCancel={close} onClick={e=>{if(e.target===dlg.current)close()}}>
    <section className="dialog-content"><header><h2>{title}</h2><button aria-label="关闭" onClick={close}><X size={18}/></button></header>{children}</section>
  </dialog>
}
const guide = {
  zh: {
    title:'实验手册', platform:'桌面正式版 · 手机版试用。手机竖屏时，用顶部的「毛玻璃」和「机位」来回切换，调节轮在画面下方。',
    caption:'从左至右：科德角海岸救生站（150 mm）、修灯铺（210 mm）、货场地磅房（90 mm）。三张都拍自模拟器，按正像展示。',
    sections:[
      ['科德角 · 用船库门框看透视','进入科德角，先用 150 mm 看船库和瞭望塔。点「正像」和「网格」，把前组升降调回零，稍稍仰起整机，把塔尖收进画面。观察红门两侧的竖线。再把整机俯仰调回 0°，前组上升 15 mm，比较两次构图。选 210 mm 的拍摄机位，可在 4× 下看檐影里的木瓦和侧窗反光。'],
      ['修灯铺 · 在铜、瓷和台布之间换焦','在「套用取景」里选 210 mm。点「全开对焦」，放大黄铜滚花，微调皮腔，直到齿顶的亮边清楚。再扫到瓷座的缺口和脚边的绒屑。把工作光圈设为 f/32，关闭全开对焦，看窗光下还有哪些纱线落在景深内。'],
      ['货场地磅房 · 同时看秤梁和磅单','先用 90 mm 看清窗、秤和记录桌的位置。换到「210 mm · 秤梁与磅单」，放大游砣旁的刻线，点「钉住 A」，再把主画面拖到磅单上。微调皮腔可让焦点从刻线移到纸面。接着试前组俯仰，在两个放大窗口里比较变化。'],
      ['换镜、调机构和移动观察视点','顶部换镜保留脚架位置。「拍摄机位」会连同脚架和相机设置一起切换，修灯铺的「套用取景」会调好同一脚架上的构图。选中一个参数，左右拨动滚轮；在精调档，皮腔每格 0.01 mm，前后组角度每格 0.01°。点数值也能直接输入。拖动机位观察窗的空白处可以绕相机查看机构。'],
      ['毛玻璃、峰值和清晰度参照','点「正像」可在倒像和正像之间切换。1× 看全片，2× 和 4× 可拖动画面检查局部。峰值勾出合焦处的高反差边缘。「清晰度参照」显示同一处只经镜心取样的细节，可与实际光圈下的画面比较。白色屏线每格 10 mm，短角线标出 6×9 构图范围。旋转片夹可在横幅和竖幅之间切换。'],
      ['从侧面看沙姆定律','选择「光路侧视」，打开「光线」和「光学平面」。转动前组或后组时，观察绿色焦面与金色光束会聚处。当镜头板与片面不平行，它们的延长面和物方焦面交于同一直线。打开「景深」再收小光圈，可以比较焦面两侧的可接受清晰范围。'],
      ['保存印样和接片','点「印样」可下载附有拍摄参数的全幅正像 PNG。接片时先记录一张，然后只调后组横移，留出重叠区域，再记录第二张。网格、峰值和放大镜只用于取景。'],
      ['模型的适用范围','有效片幅为 120 × 96 mm，景深以片上 0.10 mm 的容许弥散圈计算。成像采用理想近轴薄透镜、有限孔径和标称像圈，未模拟镜头像差和小光圈衍射。三个场景均有真实纵深；固定布景的部分间接光和反射预先计算。亮度适合用来比较明暗层次，未经实地测光标定。']
    ], calibration:'打开光路校准台', download:'下载离线版'
  },
  en: {
    title:'Field manual', platform:'Desktop release · Mobile preview. On a portrait phone, use 毛玻璃 (ground glass) and 机位 (camera view) at the top. The adjustment dial sits below the image.',
    caption:'From left: Cape Cod Life-Saving Station at 150 mm, Lamp Repair Shop at 210 mm and Freight Yard Weighbridge at 90 mm. All three exposures were made in the simulator and are shown upright.',
    sections:[
      ['Cape Cod · Keep the door jambs vertical','Start at the 150 mm station. Switch on the upright view (正像) and grid (网格). Set front rise to zero and pitch the whole camera up to include the tower. Look at the two sides of the red doors. Level the camera again and raise the front standard 15 mm. Compare the lines. The 210 mm station takes you to the shingles in the eaves and the reflection in the side window.'],
      ['Lamp Repair Shop · Focus across brass, porcelain and linen','Choose the 210 mm framing in 套用取景 and open the lens with 全开对焦. Magnify the brass knurl and adjust the bellows until the edges of its teeth resolve. Pan to the chipped porcelain and the lint at its foot. Set the working aperture to f/32 and toggle 全开对焦 off to check which threads remain sharp.'],
      ['Freight Yard Weighbridge · Compare two depths','Start at 90 mm to locate the scale, window and desk. Choose the 210 mm beam-and-ticket station (秤梁与磅单). Magnify the graduations near the sliding weight, pin point A (钉住 A), then drag the main loupe to the ticket. Rack the bellows to shift focus between the two. Try front tilt while watching both loupes.'],
      ['Lens, tripod and observer','The lens selector keeps the tripod in place. 拍摄机位 recalls a tripod position and settings. In the lamp shop, 套用取景 recalls a composition at the same tripod. Select a movement and drag the dial. Fine mode gives 0.01 mm bellows steps and 0.01° standard movements. Click a value to type it in. Drag the background of the camera view to orbit the instrument.'],
      ['Read the ground glass','Use 正像 to switch between upright and optically inverted viewing. Use 1× for the entire sheet, or 2× and 4× to inspect a detail by dragging. 峰值 marks high-contrast edges within acceptable focus. Compare the lens image with the central-ray detail view (清晰度参照). Grid lines are 10 mm apart. Corner marks indicate the 6×9 crop. Rotate the back to switch between landscape and portrait.'],
      ['See the Scheimpflug geometry','Choose the side view (光路侧视) and turn on rays (光线) and optical planes (光学平面). Move either standard and watch the gold rays meet the green plane of focus. With nonparallel standards, the extended lens, film and subject focus planes meet along a line. Enable depth of field (景深) and stop down to see how the acceptable region changes.'],
      ['Save a print or stitch','印样 exports an upright, full-frame PNG with the camera settings. For a stitch (接片), record one sheet, shift only the rear standard, then record an overlapping sheet. The loupe, grid and peaking are viewing aids.'],
      ['Optical assumptions','The image area is 120 × 96 mm. Depth of field uses a 0.10 mm circle of confusion on the film. The model uses an ideal paraxial thin lens, a finite aperture and a nominal image circle. It omits aberrations and diffraction. All three sets have depth. Some indirect lighting and reflections are precomputed for fixed scenery. Brightness has not been calibrated against a site measurement.']
    ], calibration:'Open optical calibration', download:'Download the offline edition'
  }
}

export function FieldManual({close,soundSwitch}:{close:()=>void;soundSwitch:ReactNode}){
  const [language,setLanguage]=useState<'zh'|'en'>('zh')
  const copy=guide[language]
  const image=document.querySelector<HTMLMetaElement>('meta[name="manual-scenes"]')?.content
  const reading=()=>performance.getEntriesByName('office-first-photo','mark')[0]?.startTime
  const [first,setFirst]=useState(reading)
  useEffect(()=>{
    if(!document.documentElement.hasAttribute('data-office-study'))return
    const update=()=>setFirst(reading())
    update()
    document.addEventListener('office-first-photo',update)
    return ()=>document.removeEventListener('office-first-photo',update)
  },[])
  return <Dialog title={copy.title} close={close}>
    <div className="manual-languages" role="group" aria-label="手册语言 / Manual language">
      <button lang="zh-CN" aria-pressed={language==='zh'} onClick={()=>setLanguage('zh')}>中文</button>
      <button lang="en" aria-pressed={language==='en'} onClick={()=>setLanguage('en')}>English</button>
    </div>
    <section lang={language==='zh'?'zh-CN':'en'}>
      <p>{copy.platform}</p>
      {image&&<figure className="manual-samples"><img src={image} width={1508} height={400} alt={copy.caption}/><figcaption>{copy.caption}</figcaption></figure>}
      {first!==undefined&&<p>{language==='zh'?'本次地磅房毛玻璃首帧用时':'Time to the first weighbridge exposure'} {(first/1000).toFixed(2)} s</p>}
      {copy.sections.map(([heading,body])=><section key={heading}><h3>{heading}</h3><p>{body}</p></section>)}
      <div className="manual-footer"><a className="manual-link" href={calibrationLink()}>{copy.calibration}</a>
        {!document.documentElement.hasAttribute('data-standalone')&&<a className="manual-link" href="https://github.com/AliceMarskov/obscura-view-camera/releases/latest" target="_blank" rel="noreferrer">{copy.download}</a>}{soundSwitch}</div>
    </section>
  </Dialog>
}
