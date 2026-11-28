"""The balance, the tally clerk's desk, and the coat on the chair, in metres."""
import math
from pathlib import Path
from random import Random

import bpy
from mathutils import Matrix, Vector


def finish(name, low, high, roughness, metal=0, scale=(30, 30, 30), bump=.00015):
    mat = bpy.data.materials.new('weigh.' + name)
    mat.diffuse_color = (*high, 1)
    mat.use_nodes = True
    nodes, links = mat.node_tree.nodes, mat.node_tree.links
    bsdf = nodes.get('Principled BSDF')
    bsdf.inputs['Roughness'].default_value = roughness
    bsdf.inputs['Metallic'].default_value = metal
    tex = nodes.new('ShaderNodeTexCoord')
    stretch = nodes.new('ShaderNodeVectorMath')
    stretch.operation = 'MULTIPLY'
    stretch.inputs[1].default_value = scale
    links.new(tex.outputs['Object'], stretch.inputs[0])
    cloud = nodes.new('ShaderNodeTexNoise')
    cloud.inputs['Scale'].default_value = 1
    cloud.inputs['Detail'].default_value = 4
    cloud.inputs['Distortion'].default_value = .35
    links.new(stretch.outputs[0], cloud.inputs['Vector'])
    ramp = nodes.new('ShaderNodeValToRGB')
    for stop, p, color in zip(ramp.color_ramp.elements, (.29, .72), (low, high)):
        stop.position = p
        stop.color = (*color, 1)
    links.new(cloud.outputs['Fac'], ramp.inputs[0])
    links.new(ramp.outputs[0], bsdf.inputs['Base Color'])
    if bump:
        grain = nodes.new('ShaderNodeTexNoise')
        grain.inputs['Scale'].default_value = 390
        grain.inputs['Detail'].default_value = 2
        links.new(tex.outputs['Object'], grain.inputs['Vector'])
        normal = nodes.new('ShaderNodeBump')
        normal.inputs['Strength'].default_value = .23
        normal.inputs['Distance'].default_value = bump
        links.new(grain.outputs['Fac'], normal.inputs['Height'])
        links.new(normal.outputs[0], bsdf.inputs['Normal'])
    return mat


def texture_stock(mat, source, direction, across, cloth=False):
    """Reuse the workshop's real-scale stock sheets without baking in illumination."""
    nodes,links=mat.node_tree.nodes,mat.node_tree.links
    shader=nodes.get('Principled BSDF')
    coord=nodes.new('ShaderNodeTexCoord')
    image=nodes.new('ShaderNodeTexImage')
    path=Path(__file__).resolve().parents[2]/'public'/'scenery'/source
    image.image=bpy.data.images.load(str(path),check_existing=True)
    image.image.pack()
    if cloth:
        links.new(coord.outputs['UV'],image.inputs['Vector'])
    else:
        uv=nodes.new('ShaderNodeCombineXYZ')
        for axis,factors in (('X',direction),('Y',across)):
            component=nodes.new('ShaderNodeVectorMath')
            component.operation='DOT_PRODUCT';component.inputs[1].default_value=factors
            links.new(coord.outputs['Object'],component.inputs[0])
            links.new(component.outputs['Value'],uv.inputs[axis])
        links.new(uv.outputs[0],image.inputs['Vector'])
    lum=nodes.new('ShaderNodeRGBToBW')
    links.new(image.outputs['Color'],lum.inputs[0])
    tint=nodes.new('ShaderNodeValToRGB')
    elements=tint.color_ramp.elements
    if cloth:
        stops=[(.035,(.028,.051,.084)),(.17,(.076,.119,.191)),(.34,(.152,.212,.293))]
    else:
        stops=[(.021,(.035,.020,.011)),(.091,(.133,.071,.033)),(.23,(.291,.175,.084))]
    elements.new(stops[1][0])
    for element,(where,value) in zip(elements,stops):
        element.position=where;element.color=(*value,1)
    links.new(lum.outputs[0],tint.inputs['Fac'])
    links.new(tint.outputs['Color'],shader.inputs['Base Color'])
    normal=nodes.new('ShaderNodeBump')
    normal.inputs['Strength'].default_value=.28 if cloth else .19
    normal.inputs['Distance'].default_value=.00048 if cloth else .00024
    links.new(lum.outputs[0],normal.inputs['Height'])
    links.new(normal.outputs[0],shader.inputs['Normal'])
    if cloth:
        shader.inputs['Sheen Weight'].default_value=.25
        shader.inputs['Sheen Roughness'].default_value=.72


def machine_finish(brass):
    nodes,links=brass.node_tree.nodes,brass.node_tree.links
    shader=nodes.get('Principled BSDF')
    coord=nodes.new('ShaderNodeTexCoord')
    scale=nodes.new('ShaderNodeVectorMath')
    scale.operation='MULTIPLY';scale.inputs[1].default_value=(19,1700,2100)
    links.new(coord.outputs['Object'],scale.inputs[0])
    cut=nodes.new('ShaderNodeTexNoise')
    cut.inputs['Scale'].default_value=1
    cut.inputs['Detail'].default_value=2
    links.new(scale.outputs[0],cut.inputs['Vector'])
    rough=nodes.new('ShaderNodeMapRange')
    rough.inputs['To Min'].default_value=.30;rough.inputs['To Max'].default_value=.48
    links.new(cut.outputs['Fac'],rough.inputs[0]);links.new(rough.outputs[0],shader.inputs['Roughness'])
    shader.inputs['Anisotropic'].default_value=.40
    axis=nodes.new('ShaderNodeVectorTransform')
    axis.vector_type='VECTOR';axis.convert_from='OBJECT';axis.convert_to='WORLD'
    axis.inputs[0].default_value=(1,0,0)
    links.new(axis.outputs[0],shader.inputs['Tangent'])
    bump=nodes.new('ShaderNodeBump');bump.inputs['Strength'].default_value=.12
    bump.inputs['Distance'].default_value=.00007
    links.new(cut.outputs['Fac'],bump.inputs['Height']);links.new(bump.outputs[0],shader.inputs['Normal'])


