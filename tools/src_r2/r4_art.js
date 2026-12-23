/* ============================================================================================
   [pv hto inverse r4] MT03A01_L02_S08 (File3) round 4 (2026-12-18) - the user's 13 points. Drawn in code, each replaceable by a
   picture later (codex.md, round 4): the godown LANE of T1 / T3 (its gate on the left, a boom barrier, parallax layers), the
   BALANCE SCALE of P1-P6 (post, beam, two pans, chocks), its WEIGHTS, the two PICTURE BUTTONS (a level scale «बराबर», a tipped
   one «बराबर नहीं») that take the stamps' place, and L4 - moving an element to a place and a size (the centred layouts).
   ============================================================================================ */
/* (round 4, point 13 - codex.md) THE PICTURES: each drawn piece can be replaced by Codex's picture at assets/codex/<name>.webp. A
   picture is used only once its file is on disk (listed in ASSET_SIZES): the body gets the class pic-<name>, which switches the CSS
   from the drawn stand-in to the picture (r4.css, section 9); the truck's cab is swapped in its SVG (ART3.truck). No file: nothing
   changes, nothing is fetched. */
const PIC4 = (function(){
  const key = n => "assets/codex/" + n + ".webp";
  const has = n =>{ try{ return typeof ASSET_SIZES !== "undefined" && Object.prototype.hasOwnProperty.call(ASSET_SIZES, key(n)); }catch(e){ return false; } };
  const mark = ()=>{ try{ Object.keys(ASSET_SIZES).forEach(f =>{ const m = /^assets\/codex\/([a-z0-9_]+)\.webp$/.exec(f); if(m) document.body.classList.add("pic-" + m[1]); }); }catch(e){} };
  if(document.body) mark(); else document.addEventListener("DOMContentLoaded", mark);
  return { has, url: key };
})();
const ART4 = (function(){
  const K = PVK, { px, add, setXY } = K;
  const r1 = n => Math.round(n * 10) / 10;
  const EASE = "cubic-bezier(.45,.05,.35,1)";

  /* ---- L4: an element to (x, y) at scale s (its top-left, CSS scale from 0 0), gliding there from where it is ---- */
  function to(e, x, y, s, ms){
    s = s == null ? (e._s || 1) : s;
    const fx = e._x == null ? x : e._x, fy = e._y == null ? y : e._y, fs = e._s || 1;
    e.getAnimations().filter(a => a._l4).forEach(a => a.cancel());
    setXY(e, x, y); e.style.transformOrigin = "0 0"; e.style.scale = String(s); e._s = s;
    if(!ms || K.reduce() || (Math.abs(fx - x) < .5 && Math.abs(fy - y) < .5 && Math.abs(fs - s) < .001)) return Promise.resolve();
    const a = e.animate([{ translate: px(fx - x) + " " + px(fy - y), scale: String(fs) }, { translate: "0 0", scale: String(s) }], { duration: ms, easing: EASE });
    a._l4 = true; return a.finished.catch(()=>{});
  }

  /* ---- THE LANE (T1 / T3; point 2: "the gate of godam will be on left and its should be visible so that it will give feel of
     truck is entering in godam, you can use parallax effect, but make it more gamified feel"). The bottom strip of the card:
     outside (sky, a hill, the road) left of the gate; the gate (its lintel with the sign, a back post behind the truck, a front
     post in front of it) with a striped boom barrier that lifts for the truck; inside: the back wall with shelves of boxes, the
     floor with its lane line. Three layers for the parallax: far (sky, hill, back wall), mid (road, floor, lintel, back post),
     near (front post, boom, two crates in front). o { x0, x1, y0 (top), floor (the wheels' line), y1, gx (the gate's left) } ---- */
  function lane(par, o){
    const W = o.x1 - o.x0, H = o.y1 - o.y0, F = o.floor - o.y0, G = o.gx - o.x0, GW = 74, LT = 30;
    const layer = (cls, z)=>{ const e = add(par, "div", "g4-ln " + cls, "width:" + px(W) + ";height:" + px(H)); setXY(e, o.x0, o.y0); e.style.zIndex = z; return e; };
    const far = layer("g4-ln-far", 1), mid = layer("g4-ln-mid", 2), near = layer("g4-ln-near", 6);
    /* far: the sky and a hill outside; inside the back wall, its posts, three shelves of boxes */
    const shelf = x =>{ const sw = 150, sy = 16, sh = F - 26; let s = '<rect x="' + x + '" y="' + sy + '" width="' + sw + '" height="' + sh + '" rx="6" fill="none" stroke="#CFA56C" stroke-width="5"/>';
      [.45, .9].forEach(f => s += '<rect x="' + (x - 2) + '" y="' + r1(sy + sh * f) + '" width="' + (sw + 4) + '" height="7" rx="3" fill="#C9995C"/>');
      [[.08, .45, 3], [.1, .9, 2]].forEach(([fx, fy, n])=>{ for(let i = 0; i < n; i++){ const bw = 38, bh = 30, bx = x + sw * fx + i * (bw + 6), by = sy + sh * fy - bh;
        s += '<rect x="' + r1(bx) + '" y="' + r1(by) + '" width="' + bw + '" height="' + bh + '" rx="4" fill="#E6BF86" stroke="#C99A5E" stroke-width="2.5"/><rect x="' + r1(bx + bw * .42) + '" y="' + r1(by) + '" width="' + r1(bw * .16) + '" height="' + bh + '" fill="#F3DAAE"/>'; } });
      return s; };
    const posts = [], shelves = [];
    for(let x = G + GW + 150; x < W; x += 300) posts.push(x);
    [G + GW + 210, G + GW + 520, W - 250].filter(x => x + 150 < W - 10).forEach(x => shelves.push(x));
    far.innerHTML = '<svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" aria-hidden="true">' +
      '<defs><linearGradient id="g4sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#BFE5FF"/><stop offset="1" stop-color="#EAF7FF"/></linearGradient></defs>' +
      '<rect x="-400" y="0" width="' + (G + 420) + '" height="' + F + '" fill="url(#g4sky)"/>' +
      '<ellipse cx="' + r1(G * .35) + '" cy="' + F + '" rx="' + r1(Math.max(120, G * .7)) + '" ry="46" fill="#CDE8BC"/>' +
      '<ellipse cx="' + r1(G * .3) + '" cy="22" rx="34" ry="12" fill="#fff" opacity=".9"/>' +
      '<rect x="' + (G + 20) + '" y="0" width="' + (W - G) + '" height="' + F + '" fill="#F7EAD2"/>' +
      [...Array(Math.ceil(F / 30))].map((_, i)=> '<path d="M' + (G + 20) + ' ' + (i * 30 + 29.5) + 'H' + W + '" stroke="#EFDDBD" stroke-width="2"/>').join("") +
      posts.map(x => '<rect x="' + x + '" y="0" width="14" height="' + F + '" fill="#EAD3AA"/>').join("") +
      shelves.map(shelf).join("") + '</svg>';
    /* mid: the road outside, the floor inside (its lane line), the gate's lintel and back post, the sign */
    mid.innerHTML = '<svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" aria-hidden="true">' +
      '<rect x="-400" y="' + (F - 2) + '" width="' + (G + 440) + '" height="' + (H - F + 2) + '" fill="#A9B6C4"/>' +
      '<rect x="' + (G + 20) + '" y="' + (F - 2) + '" width="' + (W - G) + '" height="' + (H - F + 2) + '" fill="#DCC7A1"/>' +
      '<rect x="-400" y="' + (F - 3) + '" width="' + (W + 400) + '" height="5" fill="#B99C70"/>' +
      '<path d="M' + (G + GW + 30) + ' ' + r1(F + (H - F) / 2) + 'H' + W + '" stroke="#F4E6CC" stroke-width="5" stroke-dasharray="40 30"/>' +
      '<rect x="' + (G + GW - 18) + '" y="' + LT + '" width="18" height="' + (F - LT) + '" fill="#9A6A36"/>' +
      '<rect x="' + (G - 14) + '" y="0" width="' + (GW + 28) + '" height="' + LT + '" rx="6" fill="#B07A3E" stroke="#8E5F2E" stroke-width="3"/>' +
      '</svg><b class="g4-ln-sign" style="left:' + px(G + GW / 2) + ';top:' + px(2) + '">गोदाम</b>';
    /* near: the front post, the boom barrier (pivot on the back post's inner side, the pole across the lane), two crates */
    const pivX = G + GW + 4, pivY = F - 66, BL = 132;
    near.innerHTML = '<svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" aria-hidden="true">' +
      '<rect x="' + (G - 14) + '" y="' + LT + '" width="22" height="' + (F - LT + 4) + '" rx="4" fill="#C68B4A" stroke="#8E5F2E" stroke-width="3"/>' +
      '<rect x="' + (pivX - 8) + '" y="' + (pivY - 6) + '" width="16" height="' + (F - pivY + 6) + '" rx="3" fill="#6F7E91"/>' +
      [W - 118, W - 66].map((x, i)=> '<rect x="' + x + '" y="' + (F - 44 - i * 0) + '" width="48" height="44" rx="5" fill="#E2B57A" stroke="#B5844B" stroke-width="3"/><rect x="' + (x + 20) + '" y="' + (F - 44) + '" width="8" height="44" fill="#F4D9AA"/>').join("") +
      '</svg><i class="g4-boom" style="left:' + px(pivX) + ';top:' + px(pivY - 5) + ';width:' + px(BL) + '"></i><i class="g4-boom-hub" style="left:' + px(pivX - 9) + ';top:' + px(pivY - 9) + '"></i>';
    const boom = near.querySelector(".g4-boom");
    const L = { far, mid, near, boom, els: [far, mid, near], gateX: o.gx, gateW: GW, floor: o.floor };
    /* the boom lifts (a clack), or comes down */
    L.lift = (up)=>{ boom.classList.toggle("up", up !== false); try{ playSfxFile("tt_tray_fly", .18); }catch(e){} };
    /* the camera follows the truck in from outside: the layers start shifted right by P (the far one less, the near one more)
       and slide home with the drive */
    L.pan = (P, ms)=>{ if(K.reduce()) return Promise.resolve();
      const go = (e, k)=> e.animate([{ translate: px(P * k) + " 0" }, { translate: "0 0" }], { duration: ms, easing: "cubic-bezier(.3,.6,.35,1)" }).finished.catch(()=>{});
      return Promise.all([go(far, .45), go(mid, 1), go(near, 1.35)]); };
    /* a drive along the lane: the far wall drifts a little against it, the near crates more (dir +1: the truck goes right) */
    L.drift = (dir, ms)=>{ if(K.reduce()) return;
      [[far, 14], [near, 34]].forEach(([e, d])=> e.animate([{ translate: "0 0" }, { translate: px(-dir * d) + " 0", offset: .55 }, { translate: "0 0" }], { duration: ms, easing: "ease-in-out" })); };
    L.hide = on => L.els.forEach(e => e.classList.toggle("pv-hide", on !== false));
    return L;
  }

  /* ---- a WEIGHT (P1-P6): an iron weight, a ring on top, its number on a plate (F px digits). n null: «?» (P5's smudged one) ---- */
  function weightSize(F){ const pw = Math.round(2.05 * F + 26); return { w: pw + 30, h: Math.round(1.55 * F + 40), ring: 22 }; }
  function weight(par, n, F, cls){
    const S = weightSize(F), e = add(par, "div", "g4-wt " + (cls || ""), "width:" + px(S.w) + ";height:" + px(S.h + S.ring));
    e._w = S.w; e._h = S.h + S.ring; e._F = F;
    e.innerHTML = '<svg viewBox="0 0 ' + S.w + ' ' + (S.h + S.ring) + '" width="' + S.w + '" height="' + (S.h + S.ring) + '" aria-hidden="true">' +
      '<path d="M' + r1(S.w / 2 - 16) + ' ' + (S.ring + 4) + 'a16 16 0 1 1 32 0" fill="none" stroke="#5B6573" stroke-width="7"/>' +
      '<path class="g4-wt-body" d="M' + r1(S.w * .14) + ' ' + (S.ring + 2) + 'H' + r1(S.w * .86) + 'L' + (S.w - 3) + ' ' + (S.ring + S.h - 8) + 'Q' + (S.w - 3) + ' ' + (S.ring + S.h) + ' ' + (S.w - 12) + ' ' + (S.ring + S.h) +
        'H12Q3 ' + (S.ring + S.h) + ' 3 ' + (S.ring + S.h - 8) + 'Z" fill="#6B7686" stroke="#48505C" stroke-width="3" stroke-linejoin="round"/>' +
      '<path d="M' + r1(S.w * .17) + ' ' + (S.ring + 6) + 'H' + r1(S.w * .83) + '" stroke="#97A2B1" stroke-width="5" stroke-linecap="round"/></svg>' +
      '<b class="g4-wt-plate" style="font-size:' + px(F) + ';top:' + px(S.ring + (S.h - 1.25 * F - 6) / 2 + 3) + '">' + (n == null ? "?" : devNumeral(n)) + '</b>';
    if(n == null) e.classList.add("g4-wt-q"); else e.dataset.n = n;
    e._n = n;
    e.setN = v =>{ e._n = v; const b = e.querySelector(".g4-wt-plate"); b.textContent = v == null ? "?" : devNumeral(v); e.classList.toggle("g4-wt-q", v == null);
      if(v == null) delete e.dataset.n; else e.dataset.n = v; K.pop(b); };
    return e;
  }

  /* ---- THE BALANCE SCALE (P1-P6; the user's choice "Balance scale"): a post on a base, the beam pivoting on its top (a dial and
     needle show level), a pan hanging from each end (the weights stand in it), and two chocks holding the pans level until the
     child has judged. Stage px: o { cx, py (the pivot), arm (pivot to a pan's hook), drop (hook to the pan's rim), panW, base } ---- */
  function scale(par, o){
    const el = add(par, "div", "g4-sc"); setXY(el, 0, 0);
    const P = { x: o.cx, y: o.py }, arm = o.arm, drop = o.drop, panW = o.panW, base = o.base;
    const post = add(el, "div", "g4-sc-post"), pw = 34, bw = 260;
    post.innerHTML = '<svg viewBox="0 0 ' + bw + ' ' + (base - o.py + 40) + '" width="' + bw + '" height="' + (base - o.py + 40) + '" aria-hidden="true">' +
      '<path d="M' + (bw / 2 - 86) + ' ' + (base - o.py + 28) + 'Q' + (bw / 2) + ' ' + (base - o.py - 10) + ' ' + (bw / 2 + 86) + ' ' + (base - o.py + 28) + 'Z" fill="#8C6239" stroke="#6E4A28" stroke-width="4" stroke-linejoin="round"/>' +
      '<rect x="' + (bw / 2 - 110) + '" y="' + (base - o.py + 24) + '" width="220" height="14" rx="7" fill="#6E4A28"/>' +
      '<rect x="' + (bw / 2 - pw / 2) + '" y="40" width="' + pw + '" height="' + (base - o.py - 20) + '" rx="8" fill="#B07A45" stroke="#7E5530" stroke-width="4"/>' +
      '<rect x="' + (bw / 2 - pw / 2 + 7) + '" y="48" width="7" height="' + (base - o.py - 40) + '" rx="3" fill="#CF9C64"/></svg>';
    setXY(post, P.x - bw / 2, P.y - 40);
    /* the dial over the pivot (its mark at the top: level) */
    const dial = add(el, "div", "g4-sc-dial"); dial.innerHTML = '<svg viewBox="0 0 120 70" width="120" height="70" aria-hidden="true"><path d="M10 64A54 54 0 0 1 110 64Z" fill="#FFF8E6" stroke="#B07A45" stroke-width="4"/>' +
      '<path d="M60 14V26" stroke="#2E9E4A" stroke-width="5" stroke-linecap="round"/>' + [-40, -20, 20, 40].map(a => '<path d="M60 64L' + r1(60 + 46 * Math.sin(a * Math.PI / 180)) + ' ' + r1(64 - 46 * Math.cos(a * Math.PI / 180)) + '" stroke="#D9BE8E" stroke-width="2.5" stroke-dasharray="2 9"/>').join("") + '</svg>';
    setXY(dial, P.x - 60, P.y - 66);
    const needle = add(el, "i", "g4-sc-needle"); setXY(needle, P.x - 3, P.y - 50);
    /* the beam */
    const bl = 2 * arm + 40, beam = add(el, "div", "g4-sc-beam", "width:" + px(bl) + ";height:22px"); setXY(beam, P.x - bl / 2, P.y - 11);
    beam.innerHTML = '<svg viewBox="0 0 ' + bl + ' 22" width="' + bl + '" height="22" aria-hidden="true"><rect x="2" y="3" width="' + (bl - 4) + '" height="16" rx="8" fill="#C98F52" stroke="#7E5530" stroke-width="3"/>' +
      '<rect x="12" y="6" width="' + (bl - 24) + '" height="4" rx="2" fill="#E4B27A"/>' +
      [20, bl - 20].map(x => '<circle cx="' + x + '" cy="11" r="6" fill="#7E5530"/>').join("") + '</svg>';
    const hub = add(el, "i", "g4-sc-hub"); setXY(hub, P.x - 14, P.y - 14);
    /* the pans: two strings from the hook to the rim, the dish; what stands in a pan is its child (it moves with it) */
    const pan = side =>{ const p = add(el, "div", "g4-sc-pan g4-sc-pan-" + side, "width:" + px(panW) + ";height:" + px(drop + 30));
      p.innerHTML = '<svg viewBox="0 0 ' + panW + ' ' + (drop + 30) + '" width="' + panW + '" height="' + (drop + 30) + '" aria-hidden="true">' +
        '<path d="M' + (panW / 2) + ' 4L14 ' + drop + 'M' + (panW / 2) + ' 4L' + (panW - 14) + ' ' + drop + '" stroke="#8A7A66" stroke-width="3"/>' +
        '<path d="M4 ' + drop + 'H' + (panW - 4) + 'Q' + (panW - 22) + ' ' + (drop + 26) + ' ' + (panW / 2) + ' ' + (drop + 26) + 'Q22 ' + (drop + 26) + ' 4 ' + drop + 'Z" fill="#D8A256" stroke="#9A6A2E" stroke-width="4" stroke-linejoin="round"/>' +
        '<path d="M12 ' + (drop + 4) + 'H' + (panW - 12) + '" stroke="#F0C888" stroke-width="4" stroke-linecap="round"/>' +
        '<circle cx="' + (panW / 2) + '" cy="5" r="6" fill="#7E5530"/></svg>';
      p._side = side; p._items = []; return p; };
    const pans = { L: pan("L"), R: pan("R") };
    /* the chocks under the pans (wooden stands) */
    const chock = side =>{ const c = add(el, "div", "g4-sc-chock"); c._side = side; return c; };
    const chocks = { L: chock("L"), R: chock("R") };
    let th = 0;
    const S = { el, pans, chocks, P, arm, drop, panW, beam, needle, locked: true, get th(){ return th; } };
    /* where a pan hangs for a beam at angle a (deg, + = the right side down) */
    const hook = (side, a)=>{ const r = a * Math.PI / 180, sx = side === "L" ? -1 : 1; return { x: P.x + sx * arm * Math.cos(r), y: P.y + sx * arm * Math.sin(r) }; };
    const put = a =>{ th = a; beam.style.rotate = r1(a) + "deg"; needle.style.rotate = r1(a * 1.6) + "deg";
      ["L", "R"].forEach(s =>{ const h = hook(s, a); setXY(pans[s], h.x - panW / 2, h.y - 4); }); };
    put(0);
    /* the chocks stand on the base's level, under each pan's dish */
    const floorY = base + 28;
    ["L", "R"].forEach(s =>{ const h = hook(s, 0), c = chocks[s], top = h.y - 4 + drop + 26, w = 64; c.style.width = px(w); c.style.height = px(Math.max(16, floorY - top));
      setXY(c, h.x - w / 2, top); });
    S.lock = on =>{ S.locked = on !== false; ["L", "R"].forEach(s =>{ const c = chocks[s];
      if(S.locked){ c.classList.remove("out"); return; }
      c.classList.add("out"); }); try{ if(!S.locked) PVSFX.move(); }catch(e){} };
    /* the beam to angle a, swinging there and settling (a damped swing) */
    S.tilt = (a, ms)=>{ ms = ms || 1500; const a0 = th;
      if(K.reduce()){ put(a); return Promise.resolve(); }
      return new Promise(res =>{ const t0 = performance.now();
        const step = now =>{ const t = (now - t0) / ms; if(t >= 1){ put(a); res(); return; }
          const e = Math.exp(-t * 4.2) * Math.cos(t * Math.PI * 3.4); put(a + (a0 - a) * e); requestAnimationFrame(step); };
        requestAnimationFrame(step); }); };
    /* a weight into a pan (its items side by side, centred, standing on the dish) */
    S.layout = (side, ms)=>{ const p = pans[side], its = p._items, gap = 8, W = its.reduce((s, w)=> s + w._w, 0) + gap * (its.length - 1);
      let x = (panW - W) / 2; its.forEach(w =>{ const y = drop + 6 - w._h; if(ms) to(w, x, y, 1, ms); else setXY(w, x, y); x += w._w + gap; }); };
    S.add = (side, w, ms)=>{ const p = pans[side]; p.appendChild(w); p._items.push(w); S.layout(side, ms); return w; };
    S.remove = (side, w)=>{ const p = pans[side]; p._items = p._items.filter(x => x !== w); };
    S.sum = side => pans[side]._items.reduce((s, w)=> s + (w._n || 0), 0);
    /* the angle the weights give: level when equal, else a clear tip to the heavier side */
    S.want = ()=>{ const l = S.sum("L"), r = S.sum("R"); return l === r ? 0 : (r > l ? 9 : -9); };
    S.settle = ms => S.tilt(S.locked ? 0 : S.want(), ms);
    S.box = { x0: Math.min(P.x - arm - panW / 2, P.x - bw / 2), x1: Math.max(P.x + arm + panW / 2, P.x + bw / 2), y0: P.y - 70, y1: floorY + 14 };
    return S;
  }

  /* ---- the PICTURE BUTTONS (round 4, point 10: "cant we think of something else instead of stamp"; the user's choice "Level or
     tipped scale"): a small scale, level or tipped, and its word. The one tapped comes alive (its beam swings to that state) ---- */
  function scaleIcon(level){
    const a = level ? 0 : 14, r = a * Math.PI / 180, cx = 90, cy = 34, L = 62;
    const hx = s => r1(cx + s * L * Math.cos(r)), hy = s => r1(cy + s * L * Math.sin(r));
    const pan = s => '<g class="g4-sb-pan g4-sb-pan-' + (s < 0 ? "l" : "r") + '" style="--dy:' + r1(s * L * Math.sin(r)) + 'px"><path d="M' + r1(cx + s * L) + ' ' + cy + 'L' + r1(cx + s * L - 22) + ' ' + (cy + 40) + 'M' + r1(cx + s * L) + ' ' + cy + 'L' + r1(cx + s * L + 22) + ' ' + (cy + 40) + '" stroke="#8A7A66" stroke-width="3"/>' +
      '<path d="M' + r1(cx + s * L - 28) + ' ' + (cy + 40) + 'H' + r1(cx + s * L + 28) + 'Q' + r1(cx + s * L) + ' ' + (cy + 58) + ' ' + r1(cx + s * L - 28) + ' ' + (cy + 40) + 'Z" fill="#D8A256" stroke="#9A6A2E" stroke-width="3"/>' +
      '<rect x="' + r1(cx + s * L - 12) + '" y="' + (cy + 22) + '" width="24" height="18" rx="4" fill="#6B7686"/></g>';
    void hx; void hy;
    return '<svg class="g4-sb-svg' + (level ? " g4-sb-level" : " g4-sb-tip") + '" viewBox="0 0 180 122" aria-hidden="true">' +
      '<path d="M66 116Q90 96 114 116Z" fill="#8C6239"/><rect x="85" y="' + cy + '" width="10" height="80" rx="4" fill="#B07A45"/>' +
      '<g class="g4-sb-beam" style="--a:' + a + 'deg"><rect x="' + (cx - L - 6) + '" y="' + (cy - 5) + '" width="' + (2 * L + 12) + '" height="10" rx="5" fill="#C98F52" stroke="#7E5530" stroke-width="2.5"/></g>' +
      pan(-1) + pan(1) + '<circle cx="' + cx + '" cy="' + cy + '" r="7" fill="#7E5530"/></svg>';
  }
  const SBTN = { "बराबर": true, "बराबर नहीं": false };
  function renderScaleBtn(o, v){ o.classList.add("g4-sb"); o.innerHTML = scaleIcon(SBTN[v]) + '<b class="g4-sb-word">' + v + '</b>'; }
  /* the button's scale comes alive */
  function alive(o){ if(!o) return; o.classList.remove("g4-sb-alive"); void o.offsetWidth; o.classList.add("g4-sb-alive"); }

  return { to, lane, weight, weightSize, scale, scaleIcon, renderScaleBtn, alive, SBTN };
})();
