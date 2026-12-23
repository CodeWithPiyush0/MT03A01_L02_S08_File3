/* ================================ round 5 (2026-12-19): T1 and T3 in File2's way ================================
   After the playable prototype the user picked direction A: "go with File2's way for T1 to T3, but try to make the table and
   blocks as big as possible and when we tap on just one column and multiple blocks of that column goes away, does it follow
   the SME's ppt instruction? ... if not then we should be tapping on each block to remove" - then "Hand does every tap" and
   "Build into File3 now"; and "we need the number in cards like my file1 and file2".
   HTO_TUT5 (T1: 245 − 123, then put back · T3: 362 − 145 = 217, checked by adding) - the SME deck's slides 3 and 6:
     the place-value table FULL WIDTH on top, as big as the room lets it be (G3K.fitTable); under it ONE line «घटाव» and, for
     the check, line 2 «जाँच» under it - every number in File2's digit cards (HTOI.hsum card mode + r5.css: one card a digit,
     the digit in its place's colour, "?" cards dashed, the card said / worked yellow). Swiftie's hand takes away - and later
     puts back - each block ONE BY ONE (SME T1 step 4 "the hand taps ... one-by-one"; File2 rule B22: one tap = one item),
     in step with the voice; nothing is tappable for the child (a tutorial: watch, then →).
   (round 5b, 2026-12-22 - the user's points 1-4)
     1 T1 opens OUTSIDE: half of the godown on the right (its big open door), the truck comes from the left and drives in
       through the door, and we follow it in (the picture zooms through the doorway). INSIDE: a wooden rack against the wall
       holds the stock - heaps of 100 boxes, bundles of 10, single boxes - each in the very place its block will stand; on
       "चलिए, इन बॉक्स को ब्लॉक्स से समझते हैं" the rack turns into the place-value table (a bright sweep runs across it) and
       as each kind is named its goods turn into its blocks where they stand. No truck after that, so the lines after the
       story are the SME's own (no truck words). The last line lights its numbers as they are named: "बचे हुए" 122, "घटाए
       हुए" 123, "शुरू वाली संख्या" 245 - each only while it is said.
     2 nothing stays lit: a number / row lights only while the voice is on it.
     3 T3 speaks the SME's slide-6 lines (8 lines; the extra "why" line and the truck are gone).
     4 sounds: the truck's engine and horn, the doorway's whoosh, the rack's magic sweep, each tap of the hand, each digit
       written, the cards' flight, the match (R5SFX below - code-made WebAudio + the kit's own files; on the EAR-CHECK list).
   G1 keeps HTO_INV (r2_inv.js): nothing here touches it.
   data { a, b, start do|done, story, cues { role: { name: fraction } } } */

/* ---- (round 5b, point 4) the T pages' sounds: soft, short, under the voice (60% while a line plays, as File2's machine) ---- */
const R5SFX = (function(){
  const lo = ()=> (typeof isPlaying !== "undefined" && isPlaying) ? .6 : 1;
  const ok = ()=> !document.hidden && !(typeof GamePause !== "undefined" && GamePause.paused);
  function tone(f0, f1, at, len, vol, type){ const ac = _ac(); if(!ac || !ok()) return;
    const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + (at || 0);
    o.type = type || "sine"; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + len);
    g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol * lo(), t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + len);
    o.connect(g).connect(ac.destination); o.start(t); o.stop(t + len + .03); o.onended = ()=>{ o.disconnect(); g.disconnect(); }; }
  function noise(dur, f0, f1, vol, at, kind){ const ac = _ac(); if(!ac || !ok()) return;
    const t = ac.currentTime + (at || 0), n = Math.floor(ac.sampleRate * dur), buf = ac.createBuffer(1, n, ac.sampleRate), d = buf.getChannelData(0);
    for(let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = buf; f.type = kind || "bandpass"; f.Q.value = 1.1;
    f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol * lo(), t + dur * .25); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    s.connect(f).connect(g).connect(ac.destination); s.start(t); s.stop(t + dur + .02); s.onended = ()=>{ s.disconnect(); f.disconnect(); g.disconnect(); }; }
  const file = (n, v)=>{ try{ playSfxFile(n, v * lo()); }catch(e){} };
  const NOTE = [784, 988, 1175, 1319, 1568];
  return { tone, noise,
    /* the hand's press */
    tap(){ try{ PVSFX.tap(); }catch(e){} },
    /* the truck's engine: a low purr that swells, holds and dies away (ms) */
    engine(ms){ const ac = _ac(); if(!ac || !ok()) return; const t = ac.currentTime, d = Math.max(.4, ms / 1000), v = .05 * lo();
      const f = ac.createBiquadFilter(), g = ac.createGain(); f.type = "lowpass"; f.frequency.value = 340;
      g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + .25); g.gain.setValueAtTime(v, t + d * .7); g.gain.exponentialRampToValueAtTime(.0001, t + d);
      const os = [["sawtooth", 54], ["square", 27.5]].map(([ty, hz])=>{ const o = ac.createOscillator(); o.type = ty;
        o.frequency.setValueAtTime(hz, t); o.frequency.linearRampToValueAtTime(hz * 1.45, t + d * .45); o.frequency.linearRampToValueAtTime(hz * .9, t + d);
        o.connect(f); o.start(t); o.stop(t + d + .05); return o; });
      f.connect(g).connect(ac.destination); os[0].onended = ()=>{ os.forEach(o => o.disconnect()); f.disconnect(); g.disconnect(); }; },
    /* into the doorway: a whoosh and a falling hum */
    door(){ file("sfx_gate_whoosh", .6); tone(260, 90, 0, .55, .06); },
    /* the sign's "ting" */
    sign(){ tone(660, 990, 0, .12, .05); tone(990, 1320, .08, .2, .04); },
    /* the goods hop: a little boing for each kind */
    hop(i){ tone(220 + i * 60, 520 + i * 90, 0, .14, .07, "triangle"); },
    label(){ file("tt_panel_open", .4); },
    order(){ file("tt_bubble_pop", .5); tone(1175, 1175, .05, .3, .05); },
    /* the rack becomes the table: the kit's panel sound, a rising run of notes, a shimmer */
    sweep(){ file("tt_panel_open", .45); [523, 659, 784, 1047, 1319, 1568].forEach((f, i)=> tone(f, f * 1.01, .05 + i * .11, .3, .045)); noise(.9, 1800, 6400, .03, 0, "highpass"); },
    /* goods become blocks: the block kit's sparkle and a note (higher for each kind) */
    morph(i){ try{ PVSFX.magic(); }catch(e){} const f = [523, 659, 784][i] || 659; tone(f, f, .06, .4, .07); tone(f * 2, f * 2, .08, .25, .025); },
    show(){ try{ PVSFX.appear(); }catch(e){} },
    /* a digit written: a ping that climbs a step each time */
    write(i){ const f = NOTE[(i || 0) % NOTE.length]; tone(f * 1.5, f, 0, .08, .05); tone(f, f, .05, .3, .055); },
    fly(){ file("tt_tray_fly", .4); },
    /* a number lit with the voice */
    lit(){ tone(1568, 1568, 0, .25, .03); tone(2093, 2093, .06, .3, .022); },
    match(){ file("tt_correct_tap", .5); },
    /* (T2) two parts join into the whole */
    join(){ tone(392, 523, 0, .12, .07, "triangle"); tone(784, 784, .1, .35, .055); tone(1047, 1047, .18, .45, .045); },
    /* (T2) a part taken away / brought back */
    lift(){ tone(300, 900, 0, .3, .055); noise(.26, 900, 2600, .045); },
    back(){ tone(700, 320, 0, .14, .06, "triangle"); },
    crack(){ noise(.07, 3800, 1600, .14); tone(950, 380, 0, .09, .08, "triangle"); tone(1600, 1200, .03, .05, .035, "square"); },
    grow(){ tone(330, 990, 0, .7, .035); }
  };
})();

