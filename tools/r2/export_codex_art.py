"""Export generated T1 artwork into the exact runtime boxes from codex.md.

Only technical export operations: crop generation padding, align structural
landmarks to the guides, normalize alpha, resize and encode WebP. No maths is
painted here. Generated source PNGs remain untouched.
"""
from pathlib import Path
import argparse, json
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
SOURCES = {
    "t1_godown": ("exec-2b067563-246f-43e1-a708-31780bbb1bab.png", (1200, 1064)),
    "t1_road": ("exec-32ad11c0-be6a-451d-ad7c-acf60cac0745.png", (3200, 264)),
    "t1_hills": ("exec-ed031522-2b8d-4d65-9bb7-0b951886e43c.png", (2920, 524)),
    "t1_sky": ("exec-4fc5438f-d35c-4a92-80e3-adc2c51afd43.png", (2800, 1400)),
    "t1_inside": ("exec-06290c8b-5304-48a2-a8ba-de2efbd9bf7b.png", (2666, 1500)),
    "truck_cab_blue": ("exec-742cf415-1f3b-4b0b-917a-7e72faff6dc8.png", (264, 310)),
    "truck_wheel": ("exec-dd365ecc-5621-497f-bed6-d71baea735d3.png", (116, 116)),
}
LANCZOS = Image.Resampling.LANCZOS

def align_axis(im, source, target, axis):
    size = list(im.size)
    size[axis] = target[-1]
    out = Image.new(im.mode, tuple(size))
    for s0, s1, t0, t1 in zip(source, source[1:], target, target[1:]):
        box = (s0, 0, s1, im.height) if axis == 0 else (0, s0, im.width, s1)
        shape = (t1 - t0, im.height) if axis == 0 else (im.width, t1 - t0)
        out.paste(im.crop(box).resize(shape, LANCZOS), (t0, 0) if axis == 0 else (0, t0))
    return out

def normalize_alpha(im):
    a = im.getchannel("A").point(lambda v: 0 if v < 128 else 255 if v >= 240 else v)
    im.putalpha(a)
    return im

def export(source_dir):
    out = ROOT / "assets/codex"
    out.mkdir(parents=True, exist_ok=True)
    report = []
    for name, (filename, size) in SOURCES.items():
        dest = out / (name + ".webp")
        if dest.exists():
            raise SystemExit("Refusing to overwrite existing asset: " + str(dest))
        im = Image.open(source_dir / filename)
        if name == "t1_godown":
            im = im.convert("RGBA").resize(size, LANCZOS)
            im = align_axis(im, [0, 27, 49, 298, 334, 1200], [0, 22, 42, 304, 334, 1200], 0)
            im = align_axis(im, [0, 56, 324, 354, 410, 1056, 1064], [0, 52, 326, 354, 402, 1056, 1064], 1)
            im = normalize_alpha(im)
            alpha = im.getchannel("A")
            # Exact guide cut-outs; the shutter may occupy only y354..402.
            alpha.paste(0, (42, 402, 304, 1056))
            alpha.paste(0, (0, 52, 22, 326))
            alpha.paste(0, (0, 354, 22, 1056))
            alpha.paste(0, (0, 1056, 1200, 1064))
            im.putalpha(alpha)
        elif name == "t1_road":
            # The generator placed the requested wide road between unused strips.
            im = im.convert("RGB").crop((0, 408, 1381, 508))
            im = align_axis(im, [0, 8, 16, 35, 100], [0, 20, 32, 92, 264], 1)
            im = im.resize(size, LANCZOS)
        elif name == "t1_hills":
            # Keep the full hill silhouette and opaque bottom; discard alpha padding.
            im = normalize_alpha(im.convert("RGBA").crop((0, 156, 2117, 540)).resize(size, LANCZOS))
        elif name == "t1_inside":
            im = align_axis(im.convert("RGB"), [0, 596, 941], [0, 940, 1500], 1).resize(size, LANCZOS)
        elif name == "t1_sky":
            im = im.convert("RGB").resize(size, LANCZOS)
        else:
            im = normalize_alpha(im.convert("RGBA").resize(size, LANCZOS))
        im.save(dest, "WEBP", quality=88, method=6, exact=True)
        reloaded = Image.open(dest)
        assert reloaded.size == size, (name, reloaded.size)
        alpha = reloaded.getchannel("A") if reloaded.mode == "RGBA" else None
        if name == "t1_godown":
            assert alpha.crop((42, 402, 304, 1056)).getextrema() == (0, 0)
            assert alpha.crop((340, 60, 1190, 1050)).getextrema() == (255, 255)
            assert alpha.crop((0, 1056, 1200, 1064)).getextrema() == (0, 0)
        if name == "t1_hills":
            assert alpha.crop((0, 510, size[0], 524)).getextrema() == (255, 255)
        if alpha is not None:
            assert alpha.getextrema() == (0, 255)
        limit = 400_000 if name in {"t1_road", "t1_hills", "t1_sky", "t1_inside"} else 250_000
        assert dest.stat().st_size < limit, (name, dest.stat().st_size)
        row = dict(file=dest.relative_to(ROOT).as_posix(), width=size[0], height=size[1],
                   bytes=dest.stat().st_size, alpha=alpha is not None, quality=88, source=filename)
        report.append(row)
        print(json.dumps(row))
    (ROOT / "output/imagegen/t1-assets-export.json").write_text(json.dumps(report, indent=2), encoding="utf-8")

if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("source_dir", type=Path)
    export(parser.parse_args().source_dir)
