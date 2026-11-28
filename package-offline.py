"""Package the completed offline HTML as a portable, reproducible single-entry ZIP."""
import argparse
import hashlib
import os
from pathlib import Path
from tempfile import TemporaryDirectory
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo


def package(html):
    if html.suffix.lower() != '.html':
        raise ValueError('Expected the single-file HTML edition')
    data = html.read_bytes()
    target = html.with_suffix('.zip')
    entry = ZipInfo(html.name, date_time=(1980, 1, 1, 0, 0, 0))
    entry.create_system = 0
    entry.external_attr = 0x20
    with TemporaryDirectory(dir=target.parent) as folder:
        staged = Path(folder)/target.name
        with ZipFile(staged, 'w') as archive:
            archive.writestr(entry, data, compress_type=ZIP_DEFLATED, compresslevel=9)
        with ZipFile(staged) as check:
            if check.namelist() != [html.name] or check.read(html.name) != data:
                raise ValueError('The archived HTML does not match the build')
        os.replace(staged, target)
    print(f'{target} ({target.stat().st_size:,} bytes); HTML SHA-256 {hashlib.sha256(data).hexdigest()}')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('html', type=Path)
    package(parser.parse_args().html)
