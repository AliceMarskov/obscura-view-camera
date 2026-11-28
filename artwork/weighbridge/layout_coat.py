"""Drape the master's work jacket on one shoulder of the chair back (metres)."""
import math

from mathutils import Vector


def _body(u, v):
    # The yoke turns around the top rail. Only a short turn of cloth and the
    # open collar are inside the chair; the long skirt falls down its back.
    shoulder = math.exp(-((u + .47) / .42) ** 2)
    crown = .839 + .030 * shoulder + .005 * u
    ripple = math.sin(7.2 * u + 2.6 * v + 2.9 * v * u)
    pleat = math.exp(-((u - .14 - .50 * v) / .19) ** 2)
    x = -.006 + (.205 + .010 * math.sin(math.pi * v)) * u
    if v < .53:
        down = 1 - v / .53
        x += down * (.026 * u - .022)
        y = -.187 - .052 * down - .012 * ripple * (.30 + down) - .026 * pleat
        z = crown - down * (.504 + .038 * u + .021 * math.sin(4 * u - .4))
    elif v < .63:
        a = math.pi * (v - .53) / .10
        left = -.187 - .0036 * ripple - .026 * pleat
        right = -.126 + .005 * math.sin(3 * u)
        y = left + (right - left) * (1 - math.cos(a)) / 2
        z = crown + (.013 + .008 * shoulder) * math.sin(a)
    else:
        down = (v - .63) / .37
        # The inside yoke buckles close to the wood, with one corner tucked
        # short and the opposite side making a tapered, longer lap.
        length = .085 + .082 * math.exp(-((u + .60) / .43) ** 2) + .010 * u
        y = -.126 + .005 * math.sin(3*u) + down * (.005 + .018 * ripple + .009 * down)
        z = crown - down * length
        x -= .021 * down
    return Vector((x, y, z))


def _vertices(obj, points):
    assert len(obj.data.vertices) == len(points), obj.name
    for vertex, point in zip(obj.data.vertices, points):
        vertex.co = point
    obj.data.update()


def _paths(curve, paths):
    assert len(curve.data.splines) == len(paths), curve.name
    for spline, path in zip(curve.data.splines, paths):
        assert len(spline.points) == len(path), curve.name
        for point, p in zip(spline.points, path):
            point.co = (*p, 1)


