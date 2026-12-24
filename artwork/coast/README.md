# 科德角的晴天 / Cape Cod daylight

网页构图预览的八张低分辨率纹理由现有场景素材生成，资产来源和授权沿用原图。核查清单在 [public/overview/index.json](../../public/overview/index.json)。原始尺寸、文件校验值和输出尺寸在构建和测试时检查。完整取景与离线文件都使用原图。

For the web-only overview, rebuild the eight derived texture levels with `node artwork/coast/build-overview.mjs` at the project root, using Sharp 0.34.5 in the authoring environment. Pass the directory containing its private `node_modules` as argument 1 if needed. No Sharp binary ships in the viewer. Each derived layer inherits the corresponding asset credits. Remove superseded overview files after checking the new manifest.

船库正面、西侧木瓦和沙地使用 Blender Cycles 计算的漫反射光照。太阳的方向取自实际场景，光源张角为 0.53°。第一次计算只开天空，记录直接天光和多次漫反射。第二次只开太阳，保留经沙地、遮棚和木墙反射的日光。浏览器根据表面朝向、遮挡情况和材质计算直射光及镜面反射。

The front and west elevation maps store the ratio between local diffuse light and an unobstructed card of the same orientation over sand. Depth in the fourth channel prevents a recessed panel from picking up the light on the trim in front of it. The ground map stores outgoing scene-linear radiance for a unit-albedo Lambertian receiver, before the viewer applies the local sand colour. The bake uses the viewer's geometry and up to four diffuse bounces.

### 取景机位的光照核对 / Matched-camera lighting checks

墙面光照图乘回正墙、侧墙或檐底各自的参考值，再按物体的漫反射率着色。屋顶、塔楼及边角补用六个方向的低分辨率测量。每个方向 80 × 80，数据放在 `coast-diffuse.webp` 中原先留空的 512 × 80 区域。每个相邻采样点先按表面切平面检查深度，再插值，减少把背景的光带到檐口的问题。图集外的开阔沙滩以天空半球积分和坡度的一阶项估算天光，只适用于缓坡，无法重建每个远处物体之间的反弹光。

The GPU restores the appropriate Cycles reference card before applying albedo. Six orthographic surveys fill 80 unused rows of the existing atlas. At a depth break the shader tests each tap against the receiver plane before interpolation. The exterior approximation on open sand uses the cosine integral of the same sky plus its first derivatives with respect to tilt. Highlights, reflection direction, optical projection and aperture integration remain live.

下面的对照使用 90、150、210 mm 原机位，另将 210 mm 机位向右移 650 mm 后重新瞄准墙角。各取镜头中心光线，比对物方落点相差小于 12 mm 的可见表面，排除极暗样本。将物体本身的漫反射率除掉，分别比较直接阳光与其余漫射照明。使用光圈、胶片及玻璃取景效果的成片另行复拍。校准只适用于本场景的固定光源、几何和材质假设。

Run on a fresh export after building the viewer. Cycles renders the primary ray, skylight, solar and indirect passes separately at the simulated bellows distance and film offset. A second camera moves 650 mm and re-aims at the boathouse. The comparison masks positions differing by 12 mm or more and excludes nearly black receivers. Use the full viewer separately for finite-aperture photographs.

```sh
npm run build
node artwork/coast/export-station.mjs .preview/measure-coast
node artwork/coast/meter-views.mjs .preview/measure-coast
blender --background --factory-startup --python-exit-code 1 -P artwork/coast/bake-daylight.py -- .preview/measure-coast --meter-views
node artwork/coast/meter-runtime.mjs .preview/measure-coast trial
blender --background --factory-startup --python-exit-code 1 -P artwork/coast/compare_views.py -- .preview/measure-coast trial --check
```

`verification/coast-bounce.mjs` 只改变环境反射探针里沙地的颜色。需要测量沙地对漫反射的贡献时，使用上述 Cycles 黑沙对照。The black-sand exposure in Cycles isolates the contribution to diffuse lighting. The runtime probe control changes only the probe, keeping the baked diffuse term intact.

