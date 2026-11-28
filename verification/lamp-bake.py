"""Compare lighting controls using independent Cycles passes from artwork/lamp."""
import json
from pathlib import Path
import sys

import numpy as np


folder = Path(sys.argv[1])
surfaces = json.loads((folder / 'set.json').read_bytes())['surfaces']
names = ['closed', 'daylight', 'white-wall', 'daylight-direct', 'no-cutter-direct']
luma = np.array([0.2126, 0.7152, 0.0722])
passes = {name: np.load(folder / (name + '.npy')) @ luma for name in names}
count = sum(surface['count'] for surface in surfaces)
assert all(values.shape == (count,) and np.isfinite(values).all() for values in passes.values())
assert np.max(np.abs(passes['closed'])) < 1e-6, 'Closing the window left an indirect source'

results = {}
offset = 0
with (folder / 'geometry.bin').open('rb') as geometry:
    for surface in surfaces:
        size = surface['count']
        points = np.fromfile(geometry, '<f4', size * 3).reshape(-1, 3)
        normals = np.fromfile(geometry, '<f4', size * 3).reshape(-1, 3)
        triangles = np.fromfile(geometry, '<u4', surface['indices']).reshape(-1, 3)
        if surface['name'] in ('lamp.backcloth', 'lamp.porcelain'):
            a, b, c = points[triangles].transpose(1, 0, 2)
            area = np.linalg.norm(np.cross(b-a, c-a), axis=1) / 2
            weights = np.bincount(triangles.ravel(), np.repeat(area / 3, 3), minlength=size)
            regions = {surface['name']: weights}
            if surface['name'] == 'lamp.porcelain':
                # Blender +X faces the plaster on the opposite side of the window.
                regions['porcelain facing the covered wall'] = weights * (normals[:, 0] > 0.5)
            for region, w in regions.items():
                results[region] = {key: float(np.average(values[offset:offset+size], weights=w))
                                   for key, values in passes.items()}
        offset += size

cloth, porcelain = results['lamp.backcloth'], results['lamp.porcelain']
cutter_backdrop = cloth['daylight-direct'] / cloth['no-cutter-direct']
cutter_subject = porcelain['daylight-direct'] / porcelain['no-cutter-direct']
side = results['porcelain facing the covered wall']
flag_return = side['daylight'] / side['white-wall']
assert cutter_backdrop < 0.65, 'Rear window flag should cut background spill'
assert cutter_subject > 0.85, 'Rear window flag spilled onto the subject'
assert flag_return < 0.8, 'Black cloth should reduce bounce from the plaster'
print('Daylight retained with rear flag, backdrop / porcelain: %.3f / %.3f' % (cutter_backdrop, cutter_subject))
print('Wall-facing porcelain, diffuse return retained with black cloth: %.3f' % flag_return)
print('Closed-window indirect maximum:', np.max(passes['closed']))
print('PASS Cycles control exposures')
