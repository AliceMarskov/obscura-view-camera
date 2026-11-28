"""Open the packed weighbridge master, then run this script with -- --out DIRECTORY.

Add --draft for small framing proofs, or --shots wide beam to render a subset.
The study writes its own Blender file and does not replace the playable bake.
"""
import argparse
import json
import math
from pathlib import Path
import sys

import bpy
from mathutils import Matrix, Vector

sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).resolve().parent))
from fittings import Frame
from layout_coat import adjust_coat
from room import batch, box


def rigid(origin, target, degrees):
    return (Matrix.Translation(Vector((*target, 0))) @
            Matrix.Rotation(math.radians(degrees), 4, 'Z') @
            Matrix.Translation(-Vector((*origin, 0))))


def move_group(parts, transform):
    for ob in parts:
        ob.matrix_world = transform @ ob.matrix_world


def material(name):
    return bpy.data.materials[name]


def cut_rear_doorway():
    # Build separate returns and lintel. The closed vestibule on the other side
    # admits no additional sky or direct sun through this interior doorway.
    left, right, head = -.74, .49, 2.12
    green = material('WB.Dull jade enamel')
    plaster = material('WB.Chalked limewash')
    floor = material('WB.Floorboard 2')
    joinery = material('WB.Green painted mouldings')
    for band, low, high, finish in [('lower', -.24, 1.105, green),
                                     ('upper', 1.105, 2.89, plaster)]:
        bpy.data.objects.remove(bpy.data.objects['WB.wall.rear.' + band], do_unlink=True)
        returns = [(-2.35, left, -4.45, -4.20, low, high),
                   (right, 2.35, -4.45, -4.20, low, high)]
        if high > head:
            returns.append((left, right, -4.45, -4.20, head, high))
        batch('Study.rear.' + band, returns, finish)
    bpy.data.objects.remove(bpy.data.objects['WB.room.skirting'], do_unlink=True)
    batch('Study.skirting', [(-2.102,-2.074,-4.2,0,.001,.113),
          (2.074,2.102,-4.2,0,.001,.113),(-2.10,left,-4.202,-4.174,.001,.113),
          (right,2.1,-4.202,-4.174,.001,.113),(-2.10,2.10,-.025,.002,.001,.113)],joinery,.002)
    batch('Study.vestibule', [(-1.62,1.72,-6.28,-6.06,-.24,2.84),
          (-1.62,-1.43,-6.28,-4.42,-.24,2.84),(1.50,1.72,-6.28,-4.42,-.24,2.84),
          (-1.62,1.72,-6.28,-4.42,2.68,2.94)],plaster)
    box('Study.vestibule.floor',-1.62,1.72,-6.28,-4.19,-.23,-.003,floor)
    batch('Study.door.lining', [(left,left+.039,-4.465,-4.185,.0,head),
          (right-.039,right,-4.465,-4.185,.0,head),(left,right,-4.465,-4.185,head-.042,head)],
          joinery,.003)
    frame = Frame(left+.041, -4.176, math.radians(108))
    oak = material('weigh.vertical oak')
    iron = material('WB.Blued lock hardware')
    brass = material('weigh.oxidised brass')
    width, height = right-left-.086, head-.054
    # Two recessed panels set in real mortises; the broad lock rail is hand height.
    for x in (.061, width-.061):
        frame.box('Study.door.stile', (x,0,height/2+.008),(.122,.046,height),joinery,.003)
    for z, thick in ((.112,.205),(.930,.19),(height-.043,.103)):
        frame.box('Study.door.rail', (width/2,0,z),(width-.24,.046,thick),joinery,.003)
    for a,b in ((.210,.842),(1.014,height-.089)):
        frame.box('Study.door.panel', (width/2,0,(a+b)/2),(width-.24,.025,b-a),joinery,.003)
        for x in (.132,width-.132):
            frame.box('Study.door.bead', (x,-.017,(a+b)/2),(.017,.017,b-a),joinery,.003)
        for z in (a+.007,b-.007):
            frame.box('Study.door.bead', (width/2,-.017,z),(width-.26,.017,.015),joinery,.003)
    for z in (.23,1.78):
        frame.tube('Study.door.hinge', (0,.0,z),(0,.0,z+.108),.010,iron)
    for s in (-1,1):
        x, z = width-.092,.958
        frame.box('Study.door.lockplate', (x,s*.025,z-.046),(.051,.008,.154),iron,.004)
        frame.tube('Study.door.knob.spindle',(x,s*.026,z),(x,s*.057,z),.013,brass)
        frame.tube('Study.door.knob.rose',(x,s*.031,z),(x,s*.039,z),.027,brass)
        for a,b,r1,r2 in ((.050,.063,.020,.030),(.063,.086,.030,.031),(.086,.097,.031,.019)):
            frame.tube('Study.door.knob',(x,s*a,z),(x,s*b,z),r1,brass,32,r2)
    box('Study.door.threshold',left+.04,right-.04,-4.48,-4.18,-.003,.01,oak,.004)


