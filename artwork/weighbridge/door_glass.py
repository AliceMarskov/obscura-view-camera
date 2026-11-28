"""The local reflection seen in the thin door glazing from either side."""
from pathlib import Path
from tempfile import TemporaryDirectory
import bpy
import bmesh
import numpy as np
from mathutils import Matrix,Vector
from surface_radiance import read_pass


def capture(scene,glass,out):
    # The six axis directions below are in the browser's Y-up coordinates.
    def blender(v):return Vector((v[0],-v[2],v[1]))
    directions=[((1,0,0),(0,1,0)),((-1,0,0),(0,1,0)),((0,1,0),(0,0,1)),
                ((0,-1,0),(0,0,-1)),((0,0,1),(0,1,0)),((0,0,-1),(0,1,0))]
    centre=sum((glass.matrix_world@Vector(p) for p in glass.bound_box),Vector())/8
    data=bpy.data.cameras.new('Glazing radiance')
    camera=bpy.data.objects.new('Glazing radiance',data);scene.collection.objects.link(camera)
    data.type='PERSP';data.sensor_fit='HORIZONTAL';data.sensor_width=36;data.lens=18
    data.clip_start=.002;data.clip_end=500
    camera.location=centre
    original_camera=scene.camera;scene.camera=camera;hidden=glass.hide_render;glass.hide_render=True
    scene.render.resolution_x=192;scene.render.resolution_y=192;scene.render.resolution_percentage=100
    scene.render.use_compositing=False;scene.render.image_settings.file_format='OPEN_EXR'
    scene.render.image_settings.color_depth='32';scene.render.image_settings.color_mode='RGB'
    scene.cycles.samples=96;scene.cycles.use_denoising=True
    try:
        faces=[]
        with TemporaryDirectory(dir=out) as folder:
            for i,(axis,up) in enumerate(directions):
                f=blender(axis);u=blender(up);right=f.cross(u)
                camera.rotation_euler=Matrix((right,u,-f)).transposed().to_euler()
                target=Path(folder)/f'{i}.exr';scene.render.filepath=str(target)
                bpy.ops.render.render(write_still=True)
                faces.append(np.pad(read_pass(target),((2,2),(2,2),(0,0)),mode='edge'))
        return np.concatenate(faces,axis=1)
    finally:
        scene.camera=original_camera;glass.hide_render=hidden;scene.cycles.use_denoising=False
        bpy.data.objects.remove(camera,do_unlink=True);bpy.data.cameras.remove(data)


def single_interface(obj):
    # A single draw applies the combined front/back Fresnel response once.
    mesh=obj.data;bm=bmesh.new();bm.from_mesh(mesh)
    face=max(bm.faces,key=lambda f:f.calc_area())
    bmesh.ops.delete(bm,geom=[f for f in bm.faces if f!=face],context='FACES')
    bm.to_mesh(mesh);bm.free();mesh.update()
