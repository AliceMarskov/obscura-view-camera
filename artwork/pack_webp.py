"""Repack lossless WebP assets. Run with a list of delivery images to optimise."""
import argparse
from io import BytesIO
import os
from pathlib import Path
from tempfile import NamedTemporaryFile

from PIL import Image


def smallest_exact(image, previous=None):
    original = image.convert('RGBA').tobytes()
    metadata = {key: image.info[key] for key in ('icc_profile', 'exif', 'xmp') if key in image.info}
    best = previous
    # Keep whichever exact encoding actually wins on this image. In particular
    # transparent texels can carry valid normal or roughness channels.
    settings = [(6, 100)] if previous is not None else [(4, 80), (6, 100)]
    for method, quality in settings:
        stream = BytesIO()
        image.save(stream, 'WEBP', lossless=True, exact=True, method=method, quality=quality, **metadata)
        candidate = stream.getvalue()
        if best is not None and len(candidate) >= len(best):
            continue
        with Image.open(BytesIO(candidate)) as check:
            if check.size != image.size or check.convert('RGBA').tobytes() != original:
                raise ValueError('Lossless WebP round trip changed material data')
            if any(check.info.get(k) != v for k, v in metadata.items()):
                raise ValueError('Lossless WebP round trip changed image metadata')
        best = candidate
    return best


def repack(file):
    source = file.read_bytes()
    # Accept simple and extended lossless WebP. Do not re-encode lossy frames,
    # discard unknown RIFF chunks or flatten an animation.
    if source[:4] != b'RIFF' or source[8:12] != b'WEBP':
        raise ValueError(f'Expected WebP: {file}')
    chunks = []
    at = 12
    while at + 8 <= len(source):
        chunks.append(source[at:at+4])
        size = int.from_bytes(source[at+4:at+8], 'little')
        at += 8 + size + size % 2
    if at != len(source) or b'VP8L' not in chunks or set(chunks) - {b'VP8X', b'VP8L', b'ICCP', b'EXIF', b'XMP '}:
        return
    with Image.open(BytesIO(source)) as image:
        best = smallest_exact(image, source)
    if len(best) < len(source):
        with NamedTemporaryFile(dir=file.parent, delete=False) as output:
            staged = Path(output.name)
            output.write(best)
        try:
            os.replace(staged, file)
        finally:
            staged.unlink(missing_ok=True)
        print(f'{file.name}: {len(source):,} -> {len(best):,} bytes')


if __name__ == '__main__':
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument('files', type=Path, nargs='+')
    for path in cli.parse_args().files:
        repack(path)
