# Obscura View Camera · 4×5 field guide

[Open the workbench](https://alicemarskov.github.io/obscura-view-camera/) · [4×5 downloads](https://github.com/AliceMarskov/obscura-view-camera/releases/tag/large-format-v1.2.0) · [Shift Lab](shift-lab.en.md) · [中文与完整推导](optics.zh-CN.md)

![Three tripod stations per scene. Each row shows 90, 150 and 210 mm from left to right. Top to bottom: Cape Cod, lamp shop and weighbridge.](images/nine-frames.webp)

Read each row from left to right at 90, 150 and 210 mm. All nine frames were exposed in the simulator. They show the view upright for comparison. The upright control switches between the pictured orientation and the optically inverted view.

Choose [Original or Compact](../README.en.md) for offline use. Original preserves the approved textures. Compact uses lossy compression for selected maps and requires AVIF support. The resolution and optics stay the same.

### Optional field exercises

Normal launches go straight to the camera. Select the graduation cap 实拍课 for [tilt, swing or perspective](field-exercises.en.md). The English manual also includes a **Start lesson** button. You can also share a [direct link to the weighbridge lesson](https://alicemarskov.github.io/obscura-view-camera/?lesson=focus).

![The live ground glass alongside the side construction](images/lesson-desktop.webp)

The [five-step illustrated guide](focus-lesson.en.md) explains how to match two rail readings, distinguish S from H and check the desk edge after stopping down. Select 退出演示 to restore your previous camera or 带回取景台 in the final step to continue with the new settings.

### Three exercises

1. **Cape Cod Life-Saving Station.** The 150 mm station has a level back and 15 mm of front rise. Enable the grid, zero the rise and pitch the camera up to include the tower. Compare the door jambs. Level the back again and restore front rise to reframe the tower. At the 210 mm station, pan from the shingles in the eaves to the glass in the side window.
2. **Lamp Repair Shop.** Recall the 210 mm composition, open the aperture for focusing and inspect the brass knurl at 4×. Focus on the chipped lip of the porcelain socket instead. Switch to f/32 at the working aperture and compare the weave and loose fibres at its foot. The brass and porcelain both reflect the same side window.
3. **Freight Yard Weighbridge.** The 90 mm station shows the room and yard. At the 210 mm beam-and-ticket station, magnify the scale graduations and pin point A. Move the main loupe to the ticket. Try the bellows first, then front tilt, while watching the two depths.

### At the camera

| On-screen control | Use |
| --- | --- |
| 前组 / 后组 | Select the front or rear standard. Tilt and swing rotate a standard. Rise/fall and lateral shift translate it. |
| 皮腔 / 整机 | Change bellows extension, working aperture or the orientation of the whole camera. |
| 粗调 / 精调 | Drag the dial horizontally. Hold Shift for temporary fine control, click the scale for a large move, or select the number for exact input. |
| 正像 / 网格 / 峰值 | Toggle upright viewing, the 10 mm screen grid or focus peaking. Smooth surfaces can be in focus with no highlighted edges. |
| 全开对焦 / 钉住 A | Open the lens temporarily. At 2× or 4×, pin one spot and drag the other loupe across the sheet. |
| 清晰度参照 | Compare the detail at the working aperture with a central-ray image of the same crop. |
| 机位 / 光路侧视 / 景深 | Orbit the camera or look along its side. Toggle rays and depth of field to see the geometry change with the controls. |
| 横幅 / 竖幅 | Rotate the film holder through 90°. The effective film area is 120 × 96 mm in landscape. |
| 印样 / 接片 | Save a full upright print, or take two overlapping exposures using rear shift only. |

At 90, 150 and 210 mm the nominal image-circle diameters are 216, 180 and 295 mm. The top lens selector preserves the tripod position. The station menu recalls the framing, lens and focusing setup. On a portrait phone, switch between ground glass and camera view. Mobile operation has been checked in browser emulation and is offered as a preview.

### How the optics are calculated

Distances are in millimetres. For parallel standards the thin-lens equation is 1/f = 1/u + 1/v. With a 150 mm lens and 174 mm bellows extension, an object 1,087.5 mm in front of the lens is in focus. At extension f the focused object is at infinity.

Let L be the lens centre, B the film centre, n and m the rearward normals to the lens and film planes, X = P − L the vector to a subject point, and d = m·(B − L). The subject focus plane obeys **(f m − d n)·X = f d**. With nonparallel standards, the extended lens plane, film plane and subject focus plane share the Scheimpflug line. The hinge-line distance is J = f / |sin θ| for the angle θ between the normals.

The viewer integrates samples across the pupil. Depth of field uses a 0.10 mm circle of confusion on film. In the parallel case relative illumination across a flat sheet follows cos⁴θ. A nominal image circle bounds lens coverage. The model omits aberrations, diffraction and measured film response. Fixed scenery uses a mix of precomputed lighting and view-dependent shading. The photometric values are illustrative.

### Reproduce the checks

Run `npm test` for the numerical and scene-data checks. Run `npm run package:offline` to verify the HTML, ZIP, assets and license notices. With Edge installed, the following command captures the three stations per scene from the offline file.

```sh
node --experimental-strip-types verification/scene-proof.mjs capture "dist/暗箱-大画幅取景台.html" .preview/proof
```
