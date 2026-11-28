"""Pack the broad reflection of each upper pane at half its angular resolution."""
from io import BytesIO
import numpy as np
from PIL import Image


def compact_upper(full, columns, rows, tile):
    # Input and output use image row order. Work bottom-up, as the GLES
    # panorama does, and average in linear light within each probe separately.
    height, width = rows*tile, columns*2*tile
    if full.shape != (2*height, width, 3) or tile%2 or rows%2:
        raise ValueError('Unexpected upper-window atlas layout')
    sharp, broad = np.split(full[::-1], 2)
    srgb = np.arange(256, dtype='float64')/255
    linear = np.where(srgb<=.04045, srgb/12.92, ((srgb+.055)/1.055)**2.4)
    samples = linear[broad].reshape(rows,tile//2,2,columns,tile,2,3).mean(axis=(2,5))
    small = np.rint(255*np.where(samples<=.0031308, samples*12.92, 1.055*samples**(1/2.4)-.055)).astype('uint8')
    # Two consecutive rows of smaller panoramas fit across the full atlas.
    probes = small.transpose(0,2,1,3,4).reshape(rows//2,2*columns,tile//2,tile,3)
    plate = probes.transpose(0,2,1,3,4).reshape(height//4,width,3)
    return np.vstack((sharp,plate))[::-1]


def save_window(file, pixels):
    stream = BytesIO()
    Image.fromarray(pixels).save(stream, 'WEBP', lossless=True, method=6, quality=100)
    data = stream.getvalue()
    with Image.open(BytesIO(data)) as check:
        if not np.array_equal(np.asarray(check.convert('RGB')), pixels):
            raise ValueError('Window atlas codec altered a radiance sample')
    file.write_bytes(data)