class Frame:
    """A rigid drawing frame with a local horizontal x-axis."""
    def __init__(self, x, y, angle=0):
        self.matrix = Matrix.Translation((x, y, 0)) @ Matrix.Rotation(angle, 4, 'Z')

    def install(self, ob, mat):
        ob.data.materials.append(mat)
        ob.matrix_world = self.matrix @ ob.matrix_world
        return ob

    def mesh(self, name, points, faces, mat, edge=0):
        geo = bpy.data.meshes.new(name)
        geo.from_pydata(points, [], faces)
        geo.update()
        ob = bpy.data.objects.new(name, geo)
        bpy.context.collection.objects.link(ob)
        self.install(ob, mat)
        if edge:
            smooth = ob.modifiers.new('Softened tool edges', 'BEVEL')
            smooth.width = edge
            smooth.segments = 3
            smooth.harden_normals = True
            normal = ob.modifiers.new('Keep flats planar', 'WEIGHTED_NORMAL')
            normal.keep_sharp = True
        return ob

    def box(self, name, center, size, mat, edge=0):
        x, y, z = center
        a, b, c = (q*.5 for q in size)
        corners = [(x+i*a,y+j*b,z+k*c) for k in (-1,1) for j in (-1,1) for i in (-1,1)]
        panels = [(0,2,3,1),(4,5,7,6),(0,1,5,4),(1,3,7,5),(3,2,6,7),(2,0,4,6)]
        return self.mesh(name,corners,panels,mat,edge)

    def casting(self, name, outline, y, depth, mat, edge):
        # A casting drawn in elevation, extruded towards the window.
        n = len(outline)
        verts = [(x, y+d, z) for d in (-depth/2,depth/2) for x,z in outline]
        faces = [tuple(range(n)), tuple(reversed(range(n,2*n)))]
        faces.extend(((i+1)%n,i,n+i,n+(i+1)%n) for i in range(n))
        return self.mesh(name,verts,faces,mat,edge)

    def tube(self, name, start, end, radius, mat, sides=24, radius2=None):
        start, end = Vector(start),Vector(end)
        axis = end-start
        q = axis.to_track_quat('Z','Y')
        n = sides
        verts = []
        for centre, r in ((start, radius),(end, radius if radius2 is None else radius2)):
            for i in range(n):
                a = i*math.tau/n
                verts.append(centre + q @ Vector((math.cos(a)*r,math.sin(a)*r,0)))
        faces = [tuple(reversed(range(n))), tuple(range(n,2*n))]
        faces += [(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)]
        ob = self.mesh(name,verts,faces,mat)
        if n > 8:
            for poly in ob.data.polygons[2:]:
                poly.use_smooth = True
        return ob

    def lines(self, name, paths, mat, radius):
        curve = bpy.data.curves.new(name, 'CURVE')
        curve.dimensions = '3D'
        curve.resolution_u = 1
        curve.bevel_depth = radius
        curve.bevel_resolution = 1
        for path in paths:
            spline = curve.splines.new('POLY')
            spline.points.add(len(path)-1)
            for p, co in zip(spline.points,path):
                p.co = (*co,1)
        ob = bpy.data.objects.new(name,curve)
        bpy.context.collection.objects.link(ob)
        return self.install(ob,mat)

    def label(self, name, string, point, size, mat, *, front=False, incline=0, align='LEFT', shear=0):
        txt = bpy.data.curves.new(name,'FONT')
        txt.body = string
        txt.size = size
        txt.align_x = align
        txt.space_character = 1.04
        txt.shear = shear
        txt.resolution_u = 4
        ob = bpy.data.objects.new(name,txt)
        bpy.context.collection.objects.link(ob)
        ob.location = point
        if front:
            ob.rotation_euler[0] = math.pi/2 - incline
        ob.data.materials.append(mat)
        bpy.context.view_layer.update()
        ob.matrix_world = self.matrix @ ob.matrix_world
        return ob


def poise_enamel(iron, frame, x):
    """Smooth the stove enamel and reveal iron only where the hand wraps the slide."""
    mat = iron.copy()
    mat.name = 'weigh.hand-burnished poise enamel'
    nodes, links = mat.node_tree.nodes, mat.node_tree.links
    shader = nodes.get('Principled BSDF')
    anchor = bpy.data.objects.new('Poise finish coordinates', None)
    bpy.context.collection.objects.link(anchor)
    anchor.matrix_world = frame.matrix @ Matrix.Translation((x, 0, 1.118))
    coords = nodes.new('ShaderNodeTexCoord')
    coords.object = anchor
    noise = nodes.new('ShaderNodeTexNoise')
    noise.inputs['Scale'].default_value = 210
    noise.inputs['Detail'].default_value = 3
    links.new(coords.outputs['Object'], noise.inputs['Vector'])
    # Distances in metres. The raised front arris and the far end held by the thumb
    # are polished unequally; the hollow between them keeps its dark enamel.
    last = None
    for center, radii in [
        ((-.020, -.044, .077), (.057,.011,.006)),
        ((.044, -.046, .020), (.008,.011,.071)),
        ((-.046,-.045,-.018), (.007,.010,.040)),
    ]:
        offset = nodes.new('ShaderNodeVectorMath')
        offset.operation = 'SUBTRACT'
        offset.inputs[1].default_value = center
        links.new(coords.outputs['Object'], offset.inputs[0])
        stretch = nodes.new('ShaderNodeVectorMath')
        stretch.operation = 'DIVIDE'
        stretch.inputs[1].default_value = radii
        links.new(offset.outputs[0], stretch.inputs[0])
        distance = nodes.new('ShaderNodeVectorMath')
        distance.operation = 'LENGTH'
        links.new(stretch.outputs[0], distance.inputs[0])
        if last is None:
            last = distance.outputs['Value']
        else:
            nearest = nodes.new('ShaderNodeMath')
            nearest.operation = 'MINIMUM'
            links.new(last, nearest.inputs[0])
            links.new(distance.outputs['Value'], nearest.inputs[1])
            last = nearest.outputs[0]
    broken = nodes.new('ShaderNodeMath')
    broken.operation = 'MULTIPLY_ADD'
    links.new(noise.outputs['Fac'], broken.inputs[0])
    broken.inputs[1].default_value = .72
    links.new(last, broken.inputs[2])
    wear = nodes.new('ShaderNodeMapRange')
    wear.interpolation_type = 'SMOOTHERSTEP'
    wear.inputs['From Min'].default_value = .66
    wear.inputs['From Max'].default_value = 1.38
    wear.inputs['To Min'].default_value = 1
    wear.inputs['To Max'].default_value = 0
    links.new(broken.outputs[0], wear.inputs['Value'])
    tint = nodes.new('ShaderNodeMixRGB')
    links.new(shader.inputs['Base Color'].links[0].from_socket, tint.inputs[1])
    tint.inputs[2].default_value = (.12,.105,.084,1)
    links.new(wear.outputs[0], tint.inputs[0])
    links.new(tint.outputs[0], shader.inputs['Base Color'])
    for name, field, exposed in (('Roughness',.56,.29),('Metallic',.13,.78)):
        value = nodes.new('ShaderNodeMapRange')
        value.inputs['To Min'].default_value = field
        value.inputs['To Max'].default_value = exposed
        links.new(wear.outputs[0], value.inputs['Value'])
        links.new(value.outputs[0], shader.inputs[name])
    return mat


