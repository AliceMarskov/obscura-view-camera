# Obscura Shift Lab · Field guide

[Open Shift Lab](https://alicemarskov.github.io/obscura-view-camera/shift-study.html) · [Offline downloads](https://github.com/AliceMarskov/obscura-view-camera/releases/tag/shift-study-v0.3.0) · [中文](shift-lab.zh-CN.md) · [4×5 field guide](optics.en.md) · [Combined ZIP with View Camera 1.2.0](https://github.com/AliceMarskov/obscura-view-camera/releases/download/large-format-v1.2.0/Obscura-4x5-v1.2.0-Shift-Lab-v0.3.0.zip)

Choose a scene and a camera position. Both systems use a 43.8 × 32.9 mm sensor. Changing lenses keeps the tripod in place. Selecting a position recalls its setup. The six pictures below are full frames exported at 1× from the simulator. Each link loads the pictured settings.

Open the book icon (试拍手册) for the [bilingual guide](images/shift-help-en.webp). The site and standard download use Original textures. The optional [Compact download](../README.en.md) requires AVIF and compresses selected textures. The camera interface is in Chinese. Phone support is experimental and tested in desktop emulation.

## Repeat a shot with another lens

Select 留作 A, then change lens or camera. Open 对照读数 to check support position, camera direction and the separation between the two modelled entrance pupils. Even a small shift of the pupil can move a nearby post against a distant wall. The figures for angle of view and image circle refer to the whole sensor at every loupe setting.

Choose 用 B 的镜头在 A 机位重拍 to put B at A’s position, orientation and magnification. B keeps its mounting and lens profile settings. Its travel, aperture and close-focus limits still apply. For instance, switching from an adapted 55 mm shifted 10 mm to the Laowa 55 mm limits B to 8 mm. The dialog lists these adjustments before you take the shot.

In the low-angle example below, the finial projects 1.48 mm beyond frame A and has 1.09 mm of headroom in B. The two modelled entrance pupils are 10 mm apart. 图外 means the corner falls beyond the available chart. The viewfinder does not extrapolate sharpness.

![The adapted Mamiya 55 and the technical camera compared at the same support position](images/shift-readings.webp)

In 三张接片, switch between 固定镜头 and 固定机身 to take a second series. Drag the gold rectangle along either seam. Choose 叠看 to inspect the overlapping originals. See [seams and parallax](field-exercises.en.md) for the calculation.

## Cape Cod · Can the tower and the doors fit?

![The left frame cuts off the finial. The right frame includes the finial and both ends of the threshold.](images/shift-coast.webp)

[Left · adapted Mamiya 55 mm, +10 mm](https://alicemarskov.github.io/obscura-view-camera/shift-study.html#scene=coast-station&station=%E4%BD%8E%E6%9C%BA%E4%BD%8D%E7%9C%8B%E5%A1%94%E5%B0%96&lens=m55&shift=10&aperture=8) · [Right · technical camera, 55 mm, +12.6 mm](https://alicemarskov.github.io/obscura-view-camera/shift-study.html#scene=coast-station&station=%E4%BD%8E%E6%9C%BA%E4%BD%8D%E7%9C%8B%E5%A1%94%E5%B0%96&lens=s55&shift=12.6&aperture=8)

1. Open the left setup. With the camera level, select 留作 A (save A). The adapter has reached its maximum rise, but the projected finial still falls about 1.5 mm above the sensor.
2. Select 技术相机 (technical camera) and check that 55 / 4.5 is selected. The range under 塔尖与门槛同框 shows how much rise places the tower and both ends of the threshold in the frame. Select 取中间值 (midpoint).
3. Try 改用俯仰 (pitch the camera) and 调平移轴 (level and shift). Compare the verticals. The framing aid checks three projected points. Inspect the view for foreground obstructions.

Both frames use f/8 and a 15 m focus setting. The left camera moves the lens with the body fixed. The right camera lowers the back with the lens fixed. These affect foreground parallax differently.

## Weighbridge · How much of the room fits from the doorway?

![The 55 mm frame includes the window, balance and desk. The 30 mm frame also takes in the chair, side walls and window light on the floor.](images/shift-yard.webp)

[Left · Mamiya 55 mm](https://alicemarskov.github.io/obscura-view-camera/shift-study.html#scene=weighbridge&station=%E9%97%A8%E8%BE%B9%E7%9C%8B%E7%AA%97%E4%B8%8E%E7%A7%A4&lens=m55&shift=-3.5&aperture=8) · [Right · Fujifilm GF30 T/S](https://alicemarskov.github.io/obscura-view-camera/shift-study.html#scene=weighbridge&station=%E9%97%A8%E8%BE%B9%E7%9C%8B%E7%AA%97%E4%B8%8E%E7%A7%A4&lens=gf30&shift=-3.5&aperture=8)

Both use 3.5 mm of fall at f/8, focused at 3.9 m. Compare the window size, scale beam and chair. Switch to 横移 (horizontal shift), set a nonzero travel and keep tilt at zero. Try 三张接片 (three-frame stitch) with 固定镜头 (fixed lens) both off and on. Inspect the near scale and distant brickwork for alignment.

## Lamp shop · What changes when you stop down?

![With the Mamiya 80 mm and focus locked, stopping down brings more of the brass fitting and glass shade into focus.](images/shift-lamps.webp)

[Left · Mamiya 80 mm, f/1.9](https://alicemarskov.github.io/obscura-view-camera/shift-study.html#scene=lamp-workshop&station=%E7%81%AF%E7%BD%A9%E4%B8%8E%E7%81%AF%E5%BA%A7&lens=m80&shift=0&aperture=1.9) · [Right · same position, f/11](https://alicemarskov.github.io/obscura-view-camera/shift-study.html#scene=lamp-workshop&station=%E7%81%AF%E7%BD%A9%E4%B8%8E%E7%81%AF%E5%BA%A7&lens=m80&shift=0&aperture=11)

Leave focus at 1.08 m. Save A, then change only 光圈 (aperture). Compare the porcelain rim, glass and cable. Display brightness is held constant to isolate depth of field. This exercise omits diffraction, exposure changes and lens aberrations.

## GF30 T/S corners

Explore [the four corners at 10 and 15 mm of shift](https://alicemarskov.github.io/obscura-view-camera/research/gf30/#en). The hatched area extends past the manufacturer chart samples. The numbers there are estimates from a patent design. Shift Lab does not apply them to the live image.

Thanks to anvcor for [Lens Bench](https://github.com/anvcor/lens-bench) and [LensShot](https://github.com/anvcor/lens-shot). The [technical note](../research/gf30/README.en.md) distinguishes the calculation engine from design references and documents the limits.

## Controls

| Control | Action |
| --- | --- |
| 场景 / 拍摄机位 | Choose a scene and a camera position. The menu under 暗箱 switches apps on the web or in the combined ZIP. |
| 1× / 2× / 4× | Tap a solid object to focus. Drag at 1× to turn the camera or at higher magnification to pan the loupe. |
| 移动机位 | Set height, distance, lateral position, pitch and yaw. Height above local ground is shown separately. Dune height and approximate indoor boundaries limit travel. |
| 镜头调节 | Set shift, tilt, focus distance and aperture. Positive shift frames higher or farther right. |
| 留作 A / 对照 / 调回 A | Save A, compare it with live B, or recall A. Changing scenes clears A. |
| 镜头资料 / 像场与曲线 | Inspect travel, optical specifications, coverage, charts and sources. |
| 保存整幅 / 三张接片 | Export a full frame with a 1440 px long edge, or stitch negative, zero and positive shifts. The stitch preserves parallax and visible seams. |

## Lenses and limitations

| System | Lenses | Assumptions |
| --- | --- | --- |
| GFX100S / II with Fotodiox TLT ROKR | Mamiya-Sekor C 55/2.8 and 80/1.9 | ±10 mm shift and 10° one-way tilt are modelled separately. Close focus uses the 55 N specifications. The 645 film boundary is a reference. |
| CFV 100C on a single-axis technical camera | Apo-Sironar digital 45/4.5 and 55/4.5, HR Alpagon 50/4 and 70/5.6 | ±18 mm travel based on ALPA 12 STC. Changing direction represents rotating the assembly. Check board fit and clearance on the actual camera. |
| GFX with Laowa | 35/2.8 Zero-D T/S and 55/2.8 T/S Macro | ±8 mm shift on medium format. Design charts cover only part of the field. |
| GFX with Fujifilm | GF30/5.6 T/S and GF110/5.6 T/S Macro | ±15 mm shift. The simulator offers vertical or horizontal movement. |

The model uses a thin lens and finite-aperture sampling. The peaking criterion is 0.03 mm on the sensor. HR 50 and HR 70 can approximate published distortion and, at selected stops, relative illumination. Other settings use ideal falloff. MTF readouts are approximate samples of published plots and do not add aberrations to the image. Beyond the plotted field, sharpness and mechanical vignetting require separate evidence.

[Lens data and original sources](../src/shift-study/profiles.ts) · [Geometry](../src/shift-study/model.ts) · [Reproduce these frames](../verification/shift-samples.mjs) · [Desktop comparison](images/shift-comparison.webp) · [Mobile preview](images/shift-mobile.webp)
