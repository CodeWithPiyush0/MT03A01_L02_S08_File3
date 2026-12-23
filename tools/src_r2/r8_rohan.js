/* ================================ R8 (round 8, 2026-12-22): P1-P6 - Rohan's slips at the Scanner bot ================================
   The user (after G1-G4): "I want a temporary playable demo first, as for G1-G4, but in A, I want rohan will walk into screen and
   put slip inside the bot/wending machine (whichever will be better) and then things will continue, without disturbing or
   distracting the user and without affecting maths, I want to make it more interesting so that kid find it fun to play and want
   to play again & again" - then, after playing the demo: "go ahead and add the game in the file, also remove the progress bar"
   (the demo's row of six slips is not in the file).
   Rohan is there only BEFORE the maths (he posts his slip into the bot's side slot, the bot wakes, he waves and goes) and AFTER it
   (he comes back, the bot prints his receipt, he cheers and goes): while the child works, the stage is the maths alone.
   R8.rohan(par, s)       Rohan, drawn (SVG, s: his scale): he walks or runs in and out, holds his slip out, waves, cheers (a jump
                          or a sway - it changes, so a replay is not the same), a wet slip (P5: a blot and drips) and an "oops"
                          face (P2's wrong slip), the receipt with a green tick.
   R8.paper(sc, a, b, o)  the slip from his hand into the slot, squeezed into it - or the receipt out of the slot into his hand (o.out).
   R8.sfx                 the sounds (made in the page): the slot taking the slip, the printer, a drip, the cheer.
   ===================================================================================================================== */
