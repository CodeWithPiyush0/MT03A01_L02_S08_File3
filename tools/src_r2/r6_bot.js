/* ================================ R6 (round 6, 2026-12-22): G1-G4 - Rohan's godown + the checking bot ================================
   The user (round 6, pasted): "We need to try hybrid approach, first of all we can use full screen from g1 to the last page as
   only teaching part (t1 to t3) we had restriction to use rectangular area, for the rest of page we can use full screen, just
   at top we would have same instruction panel that we used in my file1 and file2, and it can be open and close as per need,
   also the option's logic will be same as file1 and 2, when we have to tap on blocks the blocks should pulse, just like file1
   and 2, not the entire column will pulse, also we can choose godown and checking robot, skipping the third option, scene will
   be the same roahn's godown, the bot will come from left and if space allow the bot will remain on the screen and interaction
   will happen, and at last the bot will scan, the scanning will have some cool animation and sfx that will make the file next
   level without affecting teaching, will have better design for option"
   (round 7, 2026-12-22: "the elements looks too small, specially blocks ... different design of bot ... rays beem scanning ...
   on option card the number should be bigger just like file2" - the design board's picks: the low bot, the Scanner bot, beam
   rays, glowing chips) THE BOT IS R7's SCANNER BOT now (r7_bot.js), long and low: the table gets the height it took.
   R6.bot(par, o)        the bot in a holder that moves / scales; its SCREEN carries the page's two sentences in digit cards (the
                         face of G3K.card: board, lx, ly[], F, n, size(), lines()). o { F, cm: the line that carries (0 / 1, -1:
                         none) - only it gets room over its cards for the carry marks }. Bd.L = [line 1, line 2] (the pages set it):
                         the scan compares line 1's start with line 2's answer.
   R6.rollIn(C, Bd)      it hovers in from beyond the left edge (a hum) and stays.
   R6.pick(C, cfg)       the answer cards as glowing chips on HTOI.pick's logic - File1 / File2's: shuffled each visit, the help
                         ladder, the last help shows the right one and the child still taps it, a wrong one wiggles with the wrong
                         sound (no amber) and the bot says "oops"; the right one goes into the bot's slot, it charges and wakes.
   R6.scan(C, Bd, a, q)  (round 7: beam rays) the lens lights; for each place (इकाई, दहाई, सैकड़ा) a ray to line 1's start digit and
                         to line 2's answer digit - both cards lock (cyan), then green (equal) or amber (not); all equal: the pads
                         flare, a ring from the lens, a chime. The pages run it WHILE the line says the number (the highlight in sync
                         with the voice). R6.unscan(C, Bd) takes every mark off - nothing is left lit.
   R6.plan(Bd)           the table pages' places (G1, G2): the bot bottom-left on the floor, the table over it all across, the
                         truck's spot and the chips right of the bot.
   ===================================================================================================================== */
