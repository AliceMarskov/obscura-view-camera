"""Replace the approved layout's paper mock-ups with physical forms and a sharpened pencil."""
import math
from pathlib import Path

import bpy
from mathutils import Vector


STOCK = 'paper-stock'


def mesh_object(scene, name, matrix, vertices, faces, mat, receiver=STOCK):
    data=bpy.data.meshes.new(name)
    data.from_pydata(vertices,[],faces)
    data.update()
    obj=bpy.data.objects.new(name,data)
    scene.collection.objects.link(obj)
    obj.matrix_world=matrix
    data.materials.append(mat)
    obj['detail_receiver']=receiver
    return obj


def stock_material(name, base, roughness):
    mat=bpy.data.materials.new('Ticket.'+name)
    mat.diffuse_color=(*base,1)
    mat.use_nodes=True
    shader=mat.node_tree.nodes.get('Principled BSDF')
    shader.inputs['Base Color'].default_value=(*base,1)
    shader.inputs['Roughness'].default_value=roughness
    return mat


def printed_face():
    mat=stock_material('blue letterpress and graphite',(.63,.58,.46),.88)
    tree=mat.node_tree
    uv=tree.nodes.new('ShaderNodeUVMap')
    uv.uv_map='TicketPaper'
    image=tree.nodes.new('ShaderNodeTexImage')
    image.image=bpy.data.images.load(str(Path(__file__).with_name('ticket-face.png')),check_existing=True)
    image.image.pack()
    image.extension='EXTEND'
    shader=tree.nodes.get('Principled BSDF')
    tree.links.new(uv.outputs['UV'],image.inputs['Vector'])
    tree.links.new(image.outputs['Color'],shader.inputs['Base Color'])
    return mat


def profile(u,v,w,h,z,lift,salt):
    # Both rises are local, so most of the leaf lies on the sheets below it.
    right=max(0., (u-.61)/.39) ** 2.4
    front=(1-v)**3.2
    left=max(0.,(.23-u)/.23)**2.5
    back=v**4
    corner=right*front
    wave=math.sin(math.pi*u)*(.25+.75*front)
    ripple=math.sin(5.2*u+salt)*front
    x=(u-.5)*w - lift*(.0031*corner-.0017*left*back)
    y=(v-.5)*h + lift*(.0045*corner-.0007*left*back)
    # The lower-right free corner is creased from repeated turning.
    height=lift*(.0086*corner+.0031*left*back+.00105*wave+.00055*ripple)
    return (x,y,z+height)


def sheet(scene,name,matrix,size,offset,angle,z,thick,lift,mat,top_mat=None,salt=.0):
    w,h=size
    cols,rows=(44,34) if top_mat else (13,10)
    co,si=math.cos(angle),math.sin(angle)
    points=[]
    coords=[]
    for j in range(rows+1):
        for i in range(cols+1):
            u,v=i/cols,j/rows
            x,y,high=profile(u,v,w,h,z,lift,salt)
            points.append((co*x-si*y+offset[0],si*x+co*y+offset[1],high))
            coords.append((u,v))
    stride=cols+1
    faces=[(j*stride+i,j*stride+i+1,(j+1)*stride+i+1,(j+1)*stride+i)
           for j in range(rows) for i in range(cols)]
    if top_mat:
        top=mesh_object(scene,'Counterfoil pad top',matrix,points,faces,top_mat,'ticket')
        uv=top.data.uv_layers.new(name='TicketPaper')
        for loop in top.data.loops:
            uv.data[loop.index].uv=coords[loop.vertex_index]
        for face in top.data.polygons:
            face.use_smooth=True
    # Use the very same outline for the separate underside and sidewall. The
    # upper receiver then owns exactly one nonoverlapping chart, edge to edge.
    ring=(list(range(cols+1))+[j*stride+cols for j in range(1,rows+1)]
          +[rows*stride+i for i in range(cols-1,-1,-1)]+[j*stride for j in range(rows-1,0,-1)])
    lower=[(x,y,height-thick) for x,y,height in points]
    n=len(points)
    skin_faces=[] if top_mat else list(faces)
    skin_faces += [tuple(i+n for i in reversed(f)) for f in faces]
    skin_faces += [(a+n,b+n,b,a) for a,b in zip(ring,ring[1:]+ring[:1])]
    body=mesh_object(scene,name,matrix,points+lower,skin_faces,mat)
    for face in body.data.polygons[:len(faces)*(1 if top_mat else 2)]:
        face.use_smooth=True
    return top if top_mat else body


def remove_named(scene,prefixes):
    for obj in list(scene.objects):
        if obj.name.startswith(prefixes):
            bpy.data.objects.remove(obj,do_unlink=True)


