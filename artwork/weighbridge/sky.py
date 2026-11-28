"""Capture the actual Cycles sky in Three.js equirectangular world coordinates."""
from pathlib import Path
from tempfile import TemporaryDirectory

import bpy
import numpy as np
from mathutils import Vector


def save_sky(scene, out: Path):
    for obj in scene.objects:
        if obj.type == 'MESH' or obj.type == 'CURVE' or obj.type == 'FONT':
            obj.hide_render = True
    scene.render.use_compositing = False
    scene.cycles.samples = 4
    scene.cycles.use_denoising = False
    face_size = 128
    scene.render.resolution_x = scene.render.resolution_y = face_size
    scene.render.image_settings.file_format = 'OPEN_EXR'
    scene.render.image_settings.color_depth = '32'
    cam = bpy.data.cameras.new('Sky sampling')
    camera = bpy.data.objects.new(cam.name,cam)
    scene.collection.objects.link(camera)
    scene.camera = camera
    cam.sensor_fit = 'HORIZONTAL'
    cam.lens = cam.sensor_width / 2  # 90 degrees

    width, height = face_size*4, face_size*2
    u = (np.arange(width)+.5)/width
    v = (np.arange(height)+.5)/height
    phi, theta = np.meshgrid((u-.5)*2*np.pi, (v-.5)*np.pi)
    # Three directions (cos(theta)*cos(phi), sin(theta), cos(theta)*sin(phi))
    # transformed back to Blender: (x, -z, y). Array row zero is south.
    rays = np.stack([np.cos(theta)*np.cos(phi), -np.cos(theta)*np.sin(phi),
                     np.sin(theta)], axis=-1)
    panorama = np.ones((height,width,4), dtype=np.float32)
    major_axis = np.argmax(np.abs(rays), axis=-1)
    with TemporaryDirectory() as tmp:
        path = Path(tmp)/'sky-face.exr'
        for axis in range(3):
            for sign in (-1,1):
                vector = [0.,0.,0.]
                vector[axis] = sign
                forward = Vector(vector)
                rotation = forward.to_track_quat('-Z','Y')
                camera.rotation_euler = rotation.to_euler()
                scene.render.filepath = str(path)
                bpy.ops.render.render(write_still=True)
                source = bpy.data.images.load(str(path),check_existing=False)
                pixels = np.empty(len(source.pixels), dtype=np.float32)
                source.pixels.foreach_get(pixels)
                bpy.data.images.remove(source)
                face = pixels.reshape(face_size,face_size,4)
                mask = (major_axis==axis) & (rays[:,:,axis]*sign>0)
                along = rays[mask]@vector
                def face_coordinate(local_axis):
                    basis = rotation@Vector(local_axis)
                    uv = .5 + .5*(rays[mask]@np.array(basis))/along
                    return np.clip(uv*face_size-.5,0,face_size-1)
                x, y = face_coordinate((1,0,0)), face_coordinate((0,1,0))
                ix, iy = x.astype(int), y.astype(int)
                jx, jy = np.minimum(ix+1,face_size-1), np.minimum(iy+1,face_size-1)
                dx, dy = (x-ix)[:,None], (y-iy)[:,None]
                panorama[mask] = (1-dy)*((1-dx)*face[iy,ix]+dx*face[iy,jx]) + dy*((1-dx)*face[jy,ix]+dx*face[jy,jx])
    image = bpy.data.images.new('Weighbridge daylight', width, height, alpha=False, float_buffer=True)
    image.colorspace_settings.name = 'Non-Color'
    image.pixels.foreach_set(panorama.ravel())
    image.file_format = 'HDR'
    image.filepath_raw = str(out/'weighbridge-sky.hdr')
    image.save()
