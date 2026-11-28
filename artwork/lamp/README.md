# 修灯铺的窗光

原机位保留左前方的一扇窗。看 150 mm 的构图时，搪瓷罩的边缘和乳白玻璃的棱线都能接到窗光。换到 210 mm，黄铜滚花、瓷口和散线落在同一束光里，各自呈现不同的明暗转折。选择这个布光，是因为迈耶罗维茨的静物里，中央叠起的旧铁皮能一层层读出来，前面深色小瓶仍保有暗部，背景布只显出少数褶皱。作品是视觉参照，原作的灯位和光比没有现场记录可供本次核实。[Joel Meyerowitz · Still Life](https://www.joelmeyerowitz.com/still-life)

## 实际布置

| 部位 | 实物与计算 |
| --- | --- |
| 主光 | 左窗外框 62.6 × 89.0 cm。窗棂分出六格，逐格计算面积、方向、亮度和实物遮挡。上排略亮，模拟漫射日光。灯罩、黄铜和瓷釉上看到的亮带使用同一扇窗。 |
| 背景 | 窗框靠背景的一侧伸出 23 cm 黑色挡板，把落向背景布的一部分窗光截住。布褶的阴影由布面朝向和实际遮挡形成。 |
| 阴影侧 | 窗对面的灰泥墙前挂 92 × 79 cm 黑布，吸收一部分原本会反回静物的光。上方有 28.5 × 36.5 cm 哑光本白布板，借窗光给弧面一点回光。它们都处在三个默认画幅之外。 |
| 室内回光 | 导出取景台实际使用的静物、布、窗框、挡板和墙体，在 Blender Cycles 的黑色世界环境里单独计算漫反射间接光。长短镜头和皮腔调整共用这套固定布光。 |

旧版将左窗合成一块矩形，照向静物的室内回光主要取自桌边同一位置。新版依据每个表面所在的位置和朝向计算漫反射回光。光泽表面的窗形高光随视角计算。外部商业静物布光案例中，通过调整被摄体所反映的亮面和暗面来区分材质，这也适用于本场景的黄铜与釉面。[broncolor · Precision in black](https://broncolor.swiss/news/how-to-precision-in-black)

## 确定窗位时的对照实测

| 条件 | 结果 |
| --- | --- |
| 只撤掉窗边挡板，重新烘焙 | 背景布平均收到的直射光增至 2.43 倍，瓷座增至 1.02 倍，均按实际表面积加权。 |
| 只撤掉右侧黑布，露出原有灰泥墙 | 瓷座朝墙一侧收到的漫反射回光增至 1.82 倍。统计区域为朝向该侧、与墙面方向夹角小于 60° 的瓷面。 |
| 关掉六格窗光，重新烘焙 | 全部 95,597 个采样位置的间接光为零。浏览器另行将窗光和相应回光归零，六处线性测光值同样为零。 |
| 原机位 210 mm、f/11，固定显示曝光 | 瓷座朝窗和背窗各取一小块，在显示色调变换前读数。旧版为 0.169 和 0.127，相差 0.41 档。新版为 0.183 和 0.093，相差 0.98 档。将窗光和相应回光都减半，六处读数均随之减半。 |

数值使用相对线性亮度。两块瓷面的亮度比包含釉面反射、曲率和周围物体的影响。它描述这张照片的层次，不用于推算原作的灯光比。

## 210 mm 材质复拍

黄铜套圈有两段常被手指拧到的位置。齿顶磨低，露出的黄铜更光滑，齿谷仍有氧化层。瓷口前沿的磕口贯穿口沿，残釉、露胎和完整釉面分别呈现不同的反光。工作台布的经纬纹和局部压光按实物尺寸铺设，抽出的几根纱另外建模，两端接回原来的布面。

下面的命令在实际取景台上切换 210 mm，用 4× 放大分别拍同一齿顶、同一处磕口和灯座前方的布面。每处都拍 f/5.6 和 f/32，输出目录同时保存机身姿态、皮腔长度和画面中心，供跨版本复拍。

```sh
node --experimental-strip-types verification/lamp-workshop.mjs dist/暗箱-大画幅取景台.html --stock --wear --output=.preview/lamp-wear
```

复查台布时，将 `--wear` 换成 `--linen`。这组取景将光圈固定在 f/32、毛玻璃放大到 4×。一个焦点落在瓷座脚边（皮腔 318.67 mm），另一个沿用前方布面的标记（333.42 mm）。台布从同一块布料裁出，铺过 146 × 91 cm 的桌面并垂过四边。器物压过的区域使用布料原位上的压痕图。经、纬纱线的平均中心间距分别为 0.47 和 0.50 mm。高度图记录交织起伏和附在表面的短纤维，近看时用来估计视线首先碰到的纱线，再计算该处的反光。远处的细织纹按像素范围滤波。翘起的抽丝和瓷座旁几撮独立的绒屑单独建模，参与遮挡和投影。

## 重建 / Rebuild

发布用的纱线图将高度、反光和法线校正量合并保存。导出时以原始四通道逐值校验。六格窗的遮挡则按网格顺序写入二进制顶点数据，每个顶点六字节，浏览器解压后直接上传。室内间接光继续用无损 WebP 存储，上传时每个顶点占三字节，顶点着色器在插值前还原线性亮度。

From the package root, use Node 24, Python with NumPy and Pillow, Blender 4.3 or a compatible Cycles installation, and Edge for the final reflection capture. The working directory below can be changed. Only the finished lighting maps are needed in the browser.

```sh
python artwork/lamp/linen.py
node --experimental-strip-types artwork/lamp/export-set.mjs .preview/lamp-bake
node --experimental-strip-types artwork/lamp-table-light.mjs
node --experimental-strip-types artwork/lamp-object-light.mjs
blender -b --factory-startup --python-exit-code 1 -P artwork/lamp/bake-return.py -- .preview/lamp-bake --meter-direct
python artwork/lamp/pack-return.py .preview/lamp-bake public/scenery/lamp-indirect.webp
node artwork/lamp-radiance.mjs
```

For the causal controls, repeat the Blender command with `--closed`, `--white-wall`, and `--no-cutter --meter-direct` after the working directory. Then run the checks below.

```sh
python verification/lamp-bake.py .preview/lamp-bake
node --experimental-strip-types verification/lamp-table-shadow.mjs
node verification/lamp-lighting.mjs .preview/lamp-meter
```

Cycles uses 384 samples per surface site and up to four diffuse bounces. Surface transport uses mean material properties. The ground glass retains full-resolution direct-light textures. Tabletop visibility averages the window over each 0.75 mm texel. On the props and backdrop each pane has its own visibility fraction. A single roughness-filtered room reflection near the fittings approximates glossy indirect light. It omits spatial parallax of the room reflection across the set. Transmission and shadowing through the smoked glass are approximate. Moving the room, props, or lighting controls requires rebaking.
