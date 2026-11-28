"""Localized window and workwear finishes on the approved weighbridge layout, in metres."""
import math
from random import Random

import bpy
from mathutils import Vector


class Surface:
    """Build a Principled material with explicit, bake-safe coordinate sources."""

    def __init__(self, name):
        self.material = bpy.data.materials.new(name)
        self.material.use_nodes = True
        self.tree = self.material.node_tree
        self.bsdf = self.tree.nodes.get('Principled BSDF')

    def node(self, kind, label):
        node = self.tree.nodes.new(kind)
        node.label = label
        return node

    def put(self, value, socket):
        if isinstance(value, bpy.types.NodeSocket):
            self.tree.links.new(value, socket)
        else:
            socket.default_value = value

    def math(self, operation, a, b=0):
        node = self.node('ShaderNodeMath', operation)
        node.operation = operation
        self.put(a, node.inputs[0])
        self.put(b, node.inputs[1])
        return node.outputs[0]

    def ramp(self, source, stops, label):
        node = self.node('ShaderNodeValToRGB', label)
        self.put(source, node.inputs[0])
        ramp = node.color_ramp
        for i, (t, colour) in enumerate(stops):
            element = ramp.elements[i] if i < 2 else ramp.elements.new(t)
            element.position = t
            if isinstance(colour, (int, float)):
                colour = (colour, colour, colour)
            element.color = (*colour, 1)
        ramp.interpolation = 'EASE'
        return node.outputs[0]

    def noise(self, coord, scale, detail, label):
        stretch = self.node('ShaderNodeVectorMath', label + ' / metres')
        stretch.operation = 'MULTIPLY'
        self.put(coord, stretch.inputs[0])
        self.put(scale, stretch.inputs[1])
        noise = self.node('ShaderNodeTexNoise', label)
        self.put(stretch.outputs[0], noise.inputs['Vector'])
        noise.inputs['Scale'].default_value = 1
        noise.inputs['Detail'].default_value = detail
        return noise.outputs['Fac']

    def mix(self, factor, a, b, label):
        mix = self.node('ShaderNodeMixRGB', label)
        for i, value in enumerate((factor, a, b)):
            self.put(value, mix.inputs[i])
        return mix.outputs[0]


def window_board():
    mat = Surface('Study / hand-worn painted deal')
    geo = mat.node('ShaderNodeNewGeometry', 'Room coordinates')
    pos = geo.outputs['Position']
    xyz = mat.node('ShaderNodeSeparateXYZ', 'Along board, into opening, height')
    mat.put(pos, xyz.inputs[0])
    x,y,z = xyz.outputs
    op = mat.math
    # Distance to the *upper front arris*, continuous over its actual rounded profile.
    below = op('MAXIMUM', 0, op('SUBTRACT', .962, z))
    behind = op('MAXIMUM', 0, op('ADD', .118, y))
    dist = op('ADD', below, behind)
    along = op('DIVIDE', op('ADD', 1.61, x), 3.51)
    handling = mat.ramp(along, [
        (0,.14),(1,.13),(.12,.72),(.20,.12),(.29,.32),(.36,.95),(.43,.18),
        (.52,.58),(.55,.20),(.63,.14),(.71,.89),(.77,.32),(.82,.69),(.91,.11),
    ], 'Working lengths of the ledge')
    grain = mat.noise(pos, (14,328,301), 3, 'Long annual grain in exposed wood')
    chip = mat.noise(pos, (35,168,181), 3.5, 'Islands of old paint')
    micro = mat.noise(pos, (131,720,670), 2, 'Broken margins of flakes')
    wash = mat.noise(pos, (2.9,11,13), 4, 'Uneven oil paint')
    contact = op('SUBTRACT', op('ADD', op('MULTIPLY', handling,.54),
                                 op('ADD', op('MULTIPLY',chip,.70),op('MULTIPLY',micro,.27))),
                 op('MULTIPLY', dist, 14.5))
    primer = mat.ramp(contact, [(.509,0),(.555,1)], 'Thin old buff primer around a loss')
    timber = mat.ramp(contact, [(.557,0),(.604,1)], 'Old grain exposed through the primer')
    paint = mat.ramp(wash, [(.22,(.072,.102,.078)),(.77,(.165,.198,.141))], 'Grey sage paint')
    under = mat.ramp(grain, [(.26,(.146,.119,.077)),(.76,(.294,.236,.136))], 'Lead-coloured undercoat')
    wood = mat.ramp(grain, [(.20,(.065,.045,.030)),(.79,(.270,.187,.100))], 'Weathered pine fibres')
    base = mat.mix(primer,paint,under,'Remnant primer')
    mat.put(mat.mix(timber,base,wood,'Flaked edge'),mat.bsdf.inputs['Base Color'])
    # The working band is burnished on paint; bare fibres scatter light again.
    polish = op('MULTIPLY', handling,
                mat.ramp(op('MULTIPLY',dist,10),[(.08,1),(.65,0)],'Palm contact on the top'))
    rough = op('ADD', op('SUBTRACT',.59,op('MULTIPLY',.24,polish)), op('MULTIPLY',.22,timber))
    mat.put(rough, mat.bsdf.inputs['Roughness'])
    paint_height = op('SUBTRACT', 1., op('MULTIPLY',.88,timber))
    height = op('ADD', paint_height, op('ADD',op('MULTIPLY',.19,grain),op('MULTIPLY',.07,micro)))
    relief = mat.node('ShaderNodeBump', 'Paint above exposed fibres')
    relief.inputs['Strength'].default_value=.53
    relief.inputs['Distance'].default_value=.00055
    mat.put(height, relief.inputs['Height'])
    mat.put(relief.outputs[0], mat.bsdf.inputs['Normal'])
    return mat.material