def graduated_face(f, p, length, face_y, bottom, top):
    """A raked strip with actual V cuts and a narrow bed of old black infill."""
    vertices, faces, slots = [], [], []
    shared = {}

    def face(points, slot=0):
        polygon = []
        for x,z,depth in points:
            key = (x,z,depth)
            if key not in shared:
                shared[key] = len(vertices)
                vertices.append((x,face_y(z)+depth,z))
            polygon.append(shared[key])
        faces.append(polygon)
        slots.append(slot)

    x0,x1 = .142,length-.15
    pitch = (x1-x0)/200
    lo,hi = bottom+.0008,top-.0008
    high = 1.163
    for i in range(201):
        x = x0+i*pitch
        land0 = x-pitch/2 if i else .036
        land1 = x+pitch/2 if i<200 else length-.036
        major = i%5 == 0
        cut = .026 if i%20==0 else .018 if i%10==0 else .012 if major else .0067
        low = high-cut
        half = .00069 if major else .00046
        depth = .00040 if major else .00027
        left,right = x-half,x+half
        # Flat lands continue into the unmarked metal with a common normal.
        face([(land0,lo,0),(land1,lo,0),(land1,low,0),(land0,low,0)])
        face([(land0,high,0),(land1,high,0),(land1,hi,0),(land0,hi,0)])
        face([(land0,low,0),(left,low,0),(left,high,0),(land0,high,0)])
        face([(right,low,0),(land1,low,0),(land1,high,0),(right,high,0)])
        inner_l,inner_r = x-half*.36,x+half*.36
        foot,head = low+.00036,high-.00036
        face([(left,low,0),(inner_l,foot,depth),(inner_l,head,depth),(left,high,0)],1)
        face([(inner_r,foot,depth),(right,low,0),(right,high,0),(inner_r,head,depth)],1)
        face([(inner_l,foot,depth),(inner_r,foot,depth),(inner_r,head,depth),(inner_l,head,depth)],2)
        face([(left,low,0),(right,low,0),(inner_r,foot,depth),(inner_l,foot,depth)],1)
        face([(inner_l,head,depth),(inner_r,head,depth),(right,high,0),(left,high,0)],1)
    # The guide runs along the bottom of the graduated face. Its bearing surface
    # is bright and finely scored; a film of tarnish survives just above the guide.
    brass = p['brass'].copy()
    brass.name = 'weigh.brushed and tarnished scale face'
    nodes, links = brass.node_tree.nodes, brass.node_tree.links
    shader = nodes.get('Principled BSDF')
    anchor = bpy.data.objects.new('Beam finish coordinates', None)
    bpy.context.collection.objects.link(anchor)
    anchor.matrix_world = f.matrix
    coords = nodes.new('ShaderNodeTexCoord')
    coords.object = anchor
    sep = nodes.new('ShaderNodeSeparateXYZ')
    links.new(coords.outputs['Object'], sep.inputs[0])
    axis = nodes.new('ShaderNodeVectorMath')
    axis.operation = 'MULTIPLY'
    axis.inputs[1].default_value = (14,30,94)
    links.new(coords.outputs['Object'], axis.inputs[0])
    patina = nodes.new('ShaderNodeTexNoise')
    patina.inputs['Scale'].default_value = 1
    patina.inputs['Detail'].default_value = 3
    links.new(axis.outputs[0], patina.inputs['Vector'])
    normalized = nodes.new('ShaderNodeMapRange')
    normalized.inputs['From Min'].default_value = .43
    normalized.inputs['From Max'].default_value = .69
    normalized.inputs['To Max'].default_value = .22
    links.new(patina.outputs['Fac'], normalized.inputs[0])
    height = nodes.new('ShaderNodeMapRange')
    height.inputs['From Min'].default_value = bottom+.006
    height.inputs['From Max'].default_value = bottom+.009
    links.new(sep.outputs['Z'], height.inputs[0])
    oxide = nodes.new('ShaderNodeMath')
    oxide.operation = 'MULTIPLY'
    links.new(normalized.outputs[0], oxide.inputs[0])
    links.new(height.outputs[0], oxide.inputs[1])
    tint = nodes.new('ShaderNodeMixRGB')
    links.new(shader.inputs['Base Color'].links[0].from_socket,tint.inputs[1])
    tint.inputs[2].default_value = (.143,.088,.033,1)
    links.new(oxide.outputs[0],tint.inputs[0])
    links.new(tint.outputs[0],shader.inputs['Base Color'])
    rough = nodes.new('ShaderNodeMath')
    rough.operation = 'MULTIPLY_ADD'
    links.new(oxide.outputs[0],rough.inputs[0])
    rough.inputs[1].default_value = .22
    links.new(shader.inputs['Roughness'].links[0].from_socket,rough.inputs[2])
    links.new(rough.outputs[0],shader.inputs['Roughness'])
    ob = f.mesh('Hand-cut graduation face', vertices, faces, brass)
    ob.data.materials.append(p['bronze'])
    ob.data.materials.append(p['cuts'])
    for polygon, index in zip(ob.data.polygons, slots):
        polygon.material_index = index


