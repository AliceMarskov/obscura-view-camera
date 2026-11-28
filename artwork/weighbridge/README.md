# 货场地磅房 · 自然光试拍

地磅房采用已确认的晴天采光。地磅房、修灯铺和海岸救生站是后续保留的三处拍摄场景。

房间与货场共用以米为单位的坐标。窗外的天空和太阳照亮室内，直接光与反射光通过同一扇窗。晴天太阳高度约 25°。玻璃按薄平板处理，两个表面各计算一次随角度变化的反射，忽略毫米级的折射侧移。天气和材质参数未经现场测光标定。阴天作为对照，以均匀天空近似。两种天气沿用同一曝光。毛玻璃和离线印样均在 AgX 显示变换前作微暖校色，线性 RGB 增益为 1.057、1.000、0.943。

完整烘焙模型保存在 `artwork/weighbridge/masters/daylight.glb`。安装项目的 npm 依赖、NumPy 和 Pillow 后，在项目根目录运行 `python artwork/weighbridge/pack_web_model.py artwork/weighbridge/masters/daylight.glb public/scenery/weighbridge.glb` 即可生成发布模型。导出器沿最终网格的三角形检查每张光照图。旧墙可裁去半幅，每个用到的纹素和四周的过滤余量均保留原精度。空白区域按块保留线性光平均值，供远景过滤使用。glTF 的 `KHR_texture_transform` 记录裁切后的坐标。三个光照通道用半精度浮点保存，导出时核对还原的位值。其他材质逐张选择较小的无损 WebP。顶点、UV 和索引以 `EXT_meshopt_compression` 压缩并逐字节核对。外部 glTF 查看器可用内嵌缩略图预览室内光照。

运行下列命令时，将当前目录设为项目根目录。在 Blender 4.3 中生成图像和墙面光照资产，试拍页可用 Python 和 Pillow 打包。

~~~shell
blender -b --factory-startup --python-exit-code 12 -P artwork/weighbridge/scout.py -- --out .preview/weighbridge/scout
blender -b --factory-startup --python-exit-code 12 -P artwork/weighbridge/scout.py -- --verify-bake --out .preview/weighbridge/check
blender -b --factory-startup --python-exit-code 12 -P artwork/weighbridge/scout.py -- --bake-wall --save-blend --out .preview/weighbridge/walls
blender -b --factory-startup --python-exit-code 12 -P artwork/weighbridge/scout.py -- --bake-sky --out public/scenery
blender -b .preview/weighbridge/walls/weighbridge.blend --python-exit-code 12 -P artwork/weighbridge/layout_study.py -- --out .preview/weighbridge/layout-review
blender -b .preview/weighbridge/layout-review/layout.blend --python-exit-code 12 -P artwork/weighbridge/detail_master.py -- .preview/weighbridge/detail-pass/detail.blend
blender -b .preview/weighbridge/detail-pass/detail.blend --python-exit-code 12 -P artwork/weighbridge/detail_proofs.py -- --out .preview/weighbridge/detail-pass
blender -b .preview/weighbridge/detail-pass/detail.blend --python-exit-code 12 -P artwork/weighbridge/export_playable.py -- --view-cache .preview/weighbridge/detail-pass/radiance --out .preview/weighbridge/detail-pass/base.glb
blender -b .preview/weighbridge/detail-pass/detail.blend --python-exit-code 12 -P artwork/weighbridge/detail_surface_views.py -- --regions .preview/weighbridge/detail-pass/regions.json --out .preview/weighbridge/detail-pass/fine-views
blender -b .preview/weighbridge/detail-pass/detail.blend --python-exit-code 12 -P artwork/weighbridge/detail_surface_views.py -- --regions .preview/weighbridge/detail-pass/regions.json --out .preview/weighbridge/detail-pass/fine-paper-edge --shots paper-edge
python artwork/weighbridge/calibrate_details.py .preview/weighbridge/detail-pass/base.glb .preview/weighbridge/detail-pass/fine-views/captures.json .preview/weighbridge/detail-pass/with-paper-edge.glb --paper-edge .preview/weighbridge/detail-pass/fine-paper-edge/captures.json
python artwork/weighbridge/cuff_edge_radiance.py .preview/weighbridge/detail-pass/with-paper-edge.glb .preview/weighbridge/detail-pass/fine-views/captures.json .preview/weighbridge/detail-pass/cuff-return.glb
node artwork/weighbridge/verify-wall-web.mjs .preview/weighbridge/walls
python artwork/weighbridge/proof.py .preview/weighbridge/scout .preview/weighbridge/proof
~~~