def shape_sill(sill):
    # The free edge has a few shallow knocks. It retains a continuous bullnose
    # between the damaged stretches. There are no floating chip decals.
    coords,faces=[],[]
    knocks=[(-1.20,.082,.0018),(-.383,.036,.0030),(-.285,.065,.0042),
            (.185,.089,.0028),(.886,.113,.0052),(1.245,.058,.0022)]
    sections=180
    for i in range(sections+1):
        x=-1.61+3.51*i/sections
        wear=sum(depth*math.exp(-((x-centre)/width)**2)
                 for centre,width,depth in knocks)
        wear*=1+.20*math.sin(154*x)+.095*math.cos(283*x)
        radius = .0038 + wear*.87
        front, top = -.118+wear, .962
        ring=[(.223,top)]
        for j in range(8):
            a=math.pi*j/14
            ring.append((front+radius-radius*math.sin(a),top-radius+radius*math.cos(a)))
        ring += [(front,.9175),(front+.001,.9153),(front+.0034,.914),(.223,.914)]
        coords.extend((x,y,z) for y,z in ring)
    stride=len(ring)
    for i in range(sections):
        for j in range(stride):
            a=i*stride+j
            b=i*stride+(j+1)%stride
            faces.append((a,b,b+stride,a+stride))
    faces += [tuple(reversed(range(stride))),tuple(range(sections*stride,(sections+1)*stride))]
    original=sill.data
    mesh=bpy.data.meshes.new('Continuous worn bullnose')
    mesh.from_pydata(coords,[],faces)
    mesh.update()
    sill.data=mesh
    sill.modifiers.clear()
    if not original.users:
        bpy.data.meshes.remove(original)
    for polygon in mesh.polygons[:-2]:
        polygon.use_smooth = (1 <= polygon.index%stride <= 7)


def lower_sash(obj):
    # Pigment is left on most of the sash. Accumulation follows the horizontal
    # glazing rebate and the feet of the mullions; there is no repeated chip motif.
    mat=Surface('Study / linseed sash paint')
    pos=mat.node('ShaderNodeNewGeometry','Room coordinates').outputs['Position']
    parts=mat.node('ShaderNodeSeparateXYZ','Sash height')
    mat.put(pos,parts.inputs[0])
    x,_,z=parts.outputs
    stain=mat.noise(pos,(19,48,23),4,'Small tide marks')
    brush=mat.noise(pos,(125,69,8),2.8,'Brush marks in old oil paint')
    base=mat.ramp(brush,[(.15,(.255,.245,.191)),(.83,(.401,.394,.305))],'Warm grey sash')
    dirt=mat.ramp(stain,[(.25,(.098,.092,.065)),(.74,(.173,.155,.102))],'Grey dust at rebate')
    base_height=mat.math('MAXIMUM',0,mat.math('SUBTRACT',z,.979))
    feet=mat.ramp(mat.math('MULTIPLY',base_height,8),[(.05,.78),(.65,0)],'Lower rail and mullion feet')
    gather=mat.math('MULTIPLY',feet,mat.ramp(stain,[(.28,.12),(.74,.85)],'Settled dust'))
    mat.put(mat.mix(gather,base,dirt,'Local dust and old paint'),mat.bsdf.inputs['Base Color'])
    mat.bsdf.inputs['Roughness'].default_value=.62
    bump=mat.node('ShaderNodeBump','Brush ridges')
    bump.inputs['Distance'].default_value=.00042
    bump.inputs['Strength'].default_value=.31
    mat.put(brush,bump.inputs['Height'])
    mat.put(bump.outputs[0],mat.bsdf.inputs['Normal'])
    obj.data.materials[0] = mat.material


