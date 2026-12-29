"""Build responsive WebP copies of site graphics. Keep the original PNGs intact."""

from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
PUBLIC = ROOT / "public"
PRODUCTS = ROOT / "src" / "assets" / "products"
OUTPUT = PUBLIC / "previews"

GRAPHICS = {
    "studio": (PUBLIC / "Wavythought Logo main-01.png", (480, 960, 1640)),
    "studio-dark": (PUBLIC / "Wavythought Logo main invert-01.png", (480, 960, 1640)),
    "shop": (PUBLIC / "Wavythought Clear Logo-01.png", (480, 800, 1200)),
    "shop-dark": (PUBLIC / "Wavythought Clear Logo white-01.png", (480, 800, 1200)),
    "smile": (PUBLIC / "Single smile.png", (480,)),
    "stickers": (PRODUCTS / "concept-01" / "both stickers.png", (480, 960)),
    "sticker": (PRODUCTS / "concept-01" / "WavyThought Sticker image.png", (480, 960)),
    "lamp": (PRODUCTS / "concept-03" / "Lamp 01.png", (480, 960)),
}


def main():
    OUTPUT.mkdir(exist_ok=True)
    for name, (source, widths) in GRAPHICS.items():
        with Image.open(source) as original:
            rgba = original.convert("RGBA")
            for width in widths:
                size = (width, round(width * rgba.height / rgba.width))
                output = OUTPUT / f"{name}-{width}.webp"
                preview = rgba.resize(size, Image.Resampling.LANCZOS)
                preview.save(output, "WEBP", quality=92, method=6)
                print(output.name, output.stat().st_size)


if __name__ == "__main__":
    main()
