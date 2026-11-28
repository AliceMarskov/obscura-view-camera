"""Apply the three material studies to the approved, packed layout master.

blender -b layout.blend -P artwork/weighbridge/detail_master.py -- detail.blend
"""
from pathlib import Path
import sys

import bpy

sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).resolve().parent))
from cuff_sill_detail import refine_cuff_and_sill
from ticket_detail import refine_tickets

destination = Path(sys.argv[sys.argv.index('--') + 1]).resolve()
if destination == Path(bpy.data.filepath).resolve():
    raise ValueError('Choose a separate output for the material study')
scene = bpy.context.scene
if not scene.objects.get('Study.camera.desk') or scene.get('weighbridge_detail_pass'):
    raise ValueError('Open the approved layout master before applying the material study')
refine_tickets(scene)
refine_cuff_and_sill(scene)
scene['weighbridge_detail_pass'] = 1
scene.camera = scene.objects['Study.camera.wide']
bpy.context.view_layer.update()
destination.parent.mkdir(parents=True, exist_ok=True)
bpy.ops.file.pack_all()
bpy.context.preferences.filepaths.save_version = 0
bpy.ops.wm.save_as_mainfile(filepath=str(destination), compress=True)
