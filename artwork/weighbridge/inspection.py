"""Render the doorway inspection view directly from a saved Cycles master.

blender -b weighbridge.blend -P artwork/weighbridge/inspection.py -- --out directory
"""
import argparse
import math
import sys
from pathlib import Path

import bpy
from mathutils import Vector

parser = argparse.ArgumentParser()
parser.add_argument('--out', type=Path)
parser.add_argument('--blend', type=Path)
args = parser.parse_args(sys.argv[sys.argv.index('--')+1:])
if not (args.blend or args.out):
    parser.error('Choose an output directory or a .blend file')
scene = bpy.context.scene
devices = bpy.context.preferences.addons['cycles'].preferences
for backend in ('OPTIX','CUDA'):
    try:
        devices.compute_device_type=backend
        devices.refresh_devices()
        if any(device.type==backend for device in devices.devices):
            for device in devices.devices:
                device.use=device.type==backend
            scene.cycles.device='GPU'
            break
    except (TypeError, RuntimeError):
        continue
camera = scene.objects['wide'].copy()
camera.data = camera.data.copy()
camera.name = 'Doorway inspection · 210 mm'
scene.collection.objects.link(camera)
scene.camera = camera

# Same doorway tripod, leveled standards and 12 mm front fall as the 90 mm
# composition. Turn the body about its tripod pivot, then fit the 210 mm lens.
camera.location = (.874687976, -4.009961407, 1.638101286)
pitch, yaw = map(math.radians, (-6.9, 38))
forward = Vector((-math.sin(yaw)*math.cos(pitch), math.cos(yaw)*math.cos(pitch), math.sin(pitch)))
camera.rotation_euler = forward.to_track_quat('-Z','Y').to_euler()
focal, extension = 210., 222.62
cam = camera.data
cam.sensor_fit = 'HORIZONTAL'
cam.sensor_width = 120.
cam.lens = extension
cam.shift_x, cam.shift_y = 0, -.1
cam.dof.focus_distance = focal*extension/(extension-focal)/1000
cam.dof.aperture_fstop = 22*extension/focal
cam.dof.aperture_blades = 7
cam.dof.use_dof = True
scene.render.resolution_x, scene.render.resolution_y = 1318,1054
scene.render.resolution_percentage = 100
scene.cycles.samples = 256
scene.cycles.use_denoising = True
scene.render.image_settings.file_format = 'PNG'
if args.blend:
    args.blend.parent.mkdir(parents=True,exist_ok=True)
    for screen in bpy.data.screens:
        for area in screen.areas:
            if area.type=='VIEW_3D':
                area.spaces.active.region_3d.view_perspective='CAMERA'
    bpy.ops.file.pack_all()
    bpy.ops.wm.save_as_mainfile(filepath=str(args.blend.resolve()),compress=True)
if not args.out:
    sys.exit(0)
args.out.mkdir(parents=True, exist_ok=True)
for name,u,v,zoom in [('field',.5,.5,1),('rail',.475,.618,4),('wall',.725,.675,4)]:
    # A loupe reads a smaller rectangle of the same film at the same aperture.
    cam.sensor_width = 120./zoom
    cam.shift_x = (u-.5)*zoom
    cam.shift_y = (-.1+(.5-v)*96/120)*zoom
    cam.dof.use_dof = True
    scene.render.filepath = str((args.out/(name+'.png')).resolve())
    bpy.ops.render.render(write_still=True)