科德角的太阳高度为 15°，从红门正面朝陆地一侧偏 61°。从沙路望去，海侧上空是淡蓝，越接近右侧低空，空气越偏暖白。海平线上方有一层较冷的薄霭。天空、海面反光、西窗与塔窗，以及 Cycles 里照亮木瓦和沙地的天光，都取自同一张有方向的 HDR 全景图。海面延伸至约 8 公里，并按地球曲率下降。海面到镜头的视线每经过约 480 米，来自水面的光约保留 37%，其余逐渐换成该方向的低空颜色。这里用固定天气和均匀的近海能见度近似参考图的气氛。

The sun is 15° above the horizon, 61° landward of the outward-facing door normal. The HDR panorama models a cool offshore horizon layer and a broad, warm aerosol glow that fades with elevation and angular distance from the solar azimuth. Its colour profile is fitted to the photographic reference. The visible sky, glazing, sea reflection and Cycles world share this radiance field. The curved water surface extends 8 km offshore. Rough Fresnel reflection gives way to directional horizon radiance along long paths over water, with a fixed extinction coefficient of 0.0021 per metre. Water and windows keep their geometric depths for focusing.

Run `node --experimental-strip-types verification/coast-station.mjs --sky` to photograph the three lens presets and pan the same 150 mm camera to sea and land. The review checks both sides of the sky on the normal ground glass. A standalone HTML path and `--phone` also work.

近岸的大浪起伏由网格承载。较小的波在海面上分组成片，影响反射方向，小到超出当前取景分辨率的波纹会逐渐消失。放大时仍是同一片水面。

At the shore the mesh carries the main swell. Shorter wave groups perturb its reflection normals in world space and fade as their crests become smaller than the film sample footprint.

门前的沙坡沿用浏览器里的地形、草叶、碎贝壳、枯枝和遮棚。两次俯视测量分别开启和关闭投影，逐点相除得到各处能见到多少太阳圆面。采样范围为 16 × 16 米，间距 6.25 毫米。范围内用这个比例计算直射光，保留沙脊和草梢的半影。采样边界平滑过渡到实时阴影。近处的枯叶由独立的弯曲叶片构成，远处密丛保留带透明空隙的草片。

Two overhead direct-only exposures of the same receiving triangles, with occluders enabled and removed, isolate solar visibility over a 16 m square at 6.25 mm per texel. This resolves partial solar occlusion by terrain, grass and beach debris. The viewer blends back to live shadow mapping at the survey boundary. Thin-leaf transmission is approximate. The optics and camera remain live at all three stations.

陆地一侧的沙脊由几段积沙连成，低处让阳光穿过，落在车辙边上。左侧草丘朝海的一面较陡，丘顶和坡脚的受光也有区别。两边的沙丘、草叶、辙边的积沙和脚印都参与烘焙。沙面接收的天光和反弹光覆盖 28 米见方，每个采样点相距约 2.2 厘米。烘焙时用沙面朝向保留坑壁和坑底的受光差异。沙丘形状和太阳角度是根据参考画面作出的场景设定。

Low saddles divide the landward dune into five hummocks. Sunlight passing through these saddles reaches the ground beside patches of cast shadow. On the seaward bank, the short lee slopes beneath the marram can shade their own feet. The export records lit and shaded sand and a transect across the solar penumbra. A separate 1280 × 1280 chart covers 28 m of skylight and reflected sunlight; denoising uses the receiver normals to preserve differences between the walls and floors of footprints. The terrain casts live shadows on nearby objects and beyond the charts.

主沙脊、脚印和草叶有实际高度。更细的积沙使用一块 2.048 米宽的周期性高度场，记录表面坡度和朝太阳方向的局部遮挡。这部分细节参与受光计算，轮廓和对焦距离仍取自沙地三角面。

Below the terrain mesh spacing, a 2.048 m repeating height field supplies the slopes and local solar horizon of small deposits. The wind-combed shoulder and the compacted cart lane attenuate this finer relief and retain different amounts of foot traffic. Silhouettes and optical distances use the actual terrain triangles.

开阔沙地上有三次进出船库留下的车辙，转弯的位置各不相同，最后都对准木坡上相距 1.32 米的两道磨痕。几串脚印沿车道靠拢、分开和横穿，步距按实际走过的路程计算。先踩的脚印会被车轮压过，后踩的一脚还能削掉旧印的边。鞋跟和前掌按落脚的轻重压平沙纹，脚弓内侧可以留下一小块原沙。鞋尖前方积起的沙量取决于这一步实际挤走了多少沙，松沙再沿陡边滑落。浏览器和 Cycles 共用这片静态地形。

