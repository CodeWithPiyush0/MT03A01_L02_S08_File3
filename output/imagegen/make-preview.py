from pathlib import Path
from PIL import Image, ImageDraw
root = Path(__file__).resolve().parents[2]
sheet = Image.new("RGB", (1200, 1000), "#F2F5F8")
draw = ImageDraw.Draw(sheet)
panels = [
 ("t1_godown", (0, 0, 560, 550)),
 ("t1_sky", (570, 0, 630, 285)),
 ("t1_inside", (570, 290, 630, 270)),
 ("t1_road", (0, 560, 1200, 120)),
 ("t1_hills", (0, 690, 1200, 200)),
 ("truck_cab_blue", (0, 900, 600, 100)),
 ("truck_wheel", (600, 900, 600, 100)),
]
for name, (x, y, w, h) in panels:
    im = Image.open(root / "assets/codex" / (name + ".webp")).convert("RGBA")
    im.thumbnail((w - 24, h - 30), Image.Resampling.LANCZOS)
    sheet.paste(im, (x + 12, y + 25), im)
    draw.text((x + 12, y + 5), name, fill="#203A54")
sheet.save(root / "output/imagegen/t1-assets-preview.png")
print("Asset preview saved")
