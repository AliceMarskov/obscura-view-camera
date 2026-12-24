# Bring two details into focus

[Open View Camera](https://alicemarskov.github.io/obscura-view-camera/) · [Start the lesson](https://alicemarskov.github.io/obscura-view-camera/?lesson=focus) · [中文](focus-lesson.zh-CN.md) · [Field guide](optics.en.md)

The camera opens in free shooting mode. Select **实拍课 → 前组俯仰**, or open 手册, choose English and select **Start lesson**. This exercise uses a 210 mm lens at the weighbridge. The tripod and the back stay fixed. The front tilts about the lens centre. Each step loads its own starting settings. [Continue to swing and perspective](field-exercises.en.md)

![The weight and ticket in focus, with the side view to the right](images/lesson-desktop.webp)

On a phone, use 毛玻璃 (ground glass), 作图 (construction) and 机位 (3D camera) at the top. On a desktop, keep the ground glass beside either of the other views.

## 1　只调皮腔 · Bellows only

Select 同时看 A、B. The inset shows the edge of the sliding weight at A, the main loupe the ticket at B. Work wide open. Focus on A, then shorten the bellows to read the ticket. You can also choose 对焦 A or 对焦 B to see the required travel.

![The ticket in the main loupe, with the sliding weight at upper right](images/lesson-loupes.webp)

**Can the bellows alone put both details on the plane of focus?**

The two points are approximately 56 cm apart along the camera's rail direction. With parallel standards the plane of focus stays parallel to them. Racking the bellows moves the plane back and forth.

## 2　找交点 · Find S

1. Choose 作图. The camera is on the right. This view looks along the tilt axis with the back drawn vertically. Laterally separated objects can be projected onto this section.
2. Extend the lens plane in gold and the film plane in blue. Their intersection is a line in space. Seen end-on, that line appears as point S.
3. With A in focus, try 连接 S 和 B. The dashed prediction misses the green line. Now choose 连接 S 和 A.
4. Keep the tilt fixed and focus on B. Locate S again.

S alone cannot determine the direction of the focus plane. Use S and a point already in focus to draw its trace in this section.

## 3　两点合焦 · Set tilt, then focus

![Gold and blue planes meet at S. H is the hinge seen end-on. The green trace passes through A and B. 镜心 denotes the lens centre.](../public/manual-plane.webp)

The dashed white line through A and B represents the desired focus plane in section. Only front tilt is available, so the plane is parallel to the tilt axis.

- Locate the dashed blue line through the lens centre, parallel to the film. The dashed gold line is the front focal plane, one focal length in front of and parallel to the lens plane. Their intersection appears as H.
- Adjust 前组俯仰 (front tilt) until H lies on the extension of AB. 示范俯仰 demonstrates this setting. The distance to the hinge is `J = f / |sin α|`, with α the angle between the standards. Here J is about 0.94 m for a 210 mm lens.
- Hold tilt fixed and adjust 皮腔长度 (bellows extension). The focus plane rotates around H while S moves. Focus on A and check B again.

### On a physical camera

Lock the back and frame the shot. Open the lens. Choose one near and one far detail at different heights. Focus each and note the rail readings. Change front tilt slightly and repeat. Continue if the gap narrows, reverse if it widens. Make smaller changes as the readings converge. Refocus and recheck both points. A different pivot, a moving front or backlash may shift the framing.

| Front tilt | Extension for A | Extension for B | Difference |
| --- | ---: | ---: | ---: |
| 0° | 236.78 mm | 230.00 mm | 6.78 mm |
| +8° | 236.52 mm | 233.91 mm | 2.61 mm |
| +12° | 238.35 mm | 237.85 mm | 0.50 mm |
| +12.93° | 238.96 mm | 238.96 mm | 0.00 mm |

These readings apply only to the original station and targets. Matching the two required extensions does not set the bellows for you. For details at similar heights but different lateral positions, try swing in free shooting mode. If the required movement exceeds the limits, reconsider the camera position or choose different points.

## 4　看景深 · Stop down and inspect the desk edge

![A is the weight, B the ticket and C the desk edge at f/32](../public/manual-focus.webp)

This step recalls a setup with both A and B in focus. C sits off the plane. At f/5.6, f/22 and f/32 its film-side blur diameter is approximately 0.431, 0.110 and 0.075 mm. The green line stays fixed. At f/32 C falls within the pale green band of acceptable sharpness.

合焦 indicates a wide-open blur diameter of at most 0.005 mm. 景深内 marks other points up to 0.10 mm at the current stop. 失焦 marks points outside that tolerance. These are teaching thresholds. Print size, viewing distance and lens behaviour matter in practice. Diffraction is omitted, so f/32 here is not a general recommendation.

## 5　自己试 · Pick your own points

Choose 重选 A or 重选 B, then tap a solid object on the glass. Try to reduce the spread without using the demonstration. Inspect both details at 4×. **带回取景台** carries your settings into free shooting. **退出演示** restores the camera you were using before entering the lesson.

[Portrait phone example](images/lesson-mobile.webp) · [Full workbench](images/desktop.webp)

The worked values come from the simulator. For background see [Harold M. Merklinger, Principles of View Camera Focus](https://www.cs.cmu.edu/~ILIM/courses/vision-sensors/readings/VuCamTxt.pdf) and the [Linhof M 679 adjustments manual](https://linhof.com/wp-content/uploads/2015/03/Adjustments_M679cs_e.pdf).

Build with `npm run build:offline`, then run `npm run test:lesson` in a checkout with Edge available.
