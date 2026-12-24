"""Account for every byte of a shipping offline HTML file and its single-entry ZIP."""
import argparse
import base64
import gzip
import hashlib
import json
import re
import struct
import zlib
from io import BytesIO
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile


def office_owners(doc):
    """Map stored views to the objects that actually sample or draw them."""
    groups = {}
    def mark(view,owner,role):
        groups.setdefault(view,set()).add((owner,role))
    def texture(index):
        entry = doc['textures'][index]
        ext = entry.get('extensions',{})
        image = ext.get('EXT_texture_avif',ext.get('EXT_texture_webp',entry))['source']
        return doc['images'][image]['bufferView']
    for mesh in doc['meshes']:
        owner = mesh['name'].removeprefix('Weighbridge ')
        for p in mesh['primitives']:
            for key,index in {'indices':p['indices'],**p['attributes']}.items():
                mark(doc['accessors'][index]['bufferView'],owner,'vertexLight' if key=='COLOR_0' else 'mesh')
            patch = p.get('extras',{}).get('floatVertexLight')
            if patch:
                mark(patch['bufferView'],owner,'vertexLight')
            m = doc['materials'][p['material']]
            e = m.get('extras',{})
            base = m['pbrMetallicRoughness'].get('baseColorTexture')
            uses = [base['index']] if base else []
            if 'bakedRadianceHalf' in e:
                mark(e['bakedRadianceHalf']['bufferView'],owner,'surface')
            if 'westWindowLight' in e:
                uses.extend(e['westWindowLight'][k] for k in ('plaster','room','sunMask'))
            if 'pupilReflection' in e:
                uses.extend(e['pupilReflection']['maps'])
            if 'doorReflection' in e:
                uses.append(e['doorReflection']['texture'])
            if 'fixedDaylight' in e:
                uses.append(e['fixedDaylight']['light'])
            for index in uses:
                mark(texture(index),owner,'surface')
    return groups


def office_contents(model):
    """Count actual stored spans. A meshopt fallback buffer has no payload in the GLB."""
    magic, version, length, header_length, kind = struct.unpack_from('<4sIII4s', model)
    if (magic, version, length, kind) != (b'glTF', 2, len(model), b'JSON'):
        raise ValueError('Invalid GLB header')
    doc = json.loads(model[20:20+header_length])
    texture_views = {im['bufferView'] for im in doc['images']}
    surfaces = {}
    for mat in doc['materials']:
        layer = mat.get('extras', {}).get('bakedRadianceHalf')
        if layer:
            surfaces[layer['bufferView']] = dict(name=mat['name'], width=layer['width'], height=layer['height'])
    spans, owners = {}, office_owners(doc)
    ownership = {}
    for index, view in enumerate(doc['bufferViews']):
        geometry = view.get('extensions', {}).get('EXT_meshopt_compression')
        stored = geometry or view
        if stored['buffer'] != 0:
            continue
        span = (stored.get('byteOffset', 0), stored['byteLength'])
        role = 'geometry' if geometry else 'radiance' if index in surfaces else 'textures' if index in texture_views else 'other'
        if span in spans and spans[span] != role:
            raise ValueError('A shared binary range has conflicting uses')
        spans[span] = role
        ownership.setdefault(span,set()).update(owners.get(index,()))
        if index in surfaces:
            surfaces[index]['bytes'] = span[1]
    totals, by_asset, end = {}, {}, 0
    for (start, size), role in sorted(spans.items()):
        if start < end or start+size > doc['buffers'][0]['byteLength']:
            raise ValueError('Unexpected overlapping or external GLB data')
        end = start+size
        totals[role] = totals.get(role, 0)+size
        users = ownership[(start,size)]
        if not users:
            asset,use = 'unreferenced','unused'
        elif len(users)==1:
            asset,use = next(iter(users))
        else:
            asset,use = 'shared','shared'
        row = by_asset.setdefault(asset,{})
        row[use] = row.get(use,0)+size
    totals['headerAndPadding'] = len(model)-sum(totals.values())
    by_asset['headerAndPadding']={'container':totals['headerAndPadding']}
    assert sum(sum(row.values()) for row in by_asset.values())==len(model)
    return dict(bytesByUse=totals,bytesByAsset=by_asset,radianceMaps=list(surfaces.values()))


def coast_contents(assets):
    # Assign each stored member once. The directional window captures are
    # separate from both building finishes and the shared material probe.
    categories = {
        'sand': ('terrain.bin','apron-sun.webp','yard-light.webp','grains.webp','sand.webp'),
        'buildingSurfaces': ('wall-patina.webp','joinery-wash.bin','timber-detail.webp','cedar-light.webp','loft-light.webp',
                             'diffuse.webp','cedar.webp','sill-traces.webp','oxide-red.webp'),
        'windowReflections': ('upper-windows.webp','west-window.webp','upper-windows.avif','west-window.avif'),
        'materialReflection': ('reflection.bin','environment.bin'),
        'sky': ('sky.hdr','sky.bin'),
        'grass': ('marram.webp','marram-light.webp'),
    }
    uses = {'coast-'+name:group for group,names in categories.items() for name in names}
    totals = {}
    for name,asset in assets.items():
        if asset['scene']!='coast':
            continue
        row = totals.setdefault(uses.get(name,'other'),dict(fileBytes=0,htmlBytes=0,zipBytes=0))
        for measure in row:
            row[measure] += asset[measure]
    return totals


