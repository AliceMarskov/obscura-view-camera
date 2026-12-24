export const compactEdition=()=>document.documentElement.hasAttribute('data-compact')
export function downloadPage(){
  const {edition,version}=document.documentElement.dataset
  return 'https://github.com/AliceMarskov/obscura-view-camera/releases/tag/'+edition+'-v'+version
}
export function illustration(name:string){
  return document.querySelector<HTMLMetaElement>('meta[name="manual-'+name+'"]')?.content
}

export function ManualEdition({english}:{english:boolean}){
  const {standalone,version}=document.documentElement.dataset
  const compact=compactEdition()
  return <div className="guide-edition">
    <strong>v{version}　{english?(compact?'Compact':'Original'):(compact?'轻量版':'原精度版')}</strong>
    <p>{english?compact?
      'This download uses lossy compression for selected surfaces and glass reflections. The optics and image dimensions are unchanged. Use Original for critical comparison or if your browser cannot decode AVIF.':
      'The online camera and the standard downloads use the original textures. The optional Compact download requires AVIF and reduces the size of selected textures with lossy compression.':
      compact?'本版对部分材质和玻璃反光做了有损压缩，光学模型和成像尺寸不变。检查精细纹理或浏览器无法解码 AVIF 时，请改用原精度版。':
      '网页版和默认下载都使用原精度素材。需要节省下载量时，可以选轻量版。轻量版对部分贴图做了有损压缩，需要浏览器支持 AVIF。'}</p>
    <p>{english?standalone===undefined?
      'At Cape Cod, compose during 构图预览. Zoom, precise focus and output unlock when detail arrives. The two web apps share up to 14 MB of computed sand on supported desktops. Open 暗箱 to clear it.':
      'The offline camera opens at full detail and stores no sand cache. For a two-app ZIP keep both HTML files beside the scenery folder. Extract the two profiles into separate folders.':
      standalone===undefined?'科德角显示「构图预览」时可先构图。细节就绪后再放大、精确对焦或出片。电脑网页版可在左上角「暗箱」清除两款应用共用的沙地缓存，上限 14 MB。':
      '离线版直接载入完整纹理，不额外保存沙地缓存。双应用包请完整解压，保留两份 HTML 旁边的 scenery 文件夹。两种版本请分开解压。'}</p>
    <a href={downloadPage()} target="_blank" rel="noreferrer">{english?'Original and Compact downloads':'下载原精度版或轻量版'} ↗</a>
  </div>
}
