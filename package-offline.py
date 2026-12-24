"""Package the completed offline HTML as a portable, reproducible single-entry ZIP."""
import argparse
from base64 import b64decode
import gzip
import hashlib
import json
import os
import re
from pathlib import Path
from tempfile import TemporaryDirectory
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo


def write_package(target, members):
    with TemporaryDirectory(dir=target.parent) as folder:
        staged = Path(folder)/target.name
        with ZipFile(staged, 'w') as archive:
            for name, data in members.items():
                entry = ZipInfo(name, date_time=(1980, 1, 1, 0, 0, 0))
                entry.create_system = 0
                entry.external_attr = 0x20
                archive.writestr(entry, data, compress_type=ZIP_DEFLATED, compresslevel=9)
        with ZipFile(staged) as check:
            if check.namelist() != list(members) or any(check.read(n) != data for n, data in members.items()):
                raise ValueError('The archived HTML does not match the build')
        os.replace(staged, target)
    print(f'{target} ({target.stat().st_size:,} bytes) SHA-256 {hashlib.sha256(target.read_bytes()).hexdigest()}')


def package(html):
    if html.suffix.lower() != '.html':
        raise ValueError('Expected the single-file HTML edition')
    write_package(html.with_suffix('.zip'), {html.name: html.read_bytes()})


def package_pair(directory, compact=False):
    # Classic scripts work on file:// origins. The paired launcher imports
    # only the requested group and announces readiness after those imports.
    names = {'large-format': '暗箱-大画幅取景台.html', 'shift-study': '暗箱-中画幅移轴对照台.html'}
    member = re.compile(rb'(<script type="[^"]+" id="((?:asset-[a-z0-9.-]+|weighbridge-model))"[^>]*>)([A-Za-z0-9+/=]+)</script>')
    pages = {}
    shared = {}
    first_catalogue = None
    base = Path(__file__).resolve().parent
    derived = base / '.preview' / 'compact-assets'
    overrides = {}
    if compact:
        manifest = json.loads((derived/'manifest.json').read_text(encoding='utf8'))
        expected = {'weighbridge.glb': 'weighbridge.glb',
                    'coast-west-window.webp': 'coast-west-window.avif',
                    'coast-upper-windows.webp': 'coast-upper-windows.avif'}
        if manifest.get('schema') != 1 or set(manifest['files']) != set(expected):
            raise ValueError('Invalid compact catalogue')
        for name, filename in expected.items():
            record = manifest['files'][name]
            full = base / 'public' / 'scenery' / name
            variant = derived / filename
            if (record['file'] != filename or record['original'] != hashlib.sha256(full.read_bytes()).hexdigest()
                or record['sha256'] != hashlib.sha256(variant.read_bytes()).hexdigest()):
                raise ValueError('Stale asset: '+filename)
            overrides[filename] = variant
    for edition, name in names.items():
        source = (directory/name).read_bytes()
        if f'data-edition="{edition}"'.encode() not in source[:2048]:
            raise ValueError('Unexpected edition in '+name)
        if (b' data-compact' in source[:2048]) != compact:
            raise ValueError('Mixed asset profiles in '+name)
        catalogue = json.loads(re.search(rb'id="scenery-assets">([^<]+)<', source)[1])
        if first_catalogue is None:
            first_catalogue = catalogue
        elif first_catalogue != catalogue:
            raise ValueError('The camera editions use different scene catalogues')
        seen = set()

        def externalize(match):
            opening, key, payload = match.groups()
            filename = 'scenery/'+key.decode('ascii')+'.js'
            # Verify the source bytes independently of Node's compressor
            # and the ZIP writer. Do not distribute a damaged inner stream
            # merely because the two documents contain identical text.
            if filename not in shared:
                raw = b64decode(payload, validate=True)
                model = key == b'weighbridge-model'
                if model or b'data-packed="gzip"' in opening:
                    raw = gzip.decompress(raw)
                asset = 'weighbridge.glb' if model else key.decode('ascii').removeprefix('asset-')
                original = overrides.get(asset, base / 'public' / 'scenery' / asset)
                if raw != original.read_bytes():
                    raise ValueError('Offline asset differs from source: '+asset)
            js = b'document.getElementById("'+key+b'").textContent="'+payload+b'";'
            if filename in seen or shared.setdefault(filename, js) != js:
                raise ValueError('Repeated or different scene data: '+filename)
            seen.add(filename)
            return opening+b'</script>'

        companion = next(other for other in names.values() if other != name)
        page = member.sub(externalize, source).replace(
            b'data-standalone ', f'data-standalone data-shared-assets data-companion="./{companion}" '.encode(), 1)
        ready = rb'<script(?: id="ready-[a-z-]+")?>document\.dispatchEvent\(new Event\("ready-[a-z-]+"\)\)</script>'
        pages[name], count = re.subn(ready, b'', page)
        if count != 4 or b'data-shared-assets ' not in pages[name]:
            raise ValueError('Unexpected scene startup template in '+name)
        expected = {'scenery/'+value.removeprefix('#')+'.js' for value in catalogue.values()}
        if not seen or seen != expected or seen != set(shared) or len(seen) != len(catalogue):
            raise ValueError('Incomplete or inconsistent shared asset list')
        if any('./scenery/'+n not in catalogue for n in overrides):
            raise ValueError('Incomplete compact build: '+name)
    write_package(directory/'暗箱-双版本离线包.zip', {**pages, **shared})


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('html', type=Path, nargs='?')
    parser.add_argument('--pair', action='store_true', help='Bundle both launchers with one shared scenery directory')
    parser.add_argument('--all', action='store_true', help='Verify the pair and package both individual HTML files')
    parser.add_argument('--compact', action='store_true', help='Check the separately generated compact source manifest')
    args = parser.parse_args()
    if args.pair or args.all:
        root = args.html or Path('dist/compact' if args.compact else 'dist')
        package_pair(root,args.compact)
        if args.all:
            for filename in ['暗箱-大画幅取景台.html','暗箱-中画幅移轴对照台.html']:
                package(root/filename)
    elif args.html:
        package(args.html)
    else:
        parser.error('Supply an HTML path or --pair')