Three cart journeys take different turns across the beach and meet the same 1.32 m gauge on the slipway. Walkers share stretches of the approach and diverge around wheel ruts. Stride is measured along the path. Wheels press older footprints; later heels and toes cut across the remaining lips. Each sole bears against the local sand bed and smooths wind ripples at contact. The volume pushed ahead of the toe is limited by the sand removed on that step. A local slope limit redistributes loose sand while allowing firmer edges in packed areas. The viewer and the lighting bake use the same static terrain.

门前的木平台接住两组船库门。靠塔一侧的出艇道从门槛前缘向外伸约 4 米，另一侧约 2.6 米。横向面板落在纵梁和横枕上，坡脚埋入沙地。沙里两道车辙相距 1.32 米，接到木板和门槛上磨低的两处。板、梁和修整过的沙床都参与离线光照计算。尺寸和行走路线按这座虚构船库设计。

Both doorways share the head of a boarded launching ramp. The working run extends about 4 m beyond the sill, the second about 2.6 m. The sand ruts, compressed tracks on the boards and worn sill share the cart's 1.32 m gauge. Cross planks, joists, sleepers, graded sand and the relocated drying shelter enter the daylight bake. Sill runoff follows the window joinery across separate shakes. The viewer resolves the individual surface finishes. Cycles uses representative diffuse timber reflectances for secondary light.

坡脚的积沙由实际地形塑形。最后一块横板上，两条轮印露木，左右边角被沙掩住，板缝里也有沙。草丛背风处的沙丘埋住部分旧叶。砂堆和较粗的碎屑随模型进入 Cycles。放大时看见的细粒纹理按 96 毫米见方铺设，由 `python artwork/coast/sand-grains.py` 生成。

Wind deposits at the ramp toes and in the lee of marram crowns enter the terrain before its normals and diffuse reflectance are sampled. Fallen blades keep their original root elevation. Sparse coarse grains sit on the actual plank faces. The browser samples a common 96 mm mineral tile on sand and dusty timber; individual fine grains affect shading, while the underlying surfaces determine focus.

靠近机位的草丛沿沙坡分布。我们把草丛划成底面 10 厘米见方、高 6.4 厘米的小格，按每格中叶片朝向太阳的投影面积估算透下来的直射光，再从八个方向估算可见的天空。叶尖探出草丛就能接到斜光，伏在地面的枯叶也会被相邻的草盖住。这是固定日照下对密集叶片的近似。Cycles 单独计算草落在沙上的影子，按每片草的颜色计算反光和透光。浏览器按叶片实际弯折的方向计算叶脊的高光。烘焙沙地反光时，石英砂的平均反射率还要乘上各处的积沙、压实程度和底色。

Near the tripods, a static canopy grid integrates projected leaf area toward the sun and along eight cosine-weighted sky directions. Cells measure 100 × 64 × 100 mm. This estimates within-crown shading and has no camera dependence. Cycles traces the grass shadows on the sand separately and uses each ribbon’s vertex colour for diffuse reflection and thin-leaf transmission. Sand bounces use the mean linear reflectance of the quartz stock and the packing and colour at each terrain vertex. Individual grains and the specular sheen of the leaves are resolved in the browser.

三支镜头和旋转后背共用同一套数据。木瓦的搭接、窗格、门铰链和沙丘都保留三维形状。建筑其他立面仍使用现场环境光采样与局部遮蔽估算。

门角近景里，木瓦下口的开裂、裸露的端面、门横档的缺角和铰链轴节都有实际厚度。窗下的水痕从各自窗台起算，连续跨过几排木瓦。Cycles 用水痕和墙脚返潮后的木材反射率计算反光。细木纹、漆皮和锈蚀在浏览器里随光线显现，它们的细微起伏只影响表面受光。窗棂和窗后的撑木均有独立位置，调皮腔可以在两者之间移焦。

Open cedar checks, exposed end grain, chipped lower rails and hinge knuckles are modelled. The sill traces and low splash zone modify the cladding's sampled diffuse reflectance in Cycles. The 192 × 256 mm timber stock adds fine surface relief and roughness in the viewer. Optical depth comes from the modelled surfaces. Rebuild the two original data textures before exporting the station.

