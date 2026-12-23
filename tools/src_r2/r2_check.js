/* ================================ HTO_CHECK: the card (G3, G4) and the balance scale (P1-P6) ================================
   kind pick (G3: which addition checks it?) · record (G4, P1-P3, P6: add, then judge «बराबर» / «बराबर नहीं») · fact (P4:
   क्योंकि … इसलिए) · start (P5: the smudged start found by adding). THE CARD holds the two sentences: line 1 the take-away, line 2
   its check - bare digits, only what is said glows (round 4, points 1 and 6: no boxes, no green, no «सही» ink).
   G3 / G4 (points 5, 7, 9, 10, 11): the truck brings the card and goes (no trip at the end); the card stands centred; the parcels
   come UNDER it; G4: the two numbers to compare come BELOW the card, 462 over 452, digit over digit, and the judge is a picture
   button - a level scale «बराबर» or a tipped one «बराबर नहीं» (the user's choice instead of the stamp).
   P1-P6 (the user's choice "Balance scale"; point 12: room for everything the maths needs): no truck. The card on top; under it
   THE SCALE: the start on one pan, the check's two numbers on the other; wooden chocks hold it level until the child has judged.
   The keypad / the judge buttons / P4's weights come beside the card (it moves aside for them - point 8). The two weights join
   into one (their sum); the judge; the chocks go and the scale shows it: level, or tipped. P2: tipped - the slip is put right,
   the weight changes, it levels. P4: tipped from the start (423 against 175): which weight levels it? (a wrong one shows how it
   tips, and jumps off). P5: the start's weight cannot be read - the sum written gives it back.
   (round 8, 2026-12-22) P1-P6 (data.rohan, with data.bot): the scale is gone - the user played the demo and picked it: "go ahead
   and add the game in the file, also remove the progress bar". The Scanner bot (G4's) with a side slot: Rohan walks in and posts
   his slip, the bot wakes and its screen shows the slip as the line reads it; the check's line copied down (a ray to each
   number), the sum typed on the keypad beside the bot, the judge under it, the bot scans while the line says what it found (P2:
   the slip put right, scanned again); P4: the answer a glowing chip; P5: the start under a water blot, the sum fills it. Then
   Rohan comes back for his receipt and cheers. Rohan is there only before and after the maths. (The scale's code below is
   used by no page now.)
   data { kind, a, b, given, answer type|mcq, options, story (the scale), bot, rohan, walk, last, labels, tags, bg, cues } */
