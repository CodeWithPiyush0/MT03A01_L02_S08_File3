"""MT03A01_L02_S08 round 2 (2026-12-18): joins File2's engine (base.js) and this lesson's round-2 modules into app.js (CRLF),
and File2's style + the inverse styles + the round-2 styles into style.css (CRLF); then regenerates ASSET_SIZES and checks
that app.js parses.  Run from anywhere:  python tools/src_r2/install.py"""
import subprocess, os
D = os.path.dirname(os.path.abspath(__file__)); R = os.path.dirname(os.path.dirname(D))
MODS = ["r2_art.js", "r4_art.js", "r2_kit.js", "r4_sync.js", "r2_godown.js", "r7_bot.js", "r6_bot.js", "r8_rohan.js", "r2_inv.js", "r2_family.js", "r2_add3.js", "r2_check.js", "r2_cover.js", "r5_tut.js", "r5_family.js"]   # (round 5, 2026-12-19) T1-T3 in File2's way; (round 7) r7_bot.js: the Scanner bot; (round 8) r8_rohan.js: Rohan (P1-P6)
b = open(os.path.join(D, "base.js"), encoding="utf-8").read()
a = 'const XAPI_ANSWERABLE = ["PV_SUB","MENTAL_SUB","PV_ADD","MENTAL_ADD","ADD_GAME","HTO_MAT","HTO_PICK","HTO_ORDERS","HTO_SWEETS","HTO_VSUB","HTO_VMENTAL","HTO_VFIX","HTO_ROCKET"];'
assert b.count(a) == 1
b = b.replace(a, a.replace('"HTO_ROCKET"];', '"HTO_ROCKET","HTO_INV","HTO_ADD3","HTO_CHECK"];'))
parts = [b] + [open(os.path.join(D, f), encoding="utf-8").read() for f in MODS]
src = "".join(p if p.endswith("\n") else p + "\n" for p in parts)
open(os.path.join(R, "app.js"), "w", encoding="utf-8", newline="").write(src)
subprocess.run(["node", os.path.join(R, "tools", "gen_asset_sizes.js")], check=True, cwd=R)
t = open(os.path.join(R, "app.js"), encoding="utf-8", newline="").read().replace("\r\n", "\n")
open(os.path.join(R, "app.js"), "w", encoding="utf-8", newline="").write(t.replace("\n", "\r\n"))
css = "".join(open(os.path.join(D, f), encoding="utf-8").read().rstrip("\n") + "\n" for f in ["f2_style.css", "inv_base.css", "r2.css", "r4.css", "r5.css", "r6.css", "r7.css", "r8.css"])
open(os.path.join(R, "style.css"), "w", encoding="utf-8", newline="").write(css.replace("\r\n", "\n").replace("\n", "\r\n"))
subprocess.run(["node", "-e", "new Function(require('fs').readFileSync(process.argv[1],'utf8')); console.log('app.js parse OK')", os.path.join(R, "app.js")], check=True)
print("app.js + style.css written")