def locking_wheel(f, p, x):
    # A rolled diamond knurl. Four staggered tooth rings fit the 14 mm rim.
    # Tool flanks, crests and the relieved ends all have their own silhouettes.
    teeth = 36
    rings = []
    def ring(radius, z, phase=0):
        row = []
        for i in range(teeth):
            a = math.tau*(i+phase)/teeth
            row.append((x+radius*math.cos(a),radius*math.sin(a),z))
        return row
    rings.extend([ring(.0228,1.2147),ring(.0246,1.2153)])
    for j in range(7):
        rings.append(ring(.02445,1.2160+j*.00183,(j%2)*.5))
    rings.extend([ring(.0246,1.2279),ring(.0234,1.2289)])
    verts = [point for row in rings for point in row]
    faces = []
    slots = []
    def panel(poly, slot=0):
        faces.append(poly)
        slots.append(slot)
    for j in (0,1,len(rings)-3,len(rings)-2):
        for i in range(teeth):
            k=(i+1)%teeth
            panel((j*teeth+i,j*teeth+k,(j+1)*teeth+k,(j+1)*teeth+i))
    # A diamond is bounded by four crossing grooves; its top is gently truncated.
    for j in range(2,7):
        phase=((j-2)%2)*.5
        # Only every second quadrilateral in the interlaced rhombic grid is needed.
        for i in range(teeth):
            mid=(i+(1 if phase else 0))%teeth
            left=(mid-1)%teeth
            corners=(j*teeth+i,(j+1)*teeth+mid,(j+2)*teeth+i,(j+1)*teeth+left)
            a=math.tau*(i+phase)/teeth
            crest=[]
            for delta,dz in ((0,-.00029),(.085,0),(0,.00029),(-.085,0)):
                angle=a+delta*math.tau/teeth
                crest.append(len(verts))
                verts.append((x+.0261*math.cos(angle),.0261*math.sin(angle),
                              1.2160+(j-1)*.00183+dz))
            for k in range(4):
                h=(k+1)%4
                panel((corners[k],corners[h],crest[h],crest[k]))
            panel(crest,1)
    for j,lower in ((2,True),(8,False)):
        adj=j+1 if lower else j-1
        for i in range(teeth):
            k=(i+1)%teeth
            tri=(j*teeth+i,j*teeth+k,adj*teeth+i)
            panel(tri if lower else tuple(reversed(tri)))
    panel(tuple(reversed(range(teeth))))
    ob=f.mesh('Knurled lock head',verts,faces,p['bronze'])
    ob.data.materials.append(p['brass'])
    for polygon, index in zip(ob.data.polygons, slots):
        polygon.material_index=index
    # The cap was faced on the lathe, leaving a fine circular witness under the lip.
    crown=[(.0234,1.2289),(.0226,1.2293),(.0208,1.2293),(.0204,1.22905),
           (.0201,1.22928),(.0060,1.22932),(.0034,1.22932),(.0028,1.22890)]
    verts=[point for r,z in crown for point in ring(r,z)]
    faces=[(j*teeth+i,j*teeth+(i+1)%teeth,(j+1)*teeth+(i+1)%teeth,(j+1)*teeth+i)
           for j in range(len(crown)-1) for i in range(teeth)]
    faces.append(tuple(range(len(verts)-teeth,len(verts))))
    f.mesh('Turned lock crown',verts,faces,p['bronze'])
    f.tube('Locking screw stem',(x,0,1.195),(x,0,1.215),.0085,p['bronze'])
    # Pitch is visible only on the short portion exposed above the casting.
    path=[]
    for i in range(177):
        a=math.tau*i/32
        path.append((x+.0087*math.cos(a),.0087*math.sin(a),1.198+i*.000073))
    f.lines('Chased locking stem',[path],p['brass'],.00066)


def gib_screw(f, p, x, z):
    # Two turned segments flank a real recessed screwdriver slot.
    f.tube('Poise gib screw',(x,-.051,z),(x,-.0577,z),.0108,p['bronze'],40)
    for sign in (-1,1):
        rings = []
        for r, half, y in ((.0108,.00086,-.0577),(.0108,.00086,-.0597),(.0098,.00108,-.0607)):
            angle = math.acos(half/r)
            ring=[]
            for i in range(25):
                a = -angle+2*angle*i/24 + (.72 if sign==1 else math.pi+.72)
                ring.append((x+r*math.cos(a),y,z+r*math.sin(a)))
            rings.append(ring)
        verts = sum(rings, [])
        n=len(rings[0])
        faces=[(j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i)
               for j in range(2) for i in range(n)]
        faces.append(tuple(range(2*n,3*n)))
        f.mesh('Slotted gib screw',verts,faces,p['bronze'])


