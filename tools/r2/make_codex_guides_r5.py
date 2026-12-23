"""make_codex_guides_r5.py <root> <outdir> - (round 5c, codex.md) one guide per T1 picture: the lesson's own drawing of it (R5ART /
ART3), at its file size (deviceScaleFactor 2, so the guide is exactly the picture's pixel size), on a checkerboard where the
picture must be transparent, with the zones codex.md names marked on it. Muted. Prints each piece's box.
With "bare" it saves only the bare stand-in (<name>.png, transparent, no marks) - a test picture to check the hooks.
From the project root:  PYTHONUTF8=1 python tools/r2/make_codex_guides_r5.py . codex_guides   (needs Playwright, ~20 s)"""
import sys, os, threading, functools, http.server, socketserver, json
from playwright.sync_api import sync_playwright
root, out = sys.argv[1], sys.argv[2]; bare = len(sys.argv) > 3 and sys.argv[3] == "bare"
os.makedirs(out, exist_ok=True)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def handle(self):
        try: super().handle()
        except (ConnectionAbortedError, ConnectionResetError, BrokenPipeError): pass
srv = socketserver.ThreadingTCPServer(("127.0.0.1", 0), functools.partial(Q, directory=root)); port = srv.server_address[1]
threading.Thread(target=srv.serve_forever, daemon=True).start()

