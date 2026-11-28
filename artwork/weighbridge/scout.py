"""Blender 4.3: reproducible daylight scout of the weighbridge office.

blender -b -P artwork/weighbridge/scout.py -- --draft
blender -b -P artwork/weighbridge/scout.py -- --frames wide standard detail overcast
blender -b -P artwork/weighbridge/scout.py -- --verify-bake
"""
import argparse
import json
import math
import sys
from pathlib import Path

import bpy
from mathutils import Vector

HERE = Path(__file__).resolve().parent
sys.dont_write_bytecode = True
sys.path.insert(0, str(HERE))
from room import build_room
from fittings import build_fittings

parser = argparse.ArgumentParser()
parser.add_argument("--out", type=Path, default=HERE.parents[1] / ".preview/weighbridge/scout")
parser.add_argument("--draft", action="store_true")
parser.add_argument("--verify-bake", action="store_true")
parser.add_argument("--bake-wall", action="store_true")
parser.add_argument("--bake-sky", action="store_true")
parser.add_argument("--save-blend", action="store_true")
parser.add_argument("--frames", nargs="+", choices=["wide", "standard", "detail", "overcast", "standard-overcast", "detail-overcast", "sealed"])
args = parser.parse_args(sys.argv[sys.argv.index("--")+1:] if "--" in sys.argv else [])
out = args.out.resolve()
out.mkdir(parents=True, exist_ok=True)

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.unit_settings.system = 'METRIC'
scene.render.engine = 'CYCLES'
cycles = scene.cycles
cycles.samples = 36 if args.draft else 256
cycles.adaptive_threshold = .035 if args.draft else .012
cycles.use_denoising = True
cycles.max_bounces = 12
cycles.diffuse_bounces = 7
cycles.glossy_bounces = 5
cycles.transparent_max_bounces = 12
cycles.seed = 174
prefs = bpy.context.preferences.addons['cycles'].preferences
for backend in ('OPTIX', 'CUDA'):
    try:
        prefs.compute_device_type = backend
        prefs.refresh_devices()
        if any(d.type == backend for d in prefs.devices):
            for d in prefs.devices:
                d.use = d.type == backend
            cycles.device = 'GPU'
            break
    except (RuntimeError, TypeError):
        continue

scene.view_settings.view_transform = 'AgX'
scene.view_settings.look = 'None'
scene.view_settings.exposure = 1.55
# Match the ground-glass temperature control before the AgX display transform.
# Keeping this in the camera output also keeps the lighting EXRs scene-linear.
print_temperature = .38
print_gains = (1 + .15*print_temperature, 1., 1 - .15*print_temperature)
if not args.verify_bake:
    scene.use_nodes = True
    compositor = scene.node_tree
    warmth = compositor.nodes.new('CompositorNodeMixRGB')
    warmth.label = 'Warm daylight print'
    warmth.blend_type = 'MULTIPLY'
    warmth.inputs[0].default_value = 1.
    warmth.inputs[2].default_value = (*print_gains, 1.)
    compositor.links.new(compositor.nodes.get('Render Layers').outputs['Image'], warmth.inputs[1])
    compositor.links.new(warmth.outputs['Image'], compositor.nodes.get('Composite').inputs['Image'])
scene.render.resolution_x = 680 if args.draft else 1400
scene.render.resolution_y = round(scene.render.resolution_x * .8)
scene.render.resolution_percentage = 100
scene.render.image_settings.file_format = 'PNG'
scene.render.image_settings.color_mode = 'RGB'
scene.render.image_settings.color_depth = '8'

build_room()
build_fittings()
# No lamp is permitted inside the room.
assert all(obj.type != 'LIGHT' for obj in scene.objects)

