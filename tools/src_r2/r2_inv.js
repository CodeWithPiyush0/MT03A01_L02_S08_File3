/* ================================ HTO_INV: the godown - take away, then put back (T1, T3, G1) ================================
   (round 4, the user's 13 points) T1 / T3 (the tutorial): the two sentences side by side at the top, written straight on the card
   (point 1: no slip, no boxes; only what is said glows - no green, no «सही»), the table under them, and at the bottom the LANE:
   the godown's gate on the left (point 2), the truck comes in through it (the boom lifts, the camera follows - parallax), parks,
   leaves to the right, comes back FROM THE RIGHT facing left, and at the end drives out through the gate.
   T1 (story): inside the godown, the stock on its shelf; the truck comes in; the stock becomes the blocks; the hand loads 123
   (each block greys, its goods fly into the truck); the truck leaves; it comes back and unloads; 245 again. T3 (start "done"):
   362 − 145 = 217 done, the truck (145) drives off; it comes back, the check puts them back.
   G1 (guided; points 5, 8, 9, 11): the truck brings the CARD on its back (it stops, the card slides off and grows in the middle,
   the truck goes); the table comes and the card moves up; the child takes 215 away; the truck comes (from the right - the card
   moves aside for it) and takes the grey blocks' boxes, goes; it brings them back the same way; predict (the parcels at the
   bottom); the child puts each box back, a tap a block.
   data { a, b, mode tut|guided, start do|done, story, ask predict, options, bg, cues { role: { name: fraction } } } */