JS = r"""
([id, sizes, bare])=>{
  /* the live page draws the same pieces with the same pattern ids: rename its ones, so a piece here uses its own */
  document.querySelectorAll('[id^="r5"]').forEach(e =>{ if(!e.closest('#gd')) e.id = e.id + '_live'; });
  if(bare){ document.documentElement.style.background = 'transparent'; document.body.style.background = 'transparent'; document.body.style.visibility = 'hidden'; }
  document.querySelectorAll('audio,video').forEach(a =>{ try{ a.pause(); }catch(e){} });
  const old = document.getElementById('gd'); if(old) old.remove();
  const gd = document.createElement('div'); gd.id = 'gd';
  gd.style.cssText = 'position:fixed;left:0;top:0;z-index:2147483647;padding:0;visibility:visible;background:' + (bare ? 'transparent' : '#fff') + ';';
  document.body.appendChild(gd);
  const CHK = 'repeating-conic-gradient(#e6e6e6 0 25%,#fff 0 50%) 0 0/24px 24px';
  const pic = document.createElement('div'); pic.className = 'gd-pic'; gd.appendChild(pic);
  const setPic = (w, h, transp)=>{ pic.style.cssText = 'position:relative;overflow:hidden;width:' + w + 'px;height:' + h + 'px;background:' + (bare ? 'transparent' : transp ? CHK : '#fff') + ';'; };
  const zone = (x, y, w, h, col, dash)=>{ if(bare) return; const z = document.createElement('i'); z.style.cssText = 'position:absolute;z-index:9;box-sizing:border-box;left:' + x + 'px;top:' + y + 'px;width:' + w + 'px;height:' + h + 'px;border:3px ' + (dash ? 'dashed ' : 'solid ') + col + ';'; pic.appendChild(z); };
  const line = (x, y, w, h, col)=>{ if(bare) return; const z = document.createElement('i'); z.style.cssText = 'position:absolute;z-index:9;left:' + x + 'px;top:' + y + 'px;width:' + w + 'px;height:' + h + 'px;background:' + col + ';'; pic.appendChild(z); };
  const draw = (w, h, html)=>{ const d = document.createElement('div'); d.className = 'r5c'; d.style.cssText = 'position:absolute;left:0;top:0;width:' + w + 'px;height:' + h + 'px;'; d.innerHTML = html; pic.appendChild(d); return d; };
  const C1 = '#00A3E0', C2 = '#E0007A', C3 = '#2BB24C', C4 = '#F08C00';
  const G = R5ART.G, B = R5ART.BOX, D = R5ART.D;
  if(id === 't1_sky' || id === 't1_hills' || id === 't1_road' || id === 't1_godown'){
    const b = B[id]; setPic(b.w, b.h, id !== 't1_sky'); draw(b.w, b.h, R5ART.svg(b, D[id]()));
    if(id === 't1_sky'){ zone(G.X0 - b.x + 18, G.Y0 - b.y, G.X1 - G.X0, G.Y1 - G.Y0, C1, true); }
    if(id === 't1_hills'){ line(0, 618 - b.y, b.w, 3, C4); }
    if(id === 't1_road'){ line(0, G.GL + 12 - b.y, b.w, 3, C3); line(G.BX - b.x, 0, 3, b.h, C4); }
    if(id === 't1_godown'){ zone(G.DX0 - b.x, G.DY - b.y, G.DX1 - G.DX0, G.GL + 12 - G.DY, C2, false); zone(G.SIGN.x - b.x - 6, G.SIGN.y - b.y - 6, 204, 86, C1, true); line(G.BX - b.x, 0, 3, b.h, C4); }
    return { w: b.w, h: b.h }; }
  if(id === 't1_inside'){ setPic(1333, 750, false); draw(1333, 750, R5ART.svg({ w: 1333, h: 750 }, R5ART.inside()));
    line(0, R5ART.FLOOR, 1333, 3, C3); zone(62, 62 - sizes.dy, 1209, 626, C1, true); return { w: 1333, h: 750 }; }
  if(id === 'truck_cab_blue' || id === 'truck_wheel'){
    const z = ART3.fit(560, 270), host = document.createElement('div'); host.className = 'pvh-grp'; host.style.cssText = 'position:absolute;left:0;top:0;';
    const T = ART3.truck(host, { bw: z.bw, bh: z.bh, color: 'orange' }); T.count(null);
    const P = 14, W = z.bw + 2 * P, H = z.bh + 2 * P, cabH = Math.round(Math.max(104, Math.min(196, H * .7))), cabW = Math.round(cabH * .8), rW = Math.round(Math.max(22, Math.min(40, cabH * .2)));
    const x0 = W + 8, top = H - cabH;
    if(id === 'truck_cab_blue'){ const w = cabW + 14, h = cabH + 8; setPic(w, h, true); host.style.left = -x0 + 'px'; host.style.top = -top + 'px'; pic.appendChild(host);
      T.el.querySelectorAll('.tk-eye,.tk-smile,.tk-lamp,.tk-wheel,.tk-shadow').forEach(e => e.style.visibility = 'hidden');
      T.el.querySelectorAll('.tk-body svg > rect').forEach(e => e.style.visibility = 'hidden'); return { w, h }; }
    const d = 2 * rW; setPic(d, d, true); const wh = T.el.querySelector('.tk-wheel'); wh.style.left = '0px'; wh.style.top = '0px'; pic.appendChild(wh); return { w: d, h: d }; }
  return null;
}
"""
NAMES = ["t1_sky", "t1_hills", "t1_road", "t1_godown", "t1_inside", "truck_cab_blue", "truck_wheel"]
with sync_playwright() as p:
    b = p.chromium.launch(args=["--autoplay-policy=no-user-gesture-required", "--mute-audio"])
    pg = b.new_page(viewport={"width": 1700, "height": 1100}, device_scale_factor=2)
    pg.goto("http://127.0.0.1:%d/index.html?slide=0" % port); pg.wait_for_timeout(1200)
    sizes = pg.evaluate("""()=>{ const g = {}; document.querySelectorAll('.g3-good').forEach(e =>{ const k = e._kind; if(k && !g[k]) g[k] = { w: Math.round(e._w * 10) / 10, h: Math.round(e._h * 10) / 10 }; });
      const wall = document.querySelector('[data-pic="t1_inside"]'); return { goods: g, dy: wall ? wall._y : 0 }; }""")
    print("goods", json.dumps(sizes))
    for n in NAMES:
        r = pg.evaluate(JS, [n, sizes, bare]); pg.wait_for_timeout(150)
        f = os.path.join(out, n + (".png" if bare else "_guide.png")); pg.locator("#gd .gd-pic").screenshot(path=f, animations="disabled", omit_background=bare)
        print(n, r, "->", f)
    b.close()