# A directional solar disc and a separate sky without a solar disc. The sky's
# rotation is measured from +Y towards +X in the Cycles world texture.
toward_sun = Vector((.80, .91, .56)).normalized()
altitude = math.asin(toward_sun.z)
azimuth = math.atan2(toward_sun.x, toward_sun.y)
sun_data = bpy.data.lights.new("Exterior sun", 'SUN')
sun_data.energy = 4.4
sun_data.color = (1., .915, .79)
sun_data.angle = math.radians(.53)
sun = bpy.data.objects.new(sun_data.name, sun_data)
scene.collection.objects.link(sun)
sun.rotation_euler = (-toward_sun).to_track_quat('-Z','Y').to_euler()
world = bpy.data.worlds.new("Day sky outside")
scene.world = world
world.use_nodes = True
nodes = world.node_tree.nodes
links = world.node_tree.links
background = nodes.get('Background')
sky = nodes.new('ShaderNodeTexSky')
sky.sky_type = 'NISHITA'
sky.sun_disc = False
sky.sun_elevation = altitude
sky.sun_rotation = azimuth
sky.altitude = .03
sky.air_density = 1.0
sky.dust_density = 1.2
sky.ozone_density = 1.
def daylight(cloudy):
    for link in list(background.inputs['Color'].links):
        links.remove(link)
    sun.hide_render = cloudy
    if cloudy:
        background.inputs['Color'].default_value = (.77,.86,1.,1.)
        background.inputs['Strength'].default_value = 1.
    else:
        links.new(sky.outputs['Color'],background.inputs['Color'])
        background.inputs['Strength'].default_value = .36
daylight(False)

# An overlapping, opaque external shutter is only enabled for validation.
bpy.ops.mesh.primitive_cube_add(size=1, location=(.15,.30,1.65))
shutter = bpy.context.object
shutter.name = "Diagnostic external window cover"
shutter.dimensions = (3.60,.27,1.78)
shutter.hide_render = True
shutter.hide_set(True)

# Position is the optical centre. Focus distances are axial, not slant ranges.
# The 4×5 usable film gate is 120 × 96 mm, as in the application.
shots = {
    'wide': (90, (.91,-4.01,1.65), (-.55,0,1.65), (-1.1,-1.26,1.13), 22, -.10),
    'standard': (150, (-1.29,-2.22,1.86), (.89,6.0,.63), (.85,5.6,0.), 22, -.020),
    'detail': (210, (-.72,-2.65,1.51), (-1.19,-1.14,1.12), (-1.28,-1.29,1.13), 16, 0),
}
cameras = {}
for key,(focal,loc,aim,focus,fstop,rise) in shots.items():
    data = bpy.data.cameras.new(f"{focal} mm on 4x5")
    camera = bpy.data.objects.new(key,data)
    scene.collection.objects.link(camera)
    forward = (Vector(aim)-Vector(loc)).normalized()
    distance = (Vector(focus)-Vector(loc)).dot(forward)
    extension = focal * (1000*distance) / (1000*distance-focal)
    camera.location = loc
    camera.rotation_euler = forward.to_track_quat('-Z','Y').to_euler()
    data.type = 'PERSP'
    data.sensor_fit = 'HORIZONTAL'
    data.sensor_width = 120.
    data.lens = extension
    data.shift_y = rise
    data.dof.use_dof = True
    data.dof.focus_distance = distance
    data.dof.aperture_fstop = fstop * extension/focal
    data.dof.aperture_blades = 7
    data.clip_start = .025
    data.clip_end = 300.
    cameras[key] = camera
scene.camera = cameras['wide']
scene.render.image_settings.file_format='PNG'
def save_scene():
    bpy.ops.file.pack_all()
    bpy.ops.wm.save_as_mainfile(filepath=str(out/'weighbridge.blend'),compress=True)

if args.bake_sky:
    from sky import save_sky
    save_sky(scene, out)
elif args.bake_wall:
    from wall_bake import bake_west
    bake_west(scene, out)
    if args.save_blend:
        save_scene()
elif args.verify_bake:
    from verify_bake import check
    check(scene, shutter, out)
else:
    if args.save_blend:
        save_scene()
    for name in args.frames or ['wide','standard','detail','overcast','standard-overcast','detail-overcast']:
        daylight(name.endswith('overcast'))
        shutter.hide_render = name != 'sealed'
        scene.camera = cameras.get(name.split('-')[0], cameras['wide'])
        scene.render.filepath = str(out/(name+'.png'))
        bpy.ops.render.render(write_still=True)
    (out/'setup.json').write_text(json.dumps({
        'shots': shots, 'sunDirection': list(toward_sun),
        'solarElevationDegrees': math.degrees(altitude), 'sunPower': sun_data.energy,
        'skyStrength': .36, 'exposureEv': scene.view_settings.exposure, 'printGains': print_gains,
        'samples': cycles.samples, 'diffuseBounces': cycles.diffuse_bounces,
        'sensorMm': [120,96]
    }, indent=2), encoding='utf-8')
