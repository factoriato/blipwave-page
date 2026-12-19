"""Builds the site's images from the raw captures (tools/shots.mjs) and the app icon.

Icon sources (rendered from the app's icon design files, see tools/source/README.md):
  tools/source/app-icon.png  the macOS icon (1024, rounded square on the icon grid with its shadow)
  tools/source/app-mark.png  the small-size cut of the icon as a flat tile with no margin or shadow, for favicons

    python3 tools/build_images.py          # needs Pillow with WebP support

Writes, with no metadata (no EXIF, text chunks or color profiles):
  assets/icons/   icon-512.webp, favicon-32.png, favicon-64.png, apple-touch-icon.png
  assets/screens/ full windows (1600 px wide) and crops (at most 1400 px on the long side): .webp, plus .png for light ones
The Open Graph image and the App Store screenshots are rendered by tools/compose.mjs; then
    python3 tools/build_images.py strip assets/og-image.png store/*.png
"""
import json
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
RAW = ROOT / "tools" / "raw"
SCREENS = ROOT / "assets" / "screens"
ICONS = ROOT / "assets" / "icons"
SCALE = 2  # the raw captures are at device scale factor 2

# Full windows shown on the site (the hero and the two modes).
FULL = ["basic", "advanced"]
FULL_WIDTH = 1600
CROP_MAX = 1400
WEBP_QUALITY = 82
# The icon's dark tile, behind the apple-touch icon (iOS fills transparent corners itself).
TILE = (28, 29, 35, 255)


def clean(img: Image.Image) -> Image.Image:
    """A fresh image with the same pixels and nothing else attached."""
    out = Image.new(img.mode, img.size)
    out.putdata(list(img.getdata())) if img.mode == "P" else out.paste(img)
    return out


def save_pair(img: Image.Image, name: str) -> None:
    """WebP for every image; a PNG fallback for the light ones (the <img> in each <picture>, and the README)."""
    img = clean(img.convert("RGB"))
    img.save(SCREENS / f"{name}.webp", "WEBP", quality=WEBP_QUALITY, method=6)
    if not name.endswith("-dark"):
        img.save(SCREENS / f"{name}.png", "PNG", optimize=True)


def resize_to(img: Image.Image, width: int) -> Image.Image:
    if img.width == width:
        return img
    return img.resize((width, round(img.height * width / img.width)), Image.LANCZOS)


def screens() -> None:
    SCREENS.mkdir(parents=True, exist_ok=True)
    for name in FULL:
        for theme in ("light", "dark"):
            img = Image.open(RAW / f"{name}-{theme}.png")
            save_pair(resize_to(img, FULL_WIDTH), name if theme == "light" else f"{name}-dark")
    manifest = json.loads((RAW / "manifest.json").read_text())
    for key, r in manifest.items():
        img = Image.open(RAW / r["from"])
        box = tuple(v * SCALE for v in (r["x"], r["y"], r["x"] + r["w"], r["y"] + r["h"]))
        crop = img.crop(box)
        factor = min(1.0, CROP_MAX / max(crop.size))
        if factor < 1:
            crop = crop.resize((round(crop.width * factor), round(crop.height * factor)), Image.LANCZOS)
        name = key.replace("-light", "")  # light is the default file name, dark gets "-dark"
        save_pair(crop, name)


def icons() -> None:
    ICONS.mkdir(parents=True, exist_ok=True)
    src = Image.open(ROOT / "tools" / "source" / "app-icon.png").convert("RGBA")
    # The 512 icon keeps the macOS icon grid (the rounded square inside a transparent margin).
    clean(src.resize((512, 512), Image.LANCZOS)).save(ICONS / "icon-512.webp", "WEBP", quality=90, method=6)
    # Small icons: the flat tile (no shadow, no macOS margin), with a thin margin.
    square = Image.open(ROOT / "tools" / "source" / "app-mark.png").convert("RGBA")
    for size, margin, name in ((32, 1, "favicon-32.png"), (64, 2, "favicon-64.png"), (180, 0, "apple-touch-icon.png")):
        canvas = Image.new("RGBA", (size, size), TILE if size == 180 else (0, 0, 0, 0))
        inner = size - 2 * margin
        tile = square.resize((inner, inner), Image.LANCZOS)
        canvas.alpha_composite(tile, (margin, margin))
        clean(canvas).save(ICONS / name, "PNG", optimize=True)


def strip(paths: list[str]) -> None:
    """Re-saves PNGs with their pixels only (Chrome's captures, the Open Graph image, the store screenshots)."""
    for p in paths:
        img = Image.open(p)
        img.load()
        clean(img.convert("RGBA" if "A" in img.getbands() else "RGB")).save(p, "PNG", optimize=True)
        print(f"{p}  {img.size[0]}x{img.size[1]}  {Path(p).stat().st_size // 1024} KB")


if __name__ == "__main__":
    import sys

    if len(sys.argv) > 1 and sys.argv[1] == "strip":
        strip(sys.argv[2:])
        raise SystemExit
    icons()
    screens()
    for f in sorted(list(ICONS.iterdir()) + list(SCREENS.iterdir())):
        print(f"{f.relative_to(ROOT)}  {f.stat().st_size // 1024} KB")