def furniture():
    desk_names = ('Clerk desk leg','Kneehole apron','Side skirt','Desk edge bead','Edge-joined oak board',
                  'Narrow upper drawer','Pull stem','Drawer pull','Ledger leaves','Clerk pencil',
                  'Cut pencil end','Graphite tip','Edges of carbon forms','Counterfoil pad top',
                  'Letterpress heading','Form subtitle','Printed form rules','Ticket field',
                  'Written weight','Numbered form','Clerk initials')
    chair_names = ('Chair leg and back stile','Seat pan','Side stretcher','Ladder rail',
                   'Indigo drill jacket','Hem and yoke stitching','Folded collar point','Collar top-stitch',
                   'Jacket patch pocket','Patch pocket edge','Dark horn jacket button','Hanging sleeve','Turned cuff')
    desk = [ob for ob in bpy.context.scene.objects if ob.name.startswith(desk_names)]
    chair = [ob for ob in bpy.context.scene.objects if ob.name.startswith(chair_names)]
    assert len(desk) > 45 and len(chair) >= 20
    adjust_coat(chair)
    center = (-.35,-.55)
    move_group(desk,rigid((.35,-.60),center,4))
    move_group(chair,rigid((.73,-1.20),(.55,-1.21),49))
    # Build a left-hand pigeonhole for spent ticket books. Right half stays free
    # for the clerk's knees. Front opening faces the aisle.
    f=Frame(*center,math.radians(4))
    wood=material('weigh.clerk table oak')
    for x in (-.481,-.017):
        f.box('Study.desk.shelf.standard',(x,.004,.456),(.024,.514,.567),wood,.004)
    for z in (.184,.531):
        f.box('Study.desk.shelf',(-.249,.004,z),(.459,.514,.020),wood,.003)
    f.box('Study.desk.shelf.back',(-.249,.253,.458),(.464,.014,.568),wood,.002)
    for i,(x,y,w,d,h) in enumerate(((-.258,-.019,.322,.223,.019),(-.248,-.005,.305,.214,.016))):
        z = .542 if i == 0 else .562
        f.box('Study.desk.spent.tickets',(x,y,z+h/2),(w,d,h),material('weigh.invoice paper'),.0016)
        for v in (z+.001,z+h):
            f.box('Study.desk.spent.ticket.cover',(x-.002,y-.002,v),
                  (w+.009,d+.008,.0017),material('weigh.carbon copy'),.001)


def turn_warehouse():
    # Turn the shed and its attached boundary together about the unloading door.
    # World-position procedures (particularly rain shadows around pipes) must
    # still sample the warehouse's original coordinate system after rotation.
    group = [ob for ob in bpy.context.scene.objects if ob.name.startswith(
        ('WB.store.','WB.boundary.','WB.yard.boundary.','WB.yard.verge.'))]
    transform = rigid((1.58,12.6),(1.27,12.0),-27)
    anchor = bpy.data.objects.new('Study.warehouse.texture.frame',None)
    bpy.context.collection.objects.link(anchor)
    anchor.matrix_world = transform
    mats = {slot.material for ob in group if hasattr(ob.data,'materials') for slot in ob.material_slots}
    for mat in mats:
        if not mat or not mat.use_nodes or mat.name == 'WB.Blued lock hardware':
            continue
        tree=mat.node_tree
        for geo in [node for node in tree.nodes if node.type=='NEW_GEOMETRY']:
            destinations = [link.to_socket for link in geo.outputs['Position'].links]
            if destinations:
                coords=tree.nodes.new('ShaderNodeTexCoord')
                coords.object=anchor
                for socket in destinations:
                    tree.links.new(coords.outputs['Object'],socket)
    move_group(group,transform)


