/* ================================ HTO_FAMILY: three numbers, one family - ONE page (T2) ================================
   The bars stay on top all page long: the whole (boxes in the godown) over its two parts. Under them a window: the two additions,
   which slide out to the left as the two subtractions slide in from the right.
   (round 4, point 3: "when we show one big number stripe, so there we can show animation that big number's copy will come just
   below and will divided into two part, this will give feel that its broken into parts") the whole bar runs out from its left end;
   its COPY drops just below it and cracks into the two parts, each named as it is said. (point 3: "at last when we show both
   addition and subtraction in the page, it looks cluttered ... not able to focus what and where to look") the closing view is two
   clean columns, «जोड़» and «घटाव», each under its word, a line between them, big bare digits (point 1), no green - only what is
   said glows (point 6). In a subtraction the part taken away jumps off and drives away (a dashed outline stays), then comes back.
   data { whole, p1, p2, cues } */
PVModules.HTO_FAMILY = {
  mount(host, slide){
    const d = slide.data, K = PVK, sc = HTO.scene(host), C = K.ctx(slide, sc), { px, add, setXY } = K, CU = d.cues || {};
    sc.classList.add("g4-bare");
    state.ownsAudio = true; state.locked = false; setNavActive(false); pvReplay(C); setSwMood("teach");
    const cueIf = (role, cues)=> C.has(role) ? C.cue(role, cues) : Promise.resolve().then(()=> cues.forEach(c =>{ try{ c[1](); }catch(e){ console.error(e); } }));
    const at = (role, name, fb)=>{ const c = CU[role]; return c && c[name] != null ? c[name] : fb; };
    const A = HTOS.AREA.tutFull, Wd = HTO.group(sc), SWX = A.sw.x + 12;
    const ease = "cubic-bezier(.45,.05,.35,1)";

    /* ---- the bars ---- */
    const BW = Math.min(1010, A.w - 110), BH = 72, X0 = A.cx - BW / 2, Y0 = A.y0 + 14, Y1 = Y0 + BH + 14, w1 = Math.round(BW * d.p1 / d.whole);
    const bar = (cls, x, y, w, n)=>{ const e = add(Wd, "div", "pvi-bar g3-bar " + cls, "width:" + px(w) + ";height:" + px(BH) + ";font-size:" + px(Math.round(BH * .56)));
      e.innerHTML = "<b>" + n + "</b>"; setXY(e, x, y); e._n = n; e.dataset.n = n; e._home = { x, y }; return e; };
    const B = { w: bar("pvi-bar-w", X0, Y0, BW, d.whole), p1: bar("pvi-bar-p1", X0, Y1, w1 - 5, d.p1), p2: bar("pvi-bar-p2", X0 + w1 + 5, Y1, BW - w1 - 5, d.p2) };
    const bars = Object.values(B); bars.forEach(e => e.classList.add("pv-hide"));
    const guides = [X0, X0 + BW].map(x =>{ const g = add(Wd, "i", "g3-guide", "height:" + px(Y1 + BH - Y0 + 16)); setXY(g, x - 2, Y0 - 8); return g; });
    const clear = ()=> bars.forEach(e => e.classList.remove("on", "dim"));
    const dimAll = ()=> bars.forEach(e =>{ e.classList.remove("on"); e.classList.add("dim"); });
    const undim = k => B[k].classList.remove("dim");
    const ghosts = {};
    /* a part jumps off its place and drives away (to the side it is nearer), a dashed outline staying; back(): it comes back */
    function away(k){ const b = B[k], left = b._home.x + b.offsetWidth / 2 < A.cx;
      const g = add(Wd, "div", "g3-ghost", "width:" + px(b.offsetWidth) + ";height:" + px(BH)); setXY(g, b._home.x, b._home.y); ghosts[k] = g; K.pop(g);
      try{ playSfxFile("sfx_whoosh", .35); }catch(e){}
      if(K.reduce()){ b.style.opacity = "0"; return; }
      b.animate([{ translate: "0 0", rotate: "0deg" }, { translate: "0 -30px", rotate: (left ? -4 : 4) + "deg", offset: .25 },
                 { translate: px(left ? -(b._home.x + b.offsetWidth + 60) : 1333 - b._home.x + 60) + " -30px", rotate: "0deg" }], { duration: 900, easing: "cubic-bezier(.5,0,.75,.6)", fill: "forwards" }); }
    function back(k){ const b = B[k], g = ghosts[k]; delete ghosts[k]; b.style.opacity = "";
      b.getAnimations().forEach(a => a.cancel());
      if(!K.reduce()){ const left = b._home.x + b.offsetWidth / 2 < A.cx;
        b.animate([{ translate: px(left ? -(b._home.x + b.offsetWidth + 60) : 1333 - b._home.x + 60) + " 0" }, { translate: "0 0" }], { duration: 700, easing: "cubic-bezier(.25,.7,.35,1)" }); }
      setTimeout(()=>{ if(g) g.remove(); K.knock(); }, 680); }
    /* the parts change places (an arc each) - and back */
    let swapped = false;
    function swap(){ swapped = !swapped; const a = B.p1, b = B.p2;
      const pa = swapped ? { x: X0 + b.offsetWidth + 10, y: Y1 } : a._home, pb = swapped ? { x: X0, y: Y1 } : b._home;
      [[a, pa, -1], [b, pb, 1]].forEach(([e, p, s])=>{ const dx = p.x - e._x;
        if(!K.reduce()) e.animate([{ translate: "0 0" }, { translate: px(dx / 2) + " " + px(s * 46), offset: .5 }, { translate: px(dx) + " 0" }], { duration: 760, easing: ease });
        setTimeout(()=> setXY(e, p.x, p.y), K.reduce() ? 0 : 750); });
      try{ PVSFX.move(); }catch(e){} setTimeout(()=> K.knock(), 760); }

    /* ---- (point 3) the whole's copy drops just below it, and cracks into the two parts ---- */
    let CP = null;
    function dropCopy(){
      CP = add(Wd, "div", "pvi-bar g3-bar pvi-bar-w g4-copy", "width:" + px(BW) + ";height:" + px(BH) + ";font-size:" + px(Math.round(BH * .56)));
      CP.innerHTML = "<b>" + d.whole + "</b>"; setXY(CP, X0, Y0); CP.style.zIndex = 4;
      try{ playSfxFile("sfx_whoosh", .3); }catch(e){}
      return K.glide(CP, { x: X0, y: Y1 }, 650, false).then(()=> K.knock());
    }
    function crack(){
      if(!CP) return;
      const cx = X0 + w1, z = add(Wd, "i", "g4-crack", "height:" + px(BH + 16)); setXY(z, cx - 9, Y1 - 8); z.style.zIndex = 6;
      try{ _tone([880, 660], "triangle", .1, .05); }catch(e){}
      setTimeout(()=>{ if(!C.alive()) return;
        /* the copy is gone: its two halves stand where it was, then step apart a little */
        CP.remove(); CP = null; z.remove();
        [["p1", -1], ["p2", 1]].forEach(([k, s])=>{ const b = B[k]; b.classList.remove("pv-hide"); b.querySelector("b").style.opacity = "0";
          if(!K.reduce()) b.animate([{ translate: px(-s * 5) + " 0", scale: "1" }, { translate: px(s * 10) + " -6px", scale: "1.02", offset: .45 }, { translate: "0 0", scale: "1" }], { duration: 520, easing: "ease-out" }); });
        try{ PVSFX.magic(); K.sparkles(C, cx, Y1 + BH / 2, 10); }catch(e){} K.knock(); }, 380);
    }
    const nameNum = k =>{ const b = B[k].querySelector("b"); if(b){ b.style.opacity = ""; K.pop(b); } };

    /* ---- the window under the bars and its two panels: additions | subtractions ---- */
    const VY0 = Y1 + BH + 26, VX0 = A.x0 + 6, VX1 = A.x1 - 6, VW = VX1 - VX0, VH = A.y1 - VY0;
    const view = add(Wd, "div", "g3-view", "width:" + px(VW) + ";height:" + px(VH)); setXY(view, VX0, VY0);
    const pane = i =>{ const p = add(view, "div", "g3-layer g3-pane", "width:" + px(VW) + ";height:" + px(VH)); setXY(p, i * VW, 0); return p; };
    const PA = pane(0), PS = pane(1);
    let F = 66; const LG = 30; let HS = HTOI.hsumOf(F, false, true);
    /* clear of Swiftie's corner: the lines' left edge at SWX when the lower line reaches his head */
    while(F > 40 && HS.HW > VX1 - Math.max(SWX, A.cx - HS.HW / 2)){ F -= 2; HS = HTOI.hsumOf(F, false, true); }
    const blockH = 2 * (HS.hup + HS.hdown) + LG, ly0 = Math.max(10, (Math.min(VH, A.sw.y - VY0 + 120) - blockH) / 2), lys = [ly0 + HS.hup, ly0 + HS.hup + HS.hdown + LG + HS.hup];
    const lx = Math.max(SWX, A.cx - HS.HW / 2) - VX0;
    const DEF = [{ top: d.p1, bot: d.p2, op: "+", ans: d.whole, tag: "जोड़", map: ["p1", "p2", "w"] },
                 { top: d.p2, bot: d.p1, op: "+", ans: d.whole, tag: "जोड़", map: ["p2", "p1", "w"] },
                 { top: d.whole, bot: d.p2, op: "−", ans: d.p1, tag: "घटाव", map: ["w", "p2", "p1"] },
                 { top: d.whole, bot: d.p1, op: "−", ans: d.p2, tag: "घटाव", map: ["w", "p1", "p2"] }];
    const SUMS = DEF.map((o, i)=>{ const V = HTOI.hsum(i < 2 ? PA : PS, { x: lx, y: lys[i % 2], F, top: o.top, bot: o.bot, op: o.op, ans: o.ans, tag: o.tag,
      tagCls: o.op === "+" ? "pvi-tag-add" : "pvi-tag-sub", tagLeft: true });
      V.hide(); V.def = o; V.pane = i < 2 ? PA : PS; return V; });

    /* a number flies from its bar into its place in a sentence */
    async function flyNum(k, V, row){
      const b = B[k], n = b._n;
      const r = b.getBoundingClientRect(), s = sc.getBoundingClientRect(), kk = s.width / 1333 || 1;
      const from = { x: (r.left - s.left) / kk + r.width / kk / 2, y: (r.top - s.top) / kk + r.height / kk / 2 };
      const f = add(Wd, "div", "pvi-fly pvi-fly1", "font-size:" + px(V.F) + ";width:" + px(V.W) + ";height:" + px(V.bh));
      f.innerHTML = String(n).split("").map(c => "<span>" + c + "</span>").join(""); f.style.zIndex = 60;
      const to = { x: VX0 + V.X[row], y: VY0 + V.y - V.bh / 2 };
      setXY(f, from.x - V.W / 2, from.y - V.bh / 2);
      try{ playSfxFile("tt_tray_fly", .35); }catch(e){}
      if(!K.reduce()){ const dx = to.x - f._x, dy = to.y - f._y;
        await f.animate([{ translate: "0 0", scale: ".7" }, { translate: px(dx * .5) + " " + px(Math.min(0, dy) - 60), scale: "1.1", offset: .5 }, { translate: px(dx) + " " + px(dy), scale: "1" }],
                        { duration: 700, easing: ease, fill: "forwards" }).finished.catch(()=>{}); }
      f.remove(); V.show(row === "a" ? "a" : row === "b" ? "b" : "q"); K.pop(V[row]);
    }
    /* a sentence built number by number as the line says it, each number flying from its bar (the bars not in it go dim) */
    const sumCue = (i, role, extra)=>{ const V = SUMS[i], m = V.def.map, sub = V.def.op === "−"; const fl = [];
      return cueIf(role, [[.01, ()=>{ clear(); dimAll(); }],
                          [at(role, "a", .05), ()=>{ undim(m[0]); fl.push(flyNum(m[0], V, "a")); }],
                          [at(role, "b", .35), ()=>{ undim(m[1]);
                                                    if(sub){ away(m[1]); fl.push(K.wait(260).then(()=>{ V.show("b"); K.pop(V.b); })); }
                                                    else fl.push(flyNum(m[1], V, "b")); }],
                          [at(role, "q", .7), ()=>{ undim(m[2]); fl.push(flyNum(m[2], V, "q")); }]].concat(extra || []))
        .then(()=> Promise.all(fl)).then(()=> V.show()); };

    K.run(C, async ()=>{
      await C.wait(200);
      /* the whole bar runs out from its left end; its number */
      const grow = ()=>{ K.show(B.w); if(!K.reduce()) B.w.animate([{ clipPath: "inset(0 100% 0 0 round 14px)" }, { clipPath: "inset(0 0 0 0 round 14px)" }], { duration: 900, easing: ease });
        try{ playSfxFile("sfx_whoosh", .3); }catch(e){} };
      await cueIf("intro1", [[at("intro1", "bar", .12), grow], [at("intro1", "n", .55), ()=> K.pop(B.w.querySelector("b"))]]);
      if(B.w.classList.contains("pv-hide")) K.show(B.w); C.guard();
      /* its copy drops just below and cracks into the two parts; each part's number as it is said */
      let dropped = null;
      await cueIf("intro2", [[.02, ()=>{ dropped = dropCopy(); }],
                             [Math.max(.06, at("intro2", "p1", .3) - .08), ()=>{ (dropped || Promise.resolve()).then(()=>{ if(C.alive()) crack(); }); }],
                             [at("intro2", "p1", .3) + .02, ()=> setTimeout(()=>{ if(C.alive()) nameNum("p1"); }, 420)],
                             [at("intro2", "p2", .66), ()=> nameNum("p2")]]);
      if(dropped) await dropped; if(CP) crack(); await C.wait(450); C.guard();
      bars.forEach(e =>{ K.show(e); const b = e.querySelector("b"); if(b) b.style.opacity = ""; }); clear();
      /* the measuring lines: the two parts end where the whole ends */
      await cueIf("family", [[at("family", "parts", .1), ()=> guides.forEach(g => g.classList.add("on"))],
                             [at("family", "all", .55), ()=> bars.forEach((e, i)=> setTimeout(()=> K.pop(e), i * 160))], [.995, ()=> guides.forEach(g => g.classList.remove("on"))]]);
      guides.forEach(g => g.classList.remove("on")); C.guard();
      /* the two additions (the parts change places for the second) */
      await sumCue(0, "add1"); C.guard(); clear(); await C.wait(200);
      await sumCue(1, "add2", [[.02, swap]]); C.guard(); clear(); await C.wait(200);
      /* the additions slide out to the left, the subtractions come in from the right */
      await cueIf("slide", [[.05, ()=>{ if(swapped) swap(); try{ PVSFX.move(); }catch(e){}
        [PA, PS].forEach(p =>{ if(!K.reduce()) p.animate([{ translate: "0 0" }, { translate: px(-VW) + " 0" }], { duration: 900, easing: ease, fill: "forwards" }); }); }]]);
      await C.wait(950); C.guard();
      [PA, PS].forEach(p =>{ p.getAnimations().forEach(a => a.cancel()); }); setXY(PA, -VW, 0); setXY(PS, 0, 0);
      await sumCue(2, "sub1"); C.guard(); back("p2"); await C.wait(760); clear();
      await sumCue(3, "sub2"); C.guard(); back("p1"); await C.wait(760); clear();
      /* (point 3) the closing view: two columns - «जोड़» | «घटाव» - each under its word, a line between them; the lines' own
         names go (the column says it); as big as the window lets them be */
      /* the columns start right of Swiftie's corner (the lower line reaches his head) */
      const inner = HS.HW - HS.lead, GAPC = 110, L0 = Math.max(20, SWX - VX0 + 6), R0 = 20;
      const k = Math.min(.94, (VW - L0 - R0 - GAPC) / (2 * inner)), colW = inner * k, x1 = L0 + (VW - R0 - L0 - 2 * colW - GAPC) / 2, xR = x1 + colW + GAPC;
      const HEADH = 54, top = Math.max(6, (Math.min(VH, A.sw.y - VY0 + 60) - HEADH - blockH * k) / 2);
      const head = (t, x, cls)=>{ const e = add(view, "b", "g4-colhead " + cls, "width:" + px(colW)); e.textContent = t; setXY(e, x, top); e.classList.add("pv-hide"); return e; };
      const HA = head("जोड़", x1, "g4-ch-add"), HSU = head("घटाव", xR, "g4-ch-sub");
      const div = add(view, "i", "g4-coldiv", "height:" + px(HEADH + blockH * k)); setXY(div, x1 + colW + GAPC / 2 - 2, top); div.classList.add("pv-hide");
      const dropTags = ()=> SUMS.forEach(V =>{ if(!V.tag) return; if(!K.reduce()) V.tag.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: "forwards" }); setTimeout(()=> V.tag.classList.add("pv-hide"), 300); });
      const place = (p, x)=>{ const y = top + HEADH - ly0 * k + 8;
        p.style.transformOrigin = "0 0"; const from = { x: p._x, y: p._y };
        setXY(p, x - (lx + HS.lead) * k, y); p.style.scale = String(k);
        if(!K.reduce()) p.animate([{ translate: px(from.x - p._x) + " " + px(from.y - p._y), scale: "1" }, { translate: "0 0", scale: String(k) }], { duration: 800, easing: ease }); };
      const beatHead = e =>{ e.classList.remove("g4-ch-on"); void e.offsetWidth; e.classList.add("g4-ch-on"); };
      await cueIf("rule", [[.02, ()=>{ try{ PVSFX.move(); }catch(e){} dropTags(); place(PA, x1); place(PS, xR); setTimeout(()=>{ if(C.alive()) [HA, HSU, div].forEach(e => K.show(e)); }, 520); }],
                           [at("rule", "glow", .4), ()=>{ K.show(HA); beatHead(HA); }], [at("rule", "sub", .7), ()=>{ K.show(HSU); beatHead(HSU); }]]);
      [HA, HSU, div].forEach(e => K.show(e)); clear();
      GameBus.emit("hto_family_demo_done", { slide_id: slide.id, whole: d.whole, p1: d.p1, p2: d.p2 });
      const bottom = VY0 + top + HEADH + blockH * k + 10;
      await HTOI.clearNext(C, Wd, A, { top: Y0, bot: bottom });
      setNavActive(true);
    });
  }
};
