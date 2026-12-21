# Fujifilm GF30 T/S · Shifted corners

[Interactive study](https://alicemarskov.github.io/obscura-view-camera/research/gf30/#en) · [中文](README.md) · [All corners, CSV](corners.csv) · [Results](results.json) · [Shift Lab](../../docs/shift-lab.en.md)

**Decision**　Use the patent model to study trends. The evidence does not establish a production lens calibration. This study runs separately from both simulators and leaves their rendering unchanged.

## Evidence

| Source | What it establishes | Limits |
| --- | --- | --- |
| [Fujifilm specifications and charts](https://www.fujifilm-x.com/global/products/lenses/gf30mmf56-ts/specifications/), [image circle and movements](https://www.fujifilm.com/us/en/news/digital-cameras/fujifilm-unveils-tilt-shift-lenses-for-GFX-System) | 16 elements in 11 groups, 30 mm, f/5.6, 84.7°, up to 0.21×, approximately 85 mm coverage, ±15 mm shift | The MTF plots reach about 27 mm of image height. The page does not specify the aperture, spectrum or diffraction treatment of the plots. It provides no corner data by shift amount. |
| [Fujifilm patent WO 2024/195273 A1, Example 4, tables 10–12](https://patentimages.storage.googleapis.com/b5/77/9a/c1fe9ac24a283b/WO2024195273A1.pdf#page=53) | Same element and group counts plus a parallel plate. 30.9009 mm, f/5.76 and 109.2° full design field at infinity | The larger design field includes coverage for movements. It is distinct from the centred sensor angle. Production prescription unconfirmed. |
| [Lens Bench model](https://github.com/anvcor/lens-bench/blob/e680eb120bc1a343a45c5dd838adaca3091b756b/data/lenses/fujifilm-gf-30mm-f5-6-ts.json) | 30.8985 mm at the d line, 82.76° on the centred diagonal at the e line, near conjugate distance about 300 mm, absolute magnification 0.2081× | The diagonal angle is 1.94° narrower than specified. Near settings are part of the model, not independent measurements. |
| Jim Kasson’s GFX 100 II [white wall](https://blog.kasson.com/the-last-word/fujifilm-gf-30-5-6-tilt-shift-lens-on-gfx-100-ii-illumination-falloff/), [straight lines](https://blog.kasson.com/gfx-100-ii/fujifilm-30mm-f-5-6-t-s-lens-distortion/) and [Siemens star](https://blog.kasson.com/gfx-100-ii/fujifilm-gf-30-5-6-tilt-shift-lens-on-gfx-100-ii-siemens-star/) | More falloff at maximum shift, some improvement on stopping down, slight barrel distortion and a side-of-frame detail test | The wall was shot at infinity focus. The other tests used different finite distances. Processed photographs support qualitative comparisons only. |

## Model predictions

43.8 × 32.9 mm landscape sensor, no tilt, infinity, f/5.76. Angles refer to the upright image. The lens is rotationally symmetric. No sensor MTF, sample decentring, adapter obstruction or software corrections. S and M denote sagittal and meridional optical MTF at 40 lp/mm including diffraction. Positive radial distortion is pincushion, negative is barrel.

| Movement | Farthest pair | Radius (mm) | MTF40 S / M | Distortion | Loss vs axis | Loss vs frame centre |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| None | All four | 27.39 | 0.68 / 0.64 | +0.60% | 0.81 EV | 0.81 EV |
| Rise 10 mm | Upper | 34.34 | 0.55 / 0.56 | −0.10% | 1.32 EV | 1.23 EV |
| Rise 15 mm | Upper | 38.32 | 0.53 / 0.44 | −0.62% | 1.80 EV | 1.58 EV |
| Right 10 mm | Right | 35.89 | 0.54 / 0.51 | −0.30% | 1.50 EV | 1.41 EV |
| Right 15 mm | Right | 40.40 | 0.51 / 0.38 | −0.88% | 2.07 EV | 1.84 EV |

From 10 to 15 mm, meridional MTF40 at the outer corners drops 11.5 percentage points for rise and 13.2 points for right shift. At 15 mm right, the left corners retain about 0.64 / 0.71 and the right corners are 1.74 stops darker than the left pair. These are within-model comparisons.

In [corners.csv](corners.csv), TL, TR, BL and BR identify the four corners in an upright view. Image height is `hypot(x + dx, y + dy)` for x = ±21.9 and y = ±16.45 mm. Reversing shift swaps the corresponding pair. Portrait orientation swaps the long and short dimensions.

## Methods and checks

- **Trace.** Spectrum in nm and relative weights are 656.3 (3), 587.6 (22), 546.1 (30), 486.1 (12) and 435.8 (3). Solve the semi-field angle for real chief-ray height, with a common image plane. The recorded vignetting coefficients define an equivalent elliptical stop pupil. The primary calculation uses polychromatic wavefront autocorrelation. The geometric comparison evaluates the Fourier transform of ray intercepts in that same pupil.
- **Manufacturer readings.** At each frequency, sample the solid blue S and dashed red M curves at 12 heights from 0 to 27 mm. Allow roughly a percentage point for raster resolution, gaps and overlap. At 10, 20 and 40 lp/mm, mean absolute errors are **4.5, 7.3 and 10.8 percentage points** with diffraction, or **0.7, 1.6 and 4.4** geometrically. Neither model was fitted to the chart. No manufacturer values were extrapolated.
- **Conventions.** The manufacturer's on-axis chart reading at 40 lp/mm is about 0.95. For a uniform, aberration-free circular pupil under incoherent light at 546.1 nm and f/5.6, the diffraction-limited reference is 0.845. The better geometric match does not establish the manufacturer's method. [Diffraction and contrast](https://www.edmundoptics.com/knowledge-center/application-notes/imaging/mtf-curves-and-lens-performance/)
- **Distortion.** Percentage departure from paraxial chief-ray height. The main table uses 546.1 nm. [Patent Fig. 12](https://patentimages.storage.googleapis.com/b5/77/9a/c1fe9ac24a283b/WO2024195273A1.pdf#page=126) was checked separately at 587.56 nm, infinity, using the labelled semi-field angle as a linear axis. At 11 angles from 15° to 54.6°, mean absolute error is about 0.03 percentage points, maximum 0.07, close to scan-reading precision. Distortion changes sign across the image. A corner near zero does not imply a straight building edge.
- **Illumination.** Integrate projected exit-pupil solid angle at 546.1 nm. Loss is `−log₂(E/Eref)`. The actual housing is unknown. In an alternative test, treating the patent's effective diameters (ED) as physical apertures changes outer loss at 15 mm right from 2.07 to 1.89 EV. That is not an uncertainty bound. The f/8 and f/11 rows in the ED series are conditional sensitivity tests only. [Shift Lab 0.2.1's ideal illumination](../../src/ground-glass.ts) gives 2.98 EV at this corner. The 0.92 EV difference is not a measured correction.
- **Reproduction.** The [CODE V table supplied by Lens Bench](https://github.com/anvcor/lens-bench/blob/e680eb120bc1a343a45c5dd838adaca3091b756b/data/focus/fujifilm-gf-30mm-f5-6-ts.json) at infinity yields a 0.59 percentage point mean absolute difference for 30 lp/mm across 22 samples, out to 27.39 mm. Increasing the pupil grid from 128 to 192 changed MTF by at most 0.081 points over 13 heights, four frequencies and two orientations. These are checks of numerical consistency.
- **Prescription.** We checked the 30 surface radii, fixed spacings and aspheric locations. The model uses 6.9300 and 1.7222 mm after surfaces 12 and 23 at infinity, versus 6.9392 and 1.7130 mm in patent table 11. Restoring only these gaps moves the largest of 104 absolute MTF differences to 6.93 points. Setting f/5.6 with the same normalized vignetting changes MTF by up to 3.14 points.

## Proposed physical test

Use a fixed lens collar, a level GFX body and zero tilt. Record RAW at 0 and ±10 and ±15 mm along both axes. Keep focus fixed first, then refocus each corner to distinguish field curvature from local contrast. Measure linear flat fields, calibrated grids and slanted edges in two orientations. Account for sensor integration and raw processing in comparisons with system MTF. Disable lens corrections and sharpening where possible and document any mandatory processing.

## Acknowledgements

Thank you to [anvcor](https://github.com/anvcor) for [Lens Bench](https://github.com/anvcor/lens-bench) and [LensShot](https://github.com/anvcor/lens-shot). We ran the [Lens Bench optics engine](https://github.com/anvcor/lens-bench/blob/e680eb120bc1a343a45c5dd838adaca3091b756b/js/optics.js) with its glass catalogue and GF30 files. LensShot informed the distinction between lens and system performance in close inspection. It did not compute these numbers. Neither project is bundled with the simulators. See [Lens Bench licensing](https://github.com/anvcor/lens-bench#许可) for GPL-3.0 and separate glass credits, and [LensShot's MIT license](https://github.com/anvcor/lens-shot/blob/main/LICENSE). This directory contains the harness, chart readings and derived results only.

## Reproducing the results

Use Node.js 24. Run in a writable copy of this directory. No npm dependencies. To check the bundled results and build the bilingual HTML, run:

```sh
node check.cjs
node render.cjs
```

To repeat the ray trace, obtain these four files separately from [Lens Bench revision e680eb12](https://github.com/anvcor/lens-bench/tree/e680eb120bc1a343a45c5dd838adaca3091b756b). Place the unmodified bytes in a separate folder. Preserve LF endings. The harness checks SHA-256 before loading the engine.

| Original | Local name |
| --- | --- |
| [js/optics.js](https://github.com/anvcor/lens-bench/blob/e680eb120bc1a343a45c5dd838adaca3091b756b/js/optics.js) | optics.cjs |
| [js/glassdb.js](https://github.com/anvcor/lens-bench/blob/e680eb120bc1a343a45c5dd838adaca3091b756b/js/glassdb.js) | glassdb.js |
| [GF30 prescription](https://github.com/anvcor/lens-bench/blob/e680eb120bc1a343a45c5dd838adaca3091b756b/data/lenses/fujifilm-gf-30mm-f5-6-ts.json) | gf30.json |
| [GF30 CODE V reference](https://github.com/anvcor/lens-bench/blob/e680eb120bc1a343a45c5dd838adaca3091b756b/data/focus/fujifilm-gf-30mm-f5-6-ts.json) | focus.json |

```sh
node measure.cjs /path/to/four-files
node check.cjs
node render.cjs
```

Optional chart audit with Python 3, Pillow, NumPy and Poppler. Use the original 458 × 322 [10](https://fujifilm-x.b-cdn.net/wp-content/uploads/2025/11/image-95.png?height=322&width=458), [20](https://fujifilm-x.b-cdn.net/wp-content/uploads/2025/11/image-96.png?height=322&width=458) and [40 lp/mm](https://fujifilm-x.b-cdn.net/wp-content/uploads/2025/11/image-97.png?height=322&width=458) charts as mtf95.png, mtf96.png and mtf97.png, and the [patent PDF](https://patentimages.storage.googleapis.com/b5/77/9a/c1fe9ac24a283b/WO2024195273A1.pdf) as patent.pdf. Put the four images, including plate12.png generated below, in the indicated input folder. These pixel coordinates are specific to those editions. Regenerate the chart readings before repeating the trace.

```sh
pdftoppm -scale-to 4800 -f 126 -l 126 -singlefile -gray -png patent.pdf plate12
python read-plots.py /path/to/chart-inputs
```

In [results.json](results.json), `ref` contains chart readings, `main` holds predictions, `variants` contains numerical sensitivity runs, and `edRI` and `edMTF` use the alternative aperture assumption. MTF values are fractions. Error metrics ending in PP use percentage points. Camera axes and radii are in millimetres.