# position, aim, focus: metres in the shared Z-up room. Use actual thin-lens
# extension to account for field-of-view change with bellows extension.
SHOTS = {
    'wide': (90,(.20,-4.63,1.40),(-.49,-.46,1.40),(-.69,-.74,.91),22,-.065),
    'yard': (150,(-1.05,-2.06,1.78),(-.29,5.1,.70),(1.55,8.7,-.14),22,-.046),
    'beam': (210,(-.93,-3.09,1.57),(-1.02,-1.10,.98),(-1.26,-1.30,1.12),32,.00),
    'desk': (210,(1.31,-4.02,1.43),(.00,-.72,.54),(-.72,-.81,.796),32,.00),
}


def make_camera(name, shot):
    focal, position, aim, focus, fstop, shift = shot
    direction=(Vector(aim)-Vector(position)).normalized()
    distance=(Vector(focus)-Vector(position)).dot(direction)
    extension=focal / (1-focal/(1000*distance))
    data=bpy.data.cameras.new(f'Study {focal} mm · {name}')
    cam=bpy.data.objects.new('Study.camera.'+name,data)
    bpy.context.scene.collection.objects.link(cam)
    cam.location=position
    cam.rotation_euler=direction.to_track_quat('-Z','Y').to_euler()
    data.type='PERSP'
    data.sensor_fit='HORIZONTAL'
    data.sensor_width=120
    data.lens=extension
    data.shift_y=shift
    data.clip_start=.025
    data.clip_end=300
    data.dof.use_dof=True
    data.dof.focus_distance=distance
    data.dof.aperture_fstop=fstop*extension/focal
    data.dof.aperture_blades=7
    return cam, dict(focalMm=focal,position=position,aim=aim,focusPoint=focus,
                     focusM=distance,extensionMm=extension,fstop=fstop,shiftY=shift)


def main():
    parser=argparse.ArgumentParser()
    parser.add_argument('--out',type=Path,required=True)
    parser.add_argument('--draft',action='store_true')
    parser.add_argument('--shots',nargs='+',choices=tuple(SHOTS),default=list(SHOTS))
    args=parser.parse_args(sys.argv[sys.argv.index('--')+1:])
    out=args.out.resolve()
    out.mkdir(parents=True,exist_ok=True)
    cut_rear_doorway()
    furniture()
    turn_warehouse()
    scene=bpy.context.scene
    cams={}
    registration={}
    for key,shot in SHOTS.items():
        cams[key],registration[key]=make_camera(key,shot)
    scene.camera=cams['wide']
    devices=bpy.context.preferences.addons['cycles'].preferences
    for backend in ('OPTIX','CUDA'):
        try:
            devices.compute_device_type=backend
            devices.refresh_devices()
            if any(d.type==backend for d in devices.devices):
                for d in devices.devices:
                    d.use=d.type==backend
                scene.cycles.device='GPU'
                break
        except (RuntimeError,TypeError):
            continue
    scene.cycles.samples=24 if args.draft else 160
    scene.cycles.adaptive_threshold=.040 if args.draft else .012
    scene.cycles.use_denoising=True
    scene.render.resolution_x=640 if args.draft else 1440
    scene.render.resolution_y=round(scene.render.resolution_x*.8)
    scene.render.resolution_percentage=100
    scene.render.image_settings.file_format='PNG'
    scene.render.image_settings.color_mode='RGB'
    if not args.draft:
        for screen in bpy.data.screens:
            for area in screen.areas:
                if area.type=='VIEW_3D':
                    area.spaces.active.region_3d.view_perspective='CAMERA'
        bpy.context.preferences.filepaths.save_version=0
        bpy.ops.file.pack_all()
        bpy.ops.wm.save_as_mainfile(filepath=str(out/'layout.blend'),compress=True)
        (out/'setup.json').write_text(json.dumps(registration,indent=2),encoding='utf-8')
    for name in args.shots:
        scene.camera=cams[name]
        scene.render.filepath=str(out/(name+'.png'))
        bpy.ops.render.render(write_still=True)


if __name__=='__main__':
    main()
