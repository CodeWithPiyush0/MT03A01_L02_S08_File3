/* ================================ R7 (round 7, 2026-12-22): the Scanner bot, its beams and the glowing chips ================================
   The user (round 7): "the elements looks too small, specially blocks, can't u make it little bigger so that max space can be
   utilized. ca we use different design of bot as this one has already used in previous file, and we can make it better, we can
   also try rays beem scanning of bot, whichever looks better, also change the dersign of option, on option card the number should
   be bigger just like file2 ..." - and from the design board: "Scanner bot", "Beam rays", "Glowing chip, just make the small stripe
   made little smaller so that focus must be on the number not chip".
   R7.bot(par, G)    THE SCANNER BOT (not File2's): a long, low white body that hovers on two cyan pads; a dome on its left end with
                     one wide visor whose lens is its scanner; three charge lights under the visor; a slot on its top beside the dome.
                     It answers HTOS.bot's calls (place, feed, charge, err, glow, cells, level, ride), so R6 drives it as it drove
                     File2's bot. G: R6.geo - the body w x h, its screen sw x sh (the sentences go on it).
   R7.chip(o, v, F)  an answer as a glowing chip: a dark chip with a glowing edge, the number big on its white face (digit size F -
                     File2's options are 56 px), a short thin row of gold pins under it.
   R7.beam(B, els)   rays from the lens to digit cards, drawn BEHIND the cards (the numbers they pass stay sharp).
   ===================================================================================================================== */
