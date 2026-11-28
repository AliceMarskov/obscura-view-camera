"""Build the relative daylight radiance map for the viewer and the Cycles world."""
from pathlib import Path

import bpy
import numpy as np


def atlantic_sky(folder, survey):
    source = bpy.data.images.load(str(Path(__file__).resolve().parents[2] / 'public/scenery/paris-daylight.hdr'))
    width, rows = source.size
    pixels = np.empty(width * rows * 4, dtype=np.float32)
    source.pixels.foreach_get(pixels)
    bpy.data.images.remove(source)
    rgb = pixels.reshape(rows, width, 4)[:, :, :3]
    luma = rgb @ np.array([.2126, .7152, .0722], dtype=np.float32)
    row_mean = np.maximum(.015, luma.mean(axis=1))

    # The source is a cropped upper hemisphere. Re-register its softly
    # capped sun at the modelled solar elevation and azimuth. Only relative
    # cloud relief is retained; the solar disk has a separate finite light.
    sx, minus_sz, sy = survey['sun']
    sz = -minus_sz
    az = np.arctan2(sz, -sx) - 2*np.pi*2455.5/4096
    stretch = np.tan(np.deg2rad(38.5)) / np.tan(np.arcsin(sy))
    settings = survey['daylight']
    width_out, height_out = 2048, 1024
    phi = ((np.arange(width_out)+.5)/width_out-.5)*2*np.pi
    x, z = np.cos(phi), np.sin(phi)
    source_x = ((np.arctan2(z,-x)-az)/(2*np.pi) % 1)*width-.5
    ix = np.floor(source_x).astype(int)
    fx = source_x-ix
    azimuth_cosine = (x*sx+z*sz)/np.hypot(sx,sz)
    # Broad, low-angle aerosol light is visible well away from the solar
    # disk. Describe it on the sky dome, independent of the taking camera.
    warm_sector = (.5+.5*np.tanh((azimuth_cosine+.10)/.37))[:,None]
    offshore = np.array(settings['horizon'])
    landward = np.array(settings['sunwardHorizon'])
    marine = np.array(settings['marineHorizon'])
    zenith = np.array(settings['zenith'])
    field = np.ones((height_out,width_out,4), dtype=np.float32)
    for row in range(height_out):
        elevation = ((row+.5)/height_out-.5)*np.pi
        altitude = max(0., elevation)
        source_y = np.clip(np.arctan(stretch*np.tan(altitude))*2/np.pi*rows-.5, 0, rows-1)
        iy = int(source_y)
        def variation(j):
            return ((1-fx)*luma[j,ix%width]+fx*luma[j,(ix+1)%width])/row_mean[j]
        cloud = (1-source_y+iy)*variation(iy)+(source_y-iy)*variation(min(rows-1,iy+1))
        cloud = np.clip(cloud,.53,1.72)-1
        h = np.sin(altitude)
        # The clear sky turns blue as the sightline rises out of the haze.
        # The broad warm veil fades vertically and vanishes at the zenith.
        sky = zenith + (offshore-zenith)*np.exp(-h*np.array([11.4,5.3,2.35]))
        warm_depth = np.exp(-2.75*h-7.0*h*h)*np.cos(altitude)**2
        sky = sky + warm_sector*(landward-offshore)*warm_depth
        # The high vault subtends much of a horizontal receiver's sky. Its
        # radiance is lower than that of the bright low air, even where its
        # blue is more saturated. Keep that falloff above the sea-level band.
        vault = np.clip((h-.21)/.66,0,1)
        vault *= vault*(3-2*vault)
        sky *= 1-vault*np.array([.16,.39,.48])
        # A diffuse, low-chroma component aloft keeps an open-sky receiver
        # from taking on the full blue of the offshore sightline. Preserve
        # luminance while mixing, including across the upper window panes.
        diffuse = np.clip((h-.19)/.48,0,1)
        diffuse = .60*diffuse*diffuse*(3-2*diffuse)
        sky += diffuse*((sky @ np.array([.2126,.7152,.0722]))[:,None]-sky)
        sky *= 1 + (.29+.11*np.exp(-8*h))*cloud[:,None]
        # Clear upper air grades into a cooler marine layer on the offshore
        # horizon. Forward-scattered afternoon light is warmer on the other
        # side of the sky. The broad aureole does not contain a second sun.
        bank = np.exp(-(altitude/.034)**2)*(1-.64*warm_sector)
        low_air = marine + warm_sector*(landward-marine)
        sky = (1-bank)*sky + bank*low_air
        sun_cosine = np.cos(altitude)*(x*sx+z*sz) + h*sy
        aureole = np.exp(-3.6*(1-sun_cosine))
        sky += aureole[:,None]*np.array([.93,.41,.14])
        # Downward rays outside the finite terrain see the sea/land below
        # the horizon. Avoid extending a luminous sky through the ground.
        if elevation<0: sky *= .035+.965*np.exp(35*elevation)
        field[row,:,:3] = sky
    image = bpy.data.images.new('Atlantic daylight',width_out,height_out,alpha=False,float_buffer=True)
    image.colorspace_settings.name='Non-Color'
    image.pixels.foreach_set(field.ravel())
    image.file_format='HDR'
    image.filepath_raw=str(folder/'coast-sky.hdr')
    image.save()
    # Read back the RGBE file so the baked sky and the browser use the same
    # quantization as well as the same direction and spectrum.
    bpy.data.images.remove(image)
    return bpy.data.images.load(str(folder/'coast-sky.hdr'))
