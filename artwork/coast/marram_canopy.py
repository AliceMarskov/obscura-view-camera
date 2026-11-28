"""Solar visibility and cosine-weighted sky access inside the real marram crowns."""
import math
import numpy as np


class MarramCanopy:
    def __init__(self, layout, blender_sun, alpha):
        # Work in the viewer's X (east), Y (up), Z axes and in metres.
        self.origin = np.asarray(layout['origin']) / 1000
        self.cell = np.asarray(layout['cell']) / 1000
        self.count = np.asarray(layout['count'])
        self.columns = layout['columns']
        self.alpha = alpha
        sx, sy, sz = blender_sun
        self.directions = [(sx, sz, -sy)]
        # Cosine-weighted hemisphere quadrature. Each ring covers half the
        # incident flux of a uniform sky on a horizontal receiver.
        for ring, radius in enumerate((.5, math.sqrt(.75))):
            for j in range(4):
                phi = (j + .5 * ring) * math.pi / 2
                self.directions.append((radius*math.cos(phi), math.sqrt(1-radius**2), radius*math.sin(phi)))
        nx, ny, nz = self.count
        self.area = np.zeros((len(self.directions), ny, nz, nx), np.float32)

    def add(self, positions, triangles, uv=None):
        p = positions[:, [0, 2, 1]].copy()
        p[:, 2] *= -1
        tri = p[triangles]
        inside = (tri.max(axis=1) >= self.origin).all(axis=1)
        inside &= (tri.min(axis=1) < self.origin+self.cell*self.count).all(axis=1)
        if not inside.any():
            return
        tri = tri[inside]
        if uv is not None:
            uv = uv[triangles[inside]]
        normal_area = .5*np.cross(tri[:, 1]-tri[:, 0], tri[:, 2]-tri[:, 0])
        # Sample each blade segment at three points. Larger cutouts need
        # sub-triangle coverage from their opacity image or they become walls.
        samples = [(2/3, 1/6), (1/6, 2/3), (1/6, 1/6)]
        if uv is not None:
            samples = []
            for i in range(5):
                for j in range(5):
                    a, b = (i+.31)/5, (j+.63)/5
                    samples.append((1-a, 1-b) if a+b>1 else (a, b))
        flat_cells, face_ids = [], []
        for a, b in samples:
            w = 1-a-b
            ijk = np.floor((a*tri[:, 0]+b*tri[:, 1]+w*tri[:, 2]-self.origin)/self.cell).astype(np.int32)
            keep = ((ijk>=0) & (ijk<self.count)).all(axis=1)
            if uv is not None:
                h, width = self.alpha.shape
                coord = np.clip(a*uv[:, 0]+b*uv[:, 1]+w*uv[:, 2], 0, 1)
                keep &= self.alpha[np.minimum((coord[:, 1]*h).astype(int), h-1),
                                   np.minimum((coord[:, 0]*width).astype(int), width-1)] > .47
            x, y, z = ijk[keep].T
            flat_cells.append((y*self.count[2]+z)*self.count[0]+x)
            face_ids.append(np.flatnonzero(keep))
        cells, indices = np.unique(np.concatenate(flat_cells), return_inverse=True)
        faces = np.concatenate(face_ids)
        volume = np.prod(self.cell)*len(samples)
        for field, direction in zip(self.area, self.directions):
            projection = np.abs(normal_area @ np.asarray(direction, np.float32))
            field.ravel()[cells] += np.bincount(indices, weights=projection[faces]/volume)

    def visibility(self, field, direction):
        # Optical depth from each voxel centre out to clear sky. Bilinear
        # advection carries the integral between adjacent height slices.
        nx, ny, nz = self.count
        dx, dy, dz = direction
        shift_x = dx/dy*self.cell[1]/self.cell[0]
        shift_z = dz/dy*self.cell[1]/self.cell[2]
        pad = math.ceil(max(abs(shift_x), abs(shift_z)))+1
        sx, sz = np.meshgrid(np.arange(nx)+shift_x+pad, np.arange(nz)+shift_z+pad)
        ix, iz = np.floor(sx).astype(int), np.floor(sz).astype(int)
        fx, fz = sx-ix, sz-iz
        half_path = .5*self.cell[1]/dy
        tau = np.zeros_like(field)
        tau[-1] = half_path*field[-1]
        for level in range(ny-2, -1, -1):
            above = np.pad(tau[level+1]+half_path*field[level+1], pad)
            ray = ((1-fz)*((1-fx)*above[iz, ix]+fx*above[iz, ix+1]) +
                   fz*((1-fx)*above[iz+1, ix]+fx*above[iz+1, ix+1]))
            tau[level] = half_path*field[level]+ray
        return np.exp(-tau)

    def save(self, folder):
        sun = self.visibility(self.area[0], self.directions[0])
        sky = np.zeros_like(sun)
        for field, direction in zip(self.area[1:], self.directions[1:]):
            sky += self.visibility(field, direction)/(len(self.directions)-1)
        nx, ny, nz = self.count
        image = np.full((math.ceil(ny/self.columns)*nz, self.columns*nx, 3), 255, np.uint8)
        for level in range(ny):
            row, col = divmod(level, self.columns)
            tile = image[row*nz:(row+1)*nz, col*nx:(col+1)*nx]
            tile[:, :, 0] = np.rint(255*sun[level])
            tile[:, :, 1] = np.rint(255*sky[level])
        np.save(folder/'marram-light.npy', image)