const R7 = (function(){
  const K = PVK, { px, add, setXY } = K, NS = "http://www.w3.org/2000/svg";
  /* the body's bezels round the screen; the dome on its left end (x, w over the body, h above its top); the antenna; the slot on
     its top; the pads under it. UP / DOWN: what stands above the body's top and below its bottom */
  const SIDE = 14, TOPB = 9, BOTB = 9, DOME = { x: 14, w: 122, h: 60 }, ANT = 22, SLOT = { x: 160, w: 84 }, UP = DOME.h + ANT, DOWN = 14;
  const LENS = { x: DOME.x + DOME.w / 2, y: -DOME.h + 27 };
  /* (round 8) the side slot (body px; y0 / y1: parts of the body's height): its left edge, width, the slit's left edge */
  const MOUTH = { x: -24, w: 34, sx: -15, y0: .27, y1: .73 };
  let uid = 0;

  /* ---- the body (one SVG, in px): pads and ears behind it, the dome with its visor, lens and charge lights, the screen's frame and
     glass, the slot ---- */
  function art(G){
    const w = G.w, h = G.h, D = DOME, cx = LENS.x, id = "r7g" + (++uid);
    const pads = [.2, .6].map(f =>{ const x = Math.round(w * f), pw = Math.round(w * .2);
      return '<ellipse class="r7-padglow" cx="' + (x + pw / 2) + '" cy="' + (h + 8) + '" rx="' + Math.round(pw * .62) + '" ry="6"/>' +
             '<rect class="r7-pad" x="' + x + '" y="' + (h - 8) + '" width="' + pw + '" height="14" rx="7"/>'; }).join("");
    const leds = [-1, 0, 1].map(i => '<rect class="r7-led" x="' + (cx + i * 18 - 6.5) + '" y="-13" width="13" height="6" rx="3"/>').join("");
    return '<svg class="r7-art" width="' + w + '" height="' + h + '" aria-hidden="true"><defs>' +
      '<linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#E1EEF3"/></linearGradient></defs>' +
      pads +
      /* (round 8, P1-P6) G.mouth: the left ear is Rohan's slip slot - a teal mouth with a dark slit (MOUTH) */
      (G.mouth ? '<g class="r8-mouthg"><rect class="r8-mouth" x="' + MOUTH.x + '" y="' + Math.round(h * MOUTH.y0) + '" width="' + MOUTH.w + '" height="' + Math.round(h * (MOUTH.y1 - MOUTH.y0)) + '" rx="12"/>' +
                 '<rect class="r8-slit" x="' + MOUTH.sx + '" y="' + Math.round(h * MOUTH.y0 + 15) + '" width="7" height="' + Math.round(h * (MOUTH.y1 - MOUTH.y0) - 30) + '" rx="3.5"/></g>'
               : '<rect class="r7-ear" x="-7" y="' + Math.round(h * .3) + '" width="13" height="' + Math.round(h * .4) + '" rx="6.5"/>') +
      '<rect class="r7-ear" x="' + (w - 6) + '" y="' + Math.round(h * .3) + '" width="13" height="' + Math.round(h * .4) + '" rx="6.5"/>' +
      '<path class="r7-ant" d="M' + (cx - 6) + ' ' + (-D.h + 6) + ' L' + cx + ' ' + (-D.h - ANT + 9) + ' L' + (cx + 6) + ' ' + (-D.h + 6) + ' Z"/>' +
      '<circle class="r7-bulb" cx="' + cx + '" cy="' + (-D.h - ANT + 6) + '" r="5.5"/>' +
      '<path class="r7-dome" fill="url(#' + id + ')" d="M' + D.x + ' 18 C' + D.x + ' ' + (-D.h * .78) + ' ' + (D.x + D.w * .16) + ' ' + (-D.h) + ' ' + cx + ' ' + (-D.h) +
        ' C' + (D.x + D.w * .84) + ' ' + (-D.h) + ' ' + (D.x + D.w) + ' ' + (-D.h * .78) + ' ' + (D.x + D.w) + ' 18 Z"/>' +
      '<rect class="r7-visor" x="' + (D.x + 15) + '" y="' + (LENS.y - 16) + '" width="' + (D.w - 30) + '" height="32" rx="16"/>' +
      '<circle class="r7-lens-halo" cx="' + cx + '" cy="' + LENS.y + '" r="17"/><circle class="r7-lens" cx="' + cx + '" cy="' + LENS.y + '" r="9.5"/>' +
      '<circle class="r7-lens-hi" cx="' + (cx - 3.5) + '" cy="' + (LENS.y - 3.5) + '" r="2.8"/>' + leds +
      '<rect class="r7-body" fill="url(#' + id + ')" x="0" y="0" width="' + w + '" height="' + h + '" rx="40"/>' +
      '<rect class="r7-frame" x="' + (SIDE - 6) + '" y="' + (TOPB - 6) + '" width="' + (G.sw + 12) + '" height="' + (G.sh + 12) + '" rx="24"/>' +
      '<rect class="r7-glass" x="' + SIDE + '" y="' + TOPB + '" width="' + G.sw + '" height="' + G.sh + '" rx="16"/>' +
      '<rect class="r7-slot" x="' + SLOT.x + '" y="-4" width="' + SLOT.w + '" height="10" rx="5"/>' +
      '</svg>';
  }

  /* ---- sounds (code-made, like File2's bot) ---- */
  const AC = ()=>{ try{ return _ac(); }catch(e){ return null; } };
  /* "oops": a cartoon boing under a short low buzz */
  function ouchSfx(){ const c = AC(); if(c) try{ const t = c.currentTime, o = c.createOscillator(), g = c.createGain(); o.type = "sine";
      o.frequency.setValueAtTime(240, t); o.frequency.exponentialRampToValueAtTime(600, t + .12); o.frequency.exponentialRampToValueAtTime(170, t + .4);
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.14, t + .03); g.gain.exponentialRampToValueAtTime(.0001, t + .46);
      o.connect(g).connect(c.destination); o.start(t); o.stop(t + .5); }catch(e){}
    try{ setTimeout(()=> _tone([150, 112], "square", .2, .024), 360); }catch(e){} }
  /* the chip goes into the slot: a soft clunk and a rising "read" chirp */
  function slotSfx(){ try{ _tone([98, 74], "square", .1, .045); _tone([196], "triangle", .12, .05); }catch(e){}
    [880, 1175, 1568].forEach((f, i)=> setTimeout(()=>{ try{ _tone([f], "sine", .08, .03); }catch(e){} }, 130 + i * 60)); }

  /* ---- THE BOT ---- */
  function bot(par, G){
    const el = add(par, "div", "r7-bot r7-off pv-hide", "width:" + px(G.w) + ";height:" + px(G.h));
    el.innerHTML = art(G) + '<svg class="r7-beams" width="' + G.w + '" height="' + G.h + '" aria-hidden="true"></svg>' +
      '<div class="r7-screen" style="left:' + px(SIDE) + ';top:' + px(TOPB) + ';width:' + px(G.sw) + ';height:' + px(G.sh) + '"></div>';
    const leds = [...el.querySelectorAll(".r7-led")], slot = el.querySelector(".r7-slot"), lens = el.querySelector(".r7-lens");
    const mouth = el.querySelector(".r8-mouthg");
    let lv = 0;
    const cls = (c, ms)=>{ el.classList.remove(c); void el.offsetWidth; el.classList.add(c); if(ms) setTimeout(()=> el.classList.remove(c), ms); };
    const B = { el, G, cells: leds.length, ride: [], screen: el.querySelector(".r7-screen"), beams: el.querySelector(".r7-beams"), lens, slot, mouth,
      get level(){ return lv; },
      place(x, y){ setXY(el, x, y); },
      /* all matched: the pads flare, a bright rising chime */
      /* (round 8) the side slot takes Rohan's slip (or gives out his receipt): it gulps, the slit lights */
      gulp(){ if(!mouth) return; mouth.classList.remove("r8-gulp"); void mouth.getBoundingClientRect(); mouth.classList.add("r8-gulp"); setTimeout(()=> mouth.classList.remove("r8-gulp"), 650); },
      /* the slit in stage px: { x: its left edge, y: its middle } */
      slit(sc){ const e = mouth && mouth.querySelector(".r8-slit"); if(!e) return null; const r = e.getBoundingClientRect(), s = sc.getBoundingClientRect(), k = sc.offsetWidth / (s.width || 1) || 1;
        return { x: (r.left - s.left) * k, y: (r.top - s.top + r.height / 2) * k }; },
      glow(){ el.classList.add("r7-glow"); try{ [880, 1109, 1319, 1760].forEach((f, i)=> setTimeout(()=> _tone([f], "sine", .22, .05), i * 70)); }catch(e){} },
      /* a wrong answer (or a scan that does not match): the visor flickers amber, it dips on its pads and shakes a little - no red */
      err(){ cls("r7-ouch", 900); ouchSfx();
        if(K.reduce()) return;
        try{ el.animate([{ translate: "0 0" }, { translate: "-5px 4px", offset: .2 }, { translate: "5px 3px", offset: .45 }, { translate: "-3px 1px", offset: .7 }, { translate: "0 0" }],
                        { duration: 500, easing: "ease-in-out" }); }catch(e){} },
      /* the right chip: it flies up over to the slot, shrinks to its width and slides in; the slot lights; -> the slot (stage px) -
         where the digits fly out from */
      async feed(card, sc){
        const s0 = K.centre(slot, sc), c0 = K.centre(card, sc), kk = sc.offsetWidth / (sc.getBoundingClientRect().width || 1);
        const w = card.offsetWidth, h = card.offsetHeight, k = Math.min(.6, slot.getBoundingClientRect().width * kk * .9 / w);
        const cl = card.cloneNode(true); cl.removeAttribute("id"); cl.classList.add("vb-feed");
        Object.assign(cl.style, { position: "absolute", left: px(c0.x - w / 2), top: px(c0.y - h / 2), width: px(w), height: px(h), margin: "0", visibility: "visible" });
        const fb = add(sc, "div", ((card.parentElement && card.parentElement.className) || "") + " vb-feedbox"); fb.appendChild(cl); card.style.visibility = "hidden";
        if(typeof gsap !== "undefined" && !K.reduce()){
          try{ playSfxFile("tt_tray_fly", .5); }catch(e){}
          const dx = s0.x - c0.x, dy = s0.y - c0.y - h * k / 2;
          await new Promise(r => gsap.to(cl, { keyframes: [{ x: dx * .5, y: Math.min(0, dy) - 90, scale: (1 + k) / 2, rotation: -6, duration: .34, ease: "power1.out" },
                                                          { x: dx, y: dy, scale: k, rotation: 0, duration: .3, ease: "power2.inOut" }], onComplete: r }));
          await new Promise(r => gsap.to(cl, { y: "+=" + (h * k), clipPath: "inset(0% 0% 100% 0%)", duration: .26, ease: "power2.in", onComplete: r }));
        }
        fb.remove(); cls("r7-gulp", 520); slot.classList.add("r7-in"); setTimeout(()=> slot.classList.remove("r7-in"), 700); slotSfx();
        await K.wait(320); return s0; },
      /* n sparks from p (stage px) into the charge lights, a light each; all lit - it wakes: the lens opens, the antenna lights, a hop */
      async charge(n, p, sc){
        for(let i = 0; i < n && lv < leds.length; i++){ const c = leds[lv];
          if(p && sc && typeof gsap !== "undefined" && !K.reduce()){ const z = add(sc, "i", "r7-zap"), to = K.centre(c, sc); setXY(z, p.x - 9, p.y - 9);
            try{ playSfxFile("tt_tray_fly", .3); }catch(e){}
            await new Promise(r => gsap.to(z, { keyframes: [{ x: (to.x - p.x) * .5, y: Math.min(to.y, p.y) - p.y - 46, scale: 1.4, duration: .2, ease: "power1.out" },
                                                           { x: to.x - p.x, y: to.y - p.y, scale: .6, duration: .18, ease: "power2.in" }], onComplete: r }));
            z.remove(); }
          c.classList.add("on"); lv++;
          try{ const f = 523.25 * Math.pow(2, (lv - 1) / 3); _tone([f, f * 1.25, f * 1.5], "triangle", .26, .07); }catch(e){}
          await K.wait(110); }
        if(lv >= leds.length && el.classList.contains("r7-off")){ el.classList.remove("r7-off"); el.classList.add("r7-on"); cls("r7-hop", 950);
          try{ playSfxFile("tt_machine_happy", .7); }catch(e){}
          if(sc){ const c = K.centre(lens, sc); try{ K.sparkles({ sc }, c.x, c.y, 16); }catch(e){} }
          await K.wait(650); } } };
    return B;
  }

  /* ---- THE BEAMS: rays from the lens to digit cards. Drawn on the layer between the screen's glass and its cards, so a ray passes
     BEHIND every card on its way and ends under the card it reaches (that card is marked by the caller). cls: "soft" (a hint) ---- */
  function beam(B, els, cls){
    const L = B.beams, r0 = L.getBoundingClientRect(), k = B.G.w / (r0.width || 1);
    const g = document.createElementNS(NS, "g"); g.setAttribute("class", "r7-beam" + (cls ? " " + cls : ""));
    g.innerHTML = els.filter(Boolean).map(e =>{ const q = e.getBoundingClientRect(), x = (q.left - r0.left) * k, y = (q.top - r0.top) * k, w = q.width * k, hh = q.height * k;
      const tx = x + w / 2, ty = y + hh / 2;
      return '<polygon class="r7-cone" points="' + [LENS.x - 4, LENS.y, LENS.x + 4, LENS.y, x + w, ty, x, ty].map(v => v.toFixed(1)).join(" ") + '"/>' +
             '<line class="r7-core" pathLength="1" x1="' + LENS.x + '" y1="' + LENS.y + '" x2="' + tx.toFixed(1) + '" y2="' + ty.toFixed(1) + '"/>'; }).join("") +
      '<circle class="r7-flare" cx="' + LENS.x + '" cy="' + LENS.y + '" r="12"/>';
    L.appendChild(g); void g.getBoundingClientRect(); g.classList.add("on");
    return { g, set(c){ g.classList.remove("ok", "bad"); g.classList.add(c); },
      off(){ g.classList.remove("on"); setTimeout(()=> g.remove(), 260); } };
  }
  const unbeam = B => [...B.beams.querySelectorAll(".r7-beam,.r7-ring")].forEach(e => e.remove());
  /* a ring of light from the lens (all matched) */
  function ring(B){ if(K.reduce()) return; const c = document.createElementNS(NS, "circle");
    c.setAttribute("class", "r7-ring"); c.setAttribute("cx", LENS.x); c.setAttribute("cy", LENS.y); c.setAttribute("r", 22); B.beams.appendChild(c);
    c.animate([{ scale: ".3", opacity: .95 }, { scale: "4", opacity: 0 }], { duration: 900, easing: "ease-out", fill: "forwards" }).finished.catch(()=>{}).then(()=> c.remove()); }

  /* ---- THE CHIPS: the number big (digit size F), each digit in its place's colour; a sum: two numbers and + ---- */
  const PL = ["h", "t", "o"];
  const num = n =>{ const s = String(n); return s.split("").map((d, i)=> '<i class="r7-d' + PL[3 - s.length + i] + '">' + d + '</i>').join(""); };
  function chip(o, v, F){
    const parts = String(v).split("+").map(s => s.trim());
    o.classList.add("r7-chip"); if(parts.length > 1) o.classList.add("r7-chip-sum");
    o.setAttribute("aria-label", parts.join(" + ")); o.style.width = px(chipW(v, F)); o.style.height = px(chipH(F)); o.style.setProperty("--r7f", px(F));
    o.innerHTML = '<span class="r7-face"><span class="r7-num">' + parts.map(num).join('<i class="r7-plus">+</i>') + '</span></span><i class="r7-pins" aria-hidden="true"></i>';
  }
  /* a chip's size at digit size F: one number 150 x 124 at 62 px (the design board's); a sum (two numbers) twice as wide */
  const chipW = (v, F)=> Math.round((String(v).split("+").length > 1 ? 5.8 : 2.42) * F);
  const chipH = F => Math.round(2 * Math.max(62, F));
  const GAP = 18;
  const rowW = (opts, F)=> opts.reduce((s, v)=> s + chipW(v, F), 0) + (opts.length - 1) * GAP;

  return { bot, beam, unbeam, ring, chip, chipW, chipH, rowW, GAP, SIDE, TOPB, BOTB, DOME, UP, DOWN, LENS, MOUTH };
})();
