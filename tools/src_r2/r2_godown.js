/* ============================================================================================
   [pv hto inverse r2] G3K - the godown pages' shared pieces: the layout (round 3: the table over a bottom row - the SLIP with
   the number sentences and the BAY, where the truck parks only for the story's moments), boxes flying between the blocks
   and the truck, and T1's opening scene (the truck drives into the godown; the godown's stock becomes the blocks in place).
   ============================================================================================ */
const G3K = (function(){
  const K = PVK, { px, add, setXY, glide } = K, KINDS = HTO.KINDS;
  const BP = 12;
  /* where a table of geometry g goes in `room` (centred, clear of Swiftie's circle A.ex) - null if it does not fit */
  function placeT(g, R, A){
    let x = Math.max(R.x0, Math.min(R.x1 - g.W, (R.x0 + R.x1) / 2 - g.W / 2)), y = R.y0 + Math.max(0, (R.y1 - R.y0 - g.H) / 2);
    if(g.W > R.x1 - R.x0 + .5 || g.H > R.y1 - R.y0 + .5) return null;
    if(A.ex && x < A.ex.x && y < A.ex.y){ if(A.ex.x + 10 + g.W <= R.x1) x = A.ex.x + 10; else { y = A.ex.y + 4; if(y + g.H > R.y1 + .5) return null; } }
    return { x, y };
  }
  /* ---- (round 3: "truck is taking too much of space") the TABLE over a bottom row: the SLIP (n sentence lines) and beside it
     the BAY - where the truck parks while it loads / unloads (and the parcels stand when it is away). The biggest table (File2's
     solver: the hundreds in one row or two) at the biggest digit size that lets the blocks be biggest.
     o { A, cap, lines, lab, Fmax, Fmin, sMax, bayW (the least bay), rows (hundreds-per-row choices), tRows2 (tens in 2 rows) }
     -> { L, g, tx, ty, F, HS, sx, sy, sw, sh, lx, ly [the lines' middles, slip px], bay {x0, x1, y0, y1}, tk {bw, bh}, Z, kx, ky, box } */
  function layBay(o){
    const A = o.A, cap = o.cap, n = o.lines || 2, hc = Math.max(1, cap.h), sMax = o.sMax || 2, GAP = 14, LG = o.lab ? 16 : 12;
    const rows = o.rows || [...new Set([hc, Math.ceil(hc / 2)])];
    const tExtra = cap.t > 10 ? 12 : 0;
    const geo = (r, s)=> HTO.geom({ cap, hRow: r, tRows: (o.tRows2 || r < hc) ? 2 : 1, cgK: .5, tExtra }, s);
    /* Swiftie's corner on the tutorial card: the bottom row starts right of him */
    const xl = A.sw ? A.sw.x + 10 : A.x0;
    let best = null;
    for(let F = o.Fmax; F >= o.Fmin; F -= 2){
      const HS = HTOI.hsumOf(F, !!o.lab, true), sw = Math.ceil(HS.HW + 2 * BP), sh = Math.ceil(n * (HS.hup + HS.hdown) + (n - 1) * LG + 2 * BP);
      if(xl + sw + GAP + o.bayW > A.x1) continue;
      const rowH = Math.max(sh, o.bayH || 0), y0 = A.y1 - rowH, R = { x0: A.x0, x1: A.x1, y0: A.y0, y1: y0 - GAP };
      for(const r of rows){ let lo = .3, hi = sMax; if(!placeT(geo(r, lo), R, A)) continue;
        for(let i = 0; i < 22; i++){ const m = (lo + hi) / 2; if(placeT(geo(r, m), R, A)) lo = m; else hi = m; }
        const score = lo * (.84 + .16 * F / o.Fmax);
        if(!best || score > best.score + 1e-6) best = { score, s: lo, r, F, HS, sw, sh, rowH, y0, R }; }
    }
    if(!best) throw new Error("layBay: nothing fits");
    const g = geo(best.r, best.s), p = placeT(g, best.R, A), HS = best.HS;
    /* the slip and the bay side by side, the pair centred in the row (the bay no wider than a truck needs) */
    const room = A.x1 - xl, bayW = Math.min(room - best.sw - GAP, Math.max(o.bayW, o.bayMax || 520));
    const x0 = xl + Math.max(0, (room - best.sw - GAP - bayW) / 2), sx = x0, sy = best.y0 + (best.rowH - best.sh) / 2;
    const bay = { x0: sx + best.sw + GAP, x1: sx + best.sw + GAP + bayW, y0: best.y0, y1: A.y1 };
    const tk = ART3.fit(bayW, Math.min(best.rowH + 24, A.y1 - best.R.y1 + 4)), Z = tk.Z;
    const kx = bay.x0 + (bayW - Z.TW) / 2, ky = A.y1 - Z.TH + 8;
    const lx = BP + (best.sw - 2 * BP - HS.HW) / 2, ly = [...Array(n)].map((_, i)=> BP + i * (HS.hup + HS.hdown + LG) + HS.hup);
    return { L: { g, s: best.s, hRow: best.r, tRows: g.tRows, cap, tExtra }, g, tx: p.x, ty: p.y, F: best.F, HS, LG,
             sx, sy, sw: best.sw, sh: best.sh, lx, ly, bay, tk, Z, kx, ky, box: { top: Math.min(p.y, best.y0, ky), bot: A.y1 } };
  }
  /* the slip: a card for the sentences (they are placed in it, slip px) */
  function slip(par, LY){ const e = add(par, "div", "g3-slip g3-layer", "width:" + px(LY.sw) + ";height:" + px(LY.sh)); setXY(e, LY.sx, LY.sy);
    /* what HTOI.inkOn needs of it (the stamp's ink lands on a line's pill) */
    return { el: e, board: e, W: LY.sw, H: LY.sh, P: 0, x: LY.sx, y: LY.sy }; }

  /* ---- boxes between a block and the truck: the block's own goods (a box, a bundle of ten, a heap of a hundred) at a little
     over half its size, in an arc. load: block -> the truck's open top; unload: the truck -> the block ---- */
  function at(TG, b){ return { x: TG._x + b._x + b._w / 2, y: TG._y + b._y + b._h / 2 }; }
  function fly(par, TG, b, TK, dir, ms){
    ms = ms || 620;
    const k = b._kind, w = Math.max(18, b._w * (k === "h" ? .5 : .7)), h = Math.max(14, b._h * (k === "o" ? .7 : .5));
    const e = ART3.good(par, k, 0, 0, w, h); e.classList.add("g3-flying");
    const p = at(TG, b), m = { x: TK.cargoX(.25 + Math.random() * .5), y: TK.y + 10 };
    const a = dir === "load" ? p : m, z = dir === "load" ? m : p;
    setXY(e, a.x - w / 2, a.y - h / 2);
    if(K.reduce()){ e.remove(); return Promise.resolve(); }
    try{ playSfxFile("tt_tray_fly", .3); }catch(er){}
    const top = Math.min(a.y, z.y) - 90;
    const an = e.animate([{ translate: "0 0", scale: "1", opacity: 1 },
                          { translate: px((z.x - a.x) * .5) + " " + px(top - a.y), scale: "1.08", opacity: 1, offset: .45 },
                          { translate: px(z.x - a.x) + " " + px(z.y - a.y), scale: dir === "load" ? ".55" : "1", opacity: dir === "load" ? .2 : .85 }],
                         { duration: ms, easing: "cubic-bezier(.4,.1,.4,1)", fill: "forwards" });
    return an.finished.catch(()=>{}).then(()=>{ e.remove(); if(dir === "load") TK.bump(); });
  }

  /* ---- T1's opening (point 6): outside - the sky, the road, the godown's front with its open door; the truck drives in from
     the left (the card clips it: it never shows outside the rectangle) and through the door (the front is IN FRONT of the truck,
     M10); the front fades: inside - the back wall, the stock on its shelf exactly where the table's blocks will stand (heaps of
     100, bundles of 10, boxes); then the wall fades, the table comes round the stock and each piece becomes its block.
     In stage px. LY: layTT's; T: the table (empty); n: the stock ---- */
  function story(Wd, LY, T, n){
    const X0 = 62, Y0 = 62, X1 = 1271, Y1 = 688, gy = LY.ky + LY.Z.TH - 10, Z = LY.Z;
    const M = T.M, d = HTO.split3(n);
    /* inside (behind everything) */
    const ins = add(Wd, "div", "g3-in-wall", "left:" + px(X0) + ";top:" + px(Y0) + ";width:" + px(X1 - X0) + ";height:" + px(Y1 - Y0));
    const shelfY = LY.ty + LY.g.H - 4;
    ins.innerHTML = '<svg viewBox="0 0 ' + (X1 - X0) + ' ' + (Y1 - Y0) + '" width="100%" height="100%" aria-hidden="true">' +
      '<defs><pattern id="g3pl" width="64" height="40" patternUnits="userSpaceOnUse"><rect width="64" height="40" fill="#FBEBD0"/><path d="M0 39.5H64M63.5 0V40" stroke="#F0D9B3" stroke-width="2"/></pattern></defs>' +
      '<rect width="100%" height="100%" fill="url(#g3pl)"/>' +
      '<rect x="0" y="0" width="100%" height="26" fill="#C9A77A"/>' + [180, 470, 760, 1050].map(x => '<rect x="' + x + '" y="0" width="16" height="' + (gy - Y0) + '" fill="#E2C597"/>').join("") +
      '<rect x="0" y="' + (gy - Y0) + '" width="100%" height="' + (Y1 - gy) + '" fill="#E3CCA6"/><rect x="0" y="' + (gy - Y0) + '" width="100%" height="5" fill="#CDB287"/>' +
      '<rect x="' + (LY.tx - X0 - 26) + '" y="' + (shelfY - Y0) + '" width="' + (LY.g.W + 52) + '" height="18" rx="6" fill="#B8834A"/>' +
      '<rect x="' + (LY.tx - X0 - 10) + '" y="' + (shelfY - Y0 + 18) + '" width="14" height="' + Math.max(0, LY.ky - shelfY - 30) + '" fill="#A26F3B"/>' +
      '<rect x="' + (LY.tx - X0 + LY.g.W - 4) + '" y="' + (shelfY - Y0 + 18) + '" width="14" height="' + Math.max(0, LY.ky - shelfY - 30) + '" fill="#A26F3B"/></svg>';
    ins.style.zIndex = 1;
    /* the stock, where the blocks will stand */
    const goods = [];
    KINDS.forEach(k =>{ for(let i = 0; i < d[k]; i++){ const p = M.slot(k, i, d[k]), s = T.size(k);
      const e = ART3.good(Wd, k, LY.tx + p.x, LY.ty + p.y, s.w, s.h); e.style.zIndex = 2; goods.push(e); } });
    /* the front: sky, road, the building with its door (a hole: the truck shows through it, in the doorway's shade) */
    const fr = add(Wd, "div", "g3-front", "left:" + px(X0) + ";top:" + px(Y0) + ";width:" + px(X1 - X0) + ";height:" + px(Y1 - Y0)); fr.style.zIndex = 5;
    const W = X1 - X0, H = Y1 - Y0, G = gy - Y0, bx = Math.max(150, LY.kx - X0 - 70), dx0 = LY.kx - X0 - 22, dx1 = Math.min(W - 40, LY.kx - X0 + Z.TW + 22), dy = Math.max(40, LY.ky - Y0 - 30);
    const roof = Math.max(14, LY.ty - Y0 - 60);
    fr.innerHTML = '<svg viewBox="0 0 ' + W + ' ' + H + '" width="100%" height="100%" aria-hidden="true">' +
      '<defs><linearGradient id="g3sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#BFE5FF"/><stop offset="1" stop-color="#EAF7FF"/></linearGradient>' +
      '<pattern id="g3fw" width="70" height="34" patternUnits="userSpaceOnUse"><rect width="70" height="34" fill="#F4CF96"/><path d="M0 33.5H70" stroke="#E2B776" stroke-width="2"/></pattern></defs>' +
      '<path fill="url(#g3sky)" d="M0 0H' + W + 'V' + (roof + 36) + 'H' + bx + 'V' + G + 'H0Z"/>' +   /* the sky: over and left of the building only - the door shows the inside */
      '<ellipse cx="' + (bx * .4) + '" cy="' + (roof + 60) + '" rx="56" ry="20" fill="#fff" opacity=".9"/><ellipse cx="' + (bx * .55) + '" cy="' + (roof + 46) + '" rx="40" ry="18" fill="#fff" opacity=".9"/>' +
      '<rect x="0" y="' + G + '" width="' + W + '" height="' + (H - G) + '" fill="#9FB0C2"/><rect x="0" y="' + G + '" width="' + W + '" height="6" fill="#8597AB"/>' +
      '<path d="M20 ' + (G + (H - G) / 2) + 'H' + (bx - 20) + '" stroke="#fff" stroke-width="6" stroke-dasharray="34 26" opacity=".8"/>' +
      '<path fill-rule="evenodd" fill="url(#g3fw)" stroke="#D5A35E" stroke-width="5" d="M' + bx + ' ' + (roof + 30) + 'H' + (W + 10) + 'V' + G + 'H' + bx + 'Z M' + dx0 + ' ' + dy + 'H' + dx1 + 'V' + G + 'H' + dx0 + 'Z"/>' +
      '<rect x="' + dx0 + '" y="' + dy + '" width="' + (dx1 - dx0) + '" height="' + (G - dy) + '" fill="#3A2A18" opacity=".26"/>' +
      '<rect x="' + (dx0 - 10) + '" y="' + (dy - 12) + '" width="' + (dx1 - dx0 + 20) + '" height="14" rx="5" fill="#B07A3E"/>' +
      '<rect x="' + (dx0 - 10) + '" y="' + (dy - 12) + '" width="12" height="' + (G - dy + 12) + '" fill="#B07A3E"/><rect x="' + (dx1 - 2) + '" y="' + (dy - 12) + '" width="12" height="' + (G - dy + 12) + '" fill="#B07A3E"/>' +
      '<rect x="' + (dx0 + 4) + '" y="' + (dy + 2) + '" width="' + (dx1 - dx0 - 8) + '" height="22" fill="#8EA3BC"/><path d="M' + (dx0 + 4) + ' ' + (dy + 9) + 'H' + (dx1 - 4) + 'M' + (dx0 + 4) + ' ' + (dy + 17) + 'H' + (dx1 - 4) + '" stroke="#71869F" stroke-width="2"/>' +
      '<polygon points="' + (bx - 30) + ',' + (roof + 36) + ' ' + (bx + 60) + ',' + roof + ' ' + (W + 10) + ',' + roof + ' ' + (W + 10) + ',' + (roof + 36) + '" fill="#5B8FC9" stroke="#3F72A6" stroke-width="5" stroke-linejoin="round"/>' +
      ((dy - 14) - (roof + 36) >= 110 ? [(dx0 + dx1) / 2 - 300, (dx0 + dx1) / 2 + 180] : []).filter(x => x > bx + 20 && x + 120 < W - 20).map(x => '<rect x="' + x + '" y="' + (roof + 44 + ((dy - 14) - (roof + 36) - 84) / 2) + '" width="120" height="72" rx="10" fill="#D8EEFF" stroke="#C49A63" stroke-width="5"/>').join("") +
      '</svg><b class="g3-sign" style="left:' + px((dx0 + dx1) / 2 - 78) + ';top:' + px(Math.max(roof + 42, roof + 36 + ((dy - 14) - (roof + 36) - 64) / 2)) + '">गोदाम</b>';
    return {
      ins, fr, goods,
      /* the front fades: the inside shows */
      async inside(){ try{ PVSFX.appear(); }catch(e){} if(!K.reduce()) await fr.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 700, easing: "ease-in-out", fill: "forwards" }).finished.catch(()=>{}); fr.remove(); },
      /* the stock of one place bounces (as its number is said) */
      hop(k){ goods.filter(e => e._kind === k).forEach((e, i)=>{ if(!K.reduce()) e.animate([{ translate: "0 0" }, { translate: "0 -14px" }, { translate: "0 0" }], { duration: 420, delay: i * 70, easing: "ease-out" }); }); },
      hopAll(){ KINDS.forEach((k, j)=> setTimeout(()=> this.hop(k), j * 260)); },
      /* the wall goes; the table comes round the stock */
      async wallOut(){ if(!K.reduce()) await ins.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 600, easing: "ease-in-out", fill: "forwards" }).finished.catch(()=>{}); ins.remove(); },
      /* the stock of one place turns into its blocks (the blocks put in place first, unseen) */
      morph(k){ const bs = M.list[k], gs = goods.filter(e => e._kind === k);
        try{ PVSFX.magic(); }catch(e){}
        bs.forEach((b, i)=>{ b.style.opacity = "0"; const g = gs[i];
          setTimeout(()=>{ if(K.reduce()){ b.style.opacity = ""; if(g) g.remove(); return; }
            b.style.opacity = ""; b.animate([{ opacity: 0, scale: ".7" }, { opacity: 1, scale: "1.08", offset: .6 }, { opacity: 1, scale: "1" }], { duration: 480, easing: "ease-out" });
            if(g){ g.animate([{ opacity: 1, scale: "1" }, { opacity: 0, scale: "1.15" }], { duration: 380, easing: "ease-in", fill: "forwards" }).onfinish = ()=> g.remove(); }
            try{ const c = K.centre(b, Wd.closest(".pv-stage") || Wd); K.sparkles({ sc: Wd.closest(".pv-stage") || Wd }, c.x, c.y, 4); }catch(e){} }, i * 90); }); }
    };
  }

  /* ================= round 4 ================= */
  /* the biggest table of capacity cap that fits room R (centred in it; clear of Swiftie's circle A.ex) */
  function fitTable(o){
    const cap = o.cap, hc = Math.max(1, cap.h), sMax = o.sMax || 2.2, tExtra = cap.t > 10 ? 12 : 0;
    const rows = o.rows || [...new Set([hc, Math.ceil(hc / 2)])];
    const geo = (r, s)=> HTO.geom({ cap, hRow: r, tRows: (o.tRows2 || r < hc) ? 2 : 1, cgK: .5, tExtra }, s);
    let best = null;
    for(const r of rows){ let lo = .3, hi = sMax; if(!placeT(geo(r, lo), o.R, o.A)) continue;
      for(let i = 0; i < 22; i++){ const m = (lo + hi) / 2; if(placeT(geo(r, m), o.R, o.A)) lo = m; else hi = m; }
      if(!best || lo > best.s + 1e-6) best = { s: lo, r }; }
    if(!best) throw new Error("fitTable: nothing fits");
    const g = geo(best.r, best.s), p = placeT(g, o.R, o.A);
    return { L: { g, s: best.s, hRow: best.r, tRows: g.tRows, cap, tExtra }, g, tx: p.x, ty: p.y };
  }

  /* ---- (round 4, points 5 / 9) THE CARD: one paper slip for the page's sentences, sized to them (n lines of HS), the numbers
     big and centred; it grows a line when the check comes. o { F, lab, lines (the most), tag } -> { el, board, w, h(n), ly[i], lx } ---- */
  function card(par, o){
    const HS = HTOI.hsumOf(o.F, !!o.lab, true), PX = Math.round(o.F * .5), PY = Math.round(o.F * .32), LG = o.lab ? 18 : 14;
    const lineH = HS.hup + HS.hdown, w = Math.ceil(HS.HW + 2 * PX), h = n => Math.ceil(n * lineH + (n - 1) * LG + 2 * PY);
    const el = add(par, "div", "g4-card g3-layer pv-hide", "width:" + px(w) + ";height:" + px(h(1)));
    const ly = [...Array(o.lines || 2)].map((_, i)=> PY + i * (lineH + LG) + HS.hup);
    const Cd = { el, board: el, w, h, ly, lx: PX, HS, F: o.F, n: 1 };
    /* the card's lines: n (its height grows / shrinks, its top stays) */
    Cd.lines = (n, ms)=>{ Cd.n = n; el.style.transition = ms ? "height " + ms + "ms cubic-bezier(.45,.05,.35,1)" : ""; el.style.height = px(h(n)); };
    Cd.size = n =>({ w, h: h(n == null ? Cd.n : n) });
    return Cd;
  }

  /* ---- (point 9: "the truck will carry that card on its back and will appear on the screen and it will stop and then will go
     right (out of screen) by leaving that card and its size will be get bigger as per needed") the truck drives in with the card
     standing on its back, stops at `at` (its place), honks; the card hops off and glides to dest { x, y, s } ---- */
  async function deliver(C, Wd, TK, Cd, at, dest, offL){
    TK.face(false); TK.place(at.x, at.y);
    const s0 = Math.min(1, (TK.cW * .94) / Cd.w), lx = (TK.cW - Cd.w * s0) / 2, ly = -Cd.h(Cd.n) * s0 + 10;
    TK.el.appendChild(Cd.el); Cd.el.classList.add("g4-carried"); Cd.el.classList.remove("pv-hide");
    Cd.el.style.transformOrigin = "0 0"; setXY(Cd.el, lx, ly); Cd.el.style.scale = String(s0); Cd.el._s = s0;
    await TK.driveIn(offL, 1900); C.guard(); TK.honk();
    await C.wait(250);
    Wd.appendChild(Cd.el); Cd.el.classList.remove("g4-carried"); setXY(Cd.el, at.x + lx, at.y + ly); Cd.el.style.zIndex = 7;
    try{ PVSFX.move(); }catch(e){}
    await ART4.to(Cd.el, at.x + lx - 24, at.y + ly - 46, s0 * 1.04, 280); C.guard();
    await ART4.to(Cd.el, dest.x, dest.y, dest.s, 700); C.guard();
    Cd.el.style.zIndex = ""; K.knock();
  }

  /* ---- (point 8: "every elements or activity will be on center and if new element arrive then only esixsting element will move")
     the guided pages' places: rows, each centred, the whole stack centred in the room. rows: [[{ k, w, h }...], ...] ->
     { k: { x, y } } (top-left of each). A row that reaches Swiftie's circle starts right of it ---- */
  function stack(A, rows, gap, gx){
    gap = gap == null ? 24 : gap; gx = gx == null ? 36 : gx;
    const H = rows.reduce((s, r)=> s + Math.max(...r.map(e => e.h)), 0) + gap * (rows.length - 1);
    let y = A.y0 + Math.max(0, (A.y1 - A.y0 - H) / 2); const out = {};
    rows.forEach(r =>{ const rh = Math.max(...r.map(e => e.h)), rw = r.reduce((s, e)=> s + e.w, 0) + gx * (r.length - 1);
      let x0 = A.x0, x1 = A.x1; if(A.ex && y < A.ex.y + 4 && A.cx - rw / 2 < A.ex.x + 10) x0 = A.ex.x + 10;
      let x = Math.max(x0, (x0 + x1) / 2 - rw / 2);
      if(x + rw > x1) x = Math.max(A.x0, x1 - rw);
      r.forEach(e =>{ out[e.k] = { x, y: y + (rh - e.h) / 2 }; x += e.w + gx; });
      y += rh + gap; });
    out._H = H; return out;
  }

  /* ---- (round 4) T1's opening, inside the godown: the back wall over the lane and the stock on its shelf exactly where the
     table's blocks will stand (the truck comes in through the gate, the lane's parallax - no outside front any more) ---- */
  function story4(Wd, LY, T, n){
    const X0 = 62, Y0 = 62, X1 = 1271, Y1 = LY.laneTop, M = T.M, d = HTO.split3(n);
    const ins = add(Wd, "div", "g3-in-wall", "left:" + px(X0) + ";top:" + px(Y0) + ";width:" + px(X1 - X0) + ";height:" + px(Y1 - Y0));
    const shelfY = LY.ty + LY.g.H - 4;
    ins.innerHTML = '<svg viewBox="0 0 ' + (X1 - X0) + ' ' + (Y1 - Y0) + '" width="' + (X1 - X0) + '" height="' + (Y1 - Y0) + '" aria-hidden="true">' +
      '<defs><pattern id="g4pl" width="64" height="40" patternUnits="userSpaceOnUse"><rect width="64" height="40" fill="#FBEBD0"/><path d="M0 39.5H64M63.5 0V40" stroke="#F0D9B3" stroke-width="2"/></pattern></defs>' +
      '<rect width="100%" height="100%" fill="url(#g4pl)"/><rect x="0" y="0" width="100%" height="22" fill="#C9A77A"/>' +
      [180, 470, 760, 1050].map(x => '<rect x="' + x + '" y="0" width="16" height="' + (Y1 - Y0) + '" fill="#E2C597"/>').join("") +
      '<rect x="' + (LY.tx - X0 - 26) + '" y="' + (shelfY - Y0) + '" width="' + (LY.g.W + 52) + '" height="18" rx="6" fill="#B8834A"/>' +
      '<rect x="' + (LY.tx - X0 - 10) + '" y="' + (shelfY - Y0 + 18) + '" width="14" height="' + Math.max(0, Y1 - shelfY - 18) + '" fill="#A26F3B"/>' +
      '<rect x="' + (LY.tx - X0 + LY.g.W - 4) + '" y="' + (shelfY - Y0 + 18) + '" width="14" height="' + Math.max(0, Y1 - shelfY - 18) + '" fill="#A26F3B"/></svg>';
    ins.style.zIndex = 1;
    const goods = [];
    KINDS.forEach(k =>{ for(let i = 0; i < d[k]; i++){ const p = M.slot(k, i, d[k]), s = T.size(k);
      const e = ART3.good(Wd, k, LY.tx + p.x, LY.ty + p.y, s.w, s.h); e.style.zIndex = 2; goods.push(e); } });
    return {
      ins, goods,
      hop(k){ goods.filter(e => e._kind === k).forEach((e, i)=>{ if(!K.reduce()) e.animate([{ translate: "0 0" }, { translate: "0 -14px" }, { translate: "0 0" }], { duration: 420, delay: i * 70, easing: "ease-out" }); }); },
      hopAll(){ KINDS.forEach((k, j)=> setTimeout(()=> this.hop(k), j * 260)); },
      async wallOut(){ if(!K.reduce()) await ins.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 600, easing: "ease-in-out", fill: "forwards" }).finished.catch(()=>{}); ins.remove(); },
      morph(k){ const bs = M.list[k], gs = goods.filter(e => e._kind === k);
        try{ PVSFX.magic(); }catch(e){}
        bs.forEach((b, i)=>{ b.style.opacity = "0"; const g = gs[i];
          setTimeout(()=>{ if(K.reduce()){ b.style.opacity = ""; if(g) g.remove(); return; }
            b.style.opacity = ""; b.animate([{ opacity: 0, scale: ".7" }, { opacity: 1, scale: "1.08", offset: .6 }, { opacity: 1, scale: "1" }], { duration: 480, easing: "ease-out" });
            if(g){ g.animate([{ opacity: 1, scale: "1" }, { opacity: 0, scale: "1.15" }], { duration: 380, easing: "ease-in", fill: "forwards" }).onfinish = ()=> g.remove(); }
            try{ const c = K.centre(b, Wd.closest(".pv-stage") || Wd); K.sparkles({ sc: Wd.closest(".pv-stage") || Wd }, c.x, c.y, 4); }catch(e){} }, i * 90); }); }
    };
  }

  return { BP, layBay, slip, placeT, fly, at, story, fitTable, card, deliver, stack, story4 };
})();
