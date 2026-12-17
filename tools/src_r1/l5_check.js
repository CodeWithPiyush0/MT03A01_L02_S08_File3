
/* ================================ HTO_CHECK: numbers only - the shop's register (G3, G4, P1-P6) ================================
   kind pick (G3: which addition checks it?) · record (G4, P1-P3, P6: add, then सही / गलत) · fact (P4: क्योंकि … इसलिए) ·
   start (P5: the smudged start found by adding). Each sentence one line, the check under it; the numbers as big as the room
   lets them be (File2's room: the band closed into Swiftie's circle), File1's 3 x 4 keypad beside the check while it is typed */
PVModules.HTO_CHECK = {
  mount(host, slide){
    const d = slide.data, K = PVK, sc = HTO.scene(host), C = K.ctx(slide, sc), { px, add, setXY } = K, KINDS = HTO.KINDS, kind = d.kind;
    state.ownsAudio = true; state.locked = false; setNavActive(false); $("navBtn").style.display = "none"; setSwMood("point"); pvReplay(C);
    const sayIf = role => C.has(role) ? C.say(role) : Promise.resolve();
    const cueIf = (role, cues)=> C.has(role) ? C.cue(role, cues) : Promise.resolve().then(()=> cues.forEach(c =>{ try{ c[1](); }catch(e){ console.error(e); } }));
    const story = !!d.story, labels = d.labels || {}, tags = d.tags || {}, lab = !!(labels.L || labels.R), typed = d.answer === "type";

    /* ---- the layout: the register (its two lines) as big as fits, the row under it for the cards / the stamps, the keypad on
       its right while the total is typed; clear of Swiftie's circle ---- */
    const A = HTOS.AREA.main, PADW = HTOS.PAD.w, PADH = HTOS.PAD.h, PG = 34, LG = lab ? 22 : 30;
    const ledP = story ? 26 : 0, ledHead = story ? 46 : 0, ROWH = kind === "pick" ? 110 : 112;
    function lay(){
      for(let F = 68; F >= 34; F -= 2){
        const HS = HTOI.hsumOf(F, lab), lw = HS.HW + 2 * ledP, linesH = ledHead + 2 * (HS.hup + HS.hdown) + LG + ledP, h = linesH + 18 + ROWH;
        const regW = A.x1 - A.x0 - (typed ? PADW + PG : 0);
        if(lw > regW || h > A.y1 - A.y0) continue;
        let x = A.x0 + (regW - lw) / 2, top = Math.max(A.y0, A.cy - h / 2);
        if(x < A.ex.x && top < A.ex.y){ const xr = A.ex.x + 10; if(xr + lw <= A.x0 + regW) x = xr; else top = A.ex.y + 4; }
        if(top + h > A.y1) continue;
        return { F, HS, x, top, lw, h, linesH };
      }
      const HS = HTOI.hsumOf(34, lab); return { F: 34, HS, x: A.ex.x + 10, top: A.ex.y + 4, lw: HS.HW + 2 * ledP, h: 0, linesH: ledHead + 2 * (HS.hup + HS.hdown) + LG + ledP };
    }
    const LY = lay(), HF = LY.F, HS = LY.HS, hx = LY.x + ledP, hyA = LY.top + ledHead + HS.hup, hyB = hyA + HS.hdown + LG + HS.hup;
    const under = LY.top + LY.linesH + 18, cx = LY.x + LY.lw / 2;
    const Wd = HTO.group(sc);
    if(story){ const lg = add(Wd, "div", "pvi-ledger", "width:" + px(LY.lw) + ";height:" + px(LY.linesH)); setXY(lg, LY.x, LY.top);
      lg.innerHTML = '<span class="pvi-ledger-h">रजिस्टर</span>'; }

    const ANS = d.a - d.b, AP = kind === "fact" ? HTOI.addPlan(d.p1, d.p2) : HTOI.addPlan(kind === "start" ? d.given : (d.given != null ? d.given : ANS), d.b);
    let Lw, Rw = null;
    if(kind === "fact"){
      Lw = HTOI.hsum(Wd, { x: hx, y: hyA, F: HF, top: d.p1, bot: d.p2, op: "+", ans: d.a, labels: labels.L, tag: tags.L || "क्योंकि", tagCls: "pvi-tag-add" });
      Rw = HTOI.hsum(Wd, { x: hx, y: hyB, F: HF, op: "−", empty: true, ans: null, labels: labels.R, tag: tags.R || "इसलिए", tagCls: "pvi-tag-sub" });
    } else {
      Lw = HTOI.hsum(Wd, { x: hx, y: hyA, F: HF, top: d.a, topQ: kind === "start", bot: d.b, op: "−", ans: kind === "start" ? d.given : (d.given != null ? d.given : ANS),
                           labels: labels.L, tag: tags.L || "घटाव", tagCls: "pvi-tag-sub" });
      /* a typed total: three place-value boxes until right; a total chosen from cards: one "?" card */
      if(kind !== "pick") Rw = HTOI.hsum(Wd, { x: hx, y: hyB, F: HF, op: "+", empty: true, labels: labels.R, tag: tags.R || "जाँच", tagCls: "pvi-tag-chk", slots: typed ? ["q"] : [] });
    }
    [Lw].concat(Rw ? [Rw] : []).forEach(V => V.hide());
    HTOS.intro(Wd, A, LY.top - (Lw.tag ? 0 : 0));

    let wrongs = 0;
    const miss = async ()=>{ wrongs++; C.late = true;
      try{ XAPI.send("question_answered", { slide_id: slide.id, type: slide.type, phase: slide.phase }, { is_correct: false, attempt: wrongs, score: 0 }); }catch(e){}
      GameBus.emit("answer_wrong", { slide_id: slide.id, phase: slide.phase, attempts: wrongs });
      try{ sfxWrongSoft(); }catch(e){} setSwMood("tryagain"); await C.wait(450); setSwMood("hint"); };
    const showAll = V => V.show();
    /* the check's rows come from the subtraction: what is left (or the record's answer), what was taken / sent */
    async function backRows(){
      const c = (d.cues || {}).back || [.3, .66]; let p1 = null, p2 = null;
      await cueIf("back", [[.02, ()=> Rw.show("a")],
        [c[0], ()=>{ HTOI.rowOn(Lw.q); p1 = HTOI.copyRow(Wd, Lw, "q", Rw, "a", AP.top); }],
        [c[1], ()=>{ HTOI.rowOn(Lw.q, false); HTOI.rowOn(Lw.b); p2 = HTOI.copyRow(Wd, Lw, "b", Rw, "b", d.b).then(()=>{ Rw.show("b"); Rw.show("q"); }); }]]);
      await p1; await p2; C.guard();
      showAll(Rw); HTOI.rowOn(Lw.q, false); HTOI.rowOn(Lw.b, false);
      if(!Rw.box("a", "o").querySelector(".pvs-v")) Rw.setNum("a", AP.top);
      if(!Rw.box("b", "o").querySelector(".pvs-v")) Rw.setNum("b", d.b);
    }
    /* the help lines of the check's total */
    const order = ()=> C.cue("order", [[.08, ()=> Rw.light("o")], [.4, ()=>{ Rw.light("o", false); Rw.light("t"); }], [.7, ()=>{ Rw.light("t", false); Rw.light("h"); }]])
      .then(()=> KINDS.forEach(k => Rw.light(k, false)));
    const h2 = ()=>{ const c = (d.cues || {}).h2 || [.03, .36, .7];
      return C.cue("h2", [[c[0], ()=>{ Rw.light("o"); if(AP.step("o").cout) setTimeout(()=> Rw.carry("t"), 900); }],
                          [c[1], ()=>{ Rw.light("o", false); Rw.light("t"); if(AP.step("t").cout) setTimeout(()=> Rw.carry("h"), 900); }],
                          [c[2], ()=>{ Rw.light("t", false); Rw.light("h"); }], [.995, ()=> Rw.light("h", false)]])
        .then(()=>{ KINDS.forEach(k => Rw.light(k, false)); AP.steps.forEach(s =>{ if(s.cout) Rw.carry(HTOI.NEXT[s.k]); }); }); };
    const carries = ()=> AP.steps.forEach(s =>{ if(s.cout) Rw.carry(HTOI.NEXT[s.k]); });
    const ROW = { y: under, x: LY.x, w: LY.lw };
    async function total(){
      if(typed){
        const pad = HTOS.keypad(Wd);
        pad.place({ x: LY.x + LY.lw + PG, y: Math.max(A.y0, Math.min(A.y1 - PADH, hyB - PADH / 2 - 20)), w: PADW, h: PADH });
        const tries = await HTOI.typeIn(C, Rw, pad, { answer: AP.total, ask: "ask_type", order, h2, keys: "keys", onWrong: miss });
        carries(); Rw.q.classList.add("pvs-done");
        try{ sfxCorrect(); }catch(e){} setSwMood("happy");
        if(!tries) await sayIf("great");
        setTimeout(()=> pad.el.remove(), 400);
      } else {
        await HTOI.pick(C, { options: d.options, answer: AP.total, y: ROW.y, x: ROW.x, w: ROW.w, cls: "pvi-row3", key: "sum", say: "ask",
          onWrong: ()=>{ wrongs++; C.late = true; },
          ladder: async (n, Mq)=>{ if(n === 1){ await order(); Mq.reask = order; } else if(n === 2){ await h2(); Mq.reask = h2; }
                                   else { Mq.lock(); await C.say("reveal"); Mq.reask = "reveal"; } },
          onRight: async ()=>{ carries(); Rw.setNum("q", AP.total, 150); Rw.q.classList.add("pvs-done"); await C.wait(500); } });
      }
    }
    /* compare the check's total with the start: सही / गलत */
    async function stamp(){
      const ok = AP.total === d.a;
      const pairs = ()=> KINDS.forEach((k, i)=> setTimeout(()=>{ Lw.say("a", k); Rw.say("q", k); }, i * 380));
      const hint1 = ()=> C.cue("stamp_hint", [[.3, pairs]]);
      const cmp = ()=> C.cue("cmp", [[.15, ()=>{ HTOI.glow(Lw.a, ok ? "ok" : "no"); HTOI.glow(Rw.q, ok ? "ok" : "no");
        if(!ok) KINDS.forEach(k =>{ const A1 = HTOI.split(d.a)[k], Tt = HTOI.split(AP.total)[k]; if(A1 !== Tt){ Lw.box("a", k).classList.add("pvi-diff"); Rw.box("q", k).classList.add("pvi-diff"); } }); }]]);
      await HTOI.pick(C, { options: ["सही", "गलत"], answer: ok ? "सही" : "गलत", y: ROW.y, x: ROW.x, w: ROW.w, key: "stamp", fixed: true, cls: "pvi-stamps",
        say: "stamp_ask", render: HTOI.renderStamp,
        onWrong: ()=>{ wrongs++; C.late = true; },
        /* two buttons, two helps: 1) the digits are read pair by pair 2) they are compared, the right button glows and the hand
           points at it */
        ladder: async (n, Mq)=>{ if(n === 1){ await hint1(); Mq.reask = hint1; }
                                 else { Mq.lock(); await cmp(); await C.say("stamp_reveal"); Mq.reask = "stamp_reveal"; } } });
      return ok;
    }
    /* a wrong record put right: the right answer in place of the wrong one, the check again */
    function fixRecord(){
      const R = HTOI.split(ANS);
      KINDS.forEach((k, i)=> setTimeout(()=>{ if(!C.alive()) return; Lw.set("q", k, R[k], "pvi-fixed"); }, i * 140));
      setTimeout(()=>{ if(!C.alive()) return; const A2 = HTOI.addPlan(ANS, d.b); Rw.uncarry(); KINDS.forEach(k => Rw.set("a", k, HTOI.split(ANS)[k]));
        A2.steps.forEach(s =>{ if(s.cout) Rw.carry(HTOI.NEXT[s.k]); });
        KINDS.forEach(k =>{ Lw.box("a", k).classList.remove("pvi-diff"); Rw.box("q", k).classList.remove("pvi-diff"); Rw.set("q", k, HTOI.split(A2.total)[k]); });
        HTOI.glow(Lw.a, "ok"); HTOI.glow(Rw.q, "ok"); }, 900);
    }
    async function finish(extra){
      recordResult(slide, wrongs === 0);
      GameBus.emit("hto_check_solved", Object.assign({ slide_id: slide.id, phase: slide.phase, kind, first_try: wrongs === 0, latency_ms: Date.now() - state.slideStart }, extra || {}));
      setSwMood("happy");
      if(extra && extra.endCues) await cueIf("end", extra.endCues); else await sayIf("end");
      await C.wait(400);
      completeSlide(wrongs === 0);
    }

    K.run(C, async ()=>{
      await C.wait(200);
      if(kind === "fact"){
        /* क्योंकि p1 + p2 = whole, इसलिए whole − p2 = ? - the whole and the part sent move down from the addition */
        showAll(Lw);
        const c = (d.cues || {}).intro || [.05, .3, .55, .8];
        let mv = null;
        const down = ()=>{ Rw.show("a"); Rw.show("b");
          mv = Promise.all([HTOI.copyRow(Wd, Lw, "q", Rw, "a", d.a), HTOI.copyRow(Wd, Lw, "b", Rw, "b", d.p2)]).then(()=> showAll(Rw)); };
        await cueIf("intro", [[c[0], ()=> HTOI.rowOn(Lw.a)], [c[1], ()=>{ HTOI.rowOn(Lw.a, false); HTOI.rowOn(Lw.b); }], [c[2], ()=>{ HTOI.rowOn(Lw.b, false); HTOI.rowOn(Lw.q); }],
                              [c[3], ()=>{ HTOI.rowOn(Lw.q, false); down(); HTOI.rowOn(Rw.b); }], [.99, ()=> HTOI.rowOn(Rw.b, false)]]);
        if(!mv) down(); await mv; C.guard(); showAll(Rw);
        if(!Rw.box("a", "o").querySelector(".pvs-v")) Rw.setNum("a", d.a); if(!Rw.box("b", "o").querySelector(".pvs-v")) Rw.setNum("b", d.p2);
        [Lw.a, Lw.b, Lw.q, Rw.b].forEach(e => HTOI.rowOn(e, false));
        await HTOS.closeBand(C, Wd); C.guard();
        const hint1 = ()=> C.cue("hint1", [[.05, ()=> HTOI.rowOn(Lw.q)], [.35, ()=>{ HTOI.rowOn(Lw.a); HTOI.rowOn(Lw.b); }], [.99, ()=> [Lw.a, Lw.b, Lw.q].forEach(e => HTOI.rowOn(e, false))]]);
        const hint2 = ()=> C.cue("hint2", [[.1, ()=>{ HTOI.rowOn(Rw.a); HTOI.rowOn(Lw.q); }], [.4, ()=>{ HTOI.rowOn(Rw.b); HTOI.rowOn(Lw.b); }], [.75, ()=> HTOI.glow(Lw.a, "ok")],
                                                [.99, ()=> [Rw.a, Rw.b, Lw.q, Lw.b].forEach(e => HTOI.rowOn(e, false))]]);
        await HTOI.pick(C, { options: d.options, answer: d.p1, y: ROW.y, x: ROW.x, w: ROW.w, cls: "pvi-row3", key: "fact", say: "prompt",
          onWrong: ()=>{ wrongs++; C.late = true; },
          ladder: async (n, Mq)=>{ if(n === 1){ await hint1(); Mq.reask = hint1; } else if(n === 2){ await hint2(); Mq.reask = hint2; }
                                   else { Mq.lock(); await C.say("reveal"); Mq.reask = "reveal"; } },
          onRight: async ()=>{ Rw.setNum("q", d.p1, 150); Rw.q.classList.add("pvs-done"); HTOI.glow(Rw.q, "ok"); HTOI.glow(Lw.a, "ok"); await C.wait(500); } });
        C.late = wrongs > 0;
        if(C.has("correct")) await C.say("correct");
        return finish();
      }

      /* the subtraction (the record) */
      showAll(Lw);
      const ci = (d.cues || {}).intro;
      if(ci) await cueIf("intro", [[ci[0], ()=> HTOI.rowOn(Lw.a)], [ci[1], ()=>{ HTOI.rowOn(Lw.a, false); HTOI.rowOn(Lw.b); }], [ci[2], ()=>{ HTOI.rowOn(Lw.b, false); HTOI.rowOn(Lw.q); }],
                                   [.99, ()=> HTOI.rowOn(Lw.q, false)]]);
      else await sayIf("intro");
      [Lw.a, Lw.b, Lw.q].forEach(e => HTOI.rowOn(e, false));
      await HTOS.closeBand(C, Wd); C.guard();

      if(kind === "pick"){
        /* which addition checks it? three one-line additions */
        const opts = d.options, OK = opts[0];
        const render = (o, v)=>{ const [tp, bt] = v.split("+"); o.classList.add("pvi-minicard", "pvi-mh");
          o.innerHTML = '<span class="pvi-mini-h">' + tp + '<i>+</i>' + bt + '</span>'; };
        const hint1 = ()=> C.cue("hint1", [[.25, ()=> HTOI.rowOn(Lw.q)], [.6, ()=> HTOI.rowOn(Lw.b)], [.99, ()=>{ HTOI.rowOn(Lw.q, false); HTOI.rowOn(Lw.b, false); }]]);
        const hint2 = ()=> C.cue("hint2", [[.1, ()=>{ HTOI.rowOn(Lw.q); K.repulse(Lw.q); }], [.45, ()=>{ HTOI.rowOn(Lw.b); K.repulse(Lw.b); }], [.99, ()=>{ HTOI.rowOn(Lw.q, false); HTOI.rowOn(Lw.b, false); }]]);
        /* the cards stand where the check will be written (line 2) */
        const pW = Math.max(LY.lw, 3 * 290 + 2 * 22), pX = Math.max(A.x0, Math.min(A.x1 - pW, cx - pW / 2));
        await HTOI.pick(C, { options: opts, answer: OK, y: hyB - 48, x: pX, w: pW, cls: "pvi-pickrow", key: "pick", say: "ask", render,
          onWrong: ()=>{ wrongs++; C.late = true; },
          ladder: async (n, Mq)=>{ if(n === 1){ await hint1(); Mq.reask = hint1; } else if(n === 2){ await hint2(); Mq.reask = hint2; }
                                   else { Mq.lock(); await C.say("reveal"); Mq.reask = "reveal"; } } });
        await C.wait(750);
        const [tp, bt] = OK.split("+").map(Number), A2 = HTOI.addPlan(tp, bt);
        /* the chosen check is written under the subtraction: its numbers move down from it */
        Rw = HTOI.hsum(Wd, { x: hx, y: hyB, F: HF, op: "+", empty: true, tag: tags.R || "जाँच", tagCls: "pvi-tag-chk", slots: ["q"] });
        Rw.hide(); Rw.show("a"); Rw.show("b");
        HTOI.rowOn(Lw.q); HTOI.rowOn(Lw.b);
        await Promise.all([HTOI.copyRow(Wd, Lw, "q", Rw, "a", tp), HTOI.copyRow(Wd, Lw, "b", Rw, "b", bt)]);
        HTOI.rowOn(Lw.q, false); HTOI.rowOn(Lw.b, false); C.guard();
        showAll(Rw);
        const c = (d.cues || {}).sum || [.25, .45, .65];
        await cueIf("sum", [[c[0], ()=>{ Rw.set("q", "o", A2.T.o); if(A2.step("o").cout) Rw.carry("t"); }], [c[1], ()=>{ Rw.set("q", "t", A2.T.t); if(A2.step("t").cout) Rw.carry("h"); }],
                            [c[2], ()=>{ Rw.set("q", "h", A2.T.h); Rw.q.classList.add("pvs-done");
                                         /* the last place written: the three boxes join into one card at once */
                                         setTimeout(()=>{ if(!C.alive()) return; Rw.merge("q"); HTOI.glow(Rw.q, "ok"); HTOI.glow(Lw.a, "ok"); }, 450); }]]);
        Rw.setNum("q", A2.total); Rw.q.classList.add("pvs-done");
        if(!Rw.q.classList.contains("pvi-one")){ await C.wait(300); Rw.merge("q"); HTOI.glow(Rw.q, "ok"); await C.wait(400); }
        C.late = wrongs > 0;
        /* (deck p9 CR: "614 and 614 glow green; confetti") */
        try{ sfxCorrect(); confettiCannon(); }catch(e){}
        await sayIf("correct");
        return finish();
      }

      /* record / start: the check's rows, its total, then the stamp (record) or the start written back (start) */
      await backRows();
      await total(); C.guard();
      if(kind === "start"){
        HTOI.rowOn(Rw.q); await HTOI.copyRow(Wd, Rw, "q", Lw, "a", AP.total); HTOI.rowOn(Rw.q, false);
        Lw.a.classList.remove("pvi-topq"); HTOI.glow(Lw.a, "ok"); HTOI.glow(Rw.q, "ok");
        return finish({ start: AP.total });
      }
      const ok = await stamp(); C.guard();
      const endCues = [[.04, ()=> HTOI.stampMark(Wd, ok, ROW.x + ROW.w / 2 - 110, ROW.y + 6)]];
      /* (deck p11 / p13 / p16 End: "A “✓ सही” stamp; both numbers glow green; confetti.") */
      if(ok) endCues.push([.3, ()=>{ HTOI.glow(Lw.a, "ok"); HTOI.glow(Rw.q, "ok"); try{ confettiCannon(); }catch(e){} }]);
      else endCues.push([(d.cues || {}).fix || .55, fixRecord]);
      return finish({ record_ok: ok, endCues });
    });
  }
};
