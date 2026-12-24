# 正式版资产来源 / Asset credits

原精度版和轻量版共用下列来源。轻量版对地磅房 13 张颜色图做了有限精度处理，科德角的 `coast-west-window.webp` 和 `coast-upper-windows.webp` 改用同名的 AVIF 文件。修灯铺不变。详见[构建与校验](docs/asset-delivery.md)。

The optional compact profile uses the same sources. It recodes 13 office colour textures and substitutes AVIF for the two coastal window reflection fields. The lamp shop is unchanged. See [delivery profiles](docs/asset-delivery.md).

在线版和离线 HTML 共用 32 项场景资产。下表按发布文件逐项列出来源。场景尺寸为教学构图设定，说明和手册的配图均为模拟器在原机位拍摄的画面。[运行清单](scenery-assets.mjs)

The hosted and offline editions use the same 32 runtime assets. The illustrations in both language guides and in the workbench were exposed in the simulator. The original software is licensed under MIT. External imagery and third-party software retain their own licenses. [License](LICENSE)

## 天空、建筑与布景 / Sky and scenery

科德角的天空使用 Greg Zaal 拍摄、Jarod Guest 处理的 Kloofendal 38d Partly Cloudy (Pure Sky)。海岸版从这份 CC0 全景提取云层明暗，按场景太阳方向重排，加入海平线薄霭。The Cape Cod sky adapts cloud detail from this CC0 capture by Greg Zaal and Jarod Guest. [Original HDRI](https://polyhaven.com/a/kloofendal_38d_partly_cloudy_puresky) · [Poly Haven license](https://polyhaven.com/license) · [Marine sky generator](artwork/coast/marine_sky.py)

船库、瞭望塔、木坡和沙丘按 Old Harbor 海岸救生站的形制为本项目制作。The coastal building and dunes are an original interpretation of the Old Harbor Life-Saving Station. [Site history](https://www.nps.gov/places/old-harbor-life-saving-station.htm) · [Lighting and models](artwork/coast/README.md)

修灯铺的灯具、滚花、瓷口和线头均为项目建模。光源为左侧六格窗。货场地磅房的秤架、窗、磅单和院内钢磅台均为项目制作。两处布景中的部分布料与旧木图版来自为本项目生成并加工的 AI 素材。The lamp fittings, textile geometry, weighbridge, office, scale and tickets were built for the project. Some cloth and wood plates use AI-generated stock prepared for these sets. [Lamp workshop](artwork/lamp/README.md) · [Weighbridge and Cycles bakes](artwork/weighbridge/README.md)

## 发布文件 / Runtime files

| 文件（位于 `public/scenery/`） | 内容 / Use |
| --- | --- |
| `coast-diffuse.webp`, `coast-yard-light.webp` | 用实际船库、檐板和沙丘在 Cycles 中计算的间接光照 / Project-baked diffuse daylight on the boathouse and sand. [Lighting source](artwork/coast/) |
| `coast-cedar-light.webp` | 实际木瓦搭接产生的间接光和太阳可见度，由项目在 Cycles 中烘焙 / Project-baked diffuse transfer and solar visibility on the overlapping cedar siding. [Lighting source](artwork/coast/) |
| `coast-environment.bin` | 船库门边的固定环境反光，在场景制作阶段按毛玻璃和机位观察的原始光照分别采集。保留线性半浮点精度和全部粗糙度层级。改变场景模型、天空、光位或反光材质后，运行 `node artwork/coast-radiance.mjs` 重新烘焙。 / Lossless scene-linear RGBA16F CubeUV reflections from the live coast set, for both views and both shadow resolutions. [Bake source](artwork/coast-radiance.mjs) |
| `coast-apron-sun.webp` | 在同一块沙地上分别测量有无遮挡时的太阳直射光，记录草叶、沙脊和周围地形的投影 / Direct solar visibility measured on the modelled sand with and without the occluding vegetation, ridges and surrounding terrain. [Lighting source](artwork/coast/) |
| `coast-cedar.webp`, `coast-oxide-red.webp` | 原创木纹与铁红漆。坡板沿木纹独立取样，磨痕与沙地轮距相同。窗台雨痕、门板与横档另有各自的风化。/ Original grain and oxide-red finishes. Ramp planks sample the grain lengthwise, with wear at the cart gauge. [Station model](src/scenes/coast-station.ts) · [Launch ramp](src/scenes/coast-ramp.ts) |
| `coast-marram.webp` | 项目制作的海滨草丛透明图集，与三维草叶混排 / Project-generated cutout marram clumps mixed with modelled blades and stems |
| `coast-marram-light.webp` | 按实际草叶的面积和朝向估算各高度的日光与天光遮挡 / Solar and hemispherical sky visibility sampled inside the modelled marram colonies. [Survey source](artwork/coast/marram_canopy.py) |
| `coast-sand.webp` | 项目制作的石英砂粒、碎贝壳与细砾材质，用于沙地近景 / Original quartz sand, shell grit and fine gravel surface for the beach foreground |
| `coast-terrain.bin` | 三块近景沙地的高度和法线。利用相邻网格行列和已有的车辙、积沙高度进行预测，保存逐点还原所需的差值。远景沿用原地形函数 / Lossless residuals for three dense sand tiles, predicted from adjacent rows and columns and the existing yard relief. Other tiles use the procedural surface. [Bake source](artwork/coast-sand.mjs) |
| `coast-timber-detail.webp` | 原创木料细节，记录纤维起伏、旧漆附着、吸水纹路和干裂 / Original linear data for wood fibres, paint adhesion, porosity and fine checks. [Source](artwork/coast/weathered-timber.py) |
| `coast-sill-traces.webp` | 原创窗下雨痕，四组不同长度的渗色、水路和干燥边痕 / Four original sill-drainage fields with diffuse stains, branching rivulets and dried rims. [Source](artwork/coast/sill-traces.py) |
| `coast-wall-patina.webp` | 外墙和坡板上的深色风化斑与浅色沉积，两层遮罩均保留原始精度。窗下的雨痕另见 `coast-sill-traces.webp`。/ The original full-resolution stain and mineral-deposit masks for the cedar and ramp. [Source](artwork/coast/wall-patina.py) |
| `coast-joinery-wash.bin` | 塔窗木构和山墙封边的褪色分布。保存两组原始控制点的量化值与逐点校正，加载后还原完整的 1536 × 1536 灰度图。/ The two source grids and sparse corrections reconstruct the original 8-bit joinery weathering field exactly. [Source](artwork/coast/wall-patina.py) |
| `coast-west-window.webp` | 科德角船库西侧第一扇窗的反射采样。六块玻璃共用 72 个实景采样点，记录外廊、窗框、沙地和天空的入射光。/ Original Cycles radiance field for the six panes beside the boat doors, derived from the lit station and its Atlantic sky. [Capture](artwork/coast/window_radiance.py) · [Packing](artwork/coast/pack-window.py) |
| `coast-upper-windows.webp` | 瞭望塔和山墙共 46 块玻璃，在 184 个位置采集内外两侧的反光。清晰倒影保留全部方向采样，粗糙玻璃的模糊反光在线性光空间滤波后单独储存。/ Full-sphere Cycles survey with separate angular resolutions for sharp and broad reflections. [Capture](artwork/coast/window_radiance.py) |
| `coast-loft-light.webp` | 窗后梁、斜撑、后壁板和塔顶内侧木板的漫射采光，由同一场景的阳光、天空与反弹光烘焙得到。/ Original diffuse irradiance bake on the fitted loft and lookout carpentry. [Reproduction notes](artwork/coast/README.md) |
| `coast-grains.webp` | 按 96 毫米见方制作的细砂纹理。沙面和坡板上的浮沙共用砂粒的明暗与朝向。较大的石英颗粒和碎贝屑有独立模型。/ Original tile of mineral slopes, reflectance and coverage for loose sand on the beach and boards. Coarser grit is modelled. [Grain source](artwork/coast/sand-grains.py) |
| `lamp-workcloth.webp` | 修灯铺背景布的织物底色，布褶由三维网格塑形 / Generated textile colour for the draped backdrop |
| `lamp-linen-cloth.webp`, `lamp-linen-yarn.bin` | 整桌台布的底色、器物压痕和细平纹。纱线高度与反光分别存储，结合法线预测和校正量可逐像素还原四个材质通道。瓷座旁翘起的绒屑单独建模。/ Original cloth colour and contact impressions, plus four losslessly reconstructed yarn channels and modelled lint. [生成文件 / Generator](artwork/lamp/linen.py) |
| `lamp-table-light.webp` | 根据实物遮挡计算的桌面受光图。红色通道记录各点能看见多少窗光，绿色通道记录周围空间的开放程度 / Tabletop visibility of the sash and of the surrounding hemisphere, baked from the scene geometry |
| `lamp-pane-visibility.bin` | 灯具、线头和背景布上，每个顶点用六个字节记录对六格窗光的可见比例。按模型顶点顺序无损压缩。/ Six lossless visibility channels per vertex, packed in mesh order for direct buffer upload. |
| `lamp-indirect.webp` | Blender Cycles 烘焙的各处漫反射回光，以单位反照率记录，运行时乘上实物的漫反射颜色 / Cycles diffuse indirect radiance per vertex at unit albedo, packed losslessly after square-root encoding |
| `lamp-room-reflection.bin` | 从灯座附近采集、按粗糙度预滤的室内反射，保留半精度线性数据 / Prefiltered room reflections captured near the fittings, losslessly packed at half-float precision |
| `coast-sky.bin` | 上述 CC0 天空经海岸场景制作后无损封装 / Lossless packing of the adapted Cape Cod panorama. |
| `pbr-walnut-color.webp`, `pbr-walnut-normal.webp`, `pbr-walnut-orm.webp` | 程序生成的胡桃木底色、法线和遮蔽／粗糙度／金属度图 / Project-generated walnut colour, tangent normal and packed material channels. [Generator](artwork/materials.py) |
| `weighbridge.glb` | 项目建模的室内外几何、衡器、手写磅单、材质及离线烘焙的光照 / Geometry, ticket artwork, materials and baked surface lighting. [Bake and delivery sources](artwork/weighbridge/) |
| `weighbridge-sky.bin` | 地磅房使用的 Cycles 程序天空 / Scene-authored Cycles daylight panorama. |

源文件中另保留重建和数学校验所用的材质母版。可用 `python artwork/pack-optical-maps.py --check` 核对两张天空、两组反光数据和台布纱线与母版的一致性。These production masters are kept in the source distribution. The compact fields can be checked against them. [Packing source](artwork/pack-optical-maps.py)

## 运行程序 / Software

相机机构、几何光学和交互代码由本项目编写。第三方依赖包括 React、React DOM、Scheduler、Three.js、Lucide、fflate 和 meshoptimizer。离线 HTML 内含随包许可。在线版保留程序许可与构建生成的第三方声明。The original camera and simulator code is MIT licensed. The offline file embeds the bundled software notices. The web build retains the notices for its dependencies.
