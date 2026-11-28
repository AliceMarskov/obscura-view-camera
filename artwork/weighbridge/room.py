"""Metric shell and yard of the goods-office daylight study. Blender axes: Z up."""
import math
import random

import bpy
from mathutils import Vector, noise


def surface(name, low, high, scale=(2, 2, 2), roughness=.74, metal=0,
            grain=(160, 160, 160), relief=.0008):
    """Two spatial bands: pigmentation in the base colour and fine surface relief."""
    mat = bpy.data.materials.new("WB." + name)
    mat.use_nodes = True
    nodes, links = mat.node_tree.nodes, mat.node_tree.links
    bsdf = nodes.get("Principled BSDF")
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Metallic"].default_value = metal
    pos = nodes.new("ShaderNodeNewGeometry").outputs["Position"]

    def noise(stretch, detail):
        mapping = nodes.new("ShaderNodeVectorMath")
        mapping.operation = "MULTIPLY"
        links.new(pos, mapping.inputs[0])
        mapping.inputs[1].default_value = stretch
        tex = nodes.new("ShaderNodeTexNoise")
        tex.inputs["Scale"].default_value = 1
        tex.inputs["Detail"].default_value = detail
        tex.inputs["Roughness"].default_value = .7
        links.new(mapping.outputs["Vector"], tex.inputs["Vector"])
        return tex.outputs["Fac"]

    cloud, pores = noise(scale, 5), noise(grain, 3)
    colours = nodes.new("ShaderNodeValToRGB")
    ramp = colours.color_ramp
    ramp.elements[0].position = .22
    ramp.elements[0].color = (*low, 1)
    ramp.elements[1].position = .78
    ramp.elements[1].color = (*high, 1)
    links.new(cloud, colours.inputs[0])
    links.new(colours.outputs[0], bsdf.inputs["Base Color"])
    bump = nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = .40
    bump.inputs["Distance"].default_value = relief
    links.new(pores, bump.inputs["Height"])
    links.new(bump.outputs[0], bsdf.inputs["Normal"])
    return mat