PVModules.HTO_CHECK = {
  mount(host, slide){
    const d = slide.data, K = PVK, sc = HTO.scene(host), C = K.ctx(slide, sc), { px, add, setXY } = K, KINDS = HTO.KINDS, kind = d.kind;
    /* (round 6) G3 / G4 (data.bot): Rohan's checking bot instead of the card - it rolls in from the left and stays, the sentences
       on its screen in digit cards (.r5c), the answers are power cells, and at the end it scans. P1-P6 are unchanged */
    /* (round 7) the bot at 1.32: its digit cards File2's size (81 tall) - no table on these pages */
    const BOT = !!d.bot, BOT_S = 81 / HTOI.sumOf(44, true).bh, RH = BOT && !!d.rohan;
    if(BOT) sc.classList.add("r5c", "r6"); else sc.classList.add("g4-bare");
    if(RH) sc.classList.add("r8");
    state.ownsAudio = true; state.locked = false; setNavActive(false); $("navBtn").style.display = "none"; setSwMood("point"); pvReplay(C);
    const sayIf = role => C.has(role) ? C.say(role) : Promise.resolve();
    const cueIf = (role, cues)=> C.has(role) ? C.cue(role, cues) : Promise.resolve().then(()=> cues.forEach(c =>{ try{ c[1](); }catch(e){ console.error(e); } }));
    const story = !!d.story, labels = d.labels || {}, tags = d.tags || {}, lab = !!(labels.L || labels.R), typed = d.answer === "type", CU = d.cues || {};
    const A = HTOS.AREA.main, GAP = 24;
    const ANS = d.a - d.b, AP = kind === "fact" ? HTOI.addPlan(d.p1, d.p2) : HTOI.addPlan(kind === "start" ? d.given : (d.given != null ? d.given : ANS), d.b);
    /* a number in the sentences' own digits (n null: «? ? ?») */
    const numCard = (par, n, F, cls)=>{ const S2 = HTOI.sumOf(F), e = add(par, "div", "pv-vc pvs-vc pvi-vc pvi-slot g3-cmp " + (cls || ""), "font-size:" + px(F) + ";height:" + px(S2.bh) + ";width:" + px(S2.W) + ";gap:" + px(S2.gap));
      const dg = HTOI.cells(n); e.innerHTML = KINDS.map((k, i)=> '<span class="pv-d pvs-d pvs-d' + k + (dg[i] == null ? " pv-qd" : "") + '">' + (dg[i] == null ? "?" : '<b class="pvs-v">' + dg[i] + '</b>') + '</span>').join("");
      e._S = S2; e._F = F; return e; };
    /* the SYNC look for a moment: a weight's plate, a number's digits */
    const sayOn = (e, ms)=>{ if(!e) return; const ts = e.classList.contains("g4-wt") ? [e] : (e.matches(".pv-d") ? [e] : [...e.querySelectorAll(".pv-d")]);
      ts.forEach(t =>{ t.classList.remove("g4-say"); void t.offsetWidth; t.classList.add("g4-say"); setTimeout(()=> t.classList.remove("g4-say"), ms || 1100); }); };

    const Wd = HTO.group(sc);
    const bandOpen = ()=> !document.body.classList.contains("band-mini");
    const room = ()=> bandOpen() ? Object.assign({}, A, { y0: A.band + 8, ex: null }) : A;

    /* ---- the card and its two lines ---- */
    const Cd = BOT ? R6.bot(Wd, { F: 44, cm: kind === "fact" ? -1 : AP.steps.some(s => s.cout) ? 1 : -1, lab: RH && lab, mouth: RH }) : G3K.card(Wd, { F: story ? 46 : 56, lab, lines: 2 }), B = Cd.board;
    const line = (i, o)=> HTOI.hsum(B, Object.assign({ x: Cd.lx, y: Cd.ly[i], F: Cd.F, tagLeft: true, card: BOT, labsEach: RH }, o));
    let Lw, Rw = null;
    if(kind === "fact"){
      Lw = line(0, { top: d.p1, bot: d.p2, op: "+", ans: d.a, labels: labels.L, tag: tags.L || "क्योंकि", tagCls: "pvi-tag-add" });
      Rw = line(1, { op: "−", empty: true, ans: null, labels: labels.R, tag: tags.R || "इसलिए", tagCls: "pvi-tag-sub" });
    } else {
      Lw = line(0, { top: d.a, topQ: kind === "start", bot: d.b, op: "−", ans: kind === "start" ? d.given : (d.given != null ? d.given : ANS), labels: labels.L, tag: tags.L || "घटाव", tagCls: "pvi-tag-sub" });
      if(kind !== "pick") Rw = line(1, { op: "+", empty: true, labels: labels.R, tag: tags.R || "जाँच", tagCls: "pvi-tag-chk", slots: typed ? ["q"] : [] });
    }
    if(Rw) Rw.hide();
    if(RH && kind === "start") Lw.a.classList.add("r8-wet");   // (round 8) P5: the start under a water blot
    C.syncV = Lw;
    /* (round 7) the scan: line 1's start against line 2's answer (G3's line 2 comes once it is chosen) */
    if(BOT) Object.defineProperty(Cd, "L", { get: ()=> [Lw, Rw], configurable: true });

    /* ---- (P) the scale, under the card's row ---- */
    const WF = 38, WS = ART4.weightSize(WF), OF = 34, OS = ART4.weightSize(OF);
    let S = null, SC = null; const W = {};
    if(story){
      SC = { cx: A.cx, py: 430, arm: 290, drop: WS.h + WS.ring + 24, panW: 300, base: 676 };
      S = ART4.scale(Wd, SC); S.el.style.zIndex = 1; S.el.classList.add("pv-hide");
      if(kind === "fact"){ S.lock(false); Object.values(S.chocks).forEach(c => c.style.display = "none"); }
    }
    /* the card's row (P): over the scale; the room (G) */
    const topRoom = ()=> Object.assign({}, room(), { y1: SC.py - 82 });

    /* ---- the places (point 8: all centred; a new thing moves the others) ---- */
    let PANEL = null, ROWS = [], LYR = null, ROH = null;
    const lay = ()=>{ const cz = Cd.size();
      /* (round 8) P1-P6: the bot low (where it stands with the band open - it stays there when the band closes), Rohan's place
         left of it, the keypad right of it (its middle on the bot's body), a row of answers under it (the stack centred) */
      if(RH){ const cs = BOT_S, cw = cz.w * cs, ch = cz.h * cs, RA = ROWS.length ? room() : Object.assign({}, A, { y0: A.band + 8, ex: null });
        const row = [{ k: "card", w: cw, h: ch }];
        if(ROH) row.unshift({ k: "roh", w: ROH.w, h: ch });
        if(PANEL) row.push({ k: "panel", w: PANEL.w, h: ch });
        const R = G3K.stack(RA, [row].concat(ROWS.map(r => [r])), ROWS.length ? 30 : GAP, ROH ? ROH.gx : 28);
        if(R.panel) R.panel.y = R.card.y + (R7.UP + Cd.G.h / 2) * cs - PANEL.h / 2;
        R.cs = cs; return R; }
      if(story){ const row = [{ k: "card", w: cz.w, h: cz.h }]; if(PANEL) row.push({ k: "panel", w: PANEL.w, h: PANEL.h });
        const R = G3K.stack(topRoom(), [row], GAP, 40); R.cs = 1; return R; }
      const cs = BOT ? BOT_S : ROWS.length ? 1 : Math.min(Cd.n > 1 ? 1.15 : 1.3, (A.w - 80) / cz.w);
      const R = G3K.stack(room(), [[{ k: "card", w: cz.w * cs, h: cz.h * cs }]].concat(ROWS.map(r => [r])), ROWS.length ? 30 : GAP);
      R.cs = cs; return R; };
    const go = ms =>{ const R = lay(); ms = ms == null ? 600 : ms; LYR = R;
      if(ms) try{ PVSFX.move(); }catch(e){}
      return (BOT ? Cd.to(R.card.x, R.card.y, R.cs, ms) : ART4.to(Cd.el, R.card.x, R.card.y, R.cs, ms)).then(()=> R); };
    /* (point 16) the band closes only when what comes next does not fit under it */
    const fitBand = async ()=>{ if(!bandOpen()) return; const R = lay(), RM = story ? topRoom() : room(); if(R._H > RM.y1 - RM.y0 + .5) await HTOS.closeBand(C, Wd); };

    /* ---- (G) the truck brings the card: it stops under the card's place, the card slides off and grows there; it goes ---- */
    let TK = null;
    if(!story && !BOT){ const tk = ART3.fit(380, 176); TK = ART3.truck(Wd, { bw: tk.bw, bh: tk.bh, color: "orange" }); TK.el.style.zIndex = 3; TK._Z = tk.Z; TK.away(-2000); }
    async function deliver(){
      const R0 = lay(), Z = TK._Z, AR = room();
      const at = { x: AR.cx - Z.TW / 2, y: Math.min(AR.y1 - Z.TH - 6, R0.card.y + Cd.h(1) * R0.cs + 40) };
      await G3K.deliver(C, Wd, TK, Cd, at, { x: R0.card.x, y: R0.card.y, s: R0.cs }, -(at.x + Z.TW + 60)); C.guard();
      LYR = R0;
      await TK.driveOut(1333 - TK.x + 60, 1300); TK.away(-(TK.x + Z.TW + 60)); C.guard();
    }
    /* (round 6, G3 / G4) the bot rolls in from the left to its place, its sentence on its screen */
    async function botIn(){ const R = lay(); LYR = R; await Cd.to(R.card.x, R.card.y, R.cs, 0); await R6.rollIn(C, Cd); }
    /* (P) the card and the scale come in (no truck) */
    async function cardIn(){
      const R = lay(); ART4.to(Cd.el, R.card.x, R.card.y, 1, 0); LYR = R;
      K.show(Cd.el); K.show(S.el);
      if(!K.reduce()){ Cd.el.animate([{ opacity: 0, translate: "0 -36px" }, { opacity: 1, translate: "0 0" }], { duration: 520, easing: "cubic-bezier(.25,.7,.35,1)" });
        S.el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 600, easing: "ease-out" }); }
      try{ PVSFX.move(); }catch(e){} await C.wait(560);
    }

    /* ---- (P) the weights ---- */
    const panAt = (side, w)=>{ const p = S.pans[side]; return { x: p._x + w._x, y: p._y + w._y }; };
    /* a weight drops into a pan (from above) - a thud; an unlocked scale swings to what the pans hold */
    function dropIn(side, n, key){
      const w = ART4.weight(S.pans[side], n, WF); S.add(side, w, 350); if(key) W[key] = w;
      if(!K.reduce()) w.animate([{ translate: "0 -150px", opacity: 0 }, { translate: "0 6px", opacity: 1, offset: .78 }, { translate: "0 0", opacity: 1 }], { duration: 560, easing: "cubic-bezier(.35,.05,.55,1)" });
      setTimeout(()=>{ if(!C.alive()) return; K.knock(); try{ playSfxFile("tt_tray_fly", .25); }catch(e){} if(!S.locked) S.settle(1300); }, 440);
      return w;
    }
    /* the check's two weights side by side as on the card's line: what is left, what was sent */
    const orderR = ()=>{ if(W.q && W.b){ S.pans.R._items = [W.q, W.b].concat(S.pans.R._items.filter(x => x !== W.q && x !== W.b)); S.layout("R", 380); } };
    /* the right pan's weights slide together and become ONE weight: their sum */
    async function joinWeights(total){
      const its = S.pans.R._items.slice(), cx = (SC.panW - WS.w) / 2;
      its.forEach(w => ART4.to(w, cx, w._y, 1, 420));
      try{ playSfxFile("tt_tray_fly", .35); }catch(e){}
      await C.wait(440); C.guard();
      its.forEach(w =>{ S.remove("R", w); w.remove(); });
      W.J = ART4.weight(S.pans.R, total, WF, "g4-wt-join"); S.add("R", W.J, 0); K.pop(W.J); K.knock();
      try{ PVSFX.magic(); const c = K.centre(W.J, sc); K.sparkles(C, c.x, c.y, 10); }catch(e){}
      await C.wait(450);
    }
    /* the chocks go: the scale swings to what the pans hold */
    async function release(){ S.lock(false); await C.wait(260); await S.settle(1700);
      if(S.want() === 0) try{ const c = K.centre(S.needle, sc); K.sparkles(C, c.x, c.y, 12); PVSFX.magic(); }catch(e){} }

    let wrongs = 0;
    const miss = async ()=>{ wrongs++; C.late = true;
      try{ XAPI.send("question_answered", { slide_id: slide.id, type: slide.type, phase: slide.phase }, { is_correct: false, attempt: wrongs, score: 0 }); }catch(e){}
      GameBus.emit("answer_wrong", { slide_id: slide.id, phase: slide.phase, attempts: wrongs });
      try{ sfxWrongSoft(); }catch(e){} setSwMood("tryagain"); await C.wait(450); setSwMood("hint"); };
    const showAll = V => V.show();
    /* the check's line: what is left and what was sent come down from line 1 (on the scale they glow as they are named) */
    /* (round 8) role / n1 / n2: P4's line 2 («इसलिए», its own line «copy»); on the bot (P1-P6) a ray from its lens to each number copied */
    async function backRows(role, n1, n2){
      role = role || "back"; n1 = n1 == null ? AP.top : n1; n2 = n2 == null ? d.b : n2;
      C.syncV = Rw;
      const c = CU[role] || [.3, .66]; let p1 = null, p2 = null;
      const ray = e =>{ if(!RH || !e) return; const bm = R7.beam(Cd.B, [e]); setTimeout(()=> bm.off(), 760); };
      await cueIf(role, [[.02, ()=> Rw.show("a")],
        [c[0], ()=>{ sayOn(W.q); ray(Lw.q); p1 = HTOI.copyRow(B, Lw, "q", Rw, "a", n1); }],
        [c[1], ()=>{ sayOn(W.b); ray(Lw.b); p2 = HTOI.copyRow(B, Lw, "b", Rw, "b", n2).then(()=>{ Rw.show("b"); Rw.show("q"); }); }]]);
      await p1; await p2; C.guard();
      showAll(Rw);
      if(!Rw.box("a", "o").querySelector(".pvs-v")) Rw.setNum("a", n1);
      if(!Rw.box("b", "o").querySelector(".pvs-v")) Rw.setNum("b", n2);
    }
    const order = ()=> C.say("order");
    const h2 = ()=>{ const c = CU.h2 || [.03, .36, .7];
      return C.cue("h2", [[c[0], ()=>{ if(AP.step("o").cout) setTimeout(()=> Rw.carry("t"), 900); }],
                          [c[1], ()=>{ if(AP.step("t").cout) setTimeout(()=> Rw.carry("h"), 900); }]])
        .then(()=> AP.steps.forEach(s =>{ if(s.cout) Rw.carry(HTOI.NEXT[s.k]); })); };
    const carries = ()=> AP.steps.forEach(s =>{ if(s.cout) Rw.carry(HTOI.NEXT[s.k]); });
    /* the check's total: typed on the keypad beside the card (P) - or a parcel picked under the card (G4) */
    async function total(){
      /* (round 8) P1-P3, P5, P6: File1's keypad beside the bot (the bot moves aside for it); a wrong sum - the bot's "oops" */
      if(typed && BOT){
        const k = .8, Wp = HTOS.PAD.w * k, Hp = HTOS.PAD.h * k;
        PANEL = { w: Wp, h: Hp }; await fitBand(); const R = await go(550); C.guard();
        const pad = HTOS.keypad(Wd); pad.place({ x: R.panel.x, y: R.panel.y, w: Wp, h: Hp, k });
        const tries = await HTOI.typeIn(C, Rw, pad, { answer: AP.total, ask: "ask_type", order, h2, keys: "keys", onWrong: ()=>{ Cd.B.err(); return miss(); } });
        carries(); Rw.q.classList.add("pvs-done"); R6.hop(Cd.B.el);
        try{ sfxCorrect(); }catch(e){} setSwMood("happy");
        if(!tries) await sayIf("great");
        pad.el.classList.add("pv-gone"); setTimeout(()=> pad.el.remove(), 450);
        PANEL = null; await go(500); C.guard();
        return;
      }
      if(typed){
        const TR = topRoom(), k = Math.min(.8, (TR.y1 - TR.y0 - 8) / HTOS.PAD.h), Wp = HTOS.PAD.w * k, Hp = HTOS.PAD.h * k;
        PANEL = { w: Wp, h: Hp }; await fitBand(); const R = await go(550); C.guard();
        const pad = HTOS.keypad(Wd); pad.place({ x: R.panel.x, y: R.panel.y, w: Wp, h: Hp, k });
        const tries = await HTOI.typeIn(C, Rw, pad, { answer: AP.total, ask: "ask_type", order, h2, keys: "keys", onWrong: miss });
        carries(); Rw.q.classList.add("pvs-done");
        try{ sfxCorrect(); }catch(e){} setSwMood("happy");
        if(!tries) await sayIf("great");
        pad.el.classList.add("pv-gone"); setTimeout(()=> pad.el.remove(), 450);
        PANEL = null; await go(500); C.guard();
      } else if(BOT){
        const F = 62, w = R6.rowW(d.options, F);   // (round 7) glowing chips, the numbers 62 px
        ROWS = [{ k: "opts", w, h: R6.cellH(F) }]; await fitBand(); const R = await go(550); C.guard();
        await R6.pick(C, { Bd: Cd, F, options: d.options, answer: AP.total, y: R.opts.y, x: R.opts.x, w, par: Wd, key: "sum", say: "ask",
          onWrong: ()=>{ wrongs++; C.late = true; },
          ladder: async (n, Mq)=>{ if(n === 1){ await order(); Mq.reask = order; } else if(n === 2){ await h2(); Mq.reask = h2; }
                                   else { Mq.lock(); await C.say("reveal"); Mq.reask = "reveal"; } },
          onRight: async (o, p)=>{ carries(); if(p) await R6.flyOut(C, Rw, AP.total, p); Rw.setNum("q", AP.total); Rw.q.classList.add("pvs-done"); await C.wait(400); } });
        ROWS = []; await C.wait(300);
      } else {
        const w = 3 * 214 + 2 * 24;
        ROWS = [{ k: "opts", w, h: 108 }]; await fitBand(); const R = await go(550); C.guard();
        await HTOI.pick(C, { options: d.options, answer: AP.total, y: R.opts.y, x: R.opts.x, w, par: Wd, cls: "pvs-mqrow g3-parcels g4-opts", key: "sum", say: "ask", parcel: true,
          onWrong: ()=>{ wrongs++; C.late = true; },
          ladder: async (n, Mq)=>{ if(n === 1){ await order(); Mq.reask = order; } else if(n === 2){ await h2(); Mq.reask = h2; }
                                   else { Mq.lock(); await C.say("reveal"); Mq.reask = "reveal"; } },
          onRight: async ()=>{ carries(); Rw.setNum("q", AP.total, 150); Rw.q.classList.add("pvs-done"); await C.wait(500); } });
        ROWS = []; await C.wait(300);
      }
    }
    /* (point 10) THE JUDGE: «बराबर» (a level scale) / «बराबर नहीं» (a tipped one). G4: the total over the start, digit over
       digit, BELOW the card, the buttons under them. P: the scale's two weights; the buttons beside the card, then the chocks go */
    async function judge(){
      const ok = AP.total === d.a, BW = 2 * 230 + 36, BH = 200;
      let cTop = null, cBot = null, out = ()=>{}, said = false;
      if(story) PANEL = { w: BW, h: BH };
      else if(BOT){
        /* (round 7) no scan screen: the two numbers to judge are on the bot's screen - line 1's start and line 2's total; they
           light as the question says them (SYNC4), the hints ray them place by place; the bot scans once the child has judged */
        ROWS = [{ k: "btns", w: BW, h: BH }]; await fitBand(); await go(550); C.guard();
        out = ()=>{ R6.diff(Cd, false); ROWS = []; go(600); };
      } else {
        Cd.lines(2); const RM = A, cz = Cd.size();
        let F2 = 64; while(F2 > 40 && cz.h + 2 * 30 + 2 * HTOI.sumOf(F2).bh + 18 + BH > RM.y1 - RM.y0){ F2 -= 2; }
        const S2 = HTOI.sumOf(F2), hC = 2 * S2.bh + 18;
        ROWS = [{ k: "cmp", w: S2.W, h: hC }, { k: "btns", w: BW, h: BH }];
        await fitBand(); const R = await go(550); C.guard();
        cTop = numCard(Wd, AP.total, F2, "g4-cmp-a"); setXY(cTop, R.cmp.x, R.cmp.y); cBot = numCard(Wd, d.a, F2, "g4-cmp-b"); setXY(cBot, R.cmp.x, R.cmp.y + S2.bh + 18);
        const rule = add(Wd, "i", "g4-cmp-rule", "width:" + px(S2.W + 24)); setXY(rule, R.cmp.x - 12, R.cmp.y + S2.bh + 7);
        [cTop, cBot, rule].forEach(e => K.show(e));
        /* they come down from the card: the total from line 2, the start from line 1 */
        const k0 = R.cs || 1;
        [[cTop, Rw, "q"], [cBot, Lw, "a"]].forEach(([e, V, row])=>{ if(K.reduce()) return; const f = { x: Cd.el._x + V.X[row] * k0, y: Cd.el._y + (V.y - V.bh / 2) * k0 };
          e.style.transformOrigin = "0 0";
          e.animate([{ translate: px(f.x - e._x) + " " + px(f.y - e._y), scale: String(Cd.F * k0 / F2) }, { translate: "0 0", scale: "1" }], { duration: 650, easing: "cubic-bezier(.45,.05,.35,1)" }); });
        try{ PVSFX.move(); }catch(e){}
        await C.wait(700);
        out = ()=>{ [cTop, cBot, rule].forEach(e =>{ e.classList.add("pv-gone"); setTimeout(()=> e.remove(), 500); }); ROWS = []; go(600); };
      }
      if(story){ await fitBand(); await go(550); C.guard(); }
      const BR = story ? LYR.panel : LYR.btns;
      /* the hint: the two numbers digit by digit (G4), or the two weights one after the other (P) */
      const pairs = ()=>{ if(BOT) R6.pairs(Cd, 900); else if(cTop) KINDS.slice().reverse().forEach((k, i)=> setTimeout(()=>{ if(C.alive()) [cTop, cBot].forEach(e => sayOn(e.querySelector(".pvs-d" + k), 900)); }, i * 480));
        else { sayOn(W.L, 1000); setTimeout(()=>{ if(C.alive()) sayOn(W.J, 1000); }, 700); } };
      const diff = ()=>{ if(BOT){ R6.diff(Cd, true); return; } if(!cTop) return; KINDS.forEach(k =>{ if(HTOI.split(d.a)[k] !== HTOI.split(AP.total)[k]) [cTop, cBot].forEach(e => e.querySelector(".pvs-d" + k).classList.add("pvi-diff")); }); };
      const hint1 = ()=> C.cue("stamp_hint", [[.2, pairs]]);
      const cmp = ()=> C.cue("cmp", [[.15, ()=>{ if(!ok) diff(); }]]).then(()=>{ if(BOT) R6.diff(Cd, false); });
      await HTOI.pick(C, { options: ["बराबर", "बराबर नहीं"], answer: ok ? "बराबर" : "बराबर नहीं", y: BR.y, x: BR.x, w: BW, par: Wd, key: "judge", cls: "g4-sbs",
        say: "stamp_ask", render: ART4.renderScaleBtn,
        /* (round 8) P: the sum and the start light as the question names them («जोड़» · «शुरू की संख्या») */
        cues: RH && CU.ask ? [[CU.ask[0], ()=> sayOn(Rw.q, 1300)], [CU.ask[1], ()=> sayOn(Lw.a, 1300)]] : [],
        goneAfter: RH ? 60 : undefined,   // (round 8) the buttons fade at once (the right one has shown itself), then the bot moves
        onWrong: ()=>{ wrongs++; C.late = true; },
        onRight: async o =>{ ART4.alive(o); if(!ok && !BOT) diff(); await C.wait(650); },
        ladder: async (n, Mq)=>{ if(n === 1){ await hint1(); Mq.reask = hint1; }
                                 else { Mq.lock(); await cmp(); await C.say("stamp_reveal"); said = true; Mq.reask = "stamp_reveal"; } } });
      C.guard();
      if(story){ PANEL = null; await go(500); C.guard(); await release(); C.guard(); }
      /* (round 6) the bot scans what the child judged - (round 7) as the end line starts (finish) */
      if(BOT) R6.diff(Cd, false);
      return { ok, out, said };
    }
    /* a wrong slip put right: the answer on line 1, the check's line, and (P) the weight - its number changes */
    function fixRecord(){
      const R = HTOI.split(ANS);
      KINDS.forEach((k, i)=> setTimeout(()=>{ if(!C.alive()) return; Lw.set("q", k, R[k], "pvi-fixed"); }, i * 140));
      setTimeout(()=>{ if(!C.alive()) return; sayOn(Lw.q, 1500);
        const A2 = HTOI.addPlan(ANS, d.b); Rw.uncarry(); KINDS.forEach(k => Rw.set("a", k, HTOI.split(ANS)[k]));
        /* (round 8) the new carries once the old ones have faded (a mark still fading blocked its column's new one: G4 / P2) */
        setTimeout(()=>{ if(C.alive()) A2.steps.forEach(s =>{ if(s.cout) Rw.carry(HTOI.NEXT[s.k]); }); }, 420);
        KINDS.forEach(k => Rw.set("q", k, HTOI.split(A2.total)[k]));
        sayOn(Rw.q, 1500);
        if(W.J){ W.J.setN(A2.total); sayOn(W.J, 1500); } }, 900);
    }
    async function finish(extra){
      extra = extra || {};
      recordResult(slide, wrongs === 0);
      GameBus.emit("hto_check_solved", Object.assign({ slide_id: slide.id, phase: slide.phase, kind, first_try: wrongs === 0, latency_ms: Date.now() - state.slideStart }, extra.ev || {}));
      C.late = wrongs > 0; setSwMood("happy");
      const role = extra.role || "end", endCues = (extra.endCues || []).slice();
      if(C.has(role)) await cueIf(role, endCues); else endCues.forEach(c =>{ try{ c[1](); }catch(e){} });
      if(extra.after) await extra.after();
      await C.wait(500);
      completeSlide(wrongs === 0);
    }
    const cheer = ()=>{ try{ sfxCorrect(); confettiCannon(); }catch(e){} };

    /* ---- (round 8) P1-P6: ROHAN. His place: left of the bot, the paper in his held-out hand at the side slot's height, ~40 px
       short of the slit (the slip flies that last bit and is squeezed in) ---- */
    const RS = 1.15, RO = RH ? R8.rohan(Wd, RS) : null;
    const rohSlot = ()=> ({ w: RO.w, gx: Math.round(60 + (R8.HAND.x - R8.W0) * RS) });
    const rohY = R => R.card.y + (R7.UP + Cd.G.h * (R7.MOUTH.y0 + R7.MOUTH.y1) / 2) * R.cs - R8.HAND.y * RS;
    const offL = x => -(x + RO.w + 40);
    /* before the maths: he walks (P3 / P6: runs) in with his slip, holds it out, it goes into the slot, the bot wakes (sparks from
       the slot to its lights). -> once the slip is in: { after } - his wave and his going run on (the bot moves back to the middle) */
    async function rohanIn(){
      const wet = kind === "start", run = d.walk === "run", R = LYR;
      RO.reset({ paper: true, wet, oops: wet }); RO.place(R.roh.x, rohY(R));
      if(wet) setTimeout(()=>{ if(C.alive()) R8.sfx.drip(); }, 500);
      await RO.walk(offL(R.roh.x), run ? 1000 : 1500, run ? "run" : "walk"); C.guard();
      RO.on("r8-fwd"); await C.wait(420);
      const sl = Cd.B.slit(sc), fly = R8.paper(sc, RO.paperBox(sc), sl, { wet }); RO.on("r8-nop");
      await C.wait(380); Cd.B.gulp(); R8.sfx.insert(); await fly;
      Cd.B.charge(Cd.B.cells, sl, sc).catch(()=>{});
      const after = (async ()=>{
        await C.wait(380); RO.on("r8-fwd", false);
        await C.wait(350); RO.on("r8-up"); if(!wet) RO.on("r8-happy");
        await C.wait(450); RO.on("r8-up", false); RO.on("r8-flip");
        ROH = null; go(700);
        await RO.walk(offL(RO.el._x), 1300, "walk", true); RO.reset({});
      })().catch(e =>{ if(e !== C.STOP) console.error(e); });
      return { after };
    }
    /* after the maths: the marks off; he comes back (P2: "oops" - his slip was wrong), the slot prints his receipt into his hand,
       he cheers (a jump or a sway, by turns - P6: a big jump, more confetti, the bot dances) and goes */
    async function rohanOut(){
      const last = !!d.last, oops = kind === "record" && AP.total !== d.a;
      await R6.unscan(C, Cd);
      ROH = rohSlot(); const R = await go(600); C.guard();
      RO.reset({ oops }); RO.place(R.roh.x, rohY(R));
      await RO.walk(offL(R.roh.x), last ? 1000 : 1400, last ? "run" : "walk"); C.guard();
      RO.on("r8-fwd"); await C.wait(380);
      R8.sfx.print(); Cd.B.gulp();
      await R8.paper(sc, RO.paperBox(sc), Cd.B.slit(sc), { out: true }); C.guard();
      RO.on("r8-nop", false); RO.on("r8-rcpt"); await C.wait(290);
      const ch = last ? "r8-jump" : R8.nextCheer();
      RO.on("r8-oops", false); RO.on("r8-happy"); RO.on("r8-up"); RO.on(ch); setSwMood("happy");
      try{ confettiCannon(); }catch(e){}
      if(last){ R8.sfx.big(); Cd.B.el.classList.add("r8-dance"); setTimeout(()=>{ if(C.alive()) try{ confettiCannon(); }catch(e){} }, 500); }
      else { R8.sfx.win(); R6.hop(Cd.B.el); }
      await C.wait(1150);
      RO.on(ch, false); RO.on("r8-up", false); Cd.B.el.classList.remove("r8-dance");
      await C.wait(400);
      RO.on("r8-flip"); ROH = null; go(700);
      await RO.walk(offL(RO.el._x), 1400, "walk", true); RO.reset({});
    }
    /* the page's end line while Rohan comes for his receipt; the page ends once he has gone */
    const endWithRohan = ev =>{ let rb = null;
      return finish({ ev, endCues: [[.02, ()=>{ rb = rohanOut().catch(e =>{ if(e !== C.STOP) console.error(e); }); }]], after: async ()=>{ if(rb) await rb; } }); };

    /* ---------- (round 8) P1-P6 ---------- */
    async function rohanRun(){
      const ci = CU.intro || [.3, .55, .8];
      /* the bot asleep, its screen empty, beside where Rohan will stand; his slip goes in; the slip shows on the screen as the line
         reads it - each number with its name */
      Lw.hide(); ROH = rohSlot(); const R0 = lay(); LYR = R0;
      await Cd.to(R0.card.x, R0.card.y, R0.cs, 0); R6.relayout(Cd, true);
      Cd.B.el.classList.remove("pv-hide"); if(!K.reduce()) Cd.B.el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 420, easing: "ease-out" });
      await C.wait(450);
      const RI = await rohanIn(); C.guard();
      C.syncV = Lw;
      await cueIf("intro", ["a", "b", "q"].map((p, i)=> [ci[i], ()=> Lw.show(p)])); C.guard();
      Lw.show(); await RI.after; C.guard();
      Cd.lines(2); await fitBand(); C.guard(); await go(550); C.guard();

      /* P4: «क्योंकि» 248 + 175 = 423, so «इसलिए» 423 − 175 = ? - picked as a chip, without subtracting */
      if(kind === "fact"){
        await backRows("copy", d.a, d.p2); C.guard();
        const F = 62, w = R6.rowW(d.options, F);
        ROWS = [{ k: "opts", w, h: R6.cellH(F) }]; await fitBand(); const R = await go(550); C.guard();
        await R6.pick(C, { Bd: Cd, F, options: d.options, answer: d.p1, y: R.opts.y, x: R.opts.x, w, par: Wd, key: "fact", say: "prompt",
          onWrong: ()=>{ wrongs++; C.late = true; },
          ladder: async (n, Mq)=>{ if(n === 1){ await C.say("hint1"); Mq.reask = "hint1"; } else if(n === 2){ await C.say("hint2"); Mq.reask = "hint2"; }
                                   else { Mq.lock(); await C.say("reveal"); Mq.reask = "reveal"; } },
          onRight: async (o, p)=>{ if(p) await R6.flyOut(C, Rw, d.p1, p); Rw.setNum("q", d.p1); Rw.q.classList.add("pvs-done"); await C.wait(400); } });
        C.guard(); ROWS = []; go(600);
        C.late = wrongs > 0;
        /* the bot rays the slip's first number and the answer while the line says it: the same */
        let scn = null; const scanNow = ()=>{ if(!scn) scn = R6.scan(C, Cd, d.p1, d.p1); };
        await cueIf("correct", [[R6.numAt(C, C.right("correct"), d.p1, .35), scanNow]]); C.guard();
        scanNow(); await scn; C.guard();
        return endWithRohan({});
      }

      /* the check's line, its sum on the keypad */
      await backRows(); C.guard();
      await total(); C.guard();

      /* P5: the sum is the lost start - it goes up into the blot, which dries; the bot rays the two: the same */
      if(kind === "start"){
        let up = null, scn = null;
        const fill = ()=>{ if(!up) up = (async ()=>{ const bm = R7.beam(Cd.B, [Rw.q]); await HTOI.copyRow(B, Rw, "q", Lw, "a", AP.total); bm.off();
          Lw.a.classList.remove("pvi-topq", "r8-wet"); Lw.a.classList.add("r8-dry"); sayOn(Lw.a, 1300); })(); };
        const scanNow = ()=>{ if(!scn) scn = (up || Promise.resolve()).then(()=> R6.scan(C, Cd, AP.total, AP.total)); };
        await cueIf("fill", [[.03, fill], [CU.fill || .55, scanNow]]); C.guard();
        fill(); await up; scanNow(); await scn; C.guard();
        return endWithRohan({ start: AP.total });
      }

      /* the judge; the bot scans while the line says what it found (said already as the last help: it scans quietly) */
      const J = await judge(); C.guard();
      await C.wait(500); J.out(); await C.wait(650); C.guard();   // (the buttons gone first, then the bot moves)
      let scn = null; const scanNow = ()=>{ if(!scn) scn = R6.scan(C, Cd, d.a, AP.total); };
      if(J.said) scanNow(); else await cueIf("stamp_reveal", [[.03, scanNow]]);
      C.guard(); scanNow(); await scn; C.guard();
      /* P2: the slip put right, then scanned again */
      if(!J.ok){
        let re = null; const rescan = ()=>{ if(!re) re = R6.scan(C, Cd, d.a, HTOI.addPlan(ANS, d.b).total, { quick: true }); };
        await cueIf("fix", [[.02, ()=> R6.unscan(C, Cd)], [CU.fix || .3, fixRecord], [CU.rescan || .8, rescan]]); C.guard();
        rescan(); await re; C.guard();
      }
      return endWithRohan({ record_ok: J.ok });
    }

    K.run(C, async ()=>{
      await C.wait(200);
      if(RH) return rohanRun();
      /* the card arrives: on the truck's back (G) - or with the scale (P) */
      if(story) await cardIn(); else if(BOT) await botIn(); else await deliver();
      C.guard();
      const ci = CU.intro;

      /* ---------- P4 (fact): the scale is tipped; which weight levels it? ---------- */
      if(kind === "fact"){
        const c = ci || [.05, .3, .55, .8];
        let mv = null;
        const down = ()=>{ if(mv) return; dropIn("R", d.p2, "b");
          mv = (async ()=>{ await HTOS.closeBand(C, Wd); Cd.lines(2, 450); await go(500); Rw.show("a"); Rw.show("b"); C.syncV = Rw;
            await Promise.all([HTOI.copyRow(B, Lw, "q", Rw, "a", d.a), HTOI.copyRow(B, Lw, "b", Rw, "b", d.p2)]); showAll(Rw); })(); };
        await cueIf("intro", [[c[2], ()=>{ if(!W.L) dropIn("L", d.a, "L"); }], [c[3], down]]);
        if(!W.L) dropIn("L", d.a, "L"); down(); await mv; C.guard();
        if(!Rw.box("a", "o").querySelector(".pvs-v")) Rw.setNum("a", d.a); if(!Rw.box("b", "o").querySelector(".pvs-v")) Rw.setNum("b", d.p2);
        const hint1 = ()=> C.say("hint1");
        const hint2 = ()=> C.say("hint2");
        /* a weight from the row beside the card flies into the right pan */
        const fly = (o, v)=>{ const w = ART4.weight(S.pans.R, v, WF, "g4-wt-try"); S.add("R", w, 350);
          const p = panAt("R", w), r = o.getBoundingClientRect(), s = sc.getBoundingClientRect(), kk = s.width / 1333 || 1;
          const from = { x: (r.left - s.left) / kk, y: (r.top - s.top) / kk };
          if(!K.reduce()) w.animate([{ translate: px(from.x - p.x) + " " + px(from.y - p.y), scale: String(OF / WF) }, { translate: px((from.x - p.x) / 2) + " " + px(Math.min(from.y, p.y) - p.y - 90), scale: "1.05", offset: .5 },
                                     { translate: "0 0", scale: "1" }], { duration: 650, easing: "cubic-bezier(.4,.1,.4,1)" });
          return w; };
        /* a wrong weight: in it goes, the scale shows how it does not level - and it jumps off again */
        const tryW = (o, v)=>{ const w = fly(o, v);
          setTimeout(()=>{ if(!C.alive()) return; K.knock(); S.settle(1100); }, 640);
          setTimeout(()=>{ if(!C.alive()) return; S.remove("R", w); S.settle(1100);
            if(!K.reduce()) w.animate([{ translate: "0 0", opacity: 1 }, { translate: "40px -110px", opacity: 1, offset: .5 }, { translate: "90px 60px", opacity: 0 }], { duration: 650, easing: "ease-in", fill: "forwards" });
            setTimeout(()=>{ w.remove(); S.layout("R", 300); }, 660); }, 2000); };
        PANEL = { w: 3 * OS.w + 2 * 28, h: OS.h + OS.ring + 6 }; await go(550); C.guard();
        await HTOI.pick(C, { options: d.options, answer: d.p1, y: LYR.panel.y, x: LYR.panel.x, w: PANEL.w, par: Wd, cls: "g4-wtopts", key: "fact", say: "prompt",
          render: (o, v)=>{ o.classList.add("g4-wtopt"); ART4.weight(o, v, OF); },
          onWrong: (n, o)=>{ wrongs++; C.late = true; if(o) tryW(o, o._v); },
          ladder: async (n, Mq)=>{ if(n === 1){ await hint1(); Mq.reask = hint1; } else if(n === 2){ await hint2(); Mq.reask = hint2; }
                                   else { Mq.lock(); await C.say("reveal"); Mq.reask = "reveal"; } },
          onRight: async o =>{ const w = fly(o, d.p1); W.p1 = w; await C.wait(660); K.knock(); await S.settle(1500);
            try{ const c = K.centre(S.needle, sc); K.sparkles(C, c.x, c.y, 12); PVSFX.magic(); }catch(e){}
            Rw.setNum("q", d.p1, 150); Rw.q.classList.add("pvs-done"); sayOn(Rw.q); await C.wait(400); } });
        C.guard(); PANEL = null; go(500);
        C.late = wrongs > 0; cheer();
        return finish({ role: "correct" });
      }

      /* ---------- G3 (pick): which addition checks it? the parcels under the card ---------- */
      if(kind === "pick"){
        await sayIf("intro"); C.guard();
        const opts = d.options, OK = d.check || opts[0];
        const render = (o, v)=>{ const [tp, bt] = v.split("+"); o.classList.add("g3-parcel", "g3-parcel-w");
          o.innerHTML = '<i class="g3-pc-tape"></i><b class="g3-pc-lab pvi-mini-h">' + tp + '<i>+</i>' + bt + '</b>'; };
        const hint1 = ()=> C.say("hint1");
        const hint2 = ()=> C.cue("hint2", [[.1, ()=> K.repulse(Lw.q)], [.45, ()=> K.repulse(Lw.b)]]);
        const PF = 52, pW = BOT ? R6.rowW(opts, PF) : 3 * 300 + 2 * 22;   // (round 7) sum chips, the numbers 52 px
        ROWS = [{ k: "opts", w: pW, h: BOT ? R6.cellH(PF) : 108 }]; await fitBand(); const R = await go(550); C.guard();
        const pk = { options: opts, answer: OK, y: R.opts.y, x: R.opts.x, w: pW, par: Wd, key: "pick", say: "ask",
          onWrong: ()=>{ wrongs++; C.late = true; }, onRight: async ()=>{},
          ladder: async (n, Mq)=>{ if(n === 1){ await hint1(); Mq.reask = hint1; } else if(n === 2){ await hint2(); Mq.reask = hint2; }
                                   else { Mq.lock(); await C.say("reveal"); Mq.reask = "reveal"; } } };
        if(BOT) await R6.pick(C, Object.assign(pk, { Bd: Cd, F: PF }));
        else await HTOI.pick(C, Object.assign(pk, { cls: "pvi-pickrow g3-parcels g4-opts", render }));
        await C.wait(500); C.guard();
        /* the chosen check becomes the card's second line; the card alone again */
        ROWS = []; Cd.lines(2, 450); await go(550); C.guard();
        const [tp, bt] = OK.split("+").map(Number), A2 = HTOI.addPlan(tp, bt);
        Rw = line(1, { op: "+", empty: true, tag: tags.R || "जाँच", tagCls: "pvi-tag-chk", slots: ["q"] });
        Rw.hide(); Rw.show("a"); Rw.show("b"); C.syncV = Rw;
        await Promise.all([HTOI.copyRow(B, Lw, "q", Rw, "a", tp), HTOI.copyRow(B, Lw, "b", Rw, "b", bt)]); C.guard();
        showAll(Rw);
        const c = CU.sum || [.25, .45, .65];
        /* (round 6) the bot scans: the start against the check's total - (round 7) beam rays, WHILE the line says it («छह सौ चौदह!») */
        let scn = null; const scanNow = ()=>{ if(BOT && !scn){ Rw.uncarry(); Rw.merge("q"); scn = R6.scan(C, Cd, d.a, A2.total); } };
        await cueIf("sum", [[c[0], ()=>{ Rw.set("q", "o", A2.T.o); if(A2.step("o").cout) Rw.carry("t"); }], [c[1], ()=>{ Rw.set("q", "t", A2.T.t); if(A2.step("t").cout) Rw.carry("h"); }],
                            [c[2], ()=>{ Rw.set("q", "h", A2.T.h); Rw.q.classList.add("pvs-done");
                                         setTimeout(()=>{ if(!C.alive()) return; Rw.uncarry(); Rw.merge("q"); }, 450); }],
                            [Math.max(c[2] + .08, R6.numAt(C, "sum", A2.total, .8)), scanNow]]);
        /* a safety for a skipped cue only - re-setting digits already shown replays their pop-in (r7: it blinked the 1 and 4 mid-scan) */
        if(["o", "t", "h"].some(k =>{ const b = Rw.box("q", k); return b && !b.querySelector(".pvs-v"); })) Rw.setNum("q", A2.total); Rw.q.classList.add("pvs-done");
        if(!Rw.q.classList.contains("pvi-one")){ await C.wait(300); Rw.merge("q"); await C.wait(300); }
        if(BOT){ scanNow(); await scn; C.guard(); }
        C.late = wrongs > 0; cheer();
        return finish({ role: "correct", after: BOT ? ()=> R6.unscan(C, Cd) : null });
      }

      /* ---------- the take-away named; on the scale its numbers drop into the pans as the line names them ---------- */
      if(story){
        const c = ci || [.1, .4, .7];
        await cueIf("intro", [[c[0], ()=>{ if(!W.L) dropIn("L", kind === "start" ? null : d.a, "L"); }],
                              [c[1], ()=>{ if(!W.b) dropIn("R", d.b, "b"); }],
                              [c[2], ()=>{ if(!W.q){ dropIn("R", AP.top, "q"); setTimeout(()=>{ if(C.alive()) orderR(); }, 120); } }]]);
        if(!W.L) dropIn("L", kind === "start" ? null : d.a, "L"); if(!W.b) dropIn("R", d.b, "b"); if(!W.q){ dropIn("R", AP.top, "q"); orderR(); }
        await C.wait(500); C.guard();
      } else { await sayIf("intro"); C.guard(); }

      /* ---------- record / start: the check's line, its total (P: the weights join), then the judge or the start ---------- */
      Cd.lines(2, 450);
      if(story) await HTOS.closeBand(C, Wd); else await fitBand();
      C.guard(); await go(550); C.guard();
      await backRows(); C.guard();
      await total(); C.guard();
      if(story){ await joinWeights(AP.total); C.guard(); }
      if(kind === "start"){
        /* P5: the sum is the start - it goes back on line 1, and the unreadable weight shows it */
        await HTOI.copyRow(B, Rw, "q", Lw, "a", AP.total); C.guard();
        Lw.a.classList.remove("pvi-topq"); sayOn(Lw.a, 1300);
        if(W.L){ W.L.setN(AP.total); sayOn(W.L, 1300); }
        await C.wait(500);
        return finish({ ev: { start: AP.total }, endCues: [[CU.fit || .55, ()=>{ release().then(cheer); }]] });
      }
      const J = await judge(); C.guard();
      const ok = J.ok, endCues = [];
      let first = null, rescan = null;
      /* (round 7) G4: the bot scans what the child judged as the end line starts («सही पकड़ा! उत्तर गलत था।» - amber where the digits
         differ); its marks go before the answer is put right; it scans again as the line says the check now matches */
      if(BOT){ const fx = CU.fix || .45;
        endCues.push([.04, ()=>{ J.out(); if(!first) first = C.wait(650).then(()=> R6.scan(C, Cd, d.a, AP.total), ()=> null); }]);
        if(ok) endCues.push([.25, cheer]);
        else { endCues.push([Math.max(.06, fx - .04), ()=> R6.unscan(C, Cd)]); endCues.push([fx, fixRecord]);
          endCues.push([CU.match || .8, ()=>{ if(!rescan) rescan = R6.scan(C, Cd, d.a, HTOI.addPlan(ANS, d.b).total, { quick: true }).then(r =>{ if(r.ok) cheer(); }, ()=>{}); }]); } }
      else { endCues.push([.04, J.out]);
        if(ok) endCues.push([.25, cheer]);
        else { endCues.push([CU.fix || .45, fixRecord]); if(story) endCues.push([CU.fit || .75, ()=>{ S.settle(1600).then(()=>{ try{ const c = K.centre(S.needle, sc); K.sparkles(C, c.x, c.y, 12); }catch(e){} }); }]); } }
      return finish({ ev: { record_ok: ok }, endCues, after: BOT ? async ()=>{ if(first) await first;
        if(!ok && !rescan) rescan = R6.scan(C, Cd, d.a, HTOI.addPlan(ANS, d.b).total, { quick: true }).then(r =>{ if(r.ok) cheer(); }, ()=>{});
        if(rescan) await rescan; await C.wait(600); await R6.unscan(C, Cd); } : null });
    });
  }
};
