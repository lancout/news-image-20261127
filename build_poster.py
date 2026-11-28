#!/usr/bin/env python3
"""Build entry.png for the make.fun bounty news-image-20261127 (v2).

The v2 poster illustration (poster-raw.png, generated for this entry) is
normalized here into the shipped entry.png:

- resized to at most 1024x1024 pixels (the bounty gate limit),
- palette-quantized only if needed to stay under 1 MiB,
- written with fixed encoder settings so re-running this script on the
  same input produces byte-identical output.

The graded program is main.ts, which copies entry.png to the output
directory; this script is the build step that produces entry.png.

Usage: python3 build_poster.py [input.png] [output.png]
"""

import hashlib
import sys
from pathlib import Path

from PIL import Image

MAX_SIDE = 1024
MAX_BYTES = 1024 * 1024

HERE = Path(__file__).resolve().parent


def build(source: Path, target: Path) -> None:
    img = Image.open(source).convert("RGB")

    # Fit inside MAX_SIDE x MAX_SIDE, preserving aspect ratio.
    if max(img.size) > MAX_SIDE:
        img.thumbnail((MAX_SIDE, MAX_SIDE), Image.LANCZOS)

    def save_png(image: Image.Image) -> bytes:
        import io

        buf = io.BytesIO()
        image.save(buf, format="PNG", optimize=True)
        return buf.getvalue()

    data = save_png(img)

    # Flat editorial art quantizes cleanly; step the palette down only as
    # far as needed to fit the 1 MiB gate.
    for colors in (256, 192, 128, 96, 64):
        if len(data) <= MAX_BYTES:
            break
        quantized = img.quantize(colors=colors, method=Image.Quantize.MEDIANCUT)
        data = save_png(quantized)

    if len(data) > MAX_BYTES:
        raise SystemExit(
            f"entry.png would be {len(data)} bytes, over the 1 MiB limit"
        )

    target.write_bytes(data)

    # Read back and verify what actually landed on disk.
    check = Image.open(target)
    digest = hashlib.sha256(target.read_bytes()).hexdigest()
    print(f"wrote {target.name}: {check.size[0]}x{check.size[1]}, "
          f"{len(data)} bytes, sha256 {digest}")


if __name__ == "__main__":
    src = Path(sys.argv[1]) if len(sys.argv) > 1 else HERE / "poster-raw.png"
    dst = Path(sys.argv[2]) if len(sys.argv) > 2 else HERE / "entry.png"
    build(src, dst)
