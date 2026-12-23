

/* ============================================================================================
   [pv hto inverse r1] MT03A01_L02_S08 (File3) - addition and subtraction are inverse. Revise round 1 (2026-12-17): the SME deck
   MT03A01_L02_S08_Feedback PPT.pptx + the one-page mock-up of Guided Practice 2 (325 + 218). The shell above (engine, File1's
   HTO kit, File2's HTOS: the tutorial card 52 px from each edge, File1's block sizes - a cube as wide as a rod, the flat ten
   rods - the band closing into Swiftie's circle, the speaker, Play / Next, the phase screens) is File2's (MT03A01_L02_S07), as
   the user asked; File3's pages sit on it:
     HTO_INV     T1 (Rohan's warehouse, then 245 − 123 and put back), T2 (362 − 145 = 217 checked by adding),
                 G1 (437 − 215: take away block by block, predict, put back)
     HTO_FAMILY  part "add" (the bars + two additions) · part "sub" (+ two subtractions)
     HTO_ADD3    G2 (325 + 218 on three tables: add, predict, check by taking away)
     HTO_CHECK   G3 (which check?), G4 (right or wrong?), P1-P6 (the shop's register)
   Every number shown is digits, every number said is Hindi words. Wrong = amber / orange, never red; «शाबाश» only on a first
   try (correct_late). Idle on the guided / practice pages (deck): 7 s - what is to be tapped pulses (+ the hand where it may
   show), 12 s - the question again, and so on.
   ROUND 2 (2026-12-18, the user's 19 points): the lesson is one story - Rohan's godown and its truck (r2_art.js). Here:
   the number sentences can carry their pill on the LEFT (a line on the truck's board is then one row), the cards can be
   parcels, every option set is shuffled on every visit (no fixed order - point 15), a tap acts on ONE block (380 ms lock;
   a tap whose nearest block is not one to take does nothing - point 14), the सही / गलत stamps are words only (point 17),
   and ten blocks that join make room in the next column first (point 9).
   ============================================================================================ */
