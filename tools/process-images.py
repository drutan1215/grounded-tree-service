"""
Builds responsive WebP derivatives from the original company photography.

Usage:  python tools/process-images.py <folder-of-originals>
Output: src/assets/img/<name>-<width>.webp  +  src/assets/img/manifest.json

Every source below is an authentic Grounded Tree Service photo taken from the
previous website. Add new project photos by appending to SOURCES.
"""
import json
import sys
from pathlib import Path

from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "src" / "assets" / "img"
WIDTHS = [480, 800, 1200, 1800]
HERO = {"canopy-lift": 2600}  # full-bleed images get one extra, larger size

# name: (source file, optional crop box (l, t, r, b) in source pixels)
SOURCES = {
    "canopy-lift": ("WTRIMMING.webp", None),
    "climber-tall-trunk": ("markclimb.jpg", None),
    "climber-spruce": ("WREMOVAL.webp", None),
    "climber-spruce-rigging": ("wREMOVAL-DESCRIPTION.webp", None),
    "rigging-pine-removal": ("pinejob.webp", None),
    "aerial-lift-arrival": ("scottjoblift.webp", None),
    "stump-grinder": ("WSTUMPREMOVAL.webp", None),
    "stump-grinder-crew-dog": ("wSTUMP-DESCRIPTION.webp", None),
    "tracked-chipper": ("WWOODCHIPPING.webp", None),
    "chipper-backyard": ("wCHIP-DESCRIPTION.webp", None),
    "cleared-wooded-lot": ("WDEBRISREMOVAL.webp", None),
    "honeybee-trunk-section": ("honeybeeoak4.webp", None),
    "honeybee-oak-cut": ("honeybeeoak2.webp", None),
    "honeybee-trunk-truck": ("WHONEYBEEREMOVAL.webp", None),
    "balled-trees": ("MG_tree5.webp", None),
    "backyard-removal": ("kids2.jpg", None),
    "mark-clarissa": ("uniform.jpg", None),
    "mark-clarissa-helmets": ("scottjobselfie.jpeg", None),
    "clarissa-on-site": ("tomjobselfie.webp", None),
    "first-removal": ("WGREENPAGE.png", None),
    "family-on-site": ("wildflowerplotjob.webp", None),
    "tree-hug": ("treehugmorgan.webp", None),
    # Before / after pairs, cropped out of the review graphics on the old site
    "dead-tree-before": ("chaddkasper.png", (24, 22, 458, 538)),
    "dead-tree-after": ("chaddkasper.png", (483, 22, 917, 538)),
    "barn-limbs-before": ("wTRIMMINGnew-description.png", "left"),
    "barn-limbs-after": ("wTRIMMINGnew-description.png", "right"),
}


def find_panels(im):
    """Locate the two photo panels in a side-by-side graphic on a dark/white matte."""
    g = im.convert("L")
    w, h = g.size
    px = g.load()

    def is_matte(v):
        return v < 30 or v > 245

    # columns that are mostly matte inside the vertical middle band = gutters
    band = range(int(h * 0.2), int(h * 0.6), 3)
    col_photo = [sum(0 if is_matte(px[x, y]) else 1 for y in band) > len(band) * 0.6 for x in range(w)]
    runs, start = [], None
    for x, p in enumerate(col_photo + [False]):
        if p and start is None:
            start = x
        elif not p and start is not None:
            if x - start > w * 0.2:
                runs.append((start, x))
            start = None
    panels = []
    for l, r in runs[:2]:
        mid = (l + r) // 2
        rows = [sum(0 if is_matte(px[x, y]) else 1 for x in range(l, r, 3)) > (r - l) / 3 * 0.6 for y in range(h)]
        top = rows.index(True)
        bottom = h - rows[::-1].index(True)
        panels.append((l + 4, top + 4, r - 4, bottom - 4))
    return panels


def main(src_dir):
    src_dir = Path(src_dir)
    OUT.mkdir(parents=True, exist_ok=True)
    manifest = {}
    for name, (file, crop) in SOURCES.items():
        im = Image.open(src_dir / file)
        im = ImageOps.exif_transpose(im).convert("RGB")
        if crop in ("left", "right"):
            panels = find_panels(im)
            im = im.crop(panels[0] if crop == "left" else panels[1])
        elif crop:
            im = im.crop(crop)
        w, h = im.size
        cap = HERO.get(name, WIDTHS[-1])
        widths = [x for x in WIDTHS + [cap] if x < w and x <= cap] + [min(w, cap)]
        widths = sorted(set(widths))
        for tw in widths:
            th = round(h * tw / w)
            im.resize((tw, th), Image.LANCZOS).save(OUT / f"{name}-{tw}.webp", "WEBP", quality=78, method=6)
        # tiny blurred placeholder colour
        avg = im.resize((1, 1), Image.LANCZOS).getpixel((0, 0))
        manifest[name] = {"w": w, "h": h, "widths": widths, "color": "#%02x%02x%02x" % avg}
        print(f"{name:26s} {w}x{h} -> {widths}")
    (OUT / "manifest.json").write_text(json.dumps(manifest, indent=2))


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else "originals")
