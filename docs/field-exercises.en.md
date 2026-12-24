# Field exercises and shift stitching

[中文](field-exercises.zh-CN.md) · [View Camera](optics.en.md) · [Shift Lab](shift-lab.en.md)

For View Camera 1.2.0 and Shift Lab 0.3.0. The camera opens in free shooting mode. Select the graduation cap **实拍课**, then choose a subject. To switch exercises, select the current title in the upper left. **退出演示** restores the setup you had before entering the first exercise. **带回取景台** in the final step keeps your result.

[Open tilt](https://alicemarskov.github.io/obscura-view-camera/?lesson=focus) · [Open swing](https://alicemarskov.github.io/obscura-view-camera/?lesson=swing) · [Open perspective](https://alicemarskov.github.io/obscura-view-camera/?lesson=rise) · [Choose a download](asset-delivery.md)

## Weighbridge · Sliding weight and ticket

At 210 mm and f/5.6, focus on the weight and the ticket in turn. Compare the bellows readings, tilt the lens a little, and check the difference again. If the gap has narrowed, keep turning in the same direction. Follow the [five-step guide](focus-lesson.en.md) before trying swing.

The lens and film planes meet along a line. In a section viewed along the tilt axis that line looks like a point, S. To draw the plane of focus, connect S to an object point already in focus. With the lens fixed in this exercise, adjusting extension moves S while the plane of focus rotates about the hinge line H.

## Lamp repair shop · Knurled brass and chipped ceramic

![Two details in focus. The inset on the left of the diagram shows a closer section through the two sockets.](images/lesson-swing.webp)

The sockets appear almost level. The knurl is about 36 mm closer than the ceramic rim, measured parallel to the camera rail. Keep the back fixed and use front swing to turn the plane of focus across the bench.

1. In 只调皮腔, select 同时看 A、B to inspect both details. Record the bellows reading for the brass knurl A and then the rim B.
2. In 找交点, look down the swing axis. Camera right is at the top of the diagram. Decide which detail is in focus and connect it to S. The close-up section has a 20 mm scale bar.
3. In 两点合焦, bring H to the dashed line through A and B, then focus with the bellows. To see an example, choose 示范摆动, then 对焦 A.
4. In 看景深, magnify the wire end C. Even at f/64 its blur diameter is about 0.108 mm on the sheet, just outside the 0.10 mm criterion.
5. In 自己试, leave A on the brass and move B to the wire. Try reducing the swing angle. Selecting the original C gives approximately +5.89°. Check the rim again.

| Front swing | Bellows at A | Bellows at B | Gap |
| --- | ---: | ---: | ---: |
| 0° | 327.16 mm | 317.00 mm | 10.16 mm |
| +8° | 325.98 mm | 321.85 mm | 4.13 mm |
| +13.44° | 330.89 mm | 330.90 mm | 0.01 mm |

The last readings differ by one dial increment. Both blur diameters are below the 0.005 mm wide-open tolerance. The numbers refer to these two points and the original setup. The geometric model omits diffraction.

## Cape Cod · Tower and boathouse doors

![Pitching up narrows the projected door frame at the top. The diagram uses equal scales on both axes.](images/lesson-rise.webp)

Keep the tripod at the 150 mm station. First pitch up. Then level the back and raise the lens. In 比透视, alternate between the two views and watch the right jamb against the dashed vertical. Headroom above the tower stays nearly the same.

| Movement | Headroom on film | Width at lintel | Width at sill |
| --- | ---: | ---: | ---: |
| Pitch the camera up 5.1° | 5.27 mm | 39.06 mm | 39.54 mm |
| Level camera, 15 mm front rise | 5.33 mm | 39.28 mm | 39.28 mm |

The widths are horizontal distances on the film between the same two posts. Pitching makes the upper span about 1.20% narrower. With the camera level, verticals remain parallel even though the lintel slopes across the frame. Pitch rotates around the tripod head. Raising the front also moves the lens centre slightly.

In 看像圈 lower the lens from 25 to 19 mm. Inspect the top corners in the upright view. The nominal 180 mm image circle refers to infinity. The diagram scales its diameter to the current 151.19 mm extension. In 自己试 aim for 4–8 mm of headroom, both ends of the sill in frame, parallel verticals and coverage at all four corners.

## Stitching · Which end should move?

![The two sheets show the ceramic socket displaced after moving the lens. Drag the loupe along the seam.](images/lesson-stitch.webp)

- In View Camera, 接片 still lets you record two sheets manually. With front and rear tilt and swing at zero, choose 比较两种接法 for an automatic comparison. Each shot shifts up to 15 mm either side of the current composition, reduced to 8 mm at close focus and limited by remaining travel.
- In Shift Lab, set lens tilt to zero, select a nonzero vertical or horizontal shift and press 三张接片. Pick either seam and drag the loupe along it.
- Inspect individual frames or use 叠看 to superimpose them. Switching between 固定镜头 (fixed lens) and 固定机身 (fixed body) takes fresh photographs. The loupe stays in place. Check a nearby edge, then a distant one. Guides are excluded from the saved PNG.

Alignment assumes infinity. Let b be the distance between adjacent entrance pupils, e the extension and Z the depth sampled in the first frame along the camera axis. For parallel standards the residual shift on film is b × e / Z. With a fixed lens b is zero. The display also converts this to pixels at the output resolution. The estimate excludes distortion, occlusion and pixel rounding. Relative parallax between two depths is the difference between their respective offsets.

The body-fixed alternative is illustrative for the technical camera. Holding a GFX lens still may require a support or reverse compensation. Confirm mechanical clearance on the intended rig. See [equipment and assumptions](shift-lab.en.md).

## Reproduction

Run `npm run build`, then `npm run preview`. Append `?lesson=focus`, `?lesson=swing` or `?lesson=rise` to the local URL. Offline editions also include the lesson picker. Browser checks are available through `npm run test:field`, `npm run test:stitch` and `npm run test:comparison`.