def foundry_finish(f):
    """Graphite enamel over sand casting, with small breaks on the exposed lip."""
    mat=finish('graphite enamel over sand casting',(.013,.016,.015),(.041,.045,.039),
               .54,.17,(14,19,31),.00018)
    nodes=mat.node_tree.nodes
    link=mat.node_tree.links.new
    shader=nodes.get('Principled BSDF')
    coords=next(node for node in nodes if node.type=='TEX_COORD')
    anchor=bpy.data.objects.new('Foundry finish coordinates',None)
    bpy.context.collection.objects.link(anchor)
    anchor.matrix_world=f.matrix
    coords.object=anchor
    grain=nodes.new('ShaderNodeTexNoise')
    grain.inputs['Scale'].default_value=620
    grain.inputs['Detail'].default_value=2
    link(coords.outputs['Object'],grain.inputs['Vector'])
    # Casting grain is clearest inside open pores. Most of the primer is covered.
    pits=nodes.new('ShaderNodeMapRange')
    pits.interpolation_type='SMOOTHERSTEP'
    pits.inputs['From Min'].default_value=.29
    pits.inputs['From Max'].default_value=.41
    link(grain.outputs['Fac'],pits.inputs[0])
    relief=nodes.new('ShaderNodeBump')
    relief.inputs['Strength'].default_value=.37
    relief.inputs['Distance'].default_value=.00040
    link(shader.inputs['Normal'].links[0].from_socket,relief.inputs['Normal'])
    link(pits.outputs[0],relief.inputs['Height'])
    link(relief.outputs[0],shader.inputs['Normal'])
    # A real sand mould leaves shallow mottling, while a repeatedly knocked rim
    # reveals a tighter, darker-edged patch of grey iron on the 0.92 m ledge.
    height=nodes.new('ShaderNodeSeparateXYZ')
    link(coords.outputs['Object'],height.inputs[0])
    distance=nodes.new('ShaderNodeMath')
    distance.operation='SUBTRACT'
    link(height.outputs['Z'],distance.inputs[0]);distance.inputs[1].default_value=.919
    span=nodes.new('ShaderNodeMath');span.operation='ABSOLUTE'
    link(distance.outputs[0],span.inputs[0])
    edge=nodes.new('ShaderNodeMapRange')
    edge.inputs['From Min'].default_value=.002;edge.inputs['From Max'].default_value=.012
    edge.inputs['To Min'].default_value=1;edge.inputs['To Max'].default_value=0
    link(span.outputs[0],edge.inputs[0])
    flakes=nodes.new('ShaderNodeTexNoise')
    flakes.inputs['Scale'].default_value=75
    flakes.inputs['Detail'].default_value=4
    link(coords.outputs['Object'],flakes.inputs['Vector'])
    open_paint=nodes.new('ShaderNodeMapRange')
    open_paint.interpolation_type='SMOOTHERSTEP'
    open_paint.inputs['From Min'].default_value=.54;open_paint.inputs['From Max'].default_value=.62
    link(flakes.outputs['Fac'],open_paint.inputs[0])
    wear=nodes.new('ShaderNodeMath');wear.operation='MULTIPLY'
    link(edge.outputs[0],wear.inputs[0]);link(open_paint.outputs[0],wear.inputs[1])
    tint=nodes.new('ShaderNodeMixRGB')
    link(wear.outputs[0],tint.inputs[0])
    link(shader.inputs['Base Color'].links[0].from_socket,tint.inputs[1])
    tint.inputs[2].default_value=(.15,.139,.111,1)
    link(tint.outputs[0],shader.inputs['Base Color'])
    for field,coated,bare in [('Roughness',.58,.32),('Metallic',.17,.76)]:
        change=nodes.new('ShaderNodeMapRange')
        change.inputs['To Min'].default_value=coated;change.inputs['To Max'].default_value=bare
        link(wear.outputs[0],change.inputs[0]);link(change.outputs[0],shader.inputs[field])
    return mat