瞭望塔的八面窗台分段拼接，钉头下的细锈线沿同一块木料往下走，立柱脚和外檐保留不同程度的灰化。门前木坡有几处较深的顺纹劈裂，伸向沙地的板端高低不齐，板身仍钉在纵梁上。板端和窗台的轮廓进入三维模型，影响遮挡和对焦。墙面斑驳沿整面墙定位，跨过几排木瓦，底下仍能看见每片木瓦各自的纹理。日照烘焙按这些区域的木色计算漫反射，玻璃盐痕和细木纹由浏览器呈现。

The lookout has mitred timbers, exposed fasteners and small losses at the post feet. Open splits and warped plank tips change the slipway silhouette. The cart lanes and bearing seats constrain the warp. A wall-scale stain map extends across courses independently of each shake’s grain UVs. Cycles samples the same pattern for diffuse bounce. Fibre texture, glass haze and fastening stains are resolved in the viewer.

从门前看，右半幅木坡在两段交界处翘起。长板伸过接缝，旁边磨短的板头退到钉线附近。一块旧板沿木纹劈成两片，裂口露出纵向纤维，往板身逐渐收成一道细纹。靠沙地多铺了两块横板，共伸出 36 厘米。最外一块的两端埋在沙下，中段还露着。板下的纵梁、垫木和实际沙面一起进入 Cycles 烘焙，左侧木板上的影子随板头轮廓转折，由同一束日光实时投下。

The short right section is propped at its inside edge. Long ends project past the seam beside short, seated boards. The walls of the open checks reveal longitudinal fibres, while the broken ends show end grain. Two toe boards extend 360 mm past the old joint. The last board's crown shows between two drifts. The viewer and Cycles share the boards, bearers and sand geometry. The lower deck receives the raised lips’ directional shadows at runtime.

打开「拍摄机位 → 210 mm · 木坡的板头」可回到侧面复拍的位置。光圈为 f/32，毛玻璃放大两倍。

Choose the plank ends in the camera position menu to recall the side view at 210 mm and f/32 with the 2× loupe.

另从下方对西檐和门楣遮棚取样，用同一沙地上朝下的灰卡校准檐底的反射光。正面和西侧木瓦各有一张高精度光照图，墙面采样间距分别约为 4.7 和 6.3 毫米。RGB 存储间接漫射光，透明通道记录瓦片受到的直射光占无遮挡时的比例。近于掠射的瓦边以及测量范围外的部分使用实时阴影。纹理、光泽、景深和取景仍由浏览器计算。

The soffit charts use upward-facing survey cameras and a downward-facing reference card over sunlit sand. A second atlas resolves the main siding at 4.7 mm per texel on the front and 6.25 mm on the west. Its RGB channels store diffuse transfer. Alpha reserves zero for a missing receiver and encodes solar visibility calibrated against an unobstructed card. Live shadows cover unmeasured faces and grazing angles where a transfer reading is unreliable. The light fields assume the fixed afternoon sun and static scenery.

Run these commands from the project directory with Node, Blender 4.3, Python, NumPy and Pillow installed.

外墙风化的两个遮罩分别存放在 WebP 的红、绿通道，Blender 烘焙和浏览器共用同一份数据。塔窗木构和山墙封边另用一层褪色纹理。这层纹理由两组控制点插值得到，发布时只存控制点和舍入校正。取景台加载后还原全部原始灰度值，再由显卡生成远景使用的各级缩小纹理。运行 `python artwork/coast/wall-patina.py --check` 可重新核对源数据。

The browser and Cycles share the full-resolution stain and deposit masks. The joinery uses a separate single-channel texture reconstructed from the author's control grids and sparse corrections. Its full-resolution texels match the original blue channel before GPU mip generation.

```sh
python artwork/coast/weathered-timber.py
python artwork/coast/sill-traces.py
python artwork/coast/wall-patina.py
python artwork/coast/test_marram_canopy.py
node --experimental-strip-types artwork/coast/export-station.mjs .preview/coast-daylight
blender --background --factory-startup --python-exit-code 1 -P artwork/coast/bake-daylight.py -- .preview/coast-daylight
blender --background --factory-startup --python-exit-code 1 -P artwork/coast/bake-daylight.py -- .preview/coast-daylight --outer
python artwork/coast/pack-daylight.py .preview/coast-daylight public/scenery
node artwork/coast/sky-integral.mjs .preview/coast-daylight src/scenes/coast-cards.json
node artwork/coast/build-overview.mjs
node verification/coast-bounce.mjs .preview/coast-response
```