def cotton(name, cuff=False):
    mat=Surface(name)
    weave=mat.node('ShaderNodeUVMap','Original twill direction')
    weave.uv_map='DrillStock'
    src=mat.node('ShaderNodeTexImage','Woven cotton stock')
    src.image=bpy.data.images['lamp-workcloth.webp']
    mat.put(weave.outputs['UV'],src.inputs['Vector'])
    # The source scan supplies yarn-level luminance. The new dye and abrasion
    # control colour separately so contact marks follow this particular garment.
    yarn=mat.node('ShaderNodeRGBToBW','Density of the weave')
    mat.put(src.outputs['Color'],yarn.inputs[0])
    dye=mat.ramp(yarn.outputs[0],[(.035,(.096,.151,.246)),(.41,(.35,.46,.64)),
                                 (.15,(.213,.308,.458))],'Indigo on the yarns')
    faded=mat.ramp(yarn.outputs[0],[(.035,(.28,.38,.49)),(.41,(.67,.71,.74)),
                                   (.15,(.48,.57,.64))],'Faded raised yarns')
    friction=mat.node('ShaderNodeAttribute','Handling and rubbing at cuff or shoulder')
    friction.attribute_name='DrillFriction'
    nap=mat.noise(weave.outputs['UV'],(29,39,1),2.5,'Pilled and rubbed nap')
    amount=mat.math('MULTIPLY',friction.outputs['Fac'],
                    mat.ramp(nap,[(.20,.49),(.76,1)],'Broken edge to abrasion'))
    mat.put(mat.mix(amount,dye,faded,'Local fade'),mat.bsdf.inputs['Base Color'])
    mat.bsdf.inputs['Roughness'].default_value=.86 if cuff else .90
    mat.bsdf.inputs['Sheen Weight'].default_value=.56
    mat.bsdf.inputs['Sheen Roughness'].default_value=.67
    ridge=mat.node('ShaderNodeBump','Cotton twill ridge')
    ridge.inputs['Distance'].default_value=.00043
    ridge.inputs['Strength'].default_value=.30
    mat.put(yarn.outputs[0],ridge.inputs['Height'])
    mat.put(ridge.outputs[0],mat.bsdf.inputs['Normal'])
    return mat.material


def friction_attr(mesh,values):
    attr=mesh.attributes.get('DrillFriction') or mesh.attributes.new('DrillFriction','FLOAT','POINT')
    attr.data.foreach_set('value',values)


def catmull(a,b,c,d,t):
    return .5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t*t*t)


