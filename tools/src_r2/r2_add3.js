/* ================================ HTO_ADD3: add, predict, check by taking away (G2) ================================
   (round 3) ONE table split by a dashed line: the godown's own boxes (325) as blocks in its top half, the truck's 218 as goods in
   its bottom half. Add column by column from इकाई: each tap unpacks ONE of the truck's goods into its block (point 14 / B22); when
   a column's goods are all in, its line goes and its blocks close up; ten ones (5 + 8) are ringed - a tap ties them into a ten.
   Predict, then check: 543 − 218, the child takes away (opening a ten first); 325 is left, as before.
   (round 4, points 5, 8, 9, 11, 12) no slip and no bay: the truck brings THE CARD (325 + 218 = ?) on its back AND its 218 boxes, in
   one trip - it stops beside the card's place, the card slides off, the table comes under it, the boxes come off the truck into
   the bottom half, the truck goes (right) and the card moves over the table. Everything stands centred; a new thing moves the
   others. The parcels come UNDER the table. At the end the truck comes back FROM THE RIGHT for the taken boxes, turns and goes.
   Bare digits on the card; only what is said glows (no ink, no green).
   data { a, b, options, bg, cues } */
PVModules.HTO_ADD3 = {
  mount(host, slide){
    const d = slide.data, K = PVK, sc = HTO.scene(host), C = K.ctx(slide, sc), { px, add, setXY, pop } = K, KINDS = HTO.KINDS, CU = d.cues || {};
    const sum = d.a + d.b, AP = HTOI.addPlan(d.a, d.b), P3 = HTOS.plan(sum, d.b);
    sc.classList.add("g4-bare");
    state.ownsAudio = true; state.locked = false; setNavActive(false); pvReplay(C); $("navBtn").style.display = "none"; setSwMood("point");
    const cueIf = (role, cues)=> C.has(role) ? C.cue(role, cues) : Promise.resolve().then(()=> cues.forEach(c =>{ try{ c[1](); }catch(e){ console.error(e); } }));
    const sayIf = role => C.has(role) ? C.say(role) : Promise.resolve();
    const at = (role, name, fb)=>{ const c = CU[role]; return c && c[name] != null ? c[name] : fb; };

    /* ---- (round 6) the places, full screen: THE CHECKING BOT bottom-left on the floor (it rolls in from the left and stays; the
       sentences on its screen, in digit cards), the table over it all across (smaller while the band is open), the truck's spot
       and the power cells right of the bot ---- */
    const A = HTOS.AREA.main, S1 = HTOI.split(d.a), S2 = HTOI.split(d.b);
    const cap = { h: Math.max(1, S1.h + S2.h, P3.A.h), t: Math.max(6, S1.t + S2.t + 1, P3.A.t), o: Math.max(1, S1.o + S2.o, P3.step("o").top, 13) };
    const Wd = HTO.group(sc);
    sc.classList.remove("g4-bare"); sc.classList.add("r5c", "r6");
    /* (round 7) R7's Scanner bot, long and low (digits 44 px); only the addition (line 1) carries - it alone has room over it */
    const Bd = R6.bot(Wd, { F: 44, cm: AP.steps.some(s => s.cout) ? 0 : -1 }), PL = R6.plan(Bd), RT = PL.right, B = Bd.board; Bd.to(PL.bot.x, PL.bot.y, 1, 0);
    const tk = ART3.fit(Math.min(540, RT.x1 - RT.x0 - 40), Math.min(250, RT.y1 - RT.y0 - 16)), Z = tk.Z;   // (round 6) as big as its spot right of the bot
    const FT = G3K.fitTable({ cap, R: PL.table, A: {}, sMax: 1.9, rows: [Math.ceil(cap.h / 2)], tRows2: true });
    const TG = HTO.group(Wd); TG.style.transformOrigin = "0 0"; TG.style.zIndex = 2;
    const TC = HTOS.table(TG, P3, FT.L, sc), M = TC.M, g = M.g, S = TC.S;
    const W1 = HTOI.hsum(B, { x: Bd.lx, y: Bd.ly[0], F: Bd.F, card: true, top: d.a, bot: d.b, op: "+", tag: "जोड़", tagCls: "pvi-tag-add", tagLeft: true, slots: ["q"] });
    const V = HTOI.hsum(B, { x: Bd.lx, y: Bd.ly[1], F: Bd.F, card: true, op: "−", empty: true, tag: "जाँच", tagCls: "pvi-tag-chk", tagLeft: true, slots: ["q"] });
    V.hide(); W1.hide(); TC.el.classList.add("pv-hide");
    Bd.L = [W1, V];   // (round 7) the scan: line 1's start against line 2's answer
    C.syncT = TC; C.syncV = W1;
    const TK = ART3.truck(Wd, { bw: tk.bw, bh: tk.bh, color: "blue" }); TK.el.style.zIndex = 3;
    TK.place(Math.round(RT.cx - Z.TW / 2), Math.round(RT.y1 - Z.TH));
    /* the table at its biggest in the room it has: under the open band, or all of it over the bot */
    const tableAt = ()=> R6.fitIn(FT.g, document.body.classList.contains("band-mini") ? PL.table : PL.tableOpen);
    const go = (st, ms)=>{ const p = tableAt(); ms = ms == null ? 600 : ms;
      const moved = Math.abs((TG._x || 0) - p.x) > .5 || Math.abs((TG._y || 0) - p.y) > .5 || Math.abs((TG._s || 1) - p.s) > .001;
      if(ms && moved) try{ PVSFX.move(); }catch(e){}
      return ART4.to(TG, p.x, p.y, p.s, ms); };
    go(null, 0);
    const offR = ()=> 1333 - TK.x + 60, offL = ()=> -(TK.x + Z.TW + 60);
    /* out to the right (a truck that faces left turns round first); back from the right, facing left (point 2 / 11) */
    const driveOut = async ms =>{ if(TK.left) await TK.turn(); await TK.driveOut(offR(), ms || 1400); TK.away(offL()); };
    const comeBack = ms =>{ TK.face(true); return TK.drive(offR(), ms || 1700, 0); };

    /* ---- the two halves: the godown's blocks in the top half, the truck's goods in the bottom half, a dashed line between ---- */
    const top0 = M.y + M.head + g.pad, hh = (g.inH - S.gap) / 2;
    function hslot(k, i, n, half){
      const y0 = top0 + (half ? hh + S.gap : 0), cw = M.colW[k] - 2 * g.pad;
      const w = k === "h" ? S.flatW : k === "t" ? S.rodW : S.G, h = k === "o" ? S.cH : S.rodH, gx = k === "h" ? S.gap : k === "t" ? S.rg : S.cg, gy = k === "o" ? S.cg : S.gap;
      const fit = Math.max(1, Math.floor((cw + gx) / (w + gx))), per = Math.max(1, Math.min(n, k === "o" ? Math.min(g.oRow, fit) : fit));
      const rows = Math.ceil(n / per), r = Math.floor(i / per), c = Math.min(per, n - r * per);
      const rh = rows > 1 ? Math.min(h + gy, (hh - h) / (rows - 1)) : 0, gh = (rows - 1) * rh + h, gw = (c - 1) * (w + gx) + w;
      return { x: M.colX[k] + (M.colW[k] - gw) / 2 + (i % per) * (w + gx), y: y0 + Math.max(0, (hh - gh) / 2) + r * rh };
    }
    /* until a column is joined, its blocks (the godown's, and a ten carried in) stand in the top half */
    const joined = {}, std = TC.slot;
    TC.slot = (k, i, n)=> joined[k] ? std(k, i, n) : hslot(k, i, n, 0);
    const DV = {};
    KINDS.forEach(k =>{ const e = add(TG, "i", "g3-split", "width:" + px(M.colW[k] - 16)); setXY(e, M.colX[k] + 8, top0 + hh + S.gap / 2 - 2); e.style.opacity = "0"; DV[k] = e; });
    /* the halves' names, left of the table when there is room */
    const T0 = R6.fitIn(FT.g, PL.table), roomTag = T0.x - A.x0 >= 96 && T0.x - 90 >= A.ex.x + 6;
    const tagGd = roomTag ? add(TG, "b", "g3-gd-tag g3-half-tag pv-hide") : null, tagTk = roomTag ? add(TG, "b", "g3-gd-tag g3-half-tag g3-tk-tag pv-hide") : null;
    if(roomTag){ tagGd.textContent = "गोदाम"; tagTk.textContent = "ट्रक"; setXY(tagGd, -90, top0 + hh / 2 - 18); setXY(tagTk, -90, top0 + hh + S.gap + hh / 2 - 18); }
    /* the truck's goods, in the bottom half (they come off the truck in the intro) */
    const GB = { h: [], t: [], o: [] };
    KINDS.forEach(k =>{ for(let j = 0; j < S2[k]; j++){ const p = hslot(k, j, S2[k], 1), s = TC.size(k);
      const e = ART3.good(TG, k, p.x, p.y, s.w, s.h); e.style.opacity = "0"; e.style.zIndex = 3; GB[k].push(e); } });
    const VAL = { h: 100, t: 10, o: 1 };

    let wrongs = 0;
    /* ① the godown's blocks, one by one into the top half */
    async function fillA(){ for(const k of KINDS) for(let i = 0; i < S1[k]; i++){ if(!C.alive()) return;
      const p = hslot(k, i, S1[k], 0), b = HTO.blk(TG, k, p.x, p.y, S); b._grp = "A"; M.list[k].push(b); pop(b); K.knock(); await K.wait(55); } }
    /* the truck's goods fly off it into the bottom half (its number counts down) */
    async function unloadGoods(){ const all = ["h", "t", "o"].flatMap(k => GB[k]);
      for(const e of all){ if(!C.alive()) return;
        const m = { x: TK.cargoX(.25 + Math.random() * .5), y: TK.y + 10 }, dx = m.x - (TG._x + e._x + e._w / 2), dy = m.y - (TG._y + e._y + e._h / 2);
        e.style.opacity = ""; TK.count(Math.max(0, (TK.n || 0) - VAL[e._kind])); try{ playSfxFile("tt_tray_fly", .3); }catch(er){}
        if(!K.reduce()) e.animate([{ translate: px(dx) + " " + px(dy), scale: ".55", opacity: .3 }, { translate: px(dx * .5) + " " + px(Math.min(dy, 0) - 80), scale: "1.05", opacity: 1, offset: .5 },
                                    { translate: "0 0", scale: "1", opacity: 1 }], { duration: 600, easing: "cubic-bezier(.4,.1,.4,1)" });
        await K.wait(170); }
      await K.wait(650); K.knock(); }

    /* ③ column k: each tap unpacks ONE of the truck's goods into its block; when the column's goods are all in, the line goes
       and the column's blocks close up into one group */
    function unpack(e){ const k = e._kind, b = HTO.blk(TG, k, e._x, e._y, S); b._grp = "B"; M.list[k].push(b);
      GB[k].splice(GB[k].indexOf(e), 1); e.classList.remove("g3-good-pulse"); try{ PVSFX.magic(); }catch(er){}
      if(!K.reduce()){ b.animate([{ opacity: 0, scale: ".7" }, { opacity: 1, scale: "1.1", offset: .6 }, { opacity: 1, scale: "1" }], { duration: 420, easing: "ease-out" });
        e.animate([{ opacity: 1, scale: "1" }, { opacity: 0, scale: "1.2" }], { duration: 340, easing: "ease-in", fill: "forwards" }).onfinish = ()=> e.remove(); } else e.remove();
      try{ const c = K.centre(b, sc); K.sparkles({ sc }, c.x, c.y, k === "o" ? 4 : 7); }catch(er){}
      return b; }
    const goodsPulse = (k, on)=> GB[k].forEach(e => e.classList.toggle("g3-good-pulse", !!on));
    function tapGoods(k, role){
      return new Promise(res =>{
        if(!GB[k].length){ res(); return; }
        let fin = false, lockT = 0;
        HTO.waiting(C, ()=> !fin, ()=> false);
        /* the truck's goods keep pulsing until each is tapped in (what to tap stays marked) */
        const I = HTOI.idle(C, { ok: ()=> !fin, cue: ()=> goodsPulse(k, true), uncue: ()=>{}, hand: ()=> GB[k][0] || null, ask: ()=> sayIf(role) });
        /* one tap layer over the column: the tap goes to the nearest of ALL its pieces (blocks and goods) - only a good acts */
        const x0 = M.colX[k], y0 = M.y + M.head, w = M.colW[k], h = M.H - M.head;
        const z = add(TG, "div", "pvs-bz pvi-zone pvs-bz-" + k, "width:" + px(w) + ";height:" + px(h)); setXY(z, x0, y0);
        const dist = (b, x, y)=> Math.hypot(Math.max(b._x - x, 0, x - b._x - b._w), Math.max(b._y - y, 0, y - b._y - b._h));
        z.addEventListener("click", ev =>{ ev.stopPropagation();
          if(!C.alive() || fin || lockT > performance.now() || !HTO.quiet()) return;
          const r = z.getBoundingClientRect(), x = x0 + (ev.clientX - r.left) * w / r.width, y = y0 + (ev.clientY - r.top) * h / r.height;
          let best = null, bd = 1e9; GB[k].concat(M.list[k]).forEach(b =>{ const dd = dist(b, x, y); if(dd < bd - .01){ bd = dd; best = b; } });
          if(!best || !GB[k].includes(best) || bd > Math.max(8, (48 - Math.min(best._w, best._h)) / 2)) return;
          lockT = performance.now() + 380; stopNudge(); I.stop();
          unpack(best); GameBus.emit("hto_add3_moved", { slide_id: slide.id, kind: k });
          if(!GB[k].length){ fin = true; I.off(); z.remove(); setTimeout(res, 420); return; }
          I.arm(); });
        goodsPulse(k, true); setTimeout(()=>{ if(C.alive() && !fin && GB[k][0]) placeNudge(GB[k][0]); }, 300); I.arm();
      });
    }
    async function joinCol(k){
      goodsPulse(k, false); DV[k].style.transition = "opacity .35s"; DV[k].style.opacity = "0";
      joined[k] = true; M.list[k].forEach(b => b._grp = null); TC.relayout(k, 460);
      try{ PVSFX.move(); }catch(e){} await K.wait(480); K.knock(); TC.beat(k, 40); await K.wait(300);
    }
    /* ten ones ringed: a tap on them ties them into one ten (the tens make room first) */
    function makeTen(k, role){
      return new Promise(res =>{
        let fin = false;
        TC.ringOn[k] = true; TC.relayout(k, 320); setTimeout(()=>{ if(C.alive()) TC.ring(k, true); }, 340);
        HTO.waiting(C, ()=> !fin, ()=> false);
        const ten = ()=> TC.live(k).slice(0, 10);
        const pulse = on => ten().forEach(b => b.classList.toggle("pulse", !!on));
        const I = HTOI.idle(C, { ok: ()=> !fin, cue: ()=> pulse(true), uncue: ()=> pulse(false), hand: ()=> ten()[0] || null, ask: ()=> sayIf(role) });
        const Z = HTOI.zone(TC, k, ()=> ten(), ()=>{
          if(!C.alive() || fin || !HTO.quiet()) return;
          fin = true; stopNudge(); I.off(); Z.off(); pulse(false);
          HTOI.joinTen(TC, sc, k).then(res); });
        setTimeout(()=>{ if(C.alive() && !fin) placeNudge(ten()[0]); }, 400); I.arm();
      });
    }
    /* (round 6: "not the entire column will pulse") a ten to open: just one rod pulses */
    const oneRod = from =>{ TC.only = { k: from, list: TC.live(from).slice(-1) }; };
    /* a ten opened by a tap on it (ONE rod breaks into ten ones) */
    function openTen(from, role){
      return new Promise(res =>{
        let fin = false;
        HTO.waiting(C, ()=> !fin, ()=> false);
        oneRod(from); TC.light(from, true);
        const I = HTOI.idle(C, { ok: ()=> !fin, cue: ()=>{ oneRod(from); TC.light(from, true); }, hand: ()=> TC.live(from).slice(-1)[0] || null, ask: ()=> sayIf(role) });
        const Z = HTOI.zone(TC, from, ()=> TC.live(from), b =>{
          if(!C.alive() || fin || !HTO.quiet()) return;
          fin = true; stopNudge(); I.off(); Z.off(); TC.calm(from); TC.only = null;
          GameBus.emit("pv_ten_opened", { slide_id: slide.id, from });
          TC.open(from, b).then(res); });
        setTimeout(()=>{ if(C.alive() && !fin){ const b = TC.live(from).slice(-1)[0]; if(b) placeNudge(b); } }, 300); I.arm();
      });
    }

    K.run(C, async ()=>{
      await C.wait(200);
      /* ① (round 6) the checking bot rolls in from the left (its screen empty); the truck comes from the right with its 218 boxes
         to its spot beside it */
      TK.count(d.b);
      await Promise.all([R6.rollIn(C, Bd), comeBack(1800)]); C.guard(); TK.honk();
      /* the table comes under the card with the godown's 325 (top half); the truck's boxes come off into the bottom half */
      let f1 = null, un = null;
      const godown = ()=>{ if(f1) return; K.showTable({ el: TC.el }); KINDS.forEach(k => DV[k].style.opacity = ""); if(tagGd) K.show(tagGd); W1.show("a"); f1 = fillA(); };
      const truckGoods = ()=>{ if(un) return; TK.honk(); if(tagTk) K.show(tagTk); W1.show("b"); W1.show("q"); un = (f1 || Promise.resolve()).then(()=> C.alive() ? unloadGoods() : null); };
      await cueIf("intro", [[at("intro", "a", .12), godown], [at("intro", "b", .5), truckGoods]]);
      godown(); await f1; truckGoods(); await un; C.guard(); W1.show();
      /* the truck, empty, goes; the band closes - the table grows over the bot */
      TK.count(null); await driveOut(1300); C.guard();
      await HTOS.closeBand(C, Wd); C.guard();
      await go("table", 550); C.guard();

      /* ② column by column from इकाई: the child unpacks the truck's goods, one a tap; the column joins */
      for(const s of AP.steps){ const k = s.k;
        W1.light(k);
        await cueIf("add_" + k, [[.05, ()=> goodsPulse(k, true)]]);
        C.guard();
        await tapGoods(k, "add_" + k); C.guard();
        await joinCol(k); C.guard();
        if(s.cout){
          await cueIf("make_" + k, [[.02, ()=> TC.beat(k, 40)]]); C.guard();
          await makeTen(k, "make_" + k); C.guard();
          W1.set("q", k, s.digit); W1.carry(HTOI.NEXT[k]);
        } else {
          await cueIf("sum_" + k, [[at("sum_" + k, "n", .4), ()=>{ W1.set("q", k, s.digit); TC.beat(k, 60); }]]);
          W1.set("q", k, s.digit);
        }
        if(s.cin) W1.uncarry(k);
        W1.light(k, false); TC.calm(k); await C.wait(200);
      }
      W1.uncarry(); W1.merge("q"); [tagGd, tagTk].forEach(e =>{ if(e) e.classList.add("pv-gone"); }); await C.wait(500); C.guard();

      /* ③ predict: (round 6) the power cells come right of the bot; the right one goes into it, it charges and wakes */
      const hint1 = ()=> C.cue("hint1", [[.1, ()=> K.repulse(W1.b)]]);
      const hint2 = ()=> C.cue("hint2", [[.3, ()=> K.repulse(W1.a)]]);
      const reveal = ()=> C.say("reveal");
      const CF = 62;   // (round 7) the chips' numbers 62 px (File2's options: 56)
      await R6.pick(C, { Bd, F: CF, options: d.options, answer: d.a, x: RT.x0, y: Math.round(RT.cy - R6.cellH(CF) / 2), w: RT.x1 - RT.x0, par: Wd, key: "predict", say: "ask",
        onWrong: ()=>{ wrongs++; C.late = true; },
        ladder: async (n, Mq)=>{ if(n === 1){ await hint1(); Mq.reask = hint1; } else if(n === 2){ await hint2(); Mq.reask = hint2; }
                                 else { Mq.lock(); await reveal(); Mq.reask = reveal; } } });
      await C.wait(450); C.guard();
      /* ④ the check: 543 − 218 on the same table - the card grows a line; the child takes them away (no truck meanwhile) */
      C.syncV = V;
      let p1 = null, p2 = null;
      await cueIf("take", [[.02, ()=> V.show("a")],
        /* (round 7) the lines slide to their places as line 2 comes: a copy waits for that slide to end */
        [at("take", "a", .3), ()=>{ p1 = R6.settled(Bd).then(()=> C.alive() ? HTOI.copyRow(B, W1, "q", V, "a", sum) : null); }],
        [at("take", "b", .62), ()=>{ p2 = R6.settled(Bd).then(()=> C.alive() ? HTOI.copyRow(B, W1, "b", V, "b", d.b) : null).then(()=>{ if(C.alive()){ V.show("b"); V.show("q"); } }); }]]);
      await p1; await p2; C.guard(); V.show();
      if(!V.box("a", "o").querySelector(".pvs-v")) V.setNum("a", sum);
      if(!V.box("b", "o").querySelector(".pvs-v")) V.setNum("b", d.b);
      for(const st of P3.steps){ const k = st.k;
        V.light(k);
        if(st.lend){
          await cueIf("open_" + k, [[.04, ()=> TC.amber(k)], [at("open_" + k, "open", .55), ()=>{ oneRod(st.from); TC.light(st.from, true); }]]); C.guard();
          await openTen(st.from, "open_" + k); C.guard(); await C.wait(250);
        }
        if(st.bot){
          await cueIf("rm_" + k, [[.04, ()=>{ const L = TC.live(k); TC.only = { k, list: L.slice(-st.bot) }; TC.light(k, true); const b = L.slice(-1)[0]; if(b) placeNudge(b); }]]); C.guard();
          await HTOI.tapBlocks(C, TC, sc, k, st.bot, { mode: "take", role: "rm_" + k,
            each: (b, n)=>{ GameBus.emit("pv_block_removed", { slide_id: slide.id, kind: k, count: n }); } });
          C.guard();
        }
        V.set("q", k, st.ans); V.light(k, false); await TC.left(k); C.guard();
      }
      /* (point 11) the truck comes back for its 218 - from the right, beside the card - loads the taken boxes, turns and goes */
      TK.count(0); await comeBack(1600); C.guard(); TK.honk();
      for(const b of TC.taken()){ if(!C.alive()) break; G3K.fly(Wd, TG, b, TK, "load").then(()=> TK.count((TK.n || 0) + VAL[b._kind])); await K.wait(150); }
      await C.wait(800); C.guard(); TK.honk(); await driveOut(1300); C.guard(); TK.count(null);
      /* the answer: one number - the line says it; what is left beats (no stamp, no ink, no green) */
      V.merge("q"); await C.wait(450);
      /* (round 6: "at last the bot will scan") (round 7) beam rays from its lens to the start (line 1) and the check's answer
         (line 2), place by place, WHILE the line says the number ("बचे तीन सौ पच्चीस ..."); then every mark goes */
      let scn = null; const scanNow = ()=>{ if(!scn) scn = R6.scan(C, Bd, d.a, sum - d.b); };
      await cueIf("match", [[at("match", "n", .05), ()=>{ KINDS.forEach(k => TC.beat(k, 50)); scanNow(); }]]);
      scanNow(); await scn; C.guard();
      await R6.unscan(C, Bd); C.guard();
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
