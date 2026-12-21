# 富士 GF30 T/S · 移轴后的四角

[交互报告](https://alicemarskov.github.io/obscura-view-camera/research/gf30/) · [English](README.en.md) · [逐角 CSV](corners.csv) · [数值与复核结果](results.json) · [移轴对照台](../../docs/shift-lab.zh-CN.md)

**结论**　可以用这个模型研究移轴后各角的差异。现有资料不足以把它当成在售镜头的画质标定。此次分析独立于取景器，未更改暗箱的镜头参数或渲染。

## 实物、专利和模型各自能说明什么？

| 证据 | 可核对的内容 | 限制 |
| --- | --- | --- |
| [富士规格与曲线](https://www.fujifilm-x.com/global/products/lenses/gf30mmf56-ts/specifications/)、[像圈与机构](https://www.fujifilm.com/us/en/news/digital-cameras/fujifilm-unveils-tilt-shift-lenses-for-GFX-System) | 11 组 16 片，30 mm，f/5.6，84.7°，最高 0.21×，像圈约 85 mm，移轴 ±15 mm | 官网 MTF 图只延伸至约 27 mm 像高。图页未列光谱权重、光圈或衍射算法，也没有逐个移轴量的四角测量表 |
| [富士专利，实施例 4，表 10–12](https://patentimages.storage.googleapis.com/b5/77/9a/c1fe9ac24a283b/WO2024195273A1.pdf#page=53) | 同为 11 组 16 片，另有平行玻璃。无穷远 30.9009 mm、f/5.76，设计全视场 109.2° | 全视场覆盖移轴所用的外围像场。它与未移轴画幅的对角视角含义不同。量产处方未经确认 |
| [Lens Bench 模型](https://github.com/anvcor/lens-bench/blob/e680eb120bc1a343a45c5dd838adaca3091b756b/data/lenses/fujifilm-gf-30mm-f5-6-ts.json) | 模型焦距 30.8985 mm（d 线），居中对角视角 82.76°（e 线），最短物像距离约 300 mm，倍率绝对值约 0.2081 | 居中视角比富士标称小约 1.94°。最短物距来自模型自身的近摄设置，不能当成独立实测 |
| Jim Kasson 的 GFX 100 II [白墙](https://blog.kasson.com/the-last-word/fujifilm-gf-30-5-6-tilt-shift-lens-on-gfx-100-ii-illumination-falloff/)、[直线](https://blog.kasson.com/gfx-100-ii/fujifilm-30mm-f-5-6-t-s-lens-distortion/)和[西门子星](https://blog.kasson.com/gfx-100-ii/fujifilm-gf-30-5-6-tilt-shift-lens-on-gfx-100-ii-siemens-star/)测试 | 最大移轴时失光增大，收光圈有改善。直线测试可见轻微桶形畸变。实拍还包括移轴后的侧边细节 | 白墙测试在无穷远对焦，直线与星标测试物距不同。样片经过 Lightroom 处理。不能据此给四角填入 MTF 或精确 EV |

## 模拟预测 · 横幅，零倾斜，无穷远，模型全开 f/5.76

感光面为 43.8 × 32.9 mm。以下为正像画面的最远角，假设镜头轴对称，未加入传感器、偏心、机械转接遮挡或后期校正。负畸变为桶形，正值为枕形。MTF 为 40 线对/mm 的光学反差传递，计入衍射，S 为弧矢、M 为子午。

| 位移 | 角点 | 像高 mm | MTF40 S / M | 径向畸变 | 较光轴暗 | 较画心暗 |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| 0 mm | 四角 | 27.39 | 0.68 / 0.64 | +0.60% | 0.81 EV | 0.81 EV |
| 上移 10 mm | 上方两角 | 34.34 | 0.55 / 0.56 | −0.10% | 1.32 EV | 1.23 EV |
| 上移 15 mm | 上方两角 | 38.32 | 0.53 / 0.44 | −0.62% | 1.80 EV | 1.58 EV |
| 右移 10 mm | 右侧两角 | 35.89 | 0.54 / 0.51 | −0.30% | 1.50 EV | 1.41 EV |
| 右移 15 mm | 右侧两角 | 40.40 | 0.51 / 0.38 | −0.88% | 2.07 EV | 1.84 EV |

从 10 mm 加到 15 mm，远角子午方向的 MTF40 上移时降低约 11.5 个百分点，右移时降低约 13.2 个百分点。右移 15 mm 时，左侧两角仍约为 0.64 / 0.71，右侧比左侧暗约 1.74 EV。这些差值来自同一模型，不能作为购镜时的性能保证。

[逐角数据](corners.csv)中 TL、TR、BL、BR 依次为左上、右上、左下、右下。位移按正像取景方向记。片上任一点的像高为 `hypot(x + dx, y + dy)`。对角点取 x = ±21.9、y = ±16.45 mm。反方向移轴交换相应角点，竖拍时长短边对调。

## 验算与不确定性

1. **光学条件**　用 656.3、587.6、546.1、486.1、435.8 nm 五条谱线，权重依次为 3、22、30、12、3。按实际主光线像高反解视场角，固定同一像面。以原记录的光阑渐晕系数构造等效椭圆瞳，按波前自相关计算多色衍射 MTF。另对相同椭圆瞳的几何光斑做傅里叶计算。后者用于比较算法。
2. **与厂商图对照**　按蓝色实线 S、红色虚线 M 读取 0–27 mm 的 12 个位置，每个频率 24 个读数。像素宽度、虚线间隙与重叠会造成约 1 个百分点量级的读图不确定性。10、20、40 线对/mm 的平均绝对差分别为 **4.5、7.3、10.8 个百分点**（含衍射）和 **0.7、1.6、4.4 个百分点**（几何）。未用厂商图校正模型或外推曲线。
3. **比较口径**　40 线对/mm 的官网轴上读数约 0.95。以均匀、无像差、非相干圆孔为例，546.1 nm、f/5.6 的衍射极限约为 0.845。几何计算更接近原厂图，但不能由此推定富士采用了哪种算法。[衍射与反差](https://www.edmundoptics.com/knowledge-center/application-notes/imaging/mtf-curves-and-lens-performance/)
4. **畸变**　相对近轴主光线像高计算百分比。主表采用 546.1 nm。[专利图 12](https://patentimages.storage.googleapis.com/b5/77/9a/c1fe9ac24a283b/WO2024195273A1.pdf#page=126)另按 d 线 587.56 nm、无穷远、半视场角 15°–54.6° 读取 11 点。以角度作图轴近似，平均绝对差约 0.03 个百分点，最大约 0.07，已接近扫描图读数精度。该曲线先枕形后桶形。某一点接近零并不保证整条建筑边线笔直。
5. **失光**　按 546.1 nm 出瞳投影立体角积分，失光档数为 `−log₂(E/Eref)`。模型没有实物镜筒遮挡尺寸。把专利的有效直径（ED）当作逐面通光边界做敏感性试验，右移 15 mm 时远角由 2.07 变为 1.89 EV。这不是误差上限。结果文件中的 f/8、f/11 仅用于该假设下的敏感性分析。暗箱 v0.2.1 的[理想照度模型](../../src/ground-glass.ts)在同一远角约为 2.98 EV，两种算法相差约 0.92 EV，尚无依据把差值当作校正量。
6. **重复性**　对照 Lens Bench [随附的 CODE V 30 线对/mm 结果](https://github.com/anvcor/lens-bench/blob/e680eb120bc1a343a45c5dd838adaca3091b756b/data/focus/fujifilm-gf-30mm-f5-6-ts.json)，无穷远 11 个像高、22 个数，平均绝对差 0.59 个百分点，最远 27.39 mm。计算网格从 128 加密到 192，13 个测试像高、4 个频率、2 个方向的 MTF 最大变化约 0.081 个百分点。上述检查只反映模型复现与数值稳定性。
7. **处方差异**　检查了 30 行曲率半径、固定间距和非球面位置。无穷远时，模型的第 12、23 面后间距为 6.9300、1.7222 mm。专利表 11 为 6.9392、1.7130 mm。只恢复这两项、其他条件保持不变，104 个 MTF 值中最大变化约 6.93 个百分点。改用 f/5.6 且沿用同一组归一化渐晕参数，最大变化约 3.14 个百分点。模型参数的影响大于采样误差。

## 下一步怎样实拍验证

用同一台 GFX 和同一支镜头，三脚架环固定镜头，机身调平，倾斜归零。拍摄 0、上下和左右各 10、15 mm，保留 RAW、对焦位置、移动方向和光圈。先固定同一焦点，再为各角点单独对焦，以区分场曲和局部反差。用均匀光源记录线性平场，用标定直线测畸变，用两个方向的斜边检查清晰度。机身、像素孔径和解码器会影响实拍系统 MTF，比较时需统一频率与处理条件。避免把软件暗角校正或锐化误当成镜头本身的表现。

## 致谢与复算

感谢 [anvcor](https://github.com/anvcor) 公开 [Lens Bench](https://github.com/anvcor/lens-bench) 和 [LensShot](https://github.com/anvcor/lens-shot)。本次调用 Lens Bench 的[光学内核](https://github.com/anvcor/lens-bench/blob/e680eb120bc1a343a45c5dd838adaca3091b756b/js/optics.js)、玻璃库和 GF30 数据。LensShot 提供局部放大与区分镜头和系统表现的设计参考，未参与计算。两者均未打包进暗箱。Lens Bench 的代码与镜头库按其 [GPL-3.0 说明](https://github.com/anvcor/lens-bench#许可)提供，玻璃资料另有来源。LensShot [采用 MIT](https://github.com/anvcor/lens-shot/blob/main/LICENSE)。本目录只提供验证脚本、读图数据和计算结果，不附带上游源码、处方文件或厂商图像。

[复算命令与输入文件](README.en.md#reproducing-the-results) · [计算脚本](measure.cjs) · [图表取样脚本](read-plots.py) · [原始读数](references.json) · [计算结果](results.json)
