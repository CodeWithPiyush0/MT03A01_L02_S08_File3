
/* T1's opening (deck p3, steps 1-2): Rohan's warehouse - "Show an image of a warehouse with a truck coming in." / "Show animation
   like some boxes are putting inside the truck and the number 123 is written on it." Drawn here in the deck's own mock-up's look
   (a blue roof, the गोदाम sign, two bays of boxes, an orange truck), Rohan beside it. In the stage px of the card's room A */
function HTOI_warehouse(par, A){
  const K = PVK, { px, add, setXY } = K;
  /* Rohan stands left of the warehouse, clear of Swiftie's corner of the card (A.sw) */
  const kB = .86 * .5 * 209 / 640, xMin = A.sw ? A.sw.x + 14 : A.x0 + 10;
  const W = Math.min(900, Math.floor((A.x1 - 20 - xMin - 12) / (1 + kB))), H = Math.round(W * .5), x0 = A.x1 - 20 - W, y0 = A.cy - H / 2 - 10;
  const el = add(par, "div", "pvi-wh pv-hide", "left:" + px(x0) + ";top:" + px(y0) + ";width:" + px(W) + ";height:" + px(H));
  el.innerHTML = '<svg viewBox="0 0 920 460" class="pvi-wh-svg" aria-hidden="true">' +
    '<rect x="0" y="0" width="920" height="460" rx="26" fill="#E8F3FC"/>' +
    '<rect x="0" y="372" width="920" height="88" fill="#C8DBE8"/><rect x="0" y="372" width="920" height="6" fill="#B4CCDE"/>' +
    '<polygon points="150,150 470,34 790,150" fill="#5389BE"/><polygon points="150,150 470,34 790,150" fill="none" stroke="#3F72A6" stroke-width="5" stroke-linejoin="round"/>' +
    '<rect x="168" y="148" width="604" height="228" rx="10" fill="#F8E2BC" stroke="#C49A63" stroke-width="5"/>' +
    '<rect x="388" y="88" width="164" height="58" rx="14" fill="#fff" stroke="#C9D6EA" stroke-width="3"/>' +
    '<text x="470" y="129" text-anchor="middle" font-size="34" font-weight="800" fill="#1E56B8" font-family="var(--font-hi), sans-serif">गोदाम</text>' +
    [226, 520].map(bx => '<rect x="' + bx + '" y="190" width="196" height="186" rx="8" fill="#A9BFD6"/>' +
      [0, 1, 2, 3].map(r => [0, 1].map(c => '<rect x="' + (bx + 14 + c * 88) + '" y="' + (204 + r * 42) + '" width="80" height="36" rx="5" fill="#D6A263" stroke="#A9773E" stroke-width="2.5"/>' +
        '<rect x="' + (bx + 46 + c * 88) + '" y="' + (204 + r * 42) + '" width="16" height="36" fill="#EFCB95"/>').join("")).join("")).join("") +
    '</svg>' +
    '<div class="pvi-wh-num pv-hide"></div>' +
    '<div class="pvi-truck"><svg viewBox="0 0 300 170" aria-hidden="true">' +
      '<rect x="4" y="8" width="190" height="112" rx="8" fill="#E8AE3D" stroke="#C98C1C" stroke-width="4"/>' +
      '<path d="M196 42 h52 l40 42 v36 h-92 z" fill="#4D8FCB" stroke="#3A74AA" stroke-width="4" stroke-linejoin="round"/>' +
      '<rect x="212" y="54" width="36" height="28" rx="4" fill="#D9F0FF"/>' +
      '<circle cx="62" cy="132" r="26" fill="#33475F"/><circle cx="62" cy="132" r="10" fill="#9DB0C6"/>' +
      '<circle cx="236" cy="132" r="26" fill="#33475F"/><circle cx="236" cy="132" r="10" fill="#9DB0C6"/>' +
    '</svg><b class="pvi-truck-num pv-hide">123</b></div>' +
    '<img class="pvi-wh-boy" alt="" src="assets/char_rohan_full.webp">';
  const k = W / 920, truck = el.querySelector(".pvi-truck"), num = el.querySelector(".pvi-truck-num"), sign = el.querySelector(".pvi-wh-num");
  /* the truck stops by the first bay (its cargo door under it); the boy stands left of the warehouse */
  const TW = 300 * k * 1.05, TH = 170 * k * 1.05, tx = 18 * k, ty = 372 * k - TH * .86;
  Object.assign(truck.style, { width: px(TW), height: px(TH), left: px(tx), top: px(ty) });
  const boy = el.querySelector(".pvi-wh-boy"), BH = H * .86, BW = BH * 209 / 640; Object.assign(boy.style, { height: px(BH), width: px(BW), left: px(-BW - 12), top: px(H - BH - 4) });
  num.style.fontSize = px(TH * .3);
  Object.assign(sign.style, { left: px(470 * k), top: px(164 * k), fontSize: px(40 * k) });
  const S = { el };
  S.show = ()=>{ K.show(el); };
  /* the truck drives in from the left, rocking on its springs; a soft engine and a stop */
  S.truckIn = ()=>{ try{ playSfxFile("sfx_whoosh", .45); }catch(e){}
    if(K.reduce()) return Promise.resolve();
    truck.classList.add("go");
    return truck.animate([{ translate: px(-tx - TW - 40) + " 0" }, { translate: "14px 0", offset: .82 }, { translate: "0 0" }],
      { duration: 1500, easing: "cubic-bezier(.25,.7,.35,1)" }).finished.catch(()=>{}).then(()=>{ truck.classList.remove("go"); K.knock(); }); };
  /* 245 on the warehouse as it is said */
  S.sign = n =>{ sign.textContent = String(n); K.show(sign); K.pop(sign); };
  /* boxes go from the bays into the truck, one after another */
  S.load = async n =>{ const dst = { x: tx + TW * .32, y: ty + TH * .3 };
    for(let i = 0; i < n; i++){ const b = add(el, "i", "pvi-wh-box"), bx = (226 + 14 + (i % 2) * 88) * k, by = (204 + (3 - (i % 4)) * 42) * k;
      Object.assign(b.style, { width: px(80 * k), height: px(36 * k), left: px(bx), top: px(by) });
      try{ playSfxFile("tt_tray_fly", .35); }catch(e){}
      if(!K.reduce()) b.animate([{ translate: "0 0", scale: "1", opacity: 1 }, { translate: px((dst.x - bx) / 2) + " " + px(Math.min(dst.y, by) - by - 70 * k), scale: "1.06", offset: .5 },
                                 { translate: px(dst.x - bx) + " " + px(dst.y - by), scale: ".7", opacity: .15 }], { duration: 640, easing: "cubic-bezier(.45,.05,.35,1)", fill: "forwards" });
      setTimeout(()=>{ b.remove(); K.knock(); if(!K.reduce()) truck.animate([{ translate: "0 0" }, { translate: "0 3px" }, { translate: "0 0" }], { duration: 220 }); }, 650);
      await K.wait(300); }
    await K.wait(420); };
  /* 123 written on the truck */
  S.paint = ()=>{ K.show(num); K.pop(num); try{ PVSFX.appear(); }catch(e){} };
  /* the picture goes (the blocks take over) */
  S.out = async ()=>{ if(!K.reduce()) await el.animate([{ opacity: 1, scale: "1" }, { opacity: 0, scale: ".94" }], { duration: 480, easing: "ease-in", fill: "forwards" }).finished.catch(()=>{});
    el.remove(); };
  return S;
}

