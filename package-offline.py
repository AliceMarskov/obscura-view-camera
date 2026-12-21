"""Package the completed offline HTML as a portable, reproducible single-entry ZIP."""
import argparse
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


def package_pair(directory):
    # Classic scripts can be loaded from a neighbouring file on file:// origins.
    # Keep their order relative to the original scene-ready events and worker boot.
    names = {'large-format': '暗箱-大画幅取景台.html', 'shift-study': '暗箱-中画幅移轴对照台.html'}
    member = re.compile(rb'(<script type="[^"]+" id="((?:asset-[a-z0-9.-]+|weighbridge-model))"[^>]*>)([A-Za-z0-9+/=]+)</script>')
    pages = {}
    shared = {}
    first_catalogue = None
    for edition, name in names.items():
        source = (directory/name).read_bytes()
        if f'data-edition="{edition}"'.encode() not in source[:2048]:
            raise ValueError('Unexpected edition in '+name)
        catalogue = json.loads(re.search(rb'id="scenery-assets">([^<]+)<', source)[1])
        if first_catalogue is None:
            first_catalogue = catalogue
        elif first_catalogue != catalogue:
            raise ValueError('The camera editions use different scene catalogues')
        seen = set()

        def externalize(match):
            opening, key, payload = match.groups()
            filename = 'scenery/'+key.decode('ascii')+'.js'
            js = b'document.getElementById("'+key+b'").textContent="'+payload+b'";'
            if filename in seen or shared.setdefault(filename, js) != js:
                raise ValueError('Repeated or different scene data: '+filename)
            seen.add(filename)
            return opening+b'</script><script src="./'+filename.encode('ascii')+b'"></script>'

        companion = next(other for other in names.values() if other != name)
        pages[name] = member.sub(externalize, source).replace(
            b'data-standalone ', f'data-standalone data-companion="./{companion}" '.encode(), 1)
        expected = {'scenery/'+value.removeprefix('#')+'.js' for value in catalogue.values()}
        if not seen or seen != expected or seen != set(shared) or len(seen) != len(catalogue):
            raise ValueError('Incomplete or inconsistent shared asset list')
    write_package(directory/'暗箱-双版本离线包.zip', {**pages, **shared})


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('html', type=Path, nargs='?')
    parser.add_argument('--pair', action='store_true', help='Bundle both launchers with one shared scenery directory')
    args = parser.parse_args()
    if args.pair:
        package_pair(args.html or Path('dist'))
    elif args.html:
        package(args.html)
    else:
        parser.error('Supply an HTML path or --pair')
