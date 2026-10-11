"""Regenerate portfolio previews with Python and Pillow.

Run from any directory: python scripts/generate_work_previews.py
The source photos remain unchanged. EXIF orientation is baked into each preview.
"""

import hashlib
import json
import re
from pathlib import Path

from PIL import Image, ImageOps


PROJECT_ROOT = Path(__file__).resolve().parents[1]
SOURCE_DIRECTORY = PROJECT_ROOT / "public" / "Work Samples"
OUTPUT_DIRECTORY = PROJECT_ROOT / "public" / "work-previews"
PREVIEW_WIDTHS = (480, 960)
WEBP_QUALITY = 86


def source_hash(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def preview_slug(path):
    return re.sub(r"\s+", "-", path.stem.lower())


def main():
    sources = sorted(
        path
        for path in SOURCE_DIRECTORY.iterdir()
        if path.is_file() and path.suffix.lower() in {".jpg", ".jpeg", ".png"}
    )
    if not sources:
        raise RuntimeError("No portfolio photos were found.")
    slugs = [preview_slug(path) for path in sources]
    if len(set(slugs)) != len(slugs):
        raise RuntimeError("Portfolio filenames must produce unique preview names.")

    original_hashes = {path: source_hash(path) for path in sources}
    OUTPUT_DIRECTORY.mkdir(parents=True, exist_ok=True)
    preview_totals = {width: 0 for width in PREVIEW_WIDTHS}

    for source in sources:
        with Image.open(source) as image:
            oriented = ImageOps.exif_transpose(image)
            # The gallery's srcSet uses these widths. Fail instead of enlarging a
            # smaller new source or writing a misleading width descriptor.
            if oriented.width < max(PREVIEW_WIDTHS):
                raise RuntimeError(
                    f"{source.name} is narrower than {max(PREVIEW_WIDTHS)}px. "
                    "Update its gallery srcSet before generating smaller previews."
                )
            icc_profile = oriented.info.get("icc_profile", b"")
            rgb = oriented.convert("RGB")
            for width in PREVIEW_WIDTHS:
                height = max(1, round(rgb.height * width / rgb.width))
                preview = rgb.resize((width, height), Image.Resampling.LANCZOS)
                destination = OUTPUT_DIRECTORY / f"{preview_slug(source)}-{width}.webp"
                preview.save(
                    destination,
                    "WEBP",
                    quality=WEBP_QUALITY,
                    method=6,
                    icc_profile=icc_profile,
                )
                with Image.open(destination) as generated:
                    if generated.size != (width, height):
                        raise RuntimeError(f"Preview dimensions are invalid: {destination.name}")
                    if generated.getexif().get(274, 1) != 1:
                        raise RuntimeError(f"Preview orientation is invalid: {destination.name}")
                preview_totals[width] += destination.stat().st_size

    if any(source_hash(path) != original_hashes[path] for path in sources):
        raise RuntimeError("An original portfolio photo changed during generation.")

    original_bytes = sum(path.stat().st_size for path in sources)
    print(
        json.dumps(
            {
                "original_count": len(sources),
                "generated_count": len(sources) * len(PREVIEW_WIDTHS),
                "original_bytes": original_bytes,
                "preview_bytes_by_width": preview_totals,
                "combined_preview_bytes": sum(preview_totals.values()),
                "originals_unchanged": True,
            },
            indent=2,
        )
    )


if __name__ == "__main__":
    main()