def build_balance(p):
    f = Frame(-1.54,-1.92,math.atan2(1.44,.56))
    foundry=foundry_finish(f)
    beam_z = 1.13
    length = math.hypot(1.44,.56)
    # Bolted cast-iron uprights with widened feet and narrowed webs.
    for x in (.072,length-.07):
        f.box('Machined base plate',(x,0,.013),(.23,.31,.026),p['iron'],.005)
        outline = [(x-.090,.024),(x+.090,.024),(x+.084,.047),(x+.050,.078),
                   (x+.033,.13),(x+.033,.77),(x+.062,.831),(x+.065,.899),
                   (x-.065,.899),(x-.062,.831),(x-.032,.77),(x-.032,.13),
                   (x-.05,.078),(x-.083,.047)]
        f.casting('Flared pedestal',outline,0,.102,foundry,.007)
        for i in (-1,1):
            for j in (-1,1):
                xx, yy = x+i*.081, j*.112
                f.tube('Anchor washer',(xx,yy,.024),(xx,yy,.03),.016,p['dull'],20)
                f.tube('Hex anchor bolt',(xx,yy,.029),(xx,yy,.043),.012,p['dull'],6)
        for yy in (-.064,.054):
            f.casting('Upper cast cheeks',[(x-.062,.865),(x+.065,.865),(x+.057,1.097),
                       (x+.038,1.157),(x-.023,1.165),(x-.058,1.132)],yy,.027,foundry,.005)
        f.tube('Pillow bearing',(x,-.087,1.113),(x,.076,1.113),.036,p['dull'])
        f.tube('Bronze pivot boss',(x,-.104,1.113),(x,-.082,1.113),.024,p['bronze'])
        f.tube('Pivot nut',(x,-.118,1.113),(x,-.102,1.113),.016,p['iron'],6)
    f.box('Transverse brace',(length/2,0,.42),(length-.11,.058,.043),foundry,.004)
    f.tube('Transfer rod',(.22,0,.062),(.22,0,.84),.012,p['dull'])
    f.tube('Guided stay',(.24,.016,.37),(length-.13,.016,.45),.009,p['dull'])
    f.box('Hatch over underground lever',(.22,.035,.006),(.22,.24,.012),p['dull'],.002)
    f.casting('Main cast girder',[(.015,.805),(.13,.795),(.21,.83),(length-.23,.83),
              (length-.13,.795),(length-.015,.805),(length-.012,.922),(.015,.922)],
              0,.112,foundry,.009)
    f.box('Casting front moulding',(length/2,-.056,.901),(length-.10,.008,.015),p['dull'],.003)
    for x in (.10,.26,length-.26,length-.10):
        f.tube('Girder head',(x,-.059,.86),(x,-.069,.86),.0085,p['dull'],6)
    # The broad engraved face is slightly raked back for the standing clerk.
    # It sees part of the high window in addition to the opposite wall.
    rake = math.radians(18)
    bottom,top=beam_z-.0355,beam_z+.0355
    def face_y(z):
        return -.030+(z-bottom)*math.tan(rake)
    # A thin continuous backing lies behind the deepest engraved cuts.
    profile=[(face_y(bottom)+.00085,bottom),(.025,bottom),(.025,top),(face_y(top)+.00085,top)]
    beam=[(x,y,z) for x in (.035,length-.035) for y,z in profile]
    f.mesh('Bronze beam with raked reading face',beam,[(3,2,1,0),(4,5,6,7),
           (0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],p['brass'],.0012)
    graduated_face(f,p,length,face_y,bottom,top)
    x0,x1=.142,length-.15
    for i in range(0,201,20):
        x=x0+(x1-x0)*i/200
        f.label('Stamped graduation',str(i//20),(x,face_y(1.117)-.00024,1.117),.012,p['cuts'],
                front=True,incline=rake,align='CENTER')
    f.label('Engraved units','TONNES',(1.046,face_y(1.102)-.00024,1.102),.0075,p['cuts'],front=True,incline=rake)
    # Main weight has an actual bore around the beam: two cheeks connected by a bridge.
    x=.665
    enamel=poise_enamel(p['iron'],f,x)
    castings=[]
    for yy in (-.039,.039):
        castings.append(f.box('Poise cheek',(x,yy,1.118),(.103,.025,.156),enamel,.011))
    castings.append(f.box('Sliding poise bridge',(x,0,1.181),(.103,.099,.032),enamel,.006))
    castings.append(f.box('Sliding poise toe',(x,0,1.055),(.103,.099,.029),enamel,.005))
    for casting in castings:
        casting.modifiers[0].segments=8
        for panel in casting.data.polygons:
            panel.use_smooth=True
    f.box('Polished reading lip',(x+.049,-.052,1.127),(.004,.003,.065),p['bronze'],.0009)
    f.casting('Knife index',[(x+.045,1.142),(x+.058,1.156),(x+.068,1.162),
              (x+.056,1.145)],-.030,.002,p['bronze'],.00035)
    gib_screw(f,p,x,1.078)
    # Chipped enamel is confined to the girder edge that takes knocks from loads.
    # The hand-polished cheek above is continuous with its cast bevel.
    rand=Random(71)
    for topcoat,amount in ((p['oxide'],68),(p['dull'],37)):
        verts=[]
        faces=[]
        for i in range(amount):
            # The edges of this ledge take knocks; the centre keeps its enamel.
            s=rand.uniform(.037,length-.037)
            top_surface=i%3!=0
            width=rand.uniform(.0008,.0047)
            y=-.044+rand.uniform(-.0014,.010) if top_surface else -.05622
            z=.9222 if top_surface else rand.uniform(.896,.912)
            offset=len(verts)
            for j in range(8):
                a=j*math.tau/8
                r=width*rand.uniform(.45,1.20)
                verts.append((s+math.cos(a)*r*rand.uniform(1.0,2.4),
                              y+(r*.7*math.sin(a) if top_surface else 0),
                              z+(0 if top_surface else r*.72*math.sin(a))))
            faces.append(tuple(range(offset,offset+8)))
        f.mesh('Chipped enamel on girder lip',verts,faces,topcoat)
    scuffs=[]
    for i in range(45):
        s=rand.uniform(.14,length-.18)
        z0=rand.uniform(1.100,1.122)
        z1=z0+rand.uniform(-.0012,.0011)
        end=min(s+rand.uniform(.002,.026),length-.11)
        scuffs.append([(s,face_y(z0)-.0001,z0),(end,face_y(z1)-.0001,z1)])
    f.lines('Hairline scuffs on the graduated face',scuffs,p['bronze'],.00008)
    locking_wheel(f,p,x)
    xx=length-.07
    f.casting('Black tell-tale pointer',[(xx-.012,1.146),(xx+.019,1.146),
              (xx+.009,1.239),(xx-.004,1.294),(xx-.013,1.235)],.005,.006,p['dull'],.0011)
    f.casting('Pointer register',[(xx+.015,1.162),(xx+.046,1.160),
              (xx+.039,1.249),(xx+.020,1.249)],.025,.008,p['bronze'],.001)
    for i in range(5):
        z=1.205+i*.007
        f.lines('Register cut',[[(xx+.02,.0206,z),(xx+.030,.0206,z)]],p['cuts'],.0005)
    f.box('Cast maker plate',(.46,-.059,.865),(.185,.006,.042),p['bronze'],.0025)
    lettering=finish('satin brass on raised maker letters',(.32,.207,.079),(.47,.34,.165),.49,.58)
    field=finish('baked enamel set in plate',(.013,.019,.017),(.026,.033,.028),.55,.14,
                 (76,59,105),.00005)
    f.box('Inset maker plate face',(.46,-.0621,.865),(.177,.0008,.035),field,.00035)
    for body,z,size in [('DEPOT  SCALE',.862,.018),('CAPACITY   10   TONNES',.8517,.0063)]:
        inscription=f.label('Maker mark',body,(.46,-.06265,z),size,lettering,front=True,align='CENTER')
        inscription.data.extrude=.00020
    for px in (.376,.544):
        f.tube('Plate rivet',(px,-.062,.866),(px,-.065,.866),.0035,p['brass'],12)


def tally_slips(p):
    # Coordinates are relative to the centre of the clerk's open carbon-book.
    f=Frame(-.025,-.836,math.radians(-8))
    z=.795
    w,h=.195,.139
    for i in range(14):
        height=z-.009+i*.00063
        skew=.0008*math.sin(i*1.71)
        f.box('Edges of carbon forms',(skew,0,height),(w+skew,h,.00055),
              p['pink'] if i%3==1 else p['paper'],.00014)
    f.box('Counterfoil pad top',(0,0,z),(w,h,.0008),p['paper'],.00023)
    zz=z+.00048
    f.label('Letterpress heading','GOODS  DEPOT',(0,.045,zz),.013,p['ink'],align='CENTER')
    f.label('Form subtitle','PUBLIC WEIGHBRIDGE    /    WEIGHT TICKET',(0,.034,zz),.0054,p['ink'],align='CENTER')
    lines=[]
    for yy in (-.056,-.041,-.023,-.006,.012,.026):
        lines.append([(-.085,yy,zz),(.085,yy,zz)])
    for xx in (-.085,-.040,.019,.085):
        lines.append([(xx,.026,zz),(xx,-.056,zz)])
    f.lines('Printed form rules',lines,p['ink'],.00019)
    for y,a,b in ((.015,'DATE','17 / 03'),(-.003,'VEHICLE','247'),(-.020,'GROSS','8  760'),
                  (-.039,'TARE','3  180'),(-.054,'NET','5  580')):
        f.label('Ticket field',a,(-.080,y,zz+.00002),.0049,p['ink'])
        f.label('Written weight',b,(-.032,y+.0005,zz+.00005),.0075,p['pencil'],shear=.19)
    f.label('Numbered form','No.  0 7 3 1 6',(.026,.015,zz),.0046,p['ink'])
    # Graphite entry with slanted initial at the foot of the book.
    f.lines('Clerk initials',[[(-.008,-.048,zz+.00006),(-.004,-.042,zz+.00006),
            (-.002,-.046,zz+.00006),(.001,-.043,zz+.00006),(.005,-.048,zz+.00006),
            (.018,-.046,zz+.00006)]],p['pencil'],.00023)


def coat(f,p):
    # Sewn cloth draped over a chair back. The shoulders crown the rail, with
    # unequal hems on the two sides and narrow stitched lines following the folds.
    nu,nv=36,50
    def xyz(u,v):
        # v runs from the hem facing the camera over the rounded rail and toward the seat.
        side=abs(u)
        if v < .53:
            d=v/.53
            y=-.212+.031*d
            z=.34+.512*d
        elif v<.63:
            a=(v-.53)/.1*math.pi
            y=-.180+.038*(1-math.cos(a))
            z=.852+.033*math.sin(a)
        else:
            d=(v-.63)/.37
            y=-.104+.081*d+.093*d**3
            z=.852-.385*d
        ripple=math.sin(u*19+.8*math.sin(4*v))+.38*math.sin(u*39+v*6)
        y+=.015*ripple*(1-.48*math.sin(math.pi*v))
        z+=.012*math.sin(7*u+4*v)-.045*side*side
        z+=.033*math.exp(-55*u*u)*(1-min(1.,v/.20))
        x=.014+u*(.204+.02*math.sin(math.pi*v))+.008*math.sin(9*v+4*u)
        return x,y,z
    pts=[xyz(-1+2*i/nu,j/nv) for j in range(nv+1) for i in range(nu+1)]
    faces=[(j*(nu+1)+i,j*(nu+1)+i+1,(j+1)*(nu+1)+i+1,(j+1)*(nu+1)+i)
           for j in range(nv) for i in range(nu)]
    ob=f.mesh('Indigo drill jacket over the chair',pts,faces,p['cloth'])
    def fabric_uv(obj,coordinates):
        layers=obj.data.uv_layers.new(name='Twill repeat in metres')
        for loop in obj.data.loops:
            layers.data[loop.index].uv=coordinates[loop.vertex_index]
    fabric_uv(ob,[(i/nu*1.85,j/nv*4.6) for j in range(nv+1) for i in range(nu+1)])
    for face in ob.data.polygons:
        face.use_smooth=True
    mod=ob.modifiers.new('Cotton thickness','SOLIDIFY')
    mod.thickness=.0016
    paths=[]
    for v in (.014,.027,.984):
        paths.append([xyz(-.987+1.974*i/70,v) for i in range(71)])
    for u in (-.94,.96,-.60):
        paths.append([xyz(u,j/80) for j in range(81)])
    f.lines('Hem and yoke stitching',paths,p['thread'],.00062)
    # Two softened collar points, one open, over the front of the drape.
    for sign in (-1,1):
        collar=[(sign*.019,-.160,.882),(sign*.064,-.145,.885),(sign*.098,-.180,.864),
                (sign*.082,-.207,.807),(sign*.030,-.190,.854)]
        lapel=f.mesh('Folded collar point',collar,[(0,1,2,4),(4,2,3)],p['cloth'])
        fabric_uv(lapel,[(xx*4.7,(yy+zz)*4.7) for xx,yy,zz in collar])
        thick=lapel.modifiers.new('Folded edge','SOLIDIFY');thick.thickness=.0026
        f.lines('Collar top-stitch',[[collar[2],collar[3],collar[4]]],p['thread'],.00055)
    def patch(u,v,gap):
        xx,yy,zz=xyz(u,v)
        return (xx,yy-gap,zz)
    pocket_params=[(-.67,.388),(-.18,.388),(-.18,.296),(-.38,.279),(-.66,.292)]
    pocket_points=[patch(u,v,.0045) for u,v in pocket_params]
    pocket=f.mesh('Jacket patch pocket',pocket_points,[(0,1,2,3,4)],p['cloth'])
    fabric_uv(pocket,[(u*1.02,v*4.62) for u,v in pocket_params])
    f.lines('Patch pocket edge',[pocket_points+[pocket_points[0]]],p['thread'],.00072)
    for v in (.235,.355,.465):
        a=patch(.088,v,.004)
        f.tube('Dark horn jacket button',a,(a[0],a[1]-.0025,a[2]),.0052,p['button'],12)
    # A tapered work sleeve hangs at the right front, with a turned cuff seam.
    rings=18
    centres=[(.169,-.154,.802,.072),(.186,-.215,.745,.069),
             (.197,-.251,.653,.063),(.220,-.294,.552,.054),(.213,-.319,.440,.045)]
    pp=[]
    for x,y,z,r in centres:
        for i in range(rings):
            a=i*math.tau/rings
            ripple=1+.14*math.sin(5*a+z*9)
            pp.append((x+r*math.cos(a)*ripple,y+.62*r*math.sin(a)*ripple,z+.008*math.sin(2*a)))
    panels=[(j*rings+i,j*rings+(i+1)%rings,(j+1)*rings+(i+1)%rings,(j+1)*rings+i)
            for j in range(len(centres)-1) for i in range(rings)]
    sleeve=f.mesh('Hanging sleeve',pp,panels,p['cloth'])
    fabric_uv(sleeve,[(i/rings*1.25,j/(len(centres)-1)*1.73) for j in range(len(centres)) for i in range(rings)])
    sub=sleeve.modifiers.new('Sleeve folds','SUBSURF');sub.levels=2;sub.render_levels=2
    edge=pp[-rings:]+[pp[-rings]]
    f.lines('Turned cuff',[edge],p['thread'],.0013)


def desk_and_chair(p):
    f=Frame(.35,-.60)
    for x in (-.49,.49):
        for y in (-.268,.268):
            f.box('Clerk desk leg',(x,y,.367),(.053,.055,.734),p['woodup'],.004)
    f.box('Kneehole apron',(0,.26,.674),(1.04,.035,.151),p['wood'],.0028)
    for x in (-.497,.497):
        f.box('Side skirt',(x,0,.695),(.041,.54,.119),p['wood'],.003)
    f.box('Desk edge bead',(0,0,.754),(1.122,.691,.019),p['wood'],.0048)
    # Three boards; give one end a narrow fillet to catch window light.
    for i in range(3):
        f.box('Edge-joined oak board',(0,-.226+i*.226,.771),(1.124,.2255,.029),p['wood'],.0021)
    f.box('Narrow upper drawer',(.291,-.278,.684),(.357,.065,.104),p['wood'],.0027)
    f.tube('Pull stem',(.29,-.306,.684),(.29,-.329,.684),.008,p['dull'])
    f.tube('Drawer pull',(.29,-.327,.684),(.29,-.339,.684),.016,p['bronze'])
    for i in range(4):
        f.box('Ledger leaves',(.28,.14,.787+i*.0038),(.283,.151,.0031),p['pink'] if i%3==1 else p['paper'],.00045)
    f.tube('Clerk pencil',(-.144,-.101,.791),(-.015,-.031,.791),.0035,p['pencilwood'],6)
    f.tube('Cut pencil end',(-.016,-.032,.791),(-.007,-.026,.791),.0035,p['wood'],6,0)
    f.tube('Graphite tip',(-.008,-.027,.791),(-.006,-.026,.791),.001,p['pencil'],6,0)
    tally_slips(p)
    chair=Frame(.73,-1.20,math.radians(15))
    for x in (-.172,.172):
        for y in (-.155,.148):
            leg_z=.827 if y<0 else .436
            chair.tube('Chair leg and back stile',(x*1.12,y*1.13,.010),(x,y,leg_z),
                       .021,p['woodup'],16,.017)
    chair.box('Seat pan',(0,0,.438),(.407,.383,.034),p['wood'],.012)
    for x in (-.168,.168):
        chair.tube('Side stretcher',(x,-.17,.171),(x,.153,.171),.011,p['wood'])
    for z in (.65,.81):
        chair.box('Ladder rail',(0,-.160,z),(.341,.023,.057),p['wood'],.007)
    coat(chair,p)


def build_fittings():
    materials={
        'iron':finish('weathered stove enamel',(.009,.012,.012),(.027,.029,.025),.62,.12,
                      (42,47,40),.00049),
        'dull':finish('worn iron',(.044,.041,.033),(.113,.113,.093),.45,.70),
        'brass':finish('rubbed brass',(.315,.226,.104),(.435,.315,.159),.38,.85,(40,60,53)),
        'bronze':finish('oxidised brass',(.082,.056,.025),(.38,.24,.09),.42,.72),
        'cuts':finish('engraved dark fill',(.009,.010,.008),(.053,.045,.025),.67,.24,bump=0),
        'wood':finish('clerk table oak',(.046,.026,.016),(.20,.107,.052),.51,0,(2.5,110,94),.00035),
        'woodup':finish('vertical oak',(.052,.029,.018),(.172,.092,.050),.55,0,(101,124,3.5)),
        'paper':finish('invoice paper',(.43,.361,.234),(.76,.686,.480),.88,0,(21,21,21),.00006),
        'pink':finish('carbon copy',(.27,.16,.11),(.50,.365,.276),.89,0,bump=0),
        'ink':finish('faded blue letterpress',(.026,.060,.077),(.080,.132,.136),.78,0,bump=0),
        'pencil':finish('graphite',(.021,.022,.020),(.069,.076,.077),.44,.16,bump=0),
        'pencilwood':finish('green pencil paint',(.015,.034,.025),(.049,.118,.084),.5),
        'cloth':finish('old blue cotton drill',(.030,.054,.093),(.091,.149,.239),.90,0,(18,14,13),.00065),
        'thread':finish('faded blue thread',(.052,.084,.115),(.116,.148,.180),.90,0,bump=0),
        'button':finish('dark horn',(.012,.013,.012),(.033,.035,.032),.52,0,bump=0),
        'oxide':finish('oxide under black enamel',(.037,.023,.013),(.106,.064,.028),.83,.08,
                       (260,240,240),.00015),
    }
    machine_finish(materials['brass'])
    texture_stock(materials['wood'],'studio-walnut.webp',(1.12,0,0),(0,2.04,2.04))
    texture_stock(materials['woodup'],'studio-walnut.webp',(0,0,1.20),(2.05,2.05,0))
    texture_stock(materials['cloth'],'lamp-workcloth.webp',None,None,cloth=True)
    build_balance(materials)
    desk_and_chair(materials)