Append `--check-sand` after the bake directory to measure two patches of the west wall at 0.56 m and 2.88 m and a sunlit patch of the front at 0.56 m. The west readings include a control in which only the sand within a horizontal radius of 2 m absorbs all incident light. The other control absorbs light over the entire sand surface. The meter uses scene-linear luminance before display processing.

复拍沙面时运行 `node --experimental-strip-types verification/coast-station.mjs http://127.0.0.1:4187/ --footsteps`。脚本先记录 90 mm 和 150 mm 的原机位全幅，再把皮腔分别调到 92.32 mm 和 154.38 mm，用 4× 放大镜在同一处对照前后版本。将网址换成离线 HTML 的路径即可复拍本地文件。

The `--footsteps` review pairs each full plate with a 4× ground-glass view focused on a fixed patch of sand. The 90 mm and 150 mm stations use bellows extensions of 92.32 mm and 154.38 mm for those close views. Pass an offline HTML path in place of the URL to photograph the same marks in a saved edition.

### 150 mm 沿沙路看木坡 / Looking down the launch road

在「拍摄机位」选择「150 mm · 沿沙路看木坡」。这处机位水平后移并向海侧挪了约 7.4 米，镜头位置抬高约 1.14 米。后背竖直，前组上升 2 mm，f/32，皮腔 150.86 mm。草丘、两股车辙、木坡和红门可以一同收入画幅。「海平线上的救生站」仍可拍摄原来的近一些的构图。

陆侧沙脊的两处低口让一部分阳光穿进通往木坡的车道。坡脚有几道短沙脊，局部仍被车轮压平。红门上每块木板的褪色程度和横档的遮护位置参与漫反射烘焙。实时材质沿木纤维表现细小的起皮。塔身窗台的水痕从两个实际钉位向下延伸。

The additional level-back 150 mm tripod sits 7.36 m from the original tripod in plan. A 2 mm front rise places the boathouse in the frame with the approach visible on its right. The macro paint reflectance of each board, the sheltered zones beneath the rails, and the eroded dune geometry enter Cycles. Fine flakes and iron staining around the tower sill remain material detail in the viewer.

Run `node --experimental-strip-types verification/coast-station.mjs http://127.0.0.1:4187/ --launch-road` to photograph the original plate, the second 150 mm view and its three focused details. The 210 mm review returns to one tripod and photographs the sunlit siding, the underside of the west eave and the shaded siding near the sand at f/11. The same command accepts a local HTML file and `--phone`.

轮子反复经过的地方，木板表面比旁边干净，磨痕在板缝处略深。凹下去的轮槽仍接到同轮距的沙辙。海侧两根枕木之间露出纵梁，靠沙的板头仍顺坡入沙。90 mm 画面右侧沿岸弯向远处，新旧两道沙丘之间有风吹开的低口。低处和丘顶的滨草都扎在三维沙面上。

Repeated wheel passages expose a wider strip of clean wood than the groove left by one wheel. The same vertex reflectance enters the daylight bake. Two wind-scoured pockets reveal the seaward bearer between sleepers. The landward shoreline turns around two dune ridges with sparse marram rooted on their crests. Use `--passage` with the coastal review command above for both 150 mm stations, the focused boarding and the 90 and 210 mm plates.

## 船库侧窗与合页 / Side sash and door hinge

船库西侧离门最近的窗有六块玻璃。每块玻璃在十二处向窗外采样，记录原场景下午的天空、外廊和窗框。玻璃迎着天空的部分能反光，被廊顶挡住的方向则映出木构。浏览器对每条经过镜头入瞳的光线计算反射方向，再与从室内透出的光混合。窗后撑木和外框有各自的实际深度。合页轴头只有卷边上经常摩擦的窄面露出较光洁的铁，凸缘的曲面决定哪一段能接到斜阳。