四个构图使用 120 × 96 mm 有效画幅与薄透镜对焦伸长量。90 mm 从门厅看全屋，150 mm 隔窗看磅台和仓房，210 mm 有秤梁与记录桌两个机位。门洞后接封闭门厅，室内没有额外光源。木桌和工作服复用了项目中的木纹与布料图像。磅单首页印刷面为原创 1600 × 1140 像素图像，随纸页翘曲；原图可用同目录的 `ticket_art.py` 生成。

西墙上下两块墙体各有独立展开的校验贴图。线性 EXR 包含漫反射直接光和间接光，墙漆底色单独保留。灰卡验证将贴图乘以已知反射率，和同一位置的独立路径追踪结果按区域比较，再封住窗口重新计算两次。浏览器验证用 Three.js 的标准材质读取原墙 EXR，检查纹理方向、颜色空间和亮度。

可拍版将受光存到场景网格表面。秤梁上的长短刻线、锁钮侧面的菱形滚花和钮轴上的螺纹都有实际凹凸。秤梁与游砣各有专用贴图。仓库砖墙从正面分段采样，按物体区分砖和灰浆，再把各自的受光写回对应的表面。部分砖角的缺口由几何轮廓构成，砖上的烧结砂眼由材质表现。库门左侧有一小片重新勾过的灰缝，落水管下的水迹沿地坪向一侧散开。

四处机位另作无景深的离线采样，210 mm 机位还对游砣作一次 4× 局部采样。按三维坐标和可见性把采样写回表面后，浏览器会按当前镜头、皮腔与底片的位置重新投影，通过光瞳积分生成景深。金属高光沿用烘焙时的观察方向，移到较远的新视点时仍有近似。

纸页各层的切边薄于一个贴图像素，另从低机位记录切边的受光，分别写回对应的纸层。工装袖口翻起的一小段同时露出布的内外两面，分别保存两侧的受光。浏览器仍按实际几何决定从当前机位能看见哪一面。

### 局部材质的同机位复拍

用下面的命令在 Blender 和离线 HTML 上复拍磅单、近处的袖口和窗台。两边使用 120 × 96 mm 有效画幅和 f/32，记录整幅与 4×。浏览器保留取景屏的边缘失光与颗粒，比对时重点看印刷细线、袖口缝线和漆层边缘。额外的材质底色图去掉了受光与景深，用于判断底色上原本就有哪些细节。HTML 使用生产入口，数字在实际拨盘中设置。

~~~shell
blender -b .preview/weighbridge/detail-pass/detail.blend --python-exit-code 12 -P artwork/weighbridge/detail_proofs.py -- --out .preview/weighbridge/detail-pass
blender -b .preview/weighbridge/detail-pass/detail.blend --python-exit-code 12 -P artwork/weighbridge/detail_proofs.py -- --albedo --samples 24 --out .preview/weighbridge/detail-pass/bases
node build-standalone.mjs dist/暗箱-大画幅取景台.html --weighbridge
node verification/weighbridge-detail.mjs dist/暗箱-大画幅取景台.html .preview/weighbridge/detail-pass/glass .preview/weighbridge/detail-pass/regions.json
~~~

