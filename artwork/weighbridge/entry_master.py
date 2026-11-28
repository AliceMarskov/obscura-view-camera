"""Build the side entrance, continuous moulding and worn floor in the packed office.

blender -b rear-bay.blend -P entry_master.py -- floor-textures output.blend
"""
import math
import sys
from pathlib import Path
from random import Random
import bpy
import bmesh
from mathutils import Vector

sys.path.insert(0,str(Path(__file__).resolve().parent))
from room import batch, box, surface
from fittings import Frame
from floor_wear import WIDTH, DEPTH, BOARD, planks


def remove(parts):
    for obj in list(bpy.context.scene.objects):
        if obj.name.startswith(parts):
            bpy.data.objects.remove(obj,do_unlink=True)


def floor_material(folder):
    m=bpy.data.materials.new('Foot-worn pine, measured floor coordinates')
    m.use_nodes=True
    nd=m.node_tree.nodes; link=m.node_tree.links.new
    bsdf=nd.get('Principled BSDF')
    pt=nd.new('ShaderNodeNewGeometry').outputs['Position']
    scale=nd.new('ShaderNodeVectorMath');scale.operation='MULTIPLY'
    link(pt,scale.inputs[0]);scale.inputs[1].default_value=(1/WIDTH,1/DEPTH,0)
    origin=nd.new('ShaderNodeVectorMath');origin.operation='ADD'
    origin.inputs[1].default_value=(.5,1,0);link(scale.outputs[0],origin.inputs[0])
    def image(file,space):
        s=nd.new('ShaderNodeTexImage');s.image=bpy.data.images.load(str(folder/file),check_existing=True)
        s.image.colorspace_settings.name=space;s.extension='EXTEND'
        link(origin.outputs[0],s.inputs['Vector'])
        return s.outputs['Color']
    link(image('boards-color.png','sRGB'),bsdf.inputs['Base Color'])
    sep=nd.new('ShaderNodeSeparateColor');link(image('boards-relief.png','Non-Color'),sep.inputs[0])
    link(sep.outputs['Red'],bsdf.inputs['Roughness'])
    bump=nd.new('ShaderNodeBump');bump.inputs['Strength'].default_value=.21
    bump.inputs['Distance'].default_value=.00055;link(sep.outputs['Green'],bump.inputs['Height'])
    link(bump.outputs[0],bsdf.inputs['Normal']);bsdf.inputs['Specular IOR Level'].default_value=.24
    return m


def cornice(material):
    # One closed, mitered section around all four corners. Its UV runs along
    # the actual moulded profile, including the lip seen from below.
    section=[(-.006,2.778),(.053,2.778),(.053,2.758),(.051,2.753),
             (.044,2.751),(.038,2.745),(.033,2.737),(.032,2.730),
             (.031,2.722),(.026,2.718),(.020,2.717),(.018,2.705),(-.006,2.705)]
    vertices=[]
    for r,z in section:
        vertices.extend([(-2.1+r,-r,z),(2.1-r,-r,z),(2.1-r,-DEPTH+r,z),(-2.1+r,-DEPTH+r,z)])
    faces=[];lengths=[0.]
    for k,p in enumerate(section):
        q=section[(k+1)%len(section)]
        lengths.append(lengths[-1]+math.dist(p,q))
        for s in range(4):
            n=(s+1)%4;j=(k+1)%len(section)
            faces.append((k*4+s,k*4+n,j*4+n,j*4+s))
    mesh=bpy.data.meshes.new('Mitred ogee');mesh.from_pydata(vertices,[],faces);mesh.update()
    ob=bpy.data.objects.new('Office.continuous.cornice',mesh);bpy.context.collection.objects.link(ob)
    mesh.materials.append(material)
    uv=mesh.uv_layers.new(name='BakedRadiance')
    for face in mesh.polygons:
        k,s=divmod(face.index,4)
        lo=(s+.035+lengths[k]/lengths[-1]*.93)/4
        hi=(s+.035+lengths[k+1]/lengths[-1]*.93)/4
        for i,p in zip(face.loop_indices,[(.005,lo),(.995,lo),(.995,hi),(.005,hi)]):uv.data[i].uv=p
    bm=bmesh.new();bm.from_mesh(mesh)
    bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces));bm.to_mesh(mesh);bm.free()
    return ob