const R8 = (function(){
  const K = PVK, { px, add, setXY } = K;
  /* his drawing's box; where the paper's middle and its right edge are with his arm held out (fwd); his soles */
  const W0 = 150, H0 = 320, HAND = { x: 224, y: 140 };
  const LEG = '<rect x="-10" y="0" width="20" height="76" rx="9" fill="#B97A4E"/><rect x="-11" y="72" width="34" height="18" rx="9" fill="#2F3542"/><rect x="-11" y="84" width="34" height="5" rx="2" fill="#EDEDED"/>';
  /* (round 8, part 2 - codex.md; the user: "we'll need new character assets") his six painted parts. Each replaces its own drawn
     shapes once its file ships (codexArt: listed in ASSET_SIZES), so a part not delivered yet stays drawn. BOX: the picture's box in
     its group's units, whose 0 0 is the point the part turns round (a shoulder, a hip; the head's middle; the slip's corner hangs
     from the hand's middle). The files are PX px a unit - codex.md's sizes; make_codex_guides_r8.py draws their guides from D. */
  const PX = 3;
  const D = {
    leg: LEG,
    shorts: '<rect x="42" y="190" width="66" height="46" rx="12" fill="#34425E"/>',
    arm_back: '<rect x="-8" y="0" width="16" height="70" rx="8" fill="#C68A5C"/><circle cx="0" cy="74" r="10" fill="#C68A5C"/><circle cx="0" cy="6" r="15" fill="#7A50C4"/>',
    torso: '<rect x="36" y="122" width="78" height="86" rx="26" fill="#8E63D9"/>' +
      '<rect x="36" y="166" width="78" height="10" fill="#FFD54A"/>' +
      '<path d="M60 125 Q75 139 90 125" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>',
    head: '<rect x="-10" y="38" width="20" height="18" fill="#B97A4E"/>' +
      '<circle cx="-49" cy="6" r="10" fill="#C68A5C"/><circle cx="49" cy="6" r="10" fill="#C68A5C"/>' +
      '<circle r="50" fill="#C68A5C"/>' +
      '<path d="M-51 2 C-55 -54 55 -54 51 2 C44 -20 24 -27 4 -22 C-14 -30 -38 -24 -51 2Z" fill="#2B1D16"/>' +
      '<path d="M-4 -46 C2 -60 16 -58 18 -49" fill="none" stroke="#2B1D16" stroke-width="7" stroke-linecap="round"/>',
    arm_front: '<rect x="-8" y="0" width="16" height="70" rx="8" fill="#C68A5C"/><circle cx="0" cy="6" r="15" fill="#8E63D9"/>',
    hand: '<circle cx="0" cy="74" r="10" fill="#C68A5C"/>' };
  /* drawn by the page over the pictures too: his face (it changes with his mood) and the slip in his hand */
  const FACE = '<g class="r8-e1"><ellipse cx="-18" cy="6" rx="6" ry="8" fill="#1B1B1B"/><ellipse cx="18" cy="6" rx="6" ry="8" fill="#1B1B1B"/><circle cx="-16" cy="3" r="2" fill="#fff"/><circle cx="20" cy="3" r="2" fill="#fff"/></g>' +
    '<g class="r8-e2"><path d="M-25 8 Q-18 -2 -11 8 M11 8 Q18 -2 25 8" fill="none" stroke="#1B1B1B" stroke-width="4" stroke-linecap="round"/></g>' +
    '<g class="r8-br"><path d="M-26 -12 L-12 -17 M12 -17 L26 -12" stroke="#2B1D16" stroke-width="4" stroke-linecap="round"/></g>' +
    '<circle cx="-30" cy="22" r="8" fill="#F0907A" opacity=".45"/><circle cx="30" cy="22" r="8" fill="#F0907A" opacity=".45"/>' +
    '<path class="r8-m1" d="M-14 24 Q0 36 14 24" fill="none" stroke="#5A2A1A" stroke-width="4" stroke-linecap="round"/>' +
    '<path class="r8-m2" d="M-17 22 Q0 46 17 22Z" fill="#7A2E1E"/>' +
    '<ellipse class="r8-m3" cx="0" cy="28" rx="7" ry="9" fill="#7A2E1E"/>';
  const PPR = '<g class="r8-ppr"><rect class="r8-pp" x="-6" y="62" width="46" height="36" rx="4" fill="#fff" stroke="#CDB98F" stroke-width="2"/><path d="M4 72h28M4 80h28M4 88h18" stroke="#B9C6D6" stroke-width="2.5"/>' +
    '<g class="r8-tk"><circle cx="31" cy="88" r="10" fill="#46B04A"/><path d="M26 88l4 4 7-8" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>' +
    '<circle class="r8-blot" cx="10" cy="76" r="11" fill="#7FB6E8" opacity=".75"/>' +
    '<g class="r8-drips"><circle cx="6" cy="100" r="3" fill="#7FB6E8"/><circle cx="22" cy="100" r="2.5" fill="#7FB6E8"/></g></g>';
  const BOX = { head: [-65, -66, 130, 124], body: [30, 116, 90, 124], arm_back: [-18, -12, 36, 100], arm_front: [-18, -12, 36, 100],
                hand: [-14, 60, 28, 28], leg: [-14, -6, 40, 98] };
  const pic = n =>{ const f = codexArt("rohan_" + n), b = BOX[n];
    return f ? '<image href="' + f + '" x="' + b[0] + '" y="' + b[1] + '" width="' + b[2] + '" height="' + b[3] + '" preserveAspectRatio="none"/>' : null; };
  /* the body's picture is drawn where the shirt was (over the back arm); the shorts' shapes are then left out, as it has them */
  const art = s =>{ const body = pic("body"), leg = pic("leg") || D.leg;
    return '<svg viewBox="0 0 150 320" width="' + Math.round(W0 * s) + '" height="' + Math.round(H0 * s) + '" aria-hidden="true">' +
    '<ellipse cx="75" cy="315" rx="48" ry="6" fill="#00000024"/>' +
    '<g class="r8-bob">' +
      '<g transform="translate(60 220)"><g class="r8-lgA">' + leg + '</g></g>' +
      '<g transform="translate(90 220)"><g class="r8-lgB">' + leg + '</g></g>' +
      (body ? "" : D.shorts) +
      '<g transform="translate(40 140)"><g class="r8-arB">' + (pic("arm_back") || D.arm_back) + '</g></g>' +
      (body || D.torso) +
      '<g transform="translate(75 72)">' + (pic("head") || D.head) + FACE + '</g>' +
      '<g transform="translate(110 140)"><g class="r8-arF">' + (pic("arm_front") || D.arm_front) + PPR + (pic("hand") || D.hand) + '</g></g>' +
    '</g></svg>'; };

  /* a box of an element in stage px (sc's own units) */
  function boxIn(e, sc){ const r = e.getBoundingClientRect(), s = sc.getBoundingClientRect(), k = sc.offsetWidth / (s.width || 1) || 1;
    return { x: (r.left - s.left) * k, y: (r.top - s.top) * k, w: r.width * k, h: r.height * k }; }

  function rohan(par, s){
    s = s || 1;
    const el = add(par, "div", "r8-rohan r8-gone", "width:" + px(Math.round(W0 * s)) + ";height:" + px(Math.round(H0 * s)));
    el.innerHTML = art(s);
    let mv = null;
    const R = { el, s, w: Math.round(W0 * s), h: Math.round(H0 * s), hand: { x: HAND.x * s, y: HAND.y * s },
      on(c, v){ el.classList.toggle(c, v !== false); },
      /* o: wet (P5's slip), paper (he holds a slip), oops (his face) */
      reset(o){ o = o || {}; if(mv){ try{ mv.cancel(); }catch(e){} mv = null; }
        el.className = "r8-rohan r8-gone" + (o.wet ? " r8-wet" : "") + (o.paper ? "" : " r8-nop") + (o.oops ? " r8-oops" : ""); },
      place(x, y){ setXY(el, x, y); },
      /* he walks (gait "walk" / "run") from dx px beside his place to it - or from it to dx (out). A step's beat while he walks */
      async walk(dx, ms, gait, out){
        gait = gait || "walk"; el.classList.remove("r8-gone");
        if(K.reduce()){ if(out) el.classList.add("r8-gone"); return; }
        el.classList.add("r8-" + gait); steps(ms, gait === "run" ? 160 : 250);
        const kf = [{ translate: px(dx) + " 0" }, { translate: "0 0" }];
        mv = el.animate(out ? kf.reverse() : kf, { duration: ms, easing: "linear", fill: "forwards" });
        await mv.finished.catch(()=>{});
        el.classList.remove("r8-" + gait);
        if(out){ el.classList.add("r8-gone"); try{ mv.cancel(); }catch(e){} mv = null; } },
      /* the paper in his hand, in stage px */
      paperBox(sc){ return boxIn(el.querySelector(".r8-pp"), sc); } };
    return R;
  }

  /* the slip squeezed into the slot (its right edge at the slit) - or the receipt coming out of it, back to his hand (o.out) */
  async function paper(sc, a, slit, o){
    o = o || {}; if(K.reduce()) return;
    const e = add(sc, "div", "r8-paper" + (o.wet ? " r8-wet" : ""), "left:" + px(a.x) + ";top:" + px(a.y) + ";width:" + px(a.w) + ";height:" + px(a.h));
    const dx = slit.x + 6 - (a.x + a.w), dy = slit.y - (a.y + a.h / 2);
    const kf = [{ translate: "0 0", scale: "1 1", opacity: 1 }, { translate: px(dx) + " " + px(dy), scale: ".12 .9", opacity: .7 }];
    await e.animate(o.out ? kf.reverse() : kf, { duration: o.out ? 460 : 480, easing: o.out ? "ease-out" : "ease-in", fill: "forwards" }).finished.catch(()=>{});
    e.remove();
  }

  /* ---- sounds (made in the page, like the bot's own; all soft) ---- */
  const AC = ()=>{ try{ return _ac(); }catch(e){ return null; } };
  function noise(d, v, f, t0){ const c = AC(); if(!c) return; try{ const t = c.currentTime + (t0 || 0), b = c.createBuffer(1, Math.ceil(c.sampleRate * d), c.sampleRate), x = b.getChannelData(0);
    for(let i = 0; i < x.length; i++) x[i] = (Math.random() * 2 - 1) * (1 - i / x.length);
    const s = c.createBufferSource(), fl = c.createBiquadFilter(), g = c.createGain(); s.buffer = b; fl.type = "bandpass"; fl.frequency.value = f; g.gain.value = v;
    s.connect(fl).connect(g).connect(c.destination); s.start(t); }catch(e){} }
  function sweep(f0, f1, d, type, v, t0){ const c = AC(); if(!c) return; try{ const t = c.currentTime + (t0 || 0), o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t); if(f1) o.frequency.exponentialRampToValueAtTime(f1, t + d);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + .015); g.gain.exponentialRampToValueAtTime(.0001, t + d);
    o.connect(g).connect(c.destination); o.start(t); o.stop(t + d + .03); }catch(e){} }
  let stepT = 0;
  function steps(ms, every){ clearInterval(stepT); const t0 = performance.now(), c = AC(); if(!c) return;
    stepT = setInterval(()=>{ if(performance.now() - t0 > ms - 60){ clearInterval(stepT); return; } sweep(170, 0, .05, "triangle", .028); }, every); }
  const sfx = {
    insert(){ noise(.3, .12, 2600); sweep(500, 950, .14, "square", .03, .2); },
    print(){ [0, .06, .12, .18, .24, .3].forEach(t => noise(.045, .14, 3800, t)); },
    drip(){ sweep(1500, 700, .09, "sine", .05); },
    win(){ [523, 659, 784, 1047].forEach((f, i)=> sweep(f, 0, .28, "triangle", .09, i * .1)); },
    big(){ [523, 659, 784, 1047, 1319].forEach((f, i)=> sweep(f, 0, .32, "triangle", .09, i * .11)); } };

  /* his cheer changes from page to page (a jump, a sway) and starts at random, so a replay is not the same */
  let cheerN = Math.random() < .5 ? 0 : 1;
  const nextCheer = ()=> ["r8-jump", "r8-sway"][cheerN++ % 2];

  return { rohan, paper, boxIn, sfx, nextCheer, W0, H0, HAND, PARTS: { D, FACE, PPR, BOX, PX } };
})();
