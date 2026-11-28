"""Trim static surface atlases against the triangles in the final office mesh."""
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

from packed_radiance import decode, encode, ENCODING


def array(doc, binary, index):
    a = doc['accessors'][index]
    view = doc['bufferViews'][a['bufferView']]
    dtype = {5121: 'u1', 5123: '<u2', 5125: '<u4', 5126: '<f4'}[a['componentType']]
    channels = {'SCALAR': 1, 'VEC2': 2}[a['type']]
    item = np.dtype(dtype).itemsize
    if a.get('sparse') or view['buffer'] != 0:
        raise ValueError('Expected an embedded Blender UV or index array')
    return np.ndarray((a['count'], channels), dtype, buffer=binary,
                      offset=view.get('byteOffset', 0) + a.get('byteOffset', 0),
                      strides=(view.get('byteStride', channels * item), item))


def half_bounds(first, last, size):
    """Halve only at aligned mip boundaries, including the filter footprint."""
    offset = 0
    while size % 2 == 0 and size >= 64:
        mid = offset + size // 2
        if last <= mid:
            size //= 2
        elif first >= mid:
            offset, size = mid, size // 2
        else:
            break
    return offset, offset + size


def trim_radiance(doc, binary):
    replacements, crops = {}, {}
    materials = doc['materials']
    for i, material in enumerate(materials):
        layer = material.get('extras', {}).get('bakedRadianceHalf')
        if not layer:
            continue
        info = material['pbrMetallicRoughness']['baseColorTexture']
        texture = doc['textures'][info['index']]
        image = texture['source']
        sampler = doc['samplers'][texture['sampler']] if 'sampler' in texture else {}
        # This exporter owns one clamp-to-edge chart and one compatibility
        # image per receiver. Shared or transformed maps need joint analysis.
        if (sampler.get('wrapS') != 33071 or sampler.get('wrapT') != 33071 or
                info.get('extensions') or sum(t.get('source') == image for t in doc['textures']) != 1 or
                sum(m['pbrMetallicRoughness'].get('baseColorTexture', {}).get('index') == info['index']
                    for m in materials) != 1 or
                sum(m.get('extras', {}).get('bakedRadianceHalf', {}).get('bufferView') == layer['bufferView']
                    for m in materials) != 1):
            continue
        width, height = layer['width'], layer['height']
        mask = Image.new('1', (width, height))
        pen = ImageDraw.Draw(mask)
        for mesh in doc['meshes']:
            for primitive in mesh['primitives']:
                if primitive.get('material') != i:
                    continue
                if primitive.get('mode', 4) != 4:
                    raise ValueError('Surface receiver must contain triangles')
                uv_i = primitive['attributes']['TEXCOORD_' + str(info.get('texCoord', 0))]
                uv = array(doc, binary, uv_i)
                if doc['accessors'][uv_i].get('normalized'):
                    uv = uv.astype('f8') / np.iinfo(uv.dtype).max
                if not np.all((uv >= 0) & (uv <= 1)):
                    raise ValueError('Expected a non-wrapping surface atlas')
                # Texel centres, with a conservative margin added below.
                pixels = np.rint(uv * [width, height] - .5).astype(int)
                ids = (array(doc, binary, primitive['indices']).ravel()
                       if 'indices' in primitive else np.arange(len(uv)))
                for triangle in pixels[ids.reshape(-1, 3)]:
                    pen.polygon([tuple(point) for point in triangle.tolist()], fill=1)
        box = mask.getbbox()
        if not box:
            continue
        guard = 16
        x0, x1 = half_bounds(max(0, box[0]-guard), min(width, box[2]+guard), width)
        y0, y1 = half_bounds(max(0, box[1]-guard), min(height, box[3]+guard), height)
        if (x1-x0, y1-y0) == (width, height):
            continue
        crop = (x0, y0, x1, y1)
        cropped_width, cropped_height = x1-x0, y1-y0
        block = 16
        if cropped_width % block or cropped_height % block:
            continue
        view = doc['bufferViews'][layer['bufferView']]
        start = view.get('byteOffset', 0)
        source = decode(binary[start:start + view['byteLength']], layer)[y0:y1,x0:x1]
        # Keep complete blocks that touch a UV island plus one neighbouring
        # block on every side. Distant mips still receive the linear mean of
        # the discarded surfaces instead of a black fringe.
        rows, cols = cropped_height // block, cropped_width // block
        used = np.asarray(mask.crop(crop)).reshape(rows,block,cols,block).any(axis=(1,3))
        keep = np.asarray(Image.fromarray(used.astype('uint8')).filter(ImageFilter.MaxFilter(3)), dtype=bool)
        blocks = source.reshape(rows,block,cols,block,3)
        means = blocks.view('<f2').mean(axis=(1,3), dtype='f4').astype('<f2').view('<u2')
        words = np.where(keep[:,None,:,None,None], blocks, means[:,None,:,None,:]).reshape(source.shape)
        if not np.array_equal(words[np.asarray(mask.crop(crop))], source[np.asarray(mask.crop(crop))]):
            raise ValueError('A referenced radiance texel changed')
        packed = encode(words)
        if len(packed) >= view['byteLength']:
            continue
        layer.update(width=cropped_width, height=cropped_height, encoding=ENCODING)
        if not np.array_equal(decode(packed, layer), words):
            raise ValueError('Cropped lighting failed its lossless round trip')
        info['extensions'] = {'KHR_texture_transform': {
            'scale': [width/cropped_width, height/cropped_height],
            'offset': [-x0/cropped_width, -y0/cropped_height]}}
        for key in ('extensionsUsed', 'extensionsRequired'):
            if 'KHR_texture_transform' not in doc.setdefault(key, []):
                doc[key].append('KHR_texture_transform')
        replacements[layer['bufferView']] = packed
        crops[image] = crop
        print(f"{material['name']}: {width} x {height} -> {cropped_width} x {cropped_height}, "
              f"{np.asarray(mask).mean():.1%} indexed coverage, {len(packed):,} bytes")
    return replacements, crops