/* ---- (round 5, part 3 - 2026-12-22) T1's story pictures. The user: "I want the factory structure something like this" (a hand
   drawing: the truck on the left; on the right a tall plain block - the godown - running out past the card's right edge, its door
   at its bottom-left corner), "the truck will go inside the factory if needed use parallax effect", "the truck inside the
   factory feels small". Each piece is drawn here in code, in its own box (BOX, in the stage's px); a painted picture of the same
   name (codex.md: assets/codex/<name>.webp, listed in ASSET_SIZES by the build) takes the drawing's place in the same box.
   G: the outside's geometry, in the stage's px ---- */
const R5ART = (function(){
  const G = { X0: 62, Y0: 62, X1: 1271, Y1: 688, GL: 628,                  // the card's inside · the ground line (the wheels, the godown's foot)
              BX: 699, BY: 132, DX0: 709, DX1: 840, DY: 289,                // the godown's left wall and its top · its door (left jamb 699-709)
              SIGN: { x: 880, y: 178 },                                      // the sign's top-left (on the wall's open part)
              PAN: { far: 18, mid: 50, near: 120 } };                       // how far each layer slides as the camera follows the truck in
  G.DCX = (G.DX0 + G.DX1) / 2; G.DCY = (G.DY + G.GL) / 2;
  /* each piece's box (the camera starts 120 px to the left, so the near pieces run out past the card's left edge) */
  const BOX = { t1_sky: { x: -30, y: 0, w: 1400, h: 700 }, t1_hills: { x: -70, y: 380, w: 1460, h: 262 }, t1_road: { x: -130, y: 618, w: 1600, h: 132 },
                t1_godown: { x: 688, y: 112, w: 600, h: 532 } };
  const FLOOR = 470;                                                         // the inside picture's floor line (where the back wall meets the floor)
  const r1 = n => Math.round(n * 10) / 10;
  const has = n =>{ try{ return typeof PIC4 !== "undefined" && PIC4.has(n); }catch(e){ return false; } };
  const svg = (b, body)=> '<svg viewBox="0 0 ' + b.w + ' ' + b.h + '" width="' + b.w + '" height="' + b.h + '" aria-hidden="true">' + body + '</svg>';
  const img = n => '<img src="' + PIC4.url(n) + '" alt="" draggable="false" style="display:block;width:100%;height:100%">';
  /* a piece in its box: the painted picture if there is one, else the drawing */
  function piece(par, name, b, body){ const K = PVK, e = K.add(par, "div", "r5-pic", "width:" + K.px(b.w) + ";height:" + K.px(b.h)); K.setXY(e, b.x, b.y);
    e.dataset.pic = name; e.innerHTML = has(name) ? img(name) : svg(b, body); return e; }
  const cloud = (x, y, s)=> '<g fill="#fff" opacity=".92"><ellipse cx="' + x + '" cy="' + y + '" rx="' + r1(54 * s) + '" ry="' + r1(20 * s) + '"/><ellipse cx="' + r1(x - 22 * s) + '" cy="' + r1(y - 12 * s) + '" rx="' + r1(30 * s) + '" ry="' + r1(20 * s) + '"/><ellipse cx="' + r1(x + 18 * s) + '" cy="' + r1(y - 16 * s) + '" rx="' + r1(26 * s) + '" ry="' + r1(18 * s) + '"/></g>';
  /* the drawings, each in its own box's px */
  const D = {
    /* far: the sky, the sun, a few clouds (the godown hides the sky's right part) */
    t1_sky: ()=> '<defs><linearGradient id="r5sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#A9DBFF"/><stop offset="1" stop-color="#EAF7FF"/></linearGradient></defs>' +
      '<rect width="1400" height="700" fill="url(#r5sky)"/><circle cx="280" cy="150" r="42" fill="#FFE07A"/><circle cx="280" cy="150" r="58" fill="#FFE07A" opacity=".28"/>' +
      cloud(460, 120, .9) + cloud(630, 196, .7) + cloud(170, 262, .6) + cloud(930, 84, .75) + cloud(1260, 60, .6),
    /* mid: two soft rows of hills with a few round trees */
    t1_hills: ()=> '<path d="M0 120 Q130 70 270 104 T540 96 T820 84 T1100 100 T1400 88 L1460 92 V262 H0 Z" fill="#D3EBC8"/>' +
      '<path d="M0 182 Q170 132 350 168 T700 160 T1040 174 T1400 162 L1460 160 V262 H0 Z" fill="#B7DDA2"/>' +
      [[90, 170, 1], [210, 160, .8], [470, 158, .9], [610, 150, 1.1], [950, 170, .85], [1180, 158, 1]].map(([x, y, s])=>
        '<rect x="' + r1(x - 4 * s) + '" y="' + r1(y - 6) + '" width="' + r1(8 * s) + '" height="' + r1(26 * s) + '" fill="#8C6A47"/><circle cx="' + x + '" cy="' + r1(y - 18 * s) + '" r="' + r1(24 * s) + '" fill="#8FCB76"/><circle cx="' + r1(x - 10 * s) + '" cy="' + r1(y - 24 * s) + '" r="' + r1(10 * s) + '" fill="#A6D98F"/>').join(""),
    /* near, behind the truck: the grass edge and the road (the truck's wheels on its top edge) */
    t1_road: ()=> '<rect width="1600" height="10" fill="#A6CF84"/><rect y="10" width="1600" height="122" fill="#B3BDCB"/><rect y="10" width="1600" height="6" fill="#97A3B4"/>' +
      '<path d="M0 46H825" stroke="#fff" stroke-width="5" stroke-dasharray="36 28" opacity=".85"/>',
    /* near, in front of the truck - the godown (the user's drawing): a plain tall block running out of the card, a flat roof edge,
       ribbed sheet walls, its door at the bottom-left corner; the door is cut out (the truck goes in through it) */
    t1_godown: ()=>{ const b = BOX.t1_godown, ox = b.x, oy = b.y, L = G.BX - ox, T = G.BY - oy, d0 = G.DX0 - ox, d1 = G.DX1 - ox, dy = G.DY - oy, B = G.GL + 12 - oy, W = b.w;
      const wall = 'M' + L + ' ' + T + 'H' + W + 'V' + B + 'H' + d1 + 'V' + dy + 'H' + d0 + 'V' + B + 'H' + L + 'Z';
      return '<defs><pattern id="r5rib" width="24" height="40" patternUnits="userSpaceOnUse"><rect width="24" height="40" fill="#FFF1DA"/><rect x="18" width="6" height="40" fill="#F2DFBD"/><rect x="17" width="1.5" height="40" fill="#E6CFA6"/></pattern></defs>' +
        '<path d="' + wall + '" fill="url(#r5rib)"/>' +
        '<rect x="' + L + '" y="' + T + '" width="' + (W - L) + '" height="10" fill="#E9D3AE"/>' +
        '<rect x="0" y="0" width="' + W + '" height="' + (T + 6) + '" rx="6" fill="#5B8FC9" stroke="#3F72A6" stroke-width="4"/><rect x="6" y="5" width="' + (W - 12) + '" height="5" rx="2" fill="#86B4E6"/>' +
        '<rect x="' + L + '" y="' + (dy - 2) + '" width="' + (d0 - L) + '" height="' + (B - dy + 2) + '" fill="#E2B985" stroke="#C9A77A" stroke-width="2.5"/>' +
        '<rect x="' + (d1 - 1) + '" y="' + (dy - 8) + '" width="16" height="' + (B - dy + 8) + '" rx="4" fill="#E2B985" stroke="#C9A77A" stroke-width="3"/>' +
        '<rect x="' + (L - 2) + '" y="' + (dy - 14) + '" width="' + (d1 - L + 18) + '" height="14" rx="4" fill="#E2B985" stroke="#C9A77A" stroke-width="3"/>' +
        '<rect x="' + d0 + '" y="' + dy + '" width="' + (d1 - d0) + '" height="24" fill="#B7C2D0"/>' +
        [0, 1, 2].map(i => '<path d="M' + d0 + ' ' + (dy + 7 + i * 7) + 'H' + d1 + '" stroke="#8D9BAE" stroke-width="2"/>').join("") +
        '<rect x="' + (d1 + 15) + '" y="' + (B - 16) + '" width="' + (W - d1 - 15) + '" height="16" fill="#CDB287"/>'; },
    /* the dark inside seen through the door (always drawn: a painted godown leaves its door clear) */
    door: ()=> '<defs><linearGradient id="r5dark" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#251F2E"/><stop offset="1" stop-color="#3E3449"/></linearGradient></defs>' +
      '<rect x="' + G.DX0 + '" y="' + G.DY + '" width="' + (G.DX1 - G.DX0) + '" height="' + (G.GL + 12 - G.DY) + '" fill="url(#r5dark)"/>' +
      '<rect x="' + G.DX0 + '" y="' + (G.GL - 26) + '" width="' + (G.DX1 - G.DX0) + '" height="38" fill="#4B4152"/>'
  };
  /* INSIDE: the back wall and the floor (the floor line at FLOOR) */
  const inside = (FY = FLOOR)=> '<defs><pattern id="r5plank" width="64" height="40" patternUnits="userSpaceOnUse"><path d="M63 0V40" stroke="#EBD7B6" stroke-width="2"/></pattern></defs>' +
    '<rect width="1333" height="' + FY + '" fill="#F6E8D0"/><rect width="1333" height="' + FY + '" fill="url(#r5plank)"/>' +
    '<rect y="' + (FY - 26) + '" width="1333" height="26" fill="#E8D1AB"/>' +
    '<rect y="' + FY + '" width="1333" height="' + (750 - FY) + '" fill="#DBC6A2"/><rect y="' + FY + '" width="1333" height="6" fill="#BFA47C"/>' +
    [42, 100, 172].map(dy => '<path d="M0 ' + (FY + dy) + 'H1333" stroke="#CFB78F" stroke-width="2"/>').join("");
  /* the rack that becomes the table: a post at each column's edge (legs down to the floor), a beam over the top with a blank plate
     for each column (the plates become the table's heads), the shelf at the bottom and one under the single boxes.
     R { RX, RY, RW, RH, HD, FY, cols [{ x, w }], shelfO } - the table's place in the stage's px */
  const PW = 14;
  const rackBox = R => ({ x: R.RX - PW / 2 - 8, y: R.RY - 6, w: R.RW + PW + 16, h: R.FY - R.RY + 6 });
  const rack = R =>{ const b = rackBox(R), X = x => r1(x - b.x), Y = y => r1(y - b.y), { RX, RY, RW, RH, HD, FY, cols, shelfO } = R;
    return '<rect x="' + X(RX) + '" y="' + Y(RY + HD) + '" width="' + RW + '" height="' + (RH - HD) + '" fill="#EAD3AE"/>' +
      '<rect x="' + X(RX) + '" y="' + Y(FY - 4) + '" width="' + RW + '" height="8" fill="#7A5230" opacity=".12"/>' +
      [cols[0].x, cols[1].x, cols[2].x, RX + RW].map(x => '<rect x="' + X(x - PW / 2) + '" y="' + Y(RY - 4) + '" width="' + PW + '" height="' + r1(FY - RY + 4) + '" rx="4" fill="#B57C48" stroke="#8C5A2C" stroke-width="2.5"/>').join("") +
      '<rect x="' + X(RX - PW / 2 - 8) + '" y="' + Y(RY - 6) + '" width="' + (RW + PW + 16) + '" height="' + (HD + 8) + '" rx="7" fill="#C08A55" stroke="#8C5A2C" stroke-width="3"/>' +
      '<rect x="' + X(RX - PW / 2 - 2) + '" y="' + Y(RY - 2) + '" width="' + (RW + PW + 4) + '" height="5" rx="2" fill="#DDAA74"/>' +
      cols.map(c =>{ const w = Math.min(160, c.w * .56), h = HD * .58; return '<rect x="' + X(c.x + c.w / 2 - w / 2) + '" y="' + Y(RY + (HD - h) / 2) + '" width="' + r1(w) + '" height="' + r1(h) + '" rx="7" fill="#F6E7CC" stroke="#A8743A" stroke-width="2.5"/>'; }).join("") +
      '<rect x="' + X(RX - PW / 2) + '" y="' + Y(RY + RH - 12) + '" width="' + (RW + PW) + '" height="16" rx="4" fill="#C08A55" stroke="#8C5A2C" stroke-width="2.5"/>' +
      (shelfO ? '<rect x="' + X(cols[2].x + 4) + '" y="' + Y(shelfO) + '" width="' + r1(cols[2].w - 8) + '" height="11" rx="3" fill="#C08A55" stroke="#8C5A2C" stroke-width="2"/>' : ""); };
  return { G, BOX, FLOOR, has, piece, D, inside, rack, rackBox, svg };
})();

