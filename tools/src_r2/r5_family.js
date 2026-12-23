/* ================================ round 5 (2026-12-19): T2 in File2's way - three numbers, one family ================================
   The SME deck's slides 4-5 on one page: the whole bar 362 (blue) over its two parts 217 (green) and 145 (orange), each lit as
   it is named, the three together on «एक परिवार»; under the bars the four sentences come one by one as the voice says them
   (the bars in the sentence lit, the others grey; in a subtraction the part taken away is hatched); at the end all four glow.
   Every number in File2's digit cards ("we need the number in cards like my file1 and file2"); the sentences one under the
   other, each with its pill «जोड़» / «घटाव» on its left like T1 / T3's lines - the biggest cards the card lets them be.
   Kept from round 4 (the user's point 3): the whole bar's copy drops just below it and cracks into the two parts.
   (round 5b, 2026-12-22 - the user: "if there any other way to make this screen even more cool then implement it ... the numbers
   should only highlight with the sync of VO and once its done do not keep it highlighted"; "add some cool sfx")
     - an addition: as its total is said, copies of the two parts rise into the whole bar and melt into it (part + part = whole);
       a subtraction: on "हटाएँ" the part taken away lifts off and floats away (its place left hatched), the part that is left
       pulses with its number - and when the sentence is done the taken part drops back into its place.
     - nothing stays lit: the bars / sentences light only while the voice is on them; at the end no bar and no number is lit.
     - sounds for the bar's run, the crack, the numbers' flights and landings, the join, the lift and the drop back (R5SFX).
   data { whole, p1, p2, cues } */
