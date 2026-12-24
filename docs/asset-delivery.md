# 原精度版与轻量版 · Delivery profiles

[加载与缓存](loading.md) · [资产来源](../ASSETS.md) · [实拍课](field-exercises.zh-CN.md) · [Field exercises](field-exercises.en.md)

## 怎么选

原精度版沿用已确认的 32 份场景资产。两种版本的科德角都采用校准后的日光和影调。复核色调、对焦和细节时建议用原精度版。

[原精度双应用 ZIP](https://github.com/AliceMarskov/obscura-view-camera/releases/download/large-format-v1.2.0/Obscura-4x5-v1.2.0-Shift-Lab-v0.3.0.zip)　·　[轻量双应用 ZIP](https://github.com/AliceMarskov/obscura-view-camera/releases/download/large-format-v1.2.0/Obscura-4x5-v1.2.0-Shift-Lab-v0.3.0-Compact.zip)

轻量版适合需要节省下载量的场合。它只替换地磅房模型中的部分颜色图和科德角的两张玻璃反光图。两版的几何、光学算法、渲染尺寸、相机参数和孔径采样数量相同。轻量版的部分贴图经过有损压缩，放大时可能看到细微差别。浏览器需要支持 AVIF，若解码失败，请换回原精度版。手机端仍为试用。

### 资源如何分配

| 资产 | 处理 | 复核位置 |
| --- | --- | --- |
| 地板、衣料、窗台等 11 张 RGB 图 | 原尺寸、全范围、4:4:4、RGB 恒等矩阵 AVIF。每张图单独选编码质量 | 日照和背光地板、外套、斜拍窗框 |
| 仓房和货场 | 保留 0–27 和 253–255 的原始值。中间范围每通道最多改变 1 级，再用无损 WebP 存储 | 仓房窗格、砖墙、钢磅台 |
| 秤梁与游砣、磅单、桌面、铸铁反光、墙面光照 | 原始数据逐字节保留。取景里周围的其他物件可能有差异 | 210 mm 原位、放大和横移 |
| 科德角侧窗和塔窗 | 保留原来每块玻璃的采样方向和分辨率，改用全范围 4:4:4 AVIF | 对焦窗框、窗后撑木、瞭望塔玻璃、檐下木瓦 |
| 修灯铺与其余资产 | 不变。台布高度、颜色、法线校正仍按原精度还原 | 210 mm 下的滚花、瓷口和线头 |

地板单独做过拆层试验。用 Blender 4.3.2 在原场景中单独取表面颜色和入射光，按原有墙面算法拆成两层后，合计 5,011,186 字节。原 RGB 图为 3,064,428 字节。轻量版本使用原尺寸颜色图压缩至 803,359 字节，避免多一层采样。校准后的墙面继续用原方案。烘焙的通道选择参照 [Blender Cycles 手册](https://docs.blender.org/manual/en/5.0/render/cycles/baking.html)，颜色图和数据图的处理参照 [Three.js 色彩管理](https://threejs.org/manual/pages/color-management.html)。

## Rebuild and verify

构建时只保存与原版不同的 15 张替换图。发布脚本复用同一套几何和光照数据，按清单还原轻量模型并核对校验值。无需重新烘焙，也无需重新下载图像编码器。

The default build retains the approved original scene assets. The optional compact build uses the same cameras, geometry, shading and sample counts. Its office colour textures and two coastal reflection fields are lossy. Window sampling directions and texture dimensions are unchanged. No compact files are fetched by the standard application. Use the original profile if AVIF is unavailable or exact scene data matters. Neither version claims measured lens performance.

Run the standard commands from the project root with Node.js 24, Python and installed project dependencies. The standard build has no dependency on Blender, a local image encoder or a pre-existing compact output.

```sh
npm ci
npm test
npm run build
npm run audit:site
npm run package:pair
npm run preview
```

The compact build reuses the approved 15 replacement maps in `artwork/compact/`. It reconstructs the office from the common GLB, checks all three output hashes and needs only the Python standard library. Re-encoding from the original artwork is optional. For that step, install NumPy and Pillow with AVIF and WebP support and use the official [libavif 1.4.2 release](https://github.com/AOMediaCodec/libavif/releases/tag/v1.4.2) and [avifenc options](https://github.com/AOMediaCodec/libavif/blob/main/doc/avifenc.1.md). The tool is used at build time only. The encoder uses the identity matrix to avoid a chroma conversion. This does not make quantization lossless.

```sh
npm run build:compact
npm run audit:site -- --compact
npm run package:compact
node verification/serve-preview.mjs 18738 --compact
```

For the two versioned GitHub releases, run `npm run package:release` then `node verification/distribution.mjs --both`. Each release contains the selected app as HTML and ZIP plus the combined ZIP, in both profiles. Original has no suffix. The alternate files have `-Compact` before the extension. Each tag gets a separate checksum list. The hosted website is built with `npm run build` and only includes the original profile.

To evaluate new compression settings, use `python -X utf8 artwork/weighbridge/compact_scenery.py --encoder avifenc` and test the generated files using `node build.mjs --compact`. Only after review, run `python -X utf8 artwork/weighbridge/delivery.py --freeze` to replace the 15 stored maps and their manifest. The npm build commands always reconstruct the approved set from source control.

The cook writes only to `.preview/compact-assets/`. Its manifest links each derived file to the SHA-256 digest of the original and records the encoder, size, peak error and channel bias. Changed sources invalidate that build. The model writer verifies every stored span. The standard and compact web packages are indexed by `dist/.obscura-web.json` and `dist/compact/.obscura-web.json` respectively. Use the file list for the chosen website. Recursively uploading `dist` would include offline binaries or an extra profile. Check each launcher separately, then check both together with the same catalogue. The independent ZIP validator refuses to mix profiles.

验收时，用同一个浏览器、视窗和机位分别拍摄。检查裁切窗口、成像尺寸和孔径采样是否一致，再比较通道偏差、99.9% 分位数以及边缘反差。梯度变化只衡量两张输出之间的差别，不能作为镜头 MTF。若要重做地板拆层试验，使用[地磅房源场景的流程](../artwork/weighbridge/README.md)，给 `daylight_receivers.py` 加上 `--only floor`，并指定独立的输出目录。

```sh
node verification/scene-proof.mjs capture dist/暗箱-大画幅取景台.html .preview/proof/full weighbridge --surfaces --materials --pupils
node verification/scene-proof.mjs capture dist/compact/暗箱-大画幅取景台.html .preview/proof/compact weighbridge --surfaces --materials --pupils
python -X utf8 verification/compare-frames.py .preview/proof/full .preview/proof/compact .preview/proof/results.json
node verification/first-frame.mjs dist .preview/proof/time-full --scene=weighbridge --mbps=10 --latency=80 --rounds=3
node verification/first-frame.mjs dist/compact .preview/proof/time-compact --scene=weighbridge --mbps=10 --latency=80 --rounds=3
```

For Cape Cod, replace `weighbridge --surfaces --materials --pupils` with `coast-station --reflections`. Use fresh output folders. Add `--mobile` for portrait touch emulation, which does not emulate a phone GPU or measure a real handset. File size, time to first exposure, time to final detail and GPU memory are separate measurements.
