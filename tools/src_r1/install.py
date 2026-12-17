# joins the pieces into File3's app.js (CRLF) and style.css, then regenerates ASSET_SIZES
import subprocess, os
D = os.path.dirname(os.path.abspath(__file__)); R = os.path.dirname(os.path.dirname(D))   # the lesson folder (tools/src_r1 -> ..)
b = open(os.path.join(D, "base.js"), encoding="utf-8").read()
a = 'const XAPI_ANSWERABLE = ["PV_SUB","MENTAL_SUB","PV_ADD","MENTAL_ADD","ADD_GAME","HTO_MAT","HTO_PICK","HTO_ORDERS","HTO_SWEETS","HTO_VSUB","HTO_VMENTAL","HTO_VFIX","HTO_ROCKET"];'
assert b.count(a) == 1
b = b.replace(a, a.replace('"HTO_ROCKET"];', '"HTO_ROCKET","HTO_INV","HTO_ADD3","HTO_CHECK"];'))
a2 = '    if(/^HTO_/.test(s.type)) img("pv_flat_matched");'
assert b.count(a2) == 1
b = b.replace(a2, a2 + '\n    if(s.type === "HTO_INV" && d.story) img("char_rohan_full");                              // (MT03A01_L02_S08 r1) T1\'s warehouse: Rohan')
parts = [b] + [open(os.path.join(D, f), encoding="utf-8").read() for f in ["l1_htoi.js", "l2_inv.js", "l3_family.js", "l4_add3.js", "l5_check.js"]]
src = "".join(p if p.endswith("\n") else p + "\n" for p in parts)
open(os.path.join(R, "app.js"), "w", encoding="utf-8", newline="").write(src)
subprocess.run(["node", os.path.join(R, "tools", "gen_asset_sizes.js")], check=True, cwd=R)
t = open(os.path.join(R, "app.js"), encoding="utf-8", newline="").read().replace("\r\n", "\n")
open(os.path.join(R, "app.js"), "w", encoding="utf-8", newline="").write(t.replace("\n", "\r\n"))
f2 = open(os.path.join(D, "f2_style.css"), encoding="utf-8").read()
f3 = open(os.path.join(D, "f3_style.css"), encoding="utf-8").read().split("\n")
pvi = "\n".join(f3[3008:3131]); assert pvi.lstrip().startswith("/* ===== [pv hto inverse]")
css = f2.rstrip("\n") + "\n\n" + pvi.rstrip("\n") + "\n" + open(os.path.join(D, "inv_r1.css"), encoding="utf-8").read()
open(os.path.join(R, "style.css"), "w", encoding="utf-8", newline="").write(css)
subprocess.run(["node", "-e", "new Function(require('fs').readFileSync(process.argv[1],'utf8')); console.log('app.js parse OK')", os.path.join(R, "app.js")], check=True)
