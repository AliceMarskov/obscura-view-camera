# Obscura · A 4×5 view camera

Compose on a ground glass, rack the bellows and move the front and rear standards. Switch to a side view to see where the subject plane passes through the set. Version 1.0.0 is the desktop release. The mobile edition is a preview.

[Open the workbench](https://alicemarskov.github.io/obscura-view-camera/) · [Download the offline ZIP](https://github.com/AliceMarskov/obscura-view-camera/releases/download/v1.0.0/Obscura-4x5-v1.0.0.zip) · [Field guide and optics](docs/optics.en.md) · [中文](README.md)

![Simulator exposures of Cape Cod at 150 mm, the lamp repair shop at 210 mm and the weighbridge at 90 mm](public/manual-scenes.webp)

| Location | A photograph to try |
| --- | --- |
| [Cape Cod Life-Saving Station](https://alicemarskov.github.io/obscura-view-camera/?scene=coast-station) | Keep the 150 mm back vertical and raise the front to include the lookout above the red doors. Recall the 210 mm position to study the cedar shingles under the eaves. |
| [Lamp Repair Shop](https://alicemarskov.github.io/obscura-view-camera/?scene=lamp-workshop) | At 210 mm, focus wide open on the worn brass knurl. Move the loupe to the porcelain lip and the linen under the socket, then stop down to f/32. |
| [Freight Yard Weighbridge](https://alicemarskov.github.io/obscura-view-camera/?scene=weighbridge) | Frame the room and yard at 90 mm. Recall the 210 mm beam-and-ticket station, pin the graduations in loupe A and move the other loupe to the handwriting. |

### Getting started

- **Desktop.** Open the online edition in a WebGL 2 browser. For offline use, unzip the download and open the enclosed HTML in a browser. It includes all three sets, the bilingual manual, the calibration bench and all runtime assets. A standalone .html is also available. [Release files and checksums](https://github.com/AliceMarskov/obscura-view-camera/releases/tag/v1.0.0)
- **Mobile preview.** Start with the online edition. In portrait, switch between the ground glass (毛玻璃) and camera view (机位) above the picture. Drag the dial below it. Portrait touch operation was checked in desktop browser emulation. Performance and compatibility on physical phones have yet to be verified.
- **Focus and print.** Open 手册 and select English for the field manual. 正像 turns the inverted image upright. 全开对焦 opens the lens for focusing. Pan at 2× or 4× and adjust the bellows, then toggle back to your working aperture. 印样 exports the entire image and settings as a PNG.
- **Composition.** Changing lenses at the top keeps the tripod in place. A station preset (拍摄机位) recalls a tripod and camera settings. The lamp shop’s framing presets (套用取景) recompose from one tripod.

[Desktop workbench](docs/images/desktop.webp) · [Mobile portrait preview](docs/images/mobile.webp) · [Nine station exposures](docs/images/nine-frames.webp)

### Model and development

The finite-aperture, ideal thin-lens model supports independent tilt, swing, lateral shift and rise/fall on both standards, bellows focus, a rotating back and two-frame rear-shift stitching. The acceptable circle of confusion is 0.10 mm on film. Lens aberrations and diffraction are omitted. [Optics and controls](docs/optics.en.md)

Use Node.js 24 and npm. Offline packaging also requires Python 3.

```sh
npm ci
npm test
npm run dev
```

The development server listens at http://127.0.0.1:5173/ . Run `npm run build` for static hosting or `npm run package:offline` to build and verify the self-contained HTML and ZIP. Both editions share the runtime asset manifest.

The original software is MIT licensed. The photographic sky source is CC0. Scene artwork, lighting assets and bundled dependencies are credited separately. [License](LICENSE) · [Asset credits](ASSETS.md) · [Changelog](CHANGELOG.md)