const R6 = (function(){
  const K = PVK, { px, add, setXY } = K, KINDS = HTO.KINDS;
  const UP = R7.UP, DOWN = R7.DOWN, EDGE = 3, PADX = 10;
  /* the bot for two sentences at digit size F (cards): its body w x h, its screen sw x sh, the lines' places on the screen. Only the
     line that carries (cm) has the room over its cards for a carry mark (.72 F); the other sits close (round 7: the bot low) */
  /* (round 8, P1-P6) lab: each number's name under it (the slip's शुरू में / भेजे / बचे) - the room for them under each line */
  function geo(F, cm, lab){
    const HS = HTOI.hsumOf(F, !!lab, true, true), bh = HS.bh, c = Math.ceil(.74 * F), m = Math.round(.2 * F), lh = lab ? HS.labH + 8 : 0;
    const ly0 = EDGE + 2 + (cm === 0 ? c : m) + bh / 2, ly1 = ly0 + bh + lh + (cm === 1 ? c + 2 : Math.round(.28 * F));
    const sw = Math.ceil(HS.HW + 2 * PADX + 2 * EDGE), sh = Math.ceil(ly1 + bh / 2 + lh + 10 + EDGE);
    return { F, HS, sw, sh, w: sw + 2 * R7.SIDE, h: R7.TOPB + sh + R7.BOTB, lx: Math.round((sw - HS.HW) / 2), ly: [ly0, ly1] };
  }
  /* o { F, cm, lab, mouth (round 8: the left ear is Rohan's slip slot) } */
  function bot(par, o){
    o = o || {}; const G = geo(o.F || 44, o.cm == null ? 1 : o.cm, o.lab); G.mouth = !!o.mouth;
    const hold = HTO.group(par); hold.classList.add("r6-hold"); hold.style.transformOrigin = "0 0"; hold.style.zIndex = 5;
    const B = R7.bot(hold, G); B.place(0, 0);
    const Bd = { el: hold, B, G, board: B.screen, F: G.F, HS: G.HS, lx: G.lx, ly: G.ly, n: 2, w: G.w, vw: G.w, vh: UP + G.h + DOWN, L: null,
      size: ()=>({ w: G.w, h: UP + G.h + DOWN }), h: ()=> UP + G.h + DOWN,
      /* (round 7) lines(2): the two-line places from now on - a line alone slides up to make room for the one to come */
      lines(n){ Bd.two = n >= 2; relayout(Bd); },
      /* (x, y): the top-left of all it takes (its antenna's tip); s: its scale */
      to(x, y, s, ms){ s = s || 1; Bd.x = x; Bd.y = y; Bd.s = s; return ART4.to(hold, x, y + UP * s, s, ms); },
      get on(){ return B.el.classList.contains("r7-on"); } };
    B.screen._relay = ()=> relayout(Bd);
    return Bd;
  }
  /* ---- (round 7, the user: "in the bot the numbers should be in the center, and if new number arrives then existing numbers will
     move") THE SCREEN KEEPS ITS SENTENCES CENTRED.
     Across: the parts shown of both lines, as one block, so the lines' columns stay under each other.
     Down: a line alone sits in the screen's middle; once line 2 shows (or lines(2)) the two take their places.
     A part that comes pops in at its place, and the ones already up slide there (FLIP on `translate`, so the pop's opacity and
     scale and the cards' marks are left alone). The line's own coordinates (V.X, xs, x, y and the rows' _y) move at once, so
     anything aimed by them (HTOI.copyRow) lands right. ---- */
  const SLIDE = 450, LATE = 200, EASE = "cubic-bezier(.45,.05,.35,1)", pending = new Set();
  const isOn = e => !!e && !e.classList.contains("pv-hide");
  const stopSlide = e =>{ if(e._r6slide){ try{ e._r6slide.cancel(); }catch(x){} e._r6slide = null; } };
  /* where it is seen now: its place plus what is left of a slide still running */
  const seen = e =>{ let tx = 0, ty = 0;
    if(e._r6slide && e._r6slide.playState === "running"){ const t = (getComputedStyle(e).translate || "none").split(" ").map(parseFloat);
      if(!isNaN(t[0])) tx = t[0]; if(t.length > 1 && !isNaN(t[1])) ty = t[1]; }
    return { x: e._x + tx, y: e._y + ty }; };
  function flush(Bd){
    pending.forEach(e =>{ const f = e._r6from; e._r6from = null; stopSlide(e); if(!f) return;
      const dx = f.x - e._x, dy = f.y - e._y; if(Math.abs(dx) + Math.abs(dy) < .5) return;
      e._r6slide = e.animate([{ translate: px(dx) + " " + px(dy) }, { translate: "0px 0px" }], { duration: SLIDE, easing: EASE }); });
    pending.clear(); Bd._slideEnd = performance.now() + SLIDE; Bd._flush = false;
  }
  function relayout(Bd, now){
    const L = (Bd.L || []).filter(Boolean); if(!L.length) return;
    const G = Bd.G, parts = V => V.all().filter(Boolean);
    let x0 = Infinity, x1 = -Infinity;
    L.forEach(V =>{ const ox = V._ox || 0; parts(V).forEach(e =>{ if(!isOn(e)) return; const hx = e._x - ox; x0 = Math.min(x0, hx); x1 = Math.max(x1, hx + e.offsetWidth); }); });
    const any = x0 !== Infinity, two = !!Bd.two || !!(L[1] && parts(L[1]).some(isOn));
    /* down: line 1 alone - its middle on the screen's; two lines - the pair's whole height (line 2's places too, shown or not,
       so line 1 makes room before it comes) in the middle */
    let oyAll = 0;
    if(two){ let y0 = Infinity, y1 = -Infinity;
      L.forEach(V =>{ const oy = V._oy || 0; parts(V).forEach(e =>{ const hy = e._y - oy; y0 = Math.min(y0, hy); y1 = Math.max(y1, hy + e.offsetHeight); }); });
      if(y0 !== Infinity) oyAll = Math.round(G.sh / 2 - (y0 + y1) / 2); }
    const glide = !now && !K.reduce(), fresh = [];
    L.forEach((V, i)=>{
      const ox = any ? Math.round(G.sw / 2 - (x0 + x1) / 2) : (V._ox || 0), oy = !any ? (V._oy || 0) : two ? oyAll : i === 0 ? Math.round(G.sh / 2 - G.ly[0]) : 0;
      const dx = ox - (V._ox || 0), dy = oy - (V._oy || 0);
      parts(V).forEach(e =>{ const on = isOn(e), was = !!e._r6on; e._r6on = on;
        if(on && !was && glide) fresh.push(e);
        if(!dx && !dy) return;
        if(on && was && glide){ if(!e._r6from) e._r6from = seen(e); pending.add(e); } else { stopSlide(e); e._r6from = null; pending.delete(e); }
        setXY(e, e._x + dx, e._y + dy); });
      if(dx || dy){ ["a", "b", "q"].forEach(r => V.X[r] += dx); if(V.xs) Object.keys(V.xs).forEach(k => V.xs[k] += dx);
        V.x += dx; V.y += dy; V._ox = ox; V._oy = oy; }
    });
    /* the ones already up make room first: a part that comes while they slide pops in a moment later, not over them (the delay
       is taken off again, so no later animation on it - a glow, a scan mark - waits) */
    if(pending.size) fresh.forEach(e =>{ e.style.animationDelay = LATE + "ms"; clearTimeout(e._r6late);
      e._r6late = setTimeout(()=>{ e.style.animationDelay = ""; }, LATE + 700); });
    if(pending.size && !Bd._flush){ Bd._flush = true; Promise.resolve().then(()=> flush(Bd)); }
  }
  /* waits for a slide still running (a copy aimed at a line while it moves would start from where the card is going, not where it is) */
  const settled = Bd =>{ const t = Bd && Bd._slideEnd ? Bd._slideEnd - performance.now() : 0; return t > 0 ? new Promise(r => setTimeout(r, t + 30)) : Promise.resolve(); };
  /* ---- sounds (code-made, like the bot's own) ---- */
  const AC = ()=>{ try{ return _ac(); }catch(e){ return null; } };
  /* (round 7) it hovers in: a soft hum that rises as it comes and settles as it stops */
  function hum(sec){ const c = AC(); if(!c) return; try{ const t = c.currentTime, g = c.createGain(), f = c.createBiquadFilter();
    f.type = "lowpass"; f.frequency.value = 900; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.05, t + .15);
    g.gain.setValueAtTime(.05, t + sec * .7); g.gain.exponentialRampToValueAtTime(.0001, t + sec); g.connect(f).connect(c.destination);
    [1, 1.5].forEach(m =>{ const o = c.createOscillator(); o.type = "triangle"; o.frequency.setValueAtTime(110 * m, t);
      o.frequency.linearRampToValueAtTime(190 * m, t + sec * .55); o.frequency.exponentialRampToValueAtTime(96 * m, t + sec); o.connect(g); o.start(t); o.stop(t + sec + .05); }); }catch(e){} }
  /* the lens to scan mode: three quick rising blips */
  function bootSfx(){ [1046.5, 1318.5, 1568].forEach((f, i)=> setTimeout(()=>{ try{ _tone([f], "square", .07, .026); }catch(e){} }, i * 85)); }
  /* a ray fires: a quick bright sweep up, higher each place */
  function zapSfx(i){ const c = AC(); if(!c) return; try{ const t = c.currentTime, o = c.createOscillator(), g = c.createGain(), b = 700 * Math.pow(2, i * 4 / 12);
    o.type = "sine"; o.frequency.setValueAtTime(b, t); o.frequency.exponentialRampToValueAtTime(b * 2.2, t + .14);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.06, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + .2);
    o.connect(g).connect(c.destination); o.start(t); o.stop(t + .22); }catch(e){} }
  const okSfx = ()=>{ try{ _tone([1318.5, 1760], "sine", .12, .045); }catch(e){} };
  const badSfx = ()=>{ try{ _tone([196, 147], "square", .2, .028); }catch(e){} };

  /* it hovers in from beyond the left edge, leaning into the move; it overshoots a little and settles */
  async function rollIn(C, Bd, ms){
    const el = Bd.B.el; ms = ms || 1300; relayout(Bd, true); el.classList.remove("pv-hide"); hum(ms / 1000);
    if(K.reduce()) return;
    const s = Bd.s || 1, dx = -(((Bd.x || 0) + Bd.G.w * s + 90) / s);
    el.classList.add("r7-drive");
    await el.animate([{ translate: px(dx) + " 0", rotate: "1.2deg" }, { translate: "16px 0", rotate: "-1deg", offset: .78 }, { translate: "-5px 0", rotate: ".4deg", offset: .9 }, { translate: "0 0", rotate: "0deg" }],
                     { duration: ms, easing: "cubic-bezier(.22,.75,.35,1)" }).finished.catch(()=>{});
    el.classList.remove("r7-drive");
  }
  const hop = el =>{ el.classList.remove("r7-hop"); void el.offsetWidth; el.classList.add("r7-hop"); setTimeout(()=> el.classList.remove("r7-hop"), 950); };

  /* ---- the chips ---- */
  const cellW = (v, F)=> R7.chipW(v, F), cellH = F => R7.chipH(F), rowW = (opts, F)=> R7.rowW(opts, F);
  /* the right chip goes into the bot: up to its slot, in; the bot charges and wakes. -> the slot (stage px) - where digits fly out */
  async function feed(C, Bd, o){
    const sc = C.sc, B = Bd.B;
    const p = await B.feed(o, sc); C.guard();
    await B.charge(B.cells - B.level, p, sc);
    return p;
  }
  /* HTOI.pick with the chips. cfg: HTOI.pick's + { Bd, F (the digits' size) }; onRight runs after the bot has charged */
  function pick(C, cfg){
    const Bd = cfg.Bd, F = cfg.F || 62;
    return HTOI.pick(C, Object.assign({}, cfg, { cls: "pvs-mqrow r7-chips " + (cfg.cls || ""), parcel: false, render: (o, v)=> R7.chip(o, v, F),
      onWrong: (n, o)=>{ if(Bd) Bd.B.err(); if(cfg.onWrong) cfg.onWrong(n, o); },
      onRight: async o =>{ let p = null; if(Bd) p = await feed(C, Bd, o); if(cfg.onRight) await cfg.onRight(o, p); } }));
  }
  /* the digits of a number flown out of the bot (p) into a sentence's answer row (File2: flyDigits) */
  async function flyOut(C, V, n, p){
    const src = add(C.sc, "i", "vb-src", "left:" + px(p.x) + ";top:" + px(p.y) + ";font-size:56px");
    const W = { ans: k => V.box("q", k), bh: V.bh, F: V.F };
    await HTOS.flyDigits(C.sc, src, n, W, (k, v)=> V.set("q", k, v)); src.remove();
  }

  /* ---- THE SCAN (round 7: beam rays) ---- */
  /* a place's two digit cards: line 1's start, line 2's answer */
  const pairOf = (Bd, k)=>{ const L = Bd.L || [], A = L[0] && L[0].a, Q = L[1] && L[1].q;
    return [A && A.querySelector(".pvs-d" + k), Q && Q.querySelector(".pvs-d" + k)].filter(d => d && d.isConnected); };
  const fig = d =>{ const b = d && d.querySelector(".pvs-v"); return b ? b.textContent.trim() : ""; };
  const digitOf = (n, k)=> HTOI.split(n)[k];
  const MARKS = ["r7-lock", "r7-ok", "r7-bad", "pvi-diff"];
  const restart = (d, c)=>{ d.classList.remove(c); void d.offsetWidth; d.classList.add(c); };
  /* (also drops a pending "pv-pop": a card set while the line's glow held its animation keeps the class, and the pop would replay -
     from opacity 0 - the moment that glow ends, blinking the card out mid-scan) */
  function clear(Bd){ KINDS.forEach(k => pairOf(Bd, k).forEach(d => d.classList.remove(...MARKS, "pv-pop"))); R7.unbeam(Bd.B); }
  /* the scan. o.quick: a shorter one (a re-scan). -> { ok }. A newer scan or unscan stops it where it is */
  async function scan(C, Bd, top, bot, o){
    o = o || {}; const q = !!o.quick, B = Bd.B, el = B.el, id = Bd.sid = (Bd.sid || 0) + 1, live = ()=> Bd.sid === id && C.alive();
    let ok = true;
    try{
      clear(Bd); el.classList.remove("r7-glow"); el.classList.add("r7-scan"); bootSfx();
      await C.wait(q ? 120 : 220);
      for(const [i, k] of ["o", "t", "h"].entries()){
        if(!live()) return { ok: false };
        const ds = pairOf(Bd, k); if(ds.length < 2) continue;
        const same = digitOf(top, k) === digitOf(bot, k); ok = ok && same;
        const bm = R7.beam(B, ds); zapSfx(i);
        ds.forEach(d => restart(d, "r7-lock"));
        await C.wait(q ? 210 : 300);
        if(!live()){ bm.off(); return { ok: false }; }
        ds.forEach(d =>{ d.classList.remove("r7-lock"); d.classList.add(same ? "r7-ok" : "r7-bad"); });
        bm.set(same ? "ok" : "bad"); if(same) okSfx(); else badSfx();
        await C.wait(q ? 130 : 180); bm.off();
      }
      if(!live()) return { ok };
      if(ok){ B.glow(); hop(el); R7.ring(B); try{ const c = K.centre(B.lens, C.sc); K.sparkles({ sc: C.sc }, c.x, c.y, 14); }catch(e){} }
      else B.err();
      await C.wait(q ? 300 : 450);
    }catch(e){ if(e !== C.STOP) console.error(e); return { ok: false }; }
    return { ok };
  }
  /* every mark off, the lens back to its calm light - nothing stays lit */
  async function unscan(C, Bd){ Bd.sid = (Bd.sid || 0) + 1; Bd.B.el.classList.remove("r7-scan", "r7-glow"); clear(Bd); }
  /* the hint for a judge («दोनों संख्याओं के अंक, एक-एक करके मिलाइए»): each place's two digits in turn - ONE pair at a time - a
     soft ray to both (no colours given away) */
  function pairs(Bd, ms){ ms = ms || 650;
    ["h", "t", "o"].forEach((k, i)=> setTimeout(()=>{ const ds = pairOf(Bd, k); if(ds.length < 2) return;
      const bm = R7.beam(Bd.B, ds, "soft"); ds.forEach(d => restart(d, "g4-say"));
      setTimeout(()=>{ bm.off(); ds.forEach(d => d.classList.remove("g4-say")); }, ms); }, i * (ms + 50))); }
  /* the places whose digits differ, marked (amber) while the line says it */
  function diff(Bd, on){ KINDS.forEach(k =>{ const ds = pairOf(Bd, k); if(ds.length === 2 && fig(ds[0]) !== fig(ds[1])) ds.forEach(d => d.classList.toggle("pvi-diff", on !== false)); }); }
  /* where a line says a number (CARD.assets.vo_sync: [t0, t1, "n", value]) - fb when it is not marked */
  function numAt(C, role, n, fb){
    try{ const a = (C.slide.audio || {})[role], id = typeof a === "string" ? a : (a && a.id), ev = ((CARD.assets && CARD.assets.vo_sync) || {})[id] || [];
      const e = ev.find(x => x[2] === "n" && +x[3] === +n); return e ? e[0] : fb; }catch(e){ return fb; }
  }

  /* ---- the table pages' places (G1, G2): the bot bottom-left on the floor (its dome stands left of the table, under Swiftie's
     circle), the table over it all across (clear of Swiftie's circle), the truck's spot and the chips right of the bot ---- */
  function plan(Bd){
    const A = HTOS.AREA.main, bx = A.x0 + 6, top = 750 - 6 - DOWN - Bd.G.h;
    const right = { x0: bx + Bd.vw + 24, x1: A.x1, y0: top + 4, y1: 750 - 8 };
    right.cx = (right.x0 + right.x1) / 2; right.cy = (right.y0 + right.y1) / 2;
    const table = { x0: A.ex.x + 20, x1: A.x1, y0: A.y0, y1: top - 10 };
    return { bot: { x: bx, y: top - UP }, right, table, tableOpen: Object.assign({}, table, { y0: A.band + 10 }) };
  }
  /* a table of geometry g at its biggest in room R2: { x, y, s } */
  function fitIn(g, R2){ const s = Math.min(1, (R2.x1 - R2.x0) / g.W, (R2.y1 - R2.y0) / g.H);
    return { x: (R2.x0 + R2.x1) / 2 - g.W * s / 2, y: R2.y0 + Math.max(0, (R2.y1 - R2.y0 - g.H * s) / 2), s }; }

  return { geo, bot, rollIn, settled, relayout, cellW, cellH, rowW, pick, feed, flyOut, scan, unscan, pairs, diff, numAt, plan, fitIn, hop, UP, DOWN };
})();
