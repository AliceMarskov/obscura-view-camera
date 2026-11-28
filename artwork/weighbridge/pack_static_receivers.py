"""Pack the accepted fixed-daylight walls and exactly restore the fine vertex colour codes."""
import argparse
from pathlib import Path
import subprocess

import numpy as np
from PIL import Image

from pack_pupil_study import color_map, embedded_views, webp, write_scene
from pack_web_model import scene_bytes
from packed_radiance import decode


def resize_rgb(image, size, method):
    return np.stack([np.asarray(Image.fromarray(channel).resize(size, method))
                     for channel in image.transpose(2,0,1)], axis=2)


def srgb_linear(codes):
    a = codes.astype('f') / 255
    return np.where(a <= .04045, a / 12.92, ((a + .055) / 1.055)**2.4)


def daylight_layers(target, paint, incident):
    # The high-frequency layer must retain the accepted sun edges, paint
    # boundaries and any fixed sheen on the front wall. The low-frequency
    # layer is the diffuse bake calibrated to the accepted radiance.
    h,w = target.shape[:2]
    tile = 16
    assert h % tile == w % tile == 0 and target.shape == paint.shape
    size = (w//tile, h//tile)
    boxed = Image.Resampling.BOX
    light = resize_rgb(incident, size, boxed)
    mean_paint = resize_rgb(paint, size, boxed)
    mean_target = resize_rgb(target, size, boxed)
    measured = mean_target / np.maximum(mean_paint,.001)
    light = np.where(mean_paint>.004, np.clip(light, .8*measured,1.25*measured), light)

    # Give thin, bright charts enough headroom on both sides of a bilinear
    # footprint. Limiting the scale in the dark preserves usable code values
    # for shadows. Quantize the light BEFORE calculating the fine layer.
    peak = target.reshape(h//tile,tile,w//tile,tile,3).max(axis=(1,3))
    neigh = np.pad(peak,((1,1),(1,1),(0,0)),mode='edge')
    peak = np.maximum.reduce([neigh[i:i+size[1],j:j+size[0]] for i in range(3) for j in range(3)])
    light = np.clip(light, np.maximum(peak*1.08,.001), np.maximum(peak*3.2,.003))
    light_codes,light_scale = color_map(light)
    below = srgb_linear(light_codes)*light_scale < light
    light_codes += below & (light_codes < 255)
    sampled = resize_rgb(srgb_linear(light_codes)*light_scale,(w,h),Image.Resampling.BILINEAR)
    fine_codes,fine_scale = color_map(target / np.maximum(sampled,.00001))
    if not (0 < fine_scale <= 1.05):
        raise ValueError(f'Local illumination has insufficient headroom: {fine_scale}')
    return webp(fine_codes),webp(light_codes),fine_scale,light_scale


def reveal_layers(target):
    # The narrow window returns run nearly edge-on to the 4x loupe. Separate
    # dark paint and light above that range with an ADDITIVE split. Both maps
    # have identical UVs and mip footprints, so linear filtering commutes
    # with their sum. A product of separate, filtered fields does not.
    luminance = target @ np.array([.2126,.7152,.0722],dtype='f')
    shoulder = float(np.percentile(luminance[luminance>.002],95))
    dark,dark_scale = color_map(np.minimum(target,shoulder))
    lit,lit_scale = color_map(np.maximum(target-shoulder,0))
    return webp(dark),webp(lit),dark_scale,lit_scale


def build(source, passes, output):
    if source.resolve()==output.resolve():
        raise ValueError('Keep the first lighting study intact')
    doc,binary = scene_bytes(source)
    views,images,textures = doc['bufferViews'],doc['images'],doc['textures']
    blobs = embedded_views(doc,binary)
    for name in ('continuous-walls','wall-finish'):
        mat = next(m for m in doc['materials'] if m['name']=='Weighbridge '+name)
        extra = mat['extras']
        old = extra.pop('bakedRadianceHalf')
        light_view = old['bufferView']
        base_info = mat['pbrMetallicRoughness']['baseColorTexture']
        base_texture = textures[base_info['index']]
        image = base_texture.pop('source')
        fine_view = images[image]['bufferView']
        previous = len(blobs[light_view])+len(blobs[fine_view])
        target = decode(blobs[light_view],old).view('<f2').astype('f')
        if name == 'continuous-walls':
            paint,incident = [np.load(passes/(name+'-'+suffix+'.npy')) for suffix in ('colour','light')]
            assert 'westWindowLight' in extra and target.shape == (1344,2304,3)
            # Match the first study's crop, preserving mip guards. Its
            # approved three west-wall textures stay in their original views.
            paint = np.concatenate((paint[:992],paint[1952:]),axis=0)
            incident = np.concatenate((incident[:248],incident[488:]),axis=0)
            fine,light,fine_scale,light_scale = daylight_layers(target,paint,incident)
        else:
            transform=base_info['extensions']['KHR_texture_transform']
            assert transform['scale']==[1,2] and transform.get('offset',[0,0])==[0,0]
            assert target.shape == (1280,2560,3)
            fine,light,fine_scale,light_scale = reveal_layers(target)
        assert len(fine)+len(light) < previous
        blobs[fine_view],blobs[light_view] = fine,light
        images[image]['mimeType'] = 'image/webp'
        base_texture['extensions'] = {'EXT_texture_webp':{'source':image}}
        light_image,light_texture = len(images),len(textures)
        images.append({'bufferView':light_view,'mimeType':'image/webp'})
        textures.append({'sampler':base_texture['sampler'],'extensions':{'EXT_texture_webp':{'source':light_image}}})
        extra.pop('bakedRadianceScale',None)
        extra['fixedDaylight'] = {'light':light_texture,'lightScale':light_scale,'fineScale':fine_scale}
        if name=='wall-finish':
            extra['fixedDaylight']['additive'] = True
        print(f'{name}: {previous:,} -> {len(fine):,} + {len(light):,} bytes')

    fine = next(m for m in doc['meshes'] if m['name']=='Weighbridge fine')['primitives'][0]
    colour = doc['accessors'][fine['attributes']['COLOR_0']]
    view_id = colour['bufferView']
    result = subprocess.run(['node',str(Path(__file__).with_name('pack_vertex_light.mjs')),str(source)],
                            stdout=subprocess.PIPE,check=True).stdout
    length = int.from_bytes(result[:4], 'little')
    packed,patch = result[4:4+length],result[4+length:]
    assert len(patch)%16==0
    print(f"Fine vertex colour: {len(blobs[view_id]):,} -> {len(packed):,} + {len(patch):,} bytes")
    assert 0 < len(packed) < len(blobs[view_id])
    blobs[view_id] = packed
    colour.update(componentType=5123,normalized=True)
    for key in ('min','max'):
        if key in colour:
            colour[key] = [round(c*65535) for c in colour[key]]
    view = views[view_id]
    view.update(byteStride=8,byteLength=colour['count']*8)
    view['extensions']['EXT_meshopt_compression']['byteStride'] = 8
    if patch:
        fine.setdefault('extras',{})['floatVertexLight'] = {'bufferView':len(views),'count':len(patch)//16}
        views.append({'buffer':0})
        blobs.append(patch)
    write_scene(doc,blobs,output)
    print(f'{source.stat().st_size:,} -> {output.stat().st_size:,} bytes')


if __name__ == '__main__':
    cli = argparse.ArgumentParser(description=__doc__)
    for key in ('source','passes','output'):
        cli.add_argument(key,type=Path)
    args = cli.parse_args()
    build(args.source,args.passes,args.output)