PVModules.HTO_TUT5 = {
  mount(host, slide){
    const d = slide.data, K = PVK, sc = HTO.scene(host), C = K.ctx(slide, sc), KINDS = HTO.KINDS, { px, add, setXY, glide, pop } = K;
    const P = HTOS.plan(d.a, d.b), ans = d.a - d.b, AP = HTOI.addPlan(ans, d.b), CU = d.cues || {}, done = d.start === "done";
    sc.classList.add("r5c");
    state.ownsAudio = true; state.locked = false; setNavActive(false); pvReplay(C); setSwMood("teach");
    const cueIf = (role, cues)=> C.has(role) ? C.cue(role, cues) : Promise.resolve().then(()=> cues.forEach(c =>{ if(typeof c[0] !== "number") return; try{ c[1](); }catch(e){ console.error(e); } }));
    const at = (role, name, fb)=>{ const c = CU[role]; return c && c[name] != null ? c[name] : fb; };
    /* the most blocks a column ever holds on the page (the take-away's exchange, the check's carry) */
    const cap = { h: Math.max(1, P.A.h, P.step("h").top + AP.step("t").cout), t: Math.max(1, P.A.t, P.step("t").top + AP.step("o").cout), o: Math.max(1, P.A.o, P.step("o").top) };

    /* ---- the layout: the two lines at the bottom (digit cards up to F 56, right of Swiftie's corner), the table over them as
       big as the rest of the card lets it be ---- */
    const A = HTOS.AREA.tutFull, SWX = A.sw.x + 14;
    const lineX = F =>{ const H = HTOI.hsumOf(F, false, true, true); return { H, x: Math.max(SWX, A.cx - H.HW / 2) }; };
    let F = 56; while(F > 36){ const L = lineX(F); if(L.x + L.H.HW <= A.x1 - 8) break; F -= 2; }
    const HS = HTOI.hsumOf(F, false, true, true), half = HS.bh / 2, CARRY = .95 * F, lx = lineX(F).x;
    const y2 = A.y1 - 8 - half, y1 = y2 - half - CARRY - half, linesTop = y1 - half;
    const FT = G3K.fitTable({ cap, R: { x0: A.x0, x1: A.x1, y0: A.y0 + 4, y1: linesTop - 14 }, A: {}, sMax: 3.2 });
    const Wd = HTO.group(sc);
    const TG = HTO.group(Wd); TG.style.transformOrigin = "0 0"; setXY(TG, FT.tx, FT.ty); TG.style.zIndex = 2;
    const T = HTOS.table(TG, P, FT.L, sc), M = T.M;
    const W1 = HTOI.hsum(Wd, { x: lx, y: y1, F, top: d.a, bot: d.b, op: "−", ans: done ? ans : null, tag: "घटाव", tagCls: "pvi-tag-sub", tagLeft: true,
                              slots: done ? [] : ["q"], card: true });
    const V = HTOI.hsum(Wd, { x: lx, y: y2, F, top: ans, bot: d.b, op: "+", ans: null, tag: "जाँच", tagCls: "pvi-tag-chk", tagLeft: true, slots: ["q"], card: true });
    [W1.tag, V.tag].forEach(t =>{ if(t) t.style.fontSize = px(Math.round(F * .5)); });   // (the pill's word a little bigger beside the big cards)
    [T.el].concat(W1.all(), V.all()).forEach(e => e.classList.add("pv-hide"));
    C.syncT = T; C.syncV = W1;
    const box = { top: FT.ty, bot: y2 + half + 6 };
    const showTable = ()=>{ if(T.el.classList.contains("pv-hide")) R5SFX.show(); K.showTable({ el: T.el }); };
    const lit = (els, on)=> els.forEach(e => e && e.classList.toggle("r5-lit", on !== false));

    /* ---- Swiftie's hand: one tap, one block (a little quicker than K.hand's own tap: up to 12 blocks on a line) ---- */
    let Hd = null;
    const hand = ()=> Hd || (Hd = K.hand(sc));
    const handOff = ()=>{ if(!Hd) return; const h = Hd; Hd = null; h.off(); setTimeout(()=> h.el.remove(), 400); };
    const tap = async b =>{ const H = hand(), p = K.centre(b, sc);
      if(!H.el.classList.contains("on")) H.on({ x: p.x + 50, y: p.y + 70 });
      await H.to(p, 280); H.el.classList.add("press"); R5SFX.tap(); await K.wait(130); H.el.classList.remove("press"); await K.wait(60); };
    let chain = Promise.resolve();
    const queue = fn =>{ chain = chain.then(()=> C.alive() ? fn() : null).catch(e =>{ if(e !== C.STOP) console.error(e); }); return chain; };
    /* take away one column: the hand taps its blocks one by one (each turns grey), then the column's digit is written */
    const takeCol = (st, i)=> queue(async ()=>{ const k = st.k; T.light(k, true); W1.light(k, true);
      for(let j = 0; j < st.bot; j++){ const b = T.live(k).slice(-1)[0]; if(!b || !C.alive()) break;
        await tap(b); if(!C.alive()) return; T.take(b); await K.wait(140); }
      T.calm(k); await K.wait(200); W1.set("q", k, st.ans); R5SFX.write(i); W1.light(k, false); });
    /* put one column back: the hand taps its grey blocks one by one (each is coloured again) */
    const backCol = k => queue(async ()=>{ const G = M.list[k].filter(b => b._gone);
      for(const b of G){ if(!C.alive()) return; await tap(b); if(!C.alive()) return; HTOI.revive(T, sc, b); await K.wait(120); } });
    /* a number flies down from line 1 into line 2 (SME: "the card 122 flies DOWN to the first place") - the cards themselves */
    async function flyRow(from, to, ms){ ms = ms || 760;
      const f = from.cloneNode(true); f.classList.remove("pv-hide", "r5-lit", "pvi-merge"); f.querySelectorAll(".g4-say,.pvs-on").forEach(e => e.classList.remove("g4-say", "pvs-on"));
      f.style.zIndex = 40; Wd.appendChild(f); setXY(f, from._x, from._y);
      R5SFX.fly();
      await glide(f, { x: to._x, y: to._y }, ms, true);
      f.remove(); K.show(to); pop(to); K.knock(); }

    /* ---------- T1: the story (SME T1 steps 1-2) ---------- */
    /* a number standing alone in digit cards (the stock's count, the truck's order) */
    const cardNum = (par, n, f)=>{ const s = String(n), ks = KINDS.slice(3 - s.length), bw = 1.08 * f, gap = .14 * f, W = s.length * bw + (s.length - 1) * gap;
      const e = add(par, "div", "pv-vc pvs-vc pvi-vc pvi-one pvs-a r5-num", "font-size:" + px(f) + ";height:" + px(1.4 * f) + ";width:" + px(W) + ";gap:" + px(gap));
      e.innerHTML = s.split("").map((c, i)=> '<span class="pv-d pvs-d pvs-d' + ks[i] + '"><b class="pvs-v">' + c + '</b></span>').join("");
      e._w = W; e._h = 1.4 * f; return e; };
    /* a layer the size of the stage, cut to the card's inside (its picture never spills over the card's edge) */
    const view = z =>{ const g = HTO.group(Wd); g.classList.add("r5-view"); g.style.zIndex = z; return g; };
    const fadeOut = (es, ms)=> Promise.all(es.map(e =>{ if(!e || !e.isConnected) return null; if(K.reduce()){ e.remove(); return null; }
      return e.animate([{ opacity: 1 }, { opacity: 0 }], { duration: ms || 650, easing: "ease-in-out", fill: "forwards" }).finished.catch(()=>{}).then(()=> e.remove()); }));
    async function story(){
      const G = R5ART.G, B = R5ART.BOX, X0 = G.X0, Y1 = G.Y1;
      /* ===== INSIDE (drawn first, unseen until the camera goes in): the back wall, the floor, the rack that is the table ===== */
      M.put(d.a); T.all().forEach(b => b.style.opacity = "0");
      const RX = FT.tx + M.x, RY = FT.ty + M.y, RW = M.W, RH = M.H, HD = M.head, FY = Math.min(Y1 - 150, RY + RH + 34);
      /* (round 5c) three layers, so the way in has depth: the room (wall, rack, label), the goods, the parked truck in front */
      const IN = view(1), GS = view(3), TV = view(4); [IN, GS, TV].forEach(e => e.style.opacity = "0");
      /* the back wall and the floor: its floor line (y 470 of the picture) on FY (T1: FY 475, so the picture sits at y 5) */
      const wall = R5ART.piece(IN, "t1_inside", { x: 0, y: FY - R5ART.FLOOR, w: 1333, h: 750 }, R5ART.inside());
      /* the rack: a post at each column's edge (its legs down to the floor), a beam over the top with a blank plate for each
         column (the plates become the table's heads), the shelf at the bottom - and one under the single boxes */
      const cols = KINDS.map(k => ({ k, x: FT.tx + M.colX[k], w: M.colW[k] }));
      const ob = M.list.o.reduce((m, b)=> Math.max(m, b._y + b._h), 0), shelfO = ob ? FT.ty + ob + 3 : 0;
      const RQ = { RX, RY, RW, RH, HD, FY, cols, shelfO }, rb = R5ART.rackBox(RQ);
      const RK = add(IN, "div", "r5-pic"); setXY(RK, rb.x, rb.y); RK.innerHTML = R5ART.svg(rb, R5ART.rack(RQ));
      /* the stock on the rack: each piece drawn in its block's own place and size, so it turns into that block where it stands */
      const goods = [];
      KINDS.forEach(k => M.list[k].forEach(b =>{ const g = ART3.good(GS, k, FT.tx + b._x, FT.ty + b._y, b._w, b._h); g._b = b; goods.push(g); }));
      /* how many boxes: 245 in cards on the floor in front of the rack */
      const lab = cardNum(IN, d.a, 44); setXY(lab, (RX + cols[2].x) / 2 - lab._w / 2, FY + 30); lab.classList.add("pv-hide");
      /* the truck, parked inside on the right, in front of the rack's foot (the user: "the truck inside the factory feels small"
         - now 560 x 270, was 380 x 210); its side shows 123 when the voice says it */
      const tkI = ART3.fit(560, 270), TKI = ART3.truck(TV, { bw: tkI.bw, bh: tkI.bh, color: "orange" });
      TKI.place(X0 + 1209 - 18 - tkI.Z.TW, Y1 - 6 - tkI.Z.TH); TKI.count(null);
      wall.style.zIndex = 1; RK.style.zIndex = 2; lab.style.zIndex = 3;

      /* ===== OUTSIDE (the user's drawing, 2026-12-22): the truck on the road at the left; on the right the godown - a tall plain
         block running out of the card, its door at its bottom-left corner. Three layers slide at their own speed as the camera
         follows the truck in (far: the sky; mid: the hills; near: the road, the truck, the godown) ===== */
      const P = G.PAN, CLO = view(6);
      const layer = z =>{ const g = HTO.group(CLO); g.style.zIndex = z; g.style.transformOrigin = G.DCX + "px " + G.DCY + "px"; return g; };
      const FAR = layer(1), MID = layer(2), NEAR = layer(3), LAY = [[FAR, P.far], [MID, P.mid], [NEAR, P.near]];
      R5ART.piece(FAR, "t1_sky", B.t1_sky, R5ART.D.t1_sky());
      R5ART.piece(MID, "t1_hills", B.t1_hills, R5ART.D.t1_hills());
      const road = R5ART.piece(NEAR, "t1_road", B.t1_road, R5ART.D.t1_road());
      /* the dark inside seen through the door, behind the truck */
      const dark = add(NEAR, "div", "r5-pic"); setXY(dark, 0, 0); dark.innerHTML = R5ART.svg({ w: 1333, h: 750 }, R5ART.D.door());
      /* the truck: it stops on the road a little before the godown (clear of Swiftie's corner), then drives in through the door */
      const tkO = ART3.fit(380, 250), TKO = ART3.truck(NEAR, { bw: tkO.bw, bh: tkO.bh, color: "orange" });
      const tx1 = Math.max(232, G.BX - 90 - tkO.Z.TW), fromDx = X0 - tkO.Z.TW - 40 - tx1 - P.near, inDx = G.DX1 + 24 - tx1;
      TKO.place(tx1, G.GL + 12 - tkO.Z.TH); TKO.count(null); TKO.away(fromDx);
      /* the doorway's shade over the truck as it goes in; the godown's wall in front of it (the door cut out of it); its sign */
      const shade = add(NEAR, "div", "r5-pic"); setXY(shade, 0, 0);
      shade.innerHTML = R5ART.svg({ w: 1333, h: 750 }, '<rect x="' + G.DX0 + '" y="' + G.DY + '" width="' + (G.DX1 - G.DX0) + '" height="' + (G.GL + 12 - G.DY) + '" fill="#1A1522" opacity=".5"/>');
      const front = R5ART.piece(NEAR, "t1_godown", B.t1_godown, R5ART.D.t1_godown());
      const sign = add(NEAR, "b", "r5-sign pv-hide"); sign.textContent = "गोदाम"; setXY(sign, G.SIGN.x, G.SIGN.y);
      road.style.zIndex = 1; dark.style.zIndex = 1; TKO.el.style.zIndex = 2; shade.style.zIndex = 3; front.style.zIndex = 4; sign.style.zIndex = 5;
      /* the camera starts a little to the left (each layer moved right by its share), and comes to rest on the drawing's view */
      LAY.forEach(([g, s])=> g.style.translate = px(s) + " 0");
      const signUp = ()=>{ if(!sign.classList.contains("pv-hide")) return; K.show(sign); pop(sign); R5SFX.sign(); };

      /* "यह रोहन का गोदाम है। देखिए, उसका ट्रक आ गया!" - the sign; the truck comes in from the left, the camera with it */
      let drive = null;
      const comeIn = ()=>{ if(drive) return drive; R5SFX.engine(2500);
        LAY.forEach(([g, s])=>{ g.style.translate = ""; if(!K.reduce()) g.animate([{ translate: px(s) + " 0" }, { translate: "0 0" }], { duration: 2300, easing: "cubic-bezier(.3,.6,.35,1)" }); });
        return (drive = TKO.drive(fromDx, 2300, 0)); };
      await cueIf("story1", [[at("story1", "godown", .2), signUp], [at("story1", "truck", .35), comeIn]]);
      signUp(); await comeIn(); C.guard(); TKO.honk(); await C.wait(650);
      /* it drives in through the door (the doorway's shade over it), out of sight behind the wall - and we go in after it */
      R5SFX.engine(1700);
      await TKO.drive(0, 1700, inDx); C.guard();
      R5SFX.door();
      if(!K.reduce()){
        /* the way in: each layer grows round the door at its own rate (the near one most), the outside fades; the room comes up
           behind it, its wall a little slower than the rack, the truck the quickest (nearest) */
        const ms = 1500, E = "cubic-bezier(.55,0,.45,1)";
        const zoom = (g, s1, s2)=> g.animate([{ scale: "1" }, { scale: String(s1), offset: .72 }, { scale: String(s2) }], { duration: ms, easing: E, fill: "forwards" });
        const zs = [zoom(NEAR, 6.5, 9), zoom(MID, 1.45, 1.6), zoom(FAR, 1.18, 1.25)];
        CLO.animate([{ opacity: 1 }, { opacity: 1, offset: .7 }, { opacity: 0 }], { duration: ms, easing: "ease-in", fill: "forwards" });
        const rise = (e, s)=> e.animate([{ opacity: 0, scale: String(s) }, { opacity: 0, scale: String(s), offset: .5 }, { opacity: 1, scale: "1" }], { duration: ms, easing: "ease-out", fill: "forwards" });
        rise(IN, 1.1); rise(GS, 1.1); rise(TV, 1.22);
        wall.animate([{ scale: ".94" }, { scale: ".94", offset: .5 }, { scale: "1" }], { duration: ms, easing: "ease-out", fill: "forwards" });
        await Promise.all(zs.map(z => z.finished.catch(()=>{}))); }
      CLO.remove();
      [IN, GS, TV, wall].forEach(e =>{ e.getAnimations().forEach(a => a.cancel()); e.style.opacity = ""; });
      C.guard();

      /* "गोदाम में दो सौ पैंतालीस बॉक्स हैं। इनमें से एक सौ तेईस बॉक्स, ट्रक से दुकान भेजने हैं।" - the stock hops, 245; the truck: 123 */
      const hop = ()=> KINDS.forEach((k, i)=> setTimeout(()=>{ if(!C.alive()) return; R5SFX.hop(i);
        goods.filter(e => e._kind === k).forEach((e, j)=>{ if(!K.reduce()) e.animate([{ translate: "0 0" }, { translate: "0 -18px" }, { translate: "0 0" }], { duration: 420, delay: j * 50, easing: "ease-out" }); }); }, i * 220));
      const showLab = ()=>{ if(!lab.classList.contains("pv-hide")) return; K.show(lab); pop(lab); R5SFX.label(); };
      const order = ()=>{ if(TKI.board.querySelector(".r5-num")) return; TKI.el.classList.remove("tk-empty");
        const f = Math.min(80, tkI.bh / 1.4 * .8, tkI.bw / 3.8), r = cardNum(TKI.board, d.b, f); setXY(r, (tkI.bw - r._w) / 2, (tkI.bh - r._h) / 2); pop(r); R5SFX.order(); TKI.happy(); };
      await cueIf("story2", [[at("story2", "n245", .2), ()=>{ hop(); showLab(); }], [at("story2", "n123", .6), order]]);
      showLab(); order(); C.guard();

      /* "चलिए, इन बॉक्स को ब्लॉक्स से समझते हैं" - the rack turns into the table (a bright sweep runs across it), the room and
         the truck go; then each kind of goods turns into its blocks, where it stands, as the voice names it */
      const toTable = ()=>{ if(toTable.done) return; toTable.done = true; const ms = 1100;
        T.el.classList.remove("pv-hide"); R5SFX.sweep();
        if(!K.reduce()){
          T.el.animate([{ clipPath: "inset(-6px 100% -6px -6px)" }, { clipPath: "inset(-6px -6px -6px -6px)" }], { duration: ms, easing: "cubic-bezier(.5,0,.5,1)" });
          const sw = add(Wd, "i", "r5-sweep", "height:" + px(RH + 40)); setXY(sw, RX - 20, RY - 20); sw.style.zIndex = 5;
          sw.animate([{ translate: "0 0", opacity: 0 }, { opacity: 1, offset: .08 }, { opacity: 1, offset: .9 }, { translate: px(RW + 10) + " 0", opacity: 0 }], { duration: ms, easing: "cubic-bezier(.5,0,.5,1)", fill: "forwards" }).onfinish = ()=> sw.remove();
          [0, 1, 2, 3, 4].forEach(i => setTimeout(()=>{ if(C.alive()) K.sparkles(C, RX + RW * (i + .5) / 5, RY + RH * (.3 + (i % 2) * .4), 7); }, ms * (i + .5) / 5)); }
        fadeOut([wall, TKI.el, lab], 700);
        setTimeout(()=>{ if(C.alive()) fadeOut([RK], 450); }, K.reduce() ? 0 : ms); };
      const morph = (k, i)=>{ const gs = goods.filter(e => e._kind === k && !e._done); if(!gs.length) return;
        T.light(k, true); setTimeout(()=>{ if(C.alive()) T.light(k, false); }, 1500);
        R5SFX.morph(i);
        gs.forEach((e, j)=>{ e._done = true; const b = e._b;
          setTimeout(()=>{ if(!C.alive()) return;
            b.style.opacity = "";
            if(K.reduce()){ e.remove(); return; }
            e.animate([{ scale: "1", filter: "brightness(1)", opacity: 1 }, { scale: "1.06", filter: "brightness(1.5)", opacity: 1, offset: .45 }, { scale: ".92", filter: "brightness(2)", opacity: 0 }],
                      { duration: 440, easing: "ease-in", fill: "forwards" }).onfinish = ()=> e.remove();
            b.animate([{ opacity: 0, scale: ".7" }, { opacity: 0, scale: ".7", offset: .3 }, { opacity: 1, scale: "1.08", offset: .75 }, { opacity: 1, scale: "1" }], { duration: 620, easing: "ease-out" });
            const c = K.centre(b, sc); K.sparkles(C, c.x, c.y, k === "o" ? 4 : 7);
          }, j * 120); }); };
      await cueIf("blocks", [[at("blocks", "go", .12), toTable], [at("blocks", "h", .38), ()=> morph("h", 0)], [at("blocks", "t", .62), ()=> morph("t", 1)], [at("blocks", "o", .85), ()=> morph("o", 2)]]);
      C.guard();
      toTable(); KINDS.forEach(morph);
      await C.wait(900);
      goods.forEach(e => e.remove()); T.all().forEach(b => b.style.opacity = ""); KINDS.forEach(k => T.light(k, false));
      [IN, GS, TV].forEach(e => e.remove());
    }

    /* ---------- the take-away ---------- */
    /* (T1) "ये दो सौ पैंतालीस ब्लॉक्स हैं। इनमें से एक सौ तेईस ब्लॉक्स हटाते हैं।" (SME step 3) - the line comes as it is said;
       the hand takes 3 cubes, then 2 rods, then 1 flat - each column on its word */
    async function takeAway(){
      if(T.el.classList.contains("pv-hide")){ showTable(); await M.fill(d.a, 55); C.guard(); }
      const part = p =>{ W1.show(p); R5SFX.show(); };
      await cueIf("intro", [[at("intro", "a", .3), ()=> part("a")], [at("intro", "b", .6), ()=> part("b")], [at("intro", "q", .85), ()=> part("q")]]);
      W1.show(); C.guard();
      await cueIf("take", P.steps.map((st, i)=> [at("take", st.k, [.02, .35, .68][i]), ()=> takeCol(st, i)]));
      await chain; C.guard(); handOff();
      KINDS.forEach(k =>{ if(!W1.box("q", k).classList.contains("pv-df")) W1.set("q", k, P.R[k]); });
      /* "बचे एक सौ बाईस" (SME step 5): the answer's cards come together into one number; what is left beats */
      await cueIf("left", [[.03, ()=> W1.merge("q")], [at("left", "n", .3), ()=> KINDS.forEach(k => T.beat(k, 60))]]);
      W1.merge("q");
    }
    /* (T3) already done (SME T3 step 1): 362 − 145 = 217 in one line, the blocks the finished take-away, the exchanged ten ringed */
    async function doneSub(){
      showTable(); P.steps.forEach(st =>{ if(st.lend) T.ringOn[st.k] = true; });
      T.put(d.a); T.finished(); P.steps.forEach(st =>{ if(st.lend) T.ring(st.k, true); });
      W1.show();
      await cueIf("intro", [[at("intro", "b", .5), ()=> HTOI.greyPulse(T, true)], [at("intro", "q", .8), ()=> HTOI.greyPulse(T, false)]]);
      HTOI.greyPulse(T, false);
    }

    /* ---------- the check: line 2 «जाँच» - what is left + what was taken, the hand puts every block back ---------- */
    async function check(){
      C.syncV = V;
      const fl = [];
      /* (T3) "क्या यह उत्तर सही है?" - the answer lit while it is asked, then it flies down */
      await cueIf("back", [[.02, ()=>{ K.show(V.tag); pop(V.tag); R5SFX.show(); }],
        [at("back", "ask", null), ()=> lit([W1.q])],
        [at("back", "q", .3), ()=>{ lit([W1.q], false); fl.push(flyRow(W1.q, V.a)); }],
        [at("back", "b", .66), ()=>{ HTOI.greyPulse(T, true); fl.push(K.wait(300).then(()=>{ K.show(V.sign); return flyRow(W1.b, V.b); }).then(()=> V.show("q"))); }]]);
      await Promise.all(fl); C.guard(); lit([W1.q], false);
      V.show(); HTOI.greyPulse(T, false);
      let wi = 0;
      for(const s of AP.steps){ const k = s.k, role = "add_" + k;
        T.light(k, true); V.light(k, true);
        let wrote = false; const write = ()=>{ if(!s.cout && !wrote && C.alive()){ wrote = true; V.set("q", k, s.digit); R5SFX.write(wi++); } };
        /* (T3 "… और यह आई हुई एक") the carried 1 over the column lights while it is said */
        const cin = ()=>{ const e = V.box("a", k) && V.box("a", k).querySelector(".pvi-cm"); if(!e) return; e.classList.add("r5-cm-lit"); R5SFX.lit();
          setTimeout(()=> e.classList.remove("r5-cm-lit"), 1300); };
        await cueIf(role, [[at(role, "back", .3), ()=> backCol(k)], [at(role, "cin", null), cin], [at(role, "sum", .85), ()=> chain.then(write)]]);
        backCol(k); await chain;   // (a column whose line had no "back" mark: its blocks still come back; one already back: nothing to do)
        C.guard();
        if(s.cout){ const r2 = "carry_" + k;
          /* SME T3 step 4: ten cubes join into ONE rod (it goes to the दहाई), 2 in the इकाई box, a small green 1 over 217's दहाई */
          T.light(k, false); handOff();
          await cueIf(r2, [[at(r2, "join", .04), ()=> queue(()=> HTOI.joinTen(T, sc, k))], [at(r2, "mark", .5), ()=> V.carry(HTOI.NEXT[k])],
                           [at(r2, "digit", .8), ()=> chain.then(()=>{ if(C.alive()){ V.set("q", k, s.digit); R5SFX.write(wi++); } })]]);
          await chain; C.guard(); V.carry(HTOI.NEXT[k]);
          if(!V.box("q", k).classList.contains("pv-df")){ V.set("q", k, s.digit); R5SFX.write(wi++); } }
        write();
        /* (SME T3 step 5) "once tens added, the carry removed from above" */
        if(s.cin) V.uncarry(k);
        T.light(k, false); T.calm(k); V.light(k, false);
        await C.wait(160);
      }
      handOff();
    }
    /* the check's answer: its cards come together; it lights with the number it matches (line 1's first) and the blocks beat -
       lit only while the line says it (round 5b, point 2) */
    async function match(){
      V.uncarry(); V.merge("q"); await C.wait(420);
      const n = at("match", "n", .05);
      await cueIf("match", [[n, ()=>{ lit([V.q]); KINDS.forEach(k => T.beat(k, 50)); R5SFX.match(); }], [at("match", "start", n + .02), ()=> lit([W1.a])]]);
      lit([W1.a, V.q], false);
    }
    /* (round 5b, point 1) the rule: "बचे हुए" - what is left (122 / 217, in both lines), "घटाए हुए" - what was taken (123 / 145),
       "शुरू वाली संख्या" - the start (245 / 362, line 1's first and line 2's answer): each lit only while it is said */
    async function rule(){
      if(!C.has("rule")) return;
      const RL = { left: [W1.q, V.a], taken: [W1.b, V.b], start: [W1.a, V.q] }; let cur = null;
      const one = k =>{ if(cur) lit(RL[cur], false); cur = k; if(k){ lit(RL[k]); R5SFX.lit(); } };
      await cueIf("rule", [[at("rule", "left", null), ()=> one("left")], [at("rule", "taken", null), ()=> one("taken")], [at("rule", "start", null), ()=> one("start")]]);
      one(null);
    }

    K.run(C, async ()=>{
      await C.wait(200);
      if(d.story) await story();
      C.guard();
      if(done) await doneSub(); else await takeAway();
      C.guard();
      /* (T1, SME step 6) "अब सोचिए, हटाए हुए एक सौ तेईस …": the grey (taken) blocks pulse from "हटाए हुए" */
      if(C.has("predict")){ await cueIf("predict", [[at("predict", "b", .12), ()=> HTOI.greyPulse(T, true)], [.995, ()=> HTOI.greyPulse(T, false)]]); HTOI.greyPulse(T, false); }
      C.guard();
      await check(); C.guard();
      await match(); C.guard();
      await rule(); C.guard();
      GameBus.emit("hto_inv_demo_done", { slide_id: slide.id, a: d.a, b: d.b });
      await HTOI.clearNext(C, Wd, A, box);
      setNavActive(true);
    });
  }
};
