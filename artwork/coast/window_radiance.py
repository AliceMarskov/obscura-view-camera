"""Measure directional incident daylight on the fitted glass in the Cycles set."""
from math import pi, sin, cos
import bpy
import numpy as np
from mathutils import Vector
from surface_radiance import read_pass


def capture_window(scene, camera, folder, settings):
    data=camera.data
    data.type='PANO'
    data.panorama_type='EQUIRECTANGULAR'
    full=settings.get('fullSphere',False)
    span=2*pi if full else pi
    data.longitude_min=-span/2
    data.longitude_max=span/2
    data.latitude_min=-pi/2
    data.latitude_max=pi/2
    camera.rotation_euler=Vector((-1,0,0)).to_track_quat('-Z','Y').to_euler()
    count=settings['tile']
    width=2*count if full else count
    scene.render.resolution_x=width
    scene.render.resolution_y=count
    scene.render.use_persistent_data=True
    scene.cycles.samples=40
    scene.render.film_transparent=False
    scene.use_nodes=True
    tree=scene.node_tree
    tree.nodes.clear()
    layer=tree.nodes.new('CompositorNodeRLayers')
    scene.view_layers[0].use_pass_environment=True
    output=tree.nodes.new('CompositorNodeOutputFile')
    output.base_path=str(folder)
    output.format.file_format='OPEN_EXR'
    output.format.color_depth='16'
    output.format.color_mode='RGB'
    output.file_slots[0].path='window-field-'
    output.file_slots.new('window-sky-')
    tree.links.new(layer.outputs['Image'],output.inputs[0])
    tree.links.new(layer.outputs['Env'],output.inputs[1])
    grid_y=settings['rows']*settings['samplesV']
    grid_x=settings['cols']*settings['samplesU']
    radiance=np.zeros((grid_y,grid_x,count,width,3),np.float16)
    sky=np.zeros_like(radiance)
    for probe in settings['probes']:
        x,y=probe['x'],probe['y']
        camera.location=probe['eye']
        bpy.ops.render.render()
        radiance[y,x]=read_pass(folder/'window-field-0001.exr')
        sky[y,x]=read_pass(folder/'window-sky-0001.exr')
        # Check the panorama convention against intersections in the actual
        # Blender scene, away from silhouettes, while the camera is here.
        if x in (1,grid_x-2) and y in (1,grid_y-2):
            visibility=sky[y,x].astype(np.float32).max(axis=2)>.04
            checks=[]
            graph=bpy.context.evaluated_depsgraph_get()
            for j in range(7,count-7,8):
                for i in range(7,width-7,8):
                    if not np.all(visibility[j-2:j+3,i-2:i+3]==visibility[j,i]):continue
                    az=((i+.5)/width-.5)*span
                    el=((j+.5)/count-.5)*pi
                    direction=Vector((-cos(el)*cos(az),cos(el)*sin(az),sin(el)))
                    blocked=scene.ray_cast(graph,camera.location,direction,distance=1000.)[0]
                    checks.append(visibility[j,i]==(not blocked))
            assert len(checks)>(22 if full else 40) and np.mean(checks)>.94,(x,y,len(checks),np.mean(checks))
    name='upper-window-radiance.npz' if full else 'window-radiance.npz'
    np.savez_compressed(folder/name,radiance=radiance,sky=sky)


def bake_loft(scene,folder,chart):
    """Diffuse irradiance on all six contiguous faces of every interior timber."""
    obj=next(o for o in scene.objects if o.type=='MESH' and o.data.materials[0].name=='loft')
    bpy.ops.object.select_all(action='DESELECT')
    obj.select_set(True)
    bpy.context.view_layer.objects.active=obj
    tree=obj.data.materials[0].node_tree
    tile=tree.nodes.new('ShaderNodeTexImage')
    size=chart['size']
    tile.image=bpy.data.images.new('Sawn pine daylight',size,size,alpha=False,float_buffer=True)
    tile.image.colorspace_settings.name='Non-Color'
    tree.nodes.active=tile
    scene.cycles.samples=160
    bpy.ops.object.bake(type='DIFFUSE',pass_filter={'DIRECT','INDIRECT'},margin=chart['gutter']-1,margin_type='EXTEND')
    pixels=np.empty(size*size*4,np.float32)
    tile.image.pixels.foreach_get(pixels)
    np.save(folder/'loft-daylight.npy',pixels.reshape(size,size,4)[:,:,:3])