const HTOI = (function(){
  const K = PVK, { px, add, setXY, glide, pop } = K;
  const KINDS = HTO.KINDS, NEXT = { o: "t", t: "h" }, split = HTO.split3;
  const cells = n => n == null ? [null, null, null] : String(n).padStart(3, " ").split("").map(c => c === " " ? null : c);

  /* the check, column by column from इकाई: the two digits, the carry in, the sum, the digit written, the carry out */
  function addPlan(top, bot){
    const A = split(top), B = split(bot), steps = []; let c = 0;
    for(const k of ["o", "t", "h"]){ const s = A[k] + B[k] + c; steps.push({ k, x: A[k], y: B[k], cin: c, sum: s, digit: s % 10, cout: s >= 10 ? 1 : 0 }); c = s >= 10 ? 1 : 0; }
    return { top, bot, total: top + bot, steps, step: k => steps.find(s => s.k === k), T: split(top + bot) };
  }

  /* ---- a HORIZONTAL number sentence [a] [op] [b] [=] [q]: each number ONE card (a number put in place by place: three
     place-value boxes until it is right, then they join), the pill over it (घटाव / जाँच / जोड़ …), a label under each number
     (the register). Measures for digit size F: ---- */
  const tagF = F => Math.round(Math.max(20, F * .42)), tagH = F => Math.round(tagF(F) * 1.5);
  /* (round 4, point 1: "remove that box where numbers are being written, write it directly on the screen") BARE digits: no box
     round a digit, so a digit's place is only as wide as the figure (.66F) - the boxes come back only where the child writes */
  /* (round 5, T1-T3: "we need the number in cards like my file1 and file2") card: File2's digit cards (written(): 1.08F x 1.4F,
     gap .14F) - only the pages that ask for it (HTO_TUT5 / HTO_FAM5); every other page keeps the bare digits */
  const sumOf = (F, card)=>{ const bh = (card ? 1.4 : 1.25) * F, bw = (card ? 1.08 : .66) * F, gap = (card ? .14 : .1) * F; return { F, bh, bw, gap, W: 3 * bw + 2 * gap, card: !!card }; };
  /* hup: the room over the line's middle (its pill / a carry mark); hdown: under it (its labels) */
  /* (round 2) tl: the pill stands LEFT of the line (tagW wide), so a line is one row: hup only the room for a carry mark */
  const tagW = F => Math.round(F * 1.9);   // (round 4) the line's name is a bare word, no pill
  const hsumOf = (F, lab, tl, card)=>{ const S = sumOf(F, card), sp = .22 * F, opW = .7 * F, lead = tl ? tagW(F) + .3 * F : 0, HW = lead + 3 * S.W + 2 * opW + 4 * sp;
    const labH = lab ? Math.round(Math.max(18, F * .36) * 1.4) : 0;
    return Object.assign({}, S, { sp, opW, HW, labH, lead, tl: !!tl,
      hup: S.bh / 2 + (tl ? (card ? .9 : .5) * F : Math.max(tagH(F) + 10, .86 * F)), hdown: S.bh / 2 + (lab ? labH + 8 : (tl ? 4 : 0)) }); };
  /* o: { x (left edge), y (middle), F, top, bot, op "+"|"−", ans | null ("?"), topQ (an unknown start), empty (the numbers
     come later), labels [3], tag, tagCls, slots: the rows put in place by place ("q") } */
  function hsum(sc, o){
    const F = o.F, lab = !!(o.labels && o.labels.some(Boolean)), S = hsumOf(F, lab, o.tagLeft, o.card), { bw, bh, W, gap, sp, opW } = S;
    const x0 = o.x + S.lead, X = { a: x0, b: x0 + W + 2 * sp + opW, q: x0 + 2 * W + 4 * sp + 2 * opW }, top = o.y - bh / 2;
    const slots = new Set(o.slots || []);
    const mk = (n, cls, q, row)=>{ const dg = cells(n), one = !slots.has(row), none = dg.every(v => v == null);
      cls += one ? " pvi-one" + (none ? (q ? " pvi-q1" : " pvi-empty") : "") : " pvi-slot";
      const e = add(sc, "div", "pv-vc pvs-vc pvi-vc " + cls, "font-size:" + px(F) + ";height:" + px(bh) + ";width:" + px(W) + ";gap:" + px(gap));
      e.innerHTML = KINDS.map((k, i)=> '<span class="pv-d pvs-d pvs-d' + k + (dg[i] == null ? (q ? " pv-qd" : " pvs-blank") : "") + '">' +
        (dg[i] == null ? (q ? "?" : "") : '<b class="pvs-v">' + dg[i] + '</b>') + '</span>').join("");
      return e; };
    const V = { S, F, x: o.x, y: o.y, X, W, bh, bw, gap, HW: S.HW, op: o.op || "+", horiz: true,
                xs: { h: x0, t: x0 + bw + gap, o: x0 + 2 * (bw + gap) } };
    V.a = mk(o.empty ? null : (o.topQ ? null : o.top), "pvs-a" + (o.topQ ? " pvi-topq" : ""), !!o.topQ, "a");
    V.b = mk(o.empty ? null : o.bot, "pvs-b", false, "b");
    V.q = mk(o.ans == null ? null : o.ans, "pvs-q" + (o.ans == null ? "" : " pvi-given"), o.ans == null, "q");
    ["a", "b", "q"].forEach(r => setXY(V[r], X[r], top));
    const sign = (t, x)=>{ const e = add(sc, "div", "pv-op pvs-minus pvi-sign pvi-hop", "font-size:" + px(F * 1.1) + ";width:" + px(opW) + ";height:" + px(bh));
      e.textContent = t; setXY(e, x, top); return e; };
    V.sign = sign(V.op === "+" ? "+" : "−", X.a + W + sp);
    V.line = sign("=", X.b + W + sp); V.line.classList.add("pvi-eq");
    V.labs = (o.labels || []).map((t, i)=>{ if(!t) return null; const r = ["a", "b", "q"][i];
      const e = add(sc, "div", "pvi-hlab", "font-size:" + px(Math.max(18, F * .36)) + ";width:" + px(W + 2 * sp) + ";height:" + px(S.labH));
      e.textContent = t; setXY(e, X[r] - sp, o.y + bh / 2 + 6); return e; });
    if(o.tag && o.tagLeft){ const tw = tagW(F), th = Math.round(F * .96);
      V.tag = add(sc, "div", "pvi-tag g3-tagl " + (o.tagCls || ""), "font-size:" + px(Math.max(17, Math.round(F * .42))) + ";width:" + px(tw) + ";height:" + px(th));
      V.tag.textContent = o.tag; setXY(V.tag, o.x, o.y - th / 2); }
    else if(o.tag){ const tw = W + F * .9, th = tagH(F);
      V.tag = add(sc, "div", "pvi-tag " + (o.tagCls || ""), "font-size:" + px(tagF(F)) + ";width:" + px(tw) + ";height:" + px(th));
      V.tag.textContent = o.tag; setXY(V.tag, o.x + S.HW / 2 - tw / 2, top - th - 8); } else V.tag = null;
    V.at = (row, k)=> ({ x: X[row] + KINDS.indexOf(k) * (bw + gap), y: V[row]._y });
    V.all = ()=> [V.a, V.b, V.q, V.sign, V.line].concat(V.labs.filter(Boolean), V.tag ? [V.tag] : []);
    rowApi(V);
    /* the place-value boxes of an answer put in right join into ONE card */
    V.merge = row =>{ const R = V[row]; if(!R || R.classList.contains("pvi-one")) return;
      R.querySelectorAll(".pv-d").forEach(d => d.classList.remove("pvs-cur", "pvs-typed", "pvs-wr", "pvs-on"));
      R.classList.remove("pvi-slot"); R.classList.add("pvi-one", "pvi-merge");
      if(row === "q" && R.querySelector(".pv-df")) R.classList.add("pvi-df1");
      setTimeout(()=> R.classList.remove("pvi-merge"), 800); try{ PVSFX.appear(); }catch(e){} };
    /* the sentence shown part by part: "a" · "b" (with its sign) · "q" (with "=") · all */
    /* (round 7) a screen that keeps its sentences centred (the bot's: sc._relay, R6) re-places them each time a part comes or goes */
    const relay = ()=>{ if(sc._relay) sc._relay(); };
    /* (round 8) o.labsEach: a number's name comes with it (not all three with the first) */
    V.show = part =>{ const P = part === "a" ? [V.a, V.tag] : part === "b" ? [V.sign, V.b] : part === "q" ? [V.line, V.q] : V.all();
      if(o.labsEach && part) P.push(V.labs[{ a: 0, b: 1, q: 2 }[part]]);
      P.forEach(e => e && K.show(e)); if(!o.labsEach && (part === "a" || !part)) V.labs.forEach(e => e && K.show(e)); relay(); };
    V.hide = ()=>{ V.all().forEach(e => e.classList.add("pv-hide")); relay(); };
    return V;
  }
  /* the three rows' behaviour: lit, said, written, carried, typed */
  function rowApi(V){
    const box = (row, k)=> V[row].querySelector(".pvs-d" + k);
    V.box = box;
    V.light = (k, on)=> ["a", "b", "q"].forEach(r =>{ const d = box(r, k); if(d) d.classList.toggle("pvs-on", on !== false); });
    V.say = (row, k)=>{ const d = box(row, k); if(d){ d.classList.remove("pvs-say"); void d.offsetWidth; d.classList.add("pvs-say"); } };
    /* a digit written (a carry mark over it is kept) */
    V.set = (row, k, v, cls)=>{ const d = box(row, k); if(!d) return;
      d.classList.remove("pv-qd", "pvs-cur", "pvs-wr", "pvs-typed", "pvs-blank"); if(row === "q") d.classList.add("pv-df");
      let b = d.querySelector(".pvs-v"); if(!b){ [...d.childNodes].forEach(n =>{ if(!(n.classList && n.classList.contains("pvs-ex"))) n.remove(); });
        b = document.createElement("b"); b.className = "pvs-v"; d.insertBefore(b, d.firstChild); }
      b.textContent = String(v); if(cls) d.classList.add(cls); pop(d);
      const R = V[row]; if(R.classList.contains("pvi-one")){ R.classList.remove("pvi-q1", "pvi-empty"); if(row === "q") R.classList.add("pvi-df1"); } };
    V.setNum = (row, n, step)=>{ const dg = cells(n); ["o", "t", "h"].forEach((k, j)=>{ const v = dg[KINDS.indexOf(k)]; if(v == null) return;
      if(step) setTimeout(()=> V.set(row, k, v), j * step); else V.set(row, k, v); }); };
    /* the check's carry: a small green "1" over the top number's next column */
    V.carry = k =>{ const d = box("a", k); if(!d || d.querySelector(".pvi-cm")) return;
      const ex = document.createElement("span"); ex.className = "pvs-ex pvi-cm"; ex.innerHTML = "<b>1</b>"; d.appendChild(ex); pop(ex); try{ PVSFX.appear(); }catch(e){} };
    /* the carry taken off once its column is added (deck p6: "once tens added, the carry removed from above") */
    V.uncarry = k =>{ (k ? [box("a", k)] : [V.a]).forEach(d =>{ if(!d) return; d.querySelectorAll(".pvi-cm").forEach(e =>{
      if(K.reduce()){ e.remove(); return; } e.animate([{ opacity: 1, translate: "-50% -.14em" }, { opacity: 0, translate: "-50% -.6em" }], { duration: 380, easing: "ease-in", fill: "forwards" }).onfinish = ()=> e.remove(); }); }); };
    /* typing the answer row (the keypad, इकाई first) */
    V.cur = (k, on)=>{ const d = box("q", k); d.classList.toggle("pvs-cur", on !== false); if(d.classList.contains("pv-qd")) d.innerHTML = on !== false ? '<span class="pv-caret">|</span>' : "?"; };
    V.type = (k, v)=>{ const d = box("q", k); d.classList.remove("pv-qd", "pvs-cur"); d.classList.add("pvs-typed"); d.textContent = String(v); pop(d); };
    V.clear = k =>{ const d = box("q", k); d.classList.remove("pv-df", "pvs-cur", "pvs-wr", "pvs-typed"); d.classList.add("pv-qd"); d.textContent = "?"; };
    return V;
  }

  /* a row's whole number lit / matched (ok: green) / not matching (no: amber) */
  const rowOn = (el, on)=>{ if(el) el.classList.toggle("pvi-row-on", on !== false); };
  const glow = (el, kind)=>{ if(!el) return; el.classList.remove("pvi-ok", "pvi-no"); void el.offsetWidth; if(kind) el.classList.add(kind === "ok" ? "pvi-ok" : "pvi-no"); };

  /* a whole number flies from one sentence to another as ONE card (the line's own pace: waits, not the glide) */
  async function copyRow(sc, src, sRow, V, vRow, n, ms){
    const dg = cells(n), T = ms || 720, p0 = src.at(sRow, "h"), p1 = V.at(vRow, "h");
    const f = add(sc, "div", "pvi-fly pvi-fly1", "font-size:" + px(src.F) + ";width:" + px(src.W) + ";height:" + px(src.bh));
    f.innerHTML = dg.filter(v => v != null).map(v => "<span>" + v + "</span>").join("");
    setXY(f, p0.x, p0.y); if(src.F !== V.F && !K.reduce()){ f.style.transformOrigin = "0 0"; f.animate([{ scale: "1" }, { scale: String(V.F / src.F) }], { duration: T, easing: "cubic-bezier(.45,.05,.35,1)", fill: "forwards" }); }
    glide(f, p1, T, true); try{ PVSFX.move(); }catch(e){}
    await K.wait(T + 60);
    f.remove(); V.setNum(vRow, n); if(V.merge) V.merge(vRow);
  }

  /* ---- the blocks (HTOS.table, File2): a grey (taken) block put back, the grey ones pulsing, ten of a column joining into
     one of the next (the check's carry) ---- */
  function revive(T, sc, b){ if(!b || !b._gone) return; b._gone = false; b.classList.remove("pv-taken", "pvi-gp"); pop(b);
    try{ PVSFX.appear(); const c = K.centre(b, sc); K.sparkles({ sc }, c.x, c.y, b._kind === "o" ? 4 : 6); }catch(e){} }
  const greyPulse = (T, on, k)=> (k ? T.M.list[k] : T.all()).forEach(b =>{ if(b._gone && on !== false){ b.style.setProperty("--ph", -(performance.now() % 1100) + "ms"); b.classList.add("pvi-gp"); } else b.classList.remove("pvi-gp"); });
  /* (round 2, point 9: "the blocks should not get overlap if any blocks goes from one column to another, the existing blocks will
     move and make space for new block") the next column's blocks first move to where they stand with one more, leaving the new
     block's place empty; the ten line up in that place into the new block's shape, a band ties them (a bundle of ten boxes),
     and they become one block there */
  async function joinTen(T, sc, k){
    const M = T.M, to = NEXT[k], L = M.list[k], ten = L.filter(b => !b._gone).slice(0, 10);
    if(ten.length < 10) return null;
    T.ring(k, false); T.ringOn[k] = false;
    const n1 = M.list[to].length + 1, s = T.size(to);
    M.list[to].forEach((b, i)=> glide(b, T.slot(to, i, n1), 460, false));
    const p = T.slot(to, n1 - 1, n1);
    const hole = add(T.TG, "i", "g3-hole", "width:" + px(s.w + 8) + ";height:" + px(s.h + 8)); setXY(hole, p.x - 4, p.y - 4);
    try{ PVSFX.move(); }catch(e){}
    await K.wait(500);
    ten.forEach((b, j)=>{ b.style.zIndex = 30; b.classList.remove("pvh-lc", "pulse");
      const q = to === "t" ? { x: p.x + (s.w - b._w) / 2, y: p.y + s.h - b._h - j * (s.h - b._h) / 9 } : { x: p.x + j * (s.w - b._w) / 9, y: p.y + (s.h - b._h) / 2 };
      setTimeout(()=> glide(b, q, 560, true), j * 45); });
    try{ playSfxFile("tt_tray_fly", .4); }catch(e){}
    await K.wait(560 + 9 * 45 + 80);
    const tie = add(T.TG, "i", "g3-tie " + (to === "t" ? "g3-tie-v" : "g3-tie-h"), "width:" + px(s.w + 10) + ";height:" + px(s.h + 10)); setXY(tie, p.x - 5, p.y - 5);
    try{ _tone([392, 523], "triangle", .12, .05); }catch(e){}
    await K.wait(420);
    const nb = HTO.blk(T.TG, to, p.x, p.y, T.S); nb.style.zIndex = 31;
    ten.forEach(b =>{ L.splice(L.indexOf(b), 1); b.remove(); }); tie.remove(); hole.remove();
    M.list[to].push(nb);
    pop(nb); try{ const c = K.centre(nb, sc); K.sparkles({ sc }, c.x, c.y, 12); PVSFX.magic(); }catch(e){}
    T.relayout(k, 420); T.relayout(to, 300);
    await K.wait(520); nb.style.zIndex = ""; K.knock();
    return nb;
  }

  /* ---- the page's layout: the table (File1's sizes at scale s, the most of the room) and its one or two sentences, UNDER the
     table or BESIDE it - whichever lets the blocks be biggest (the sentences a little bigger break a near tie); everything clear
     of Swiftie's circle (A.ex: the band closed) and of his corner on the tutorial card (A.sw).
     o: { cap, A, lines, Fmax, Fmin, sMax, minHW (the cards that take line 2's place need its width) }
     -> { L (HTOS.table's: g, s, hRow, tRows, cap, tExtra), F, S, tx, ty, sx, ys: [line 1, line 2], under, box } ---- */
  function fitTL(o){
    const A = o.A, cap = o.cap, hc = Math.max(1, cap.h), n = o.lines || 2, sMax = o.sMax || 2.1;
    const rows = [...new Set([hc, Math.ceil(hc / 2), Math.min(3, hc)])].filter(r => r >= 1);
    const tExtra = cap.t > 10 ? 12 : 0, VG = 22, LG = 16, HG = 44;
    const geo = (r, s)=> HTO.geom({ cap, hRow: r, tRows: 1, cgK: .5, tExtra }, s);
    const linesH = S => n * (S.hup + S.hdown) + (n - 1) * LG;
    /* clear of the circle (top-left) and of the corner (bottom-left) */
    const clear = (x, y, w, h)=> x >= A.x0 - .5 && x + w <= A.x1 + .5 && y >= A.y0 - .5 && y + h <= A.y1 + .5 &&
      !(A.ex && x < A.ex.x && y < A.ex.y) && !(A.sw && x < A.sw.x && y + h > A.sw.y);
    const place = (mode, g, S)=>{
      const lh = linesH(S), lw = Math.max(S.HW, o.minHW || 0);
      if(mode === "under"){ const H = g.H + VG + lh; let top = A.cy - H / 2;
        const tx = A.cx - g.W / 2, lx = A.cx - lw / 2;
        if(A.ex && tx < A.ex.x && top < A.ex.y) top = A.ex.y + 4;
        if(A.sw && lx < A.sw.x && top + H > A.sw.y) top = Math.min(top, A.sw.y - H);
        const P = { tx, ty: top, sx: A.cx - S.HW / 2, y1: top + g.H + VG + S.hup };
        if(!clear(tx, top, g.W, g.H) || !clear(lx, top + g.H + VG, lw, lh)) return null;
        return P; }
      const W = g.W + HG + lw, H = Math.max(g.H, lh); let x = A.cx - W / 2, top = A.cy - H / 2;
      if(A.ex && x < A.ex.x && top < A.ex.y) top = A.ex.y + 4;
      const tyT = top + (H - g.H) / 2, tyL = top + (H - lh) / 2;
      if(!clear(x, tyT, g.W, g.H) || !clear(x + g.W + HG, tyL, lw, lh)) return null;
      return { tx: x, ty: tyT, sx: x + g.W + HG + (lw - S.HW) / 2, y1: tyL + S.hup };
    };
    let best = null;
    for(let F = o.Fmax; F >= o.Fmin; F -= 2){ const S = hsumOf(F, false);
      for(const mode of ["under", "beside"]) for(const r of rows){
        let lo = .25, hi = sMax; if(!place(mode, geo(r, lo), S)) continue;
        for(let i = 0; i < 22; i++){ const m = (lo + hi) / 2; if(place(mode, geo(r, m), S)) lo = m; else hi = m; }
        const score = lo * (.86 + .14 * F / o.Fmax);
        if(!best || score > best.score + 1e-6) best = { score, s: lo, r, F, S, mode }; } }
    if(!best){ const S = hsumOf(o.Fmin, false); best = { s: .3, r: rows[rows.length - 1], F: o.Fmin, S, mode: "under" }; }
    const g = geo(best.r, best.s), P = place(best.mode, g, best.S) || { tx: A.cx - g.W / 2, ty: A.y0, sx: A.cx - best.S.HW / 2, y1: A.y0 + g.H + VG + best.S.hup };
    const ys = [P.y1, P.y1 + best.S.hdown + LG + best.S.hup];
    return { L: { g, s: best.s, hRow: best.r, tRows: 1, cap, tExtra }, F: best.F, S: best.S, tx: P.tx, ty: P.ty, sx: P.sx, ys, under: best.mode === "under",
             box: { top: Math.min(P.ty, P.y1 - best.S.hup), bot: Math.max(P.ty + g.H, ys[n - 1] + best.S.hdown) } };
  }

  /* ---- idle, the deck's rule (as the G2 live games): 7 s of nothing - a visual cue (a pulse; the hand where it may show),
     12 s - the question again, then the same again. The clock waits while a line plays.
     o { ok(), cue(), uncue(), hand() -> el | null, ask() -> Promise } ---- */
  const XI = { CUE: 7000, ASK: 12000 };
  function idle(C, o){
    let t = 0, asking = false, dead = false;
    const live = ()=> !dead && C.alive() && o.ok();
    const later = (ms, fn)=>{ clearTimeout(t); t = setTimeout(function go(){ if(!live()) return; if(isPlaying){ t = setTimeout(go, 400); return; } fn(); }, ms); };
    const hand = ()=>{ const el = o.hand && o.hand(); if(el) placeNudge(el); };
    const arm = ()=>{ asking = false;
      later(XI.CUE, ()=>{ try{ if(o.cue) o.cue(); }catch(e){} hand();
        later(XI.ASK - XI.CUE, ()=>{ asking = true; hand();
          Promise.resolve(o.ask()).then(()=>{ if(asking && !dead){ asking = false; arm(); } }, ()=>{}); }); }); };
    const calm = ()=>{ try{ if(o.uncue) o.uncue(); }catch(e){} };
    return { arm, get asking(){ return asking; },
      stop(){ clearTimeout(t); asking = false; calm(); },
      off(){ dead = true; clearTimeout(t); asking = false; calm(); } };
  }
  /* the cards come in one by one on "सही … चुनिए" (L08's askCue): where "सही" starts in the line, 0..1 */
  function openAt(C, role){
    try{ const id = (C.slide.audio || {})[C.right(role)], t = ((CARD.assets || {}).audio_text || {})[id] || "";
      const i = t.lastIndexOf("सही"); return i > 0 ? Math.max(0, i - 1) / t.length : 0; }catch(e){ return 0; }
  }

  /* ---- a tap layer over column k of a table (HTOS.table's zones, for any blocks): a tap goes to the nearest of list() -
     the one under the finger, or the nearest within a small reach ---- */
  function zone(T, k, list, fn){
    const M = T.M, x0 = M.colX[k], y0 = M.y + M.head, w = M.colW[k], h = M.H - M.head, S = T.S;
    const z = add(T.TG, "div", "pvs-bz pvi-zone pvs-bz-" + k, "width:" + px(w) + ";height:" + px(h)); setXY(z, x0, y0);
    const reach = b => Math.max((k === "o" ? S.cg : k === "t" ? S.rg : S.gap) / 2, (48 - Math.min(b._w, b._h)) / 2, 8);
    const dist = (b, x, y)=> Math.hypot(Math.max(b._x - x, 0, x - b._x - b._w), Math.max(b._y - y, 0, y - b._y - b._h));
    z.addEventListener("click", ev =>{ ev.stopPropagation();
      const r = z.getBoundingClientRect(), x = x0 + (ev.clientX - r.left) * w / r.width, y = y0 + (ev.clientY - r.top) * h / r.height;
      /* (round 2, point 14: "if I tap on one block only one block should break") the block nearest the finger of ALL the column's
         blocks; when that one is not one to act on now (a grey one in a take-away, a coloured one while putting back) the tap
         does nothing - it never passes to a neighbour */
      let best = null, bd = 1e9; T.M.list[k].forEach(b =>{ const d = dist(b, x, y); if(d < bd - .01){ bd = d; best = b; } });
      if(!best || bd > reach(best) || !list().includes(best)) return;
      fn(best, ev); });
    return { el: z, off(){ z.remove(); } };
  }
  /* ---- the child taps n blocks of column k one by one: "take" - a coloured block turns grey; "back" - a grey one is coloured
     again. No more than n (deck p7: "removed only 5 max"). The hand shows the first one as the step starts (deck p7: "Hand
     nudge appear on ones blocks"); idle: 7 s the blocks pulse + the hand, 12 s the line again (o.role). o.each(b, count) ---- */
  function tapBlocks(C, T, sc, k, n, o){
    return new Promise(res =>{
      const back = o.mode === "back", M = T.M;
      let count = 0, fin = false, lockT = 0;
      HTO.waiting(C, ()=> !fin, ()=> false);
      const want = ()=> back ? M.list[k].filter(b => b._gone) : T.live(k);
      const target = ()=>{ const L = want(); return L[L.length - 1] || null; };
      /* (round 6: "when we have to tap on blocks the blocks should pulse, just like file1 and 2, not the entire column will
         pulse") File2's T.only: in a take-away just the blocks still to take pulse (the last n - count of the column) */
      const only = ()=>{ if(back) return; const L = T.live(k); T.only = { k, list: L.slice(Math.max(0, L.length - (n - count))) }; };
      const lightOn = on =>{ if(back) greyPulse(T, on, k); else { only(); T.light(k, on); } };
      if(!back){ only(); T.light(k, true); }
      const I = idle(C, { ok: ()=> !fin, cue: ()=> lightOn(true), hand: target,
        ask: ()=> o.role && C.has(o.role) ? C.say(o.role) : Promise.resolve() });
      const Z = zone(T, k, want, b =>{
        if(!C.alive() || fin || lockT > performance.now() || !HTO.quiet()) return;
        lockT = performance.now() + 380; stopNudge(); I.stop();
        /* (round 2) o.fly(b): the box flies from the truck first; the block is out of the tap list at once (no second tap on it) */
        if(back && o.fly){ b._gone = false; o.fly(b).then(()=>{ b._gone = true; revive(T, sc, b); }); }
        else if(back) revive(T, sc, b); else T.take(b);
        count++; if(o.each) o.each(b, count);
        if(count >= n){ fin = true; I.off(); Z.off(); if(back) greyPulse(T, false, k); else { T.calm(k); T.only = null; } setTimeout(res, 380); return; }
        if(back) greyPulse(T, true, k); else lightOn(true);
        I.arm(); });
      lightOn(true);
      const t0 = target(); if(t0 && o.hand !== false) placeNudge(t0);
      I.arm();
    });
  }

  /* ---- cards for one step of a page (K.mcq's look and help ladder, without ending the page). cfg { options, answer, y, x?, w?,
     cls, key, render(o, v), say, reask, ladder(n, M), onWrong(n), onRight(o), fixed, vertical } -> resolves on the right card ---- */
  function pick(C, cfg){
    return new Promise(res =>{
      const slide = C.slide, sc = cfg.par || C.sc;
      const box = add(sc, "div", "mq-opts pvi-opts " + (cfg.cls || "")); if(cfg.css) box.style.cssText += cfg.css; box.style.top = px(cfg.y);
      if(cfg.x != null){ box.style.left = px(cfg.x); box.style.right = "auto"; box.style.width = px(cfg.w || 600); } else box.style.width = "1333px";
      const mix = ()=>{ const o = cfg.options.slice(); for(let i = o.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return o; };
      const key = "mcqLast:" + (CARD.skill_code || "") + ":" + slide.id + ":" + (cfg.key || "");
      let was; try{ was = localStorage.getItem(key) || undefined; }catch(e){}
      /* (round 2, point 15: "shuffle options each time we visit") every set, the सही / गलत pair too, never in the last visit's order */
      let opts = mix(); for(let n = 0; n < 12 && was && opts.join() === was; n++) opts = mix();
      try{ localStorage.setItem(key, opts.join()); }catch(e){}
      /* (round 2, point 10) parcels: the number on a parcel's label */
      const els = opts.map(v =>{ const o = add(box, "button", "mq-opt" + (cfg.parcel ? " g3-parcel" : "")); o.type = "button"; o._v = v; if(typeof v === "number") o.dataset.n = v;
        if(cfg.render) cfg.render(o, v); else if(cfg.parcel) o.innerHTML = '<i class="g3-pc-tape"></i><b class="g3-pc-lab">' + devNumeral(v) + '</b>'; else o.textContent = devNumeral(v); return o; });
      const right = els.find(o => o._v === cfg.answer);
      let wrong = 0, busy = true, over = false, locked = false;
      HTO.waiting(C, ()=> !over, ()=> busy);
      const M = { box, els, right, reask: null,
        open(){ if(box.classList.contains("in")) return; box.classList.add("in"); els.forEach((o, i)=> setTimeout(()=>{ if(C.alive()) try{ sfxPop(); }catch(e){} }, i * 120)); },
        ready(){ M.open(); busy = false; arm(); },
        /* the last help (the deck's WR3): the right card glows, the others fade, the hand points at it - the child still taps it */
        lock(){ locked = true; els.forEach(x =>{ if(x !== right){ x.classList.add("faded", "locked"); x.disabled = true; } }); right.classList.add("hint-on"); K.softGlow(right);
          setTimeout(()=>{ if(C.alive() && !over) placeNudge(right); }, 600); } };
      const idlePulse = on => els.forEach(x => x.classList.toggle("idle-pulse", !!on && !x.classList.contains("locked")));
      /* idle: the cards pulse - the hand only once the last help shows the right card (before that it would give the answer
         away); 12 s: the question again (after the last help: that help's line) */
      const I = idle(C, { ok: ()=> !busy && !over, cue: ()=> idlePulse(true), uncue: ()=> idlePulse(false), hand: ()=> locked ? right : null,
        ask: ()=> typeof M.reask === "function" ? M.reask() : C.say(M.reask || cfg.reask || cfg.say || "ask") });
      const arm = ()=> I.arm();
      async function onWrong(o){
        wrong++; busy = true; I.stop(); idlePulse(false);
        try{ XAPI.send("question_answered", { slide_id: slide.id, type: slide.type, phase: slide.phase }, { is_correct: false, attempt: wrong, score: 0 }); }catch(e){}
        GameBus.emit("answer_wrong", { slide_id: slide.id, phase: slide.phase, attempts: wrong, step: cfg.key || "" });
        if(cfg.onWrong) cfg.onWrong(wrong, o);   /* (round 3) the card tapped too - P4's plank shows how it does not fit */
        try{ sfxWrongSoft(); }catch(e){} setSwMood("tryagain");
        /* (round 6: "the option's logic will be same as file1 and 2") File2's K.mcq now: a wrong card only wiggles, with the
           wrong sound - no amber (File2 round 6, X4) */
        o.classList.remove("wrong"); void o.offsetWidth; o.classList.add("wrong"); K.shake(o, 9);
        setTimeout(()=> o.classList.remove("wrong"), 1000);
        await C.wait(450); setSwMood("hint");
        await cfg.ladder(wrong, M);
        if(C.alive() && !over){ busy = false; setSwMood("point"); arm(); }
      }
      async function onRight(o){
        over = true; busy = true; I.off(); stopNudge(); idlePulse(false);
        o.classList.remove("hint-on"); o.classList.add("correct"); els.forEach(x =>{ if(x !== o) x.classList.add("pv-gone"); });
        try{ XAPI.send("question_answered", { slide_id: slide.id, type: slide.type, phase: slide.phase }, { is_correct: true, attempt: wrong + 1, score: wrong === 0 ? 1 : 0 }); }catch(e){}
        GameBus.emit("mcq_correct", { slide_id: slide.id, phase: slide.phase, value: wrong === 0, first_try: wrong === 0, attempts: wrong + 1, step: cfg.key || "",
          latency_ms: Date.now() - state.slideStart });
        try{ sfxCorrect(); }catch(e){} setSwMood("happy");
        if(cfg.onRight) await cfg.onRight(o);
        setTimeout(()=> box.classList.add("pv-gone"), cfg.goneAfter || 650);
        res({ el: o, wrong, M });
      }
      els.forEach(o => o.addEventListener("click", ()=>{
        if(busy || over || !C.alive() || o.classList.contains("locked") || !HTO.quiet()) return;
        I.stop(); stopNudge();
        (o === right ? onRight(o) : onWrong(o)).catch(e =>{ if(e !== C.STOP) console.error(e); });
      }));
      C.mcq = M;
      const role = cfg.say || "ask", at = openAt(C, role);
      if(at <= 0) M.open();
      C.cue(role, (at > 0 ? [[at, ()=> M.open()]] : []).concat(cfg.cues || [])).then(()=> M.ready(), ()=>{});   // (round 8) cfg.cues: what lights as the question names it
    });
  }

  /* ---- typing a 3-digit total into a sentence's answer row, इकाई first (File1's 3 x 4 keypad, HTOS.keypad). Help (deck P1):
     1 the places light in order, 2 each column lit as named (carries in green), 3 only the right key works and the hand walks
     through the keys. cfg { answer, ask, order(), h2(), keys, onWrong() } -> resolves with the number of wrong tries ---- */
  function typeIn(C, V, pad, cfg){
    return new Promise(res =>{
      const ans = cfg.answer, n = String(ans).length, ks = ["o", "t", "h"].slice(0, n), R = split(ans);
      let idx = 0, typed = {}, fin = false, busy = true, guide = false, tries = 0;
      HTO.waiting(C, ()=> !fin, ()=> busy);
      const sayIf = role => C.has(role) ? C.say(role) : Promise.resolve();
      const cur = ()=> ks[idx];
      const keyOf = ()=> cur() ? pad.keys[String(R[cur()])] : null;
      const showCur = ()=>{ ks.forEach(k => V.cur(k, k === cur())); if(guide && cur()){ pad.only(String(R[cur()]));
          setTimeout(()=>{ if(C.alive() && !fin && guide && keyOf()) placeNudge(keyOf()); }, 500); } };
      /* idle: the box to fill and the keypad pulse (no hand on a key before the last help), then the question again */
      const I = idle(C, { ok: ()=> !fin && !busy, cue: ()=>{ if(cur()) K.repulse(V.box("q", cur())); K.repulse(pad.el); }, hand: ()=> guide ? keyOf() : (cur() ? V.box("q", cur()) : null),
        ask: ()=> sayIf(guide ? cfg.keys : cfg.ask) });
      const arm = ()=> I.arm();
      pad.on((dg, key)=> (async ()=>{
        if(!C.alive() || fin || busy || key.classList.contains("locked") || !cur() || !HTO.quiet()) return;
        I.stop(); stopNudge(); try{ PVSFX.tap(); }catch(e){}
        const k = cur(); V.type(k, dg); typed[k] = dg; idx++;
        if(idx < ks.length){ showCur(); arm(); return; }
        busy = true; ks.forEach(x => V.cur(x, false));
        const v = +ks.slice().reverse().map(x => typed[x]).join("");
        if(v === ans){ fin = true; I.off(); stopNudge(); pad.open(false); pad.reset(); ks.forEach(x =>{ V.box("q", x).classList.remove("pvs-typed"); V.set("q", x, R[x]); });
          if(V.merge) setTimeout(()=>{ if(C.alive()) V.merge("q"); }, 450);
          res(tries); return; }
        tries++; ks.forEach(x =>{ V.box("q", x).classList.add("pvs-wr"); K.shake(V.box("q", x), 7); });
        if(cfg.onWrong) await cfg.onWrong(tries);
        await C.wait(450); ks.forEach(x => V.clear(x)); idx = 0; typed = {};
        if(tries === 1) await cfg.order();
        else if(tries === 2) await cfg.h2();
        else { guide = true; await sayIf(cfg.keys); }
        setSwMood("point"); busy = false; showCur(); arm(); })().catch(e =>{ if(e !== C.STOP) console.error(e); }));
      pad.open(true); pad.reset(); showCur();
      C.say(cfg.ask).then(()=>{ busy = false; arm(); }, ()=>{});
    });
  }

  /* (round 2, point 17: "no need to show tick or cross icon on option") two rubber stamps - a wooden handle over a rubber face
     with the word: सही green ink, गलत amber ink (never red). The one tapped thumps down and leaves its ink mark */
  const STAMP = { "सही": "g3-st-ok", "गलत": "g3-st-no" };
  const renderStamp = (o, v)=>{ o.classList.add("g3-stamp", STAMP[v]); o.innerHTML = '<i class="g3-st-knob"></i><i class="g3-st-neck"></i><b class="g3-st-face">' + v + '</b>'; };
  function stampMark(sc, ok, x, y){ const e = add(sc, "div", "pvi-stamp g3-ink " + (ok ? "ok" : "no")); e.textContent = ok ? "सही" : "गलत";
    setXY(e, x, y); try{ PVSFX.land(); K.knock(); }catch(er){} if(!K.reduce()) e.animate([{ scale: "1.8", opacity: 0 }, { scale: ".94", opacity: 1, offset: .7 }, { scale: "1", opacity: 1 }], { duration: 360, easing: "cubic-bezier(.3,.6,.4,1)" }); return e; }

  /* (round 2) the ink on the truck's slip: over the judged line's pill (its «घटाव»), which gives way - never on a number */
  function inkOn(TK, ok, V){ const t = V && V.tag, e = stampMark(TK.board, ok, 0, 0), w = e.offsetWidth, h = e.offsetHeight;
    if(t){ setXY(e, t._x + t.offsetWidth / 2 - w / 2, t._y + t.offsetHeight / 2 - h / 2); t.style.transition = "opacity .2s"; t.style.opacity = "0"; }
    else setXY(e, TK.W * .48 - TK.P - w / 2, TK.H - 2 * TK.P - h * .6);
    return e; }

  /* the → comes last on a tutorial page: the content (in its layer) shrinks to clear it first (File2's finishTut) */
  async function clearNext(C, Wd, A, box){ const lim = HTOS.AREA.tut.y1;
    if(!box || box.bot <= lim) return; const k = Math.max(.6, (lim - box.top) / (box.bot - box.top));
    Wd.style.transformOrigin = px(A.cx) + " " + px(box.top);
    if(!K.reduce()) Wd.animate([{ scale: "1" }, { scale: String(k) }], { duration: 520, easing: "cubic-bezier(.45,.05,.35,1)" });
    Wd.style.scale = String(k); try{ PVSFX.move(); }catch(e){} await C.wait(560); }

  return { split, cells, addPlan, tagH, tagW, sumOf, hsumOf, hsum, rowOn, glow, copyRow, revive, greyPulse, joinTen, fitTL, idle, XI, openAt,
           zone, tapBlocks, pick, typeIn, renderStamp, stampMark, inkOn, clearNext, NEXT };
})();
