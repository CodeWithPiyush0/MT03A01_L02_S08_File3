"""make_codex_guides.py <root> <outdir> [all|name,name,...] [pics] - (round 4, codex.md) draws each codex.md stand-in with the lesson's own code (ART3 / ART4 / the CSS), at its
shown size, on a checkerboard (transparent files) or as is (backdrops); marks the zones the page needs; writes the notes
beside it; and saves <name>_guide.png at deviceScaleFactor 2 (so the picture part is exactly the file size). Muted.
With "pics" it saves only the bare stand-in (<name>.png, transparent) - a test picture to check the hooks.
From the project root:  PYTHONUTF8=1 python tools/r2/make_codex_guides.py . codex_guides   (needs Playwright, ~30 s)"""
import sys, os, threading, functools, http.server, socketserver, time, json
from playwright.sync_api import sync_playwright
root, out = sys.argv[1], sys.argv[2]
os.makedirs(out, exist_ok=True)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = socketserver.ThreadingTCPServer(("127.0.0.1", 0), functools.partial(Q, directory=root)); port = srv.server_address[1]
threading.Thread(target=srv.serve_forever, daemon=True).start()

JS = r"""
([id, bare])=>{
  const old = document.getElementById('gd'); if(old) old.remove();
  const gd = document.createElement('div'); gd.id = 'gd';
  gd.style.cssText = 'position:fixed;left:0;top:0;z-index:2147483647;background:#fff;display:flex;gap:28px;padding:0 16px 16px 0;align-items:flex-start;font:600 15px/1.45 Arial,sans-serif;color:#222;';
  document.body.appendChild(gd);
  if(!document.getElementById('gdStyle')){ const st = document.createElement('style'); st.id = 'gdStyle'; st.textContent = '#gd *,#gd *::before,#gd *::after{transition:none !important;animation:none !important;} #gd .mq-opt{opacity:1 !important;scale:1 !important;}'; document.head.appendChild(st); }
  const CHK = 'repeating-conic-gradient(#e6e6e6 0 25%,#fff 0 50%) 0 0/24px 24px';
  const pic = document.createElement('div'); pic.className = 'gd-pic'; gd.appendChild(pic);
  const notes = document.createElement('div'); notes.style.cssText = 'max-width:460px;'; gd.appendChild(notes);
  const setPic = (w, h, transp)=>{ pic.style.cssText = 'position:relative;flex:none;overflow:hidden;width:' + w + 'px;height:' + h + 'px;background:' + (bare ? 'transparent' : transp ? CHK : '#fff') + ';'; };
  const zone = (x, y, w, h, col, round)=>{ const z = document.createElement('i'); z.style.cssText = 'position:absolute;z-index:99;box-sizing:border-box;left:' + x + 'px;top:' + y + 'px;width:' + w + 'px;height:' + h + 'px;border:2.5px dashed ' + col + ';' + (round ? 'border-radius:50%;' : '') + 'background:' + col + '14;'; pic.appendChild(z); };
  const dot = (x, y, col)=>{ const z = document.createElement('i'); z.style.cssText = 'position:absolute;z-index:99;left:' + (x - 6) + 'px;top:' + (y - 6) + 'px;width:12px;height:12px;border-radius:50%;background:' + col + ';box-shadow:0 0 0 2px #fff;'; pic.appendChild(z); };
  const note = (col, t)=>{ const p = document.createElement('div'); p.style.cssText = 'display:flex;gap:9px;margin:0 0 9px;'; p.innerHTML = '<span style="flex:none;width:15px;height:15px;margin-top:3px;background:' + col + '"></span><span>' + t + '</span>'; notes.appendChild(p); };
  const C1 = '#00A3E0', C2 = '#E0007A', C3 = '#2BB24C', C4 = '#F08C00', GR = '#555';
  const rule = sel =>{ for(const ss of document.styleSheets){ let rs; try{ rs = ss.cssRules; }catch(e){ continue; } for(const r of rs) if(r.selectorText === sel) return r.style.cssText; } return ''; };
  const host = (w, h)=>{ const d = document.createElement('div'); d.style.cssText = 'position:absolute;left:0;top:0;width:' + w + 'px;height:' + h + 'px;'; pic.appendChild(d); return d; };
  const R = {};

  if(id === 'bg_godown' || id === 'bg_weigh'){
    setPic(1333, 750, false);
    const b = host(1333, 750); b.style.cssText += rule('.stage[data-bg="' + (id === 'bg_godown' ? 'godown' : 'weigh') + '"]');
    zone(0, 0, 180, 170, C2, false); zone(76, 46, 1215, 84, C4, false);
    if(id === 'bg_godown'){ zone(90, 180, 1150, 480, C1, false); zone(0, 675, 1333, 75, C3, false); }
    else { zone(300, 180, 733, 200, C1, false); zone(366, 380, 600, 300, C1, false); zone(0, 697, 1333, 53, C3, false); }
    R.notes = id === 'bg_godown' ? [
      [GR, 'File: 2666 x 1500, opaque (the whole stage). G1-G4: the godown, inside.'],
      [C2, 'Swiftie\'s circle: x 0-360, y 0-340. Keep plain.'],
      [C4, 'The instruction band (a pale-blue pill #CBE8FF, open on some lines): x 153-2582, y 92-260. Keep the wall there calm and lighter than the pill.'],
      [C1, 'The middle: the card, the table of goods and the parcels cover it. Keep it plain, low-contrast cream.'],
      [C3, 'The floor: the bottom 150 px of the file (y 1350-1500). Flat, close to #DCC197 at the bottom edge (tall screens continue it below the stage).'],
      [GR, 'Detail (faint wall posts, a shelf, a sack) only near the left and right edges.']] : [
      [GR, 'File: 2666 x 1500, opaque (the whole stage). P1-P6: the weighing counter.'],
      [C2, 'Swiftie\'s circle: x 0-360, y 0-340. Keep plain.'],
      [C4, 'The instruction band (pale-blue pill): x 153-2582, y 92-260. Keep the wall there calm and lighter than the pill.'],
      [C1, 'The middle: the card with the sums (top) and the balance scale (centre, x 732-1932, y 760-1360). Keep both plain.'],
      [C3, 'The counter: the bottom 106 px (y 1394-1500), wood close to #B07C45 at the bottom edge. The scale stands just above it.'],
      [GR, 'Detail (faint posts, a window, a sack) only near the left and right edges.']];
  }
  else if(id.startsWith('lane_')){
    /* the lane exactly as T1 / T3 draw it: 1209 x 201, its gate at x 174, the floor at y 179; the picture also covers the 400 px
       left of the box (the outside, seen while the camera pans) and 20 px on the right */
    const W = 1209, H = 201, OX = 400, PW = OX + W + 20;
    setPic(PW, H, true);
    const d = host(PW, H); const L = ART4.lane(d, { x0: OX, x1: OX + W, y0: 0, floor: 179, y1: H, gx: OX + 174 });
    const keep = { lane_far: L.far, lane_mid: L.mid, lane_near: L.near }[id];
    L.els.forEach(e =>{ if(e !== keep) e.style.display = 'none'; });
    keep.querySelectorAll('.g4-ln-sign,.g4-boom,.g4-boom-hub').forEach(e => e.style.opacity = '.35');
    const G = OX + 174, GW = 74;
    zone(G - 14, 0, GW + 28, 201, C2, false);
    if(id === 'lane_far'){ zone(0, 0, G + 20, 179, C1, false); zone(G + 20, 0, PW - G - 20, 179, C3, false); }
    if(id === 'lane_mid'){ zone(G - 14, 0, GW + 28, 30, C4, false); zone(0, 177, PW, 24, C3, false); }
    if(id === 'lane_near'){ zone(PW - 20 - 118, 135, 100, 44, C4, false); }
    R.notes = {
      lane_far: [[GR, 'File: 3258 x 402, transparent below the floor line (y 358). T1 / T3: the far layer of the godown lane.'],
        [C1, 'Outside (x 0-1188): sky and a soft hill. The truck waits here, so keep it simple.'],
        [C3, 'Inside (x 1188-3258): the godown\'s back wall, a few shelves of plain boxes. Low contrast: the sums sit just above it.'],
        [C2, 'The gate (x 1120-1324): the posts are in the other layers; here only wall/sky behind them.']],
      lane_mid: [[GR, 'File: 3258 x 402, transparent. The middle layer: the ground and the gate\'s top.'],
        [C3, 'The ground strip (y 354-402): the road outside (grey-blue, x 0-1188) and the godown floor inside (wood/cement).'],
        [C4, 'The gate\'s lintel (x 1120-1324, y 0-60): plain wood. The page writes the blue «गोदाम» sign on it.'],
        [C2, 'The back post at x 1260-1296 (y 60-358). Leave the rest transparent.']],
      lane_near: [[GR, 'File: 3258 x 402, transparent. The near layer: drawn over the truck.'],
        [C2, 'The front gate post (x 1120-1164, y 60-366) and the boom\'s grey stand (x 1288-1320, y 214-358). The boom pole itself stays drawn in code (it lifts).'],
        [C4, 'Two plain crates on the floor at the right end (x 2982-3182, y 270-358).'],
        [GR, 'Everything else transparent: the truck drives behind this layer.']] }[id];
  }
  else if(id === 'truck_cab_blue' || id === 'truck_cab_orange'){
    /* the cover truck's cab (the biggest: cabW 107, cabH 134): its box (cabW + 14) x (cabH + 8) */
    const bw = 199, bh = 163, Z = ART3.size(bw, bh), w = Z.cabW + 14, h = Z.cabH + 8;
    setPic(w, h, true);
    const d = host(w, h); const tk = ART3.truck(d, { bw, bh, color: id === 'truck_cab_blue' ? 'orange' : 'blue' });
    tk.place(-Z.x0, -(Z.H - Z.cabH)); tk.el.querySelectorAll('.tk-wheel,.tk-shadow').forEach(e => e.style.display = 'none');
    const cw = Z.cabW, ch = Z.cabH;
    zone(cw * .2, ch * .14, cw * .62, ch * .4, C1, false); zone(cw * .72, ch * .64, cw * .24, ch * .14, C2, false);
    zone(cw - 9 - ch * .1, ch * .8 - ch * .1, ch * .2, ch * .2, C4, true); dot(cw * .55, ch + 8, C3);
    R.notes = [[GR, 'File: 242 x 284, transparent. The truck\'s cab, facing RIGHT, seen from the side. ' + (id === 'truck_cab_blue' ? 'Blue (#3F86D1) with a darker edge: the orange truck\'s cab.' : 'Orange (#F6A93B) with a darker edge: the blue truck\'s cab.')],
      [C1, 'The window (a slanted pane, x 42-176, y 38-144): plain light-blue glass. The page draws the big friendly eyes in it.'],
      [C2, 'The smile (x 156-208, y 172-208): keep this front panel plain; the page draws the smile.'],
      [C4, 'The headlamp (round, centre about 196, 214): keep plain; the page draws a lamp that glows.'],
      [C3, 'The wheel goes over the bottom edge here (the page draws and spins the wheels). No wheels in the picture.'],
      [GR, 'The left edge joins the cargo box (drawn in code). A small bumper at the bottom right is fine.']];
  }
  else if(id === 'truck_wheel'){
    setPic(54, 54, true); const d = host(54, 54); d.innerHTML = '<i class="tk-wheel" style="position:absolute;left:0;top:0;width:54px;height:54px"></i>';
    const tk = ART3.truck(document.createElement('div'), { bw: 100, bh: 50 }); d.firstChild.innerHTML = tk.el.querySelector('.tk-wheel').innerHTML;
    zone(0, 0, 54, 54, C2, true);
    R.notes = [[GR, 'File: 108 x 108, transparent. One truck wheel: a dark tyre and a light hub, seen straight on, centred in the square.'],
      [C2, 'The page spins it while the truck drives, so make it look right at any angle (a few bolts are fine, no text).']];
  }
  else if(id === 'card_paper'){
    setPic(128, 128, true);
    const d = host(128, 128); const c = document.createElement('div'); c.className = 'g4-card'; c.style.cssText = 'left:0;top:0;width:128px;height:128px;'; d.appendChild(c);
    zone(0, 0, 32, 32, C2, false); zone(96, 0, 32, 32, C2, false); zone(0, 96, 32, 32, C2, false); zone(96, 96, 32, 32, C2, false);
    zone(32, 32, 64, 64, C1, false);
    R.notes = [[GR, 'File: 256 x 256, transparent at the corners. A sheet of thick cream paper (the card the sums are written on). The page stretches it to any size like a 9-slice frame.'],
      [C2, 'The 4 corners (64 x 64 each) are kept as they are: put the rounded paper corners there.'],
      [GR, 'The 4 edges between them are stretched: keep each edge the same all along (no marks, no tears).'],
      [C1, 'The centre is stretched over the whole writing area: one plain, even cream (#FFFDF8). No lines, no texture that shows when stretched.'],
      [GR, 'A soft border (warm beige #E9D3A6) inside the outer 16 px is fine. The page draws the tape at the top itself.']];
  }
  else if(id === 'parcel' || id === 'parcel_wide'){
    const wide = id === 'parcel_wide', w = wide ? 300 : 214, h = 108;
    setPic(w, h, true);
    const d = host(w, h);
    const box = document.createElement('div'); box.className = 'mq-opts g3-parcels in'; box.style.cssText = 'position:absolute;left:0;top:0;margin:0;padding:0;transform:none;display:block;width:' + w + 'px;height:' + h + 'px;';
    const o = document.createElement('button'); o.className = 'mq-opt g3-parcel' + (wide ? ' g3-parcel-w' : ''); o.style.cssText = 'position:absolute;left:0;top:0;margin:0;';
    o.innerHTML = '<i class="g3-pc-tape"></i><b class="g3-pc-lab' + (wide ? ' pvi-mini-h' : '') + '">' + (wide ? '258<i>+</i>147' : '405') + '</b>';
    box.appendChild(o); d.appendChild(box);
    const lb = o.querySelector('.g3-pc-lab'), r0 = pic.getBoundingClientRect(), rl = lb.getBoundingClientRect(), ro = o.getBoundingClientRect();
    R.size = [Math.round(ro.width), Math.round(ro.height)];
    zone(rl.left - r0.left - 6, rl.top - r0.top - 4, rl.width + 12, rl.height + 8, C1, false);
    R.lab = [Math.round((rl.left - ro.left - 6) * 2), Math.round((rl.top - ro.top - 4) * 2), Math.round((rl.width + 12) * 2), Math.round((rl.height + 8) * 2)];
    R.notes = [[GR, 'File: ' + (wide ? '600' : '428') + ' x 216, transparent. A cardboard parcel seen from the front, a little from above: one answer the child taps. ' + (wide ? 'The wide one (G3) carries two numbers.' : '')],
      [C1, 'The label zone (file x ' + R.lab[0] + '-' + (R.lab[0] + R.lab[2]) + ', y ' + R.lab[1] + '-' + (R.lab[1] + R.lab[3]) + '): a plain white paper label. The page writes the number on it in dark blue.'],
      [GR, 'The box fills the whole canvas, edge to edge. No tape across the label, no string, no text.'],
      [GR, 'The right answer glows gold around the box (drawn by the page).']];
  }
  else if(id.startsWith('scale_') || id === 'weight'){
    /* the P pages' scale, exactly: cx 666, pivot y 430, arm 290, drop 145, pans 300 wide, base 676 */
    const S = { cx: 666, py: 430, arm: 290, drop: 145, panW: 300, base: 676 };
    const parts = { scale_post: ['.g4-sc-post', 260, 286], scale_beam: ['.g4-sc-beam', 620, 22], scale_pan: ['.g4-sc-pan-L', 300, 175], scale_dial: ['.g4-sc-dial', 120, 70], scale_chock: ['.g4-sc-chock', 64, 107], weight: ['.g4-wt', 134, 121] }[id];
    const [sel, w, h] = parts;
    setPic(w + (id === 'scale_beam' ? 0 : 0), h, true);
    const d = host(1333, 750);
    const sc = ART4.scale(d, S);
    let el = id === 'weight' ? ART4.weight(d, 243, 38) : d.querySelector(sel);
    const r0 = d.getBoundingClientRect(), re = el.getBoundingClientRect();
    d.style.left = (r0.left - re.left) + 'px'; d.style.top = (r0.top - re.top) + 'px';
    d.querySelectorAll('.g4-sc-post,.g4-sc-beam,.g4-sc-pan,.g4-sc-dial,.g4-sc-chock,.g4-sc-needle,.g4-sc-hub,.g4-wt').forEach(e =>{ if(e !== el) e.style.visibility = 'hidden'; });
    if(id === 'scale_beam'){ el.style.rotate = '0deg'; dot(20, 11, C3); dot(600, 11, C3); zone(296, -3, 28, 28, C2, true);
      R.notes = [[GR, 'File: 1240 x 44, transparent. The beam of the balance: a long, straight wooden bar, seen from the front.'],
        [C3, 'The pans hang from these two points (file x 40 and x 1200, at mid-height): small rings or pins there.'],
        [C2, 'The centre (file x 620): the page draws the round hub here, and turns the whole beam around it. Keep it symmetric.']]; }
    if(id === 'scale_post'){ dot(130, 40, C2); zone(70, 0, 120, 44, C1, false); zone(0, 236, 260, 50, C4, false);
      R.notes = [[GR, 'File: 520 x 572, transparent. The stand of the balance: one upright post on a round, heavy foot.'],
        [C2, 'The beam turns around this point (file 260, 80): the top of the post.'],
        [C1, 'The dial sits over the post\'s top (file x 140-380, y 0-88): keep that part simple.'],
        [C4, 'The foot (file y 472-572): its flat bottom on the very last row (it stands on the counter).'],
        [GR, 'The post is about 68 px wide in the file, in the middle. No beam, no pans: those are separate pictures.']]; }
    if(id === 'scale_pan'){ dot(150, 5, C2); zone(14, 40, 272, 100, C1, false); zone(4, 145, 292, 28, C4, false);
      R.notes = [[GR, 'File: 600 x 350, transparent. One pan of the balance with its strings (used for both sides).'],
        [C2, 'The hook at the top centre (file 300, 10): the pan hangs from the beam here.'],
        [C1, 'Between the strings: the weights stand here (in front of the strings). Keep it transparent.'],
        [C4, 'The dish (file y 290-346): a shallow brass dish; its flat top rim is at y 290, where the weights stand.']]; }
    if(id === 'scale_dial'){ zone(50, 8, 20, 22, C3, false); dot(60, 64, C2);
      R.notes = [[GR, 'File: 240 x 140, transparent. A half-round dial (cream face, wooden rim) over the top of the post.'],
        [C3, 'A short green mark at the top centre: "level". A few small ticks on each side are fine; no numbers.'],
        [C2, 'The page draws the red needle from here (file 120, 128) and turns it.']]; }
    if(id === 'scale_chock'){ R.notes = [[GR, 'File: 128 x 214, transparent. A wooden block stack that holds a pan still until the child answers (then it slides away).'],
        [GR, 'Plain stacked wood, flat top (the dish rests on it) and flat bottom.']]; }
    if(id === 'weight'){ const pl = el.querySelector('.g4-wt-plate'), rp = pl.getBoundingClientRect(), rw = el.getBoundingClientRect();
      const z = [rp.left - rw.left - 8, rp.top - rw.top - 4, rp.width + 16, rp.height + 8]; zone(z[0], z[1], z[2], z[3], C1, false); dot(67, 8, C2);
      R.notes = [[GR, 'File: 268 x 242, transparent. A grey iron weight (like a shop weight): a ring handle on top and a body that widens downwards.'],
        [C2, 'The ring handle at the top centre.'],
        [C1, 'The number plate zone (file about ' + Math.round(z[0] * 2) + '-' + Math.round((z[0] + z[2]) * 2) + ', y ' + Math.round(z[1] * 2) + '-' + Math.round((z[1] + z[3]) * 2) + '): keep the body plain there. The page puts a white plate with the number on it.'],
        [GR, 'Flat bottom on the last rows (it stands in a pan). No numbers or text.']]; }
  }
  else if(id === 'sb_level' || id === 'sb_tipped'){
    setPic(180, 122, true); const d = host(180, 122); d.className = 'g4-sb'; d.innerHTML = ART4.scaleIcon(id === 'sb_level');
    const s = d.firstChild; s.style.cssText = 'width:180px;height:122px;display:block;overflow:visible;';
    zone(0, 0, 180, 122, C2, false);
    R.notes = id === 'sb_level' ? [[GR, 'File: 360 x 244, transparent. A small balance scale, LEVEL: the beam straight, both pans at the same height, one same grey weight in each pan.'],
        [C2, 'It is the picture on the «बराबर» (equal) button; the page writes the word under it.'], [GR, 'Same look as the big scale (stand, beam, two brass pans).']] :
      [[GR, 'File: 360 x 244, transparent. The same small balance, TIPPED: the beam tilted about 14 degrees, the RIGHT pan down and the left pan up, a bigger weight on the right.'],
        [C2, 'It is the picture on the «बराबर नहीं» (not equal) button; the page writes the words under it.'], [GR, 'Identical stand and size to sb_level, so the two buttons look like a pair.']];
  }
  if(bare){ if(!document.getElementById('gdBare')){ const st = document.createElement('style'); st.id = 'gdBare'; st.textContent = 'html,body{background:transparent !important;} body > *:not(#gd){visibility:hidden !important;}'; document.head.appendChild(st); }
    pic.querySelectorAll(':scope > i').forEach(z => z.remove()); notes.remove(); gd.style.background = 'transparent'; gd.style.padding = '0'; }
  else if(pic.offsetWidth > 1400){ gd.style.flexDirection = 'column'; gd.style.gap = '14px'; notes.style.maxWidth = pic.offsetWidth + 'px'; notes.style.paddingLeft = '12px'; }
  if(!bare) R.notes.forEach(([c, t]) => note(c, t));
  return { w: gd.offsetWidth, h: gd.offsetHeight, size: R.size || null, lab: R.lab || null };
}
"""
IDS = ["bg_godown", "bg_weigh", "lane_far", "lane_mid", "lane_near", "truck_cab_blue", "truck_cab_orange", "truck_wheel", "card_paper",
       "parcel", "parcel_wide", "scale_post", "scale_beam", "scale_pan", "scale_dial", "scale_chock", "weight", "sb_level", "sb_tipped"]
only = sys.argv[3].split(",") if len(sys.argv) > 3 and sys.argv[3] != "all" else IDS
bare = len(sys.argv) > 4 and sys.argv[4] == "pics"
info = {}
with sync_playwright() as p:
    b = p.chromium.launch(args=["--autoplay-policy=no-user-gesture-required", "--mute-audio"])
    pg = b.new_page(viewport={"width": 2200, "height": 1100}, device_scale_factor=2); errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
    pg.goto(f"http://127.0.0.1:{port}/index.html"); time.sleep(3)
    for i in only:
        try:
            r = pg.evaluate(JS, [i, bare]); time.sleep(.4)
            if bare: pg.locator("#gd .gd-pic").screenshot(path=os.path.join(out, i + ".png"), omit_background=True)
            else: pg.locator("#gd").screenshot(path=os.path.join(out, i + "_guide.png"))
            info[i] = r
        except Exception as e: info[i] = {"err": str(e)[:300]}
    b.close()
print(json.dumps(info)); print("errors:", errs)