def pencil(scene,matrix,z,parts):
    # Turn the sharpened end toward the working form. The lower flat touches
    # the board; the exposed timber's facets meet the green lacquer irregularly.
    graphite,wood,lacquer=parts
    tip=Vector((-.190,-.126,z))
    axis=Vector((.130,.069,0)).normalized()
    side=Vector((-axis.y,axis.x,0))
    up=Vector((0,0,1))
    vertices=[]
    rings=[(.000,.00032),(.0022,.00092),(.011,.00338),(.145,.00338),(.1457,.00313)]
    for row,(s,r) in enumerate(rings):
        for i in range(6):
            a=i*math.tau/6
            axial=s+(.0014*math.sin(i*2.25) if row==2 else 0)
            vertices.append(tip+axis*axial+r*(math.cos(a)*side+math.sin(a)*up))
    faces=[tuple(reversed(range(6)))]
    for j in range(len(rings)-1):
        for i in range(6):
            next_i=(i+1)%6
            faces.append((6*j+i,6*j+next_i,6*(j+1)+next_i,6*(j+1)+i))
    faces.append(tuple(range(len(vertices)-6,len(vertices))))
    ob=mesh_object(scene,'Ticket.pencil.clerk',matrix,vertices,faces,graphite)
    for mat in (wood,lacquer):
        ob.data.materials.append(mat)
    for j,indices in enumerate((range(7,13),range(13,26))):
        for i in indices:
            ob.data.polygons[i].material_index=j+1


def refine_tickets(scene):
    primary=scene.objects['Counterfoil pad top']
    if primary.get('detail_receiver')=='ticket':
        return primary
    paper_matrix=primary.matrix_world.copy()
    right=scene.objects['Ledger leaves'].matrix_world.copy()
    pencil_matrix=scene.objects['Clerk pencil'].matrix_world.copy()
    desk=scene.objects['Edge-joined oak board']
    surface=max((desk.matrix_world @ Vector(p)).z for p in desk.bound_box)
    remove_named(scene,('Counterfoil pad top','Edges of carbon forms','Letterpress heading',
                        'Form subtitle','Printed form rules','Ticket field','Written weight',
                        'Numbered form','Clerk initials','Ledger leaves','Clerk pencil',
                        'Cut pencil end','Graphite tip'))
    cream=stock_material('buff wove',(.641,.565,.426),.89)
    deckle=stock_material('page edges',(.543,.474,.342),.92)
    ivory=stock_material('off-white duplicate',(.716,.643,.521),.89)
    pink=stock_material('salmon duplicate',(.631,.401,.389),.90)
    card=stock_material('fibreboard',(.247,.173,.096),.90)
    cover=stock_material('dull green docket wrap',(.143,.170,.131),.86)
    sheet(scene,'Ticket.backing.millboard',paper_matrix,(.199,.140),(-.0011,-.0005),.003,
          surface+.0012,.00115,0,card)
    # Lower unseparated book stock and slipped-out copies. Thin exposed edges
    # alternate only where a real duplicate is inserted, not every other line.
    height=surface+.0012
    for i,(thick,mat,dc,dy,rot,lift) in enumerate([
        (.00082,deckle,-.0004,.0002,.003,.015),(.00025,pink,.0007,-.0005,.009,.03),
        (.00110,cream,-.0001,.0005,-.003,.04),(.00060,ivory,-.0003,0,.004,.07),
        (.00023,pink,.002,-.0035,-.017,.10),(.00066,cream,-.0010,.0004,.006,.16),
        (.00041,ivory,-.0014,-.0011,.010,.22),(.00025,pink,.0048,-.0045,-.023,.29),
        (.00023,cream,.0003,-.0018,-.009,.41),(.0002,ivory,-.0016,.0003,.001,.57),
    ]):
        height+=thick+.00003
        sheet(scene,f'Ticket.layer.{i+1:02d}',paper_matrix,(.195,.139),(dc,dy),rot,height,
              thick,lift,mat,salt=.7)
    primary=sheet(scene,'Ticket.layer.top reverse',paper_matrix,(.195,.139),(0,0),0,
                  height+.00026,.00020,1.,ivory,top_mat=printed_face(),salt=.7)
    # Distinguish the reserve stock from loose forms: a dark folded cover
    # and a small folio of uncompleted leaves, staggered at the open fore-edge.
    sheet(scene,'Ticket.secondary.back cover',right,(.261,.154),(.28,.14),.027,
          surface+.0014,.00135,0,cover)
    sheet(scene,'Ticket.secondary.blank stock',right,(.251,.146),(.280,.139),.027,
          surface+.0053,.00385,.15,ivory)
    sheet(scene,'Ticket.secondary.pink stock',right,(.251,.146),(.281,.138),.02,
          surface+.00585,.0005,.23,pink)
    sheet(scene,'Ticket.secondary.blank leaf',right,(.249,.145),(.281,.139),.031,
          surface+.0062,.00028,.43,cream)
    # Cover folded back over the left portion, leaving a strip of blank sheets visible.
    sheet(scene,'Ticket.secondary.flap',right,(.093,.155),(.199,.139),.027,
          surface+.0077,.0011,.08,cover)
    green=stock_material('green pencil lacquer',(.047,.102,.080),.47)
    wood=stock_material('cut cedar',(.54,.323,.15),.70)
    graphite=stock_material('graphite',(.074,.071,.067),.45)
    pencil(scene,pencil_matrix,surface+math.sqrt(3)/2*.00338,[graphite,wood,green])
    bpy.context.view_layer.update()
    return primary
