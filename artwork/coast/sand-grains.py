"""Tileable mineral grains in a 96 mm square. RG = slopes, B = relative
diffuse reflectance, A = the order in which individual grains cover wood."""
from pathlib import Path

import numpy as np
from PIL import Image


def make_grains():
    size, cells, span_mm = 512, 142, 96.0
    rng = np.random.default_rng(140731)
    spacing = size / cells
    sites = rng.uniform(.05, .95, (cells, cells, 2))
    stretch = rng.uniform(.82, 1.29, (cells, cells))
    height = rng.uniform(.08, .23, (cells, cells))
    mineral = rng.normal(.52, .105, (cells, cells))
    kind = rng.random((cells, cells))
    mineral[kind < .085] -= .24
    mineral[kind > .935] += .20
    order = rng.uniform(.055, .91, (cells, cells))
    y, x = (np.indices((size, size)) + .5) / spacing
    ix, iy = x.astype(int), y.astype(int)
    first = np.full((size, size), np.inf)
    second = first.copy()
    owner = np.zeros((size, size), dtype=np.int32)
    for j in range(-2, 3):
        for i in range(-2, 3):
            cx, cy = ix+i, iy+j
            col, row = cx % cells, cy % cells
            dx = x - (cx + sites[row, col, 0])
            dy = y - (cy + sites[row, col, 1])
            metric = stretch[row, col]
            distance = np.hypot(dx*metric, dy/metric)
            near = distance < first
            second = np.where(near, first, np.minimum(distance, second))
            owner[near] = (row*cells+col)[near]
            first = np.minimum(first, distance)
    edge = np.clip((second-first)*2.9, 0, 1)
    relief = height.flat[owner] * (.38+.62*edge) * np.maximum(.16, 1-.55*first)
    gradient = lambda axis: (np.roll(relief,-1,axis)-np.roll(relief,1,axis))/(2*span_mm/size)
    dx, dy = gradient(1), gradient(0)
    length = np.sqrt(1+dx*dx+dy*dy)
    colour = mineral.flat[owner] + .08*(edge-.5) + rng.normal(0,.018,(size,size))
    colour += .5 - colour.mean()
    # Image rows increase down; the Three texture's world Z increases up.
    channels = [0.5-.5*dx/length, .5+.5*dy/length, colour, order.flat[owner]+.06*(1-edge)]
    return np.uint8(np.clip(np.stack(channels, axis=-1),0,1)*255+.5)


if __name__ == '__main__':
    output = Path(__file__).resolve().parents[2] / 'public/scenery/coast-grains.webp'
    Image.fromarray(make_grains()).save(output, lossless=True, method=6, exact=True)
