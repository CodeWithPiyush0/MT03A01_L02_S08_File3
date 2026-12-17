
/* ================================ HTO_FAMILY: three numbers, one family (deck p4 / p5) ================================
   data { whole, p1, p2, part "add" (the bars, then the two additions) | "sub" (the bars and the additions as the last page left
   them, then the two subtractions), cues }. The bar picture (Compendium प्रक्रिया): the whole over its two parts, lengths true to
   the numbers. While a sentence is said, the bars not yet named are greyish and each lights as its number is said (deck p4); in a
   subtraction the part taken away is hatched (deck p5) */
PVModules.HTO_FAMILY = {
  mount(host, slide){
    const d = slide.data, K = PVK, sc = HTO.scene(host), C = K.ctx(slide, sc), { px, add, setXY } = K, CU = d.cues || {};
    const SUB = d.part === "sub";
    state.ownsAudio = true; state.locked = false; setNavActive(false); pvReplay(C); setSwMood("teach");
    const cueIf = (role, cues)=> C.has(role) ? C.cue(role, cues) : Promise.resolve().then(()=> cues.forEach(c =>{ try{ c[1](); }catch(e){ console.error(e); } }));
    const at = (role, name, fb)=>{ const c = CU[role]; return c && c[name] != null ? c[name] : fb; };
    const A = HTOS.AREA.tutFull, Wd = HTO.group(sc);

    /* the sentences under the bars: "add" - the two additions one under the other, big; "sub" - the additions on the first row,
       the subtractions under them, two to a row */
    const HG = 34, F = SUB ? Math.min(46, Math.floor((A.w - 24 - HG) / 2 / (HTOI.hsumOf(10, false).HW / 10))) : 56, HS = HTOI.hsumOf(F, false);
    const BW = Math.min(980, A.w - 120), BH = SUB ? 58 : 66, X0 = A.cx - BW / 2, Y0 = A.y0 + 22, Y1 = Y0 + BH + 12;
    const rowsH = 2 * (HS.hup + HS.hdown) + 18, top1 = Y1 + BH + Math.max(22, (HTOS.AREA.tut.y1 - (Y1 + BH) - rowsH) / 2) + HS.hup;
    const ys = [top1, top1 + HS.hdown + 18 + HS.hup];
    const w1 = Math.round(BW * d.p1 / d.whole);
    const bar = (cls, x, y, w, n)=>{ const e = add(Wd, "div", "pvi-bar " + cls, "width:" + px(w) + ";height:" + px(BH) + ";font-size:" + px(Math.round(BH * .54))); e.innerHTML = "<b>" + n + "</b>"; setXY(e, x, y); return e; };
    const B = { w: bar("pvi-bar-w", X0, Y0, BW, d.whole), p1: bar("pvi-bar-p1", X0, Y1, w1 - 5, d.p1), p2: bar("pvi-bar-p2", X0 + w1 + 5, Y1, BW - w1 - 5, d.p2) };
    const bars = Object.values(B);
    /* on: lit (the rest as they are) · dim: the bars not named yet greyish · off: hatched (taken away) */
    const on = (k, v)=> B[k].classList.toggle("on", v !== false);
    const clear = ()=> bars.forEach(e => e.classList.remove("on", "off", "dim"));
    const dimAll = ()=> bars.forEach(e =>{ e.classList.remove("on", "off"); e.classList.add("dim"); });
    const lightNamed = k =>{ B[k].classList.remove("dim", "off"); on(k); };
    const DEF = [{ top: d.p1, bot: d.p2, op: "+", ans: d.whole, tag: "जोड़", map: ["p1", "p2", "w"] },
                 { top: d.p2, bot: d.p1, op: "+", ans: d.whole, tag: "जोड़", map: ["p2", "p1", "w"] },
                 { top: d.whole, bot: d.p2, op: "−", ans: d.p1, tag: "घटाव", map: ["w", "p2", "p1"] },
                 { top: d.whole, bot: d.p1, op: "−", ans: d.p2, tag: "घटाव", map: ["w", "p1", "p2"] }];
    const SUMS = DEF.map((o, i)=>{ if(!SUB && i > 1) return null;
      const x = SUB ? A.cx + (i % 2 ? HG / 2 : -HG / 2 - HS.HW) : A.cx - HS.HW / 2, y = SUB ? ys[i >> 1] : ys[i];
      const V = HTOI.hsum(Wd, { x, y, F, top: o.top, bot: o.bot, op: o.op, ans: o.ans, tag: o.tag, tagCls: o.op === "+" ? "pvi-tag-add" : "pvi-tag-sub" });
      V.hide(); V.def = o; return V; }).filter(Boolean);
    if(!SUB) bars.forEach(e => e.classList.add("pv-hide"));
    else { SUMS.slice(0, 2).forEach(V => V.show()); }

    /* a sentence appears number by number as the line says it; the bars light as their numbers are named */
    const sumCue = (i, role)=>{ const V = SUMS[i], m = V.def.map, sub = V.def.op === "−";
      return cueIf(role, [[.01, ()=>{ clear(); dimAll(); }],
                          [at(role, "a", .05), ()=>{ V.show("a"); HTOI.rowOn(V.a); lightNamed(m[0]); }],
                          [at(role, "b", .35), ()=>{ HTOI.rowOn(V.a, false); V.show("b"); HTOI.rowOn(V.b);
                                                    if(sub){ B[m[1]].classList.remove("dim"); B[m[1]].classList.add("off"); } else lightNamed(m[1]); }],
                          [at(role, "q", .7), ()=>{ HTOI.rowOn(V.b, false); V.show("q"); HTOI.rowOn(V.q); lightNamed(m[2]); }],
                          [.995, ()=> HTOI.rowOn(V.q, false)]])
        .then(()=>{ V.show(); [V.a, V.b, V.q].forEach(e => HTOI.rowOn(e, false)); }); };
    const glowAll = ()=> SUMS.forEach((V, i)=> setTimeout(()=>{ if(C.alive()){ HTOI.glow(V.a, "ok"); HTOI.glow(V.b, "ok"); HTOI.glow(V.q, "ok"); } }, i * 160));

    K.run(C, async ()=>{
      await C.wait(200);
      if(!SUB){
        /* p4 step 1: the whole bar only; then its two parts, each as it is named; "तीन संख्याएँ एक परिवार" - all three together */
        await cueIf("intro1", [[at("intro1", "bar", .35), ()=>{ K.show(B.w); K.pop(B.w); }], [at("intro1", "n", .6), ()=> on("w")], [.995, clear]]);
        K.show(B.w); clear();
        await cueIf("intro2", [[at("intro2", "p1", .15), ()=>{ K.show(B.p1); K.pop(B.p1); clear(); on("p1"); }],
                               [at("intro2", "p2", .5), ()=>{ K.show(B.p2); K.pop(B.p2); clear(); on("p2"); }], [.995, clear]]);
        bars.forEach(e => K.show(e)); clear();
        await cueIf("family", [[at("family", "all", .3), ()=> bars.forEach(e =>{ e.classList.add("on"); K.pop(e); })], [.995, clear]]);
        clear(); C.guard();
        /* step 2: the whole glows, then both parts */
        await cueIf("whole", [[at("whole", "w", .15), ()=>{ clear(); on("w"); }], [at("whole", "parts", .55), ()=>{ on("w", false); on("p1"); on("p2"); }], [.995, clear]]);
        clear(); C.guard();
        for(const [i, role] of [[0, "add1"], [1, "add2"]]){ await sumCue(i, role); C.guard(); clear(); await C.wait(180); }
        await cueIf("rule", [[at("rule", "glow", .3), glowAll]]);
      } else {
        /* p5: the bars light one after another as the line goes */
        await cueIf("intro", [[.08, ()=>{ clear(); on("w"); }], [.38, ()=>{ on("w", false); on("p1"); }], [.66, ()=>{ on("p1", false); on("p2"); }], [.995, clear]]);
        clear(); C.guard();
        for(const [i, role] of [[2, "sub1"], [3, "sub2"]]){ await sumCue(i, role); C.guard(); clear(); await C.wait(180); }
        await cueIf("rule", [[at("rule", "glow", .3), glowAll]]);
      }
      GameBus.emit("hto_family_demo_done", { slide_id: slide.id, whole: d.whole, p1: d.p1, p2: d.p2, part: d.part });
      const last = SUMS[SUMS.length - 1];
      await HTOI.clearNext(C, Wd, A, { top: Y0, bot: last.y + HS.hdown + 8 });
      setNavActive(true);
    });
  }
};