def cut_sleeve(outer,old_binding,cloth,band,thread,raw,seed):
    # Interpolate the fitted shoulder/elbow stations. Replacing the open 5-ring
    # sleeve with a continuous turn-back prevents a dark cut edge at the cuff.
    source=[[v.co.copy() for v in outer.data.vertices[i:i+18]] for i in range(0,90,18)]
    assert len(outer.data.vertices)==90

    def section(t,u):
        t=max(0,min(1,t))
        j=min(3,int(t*4)); k=math.floor(u*18); fraction=u*18-k
        along=[]
        for h in (max(j-1,0),j,j+1,min(j+2,4)):
            along.append(catmull(*(source[h][(k+n)%18] for n in (-1,0,1,2)),fraction))
        p=catmull(*along,t*4-j)
        means=[sum(source[h],Vector())/18 for h in (max(j-1,0),j,j+1,min(j+2,4))]
        centre=catmull(*means,t*4-j)
        radial=Vector((p.x-centre.x,p.y-centre.y,0)).normalized()
        # The outer corner of one cuff has turned back on itself. A shallow
        # up-facing lip catches spill from the real window at this backlit angle.
        # The opposite, protected half is still hanging straight down.
        turn=max(0,(t-.917)/.083)
        sector=(.5+.5*math.cos(math.tau*(u-.78)))**3
        amount=sector*(1 if seed==131 else .58)
        p+=radial*(.016*amount*turn**1.7)
        p.z+=.022*amount*turn**2.5
        # One narrow raised seam and the rolled double hem stand above the worn band.
        ridge=.00115*math.exp(-((t-.917)/.008)**2)+.00087*math.exp(-((t-.988)/.008)**2)
        return p+ridge*radial,radial

    rings=[(i/19,0,0) for i in range(18)]
    rings += [(t,dr,dz) for t,dr,dz in [(.904,0,0),(.914,0,0),(.921,0,0),(.934,0,0),
              (.963,0,0),(.981,0,0),(.989,0,0),(.998,0,0),(1,-.0005,0),(1,-.0018,.0007),
              (1,-.0025,.0021),(.988,-.0025,0),(.950,-.0023,0)]]
    count=56
    points=[];faces=[];wear=[]
    for t,dr,dz in rings:
        for i in range(count):
            u=i/count
            p,radial=section(t,u)
            points.append(p+dr*radial+Vector((0,0,dz)))
            elbow=math.exp(-((t-.55)/.185)**2)*(.5+.5*math.cos(2*math.pi*(u-.68)))**2
            cuff=min(1,max(0,(t-.885)/.108))
            edge=.5+.5*math.sin(u*math.tau*2+seed*.05)
            wear.append(.055+.34*elbow+cuff*(.40+.49*edge))
    for j in range(len(rings)-1):
        for i in range(count):
            k=(i+1)%count
            faces.append((j*count+i,(j+1)*count+i,(j+1)*count+k,j*count+k))
    mesh=bpy.data.meshes.new('Cut and turned cotton sleeve')
    mesh.from_pydata(points,[],faces)
    mesh.update()
    mesh.materials.append(cloth)
    mesh.materials.append(band)
    uv=mesh.uv_layers.new(name='DrillStock')
    for poly in mesh.polygons:
        j,i=divmod(poly.index,count)
        poly.material_index=int(rings[j][0]>=.914)
        poly.use_smooth=True
        for index,(column,row) in zip(poly.loop_indices,((i,j),(i,j+1),(i+1,j+1),(i+1,j))):
            u=column/count
            t=rings[row][0]
            uv.data[index].uv=(u*1.13+.11*t,t*2.96+.16*u)
    friction_attr(mesh,wear)
    original=outer.data
    outer.data=mesh
    outer.modifiers.clear()
    if not original.users:
        bpy.data.meshes.remove(original)
    outer['detail_receiver']='cloth'
    bpy.data.objects.remove(old_binding,do_unlink=True)

    rng=Random(seed)
    def add_paths(name, paths, material, radius):
        curve=bpy.data.curves.new(name,'CURVE')
        curve.dimensions='3D'
        curve.resolution_u=1
        curve.bevel_depth=radius
        curve.bevel_resolution=0
        for path in paths:
            spline=curve.splines.new('POLY')
            spline.points.add(len(path)-1)
            for pt,(p,r) in zip(spline.points,path):
                pt.co=(*p,1);pt.radius=r
        ob=bpy.data.objects.new(name,curve)
        outer.users_collection[0].objects.link(ob)
        ob.matrix_world=outer.matrix_world.copy()
        ob.data.materials.append(material)
        ob['detail_receiver']='threads'

    stitches=[]
    for row,(height,number) in enumerate(((.925,55),(.981,49))):
        for i in range(number):
            u=(i+row*.38+rng.uniform(-.07,.07))/number
            stitch=[]
            for f,rad in ((0,.56),(.32,1),(.72,.9),(1,.49)):
                p,n=section(height+.0007*math.sin(i*.71),u+.62*f/number)
                stitch.append((p+n*(.00027+.00029*math.sin(f*math.pi)),rad))
            stitches.append(stitch)
    add_paths('Detail / cuff lockstitch',stitches,thread,.00027)
    # A run of short uneven darning stitches crosses the frayed fold on the
    # outward side. The stitch bed follows the real sleeve surface at every point.
    mend=[]
    for i in range(11):
        u=.755+i*.011
        extent=.017*(.45+.55*math.sin((i+1)*math.pi/12))
        path=[]
        for f,r in ((0,.43),(.23,.83),(.62,1),(1,.49)):
            p,n=section(.962+(f-.5)*extent,u+.008*f)
            path.append((p+n*(.00015+.00045*math.sin(math.pi*f)),r))
        mend.append(path)
    add_paths('Detail / cuff hand darning',mend,raw,.00032)
    lint=[]
    for centre in (.11,.38,.82):
        for i in range(rng.randint(6,10)):
            u=centre+rng.uniform(-.035,.035)
            p,n=section(1,u)
            drop=rng.uniform(.0012,.0047)
            sideways=Vector((-n.y,n.x,0))*rng.uniform(-.0015,.0015)
            lint.append([(p,1),(p+n*.0005+sideways*.6+Vector((0,0,-drop*.53)),.78),
                         (p+n*.0002+sideways+Vector((0,0,-drop)),.16)])
    add_paths('Detail / cuff broken yarn ends',lint,raw,.00024)