def model(scene,folder):
    if not scene.get('rear_bay_m') or scene.get('daylight_entry'):
        raise ValueError('Open the previous, continuous-wall office master')
    mat=bpy.data.materials
    paint=mat['WB.Dull jade enamel'];plaster=mat['WB.Chalked limewash']
    wood=mat['WB.Green painted mouldings'];soffit=mat['WB.Ceiling lime']
    subfloor=scene.objects['WB.floor.subfloor'].data.materials[0]
    remove(('WB.floor.','Bay.floorboard','Bay.WB.wall.ceiling','Bay.WB.floor.subfloor',
            'WB.wall.ceiling','WB.room.ceiling.cornice','Bay.cornice','Bay.skirting','WB.wall.east.'))
    box('Office.subfloor',-2.36,2.36,-DEPTH-.26,.25,-.25,-.018,subfloor)
    box('Office.ceiling',-2.36,2.36,-DEPTH-.26,.25,2.77,3.02,soffit)
    floor=floor_material(folder)
    pieces=[(-2.1+i*BOARD+.0007,-2.1+(i+1)*BOARD-.0007,-end+.0008,-start-.0008,-.021,0.)
            for i,start,end in planks()]
    batch('Office.floor.boards',pieces,floor,.00055)
    cornice(plaster)
    # A side passage borrows light through the open door. The outer envelope is
    # closed on every side. The real entrance pupil stays at its surveyed tripod.
    near,far=-2.25,-1.20
    head=2.125
    for band,low,high,material in [('lower',-.24,1.105,paint),('upper',1.105,2.89,plaster)]:
        parts=[(2.10,2.35,-DEPTH-.24,near,low,high),(2.10,2.35,far,.24,low,high)]
        if high>head:parts.append((2.10,2.35,near,far,head,high))
        batch('WB.wall.east.'+band,parts,material)
    skirting=[(-2.102,-2.074,-DEPTH,0,.001,.113),
              (2.074,2.102,-DEPTH,near-.035,.001,.113),(2.074,2.102,far+.035,0,.001,.113),
              (-2.10,-.74,-DEPTH-.002,-DEPTH+.026,.001,.113),(.49,2.1,-DEPTH-.002,-DEPTH+.026,.001,.113),
              (-2.10,2.1,-.025,.002,.001,.113)]
    batch('Office.skirting',skirting,wood,.0025)
    for name,z0,z1,material in [('dado',-.09,1.105,paint),('lime',1.105,2.52,plaster)]:
        parts=[(3.37,3.53,-3.35,-.61,z0,z1),(2.33,3.41,-.76,-.61,z0,z1)]
        if name=='dado':parts.append((2.33,3.41,-3.35,-3.18,z0,z1))
        else:
            # This small fanlight faces away from the sun. It admits diffuse
            # outdoor light to the far key rail while the front sash casts the
            # single direct pattern across the writing desk.
            parts.extend([(2.33,3.41,-3.35,-3.18,z0,1.74),(2.33,3.41,-3.35,-3.18,2.37,z1),
                          (2.33,2.46,-3.35,-3.18,1.74,2.37),(3.25,3.41,-3.35,-3.18,1.74,2.37)])
        batch('Entry.passage.'+name,parts,material)
    batch('Entry.passage.fanlight',[(2.46,2.493,-3.30,-3.23,1.74,2.37),(3.217,3.25,-3.30,-3.23,1.74,2.37),
          (2.493,3.217,-3.30,-3.23,1.74,1.779),(2.493,3.217,-3.30,-3.23,2.331,2.37)],wood,.003)
    box('Entry.fanlight.glass',2.493,3.217,-3.28,-3.278,1.779,2.331,mat['WB.Clear single glazing'])
    box('Entry.passage.ceiling',2.33,3.53,-3.35,-.61,2.45,2.61,soffit)
    stone=surface('Worn passage flags',(.094,.087,.073),(.222,.204,.16),(12,12,6),.83,
                  grain=(260,260,103),relief=.001)
    box('Entry.passage.bedding',2.29,3.53,-3.35,-.61,-.23,-.018,subfloor)
    for i in range(5):
        a=-3.32+i*.544
        for j in range(2):
            x=2.31+j*.59
            box('Entry.passage.flag',x+.0018,x+.589,a+.002,a+.542,-.037,-.009,stone,.0012)
    frame_paint=surface('Rubbed petrol-green door paint',(.084,.105,.083),(.171,.191,.149),
                        (25,25,4),.57,grain=(340,340,65),relief=.00039)
    insert_paint=surface('Recessed door panel',(.091,.113,.092),(.184,.203,.160),
                         (49,49,3.5),.66,grain=(320,320,77),relief=.00052)
    brass=mat['weigh.oxidised brass'];iron=mat['WB.Blued lock hardware'];oak=mat['weigh.vertical oak']
    batch('Entry.passage.skirting',[(2.35,3.371,-.791,-.752,-.009,.102),
            (3.345,3.379,-3.18,-.76,-.009,.102),(2.35,3.37,-3.19,-3.158,-.009,.102)],wood,.003)
    # Through the glass the key rail is on the far return of the passage.
    # A few centimetres of separation are enough for the hooks' contact shadows.
    rack=Frame(2.825,-.768)
    rack.box('Entry.passage.key.rail',(0,-.016,1.59),(.52,.032,.092),oak,.005)
    for x in (-.187,0,.187):
        rack.tube('Entry.passage.bracket',(x,-.033,1.584),(x,-.076,1.591),.005,brass,16)
        rack.tube('Entry.passage.bracket',(x,-.076,1.591),(x,-.083,1.610),.005,brass,16)
    for cx,drop,twist in [(-.187,.087,.23),(.187,.112,-.39)]:
        ox,oy=cx,-.070
        def bow(radius,height,z0,metal):
            coords=[(ox+radius*math.cos(a)*math.cos(twist),oy+radius*math.cos(a)*math.sin(twist),
                     z0+height*math.sin(a)) for a in [i*2*math.pi/20 for i in range(21)]]
            for a,b in zip(coords,coords[1:]):
                rack.tube('Entry.passage.key.bow',a,b,.0025,metal,8)
        bow(.011,.019,1.575,iron);bow(.013,.012,1.552,brass)
        rack.tube('Entry.passage.key.stem',(ox,oy,1.543),(ox,oy,1.543-drop),.0037,brass,16)
        rack.box('Entry.passage.key.bit',(ox+.005,oy,1.548-drop),(.015,.005,.013),brass,.0008)
    for x in (-.236,.236):
        rack.tube('Entry.passage.fixing',(x,-.032,1.59),(x,-.035,1.59),.0042,iron,14)
    batch('Entry.cased.reveal',[(2.073,2.357,near,near+.036,0,head),(2.073,2.357,far-.036,far,0,head),
              (2.073,2.357,near,far,head-.037,head)],frame_paint,.003)
    for side in [2.074,2.353]:
        batch('Entry.architrave',[(side-.013,side+.017,near-.044,near+.029,0,head+.043),
              (side-.013,side+.017,far-.029,far+.044,0,head+.043),
              (side-.013,side+.017,near+.029,far-.029,head-.025,head+.043)],frame_paint,.004)
    box('Entry.saddle',2.046,2.399,near+.035,far-.035,-.016,.009,oak,.006)
    f=Frame(2.073,near+.051,math.radians(147.5))
    w=.952;t=.043;h=2.069
    for x in (.052,w-.052):
        f.box('Entry.leaf.stile',(x,0,.017+h/2),(.104,t,h),frame_paint,.004)
    for z,span in [(.121,.208),(.96,.176),(2.035,.102)]:
        f.box('Entry.leaf.rail',(w/2,0,z),(w-.207,t,span),frame_paint,.004)
    for x in (.289,w-.289):
        f.box('Entry.raised.panel',(x,0,.55),(.371,.023,.662),insert_paint,.0065)
    f.box('Entry.panel.muntin',(w/2,0,.55),(.043,.038,.657),frame_paint,.0035)
    for y in (-.014,.014):
        for x in (.108,w-.108):
            f.box('Entry.glazing.bead',(x,y,1.52),(.016,.014,.937),frame_paint,.0027)
        for z in (1.054,1.978):
            f.box('Entry.glazing.bead',(w/2,y,z),(w-.212,.014,.016),frame_paint,.0027)
    f.box('Entry.clear.glass',(w/2,0,1.516),(w-.217,.003,.924),mat['WB.Clear single glazing'])
    for z in (.21,1.03,1.86):
        f.tube('Entry.hinge',(0,-.019,z),(0,-.019,z+.091),.0082,iron,20)
    for side in (-1,1):
        x=w-.068;y=side
        f.box('Entry.escutcheon',(x,y*.024,.951),(.045,.007,.145),brass,.004)
        f.tube('Entry.spindle',(x,y*.025,.979),(x,y*.056,.979),.010,brass,20)
        for a,b,r,s in [(.027,.033,.026,.025),(.048,.062,.014,.022),(.062,.079,.022,.030),
                         (.079,.089,.030,.028),(.089,.098,.028,.020),(.098,.101,.020,.006)]:
            f.tube('Entry.turned.knob',(x,y*a,.979),(x,y*b,.979),r,brass,36,s)
        for z in (.890,1.010):
            f.tube('Entry.screw',(x,y*.0276,z),(x,y*.0293,z),.003,iron,14)
        f.box('Entry.keyway',(x,y*.028,.919),(.006,.0015,.013),iron,.0005)
    # Where the bolt stile strikes the stop, chips expose the timber under paint.
    rand=Random(114)
    for i in range(34):
        z=rand.uniform(.11,1.36);length=rand.uniform(.003,.021)
        f.box('Entry.struck.edge',(w-.001,-.018,z),(.0036,.006,length),oak,.0008)
    # The matte desk reflects the window mainly as broad light. The directional
    # sheen remains available in the Blender master.
    stock=bpy.data.images.load(str(folder/'balanced-oak.png'),check_existing=True)
    for m in bpy.data.materials:
        if m.use_nodes:
            for node in m.node_tree.nodes:
                if node.type=='TEX_IMAGE' and node.image and 'studio-walnut' in node.image.name.lower():
                    node.image=stock
    for obj in scene.objects:
        if obj.name.startswith(('Edge-joined oak board','Desk edge bead','Seat pan')):
            for slot in obj.material_slots:
                bsdf=slot.material.node_tree.nodes.get('Principled BSDF')
                if bsdf:
                    bsdf.inputs['Roughness'].default_value=.68
                    bsdf.inputs['Specular IOR Level'].default_value=.24
    scene['daylight_entry']=1
    bpy.context.view_layer.update()


if __name__=='__main__':
    folder,target=(Path(a).resolve() for a in sys.argv[sys.argv.index('--')+1:])
    model(bpy.context.scene,folder)
    bpy.context.preferences.filepaths.save_version=0
    bpy.ops.file.pack_all()
    bpy.ops.wm.save_as_mainfile(filepath=str(target),compress=True)