PVModules.HTO_INV = {
  mount(host, slide){
    const d = slide.data, K = PVK, sc = HTO.scene(host), C = K.ctx(slide, sc), KINDS = HTO.KINDS, { px, add, setXY } = K;
    const P = HTOS.plan(d.a, d.b), ans = d.a - d.b, AP = HTOI.addPlan(ans, d.b), CU = d.cues || {};
    const tut = !!host.closest(".tut-card"), mode = d.mode || (slide.phase === "tutorial" ? "tut" : "guided");
    const start = d.start || "do";
    sc.classList.add("g4-bare");
    state.ownsAudio = true; state.locked = false; setNavActive(false); pvReplay(C);
    if(tut) setSwMood("teach"); else { $("navBtn").style.display = "none"; setSwMood("point"); }
    const sayIf = role => C.has(role) ? C.say(role) : Promise.resolve();
    const cueIf = (role, cues)=> C.has(role) ? C.cue(role, cues) : Promise.resolve().then(()=> cues.forEach(c =>{ try{ c[1](); }catch(e){ console.error(e); } }));
    const at = (role, name, fb)=>{ const c = CU[role]; return c && c[name] != null ? c[name] : fb; };
    const cap = { h: Math.max(1, P.A.h, P.step("h").top + AP.step("t").cout), t: Math.max(1, P.A.t, P.step("t").top + AP.step("o").cout), o: Math.max(1, P.A.o, P.step("o").top) };
    const Wd = HTO.group(sc);
    let LY, T, M, TG, TK, LN = null, Cd = null, Bd = null, SB, W1, V, go = ()=> Promise.resolve(), room;
    const offs = {};

    if(tut){
      /* ---- the tutorial: sentences row (top) · table · lane (bottom) ---- */
      const A = HTOS.AREA.tutFull, CX0 = 62, CX1 = 1271, CY1 = 688, GX = 236;
      const tk = ART3.fit(300, 136), Z = tk.Z, floor = CY1 - 22, laneTop = floor - Z.TH - 14 - 30;
      let F = 56, HS = HTOI.hsumOf(F, false, true); const GAPS = 84;
      while(F > 36 && 2 * HS.HW + GAPS > A.w){ F -= 2; HS = HTOI.hsumOf(F, false, true); }
      const rowTop = A.y0 + 4, rowY = rowTop + HS.hup, rowBot = rowY + HS.hdown;
      const FT = G3K.fitTable({ cap, R: { x0: A.x0, x1: A.x1, y0: rowBot + 16, y1: laneTop - 14 }, A: {}, sMax: 2.2 });
      LY = Object.assign({}, FT, { F, HS, laneTop, floor, Z, tk, kx: Math.round((GX + 74 + CX1) / 2 - Z.TW / 2 + 40), ky: floor - Z.TH + 2 });
      TG = HTO.group(Wd); TG.style.transformOrigin = "0 0"; setXY(TG, LY.tx, LY.ty); TG.style.zIndex = 2;
      T = HTOS.table(TG, P, LY.L, sc); M = T.M;
      SB = add(Wd, "div", "g4-sent g3-layer"); setXY(SB, 0, 0);
      const x0 = A.cx - (2 * HS.HW + GAPS) / 2;
      W1 = HTOI.hsum(SB, { x: x0, y: rowY, F, top: d.a, bot: d.b, op: "−", ans: start === "done" ? ans : null, tag: "घटाव", tagCls: "pvi-tag-sub", tagLeft: true, slots: start === "done" ? [] : ["q"] });
      V = HTOI.hsum(SB, { x: x0 + HS.HW + GAPS, y: rowY, F, op: "+", empty: true, tag: "जाँच", tagCls: "pvi-tag-chk", tagLeft: true, slots: ["q"] });
      LN = ART4.lane(Wd, { x0: CX0, x1: CX1, y0: laneTop, floor, y1: CY1, gx: GX });
      TK = ART3.truck(Wd, { bw: tk.bw, bh: tk.bh, color: "orange" }); TK.place(LY.kx, LY.ky); TK.el.style.zIndex = 4;
      offs.L = -(LY.kx + Z.TW + 60); offs.R = 1333 - LY.kx + 60;
      LY.box = { top: rowTop - HS.hup + HS.hup, bot: LY.ty + LY.g.H };
    } else {
      /* ---- (round 6) guided (G1), full screen: THE CHECKING BOT bottom-left on the floor - it rolls in from the left and stays;
         the two sentences are on its screen, in digit cards; the table over it all across (smaller while the band is open,
         at its biggest once it has closed); the truck's spot and the power cells right of the bot ---- */
      sc.classList.remove("g4-bare"); sc.classList.add("r5c", "r6");
      /* (round 7) R7's Scanner bot, long and low (digits 44 px, File2's cards 62 tall); only its check line (line 2) has room for carries */
      Bd = R6.bot(Wd, { F: 44, cm: AP.steps.some(s => s.cout) ? 1 : -1 }); const PL = R6.plan(Bd), RT = PL.right; Bd.to(PL.bot.x, PL.bot.y, 1, 0);
      const tk = ART3.fit(Math.min(540, RT.x1 - RT.x0 - 40), Math.min(250, RT.y1 - RT.y0 - 16)), Z = tk.Z;   // (round 6) as big as its spot right of the bot
      const FT = G3K.fitTable({ cap, R: PL.table, A: {}, sMax: 1.9 });
      LY = Object.assign({}, FT, { Z, tk, PL, cells: RT });
      TG = HTO.group(Wd); TG.style.transformOrigin = "0 0"; TG.style.zIndex = 2;
      T = HTOS.table(TG, P, LY.L, sc); M = T.M;
      SB = Bd.board;
      W1 = HTOI.hsum(SB, { x: Bd.lx, y: Bd.ly[0], F: Bd.F, card: true, top: d.a, bot: d.b, op: "−", ans: null, tag: "घटाव", tagCls: "pvi-tag-sub", tagLeft: true, slots: ["q"] });
      V = HTOI.hsum(SB, { x: Bd.lx, y: Bd.ly[1], F: Bd.F, card: true, op: "+", empty: true, tag: "जाँच", tagCls: "pvi-tag-chk", tagLeft: true, slots: ["q"] });
      Bd.L = [W1, V];   // (round 7) the scan: line 1's start against line 2's answer
      TK = ART3.truck(Wd, { bw: tk.bw, bh: tk.bh, color: "orange" }); TK.el.style.zIndex = 3;
      TK.place(Math.round(RT.cx - Z.TW / 2), Math.round(RT.y1 - Z.TH));
      /* the table: at its biggest in the room it has - under the open band, or all of it over the bot */
      go = (st, ms)=>{ const p = R6.fitIn(FT.g, document.body.classList.contains("band-mini") ? PL.table : PL.tableOpen); ms = ms == null ? 600 : ms;
        const moved = Math.abs((TG._x || 0) - p.x) > .5 || Math.abs((TG._y || 0) - p.y) > .5 || Math.abs((TG._s || 1) - p.s) > .001;
        if(ms && moved) try{ PVSFX.move(); }catch(e){}
        return ART4.to(TG, p.x, p.y, p.s, ms); };
      go(null, 0);
      offs.L = ()=> -(TK.x + Z.TW + 60); offs.R = ()=> 1333 - TK.x + 60;
    }
    const offL = ()=> typeof offs.L === "function" ? offs.L() : offs.L, offR = ()=> typeof offs.R === "function" ? offs.R() : offs.R;
    [T.el].concat(W1.all(), V.all()).forEach(e => e.classList.add("pv-hide"));
    C.syncT = T; C.syncV = W1;
    if(Cd) W1.all().forEach(e => e.classList.remove("pv-hide"));   /* (G1) the card comes with the take-away written on it */
    const showTable = ()=> K.showTable({ el: T.el });

    /* ---- the truck's moments ---- */
    let here = false;
    const hideTruck = ()=>{ TK.away(offL()); here = false; };
    /* (T) in through the gate: the boom lifts, the camera follows it in (the lane's parallax) */
    const enterGate = ms =>{ here = true; TK.face(false); setTimeout(()=>{ if(C.alive()) LN.lift(true); }, ms * .1);
      LN.pan(170, ms); return TK.driveIn(offL(), ms).then(()=>{ LN.lift(false); }); };
    /* (T) out through the gate (facing left) */
    const exitGate = ms =>{ setTimeout(()=>{ if(C.alive()) LN.lift(true); }, ms * .15); if(LN) LN.drift(-1, ms);
      return TK.driveOut(offL(), ms).then(()=>{ LN.lift(false); TK.away(offL()); here = false; }); };
    /* out to the right (facing right; a truck that faces left turns round first) */
    const driveOut = async ms =>{ if(TK.left){ await TK.turn(); }
      if(LN) LN.drift(1, ms || 1500); await TK.driveOut(offR(), ms || 1500); TK.away(offL()); here = false; };
    /* back from the right, facing left (point 2: "when truck return it should return from right") */
    const comeBack = ms =>{ here = true; TK.face(true); if(LN) LN.drift(-1, ms || 1800); return TK.drive(offR(), ms || 1800, 0); };
    if(start !== "done") hideTruck();
    const VAL = { h: 100, t: 10, o: 1 };
    const load = b => G3K.fly(Wd, TG, b, TK, "load").then(()=> TK.count((TK.n || 0) + VAL[b._kind]));
    const bulk = async (list, dir, step)=>{ for(const b of list){ if(!C.alive()) return;
        if(dir === "load") load(b); else { G3K.fly(Wd, TG, b, TK, "unload", 520).then(()=>{ b.classList.add("g3-due"); }); TK.count(Math.max(0, (TK.n || 0) - VAL[b._kind])); }
        await K.wait(step || 140); } await K.wait(700); };
    /* (G1) a trip: the truck comes from the right into its place beside the card (the card and table make room first) */
    const tripIn = async ()=>{ await go("truck"); C.guard(); await comeBack(1700); C.guard(); TK.honk(); };
    const tripOut = async ()=>{ await driveOut(1400); C.guard(); await go("table"); };

    let wrongs = 0;
    const miss = ()=>{ wrongs++; C.late = true; };

    /* ---------- 0 (T1) the story ---------- */
    let SCN = null;
    async function story(){
      hideTruck(); W1.hide(); V.hide();
      SCN = G3K.story4(Wd, LY, T, d.a);
      let drive = null;
      await cueIf("story1", [[at("story1", "truck", .3), ()=>{ TK.count(0); drive = enterGate(2800); }]]);
      if(!drive){ TK.count(0); drive = enterGate(2800); }
      await drive; C.guard(); TK.honk();
      await cueIf("story2", [[at("story2", "n245", .2), ()=> SCN.hopAll()], [at("story2", "n123", .6), ()=> TK.happy()]]);
      C.guard();
      M.put(d.a); T.all().forEach(b => b.style.opacity = "0");
      const name = k =>{ SCN.morph(k); T.light(k, true); setTimeout(()=>{ if(C.alive()) T.light(k, false); }, 1400); };
      await cueIf("blocks", [[at("blocks", "go", .12), ()=>{ SCN.wallOut(); showTable(); }],
                             [at("blocks", "h", .38), ()=> name("h")], [at("blocks", "t", .62), ()=> name("t")], [at("blocks", "o", .85), ()=> name("o")]]);
      C.guard();
      KINDS.forEach(k =>{ if(M.list[k][0] && M.list[k][0].style.opacity === "0") SCN.morph(k); T.light(k, false); });
      await C.wait(500);
      SCN.goods.forEach(g => g.remove());
    }

    /* ---------- 1 the take-away ---------- */
    /* (T3) already done: the taken blocks grey, 362 − 145 = 217 written; the truck (145) drives off to the right */
    async function doneSub(){
      showTable(); P.steps.forEach(st =>{ if(st.lend) T.ringOn[st.k] = true; });
      T.put(d.a); T.finished(); P.steps.forEach(st =>{ if(st.lend) T.ring(st.k, true); });
      W1.show();
      here = true; TK.count(d.b);
      let gone = null;
      await cueIf("intro", [[at("intro", "b", .5), ()=>{ TK.honk(); HTOI.greyPulse(T, true); gone = C.wait(700).then(()=> driveOut(1500)); }],
                            [at("intro", "q", .8), ()=> HTOI.greyPulse(T, false)]]);
      HTOI.greyPulse(T, false);
      if(!gone) gone = driveOut(1500); await gone; TK.count(null);
    }
    /* the table (G1: it comes as the line says the number; T1: it is there from the story) and the take-away sentence */
    async function setUp(){
      let filling = null;
      const tbl = ()=>{ if(T.el.classList.contains("pv-hide")){ if(Cd) go("table"); showTable(); filling = M.fill(d.a, 55); } };
      if(Cd) W1.show();
      await cueIf("intro", [[at("intro", "table", .04), tbl], [at("intro", "a", .3), ()=>{ tbl(); W1.show("a"); }],
                            [at("intro", "b", 2), ()=> W1.show("b")], [at("intro", "q", 2), ()=> W1.show("q")]]);
      tbl(); await filling; C.guard(); W1.show("a");
      if(C.has("sub")) await cueIf("sub", [[at("sub", "b", .2), ()=> W1.show("b")], [at("sub", "q", .6), ()=> W1.show("q")]]);
      W1.show();
    }
    /* (T1) the hand taps the blocks ONE BY ONE - 3 cubes, then 2 rods, then 1 flat - each column as the line names it; each block
       greys and its goods fly into the truck; the column's digit is written */
    async function handTake(){
      const Hd = K.hand(sc); let chain = Promise.resolve();
      const col = st => chain = chain.then(async ()=>{ const k = st.k; if(!C.alive()) return; T.light(k, true);
          for(let j = 0; j < st.bot; j++){ const b = T.live(k).slice(-1)[0]; if(!b || !C.alive()) break;
            await Hd.tap(K.centre(b, sc)); if(!C.alive()) return; T.take(b); load(b); if(j === st.bot - 1) T.calm(k); await K.wait(200); }
          T.calm(k); await K.wait(260); W1.set("q", k, st.ans); });
      await C.cue("take", P.steps.map((st, i)=> [at("take", st.k, [.02, .35, .68][i]), ()=> col(st)]));
      await chain; C.guard(); Hd.off(); setTimeout(()=> Hd.el.remove(), 400);
      KINDS.forEach(k =>{ if(!W1.box("q", k).classList.contains("pv-df")) W1.set("q", k, P.R[k]); });
    }
    /* (G1) the child takes each column away, one block a tap - no more than the line says; no truck meanwhile */
    async function childTake(){
      for(const st of P.steps){ const k = st.k;
        /* (round 6) only the blocks to take pulse - not the whole column (File1 / File2) */
        await cueIf("take_" + k, [[.04, ()=>{ const L = T.live(k); T.only = { k, list: L.slice(-st.bot) }; T.light(k, true); const b = L.slice(-1)[0]; if(b) placeNudge(b); }]]);
        C.guard();
        await HTOI.tapBlocks(C, T, sc, k, st.bot, { mode: "take", role: "take_" + k,
          each: (b, n)=>{ GameBus.emit("pv_block_removed", { slide_id: slide.id, kind: k, count: n }); } });
        C.guard(); W1.set("q", k, st.ans); await C.wait(260); }
    }
    async function doSub(){
      await setUp(); C.guard();
      if(!tut){ await HTOS.closeBand(C, Wd); C.guard(); await go("table", 500); C.guard(); }
      if(mode === "tut") await handTake(); else await childTake();
      C.guard();
      /* (G1) the truck comes for the grey blocks' boxes (from the right; the card moves aside for it) */
      if(mode !== "tut"){ TK.count(0); await tripIn(); await bulk(T.taken(), "load", 150); C.guard(); }
      /* "ट्रक चल पड़ा! … बचे …": the truck leaves; the answer's boxes join into ONE number; what is left beats */
      let gone = null;
      await cueIf("left", [[.03, ()=>{ W1.merge("q"); TK.honk(); gone = C.wait(380).then(()=> mode === "tut" ? driveOut(1500) : tripOut()); }],
                           [at("left", "n", .55), ()=> KINDS.forEach(k => T.beat(k, 60))]]);
      W1.merge("q"); if(!gone) gone = mode === "tut" ? driveOut(1500) : tripOut(); await gone; C.guard();
    }

    /* ---------- 2 the check (the second sentence): what is left + what was taken ---------- */
    async function backRows(role){
      if(Cd && Cd.n < 2){ Cd.lines(2, 450); await go(null, 450); C.guard(); }
      C.syncV = V;
      let p1 = null, p2 = null;
      await cueIf(role, [[.02, ()=> V.show("a")],
        /* (round 7) on the bot the lines slide to their places as line 2 comes: a copy waits for that slide to end */
        [at(role, "q", .3), ()=>{ p1 = R6.settled(Bd).then(()=> C.alive() ? HTOI.copyRow(SB, W1, "q", V, "a", ans) : null); }],
        [at(role, "b", .66), ()=>{ HTOI.greyPulse(T, true); p2 = R6.settled(Bd).then(()=> C.alive() ? HTOI.copyRow(SB, W1, "b", V, "b", d.b) : null).then(()=>{ if(C.alive()){ V.show("b"); V.show("q"); } }); }]]);
      await p1; await p2; C.guard();
      V.show(); HTOI.greyPulse(T, false);
      if(!V.box("a", "o").querySelector(".pvs-v")) V.setNum("a", ans);
      if(!V.box("b", "o").querySelector(".pvs-v")) V.setNum("b", d.b);
    }
    /* unloading: a box flies from the truck and the grey block it lands on is coloured again */
    const unload = b =>{ TK.count(Math.max(0, (TK.n || 0) - VAL[b._kind])); return G3K.fly(Wd, TG, b, TK, "unload", 560).then(()=> HTOI.revive(T, sc, b)); };
    const reviveCol = async (k, step)=>{ const G = M.list[k].filter(b => b._gone);
      for(const b of G){ if(!C.alive()) return; unload(b); await K.wait(step || 170); } await K.wait(600); };
    let chain = Promise.resolve();
    const queue = fn =>{ chain = chain.then(()=> C.alive() ? fn() : null).catch(e =>{ if(e !== C.STOP) console.error(e); }); return chain; };
    /* (tutorial) column by column: the line names the two digits, the boxes come back (unloaded), the digit is written; a carry:
       ten ones tie into one ten, which goes to the tens (they make room first), its 1 over the next column */
    async function addCol(s){
      const k = s.k, role = "add_" + k;
      T.light(k, true);
      await cueIf(role, [[at(role, "back", .3), ()=> queue(()=> reviveCol(k))], [at(role, "sum", .85), ()=>{ if(!s.cout) V.set("q", k, s.digit); }]]);
      await chain; C.guard();
      if(s.cout){ const r2 = "carry_" + k;
        T.light(k, false);
        await cueIf(r2, [[at(r2, "join", .04), ()=> queue(()=> HTOI.joinTen(T, sc, k))], [at(r2, "mark", .5), ()=> V.carry(HTOI.NEXT[k])],
                         [at(r2, "digit", .8), ()=> V.set("q", k, s.digit)]]);
        await chain; C.guard(); V.carry(HTOI.NEXT[k]); }
      if(!V.box("q", k).classList.contains("pv-df")) V.set("q", k, s.digit);
      if(s.cin) V.uncarry(k);
      T.light(k, false); T.calm(k);
      await C.wait(180);
    }
    /* (guided) the child unloads each column, one grey block a tap */
    async function tapBack(){
      for(const s of AP.steps){ const k = s.k;
        if(P.B[k]){
          await cueIf("tap_" + k, [[.05, ()=>{ HTOI.greyPulse(T, true, k); const b = M.list[k].filter(x => x._gone).slice(-1)[0]; if(b) placeNudge(b); }]]);
          C.guard();
          await HTOI.tapBlocks(C, T, sc, k, P.B[k], { mode: "back", role: "tap_" + k, each: b => b.classList.remove("g3-due") });
          await C.wait(560);
        }
        C.guard(); T.light(k, true);
        await cueIf("add_" + k, [[at("add_" + k, "sum", .82), ()=>{ if(!s.cout) V.set("q", k, s.digit); }]]);
        C.guard();
        if(!V.box("q", k).classList.contains("pv-df")) V.set("q", k, s.digit);
        T.light(k, false); T.calm(k);
      }
    }
    /* the check's answer: one number - the line says it, it lights with the first number it matches (no stamp, no green) */
    /* (round 6: "at last the bot will scan") G1: the bot scans - (round 7) beam rays from its lens to the start (line 1) and the
       check's answer (line 2), place by place, WHILE the line says the number ("फिर से चार सौ सैंतीस!"); then every mark goes */
    async function match(){
      V.uncarry(); V.merge("q"); await C.wait(450);
      let scn = null; const scanNow = ()=>{ if(Bd && !scn) scn = R6.scan(C, Bd, d.a, AP.total); };
      await cueIf("match", [[at("match", "n", .05), ()=>{ KINDS.forEach(k => T.beat(k, 50)); if(here) TK.happy(); scanNow(); }]]);
      scanNow(); if(scn) await scn; C.guard();
      if(Bd){ await R6.unscan(C, Bd); C.guard(); }
    }

    /* ---------- (G1) predict: the boxes are back (they wait on the grey blocks); (round 6) the power cells come right of the bot ---------- */
    async function predict(){
      const hint1 = ()=> C.cue("hint1", [[.1, ()=> HTOI.greyPulse(T, true)], [.995, ()=> HTOI.greyPulse(T, false)]]);
      const hint2 = ()=> C.cue("hint2", [[.3, ()=> K.repulse(W1.a)]]);
      const R = LY.cells, F = 62;   // (round 7) the chips' numbers 62 px (File2's options: 56)
      const res = await R6.pick(C, { Bd, F, options: d.options, answer: d.a, x: R.x0, y: Math.round(R.cy - R6.cellH(F) / 2), w: R.x1 - R.x0, par: Wd, key: "predict", say: "ask",
        onWrong: ()=>{ miss(); },
        onRight: async ()=>{},
        ladder: async (n, Mq)=>{ if(n === 1){ await hint1(); Mq.reask = hint1; } else if(n === 2){ await hint2(); Mq.reask = hint2; }
                                 else { Mq.lock(); const rv = ()=> C.say("reveal"); await rv(); Mq.reask = rv; } } });
      HTOI.greyPulse(T, false);
      await C.wait(400); C.guard();
      return res;
    }

    /* ---------- the page ---------- */
    K.run(C, async ()=>{
      await C.wait(200);
      /* (round 6) G1: the checking bot rolls in from the left - its screen empty; the sentence comes as the line says it */
      if(Bd){ await R6.rollIn(C, Bd); C.guard(); }
      if(Cd){
        /* (G1) the truck brings the card: it drives to the middle with it on its back, the card slides off and grows there */
        const R0 = LY.at("card"), Zz = LY.Z;
        TK.away(-(A0().cx + Zz.TW + 60));
        await G3K.deliver(C, Wd, TK, Cd, { x: A0().cx - Zz.TW / 2, y: Math.min(A0().y1 - Zz.TH - 6, R0.card.y + Cd.h(1) * R0.cs + 40) }, { x: R0.card.x, y: R0.card.y, s: R0.cs }, -(A0().cx + Zz.TW / 2 + 60));
        C.guard();
        await driveOut(1300); C.guard();
      }
      if(d.story) await story();
      else if(start !== "done") hideTruck();
      C.guard();
      if(start === "done") await doneSub(); else await doSub();
      C.guard();
      if(C.has("why")) await C.say("why");
      /* (T1) "अब सोचिए …": the truck is away; the grey (taken) blocks pulse */
      if(C.has("predict")){ await cueIf("predict", [[.12, ()=> HTOI.greyPulse(T, true)], [.995, ()=> HTOI.greyPulse(T, false)]]); HTOI.greyPulse(T, false); }
      if(d.ask === "predict"){
        /* (G1) the truck brings the boxes back: they fly onto the grey blocks and wait there; it goes; then the question */
        TK.count(d.b); await tripIn(); C.guard(); await bulk(T.taken(), "unload", 150); C.guard();
        TK.count(0); await tripOut(); C.guard(); TK.count(null);
        await predict(); C.guard(); await sayIf("yes");
      }
      C.guard();
      /* (T1, T3) the truck comes back FROM THE RIGHT (with what it took) as "ट्रक वापस आ गया" / "वापस रखते हैं" starts */
      if(mode === "tut"){ TK.count(d.b); await comeBack(1900); TK.honk(); C.guard(); }
      await backRows("back"); C.guard();
      if(mode === "tut"){ for(const s of AP.steps){ await addCol(s); C.guard(); } }
      else await tapBack();
      C.guard();
      await match(); C.guard();
      if(mode === "tut"){
        /* the truck, empty, drives out through the gate as the rule starts (the end of the story); the lane goes */
        let off = null; if(here){ TK.count(null); off = C.wait(500).then(()=> exitGate(2000)); }
        if(C.has("rule")) await C.say("rule");
        if(off) await off;
        if(LN && !K.reduce()) await Promise.all(LN.els.map(e => e.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 500, fill: "forwards" }).finished.catch(()=>{})));
        if(LN) LN.hide();
        GameBus.emit("hto_inv_demo_done", { slide_id: slide.id, a: d.a, b: d.b });
        await HTOI.clearNext(C, Wd, HTOS.AREA.tutFull, LY.box);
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
    function A0(){ return room ? room() : HTOS.AREA.main; }
  }
};