## 门边机位的烘焙核验

「从门边斜拍秤架」沿用较早的秤架检查机位。前组下降 12 mm，整机偏航 38°、俯仰 −6.9°。皮腔 222.62 mm、光圈 f/22 时，对焦距离是 3.70 m。这个视角同时拍到铭牌、秤架横梁和墙角。

单独导出的检查文件 `doorway.blend` 会从这个机位打开，按 F12 即可渲染。为了匹配对焦时的实际伸长量，Blender 相机的投影焦距设为 222.62 mm，光圈参数相应设为 23.32，从而保持 210 mm 镜头在 f/22 的入瞳直径。

内墙漆面和秤架铸件各用一张 2560 × 2560 的独立 UV 图集。在 Cycles 中先分别取得材质本色、漫反射受光和带颜色的反射分量。只给光照分量降噪，再与材质细节合成。两张辐亮度图在 GLB 内按每通道 16 位浮点数保存，取景台直接在线性空间读取、缩放和过滤。GLB 同时包含普通查看器能读的预览图。铭牌文字是几何，取景时能被横梁或斜角自然遮挡。

各烘焙分量的含义以及线性光照、显示颜色的转换可查阅 [Blender Cycles 手册](https://docs.blender.org/manual/en/latest/render/cycles/baking.html) 和 [Three.js 色彩管理手册](https://threejs.org/manual/pages/color-management.html)。

下列命令分别输出 Blender 原片、可编辑的同机位源场景和离线取景台截图。前两项需要上文生成的主场景。浏览器检查使用本机 Edge。

~~~shell
blender -b .preview/weighbridge/walls/weighbridge.blend --python-exit-code 12 -P artwork/weighbridge/inspection.py -- --out .preview/weighbridge/inspection/cycles
blender -b .preview/weighbridge/walls/weighbridge.blend --python-exit-code 12 -P artwork/weighbridge/inspection.py -- --blend .preview/weighbridge/inspection/doorway.blend
node verification/weighbridge-oblique.mjs dist/暗箱-大画幅取景台.html .preview/weighbridge/inspection/browser
~~~

### 地磅房后门与转身取景

后门和封闭门厅沿房间纵深后移 2.35 m。窗户、桌椅、秤架和全部拍摄机位保持原坐标。两侧墙面在新房间里整面计算窗光、反光和接触阴影，门套、地板、踢脚线与天花接至同一后墙。机位观察窗口可剖开外壳查看相机，毛玻璃始终拍摄封闭的实体房间。

The rear extension takes the packed detail master and its matching pre-extension GLB as inputs. It keeps the registered UVs on the weigh tickets, coat, sill and balance. Cycles bakes the continuous side walls and the new entrance in the assembled room. The regression uses the shipped triangles, including the open doorway and vestibule.

~~~shell
blender --factory-startup -b detail.blend --python-exit-code 1 -P artwork/weighbridge/rear_bay.py -- original-detail.glb .preview/office-extension
node --experimental-strip-types --test test/office-rotation.test.mjs
~~~

### 侧门、地板与窗影

从门口用 90 mm 取景，右侧门扇和把手构成近景，秤架、登记桌和窗外仓房依次退远。侧门开在东墙上，玻璃后能看见窄过道里的挂钥匙板。门套贯穿墙厚，四面的顶角线在墙角斜接。三脚架沿用原来的坐标。

桌面中央旧有的直线在只渲染木材底色时也可见。工作台、椅面和同材质的细木件改用去掉边缘亮度差的木纹。太阳的方向和大小沿用晴天样片，窗棂和窗台保留各自的投影。地板使用覆盖全屋的一套木纹与磨损图，污渍越过板缝，钉头按板端位置分布。椅脚划痕、鞋跟蹭痕和秤座周围的油污分别绘制。模型把自窗进入的直接光和室内反弹光烘焙到各个实体表面。放大取景和调焦仍由实时光学模型计算。

侧门背后的高窗朝背阳面开，天光可以照到窄过道和挂钥匙板。门扇玻璃按观看角度混合透射与反射，反射取自玻璃中心在实体屋内拍下的六个方向。

The east door opens into a side passage with a shaded high window. Its glazing, both faces of the leaf and the mitred ceiling moulding have physical depth. The floor finish uses room coordinates. Cycles evaluates the wood finish separately from incident daylight, so grain, shoe marks and shadow edges remain distinct. The browser uses static surface radiance for this daylight setting. Directional reflections on varnish and metal use a representative viewing direction. Door glass mixes transmission with the local radiance captured at the centre of the pane using the Fresnel response of a thin plate.

使用 Python、NumPy、Pillow 和 Blender 4.3 可以复做这一版。输入是上一节导出的后门场景与相应的 GLB。每份主场景使用独立的输出目录。

~~~shell
python artwork/weighbridge/floor_wear.py .preview/office-finish
blender --factory-startup -b .preview/office-extension/rear-bay.blend --python-exit-code 1 -P artwork/weighbridge/entry_master.py -- .preview/office-finish .preview/office.blend
blender --factory-startup -b .preview/office.blend --python-exit-code 1 -P artwork/weighbridge/entry_bake.py -- .preview/office-extension/weighbridge.glb .preview/office-light
blender --factory-startup -b .preview/office.blend --python-exit-code 1 -P artwork/weighbridge/verify_entry_daylight.py
node --experimental-strip-types verification/weighbridge-entry.mjs dist/暗箱-大画幅取景台.html .preview/office-photos
~~~

### 固定日光下的交付模型

铸铁秤架保留六个观察位置的反光。窗边左墙保留漆面、太阳直射和室内反弹光。其余长墙按 Blender 算出的漫射照明分配精度，在原分辨率的细节图中保留已确认的窗影和漆面。正面窗洞的窄边经常被镜头斜着拍，将其暗部及超出暗部范围的亮度分别保存，在场景线性空间相加。两张图使用相同的缩小过滤，窗框拐角能沿用原来的明暗过渡。地板、纸面和衣料使用已有贴图。

细小构件的顶点受光数据大多能准确还原为 16 位整数。少量单独校准过的顶点保留原始浮点颜色，加载时恢复。导出检查会逐个比较颜色通道，并验证模型的坐标、索引、原有秤架反光及其他贴图的数据。

下列命令在项目根目录运行。使用上节制作的最终 Blender 场景和未压缩的 GLB 母版。中间烘焙数据写入独立目录，最终只需分发一份 HTML。给 `daylight_receivers.py` 加上 `--audit` 可以复算地板和窗洞的拆层对照。

~~~shell
python artwork/weighbridge/pack_web_model.py artwork/weighbridge/masters/daylight.glb .preview/office-build/base.glb
blender --factory-startup -b .preview/office-entry/office-final.blend --python-exit-code 1 -P artwork/weighbridge/pupil_bake.py -- artwork/weighbridge/masters/daylight.glb .preview/office-build/pupils
python artwork/weighbridge/pack_pupil_study.py .preview/office-build/base.glb .preview/office-build/pupils .preview/office-build/pupils.glb
blender --factory-startup -b .preview/office-entry/office-final.blend --python-exit-code 1 -P artwork/weighbridge/daylight_receivers.py -- artwork/weighbridge/masters/daylight.glb .preview/office-build/walls
python artwork/weighbridge/pack_static_receivers.py .preview/office-build/pupils.glb .preview/office-build/walls .preview/office-build/weighbridge.glb
node --experimental-strip-types verification/office-light-equivalence.mjs .preview/office-build/pupils.glb .preview/office-build/weighbridge.glb
node build-standalone.mjs .preview/office-build/地磅房.html --office-model=.preview/office-build/weighbridge.glb --weighbridge
~~~
