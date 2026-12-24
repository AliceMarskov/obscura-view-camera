# 科德角的加载与回访 / Coast startup and return visits

### 首次取景

1. 静态网页的入口先检查应用、场景及教学链接。直接打开修灯铺、地磅房或这两处的实拍课时，科德角的后台计算不启动。建筑透视课使用科德角。
2. 进入科德角时，取景台一边准备建筑、地形和光照，一边读取纹理。首帧保留完整的地形、房屋、滨草、太阳直射遮挡、镜头投影和孔径计算。八张较大的纹理先使用同一份原图生成的低分辨率层。色彩贴图在线性空间缩小，遮挡和表面数据按各自的通道计算。
3. 出现「构图预览」时可以换镜头、调整朝向、升降移轴、切换后背方向。预览期间暂缓精确对焦、放大、峰值、固定样片、印样和接片。高分辨率层全部就绪后一起替换，清空上一组景深采样，并以当前的相机参数重新成像。直接打开已放大的细节机位时使用原图。
4. 小图读取失败会直接请求原图。必需的表面与日照数据缺失时，页面会提示重试并暂停输出。地形测量表和环境反射探针另有原始计算路径，在加速数据不可用时可以重新计算。

### 缓存与清除

电脑网页在完整成像后尝试保存一份压缩的沙面高度、积沙、表面可见度、车辙、细沙与坡脚数据。上限为 14,000,000 字节。两个应用共用相同路径下的这一项。没有建筑模型、照片或相机操作记录。浏览器自己的 HTTP 缓存另算。

打开左上角的应用与版本菜单选择「清除」。这次打开的页面不会再写回，下一次新开科德角可重新计算。超过 30 天或与当前沙地程序及输入不匹配的数据不参与取景。存储不足、浏览器不支持缓存、损坏和超时都会走实时计算。手机、离线 HTML 和本地开发的热更新服务器不启用这项缓存。

### 验证

在项目根目录执行下列命令。先构建网页。浏览器测试在独立的 Edge 测试环境里运行。

```sh
npm test
npm run build
npm run test:overview
npm run test:compose
npm run test:storage
node verification/first-frame.mjs dist .preview/start --reload --cached --rounds=3
node verification/first-frame.mjs dist .preview/slow --mbps=10 --latency=80 --mobile --rounds=3
```

`--cached` 会等电脑网页的沙地缓存写入成功后再刷新。省略它可测试立即刷新。`--study` 测移轴对照台。`--save` 另存首轮截图，截图本身的时间不用于正式比较。局域网、真实移动网络和真实手机需要另测。

## English

Hosted visits to Cape Cod load the actual 3D geometry, lighting, projection and pupil simulation. Eight textures may start with smaller levels derived from the originals. Compose while the label is visible. High-resolution textures are installed together and reset the exposure accumulator. The current adjustments remain in place. A required asset failure suspends output until retry. Standalone files go straight to full detail. The paired download reads the selected scene from the adjacent `scenery` folder, including on a disconnected file origin.

On a supported desktop browser, both hosted cameras share one entry for computed sand fields, capped at 14 MB. The application stores no building, photographs or camera history in this entry. Clear it in the top-left application menu. The current page will leave it empty. A later visit can generate a replacement. A version mismatch, an age of 30 days, a storage failure or a corrupt record triggers fresh computation. The ordinary browser HTTP cache is separate.

Run the checks above with Edge. The first GPU fence measures the initial exposure. A second fence measures the first frame using full-size textures. The third measures completed pupil integration. Use `--cached` to wait for the optional desktop cache before reloading, `--study` to test Shift Lab, and `--mobile` to emulate a portrait touch layout on the same computer.
