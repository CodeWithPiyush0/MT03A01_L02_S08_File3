/* [cover hto_truck] (MT03A01_L02_S08 round 2, point 2: "We need to changes the cover page, also the main rectangular area should
   also be same as my file2") File2's cover card (52 px from every edge, 1229 x 646, its 8 px white border - .sg-tt .sg-story),
   and on it this lesson's story, in step with the greeting (vo_landing: «नमस्ते दोस्तों! मैं हूँ स्विफ्टी! आज रोहन के गोदाम में,
   हम जोड़ से घटाव की जाँच करना सीखेंगे।» - its words' times from the voice's own word marks, card landing_hero.t): the truck
   drives up to Rohan's godown (नमस्ते); at «गोदाम» the take-away writes itself on the truck's side, 245 − 123 = 122; at «जोड़»
   its check comes under it, 122 + 123 = ?; at «जाँच» the answer is 245 - both 245s glow green; at «सीखेंगे» a सही stamp.
   It restarts with the greeting, plays once, no sounds. Play waits for it (sg-cover-built), as File2's. */
(function(){
  const hero = CARD.landing_hero, gate = $("startGate");
  if(!hero || hero.kind !== "hto_truck" || !gate || typeof gsap === "undefined" || typeof HTOI === "undefined" || typeof ART3 === "undefined") return;
  const card = gate.querySelector(".sg-card"); if(!card) return;
  gate.classList.add("sg-tt", "sg-story");
  const K = PVK, px = K.px, T0 = Object.assign({ go: .3, sub: 3.9, add: 5, ok: 6.2, stamp: 7 }, hero.t || {});
  const a = +hero.a || 245, b = +hero.b || 123, q = a - b;
  /* scene px (1213 x 630): the title over y 29-118; Play a circle at (606, 548) r 70; Swiftie at the bottom-left corner */
  const GY = 466;
  const scene = document.createElement("div"); scene.className = "cb-scene g3-cover";
  scene.setAttribute("role", "img"); scene.setAttribute("aria-label", CARD.title.hi);
  scene.innerHTML = '<svg class="g3-cv-bg" viewBox="0 0 1213 630" preserveAspectRatio="none" aria-hidden="true">' +
    '<defs><linearGradient id="g3cvs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#BFE5FF"/><stop offset="1" stop-color="#F2FAFF"/></linearGradient>' +
    '<pattern id="g3cvw" width="64" height="32" patternUnits="userSpaceOnUse"><rect width="64" height="32" fill="#F4CF96"/><path d="M0 31.5H64" stroke="#E2B776" stroke-width="2"/></pattern></defs>' +
    '<rect width="1213" height="' + GY + '" fill="url(#g3cvs)"/>' +
    '<ellipse cx="190" cy="196" rx="64" ry="22" fill="#fff" opacity=".9"/><ellipse cx="236" cy="182" rx="44" ry="20" fill="#fff" opacity=".9"/><ellipse cx="760" cy="150" rx="54" ry="18" fill="#fff" opacity=".8"/>' +
    '<rect y="' + GY + '" width="1213" height="' + (630 - GY) + '" fill="#9FB0C2"/><rect y="' + GY + '" width="1213" height="6" fill="#8597AB"/>' +
    '<path d="M0 ' + (GY + 64) + 'H1213" stroke="#fff" stroke-width="6" stroke-dasharray="40 30" opacity=".75"/>' +
    '<path fill-rule="evenodd" fill="url(#g3cvw)" stroke="#D5A35E" stroke-width="5" d="M880 232H1225V' + GY + 'H880Z M915 292H1110V' + GY + 'H915Z"/>' +
    '<rect x="915" y="292" width="195" height="' + (GY - 292) + '" fill="#3A2A18" opacity=".3"/>' +
    '<rect x="905" y="280" width="215" height="14" rx="5" fill="#B07A3E"/><rect x="915" y="294" width="195" height="20" fill="#8EA3BC"/>' +
    '<polygon points="850,238 930,196 1225,196 1225,238" fill="#5B8FC9" stroke="#3F72A6" stroke-width="5" stroke-linejoin="round"/>' +
    '<g class="g3-cv-stock">' + [[930, 416], [962, 416], [994, 416], [946, 380], [978, 380], [962, 344]].map(([x, y])=> '<rect x="' + x + '" y="' + y + '" width="30" height="34" rx="4" fill="#DDA766" stroke="#A8743A" stroke-width="2.5"/><rect x="' + (x + 12) + '" y="' + y + '" width="6" height="34" fill="#F2D39B"/>').join("") + '</g>' +
    '</svg><b class="g3-sign g3-cv-sign">गोदाम</b>';
  card.insertBefore(scene, card.firstChild);
  const stg = K.add(scene, "div", "pv-stage g3-cv-stage");
  /* the truck: its board holds the two lines */
  const F = 34, HS = HTOI.hsumOf(F, false, true), BP = 12, bw = Math.ceil(HS.HW + 2 * BP), bh = Math.ceil(2 * (HS.hup + HS.hdown) + 12 + 2 * BP);
  const Z = ART3.size(bw, bh), kx = 856 - Z.TW, ky = GY + 14 - Z.TH;
  const TK = ART3.truck(stg, { bw, bh, color: "orange" }); TK.place(kx, ky); TK.board.classList.add("g3-crates");
  /* (round 4, points 1 and 10) the cover speaks the lesson's new look: bare digits, no green, no «सही» stamp */
  scene.classList.add("g4-bare");
  const lx = BP + (bw - 2 * BP - HS.HW) / 2, ly = [BP + HS.hup, BP + HS.hup + HS.hdown + 12 + HS.hup];
  let W1 = null, V = null, tl = null, finished = false;
  const built = ()=>{ finished = true; if(!window.__sgCoverBuilt){ window.__sgCoverBuilt = true; document.dispatchEvent(new Event("sg-cover-built")); } };
  function build(){
    if(tl) tl.kill();
    [W1, V].forEach(S =>{ if(S) S.all().forEach(e => e.remove()); });
    W1 = HTOI.hsum(TK.board, { x: lx, y: ly[0], F, top: a, bot: b, op: "−", ans: q, tag: "घटाव", tagCls: "pvi-tag-sub", tagLeft: true });
    V = HTOI.hsum(TK.board, { x: lx, y: ly[1], F, top: q, bot: b, op: "+", ans: null, tag: "जाँच", tagCls: "pvi-tag-chk", tagLeft: true });
    const parts = S => [[S.tag, S.a], [S.sign, S.b], [S.line, S.q]];
    gsap.set([].concat(W1.all(), V.all()), { opacity: 0 });
    gsap.set(TK.el, { x: -(kx + Z.TW + 30) });
    finished = false;
    tl = gsap.timeline({ paused: true, onComplete: built }); scene._coverTimeline = tl;
    /* «नमस्ते»: the truck drives up (its wheels turn while it moves), a little rock as it stops */
    tl.call(()=> TK.el.classList.add("tk-go"), null, T0.go)
      .to(TK.el, { x: 0, duration: 2.1, ease: "power2.out" }, T0.go)
      .call(()=>{ TK.el.classList.remove("tk-go"); TK.el.classList.remove("tk-stop"); void TK.el.offsetWidth; TK.el.classList.add("tk-stop"); }, null, T0.go + 2.1);
    /* «गोदाम»: the sign nods, the stock hops; the take-away writes itself */
    tl.to(scene.querySelector(".g3-cv-sign"), { scale: 1.18, duration: .18, yoyo: true, repeat: 1, ease: "power1.out" }, T0.sub - .5);
    parts(W1).forEach((p, i)=> tl.fromTo(p, { opacity: 0, y: -26, scale: .6 }, { opacity: 1, y: 0, scale: 1, duration: .42, ease: "back.out(2)" }, T0.sub + i * .32));
    /* «जोड़»: its check under it, the answer still a ? */
    parts(V).forEach((p, i)=> tl.fromTo(p, { opacity: 0, y: -26, scale: .6 }, { opacity: 1, y: 0, scale: 1, duration: .42, ease: "back.out(2)" }, T0.add + i * .3));
    /* «जाँच»: 245 is written, and both 245s light together (the voice-sync halo, as the T pages' match) - no green, no stamp */
    const lit = on => [W1.a, V.q].forEach(e =>{ if(e) e.querySelectorAll(".pv-d").forEach(d => d.classList.toggle("g4-say", on)); });
    tl.call(()=>{ V.setNum("q", a); V.q.classList.add("pvi-df1"); lit(true); TK.el.classList.remove("tk-happy"); void TK.el.offsetWidth; TK.el.classList.add("tk-happy"); }, null, T0.ok)
      .call(()=> lit(false), null, T0.stamp + .6).to({}, { duration: .5 }, T0.stamp + .6);
  }
  const final = ()=>{ if(tl) tl.kill(); gsap.set(TK.el, { x: 0 }); gsap.set([].concat(W1.all(), V.all()), { opacity: 1, y: 0, scale: 1 }); V.setNum("q", a); built(); };
  build();
  let restart = false;
  document.addEventListener("sg-greeting-start", ()=>{ if(!finished) restart = true; });
  const tick = ()=>{
    if(!scene.isConnected){ if(tl) tl.kill(); return; }
    const active = document.body.classList.contains("is-start") && !gate.classList.contains("hidden") && !document.getElementById("bootLoader");
    if(finished){}
    else if(scene._reviewHold || !active || document.hidden || (typeof GamePause !== "undefined" && GamePause.paused)) tl.pause();
    else if(matchMedia("(prefers-reduced-motion:reduce)").matches) final();
    else { if(restart){ restart = false; build(); } tl.play(); }
    scene.dataset.phase = finished ? "done" : tl.time() < T0.sub ? "drive" : tl.time() < T0.ok ? "write" : "check";
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
})();