/* ================================ HTO_INV: take away, then put back (T1, T2, G1) ================================
   data { a, b, mode tut|guided, start do|done (the subtraction done before the eyes, or already solved), story (T1's warehouse),
   ask predict (G1), options, cues { role: { name: fraction of the clip } } } */
PVModules.HTO_INV = {
  mount(host, slide){
    const d = slide.data, K = PVK, sc = HTO.scene(host), C = K.ctx(slide, sc), KINDS = HTO.KINDS;
    const P = HTOS.plan(d.a, d.b), ans = d.a - d.b, AP = HTOI.addPlan(ans, d.b), CU = d.cues || {};
    const tut = !!host.closest(".tut-card"), mode = d.mode || (slide.phase === "tutorial" ? "tut" : "guided");
    const start = d.start || "do";
    state.ownsAudio = true; state.locked = false; setNavActive(false); pvReplay(C);
    if(tut) setSwMood("teach"); else { $("navBtn").style.display = "none"; setSwMood("point"); }
    const sayIf = role => C.has(role) ? C.say(role) : Promise.resolve();
    const cueIf = (role, cues)=> C.has(role) ? C.cue(role, cues) : Promise.resolve().then(()=> cues.forEach(c =>{ try{ c[1](); }catch(e){ console.error(e); } }));
    const at = (role, name, fb)=>{ const c = CU[role]; return c && c[name] != null ? c[name] : fb; };
    const safe = p => Promise.resolve(p).catch(e =>{ if(e !== C.STOP) console.error(e); });

    /* ---- the layout: the most a column will hold - an opened ten (the subtraction) or a carried one (the check) ---- */
    const A = tut ? HTOS.AREA.tutFull : HTOS.AREA.main;
    const cap = { h: Math.max(1, P.A.h, P.step("h").top + AP.step("t").cout), t: Math.max(1, P.A.t, P.step("t").top + AP.step("o").cout), o: Math.max(1, P.A.o, P.step("o").top) };
    const MCQW = 3 * HTOS.MCQ.w + 2 * HTOS.MCQ.gap;
    const LY = HTOI.fitTL({ cap, A, lines: 2, Fmax: 58, Fmin: 44, sMax: 2.1, minHW: d.ask === "predict" ? MCQW : 0 });
    const Wd = HTO.group(sc), TG = HTO.group(Wd); TG.style.transformOrigin = "0 0"; K.setXY(TG, LY.tx, LY.ty);
    const T = HTOS.table(TG, P, LY.L, sc), M = T.M;
    const W1 = HTOI.hsum(Wd, { x: LY.sx, y: LY.ys[0], F: LY.F, top: d.a, bot: d.b, op: "−", ans: start === "done" ? ans : null, tag: "घटाव", tagCls: "pvi-tag-sub",
                               slots: start === "done" ? [] : ["q"] });
    const V = HTOI.hsum(Wd, { x: LY.sx, y: LY.ys[1], F: LY.F, op: "+", empty: true, tag: "जाँच", tagCls: "pvi-tag-chk", slots: ["q"] });
    [T.el].concat(W1.all(), V.all()).forEach(e => e.classList.add("pv-hide"));
    HTOS.intro(Wd, A, LY.box.top);   // (guided: shown smaller under the open band, it grows as the band closes - File2)
    const showTable = ()=> K.showTable({ el: T.el });

    let wrongs = 0;
    const miss = ()=>{ wrongs++; C.late = true; };

    /* ---------- 0 (T1) the story: Rohan's warehouse ---------- */
    async function story(){
      const S = HTOI_warehouse(sc, A);
      await cueIf("story1", [[.01, ()=> S.show()], [at("story1", "truck", .3), ()=> S.truckIn()]]);
      C.guard(); await C.wait(200);
      let loading = null;
      await cueIf("story2", [[at("story2", "n245", .2), ()=> S.sign(d.a)], [at("story2", "n123", .55), ()=>{ loading = S.load(5).then(()=> S.paint()); }]]);
      if(!loading) loading = S.load(5).then(()=> S.paint());
      await loading; C.guard(); await C.wait(700);
      await S.out(); C.guard();
    }

    /* ---------- 1 the subtraction ---------- */
    /* (T2) already solved: the finished take-away (the taken blocks grey, the opened ten ringed), 362 − 145 = 217 (217 green) */
    async function doneSub(){
      showTable(); P.steps.forEach(st =>{ if(st.lend) T.ringOn[st.k] = true; });
      T.put(d.a); T.finished(); P.steps.forEach(st =>{ if(st.lend) T.ring(st.k, true); });
      W1.show(); W1.q.classList.add("pvs-done");
      await cueIf("intro", [[at("intro", "a", .3), ()=> HTOI.rowOn(W1.a)], [at("intro", "b", .5), ()=>{ HTOI.rowOn(W1.a, false); HTOI.rowOn(W1.b); }],
                            [at("intro", "q", .8), ()=>{ HTOI.rowOn(W1.b, false); HTOI.rowOn(W1.q); }], [.995, ()=> HTOI.rowOn(W1.q, false)]]);
      [W1.a, W1.b, W1.q].forEach(e => HTOI.rowOn(e, false));
    }
    /* the table, its blocks and the first number as they are said; the sign, the second number and the answer boxes */
    async function setUp(){
      let filling = null;
      const tbl = ()=>{ if(T.el.classList.contains("pv-hide")){ showTable(); filling = M.fill(d.a, 55); } };
      await cueIf("intro", [[at("intro", "table", .05), tbl], [at("intro", "a", .4), ()=>{ tbl(); W1.show("a"); HTOI.rowOn(W1.a); }],
                            [at("intro", "sign", 2), ()=>{ HTOI.rowOn(W1.a, false); W1.show("b"); W1.b.classList.add("pv-hide"); }],
                            [at("intro", "b", 2), ()=>{ W1.show("b"); HTOI.rowOn(W1.b); }], [at("intro", "q", 2), ()=> W1.show("q")], [.995, ()=>{ HTOI.rowOn(W1.a, false); HTOI.rowOn(W1.b, false); }]]);
      tbl(); await filling; C.guard(); W1.show("a");
      if(C.has("sub")) await cueIf("sub", [[at("sub", "sign", .02), ()=>{ W1.show("b"); W1.b.classList.add("pv-hide"); }], [at("sub", "b", .3), ()=>{ W1.show("b"); HTOI.rowOn(W1.b); }],
                                            [at("sub", "q", .8), ()=> W1.show("q")], [.995, ()=> HTOI.rowOn(W1.b, false)]]);
      W1.show(); [W1.a, W1.b].forEach(e => HTOI.rowOn(e, false));
    }
    /* (T1, deck p3 step 4) the hand taps the blocks ONE BY ONE - 3 cubes, then 2 rods, then 1 flat turn grey - each column as the
       line names it; its digit goes in its box */
    async function handTake(){
      const Hd = K.hand(sc); let chain = Promise.resolve();
      const col = st => chain = chain.then(async ()=>{ const k = st.k; if(!C.alive()) return; T.light(k, true); W1.light(k);
          for(let j = 0; j < st.bot; j++){ const b = T.live(k).slice(-1)[0]; if(!b || !C.alive()) break;
            await Hd.tap(K.centre(b, sc)); if(!C.alive()) return; T.take(b); if(j === st.bot - 1) T.calm(k); await K.wait(170); }
          T.calm(k); await K.wait(160); W1.set("q", k, st.ans); W1.light(k, false); });
      await C.cue("take", P.steps.map((st, i)=> [at("take", st.k, [.02, .35, .68][i]), ()=> col(st)]));
      await chain; C.guard(); Hd.off(); setTimeout(()=> Hd.el.remove(), 400);
      KINDS.forEach(k =>{ if(!W1.box("q", k).classList.contains("pv-df")) W1.set("q", k, P.R[k]); });
    }
    /* (G1, deck p7) the child takes each column's blocks away, tapping one block at a time - no more than the line says; the hand
       on the column as its line starts */
    async function childTake(){
      for(const st of P.steps){ const k = st.k; W1.light(k);
        await cueIf("take_" + k, [[.04, ()=>{ T.light(k, true); const b = T.live(k).slice(-1)[0]; if(b) placeNudge(b); }]]);
        C.guard();
        await HTOI.tapBlocks(C, T, sc, k, st.bot, { mode: "take", role: "take_" + k,
          each: (b, n)=> GameBus.emit("pv_block_removed", { slide_id: slide.id, kind: k, count: n }) });
        C.guard(); W1.set("q", k, st.ans); W1.light(k, false); await C.wait(260); }
    }
    async function doSub(){
      await setUp(); C.guard();
      if(!tut){ await HTOS.closeBand(C, Wd); C.guard(); }
      if(mode === "tut") await handTake(); else await childTake();
      C.guard();
      /* (deck p3 step 5 / p7) "बचे …": the boxes join into ONE card; what is left beats */
      await cueIf("left", [[.05, ()=>{ W1.merge("q"); KINDS.forEach(k => T.beat(k, 60)); }]]);
      W1.merge("q");
    }

    /* ---------- 2 the check under it: what is left + what was taken ---------- */
    async function backRows(role){
      let p1 = null, p2 = null;
      await cueIf(role, [[.02, ()=> V.show("a")],
        [at(role, "q", .3), ()=>{ HTOI.rowOn(W1.q); p1 = HTOI.copyRow(Wd, W1, "q", V, "a", ans); }],
        [at(role, "b", .66), ()=>{ HTOI.rowOn(W1.q, false); HTOI.rowOn(W1.b); HTOI.greyPulse(T, true);
                                   p2 = HTOI.copyRow(Wd, W1, "b", V, "b", d.b).then(()=>{ V.show("b"); V.show("q"); }); }]]);
      await p1; await p2; C.guard();
      V.show(); HTOI.greyPulse(T, false); HTOI.rowOn(W1.q, false); HTOI.rowOn(W1.b, false);
      if(!V.box("a", "o").querySelector(".pvs-v")) V.setNum("a", ans);
      if(!V.box("b", "o").querySelector(".pvs-v")) V.setNum("b", d.b);
    }
    /* a column's grey blocks coloured again, one after another */
    const reviveCol = async (k, step)=>{ const G = M.list[k].filter(b => b._gone);
      for(const b of G){ if(!C.alive()) return; HTOI.revive(T, sc, b); await K.wait(step || 120); } };
    let chain = Promise.resolve();
    const queue = fn =>{ chain = chain.then(()=> C.alive() ? fn() : null).catch(e =>{ if(e !== C.STOP) console.error(e); }); return chain; };
    /* (tutorial) column by column the line names the two digits: the grey blocks come back, the digit is written; a carry: the ten
       joins into one of the next column (deck p6: "Ten cubes join into ONE rod"), its 1 over the next column, gone once that column
       is added */
    async function addCol(s){
      const k = s.k, role = "add_" + k;
      T.light(k, true); V.light(k);
      await cueIf(role, [[at(role, "back", .3), ()=> queue(()=> reviveCol(k))], [at(role, "carry", 2), ()=> V.say("a", k)],
                         [at(role, "sum", .85), ()=>{ if(!s.cout) V.set("q", k, s.digit); }]]);
      await chain; C.guard();
      if(s.cout){ const r2 = "carry_" + k;
        T.light(k, false);
        await cueIf(r2, [[at(r2, "join", .04), ()=> queue(()=> HTOI.joinTen(T, sc, k))], [at(r2, "digit", .6), ()=> V.set("q", k, s.digit)],
                         [at(r2, "mark", .78), ()=> V.carry(HTOI.NEXT[k])]]);
        await chain; C.guard(); V.carry(HTOI.NEXT[k]); }
      if(!V.box("q", k).classList.contains("pv-df")) V.set("q", k, s.digit);
      if(s.cin) V.uncarry(k);
      T.light(k, false); T.calm(k); V.light(k, false);
      await C.wait(180);
    }
    /* (guided) the child puts each column back, one grey block a tap; the line adds it */
    async function tapBack(){
      for(const s of AP.steps){ const k = s.k;
        V.light(k);
        if(P.B[k]){
          await cueIf("tap_" + k, [[.05, ()=>{ HTOI.greyPulse(T, true, k); const b = M.list[k].filter(x => x._gone).slice(-1)[0]; if(b) placeNudge(b); }]]);
          C.guard();
          await HTOI.tapBlocks(C, T, sc, k, P.B[k], { mode: "back", role: "tap_" + k });
        }
        C.guard(); T.light(k, true);
        await cueIf("add_" + k, [[at("add_" + k, "sum", .82), ()=>{ if(!s.cout) V.set("q", k, s.digit); }]]);
        C.guard();
        if(!V.box("q", k).classList.contains("pv-df")) V.set("q", k, s.digit);
        T.light(k, false); T.calm(k); V.light(k, false);
      }
    }
    /* the check's answer: one card - it glows green with the first number it matches */
    async function match(){
      V.merge("q"); await C.wait(450);
      await cueIf("match", [[at("match", "n", .05), ()=>{ HTOI.glow(V.q, "ok"); HTOI.glow(W1.a, "ok"); KINDS.forEach(k => T.beat(k, 50)); }]]);
    }

    /* ---------- (G1) predict first ---------- */
    async function predict(){
      const hint1 = ()=> C.cue("hint1", [[.1, ()=> HTOI.greyPulse(T, true)], [.995, ()=> HTOI.greyPulse(T, false)]]);
      const hint2 = ()=> C.cue("hint2", [[.3, ()=>{ HTOI.rowOn(W1.a); K.repulse(W1.a); }], [.995, ()=> HTOI.rowOn(W1.a, false)]]);
      const R = { x: LY.sx + LY.S.HW / 2 - MCQW / 2, y: LY.ys[1] - HTOS.MCQ.h / 2 };
      const res = await HTOI.pick(C, { options: d.options, answer: d.a, y: R.y, x: Math.max(A.x0, Math.min(A.x1 - MCQW, R.x)), w: MCQW, par: Wd, key: "predict", say: "ask", cls: "pvs-mqrow",
        onWrong: miss,
        ladder: async (n, Mq)=>{ if(n === 1){ await hint1(); Mq.reask = hint1; } else if(n === 2){ await hint2(); Mq.reask = hint2; }
                                 else { Mq.lock(); const rv = ()=> C.cue("reveal", [[.4, ()=>{ HTOI.rowOn(W1.a); }], [.995, ()=> HTOI.rowOn(W1.a, false)]]); await rv(); Mq.reask = rv; } } });
      HTOI.rowOn(W1.a, false); HTOI.greyPulse(T, false);
      await C.wait(500);
      return res;
    }

    /* ---------- the page ---------- */
    K.run(C, async ()=>{
      await C.wait(200);
      if(d.story) await story();
      C.guard();
      if(start === "done") await doneSub(); else await doSub();
      C.guard();
      if(C.has("why")) await C.say("why");
      /* (deck p3 step 6) "अब सोचिए …": the grey (taken) blocks pulse */
      if(C.has("predict")){ await cueIf("predict", [[.12, ()=> HTOI.greyPulse(T, true)], [.995, ()=> HTOI.greyPulse(T, false)]]); HTOI.greyPulse(T, false); }
      if(d.ask === "predict"){ await predict(); C.guard(); await sayIf("yes"); }
      C.guard();
      await backRows("back"); C.guard();
      if(mode === "tut"){ for(const s of AP.steps){ await addCol(s); C.guard(); } }
      else await tapBack();
      C.guard();
      await match(); C.guard();
      if(mode === "tut"){
        if(C.has("rule")) await C.say("rule");
        GameBus.emit("hto_inv_demo_done", { slide_id: slide.id, a: d.a, b: d.b });
        await HTOI.clearNext(C, Wd, A, LY.box);
        setNavActive(true);
        return;
      }
      recordResult(slide, wrongs === 0);
      GameBus.emit("hto_inv_checked", { slide_id: slide.id, phase: slide.phase, first_try: wrongs === 0, latency_ms: Date.now() - state.slideStart });
      C.late = wrongs > 0; setSwMood("happy");
      try{ sfxCorrect(); confettiCannon(); }catch(e){}
      await C.say("correct");
      await C.wait(400);
      completeSlide(wrongs === 0);
    });
  }
};
