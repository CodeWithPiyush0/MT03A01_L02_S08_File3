"""Round 7: package the two generated layers at codex.md's exact sizes.

Generated art remains unchanged except technical resizing, alignment to guide
landmarks, and alpha export constraints. Round 5's front is backed up outside
the runtime assets directory before replacement.
"""
from pathlib import Path
import json
from PIL import Image
from export_codex_art import align_axis, normalize_alpha, LANCZOS

ROOT = Path(__file__).resolve().parents[2]
SOURCE = Path("C:/Users/ASUS/.codex/generated_images/01a28d1a-573c-7792-aac4-c0592e1f115c")
OUT = ROOT / "output/imagegen/r7"
OUT.mkdir(parents=True, exist_ok=True)
records = []

# User revision: plain wall, no window or shutter. Match the floor line.
bg = Image.open(SOURCE / "exec-a9653cf4-5228-472d-8fe5-8c24dab3c5ab.png").convert("RGB")
bg = align_axis(bg, [0, 852, 941], [0, 1360, 1500], 1)
bg = bg.resize((2666, 1500), LANCZOS)
bg.save(ROOT / "assets/codex/bg_godown.webp", "WEBP", quality=88, method=6)

front = Image.open(SOURCE / "exec-0cfdd09b-830e-4682-b4da-9c479021d79b.png").convert("RGBA")
front = front.resize((1200, 1064), LANCZOS)
front = align_axis(front, [0, 22, 50, 302, 334, 1200], [0, 22, 42, 304, 334, 1200], 0)
front = align_axis(front, [0, 58, 330, 361, 415, 1056, 1064], [0, 52, 326, 354, 402, 1056, 1064], 1)
front = normalize_alpha(front)
alpha = front.getchannel("A")
alpha.paste(0, (42, 402, 304, 1056))
alpha.paste(0, (0, 52, 22, 326))
alpha.paste(0, (0, 354, 22, 1056))
alpha.paste(0, (0, 1056, 1200, 1064))
front.putalpha(alpha)
front.save(ROOT / "assets/codex/t1_godown.webp", "WEBP", quality=88, method=6, exact=True)

for name, size, transparent, limit in [
    ("bg_godown", (2666, 1500), False, 400_000),
    ("t1_godown", (1200, 1064), True, 250_000),
]:
    path = ROOT / "assets/codex" / (name + ".webp")
    im = Image.open(path)
    assert im.size == size
    assert (im.mode == "RGBA") == transparent
    assert path.stat().st_size < limit
    if transparent:
        a = im.getchannel("A")
        assert a.crop((42, 402, 304, 1056)).getextrema() == (0, 0)
        assert a.crop((340, 60, 1190, 1050)).getextrema() == (255, 255)
        assert a.crop((0, 1056, 1200, 1064)).getextrema() == (0, 0)
    record = dict(file=path.relative_to(ROOT).as_posix(), width=size[0], height=size[1],
                  alpha=transparent, bytes=path.stat().st_size, quality=88)
    records.append(record)
    print(json.dumps(record))
(OUT / "assets-export.json").write_text(json.dumps(records, indent=2), encoding="utf-8")

# Review sheet only; never loaded by the lesson.
preview = Image.new("RGB", (1400, 700), "#F1F4F8")
for image, box in [(bg, (0, 40, 930, 620)), (front, (950, 40, 440, 620))]:
    image = image.convert("RGBA")
    image.thumbnail((box[2], box[3]), LANCZOS)
    preview.paste(image, (box[0], box[1]), image)
from PIL import ImageDraw
draw = ImageDraw.Draw(preview)
draw.text((12, 12), "G1-G4: bg_godown.webp", fill="#173856")
draw.text((960, 12), "T1: t1_godown.webp (v2)", fill="#173856")
preview.save(OUT / "assets-preview.png")