The 72 fitted survey positions each cover an outward hemisphere at 112 × 112 samples. The viewer interpolates radiance in both position and direction. A narrow reflection and a weaker broad lobe approximate the clear and weathered parts of the pane. The two air–glass interfaces use unpolarized Fresnel reflectance at an index of 1.52. This thin-sheet approximation neglects the small displacement through glass thickness. The survey assumes fixed architecture and afternoon lighting. The hinge uses the live sun and material roughness.

```sh
node --experimental-strip-types artwork/coast/export-station.mjs .preview/coast-window
blender --background --factory-startup --python-exit-code 1 -P artwork/coast/bake-daylight.py -- .preview/coast-window --window
python artwork/coast/pack-window.py .preview/coast-window public/scenery/coast-west-window.webp
node --experimental-strip-types verification/coast-station.mjs http://127.0.0.1:4187/ --joinery
```

The packer also writes a control texture into the survey directory. Passing `--window-control=.preview/coast-window/window-without-sky.webp` to the hosted joinery check removes only the sky seen by the reflection rays. Daylight on the actual wood and metal stays in the control exposure.

### Lookout windows, gable loft and roofline

The eight sides of the lookout, the paired gable sash and the small attic light have 46 fitted panes. Four positions per pane sample the full sphere at 128 × 64 directions, including the view back into the room. The fine and broadened fields share one texture. The broader lobe is integrated on the viewer's side of each sheet. The renderer weights the reflection by Fresnel for each optical pupil sample. It adds the direct solar disk with a live shadow test. The far pane, loft brace and ceiling remain at their actual distances.

The loft and lantern ceiling use a second UV set for Cycles diffuse irradiance (direct and indirect, 160 samples). Wood colour and grain are applied in the viewer. The survey assumes the fixed afternoon sun. Sampling at four positions smooths small changes in reflection close to the frame. It omits recursive reflections between distant panes and the loss of room illumination through the glass. Transmitted sightlines through the tower still composite the near and far glazing separately. The chimney and rake-board geometry also participate in the upper-window survey.

```sh
node --experimental-strip-types artwork/coast/export-station.mjs .preview/coast-upper-windows/bake
blender --background --factory-startup --python-exit-code 1 -P artwork/coast/bake-daylight.py -- .preview/coast-upper-windows/bake --upper-windows
python artwork/coast/pack-window.py .preview/coast-upper-windows/bake public/scenery/coast-upper-windows.webp --upper-windows
node --experimental-strip-types verification/coast-station.mjs http://127.0.0.1:4187/ --upper-windows --check-upper-presets
```

The upper-window check records the opening plate at 150 mm and photographs the upper windows, chimney and gable rake at 210 mm from the existing tripods. Pass `--upper-control=.preview/coast-upper-windows/bake/upper-without-sky.webp` to repeat the hosted capture with direct sky radiance removed from the reflections. Add `--phone` to check a portrait viewport and the same focus stops.

The cooked atlas keeps all 184 upper-window probe positions. Each sharp panorama is 128 × 64. The already convolved broad reflection is filtered separately per probe in linear light to 64 × 32. No sample is mixed across panes. The six-pane west sash uses a separate full-density survey.

After a change to the openings or roof edges, also run the ordinary daylight bake described above on the exported set. The rebuilt `coast-diffuse.webp` and `coast-cedar-light.webp` supply the revised facade bounce and shingle shadows. The clay, soot, mineral deposits and split rake boards are original procedural materials and geometry.

## 近景沙地 / Foreground terrain

船库前的三块密集网格共 511,108 个顶点。导出时先扣除取景台已有的车辙与积沙高度，再用相邻的行和列预测其余的起伏及表面斜率。坡板尽头的网格间距会变化，从这里重新开始预测。文件保留每个顶点的精确校正量。重建后的坐标和法线通过每块地形各自的校验，若地表计算与制作端不同，该块会由原地形函数生成。

The geometry test compares the complete terrain against the original position, normal, colour, UV, sky-access and index buffers. The browser also accepts the earlier row-predicted survey. Both formats use the same sand material, optical picking and baked daylight.

~~~sh
node --experimental-strip-types artwork/coast-sand.mjs
node --experimental-strip-types artwork/coast-sand.mjs --check
node --experimental-strip-types --test test/coast-sand-bake.test.mjs
~~~
