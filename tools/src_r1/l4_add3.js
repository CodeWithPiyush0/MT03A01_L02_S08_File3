
/* ================================ HTO_ADD3: add on three tables, predict, check by taking away (G2) ================================
   deck p8 + the one-page mock-up (MT03A01_L02_S08_GP_325_plus_218_check): three tables one under another - 325, + 218, = (a new
   empty one) - the child taps each column of the two tables and their blocks come down into the third (the ones moved leave
   grey copies); ten ones join into a ten; 543. Predict what is left if the 218 is taken away again (the top two tables greyed),
   then the check: 543 − 218 on the third table, a ten opened, the blocks taken one by one - 325 again.
   Layout (decision D8): the two sentences side by side in the strip right of Swiftie's circle, the three tables under them as
   big as the room lets them be (File1's block sizes, s ≈ 1); the predict cards in the second sentence's place.
   data { a, b, options, cues } */
PVModules.HTO_ADD3 = {
  mount(host, slide){
    const d = slide.data, K = PVK, sc = HTO.scene(host), C = K.ctx(slide, sc), { px, add, setXY } = K, KINDS = HTO.KINDS, CU = d.cues || {};
    const sum = d.a + d.b, AP = HTOI.addPlan(d.a, d.b), P3 = HTOS.plan(sum, d.b);
    state.ownsAudio = true; state.locked = false; setNavActive(false); pvReplay(C); $("navBtn").style.display = "none"; setSwMood("point");
    const cueIf = (role, cues)=> C.has(role) ? C.cue(role, cues) : Promise.resolve().then(()=> cues.forEach(c =>{ try{ c[1](); }catch(e){ console.error(e); } }));
    const sayIf = role => C.has(role) ? C.say(role) : Promise.resolve();
    const at = (role, name, fb)=>{ const c = CU[role]; return c && c[name] != null ? c[name] : fb; };

    /* ---- the layout ---- */
    const A = HTOS.AREA.main, SX = A.ex.x + 16, GAPL = 30;
    let F = 48; while(F > 30 && 2 * HTOI.hsumOf(F, false).HW + GAPL > A.x1 - SX) F--;
    const HS = HTOI.hsumOf(F, false), yL = A.y0 + HS.hup, xL1 = SX, xL2 = A.x1 - HS.HW;
    const top0 = yL + HS.hdown + 16, VG = 12, LABW = 128;
    const cap = { h: Math.max(P3.A.h, HTOI.split(d.a).h + HTOI.split(d.b).h), t: Math.max(1, P3.A.t, P3.step("t").top, AP.step("t").x + AP.step("t").y + AP.step("o").cout),
                  o: Math.max(1, P3.step("o").top, AP.step("o").x + AP.step("o").y) };
    const tExtra = 0, geo = (r, s)=> HTO.geom({ cap, hRow: r, tRows: 1, cgK: .5, tExtra }, s);
    const hc = Math.max(1, cap.h), rows = [...new Set([hc, Math.ceil(hc / 2), Math.min(3, hc)])];
    let best = null;
    rows.forEach(r =>{ let lo = .3, hi = 1.6;
      const ok = s =>{ const g = geo(r, s); return 3 * g.H + 2 * VG <= A.y1 - top0 && g.W + LABW + 16 <= A.x1 - A.x0; };
      if(!ok(lo)) return; for(let i = 0; i < 24; i++){ const m = (lo + hi) / 2; if(ok(m)) lo = m; else hi = m; }
      if(!best || lo > best.s) best = { s: lo, r }; });
    if(!best) best = { s: .5, r: rows[0] };
    const g = geo(best.r, best.s), L = { g, s: best.s, hRow: best.r, tRows: 1, cap, tExtra };
    const rx0 = A.x0 + LABW + 16, tx = Math.max(rx0, rx0 + (A.x1 - rx0 - g.W) / 2), tys = [0, 1, 2].map(i => top0 + i * (g.H + VG));

    const Wd = HTO.group(sc);
    const mkT = (i, n)=>{ const TG = HTO.group(Wd); TG.style.transformOrigin = "0 0"; setXY(TG, tx, tys[i]);
      const T = HTOS.table(TG, HTOS.plan(Math.max(n, 0), 0), L, sc); T.tx = tx; T.ty = tys[i]; T.el.classList.add("pv-hide"); return T; };
    const T1 = mkT(0, d.a), T2 = mkT(1, d.b), T3 = mkT(2, sum);
    const lab = (i, t)=>{ const e = add(Wd, "div", "pvi-tlab pv-hide", "width:" + px(LABW) + ";height:" + px(Math.min(86, g.H)) + ";font-size:" + px(Math.min(46, Math.max(30, F))));
      e.textContent = t; setXY(e, tx - 16 - LABW, tys[i] + g.H / 2 - Math.min(86, g.H) / 2); return e; };
    const LB = [lab(0, String(d.a)), lab(1, "+ " + d.b), lab(2, "=")];
    const W1 = HTOI.hsum(Wd, { x: xL1, y: yL, F, top: d.a, bot: d.b, op: "+", tag: "जोड़", tagCls: "pvi-tag-add", slots: ["q"] });
    const V = HTOI.hsum(Wd, { x: xL2, y: yL, F, op: "−", empty: true, tag: "जाँच", tagCls: "pvi-tag-chk", slots: ["q"] });
    W1.hide(); V.hide();
    HTOS.intro(Wd, A, A.y0);

    let wrongs = 0;
    const showT = (T, i)=>{ K.showTable({ el: T.el }); K.show(LB[i]); };
    const slideIn = T =>{ K.showTable({ el: T.el }); if(!K.reduce()) T.TG.animate([{ translate: "160px 0", opacity: 0 }, { translate: "0 0", opacity: 1 }], { duration: 520, easing: "cubic-bezier(.25,.7,.35,1)" }); try{ PVSFX.move(); }catch(e){} };

    /* the blocks of column k of a top table come down into the third (each as it is), the ones left behind grey */
    async function moveDown(T, k){
      const Lv = T.live(k), dx = T.tx - T3.tx, dy = T.ty - T3.ty;
      Lv.forEach((b, j)=>{ const nb = HTO.blk(T3.TG, k, b._x + dx, b._y + dy, T3.S); nb.style.zIndex = 30; T3.M.list[k].push(nb);
        b._gone = true; b.classList.remove("pvh-lc", "pulse"); b.classList.add("pv-taken"); });
      T.calm(k); try{ playSfxFile("tt_tray_fly", .4); }catch(e){}
      T3.relayout(k, 640); await K.wait(700);
      T3.M.list[k].forEach(b => b.style.zIndex = ""); K.knock(); T3.beat(k, 40);
    }
    /* the child taps column k of each top table (either first); the hand on the first still to be tapped. Idle: 7 s - those
       columns pulse + the hand, 12 s - the line again */
    function tapBoth(k, role){
      return new Promise(res =>{
        const todo = [T1, T2].filter(T => T.live(k).length);
        if(!todo.length){ res(); return; }
        let fin = false, busy = false; const Z = [];
        HTO.waiting(C, ()=> !fin, ()=> busy);
        const first = ()=>{ const T = todo[0]; return T ? T.live(k).slice(-1)[0] : null; };
        const lightAll = on => todo.forEach(T => T.light(k, on));
        const I = HTOI.idle(C, { ok: ()=> !fin && !busy, cue: ()=> lightAll(true), hand: first, ask: ()=> sayIf(role) });
        todo.forEach(T => Z.push(HTOI.zone(T, k, ()=> T.live(k), ()=>{
          if(!C.alive() || fin || busy || !HTO.quiet() || !todo.includes(T)) return;
          busy = true; stopNudge(); I.stop();
          todo.splice(todo.indexOf(T), 1);
          GameBus.emit("hto_add3_moved", { slide_id: slide.id, kind: k, from: T === T1 ? 1 : 2 });
          moveDown(T, k).then(()=>{ busy = false; if(!todo.length){ fin = true; I.off(); Z.forEach(z => z.off()); res(); return; }
            lightAll(true); const b = first(); if(b) placeNudge(b); I.arm(); }); })));
        lightAll(true); const b = first(); if(b) placeNudge(b); I.arm();
      });
    }
    /* ten ones ringed: a tap joins them into one ten */
    function makeTen(k, role){
      return new Promise(res =>{
        let fin = false;
        T3.ringOn[k] = true; T3.relayout(k, 320); setTimeout(()=>{ if(C.alive()) T3.ring(k, true); }, 340);
        HTO.waiting(C, ()=> !fin, ()=> false);
        const ten = ()=> T3.live(k).slice(0, 10);
        const pulse = on => ten().forEach(b => b.classList.toggle("pulse", !!on));
        const I = HTOI.idle(C, { ok: ()=> !fin, cue: ()=> pulse(true), uncue: ()=> pulse(false), hand: ()=> ten()[0] || null, ask: ()=> sayIf(role) });
        const Z = HTOI.zone(T3, k, ()=> T3.live(k), ()=>{
          if(!C.alive() || fin || !HTO.quiet()) return;
          fin = true; stopNudge(); I.off(); Z.off(); pulse(false);
          HTOI.joinTen(T3, sc, k).then(res); });
        setTimeout(()=>{ if(C.alive() && !fin) placeNudge(ten()[0]); }, 400); I.arm();
      });
    }
    /* a ten opened (the child taps a rod): the take-away's exchange */
    function openTen(from, role){
      return new Promise(res =>{
        let fin = false;
        HTO.waiting(C, ()=> !fin, ()=> false);
        T3.light(from, true);
        const I = HTOI.idle(C, { ok: ()=> !fin, cue: ()=> T3.light(from, true), hand: ()=> T3.live(from).slice(-1)[0] || null, ask: ()=> sayIf(role) });
        const Z = HTOI.zone(T3, from, ()=> T3.live(from), b =>{
          if(!C.alive() || fin || !HTO.quiet()) return;
          fin = true; stopNudge(); I.off(); Z.off(); T3.calm(from);
          GameBus.emit("pv_ten_opened", { slide_id: slide.id, from });
          T3.open(from, b).then(res); });
        setTimeout(()=>{ if(C.alive() && !fin){ const b = T3.live(from).slice(-1)[0]; if(b) placeNudge(b); } }, 300); I.arm();
      });
    }

    K.run(C, async ()=>{
      await C.wait(200);
      /* ① table 1 (325), then + and table 2 (218), as the line names them; then the new empty table slides in */
      let f1 = null, f2 = null;
      await cueIf("intro", [[at("intro", "a", .12), ()=>{ showT(T1, 0); f1 = T1.M.fill(d.a, 45); W1.show("a"); HTOI.rowOn(W1.a); }],
                            [at("intro", "b", .55), ()=>{ HTOI.rowOn(W1.a, false); showT(T2, 1); f2 = T2.M.fill(d.b, 45); W1.show("b"); HTOI.rowOn(W1.b); }],
                            [.995, ()=> HTOI.rowOn(W1.b, false)]]);
      if(!f1){ showT(T1, 0); f1 = T1.M.fill(d.a, 45); } if(!f2){ showT(T2, 1); f2 = T2.M.fill(d.b, 45); }
      await f1; await f2; C.guard(); W1.show("a"); W1.show("b"); HTOI.rowOn(W1.a, false); HTOI.rowOn(W1.b, false);
      slideIn(T3); K.show(LB[2]); W1.show("q"); await C.wait(600);
      await HTOS.closeBand(C, Wd); C.guard();

      /* ② column by column from इकाई */
      for(const s of AP.steps){ const k = s.k;
        W1.light(k);
        await cueIf("add_" + k, [[.05, ()=>{ [T1, T2].forEach(T =>{ if(T.live(k).length) T.light(k, true); }); }]]);
        C.guard();
        await tapBoth(k, "add_" + k); C.guard();
        if(s.cout){
          await cueIf("make_" + k, [[.02, ()=> T3.beat(k, 40)]]); C.guard();
          await makeTen(k, "make_" + k); C.guard();
          W1.set("q", k, s.digit); W1.carry(HTOI.NEXT[k]);
        } else {
          await cueIf("sum_" + k, [[at("sum_" + k, "n", .4), ()=>{ W1.set("q", k, s.digit); T3.beat(k, 60); }]]);
          W1.set("q", k, s.digit);
        }
        if(s.cin) W1.uncarry(k);   /* (as T2, deck p6: the carry goes once its column is added) */
        W1.light(k, false); T3.calm(k); await C.wait(200);
      }
      W1.uncarry(); W1.merge("q"); await C.wait(500); C.guard();

      /* ③ predict first: the top two tables greyed; the cards in the check's place */
      [T1, T2].forEach((T, i)=>{ T.TG.classList.add("pvi-dimt"); LB[i].classList.add("pvi-dimt"); });
      const hint1 = ()=> C.cue("hint1", [[.1, ()=>{ HTOI.greyPulse(T2, true); LB[1].classList.add("pvi-lab-on"); }], [.995, ()=>{ HTOI.greyPulse(T2, false); LB[1].classList.remove("pvi-lab-on"); }]]);
      const hint2 = ()=> C.cue("hint2", [[.3, ()=>{ HTOI.rowOn(W1.a); LB[0].classList.add("pvi-lab-on"); K.repulse(W1.a); }], [.995, ()=>{ HTOI.rowOn(W1.a, false); LB[0].classList.remove("pvi-lab-on"); }]]);
      const reveal = ()=> C.cue("reveal", [[.3, ()=>{ HTOI.rowOn(W1.a); }], [.995, ()=> HTOI.rowOn(W1.a, false)]]);
      const CW = Math.floor((HS.HW - 2 * 16) / 3), CH = Math.min(92, Math.round(HS.bh * 1.5));
      await HTOI.pick(C, { options: d.options, answer: d.a, x: xL2, w: HS.HW, y: yL - CH / 2, cls: "pvs-mqrow pvi-mqs", key: "predict", say: "ask",
        css: "--cw:" + px(CW) + ";--ch:" + px(CH) + ";--cf:" + px(Math.round(CH * .56)),
        onWrong: ()=>{ wrongs++; C.late = true; },
        ladder: async (n, Mq)=>{ if(n === 1){ await hint1(); Mq.reask = hint1; } else if(n === 2){ await hint2(); Mq.reask = hint2; }
                                 else { Mq.lock(); await reveal(); Mq.reask = reveal; } } });
      HTOI.greyPulse(T2, false); HTOI.rowOn(W1.a, false); LB.forEach(e => e.classList.remove("pvi-lab-on"));
      await C.wait(450); C.guard();

      /* ④ the check: 543 − 218 on the third table */
      let p1 = null, p2 = null;
      await cueIf("take", [[.02, ()=> V.show("a")],
        [at("take", "a", .3), ()=>{ HTOI.rowOn(W1.q); p1 = HTOI.copyRow(Wd, W1, "q", V, "a", sum); }],
        [at("take", "b", .62), ()=>{ HTOI.rowOn(W1.q, false); HTOI.rowOn(W1.b); p2 = HTOI.copyRow(Wd, W1, "b", V, "b", d.b).then(()=>{ V.show("b"); V.show("q"); }); }]]);
      await p1; await p2; C.guard(); V.show(); HTOI.rowOn(W1.q, false); HTOI.rowOn(W1.b, false);
      if(!V.box("a", "o").querySelector(".pvs-v")) V.setNum("a", sum);
      if(!V.box("b", "o").querySelector(".pvs-v")) V.setNum("b", d.b);
      for(const st of P3.steps){ const k = st.k;
        V.light(k);
        if(st.lend){
          await cueIf("open_" + k, [[.04, ()=> T3.amber(k)], [at("open_" + k, "open", .55), ()=> T3.light(st.from, true)]]); C.guard();
          await openTen(st.from, "open_" + k); C.guard(); await C.wait(250);
        }
        if(st.bot){
          await cueIf("rm_" + k, [[.04, ()=>{ T3.light(k, true); const b = T3.live(k).slice(-1)[0]; if(b) placeNudge(b); }]]); C.guard();
          await HTOI.tapBlocks(C, T3, sc, k, st.bot, { mode: "take", role: "rm_" + k,
            each: (b, n)=> GameBus.emit("pv_block_removed", { slide_id: slide.id, kind: k, count: n }) });
          C.guard();
        }
        V.set("q", k, st.ans); V.light(k, false); await T3.left(k); C.guard();
      }
      V.merge("q"); await C.wait(450);
      await cueIf("match", [[at("match", "n", .05), ()=>{ HTOI.glow(V.q, "ok"); HTOI.glow(W1.a, "ok"); KINDS.forEach(k => T3.beat(k, 50)); }]]);
      HTOI.glow(V.q, "ok"); HTOI.glow(W1.a, "ok");
      recordResult(slide, wrongs === 0);
      GameBus.emit("hto_add3_checked", { slide_id: slide.id, phase: slide.phase, first_try: wrongs === 0, latency_ms: Date.now() - state.slideStart });
      C.late = wrongs > 0; setSwMood("happy");
      try{ sfxCorrect(); confettiCannon(); }catch(e){}
      await C.say("correct");
      await C.wait(400);
      completeSlide(wrongs === 0);
    });
  }
};
