"""Check the solar ray direction, leaf-area attenuation and cutout coverage."""
import math
import unittest
import numpy as np
from marram_canopy import MarramCanopy


class CanopyTest(unittest.TestCase):
    def chart(self, alpha):
        layout = {'origin':[0, 0, 0], 'cell':[100, 100, 100], 'count':[30, 12, 18], 'columns':4}
        return MarramCanopy(layout, [2**-.5, 0, 2**-.5], np.array([[alpha]]))

    def leaf_layer(self, chart, cutout=False):
        # One unit of horizontal projected leaf area covers each 10 cm cell.
        x, z = np.meshgrid(np.arange(8, 19)*.1, np.arange(4, 15)*.1)
        points = np.column_stack((x.ravel(), -z.ravel(), np.full(x.size, .55)))
        cells = np.arange(x.size).reshape(x.shape)[:-1, :-1].ravel()
        tris = np.concatenate((np.stack((cells, cells+1, cells+11), axis=1),
                               np.stack((cells+11, cells+1, cells+12), axis=1)))
        uv = np.full((len(points), 2), .5) if cutout else None
        chart.add(points, tris, uv)

    def test_ray_and_repeated_leaf_area(self):
        chart = self.chart(1)
        self.leaf_layer(chart)
        measure = lambda: chart.visibility(chart.area[0], chart.directions[0])
        light = measure()
        # Five cells below and down-sun of the leaves, optical depth is one.
        self.assertAlmostEqual(light[0, 9, 6], math.exp(-1), places=5)
        self.assertEqual(light[0, 9, 17], 1)
        self.assertEqual(light[7, 9, 12], 1)
        self.leaf_layer(chart)
        self.assertAlmostEqual(measure()[0, 9, 6], math.exp(-2), places=5)

    def test_clear_parts_of_cards_are_open_sky(self):
        chart = self.chart(0)
        self.leaf_layer(chart, cutout=True)
        self.assertFalse(chart.area.any())
        chart = self.chart(1)
        self.leaf_layer(chart, cutout=True)
        self.assertGreater(chart.area[0].sum(), 0)


if __name__ == '__main__':
    unittest.main()
