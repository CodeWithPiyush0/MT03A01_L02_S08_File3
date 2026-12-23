"""make_codex_guides_r8.py <root> <outdir> [bare] - (round 8, part 2, codex.md) the guides for Rohan's six painted parts, drawn
from the lesson's own Rohan (R8.PARTS in tools/src_r2/r8_rohan.js), each at its file's exact size (3 px a unit of his 150 x 320
drawing), on a checkerboard (the file is transparent), with the marks codex.md names:
  magenta cross + ring   the point the part turns round (shoulder, hip) or hangs from (the hand's middle) - it must stay there
  blue dashed            the page draws over this: the face (head), the slip (hand) - keep it plain skin / plain hand
  green                  dashed circle: the round sleeve cap / hip that turns in place; solid line: the soles (the floor)
  orange dashed          where another part covers this one (the shorts over the legs' tops, the hand over the arm's end, the
                         head's neck over the collar)
Also rohan_rig_guide.png: the whole boy (450 x 960) with every part's box and every pivot - how the parts fit.
With "bare" it saves only the bare stand-in of each part (rohan_<part>.png, transparent, no marks): a test picture to check
the page's hooks. Muted. From the project root:
  PYTHONUTF8=1 python tools/r2/make_codex_guides_r8.py . codex_guides        (needs Playwright, ~15 s)"""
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
([id, bare])=>{
  document.querySelectorAll('audio,video').forEach(a =>{ try{ a.pause(); }catch(e){} });
  const P = R8.PARTS, D = P.D, B = P.BOX, K = P.PX;
  const C1 = '#00A3E0', C2 = '#E0007A', C3 = '#2BB24C', C4 = '#F08C00';
  const old = document.getElementById('gd'); if(old) old.remove();
  const gd = document.createElement('div'); gd.id = 'gd';
  gd.style.cssText = 'position:fixed;left:0;top:0;z-index:2147483647;background:' + (bare ? 'transparent' : '#fff') + ';';
  if(bare){ document.documentElement.style.background = 'transparent'; document.body.style.background = 'transparent'; document.body.style.visibility = 'hidden'; gd.style.visibility = 'visible'; }
  document.body.appendChild(gd);
  const CHK = 'repeating-conic-gradient(#e6e6e6 0 25%,#fff 0 50%) 0 0/24px 24px';
  /* marks, in the part's units; their strokes stay 2.5 px whatever the scale */
  const ns = ' vector-effect="non-scaling-stroke"';
  const pivot = (x, y)=> '<g' + '><circle cx="' + x + '" cy="' + y + '" r="3.2" fill="none" stroke="' + C2 + '" stroke-width="2.5"' + ns + '/>' +
    '<path d="M' + (x - 6) + ' ' + y + 'h12M' + x + ' ' + (y - 6) + 'v12" stroke="' + C2 + '" stroke-width="2.5"' + ns + '/></g>';
  const box = (x, y, w, h, c)=> '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="none" stroke="' + c + '" stroke-width="2.5" stroke-dasharray="8 6"' + ns + '/>';
  const ring = (x, y, r, c)=> '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="none" stroke="' + c + '" stroke-width="2.5" stroke-dasharray="8 6"' + ns + '/>';
  const hline = (y, x0, x1, c, dash)=> '<path d="M' + x0 + ' ' + y + 'H' + x1 + '" stroke="' + c + '" stroke-width="2.5"' + (dash ? ' stroke-dasharray="8 6"' : '') + ns + '/>';
  const svg = (b, inner)=> '<svg xmlns="http://www.w3.org/2000/svg" width="' + b[2] * K + '" height="' + b[3] * K + '" viewBox="' + b.join(' ') + '" style="display:block;overflow:hidden">' + inner + '</svg>';
  /* the stand-in of each part, alone, in its own units (the body: in his drawing's units) */
  const ALONE = { head: D.head, body: D.shorts + D.torso, arm_back: D.arm_back, arm_front: D.arm_front, hand: D.hand, leg: D.leg };
  /* the face as a faint hint where the page draws it (head) - the slip under the hand (hand) */
  const FACEZ = [-38, -20, 76, 66];
  const MARKS = {
    head: box(...FACEZ, C1) + hline(50, -40, 40, C4, true) + pivot(0, 0),
    body: pivot(40, 140) + pivot(110, 140) + pivot(60, 220) + pivot(90, 220) + ring(40, 140, 15, C3) + ring(110, 140, 15, C3) + box(65, 116, 20, 12, C4),
    arm_back: pivot(0, 0) + ring(0, 6, 15, C3),
    arm_front: pivot(0, 0) + ring(0, 6, 15, C3) + ring(0, 74, 10, C4),
    hand: box(-6, 62, 46, 36, C1) + pivot(0, 74),
    leg: pivot(0, 0) + hline(89, -14, 26, C3) + hline(16, -14, 26, C4, true) };
  const pic = document.createElement('div'); gd.appendChild(pic);
  let w, h, inner;
  if(id === 'rig'){
    const b = [0, 0, 150, 320]; w = 150 * K; h = 320 * K;
    const face = '<g opacity=".35">' + P.FACE.replace(/class="r8-(e2|m2|m3|br)"/g, 'display="none"') + '</g>';
    const g = (tx, ty, x)=> '<g transform="translate(' + tx + ' ' + ty + ')">' + x + '</g>';
    /* the parts first (as the page stacks them), then every mark on top */
    inner = '<ellipse cx="75" cy="315" rx="48" ry="6" fill="#00000024"/>' +
      g(60, 220, D.leg) + g(90, 220, D.leg) + g(40, 140, D.arm_back) + D.shorts + D.torso + g(75, 72, D.head + face) + g(110, 140, D.arm_front + D.hand) +
      g(60, 220, box(...B.leg, C4) + pivot(0, 0)) + g(90, 220, box(...B.leg, C4) + pivot(0, 0)) + box(...B.body, C4) +
      g(40, 140, box(...B.arm_back, C4) + pivot(0, 0)) + g(110, 140, box(...B.arm_front, C4) + box(...B.hand, C4) + pivot(0, 0)) +
      g(75, 72, box(...B.head, C4) + box(...FACEZ, C1)) + hline(309, 0, 150, C3);
    pic.innerHTML = svg(b, inner);
  } else {
    const b = B[id]; w = b[2] * K; h = b[3] * K;
    const face = id === 'head' && !bare ? '<g opacity=".3">' + P.FACE.replace(/class="r8-(e2|m2|m3|br)"/g, 'display="none"') + '</g>' : '';
    inner = ALONE[id] + face + (bare ? '' : MARKS[id]);
    pic.innerHTML = svg(b, inner);
  }
  pic.className = 'gd-pic';
  pic.style.cssText = 'width:' + w + 'px;height:' + h + 'px;background:' + (bare ? 'transparent' : CHK) + ';';
  return { w, h };
}"""

NAMES = ["head", "body", "arm_back", "arm_front", "hand", "leg"]
with sync_playwright() as p:
    b = p.chromium.launch(args=["--autoplay-policy=no-user-gesture-required", "--mute-audio"])
    pg = b.new_page(viewport={"width": 1400, "height": 1100}, device_scale_factor=1)
    pg.goto("http://127.0.0.1:%d/index.html?slide=7" % port); pg.wait_for_function("typeof R8 !== 'undefined' && R8.PARTS"); pg.wait_for_timeout(600)
    for n in NAMES + ([] if bare else ["rig"]):
        r = pg.evaluate(JS, [n, bare]); pg.wait_for_timeout(120)
        f = os.path.join(out, ("rohan_%s.png" if bare else "rohan_%s_guide.png") % n)
        pg.locator("#gd .gd-pic").screenshot(path=f, animations="disabled", omit_background=bare)
        print(os.path.basename(f), "%d x %d" % (r["w"], r["h"]))
    b.close()
srv.shutdown()