def inventory(file):
    html = file.read_bytes()
    archive = file.with_suffix('.zip').read_bytes()
    with ZipFile(BytesIO(archive)) as package:
        entry, = package.infolist()
        if (entry.filename != file.name or entry.compress_type != ZIP_DEFLATED or
                entry.file_size != len(html) or entry.CRC != zlib.crc32(html)):
            raise ValueError('Expected the ZIP containing this exact HTML file')
    name_len, extra_len = struct.unpack_from('<HH', archive, entry.header_offset + 26)
    start = entry.header_offset + 30 + name_len + extra_len
    stream = memoryview(archive)[start:start + entry.compress_size]
    routes = json.loads(re.search(rb'id="scenery-assets">([^<]+)<', html)[1])
    if any(not member.startswith('#') for member in routes.values()):
        raise ValueError('Expected separately embedded binary asset members')
    names = {member[1:]: route.split('/')[-1] for route, member in routes.items()}
    spans, assets = [], {}
    position = 0
    for tag in re.finditer(rb'<script [^>]*id="([^"]+)"[^>]*>([A-Za-z0-9+/=]+)</script>', html):
        ident = tag[1].decode()
        if ident not in names and ident not in ('coast-field-worker', 'workbench-program'):
            raise ValueError('Unaccounted binary member: ' + ident)
        key = names.get(ident, ident)
        if key in assets:
            raise ValueError('Repeated member: ' + key)
        source = payload = base64.b64decode(tag[2], validate=True)
        if ident in ('coast-field-worker', 'workbench-program', 'weighbridge-model') or b'data-packed="gzip"' in html[tag.start():tag.start(2)]:
            source = gzip.decompress(payload)
        scene = 'program' if ident not in names else (
            'weighbridge' if key.startswith('weighbridge') else 'coast' if key.startswith('coast-') else 'lamp')
        assets[key] = dict(scene=scene, fileBytes=len(source), binaryBytes=len(payload),
                           htmlBytes=tag.end(2)-tag.start(2), zipBytes=0)
        if key == 'weighbridge.glb':
            assets[key]['contents'] = office_contents(source)
        if position < tag.start(2):
            spans.append((tag.start(2), 'page'))
        spans.append((tag.end(2), key))
        position = tag.end(2)
    if set(names.values()) - set(assets):
        raise ValueError('Missing scene assets')
    spans.append((len(html), 'page'))
    assets['page'] = dict(scene='program', htmlBytes=len(html)-sum(a['htmlBytes'] for a in assets.values()), zipBytes=0)
    # One DEFLATE stream spans the whole document. Attribute the actual bytes
    # consumed at successive boundaries, retaining the same decoder history.
    reader = zlib.decompressobj(-15)
    consumed = emitted = 0
    for end, key in spans:
        previous = consumed
        while emitted < end:
            part = stream[consumed:consumed+32768]
            output = reader.decompress(part, end-emitted)
            used = len(part)-len(reader.unconsumed_tail)-len(reader.unused_data)
            if not (used or output) or html[emitted:emitted+len(output)] != output:
                raise ValueError('ZIP bytes differ from the supplied HTML')
            consumed += used
            emitted += len(output)
        assets[key]['zipBytes'] += consumed-previous
    if not reader.eof or consumed != len(stream) or emitted != len(html):
        raise ValueError('Unexpected end of the ZIP member')
    groups = {name: {field: sum(a[field] for a in assets.values() if a['scene'] == name)
                     for field in ('htmlBytes', 'zipBytes')} for name in ('weighbridge', 'coast', 'lamp', 'program')}
    return dict(htmlBytes=len(html), zipBytes=len(archive), zipOverhead=len(archive)-len(stream),
                htmlSHA256=hashlib.sha256(html).hexdigest(), zipSHA256=hashlib.sha256(archive).hexdigest(),
                groups=groups, coastByUse=coast_contents(assets), assets=assets)


if __name__ == '__main__':
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument('html', type=Path)
    cli.add_argument('--json', type=Path)
    cli.add_argument('--compare', type=Path, help='Earlier release HTML with its ZIP in the same directory')
    args = cli.parse_args()
    data = inventory(args.html)
    print('Asset or scene'.ljust(28), 'HTML bytes'.rjust(12), 'ZIP bytes'.rjust(12))
    for group, values in data['groups'].items():
        print(f"{group:28s} {values['htmlBytes']:12,d} {values['zipBytes']:12,d}")
    print(f"{'ZIP headers':28s} {'':12s} {data['zipOverhead']:12,d}")
    print(f"{'Total':28s} {data['htmlBytes']:12,d} {data['zipBytes']:12,d}")
    if args.compare:
        baseline = inventory(args.compare)
        changes = {key: {field: row[field]-baseline['groups'][key][field] for field in row}
                   for key, row in data['groups'].items()}
        data['comparison'] = dict(baselineSHA256=baseline['htmlSHA256'], groups=changes,
                                  htmlBytes=data['htmlBytes']-baseline['htmlBytes'],
                                  zipBytes=data['zipBytes']-baseline['zipBytes'])
        print('Change since', args.compare)
        for name, row in changes.items():
            print(f"{name:28s} {row['htmlBytes']:+12,d} {row['zipBytes']:+12,d}")
    if args.json:
        args.json.write_text(json.dumps(data, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
