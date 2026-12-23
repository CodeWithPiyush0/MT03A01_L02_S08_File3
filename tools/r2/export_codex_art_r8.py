"""Export the six generated Rohan parts into the exact guide boxes.

Only export preparation: trim generated alpha padding, fit the silhouette to
the guide's bounds, resize, normalize near-opaque alpha and encode WebP.
Runtime pivots and animation code remain unchanged.
"""
from pathlib import Path
import json
from PIL import Image, ImageDraw
from export_codex_art import normalize_alpha, LANCZOS, align_axis
ROOT = Path(__file__).resolve().parents[2]
SOURCE = Path("C:/Users/ASUS/.codex/generated_images/01a28d1a-573c-7792-aac4-c0592e1f115c")
OUT = ROOT / "output/imagegen/r8"
OUT.mkdir(parents=True, exist_ok=True)
PARTS = {
    "head": ("exec-29698a06-ac63-45c4-b2d8-fdce3499d0bc.png", (390,372), (18,19,372,366), [[195,198]]),
    "body": ("exec-a93901d3-0a5e-4cc0-8ebe-ca7c3aafede6.png", (270,372), (18,18,252,360), [[30,72],[240,72],[90,312],[180,312]]),
    "arm_back": ("exec-9f3ae9ad-5b6f-4547-ad03-230da31cb957.png", (108,300), (9,9,99,288), [[54,36]]),
    "arm_front": ("exec-c802e905-47c5-4889-bb9c-7ee8b61f37fc.png", (108,300), (9,9,99,246), [[54,36]]),
    "hand": ("exec-370f7c54-e066-4f31-ab68-9b2e4145f1f9.png", (84,84), (12,12,72,72), [[42,42]]),
    "leg": ("exec-3bbe8739-29b9-455e-9a0c-db51f33add35.png", (120,294), (9,18,111,285), [[42,18]]),
}
records = []
for name, (source, size, bounds, pivots) in PARTS.items():
    dest = ROOT / "assets/codex" / ("rohan_" + name + ".webp")
    if dest.exists():
        raise SystemExit("Refusing to overwrite existing new sprite: " + str(dest))
    im = Image.open(SOURCE / source).convert("RGBA")
    # Find the actual sprite, ignoring tiny generation-alpha specks.
    visible = im.getchannel("A").point(lambda v:255 if v >= 128 else 0).getbbox()
    x0,y0,x1,y1 = bounds
    sprite = normalize_alpha(im.crop(visible).resize((x1-x0,y1-y0), LANCZOS))
    canvas = Image.new("RGBA", size)
    canvas.paste(sprite, (x0,y0))
    if name == "leg":
        # The shoe's top and sole match the guide's y234/y270/y285 lines.
        canvas = align_axis(canvas, [0, 241, 272, 285, 294], [0, 234, 270, 285, 294], 1)
    canvas.save(dest, "WEBP", quality=88, method=6, exact=True)
    check = Image.open(dest)
    assert check.size == size and check.mode == "RGBA"
    alpha = check.getchannel("A")
    assert alpha.getextrema() == (0,255)
    if name == "head":
        assert alpha.getpixel((195,216)) == 255
        assert alpha.getpixel((195,285)) == 255
    if name.startswith("arm"):
        assert alpha.getpixel((54,36)) == 255
    if name == "body":
        assert all(alpha.getpixel(tuple(p)) == 255 for p in pivots)
    if name == "hand":
        assert alpha.getpixel((42,42)) == 255
    if name == "leg":
        assert alpha.crop((0,285,120,294)).getextrema() == (0,0)
    assert dest.stat().st_size < 250000
    row = dict(file=dest.relative_to(ROOT).as_posix(), width=size[0],height=size[1],
               alpha=True,quality=88,bytes=dest.stat().st_size,pivots=pivots,
               guide_bounds=bounds,source=source,source_alpha_bounds=visible)
    records.append(row)
    print(json.dumps(row))
(OUT / "assets-export.json").write_text(json.dumps(records,indent=2),encoding="utf-8")
preview = Image.new("RGB",(1200,550),"#EEF2F6")
draw = ImageDraw.Draw(preview)
for i,name in enumerate(PARTS):
    im = Image.open(ROOT / "assets/codex" / ("rohan_"+name+".webp")).convert("RGBA")
    im.thumbnail((190,490),LANCZOS)
    x=200*i+(200-im.width)//2
    preview.paste(im,(x,45),im)
    draw.text((200*i+12,15),name,fill="#173856")
preview.save(OUT/"parts-preview.png")
