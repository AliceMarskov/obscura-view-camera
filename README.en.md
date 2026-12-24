# Obscura · View Camera and Shift Lab

Learn how a view camera focuses, then try the same scene with a digital back or a shift lens. Both simulators run in a browser.

[中文](README.md) · [Changelog](CHANGELOG.md) · [All releases](https://github.com/AliceMarskov/obscura-view-camera/releases)

**Start with Original.** Both web apps use the original textures. Select 暗箱 in the upper left to switch cameras in the same scene. The other app opens at its own starting position.

| Application | Open in browser | Original · default | Compact · optional |
| --- | --- | --- | --- |
| [**View Camera 1.2.0**](https://github.com/AliceMarskov/obscura-view-camera/releases/tag/large-format-v1.2.0) · stable | [Shoot in 4×5](https://alicemarskov.github.io/obscura-view-camera/) | [ZIP](https://github.com/AliceMarskov/obscura-view-camera/releases/download/large-format-v1.2.0/Obscura-4x5-v1.2.0.zip) · [HTML](https://github.com/AliceMarskov/obscura-view-camera/releases/download/large-format-v1.2.0/Obscura-4x5-v1.2.0.html) | [ZIP](https://github.com/AliceMarskov/obscura-view-camera/releases/download/large-format-v1.2.0/Obscura-4x5-v1.2.0-Compact.zip) · [HTML](https://github.com/AliceMarskov/obscura-view-camera/releases/download/large-format-v1.2.0/Obscura-4x5-v1.2.0-Compact.html) |
| [**Shift Lab 0.3.0**](https://github.com/AliceMarskov/obscura-view-camera/releases/tag/shift-study-v0.3.0) · public beta | [CFV 100C / GFX](https://alicemarskov.github.io/obscura-view-camera/shift-study.html) | [ZIP](https://github.com/AliceMarskov/obscura-view-camera/releases/download/shift-study-v0.3.0/Obscura-Shift-Lab-v0.3.0.zip) · [HTML](https://github.com/AliceMarskov/obscura-view-camera/releases/download/shift-study-v0.3.0/Obscura-Shift-Lab-v0.3.0.html) | [ZIP](https://github.com/AliceMarskov/obscura-view-camera/releases/download/shift-study-v0.3.0/Obscura-Shift-Lab-v0.3.0-Compact.zip) · [HTML](https://github.com/AliceMarskov/obscura-view-camera/releases/download/shift-study-v0.3.0/Obscura-Shift-Lab-v0.3.0-Compact.html) |
| **Both applications** | Shared scenery | [ZIP · about 50 MB](https://github.com/AliceMarskov/obscura-view-camera/releases/download/large-format-v1.2.0/Obscura-4x5-v1.2.0-Shift-Lab-v0.3.0.zip) | [ZIP · about 40 MB](https://github.com/AliceMarskov/obscura-view-camera/releases/download/large-format-v1.2.0/Obscura-4x5-v1.2.0-Shift-Lab-v0.3.0-Compact.zip) |

- **Offline use.** Open a single HTML directly or extract its ZIP. A combined ZIP contains two launchers and a shared `scenery` folder. Keep them together and extract each profile to a separate folder.
- **When to choose Compact.** Files marked `-Compact` save bandwidth and require AVIF decoding. Selected colour and glass reflection maps use lossy compression. Camera movements, geometry, optics and texture dimensions are identical. For close inspection, choose Original. [Asset and build guide](docs/asset-delivery.md)
- Use a WebGL 2 browser. The controls are in Chinese. Select the book icon and choose English. [View Camera manual](docs/images/board-help-en.webp) · [Shift Lab manual](docs/images/shift-help-en.webp)
- **Mobile support is in preview.** Portrait and touch behavior have been checked in desktop emulation only.

## View Camera · 4×5

The camera opens in free shooting mode. Choose the graduation cap (实拍课) or follow a link below.

| Location | Movement | What to look for |
| --- | --- | --- |
| [Weighbridge](https://alicemarskov.github.io/obscura-view-camera/?lesson=focus) | 210 mm · front tilt | Focus the weight and ticket together, then stop down to check the desk edge |
| [Lamp repair shop](https://alicemarskov.github.io/obscura-view-camera/?lesson=swing) | 210 mm · front swing | Turn the plane of focus across the brass knurl, ceramic rim and wire end |
| [Cape Cod](https://alicemarskov.github.io/obscura-view-camera/?lesson=rise) | 150 mm · perspective | Match headroom above the tower and compare the door jambs with pitch and rise |

[Three exercises and stitching](docs/field-exercises.en.md) · [Five steps to two-point focus](docs/focus-lesson.en.md) · [Field guide](docs/optics.en.md)

![The weight and ticket in focus on a 210 mm lens. The green line in the side view passes through A and B.](docs/images/lesson-desktop.webp)

Compare the bellows settings for two details, adjust front tilt to bring the readings together, then stop down to include the desk edge. Choose 退出演示 to restore your previous camera, or use 自己试 to select your own points and 带回取景台 to keep the result.

### Three locations

![Upright simulator frames of the Cape Cod boathouse, a lamp socket and the weighbridge window](public/manual-scenes.webp)

- [Cape Cod Life-Saving Station](https://alicemarskov.github.io/obscura-view-camera/?scene=coast-station) — Keep the back vertical and raise the front to include the lookout. Then pitch the whole camera up and compare the door jambs.
- [Lamp Repair Shop](https://alicemarskov.github.io/obscura-view-camera/?scene=lamp-workshop) — Select 210 mm and focus wide open on the brass knurl. Move the 4× loupe to the porcelain rim, then stop down to f/32 to examine the linen.
- [Freight Yard Weighbridge](https://alicemarskov.github.io/obscura-view-camera/?scene=weighbridge) — At the 210 mm station, pin the scale markings in loupe A. Pan the other loupe to the ticket. Try bellows extension and front tilt in turn.

[Nine frames at the original stations](docs/images/nine-frames.webp) · [Desktop](docs/images/desktop.webp) · [Portrait phone](docs/images/mobile.webp) · [Calibration bench](https://alicemarskov.github.io/obscura-view-camera/calibration.html)

## Shift Lab · Medium format

![Two 55 mm views from the same low station. The left crops the finial. The right includes the finial and threshold.](docs/images/shift-coast.webp)

**How much rise does this shot need?** On the left, the [GFX with an adapted Mamiya 55 mm](https://alicemarskov.github.io/obscura-view-camera/shift-study.html#scene=coast-station&station=%E4%BD%8E%E6%9C%BA%E4%BD%8D%E7%9C%8B%E5%A1%94%E5%B0%96&lens=m55&shift=10&aperture=8) reaches the adapter’s 10 mm limit. On the right, a [CFV 100C on a technical camera](https://alicemarskov.github.io/obscura-view-camera/shift-study.html#scene=coast-station&station=%E4%BD%8E%E6%9C%BA%E4%BD%8D%E7%9C%8B%E5%A1%94%E5%B0%96&lens=s55&shift=12.6&aperture=8) uses 12.6 mm of upward framing with a fixed 55 mm lens. Both cameras are level at f/8. Open the first setup, choose 留作 A (save A), select 技术相机 (technical camera), then click 取中间值 (midpoint) to compare the two.

Try ten lenses and nine positions. Open 对照读数 to compare support and entrance-pupil positions, travel and coverage. Repeat the first composition with a different lens. Choose 三张接片 to compare moving the lens with moving the back. All photographs shown here are simulator outputs. Published lens curves are provided for reference only within their sampled ranges. These images cannot establish the corner sharpness of a physical lens.

[Three comparisons and lens notes](docs/shift-lab.en.md) · [Desktop comparison](docs/images/shift-comparison.webp) · [Portrait phone](docs/images/shift-mobile.webp)

## Lens studies and acknowledgements

[GF30 T/S corner performance at 10 and 15 mm of shift](https://alicemarskov.github.io/obscura-view-camera/research/gf30/#en) · [Methods, data and reproduction](research/gf30/README.en.md)

Thanks to [anvcor](https://github.com/anvcor) for publishing [Lens Bench](https://github.com/anvcor/lens-bench) and [LensShot](https://github.com/anvcor/lens-shot). This study used Lens Bench to trace a Fujifilm patent example. LensShot informed our approach to distinguishing lens and system performance under magnification. The report separates manufacturer data, predictions and independent photographs. Neither application bundles code or lens libraries from these projects.

## Run from source

Use Node.js 24 and npm. ZIP packaging also requires Python 3.9 or newer.

```sh
npm ci
npm test
npm run dev
```

Open [View Camera](http://127.0.0.1:5173/) or [Shift Lab](http://127.0.0.1:5173/shift-study.html). Run `npm run build` for the static site. All builds write to `dist/`.

| Command | Output |
| --- | --- |
| `npm run package:offline` | View Camera HTML and ZIP with the bilingual manual and calibration bench |
| `npm run package:study` | Shift Lab HTML and ZIP with the bilingual guide, lens notes and charts |
| `npm run package:pair` | Two standalone HTML files plus a combined ZIP with shared scenery |
| `npm run package:compact` | Build individual HTML files and ZIPs and the combined Compact ZIP in `dist/compact/` |
| `npm run package:release` | Build and verify all offline files for both apps and both profiles |
| `npm run audit:site` | Check the exact files for static hosting, excluding old packages and inactive scenes |
| `npm run test:lesson` | Enter the lesson from the camera and the English manual. Verify all five steps and restoration of the previous view. |
| `npm run test:editions` | Edge tests for desktop and emulated mobile after building both HTML files |
| `npm run preview` | Serve the built site on loopback port 18735, including the desktop sand cache |
| `npm run test:overview` | Check failed sunlight and wood textures, retry, peaking and framing |
| `npm run test:compose` | Rotate the back and check the GPU response at 10 Mbps and 80 ms latency |
| `npm run test:storage` | Test sharing, clearing and recovery of the sand cache |

On the web, Cape Cod opens with an interactive 3D view while eight texture layers load. When the “构图预览” label disappears, precise focus, loupes, peaking and output are available. Standalone files load full detail directly. Keep the shared `scenery` directory next to both launchers when extracting the paired download.

The desktop site caches up to 14 MB of computed sand data after the first complete exposure. Open the top-left application menu and choose “清除” to clear it. Both applications share the entry. Mobile and offline versions skip this cache. An outdated, unreadable or 30-day-old entry triggers fresh calculation. See [loading and return visits](docs/loading.md).

The applications share a geometry engine and scene assets. Each has its own entry point, build, version and release tag series, `large-format-v*` and `shift-study-v*`. The legacy tags `v0.2.0` and `v1.0.0` refer to View Camera.

[MIT license for original code](LICENSE) · [Asset credits and third-party licenses](ASSETS.md) · [Lens specifications and sources](src/shift-study/profiles.ts)
