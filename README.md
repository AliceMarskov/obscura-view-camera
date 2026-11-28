# 暗箱 · Obscura View Camera

在浏览器里操作一台 4×5 技术相机。看着毛玻璃伸缩皮腔，转动前后组，再从侧面看焦平面怎样穿过实物。桌面版 v1.0.0 已定稿，手机版开放试用。

[在线取景](https://alicemarskov.github.io/obscura-view-camera/) · [下载离线 ZIP](https://github.com/AliceMarskov/obscura-view-camera/releases/download/v1.0.0/Obscura-4x5-v1.0.0.zip) · [操作与光学说明](docs/optics.zh-CN.md) · [English](README.en.md)

![三处原机位的毛玻璃样片，依次为科德角船库、修灯铺灯座和地磅房窗口](public/manual-scenes.webp)

| 拍摄地点 | 第一张可以怎样拍 |
| --- | --- |
| [科德角 · 海岸救生站](https://alicemarskov.github.io/obscura-view-camera/?scene=coast-station) | 用 150 mm 保持后背竖直，升高前组，把塔尖和红门一起拍进画面。切到 210 mm 机位，细看檐影里的雪松木瓦。 |
| [修灯铺](https://alicemarskov.github.io/obscura-view-camera/?scene=lamp-workshop) | 用 210 mm 放大黄铜滚花，沿瓷口扫到台布。全开时微调皮腔，再收到 f/32，看瓷座脚边还有几根纱线清楚。 |
| [货场地磅房](https://alicemarskov.github.io/obscura-view-camera/?scene=weighbridge) | 用 90 mm 从室内望向货场。换到「210 mm · 秤梁与磅单」，钉住刻线，再把放大镜拖到纸面，比较两处的焦点。 |

### 打开与取景

- **电脑。** 在线打开即可使用。要在没有网络的地方拍摄，下载 ZIP，解压后双击「暗箱-大画幅取景台.html」，用支持 WebGL 2 的浏览器打开。也可在发布页直接下载单个 HTML。三处场景、双语手册、校准台和全部运行素材均在文件内。[正式发布页](https://github.com/AliceMarskov/obscura-view-camera/releases/tag/v1.0.0)
- **手机版试用。** 建议从在线版进入。竖屏时，顶部可切换「毛玻璃」与「机位」，下方滚轮可用手指粗调或精调。当前验证使用桌面浏览器的手机模拟，真机兼容性尚待验证。
- **第一次调焦。** 需要辨认物体时可切到「正像」，点「全开对焦」，在 2× 或 4× 下拖动画面寻找细节，同时微调皮腔。关掉「全开对焦」检查工作光圈下的景深。「印样」可把完整画面和拍摄参数存为 PNG。
- **换镜与换机位。** 顶部的镜头选择保留脚架位置。「拍摄机位」会一并恢复镜头和相机设置，修灯铺的「套用取景」则在同一脚架上改变构图。

[桌面界面](docs/images/desktop.webp) · [手机竖屏](docs/images/mobile.webp) · [三支镜头的九张样片](docs/images/nine-frames.webp)

### 模型与开发

采用理想薄透镜和有限孔径。可独立调节前后组的俯仰、摆动与移轴，旋转后背，观察沙姆交线、焦平面、景深及像圈，或横移后组做两张接片。景深按片上 0.10 mm 容许弥散圈计算，未模拟镜头像差和衍射。[模型、公式与验证](docs/optics.zh-CN.md)

开发使用 Node.js 24 和 npm。离线打包还需 Python 3。安装依赖后，运行以下命令。

```sh
npm ci
npm test
npm run dev
```

开发预览在 http://127.0.0.1:5173/ 。`npm run build` 生成可静态托管的网页，`npm run package:offline` 生成并核对 HTML 与 ZIP。两种版本共用同一份场景资产清单。

原创程序代码采用 MIT 许可。科德角天空所用的摄影素材来自 Poly Haven，采用 CC0。项目图像、烘焙数据和第三方程序的来源见资产说明。[MIT 许可](LICENSE) · [资产来源](ASSETS.md) · [更新记录](CHANGELOG.md)
