"""Scene-linear daylight checks for the actual lens and back geometry.
Use with bake-daylight.py -- DIR --meter-views on a fresh export only.
"""
import json
import bpy
from mathutils import Matrix, Vector
from bpy_extras.object_utils import world_to_camera_view

def capture_views(folder,scene,cam,sun,bg,target,daylight,sand):
    views=json.loads((folder/'views.json').read_text())
    scene.cycles.samples=96
    scene.render.use_persistent_data=True
    cam.data.type='PERSP'
    cam.data.sensor_fit='HORIZONTAL'
    cam.data.sensor_width=36
    cam.data.clip_end=500
    # Only walls, fascia, doors and their surroundings are measured.
    # Keep actual radiance of their neighbours for indirect paths.
    for ob in scene.objects:
        if ob.name.startswith(('Open-sand reference','Probe reference')):
            ob.hide_render=True
        if ob.type=='MESH' and ob.data.materials:
            ob.pass_index={'sand':1,'cedar':2,'Weathered cedar reflectance':2,
                           'wood':3,'oxide':4,'trim':5,'lookout':6,'iron':7,
                           'loft':8,'masonry':9,'ramp-boards':10}.get(ob.data.materials[0].name,0)
    report={}
    colour=tuple(sand.default_value)
    for name,setup in views.items():
        scene.render.resolution_x=setup['width']
        scene.render.resolution_y=setup['height']
        cam.matrix_world=Matrix(setup['axes']).transposed().to_4x4()
        cam.location=setup['origin']
        cam.data.lens=setup['lens']
        cam.data.shift_x,cam.data.shift_y=setup['shift']
        bpy.context.view_layer.update()
        errors=[]
        for item in setup['landmarks']:
            v=world_to_camera_view(scene,cam,Vector(item['world']))
            errors.append(max(abs(v.x-item['uv'][0])*setup['width'],abs(v.y-item['uv'][1])*setup['height']))
        assert max(errors)<.01, (name,errors)
        report[name]={'maximum_pixel_error':max(errors),'samples':scene.cycles.samples,'device':scene.cycles.device}
        (folder/'camera-geometry.json').write_text(json.dumps(report,indent=2))
        for mode in (['sky','sun','no-sand'] if name=='corner' else ['sky','sun']):
            sun.energy=0 if mode=='sky' else daylight['sunEnergy']
            bg.inputs['Strength'].default_value=0 if mode=='sun' else 1
            sand.default_value=(0,0,0,1) if mode=='no-sand' else colour
            stem=name+'-'+mode+'-'
            for slot,key in zip(target.file_slots,['DiffDir','DiffInd','Position','IndexOB','Normal']):
                slot.path=stem+key+'-'
            bpy.ops.render.render()
            print('Lighting check:',stem,report[name],flush=True)
    sand.default_value=colour