PVModules.HTO_FAM5 = {
  mount(host, slide){
    const d = slide.data, K = PVK, sc = HTO.scene(host), C = K.ctx(slide, sc), { px, add, setXY } = K, CU = d.cues || {}, KINDS = HTO.KINDS;
    sc.classList.add("r5c");
    state.ownsAudio = true; state.locked = false; setNavActive(false); pvReplay(C); setSwMood("teach");
    const cueIf = (role, cues)=> C.has(role) ? C.cue(role, cues) : Promise.resolve().then(()=> cues.forEach(c =>{ if(typeof c[0] !== "number") return; try{ c[1](); }catch(e){ console.error(e); } }));
    const at = (role, name, fb)=>{ const c = CU[role]; return c && c[name] != null ? c[name] : fb; };
    const A = HTOS.AREA.tutFull, Wd = HTO.group(sc), SWX = A.sw.x + 14;
    const ease = "cubic-bezier(.45,.05,.35,1)";

    /* a number in digit cards (W: as wide as a sentence's number of that size) */
    const cardNum = (par, n, f)=>{ const s = String(n), ks = KINDS.slice(3 - s.length), bw = 1.08 * f, gap = .14 * f, W = 3 * bw + 2 * gap;
      const e = add(par, "div", "pv-vc pvs-vc pvi-vc pvi-one pvs-a r5-num", "font-size:" + px(f) + ";height:" + px(1.4 * f) + ";width:" + px(W) + ";gap:" + px(gap));
      e.innerHTML = s.split("").map((c, i)=> '<span class="pv-d pvs-d pvs-d' + ks[i] + '"><b class="pvs-v">' + c + '</b></span>').join("");
      e._w = W; e._h = 1.4 * f; return e; };

    /* ---- the bars ---- */
    const BW = Math.min(1060, A.w - 100), BH = 80, X0 = A.cx - BW / 2, Y0 = A.y0 + 10, Y1 = Y0 + BH + 14, w1 = Math.round(BW * d.p1 / d.whole), FB = Math.round(BH * .56);
    const bar = (cls, x, y, w, n)=>{ const e = add(Wd, "div", "pvi-bar g3-bar " + cls, "width:" + px(w) + ";height:" + px(BH));
      e._num = cardNum(e, n, FB); e._num.style.position = "relative"; setXY(e, x, y); e._n = n; e.dataset.n = n; e._home = { x, y }; return e; };
    const B = { w: bar("pvi-bar-w", X0, Y0, BW, d.whole), p1: bar("pvi-bar-p1", X0, Y1, w1 - 5, d.p1), p2: bar("pvi-bar-p2", X0 + w1 + 5, Y1, BW - w1 - 5, d.p2) };
    const bars = Object.values(B); bars.forEach(e => e.classList.add("pv-hide"));
    const guides = [X0, X0 + BW].map(x =>{ const g = add(Wd, "i", "g3-guide", "height:" + px(Y1 + BH - Y0 + 16)); setXY(g, x - 2, Y0 - 8); return g; });
    const clear = ()=> bars.forEach(e => e.classList.remove("on", "dim"));
    const dimAll = ()=> bars.forEach(e =>{ e.classList.remove("on"); e.classList.add("dim"); });
    const undim = k =>{ B[k].classList.remove("dim"); B[k].classList.add("on"); };
    const hatch = (k, on)=> B[k].classList.toggle("r5-hatch", on !== false);
    /* the parts change places (an arc each) - and back */
    let swapped = false;
    function swap(){ swapped = !swapped; const a = B.p1, b = B.p2;
      const pa = swapped ? { x: X0 + b.offsetWidth + 10, y: Y1 } : a._home, pb = swapped ? { x: X0, y: Y1 } : b._home;
      [[a, pa, -1], [b, pb, 1]].forEach(([e, p, s])=>{ const dx = p.x - e._x;
        if(!K.reduce()) e.animate([{ translate: "0 0" }, { translate: px(dx / 2) + " " + px(s * 46), offset: .5 }, { translate: px(dx) + " 0" }], { duration: 760, easing: ease });
        setTimeout(()=> setXY(e, p.x, p.y), K.reduce() ? 0 : 750); });
      try{ PVSFX.move(); }catch(e){} setTimeout(()=> K.knock(), 760); }

    /* ---- (round 4, point 3) the whole's copy drops just below it, and cracks into the two parts ---- */
    let CP = null;
    function dropCopy(){
      CP = add(Wd, "div", "pvi-bar g3-bar pvi-bar-w g4-copy", "width:" + px(BW) + ";height:" + px(BH));
      const n = cardNum(CP, d.whole, FB); n.style.position = "relative"; setXY(CP, X0, Y0); CP.style.zIndex = 4;
      try{ playSfxFile("sfx_whoosh", .3); }catch(e){}
      return K.glide(CP, { x: X0, y: Y1 }, 650, false).then(()=> K.knock());
    }
    function crack(){
      if(!CP) return;
      const cx = X0 + w1, z = add(Wd, "i", "g4-crack", "height:" + px(BH + 16)); setXY(z, cx - 9, Y1 - 8); z.style.zIndex = 6;
      R5SFX.crack();
      setTimeout(()=>{ if(!C.alive()) return;
        CP.remove(); CP = null; z.remove();
        [["p1", -1], ["p2", 1]].forEach(([k, s])=>{ const b = B[k]; b.classList.remove("pv-hide"); b._num.style.opacity = "0";
          if(!K.reduce()) b.animate([{ translate: px(-s * 5) + " 0", scale: "1" }, { translate: px(s * 10) + " -6px", scale: "1.02", offset: .45 }, { translate: "0 0", scale: "1" }], { duration: 520, easing: "ease-out" }); });
        try{ PVSFX.magic(); K.sparkles(C, cx, Y1 + BH / 2, 10); }catch(e){} K.knock(); }, 380);
    }
    /* a part named: its number shows, the bar lights (SME: "each lights as it is named") */
    const nameNum = k =>{ const n = B[k]._num; n.style.opacity = ""; K.pop(n); B[k].classList.add("on"); R5SFX.show(); };

    /* ---- the four sentences, one under the other, each with its pill on the left ---- */
    const RY0 = Y1 + BH + 26, RY1 = A.y1 - 6;
    const fit = F =>{ const H = HTOI.hsumOf(F, false, true, true), x = Math.max(SWX, A.cx - H.HW / 2), gap = .26 * F;
      return x + H.HW <= A.x1 - 8 && 4 * H.bh + 3 * gap <= RY1 - RY0 ? { H, x, gap } : null; };
    let F = 60; while(F > 36 && !fit(F)) F -= 2;
    const FL = fit(F) || { H: HTOI.hsumOf(F, false, true, true), x: SWX, gap: .26 * F }, HS = FL.H, lx = FL.x;
    const blockH = 4 * HS.bh + 3 * FL.gap, ry = i => RY0 + Math.max(0, (RY1 - RY0 - blockH) / 2) + HS.bh / 2 + i * (HS.bh + FL.gap);
    const DEF = [{ top: d.p1, bot: d.p2, op: "+", ans: d.whole, tag: "जोड़", map: ["p1", "p2", "w"] },
                 { top: d.p2, bot: d.p1, op: "+", ans: d.whole, tag: "जोड़", map: ["p2", "p1", "w"] },
                 { top: d.whole, bot: d.p2, op: "−", ans: d.p1, tag: "घटाव", map: ["w", "p2", "p1"] },
                 { top: d.whole, bot: d.p1, op: "−", ans: d.p2, tag: "घटाव", map: ["w", "p1", "p2"] }];
    const SUMS = DEF.map((o, i)=>{ const V = HTOI.hsum(Wd, { x: lx, y: ry(i), F, top: o.top, bot: o.bot, op: o.op, ans: o.ans, tag: o.tag,
      tagCls: o.op === "+" ? "pvi-tag-add" : "pvi-tag-sub", tagLeft: true, card: true });
      if(V.tag) V.tag.style.fontSize = px(Math.round(F * .5));
      V.hide(); V.def = o; return V; });
    C.syncV = null;

    /* a number flies from its bar into its place in a sentence (it grows to the sentence's size on the way) */
    async function flyNum(k, V, row){
      const src = B[k]._num, c = K.centre(src, sc), to = V[row], s0 = FB / V.F;
      const f = cardNum(Wd, B[k]._n, V.F); f.style.zIndex = 60; f.style.transformOrigin = "0 0"; setXY(f, to._x, to._y);
      try{ playSfxFile("tt_tray_fly", .35); }catch(e){}
      if(!K.reduce()){ const fx = c.x - f._w * s0 / 2, fy = c.y - f._h * s0 / 2, dx = fx - to._x, dy = fy - to._y;
        await f.animate([{ translate: px(dx) + " " + px(dy), scale: String(s0) }, { translate: px(dx * .5) + " " + px(Math.min(dy, 0) * .5 - 50), scale: String((1 + s0) / 2), offset: .5 }, { translate: "0 0", scale: "1" }],
                        { duration: 720, easing: ease, fill: "forwards" }).finished.catch(()=>{}); }
      f.remove(); V.show(row === "a" ? "a" : row === "b" ? "b" : "q"); K.pop(V[row]); K.knock();
    }
    /* (round 5b) an addition's total: copies of the two parts rise into the whole bar and melt into it - part + part = whole */
    function join(){ R5SFX.join(); if(K.reduce()) return;
      [B.p1, B.p2].forEach((b, i)=>{ const c = b.cloneNode(true); c.classList.remove("dim", "on", "r5-hatch", "g4-say"); c.classList.add("r5-ghost");
        Wd.appendChild(c); setXY(c, b._x, b._y); c.style.zIndex = 5;
        c.animate([{ translate: "0 0", opacity: .95 }, { translate: "0 " + px(Y0 - Y1), opacity: .9, offset: .7 }, { translate: "0 " + px(Y0 - Y1), opacity: 0 }],
                  { duration: 820, delay: i * 70, easing: ease, fill: "forwards" }).onfinish = ()=> c.remove(); });
      setTimeout(()=>{ if(!C.alive()) return; B.w.animate([{ scale: "1" }, { scale: "1.03" }, { scale: "1" }], { duration: 420, easing: "ease-out" }); K.sparkles(C, X0 + BW / 2, Y0 + BH / 2, 10); }, 640); }
    /* (round 5b) a subtraction's "हटाएँ": the part taken away lifts off and floats away, its place left hatched; afterwards it drops back */
    function lift(k){ if(B[k].classList.contains("r5-hatch")) return; hatch(k); R5SFX.lift(); if(K.reduce()) return;
      const b = B[k], c = b.cloneNode(true); c.classList.remove("dim", "r5-hatch", "g4-say"); c.classList.add("on", "r5-ghost");
      Wd.appendChild(c); setXY(c, b._x, b._y); c.style.zIndex = 5;
      c.animate([{ translate: "0 0", opacity: 1 }, { translate: "0 -24px", opacity: 1, offset: .35 }, { translate: px(70) + " " + px(-74), opacity: 0 }], { duration: 950, easing: ease, fill: "forwards" }).onfinish = ()=> c.remove(); }
    function dropBack(k){ if(!B[k].classList.contains("r5-hatch")) return; hatch(k, false); R5SFX.back(); K.knock();
      if(!K.reduce()) B[k].animate([{ translate: "0 -26px", opacity: .4 }, { translate: "0 0", opacity: 1 }], { duration: 440, easing: "cubic-bezier(.3,1.4,.5,1)" }); }
    const pulse = k =>{ if(!K.reduce()) B[k].animate([{ scale: "1" }, { scale: "1.04" }, { scale: "1" }], { duration: 460, easing: "ease-out" }); };
    /* a sentence built number by number as the line says it (SME: "the bars used light up when that number calls and till then
       other should grayish"; a subtraction: "the part taken away is hatched") */
    const sumCue = (i, role, extra)=>{ const V = SUMS[i], m = V.def.map, sub = V.def.op === "−"; const fl = [];
      const tk = at(role, "take", null);
      return cueIf(role, [[.01, ()=>{ clear(); dimAll(); }],
                          [at(role, "a", .05), ()=>{ undim(m[0]); fl.push(flyNum(m[0], V, "a")); }],
                          [at(role, "b", .35), ()=>{ undim(m[1]); fl.push(flyNum(m[1], V, "b").then(()=>{ if(sub && tk == null && C.alive()) lift(m[1]); })); }],
                          [sub ? tk : null, ()=> lift(m[1])],
                          [at(role, "q", .7), ()=>{ undim(m[2]); fl.push(flyNum(m[2], V, "q")); if(sub) pulse(m[2]); else join(); }]].concat(extra || []))
        .then(()=> Promise.all(fl)).then(()=>{ V.show(); if(sub) lift(m[1]); }); };
    const glow = (Vs, on)=> Vs.forEach(V => [V.a, V.b, V.q].forEach(e => e.classList.toggle("r5-lit", on !== false)));

    K.run(C, async ()=>{
      await C.wait(200);
      /* the whole bar runs out from its left end; its number */
      const grow = ()=>{ K.show(B.w); if(!K.reduce()) B.w.animate([{ clipPath: "inset(0 100% 0 0 round 14px)" }, { clipPath: "inset(0 0 0 0 round 14px)" }], { duration: 900, easing: ease });
        try{ playSfxFile("sfx_whoosh", .3); }catch(e){} R5SFX.grow(); };
      B.w._num.style.opacity = "0";
      await cueIf("intro1", [[at("intro1", "bar", .12), grow], [at("intro1", "n", .55), ()=> nameNum("w")]]);
      if(B.w.classList.contains("pv-hide")) K.show(B.w); B.w._num.style.opacity = ""; C.guard();
      /* its copy drops just below and cracks into the two parts; each part's number as it is said */
      let dropped = null;
      await cueIf("intro2", [[.02, ()=>{ B.w.classList.remove("on"); dropped = dropCopy(); }],
                             [Math.max(.06, at("intro2", "p1", .3) - .08), ()=>{ (dropped || Promise.resolve()).then(()=>{ if(C.alive()) crack(); }); }],
                             [at("intro2", "p1", .3) + .02, ()=> setTimeout(()=>{ if(C.alive()) nameNum("p1"); }, 420)],
                             [at("intro2", "p2", .66), ()=>{ B.p1.classList.remove("on"); nameNum("p2"); }]]);
      if(dropped) await dropped; if(CP) crack(); await C.wait(450); C.guard();
      bars.forEach(e =>{ K.show(e); e._num.style.opacity = ""; }); clear();
      /* the measuring lines: the two parts end where the whole ends; "ये तीन संख्याएँ, एक परिवार" - the three light together */
      await cueIf("family", [[at("family", "parts", .1), ()=> guides.forEach(g => g.classList.add("on"))],
                             [at("family", "all", .55), ()=> bars.forEach((e, i)=>{ e.classList.add("on"); setTimeout(()=>{ if(!C.alive()) return; K.pop(e); R5SFX.write(i); }, i * 160); })],
                             [.995, ()=> guides.forEach(g => g.classList.remove("on"))]]);
      guides.forEach(g => g.classList.remove("on")); clear(); C.guard();
      /* the two additions (the parts change places for the second) */
      await sumCue(0, "add1"); C.guard(); clear(); await C.wait(200);
      await sumCue(1, "add2", [[.02, swap]]); C.guard(); clear(); await C.wait(200);
      /* "अब घटाकर देखते हैं" */
      await cueIf("slide", [[.05, ()=>{ if(swapped) swap(); }]]);
      if(swapped) swap(); await C.wait(300); C.guard();
      await sumCue(2, "sub1"); C.guard(); await C.wait(400); dropBack("p2"); clear(); await C.wait(350);
      await sumCue(3, "sub2"); C.guard(); await C.wait(400); dropBack("p1"); clear(); await C.wait(300);
      /* "एक परिवार की तीन संख्याओं से, दो जोड़ और दो घटाव बनते हैं।" (SME: "All four sums glow") - in step with the voice and only
         while it is said (round 5b, point 2): the three bars pop as "तीन संख्याओं" is said, the two additions glow on "दो जोड़",
         the two subtractions on "दो घटाव"; when the line ends nothing is left lit */
      const fam = ()=> bars.forEach((e, i)=> setTimeout(()=>{ if(!C.alive()) return; K.pop(e); R5SFX.write(i); }, i * 150));
      await cueIf("rule", [[at("rule", "fam", .2), fam],
                           [at("rule", "glow", .4), ()=>{ glow(SUMS.slice(0, 2)); R5SFX.lit(); }],
                           [at("rule", "sub", .7), ()=>{ glow(SUMS.slice(0, 2), false); glow(SUMS.slice(2)); R5SFX.lit(); }]]);
      await C.wait(250); glow(SUMS, false); clear(); C.guard();
      GameBus.emit("hto_family_demo_done", { slide_id: slide.id, whole: d.whole, p1: d.p1, p2: d.p2 });
      await HTOI.clearNext(C, Wd, A, { top: Y0, bot: ry(3) + HS.bh / 2 + 6 });
      setNavActive(true);
    });
  }
};
