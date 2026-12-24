# 暗箱 · Obscura

在浏览器里操作技术相机。可以从毛玻璃上看焦平面怎样移动，也可以站在同一个位置，比较不同器材能拍进多少景物。

[English](README.en.md)　·　[更新记录](CHANGELOG.md)　·　[历次发布](https://github.com/AliceMarskov/obscura-view-camera/releases)

**第一次使用，建议选原精度版。** 网页版默认使用原精度素材，打开就能取景。两款应用都有独立入口，点左上角「暗箱」可在同一场景切换。新相机会使用自己的起始机位。

| 应用 | 网页取景 | 原精度下载 · 默认 | 轻量下载 · 可选 |
| --- | --- | --- | --- |
| [**大画幅取景台 1.2.0**](https://github.com/AliceMarskov/obscura-view-camera/releases/tag/large-format-v1.2.0) · 桌面正式版 | [4×5 取景](https://alicemarskov.github.io/obscura-view-camera/) | [ZIP](https://github.com/AliceMarskov/obscura-view-camera/releases/download/large-format-v1.2.0/Obscura-4x5-v1.2.0.zip) · [HTML](https://github.com/AliceMarskov/obscura-view-camera/releases/download/large-format-v1.2.0/Obscura-4x5-v1.2.0.html) | [ZIP](https://github.com/AliceMarskov/obscura-view-camera/releases/download/large-format-v1.2.0/Obscura-4x5-v1.2.0-Compact.zip) · [HTML](https://github.com/AliceMarskov/obscura-view-camera/releases/download/large-format-v1.2.0/Obscura-4x5-v1.2.0-Compact.html) |
| [**中画幅移轴对照台 0.3.0**](https://github.com/AliceMarskov/obscura-view-camera/releases/tag/shift-study-v0.3.0) · 公开测试 | [CFV 100C / GFX](https://alicemarskov.github.io/obscura-view-camera/shift-study.html) | [ZIP](https://github.com/AliceMarskov/obscura-view-camera/releases/download/shift-study-v0.3.0/Obscura-Shift-Lab-v0.3.0.zip) · [HTML](https://github.com/AliceMarskov/obscura-view-camera/releases/download/shift-study-v0.3.0/Obscura-Shift-Lab-v0.3.0.html) | [ZIP](https://github.com/AliceMarskov/obscura-view-camera/releases/download/shift-study-v0.3.0/Obscura-Shift-Lab-v0.3.0-Compact.zip) · [HTML](https://github.com/AliceMarskov/obscura-view-camera/releases/download/shift-study-v0.3.0/Obscura-Shift-Lab-v0.3.0-Compact.html) |
| **双应用离线包** | 共用一套场景 | [ZIP · 约 50 MB](https://github.com/AliceMarskov/obscura-view-camera/releases/download/large-format-v1.2.0/Obscura-4x5-v1.2.0-Shift-Lab-v0.3.0.zip) | [ZIP · 约 40 MB](https://github.com/AliceMarskov/obscura-view-camera/releases/download/large-format-v1.2.0/Obscura-4x5-v1.2.0-Shift-Lab-v0.3.0-Compact.zip) |

- **怎样离线用？** 单应用可直接打开 HTML，也可以解压对应 ZIP。双应用包要完整解压，保留两份 HTML 旁边的 `scenery` 文件夹。两个版本请分开解压。
- **什么时候选轻量版？** 想节省下载量时可以选。文件名含 `-Compact`，需要支持 AVIF 的浏览器。部分颜色和玻璃反光贴图采用有损压缩。两版的相机、几何、光学计算和纹理分辨率相同。对照细节时建议用原精度版。[资源与构建说明](docs/asset-delivery.md)
- 需要支持 WebGL 2 的浏览器。操作界面为中文，两款应用均可点书本图标打开中英文手册。[取景台手册预览](docs/images/board-help.webp) · [移轴对照台手册预览](docs/images/shift-help.webp)
- **手机端仍为试用**，目前在电脑上模拟竖屏和触控，未做手机真机验收。

## 大画幅取景台 · Obscura View Camera

默认自由取景。点「实拍课」选一处想拍的细节，也可以直接打开下列课程。

| 场景 | 动手试 | 看什么 |
| --- | --- | --- |
| [货场地磅房](https://alicemarskov.github.io/obscura-view-camera/?lesson=focus) | 210 mm · 前组俯仰 | 让游砣和磅单同时合焦，再收光圈检查桌沿 |
| [修灯铺](https://alicemarskov.github.io/obscura-view-camera/?lesson=swing) | 210 mm · 前组摆动 | 沿左右方向转动焦面，比较滚花、瓷口和线头 |
| [科德角](https://alicemarskov.github.io/obscura-view-camera/?lesson=rise) | 150 mm · 建筑透视 | 让塔尖留白接近，再比较仰拍和升高前组时门柱的变化 |

[三堂实拍课与接片](docs/field-exercises.zh-CN.md) · [沙姆定律五步图解](docs/focus-lesson.zh-CN.md) · [操作与光学](docs/optics.zh-CN.md)

![地磅房的 210 mm 取景与侧视图。游砣和磅单同时合焦，绿色焦面经过 A、B。](docs/images/lesson-desktop.webp)

先分别对焦游砣和磅单，再倾斜前组，观察两次皮腔读数怎样接近。最后收小光圈，看看桌沿何时进入景深。「退出演示」恢复进入前的取景设置。「自己试」中可以重选目标，按「带回取景台」继续拍。

### 三个场景

![科德角的船库、修灯铺的灯座、货场地磅房的窗户，均为模拟器正像取景](public/manual-scenes.webp)

- [科德角](https://alicemarskov.github.io/obscura-view-camera/?scene=coast-station)　保持后背竖直，升高前组纳入塔尖。试着改用整机仰拍，看门框两边的竖线有什么变化。
- [修灯铺](https://alicemarskov.github.io/obscura-view-camera/?scene=lamp-workshop)　选 210 mm，全开光圈对焦黄铜滚花。放大到 4×，把焦点移向瓷口，再收至 f/32 看台布的纹理。
- [货场地磅房](https://alicemarskov.github.io/obscura-view-camera/?scene=weighbridge)　选 210 mm 机位，放大秤梁刻线，点「钉住 A」，再拖到磅单。比较伸缩皮腔和前组俯仰对两处清晰度的影响。

[九张原机位样片](docs/images/nine-frames.webp)　·　[桌面界面](docs/images/desktop.webp)　·　[手机竖屏](docs/images/mobile.webp)　·　[光路校准台](https://alicemarskov.github.io/obscura-view-camera/calibration.html)

## 中画幅移轴对照台 · Obscura Shift Lab

![科德角低机位对照。左边的塔尖超出画面，右边能看见塔尖和门槛](docs/images/shift-coast.webp)

**同样是 55 mm，后退之前还可以做什么？** 左图用 [GFX 转接玛米亚，上移 10 mm](https://alicemarskov.github.io/obscura-view-camera/shift-study.html#scene=coast-station&station=%E4%BD%8E%E6%9C%BA%E4%BD%8D%E7%9C%8B%E5%A1%94%E5%B0%96&lens=m55&shift=10&aperture=8)，已到转接环的行程上限。右图用 [CFV 100C 配技术相机，取景上移 12.6 mm](https://alicemarskov.github.io/obscura-view-camera/shift-study.html#scene=coast-station&station=%E4%BD%8E%E6%9C%BA%E4%BD%8D%E7%9C%8B%E5%A1%94%E5%B0%96&lens=s55&shift=12.6&aperture=8)。两次都保持机身水平，光圈 f/8。点开左图对应的机位，选「留作 A」，再切换到「技术相机」并点「取中间值」，即可并排复拍。

对照台提供九个机位和十支镜头。打开「对照读数」可检查视点、行程和所需像圈，用 B 的镜头回到 A 机位重拍。点「三张接片」可以比较移动镜头和移动后背的视差。样片均由模拟器生成。原厂曲线只在有资料的范围内供读图参考，不能用样片给真实镜头的边角锐度排名。

[三组试拍与镜头资料](docs/shift-lab.zh-CN.md)　·　[桌面双画面](docs/images/shift-comparison.webp)　·　[手机竖屏](docs/images/shift-mobile.webp)

## 镜头研究与致谢

[GF30 T/S 移轴 10 mm、15 mm 后，四个角有什么变化？](https://alicemarskov.github.io/obscura-view-camera/research/gf30/)　·　[方法、数据与复算](research/gf30/README.md)

感谢 [anvcor](https://github.com/anvcor) 公开 [Lens Bench](https://github.com/anvcor/lens-bench) 和 [LensShot](https://github.com/anvcor/lens-shot)。本次研究用 Lens Bench 复算了富士的专利实施例，并参考 LensShot 在放大取景时区分镜头与系统表现的做法。报告分别标明厂商资料、模型预测与第三方实拍。两款应用均未内置这两个工程的代码或镜头库。

## 从源码运行

安装 Node.js 24 和 npm，打包 ZIP 另需 Python 3.9 或更新版本。

```sh
npm ci
npm test
npm run dev
```

开发入口为 [4×5](http://127.0.0.1:5173/) 和 [Shift Lab](http://127.0.0.1:5173/shift-study.html)。`npm run build` 生成静态网站。离线构建也输出到 `dist/`，命令见下表。

| 命令 | 内容 |
| --- | --- |
| `npm run package:offline` | 4×5 独立 HTML 和 ZIP，含双语手册与校准台 |
| `npm run package:study` | 中画幅独立 HTML 和 ZIP，含双语手册、镜头资料与曲线 |
| `npm run package:pair` | 两份独立 HTML，另生成共用场景素材的双应用 ZIP |
| `npm run package:compact` | 生成轻量版的单文件 HTML、单应用 ZIP 和双应用 ZIP，输出到 `dist/compact/` |
| `npm run package:release` | 构建并校验两款应用的全部离线下载件 |
| `npm run audit:site` | 按本次构建的清单核对网站文件，排除旧包和多余场景 |
| `npm run test:lesson` | 从大画幅独立 HTML 的普通取景和英文手册进入教学，核对操作与退出后的状态 |
| `npm run test:editions` | 生成两份 HTML 后，使用 Edge 检查桌面与手机模拟布局 |
| `npm run preview` | 在本机 18735 端口试用已构建的网页，包含桌面沙地缓存 |
| `npm run test:overview` | 模拟日照图和木纹缺失，验证重试、放大、峰值和取景参数 |
| `npm run test:compose` | 在 10 Mbps、80 ms 条件下，真实切换横竖幅并等待显卡绘制 |
| `npm run test:storage` | 验证两款应用共用沙地缓存、清除与损坏恢复 |

网页版首次打开科德角时，可以先在同一场景中构图。界面显示「构图预览」期间，细节仍在载入。放大、峰值、精确对焦、印样和接片在完整纹理就绪后开放。两个独立 HTML 直接使用原图。双应用 ZIP 解压后请保留同目录的 `scenery` 文件夹。

电脑网页版会在完整成像后缓存一份沙地计算结果，上限 14 MB。点左上角「暗箱」展开「应用与版本」，可查看占用并清除。两个入口共用这份缓存。手机和离线版不写入。构建版本不匹配、已存满 30 天或读取失败时会重新计算。详见[加载与回访](docs/loading.md)。

两款应用共用三维场景和几何光学模块，独立构建、编号和发布。新版标签分别用 `large-format-v*` 和 `shift-study-v*`。旧标签 `v0.2.0` 和 `v1.0.0` 均为大画幅版本。

[原创代码 MIT 许可](LICENSE)　·　[素材来源与第三方许可](ASSETS.md)　·　[镜头参数与出处](src/shift-study/profiles.ts)