def batch(name, boxes, material, bevel=0):
    """Axis-aligned solids sharing a mesh, including a nondegenerate local UV per face."""
    verts, faces = [], []
    sides = ((0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (2, 3, 7, 6),
             (3, 0, 4, 7), (1, 2, 6, 5))
    for x0, x1, y0, y1, z0, z1 in boxes:
        start = len(verts)
        verts.extend(((x0, y0, z0), (x1, y0, z0), (x1, y1, z0), (x0, y1, z0),
                      (x0, y0, z1), (x1, y0, z1), (x1, y1, z1), (x0, y1, z1)))
        faces.extend(tuple(start+i for i in face) for face in sides)
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(verts, [], faces)
    mesh.materials.append(material)
    mesh.update()
    ob = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(ob)
    uv = mesh.uv_layers.new(name="Face")
    corners = ((0, 0), (1, 0), (1, 1), (0, 1))
    uv.data.foreach_set("uv", [v for _ in faces for corner in corners for v in corner])
    if bevel:
        modifier = ob.modifiers.new("Caught edges", "BEVEL")
        modifier.width = bevel
        modifier.segments = 2
        modifier.harden_normals = True
        ob.modifiers.new("Planar normals", "WEIGHTED_NORMAL")
    return ob


def box(name, x0, x1, y0, y1, z0, z1, material, bevel=0):
    return batch(name, [(x0, x1, y0, y1, z0, z1)], material, bevel)


def glass():
    m = bpy.data.materials.new("WB.Clear single glazing")
    m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links
    n.remove(n.get("Principled BSDF"))
    through = n.new("ShaderNodeBsdfTransparent")
    through.inputs[0].default_value = (.965, .978, .968, 1)
    shiny = n.new("ShaderNodeBsdfGlossy")
    shiny.inputs["Roughness"].default_value = .025
    # Parallel 2 mm float glass; transmission traces straight through the slab.
    # Both surfaces therefore see the *external* incidence angle. Treating the
    # second hit as an unrefracted glass-to-air ray would falsely produce TIR.
    geo=n.new("ShaderNodeNewGeometry")
    dot=n.new("ShaderNodeVectorMath");dot.operation="DOT_PRODUCT"
    l.new(geo.outputs["True Normal"],dot.inputs[0]);l.new(geo.outputs["Incoming"],dot.inputs[1])
    def math_node(op,a,b=0):
        f=n.new("ShaderNodeMath");f.operation=op
        for value,socket in zip((a,b),f.inputs):
            if isinstance(value,(float,int)):socket.default_value=value
            else:l.new(value,socket)
        return f.outputs[0]
    f0=((1.47-1)/(1.47+1))**2
    cosine=math_node("ABSOLUTE",dot.outputs["Value"])
    reflection=math_node("ADD",f0,math_node("MULTIPLY",1-f0,
                         math_node("POWER",math_node("SUBTRACT",1.,cosine),5.)))
    mix = n.new("ShaderNodeMixShader")
    l.new(reflection, mix.inputs[0])
    l.new(through.outputs[0], mix.inputs[1])
    l.new(shiny.outputs[0], mix.inputs[2])
    l.new(mix.outputs[0], n.get("Material Output").inputs["Surface"])
    return m


def uneven_trackway(mat, polished=False):
    """Local wear follows the two wheel paths from the road onto the scale."""
    nodes, links = mat.node_tree.nodes, mat.node_tree.links
    shader=nodes.get("Principled BSDF")
    pos=next(n for n in nodes if n.type=="NEW_GEOMETRY").outputs["Position"]
    base=shader.inputs["Base Color"].links[0].from_socket
    phi=math.radians(-11)
    axis=(math.cos(phi),math.sin(phi),0)
    proj=nodes.new("ShaderNodeVectorMath");proj.operation="DOT_PRODUCT"
    links.new(pos,proj.inputs[0]);proj.inputs[1].default_value=axis
    def calc(op,a,b=0):
        n=nodes.new("ShaderNodeMath");n.operation=op
        for item,sock in zip((a,b),n.inputs):
            if isinstance(item,(float,int)):sock.default_value=item
            else:links.new(item,sock)
        return n.outputs[0]
    width=calc("ABSOLUTE",calc("SUBTRACT",calc("ABSOLUTE",calc("SUBTRACT",proj.outputs["Value"],
               .85*axis[0]+5.3*axis[1])),.83))
    fall=nodes.new("ShaderNodeMapRange"); fall.interpolation_type="SMOOTHERSTEP"
    links.new(width,fall.inputs[0]);fall.inputs[1].default_value=.025;fall.inputs[2].default_value=.25
    fall.inputs[3].default_value=1.;fall.inputs[4].default_value=0.
    grit=nodes.new("ShaderNodeTexNoise");links.new(pos,grit.inputs[0])
    grit.inputs["Scale"].default_value=2.2;grit.inputs["Detail"].default_value=5
    dirt=calc("MULTIPLY",fall.outputs[0],calc("MULTIPLY",grit.outputs["Fac"],.88))
    tint=nodes.new("ShaderNodeMixRGB");tint.blend_type="MULTIPLY"
    links.new(dirt,tint.inputs[0]);links.new(base,tint.inputs[1])
    tint.inputs[2].default_value=(.46,.47,.44,1) if polished else (.31,.32,.29,1)
    links.new(tint.outputs[0],shader.inputs["Base Color"])
    if polished:
        links.new(calc("SUBTRACT",.72,calc("MULTIPLY",dirt,.75)),shader.inputs["Roughness"])


def wall_staining(mat):
    """Rain splash near the two visible downpipes; salts at the drying front."""
    n, link = mat.node_tree.nodes, mat.node_tree.links.new
    shader = n.get("Principled BSDF")
    base = shader.inputs["Base Color"].links[0].from_socket
    pos = next(v for v in n if v.type == "NEW_GEOMETRY").outputs["Position"]
    xyz = n.new("ShaderNodeSeparateXYZ")
    link(pos, xyz.inputs[0])

    def calc(op, a, b=0):
        node = n.new("ShaderNodeMath")
        node.operation = op
        for source, socket in zip((a, b), node.inputs):
            if isinstance(source, (int, float)):
                socket.default_value = source
            else:
                link(source, socket)
        return node.outputs[0]

    def fade(value, start, stop):
        node = n.new("ShaderNodeMapRange")
        node.interpolation_type = "SMOOTHERSTEP"
        link(value, node.inputs[0])
        node.inputs[1].default_value = start
        node.inputs[2].default_value = stop
        return node.outputs[0]

    def spread(x, width):
        dx = calc("ABSOLUTE", calc("SUBTRACT", xyz.outputs["X"], x))
        return fade(dx, width, 0)

    # Ground level is -0.163 m. Splash is highest just beside each pipe shoe
    # and spreads laterally where the paving falls toward the warehouse.
    pipe_splash = calc("ADD", calc("MULTIPLY", spread(6.48, .44), .19),
                       calc("MULTIPLY", spread(6.57, .16), .13))
    pooled = calc("ADD", calc("MULTIPLY", spread(5.77, 1.54), .24),
                  calc("MULTIPLY", spread(-3.04, 1.06), .32))
    damp_height = calc("ADD", pipe_splash, pooled)
    grit = n.new("ShaderNodeTexNoise")
    link(pos, grit.inputs[0])
    grit.inputs["Scale"].default_value = 2.8
    grit.inputs["Detail"].default_value = 4
    rise = calc("ADD", damp_height, calc("MULTIPLY", grit.outputs["Fac"], .45))
    depth = calc("SUBTRACT", calc("SUBTRACT", rise, .195), xyz.outputs["Z"])
    damp = n.new("ShaderNodeMixRGB")
    damp.blend_type = "MULTIPLY"
    porous = calc("ADD", .32, calc("MULTIPLY", grit.outputs["Fac"], .86))
    link(calc("MULTIPLY", fade(depth, -.055, .17), porous), damp.inputs[0])
    link(base, damp.inputs[1])
    damp.inputs[2].default_value = (.48, .54, .47, 1)
    salts = n.new("ShaderNodeMixRGB")
    crust = fade(calc("ABSOLUTE", depth), .055, .003)
    link(calc("MULTIPLY", crust, calc("MULTIPLY", damp_height, .48)), salts.inputs[0])
    link(damp.outputs[0], salts.inputs[1])
    salts.inputs[2].default_value = (.43, .377, .282, 1)
    link(salts.outputs[0], shader.inputs["Base Color"])


def fired_pockets(mat):
    """A few clinker-rich faces have pockets around large burnt-out inclusions."""
    nodes, link = mat.node_tree.nodes, mat.node_tree.links.new
    shader = nodes.get("Principled BSDF")
    pos = next(v for v in nodes if v.type == "NEW_GEOMETRY").outputs["Position"]
    stretch = nodes.new("ShaderNodeVectorMath")
    stretch.operation = "MULTIPLY"
    link(pos, stretch.inputs[0])
    stretch.inputs[1].default_value = (27, 35, 37)
    cell = nodes.new("ShaderNodeTexVoronoi")
    cell.distance = "MANHATTAN"
    cell.inputs["Scale"].default_value = 1
    link(stretch.outputs["Vector"], cell.inputs["Vector"])
    pits = nodes.new("ShaderNodeValToRGB")
    ramp = pits.color_ramp
    ramp.elements[0].position = .17
    ramp.elements[0].color = (.40, .36, .31, 1)
    ramp.elements[1].position = .34
    ramp.elements[1].color = (1, 1, 1, 1)
    link(cell.outputs["Distance"], pits.inputs[0])
    patch = nodes.new("ShaderNodeTexNoise")
    patch.inputs["Scale"].default_value = 4.7
    patch.inputs["Detail"].default_value = 2
    link(pos, patch.inputs["Vector"])
    firing = nodes.new("ShaderNodeMapRange")
    firing.inputs[1].default_value = .46
    firing.inputs[2].default_value = .64
    link(patch.outputs["Fac"], firing.inputs[0])
    clay = nodes.new("ShaderNodeMixRGB")
    clay.blend_type = "MULTIPLY"
    link(firing.outputs[0], clay.inputs[0])
    link(shader.inputs["Base Color"].links[0].from_socket, clay.inputs[1])
    link(pits.outputs[0], clay.inputs[2])
    link(clay.outputs[0], shader.inputs["Base Color"])


def worn_bricks(name, boxes, mat, rng):
    """Extrude chipped bedding edges only in zones exposed to splashing and loads."""
    vertices, faces = [], []
    for left,right,front,back,bottom,top in boxes:
        w,h = right-left,top-bottom
        # A soft arris recedes by a few millimetres. Some corners lose a larger
        # triangular flake; both the head joint and the bed open up there.
        corners = [rng.uniform(.0015, .004) for _ in range(4)]
        if rng.random() < .28:
            corners[rng.randrange(4)] = rng.uniform(.008, .016)
        bl,br,tr,tl = corners
        def bed(reverse):
            z = top if reverse else bottom
            sign = -1 if reverse else 1
            a,b = (tl,tr) if reverse else (bl,br)
            edge = [(left+a, z)]
            for fraction in (.20,.48,.77):
                x = left+w*(fraction+rng.uniform(-.08,.08))
                amount = rng.uniform(-.0004,.0038)
                if rng.random() < .065:
                    # A local notch, bounded by its two intact shoulders.
                    edge.append((x-.012,z+sign*.0012))
                    edge.append((x,z+sign*rng.uniform(.005,.009)))
                    edge.append((x+.009,z+sign*.001))
                else:
                    edge.append((x,z+sign*amount))
            edge.append((right-b, z))
            return edge[::-1] if reverse else edge
        rim = (bed(False)+[(right,bottom+br*.71),(right-rng.uniform(0,.0035),bottom+h*.57),
                           (right,top-tr*.67)]+bed(True)+[(left,top-tl*.72),
                           (left+rng.uniform(0,.003),bottom+h*.41),(left,bottom+bl*.67)])
        start,count = len(vertices),len(rim)
        vertices.extend((x,y,z) for y in (front,back) for x,z in rim)
        faces.append(tuple(range(start,start+count)))
        faces.append(tuple(reversed(range(start+count,start+2*count))))
        for i in range(count):
            j=(i+1)%count
            faces.append((start+j,start+i,start+count+i,start+count+j))
    mesh=bpy.data.meshes.new(name)
    mesh.from_pydata(vertices,[],faces)
    mesh.materials.append(mat)
    mesh.update()
    obj=bpy.data.objects.new(name,mesh)
    bpy.context.collection.objects.link(obj)


def tread_marks(rand, edge):
    """Foundry lozenges, rounded down where tyres bear on the plate."""
    vs=[];fs=[]
    for j in range(95):
        y=-3.718+.079*j
        if abs((y+3.75)%1.5-.009)<.033:continue
        for i in range(24):
            x=-1.278+.109*i+.026*(j%2)
            if abs(x)>1.30:continue
            c=abs(abs(x)-.83)
            if c<.11 and rand.random()<.83:continue
            if rand.random()<.06:continue
            size=rand.uniform(.016,.021)
            sign=1 if (i+j)%2 else -1
            u=(sign*size,size);v=(-.005,sign*.005)
            corners=[(-u[0],-u[1]),(-v[0],-v[1]),u,v]
            k=len(vs);h=.00055 if c<.135 else rand.uniform(.00085,.0018)
            for a,b in corners:vs.append((x+a,y+b,-.145))
            for a,b in corners:vs.append((x+.76*a,y+.76*b,-.145+h))
            fs.append((k+4,k+5,k+6,k+7))
            for n in range(4):fs.append((k+n,k+(n+1)%4,k+4+(n+1)%4,k+4+n))
    mesh=bpy.data.meshes.new("Cast traction lozenges");mesh.from_pydata(vs,[],fs);mesh.materials.append(edge)
    ob=bpy.data.objects.new("WB.weighdeck.lozenge.tread",mesh);bpy.context.collection.objects.link(ob)
    ob.location=(.85,5.3,0);ob.rotation_euler.z=math.radians(-11)


def build_room():
    rand = random.Random(18342)
    plaster = surface("Chalked limewash", (.49,.435,.332), (.66,.603,.486),
                      (3,3,3), grain=(125,125,125), relief=.0016)
    green = surface("Dull jade enamel", (.093,.137,.111), (.17,.223,.178),
                    (5,5,1.4), .61, grain=(220,220,145), relief=.0008)
    soffit = surface("Ceiling lime", (.56,.505,.426), (.68,.63,.536),
                     (2.1,2.1,1.5), relief=.001)
    trim = surface("Dusty joinery", (.245,.242,.193), (.406,.395,.313),
                   (24,20,3), .63, grain=(420,220,50))
    putty = surface("Glazing putty", (.323,.305,.244), (.438,.416,.346), (22,26,24))
    brown = surface("Wood showing through paint", (.076,.046,.022), (.18,.123,.068),
                    (100,44,2), grain=(630,370,13))
    dark = surface("Dark floor joints", (.018,.016,.012), (.054,.042,.028))
    black = surface("Blued lock hardware", (.030,.028,.020), (.125,.107,.076),
                    (70,70,70), .43, .68)
    green_wood = surface("Green painted mouldings", (.045,.065,.049), (.091,.122,.089),
                         (115,95,3.1), .55, relief=.001)
    boards = []
    for i, gain in enumerate((.78,.87,.97,1.06,1.15)):
        boards.append(surface(f"Floorboard {i}", tuple(gain*v for v in (.085,.060,.039)),
                              tuple(gain*v for v in (.215,.161,.107)),
                              (110,1.7,30), .61, grain=(690,8,60), relief=.0015))
    # All walls overlap at the four outside corners and at the floor and roof.
    for side, dims in (("west",(-2.35,-2.1,-4.44,.24)),
                       ("east",(2.1,2.35,-4.44,.24)),
                       ("rear",(-2.35,2.35,-4.45,-4.2))):
        box("WB.wall."+side+".lower",*dims,-.24,1.105,green)
        box("WB.wall."+side+".upper",*dims,1.105,2.89,plaster)
    box("WB.wall.front.apron",-2.35,2.35,0,.235,-.24,.94,green)
    for side, a, b in (("left",-2.35,-1.48),("right",1.78,2.35)):
        box("WB.wall.front."+side+".dado",a,b,0,.235,.94,1.105,green)
        box("WB.wall.front."+side,a,b,0,.235,1.105,2.36,plaster)
    box("WB.wall.front.lintel",-2.35,2.35,0,.235,2.36,2.89,plaster)
    box("WB.wall.ceiling",-2.36,2.36,-4.46,.25,2.77,3.02,soffit)
    box("WB.floor.subfloor",-2.36,2.36,-4.46,.25,-.25,-.018,dark)
    plank_sets = [[] for _ in boards]
    # Full-length strip floor, occasional end joints, dark tongue visible in the reveal.
    for i in range(30):
        x = -2.10+.14*i
        y = -4.2
        end = rand.uniform(-3.5,-.67)
        for finish in (end,0):
            plank_sets[rand.randrange(len(boards))].append((x+.0008,x+.1392,y+.00085,finish-.00085,-.021,0))
            y = finish
    for i, pieces in enumerate(plank_sets):
        batch("WB.floor.boards."+str(i),pieces,boards[i],.00065)
    batch("WB.room.skirting", [(-2.102,-2.074,-4.2,0,.001,.113),
        (2.074,2.102,-4.2,0,.001,.113),(-2.10,2.10,-4.202,-4.174,.001,.113),
        (-2.10,2.10,-.025,.002,.001,.113)],green_wood,.002)
    batch("WB.room.ceiling.cornice",[(-2.106,-2.077,-4.2,0,2.71,2.775),
        (2.077,2.106,-4.2,0,2.71,2.775),(-2.10,2.10,-.025,.002,2.71,2.775)],plaster,.004)
    box("WB.sill.top",-1.61,1.90,-.118,.223,.914,.962,trim,.005)
    box("WB.sill.apron",-1.56,1.85,-.050,.003,.867,.918,trim,.003)
    # Frame rabbets and glazing putty sit in front of a thin transmission surface.
    frame_parts = [(-1.48,-1.41,.044,.161,.948,2.36),(1.71,1.78,.044,.161,.948,2.36),
                   (-1.48,1.78,.044,.161,2.295,2.36),(-1.48,1.78,.044,.161,.944,1.002)]
    for mid in (-.384,.675):
        frame_parts.append((mid-.024,mid+.024,.05,.15,.99,2.317))
    frame_parts.append((-1.425,1.727,.045,.113,1.882,1.922))
    batch("WB.window.painted.sash",frame_parts,trim,.0032)
    beading=[]
    for a,b in ((-1.41,-.408),(-.36,.651),(.699,1.71)):
        for lo,hi in ((1.002,1.882),(1.922,2.295)):
            beading.extend([(a,a+.009,.116,.134,lo,hi),
                            (b-.009,b,.116,.134,lo,hi),
                            (a,b,.116,.134,lo,lo+.009),(a,b,.116,.134,hi-.009,hi)])
    batch("WB.glass.putty.edges",beading,putty,.0015)
    # A single thin pane spanning the six lights keeps the shadow throughput uniform.
    # The two interfaces mix clear transmission and Fresnel reflection; both
    # the view and shadow rays pass through the same glazing material.
    box("WB.window.clear.glass",-1.45,1.745,.134,.136,.975,2.325,glass())
    batch("WB.window.middle.latch",[(-.065,.075,.021,.066,1.916,1.926),
          (-.033,-.010,.029,.061,1.924,1.950),(-.020,.066,.029,.053,1.942,1.951)],black,.002)
    # Bare edges appear where hands have lifted the sash and rubbed the sill.
    wear=[]
    for _ in range(70):
        x=rand.uniform(-1.54,1.76)
        extent=rand.uniform(.002,.023)*rand.uniform(.3,1)
        wear.append((x,x+extent,-.1187,-.1175,.951+rand.uniform(-.008,.002),.956))
    batch("WB.sill.worn.arris",wear,brown,.0003)
    _build_yard(rand,black)


def _build_yard(rand, iron):
    pavement = surface("Weathered yard concrete",(.13,.122,.103),(.302,.285,.244),
                       (1.5,1.2,3),.86,grain=(130,130,130),relief=.0024)
    uneven_trackway(pavement)
    joints = surface("Seams and bitumen",(.021,.024,.024),(.052,.052,.043), (40,50,31))
    steel = surface("Oxidised weigh deck",(.076,.081,.080),(.188,.193,.181),
                    (5.7,.64,2),.62,.53,grain=(90,43,111),relief=.0017)
    uneven_trackway(steel,polished=True)
    edge = surface("Scrubbed steel edges",(.143,.146,.135),(.275,.272,.246),
                   (60,12,7),.49,.66,grain=(160,29,70))
    box("WB.yard.subsurface",-95,95,-35,76,-.45,-.189,joints)
    # Kerfs run continuously beneath the steel platform. The cast curb and its
    # dark perimeter sit proud of this receiving slab by only a few millimetres.
    slabs=[]
    for x in range(-7,8):
        for y in range(-3,10):
            x0=x*3.2+.27
            y0=y*3.75+.66
            slabs.append((x0+.005,x0+3.195,y0+.005,y0+3.745,-.192,-.163))
    batch("WB.working.yard",slabs,pavement,.002)
    def deck(name,rects,m,b=.0):
        ob=batch("WB.weighdeck."+name,rects,m,b)
        ob.location=(.85,5.3,0)
        ob.rotation_euler.z=math.radians(-11.)
        return ob
    deck("socket",[(-1.425,1.425,-3.84,3.84,-.17,-.158)],joints)
    deck("cast.curb",[(-1.42,-1.374,-3.83,3.83,-.161,-.150),
                      (1.374,1.42,-3.83,3.83,-.161,-.150),(-1.37,1.37,-3.83,-3.778,-.161,-.150),
                      (-1.37,1.37,3.778,3.83,-.161,-.150)],edge,.003)
    plates=[]
    for i in range(5):
        y0=-3.75+1.5*i
        plates.append((-1.35,1.35,y0+.006,y0+1.494,-.157,-.145))
    deck("five.sections",plates,steel,.003)
    tread_marks(rand,steel)
    bolt = []
    for i in range(5):
        for y in (-3.66+1.50*i,-2.35+1.50*i):
            for x in (-1.22,1.22):
                bolt.append((x-.011,x+.011,y-.011,y+.011,-.146,-.140))
    deck("countersunk.heads",bolt,iron,.0035)
    # Removable square inspection panel and the rainwater channel beside it.
    box("WB.yard.inspection.recess",-.56,-.14,1.19,1.62,-.167,-.156,joints,.005)
    box("WB.yard.inspection.cover",-.548,-.152,1.202,1.608,-.159,-.152,steel,.004)
    batch("WB.yard.inspection.grille",[(x,x+.008,1.237,1.576,-.154,-.149)
         for x in [-.514+.044*n for n in range(8)]],edge,.002)
    _warehouse(rand,iron)


def _warehouse(rand,iron):
    mortar=surface("Warehouse mortar",(.17,.153,.123),(.295,.267,.224),(6,6,6))
    wall_staining(mortar)
    brick_base=(.26,.123,.067)
    brick_mats=[]
    stock_colours=sorted((rand.uniform(.80,1.22),rand.uniform(.94,1.09)) for _ in range(12))
    for i,(x,red) in enumerate(stock_colours):
        base=(brick_base[0]*x*red,brick_base[1]*x,brick_base[2]*x)
        brick_mats.append(surface("Kiln brick "+str(i),tuple(c*.65 for c in base),
                                  tuple(c*1.28 for c in base),(12,9,24),.82,
                                  grain=(300,210,270),relief=.0018))
        if i in (2,6,10):
            fired_pockets(brick_mats[-1])
        wall_staining(brick_mats[-1])
    pointing=surface("Lime repair beside goods door",(.237,.211,.166),(.361,.330,.266),
                     (21,13,17),.91,grain=(210,187,204),relief=.0011)
    wall_staining(pointing)
    door=surface("Weathered red goods door",(.111,.046,.033),(.246,.095,.061),
                 (130,20,3),.69,grain=(590,95,7),relief=.0013)
    lintel=surface("Sandstone lintels",(.265,.246,.201),(.38,.348,.284),(5,5,5))
    slates=[]
    for i,value in enumerate((.77,.88,1.,1.13,1.22)):
        slates.append(surface("Slate roof "+str(i),tuple(value*c for c in (.047,.046,.042)),
              tuple(value*c for c in (.108,.107,.102)),(7,12,4),.87,
              grain=(155,35,88),relief=.0020))
    slate=slates[2]
    roofshade=surface("Deep grey gutters",(.040,.046,.047),(.101,.112,.101),(16,16,4),.60,.33)
    blueglass=glass()
    panes_paint=surface("Whitewashed lower lights",(.23,.213,.168),(.435,.42,.33),(7,2,2),.64)
    store_inner=surface("Unlit goods store limewash",(.23,.211,.17),(.39,.343,.263),(2,2,2))
    casework=surface("Packing crate timber",(.095,.072,.043),(.242,.186,.107),(2,50,75),.77)
    x0,x1=-3.42,13.0
    front=12.6
    openings=[(.61,2.56,2.21),(4.53,5.79,1.86),(8.58,9.84,1.86),(-2.83,-1.78,1.87)]
    # Build actual openings with deep masonry reveals. Afternoon window reflections
    # are superimposed on the shaded racks and crates inside the warehouse.
    wall_pieces=[]
    last=x0
    for l,r,top in sorted(openings):
        if l>last:wall_pieces.append((last,l,front,front+.30,-.2,2.92))
        if l!=.61:wall_pieces.append((l,r,front,front+.30,-.2,.77))
        wall_pieces.append((l,r,front,front+.30,top,2.92));last=r
    wall_pieces.append((last,x1,front,front+.3,-.2,2.92))
    batch("WB.store.front.masonry",wall_pieces,mortar)
    batch("WB.store.inner.shell",[(x0-.02,x0+.22,front,18.97,-.19,3.43),
           (x1-.22,x1+.02,front,18.97,-.19,3.43),(x0,x1,18.60,18.95,-.2,3.50),
           (x0,x1,front+.29,18.9,2.92,2.97),(x0,x1,front,18.90,-.22,-.155)],store_inner)
    for ix,(cx,cy,z,w) in enumerate(((-2.10,15.12,-.149,1.43),(4.99,15.74,-.149,1.74),
            (5.38,15.70,.52,1.0),(8.77,16.22,-.149,1.77),(9.08,16.22,.52,1.03))):
        box("WB.store.crate."+str(ix),cx-w/2,cx+w/2,cy,cy+.70,z,z+.66,casework,.015)
        for zz in (z+.04,z+.54):
            box("WB.store.crate.rail",cx-w/2,cx+w/2,cy-.033,cy,zz,zz+.078,casework,.005)
    by_mat=[[] for _ in brick_mats]
    repointed=[]
    reveal_cuts=[(l,r,-.169 if i==0 else .77,head) for i,(l,r,head) in enumerate(openings)]
    cut_stock=random.Random(1997)
    # The dampest masonry beside the loading jamb has been raked out and
    # repointed. Follow the beds and stop at their nearest perpendicular joint.
    repaired_courses={5:(-.64,.42),6:(-.85,.53),7:(-1.06,.43),8:(-1.06,.52),
                      9:(-.84,.40),10:(-.76,.29),11:(-.40,.08)}

    def brick_face(a,b,y,top,base=-.16,cuts=()):
        h=.080; length=.229; gap=.0085
        for row in range(math.ceil((top-base)/h)):
            z=base+row*h
            pos=a-length/2 if row%2 else a
            # A head joint wanders at most 9 mm. Adjacent bricks share its
            # centre, so the variation cannot stack up into a broken bond.
            def joint(x):
                return x+.009*math.sin(31.78*x+4.63*row)*math.cos(5.97*x+row)
            while pos<b:
                lo=max(a,pos+.0045); hi=min(b,pos+length-.0045)
                if hi-lo>.024:
                    recovered=any(lo>l-.015 and hi<r+.015 and z<head and
                                 (sill<0 or z>.75) for l,r,sill,head in cuts)
                    stock=cut_stock if recovered else rand
                    lo=max(a,joint(pos)+.0045);hi=min(b,joint(pos+length)-.0045)
                    x=(lo+hi)*.5
                    bed=.0029*math.sin(x*1.64+row*.29)+.0012*math.sin(x*3.17-row)
                    zlo=z+gap*.50+bed+stock.uniform(-.001,.0015)
                    zhi=min(z+h-gap*.5+bed,top)
                    if zlo<zhi:
                        kiln=stock.randrange(len(by_mat))
                        consignment=noise.noise(Vector((x*.82,z*1.73,1.7)))
                        shade=round(5.5+(kiln-5.5)*.66+consignment*5.4)
                        face=y-stock.uniform(.004,.009)
                        repair=repaired_courses.get(row)
                        if cuts and repair and repair[0]<x<repair[1]:
                            repointed.append((joint(pos),joint(pos+length),y-.0031,y+.001,z,z+h))
                            if row in (6,7) and -.41<x<.25:
                                shade=2+kiln%4
                        course=by_mat[min(11,max(0,shade))]
                        pieces=[(lo,hi,zlo,zhi)]
                        for l,r,sill,head in cuts:
                            if hi<=l or lo>=r or zhi<=sill or zlo>=head:continue
                            # No two openings touch one brick. First keep the
                            # full-width top/bottom, then the partial jamb returns.
                            pieces=[(lo,hi,zlo,min(zhi,sill)),(lo,hi,max(zlo,head),zhi),
                                    (lo,min(hi,l),max(zlo,sill),min(zhi,head)),
                                    (max(lo,r),hi,max(zlo,sill),min(zhi,head))]
                            break
                        for left,right,bottom,cap in pieces:
                            if right-left>.0005 and cap-bottom>.0005:
                                course.append((left,right,face,y+.003,bottom,cap))
                pos+=length
    brick_face(x0,x1,front,2.91,cuts=reveal_cuts)
    # Low boundary wall ends beside the gable. The drawn horizon stays visible above it.
    box("WB.yard.boundary.masonry",-27.0,x0,front+.01,front+.27,-.24,1.34,mortar)
    brick_face(-27.0,x0,front,1.34)
    for i,b in enumerate(by_mat):
        intact,worn=[],[]
        rng=random.Random(48173+i)
        for block in b:
            l,r,_,_,s,t=block
            x=(l+r)*.5
            vulnerable=(-1.82<x<.61 and t<1.95) or (3.05<x<3.83 and t<.91) or (5.74<x<6.82 and t<.68)
            if vulnerable and r-l>.16 and t-s>.055 and rng.random()<.91:
                worn.append(block)
            else:
                intact.append(block)
        batch("WB.store.brick."+str(i),intact,brick_mats[i],.0016)
        if worn:
            worn_bricks("WB.store.brick.worn."+str(i),worn,brick_mats[i],rng)
    batch("WB.store.joint.repointed",repointed,pointing)
    box("WB.boundary.coping",-27,x0+.01,front-.045,front+.313,1.338,1.40,lintel,.012)
    door_travel=.41
    for ix,(l,r,top) in enumerate(openings):
        z0=-.169 if ix==0 else .77
        box("WB.store.lintel."+str(ix),l-.12,r+.12,front-.085,front+.02,top+.026,top+.132,lintel,.009)
        if ix==0:
            battens=[]
            for j in range(18):
                a=l+j*(r-l)/18+(door_travel if j>=9 else 0)
                battens.append((a+.0025,a+(r-l)/18-.0025,front-.095,front-.071,z0+.003,top))
            batch("WB.store.double.goods.door",battens,door,.0018)
            centre=(l+r)/2
            batch("WB.store.door.lining",[(l,centre,front-.072,front-.047,z0,top),
                  (centre+door_travel,r+door_travel,front-.072,front-.047,z0,top)],door)
            box("WB.store.door.astragal",(l+r)/2-.010,(l+r)/2+.013,front-.110,front-.090,z0,top-.009,roofshade,.002)
            box("WB.store.latch",centre+door_travel+.015,centre+door_travel+.155,front-.124,front-.099,.86,.893,iron,.003)
            # A crate in the loading bay, just inside the partly opened door.
            box("WB.store.arrivals.crate",1.88,2.65,front+.79,front+1.51,-.154,.48,casework,.009)
            for z in (-.095,.336):
                box("WB.store.arrivals.rail",1.88,2.65,front+.754,front+.79,z,z+.075,casework,.004)
            for a in (l+.20,r-.20+door_travel):
                for z in (.23,1.59):
                    box("WB.store.strap",a-.17,a+.17,front-.107,front-.09,z,z+.034,iron,.003)
        else:
            width=(r-l)/3;height=(top-z0)/3
            for a in range(3):
                for b in range(3):
                    xx=l+a*width;zz=z0+b*height
                    replacement=(ix==2 and b==0 and a in (0,1)) or (ix==3 and b==1 and a==2)
                    box("WB.store.glass."+str(ix),xx,xx+width,front+.125,front+.128,zz,zz+height,
                        panes_paint if replacement else blueglass)
            batch("WB.store.mullions."+str(ix),[(xx-.013,xx+.013,front+.08,front+.126,z0,top)
                 for xx in (l,l+width,l+2*width,r)]+[(l,r,front+.08,front+.126,zz-.013,zz+.013)
                 for zz in (z0,z0+height,z0+2*height,top)],roofshade,.003)
            box("WB.store.sill."+str(ix),l-.07,r+.07,front-.15,front+.01,z0-.068,z0,lintel,.005)
    # A low pitched slate roof capped with overlapping courses. The near and far
    # roof skins meet at a substantial ridge. No roof geometry above the office opening.
    roof_ob=box("WB.store.roof.front",x0-.23,x1+.22,-1.75,1.75,-.064,.0,slate)
    roof_ob.rotation_euler.x=math.radians(20)
    roof_ob.location=(0,14.04,3.44)
    roof_back=box("WB.store.roof.far",x0-.23,x1+.22,-1.75,1.75,-.060,0,slate)
    roof_back.rotation_euler.x=-math.radians(20);roof_back.location=(0,17.31,3.44)
    tiles=[[] for _ in slates]
    for row in range(10):
        y=-1.75+row*.35; x=x0-.23-.17*(row%2)
        while x<x1+.22:
            start=max(x,x0-.23); end=min(x+.341,x1+.22)
            if end>start+.01: tiles[rand.randrange(len(tiles))].append((start,end,y,y+.358,.001,.014+.004*rand.random()))
            x+=.345
    for i,arr in enumerate(tiles):
        tiles_ob=batch("WB.store.slate.courses."+str(i),arr,slates[i],.0018)
        tiles_ob.rotation_euler.x=roof_ob.rotation_euler.x;tiles_ob.location=roof_ob.location
    box("WB.store.gutter",x0-.24,x1+.23,12.34,12.44,2.79,2.88,roofshade,.022)
    for x in (x0+.20,6.61,12.84):
        box("WB.store.downpipe",x-.045,x+.045,front-.146,front-.069,-.152,2.87,roofshade,.027)
        box("WB.store.rain.hopper",x-.096,x+.096,front-.237,front-.053,2.60,2.79,iron,.025)
        for z in (.28,1.12,2.09):box("WB.store.pipe.collar",x-.055,x+.055,front-.16,front-.054,z,z+.026,iron,.008)
    # Mounting plate, stay roller and the guide for the paired goods doors.
    box("WB.store.loading.track",.28,3.55,front-.159,front-.112,2.167,2.206,iron,.004)
    for x in (.78,1.34,1.80+door_travel,2.38+door_travel):
        box("WB.store.track.hanger",x-.029,x+.029,front-.175,front-.118,2.007,2.23,iron,.007)
        box("WB.store.track.fastener",x-.012,x+.012,front-.181,front-.173,2.025,2.045,roofshade,.006)
    box("WB.store.lock.plate",1.62+door_travel,1.696+door_travel,front-.143,front-.111,.82,.94,iron,.008)
    box("WB.store.lock.escutcheon",1.64+door_travel,1.675+door_travel,front-.157,front-.140,.835,.899,roofshade,.007)
    # Three sandstone flags. The middle one has been turned over and set
    # slightly lower; its rounded nosing catches less low-angle daylight.
    for i,(left,right,nosing,level) in enumerate(((.41,1.104,.42,-.091),
            (1.112,1.912,.402,-.104),(1.92,2.72,.415,-.094))):
        box("WB.store.buff.threshold."+str(i),left,right,front-nosing,front+.03,-.164,level,
            lintel,.014 if i==1 else .008)
    for x in (-.92,7.93):
        box("WB.store.stack",x-.15,x+.16,16.03,16.42,3.55,4.57,brick_mats[3])
        box("WB.store.stack.cap",x-.174,x+.181,16.00,16.45,4.53,4.60,lintel,.006)
        box("WB.store.stack.pot",x-.098,x+.104,16.105,16.346,4.59,4.79,brick_mats[8],.024)
    _verge_and_trees(rand,front)


def _verge_and_trees(rand,front):
    foliage=[surface("Yard foliage "+str(i),tuple(s*v for v in (.037,.046,.021)),
             tuple(s*v for v in (.094,.105,.045)),(4,4,5),.89)
             for i,s in enumerate((.73,1.,1.18))]
    bark=surface("Distant bark",(.064,.05,.035),(.122,.103,.077),(30,34,2),.88)
    verts=[];faces=[];index=[]
    def tri(a,b,c,slot):
        k=len(verts);verts.extend((a,b,c));faces.append((k,k+1,k+2));index.append(slot)
    # Sparse tufts along the joint between the loading yard and the building.
    for start in (-3.5,-2.0,-.30,2.94,3.51,7.40):
        for _ in range(rand.randint(15,36)):
            x=start+rand.gauss(0,.13);y=front-rand.uniform(.045,.13);z=-.164
            h=rand.uniform(.04,.14)
            tri((x-.003,y,z),(x+.003,y+.002,z),(x+rand.uniform(-.045,.045),y+rand.uniform(-.03,.03),z+h),
                rand.randrange(3))
    # The distant tree line breaks the flat top of the boundary wall. Sparse
    # small leaves show sky between the branches, rather than a solid canopy.
    def branch(start,heading,length,width,depth):
        tip=start+heading*length
        n=Vector((heading.z,.13,-heading.x)).normalized()*width
        m=heading.cross(n).normalized()*width
        k=len(verts)
        for p,r in ((start,1.),(tip,.60)):
            for v in (n,m,-n,-m):verts.append(p+v*r)
        for j in range(4):
            faces.append((k+j,k+(j+1)%4,k+4+(j+1)%4,k+4+j));index.append(3)
        if depth>0:
            for j in range(3):
                rot=rand.uniform(.12,.75)
                da=Vector((rand.uniform(-1,1),rand.uniform(-1,1),rand.uniform(-.40,.60)))
                vec=(heading*(1-rot)+da*rot).normalized()
                branch(tip,vec,length*rand.uniform(.58,.80),width*.51,depth-1)
        elif rand.random()<.76:
            for _ in range(14):
                p=tip+Vector((rand.uniform(-.30,.30),rand.uniform(-.29,.29),rand.uniform(-.25,.24)))
                w=rand.uniform(.023,.080)
                tri(p+Vector((-w,0,0)),p+Vector((w,.018,.003)),p+Vector((0,.023,1.7*w)),rand.randrange(3))
    for x,y,h in [(-12.0,23,2.05),(-9.4,20.5,2.2),(-6.48,22,2.58),(-4.23,26,1.91),(-16.4,20.4,2.1),(18.2,23.6,2.3)]:
        branch(Vector((x,y,-.18)),Vector((rand.uniform(-.14,.14),.04,.99)).normalized(),h,.13,4)
        for heading in (-1,1):
            branch(Vector((x,y,.65*h)),Vector((heading*rand.uniform(.40,.65),rand.uniform(-.25,.25),.67)).normalized(),
                   h*.7,.063,3)
    mesh=bpy.data.meshes.new("Goods yard verge");mesh.from_pydata(verts,[],faces)
    for material in [*foliage,bark]:mesh.materials.append(material)
    mesh.polygons.foreach_set("material_index",index)
    obj=bpy.data.objects.new("WB.yard.verge.and.treeline",mesh);bpy.context.collection.objects.link(obj)