def refine_cuff_and_sill(scene):
    sill=scene.objects['WB.sill.top']
    if sill.get('detail_receiver')=='sill':
        return
    old=scene.objects['WB.sill.worn.arris']
    bpy.data.objects.remove(old,do_unlink=True)
    shape_sill(sill)
    board=window_board()
    sill.data.materials.append(board)
    apron=scene.objects['WB.sill.apron']
    apron.data.materials[0]=board
    sill['detail_receiver']=apron['detail_receiver']='sill'
    lower_sash(scene.objects['WB.window.painted.sash'])

    cloth=cotton('Study / indigo cotton drill')
    band=cotton('Study / rolled cotton cuffs',True)
    for ob in list(scene.objects):
        if ob.name.startswith(('Indigo drill jacket','Folded collar point','Jacket patch pocket')):
            ob.data.materials[0]=cloth
            ob.data.uv_layers.active.name='DrillStock'
            if ob.name.startswith('Indigo'):
                # v runs from the skirt over the shoulder; the shoulder and bottom
                # hem rub more than the protected centre of the back.
                values=[]
                for vertex in ob.data.vertices:
                    row,col=divmod(vertex.index,37)
                    u,v=col/36,row/50
                    shoulder=.32*math.exp(-((v-.585)/.125)**2-((u-.31)/.36)**2)
                    hem=.22*math.exp(-(v/.037)**2)*(.69+.31*math.sin(17*u))
                    values.append(.035+shoulder+hem)
            elif ob.name.startswith('Jacket patch pocket'):
                values=[.065+.21*(v.index//13/8)**4 for v in ob.data.vertices]
            else:
                values=[.17,.12,.27,.37,.13]
            friction_attr(ob.data,values)
            ob['detail_receiver']='cloth'
        if ob.name.startswith(('Hem and yoke stitching','Collar top-stitch','Patch pocket edge',
                               'Dark horn jacket button')):
            ob['detail_receiver']='threads'
    seams=Surface('Study / faded twill stitching')
    seams.bsdf.inputs['Base Color'].default_value=(.325,.383,.458,1)
    seams.bsdf.inputs['Roughness'].default_value=.87
    seams.bsdf.inputs['Sheen Weight'].default_value=.51
    thread=seams.material
    for piece in scene.objects:
        if piece.name.startswith(('Hem and yoke stitching','Collar top-stitch','Patch pocket edge')):
            piece.data.materials[0]=thread
    raw=Surface('Study / exposed dull cotton ends')
    raw.bsdf.inputs['Base Color'].default_value=(.54,.58,.56,1)
    raw.bsdf.inputs['Roughness'].default_value=.91
    raw.bsdf.inputs['Sheen Weight'].default_value=.51
    for sleeve,binding,seed in [('Hanging sleeve','Turned cuff',91),
                                ('Study.coat.near.sleeve','Study.coat.near.cuff',131)]:
        cut_sleeve(scene.objects[sleeve],scene.objects[binding],cloth,band,thread,raw.material,seed)
    bpy.context.view_layer.update()