def _sewn_pocket(pocket, stitching):
    # A single flat pentagon cuts through a bent chest and appears as two
    # exposed triangles. Sew the patch to the cloth over its whole area.
    left, middle, right = -.66, -.38, -.18
    cols, rows = 12, 8
    def uv(i, j):
        t, s = i / cols, j / rows
        u = left + (right-left)*t
        bottom = .279 + (.013*(middle-u)/(middle-left) if u < middle else .017*(u-middle)/(right-middle))
        return u, bottom + s*(.388-bottom)
    def at(i,j):
        u,v = uv(i,j)
        return _body(u,v) + Vector((0,-.0028-.0016*(j/rows)**5,0))
    def index(i,j):
        return j*(cols+1)+i
    coords = [at(i,j) for j in range(rows+1) for i in range(cols+1)]
    quads = [(index(i,j),index(i+1,j),index(i+1,j+1),index(i,j+1)) for j in range(rows) for i in range(cols)]
    mesh = pocket.data
    mesh.clear_geometry()
    mesh.from_pydata(coords,[],quads)
    mesh.update()
    layer = mesh.uv_layers.active or mesh.uv_layers.new(name='Twill repeat in metres')
    for face in mesh.polygons:
        face.use_smooth = True
    for loop in mesh.loops:
        u,v = uv(loop.vertex_index%(cols+1),loop.vertex_index//(cols+1))
        layer.data[loop.index].uv = (u*1.02,v*4.62)
    edge = ([at(0,j) for j in range(rows,-1,-1)] + [at(i,0) for i in range(1,cols+1)] +
            [at(cols,j) for j in range(1,rows+1)] + [at(i,rows) for i in range(cols-1,-1,-1)])
    spline = stitching.data.splines[0]
    spline.points.add(len(edge)-len(spline.points))
    _paths(stitching, [edge])


def _sleeve(outer, cuff, stations):
    # Each ring is a flattened cross-section of an empty sleeve. The seam
    # rotates at the elbow and the two faces almost meet at the cuff.
    points = []
    rings = 18
    for j, (x, y, z, rx, ry, twist) in enumerate(stations):
        for i in range(rings):
            a = math.tau * i / rings
            r = 1 + .085 * math.sin(3 * a + .8 * j) + .04 * math.cos(5 * a - .9 * j)
            dx, dy = rx * math.cos(a) * r, ry * math.sin(a) * r
            points.append((x + dx * math.cos(twist) - dy * math.sin(twist),
                           y + dx * math.sin(twist) + dy * math.cos(twist),
                           z + .010 * math.cos(a - .6 * j)))
    _vertices(outer, points)
    _paths(cuff, [points[-rings:] + [points[-rings]]])


def adjust_coat(chair_objects):
    def parts(name):
        return sorted((obj for obj in chair_objects if obj.name.startswith(name)), key=lambda obj: obj.name)

    body, = parts('Indigo drill jacket')
    nu, nv = 36, 50
    _vertices(body, [_body(-1 + 2*i/nu, j/nv) for j in range(nv+1) for i in range(nu+1)])
    hems = [[_body(-.987 + 1.974*i/70, v) for i in range(71)] for v in (.014,.027,.984)]
    seams = [[_body(u, j/80) for j in range(81)] for u in (-.94,.96,-.60)]
    _paths(parts('Hem and yoke stitching')[0], hems + seams)

    # Fold the pointed collar over the buttoned placket, one side turned
    # further open. Preserve each source piece's weave and stitchwork.
    for i, (lapel, seam) in enumerate(zip(parts('Folded collar point'), parts('Collar top-stitch'))):
        sign = -1 if i == 0 else 1
        inner = -.09
        coords = [(inner + sign*w, v) for w,v in ((.04,.59),(.25,.575),(.45,.51),(.38,.432 if i == 0 else .452),(.09,.499))]
        points = [_body(u,v) + Vector((0, -off, dz)) for (u,v),off,dz in zip(coords,(.002,.004,.009,.009,.012),(.009,.009,.004,.0,.002))]
        _vertices(lapel, points)
        _paths(seam, [[points[2], points[3], points[4]]])

    _sewn_pocket(parts('Jacket patch pocket')[0], parts('Patch pocket edge')[0])
    for button,v in zip(parts('Dark horn jacket button'),(.235,.355,.465)):
        current = [vtx.co.copy() for vtx in button.data.vertices]
        center = sum(current, Vector()) / len(current)
        new = _body(.088,v) + Vector((0,-.00525,0))
        _vertices(button, [p-center+new for p in current])

    far, = parts('Hanging sleeve')
    far_cuff, = parts('Turned cuff')
    # Use the original sleeve topology and UVs for both sleeves. Preserve the
    # same chair-local frame so the group can still move as one rigid object.
    def duplicate_part(obj, name):
        duplicate = obj.copy()
        duplicate.data = obj.data.copy()
        duplicate.name = name
        obj.users_collection[0].objects.link(duplicate)
        chair_objects.append(duplicate)
        return duplicate

    near = duplicate_part(far, 'Study.coat.near.sleeve')
    near_cuff = duplicate_part(far_cuff, 'Study.coat.near.cuff')
    _sleeve(far, far_cuff, [(.144,-.187,.835,.056,.037,.4),(.180,-.222,.764,.052,.036,.46),
                            (.173,-.265,.654,.049,.030,.58),(.141,-.272,.523,.043,.027,.7),
                            (.134,-.275,.419,.035,.017,.86)])
    _sleeve(near, near_cuff, [(-.135,-.179,.852,.071,.048,-.45),(-.204,-.157,.812,.060,.043,-.7),
                              (-.242,-.121,.687,.052,.037,-.91),(-.255,-.122,.535,.043,.030,-.98),
                              (-.242,-.155,.402,.036,.015,-1.05)])
