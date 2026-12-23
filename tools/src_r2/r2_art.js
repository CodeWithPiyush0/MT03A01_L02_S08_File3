
/* ============================================================================================
   [pv hto inverse r2] MT03A01_L02_S08 (File3) round 2 (2026-12-18) - the user's 19 points. One story for the lesson: Rohan's
   godown and its truck (decisions D1-D3 in CHANGES.md). Every picture here is drawn in code (inline SVG): the truck, the
   godown, its goods (a heap of 100 boxes, a bundle of 10, a box), the parcels the options sit on, the rubber stamps, the
   bridge. No picture file is needed; real art can replace any of them later (LESSON_RULES V7).
   (round 3, 2026-12-18: "truck is taking too much of space") the truck no longer carries the sentences: it comes only for the
   story's moments, parked in the bay beside the slip, its side showing how many boxes it carries (T.count). The practice's
   gate is gone: the practice is the bridge (ART3.bridge, plank, measure).
   ============================================================================================ */
const ART3 = (function(){
  const K = PVK, { px, add, setXY } = K;
  const r1 = n => Math.round(n * 10) / 10;
  /* the truck's colours: body, its dark edge, its light rim, the cab */
  const TRUCK = {
    orange: { body: "#F6A93B", dark: "#D9821A", light: "#FFD58A", cab: "#3F86D1", cabD: "#2C66A8" },
    blue:   { body: "#5FA8EE", dark: "#2F7BC9", light: "#B9DCFF", cab: "#F6A93B", cabD: "#CF8216" },
    green:  { body: "#6CC46A", dark: "#3E9A3C", light: "#BDEBB9", cab: "#3F86D1", cabD: "#2C66A8" },
    purple: { body: "#A98BEA", dark: "#7A5BC7", light: "#DCCEFA", cab: "#F6A93B", cabD: "#CF8216" },
    teal:   { body: "#3DC3B8", dark: "#1F978D", light: "#A9EAE4", cab: "#F6A93B", cabD: "#CF8216" },
    yellow: { body: "#F7CF3F", dark: "#D3A512", light: "#FFF0A6", cab: "#3F86D1", cabD: "#2C66A8" }
  };
  const WHEEL = r => '<svg viewBox="-50 -50 100 100" aria-hidden="true"><circle r="49" fill="#2B3442"/><circle r="40" fill="#3B4757"/>' +
    '<circle r="27" fill="#C9D4E2"/><circle r="27" fill="none" stroke="#A9B6C7" stroke-width="4"/>' +
    [0, 72, 144, 216, 288].map(a => '<circle cx="' + r1(16 * Math.cos(a * Math.PI / 180)) + '" cy="' + r1(16 * Math.sin(a * Math.PI / 180)) + '" r="4.5" fill="#7E8CA0"/>').join("") +
    '<circle r="8" fill="#7E8CA0"/><rect x="-3" y="-44" width="6" height="12" rx="3" fill="#56667A"/></svg>';

  /* ---- THE TRUCK (side view, facing right): a container whose side is a board for the number sentences (bw x bh, the
     content's own px), a cab with two friendly eyes in its window, three wheels. Its parts move together (L18): the board
     rides in the body. o { bw, bh, color, pad } ---- */
  /* the truck's measures for a board bw x bh: the container W x H, the cab, the wheels' radius, the whole TW x TH */
  function size(bw, bh, pad){
    const P = pad == null ? 14 : pad, W = Math.round(bw + 2 * P), H = Math.round(bh + 2 * P);
    const cabH = Math.round(Math.max(104, Math.min(196, H * .7))), cabW = Math.round(cabH * .8), rW = Math.round(Math.max(22, Math.min(40, cabH * .2)));
    const CH = 16, x0 = W + 8, TW = x0 + cabW + 14, TH = H + CH + Math.round(rW * 1.3) + 6;
    return { P, W, H, cabH, cabW, rW, CH, x0, TW, TH };
  }
  /* (round 3) the biggest truck (its board about 2.3 x as wide as tall) whose whole TW x TH fits maxW x maxH */
  function fit(maxW, maxH){ let best = null;
    for(let bh = 40; bh <= 420; bh += 2){ const z0 = size(10, bh); if(z0.TH > maxH) break;
      const bw = Math.min(Math.round(bh * 2.3), Math.floor(maxW - (z0.TW - 10))); if(bw < bh * 1.5) break;
      best = { bw, bh, Z: size(bw, bh) }; }
    return best || { bw: 120, bh: 52, Z: size(120, 52) }; }
  function truck(par, o){
    const c = TRUCK[o.color || "orange"] || TRUCK.orange;
    const { P, W, H, cabH, cabW, rW, CH, x0, TW, TH } = size(o.bw, o.bh, o.pad);
    const el = add(par, "div", "tk tk-" + (o.color || "orange"), "width:" + px(TW) + ";height:" + px(TH));
    /* (round 4, codex.md) the cab's picture by its colour: truck_cab_blue (the orange truck's), truck_cab_orange (the blue one's) */
    const cabName = c.cab === "#3F86D1" ? "truck_cab_blue" : "truck_cab_orange", cabPic = typeof PIC4 !== "undefined" && PIC4.has(cabName);
    const top = H - cabH, wx0 = x0 + cabW * .2, wx1 = x0 + cabW * .52, wy0 = top + cabH * .14, wy1 = top + cabH * .54;
    const eyes = [0, 1].map(i =>{ const cx = wx0 + (wx1 - wx0) * (.3 + i * .44), cy = (wy0 + wy1) / 2 + 2, rx = cabW * .085, ry = cabH * .12;
      return '<g class="tk-eye" style="transform-origin:' + r1(cx) + 'px ' + r1(cy) + 'px"><ellipse cx="' + r1(cx) + '" cy="' + r1(cy) + '" rx="' + r1(rx) + '" ry="' + r1(ry) + '" fill="#fff" stroke="#0B3D8C" stroke-width="2.5"/>' +
        '<circle class="tk-pupil" cx="' + r1(cx + rx * .28) + '" cy="' + r1(cy + ry * .08) + '" r="' + r1(rx * .52) + '" fill="#0B3D8C"/><circle cx="' + r1(cx + rx * .44) + '" cy="' + r1(cy - ry * .22) + '" r="' + r1(rx * .17) + '" fill="#fff"/></g>'; }).join("");
    const cab = 'M' + x0 + ' ' + (H + 4) + ' V' + (top + 16) + ' Q' + x0 + ' ' + top + ' ' + (x0 + 16) + ' ' + top + ' H' + r1(x0 + cabW * .58) +
      ' L' + r1(x0 + cabW - 8) + ' ' + r1(top + cabH * .46) + ' Q' + (x0 + cabW) + ' ' + r1(top + cabH * .52) + ' ' + (x0 + cabW) + ' ' + r1(top + cabH * .6) + ' V' + (H + 4) + ' Z';
    const win = 'M' + r1(wx0) + ' ' + r1(wy0) + ' H' + r1(x0 + cabW * .55) + ' L' + r1(x0 + cabW * .82) + ' ' + r1(wy1) + ' H' + r1(wx0) + ' Z';
    el.innerHTML =
      '<i class="tk-shadow" style="left:' + px(TW * .04) + ';width:' + px(TW * .92) + ';top:' + px(TH - 12) + '"></i>' +
      '<div class="tk-body"><svg class="tk-svg" viewBox="0 0 ' + TW + ' ' + TH + '" width="' + TW + '" height="' + TH + '" aria-hidden="true">' +
        '<rect x="6" y="' + (H - 2) + '" width="' + (x0 + cabW - 4) + '" height="' + CH + '" rx="8" fill="#3E4B5E"/>' +
        '<rect x="0" y="0" width="' + W + '" height="' + H + '" rx="16" fill="' + c.body + '" stroke="' + c.dark + '" stroke-width="4"/>' +
        '<rect x="8" y="5" width="' + (W - 16) + '" height="8" rx="4" fill="' + c.light + '" opacity=".7"/>' +
        '<path d="M2 ' + (H - 20) + ' H' + (W - 2) + ' V' + (H - 14) + ' Q' + (W - 2) + ' ' + (H - 2) + ' ' + (W - 14) + ' ' + (H - 2) + ' H14 Q2 ' + (H - 2) + ' 2 ' + (H - 14) + ' Z" fill="' + c.dark + '"/>' +
        '<rect class="tk-panel" x="' + (P - 3) + '" y="' + (P - 3) + '" width="' + (o.bw + 6) + '" height="' + (o.bh + 6) + '" rx="14" fill="#FFFDF6" stroke="' + c.dark + '" stroke-width="3"/>' +
        /* (round 4, codex.md) the cab: Codex's picture in the cab's box (the eyes, smile and lamp stay drawn over it) - or drawn */
        (cabPic ? '<image class="tk-cabpic" href="' + PIC4.url(cabName) + '" x="' + x0 + '" y="' + top + '" width="' + (cabW + 14) + '" height="' + (cabH + 8) + '" preserveAspectRatio="none"/>' :
        '<path d="' + cab + '" fill="' + c.cab + '" stroke="' + c.cabD + '" stroke-width="4" stroke-linejoin="round"/>' +
        '<path d="' + win + '" fill="#DDF3FF" stroke="#fff" stroke-width="3" stroke-linejoin="round"/>') + eyes +
        '<path class="tk-smile" d="M' + r1(x0 + cabW * .74) + ' ' + r1(top + cabH * .7) + ' q' + r1(cabW * .09) + ' ' + r1(cabH * .07) + ' ' + r1(cabW * .18) + ' 0" fill="none" stroke="#0B3D8C" stroke-width="3.5" stroke-linecap="round"/>' +
        (cabPic ? '' : '<rect x="' + r1(x0 + cabW * .12) + '" y="' + r1(top + cabH * .64) + '" width="' + r1(cabW * .16) + '" height="6" rx="3" fill="' + c.cabD + '"/>') +
        '<circle class="tk-lamp" cx="' + r1(x0 + cabW - 9) + '" cy="' + r1(H - cabH * .2) + '" r="' + r1(cabH * .07) + '" fill="#FFE58A" stroke="#E7B93C" stroke-width="2.5"/>' +
        (cabPic ? '' : '<rect x="' + (x0 + cabW - 6) + '" y="' + (H - 4) + '" width="20" height="12" rx="5" fill="#A6B3C3"/>') +
      '</svg><div class="tk-board g3-layer" style="left:' + px(P) + ';top:' + px(P) + ';width:' + px(o.bw) + ';height:' + px(o.bh) + '"></div></div>' +
      [W * .2, W * .76, x0 + cabW * .55].map(x => '<i class="tk-wheel" style="left:' + px(x - rW) + ';top:' + px(H + CH - rW * .55) + ';width:' + px(2 * rW) + ';height:' + px(2 * rW) + '">' + WHEEL() + '</i>').join("");
    const body = el.querySelector(".tk-body"), board = el.querySelector(".tk-board");
    const T = { el, body, board, W: TW, H: TH, cW: W, cH: H, P, bw: o.bw, bh: o.bh, x: 0, y: 0 };
    T.place = (x, y)=>{ T.x = x; T.y = y; setXY(el, x, y); return T; };
    /* the board's top-left and the container's mouth (where a box goes in) in the parent's px */
    T.boardAt = ()=>({ x: T.x + P, y: T.y + P });
    T.mouth = ()=>({ x: T.x + W * .5, y: T.y + 6 });
    const cls = (c, ms)=>{ el.classList.remove(c); void el.offsetWidth; el.classList.add(c); if(ms) setTimeout(()=> el.classList.remove(c), ms); };
    const tone = (f, d, v, t)=>{ try{ _tone(f, t || "square", d, v); }catch(e){} };
    /* drive: from dx (px, relative) to its place; the wheels roll and the body rocks while it moves; a soft engine */
    /* parked off the stage, and unseen there: a page shrunk under the open band brings an off-stage spot into view (round 3) */
    T.away = dx =>{ el.style.translate = px(dx) + " 0"; el.classList.add("tk-away"); return T; };
    T.drive = (fromDx, ms, toDx)=>{ ms = ms || 1600; toDx = toDx || 0; el.classList.remove("tk-away");
      try{ playSfxFile("sfx_whoosh", .35); }catch(e){}
      if(K.reduce()){ el.style.translate = toDx ? px(toDx) + " 0" : ""; return Promise.resolve(); }
      el.classList.add("tk-go");
      const a = el.animate([{ translate: px(fromDx) + " 0" }, { translate: px(toDx + (toDx > fromDx ? 10 : -10)) + " 0", offset: .86 }, { translate: px(toDx) + " 0" }],
        { duration: ms, easing: "cubic-bezier(.3,.6,.35,1)", fill: "forwards" });
      return a.finished.catch(()=>{}).then(()=>{ el.classList.remove("tk-go"); el.style.translate = toDx ? px(toDx) + " 0" : ""; try{ a.cancel(); }catch(e){} cls("tk-stop", 520); K.knock(); }); };
    T.driveIn = (fromDx, ms)=> T.drive(fromDx, ms, 0);
    T.driveOut = (toDx, ms)=>{ ms = ms || 1300; el.classList.remove("tk-away"); try{ playSfxFile("sfx_whoosh", .35); }catch(e){}
      if(K.reduce()){ el.style.translate = px(toDx) + " 0"; return Promise.resolve(); }
      el.classList.add("tk-go");
      const a = el.animate([{ translate: "0 0" }, { translate: px(-8) + " 0", offset: .12 }, { translate: px(toDx) + " 0" }], { duration: ms, easing: "cubic-bezier(.55,0,.75,.4)", fill: "forwards" });
      return a.finished.catch(()=>{}).then(()=>{ el.classList.remove("tk-go"); el.style.translate = px(toDx) + " 0"; try{ a.cancel(); }catch(e){} }); };
    /* (round 4, point 2: "when truck return it should return from right") the truck faces left (its drawing mirrored, the number
       on its side still reads right); turn: it turns round where it stands; reverseOut: it backs out (the reversing beeps) */
    T.left = false;
    T.face = left =>{ T.left = !!left; el.classList.toggle("tk-left", T.left); return T; };
    T.turn = ms =>{ ms = ms || 420; const to = !T.left; try{ PVSFX.move(); }catch(e){}
      if(K.reduce()){ T.face(to); return Promise.resolve(); }
      const a = el.animate([{ scale: T.left ? "-1 1" : "1 1" }, { scale: "0.06 1", offset: .5 }, { scale: to ? "-1 1" : "1 1" }], { duration: ms, easing: "ease-in-out", fill: "forwards" });
      return a.finished.catch(()=>{}).then(()=>{ T.face(to); try{ a.cancel(); }catch(e){} }); };
    T.reverseOut = (toDx, ms)=>{ ms = ms || 1700; el.classList.remove("tk-away"); T.beeps(3);
      if(K.reduce()){ el.style.translate = px(toDx) + " 0"; return Promise.resolve(); }
      el.classList.add("tk-go", "tk-rev");
      const a = el.animate([{ translate: "0 0" }, { translate: px(toDx * .08) + " 0", offset: .3 }, { translate: px(toDx) + " 0" }], { duration: ms, easing: "cubic-bezier(.5,0,.7,.4)", fill: "forwards" });
      return a.finished.catch(()=>{}).then(()=>{ el.classList.remove("tk-go", "tk-rev"); el.style.translate = px(toDx) + " 0"; try{ a.cancel(); }catch(e){} }); };
    /* the container's x at f (0..1 of its length) in the parent's px, whichever way the truck faces */
    T.cargoX = f => T.left ? T.x + (T.W - W) + W * f : T.x + W * f;
    /* the horn: two short friendly beeps, the lamp flashes */
    T.honk = ()=>{ cls("tk-honk", 900); tone([523, 659], "square", .1, .05); setTimeout(()=> tone([523, 659], "square", .12, .05), 180); };
    /* a right answer: lamps, a little hop, eyes happy */
    T.happy = ()=>{ cls("tk-happy", 1100); T.honk(); };
    /* a wrong answer: a small side-shake (±5 px, 0.48 s - LESSON_RULES R4), the board's edge amber */
    T.oops = ()=>{ cls("tk-oops", 600); tone([196, 165], "triangle", .16, .05); };
    /* a box dropped in: the body dips */
    T.bump = ()=> cls("tk-bump", 320);
    T.eyes = on => el.classList.toggle("tk-sleep", on === false);
    /* (round 3) the number of boxes it carries, big on its side (SME T1 step 2: "the number 123 is written on it"); null: none */
    T.n = null;
    T.count = n =>{ let c = board.querySelector(".tk-count");
      /* (round 4) no number: the white panel goes too (an empty panel looked like something missing) */
      if(n == null){ if(c) c.remove(); T.n = null; el.classList.add("tk-empty"); return; }
      el.classList.remove("tk-empty");
      if(!c){ c = document.createElement("b"); c.className = "tk-count"; c.style.fontSize = px(Math.round(Math.min(o.bh * .6, o.bw / 3.1))); board.appendChild(c); }
      c.textContent = devNumeral(n); T.n = n; c.classList.remove("tk-cn"); void c.offsetWidth; c.classList.add("tk-cn"); };
    T.count(o.count == null ? null : o.count);
    /* backing up: the reversing beeps */
    T.beeps = n =>{ for(let i = 0; i < (n || 3); i++) setTimeout(()=> tone([988], "square", .09, .035), i * 420); };
    return T;
  }

  /* ---- THE GOODS: one box (a cube's shape), a bundle of ten boxes tied (a rod's shape), a heap of a hundred (a flat's shape:
     ten by ten) - each drawn in its block's own box so it can turn into that block where it stands ---- */
  function goods(kind, w, h){
    const box = (x, y, bw, bh, lw)=> '<rect x="' + r1(x) + '" y="' + r1(y) + '" width="' + r1(bw) + '" height="' + r1(bh) + '" rx="' + r1(Math.min(bw, bh) * .12) +
      '" fill="#DDA766" stroke="#A8743A" stroke-width="' + r1(lw) + '"/><rect x="' + r1(x + bw * .42) + '" y="' + r1(y) + '" width="' + r1(bw * .16) + '" height="' + r1(bh) + '" fill="#F2D39B"/>';
    let s = "";
    if(kind === "o") s = box(2, 2, w - 4, h - 4, 2.4) + '<rect x="' + r1(w * .14) + '" y="' + r1(h * .14) + '" width="' + r1(w * .2) + '" height="' + r1(h * .14) + '" rx="2" fill="#fff" opacity=".7"/>';
    else if(kind === "t"){ const n = 10, bh = (h - 4) / n;
      for(let i = 0; i < n; i++) s += box(2, 2 + i * bh, w - 4, bh - 1, 1.6);
      s += '<rect x="1" y="' + r1(h * .22) + '" width="' + (w - 2) + '" height="3" fill="#8B5A2B"/><rect x="1" y="' + r1(h * .74) + '" width="' + (w - 2) + '" height="3" fill="#8B5A2B"/>'; }
    else { const n = 10, bw = (w - 6) / n, bh = (h - 6) / n;
      s += '<rect x="0" y="0" width="' + w + '" height="' + h + '" rx="6" fill="#C48C4C"/>';
      for(let r = 0; r < n; r++) for(let q = 0; q < n; q++) s += '<rect x="' + r1(3 + q * bw) + '" y="' + r1(3 + r * bh) + '" width="' + r1(bw - 1.2) + '" height="' + r1(bh - 1.2) + '" rx="1.5" fill="' + ((r + q) % 2 ? "#DDA766" : "#E3B074") + '"/>';
      s += '<rect x="' + r1(w * .47) + '" y="0" width="' + r1(w * .06) + '" height="' + h + '" fill="#8B5A2B" opacity=".75"/><rect x="0" y="' + r1(h * .47) + '" width="' + w + '" height="' + r1(h * .06) + '" fill="#8B5A2B" opacity=".75"/>'; }
    return '<svg viewBox="0 0 ' + r1(w) + ' ' + r1(h) + '" width="' + r1(w) + '" height="' + r1(h) + '" aria-hidden="true">' + s + '</svg>';
  }
  /* a piece of goods at (x, y) w x h in par */
  function good(par, kind, x, y, w, h){ const e = add(par, "i", "g3-good g3-" + kind, "width:" + px(w) + ";height:" + px(h)); e.innerHTML = goods(kind, w, h); setXY(e, x, y); e._kind = kind; e._w = w; e._h = h; return e; }
  /* a small cardboard box flying (from a block into the truck, or back) */
  function flyBox(par, w){ const e = add(par, "i", "g3-fly", "width:" + px(w) + ";height:" + px(w * .86)); e.innerHTML = goods("o", w, w * .86); return e; }

  /* ---- THE GODOWN (T1's story, the cover): an open shed - its back wall, roof, sign and floor behind the truck; its left
     door-post IN FRONT of the truck, so the truck really drives in through the door (LESSON_RULES M10). In px of its box w x h:
     the door's gap x 0.13w - 0.24w; the floor at 0.86h ---- */
  function godown(par, x, y, w, h, o){
    o = o || {};
    const back = add(par, "div", "g3-gd g3-gd-back", "width:" + px(w) + ";height:" + px(h)); setXY(back, x, y);
    const fy = h * .86, ry = h * .2, wl = w * .13;
    back.innerHTML = '<svg viewBox="0 0 ' + r1(w) + ' ' + r1(h) + '" width="' + r1(w) + '" height="' + r1(h) + '" aria-hidden="true">' +
      '<rect x="' + r1(wl) + '" y="' + r1(ry) + '" width="' + r1(w - wl - 8) + '" height="' + r1(fy - ry) + '" fill="#FFF1DA"/>' +
      '<rect x="' + r1(wl) + '" y="' + r1(ry) + '" width="' + r1(w - wl - 8) + '" height="' + r1(fy - ry) + '" fill="url(#g3wall)"/>' +
      '<defs><pattern id="g3wall" width="46" height="46" patternUnits="userSpaceOnUse"><path d="M0 45.5H46M45.5 0V46" stroke="#F1DDBB" stroke-width="2"/></pattern></defs>' +
      [.36, .62].map(f => '<rect x="' + r1(w * f) + '" y="' + r1(ry + (fy - ry) * .12) + '" width="' + r1(w * .14) + '" height="' + r1((fy - ry) * .3) + '" rx="8" fill="#D8EEFF" stroke="#C9A77A" stroke-width="4"/>').join("") +
      '<rect x="0" y="' + r1(fy) + '" width="' + r1(w) + '" height="' + r1(h - fy) + '" fill="#E3CCA6"/><rect x="0" y="' + r1(fy) + '" width="' + r1(w) + '" height="5" fill="#CDB287"/>' +
      '<polygon points="' + r1(wl - 26) + ',' + r1(ry + 6) + ' ' + r1(w * .56) + ',' + r1(ry - h * .16) + ' ' + r1(w + 14) + ',' + r1(ry + 6) + '" fill="#5B8FC9" stroke="#3F72A6" stroke-width="6" stroke-linejoin="round"/>' +
      '<rect x="' + r1(w - 22) + '" y="' + r1(ry) + '" width="22" height="' + r1(fy - ry) + '" fill="#E2B985"/>' +
      '</svg>' + (o.sign !== false ? '<b class="g3-gd-sign" style="left:' + px(w * .56) + ';top:' + px(ry - h * .1) + ';font-size:' + px(Math.max(24, h * .065)) + '">गोदाम</b>' : "");
    /* the door-post and the wall left of the door, in front of the truck */
    const front = add(par, "div", "g3-gd g3-gd-front", "width:" + px(wl + 24) + ";height:" + px(h)); setXY(front, x, y);
    front.innerHTML = '<svg viewBox="0 0 ' + r1(wl + 24) + ' ' + r1(h) + '" width="' + r1(wl + 24) + '" height="' + r1(h) + '" aria-hidden="true">' +
      '<rect x="0" y="' + r1(ry) + '" width="' + r1(wl) + '" height="' + r1(fy - ry) + '" fill="#F3D9AE"/>' +
      '<rect x="' + r1(wl - 4) + '" y="' + r1(ry) + '" width="26" height="' + r1(fy - ry + 6) + '" rx="6" fill="#E2B985" stroke="#C9A77A" stroke-width="3"/>' +
      '<rect x="' + r1(wl * .2) + '" y="' + r1(ry + (fy - ry) * .2) + '" width="' + r1(wl * .6) + '" height="' + r1((fy - ry) * .24) + '" rx="6" fill="#D8EEFF" stroke="#C9A77A" stroke-width="3"/></svg>';
    const sign = back.querySelector(".g3-gd-sign");
    return { back, front, x, y, w, h, floor: y + fy, door: { x0: x + wl, x1: x + wl + 24 }, inX: x + wl + 30, sign,
      out(ms){ ms = ms || 520; const els = [back, front];
        if(K.reduce()){ els.forEach(e => e.remove()); return Promise.resolve(); }
        return Promise.all(els.map(e => e.animate([{ opacity: 1 }, { opacity: 0 }], { duration: ms, easing: "ease-in", fill: "forwards" }).finished.catch(()=>{}))).then(()=> els.forEach(e => e.remove())); } };
  }

  /* ---- (round 3, point "better game ideas for p1 to p6") THE BRIDGE: the road on two cliffs with a gap between them, a river
     far below, the shop on the far side. The gap is the start number; the two planks (what is left, what was sent) fill it
     exactly when the slip is right. o { x0, x1 (the scene), g0, g1 (the gap), road (the road's top), bot } - stage px ---- */
  function bridge(par, o){
    const W = o.x1 - o.x0, H = o.bot - o.road + 30, Y = 30, g0 = o.g0 - o.x0, g1 = o.g1 - o.x0;
    const el = add(par, "div", "g3-br", "width:" + px(W) + ";height:" + px(H)); setXY(el, o.x0, o.road - 30);
    el.innerHTML = '<svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" aria-hidden="true">' +
      '<defs><linearGradient id="g3riv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7CC8F2"/><stop offset="1" stop-color="#3E9CD8"/></linearGradient>' +
      '<pattern id="g3rk" width="40" height="30" patternUnits="userSpaceOnUse"><rect width="40" height="30" fill="#B9875A"/><path d="M2 10q10-6 18 0M22 24q8-5 16 0" stroke="#A47446" stroke-width="3" fill="none"/></pattern></defs>' +
      /* the river in the gap */
      '<rect x="' + g0 + '" y="' + (H - 46) + '" width="' + (g1 - g0) + '" height="46" fill="url(#g3riv)"/>' +
      [0, 1, 2].map(i => '<path d="M' + r1(g0 + 30 + i * (g1 - g0 - 60) / 2.6) + ' ' + (H - 26 + (i % 2) * 10) + 'q14 -8 28 0t28 0" stroke="#fff" stroke-width="3" fill="none" opacity=".7"/>').join("") +
      /* the two cliffs */
      '<path d="M0 ' + Y + 'H' + g0 + 'L' + (g0 - 8) + ' ' + (Y + 40) + 'L' + (g0 + 4) + ' ' + (Y + 80) + 'L' + (g0 - 6) + ' ' + (Y + 120) + 'L' + g0 + ' ' + H + 'H0Z" fill="url(#g3rk)" stroke="#8E5F35" stroke-width="3"/>' +
      '<path d="M' + W + ' ' + Y + 'H' + g1 + 'L' + (g1 + 8) + ' ' + (Y + 44) + 'L' + (g1 - 4) + ' ' + (Y + 86) + 'L' + (g1 + 6) + ' ' + (Y + 124) + 'L' + g1 + ' ' + H + 'H' + W + 'Z" fill="url(#g3rk)" stroke="#8E5F35" stroke-width="3"/>' +
      /* grass and the road on each cliff */
      '<rect x="0" y="' + (Y - 6) + '" width="' + g0 + '" height="12" rx="4" fill="#79C45A"/><rect x="' + g1 + '" y="' + (Y - 6) + '" width="' + (W - g1) + '" height="12" rx="4" fill="#79C45A"/>' +
      '<rect x="0" y="' + (Y - 2) + '" width="' + g0 + '" height="10" fill="#8F9DAE"/><rect x="' + g1 + '" y="' + (Y - 2) + '" width="' + (W - g1) + '" height="10" fill="#8F9DAE"/>' +
      /* the bridge's two stone heads at the gap's edges */
      '<rect x="' + (g0 - 18) + '" y="' + (Y - 26) + '" width="18" height="30" rx="4" fill="#9AA7B6" stroke="#6F7E91" stroke-width="3"/>' +
      '<rect x="' + g1 + '" y="' + (Y - 26) + '" width="18" height="30" rx="4" fill="#9AA7B6" stroke="#6F7E91" stroke-width="3"/>' +
      '</svg>';
    return { el, g0: o.g0, g1: o.g1, road: o.road, w: o.g1 - o.g0 };
  }
  /* the shop on the far side (its door to the left), feet on y */
  function shop(par, x, y, w){
    const h = Math.round(w * .78), e = add(par, "div", "g3-shop", "width:" + px(w) + ";height:" + px(h)); setXY(e, x, y - h);
    e.innerHTML = '<svg viewBox="0 0 ' + w + ' ' + h + '" width="' + w + '" height="' + h + '" aria-hidden="true">' +
      '<rect x="' + r1(w * .06) + '" y="' + r1(h * .3) + '" width="' + r1(w * .88) + '" height="' + r1(h * .7) + '" fill="#FFF1DA" stroke="#D5A35E" stroke-width="4"/>' +
      '<path d="M0 ' + r1(h * .32) + 'L' + r1(w * .12) + ' ' + r1(h * .1) + 'H' + r1(w * .88) + 'L' + w + ' ' + r1(h * .32) + 'Z" fill="#F08A3C"/>' +
      [0, 1, 2, 3, 4].map(i => '<path d="M' + r1(i * w / 5) + ' ' + r1(h * .32) + 'q' + r1(w / 10) + ' ' + r1(h * .1) + ' ' + r1(w / 5) + ' 0" fill="' + (i % 2 ? "#fff" : "#F08A3C") + '"/>').join("") +
      '<rect x="' + r1(w * .16) + '" y="' + r1(h * .52) + '" width="' + r1(w * .26) + '" height="' + r1(h * .48) + '" rx="6" fill="#9C6B3A"/>' +
      '<rect x="' + r1(w * .52) + '" y="' + r1(h * .5) + '" width="' + r1(w * .3) + '" height="' + r1(h * .24) + '" rx="6" fill="#D8EEFF" stroke="#C49A63" stroke-width="3"/></svg>' +
      '<b class="g3-shop-sign" style="font-size:' + px(Math.max(16, Math.round(w * .13))) + '">दुकान</b>';
    return e;
  }
  /* a wooden plank w x h (its number card is put on it by the page) */
  function plank(par, w, h, cls){ const e = add(par, "div", "g3-plank " + (cls || ""), "width:" + px(w) + ";height:" + px(h)); e._w = w; e._h = h;
    e.innerHTML = '<i class="g3-pl-grain"></i>'; return e; }
  /* the gap's measure: a line with an arrow at each end, from x0 to x1 at y */
  function measure(par, x0, x1, y){ const e = add(par, "div", "g3-measure", "width:" + px(x1 - x0)); setXY(e, x0, y); e.innerHTML = '<i class="g3-ms-l"></i><i class="g3-ms-r"></i>'; return e; }

  return { TRUCK, size, fit, truck, goods, good, flyBox, godown, bridge, shop, plank, measure };
})();
