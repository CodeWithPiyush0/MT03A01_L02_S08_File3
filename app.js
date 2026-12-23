/* [pause] user 2026-10-23: "when I switch tab or minimise the browser the game should be paused, and when I come back it
   should resume". While the page is hidden: every timer the game set is frozen with the time it had left (the steps of a
   page, its waits, its 7s reminders, the clip watchdogs), every animation (CSS and WAAPI) is paused, the voice, the sound
   effects and the music pause and WebAudio is suspended. Back on the page all of it carries on from where it stopped -
   the voice-synced steps follow the clip's own time, so they stay in sync. (setInterval is left alone: the blinks and
   twinkles it drives already skip a hidden page.) */
const GamePause = (function(){
  const _st = window.setTimeout.bind(window), _ct = window.clearTimeout.bind(window);
  const T = new Map(); let seq = 1e7, paused = false, anims = [], media = [], ctxs = [];
  const arm = (id, t)=>{ t.at = performance.now(); t.real = _st(()=>{ T.delete(id); t.fn(...t.args); }, t.ms); };
  window.setTimeout = function(fn, ms, ...args){
    if(typeof fn !== "function") return _st(fn, ms);
    const id = ++seq, t = { fn, args, ms: Math.max(0, +ms || 0), at: 0, real: 0 };
    T.set(id, t); if(!paused) arm(id, t); return id; };
  window.clearTimeout = function(id){ const t = T.get(id); if(t){ _ct(t.real); T.delete(id); } else _ct(id); };
  function pause(){
    if(paused) return; paused = true; const now = performance.now();
    T.forEach(t =>{ _ct(t.real); t.ms = Math.max(0, t.ms - (now - t.at)); });
    try{ anims = document.getAnimations().filter(a => a.playState === "running"); anims.forEach(a => a.pause()); }catch(e){ anims = []; }
    media = [...document.querySelectorAll("audio, video")].concat(typeof voEl !== "undefined" ? [voEl] : [],
              typeof _sfxPool !== "undefined" ? _sfxPool : [], (typeof BGM !== "undefined" && BGM.el) ? [BGM.el] : []);
    media = [...new Set(media)].filter(m => m && !m.paused && !m.ended); media.forEach(m =>{ try{ m.pause(); }catch(e){} });
    ctxs = [typeof _juiceAC !== "undefined" ? _juiceAC : null, typeof _actx !== "undefined" ? _actx : null].filter(c => c && c.state === "running");
    ctxs.forEach(c =>{ try{ c.suspend(); }catch(e){} });
  }
  function resume(){
    if(!paused) return; paused = false;
    ctxs.forEach(c =>{ try{ c.resume(); }catch(e){} }); ctxs = [];
    media.forEach(m =>{ try{ m.play().catch(()=>{}); }catch(e){} }); media = [];
    anims.forEach(a =>{ try{ if(a.playState === "paused") a.play(); }catch(e){} }); anims = [];
    T.forEach((t, id)=> arm(id, t));
  }
  document.addEventListener("visibilitychange", ()=>{ if(document.hidden) pause(); else resume(); });
  return { pause, resume, get paused(){ return paused; } };
})();
const CARD = JSON.parse(document.getElementById('cardData').textContent);
  const AUDIO_EXT = (CARD.assets && CARD.assets.audio_ext) || "ogg";  // Ogg/Opus (every lesson's audio since 2026-10-06; Chrome/Edge/Firefox, Safari 18.4+)
  const IMG_EXT   = (CARD.assets && CARD.assets.img_ext)   || "webp"; // WebP (all still art; Chrome/Edge/Firefox/Safari 14+) — twin of AUDIO_EXT (fixes A3)
  const ENGINE_VERSION = "2026.07.16i-r4-unified";  // ENGINE STAMP — the receipt (verify_bundle.py) asserts a built game carries THIS exact string; a stale/divergent engine → hard FAIL, so the wrong engine can never silently ship. BUMP IN LOCKSTEP with engine_guard.py + swiftpal_build.py + unified_build.py + verify_bundle.py on EVERY engine change (r2: drag/pattern feedback standard + PHASE_TRANSITION; r3c: off-white toybox bg, dual-coded counting options numeral+hand, full-body landing mascot, true-corner square/rect; r3d: Swiftie mouth-stops-when-silent (still frame), Arabic display numerals 1/2/3, landing shows full 1..n hand row, volume-chip aligned in header pill); r4: additive number-sequence path modules MEET_SEQUENCE + SEQUENCE_COMPLETE + SEQUENCE_NEXT (MTKGA01_L02_S04 "completes a number sequence within 20") — purely additive, existing lessons untouched. r4-landing (16c): landing recomposed to match reference — small corner mascot (230px, was 300), content re-centered (dropped padding-left:300 right-shift hack), VO chip moved from top-right to the mascot's shoulder (left:150/bottom:34, 58px). CSS-only; supersedes the 16b right-shift overlap fix.; 16d: TRUNK MERGE — unified the two diverged engine lines at base 12d: the 15e mechanics trunk (CONSERVE_COUNT + COUNT_ACTION + COUNT_DRAG_MATCH + ORDER_BY_WEIGHT + PICK_SET_BY_NUMBER, per_row/dense count-set grouping, bigNumCell numeral-only test options, title_first landing order) + the 16c r4 design trunk (boot loader, peek phase-transition, concept-strip landing, DS header, flat CTAs, sunburst/star-burst celebration, recomposed corner-mascot landing). Nothing dropped from either line. 16e: landing count-hero hand sizing FIXED — the .sg-hero sizing selectors never matched (template uses .sg-art); hands rendered natural-size, overflowing the card (title pushed outside the box, numeral-1 hidden behind the mascot — user-visible on MTKGA01_L02_S01). Retargeted to .sg-art .sg-hand/.sg-hand-cell/.sg-hand-num (112px; image-hero landings untouched). CSS-only. 16f: INTRO strip fit-or-wrap — old sizing assumed 1220px + a -100px breakout and punched wide strips (10 numerals, 7+ letters) through the tut-frame borders; now sized to the frame (960) and wrapping into two balanced rows below the 110px touch floor. Fixes MTKGA01_L02_S01 s00 (user-caught live) AND the HIKGH04_P2 letter-row daylight item.
  try { window.SWIFTPAL_ENGINE = ENGINE_VERSION; } catch(e){}
const $ = id => document.getElementById(id);

/* ---------- 1. SCALE THE 1333x750 STAGE - ON EVERY SCREEN ----------
   [responsive] (review 2026-10-01: "make my game all screen responsive"). The lesson is ONE fixed 1333x750 stage,
   scaled as a whole to the largest size the screen holds (contain-fit) and never re-laid-out: in a measuring game
   the sizes ARE the content (each object is exactly n blocks long), so nothing may reflow on a phone. Every other
   shape of screen is handled AROUND the stage:
   - viewport-fit=cover (index.html): the page fills the whole screen, notch and home bar included, and the STAGE is
     fitted inside the safe area (env(safe-area-inset-*)) - no button ever sits under a notch or the home bar.
   - the bands a stage leaves (above and below it on a 4:3 iPad, beside it on a 20:9 phone) show the slide's OWN
     backdrop, mirrored at the stage's edge (bleed below): the room, the yard, the fridge door simply carry on.
   - a phone or tablet held upright: a "turn it" card over the lesson (html.ask-rotate); a voice line that was
     speaking waits for the turn back, then goes on.
   - a phone/tablet BROWSER goes full screen on the play tap, and stays landscape where it can (Android).
   Pointer maths everywhere reads --scale at the moment it runs, so drags stay exact at every size. */
const Screen = (function(){
  const root = document.documentElement;
  let probe = null, asking = false, heldVO = false, bleedQueued = false;
  function safe(){
    if(!probe){ probe = document.createElement("div"); probe.setAttribute("aria-hidden", "true");
      probe.style.cssText = "position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;pointer-events:none;" +
        "padding:env(safe-area-inset-top,0px) env(safe-area-inset-right,0px) env(safe-area-inset-bottom,0px) env(safe-area-inset-left,0px)";
      (document.body || root).appendChild(probe); }
    const cs = getComputedStyle(probe);
    return { t: parseFloat(cs.paddingTop) || 0, r: parseFloat(cs.paddingRight) || 0, b: parseFloat(cs.paddingBottom) || 0, l: parseFloat(cs.paddingLeft) || 0 };
  }
  function touch(){ try{ return matchMedia("(pointer: coarse)").matches; }catch(e){ return false; } }
  function fit(){
    const vw = (window.visualViewport ? window.visualViewport.width  : root.clientWidth)  || window.innerWidth;
    const vh = (window.visualViewport ? window.visualViewport.height : root.clientHeight) || window.innerHeight;
    const sa = safe(), aw = Math.max(1, vw - sa.l - sa.r), ah = Math.max(1, vh - sa.t - sa.b);
    // contain-fit, scaling UP to fill the screen (no 1x cap, no margin) so a 16:9 viewport is covered edge-to-edge
    const s = Math.min(aw / 1333, ah / 750);
    root.style.setProperty("--scale", s);
    root.style.setProperty("--safe-dx", (sa.l - sa.r) / 2 + "px");   // centred in the safe area, not the whole screen
    root.style.setProperty("--safe-dy", (sa.t - sa.b) / 2 + "px");
    root.classList.toggle("bands-x", vw - 1333 * s > 1);              // (QA hooks: which bands the bleed fills)
    root.classList.toggle("bands-y", vh - 750 * s > 1);
    rotate(touch() && vh > vw * 1.1);
  }
  function rotate(on){
    if(on === asking) return;
    asking = on; root.classList.toggle("ask-rotate", on);
    try{                                                              // (voEl: the one VO element, below - not there yet on the first fit)
      if(on && !voEl.paused && !voEl.ended){ voEl.pause(); heldVO = true; }
      else if(!on && heldVO){ heldVO = false; voEl.play().catch(()=>{}); }
    }catch(e){}
  }
  /* a phone/tablet browser: full screen, landscape-locked where the browser can (Android Chrome). Called from a tap.
     Never on a desktop, inside an embedding page, or in a host app's WebView - those run the screen themselves. */
  function fullscreen(){
    try{
      const bridge = window.SwiftPAL && window.SwiftPAL._platform;
      if(!touch() || window.self !== window.top || (bridge && bridge !== "web") || /; wv\)/.test(navigator.userAgent)) return;
      const req = root.requestFullscreen || root.webkitRequestFullscreen;
      if(!req || document.fullscreenElement || document.webkitFullscreenElement) return;
      const lock = ()=>{ try{ screen.orientation.lock("landscape").catch(()=>{}); }catch(e){} };
      const p = req.call(root, { navigationUI: "hide" });
      if(p && p.then) p.then(lock, ()=>{}); else lock();
    }catch(e){}
  }
  /* the bands: 8 mirrored copies of the stage's own backdrop around it (index.html #stageBleed), kept in step with every
     change of it - a slide's data-bg and --horizon, the tutorial's white, the landing's and the end's transparency.
     While a hint card dims the stage, they dim with it (.dim). */
  function bleed(){
    bleedQueued = false;
    const st = document.getElementById("stage"), b = document.getElementById("stageBleed");
    if(!st || !b) return;
    /* (review 2026-10-07 "fix these line cuts": at a fractional --scale the stage's background COLOUR was painted to its
       very edge but its picture stopped short of the last device column, so the colour - the floor's, under every room
       picture - showed as a 1px line down the stage's right side. The colour now lies on an underlay 1px inside the
       stage (.stage-wrap.bg-under::before, --stage-bg) and the stage's own is transparent: the edge column is picture
       + band only. The wrap is not observed, so toggling its class to read the slide's colour starts no loop.) */
    const wrap = st.parentElement; wrap.classList.remove("bg-under");
    const cs = getComputedStyle(st), factory = st.dataset.bg === "factory";
    /* The table veil temporarily hides the stage's wall to prevent an edge seam.
       Mirror the factory's actual wall, never that temporary transparent state. */
    const color = factory ? "rgb(248, 208, 143)" : cs.backgroundColor;
    const image = factory ? 'url("assets/game/bg_front.webp")' : cs.backgroundImage;
    const css = "background-color:" + color + ";background-image:" + image + ";background-size:" + cs.backgroundSize +
                ";background-position:" + cs.backgroundPosition + ";background-repeat:" + cs.backgroundRepeat;
    wrap.style.setProperty("--stage-bg", color); wrap.classList.add("bg-under");
    if(b._css === css) return;
    b._css = css; b.dataset.bg = st.dataset.bg || "";
    for(const i of b.children) i.style.cssText = css;
  }
  function queueBleed(){ if(!bleedQueued){ bleedQueued = true; requestAnimationFrame(bleed); } }
  /* Mirror the background-only camera frame, without copying the table or UI.
     At rest, matching CSS layers keep the outside panels in the same view. */
  function camera(t, frame){
    const st=$("stage"), b=$("stageBleed"); if(!st||!b)return;
    const on=t!=null; b.classList.toggle("camera-bleed",on);b.classList.toggle("camera-frame",on&&!!frame);st.classList.toggle("camera-bg-active",on);
    st.classList.toggle("camera-bg-top",on&&t>=1);
    if(!on)return;
    for(const panel of b.children)if(!panel.querySelector(".camera-garden-front")){
      for(const name of ["front","top"]){const layer=document.createElement("span");layer.className="camera-garden-"+name;panel.appendChild(layer);}
    }
    const values={"front-y":-470*t,"front-h":750+110*t,"top-x":-32*(1-t),"top-y":-90*(1-t),"top-w":1333+64*(1-t),"top-h":750+140*(1-t)};
    for(const [key,value] of Object.entries(values))root.style.setProperty("--camera-"+key,value+"px");
    root.style.setProperty("--camera-blend",Math.max(0,Math.min(1,(t-.08)/.78)));
    if(frame){
      const wide=root.classList.contains("bands-x"),tall=root.classList.contains("bands-y");
      for(const panel of b.children){
        const corner=/b-(tl|tr|bl|br)/.test(panel.className);
        const visible=corner?wide&&tall:(panel.classList.contains("b-l")||panel.classList.contains("b-r"))?wide:tall;
        if(!visible)continue;
        let copy=panel.querySelector(".camera-garden-frame");
        if(!copy){copy=document.createElement("canvas");copy.className="camera-garden-frame";copy.width=frame.width;copy.height=frame.height;panel.appendChild(copy);}
        const ctx=copy.getContext("2d");ctx.clearRect(0,0,copy.width,copy.height);ctx.drawImage(frame,0,0);
      }
    }
  }
  function watch(){
    const st = document.getElementById("stage");
    if(!st || !window.MutationObserver) return;
    const mo = new MutationObserver(queueBleed);
    mo.observe(st, { attributes: true, attributeFilter: ["class", "style", "data-bg"] });
    mo.observe(document.body, { attributes: true, attributeFilter: ["class"] });
    mo.observe(root, { attributes: true, attributeFilter: ["class"] });
    const ra = document.getElementById("rotateAsk"); if(ra) ra.addEventListener("click", fullscreen);   // Android: the tap itself turns the screen
    queueBleed();
  }
  window.addEventListener("resize", fit);
  window.addEventListener("load", fit);
  if(window.visualViewport) window.visualViewport.addEventListener("resize", fit);
  fit(); watch();
  return { fit: fit, fullscreen: fullscreen, bleed: queueBleed, camera };
})();

/* ---------- 2. SIGNAL BUS + OFFLINE TELEMETRY ---------- */
/* TELEMETRY: offline self-capture. Every signal is buffered to localStorage so
   the run survives a reload / works with NO host app. A full results record can
   be pulled via GameBus.downloadResults() (or the ?dev=1 button on the end
   screen). If `endpoint` is set AND the device is online, the final record is
   also POSTed — left null so the lesson is fully offline by default. */
const TELEMETRY = {
  endpoint: null,   // e.g. "https://lrs.example.com/swiftpal" — null = offline only
  storageKey: "swiftpal:run:" + CARD.skill_code + "_" + (CARD.part_label || "P1")
};
/* ===== QA CHECKLIST [14]: xAPI VERB LAYER =================================
   The engine emits 36 GameBus signals but none of the seven required xAPI
   verbs. This layer maps the ones that already have a signal and fires the
   rest explicitly. context echoes context_id / journey_id / medium straight
   off the launch URL and always carries skill_code. */
const XAPI = window.XAPI = (function(){
  var q; try{ q = new URLSearchParams(location.search); }catch(e){ q = { get:function(){ return null; } }; }
  var startedAt = Date.now();
  var ctx = { skill_code: CARD.skill_code, lo_code: CARD.lo_code,
              context_id: q.get("context_id"), journey_id: q.get("journey_id"),
              medium: q.get("medium") || CARD.medium || "hi" };
  /* [QA 14] question_format per answerable slide type (HI01's enum). */
  var QUESTION_FORMAT = { PV_SUB:"mcq", MENTAL_SUB:"mcq" };
  var log = [], fired = {};
  /* send(verb, object, result): builds the standard { verb, object, result, context } statement
     (HI01 shape) and hands it to the platform bridge - SwiftPAL.sendEvent -> Android / iOS / web.
     Falls back to a direct postMessage only if the bridge is absent (standalone dev).
     context echoes context_id / journey_id / medium off the launch URL, always carries skill_code,
     and on a slide-level verb adds question_id / question_index / template / question_format / phase. */
  function send(verb, object, result){
    var o = object || {}, sl = null;
    try{ if(o.slide_id) sl = CARD.slides.find(function(x){ return x.id === o.slide_id; }) || null; }catch(e){}
    var c = Object.assign({}, ctx, { session_ms: Date.now() - startedAt });
    if(sl){ Object.assign(c, { question_id: sl.id, question_index: CARD.slides.indexOf(sl), template: sl.type,
                               question_format: (sl.data && sl.data.answer === "numpad") ? "numeric_input" : (QUESTION_FORMAT[sl.type] || null), phase: sl.phase }); }
    var statement = { verb: verb, object: o, result: result || {}, context: c };
    log.push(Object.assign({ ts: Date.now() }, statement));
    try{
      if(window.SwiftPAL && typeof window.SwiftPAL.sendEvent === "function") window.SwiftPAL.sendEvent(statement);
      else window.parent && window.parent.postMessage({ type:"swiftpal:xapi", statement: statement }, "*");
    }catch(e){}
    try{ console.log("[xapi]", verb, statement); }catch(e){}
    return statement;
  }
  return { ctx:ctx, log:log, send:send,
           once:function(v,o,r){ if(fired[v]) return null; fired[v]=1; return send(v,o,r); },
           hasFired:function(v){ return !!fired[v]; } };
})();
/* signal -> verb, for the three that already have a 1:1 signal */
const XAPI_MAP = { slide_entered:"screen_viewed", hint_shown:"hint_used", audio_replay:"audio_replayed" };
const XAPI_ANSWERABLE = ["PV_SUB","MENTAL_SUB","PV_ADD","MENTAL_ADD","ADD_GAME","HTO_MAT","HTO_PICK","HTO_ORDERS","HTO_SWEETS","HTO_VSUB","HTO_VMENTAL","HTO_VFIX","HTO_ROCKET","HTO_INV","HTO_ADD3","HTO_CHECK"];   /* slide types that send question_started */

/* [QA 01] The game's internal bus is GameBus (window.GameBus). The global SwiftPAL name belongs to
   the platform bridge (swiftpal-bridge.js, loaded first), which XAPI.send() hands each statement to.
   This bus used to be called SwiftPAL itself, which took the name the host bridge needs. */
const GameBus = window.GameBus = {
  signals: [],
  validatorReport: { missing_signals: [], errors: [], passed: false },
  firedSet: new Set(),
  startedAt: Date.now(),
  emit(name, payload){
    const evt = Object.assign({
      ts: Date.now(),
      skill_code: CARD.skill_code,
      lo_code: CARD.lo_code,
      signal: name
    }, payload || {});
    this.signals.push(evt);
    this.firedSet.add(name);
    /* [14] fan the mapped signals out as xAPI verbs */
    /* a MANUAL hint_shown is a bulb tap, whose hint_used the capture listener on #hintBtn already
       sent - mapping it too would log the verb twice ([QA 14] no duplicated verbs). */
    /* [QA 14] one verb per screen, as HI01 does: an answerable slide sends question_started
       (mountSlide), everything else screen_viewed - never both for the same slide. */
    try{ if(XAPI_MAP[name] && !(name === "hint_shown" && payload && payload.manual)
            && !(name === "slide_entered" && payload && XAPI_ANSWERABLE.indexOf(payload.type) >= 0))
           XAPI.send(XAPI_MAP[name], { slide_id: payload && payload.slide_id }, payload || {}); }catch(e){}
    try{ console.log("[signal]", name, evt); }catch(e){}
    /* [QA 14] NOISE CONTROL (as HI01): the raw signal firehose is DEV-ONLY. Production hosts receive
       only the 7 xAPI verbs through the bridge. */
    if(new URLSearchParams(location.search).has("dev")){
      try{ window.parent?.postMessage({type:"swiftpal:signal", payload: evt}, "*"); }catch(e){}
    }
    this.persist();
  },
  /* full results record (used for download / POST / end-of-lesson dump) */
  exportResults(){
    const ms = (typeof state!=="undefined") ? state.masteryAttempts : 0;
    const mh = (typeof state!=="undefined") ? state.masteryHits : 0;
    return {
      skill_code: CARD.skill_code, lo_code: CARD.lo_code, part: CARD.part_label || null,
      started_at: this.startedAt, exported_at: Date.now(),
      mastery: { hits: mh, attempts: ms, score: ms ? mh/ms : 0 },
      validatorReport: this.validatorReport,
      signals: this.signals
    };
  },
  /* silent: flush the running buffer to localStorage (survives reload / offline) */
  persist(){
    try{ localStorage.setItem(TELEMETRY.storageKey, JSON.stringify(this.exportResults())); }
    catch(e){ /* private mode / quota — non-fatal, postMessage + memory still work */ }
  },
  /* pull the run as a JSON file (teacher/dev; not in the child's flow) */
  downloadResults(){
    try{
      const blob = new Blob([JSON.stringify(this.exportResults(), null, 2)], {type:"application/json"});
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url; a.download = CARD.skill_code + "_" + (CARD.part_label||"P1") + "_results.json";
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(()=> URL.revokeObjectURL(url), 1000);
    }catch(e){ console.error("[telemetry] download failed", e); }
  }
};

/* ---------- 3. AUDIO ---------- */
let isPlaying=false, currentAudio=null;
function setPlaying(on){
  if(isPlaying && !on) _voEndAt = performance.now();   // (the idle timers count from here - pvIdleT)
  // the dynamic Swiftie sits header-left; the audio chips pulse to signal playback. r4/F1: share the
  // .playing toggle across the header chip AND the tut-card replay chip (the header is hidden in the
  // tut frame, so the in-card .tut-audio is the only visible affordance and must react to VO too).
  isPlaying=on;
  document.body.classList.toggle("vo-busy", !!on);   // user 2026-10-26: while a voice line plays nothing on the page takes a tap (style.css)
  /* user 2026-11-20 (as File6, File4's logic): every speaker - the cover's, the header chip, the teaching card's - is greyed and takes
     no tap while a voice plays (body.spk-busy), and stays so 0.7s after it stops, so it never flashes blue between two lines */
  clearTimeout(setPlaying._spkT);
  if(on){ document.body.classList.add("spk-busy"); navHold(true); }
  else { const back = ()=>{ if(!isPlaying){ document.body.classList.remove("spk-busy"); navHold(false); } };
    setPlaying._spkT = setTimeout(back, 700);
    /* (round 30 - File1's QA 2026-12-17: "after wrong attempt swifty get sad … speaker button get disabled which is correct but
       there is slight delay in enabling speaker button") the line over and the page WAITING FOR THE CHILD (its build / cards /
       keypad step live and not busy - pvReplay's waits, read once the line's end work has run): the speaker is back at once,
       with Swiftie - not 0.7s after. Between two lines of a page (its step busy) the 0.7s hold as before, so it never flashes
       blue between them */
    setTimeout(()=>{ if(!isPlaying && state.pvWaiting && state.pvWaiting()){ clearTimeout(setPlaying._spkT); back(); if(state.pvSync) state.pvSync(); } }, 0); }
  bgmDuck();
  /* [QA 05] only the chip the audio is actually coming FROM animates, and only one at a time.
     It used to pulse every chip for every sound - option words, feedback, the count-aloud. */
  const src = on && currentAudio ? srcOf(currentAudio) : null;
  const from = on ? chipFor(src) : null;
  document.querySelectorAll(".audio-chip, .tut-audio, .sg-vo").forEach(c => c.classList.toggle("playing", c === from));
  const sgv = document.getElementById("sgVo"); if(sgv) sgv.setAttribute("aria-disabled", String(sgv === from));   // (QA checklist: disabled while the greeting speaks - .sg-vo.playing)
  if(typeof pvChipPaint === "function" && state && state.seqTalk) pvChipPaint();   // (the page still talking: the chip's pulse stays on)
  swApplyPose();   // freeze/unfreeze Swiftie's mouth: animate only while a clip is sounding
}
/* [QA 15] ONE reusable VO element, not a new Audio() per clip. Every clip used to get its own
   element and none was ever released: ~150 live media players by the last question, and the
   renderer crashed there on every full playthrough (Android WebViews cap players far lower).
   _playTok retires a superseded clip's callbacks, so a stopped clip can never fire onEnd late. */
const voEl = new Audio(); voEl.preload = "auto";
let _playTok = 0;
/* chipFor(src): the ONE chip a clip belongs to, or null. The landing greeting belongs to the
   landing chip; a slide's own lines (prompt / ask / conclude ...) to that slide's chip - the in-card
   tutorial chip when the tutorial frame is up, else the header chip. Feedback, option words and
   the count-aloud belong to no chip, so no chip moves for them. */
const _FEEDBACK_KEYS = { correct:1, try_again:1, hint:1, hint1:1, reveal:1, sfx:1 };
function chipFor(src){
  if(!src || typeof CARD === "undefined") return null;
  const gate = document.getElementById("startGate");
  if(gate && !gate.classList.contains("hidden")){
    const land = (CARD.assets && CARD.assets.audio && CARD.assets.audio.vo_landing) || "";
    return land && src.indexOf(land) >= 0 ? document.getElementById("sgVo") : null;
  }
  const sl = CARD.slides[state.idx];
  if(!sl || !sl.audio) return null;
  const own = Object.keys(sl.audio).some(k => !_FEEDBACK_KEYS[k] && src === audioFor(sl, k));
  if(!own) return null;
  return document.querySelector("#slideHost .tut-audio") || document.getElementById("audioChip");
}
/* [QA 11] replay-chip guard (HI01 [24a N8]): a replay tap while a clip is sounding is ignored.
   play() stops the current clip, and a paused clip never fires its end callback - so a replay
   mid-count froze DEMO_COUNT (आगे never unlocked) and mid-answer-word lost the auto-advance.
   The tap still reports audio_replayed (flagged ignored), so every tap is logged. */
function replayTap(slide, src){
  state.audioReplays++;
  const busy = isPlaying || state.speakerLive === false;
  GameBus.emit("audio_replay", { slide_id: slide ? slide.id : "landing", phase: slide ? slide.phase : "landing",
    count: state.audioReplays, src: src, ignored_while_playing: busy });
  return !busy;
}
function stopAudio(){
  _playTok++;
  voEl.onended = voEl.onerror = null;
  try{ voEl.pause(); }catch(e){}
  currentAudio=null;
  setPlaying(false);
}
/* play(src, onEnd): real clip if the path exists; silent beat if missing/blocked. */
function play(src, onEnd, owner, from){
  if(owner !== undefined && owner !== _mountTok) return;
  stopAudio(); setPlaying(true);
  const tok = _playTok, mount = _mountTok;
  let done=false; const fire=()=>{ if(done || tok !== _playTok || mount !== _mountTok) return; done=true; currentAudio=null; setPlaying(false); if(onEnd) onEnd(); };
  if(src){
    const a = voEl; currentAudio = a;
    let retried = false;
    a.onended = ()=>{ if(a.ended) fire(); };
    /* the clip's blob: copy failed (Assets): the file's own URL, once; anything else - a silent beat, then on */
    a.onerror = ()=>{ if(tok !== _playTok) return;
      if(!retried && /^blob:/.test(a.src)){ retried = true; a.src = src; a.play().catch(()=>{ if(tok === _playTok) setTimeout(fire, 1200); }); return; }
      setTimeout(fire, 1200); };
    a.setAttribute("data-asset", src);
    a.src = Assets.url(src); setPlaying(true);   // re-apply now the src is known, so the right chip lights
    /* the browser refuses sound before the first tap (its autoplay policy - the live site, not the app): "vo-blocked",
       and the clip is over at once, so that first tap can start it again (live version: the cover's greeting never played) */
    const start = ()=> a.play().catch(e =>{ if(tok !== _playTok) return;
      if(e && e.name === "NotAllowedError"){ document.dispatchEvent(new Event("vo-blocked")); fire(); return; }
      setTimeout(fire, 1200); });
    /* (round 21) from: the clip starts that many seconds in (an idle reminder's last sentence) - it is sought first, then played */
    if(from > 0){ const seek = ()=>{ if(tok !== _playTok) return; try{ a.currentTime = from; }catch(e){} start(); };
      if(a.readyState >= 1) seek(); else a.addEventListener("loadedmetadata", seek, { once: true }); }
    else start();
    /* WATCHDOG: whatever waits on this clip's end (आगे, the next line, the play button) can never be stranded by a clip
       that stalls mid-way or never reports `ended`: the clip's remaining length + 3s grace, re-armed while it is still
       really moving on. No length yet (metadata stuck): 15s. */
    let lastT = -1;
    const watch = ()=>{ if(done || tok !== _playTok) return;
      const left = isFinite(a.duration) && a.duration > 0 ? (a.duration - a.currentTime) / (a.playbackRate || 1) : 12;
      setTimeout(()=>{ if(done || tok !== _playTok) return;
        if(!a.paused && !a.ended && a.currentTime > lastT + 0.05){ lastT = a.currentTime; watch(); } else fire(); }, Math.max(0, left) * 1000 + 3000);
    };
    watch();
  } else { setTimeout(fire, 800); }
}
/* playSfx(id): fire-and-forget sound effect that can overlap the spoken VO (does NOT touch
   currentAudio / the play() chain). Two pooled elements, reused - never one per call.
   Silently no-ops if the file is missing or playback is blocked. */
const _sfxPool = [new Audio(), new Audio(), new Audio(), new Audio(), new Audio(), new Audio()]; let _sfxNext = 0;
const _swiftyLaughSfx = new Audio(); _swiftyLaughSfx.preload = "auto";
/* (user 2026-11-30: "many sfx is not playing") a player that is not sounding first - a new sound never cuts one that is */
const _sfxFree = ()=>{ for(let k = 0; k < _sfxPool.length; k++){ const a = _sfxPool[(_sfxNext + k) % _sfxPool.length];
    if(a.paused || a.ended){ _sfxNext += k + 1; return a; } }
  return _sfxPool[_sfxNext++ % _sfxPool.length]; };
function playSfx(id, onEnd){
  if(!id) return;
  try{
    const a = _sfxFree();
    a.pause(); a.volume = 0.7; a.onended = onEnd ? ()=>{ a.onended = null; onEnd(); } : null;
    const f = "assets/voiceover/" + id + "." + AUDIO_EXT;
    a.onerror = ()=>{ a.onerror = null; if(/^blob:/.test(a.src)){ a.src = f; a.play().catch(()=>{}); } };   // blob: copy failed - the file, once
    a.setAttribute("data-asset", f); a.src = Assets.url(f);
    a.play().catch(()=>{});
  }catch(e){}
}
/* ---------- game-feel: procedural SFX (no audio files) + success particle burst ----------
   WebAudio resumes on the first user tap (autoplay policy), so taps/answers always sound. */
let _juiceAC = null;
function _ac(){ if(window.__devMute) return null; if(!_juiceAC){ try{ _juiceAC = new (window.AudioContext || window.webkitAudioContext)(); }catch(e){} }
  if(_juiceAC && _juiceAC.state === "suspended"){ try{ _juiceAC.resume(); }catch(e){} } return _juiceAC; }
function _tone(freqs, type, dur, vol){ const c = _ac(); if(!c) return; const t0 = c.currentTime;
  freqs.forEach((f, i)=>{ const o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.value = f;
    const t = t0 + i*(dur/freqs.length); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t+0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur/freqs.length); o.connect(g).connect(c.destination); o.start(t); o.stop(t + dur/freqs.length); }); }
const sfxTap       = ()=> _tone([520], "sine", 0.09, 0.09);
/* ===== QA checklist 2026-10-05: the STANDARD SFX + background music, as files in assets/sfx/ =====
   sfx_correct / sfx_wrong (correct + incorrect feedback), sfx_confetti (with every confetti burst), sfx_play (the play
   button), sfx_nudge (a soft, encouraging chime with each nudge hand), bgm (the lesson's background track, from the play
   tap on) and bgm_game (the practice game's track - the lesson track carries on if it is not shipped). A file that
   is missing or blocked is silent; correct / wrong fall back to the old procedural tones so feedback is never mute. */
const SFX_DIR = "assets/sfx/";
function playSfxFile(name, vol, fallback){
  try{
    const a = _sfxFree();
    a.pause(); a.volume = vol == null ? 0.8 : vol;
    const f = SFX_DIR + name + "." + AUDIO_EXT;
    /* its blob: copy failed (Assets): the file's own URL, once; the file itself failed: the procedural fallback */
    a.onerror = ()=>{ if(/^blob:/.test(a.src)){ a.src = f; a.play().catch(()=>{}); return; } a.onerror = null; if(fallback) fallback(); };
    a.setAttribute("data-asset", f); a.src = Assets.url(f);
    a.play().catch(()=>{});
  }catch(e){ if(fallback) fallback(); }
}
const sfxCorrect   = ()=> playSfxFile("sfx_correct", 0.8, ()=> _tone([660, 880, 1180], "sine", 0.42, 0.13));
const sfxWrongSoft = ()=> playSfxFile("sfx_wrong", 0.6, ()=> _tone([300, 235], "triangle", 0.20, 0.08));   // gentle, never harsh
/* 2026-10-07: the team's Standard SFX pack (correct / incorrect / confetti / play / next). Its confetti is mastered
   ~8dB hotter than the kit's and lands on top of sfx_correct + the VO, so it plays lower to sit under them. */
const sfxConfetti  = ()=> playSfxFile("sfx_confetti", 0.45);
const sfxPlay      = ()=> playSfxFile("sfx_play", 0.9);
const sfxNext      = ()=> playSfxFile("sfx_next", 0.9);   // the आगे tap (a disabled आगे fires no click, so no sound)
let _nudgeAt = 0;   // (one chime for a pulse of many blocks - it was one per block, all at once)
const sfxNudge     = ()=>{ const t = performance.now(); if(t - _nudgeAt < 400) return; _nudgeAt = t; playSfxFile("sfx_nudge", 0.45); };
/* background music: one looping element, started by the play tap (never before it), ducked under every VO clip,
   paused while the app is in the background. bgmFor(phase) picks the track: the practice game has its own. */
/* 2026-10-07: bgm.ogg is the team's "Standard Background Music 2" (bouncy, seamless 4-min loop; "1" is an 18s lo-fi loop
   that would repeat ~30x a lesson). Its quietness is BAKED INTO THE FILE (-33 LUFS, ~14.5dB under the VO's -18.5): iOS
   Safari ignores media .volume, so a loud file would play at full VO level there. VOL/DUCK only add the dip under VO
   (0.35 = -9dB, ~24dB under the voice); the dip is a short fade, not a jump, so the bed never pumps. */
var BGM = { el: null, track: "", VOL: 0.3, DUCK: 0.1, raf: 0 };   // user 2026-10-23: the music at 30 % (was 100 %); under the voice 0.1 (was .35 of 1 - the same dip)   // (var: setPlaying, above, may reach it)
function bgmDuck(){
  if(!BGM || !BGM.el) return;
  const el = BGM.el, from = el.volume, to = isPlaying ? BGM.DUCK : BGM.VOL, ms = to < from ? 180 : 600, t0 = performance.now();
  cancelAnimationFrame(BGM.raf);
  const step = now =>{ if(BGM.el !== el) return; const k = Math.max(0, Math.min(1, (now - t0) / ms));   // (a frame's timestamp can be a little BEFORE t0: k < 0 set volume > 1 and threw - BGM duck clamp
    el.volume = from + (to - from) * k; if(k < 1) BGM.raf = requestAnimationFrame(step); };
  BGM.raf = requestAnimationFrame(step);
}
function bgmFor(phase){
  const want = phase === "practice" ? "bgm_game" : "bgm";
  if(!BGM.el || BGM.track === want) return;
  bgmPlay(want, ()=>{ if(want !== "bgm" && BGM.track !== "bgm") bgmPlay("bgm"); });          // no game track shipped: keep the lesson one
}
function bgmPlay(track, onMissing){
  /* only a track that ships (ASSET_SIZES = the files on disk): bgm.ogg / bgm_game.ogg are not in this lesson yet, and
     asking for them was a 404 on every play tap. Drop a file into assets/sfx/ and run tools/gen_asset_sizes.js. */
  if(!Object.prototype.hasOwnProperty.call(ASSET_SIZES, SFX_DIR + track + "." + AUDIO_EXT)){ if(onMissing) onMissing(); return; }
  try{
    const old = BGM.el; if(old){ old.pause(); old.onerror = null; }
    const a = new Audio(); a.loop = true; a.preload = "auto";
    a.onerror = ()=>{ a.onerror = null; if(BGM.el === a && onMissing) onMissing(); };
    a.src = Assets.url(SFX_DIR + track + "." + AUDIO_EXT);
    a.volume = isPlaying ? BGM.DUCK : BGM.VOL;   // start at the right level - a new track never fades in from 1
    BGM.el = a; BGM.track = track; bgmDuck();
    a.play().catch(()=>{});
  }catch(e){}
}
function bgmStart(){ if(!BGM.el) bgmPlay("bgm"); }
/* (the music pauses / resumes with the rest of the game while the page is hidden: GamePause, at the top) */
/* dynamic Swiftie buddy: swap pose + a little pop on every reaction (correct/wrong/explain/celebrate) */
// [20a mascot-01] moods -> production EXPRESSIONS (head webp), not idle-gif basenames.
//   Ported verbatim from HI01H01_L02_S04_dist (its app lines 2474-2493) together with the
//   .mascot-wrap > .mascot-circle > .mascot-img markup. The old sw_anim_*.gif scheme and the
//   isPlaying mouth-coupling go with it - heads are now driven by setSwMood alone.
const SW_POSE = { talk:"talking", point:"talking", idle:"talking", happy:"celebrate", celebrate:"celebrate",
                  hint:"hint", teach:"hint", idea:"hint", tryagain:"tryagain" };
const SW_STILL = (() => { try { const q=new URLSearchParams(location.search);
  return q.has("still") || (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches); } catch(e){ return false; } })();
let swMood = "point";
function swApplyPose(){ /* [20a] retired: heads no longer couple to isPlaying (setSwMood drives them). */ }
let _legacyCheerUrl = "";
function setSwMood(m){ swMood = m;
  const img = document.getElementById("swBuddyImg"), w = document.getElementById("swBuddy");
  if(!img) return;
  if(window.SwiftieSprites) SwiftieSprites.clear(img);
  const expr = SW_POSE[m] || "talking", animated = expr !== "talking" && !SW_STILL;
  const src = "assets/" + (animated ? "gif/" : "") + "sw_head_" + expr + (animated ? "_anim" : "") + ".webp";
  img.onerror = () => { img.onerror = null; img.src = "assets/mascot.webp"; };
  img.setAttribute("data-asset", src);
  img.dataset.legacyAnimation = animated ? expr : "still";
  if(animated && expr === "celebrate"){
    if(_legacyCheerUrl.startsWith("blob:")) URL.revokeObjectURL(_legacyCheerUrl);
    img.src = _legacyCheerUrl = Assets.fresh(src);
  }else img.src = Assets.url(src);
  if(w){ w.dataset.expr = expr; w.classList.toggle("anim", animated);
    w.classList.remove("react"); void w.offsetWidth; w.classList.add("react"); }
}
/* ===== FLN ANIMATION KIT: confetti (call site) BEGIN =====
   Recipe 7 REPLACES the correct-answer celebration rather than tuning it, so the
   two-sided .conf-shot cannon below is retired to _confettiCannonOld. The kit
   gates itself to guided/practice/mastery, so the phase of the live slide is
   passed through; in tutorial the tile-level confirm (recipe 19) is the feedback.
   The old function is kept, unreferenced, so the change is reversible in one line. */
function confettiCannon(){
  var sl = CARD.slides[state.idx] || {};
  /* [13] the kit's recipe 7 with its own shapes (star 40%, rectangle, line, square), sizes, depth and fall - review
     2026-09-30: "all square-shaped and not covering the full horizontal space". It falls over the WHOLE window
     (#fxLayer, body-level: the stage is letterboxed and clips at its edges), so ~100 pieces keep the density of the
     kit's 80 across the wider field. phases:[] because the checklist asks for confetti on every correct answer,
     including tutorial. The palette is the kit's own VIBGYOR pairs. */
  /* fall: seconds to cross the window, before the depth divisor - the kit's [1.1, 1.8] made ~40% slower (review
     2026-09-30: "reduce its speed a bit"); pieces cross in ~1.4-3.5s, the burst clears in ~3.8s */
  FLNMotion.confetti.burst({
    host: "#fxLayer", phase: sl.phase, phases: [], count: 100, fall: [1.6, 2.6]
  });
  sfxConfetti();   // QA checklist 2026-10-05: the standard confetti SFX with the standard confetti
}
// pitch climbs one step per block — HEAR the count
/* slide audio path: per slide, we look at slide.audio.prompt / .phoneme / etc.
   In this v0.1 the embedded card holds short ids; the compiler would replace
   them with base64 data URIs. We resolve to assets/voiceover/{id}.mp3 with fallback. */
function audioFor(slide, key){
  if(!slide.audio || !slide.audio[key]) return null;
  return "assets/voiceover/" + slide.audio[key] + "." + AUDIO_EXT;
}
/* Play a SEQUENCE of audio sources back-to-back. Each one finishes (or
   falls back to silent beat if missing) before the next starts. */
function playChain(srcs, i, onDone, owner = _mountTok){
  if(owner !== _mountTok) return;
  i = i || 0;
  if(i >= srcs.length){ if(onDone) onDone(); return; }
  play(srcs[i], () => playChain(srcs, i+1, onDone, owner), owner);
}
/* On slide mount, play prompt → phoneme/word_name → instruction in order.
   KG learners can't read prompt_hi — the chain gives them both the
   instruction AND the cue (letter sound or picture name) audibly.
   onDone fires after the whole chain finishes (used to gate the नav button). */
function autoPlayChain(slide, onDone){
  const owner = _mountTok;
  const done = ()=>{ if(owner === _mountTok && CARD.slides[state.idx] === slide && onDone) onDone(); };
  const order = ["prompt","phoneme","shape_name","word_name","instruction"];
  const chain = [];
  for(const k of order){
    const src = audioFor(slide, k);
    if(src) chain.push(src);
  }
  if(chain.length) playChain(chain, 0, done, owner);
  else done();
}

/* nav button: enable/disable the kit-style pill. When it becomes active (the
   activity is done) but the child doesn't tap आगे, the hand-nudge points at it. */
/* (user 2026-12-08) the → button is on screen and a voice plays (the speaker's replay, a reminder): the button is disabled -
   greyed, not pulsing, no tap (.vo-hold) - until the voice is over; it comes back with the speaker, 0.7s after (setPlaying) */
/* (user 2026-12-09: the speaker's replay plays its animation too) while the button is held it does not pulse, so the page's own
   animations run again (.nav-live off - it stops them only while the button pulses); back on when the button comes back */
function navHold(on){ const b = $("navBtn"); if(!b) return;
  if(on){ if(b.classList.contains("active")){ b.classList.add("vo-hold"); b.disabled = true; document.body.classList.remove("nav-live"); } }
  else if(b.classList.contains("vo-hold")){ b.classList.remove("vo-hold"); b.disabled = !b.classList.contains("active");
    document.body.classList.toggle("nav-live", b.classList.contains("active") && b.style.display !== "none"); } }
function setNavActive(on){
  const btn = $("navBtn");
  btn.disabled = !on;
  btn.classList.toggle("active", on);
  btn.classList.remove("vo-hold"); if(on && isPlaying) navHold(true);   // (turned on while a voice still plays: held until it ends)
  /* user 2026-10-26 (page 1: the "?" and the next button pulsed together) - as HI02H11_L02_S02's r138: while the VISIBLE next
     button pulses, every other animation on the page is stopped (.nav-live in the styles) */
  document.body.classList.toggle("nav-live", !!on && btn.style.display !== "none" && !btn.classList.contains("vo-hold"));   // (held: not pulsing - navHold)
  clearTimeout(state.navNudgeTimer);
  if(on) state.navNudgeTimer = setTimeout(nudgeNavBtn, 4500);
}
function nudgeNavBtn(){
  /* [04] QA CHECKLIST: "Nudge hand only ever points at interactive tiles/objects
     - never at आगे, शुरू करें, or any other button." This pointed it straight at
     #navBtn, so it is now a no-op. Kept as a function because setNavActive()
     schedules it and several modules clear its timer. */
  return;
  /* eslint-disable no-unreachable */
  const btn = $("navBtn");
  if(!btn.classList.contains("active") || state.hintActive) return;
  const nh = $("nudgeHand");
  const r = btn.getBoundingClientRect();
  const sw = document.querySelector(".slide-stage").getBoundingClientRect();
  const scale = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--scale")) || 1;
  nh.style.left = ((r.left - sw.left)/scale + r.width/scale/2 - 48) + "px";
  nh.style.top  = ((r.top  - sw.top )/scale + r.height/scale/2 - 6) + "px";
  nh.classList.add("show");
}

/* ---------- 4. STATE ---------- */
const state = {
  idx: 0,
  slideStart: Date.now(),
  attempts: 0,
  audioReplays: 0,
  hintUsed: false,
  nudgeUsed: false,
  scaffoldLevel: 0,   // 0 none, 1 nudge, 2 hint, 3 reveal
  selectedKey: null,
  locked: false,
  hintActive: false,
  masteryHits: 0,
  masteryAttempts: 0,
  nudgeTimer: null
};
/* [QA 06] SCORE = first-try correctness over every ANSWERABLE question (guided + practice here).
   It used to count only phase==="mastery" slides - this card has none, so hits/attempts stayed
   0/0 and every run scored 0. recordResult() is called once per question when it resolves
   (right tap, or the reveal), from COUNT_HOW_MANY and MAKE_SET alike; a slide can only be
   scored once, so a replayed/re-entered slide can never be double-counted (no off-by-one). */
function recordResult(slide, firstTry){
  state.scored = state.scored || {};
  if(!slide || Object.prototype.hasOwnProperty.call(state.scored, slide.id)) return;
  state.scored[slide.id] = !!firstTry;
  state.masteryAttempts++; if(firstTry) state.masteryHits++;
}

/* ---------- 5. NUDGE ----------
   target may be a CSS selector OR an element. Used ONLY for flow guidance
   (e.g. the "listen" button / prompt) — never to point at the correct answer. */
/* QA checklist 2026-10-05: "inactivity nudges are activated after 7 seconds" - one value for every idle nudge in the
   lesson (the card's nudge_timeout_ms, per phase, says the same); lead review 2026-11-27: "increase it to double … 12 sec" */
const IDLE_MS = 12000;
/* (MT03A01_L02_S07 round 21, SME: "Inactivity me jo last sentence ho, wo play ho … To inactivity me sirf play ho «सही संख्या चुनिए।»")
   an idle reminder passes this to its line (C.cue(role, cues, PV_IDLE)): the line plays from its last sentence (CARD.assets.audio_last) */
const PV_IDLE = Object.freeze({ idle: true });
/* (user 2026-12-04: "if I tap on speaker button in 5th second the VO repeats and plus the inactive VOs also repeats so it clashes")
   every inactivity timer counts QUIET time only: when it is due while a voice plays it waits for it, and a voice that ended
   lately (the speaker's replay, a hint, the page's own line) restarts the count - the reminder comes IDLE_MS after the last
   voice, never on top of one. The handle works with clearTimeout (its valueOf is the live timer). */
var _voEndAt = 0;   // (var: setPlaying, above, may run before this line)
/* (user build 4: "the inactive VO keep playing even if we're adding block … it should only play when user are completely
   inactive for 12 second or more") - every touch / key also restarts the quiet count, on every screen. */
var _tapAt = 0;
["pointerdown", "keydown"].forEach(ev => document.addEventListener(ev, ()=>{ _tapAt = performance.now(); }, true));
/* (user 2026-12-08: «for inactivity nudge follow the checklist») the reminders of one idle spell, counted: the 1st (12s quiet) is the
   step's line ONLY; the 2nd (12s later) the line WITH its visual nudge (the hand / the pulse); from the 3rd on both together every 12s,
   until the child interacts. Any touch or key, or a new screen, starts the count again. pvIdleVisual(): may this reminder show its
   visual nudge? (the loops ask it before their hand / pulse) */
var _idleN = 0, _idleFireAt = 0, _idleSlide = -1;
function pvIdleCount(){ const now = performance.now(), si = (typeof state !== "undefined" && state) ? state.idx : -1;
  if(_tapAt > _idleFireAt || si !== _idleSlide) _idleN = 0;
  if(now - _idleFireAt > 1500 || _idleN === 0) _idleN++;        // (two timers of one step firing together count once)
  _idleFireAt = now; _idleSlide = si; return _idleN; }
function pvIdleVisual(){ return _idleN >= 2; }
function pvIdleT(fn, ms){
  const h = { id: 0, valueOf(){ return h.id; } }, mt = _mountTok;
  const tick = ()=>{ if(mt !== _mountTok) return;   // (its page has gone - user 2026-12-09)
    if(isPlaying){ h.id = setTimeout(tick, 300); return; }
    const since = performance.now() - Math.max(_voEndAt, _tapAt);
    if(since < ms - 30){ h.id = setTimeout(tick, Math.max(50, ms - since)); return; }
    pvIdleCount(); fn(); };
  h.id = setTimeout(tick, ms); return h;
}
function startNudge(slide, target){
  clearTimeout(state.nudgeTimer);
  if(!target) return;
  const ms = (CARD.scaffold_rules.nudge_timeout_ms || {})[slide.phase] || IDLE_MS;
  if(!ms) return;
  state.nudgeTimer = pvIdleT(()=>{
    if(state.locked || state.hintActive) return;
    const el = (typeof target === "string") ? document.querySelector(target) : target;
    if(!el) return;
    if(!placeNudge(el)) return;
    state.nudgeUsed = true;
    state.scaffoldLevel = Math.max(state.scaffoldLevel, 1);
    GameBus.emit("nudge_invoked", { slide_id: slide.id, phase: slide.phase });
  }, ms);
}
function stopNudge(){
  clearTimeout(state.nudgeTimer);
  $("nudgeHand").classList.remove("show");
}
/* [QA 12] THE HAND SITS BELOW ITS TARGET, NEVER ON IT, NEVER ON A BUTTON.
   #nudgeHand is 86x108 and nudge_hand_new.svg (75x94) fills it at scale 1.1467, which puts the
   fingertip at (34.2, 15.8) inside the box (kit recipe 4 geometry). The old code dropped the box
   -56px / -30px INTO the target, i.e. the fingertip 24-50px inside the tile and the hand over it.
   Now the FINGERTIP lands 8px below the target's bottom edge, and, as HI01 [28j] does, below any
   label text sitting under the target in the same column. It is clamped inside the stage
   (never flipped above - it points UP, so above a target it would point away), and if the box
   would still overlap any button other than its own target it is not shown at all.
   References .slide-stage (the nudge's positioning context), not .stage (~140px header off). */
const NH = { W:86, H:108, TIP_X:34.2, TIP_Y:15.8, GAP:8 };
function placeNudge(el){
  const nh = $("nudgeHand"), host = document.querySelector(".slide-stage");
  if(!el || !nh || !host || !el.getBoundingClientRect) return false;
  const r = el.getBoundingClientRect(), sw = host.getBoundingClientRect();
  const scale = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--scale")) || 1;
  const cx = (r.left - sw.left)/scale + r.width/scale/2;
  let tipY = (r.bottom - sw.top)/scale + NH.GAP;
  const tile = el.closest(".opt-cell, .count-item, .ms-item, .q-cell, .tut-card") || el.parentElement;
  if(tile){
    tile.querySelectorAll(".lbl, .opt-label, .count-badge, .pic-label").forEach(t => {
      const tr = t.getBoundingClientRect();
      if(tr.width < 2 || tr.height < 2 || tr.right < r.left || tr.left > r.right) return;
      const tb = (tr.bottom - sw.top)/scale + NH.GAP;
      if(tb > tipY) tipY = tb;
    });
  }
  const stageW = sw.width/scale, stageH = sw.height/scale;
  const left = Math.max(0, Math.min(stageW - NH.W, cx - NH.TIP_X));
  const top  = Math.max(0, Math.min(stageH - NH.H, tipY - NH.TIP_Y));
  nh.style.left = left + "px"; nh.style.top = top + "px";
  // never covering a button: test the hand's final box against every button except its target
  const hr = { l: sw.left + left*scale, t: sw.top + top*scale, r: sw.left + (left + NH.W)*scale, b: sw.top + (top + NH.H)*scale };
  /* A button in the hand's box: the hand is CUT OFF 4px above that button's top edge (clip-path),
     so it reads as tucked behind the button and never draws over it. On the tutorial slides आगे
     sits right under the unit row, so a plain "hide if it overlaps" rule hid the tutorial hand
     entirely. If the cut would leave less than 40% of the hand (fingertip + finger), it is hidden. */
  let cutTop = Infinity;
  [...document.querySelectorAll("button, .nav-btn, .audio-chip, .tut-audio, .hint-btn")].forEach(b => {
    if(b === el || b.contains(el) || el.contains(b)) return;
    const br = b.getBoundingClientRect();
    if(br.width < 2 || br.height < 2 || getComputedStyle(b).visibility === "hidden") return;
    if(br.left < hr.r && br.right > hr.l && br.top < hr.b && br.bottom > hr.t) cutTop = Math.min(cutTop, br.top);
  });
  nh.style.clipPath = "";
  if(cutTop !== Infinity){
    const keep = (cutTop - 4 - hr.t) / scale;                 // design px of the hand left visible
    if(keep < NH.H * 0.4){ nh.classList.remove("show"); return false; }
    /* only the BOTTOM is cut: the tap ripple (kit recipe 4) spreads up to ~55px above and around the box */
    nh.style.clipPath = "inset(-60px -60px " + Math.max(0, NH.H - keep).toFixed(1) + "px -60px)";
  }
  if(!nh.classList.contains("show")) sfxNudge();   // QA checklist 2026-10-05: an encouraging SFX with every nudge
  nh.classList.add("show");
  return true;
}

/* ---------- 8. TAP-OPTION HELPER (shared by 5 slide types) ---------- */
function mountTapOptions({slide, host, signalName, stimulus, options, isCorrect, optionRenderer, columnsHint, mastery, hintAction, nudgeTarget, shuffle, onCorrect, onWrong, reask}){
  state.attempts = 0; state.selectedKey = null; state.locked = false;
  state.audioReplays = 0; state.hintUsed = false; state.nudgeUsed = false; state.scaffoldLevel = 0;
  // idle hand-nudge target: defaults to the stimulus (re-listen), but a slide can pass
  // nudgeTarget:null to suppress it entirely (e.g. "how many?" — nothing to re-tap).
  const _nudge = (nudgeTarget !== undefined) ? nudgeTarget : (stimulus || null);
  // optional custom hint (runs on the live slide instead of a text popup), e.g. a
  // count-demonstration. Wrapped to block option taps while it plays.
  const runHint = hintAction ? (after)=>{ state.hintActive = true; hintAction(()=>{ state.hintActive = false; if(after) after(); }); } : null;

  // Shuffle options once so the correct answer isn't pinned to one position (engine-wide anti
  // positional-bias — otherwise "always tap the same spot" can pass mastery). Opt out with
  // shuffle:false for inherently-ordered options (e.g. a number line).
  const _opts = (shuffle === false) ? options.slice()
    : (function(a){ a = a.slice(); for(let i=a.length-1;i>0;i--){ const j=(Math.random()*(i+1))|0; [a[i],a[j]]=[a[j],a[i]]; } return a; })(options);

  const wrap = document.createElement("div"); wrap.className = "q-row";
  if(stimulus){ wrap.appendChild(stimulus); }
  const grid = document.createElement("div");
  const cols = columnsHint || (_opts.length <= 2 ? 2 : _opts.length <= 3 ? 3 : 4);
  grid.className = "opt-grid cols-" + cols;
  _opts.forEach((opt, i) => {
    const cell = optionRenderer(opt, i);
    cell.classList.add("opt-cell");
    cell.dataset.key = String(i);
    cell.onclick = ()=>{
      /* [10] a wrong card must stay tappable - the .crossed early-return is gone.
         .correct still blocks, because the slide is locked once it is answered. */
      if(state.locked || state.hintActive || cell.classList.contains("correct")) return;
      stopNudge();
      // SME rule: SPEAK THE TAPPED WORD on EVERY tap (right or wrong), then the feedback — never two
      // voices at once (buzz/confetti are sfx, they ride alongside the word). opt.audio = word clip id.
      // Fallback wiring for LETTER options (SME: the tapped item's own sound speaks EVERYWHERE): options
      // authored as {letter:"आ"} carry no audio id, but the slide's data.phonemes map has each letter's
      // clip — derive it here centrally so every TAP_LETTER_* / mastery module inherits speak-on-tap
      // without per-module or per-card changes. Explicit opt.audio always wins.
      const _aid = opt.audio ||
                   (opt.letter && slide.data && slide.data.phonemes && slide.data.phonemes[opt.letter]) || null;
      const _word = _aid ? ("assets/voiceover/" + _aid + "." + AUDIO_EXT) : null;
      const _afterWord = (cb)=>{ if(_word) play(_word, cb); else cb(); };
      if(isCorrect(opt, i)){
        state.locked = true; cell.classList.add("correct"); FLNMotion.correctSelect.play(cell);
        try{ XAPI.send("question_answered", { slide_id: slide.id, type: slide.type, phase: slide.phase },
             { is_correct:true, attempt: state.attempts + 1, score: state.attempts === 0 ? 1 : 0 }); }catch(e){}   /* kit recipe 19 - tile-level confirm; runs WITH the confetti, not instead of it */
        sfxCorrect(); confettiCannon(); setSwMood("happy");
        if(onCorrect) onCorrect(opt, cell);      // [kit] slide-level flourish (e.g. the result plate)
        recordResult(slide, state.attempts === 0);   // [QA 06] every answerable slide scores, not only "mastery"
        GameBus.emit(signalName, { slide_id: slide.id, phase: slide.phase, value: true,
          first_try: state.attempts === 0, attempts: state.attempts + 1,
          scaffold_level: state.scaffoldLevel, latency_ms: Date.now()-state.slideStart });
        _afterWord(()=> setTimeout(()=> completeSlide(true), 700));   // speak the word → then advance (confetti is the reward)
      } else {
        state.attempts++; cell.classList.add("crossed");
        /* [10] QA CHECKLIST: the wrong card auto-reverts after ~900ms and STAYS
           TAPPABLE, so this is the kit's transient .play() (release), no longer
           .out() (elimination). .play() releases at dur*1500+40 then fades over
           260ms = ~900ms at the default .4s beat, which is the spec figure.
           The .crossed class is left on only so existing logic still reads it;
           its dim/lock/cross are neutralised in style.css. */
        FLNMotion.wrongSelect.play(cell, { then: function(){ cell.classList.remove("crossed"); } });
        try{ XAPI.send("question_answered", { slide_id: slide.id, type: slide.type, phase: slide.phase },
             { is_correct:false, attempt: state.attempts, score: 0 }); }catch(e){}
        sfxWrongSoft(); setSwMood("tryagain");
        if(onWrong) onWrong(opt, cell);          // [kit] slide-level cue (e.g. gap vs overlap)
        // (do NOT count masteryAttempts here — the correct branch counts one attempt PER ITEM.)
        GameBus.emit("answer_wrong", { slide_id: slide.id, phase: slide.phase, attempts: state.attempts });
        // LAYERED SCAFFOLD (A1): L1 re-listen → L2 hint → L3 REVEAL at max_attempts (never stuck).
        const _maxA = (CARD.scaffold_rules && CARD.scaffold_rules.max_attempts) || 3;
        $("hintBtn").classList.add("show","hint-glow");
        _afterWord(()=>{   // speak the tapped word FIRST, then the layered feedback VO (no overlap)
          if(state.attempts >= _maxA){ revealAnswer("wrong"); }
          else if(state.attempts >= 2){ state.scaffoldLevel = Math.max(state.scaffoldLevel, 2);
            GameBus.emit("hint_shown", { slide_id: slide.id, manual: false });   // [QA 14] auto hint -> hint_used
            if(runHint) runHint(); else play(audioFor(slide, "hint") || audioFor(slide, "try_again") || null, ()=>{}); }
          else { state.scaffoldLevel = Math.max(state.scaffoldLevel, 1);
            /* [QA 05] rung 1 = RE-LISTEN: the try-again line, then the question itself again
               (reask:false = the try-again line only, where the deck's incorrect feedback is just that line) */
            play(audioFor(slide, "try_again") || null, ()=>{ if(reask !== false && !state.locked && !state.hintActive) play(audioFor(slide, "prompt") || null, ()=>{}); }); }
        });
      }
    };
    grid.appendChild(cell);
  });
  wrap.appendChild(grid);
  host.appendChild(wrap);

  // ---- layered-hint helpers (A1/B2): reveal-on-max + a wired manual hint button ----
  function _correctCell(){ return [...grid.querySelectorAll(".opt-cell")].find(c => isCorrect(_opts[+c.dataset.key], +c.dataset.key)); }
  function revealAnswer(reason){
    if(state.locked) return; state.locked = true; state.scaffoldLevel = 3; setSwMood("hint");
    const el = _correctCell();
    [...grid.querySelectorAll(".opt-cell")].forEach(c => { if(c !== el) c.classList.add("faded"); });
    if(el) el.classList.add("correct", "ck-correct", "reveal-pulse");   // [QA 10] the spec green border, never the tick badge
    recordResult(slide, false);
    GameBus.emit("answer_revealed", { slide_id: slide.id, phase: slide.phase, attempts: state.attempts, reason });
    play(audioFor(slide, "reveal") || audioFor(slide, "correct") || audioFor(slide, "try_again") || null,
      ()=> setTimeout(()=> completeSlide(false), 800));
  }
  $("hintBtn").onclick = ()=>{ if(state.locked || state.hintActive) return;
    state.hintUsed = true; if(state.attempts < 1) state.attempts = 1;
    GameBus.emit("hint_shown", { slide_id: slide.id, manual: true });
    if(runHint) runHint(); else play(audioFor(slide, "hint") || audioFor(slide, "try_again") || null, ()=>{}); };

  startNudge(slide, _nudge);
  // Tap-to-answer standard (lead review): a WRONG tap = soft buzz + ✕ + that card LOCKS (can't re-tap);
  // a RIGHT tap = confetti cannons + Swiftie cheer, then auto-advance. No select-then-आगे for pick questions.
  $("navBtn").style.display = "none"; setNavActive(false);
}

/* ---------- 10. RENDER HELPERS ---------- */
/* Render a picture as the real PNG (assets/<key>.png); if the file is
   missing it falls back to the emoji. Pass the image id (e.g. "pic_anaar"). */
function imgOrEmoji(imgKey, emoji, imgClass, emojiClass){
  if(imgKey){
    const fb = String(emoji||"❓").replace(/'/g,"");
    return `<img class="${imgClass}" src="assets/${imgKey}.${IMG_EXT}" alt="" `+
      `onerror="var s=document.createElement('span');s.className='${emojiClass}';s.textContent='${fb}';this.replaceWith(s);">`;
  }
  return `<span class="${emojiClass}">${emoji||"❓"}</span>`;
}
/* ordering/seriation render (MTKGA02_L02_S02): an object at a given magnitude. by="size" scales the
   picture uniformly; by="length" draws a content-true rounded bar of width∝mag; by="weight" shows the
   picture at a uniform size (weight is not visual — the child uses known heaviness / the balance cue). */
function imgOrEmojiSized(img, emoji, px){
  const fb = String(emoji||"❓").replace(/'/g,"");
  if(img) return `<img class="ord-obj-img" style="width:${px}px;height:${px}px" src="assets/${img}.${IMG_EXT}" alt="" `+
    `onerror="var s=document.createElement('span');s.className='ord-obj-emoji';s.style.fontSize='${Math.round(px*0.82)}px';s.textContent='${fb}';this.replaceWith(s);">`;
  return `<span class="ord-obj-emoji" style="font-size:${Math.round(px*0.82)}px">${emoji||"❓"}</span>`;
}
function renderOrdObj(o, by){
  if(by === "length"){ const w = {1:130,2:210,3:300}[o.mag] || 200;
    return `<div class="ord-bar" style="width:${w}px;background:${o.color||"#F5A623"}"></div>`; }
  // size AND weight scale the picture by visual magnitude — so a BIG-but-LIGHT balloon looks big and
  // tempts the child (bigger=heavier misconception), while the small stone is the correct heaviest pick.
  const px = {1:80, 2:116, 3:154}[o.mag] || 116;
  return imgOrEmojiSized(o.img, o.emoji, px);
}

/* shape helpers (maths): render circle/square/triangle/rectangle as inline SVG in
   any colour / size / rotation (LO: recognise regardless of orientation or size).
   No image assets needed — shapes are pure geometry, so the sample renders offline. */
function shapeSVG(shape, opts){
  opts = opts || {};
  const color = opts.color || "#386AF6";
  const size  = opts.size  || 120;
  const rot   = opts.rotate || 0;
  let inner = "";
  if(shape === "circle")         inner = `<circle cx="50" cy="50" r="42" fill="${color}"/>`;
  else if(shape === "square")    inner = `<rect x="12" y="12" width="76" height="76" rx="0" fill="${color}"/>`;   // TRUE corners — teachable geometry is never rounded
  else if(shape === "triangle")  inner = `<polygon points="50,9 91,89 9,89" fill="${color}"/>`;
  else if(shape === "rectangle") inner = `<rect x="6" y="28" width="88" height="44" rx="0" fill="${color}"/>`;    // TRUE corners
  const g = rot ? `<g transform="rotate(${rot} 50 50)">${inner}</g>` : inner;
  return `<svg class="shape-svg" viewBox="0 0 100 100" width="${size}" height="${size}" `+
         `xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${g}</svg>`;
}

/* VISUAL-FIRST quantity: a HAND showing n fingers up (assets/hand_1..5) — pre-reader,
   NO number-word text. Falls back to the numeral only if n is outside 1..5 or the art is missing. */
function fingerCount(n, cls){ cls = cls || "finger-hand";
  if(!(n>=1 && n<=5)) return `<span class="num-glyph">${n}</span>`;
  return `<img class="${cls}" src="assets/hand_${n}.png" alt="" ` +
    `onerror="var s=document.createElement('span');s.className='num-glyph';s.textContent='${n}';this.replaceWith(s);">`;
}
/* DISPLAY numeral: ALWAYS Arabic (1 2 3) on screen — kids learn the universal digit.
   Spoken VO stays Hindi (एक/दो/तीन) via the separate vo_num_/vo_total_ audio files. */
function devNumeral(n){ return String(n); }

/* ---------- 10b. DEVANAGARI GLYPH INK-CENTERING ----------
   Devanagari glyphs carry matras above (ओ, औ, अं) and below (ऋ) the shirorekha,
   so plain flex `align-items:center` leaves them sitting high with a gap below —
   and the offset differs per glyph. Measure each glyph's real ink box (canvas
   actualBoundingBox) + its baseline in the DOM, then translateY so the INK is
   truly centred in its tile/box. Font-agnostic; recomputed on mount + fonts.ready. */
let _inkCtx = null;
function centerInkGlyph(span){
  if(!span || !span.parentElement) return;
  const glyph = (span.textContent || "").trim();
  if(!glyph) return;
  const box = span.parentElement;
  const cs = getComputedStyle(span);
  const fpx = parseFloat(cs.fontSize);
  if(!fpx) return;
  _inkCtx = _inkCtx || document.createElement("canvas").getContext("2d");
  _inkCtx.font = `${cs.fontWeight} ${fpx}px ${cs.fontFamily}`;
  const m = _inkCtx.measureText(glyph);
  const a = m.actualBoundingBoxAscent, d = m.actualBoundingBoxDescent;
  if(!isFinite(a) || !isFinite(d)) return;
  const scale = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--scale")) || 1;
  span.style.transform = "";   // reset before measuring baseline
  const probe = document.createElement("span");
  probe.style.cssText = "display:inline-block;width:0;height:0;vertical-align:baseline;";
  span.appendChild(probe);
  const baseScreen = probe.getBoundingClientRect().top;
  span.removeChild(probe);
  const br = box.getBoundingClientRect();
  if(br.height < 5) return;    // not laid out yet
  const boxCenter = br.top + br.height/2;
  const inkCenter = baseScreen + ((d - a)/2) * scale;   // screen px
  const dy = (boxCenter - inkCenter) / scale;           // css px to move glyph down
  span.style.transform = `translateY(${dy}px)`;
}
function centerAllGlyphs(root){
  (root || document).querySelectorAll(".ink-glyph").forEach(centerInkGlyph);
}


/* ---------- 12. SLIDE MODULES ---------- */
/* ---------- [pv kit] PVK - the place-value addition kit, shared by every slide of MTG2A01_L03_S01 (without
   regrouping) and MTG2A01_L03_S02 (with regrouping). The SME decks draw one model on every page: a दहाई | इकाई
   place-value table per number, a green rod for each ten (assets/pv_rod11.webp, ten of the cubes) and an orange
   cube for each one (assets/pv_cube10.webp), and a third table below for the sum. Everything here is placed in STAGE
   px (1333 x 750): the scene's 0,0 is put on the stage's 0,0 whatever host it is mounted in (the tutorial card or
   the slide host). Moves animate the `translate` property, never `transform` (as MDK in MTG2A04 - a CSS `scale`
   on a pulsing block would multiply anything in `transform`). CSS [pv kit]. ---------- */
/* the idle hand TOUCHES what it points at (user 2026-10-15: "the hand nudges are not correct"): the engine's
   placeNudge stood the fingertip 8px below the target, pointing up at it - under a + button, a block or the answer
   box it read as pointing at nothing, and its tap ripple broke out beside the target. Same hand, same clamping into
   the stage; the fingertip now lands on the target's lower part, where a finger would press it. */
placeNudge = (function(base){
  return function(el){
    const nh = $("nudgeHand"), host = document.querySelector(".slide-stage");
    if(!el || !nh || !host || !el.getBoundingClientRect) return base(el);
    const r = el.getBoundingClientRect(), sw = host.getBoundingClientRect();
    const scale = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--scale")) || 1;
    const w = r.width / scale, h = r.height / scale, cx = (r.left - sw.left) / scale + w / 2;
    /* (user 2026-12-03: "the hand nudge on the plus button … hiding the plus icon") a + / − button: the fingertip on its lower rim,
       under the sign - elsewhere on the target's lower part, as before */
    const sign = el.classList && (el.classList.contains("pv-plus") || el.classList.contains("gm-pm"));
    const tipY = (r.top - sw.top) / scale + h - (sign ? 6 : Math.min(h * 0.35, 26));
    const stageW = sw.width / scale, stageH = sw.height / scale;
    nh.style.left = Math.max(0, Math.min(stageW - NH.W, cx - NH.TIP_X)) + "px";
    nh.style.top = Math.max(0, Math.min(stageH - NH.H, tipY - NH.TIP_Y)) + "px";
    nh.style.clipPath = "";
    if(!nh.classList.contains("show")) sfxNudge();
    nh.classList.add("show");
    return true;
  };
})(placeNudge);
/* a character's picture: the supplied art (assets/char_<who>.webp - pv-addition-kit/make_characters.py, from the
   character sheets, e.g. Pari and Aaru 2026-10-08) when the lesson ships it, else the drawn portrait (char_<who>.svg,
   tools/make_avatars.py). full: the whole figure (the first screen), null when there is none; full "cheer": the whole
   figure cheering (char_<who>_cheer.webp), "carry": carrying blocks (char_<who>_carry.webp) - null when there is none. */
function pvChar(w, full){
  const has = f => Object.prototype.hasOwnProperty.call(ASSET_SIZES, f), base = "assets/char_" + w;
  if(full){ const f = base + (full === true ? "_full" : "_" + full) + ".webp"; return has(f) ? f : null; }
  return has(base + ".webp") ? base + ".webp" : base + ".svg";
}
/* blinks (user 2026-10-15: "make the characters' eyes blink throughout the game"): every character picture on screen
   (the story pages' portraits, the first screen's figures) that has an eyes-shut copy (char_<...>_blink.webp,
   make_blinks.py - only the eyes differ) shows it for a moment every 2.5-6s, each on its own clock, now and then twice.
   The copy is decoded before its first use, so the swap is instant; the shadows' copies (.sgp-cast) do not blink. */
const PVBlink = (function(){
  const ready = {}, SEL = ".pv-av, .sgp-fw .sgp-pose, .gm-kid, .gm-lab img";   // (+ the game's children and its table's portraits)
  const shut = src =>{ const f = src.replace(/(\.webp)(\?.*)?$/, "_blink$1"); return Object.prototype.hasOwnProperty.call(ASSET_SIZES, f) ? f : null; };
  /* the boot loader shows its pictures from blob: URLs (Assets) and keeps the file in data-asset - and it swaps any
     file path an <img> is given for its blob. So the shut copy is shown by the very URL that was decoded for it (its
     blob when fetched), and the open one comes back by the blob it had, with data-asset put back */
  const load = f =>{ if(!ready[f]){ const u = (Assets.blob(f) && Assets.url(f)) || f, im = new Image(); ready[f] = "loading"; im.src = u;
    (im.decode ? im.decode() : Promise.resolve()).then(()=>{ ready[f] = { u, im }; }, ()=>{ delete ready[f]; }); } return ready[f] && ready[f] !== "loading"; };
  const shown = im => im.isConnected && im.getClientRects().length && getComputedStyle(im).opacity !== "0";
  const blink = (im, f, open, file)=>{ const u = ready[f].u; im.dataset.blinking = 1; im.src = u;
    setTimeout(()=>{ const s = im.getAttribute("src");
      if(s === u || im.dataset.asset === f){ im.src = open; im.setAttribute("data-asset", file); } delete im.dataset.blinking; }, 130); };
  setInterval(()=>{
    if(document.hidden || (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches)) return;
    const now = Date.now();
    document.querySelectorAll(SEL).forEach(im =>{
      if(im.dataset.blinking) return;
      const open = im.getAttribute("src"), file = (im.dataset.asset || open || "").replace("_blink.webp", ".webp"), f = open && shut(file); if(!f) return;
      if(!im.dataset.next){ im.dataset.next = now + 1200 + Math.random() * 3500; load(f); return; }
      if(now < +im.dataset.next || !shown(im) || !load(f)) return;
      im.dataset.next = now + 2500 + Math.random() * 3500;
      blink(im, f, open, file); if(Math.random() < .18) setTimeout(()=>{ if(!im.dataset.blinking) blink(im, f, im.getAttribute("src"), file); }, 300);   // now and then twice
    });
  }, 100);
  return { shut };
})();
const PVSFX = (function(){
  /* the block sounds, made in WebAudio and throttled (a row of blocks added at once is a patter, not a roar):
     tap   - the + button, the number pad's keys          appear - a block comes into a table: a round "bloop"
     magic - a block popped out (taken away): a sparkle   move   - blocks / a table glide: a short soft swish
     land  - a block set down                                                                                       */
  const last = {}, ok = (k, ms)=>{ const t = performance.now(); if(last[k] && t - last[k] < ms) return false; last[k] = t; return true; };
  function tone(f0, f1, dur, vol, type, at){ const c = _ac(); if(!c) return; const t0 = c.currentTime + (at || 0), o = c.createOscillator(), g = c.createGain();
    o.type = type || "sine"; o.frequency.setValueAtTime(f0, t0); o.frequency.exponentialRampToValueAtTime(f1, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g).connect(c.destination); o.start(t0); o.stop(t0 + dur + 0.03); }
  function noise(dur, f0, f1, vol, type, at){ const c = _ac(); if(!c) return; const t0 = c.currentTime + (at || 0), n = Math.floor(c.sampleRate * dur);
    const buf = c.createBuffer(1, n, c.sampleRate), d = buf.getChannelData(0); for(let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = buf; f.type = type || "bandpass"; f.Q.value = 1.1;
    f.frequency.setValueAtTime(f0, t0); f.frequency.exponentialRampToValueAtTime(f1, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + dur * .25); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    s.connect(f).connect(g).connect(c.destination); s.start(t0); s.stop(t0 + dur + 0.02); }
  return {
    tap(){ if(!ok("tap", 40)) return; tone(1500, 950, .05, .13, "triangle"); noise(.03, 3400, 2600, .12); },
    /* a + button tap: MTG2A01_L03_S01's (Ananya's) own sound, assets/sfx/sfx_block (lead review 2026-12-03) - the tap tone if it fails */
    plus(){ if(!ok("plus", 40)) return; playSfxFile("sfx_block", 0.7, ()=> this.tap()); },
    /* a block tapped / moved: the same file, as Ananya's transfer() plays it the moment the block goes (user 2026-12-03) */
    block(){ if(!ok("block", 40)) return; playSfxFile("sfx_block", 0.7, ()=> this.land()); },
    appear(){ if(!ok("appear", 55)) return; tone(240, 560, .11, .16, "sine"); tone(480, 1120, .09, .05, "triangle", .01); },
    pop(){ this.appear(); },
    magic(){ if(!ok("magic", 70)) return;
      tone(520, 180, .09, .12, "sine");                                              // the pop
      [1568, 2093, 2637, 3136].forEach((f, i)=> tone(f, f * 1.02, .12, .05, "sine", .04 + i * .035));   // the sparkle
      noise(.32, 5200, 1800, .05, "highpass", .03); },                              // the shimmer
    move(){ if(!ok("move", 150)) return; noise(.22, 700, 2300, .09, "bandpass"); },
    whoosh(){ this.move(); },
    unpop(){ tone(700, 300, .1, .12, "sine"); },
    land(){ if(!ok("land", 45)) return; tone(300, 170, .08, .15, "triangle"); noise(.04, 1000, 700, .1, "bandpass"); },
    assemble(duration, alive){
      let timer=0,stopped=false,step=0;const start=performance.now(),notes=[523.25,659.25,783.99,1046.5,1174.66,1318.51];
      const tick=()=>{
        if(stopped||!alive()||performance.now()-start>=duration)return;
        if(!document.hidden){const v=isPlaying ? .035 : .065,n=notes[Math.floor(step/4)%notes.length];
          tone(230+(step%3)*45,110,.075,v,"triangle");noise(.035,1800,650,v*.65,"bandpass");
          tone(n*1.5,n,.065,v*.4,"sine",.035);
          if(step%4===0){noise(.12,650,2600,v*.3,"bandpass");tone(n,n,.16,v*.45,"sine",.04);}
        }
        step++;timer=setTimeout(tick,130);
      };
      tick();return ()=>{stopped=true;clearTimeout(timer);};
    },
    buildFinish(){if(!ok("buildFinish",500))return;
      [523.25,659.25,783.99,1046.5].forEach((n,i)=>{tone(n,n,.3,.065,"sine",i*.065);tone(n*2,n*2,.19,.022,"sine",i*.065+.035);});
      noise(.28,2400,6800,.035,"highpass",.12);
    }
  };
})();
const PVK = (function(){
  const reduce = ()=> !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
  const px = v => (Math.round(v * 10) / 10) + "px";
  const wait = ms => new Promise(r => setTimeout(r, reduce() ? Math.min(ms, 60) : ms));
  /* the blocks are the user's front-on cubes (make_blocks.py, review 2026-10-14): the green rod and the orange cube are
     drawn at one proportion, so a rod is as wide as a cube and ten cubes stacked at its step ARE the rod. pitch = how far
     up the next cube in a stack sits, as a share of the cube's width. */
  const ROD = { src: "assets/pv_rod11.webp", ar: 987 / 147 };       // h / w of the art
  const CUBE = { src: "assets/pv_cube10.webp", ar: 289 / 300, pitch: 93.2 / 147 };
  /* front-on cubes are taller per cube than the old isometric ones (a rod 6.7 widths tall, was 5.2): the layouts keep
     every rod at its old height and the blocks get narrower to match (user's choice 2026-10-14: "smaller blocks, same
     layout"). A table's `cube` stays its layout size; its blocks are FIT of it. */
  const FIT = (1559 / 300) / ROD.ar;
  const kNow = ()=> parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--scale")) || 1;
  function add(parent, tag, cls, css){ const e = document.createElement(tag); if(cls) e.className = cls; if(css) e.style.cssText = css; parent.appendChild(e); return e; }
  const setXY = (e, x, y)=>{ e._x = x; e._y = y; e.style.left = px(x); e.style.top = px(y); };
  const xy = e => ({ x: e._x, y: e._y });
  const knock = ()=> PVSFX.land();      // a block set down (was a soft sine, too quiet - user 2026-10-18)
  /* the pop-in plays once and its class goes: left on, any later animation on the element (a pulse, a highlight)
     would replace it and, when that one ends, bring the pop back - replayed from nothing */
  const pop = e =>{ if(!e) return; e.classList.remove("pv-pop"); void e.offsetWidth; e.classList.add("pv-pop");
    const end = ev =>{ if(!/^pv(Btn|Rod)?Pop$/.test(ev.animationName)) return; e.removeEventListener("animationend", end); e.classList.remove("pv-pop"); };
    e.addEventListener("animationend", end); };
  const show = (e, on)=>{ if(!e) return; const was = e.classList.contains("pv-hide"); e.classList.toggle("pv-hide", on === false); if(on !== false && was) pop(e); };   // (only what was hidden pops in - an equation already up never blinks when the line changes; as File6, user 2026-11-20)
  /* the lateral buzz of the FLN kit (recipes 11/20): +-9px decaying, .4s, on `translate` */
  /* the decks' idle cue ("if idle, pulsate again"): the pulse restarts from its start, with the nudge chime - no hand
     (user 2026-10-15: match the decks; their hand nudges are only the answer counter's and the ghost drags) */
  function repulse(el){ if(!el) return; el.classList.remove("pulse"); void el.offsetWidth; el.classList.add("pulse"); try{ sfxNudge(); }catch(e){} }
  function shake(el, amp){ if(!el || reduce()) return; const a = amp || 9;
    el.animate([{ translate: "0 0" }, { translate: -a + "px 0" }, { translate: a + "px 0" }, { translate: -a * .67 + "px 0" },
                { translate: a * .67 + "px 0" }, { translate: "0 0" }], { duration: 400, easing: "ease-in-out" }); }
  /* the kit's hint glow (recipe 12): a green ring, three soft pulses */
  function softGlow(el){
    if(!el) return null;
    const own = getComputedStyle(el).boxShadow, b = own && own !== "none" ? own + ", " : "";
    return el.animate([{ boxShadow: b + "0 0 0 0 rgba(0,177,50,0), 0 0 0 0 rgba(0,177,50,0)" },
                       { boxShadow: b + "0 0 0 8px rgba(0,177,50,.32), 0 10px 26px rgba(0,177,50,.34)" },
                       { boxShadow: b + "0 0 0 0 rgba(0,177,50,0), 0 0 0 0 rgba(0,177,50,0)" }],
                      { duration: 1100, iterations: reduce() ? 1 : 3, easing: "ease-in-out" });
  }

  /* ---- the scene: absolute, stage px, 0,0 = the stage's top-left. Only its children take pointer events. ---- */
  function scene(host){
    host.style.position = "relative";
    const sc = add(host, "div", "pv-stage");
    /* the host's place in the stage from the LAYOUT (offsetLeft / offsetTop up to the stage), not from the screen: a page
       that mounts while it slides in (the q-in between two questions: shifted and a little smaller on its first frame) was
       measured off by its animation, and everything on it stood ~8px left and ~20px high (user 2026-10-24: "P2 is not the
       same as P1"). The screen measure stays as the fallback when the stage is not in the host's offsetParent chain. */
    const stage = $("stage"); let x = 0, y = 0, e = host;
    while(e && e !== stage){ x += e.offsetLeft; y += e.offsetTop; e = e.offsetParent; }
    if(e !== stage){ const st = stage.getBoundingClientRect(), hr = host.getBoundingClientRect(), k = kNow(); x = (hr.left - st.left) / k; y = (hr.top - st.top) / k; }
    sc.style.left = px(-x); sc.style.top = px(-y);
    const card = host.closest(".tut-card"); if(card) card.classList.add("tc-pv");
    return sc;
  }

  /* ---- a slide's run context: alive / guard, its VO (one role at a time), cued VO, waits ----
     say(role): the slide's clip for that role (silent beat when it has none); cue(role, [[fraction, fn], ...]): the
     same, with each fn fired when the clip reaches that fraction of its length (in sync with the VO). A slide that
     is left throws C.STOP out of every await, so its run simply ends. */
  function ctx(slide, sc){
    const STOP = {};
    const mtok = _mountTok;   // (user 2026-12-09: a page asked for after this one kills it at once - mountSlide)
    const C = { slide, sc, STOP, cur: null,
      alive: ()=> CARD.slides[state.idx] === slide && sc.isConnected && mtok === _mountTok,
      guard(){ if(!C.alive()) throw STOP; },
      has: role => !!audioFor(slide, role),
      /* user 2026-10-28: "शाबाश" only for a first-try right answer - after a wrong one (C.late, set by mcq / numpad) the
         "correct" line is its "correct_late" twin, the same words without it */
      late: false,
      right: role => role === "correct" && C.late && audioFor(slide, "correct_late") ? "correct_late" : role,
      wait: ms => wait(ms).then(()=> C.guard()),
      say(role){ return C.cue(role, []); },
      cue(role, cues, o){
        cues = (cues || []).filter(p => typeof p[0] === "number" && isFinite(p[0])).sort((p, q)=> p[0] - q[0]);   // (a cue the card has no time for is left out - it would hold back every cue after it)
        let i = 0; const fireTo = f =>{ while(i < cues.length && cues[i][0] <= f){ try{ cues[i][1](); }catch(e){ console.error(e); } i++; } };
        role = C.right(role);
        return new Promise(res =>{
          if(!C.alive()) return res();
          const src = audioFor(slide, role);
          /* (File3 round 4, point 6) the numbers said in the line light as they are said (SYNC4, r4_sync.js) */
          if(src && typeof SYNC4 !== "undefined") cues = SYNC4.merge(C, src, cues);
          /* (round 21, row 2) o.idle - an idle reminder: only the line's last sentence (CARD.assets.audio_last[clip]: where it starts,
             s); the cues before it are passed over, the rest fire as usual */
          const id = src && o && o.idle ? (src.split("/").pop() || "").replace(/\.[^.]+$/, "") : "";
          const from = id && CARD.assets && CARD.assets.audio_last ? +CARD.assets.audio_last[id] || 0 : 0;
          let skipped = !from;
          const skip = d =>{ if(skipped || !(d > 0)) return; skipped = true; const f0 = from / d - .01; while(i < cues.length && cues[i][0] < f0) i++; };
          if(src) C.cur = role;
          if(!from) fireTo(0);
          if(!src){ const t0 = performance.now(); const tick = ()=>{ if(!C.alive()) return res(); const f = (performance.now() - t0) / 700;
              fireTo(f); if(f >= 1) res(); else requestAnimationFrame(tick); }; if(cues.length) requestAnimationFrame(tick); else res(); return; }
          let raf = 0;
          const tick = ()=>{ if(!C.alive()) return; const d = voEl.duration;
            if(isFinite(d) && d > 0 && srcOf(voEl) === src){ if(!skipped && voEl.currentTime >= from - .05) skip(d); if(skipped) fireTo(voEl.currentTime / d); }
            raf = requestAnimationFrame(tick); };
          play(src, ()=>{ cancelAnimationFrame(raf); skip(voEl.duration); if(C.alive()) fireTo(1); res(); }, mtok, from);
          raf = requestAnimationFrame(tick);
        }).then(()=> C.guard());
      },
      sayNum(n){ C.guard(); return new Promise(r => play("assets/voiceover/vo_num_" + n + "." + AUDIO_EXT, r, mtok)).then(()=> C.guard()); }
    };
    return C;
  }
  /* [QA BUG_09 / 04 / 07] the page's own flow is "talking" while it runs (C.seq); the child-input steps (build, take away,
     cards, keypad) put themselves in C.waits while they wait for the child - see pvSpeaker */
  const run = (C, fn)=>{ C.seq = true;
    return fn().catch(e =>{ if(e !== C.STOP) console.error("[pv]", e); }).finally(()=>{ C.seq = false; }); };

  /* ---- blocks: a rod (kind "t", size = its height) or a cube (kind "o", size = its side) ---- */
  function block(sc, kind, x, y, size){
    const e = add(sc, "img", "pv-blk pv-" + (kind === "t" ? "rod" : "cube"));
    e.src = kind === "t" ? ROD.src : CUBE.src; e.alt = ""; e.draggable = false;
    const w = kind === "t" ? size / ROD.ar : size, h = kind === "t" ? size : size * CUBE.ar;
    e.style.width = px(w); e.style.height = px(h); e._w = w; e._h = h; e._kind = kind;
    setXY(e, x, y); return e;
  }
  /* move an element (a block, a card, the hand) along a gentle arc or straight; resolves when it is there */
  function glide(e, to, ms, arc){
    return new Promise(res =>{
      /* (user build 4: "jittery") a glide that is cut short hands over from where the element IS, not from where it set out */
      if(e._gl){ const old = e._gl, tr = ()=> ((getComputedStyle(e).translate || "") + " 0 0").split(" ").map(v => parseFloat(v) || 0);
        e._gl = null; const t1 = tr(); old.oncancel = old.onfinish = null; old.cancel(); const t0 = tr();   // (t0: its own resting translate, if any)
        setXY(e, e._x + t1[0] - t0[0], e._y + t1[1] - t0[1]); e.classList.remove("moving"); if(old._res) old._res(); }
      const from = xy(e), dx = to.x - from.x, dy = to.y - from.y;
      if(reduce() || ms <= 0 || (Math.abs(dx) < .5 && Math.abs(dy) < .5)){ setXY(e, to.x, to.y); res(); return; }
      const up = arc ? -Math.min(typeof arc === "number" ? arc : 90, 24 + Math.hypot(dx, dy) * 0.18) : 0;   // (a number: the most it may rise - build 4, kept inside the card)
      e.classList.add("moving");
      const a = e.animate([{ translate: "0px 0px" }, { translate: dx / 2 + "px " + (dy / 2 + up) + "px", offset: .5 }, { translate: dx + "px " + dy + "px" }],
                          { duration: ms, easing: "cubic-bezier(.45,.05,.35,1)", fill: "forwards" });
      e._gl = a; a._res = res;
      /* fill holds the end until the new place is written - then the two swap in one go, no frame back at the start */
      const done = ()=>{ a.onfinish = a.oncancel = null; if(e._gl !== a) return res(); e._gl = null; setXY(e, to.x, to.y); a.cancel(); e.classList.remove("moving"); res(); };
      a.onfinish = done; a.oncancel = done;
    });
  }
  const shift = (e, dx, dy, ms)=> glide(e, { x: e._x + dx, y: e._y + dy }, ms, false);

  /* ---- the demonstrating hand (the engine's nudge-hand art; its fingertip is NH.TIP_X / TIP_Y of its 86x108 box) ---- */
  function hand(sc){
    const el = add(sc, "img", "pv-hand"); el.src = "assets/nudge_hand_new.svg"; el.alt = "";
    const at = p =>({ x: p.x - NH.TIP_X, y: p.y - NH.TIP_Y });
    return { el,
      on(p){ setXY(el, at(p).x, at(p).y); el.classList.add("on"); },
      off(){ el.classList.remove("on", "press"); },
      to(p, ms){ return glide(el, at(p), ms == null ? 420 : ms, false); },
      async tap(p){ if(!el.classList.contains("on")) this.on({ x: p.x + 40, y: p.y + 60 }); await this.to(p, 380);
        el.classList.add("press"); await wait(150); el.classList.remove("press"); await wait(90); } };
  }
  const centre = (e, sc)=>{ const r = e.getBoundingClientRect(), s = sc.getBoundingClientRect(), k = kNow();
    return { x: (r.left - s.left + r.width / 2) / k, y: (r.top - s.top + r.height / 2) / k }; };

  /* ---- numbers: each digit its own span (tens .pv-dt, ones .pv-do) so the VO can light the digit it names ---- */
  function numHTML(n){
    const s = String(n);
    if(s.length === 2) return '<span class="pv-d pv-dt">' + s[0] + '</span><span class="pv-d pv-do">' + s[1] + '</span>';
    if(s.length === 1) return '<span class="pv-d pv-do">' + s + '</span>';
    return '<span class="pv-d">' + s + '</span>';
  }
  function numCard(sc, n, cx, y, h, cls){
    const e = add(sc, "div", "pv-num " + (cls || ""), "height:" + px(h) + ";font-size:" + px(h * .7) + ";min-width:" + px(h * 1.55) + ";border-radius:" + px(h * .28));
    e.innerHTML = n == null ? "?" : numHTML(n); setXY(e, cx, y); e._n = n; return e;
  }
  /* (user 2026-11-20, as File6: the ones digit stayed lit to the end of its line - 1.6s against the tens' 1.1s) a digit lit with ms
     goes off by itself after ms; an explicit off still turns it off at once */
  const lightDigit = (card, which, on, ms)=>{ if(!card) return; const d = card.querySelector(which === "t" ? ".pv-dt" : ".pv-do");
    if(!d) return; clearTimeout(d._hlT); d.classList.toggle(which === "t" ? "hl-t" : "hl-o", on !== false);
    if(on !== false && ms) d._hlT = setTimeout(()=> d.classList.remove(which === "t" ? "hl-t" : "hl-o"), ms); };
  /* the equation row "a + b = ?" (one flex row, centred on cx) */
  /* ---- a dotted outline (the ten's ring, the drop target) with ONE dot missing: the gap travels round the shape a dot at a
     time while the dots stay put (review 2026-10-14). An SVG rect over the box: w x h its size, sw the line, r the corner,
     dash / gap the dot and space in px; one more than "dash" is left out so the pattern goes exactly round. ---- */
  /* still: an even dotted line that does not move - no missing dot, no travel (S02's ten-frame ring, user 2026-10-27) */
  function dashBox(el, w, h, sw, r, dash, gap, still){
    const NS = "http://www.w3.org/2000/svg", i = sw / 2, iw = w - sw, ih = h - sw, rr = Math.max(0, Math.min(r - i, iw / 2, ih / 2));
    const per = 2 * (iw + ih) - 8 * rr + 2 * Math.PI * rr, n = Math.max(6, Math.round(per / (dash + gap)));
    const d = 10 * dash / (dash + gap), g = 10 - d, pat = [];
    for(let k = 0; k < n - (still ? 0 : 2); k++) pat.push(d, g);
    if(!still) pat.push(d, g + d + g);                              // the missing dot
    const svg = document.createElementNS(NS, "svg"), rc = document.createElementNS(NS, "rect");
    svg.setAttribute("class", "pv-dash"); svg.setAttribute("width", w); svg.setAttribute("height", h);
    [["x", i], ["y", i], ["width", iw], ["height", ih], ["rx", rr], ["pathLength", n * 10], ["stroke-dasharray", pat.map(v => +v.toFixed(3)).join(" ")]]
      .forEach(([k, v])=> rc.setAttribute(k, v));
    svg.appendChild(rc); el.appendChild(svg);
    if(!reduce() && !still) rc.animate([{ strokeDashoffset: 0 }, { strokeDashoffset: -n * 10 }],
                             { duration: n * 85, iterations: Infinity, easing: "steps(" + n + ")" });
    return svg;
  }
  /* (op: the sign, "+" by default - this lesson's "−") */
  function equation(sc, a, b, cx, y, h, op){
    const row = add(sc, "div", "pv-eq", "height:" + px(h) + ";--h:" + px(h));
    const box = (n, cls)=>{ const e = add(row, "div", "pv-num " + cls, "height:" + px(h) + ";font-size:" + px(h * .7) + ";min-width:" + px(h * 1.55) + ";border-radius:" + px(h * .28) + ";position:relative");
      e.innerHTML = n == null ? "?" : numHTML(n); return e; };
    const sym = t =>{ const e = add(row, "span", "pv-op", "font-size:" + px(h * .78)); e.textContent = t; return e; };
    const E = { el: row, a: box(a, "pv-ea"), op: sym(op || "+"), b: box(b, "pv-eb"), eq: sym("="), q: box(null, "pv-q") }; E.plus = E.op;
    E.fill = n =>{ E.q.innerHTML = numHTML(n); E.q.classList.add("filled"); pop(E.q); };
    setXY(row, cx, y); return E;
  }
  /* the equation spread out (the sibling's number-pad page): each part placed by its own centre - xs { a, op, b, eq, q } */
  function spreadEq(sc, a, b, op, xs, y, h){
    const sym = (t, x)=>{ const e = add(sc, "div", "pv-op pv-sym", "font-size:" + px(h * .73)); e.textContent = t; setXY(e, x, y + h / 2 - h * .35); return e; };
    const E = { a: numCard(sc, a, xs.a, y, h, "pv-ea"), op: sym(op || "+", xs.op), b: numCard(sc, b, xs.b, y, h, "pv-eb"), eq: sym("=", xs.eq), q: numCard(sc, null, xs.q, y, h, "pv-q") };
    E.plus = E.op; E.spread = true;
    E.fill = n =>{ E.q.innerHTML = numHTML(n); E.q.classList.add("filled"); pop(E.q); };
    return E;
  }
  /* ---- one person of a story page: the round portrait and the name under it ---- */
  function person(sc, who, name, cx, y, size){
    const list = Array.isArray(who) ? who : [who];
    const e = add(sc, "div", "pv-person", "width:" + px(size * (list.length > 1 ? 1.55 : 1)));
    e.innerHTML = '<div class="pv-avs">' + list.map((w, i)=> '<img class="pv-av" alt="" src="' + pvChar(w) + '" style="width:' +
      px(list.length > 1 ? size * .82 : size) + (i ? ';margin-left:' + px(-size * .2) : '') + '">').join("") + '</div>' +
      (name ? '<div class="pv-name">' + name + '</div>' : "");
    setXY(e, cx, y); return e;
  }

  return { reduce, px, wait, ROD, CUBE, FIT, dashBox, kNow, add, setXY, xy, knock, pop, show, shake, repulse, softGlow, scene, ctx, run, block, glide, shift,
           hand, centre, numHTML, numCard, lightDigit, equation, spreadEq, person };
})();

/* ---- [pv kit] the place-value table, block groups, moving blocks between tables, making a ten ---- */
Object.assign(PVK, (function(){
  const K = PVK, { px, add, setXY, glide, wait, pop, ROD, CUBE } = K;
  /* a दहाई | इकाई table. o: { cx, y, cube (a cube's side - a rod is ten of them, as wide as one), tensMax (rod places the column is wide for),
     tensFinal (the rods it will hold - they stand centred in their column), onesMax (cube places: rows of 5, the
     first two rows a ten-frame) }. Blocks are NOT children of the table: they are scene elements standing on its
     places, so they can fly from one table to another. T.rods / T.cubes = what stands on it now, in place order. */
  function table(sc, o){
    /* Q: the table's layout size; G: its blocks - o.blk (each screen's layout sets it as big as its room allows, review
       2026-10-14 "make the cubes look bigger"), else core FIT of Q. o.pad: the inner margin (tight screens trim it) */
    const Q = o.cube, G = o.blk || Q * K.FIT;
    const g = Math.max(4, Math.round(Q * .2)), rW = G, rH = G * ROD.ar, rg = Math.max(6, Math.round(rW * .5));
    const pad = o.pad != null ? o.pad : Math.round(Q * .45) + 4, head = Math.round(Q * .55 + 30), cH = G * CUBE.ar;   // (+8: room for bigger words, user 2026-10-22)
    const rows = Math.max(2, Math.ceil((o.onesMax || 9) / 5)), tSlots = Math.max(o.tensMax || 5, 3);
    /* the two columns are always the same width: the wider one's need sets both (blocks centre in their column) */
    /* a table that can reach ten ones keeps a rod lane at the right of its इकाई column: the new ten forms there,
       inside the table, and waits there until it is put in the tens column */
    const lane = (o.onesMax || 9) >= 10 ? rW + 2 * g : 0;
    const onesNeed = 5 * G + 4 * g + lane + 2 * pad, colW = Math.max(onesNeed, tSlots * rW + (tSlots - 1) * rg + 2 * pad);
    const onesW = colW, tensW = colW, onesIn = (colW - onesNeed) / 2;
    /* rows after the first two (the ten-frame) stand TF lower, so they clear its dashed ring (review 2026-10-14) */
    const TF = 12, rowsH = r => r ? r * cH + (r - 1) * g + (r > 2 ? TF : 0) : 0;
    const inH = Math.max(rH, rowsH(rows)), H = head + inH + 2 * pad, W = tensW + onesW;
    const x = o.cx - W / 2, y = o.y, fs = Math.round(head * .6);
    const el = add(sc, "div", "pv-table", "width:" + px(W) + ";height:" + px(H) + ";--head:" + px(head));
    el.innerHTML = '<div class="pv-th pv-th-t" style="width:' + px(tensW) + ';height:' + px(head) + ';font-size:' + px(fs) + '">दहाई</div>' +
                   '<div class="pv-th pv-th-o" style="left:' + px(tensW) + ';right:0;height:' + px(head) + ';font-size:' + px(fs) + '">इकाई</div>' +
                   '<i class="pv-div" style="left:' + px(tensW - 1.5) + '"></i>';
    setXY(el, x, y);
    const T = { sc, el, x, y, W, H, G, g, rH, rW, rg, pad, head, inH, tensW, onesW, cH, rods: [], cubes: [], ghosts: [], extra: [],
                th: el.querySelector(".pv-th-t"), oh: el.querySelector(".pv-th-o") };
    /* every group stands in the CENTRE of its column (review 2026-10-14), for the blocks there NOW (n, default the list's
       length): the rods side by side; the cubes in rows of five (the first two a ten-frame); a new ten waiting in the
       इकाई column (T.laneRod) stands left of its cubes, the two centred together. T.relayout() re-centres after a change. */
    T.tensXY = (j, n)=>{ n = Math.max(n == null ? T.rods.length : n, j + 1, 1); const grp = n * rW + (n - 1) * rg;
      return { x: T.x + (tensW - grp) / 2 + j * (rW + rg), y: T.y + head + pad + (inH - rH) / 2 }; };
    T.onesBox = (n, rod)=>{ const cols = Math.min(n, 5), rows = Math.ceil(n / 5), bw = cols ? cols * G + (cols - 1) * g : 0,
      bh = rowsH(rows), gap = rod && n ? Math.max(10, 2 * g) : 0, tw = (rod ? rW : 0) + gap + bw,
      x0 = T.x + tensW + (onesW - tw) / 2, top = T.y + head + pad;
      return { rx: x0, ry: top + (inH - rH) / 2, cx: x0 + (rod ? rW + gap : 0), cy: top + (inH - bh) / 2 }; };
    T.onesXY = (i, n)=>{ const b = T.onesBox(Math.max(n == null ? T.cubes.length : n, i + 1), !!T.laneRod);
      const r = Math.floor(i / 5); return { x: b.cx + (i % 5) * (G + g), y: b.cy + r * (cH + g) + (r >= 2 ? TF : 0) }; };
    T.laneRod = null;
    T.slot = (kind, i, n)=> kind === "t" ? T.tensXY(i, n) : T.onesXY(i, n);
    /* glide every block not in flight to its centred place (one in flight re-settles when it lands) */
    T.relayout = (ms, skip, settling)=>{ ms = ms == null ? 320 : ms; const go = (b, p)=>{ if(b !== skip && !b._gl) glide(b, p, ms, false); };
      T.rods.forEach((b, j)=> go(b, T.tensXY(j))); T.cubes.forEach((b, i)=> go(b, T.onesXY(i)));
      if(T.laneRod){ const q = T.onesBox(T.cubes.length, true); go(T.laneRod, { x: q.rx, y: q.ry }); }
      /* blocks added quickly one after another were in flight just now: once things are still, settle them all */
      if(!settling){ clearTimeout(T._settle); T._settle = setTimeout(function again(){ if(!T.el.isConnected) return;
        if([...T.rods, ...T.cubes].some(b => b._gl)){ T._settle = setTimeout(again, 120); return; } T.relayout(220, null, true); }, ms + 80); } };
    T.list = kind => kind === "t" ? T.rods : T.cubes;
    /* a new block on the next place of its column, popping in */
    T.addBlock = (kind, quiet)=>{ if(!quiet) PVSFX.appear(); const list = T.list(kind), p = T.slot(kind, list.length, list.length + 1);   // (quiet: a + tap - its own sound)
      const b = K.block(sc, kind, p.x, p.y, kind === "t" ? rH : G); list.push(b); pop(b); T.relayout(260, b); return b; };
    /* the number built "one by one" (deck: "Show the PV tables with the numbers built using blocks one by one") */
    T.fill = async (n, step)=>{ const t = Math.floor(n / 10), u = n % 10;
      for(let j = 0; j < t; j++){ T.addBlock("t"); await wait(step == null ? 110 : step); }
      for(let i = 0; i < u; i++){ T.addBlock("o"); await wait(step == null ? 90 : step * .8); } };
    /* the column digits under the table (the place value written out): tens green, ones orange */
    T.digits = (tens, ones)=>{
      T.extra.filter(e => e.classList.contains("pv-dig")).forEach(e => e.remove());
      const mk = (cls, v, cx)=>{ const d = add(sc, "div", "pv-dig " + cls); d.textContent = String(v); setXY(d, cx, T.y + H); T.extra.push(d); pop(d); return d; };
      return { t: mk("pv-dig-t", tens, T.x + tensW / 2), o: mk("pv-dig-o", ones, T.x + tensW + onesW / 2) };
    };
    T.lightHead = (which, on)=> (which === "t" ? T.th : T.oh).classList.toggle("hl", on !== false);
    /* the whole table with everything standing on it (blocks, digits, its number card) */
    T.all = ()=> [T.el, ...T.rods, ...T.cubes, ...T.extra];
    T.move = (dx, dy, ms)=>{ if(ms && (Math.abs(dx) > 4 || Math.abs(dy) > 4)) PVSFX.move(); T.x += dx; T.y += dy; return Promise.all(T.all().map(e => K.shift(e, dx, dy, ms))); };
    T.fade = ()=>{ [...T.all(), ...T.ghosts].forEach(e => e.classList.add("pv-gone")); };
    return T;
  }
  /* (user build 4: "table feels resetting sometimes") a table already up never pops again */
  const showTable = (T, on)=>{ const was = T.el.classList.contains("pv-hide"); T.el.classList.toggle("pv-hide", on === false); if(on !== false && was) pop(T.el); };

  /* a block flies from table A to the next place of its column in table S; a grey copy stays where it was
     (deck: "each tapped block moves to the sum card, leaving a greyed-out image behind") */
  function transfer(b, A, S, ms){
    const list = A.list(b._kind), i = list.indexOf(b); if(i >= 0) list.splice(i, 1);
    b.classList.remove("pv-tap", "pulse", "hl");
    const gh = b.cloneNode(false); gh.className = "pv-blk pv-ghost pv-" + (b._kind === "t" ? "rod" : "cube");
    setXY(gh, b._x, b._y); A.sc.insertBefore(gh, b); A.ghosts.push(gh);
    const dest = S.list(b._kind), p = S.slot(b._kind, dest.length, dest.length + 1); dest.push(b);
    b.style.zIndex = 30; S.relayout(ms == null ? 620 : ms, b);
    PVSFX.block();                                                           // (Ananya's block sound as it goes - no knock on landing, user 2026-12-03)
    return glide(b, p, ms == null ? 620 : ms, true).then(()=>{ b.style.zIndex = ""; S.relayout(220); });
  }
  /* highlight a set one after another (the VO naming them) */
  /* a new ten blinks twice as it forms; .pv-new then goes, or the blink would play again whenever a later highlight
     (.hl, a sweep) ends and hands the animation back to it (user 2026-10-14: "the last green stick was blinking") */
  function newTen(rod){ rod.classList.add("pv-new");
    const off = ()=> rod.classList.remove("pv-new");
    rod.addEventListener("animationend", e =>{ if(e.animationName === "pvInnerBlink") off(); });
    setTimeout(off, 2500); }
  function sweep(list, step){ (list || []).forEach((e, i)=> setTimeout(()=>{ if(!e.isConnected) return;
    e.classList.remove("hl"); void e.offsetWidth; e.classList.add("hl"); setTimeout(()=> e.classList.remove("hl"), 1900); }, i * (step == null ? 110 : step))); }
  /* the dashed ring round the first ten cubes of a table (the ten-frame's two rows) */
  function ring(T, on){
    if(!T._ring){ const w = 5 * T.G + 4 * T.g + 14, h = 2 * T.cH + T.g + 14;
      T._ring = add(T.sc, "div", "pv-ring pv-hide", "width:" + px(w) + ";height:" + px(h)); K.dashBox(T._ring, w, h, 4, 14, 11, 8, true);
      T.extra.push(T._ring); }
    if(on !== false){ const p = T.onesXY(0); setXY(T._ring, p.x - 7, p.y - 7); }      // round the first ten where they stand now
    T._ring.classList.toggle("pv-hide", on === false);                                 // (no pop, no moving dots - user 2026-10-27)
    return T._ring;
  }
  /* MAKE A TEN: the first ten cubes of table S stack into one column in their इकाई column - left of the cubes left over, the
     two centred together - (each one on its place in the rod - a rod is ten cubes), and become ONE rod (a "new ten", glowing); the cubes left over move up to the first places.
     Resolves with that rod - not yet in S.rods: it waits in the lane until it is put in the tens column. */
  async function makeTen(S){
    const ten = S.cubes.slice(0, 10), rest = S.cubes.slice(10);
    S.cubes = rest; S.laneRod = ten[9];                               // (a stand-in until the rod is made: the layout leaves its place)
    const q = S.onesBox(rest.length, true), rx = q.rx, ry = q.ry, sc = S.sc;
    rest.forEach((c, i)=> glide(c, S.onesXY(i), 560, false));
    const unit = S.G * CUBE.pitch;                                 // one cube's step = one tenth of the rod
    ring(S, false);
    await Promise.all(ten.map((c, j)=> wait(j * 45).then(()=>{
      c.style.zIndex = 30;
      return glide(c, { x: rx, y: ry + (9 - j) * unit }, 560, true);
    })));
    await wait(140);
    const rod = K.block(sc, "t", rx, ry, S.rH); newTen(rod); pop(rod);
    ten.forEach(c =>{ c.classList.add("pv-gone"); setTimeout(()=> c.remove(), 400); });
    try{ playSfxFile("sfx_correct", 0.5); }catch(e){}
    S.laneRod = rod;
    await wait(420);
    return rod;
  }
  /* a person's blocks on a story page: the rods side by side, then the cubes in columns of five, bottom-aligned.
     g.add(blocks) re-lays a set of blocks (another group's, flying in) into this group's places */
  function group(sc, n, cx, bottom, H, gap){
    const G = { sc, n, cx, bottom, H, rods: [], cubes: [] };
    const rW = H / ROD.ar, cs = rW, cH = cs * CUBE.ar, fH = cs * CUBE.pitch;   // a cube = one of the rod's ten
    /* the cubes stack like the rod's (each one's top face under the next one), so five of them are half a rod */
    G.layout = (t, u)=>{ const cols = Math.ceil(u / 5), rw = t ? t * rW + (t - 1) * 5 : 0, cw = cols ? cols * cs + (cols - 1) * 3 : 0;
      const W = rw + (t && cols ? 10 : 0) + cw, x0 = cx - W / 2, cx0 = x0 + rw + (t && cols ? 10 : 0);
      return { rod: j =>({ x: x0 + j * (rW + 5), y: bottom - H }), cube: i =>({ x: cx0 + Math.floor(i / 5) * (cs + 3), y: bottom - cH - (i % 5) * (gap != null ? cH + gap : fH) }) }; };   // (gap: each cube apart, else stacked like the rod's)
    G.make = ()=>{ const t = Math.floor(n / 10), u = n % 10, L = G.layout(t, u);
      for(let j = 0; j < t; j++){ const p = L.rod(j); G.rods.push(K.block(sc, "t", p.x, p.y, H)); }
      for(let i = 0; i < u; i++){ const p = L.cube(i); G.cubes.push(K.block(sc, "o", p.x, p.y, cs)); } return G; };
    G.all = ()=> [...G.rods, ...G.cubes];
    G.cs = cs; G.rW = rW;
    return G;
  }
  return { table, showTable, transfer, newTen, sweep, ring, makeTen, group };
})());

/* ---- [pv kit] what the child does: add blocks with the + buttons, tap blocks across into the sum table, make a
   ten and drag it to the tens column; and the same moves played by the game (Swifty's demo, the hints) ---- */
Object.assign(PVK, (function(){
  const K = PVK, { px, add, setXY, glide, wait, pop, shake } = K;
  const idleMs = ()=> IDLE_MS;

  /* the two source buttons under a table being built: [rod +] (दहाई) and [cube +] (इकाई); centred on mid (stage x)
     when given - the screen's centre, review 2026-10-14 - else under the table */
  function sources(sc, T, y, mid){
    const mk = (kind, cx)=>{ const b = add(sc, "button", "pv-src pv-hide"); b.type = "button";
      b.innerHTML = '<img alt="" src="' + (kind === "t" ? K.ROD.src : K.CUBE.src) + '"><span class="pv-plus">+</span>';
      b.setAttribute("aria-label", kind === "t" ? "दहाई" : "इकाई"); setXY(b, cx, y); b._kind = kind; return b; };
    const cx = mid != null ? mid : T.x + T.W / 2, S = { t: mk("t", cx - 74), o: mk("o", cx + 74) };
    S.show = on =>{ K.show(S.t, on); K.show(S.o, on); };
    S.remove = ()=>{ S.t.remove(); S.o.remove(); };
    return S;
  }
  /* the child adds n blocks of one kind with its + button: it pulses, each tap adds one, it switches off at n.
     Idle 7s: it pulses again (the decks: "if idle after 1 tap, pulsate again"). */
  function childAdd(C, btn, T, n, kind){
    return new Promise(res =>{
      if(!n) return res();
      let got = 0, idleT = 0;
      btn.classList.remove("off"); btn.classList.add("pulse");
      const arm = ()=>{ clearTimeout(idleT); idleT = pvIdleT(()=>{ if(!C.alive() || got >= n) return; K.repulse(btn); arm(); }, idleMs()); };
      btn.onclick = ()=>{
        if(!C.alive() || got >= n) return;
        stopNudge(); got++; T.addBlock(kind); K.knock();
        GameBus.emit("pv_block_added", { slide_id: C.slide.id, kind, count: got });
        if(got >= n){ clearTimeout(idleT); btn.onclick = null; btn.classList.remove("pulse"); btn.classList.add("off"); setTimeout(res, 380); }
        else arm();
      };
      arm();
    });
  }
  /* Swifty's hand taps a + button n times (the deck: "Swiftee adds 2 rods by tapping on plus") */
  async function demoAdd(C, H, btn, T, n, kind){
    for(let j = 0; j < n; j++){
      await H.tap(K.centre(btn.querySelector(".pv-plus"), C.sc)); C.guard();
      T.addBlock(kind); K.knock(); await C.wait(260);
    }
  }
  /* the child taps blocks of one kind (or any kind, kind null) in the addend tables: each flies to the sum table.
     Resolves when none are left. Other blocks are not tappable meanwhile. Idle 7s: they pulse + the hand. */
  function tapAcross(C, from, S, kind){
    return new Promise(res =>{
      const pool = ()=> from.flatMap(T => kind ? T.list(kind) : [...T.rods, ...T.cubes]);
      if(!pool().length) return res();
      let flying = 0, idleT = 0, fin = false, saying = false;
      const done = ()=>{ if(fin || pool().length || flying) return; fin = true; clearTimeout(idleT); res(); };
      /* the decks: "pulsate the blocks until all are tapped"; and the line for the kind to tap - "इकाई पर टैप करके जोड़िए।"
         (SME 2026-10-30: a VO after 7s of inactivity, by the pending step) */
      const tapLine = kind && C.has("tap_" + kind) ? "tap_" + kind : null;
      /* (lead review 2026-11-27: "jahan bhi pulsate kar rahe hain … hand nudge bhi ayega", every page) the hand on a block to
         tap while they pulse: as the step starts, on the next one after each tap, and again with the idle pulse */
      const handOn = ()=>{ if(C.alive() && !fin && pool()[0]) placeNudge(pool()[0]); };
      const arm = ()=>{ clearTimeout(idleT); idleT = pvIdleT(()=>{ if(!C.alive() || fin) return;
        pool().forEach(b => K.repulse(b)); handOn();
        if(tapLine && !saying){ saying = true; C.say(tapLine).then(()=>{ saying = false; if(!fin) arm(); }, ()=>{}); return; }
        arm(); }, idleMs()); };
      from.forEach(T => [...T.rods, ...T.cubes].forEach(b =>{
        if(kind && b._kind !== kind) return;
        b.classList.add("pv-tap");
        b.onclick = ()=>{
          if(!C.alive() || !b.classList.contains("pv-tap")) return;
          stopNudge(); b.onclick = null; flying++;
          pool().forEach(x => x.classList.remove("pulse"));
          const A = from.find(T => T.list(b._kind).includes(b));
          K.transfer(b, A, S).then(()=>{ flying--; GameBus.emit("pv_block_moved", { slide_id: C.slide.id, kind: b._kind }); done(); });
          setTimeout(handOn, 400); arm();
        };
      }));
      from.forEach(T => T.list(kind || "t").forEach(b => b.classList.add("pulse")));
      if(!kind) from.forEach(T => T.cubes.forEach(b => b.classList.add("pulse")));
      arm(); setTimeout(handOn, 350);
    });
  }
  /* Swifty's hand taps every block of one kind across, one after another (PV_DEMO auto) */
  async function demoAcross(C, H, from, S, kind){
    for(const T of from) for(const b of T.list(kind).slice()){
      await H.tap(K.centre(b, C.sc)); C.guard();
      K.transfer(b, T, S); GameBus.emit("pv_block_moved", { slide_id: C.slide.id, kind });
      await C.wait(380); C.guard();
    }
    await C.wait(400);
  }
  /* the game moves every block across by itself (a hint, or the S02 story): ones first, the ten made if the ones
     reach ten, then the tens */
  async function autoMerge(C, from, S, opt){
    opt = opt || {};
    for(const T of from) for(const b of T.cubes.slice()){ K.transfer(b, T, S, 520); await C.wait(opt.step || 150); }
    await C.wait(560);
    if(S.cubes.length >= 10){
      K.ring(S, true); await C.wait(700);
      const rod = await K.makeTen(S); C.guard();
      await C.wait(250); await putRod(S, rod);
    }
    for(const T of from) for(const b of T.rods.slice()){ K.transfer(b, T, S, 560); await C.wait(opt.step || 170); }
    await C.wait(640);
  }
  /* the new ten goes into the tens column's next place */
  function putRod(S, rod){ const p = S.tensXY(S.rods.length, S.rods.length + 1); S.rods.push(rod); S.laneRod = null; rod.classList.remove("pv-grab", "pulse", "pv-new");
    rod.style.zIndex = 30; S.relayout(620, rod); return glide(rod, p, 620, true).then(()=>{ rod.style.zIndex = ""; K.knock(); }); }

  /* the "दहाई बनाओ" button (gold, the game's button style); .off = not yet (fewer than ten ones) */
  function makeBtn(sc, x, y){ const b = add(sc, "button", "pv-make pv-hide"); b.type = "button"; b.textContent = "दहाई बनाओ"; setXY(b, x, y); return b; }

  /* the child puts the new ten into the tens column: it pulses beside the table; drag it ANYWHERE onto the table's
     दहाई side (no target box - review 2026-10-14) and it settles on its place there (or tap it). cfg: { demo: the ghost drag once at the start, idle: ms before the ghost drag
     plays by itself (0 = never), wrongs: the Drag & Drop ladder - 1st miss "फिर से सोचिए...", then the ghost } */
  function placeRod(C, rod, S, cfg){
    cfg = cfg || {};
    return new Promise(res =>{
      const sc = C.sc, j = S.rods.length, p = S.tensXY(j, j + 1);
      S.rods.forEach((b, k)=> glide(b, S.tensXY(k, j + 1), 420, false));   // the rods there make room: the new place keeps the group centred
      const home = { x: rod._x, y: rod._y }, H = K.hand(sc);
      rod.classList.add("pv-grab", "pulse");
      let misses = 0, idleT = 0, fin = false, ghosting = 0, drag = null;
      /* on the दहाई side: the rod's centre over the tens column (a little slack round it) */
      const near = (x, y)=>{ const cx = x + S.rW / 2, cy = y + S.rH / 2, m = 24;
        return cx > S.x - m && cx < S.x + S.tensW + m && cy > S.y - m && cy < S.y + S.H + m; };
      async function ghost(){
        const t = ++ghosting, g = rod.cloneNode(false); g.className = "pv-blk pv-rod pv-ghostdrag"; setXY(g, home.x, home.y); sc.appendChild(g);
        if(!cfg.noHand) H.on({ x: home.x + S.rW / 2, y: home.y + S.rH * .55 }); await wait(320);   // noHand: the ghost rod glides alone
        if(t === ghosting && !fin){ H.el.classList.add("press");
          await Promise.all([glide(g, p, 1100, true), H.to({ x: p.x + S.rW / 2, y: p.y + S.rH * .55 }, 1100)]); await wait(250); }
        g.remove(); H.off();
      }
      const arm = ()=>{ clearTimeout(idleT); if(!cfg.idle) return;
        idleT = setTimeout(()=>{ if(!C.alive() || fin || drag) return; ghost().then(arm); }, cfg.idle); };
      const finish = ()=>{ if(fin) return; fin = true; clearTimeout(idleT); ghosting++; H.off(); H.el.remove();
        S.rods.push(rod); S.laneRod = null; S.relayout(420, rod); rod.classList.remove("pv-grab", "pulse", "pv-new"); rod.onpointerdown = null;
        rod.style.zIndex = 30; glide(rod, p, 260, false).then(()=>{ rod.style.zIndex = ""; K.knock(); try{ sfxCorrect(); }catch(e){} setTimeout(res, 200); }); };
      const miss = async ()=>{ misses++; shake(rod, 7); try{ sfxWrongSoft(); }catch(e){}
        await glide(rod, home, 380, false);
        if(misses === 1 && C.has("dd_try")) await C.say("dd_try"); else { ghost(); if(C.has("place")) await C.say("place"); }
        arm(); };
      rod.onpointerdown = ev =>{
        if(fin || !C.alive() || drag) return; ev.preventDefault(); stopNudge(); clearTimeout(idleT); ghosting++;
        const k = K.kNow(); drag = { sx: ev.clientX, sy: ev.clientY, x0: rod._x, y0: rod._y, moved: 0 };
        rod.classList.add("lift"); rod.style.zIndex = 31;
        try{ rod.setPointerCapture(ev.pointerId); }catch(e){}
        const mv = e =>{ const dx = (e.clientX - drag.sx) / k, dy = (e.clientY - drag.sy) / k; drag.moved = Math.max(drag.moved, Math.hypot(dx, dy));
          setXY(rod, drag.x0 + dx, drag.y0 + dy); };
        const up = ()=>{ rod.removeEventListener("pointermove", mv); rod.removeEventListener("pointerup", up); rod.removeEventListener("pointercancel", up);
          rod.classList.remove("lift"); const d = drag; drag = null;
          if(d.moved < 8 || near(rod._x, rod._y)) finish(); else miss().catch(()=>{}); };
        rod.addEventListener("pointermove", mv); rod.addEventListener("pointerup", up); rod.addEventListener("pointercancel", up);
      };
      (async ()=>{ if(cfg.say && C.has(cfg.say)) await C.say(cfg.say); if(cfg.demo && !fin) await ghost(); arm(); })().catch(()=>{});
    });
  }

  /* GUIDED merge (deck pages 6-8 / S02 7-9): the child taps ANY block across; with regrouping the दहाई बनाओ button
     (shown from the start) comes alive once the sum has ten ones; the new ten then goes to the tens column.
     Done when every block is across, the ones are fewer than ten and no ten is waiting. Idle 7s - the visual hint
     that fits: the waiting ten's ghost drag, else the live button, else the blocks pulse (+ the hand). */
  function mergeChild(C, from, S, btn, opt){
    opt = opt || {}; const point = el => K.repulse(el);   // the decks (pages 6-9): "if inactive for 7 seconds, pulsate" - no hand
    return new Promise(res =>{
      const pool = ()=> from.flatMap(T => [...T.rods, ...T.cubes]);
      let flying = 0, pending = null, idleT = 0, fin = false, making = false;
      const ready = ()=> S.cubes.length >= 10 && !pending && !making && !flying;
      const sync = ()=>{ if(!btn) return; btn.classList.toggle("off", !ready()); btn.classList.toggle("pulse", ready()); };
      const done = ()=>{ sync(); if(fin || pool().length || flying || pending || making || S.cubes.length >= 10) return; fin = true; clearTimeout(idleT); res(); };
      const arm = ()=>{ clearTimeout(idleT); idleT = pvIdleT(()=>{ if(!C.alive() || fin) return;
        if(pending){ arm(); return; }                                   // (placeRod runs its own idle ghost)
        if(ready()){ point(btn); arm(); return; }
        pool().forEach(b => point(b)); arm(); }, idleMs()); };
      pool().forEach(b =>{
        b.classList.add("pv-tap");
        b.onclick = ()=>{
          if(!C.alive() || fin || !b.classList.contains("pv-tap")) return;
          if(pending || making){ shake(pending || b, 6); return; }
          stopNudge(); b.onclick = null; flying++;
          pool().forEach(x => x.classList.remove("pulse"));
          const A = from.find(T => T.list(b._kind).includes(b));
          K.transfer(b, A, S).then(()=>{ flying--; GameBus.emit("pv_block_moved", { slide_id: C.slide.id, kind: b._kind }); done(); });
          sync(); arm();
        };
      });
      if(btn) btn.onclick = async ()=>{
        if(!C.alive() || fin) return;
        if(!ready()){ shake(btn, 7); return; }
        stopNudge(); making = true; sync();
        K.ring(S, true); await wait(500);
        const rod = await K.makeTen(S); making = false; pending = rod; sync();
        GameBus.emit("pv_ten_made", { slide_id: C.slide.id });
        await placeRod(C, rod, S, { idle: idleMs(), noHand: true });   // the guided ghost drag: the ghost rod alone (user 2026-10-15)
        pending = null; done(); arm();
      };
      sync(); arm();
    });
  }
  return { sources, childAdd, demoAdd, tapAcross, demoAcross, autoMerge, putRod, makeBtn, placeRod, mergeChild };
})());

/* ---- [pv kit] answering: the three answer cards and the number pad. One behaviour on every answer screen, as in
   MTG2A04 (QA checklist 2026-10-05 / review 2026-10-06): a wrong card shakes with its amber rim and returns; three
   layers of help (the slide's own ladder, cfg.ladder(n)); the right card turns green, the others dim, SFX + confetti
   + Swiftie cheers + the deck's correct VO, and the answer flies into the equation's "?" ---- */
Object.assign(PVK, (function(){
  const K = PVK, { px, add, setXY, glide, wait, pop, shake } = K;

  /* cfg: { options, answer, y, ladder: async n => (help after the n-th wrong tap), reask: role, onRight: async card =>,
     after: async => (once the correct line has played) } */
  function mcq(C, cfg){
    return new Promise(res =>{
      const slide = C.slide, sc = C.sc;
      const box = add(sc, "div", "mq-opts"); box.style.top = px(cfg.y); box.style.width = "1333px";
      /* a new order every time the page opens (user 2026-10-16: the right card was always in the same place) */
      /* user 2026-10-23: never the same order as the last visit to this page (a plain shuffle can repeat it) */
      const mix = ()=>{ const o = cfg.options.slice(); for(let i = o.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return o; };
      const seen = mcq.last || (mcq.last = {}), was = seen[slide.id];
      let opts = mix(); for(let n = 0; n < 12 && was && opts.join() === was; n++) opts = mix();
      seen[slide.id] = opts.join();
      const els = opts.map(v =>{ const o = add(box, "button", "mq-opt"); o.type = "button"; o.textContent = devNumeral(v); o._v = v; return o; });
      const right = els.find(o => o._v === cfg.answer);
      let wrong = 0, busy = true, idleT = 0, layer3 = false, over = false;
      (C.waits = C.waits || []).push({ live: ()=> !over, busy: ()=> busy });
      const M = { box, els, right,
        open(){ box.classList.add("in"); els.forEach((o, i)=> setTimeout(()=>{ if(C.alive()) sfxPop(); }, i * 120)); },   // (each option's pop as it comes in - .12s apart, as the styles - QA checklist, user 2026-11-02)
        hide(on){ box.classList.toggle("pv-hide", on !== false); },
        moveTo(y){ box.style.top = px(y); },
        ready(){ busy = false; arm(); },
        lock(){ layer3 = true; els.forEach(x =>{ if(x !== right){ x.classList.add("faded", "locked"); x.disabled = true; } });
          right.classList.add("hint-on"); K.softGlow(right); },   // highlighted + the others faded (the decks' WA3) - no hand
        /* (MT03A01_L02_S07, deck WR3: "auto-reveal, card green, answer filled, distractors disabled; no 4th try") the right card
           answers itself after the reveal line: green, the others off; no "correct" line, no confetti; the page moves on */
        win(){ return onRight(right, true); } };
      /* (user 2026-11-20, lead review as File6: "pulse animation on options") after the idle time the cards still in play breathe (slow, small - .mq-opt.idle-pulse)
         until one is tapped */
      const idlePulse = on => els.forEach(x => x.classList.toggle("idle-pulse", !!on && !x.classList.contains("locked") && !x.classList.contains("pv-gone")));
      const arm = ()=>{ clearTimeout(idleT); idleT = pvIdleT(()=>{
        if(!C.alive() || busy || over) return;
        /* (MT03A01_L02_S07 round 22, row 2: "after 12 seconds of inactivity, we repeat the VO, I want in all the screen where we have
           options, the options will have pulse animation just like my file1") from the 1st reminder, with its line - as File1 now does */
        idlePulse(true);
        busy = true; const r = M.reask || cfg.reask || "ask";                    // (M.reask: the last help's line - SME 2026-12-01)
        /* (round 21, row 2) PV_IDLE: the line from its last sentence (a one-sentence line plays whole) */
        Promise.resolve(typeof r === "function" ? r(PV_IDLE) : C.cue(r, [], PV_IDLE)).then(()=>{ busy = false; arm(); }, ()=>{}); }, IDLE_MS); };
      async function onWrong(o){
        wrong++; busy = true; clearTimeout(idleT);
        try{ XAPI.send("question_answered", { slide_id: slide.id, type: slide.type, phase: slide.phase }, { is_correct: false, attempt: wrong, score: 0 }); }catch(e){}
        GameBus.emit("answer_wrong", { slide_id: slide.id, phase: slide.phase, attempts: wrong });
        sfxWrongSoft(); setSwMood("tryagain");
        if(cfg.onWrong){ try{ cfg.onWrong(o, wrong); }catch(e){ console.error(e); } }   // (MT03A01_L02_S07 round 3: the bot errs)
        o.classList.add("wrong"); shake(o, 9); setTimeout(()=> o.classList.remove("wrong"), 900);
        if(cfg.amber){ o.classList.remove("pvh-amber"); void o.offsetWidth; o.classList.add("pvh-amber"); setTimeout(()=> o.classList.remove("pvh-amber"), 1000); }   // (MT03A01_L02_S07: the wrong card wiggles amber - never red)
        await C.wait(450);
        /* (QA BUG_06: Swiftee stays sad through the whole wrong-answer sequence - the hint too; back to normal after it) */
        await cfg.ladder(wrong, M);
        if(C.alive() && !over){ busy = false; setSwMood("point"); arm(); }
      }
      async function onRight(o, auto){
        if(over) return; over = true; state.locked = true; busy = true; stopNudge(); clearTimeout(idleT); idlePulse(false);
        o.classList.remove("hint-on"); o.classList.add("correct");
        if(auto){                                                        // (M.win: revealed - the distractors stay, off)
          els.forEach(x =>{ if(x !== o){ x.classList.add("faded", "locked"); x.disabled = true; } });
          try{ XAPI.send("question_answered", { slide_id: slide.id, type: slide.type, phase: slide.phase }, { is_correct: false, attempt: wrong, score: 0, revealed: true }); }catch(e){}
          recordResult(slide, false);
          GameBus.emit("mcq_revealed", { slide_id: slide.id, phase: slide.phase, attempts: wrong, latency_ms: Date.now() - state.slideStart });
          C.late = true; setSwMood("point");
          if(cfg.onRight) await cfg.onRight(o, true);
          if(cfg.after) await cfg.after(true);
          await C.wait(900);
          completeSlide(false);
          res(); return;
        }
        els.forEach(x =>{ if(x !== o) x.classList.add("pv-gone"); });   // the other two go completely as the right one goes up (review 2026-10-14)
        try{ XAPI.send("question_answered", { slide_id: slide.id, type: slide.type, phase: slide.phase }, { is_correct: true, attempt: wrong + 1, score: wrong === 0 ? 1 : 0 }); }catch(e){}
        recordResult(slide, wrong === 0);
        GameBus.emit("mcq_correct", { slide_id: slide.id, phase: slide.phase, value: wrong === 0, first_try: wrong === 0, attempts: wrong + 1, latency_ms: Date.now() - state.slideStart });
        sfxCorrect(); try{ confettiCannon(); }catch(e){} setSwMood("happy");
        C.late = wrong > 0;                                              // (no "शाबाश" after a wrong answer - ctx right())
        if(cfg.onRight) await cfg.onRight(o);
        els.forEach(x => x.classList.add("pv-gone"));   // the answer now stands in the equation: the cards below go
        await (cfg.sayCorrect ? cfg.sayCorrect() : C.say("correct"));   // (S02: "शाबाश! 53 घटा 14 बराबर 39।" - the equation lit in sync)
        if(cfg.after) await cfg.after();
        await C.wait(500);
        completeSlide(wrong === 0);
        res();
      }
      els.forEach(o => o.addEventListener("click", ()=>{
        if(busy || over || !C.alive() || o.classList.contains("locked")) return;
        stopNudge(); clearTimeout(idleT);
        idlePulse(false);   // (round 22, row 2) the pulse is the inactivity cue: a tap ends it (no pulse under the help lines or on the cards a 3rd try fades); the next reminder starts it again
        if(o === right) onRight(o).catch(()=>{}); else onWrong(o).catch(()=>{});
      }));
      C.mcq = M;
      cfg.onReady && cfg.onReady(M);
    });
  }
  /* the right card's number flies into the equation's "?" box */
  async function flyToQ(C, from, E){
    const a = K.centre(from, C.sc), b = K.centre(E.q, C.sc);
    const f = add(C.sc, "div", "pv-num pv-fly", "height:64px;font-size:44px;min-width:96px;border-radius:18px");
    f.textContent = from.textContent; setXY(f, a.x, a.y - 32);
    from.style.visibility = "hidden";   // the card itself goes up: no second box left behind (review 2026-10-14)
    await glide(f, { x: b.x, y: b.y - 32 }, 620, true);
    f.remove(); E.fill(+from.textContent);
  }

  /* the number pad (deck pages 9-10: "an answer counter below with a hand nudge. On tap, open the number pad"):
     the answer box - ONE box with a blinking typing cursor "|" (review 2026-10-14), centred on x - and beside it a 1-9 / 0
     pad with a back key and a tick: the answer is checked when the tick is tapped (review 2026-10-14).
     cfg: { answer, x (the answer box's centre), y, ladder: async n =>, onRight: async => } */
  function numpad(C, cfg){
    return new Promise(res =>{
      const slide = C.slide, sc = C.sc, digits = String(cfg.answer).split(""), N = digits.length;
      const slotW = Math.max(120, N * 30 + 60), ansW = slotW + 26;
      const x0 = cfg.x - ansW / 2;                                   // the answer box stands at the centre
      /* cfg.target (the sibling's layout, user 2026-10-22): no answer box - the child types into the equation's "?" */
      const T = cfg.target;
      const ans = T || add(sc, "div", "pv-ans"); if(!T) setXY(ans, x0, cfg.y + 40);
      const slot = T || add(ans, "div", "pv-slot pv-slot-one", "width:" + px(slotW));
      if(T) T.classList.add("pv-typein");
      /* the pad: the sibling's 3 x 4 phone pad (MTG2A01_L03_S01, user 2026-10-22) - 1-9, then back 0 tick. It is tall
         (4 rows), so it stands beside the table column (cfg.padAt), else beside the box, level with its middle */
      const pad = add(sc, "div", "pv-pad pv-pad-3 pv-hide");
      const keys = {};
      /* review 2026-10-14: a backspace ARROW (the ⌫ glyph read as a cross) and a green tick that sends the answer */
      const ICON = { "⌫": '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12H5.5M11 5.5 4.5 12l6.5 6.5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
                     "✓": '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>' };
      ICON["⌫"] = '<svg viewBox="0 0 40 26" aria-hidden="true"><path d="M13 2h23a2.5 2.5 0 0 1 2.5 2.5v17A2.5 2.5 0 0 1 36 24H13L2 13z" fill="#fff" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round"/>' +
        '<path d="M19 8.5l9 9M28 8.5l-9 9" stroke="#E5282E" stroke-width="3.4" stroke-linecap="round"/></svg>';
      ["1","2","3","4","5","6","7","8","9","⌫","0","✓"].forEach(k =>{
        const b = add(pad, "button", "pv-key" + (k === "⌫" ? " pv-back" : k === "✓" ? " pv-ok off" : "")); b.type = "button";
        if(ICON[k]){ b.innerHTML = ICON[k]; b.setAttribute("aria-label", k === "⌫" ? "मिटाएँ" : "जाँचें"); } else b.textContent = k;
        b._k = k; keys[k] = b; });
      const ok = keys["✓"];
      /* [split] cfg.split (lead review 2026-11-27: "extract the same logic of keypad and keypad design from … File6"): File6's
         numpad (MTG2A01_L03_S01's) on the written sum's own boxes (T._boxes(), the tens box then the ones box) - the ones box
         first: it pulses, the digits-only pad opens beside it BY ITSELF (user 2026-11-27: "keypad should automatically open,
         user should not be tapping on it"), a digit fills it and the pad goes; then the tens box the same; all in: checked
         (no ⌫, no tick). 3rd layer: the pad opens with only that box's digit lit (no hand, as File6) */
      const SPLIT = !!(cfg.split && T && T._boxes);
      if(SPLIT){ pad.classList.add("pv-pad-digits"); T.classList.add("pv-split"); }
      /* the keypad never goes under the instruction band or off the screen (user 2026-11-05: "it gets hidden behind the
         instruction panel") - every placement is kept inside: below the band, above the bottom edge */
      const safe = (x, y)=>{ const sr = sc.getBoundingClientRect(), k = sr.width / (sc.offsetWidth || 1) || 1, band = document.querySelector(".prompt-band");
        const br = band && band.getClientRects().length && getComputedStyle(band).visibility !== "hidden" ? band.getBoundingClientRect() : null;
        const top = br ? (br.bottom - sr.top) / k + 12 : 12, bot = sc.offsetHeight - pad.offsetHeight - 12, right = sc.offsetWidth - pad.offsetWidth - 12;
        return { x: Math.max(12, Math.min(right, x)), y: Math.max(top, Math.min(bot, y)) }; };
      const place = (x, y, ms)=>{ const p = safe(x, y); return ms ? glide(pad, p, ms, false) : (setXY(pad, p.x, p.y), Promise.resolve()); };
      if(cfg.padAt) place(cfg.padAt.cx != null ? cfg.padAt.cx - pad.offsetWidth / 2 : cfg.padAt.x, cfg.padAt.y);
      else place(x0 + ansW + 40, cfg.y + 40 + ans.offsetHeight / 2 - pad.offsetHeight / 2);
      let typed = [], wrong = 0, busy = false, open = false, over = false, idleT = 0, guide = null, ready = false;
      let vals = [], cur = 0, stepping = false, opened = false;                // [split] the boxes' digits; the box to fill (the ones first)
      const boxes = ()=> SPLIT ? T._boxes() : [], nb = ()=> boxes().length;
      /* [split] cfg.ltr (MT03A01_L01_S05 G1, deck slide 7: सैकड़ा -> दहाई -> इकाई): the boxes fill from the left */
      const nextBox = ()=>{ if(cfg.ltr){ for(let j = 0; j < nb(); j++) if(vals[j] == null) return j; return -1; }
        for(let j = nb() - 1; j >= 0; j--) if(vals[j] == null) return j; return -1; };
      /* the written sum's two boxes fill from the ones (user 2026-10-29: "addition always starts from ones"): the first key
         goes into the ones box, the next into the tens; the keys to press (3rd help) come in that order too */
      const rtl = !!(T && T._boxes), order = rtl ? digits.slice().reverse() : digits;
      const boxOf = j =>{ const bx = T._boxes(); return bx[bx.length - 1 - j]; };
      (C.waits = C.waits || []).push({ live: ()=> ready && !over, busy: ()=> busy });
      const P = { ans, pad, place,
        rowY: (k = "0")=> pad.clientTop + keys[k].offsetTop + keys[k].offsetHeight / 2,   // (key k's row middle, from the pad's top - to centre that row on a box row)
        hide(on){ if(!T) ans.classList.toggle("pv-hide", on !== false); pad.classList.toggle("pv-hide", on !== false || !open); },
        guideKeys(){ guide = 0; Object.values(keys).forEach(b => b.classList.add("locked")); if(SPLIT) lightSplit(); else lightKey(); } };
      /* [split] the third layer: only the digit for the box to fill is live and lit */
      const lightSplit = ()=>{ Object.values(keys).forEach(b =>{ b.classList.remove("hint-on"); b.classList.add("locked"); });
        if(guide == null || over || cur < 0) return; const b = keys[digits[N - nb() + cur]]; if(b){ b.classList.remove("locked"); b.classList.add("hint-on"); } };
      /* the third layer: the right digit keys light one after the other, then the tick */
      /* every key locked but the one to tap now (user 2026-10-22: 45 - first only 4, then only 5, then the tick) */
      const lightKey = ()=>{ Object.values(keys).forEach(b =>{ b.classList.remove("hint-on"); if(guide != null) b.classList.add("locked"); });
        if(guide == null || guide > N) return; const b = guide < N ? keys[order[guide]] : ok; b.classList.remove("locked"); b.classList.add("hint-on"); };
        /* (user 2026-10-26: no yellow ring round the key to press - the others are off, it pulses) */   // the key lights (the decks' WA3 "highlight the correct digit buttons in sequence") - no hand
      /* the tick: dim until a digit is in, pulsing once the box holds the whole answer */
      const okState = ()=>{ ok.classList.toggle("off", !typed.length); ok.classList.toggle("pulse", typed.length >= N && !over && !busy); };
      const render = ()=>{ const full = typed.length >= N || over;
        if(SPLIT){ boxes().forEach((b, j)=>{ const act = ready && !over && !busy && !stepping && j === cur && vals[j] == null;
            b.innerHTML = vals[j] != null ? '<span class="pv-ch">' + vals[j] + '</span>' : act && open ? '<span class="pv-caret">|</span>' : "?";
            b.classList.toggle("pv-qd", vals[j] == null); b.classList.toggle("pv-cur", act); b.classList.toggle("pv-pl-done", vals[j] != null); });
          return; }
        if(cfg.onInput)cfg.onInput(typed.length,N,open);
        if(T && !open && !typed.length){ if(ok) okState(); return; }          // (the "?" stays until the pad opens)
        if(rtl){ T._boxes().forEach((b, i, bx)=>{ const j = bx.length - 1 - i, cur = open && !full && j === typed.length;   // the written sum's two boxes: a digit each, the ones first
            b.innerHTML = typed[j] != null ? '<span class="pv-ch">' + typed[j] + '</span>' : cur ? '<span class="pv-caret">|</span>' : "?";
            b.classList.toggle("pv-qd", typed[j] == null); b.classList.toggle("pv-cur", cur); });
          if(ok) okState(); return; }
        slot.innerHTML = typed.map(d => '<span class="pv-ch">' + d + '</span>').join("") + (full ? "" : '<span class="pv-caret">|</span>');
        slot.classList.toggle("on", open && !full); if(ok) okState(); };
      render();                                                    // the cursor shows from the start
      const arm = ()=>{ clearTimeout(idleT); idleT = pvIdleT(()=>{ if(!C.alive() || busy || over) return;
        const vis = pvIdleVisual();                                                // (checklist: the 1st reminder is the line only)
        if(SPLIT){ if(stepping){ arm(); return; } if(!open && ready && cur >= 0) openPad();   // (user build 4, G1: "the keypad does not opens but the inactivity VO keep playing" - a shut keypad opens)
          if(vis || cfg.idlePad){ if(guide != null) lightSplit(); else if(cfg.idlePad && open) K.repulse(pad); else if(boxes()[cur]) K.repulse(boxes()[cur]); } }   // (the keypad is open by itself: no hand on the box; cfg.idlePad - MT03A01_L01_S05 G1, lead 2026-12-14: the keypad pulses; SME 2026-12-15: "It should pulsate from the first inactivity trigger itself" - from the 1st reminder, not the 2nd)
        else if(!vis){}
        else if(!open){ if(C.slide.type === "MENTAL_ADD") K.repulse(cfg.nudge || ans); else placeNudge(cfg.nudge || ans); }   // (user 2026-11-20, lead review as File6: no hand on the practice pages, the box pulses)
        else if(guide != null) lightKey(); else if(typed.length >= N) K.repulse(ok);   // the answer counter's hand (the decks); cfg.nudge: G4's one box (user 2026-11-02)
        busy = true; const r = P.reask || cfg.reask || "prompt";                // (P.reask: the last help's line - SME 2026-12-01)
        Promise.resolve(typeof r === "function" ? r() : C.say(r)).then(()=>{ busy = false; arm(); }, ()=>{}); }, IDLE_MS); };
      const openPad = ()=>{ if(open || over) return; open = true; stopNudge(); pad.classList.remove("pv-hide"); pop(pad); ans.classList.add("open"); render(); arm();
        if(SPLIT && guide != null) lightSplit();
        if(cfg.onOpen && !(SPLIT && opened)) cfg.onOpen(P); opened = true; };   // (cfg.onOpen: the page moves things as the keypad comes - P2/P3, the game; split: the 1st time only)
      /* [split] the box to fill: it pulses and the pad comes in beside it by itself */
      const cuePlace = ()=>{ cur = nextBox(); render(); if(cur < 0 || !C.alive() || over || open) return;
        /* (cfg.padUnder - MT03A01_L01_S05 G1: the keypad comes in under the box to fill) */
        if(cfg.padUnder){ const c = K.centre(boxes()[cur], sc), bh = boxes()[cur].offsetHeight || 60; place(c.x - pad.offsetWidth / 2, c.y + bh / 2 + 14); }
        /* (user 2026-12-01: "hand nudge should show in each page where the keypad need to show, even though user does not have to
           tap on it") the hand on the box first, then the keypad opens by itself and the hand goes with it (openPad); a hand
           already on it (G4's "अब इस डिब्बे में…") - at once */
        const nh = $("nudgeHand"), had = !!(nh && nh.classList.contains("show")), bx = boxes()[cur];
        if(!had && bx) placeNudge(bx);
        /* (user build 4) the keypad MUST come: while something holds it (a line, a step) it tries again, never gives up */
        const tryOpen = ()=>{ if(!C.alive() || over || open) return; if(ready && !busy && !stepping) openPad(); else setTimeout(tryOpen, 300); };
        setTimeout(tryOpen, had ? 260 : 1000); };
      ans.onclick = ()=>{ if(!C.alive() || busy) return; if(SPLIT){ if(ready && !open && !stepping) openPad(); return; } if(!open) PVSFX.tap(); openPad(); };
      P.open = SPLIT ? ()=>{} : openPad;                                 // (split: it opens when its box's turn comes - P.ready)
      /* (build 4, cfg.teach) the first box's keypad open at once, for a page that shows how it works before the child's turn */
      P.openFirst = ()=>{ if(!SPLIT || over) return; ready = true; cur = nextBox(); openPad(); };
      async function check(){
        busy = true; clearTimeout(idleT); stopNudge(); okState();
        const v = SPLIT ? vals.join("") : (rtl ? typed.slice().reverse() : typed).join("");
        if(v === String(cfg.answer)){
          over = true; if(!cfg.keep) state.locked = true; Object.values(keys).forEach(b => b.classList.add("locked")); okState();
          if(SPLIT){ render(); const bx = boxes(); for(let j = bx.length - 1; j >= 0; j--){ bx[j].classList.add("pv-okc"); await K.wait(260); } }   // (File6: the ones box, then the tens box go green)
          ans.classList.add("ok"); settleGreen(ans);
          try{ XAPI.send("question_answered", { slide_id: slide.id, type: slide.type, phase: slide.phase }, { is_correct: true, attempt: wrong + 1, score: wrong === 0 ? 1 : 0, response: v }); }catch(e){}
          if(!cfg.keep) recordResult(slide, wrong === 0);
          GameBus.emit("numpad_correct", { slide_id: slide.id, phase: slide.phase, value: wrong === 0, first_try: wrong === 0, attempts: wrong + 1, latency_ms: Date.now() - state.slideStart });
          sfxCorrect(); if(!cfg.quiet){ try{ confettiCannon(); }catch(e){} } setSwMood("happy");   // (cfg.quiet: one column of an answer - G4)
          pad.classList.add("pv-gone");   // the keypad goes as the answer goes up (review 2026-10-14)
          C.late = wrong > 0;                                            // (no "शाबाश" after a wrong answer - ctx right())
          if(cfg.onRight) await cfg.onRight(ans);
          await (cfg.sayCorrect ? cfg.sayCorrect() : C.say("correct")); if(cfg.after) await cfg.after(); await C.wait(500);
          if(cfg.keep){ res(wrong); return; }                            // (cfg.keep: one step of a page - the game's keypad activities - the page goes on)
          completeSlide(wrong === 0); res(); return;
        }
        wrong++;
        try{ XAPI.send("question_answered", { slide_id: slide.id, type: slide.type, phase: slide.phase }, { is_correct: false, attempt: wrong, score: 0, response: v }); }catch(e){}
        GameBus.emit("answer_wrong", { slide_id: slide.id, phase: slide.phase, attempts: wrong });
        sfxWrongSoft(); setSwMood("tryagain"); if(!cfg.noShake){ ans.classList.add("wrong"); shake(ans, 9); }   // (cfg.noShake: the page wiggles the wrong box itself)
        /* (cfg.keepRight - MT03A01_L01_S05 G1: the right digits stay, only the wrong boxes empty) */
        const kept = SPLIT && cfg.keepRight ? vals.map((x, j)=> x === digits[N - nb() + j] ? x : undefined) : [];
        await C.wait(800); ans.classList.remove("wrong"); typed = []; vals = kept; cur = nextBox(); render(); P.last = v;   // (P.last: what was typed - the game's column hints)
        /* (QA BUG_06: Swiftee stays sad through the whole wrong-answer sequence - the hint too; back to normal after it) */
        await cfg.ladder(wrong, P);
        if(C.alive() && !over){ busy = false; setSwMood("point"); render(); arm(); if(SPLIT) cuePlace(); }
      }
      /* [colCheck] a wrong digit in box j: the wrong sound, the box shakes, it empties; cfg.ladder(that column's wrong count, P, j) -
         its help (three levels a column); then the same box again */
      const colW = [];
      async function colWrong(j){
        busy = true; clearTimeout(idleT); stopNudge(); colW[j] = (colW[j] || 0) + 1; wrong++;
        const v = vals.map((x, i)=> i === j ? x : (x == null ? "?" : x)).join("");
        try{ XAPI.send("question_answered", { slide_id: slide.id, type: slide.type, phase: slide.phase }, { is_correct: false, attempt: wrong, score: 0, response: v }); }catch(e){}
        GameBus.emit("answer_wrong", { slide_id: slide.id, phase: slide.phase, attempts: wrong, column: j });
        sfxWrongSoft(); setSwMood("tryagain"); const bx = boxes()[j]; if(bx) shake(bx, 9);
        await C.wait(700); vals[j] = undefined; cur = j; render(); P.last = v; P.col = j;
        await cfg.ladder(colW[j], P, j);
        if(C.alive() && !over){ busy = false; setSwMood("point"); render(); arm(); cuePlace(); }
      }
      Object.values(keys).forEach(b => b.addEventListener("click", ()=>{
        if(!C.alive() || busy || over || !open || b.classList.contains("locked")) return;
        stopNudge(); pad.classList.remove("pulse"); arm(); PVSFX.tap();
        if(SPLIT){ if(b._k === "⌫" || b._k === "✓" || stepping || cur < 0) return;
          vals[cur] = b._k; K.knock(); stepping = true; render(); pop(boxes()[cur]);
          /* (QA sheet, Sheet1 BUG_07) the last box is in - the answer is complete: busy from this tap (no speaker replay, no
             reminder) until its check has run - its feedback frees it again (a wrong digit's help), a right answer ends the page */
          if(nextBox() < 0){ busy = true; pvSpeakerOff(); }
          Object.values(keys).forEach(x => x.classList.remove("hint-on"));
          if(guide != null){ guide++; if(P.onGuide) P.onGuide(guide); }
          setTimeout(()=>{ if(!C.alive() || over) return; open = false; pad.classList.add("pv-hide"); ans.classList.remove("open");
            setTimeout(()=>{ stepping = false; if(!C.alive() || over) return;
              /* [colCheck] (MT03A01_L01_S05 G1, SME 2026-12-09 point 5) the box is checked at once: wrong - its own feedback now, the
                 next box waits; right - it goes green and the next box comes (a 3rd-help key light ends with its column) */
              if(cfg.colCheck){ const j = cur; if(vals[j] !== digits[N - nb() + j]){ colWrong(j).catch(()=>{}); return; }
                boxes()[j].classList.add("pv-okc"); P.reask = null;   // (its help line was for that column)
                if(guide != null){ guide = null; Object.values(keys).forEach(x => x.classList.remove("locked", "hint-on")); } }
              if(nextBox() >= 0) cuePlace(); else check().catch(()=>{}); }, 380); }, 300);
          return; }
        if(b._k === "⌫"){ typed.pop(); render(); return; }
        if(b._k === "✓"){ if(!typed.length) return; K.knock(); check().catch(()=>{}); return; }   // the answer goes in on the tick only
        if(typed.length >= N) return;
        typed.push(b._k); K.knock(); render(); pop(rtl ? boxOf(typed.length - 1) : slot.querySelectorAll(".pv-ch")[typed.length - 1]);
        if(guide != null){ guide++; lightKey(); if(P.onGuide) P.onGuide(guide); }
      }));
      P.ready = ()=>{ ready = true; arm(); if(SPLIT) cuePlace(); };   // the box pulses its cursor; the hand only after 7s idle (user 2026-10-15: "comes too early")
      cfg.onReady && cfg.onReady(P);
    });
  }
  /* the answer box's digits fly into the "?" */
  async function flyAnsToQ(C, ans, E, n){
    const a = K.centre(ans, C.sc), b = K.centre(E.q, C.sc);
    const f = add(C.sc, "div", "pv-num pv-fly", "height:64px;font-size:44px;min-width:96px;border-radius:18px");
    f.textContent = String(n); setXY(f, a.x, a.y - 32);
    ans.style.visibility = "hidden";    // the answer box goes up itself (review 2026-10-14)
    await glide(f, { x: b.x, y: b.y - 32 }, 620, true); f.remove(); E.fill(n);
  }
  return { mcq, flyToQ, numpad, flyAnsToQ };
})());

/* ---- [pv sub] the take-away kit (MTG2A01_L04_S01, review 2): build a number with the -/+ buttons, take blocks
   away (each taken block flies to the number being taken away and leaves a grey copy behind), the blocks that are
   left copied into the answer table, and the column-by-column help ladder. CSS [pv sub]. ---- */
/* a soft pop as a box / the equation comes in */
const sfxPop      = ()=> _tone([620, 930], "sine", 0.12, 0.10);

Object.assign(PVK, (function(){
  const K = PVK, { px, add, setXY, glide, wait, pop, shake } = K;
  const W_ = { t: "दहाई", o: "इकाई" };

  /* the table heads can carry a count: "दहाई" -> "3 दहाई" (deck page 11: "the table and the text header will reflect
     the correct remaining numbers"; page 3: "1 दहाई" / "2 इकाई" on the answer table) */
  /* the table heads show their word only (SME review 3: "remove the numerals written in the cell") - n is ignored */
  function headCount(T, kind, n){ const h = kind === "t" ? T.th : T.oh, w = h.querySelector(".pv-hw") || h; if(w.textContent !== W_[kind]) w.textContent = W_[kind]; }
  const left = (T, kind)=> T.list(kind).filter(b => !b._removed);
  function liveHeads(T){ T.counts = ()=>{}; headCount(T, "t"); headCount(T, "o"); }
  function dropBlock(T, kind){ const b = T.list(kind).pop(); if(!b) return; PVSFX.unpop(); b.classList.add("pv-gone"); setTimeout(()=> b.remove(), 450); if(T.relayout) T.relayout(260); }
  /* a beat, no glow (SME review 3: "remove the shining/glow effect - pop up and pulsate in sync with the VO") */
  function beat(list, step){ (list || []).forEach((e, i)=>{ if(!e || !e.isConnected || K.reduce()) return;
    /* (user build 4: zoom in / out "feels jittery") one soft swell, no wobble */
    e.animate([{ scale: "1" }, { scale: "1.12", offset: .45 }, { scale: "1" }],
              { duration: 640, delay: i * (step == null ? 70 : step), easing: "ease-in-out" }); }); }
  /* a column of a table beats: its head and the blocks still standing in it */
  /* (user 2026-11-20, lead review as File6: "only the दहाई / इकाई labels should pulsate, not the entire table cell") the head's WORD glows and pops; the strip
     stays as it is. beatHead: the word alone - a line that names the column ("… 2 दहाई और 3 इकाई …") */
  const headWord = h => (h && h.querySelector(".pv-hw")) || h;
  function beatHead(T, kind){ const w = headWord(kind === "t" ? T.th : T.oh); if(!w) return; w.classList.remove("pv-hw-hl"); void w.offsetWidth; w.classList.add("pv-hw-hl"); beat([w], 0); }
  function beatCol(T, kind){ beatHead(T, kind); beat(left(T, kind), kind === "t" ? 90 : 60); }
  /* the whole table pops (it and every block on it, together) */
  /* the whole table lights (its frame glows a moment) and pops - "इसमें" (SME review 4) */
  function hlTable(T){ T.el.classList.remove("pv-table-hl"); void T.el.offsetWidth; T.el.classList.add("pv-table-hl");
    setTimeout(()=> T.el.classList.remove("pv-table-hl"), 1600); popTable(T); }
  function popTable(T){ if(K.reduce()) return; const all = [T.el, ...T.rods, ...T.cubes].filter(e => !e.classList.contains("pv-gone"));
    all.forEach(e => e.animate([{ scale: "1" }, { scale: "1.04", offset: .45 }, { scale: "1" }], { duration: 620, easing: "ease-in-out" })); }

  /* the + buttons under a table being built: MTG2A01_L03_S01's source box, exactly (her 4c368fb, user 2026-10-26) - ONE white
     box, two halves [rod +] (दहाई) | [cube +] (इकाई), each half its own button (pulse / off / demo), the same width, a thin
     line between them; its block on the left upright in the table's own ratio (the rod drawn smaller, the cube a little
     bigger), the + on the right. y: the box's top, under the table. g.plus = the half itself (the whole half is the button) */
  function sources(sc, T, y){
    const G = Math.round(T.G * .45), rodL = G * K.ROD.ar, GC = Math.round(T.G * .72), H = Math.round(rodL + 24);   // G: the rod's width, GC: the cube's
    const bar = add(sc, "div", "pv-src-bar pv-hide", "height:" + px(H));
    const mk = kind =>{ const b = add(bar, "button", "pv-src"); b.type = "button";
      b.innerHTML = '<span class="pv-src-blk"><img alt="" src="' + (kind === "t" ? K.ROD.src : K.CUBE.src) + '" style="width:' + px(kind === "t" ? G : GC) + ';height:' +
        px(kind === "t" ? rodL : GC * K.CUBE.ar) + '"></span><span class="pv-plus">+</span>';
      b.setAttribute("aria-label", W_[kind]); b._kind = kind; b.plus = b; b.dot = b.querySelector(".pv-plus"); return b; };
    const S = { t: mk("t") }; add(bar, "i", "pv-src-div"); S.o = mk("o");
    const w = Math.max(S.t.offsetWidth, S.o.offsetWidth); [S.t, S.o].forEach(b => b.style.width = px(w));
    setXY(bar, T.x + T.W / 2 - bar.offsetWidth / 2, y);
    S.bar = bar;
    S.show = on =>{ bar.classList.toggle("pv-hide", on === false); if(on !== false) pop(bar); };
    S.fade = ()=>{ bar.classList.add("pv-gone"); setTimeout(()=> bar.remove(), 500); };
    return S;
  }
  /* Swiftee's hand taps a + button n times - her demo: that half lit for its turn, the other grey */
  async function demoAdd(C, H, g, T, n, kind){
    g.classList.remove("off");
    for(let j = 0; j < n; j++){ await H.tap(K.centre(g.dot || g.plus, C.sc)); C.guard(); PVSFX.plus(); T.addBlock(kind, true); await C.wait(260); }
    g.classList.add("off");
  }
  /* SME review 5 (2026-10-26): the 7s inactivity reminder - after 7s with no action the step's own line ("अब दहाई बनाइए।",
     "अब इकाई हटाइए।" ...), said again every 7s while the child stays idle; any action restarts the 7s; never over another
     voice (it waits for a quiet moment). pick() -> the clip id for now, or null (nothing to remind of right now) */
  function idleVo(C, pick){
    let t = 0, on = true;
    const arm = ()=>{ clearTimeout(t); if(!on) return;
      t = pvIdleT(()=>{ if(!on || !C.alive()) return; const id = pick();
        if(!id || isPlaying){ arm(); return; }
        play("assets/voiceover/" + id + "." + AUDIO_EXT, ()=>{ if(on && C.alive()) arm(); }); }, IDLE_MS); };
    return { arm, stop(){ on = false; clearTimeout(t); } };
  }
  /* the child builds n with the + buttons: the column still to do pulses (tens first); each + stops (greys) when its
     column holds its number (SME review 3: "when the child adds the required number of blocks the buttons become
     inactive"); when both do, it is built. Idle 7s: the button to press pulses again. */
  function childBuild(C, T, n, S){
    const want = { t: Math.floor(n / 10), o: n % 10 };
    return new Promise(res =>{
      let idleT = 0, fin = false, handT = 0;
      (C.waits = C.waits || []).push({ live: ()=> !fin, busy: ()=> false });
      const cnt = k => T.list(k).length;
      const next = ()=> cnt("t") < want.t ? "t" : (cnt("o") < want.o ? "o" : null);
      const vo = idleVo(C, ()=>{ const k = fin ? null : next(); return k ? "vo_idle_build_" + k : null; });
      const sync = ()=>{ const nx = next();
        /* (SME 2026-12-01: "Plus button for 10 and ones ka deactive") the ones + stays inactive until the tens are made */
        ["t", "o"].forEach(k =>{ const g = S[k], full = cnt(k) >= want[k], wait = k === "o" && cnt("t") < want.t;
          g.plus.classList.toggle("off", full || wait); g.classList.toggle("pv-done", full);
          g.classList.toggle("pulse", k === nx); }); };
      /* (user 2026-11-20, lead review as File6: "a hand on the + buttons") the hand on the + to press as the step starts, on the other + once its column is
         full, and again on inactivity (it was on inactivity only) */
      const handOn = ()=>{ if(!C.alive() || fin) return; const k = next(); if(k) placeNudge(S[k].dot || S[k].plus); };
      const arm = ()=>{ clearTimeout(idleT); idleT = pvIdleT(()=>{ if(!C.alive() || fin) return; const k = next(); if(k){ K.repulse(S[k]); handOn(); } arm(); }, IDLE_MS); };
      const check = ()=>{ if(next() || fin) return; fin = true; clearTimeout(idleT); clearTimeout(handT); stopNudge(); vo.stop();
        ["t", "o"].forEach(k =>{ S[k].plus.onclick = null; S[k].classList.remove("pulse"); });
        setTimeout(res, 450); };
      ["t", "o"].forEach(k =>{ const g = S[k];
        g.plus.onclick = ()=>{ if(!C.alive() || fin || cnt(k) >= want[k] || (k === "o" && cnt("t") < want.t)) return; stopNudge(); PVSFX.plus(); T.addBlock(k, true);
          GameBus.emit("pv_block_added", { slide_id: C.slide.id, kind: k, count: cnt(k) }); sync(); check(); arm(); vo.arm();
          /* the hand goes while the child taps and is back on the + to press after 1.5s without a tap (SME 2026-12-01: "click kare
             tab na rhe, lekin 1-2 second ki inactivity pe ajaye"); its column full: on the other + at once */
          clearTimeout(handT); handT = setTimeout(handOn, cnt(k) >= want[k] && next() ? 350 : 1500); };
      });
      sync(); arm(); vo.arm(); check(); setTimeout(handOn, 350);
    });
  }

  /* TAKE AWAY one block (SME review 3 + user 2026-10-19): it pops out where it stands with a sparkle - a bright copy
     swells and fades, stars fly out - and its grey copy stays in its place. Nothing flies to the numbers. */
  function sparkles(C, x, y, n){
    for(let i = 0; i < n; i++){ const a = i / n * Math.PI * 2 + Math.random() * .5, r = 26 + Math.random() * 22;
      const e = add(C.sc, "i", "pv-spark" + (i % 3 ? "" : " pv-spark-w")); setXY(e, x, y);
      e.animate([{ translate: "0 0", scale: ".2", rotate: "0deg", opacity: 1 },
                 { translate: (Math.cos(a) * r).toFixed(1) + "px " + (Math.sin(a) * r).toFixed(1) + "px", scale: "1", rotate: "90deg", opacity: 1, offset: .55 },
                 { translate: (Math.cos(a) * r * 1.3).toFixed(1) + "px " + (Math.sin(a) * r * 1.3 + 8).toFixed(1) + "px", scale: ".3", rotate: "180deg", opacity: 0 }],
                { duration: 620 + Math.random() * 180, easing: "cubic-bezier(.2,.8,.4,1)" }).onfinish = ()=> e.remove(); }
  }
  function takeAway(C, b){
    b._removed = true; b.classList.remove("pv-tap", "pulse", "hl", "pv-allowed"); PVSFX.magic();
    if(K.reduce()){ b.classList.add("pv-taken"); return Promise.resolve(); }
    const f = add(C.sc, "img", "pv-blk pv-" + (b._kind === "t" ? "rod" : "cube") + " pv-flyaway"); f.src = b.src; f.alt = "";
    f.style.width = px(b._w); f.style.height = px(b._h); setXY(f, b._x, b._y);
    f.animate([{ scale: "1", opacity: 1, filter: "brightness(1)" }, { scale: "1.32", opacity: .95, filter: "brightness(1.7)", offset: .35 },
               { scale: "1.6", opacity: 0, filter: "brightness(2)" }], { duration: 480, easing: "ease-out" }).onfinish = ()=> f.remove();
    b.classList.add("pv-taken");
    b.animate([{ scale: ".6", opacity: 0 }, { scale: "1", opacity: .3, offset: .7 }, { scale: "1" }], { duration: 520, easing: "ease-out" });
    sparkles(C, b._x + b._w / 2, b._y + b._h / 2, b._kind === "t" ? 9 : 6);
    return K.wait(480);
  }
  /* PUT BACK (the help ladder's reset: "all the blocks should return"): the grey copy comes back to colour with a pop */
  function putBack(C, b){
    b._removed = false; b.classList.remove("pv-taken"); PVSFX.appear(); pop(b);
    return Promise.resolve();
  }
  /* Swiftee's hand takes n blocks of one kind away, the last ones first (onEach(j) after each: the count VO) */
  async function demoRemove(C, H, T, kind, n, to, onEach){
    const list = left(T, kind);
    for(let j = 0; j < n; j++){
      const b = list[list.length - 1 - j]; await H.tap(K.centre(b, C.sc)); C.guard();
      takeAway(C, b); if(onEach) await onEach(j); else await C.wait(360);
    }
  }
  /* the CHILD takes need.t tens and need.o ones away from T (deck pages 3, 7-11). Ones first: a ten tapped
     while ones are still to go, or one block more than needed, is a wrong move - the move shows, then every block flies
     back and the line for that column plays (1st time); the 2nd time the guide line, and from then on only the blocks
     to take are tappable (the others dimmed) - "इनमें से इतने हटाइए।". Done when exactly need is taken and stays so for
     a moment (cfg.settle ms; 0 = at once). cfg: { to (centre the taken blocks fly to), onOnes (async, when the ones are
     done - the step VO), only ("t": the ones are not the child's to take), idle (ms) }.
     Resolves with the number of wrong moves. */
  function removeChild(C, T, need, cfg){
    cfg = cfg || {};
    return new Promise(res =>{
      (C.waits = C.waits || []).push({ live: ()=> !fin, busy: ()=> busy });
      let wrongs = 0, guided = { o: false, t: false }, wrongsBy = { o: 0, t: 0 }, busy = false, fin = false, idleT = 0, settleT = 0, onesSaid = false;
      const gone = k => T.list(k).filter(b => b._removed).length;
      const all = ()=> [...T.rods, ...T.cubes];
      const ok = ()=> gone("t") === need.t && gone("o") === need.o;
      const vo = idleVo(C, ()=> (fin || busy) ? null : "vo_idle_rm_" + (cfg.only || (gone("o") < need.o ? "o" : "t")));
      const tappable = b =>{
        if(fin || busy || b._removed) return false;
        if(cfg.only && b._kind !== cfg.only) return false;
        if(b._kind === "o" && gone("o") >= need.o) return false;                       // the ones taken: the others stay put (SME review 5)
        if(cfg.onesFirst && b._kind === "t" && gone("o") < need.o) return false;      // the ones first, always
        if(guided[b._kind]) return !!b._allowed && (b._kind === "o" || gone("o") >= need.o);
        return true;
      };
      /* the guide (2nd mistake) shows ONE column at a time - the ones until they are done, then the tens (user 2026-10-22):
         only that column's blocks to take are marked, the rest of it dimmed; the other column is left as it is */
      const active = ()=> gone("o") < need.o ? "o" : "t";
      const sync = ()=>{ const k = active(); all().forEach(b =>{ const can = tappable(b); b.classList.toggle("pv-tap", can);
          b.classList.toggle("pv-dim", guided[k] && b._kind === k && !b._allowed && !b._removed);
          b.classList.toggle("pv-allowed", guided[k] && b._kind === k && !!b._allowed && !b._removed); });
        if(T.counts) T.counts(); };
      const nextBlock = ()=>{ const k = gone("o") < need.o ? "o" : (gone("t") < need.t ? "t" : null); if(!k) return null;
        const l = left(T, k).filter(tappable); return l[l.length - 1] || null; };
      const pulseNext = ()=>{ const b = nextBlock(); if(!b) return;
        (guided[b._kind] ? left(T, b._kind).filter(x => x._allowed) : left(T, b._kind)).forEach(x => x.classList.add("pulse")); return b; };
      const unpulse = ()=> all().forEach(b => b.classList.remove("pulse"));
      const arm = ()=>{ clearTimeout(idleT); idleT = pvIdleT(()=>{ if(!C.alive() || fin || busy) return;
        const b = nextBlock(); if(b){ (guided[b._kind] ? left(T, b._kind).filter(x => x._allowed) : left(T, b._kind)).forEach(x => K.repulse(x)); if(cfg.hand) placeNudge(b); }
        arm(); }, cfg.idle || IDLE_MS); };
      const done = ()=>{ fin = true; clearTimeout(idleT); clearTimeout(settleT); stopNudge(); unpulse(); sync(); vo.stop();
        all().forEach(b =>{ b.onclick = null; b.classList.remove("pv-dim", "pv-allowed"); });
        GameBus.emit("pv_remove_done", { slide_id: C.slide.id, wrongs }); res(wrongs); };
      const settle = ()=>{ clearTimeout(settleT); if(!ok()) return;
        if(!cfg.settle) return done();
        settleT = setTimeout(()=>{ if(C.alive() && !fin && !busy && ok()) done(); }, cfg.settle); };
      /* user 2026-10-26 (G1): on a page with one take-away line (cfg.sayStep) the step is said at once - "अब इकाई हटाइए।" right
         after that line, "अब दहाई हटाइए।" (the tens pulsing) the moment the ones are done; the 7s reminder repeats it */
      const sayId = id => new Promise(r => play("assets/voiceover/" + id + "." + AUDIO_EXT, r));
      const onesStep = async ()=>{ if(onesSaid || gone("o") < need.o || !(cfg.onOnes || (cfg.sayStep && need.t > 0))) return; onesSaid = true;
        busy = true; sync(); try{ await C.wait(350); if(cfg.onOnes) await cfg.onOnes(); else { pulseNextT(); await sayId("vo_idle_rm_t"); } } finally { busy = false; }
        if(!C.alive()) return; sync(); unpulse(); pulseNext(); arm(); vo.arm(); };
      const pulseNextT = ()=> left(T, "t").filter(x => !guided.t || x._allowed).forEach(x => x.classList.add("pulse"));
      async function wrong(b, role){
        busy = true; clearTimeout(idleT); clearTimeout(settleT); stopNudge(); unpulse(); wrongs++; wrongsBy[b._kind]++;
        takeAway(C, b, cfg.to); sync();
        GameBus.emit("answer_wrong", { slide_id: C.slide.id, phase: C.slide.phase, attempts: wrongs, step: "remove", why: role });
        try{ sfxWrongSoft(); }catch(e){} setSwMood("tryagain");
        await C.wait(650);
        /* only the column of the wrong tap goes back (user 2026-10-22: a mistake in the tens never undoes the ones) */
        const back = all().filter(x => x._removed && x._kind === b._kind && !(cfg.only && x._kind !== cfg.only));
        back.forEach((x, i)=> setTimeout(()=>{ if(C.alive()) putBack(C, x, cfg.to); }, i * 70));
        await C.wait(back.length * 70 + 600);
        if(T.counts) T.counts();
        /* (QA BUG_06: Swiftee stays sad through the whole wrong-answer sequence - the hint too; back to normal after it) */
        /* the guide is the column's own (user 2026-10-23): two mistakes in the ones guide the ones only - the tens are
           then taken as usual, unless they too get two mistakes */
        const k = b._kind;
        if(wrongsBy[k] >= 2){
          if(!guided[k]){ guided[k] = true;
            const l = left(T, k); l.slice(l.length - need[k]).forEach(x =>{ x._allowed = true; }); }
          sync();
          await C.say("rm_guide");
        } else await C.say(role);
        if(b._kind === "o") onesSaid = false;                               // (the ones still done: their step line is not said again)
        busy = false; setSwMood("point"); sync(); pulseNext(); arm();
        if(need.o === 0) onesStep();
      }
      all().forEach(b =>{
        b.onclick = ()=>{
          if(cfg.onesFirst && b._kind === "t" && gone("o") < need.o) return;   // the ones first: a ten is not tappable yet - nothing happens (user 2026-10-23)
          if(!C.alive() || fin || busy || b._removed || !b.classList.contains("pv-tap")) return;
          stopNudge(); unpulse(); clearTimeout(settleT); vo.arm();
          const k = b._kind;
          if(k === "o" && gone("o") >= need.o) return void wrong(b, "rm_ones_more").catch(()=>{});
          if(k === "t" && gone("o") < need.o) return void wrong(b, "rm_ones_less").catch(()=>{});
          if(k === "t" && gone("t") >= need.t) return void wrong(b, "rm_tens_more").catch(()=>{});
          takeAway(C, b, cfg.to); sync();
          GameBus.emit("pv_block_removed", { slide_id: C.slide.id, kind: k });
          /* S02 (deck pages 4-7: "1, 2, 3, ... 7"): each one taken is counted aloud; the next tap waits for the count */
          if(cfg.count && k === "o"){ busy = true; sync(); clearTimeout(idleT);
            C.sayNum(gone("o")).catch(()=>{}).then(()=>{ busy = false; if(!C.alive() || fin) return; sync();
              if(ok()) settle(); else { onesStep(); arm(); } }); return; }
          if(ok()) settle(); else { onesStep(); arm(); }
        };
      });
      sync(); pulseNext(); arm(); vo.arm();
      if(cfg.sayStep && need.o > 0){ busy = true; sync();
        sayId("vo_idle_rm_o").then(()=>{ busy = false; if(!C.alive() || fin) return; sync(); pulseNext(); arm(); vo.arm(); }); }
      if(need.o === 0) onesStep();
      if(ok()) settle();
    });
  }
  /* the blocks LEFT in T are copied, one by one, into the answer table S (deck: "the remaining blocks move here") */
  async function copyLeft(C, T, S, kind, step){
    for(const b of left(T, kind)){
      const p = S.slot(kind, S.list(kind).length, S.list(kind).length + 1);
      const c = K.block(C.sc, kind, b._x, b._y, kind === "t" ? T.rH : T.G); S.list(kind).push(c);
      c.style.zIndex = 30; S.relayout(620, c); PVSFX.move(); glide(c, p, 620, true).then(()=>{ c.style.zIndex = ""; K.knock(); S.relayout(220); });
      await C.wait(step || 170);
    }
    await C.wait(650);
  }
  /* light the equation's parts one after another as the VO names them ("इसलिए 34 घटा 21 बराबर 13" - deck:
     "[Number Sync with VO]"). The starts are spread by the words' spoken weight. */
  function eqSync(C, E, role, weights){
    const parts = [E.a, E.op, E.b, E.eq, E.q], w = weights || [3, 3, 2, 3, 3, 2];   // इसलिए | a | घटा | b | बराबर | c
    const tot = w.reduce((s, x)=> s + x, 0); let acc = w[0];
    const cues = parts.map((el, i)=>{ const f = .08 + .9 * acc / tot; acc += w[i + 1]; return [f, ()=>{ el.classList.remove("pv-say"); void el.offsetWidth; el.classList.add("pv-say"); }]; });
    return C.cue(role, cues);
  }

  /* the equation lit part by part at the card's own times (lessons.py eq_cues: "… a घटा b बराबर n", measured from the clip) */
  function eqSyncAt(C, E, role, fr, eqs){
    if(eqs && C.right(role) !== role && eqs[C.right(role)]){ fr = eqs[C.right(role)]; role = C.right(role); }   // (the late line's own times)
    const parts = [E.a, E.op, E.b, E.eq, E.q];
    return C.cue(role, parts.map((el, i)=> [fr[i], ()=>{ el.classList.remove("pv-say"); void el.offsetWidth; el.classList.add("pv-say"); }]));
  }

  /* ---- [pv regroup] OPEN A TEN (MTG2A01_L04_S02): the ones are too few, so one rod of the दहाई column is brought into the
     इकाई column (it stands left of the cubes there, the two centred together - the table's laneRod place) and opens into ten
     cubes: they fill the ten-frame's two rows (the dashed ring round them, as the deck's mockups) and the ones that were
     there move below. The rod is gone - it IS those ten cubes now. ---- */
  function bringTen(C, T, rod){
    rod = rod || left(T, "t").slice(-1)[0]; if(!rod) return Promise.resolve(null);
    T.rods.splice(T.rods.indexOf(rod), 1); T.laneRod = rod;
    rod.classList.remove("pv-tap", "pulse", "pv-dim"); rod.onclick = null; rod.style.zIndex = 30;
    const q = T.onesBox(T.cubes.length, true);
    PVSFX.move(); T.relayout(560, rod);
    return glide(rod, { x: q.rx, y: q.ry }, 760, true).then(()=>{ rod.style.zIndex = ""; K.knock(); return rod; });
  }
  async function splitTen(C, T){
    const rod = T.laneRod; if(!rod) return;
    const unit = T.G * K.CUBE.pitch, ten = [];
    for(let j = 0; j < 10; j++){ const c = K.block(T.sc, "o", rod._x, rod._y + (9 - j) * unit, T.G); c.style.zIndex = 30; ten.push(c);
      if(!K.reduce()) c.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, delay: j * 20, fill: "backwards" }); }
    sparkles(C, rod._x + rod._w / 2, rod._y + rod._h / 2, 10); PVSFX.magic();
    rod.classList.add("pv-gone"); setTimeout(()=> rod.remove(), 450);
    T.laneRod = null; const old = T.cubes.slice(); T.cubes = ten.concat(old);
    await wait(520);
    old.forEach((c, i)=> glide(c, T.onesXY(i + 10), 560, false));
    await Promise.all(ten.map((c, i)=> wait(i * 45).then(()=> glide(c, T.onesXY(i), 560, true)).then(()=>{ c.style.zIndex = ""; })));
    K.knock(); K.ring(T, true); T.relayout(220);
    GameBus.emit("pv_ten_opened", { slide_id: C.slide.id });
    await wait(300);
  }
  /* the game opens a ten by itself (the help's blocks, a demo without cues) */
  async function openTen(C, T){ await bringTen(C, T); C.guard(); await wait(200); await splitTen(C, T); C.guard(); }
  /* the CHILD opens a ten (user 2026-10-26): every rod pulses and is tappable; the one tapped comes into the इकाई column and
     opens. The ones cannot be taken meanwhile (they are not tappable yet). Idle 7s: the rods pulse again and the reminder
     "अब 1 दहाई को इकाई में लाइए।" (again every 7s while idle). cfg.hand: the hand on a rod too. */
  function openChild(C, T, cfg){
    cfg = cfg || {};
    return new Promise(res =>{
      const rods = left(T, "t"); let idleT = 0, fin = false;
      (C.waits = C.waits || []).push({ live: ()=> !fin, busy: ()=> false });   // [QA BUG_09] waiting for the child: the speaker may replay
      const vo = idleVo(C, ()=> fin ? null : "vo_idle_open");
      const arm = ()=>{ clearTimeout(idleT); idleT = pvIdleT(()=>{ if(!C.alive() || fin) return;
        rods.forEach(r => K.repulse(r)); if(cfg.hand) placeNudge(rods[rods.length - 1]); arm(); }, cfg.idle || IDLE_MS); };
      rods.forEach(r =>{ r.classList.add("pv-tap", "pulse");
        r.onclick = async ()=>{ if(fin || !C.alive()) return; fin = true; clearTimeout(idleT); vo.stop(); stopNudge(); PVSFX.tap();
          rods.forEach(x =>{ x.onclick = null; x.classList.remove("pv-tap", "pulse"); });
          try{ await bringTen(C, T, r); C.guard(); await wait(200); await splitTen(C, T); C.guard(); res(); }catch(e){ if(e !== C.STOP) console.error(e); } };
      });
      arm(); vo.arm();
    });
  }

  return { headCount, liveHeads, dropBlock, beat, beatHead, beatCol, popTable, hlTable, sparkles, sources, demoAdd, childBuild, takeAway, putBack, demoRemove, removeChild, copyLeft,
           eqSync, eqSyncAt, left, bringTen, splitTen, openTen, openChild };
})());

/* ---- [pv add] MTG2A01_L03_S03 (adds vertically without regrouping): the sum written one under the other. The stacked
   table - ONE दहाई | इकाई head over three rows: the first number, "+" the second, a thick line, the sum (shaded) - and
   beside it the written sum, each card level with its row (a / + b / a line / ?), so the blocks and the written sum are
   one picture. Each row is a table to the rest of the kit (rods / cubes / slot / relayout / addBlock / ghosts), so
   transfer(), childBuild(), the sources and the beats work on it as on File7's one table. CSS [pv add]. ---- */
Object.assign(PVK, (function(){
  const K = PVK, { px, add, setXY, glide, wait, pop } = K;
  /* o: { cx, y, G (a cube's width - a rod is ten of them), rowH, head }. V.show(n): the frame shows its first n rows */
  function vtable(sc, o){
    /* a rod a little shorter than its row (user 2026-10-29: "the tens block is touching the table border") */
    /* (user 2026-11-20, lead review as File6: "increase the size of ones blocks ... increase the space between ones blocks") the ones are CG wide - 1.3 x the
       rod's width - and og apart (was G wide, g apart) */
    const G = o.G, g = Math.max(3, Math.round(G * .24)), rH = Math.min(G * K.ROD.ar, Math.round(o.rowH * .82)), rW = rH / K.ROD.ar, rg = Math.max(5, Math.round(G * .55));
    const CG = Math.round(rW * 1.1), og = Math.max(9, Math.round(CG * .42)), cH = CG * K.CUBE.ar;   // (a cube 1.1 x the rod's width - similar size, user 2026-12-03; it was 1.3 x G, bigger-looking than the rods)
    const head = o.head || 44, rowH = o.rowH, colW = Math.round(9 * G + 8 * rg + 24), W = 2 * colW, x = o.cx - W / 2, fs = Math.round(head * .6);
    const el = add(sc, "div", "pv-table pv-vt", "width:" + px(W) + ";height:" + px(head + 3 * rowH) + ";--head:" + px(head));
    el.innerHTML = '<div class="pv-th pv-th-t" style="width:' + px(colW) + ';height:' + px(head) + ';font-size:' + px(fs) + '"><span class="pv-hw pv-hw-t">दहाई</span></div>' +
      '<div class="pv-th pv-th-o" style="left:' + px(colW) + ';right:0;height:' + px(head) + ';font-size:' + px(fs) + '"><span class="pv-hw pv-hw-o">इकाई</span></div>' +
      [0, 1, 2].map(r => '<i class="pv-vt-row pv-vt-r' + r + '" style="top:' + px(head + r * rowH) + ';height:' + px(rowH) + '"></i>').join("") +
      '<i class="pv-div" style="left:' + px(colW - 1.5) + '"></i>';
    setXY(el, x, o.y);
    const V = { sc, el, x, y: o.y, W, H: head + 3 * rowH, head, rowH, colW, cx: o.cx, G,
                th: el.querySelector(".pv-th-t"), oh: el.querySelector(".pv-th-o"), bands: [...el.querySelectorAll(".pv-vt-row")] };
    function row(r){
      const R = { sc, V, r, el: V.bands[r], x, y: o.y + head + r * rowH, W, H: rowH, G: CG, g: og, rH, rW, rg, cH, pad: 0, head: 0, inH: rowH, tensW: colW, onesW: colW,
                  rods: [], cubes: [], ghosts: [], extra: [], th: V.th, oh: V.oh, laneRod: null };
      R.tensXY = (j, n)=>{ n = Math.max(n == null ? R.rods.length : n, j + 1, 1); const grp = n * rW + (n - 1) * rg;
        return { x: R.x + (colW - grp) / 2 + j * (rW + rg), y: R.y + (rowH - rH) / 2 }; };
      R.onesXY = (i, n)=>{ n = Math.max(n == null ? R.cubes.length : n, i + 1); const cols = Math.min(n, 5), rows = Math.ceil(n / 5);
        const bw = cols * CG + (cols - 1) * og, bh = rows * cH + (rows - 1) * og;
        return { x: R.x + colW + (colW - bw) / 2 + (i % 5) * (CG + og), y: R.y + (rowH - bh) / 2 + Math.floor(i / 5) * (cH + og) }; };
      R.slot = (kind, i, n)=> kind === "t" ? R.tensXY(i, n) : R.onesXY(i, n);
      R.list = kind => kind === "t" ? R.rods : R.cubes;
      /* every block not in flight glides to its centred place; once all are still, once more (blocks added quickly) */
      R.relayout = (ms, skip)=>{ ms = ms == null ? 320 : ms; const go = (b, p, t)=>{ if(b !== skip && !b._gl) glide(b, p, t, false); };
        R.rods.forEach((b, j)=> go(b, R.tensXY(j), ms)); R.cubes.forEach((b, i)=> go(b, R.onesXY(i), ms));
        clearTimeout(R._settle); R._settle = setTimeout(function again(){ if(!sc.isConnected) return;
          if([...R.rods, ...R.cubes].some(b => b._gl)){ R._settle = setTimeout(again, 120); return; }
          R.rods.forEach((b, j)=> go(b, R.tensXY(j), 220)); R.cubes.forEach((b, i)=> go(b, R.onesXY(i), 220)); }, ms + 80); };
      R.addBlock = (kind, quiet)=>{ if(!quiet) PVSFX.appear(); const list = R.list(kind), p = R.slot(kind, list.length, list.length + 1);   // (quiet: a + tap - its own sound)
        const b = K.block(sc, kind, p.x, p.y, kind === "t" ? rH : CG); b._row = r; list.push(b); pop(b); R.relayout(260, b); return b; };
      R.fill = async (n, step)=>{ for(let j = 0; j < Math.floor(n / 10); j++){ R.addBlock("t"); await wait(step == null ? 110 : step); }
        for(let i = 0; i < n % 10; i++){ R.addBlock("o"); await wait(step == null ? 90 : step * .8); } };
      R.all = ()=> [...R.rods, ...R.cubes];
      R.mid = ()=> R.y + rowH / 2;
      return R;
    }
    V.rows = [0, 1, 2].map(row);
    /* the thick line over the sum row (no "+" left of the table - user 2026-10-29: the "+" is only the written sum's) */
    V.line = add(sc, "i", "pv-vt-line pv-hide", "width:" + px(W - 6)); setXY(V.line, x + 3, o.y + head + 2 * rowH - 3);   // (inside the table's border - user 2026-10-29)
    V.show = n =>{ el.style.height = px(head + n * rowH); el.classList.toggle("pv-vt-2", n === 2);
      if(n >= 3) K.show(V.line); };
    V.lightRow = (r, on)=> V.bands[r].classList.toggle("on", on !== false);
    V.moveBy = (dy, ms)=>{ if(!dy) return K.wait(0); V.y += dy; PVSFX.move();
      [el, V.line].forEach(e => K.shift(e, 0, dy, ms));
      V.rows.forEach(R =>{ R.y += dy; R.ghosts.forEach(g => K.shift(g, 0, dy, ms)); R.relayout(ms); });
      return K.wait(ms); };
    V.ghosts = ()=> V.rows.flatMap(R => R.ghosts);
    return V;
  }
  /* the written sum: a / + b / a line / ? - placed (and moved, resized) by place(cx, ys = the three rows' middles, h) */
  function vcards(sc, a, b, cx, ys, h){
    const mk = (n, cls)=> K.numCard(sc, n, 0, 0, h, "pv-vc " + cls);
    const W = { a: mk(a, "pv-ea"), b: mk(b, "pv-eb"), q: mk(null, "pv-q") };
    W.plus = add(sc, "div", "pv-op pv-vc-plus"); W.plus.textContent = "+";
    W.line = add(sc, "i", "pv-vc-line");
    W.place = (cx, ys, h, ms)=>{ W.cx = cx; W.ys = ys; W.h = h;
      const w = h * 1.55, size = e =>{ e.style.height = px(h); e.style.fontSize = px(h * .7); e.style.minWidth = px(w); e.style.borderRadius = px(h * .28); };
      const to = (e, x, y)=> ms ? glide(e, { x, y }, ms, false) : (setXY(e, x, y), Promise.resolve());
      [W.a, W.b, W.q].forEach(size); W.plus.style.fontSize = px(h * .78); W.line.style.width = px(w + 64);
      return Promise.all([to(W.a, cx, ys[0] - h / 2), to(W.b, cx, ys[1] - h / 2), to(W.q, cx, ys[2] - h / 2),
                          to(W.plus, cx - w / 2 - h * .62, ys[1] - h * .42), to(W.line, cx - w / 2 - 56, (ys[1] + ys[2]) / 2 - 3)]); };
    /* the answer: two empty boxes with a "?", tens and ones (user 2026-10-29), each filled when its digit is known */
    W.q.innerHTML = '<span class="pv-d pv-dt pv-qd">?</span><span class="pv-d pv-do pv-qd">?</span>';
    W.q._boxes = ()=> [...W.q.querySelectorAll(".pv-d")];
    W.fillDigit = (kind, v)=>{ const e = W.q.querySelector(kind === "t" ? ".pv-dt" : ".pv-do"); if(!e) return;
      e.textContent = String(v); e.classList.remove("pv-qd"); e.classList.add("pv-df"); pop(e); settleGreen(e);
      if(!W.q.querySelector(".pv-qd")) W.q.classList.add("filled"); };
    W.fill = n =>{ W.q.innerHTML = K.numHTML(n); W.q.classList.add("filled"); W.q.classList.remove("pv-typein"); pop(W.q); settleGreen(W.q); };
    W.all = ()=> [W.a, W.plus, W.b, W.line, W.q];
    W.place(cx, ys, h, 0);
    return W;
  }
  /* a number of the written sum "says": P2/P3's highlight on every page (SME 2026-12-01: "highlight alag alag hain … sabme
     kardo") - its boxes yellow for 1.1s with a beat, the number lit before it off */
  const sayEl = (e, ms)=>{ if(!e) return; const P = e.parentNode;
    if(P) [...P.children].forEach(x =>{ if(x !== e && x.classList.contains("pv-lit")){ x.classList.remove("pv-lit"); clearTimeout(x._litT); } });
    e.classList.add("pv-lit"); K.beat([e], 0); clearTimeout(e._litT); e._litT = setTimeout(()=> e.classList.remove("pv-lit"), ms || 1100); };
  /* the child moves one kind (the ones, then the tens - deck: "Tens are disabled") from the first two rows into the sum
     row: those blocks pulse, each tapped one flies down and leaves its grey copy; the other kind is dimmed meanwhile */
  async function moveKind(C, V, kind){
    const [R0, R1, S] = V.rows, other = kind === "o" ? "t" : "o", dim = [...R0.list(other), ...R1.list(other)];
    let fin = false; (C.waits = C.waits || []).push({ live: ()=> !fin, busy: ()=> false });   // (waiting for the child: the speaker may replay)
    dim.forEach(b => b.classList.add("pv-dim"));
    try{ await K.tapAcross(C, [R0, R1], S, kind); } finally { fin = true; dim.forEach(b => b.classList.remove("pv-dim")); }
    C.guard(); await C.wait(250);
  }
  /* the game moves them by itself (the help ladder's last step): the ones, then the tens */
  async function autoMove(C, V){
    const [R0, R1, S] = V.rows;
    for(const kind of ["o", "t"]){ for(const R of [R0, R1]) for(const b of R.list(kind).slice()){ K.transfer(b, R, S, 560); await C.wait(kind === "o" ? 160 : 200); }
      await C.wait(600); }
  }
  /* the sum row alone, moved to (cx, y): the stacked table and its first two rows (blocks, grey copies, cards) go; a one-row
     table with the same head comes in there and the sum's blocks glide into it with the "?" (deck: "Move the sum PV
     table to the center, replacing the first two PV tables") */
  /* keep (G2/G3, SME 2026-10-30 "change screen"): the written sum stays - a / + b / line / ? beside it, smaller, its "?"
     level with the row */
  async function soloSum(C, V, W, cx, y, keep){
    const S = V.rows[2], dx = cx - V.cx, dy = y + V.head - S.y;
    [V.el, V.line, ...V.rows[0].all(), ...V.rows[1].all(), ...V.ghosts(), ...(keep ? [] : [W.a, W.b, W.plus, W.line])].forEach(e => e.classList.add("pv-gone"));
    PVSFX.move();
    const T = add(V.sc, "div", "pv-table pv-vt pv-vt-solo pv-hide", "width:" + px(V.W) + ";height:" + px(V.head + V.rowH) + ";--head:" + px(V.head));
    T.innerHTML = V.el.innerHTML; T.querySelectorAll(".pv-vt-r0, .pv-vt-r1").forEach(e => e.remove());
    T.querySelector(".pv-vt-r2").style.top = px(V.head);
    setXY(T, V.x + dx, y); await C.wait(260); K.show(T);
    S.th = T.querySelector(".pv-th-t"); S.oh = T.querySelector(".pv-th-o"); V.solo = T;
    S.x += dx; S.y += dy; S.relayout(620);
    if(keep){ const h = 62, qy = S.y + V.rowH / 2, st = h + 24; await W.place(W.cx + dx, [qy - 2 * st, qy - st, qy], h, 620); }
    else await glide(W.q, { x: W.q._x + dx, y: S.y + V.rowH / 2 - W.h / 2 }, 620, false);
    C.guard();
    await C.wait(250);
  }
  /* the sum row alone (soloSum) grows by s about (px0, its middle) - its table and blocks together, in one layer; the written sum
     stays where it is. Resolves with the table's new bottom (SME 2026-12-01, P1: "the final table seems small and there are some
     empty space") */
  async function growSolo(C, V, s, px0){
    const S = V.rows[2], py = S.y + V.rowH / 2;
    const g = add(V.sc, "div", "pv-grow", "position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;transform-origin:" + px(px0) + " " + px(py));
    g.appendChild(V.solo); S.all().forEach(b => g.appendChild(b));
    if(K.reduce()) g.style.scale = String(s);
    else await g.animate([{ scale: "1" }, { scale: String(s) }], { duration: 560, easing: "cubic-bezier(.3,.7,.3,1)", fill: "forwards" }).finished.catch(()=>{});
    C.guard();
    return py + (S.y + V.rowH - py) * s;
  }
  /* a layer for a stacked table and its written sum that can be shown smaller for a while (user 2026-12-03: "when adding the
     blocks the table should get little smaller to adjust the plus buttons and after adding all the blocks, the table size gets
     increase"): whatever is made in Z.el scales together about (cx, y) - the table's top middle. Z.to(s, ms) */
  function zoomLayer(sc, cx, y){
    const el = add(sc, "div", "pv-zoom", "position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;transform-origin:" + px(cx) + " " + px(y));
    const Z = { el, s: 1, to(s, ms){ Z.s = s; ms = K.reduce() ? 0 : (ms == null ? 600 : ms);
      el.style.transition = ms ? "scale " + ms + "ms cubic-bezier(.3,.7,.3,1)" : "none"; el.style.scale = String(s);
      return new Promise(r => setTimeout(r, ms + 40)); },
      move(dx, dy, s, ms){ Z.s = s; ms = K.reduce() ? 0 : (ms == null ? 600 : ms); const e = " " + ms + "ms cubic-bezier(.3,.7,.3,1)";
        el.style.transition = ms ? "scale" + e + ", translate" + e : "none"; el.style.translate = px(dx) + " " + px(dy); el.style.scale = String(s);
        return new Promise(r => setTimeout(r, ms + 40)); } };
    return Z;
  }
  /* the sum row alone (soloSum) moves so its top-left is (x, y), s times its size - its table and blocks together, in one layer
     (P2 / P3's 2nd help, the sketch - user 2026-12-03) */
  async function moveSolo(C, V, x, y, s){
    const S = V.rows[2], T = V.solo, ox = T._x, oy = T._y;
    const g = add(V.sc, "div", "pv-grow", "position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;transform-origin:" + px(ox) + " " + px(oy));
    g.appendChild(T); S.all().forEach(b => g.appendChild(b));
    const to = "translate(" + px(x - ox) + "," + px(y - oy) + ") scale(" + s.toFixed(3) + ")";
    if(K.reduce()) g.style.transform = to;
    else await g.animate([{ transform: "none" }, { transform: to }], { duration: 600, easing: "cubic-bezier(.3,.7,.3,1)", fill: "forwards" }).finished.catch(()=>{});
    C.guard();
  }
  return { vtable, vcards, sayEl, moveKind, autoMove, soloSum, growSolo, moveSolo, zoomLayer };
})());
/* the stacked table's sizes: inside the tutorial card / under the header band (the three rows, a rod tall each, in the
   room each screen has); cards: the written sum's column (x, card height) */
/* QA (user 2026-10-29: "add submenu for game part … I have to play the entire game to test one part"): where the game
   starts - the ?dev=1 menu's game list (window.PV_GAME_JUMP, used once) or ?gm=2.total in the address. part: meet | make |
   make_b (Rohan's number) | total; a keypad activity: meet | type; or final. null: from the start. */
function pvGameJump(){
  let j = window.PV_GAME_JUMP; window.PV_GAME_JUMP = null;
  if(!j){ const q = new URLSearchParams(location.search).get("gm");
    if(q){ const [a, p] = q.split("."); j = a === "final" ? { part: "final" } : { i: parseInt(a, 10) || 1, part: p || "meet" }; } }
  return j || null;
}
/* a child walking in side view, as a cut-out puppet (user 2026-10-30: "the walking does not feel good") - the game's
   walks and the cover's (user 2026-11-02). Its side picture (char_<who>_side, facing right, legs apart) is three layers:
   the body, and each leg turning on the hip (S = the card's kids[].side, tools/make_walk.py) - the legs swing through each
   other step after step (easing at each end, as a pendulum), the body rises a little as they pass, and the step is timed
   to the ground covered so the feet do not slide; mirrored when walking left. H its height, (x, foot) its foot point, dx
   the way it walks in ms; dress(bob, W, H): adds what the child carries (it bobs with them - the cover's blocks). Resolves
   when there (the puppet gone). */
function pvWalk(parent, cls, src, S, H, x, foot, dx, ms, dress){
  const { add, px, setXY } = PVK, W = H * S.ar, P = add(parent, "div", cls, "width:" + px(W) + ";height:" + px(H));
  setXY(P, x - W / 2, foot - H); P.style.scale = dx < 0 ? "-1 1" : "";
  const bob = add(P, "div", "gm-walk-in"), hip = S.px * 100 + "% " + S.py * 100 + "%", c = S.cut * 100, t = c - 12, sp = S.split * 100;
  const part = (css, turn)=>{ const im = add(bob, "img", "", "width:" + px(W) + ";height:" + px(H) + ";" + css + (turn ? ";transform-origin:" + hip : "")); im.src = src; im.alt = ""; return im; };
  /* each leg reaches up under the body, narrowing to the middle of the hips there - a full-width top would swing out
     past the body's outline as the leg turns */
  const back = part("clip-path:polygon(" + (sp - 6) + "% " + t + "%," + sp + "% " + t + "%," + sp + "% 100%,0 100%,0 " + (c - 1) + "%)", true),
        front = part("clip-path:polygon(" + sp + "% " + t + "%," + (sp + 6) + "% " + t + "%,100% " + (c - 1) + "%,100% 100%," + sp + "% 100%)", true);
  /* the body over the legs' tops - its lower edge fades out across the hips (a straight cut showed as a seam) */
  const fade = "linear-gradient(to bottom,#000 " + (c - 3) + "%,transparent " + (c + .5) + "%)";
  part("-webkit-mask-image:" + fade + ";mask-image:" + fade);
  if(dress) dress(bob, W, H);
  const leg = (1 - S.py) * H, stride = 2 * leg * Math.sin(S.a * Math.PI / 360);   // (the feet's distance apart)
  const T = Math.max(380, 2 * stride / (Math.abs(dx) / ms)), it = ms / T;      // one cycle = two steps over the ground they cover
  front.animate([{ rotate: "0deg" }, { rotate: S.a + "deg" }, { rotate: "0deg" }], { duration: T, iterations: it, easing: "ease-in-out" });
  back.animate([{ rotate: "0deg" }, { rotate: -S.a + "deg" }, { rotate: "0deg" }], { duration: T, iterations: it, easing: "ease-in-out" });
  bob.animate([{ translate: "0 0" }, { translate: "0 " + (-S.bob * H) + "px" }, { translate: "0 0" }], { duration: T / 2, iterations: it * 2, easing: "ease-in-out" });
  const a = P.animate([{ translate: "0 0" }, { translate: dx + "px 0" }], { duration: ms, easing: "linear" });
  return new Promise(r =>{ a.onfinish = a.oncancel = ()=>{ P.remove(); r(); }; });
}
const PV_ADD_LAY = {
  tut:  { cx: 560, y: 104, G: 22, rowH: 176, head: 48, cardX: 1020, cardH: 84, onesK: 1.15 },   // (the taller card - lead review 2026-12-03: rods 144 tall (were 111), the ones as before; bottom 612, clear of the → button)   // (T2 has no heading - user 2026-10-29: the table grows into its room; bottom 586, clear of the → button)
  main: { cx: 480, y: 146, G: 19, rowH: 150, head: 44, cardX: 890, cardH: 74 },   // (G1, the + buttons under it: rows 150 - were 136; rods 123 tall - were 111 - user 2026-12-03)
  /* (user 2026-11-20, lead review as File6: "increase the size of table where it's possible") G2 - G4 - no + box under the table: bigger rows and blocks,
     the table a little left so it clears the written sum */
  big:  { cx: 568, y: 146, G: 22, rowH: 178, head: 48, cardX: 1018, cardH: 80 },   // (G1-G3: centred - user 2026-12-03)
  bigPad: { cx: 395, y: 146, G: 22, rowH: 178, head: 48, cardX: 845, cardH: 80 }    // (G4: the table, written sum and keypad centred together)   // (G2-G4: rows 178 - were 150; rods 146 tall - were 123 - user 2026-12-03)
};
/* the rows' middles of a stacked table (where the written sum's cards stand) */
const pvAddYs = V => V.rows.map(R => R.mid());
/* "3 इकाई और 4 इकाई मिलाकर हुई, 7 इकाई।" - the sum's blocks of that kind from the first row beat on "3 इकाई", the second's on
   "4 इकाई", all of them and the column's head on "7 इकाई" (deck: "Highlights the blocks on the sum card in sync") - and on
   "7 इकाई" the 7 goes into the answer's ones box (user 2026-10-29) */
/* SME 2026-10-30: and the written sum's digits glow in sync - the first number's on "3 इकाई", the second's on "4 इकाई",
   the answer's on "7 इकाई"; the glow goes when the line ends */
function pvAddSumLine(C, V, W, kind, role){
  const d = C.slide.data, S = V.rows[2], c = ((d.cues || {})[role]) || { a: .1, b: .35, s: .75 }, from = r => S.list(kind).filter(b => b._row === r);
  const v = pvSplit(d.a + d.b)[kind], L = PVK.lightDigit, off = ()=> [W.a, W.b, W.q].forEach(e => L(e, kind, false));
  return C.cue(role, [[c.a, ()=>{ PVK.beat(from(0), 60); L(W.a, kind); }],
                      [c.b, ()=>{ PVK.beat(from(1), 60); L(W.a, kind, false); L(W.b, kind); }],
                      [c.s, ()=>{ PVK.beatCol(S, kind); L(W.b, kind, false); W.fillDigit(kind, v); L(W.q, kind); sfxPop(); }]]).finally(off);
}
/* "अब हमारे पास कुल 3 दहाइयाँ और 7 इकाइयाँ हैं, यानी 37": on "3 दहाइयाँ" the rods beat and the sum's card gets its number (its
   tens digit lit), on "7 इकाइयाँ" the cubes and its ones digit, on "37" the card (deck: "Highlight the rods, blocks, digits
   on the card and the number 37 in sync with the VO") */
function pvAddTotal(C, V, W){
  const d = C.slide.data, S = V.rows[2], c = (d.cues || {}).total || { t: .35, o: .55, n: .85 }, K = PVK;
  return C.cue("total", [[c.t, ()=>{ K.beatCol(S, "t"); if(!W.q.classList.contains("filled")) W.fill(d.a + d.b); K.lightDigit(W.q, "t", true, 1100); }],
                         [c.o, ()=>{ K.beatCol(S, "o"); K.lightDigit(W.q, "t", false); K.lightDigit(W.q, "o", true, 1100); }],
                         [c.n, ()=>{ K.lightDigit(W.q, "o", false); K.sayEl(W.q); }]]);
}
/* the cards' 3rd wrong answer: "सही जोड़ वाली संख्या यह है।" / "सही संख्या यह है।" - the hand comes on the right card on "यह है" and stays
   until it is tapped (SME 2026-12-01: "sahi jod wali snkhya yeh hain… to hand nudge ajaye") */
function pvReveal(C, M){
  const h = ((C.slide.data.cues || {}).reveal || {}).h, on = ()=>{ if(C.alive() && M.right && M.right.isConnected) placeNudge(M.right); };
  return h != null ? C.cue("reveal", [[h, on]]) : C.say("reveal").then(on);
}
/* a line naming a, b and the sum ("इसलिए, 23 और 14 को जोड़ने पर 37 मिलता है।", "शाबाश! 42 और 35 का जोड़ 77 है।"): each card says its number */
function pvAddSay(C, W, role){
  const c = ((C.slide.data.cues || {})[C.right(role)]) || ((C.slide.data.cues || {})[role]) || { a: .2, b: .4, n: .75 }, K = PVK;
  return C.cue(role, [[c.a, ()=> K.sayEl(W.a)], [c.b, ()=> K.sayEl(W.b)], [c.n, ()=> K.sayEl(W.q)]]);
}

const PV_LAY = {
  /* blk / pad: the blocks' width and the tables' inner margin - as big as each screen's two rows of tables allow
     (the sibling's review 2026-10-14 "make the cubes look bigger"; a rod is 6.7 blocks tall). eqY / eqH: this lesson's
     take-away row on the tutorial card stands where its number cards do */
  tut:  { numY: 142, numH: 84, eqY: 142, eqH: 84, tableY: 250, sumY: 476, cube: 29, blk: 28, pad: 10, cxL: 451, cxR: 881, cx: 666 },   // inside the tutorial card
  main: { eqY: 166, eqH: 62, tableY: 254, sumY: 466, cube: 29, blk: 28, pad: 10, cxL: 410, cxR: 922, cx: 666 }    // under the header band
};
const pvSplit = n =>({ t: Math.floor(n / 10), o: n % 10 });
/* user 2026-11-20: "the sum number box gets green after adding but it remains green ... it should be normal" - an answer box (or
   digit) turned green as its number comes in goes back to the normal box after a moment (.pv-settled - style.css) */
function settleGreen(el, ms){ if(!el) return; clearTimeout(el._sgT); el.classList.remove("pv-settled");
  el._sgT = setTimeout(()=>{ if(el.isConnected) el.classList.add("pv-settled"); }, ms || 1200); }
/* the keypad pages (P1, P4) in the sibling's layout (MTG2A01_L03_S01 PV_NUMPAD, user 2026-10-22): the one table on the left,
   level with the 3 x 4 pad's middle; the pad on the right under the "?"; the equation spread over them - a over the दहाई
   column, b over the इकाई column, the − between, the "=" midway to the "?" - and the child types into the "?" */
const PV_PADL = { eqY: 162, eqH: 100, tcx: 470, qx: 1100, padY: 296, padH: 356 };
function pvPadPage(sc, L, d, hidden){
  const K = PVK, P = PV_PADL, T = pvTable(sc, L, P.tcx, L.tableY);
  if(hidden) T.el.classList.add("pv-hide");      // (before anything is measured: no fade-out flash - user 2026-10-23)
  T.move(0, Math.round(P.padY + P.padH / 2 - T.H / 2) - T.y, 0);
  const mid = h => T.x + h.offsetLeft + h.offsetWidth / 2, ca = mid(T.th), cb = mid(T.oh);   // (layout sizes: right during a slide-in too)
  const E = K.spreadEq(sc, d.a, d.b, "−", { a: ca, op: (ca + cb) / 2, b: cb, eq: 0, q: P.qx }, P.eqY, P.eqH);
  K.setXY(E.eq, (cb + E.b.offsetWidth / 2 + P.qx - E.q.offsetWidth / 2) / 2, E.eq._y);
  return { T, E, padAt: { cx: P.qx, y: P.padY } };
}
/* every table of the lesson is the same size (SME review 3): its tens column is wide enough for nine rods */
const pvTable = (sc, L, cx, y)=> PVK.table(sc, { cx, y, cube: L.cube, blk: L.blk, pad: L.pad, tensMax: 9, tensFinal: 0, onesMax: 9 });
/* (user 2026-12-09: "when we click on speaker button the last VO plays which is correct but I want the last animation also plays")
   the speaker replays the page's last line WITH its animation where the page has given one (C.fx[role] - HTO.fx); C.replayAs: a page
   whose screen has moved past its last line says a line of its own for it (T4's three tables) */
function pvReplay(C){ state.replayAudio = ()=>{ if(isPlaying || !C.alive()) return; const r = C.replayAs || C.cur; if(!r) return;
    const f = C.fx && (C.fx[r] || C.fx[String(r).replace(/_late$/, "")]);
    try{ Promise.resolve(f ? f() : C.say(r)).catch(()=>{}); }catch(e){ console.error(e); } };
  if(C.seq === undefined) C.seq = true;   // (user 2026-11-20, as File6: the page is "talking" from its first frame - its speaker never blinks blue before its first line)
  /* [QA BUG_09 / 04 / 07, as HI02H11_L02_S02] the speaker of the page: it takes a tap only when the page is WAITING FOR THE CHILD
     (a build / take-away / cards / keypad step that is not itself talking) or its flow has ended - never while the page
     talks (its opening lines and the pauses between them, a hint sequence, the lines after a right answer), and never
     once the page is answered. While the page talks its chip pulses steadily (no on-off between two lines). */
  const waits = ()=> (C.waits || []).some(w => w.live() && !w.busy());
  const sync = ()=>{ if(!C.alive()) return false;
    const waiting = waits();
    state.speakerLive = !state.slideDone && !state.locked && (!C.seq || waiting);
    state.seqTalk = !!C.seq && !waiting && !state.slideDone;
    pvChipPaint(); return true; };
  /* (round 30) for setPlaying: is this page waiting for the child right now (a line just over) - then its speaker comes back at
     once; and the chip repainted then, not at the next tick */
  state.pvWaiting = ()=> C.alive() && !state.slideDone && !state.locked && waits(); state.pvSync = sync;
  sync(); const iv = setInterval(()=>{ if(!sync()) clearInterval(iv); }, 120);
}
/* (round 26 - File1 2026-12-14, the QA sheet's Sheet1 BUG_07: "There should be no ability to play the sound after answer is chosen") the
   answer is in: the speaker takes no tap from this very tap - the right digit on P1-P3 - not only at the next state check (pvReplay's
   sync, up to 0.12 s later). The page's own state keeps it so; this does it at once */
function pvSpeakerOff(){ state.speakerLive = false; pvChipPaint(); }
function pvChipPaint(){
  const chip = document.querySelector("#slideHost .tut-audio") || document.getElementById("audioChip"); if(!chip) return;
  chip.classList.toggle("chip-wait", state.speakerLive === false);
  if(state.seqTalk) chip.classList.add("playing");
  else if(!isPlaying) chip.classList.remove("playing");
}
/* two tables side by side, as far apart as they need to be (an 8-rod table is wider than a 3-rod one) */
function pvPair(TA, TB, cx, gap, minHalf){
  const half = Math.max(Math.max(TA.W, TB.W) / 2 + (gap || 34), minHalf || 0);
  return Promise.all([TA.move(cx - half - (TA.x + TA.W / 2), 0, 650), TB.move(cx + half - (TB.x + TB.W / 2), 0, 0)]);
}
/* the end screen's arrow: tappable (and glowing) once the celebration line has ended (user 2026-12-02) */
function pvEndReady(){ const eb = $("endBtn"); if(!eb || !eb.classList.contains("show") || eb.dataset.done === "1") return; eb.disabled = false; eb.classList.add("hint-glow"); }
function pvCelebrate(){ sfxCorrect(); try{ confettiCannon(); }catch(e){} setSwMood("happy"); }
/* the story screen of T1 (deck page 2): the two people's portraits over their blocks - Meera's 25, Aman's own 13 in grey -
   and the cards under them, 25 − 13 = ?. gR: the blocks of the answer (a group under the "?", not made yet) */
/* the story screen of T1 (and T2's end) - user 2026-10-23, after the reference picture: ONE ROW - Meera's portrait on the left,
   her 25 blocks beside her (the cubes a little apart), some space, then Aman's portrait with no blocks; the equation
   25 − 13 = ? under the row, in the middle. gB: the places beside Aman where blocks given to him stand (made, hidden). */
function pvStoryScene(sc, d, dy){
  dy = dy || 0;                                                 // (T2's ending stands dy higher - SME review 5)
  const K = PVK, AV = 124, MIDY = 318 + dy, BH = 190, BOT = MIDY + BH / 2, GAP = 6, EY = 452 + dy, EH = 72;   // (user 2026-10-23: up - the equation was on the next button)
  const XA = 400, XB = 830, BX = 150;                       // the two portraits' centres; their blocks BX to the right
  const [P0, P1] = d.people, diff = d.a - d.b;
  const S = { BOT, BH, diff, amanAt: { x: XB, y: MIDY } };
  S.pA = K.person(sc, P0.who, P0.name, XA, MIDY - AV / 2, AV); S.pB = K.person(sc, P1.who, P1.name, XB, MIDY - AV / 2, AV);
  S.gA = K.group(sc, d.a, XA + BX, BOT, BH, GAP).make();
  S.gB = K.group(sc, d.b, XB + BX, BOT, BH, GAP);
  S.gAm = S.gB.make(); S.gAm.all().forEach(x => x.style.visibility = "hidden");      // (Aman has no blocks of his own)
  S.cs = S.gA.cs;
  const E = K.equation(sc, d.a, d.b, 666, EY, EH, "−");
  S.E = E; S.cA = E.a; S.minus = E.op; S.cB = E.b; S.eqs = E.eq; S.cQ = E.q;
  S.parts = ()=> [S.pA, S.pB, ...S.gA.all(), S.cA, S.minus, S.cB, S.eqs, S.cQ];
  /* user 2026-10-23: when the VO says "मीरा" / "अमन" that child's portrait lights (a ring of light, a beat) */
  S.hl = who =>{ const e = who === P1.who ? S.pB : S.pA; if(!e) return; e.classList.remove("pv-person-hl"); void e.offsetWidth; e.classList.add("pv-person-hl"); };
  /* the card's name cues for a role, added to that role's own cues */
  S.names = (cues, role, list)=> (list || []).concat(((cues && cues.names) || {})[role] ? cues.names[role].map(([f, who])=> [f, ()=> S.hl(who)]) : []);
  return S;
}
const PVModules = {
  STORY_SUB: {
    /* deck page 2 / "Appear the first screen" - "कितने बचे?", in the sibling's STORY page: the two people's round
       portraits over their blocks and the number cards under them (its COL / sizes). Meera (the sibling's girl, Tara's art)
       has 25 blocks; on "उनमें से तेरह ब्लॉक्स मीरा ने अमन को दिए हैं।" Aman's 13 (1 rod + 3 cubes) come in under him, grey,
       and Meera keeps all her 25 in view (SME review 3); the cards follow the VO ("Sync the numbers and signs with the VO"): 25, − 13, = ?.
       mode "answer": the page as it was left; "…तो बचे 12।" lights Meera's blocks; on "अब इस डिब्बे में 12 आएगा।" a copy of
       them moves into the third column and the "?" becomes 12. data: { mode, a, b, people:[{who}, {who}], fill_at }.
       audio: a, b, ask, learn | a, b, c. */
    mount(host, slide){
      const d = slide.data, K = PVK, sc = K.scene(host), C = K.ctx(slide, sc);
      state.ownsAudio = true; setNavActive(false); pvReplay(C);
      const S = pvStoryScene(sc, d), { pA, pB, gA, cA, minus, cB, eqs, cQ } = S, CU = d.cues || {};
      const say = e =>{ e.classList.remove("pv-say"); void e.offsetWidth; e.classList.add("pv-say"); };
      S.parts().forEach(e => e.classList.add("pv-hide"));
      K.run(C, async ()=>{
        await C.wait(250);
        await C.cue("a", S.names(CU, "a", [[0.05, ()=>{ K.show(pA); gA.all().forEach((x, i)=> setTimeout(()=>{ if(C.alive()){ K.show(x); if(i % 3 === 0) PVSFX.appear(); } }, 120 + i * 55)); }],
                          [0.6, ()=>{ K.show(cA); sfxPop(); }]]));
        await C.cue("b", S.names(CU, "b", [[0.05, ()=>{ K.show(pB); sfxPop(); }], [0.72, ()=>{ K.show(minus); K.show(cB); sfxPop(); }]]));
        C.guard();
        await C.cue("ask", S.names(CU, "ask", [[0.15, ()=> K.show(eqs)], [0.6, ()=>{ K.show(cQ); cQ.classList.add("pulse"); }]]));
        const cl = CU.learn || { a: .3, b: .5, q: .8 };                      // (S02: the times measured from the clip)
        if(C.has("learn"))                                                   // (the second story page has no "learn" line - user 2026-10-27)
          await C.cue("learn", [[cl.a, ()=> say(cA)], [cl.b, ()=> say(cB)], [cl.q, ()=>{ cQ.classList.remove("pulse"); void cQ.offsetWidth; cQ.classList.add("pulse"); }]]);
        setNavActive(true);
      });
    }
  },
  PV_SUB_DEMO: {
    /* deck page 3 (+ page 3 folded in) - one table throughout (SME review 3): Swiftee's hand builds 25 with the + buttons
       (each pulses as its column is named); the table pops; then 25 − 13 in the same table: Swiftee takes 3 ones away
       (each pops out where it stands, a grey copy stays), the CHILD takes the ten (idle 3s: the hand); the columns beat as
       the VO names what is left; "= 12" beside the table; on "12 आएगा" it goes into the "?", the table goes and the
       equation grows into the card's middle. No glow anywhere - beats. data: { a, b, idle_ms, fill_at, cues }. */
    mount(host, slide){
      const d = slide.data, K = PVK, sc = K.scene(host), C = K.ctx(slide, sc), L = PV_LAY.tut, CU = d.cues || {};
      state.ownsAudio = true; setNavActive(false); setSwMood("teach"); pvReplay(C);
      const A = pvSplit(d.a), B = pvSplit(d.b), R = pvSplit(d.a - d.b);
      const prompt = host.closest(".tut-card").querySelector(".tut-prompt");
      const card = K.numCard(sc, d.a, L.cx, L.numY, L.numH);
      const TA = pvTable(sc, L, L.cx, L.tableY); TA.el.classList.add("pv-hide");
      const E = K.equation(sc, d.a, d.b, L.cx, L.eqY, L.eqH, "−"); E.el.classList.add("pv-hide");
      const say = e =>{ e.classList.remove("pv-say"); void e.offsetWidth; e.classList.add("pv-say"); };
      K.run(C, async ()=>{
        await C.wait(250);
        await C.cue("head", [[0.2, ()=> K.pop(card)]]);
        const src = K.sources(sc, TA, TA.y + TA.H + 14);
        await C.cue("intro", [[0.45, ()=>{ K.showTable(TA); src.show(); }]]);
        [src.t, src.o].forEach(g => g.classList.add("demo", "off"));
        const cd = CU.digits || { t: .3, o: .6 };
        await C.cue("digits", [[cd.t, ()=>{ K.lightDigit(card, "t", true, 1100); K.beat([src.t], 0); }],
                               [cd.o, ()=>{ K.lightDigit(card, "t", false); K.lightDigit(card, "o", true, 1100); K.beat([src.o], 0); }]]);
        await C.wait(200); K.lightDigit(card, "o", false);
        const H = K.hand(sc);
        await Promise.all([C.say("tens"), C.wait(700).then(()=> K.demoAdd(C, H, src.t, TA, A.t, "t"))]);
        await Promise.all([C.say("ones"), C.wait(700).then(()=> K.demoAdd(C, H, src.o, TA, A.o, "o"))]);
        H.off();
        await C.cue("built", [[0.15, ()=> K.popTable(TA)]]);
        GameBus.emit("pv_build_done", { slide_id: slide.id });
        /* the take-away, in the same table */
        src.fade(); card.classList.add("pv-gone"); prompt.classList.add("pv-gone");
        await C.wait(350);
        /* each part of 25 − 13 = ? comes in as it is said: 25 on "25", − on "में से", 13 on "13", = ? on "घटाते"; then the 13's
           tens / ones digits light on "1 दहाई" / "3 इकाई" */
        const eqP = [E.a, E.op, E.b, E.eq, E.q]; eqP.forEach(e => e.classList.add("pv-hide")); K.show(E.el);
        const inn = (...els)=>{ els.forEach(e => K.show(e)); sfxPop(); };
        const cs = CU.sub || { a: .12, op: .2, b: .3, q: .4, t: .62, o: .8 };
        await C.cue("sub", [[cs.a, ()=> inn(E.a)], [cs.op, ()=> inn(E.op)], [cs.b, ()=> inn(E.b)], [cs.q, ()=> inn(E.eq, E.q)],
                            [cs.t, ()=> K.lightDigit(E.b, "t", true, 1100)], [cs.o, ()=>{ K.lightDigit(E.b, "t", false); K.lightDigit(E.b, "o", true, 1100); }]]);
        eqP.forEach(e => K.show(e));
        K.lightDigit(E.b, "o", false);
        TA.rods.forEach(x => x.classList.add("pv-dim"));                       // "Tens are disabled"
        await C.say("rm_ones");                                               // SME review 5: then a count on each of her taps
        await K.demoRemove(C, H, TA, "o", B.o, null, j => C.sayNum(j + 1));
        H.off(); TA.rods.forEach(x => x.classList.remove("pv-dim"));
        await C.cue("ones_left", [[(CU.ones_left || { o: .8 }).o, ()=> K.beatCol(TA, "o")]]);
        await C.say("rm_tens");
        await K.removeChild(C, TA, { t: B.t, o: B.o }, { only: "t", idle: d.idle_ms || 3000, settle: 0, hand: true }); C.guard();
        await C.cue("tens_left", [[(CU.tens_left || { t: .8 }).t, ()=> K.beatCol(TA, "t")]]);
        const midY = TA.y + TA.head + TA.pad + TA.inH / 2;
        const eqS = K.add(sc, "div", "pv-op pv-sym pv-hide", "font-size:46px"); eqS.textContent = "="; K.setXY(eqS, TA.x + TA.W + 32, midY - 26);
        const tot = K.numCard(sc, d.a - d.b, TA.x + TA.W + 100, midY - 28, 56); tot.classList.add("pv-hide", "pv-total");
        TA.extra.push(eqS, tot);
        const ct = CU.total || { t: .5, o: .7, n: .85 };
        await C.cue("total", [[ct.t, ()=> K.beatCol(TA, "t")], [ct.o, ()=> K.beatCol(TA, "o")], [ct.n, ()=>{ K.show(eqS); K.show(tot); sfxPop(); }]]);
        H.el.remove();
        await C.wait(500);
        /* SME review 4: "at the end of T2 bring back the last visual from T1": the table and the equation go, T1's screen (the
           people, Meera's 25, Aman's 13 in grey, 25 − 13 = ?) comes back; "…तो बचे 12।" - the 12 come in under the "?";
           "अब इस डिब्बे में 12 आएगा।" - the "?" becomes 12; "यानी मीरा के पास कुल 12 ब्लॉक्स बचे।" - the 12 beat */
        const SD = (CARD.slides.find(x => x.type === "STORY_SUB") || {}).data;
        if(SD && C.has("story_a")){
          TA.fade(); E.el.classList.add("pv-gone"); PVSFX.move();
          await C.wait(550); C.guard();
          /* user 2026-10-23: the T1 row - Aman has no blocks; on "तेरह घटाए" 13 of Meera's 25 (1 rod, 3 cubes) go over to him
             (copies) and hers turn grey where they stand; on "बचे 12" her 12 left beat; "12 आएगा" fills the "?" */
          const S = pvStoryScene(sc, SD, -34), aman = S.gAm.all();
          const all = S.parts(); all.forEach(e => e.classList.add("pv-hide"));
          all.forEach((e, i)=> setTimeout(()=>{ if(C.alive()){ K.show(e); if(i % 4 === 0) PVSFX.appear(); } }, i * 30));
          await C.wait(all.length * 30 + 450); C.guard();
          const RR = pvSplit(d.a - d.b), BB = pvSplit(d.b);
          const rods = S.gA.all().filter(x => x._kind === "t"), cubes = S.gA.all().filter(x => x._kind === "o");
          const goR = rods.slice(rods.length - BB.t), goC = cubes.slice(cubes.length - BB.o);
          const kept = [...rods.slice(0, rods.length - BB.t), ...cubes.slice(0, cubes.length - BB.o)];
          const toA = { t: aman.filter(x => x._kind === "t"), o: aman.filter(x => x._kind === "o") };
          /* (user 2026-10-23: they do not leave her 25 - a copy of each goes to Aman, and hers turns grey where it stands, so
             it reads as "taken out of the 25") */
          const give = ()=>{ PVSFX.move();
            [...goR.map((x, j)=> [x, toA.t[j]]), ...goC.map((x, j)=> [x, toA.o[j]])].forEach(([x, to], n)=>
              K.wait(n * 90).then(()=>{ if(!to || !C.alive()) return; const c = K.block(sc, x._kind, x._x, x._y, x._kind === "t" ? S.BH : S.cs);
                x.classList.add("pv-taken");
                /* SME review 5: each goes into Aman's picture and is gone (he holds no blocks on the screen) */
                const at = S.amanAt;
                K.glide(c, { x: at.x - c._w / 2, y: at.y - c._h / 2 }, 650, true).then(()=>{
                  c.animate([{ scale: "1", opacity: 1 }, { scale: ".2", opacity: 0 }], { duration: 260, easing: "ease-in" }).onfinish = ()=> c.remove();
                  if(n === 0 || n === goR.length + goC.length - 1) K.beat([S.pB], 0); }); })); };
          const cy = CU.story || { a: .25, b: .45, n: .78, c: .55 };
          await C.cue("story_a", [[cy.a, ()=>{ say(S.cA); K.beat(S.gA.all(), 25); }], [cy.b, ()=>{ say(S.cB); give(); }],
                                  [cy.n, ()=> K.beat(kept, 60)]]);
          await C.cue("story_b", [[0.12, ()=> S.cQ.classList.add("pulse")],
                                  [d.fill_at || 0.5, ()=>{ S.cQ.classList.remove("pulse"); S.cQ.innerHTML = K.numHTML(d.a - d.b); S.cQ.classList.add("filled"); K.pop(S.cQ); sfxCorrect(); }]]);
          C.guard(); try{ confettiCannon(); }catch(e){} setSwMood("happy");
          if(C.has("story_c")) await C.cue("story_c", S.names(CU, "story_c", [[cy.c, ()=>{ K.beat(kept, 60); say(S.cQ); }]]));
        }
        await C.wait(600);
        setNavActive(true);
      });
    }
  },
  PV_REGROUP_DEMO: {
    /* S02 deck pages 3 and 4 - subtraction WITH regrouping, in one table (as S01's T2). data.demo true (page 3, 25 − 6): Swiftee's
       hand builds 25; "5 इकाई में से 6 इकाई नहीं घटाई जा सकती…"; on "हम 1 दहाई को यहाँ लाएँगे" a rod moves into the इकाई
       column and on "तोड़ेंगे" it opens into ten cubes (15 इकाई); Swiftee takes 6 away, counting; "= 19" beside the table; then
       the first screen comes back (deck: "Appear the first screen") and 19 lands in its "?" on "19 आएगा".
       data.demo false (page 4, 30 − 17): 30 − 17 = ? is asked first; the CHILD builds 30 (the + of the rods; the ones' + is off -
       0 ones); the ten opens with the VO as above; the child takes 7 ones (each counted) and 1 ten (idle 3s: the hand);
       "…यानी 13" fills the equation's "?". Beats, no glow. data: { a, b, demo, idle_ms, cues }. */
    mount(host, slide){
      const d = slide.data, K = PVK, sc = K.scene(host), C = K.ctx(slide, sc), CU = d.cues || {};
      const L = PV_LAY.tut;                                      // (pages 3 and 4 laid out alike - user 2026-10-27)
      state.ownsAudio = true; setNavActive(false); setSwMood("teach"); pvReplay(C);
      const A = pvSplit(d.a), B = pvSplit(d.b), R = pvSplit(d.a - d.b), diff = d.a - d.b;
      const prompt = host.closest(".tut-card").querySelector(".tut-prompt");
      const card = K.numCard(sc, d.a, L.cx, L.numY, L.numH);
      if(audioFor(slide, "sub0")) card.classList.add("pv-hide");   // page 4 opens on the question: the card hidden from the first frame (it flashed - user 2026-10-27)
      const TA = pvTable(sc, L, L.cx, L.tableY); TA.el.classList.add("pv-hide");
      const E = K.equation(sc, d.a, d.b, L.cx, L.eqY, L.eqH, "−"); E.el.classList.add("pv-hide");
      const eqP = [E.a, E.op, E.b, E.eq, E.q];
      const say = e =>{ e.classList.remove("pv-say"); void e.offsetWidth; e.classList.add("pv-say"); };
      const inn = (...els)=>{ els.forEach(e => K.show(e)); sfxPop(); };
      const bT = ()=> K.beatCol(TA, "t"), bO = ()=> K.beatCol(TA, "o");
      /* each part of "a − b = ?" in as it is said (S01's T2): a, − on "में से", b, "= ?" on "घटाते" */
      const eqIn = async role =>{ eqP.forEach(e => e.classList.add("pv-hide")); K.show(E.el);
        const cs = CU[role] || { a: .12, op: .2, b: .3, q: .4 };
        await C.cue(role, [[cs.a, ()=> inn(E.a)], [cs.op, ()=> inn(E.op)], [cs.b, ()=> inn(E.b)], [cs.q, ()=> inn(E.eq, E.q)],
                           [cs.o, ()=> K.lightDigit(E.b, "o", true, 1100)]]);
        eqP.forEach(e => K.show(e)); K.lightDigit(E.b, "o", false); };
      K.run(C, async ()=>{
        await C.wait(250);
        const H = K.hand(sc);
        if(C.has("sub0")){ card.classList.add("pv-hide"); await eqIn("sub0"); await C.wait(300); }   // page 4: the question first
        else K.pop(card);                                                       // page 3: "On screen, only 25 is shown"
        const src = K.sources(sc, TA, TA.y + TA.H + 14), ci = CU.intro || { n: .5 };
        await C.cue("intro", [[0.05, ()=>{ if(!E.el.classList.contains("pv-hide")){ E.el.classList.add("pv-hide"); card.classList.remove("pv-hide"); K.pop(card); } }],
                              [Math.max(.45, ci.n), ()=>{ K.showTable(TA); src.show(); }]]);
        if(d.demo) [src.t, src.o].forEach(g => g.classList.add("demo", "off"));
        const cd = CU.digits || { t: .3, o: .6 };
        await C.cue("digits", [[cd.t, ()=>{ K.lightDigit(card, "t", true, 1100); K.beat([src.t], 0); }],
                               [cd.o, ()=>{ K.lightDigit(card, "t", false); K.lightDigit(card, "o", true, 1100); K.beat([src.o], 0); }]]);
        await C.wait(200); K.lightDigit(card, "o", false);
        if(d.demo){
          await Promise.all([C.say("tens"), C.wait(700).then(()=> K.demoAdd(C, H, src.t, TA, A.t, "t"))]);
          await Promise.all([C.say("ones"), C.wait(700).then(()=> K.demoAdd(C, H, src.o, TA, A.o, "o"))]);
          H.off();
        } else {
          await C.say("tens");                                                  // "आप दहाई के ब्लॉक्स बनाइए।" - the child taps the rods' + three times
          await K.childBuild(C, TA, d.a, src); C.guard();
        }
        await C.cue("built", [[0.15, ()=> K.popTable(TA)]]);
        GameBus.emit("pv_build_done", { slide_id: slide.id });
        src.fade(); card.classList.add("pv-gone"); prompt.classList.add("pv-gone");
        await C.wait(350);
        await eqIn("sub");
        /* "5 इकाई में से 6 इकाई नहीं घटाई जा सकती…": the 5 of 25 lights on "5 इकाई", the 6 on "6 इकाई"; both stay lit through the
           line (user 2026-10-27) */
        if(C.has("cant")){ const c = CU.cant || { o: .05, b: .25 };
          await C.cue("cant", [[c.o, ()=>{ K.lightDigit(E.a, "o", true, 1100); bO(); }], [c.b, ()=> K.lightDigit(E.b, "o", true, 1100)]]);
          K.lightDigit(E.a, "o", false); K.lightDigit(E.b, "o", false); }
        /* the ten: brought in on "हम 1 दहाई को यहाँ लाएँगे", opened on "तोड़ेंगे" */
        const co = CU.open || { bring: .3, split: .55 };
        let opening = null;
        await C.cue("open", [[co.o, bO], [co.bring, ()=>{ opening = K.bringTen(C, TA); }],
                             [co.split, ()=>{ opening = (opening || K.bringTen(C, TA)).then(()=> C.alive() && K.splitTen(C, TA)); }]]);
        if(opening) await opening; C.guard();
        if(TA.laneRod) await K.splitTen(C, TA);
        if(C.has("ones_now")) await C.cue("ones_now", [[(CU.ones_now || { o: .5 }).o, bO]]);
        if(d.demo){
          await C.say("rm_ones");                                               // "अब इसमें से 6 इकाई को हटाते हैं," - then her count
          await K.demoRemove(C, H, TA, "o", B.o, null, j => C.sayNum(j + 1));
          H.off();
        } else {
          await C.cue("rm_ones", [[0.4, bO]]);
          await K.removeChild(C, TA, { t: 0, o: B.o }, { only: "o", count: true, settle: 0, idle: d.idle_ms || 3000, hand: true }); C.guard();
        }
        K.ring(TA, false);
        await C.cue("ones_left", [[(CU.ones_left || { o: .8 }).o, bO]]);
        if(C.has("tens_note")) await C.cue("tens_note", [[(CU.tens_note || { t: .7 }).t, bT]]);
        if(C.has("both_left")){ const c = CU.both_left || { t: .4, o: .7 }; await C.cue("both_left", [[c.t, bT], [c.o, bO]]); }
        if(C.has("rm_tens")){
          await C.cue("rm_tens", [[(CU.rm_tens || { t: .7 }).t, bT]]);
          await K.removeChild(C, TA, { t: B.t, o: B.o }, { only: "t", idle: d.idle_ms || 3000, settle: 0, hand: true }); C.guard();
          await C.cue("tens_left", [[(CU.tens_left || { t: .8 }).t, bT]]);
        }
        H.el.remove();
        const ct = CU.total || { t: .5, o: .7, n: .85 };
        if(d.demo){
          /* "= 19" beside the table (S01's T2) */
          const midY = TA.y + TA.head + TA.pad + TA.inH / 2;
          const eqS = K.add(sc, "div", "pv-op pv-sym pv-hide", "font-size:46px"); eqS.textContent = "="; K.setXY(eqS, TA.x + TA.W + 32, midY - 26);
          const tot = K.numCard(sc, diff, TA.x + TA.W + 100, midY - 28, 56); tot.classList.add("pv-hide", "pv-total");
          TA.extra.push(eqS, tot);
          await C.cue("total", [[ct.t, bT], [ct.o, bO], [ct.n, ()=>{ K.show(eqS); K.show(tot); sfxPop(); }]]);
        } else {
          /* page 4's last mockup: "30 − 17 = 13" over the table */
          await C.cue("total", [[ct.t, bT], [ct.o, bO], [ct.n, ()=>{ E.fill(diff); sfxCorrect(); }]]);
          C.guard(); if(!C.has("story_a")){ try{ confettiCannon(); }catch(e){} setSwMood("happy"); }   // (with the story ending the confetti comes with its "?")
        }
        await C.wait(500);
        /* page 3's end - "Appear the first screen", as File6's T2 ends (user 2026-10-27): the table and the equation go, T1's
           story row comes back (Madhav, his 25, Aanya with none, 25 − 6 = ?). "…पच्चीस में से छः घटाए…" - his 25 beat; on "छः"
           one of his rods opens into ten cubes (he has only 5 ones), then 6 of them go into Aanya's picture and his turn grey;
           "बचे 19" - his 19 left beat; "अब इस डिब्बे में 19 आएगा।" - the "?" becomes 19; "यानी माधव के पास कुल 19 ब्लॉक्स बचे।"
           Page 4 ends the same way (user 2026-10-27): the second story row (Madhav's 30, Pari), 17 go to Pari, 13 in the "?". */
        const SD = (CARD.slides.find(x => x.type === "STORY_SUB" && x.data.a === d.a && x.data.b === d.b) || {}).data;   // (the story page of the same numbers)
        if(SD && C.has("story_a")){
          TA.fade(); E.el.classList.add("pv-gone"); PVSFX.move();
          await C.wait(550); C.guard();
          const S = pvStoryScene(sc, SD, -34), all = S.parts();
          all.forEach(e => e.classList.add("pv-hide"));
          all.forEach((e, i)=> setTimeout(()=>{ if(C.alive()){ K.show(e); if(i % 4 === 0) PVSFX.appear(); } }, i * 30));
          await C.wait(all.length * 30 + 450); C.guard();
          const G = S.gA, BB = pvSplit(d.b);
          /* her rod opens: the rod goes (a sparkle), ten cubes come out of it and take their places beside her own five */
          const openRod = async ()=>{
            const rod = G.rods.pop(); if(!rod) return;
            const LO = G.layout(G.rods.length, G.cubes.length + 10), cs = S.cs, cH = cs * K.CUBE.ar;
            K.sparkles(C, rod._x + rod._w / 2, rod._y + rod._h / 2, 10); PVSFX.magic();
            rod.classList.add("pv-gone"); setTimeout(()=> rod.remove(), 450);
            const ten = []; for(let j = 0; j < 10; j++) ten.push(K.block(sc, "o", rod._x + (rod._w - cs) / 2, rod._y + j * (rod._h - cH) / 9, cs));
            G.rods.forEach((r, j)=> K.glide(r, LO.rod(j), 560, false));
            G.cubes.forEach((c, i)=> K.glide(c, LO.cube(i), 560, false));
            const n0 = G.cubes.length; G.cubes.push(...ten);
            await Promise.all(ten.map((c, j)=> K.wait(j * 40).then(()=> K.glide(c, LO.cube(n0 + j), 600, true))));
            K.knock(); };
          let kept = [];
          /* (File6: a copy of each goes to the one on the right - into the picture and gone - and the giver's turn grey where they stand) */
          const give = async ()=>{
            const goR = G.rods.slice(G.rods.length - BB.t), goC = G.cubes.slice(G.cubes.length - BB.o);
            kept = [...G.rods.slice(0, G.rods.length - BB.t), ...G.cubes.slice(0, G.cubes.length - BB.o)];
            PVSFX.move(); const at = S.amanAt;
            await Promise.all([...goR, ...goC].map((x, n)=> K.wait(n * 90).then(()=>{ if(!C.alive()) return;
              const c = K.block(sc, x._kind, x._x, x._y, x._kind === "t" ? S.BH : S.cs); x.classList.add("pv-taken");
              return K.glide(c, { x: at.x - c._w / 2, y: at.y - c._h / 2 }, 650, true).then(()=>{
                c.animate([{ scale: "1", opacity: 1 }, { scale: ".2", opacity: 0 }], { duration: 260, easing: "ease-in" }).onfinish = ()=> c.remove();
                if(n === 0 || n === goR.length + goC.length - 1) K.beat([S.pB], 0); }); }))); };
          let giving = null;
          const cy = CU.story || { a: .25, b: .45, n: .78, fill: .5, c: .6 };
          await C.cue("story_a", S.names(CU, "story_a", [[cy.a, ()=>{ say(S.cA); K.beat(S.gA.all(), 25); }],
                                  [cy.b, ()=>{ say(S.cB); giving = (A.o < B.o ? openRod() : Promise.resolve()).then(()=> C.alive() && give()); }],
                                  [cy.n, ()=>{ (giving || Promise.resolve()).then(()=>{ if(C.alive()) K.beat(kept, 60); }); }]]));
          if(giving) await giving; C.guard();
          await C.cue("story_b", [[0.12, ()=> S.cQ.classList.add("pulse")],
                                  [cy.fill, ()=>{ S.cQ.classList.remove("pulse"); S.cQ.innerHTML = K.numHTML(diff); S.cQ.classList.add("filled"); K.pop(S.cQ); sfxCorrect(); }]]);
          C.guard(); try{ confettiCannon(); }catch(e){} setSwMood("happy");
          if(C.has("story_c")) await C.cue("story_c", S.names(CU, "story_c", [[cy.c, ()=>{ K.beat(kept, 60); say(S.cQ); }]]));
        }
        await C.wait(600);
        setNavActive(true);
      });
    }
  },
  PV_SUB: {
    /* deck pages 7-11 - "संख्याएँ घटाइए।", "a − b = ?": the child BUILDS a with the -/+ buttons (or it is given: data.build
       false, the heads counting), TAKES b away (ones first; the help ladder of removeChild), the blocks left move into
       the answer table (data.right_table), then answers: "fill" (the answer comes by itself into the "?"), "mcq"
       (three cards) or "numpad". The answer's ladder (user 2026-10-16): 1 recount (the answer table's tens, then ones
       light as they are named), 2 h2 ("a में से b घटाने पर ..." - a, then b light), 3 the column digits under the blocks,
       then the reveal (the right card glows / the right keys light one by one, the rest locked; G2: + the hand). The
       options come in a new order each time. data.ones_first: the tens stay locked until the ones are taken (practice).
       After the right answer: correct, then eq (in sync).
       data: { a, b, answer, options, build, steps, right_table }. audio: prompt, build, sub, remove | rm_ones + rm_tens,
       ask, try_again, reveal, correct, eq + rm_ones_more, rm_ones_less, rm_tens_more, rm_guide. */
    mount(host, slide){
      const d = slide.data, K = PVK, sc = K.scene(host), C = K.ctx(slide, sc), L = PV_LAY.main, PAD = d.answer === "numpad" ? pvPadPage(sc, L, d) : null;
      state.ownsAudio = true; state.locked = false; setNavActive(false); $("navBtn").style.display = "none"; setSwMood("point"); pvReplay(C);
      const A = pvSplit(d.a), B = pvSplit(d.b), diff = d.a - d.b, R = pvSplit(diff);
      const E = PAD ? PAD.E : K.equation(sc, d.a, d.b, L.cx, L.eqY, L.eqH, "−");
      const TA = PAD ? PAD.T : pvTable(sc, L, L.cx, L.tableY), TB = null;     // one table throughout (SME review 3)
      const GAP = 26, ansY = d.answer === "numpad" ? L.tableY + TA.H + GAP - 13 : L.tableY + TA.H + GAP;   // the pad stands 13px above its y
      const AT = ()=> TB || TA;                                            // the table that holds the answer
      const say = e =>{ e.classList.remove("pv-say"); void e.offsetWidth; e.classList.add("pv-say"); };
      const CU = d.cues || {}, EQS = CU.eqs || {};
      const lightT = T => K.beatCol(T, "t"), lightO = T => K.beatCol(T, "o");          // beats, no glow (SME review 3)
      const recount = async ()=>{ const T = AT(), c = CU.recount || { t: .22, o: .46 };
        await C.cue("recount", [[c.t, ()=> lightT(T)], [c.o, ()=> lightO(T)]]);
      };
      /* 6) "79 में से 34 घटाने पर, 4 दहाई और 5 इकाई बचती हैं।": 79, 34 light; then the tens and the ones that are left */
      const sayH2 = async ()=>{ const T = AT(), c = CU.h2 || { a: .06, b: .27, t: .55, o: .75 };
        await C.cue("h2", [[c.a, ()=> say(E.a)], [c.b, ()=> say(E.b)], [c.t, ()=> lightT(T)], [c.o, ()=> lightO(T)]]); };
      /* 4, 7) the digits stand under the table, clear of its edge */
      /* the digits under the table; the answer below moves down to make room for them (shift) */
      const digitsUnder = async shift =>{ if(slide.phase === "practice") return;   // P1-P5: no digits under the table (user 2026-10-26)
        if(shift) shift(36); const g = AT().digits(R.t, R.o);   /* 36: clear of the digits by 10px */ [g.t, g.o].forEach(e => K.setXY(e, e._x, e._y + 28)); await C.wait(800); };
      const down = els => dy => els.forEach(e => K.glide(e, { x: e._x, y: e._y + dy }, 420, false));
      async function finale(fillNow){
        if(fillNow) await C.cue("correct", [[0.88, ()=> E.fill(diff)]]); else await C.say("correct");
        if(C.has("eq")) await K.eqSync(C, E, "eq");
      }
      K.run(C, async ()=>{
        if(!d.build){ await TA.fill(d.a, 70); K.popTable(TA); }
        await C.wait(250);
        await C.cue("prompt", [[0.1, ()=> K.pop(E.a)], [0.45, ()=> K.pop(E.b)]]);
        if(d.build){
          const src = K.sources(sc, TA, TA.y + TA.H + 14), cb = CU.build || { t: .62, o: .82 };
          /* "…जिसमें 3 दहाई और 4 इकाई होते हैं": the rod + pops on "3 दहाई", the cube + on "4 इकाई" (SME review 3) */
          await C.cue("build", [[0.12, ()=> src.show()], [cb.t, ()=>{ K.lightDigit(E.a, "t", true, 1100); K.beat([src.t], 0); }],
                                [cb.o, ()=>{ K.lightDigit(E.a, "t", false); K.lightDigit(E.a, "o", true, 1100); K.beat([src.o], 0); }]]);
          K.lightDigit(E.a, "o", false);
          await K.childBuild(C, TA, d.a, src); C.guard();
          GameBus.emit("pv_build_done", { slide_id: slide.id });
          src.fade(); await C.wait(300); K.popTable(TA);
        }
        const to = K.centre(E.b, sc);
        let cfg = { to, settle: 1100, onesFirst: true, sayStep: !d.steps };   // (every page: only the ones can be tapped until they are done - SME review 4)
        if(C.has("sub")){ const c = CU.sub || { b: .05, t: .6, o: .82 };
          await C.cue("sub", [...(c.this != null ? [[c.this, ()=> K.hlTable(TA)]] : []), [c.b, ()=> K.pop(E.b)],
                              [c.t, ()=> K.lightDigit(E.b, "t", true, 1100)], [c.o, ()=>{ K.lightDigit(E.b, "t", false); K.lightDigit(E.b, "o", true, 1100); }]]); }
        K.lightDigit(E.b, "o", false);
        const sweepO = ()=> K.beatCol(TA, "o"), sweepT = ()=> K.beatCol(TA, "t");
        /* S02 - the ones are too few: the child opens a ten first (taps a rod: it comes into the इकाई column and opens into
           ten cubes). G1 says why ("2 इकाई में से 7 इकाई नहीं घटाई जा सकती। तो आप 1 दहाई को यहाँ लाइए।") and what it became */
        if(A.o < B.o){
          if(C.has("regroup")){ const c = CU.regroup || {}; await C.cue("regroup", [[c.o, sweepO], [c.t, sweepT]]); }
          await K.openChild(C, TA, {}); C.guard();
          if(C.has("opened")) await C.say("opened");
          if(C.has("ones_now")) await C.cue("ones_now", [[(CU.ones_now || { o: .5 }).o, sweepO]]);
        }
        if(d.count) cfg.count = true;                                          // "1, 2, 3, ..." on each one taken (deck pages 5-7)
        if(d.steps){ await C.cue("rm_ones", CU.rm_ones ? [[CU.rm_ones.o, sweepO]] : []);
          if(B.o === 0 && C.has("zero")) await C.say("zero");                // SME review 5: "शून्य यानी कुछ नहीं।"
          cfg.onOnes = async ()=>{ if(TA._ring) K.ring(TA, false);
            if(C.has("ones_left")) await C.cue("ones_left", [[(CU.ones_left || { o: .8 }).o, sweepO]]);
            await C.cue("rm_tens", CU.rm_tens ? [[CU.rm_tens.t, sweepT]] : []); }; }
        else if(C.has("remove")) await C.cue("remove", CU.remove ? [[CU.remove.o, sweepO], [CU.remove.t, sweepT]] : []);
        const wrongMoves = await K.removeChild(C, TA, { t: B.t, o: B.o }, cfg); C.guard();
        state.removeWrongs = wrongMoves;
        await C.wait(300);                                                     // (the blocks that are left stay where they are)
        if(d.answer === "fill"){
          recordResult(slide, wrongMoves === 0);
          pvCelebrate();
          await finale(true);
          await C.wait(400); completeSlide(wrongMoves === 0); return;
        }
        if(d.answer === "mcq"){
          await K.mcq(C, { options: d.options, answer: diff, y: ansY, reask: "ask",
            onReady: M =>{ M.open(); C.say("ask").then(()=> M.ready(), ()=>{}); },
            onRight: o => K.flyToQ(C, o, E),
            sayCorrect: EQS.correct ? ()=> K.eqSyncAt(C, E, "correct", EQS.correct, EQS) : null,
            after: ()=> C.has("eq") ? (EQS.eq ? K.eqSyncAt(C, E, "eq", EQS.eq) : K.eqSync(C, E, "eq")) : null,
            ladder: async (n, M)=>{ if(n === 1) await recount(); else if(n === 2) await sayH2();
              else { await digitsUnder(dy => M.moveTo(ansY + dy)); M.lock(); if(d.reveal_hand) setTimeout(()=>{ if(C.alive()) placeNudge(M.right); }, 300); await C.say("reveal"); } } });
          return;
        }
        await K.numpad(C, { answer: diff, x: L.cx, y: ansY, reask: "ask", target: E.q, padAt: PAD.padAt,
          onReady: P =>{ P.hide(true); C.cue("ask", [[0.55, ()=>{ P.hide(false); P.open(); }]]).then(()=> P.ready(), ()=>{}); },
          onRight: ()=> E.fill(diff),
          ladder: async (n, P)=>{ if(n === 1) await recount(); else if(n === 2) await sayH2();
            else { await digitsUnder(); P.guideKeys(); await C.say("reveal"); } } });
      });
    }
  },
  MENTAL_SUB: {
    /* deck pages 13 and 15 - only "a − b = ?" and the answer: three cards (data.answer "mcq") or the number pad
       ("numpad": the sibling's keypad layout, pvPadPage - the child types into the "?", user 2026-10-22). The ladder (user 2026-10-16/17):
       1 "संख्याओं में से पहले इकाई घटाइए, फिर दहाई घटाइए।" - the ones digits light on "इकाई", the tens digits on "दहाई";
       2 the blocks, told by "a में से b घटाने पर, x दहाई और y इकाई बचती हैं।": on "a" a's blocks light, on "b" b is taken away
       (ones, then tens - grey copies, each flying to b), on "x दहाई" / "y इकाई" the tens / ones left light; the table stays
       (its heads count what is left); 3 the column digits under the table, then the right answer is shown (+ the reveal).
       data: { a, b, answer, options, cues }. audio: prompt, order, h2, reveal, correct. */
    mount(host, slide){
      const d = slide.data, K = PVK, sc = K.scene(host), C = K.ctx(slide, sc), CU = d.cues || {};
      state.ownsAudio = true; state.locked = false; setNavActive(false); $("navBtn").style.display = "none"; setSwMood("point"); pvReplay(C);
      const diff = d.a - d.b, pad = d.answer === "numpad", A = pvSplit(d.a), B = pvSplit(d.b), R = pvSplit(diff);
      const L = PV_LAY.main, PAD = pad ? pvPadPage(sc, L, d, true) : null;    // the keypad page: the sibling's layout (its table hidden till the 2nd help)
      const GAP = 26, Y0 = 452;                                                // the cards' first place
      /* the table of the 2nd help: a number pad under its box needs a shorter table (90 = nine rods) */
      const TY = L.tableY;
      const E = PAD ? PAD.E : K.equation(sc, d.a, d.b, L.cx, 282, L.eqH, "−"); if(!PAD) E.el.classList.add("big");
      const say = e =>{ e.classList.remove("pv-say"); void e.offsetWidth; e.classList.add("pv-say"); };
      const order = async ()=>{ const c = CU.order || { o: .36, t: .68 };
        await C.cue("order", [[c.o, ()=>{ K.lightDigit(E.a, "o", true, 1100); K.lightDigit(E.b, "o", true, 1100); }],
                              [c.t, ()=>{ K.lightDigit(E.a, "o", false); K.lightDigit(E.b, "o", false); K.lightDigit(E.a, "t", true, 1100); K.lightDigit(E.b, "t", true, 1100); }]]);
        K.lightDigit(E.a, "t", false); K.lightDigit(E.b, "t", false); };
      let T = null;
      /* the blocks: the answer hidden, the equation up, a's blocks, then the line - b taken away as it is said */
      async function blocks(hide, moveTo){
        if(T) return;
        hide(true);
        if(PAD) T = PAD.T;
        else { E.el.classList.remove("big"); await K.glide(E.el, { x: L.cx, y: L.eqY }, 500, false); C.guard(); T = pvTable(sc, L, L.cx, TY); }
        K.showTable(T); await C.wait(250);
        await T.fill(d.a, 90); C.guard(); K.popTable(T); await C.wait(300);
        let taking = null;
        /* S02: the ones are too few - a ten is opened first (the deck's help tables: "7 दहाई | 14 इकाई"), then b is taken */
        const takeAll = async ()=>{ if(A.o < B.o){ await K.openTen(C, T); await K.wait(250); }
          const take = [];
          for(const [k, n] of [["o", B.o], ["t", B.t]]){ const l = K.left(T, k); for(let j = 0; j < n; j++) take.push(l[l.length - 1 - j]); }
          for(const x of take){ K.takeAway(C, x); await K.wait(320); }
          if(T._ring) K.ring(T, false); };
        const c = CU.h2 || { a: .06, b: .27, t: .55, o: .75 };
        await C.cue("h2", [[c.a, ()=>{ say(E.a); K.popTable(T); }], [c.b, ()=>{ say(E.b); taking = takeAll(); }],
                           [c.t, ()=> K.beatCol(T, "t")], [c.o, ()=> K.beatCol(T, "o")]]);
        if(taking) await taking; C.guard();
        await C.wait(300);
        moveTo(TY + T.H + GAP); hide(false);                        // the box / the cards GAP under the table
      }
      /* the digits under the table, clear of its edge */
      const digitsUnder = async shift =>{ if(slide.phase === "practice") return;   // P1-P5: no digits under the table (user 2026-10-26)
        if(shift) shift(26); const g = T.digits(R.t, R.o); [g.t, g.o].forEach(e => K.setXY(e, e._x, e._y + 28)); await C.wait(800); };
      let optY = Y0;
      K.run(C, async ()=>{
        await C.wait(300);
        if(!pad){
          await K.mcq(C, { options: d.options, answer: diff, y: Y0, reask: "prompt",
            onReady: M =>{ M.open(); C.say("prompt").then(()=> M.ready(), ()=>{}); },
            onRight: o => K.flyToQ(C, o, E),
            sayCorrect: (CU.eqs || {}).correct ? ()=> K.eqSyncAt(C, E, "correct", CU.eqs.correct, CU.eqs) : null,
            ladder: async (n, M)=>{
              if(n === 1) await order();
              else if(n === 2) await blocks(on => M.hide(on), y =>{ optY = y; M.moveTo(y); });
              else { await blocks(on => M.hide(on), y =>{ optY = y; M.moveTo(y); }); await digitsUnder(dy => M.moveTo(optY + dy + 10)); M.lock(); await C.say("reveal"); }
            } });
          return;
        }
        await K.numpad(C, { answer: diff, x: L.cx, y: Y0, reask: "prompt", target: E.q, padAt: PAD.padAt,
          onReady: P =>{
            P.hide(true); C.cue("prompt", [[0.6, ()=>{ P.hide(false); P.open(); }]]).then(()=> P.ready(), ()=>{}); },
          onRight: ()=> E.fill(diff),
          ladder: async (n, P)=>{
            const moveTo = ()=>{};                                        // (the "?" and the pad stay where they are)
            if(n === 1) await order();
            else if(n === 2) await blocks(on => P.hide(on), moveTo);
            else { await blocks(on => P.hide(on), moveTo); await digitsUnder(); P.guideKeys(); await C.say("reveal"); }
          } });
      });
    }
  },
  STORY_ADD: {
    /* MTG2A01_L03_S03 deck pages 2 and 4 - "कुल कितने ब्लॉक्स?": Akash and Moni (round portraits, their names) with their blocks
       and, at the right, the sum written one under the other. mode "ask" (page 2): the portraits light on their names, the
       blocks come in on "ये सारे ब्लॉक्स", 23 on "23", + 14 on "14", the line on "कुल". mode "sum" (page 4): "23 जोड़ 14 बराबर 37" -
       23 and Akash, +, 14 and Moni, then on "बराबर" a copy of each of their blocks flies down into one pile (theirs turn grey)
       and on "37" the card fills; "आकाश और मोनी के पास कुल मिलाकर 37 ब्लॉक्स हैं।" - the names, the pile, the 37.
       data: { mode, a, b, people:[{who, name}, ...], cues }. audio: a, b, ask | eq, tot. */
    mount(host, slide){
      const d = slide.data, K = PVK, sc = K.scene(host), C = K.ctx(slide, sc), CU = d.cues || {};
      state.ownsAudio = true; setNavActive(false); setSwMood("teach"); pvReplay(C);
      const sum = d.mode === "sum", s = d.a + d.b, [P0, P1] = d.people;
      /* (the taller card: bigger kids and blocks - lead review 2026-12-03) the scene's y is the card's (stage y + 68 on this card) */
      const Y = sum ? [188, 403, 618] : [198, 418, 613], AV = sum ? 150 : 150, BH = sum ? 172 : 180, PX = 377, GX = 597, CX = 927;   /* (centred in the card - user 2026-12-03) */   // (T3's kids and blocks bigger - user 2026-10-29)
      const person = (p, y)=>{ const e = K.person(sc, p.who, "", PX, y - AV / 2, AV); e.classList.add("pv-tag"); return e; };   // (no names on T1 / T3 - user 2026-10-29)
      const pA = person(P0, Y[0]), pB = person(P1, Y[1]);
      const gA = K.group(sc, d.a, GX, Y[0] + BH / 2, BH, 4).make(), gB = K.group(sc, d.b, GX, Y[1] + BH / 2, BH, 4).make();
      /* the written sum close together (user 2026-10-29 "reduce the space between 23 and 14"), centred on the rows */
      const CH = 96, W = K.vcards(sc, d.a, d.b, CX, Y, CH);                    // (each number on its row of blocks; the answer on the third - lead review 2026-12-03)
      /* a name said: that child's portrait lights (and comes in, the first time) */
      const hl = who =>{ const e = who === P1.who ? pB : pA; if(e.classList.contains("pv-hide")){ K.show(e); sfxPop(); }
        e.classList.remove("pv-person-hl"); void e.offsetWidth; e.classList.add("pv-person-hl"); };
      const names = (role, list)=> (list || []).concat(((CU.names || {})[role] || []).map(([f, who])=> [f, ()=> hl(who)]));
      const drop = g => g.all().forEach((x, i)=> setTimeout(()=>{ if(C.alive()){ K.show(x); if(i % 3 === 0) PVSFX.appear(); } }, i * 60));
      [pA, pB, ...gA.all(), ...gB.all(), ...W.all()].forEach(e => e.classList.add("pv-hide"));
      K.run(C, async ()=>{
        await C.wait(250);
        if(!sum){
          await C.cue("a", names("a", [[(CU.a || { bld: .5 }).bld, ()=>{ [pA, pB].forEach(e =>{ if(e.classList.contains("pv-hide")) K.show(e); });
                                         drop(gA); setTimeout(()=> C.alive() && drop(gB), 300); }]]));
          const cb = CU.b || { a: .2, b: .7 };
          await C.cue("b", names("b", [[cb.a, ()=>{ K.show(W.a); sfxPop(); K.beat(gA.all(), 30); K.sayEl(W.a); }],
                                       [cb.b, ()=>{ K.show(W.b); sfxPop(); K.beat(gB.all(), 30); K.sayEl(W.b); }]]));
          /* "…दोनों के पास मिलाकर…": the "+" on "दोनों", the line and the two empty boxes on "मिलाकर" (user 2026-10-29) */
          const ca = CU.ask || { p: .4, q: .55 };
          await C.cue("ask", [[ca.p, ()=>{ K.show(W.plus); sfxPop(); }],
                              [ca.q, ()=>{ K.show(W.line); K.show(W.q); sfxPop(); K.beat([...gA.all(), ...gB.all()], 25); }]]);
          setNavActive(true); return;
        }
        /* page 4: the pile of the two together under them (made, hidden; each piece shown as its copy lands) */
        const gS = K.group(sc, s, GX, Y[2] + BH / 2, BH, 4).make(); gS.all().forEach(e => e.classList.add("pv-hide"));
        const fly = ()=>{ PVSFX.move();
          const src = { t: [...gA.rods, ...gB.rods], o: [...gA.cubes, ...gB.cubes] }, dst = { t: gS.rods, o: gS.cubes };
          ["t", "o"].forEach(k => src[k].forEach((x, i)=> K.wait(i * 70 + (k === "o" ? 160 : 0)).then(()=>{ if(!C.alive()) return;
            const to = dst[k][i], c = K.block(sc, k, x._x, x._y, k === "t" ? BH : gS.cs); c.style.zIndex = 30; x.classList.add("pv-taken");
            K.glide(c, { x: to._x, y: to._y }, 620, true).then(()=>{ c.remove(); to.classList.remove("pv-hide"); K.knock(); }); }))); };
        const ce = CU.eq || { a: .1, op: .3, b: .45, eq: .65, n: .85 };
        await C.cue("eq", [[ce.a, ()=>{ K.show(pA); gA.all().forEach(x => K.show(x)); K.show(W.a); sfxPop(); K.sayEl(W.a); }],
                           [ce.op, ()=>{ K.show(W.plus); }],
                           [ce.b, ()=>{ K.show(pB); gB.all().forEach(x => K.show(x)); K.show(W.b); sfxPop(); K.sayEl(W.b); }],
                           [ce.eq, ()=>{ K.show(W.line); K.show(W.q); fly(); }],
                           [ce.n, ()=>{ W.fill(s); sfxCorrect(); K.sayEl(W.q); }]]);
        await C.wait(500);
        try{ confettiCannon(); }catch(e){} setSwMood("happy");
        await C.cue("tot", names("tot", [[(CU.tot || { n: .7 }).n, ()=>{ K.beat(gS.all(), 30); K.sayEl(W.q); }]]));
        setNavActive(true);
      });
    }
  },
  PV_ADD_DEMO: {
    /* deck page 3 - "आइए, 23 और 14 को जोड़ते हैं।" in the stacked table: Swiftee's hand taps the first row - the table comes in
       with it and the 23 beside it, its digits lit as the VO names them; she builds 23 with the + buttons (under the table, where
       the sum row will be); the second row and + 14 come in; the CHILD builds 14 (the tens + first, then the ones +); the
       buttons go and the sum row shows; the child moves the ones down (the tens dimmed), then the tens - each tapped block
       flies into the sum row and leaves its grey copy; the lines light the blocks and the 37 in sync. data: { a, b }. */
    mount(host, slide){
      const d = slide.data, K = PVK, sc = K.scene(host), C = K.ctx(slide, sc), CU = d.cues || {}, L = PV_ADD_LAY.tut;
      state.ownsAudio = true; setNavActive(false); setSwMood("teach"); pvReplay(C);
      const A = pvSplit(d.a), B = pvSplit(d.b);
      /* the table stays centred on MID (user 2026-10-29): it starts in the middle with its first row and moves up as each row
         is added below it - the written sum and the + buttons move with it */
      const MID = L.y + (L.head + 3 * L.rowH) / 2, topFor = n => Math.round(MID - (L.head + n * L.rowH) / 2);
      const V = K.vtable(sc, Object.assign({}, L, { y: topFor(1) })), [R0, R1, S] = V.rows; V.el.classList.add("pv-hide"); V.show(1);
      const W = K.vcards(sc, d.a, d.b, L.cardX, pvAddYs(V), L.cardH); W.all().forEach(e => e.classList.add("pv-hide"));
      let src = null;
      const grow = n =>{ const dy = topFor(n) - V.y; V.show(n);
        if(src && src.bar.isConnected) K.glide(src.bar, { x: src.bar._x, y: topFor(n) + L.head + n * L.rowH + 16 }, 600, false);   // (the + buttons stay under the table)
        return Promise.all([V.moveBy(dy, 600), W.place(L.cardX, pvAddYs(V), L.cardH, 600)]); };
      const digits = (card, role)=>{ const c = CU[role] || { t: .4, o: .7 };
        return C.cue(role, [[c.t, ()=>{ card.classList.remove("pv-lit"); K.lightDigit(card, "t", true, 1100); K.beatHead(V, "t"); }], [c.o, ()=>{ K.lightDigit(card, "t", false); K.lightDigit(card, "o", true, 1100); K.beatHead(V, "o"); }]]
          .concat(c.n != null ? [[c.n, ()=> K.sayEl(card)]] : []))   // (the number, off as its digits are named - SME 2026-12-01)
          .then(()=>{ K.lightDigit(card, "o", false); }); };
      K.run(C, async ()=>{
        await C.wait(250);
        await C.say("head");
        await C.say("intro");
        const H = K.hand(sc);
        /* the table comes in, then 23 beside it (no hand tapping where no table is yet - user 2026-10-29) */
        K.show(V.el); V.lightRow(0); PVSFX.appear(); await C.wait(300); K.show(W.a); sfxPop();
        await digits(W.a, "r1");
        src = K.sources(sc, { x: V.x, W: V.W, G: V.G }, V.y + V.head + V.rowH + 16);
        src.show(); [src.t, src.o].forEach(g => g.classList.add("demo", "off"));
        const dg = (role, k)=> CU[role] ? C.cue(role, [[CU[role][k], ()=> K.lightDigit(W.a, k, true, 1100)]]) : C.say(role);   // (SME 2026-12-01)
        await Promise.all([dg("tens", "t"), C.wait(600).then(()=> K.demoAdd(C, H, src.t, R0, A.t, "t"))]);
        await Promise.all([dg("ones", "o"), C.wait(600).then(()=> K.demoAdd(C, H, src.o, R0, A.o, "o"))]);
        H.off(); V.lightRow(0, false); src.show(false);                       // (user 2026-11-20, lead review as File6: the + buttons only while blocks are added)
        await grow(2); C.guard(); V.lightRow(1); K.show(W.b); sfxPop();
        await digits(W.b, "r2");
        [src.t, src.o].forEach(g => g.classList.remove("demo", "off", "pv-done"));
        src.show(); await (CU.build ? C.cue("build", [[CU.build.n, ()=> K.sayEl(W.b)]]) : C.say("build"));   // (the + buttons back for the child's build; the 14 lit - SME 2026-12-01)
        await K.childBuild(C, R1, d.b, src); C.guard();
        GameBus.emit("pv_build_done", { slide_id: slide.id });
        V.lightRow(1, false);
        /* "अब दोनों संख्याओं को जोड़ते हैं।": the + buttons go, the "+" comes in on "दोनों", the sum row with the line and the two
           empty boxes on "जोड़ते" (user 2026-10-29) */
        const cg = CU.go || { p: .45, s: .75 };
        await C.cue("go", [[0.3, ()=>{ src.fade(); }], [cg.p, ()=>{ K.show(W.plus); sfxPop(); }],
                           [cg.s, ()=>{ grow(3).then(()=>{ if(C.alive()){ K.show(W.line); K.show(W.q); sfxPop(); } }); }]]);
        await C.wait(650); C.guard();
        await C.say("o_add"); await K.moveKind(C, V, "o");
        await pvAddSumLine(C, V, W, "o", "o_sum");
        await C.say("t_add"); await K.moveKind(C, V, "t");
        await pvAddSumLine(C, V, W, "t", "t_sum");
        await pvAddTotal(C, V, W);
        H.el.remove();
        pvCelebrate();
        await pvAddSay(C, W, "done");
        await C.wait(500);
        setNavActive(true);
      });
    }
  },
  PV_ADD: {
    /* deck pages 6-8 (+ slide 9) - "संख्याएँ जोड़िए।", the stacked table with the written sum beside it.
       data.build (page 6, 34 + 25): Swiftee's hand taps a row, the child builds that number with the + buttons (the tens first);
       then the child moves the ones, then the tens; the lines light the blocks and the 59 in sync; the completion line.
       Else the two numbers come in built, block by block; "42 और 35 को जोड़िए।" - the child moves the ones, then the tens (idle
       7s: they pulse); the heading becomes data.prompt2; answer "mcq": "बहुत बढ़िया! अब सही जोड़ चुनिए।" - the sum row moves to
       the middle (the first two rows go) and three cards come under it; "numpad": an answer box under the table (the hand on
       it), the keypad on a tap; the answer flies into the "?". Help: 1 h1, 2 h2 (the blocks beat as named), 3 the right card lit /
       the right keys in turn. data: { a, b, build, answer, options, prompt2, cues }. */
    mount(host, slide){
      const d = slide.data, K = PVK, sc = K.scene(host), C = K.ctx(slide, sc), CU = d.cues || {}, L = PV_ADD_LAY.big, s = d.a + d.b;
      state.ownsAudio = true; state.locked = false; setNavActive(false); $("navBtn").style.display = "none"; setSwMood("point"); pvReplay(C);
      const A = pvSplit(d.a), B = pvSplit(d.b);
      /* (user 2026-12-03: "when adding the blocks the table should get little smaller to adjust the plus buttons and after adding
         all the blocks, the table size gets increase … blocks become tapable") G1: the table - G2-G4's size - and its written sum
         in a layer shown at sB while the + buttons stand under it: room for them and for the hand under the "+"; then full size */
      const Z = d.build || d.answer === "numpad" ? K.zoomLayer(sc, L.cx, L.y) : null, zs = Z ? Z.el : sc;   // (G4 too - user 2026-12-03)
      const V = K.vtable(zs, L), [R0, R1, S] = V.rows; V.show(3);
      const W = K.vcards(zs, d.a, d.b, L.cardX, pvAddYs(V), L.cardH);
      const barH = Math.round(Math.round(V.G * .45) * K.ROD.ar + 24), sB = Math.min(1, (748 - 86 - (barH + 56) / 2 - 10 - V.y) / V.H);
      if(Z && d.build) Z.to(sB, 0);                                         // (G1 only - G4's layer starts full size)
      const h2 = ()=>{ const c = CU.h2 || { t: .45, o: .7 }; return C.cue("h2", [[c.t, ()=> K.beatCol(S, "t")], [c.o, ()=> K.beatCol(S, "o")]]); };
      W.plus.classList.add("pv-hide");          // the "+" comes in when the VO says to add them (user 2026-10-29)
      const plusIn = ()=>{ K.show(W.plus); sfxPop(); };
      K.run(C, async ()=>{
        if(d.build){
          await C.wait(300);
          await C.say("intro");
          for(const [R, n, role] of [[R0, d.a, "r1"], [R1, d.b, "r2"]]){
            /* "[Auto tap on the row]" - the row lights by itself, no hand on the table (user 2026-10-29); then the child
               builds it - the tens + pulsing first */
            await C.wait(250); V.lightRow(R.r); PVSFX.tap();
            const src = K.sources(sc, { x: V.x, W: V.W, G: V.G }, V.y + V.H * sB + 10);   // (shown only for the build - user 2026-11-20, lead review as File6; under the smaller table - 2026-12-03)
            const card = R.r ? W.b : W.a, c = CU[role] || { t: .2, o: .4 };
            const off = ()=> K.lightDigit(card, "o", false);                  // (SME 2026-10-30: off as "…4 इकाई हैं।" ends, not with the clip)
            await C.cue(role, [[c.t, ()=>{ K.lightDigit(card, "t", true, 1100); K.beatHead(V, "t"); }], [c.o, ()=>{ K.lightDigit(card, "t", false); K.lightDigit(card, "o", true, 1100); K.beatHead(V, "o"); }]]
              .concat(c.x ? [[c.x, off]] : [])
              .concat(c.n != null ? [[c.n, ()=> K.sayEl(card)], [c.t, ()=> card.classList.remove("pv-lit")]] : [])   // (the 34, off as its digits are named - SME 2026-12-01)
              .concat(c.m != null ? [[c.m, ()=> K.sayEl(card)]] : []));
            K.lightDigit(card, "o", false);
            src.show(); await C.wait(400);                                     // (the + buttons only now, to add the blocks)
            await K.childBuild(C, R, n, src); C.guard();
            src.fade(); V.lightRow(R.r, false); await C.wait(300);
          }
          GameBus.emit("pv_build_done", { slide_id: slide.id });
          PVSFX.move(); await Z.to(1, 650); C.guard();                          // (both built: the table grows to its full size - user 2026-12-03)
          await C.cue("go", [[(CU.go || { p: .45 }).p, plusIn]]);
          await C.say("o_add"); await K.moveKind(C, V, "o");
          await pvAddSumLine(C, V, W, "o", "o_sum");
          await C.say("t_add"); await K.moveKind(C, V, "t");
          await pvAddSumLine(C, V, W, "t", "t_sum");
          await pvAddTotal(C, V, W);
          recordResult(slide, true); pvCelebrate();
          await pvAddSay(C, W, "correct");
          await C.wait(500); completeSlide(true); return;
        }
        /* the numbers built one by one, each card with its row */
        [W.a, W.b].forEach(e => e.classList.add("pv-hide"));
        await C.wait(200);
        K.show(W.a); await R0.fill(d.a, 80); K.popTable(R0);
        K.show(W.b); await R1.fill(d.b, 80); K.popTable(R1);
        await C.wait(250);
        const cpr = CU.prompt || { p: .45 };                                  // "42 और 35 को जोड़िए।": the "+" on "जोड़िए"; 42, 35 lit (SME 2026-12-01)
        await C.cue("prompt", [[cpr.p, plusIn]].concat(cpr.a != null ? [[cpr.a, ()=> K.sayEl(W.a)], [cpr.b, ()=> K.sayEl(W.b)]] : []));
        if(d.answer === "numpad"){ await typeCols(); return; }
        await K.moveKind(C, V, "o");
        await K.moveKind(C, V, "t");
        GameBus.emit("pv_merge_done", { slide_id: slide.id });
        $("promptText").textContent = d.prompt2; K.pop(document.querySelector(".prompt-band"));
        if(d.answer === "mcq"){
          const asking = C.say("ask");
          await K.soloSum(C, V, W, 560, 244, true);
          await K.mcq(C, { options: d.options, answer: s, y: 244 + L.head + L.rowH + 46, reask: "reask",
            onReady: M =>{ M.open(); asking.then(()=> M.ready(), ()=>{}); },
            onRight: o => K.flyToQ(C, o, W),
            sayCorrect: ()=> pvAddSay(C, W, "correct"),
            ladder: async (n, M)=>{ if(n === 1){ await C.say("h1"); M.reask = "h1"; } else if(n === 2){ await h2(); M.reask = h2; }
              else { M.lock(); await pvReveal(C, M); M.reask = ()=> pvReveal(C, M); } } });   // ("सही जोड़ वाली संख्या यह है।" - SME 2026-10-30; the hand on "यह है" - 2026-12-01)
          return;
        }
      });
      /* G4 (SME 2026-10-30): each column typed as soon as its blocks are down - the ones, then the tens. The hand on that
         column's box of the "?" and "अब इस डिब्बे पर टैप करके इसमें कुल इकाई की संख्या टाइप करिए।" (again after 7s); a tap
         opens the keypad. Wrong: 1 the box wiggles, "कुल इकाई फिर से गिनिए।"; 2 it wiggles, "कुल 8 इकाई हैं, तो सही संख्या यह
         है।" and only the right key works. Then the completion line. */
      async function typeCols(){
        let wrong = 0; const all = W.q._boxes, S2 = pvSplit(s);
        for(const kind of ["o", "t"]){
          await K.moveKind(C, V, kind);
          /* the keypad's room, once - as the first keypad comes (the ones tapped): the table + sum slide left, 0.9x, centred with it;
             they stay so for the tens (user 2026-12-03) */
          if(Z.s === 1){ PVSFX.move(); await Z.move(-163, 8, .9, 600); C.guard(); }
          if(kind === "o"){ $("promptText").textContent = d.prompt2; K.pop(document.querySelector(".prompt-band")); }
          const box = W.q.querySelector(kind === "t" ? ".pv-dt" : ".pv-do"), v = S2[kind];
          W.q._boxes = ()=> [box]; W.q.dataset.want = v;                     // (the keypad types into this box only; data-want: the automated play-through)
          wrong += await K.numpad(C, { answer: v, x: W.cx, y: 0, reask: "type_" + kind, target: W.q, padAt: { x: 899, y: 238 }, keep: true, quiet: true, split: true,
            onReady: P =>{ const cb = (CU["type_" + kind] || {}).box;         // (lead review 2026-11-27: File6's keypad, opening by itself after the line)
              (cb != null ? C.cue("type_" + kind, [[cb, ()=> placeNudge(box)]]) : C.say("type_" + kind)).then(()=> P.ready(), ()=>{}); },   // (the hand on "डिब्बे" - SME 2026-12-01)
            onRight: ()=>{ W.q.classList.remove("pv-typein", "open", "ok", "pv-split"); box.classList.remove("pv-cur", "pv-okc", "pv-pl-done"); W.fillDigit(kind, v); },
            sayCorrect: ()=> Promise.resolve(),
            ladder: async (n, P)=>{ if(n === 1){ await C.say("again_" + kind); P.reask = "again_" + kind; } else { P.guideKeys(); P.reask = "is_" + kind; await C.say("is_" + kind); } } }) || 0;
          C.guard(); sc.querySelectorAll(".pv-pad").forEach(e => e.remove());
        }
        W.q._boxes = all; delete W.q.dataset.want;
        GameBus.emit("pv_merge_done", { slide_id: slide.id });
        C.late = wrong > 0; state.locked = true;
        recordResult(slide, wrong === 0); pvCelebrate();
        await pvAddSay(C, W, "correct");
        await C.wait(500); completeSlide(wrong === 0);
      }
    }
  },
  MENTAL_ADD: {
    /* deck pages 9-11 - only the sum, written one under the other (61 / + 20 / ?), and the answer: three cards under it, or
       typed into the "?" (the keypad at the right, opened by a tap on the "?"; idle 7s: the hand on it). Help:
       1 "ध्यान से देखिए— 1 इकाई और 0 इकाई; 6 दहाई और 2 दहाई…" - the ones digits, then the tens digits light as they are named;
       2 the numbers in blocks on the stacked table's first two rows, the cards moving beside them; "ब्लॉक्स को गिनिए…";
       3 cards: the blocks move into the sum row (the cards hidden meanwhile), the first two rows go, the cards come back
       under it with only the right one lit; keypad: the right keys light in turn. data: { a, b, answer, options, cues }. */
    mount(host, slide){
      const d = slide.data, K = PVK, sc = K.scene(host), C = K.ctx(slide, sc), CU = d.cues || {}, L = PV_ADD_LAY.main, s = d.a + d.b;
      const pick = d.answer === "mcq";
      state.ownsAudio = true; state.locked = false; setNavActive(false); $("navBtn").style.display = "none"; setSwMood("point"); pvReplay(C);
      const BIG = { cx: 666, ys: [222, 330, 452], h: 92 };                 // (P2/P3 too: the sum in the middle until the keypad comes - SME 2026-11-05)
      const PAD = { x: 700, y: 164 }, PAD_BY_TABLE_X = 985;               // (the keypad beside the sum; beside the table once it comes)
      /* the keypad's top row (1 2 3) level with the answer's boxes (SME 2026-11-05 "align it better with the answer box"; user
         2026-11-06 "move it more down, so its top row sits level with the sum box (or slightly upwards)") - P.place keeps it
         on the screen, so where it would run off the bottom it stops a little higher */
      const padTo = (P, x, ms)=> P.place(x, W.ys[2] - P.rowY("2"), ms);   // (P.place: kept below the band, on the screen)
      const W = K.vcards(sc, d.a, d.b, BIG.cx, BIG.ys, BIG.h);
      const h1 = async ()=>{ const c = CU.h1 || { ao: .2, bo: .35, at: .55, bt: .7 };
        await C.cue("h1", [[c.ao, ()=> K.lightDigit(W.a, "o", true, 1100)], [c.bo, ()=> K.lightDigit(W.b, "o", true, 1100)],
                           [c.at, ()=>{ K.lightDigit(W.a, "o", false); K.lightDigit(W.b, "o", false); K.lightDigit(W.a, "t", true, 1100); }], [c.bt, ()=> K.lightDigit(W.b, "t", true, 1100)]]);
        K.lightDigit(W.a, "t", false); K.lightDigit(W.b, "t", false); };
      let V = null;
      /* 2nd help (SME 2026-10-30 "animation of addition", as File6/File7 - user 2026-11-02): the stacked table at the left,
         the written sum glides beside its rows; a's and b's blocks; the sum row comes and the blocks move down into it (the
         ones, then the tens); then only that row stays (the first two go, the written sum beside it) and the sum's digits
         come under its columns; "ब्लॉक्स को गिनिए…". Resolves with the y just under those digits (P1: the cards go there) */
      async function blocks(hide){
        if(V) return V.below; hide(true);
        const cx = pick ? L.cx + 100 : 430;                                  // (P1: centred - user 2026-12-03)
        V = K.vtable(sc, Object.assign({}, L, { cx }, pick ? { rowH: 112, G: 16 } : {})); V.el.classList.add("pv-hide"); V.el.style.height = PVK.px(V.head + 2 * V.rowH);
        await W.place(pick ? L.cardX + 50 + 100 : 830, pvAddYs(V), L.cardH, 520); C.guard();   // (+100: centred - user 2026-12-03)   // (P1: a little right of the table - user 2026-10-29)
        K.showTable({ el: V.el }); V.show(2); await C.wait(250);
        await V.rows[0].fill(d.a, 80); K.popTable(V.rows[0]); await V.rows[1].fill(d.b, 80); K.popTable(V.rows[1]); C.guard();
        await C.wait(300); V.show(3); PVSFX.move(); await C.wait(450);
        await K.autoMove(C, V); C.guard();
        const ty = pick ? 272 : 262;                                          // (the written sum above clear of the heading)
        await K.soloSum(C, V, W, cx, ty, true); C.guard();
        /* (lead review 2026-11-27: "sirf animation aana chahiye … below the table number nahi likha aana chahiye") no digit
           badges under the columns any more (they were File6/File7's - user 2026-11-02) */
        const S = V.rows[2];
        V.below = S.y + V.rowH + 28;
        if(pick) V.below = (await K.growSolo(C, V, 1.4, 740)) + 28;           // (P1: bigger, into the empty room - the written sum stays)
        else {
          /* (user 2026-12-03, the screenshot) the table ~613 wide; its right edge 24 before the line (which starts 117 left of the
             answer's middle SX), the keypad 39 after it (49 right of SX) - the whole centred; the table's and the keypad's tops on the line */
          const ys = [190, 276, 380], h = 66, lineY = ys[2] - h / 2 - 20, s = 613 / V.W, Wt = V.W * s;
          const L0 = Math.round((1333 - (Wt + 141 + 95 + 316)) / 2), SX = Math.round(L0 + Wt + 141);
          await W.place(SX, ys, h, 520); C.guard();
          await K.moveSolo(C, V, L0, lineY, s);
          V.qTop = lineY; V.padX = SX + 95;
        }
        await C.say("h2");
        return V.below;
      }
      K.run(C, async ()=>{
        await C.wait(300);
        if(pick){
          const Y0 = 540;
          await K.mcq(C, { options: d.options, answer: s, y: Y0, reask: "reask",
            onReady: M =>{ M.open(); C.say("prompt").then(()=> M.ready(), ()=>{}); },
            onRight: o => K.flyToQ(C, o, W),
            sayCorrect: ()=> pvAddSay(C, W, "correct"),
            ladder: async (n, M)=>{
              if(n === 1){ await h1(); M.reask = h1; }                               // (idle: the last help's line, its digits lit again - SME 2026-12-01)
              else if(n === 2){ M.moveTo(await blocks(on => M.hide(on))); M.hide(false); M.reask = "h2"; }   // (under the table)
              else { M.lock(); await pvReveal(C, M); M.reask = ()=> pvReveal(C, M); } } });   // (WA3: the others off, "सही संख्या यह है।" - SME 2026-10-30; the hand on "यह है" - 2026-12-01)
          return;
        }
        await K.numpad(C, { answer: s, x: BIG.cx, y: 600, reask: "reask", target: W.q, padAt: PAD, split: true,   // (File6's keypad, opening by itself - lead review 2026-11-27)
          onReady: P =>{ P.hide(true);
            /* (user 2026-11-20, lead review as File6: "highlight the question's numbers") "76 और 22 को जोड़िए…" lights 76, then 22 - each 1.1s as it is said */
            const cp = CU.prompt || {}, lit = e =>{ [W.a, W.b].forEach(x => x.classList.remove("pv-lit")); e.classList.add("pv-lit"); K.beat([e], 0);
              clearTimeout(e._litT); e._litT = setTimeout(()=> e.classList.remove("pv-lit"), 1100); };
            const at = [cp.a != null ? [cp.a, ()=> lit(W.a)] : null, cp.b != null ? [cp.b, ()=> lit(W.b)] : null].filter(Boolean);
            (at.length ? C.cue("prompt", at) : C.say("prompt")).then(()=>{ P.hide(false); P.ready(); }, ()=>{}); },
          onOpen: P =>{ if(V) return; W.place(475, BIG.ys, BIG.h, 450); padTo(P, PAD.x - 45); },   // (centred together - user 2026-12-03)   // (the sum to the left, the keypad beside it)
          onRight: ()=> W.fill(s),
          sayCorrect: ()=> pvAddSay(C, W, "correct"),
          /* 2nd help: the keypad goes to the right first, so the sum never passes under it (user 2026-11-05: "the keypad is
             hiding the box where the number is written") */
          ladder: async (n, P)=>{ if(n === 1){ await h1(); P.reask = h1; } else if(n === 2){ await padTo(P, PAD_BY_TABLE_X, 450); await blocks(()=>{}); await P.place(V.padX, V.qTop, 520); P.reask = "h2"; }   // (the keypad's top level with the answer boxes - the sketch, 2026-12-03)
            else {
              /* WA3 (SME 2026-10-30; user 2026-11-02 "one by one"): only the right keys work, the ones first -
                 "कुल 8 इकाई हैं, तो सही संख्या यह है।"; once the ones key is typed, "कुल 9 दहाई हैं, …". Idle meanwhile:
                 "सही संख्या यह है।" */
              P.reask = "is_o"; P.guideKeys();                                  // (idle: the box's own line again - user 2026-12-01, it was «सही संख्या यह है।» alone)
              P.onGuide = g =>{ if(g === 1){ P.reask = "is_t"; C.say("is_t").catch(()=>{}); } };   // (user 2026-11-02: the tens line after the ones are typed - always)
              await C.say("is_o");
            } } });
      });
    }
  },
  ADD_GAME: {
    /* the review deck's page 17 (MTG2A01_L03_S03_review.pptx, user 2026-10-29) - Rumi & Rohan on a plain lawn, no Swiftee;
       2026-11-12: same SME maths and keypad rounds; a four-stop building journey,
       shared block artwork, camera orbit above the same table, earned creations and final gallery.
       four questions. 1 (25 + 12) and 2 (34 + 25) "make and add blocks": screen 1 the two behind a table, their blocks
       lying on it, "रूमी को 25 और रोहन को 12 ब्लॉक्स मिले हैं।" - then the camera rises and the table's top becomes the
       दहाई | इकाई board; Rumi walks in and the child makes her number with − / + and जाँचें, she walks off and Rohan
       walks in (1: "पहले रूमी के लिए 25 बनाइए।" / "शाबाश! अब रोहन के लिए 12 बनाइए।"; 2: its one line "…दोनों संख्याएँ
       बनाइए।"); "अब दोनों के ब्लॉक्स जोड़िए।" - the three-row board, the child taps the ones, then the tens down into the
       sum row (1: "पहले इकाइयाँ जोड़िए।", the digits go in by themselves; 2: the child then types them on the keypad);
       "शाबाश! 25 और 12 जोड़ने पर 37 मिले।". 3 (41 + 30) and 4 (62 + 17) "direct vertical addition + keypad" - see keypad().
       Wrong check while making: the wrong column's blocks wiggle and only its line is said ("इसमें इकाई कम है।"), its
       helping button pulsing; from the 2nd only that button works until it is right.
       data: { acts: [[a, b], ...], modes: ["blocks" | "blocks_type" | "keypad", ...], kids: [{who, name}, {who, name}], cues }.
       QA: ?dev=1's game menu (or ?slide=N&gm=2.total) starts at a question's part - see pvGameJump. */
    mount(host, slide){
      const d = slide.data, K = PVK, sc = K.scene(host), C = K.ctx(slide, sc), CU = d.cues || {};
      state.ownsAudio = true; state.locked = false; setNavActive(false); $("navBtn").style.display = "none"; pvReplay(C);
      const { px, add, setXY, glide, wait } = K, [KA, KB] = d.kids;
      sc.classList.add("gm");
      const view = overhead=>{sc.classList.toggle("gm-view-overhead",overhead);Screen.camera(overhead?1:0);};
      view(false);
      add(sc, "div", "gm-bg");
      const projects = ["ब्लॉक घर", "पुल", "मीनार", "किला"];
      /* the four things built (lead review 2026-11-27: the models' hundreds of bricks did not make sense for 20-30 blocks; user
         2026-11-27: "keep the current art (cube/block) but use the same number that was made … front view"): each is made of
         exactly its round's sum of the game's toy bricks (game-build-unit-*.svg, the cover castle's) - 37, 59, 71, 79 - seen
         straight from the front. A plan's rows go from the ground up: G a green brick, Y a gold one, . a gap. A round whose sum
         is not its plan's count (other numbers) gets a plain wall of that many bricks: rows of ten, then the ones */
      const PLANS = [
        ["GG..GG", "GG..GG", "GGGGGG", "G.GG.G", "GGGGGG", "YYYYYY", ".YYYY.", "..YYG."],                                   // घर 37
        ["GGG..GGG..GGG", "GGG..GGG..GGG", "GGGG.GGG.GGGG", "GGGGGGGGGGGGG", "YYYYYYYYYYYYY", "Y...Y...Y...Y"],                // पुल 59
        ["GG.GG", "GG.GG", "GGGGG", "GGGGG", "GG.GG", "GGGGG", "GG.GG", "GGGGG", "GG.GG", "GGGGG", "GG.GG", "GGGGG", "GG.GG", "GGGGG", "YYYYY", "Y.Y.Y"],   // मीनार 71
        ["GGGG...GGGG", "GGGG...GGGG", "GGGGG.GGGGG", "GGGGGGGGGGG", "GGGGGGGGGGG", "GGGY.Y.YGGG", "GGG.....GGG", "GGG.....GGG", "GGG.....GGG", "Y.Y.....Y.Y"]];   // किला 79
      const bricksIn = rows => rows.join("").replace(/[^GY]/g, "").length;
      const planFor = j =>{ const n = d.acts[j][0] + d.acts[j][1], P = PLANS[j];
        if(P && bricksIn(P) === n) return P;
        const rows = []; for(let t = 0; t < Math.floor(n / 10); t++) rows.push("GGGGGGGGGG"); if(n % 10) rows.push("Y".repeat(n % 10)); return rows; };
      /* the model of round j in a w x h room: .built resolves when it stands (animate: the bricks land one by one from the
         ground up, onBrick(count) as each lands); .n its bricks */
      const model = (parent, j, w, h, animate, onBrick)=>{
        const rows = planFor(j), R = rows.length, Cn = Math.max(...rows.map(r => r.length)), c = Math.min(w / Cn, h / (R + .1), 46), bh = c * 30 / 28;
        const el = add(parent, "div", "gm-model", "width:" + px(Cn * c) + ";height:" + px((R - 1) * c + bh));
        const bricks = [];
        rows.forEach((row, r)=> [...row].forEach((ch, k)=>{ if(ch !== "G" && ch !== "Y") return;
          bricks.push(add(el, "i", "gm-brick gm-brick-" + (ch === "G" ? "green" : "gold"), "left:" + px(k * c) + ";top:" + px((R - 1 - r) * c) + ";width:" + px(c) + ";height:" + px(bh))); }));
        el.n = bricks.length; el.setAttribute("aria-label", projects[j] + ": " + el.n);
        if(!animate || K.reduce()){ if(onBrick) onBrick(el.n); el.built = Promise.resolve(); return el; }
        const N = bricks.length, span = 3400;
        bricks.forEach((b, q)=>{ const at = 150 + span * q / Math.max(1, N - 1);
          b.animate([{ opacity: 0, translate: "0 -60px" }, { opacity: 1, offset: .12 }, { translate: "0 2px", offset: .75 }, { opacity: 1, translate: "0 0" }],
                    { duration: 450, delay: at, fill: "backwards", easing: "cubic-bezier(.2,.75,.3,1.15)" });
          if(onBrick) setTimeout(()=>{ if(el.isConnected && C.alive()) onBrick(q + 1); }, at + 380); });
        const stop = PVSFX.assemble(span + 600, ()=> C.alive() && el.isConnected);
        el.built = C.wait(span + 650).finally(stop);
        return el; };
      /* the strip at the top (lead review 2026-11-27: "yeh 1, 2, 3, 4 … hata dena … chote chote circles me wo object daal do jo ban
         rahe hain grey me"): the four things in small circles, grey until made; the one being made ringed */
      const journey = add(sc, "div", "gm-journey");
      journey.setAttribute("role", "status"); journey.setAttribute("aria-live", "polite");
      const stops = add(journey, "div", "gm-stops");
      const markers = d.acts.map((_, j)=>{ const e = add(stops, "span", "gm-stop"); model(e, j, 36, 36, false); return e; });
      const completed = new Set();
      const progress = current =>{
        markers.forEach((e, j)=>{ e.classList.toggle("done", completed.has(j)); e.classList.toggle("current", j === current && !completed.has(j));
          e.setAttribute("aria-label", projects[j] + (completed.has(j) ? " पूरा" : j === current ? " अभी बनाएँ" : " बाकी")); });
      };
      progress(0);
      /* «…ब्लॉक्स से कुछ चीज़ें बनानी हैं» (lead review 2026-11-27): the four pop and show their colours one after another, then go
         grey again */
      const lightStrip = ()=> markers.forEach((e, j)=> setTimeout(()=>{ if(!C.alive()) return; e.classList.add("lit"); K.pop(e); sfxPop();
        setTimeout(()=> e.classList.remove("lit"), 1900 - j * 180); }, j * 180));
      const continueFrom = async (parent, label)=>{
        const btn = put(add(parent, "button", "gm-reward-next")); btn.type = "button"; btn.setAttribute("aria-label", label);   // (the arrow alone, as the pages' next button - user 2026-11-30)
        let next = false; btn.onclick = ()=>{ next = true; PVSFX.tap(); btn.disabled = true; };
        btn.focus({ preventScroll: true });
        while(!next){ await C.wait(100); C.guard(); }
        btn.onclick = null;
      };
      const BX = 377, BY = 56, BW = 800, BH = 450;   /* (377: the make screen - kid + board - centred, user 2026-12-03; was 330) */                            // the board (user 2026-10-29: higher - room above the buttons)
      let screen = [];                                                        // what the current screen put up
      const put = e =>{ screen.push(e); return e; };
      const clear = async ()=>{ const old = screen; screen = []; old.forEach(e => e.classList.add("pv-gone")); await C.wait(420); old.forEach(e => e.remove()); };
      const drop = e =>{ if(!e) return; e.classList.add("pv-gone"); setTimeout(()=> e.remove(), 450); };
      const hop = e =>{ if(e && !K.reduce()) e.animate([{ translate: "0 0" }, { translate: "0 -22px", offset: .4 }, { translate: "0 0", offset: .7 }, { translate: "0 0" }], { duration: 620, iterations: 2, easing: "ease-out" }); };
      /* a wrong column's blocks wiggle (user 2026-10-29: the blocks, not the check button) */
      const wig = e =>{ if(e && !K.reduce()) e.animate([{ rotate: "0deg" }, { rotate: "-10deg" }, { rotate: "10deg" }, { rotate: "-7deg" }, { rotate: "7deg" }, { rotate: "0deg" }], { duration: 560, easing: "ease-in-out" }); };
      const kid = (k, x, y, h, pose, still)=>{
        if(sc.classList.contains("gm-view-overhead")){
          const e=put(add(sc,"div","gm-kid gm-guide")), image=add(e,"img");
          image.src=pvChar(k.who);image.alt=k.name;e._h=104;e._kid=k;
          setXY(e,x,y-h);if(!still)K.pop(e);return e;
        }
        const e = put(add(sc, "img", "gm-kid")); e.src = pvChar(k.who, pose || true) || pvChar(k.who); e.alt = ""; e.style.height = px(h); e._h = h;
        e._kid = k; setXY(e, x, y - h); if(!still) K.pop(e); return e; };
      /* a kid walks to x in side view (pvWalk); there the child turns to the front (its standing picture). Resolves there. */
      const walk = (e, x, ms)=> new Promise(r =>{ const dx = x - e._x, k = e._kid, S = k && k.side, src = k && pvChar(k.who, "side");
        if(e.classList.contains("gm-guide"))return r();
        if(K.reduce() || !S || !src){ setXY(e, x, e._y); return r(); }
        e.style.visibility = "hidden";
        pvWalk(sc, "gm-walk", src, S, e._h * S.h, e._x, e._y + e._h, dx, ms).then(()=>{ setXY(e, x, e._y); e.style.visibility = "";
          if(e.isConnected) e.animate([{ scale: ".5 1" }, { scale: "1 1" }], { duration: 220, easing: "ease-out" });   // (the turn to the front)
          r(); }); });
      /* the screen's own left / right edge in stage px (the lawn goes on beyond the stage on a wide screen - the kids come
         from out there: user 2026-10-30 "they should come from out of the screen") */
      const edge = side =>{ const r = $("stage").getBoundingClientRect(), k = r.width / 1333 || 1, vw = window.innerWidth || r.right;
        return side < 0 ? -r.left / k : 1333 + (vw - r.right) / k; };
      const pace = d => Math.max(900, Math.abs(d) / .34);                    // (a child's pace: ~340 px a second)
      const KX = 222, KF = 610, KH = 330;   /* (with the board - centred, user 2026-12-03) */                                     // the make screen's kid: x, feet, height
      const walkIn = async k =>{ if(sc.classList.contains("gm-view-overhead"))return kid(k,KX,KF,KH,true);
        const x0 = edge(-1) - KH * .45, e = kid(k, x0, KF, KH, true, true); await walk(e, KX, pace(KX - x0)); return e; };
      const badge = (k, n, x, y)=>{ const e = put(add(sc, "div", "gm-badge")); e.innerHTML = '<span>' + n + '</span>'; e.setAttribute("aria-label", k.name + " " + n); setXY(e, x, y); K.pop(e); return e; };   // (only the number, big - lead review 2026-11-27)
      /* a column of one kind of block, centred in its box (x0, y0, w, h); its blocks are scene elements */
      const col = (kind, x0, y0, w, h, G)=>{
        /* (user 2026-11-20: "the changes you did for ones block ... make the same change ... in the game part") the ones are CG
           wide - 1.3 x the rod's width - and og apart (were G wide, gp apart) */
        const rH = G * K.ROD.ar, CG = Math.round(G * 1.1), og = Math.max(9, Math.round(CG * .42)), cH = CG * K.CUBE.ar, rg = Math.max(5, G * .3), Q = { kind, list: [], G };
        Q.size = kind === "t" ? rH : CG;
        Q.at = (i, n)=>{ if(kind === "t") return { x: x0 + (w - (n * G + (n - 1) * rg)) / 2 + i * (G + rg), y: y0 + (h - rH) / 2 };
          const cols = Math.min(n, 5), rows = Math.ceil(n / 5), bw = cols * CG + (cols - 1) * og, bh = rows * cH + (rows - 1) * og;
          return { x: x0 + (w - bw) / 2 + (i % 5) * (CG + og), y: y0 + (h - bh) / 2 + Math.floor(i / 5) * (cH + og) }; };
        Q.lay = ms => Q.list.forEach((b, i)=> glide(b, Q.at(i, Q.list.length), ms == null ? 240 : ms, false));
        Q.add = quiet =>{ const n = Q.list.length + 1, p = Q.at(n - 1, n), b = put(K.block(sc, kind, p.x, p.y, Q.size));
          b.classList.add("gm-blk"); Q.list.push(b); K.pop(b); if(quiet !== true) PVSFX.appear(); Q.lay(240); return b; };
        Q.remove = ()=>{ const b = Q.list.pop(); if(!b) return; PVSFX.unpop(); drop(b); Q.lay(240); };
        Q.fill = async n =>{ for(let i = 0; i < n; i++){ Q.add(); await wait(70); } };
        Q.empty = ()=>{ Q.list.splice(0).forEach(drop); };
        return Q;
      };
      /* the wooden board: a frame, its दहाई | इकाई heads; label: a first column (the add board's pictures). still: no pop
         (it is the table's top, already there - its heads fade in) */
      const board = (x, y, w, h, label, still)=>{ const e = still && still.nodeType ? still : put(add(sc, "div", "gm-board", "width:" + px(w) + ";height:" + px(h))); setXY(e, x, y);
        const L = label || 0, cw = (w - 44 - L) / 2;
        e.innerHTML = '<div class="gm-in">' + (L ? '<div class="gm-hd gm-hd-l" style="width:' + px(L) + '"></div>' : "") +
          '<div class="gm-hd gm-hd-t" style="left:' + px(L) + ';width:' + px(cw) + '">दहाई</div><div class="gm-hd gm-hd-o" style="left:' + px(L + cw) + ';width:' + px(cw) + '">इकाई</div>' +
          '<i class="gm-vl" style="left:' + px(L + cw) + '"></i>' + (L ? '<i class="gm-vl" style="left:' + px(L) + '"></i>' : "") + '</div>';
        if(still){ if(!K.reduce()) [...e.querySelectorAll(".gm-hd, .gm-vl")].forEach(c => c.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 500, easing: "ease-out" })); }
        else K.pop(e);
        return { el: e, x0: x + 22 + L, y0: y + 22 + 54, cw, ih: h - 44 - 54, th: e.querySelector(".gm-hd-t"), oh: e.querySelector(".gm-hd-o") }; };
      /* − n + (deck: "Child uses + / −"); its column fills / empties with it. Z.only: only that button works (2nd wrong check) */
      const counter = (Q, x, y)=>{ const e = put(add(sc, "div", "gm-ctr off")); setXY(e, x, y);
        e.innerHTML = '<button class="gm-pm" type="button" aria-label="कम करें">−</button><span class="gm-n">0</span><button class="gm-pm" type="button" aria-label="बढ़ाएँ">+</button>';
        const [mi, pl] = e.querySelectorAll(".gm-pm"), n = e.querySelector(".gm-n"), Z = { el: e, Q, n, only: null };
        Z.btn = dir => dir > 0 ? pl : mi;
        Z.sync = ()=>{ n.textContent = String(Q.list.length); };
        Z.live = on =>{ e.classList.toggle("off", !on); };
        Z.guide = dir =>{ Z.only = dir; mi.classList.toggle("dis", dir > 0); pl.classList.toggle("dis", dir < 0); };   // (the other button disabled, not removed - user 2026-11-02)
        Z.unguide = ()=>{ Z.only = null; mi.classList.remove("dis"); pl.classList.remove("dis"); };
        const tap = dir =>{ if(e.classList.contains("off") || !C.alive()) return;
          if(Z.only != null && dir !== Z.only) return;
          if(dir > 0 ? Q.list.length >= 9 : !Q.list.length) return;
          stopNudge(); if(dir > 0){ PVSFX.plus(); Q.add(true); } else { PVSFX.tap(); Q.remove(); } Z.sync(); Z.onTap && Z.onTap(); };   // (+: Ananya's sound - 2026-12-03)
        pl.onclick = ()=> tap(1); mi.onclick = ()=> tap(-1);
        Z.reset = ()=>{ Q.empty(); Z.unguide(); Z.sync(); e.classList.remove("done"); };
        return Z; };
      const checkBtn = (x, y)=>{ const b = put(add(sc, "button", "gm-check off")); b.type = "button"; b.setAttribute("aria-label", "जाँचें");
        b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
        setXY(b, x, y); K.pop(b); return b; };
      let wrongs = 0;
      /* the child sets the counters and taps the tick until want. A wrong check: the wrong column's blocks wiggle (its number,
         when it has none). The 1st: "ध्यान से देखिए।" - the board stays as it is (lead review + SME 2026-11-27: no reset). From
         the 2nd: column by column, that column's line - "इसमें इकाई ज़्यादा है।" - and only its helping button shows (− or +);
         once the column is right its buttons go off (user 2026-10-29 / SME 2026-10-30). The tick is off while both columns
         are empty (lead review 2026-11-27, the whole game). Every pulse brings the hand (user 2026-11-27); led (activity 1's
         Rumi - "sikhaya nahi hai game kaise khelna hai"): from the start the hand and the pulse on the button to press next -
         the tens +, the ones +, then the tick. Resolves when right. */
      const solve = (ctrs, want, chk, led)=> new Promise(res =>{
        let n = 0, busy = false, fin = false, idleT = 0, at = 0;
        (C.waits = C.waits || []).push({ live: ()=> !fin, busy: ()=> busy });
        const need = i => Math.sign(want[i] - ctrs[i].Q.list.length);       // +1: too few, -1: too many
        const ok = ()=> ctrs.every((z, i)=> !need(i));
        const nudge = el =>{ K.repulse(el); placeNudge(el); };
        /* (SME 2026-12-01: "jo snkhya add karrhe hain using buttons, woi clickable ho … check button enable only when user add even
           one block of ones") one column at a time: only the tens counter works until the tens are made - it then locks - then
           only the ones counter; the ✓ once a ones block is down (at once for a number with no ones) */
        const last = ctrs.length - 1;
        const stage = ()=>{ while(at < last && !need(at)){ ctrs[at].live(false); ctrs[at].el.classList.add("done"); at++; }
          const lockLast = led && at === last && !need(last);                // (led: the ones lock too once right - user 2026-12-03)
          if(lockLast) ctrs[last].el.classList.add("done");
          ctrs.forEach((z, i)=> z.live(!fin && i === at && !lockLast)); };
        const chkReady = ()=> led ? ok() : at === last && (ctrs[last].Q.list.length > 0 || !want[last]);   // (led: the ✓ only once both are made)
        /* the pulse (and the hand) never tells what is wrong before the ✓ is tapped (user 2026-11-30: "it shows me hand nudge to
           remove it … hint should only show when I click on check button"): led - the + of the first column still short (the
           tutorial's forward steps), else the ✓; idle - the tens + while nothing is built, else the ✓. Never a − */
        /* (one column at a time) the tens: its + - or its − if there are too many, the only way on to the ones; the ones: its +
           while it has none (led: while short), else the ✓ */
        const pulse = ()=>{ const z = ctrs[at];
          if(at < last) nudge(z.btn(need(at) < 0 ? -1 : 1));
          else if(led ? need(at) > 0 : (!z.Q.list.length && want[at])) nudge(z.btn(1));
          else nudge(chk); };
        const chkSync = ()=> chk.classList.toggle("off", fin || !chkReady());
        /* (user 2026-12-04: "there is no VO for inactivity" on the make screen) with the idle pulse and hand, one timer: the step's line -
           «अब दहाई बनाइए।» while the tens are made, «अब इकाई बनाइए।» while the ones are (until the ✓ lights - then the hand on it only);
           after a wrong ✓, its last hint line («ध्यान से देखिए।» …) - never over another voice */
        let lastLine = null, saying = false;
        const idleLine = ()=> lastLine || (at < last ? "idle_t" : (!chkReady() ? "idle_o" : null));
        const arm = ()=>{ clearTimeout(idleT); idleT = pvIdleT(()=>{ if(!C.alive() || fin || busy || saying) return; pulse();
          const ln = idleLine();
          if(ln && C.has(ln) && !isPlaying){ saying = true; C.say(ln).then(()=>{ saying = false; arm(); }, ()=>{ saying = false; }); return; }
          arm(); }, IDLE_MS); };
        const tapped = ()=>{ if(!busy) stage(); chkSync(); arm(); if(led && !busy) setTimeout(()=>{ if(C.alive() && !fin && !busy) pulse(); }, 300); };
        ctrs.forEach((z, i)=>{ z.onTap = tapped; z.el.dataset.want = want[i]; });   // (data-want: for the automated play-through)
        stage();
        const end = ()=>{ fin = true; clearTimeout(idleT); stopNudge(); ctrs.forEach(z =>{ z.live(false); z.unguide(); z.onTap = null; }); chk.onclick = null; chk.classList.add("off"); res(); };
        const guide = (z, w, dn)=> new Promise(r =>{ z.guide(dn); nudge(z.btn(dn));
          const lock = ()=>{ z.live(false); z.el.classList.add("done"); z.unguide(); z.onTap = tapped; chkSync(); r(); };
          if(z.Q.list.length === w) return lock();
          z.onTap = ()=>{ chkSync(); if(z.Q.list.length === w) lock(); else nudge(z.btn(dn)); }; });
        chkSync();
        chk.onclick = async ()=>{
          if(busy || fin || !C.alive() || chk.classList.contains("off")) return; stopNudge(); PVSFX.tap(); clearTimeout(idleT);
          const right = ok();
          GameBus.emit("game_check", { slide_id: slide.id, correct: right, attempt: n + 1 });
          if(right){ sfxCorrect(); return end(); }
          busy = true; n++; wrongs++; sfxWrongSoft();
          ctrs.forEach((z, i)=>{ if(need(i)) (z.Q.list.length ? z.Q.list : [z.n]).forEach(wig); });
          await C.wait(750); C.guard();                                        // (the wrong sound heard alone first)
          if(n === 1 && C.has("look")){ await C.say("look"); lastLine = "look"; busy = false; chkSync(); arm(); return; }   // (the board stays - lead review + SME 2026-11-27; idle: this line again)
          for(let i = 0; i < ctrs.length; i++){ const dn = need(i); if(!dn) continue;
            const hint = ctrs[i].Q.kind + (dn > 0 ? "_less" : "_more");
            ctrs.forEach((z, j)=> z.live(j === i));                             // (the other column waits; only the helping button)
            const g = guide(ctrs[i], want[i], dn);                              // (armed before the line: a tap during it counts - user 2026-11-02)
            lastLine = hint; await C.say(hint);                                // (idle meanwhile: this line again)
            await g; C.guard(); }
          lastLine = null;                                                     // (all right now: idle - the hand on the ✓ only)
          ctrs.forEach(z => z.live(false)); nudge(chk);                        // (all right now: their buttons off, the tick pulses with the hand)
          busy = false; arm();
        };
        arm(); if(led) setTimeout(()=>{ if(C.alive() && !fin) pulse(); }, 350);
      });
      const shine = list =>{ list.forEach((b, i)=> setTimeout(()=>{ if(!b.isConnected) return; b.classList.remove("hl"); void b.offsetWidth; b.classList.add("hl"); }, i * 60)); };
      /* a number said: P2/P3's yellow for 1.1s (SME 2026-12-01) - a badge, or the board's written number */
      const glit = el =>{ if(!el) return; el.classList.add("gm-lit"); clearTimeout(el._litT); el._litT = setTimeout(()=> el.classList.remove("gm-lit"), 1100); };
      /* Scene camera: the garden, ground details, shadows and stationary table
         share the front-to-overhead move. The tabletop uses the original board
         finish and dimensions, rather than a replacement table design. */
      function tableCamera(canvas, a, b){
        canvas.width = 1600; canvas.height = 900;
        const ctx = canvas.getContext("2d"), boxes = [];
        const garden=document.createElement("canvas");garden.width=1600;garden.height=900;const gardenCtx=garden.getContext("2d");
        const wood = ["#C9874A", "#A8662E", "#7A4519"], green = ["#8BE653", "#65BF35", "#3C9223"], gold = ["#FFE875", "#F6BF2B", "#D99716"];
        const front = new Image(), overhead = new Image();
        front.src = "assets/game_meadow.webp"; overhead.src = "assets/game_meadow_overhead.svg";
        let isBlock = false;
        const box = (x,y,z,w,h,depth,c)=> boxes.push({x,y,z,w,h,depth,c,isBlock});
        // Original shallow apron and short legs; the board surface is never resized.
        box(-374,-25,202,748,25,23,wood);
        for(const x of [-344,306]) for(const z of [-175,137]) box(x,-205,z,38,180,38,wood);
        isBlock = true;
        // Physical pieces remain stationary on the tabletop throughout the orbit.
        for(const [n,cx] of [[a,-190],[b,190]]){
          const t = Math.floor(n / 10), o = n % 10, totalW = t * 38 + (o ? 100 : 0);
          const left = cx - totalW / 2;
          for(let j=0;j<t;j++) for(let k=0;k<10;k++) box(left+j*38,2,-140+k*28,28,20,27.5,green);
          for(let j=0;j<o;j++) box(left+t*38+12+(j%3)*33,2,-45+Math.floor(j/3)*33,28,25,28,gold);
        }
        let piecesAlpha = 1;
        const draw = t =>{
          const pitch = (18 + 72*t) * Math.PI / 180, sn = Math.sin(pitch), cs = Math.cos(pitch);
          const distance = 1750 - 150*t, focal = 1600, cy = 452 - 171*t;
          const ox = 702 + ((BX + BW / 2) - 702) * t;   // (the table between the kids at the front - user 2026-12-03 - on the board's centre overhead)
          const project = ([x,y,z])=>{const depth=distance-y*sn-z*cs;return [ox+focal*x/depth,cy-focal*(y*cs-z*sn)/depth,depth];};
          ctx.setTransform(1.2,0,0,1.2,0,0); ctx.clearRect(0,0,1333,750);
          gardenCtx.setTransform(1.2,0,0,1.2,0,0);gardenCtx.clearRect(0,0,1333,750);
          // The skyline leaves the frame as the camera looks down at the lawn.
          // Both garden views move, rather than leaving a fixed front-view sky.
          if(front.complete&&front.naturalWidth)gardenCtx.drawImage(front,0,-470*t,1333,750+110*t);
          const blend=Math.max(0,Math.min(1,(t-.08)/.78));
          if(overhead.complete&&overhead.naturalWidth){gardenCtx.globalAlpha=blend;gardenCtx.drawImage(overhead,-32*(1-t),-90*(1-t),1333+64*(1-t),750+140*(1-t));gardenCtx.globalAlpha=1;}
          const ground=(x,z)=>project([x,-205,z]);
          Screen.camera(t,garden);ctx.drawImage(garden,0,0,1333,750);
          const shadow=ground(0,0); ctx.fillStyle="rgba(37,57,20,.13)";ctx.beginPath();ctx.ellipse(shadow[0],shadow[1],375,38+105*t,0,0,Math.PI*2);ctx.fill();
          const faces=[];
          for(const q of boxes){
            const {x,y,z,w,h,depth:d,c}=q;
            const p=[[x,y,z],[x+w,y,z],[x+w,y,z+d],[x,y,z+d],[x,y+h,z],[x+w,y+h,z],[x+w,y+h,z+d],[x,y+h,z+d]];
            for(const [ids,color,normal] of [[[4,5,6,7],c[0],[0,1,0]],[[3,2,6,7],c[1],[0,0,1]],[[0,4,7,3],c[2],[-1,0,0]],[[1,2,6,5],c[1],[1,0,0]],[[0,1,5,4],c[2],[0,0,-1]]]){
              const centre=ids.reduce((r,i)=>r.map((v,k)=>v+p[i][k]/4),[0,0,0]);
              if(normal[0]*-centre[0]+normal[1]*(distance*sn-centre[1])+normal[2]*(distance*cs-centre[2])<=0) continue;
              const points=ids.map(i=>project(p[i])); faces.push({points,color,layer:q.isBlock?1:0,alpha:q.isBlock?piecesAlpha:1,d:points.reduce((v,p)=>v+p[2]/4,0)});
            }
          }
          faces.sort((a,b)=>a.layer-b.layer || b.d-a.d);
          ctx.lineJoin="round";ctx.lineWidth=.65;
          const paintFaces = list=>{for(const f of list){ctx.globalAlpha=f.alpha;ctx.beginPath();f.points.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.closePath();ctx.fillStyle=f.color;ctx.fill();ctx.strokeStyle="rgba(73,48,16,.26)";ctx.stroke();}ctx.globalAlpha=1;};
          paintFaces(faces.filter(f=>f.layer===0));
          // Project the original rounded board geometry directly. This keeps
          // its finish continuous, with no texture-mesh seams during the move.
          const rounded=(x,y,w,h,r)=>{
            ctx.beginPath();
            const corners=[[x+w-r,y+r,-Math.PI/2],[x+w-r,y+h-r,0],[x+r,y+h-r,Math.PI/2],[x+r,y+r,Math.PI]];
            corners.forEach(([cx,cy,start],j)=>{for(let n=0;n<=8;n++){
              const angle=start+n*Math.PI/16,p=project([cx+r*Math.cos(angle)-BW/2,0,cy+r*Math.sin(angle)-BH/2]);
              if(j===0&&n===0)ctx.moveTo(p[0],p[1]);else ctx.lineTo(p[0],p[1]);
            }});ctx.closePath();
          };
          const from=project([-400,0,-225]),to=project([400,0,225]);
          const finish=ctx.createLinearGradient(from[0],from[1],to[0],to[1]);
          finish.addColorStop(0,"#C9874A");finish.addColorStop(.45,"#A8662E");finish.addColorStop(1,"#C27B3D");
          rounded(0,0,BW,BH,30);ctx.fillStyle=finish;ctx.fill();
          rounded(2,2,BW-4,BH-4,28);ctx.strokeStyle="rgba(255,255,255,.18)";ctx.lineWidth=3;ctx.stroke();
          rounded(22,22,BW-44,BH-44,14);ctx.fillStyle="#FFF8EC";ctx.fill();
          ctx.lineWidth=.65;paintFaces(faces.filter(f=>f.layer===1));
        };
        draw(0);
        return { clearPieces: async ()=>{
          if(K.reduce()){piecesAlpha=0;draw(1);return;}
          await new Promise(resolve=>{let start;const frame=now=>{if(!C.alive()){resolve();return;}if(start===undefined)start=now;const t=Math.min(1,(now-start)/350);piecesAlpha=1-t;draw(1);if(t<1)requestAnimationFrame(frame);else resolve();};requestAnimationFrame(frame);});C.guard();
        }, orbit: async ()=>{
          if(K.reduce()){draw(1);return;}
          PVSFX.move();
          await new Promise(resolve=>{let start;
            const frame=now=>{if(!C.alive()){resolve();return;}if(start===undefined)start=now;
              const t=Math.min(1,(now-start)/2300), eased=t*t*(3-2*t);draw(eased);
              if(t<1)requestAnimationFrame(frame);else resolve();};requestAnimationFrame(frame);
          }); C.guard();
        }};
      }
      async function meet(i, a, b){
        view(false);
        const ka=kid(KA,edge(-1)-200,680,330,true,true), kb=kid(KB,edge(1)+200,680,330,true,true);
        const canvas=put(add(sc,"canvas","gm-camera-view")), camera=tableCamera(canvas,a,b);
        const ba=badge(KA,a,175,140), bb=badge(KB,b,1230,140); [ba,bb].forEach(e=>e.classList.add("pv-hide"));
        // Keep the whole figures outside the table silhouette during the intro.
        await Promise.all([walk(ka,175,pace(175-ka._x)),walk(kb,1230,pace(kb._x-1230))]);C.guard();
        const c=CU["intro"+i]||{a:.05,b:.45};
        await C.cue("intro"+i,[[c.a,()=>{hop(ka);K.show(ba);sfxPop();glit(ba);}],[c.b,()=>{hop(kb);K.show(bb);sfxPop();glit(bb);}]].concat(c.things!=null?[[c.things,lightStrip]]:[]));
        await C.wait(450);[ba,bb].forEach(drop);
        const off=[walk(ka,edge(-1)-190,pace(ka._x-edge(-1)+190)),walk(kb,edge(1)+190,pace(edge(1)+190-kb._x))];
        await Promise.all(off);C.guard();[ka,kb].forEach(e=>e.remove());
        await camera.orbit();C.guard();view(true);
        await C.wait(450);await camera.clearPieces();
        return canvas;
      }
      /* screen 2 - Rumi's number, then (the board reset) Rohan's. table: the meet's table top (the board comes on it);
         onlyB: start with Rohan (the QA menu). Activity 1 says "पहले रूमी के लिए 25 बनाइए।" / "शाबाश! अब रोहन के लिए 12
         बनाइए।"; activity 2's one line came on screen 1 ("…दोनों संख्याएँ बनाइए।") - its kids just change over */
      async function make(i, a, b, table, onlyB){
        view(true);
        // The camera has settled overhead. Place-value labels are an overlay on
        // the fixed tabletop, with identical bounds; they do not reshape it.
        const B = board(BX, BY, BW, BH, 0, !!table), G = 33;
        if(table){ B.el.classList.add("gm-overhead-board"); table.classList.add("gm-camera-settled"); }
        const qt = col("t", B.x0, B.y0, B.cw, B.ih, G), qo = col("o", B.x0 + B.cw, B.y0, B.cw, B.ih, G);
        const cy = BY + BH + 22, ct = counter(qt, B.x0 + B.cw / 2, cy), co = counter(qo, B.x0 + B.cw * 1.5, cy), chk = checkBtn(B.x0 + B.cw, cy + 96);
        let kd, bd;
        if(!onlyB){
          kd = await walkIn(KA); bd = badge(KA, a, KX, 435);
          if(C.has("build_a" + i)) await (CU["build_a" + i] ? C.cue("build_a" + i, [[CU["build_a" + i].n, ()=> glit(bd)]]) : C.say("build_a" + i));   // (her 25 lit - SME 2026-12-01)
          await solve([ct, co], [Math.floor(a / 10), a % 10], chk, i === 1); C.guard();   // (activity 1's 25: led - lead review 2026-11-27)
          shine([...qt.list, ...qo.list]); K.beat([bd], 0); hop(kd); await C.wait(700);
        }
        /* Rumi walks off to the left, the board empties and Rohan walks in (activity 1: on "अब" of its line) */
        let came = Promise.resolve();
        const swap = ()=>{ const old = kd; drop(bd); ct.reset(); co.reset();
          came = (old ? walk(old, edge(-1) - KH * .45, pace(old._x - edge(-1) + KH * .45)).then(()=> old.remove()) : Promise.resolve()).then(()=> C.alive() && walkIn(KB))
            .then(e =>{ if(!e) return; kd = e; bd = badge(KB, b, KX, 435); }); };
        if(C.has("ok_a" + i)) await C.cue("ok_a" + i, [[((CU["ok_a" + i]) || { swap: .3 }).swap, swap]]); else swap();
        await came; C.guard();
        await solve([ct, co], [Math.floor(b / 10), b % 10], chk); C.guard();
        shine([...qt.list, ...qo.list]); K.beat([bd], 0); hop(kd); await C.wait(500);
        await C.say("add");                                                   // "अब दोनों के ब्लॉक्स जोड़िए।"
        await clear();
      }
      /* screen 3 - the board of three rows: the child taps the blocks down into the sum row, the ones, then the tens (no
         − / +, no check - user 2026-10-29). Activity 1: "पहले इकाइयाँ जोड़िए।", each column's digit goes into the sum's
         box when it is complete. typeIt (activity 2, deck: "Child enters 9 in the ones column and 5 in the tens column"):
         no lines - the blocks pulse - and then the child types the sum into its boxes on the keypad (the ones first) */
      async function total(i, a, b, typeIt){
        view(true);
        const s = a + b, A = pvSplit(a), Bn = pvSplit(b), S = pvSplit(s);
        const LX = 318, LW = 180, B = board(LX, 40, 820, 640, LW), rowH = (B.ih - 8) / 3, G = 23;   // (rods 154 tall - were 127 - user 2026-12-03)
        // Each face sits beside its own addend, on that row's centre line.
        const ka=kid(KA,LX-72,B.y0+rowH/2+52,104), kb=kid(KB,LX-72,B.y0+rowH*1.5+52,104);
        const lab = (k, n, r, plus)=>{ const e = put(add(sc, "div", "gm-lab gm-lab-sum")); setXY(e, LX + 22, B.y0 + r * rowH); e.style.width = px(LW); e.style.height = px(rowH);   // (all centred: the boxes one column)
          e.innerHTML = (plus ? '<i class="gm-plus">+</i>' : '') + (k ? '<span class="gm-sum gm-nums">' + String(n).split("").map(c => '<b class="gm-d">' + c + '</b>').join("") + '</span>'
            : '<span class="gm-sum"><b class="gm-d gm-dt">?</b><b class="gm-d gm-do">?</b></span>'); return e; };   // (every number in boxes, a digit each - SME 2026-11-05)
        const la = lab(KA, a, 0), lb = lab(KB, b, 1, true), ls = lab(null, 0, 2);
        const fillD = (kind, v)=>{ const e = ls.querySelector(kind === "t" ? ".gm-dt" : ".gm-do"); e.textContent = String(v); e.classList.add("on"); K.pop(e); sfxPop(); settleGreen(e); };
        const line = put(add(sc, "i", "gm-line")); setXY(line, LX + 22, B.y0 + 2 * rowH - 2); line.style.width = px(820 - 44);
        const cols = [0, 1, 2].map(r => ({ t: col("t", B.x0, B.y0 + r * rowH, B.cw, rowH, G), o: col("o", B.x0 + B.cw, B.y0 + r * rowH, B.cw, rowH, G) }));
        await Promise.all([cols[0].t.fill(A.t), cols[0].o.fill(A.o), cols[1].t.fill(Bn.t), cols[1].o.fill(Bn.o)]);
        const left = kind => [...cols[0][kind].list, ...cols[1][kind].list].filter(e => !e._moved);
        let kind = "o", saying = false, fin = false, idleT = 0, step = null;
        (C.waits = C.waits || []).push({ live: ()=> !fin, busy: ()=> saying });
        const mark = ()=> ["t", "o"].forEach(k => left(k).forEach(e => e.classList.toggle("gm-tap", !fin && k === kind)));
        /* (lead review 2026-11-27: "tutorial me bata dia ki pehle ikai phir dahai … simply, pulsate ikai first and dahai is
           untappable. inactivity ho toh VO") no lines: the blocks to tap pulse with the hand on one (on the next after each tap
           - user 2026-11-27 "hand nudge immediately on every pulse"), the other kind waits, untappable; idle: "इकाई पर टैप
           करके जोड़िए।" / "दहाई पर…" with the pulse and the hand */
        const handOn = ()=>{ if(C.alive() && !fin && left(kind)[0]) placeNudge(left(kind)[0]); };
        const arm = ()=>{ clearTimeout(idleT); idleT = pvIdleT(()=>{ if(!C.alive() || fin || saying) return; left(kind).forEach(e => K.repulse(e)); handOn();
          if(!typeIt && C.has("tap_" + kind)){ saying = true;
            C.say("tap_" + kind).then(()=>{ saying = false; arm(); }, ()=>{}); return; } arm(); }, IDLE_MS); };
        left("t").forEach(e => e.classList.add("gm-off"));
        [...left("t"), ...left("o")].forEach(e =>{ e.onclick = ()=>{
          if(!C.alive() || fin || e._moved || e._kind !== kind) return;
          stopNudge(); PVSFX.block(); arm(); setTimeout(handOn, 400);   // (Ananya's block sound - 2026-12-03)
          e._moved = true; e.classList.remove("gm-tap", "pulse");
          const gh = put(K.block(sc, e._kind, e._x, e._y, e._kind === "t" ? e._h : e._w)); gh.classList.add("gm-ghost");   // its grey copy stays
          e._from = cols[0][e._kind].list.includes(e) ? 0 : 1;               // (its row: the completion line lights a's / b's blocks in the sum)
          const Q = cols[2][e._kind], p = Q.at(Q.list.length, S[e._kind]); Q.list.push(e);
          glide(e, p, 560, true).then(()=>{ if(Q.list.length === S[e._kind] && step){ const f = step; step = null; f(); } }); }; });
        const column = k => new Promise(r =>{ kind = k; step = ()=>{ hop(k === "o" ? ka : kb); r(); }; left(k).forEach(e => e.classList.remove("gm-off")); mark(); left(k).forEach(e => e.classList.add("pulse")); arm(); setTimeout(handOn, 350); });
        B.oh.classList.add("on"); K.beat([...cols[0].o.list, ...cols[1].o.list], 50);
        await column("o"); C.guard(); stopNudge();
        B.oh.classList.remove("on"); shine(cols[2].o.list); if(!typeIt) fillD("o", S.o); await C.wait(500);
        B.th.classList.add("on"); K.beat([...cols[0].t.list, ...cols[1].t.list], 80);
        await column("t"); C.guard();
        fin = true; clearTimeout(idleT); stopNudge(); mark();
        B.th.classList.remove("on"); shine([...cols[2].t.list, ...cols[2].o.list]);
        const done = ()=>{ try{ confettiCannon(); }catch(e){} hop(ka); hop(kb); };
        /* "शाबाश! 25 और 12 जोड़ने पर 37 मिले।" (user 2026-11-02): on "25" its number and its blocks in the sum row light, on
           "12" the same for 12, on "37" the sum's digits and all its blocks */
        const say = (el, list)=>{ glit(el); shine(list); };                  // (P2/P3's yellow - SME 2026-12-01; it was a light bounce)
        const inSum = r => [...cols[2].t.list, ...cols[2].o.list].filter(e => r == null || e._from === r);
        const doneLine = ()=>{ const c = CU["done" + i] || { a: .25, b: .45, n: .8 };
          return C.cue("done" + i, [[c.a, ()=> say(la.querySelector(".gm-nums"), inSum(0))], [c.b, ()=> say(lb.querySelector(".gm-nums"), inSum(1))],
                                    [c.n, ()=> say(ls.querySelector(".gm-sum"), inSum())]]); };
        if(!typeIt){ fillD("t", S.t); done(); await doneLine(); return; }
        /* the child types the sum into the two boxes: the keypad stands where the kids were (they step aside meanwhile) */
        const T = ls.querySelector(".gm-sum"); T._boxes = ()=> [...T.querySelectorAll(".gm-d")];
        T.dataset.want = s;                                                   // (for the automated play-through)
        [ka, kb].forEach(e => e.classList.add("pv-hide"));
        await C.wait(300);
        wrongs += await K.numpad(C, { answer: s, x: 175, y: 600, reask: "-", target: T, padAt: { x: 24, y: 236 }, keep: true,
          onReady: P =>{ P.open(); P.ready(); },
          onRight: ()=>{ T._boxes().forEach((e, j)=>{ e.textContent = String(j ? S.o : S.t); e.classList.add("on"); });
            [ka, kb].forEach(e =>{ e.classList.remove("pv-hide"); K.pop(e); }); done(); },
          sayCorrect: doneLine,
          ladder: async (k, P)=>{ if(k >= 3){ P.guideKeys(); return; }
            if(k === 2) K.beat([...cols[2].t.list, ...cols[2].o.list], 60);   // the sum row's blocks, counted again
            await C.say("rewrite"); } }) || 0;
        sc.querySelectorAll(".pv-pad").forEach(e => put(e));                  // (the keypad goes with the screen)
      }
      /* activities 3-4 (deck: "Add Vertically" - no blocks): the sum one under the other, two empty boxes under its line;
         a tap on them opens the keypad (the ones box first). Wrong: 1 the boxes wiggle, "फिर से लिखिए।"; 2 the boxes wiggle
         and the two numbers are added with blocks beside the sum - the total's blocks stay; 3 only the right key works.
         Right: "शाबाश! 41 और 30 का जोड़ 71 होता है।" - after a wrong answer the same without "शाबाश!" */
      async function keypad(i, a, b){
        view(false);
        const s = a + b;                                                      // (no heading in the game - user 2026-11-02)
        const YS = [214, 330, 466], CX = 529, W = K.vcards(sc, a, b, CX, YS, 100); W.all().forEach(e =>{ put(e); K.pop(e); }); sfxPop();
        /* their faces (user + SME 2026-11-05: "show the characters' faces in the last two levels - it feels empty"): Rumi's
           left of her number, Rohan's left of his "+", one column; they move with the sum */
        const faces = [KA, KB].map(k =>{ const e = put(add(sc, "img", "gm-kidface")); e.src = pvChar(k.who); e.alt = k.name; K.pop(e); return e; });
        const placeFaces = (cx, ys, h, ms)=>{ const fs = Math.round(h * .8), x = cx - h * 1.55 / 2 - h * .62 - fs - 12;
          return Promise.all(faces.map((e, r)=>{ e.style.width = e.style.height = px(fs); const p = { x, y: ys[r] - fs / 2 };
            return ms ? glide(e, p, ms, false) : (setXY(e, p.x, p.y), Promise.resolve()); })); };
        placeFaces(CX, YS, 100);
        W.q.dataset.want = s;                                                 // (for the automated play-through)
        let shown = false;
        /* the 2nd help (user 2026-10-30: "show it in the table"): the three-row दहाई | इकाई board comes in at the left and
           the written sum glides beside its rows; a's blocks fill the first row, b's the second, then they all go down
           into the sum's row (the ones, then the tens), leaving grey copies - the total's blocks stay */
        /* kinds (SME 2026-11-05 "display only the hint relevant to the student's current progress"): only the column(s)
           typed wrong get their blocks and are added - the other column stays empty */
        const blocks = async kinds =>{ if(shown) return; shown = true; kinds = kinds && kinds.length ? kinds : ["o", "t"];
          const B = board(76, 112, 520, 545), rowH = (B.ih - 8) / 3, G = 20, S = pvSplit(s);   // (rods 134 tall - were 107 - user 2026-12-03)
          const ys = [0, 1, 2].map(r => B.y0 + r * rowH + rowH / 2);
          const line = put(add(sc, "i", "gm-line")); setXY(line, 76 + 22, B.y0 + 2 * rowH - 2); line.style.width = px(520 - 44); K.pop(line);
          await Promise.all([W.place(831, ys, 92, 520), placeFaces(831, ys, 92, 520)]); C.guard();   // (805: the faces clear of the board's edge)
          const cols = [0, 1, 2].map(r => ({ t: col("t", B.x0, B.y0 + r * rowH, B.cw, rowH, G), o: col("o", B.x0 + B.cw, B.y0 + r * rowH, B.cw, rowH, G) }));
          const A = pvSplit(a), Bn = pvSplit(b);
          const has = k => kinds.includes(k);
          await Promise.all([has("t") && cols[0].t.fill(A.t), has("o") && cols[0].o.fill(A.o)]); await C.wait(250);
          await Promise.all([has("t") && cols[1].t.fill(Bn.t), has("o") && cols[1].o.fill(Bn.o)]); await C.wait(500);
          for(const k of ["o", "t"].filter(has)){ B[k === "o" ? "oh" : "th"].classList.add("on");
            for(const e of [...cols[0][k].list, ...cols[1][k].list]){ const Q = cols[2][k], p = Q.at(Q.list.length, S[k]); Q.list.push(e);
              const gh = put(K.block(sc, k, e._x, e._y, k === "t" ? e._h : e._w)); gh.classList.add("gm-ghost");
              glide(e, p, 520, true).then(()=> K.knock()); await C.wait(150); }
            await C.wait(550); B[k === "o" ? "oh" : "th"].classList.remove("on"); }
          shine([...cols[2].t.list, ...cols[2].o.list]); C.guard(); };
        await C.wait(300);
        const sayType = ()=> CU["type" + i] ? C.cue("type" + i, [[CU["type" + i].a, ()=> K.sayEl(W.a)], [CU["type" + i].b, ()=> K.sayEl(W.b)]]) : C.say("type" + i);
        await sayType();                                                      // (41, 30 lit - SME 2026-12-01)
        /* the keypad's top row (1 2 3) level with the answer's boxes (SME 2026-11-05 "move the keypad slightly lower and align
           it"; user 2026-11-06 "its top row level with the sum box (or slightly upwards)"; kept on the screen) */
        const padTo = (P, ms, x)=> P.place(x || 719, W.ys[2] - P.rowY("2"), ms);   // (P.place: kept on the screen)
        const wrongKinds = v =>{ const w = String(s); v = v || ""; return ["o", "t"].filter(k => (k === "o" ? v.slice(-1) : (v.length > 1 ? v.slice(-2, -1) : "")) !== (k === "o" ? w[1] : w[0])); };
        const missed = new Set();                                             // (every column typed wrong so far - SME 2026-12-01)
        wrongs += await K.numpad(C, { answer: s, x: CX, y: 600, reask: sayType, target: W.q, padAt: { x: 719, y: 168 }, keep: true, split: true,
          onReady: P => P.ready(),
          onOpen: P => padTo(P),
          onRight: ()=>{ W.fill(s); faces.forEach(hop); PVSFX.magic(); },
          sayCorrect: ()=>{ const r = (C.late ? "late" : "done") + i, c = CU[r] || { a: .2, b: .4, n: .75 };   // (the numbers light as said - user 2026-11-02)
            return C.cue(r, [[c.a, ()=> K.sayEl(W.a)], [c.b, ()=> K.sayEl(W.b)], [c.n, ()=> K.sayEl(W.q)]]); },
          ladder: async (k, P)=>{ wrongKinds(P.last).forEach(x => missed.add(x));
            if(k === 1){ await C.say("rewrite"); P.reask = "rewrite"; } else if(k === 2){ await blocks([...missed]); await padTo(P, 520, 941); }
            else {
              /* (user 2026-12-01: "third wrong attempt … VO does not says «kul X ikai hai to sahi sankhya ye hai» … feels silent") as
                 P2/P3: only the right keys work, the ones first - "कुल 1 इकाई है, तो सही संख्या यह है।"; once the ones digit is in,
                 "कुल 7 दहाई हैं, …" (lessons.py: «सही संख्या यह है।» for the ones until the new clips are recorded) */
              P.guideKeys();
              if(C.has("is_t" + i)) P.onGuide = g =>{ if(g === 1){ P.reask = "is_t" + i; C.say("is_t" + i).catch(()=>{}); } };
              if(C.has("is_o" + i)){ P.reask = "is_o" + i; await C.say("is_o" + i); }
            } } }) || 0;
        sc.querySelectorAll(".pv-pad").forEach(e => put(e));
      }
      async function reward(i){
        await clear(); C.guard();
        view(false);
        progress(i - 1);
        /* (user 2026-11-30: no heading - "we don't need heading …"; the panel hugs the model, no empty space round it) */
        const panel = put(add(sc, "section", "gm-reward")); panel.setAttribute("aria-label", projects[i - 1] + " पूरा हुआ");
        /* the bricks counted as they land: the model is as many bricks as the sum made (lead review 2026-11-27) */
        const count = add(panel, "div", "gm-count"); count.textContent = "0";   // (inside the panel, at its top - user 2026-11-30)
        const room = add(panel, "div", "gm-creation gm-reward-room"), built = model(room, i - 1, 380, 340, true, q =>{ count.textContent = String(q); });
        const ka = kid(KA, 230, 650, 330, "cheer"), kb = kid(KB, 1100, 650, 330, "cheer");
        [ka,kb].forEach(e=>e.classList.add("gm-cheering"));sfxCorrect();
        await built.built;C.guard(); count.textContent = String(built.n); K.pop(count);
        [ka,kb].forEach(e=>e.classList.remove("gm-cheering"));
        hop(ka);hop(kb);
        PVSFX.buildFinish();
        try{confettiCannon();}catch(e){}
        await C.wait(K.reduce()?150:650);C.guard();
        await continueFrom(sc, i < d.acts.length ? "अगला बनाएँ" : "सब देखें");   // (under the panel, outside it - user 2026-11-30)
        await flyHome(built, i - 1);
        await clear();
      }
      /* (lead review 2026-11-27: "jab complete hota jaye each object toh it can come at the centre") the finished model, at the
         centre, goes up into its circle in the strip, which takes its colours */
      async function flyHome(el, j){
        const m = markers[j], from = K.centre(el, sc), to = K.centre(m, sc);
        const w = el.offsetWidth, h = el.offsetHeight, s = Math.min(46 / w, 46 / h);
        sc.appendChild(el); el.classList.add("gm-model-fly"); setXY(el, from.x - w / 2, from.y - h / 2);
        [...sc.querySelectorAll(".gm-reward, .gm-reward-next")].forEach(e => e.classList.add("pv-gone"));
        if(!K.reduce()){ PVSFX.move();
          await el.animate([{ transform: "none" }, { transform: "translate(" + (to.x - from.x) + "px," + (to.y - from.y) + "px) scale(" + s + ")" }],
                           { duration: 800, easing: "cubic-bezier(.45,0,.3,1)", fill: "forwards" }).finished.catch(()=>{}); }
        el.remove(); completed.add(j); progress(j + 1); K.pop(m); sfxPop(); C.guard();
        await C.wait(K.reduce() ? 100 : 450);
      }
      K.run(C, async ()=>{
        await C.wait(300);
        const n = d.acts.length, PARTS = ["meet", "make", "make_b", "total"], J = pvGameJump();
        const mode = i => (d.modes || [])[i - 1] || "blocks";
        let i0 = 1, p0 = 0;
        if(J){ if(J.part === "final") i0 = n + 1; else { i0 = Math.max(1, Math.min(n, J.i)); p0 = Math.max(0, PARTS.indexOf(J.part)); } }
        // Direct QA jumps represent earlier stops as complete, just like normal play.
        for(let j = 0; j < i0 - 1; j++) completed.add(j);
        for(let i = i0; i <= n; i++){
          progress(i - 1);
          const [a, b] = d.acts[i - 1], from = i === i0 ? p0 : 0;
          if(mode(i) === "keypad") await keypad(i, a, b);
          else {
            const table = from === 0 ? await meet(i, a, b) : null;
            if(from <= 2) await make(i, a, b, table, from === 2);
            await total(i, a, b, mode(i) === "blocks_type");
          }
          await reward(i);
        }
        /* Keep the complete collection visible until the child chooses to leave. */
        await clear();
        view(false);
        progress(n); journey.classList.add("gm-journey-finished");
        const gallery = put(add(sc, "section", "gm-gallery"));
        const heading = add(gallery, "h2", "gm-gallery-title"); heading.textContent = "मिलकर सब बना लिया!";
        const collection = add(gallery, "div", "gm-collection");
        d.acts.forEach((_, j)=>{ const card = add(collection, "div", "gm-project-card");
          model(add(card, "div", "gm-creation"), j, 300, 170, false); const name = add(card, "h3"); name.textContent = projects[j];
        });
        const fa = kid(KA, 118, 670, 350, "cheer"), fb = kid(KB, 1215, 670, 350, "cheer");
        try{ confettiCannon(); }catch(e){} hop(fa); hop(fb);
        await Promise.all([C.say("final"), C.wait(5000)]); C.guard();   // (user 2026-11-30: no "आगे" - on to the celebration 5s after the collection)
        recordResult(slide, wrongs === 0);
        completeSlide(wrongs === 0);
      });
    }
  },
  CELEBRATION: {
    /* the end screen of File4 (MTG2A04_L01_S01, user 2026-11-02 "use the same end screen swifty animation, buttons"):
       no text, the sunburst and the star burst, the celebration sound, the arrow there from the start (one hintPop);
       Swiftee is the celebration kit's (below - the stock gif/sw_lg_celebrating_anim.webp it replaces, as there): she
       jumps and cheers first, then says the line, lip-synced, then idles. Our line and the arrow's hand-off stay. */
    mount(host, slide){
      playSfx(slide.audio && slide.audio.sfx ? slide.audio.sfx : "sfx_celebrate");
      const et = $("endTitle"); if(et) et.textContent = "";
      const st = $("endSubtitle"); if(st) st.textContent = "";
      const es = $("endScreen"); es.classList.add("show", "hint-glow");
      document.body.classList.add("is-end");
      const c = $("confetti"); c.innerHTML = "";
      starBurst();
      const masteryScore = state.masteryAttempts ? (state.masteryHits / state.masteryAttempts) : 0;
      GameBus.emit("mastery_score", { value: masteryScore, hits: state.masteryHits, attempts: state.masteryAttempts });
      GameBus.emit("lesson_completed", { skill_code: CARD.skill_code, total_signals: GameBus.signals.length });
      runValidator();
      setNavActive(false);
      /* (user 2026-12-09: "next button of endscreen should not be grayed out, it should be normal state … enabled all the time")
         the arrow is in its normal look from the start and stays so (it hands off once); pvEndReady() adds its glow as the line ends */
      const eb = $("endBtn"); eb.classList.add("show"); eb.disabled = false;
      const endMountToken = _mountTok;
      setTimeout(()=>{ if(endMountToken === _mountTok && document.body.classList.contains("is-end") && CARD.slides[state.idx] === slide) pvEndReady(); }, 15000);
      state.endBtnPending = false;
      if(new URLSearchParams(location.search).has("dev") && !$("dlResults")){
        const dl = document.createElement("button"); dl.id = "dlResults"; dl.textContent = "⬇ results JSON";
        dl.style.cssText = "position:absolute;bottom:20px;left:20px;z-index:5;font-family:var(--font-hi);font-weight:700;font-size:16px;padding:8px 16px;border-radius:12px;border:2px solid #B7DCFB;background:#fff;color:var(--navy);cursor:pointer;";
        dl.onclick = ()=> GameBus.downloadResults();
        es.appendChild(dl);
      }
      eb.onclick = ()=>{
        if(eb.dataset.done === "1") return;
        eb.dataset.done = "1";   // (once - the button itself stays in its normal look, user 2026-12-09)
        const firstTryScore = state.masteryAttempts ? (state.masteryHits / state.masteryAttempts) : 0;
        XAPI.once("activity_completed",
          { skill_code: CARD.skill_code, part: CARD.part_label },
          { completed: true, completion: true, progress: 100, score: firstTryScore,
            first_try_correct: state.masteryHits, questions: state.masteryAttempts,
            duration_ms: Date.now() - GameBus.startedAt });
        GameBus.emit("proceed_next", { skill_code: CARD.skill_code, part: CARD.part_label });
        try{ window.parent?.postMessage({type:"swiftpal:proceed", skill_code:CARD.skill_code, part:CARD.part_label}, "*"); }catch(e){}
      };
    }
  }
};
const SlideModules = PVModules;


/* ---------- [landing pv] the first screen's picture (both decks, page 1: "Visual: <the two children> playing with
   blocks"): the two children finish a build together. No equation (user, 2026-10-13).
   User, 2026-10-14 ("like Chhota Bheem's title"): in the middle stands a half-built castle (S01) / house (S02), its
   missing blocks shown as pale outlines; the children zip in from both sides with a swoosh, a block in each hand
   (motion blur, speed lines, a skid and a puff of dust as they stop), put their blocks into the gaps in turns - each
   leans, each block hops from the hand into its place - the flag goes up (castle) / the roof lands and the chimney smokes (house), a
   burst of sparkles, and they cheer (their cheering pose, a jump). Then the play button arrives ("sg-intro-done").
   While the screen waits they keep playing: they breathe, one at a time leans in to admire the build, a sparkle
   twinkles on it; the flag waves, the chimney smokes.
   Poses (make_characters.py, one scale - shown height = 224px x file height / 640): carry (char_<who>_carry, else the
   cheering pose) -> idle (char_<who>_full) -> cheer (char_<who>_cheer, else idle) -> idle. HANDS: where the carry
   pose's two hands are (fractions of its picture), each holding one block.
   card: landing_hero { kind:"pv_story", people:[left, right], build:"castle"|"house" }. */
const PVLanding = {
  /* the stage: .sgp's own px (772 x 96; the children's soles on FEET, the build stands on BASE, further back) */
  FEET: 202, BASE: 130, MID: 386, KID_X: [208, 564], FIG_H: 224, FILE_H: 640,
  HANDS: { kabir: [[.099, .19], [.896, .185]], tara: [[.118, .18], [.905, .13]], aman: [[.099, .19], [.896, .185]], meera: [[.118, .18], [.905, .13]], aaru: [[.125, .127], [.917, .49]], pari: [[.07, .40], [.84, .54]],
           madhav: [[.153, .091], [.846, .085]], aanya: [[.205, .065], [.805, .087]], akash: [[.153, .091], [.846, .085]], moni: [[.205, .065], [.805, .087]] },   // (S02's cover, user 2026-10-27: the raised palms in char_<who>_cheer - tools/make_poses.py)
  /* where the blocks rest when carried (user 2026-11-02 "feel like the blocks are on the kids hand"): front - the top of the
     two palms held together in char_<who>_carry (make_poses.py POSES=carry prints it); side - the top of the hands held
     forward in char_<who>_side (the walk). Shares of the picture's width / height */
  PALMS: { rumi: { front: [.488, .466], side: [.756, .441] }, rohan: { front: [.492, .468], side: [.745, .486] } },
  /* the user's drawings (make_house.py / make_castle.py, 2026-10-15), cut into pieces, each where it is in the drawing:
     boxes in the drawing's px; the build's middle at x WX, its foot at FOOT (on BASE + DY); S stage px per drawing px. order: the
     pieces bottom up, [name, who brings it, the order]. */
  ART: {
    /* a house of cubes only (user 2026-10-15, 18:39 - make_house.py): yellow walls with two blue windows and a doorway
       under a stepped red roof; all of it stands but the roof's two eave cubes - each child brings ONE (Aaru the left,
       Pari the right) and they put them in together */
    house: { S: .125, WX: 628, FOOT: 1145,                                       // (user 2026-10-15 18:39: the house of image 2 - yellow walls, blue windows, a doorway, a stepped red roof; FOOT = its lowest cubes, not the picture's edge - house_blocks.webp has 109px of empty canvas under them, which floated the house over its shadow: user 2026-10-16)
      order: [["block_l", 0, 1], ["block_r", 1, 1], ["blocks"]],   // (each child brings one roof eave cube; they go in BEHIND the rest)
      blocks: [33, 33, 1224, 1254], block_l: [83, 458, 268, 677], block_r: [986, 463, 1170, 677],
      carry: "block_top" },   // (what the children carry: a whole clean cube - house_block_top.webp; it becomes its eave piece as it lands)
    /* a castle of cubes only (user, 2026-10-15): all of it stands but the red cube on top of each tower - each child
       brings ONE (Kabir the left, Tara the right) and they put them on together */
    /* MTG2A01_L04_S01 (subtraction, user 2026-10-22): take - the castle stands WHOLE, its two red tops on; each child
       lifts one off and holds it up (the sibling's addition cover the other way round) */
    castle: { take: true, S: .1106, WX: 768, FOOT: 992, DY: -30,     // (DY -30: a little further back, clear of the play button - user 2026-10-16) (the size of S02's house - user 2026-10-16 "replicate the size of the house exactly": as wide as it (1346 x .1106 = 149 stage px), standing on the same BASE, the children stopping where they stop there)
      KIDY: 168.3,   // where the children's soles are: S01's arched title is 67.4px taller than S02's, so this whole picture sits 33.7px lower - the children stand exactly where S02's do (user 2026-10-19 "the standing position of all four characters should be the same in both games"); the castle stays where it was
      order: [["cubes"], ["cube_l", 0, 1], ["cube_r", 1, 1]],
      cubes: [95, 190, 1441, 992], cube_l: [220, 41, 439, 220], cube_r: [1096, 41, 1315, 220] },
    /* MTG2A01_L04_S02 (subtraction WITH regrouping, user 2026-10-27 "according to this file and some better animation"): the
       lesson's own blocks, told by the greeting word by word (SME review 2026-10-28 "align the visuals with the narration";
       card landing_hero.beats = the words' times in vo_landing): "नमस्ते दोस्त" - the children glide in; "मैं हूँ स्विफ्टी" -
       three green rods and two orange cubes drop in; "आज हम" - Madhav leans in; "दहाई" - the rod beside the cubes rises,
       glows and wobbles; "खोलकर" - it breaks into its ten cubes, eight of which hop off and stack with the two into a
       4-3-2-1 pyramid; "घटाना" - the last two fly into the children's hands, held up; "सीखेंगे" - a burst, the chime, the
       cheer; the play button as the line ends. Built in build() (no drawing to cut): RH the rod's height in stage px. */
    tens: { take: true, drop: true, RH: 150, DY: -30, KIDY: 168.3, PX: 50 },
    /* MTG2A01_L03_S03 (deck page 1: the two children with their blocks, "23 + 14 = ?" written one under the other between
       them): "नमस्ते दोस्त" - Akash and Moni glide in; "मैं हूँ स्विफ्टी" - his 23 (2 rods, 3 cubes) drop in at his left, her 14 at
       her right; "आज हम" - 23, "संख्याओं" - + 14, "जोड़ना" - the line and the "?"; "सीखेंगे" - the cheer. RH: a rod's height. */
    addv: { take: true, drop: true, RH: 118, DY: -30, KIDY: 168.3, GROUPS: [[124, "a"], [646, "b"]] }
  },
  /* the build, bottom up: [type, x of centre, y of bottom, w, h, picture, who brings it (0 left child, 1 right; none:
     already standing; "pop": goes up at the end), the order it is put in] */
  build(kind, M, B){ const A = this.ART[kind]; B += A.DY || 0;
    if(kind === "tens"){       // [type, x, y, w, h, picture, by, order, from the rod, its place in the rod (0 = the bottom cube)]
      const w = A.RH * 147 / 987, c = w, ch = c * 289 / 300, step = c * 93.2 / 147, out = [], RX = M - 100 + 2 * (w + 5);
      for(let j = 0; j < 3; j++) out.push(["img", M - 100 + j * (w + 5), B, w, A.RH, "pv_rod11", undefined, 0, 0]);
      let n = 0;
      [4, 3, 2, 1].forEach((cnt, r)=>{ for(let k = 0; k < cnt; k++){ const own = r === 0 && k < 2;
        out.push(["img", M + A.PX + (k - (cnt - 1) / 2) * (c + 1), B - r * step, c, ch, "pv_cube10", undefined, own ? 0 : ++n, own ? 0 : 1, own ? -1 : 10 - n]); } });
      /* the rod's two bottom cubes go to the children (they stand in the rod till then) */
      out.push(["img", RX, B - step, c, ch, "pv_cube10", 0, 9, 1, 1], ["img", RX, B, c, ch, "pv_cube10", 1, 10, 1, 0]);
      return out; }
    if(kind === "addv"){      // [type, x, y, w, h, picture] - each child's number: the rods side by side, the cubes stacked beside them
      const h = (CARD.landing_hero || {}), w = A.RH * 147 / 987, ch = w * 289 / 300, out = [];
      if(h.construct){
        const cells=[];
        for(let row=0;row<3;row++)for(let col=-4;col<=4;col++){
          if(Math.abs(col)<=1&&row<2)continue;
          cells.push({col,row,color:row===2&&Math.abs(col)===3?"glass":"green"});
        }
        for(const row of [3,4])for(const col of [-4,-3,-2,2,3,4])cells.push({col,row,color:row===4?"gold":"green"});
        for(const col of [-4,-2,2,4])cells.push({col,row:5,color:"gold"});
        return cells.map((cell,i)=>["img",M+cell.col*22,this.FEET-cell.row*22,22,22*30/28,"game-build-unit-"+cell.color+".svg",i<h.a?0:1,i]);
      }
      A.GROUPS.forEach(([gx, k])=>{ const n = +h[k] || 0, t = Math.floor(n / 10), u = n % 10;
        for(let j = 0; j < t; j++) out.push(["img", gx + j * (w + 4), B, w, A.RH, "pv_rod11"]);
        for(let i = 0; i < u; i++) out.push(["img", gx + t * (w + 4) + 6, B - i * (ch + 2), w, ch, "pv_cube10"]); });
      return out; }
    return A.order.map(([k, by, seq])=>{ const [x0, y0, x1, y1] = A[k];
      return ["img", M + ((x0 + x1) / 2 - A.WX) * A.S, B + (y1 - A.FOOT) * A.S, (x1 - x0) * A.S, (y1 - y0) * A.S, kind + "_" + k, by, seq || 0]; }); },
  /* the build's pictures, for the boot loader (the landing waits for them) */
  files(h){ const A = h && this.ART[h.build];
    const files=A&&!A.order?["pv_rod11.webp","pv_cube10.webp"]:A?A.order.map(([k])=>h.build+"_"+k+".webp").concat(A.carry?[h.build+"_"+A.carry+".webp"]:[]):[];
    if(h&&h.construct){
      ["green","gold","glass"].forEach(c=>files.push("game-build-unit-"+c+".svg"));
      (h.people||[]).forEach(w=>["carry","cheer","side"].forEach(p=>{const f=pvChar(w,p);if(f)files.push(f.slice(7));}));}
    return files;
  },
  piece(type, c){ return '<img alt="" src="assets/' + c + (c.endsWith(".svg")?"":".webp") + '" class="sgp-im">'; },
  html(h){
    const L = this, kind = L.ART[h.build] ? h.build : "house";
    L.KID_X = L.ART[kind].KIDX || [208, 564];                                  // where the children stop (by the build's width)
    // Fit the scene above the original centred play button, without moving it.
    L.FEET = (L.ART[kind].KIDY || 202)-(h.construct?54:0);
    L.FIG_H=h.construct?178:224;
    const plan=L.build(kind,L.MID,L.BASE);
    const box = (cls, p, i, extra)=> '<div class="' + cls + '" data-i="' + i + '" style="left:' + (p[1] - p[3] / 2) + 'px;top:' + (p[2] - p[4]) + 'px;width:' +
      p[3] + 'px;height:' + p[4] + 'px;z-index:' + (20 + i) + ';' + (extra || "") + '">';
    const brought = p => p[6] === 0 || p[6] === 1, take = !!L.ART[kind].take;   // (take: the brought pieces stand from the start)
    /* a brought piece's carried look (ART.carry): a whole cube in the hands and in the air (user 2026-10-16) */
    const cy = p => (L.ART[kind].carry && brought(p)) ? '<img alt="" src="assets/' + kind + '_' + L.ART[kind].carry + '.webp" class="sgp-im sgp-cy">' : "";
    const stand = p => (p[6] === undefined || take) && !L.ART[kind].drop;      // (drop: everything comes in - the tens cover)
    const pieces = plan.map((p, i)=> box("sgp-pc sgp-" + p[0] + (stand(p) ? " sgp-stand" : "") + (cy(p) ? " has-cy" : ""), p, i, "--d:" + (i * .03).toFixed(2) + "s") +
      L.piece(p[0], p[5]) + cy(p) + '</div>' + (brought(p) && !take ? box("sgp-ghost", p, i) + L.piece(p[0], p[5]) + '</div>' : "")).join("");
    const kid = (w, s)=>{
      const idle = pvChar(w, true) || pvChar(w), cheer = pvChar(w, "cheer") || idle, carry = pvChar(w, "carry") || cheer;
      const poses = {}; [["idle", idle], ["carry", carry], ["cheer", cheer]].forEach(([n, f])=>{ (poses[f] = poses[f] || []).push(n); });
      const imgs = Object.keys(poses).map(f => '<img class="sgp-pose' + (pvChar(w, true) ? "" : " sgp-round") + '" alt="" data-for="' + poses[f].join(" ") + '" src="' + f + '">').join("");
      const held = plan.map((p, i)=> p[6] === s ? '<div class="sgp-held" data-i="' + i + '" style="width:' + p[3] + 'px;height:' + p[4] + 'px' + (take ? ';visibility:hidden' : '') + '">' + (cy(p) || L.piece(p[0], p[5])) + '</div>' : "").join("");
      return '<div class="sgp-kid sgp-' + (s ? "r" : "l") + '" data-who="' + w + '" style="left:' + L.KID_X[s] + 'px;top:' + L.FEET + 'px"><div class="sgp-move">' +
        '<div class="sgp-cast">' + imgs + '</div><i class="sgp-shd"></i><i class="sgp-lines"><b></b><b></b><b></b></i><div class="sgp-fw"><div class="sgp-tilt">' + imgs + held + '</div></div></div></div>'; };
    /* shadows by the scene's light (user 2026-10-15 "as per physics"): the sun is outside, beyond the veranda at the back and a
       little to the right (the bright patches on the floor run from back right to front left), so every shadow starts dark
       where the thing meets the floor and falls TOWARD the viewer and to the LEFT, long and soft - the thing's own
       silhouette laid flat (.sgp-cast / .sgp-bcast: flipped about the floor line, foreshortened, sheared left) */
    const casts = plan.map((p, i)=> box("sgp-pcs" + (stand(p) ? " sgp-stand" : ""), p, i) + L.piece(p[0], p[5]) + '</div>').join("");
    const xs = plan.map(p => [p[1] - p[3] / 2, p[1] + p[3] / 2]), bx0 = Math.min(...xs.map(x => x[0])), bx1 = Math.max(...xs.map(x => x[1]));
    const foot = L.BASE + (L.ART[kind].DY || 0);                                // (the build's foot line: a castle stands DY lower)
    return '<div class="sgp sgp-' + kind + (h.construct ? ' sgp-build-story' : '') + '" id="sgp">' +
      '<div class="sgp-bcast" style="transform-origin:' + L.MID + 'px ' + foot + 'px">' + casts + '</div>' +
      '<i class="sgp-bshd" style="left:' + (bx0 - 6) + 'px;width:' + (bx1 - bx0 + 12) + 'px;top:' + (foot - 7) + 'px"></i>' +
      pieces + kid(h.people[0], 0) + kid(h.people[1], 1) +
      (kind === "addv" && !h.pile ? '<div class="sgp-vsum"><span class="vs-n">' + [...String(h.a)].map(c => '<b>' + c + '</b>').join("") + '</span><span class="vs-n"><i>+</i>' +
        [...String(h.b)].map(c => '<b>' + c + '</b>').join("") + '</span><i class="vs-line"></i><span class="vs-n vs-q"><b>?</b><b>?</b></span></div>' : "") +   // (each digit its own box; the answer two "?" boxes - user 2026-10-29)
      '</div>';
  },
  intro(){
    const L = this, root = document.getElementById("sgp");
    const done = ()=>{ if(!window.__sgIntroDone){ window.__sgIntroDone = true; document.dispatchEvent(new Event("sg-intro-done")); } };
    if(!root){ done(); return; }
    /* title_look "wall": the title is painted on the courtyard wall behind it (S01; user 2026-10-13) */
    const ttl = document.getElementById("sgTitle");
    if(ttl && CARD.landing_hero && CARD.landing_hero.title_look === "wall"){ ttl.classList.add("sg-wall");
      if(CARD.landing_hero.title_paint) ttl.classList.add("sg-paint-" + CARD.landing_hero.title_paint);   // ("meadow": the game's purple - user 2026-11-02)
      /* user 2026-10-16 "shift the title a little up and make it a little circular with white outline": the words
         ride a gentle arc (an SVG textPath - Devanagari stays shaped, its top bar unbroken), in the brush-streaked
         terracotta paint, edged like S02's title (user 2026-10-16 "just the 2 outline effect"): a white ring and,
         under it, a dark one dropped 4.8px (.sgw-b - S02's text-shadow rings, in deep brown here; pv.css). The arc is sized to the words once the font is in. */
      const txt = ttl.textContent.trim(), NS = "http://www.w3.org/2000/svg";
      ttl.innerHTML = '<svg class="sgw-arc" xmlns="' + NS + '" aria-hidden="true"><defs>' +
        '<pattern id="sgPaint" patternUnits="userSpaceOnUse" width="21" height="80" patternTransform="rotate(7)">' +
        '<rect width="7" height="80" fill="#A93816"/><rect x="7" width="3" height="80" fill="#932C10"/>' +
        '<rect x="10" width="7" height="80" fill="#B4421C"/><rect x="17" width="4" height="80" fill="#9E3214"/></pattern>' +
        '</defs><g class="sgw-words"></g></svg>' +
        '<span class="sr-only"></span>';
      ttl.lastChild.textContent = txt;
      /* (user 2026-12-03: "no gap between any text … all the text should be under the shiro rekha") each WORD is one straight run of
         text - shaped whole, its top line unbroken - set on the arc at its own point and turned to its slope; only the words have gaps
         between them (a textPath placed each letter on the curve by itself, and the top line broke between them) */
      const words = txt.split(/\s+/).filter(Boolean);
      const fit = ()=>{ const svg = ttl.firstChild, G = svg.querySelector(".sgw-words"), fs = parseFloat(getComputedStyle(ttl).fontSize) || 60;
        G.innerHTML = words.map(w => '<g><text class="sgw-b" text-anchor="middle">' + w + '</text><text class="sgw-t" text-anchor="middle">' + w + '</text></g>').join("");
        const ws = [...G.querySelectorAll(".sgw-t")].map((t, i)=> t.getComputedTextLength() || words[i].length * fs * .45);
        const sp = fs * .38, len = ws.reduce((x, y)=> x + y, 0) + sp * (words.length - 1), pad = 14, W = len + 2 * pad + 8, sag = Math.round(W * .045);
        const base = fs * 1.05 + sag + pad;                                     // the ends' baseline; the middle rises by sag
        svg.setAttribute("width", W.toFixed(0)); svg.setAttribute("height", (base + fs * .38 + pad).toFixed(0));
        let x = W / 2 - len / 2;
        [...G.children].forEach((g, i)=>{ const cx = x + ws[i] / 2; x += ws[i] + sp;
          const u = (cx - pad) / (W - 2 * pad), y = base - 4 * sag * u * (1 - u), ang = Math.atan2(-4 * sag * (1 - 2 * u), W - 2 * pad) * 180 / Math.PI;
          g.children[0].setAttribute("transform", "translate(" + cx.toFixed(1) + " " + (y + 4.8).toFixed(1) + ") rotate(" + ang.toFixed(2) + ")");
          g.children[1].setAttribute("transform", "translate(" + cx.toFixed(1) + " " + y.toFixed(1) + ") rotate(" + ang.toFixed(2) + ")"); }); };
      fit(); if(document.fonts && document.fonts.ready) document.fonts.ready.then(fit); }
    const reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    const kids = [...root.querySelectorAll(".sgp-kid")], pcs = [...root.querySelectorAll(".sgp-pc")];
    const KIND = ["castle", "tens", "addv"].find(c => root.classList.contains("sgp-" + c)) || "house", TAKE = !!L.ART[KIND].take;
    const plan = L.build(KIND, L.MID, L.BASE);
    /* TEMPO: every move of the children x this (user 2026-10-15: "the motion of the characters on the first screen is too
       fast") - the swoosh in, the leans, the hops, a block's hop into place and the gaps between them */
    const T = 2.2;   // (1.7 still read as fast - user 2026-10-15 "they are more faster now, reduce their speed")
    const q = (e, s)=> e.querySelector(s), wait = ms => new Promise(r => setTimeout(r, ms));
    const dir = s => s ? -1 : 1;                                                // toward the middle: the left child faces right
    const sound = f =>{ try{ f(); }catch(e){} };
    /* each pose picture at the one scale, standing on the child's foot point; the blocks in the carry pose's hands */
    const layout = k =>{
      const ims = [...k.querySelectorAll(".sgp-pose")];
      ims.forEach(im =>{ const H = im.classList.contains("sgp-round") ? 118 : L.FIG_H * (im.naturalHeight || L.FILE_H) / L.FILE_H;
        im.style.height = H.toFixed(1) + "px"; im.dataset.w = ((im.naturalWidth || 120) * H / (im.naturalHeight || 224)).toFixed(1); im.dataset.h = H.toFixed(1); });
      const carry = ims.find(im => im.dataset.for.split(" ").includes("carry")), idle = ims.find(im => im.dataset.for.split(" ").includes("idle"));
      const W = +carry.dataset.w, H = +carry.dataset.h, s = k.classList.contains("sgp-r") ? 1 : 0;
      const hands = (L.HANDS[k.dataset.who] || [[.2, .55], [.8, .55]]).slice();
      if(!s) hands.reverse();                                                   // the hand nearer the build gives first
      [...k.querySelectorAll(".sgp-held")].forEach((b, j)=>{ const [fx, fy] = hands[j % 2], w = parseFloat(b.style.width), h = parseFloat(b.style.height);
        b.style.scale = Math.min(1, 34 / w).toFixed(3);
        b.style.left = ((fx - .5) * W - w / 2).toFixed(1) + "px"; b.style.top = (-H + fy * H - h / 2).toFixed(1) + "px"; });
      const sh = q(k, ".sgp-shd"), iw = +idle.dataset.w * .92;                 // the contact shadow: the feet and a little round them
      sh.style.width = iw.toFixed(0) + "px"; sh.style.left = (-iw / 2).toFixed(0) + "px"; };
    /* a pose change is a cut, not a cross-fade (two half-seen poses read as a double child), hidden by a quick squash */
    const pose = (k, n, pop)=>{ k.querySelectorAll(".sgp-pose").forEach(im => im.classList.toggle("on", im.dataset.for.split(" ").includes(n)));
      if(pop) q(k, ".sgp-fw").animate([{ scale: "1.07 .93" }, { scale: ".98 1.03", offset: .55 }, { scale: "1 1" }], { duration: 220, easing: "ease-out" }); };
    const sides = (CARD.landing_hero || {}).walk ? kids.map(k => pvChar(k.dataset.who, "side")).filter(Boolean).map(f =>{ const im = new Image(); im.src = f; return im; }) : [];
    const ready = Promise.all([...root.querySelectorAll(".sgp-pose"), ...sides].map(im => (im.decode ? im.decode() : Promise.resolve()).catch(()=>{})))
      .then(()=>{ kids.forEach(k =>{ layout(k); pose(k, reduce || TAKE ? "idle" : "carry"); }); });   // (take: they come empty-handed)
    /* the moves */
    const tilt = k => q(k, ".sgp-tilt"), fw = k => q(k, ".sgp-fw"), move = k => q(k, ".sgp-move");
    /* the shadow moves with the child (user 2026-10-15 "when they are dancing their shadow is not changing"): a lean swings
       it the same way (it lies flipped on the floor, so its rotation is the mirror one); in a hop it stays on the floor
       and shrinks and fades while the child is up, darkest again as they land */
    const cast = k => q(k, ".sgp-cast"), contact = k => q(k, ".sgp-shd");
    const lean = (s, deg, ms)=>{ const d = dir(s) * deg, o = { duration: ms * T, easing: "ease-in-out" };
      cast(kids[s]).animate([{ rotate: "0deg" }, { rotate: -d * 1.6 + "deg", offset: .4 }, { rotate: -d * 1.6 + "deg", offset: .6 }, { rotate: "0deg" }], o);
      return tilt(kids[s]).animate([{ rotate: "0deg" }, { rotate: d + "deg", offset: .4 }, { rotate: d + "deg", offset: .6 }, { rotate: "0deg" }], o); };
    const hop = (s, n, hgt)=>{ const k = kids[s], h = hgt || 18, o = { duration: 560 * T, iterations: n, easing: "ease-out" };
      const up = (el, sc, f)=>{ const b = parseFloat(getComputedStyle(el).opacity) || 1;   // from its own resting darkness
        el.animate([{ scale: "1", opacity: b }, { scale: sc, opacity: b * f, offset: .4, easing: "ease-in" }, { scale: "1", opacity: b, offset: .62 }, { scale: "1", opacity: b }], o); };
      up(cast(k), (1 - h / 90).toFixed(2), .55); up(contact(k), (1 - h / 45).toFixed(2), .35);
      return fw(k).animate([{ translate: "0 0" }, { translate: "0 " + -h + "px", offset: .4, easing: "ease-in" }, { translate: "0 0", offset: .62 },
        { translate: "0 2px", offset: .74 }, { translate: "0 0" }], o); };
    const fx = (cls, x, y, frames, ms)=>{ const e = document.createElement("i"); e.className = cls; e.style.left = x + "px"; e.style.top = y + "px"; root.appendChild(e);
      e.animate(frames, { duration: ms, easing: "cubic-bezier(.2,.8,.4,1)" }).onfinish = ()=> e.remove(); };
    const sparkle = (x, y, big)=> fx("sgp-spk" + (big ? " big" : ""), x, y,
      [{ scale: "0", rotate: "0deg", opacity: 1 }, { scale: "1", rotate: "45deg", opacity: 1, offset: .45 }, { scale: "0", rotate: "90deg", opacity: 0 }], big ? 900 : 760);
    const burst = (x, y)=>{ for(let i = 0; i < 14; i++){ const a = i / 14 * Math.PI * 2 + Math.random() * .3, r = 70 + Math.random() * 50;
      fx("sgp-spk conf c" + (i % 4), x, y, [{ translate: "0 0", scale: ".3", opacity: 1 }, { translate: Math.cos(a) * r + "px " + (Math.sin(a) * r * .7 - 20) + "px", scale: "1", opacity: 1, offset: .55 },
        { translate: Math.cos(a) * r * 1.15 + "px " + (Math.sin(a) * r * .7 + 14) + "px", scale: ".6", opacity: 0 }], 1100); } };
    /* the dust a skidding child kicks up behind their feet */
    const dust = s =>{ const x0 = L.KID_X[s] - dir(s) * 26;
      for(let i = 0; i < 7; i++){ const dx = -dir(s) * (14 + Math.random() * 44), dy = -(6 + Math.random() * 22);
        fx("sgp-dust", x0 + (Math.random() - .5) * 24, L.FEET - 6, [{ translate: "0 0", scale: ".4", opacity: .85 }, { translate: dx + "px " + dy + "px", scale: (1.2 + Math.random() * .8).toFixed(2), opacity: 0 }],
           520 + Math.random() * 260); } };
    /* the entrance: a calm glide in (user 2026-10-15: the dash in from beyond the card's edge read as too fast) - each child
       fades in ~200px out from their spot, glides over leaning a little into it, a small settle, still */
    const zoom = s =>{ const k = kids[s], d = dir(s), far = 200;
      sound(()=> playSfxFile("sfx_whoosh", .75));
      move(k).animate([{ translate: -d * far + "px 0", opacity: 0 }, { translate: -d * far * .8 + "px 0", opacity: 1, offset: .15 },
        { translate: d * 6 + "px 0", opacity: 1, offset: .75, easing: "ease-in-out" }, { translate: "0 0", opacity: 1 }],
        { duration: 680 * T, easing: "cubic-bezier(.12,.62,.3,1)", fill: "both" });
      tilt(k).animate([{ rotate: d * 5 + "deg", filter: "blur(2px)" }, { rotate: d * 4 + "deg", filter: "blur(1px)", offset: .45 },
        { rotate: -d * 3 + "deg", filter: "blur(0px)", offset: .7 }, { rotate: "0deg", filter: "blur(0px)" }],
        { duration: 680 * T, easing: "ease-out" });
      q(k, ".sgp-lines").animate([{ opacity: 0, scale: ".3 1" }, { opacity: .5, scale: "1 1", offset: .3 }, { opacity: 0, scale: "1.2 1", offset: .65 }, { opacity: 0 }],
        { duration: 680 * T, easing: "ease-out" });
      setTimeout(()=> dust(s), 400 * T); };
    const k_ = ()=> root.getBoundingClientRect().width / 772 || 1;
    const ctr = (e, o)=>{ const r = e.getBoundingClientRect(), z = k_(); return { x: (r.left + r.width / 2 - o.left) / z, y: (r.bottom - o.top) / z }; };
    /* a block from the hand into its place: the child leans in, the block hops across in a small arc, lands, settles */
    const put = async i =>{
      const p = plan[i], s = p[6], kd = kids[s], held = q(kd, '.sgp-held[data-i="' + i + '"]'), pc = pcs[i], gh = q(root, '.sgp-ghost[data-i="' + i + '"]');
      lean(s, 7, 620); await wait(150 * T);
      const o = root.getBoundingClientRect(), a = ctr(held, o), sc = parseFloat(held.style.scale) || 1;
      const dx = a.x - p[1], dy = a.y - p[2], apex = Math.min(a.y, p[2] - p[4]) - 34 - p[2], F = [];
      held.style.visibility = "hidden"; pc.classList.add("on");
      const pcs_ = q(root, '.sgp-pcs[data-i="' + i + '"]'); if(pcs_) setTimeout(()=> pcs_.classList.add("on"), 470 * T);   // its shadow, as it lands
      for(let j = 0; j <= 10; j++){ const t = j / 10, y = (1 - t) * (1 - t) * dy + 2 * (1 - t) * t * (2 * apex - dy / 2);
        F.push({ translate: (dx * (1 - t)).toFixed(1) + "px " + y.toFixed(1) + "px", rotate: (dir(s) * -24 * (1 - t)).toFixed(1) + "deg",
                 scale: (sc + (1 - sc) * t).toFixed(3), offset: t * .76 }); }
      F.push({ translate: "0 0", rotate: "0deg", scale: "1.14 .84", offset: .87 }, { translate: "0 0", rotate: "0deg", scale: "1 1" });
      pc.animate(F, { duration: 640 * T, easing: "linear" });
      setTimeout(()=> pc.classList.add("landed"), 640 * T * .76);   // (in its gap: the carried cube becomes the drawing's own piece)
      setTimeout(()=>{ if(gh) gh.classList.add("gone"); sparkle(p[1] + (Math.random() - .5) * 10, p[2] - p[4] * .7);
        sound(()=> _tone([700, 470], "triangle", .1, .07)); }, 500 * T);
      if(![...kd.querySelectorAll(".sgp-held")].some(e => e.style.visibility !== "hidden")) setTimeout(()=> pose(kd, "idle", true), 420 * T); };
    /* take (subtraction): the child leans in, the red top hops off the tower in a small arc into their hands */
    const take = async i =>{
      const p = plan[i], s = p[6], kd = kids[s], held = q(kd, '.sgp-held[data-i="' + i + '"]'), pc = pcs[i];
      lean(s, 7, 620); await wait(150 * T);
      const o = root.getBoundingClientRect(), a = ctr(held, o), sc = parseFloat(held.style.scale) || 1;
      const dx = a.x - p[1], dy = a.y - p[2], apex = Math.min(a.y, p[2] - p[4]) - 34 - p[2];
      const F = [{ translate: "0 0", rotate: "0deg", scale: "1 1", offset: 0 }, { translate: "0 0", rotate: "0deg", scale: "1.14 .84", offset: .12 }];
      for(let j = 1; j <= 10; j++){ const t = j / 10, y = 2 * (1 - t) * t * (2 * apex - dy / 2) + t * t * dy;
        F.push({ translate: (dx * t).toFixed(1) + "px " + y.toFixed(1) + "px", rotate: (dir(s) * -24 * t).toFixed(1) + "deg",
                 scale: (1 + (sc - 1) * t).toFixed(3), offset: .12 + t * .88 }); }
      sparkle(p[1] + (Math.random() - .5) * 10, p[2] - p[4] * .7); sound(()=> _tone([470, 700], "triangle", .1, .07));
      const sh = q(root, '.sgp-pcs[data-i="' + i + '"]'); if(sh) setTimeout(()=>{ sh.style.transition = "opacity .25s"; sh.style.opacity = "0"; }, 120 * T);   // its shadow, as it lifts
      await pc.animate(F, { duration: 640 * T, easing: "linear" }).finished.catch(()=>{});
      pc.style.visibility = "hidden"; held.style.visibility = "visible"; pose(kd, "carry", true); };
    const twinkle = ()=>{ const p = pcs[Math.floor(Math.random() * pcs.length)], b = plan[+p.dataset.i];
      sparkle(b[1] + (Math.random() - .5) * b[3] * .6, b[2] - b[4] * (.4 + Math.random() * .5)); };
    /* while the screen waits: one child at a time leans in to admire it, now and then a hop; a twinkle on the build */
    const play = ()=>{ let n = 0;
      const iv = setInterval(()=>{
        if(!root.isConnected){ clearInterval(iv); return; }
        if(!root.getClientRects().length) return;                                 // (the landing is not showing)
        const s = n++ % 2; lean(s, 2, 1100); if(n % 3 === 0) hop(s, 1, 10); twinkle(); }, 2400 * T); };
    const top = Math.min(...plan.map(p => p[2] - p[4]));
    /* the tens cover (ART.tens), in step with the greeting: each beat waits for its word in the clip (landing_hero.beats);
       if the clip is not playing (blocked, or over) the clock from the greeting's start stands in, a second late at most */
    const shadow = (i, on)=>{ const e = q(root, '.sgp-pcs[data-i="' + i + '"]'); if(e) e.classList.toggle("on", on); };
    const BT = (CARD.landing_hero || {}).beats || { glide: .3, drop: 1.3, lean: 2.6, rise: 2.9, open: 3.7, take: 4.2, cheer: 4.7, end: 5 };
    const until = t => new Promise(r =>{ const t0 = window.__sgT0 || Date.now(), tick = ()=>{
      const a = typeof currentAudio !== "undefined" ? currentAudio : null;
      if((a && !a.paused && a.currentTime >= t) || (Date.now() - t0) / 1000 >= t + 1) return r();
      setTimeout(tick, 25); }; tick(); });
    const tens = async ()=>{
      const idx = plan.map((p, i)=> i), own = idx.filter(i => !plan[i][8]), out = idx.filter(i => plan[i][8]);
      const pile = out.filter(i => plan[i][6] === undefined).sort((a, b)=> plan[a][7] - plan[b][7]), mine = out.filter(i => plan[i][6] !== undefined);
      const rods = own.filter(i => plan[i][5] === "pv_rod11"), ri = rods[rods.length - 1], rp = plan[ri], rod = pcs[ri];
      root.classList.add("go"); window.__sgT0 = window.__sgT0 || Date.now();   // (no greeting: the clock from now)
      /* "नमस्ते दोस्त" - the children glide in */
      await until(BT.glide); zoom(0); setTimeout(()=> zoom(1), 160);
      /* "मैं हूँ स्विफ्टी" - the blocks drop in one by one: a squash as each lands, a knock */
      await until(BT.drop); root.classList.add("dropped");
      own.forEach((i, n)=> setTimeout(()=>{ pcs[i].classList.add("on");
        pcs[i].animate([{ translate: "0 -90px", scale: "1", opacity: 0, easing: "cubic-bezier(.55,0,1,.6)" }, { translate: "0 0", scale: "1", opacity: 1, offset: .55 },
          { translate: "0 0", scale: "1.16 .84", offset: .7 }, { translate: "0 -5px", scale: ".96 1.05", offset: .85 }, { translate: "0 0", scale: "1 1" }], { duration: 520, easing: "ease-out" });
        setTimeout(()=>{ shadow(i, true); sound(()=> PVSFX.land()); }, 290); }, n * 110));
      /* "आज हम" - Madhav leans in toward the rods */
      await until(BT.lean); lean(0, 8, 520);
      /* "दहाई" - the rod beside the cubes rises, glows, sparkles and wobbles, till ... */
      await until(BT.rise);
      const LIFT = 18, cx = rp[1], cy = rp[2] - LIFT - rp[4] / 2, wob = Math.max(400, (BT.open - BT.rise) * 1000);
      sound(()=> PVSFX.move()); rod.classList.add("sgp-glow");
      const spk = setInterval(()=> sparkle(cx + (Math.random() - .5) * 34, cy + (Math.random() - .5) * rp[4] * .9), 130);
      rod.animate([{ translate: "0 0", rotate: "0deg" }, { translate: "0 " + -LIFT + "px", rotate: "0deg", offset: .25 },
        { translate: "0 " + -LIFT + "px", rotate: "-6deg", offset: .42 }, { translate: "0 " + -LIFT + "px", rotate: "6deg", offset: .6 },
        { translate: "0 " + -LIFT + "px", rotate: "-4deg", offset: .78 }, { translate: "0 " + -LIFT + "px", rotate: "0deg", scale: "1.1 1", offset: .92 },
        { translate: "0 " + -LIFT + "px", rotate: "0deg", scale: "1 1" }], { duration: wob, easing: "ease-in-out", fill: "forwards" });
      /* "खोलकर" - it breaks: in its place its ten cubes, stacked as it was (the burst) ... */
      await until(BT.open); clearInterval(spk);
      const c = plan[out[0]][3], step = c * 93.2 / 147, rodBot = rp[2] - LIFT;
      const at = j => ({ x: cx, y: rodBot - j * step });                       // the rod's j-th cube from the bottom (its foot point)
      rod.style.visibility = "hidden"; shadow(ri, false);
      burst(cx, cy); sound(()=> PVSFX.magic()); sparkle(cx, cy, true);
      const hold = {};
      out.forEach(i =>{ const p = plan[i], f = at(p[9]);
        pcs[i].classList.add("on"); pcs[i].style.zIndex = 50 + p[9];
        hold[i] = pcs[i].animate([{ translate: (f.x - p[1]).toFixed(1) + "px " + (f.y - p[2]).toFixed(1) + "px" }], { duration: 1, fill: "forwards" }); });
      /* ... and eight of them hop off, top first, in tumbling arcs, and stack with the two into the pyramid */
      await wait(140);
      pile.forEach((i, n)=> setTimeout(()=>{
        const p = plan[i], f = at(p[9]), dx = f.x - p[1], dy = f.y - p[2], apex = Math.min(dy, 0) - 40 - n * 2, F = [];
        for(let j = 0; j <= 10; j++){ const t = j / 10, y = (1 - t) * (1 - t) * dy + 2 * (1 - t) * t * apex;
          F.push({ translate: (dx * (1 - t)).toFixed(1) + "px " + y.toFixed(1) + "px", rotate: (-200 * (1 - t) * (1 - t)).toFixed(0) + "deg", scale: "1 1", offset: t * .78 }); }
        F.push({ translate: "0 0", rotate: "0deg", scale: "1.18 .8", offset: .88 }, { translate: "0 0", rotate: "0deg", scale: "1 1" });
        hold[i].cancel(); sound(()=> PVSFX.appear());
        pcs[i].animate(F, { duration: 440, easing: "linear" });
        setTimeout(()=>{ pcs[i].style.zIndex = 20 + i; shadow(i, true); sound(()=> PVSFX.land()); if(n % 3 === 2) sparkle(p[1], p[2] - p[4]); }, 440 * .78); }, n * 45));
      setTimeout(()=> rod.classList.remove("sgp-glow"), 300);
      /* "घटाना" - the last two fly out of it into the children's hands, held up */
      await until(BT.take);
      const o = root.getBoundingClientRect();
      const took = Promise.all(mine.map(i =>{ const p = plan[i], s = p[6], kd = kids[s], held = q(kd, '.sgp-held[data-i="' + i + '"]');
        const f = at(p[9]), a = ctr(held, o), sc = parseFloat(held.style.scale) || 1;
        const x0 = f.x - p[1], y0 = f.y - p[2], x1 = a.x - p[1], y1 = a.y - p[2], apex = Math.min(y0, y1) - 34, F = [];
        for(let j = 0; j <= 10; j++){ const t = j / 10, y = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * apex + t * t * y1;
          F.push({ translate: (x0 + (x1 - x0) * t).toFixed(1) + "px " + y.toFixed(1) + "px", rotate: (dir(s) * -24 * t).toFixed(1) + "deg", scale: (1 + (sc - 1) * t).toFixed(3) }); }
        hold[i].cancel(); lean(s, 5, 300); sound(()=> _tone([470, 700], "triangle", .1, .07));
        return pcs[i].animate(F, { duration: 360, easing: "ease-in-out" }).finished.catch(()=>{}).then(()=>{
          pcs[i].style.visibility = "hidden"; held.style.visibility = "visible"; pose(kd, "carry", true); }); }));
      /* "सीखेंगे" - the cheer (on its word, not on the flight's end) */
      await until(BT.cheer);
      root.classList.add("built");
      const tp = Math.min(...pile.map(i => plan[i][2] - plan[i][4]));
      burst(L.MID + L.ART.tens.PX, tp); sparkle(L.MID - 60, top + 10, true); sparkle(L.MID + 90, tp - 10, true);
      sound(()=> _tone([660, 880, 1180], "sine", .5, .1));
      kids.forEach(kd => pose(kd, "cheer", true)); hop(0, 1, 14); setTimeout(()=> hop(1, 1, 16), 110);
      await took; await until(BT.end); await wait(500); };
    /* landing_hero.walk (user 2026-11-02 - the cover after the game): each child walks in side-on from beyond the card's
       edge, as in the game (pvWalk, its kids[].side), and turns to the front at their spot. The walkers move in a layer
       the size of the card's picture that clips them, so they come out from behind its rounded edge. */
    const SIDE = ((CARD.slides.find(x => x.type === "ADD_GAME") || {}).data || {}).kids || [];
    /* carry (user 2026-11-02 "both will have their blocks in their hands, walk in, stop, then all the blocks get added";
       "feel like the blocks are on the kids hand"): each child's blocks, small (SC), resting on their hands as one would
       carry them - the rods lying across, the cubes in a row on top (bundle: each piece's middle from the hands' point, and
       its turn). In the walker on the side picture's hands (dress: they bob with the steps); standing, the child holds
       them out in the carry pose (char_<who>_carry) on its palms (L.PALMS) - the cover's own pieces there (held[i]) */
    const SC = (CARD.landing_hero||{}).construct ? .26 : .5, held = {};
    const bundle = s =>{ const own = plan.map((p, i)=> i).filter(i => mine(i) === s), rods = own.filter(isRod), cubes = own.filter(i => !isRod(i)), out = {};
      if((CARD.landing_hero||{}).construct){const cols=Math.min(5,own.length),cw=plan[own[0]][3]*SC+.4,ch=plan[own[0]][4]*SC-.4;
        own.forEach((i,j)=>out[i]={x:(j%cols-(cols-1)/2)*cw,y:-(Math.floor(j/cols)+.5)*ch,r:0});return out;}
      const th = plan[rods[0] || own[0]][3] * SC + 1;                           // (a lying rod's thickness)
      rods.forEach((i, j)=>{ out[i] = { x: 0, y: -(j + .5) * th, r: 90 }; });
      cubes.forEach((i, j)=>{ const c = plan[i][3] * SC + 1.5, ch = plan[i][4] * SC;
        out[i] = { x: (j + .5 - cubes.length / 2) * c, y: -rods.length * th - ch / 2, r: 0 }; });
      return out; };
    const palm = (s, side)=> (L.PALMS[kids[s].dataset.who] || {})[side] || (side === "side" ? [.75, .45] : [.5, .47]);
    const dress = s => (bob, W, H)=>{ const b = bundle(s), [fx, fy] = palm(s, "side"), ax = W * fx, ay = H * fy + 2;
      Object.keys(b).forEach(i =>{ const p = plan[i], o = b[i], im = document.createElement("img"); im.src = "assets/" + p[5] + (p[5].endsWith(".svg")?"":".webp"); im.alt = "";
        Object.assign(im.style, { left: (ax + o.x - p[3] * SC / 2) + "px", top: (ay + o.y - p[4] * SC / 2) + "px", width: p[3] * SC + "px", height: p[4] * SC + "px", rotate: o.r + "deg" });
        bob.appendChild(im); }); };
    const hold = s =>{ const b = bundle(s), im = q(kids[s], '.sgp-pose[data-for~="carry"]') || q(kids[s], '.sgp-pose[data-for~="idle"]');
      const Hc = +im.dataset.h || L.FIG_H, Wc = +im.dataset.w || Hc * .35, [fx, fy] = palm(s, "front");
      const ax = L.KID_X[s] + (fx - .5) * Wc, ay = L.FEET - Hc + fy * Hc + 3;
      pose(kids[s], "carry");
      Object.keys(b).forEach(i =>{ const p = plan[i], o = b[i], e = pcs[i];
        const h = held[i] = { x: ax + o.x - p[1], y: ay + o.y - (p[2] - p[4] / 2), s: SC, r: o.r };   // (about the piece's middle)
        // The carried pieces belong to the figure's movement layer, so its
        // hands, leaning body and blocks always move together.
        tilt(kids[s]).appendChild(e);e.dataset.carried="1";
        Object.assign(e.style,{left:(ax-L.KID_X[s]+o.x-p[3]/2)+"px",top:(ay-L.FEET+o.y-p[4]/2)+"px",transformOrigin:"50% 50%",translate:"0 0",scale:String(SC),rotate:o.r+"deg",zIndex:50+ +i});e.classList.add("on"); }); };
    const walkIn = (s, carry)=>{ const k = kids[s], who = k.dataset.who, S = (SIDE.find(x => x.who === who) || {}).side, src = pvChar(who, "side"), card = root.closest(".sg-card");
      if(!S || !src || !card){ zoom(s); return Promise.resolve(); }
      const z = k_(), rr = root.getBoundingClientRect(), cr = card.getBoundingClientRect(), B = 9;   // (9: the picture's inset in the card)
      const cl = { x: (cr.left + B - rr.left) / z, y: (cr.top + B - rr.top) / z, w: (cr.width - 2 * B) / z, h: (cr.height - 2 * B) / z };
      const clip = document.createElement("div"); clip.className = "sgp-clip";
      Object.assign(clip.style, { left: cl.x + "px", top: cl.y + "px", width: cl.w + "px", height: cl.h + "px", borderRadius: (37 / z) + "px" }); root.appendChild(clip);
      const idle = q(k, '.sgp-pose[data-for~="idle"]'), H = (+idle.dataset.h || L.FIG_H) * S.h, W = H * S.ar;
      const x1 = L.KID_X[s], x0 = s ? cl.x + cl.w + W * .6 : cl.x - W * .6, d = x1 - x0;
      return pvWalk(clip, "gm-walk", src, S, H, x0 - cl.x, L.FEET - cl.y, d, Math.abs(d) / .3, carry ? dress(s) : null).then(()=>{ clip.remove();
        move(k).style.opacity = "1"; if(carry) hold(s); fw(k).animate([{ scale: ".5 1" }, { scale: "1 1" }], { duration: 220, easing: "ease-out" });   // (the turn to the front)
        dust(s); }); };
    const enter = (s, carry)=> (CARD.landing_hero || {}).walk ? walkIn(s, carry) : (zoom(s), Promise.resolve());
    /* landing_hero.pile (user 2026-11-02 "simplify - just blocks with animation that summarise this file"): no written sum.
       The two numbers' blocks come together into one pile in the middle - the ones first, then the tens (the lesson's
       rule) - each child leaning in as theirs hop over; the pile glows; the cheer. kind: "o" | "t" */
    const isRod = i => plan[i][5] === "pv_rod11", mine = i => plan[i][6]===0||plan[i][6]===1?plan[i][6]:plan[i][1] < L.MID ? 0 : 1;
    const slots = (()=>{ const h = CARD.landing_hero || {}, n = (+h.a || 0) + (+h.b || 0), t = Math.floor(n / 10), u = n % 10;
      const r = plan.find((p, i)=> isRod(i)) || plan[0], w = r[3], ch = (plan.find((p, i)=> !isRod(i)) || r)[4], B = r[2];
      const W = t * (w + 4) + (u ? 8 + Math.ceil(u / 5) * (w + 2) : 0), x0 = L.MID - W / 2;
      return { t: [...Array(t)].map((_, j)=> ({ x: x0 + j * (w + 4) + w / 2, y: B })),
               o: [...Array(u)].map((_, j)=> ({ x: x0 + t * (w + 4) + 8 + Math.floor(j / 5) * (w + 2) + w / 2, y: B - (j % 5) * (ch + 2) })) }; })();
    const gather = async kind =>{
      const list = plan.map((p, i)=> i).filter(i => isRod(i) === (kind === "t")).sort((a, b)=> mine(a) - mine(b));
      [0, 1].forEach(s => list.some(i => mine(i) === s) && setTimeout(()=> lean(s, 7, 520), s * 300));
      await Promise.all(list.map((i, n)=> wait(n * 90).then(()=>{ const p = plan[i], to = slots[kind][n]; if(!to) return;
        if(pcs[i].dataset.carried){const rr=root.getBoundingClientRect(),r=pcs[i].getBoundingClientRect(),z=k_();
          held[i]={x:(r.left+r.width/2-rr.left)/z-p[1],y:(r.top+r.height/2-rr.top)/z-(p[2]-p[4]/2),s:SC,r:isRod(i)?90:0};
          root.appendChild(pcs[i]);Object.assign(pcs[i].style,{left:(p[1]-p[3]/2)+"px",top:(p[2]-p[4])+"px"});delete pcs[i].dataset.carried;
        }
        const h = held[i] || { x: 0, y: 0, s: 1, r: 0 }, dx = to.x - p[1], dy = to.y - p[2], apex = Math.min(h.y, dy) - 46, F = [];   // (from the hands, when held)
        for(let j = 0; j <= 10; j++){ const t = j / 10, sc = (h.s + (1 - h.s) * t).toFixed(3);
          F.push({ translate: (h.x + (dx - h.x) * t).toFixed(1) + "px " + ((1 - t) * (1 - t) * h.y + 2 * (1 - t) * t * apex + t * t * dy).toFixed(1) + "px",
                   scale: sc + " " + sc, rotate: (h.r * (1 - t)).toFixed(1) + "deg", offset: t * .8 }); }
        F.push({ translate: dx + "px " + dy + "px", scale: "1.16 .84", rotate: "0deg", offset: .9 }, { translate: dx + "px " + dy + "px", scale: "1 1", rotate: "0deg" });
        shadow(i, false); pcs[i].style.zIndex = 60 + n; sound(()=> PVSFX.appear());
        return pcs[i].animate(F, { duration: 480, easing: "linear", fill: "forwards" }).finished.catch(()=>{}).then(()=>{
          sound(()=> PVSFX.land()); if(n % 2 === 0) sparkle(to.x, to.y - p[4] * .6); }); })));
      await wait(250); };
    // The cover uses the game's toy-brick palette and one continuous build.
    // All 25 + 12 carried bricks stay in the scene and form a front-facing castle.
    const assembleCover=async still=>{
      const active=()=>root.isConnected&&document.body.classList.contains("is-start");
      const order=plan.map((p,i)=>i),targets=new Map(plan.map((p,i)=>[i,{x:p[1],y:p[2]-p[4]/2,s:1,r:0}]));
      const delays=order.map((_,i)=>i*3400/Math.max(1,order.length-1));
      const roofTop=Math.min(...plan.map(p=>p[2]-p[4]));
      root.classList.add("sgp-front-build");root.style.setProperty("--sg-feet",L.FEET+"px");
      root.dataset.buildTotal=String(order.length);
      const ground=document.createElement("i");ground.className="sgp-front-ground";
      Object.assign(ground.style,{left:(L.MID-112)+"px",top:(L.FEET-3)+"px"});root.appendChild(ground);
      const doorway=document.createElement("div");doorway.className="sgp-front-door";
      Object.assign(doorway.style,{left:(L.MID-32)+"px",top:(L.FEET-44)+"px"});
      doorway.innerHTML='<svg viewBox="0 0 64 44" aria-hidden="true"><defs><linearGradient id="coverGateDepth" x2="1" y2="1"><stop stop-color="#193F37" stop-opacity=".65"/><stop offset="1" stop-color="#386845" stop-opacity=".32"/></linearGradient></defs><path d="M2 44V26C2 11 15 2 32 2s30 9 30 24v18" fill="url(#coverGateDepth)"/><path d="M8 44V27C8 15 18 8 32 8" fill="none" stroke="#173D33" stroke-opacity=".22" stroke-width="3"/></svg>';
      root.appendChild(doorway);
      root.querySelectorAll(".sgp-pcs").forEach(e=>e.style.opacity="0");
      const place=async(i,n)=>{
        if(!still)await wait(delays[n]);if(!active())return;
        const e=pcs[i],p=plan[i],to=targets.get(i),owner=mine(i);
        let from={x:to.x,y:to.y,s:to.s,r:to.r};
        if(!still){const rr=root.getBoundingClientRect(),r=e.getBoundingClientRect(),z=k_();
          from={x:(r.left+r.width/2-rr.left)/z,y:(r.top+r.height/2-rr.top)/z,s:SC,r:isRod(i)?90:0};}
        e.getAnimations().forEach(a=>a.cancel());root.appendChild(e);delete e.dataset.carried;
        Object.assign(e.style,{left:(to.x-p[3]/2)+"px",top:(to.y-p[4]/2)+"px",translate:"0 0",scale:String(to.s),rotate:to.r+"deg",transformOrigin:"50% 50%",zIndex:50+n});
        e.classList.add("on","sgp-front-piece");e.dataset.buildOrder=String(n);
        if(!still){
          lean(owner,4,260);const apex=Math.min(from.y,to.y)-35,F=[];
          for(let j=0;j<=12;j++){const t=j/12,x=from.x+(to.x-from.x)*t,y=(1-t)*(1-t)*from.y+2*(1-t)*t*apex+t*t*to.y;
            F.push({translate:(x-to.x)+"px "+(y-to.y)+"px",scale:String(from.s+(to.s-from.s)*t),rotate:(from.r+(to.r-from.r)*t)+"deg",offset:t*.86});}
          F.push({translate:"0 0",scale:(to.s*1.06)+" "+(to.s*.95),rotate:to.r+"deg",offset:.94},{translate:"0 0",scale:String(to.s),rotate:to.r+"deg"});
          if(!kids[owner].querySelector(".sgp-pc[data-carried]"))pose(kids[owner],"cheer",true);
          await e.animate(F,{duration:620,easing:"linear",fill:"forwards"}).finished.catch(()=>{});
          if(!active())return;sound(()=>PVSFX.land());sparkle(to.x,to.y, false);
        }
        e.dataset.placed="1";
      };
      const stop=still?()=>{}:PVSFX.assemble(4100,active);
      try{await Promise.all(order.map(place));}finally{stop();}
      if(!active())return;root.classList.add("built");
      doorway.classList.add("on");
      kids.forEach(k=>pose(k,"cheer",!still));
      if(!still){burst(L.MID,roofTop+34);sound(()=>PVSFX.buildFinish());hop(0,2,14);hop(1,2,16);await wait(650);}
    };
    /* the addition cover (ART.addv), in step with the greeting as the tens cover is */
    const addv = async ()=>{
      const idx = plan.map((p, i)=> i), vs = q(root, ".sgp-vsum"), ln = vs ? [...vs.children] : [], PILE = !!(CARD.landing_hero || {}).pile;
      const CARRY = PILE && !!(CARD.landing_hero || {}).walk;                  // (they bring their blocks in their hands)
      root.classList.add("go"); window.__sgT0 = window.__sgT0 || Date.now();
      await until(BT.glide); const came = Promise.all([enter(0, CARRY), wait(160).then(()=> enter(1, CARRY))]);
      await until(BT.drop); await came; root.classList.add("dropped");          // (the blocks once the children are in place - not under their feet)
      if(!CARRY) idx.forEach((i, n)=> setTimeout(()=>{ pcs[i].classList.add("on");
        pcs[i].animate([{ translate: "0 -90px", opacity: 0, easing: "cubic-bezier(.55,0,1,.6)" }, { translate: "0 0", opacity: 1, offset: .55 },
          { translate: "0 0", scale: "1.16 .84", offset: .7 }, { translate: "0 -5px", scale: ".96 1.05", offset: .85 }, { translate: "0 0", scale: "1 1" }], { duration: 520, easing: "ease-out" });
        setTimeout(()=>{ shadow(i, true); sound(()=> PVSFX.land()); }, 290); }, n * 110));
      if(PILE){ await wait(CARRY ? 850 : idx.length * 110 + 600);
        if((CARD.landing_hero||{}).construct){await assembleCover(false);return;}
        await until(BT.a); await gather("o");                                   // "आज हम" - the ones together
        await until(BT.b); await gather("t");                                   // "संख्याओं" - then the tens
        if(CARRY) kids.forEach(kd => pose(kd, "idle", true));                   // (their hands empty now)
        await until(BT.q);                                                      // "जोड़ना" - the pile: one number now
        idx.forEach((i, n)=> setTimeout(()=> pcs[i].classList.add("sgp-glow"), n * 40));
        sparkle(L.MID - 30, slots.t.length ? slots.t[0].y - 90 : 20, true); sparkle(L.MID + 40, slots.t.length ? slots.t[0].y - 60 : 40, true);
        await Promise.all([until(BT.cheer), wait(800)]); idx.forEach(i => pcs[i].classList.remove("sgp-glow"));   // (the glow seen a moment)
        root.classList.add("built"); burst(L.MID, (slots.t[0] || { y: 100 }).y - 70); sound(()=> _tone([660, 880, 1180], "sine", .5, .1));
        kids.forEach(kd => pose(kd, "cheer", true)); hop(0, 1, 14); setTimeout(()=> hop(1, 1, 16), 110);
        await until(BT.end); await wait(500); return; }
      const line = (e, big)=>{ if(!e) return; e.classList.add("on"); sparkle(386 + (Math.random() - .5) * 40, e.offsetTop + 10, big); sound(()=> PVSFX.appear()); };
      await until(BT.a); line(ln[0]);
      await until(BT.b); line(ln[1]);
      await until(BT.q); line(ln[2]); line(ln[3], true);
      await until(BT.cheer);
      root.classList.add("built"); burst(386, 40); sound(()=> _tone([660, 880, 1180], "sine", .5, .1));
      kids.forEach(kd => pose(kd, "cheer", true)); hop(0, 1, 14); setTimeout(()=> hop(1, 1, 16), 110);
      await until(BT.end); await wait(500); };
    let started = false;
    const go = async ()=>{ if(started) return; started = true;
      await ready;
      if(reduce){ root.classList.add("go", "still", "built"); pcs.forEach(p => p.classList.add("on", "landed")); root.querySelectorAll(".sgp-pcs").forEach(p => p.classList.add("on"));
        if((CARD.landing_hero||{}).construct){kids.forEach(k=>move(k).style.opacity="1");await assembleCover(true);}done();return; }
      if(KIND === "addv"){ await addv(); done(); return; }
      if(L.ART[KIND].drop){ await tens(); done(); return; }
      if(TAKE){                                                                  // subtraction: the whole castle; each child takes a top away
        root.classList.add("go");
        await wait(380);
        zoom(0); await wait(240 * T); zoom(1); await wait(860 * T);
        await Promise.all(plan.map((p, i)=> i).filter(i => plan[i][6] === 0 || plan[i][6] === 1).map(i => take(i)));
        await wait(380);
        /* they stay (user 2026-10-22), each with their red top held up - the sibling's cheer: hops, sparkles, the chime */
        root.classList.add("built"); await wait(260);
        sparkle(L.MID - 44, top + 14, true); sparkle(L.MID + 50, top + 40, true);
        sound(()=> _tone([660, 880, 1180], "sine", .5, .1));
        kids.forEach(kd => pose(kd, "cheer", true)); hop(0, 2, 14); setTimeout(()=> hop(1, 2, 16), 110 * T);
        await wait(1300 * T);
        done(); return; }
      root.classList.add("go");                                                   // the half-built castle / house and its gaps
      await wait(380);
      zoom(0); await wait(240 * T); zoom(1); await wait(860 * T);
      const order = plan.map((p, i)=> i).filter(i => plan[i][6] === 0 || plan[i][6] === 1).sort((a, b)=> plan[a][7] - plan[b][7]);
      const steps = [...new Set(order.map(k => plan[k][7]))];                    // (pieces of the same order go in together)
      order.forEach(i => setTimeout(()=> put(i), 560 * T * steps.indexOf(plan[i][7])));
      await wait(560 * T * steps.length);
      await wait(380);
      plan.forEach((p, i)=>{ if(p[6] !== "pop") return; pcs[i].classList.add("on");               // the flag goes up
        const sh = q(root, '.sgp-pcs[data-i="' + i + '"]'); if(sh) setTimeout(()=> sh.classList.add("on"), 300 * T);
        pcs[i].animate([{ translate: "0 -24px", scale: ".4", opacity: 0 }, { translate: "0 2px", scale: "1.1", opacity: 1, offset: .6 }, { translate: "0 0", scale: "1" }],
                       { duration: 480 * T, easing: "cubic-bezier(.3,1.4,.5,1)" });
        sparkle(p[1] + 10, p[2] - 26, true); });
      root.classList.add("built");
      await wait(260);
      burst(L.MID, top + 34); sparkle(L.MID - 44, top + 14, true); sparkle(L.MID + 50, top + 40, true);
      sound(()=> _tone([660, 880, 1180], "sine", .5, .1));
      kids.forEach(kd => pose(kd, "cheer", true)); hop(0, 2, 14); setTimeout(()=> hop(1, 2, 16), 110 * T);
      await wait(1300 * T);
      kids.forEach(kd => pose(kd, "idle", true));
      await wait(250);
      done(); };   // then they stand still (user 2026-10-15: the idle leans / hops / twinkles distracted) - only their blinks
    /* the picture comes in on the greeting's "आज हम ... सीखेंगे" (user 2026-10-15), not on its "नमस्ते": card
       landing_hero.start_at = that word's time in vo_landing (s); it waits for the clip itself to reach it, so a slow
       start never puts it early. Never stranded: 2.5s past that time it comes in anyway. */
    const AT = +((CARD.landing_hero || {}).start_at) || 0;
    let greeted = false;
    /* the tens cover runs WITH the greeting (its beats are the greeting's words): it starts when the clip is really
       playing, its clock set from the clip. Sound refused (the live site, autoplay policy - the boot loader's tap
       normally unlocks it first): nothing moves yet, and the next "sg-greeting-start" (a tap) starts the greeting and the
       picture with it. A clip that cannot play at all (a missing file): the picture on its own clock, 4s on. */
    const withVoice = ()=>{ const t0 = Date.now(); let blocked = false;
      const onB = ()=>{ blocked = true; }; document.addEventListener("vo-blocked", onB, { once: true });
      const tick = ()=>{ if(started) return;
        const a = typeof currentAudio !== "undefined" ? currentAudio : null;
        if(a && !a.paused && a.currentTime > 0){ document.removeEventListener("vo-blocked", onB);
          window.__sgT0 = Date.now() - a.currentTime * 1000; go(); return; }
        if(blocked) return;                                                    // (the next "sg-greeting-start" tries again)
        if(Date.now() - t0 > 4000){ document.removeEventListener("vo-blocked", onB); go(); return; }
        setTimeout(tick, 30); };
      tick(); };
    document.addEventListener("sg-greeting-start", ()=>{ greeted = true; window.__sgT0 = Date.now();
      if(L.ART[KIND].drop){ withVoice(); return; }
      if(!AT){ go(); return; }
      const t0 = Date.now(), tick = ()=>{ if(started) return;
        const a = typeof currentAudio !== "undefined" ? currentAudio : null;
        if((a && !a.paused && a.currentTime >= AT) || Date.now() - t0 > AT * 1000 + 2500){ go(); return; }
        setTimeout(tick, 40); };
      tick(); });
    setTimeout(()=>{ if(!greeted) go(); }, 6000);          // (no greeting at all: the picture still comes in)
  }
};


/* VACHAN (एकवचन/बहुवचन) + any 2-category attribute reuse the GENERIC gender modules — identical
   mechanic, just different labels. A vachan game authors these types with the category in the
   "gender" field (e.g. "S"/"P"), the two labels, and (for pairs) f=singular / m=plural; it then
   inherits immediate tap-to-answer feedback, speak-word-on-tap, layered hints, and the engine
   guard for free. Named *_VACHAN (not *_NUMBER) to avoid colliding with MEET_NUMBER = counting. */

/* ---------- 13. CONTROLLER ---------- */
/* ===== FLN ANIMATION KIT: star-burst (call site) BEGIN =====
   Recipe 8 is a RETUNE of the function below, which was already the shipped
   HI01H05 original: fewer and slower (150 ticks / decay .975 / startV 14 /
   32 stars + 8 circles / spin .18 / shots 0-220-440, against 100 / .96 / 22 /
   80 + 20 / .3 / 0-150-300). Travel distance is held at ~547px so it still
   fills the same area - only the density and pace change.
   The original is kept as _starBurstOld, unreferenced, to make this reversible. */
function starBurst(){ FLNMotion.starBurst.fire({ host: "#confetti" }); }
function clearCelebration(){
  const cb = document.getElementById("celBox");
  if(cb){ if(cb._stopFun) cb._stopFun(); if(cb._stopCelebration) cb._stopCelebration(); cb.replaceChildren(); cb.hidden = true; delete cb.dataset.state; }
  const es = $("endScreen"); if(es) es.classList.remove("show", "hint-glow");
  const eb = $("endBtn"); if(eb){ eb.classList.remove("show", "hint-glow"); eb.disabled = false; delete eb.dataset.done; }
  const cf = $("confetti"); if(cf) cf.replaceChildren();
  state.endBtnPending = false;
  document.body.classList.remove("is-end");
}
function clearHost(){
  clearCelebration();
  $("slideHost").innerHTML = "";
  { const bl = document.documentElement; try{ if(window.gsap) gsap.killTweensOf(bl, "--sf-veil"); }catch(e){} bl.style.removeProperty("--sf-veil"); bl.classList.remove("sf-veiled"); }   // (the game's veil on the bands - user 2026-12-09)
  $("hintBtn").classList.remove("show");
  $("hintBtn").disabled = false;
  setNavActive(false);
  stopNudge();
  stopAudio();
}

/* [loading] a slide mounts once its own files are in (Assets.whenSlide: at once, same tick, when they already are).
   The token keeps the LAST request: two quick jumps never mount the older slide on top of the newer. */
let _mountTok = 0;
let _pendingMountCancel = null;
function beginNavigation(){
  const token = ++_mountTok;
  if(_pendingMountCancel){ _pendingMountCancel(); _pendingMountCancel = null; }
  Assets.cancelWaits();
  cancelPhaseTransition();
  stopAudio(); stopNudge(); clearCelebration();
  state.replayAudio = null; state.seqTalk = false; state.speakerLive = false;
  setNavActive(false);
  const host = $("slideHost"); if(host) host.classList.remove("q-out", "q-in", "slide-in", "pv-mounting");
  window.__qIn = false;
  document.dispatchEvent(new Event("lesson-navigation"));
  return token;
}
/* (user 2026-12-09: "when I move forward and backward using devmenu the VO of previous page clash with the current page or sometime VO of
   last page plays") the page being left is stopped the moment another is asked for - its voice cut, its hand gone, and its context
   dead (K.ctx's alive() checks this token), so nothing of it can start a line while the next page's files come in or it slides out;
   window.__reqIdx: the page asked for (the dev menu's ◀ ▶ count from it, not from the page still on screen) */
function mountSlide(idx){ const t = beginNavigation(); window.__reqIdx = idx;
  _pendingMountCancel = Assets.whenSlide(idx, ()=>{ if(t !== _mountTok) return;
    _pendingMountCancel = null;
    /* from one question to the next (guided / practice, same phase): the old screen slides out, the new one slides in */
    const cur = CARD.slides[state.idx], nx = CARD.slides[idx], host = $("slideHost");
    const q = s => s && (s.phase === "guided" || s.phase === "practice") && s.type !== "CELEBRATION";
    const flight = cur && nx && cur.type === "HTO_ROCKET" && nx.type === "HTO_ROCKET";   // (MT03A01_L02_S07 round 4, point 10: one smooth flight - no fade between)
    if(host && cur && q(cur) && q(nx) && !flight && idx === state.idx + 1 && cur.phase === nx.phase && !(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches)){
      host.classList.remove("q-in"); host.classList.add("q-out"); try{ PVSFX.move(); }catch(e){}
      setTimeout(()=>{ if(t !== _mountTok) return; host.classList.remove("q-out"); window.__qIn = true; mountSlideNow(idx); }, 340);
    } else mountSlideNow(idx); }); }
function mountSlideNow(idx){
  Screen.camera(null);
  state.idx = idx;
  state.slideStart = Date.now();
  state.attempts = 0; state.selectedKey = null; state.locked = false;
  state.hintUsed = false; state.nudgeUsed = false; state.scaffoldLevel = 0; state.hintActive = false;
  state.audioReplays = 0; state.gateNavUntilAudio = false; state.endBtnPending = false;
  state.speakerLive = undefined; state.seqTalk = false; state.slideDone = false; state.pvWaiting = state.pvSync = null;   // [QA BUG_09/07] the speaker, per page
  document.body.classList.remove("spk-done");
  state.replayAudio = null;   // a module may set a slide-specific replay (e.g. teach slides whose
                              // audio roles aren't in the autoPlayChain order); else the chip replays the chain
  state.ownsAudio = false;    // a module that drives its OWN audio sequence sets this → skip autoPlayChain
                              // (else the auto prompt-chain stomps/truncates the module's timed VO)
  const slide = CARD.slides[idx];
  bgmFor(slide.type === "CELEBRATION" ? "end" : slide.phase);   // QA checklist 2026-10-05: the practice game gets its own music (when shipped);
                              // (SME 2026-12-09, point 14: the end screen is the lesson's - its music, not the game's)
  /* [14] question_started - only on slides that actually ask something */
  try{ if(XAPI_ANSWERABLE.indexOf(slide.type) >= 0)
         XAPI.send("question_started", { slide_id: slide.id, type: slide.type, phase: slide.phase }); }catch(e){}
  clearHost();

  // header prompt
  $("promptText").textContent = slide.prompt_hi || "";

  // Hint button stays HIDDEN until the learner makes a wrong attempt, then it is
  // exposed (graduated scaffold). Mastery uses the SAME scaffold — not excluded.
  $("hintBtn").classList.remove("show");
  $("hintBtn").style.display = "";
  $("navBtn").style.display = "";        // restored by default; tap-to-answer slides hide it themselves
  $("navBtn").style.left = "";           // (T3 sets its own place for it: beside the door - every other slide, bottom centre)
  // [16i] DEFAULT nav wiring — a module that enables आगे without overriding onclick still advances.
  // (DEMO_COUNT shipped an enabled-but-dead button; auto-INTRO inherited an unfulfillable tap guard.)
  /* one tap completes the slide: a 2nd tap while the confetti lands (before the next slide mounts) sent slide_completed again */
  { let navDone = false; $("navBtn").onclick = ()=>{ if(navDone || state.idx !== idx) return; navDone = true; setNavActive(false); completeSlide(true); }; }
  setSwMood("point");                    // Swiftie turns to present each new slide

  GameBus.emit("slide_entered", { slide_id: slide.id, phase: slide.phase, eis: slide.eis, type: slide.type, idx });

  // audio chip = replay the slide audio. Prefer a module-supplied replay (teach slides own their
  // count_intro/explain sequence, which autoPlayChain deliberately skips), else replay the chain.
  $("audioChip").onclick = ()=>{
    if(!replayTap(slide, "header_chip")) return;
    if(state.replayAudio) state.replayAudio(); else autoPlayChain(slide);
  };

  // mount the type
  const mod = SlideModules[slide.type];
  if(!mod){ console.error("[engine] no module for", slide.type); return; }
  // [engine JS] r4/F1 TEACHING FRAME: tutorial slides mount inside a grid-paper .tut-card (header hidden,
  // prompt in-card, standing Swiftie bottom-left + shoulder audio chip). Type-agnostic — any tutorial-phase
  // module renders into the card. Non-tutorial slides mount bare into slideHost as before.
  const isTut = (slide.phase === "tutorial" && slide.type !== "PHASE_TRANSITION" && slide.type !== "CELEBRATION");
  $("stage").classList.toggle("tut", isTut);
  // data.no_head: no header band / Swiftie on this slide - its instruction is its VO only (P4, review 2026-10-07)
  $("stage").classList.toggle("no-head", !!(slide.data && slide.data.no_head));
  document.body.classList.toggle("tut-page", isTut);
  /* (MT03A01_L02_S07 round 2, point 8) a page that closes its instruction band (body.band-mini - HTOS.closeBand) does it for itself: every page opens with the band open */
  document.body.classList.remove("band-mini", "sw-away");   // (round 4, point 10: Swiftie back in her corner unless the page says she is in the rocket)
  // a slide's own backdrop (data.bg, CSS .stage[data-bg]) - only while that slide is up; its module sets --horizon
  $("stage").dataset.bg = (slide.data && slide.data.bg) || ""; $("stage").style.removeProperty("--horizon");
  /* (round 5, point 11 - codex.md) the workshop's painted wall, once Codex's file is in ASSET_SIZES; until then the CSS one */
  $("stage").classList.toggle("ws-art", $("stage").dataset.bg === "workshop" && typeof ASSET_SIZES !== "undefined" && Object.prototype.hasOwnProperty.call(ASSET_SIZES, "assets/codex/bg_workshop.webp"));
  let mountHost = $("slideHost");
  if(isTut){
    const card = document.createElement("div"); card.className = "tut-card";
    card.innerHTML = `<div class="tut-prompt${slide.prompt_hi ? "" : " tut-noprompt"}">${slide.prompt_hi || ""}</div>` +
      `<img class="tut-mascot" src="assets/start_mascot.webp" alt="" onerror="this.style.display='none'">` +
      /* [05][11] QA CHECKLIST: the in-slide speaker chip is the inline SVG -
         gradient + white ring + wave arcs - never a flat PNG. Verbatim HI01. */
      `<span class="tut-audio" role="button" aria-label="फिर से सुनो"><svg viewBox="0 0 62 60" fill="none" xmlns="http://www.w3.org/2000/svg" aria-label="Audio"><g filter="url(#tutChipShadow)"><rect x="8" y="4" width="46" height="44" rx="22" fill="url(#tutChipGrad)"/><rect x="6" y="2" width="50" height="48" rx="24" stroke="white" stroke-width="4"/><path d="M29.8466 19.0574C29.8804 19.0524 29.9145 19.0496 29.9487 19.0488C30.6094 19.0317 31.0021 19.5124 31.0015 20.1414C31.0008 20.9661 31.0003 21.7911 31.0005 22.6158L31.001 27.7212L31.0009 30.5591C31.0009 31.0364 31.0122 31.5472 30.9863 32.0228C30.9662 32.2709 30.902 32.4608 30.7251 32.643C30.3831 32.9952 29.8337 33.0842 29.4386 32.7671C29.0784 32.4781 28.7473 32.1159 28.4181 31.7862L26.4414 29.8087C26.1771 29.5426 25.9071 29.2636 25.6339 29.0081C25.0227 28.9649 24.3645 29.017 23.7487 28.9979C23.445 28.9885 23.1625 29.0211 22.8589 28.9606C22.3751 28.8616 22.0618 28.4823 22.0642 27.9824C22.0706 26.5937 22.0287 25.1949 22.0828 23.8081C22.0884 23.6626 22.2302 23.4334 22.3309 23.3252C22.454 23.1907 22.6146 23.0963 22.792 23.0543C23.0567 22.9904 23.5328 23.016 23.8224 23.0128C24.4143 23.0063 25.0171 23.0277 25.609 23.0073C25.6794 22.9529 25.8505 22.7743 25.919 22.706L26.5305 22.0945L28.5396 20.0838C28.9157 19.7059 29.3217 19.1749 29.8466 19.0574Z" fill="white"/><path class="wv wv2" d="M36.2367 18.6905C36.8783 18.6449 37.3041 19.231 37.6725 19.6829C38.7675 21.0046 39.4982 22.5894 39.7923 24.2804C40.2503 26.8763 39.6548 29.5478 38.1378 31.7035C37.8393 32.1274 37.508 32.5324 37.149 32.9063C36.9404 33.1236 36.7646 33.2558 36.4622 33.3081C36.2013 33.3412 35.9378 33.2717 35.7272 33.1144C35.5185 32.9615 35.3816 32.7298 35.3483 32.4733C35.2786 31.9235 35.5696 31.6821 35.8914 31.3297C36.0448 31.1639 36.1901 30.9908 36.3269 30.811C38.3669 28.136 38.4986 24.4654 36.6555 21.6511C36.4826 21.3899 36.2966 21.1376 36.0984 20.8951C35.8252 20.5652 35.3947 20.2691 35.3472 19.8184C35.2845 19.2225 35.6439 18.768 36.2367 18.6905Z" fill="white"/><path class="wv wv1" d="M33.3868 21.5044C33.9769 21.4549 34.2563 21.7845 34.5981 22.1981C35.1982 22.924 35.6149 23.7691 35.8211 24.6886C36.171 26.2384 35.8867 27.8637 35.0314 29.2026C34.7421 29.6568 34.2333 30.3745 33.6937 30.4946C33.1633 30.5437 32.6759 30.2927 32.5495 29.7376C32.3921 29.0462 32.9849 28.6956 33.3274 28.1763C34.2088 26.833 34.1932 25.0908 33.288 23.7635C33.0747 23.4522 32.6159 23.0564 32.5518 22.7133C32.4377 22.1027 32.7745 21.619 33.3868 21.5044Z" fill="white"/></g><defs><filter id="tutChipShadow" x="0" y="0" width="62" height="60" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB"><feFlood flood-opacity="0" result="BackgroundImageFix"/><feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha"/><feOffset dy="4"/><feGaussianBlur stdDeviation="2"/><feComposite in2="hardAlpha" operator="out"/><feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.25 0"/><feBlend mode="normal" in2="BackgroundImageFix" result="effect1_dropShadow"/><feBlend mode="normal" in="SourceGraphic" in2="effect1_dropShadow" result="shape"/></filter><linearGradient id="tutChipGrad" x1="8" y1="26" x2="54" y2="26" gradientUnits="userSpaceOnUse"><stop stop-color="#1987FC"/><stop offset="1" stop-color="#1565F4"/></linearGradient></defs></svg></span>`;
    const inner = document.createElement("div"); inner.className = "tut-content";
    card.insertBefore(inner, card.querySelector(".tut-mascot"));
    card.querySelector(".tut-audio").onclick = ()=>{
      if(!replayTap(slide, "tut_chip")) return;
      if(state.replayAudio) state.replayAudio(); else autoPlayChain(slide);
    };
    $("slideHost").appendChild(card);
    mountHost = inner;
  }
  /* (SME 2026-12-09, point 12: "the next screen's table appears for a fraction of second") a page's pieces are made, measured
     (a layout read) and only then hidden - with .pv-table's opacity transition they FADED out over .35s. No transitions while
     the page is being built: what is hidden at mount is hidden at once */
  const _mh = $("slideHost"); _mh.classList.add("pv-mounting");
  requestAnimationFrame(()=> requestAnimationFrame(()=> _mh.classList.remove("pv-mounting")));
  mod.mount(mountHost, slide);
  // game-feel: animate the slide content in on every mount
  { const _sh = $("slideHost"), qi = !!window.__qIn; window.__qIn = false; _sh.classList.remove("slide-in", "q-in"); void _sh.offsetWidth; _sh.classList.add(qi ? "q-in" : "slide-in"); }

  // vertically ink-centre every Devanagari glyph once the slide has laid out
  requestAnimationFrame(()=> centerAllGlyphs($("slideHost")));

  // play the full VO chain automatically (prompt → phoneme/word_name → instruction).
  // If the slide gated its nav button on audio, enable it once the chain finishes
  // (so students can't skip before hearing it). SKIP when the module owns its audio
  // (state.ownsAudio) — else this chain stomps/truncates the module's own timed VO.
  if(!state.ownsAudio){
    autoPlayChain(slide, ()=>{
      if(state.gateNavUntilAudio) setNavActive(true);
      if(state.endBtnPending){ $("endBtn").classList.add("show"); state.endBtnPending = false; }
    });
  }
}

/* ---------- [engine JS] r4/P1 PHASE-TRANSITION PEEK GATE (Shruti's peek beat) ----------
   An automatic interstitial fired ON A PHASE BOUNDARY (not a slide type): blur the stage, Swiftie
   peeks up from the bottom under a big headline, hold ≥2s, then mount the next slide. Kept ALONGSIDE
   our journey-map PHASE_TRANSITION module (a distinct, author-placed slide type) — the gate below
   skips PHASE_TRANSITION + CELEBRATION so the two never double-fire. */
function afterConfetti(fn){
  /* ===== FLN ANIMATION KIT: confetti (advance gate) BEGIN =====
     Recipe 7 renders into .fx-confetti, not the retired .conf-shot, so this gate
     was about to poll for an element that can no longer exist and wave every
     slide straight through mid-celebration. FLNMotion.confetti.after() is the
     kit's own version of this poll, with the same 8s cap. */
  FLNMotion.confetti.after(fn);
  /* ===== FLN ANIMATION KIT: confetti (advance gate) END ===== */
}
/* onscreen headline per gate (display only; distinct from any narration). Eligibility = phase IN this map. */
const PHASE_GATE_TITLE = { tutorial:"चलिए, शुरू करें!", guided:"चलिए, साथ में करें!", practice:"अब आपकी बारी!" };   // HI02H11_L02_S02's headlines (user 2026-10-23: "exact same")   // QA checklist 2026-10-05: the headlines are exactly the lines Swiftie speaks (each VO is now that line alone), so the text appears only as she says it
const PHASE_GATE_VO    = { tutorial:"vo_pt_tutorial", guided:"vo_pt_guided", practice:"vo_pt_practice" };
const ANIM_ASSETS = ["loader.webp", "new_landing_swiftee_anim.webp", "peeking_talk_up.webp", "sw_head_celebrate_anim.webp", "sw_head_hint_anim.webp", "sw_head_tryagain_anim.webp", "sw_lg_celebrating_anim.webp"];
/* [gate] THE THREE TRANSITION SCREENS OF HI02H11_L02_S02 (its r142 - Hindi-game-gender-identify's screen), user 2026-10-23:
   "extract the same all three transition". Rule for rule:
   - Swifty is peeking_talk_up.webp (900x900, already up and talking), bottom-anchored, square, 52.8% of the window's
     height (max 624px, never wider than the screen); a .3s lift in (pgUpIn); on the first screen he sinks out (pgPeekDown).
   - a soft whoosh as the screen opens (its sfx_gate_whoosh).
   - the magenta headline with the white stroke is blank until Swifty says it, then wipes in left to right (pgWipe, .9s):
     PHASE_GATE_CUE_MS = where the line starts in OUR clips (each is the line alone: speech at 0.28s), counted from when
     the clip is heard; _fitGateTitle keeps it off his head on any screen.
   - the screen lets go when the line ends (he is shown at least 1.2s, the line whole for at least .7s), with a 12s
     watchdog; the next button is off while it is up; no remount if the child has moved on.
   Our lines (PHASE_GATE_TITLE) and clips (vo_pt_*) are unchanged. Every screen starts the bird from frame 0: a fresh
   blob: URL of the one download (Assets.fresh). */
const PEEK_UP_SRC = "assets/gif/peeking_talk_up.webp";
const PHASE_GATE_CUE_MS = { tutorial: 3075, guided: 3575, practice: 925 };   // HI02H11's title_cue_ms - where the headline is said in its clips (copied as they are)
function _fitGateTitle(){
  try{
    const t = $("phaseGateTitle"), im = $("phaseGateImg"), g = $("phaseGate");
    if(!t || !im || !t.textContent || !g || !g.classList.contains("show")){ window.removeEventListener("resize", _fitGateTitle); return; }
    t.style.removeProperty("top"); t.style.scale = "";
    const ir = im.getBoundingClientRect(); if(!ir.height) return;
    const crest = ir.top + ir.height * 0.38, GAP = 12, EDGE = 8, W = window.innerWidth;
    const tr = t.getBoundingClientRect();
    let sc = Math.min(1, (W - 2 * EDGE) / tr.width);                   // never wider than the screen
    if(tr.top + tr.height * sc > crest - GAP){                          // reaches the bird: lift it
      const room = crest - GAP - EDGE;
      sc = Math.min(sc, room / tr.height);
      sc = Math.max(0.35, sc);
      const top = Math.max(EDGE, crest - GAP - tr.height * sc);
      t.style.setProperty("top", top + "px", "important");
    }
    if(sc < 0.999){ t.style.transformOrigin = "50% 0"; t.style.scale = String(sc); }
  }catch(e){}
}
let _peekUrl = "";
const _gatedPhases = new Set();   // each phase gate plays ONCE (Start→tutorial, →guided, →practice)
let _gateToken = 0;
let _cancelPhaseGate = null;
function cancelPhaseTransition(){
  ++_gateToken;
  if(_cancelPhaseGate){ _cancelPhaseGate(); _cancelPhaseGate = null; }
  const gate = $("phaseGate"); if(gate) gate.classList.remove("show", "pg-up", "pg-talk", "pg-sink");
  const title = $("phaseGateTitle"); if(title){ title.textContent = ""; title.classList.remove("pg-pop"); }
  const img = $("phaseGateImg"); if(img) img.onload = null;
  $("stage").classList.remove("blurred", "gating"); document.body.classList.remove("gating");
  window.removeEventListener("resize", _fitGateTitle);
}
function phaseBlurTransition(cb, toPhase){
  cancelPhaseTransition();
  const tok = ++_gateToken;
  const mount = _mountTok;
  const _idxAtGateOpen = (typeof state !== "undefined") ? state.idx : -1;
  stopNudge(); stopAudio();
  const gate = $("phaseGate"), img = $("phaseGateImg"), cv = $("phaseGateCv");
  if(cv) cv.style.display = "none";
  let _peekStart = Date.now();
  gate.classList.toggle("pg-talk", toPhase === "tutorial");   /* carries the sink on the first gate */
  gate.classList.add("pg-up");
  if(img){ img.style.display = ""; img.removeAttribute("src"); void img.offsetWidth;
           img.onload = function(){ _peekStart = Date.now(); };
           const old = _peekUrl; img.src = _peekUrl = Assets.fresh(PEEK_UP_SRC);
           if(old && old.indexOf("blob:") === 0) setTimeout(()=> URL.revokeObjectURL(old), 1000); }
  const title = $("phaseGateTitle");
  if(title){ title.textContent = ""; title.classList.remove("pg-pop"); title.style.removeProperty("top"); title.style.scale = ""; }
  $("stage").classList.add("blurred", "gating");
  document.body.classList.add("gating");
  gate.classList.add("show");
  playSfxFile("sfx_gate_whoosh", 0.7);   /* the screen changes - a soft swish, well before Swifty speaks */
  GameBus.emit("phase_transition", { to: toPhase });
  const closeGate = ()=>{ gate.classList.remove("show"); $("stage").classList.remove("blurred", "gating"); document.body.classList.remove("gating"); };
  setNavActive(false);
  let _gateDone = false, _capT = null, _capAt = 0, _watchT = null, _sinkT = null;
  _cancelPhaseGate = ()=>{ clearTimeout(_capT); clearTimeout(_watchT); clearTimeout(_sinkT); if(!_gateDone) _gatedPhases.delete(toPhase); _gateDone = true; };
  const finishGate = ()=>{
    if(_gateDone || tok !== _gateToken || mount !== _mountTok) return;
    _gateDone = true;
    gate.classList.add("pg-sink");
    _sinkT = setTimeout(()=> _tearDownGate(), gate.classList.contains("pg-talk") ? 340 : 0);
  };
  const _tearDownGate = ()=>{
    if(tok !== _gateToken || mount !== _mountTok) return;
    gate.classList.remove("show", "pg-sink");
    clearTimeout(_capT); if(title){ title.textContent = ""; title.classList.remove("pg-pop"); }
    $("stage").classList.remove("blurred");
    $("stage").classList.remove("gating");      // header returns once the slide is in
    document.body.classList.remove("gating");
    clearTimeout(_watchT); _cancelPhaseGate = null; window.removeEventListener("resize", _fitGateTitle);
    if(cb && (_idxAtGateOpen < 0 || state.idx === _idxAtGateOpen)) cb();
  };
  const GATE_WATCHDOG_MS = 12000;
  _watchT = setTimeout(()=>{ if(tok === _gateToken && mount === _mountTok) finishGate(); }, GATE_WATCHDOG_MS);
  const voId = PHASE_GATE_VO[toPhase];
  const voSrc = (voId && CARD.assets && CARD.assets.audio && CARD.assets.audio[voId]) || null;
  /* the headline arrives with its words: PHASE_GATE_CUE_MS into the clip, counted from when it is heard */
  const _cue = PHASE_GATE_CUE_MS[toPhase];
  const _capText = PHASE_GATE_TITLE[toPhase] || "";
  const _armCaption = ()=>{
    if(!title || !_capText) return;
    const show = ()=>{
      if(tok !== _gateToken || _gateDone) return;
      _capAt = Date.now();
      title.textContent = _capText; title.classList.remove("pg-pop"); void title.offsetWidth; title.classList.add("pg-pop");
      _fitGateTitle(); window.addEventListener("resize", _fitGateTitle);
    };
    if(_cue == null || !voSrc){ _capT = setTimeout(show, 0); return; }
    const t0 = performance.now();
    (function waitVoice(){
      if(tok !== _gateToken) return;
      const on = !!(currentAudio && !currentAudio.paused && currentAudio.currentTime > 0);
      if(on || performance.now() - t0 > 1500){ _capT = setTimeout(show, _cue); return; }
      requestAnimationFrame(waitVoice);
    })();
  };
  _armCaption();
  play(voSrc, ()=>{
    if(tok !== _gateToken || mount !== _mountTok) return;
    const PEEK_MS = 1200;                                          // he is shown at least this long
    const CAP_HOLD_MS = 1600;                                      // and the line whole for .7s (wipe .9s + .7s)
    (function waitPeek(){
      if(tok !== _gateToken || mount !== _mountTok) return;
      const left = Math.max(PEEK_MS - (Date.now() - _peekStart), _capAt ? CAP_HOLD_MS - (Date.now() - _capAt) : 0);
      if(left > 0){ setTimeout(waitPeek, Math.min(left, 120)); return; }
      finishGate();
    })();
  });
}

function completeSlide(success){
  state.slideDone = true; state.speakerLive = false; state.seqTalk = false;   // [QA BUG_07] answered: the speaker takes no tap
  document.body.classList.add("spk-done");                                       // (and looks it - File4's body.spk-done)
  const slide = CARD.slides[state.idx];
  GameBus.emit("slide_completed", {
    slide_id: slide.id, phase: slide.phase, success: !!success,
    attempts: state.attempts + (success ? 1 : 0), latency_ms: Date.now()-state.slideStart,
    scaffold_level: state.scaffoldLevel, hint_used: state.hintUsed,
    nudge_used: state.nudgeUsed, audio_replays: state.audioReplays
  });
  if(state.idx >= CARD.slides.length - 1){
    // last slide is CELEBRATION; nothing more
    return;
  }
  // advance only AFTER the correct-answer confetti has landed (to the gate AND to the next slide alike).
  const fromIdx = state.idx, nextIdx = state.idx + 1, mt = _mountTok;
  const next = CARD.slides[nextIdx];
  if(next && next.phase !== slide.phase && next.type !== "CELEBRATION" && next.type !== "PHASE_TRANSITION"
     && PHASE_GATE_TITLE[next.phase] && !_gatedPhases.has(next.phase)){
    _gatedPhases.add(next.phase);
    afterConfetti(()=>{ if(state.idx === fromIdx && mt === _mountTok) Assets.whenSlide(nextIdx, ()=>{                   // [loading] the gate + that slide's files
      if(state.idx === fromIdx && mt === _mountTok) phaseBlurTransition(()=>{ if(mt === _mountTok) mountSlide(nextIdx); }, next.phase); }, next.phase); });
    return;
  }
  afterConfetti(()=>{ if(state.idx === fromIdx && mt === _mountTok) mountSlide(nextIdx); });   // (mt: no dev-menu jump meanwhile)
}

/* ---------- 14. VALIDATOR (runtime self-check) ---------- */
function runValidator(){
  const missing = (CARD.signals_expected || []).filter(s => !GameBus.firedSet.has(s));
  GameBus.validatorReport.missing_signals = missing;
  GameBus.validatorReport.passed = missing.length === 0;
  console.log("[validator]", GameBus.validatorReport);
  try{ window.parent?.postMessage({type:"swiftpal:lesson_complete", signals: GameBus.signals, validatorReport: GameBus.validatorReport}, "*"); }catch(e){}
  // offline self-capture: write the final record to localStorage; optionally POST
  // it to a learning-record endpoint if one is configured AND the device is online.
  GameBus.persist();
  if(TELEMETRY.endpoint && navigator.onLine){
    try{ fetch(TELEMETRY.endpoint, {method:"POST", headers:{"Content-Type":"application/json"},
      body: JSON.stringify(GameBus.exportResults()), keepalive:true}).catch(()=>{}); }catch(e){}
  }
  // dev banner
  if(new URLSearchParams(location.search).has("dev")){
    const b = $("devBanner");
    if(missing.length === 0){ b.textContent = "✓ all expected signals fired"; b.className = "dev-banner show ok"; }
    else { b.textContent = "✗ missing signals: " + missing.join(", "); b.className = "dev-banner show"; }
  }
}

/* ---------- [engine JS] r4/#2 DATA-DRIVEN LANDING CONCEPT STRIP ----------
   A landing_hero of kind "concept_strip" renders N visual-example tiles from card data, so any game
   declares its landing preview in card.json instead of hand-editing HTML. Tile types: discs (size),
   bars (length), balance (weight — equal-size objects, heavier lower, never a size cue), image. */
const SG_BALANCE_SVG =
  '<svg viewBox="0 0 124 112" xmlns="http://www.w3.org/2000/svg">' +
  '<line x1="62" y1="30" x2="62" y2="86" stroke="#8AA0C8" stroke-width="6" stroke-linecap="round"/>' +
  '<polygon points="62,60 44,100 80,100" fill="#8AA0C8"/>' +
  '<g transform="rotate(-13 62 34)">' +
  '<rect x="14" y="30" width="96" height="11" rx="5.5" fill="#4EA3F0"/>' +
  '<circle cx="22" cy="20" r="14" fill="#FBD24B" stroke="#D9A21A" stroke-width="2.5"/>' +
  '<circle cx="102" cy="20" r="14" fill="#98A2B3" stroke="#5B6577" stroke-width="2.5"/>' +
  '</g></svg>';
function conceptTileHTML(c){
  const lbl = c && c.label ? ` aria-label="${c.label}"` : "";   // a11y only; not shown (pre-reader → visual+VO)
  switch(c && c.type){
    case "discs": {
      const sizes = c.sizes || [34, 54, 76];
      return `<div class="sg-ex sg-ex-size" role="img"${lbl}>` +
        sizes.map(s => `<span class="sg-disc" style="width:${s}px;height:${s}px"></span>`).join("") + `</div>`;
    }
    case "bars": {
      const widths = c.widths || [42, 72, 102];
      return `<div class="sg-ex sg-ex-len" role="img"${lbl}>` +
        widths.map(w => `<span class="sg-bar" style="width:${w}px"></span>`).join("") + `</div>`;
    }
    case "balance":
      return `<div class="sg-ex sg-ex-wt" role="img"${lbl}>` + SG_BALANCE_SVG + `</div>`;
    case "image":
      return `<div class="sg-ex" role="img"${lbl}><img src="${c.src}" alt="${c.label || ''}"></div>`;
    default:
      return "";
  }
}

/* ---------- 14b. ASSETS: THE LANDING FIRST, THEN EVERY FILE OF THE LESSON ----------
   The white boot loader holds only until the LANDING's own files are in (tag CRIT: its art, the title font, the play
   button, the greeting + Swiftee's wave) - so the first screen comes up fast. Then every other file in ASSET_SIZES (all
   shipped files, generated from disk) streams in behind the landing while the greeting plays, so nothing loads
   mid-lesson. (A loading bar in the play button's place was tried on 2026-10-06 and taken out at review: "remove this
   loader". The play tap needs no gate of its own - slide 0 mounts through whenSlide, below, which waits for its files.)
     - queue: the landing's files first (nothing else starts until they are in), then SMALLEST FIRST - pictures,
       backdrops and clips land in the first seconds and never wait behind the big animated WebPs. 5 at a time.
     - a fetched file is kept as a Blob: an <img> / <audio> that is later given that file's path gets a blob: URL of it
       instead (the MutationObserver below; play() for the voice element), so "loaded" really means local. A blob: URL
       that fails falls back, once, to the file's own URL. CSS url() backgrounds read the same bytes from the HTTP
       cache the fetch just filled.
     - NEVER BLOCKS: a failed, stalled (STALL_MS without a byte) or over-long (CAP_MS) transfer is aborted and counts as
       done - the element keeps its original src and loads it the normal way. file:// (fetch blocked) is done at once.
   Assets.whenSlide(i, fn): fn runs once slide i's own files are in (same tick when they already are - almost always, as
   the files arrive while the greeting plays); a spinner shows after 300ms and after 8s fn runs anyway. Animations that must restart from frame 0
   (the peeking gate, the cheers) get a fresh blob: URL per restart (Assets.fresh) - no ?r= re-downloads.
   ?noprefetch (QA only) turns the queue off, so a slide's own requests can be watched.
   Formats (2026-10-06): images WebP, audio Ogg/Opus, fonts WOFF2 - Chrome / Edge / Firefox, and Safari 17+ (Ogg Opus
   from Safari 18.4). */
/* @asset-sizes:begin (generated by tools/gen_asset_sizes.js - do not edit by hand) */
const ASSET_SIZES = {
  "assets/bg_landing_game.webp": 13874,
  "assets/bg_landing_soft2.webp": 60972,
  "assets/bgdeco_spark.svg": 220,
  "assets/bgdeco_star.svg": 391,
  "assets/bgdeco_star_o.svg": 448,
  "assets/btn-play-round-waiting.svg": 2655,
  "assets/btn-play-round.svg": 2645,
  "assets/celebration/cel_idle.webp": 651146,
  "assets/celebration/cel_shabaash.webp": 684852,
  "assets/celebration/cel_talk.webp": 650742,
  "assets/char_ravi.webp": 14372,
  "assets/char_rohan.webp": 19818,
  "assets/char_rohan_blink.webp": 17330,
  "assets/char_rohan_carry.webp": 32880,
  "assets/char_rohan_carry_blink.webp": 31598,
  "assets/char_rohan_cheer.webp": 36794,
  "assets/char_rohan_cheer_blink.webp": 34898,
  "assets/char_rohan_full.webp": 35060,
  "assets/char_rohan_full_blink.webp": 33100,
  "assets/char_rohan_side.webp": 34152,
  "assets/char_rumi.webp": 17878,
  "assets/char_rumi_blink.webp": 15714,
  "assets/char_rumi_carry.webp": 29450,
  "assets/char_rumi_carry_blink.webp": 28038,
  "assets/char_rumi_cheer.webp": 32732,
  "assets/char_rumi_cheer_blink.webp": 31278,
  "assets/char_rumi_full.webp": 32072,
  "assets/char_rumi_full_blink.webp": 30892,
  "assets/char_rumi_side.webp": 31772,
  "assets/char_sona.webp": 17236,
  "assets/codex/bg_godown.webp": 28508,
  "assets/codex/rohan_arm_back.webp": 3374,
  "assets/codex/rohan_arm_front.webp": 2956,
  "assets/codex/rohan_body.webp": 6140,
  "assets/codex/rohan_hand.webp": 1382,
  "assets/codex/rohan_head.webp": 10224,
  "assets/codex/rohan_leg.webp": 2420,
  "assets/codex/t1_godown.webp": 50190,
  "assets/codex/t1_hills.webp": 42182,
  "assets/codex/t1_inside.webp": 20670,
  "assets/codex/t1_road.webp": 9596,
  "assets/codex/t1_sky.webp": 23296,
  "assets/codex/truck_cab_blue.webp": 4096,
  "assets/codex/truck_wheel.webp": 2826,
  "assets/end_screen.webp": 33634,
  "assets/fonts/baloo2-600.woff2": 87020,
  "assets/fonts/baloo2-700.woff2": 86108,
  "assets/fonts/baloo2-800.woff2": 74512,
  "assets/game-build-unit-glass.svg": 1075,
  "assets/game-build-unit-gold.svg": 795,
  "assets/game-build-unit-green.svg": 795,
  "assets/gif/loader.webp": 137428,
  "assets/gif/new_landing_swiftee_anim.webp": 641710,
  "assets/gif/peeking_talk_up.webp": 1561680,
  "assets/gif/sw_head_celebrate_anim.webp": 293618,
  "assets/gif/sw_head_hint_anim.webp": 316076,
  "assets/gif/sw_head_tryagain_anim.webp": 313414,
  "assets/gif/sw_lg_celebrating_anim.webp": 681982,
  "assets/hto_hero.webp": 41480,
  "assets/lib/gsap.min.js": 72214,
  "assets/mascot.webp": 8006,
  "assets/nudge_fx_ring_inner.svg": 786,
  "assets/nudge_fx_ring_outer.svg": 769,
  "assets/nudge_fx_sparks.svg": 2476,
  "assets/nudge_hand_new.svg": 6860,
  "assets/pv_cube10.webp": 15724,
  "assets/pv_cube4.webp": 9352,
  "assets/pv_flat_b.webp": 186408,
  "assets/pv_flat_matched.webp": 93384,
  "assets/pv_rod11.webp": 33128,
  "assets/sfx/bgm.ogg": 1443997,
  "assets/sfx/sfx_block.ogg": 2961,
  "assets/sfx/sfx_confetti.ogg": 11582,
  "assets/sfx/sfx_correct.ogg": 10099,
  "assets/sfx/sfx_gate_whoosh.ogg": 22384,
  "assets/sfx/sfx_next.ogg": 1538,
  "assets/sfx/sfx_nudge.ogg": 3537,
  "assets/sfx/sfx_play.ogg": 3094,
  "assets/sfx/sfx_swifty_giggle.ogg": 32987,
  "assets/sfx/sfx_whoosh.ogg": 3670,
  "assets/sfx/sfx_wrong.ogg": 6095,
  "assets/sfx/tt_bubble_pop.ogg": 2544,
  "assets/sfx/tt_celebrate.ogg": 37026,
  "assets/sfx/tt_correct_tap.ogg": 9904,
  "assets/sfx/tt_machine_happy.ogg": 7137,
  "assets/sfx/tt_machine_sad.ogg": 16383,
  "assets/sfx/tt_panel_open.ogg": 9118,
  "assets/sfx/tt_success_chime.ogg": 23400,
  "assets/sfx/tt_tray_fly.ogg": 2620,
  "assets/sfx/tt_wrong_tap.ogg": 10909,
  "assets/start_card.webp": 1024,
  "assets/start_mascot.webp": 18020,
  "assets/startnew_bg_plain.webp": 24446,
  "assets/sw_head_celebrate.webp": 41998,
  "assets/sw_head_hint.webp": 36812,
  "assets/sw_head_talking.webp": 37384,
  "assets/sw_head_tryagain.webp": 48836,
  "assets/swifty/cel_idle.webp": 1484264,
  "assets/swifty/cel_jump.webp": 1568376,
  "assets/swifty/cel_talk.webp": 1467892,
  "assets/swifty/cheer-cutout.webp": 979832,
  "assets/swifty/hint-cutout.webp": 947670,
  "assets/swifty/idle-cutout.webp": 18826,
  "assets/swifty/laugh.webp": 738324,
  "assets/swifty/rest.webp": 76858,
  "assets/swifty/sheets.js": 4025,
  "assets/swifty/tryagain-cutout.webp": 811698,
  "assets/swifty/wave-soft.webp": 2101024,
  "assets/voiceover/sfx_celebrate.ogg": 8344,
  "assets/voiceover/vo2_cel.ogg": 11112,
  "assets/voiceover/vo2_g1_add_h.ogg": 11699,
  "assets/voiceover/vo2_g1_add_o.ogg": 12208,
  "assets/voiceover/vo2_g1_add_t.ogg": 13809,
  "assets/voiceover/vo2_g1_ask.ogg": 32719,
  "assets/voiceover/vo2_g1_back.ogg": 18104,
  "assets/voiceover/vo2_g1_correct.ogg": 15932,
  "assets/voiceover/vo2_g1_correct_late.ogg": 10954,
  "assets/voiceover/vo2_g1_hint1.ogg": 17977,
  "assets/voiceover/vo2_g1_hint2.ogg": 22623,
  "assets/voiceover/vo2_g1_intro.ogg": 13967,
  "assets/voiceover/vo2_g1_match.ogg": 9194,
  "assets/voiceover/vo2_g1_reveal.ogg": 21674,
  "assets/voiceover/vo2_g1_yes.ogg": 9092,
  "assets/voiceover/vo2_g2_ask.ogg": 31423,
  "assets/voiceover/vo2_g2_correct.ogg": 15286,
  "assets/voiceover/vo2_g2_correct_late.ogg": 10149,
  "assets/voiceover/vo2_g2_hint1.ogg": 14805,
  "assets/voiceover/vo2_g2_hint2.ogg": 17152,
  "assets/voiceover/vo2_g2_intro.ogg": 26495,
  "assets/voiceover/vo2_g2_make_o.ogg": 24636,
  "assets/voiceover/vo2_g2_match.ogg": 15491,
  "assets/voiceover/vo2_g2_open_o.ogg": 26411,
  "assets/voiceover/vo2_g2_reveal.ogg": 17915,
  "assets/voiceover/vo2_g2_sum_h.ogg": 10039,
  "assets/voiceover/vo2_g2_sum_t.ogg": 8626,
  "assets/voiceover/vo2_g2_take.ogg": 25039,
  "assets/voiceover/vo2_g3_ask.ogg": 18078,
  "assets/voiceover/vo2_g3_correct.ogg": 14152,
  "assets/voiceover/vo2_g3_correct_late.ogg": 15149,
  "assets/voiceover/vo2_g3_hint1.ogg": 19342,
  "assets/voiceover/vo2_g3_hint2.ogg": 27621,
  "assets/voiceover/vo2_g3_intro.ogg": 33799,
  "assets/voiceover/vo2_g3_reveal.ogg": 20441,
  "assets/voiceover/vo2_g3_sum.ogg": 24866,
  "assets/voiceover/vo2_g4_back.ogg": 23417,
  "assets/voiceover/vo2_g4_cmp.ogg": 26328,
  "assets/voiceover/vo2_g4_end.ogg": 31804,
  "assets/voiceover/vo2_g4_h2.ogg": 51039,
  "assets/voiceover/vo2_g4_intro.ogg": 38886,
  "assets/voiceover/vo2_g4_reveal.ogg": 9371,
  "assets/voiceover/vo2_g4_stamp_reveal.ogg": 14867,
  "assets/voiceover/vo2_iv_add_order.ogg": 17612,
  "assets/voiceover/vo2_iv_ask_sum.ogg": 15323,
  "assets/voiceover/vo2_iv_ask_type.ogg": 13306,
  "assets/voiceover/vo2_iv_great.ogg": 4318,
  "assets/voiceover/vo2_iv_keys.ogg": 9546,
  "assets/voiceover/vo2_iv_pr_back.ogg": 15317,
  "assets/voiceover/vo2_iv_stamp_hint.ogg": 16316,
  "assets/voiceover/vo2_iv_tap_h.ogg": 15381,
  "assets/voiceover/vo2_iv_tap_o.ogg": 16351,
  "assets/voiceover/vo2_iv_tap_t.ogg": 15763,
  "assets/voiceover/vo2_landing.ogg": 34679,
  "assets/voiceover/vo2_p1_cmp.ogg": 21050,
  "assets/voiceover/vo2_p1_h2.ogg": 36085,
  "assets/voiceover/vo2_p1_stamp_reveal.ogg": 13361,
  "assets/voiceover/vo2_p2_cmp.ogg": 27004,
  "assets/voiceover/vo2_p2_h2.ogg": 51569,
  "assets/voiceover/vo2_p2_stamp_reveal.ogg": 15085,
  "assets/voiceover/vo2_p3_cmp.ogg": 19791,
  "assets/voiceover/vo2_p3_h2.ogg": 69314,
  "assets/voiceover/vo2_p3_stamp_reveal.ogg": 13354,
  "assets/voiceover/vo2_p4_hint1.ogg": 24830,
  "assets/voiceover/vo2_p4_hint2.ogg": 24212,
  "assets/voiceover/vo2_p5_back.ogg": 23289,
  "assets/voiceover/vo2_p5_h2.ogg": 68629,
  "assets/voiceover/vo2_p6_cmp.ogg": 18667,
  "assets/voiceover/vo2_p6_h2.ogg": 67708,
  "assets/voiceover/vo2_p6_stamp_reveal.ogg": 13321,
  "assets/voiceover/vo2_pt_guided.ogg": 16030,
  "assets/voiceover/vo2_pt_tutorial.ogg": 22547,
  "assets/voiceover/vo2_t1_add_h.ogg": 11597,
  "assets/voiceover/vo2_t1_add_o.ogg": 12470,
  "assets/voiceover/vo2_t1_add_t.ogg": 11941,
  "assets/voiceover/vo2_t1_blocks.ogg": 49324,
  "assets/voiceover/vo2_t1_match.ogg": 20657,
  "assets/voiceover/vo2_t1_rule.ogg": 33484,
  "assets/voiceover/vo2_t1_story1.ogg": 18712,
  "assets/voiceover/vo2_t1_story2.ogg": 32933,
  "assets/voiceover/vo2_t1_take.ogg": 19727,
  "assets/voiceover/vo2_t3_add1.ogg": 21317,
  "assets/voiceover/vo2_t3_add2.ogg": 31590,
  "assets/voiceover/vo2_t3_family.ogg": 26207,
  "assets/voiceover/vo2_t3_intro1.ogg": 14464,
  "assets/voiceover/vo2_t3_intro2.ogg": 20109,
  "assets/voiceover/vo2_t3_rule.ogg": 21608,
  "assets/voiceover/vo2_t3_slide.ogg": 7476,
  "assets/voiceover/vo2_t3_sub1.ogg": 24718,
  "assets/voiceover/vo2_t3_sub2.ogg": 25832,
  "assets/voiceover/vo3_g1_left.ogg": 22499,
  "assets/voiceover/vo3_g1_sub.ogg": 27817,
  "assets/voiceover/vo3_g1_take_h.ogg": 9300,
  "assets/voiceover/vo3_g1_take_o.ogg": 9728,
  "assets/voiceover/vo3_g1_take_t.ogg": 8591,
  "assets/voiceover/vo3_g2_add_h.ogg": 6845,
  "assets/voiceover/vo3_g2_add_o.ogg": 22885,
  "assets/voiceover/vo3_g2_add_t.ogg": 7362,
  "assets/voiceover/vo3_g2_rm_h.ogg": 9155,
  "assets/voiceover/vo3_g2_rm_o.ogg": 9482,
  "assets/voiceover/vo3_g2_rm_t.ogg": 8550,
  "assets/voiceover/vo4_g4_ask.ogg": 24555,
  "assets/voiceover/vo4_iv_scale_ask.ogg": 23731,
  "assets/voiceover/vo4_p1_end.ogg": 13433,
  "assets/voiceover/vo4_p1_intro.ogg": 55995,
  "assets/voiceover/vo4_p2_end.ogg": 28513,
  "assets/voiceover/vo4_p2_intro.ogg": 32275,
  "assets/voiceover/vo4_p3_intro.ogg": 35733,
  "assets/voiceover/vo4_p4_correct.ogg": 26284,
  "assets/voiceover/vo4_p4_correct_late.ogg": 16655,
  "assets/voiceover/vo4_p4_intro.ogg": 52449,
  "assets/voiceover/vo4_p4_prompt.ogg": 28292,
  "assets/voiceover/vo4_p4_reveal.ogg": 9680,
  "assets/voiceover/vo4_p5_end.ogg": 20577,
  "assets/voiceover/vo4_p5_intro.ogg": 51964,
  "assets/voiceover/vo4_p6_end.ogg": 24757,
  "assets/voiceover/vo4_p6_intro.ogg": 32089,
  "assets/voiceover/vo4_pt_practice.ogg": 24745,
  "assets/voiceover/vo5_t1_back.ogg": 34227,
  "assets/voiceover/vo5_t1_intro.ogg": 24786,
  "assets/voiceover/vo5_t1_left.ogg": 8524,
  "assets/voiceover/vo5_t1_predict.ogg": 26897,
  "assets/voiceover/vo5_t3_add_h.ogg": 15009,
  "assets/voiceover/vo5_t3_add_o.ogg": 15392,
  "assets/voiceover/vo5_t3_add_t.ogg": 23237,
  "assets/voiceover/vo5_t3_back.ogg": 32970,
  "assets/voiceover/vo5_t3_carry_o.ogg": 21634,
  "assets/voiceover/vo5_t3_intro.ogg": 33889,
  "assets/voiceover/vo5_t3_match.ogg": 24041,
  "assets/voiceover/vo5_t3_rule.ogg": 37172,
  "assets/voiceover/vo6_g1_ask.ogg": 32888,
  "assets/voiceover/vo6_g2_ask.ogg": 31449,
  "assets/voiceover/vo6_g3_ask.ogg": 17636,
  "assets/voiceover/vo6_iv_ask_sum.ogg": 15487,
  "assets/voiceover/vo8_iv_judge_ask.ogg": 24919,
  "assets/voiceover/vo8_p1_end.ogg": 22730,
  "assets/voiceover/vo8_p1_intro.ogg": 44379,
  "assets/voiceover/vo8_p2_end.ogg": 27091,
  "assets/voiceover/vo8_p2_fix.ogg": 27310,
  "assets/voiceover/vo8_p2_intro.ogg": 31548,
  "assets/voiceover/vo8_p3_end.ogg": 16405,
  "assets/voiceover/vo8_p3_intro.ogg": 33143,
  "assets/voiceover/vo8_p4_ask.ogg": 17293,
  "assets/voiceover/vo8_p4_copy.ogg": 25113,
  "assets/voiceover/vo8_p4_correct.ogg": 18819,
  "assets/voiceover/vo8_p4_correct_late.ogg": 13698,
  "assets/voiceover/vo8_p4_end.ogg": 15822,
  "assets/voiceover/vo8_p4_intro.ogg": 30516,
  "assets/voiceover/vo8_p4_reveal.ogg": 8340,
  "assets/voiceover/vo8_p5_end.ogg": 20812,
  "assets/voiceover/vo8_p5_fill.ogg": 19172,
  "assets/voiceover/vo8_p5_intro.ogg": 42436,
  "assets/voiceover/vo8_p6_end.ogg": 25993,
  "assets/voiceover/vo8_p6_intro.ogg": 31237,
  "assets/voiceover/vo8_pt_practice.ogg": 24092
};
/* @asset-sizes:end */
/* (round 12, point 1) a Codex picture once it ships (listed in ASSET_SIZES - codex.md), else null: the drawn stand-in stays */
const codexArt = n =>{ const f = "assets/codex/" + n + ".webp"; return Object.prototype.hasOwnProperty.call(ASSET_SIZES, f) ? f : null; };
const Assets = (function(){
  const CRIT = -3, GATE = -2, UI = -1, REST = 999;
  const CONCURRENCY = 5, STALL_MS = 15000, CAP_MS = 90000, CRIT_CAP_MS = 20000;
  let q; try{ q = new URLSearchParams(location.search); }catch(e){ q = { has: ()=> false }; }
  const OFF = q.has("noprefetch");
  const HTTP = /^https?:$/.test(location.protocol);           // file:// can't fetch(): every element loads its own file there
  const items = new Map(), perSlide = [], blobs = new Map(), urls = new Map(), pendingWaits = new Set();
  let seq = 0, active = 0, started = false, hold = false;
  const A = (CARD.assets || {});
  const known = src => Object.prototype.hasOwnProperty.call(ASSET_SIZES, src);
  const vo = id => (A.audio && typeof A.audio[id] === "string" && A.audio[id].indexOf("assets/") === 0) ? A.audio[id]
                                                                                                      : "assets/voiceover/" + id + "." + AUDIO_EXT;
  const art = f => "assets/" + (ANIM_ASSETS.indexOf(f) >= 0 ? "gif/" : "") + f;
  const TYPES = { webp: "image/webp", png: "image/png", jpg: "image/jpeg", svg: "image/svg+xml", ogg: "audio/ogg", woff2: "font/woff2" };
  const typeOf = src => TYPES[(src.split("?")[0].split(".").pop() || "").toLowerCase()] || "";
  /* a font file is "in" once the face is ready to draw too (fetched bytes + document.fonts.load: no swap later) */
  const faceOf = src =>{ const m = /baloo2-(\d+)\.woff2$/.exec(src); return m ? m[1] + " 1em 'Baloo 2'" : null; };
  function add(src, tag){
    if(!src || !known(src)) return null;                       // not shipped: never requested (no 404s)
    let it = items.get(src);
    if(it){ if(tag < it.tag) it.tag = tag; return it; }
    it = { src: src, tag: tag, n: seq++, st: 0, size: ASSET_SIZES[src] || 1, cbs: [] };   // st: 0 queued, 1 loading, 2 in
    items.set(src, it); return it;
  }
  function ready(){ if(OFF) return true; if(!items.size) return false; for(const it of items.values()) if(it.st !== 2) return false; return true; }
  function finish(it){
    if(it.st === 2) return;
    if(it.st === 1) active--;
    it.st = 2;
    /* an <img data-src> in index.html that only needs its picture later gets it now (it used to start downloading
       with the page, ahead of the landing's own files) */
    document.querySelectorAll('img[data-src="' + it.src + '"]').forEach(im =>{ im.src = it.src; im.removeAttribute("data-src"); });
    it.cbs.splice(0).forEach(f =>{ try{ f(); }catch(e){} });
    pump();
  }
  function load(it){
    it.st = 1; active++;
    if(!HTTP){ finish(it); return; }
    const ctl = typeof AbortController === "function" ? new AbortController() : null;
    let stallT = 0, capT = 0, over = false;
    const end = blob =>{
      if(over) return; over = true; clearTimeout(stallT); clearTimeout(capT);
      if(blob) blobs.set(it.src, blob);
      const face = faceOf(it.src);
      if(!face || !document.fonts || !document.fonts.load) return finish(it);
      const t = setTimeout(()=> finish(it), 3000);
      document.fonts.load(face).then(()=>{ clearTimeout(t); finish(it); }, ()=>{ clearTimeout(t); finish(it); });
    };
    const abort = ()=>{ try{ if(ctl) ctl.abort(); }catch(e){} end(null); };   // stalled / too long: counts as done
    const arm = ()=>{ clearTimeout(stallT); stallT = setTimeout(abort, STALL_MS); };
    capT = setTimeout(abort, it.tag <= CRIT ? CRIT_CAP_MS : CAP_MS); arm();
    /* (user 2026-12-11: "in live version its playing the old generic VOs") a re-recorded clip keeps its name, so a browser
       that had the old one kept playing it from its cache (assets were cached a day, then up to a week while revalidating).
       "no-cache": every file is checked with the server on each load - an unchanged one is a 304 (no download), a changed
       one comes fresh, and the browser's cache is updated with it too */
    fetch(it.src, ctl ? { signal: ctl.signal, cache: "no-cache" } : { cache: "no-cache" }).then(r =>{
      if(!r.ok) throw new Error("HTTP " + r.status);
      const len = +r.headers.get("content-length");
      if(len > 0 && !r.headers.get("content-encoding")) it.size = len;
      const type = typeOf(it.src) || r.headers.get("content-type") || "";
      if(!r.body || !r.body.getReader) return r.blob().then(b => new Blob([b], { type: type }));
      const rd = r.body.getReader(), parts = [];
      const next = ()=> rd.read().then(c =>{
        if(c.done) return new Blob(parts, { type: type });
        parts.push(c.value); arm();
        return next();
      });
      return next();
    }).then(end, ()=> end(null));
  }
  function pump(){
    if(OFF || !started) return;
    let crit = false;
    for(const it of items.values()) if(it.tag <= CRIT && it.st !== 2){ crit = true; break; }
    /* the landing's files (CRIT) and anything a waiting slide asked for (GATE) by tag; the rest smallest first */
    const rank = it => it.tag <= GATE ? it.tag : 0;
    while(active < CONCURRENCY){
      let best = null;
      for(const it of items.values())
        if(it.st === 0 && (!best || rank(it) < rank(best) || (rank(it) === rank(best) && (it.size < best.size || (it.size === best.size && it.n < best.n))))) best = it;
      if(!best || ((crit || hold) && best.tag > CRIT)) return;   // the landing's own files have the line to themselves
      load(best);
    }
  }
  function whenDone(srcs, cb){
    const pend = srcs.map(s => items.get(s)).filter(it => it && it.st !== 2);
    let left = pend.length;
    if(!left){ cb(); return; }
    pend.forEach(it => it.cbs.push(()=>{ if(--left === 0) cb(); }));
  }
  /* the engine art a slide's KIND draws, which its card data does not name: the blocks, the people, the end screen */
  function slideArt(s){
    const d = s.data || {}, out = [], img = f => out.push("assets/" + f + "." + IMG_EXT);
    if(s.type !== "CELEBRATION"){ img("pv_rod11"); img("pv_cube10"); out.push("assets/nudge_hand_new.svg"); }
    [].concat(...(d.people || []).map(p => p.who), ...(d.total ? [d.total.who] : [])).forEach(w => out.push(pvChar(w)));
    (d.count_clips || []).forEach(id => out.push(vo(id)));
    if(s.type === "ADD_GAME"){ ["green", "gold"].forEach(k => out.push("assets/game-build-unit-" + k + ".svg")); out.push("assets/game_meadow_overhead.svg"); img("game_meadow"); (d.kids || []).forEach(k => [pvChar(k.who), pvChar(k.who, true), pvChar(k.who, "cheer"), pvChar(k.who, "side")].forEach(f => f && out.push(f))); }
    if(s.type === "CELEBRATION"){ img("end_screen"); out.push(art("sw_lg_celebrating_anim.webp")); out.push(vo("sfx_celebrate"));
      ["cel_jump","cel_talk","cel_idle","rest","laugh"].forEach(k=>out.push("assets/swifty/"+k+".webp")); out.push("assets/sfx/sfx_swifty_giggle.ogg"); }
    /* (round 13) Codex's rocket and can (P4-P6), the bot's shell and power cells (its pages) - only those that exist */
    if(s.type === "HTO_ROCKET") ["rk_rocket", "rk_rocket_lit", "rk_can", "rk_can_ok"].forEach(n =>{ const f = codexArt(n); if(f) out.push(f); });
    if(d.bot || s.type === "HTO_VFIX")   // (round 15: + the bot's parts; G4's bot too)
      ["vb_body", "vb_cell", "vb_cell_ok", "vb_jet", "vb_arm", "vb_antenna", "vb_antenna_on", "vb_slot", "vb_screen", "vb_screen_on", "vb_meter"]
        .forEach(n =>{ const f = codexArt(n); if(f) out.push(f); });
    if(d.rohan)   // (File3 round 8, part 2 - codex.md) Rohan's painted parts (P1-P6) - only those that exist
      ["rohan_head", "rohan_body", "rohan_arm_back", "rohan_arm_front", "rohan_hand", "rohan_leg"].forEach(n =>{ const f = codexArt(n); if(f) out.push(f); });
    if(s.phase === "tutorial" && s.type !== "CELEBRATION") img("start_mascot");      // the tutorial card's Swiftie
    if(/^HTO_/.test(s.type)) img("pv_flat_matched");                                        // the hundreds (build 4: the softer-edged flat)
    if(s.type === "HTO_PICK" && ["expand","sentence"].includes(d.mode))
      ["number_machine_body","number_funnel_blue","number_funnel_green","number_funnel_amber","number_gear"].forEach(f=>out.push("assets/number_machine/"+f+".webp"));
    if(s.type === "HTO_SWEETS"){                                                       // (build 6) the sweet factory: wall, belt, machine, sweets, Swiftie
      ["bg_front", "bubble", "sf_machine", "sf_machine_inside", "sf_pole", "belt_slat", "belt_roller", "belt_leg", "sweet_hundred_baked", "sweet_ten_horizontal", "sweet_ten_vertical", "mithai_one",
       "box4_back", "box5_insert", "box3_front", "box2_lid", "box2_ribbon", "gift_icon", "order_ticket",
       "sw_front", "sw_front_talk1", "sw_front_talk2", "sw_stand", "sw_stand_talk1", "sw_stand_talk2", "sw_wave", "sw_wave_talk1", "sw_wave_talk2", "sw_peek", "sw_walk1", "sw_walk2", "sw_walk3", "sw_walk4", "sw_cheer"]
        .forEach(f => out.push("assets/game/" + f + "." + IMG_EXT));
      out.push("assets/nudge_hand_new.svg"); }
    if(s.type === "HTO_ORDERS"){                                                       // (build 4) the game's own art: Swiftie, his heads, the candies
      ["bg_front", "machine_front", "bubble", "bg_top", "belt_top", "belt_moving", "machine_top", "candy_h", "candy_t", "candy_o", "candy_tray"].forEach(f => out.push("assets/game/" + f + "." + IMG_EXT));
      ["sw_head_talking", "sw_head_tryagain", "sw_head_celebrate", "sw_head_hint"].forEach(img);
      out.push(art("new_landing_swiftee_anim.webp"), art("sw_lg_celebrating_anim.webp"), art("peeking_talk_up.webp"), "assets/nudge_hand_new.svg"); }
    return out;
  }
  const PEEK = art("peeking_talk_up.webp");
  const FONTS = ["assets/fonts/baloo2-800.woff2", "assets/fonts/baloo2-700.woff2", "assets/fonts/baloo2-600.woff2"];
  function gateFiles(phase){ return [PEEK, vo(PHASE_GATE_VO[phase])].filter(Boolean); }
  function init(){
    if(items.size) return;
    /* CRIT: the landing - what the boot loader waits for */
    /* the cover: its room (or, round 9, the Codex scene) and the two children */
    const BRK = !!(CARD.landing_hero && CARD.landing_hero.kind === "hto_break");   // (round 9: its own scene once Codex has made it)
    const WRT = !!(CARD.landing_hero && CARD.landing_hero.kind === "hto_write");   // (round 12: the chalkboard - no room, no children)
    const COVER = WRT ? (Object.prototype.hasOwnProperty.call(ASSET_SIZES, "assets/codex/cover_board.webp") ? ["codex/cover_board.webp"] : [])   // (round 20, point 3: no boy)
                : [BRK && Object.prototype.hasOwnProperty.call(ASSET_SIZES, "assets/codex/cover_scene.webp") ? "codex/cover_scene.webp" : "cover25/room.webp",
                   "cover25/girl.webp", "cover25/boy.webp"];
    [...COVER, "startnew_bg_plain.webp", "start_card.webp", "bg_landing_game.webp", "pv_rod11.webp", "pv_cube4.webp", "pv_cube10.webp", "pv_flat_matched.webp",
     "btn-play-round-waiting.svg", "btn-play-round.svg", "bgdeco_star.svg", "bgdeco_star_o.svg", "bgdeco_spark.svg",
     ...((CARD.landing_hero && CARD.landing_hero.people) || []).map(w => (pvChar(w, true) || pvChar(w)).slice(7)),
     ...PVLanding.files(CARD.landing_hero)].forEach(f => add("assets/" + f, CRIT));
    add(art("new_landing_swiftee_anim.webp"), CRIT);                                // Swiftee's wave (sgMascotPlayer reads its Blob)
    add(FONTS[0], CRIT);                                                            // the title's weight; the others next
    add(vo("vo_landing"), CRIT);
    /* each slide, in lesson order: whenSlide's lists */
    const ids = Object.keys(A.audio || {});
    (CARD.slides || []).forEach((s, i)=>{
      const t = JSON.stringify(s), list = FONTS.slice();                            // (every slide: no text in a fallback face)
      (t.match(/assets\/[\w\/.\-]+\.(?:webp|png|svg|jpg|gif|ogg|mp3)/g) || []).forEach(src => list.push(src));
      ids.forEach(k =>{ if(t.indexOf('"' + k + '"') >= 0) list.push(vo(k)); });
      slideArt(s).forEach(src => list.push(src));
      const prev = CARD.slides[i - 1];
      if(PHASE_GATE_TITLE[s.phase] && (!prev || prev.phase !== s.phase)) gateFiles(s.phase).forEach(src => list.push(src));
      perSlide[i] = [...new Set(list)].filter(known);
      perSlide[i].forEach(src => add(src, i));
    });
    ["hint","tryagain","celebrate"].forEach(k=>add("assets/gif/sw_head_"+k+"_anim.webp", UI));
    ["talking","hint","tryagain","celebrate"].forEach(k=>add("assets/sw_head_"+k+".webp", UI));
    /* ...and EVERY other shipped file: the bar reaches 100% only when the whole lesson is local */
    Object.keys(ASSET_SIZES).forEach(src => add(src, REST));
  }
  /* the spinner: a slide that is still waiting for its own files */
  let waiting = 0;
  function spin(on){
    let el = document.getElementById("assetWait");
    if(!el){ el = document.createElement("div"); el.id = "assetWait"; el.className = "asset-wait"; el.setAttribute("aria-hidden", "true"); document.body.appendChild(el); }
    waiting = Math.max(0, waiting + (on ? 1 : -1));
    el.classList.toggle("show", waiting > 0);
  }
  function whenSlide(i, cb, phase){
    if(OFF || !perSlide[i]){ cb(); return; }
    const srcs = perSlide[i].concat(phase ? gateFiles(phase) : []);
    const pend = srcs.filter(s =>{ const it = items.get(s); return it && it.st !== 2; });
    if(!pend.length){ cb(); return; }
    pend.forEach(s =>{ const it = items.get(s); if(it.st === 0 && it.tag > GATE) it.tag = GATE; });   // jump the queue
    start();
    let fired = false, spun = false;
    const t0 = setTimeout(()=>{ if(!fired){ spun = true; spin(true); } }, 300);
    const cancel = ()=>{ if(fired) return; fired = true; clearTimeout(t0); clearTimeout(t1); if(spun) spin(false); pendingWaits.delete(cancel); };
    const go = ()=>{ if(fired) return; fired = true; clearTimeout(t0); clearTimeout(t1); if(spun) spin(false); pendingWaits.delete(cancel); cb(); };
    const t1 = setTimeout(go, 8000);
    pendingWaits.add(cancel);
    whenDone(pend, go);
    return cancel;
  }
  function start(){ if(!started){ started = true; init(); } pump(); }
  /* critical(extra, cb): cb once the landing's own files are in, and the extra promise (Swiftee's wave) has settled */
  function critical(extra, cb){
    init(); hold = true; start();
    const crit = [...items.values()].filter(it => it.tag <= CRIT).map(it => it.src);
    let left = 2; const one = ()=>{ if(--left === 0) release(); };
    const release = ()=>{ if(!hold) return; hold = false; pump(); cb(); };
    whenDone(crit, one);
    if(extra && extra.then) extra.then(one, one); else one();
    setTimeout(release, 10000);                                  // (the boot loader's own watchdog lifts it then too)
  }
  /* blobOf(src): a promise of the file's Blob (null when it could not be fetched) - sgMascotPlayer's one download */
  function blobOf(src){
    return new Promise(res =>{
      if(!HTTP || !known(src)) return res(null);
      init(); const it = items.get(src);
      const give = ()=> res(blobs.get(src) || null);
      if(!it || it.st === 2) give(); else it.cbs.push(give);
    });
  }
  /* url(src): one shared blob: URL of a fetched file, else the file's own path */
  function url(src){
    if(!blobs.has(src)) return src;
    if(!urls.has(src)) urls.set(src, URL.createObjectURL(blobs.get(src)));
    return urls.get(src);
  }
  /* a fresh blob: URL of a fetched animation (it plays from frame 0), else the file with a cache-bust (file://) */
  function fresh(src){ const b = blobs.get(src); return b ? URL.createObjectURL(b) : src + "?r=" + Date.now(); }
  /* ---- blob: swap: an <img>/<audio>/<video> given a fetched file's path shows the local copy instead. Only at the
     moment it is given the path (never a picture already on screen: no flash), and not on the landing card, whose
     pencil rules match its src. data-asset keeps the path (srcOf). A blob: URL that errors goes back, once, to the
     file's own URL (and a playing clip resumes). */
  function swap(el){
    if(!el || el._noBlob || !el.getAttribute) return;
    const s = el.getAttribute("src");
    if(!s || !blobs.has(s) || (el.closest && el.closest("#startGate"))) return;
    el.setAttribute("data-asset", s);
    if(!el._blobFallback){
      el._blobFallback = true;
      el.addEventListener("error", function onErr(){
        if(!/^blob:/.test(el.getAttribute("src") || "")) return;
        el.removeEventListener("error", onErr); el._noBlob = true;
        const playing = el.tagName !== "IMG" && el._wantPlay;
        el.setAttribute("src", el.getAttribute("data-asset"));
        if(playing && el.play) el.play().catch(()=>{});
      });
      if(el.tagName !== "IMG"){ el.addEventListener("play", ()=>{ el._wantPlay = true; }); el.addEventListener("pause", ()=>{ el._wantPlay = false; }); }
    }
    el.setAttribute("src", url(s));
  }
  const SWAP_SEL = "img[src],audio[src],video[src],source[src]";
  if(HTTP && !OFF && typeof MutationObserver === "function"){
    new MutationObserver(recs =>{
      for(const r of recs){
        if(r.type === "attributes"){ if(r.target.matches && r.target.matches(SWAP_SEL)) swap(r.target); continue; }
        r.addedNodes.forEach(n =>{
          if(n.nodeType !== 1) return;
          if(n.matches(SWAP_SEL)) swap(n);
          if(n.firstElementChild) n.querySelectorAll(SWAP_SEL).forEach(swap);
        });
      }
    }).observe(document.documentElement, { subtree: true, childList: true, attributes: true, attributeFilter: ["src"] });
  }
  return { CRIT: CRIT, GATE: GATE, UI: UI, REST: REST, start: start, critical: critical, whenSlide: whenSlide, cancelWaits(){ [...pendingWaits].forEach(cancel=>cancel()); },
           ready: ready, blob: src => blobs.get(src) || null, blobOf: blobOf, url: url, fresh: fresh };
})();
/* (user 2026-12-09: "why machine's assets are not loading in live version") a picture whose file fails - a stale cached "not found"
   of its path, kept by the browser / CDN from before the file shipped (vercel.json lets /assets/ be kept a day) - asks again,
   twice, at a fresh address no cache holds. Any <img> in the page; a blob: copy's own fallback (Assets.swap) goes first */
document.addEventListener("error", e =>{
  const im = e.target; if(!im || im.tagName !== "IMG") return;
  const now = im.getAttribute("src") || ""; if(!now || /^(blob|data):/.test(now)) return;
  const path = im._retryPath || (im._retryPath = now.split("?")[0]), n = im._retries = (im._retries || 0) + 1;
  if(n > 2 || !/^assets\//.test(path)) return;
  setTimeout(()=>{ if(im.isConnected && (im.getAttribute("src") || "").split("?")[0] === path) im.setAttribute("src", path + "?r=" + Date.now() + n); }, 150 * n);
}, true);
/* srcOf(el): the file an element shows - its path, even while it plays a blob: URL of it (Assets) */
function srcOf(el){ return el ? (el.getAttribute("data-asset") || el.getAttribute("src") || "") : ""; }

/* ---------- 15. BOOT ---------- */
function boot(){
  /* [14] activity_launched - once, at mount */
  try{ XAPI.once("activity_launched", { skill_code: CARD.skill_code, title: (CARD.title&&CARD.title.en)||"" }); }catch(e){}
  // god-mode visual theme (opt-in via CARD.theme) — warms the whole stage; scoped CSS under .thm-*
  if(CARD.theme) $("stage").classList.add("thm-" + CARD.theme);
  // banner title = skill name only (strip "(भाग…)" and the ": letters" list)
  $("sgTitle").textContent = (CARD.title.hi || "").split(/[:：(]/)[0].trim();
  // VISUAL-FIRST landing hero: SHOW the concept (shapes row / a finger-hand / an image), not just the title text
  (function(){ const hero = CARD.landing_hero, el = $("sgHero"); if(!hero || !el) return;
    if(hero.kind === "concept_strip"){
      // r4/#2: each cell is a .sg-acell (keeps the staggered fingerPop pop-in) wrapping a visual example.
      el.innerHTML = (hero.cells || []).map(c => `<div class="sg-acell">${conceptTileHTML(c)}</div>`).join("");
      /* HI01 PARITY: the early `return` here kept MTG's own landing type scale - 60px title and a
         150px content margin - by skipping the .compact / .has-hero classes every other hero kind
         adds. That is the whole remaining title-size and spacing gap against HI01, which runs the
         42px compact title and a 120px has-hero margin. Falling through instead of returning. */
    }
    if(hero.kind === "shapes" && typeof shapeSVG === "function")
      el.innerHTML = (hero.shapes||[]).map(s=> shapeSVG(s.shape, {color:s.color, size:104, rotate:s.rotate||0})).join("");
    else if(hero.kind === "count"){
      // counting game: preview the WHOLE 1..n sequence — a row of hands (1,2,3…), each with its Arabic numeral
      const hi = Math.min(Math.max(parseInt(hero.n,10)||3, 1), 5);   // clamp to available hand art (1..5)
      let cells = "";
      for(let i=1;i<=hi;i++){
        cells += `<div class="sg-hand-cell">${fingerCount(i, "sg-hand")}<span class="sg-hand-num">${devNumeral(i)}</span></div>`;
      }
      el.innerHTML = cells;
    }
    else if(hero.kind === "image") el.innerHTML = `<img src="${hero.src}" alt="">`;
    else if(hero.kind === "pv_story" || hero.kind === "pv_eq") el.innerHTML = PVLanding.html(hero);   // [landing pv]
    /* MTG2A01_L04_S01: the deck's page 1 shows "20 − 10 = ?" - a small equation pill over the sibling's castle scene
       (landing_hero.eq: [a, op, b]); it pops in with the greeting, before the children arrive */
    if(hero.kind === "pv_story" && hero.eq && el.innerHTML){ const sg = el.querySelector("#sgp");
      const n = (v, c)=> '<span class="sgq-n ' + (c || "") + '">' + v + '</span>', o = t => '<span class="sgq-op">' + t + '</span>';
      if(sg) sg.insertAdjacentHTML("afterbegin", '<div class="sgq">' + n(hero.eq[0]) + o(hero.eq[1]) + n(hero.eq[2]) + o("=") + n("?", "sgq-q") + '</div>');  const ct = el.closest(".sg-content"); if(ct) ct.classList.add("has-eq"); }
    if(el.innerHTML){ el.classList.add("show"); $("sgTitle").classList.add("compact");
      const c = el.closest && el.closest(".sg-content"); if(c){ c.classList.add("has-hero");
        // SME (S01 review deck): landing reads TITLE first, image BELOW it, image smaller.
        if(hero.title_first) c.classList.add("title-first"); } }
  })();

  // ----- landing-screen welcome VO (lead review) -----
  // A warm greeting on the title screen. Autoplay is often blocked before a gesture, so we also
  // (a) expose a pulsing 🔊 "listen" button, and (b) fire it on the first pointer-down. The whole
  // greeting lives HERE now (not on slide 0), which also kills the old overlap glitch where the
  // landing VO and slide-0 VO could talk over each other.
  const landSrc = (CARD.assets && CARD.assets.audio && CARD.assets.audio["vo_landing"]) || ("assets/voiceover/vo_landing." + AUDIO_EXT);
  /* ---- PLAY BUTTON WAITS FOR THE GREETING, THEN POPS (as HI02H11_L01_S01, the reference game) ----
     While the landing greeting speaks, the play button is shown but DISABLED in its grey waiting art
     (btn-play-blob-waiting.svg) - a bright button that ignores taps reads as broken. When the greeting
     ENDS it swaps to the gold art with a one-shot pop + gold ring (.sg-pop), and becomes tappable.
     If the child then does nothing for 5s it starts the strong idle pulse (.idle-pulse, the reference's
     sgBtnPulseStrong); any tap on the landing restarts that 5s timer.
     "Heard" means the clip really played to its end (voEl.ended). When the browser BLOCKS autoplay the
     button stays grey and the child's first tap - anywhere, the grey button included - starts the
     greeting, so the pop still lands exactly when the greeting ends. Never strands the child: an 18s
     watchdog releases the button even if the greeting never reports back at all.
     NB the waiting state is .sg-waiting + aria-disabled, NOT the disabled attribute - a disabled
     button swallows the tap that has to start a blocked greeting. */
  let _greetingHeard = false, _startIdleT = 0, _startWatchT = 0, _starting = false;
  document.addEventListener("lesson-navigation", ()=>{ _starting = false; clearTimeout(_startIdleT); clearTimeout(_startWatchT); });
  const onLandingNow = ()=> { const g = $("startGate"); return g && !g.classList.contains("hidden"); };
  const startWaiting = ()=>{ const b = $("sgBtn"); return !b || b.classList.contains("sg-waiting"); };
  const disarmStartPulse = ()=>{ clearTimeout(_startIdleT); _startIdleT = 0; const b = $("sgBtn"); if(b) b.classList.remove("idle-pulse"); };
  const armStartPulse = ()=>{
    disarmStartPulse();
    /* QA checklist 2026-10-05: "the Play button pulsates immediately after the VO is complete" - it starts pulsing as
       its one-shot pop settles (was: only after 5s untouched) */
    _startIdleT = setTimeout(()=>{ const b = $("sgBtn"); if(b && !startWaiting() && onLandingNow()) b.classList.add("idle-pulse"); }, 600);
  };
  const setStartBtnReady = (ready)=>{
    const b = $("sgBtn"); if(!b) return;
    const img = b.querySelector("img");
    const was = !startWaiting();
    b.disabled = false;
    b.classList.toggle("sg-waiting", !ready);
    b.setAttribute("aria-disabled", ready ? "false" : "true");
    if(img) img.src = ready ? "assets/btn-play-round.svg" : "assets/btn-play-round-waiting.svg";   // HI02H11_L01_S01's round play button (review 2026-10-06)
    if(!ready){ disarmStartPulse(); b.classList.remove("sg-pop"); return; }
    b.classList.add("sg-shown");   // (user 2026-11-20, as File6 / File4: once it has been shown it stays on screen - a replay greys it)
    if(!was){ b.classList.remove("sg-pop"); void b.offsetWidth; b.classList.add("sg-pop");
      setTimeout(()=> b.classList.remove("sg-pop"), 900); }
    armStartPulse();
  };
  setStartBtnReady(false);   // grey + disabled from first paint, until the greeting has been heard
  /* [landing intro] the gold pop waits for the whole intro too (title words -> cubes -> lines, "sg-intro-done"),
     so the button is the LAST thing to arrive (review 2026-09-29). The 18s watchdog still forces it - never stranded. */
  let _releasePending = false;
  /* (user 2026-12-08, build 16: «once all blocks formation complete make it static as then play button appears») where the
     block-building cover is on the card, the button also waits for its formation to finish ("sg-cover-built") */
  const coverBuilding = ()=> !!document.querySelector(".cb-scene") && !window.__sgCoverBuilt;
  const releaseStart = (force)=>{ if(!force && (!window.__sgIntroDone || coverBuilding())){ _releasePending = true; return; }
    clearTimeout(_startWatchT); _releasePending = false; if(onLandingNow()) setStartBtnReady(true); };
  document.addEventListener("sg-intro-done", ()=>{ if(_releasePending) releaseStart(); });
  document.addEventListener("sg-cover-built", ()=>{ if(_releasePending) releaseStart(); });
  const playLanding = ()=>{
    if(!onLandingNow()) return;
    document.dispatchEvent(new Event("sg-greeting-start"));                  // (the cube row's watchdog counts from here)
    clearTimeout(_startWatchT); _startWatchT = setTimeout(()=> releaseStart(true), 18000);   // watchdog (forces it; 18s: the intro now starts on "आज", ends ~13.5s)
    /* released only when the greeting was really heard; a blocked/failed start leaves it grey for the
       child's first tap (or the watchdog) */
    /* review 2026-10-05: "why is the sound box getting disabled - this should not happen anywhere in the game": the
       speaker is never greyed out (the QA checklist's disabled-while-the-greeting-speaks state is gone). A tap while the
       greeting is still playing is ignored, as on every speaker (replayTap), so it never restarts the line mid-way. */
    /* user 2026-11-20 (as File6 / File4 MTG204_L01_S01, its round 26): a replay of the greeting from the speaker turns the play button
       into the grey disabled disc (on screen, no tap, no pulse) until the line ends; then it is live again */
    if(_greetingHeard) setStartBtnReady(false);
    play(landSrc, ()=>{ if(voEl.ended){ _greetingHeard = true; releaseStart(); } });
  };
  // any tap on the landing restarts the 5s idle timer (only once the button is live)
  window.addEventListener("pointerdown", ()=>{ if(onLandingNow() && !startWaiting()) armStartPulse(); }, true);
  const sgVo = $("sgVo"); if(sgVo) sgVo.onclick = (e)=>{ e.stopPropagation();
    if(replayTap(null, "landing_chip")) playLanding(); };   // [QA 11] the landing chip reports audio_replayed too
  /* Original animated cover clip; decode its original frames when supported. */
  const sgMascotPlayer = (()=>{
    const img = document.querySelector(".sg-mascot");
    if(!img) return null;
    const url = img.getAttribute("data-src") || (img.getAttribute("src") || "").split("?")[0], TYPE = "image/webp";
    let dec = null, count = 0, first = null, ok = false, dead = false, blob = null, blobUrl = "", pending = true;
    const shown = ()=> new Promise(res =>{
      if(img.complete && img.naturalWidth) return res();
      img.onload = ()=> res(); img.onerror = ()=>{ img.style.display = "none"; res(); };
    });
    const show = src =>{ img.removeAttribute("data-src"); img.src = src; return shown(); };
    const ready = (async ()=>{                                     // fetch + decode start at once, under the loader
      let buf = null;
      try{ const b = await Assets.blobOf(url); if(b){ blob = new Blob([b], { type: TYPE }); buf = await blob.arrayBuffer(); } }catch(e){}   // the loader's one download (Assets, CRIT)
      if(!buf){ pending = false; return show(url); }
      try{
        if(typeof ImageDecoder !== "undefined" && !(ImageDecoder.isTypeSupported && !(await ImageDecoder.isTypeSupported(TYPE)))){
          dec = new ImageDecoder({ data: buf, type: TYPE });
          await dec.tracks.ready; count = dec.tracks.selectedTrack.frameCount;
          first = (await dec.decode({ frameIndex: 0 })).image;
          ok = count > 0 && !dead;
        }
      }catch(e){ ok = false; }
      pending = false;
      if(!ok) return show(blobUrl = URL.createObjectURL(blob));
    })().catch(()=>{ ok = false; pending = false; });
    function start(){                                              // the loader lifting; false = keep the <img>
      if(!ok || !img.isConnected){ dead = true; return false; }
      try {
        const r = img.getBoundingClientRect(), W = Math.max(1, Math.round(r.width * (window.devicePixelRatio || 1)));
        const H = Math.max(1, Math.round(W * first.displayHeight / first.displayWidth));
        const cv = document.createElement("canvas"); cv.className = img.className; cv.dataset.legacyAnimation = "wave"; cv.width = W; cv.height = H;
        cv.setAttribute("role", "img"); cv.setAttribute("aria-label", img.getAttribute("alt") || "");
        const ctx = cv.getContext("2d"); ctx.imageSmoothingQuality = "high";
        const draw = f => { ctx.clearRect(0, 0, W, H); ctx.drawImage(f, 0, 0, W, H); };   // one task: never shown half-drawn
        draw(first); img.replaceWith(cv);
        let i = 0, cur = first, due = performance.now() + (cur.duration || 90000) / 1000;   // VideoFrame.duration is in us
        let next = count > 1 ? dec.decode({ frameIndex: 1 }) : null;
        const step = async ()=>{
          if(!next){ cur.close(); dec.close(); return; }             // plays once: the last frame stays drawn
          let n; try { n = (await next).image; } catch(e){ return; }  // a failed decode: the frame on show simply stays
          const wait = due - performance.now();
          if(wait > 1) await new Promise(res => setTimeout(res, wait));
          draw(n); cur.close(); cur = n; i++;
          due = Math.max(due, performance.now() - 30) + (n.duration || 90000) / 1000;
          next = i + 1 < count ? dec.decode({ frameIndex: i + 1 }) : null;   // decoded while this one is on show
          step();
        };
        step();
        return true;
      } catch(e){ dead = true; return false; }
    }
    /* the plain <img>: the wave from frame 0 again - a fresh blob: URL of the same bytes (file://: a cache-bust of the
       local file). Still downloading (the watchdog lifted the loader first): it shows from frame 0 when it lands. */
    function restart(){
      if(!img.isConnected || pending) return;
      const old = blobUrl;
      if(blob){ img.src = blobUrl = URL.createObjectURL(blob); if(old) URL.revokeObjectURL(old); }
      else img.src = url + "?r=" + Date.now();
    }
    return { start, restart, ready };
  })();
  // ---- [engine JS] r4/P2 boot loader: the loader until the LANDING's own files are in (Assets: CRIT + Swiftee's wave),
  // then it dismisses ITSELF into the landing (NO tap gate) - the rest of the lesson keeps loading behind the landing.
  // A 10s watchdog never strands the child; .done dedups the two. The same handler adds body.loaded (unblocks the
  // concept-strip stagger) and fires the landing VO. play() absorbs an autoplay block; the pulsing 🔊 chip is the fallback.
  // ===== QA CHECKLIST [02]: PRELOAD BEFORE THE START SCREEN - since 2026-10-01 only what the START SCREEN shows. It
  // used to be every image and clip of the lesson ([loading], Assets); each slide now waits for its own files instead
  // (mountSlide), so art and VO still never pop in mid-lesson. A FAILED ASSET COUNTS AS DONE: a 404 never strands. ----
  /* User fix 2026-10-28 ("bring back the loader"): the loader shows at least BL_MIN_MS (the cover's files are small, so
     it used to flash for ~0.4s), then lifts into the cover by itself - no button of its own (user: "I don't need 2 play
     buttons"). Where the browser refuses sound before a tap (the live site), a tap anywhere on the cover starts it. */
  const BL_MIN_MS = 1500;
  (function(){
    const bl = $("bootLoader");
    if(!bl){ document.body.classList.add("loaded"); playLanding(); Assets.start(); return; }
    let settled = false;
    const ready = ()=>{
      if(settled) return;                          // the files + the watchdog both land here → dedup
      settled = true;
      setTimeout(lift, Math.max(0, BL_MIN_MS - performance.now()));
    };
    const lift = ()=>{
      if(bl.classList.contains("done")) return;
      bl.classList.add("done");
      document.body.classList.add("loaded");       // starts the .sg-acell pop chain
      /* [QA 03] the landing wave plays ONCE (the .webp's loop count is 1). It decodes under the loader, so without a
         restart the one wave would be spent before the child sees it: the moment the loader lifts it starts again
         from frame 0 - on the canvas player, or a fresh blob: URL of the same bytes (no second download). */
      if(sgMascotPlayer && !sgMascotPlayer.start()) sgMascotPlayer.restart();
      playLanding();
      setTimeout(()=> bl.remove(), 450);
    };
    Assets.critical(sgMascotPlayer && sgMascotPlayer.ready, ready);
    setTimeout(ready, 10000);   // hard watchdog: never strand the child on the loader
  })();
  // landing VO best-effort on first interaction too (some browsers block autoplay pre-gesture)
  /* ...but not when the greeting has already been heard or is playing now, and never on the play button
     itself - tapping the live gold button used to restart the greeting a split second before its click
     silenced it again. */
  /* (click, not pointerdown: a finger's pointerdown does not count as the tap that lets sound play - on a phone the
     greeting was refused again) */
  window.addEventListener("click", function tapStart(ev){
    if(_greetingHeard || !onLandingNow()){ window.removeEventListener("click", tapStart, true); return; }
    if(ev && ev.target && ev.target.closest && ev.target.closest("#sgBtn, #sgVo, #bootLoader")) return;   // (they start it themselves)
    if(!isPlaying) playLanding(); }, true);   // (any tap until the greeting has really been heard - the live site refuses sound before one)

  $("sgBtn").onclick = ()=>{
    if(startWaiting()){                 // still waiting for the greeting: a tap can only START it
      if(!_greetingHeard && !isPlaying) playLanding();
      return;
    }
    if(_starting) return;  // a second tap while slide 0's files finish loading
    disarmStartPulse(); clearTimeout(_startWatchT);
    stopAudio();          // silence the landing greeting BEFORE slide 0 speaks (no VO overlap)
    sfxPlay();            // QA checklist 2026-10-05: the standard play button SFX
    bgmStart();           // ...and the background music starts on this tap (never before it)
    _ac();                // unlock/resume WebAudio on the start gesture so the first clip never clips
    Screen.fullscreen();  // [responsive] a phone/tablet browser: the whole screen, held in landscape (Android)
    // [engine JS] r4/P1: peek gate into the tutorial. The landing stays visible-and-BLURRED behind the
    // peeking Swiftie + "चलिए शुरू करें"; it hides once the tutorial mounts (in the callback).
    // [loading] the gate's Swiftie and slide 0 are almost always in long before this tap; if not, a spinner holds here.
    _starting = true;
    const startOwner = _mountTok;
    /* (round 26 - File1's lead review 2026-12-14: "the play button should have a sfx" - it has one, but the whoosh, the music and the
       first screen's line started with it and covered it) the Play sound on its own first; the whoosh and the first screen 0.3 s later */
    setTimeout(()=> Assets.whenSlide(0, ()=>{
      if(startOwner !== _mountTok || !onLandingNow()){ _starting = false; return; }
      _gatedPhases.add("tutorial");
      phaseBlurTransition(()=>{
        if(startOwner !== _mountTok || !onLandingNow()) return;
        _starting = false;
        $("startGate").classList.add("hidden");
        document.body.classList.remove("is-start");   // blue bg only on the title screen
        mountSlide(0);
      }, "tutorial");
    }, "tutorial"), 300);
  };

  // tapping आगे clears any pending nav-nudge, and sounds the standard next-button SFX
  $("navBtn").addEventListener("click", ()=>{ clearTimeout(state.navNudgeTimer); stopNudge(); sfxNext(); });
  /* [12][14] QA CHECKLIST: "hint_used event fires on every bulb tap." Each slide
     module rebinds $("hintBtn").onclick with its own `if(state.locked ...) return`
     guard, and only two of those seven handlers ever emitted hint_shown - so most
     bulb taps sent nothing. This capture-phase listener sits ahead of all of them
     and is the single place the verb is raised. */
  $("hintBtn").addEventListener("click", ()=>{
    const sl = CARD.slides[state.idx] || {};
    state.hintUsed = true;
    try{ XAPI.send("hint_used", { slide_id: sl.id, phase: sl.phase, type: sl.type },
                   { attempt: state.attempts }); }catch(e){}
  }, true);
  // [engine JS] r4 dev jump: ?slide=N skips the loader+gate and mounts slide N directly (QA/capture only)
  (function(){
    const j = parseInt(new URLSearchParams(location.search).get("slide"), 10);
    if(isNaN(j)) return;
    const bl = $("bootLoader"); if(bl) bl.remove();
    document.body.classList.add("loaded");
    $("startGate").classList.add("hidden");
    document.body.classList.remove("is-start");
    mountSlide(Math.max(0, Math.min(j, CARD.slides.length - 1)));
  })();
  // when the web font finishes loading, re-centre glyphs (metrics change vs fallback)
  if(document.fonts && document.fonts.ready){ document.fonts.ready.then(()=> centerAllGlyphs()); }
  // dev banner if ?dev=1 — show empty initially
  /* [QA 01] ?dev=1 JUMP PANEL. This engine revision shipped the dev BANNER but
     never the slide navigator - HI01 gained it in a later block (its line 7503)
     that MTG predates, which is why ?dev=1 looked like it "did nothing" here.
     buildDevNav() is ported verbatim; ?nav=1 is accepted too, as in HI01. */
  if(new URLSearchParams(location.search).has("dev") || new URLSearchParams(location.search).has("nav")){
    $("devBanner").textContent = "engine ready · slides=" + CARD.slides.length;
    $("devBanner").className = "dev-banner show";
    buildDevNav();
  }
}
/* ===== FLN ANIMATION KIT: core BEGIN ===== */
(function(){ "use strict";
  var M = window.FLNMotion = window.FLNMotion || {};
  M.still = function(){
    try{ return document.documentElement.classList.contains("no-anim") ||
      (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches); }
    catch(_){ return false; }
  };
  M.scale = function(){
    try{ return parseFloat(getComputedStyle(document.documentElement)
      .getPropertyValue("--scale")) || 1; }catch(_){ return 1; }
  };
  M.rect = function(r, sw){                    // screen rect -> stage coords (R1/R2)
    var s = M.scale();
    if(document.documentElement.classList.contains("rotated")){
      return { left:(r.top - sw.top)/s, top:(sw.right - r.right)/s, w:r.height/s, h:r.width/s };
    }
    return { left:(r.left - sw.left)/s, top:(r.top - sw.top)/s, w:r.width/s, h:r.height/s };
  };
  M.guard = function(fn){                      // R4
    try{ fn(); }catch(e){ try{ console.warn("[animation-kit]", e && e.message); }catch(_){} }
  };
  var _actx = null;
  M.audio = function(){
    if(window.__devMute) return null;   // dev nav mute
    try{
      var AC = window.AudioContext || window.webkitAudioContext; if(!AC) return null;
      _actx = _actx || new AC();
      if(_actx.state === "suspended") _actx.resume();
      return _actx;
    }catch(_){ return null; }
  };
  M.ready = function(fn){
    if(document.readyState === "loading") document.addEventListener("DOMContentLoaded", fn);
    else fn();
  };
})();
/* ===== FLN ANIMATION KIT: core END ===== */

/* ===== FLN ANIMATION KIT: sky-drift BEGIN ===== */
(function(){ "use strict";
  var M = window.FLNMotion;

  function build(o){
    var sky = typeof o.container === "string" ? document.querySelector(o.container) : o.container;
    if(!sky) return null;
    sky.textContent = "";
    var maxSize = 0, frag = document.createDocumentFragment();

    /* [landing card clear] every lane STARTS just outside the centre card, never behind it.
       The sky and the card share the viewport centre (body flex-centres the stage, the gate
       flex-centres the card), so per lane: distance from centre to where the ray leaves the
       card box (1114x456 design px x --scale) + the element's half-size + a gap, in vmax.
       Before this every star launched at a flat r0 = 22vmax - well inside the card - and slid
       out from under it. */
    var clear = null;
    if(o.avoid && document.querySelector(o.avoid)){
      var sc = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--scale")) || 1;
      var vmaxPx = Math.max(document.documentElement.clientWidth, document.documentElement.clientHeight) / 100 || 1;
      clear = { hw:(o.avoidBox[0] / 2) * sc / vmaxPx, hh:(o.avoidBox[1] / 2) * sc / vmaxPx, gap:o.avoidGap * sc / vmaxPx };
    }
    function startR(cos, sin, size){
      if(!clear) return o.r0;
      var t = Math.min(Math.abs(cos) > 1e-6 ? clear.hw / Math.abs(cos) : Infinity,
                       Math.abs(sin) > 1e-6 ? clear.hh / Math.abs(sin) : Infinity);
      return Math.max(o.r0, t + size * 0.75 + clear.gap);   // 0.75: half-size + the glow halo
    }

    o.layers.forEach(function(L, li){
      for(var i = 0; i < o.lanes; i++){
        var a = ((360 / o.lanes) * i + L.rot) * Math.PI / 180;
        var cos = Math.cos(a), sin = Math.sin(a);
        var size = +((o.size[0] + Math.random() * (o.size[1] - o.size[0])) * L.scale).toFixed(2);
        if(size > maxSize) maxSize = size;
        var dur = +(o.dur[0] + Math.random() * (o.dur[1] - o.dur[0])).toFixed(1);
        var el = document.createElement("i"), r0 = startR(cos, sin, size);
        el.className = o.shapes[(i + li) % o.shapes.length];
        el.style.cssText =
          "--s:"  + size + "vmax;" +
          "--x1:" + (r0 * cos).toFixed(2) + "vmax;--y1:" + (r0 * sin).toFixed(2) + "vmax;" +
          "--x2:" + (o.r1 * cos).toFixed(2) + "vmax;--y2:" + (o.r1 * sin).toFixed(2) + "vmax;" +
          "--t:"  + dur + "s;" +
          "--d:-" + (Math.random() * dur).toFixed(1) + "s;" +     // negative = de-sync
          "--g:"  + (o.glow[0] + Math.random() * (o.glow[1] - o.glow[0])).toFixed(1) + "s;" +
          "--gd:-" + (Math.random() * 4).toFixed(1) + "s;" +
          "--o:"  + (o.opacity[0] + Math.random() * (o.opacity[1] - o.opacity[0])).toFixed(2) + ";";
        frag.appendChild(el);
      }
    });
    sky.appendChild(frag);

    // collision proof: lane arc at the tightest radius must be >= 1.5x the largest element
    var arc = (2 * Math.PI * o.r0) / o.lanes, ok = arc >= maxSize * 1.5;
    if(!ok && o.warn !== false){
      console.warn("[animation-kit] sky lanes too tight: arc " + arc.toFixed(2) +
        "vmax vs element " + maxSize.toFixed(2) + "vmax. Reduce lanes or size.");
    }
    return { arc:arc, maxSize:maxSize, safe:ok, count:sky.children.length };
  }

  M.sky = {
    defaults: {
      container:".sg-sky", lanes:29,
      layers:[{rot:0,scale:1},{rot:6.2,scale:0.62},{rot:-6.2,scale:0.55}],
      r0:22, r1:72, size:[0.8,2.6], dur:[18,34], glow:[3.0,4.8],
      opacity:[0.62,0.92], shapes:["s1","s2","s3","s4","s5"], warn:true,
      avoid:".sg-card", avoidBox:[1229,646], avoidGap:24   // [landing card clear] design px (user 2026-12-10: the cover card is now 1229 x 646, was 1114 x 456 - stars drifted over it)
    },
    init: function(opts){
      var o = Object.assign({}, this.defaults, opts || {}), res = null;
      this._last = opts;
      M.guard(function(){ res = build(o); });
      return res;
    }
  };
  M.ready(function(){ M.guard(function(){ if(!window.__skyManual) M.sky.init(); }); });
  /* the card's size in vmax changes with aspect ratio (rotation, split-screen), so re-plan the
     lanes after a resize settles - otherwise start points drift back inside the card. */
  var skyRz = 0;
  window.addEventListener("resize", function(){
    clearTimeout(skyRz);
    skyRz = setTimeout(function(){ M.guard(function(){ if(!window.__skyManual) M.sky.init(M.sky._last); }); }, 250);
  });
})();
/* ===== FLN ANIMATION KIT: sky-drift END ===== */

/* ===== FLN ANIMATION KIT: sky-burst BEGIN ===== */
(function(){ "use strict";
  var M = window.FLNMotion;

  function boom(o){                      // sine thud + noise tail + square crackles
    var actx = M.audio(); if(!actx) return;
    try{
      var t = actx.currentTime, out = actx.createGain();
      out.gain.value = o.volume; out.connect(actx.destination);

      var tg = actx.createGain();
      tg.gain.setValueAtTime(0.9, t);
      tg.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
      tg.connect(out);
      var osc = actx.createOscillator();
      osc.type = "sine";
      osc.frequency.setValueAtTime(420, t);
      osc.frequency.exponentialRampToValueAtTime(90, t + 0.16);
      osc.connect(tg); osc.start(t); osc.stop(t + 0.18);

      var n = actx.sampleRate * 0.45;
      var buf = actx.createBuffer(1, n, actx.sampleRate), d = buf.getChannelData(0);
      for(var i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2.6);
      var src = actx.createBufferSource(); src.buffer = buf;

      for(var c = 0; c < o.crackles; c++){
        var cg = actx.createGain(), ct = t + 0.10 + Math.random() * 0.30;
        cg.gain.setValueAtTime(0.0001, ct);
        cg.gain.exponentialRampToValueAtTime(0.18, ct + 0.006);
        cg.gain.exponentialRampToValueAtTime(0.0001, ct + 0.07);
        cg.connect(out);
        var co = actx.createOscillator();
        co.type = "square";
        co.frequency.setValueAtTime(1500 + Math.random() * 2200, ct);
        co.connect(cg); co.start(ct); co.stop(ct + 0.08);
      }
      var bp = actx.createBiquadFilter();
      bp.type = "bandpass"; bp.frequency.value = 3400; bp.Q.value = 0.8;
      var ng = actx.createGain();
      ng.gain.setValueAtTime(0.0001, t);
      ng.gain.exponentialRampToValueAtTime(0.5, t + 0.03);
      ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.45);
      src.connect(bp); bp.connect(ng); ng.connect(out); src.start(t + 0.02);
    }catch(_){}
  }

  function pop(el, r, o){
    el.classList.add("popped");
    // respawn on the next FLIGHT lap - the glow cycle is much shorter, so filter by name
    el.addEventListener("animationiteration", function back(e){
      if(e.animationName !== "sgFly") return;
      el.classList.remove("popped");
      el.removeEventListener("animationiteration", back);
    });

    var kind = "k-dot", cls = el.classList;
    for(var ci = 0; ci < cls.length; ci++){ if(o.kind[cls[ci]]) kind = o.kind[cls[ci]]; }

    var bs = Math.max(11, r.width);
    var b = document.createElement("div");
    b.className = "sg-burst " + kind;
    b.style.left = (r.left + r.width / 2) + "px";
    b.style.top  = (r.top  + r.height / 2) + "px";
    b.style.setProperty("--bs", bs + "px");
    b.appendChild(document.createElement("div")).className = "fl";

    var k = 0;
    for(var g = 0; g < o.rings.length; g++){
      var R = o.rings[g], off = Math.random() * Math.PI * 2;
      for(var i = 0; i < R.n; i++, k++){
        var a = off + i / R.n * Math.PI * 2;
        var dist = bs * R.rad * (0.78 + Math.random() * 0.44);
        var p = document.createElement("i");
        p.style.cssText =
          "--ps:"  + (bs * R.size * (0.8 + Math.random() * 0.5)).toFixed(1) + "px;" +
          "--dx:"  + (Math.cos(a) * dist).toFixed(1) + "px;" +
          "--dy:"  + (Math.sin(a) * dist).toFixed(1) + "px;" +
          "--gy:"  + (dist * o.gravity).toFixed(1) + "px;" +
          "--sd:"  + (R.dur + Math.random() * 0.22).toFixed(2) + "s;" +
          "--sdl:" + (Math.random() * 0.06).toFixed(3) + "s;" +
          "color:" + o.hues[k % o.hues.length];
        b.appendChild(p);
      }
    }
    document.body.appendChild(b);
    if(o.sound) boom(o);
    setTimeout(function(){ b.remove(); }, o.life);
  }

  M.skyBurst = {
    defaults: {
      container:".sg-sky", when:["is-start","is-end"],
      rings:[{n:9,rad:3.1,size:.58,dur:.80},{n:7,rad:1.8,size:.78,dur:.62}],
      hues:["#FCB717","#3B7DD8","#21A74A","#E5484D","#7048D6","#F1781D"],
      kind:{s1:"k-star",s2:"k-star",s3:"k-spark",s4:"k-dot",s5:"k-dot"},
      gravity:0.42, pad:12, padRatio:0.7, minAlpha:0.08, life:1200,
      sound:true, volume:0.22, crackles:4
    },
    init: function(opts){
      var o = Object.assign({}, this.defaults, opts || {});
      M.guard(function(){
        var sky = typeof o.container === "string"
          ? document.querySelector(o.container) : o.container;
        if(!sky) return;
        // capture phase: .sg-sky is pointer-events:none, so hit-test by rect (R6)
        document.addEventListener("pointerdown", function(e){
          if(M.still()) return;
          if(!o.when.some(function(c){ return document.body.classList.contains(c); })) return;
          /* (user 2026-12-10: "it should remain in the bg and not come in main rectangular area") - a tap on the cover
             card (or Swiftie / the speaker on its border) never pops a star; it goes to the card as usual */
          var card = document.querySelector(".sg-card");
          if(card){ if(card.contains(e.target)) return;
            var cr = card.getBoundingClientRect();
            if(e.clientX >= cr.left && e.clientX <= cr.right && e.clientY >= cr.top && e.clientY <= cr.bottom) return; }
          var els = sky.querySelectorAll("i:not(.popped)");
          for(var i = 0; i < els.length; i++){
            var el = els[i], r = el.getBoundingClientRect();
            if(r.width < 2) continue;
            var pad = Math.max(o.pad, r.width * o.padRatio);   // ~4px targets need slack
            if(e.clientX < r.left - pad || e.clientX > r.right  + pad ||
               e.clientY < r.top  - pad || e.clientY > r.bottom + pad) continue;
            if(parseFloat(getComputedStyle(el).opacity) < o.minAlpha) continue;
            // claim the tap, or it also fires the button under the star
            e.stopPropagation(); e.preventDefault();
            pop(el, r, o);
            return;
          }
        }, true);
      });
    }
  };
  M.ready(function(){ M.guard(function(){ M.skyBurst.init(); }); });
})();
/* ===== FLN ANIMATION KIT: sky-burst END ===== */

/* ===== FLN ANIMATION KIT: still-switch BEGIN ===== */
/* R5, second half. The kit's M.still() and the shipped starBurst both READ
   html.no-anim, but nothing in this activity ever SET it and there was no
   ?still=1 handler at all - so the kill-switch was unreachable. */
(function(){ "use strict";
  try{
    var q = new URLSearchParams(location.search);
    if(q.has("still") || (window.matchMedia &&
       matchMedia("(prefers-reduced-motion: reduce)").matches)){
      document.documentElement.classList.add("no-anim");
    }
  }catch(_){}
})();
/* ===== FLN ANIMATION KIT: still-switch END ===== */

/* ===== FLN ANIMATION KIT: nudge BEGIN ===== */
(function(){ "use strict";
  var M = window.FLNMotion;
  function place(el, o){
    var nh = document.getElementById(o.hand); if(!nh || !el) return;
    var host = document.querySelector(o.host); if(!host) return;
    var r = el.getBoundingClientRect(), sw = host.getBoundingClientRect(), s = M.scale();
    nh.style.left = ((r.left - sw.left)/s + r.width/s/2 + o.dx) + "px";
    nh.style.top  = ((r.top  - sw.top )/s + r.height/s   + o.dy) + "px";
    nh.classList.add("show");
  }
  M.nudge = {
    defaults:{ hand:"nudgeHand", host:".slide-stage", dx:-34.2, dy:-7.8, oneHand:true },   /* [QA 12] fingertip 8px below target */
    pointAt: function(el, opts){
      var o = Object.assign({}, this.defaults, opts || {});
      M.guard(function(){
        if(M.still()) return;
        if(o.oneHand) document.querySelectorAll(".demo-hand").forEach(function(h){ h.remove(); });
        place(el, o);
      });
    },
    after: function(target, ms, opts){            // returns cancel()
      var o = Object.assign({}, this.defaults, opts || {}), t = null;
      M.guard(function(){
        if(!ms || M.still()) return;
        t = setTimeout(function(){
          var el = (typeof target === "string") ? document.querySelector(target) : target;
          if(el) place(el, o);
        }, ms);
      });
      return function(){ clearTimeout(t); };
    },
    hide: function(opts){
      var o = Object.assign({}, this.defaults, opts || {});
      var nh = document.getElementById(o.hand); if(nh) nh.classList.remove("show");
    }
  };
})();
/* ===== FLN ANIMATION KIT: nudge END ===== */

/* ===== FLN ANIMATION KIT: confetti BEGIN ===== */
(function(){ "use strict";
  var M = window.FLNMotion;
  function rnd(a, b){ return a + Math.random() * (b - a); }

  M.confetti = {
    defaults: {
      host:".stage-inner", count:80, stagger:0.35,
      fall:[1.1,1.8], drift:45, sway:[10,34], bob:[3,7],
      rockT:[0.6,1.2], tumbleT:[0.75,1.5], tumbleShare:0.22,
      amp:[28,52], yaw:30, depth:[0.75,1.15], tilt:25,
      /* weighted: star 40%, rectangle 20%, line 20%, square 20%.
         Repeat an entry to weight it - the array is sampled uniformly. */
      shapes:["st","st","st","st","rc","rc","ln","ln","sq","sq"],
      /* VIBGYOR. Front/back pairs - the back is the SAME hue darkened, never a
         different hue, or it reads as two pieces flickering instead of one turning. */
      colors:[["#8B2FC9","#5E1C8C"],   /* violet */
              ["#3F51B5","#27358A"],   /* indigo */
              ["#1E88E5","#135FA6"],   /* blue   */
              ["#22B24C","#157A34"],   /* green  */
              ["#FFD21E","#D9A800"],   /* yellow */
              ["#FF8A1E","#C75F00"],   /* orange */
              ["#E5322D","#A81F1B"]],  /* red    */
      phases:["guided","practice","mastery"]   /* [] disables phase gating */
    },
    burst: function(opts){
      var o = Object.assign({}, this.defaults, opts || {});
      M.guard(function(){
        if(M.still()) return;
        /* confetti ONLY on activity phases - never tutorials, demos, landing, transitions */
        if(o.phases.length && o.phase && o.phases.indexOf(o.phase) < 0) return;
        var host = document.querySelector(o.host); if(!host) return;

        var dist = host.clientHeight + 60, maxLife = 0;
        var wrap = document.createElement("div");
        wrap.className = "fx-confetti";

        for(var i = 0; i < o.count; i++){
          var z     = rnd(o.depth[0], o.depth[1]);        /* depth */
          var fall  = rnd(o.fall[0], o.fall[1]) / z;      /* nearer = bigger = faster */
          var delay = rnd(0, o.stagger);
          if(fall + delay > maxLife) maxLife = fall + delay;
          var pair = o.colors[i % o.colors.length];
          /* most pieces flutter (face stays visible); a minority go end-over-end */
          /* Two regimes, and a real plate moves DIFFERENTLY in each:
             flutter = zigzags hard, almost no net sideways drift;
             tumble  = autorotation gives a steady lateral force, so it barely
                       zigzags but drifts consistently to one side. */
          var flutter = Math.random() > o.tumbleShare;
          var rockT   = flutter ? rnd(o.rockT[0], o.rockT[1])
                                : rnd(o.tumbleT[0], o.tumbleT[1]);
          var sway    = flutter ? rnd(o.sway[0], o.sway[1]) : rnd(2, 8);
          var drift   = flutter ? rnd(-o.drift/2.5, o.drift/2.5) : rnd(-o.drift, o.drift);
          var bob     = flutter ? rnd(o.bob[0], o.bob[1]) : rnd(2, 4);

          /* set every property once - they inherit down to .w and .f */
          var p = document.createElement("i"); p.className = "p";
          p.style.cssText =
            "--x:"     + rnd(-2, 98).toFixed(1) + "%;" +
            "--dist:"  + dist + "px;" +
            "--fall:"  + fall.toFixed(2) + "s;" +
            "--delay:" + delay.toFixed(2) + "s;" +
            "--drift:" + drift.toFixed(0) + "px;" +
            "--sway:"  + sway.toFixed(0) + "px;" +
            "--bob:"   + bob.toFixed(1) + "px;" +
            "--rockT:" + rockT.toFixed(2) + "s;" +
            /* capped short of 90deg: even at max tilt the face still reads */
            "--amp:"   + Math.round(rnd(o.amp[0], o.amp[1])) + "deg;" +
            "--yaw:"   + Math.round(rnd(-o.yaw, o.yaw)) + "deg;" +
            "--tilt:"  + Math.round(rnd(-o.tilt, o.tilt)) + "deg;" +
            "--z:"     + z.toFixed(2) + ";" +
            "--dim:"   + (0.72 + (z - o.depth[0]) /
                          (o.depth[1] - o.depth[0]) * 0.28).toFixed(2) + ";" +
            /* shapes stay legible by ASPECT RATIO, not size - see the shape table */
            "--c:"     + pair[0] + ";--c2:" + pair[1] + ";";

          var w = document.createElement("i"); w.className = "w";
          var f = document.createElement("i");
          f.className = "f " + o.shapes[Math.floor(Math.random() * o.shapes.length)] +
                        (flutter ? "" : " tum");
          w.appendChild(f); p.appendChild(w); wrap.appendChild(p);
        }
        host.appendChild(wrap);
        /* lifetime is computed, not hard-coded - a longer fall cannot be cut off */
        setTimeout(function(){ wrap.remove(); }, (maxLife + 0.3) * 1000);
      });
    },
    /* stops a slide advancing mid-celebration. 8s safety cap. */
    after: function(fn){
      var started = Date.now();
      (function check(){
        if(!document.querySelector(".fx-confetti") || Date.now() - started > 8000){ fn(); return; }
        setTimeout(check, 200);
      })();
    }
  };
})();
/* ===== FLN ANIMATION KIT: confetti END ===== */

/* ===== FLN ANIMATION KIT: star-burst BEGIN ===== */
(function(){ "use strict";
  var M = window.FLNMotion;
  M.starBurst = {
    defaults:{ host:"#confetti", w:1333, h:750,
      colors:["#FFE400","#FFBD00","#E89400","#FFCA6C","#FDFFB8"],
      /* retuned: fewer, slower, longer. Travel distance is held at ~547px so the
         burst still fills the same area - only the density and pace changed. */
      ticks:150, decay:0.975, startV:14, shots:[0,220,440], spin:0.18,
      stars:32, starScale:1.8, circles:8, circleScale:1.0 },
    fire: function(opts){
      var o = Object.assign({}, this.defaults, opts || {});
      M.guard(function(){
        if(M.still()) return;
        var host = document.querySelector(o.host); if(!host) return;
        var cv = document.createElement("canvas");
        cv.width = o.w; cv.height = o.h;                 // design grid, scaled by CSS
        cv.style.cssText = "position:absolute;inset:0;width:100%;height:100%;";
        host.appendChild(cv);
        var ctx = cv.getContext("2d"), parts = [];

        function starPath(r){
          ctx.beginPath();
          for(var i = 0; i < 10; i++){
            var rad = (i % 2 === 0) ? r : r/2, a = Math.PI/5*i - Math.PI/2;
            ctx[i === 0 ? "moveTo" : "lineTo"](Math.cos(a)*rad, Math.sin(a)*rad);
          }
          ctx.closePath();
        }
        function add(n, scalar, shape){
          for(var i = 0; i < n; i++){
            var a = Math.random()*Math.PI*2;
            parts.push({ x:cv.width/2, y:cv.height/2, ax:Math.cos(a), ay:Math.sin(a),
              vel:o.startV*(0.5 + Math.random()), tick:0, scalar:scalar, shape:shape,
              color:o.colors[Math.floor(Math.random()*o.colors.length)],
              rot:Math.random()*Math.PI*2, spin:(Math.random()-.5)*o.spin });
          }
        }
        function shoot(){ add(o.stars, o.starScale, "star"); add(o.circles, o.circleScale, "circle"); }
        o.shots.forEach(function(ms){ ms ? setTimeout(shoot, ms) : shoot(); });

        /* derived from the LAST shot, so retiming the shots cannot end the loop
           before they have all fired. A hard-coded 30 breaks if shots move later. */
        var minFrames = Math.max.apply(null, o.shots) / 16 + 20;
        var frames = 0;
        (function frame(){
          ctx.clearRect(0, 0, cv.width, cv.height);
          var alive = false;
          for(var i = 0; i < parts.length; i++){
            var p = parts[i];
            if(p.tick >= o.ticks) continue;
            alive = true;
            p.x += p.ax*p.vel; p.y += p.ay*p.vel; p.vel *= o.decay;
            p.rot += p.spin; p.tick++;
            ctx.globalAlpha = 1 - p.tick/o.ticks;
            ctx.fillStyle = p.color;
            ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
            if(p.shape === "star"){ starPath(8*p.scalar); ctx.fill(); }
            else { ctx.beginPath(); ctx.arc(0, 0, 6*p.scalar, 0, Math.PI*2); ctx.fill(); }
            ctx.restore();
          }
          frames++;
          if(alive || frames < minFrames) requestAnimationFrame(frame);  // survive delayed shots
          else setTimeout(function(){ cv.remove(); }, 300);
        })();
      });
    }
  };
})();
/* ===== FLN ANIMATION KIT: star-burst END ===== */

/* ===== FLN ANIMATION KIT: correct-select BEGIN ===== */
(function(){ "use strict";
  var M = window.FLNMotion;
  function rnd(a, b){ return a + Math.random() * (b - a); }
  function mk(cls){ var i = document.createElement("i"); i.className = cls; return i; }

  /* Every deferred step is parked ON THE TILE so clear() can cancel it. Without this
     a second play inherits the FIRST play's pending timers and they strip the state
     off the new beat part-way through. Owning the timers is what makes these safely
     re-fireable, which the 2-attempt ladder needs. */
  function later(el, fn, ms){ (el._selT = el._selT || []).push(setTimeout(fn, ms)); }

  /* Tempo lives in CSS (--fx-beat / --fx-reward) so the two effects cannot drift
     apart. JS reads it rather than keeping a second copy, and only writes --ckT or
     --wgT when a caller explicitly passes `dur`. Custom properties do not resolve
     calc(), so the two numbers are read and multiplied here rather than reading
     the composed value. */
  function tempo(el){
    var cs = getComputedStyle(el);
    function num(p, d){
      var v = parseFloat(cs.getPropertyValue(p));
      if(!v && v !== 0) return d;
      return v > 20 ? v / 1000 : v;              /* tolerate ms as well as s */
    }
    var beat = num("--fx-beat", 0.4);
    return { beat: beat, reward: beat * (parseFloat(cs.getPropertyValue("--fx-reward")) || 2) };
  }

  M.answer = {
    clear: function(el){
      if(!el) return;
      if(el._selT){ for(var j = 0; j < el._selT.length; j++) clearTimeout(el._selT[j]); }
      el._selT = [];
      el.classList.remove("ck-correct", "wg-wrong", "wg-out", "wg-rel");
      var fx = el.querySelectorAll(".ck-fx,.wg-fx");
      for(var i = 0; i < fx.length; i++) fx[i].remove();
    }
  };

  M.correctSelect = {
    defaults:{ crown:5 },      /* dur comes from CSS unless you pass one */
    play: function(el, opts){
      var o = Object.assign({}, this.defaults, opts || {});
      M.guard(function(){
        if(!el) return;
        M.answer.clear(el);
        void el.offsetWidth;                 /* forced reflow - restarts the pop */
        var dur = o.dur || tempo(el).reward;            /* CSS owns the tempo */
        if(o.dur) el.style.setProperty("--ckT", dur + "s");

        var fx = mk("ck-fx");

        if(o.crown && !M.still()){
          var cr = mk("ck-crown");
          /* clientWidth is layout px INSIDE the scaled stage - design px already.
             getBoundingClientRect() would come back multiplied by --scale (R1). */
          var w = el.clientWidth || 96, h = el.clientHeight || 96;
          var rx = w * 0.46, ry = h * 0.46;               /* the tile's own edge */
          for(var i = 0; i < o.crown; i++){
            var t  = (o.crown === 1) ? 0.5 : i / (o.crown - 1);
            var a  = (-158 + t * 136 + rnd(-7, 7)) * Math.PI / 180;   /* TOP arc */
            var x0 = Math.cos(a) * rx, y0 = Math.sin(a) * ry;
            var out = rnd(.20, .34);
            var s = mk("");
            s.style.cssText =
              "--ss:" + rnd(7, 12).toFixed(1) + "px;" +
              "--x0:" + x0.toFixed(1) + "px;" +
              "--y0:" + y0.toFixed(1) + "px;" +
              "--sx:" + (x0 + Math.cos(a) * w * out).toFixed(1) + "px;" +
              "--sy:" + (y0 + Math.sin(a) * h * out).toFixed(1) + "px;" +
              "--sr:" + Math.round(rnd(-140, 140)) + "deg;";
            cr.appendChild(s);
          }
          fx.appendChild(cr);
        }

        /* class FIRST: the border and the pop are the feedback, and they must not
           wait on ~9 nodes of decoration being built. Measured 45ms of dead time
           before any pixel moved when this ran the other way round. */
        el.classList.add("ck-correct");
        el.appendChild(fx);
        /* Only the TRANSIENT layers are swept. .ck-correct stays: the green outline
           is the correct-mark and it belongs to the tile until the slide advances. */
        later(el, function(){
          var t = fx.querySelectorAll(".ck-crown");
          for(var i = 0; i < t.length; i++) t[i].remove();
        }, dur * 1050);
      });
    }
  };
})();
/* ===== FLN ANIMATION KIT: correct-select END ===== */

/* ===== FLN ANIMATION KIT: wrong-select BEGIN ===== */
/* needs the `later`, `tempo` and `M.answer.clear` helpers from recipe 19 */
(function(){ "use strict";
  var M = window.FLNMotion;
  function mk(cls){ var i = document.createElement("i"); i.className = cls; return i; }
  function later(el, fn, ms){ (el._selT = el._selT || []).push(setTimeout(fn, ms)); }
  /* ---- KIT PATCH (install-time), not part of the published block ----------
     Recipe 20's header says it "needs the `later`, `tempo` and `M.answer.clear`
     helpers from recipe 19". It re-declares `mk` and `later` in this IIFE but not
     `tempo`, which is local to recipe 19's IIFE - so both play() and out() threw
     `ReferenceError: tempo is not defined`. M.guard swallows it, so the wrong
     answer beat was silently DEAD rather than visibly broken. Verified with node
     before patching. Remove this once the kit block carries the helper itself. */
  function tempo(el){
    var cs = getComputedStyle(el);
    function num(p, d){
      var v = parseFloat(cs.getPropertyValue(p));
      if(!v && v !== 0) return d;
      return v > 20 ? v / 1000 : v;              /* tolerate ms as well as s */
    }
    var beat = num("--fx-beat", 0.4);
    return { beat: beat, reward: beat * (parseFloat(cs.getPropertyValue("--fx-reward")) || 2) };
  }

  M.wrongSelect = {
    defaults:{},               /* dur comes from CSS unless you pass one */

    /* transient: shakes, holds red, then RELEASES */
    play: function(el, opts){
      var o = Object.assign({}, this.defaults, opts || {});
      M.guard(function(){
        if(!el) return;
        M.answer.clear(el);
        void el.offsetWidth;
        var dur = o.dur || tempo(el).beat;              /* CSS owns the tempo */
        if(o.dur) el.style.setProperty("--wgT", dur + "s");
        el.classList.add("wg-wrong");          /* class first - see recipe 19 */
        var fx = mk("wg-fx"); fx.appendChild(mk("wg-pulse"));
        el.appendChild(fx);
        /* RELEASE on a timeout, never on animationend: under the reduced-motion kill
           switch animationend never fires and the tile would stay red forever - on
           exactly the devices least able to recover from it. (R5, second half.)
           .wg-rel goes on BEFORE .wg-wrong comes off so the border has something to
           transition with. */
        later(el, function(){
          el.classList.add("wg-rel");
          el.classList.remove("wg-wrong");
          var f = el.querySelector(".wg-fx"); if(f) f.remove();
          later(el, function(){
            el.classList.remove("wg-rel");
            if(o.then) o.then();
          }, 260);
        }, dur * 1500 + 40);
      });
    },

    /* elimination: shakes once, recedes, and STAYS recessed. No auto-clear. */
    out: function(el, opts){
      var o = Object.assign({}, this.defaults, opts || {});
      M.guard(function(){
        if(!el) return;
        M.answer.clear(el);
        void el.offsetWidth;
        var dur = o.dur || tempo(el).beat;
        if(o.dur) el.style.setProperty("--wgT", dur + "s");
        el.classList.add("wg-out");
        var fx = mk("wg-fx"); fx.appendChild(mk("wg-pulse"));
        el.appendChild(fx);
      });
    }
  };
})();
/* ===== FLN ANIMATION KIT: wrong-select END ===== */

/* ===== FLN ANIMATION KIT: object-outline BEGIN ===== */
(function(){ "use strict";
  var M = window.FLNMotion;
  var ST = ["is-correct", "is-wrong", "is-muted"];

  M.objectOutline = {
    /* state is just a class - both engines read the same ones */
    set: function(el, state){
      M.guard(function(){
        if(!el) return;
        for(var i = 0; i < ST.length; i++) el.classList.remove(ST[i]);
        void el.offsetWidth;                  /* restart - as in recipe 19 */
        if(state) el.classList.add("is-" + state);
      });
    },
    correct: function(el){ this.set(el, "correct"); },
    muted:   function(el){ this.set(el, "muted"); },
    reset:   function(el){ if(el && el._olT) clearTimeout(el._olT); this.set(el, ""); },

    /* wrong RELEASES back to idle white - the child has another attempt, exactly
       as the tile does in recipe 20. Timeout, never animationend: under the
       reduced-motion kill-switch animationend never fires. */
    wrong: function(el, opts){
      var o = opts || {}, self = this;
      M.guard(function(){
        if(!el) return;
        self.set(el, "wrong");
        var v = parseFloat(getComputedStyle(el).getPropertyValue("--olT")) || 0.4;
        if(v > 20) v = v / 1000;
        if(el._olT) clearTimeout(el._olT);
        el._olT = setTimeout(function(){
          el.classList.remove("is-wrong");
          if(o.then) o.then();
        }, v * 1500 + 40);
      });
    },

    /* OPTIONAL, and read the caveat. A rectangular hit box over an irregular sprite
       steals taps meant for whatever is behind it - two overlapping characters and
       the child taps the wrong one. This tests the tap against the sprite's ALPHA.
       It FAILS OPEN: reading pixels back taints the canvas on file://, which is how
       the activities ship, so there it always returns true and you are back to the
       bounding box. Treat it as a dev-server nicety, not a guarantee - the reliable
       fix is z-order and not overlapping the tappable parts in the first place. */
    alphaHit: function(img, clientX, clientY){
      var r = img.getBoundingClientRect();
      if(clientX < r.left || clientX > r.right || clientY < r.top || clientY > r.bottom)
        return false;
      if(img._olA === undefined){
        try{
          var w = Math.min(img.naturalWidth, 256);
          var h = Math.round(img.naturalHeight * w / img.naturalWidth);
          var c = document.createElement("canvas"); c.width = w; c.height = h;
          var x = c.getContext("2d"); x.drawImage(img, 0, 0, w, h);
          img._olA = x.getImageData(0, 0, w, h);
        }catch(e){ img._olA = null; }         /* tainted - fail OPEN */
      }
      if(!img._olA) return true;
      var d = img._olA;
      var px = Math.floor((clientX - r.left) / r.width  * d.width);
      var py = Math.floor((clientY - r.top)  / r.height * d.height);
      return d.data[(py * d.width + px) * 4 + 3] > 24;
    }
  };
})();
/* ===== FLN ANIMATION KIT: object-outline END ===== */

/* [engine JS] DEV NAV — a review/QA slide navigator. Shows ONLY with ?dev=1 or ?nav=1 (children never
   see it). Jump to any slide by dropdown, step ◀▶, first/last, or back to the landing. Uses the
   engine's own mountSlide + state.idx; a light poll keeps the label synced when the game self-advances. */
/* user 2026-11-20 (as File6): a MUTE button on the dev nav, for testing in silence. Every clip still PLAYS (muted), so the VO-driven
   flow, its cues and the lip-sync keep their timing; only the speaker is off. Covers the VO, the SFX pool, the music and any other
   <audio>/Audio (play() is wrapped), and the two WebAudio tone makers (_ac, FLNMotion.audio). Remembered across reloads
   (localStorage "devMute"). Dev nav only: without ?dev=1 / ?nav=1 none of this runs. */
const _devMedia = new Set();
function devMuteInit(){
  if(devMuteInit.done) return; devMuteInit.done = true;
  const play = HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play = function(){ _devMedia.add(this); this.muted = !!window.__devMute; return play.apply(this, arguments); };
  let on = false; try{ on = localStorage.getItem("devMute") === "1"; }catch(e){}
  if(on) devSetMute(true);
}
function devSetMute(on){
  window.__devMute = !!on;
  try{ localStorage.setItem("devMute", on ? "1" : ""); }catch(e){}
  const all = new Set(_devMedia);
  try{ all.add(voEl); _sfxPool.forEach(m => all.add(m)); }catch(e){}
  try{ if(typeof BGM !== "undefined" && BGM && BGM.el) all.add(BGM.el); }catch(e){}
  document.querySelectorAll("audio,video").forEach(m => all.add(m));
  all.forEach(m =>{ try{ if(m) m.muted = !!on; }catch(e){} });
}
function buildDevNav(){
  if(document.getElementById("devNav")) return;
  const bar = document.createElement("div"); bar.id = "devNav"; bar.className = "dev-nav";
  const mk = (txt, title)=>{ const b = document.createElement("button"); b.className = "dev-nav-btn"; b.textContent = txt; if(title) b.title = title; return b; };
  const land = mk("⌂", "landing"), first = mk("⏮", "first"), prev = mk("◀", "prev"), next = mk("▶", "next"), last = mk("⏭", "last");
  const sel = document.createElement("select"); sel.className = "dev-nav-sel"; sel.title = "jump to slide";
  CARD.slides.forEach((s, i)=>{ const o = document.createElement("option"); o.value = i; o.textContent = (i+1) + ". " + s.id + " · " + s.type; sel.appendChild(o); });
  const lbl = document.createElement("span"); lbl.className = "dev-nav-lbl";
  const cur = ()=> typeof window.__reqIdx === "number" ? window.__reqIdx : (state && typeof state.idx === "number") ? state.idx : 0;
  const leaveStart = ()=>{ const sg = $("startGate"); if(sg) sg.classList.add("hidden"); document.body.classList.remove("is-start"); document.body.classList.add("loaded"); const bl = $("bootLoader"); if(bl) bl.remove(); };
  const sync = ()=>{ const i = cur(); const s = CARD.slides[i]; if(document.activeElement !== sel) sel.value = i;
    lbl.textContent = (i+1) + "/" + CARD.slides.length + (s ? " · " + s.id : ""); };
  const go = (i)=>{ i = Math.max(0, Math.min(i, CARD.slides.length - 1)); leaveStart(); mountSlide(i); sync(); };
  land.onclick = ()=>{ beginNavigation(); clearHost(); state.replayAudio = null;
    const sg = $("startGate"); if(sg){ sg.classList.remove("hidden"); document.body.classList.add("is-start"); } };
  first.onclick = ()=> go(0); prev.onclick = ()=> go(cur() - 1); next.onclick = ()=> go(cur() + 1); last.onclick = ()=> go(CARD.slides.length - 1);
  /* Game parts are nested in the main slide menu, not a second toolbar. */
  const gi = CARD.slides.findIndex(s => s.type === "ADD_GAME");
  if(gi >= 0){ const gd = CARD.slides[gi].data || {}, [ka, kb] = (gd.kids || []).map(k => k.name);
    const afterGame=sel.options[gi+1]||null;
    (gd.acts || []).forEach((ab, k)=>{const group=document.createElement("optgroup");
      group.label="खेल · एक्टिविटी "+(k+1)+" ("+ab[0]+" + "+ab[1]+")";
      (((gd.modes || [])[k] === "keypad" ? [["type", "टाइप करिए"]]
      : [["meet", "मेज़"], ["make", ka + " के ब्लॉक्स"], ["make_b", kb + " के ब्लॉक्स"], ["total", "जोड़िए"]])
      .forEach(([p, t])=>group.appendChild(new Option(t,"game:"+(k+1)+"."+p))));sel.insertBefore(group,afterGame);});
    const end=document.createElement("optgroup");end.label="खेल · समापन";end.appendChild(new Option("अंतिम स्क्रीन","game:final"));sel.insertBefore(end,afterGame);
  }
  /* the sweet factory game (HTO_SWEETS, build 8): a part per level, to test each one straight away (window.SF_JUMP) */
  const si = CARD.slides.findIndex(s => s.type === "HTO_SWEETS");
  if(si >= 0){ const g = document.createElement("optgroup"); g.label = "मिठाई फ़ैक्टरी · लेवल";
    g.appendChild(new Option("परिचय (intro)", "sf:intro"));
    ((CARD.slides[si].data || {}).rounds || []).forEach((r, k)=> g.appendChild(new Option("लेवल " + (k + 1) + " · " + r.n, "sf:" + (k + 1))));
    g.appendChild(new Option("अंतिम स्क्रीन (end)", "sf:end"));
    sel.insertBefore(g, sel.querySelector(':scope > option[value="' + (si + 1) + '"]')); }
  sel.onchange = ()=>{const value=sel.value;if(value.startsWith("sf:")){
    const p=value.slice(3);window.SF_JUMP=p==="intro"?{intro:true}:p==="end"?{end:true}:{lvl:+p};go(si);return;}
    if(value.startsWith("game:")){
    const [a,p]=value.slice(5).split(".");window.PV_GAME_JUMP=a==="final"?{part:"final"}:{i:+a,part:p};go(gi);
  }else go(parseInt(value,10));};
  const mute = mk("", "mute / unmute all sound (dev only)"); mute.classList.add("dev-nav-mute");
  const paintMute = ()=>{ mute.textContent = window.__devMute ? "\u{1F507}" : "\u{1F50A}"; mute.classList.toggle("on", !!window.__devMute); };
  mute.onclick = ()=>{ devSetMute(!window.__devMute); paintMute(); };
  devMuteInit(); paintMute();
  /* (user 2026-12-08) the dark 16:9 frame - everything outside the stage darkened - as a dev toggle, OFF by default, to show the
     SME the usable room when needed. Remembered across reloads (localStorage "devFrame169"); never on without the dev nav. */
  const frame = mk("16:9", "show / hide the dark frame outside the 16:9 area (dev only)"); frame.classList.add("dev-nav-frame");
  const setFrame = on =>{ document.documentElement.classList.toggle("dev-frame169", on); frame.classList.toggle("on", on);
    frame.setAttribute("aria-pressed", on ? "true" : "false"); try{ localStorage.setItem("devFrame169", on ? "1" : ""); }catch(e){} };
  frame.onclick = ()=> setFrame(!document.documentElement.classList.contains("dev-frame169"));
  { let on = false; try{ on = localStorage.getItem("devFrame169") === "1"; }catch(e){} setFrame(on); }
  bar.append(land, first, prev, sel, lbl, next, last, mute, frame);
  document.body.appendChild(bar);
  setInterval(sync, 300); sync();
}

boot();

/* ---------- [landing dust] sunlit dust motes on the first screen ----------
   Real dust in a sunbeam, not sprites on rails:
   - VISIBLE ONLY WHERE LIT. Each speck's brightness = the sunlight at its position:
     a falloff spilling down-right from the sun (.sg-sun, read live), so motes
     glint near the window and fade out toward the shaded right side.
   - DRIFTS ON AIR, NOT ON THE LIGHT. Light does not push dust: motion = a slow room
     draught from the window (down-right) + smooth per-particle turbulence + a tiny
     gravity settle + damping (dust is light, drag dominates). No straight paths.
   - TUMBLES. Flakes glint as they rotate to face the sun: brightness pulses ^3.
   - DEPTH. z 0..1: far = tiny, sharp, slow, dim; near = larger, softer (out of
     focus), faster across the screen (parallax). Most dust is far.
   - COMES FROM THE WINDOW (review 2026-09-29: "the particles coming from the direction of
     sunlight?" - 80 dim specks drifting ~5px/s were too faint to see): the draught blows ALONG the
     light (26deg, down-right), most specks re-enter in the sunlit window and fade in there, and
     there are more, slightly larger, brighter specks.
   Pauses off the landing and when the tab is hidden; one static frame under
   prefers-reduced-motion. Coordinates are .sg-fx-local design px (1096x438). */
(function(){
  const cv = document.getElementById("sgDust"); if(!cv || !cv.getContext) return;
  const ctx = cv.getContext("2d"), W = 1096, H = 438, N = 120;
  const reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  // soft round sprite (one draw per mote); small sizes read as crisp points
  const spr = document.createElement("canvas"); spr.width = spr.height = 32;
  (function(){ const g = spr.getContext("2d"), r = g.createRadialGradient(16,16,0,16,16,16);
    r.addColorStop(0, "rgba(255,251,236,1)"); r.addColorStop(.45, "rgba(255,244,215,.75)");
    r.addColorStop(1, "rgba(255,236,196,0)"); g.fillStyle = r; g.fillRect(0,0,32,32); })();

  /* light field = the sun (the .sg-sun anchor, read live) spilling into the room: an
     elongated falloff pointing down-right from the window (~26deg, the angle of the
     painted wall streak) - bright near the window, gone by the shaded right side. */
  let sun = { x:170, y:70 };
  const LA = 26 * Math.PI / 180, LC = Math.cos(LA), LS = Math.sin(LA);
  function readSun(){
    const f = document.querySelector(".sg-fx .sg-sun");
    if(f) sun = { x:f.offsetLeft, y:f.offsetTop };            // .sg-sun is a 0x0 anchor AT the sun
  }
  function light(x, y){
    const dx = x - sun.x, dy = y - sun.y;
    const s = dx * LC + dy * LS, c = -dx * LS + dy * LC;       // along / across the spill
    const sa = s >= 0 ? s / 520 : s / 150;                     // reaches far into the room, little behind the sun
    return Math.exp(-(sa * sa + (c / 230) * (c / 230)));
  }

  const rnd = (a, b) => a + Math.random() * (b - a);
  function spawn(p, fresh){
    p.z = Math.pow(Math.random(), 1.8);                        // bias far
    // start anywhere on screen the first time; later mostly re-enter IN the sunlit window (fading in there,
    // so they visibly come out of the light), the rest from the window-side edges
    const r0 = Math.random();
    if(fresh){ p.x = rnd(-20, W * .75); p.y = rnd(-10, H); }
    else if(r0 < .7){ p.x = sun.x + rnd(-130, 70); p.y = sun.y + rnd(-60, 90); }
    else if(r0 < .85){ p.x = rnd(-30, -5); p.y = rnd(0, H * .6); }
    else { p.x = rnd(0, W * .4); p.y = rnd(-30, -5); }
    p.vx = rnd(-2, 2); p.vy = rnd(-2, 2);
    p.r  = 1.1 + p.z * 3.4;                                    // radius px
    p.f1 = rnd(.07, .19); p.f2 = rnd(.11, .27); p.ph1 = rnd(0, 6.3); p.ph2 = rnd(0, 6.3);
    p.spin = rnd(.6, 2.2); p.sph = rnd(0, 6.3);
    p.fade = fresh ? 1 : 0;                                    // ease in after respawn
    return p;
  }
  const P = Array.from({length:N}, () => spawn({}, true));

  function fit(){
    const sc = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--scale")) || 1;
    const k = Math.min(sc * (window.devicePixelRatio || 1), 2);  // cap backing store for low-end GPUs
    cv.width = Math.round(W * k); cv.height = Math.round(H * k);
    ctx.setTransform(k, 0, 0, k, 0, 0);
    readSun();
    if(reduce) draw(8);                                        // resizing clears the canvas
  }

  function step(p, t, dt){
    const par = .45 + p.z * .9;                                // parallax: near crosses faster
    // room draught from the window, ALONG the light (LA) + slow global gusts
    const ws = 13 + 4 * Math.sin(t * .09);
    const wx = ws * LC, wy = ws * LS + 1.2 * Math.sin(t * .07 + 1.3);
    // smooth turbulence (two incommensurate sines per axis = no visible loop)
    const tx = 7 * Math.sin(t * p.f1 + p.ph1) + 4 * Math.sin(t * p.f2 * 1.7 + p.ph2);
    const ty = 6 * Math.cos(t * p.f2 + p.ph2) + 3 * Math.sin(t * p.f1 * 2.3 + p.ph1);
    const g  = .8 + p.z * .9;                                  // settling: heavier near flakes sink a touch faster
    // drag toward the local air velocity (dust has almost no inertia) + Brownian jitter
    const k = 1 - Math.exp(-1.6 * dt);
    p.vx += ((wx + tx) - p.vx) * k + rnd(-1, 1) * 6 * dt;
    p.vy += ((wy + ty + g) - p.vy) * k + rnd(-1, 1) * 6 * dt;
    p.x += p.vx * par * dt; p.y += p.vy * par * dt;
    if(p.fade < 1) p.fade = Math.min(1, p.fade + dt / 1.5);
    if(p.x > W + 20 || p.y > H + 20 || p.x < -40 || p.y < -40) spawn(p, false);
  }

  function draw(t){
    ctx.clearRect(0, 0, W, H);
    ctx.globalCompositeOperation = "lighter";
    for(const p of P){
      const L = light(p.x, p.y);
      if(L < .02) continue;                                    // in shade: invisible, like real dust
      const glint = .5 + .5 * Math.pow(Math.max(0, Math.sin(t * p.spin + p.sph)), 3);
      const depth = .45 + .55 * (1 - Math.abs(p.z - .35));     // far dim, very near slightly defocused
      const a = Math.min(1, L * 1.7) * glint * depth * p.fade;
      if(a < .02) continue;
      const d = p.r * 2 * (p.z > .7 ? 1.35 : 1);               // near = out-of-focus blur disc
      ctx.globalAlpha = p.z > .7 ? a * .6 : a;
      ctx.drawImage(spr, p.x - d / 2, p.y - d / 2, d, d);
    }
    ctx.globalAlpha = 1;
  }

  let last = 0, t = 0;
  function frame(now){
    requestAnimationFrame(frame);
    if(!document.body.classList.contains("is-start")){ last = 0; return; }
    const dt = last ? Math.min((now - last) / 1000, .05) : 0; last = now; t += dt;
    for(const p of P) step(p, t, dt);
    draw(t);
  }

  fit();
  window.addEventListener("resize", () => { clearTimeout(fit._t); fit._t = setTimeout(fit, 200); });
  window.addEventListener("load", fit);
  if(reduce){ for(let i = 0; i < 240; i++) for(const p of P) step(p, i / 30, 1 / 30); draw(8); }
  else requestAnimationFrame(frame);
})();

PVLanding.intro();   // [landing pv] the picture comes in with the greeting

/* ==== HI02H11_L02_S02's celebration Swiftie (user 2026-10-23): its kit player + its wrapper, as they are ==== */
/* ============================================================================================
   SWIFTIE CELEBRATION KIT — player (framework-free, no dependencies)
   ============================================================================================
   Plays the three celebration sheets (cel_shabaash / cel_talk / cel_idle) lip-synced to a voice-over.

     SwiftieCelebration.play({
       host:     <element>,                 // where Swiftie goes (she fills its height)
       meta:     <cel_meta.json object>,    // frame size, grid, open-mouth frames, roles
       base:     "assets/UI/celebration/",  // folder the three .webp sheets are served from
       bits:     "0001111...",              // lip-sync track from make_lipsync.py (25 ms per char)
       step_ms:  25,
       // THE CLOCK — give ONE of these:
       audio:    <HTMLAudioElement>,        // best: time = audio.currentTime
       isSounding: ()=> bool                // or: true while the VO is sounding (timer starts then)
     })  -> { stop() }

   Timeline (all from the VO clock):
     before the first sound   shabaash 0-5    standing, mouth shut
     first word («शाबाश!»)    shabaash 6-29   the jump, mouth open — stretched to that word
     the pause after it       shabaash 30-35  lands, mouth shut
     rest of the line         talk sheet: a cursor walks the sheet forward (so the body keeps moving)
                              but only lands on frames whose mouth matches the track at that instant
     after the VO             idle sheet, mouth-shut frames only, looping
   Measured on MTG2A04_L01_S01: mouth = VO in 99.6-100 % of samples; every miss within one paint.
   ============================================================================================ */
(function(global){
  "use strict";
  function play(o){
    const M = o.meta, base = (o.base || "").replace(/\/?$/, "/");
    const bits = o.bits || "", step = o.step_ms || 25;
    const S = M.shabaash, T = M.talk, I = M.idle, COLS = M.cols || 6, N = M.frames || 36;
    const OPEN = new Set(T.open);
    let stopped = false;

    const sp = document.createElement("div");
    sp.className = "swc-sprite";
    sp.innerHTML = '<div class="swc-art"></div>';
    o.host.appendChild(sp);
    const art = sp.firstChild;
    art.style.aspectRatio = M.fw + " / " + M.fh;
    [S, T, I].forEach(s => { const i = new Image(); i.src = base + s.src; });   /* warm all three */

    let cur = "";
    const show = (sheet, i)=>{
      const url = base + sheet.src;
      if(url !== cur){ art.style.backgroundImage = 'url("' + url + '")'; cur = url; }
      const c = i % COLS, r = Math.floor(i / COLS);
      art.style.backgroundPosition = (c * 100 / (COLS - 1)) + "% " + (r * 100 / (COLS - 1)) + "%";
      sp.dataset.sheet = sheet === S ? "shabaash" : (sheet === I ? "idle" : "talk"); sp.dataset.f = i;
    };
    show(S, S.pre[0]);

    const loud = (t)=> bits.charAt(Math.floor(t / step)) === "1";
    const GAP = Math.round(200 / step);                       /* a 200 ms silence ends the first word */
    let s0 = bits.indexOf("1"), e0 = s0, gap = 0;
    for(let k = s0; k >= 0 && k < bits.length; k++){ if(bits[k] === "1"){ e0 = k; gap = 0; } else if(++gap >= GAP) break; }
    const speechStart = Math.max(0, s0) * step, wordEnd = (e0 + 1) * step;
    const ns = bits.indexOf("1", e0 + GAP), nextStart = ns < 0 ? wordEnd : ns * step;
    const lenMs = bits.length * step;
    const seg = (list, t, a, b)=> list[Math.min(list.length - 1, Math.max(0, Math.floor((t - a) / Math.max(1, b - a) * list.length)))];

    const idle = ()=>{ let j = 0; (function tick(){ if(stopped || !sp.isConnected) return;
      show(I, I.loop[j % I.loop.length]); j++; setTimeout(tick, 110); })(); };

    /* the clock */
    let t0 = 0, started = false;
    /* audio.currentTime advances in coarse steps in some browsers, so it only ANCHORS a smooth clock:
       t0 is set once from it when the clip starts; after that time is performance.now() - t0 */
    const t_now = ()=> performance.now() - t0;
    const sounding = ()=> o.audio ? (!o.audio.paused && !o.audio.ended) : !!(o.isSounding && o.isSounding());
    const waitStart = performance.now();
    let cursor = 0, curOpen = null, lastStep = 0;
    (function frame(){
      if(stopped || !sp.isConnected) return;
      const now = performance.now();
      if(!started){
        if(sounding() && (!o.audio || o.audio.currentTime > 0)){ started = true; t0 = now - (o.audio ? o.audio.currentTime * 1000 : 0); }
        else if(now - waitStart > 1800){ idle(); return; }            /* the VO never started */
        else { requestAnimationFrame(frame); return; }
      }
      const t = t_now(); sp.dataset.t = Math.round(t);
      if(!sounding() || t > lenMs + 400){ idle(); return; }
      if(t < speechStart) show(S, seg(S.pre, t, 0, speechStart));
      else if(t < wordEnd) show(S, seg(S.word, t, speechStart, wordEnd));
      else if(t < nextStart) show(S, seg(S.post, t, wordEnd, nextStart));
      else {
        const want = loud(t + 16);                        /* one paint ahead: the frame shows on the NEXT paint */
        if(want !== curOpen || now - lastStep > 80){      /* at once on a mouth change, else every 80 ms */
          let k = 1;
          while(k < N && OPEN.has((cursor + k) % N) !== want) k++;
          cursor = (cursor + k) % N; show(T, cursor); curOpen = want; lastStep = now;
        }
      }
      requestAnimationFrame(frame);
    })();
    return { el: sp, stop(){ stopped = true; } };
  }
  global.SwiftieCelebration = { play };
})(window);


/* [r85] THE CELEBRATION SWIFTIE - the kit's README wrapper, verbatim in intent. The engine's
   CELEBRATION module is wrapped, not edited: it still does everything it did (sfx, sunburst, stars,
   the arrow), then the stock .end-mascot is hidden and a 300x358 host takes its place - the mascot's
   own 358 px layout height, so the arrow below it keeps its exact size and position.
   The clock is the clip's own - see THE CLOCK below. */
(function(){
  if(typeof SlideModules === "undefined" || !SlideModules.CELEBRATION || typeof CARD === "undefined"
     || !CARD.end_anim || typeof SwiftieCelebration === "undefined") return;
  const EA = CARD.end_anim;
  // Original PNG frames at higher resolution, with padded and repaired hands.
  EA.base = "assets/swifty/";
  EA.meta.fw = 720; EA.meta.fh = 585;
  EA.meta.shabaash.src = "cel_jump.webp";
  EA.meta.talk.src = "cel_talk.webp"; EA.meta.idle.src = "cel_idle.webp";

  function endFun(box){
    let stopped=false,raf=0,laughAt=0,laughT0=0,blinkingUntil=0,nextBlink=performance.now()+3200;
    /* (user 2026-12-11: «"E" but trim starting part, and reuse it with sync of visuals») the giggle is a recorded cartoon giggle
       (Freesound 243378, CC0), its lead-in cut; Swiftie's frames follow its bursts: the open-beak frames (2, 5, 8, 10) on the
       loud "ha"s, the smaller ones between, the smile as it fades, then she settles. LAUGH_AT: [frame, ms into the sound];
       the clock is the sound's own (so a late start never puts them out of step), the wall clock when there is no sound */
    const sound=_swiftyLaughSfx, soundFile="assets/sfx/sfx_swifty_giggle.ogg";
    const LAUGH_AT=[[1,0],[2,280],[3,400],[4,540],[5,720],[6,880],[7,1060],[8,1330],[9,1430],[10,1480],[11,1620],[5,1780],[9,1930],[12,2080],[13,2280],[14,2480],[15,2630]],
          LAUGH_END=2780;
    sound.pause(); sound.volume=.65; sound.setAttribute('data-asset',soundFile); sound.src=Assets.url(soundFile); sound.load();
    const stopLaughSound=()=>{sound.pause();try{sound.currentTime=0;}catch(e){}};
    box.innerHTML='<div class="swc-sprite"><div class="swc-art"></div></div>';
    const art=box.querySelector('.swc-art'); art.style.aspectRatio='720 / 585';
    box.firstChild.style.animation='none';
    box.dataset.state='rest'; box.classList.add('swc-playful');
    box.setAttribute('role','button');box.setAttribute('aria-label','Swifty को हँसाने के लिए दबाएँ');box.setAttribute('aria-disabled','false');box.tabIndex=0;
    function show(key,i){const m=SWIFTY_SHEETS[key];art.style.backgroundImage='url("'+m.src+'")';
      art.style.backgroundSize=(m.cols*100)+'% '+(m.rows*100)+'%';
      art.style.backgroundPosition=(m.cols===1?0:i%m.cols*100/(m.cols-1))+'% '+(m.rows===1?0:Math.floor(i/m.cols)*100/(m.rows-1))+'%';
      box.dataset.funFrame=i;
    }
    const laugh=()=>{if(stopped||laughAt||isPlaying||box.dataset.state!=='rest')return;
      laughAt=laughT0=performance.now();box.dataset.state='laugh';box.setAttribute('aria-disabled','true');
      stopLaughSound();
      // Start within the tap/key gesture, including browsers with strict audio activation.
      sound.play().catch(()=>{});
    };
    box.onclick=e=>{e.stopPropagation();laugh();};
    box.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();laugh();}};
    const stop=()=>{stopped=true;cancelAnimationFrame(raf);stopLaughSound();box.onclick=box.onkeydown=null;box.classList.remove('swc-playful');box.removeAttribute('role');box.removeAttribute('aria-label');box.removeAttribute('aria-disabled');box.removeAttribute('tabindex');delete box.dataset.state;delete box.dataset.funFrame;box._stopFun=null;window.removeEventListener('pagehide',stop);};
    box._stopFun=stop;window.addEventListener('pagehide',stop);
    function tick(now){if(stopped||!box.isConnected||!document.body.classList.contains('is-end')){stop();return;}
      if(laughAt){if(!sound.paused&&sound.currentTime>0)laughT0=now-sound.currentTime*1000;
        const e=now-laughT0;let f=LAUGH_AT[0][0];for(const [k,t] of LAUGH_AT){if(e>=t)f=k;else break;}
        if(e<LAUGH_END)show('laugh',f);else{stopLaughSound();laughAt=0;nextBlink=now+3200;box.dataset.state='rest';box.setAttribute('aria-disabled','false');show('rest',0);}
      }else{if(now>=nextBlink){blinkingUntil=now+130;nextBlink=now+3200+Math.random()*1800;}show('rest',now<blinkingUntil?1:0);}
      raf=requestAnimationFrame(tick);
    }
    show('rest',0);raf=requestAnimationFrame(tick);
  }
  /* the three sheets (~2 MB) are fetched quietly 12 s after the lesson loads, so on a first visit
     they are in the cache long before the last page: the kit only starts loading them when the
     celebration mounts, and on a slow connection the jump (350 ms in) would play before its sheet
     had arrived. Kept referenced so the cached copies are not dropped. */
  const _warm = [];
  const warm = ()=> [EA.meta.shabaash, EA.meta.talk, EA.meta.idle].forEach(s => {
    const i = new Image(); i.decoding = "async"; i.src = EA.base + s.src; _warm.push(i); });
  const arm = ()=> setTimeout(warm, 12000);
  if(document.readyState === "complete") arm(); else window.addEventListener("load", arm);
  /* THE CLOCK. The kit takes `audio` - anything with paused / ended / currentTime - and anchors
     itself as  t0 = now - currentTime  the first time it sees the clip sounding. Measured here: the
     celebration mounts in a burst of work (sunburst, stars, sound), the page's main thread stalls
     150-330 ms right as the clip starts, and a yes/no "sounding" signal is only noticed on the first
     frame AFTER the stall - which put the whole lip-sync 170-1470 ms late when opened as a file.
     So the clock below reports how long the clip has really been audible, from the moment it
     became so, however late the next frame runs:
       · Web Audio (served): when the engine started the source, + the context's output latency
       · <audio> (opened as a file): the element's own "playing" event timestamp */
  const _st = AudioBufferSourceNode.prototype.start;
  AudioBufferSourceNode.prototype.start = function(when){
    try{ const c = this.context;
      this.__swcAt = performance.now() + ((when && when > c.currentTime) ? (when - c.currentTime) * 1000 : 0)
                     + ((c.baseLatency || 0) + (c.outputLatency || 0)) * 1000; }catch(e){}
    return _st.apply(this, arguments);
  };
  const heardAt = ()=>{
    const a = currentAudio;
    if(a){
      if(!a.__swc){ a.__swc = true;
        a.addEventListener("playing", (e)=>{ a.__swcAt = e.timeStamp - a.currentTime * 1000; }); }
      return a.paused ? null : (a.__swcAt != null ? a.__swcAt
                               : (a.currentTime > 0 ? performance.now() - a.currentTime * 1000 : null));
    }
    return (typeof currentVoiceSource !== "undefined" && currentVoiceSource) && currentVoiceSource.__swcAt != null ? currentVoiceSource.__swcAt : null;
  };
  const clock = {
    get paused(){ return !isPlaying || heardAt() == null; },
    get ended(){ return !isPlaying; },
    get currentTime(){ const t = heardAt(); return t == null ? 0 : Math.max(0, performance.now() - t) / 1000; }
  };
  const _cel = SlideModules.CELEBRATION.mount;
  SlideModules.CELEBRATION.mount = function(host, slide){
    const r = _cel.apply(this, arguments);
    const img = document.querySelector("#endScreen .end-mascot");
    let box = document.getElementById("celBox");
    if(!box && img){ box = document.createElement("div"); box.id = "celBox";
      /* the stock mascot's OWN layout height, measured before it is hidden: 330 px wide at its
         516x476 art is 357.72 px, not the kit's 358 - and 0.28 px is a whole screen pixel of arrow
         movement at 1920x1080. Falls back to the kit's 358 if the stock art never loaded. */
      const h = (img.naturalWidth && img.offsetWidth) ? img.offsetWidth * img.naturalHeight / img.naturalWidth : 358;   // (File4's: the stock mascot's own layout height)
      box.style.cssText = "width:300px;height:" + h + "px;position:relative;z-index:2";
      img.parentNode.insertBefore(box, img); }
    if(!box) return r;
    box.hidden = false;
    if(img) img.style.display = "none";
    if(box._stopFun) box._stopFun();
    box.innerHTML = "";box.dataset.state='celebrating';
    /* [r106] SHE JUMPS AND CELEBRATES FIRST, THEN SPEAKS. Yasir: "in the last celebration screen Swifty
       jumps and celebrates, then starts speaking - the VO should only play when she starts speaking".
       So the line is NOT played by the page on arrival (ownsAudio): the jump - the kit's own शाबाश
       sheet, its standing frames and its jump frames - plays first, silent but for the celebration
       sound; then the line starts and the kit's player takes over, with a track arranged so that it
       finishes the landing over the clip's lead-in and then lip-syncs the WHOLE line on the talk
       sheet (a 25 ms stand-in "first word" stops the kit spending the real first words on a jump). */
    state.ownsAudio = true;
    const M = EA.meta, S = M.shabaash, COLS = M.cols || 6;
    const sp = document.createElement("div"); sp.className = "swc-sprite";
    sp.innerHTML = '<div class="swc-art"></div>'; box.appendChild(sp);
    const art = sp.firstChild; art.style.aspectRatio = M.fw + " / " + M.fh;
    art.style.backgroundImage = 'url("' + EA.base + S.src + '")';
    const showF = (i)=>{ const c = i % COLS, rr = Math.floor(i / COLS);
      art.style.backgroundPosition = (c * 100 / (COLS - 1)) + "% " + (rr * 100 / (COLS - 1)) + "%";
      sp.dataset.sheet = "shabaash"; sp.dataset.f = i; };
    const frames = S.pre.concat(S.word), FMS = 45;          /* ~22 fps: 30 frames, 1.35 s */
    showF(frames[0]);
    const bits = EA.track.bits, lead = Math.max(0, bits.indexOf("1"));
    const step = EA.track.step_ms || 25;
    const bits2 = "1" + "00000000" + bits.slice(lead);      /* stand-in word, 200 ms gap, the line */
    const shift = (9 - lead) * step / 1000;                 /* keeps the line on the clip's clock */
    const clock2 = {
      get paused(){ return clock.paused; }, get ended(){ return clock.ended; },
      get currentTime(){ const t = clock.currentTime; return t > 0 ? Math.max(0.001, t + shift) : 0; }
    };
    const t0 = performance.now(), mt = _mountTok;
    let celebrationStopped = false, voicePlayer = null;
    box._stopCelebration = ()=>{ celebrationStopped = true; if(voicePlayer) voicePlayer.stop(); box._stopCelebration = null; };
    (function jump(){
      if(celebrationStopped || !sp.isConnected || CARD.slides[state.idx] !== slide || mt !== _mountTok) return;
      const k = Math.floor((performance.now() - t0) / FMS);
      if(k < frames.length){ showF(frames[k]); requestAnimationFrame(jump); return; }
      /* the jump is over: the line starts, and the kit takes over the moment it is sounding */
      const src = (typeof audioFor === "function") ? audioFor(slide, "prompt") : null;
      let h=null;
      const finish=()=>{if(celebrationStopped||CARD.slides[state.idx]!==slide||mt!==_mountTok)return;pvEndReady();
        Promise.all([SwiftieSprites.prepare('rest'),SwiftieSprites.prepare('laugh')]).then(loaded=>{
          if(celebrationStopped||!loaded.every(Boolean)||!box.isConnected||mt!==_mountTok||CARD.slides[state.idx]!==slide)return;
          if(h)h.stop();endFun(box);
        });
      };
      box.dataset.state='speaking';
      if(src) play(src,finish); else finish();
      h = SwiftieCelebration.play({ host: box, meta: M, base: EA.base, bits: bits2, step_ms: step, audio: clock2 });
      voicePlayer = h;
      h.el.style.animation = "none"; h.el.style.position = "absolute"; h.el.style.inset = "0";
      h.el.style.visibility = "hidden";
      (function swap(){
        if(!h.el.isConnected) return;
        if(h.el.dataset.t !== undefined || h.el.dataset.sheet === "idle"){ h.el.style.visibility = ""; sp.remove(); return; }
        requestAnimationFrame(swap);
      })();
    })();
    return r;
  };
})();


/* ============================================================================================
   [pv hto] HUNDREDS, TENS, ONES — MT03A01_L01_S05 "Composes & decomposes 3-digit numbers"
   SME feedback deck MT03A01_L01_S05_Feedback PPT_V2.pptx (build 2, 2026-12-07) + the user's review of build 2 (build 3,
   2026-12-08: blocks as big as the room allows - a tablet, a child's finger; every screen centred on both axes, the rest
   moving aside when something new comes in; nothing takes a tap while a line plays; File8's yellow light on a number
   said; T1's copies; T4's number above its table; G1's keypad at one fixed place on the right; G2's + box as the
   Grade 2 files, a new check button; the game: candy orders). Appended after the Grade 2 engine of MTG2A01_L03_S03
   (File8): nothing above is changed for it but the keypad's [split] options (ltr / keepRight / padUnder / noShake) and
   the answerable types.

     HTO_MEET      T1   a cube; its copies stack into a rod; the rod's copies join into a hundred
     HTO_MAT       mode compose (T2) · decompose (T3) · read (G1, the keypad on the right) · build (G2, the + box)
     HTO_CONTRAST  T4   402, 420, 42 - the number above its table, one at a time, then all three
     HTO_PICK      mode blocks (G3, G4) · expand (G5-G7) · sentence (G8, G9)
     HTO_ORDERS    the game: Treat Town's candy orders - build each order on the tray, pack it
   Cue times (card data.cues[role][name], shares of the clip) are measured by tools/lessons.py.
   ============================================================================================ */
const HTO = (function(){
  const K = PVK, { px, add, setXY, glide, wait, pop } = K;
  /* the hundred: ten of the engine's rods JOINED into one slab. JOIN = how far apart the rods stand when joined */
  const FLAT = { src: "assets/pv_flat_matched.webp", ar: 499 / 552, JOIN: 105 / 147 };   // h / w of the art
  const WORD = { h: "सैकड़ा", t: "दहाई", o: "इकाई" };
  const KINDS = ["h", "t", "o"];
  const split3 = n =>({ h: Math.floor(n / 100), t: Math.floor(n / 10) % 10, o: n % 10 });
  const placeVal = { h: 100, t: 10, o: 1 };
  const SRC = k => k === "h" ? FLAT.src : k === "t" ? K.ROD.src : K.CUBE.src;
  /* the room of a screen (stage px): inside the tutorial card (above its → button), or under the header band */
  /* tut.sw: Swiftie's corner of the tutorial card (his right edge, the top of his head) - nothing grows into it */
  /* tut: inside the tutorial card (52 px from every stage edge, 10 px border - style.css .tut-card.tc-pv), 20 px clear of
     the border; its bottom stays above the → button. sw: Swiftie's corner (his right edge, the top of his head) */
  const AREA = { tut: { x0: 82, x1: 1251, y0: 80, y1: 590, sw: { x: 214, y: 505 } }, main: { x0: 40, x1: 1293, y0: 146, y1: 735 } };
  Object.values(AREA).forEach(a =>{ a.w = a.x1 - a.x0; a.h = a.y1 - a.y0; a.cx = (a.x0 + a.x1) / 2; a.cy = (a.y0 + a.y1) / 2; });

  function sizes(s){
    /* a cube is exactly as wide as a rod (File8's table) - ten cubes stacked at the cube's pitch ARE the rod, the flat is
       ten rods joined; cg: the gap between cubes */
    const rodH = Math.round(100 * s), rodW = rodH / K.ROD.ar, flatW = rodH / FLAT.ar, G = rodW;
    return { s, rodH, rodW, flatW, G, cH: G * K.CUBE.ar, cg: Math.max(3, Math.round(5 * s)), gap: Math.round(10 * s), rg: Math.max(4, Math.round(rodW * .6)), pad: Math.round(14 * s) };
  }
  function blk(par, kind, x, y, S){
    const e = add(par, "img", "pv-blk pvh-blk pvh-" + kind);
    e.src = SRC(kind); e.alt = ""; e.draggable = false;
    const w = kind === "h" ? S.flatW : kind === "t" ? S.rodW : S.G, h = kind === "o" ? S.cH : S.rodH;
    e.style.width = px(w); e.style.height = px(h); e._kind = kind; e._w = w; e._h = h; setXY(e, x, y); return e;
  }

  /* ---- the सैकड़ा | दहाई | इकाई table, its columns sized for the blocks it is to hold (o.cap: how many of each - user
     2026-12-08: the blocks as big as possible), at scale s. hRow: hundreds per row ---- */
  function geom(o, s){
    const S = sizes(s), cap = Object.assign({ h: 3, t: 9, o: 9 }, o.cap || {});
    /* (MT03A01_L02_S07 round 2, point 4: "increase little space between the ones blocks") o.cgK: the gap between cubes as a share
       of a cube; o.tExtra: room in the दहाई column for the gap round a broken hundred's ten rods (point 6) */
    if(o.cgK) S.cg = Math.max(S.cg, Math.round(S.G * o.cgK));
    const hc0 = Math.max(cap.h, 1), hRow = Math.max(1, Math.min(o.hRow || Math.min(hc0, 3), hc0)), hRows = Math.max(1, Math.ceil(cap.h / hRow));
    const oRow = o.oRow || 5, oRows = Math.max(1, Math.ceil(cap.o / oRow));
    const head = Math.round(Math.min(64, Math.max(34, 46 * s))), pad = S.pad, minC = Math.max(head * 2.7, 96 * s);
    const oc = Math.min(Math.max(cap.o, 1), oRow), tc = Math.max(cap.t, 1);
    /* (MT03A01_L02_S07 round 6, point 3: "arrange hundred blocks in two row ... I don't need whitespace") o.tRows 2: the tens stand in
       two rows as well (a broken hundred's ten rods the first row, the rest under them) - the column as tall as the hundreds' two
       rows, half as wide; a broken hundred's ten rods stand 5 + 5 (one ring) first, the rest in two rows beside them */
    const tRows = o.tRows > 1 && tc > 1 ? 2 : 1, tPer = tRows > 1 ? (tc > 10 ? 5 + Math.ceil((tc - 10) / 2) : Math.ceil(tc / 2)) : tc;
    const hW = Math.max(minC, hRow * S.flatW + (hRow - 1) * S.gap + 2 * pad);
    const tW = Math.max(minC, tPer * S.rodW + (tPer - 1) * S.rg + 2 * pad + (tRows > 1 && tc <= 10 ? 0 : (o.tExtra || 0)));
    const oW = Math.max(minC, oc * S.G + (oc - 1) * S.cg + 2 * pad);
    const inH = Math.max(hRows * S.rodH + (hRows - 1) * S.gap, oRows * S.cH + (oRows - 1) * S.cg, S.rodH, tRows * S.rodH + (tRows - 1) * S.gap);
    return { S, cap, hRow, hRows, oRow, tRows, tExtra: o.tExtra || 0, head, pad, hW, tW, oW, inH, W: hW + tW + oW, H: head + inH + 2 * pad };
  }
  /* the biggest s whose table fits w x h - the best of a few hundreds-per-row */
  function fit(o, w, h, sMax){
    const hc = Math.max(1, (o.cap && o.cap.h) || 1);
    const rows = o.hRow ? [o.hRow] : [...new Set([hc, Math.ceil(hc / 2), Math.min(3, hc)])];
    let best = { s: .3, hRow: rows[0] };
    rows.forEach(r =>{ let lo = .2, hi = sMax || 3;
      for(let i = 0; i < 26; i++){ const m = (lo + hi) / 2, g = geom(Object.assign({}, o, { hRow: r }), m); if(g.W <= w && g.H <= h) lo = m; else hi = m; }
      if(lo > best.s) best = { s: lo, hRow: r }; });
    return best;
  }
  function mat(par, o){
    const g = geom(o, o.s || 1), S = g.S, { head, pad, hW, tW, oW, inH, W, H } = g;
    const x = o.cx - W / 2, y = o.y;
    const colX = { h: x, t: x + hW, o: x + hW + tW }, colW = { h: hW, t: tW, o: oW };
    const el = add(par, "div", "pv-table pvh-mat", "width:" + px(W) + ";height:" + px(H));
    /* (round 5, point 7 "when we highlight ones column in table, its border from right side get cut") the boxes are placed from
       the padding edge, so the ones column (and its head) ends at right:0 - inside the border - not at its width */
    const wOf = k => k === "o" ? "right:0" : "width:" + px(colW[k]);
    el.innerHTML = KINDS.map(k => '<div class="pvh-th pvh-th-' + k + '" style="left:' + px(colX[k] - x) + ';' + wOf(k) +
      ';height:' + px(head) + ';font-size:' + px(Math.round(head * .56)) + '"><span class="pv-hw">' + WORD[k] + '</span></div>').join("") +
      '<i class="pvh-div" style="left:' + px(hW - 1.5) + ';top:0;bottom:0"></i><i class="pvh-div" style="left:' + px(hW + tW - 1.5) + ';top:0;bottom:0"></i>' +
      KINDS.map(k => '<i class="pvh-col pvh-col-' + k + '" style="left:' + px(colX[k] - x) + ';' + wOf(k) + ';top:' + px(head) + ';bottom:0"></i>').join("");
    setXY(el, x, y);
    const top = y + head + pad;
    const M = { par, el, x, y, W, H, S, g, head, colX, colW, list: { h: [], t: [], o: [] },
                th: k => el.querySelector(".pvh-th-" + k), col: k => el.querySelector(".pvh-col-" + k) };
    M.cx = k => colX[k] + colW[k] / 2;
    /* a block's place: centred in its column for however many there are; more than the column was sized for close up */
    M.slot = (k, i, n)=>{
      if(k === "h"){ const fitRow = Math.max(1, Math.floor((hW - 2 * pad + S.gap) / (S.flatW + S.gap))), per = Math.max(Math.min(g.hRow, fitRow), Math.ceil(n / g.hRows));
        const rows = Math.ceil(n / per), r = Math.floor(i / per), c = Math.min(per, n - r * per);
        const step = c > 1 ? Math.min(S.flatW + S.gap, (hW - 2 * pad - S.flatW) / (c - 1)) : 0, gw = (c - 1) * step + S.flatW;
        const rh = rows > 1 ? Math.min(S.rodH + S.gap, (inH - S.rodH) / (rows - 1)) : 0, gh = (rows - 1) * rh + S.rodH;
        return { x: colX.h + (hW - gw) / 2 + (i % per) * step, y: top + (inH - gh) / 2 + r * rh }; }
      if(k === "t" && g.tRows > 1 && n > 1){
        /* two rows: up to ten, half in each row; more than ten (a hundred broken): its ten rods 5 + 5 on the left (their ring round
           them), a gap, the rest in two rows on the right */
        const big = n > 10, rest = n - 10, perR = big ? Math.ceil(rest / 2) : 0, per = big ? 5 + perR : Math.ceil(n / 2), gx = big ? g.tExtra : 0;
        const r = big ? (i < 10 ? Math.floor(i / 5) : (i - 10 < perR ? 0 : 1)) : Math.floor(i / per);
        const col = big ? (i < 10 ? i % 5 : 5 + (i - 10) % perR) : i % per;
        const step = per > 1 ? Math.min(S.rodW + S.rg, (tW - 2 * pad - gx - S.rodW) / (per - 1)) : 0, gw = (per - 1) * step + S.rodW + gx;
        const rh = Math.min(S.rodH + S.gap, inH - S.rodH), gh = rh + S.rodH;
        const c0 = big ? 0 : (per - Math.min(per, n - r * per)) * step / 2;   // (a short row centred)
        return { x: colX.t + (tW - gw) / 2 + c0 + col * step + (big && col >= 5 ? gx : 0), y: top + (inH - gh) / 2 + r * rh }; }
      if(k === "t"){ const step = n > 1 ? Math.min(S.rodW + S.rg, (tW - 2 * pad - S.rodW) / (n - 1)) : 0, gw = (n - 1) * step + S.rodW;
        return { x: colX.t + (tW - gw) / 2 + i * step, y: top + (inH - S.rodH) / 2 }; }
      const fitRow = Math.max(1, Math.floor((oW - 2 * pad + S.cg) / (S.G + S.cg))), per = Math.min(g.oRow, fitRow);
      const rows = Math.ceil(n / per), r = Math.floor(i / per), c = Math.min(per, n - r * per), gw = c * S.G + (c - 1) * S.cg;
      const rh = rows > 1 ? Math.min(S.cH + S.cg, (inH - S.cH) / (rows - 1)) : 0, gh = (rows - 1) * rh + S.cH;
      return { x: colX.o + (oW - gw) / 2 + (i % per) * (S.G + S.cg), y: top + (inH - gh) / 2 + r * rh };
    };
    M.relayout = (k, ms)=>{ const L = M.list[k]; L.forEach((b, i)=>{ const p = M.slot(k, i, L.length); ms ? glide(b, p, ms, false) : setXY(b, p.x, p.y); }); };
    /* a new block: it drops into its column (or flies in from `from`) and the column re-centres */
    /* (SME 2026-12-09, point 11: "when we add the block it should be same as file8, currently it feels like its moving from plus
       button") as File8's addBlock: the new block pops in AT its place in the column (no flight from the button); the others
       close up around it. `from` is no longer used */
    M.add = (k, from, quiet)=>{ const L = M.list[k], p = M.slot(k, L.length, L.length + 1);
      const b = blk(par, k, p.x, p.y, S); L.push(b);
      L.forEach((e, i)=>{ if(e !== b) glide(e, M.slot(k, i, L.length), 300, false); });
      pop(b); if(M._lit[k]){ inStep(b); b.classList.add("pvh-lc"); } if(!quiet) K.knock(); if(M.onAdd) M.onAdd(b); return b; };
    /* a block goes (the last one, or the one tapped) and the column closes up */
    M.removeAt = b =>{ if(!b) return; const L = M.list[b._kind], i = L.indexOf(b); if(i < 0) return; L.splice(i, 1);
      b.classList.add("pvh-out"); setTimeout(()=> b.remove(), 420); M.relayout(b._kind, 240); };
    M.remove = k => M.removeAt(M.list[k][M.list[k].length - 1]);
    M.fill = async (n, step)=>{ const d = split3(n);
      for(const k of KINDS) for(let i = 0; i < d[k]; i++){ M.add(k, null, step === 0); if(step) await wait(step); } };
    /* all of n's blocks at once, standing in their places (no drop, no sound) */
    M.put = n =>{ const d = split3(n); KINDS.forEach(k =>{ for(let i = 0; i < d[k]; i++) M.list[k].push(blk(par, k, 0, 0, S)); M.relayout(k); }); };
    M.fillKind = async (k, c, step)=>{ for(let i = 0; i < c; i++){ M.add(k); if(step) await wait(step); } };
    /* (user build 4: "the current highlight of blocks (table column) does not looks good … highlight only the blocks") the column's
       blocks glow softly (a block that comes while it is lit glows too); the head's word alone glows, no box, no tint */
    M._lit = {};
    /* (SME 2026-12-09, point 8) every lit block on one shared beat (a block lit later joins it in step, no stagger) */
    const inStep = b =>{ b.style.setProperty("--ph", -(performance.now() % 1200) + "ms"); };   // (the pulse's own delay - the pop keeps its own)
    M.lightCol = (k, on)=>{ on = on !== false; M._lit[k] = on; const h = M.th(k); if(h) h.classList.toggle("hl", on);
      M.list[k].forEach(b =>{ if(on && !b.classList.contains("pvh-lc")) inStep(b); b.classList.toggle("pvh-lc", on); }); };
    /* (user 2026-12-09: "when we highlight (pulse) the blocks the header of the table should also highlight just like File8") as File8's
       beatHead: the head's WORD glows and pops (.pv-hw-hl + a beat) - the strip stays as it is; a lit column's word stays up (.hl, above) */
    M.beatHead = k =>{ const h = M.th(k), w = h && h.querySelector(".pv-hw"); if(!w) return; w.classList.remove("pv-hw-hl"); void w.offsetWidth; w.classList.add("pv-hw-hl");
      if(K.beat) K.beat([w], 0); };
    /* (point 8) a block already pulsing is left to its pulse - a beat on top of it made it jump */
    M.beatCol = (k, step)=>{ M.beatHead(k); return K.beat ? K.beat(M.list[k].filter(b => !b.classList.contains("pvh-lc")), step == null ? 90 : step) : null; };
    M.wiggleCol = k => M.list[k].forEach(b => K.shake(b, 7));   // (build 4: the blocks alone - no amber column)
    /* an empty column (T4): a dashed box in the column's colour, centred in what shows of the column (the table's 3px border and the
       3px dividers taken off - user build 4: "remove 0 number from the table column and the card made inside it should be in the center");
       bump() - it swells once as the line says «कोई … नहीं» */
    M.zero = k =>{ const c = M.col(k); if(!c || c._z) return c && c._z;
      const BW = 3, IN = 10, l = colX[k] - x + (k === "h" ? 0 : 1.5), r = k === "o" ? W - 2 * BW : colX[k] - x + colW[k] - 1.5;
      const z = add(el, "div", "pvh-vbox pvh-vbox-" + k, "left:" + px(l + IN) + ";width:" + px(r - l - 2 * IN) + ";top:" + px(head + IN) + ";height:" + px(H - 2 * BW - head - 2 * IN));
      c._z = z; return z; };
    /* (user 2026-12-10: T4's gold frame "its border from left is missing in case of ikai") the frame is its own box, fitted INSIDE
       what shows of the column - clear of the dividers and of the table's border, which clipped the column's own edges */
    M.frame = (k, on)=>{ const c = M.col(k); if(!c) return; if(c._fr){ c._fr.remove(); c._fr = null; } if(on === false) return;
      const BW = 3, l = colX[k] - x + (k === "h" ? 0 : 1.5), r = k === "o" ? W - 2 * BW : colX[k] - x + colW[k] - 1.5;
      c._fr = add(el, "div", "pvh-zframe", "left:" + px(l) + ";width:" + px(r - l) + ";top:" + px(head) + ";height:" + px(H - 2 * BW - head)); };
    M.bumpZero = k =>{ const z = M.col(k) && M.col(k)._z; if(!z || K.reduce()) return;
      z.animate([{ scale: "1" }, { scale: "1.05", offset: .45 }, { scale: "1" }], { duration: 700, easing: "ease-in-out" }); z.classList.add("pvh-vlit"); setTimeout(()=> z.classList.remove("pvh-vlit"), 1400); };
    M.all = ()=> [el, ...M.list.h, ...M.list.t, ...M.list.o];
    M.fade = ()=> M.all().forEach(e => e.classList.add("pv-gone"));
    /* (SME 2026-12-10, round 2, T4: "when 0 is removed from 042 and it becomes 42, the table should display only Tens and Ones,
       and the Hundreds box should be removed") the सैकड़ा head and column fade, the table closes up to दहाई | इकाई and slides
       (with its blocks) to stay centred where it was */
    /* stay: no slide - दहाई | इकाई keep their places (T4's last screen, the three tables one above the other); ms 0: at once */
    M.dropHundreds = async (ms, stay)=>{ ms = ms == null ? 1100 : ms; const fadeMs = ms * .45, moveMs = ms - fadeMs;
      const gone = [M.th("h"), M.col("h"), el.querySelector(".pvh-div")].filter(Boolean);
      gone.forEach(e => e.animate([{ opacity: 1 }, { opacity: 0 }], { duration: fadeMs, easing: "ease-out", fill: "forwards" }));
      await wait(fadeMs); gone.forEach(e => e.remove());
      [...el.children].forEach(c =>{ const l = parseFloat(c.style.left); if(!isNaN(l)) c.style.left = px(l - hW); });
      el.style.width = px(W - hW); setXY(el, el._x + hW, el._y);
      M.x += hW; M.W = W - hW;
      if(stay) return;
      const dx = -hW / 2;
      await Promise.all([el, ...M.list.t, ...M.list.o].map(e => glide(e, { x: e._x + dx, y: e._y }, moveMs, false)));
      M.x += dx; };
    return M;
  }
  /* a digit box under each column (the keypad's boxes mode reads them through D._boxes(), left to right) */
  function digitRow(par, M, y, size, wide){
    const sz = size || 70, wf = wide || 1.05;   // (wide: T2's boxes hold 300 / 50 / 2 - SME 2026-12-10, round 2)
    const D = add(par, "div", "pvh-digrow", "width:" + px(M.W) + ";height:" + px(sz)); setXY(D, M.x, y);
    D.box = {};
    KINDS.forEach(k =>{ const b = add(D, "div", "pv-d pvh-dbox pvh-d" + k + " pv-qd", "width:" + px(sz * wf) + ";height:" + px(sz) +
        ";font-size:" + px(sz * .62) + ";left:" + px(M.cx(k) - M.x - sz * wf / 2)); b.textContent = "?"; D.box[k] = b; });
    D._boxes = ()=> KINDS.map(k => D.box[k]);
    D.set = (k, v)=>{ const b = D.box[k]; b.innerHTML = '<span class="pv-ch">' + v + '</span>'; b.classList.remove("pv-qd"); b.classList.add("pvh-on"); pop(b); K.knock(); };
    return D;
  }
  /* a number in its column colours (a stand-alone card); n may be a string ("042": T4's 42 with its 0 still shown) */
  function num3(par, n, cx, y, h, cls){
    const e = add(par, "div", "pv-num pvh-num " + (cls || ""), "height:" + px(h) + ";font-size:" + px(h * .7) + ";border-radius:" + px(h * .26));
    const s = String(n), ks = s.length === 3 ? KINDS : s.length === 2 ? ["t", "o"] : ["o"];
    e.innerHTML = s.split("").map((c, i)=> '<span class="pvh-n pvh-n' + ks[i] + '">' + c + '</span>').join("");
    setXY(e, cx, y); e._n = n; e.digit = k => e.querySelector(".pvh-n" + k); return e;
  }
  const digitsHTML = s => String(s).split("").map((c, i)=> '<span class="pvh-dg pvh-dg' + i + '">' + c + '</span>').join("");
  /* "352 = 300 + 50 + 2": one card per place in its column's colour (each digit its own span). withNum: the number and "=" first */
  function expansion(par, n, cx, y, h, withNum){
    const d = split3(n), row = add(par, "div", "pvh-exp", "height:" + px(h) + ";--h:" + px(h)), parts = {};
    const card = (txt, cls)=>{ const e = add(row, "div", "pv-num pvh-vc " + cls, "height:" + px(h) + ";font-size:" + px(h * .62) + ";border-radius:" + px(h * .26)); e.innerHTML = txt; return e; };
    const sym = t =>{ const e = add(row, "span", "pv-op pvh-sym", "font-size:" + px(h * .72)); e.textContent = t; return e; };
    if(withNum){ const s = String(n), ks = s.length === 3 ? KINDS : s.length === 2 ? ["t", "o"] : ["o"];
      parts.n = card(s.split("").map((c, i)=> '<span class="pvh-n pvh-n' + ks[i] + '">' + c + '</span>').join(""), "pvh-vc-n"); parts.eq = sym("="); }
    parts.h = card(digitsHTML(d.h * 100), "pvh-vc-h"); parts.p1 = sym("+");
    parts.t = card(digitsHTML(d.t * 10), "pvh-vc-t"); parts.p2 = sym("+");
    parts.o = card(digitsHTML(d.o), "pvh-vc-o");
    setXY(row, cx, y);
    Object.values(parts).forEach(e => e.classList.add("pv-hide"));
    row.parts = parts; return row;
  }
  /* (user 2026-12-09: "apart from the question and options the complete pages feels empty" - chose the NUMBER MACHINE) G5-G9:
     a machine with a funnel for each place (सैकड़ा | दहाई | इकाई, in the places' colours), a screen with a window for each place,
     gold gears turning and lights blinking. W: its width; H = .61 W. mouth(k): the top of k's funnel (the group's px);
     roll(k, v): k's window spins through digits and stops at v; show(n): n in the windows; run(ms): it whirs */
  function machine(par, cx, y, W){
    /* (user 2026-12-09: "remove ikai, dahai and saikra text and add some cool animation … add some cool sfx") the funnels carry no
       words - a funnel lit for a place GLOWS and hops (lab(k) is the funnel now). While the child thinks: the gears turn, the
       lights chase, the funnels bob and the ? ? ? twinkle. A part fed in: a glowing orb in its place's colour drops down the
       pipe into its window, the window spins like a slot machine (ticks) and lands with a ding and a sparkle; the run: gears
       race, lights flash, the screen sweeps, steam puffs and a happy machine sound. sfx(kind, i) - the machine's sounds: the
       game's own files (tt_*) and short WebAudio ticks / dings / whistles */
    const fH = Math.round(W * .22), bH = Math.round(W * .36), fT = Math.round(W * .03), H = fH + bH + fT, X = { h: .27, t: .5, o: .73 };
    const m = add(par, "div", "pvm pvm-art", "width:" + px(W) + ";height:" + px(H) + ";--W:" + px(W)); setXY(m, cx - W / 2, y);
    const art = "assets/number_machine/";
    const gear = (gx, gy, r, rev)=> '<img alt="" class="pvm-gear' + (rev ? " rev" : "") + '" src="' + art + 'number_gear.webp" style="left:' + px(gx - r) + ';top:' + px(gy - r) + ';width:' + px(2 * r) + ';height:' + px(2 * r) + '">';
    const sW = W * .66, sL = W * .17, wW = W * .17, sT = bH * .2, sH = bH * .56;
    m.innerHTML = KINDS.map((k, i) => '<div class="pvm-fun pvm-fun-' + k + '" style="left:' + px(W * X[k] - W * .1) + ';width:' + px(W * .2) + ';height:' + px(fH) + ';--i:' + i + '">' +
        '<img alt="" class="pvm-funnel-art" src="' + art + 'number_funnel_' + ({ h: "blue", t: "green", o: "amber" }[k]) + '.webp"></div>').join("") +
      '<div class="pvm-body" style="top:' + px(fH) + ';height:' + px(bH) + ';border-radius:' + px(W * .05) + '">' +
        '<img class="pvm-body-art" alt="" src="' + art + 'number_machine_body.webp">' +
        '<div class="pvm-bulbs">' + [0, 1, 2].map(i => '<i style="--i:' + i + '"></i>').join("") + '</div>' +
        '<div class="pvm-screen" style="left:' + px(sL) + ';width:' + px(sW) + ';top:' + px(sT) + ';height:' + px(sH) + '">' +
          KINDS.map((k, i) => '<div class="pvm-win pvm-win-' + k + '" style="left:' + px((X[k] - .17) * W - wW / 2) + ';width:' + px(wW) + ';--i:' + i + '"><span class="pvm-dg">?</span></div>').join("") + '</div>' +
        gear(W * .07, bH * .53, W * .04, false) + gear(W * .93, bH * .53, W * .04, true) + '</div>';
    /* the funnel art (4:3) stands on the body, 120% of its box wide: its mouth (the gold rim) ~.075 W below the machine's top */
    const fun = { w: W * .24, h: W * .18 }, fTop = fH * 1.06 - fun.h, mouthY = fTop + fun.h * .12, winY = fH + sT + sH / 2;
    const COL = { h: "#4D9BFF", t: "#5BD13A", o: "#FF9F1C" };
    const tone = (ac, f, to, delay, length, volume, type)=>{
      const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + delay;
      o.type = type || "sine"; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + length);
      g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(volume, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + length);
      o.connect(g).connect(ac.destination); o.start(t); o.stop(t + length + .02); o.onended = ()=>{ o.disconnect(); g.disconnect(); }; };
    const file = (nm, v)=>{ try{ playSfxFile(nm, v); }catch(e){} };
    const noise = (ac, dur, f0, f1, vol)=>{ const t = ac.currentTime, n = Math.floor(ac.sampleRate * dur), buf = ac.createBuffer(1, n, ac.sampleRate), d = buf.getChannelData(0);
      for(let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
      const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = buf; f.type = "bandpass"; f.Q.value = 1.2;
      f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur);
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + dur * .2); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
      s.connect(f).connect(g).connect(ac.destination); s.start(t); s.stop(t + dur + .02); s.onended = ()=>{ s.disconnect(); f.disconnect(); g.disconnect(); }; };
    const sfx = (kind, i = 0)=>{
      if(!m.isConnected || document.hidden || (typeof GamePause !== "undefined" && GamePause.paused)) return;
      const ac = _ac(); if(!ac) return;
      m.dataset.soundEvents = String(+(m.dataset.soundEvents || 0) + 1);
      const lo = isPlaying ? .6 : 1;                                     // (under a line, a little softer)
      if(kind === "appear"){ file("tt_panel_open", .45 * lo); }
      if(kind === "fly"){ file("tt_tray_fly", .55 * lo); }
      if(kind === "gulp"){ file("tt_bubble_pop", .6 * lo); tone(ac, 260 - i * 30, 120, .05, .18, .09 * lo, "sine"); }
      if(kind === "drop"){ tone(ac, 1100 - i * 120, 330, 0, .3, .05 * lo, "sine"); }            // the orb down the pipe: a falling whistle
      if(kind === "rise"){ tone(ac, 330, 1100 + i * 120, 0, .3, .05 * lo, "sine"); }
      if(kind === "tick"){ tone(ac, 2100 + i * 60, 1500, 0, .035, .05 * lo, "square"); }        // the window's slot-machine tick
      if(kind === "ding"){ const f = [1047, 1319, 1568][i] || 1319; tone(ac, f, f, 0, .45, .08 * lo, "sine"); tone(ac, f * 2, f * 2, .01, .25, .03 * lo, "sine"); }
      if(kind === "run"){ file("tt_machine_happy", .7 * lo); [0, .12, .24, .36, .48, .6].forEach((d, j)=> tone(ac, 180 + j * 25, 120, d, .1, .045 * lo, "triangle")); }
      if(kind === "pop"){ file("tt_bubble_pop", .55 * lo); file("tt_tray_fly", .4 * lo); }
      /* (user 2026-12-09: "only the number be broke and goes inside the funnel and add some cool sfx there") the number cracks out of
         its card (a snap and a pop), each digit pings as it drops into the funnel (a note up the scale), the funnel swallows */
      if(kind === "crack"){ noise(ac, .07, 3800, 1600, .16 * lo); tone(ac, 950, 380, 0, .09, .09 * lo, "triangle"); tone(ac, 1600, 1200, .03, .05, .04 * lo, "square"); }
      if(kind === "plink"){ const f = [1175, 1397, 1760][i % 3]; tone(ac, f * 1.5, f, 0, .09, .06 * lo, "sine"); tone(ac, f, f, .05, .22, .05 * lo, "sine"); tone(ac, 520, 170, .08, .14, .05 * lo, "sine"); }
      if(kind === "swallow"){ tone(ac, 340, 90, 0, .26, .11 * lo, "sine"); noise(ac, .18, 900, 250, .05 * lo); }
      if(kind === "shatter"){ noise(ac, .12, 4200, 2200, .14 * lo); [0, .03, .06, .1].forEach((d, j)=> tone(ac, 2400 + j * 380, 1900, d, .05, .035 * lo, "square")); tone(ac, 700, 240, 0, .12, .08 * lo, "triangle"); }
      if(kind === "crunch"){ noise(ac, .07, 1500, 600, .07 * lo); tone(ac, 300 - i * 20, 140, 0, .07, .04 * lo, "triangle"); }
      /* (user 2026-12-09: "in case of wrong attempt the machine will shake … like tom and jerry cartoon") a cartoon fit: the game's sad
         machine, a wobbling boing and a rattle of loose parts */
      if(kind === "tantrum"){ file("tt_machine_sad", .55 * lo);
        const o = ac.createOscillator(), g = ac.createGain(), v = ac.createOscillator(), vg = ac.createGain(), t = ac.currentTime;
        o.type = "triangle"; o.frequency.setValueAtTime(180, t); o.frequency.exponentialRampToValueAtTime(520, t + .18); o.frequency.exponentialRampToValueAtTime(150, t + .75);
        v.frequency.value = 14; vg.gain.value = 40; v.connect(vg).connect(o.frequency);
        g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(.09 * lo, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + .8);
        o.connect(g).connect(ac.destination); o.start(t); v.start(t); o.stop(t + .85); v.stop(t + .85); o.onended = ()=>{ o.disconnect(); g.disconnect(); v.disconnect(); vg.disconnect(); };
        for(let j = 0; j < 12; j++) tone(ac, 260 + (j % 3) * 70, 150, .05 + j * .055, .04, .045 * lo, "square"); }
      if(kind === "clank"){ tone(ac, 190 + (i % 2) * 40, 110, 0, .05, .05 * lo, "square"); noise(ac, .03, 2600, 1800, .04 * lo); }
    };
    const M = { el: m, W, H, fH, sfx };
    m._numberMachine = M;
    M.win = k => m.querySelector(".pvm-win-" + k);
    M.fun = k => m.querySelector(".pvm-fun-" + k);
    M.lab = k => M.fun(k);                                                // (the words are gone: the funnel itself lights)
    /* (user 2026-12-09: the funnel's movement "makes it look fake") a lit funnel only GLOWS - it never moves (no beat, no hop):
       glow(k, ms) for a while, glow(k, true / false) on / off */
    M.glow = (k, v)=>{ const f = M.fun(k); if(!f) return; clearTimeout(f._gT); f.classList.toggle("pvh-lit", v !== false);
      if(typeof v === "number") f._gT = setTimeout(()=> f.classList.remove("pvh-lit"), v); };
    M.screen = ()=> m.querySelector(".pvm-screen");
    M.mouth = k =>({ x: m._x + W * X[k], y: m._y + mouthY });
    M.set = (k, v)=>{ const w = M.win(k); w.querySelector(".pvm-dg").textContent = String(v); w.classList.add("on"); };
    M.show = n =>{ const d = split3(n); KINDS.forEach(k => M.set(k, d[k])); };
    /* a glowing orb in k's colour down k's pipe into its window (up: from the window out of the funnel) */
    M.orb = (k, up)=>{ const r = W * .035, x = W * X[k] - r, y0 = fH * .9 - r, y1 = winY - r;
      sfx(up ? "rise" : "drop", KINDS.indexOf(k));
      if(K.reduce()) return wait(60);
      const o = add(m, "i", "pvm-orb", "width:" + px(2 * r) + ";height:" + px(2 * r) + ";left:" + px(x) + ";top:" + px(up ? y1 : y0) + ";--c:" + COL[k]);
      const a = o.animate([{ translate: "0 0", scale: ".6", opacity: .2 }, { opacity: 1, scale: "1", offset: .2 }, { translate: "0 " + px(up ? y0 - y1 : y1 - y0), scale: ".7", opacity: .9 }],
                          { duration: 340, easing: "cubic-bezier(.5,0,.75,.4)", fill: "forwards" });
      return a.finished.catch(()=>{}).then(()=> o.remove()); };
    M.sparkle = k =>{ if(K.reduce()) return; const w = M.win(k), b = add(m, "div", "pvm-spark", "left:" + px(W * X[k]) + ";top:" + px(winY) + ";--c:" + COL[k]);
      for(let i = 0; i < 8; i++){ const s = add(b, "i", ""); s.style.setProperty("--a", (i * 45 + 20) + "deg"); }
      w.classList.remove("land"); void w.offsetWidth; w.classList.add("land"); setTimeout(()=> b.remove(), 800); };
    M.roll = async (k, v, ms)=>{ const w = M.win(k), g = w.querySelector(".pvm-dg"), i0 = KINDS.indexOf(k); w.classList.add("on", "rolling");
      const t0 = performance.now(); let i = 0;
      while(m.isConnected && !K.reduce() && performance.now() - t0 < (ms || 520)){ g.textContent = String((v + 3 + i * 7) % 10); sfx("tick", i); i++; await wait(60 + i * 4); }
      g.textContent = String(v); w.classList.remove("rolling"); pop(g); sfx("ding", i0); M.sparkle(k); };
    /* the funnel swallows: its rim flashes (the art does not squash) */
    /* (user 2026-12-09: "the number does not feels like its going inside the funnel") the funnel's opening: a box over the dark oval of
       the art (240 x 180: the oval x 10..229, y 6..34), its bottom rounded as the oval - what drops into it is cut off by the front
       rim, so it goes IN; sink(el, k, c) - el (its middle at c, the group's px) drops into k's opening; rise(el, k) - el comes up
       out of it (left in the opening; the page takes it out) */
    const s1 = W / 1000, hrx = 106 * s1, hry = 13 * s1, hcy = fTop + 20 * s1, HOLE_UP = 600;
    M.hole = k =>{ const h0 = m.querySelector(".pvm-hole-" + k); if(h0) return h0;
      const h = add(m, "div", "pvm-hole pvm-hole-" + k, "width:" + px(2 * hrx) + ";height:" + px(HOLE_UP + hry) + ";border-radius:0 0 " + px(hrx) + " " + px(hrx) + " / 0 0 " + px(hry) + " " + px(hry));
      h._l = W * X[k] - hrx; h._t = hcy - HOLE_UP; setXY(h, h._l, h._t); return h; };
    M.above = (k, hh)=>({ x: m._x + W * X[k], y: m._y + hcy - hh / 2 - 2 });   // where a thing hh high stands, its bottom at the oval's middle
    M.sink = async (el, k, c, ms)=>{ const h = M.hole(k), cs = getComputedStyle(el), rot = cs.rotate, scl = cs.scale;
      el.getAnimations().forEach(a => a.cancel()); el.style.rotate = rot; el.style.scale = scl; el.style.zIndex = "1";
      h.appendChild(el); const w = el.offsetWidth, hh = el.offsetHeight, lx = c.x - m._x - h._l, ly = c.y - m._y - h._t;
      if(el.classList.contains("pvh-fly")) setXY(el, lx, ly); else setXY(el, lx - w / 2, ly - hh / 2);
      const k1 = parseFloat(scl) || 1, drop = hh * k1 + 2 * hry + 8;
      if(!K.reduce()) await el.animate([{ translate: "0 0", filter: "brightness(1)" }, { translate: "0 " + px(drop), filter: "brightness(.45)" }],
                                        { duration: ms || 280, easing: "cubic-bezier(.55,0,.9,.45)", fill: "forwards" }).finished.catch(()=>{});
      el.remove(); };
    M.rise = async (el, k)=>{ const h = M.hole(k), w = el.offsetWidth, hh = el.offsetHeight;
      el.getAnimations().forEach(a => a.cancel()); el.style.scale = ".5"; el.style.zIndex = "1"; h.appendChild(el);
      setXY(el, hrx - w / 2, HOLE_UP + hry + 4);                                   // (under the front rim: out of sight)
      if(!K.reduce()) await el.animate([{ translate: "0 0" }, { translate: "0 " + px(-(hh * .5 + 2 * hry + 30)) }], { duration: 320, easing: "cubic-bezier(.2,.7,.4,1)", fill: "forwards" }).finished.catch(()=>{}); };
    /* (user 2026-12-09: "in case of wrong attempt the machine will shake with some animation, (like tom and jerry cartoon)") a cartoon
       fit: it jumps, squashes and wobbles side to side, the gears spin backwards, the lights flash amber, the ? ? ? rattle in their
       windows, smoke puffs out of the top - with its sounds; then it settles (wrong answers are never red - QA) */
    M.tantrum = ()=>{ sfx("tantrum"); if(K.reduce()) return; m.classList.remove("tantrum"); void m.offsetWidth; m.classList.add("tantrum");
      M.puff(true); clearTimeout(m._tT); m._tT = setTimeout(()=> m.classList.remove("tantrum"), 1150); };
    /* the machine grows (k) about its middle - the page has room once what stood above it has gone */
    M.grow = (k, ms)=>{ m.style.transformOrigin = "50% 50%"; if(!K.reduce()) m.animate([{ scale: "1" }, { scale: String(k) }], { duration: ms || 600, easing: "cubic-bezier(.3,1.25,.5,1)" }); m.style.scale = String(k); };
    M.gulp = (k, quiet)=>{ const f = M.fun(k); f.classList.remove("gulp"); void f.offsetWidth; f.classList.add("gulp"); if(!quiet) sfx("gulp", KINDS.indexOf(k)); };
    /* (user 2026-12-09: "add sfx for machine") the machine's motor while it works: a low hum with a wobble, the gears clanking;
       rev() - it speeds up for the run; off with motor(false) (or by itself when the page goes) */
    M.motor = on =>{ const ac = _ac();
      if(on === false){ if(m._mot) m._mot.stop(); m._mot = null; return; }
      if(!ac || m._mot || document.hidden || (typeof GamePause !== "undefined" && GamePause.paused)) return;
      m.dataset.soundEvents = String(+(m.dataset.soundEvents || 0) + 1);
      const t = ac.currentTime, out = ac.createGain(), lp = ac.createBiquadFilter(), o1 = ac.createOscillator(), o2 = ac.createOscillator(), g2 = ac.createGain(), lfo = ac.createOscillator(), lg = ac.createGain();
      lp.type = "lowpass"; lp.frequency.value = 380; o1.type = "sawtooth"; o1.frequency.value = 55; o2.type = "square"; o2.frequency.value = 82.5; g2.gain.value = .3;
      lfo.frequency.value = 6; lg.gain.value = .012; out.gain.setValueAtTime(.0001, t); out.gain.exponentialRampToValueAtTime(.045, t + .35);
      lfo.connect(lg).connect(out.gain); o1.connect(lp); o2.connect(g2).connect(lp); lp.connect(out).connect(ac.destination);
      [o1, o2, lfo].forEach(o => o.start(t));
      let n = 0; const iv = setInterval(()=>{ if(!m.isConnected || document.hidden){ M.motor(false); return; } sfx("clank", n++); }, 240);
      m._mot = { o1, lp, stop(){ clearInterval(iv); const e = ac.currentTime; try{ out.gain.cancelScheduledValues(e); out.gain.setValueAtTime(out.gain.value || .04, e); out.gain.exponentialRampToValueAtTime(.0001, e + .4);
        [o1, o2, lfo].forEach(o => o.stop(e + .45)); }catch(err){} setTimeout(()=>{ try{ out.disconnect(); }catch(err){} }, 600); } }; };
    M.rev = ()=>{ const ac = _ac(), mo = m._mot; if(!ac || !mo) return; const t = ac.currentTime;
      mo.o1.frequency.cancelScheduledValues(t); mo.o1.frequency.setValueAtTime(55, t); mo.o1.frequency.exponentialRampToValueAtTime(95, t + .5); mo.o1.frequency.exponentialRampToValueAtTime(60, t + 1.4);
      mo.lp.frequency.setValueAtTime(380, t); mo.lp.frequency.linearRampToValueAtTime(900, t + .5); mo.lp.frequency.linearRampToValueAtTime(400, t + 1.4); };
    M.puff = smoke =>{ if(K.reduce()) return; [[.1, -1], [.9, 1], [.16, -1], [.84, 1]].forEach(([fx, dir], i)=>{
      const p = add(m, "i", "pvm-puff" + (smoke ? " pvm-smoke" : ""), "left:" + px(W * fx) + ";top:" + px(fH + bH * .05) + ";--dx:" + px(dir * W * .05) + ";animation-delay:" + (i * 160) + "ms");
      setTimeout(()=> p.remove(), 1400 + i * 160); }); };
    M.run = ms =>{ m.classList.add("run"); m.classList.remove("rumble"); void m.offsetWidth; m.classList.add("rumble");
      sfx("run"); M.rev(); M.puff(); clearTimeout(m._runT); m._runT = setTimeout(()=> m.classList.remove("run", "rumble"), ms || 1500); };
    return M;
  }
  /* ---- a screen's content in one layer that moves as a whole: centred on both axes, it moves aside (glides) when a
     new row comes in (user 2026-12-08). Its children are placed in its own px; local() turns stage px into them ---- */
  function group(par){ const G = add(par, "div", "pvh-grp"); setXY(G, 0, 0);
    G.local = p =>({ x: p.x - G._x, y: p.y - G._y });
    G.moveTo = (y, ms)=> glide(G, { x: G._x, y }, ms == null ? 520 : ms, false);
    /* centre the span top..bottom (its own px) on the area's middle */
    G.centre = (A, top, bot, ms)=>{ const y = A.cy - (top + bot) / 2; if(!ms) { setXY(G, G._x, y); return Promise.resolve(); } PVSFX.move(); return G.moveTo(y, ms); };
    return G; }
  /* the tutorial card's scene stands off by the card's border / margin (its layout offsets miss them): put it right */
  function scene(host){ const sc = K.scene(host);
    /* (File3 round 5b, the user 2026-12-22: "sometimes the images/tables or elements getting outside of the main rectangular area,
       feeling like they are moved up, but its fixed once I refresh the page") the scene's place was put right from the SCREEN while
       the page could still be sliding in - a tab in the background holds the slide-in at its start (16 px low, 98.5% big), so every
       check measured that and the scene stood ~22 px high and ~11 px left for good. Now from the LAYOUT, which no animation moves:
       each step up to the stage, its offset AND its border (the card's 10 px border is what K.scene's own chain leaves out). The
       screen measure stays only for a host the stage is not an offset-parent of. */
    if(host.closest(".tut-card")){ const stage = $("stage");
      const fix = ()=>{ if(!sc.isConnected) return; let x = 0, y = 0, e = host;
        while(e && e !== stage){ x += e.offsetLeft + e.clientLeft; y += e.offsetTop + e.clientTop; e = e.offsetParent; }
        if(e === stage){ const L = px(-x), T = px(-y); if(sc.style.left !== L) sc.style.left = L; if(sc.style.top !== T) sc.style.top = T; return; }
        const st = stage.getBoundingClientRect(), r = sc.getBoundingClientRect(), k = st.width / 1333 || 1, dx = (r.left - st.left) / k, dy = (r.top - st.top) / k;
        if(Math.abs(dx) > .5 || Math.abs(dy) > .5){ sc.style.left = px(parseFloat(sc.style.left || 0) - dx); sc.style.top = px(parseFloat(sc.style.top || 0) - dy); } };
      fix(); requestAnimationFrame(fix); [120, 450, 900].forEach(ms => setTimeout(fix, ms));
      if(document.fonts && document.fonts.ready) document.fonts.ready.then(fix); }
    return sc; }
  /* push the speaker's "the page is waiting for the child" state while an interaction runs (QA BUG_09) */
  const waiting = (C, live, busy)=> (C.waits = C.waits || []).push({ live, busy });
  /* a role's clip with its words' cues: fns[name] runs when the clip reaches data.cues[role][name] */
  const cu = (C, role, fns, fb)=>{ const all = C.slide.data.cues || {}, T = all[C.right(role)] || all[role] || {};
    return C.cue(role, Object.keys(fns).map(k => [T[k] != null ? T[k] : (fb && fb[k] != null ? fb[k] : .5), fns[k]])); };
  /* (user 2026-12-09) a line's replay WITH its animation, for the speaker (pvReplay): fns / fb as cu (only the effects that can run
     again - lights, beats, flashes, a hand), end() puts the page back as it was; or a function that plays the line its own way */
  const fx = (C, role, fns, fb, end)=>{ (C.fx = C.fx || {})[role] = typeof fns === "function" ? fns :
    ()=> cu(C, role, fns, fb).then(()=>{ if(end) end(); }, e =>{ try{ if(end) end(); }catch(_){} throw e; }); };
  /* the amber wiggle of a wrong box / card (QA checklist: wrong answers are never red) */
  const amber = el =>{ if(!el) return; el.classList.remove("pvh-amber"); void el.offsetWidth; el.classList.add("pvh-amber"); K.shake(el, 9);
    setTimeout(()=> el.classList.remove("pvh-amber"), 1000); };
  /* File8's light on a number being said (user 2026-12-08: "the same as file8 - yellow"): lit (on / off) or flash (on, off
     after ms); a beat with it. Cards, boxes, labels and the digits inside a card all take it */
  const lit = (el, on)=>{ if(!el) return; clearTimeout(el._litT); el.classList.toggle("pvh-lit", on !== false); if(on !== false && K.beat) K.beat([el], 0); };
  const flash = (el, ms)=>{ if(!el) return; lit(el); el._litT = setTimeout(()=> el.classList.remove("pvh-lit"), ms || 1200); };
  const pulse = el => flash(el, 1300);
  /* sounds: a rising note per copy, and the "it became one" sparkle */
  const note = i =>{ try{ const f = 523.25 * Math.pow(2, i / 6); _tone([f, f * 1.5], "triangle", .16, .07); }catch(e){} };
  const fuseSfx = big =>{ try{ playSfxFile("sfx_whoosh", .45); PVSFX.magic(); setTimeout(()=> _tone(big ? [784, 988, 1175, 1568] : [784, 1047, 1319], "sine", big ? .6 : .45, .08), 140); }catch(e){} };
  /* the flash where blocks become one: a soft light and ten little stars flying out */
  function burst(par, cx, cy, r){ const b = add(par, "div", "pvh-burst", "left:" + px(cx) + ";top:" + px(cy) + ";--r:" + px(r));
    for(let i = 0; i < 10; i++){ const s = add(b, "i", ""); s.style.setProperty("--a", (i * 36 + 8) + "deg"); s.style.setProperty("--d", px(r * (.95 + (i % 3) * .22))); }
    setTimeout(()=> b.remove(), 1100); }
  /* the + box of the Grade 2 files (File6 / 7 / 8 / 10: ONE white box, halves [block +] with a thin line between, each half
     its own button) - here a half for each kind asked; h: its height */
  /* opt.minus (G2 - SME 2026-12-09, point 6: "add minus button which is missing"): each half is [− block +], two buttons of the
     same make (b.mi, b.dot); the half itself is no button then */
  /* opt.split (MT03A01_L02_S07 round 25 - the user 2026-12-16, after File1's G2 / T3: "do the same in file2 as well where we have
     buttons"): one box per kind, each its own .pv-src-bar (S[k].bar; S.bars all of them) - placed one by one by the page */
  function sources(par, kinds, h, opt){
    const pm = !!(opt && opt.minus);
    if(opt && opt.split){ const S = { bars: [] };
      kinds.forEach(k =>{ const s = sources(par, [k], h, { minus: pm }); s.bar.classList.add("pvh-one"); S[k] = s[k]; S[k].bar = s.bar; S.bars.push(s.bar); });
      return S; }
    const bar = add(par, "div", "pv-src-bar pvh-srcbar pv-hide" + (pm ? " pvh-pm" : ""), "height:" + px(h)), S = {};
    kinds.forEach((k, i)=>{ if(i) add(bar, "i", "pv-src-div");
      const b = add(bar, pm ? "div" : "button", "pv-src pvh-src-" + k); if(!pm) b.type = "button"; b._kind = k;
      const ih = k === "o" ? h * .36 : h * .7, iw = k === "h" ? ih / FLAT.ar : k === "t" ? ih / K.ROD.ar : ih / K.CUBE.ar;
      const blkH = '<span class="pv-src-blk" style="width:' + px(Math.max(iw, 26)) + '"><img alt="" src="' + SRC(k) + '" style="width:' + px(iw) + ';height:' + px(ih) + '"></span>';
      b.innerHTML = pm ? '<button type="button" class="pv-plus pvh-mi" aria-label="' + WORD[k] + ' हटाइए">−</button>' + blkH + '<button type="button" class="pv-plus pvh-pl" aria-label="' + WORD[k] + ' जोड़िए">+</button>'
                       : blkH + '<span class="pv-plus">+</span>';
      if(!pm) b.setAttribute("aria-label", WORD[k]); b.dot = b.querySelector(pm ? ".pvh-pl" : ".pv-plus"); b.mi = b.querySelector(".pvh-mi"); S[k] = b; });
    S.bar = bar; S.place = (cx, y)=> setXY(bar, cx - bar.offsetWidth / 2, y); return S;
  }
  /* the check button (user 2026-12-08: a new design) - the lesson's gold pill (as the → button) with a tick and its word */
  function checkBtn(par, label){ const b = add(par, "button", "pvh-check off"); b.type = "button"; b.setAttribute("aria-label", label);
    /* (user build 4: "remove the circle and text inside the check button, keep only the check icon and the design of button should be same as next button") */
    b.innerHTML = '<svg class="pvh-chk-ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 12.8l4.8 4.7L19.5 7" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    return b; }
  /* nothing takes a tap while a line plays (user 2026-12-08) - the styles stop the pointer (body.vo-busy); this the rest */
  const quiet = ()=> !isPlaying;
  /* the group (its own span 0..hC, W wide) grows into the room left when the + box goes (user 2026-12-08), centred on the
     area - by up to 1.32; on the tutorial card never into Swiftie's corner (smaller, or moved right just enough) */
  function grow(G, A, hC, W, ms, lc, kMax){ ms = ms || 620; lc = lc == null ? A.cx : lc;     // lc: the content's middle in the group's own px
    let k = Math.max(1, Math.min(kMax || 1.32, (A.h - 24) / hC, (A.w - 24) / W)), cx = A.cx;
    if(A.sw && A.cy + k * hC / 2 > A.sw.y){ k = Math.max(1, Math.min(k, (A.x1 - 24 - A.sw.x) / W)); if(cx - k * W / 2 < A.sw.x) cx = A.sw.x + k * W / 2; }
    G.style.transformOrigin = px(lc) + " " + px(hC / 2);
    G.animate([{ scale: "1" }, { scale: String(k) }], { duration: ms, easing: "cubic-bezier(.45,.05,.35,1)" }); G.style.scale = String(k);   // (build 4: the move's own ease - no overshoot)
    PVSFX.move(); return glide(G, { x: cx - lc, y: A.cy - hC / 2 }, ms, false).catch(()=>{}); }

  /* (round 25) the per-column boxes (sources opt.split): each at its column's middle (xOf(k), the layer's px = the stage's), inside
     the stage, neighbours 14 px apart - a narrow column's box pushes the one on its left over */
  function placeBoxes(B, xOf, y){ const GAP = 14, ks = KINDS.filter(k => B[k]), bw = {}, bx = {};
    ks.forEach(k =>{ bw[k] = B[k].bar.offsetWidth; bx[k] = Math.max(12, Math.min(1321 - bw[k], xOf(k) - bw[k] / 2)); });
    for(let i = ks.length - 1; i > 0; i--){ const a = ks[i - 1], b = ks[i]; if(bx[a] + bw[a] + GAP > bx[b]) bx[a] = bx[b] - GAP - bw[a]; }
    ks.forEach(k => setXY(B[k].bar, bx[k], y)); }

  return { FLAT, WORD, KINDS, SRC, AREA, split3, placeVal, sizes, blk, geom, fit, mat, digitRow, num3, expansion, machine, group, scene, waiting, cu, fx,
           amber, lit, flash, pulse, note, fuseSfx, burst, sources, checkBtn, quiet, grow, placeBoxes };
})();
const HTO_JOIN = HTO.FLAT.JOIN;

/* ============================================================================================
   [pv hto vsub v4] SUBTRACT 3-DIGIT NUMBERS VERTICALLY - MT03A01_L02_S07 (File2), round 2 (user 2026-12-11, 13 points).
   v3 (the SME deck's build) rebuilt for a Grade-3 child on a tablet:
   - ONE world layer per page (Wd, in stage px). In it the table (TG, its own layer: File1's HTO.mat) and the written sum.
     The table gets the whole width; the written sum stands UNDER it (point 6): before the 2nd number the first number
     stands ABOVE the table and glides below it when the 2nd number comes. The + box shows only while the blocks are being
     built (point 4) - the table moves up to make room for it and back after. Answer cards / the keypad stand to the RIGHT
     of the sum (point 9). Phases: A0 [number, table] · A [number, table, + box] · B [table, sum | cards / keypad]
   - guided / practice pages: after the first line the instruction band closes into Swiftie's circle (point 8); the content
     is laid out for the closed band and shown smaller under the open one, then grows into place.
   - a tap on a block takes THAT block, one per tap (point 12); each block has a tap area bigger than itself.
   - numbers light as File6 (the whole box yellow) as a line says them («X में से Y …», points 5 / 6); blocks + heads as File1.
   - a regroup: the next column's blocks move aside first, the ten lands in the room made and breaks there; its ring keeps
     clear of the other blocks (point 6). A struck digit: a diagonal navy line, not red.
   - the speaker: the latest line WITH its animation (File1's HTO.fx, point 7); the idle reminders the same.
   - cards: a wrong card wiggles with the wrong sound (no amber); the 3rd wrong turns the right card green and WAITS for the
     child's tap (point 8). Keypad: File1's 3 x 4 pad; the 3rd wrong leaves only the right key, the child taps it (point 11).
     HTO_VSUB    data { a, b, mode tut|guided|practice, build hand|child|false, hand [tutorial columns the hand takes],
                 count, answer mcq|type, options, cues }
     HTO_VFIX    the finished blocks over a wrong written answer: tap the digit that does not match, type it right
     HTO_ROCKET  P4-P6: «स्विफ्टी का रॉकेट» - the written sum on the rocket's control panel, three fuel cans (point 13)
   No score, no timer; «शाबाश» only on a first-try answer (C.late / correct_late).
   ============================================================================================ */
const HTOS = (function(){
  const K = PVK, { px, add, setXY, glide, pop } = K, KINDS = HTO.KINDS, WORD = HTO.WORD;
  const LEFT = { o: "t", t: "h" }, RIGHT = { t: "o", h: "t" }, split = HTO.split3;
  const area = (x0, x1, y0, y1, o)=> Object.assign({ x0, x1, y0, y1, w: x1 - x0, h: y1 - y0, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2 }, o || {});
  /* tut: File1's tutorial card with no heading (point 3); sw: Swiftie's corner. main: the whole stage below the closed band -
     ex: Swiftie's circle (and its speaker) at the top left; band: the open band's bottom */
  /* (round 3, point 2: "nothing should touch/overlap next button") the tutorial room ends 26 px above the → button (top 610) */
  /* (round 4, point 2: "the next button appear at last when VO ends so before that we can use that space there increase the
     size of table and when next button appear the table get smaller") tutFull: the room down to the card's bottom while the
     page plays; tut: above the → button, where everything shrinks to as the button comes */
  const AREA = { tut: area(76, 1257, 70, 584, { sw: { x: 222, y: 505 } }), tutFull: area(76, 1257, 70, 676, { sw: { x: 222, y: 505 } }),
                 main: area(34, 1299, 30, 716, { ex: { x: 172, y: 166 }, band: 146 }) };
  /* (round 5, point 2: "when dragged blocks broken down, there is more space between new blocks and older blocks reduce space
     there") the broken ten's ring margin 8 → 6 and the gap that keeps it clear 28 → 12 */
  const BAR_H = 76, PLUS_W = 600, RING_M = 6, RG = RING_M + 6, CG_K = .5;   // (round 25) BAR_H 76: the per-column boxes, 56 px buttons (were one bar 104 tall)
  const MCQ = { w: 200, h: 96, gap: 22 }, PAD = { w: 318, h: 358 };

  /* the plan of a subtraction: column by column (इकाई first) the top digit once any exchange is made, the bottom digit,
     what is left, and whether the column borrows (and the lender's digit after it) */
  function plan(a, b){
    const A = split(a), B = split(b), top = Object.assign({}, A), steps = [];
    for(const k of ["o", "t", "h"]){
      const lend = top[k] < B[k], st = { k, lend, from: LEFT[k] || null };
      if(lend){ top[LEFT[k]] -= 1; top[k] += 10; st.fromTop = top[LEFT[k]]; }
      st.top = top[k]; st.bot = B[k]; st.ans = top[k] - B[k];
      steps.push(st);
    }
    return { a, b, A, B, R: split(a - b), steps, step: k => steps.find(s => s.k === k) };
  }
  const caps = P =>({ h: Math.max(1, P.A.h), t: Math.max(1, P.A.t, P.step("t").top), o: Math.max(1, P.A.o, P.step("o").top) });
  /* the written sum at digit size F: a digit box bw x bh, the row pitch, the minus' lead, the room over the first number
     (an exchange's marks), its whole height H */
  /* (round 3, point 2: "add some space below both the number and that blue line, currently its touching it") p1: first ->
     second number; p2: second number -> answer, the line in the middle of a gap of .62 F (was .26 F) */
  const sumOf = (F, ex)=>{ const bw = 1.08 * F, gap = .14 * F, bh = 1.4 * F, p1 = bh + Math.max(12, .24 * F), p2 = bh + Math.max(30, .62 * F), lead = 1.22 * F, dw = 3 * bw + 2 * gap, up = bh / 2 + (ex === false ? 10 : 1.0 * F);
    return { F, bw, gap, bh, pitch: p1, p1, p2, lead, dw, W: lead + dw + 6, up, H: up + p1 + p2 + bh / 2, ys: y => [y, y + p1, y + p1 + p2] }; };
  /* a column of items centred on the area's middle: the top that keeps every item clear of Swiftie's circle (ex) and his
     corner (sw), centred when it can be */
  function stack(A, items, gap){
    let H = 0; const off = items.map((it, i)=>{ const y = H; H += it.h + (i < items.length - 1 ? gap[i] : 0); return y; });
    let lo = A.y0, hi = A.y1 - H;
    items.forEach((it, i)=>{ const left = A.cx - it.w / 2;
      if(A.ex && left < A.ex.x) lo = Math.max(lo, A.ex.y - off[i]);
      if(A.sw && left < A.sw.x) hi = Math.min(hi, A.sw.y - off[i] - it.h); });
    const top = Math.max(lo, Math.min(hi, A.y0 + (A.h - H) / 2));
    return { ok: items.every(it => it.w <= A.w) && lo <= hi + .5, top, ys: off.map(y => top + y), H };
  }
  /* the page's layout: the biggest table scale for which every phase it goes through fits (o.phases), and each phase's places.
     o.right: "mcq" | "pad" | null - beside the sum in phase B */
  function layout(P, A, o){
    const cap = caps(P), hc = cap.h, rows = [...new Set([hc, Math.ceil(hc / 2), Math.min(3, hc)])].filter(r => r >= 1);
    const tExtra = cap.t > 10 ? RG : 0, phases = o.phases || ["B"];
    const right = o.right === "mcq" ? { w: 3 * MCQ.w + 2 * MCQ.gap, h: MCQ.h } : o.right === "pad" ? { w: PAD.w, h: PAD.h } : null;
    /* the written sum's digit size follows the blocks' (a third of a rod) - the table gets the height it needs (point 4) */
    const Fof = g => Math.max(o.Fmin || 40, Math.min(o.Fmax || 58, Math.round(g.S.rodH * .32))), EX = P.steps.some(s => s.lend);
    const GN = 30, GT = 22, GR = right ? 60 : 0;
    const try1 = (r, s)=>{
      const g = HTO.geom({ cap, hRow: r, cgK: CG_K, tExtra }, s), S = sumOf(Fof(g), EX), tb = { w: g.W, h: g.H }, num = { w: S.dw + 20, h: S.bh };
      const row = { w: S.W + GR + (right ? right.w : 0), h: Math.max(S.H, right ? right.h : 0) };
      const st = { A0: stack(A, [num, tb], [GN]), A: stack(A, [num, tb, { w: PLUS_W, h: BAR_H }], [GN, GT]), B: stack(A, [tb, row], [GT]) };
      return { ok: phases.every(p => st[p].ok), g, S, st, row };
    };
    let best = null;
    rows.forEach(r =>{ let lo = .3, hi = o.sMax || 2.4;
      if(!try1(r, lo).ok) return;
      for(let i = 0; i < 24; i++){ const m = (lo + hi) / 2; if(try1(r, m).ok) lo = m; else hi = m; }
      if(!best || lo > best.s + 1e-6) best = { s: lo, r }; });
    if(!best) best = { s: .3, r: rows[rows.length - 1] };
    const R = try1(best.r, best.s), g = R.g, S = R.S, st = R.st, tx = A.cx - g.W / 2, ph = {};
    const numAt = y =>({ x: A.cx - S.dw / 2, y: y + S.bh / 2 });
    ph.A0 = { top: st.A0.top, table: { x: tx, y: st.A0.ys[1] }, num: numAt(st.A0.ys[0]) };
    ph.A = { top: st.A.top, table: { x: tx, y: st.A.ys[1] }, num: numAt(st.A.ys[0]), plus: { cx: A.cx, y: st.A.ys[2] } };
    { const y = st.B.ys[1], left = A.cx - R.row.w / 2, sy = y + (R.row.h - S.H) / 2 + S.up;
      ph.B = { top: st.B.top, table: { x: tx, y: st.B.ys[0] }, sum: { x: left + S.lead, ys: S.ys(sy) } };
      if(right) ph.B.right = { x: left + S.W + GR, y: y + (R.row.h - right.h) / 2, w: right.w, h: right.h }; }
    return { cap, s: best.s, hRow: best.r, g, F: S.F, sum: S, tExtra, ph, A };
  }

  /* ---- the table: HTO.mat in its layer TG, ONE row of blocks; the take-away, the regroup and the taps on it ---- */
  function table(TG, P, L, sc){
    const M = HTO.mat(TG, { cx: L.g.W / 2, y: 0, s: L.s, hRow: L.hRow, tRows: L.tRows, cap: L.cap, cgK: CG_K, tExtra: L.tExtra }), S = M.S, g = M.g;
    const T = { M, TG, el: M.el, S, ringOn: {}, active: null };
    const size = k => k === "h" ? { w: S.flatW, h: S.rodH } : k === "t" ? { w: S.rodW, h: S.rodH } : { w: S.G, h: S.cH };
    const inStep = b => b.style.setProperty("--ph", -(performance.now() % 1200) + "ms");   // (File1: every lit block on one beat)
    const sparkle = (b, n)=>{ try{ const c = K.centre(b, sc); K.sparkles({ sc }, c.x, c.y, n); }catch(e){} };
    T.size = size;
    T.live = k => M.list[k].filter(b => !b._gone);
    T.all = ()=> KINDS.flatMap(k => M.list[k]);
    T.taken = ()=> T.all().filter(b => b._gone);
    /* a block's place: File1's slot, but with a broken ten in the column (point 6) the ten stands first and a gap of RG keeps
       its ring clear of the others - the ones' two rows above the rest, the tens' ten rods to the left of the rest */
    T.slot = (k, i, n)=>{
      if(!T.ringOn[k] || n <= 10 || k === "h" || (k === "t" && g.tRows > 1)) return M.slot(k, i, n);   // (round 6: two tens rows - the gap is between them)
      if(k === "o"){ const p = M.slot(k, i, n); return { x: p.x, y: p.y + (i < 10 ? -RG / 2 : RG / 2) }; }
      const w = M.colW.t - 2 * g.pad - RG, step = Math.min(S.rodW + S.rg, (w - S.rodW) / (n - 1)), gw = (n - 1) * step + S.rodW + RG;
      return { x: M.colX.t + (M.colW.t - gw) / 2 + i * step + (i >= 10 ? RG : 0), y: M.y + M.head + g.pad + (g.inH - S.rodH) / 2 };
    };
    T.relayout = (k, ms)=>{ const L = M.list[k]; L.forEach((b, i)=>{ const p = T.slot(k, i, L.length); ms ? glide(b, p, ms, false) : setXY(b, p.x, p.y); }); };
    T.put = n =>{ M.put(n); T.all().forEach(b => pop(b)); };
    /* BUILD: one block from a + button (from: its middle, TG px) flies to the column's end; the others make room */
    T.addFrom = (k, from)=>{ const L = M.list[k], s = size(k), b = HTO.blk(TG, k, from.x - s.w / 2, from.y - s.h / 2, S);
      b.style.zIndex = 30; L.push(b); if(M._lit[k]){ inStep(b); b.classList.add("pvh-lc"); }
      L.forEach((x, j)=>{ const p = T.slot(k, j, L.length);
        if(x === b) glide(x, p, 460, true).then(()=>{ x.style.zIndex = ""; K.knock(); }); else glide(x, p, 300, false); });
      return b; };
    /* a column lit: its head's word glows, its coloured blocks pulse (File1's lightCol - the grey ones stay still) */
    T.light = (k, on)=>{ on = on !== false; M._lit[k] = on; const h = M.th(k); if(h) h.classList.toggle("hl", on);
      /* (round 20, point 6) T.only { k, list }: in that column just the blocks to take away pulse */
      M.list[k].forEach(b =>{ const want = on && !b._gone && (!T.only || T.only.k !== k || T.only.list.includes(b)); if(want && !b.classList.contains("pvh-lc")) inStep(b); b.classList.toggle("pvh-lc", want); }); };
    T.unlit = ()=> KINDS.forEach(k => T.light(k, false));
    /* (round 3, point 3: "when it says «X इकाई/दहाई/सैकड़ा में से …» highlight/pulse the X blocks") ALL the column's blocks -
       the ones already taken (grey) too, when the line counts them */
    T.lx = (k, on)=>{ const t = -(performance.now() % 1200) + "ms";
      M.list[k].forEach(b =>{ if(on !== false){ b.style.setProperty("--ph", t); b.classList.add("pvs-lx"); } else b.classList.remove("pvs-lx"); }); };
    /* (point 6: "after removing the blocks the rest still pulse") the column at rest: no glow, no pulse, nothing left running */
    T.calm = k =>{ T.light(k, false); T.lx(k, false); M.list[k].forEach(b =>{ b.classList.remove("pulse", "hl");
      b.getAnimations().forEach(a =>{ if(a !== b._gl && !(a instanceof CSSAnimation)) try{ a.finish(); }catch(e){} }); }); };
    T.beat = (k, step)=>{ M.beatHead(k); K.beat(T.live(k).filter(b => !b.classList.contains("pvh-lc")), step == null ? 90 : step); };
    /* too few to take from: the column flashes amber and its blocks wiggle */
    T.amber = k =>{ const c = M.col(k); if(c){ c.classList.remove("pvs-amber"); void c.offsetWidth; c.classList.add("pvs-amber"); setTimeout(()=> c.classList.remove("pvs-amber"), 950); }
      T.live(k).forEach(b => K.shake(b, 7)); };
    /* the dashed ring round the ten an opened block became - clear of every other block (the RG gap) */
    T._ring = {};
    T.ring = (k, on)=>{ if(T._ring[k]){ T._ring[k].remove(); delete T._ring[k]; } if(on === false) return;
      const L = M.list[k], n = L.length; if(n < 10) return;
      const s = size(k), ps = L.slice(0, 10).map((b, j)=> T.slot(k, j, n)), m = RING_M;
      const x0 = Math.min(...ps.map(p => p.x)) - m, y0 = Math.min(...ps.map(p => p.y)) - m;
      const x1 = Math.max(...ps.map(p => p.x)) + s.w + m, y1 = Math.max(...ps.map(p => p.y)) + s.h + m;
      const e = add(TG, "i", "pvs-ring", "width:" + px(x1 - x0) + ";height:" + px(y1 - y0)); setXY(e, x0, y0); pop(e); T._ring[k] = e; };
    /* REGROUP in two beats (File7: «तो हम एक दहाई को यहाँ लाएँगे | और इसको तोड़ेंगे»). bring: the blocks already in the next
       column move to where they will stand behind the ten (point 6: never hidden), then the lender (the block tapped, or the
       last) flies into the room made - a rod turns flat and fits the ones' two rows; split: it breaks there into ten */
    const roomOf = to =>{ const n = M.list[to].length + 10, s = size(to), ps = [...Array(10)].map((_, j)=> T.slot(to, j, n));
      const x0 = Math.min(...ps.map(p => p.x)), y0 = Math.min(...ps.map(p => p.y)), x1 = Math.max(...ps.map(p => p.x)) + s.w, y1 = Math.max(...ps.map(p => p.y)) + s.h;
      return { n, ps, x0, y0, x1, y1, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, w: x1 - x0, h: y1 - y0 }; };
    T.bring = async (from, pick)=>{
      const to = RIGHT[from], L = M.list[from], lv = T.live(from), b = pick && lv.includes(pick) ? pick : lv[lv.length - 1]; if(!b) return null;
      L.splice(L.indexOf(b), 1);
      T.ringOn[to] = true; const R = roomOf(to);
      M.list[to].forEach((x, i)=> glide(x, T.slot(to, i + 10, R.n), 420, false));
      T.relayout(from, 320);
      b.classList.remove("pvh-lc"); b.style.zIndex = 30; try{ PVSFX.move(); }catch(e){}
      await K.wait(260);
      const flat = to === "o", k = flat ? Math.min(1, R.w / b._h) : Math.min(1, R.w / b._w, R.h / b._h);
      /* (round 5, point 2: "When we move blocks from one column to another, it should be visible its moving from one column to
         another") it is lifted (bigger, glowing), carried in an arc high over the line between the columns, and set down in the
         room made - turning flat / shrinking only as it lands */
      const end = { x: R.cx - b._w / 2, y: R.cy - b._h / 2 };
      if(!K.reduce() && typeof gsap !== "undefined"){
        const x0 = b._x, y0 = b._y, top = Math.min(y0, end.y) - Math.max(70, b._h * .35), mid = { x: (x0 + end.x) / 2, y: top };
        b.classList.add("pvs-carry");
        await new Promise(r => gsap.to(b, { scale: 1.14, top: y0 - 18, duration: .26, ease: "power2.out", onComplete: r }));
        try{ playSfxFile("tt_tray_fly", .45); }catch(e){}
        await new Promise(r => gsap.to(b, { keyframes: [{ left: mid.x, top: mid.y, duration: .55, ease: "sine.out" }, { left: end.x, top: end.y, duration: .55, ease: "sine.in" }], onComplete: r }));
        b.animate([{ rotate: "0deg", scale: "1.14" }, { rotate: flat ? "90deg" : "0deg", scale: String(k) }], { duration: 420, easing: "cubic-bezier(.45,.05,.35,1)", fill: "forwards" });
        gsap.set(b, { scale: 1, clearProps: "transform" }); setXY(b, end.x, end.y);
        await K.wait(430); b.classList.remove("pvs-carry");
      } else {
        if(!K.reduce()) b.animate([{ rotate: "0deg", scale: "1" }, { rotate: flat ? "90deg" : "0deg", scale: String(k) }], { duration: 640, easing: "cubic-bezier(.45,.05,.35,1)", fill: "forwards" });
        await glide(b, end, 640, true); }
      K.knock(); T.lane = { b, R, flat, k }; return b; };
    T.split = async from =>{
      const to = RIGHT[from], ln = T.lane; if(!ln) return; T.lane = null;
      const { b, R, flat } = ln, s = size(to), ten = [];
      for(let j = 0; j < 10; j++){
        /* each piece starts where it is in the block (along the flat rod / across the hundred), then takes its place */
        const p = flat ? { x: R.cx - R.w / 2 + j * (R.w - s.w) / 9, y: R.cy - s.h / 2 } : { x: R.cx - R.w / 2 + j * (R.w - s.w) / 9, y: R.cy - s.h / 2 };
        const e = HTO.blk(TG, to, p.x, p.y, S); e.style.zIndex = 31; ten.push(e); }
      sparkle(b, 10); b.remove(); ten.forEach(e => pop(e)); try{ PVSFX.magic(); }catch(e){}
      await K.wait(380);
      M.list[to] = ten.concat(M.list[to]);
      ten.forEach((e, j)=> glide(e, R.ps[j], 520, false));
      await K.wait(560); ten.forEach(e => e.style.zIndex = "");
      T.ring(to, true); };
    T.open = async (from, pick)=>{ if(await T.bring(from, pick)){ await K.wait(200); await T.split(from); } };
    /* TAKE AWAY one block: a soft bright copy swells a little and fades (it never covers its neighbours), the block stays grey */
    T.take = b =>{ b._gone = true; b.classList.remove("pvh-lc", "pulse"); try{ PVSFX.magic(); }catch(e){}
      if(!K.reduce()){ const f = add(TG, "img", "pv-blk pvs-fly"); f.src = b.src; f.alt = ""; f.style.width = px(b._w); f.style.height = px(b._h); setXY(f, b._x, b._y);
        f.animate([{ scale: "1", opacity: 1, filter: "brightness(1)" }, { scale: "1.12", opacity: .9, filter: "brightness(1.5)", offset: .4 },
                   { scale: "1.2", opacity: 0, filter: "brightness(1.8)" }], { duration: 420, easing: "ease-out" }).onfinish = ()=> f.remove();
        sparkle(b, b._kind === "o" ? 4 : 7); }
      b.classList.add("pv-taken"); };
    /* (round 2, point 12 / round 3, point 7: "sometime even I tap on one blocks it automatically break more than 1 blocks")
       ONE tap layer over the column. A tap goes to the block nearest the finger - the one under it, or the nearest within a
       small reach (half the gap + up to a 44 px target). When that nearest block is one already taken (grey), the tap does
       NOTHING: the overlapping per-block areas of round 2 let a tap on a grey block (or a second tap on the same spot) take
       its neighbour. fn(block) */
    T.zones = (k, fn)=>{
      const x0 = M.colX[k], y0 = M.y + M.head, w = M.colW[k], h = M.H - M.head;
      const z = add(TG, "div", "pvs-bz pvs-bz-" + k, "width:" + px(w) + ";height:" + px(h)); setXY(z, x0, y0);
      const reach = b => Math.max((k === "o" ? S.cg : k === "t" ? S.rg : S.gap) / 2, (44 - Math.min(b._w, b._h)) / 2, 6);
      const dist = (b, x, y)=> Math.hypot(Math.max(b._x - x, 0, x - b._x - b._w), Math.max(b._y - y, 0, y - b._y - b._h));
      z.addEventListener("click", ev =>{ ev.stopPropagation();
        const r = z.getBoundingClientRect(), x = x0 + (ev.clientX - r.left) * w / r.width, y = y0 + (ev.clientY - r.top) * h / r.height;
        let best = null, bd = 1e9; M.list[k].forEach(b =>{ const d = dist(b, x, y); if(d < bd - .01 || (d < .01 && bd < .01)){ bd = d; best = b; } });
        if(!best || best._gone || bd > reach(best)) return;
        fn(best, ev); });
      return { drop(){}, off(){ z.remove(); } }; };
    /* what is left of column k: the gap round the ten closes, its coloured blocks beat ONCE one after another */
    T.left = async k =>{ T.calm(k); if(T.ringOn[k]){ T.ring(k, false); T.ringOn[k] = false; T.relayout(k, 320); await K.wait(340); }
      const Lv = T.live(k); M.beatHead(k); if(!Lv.length){ await K.wait(300); return; }
      K.beat(Lv, k === "o" ? 70 : 110); try{ PVSFX.appear(); }catch(e){}
      await K.wait(Math.min(1000, 300 + Lv.length * (k === "o" ? 70 : 110))); };
    /* the blocks after the exchanges and the take-away, at once (HTO_VFIX shows the finished model) */
    T.finished = ()=>{
      P.steps.forEach(st =>{ if(!st.lend) return; const L = M.list[st.from], b = L.pop(); if(b) b.remove();
        const ten = []; for(let j = 0; j < 10; j++) ten.push(HTO.blk(TG, st.k, 0, 0, S)); M.list[st.k] = ten.concat(M.list[st.k]); });
      KINDS.forEach(k =>{ T.relayout(k); const Lv = T.live(k); for(let j = 0; j < P.B[k]; j++){ const b = Lv[Lv.length - 1 - j]; if(b){ b._gone = true; b.classList.add("pv-taken"); } } }); };
    return T;
  }

  /* ---- the written sum: the first number (an exchange puts the new value over a digit and strikes the old), "−" the second
     number, the line, the answer boxes. o: { x (the digit boxes' left edge), ys (the three rows' middles), F, heads } ---- */
  function written(par, P, o){
    const F = o.F, bw = 1.08 * F, gap = .14 * F, bh = 1.4 * F, W = 3 * bw + 2 * gap;
    const mk = (digits, cls, q)=>{ const e = add(par, "div", "pv-vc pvs-vc " + cls, "font-size:" + px(F) + ";height:" + px(bh) + ";width:" + px(W) + ";gap:" + px(gap));
      e.innerHTML = KINDS.map((k, i)=> '<span class="pv-d pvs-d pvs-d' + k + (digits[i] == null ? (q ? " pv-qd" : " pvs-blank") : "") + '">' +
        (digits[i] == null ? (q ? "?" : "") : '<b class="pvs-v">' + digits[i] + '</b>') + '</span>').join("");
      return e; };
    const dA = String(P.a).split(""), dB = String(P.b).padStart(3, " ").split("").map(c => c === " " ? null : c);
    const Wr = { F, bw, bh, W, a: mk(dA, "pvs-a"), b: mk(dB, "pvs-b"), q: mk([null, null, null], "pvs-q", true) };
    Wr.minus = add(par, "div", "pv-op pvs-minus", "font-size:" + px(F * 1.1)); Wr.minus.textContent = "−";
    Wr.line = add(par, "i", "pv-vc-line pvs-wline", "width:" + px(W + F * 1.25));
    /* the rows at x, ys (a - b - answer); aTo: the first number alone (above the table, then into the sum) */
    Wr.at = (x, ys)=>{ setXY(Wr.a, x, ys[0] - bh / 2); setXY(Wr.b, x, ys[1] - bh / 2); setXY(Wr.q, x, ys[2] - bh / 2);
      setXY(Wr.minus, x - F * 1.02, ys[1] - F * .62); setXY(Wr.line, x - F * 1.15, (ys[1] + ys[2]) / 2 - 3); };
    Wr.aTo = (x, y, ms)=> ms ? glide(Wr.a, { x, y: y - bh / 2 }, ms, true) : (setXY(Wr.a, x, y - bh / 2), Promise.resolve());
    Wr.at(o.x, o.ys);
    if(o.heads){ Wr.heads = add(par, "div", "pvs-heads", "width:" + px(W) + ";gap:" + px(gap));
      Wr.heads.innerHTML = KINDS.map(k => '<span class="pvh-th-' + k + '" style="width:' + px(bw) + ';font-size:' + px(Math.max(18, F * .36)) + '">' + WORD[k] + '</span>').join("");
      setXY(Wr.heads, o.x, o.ys[0] - bh / 2 - F * 2.05); }
    const box = (row, k)=> Wr[row].querySelector(".pvs-d" + k);
    Wr.box = box; Wr.ans = k => box("q", k);
    Wr.all = ()=> [Wr.a, Wr.b, Wr.q, Wr.minus, Wr.line].concat(Wr.heads ? [Wr.heads] : []);
    /* an exchange: the lender's shown value is struck (a diagonal cut) and its new one goes above it; so is the borrower's */
    /* (round 3, point 2: "the cut should be little bigger almost touching the corner border of that number's box") the box's
       own digit is cut corner to corner of its box (.pvs-cut); a mark above that is struck again keeps its small cut */
    /* (round 6, point 1: "When we show cutting the number show with animation so that kid know how it get cut and how the borrow
       appears") anim: the cut DRAWS across (corner to corner), the old digit greys as it passes, the new value pops up above
       once the line is through */
    Wr.mark = (k, v, anim)=>{ const d = box("a", k); let ex = d.querySelector(".pvs-ex");
      const cur = ex ? ex.lastElementChild : d.querySelector(".pvs-v"); if(cur) cur.classList.add("pvs-x"); if(!ex) d.classList.add("pvs-cut");
      if(anim){ const t = ex ? cur : d; if(t){ t.classList.remove("pvs-cutin"); void t.offsetWidth; t.classList.add("pvs-cutin"); setTimeout(()=> t.classList.remove("pvs-cutin"), 900); } }
      if(!ex){ ex = document.createElement("span"); ex.className = "pvs-ex"; d.appendChild(ex); }
      const n = document.createElement("b"); n.textContent = String(v); ex.appendChild(n);
      if(anim){ n.classList.add("pvs-exin"); setTimeout(()=> n.classList.remove("pvs-exin"), 1000); } else pop(ex); return n; };
    /* the cut's sound: a quick pencil swish (filtered noise sliding down) */
    const cutSfx = ()=>{ try{ const a = _ac(); if(!a) return; const t = a.currentTime, n = Math.floor(a.sampleRate * .26), buf = a.createBuffer(1, n, a.sampleRate), dd = buf.getChannelData(0);
        for(let i = 0; i < n; i++) dd[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * i / n);
        const sr = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(); sr.buffer = buf; f.type = "bandpass"; f.Q.value = 1.4;
        f.frequency.setValueAtTime(5200, t); f.frequency.exponentialRampToValueAtTime(1400, t + .24); g.gain.value = .3;
        sr.connect(f).connect(g).connect(a.destination); sr.start(t); }catch(e){} };
    /* the borrowed ten travels: a "+10" chip leaves the lender's new value, arcs over to the borrower's digit and drops on it */
    const at = d =>({ x: (d.parentElement._x || 0) + d.offsetLeft + d.offsetWidth / 2, y: (d.parentElement._y || 0) + d.offsetTop });
    Wr.carry = async (from, to)=>{ const p0 = at(box("a", from)), p1 = at(box("a", to)), fs = Math.round(F * .5);
      const c = add(par, "b", "pvs-ten", "font-size:" + px(fs)); c.textContent = "+10"; setXY(c, p0.x, p0.y - F * 1.25);   // (above the new value - never over it)
      try{ playSfxFile("tt_tray_fly", .45); }catch(e){}
      if(typeof gsap === "undefined" || K.reduce()){ await K.wait(300); c.remove(); return; }
      const dx = p1.x - p0.x, lift = -F * .35;
      await new Promise(r => gsap.timeline({ onComplete: r })
        .fromTo(c, { scale: .2, opacity: 0 }, { scale: 1.15, opacity: 1, duration: .26, ease: "back.out(3)" })
        .to(c, { keyframes: [{ x: dx * .5, y: lift, rotation: dx > 0 ? 10 : -10, duration: .34, ease: "power1.out" }, { x: dx, y: F * .6, rotation: 0, scale: .9, duration: .3, ease: "power2.in" }] })
        .to(c, { scale: 1.3, opacity: 0, duration: .2, ease: "power1.out" }));
      c.remove(); try{ _tone([784, 1175], "sine", .16, .07); }catch(e){} };
    /* (round 5, point 3: "both get updated at the same time") - (round 6, point 1: "how the borrow appears / how borrow works") the
       exchange as a little story the child can follow: the lender is cut and its new value comes up, the borrowed "+10" travels
       across to the next digit, that digit is cut and ITS new value comes up. It returns its promise (callers wait on it) */
    Wr.exchange = st =>{ if(st._exP) return st._exP; st._ex = true;
      return st._exP = (async ()=>{
        if(typeof gsap === "undefined" || K.reduce()){ Wr.mark(st.from, st.fromTop); Wr.mark(st.k, st.top); try{ PVSFX.appear(); }catch(e){} return; }
        cutSfx(); Wr.mark(st.from, st.fromTop, true); await K.wait(300); try{ PVSFX.appear(); }catch(e){} await K.wait(260);
        await Wr.carry(st.from, st.k);
        cutSfx(); Wr.mark(st.k, st.top, true); await K.wait(300); try{ _tone([988, 1319], "triangle", .18, .06); }catch(e){} await K.wait(320);
      })(); };
    Wr.settle = ()=> false;
    /* (points 5 / 6) File6's light on a number being said: the whole box yellow - a row (the number) or one digit */
    /* (round 3, point 2: "when we highlight the numbers do not highlight the cut number as we subtract from the number above")
       a digit that has been exchanged lights its NEW value (the mark above it), never the struck one */
    const realD = r => [...Wr[r].querySelectorAll(".pv-d")].filter(d => !d.classList.contains("pvs-blank"));
    const litEl = d =>{ const ex = d.querySelector(".pvs-ex"); return ex && ex.lastElementChild ? ex.lastElementChild : d; };
    const litOne = (d, on)=>{ const ex = d.querySelector(".pvs-ex"); if(ex) [...ex.children].forEach(b => b.classList.remove("pvs-lit"));
      d.classList.remove("pvs-lit"); if(on !== false) litEl(d).classList.add("pvs-lit"); };
    /* (round 4, point 3: "when it says «X में से Y घटाने पर Z बचे» highlight the main number not the borrowed number, the
       borrowed number will only get highlight when we have to subtract") a whole number lights its digits as written; a
       digit lit alone (its column being subtracted) lights its new value */
    const litMain = (d, on)=>{ const ex = d.querySelector(".pvs-ex"); if(ex) [...ex.children].forEach(b => b.classList.remove("pvs-lit")); d.classList.toggle("pvs-lit", on !== false); };
    Wr.lit = (r, on)=> realD(r).forEach(d => litMain(d, on));
    Wr.litD = (r, k, on)=>{ const d = box(r, k); if(d && !d.classList.contains("pvs-blank")) litOne(d, on); };
    Wr.unlit = ()=>{ ["a", "b", "q"].forEach(r => Wr.lit(r, false)); Wr[ "a" ].querySelectorAll(".pvs-warn").forEach(e => e.classList.remove("pvs-warn")); Wr.b.querySelectorAll(".pvs-warn").forEach(e => e.classList.remove("pvs-warn")); };
    /* a target of a line's light (data.cues.lit_<role>): "a" | "b" | "q" a number, "a.o" a digit (its new value), "a.o.old"
       the digit's box as first written (struck); a final "!" lights it amber (too few) instead of yellow */
    Wr.mk = (tg, on)=>{ const warn = tg.endsWith("!"), t = tg.replace("!", "").split(".");
      if(t.length === 1){ Wr.lit(t[0], on); return; }
      const d = box(t[0], t[1]); if(!d || d.classList.contains("pvs-blank")) return;
      if(warn || t[2] === "old"){ d.classList.toggle(warn ? "pvs-warn" : "pvs-lit", on !== false); return; }
      litOne(d, on); };
    Wr.amber = k =>{ ["a", "b"].forEach(r =>{ const d = box(r, k); if(!d) return; d.classList.remove("pvs-amb"); void d.offsetWidth; d.classList.add("pvs-amb"); setTimeout(()=> d.classList.remove("pvs-amb"), 900); }); };
    Wr.cur = (k, on)=>{ const d = Wr.ans(k); d.classList.toggle("pvs-cur", on !== false); if(d.classList.contains("pv-qd")) d.innerHTML = on !== false ? '<span class="pv-caret">|</span>' : "?"; };
    /* (round 20, point 1: "The answer digit cards remain green throughout. Instead, they should turn green only when the correct
       digit/number is placed in its correct position, and then revert to their normal color") green as it lands, then the
       normal box (File1's settleGreen / .pv-settled) */
    Wr.set = (k, v)=>{ const d = Wr.ans(k); d.classList.remove("pv-qd", "pvs-cur", "pvs-wr", "pvs-given", "pvs-typed", "pvs-lit"); d.classList.add("pv-df"); d.textContent = String(v); pop(d); settleGreen(d); };
    /* a whole answer just put in (a card's / a can's number, the last digit typed): its digits green once more, then normal */
    Wr.done = ()=> realD("q").forEach(d =>{ if(d.classList.contains("pv-df")) settleGreen(d, 1300); });
    Wr.show = (k, v, cls)=>{ const d = Wr.ans(k); d.classList.remove("pv-qd"); d.textContent = String(v); if(cls) d.classList.add(cls); };
    /* a wrong digit: shown amber for a moment (File1's keypad box), then the box is back to its caret / "?" */
    Wr.flash = (k, v)=>{ const d = Wr.ans(k); d.textContent = String(v); d.classList.add("pvs-wr"); K.shake(d, 7);
      setTimeout(()=>{ if(!d.classList.contains("pv-df")){ d.classList.remove("pvs-wr"); d.innerHTML = d.classList.contains("pvs-cur") ? '<span class="pv-caret">|</span>' : "?"; } }, 800); };
    return Wr;
  }

  /* ---- File1's keypad (point 9): its 3 x 4 pad - 1-9, then 0 in the middle (no back key, no tick: each digit is checked as
     it is typed) ---- */
  /* (round 8: "bring back the old keypad, I don't need 5x2 keypad"; round 9: "the design would be same as it was earlier, just we'll
     play with size of table") File1's 3 x 4 pad exactly as before (1-9, then 0; keys 84 x 70): PAD3 is its size at scale 1 */
  const PAD3 = { w: 3 * 84 + 2 * 12 + 2 * 16 + 2 * 4, h: 4 * 70 + 3 * 12 + 2 * 16 + 2 * 4 };
  function keypad(par){
    const el = add(par, "div", "pv-pad pv-pad-3 pv-pad-digits pvs-pad3 pv-hide"), keys = {};
    ["1", "2", "3", "4", "5", "6", "7", "8", "9", "⌫", "0", "✓"].forEach(dg =>{ const b = add(el, "button", "pv-key" + (dg === "⌫" ? " pv-back" : dg === "✓" ? " pv-ok" : ""));
      b.type = "button"; b.textContent = dg === "⌫" || dg === "✓" ? "" : dg; b._k = dg; if(dg !== "⌫" && dg !== "✓") keys[dg] = b; });
    return { el, keys,
      place(R){ const w = el.offsetWidth || PAD3.w, h = el.offsetHeight || PAD3.h; el.style.scale = R.k ? String(R.k) : ""; el.style.setProperty("--pk", R.k ? String(R.k) : "1"); setXY(el, R.x + (R.w - w) / 2, R.y + (R.h - h) / 2); },
      reset(){ Object.values(keys).forEach(b => b.classList.remove("locked", "hint-on")); },
      only(dg){ Object.values(keys).forEach(b =>{ b.classList.add("locked"); b.classList.remove("hint-on"); }); keys[dg].classList.remove("locked"); keys[dg].classList.add("hint-on"); },
      open(on){ const was = el.classList.contains("pv-hide"); el.classList.toggle("pv-hide", on === false); if(on !== false && was) pop(el); },
      on(fn){ Object.values(keys).forEach(b => b.onclick = ()=> fn(b._k, b)); } };
  }


  /* ---- (round 3, point 6) THE BOT of G1-G3 / P1-P3: "some kind of bot that will be discharged, in which the number that needs
     to be subtracted will be there and after correct attempt the numbers will be goes there with cool animation and sfx and
     bot will be charged, and in wrong attempt it bot will wiggle/or show some error with sfx, also the bot's design will be
     simple so that main focus will be on the numbers, and numbers will be bigger". A plain rounded body whose screen IS the
     written sum (big digits); two eyes and a battery on its top bezel, a short antenna, two stubby arms. Discharged: eyes shut,
     battery empty (its first cell blinking), screen dim. Each right answer sends a spark into the battery; full: it wakes
     (eyes open, antenna lit, a hop). A wrong answer: it shakes, its screen edge flashes, a short buzz. ---- */
  /* (round 21, row 9: "increase its eyes area so that its visible") top 46 -> 58: room for eyes 40 px tall */
  const BOT_K = { side: 14, top: 58, bot: 16, padX: 18, padT: 10, padB: 16 };
  const botBox = S =>{ const sw = S.lead + S.dw + .25 * S.F + 2 * BOT_K.padX, sh = BOT_K.padT + S.H + BOT_K.padB;
    return { w: sw + 2 * BOT_K.side, h: BOT_K.top + sh + BOT_K.bot, sw, sh, sx: BOT_K.side + BOT_K.padX + 1.18 * S.F, sy: BOT_K.top + BOT_K.padT + S.up }; };
  function bot(par, B, cells){
    /* (round 12, point 1) Codex's shell: .vb-art. (round 15: "Why didn't you added instruction to generate bot assets?") and its
       parts, each only when its picture ships (codex.md): jet boots, arms, antenna (+ lit), head slot, screen (+ lit), and the
       battery meter (drawn for 3 cells, so only then). Eyes, flames, shadow and the meter's cells stay drawn: they move */
    const PARTS = [["vb_body", "vb-art"], ["vb_arm", "vb-art-arm"], ["vb_antenna", "vb-art-ant"], ["vb_antenna_on", "vb-art-anton"],
                   ["vb_slot", "vb-art-slot"], ["vb_screen", "vb-art-scr"], ["vb_screen_on", "vb-art-scron"]];
    const artCls = PARTS.filter(([n])=> codexArt(n)).map(([, c])=> " " + c).join("") + (cells === 3 && codexArt("vb_meter") ? " vb-art-meter" : "");
    const el = add(par, "div", "vb-bot vb-off pv-hide" + artCls, "width:" + px(B.w) + ";height:" + px(B.h));
    /* (round 5, point 4: "the bot should have jet (something that iron man has in his leg) so that it look like its floating")
       two jet boots under it with flickering flames and a soft shadow on the floor far below; a slot on its head takes the
       battery (feed) */
    /* (round 21, row 7: "instead of flame in the bot add wheel" - the wheel picture: a blue base, two wheels with glowing hubs) the jet
       boots and their flames are gone: it stands on a wheel base, its shadow on the floor under the wheels */
    el.innerHTML = '<i class="vb-shadow"></i><i class="vb-wheels"><i class="vb-wheel vb-wheel-l"><i></i></i><i class="vb-wheel vb-wheel-r"><i></i></i></i>' +   // (round 22, row 1: "remove that blue part below the bot") .vb-wheels only places the two wheels - no base
      '<i class="vb-slot"></i><i class="vb-ant"><b></b></i><i class="vb-arm vb-arm-l"></i><i class="vb-arm vb-arm-r"></i>' +
      '<div class="vb-body"><div class="vb-face"><i class="vb-eye"></i><i class="vb-eye"></i></div>' +
      '<div class="vb-batt" aria-hidden="true">' + Array.from({ length: cells }, ()=> '<i class="vb-cell"></i>').join("") + '</div>' +
      '<div class="vb-screen" style="left:' + px(BOT_K.side) + ';top:' + px(BOT_K.top) + ';width:' + px(B.sw) + ';height:' + px(B.sh) + '"></div></div>';
    const cl = [...el.querySelectorAll(".vb-cell")]; let lv = 0;
    const cls = (c, ms)=>{ el.classList.remove(c); void el.offsetWidth; el.classList.add(c); if(ms) setTimeout(()=> el.classList.remove(c), ms); };
    /* (MT03A01_L02_S07 round 27: "Jab correct battery yani answer select krte hain to robot ke pas jata hain, jisme answer jata h (answer
       slot on the top of bot), wo wahi rehta hain movement ni hoti usme but robot hilta h") two of the bot's beats are CSS on the bot
       alone - the gulp as the battery goes in (vbGulp - the whole bot since round 29) and the hop when it is full (vbHop) - while its sum (this.ride) is
       separate boxes over its screen, so the answer boxes stood still as the bot squashed and hopped (measured: up to 20 px off it).
       The sum now plays the same keyframes (style.css vbGulp / vbHop - keep the two in step), each box scaled about the bot's middle,
       so it moves as part of the bot. Reduced motion stops the bot's beats (style.css), so nothing moves here either */
    const RIDE = {
      "vb-gulp": { ms: 500, ease: "cubic-bezier(.3,1.5,.5,1)", kf: [{ scale: "1" }, { scale: "1.04 .95", offset: .3 }, { scale: ".98 1.03", offset: .6 }, { scale: "1" }] },
      "vb-hop": { ms: 900, ease: "cubic-bezier(.3,1.4,.5,1)", kf: [{ translate: "0 0", scale: "1 1" }, { translate: "0 6px", scale: "1.04 .95", offset: .18 },
        { translate: "0 -22px", scale: ".98 1.03", offset: .45 }, { translate: "0 0", scale: "1.02 .98", offset: .7 }, { translate: "0 0", scale: "1 1" }] } };
    const rideAlong = (c, ride)=>{ const R = RIDE[c]; if(!R || !ride || !ride.length || K.reduce()) return;
      const cx = el.offsetLeft + el.offsetWidth / 2, cy = el.offsetTop + el.offsetHeight / 2;
      ride.forEach(e =>{ if(!e || !e.isConnected) return; const o = px(cx - e.offsetLeft) + " " + px(cy - e.offsetTop);
        try{ e.animate(R.kf.map(k => Object.assign({ transformOrigin: o, easing: R.ease }, k)), { duration: R.ms }); }catch(x){} }); };
    return { el, cells, get level(){ return lv; },
      place(x, y){ setXY(el, x, y); },
      /* it rolls in from the left */
      show(){ if(!el.classList.contains("pv-hide")) return Promise.resolve(); el.classList.remove("pv-hide"); try{ playSfxFile("tt_panel_open", .45); }catch(e){}
        if(K.reduce()) return Promise.resolve();
        el.classList.add("vb-drive");   // (round 21: on its wheels now - they turn as it rolls in)
        return el.animate([{ translate: "-480px 0", rotate: "-10deg", opacity: 0 }, { translate: "16px 0", rotate: "3deg", opacity: 1, offset: .7 }, { translate: "0 0", rotate: "0deg", opacity: 1 }],
                          { duration: 720, easing: "cubic-bezier(.3,1.1,.5,1)" }).finished.catch(()=>{}).then(()=> el.classList.remove("vb-drive")); },
      /* (round 21, row 8: "its wheels will glow in case of success") the hubs light up and pulse, a bright rising chime */
      glow(){ el.classList.add("vb-glow"); try{ [880, 1109, 1319, 1760].forEach((f, i)=> setTimeout(()=> _tone([f], "sine", .22, .05), i * 70)); }catch(e){} },
      /* (round 21, row 10: "in case of success the bot will go right from left (out of screen) this will add fun element") a rev, a
         short roll back, then off to the right past the stage edge, the wheels turning; its sum (this.ride) goes with it. It stays
         out there (fill) until the page changes */
      async leave(){
        el.classList.add("vb-drive"); revSfx();
        const dx = 1333 - (el._x || 0) + 80;
        if(K.reduce()){ [el].concat(this.ride || []).forEach(e => e.style.visibility = "hidden"); return; }
        const kf = [{ translate: "0 0" }, { translate: "-22px 0", offset: .16 }, { translate: "-22px -3px", offset: .24 }, { translate: Math.round(dx * .3) + "px -2px", offset: .58 }, { translate: dx + "px 0" }];
        setTimeout(()=>{ try{ playSfxFile("sfx_whoosh", .55); }catch(e){} }, 420);
        await Promise.all([el].concat(this.ride || []).map(e => e.animate(kf, { duration: 1500, easing: "cubic-bezier(.45,0,.75,.35)", fill: "forwards" }).finished.catch(()=>{}))); },
      /* n sparks from p (stage px) into the battery, a cell each; the last cell - the bot wakes up */
      async charge(n, p, sc){
        for(let i = 0; i < n && lv < cells; i++){ const c = cl[lv];
          if(p && sc && typeof gsap !== "undefined" && !K.reduce()){ const z = add(sc, "i", "vb-zap"), to = K.centre(c, sc); setXY(z, p.x - 12, p.y - 12);
            try{ playSfxFile("tt_tray_fly", .35); }catch(e){}
            await new Promise(r => gsap.to(z, { keyframes: [{ x: (to.x - p.x) * .45, y: Math.min(to.y, p.y) - p.y - 80, scale: 1.5, duration: .26, ease: "power1.out" },
                                                           { x: to.x - p.x, y: to.y - p.y, scale: .55, duration: .22, ease: "power2.in" }], onComplete: r }));
            z.remove(); }
          c.classList.add("on"); lv++; cls("vb-zing", 520);
          try{ const f = 523.25 * Math.pow(2, (lv - 1) / 3); _tone([f, f * 1.25, f * 1.5], "triangle", .26, .07); }catch(e){}
          await K.wait(120); }
        if(lv >= cells && el.classList.contains("vb-off")){ el.classList.remove("vb-off"); el.classList.add("vb-on"); cls("vb-hop", 950); rideAlong("vb-hop", this.ride);
          try{ playSfxFile("tt_machine_happy", .7); }catch(e){}
          if(sc){ const c = K.centre(el, sc); try{ K.sparkles({ sc }, c.x, c.y - B.h * .42, 16); }catch(e){} }
          await K.wait(650); } },
      /* (round 5, point 4: "The bot is doing overacting, its wiggle too much ... we're not using red color") a small "oops": a
         dip and two soft side-shakes, dizzy amber eyes, an amber screen edge; the sum on its screen (this.ride) shakes with it */
      ride: [],
      err(){ cls("vb-ouch", 900); ouchSfx();
        if(K.reduce()) return;
        const kf = [{ translate: "0 0" }, { translate: "-5px 2px", offset: .2 }, { translate: "5px 0", offset: .45 }, { translate: "-3px 0", offset: .7 }, { translate: "0 0" }];
        [el].concat(this.ride || []).forEach(e =>{ try{ e.animate(kf, { duration: 480, easing: "ease-in-out" }); }catch(x){} }); },
      /* (round 5, point 4: "in right selection of option, the battery will go inside the bot and battery will break and number
         will go inside the answer box") the card flies up to the slot on the bot's head and slides in, a clunk; it cracks
         inside (the screen); returns the screen's middle - where the digits fly out from */
      async feed(card, sc){
        const slot = el.querySelector(".vb-slot"), scr = el.querySelector(".vb-screen"), s0 = K.centre(slot, sc), c0 = K.centre(card, sc);
        const w = card.offsetWidth, h = card.offsetHeight, k = Math.min(.5, slot.offsetWidth * .92 / w);
        const cl = card.cloneNode(true); cl.removeAttribute("id"); cl.classList.add("vb-feed");
        Object.assign(cl.style, { position: "absolute", left: px(c0.x - w / 2), top: px(c0.y - h / 2), width: px(w), height: px(h), margin: "0", visibility: "visible" });
        const fb = cardBox(sc, card); fb.appendChild(cl); card.style.visibility = "hidden";
        if(typeof gsap !== "undefined" && !K.reduce()){
          try{ playSfxFile("tt_tray_fly", .5); }catch(e){}
          const dx = s0.x - c0.x, dy = s0.y - c0.y - h * k * .55;
          await new Promise(r => gsap.to(cl, { keyframes: [{ x: dx * .5, y: Math.min(0, dy) - 90, scale: (1 + k) / 2, rotation: -8, duration: .34, ease: "power1.out" },
                                                          { x: dx, y: dy, scale: k, rotation: 0, duration: .3, ease: "power2.inOut" }], onComplete: r }));
          await new Promise(r => gsap.to(cl, { y: "+=" + (h * k * 1.1), clipPath: "inset(0% 0% 100% 0%)", duration: .26, ease: "power2.in", onComplete: r }));
        }
        fb.remove(); cls("vb-gulp", 520); rideAlong("vb-gulp", this.ride);
        try{ _tone([98, 74], "square", .12, .05); _tone([196], "triangle", .14, .05); }catch(e){}
        await K.wait(260);
        const p = K.centre(scr, sc); shatter(sc, card, { x: p.x, y: p.y, k: .55 });
        await K.wait(320); return p; } };
  }
  /* (round 21) the bot's motor as it drives off: a low buzz that climbs, through a soft filter */
  function revSfx(){ try{ const c = _ac(); if(!c) return; const t = c.currentTime, o = c.createOscillator(), f = c.createBiquadFilter(), g = c.createGain();
      o.type = "sawtooth"; o.frequency.setValueAtTime(70, t); o.frequency.exponentialRampToValueAtTime(110, t + .35); o.frequency.exponentialRampToValueAtTime(260, t + 1.2);
      f.type = "lowpass"; f.frequency.value = 900; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.07, t + .08); g.gain.setValueAtTime(.07, t + .9);
      g.gain.exponentialRampToValueAtTime(.0001, t + 1.4); o.connect(f).connect(g).connect(c.destination); o.start(t); o.stop(t + 1.45); }catch(e){} }
  /* the bot's "ouch": a cartoon boing (a sine sliding up and back down) under a short buzz */
  function ouchSfx(){ try{ const c = _ac(); if(!c) return; const t = c.currentTime, o = c.createOscillator(), g = c.createGain(); o.type = "sine";
      o.frequency.setValueAtTime(220, t); o.frequency.exponentialRampToValueAtTime(620, t + .12); o.frequency.exponentialRampToValueAtTime(160, t + .42);
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.16, t + .03); g.gain.exponentialRampToValueAtTime(.0001, t + .5);
      o.connect(g).connect(c.destination); o.start(t); o.stop(t + .55); }catch(e){}
    try{ setTimeout(()=> _tone([150, 112], "square", .22, .026), 380); }catch(e){} }
  /* (round 4, point 6: "after correct selection of option the option card will break") the card cracks into shards from its
     middle: each piece flies out and falls, spinning, as a flash rings out - a crack and a glassy tinkle */
  /* (round 5) a copy of a card keeps its look only inside its row's classes (.mq-opts.vb-cards …): a 0-size box at the
     scene's corner that carries them - the copies inside are placed in scene px */
  function cardBox(sc, el){ const b = add(sc, "div", ((el.parentElement && el.parentElement.className) || "") + " vb-feedbox"); return b; }
  function shatter(sc, el, at){
    /* at { x, y, k }: (round 5) break it there, at scale k (inside the bot) - not where it stands */
    const c = at ? { x: at.x, y: at.y } : K.centre(el, sc), w = el.offsetWidth, h = el.offsetHeight, x0 = c.x - w / 2, y0 = c.y - h / 2, sk = at && at.k || 1;
    try{ const a = _ac(); if(a){ const t = a.currentTime, n = Math.floor(a.sampleRate * .22), buf = a.createBuffer(1, n, a.sampleRate), d = buf.getChannelData(0);
        for(let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3);
        const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(); s.buffer = buf; f.type = "highpass"; f.frequency.value = 1800; g.gain.value = .22;
        s.connect(f).connect(g).connect(a.destination); s.start(t); } }catch(e){}
    [2093, 2637, 3136, 2349].forEach((f, i)=> setTimeout(()=>{ try{ _tone([f], "sine", .16, .035); }catch(e){} }, 60 + i * 70));
    const fl = add(sc, "i", "vb-flash", "left:" + px(c.x) + ";top:" + px(c.y)); setTimeout(()=> fl.remove(), 600);
    try{ K.sparkles({ sc }, c.x, c.y, 14); }catch(e){}
    if(K.reduce() || typeof gsap === "undefined") return;
    const box = cardBox(sc, el); setTimeout(()=> box.remove(), 1400);
    const wrap = at ? add(box, "div", "vb-shwrap", "left:" + px(x0) + ";top:" + px(y0) + ";width:" + px(w) + ";height:" + px(h) + ";scale:" + sk) : null;
    const ring = [[0, 0], [34, 0], [68, 0], [100, 0], [100, 50], [100, 100], [66, 100], [33, 100], [0, 100], [0, 50]];
    const m = [48 + Math.random() * 6, 44 + Math.random() * 10];
    ring.forEach((p, i)=>{ const q = ring[(i + 1) % ring.length], cxp = (m[0] + p[0] + q[0]) / 3, cyp = (m[1] + p[1] + q[1]) / 3;
      const sh = el.cloneNode(true); sh.className = el.className + " vb-shard"; sh.removeAttribute("id"); sh.style.cssText = "";
      Object.assign(sh.style, { position: "absolute", left: px(x0), top: px(y0), width: px(w), height: px(h), margin: "0", visibility: "visible",
        clipPath: "polygon(" + m[0] + "% " + m[1] + "%," + p[0] + "% " + p[1] + "%," + q[0] + "% " + q[1] + "%)", transformOrigin: cxp + "% " + cyp + "%" });
      if(wrap){ sh.style.left = "0px"; sh.style.top = "0px"; wrap.appendChild(sh); } else box.appendChild(sh);
      const dx = (cxp - 50) / 50, dy = (cyp - 50) / 50;
      gsap.to(sh, { x: dx * (120 + Math.random() * 90), y: dy * 70 - 40, rotation: (Math.random() - .5) * 220, duration: .32, ease: "power2.out" });
      gsap.to(sh, { y: "+=" + (220 + Math.random() * 120), opacity: 0, scale: .7, duration: .7, delay: .3, ease: "power2.in", onComplete: ()=> sh.remove() }); }); }

  /* ---- (round 3, points 4 / 6 / 9) the layout of the bot pages: the bot (the sum on its screen) stands on the left under
     Swiftie's circle, the table takes ALL the room to its right - as big as it fits (point 9: "the table looks too small,
     make it big enough so that it remain visible and tappable"). The cards come under the table, the table a little smaller
     and higher (point 4: "when options appears, then make the table little smaller so that it can move little above so that
     there sould some space below"); the keypad comes right of the sum, the table smaller beyond it. Before the bot (G1-G3,
     the band still open): the number over the table in the middle (A0), the + box under them (A).
     Phases: A0 · A · B [bot | table] · C [bot | table over the cards] · K [bot | keypad | table] ---- */
  /* (round 4, points 7 / 9 / 11: "the table looks too small, too much whitespace" · "when the keypad appears the table gets too
     small ... use the upper space as the instruction panel is closed" · "utilise max space") the bot a little narrower
     (digits 58 px), the gaps tighter, every hundreds-per-row choice tried (G3: one per row is 20% bigger), and the table's
     second phase scored too: K the table ON TOP of the right side, the keypad (x .88) under it; C the table over the cards */
  /* (round 6, point 3: "when keypad appear the table get more smaller not even visible clearly") a smaller keypad (x .72, its
     keys still 64 px) so the table keeps most of its size beside / above it */
  /* (round 9: "just we'll play with size of table") the pad at its own File1 size (x 1, keys 84 x 70 px - round 6 had x .72), up to
     x 1.15 where the table leaves room; the TABLE is what gives way while it is up, and grows back after each digit */
  /* (round 10: "move the keypad little down (little) and make it slightly smaller and put near the bot, then make the table
     slightly bigger (as bigger as possible)") the pad at x .9 (keys ~76 x 63 px), right beside the bot, its foot PAD_DROP px below
     the content area (into the floor strip); the table takes the bigger room left: the whole width above the pad, or right of it */
  const PADK_MIN = .9, PAD_DROP = 22;
  function layoutBot(P, A, o){
    /* (round 5, point 6 "I said one row in hundred, I meant horizontally not vertically") the hundreds stand side by side in one
       row; (round 6, point 3: "In g1, g3, P1, P2, P3 ... arrange hundred blocks in two row, and make the blocks as big as possible")
       four or more hundreds go in two rows (3 + 2, 2 + 2) - the table is then tall enough to fill the height beside the bot */
    /* (round 7, point 2: "In all the pages where we have three hundred blocks ... arrange hundred blocks in two row") 3 hundreds
       go 2 + 1 as well (G2, G4) */
    /* (round 10: "if putting hundred blocks in one horizontal row will make the table bigger then go ahead (specially in g4) ...
       otherwise keep it in two row") keypad pages try one row too; it is taken only when it is clearly bigger (score x .95) */
    const cap = caps(P), hc = cap.h, rows = [hc >= 3 ? Math.ceil(hc / 2) : hc];
    if(o.right === "pad" && rows[0] < hc) rows.push(hc);
    const tExtra = cap.t > 10 ? RG : 0, EX = P.steps.some(s => s.lend);
    let F = o.F || 58, S = null, B = null; const yTop = A.ex.y + 12;
    /* (round 5, point 4) JET: the room under it - (round 21, row 7) now its wheel base and wheels (they reach 40 px below it) */
    const JET = 44;
    for(; F >= 44; F -= 2){ S = sumOf(F, EX); B = botBox(S); if(B.h + JET <= A.y1 - yTop) break; }
    const bx = A.x0 + 6, by = Math.max(yTop, Math.min(A.y1 - B.h - JET, A.cy - (B.h + JET) / 2));
    const R = { x0: bx + B.w + 30, x1: A.x1 }; R.w = R.x1 - R.x0;
    const tRowsOf = r => r < hc ? 2 : 1;   // (round 6) two rows of hundreds - two rows of tens
    const geo = (r, s)=> HTO.geom({ cap, hRow: r, tRows: tRowsOf(r), cgK: CG_K, tExtra }, s);
    const pw = PAD3.w * PADK_MIN, phh = PAD3.h * PADK_MIN, GAPK = 20, cw = 3 * MCQ.w + 2 * MCQ.gap, GAPC = 30, ROOMC = 40;
    /* the second phase's size, as a share of the table at its B scale */
    /* (round 6) the keypad phase: the keypad beside the bot, the table either right of it (full height) or above it (full width) */
    const PX0 = bx + B.w + 24, WB = A.x1 - PX0, PY = A.y1 + PAD_DROP - phh;
    const kAbove = g => Math.min(1, (PY - GAPK - A.y0) / g.H, WB / g.W), kRight = g => Math.min(1, A.h / g.H, (WB - pw - GAPK) / g.W);
    const kPad = g => Math.max(kAbove(g), kRight(g));
    const k2 = g => o.right === "pad" ? kPad(g)
                  : o.right === "mcq" ? Math.min(1, (A.h - ROOMC - GAPC - MCQ.h) / g.H, R.w / g.W) : 1;
    let best = null;
    rows.forEach(r =>{ let lo = .3, hi = o.sMax || 2.1; const ok = s =>{ const g = geo(r, s); return g.W <= R.w && g.H <= A.h; };
      if(!ok(lo)) return; for(let i = 0; i < 24; i++){ const m = (lo + hi) / 2; if(ok(m)) lo = m; else hi = m; }
      /* (round 4, point 9 "when the keypad appear the table get too small ... make it bigger") the keypad phase counts
         double: P3's five hundreds go 3 + 2, so the table by the keypad is 866 px wide, not 612 */
      const sc2 = lo * k2(geo(r, lo)), score = (lo + (o.right === "pad" ? 2 : 1) * sc2) * (r === rows[0] ? 1 : .95);
      if(!best || score > best.score + 1e-6) best = { s: lo, r, score }; });
    if(!best) best = { s: .3, r: rows[0] };
    const tRows = tRowsOf(best.r);
    /* (round 5, points 6 / 11: one row of hundreds makes the table wide and low - beside the bot it left big empty bands) STACKED:
       the table across the top, right of Swiftie's circle, the bot under it on the left and the cards / keypad beside the bot -
       taken when it makes the table clearly bigger */
    const X0s = (A.ex ? A.ex.x : A.x0) + 12, Rsw = A.x1 - X0s, byS = A.y1 - B.h - JET, Hs = byS - 18 - A.y0;
    const need = o.right === "mcq" ? cw : o.right === "pad" ? pw : 0, fitsRight = bx + B.w + 30 + need <= A.x1;
    let sS = 0; { let lo = .3, hi = o.sMax || 2.1; const ok = s =>{ const q = geo(best.r, s); return q.W <= Rsw && q.H <= Hs; };
      if(ok(lo)){ for(let i = 0; i < 24; i++){ const m = (lo + hi) / 2; if(ok(m)) lo = m; else hi = m; } sS = lo; } }
    const wK = o.right === "pad" ? 2 : 1, sideScore = best.s + wK * best.s * k2(geo(best.r, best.s)), stack = fitsRight && sS * (1 + wK) > sideScore * 1.05;
    /* (round 20, point 8: "G1, G2, G3: show the bot from the beginning with both numbers; no number on top of the table") BP, the
       build phase: the bot (the whole sum on its screen) where it stands, the table in the room right of it, the + box under it */
    const bpOf = (g, botAt, sum)=>{ const x0 = bx + B.w + 30, w = A.x1 - x0, GT = 22, k = Math.min(1, w / g.W, (A.h - GT - BAR_H) / g.H);
      const t = A.y0 + Math.max(0, (A.h - g.H * k - GT - BAR_H) / 2), table = { x: x0 + (w - g.W * k) / 2, y: t, k };
      return { top: Math.min(t, botAt.y), table, bot: botAt, sum, plus: { cx: x0 + w / 2, y: t + g.H * k + GT } }; };
    if(stack){
      const g = geo(best.r, sS), ph = {}, by2 = byS, sum = { x: bx + B.sx, ys: S.ys(by2 + B.sy) }, botAt = { x: bx, y: by2 };
      const table = { x: X0s + (Rsw - g.W) / 2, y: A.y0 + Math.max(0, (Hs - g.H) / 2), k: 1 }, rx = bx + B.w + 30, rw = A.x1 - rx;
      ph.B = { top: Math.min(table.y, by2), table, bot: botAt, sum };
      if(o.right === "mcq") ph.C = { top: ph.B.top, table, bot: botAt, sum, right: { x: rx + (rw - cw) / 2, y: by2 + B.h / 2 - MCQ.h / 2, w: cw, h: MCQ.h } };
      if(o.right === "pad") ph.K = { top: ph.B.top, table, bot: botAt, sum, right: { x: rx + 10, y: Math.max(table.y + g.H + 14, Math.min(A.y1 - phh, sum.ys[2] - phh / 2)), w: pw, h: phh, k: PADK_MIN } };
      const t0 = o.closedA ? A.y0 + 8 : A.band + 16, H0 = A.y1 - t0, GN = 30, GT = 22;
      const mid = (extra, gaps)=>{ const k = Math.min(1, (H0 - S.bh - gaps - extra) / g.H, A.w / g.W), blk = S.bh + gaps + g.H * k + extra, t = t0 + Math.max(0, (H0 - blk) / 2);
        return { t, num: { x: A.cx - S.dw / 2, y: t + S.bh / 2 }, table: { x: A.cx - g.W * k / 2, y: t + S.bh + GN, k } }; };
      const a0 = mid(0, GN), a1 = mid(BAR_H, GN + GT);
      ph.A0 = { top: a0.t, table: a0.table, num: a0.num };
      ph.A = { top: a1.t, table: a1.table, num: a1.num, plus: { cx: A.cx, y: a1.table.y + g.H * a1.table.k + GT } };
      ph.BP = bpOf(g, botAt, sum);
      return { cap, s: sS, hRow: best.r, tRows, g, F, sum: S, tExtra, ph, A, bot: B, bx, by: by2, stack: true };
    }
    const g = geo(best.r, best.s), ph = {}, cx = R.x0 + R.w / 2;
    const sum = { x: bx + B.sx, ys: S.ys(by + B.sy) }, botAt = { x: bx, y: by };
    { const ty = Math.max(A.y0, Math.min(A.y1 - g.H, A.cy - g.H / 2)); ph.B = { top: Math.min(by, ty), table: { x: cx - g.W / 2, y: ty, k: 1 }, bot: botAt, sum }; }
    if(o.right === "mcq"){ const k = k2(g), blk = g.H * k + GAPC + MCQ.h, top = A.y0 + Math.max(0, (A.h - ROOMC - blk) / 2);
      ph.C = { top, table: { x: cx - g.W * k / 2, y: top, k }, bot: botAt, sum, right: { x: cx - cw / 2, y: top + g.H * k + GAPC, w: cw, h: MCQ.h } }; }
    /* (round 5, point 8: "move the keypad near the bot as we write we should see where its been written") the keypad stands right
       beside the bot, level with its answer row; while it is up the table fits the room to its right */
    /* (round 6, point 3: "there is too many whitespace that can be utilize") the table takes the bigger of the two rooms: right of
       the keypad (the whole height) or above it (the whole width right of the bot) */
    /* (round 7, point 1: "use as much space as possible and make it as big as possible ... when numpad appear it overlaps the
       table") the table above keeps the biggest size that still leaves room for the keypad, which takes the room left under it,
       centred under the table - never over it. (round 8) the 3 x 4 pad: under the table is still the bigger room for the table
       (G4 / P1: 70% under it, 64% beside it) */
    /* (round 10) the keypad right beside the bot, a little lower; the table in the bigger room: above the pad (the whole width) or
       right of it (the whole height) */
    if(o.right === "pad"){ const ka = kAbove(g), kr = kRight(g);
      const table = ka >= kr ? { x: PX0 + (WB - g.W * ka) / 2, y: A.y0 + Math.max(0, (PY - GAPK - A.y0 - g.H * ka) / 2), k: ka }
                             : { x: PX0 + pw + GAPK + (WB - pw - GAPK - g.W * kr) / 2, y: A.cy - g.H * kr / 2, k: kr };
      ph.K = { top: ph.B.top, table, bot: botAt, sum, right: { x: PX0, y: PY, w: pw, h: phh, k: PADK_MIN } }; }
    /* before the bot (G1-G3): the number over the table in the middle (A0), the + box under them (A) - under the open band, or
       (round 4, point 5: G1 / G2 "the instruction panel will close after introduction so that we can have space for table at
       top") the whole height once it has closed */
    const t0 = o.closedA ? A.y0 + 8 : A.band + 16, H0 = A.y1 - t0, GN = 30, GT = 22;
    const mid = (extra, gaps)=>{ const k = Math.min(1, (H0 - S.bh - gaps - extra) / g.H, A.w / g.W), blk = S.bh + gaps + g.H * k + extra, t = t0 + Math.max(0, (H0 - blk) / 2);
      return { t, num: { x: A.cx - S.dw / 2, y: t + S.bh / 2 }, table: { x: A.cx - g.W * k / 2, y: t + S.bh + GN, k } }; };
    const a0 = mid(0, GN), a1 = mid(BAR_H, GN + GT);
    ph.A0 = { top: a0.t, table: a0.table, num: a0.num };
    ph.A = { top: a1.t, table: a1.table, num: a1.num, plus: { cx: A.cx, y: a1.table.y + g.H * a1.table.k + GT } };
    ph.BP = bpOf(g, botAt, sum);
    return { cap, s: best.s, hRow: best.r, tRows, g, F, sum: S, tExtra, ph, A, bot: B, bx, by };
  }

  /* ---- (round 3, point 5: "after correct attempt, the option's number will fly and goes inside the answer box with some cool
     animation and sfx") the digits of `v` leave `from` (a card / a key), rise, swing over the answer row and drop each into
     its box - a pop of sparkles and a rising chime as each lands. land(k, digit) writes it ---- */
  async function flyDigits(sc, from, v, W, land){
    const ds = String(v).split(""), ks = KINDS.slice(3 - ds.length);
    if(K.reduce() || typeof gsap === "undefined"){ ks.forEach((k, i)=> land(k, ds[i])); await K.wait(300); return; }
    const a = K.centre(from, sc), fs = Math.max(40, Math.min(64, parseFloat(getComputedStyle(from).fontSize) || 56)), cw = fs * .64;
    const tg = ks.map(k => K.centre(W.ans(k), sc)), mx = tg.reduce((s, p)=> s + p.x, 0) / tg.length, my = Math.min(...tg.map(p => p.y)) - W.bh * 1.2;
    try{ playSfxFile("tt_tray_fly", .6); K.sparkles({ sc }, a.x, a.y, 10); }catch(e){}
    const els = ds.map((dg, i)=>{ const e = add(sc, "div", "vb-fly", "font-size:" + px(fs)); e.textContent = dg;
      setXY(e, a.x + (i - (ds.length - 1) / 2) * cw - cw / 2, a.y - fs * .6); return e; });
    const tl = gsap.timeline(), k1 = W.F / fs;
    els.forEach((e, i)=>{ const sx = e._x + cw / 2, sy = e._y + fs * .6, t = .26 + i * .1;
      tl.to(e, { y: -40, scale: 1.3, duration: .24, ease: "back.out(3)" }, i * .05)
        .to(e, { keyframes: [{ x: mx + (i - (ds.length - 1) / 2) * cw * 1.5 - sx, y: my - sy, rotation: (i - 1) * 14, scale: 1.15, duration: .48, ease: "power2.out" },
                             { x: tg[i].x - sx, y: tg[i].y - sy, rotation: 0, scale: k1, duration: .3, ease: "power2.in" }] }, t)
        .call(()=>{ e.remove(); land(ks[i], ds[i]); try{ K.sparkles({ sc }, tg[i].x, tg[i].y, 8); const f = 659.25 * Math.pow(2, i / 4); _tone([f, f * 1.5], "sine", .2, .08); }catch(_){} }, null, t + .78); });
    await new Promise(r => tl.eventCallback("onComplete", r));
    try{ playSfxFile("tt_success_chime", .45); }catch(e){}
  }

  /* the right answer, a digit at a time into the answer boxes (green), इकाई first */
  const fill = (C, W, P)=>{ const n = String(P.a - P.b).length;
    KINDS.forEach((k, i)=>{ if(i >= 3 - n) setTimeout(()=>{ if(C.alive()) W.set(k, P.R[k]); }, (2 - i) * 150); }); };

  /* (point 8) the instruction band closes into Swiftie's circle; the page's layer, shown smaller under the open band
     (intro), grows into its place */
  function intro(Wd, A, top){ if(!A.band || document.body.classList.contains("band-mini")) return 1;
    const k = Math.min(1, (A.y1 - A.band) / Math.max(1, A.y1 - top)); if(k < .999){ Wd.style.transformOrigin = px(A.cx) + " " + px(A.y1); Wd.style.scale = String(k); } return k; }
  async function closeBand(C, Wd){ if(document.body.classList.contains("band-mini") && (!Wd || !Wd.style.scale || Wd.style.scale === "1")) return;
    document.body.classList.add("band-mini"); try{ PVSFX.move(); }catch(e){}
    const k = Wd ? parseFloat(Wd.style.scale || "1") : 1;
    if(Wd && k < .999){ if(!K.reduce()) Wd.animate([{ scale: String(k) }, { scale: "1" }], { duration: 560, easing: "cubic-bezier(.45,.05,.35,1)" }); Wd.style.scale = "1"; }
    await C.wait(600); }

  return { LEFT, RIGHT, AREA, BAR_H, MCQ, PAD, plan, caps, sumOf, botBox, layout, layoutBot, bot, table, written, keypad, fill, flyDigits, shatter, intro, closeBand };
})();

/* a page's idle reminder: after IDLE_MS of quiet the last line plays again (with its animation). (user 2026-12-14: «for the
   inactivity VOs, nudges rule follow my file1») File1's rule, as its pages run it: the 1st reminder is the line only; from the 2nd
   on the hand points at at() AS the line starts (the visual and the line together, its nudge sound with the hand's first show),
   again every IDLE_MS of quiet until the child acts - it was put up only once the line had ended */
function HTOS_idle(C, I){
  let t = 0;
  I = Object.assign({ on: false, busy: false, line: null, at: null, now: false, pulse: null }, I || {});
  I.arm = ()=>{ clearTimeout(t); if(!I.on) return;
    t = pvIdleT(()=>{ if(!I.on || !C.alive() || I.busy) return;
      /* (checklist: the 1st reminder is the line only) - I.now (round 20, point 7, T3: "Add a hand nudge on blocks after 12 seconds
         of inactivity"): the hand with the 1st reminder too */
      if(I.now || pvIdleVisual()){ const a = I.at && I.at(); if(a) placeNudge(a); }
      /* (round 26 - File1 G1, SME 2026-12-15: "It should pulsate from the first inactivity trigger itself") I.pulse: what pulses with
         every reminder, the 1st too (P1-P3: the open keypad) */
      { const p = I.pulse && I.pulse(); if(p) PVK.repulse(p); }
      I.busy = true;
      /* (round 21, row 2) PV_IDLE: the last line from its last sentence (its lights from there on) */
      Promise.resolve(typeof I.line === "function" ? I.line(PV_IDLE) : I.line ? C.cue(I.line, [], PV_IDLE) : null)
        .then(()=>{ I.busy = false; I.arm(); }, ()=>{}); }, IDLE_MS); };
  I.start = ()=>{ I.on = true; I.arm(); };
  I.stop = ()=>{ I.on = false; clearTimeout(t); stopNudge(); };
  return I;
}

/* the lines of a page: say / cue as the context's, plus (point 7) each line's replay WITH its lights for the speaker and the
   idle reminders (C.fx), and (points 5 / 6) the numbers lit as a «X में से Y» line says them (data.cues.ab_<role>) */
function HTOS_lines(C, CU, W, T){
  const L = { last: null };
  /* «X में से Y …»: X lights, then Y; Y goes dark once it has been said (round 3, point 2: "386 me se 152 ghatane pe… the 152
     remain highlighted") - and when X is a place («छह इकाइयों में से …») its X blocks pulse until Y comes (round 3, point 3) */
  L.ab = role =>{ const c = CU["ab_" + C.right(role)] || CU["ab_" + role]; if(!c || !W) return []; const [ta, tb, col, te, tz] = c;
    const on = (r, v)=> col === "n" ? W.lit(r, v) : W.litD(r, col, v), blk = T && col !== "n" && T.M.list[col].length;
    const off = Math.min(.985, (te != null ? te : .955) + .03);
    const out = [[ta, ()=>{ on("a", true); if(blk) T.lx(col, true); }], [tb, ()=>{ on("a", false); on("b", true); if(blk) T.lx(col, false); }],
                 [off, ()=>{ on("a", false); on("b", false); if(blk) T.lx(col, false); }]];
    /* (round 4, points 3 / 8) «… घटाने पर Z बचे»: the answer lights as Z is said */
    if(tz != null) out.push([tz, ()=> W.lit("q", true)], [.985, ()=> W.lit("q", false)]);
    return out; };
  /* data.cues.lit_<role>: [[from, to, target], ...] - a number / digit (W.mk) or a table column ("col.t") lit while words are said */
  L.lit = role =>{ const c = CU["lit_" + C.right(role)] || CU["lit_" + role]; if(!c) return [];
    const one = (tg, v)=>{ if(tg.startsWith("col.")){ if(T){ const k = tg.slice(4); T.light(k, v); if(v) T.beat(k, k === "o" ? 60 : 90); } } else if(W) W.mk(tg, v); };
    return c.flatMap(([a, b, tg])=> [[a, ()=> one(tg, true)], [Math.min(.985, b + .04), ()=> one(tg, false)]]); };
  /* (round 3, point 8) a line that answers a wrong tap («अभी इसकी ज़रूरत नहीं …») is not the page's instruction: the idle
     reminder / speaker keep the last instruction */
  const NOLAST = /^(nope)$/;
  /* lights: cues that only light (safe to play again); acts: the page's one-time steps */
  /* o: C.cue's options - (round 21) PV_IDLE from an idle reminder: the line from its last sentence */
  L.cue = (role, lights, acts, o)=>{ lights = (lights || []).concat(L.ab(role), L.lit(role));
    if(C.has(role) && !NOLAST.test(role)){ L.last = role; const lt = lights.slice(); HTO.fx(C, role, q => C.cue(role, lt, q).finally(()=>{ if(W) W.unlit(); if(T && T.active) T.light(T.active, true); })); }
    return C.cue(role, lights.concat(acts || []), o); };
  L.say = (role, o)=> L.cue(role, [], [], o);
  L.sayIf = role => C.has(role) ? L.say(role) : Promise.resolve();
  L.cueIf = (role, lights, acts)=> C.has(role) ? L.cue(role, lights, acts) : Promise.resolve().then(()=> (lights || []).concat(acts || []).forEach(c =>{ try{ c[1](); }catch(e){ console.error(e); } }));
  L.replay = o =>{ const r = L.last; if(!r) return null; const f = C.fx && C.fx[r]; return f ? f(o) : C.cue(r, [], o); };
  return L;
}

/* ============================================================================================
   [pv hto inverse r2] MT03A01_L02_S08 (File3) round 2 (2026-12-18) - the user's 19 points. One story for the lesson: Rohan's
   godown and its truck (decisions D1-D3 in CHANGES.md). Every picture here is drawn in code (inline SVG): the truck, the
   godown, its goods (a heap of 100 boxes, a bundle of 10, a box), the parcels the options sit on, the rubber stamps, the
   bridge. No picture file is needed; real art can replace any of them later (LESSON_RULES V7).
   (round 3, 2026-12-18: "truck is taking too much of space") the truck no longer carries the sentences: it comes only for the
   story's moments, parked in the bay beside the slip, its side showing how many boxes it carries (T.count). The practice's
   gate is gone: the practice is the bridge (ART3.bridge, plank, measure).
   ============================================================================================ */
const ART3 = (function(){
  const K = PVK, { px, add, setXY } = K;
  const r1 = n => Math.round(n * 10) / 10;
  /* the truck's colours: body, its dark edge, its light rim, the cab */
  const TRUCK = {
    orange: { body: "#F6A93B", dark: "#D9821A", light: "#FFD58A", cab: "#3F86D1", cabD: "#2C66A8" },
    blue:   { body: "#5FA8EE", dark: "#2F7BC9", light: "#B9DCFF", cab: "#F6A93B", cabD: "#CF8216" },
    green:  { body: "#6CC46A", dark: "#3E9A3C", light: "#BDEBB9", cab: "#3F86D1", cabD: "#2C66A8" },
    purple: { body: "#A98BEA", dark: "#7A5BC7", light: "#DCCEFA", cab: "#F6A93B", cabD: "#CF8216" },
    teal:   { body: "#3DC3B8", dark: "#1F978D", light: "#A9EAE4", cab: "#F6A93B", cabD: "#CF8216" },
    yellow: { body: "#F7CF3F", dark: "#D3A512", light: "#FFF0A6", cab: "#3F86D1", cabD: "#2C66A8" }
  };
  const WHEEL = r => '<svg viewBox="-50 -50 100 100" aria-hidden="true"><circle r="49" fill="#2B3442"/><circle r="40" fill="#3B4757"/>' +
    '<circle r="27" fill="#C9D4E2"/><circle r="27" fill="none" stroke="#A9B6C7" stroke-width="4"/>' +
    [0, 72, 144, 216, 288].map(a => '<circle cx="' + r1(16 * Math.cos(a * Math.PI / 180)) + '" cy="' + r1(16 * Math.sin(a * Math.PI / 180)) + '" r="4.5" fill="#7E8CA0"/>').join("") +
    '<circle r="8" fill="#7E8CA0"/><rect x="-3" y="-44" width="6" height="12" rx="3" fill="#56667A"/></svg>';

  /* ---- THE TRUCK (side view, facing right): a container whose side is a board for the number sentences (bw x bh, the
     content's own px), a cab with two friendly eyes in its window, three wheels. Its parts move together (L18): the board
     rides in the body. o { bw, bh, color, pad } ---- */
  /* the truck's measures for a board bw x bh: the container W x H, the cab, the wheels' radius, the whole TW x TH */
  function size(bw, bh, pad){
    const P = pad == null ? 14 : pad, W = Math.round(bw + 2 * P), H = Math.round(bh + 2 * P);
    const cabH = Math.round(Math.max(104, Math.min(196, H * .7))), cabW = Math.round(cabH * .8), rW = Math.round(Math.max(22, Math.min(40, cabH * .2)));
    const CH = 16, x0 = W + 8, TW = x0 + cabW + 14, TH = H + CH + Math.round(rW * 1.3) + 6;
    return { P, W, H, cabH, cabW, rW, CH, x0, TW, TH };
  }
  /* (round 3) the biggest truck (its board about 2.3 x as wide as tall) whose whole TW x TH fits maxW x maxH */
  function fit(maxW, maxH){ let best = null;
    for(let bh = 40; bh <= 420; bh += 2){ const z0 = size(10, bh); if(z0.TH > maxH) break;
      const bw = Math.min(Math.round(bh * 2.3), Math.floor(maxW - (z0.TW - 10))); if(bw < bh * 1.5) break;
      best = { bw, bh, Z: size(bw, bh) }; }
    return best || { bw: 120, bh: 52, Z: size(120, 52) }; }
  function truck(par, o){
    const c = TRUCK[o.color || "orange"] || TRUCK.orange;
    const { P, W, H, cabH, cabW, rW, CH, x0, TW, TH } = size(o.bw, o.bh, o.pad);
    const el = add(par, "div", "tk tk-" + (o.color || "orange"), "width:" + px(TW) + ";height:" + px(TH));
    /* (round 4, codex.md) the cab's picture by its colour: truck_cab_blue (the orange truck's), truck_cab_orange (the blue one's) */
    const cabName = c.cab === "#3F86D1" ? "truck_cab_blue" : "truck_cab_orange", cabPic = typeof PIC4 !== "undefined" && PIC4.has(cabName);
    const top = H - cabH, wx0 = x0 + cabW * .2, wx1 = x0 + cabW * .52, wy0 = top + cabH * .14, wy1 = top + cabH * .54;
    const eyes = [0, 1].map(i =>{ const cx = wx0 + (wx1 - wx0) * (.3 + i * .44), cy = (wy0 + wy1) / 2 + 2, rx = cabW * .085, ry = cabH * .12;
      return '<g class="tk-eye" style="transform-origin:' + r1(cx) + 'px ' + r1(cy) + 'px"><ellipse cx="' + r1(cx) + '" cy="' + r1(cy) + '" rx="' + r1(rx) + '" ry="' + r1(ry) + '" fill="#fff" stroke="#0B3D8C" stroke-width="2.5"/>' +
        '<circle class="tk-pupil" cx="' + r1(cx + rx * .28) + '" cy="' + r1(cy + ry * .08) + '" r="' + r1(rx * .52) + '" fill="#0B3D8C"/><circle cx="' + r1(cx + rx * .44) + '" cy="' + r1(cy - ry * .22) + '" r="' + r1(rx * .17) + '" fill="#fff"/></g>'; }).join("");
    const cab = 'M' + x0 + ' ' + (H + 4) + ' V' + (top + 16) + ' Q' + x0 + ' ' + top + ' ' + (x0 + 16) + ' ' + top + ' H' + r1(x0 + cabW * .58) +
      ' L' + r1(x0 + cabW - 8) + ' ' + r1(top + cabH * .46) + ' Q' + (x0 + cabW) + ' ' + r1(top + cabH * .52) + ' ' + (x0 + cabW) + ' ' + r1(top + cabH * .6) + ' V' + (H + 4) + ' Z';
    const win = 'M' + r1(wx0) + ' ' + r1(wy0) + ' H' + r1(x0 + cabW * .55) + ' L' + r1(x0 + cabW * .82) + ' ' + r1(wy1) + ' H' + r1(wx0) + ' Z';
    el.innerHTML =
      '<i class="tk-shadow" style="left:' + px(TW * .04) + ';width:' + px(TW * .92) + ';top:' + px(TH - 12) + '"></i>' +
      '<div class="tk-body"><svg class="tk-svg" viewBox="0 0 ' + TW + ' ' + TH + '" width="' + TW + '" height="' + TH + '" aria-hidden="true">' +
        '<rect x="6" y="' + (H - 2) + '" width="' + (x0 + cabW - 4) + '" height="' + CH + '" rx="8" fill="#3E4B5E"/>' +
        '<rect x="0" y="0" width="' + W + '" height="' + H + '" rx="16" fill="' + c.body + '" stroke="' + c.dark + '" stroke-width="4"/>' +
        '<rect x="8" y="5" width="' + (W - 16) + '" height="8" rx="4" fill="' + c.light + '" opacity=".7"/>' +
        '<path d="M2 ' + (H - 20) + ' H' + (W - 2) + ' V' + (H - 14) + ' Q' + (W - 2) + ' ' + (H - 2) + ' ' + (W - 14) + ' ' + (H - 2) + ' H14 Q2 ' + (H - 2) + ' 2 ' + (H - 14) + ' Z" fill="' + c.dark + '"/>' +
        '<rect class="tk-panel" x="' + (P - 3) + '" y="' + (P - 3) + '" width="' + (o.bw + 6) + '" height="' + (o.bh + 6) + '" rx="14" fill="#FFFDF6" stroke="' + c.dark + '" stroke-width="3"/>' +
        /* (round 4, codex.md) the cab: Codex's picture in the cab's box (the eyes, smile and lamp stay drawn over it) - or drawn */
        (cabPic ? '<image class="tk-cabpic" href="' + PIC4.url(cabName) + '" x="' + x0 + '" y="' + top + '" width="' + (cabW + 14) + '" height="' + (cabH + 8) + '" preserveAspectRatio="none"/>' :
        '<path d="' + cab + '" fill="' + c.cab + '" stroke="' + c.cabD + '" stroke-width="4" stroke-linejoin="round"/>' +
        '<path d="' + win + '" fill="#DDF3FF" stroke="#fff" stroke-width="3" stroke-linejoin="round"/>') + eyes +
        '<path class="tk-smile" d="M' + r1(x0 + cabW * .74) + ' ' + r1(top + cabH * .7) + ' q' + r1(cabW * .09) + ' ' + r1(cabH * .07) + ' ' + r1(cabW * .18) + ' 0" fill="none" stroke="#0B3D8C" stroke-width="3.5" stroke-linecap="round"/>' +
        (cabPic ? '' : '<rect x="' + r1(x0 + cabW * .12) + '" y="' + r1(top + cabH * .64) + '" width="' + r1(cabW * .16) + '" height="6" rx="3" fill="' + c.cabD + '"/>') +
        '<circle class="tk-lamp" cx="' + r1(x0 + cabW - 9) + '" cy="' + r1(H - cabH * .2) + '" r="' + r1(cabH * .07) + '" fill="#FFE58A" stroke="#E7B93C" stroke-width="2.5"/>' +
        (cabPic ? '' : '<rect x="' + (x0 + cabW - 6) + '" y="' + (H - 4) + '" width="20" height="12" rx="5" fill="#A6B3C3"/>') +
      '</svg><div class="tk-board g3-layer" style="left:' + px(P) + ';top:' + px(P) + ';width:' + px(o.bw) + ';height:' + px(o.bh) + '"></div></div>' +
      [W * .2, W * .76, x0 + cabW * .55].map(x => '<i class="tk-wheel" style="left:' + px(x - rW) + ';top:' + px(H + CH - rW * .55) + ';width:' + px(2 * rW) + ';height:' + px(2 * rW) + '">' + WHEEL() + '</i>').join("");
    const body = el.querySelector(".tk-body"), board = el.querySelector(".tk-board");
    const T = { el, body, board, W: TW, H: TH, cW: W, cH: H, P, bw: o.bw, bh: o.bh, x: 0, y: 0 };
    T.place = (x, y)=>{ T.x = x; T.y = y; setXY(el, x, y); return T; };
    /* the board's top-left and the container's mouth (where a box goes in) in the parent's px */
    T.boardAt = ()=>({ x: T.x + P, y: T.y + P });
    T.mouth = ()=>({ x: T.x + W * .5, y: T.y + 6 });
    const cls = (c, ms)=>{ el.classList.remove(c); void el.offsetWidth; el.classList.add(c); if(ms) setTimeout(()=> el.classList.remove(c), ms); };
    const tone = (f, d, v, t)=>{ try{ _tone(f, t || "square", d, v); }catch(e){} };
    /* drive: from dx (px, relative) to its place; the wheels roll and the body rocks while it moves; a soft engine */
    /* parked off the stage, and unseen there: a page shrunk under the open band brings an off-stage spot into view (round 3) */
    T.away = dx =>{ el.style.translate = px(dx) + " 0"; el.classList.add("tk-away"); return T; };
    T.drive = (fromDx, ms, toDx)=>{ ms = ms || 1600; toDx = toDx || 0; el.classList.remove("tk-away");
      try{ playSfxFile("sfx_whoosh", .35); }catch(e){}
      if(K.reduce()){ el.style.translate = toDx ? px(toDx) + " 0" : ""; return Promise.resolve(); }
      el.classList.add("tk-go");
      const a = el.animate([{ translate: px(fromDx) + " 0" }, { translate: px(toDx + (toDx > fromDx ? 10 : -10)) + " 0", offset: .86 }, { translate: px(toDx) + " 0" }],
        { duration: ms, easing: "cubic-bezier(.3,.6,.35,1)", fill: "forwards" });
      return a.finished.catch(()=>{}).then(()=>{ el.classList.remove("tk-go"); el.style.translate = toDx ? px(toDx) + " 0" : ""; try{ a.cancel(); }catch(e){} cls("tk-stop", 520); K.knock(); }); };
    T.driveIn = (fromDx, ms)=> T.drive(fromDx, ms, 0);
    T.driveOut = (toDx, ms)=>{ ms = ms || 1300; el.classList.remove("tk-away"); try{ playSfxFile("sfx_whoosh", .35); }catch(e){}
      if(K.reduce()){ el.style.translate = px(toDx) + " 0"; return Promise.resolve(); }
      el.classList.add("tk-go");
      const a = el.animate([{ translate: "0 0" }, { translate: px(-8) + " 0", offset: .12 }, { translate: px(toDx) + " 0" }], { duration: ms, easing: "cubic-bezier(.55,0,.75,.4)", fill: "forwards" });
      return a.finished.catch(()=>{}).then(()=>{ el.classList.remove("tk-go"); el.style.translate = px(toDx) + " 0"; try{ a.cancel(); }catch(e){} }); };
    /* (round 4, point 2: "when truck return it should return from right") the truck faces left (its drawing mirrored, the number
       on its side still reads right); turn: it turns round where it stands; reverseOut: it backs out (the reversing beeps) */
    T.left = false;
    T.face = left =>{ T.left = !!left; el.classList.toggle("tk-left", T.left); return T; };
    T.turn = ms =>{ ms = ms || 420; const to = !T.left; try{ PVSFX.move(); }catch(e){}
      if(K.reduce()){ T.face(to); return Promise.resolve(); }
      const a = el.animate([{ scale: T.left ? "-1 1" : "1 1" }, { scale: "0.06 1", offset: .5 }, { scale: to ? "-1 1" : "1 1" }], { duration: ms, easing: "ease-in-out", fill: "forwards" });
      return a.finished.catch(()=>{}).then(()=>{ T.face(to); try{ a.cancel(); }catch(e){} }); };
    T.reverseOut = (toDx, ms)=>{ ms = ms || 1700; el.classList.remove("tk-away"); T.beeps(3);
      if(K.reduce()){ el.style.translate = px(toDx) + " 0"; return Promise.resolve(); }
      el.classList.add("tk-go", "tk-rev");
      const a = el.animate([{ translate: "0 0" }, { translate: px(toDx * .08) + " 0", offset: .3 }, { translate: px(toDx) + " 0" }], { duration: ms, easing: "cubic-bezier(.5,0,.7,.4)", fill: "forwards" });
      return a.finished.catch(()=>{}).then(()=>{ el.classList.remove("tk-go", "tk-rev"); el.style.translate = px(toDx) + " 0"; try{ a.cancel(); }catch(e){} }); };
    /* the container's x at f (0..1 of its length) in the parent's px, whichever way the truck faces */
    T.cargoX = f => T.left ? T.x + (T.W - W) + W * f : T.x + W * f;
    /* the horn: two short friendly beeps, the lamp flashes */
    T.honk = ()=>{ cls("tk-honk", 900); tone([523, 659], "square", .1, .05); setTimeout(()=> tone([523, 659], "square", .12, .05), 180); };
    /* a right answer: lamps, a little hop, eyes happy */
    T.happy = ()=>{ cls("tk-happy", 1100); T.honk(); };
    /* a wrong answer: a small side-shake (±5 px, 0.48 s - LESSON_RULES R4), the board's edge amber */
    T.oops = ()=>{ cls("tk-oops", 600); tone([196, 165], "triangle", .16, .05); };
    /* a box dropped in: the body dips */
    T.bump = ()=> cls("tk-bump", 320);
    T.eyes = on => el.classList.toggle("tk-sleep", on === false);
    /* (round 3) the number of boxes it carries, big on its side (SME T1 step 2: "the number 123 is written on it"); null: none */
    T.n = null;
    T.count = n =>{ let c = board.querySelector(".tk-count");
      /* (round 4) no number: the white panel goes too (an empty panel looked like something missing) */
      if(n == null){ if(c) c.remove(); T.n = null; el.classList.add("tk-empty"); return; }
      el.classList.remove("tk-empty");
      if(!c){ c = document.createElement("b"); c.className = "tk-count"; c.style.fontSize = px(Math.round(Math.min(o.bh * .6, o.bw / 3.1))); board.appendChild(c); }
      c.textContent = devNumeral(n); T.n = n; c.classList.remove("tk-cn"); void c.offsetWidth; c.classList.add("tk-cn"); };
    T.count(o.count == null ? null : o.count);
    /* backing up: the reversing beeps */
    T.beeps = n =>{ for(let i = 0; i < (n || 3); i++) setTimeout(()=> tone([988], "square", .09, .035), i * 420); };
    return T;
  }

  /* ---- THE GOODS: one box (a cube's shape), a bundle of ten boxes tied (a rod's shape), a heap of a hundred (a flat's shape:
     ten by ten) - each drawn in its block's own box so it can turn into that block where it stands ---- */
  function goods(kind, w, h){
    const box = (x, y, bw, bh, lw)=> '<rect x="' + r1(x) + '" y="' + r1(y) + '" width="' + r1(bw) + '" height="' + r1(bh) + '" rx="' + r1(Math.min(bw, bh) * .12) +
      '" fill="#DDA766" stroke="#A8743A" stroke-width="' + r1(lw) + '"/><rect x="' + r1(x + bw * .42) + '" y="' + r1(y) + '" width="' + r1(bw * .16) + '" height="' + r1(bh) + '" fill="#F2D39B"/>';
    let s = "";
    if(kind === "o") s = box(2, 2, w - 4, h - 4, 2.4) + '<rect x="' + r1(w * .14) + '" y="' + r1(h * .14) + '" width="' + r1(w * .2) + '" height="' + r1(h * .14) + '" rx="2" fill="#fff" opacity=".7"/>';
    else if(kind === "t"){ const n = 10, bh = (h - 4) / n;
      for(let i = 0; i < n; i++) s += box(2, 2 + i * bh, w - 4, bh - 1, 1.6);
      s += '<rect x="1" y="' + r1(h * .22) + '" width="' + (w - 2) + '" height="3" fill="#8B5A2B"/><rect x="1" y="' + r1(h * .74) + '" width="' + (w - 2) + '" height="3" fill="#8B5A2B"/>'; }
    else { const n = 10, bw = (w - 6) / n, bh = (h - 6) / n;
      s += '<rect x="0" y="0" width="' + w + '" height="' + h + '" rx="6" fill="#C48C4C"/>';
      for(let r = 0; r < n; r++) for(let q = 0; q < n; q++) s += '<rect x="' + r1(3 + q * bw) + '" y="' + r1(3 + r * bh) + '" width="' + r1(bw - 1.2) + '" height="' + r1(bh - 1.2) + '" rx="1.5" fill="' + ((r + q) % 2 ? "#DDA766" : "#E3B074") + '"/>';
      s += '<rect x="' + r1(w * .47) + '" y="0" width="' + r1(w * .06) + '" height="' + h + '" fill="#8B5A2B" opacity=".75"/><rect x="0" y="' + r1(h * .47) + '" width="' + w + '" height="' + r1(h * .06) + '" fill="#8B5A2B" opacity=".75"/>'; }
    return '<svg viewBox="0 0 ' + r1(w) + ' ' + r1(h) + '" width="' + r1(w) + '" height="' + r1(h) + '" aria-hidden="true">' + s + '</svg>';
  }
  /* a piece of goods at (x, y) w x h in par */
  function good(par, kind, x, y, w, h){ const e = add(par, "i", "g3-good g3-" + kind, "width:" + px(w) + ";height:" + px(h)); e.innerHTML = goods(kind, w, h); setXY(e, x, y); e._kind = kind; e._w = w; e._h = h; return e; }
  /* a small cardboard box flying (from a block into the truck, or back) */
  function flyBox(par, w){ const e = add(par, "i", "g3-fly", "width:" + px(w) + ";height:" + px(w * .86)); e.innerHTML = goods("o", w, w * .86); return e; }

  /* ---- THE GODOWN (T1's story, the cover): an open shed - its back wall, roof, sign and floor behind the truck; its left
     door-post IN FRONT of the truck, so the truck really drives in through the door (LESSON_RULES M10). In px of its box w x h:
     the door's gap x 0.13w - 0.24w; the floor at 0.86h ---- */
  function godown(par, x, y, w, h, o){
    o = o || {};
    const back = add(par, "div", "g3-gd g3-gd-back", "width:" + px(w) + ";height:" + px(h)); setXY(back, x, y);
    const fy = h * .86, ry = h * .2, wl = w * .13;
    back.innerHTML = '<svg viewBox="0 0 ' + r1(w) + ' ' + r1(h) + '" width="' + r1(w) + '" height="' + r1(h) + '" aria-hidden="true">' +
      '<rect x="' + r1(wl) + '" y="' + r1(ry) + '" width="' + r1(w - wl - 8) + '" height="' + r1(fy - ry) + '" fill="#FFF1DA"/>' +
      '<rect x="' + r1(wl) + '" y="' + r1(ry) + '" width="' + r1(w - wl - 8) + '" height="' + r1(fy - ry) + '" fill="url(#g3wall)"/>' +
      '<defs><pattern id="g3wall" width="46" height="46" patternUnits="userSpaceOnUse"><path d="M0 45.5H46M45.5 0V46" stroke="#F1DDBB" stroke-width="2"/></pattern></defs>' +
      [.36, .62].map(f => '<rect x="' + r1(w * f) + '" y="' + r1(ry + (fy - ry) * .12) + '" width="' + r1(w * .14) + '" height="' + r1((fy - ry) * .3) + '" rx="8" fill="#D8EEFF" stroke="#C9A77A" stroke-width="4"/>').join("") +
      '<rect x="0" y="' + r1(fy) + '" width="' + r1(w) + '" height="' + r1(h - fy) + '" fill="#E3CCA6"/><rect x="0" y="' + r1(fy) + '" width="' + r1(w) + '" height="5" fill="#CDB287"/>' +
      '<polygon points="' + r1(wl - 26) + ',' + r1(ry + 6) + ' ' + r1(w * .56) + ',' + r1(ry - h * .16) + ' ' + r1(w + 14) + ',' + r1(ry + 6) + '" fill="#5B8FC9" stroke="#3F72A6" stroke-width="6" stroke-linejoin="round"/>' +
      '<rect x="' + r1(w - 22) + '" y="' + r1(ry) + '" width="22" height="' + r1(fy - ry) + '" fill="#E2B985"/>' +
      '</svg>' + (o.sign !== false ? '<b class="g3-gd-sign" style="left:' + px(w * .56) + ';top:' + px(ry - h * .1) + ';font-size:' + px(Math.max(24, h * .065)) + '">गोदाम</b>' : "");
    /* the door-post and the wall left of the door, in front of the truck */
    const front = add(par, "div", "g3-gd g3-gd-front", "width:" + px(wl + 24) + ";height:" + px(h)); setXY(front, x, y);
    front.innerHTML = '<svg viewBox="0 0 ' + r1(wl + 24) + ' ' + r1(h) + '" width="' + r1(wl + 24) + '" height="' + r1(h) + '" aria-hidden="true">' +
      '<rect x="0" y="' + r1(ry) + '" width="' + r1(wl) + '" height="' + r1(fy - ry) + '" fill="#F3D9AE"/>' +
      '<rect x="' + r1(wl - 4) + '" y="' + r1(ry) + '" width="26" height="' + r1(fy - ry + 6) + '" rx="6" fill="#E2B985" stroke="#C9A77A" stroke-width="3"/>' +
      '<rect x="' + r1(wl * .2) + '" y="' + r1(ry + (fy - ry) * .2) + '" width="' + r1(wl * .6) + '" height="' + r1((fy - ry) * .24) + '" rx="6" fill="#D8EEFF" stroke="#C9A77A" stroke-width="3"/></svg>';
    const sign = back.querySelector(".g3-gd-sign");
    return { back, front, x, y, w, h, floor: y + fy, door: { x0: x + wl, x1: x + wl + 24 }, inX: x + wl + 30, sign,
      out(ms){ ms = ms || 520; const els = [back, front];
        if(K.reduce()){ els.forEach(e => e.remove()); return Promise.resolve(); }
        return Promise.all(els.map(e => e.animate([{ opacity: 1 }, { opacity: 0 }], { duration: ms, easing: "ease-in", fill: "forwards" }).finished.catch(()=>{}))).then(()=> els.forEach(e => e.remove())); } };
  }

  /* ---- (round 3, point "better game ideas for p1 to p6") THE BRIDGE: the road on two cliffs with a gap between them, a river
     far below, the shop on the far side. The gap is the start number; the two planks (what is left, what was sent) fill it
     exactly when the slip is right. o { x0, x1 (the scene), g0, g1 (the gap), road (the road's top), bot } - stage px ---- */
  function bridge(par, o){
    const W = o.x1 - o.x0, H = o.bot - o.road + 30, Y = 30, g0 = o.g0 - o.x0, g1 = o.g1 - o.x0;
    const el = add(par, "div", "g3-br", "width:" + px(W) + ";height:" + px(H)); setXY(el, o.x0, o.road - 30);
    el.innerHTML = '<svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" aria-hidden="true">' +
      '<defs><linearGradient id="g3riv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7CC8F2"/><stop offset="1" stop-color="#3E9CD8"/></linearGradient>' +
      '<pattern id="g3rk" width="40" height="30" patternUnits="userSpaceOnUse"><rect width="40" height="30" fill="#B9875A"/><path d="M2 10q10-6 18 0M22 24q8-5 16 0" stroke="#A47446" stroke-width="3" fill="none"/></pattern></defs>' +
      /* the river in the gap */
      '<rect x="' + g0 + '" y="' + (H - 46) + '" width="' + (g1 - g0) + '" height="46" fill="url(#g3riv)"/>' +
      [0, 1, 2].map(i => '<path d="M' + r1(g0 + 30 + i * (g1 - g0 - 60) / 2.6) + ' ' + (H - 26 + (i % 2) * 10) + 'q14 -8 28 0t28 0" stroke="#fff" stroke-width="3" fill="none" opacity=".7"/>').join("") +
      /* the two cliffs */
      '<path d="M0 ' + Y + 'H' + g0 + 'L' + (g0 - 8) + ' ' + (Y + 40) + 'L' + (g0 + 4) + ' ' + (Y + 80) + 'L' + (g0 - 6) + ' ' + (Y + 120) + 'L' + g0 + ' ' + H + 'H0Z" fill="url(#g3rk)" stroke="#8E5F35" stroke-width="3"/>' +
      '<path d="M' + W + ' ' + Y + 'H' + g1 + 'L' + (g1 + 8) + ' ' + (Y + 44) + 'L' + (g1 - 4) + ' ' + (Y + 86) + 'L' + (g1 + 6) + ' ' + (Y + 124) + 'L' + g1 + ' ' + H + 'H' + W + 'Z" fill="url(#g3rk)" stroke="#8E5F35" stroke-width="3"/>' +
      /* grass and the road on each cliff */
      '<rect x="0" y="' + (Y - 6) + '" width="' + g0 + '" height="12" rx="4" fill="#79C45A"/><rect x="' + g1 + '" y="' + (Y - 6) + '" width="' + (W - g1) + '" height="12" rx="4" fill="#79C45A"/>' +
      '<rect x="0" y="' + (Y - 2) + '" width="' + g0 + '" height="10" fill="#8F9DAE"/><rect x="' + g1 + '" y="' + (Y - 2) + '" width="' + (W - g1) + '" height="10" fill="#8F9DAE"/>' +
      /* the bridge's two stone heads at the gap's edges */
      '<rect x="' + (g0 - 18) + '" y="' + (Y - 26) + '" width="18" height="30" rx="4" fill="#9AA7B6" stroke="#6F7E91" stroke-width="3"/>' +
      '<rect x="' + g1 + '" y="' + (Y - 26) + '" width="18" height="30" rx="4" fill="#9AA7B6" stroke="#6F7E91" stroke-width="3"/>' +
      '</svg>';
    return { el, g0: o.g0, g1: o.g1, road: o.road, w: o.g1 - o.g0 };
  }
  /* the shop on the far side (its door to the left), feet on y */
  function shop(par, x, y, w){
    const h = Math.round(w * .78), e = add(par, "div", "g3-shop", "width:" + px(w) + ";height:" + px(h)); setXY(e, x, y - h);
    e.innerHTML = '<svg viewBox="0 0 ' + w + ' ' + h + '" width="' + w + '" height="' + h + '" aria-hidden="true">' +
      '<rect x="' + r1(w * .06) + '" y="' + r1(h * .3) + '" width="' + r1(w * .88) + '" height="' + r1(h * .7) + '" fill="#FFF1DA" stroke="#D5A35E" stroke-width="4"/>' +
      '<path d="M0 ' + r1(h * .32) + 'L' + r1(w * .12) + ' ' + r1(h * .1) + 'H' + r1(w * .88) + 'L' + w + ' ' + r1(h * .32) + 'Z" fill="#F08A3C"/>' +
      [0, 1, 2, 3, 4].map(i => '<path d="M' + r1(i * w / 5) + ' ' + r1(h * .32) + 'q' + r1(w / 10) + ' ' + r1(h * .1) + ' ' + r1(w / 5) + ' 0" fill="' + (i % 2 ? "#fff" : "#F08A3C") + '"/>').join("") +
      '<rect x="' + r1(w * .16) + '" y="' + r1(h * .52) + '" width="' + r1(w * .26) + '" height="' + r1(h * .48) + '" rx="6" fill="#9C6B3A"/>' +
      '<rect x="' + r1(w * .52) + '" y="' + r1(h * .5) + '" width="' + r1(w * .3) + '" height="' + r1(h * .24) + '" rx="6" fill="#D8EEFF" stroke="#C49A63" stroke-width="3"/></svg>' +
      '<b class="g3-shop-sign" style="font-size:' + px(Math.max(16, Math.round(w * .13))) + '">दुकान</b>';
    return e;
  }
  /* a wooden plank w x h (its number card is put on it by the page) */
  function plank(par, w, h, cls){ const e = add(par, "div", "g3-plank " + (cls || ""), "width:" + px(w) + ";height:" + px(h)); e._w = w; e._h = h;
    e.innerHTML = '<i class="g3-pl-grain"></i>'; return e; }
  /* the gap's measure: a line with an arrow at each end, from x0 to x1 at y */
  function measure(par, x0, x1, y){ const e = add(par, "div", "g3-measure", "width:" + px(x1 - x0)); setXY(e, x0, y); e.innerHTML = '<i class="g3-ms-l"></i><i class="g3-ms-r"></i>'; return e; }

  return { TRUCK, size, fit, truck, goods, good, flyBox, godown, bridge, shop, plank, measure };
})();
/* ============================================================================================
   [pv hto inverse r4] MT03A01_L02_S08 (File3) round 4 (2026-12-18) - the user's 13 points. Drawn in code, each replaceable by a
   picture later (codex.md, round 4): the godown LANE of T1 / T3 (its gate on the left, a boom barrier, parallax layers), the
   BALANCE SCALE of P1-P6 (post, beam, two pans, chocks), its WEIGHTS, the two PICTURE BUTTONS (a level scale «बराबर», a tipped
   one «बराबर नहीं») that take the stamps' place, and L4 - moving an element to a place and a size (the centred layouts).
   ============================================================================================ */
/* (round 4, point 13 - codex.md) THE PICTURES: each drawn piece can be replaced by Codex's picture at assets/codex/<name>.webp. A
   picture is used only once its file is on disk (listed in ASSET_SIZES): the body gets the class pic-<name>, which switches the CSS
   from the drawn stand-in to the picture (r4.css, section 9); the truck's cab is swapped in its SVG (ART3.truck). No file: nothing
   changes, nothing is fetched. */
const PIC4 = (function(){
  const key = n => "assets/codex/" + n + ".webp";
  const has = n =>{ try{ return typeof ASSET_SIZES !== "undefined" && Object.prototype.hasOwnProperty.call(ASSET_SIZES, key(n)); }catch(e){ return false; } };
  const mark = ()=>{ try{ Object.keys(ASSET_SIZES).forEach(f =>{ const m = /^assets\/codex\/([a-z0-9_]+)\.webp$/.exec(f); if(m) document.body.classList.add("pic-" + m[1]); }); }catch(e){} };
  if(document.body) mark(); else document.addEventListener("DOMContentLoaded", mark);
  return { has, url: key };
})();
const ART4 = (function(){
  const K = PVK, { px, add, setXY } = K;
  const r1 = n => Math.round(n * 10) / 10;
  const EASE = "cubic-bezier(.45,.05,.35,1)";

  /* ---- L4: an element to (x, y) at scale s (its top-left, CSS scale from 0 0), gliding there from where it is ---- */
  function to(e, x, y, s, ms){
    s = s == null ? (e._s || 1) : s;
    const fx = e._x == null ? x : e._x, fy = e._y == null ? y : e._y, fs = e._s || 1;
    e.getAnimations().filter(a => a._l4).forEach(a => a.cancel());
    setXY(e, x, y); e.style.transformOrigin = "0 0"; e.style.scale = String(s); e._s = s;
    if(!ms || K.reduce() || (Math.abs(fx - x) < .5 && Math.abs(fy - y) < .5 && Math.abs(fs - s) < .001)) return Promise.resolve();
    const a = e.animate([{ translate: px(fx - x) + " " + px(fy - y), scale: String(fs) }, { translate: "0 0", scale: String(s) }], { duration: ms, easing: EASE });
    a._l4 = true; return a.finished.catch(()=>{});
  }

  /* ---- THE LANE (T1 / T3; point 2: "the gate of godam will be on left and its should be visible so that it will give feel of
     truck is entering in godam, you can use parallax effect, but make it more gamified feel"). The bottom strip of the card:
     outside (sky, a hill, the road) left of the gate; the gate (its lintel with the sign, a back post behind the truck, a front
     post in front of it) with a striped boom barrier that lifts for the truck; inside: the back wall with shelves of boxes, the
     floor with its lane line. Three layers for the parallax: far (sky, hill, back wall), mid (road, floor, lintel, back post),
     near (front post, boom, two crates in front). o { x0, x1, y0 (top), floor (the wheels' line), y1, gx (the gate's left) } ---- */
  function lane(par, o){
    const W = o.x1 - o.x0, H = o.y1 - o.y0, F = o.floor - o.y0, G = o.gx - o.x0, GW = 74, LT = 30;
    const layer = (cls, z)=>{ const e = add(par, "div", "g4-ln " + cls, "width:" + px(W) + ";height:" + px(H)); setXY(e, o.x0, o.y0); e.style.zIndex = z; return e; };
    const far = layer("g4-ln-far", 1), mid = layer("g4-ln-mid", 2), near = layer("g4-ln-near", 6);
    /* far: the sky and a hill outside; inside the back wall, its posts, three shelves of boxes */
    const shelf = x =>{ const sw = 150, sy = 16, sh = F - 26; let s = '<rect x="' + x + '" y="' + sy + '" width="' + sw + '" height="' + sh + '" rx="6" fill="none" stroke="#CFA56C" stroke-width="5"/>';
      [.45, .9].forEach(f => s += '<rect x="' + (x - 2) + '" y="' + r1(sy + sh * f) + '" width="' + (sw + 4) + '" height="7" rx="3" fill="#C9995C"/>');
      [[.08, .45, 3], [.1, .9, 2]].forEach(([fx, fy, n])=>{ for(let i = 0; i < n; i++){ const bw = 38, bh = 30, bx = x + sw * fx + i * (bw + 6), by = sy + sh * fy - bh;
        s += '<rect x="' + r1(bx) + '" y="' + r1(by) + '" width="' + bw + '" height="' + bh + '" rx="4" fill="#E6BF86" stroke="#C99A5E" stroke-width="2.5"/><rect x="' + r1(bx + bw * .42) + '" y="' + r1(by) + '" width="' + r1(bw * .16) + '" height="' + bh + '" fill="#F3DAAE"/>'; } });
      return s; };
    const posts = [], shelves = [];
    for(let x = G + GW + 150; x < W; x += 300) posts.push(x);
    [G + GW + 210, G + GW + 520, W - 250].filter(x => x + 150 < W - 10).forEach(x => shelves.push(x));
    far.innerHTML = '<svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" aria-hidden="true">' +
      '<defs><linearGradient id="g4sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#BFE5FF"/><stop offset="1" stop-color="#EAF7FF"/></linearGradient></defs>' +
      '<rect x="-400" y="0" width="' + (G + 420) + '" height="' + F + '" fill="url(#g4sky)"/>' +
      '<ellipse cx="' + r1(G * .35) + '" cy="' + F + '" rx="' + r1(Math.max(120, G * .7)) + '" ry="46" fill="#CDE8BC"/>' +
      '<ellipse cx="' + r1(G * .3) + '" cy="22" rx="34" ry="12" fill="#fff" opacity=".9"/>' +
      '<rect x="' + (G + 20) + '" y="0" width="' + (W - G) + '" height="' + F + '" fill="#F7EAD2"/>' +
      [...Array(Math.ceil(F / 30))].map((_, i)=> '<path d="M' + (G + 20) + ' ' + (i * 30 + 29.5) + 'H' + W + '" stroke="#EFDDBD" stroke-width="2"/>').join("") +
      posts.map(x => '<rect x="' + x + '" y="0" width="14" height="' + F + '" fill="#EAD3AA"/>').join("") +
      shelves.map(shelf).join("") + '</svg>';
    /* mid: the road outside, the floor inside (its lane line), the gate's lintel and back post, the sign */
    mid.innerHTML = '<svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" aria-hidden="true">' +
      '<rect x="-400" y="' + (F - 2) + '" width="' + (G + 440) + '" height="' + (H - F + 2) + '" fill="#A9B6C4"/>' +
      '<rect x="' + (G + 20) + '" y="' + (F - 2) + '" width="' + (W - G) + '" height="' + (H - F + 2) + '" fill="#DCC7A1"/>' +
      '<rect x="-400" y="' + (F - 3) + '" width="' + (W + 400) + '" height="5" fill="#B99C70"/>' +
      '<path d="M' + (G + GW + 30) + ' ' + r1(F + (H - F) / 2) + 'H' + W + '" stroke="#F4E6CC" stroke-width="5" stroke-dasharray="40 30"/>' +
      '<rect x="' + (G + GW - 18) + '" y="' + LT + '" width="18" height="' + (F - LT) + '" fill="#9A6A36"/>' +
      '<rect x="' + (G - 14) + '" y="0" width="' + (GW + 28) + '" height="' + LT + '" rx="6" fill="#B07A3E" stroke="#8E5F2E" stroke-width="3"/>' +
      '</svg><b class="g4-ln-sign" style="left:' + px(G + GW / 2) + ';top:' + px(2) + '">गोदाम</b>';
    /* near: the front post, the boom barrier (pivot on the back post's inner side, the pole across the lane), two crates */
    const pivX = G + GW + 4, pivY = F - 66, BL = 132;
    near.innerHTML = '<svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" aria-hidden="true">' +
      '<rect x="' + (G - 14) + '" y="' + LT + '" width="22" height="' + (F - LT + 4) + '" rx="4" fill="#C68B4A" stroke="#8E5F2E" stroke-width="3"/>' +
      '<rect x="' + (pivX - 8) + '" y="' + (pivY - 6) + '" width="16" height="' + (F - pivY + 6) + '" rx="3" fill="#6F7E91"/>' +
      [W - 118, W - 66].map((x, i)=> '<rect x="' + x + '" y="' + (F - 44 - i * 0) + '" width="48" height="44" rx="5" fill="#E2B57A" stroke="#B5844B" stroke-width="3"/><rect x="' + (x + 20) + '" y="' + (F - 44) + '" width="8" height="44" fill="#F4D9AA"/>').join("") +
      '</svg><i class="g4-boom" style="left:' + px(pivX) + ';top:' + px(pivY - 5) + ';width:' + px(BL) + '"></i><i class="g4-boom-hub" style="left:' + px(pivX - 9) + ';top:' + px(pivY - 9) + '"></i>';
    const boom = near.querySelector(".g4-boom");
    const L = { far, mid, near, boom, els: [far, mid, near], gateX: o.gx, gateW: GW, floor: o.floor };
    /* the boom lifts (a clack), or comes down */
    L.lift = (up)=>{ boom.classList.toggle("up", up !== false); try{ playSfxFile("tt_tray_fly", .18); }catch(e){} };
    /* the camera follows the truck in from outside: the layers start shifted right by P (the far one less, the near one more)
       and slide home with the drive */
    L.pan = (P, ms)=>{ if(K.reduce()) return Promise.resolve();
      const go = (e, k)=> e.animate([{ translate: px(P * k) + " 0" }, { translate: "0 0" }], { duration: ms, easing: "cubic-bezier(.3,.6,.35,1)" }).finished.catch(()=>{});
      return Promise.all([go(far, .45), go(mid, 1), go(near, 1.35)]); };
    /* a drive along the lane: the far wall drifts a little against it, the near crates more (dir +1: the truck goes right) */
    L.drift = (dir, ms)=>{ if(K.reduce()) return;
      [[far, 14], [near, 34]].forEach(([e, d])=> e.animate([{ translate: "0 0" }, { translate: px(-dir * d) + " 0", offset: .55 }, { translate: "0 0" }], { duration: ms, easing: "ease-in-out" })); };
    L.hide = on => L.els.forEach(e => e.classList.toggle("pv-hide", on !== false));
    return L;
  }

  /* ---- a WEIGHT (P1-P6): an iron weight, a ring on top, its number on a plate (F px digits). n null: «?» (P5's smudged one) ---- */
  function weightSize(F){ const pw = Math.round(2.05 * F + 26); return { w: pw + 30, h: Math.round(1.55 * F + 40), ring: 22 }; }
  function weight(par, n, F, cls){
    const S = weightSize(F), e = add(par, "div", "g4-wt " + (cls || ""), "width:" + px(S.w) + ";height:" + px(S.h + S.ring));
    e._w = S.w; e._h = S.h + S.ring; e._F = F;
    e.innerHTML = '<svg viewBox="0 0 ' + S.w + ' ' + (S.h + S.ring) + '" width="' + S.w + '" height="' + (S.h + S.ring) + '" aria-hidden="true">' +
      '<path d="M' + r1(S.w / 2 - 16) + ' ' + (S.ring + 4) + 'a16 16 0 1 1 32 0" fill="none" stroke="#5B6573" stroke-width="7"/>' +
      '<path class="g4-wt-body" d="M' + r1(S.w * .14) + ' ' + (S.ring + 2) + 'H' + r1(S.w * .86) + 'L' + (S.w - 3) + ' ' + (S.ring + S.h - 8) + 'Q' + (S.w - 3) + ' ' + (S.ring + S.h) + ' ' + (S.w - 12) + ' ' + (S.ring + S.h) +
        'H12Q3 ' + (S.ring + S.h) + ' 3 ' + (S.ring + S.h - 8) + 'Z" fill="#6B7686" stroke="#48505C" stroke-width="3" stroke-linejoin="round"/>' +
      '<path d="M' + r1(S.w * .17) + ' ' + (S.ring + 6) + 'H' + r1(S.w * .83) + '" stroke="#97A2B1" stroke-width="5" stroke-linecap="round"/></svg>' +
      '<b class="g4-wt-plate" style="font-size:' + px(F) + ';top:' + px(S.ring + (S.h - 1.25 * F - 6) / 2 + 3) + '">' + (n == null ? "?" : devNumeral(n)) + '</b>';
    if(n == null) e.classList.add("g4-wt-q"); else e.dataset.n = n;
    e._n = n;
    e.setN = v =>{ e._n = v; const b = e.querySelector(".g4-wt-plate"); b.textContent = v == null ? "?" : devNumeral(v); e.classList.toggle("g4-wt-q", v == null);
      if(v == null) delete e.dataset.n; else e.dataset.n = v; K.pop(b); };
    return e;
  }

  /* ---- THE BALANCE SCALE (P1-P6; the user's choice "Balance scale"): a post on a base, the beam pivoting on its top (a dial and
     needle show level), a pan hanging from each end (the weights stand in it), and two chocks holding the pans level until the
     child has judged. Stage px: o { cx, py (the pivot), arm (pivot to a pan's hook), drop (hook to the pan's rim), panW, base } ---- */
  function scale(par, o){
    const el = add(par, "div", "g4-sc"); setXY(el, 0, 0);
    const P = { x: o.cx, y: o.py }, arm = o.arm, drop = o.drop, panW = o.panW, base = o.base;
    const post = add(el, "div", "g4-sc-post"), pw = 34, bw = 260;
    post.innerHTML = '<svg viewBox="0 0 ' + bw + ' ' + (base - o.py + 40) + '" width="' + bw + '" height="' + (base - o.py + 40) + '" aria-hidden="true">' +
      '<path d="M' + (bw / 2 - 86) + ' ' + (base - o.py + 28) + 'Q' + (bw / 2) + ' ' + (base - o.py - 10) + ' ' + (bw / 2 + 86) + ' ' + (base - o.py + 28) + 'Z" fill="#8C6239" stroke="#6E4A28" stroke-width="4" stroke-linejoin="round"/>' +
      '<rect x="' + (bw / 2 - 110) + '" y="' + (base - o.py + 24) + '" width="220" height="14" rx="7" fill="#6E4A28"/>' +
      '<rect x="' + (bw / 2 - pw / 2) + '" y="40" width="' + pw + '" height="' + (base - o.py - 20) + '" rx="8" fill="#B07A45" stroke="#7E5530" stroke-width="4"/>' +
      '<rect x="' + (bw / 2 - pw / 2 + 7) + '" y="48" width="7" height="' + (base - o.py - 40) + '" rx="3" fill="#CF9C64"/></svg>';
    setXY(post, P.x - bw / 2, P.y - 40);
    /* the dial over the pivot (its mark at the top: level) */
    const dial = add(el, "div", "g4-sc-dial"); dial.innerHTML = '<svg viewBox="0 0 120 70" width="120" height="70" aria-hidden="true"><path d="M10 64A54 54 0 0 1 110 64Z" fill="#FFF8E6" stroke="#B07A45" stroke-width="4"/>' +
      '<path d="M60 14V26" stroke="#2E9E4A" stroke-width="5" stroke-linecap="round"/>' + [-40, -20, 20, 40].map(a => '<path d="M60 64L' + r1(60 + 46 * Math.sin(a * Math.PI / 180)) + ' ' + r1(64 - 46 * Math.cos(a * Math.PI / 180)) + '" stroke="#D9BE8E" stroke-width="2.5" stroke-dasharray="2 9"/>').join("") + '</svg>';
    setXY(dial, P.x - 60, P.y - 66);
    const needle = add(el, "i", "g4-sc-needle"); setXY(needle, P.x - 3, P.y - 50);
    /* the beam */
    const bl = 2 * arm + 40, beam = add(el, "div", "g4-sc-beam", "width:" + px(bl) + ";height:22px"); setXY(beam, P.x - bl / 2, P.y - 11);
    beam.innerHTML = '<svg viewBox="0 0 ' + bl + ' 22" width="' + bl + '" height="22" aria-hidden="true"><rect x="2" y="3" width="' + (bl - 4) + '" height="16" rx="8" fill="#C98F52" stroke="#7E5530" stroke-width="3"/>' +
      '<rect x="12" y="6" width="' + (bl - 24) + '" height="4" rx="2" fill="#E4B27A"/>' +
      [20, bl - 20].map(x => '<circle cx="' + x + '" cy="11" r="6" fill="#7E5530"/>').join("") + '</svg>';
    const hub = add(el, "i", "g4-sc-hub"); setXY(hub, P.x - 14, P.y - 14);
    /* the pans: two strings from the hook to the rim, the dish; what stands in a pan is its child (it moves with it) */
    const pan = side =>{ const p = add(el, "div", "g4-sc-pan g4-sc-pan-" + side, "width:" + px(panW) + ";height:" + px(drop + 30));
      p.innerHTML = '<svg viewBox="0 0 ' + panW + ' ' + (drop + 30) + '" width="' + panW + '" height="' + (drop + 30) + '" aria-hidden="true">' +
        '<path d="M' + (panW / 2) + ' 4L14 ' + drop + 'M' + (panW / 2) + ' 4L' + (panW - 14) + ' ' + drop + '" stroke="#8A7A66" stroke-width="3"/>' +
        '<path d="M4 ' + drop + 'H' + (panW - 4) + 'Q' + (panW - 22) + ' ' + (drop + 26) + ' ' + (panW / 2) + ' ' + (drop + 26) + 'Q22 ' + (drop + 26) + ' 4 ' + drop + 'Z" fill="#D8A256" stroke="#9A6A2E" stroke-width="4" stroke-linejoin="round"/>' +
        '<path d="M12 ' + (drop + 4) + 'H' + (panW - 12) + '" stroke="#F0C888" stroke-width="4" stroke-linecap="round"/>' +
        '<circle cx="' + (panW / 2) + '" cy="5" r="6" fill="#7E5530"/></svg>';
      p._side = side; p._items = []; return p; };
    const pans = { L: pan("L"), R: pan("R") };
    /* the chocks under the pans (wooden stands) */
    const chock = side =>{ const c = add(el, "div", "g4-sc-chock"); c._side = side; return c; };
    const chocks = { L: chock("L"), R: chock("R") };
    let th = 0;
    const S = { el, pans, chocks, P, arm, drop, panW, beam, needle, locked: true, get th(){ return th; } };
    /* where a pan hangs for a beam at angle a (deg, + = the right side down) */
    const hook = (side, a)=>{ const r = a * Math.PI / 180, sx = side === "L" ? -1 : 1; return { x: P.x + sx * arm * Math.cos(r), y: P.y + sx * arm * Math.sin(r) }; };
    const put = a =>{ th = a; beam.style.rotate = r1(a) + "deg"; needle.style.rotate = r1(a * 1.6) + "deg";
      ["L", "R"].forEach(s =>{ const h = hook(s, a); setXY(pans[s], h.x - panW / 2, h.y - 4); }); };
    put(0);
    /* the chocks stand on the base's level, under each pan's dish */
    const floorY = base + 28;
    ["L", "R"].forEach(s =>{ const h = hook(s, 0), c = chocks[s], top = h.y - 4 + drop + 26, w = 64; c.style.width = px(w); c.style.height = px(Math.max(16, floorY - top));
      setXY(c, h.x - w / 2, top); });
    S.lock = on =>{ S.locked = on !== false; ["L", "R"].forEach(s =>{ const c = chocks[s];
      if(S.locked){ c.classList.remove("out"); return; }
      c.classList.add("out"); }); try{ if(!S.locked) PVSFX.move(); }catch(e){} };
    /* the beam to angle a, swinging there and settling (a damped swing) */
    S.tilt = (a, ms)=>{ ms = ms || 1500; const a0 = th;
      if(K.reduce()){ put(a); return Promise.resolve(); }
      return new Promise(res =>{ const t0 = performance.now();
        const step = now =>{ const t = (now - t0) / ms; if(t >= 1){ put(a); res(); return; }
          const e = Math.exp(-t * 4.2) * Math.cos(t * Math.PI * 3.4); put(a + (a0 - a) * e); requestAnimationFrame(step); };
        requestAnimationFrame(step); }); };
    /* a weight into a pan (its items side by side, centred, standing on the dish) */
    S.layout = (side, ms)=>{ const p = pans[side], its = p._items, gap = 8, W = its.reduce((s, w)=> s + w._w, 0) + gap * (its.length - 1);
      let x = (panW - W) / 2; its.forEach(w =>{ const y = drop + 6 - w._h; if(ms) to(w, x, y, 1, ms); else setXY(w, x, y); x += w._w + gap; }); };
    S.add = (side, w, ms)=>{ const p = pans[side]; p.appendChild(w); p._items.push(w); S.layout(side, ms); return w; };
    S.remove = (side, w)=>{ const p = pans[side]; p._items = p._items.filter(x => x !== w); };
    S.sum = side => pans[side]._items.reduce((s, w)=> s + (w._n || 0), 0);
    /* the angle the weights give: level when equal, else a clear tip to the heavier side */
    S.want = ()=>{ const l = S.sum("L"), r = S.sum("R"); return l === r ? 0 : (r > l ? 9 : -9); };
    S.settle = ms => S.tilt(S.locked ? 0 : S.want(), ms);
    S.box = { x0: Math.min(P.x - arm - panW / 2, P.x - bw / 2), x1: Math.max(P.x + arm + panW / 2, P.x + bw / 2), y0: P.y - 70, y1: floorY + 14 };
    return S;
  }

  /* ---- the PICTURE BUTTONS (round 4, point 10: "cant we think of something else instead of stamp"; the user's choice "Level or
     tipped scale"): a small scale, level or tipped, and its word. The one tapped comes alive (its beam swings to that state) ---- */
  function scaleIcon(level){
    const a = level ? 0 : 14, r = a * Math.PI / 180, cx = 90, cy = 34, L = 62;
    const hx = s => r1(cx + s * L * Math.cos(r)), hy = s => r1(cy + s * L * Math.sin(r));
    const pan = s => '<g class="g4-sb-pan g4-sb-pan-' + (s < 0 ? "l" : "r") + '" style="--dy:' + r1(s * L * Math.sin(r)) + 'px"><path d="M' + r1(cx + s * L) + ' ' + cy + 'L' + r1(cx + s * L - 22) + ' ' + (cy + 40) + 'M' + r1(cx + s * L) + ' ' + cy + 'L' + r1(cx + s * L + 22) + ' ' + (cy + 40) + '" stroke="#8A7A66" stroke-width="3"/>' +
      '<path d="M' + r1(cx + s * L - 28) + ' ' + (cy + 40) + 'H' + r1(cx + s * L + 28) + 'Q' + r1(cx + s * L) + ' ' + (cy + 58) + ' ' + r1(cx + s * L - 28) + ' ' + (cy + 40) + 'Z" fill="#D8A256" stroke="#9A6A2E" stroke-width="3"/>' +
      '<rect x="' + r1(cx + s * L - 12) + '" y="' + (cy + 22) + '" width="24" height="18" rx="4" fill="#6B7686"/></g>';
    void hx; void hy;
    return '<svg class="g4-sb-svg' + (level ? " g4-sb-level" : " g4-sb-tip") + '" viewBox="0 0 180 122" aria-hidden="true">' +
      '<path d="M66 116Q90 96 114 116Z" fill="#8C6239"/><rect x="85" y="' + cy + '" width="10" height="80" rx="4" fill="#B07A45"/>' +
      '<g class="g4-sb-beam" style="--a:' + a + 'deg"><rect x="' + (cx - L - 6) + '" y="' + (cy - 5) + '" width="' + (2 * L + 12) + '" height="10" rx="5" fill="#C98F52" stroke="#7E5530" stroke-width="2.5"/></g>' +
      pan(-1) + pan(1) + '<circle cx="' + cx + '" cy="' + cy + '" r="7" fill="#7E5530"/></svg>';
  }
  const SBTN = { "बराबर": true, "बराबर नहीं": false };
  function renderScaleBtn(o, v){ o.classList.add("g4-sb"); o.innerHTML = scaleIcon(SBTN[v]) + '<b class="g4-sb-word">' + v + '</b>'; }
  /* the button's scale comes alive */
  function alive(o){ if(!o) return; o.classList.remove("g4-sb-alive"); void o.offsetWidth; o.classList.add("g4-sb-alive"); }

  return { to, lane, weight, weightSize, scale, scaleIcon, renderScaleBtn, alive, SBTN };
})();


/* ============================================================================================
   [pv hto inverse r1] MT03A01_L02_S08 (File3) - addition and subtraction are inverse. Revise round 1 (2026-12-17): the SME deck
   MT03A01_L02_S08_Feedback PPT.pptx + the one-page mock-up of Guided Practice 2 (325 + 218). The shell above (engine, File1's
   HTO kit, File2's HTOS: the tutorial card 52 px from each edge, File1's block sizes - a cube as wide as a rod, the flat ten
   rods - the band closing into Swiftie's circle, the speaker, Play / Next, the phase screens) is File2's (MT03A01_L02_S07), as
   the user asked; File3's pages sit on it:
     HTO_INV     T1 (Rohan's warehouse, then 245 − 123 and put back), T2 (362 − 145 = 217 checked by adding),
                 G1 (437 − 215: take away block by block, predict, put back)
     HTO_FAMILY  part "add" (the bars + two additions) · part "sub" (+ two subtractions)
     HTO_ADD3    G2 (325 + 218 on three tables: add, predict, check by taking away)
     HTO_CHECK   G3 (which check?), G4 (right or wrong?), P1-P6 (the shop's register)
   Every number shown is digits, every number said is Hindi words. Wrong = amber / orange, never red; «शाबाश» only on a first
   try (correct_late). Idle on the guided / practice pages (deck): 7 s - what is to be tapped pulses (+ the hand where it may
   show), 12 s - the question again, and so on.
   ROUND 2 (2026-12-18, the user's 19 points): the lesson is one story - Rohan's godown and its truck (r2_art.js). Here:
   the number sentences can carry their pill on the LEFT (a line on the truck's board is then one row), the cards can be
   parcels, every option set is shuffled on every visit (no fixed order - point 15), a tap acts on ONE block (380 ms lock;
   a tap whose nearest block is not one to take does nothing - point 14), the सही / गलत stamps are words only (point 17),
   and ten blocks that join make room in the next column first (point 9).
   ============================================================================================ */
const HTOI = (function(){
  const K = PVK, { px, add, setXY, glide, pop } = K;
  const KINDS = HTO.KINDS, NEXT = { o: "t", t: "h" }, split = HTO.split3;
  const cells = n => n == null ? [null, null, null] : String(n).padStart(3, " ").split("").map(c => c === " " ? null : c);

  /* the check, column by column from इकाई: the two digits, the carry in, the sum, the digit written, the carry out */
  function addPlan(top, bot){
    const A = split(top), B = split(bot), steps = []; let c = 0;
    for(const k of ["o", "t", "h"]){ const s = A[k] + B[k] + c; steps.push({ k, x: A[k], y: B[k], cin: c, sum: s, digit: s % 10, cout: s >= 10 ? 1 : 0 }); c = s >= 10 ? 1 : 0; }
    return { top, bot, total: top + bot, steps, step: k => steps.find(s => s.k === k), T: split(top + bot) };
  }

  /* ---- a HORIZONTAL number sentence [a] [op] [b] [=] [q]: each number ONE card (a number put in place by place: three
     place-value boxes until it is right, then they join), the pill over it (घटाव / जाँच / जोड़ …), a label under each number
     (the register). Measures for digit size F: ---- */
  const tagF = F => Math.round(Math.max(20, F * .42)), tagH = F => Math.round(tagF(F) * 1.5);
  /* (round 4, point 1: "remove that box where numbers are being written, write it directly on the screen") BARE digits: no box
     round a digit, so a digit's place is only as wide as the figure (.66F) - the boxes come back only where the child writes */
  /* (round 5, T1-T3: "we need the number in cards like my file1 and file2") card: File2's digit cards (written(): 1.08F x 1.4F,
     gap .14F) - only the pages that ask for it (HTO_TUT5 / HTO_FAM5); every other page keeps the bare digits */
  const sumOf = (F, card)=>{ const bh = (card ? 1.4 : 1.25) * F, bw = (card ? 1.08 : .66) * F, gap = (card ? .14 : .1) * F; return { F, bh, bw, gap, W: 3 * bw + 2 * gap, card: !!card }; };
  /* hup: the room over the line's middle (its pill / a carry mark); hdown: under it (its labels) */
  /* (round 2) tl: the pill stands LEFT of the line (tagW wide), so a line is one row: hup only the room for a carry mark */
  const tagW = F => Math.round(F * 1.9);   // (round 4) the line's name is a bare word, no pill
  const hsumOf = (F, lab, tl, card)=>{ const S = sumOf(F, card), sp = .22 * F, opW = .7 * F, lead = tl ? tagW(F) + .3 * F : 0, HW = lead + 3 * S.W + 2 * opW + 4 * sp;
    const labH = lab ? Math.round(Math.max(18, F * .36) * 1.4) : 0;
    return Object.assign({}, S, { sp, opW, HW, labH, lead, tl: !!tl,
      hup: S.bh / 2 + (tl ? (card ? .9 : .5) * F : Math.max(tagH(F) + 10, .86 * F)), hdown: S.bh / 2 + (lab ? labH + 8 : (tl ? 4 : 0)) }); };
  /* o: { x (left edge), y (middle), F, top, bot, op "+"|"−", ans | null ("?"), topQ (an unknown start), empty (the numbers
     come later), labels [3], tag, tagCls, slots: the rows put in place by place ("q") } */
  function hsum(sc, o){
    const F = o.F, lab = !!(o.labels && o.labels.some(Boolean)), S = hsumOf(F, lab, o.tagLeft, o.card), { bw, bh, W, gap, sp, opW } = S;
    const x0 = o.x + S.lead, X = { a: x0, b: x0 + W + 2 * sp + opW, q: x0 + 2 * W + 4 * sp + 2 * opW }, top = o.y - bh / 2;
    const slots = new Set(o.slots || []);
    const mk = (n, cls, q, row)=>{ const dg = cells(n), one = !slots.has(row), none = dg.every(v => v == null);
      cls += one ? " pvi-one" + (none ? (q ? " pvi-q1" : " pvi-empty") : "") : " pvi-slot";
      const e = add(sc, "div", "pv-vc pvs-vc pvi-vc " + cls, "font-size:" + px(F) + ";height:" + px(bh) + ";width:" + px(W) + ";gap:" + px(gap));
      e.innerHTML = KINDS.map((k, i)=> '<span class="pv-d pvs-d pvs-d' + k + (dg[i] == null ? (q ? " pv-qd" : " pvs-blank") : "") + '">' +
        (dg[i] == null ? (q ? "?" : "") : '<b class="pvs-v">' + dg[i] + '</b>') + '</span>').join("");
      return e; };
    const V = { S, F, x: o.x, y: o.y, X, W, bh, bw, gap, HW: S.HW, op: o.op || "+", horiz: true,
                xs: { h: x0, t: x0 + bw + gap, o: x0 + 2 * (bw + gap) } };
    V.a = mk(o.empty ? null : (o.topQ ? null : o.top), "pvs-a" + (o.topQ ? " pvi-topq" : ""), !!o.topQ, "a");
    V.b = mk(o.empty ? null : o.bot, "pvs-b", false, "b");
    V.q = mk(o.ans == null ? null : o.ans, "pvs-q" + (o.ans == null ? "" : " pvi-given"), o.ans == null, "q");
    ["a", "b", "q"].forEach(r => setXY(V[r], X[r], top));
    const sign = (t, x)=>{ const e = add(sc, "div", "pv-op pvs-minus pvi-sign pvi-hop", "font-size:" + px(F * 1.1) + ";width:" + px(opW) + ";height:" + px(bh));
      e.textContent = t; setXY(e, x, top); return e; };
    V.sign = sign(V.op === "+" ? "+" : "−", X.a + W + sp);
    V.line = sign("=", X.b + W + sp); V.line.classList.add("pvi-eq");
    V.labs = (o.labels || []).map((t, i)=>{ if(!t) return null; const r = ["a", "b", "q"][i];
      const e = add(sc, "div", "pvi-hlab", "font-size:" + px(Math.max(18, F * .36)) + ";width:" + px(W + 2 * sp) + ";height:" + px(S.labH));
      e.textContent = t; setXY(e, X[r] - sp, o.y + bh / 2 + 6); return e; });
    if(o.tag && o.tagLeft){ const tw = tagW(F), th = Math.round(F * .96);
      V.tag = add(sc, "div", "pvi-tag g3-tagl " + (o.tagCls || ""), "font-size:" + px(Math.max(17, Math.round(F * .42))) + ";width:" + px(tw) + ";height:" + px(th));
      V.tag.textContent = o.tag; setXY(V.tag, o.x, o.y - th / 2); }
    else if(o.tag){ const tw = W + F * .9, th = tagH(F);
      V.tag = add(sc, "div", "pvi-tag " + (o.tagCls || ""), "font-size:" + px(tagF(F)) + ";width:" + px(tw) + ";height:" + px(th));
      V.tag.textContent = o.tag; setXY(V.tag, o.x + S.HW / 2 - tw / 2, top - th - 8); } else V.tag = null;
    V.at = (row, k)=> ({ x: X[row] + KINDS.indexOf(k) * (bw + gap), y: V[row]._y });
    V.all = ()=> [V.a, V.b, V.q, V.sign, V.line].concat(V.labs.filter(Boolean), V.tag ? [V.tag] : []);
    rowApi(V);
    /* the place-value boxes of an answer put in right join into ONE card */
    V.merge = row =>{ const R = V[row]; if(!R || R.classList.contains("pvi-one")) return;
      R.querySelectorAll(".pv-d").forEach(d => d.classList.remove("pvs-cur", "pvs-typed", "pvs-wr", "pvs-on"));
      R.classList.remove("pvi-slot"); R.classList.add("pvi-one", "pvi-merge");
      if(row === "q" && R.querySelector(".pv-df")) R.classList.add("pvi-df1");
      setTimeout(()=> R.classList.remove("pvi-merge"), 800); try{ PVSFX.appear(); }catch(e){} };
    /* the sentence shown part by part: "a" · "b" (with its sign) · "q" (with "=") · all */
    /* (round 7) a screen that keeps its sentences centred (the bot's: sc._relay, R6) re-places them each time a part comes or goes */
    const relay = ()=>{ if(sc._relay) sc._relay(); };
    /* (round 8) o.labsEach: a number's name comes with it (not all three with the first) */
    V.show = part =>{ const P = part === "a" ? [V.a, V.tag] : part === "b" ? [V.sign, V.b] : part === "q" ? [V.line, V.q] : V.all();
      if(o.labsEach && part) P.push(V.labs[{ a: 0, b: 1, q: 2 }[part]]);
      P.forEach(e => e && K.show(e)); if(!o.labsEach && (part === "a" || !part)) V.labs.forEach(e => e && K.show(e)); relay(); };
    V.hide = ()=>{ V.all().forEach(e => e.classList.add("pv-hide")); relay(); };
    return V;
  }
  /* the three rows' behaviour: lit, said, written, carried, typed */
  function rowApi(V){
    const box = (row, k)=> V[row].querySelector(".pvs-d" + k);
    V.box = box;
    V.light = (k, on)=> ["a", "b", "q"].forEach(r =>{ const d = box(r, k); if(d) d.classList.toggle("pvs-on", on !== false); });
    V.say = (row, k)=>{ const d = box(row, k); if(d){ d.classList.remove("pvs-say"); void d.offsetWidth; d.classList.add("pvs-say"); } };
    /* a digit written (a carry mark over it is kept) */
    V.set = (row, k, v, cls)=>{ const d = box(row, k); if(!d) return;
      d.classList.remove("pv-qd", "pvs-cur", "pvs-wr", "pvs-typed", "pvs-blank"); if(row === "q") d.classList.add("pv-df");
      let b = d.querySelector(".pvs-v"); if(!b){ [...d.childNodes].forEach(n =>{ if(!(n.classList && n.classList.contains("pvs-ex"))) n.remove(); });
        b = document.createElement("b"); b.className = "pvs-v"; d.insertBefore(b, d.firstChild); }
      b.textContent = String(v); if(cls) d.classList.add(cls); pop(d);
      const R = V[row]; if(R.classList.contains("pvi-one")){ R.classList.remove("pvi-q1", "pvi-empty"); if(row === "q") R.classList.add("pvi-df1"); } };
    V.setNum = (row, n, step)=>{ const dg = cells(n); ["o", "t", "h"].forEach((k, j)=>{ const v = dg[KINDS.indexOf(k)]; if(v == null) return;
      if(step) setTimeout(()=> V.set(row, k, v), j * step); else V.set(row, k, v); }); };
    /* the check's carry: a small green "1" over the top number's next column */
    V.carry = k =>{ const d = box("a", k); if(!d || d.querySelector(".pvi-cm")) return;
      const ex = document.createElement("span"); ex.className = "pvs-ex pvi-cm"; ex.innerHTML = "<b>1</b>"; d.appendChild(ex); pop(ex); try{ PVSFX.appear(); }catch(e){} };
    /* the carry taken off once its column is added (deck p6: "once tens added, the carry removed from above") */
    V.uncarry = k =>{ (k ? [box("a", k)] : [V.a]).forEach(d =>{ if(!d) return; d.querySelectorAll(".pvi-cm").forEach(e =>{
      if(K.reduce()){ e.remove(); return; } e.animate([{ opacity: 1, translate: "-50% -.14em" }, { opacity: 0, translate: "-50% -.6em" }], { duration: 380, easing: "ease-in", fill: "forwards" }).onfinish = ()=> e.remove(); }); }); };
    /* typing the answer row (the keypad, इकाई first) */
    V.cur = (k, on)=>{ const d = box("q", k); d.classList.toggle("pvs-cur", on !== false); if(d.classList.contains("pv-qd")) d.innerHTML = on !== false ? '<span class="pv-caret">|</span>' : "?"; };
    V.type = (k, v)=>{ const d = box("q", k); d.classList.remove("pv-qd", "pvs-cur"); d.classList.add("pvs-typed"); d.textContent = String(v); pop(d); };
    V.clear = k =>{ const d = box("q", k); d.classList.remove("pv-df", "pvs-cur", "pvs-wr", "pvs-typed"); d.classList.add("pv-qd"); d.textContent = "?"; };
    return V;
  }

  /* a row's whole number lit / matched (ok: green) / not matching (no: amber) */
  const rowOn = (el, on)=>{ if(el) el.classList.toggle("pvi-row-on", on !== false); };
  const glow = (el, kind)=>{ if(!el) return; el.classList.remove("pvi-ok", "pvi-no"); void el.offsetWidth; if(kind) el.classList.add(kind === "ok" ? "pvi-ok" : "pvi-no"); };

  /* a whole number flies from one sentence to another as ONE card (the line's own pace: waits, not the glide) */
  async function copyRow(sc, src, sRow, V, vRow, n, ms){
    const dg = cells(n), T = ms || 720, p0 = src.at(sRow, "h"), p1 = V.at(vRow, "h");
    const f = add(sc, "div", "pvi-fly pvi-fly1", "font-size:" + px(src.F) + ";width:" + px(src.W) + ";height:" + px(src.bh));
    f.innerHTML = dg.filter(v => v != null).map(v => "<span>" + v + "</span>").join("");
    setXY(f, p0.x, p0.y); if(src.F !== V.F && !K.reduce()){ f.style.transformOrigin = "0 0"; f.animate([{ scale: "1" }, { scale: String(V.F / src.F) }], { duration: T, easing: "cubic-bezier(.45,.05,.35,1)", fill: "forwards" }); }
    glide(f, p1, T, true); try{ PVSFX.move(); }catch(e){}
    await K.wait(T + 60);
    f.remove(); V.setNum(vRow, n); if(V.merge) V.merge(vRow);
  }

  /* ---- the blocks (HTOS.table, File2): a grey (taken) block put back, the grey ones pulsing, ten of a column joining into
     one of the next (the check's carry) ---- */
  function revive(T, sc, b){ if(!b || !b._gone) return; b._gone = false; b.classList.remove("pv-taken", "pvi-gp"); pop(b);
    try{ PVSFX.appear(); const c = K.centre(b, sc); K.sparkles({ sc }, c.x, c.y, b._kind === "o" ? 4 : 6); }catch(e){} }
  const greyPulse = (T, on, k)=> (k ? T.M.list[k] : T.all()).forEach(b =>{ if(b._gone && on !== false){ b.style.setProperty("--ph", -(performance.now() % 1100) + "ms"); b.classList.add("pvi-gp"); } else b.classList.remove("pvi-gp"); });
  /* (round 2, point 9: "the blocks should not get overlap if any blocks goes from one column to another, the existing blocks will
     move and make space for new block") the next column's blocks first move to where they stand with one more, leaving the new
     block's place empty; the ten line up in that place into the new block's shape, a band ties them (a bundle of ten boxes),
     and they become one block there */
  async function joinTen(T, sc, k){
    const M = T.M, to = NEXT[k], L = M.list[k], ten = L.filter(b => !b._gone).slice(0, 10);
    if(ten.length < 10) return null;
    T.ring(k, false); T.ringOn[k] = false;
    const n1 = M.list[to].length + 1, s = T.size(to);
    M.list[to].forEach((b, i)=> glide(b, T.slot(to, i, n1), 460, false));
    const p = T.slot(to, n1 - 1, n1);
    const hole = add(T.TG, "i", "g3-hole", "width:" + px(s.w + 8) + ";height:" + px(s.h + 8)); setXY(hole, p.x - 4, p.y - 4);
    try{ PVSFX.move(); }catch(e){}
    await K.wait(500);
    ten.forEach((b, j)=>{ b.style.zIndex = 30; b.classList.remove("pvh-lc", "pulse");
      const q = to === "t" ? { x: p.x + (s.w - b._w) / 2, y: p.y + s.h - b._h - j * (s.h - b._h) / 9 } : { x: p.x + j * (s.w - b._w) / 9, y: p.y + (s.h - b._h) / 2 };
      setTimeout(()=> glide(b, q, 560, true), j * 45); });
    try{ playSfxFile("tt_tray_fly", .4); }catch(e){}
    await K.wait(560 + 9 * 45 + 80);
    const tie = add(T.TG, "i", "g3-tie " + (to === "t" ? "g3-tie-v" : "g3-tie-h"), "width:" + px(s.w + 10) + ";height:" + px(s.h + 10)); setXY(tie, p.x - 5, p.y - 5);
    try{ _tone([392, 523], "triangle", .12, .05); }catch(e){}
    await K.wait(420);
    const nb = HTO.blk(T.TG, to, p.x, p.y, T.S); nb.style.zIndex = 31;
    ten.forEach(b =>{ L.splice(L.indexOf(b), 1); b.remove(); }); tie.remove(); hole.remove();
    M.list[to].push(nb);
    pop(nb); try{ const c = K.centre(nb, sc); K.sparkles({ sc }, c.x, c.y, 12); PVSFX.magic(); }catch(e){}
    T.relayout(k, 420); T.relayout(to, 300);
    await K.wait(520); nb.style.zIndex = ""; K.knock();
    return nb;
  }

  /* ---- the page's layout: the table (File1's sizes at scale s, the most of the room) and its one or two sentences, UNDER the
     table or BESIDE it - whichever lets the blocks be biggest (the sentences a little bigger break a near tie); everything clear
     of Swiftie's circle (A.ex: the band closed) and of his corner on the tutorial card (A.sw).
     o: { cap, A, lines, Fmax, Fmin, sMax, minHW (the cards that take line 2's place need its width) }
     -> { L (HTOS.table's: g, s, hRow, tRows, cap, tExtra), F, S, tx, ty, sx, ys: [line 1, line 2], under, box } ---- */
  function fitTL(o){
    const A = o.A, cap = o.cap, hc = Math.max(1, cap.h), n = o.lines || 2, sMax = o.sMax || 2.1;
    const rows = [...new Set([hc, Math.ceil(hc / 2), Math.min(3, hc)])].filter(r => r >= 1);
    const tExtra = cap.t > 10 ? 12 : 0, VG = 22, LG = 16, HG = 44;
    const geo = (r, s)=> HTO.geom({ cap, hRow: r, tRows: 1, cgK: .5, tExtra }, s);
    const linesH = S => n * (S.hup + S.hdown) + (n - 1) * LG;
    /* clear of the circle (top-left) and of the corner (bottom-left) */
    const clear = (x, y, w, h)=> x >= A.x0 - .5 && x + w <= A.x1 + .5 && y >= A.y0 - .5 && y + h <= A.y1 + .5 &&
      !(A.ex && x < A.ex.x && y < A.ex.y) && !(A.sw && x < A.sw.x && y + h > A.sw.y);
    const place = (mode, g, S)=>{
      const lh = linesH(S), lw = Math.max(S.HW, o.minHW || 0);
      if(mode === "under"){ const H = g.H + VG + lh; let top = A.cy - H / 2;
        const tx = A.cx - g.W / 2, lx = A.cx - lw / 2;
        if(A.ex && tx < A.ex.x && top < A.ex.y) top = A.ex.y + 4;
        if(A.sw && lx < A.sw.x && top + H > A.sw.y) top = Math.min(top, A.sw.y - H);
        const P = { tx, ty: top, sx: A.cx - S.HW / 2, y1: top + g.H + VG + S.hup };
        if(!clear(tx, top, g.W, g.H) || !clear(lx, top + g.H + VG, lw, lh)) return null;
        return P; }
      const W = g.W + HG + lw, H = Math.max(g.H, lh); let x = A.cx - W / 2, top = A.cy - H / 2;
      if(A.ex && x < A.ex.x && top < A.ex.y) top = A.ex.y + 4;
      const tyT = top + (H - g.H) / 2, tyL = top + (H - lh) / 2;
      if(!clear(x, tyT, g.W, g.H) || !clear(x + g.W + HG, tyL, lw, lh)) return null;
      return { tx: x, ty: tyT, sx: x + g.W + HG + (lw - S.HW) / 2, y1: tyL + S.hup };
    };
    let best = null;
    for(let F = o.Fmax; F >= o.Fmin; F -= 2){ const S = hsumOf(F, false);
      for(const mode of ["under", "beside"]) for(const r of rows){
        let lo = .25, hi = sMax; if(!place(mode, geo(r, lo), S)) continue;
        for(let i = 0; i < 22; i++){ const m = (lo + hi) / 2; if(place(mode, geo(r, m), S)) lo = m; else hi = m; }
        const score = lo * (.86 + .14 * F / o.Fmax);
        if(!best || score > best.score + 1e-6) best = { score, s: lo, r, F, S, mode }; } }
    if(!best){ const S = hsumOf(o.Fmin, false); best = { s: .3, r: rows[rows.length - 1], F: o.Fmin, S, mode: "under" }; }
    const g = geo(best.r, best.s), P = place(best.mode, g, best.S) || { tx: A.cx - g.W / 2, ty: A.y0, sx: A.cx - best.S.HW / 2, y1: A.y0 + g.H + VG + best.S.hup };
    const ys = [P.y1, P.y1 + best.S.hdown + LG + best.S.hup];
    return { L: { g, s: best.s, hRow: best.r, tRows: 1, cap, tExtra }, F: best.F, S: best.S, tx: P.tx, ty: P.ty, sx: P.sx, ys, under: best.mode === "under",
             box: { top: Math.min(P.ty, P.y1 - best.S.hup), bot: Math.max(P.ty + g.H, ys[n - 1] + best.S.hdown) } };
  }

  /* ---- idle, the deck's rule (as the G2 live games): 7 s of nothing - a visual cue (a pulse; the hand where it may show),
     12 s - the question again, then the same again. The clock waits while a line plays.
     o { ok(), cue(), uncue(), hand() -> el | null, ask() -> Promise } ---- */
  const XI = { CUE: 7000, ASK: 12000 };
  function idle(C, o){
    let t = 0, asking = false, dead = false;
    const live = ()=> !dead && C.alive() && o.ok();
    const later = (ms, fn)=>{ clearTimeout(t); t = setTimeout(function go(){ if(!live()) return; if(isPlaying){ t = setTimeout(go, 400); return; } fn(); }, ms); };
    const hand = ()=>{ const el = o.hand && o.hand(); if(el) placeNudge(el); };
    const arm = ()=>{ asking = false;
      later(XI.CUE, ()=>{ try{ if(o.cue) o.cue(); }catch(e){} hand();
        later(XI.ASK - XI.CUE, ()=>{ asking = true; hand();
          Promise.resolve(o.ask()).then(()=>{ if(asking && !dead){ asking = false; arm(); } }, ()=>{}); }); }); };
    const calm = ()=>{ try{ if(o.uncue) o.uncue(); }catch(e){} };
    return { arm, get asking(){ return asking; },
      stop(){ clearTimeout(t); asking = false; calm(); },
      off(){ dead = true; clearTimeout(t); asking = false; calm(); } };
  }
  /* the cards come in one by one on "सही … चुनिए" (L08's askCue): where "सही" starts in the line, 0..1 */
  function openAt(C, role){
    try{ const id = (C.slide.audio || {})[C.right(role)], t = ((CARD.assets || {}).audio_text || {})[id] || "";
      const i = t.lastIndexOf("सही"); return i > 0 ? Math.max(0, i - 1) / t.length : 0; }catch(e){ return 0; }
  }

  /* ---- a tap layer over column k of a table (HTOS.table's zones, for any blocks): a tap goes to the nearest of list() -
     the one under the finger, or the nearest within a small reach ---- */
  function zone(T, k, list, fn){
    const M = T.M, x0 = M.colX[k], y0 = M.y + M.head, w = M.colW[k], h = M.H - M.head, S = T.S;
    const z = add(T.TG, "div", "pvs-bz pvi-zone pvs-bz-" + k, "width:" + px(w) + ";height:" + px(h)); setXY(z, x0, y0);
    const reach = b => Math.max((k === "o" ? S.cg : k === "t" ? S.rg : S.gap) / 2, (48 - Math.min(b._w, b._h)) / 2, 8);
    const dist = (b, x, y)=> Math.hypot(Math.max(b._x - x, 0, x - b._x - b._w), Math.max(b._y - y, 0, y - b._y - b._h));
    z.addEventListener("click", ev =>{ ev.stopPropagation();
      const r = z.getBoundingClientRect(), x = x0 + (ev.clientX - r.left) * w / r.width, y = y0 + (ev.clientY - r.top) * h / r.height;
      /* (round 2, point 14: "if I tap on one block only one block should break") the block nearest the finger of ALL the column's
         blocks; when that one is not one to act on now (a grey one in a take-away, a coloured one while putting back) the tap
         does nothing - it never passes to a neighbour */
      let best = null, bd = 1e9; T.M.list[k].forEach(b =>{ const d = dist(b, x, y); if(d < bd - .01){ bd = d; best = b; } });
      if(!best || bd > reach(best) || !list().includes(best)) return;
      fn(best, ev); });
    return { el: z, off(){ z.remove(); } };
  }
  /* ---- the child taps n blocks of column k one by one: "take" - a coloured block turns grey; "back" - a grey one is coloured
     again. No more than n (deck p7: "removed only 5 max"). The hand shows the first one as the step starts (deck p7: "Hand
     nudge appear on ones blocks"); idle: 7 s the blocks pulse + the hand, 12 s the line again (o.role). o.each(b, count) ---- */
  function tapBlocks(C, T, sc, k, n, o){
    return new Promise(res =>{
      const back = o.mode === "back", M = T.M;
      let count = 0, fin = false, lockT = 0;
      HTO.waiting(C, ()=> !fin, ()=> false);
      const want = ()=> back ? M.list[k].filter(b => b._gone) : T.live(k);
      const target = ()=>{ const L = want(); return L[L.length - 1] || null; };
      /* (round 6: "when we have to tap on blocks the blocks should pulse, just like file1 and 2, not the entire column will
         pulse") File2's T.only: in a take-away just the blocks still to take pulse (the last n - count of the column) */
      const only = ()=>{ if(back) return; const L = T.live(k); T.only = { k, list: L.slice(Math.max(0, L.length - (n - count))) }; };
      const lightOn = on =>{ if(back) greyPulse(T, on, k); else { only(); T.light(k, on); } };
      if(!back){ only(); T.light(k, true); }
      const I = idle(C, { ok: ()=> !fin, cue: ()=> lightOn(true), hand: target,
        ask: ()=> o.role && C.has(o.role) ? C.say(o.role) : Promise.resolve() });
      const Z = zone(T, k, want, b =>{
        if(!C.alive() || fin || lockT > performance.now() || !HTO.quiet()) return;
        lockT = performance.now() + 380; stopNudge(); I.stop();
        /* (round 2) o.fly(b): the box flies from the truck first; the block is out of the tap list at once (no second tap on it) */
        if(back && o.fly){ b._gone = false; o.fly(b).then(()=>{ b._gone = true; revive(T, sc, b); }); }
        else if(back) revive(T, sc, b); else T.take(b);
        count++; if(o.each) o.each(b, count);
        if(count >= n){ fin = true; I.off(); Z.off(); if(back) greyPulse(T, false, k); else { T.calm(k); T.only = null; } setTimeout(res, 380); return; }
        if(back) greyPulse(T, true, k); else lightOn(true);
        I.arm(); });
      lightOn(true);
      const t0 = target(); if(t0 && o.hand !== false) placeNudge(t0);
      I.arm();
    });
  }

  /* ---- cards for one step of a page (K.mcq's look and help ladder, without ending the page). cfg { options, answer, y, x?, w?,
     cls, key, render(o, v), say, reask, ladder(n, M), onWrong(n), onRight(o), fixed, vertical } -> resolves on the right card ---- */
  function pick(C, cfg){
    return new Promise(res =>{
      const slide = C.slide, sc = cfg.par || C.sc;
      const box = add(sc, "div", "mq-opts pvi-opts " + (cfg.cls || "")); if(cfg.css) box.style.cssText += cfg.css; box.style.top = px(cfg.y);
      if(cfg.x != null){ box.style.left = px(cfg.x); box.style.right = "auto"; box.style.width = px(cfg.w || 600); } else box.style.width = "1333px";
      const mix = ()=>{ const o = cfg.options.slice(); for(let i = o.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return o; };
      const key = "mcqLast:" + (CARD.skill_code || "") + ":" + slide.id + ":" + (cfg.key || "");
      let was; try{ was = localStorage.getItem(key) || undefined; }catch(e){}
      /* (round 2, point 15: "shuffle options each time we visit") every set, the सही / गलत pair too, never in the last visit's order */
      let opts = mix(); for(let n = 0; n < 12 && was && opts.join() === was; n++) opts = mix();
      try{ localStorage.setItem(key, opts.join()); }catch(e){}
      /* (round 2, point 10) parcels: the number on a parcel's label */
      const els = opts.map(v =>{ const o = add(box, "button", "mq-opt" + (cfg.parcel ? " g3-parcel" : "")); o.type = "button"; o._v = v; if(typeof v === "number") o.dataset.n = v;
        if(cfg.render) cfg.render(o, v); else if(cfg.parcel) o.innerHTML = '<i class="g3-pc-tape"></i><b class="g3-pc-lab">' + devNumeral(v) + '</b>'; else o.textContent = devNumeral(v); return o; });
      const right = els.find(o => o._v === cfg.answer);
      let wrong = 0, busy = true, over = false, locked = false;
      HTO.waiting(C, ()=> !over, ()=> busy);
      const M = { box, els, right, reask: null,
        open(){ if(box.classList.contains("in")) return; box.classList.add("in"); els.forEach((o, i)=> setTimeout(()=>{ if(C.alive()) try{ sfxPop(); }catch(e){} }, i * 120)); },
        ready(){ M.open(); busy = false; arm(); },
        /* the last help (the deck's WR3): the right card glows, the others fade, the hand points at it - the child still taps it */
        lock(){ locked = true; els.forEach(x =>{ if(x !== right){ x.classList.add("faded", "locked"); x.disabled = true; } }); right.classList.add("hint-on"); K.softGlow(right);
          setTimeout(()=>{ if(C.alive() && !over) placeNudge(right); }, 600); } };
      const idlePulse = on => els.forEach(x => x.classList.toggle("idle-pulse", !!on && !x.classList.contains("locked")));
      /* idle: the cards pulse - the hand only once the last help shows the right card (before that it would give the answer
         away); 12 s: the question again (after the last help: that help's line) */
      const I = idle(C, { ok: ()=> !busy && !over, cue: ()=> idlePulse(true), uncue: ()=> idlePulse(false), hand: ()=> locked ? right : null,
        ask: ()=> typeof M.reask === "function" ? M.reask() : C.say(M.reask || cfg.reask || cfg.say || "ask") });
      const arm = ()=> I.arm();
      async function onWrong(o){
        wrong++; busy = true; I.stop(); idlePulse(false);
        try{ XAPI.send("question_answered", { slide_id: slide.id, type: slide.type, phase: slide.phase }, { is_correct: false, attempt: wrong, score: 0 }); }catch(e){}
        GameBus.emit("answer_wrong", { slide_id: slide.id, phase: slide.phase, attempts: wrong, step: cfg.key || "" });
        if(cfg.onWrong) cfg.onWrong(wrong, o);   /* (round 3) the card tapped too - P4's plank shows how it does not fit */
        try{ sfxWrongSoft(); }catch(e){} setSwMood("tryagain");
        /* (round 6: "the option's logic will be same as file1 and 2") File2's K.mcq now: a wrong card only wiggles, with the
           wrong sound - no amber (File2 round 6, X4) */
        o.classList.remove("wrong"); void o.offsetWidth; o.classList.add("wrong"); K.shake(o, 9);
        setTimeout(()=> o.classList.remove("wrong"), 1000);
        await C.wait(450); setSwMood("hint");
        await cfg.ladder(wrong, M);
        if(C.alive() && !over){ busy = false; setSwMood("point"); arm(); }
      }
      async function onRight(o){
        over = true; busy = true; I.off(); stopNudge(); idlePulse(false);
        o.classList.remove("hint-on"); o.classList.add("correct"); els.forEach(x =>{ if(x !== o) x.classList.add("pv-gone"); });
        try{ XAPI.send("question_answered", { slide_id: slide.id, type: slide.type, phase: slide.phase }, { is_correct: true, attempt: wrong + 1, score: wrong === 0 ? 1 : 0 }); }catch(e){}
        GameBus.emit("mcq_correct", { slide_id: slide.id, phase: slide.phase, value: wrong === 0, first_try: wrong === 0, attempts: wrong + 1, step: cfg.key || "",
          latency_ms: Date.now() - state.slideStart });
        try{ sfxCorrect(); }catch(e){} setSwMood("happy");
        if(cfg.onRight) await cfg.onRight(o);
        setTimeout(()=> box.classList.add("pv-gone"), cfg.goneAfter || 650);
        res({ el: o, wrong, M });
      }
      els.forEach(o => o.addEventListener("click", ()=>{
        if(busy || over || !C.alive() || o.classList.contains("locked") || !HTO.quiet()) return;
        I.stop(); stopNudge();
        (o === right ? onRight(o) : onWrong(o)).catch(e =>{ if(e !== C.STOP) console.error(e); });
      }));
      C.mcq = M;
      const role = cfg.say || "ask", at = openAt(C, role);
      if(at <= 0) M.open();
      C.cue(role, (at > 0 ? [[at, ()=> M.open()]] : []).concat(cfg.cues || [])).then(()=> M.ready(), ()=>{});   // (round 8) cfg.cues: what lights as the question names it
    });
  }

  /* ---- typing a 3-digit total into a sentence's answer row, इकाई first (File1's 3 x 4 keypad, HTOS.keypad). Help (deck P1):
     1 the places light in order, 2 each column lit as named (carries in green), 3 only the right key works and the hand walks
     through the keys. cfg { answer, ask, order(), h2(), keys, onWrong() } -> resolves with the number of wrong tries ---- */
  function typeIn(C, V, pad, cfg){
    return new Promise(res =>{
      const ans = cfg.answer, n = String(ans).length, ks = ["o", "t", "h"].slice(0, n), R = split(ans);
      let idx = 0, typed = {}, fin = false, busy = true, guide = false, tries = 0;
      HTO.waiting(C, ()=> !fin, ()=> busy);
      const sayIf = role => C.has(role) ? C.say(role) : Promise.resolve();
      const cur = ()=> ks[idx];
      const keyOf = ()=> cur() ? pad.keys[String(R[cur()])] : null;
      const showCur = ()=>{ ks.forEach(k => V.cur(k, k === cur())); if(guide && cur()){ pad.only(String(R[cur()]));
          setTimeout(()=>{ if(C.alive() && !fin && guide && keyOf()) placeNudge(keyOf()); }, 500); } };
      /* idle: the box to fill and the keypad pulse (no hand on a key before the last help), then the question again */
      const I = idle(C, { ok: ()=> !fin && !busy, cue: ()=>{ if(cur()) K.repulse(V.box("q", cur())); K.repulse(pad.el); }, hand: ()=> guide ? keyOf() : (cur() ? V.box("q", cur()) : null),
        ask: ()=> sayIf(guide ? cfg.keys : cfg.ask) });
      const arm = ()=> I.arm();
      pad.on((dg, key)=> (async ()=>{
        if(!C.alive() || fin || busy || key.classList.contains("locked") || !cur() || !HTO.quiet()) return;
        I.stop(); stopNudge(); try{ PVSFX.tap(); }catch(e){}
        const k = cur(); V.type(k, dg); typed[k] = dg; idx++;
        if(idx < ks.length){ showCur(); arm(); return; }
        busy = true; ks.forEach(x => V.cur(x, false));
        const v = +ks.slice().reverse().map(x => typed[x]).join("");
        if(v === ans){ fin = true; I.off(); stopNudge(); pad.open(false); pad.reset(); ks.forEach(x =>{ V.box("q", x).classList.remove("pvs-typed"); V.set("q", x, R[x]); });
          if(V.merge) setTimeout(()=>{ if(C.alive()) V.merge("q"); }, 450);
          res(tries); return; }
        tries++; ks.forEach(x =>{ V.box("q", x).classList.add("pvs-wr"); K.shake(V.box("q", x), 7); });
        if(cfg.onWrong) await cfg.onWrong(tries);
        await C.wait(450); ks.forEach(x => V.clear(x)); idx = 0; typed = {};
        if(tries === 1) await cfg.order();
        else if(tries === 2) await cfg.h2();
        else { guide = true; await sayIf(cfg.keys); }
        setSwMood("point"); busy = false; showCur(); arm(); })().catch(e =>{ if(e !== C.STOP) console.error(e); }));
      pad.open(true); pad.reset(); showCur();
      C.say(cfg.ask).then(()=>{ busy = false; arm(); }, ()=>{});
    });
  }

  /* (round 2, point 17: "no need to show tick or cross icon on option") two rubber stamps - a wooden handle over a rubber face
     with the word: सही green ink, गलत amber ink (never red). The one tapped thumps down and leaves its ink mark */
  const STAMP = { "सही": "g3-st-ok", "गलत": "g3-st-no" };
  const renderStamp = (o, v)=>{ o.classList.add("g3-stamp", STAMP[v]); o.innerHTML = '<i class="g3-st-knob"></i><i class="g3-st-neck"></i><b class="g3-st-face">' + v + '</b>'; };
  function stampMark(sc, ok, x, y){ const e = add(sc, "div", "pvi-stamp g3-ink " + (ok ? "ok" : "no")); e.textContent = ok ? "सही" : "गलत";
    setXY(e, x, y); try{ PVSFX.land(); K.knock(); }catch(er){} if(!K.reduce()) e.animate([{ scale: "1.8", opacity: 0 }, { scale: ".94", opacity: 1, offset: .7 }, { scale: "1", opacity: 1 }], { duration: 360, easing: "cubic-bezier(.3,.6,.4,1)" }); return e; }

  /* (round 2) the ink on the truck's slip: over the judged line's pill (its «घटाव»), which gives way - never on a number */
  function inkOn(TK, ok, V){ const t = V && V.tag, e = stampMark(TK.board, ok, 0, 0), w = e.offsetWidth, h = e.offsetHeight;
    if(t){ setXY(e, t._x + t.offsetWidth / 2 - w / 2, t._y + t.offsetHeight / 2 - h / 2); t.style.transition = "opacity .2s"; t.style.opacity = "0"; }
    else setXY(e, TK.W * .48 - TK.P - w / 2, TK.H - 2 * TK.P - h * .6);
    return e; }

  /* the → comes last on a tutorial page: the content (in its layer) shrinks to clear it first (File2's finishTut) */
  async function clearNext(C, Wd, A, box){ const lim = HTOS.AREA.tut.y1;
    if(!box || box.bot <= lim) return; const k = Math.max(.6, (lim - box.top) / (box.bot - box.top));
    Wd.style.transformOrigin = px(A.cx) + " " + px(box.top);
    if(!K.reduce()) Wd.animate([{ scale: "1" }, { scale: String(k) }], { duration: 520, easing: "cubic-bezier(.45,.05,.35,1)" });
    Wd.style.scale = String(k); try{ PVSFX.move(); }catch(e){} await C.wait(560); }

  return { split, cells, addPlan, tagH, tagW, sumOf, hsumOf, hsum, rowOn, glow, copyRow, revive, greyPulse, joinTen, fitTL, idle, XI, openAt,
           zone, tapBlocks, pick, typeIn, renderStamp, stampMark, inkOn, clearNext, NEXT };
})();
/* ================================ SYNC4 (round 4, point 6): the number lights as it is SAID ================================
   "In all the pages the number is not being highlighted with the syn of VO just like file 1, and 2". The build reads each
   clip's word marks (tools/r2/vo_sync_r4.py) into CARD.assets.vo_sync[clip]: [t0, t1, kind, ...] (fractions of the clip).
   C.cue merges them into the line's own cues (base.js ctx), so they fire with the voice:
     n   value      every number on the page with that value glows (a sentence's number: its digits; a weight, an option,
                    a bar, the truck's count: [data-n])
     d   col slot   the page's sentence (C.syncV): its digit in that column - a / b / q, or c: the carry mark over the column
     dv  col value  the sentence's digit in that column with that value (a count: «तीन इकाइयाँ»); a 1: the carry mark first
     col col        a column named: the table (C.syncT) - its head pops, its blocks beat; no table: the sentence's column glows
   File2's rule H3: a digit glows (a warm halo round the figure itself) and breathes, no box, only while it is said (H1);
   a digit lit for a set time goes off after 1.1 s. The page's own cues still build the page; they no longer light numbers. */
const SYNC4 = (function(){
  const LIT = "g4-say", DIG_MAX = 1100;
  const live = e => e && e.isConnected && !e.closest(".pv-hide,.pv-gone") && e.getClientRects().length > 0;
  /* a digit's own figure (a carry mark inside it is not part of the number) */
  const fig = d =>{ const b = d.querySelector(".pvs-v"); if(b) return b.textContent.trim();
    return [...d.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent).join("").trim(); };
  const rowNum = e =>{ const ds = [...e.querySelectorAll(".pv-d")].map(fig).join(""); return /^\d+$/.test(ds) ? +ds : NaN; };
  const numOf = e => e.dataset && e.dataset.n != null && e.dataset.n !== "" ? +e.dataset.n : e.classList.contains("pvi-vc") ? rowNum(e) : NaN;
  const digits = e => [...e.querySelectorAll(".pv-d")].filter(d => fig(d) !== "");
  function light(h, els){ els.forEach(e =>{ if(!e || h.lit.includes(e)) return; e.classList.remove(LIT); void e.offsetWidth; e.classList.add(LIT); h.lit.push(e); }); }
  function off(h){ clearInterval(h.iv); clearTimeout(h.to); h.lit.forEach(e => e.classList.remove(LIT)); h.lit = []; }
  /* the page's numbers with value v (rows: their digits light) */
  function find(C, v){ const out = [];
    C.sc.querySelectorAll(".pvi-vc, [data-n]").forEach(e =>{ if(!live(e) || numOf(e) !== v) return;
      if(e.classList.contains("pvi-vc")) out.push(...digits(e)); else out.push(e); });
    return out; }
  const carryOver = (V, col)=>{ const d = V && V.box && V.box("a", col); return d ? d.querySelector(".pvi-cm") : null; };
  function on(C, h){
    const ev = h.ev, kind = ev[2], V = C.syncV;
    if(kind === "n"){
      const scan = ()=> light(h, find(C, ev[3]));
      scan(); h.iv = setInterval(()=>{ if(!C.alive()) return off(h); scan(); }, 120);   // (a number put up while it is said lights too)
      return; }
    if(kind === "col"){
      const T = C.syncT, k = ev[3];
      if(T && T.el && live(T.el)){ try{ T.beat(k, 40); }catch(e){} return; }
      if(V && V.box) light(h, ["a", "b", "q"].map(r => V.box(r, k)).filter(d => d && live(d) && fig(d) !== ""));
    } else if(kind === "d"){
      if(!V || !V.box) return;
      const k = ev[3], s = ev[4], el = s === "c" ? carryOver(V, k) : V.box(s, k);
      if(el && live(el)) light(h, [el]);
    } else if(kind === "dv"){
      if(!V || !V.box) return;
      const k = ev[3], v = String(ev[4]), cm = v === "1" ? carryOver(V, k) : null;
      const el = cm && live(cm) ? cm : ["b", "a", "q"].map(r => V.box(r, k)).find(d => d && live(d) && fig(d) === v);
      if(el) light(h, [el]);
    }
    h.to = setTimeout(()=> off(h), DIG_MAX);
  }
  /* C.cue's hook: the clip's events joined to the page's cues (the page's first where they meet: what it puts up, lights) */
  function merge(C, src, cues){
    const id = (String(src).split("/").pop() || "").replace(/\.[^.]+$/, ""), all = (CARD.assets && CARD.assets.vo_sync) || {}, evs = all[id];
    if(!evs || !evs.length) return cues;
    const add = [];
    evs.forEach(ev =>{ const h = { ev, lit: [], iv: 0, to: 0 }; add.push([ev[0], ()=> on(C, h)]); add.push([Math.max(ev[0] + .001, ev[1]), ()=> off(h)]); });
    return cues.concat(add).sort((p, q)=> p[0] - q[0]);
  }
  return { merge, find, LIT };
})();
/* ============================================================================================
   [pv hto inverse r2] G3K - the godown pages' shared pieces: the layout (round 3: the table over a bottom row - the SLIP with
   the number sentences and the BAY, where the truck parks only for the story's moments), boxes flying between the blocks
   and the truck, and T1's opening scene (the truck drives into the godown; the godown's stock becomes the blocks in place).
   ============================================================================================ */
const G3K = (function(){
  const K = PVK, { px, add, setXY, glide } = K, KINDS = HTO.KINDS;
  const BP = 12;
  /* where a table of geometry g goes in `room` (centred, clear of Swiftie's circle A.ex) - null if it does not fit */
  function placeT(g, R, A){
    let x = Math.max(R.x0, Math.min(R.x1 - g.W, (R.x0 + R.x1) / 2 - g.W / 2)), y = R.y0 + Math.max(0, (R.y1 - R.y0 - g.H) / 2);
    if(g.W > R.x1 - R.x0 + .5 || g.H > R.y1 - R.y0 + .5) return null;
    if(A.ex && x < A.ex.x && y < A.ex.y){ if(A.ex.x + 10 + g.W <= R.x1) x = A.ex.x + 10; else { y = A.ex.y + 4; if(y + g.H > R.y1 + .5) return null; } }
    return { x, y };
  }
  /* ---- (round 3: "truck is taking too much of space") the TABLE over a bottom row: the SLIP (n sentence lines) and beside it
     the BAY - where the truck parks while it loads / unloads (and the parcels stand when it is away). The biggest table (File2's
     solver: the hundreds in one row or two) at the biggest digit size that lets the blocks be biggest.
     o { A, cap, lines, lab, Fmax, Fmin, sMax, bayW (the least bay), rows (hundreds-per-row choices), tRows2 (tens in 2 rows) }
     -> { L, g, tx, ty, F, HS, sx, sy, sw, sh, lx, ly [the lines' middles, slip px], bay {x0, x1, y0, y1}, tk {bw, bh}, Z, kx, ky, box } */
  function layBay(o){
    const A = o.A, cap = o.cap, n = o.lines || 2, hc = Math.max(1, cap.h), sMax = o.sMax || 2, GAP = 14, LG = o.lab ? 16 : 12;
    const rows = o.rows || [...new Set([hc, Math.ceil(hc / 2)])];
    const tExtra = cap.t > 10 ? 12 : 0;
    const geo = (r, s)=> HTO.geom({ cap, hRow: r, tRows: (o.tRows2 || r < hc) ? 2 : 1, cgK: .5, tExtra }, s);
    /* Swiftie's corner on the tutorial card: the bottom row starts right of him */
    const xl = A.sw ? A.sw.x + 10 : A.x0;
    let best = null;
    for(let F = o.Fmax; F >= o.Fmin; F -= 2){
      const HS = HTOI.hsumOf(F, !!o.lab, true), sw = Math.ceil(HS.HW + 2 * BP), sh = Math.ceil(n * (HS.hup + HS.hdown) + (n - 1) * LG + 2 * BP);
      if(xl + sw + GAP + o.bayW > A.x1) continue;
      const rowH = Math.max(sh, o.bayH || 0), y0 = A.y1 - rowH, R = { x0: A.x0, x1: A.x1, y0: A.y0, y1: y0 - GAP };
      for(const r of rows){ let lo = .3, hi = sMax; if(!placeT(geo(r, lo), R, A)) continue;
        for(let i = 0; i < 22; i++){ const m = (lo + hi) / 2; if(placeT(geo(r, m), R, A)) lo = m; else hi = m; }
        const score = lo * (.84 + .16 * F / o.Fmax);
        if(!best || score > best.score + 1e-6) best = { score, s: lo, r, F, HS, sw, sh, rowH, y0, R }; }
    }
    if(!best) throw new Error("layBay: nothing fits");
    const g = geo(best.r, best.s), p = placeT(g, best.R, A), HS = best.HS;
    /* the slip and the bay side by side, the pair centred in the row (the bay no wider than a truck needs) */
    const room = A.x1 - xl, bayW = Math.min(room - best.sw - GAP, Math.max(o.bayW, o.bayMax || 520));
    const x0 = xl + Math.max(0, (room - best.sw - GAP - bayW) / 2), sx = x0, sy = best.y0 + (best.rowH - best.sh) / 2;
    const bay = { x0: sx + best.sw + GAP, x1: sx + best.sw + GAP + bayW, y0: best.y0, y1: A.y1 };
    const tk = ART3.fit(bayW, Math.min(best.rowH + 24, A.y1 - best.R.y1 + 4)), Z = tk.Z;
    const kx = bay.x0 + (bayW - Z.TW) / 2, ky = A.y1 - Z.TH + 8;
    const lx = BP + (best.sw - 2 * BP - HS.HW) / 2, ly = [...Array(n)].map((_, i)=> BP + i * (HS.hup + HS.hdown + LG) + HS.hup);
    return { L: { g, s: best.s, hRow: best.r, tRows: g.tRows, cap, tExtra }, g, tx: p.x, ty: p.y, F: best.F, HS, LG,
             sx, sy, sw: best.sw, sh: best.sh, lx, ly, bay, tk, Z, kx, ky, box: { top: Math.min(p.y, best.y0, ky), bot: A.y1 } };
  }
  /* the slip: a card for the sentences (they are placed in it, slip px) */
  function slip(par, LY){ const e = add(par, "div", "g3-slip g3-layer", "width:" + px(LY.sw) + ";height:" + px(LY.sh)); setXY(e, LY.sx, LY.sy);
    /* what HTOI.inkOn needs of it (the stamp's ink lands on a line's pill) */
    return { el: e, board: e, W: LY.sw, H: LY.sh, P: 0, x: LY.sx, y: LY.sy }; }

  /* ---- boxes between a block and the truck: the block's own goods (a box, a bundle of ten, a heap of a hundred) at a little
     over half its size, in an arc. load: block -> the truck's open top; unload: the truck -> the block ---- */
  function at(TG, b){ return { x: TG._x + b._x + b._w / 2, y: TG._y + b._y + b._h / 2 }; }
  function fly(par, TG, b, TK, dir, ms){
    ms = ms || 620;
    const k = b._kind, w = Math.max(18, b._w * (k === "h" ? .5 : .7)), h = Math.max(14, b._h * (k === "o" ? .7 : .5));
    const e = ART3.good(par, k, 0, 0, w, h); e.classList.add("g3-flying");
    const p = at(TG, b), m = { x: TK.cargoX(.25 + Math.random() * .5), y: TK.y + 10 };
    const a = dir === "load" ? p : m, z = dir === "load" ? m : p;
    setXY(e, a.x - w / 2, a.y - h / 2);
    if(K.reduce()){ e.remove(); return Promise.resolve(); }
    try{ playSfxFile("tt_tray_fly", .3); }catch(er){}
    const top = Math.min(a.y, z.y) - 90;
    const an = e.animate([{ translate: "0 0", scale: "1", opacity: 1 },
                          { translate: px((z.x - a.x) * .5) + " " + px(top - a.y), scale: "1.08", opacity: 1, offset: .45 },
                          { translate: px(z.x - a.x) + " " + px(z.y - a.y), scale: dir === "load" ? ".55" : "1", opacity: dir === "load" ? .2 : .85 }],
                         { duration: ms, easing: "cubic-bezier(.4,.1,.4,1)", fill: "forwards" });
    return an.finished.catch(()=>{}).then(()=>{ e.remove(); if(dir === "load") TK.bump(); });
  }

  /* ---- T1's opening (point 6): outside - the sky, the road, the godown's front with its open door; the truck drives in from
     the left (the card clips it: it never shows outside the rectangle) and through the door (the front is IN FRONT of the truck,
     M10); the front fades: inside - the back wall, the stock on its shelf exactly where the table's blocks will stand (heaps of
     100, bundles of 10, boxes); then the wall fades, the table comes round the stock and each piece becomes its block.
     In stage px. LY: layTT's; T: the table (empty); n: the stock ---- */
  function story(Wd, LY, T, n){
    const X0 = 62, Y0 = 62, X1 = 1271, Y1 = 688, gy = LY.ky + LY.Z.TH - 10, Z = LY.Z;
    const M = T.M, d = HTO.split3(n);
    /* inside (behind everything) */
    const ins = add(Wd, "div", "g3-in-wall", "left:" + px(X0) + ";top:" + px(Y0) + ";width:" + px(X1 - X0) + ";height:" + px(Y1 - Y0));
    const shelfY = LY.ty + LY.g.H - 4;
    ins.innerHTML = '<svg viewBox="0 0 ' + (X1 - X0) + ' ' + (Y1 - Y0) + '" width="100%" height="100%" aria-hidden="true">' +
      '<defs><pattern id="g3pl" width="64" height="40" patternUnits="userSpaceOnUse"><rect width="64" height="40" fill="#FBEBD0"/><path d="M0 39.5H64M63.5 0V40" stroke="#F0D9B3" stroke-width="2"/></pattern></defs>' +
      '<rect width="100%" height="100%" fill="url(#g3pl)"/>' +
      '<rect x="0" y="0" width="100%" height="26" fill="#C9A77A"/>' + [180, 470, 760, 1050].map(x => '<rect x="' + x + '" y="0" width="16" height="' + (gy - Y0) + '" fill="#E2C597"/>').join("") +
      '<rect x="0" y="' + (gy - Y0) + '" width="100%" height="' + (Y1 - gy) + '" fill="#E3CCA6"/><rect x="0" y="' + (gy - Y0) + '" width="100%" height="5" fill="#CDB287"/>' +
      '<rect x="' + (LY.tx - X0 - 26) + '" y="' + (shelfY - Y0) + '" width="' + (LY.g.W + 52) + '" height="18" rx="6" fill="#B8834A"/>' +
      '<rect x="' + (LY.tx - X0 - 10) + '" y="' + (shelfY - Y0 + 18) + '" width="14" height="' + Math.max(0, LY.ky - shelfY - 30) + '" fill="#A26F3B"/>' +
      '<rect x="' + (LY.tx - X0 + LY.g.W - 4) + '" y="' + (shelfY - Y0 + 18) + '" width="14" height="' + Math.max(0, LY.ky - shelfY - 30) + '" fill="#A26F3B"/></svg>';
    ins.style.zIndex = 1;
    /* the stock, where the blocks will stand */
    const goods = [];
    KINDS.forEach(k =>{ for(let i = 0; i < d[k]; i++){ const p = M.slot(k, i, d[k]), s = T.size(k);
      const e = ART3.good(Wd, k, LY.tx + p.x, LY.ty + p.y, s.w, s.h); e.style.zIndex = 2; goods.push(e); } });
    /* the front: sky, road, the building with its door (a hole: the truck shows through it, in the doorway's shade) */
    const fr = add(Wd, "div", "g3-front", "left:" + px(X0) + ";top:" + px(Y0) + ";width:" + px(X1 - X0) + ";height:" + px(Y1 - Y0)); fr.style.zIndex = 5;
    const W = X1 - X0, H = Y1 - Y0, G = gy - Y0, bx = Math.max(150, LY.kx - X0 - 70), dx0 = LY.kx - X0 - 22, dx1 = Math.min(W - 40, LY.kx - X0 + Z.TW + 22), dy = Math.max(40, LY.ky - Y0 - 30);
    const roof = Math.max(14, LY.ty - Y0 - 60);
    fr.innerHTML = '<svg viewBox="0 0 ' + W + ' ' + H + '" width="100%" height="100%" aria-hidden="true">' +
      '<defs><linearGradient id="g3sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#BFE5FF"/><stop offset="1" stop-color="#EAF7FF"/></linearGradient>' +
      '<pattern id="g3fw" width="70" height="34" patternUnits="userSpaceOnUse"><rect width="70" height="34" fill="#F4CF96"/><path d="M0 33.5H70" stroke="#E2B776" stroke-width="2"/></pattern></defs>' +
      '<path fill="url(#g3sky)" d="M0 0H' + W + 'V' + (roof + 36) + 'H' + bx + 'V' + G + 'H0Z"/>' +   /* the sky: over and left of the building only - the door shows the inside */
      '<ellipse cx="' + (bx * .4) + '" cy="' + (roof + 60) + '" rx="56" ry="20" fill="#fff" opacity=".9"/><ellipse cx="' + (bx * .55) + '" cy="' + (roof + 46) + '" rx="40" ry="18" fill="#fff" opacity=".9"/>' +
      '<rect x="0" y="' + G + '" width="' + W + '" height="' + (H - G) + '" fill="#9FB0C2"/><rect x="0" y="' + G + '" width="' + W + '" height="6" fill="#8597AB"/>' +
      '<path d="M20 ' + (G + (H - G) / 2) + 'H' + (bx - 20) + '" stroke="#fff" stroke-width="6" stroke-dasharray="34 26" opacity=".8"/>' +
      '<path fill-rule="evenodd" fill="url(#g3fw)" stroke="#D5A35E" stroke-width="5" d="M' + bx + ' ' + (roof + 30) + 'H' + (W + 10) + 'V' + G + 'H' + bx + 'Z M' + dx0 + ' ' + dy + 'H' + dx1 + 'V' + G + 'H' + dx0 + 'Z"/>' +
      '<rect x="' + dx0 + '" y="' + dy + '" width="' + (dx1 - dx0) + '" height="' + (G - dy) + '" fill="#3A2A18" opacity=".26"/>' +
      '<rect x="' + (dx0 - 10) + '" y="' + (dy - 12) + '" width="' + (dx1 - dx0 + 20) + '" height="14" rx="5" fill="#B07A3E"/>' +
      '<rect x="' + (dx0 - 10) + '" y="' + (dy - 12) + '" width="12" height="' + (G - dy + 12) + '" fill="#B07A3E"/><rect x="' + (dx1 - 2) + '" y="' + (dy - 12) + '" width="12" height="' + (G - dy + 12) + '" fill="#B07A3E"/>' +
      '<rect x="' + (dx0 + 4) + '" y="' + (dy + 2) + '" width="' + (dx1 - dx0 - 8) + '" height="22" fill="#8EA3BC"/><path d="M' + (dx0 + 4) + ' ' + (dy + 9) + 'H' + (dx1 - 4) + 'M' + (dx0 + 4) + ' ' + (dy + 17) + 'H' + (dx1 - 4) + '" stroke="#71869F" stroke-width="2"/>' +
      '<polygon points="' + (bx - 30) + ',' + (roof + 36) + ' ' + (bx + 60) + ',' + roof + ' ' + (W + 10) + ',' + roof + ' ' + (W + 10) + ',' + (roof + 36) + '" fill="#5B8FC9" stroke="#3F72A6" stroke-width="5" stroke-linejoin="round"/>' +
      ((dy - 14) - (roof + 36) >= 110 ? [(dx0 + dx1) / 2 - 300, (dx0 + dx1) / 2 + 180] : []).filter(x => x > bx + 20 && x + 120 < W - 20).map(x => '<rect x="' + x + '" y="' + (roof + 44 + ((dy - 14) - (roof + 36) - 84) / 2) + '" width="120" height="72" rx="10" fill="#D8EEFF" stroke="#C49A63" stroke-width="5"/>').join("") +
      '</svg><b class="g3-sign" style="left:' + px((dx0 + dx1) / 2 - 78) + ';top:' + px(Math.max(roof + 42, roof + 36 + ((dy - 14) - (roof + 36) - 64) / 2)) + '">गोदाम</b>';
    return {
      ins, fr, goods,
      /* the front fades: the inside shows */
      async inside(){ try{ PVSFX.appear(); }catch(e){} if(!K.reduce()) await fr.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 700, easing: "ease-in-out", fill: "forwards" }).finished.catch(()=>{}); fr.remove(); },
      /* the stock of one place bounces (as its number is said) */
      hop(k){ goods.filter(e => e._kind === k).forEach((e, i)=>{ if(!K.reduce()) e.animate([{ translate: "0 0" }, { translate: "0 -14px" }, { translate: "0 0" }], { duration: 420, delay: i * 70, easing: "ease-out" }); }); },
      hopAll(){ KINDS.forEach((k, j)=> setTimeout(()=> this.hop(k), j * 260)); },
      /* the wall goes; the table comes round the stock */
      async wallOut(){ if(!K.reduce()) await ins.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 600, easing: "ease-in-out", fill: "forwards" }).finished.catch(()=>{}); ins.remove(); },
      /* the stock of one place turns into its blocks (the blocks put in place first, unseen) */
      morph(k){ const bs = M.list[k], gs = goods.filter(e => e._kind === k);
        try{ PVSFX.magic(); }catch(e){}
        bs.forEach((b, i)=>{ b.style.opacity = "0"; const g = gs[i];
          setTimeout(()=>{ if(K.reduce()){ b.style.opacity = ""; if(g) g.remove(); return; }
            b.style.opacity = ""; b.animate([{ opacity: 0, scale: ".7" }, { opacity: 1, scale: "1.08", offset: .6 }, { opacity: 1, scale: "1" }], { duration: 480, easing: "ease-out" });
            if(g){ g.animate([{ opacity: 1, scale: "1" }, { opacity: 0, scale: "1.15" }], { duration: 380, easing: "ease-in", fill: "forwards" }).onfinish = ()=> g.remove(); }
            try{ const c = K.centre(b, Wd.closest(".pv-stage") || Wd); K.sparkles({ sc: Wd.closest(".pv-stage") || Wd }, c.x, c.y, 4); }catch(e){} }, i * 90); }); }
    };
  }

  /* ================= round 4 ================= */
  /* the biggest table of capacity cap that fits room R (centred in it; clear of Swiftie's circle A.ex) */
  function fitTable(o){
    const cap = o.cap, hc = Math.max(1, cap.h), sMax = o.sMax || 2.2, tExtra = cap.t > 10 ? 12 : 0;
    const rows = o.rows || [...new Set([hc, Math.ceil(hc / 2)])];
    const geo = (r, s)=> HTO.geom({ cap, hRow: r, tRows: (o.tRows2 || r < hc) ? 2 : 1, cgK: .5, tExtra }, s);
    let best = null;
    for(const r of rows){ let lo = .3, hi = sMax; if(!placeT(geo(r, lo), o.R, o.A)) continue;
      for(let i = 0; i < 22; i++){ const m = (lo + hi) / 2; if(placeT(geo(r, m), o.R, o.A)) lo = m; else hi = m; }
      if(!best || lo > best.s + 1e-6) best = { s: lo, r }; }
    if(!best) throw new Error("fitTable: nothing fits");
    const g = geo(best.r, best.s), p = placeT(g, o.R, o.A);
    return { L: { g, s: best.s, hRow: best.r, tRows: g.tRows, cap, tExtra }, g, tx: p.x, ty: p.y };
  }

  /* ---- (round 4, points 5 / 9) THE CARD: one paper slip for the page's sentences, sized to them (n lines of HS), the numbers
     big and centred; it grows a line when the check comes. o { F, lab, lines (the most), tag } -> { el, board, w, h(n), ly[i], lx } ---- */
  function card(par, o){
    const HS = HTOI.hsumOf(o.F, !!o.lab, true), PX = Math.round(o.F * .5), PY = Math.round(o.F * .32), LG = o.lab ? 18 : 14;
    const lineH = HS.hup + HS.hdown, w = Math.ceil(HS.HW + 2 * PX), h = n => Math.ceil(n * lineH + (n - 1) * LG + 2 * PY);
    const el = add(par, "div", "g4-card g3-layer pv-hide", "width:" + px(w) + ";height:" + px(h(1)));
    const ly = [...Array(o.lines || 2)].map((_, i)=> PY + i * (lineH + LG) + HS.hup);
    const Cd = { el, board: el, w, h, ly, lx: PX, HS, F: o.F, n: 1 };
    /* the card's lines: n (its height grows / shrinks, its top stays) */
    Cd.lines = (n, ms)=>{ Cd.n = n; el.style.transition = ms ? "height " + ms + "ms cubic-bezier(.45,.05,.35,1)" : ""; el.style.height = px(h(n)); };
    Cd.size = n =>({ w, h: h(n == null ? Cd.n : n) });
    return Cd;
  }

  /* ---- (point 9: "the truck will carry that card on its back and will appear on the screen and it will stop and then will go
     right (out of screen) by leaving that card and its size will be get bigger as per needed") the truck drives in with the card
     standing on its back, stops at `at` (its place), honks; the card hops off and glides to dest { x, y, s } ---- */
  async function deliver(C, Wd, TK, Cd, at, dest, offL){
    TK.face(false); TK.place(at.x, at.y);
    const s0 = Math.min(1, (TK.cW * .94) / Cd.w), lx = (TK.cW - Cd.w * s0) / 2, ly = -Cd.h(Cd.n) * s0 + 10;
    TK.el.appendChild(Cd.el); Cd.el.classList.add("g4-carried"); Cd.el.classList.remove("pv-hide");
    Cd.el.style.transformOrigin = "0 0"; setXY(Cd.el, lx, ly); Cd.el.style.scale = String(s0); Cd.el._s = s0;
    await TK.driveIn(offL, 1900); C.guard(); TK.honk();
    await C.wait(250);
    Wd.appendChild(Cd.el); Cd.el.classList.remove("g4-carried"); setXY(Cd.el, at.x + lx, at.y + ly); Cd.el.style.zIndex = 7;
    try{ PVSFX.move(); }catch(e){}
    await ART4.to(Cd.el, at.x + lx - 24, at.y + ly - 46, s0 * 1.04, 280); C.guard();
    await ART4.to(Cd.el, dest.x, dest.y, dest.s, 700); C.guard();
    Cd.el.style.zIndex = ""; K.knock();
  }

  /* ---- (point 8: "every elements or activity will be on center and if new element arrive then only esixsting element will move")
     the guided pages' places: rows, each centred, the whole stack centred in the room. rows: [[{ k, w, h }...], ...] ->
     { k: { x, y } } (top-left of each). A row that reaches Swiftie's circle starts right of it ---- */
  function stack(A, rows, gap, gx){
    gap = gap == null ? 24 : gap; gx = gx == null ? 36 : gx;
    const H = rows.reduce((s, r)=> s + Math.max(...r.map(e => e.h)), 0) + gap * (rows.length - 1);
    let y = A.y0 + Math.max(0, (A.y1 - A.y0 - H) / 2); const out = {};
    rows.forEach(r =>{ const rh = Math.max(...r.map(e => e.h)), rw = r.reduce((s, e)=> s + e.w, 0) + gx * (r.length - 1);
      let x0 = A.x0, x1 = A.x1; if(A.ex && y < A.ex.y + 4 && A.cx - rw / 2 < A.ex.x + 10) x0 = A.ex.x + 10;
      let x = Math.max(x0, (x0 + x1) / 2 - rw / 2);
      if(x + rw > x1) x = Math.max(A.x0, x1 - rw);
      r.forEach(e =>{ out[e.k] = { x, y: y + (rh - e.h) / 2 }; x += e.w + gx; });
      y += rh + gap; });
    out._H = H; return out;
  }

  /* ---- (round 4) T1's opening, inside the godown: the back wall over the lane and the stock on its shelf exactly where the
     table's blocks will stand (the truck comes in through the gate, the lane's parallax - no outside front any more) ---- */
  function story4(Wd, LY, T, n){
    const X0 = 62, Y0 = 62, X1 = 1271, Y1 = LY.laneTop, M = T.M, d = HTO.split3(n);
    const ins = add(Wd, "div", "g3-in-wall", "left:" + px(X0) + ";top:" + px(Y0) + ";width:" + px(X1 - X0) + ";height:" + px(Y1 - Y0));
    const shelfY = LY.ty + LY.g.H - 4;
    ins.innerHTML = '<svg viewBox="0 0 ' + (X1 - X0) + ' ' + (Y1 - Y0) + '" width="' + (X1 - X0) + '" height="' + (Y1 - Y0) + '" aria-hidden="true">' +
      '<defs><pattern id="g4pl" width="64" height="40" patternUnits="userSpaceOnUse"><rect width="64" height="40" fill="#FBEBD0"/><path d="M0 39.5H64M63.5 0V40" stroke="#F0D9B3" stroke-width="2"/></pattern></defs>' +
      '<rect width="100%" height="100%" fill="url(#g4pl)"/><rect x="0" y="0" width="100%" height="22" fill="#C9A77A"/>' +
      [180, 470, 760, 1050].map(x => '<rect x="' + x + '" y="0" width="16" height="' + (Y1 - Y0) + '" fill="#E2C597"/>').join("") +
      '<rect x="' + (LY.tx - X0 - 26) + '" y="' + (shelfY - Y0) + '" width="' + (LY.g.W + 52) + '" height="18" rx="6" fill="#B8834A"/>' +
      '<rect x="' + (LY.tx - X0 - 10) + '" y="' + (shelfY - Y0 + 18) + '" width="14" height="' + Math.max(0, Y1 - shelfY - 18) + '" fill="#A26F3B"/>' +
      '<rect x="' + (LY.tx - X0 + LY.g.W - 4) + '" y="' + (shelfY - Y0 + 18) + '" width="14" height="' + Math.max(0, Y1 - shelfY - 18) + '" fill="#A26F3B"/></svg>';
    ins.style.zIndex = 1;
    const goods = [];
    KINDS.forEach(k =>{ for(let i = 0; i < d[k]; i++){ const p = M.slot(k, i, d[k]), s = T.size(k);
      const e = ART3.good(Wd, k, LY.tx + p.x, LY.ty + p.y, s.w, s.h); e.style.zIndex = 2; goods.push(e); } });
    return {
      ins, goods,
      hop(k){ goods.filter(e => e._kind === k).forEach((e, i)=>{ if(!K.reduce()) e.animate([{ translate: "0 0" }, { translate: "0 -14px" }, { translate: "0 0" }], { duration: 420, delay: i * 70, easing: "ease-out" }); }); },
      hopAll(){ KINDS.forEach((k, j)=> setTimeout(()=> this.hop(k), j * 260)); },
      async wallOut(){ if(!K.reduce()) await ins.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 600, easing: "ease-in-out", fill: "forwards" }).finished.catch(()=>{}); ins.remove(); },
      morph(k){ const bs = M.list[k], gs = goods.filter(e => e._kind === k);
        try{ PVSFX.magic(); }catch(e){}
        bs.forEach((b, i)=>{ b.style.opacity = "0"; const g = gs[i];
          setTimeout(()=>{ if(K.reduce()){ b.style.opacity = ""; if(g) g.remove(); return; }
            b.style.opacity = ""; b.animate([{ opacity: 0, scale: ".7" }, { opacity: 1, scale: "1.08", offset: .6 }, { opacity: 1, scale: "1" }], { duration: 480, easing: "ease-out" });
            if(g){ g.animate([{ opacity: 1, scale: "1" }, { opacity: 0, scale: "1.15" }], { duration: 380, easing: "ease-in", fill: "forwards" }).onfinish = ()=> g.remove(); }
            try{ const c = K.centre(b, Wd.closest(".pv-stage") || Wd); K.sparkles({ sc: Wd.closest(".pv-stage") || Wd }, c.x, c.y, 4); }catch(e){} }, i * 90); }); }
    };
  }

  return { BP, layBay, slip, placeT, fly, at, story, fitTable, card, deliver, stack, story4 };
})();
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
/* ================================ R6 (round 6, 2026-12-22): G1-G4 - Rohan's godown + the checking bot ================================
   The user (round 6, pasted): "We need to try hybrid approach, first of all we can use full screen from g1 to the last page as
   only teaching part (t1 to t3) we had restriction to use rectangular area, for the rest of page we can use full screen, just
   at top we would have same instruction panel that we used in my file1 and file2, and it can be open and close as per need,
   also the option's logic will be same as file1 and 2, when we have to tap on blocks the blocks should pulse, just like file1
   and 2, not the entire column will pulse, also we can choose godown and checking robot, skipping the third option, scene will
   be the same roahn's godown, the bot will come from left and if space allow the bot will remain on the screen and interaction
   will happen, and at last the bot will scan, the scanning will have some cool animation and sfx that will make the file next
   level without affecting teaching, will have better design for option"
   (round 7, 2026-12-22: "the elements looks too small, specially blocks ... different design of bot ... rays beem scanning ...
   on option card the number should be bigger just like file2" - the design board's picks: the low bot, the Scanner bot, beam
   rays, glowing chips) THE BOT IS R7's SCANNER BOT now (r7_bot.js), long and low: the table gets the height it took.
   R6.bot(par, o)        the bot in a holder that moves / scales; its SCREEN carries the page's two sentences in digit cards (the
                         face of G3K.card: board, lx, ly[], F, n, size(), lines()). o { F, cm: the line that carries (0 / 1, -1:
                         none) - only it gets room over its cards for the carry marks }. Bd.L = [line 1, line 2] (the pages set it):
                         the scan compares line 1's start with line 2's answer.
   R6.rollIn(C, Bd)      it hovers in from beyond the left edge (a hum) and stays.
   R6.pick(C, cfg)       the answer cards as glowing chips on HTOI.pick's logic - File1 / File2's: shuffled each visit, the help
                         ladder, the last help shows the right one and the child still taps it, a wrong one wiggles with the wrong
                         sound (no amber) and the bot says "oops"; the right one goes into the bot's slot, it charges and wakes.
   R6.scan(C, Bd, a, q)  (round 7: beam rays) the lens lights; for each place (इकाई, दहाई, सैकड़ा) a ray to line 1's start digit and
                         to line 2's answer digit - both cards lock (cyan), then green (equal) or amber (not); all equal: the pads
                         flare, a ring from the lens, a chime. The pages run it WHILE the line says the number (the highlight in sync
                         with the voice). R6.unscan(C, Bd) takes every mark off - nothing is left lit.
   R6.plan(Bd)           the table pages' places (G1, G2): the bot bottom-left on the floor, the table over it all across, the
                         truck's spot and the chips right of the bot.
   ===================================================================================================================== */
const R6 = (function(){
  const K = PVK, { px, add, setXY } = K, KINDS = HTO.KINDS;
  const UP = R7.UP, DOWN = R7.DOWN, EDGE = 3, PADX = 10;
  /* the bot for two sentences at digit size F (cards): its body w x h, its screen sw x sh, the lines' places on the screen. Only the
     line that carries (cm) has the room over its cards for a carry mark (.72 F); the other sits close (round 7: the bot low) */
  /* (round 8, P1-P6) lab: each number's name under it (the slip's शुरू में / भेजे / बचे) - the room for them under each line */
  function geo(F, cm, lab){
    const HS = HTOI.hsumOf(F, !!lab, true, true), bh = HS.bh, c = Math.ceil(.74 * F), m = Math.round(.2 * F), lh = lab ? HS.labH + 8 : 0;
    const ly0 = EDGE + 2 + (cm === 0 ? c : m) + bh / 2, ly1 = ly0 + bh + lh + (cm === 1 ? c + 2 : Math.round(.28 * F));
    const sw = Math.ceil(HS.HW + 2 * PADX + 2 * EDGE), sh = Math.ceil(ly1 + bh / 2 + lh + 10 + EDGE);
    return { F, HS, sw, sh, w: sw + 2 * R7.SIDE, h: R7.TOPB + sh + R7.BOTB, lx: Math.round((sw - HS.HW) / 2), ly: [ly0, ly1] };
  }
  /* o { F, cm, lab, mouth (round 8: the left ear is Rohan's slip slot) } */
  function bot(par, o){
    o = o || {}; const G = geo(o.F || 44, o.cm == null ? 1 : o.cm, o.lab); G.mouth = !!o.mouth;
    const hold = HTO.group(par); hold.classList.add("r6-hold"); hold.style.transformOrigin = "0 0"; hold.style.zIndex = 5;
    const B = R7.bot(hold, G); B.place(0, 0);
    const Bd = { el: hold, B, G, board: B.screen, F: G.F, HS: G.HS, lx: G.lx, ly: G.ly, n: 2, w: G.w, vw: G.w, vh: UP + G.h + DOWN, L: null,
      size: ()=>({ w: G.w, h: UP + G.h + DOWN }), h: ()=> UP + G.h + DOWN,
      /* (round 7) lines(2): the two-line places from now on - a line alone slides up to make room for the one to come */
      lines(n){ Bd.two = n >= 2; relayout(Bd); },
      /* (x, y): the top-left of all it takes (its antenna's tip); s: its scale */
      to(x, y, s, ms){ s = s || 1; Bd.x = x; Bd.y = y; Bd.s = s; return ART4.to(hold, x, y + UP * s, s, ms); },
      get on(){ return B.el.classList.contains("r7-on"); } };
    B.screen._relay = ()=> relayout(Bd);
    return Bd;
  }
  /* ---- (round 7, the user: "in the bot the numbers should be in the center, and if new number arrives then existing numbers will
     move") THE SCREEN KEEPS ITS SENTENCES CENTRED.
     Across: the parts shown of both lines, as one block, so the lines' columns stay under each other.
     Down: a line alone sits in the screen's middle; once line 2 shows (or lines(2)) the two take their places.
     A part that comes pops in at its place, and the ones already up slide there (FLIP on `translate`, so the pop's opacity and
     scale and the cards' marks are left alone). The line's own coordinates (V.X, xs, x, y and the rows' _y) move at once, so
     anything aimed by them (HTOI.copyRow) lands right. ---- */
  const SLIDE = 450, LATE = 200, EASE = "cubic-bezier(.45,.05,.35,1)", pending = new Set();
  const isOn = e => !!e && !e.classList.contains("pv-hide");
  const stopSlide = e =>{ if(e._r6slide){ try{ e._r6slide.cancel(); }catch(x){} e._r6slide = null; } };
  /* where it is seen now: its place plus what is left of a slide still running */
  const seen = e =>{ let tx = 0, ty = 0;
    if(e._r6slide && e._r6slide.playState === "running"){ const t = (getComputedStyle(e).translate || "none").split(" ").map(parseFloat);
      if(!isNaN(t[0])) tx = t[0]; if(t.length > 1 && !isNaN(t[1])) ty = t[1]; }
    return { x: e._x + tx, y: e._y + ty }; };
  function flush(Bd){
    pending.forEach(e =>{ const f = e._r6from; e._r6from = null; stopSlide(e); if(!f) return;
      const dx = f.x - e._x, dy = f.y - e._y; if(Math.abs(dx) + Math.abs(dy) < .5) return;
      e._r6slide = e.animate([{ translate: px(dx) + " " + px(dy) }, { translate: "0px 0px" }], { duration: SLIDE, easing: EASE }); });
    pending.clear(); Bd._slideEnd = performance.now() + SLIDE; Bd._flush = false;
  }
  function relayout(Bd, now){
    const L = (Bd.L || []).filter(Boolean); if(!L.length) return;
    const G = Bd.G, parts = V => V.all().filter(Boolean);
    let x0 = Infinity, x1 = -Infinity;
    L.forEach(V =>{ const ox = V._ox || 0; parts(V).forEach(e =>{ if(!isOn(e)) return; const hx = e._x - ox; x0 = Math.min(x0, hx); x1 = Math.max(x1, hx + e.offsetWidth); }); });
    const any = x0 !== Infinity, two = !!Bd.two || !!(L[1] && parts(L[1]).some(isOn));
    /* down: line 1 alone - its middle on the screen's; two lines - the pair's whole height (line 2's places too, shown or not,
       so line 1 makes room before it comes) in the middle */
    let oyAll = 0;
    if(two){ let y0 = Infinity, y1 = -Infinity;
      L.forEach(V =>{ const oy = V._oy || 0; parts(V).forEach(e =>{ const hy = e._y - oy; y0 = Math.min(y0, hy); y1 = Math.max(y1, hy + e.offsetHeight); }); });
      if(y0 !== Infinity) oyAll = Math.round(G.sh / 2 - (y0 + y1) / 2); }
    const glide = !now && !K.reduce(), fresh = [];
    L.forEach((V, i)=>{
      const ox = any ? Math.round(G.sw / 2 - (x0 + x1) / 2) : (V._ox || 0), oy = !any ? (V._oy || 0) : two ? oyAll : i === 0 ? Math.round(G.sh / 2 - G.ly[0]) : 0;
      const dx = ox - (V._ox || 0), dy = oy - (V._oy || 0);
      parts(V).forEach(e =>{ const on = isOn(e), was = !!e._r6on; e._r6on = on;
        if(on && !was && glide) fresh.push(e);
        if(!dx && !dy) return;
        if(on && was && glide){ if(!e._r6from) e._r6from = seen(e); pending.add(e); } else { stopSlide(e); e._r6from = null; pending.delete(e); }
        setXY(e, e._x + dx, e._y + dy); });
      if(dx || dy){ ["a", "b", "q"].forEach(r => V.X[r] += dx); if(V.xs) Object.keys(V.xs).forEach(k => V.xs[k] += dx);
        V.x += dx; V.y += dy; V._ox = ox; V._oy = oy; }
    });
    /* the ones already up make room first: a part that comes while they slide pops in a moment later, not over them (the delay
       is taken off again, so no later animation on it - a glow, a scan mark - waits) */
    if(pending.size) fresh.forEach(e =>{ e.style.animationDelay = LATE + "ms"; clearTimeout(e._r6late);
      e._r6late = setTimeout(()=>{ e.style.animationDelay = ""; }, LATE + 700); });
    if(pending.size && !Bd._flush){ Bd._flush = true; Promise.resolve().then(()=> flush(Bd)); }
  }
  /* waits for a slide still running (a copy aimed at a line while it moves would start from where the card is going, not where it is) */
  const settled = Bd =>{ const t = Bd && Bd._slideEnd ? Bd._slideEnd - performance.now() : 0; return t > 0 ? new Promise(r => setTimeout(r, t + 30)) : Promise.resolve(); };
  /* ---- sounds (code-made, like the bot's own) ---- */
  const AC = ()=>{ try{ return _ac(); }catch(e){ return null; } };
  /* (round 7) it hovers in: a soft hum that rises as it comes and settles as it stops */
  function hum(sec){ const c = AC(); if(!c) return; try{ const t = c.currentTime, g = c.createGain(), f = c.createBiquadFilter();
    f.type = "lowpass"; f.frequency.value = 900; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.05, t + .15);
    g.gain.setValueAtTime(.05, t + sec * .7); g.gain.exponentialRampToValueAtTime(.0001, t + sec); g.connect(f).connect(c.destination);
    [1, 1.5].forEach(m =>{ const o = c.createOscillator(); o.type = "triangle"; o.frequency.setValueAtTime(110 * m, t);
      o.frequency.linearRampToValueAtTime(190 * m, t + sec * .55); o.frequency.exponentialRampToValueAtTime(96 * m, t + sec); o.connect(g); o.start(t); o.stop(t + sec + .05); }); }catch(e){} }
  /* the lens to scan mode: three quick rising blips */
  function bootSfx(){ [1046.5, 1318.5, 1568].forEach((f, i)=> setTimeout(()=>{ try{ _tone([f], "square", .07, .026); }catch(e){} }, i * 85)); }
  /* a ray fires: a quick bright sweep up, higher each place */
  function zapSfx(i){ const c = AC(); if(!c) return; try{ const t = c.currentTime, o = c.createOscillator(), g = c.createGain(), b = 700 * Math.pow(2, i * 4 / 12);
    o.type = "sine"; o.frequency.setValueAtTime(b, t); o.frequency.exponentialRampToValueAtTime(b * 2.2, t + .14);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.06, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + .2);
    o.connect(g).connect(c.destination); o.start(t); o.stop(t + .22); }catch(e){} }
  const okSfx = ()=>{ try{ _tone([1318.5, 1760], "sine", .12, .045); }catch(e){} };
  const badSfx = ()=>{ try{ _tone([196, 147], "square", .2, .028); }catch(e){} };

  /* it hovers in from beyond the left edge, leaning into the move; it overshoots a little and settles */
  async function rollIn(C, Bd, ms){
    const el = Bd.B.el; ms = ms || 1300; relayout(Bd, true); el.classList.remove("pv-hide"); hum(ms / 1000);
    if(K.reduce()) return;
    const s = Bd.s || 1, dx = -(((Bd.x || 0) + Bd.G.w * s + 90) / s);
    el.classList.add("r7-drive");
    await el.animate([{ translate: px(dx) + " 0", rotate: "1.2deg" }, { translate: "16px 0", rotate: "-1deg", offset: .78 }, { translate: "-5px 0", rotate: ".4deg", offset: .9 }, { translate: "0 0", rotate: "0deg" }],
                     { duration: ms, easing: "cubic-bezier(.22,.75,.35,1)" }).finished.catch(()=>{});
    el.classList.remove("r7-drive");
  }
  const hop = el =>{ el.classList.remove("r7-hop"); void el.offsetWidth; el.classList.add("r7-hop"); setTimeout(()=> el.classList.remove("r7-hop"), 950); };

  /* ---- the chips ---- */
  const cellW = (v, F)=> R7.chipW(v, F), cellH = F => R7.chipH(F), rowW = (opts, F)=> R7.rowW(opts, F);
  /* the right chip goes into the bot: up to its slot, in; the bot charges and wakes. -> the slot (stage px) - where digits fly out */
  async function feed(C, Bd, o){
    const sc = C.sc, B = Bd.B;
    const p = await B.feed(o, sc); C.guard();
    await B.charge(B.cells - B.level, p, sc);
    return p;
  }
  /* HTOI.pick with the chips. cfg: HTOI.pick's + { Bd, F (the digits' size) }; onRight runs after the bot has charged */
  function pick(C, cfg){
    const Bd = cfg.Bd, F = cfg.F || 62;
    return HTOI.pick(C, Object.assign({}, cfg, { cls: "pvs-mqrow r7-chips " + (cfg.cls || ""), parcel: false, render: (o, v)=> R7.chip(o, v, F),
      onWrong: (n, o)=>{ if(Bd) Bd.B.err(); if(cfg.onWrong) cfg.onWrong(n, o); },
      onRight: async o =>{ let p = null; if(Bd) p = await feed(C, Bd, o); if(cfg.onRight) await cfg.onRight(o, p); } }));
  }
  /* the digits of a number flown out of the bot (p) into a sentence's answer row (File2: flyDigits) */
  async function flyOut(C, V, n, p){
    const src = add(C.sc, "i", "vb-src", "left:" + px(p.x) + ";top:" + px(p.y) + ";font-size:56px");
    const W = { ans: k => V.box("q", k), bh: V.bh, F: V.F };
    await HTOS.flyDigits(C.sc, src, n, W, (k, v)=> V.set("q", k, v)); src.remove();
  }

  /* ---- THE SCAN (round 7: beam rays) ---- */
  /* a place's two digit cards: line 1's start, line 2's answer */
  const pairOf = (Bd, k)=>{ const L = Bd.L || [], A = L[0] && L[0].a, Q = L[1] && L[1].q;
    return [A && A.querySelector(".pvs-d" + k), Q && Q.querySelector(".pvs-d" + k)].filter(d => d && d.isConnected); };
  const fig = d =>{ const b = d && d.querySelector(".pvs-v"); return b ? b.textContent.trim() : ""; };
  const digitOf = (n, k)=> HTOI.split(n)[k];
  const MARKS = ["r7-lock", "r7-ok", "r7-bad", "pvi-diff"];
  const restart = (d, c)=>{ d.classList.remove(c); void d.offsetWidth; d.classList.add(c); };
  /* (also drops a pending "pv-pop": a card set while the line's glow held its animation keeps the class, and the pop would replay -
     from opacity 0 - the moment that glow ends, blinking the card out mid-scan) */
  function clear(Bd){ KINDS.forEach(k => pairOf(Bd, k).forEach(d => d.classList.remove(...MARKS, "pv-pop"))); R7.unbeam(Bd.B); }
  /* the scan. o.quick: a shorter one (a re-scan). -> { ok }. A newer scan or unscan stops it where it is */
  async function scan(C, Bd, top, bot, o){
    o = o || {}; const q = !!o.quick, B = Bd.B, el = B.el, id = Bd.sid = (Bd.sid || 0) + 1, live = ()=> Bd.sid === id && C.alive();
    let ok = true;
    try{
      clear(Bd); el.classList.remove("r7-glow"); el.classList.add("r7-scan"); bootSfx();
      await C.wait(q ? 120 : 220);
      for(const [i, k] of ["o", "t", "h"].entries()){
        if(!live()) return { ok: false };
        const ds = pairOf(Bd, k); if(ds.length < 2) continue;
        const same = digitOf(top, k) === digitOf(bot, k); ok = ok && same;
        const bm = R7.beam(B, ds); zapSfx(i);
        ds.forEach(d => restart(d, "r7-lock"));
        await C.wait(q ? 210 : 300);
        if(!live()){ bm.off(); return { ok: false }; }
        ds.forEach(d =>{ d.classList.remove("r7-lock"); d.classList.add(same ? "r7-ok" : "r7-bad"); });
        bm.set(same ? "ok" : "bad"); if(same) okSfx(); else badSfx();
        await C.wait(q ? 130 : 180); bm.off();
      }
      if(!live()) return { ok };
      if(ok){ B.glow(); hop(el); R7.ring(B); try{ const c = K.centre(B.lens, C.sc); K.sparkles({ sc: C.sc }, c.x, c.y, 14); }catch(e){} }
      else B.err();
      await C.wait(q ? 300 : 450);
    }catch(e){ if(e !== C.STOP) console.error(e); return { ok: false }; }
    return { ok };
  }
  /* every mark off, the lens back to its calm light - nothing stays lit */
  async function unscan(C, Bd){ Bd.sid = (Bd.sid || 0) + 1; Bd.B.el.classList.remove("r7-scan", "r7-glow"); clear(Bd); }
  /* the hint for a judge («दोनों संख्याओं के अंक, एक-एक करके मिलाइए»): each place's two digits in turn - ONE pair at a time - a
     soft ray to both (no colours given away) */
  function pairs(Bd, ms){ ms = ms || 650;
    ["h", "t", "o"].forEach((k, i)=> setTimeout(()=>{ const ds = pairOf(Bd, k); if(ds.length < 2) return;
      const bm = R7.beam(Bd.B, ds, "soft"); ds.forEach(d => restart(d, "g4-say"));
      setTimeout(()=>{ bm.off(); ds.forEach(d => d.classList.remove("g4-say")); }, ms); }, i * (ms + 50))); }
  /* the places whose digits differ, marked (amber) while the line says it */
  function diff(Bd, on){ KINDS.forEach(k =>{ const ds = pairOf(Bd, k); if(ds.length === 2 && fig(ds[0]) !== fig(ds[1])) ds.forEach(d => d.classList.toggle("pvi-diff", on !== false)); }); }
  /* where a line says a number (CARD.assets.vo_sync: [t0, t1, "n", value]) - fb when it is not marked */
  function numAt(C, role, n, fb){
    try{ const a = (C.slide.audio || {})[role], id = typeof a === "string" ? a : (a && a.id), ev = ((CARD.assets && CARD.assets.vo_sync) || {})[id] || [];
      const e = ev.find(x => x[2] === "n" && +x[3] === +n); return e ? e[0] : fb; }catch(e){ return fb; }
  }

  /* ---- the table pages' places (G1, G2): the bot bottom-left on the floor (its dome stands left of the table, under Swiftie's
     circle), the table over it all across (clear of Swiftie's circle), the truck's spot and the chips right of the bot ---- */
  function plan(Bd){
    const A = HTOS.AREA.main, bx = A.x0 + 6, top = 750 - 6 - DOWN - Bd.G.h;
    const right = { x0: bx + Bd.vw + 24, x1: A.x1, y0: top + 4, y1: 750 - 8 };
    right.cx = (right.x0 + right.x1) / 2; right.cy = (right.y0 + right.y1) / 2;
    const table = { x0: A.ex.x + 20, x1: A.x1, y0: A.y0, y1: top - 10 };
    return { bot: { x: bx, y: top - UP }, right, table, tableOpen: Object.assign({}, table, { y0: A.band + 10 }) };
  }
  /* a table of geometry g at its biggest in room R2: { x, y, s } */
  function fitIn(g, R2){ const s = Math.min(1, (R2.x1 - R2.x0) / g.W, (R2.y1 - R2.y0) / g.H);
    return { x: (R2.x0 + R2.x1) / 2 - g.W * s / 2, y: R2.y0 + Math.max(0, (R2.y1 - R2.y0 - g.H * s) / 2), s }; }

  return { geo, bot, rollIn, settled, relayout, cellW, cellH, rowW, pick, feed, flyOut, scan, unscan, pairs, diff, numAt, plan, fitIn, hop, UP, DOWN };
})();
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
/* ================================ HTO_FAMILY: three numbers, one family - ONE page (T2) ================================
   The bars stay on top all page long: the whole (boxes in the godown) over its two parts. Under them a window: the two additions,
   which slide out to the left as the two subtractions slide in from the right.
   (round 4, point 3: "when we show one big number stripe, so there we can show animation that big number's copy will come just
   below and will divided into two part, this will give feel that its broken into parts") the whole bar runs out from its left end;
   its COPY drops just below it and cracks into the two parts, each named as it is said. (point 3: "at last when we show both
   addition and subtraction in the page, it looks cluttered ... not able to focus what and where to look") the closing view is two
   clean columns, «जोड़» and «घटाव», each under its word, a line between them, big bare digits (point 1), no green - only what is
   said glows (point 6). In a subtraction the part taken away jumps off and drives away (a dashed outline stays), then comes back.
   data { whole, p1, p2, cues } */
PVModules.HTO_FAMILY = {
  mount(host, slide){
    const d = slide.data, K = PVK, sc = HTO.scene(host), C = K.ctx(slide, sc), { px, add, setXY } = K, CU = d.cues || {};
    sc.classList.add("g4-bare");
    state.ownsAudio = true; state.locked = false; setNavActive(false); pvReplay(C); setSwMood("teach");
    const cueIf = (role, cues)=> C.has(role) ? C.cue(role, cues) : Promise.resolve().then(()=> cues.forEach(c =>{ try{ c[1](); }catch(e){ console.error(e); } }));
    const at = (role, name, fb)=>{ const c = CU[role]; return c && c[name] != null ? c[name] : fb; };
    const A = HTOS.AREA.tutFull, Wd = HTO.group(sc), SWX = A.sw.x + 12;
    const ease = "cubic-bezier(.45,.05,.35,1)";

    /* ---- the bars ---- */
    const BW = Math.min(1010, A.w - 110), BH = 72, X0 = A.cx - BW / 2, Y0 = A.y0 + 14, Y1 = Y0 + BH + 14, w1 = Math.round(BW * d.p1 / d.whole);
    const bar = (cls, x, y, w, n)=>{ const e = add(Wd, "div", "pvi-bar g3-bar " + cls, "width:" + px(w) + ";height:" + px(BH) + ";font-size:" + px(Math.round(BH * .56)));
      e.innerHTML = "<b>" + n + "</b>"; setXY(e, x, y); e._n = n; e.dataset.n = n; e._home = { x, y }; return e; };
    const B = { w: bar("pvi-bar-w", X0, Y0, BW, d.whole), p1: bar("pvi-bar-p1", X0, Y1, w1 - 5, d.p1), p2: bar("pvi-bar-p2", X0 + w1 + 5, Y1, BW - w1 - 5, d.p2) };
    const bars = Object.values(B); bars.forEach(e => e.classList.add("pv-hide"));
    const guides = [X0, X0 + BW].map(x =>{ const g = add(Wd, "i", "g3-guide", "height:" + px(Y1 + BH - Y0 + 16)); setXY(g, x - 2, Y0 - 8); return g; });
    const clear = ()=> bars.forEach(e => e.classList.remove("on", "dim"));
    const dimAll = ()=> bars.forEach(e =>{ e.classList.remove("on"); e.classList.add("dim"); });
    const undim = k => B[k].classList.remove("dim");
    const ghosts = {};
    /* a part jumps off its place and drives away (to the side it is nearer), a dashed outline staying; back(): it comes back */
    function away(k){ const b = B[k], left = b._home.x + b.offsetWidth / 2 < A.cx;
      const g = add(Wd, "div", "g3-ghost", "width:" + px(b.offsetWidth) + ";height:" + px(BH)); setXY(g, b._home.x, b._home.y); ghosts[k] = g; K.pop(g);
      try{ playSfxFile("sfx_whoosh", .35); }catch(e){}
      if(K.reduce()){ b.style.opacity = "0"; return; }
      b.animate([{ translate: "0 0", rotate: "0deg" }, { translate: "0 -30px", rotate: (left ? -4 : 4) + "deg", offset: .25 },
                 { translate: px(left ? -(b._home.x + b.offsetWidth + 60) : 1333 - b._home.x + 60) + " -30px", rotate: "0deg" }], { duration: 900, easing: "cubic-bezier(.5,0,.75,.6)", fill: "forwards" }); }
    function back(k){ const b = B[k], g = ghosts[k]; delete ghosts[k]; b.style.opacity = "";
      b.getAnimations().forEach(a => a.cancel());
      if(!K.reduce()){ const left = b._home.x + b.offsetWidth / 2 < A.cx;
        b.animate([{ translate: px(left ? -(b._home.x + b.offsetWidth + 60) : 1333 - b._home.x + 60) + " 0" }, { translate: "0 0" }], { duration: 700, easing: "cubic-bezier(.25,.7,.35,1)" }); }
      setTimeout(()=>{ if(g) g.remove(); K.knock(); }, 680); }
    /* the parts change places (an arc each) - and back */
    let swapped = false;
    function swap(){ swapped = !swapped; const a = B.p1, b = B.p2;
      const pa = swapped ? { x: X0 + b.offsetWidth + 10, y: Y1 } : a._home, pb = swapped ? { x: X0, y: Y1 } : b._home;
      [[a, pa, -1], [b, pb, 1]].forEach(([e, p, s])=>{ const dx = p.x - e._x;
        if(!K.reduce()) e.animate([{ translate: "0 0" }, { translate: px(dx / 2) + " " + px(s * 46), offset: .5 }, { translate: px(dx) + " 0" }], { duration: 760, easing: ease });
        setTimeout(()=> setXY(e, p.x, p.y), K.reduce() ? 0 : 750); });
      try{ PVSFX.move(); }catch(e){} setTimeout(()=> K.knock(), 760); }

    /* ---- (point 3) the whole's copy drops just below it, and cracks into the two parts ---- */
    let CP = null;
    function dropCopy(){
      CP = add(Wd, "div", "pvi-bar g3-bar pvi-bar-w g4-copy", "width:" + px(BW) + ";height:" + px(BH) + ";font-size:" + px(Math.round(BH * .56)));
      CP.innerHTML = "<b>" + d.whole + "</b>"; setXY(CP, X0, Y0); CP.style.zIndex = 4;
      try{ playSfxFile("sfx_whoosh", .3); }catch(e){}
      return K.glide(CP, { x: X0, y: Y1 }, 650, false).then(()=> K.knock());
    }
    function crack(){
      if(!CP) return;
      const cx = X0 + w1, z = add(Wd, "i", "g4-crack", "height:" + px(BH + 16)); setXY(z, cx - 9, Y1 - 8); z.style.zIndex = 6;
      try{ _tone([880, 660], "triangle", .1, .05); }catch(e){}
      setTimeout(()=>{ if(!C.alive()) return;
        /* the copy is gone: its two halves stand where it was, then step apart a little */
        CP.remove(); CP = null; z.remove();
        [["p1", -1], ["p2", 1]].forEach(([k, s])=>{ const b = B[k]; b.classList.remove("pv-hide"); b.querySelector("b").style.opacity = "0";
          if(!K.reduce()) b.animate([{ translate: px(-s * 5) + " 0", scale: "1" }, { translate: px(s * 10) + " -6px", scale: "1.02", offset: .45 }, { translate: "0 0", scale: "1" }], { duration: 520, easing: "ease-out" }); });
        try{ PVSFX.magic(); K.sparkles(C, cx, Y1 + BH / 2, 10); }catch(e){} K.knock(); }, 380);
    }
    const nameNum = k =>{ const b = B[k].querySelector("b"); if(b){ b.style.opacity = ""; K.pop(b); } };

    /* ---- the window under the bars and its two panels: additions | subtractions ---- */
    const VY0 = Y1 + BH + 26, VX0 = A.x0 + 6, VX1 = A.x1 - 6, VW = VX1 - VX0, VH = A.y1 - VY0;
    const view = add(Wd, "div", "g3-view", "width:" + px(VW) + ";height:" + px(VH)); setXY(view, VX0, VY0);
    const pane = i =>{ const p = add(view, "div", "g3-layer g3-pane", "width:" + px(VW) + ";height:" + px(VH)); setXY(p, i * VW, 0); return p; };
    const PA = pane(0), PS = pane(1);
    let F = 66; const LG = 30; let HS = HTOI.hsumOf(F, false, true);
    /* clear of Swiftie's corner: the lines' left edge at SWX when the lower line reaches his head */
    while(F > 40 && HS.HW > VX1 - Math.max(SWX, A.cx - HS.HW / 2)){ F -= 2; HS = HTOI.hsumOf(F, false, true); }
    const blockH = 2 * (HS.hup + HS.hdown) + LG, ly0 = Math.max(10, (Math.min(VH, A.sw.y - VY0 + 120) - blockH) / 2), lys = [ly0 + HS.hup, ly0 + HS.hup + HS.hdown + LG + HS.hup];
    const lx = Math.max(SWX, A.cx - HS.HW / 2) - VX0;
    const DEF = [{ top: d.p1, bot: d.p2, op: "+", ans: d.whole, tag: "जोड़", map: ["p1", "p2", "w"] },
                 { top: d.p2, bot: d.p1, op: "+", ans: d.whole, tag: "जोड़", map: ["p2", "p1", "w"] },
                 { top: d.whole, bot: d.p2, op: "−", ans: d.p1, tag: "घटाव", map: ["w", "p2", "p1"] },
                 { top: d.whole, bot: d.p1, op: "−", ans: d.p2, tag: "घटाव", map: ["w", "p1", "p2"] }];
    const SUMS = DEF.map((o, i)=>{ const V = HTOI.hsum(i < 2 ? PA : PS, { x: lx, y: lys[i % 2], F, top: o.top, bot: o.bot, op: o.op, ans: o.ans, tag: o.tag,
      tagCls: o.op === "+" ? "pvi-tag-add" : "pvi-tag-sub", tagLeft: true });
      V.hide(); V.def = o; V.pane = i < 2 ? PA : PS; return V; });

    /* a number flies from its bar into its place in a sentence */
    async function flyNum(k, V, row){
      const b = B[k], n = b._n;
      const r = b.getBoundingClientRect(), s = sc.getBoundingClientRect(), kk = s.width / 1333 || 1;
      const from = { x: (r.left - s.left) / kk + r.width / kk / 2, y: (r.top - s.top) / kk + r.height / kk / 2 };
      const f = add(Wd, "div", "pvi-fly pvi-fly1", "font-size:" + px(V.F) + ";width:" + px(V.W) + ";height:" + px(V.bh));
      f.innerHTML = String(n).split("").map(c => "<span>" + c + "</span>").join(""); f.style.zIndex = 60;
      const to = { x: VX0 + V.X[row], y: VY0 + V.y - V.bh / 2 };
      setXY(f, from.x - V.W / 2, from.y - V.bh / 2);
      try{ playSfxFile("tt_tray_fly", .35); }catch(e){}
      if(!K.reduce()){ const dx = to.x - f._x, dy = to.y - f._y;
        await f.animate([{ translate: "0 0", scale: ".7" }, { translate: px(dx * .5) + " " + px(Math.min(0, dy) - 60), scale: "1.1", offset: .5 }, { translate: px(dx) + " " + px(dy), scale: "1" }],
                        { duration: 700, easing: ease, fill: "forwards" }).finished.catch(()=>{}); }
      f.remove(); V.show(row === "a" ? "a" : row === "b" ? "b" : "q"); K.pop(V[row]);
    }
    /* a sentence built number by number as the line says it, each number flying from its bar (the bars not in it go dim) */
    const sumCue = (i, role, extra)=>{ const V = SUMS[i], m = V.def.map, sub = V.def.op === "−"; const fl = [];
      return cueIf(role, [[.01, ()=>{ clear(); dimAll(); }],
                          [at(role, "a", .05), ()=>{ undim(m[0]); fl.push(flyNum(m[0], V, "a")); }],
                          [at(role, "b", .35), ()=>{ undim(m[1]);
                                                    if(sub){ away(m[1]); fl.push(K.wait(260).then(()=>{ V.show("b"); K.pop(V.b); })); }
                                                    else fl.push(flyNum(m[1], V, "b")); }],
                          [at(role, "q", .7), ()=>{ undim(m[2]); fl.push(flyNum(m[2], V, "q")); }]].concat(extra || []))
        .then(()=> Promise.all(fl)).then(()=> V.show()); };

    K.run(C, async ()=>{
      await C.wait(200);
      /* the whole bar runs out from its left end; its number */
      const grow = ()=>{ K.show(B.w); if(!K.reduce()) B.w.animate([{ clipPath: "inset(0 100% 0 0 round 14px)" }, { clipPath: "inset(0 0 0 0 round 14px)" }], { duration: 900, easing: ease });
        try{ playSfxFile("sfx_whoosh", .3); }catch(e){} };
      await cueIf("intro1", [[at("intro1", "bar", .12), grow], [at("intro1", "n", .55), ()=> K.pop(B.w.querySelector("b"))]]);
      if(B.w.classList.contains("pv-hide")) K.show(B.w); C.guard();
      /* its copy drops just below and cracks into the two parts; each part's number as it is said */
      let dropped = null;
      await cueIf("intro2", [[.02, ()=>{ dropped = dropCopy(); }],
                             [Math.max(.06, at("intro2", "p1", .3) - .08), ()=>{ (dropped || Promise.resolve()).then(()=>{ if(C.alive()) crack(); }); }],
                             [at("intro2", "p1", .3) + .02, ()=> setTimeout(()=>{ if(C.alive()) nameNum("p1"); }, 420)],
                             [at("intro2", "p2", .66), ()=> nameNum("p2")]]);
      if(dropped) await dropped; if(CP) crack(); await C.wait(450); C.guard();
      bars.forEach(e =>{ K.show(e); const b = e.querySelector("b"); if(b) b.style.opacity = ""; }); clear();
      /* the measuring lines: the two parts end where the whole ends */
      await cueIf("family", [[at("family", "parts", .1), ()=> guides.forEach(g => g.classList.add("on"))],
                             [at("family", "all", .55), ()=> bars.forEach((e, i)=> setTimeout(()=> K.pop(e), i * 160))], [.995, ()=> guides.forEach(g => g.classList.remove("on"))]]);
      guides.forEach(g => g.classList.remove("on")); C.guard();
      /* the two additions (the parts change places for the second) */
      await sumCue(0, "add1"); C.guard(); clear(); await C.wait(200);
      await sumCue(1, "add2", [[.02, swap]]); C.guard(); clear(); await C.wait(200);
      /* the additions slide out to the left, the subtractions come in from the right */
      await cueIf("slide", [[.05, ()=>{ if(swapped) swap(); try{ PVSFX.move(); }catch(e){}
        [PA, PS].forEach(p =>{ if(!K.reduce()) p.animate([{ translate: "0 0" }, { translate: px(-VW) + " 0" }], { duration: 900, easing: ease, fill: "forwards" }); }); }]]);
      await C.wait(950); C.guard();
      [PA, PS].forEach(p =>{ p.getAnimations().forEach(a => a.cancel()); }); setXY(PA, -VW, 0); setXY(PS, 0, 0);
      await sumCue(2, "sub1"); C.guard(); back("p2"); await C.wait(760); clear();
      await sumCue(3, "sub2"); C.guard(); back("p1"); await C.wait(760); clear();
      /* (point 3) the closing view: two columns - «जोड़» | «घटाव» - each under its word, a line between them; the lines' own
         names go (the column says it); as big as the window lets them be */
      /* the columns start right of Swiftie's corner (the lower line reaches his head) */
      const inner = HS.HW - HS.lead, GAPC = 110, L0 = Math.max(20, SWX - VX0 + 6), R0 = 20;
      const k = Math.min(.94, (VW - L0 - R0 - GAPC) / (2 * inner)), colW = inner * k, x1 = L0 + (VW - R0 - L0 - 2 * colW - GAPC) / 2, xR = x1 + colW + GAPC;
      const HEADH = 54, top = Math.max(6, (Math.min(VH, A.sw.y - VY0 + 60) - HEADH - blockH * k) / 2);
      const head = (t, x, cls)=>{ const e = add(view, "b", "g4-colhead " + cls, "width:" + px(colW)); e.textContent = t; setXY(e, x, top); e.classList.add("pv-hide"); return e; };
      const HA = head("जोड़", x1, "g4-ch-add"), HSU = head("घटाव", xR, "g4-ch-sub");
      const div = add(view, "i", "g4-coldiv", "height:" + px(HEADH + blockH * k)); setXY(div, x1 + colW + GAPC / 2 - 2, top); div.classList.add("pv-hide");
      const dropTags = ()=> SUMS.forEach(V =>{ if(!V.tag) return; if(!K.reduce()) V.tag.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: "forwards" }); setTimeout(()=> V.tag.classList.add("pv-hide"), 300); });
      const place = (p, x)=>{ const y = top + HEADH - ly0 * k + 8;
        p.style.transformOrigin = "0 0"; const from = { x: p._x, y: p._y };
        setXY(p, x - (lx + HS.lead) * k, y); p.style.scale = String(k);
        if(!K.reduce()) p.animate([{ translate: px(from.x - p._x) + " " + px(from.y - p._y), scale: "1" }, { translate: "0 0", scale: String(k) }], { duration: 800, easing: ease }); };
      const beatHead = e =>{ e.classList.remove("g4-ch-on"); void e.offsetWidth; e.classList.add("g4-ch-on"); };
      await cueIf("rule", [[.02, ()=>{ try{ PVSFX.move(); }catch(e){} dropTags(); place(PA, x1); place(PS, xR); setTimeout(()=>{ if(C.alive()) [HA, HSU, div].forEach(e => K.show(e)); }, 520); }],
                           [at("rule", "glow", .4), ()=>{ K.show(HA); beatHead(HA); }], [at("rule", "sub", .7), ()=>{ K.show(HSU); beatHead(HSU); }]]);
      [HA, HSU, div].forEach(e => K.show(e)); clear();
      GameBus.emit("hto_family_demo_done", { slide_id: slide.id, whole: d.whole, p1: d.p1, p2: d.p2 });
      const bottom = VY0 + top + HEADH + blockH * k + 10;
      await HTOI.clearNext(C, Wd, A, { top: Y0, bot: bottom });
      setNavActive(true);
    });
  }
};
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
/* ================================ round 5 (2026-12-19): T2 in File2's way - three numbers, one family ================================
   The SME deck's slides 4-5 on one page: the whole bar 362 (blue) over its two parts 217 (green) and 145 (orange), each lit as
   it is named, the three together on «एक परिवार»; under the bars the four sentences come one by one as the voice says them
   (the bars in the sentence lit, the others grey; in a subtraction the part taken away is hatched); at the end all four glow.
   Every number in File2's digit cards ("we need the number in cards like my file1 and file2"); the sentences one under the
   other, each with its pill «जोड़» / «घटाव» on its left like T1 / T3's lines - the biggest cards the card lets them be.
   Kept from round 4 (the user's point 3): the whole bar's copy drops just below it and cracks into the two parts.
   (round 5b, 2026-12-22 - the user: "if there any other way to make this screen even more cool then implement it ... the numbers
   should only highlight with the sync of VO and once its done do not keep it highlighted"; "add some cool sfx")
     - an addition: as its total is said, copies of the two parts rise into the whole bar and melt into it (part + part = whole);
       a subtraction: on "हटाएँ" the part taken away lifts off and floats away (its place left hatched), the part that is left
       pulses with its number - and when the sentence is done the taken part drops back into its place.
     - nothing stays lit: the bars / sentences light only while the voice is on them; at the end no bar and no number is lit.
     - sounds for the bar's run, the crack, the numbers' flights and landings, the join, the lift and the drop back (R5SFX).
   data { whole, p1, p2, cues } */
PVModules.HTO_FAM5 = {
  mount(host, slide){
    const d = slide.data, K = PVK, sc = HTO.scene(host), C = K.ctx(slide, sc), { px, add, setXY } = K, CU = d.cues || {}, KINDS = HTO.KINDS;
    sc.classList.add("r5c");
    state.ownsAudio = true; state.locked = false; setNavActive(false); pvReplay(C); setSwMood("teach");
    const cueIf = (role, cues)=> C.has(role) ? C.cue(role, cues) : Promise.resolve().then(()=> cues.forEach(c =>{ if(typeof c[0] !== "number") return; try{ c[1](); }catch(e){ console.error(e); } }));
    const at = (role, name, fb)=>{ const c = CU[role]; return c && c[name] != null ? c[name] : fb; };
    const A = HTOS.AREA.tutFull, Wd = HTO.group(sc), SWX = A.sw.x + 14;
    const ease = "cubic-bezier(.45,.05,.35,1)";

    /* a number in digit cards (W: as wide as a sentence's number of that size) */
    const cardNum = (par, n, f)=>{ const s = String(n), ks = KINDS.slice(3 - s.length), bw = 1.08 * f, gap = .14 * f, W = 3 * bw + 2 * gap;
      const e = add(par, "div", "pv-vc pvs-vc pvi-vc pvi-one pvs-a r5-num", "font-size:" + px(f) + ";height:" + px(1.4 * f) + ";width:" + px(W) + ";gap:" + px(gap));
      e.innerHTML = s.split("").map((c, i)=> '<span class="pv-d pvs-d pvs-d' + ks[i] + '"><b class="pvs-v">' + c + '</b></span>').join("");
      e._w = W; e._h = 1.4 * f; return e; };

    /* ---- the bars ---- */
    const BW = Math.min(1060, A.w - 100), BH = 80, X0 = A.cx - BW / 2, Y0 = A.y0 + 10, Y1 = Y0 + BH + 14, w1 = Math.round(BW * d.p1 / d.whole), FB = Math.round(BH * .56);
    const bar = (cls, x, y, w, n)=>{ const e = add(Wd, "div", "pvi-bar g3-bar " + cls, "width:" + px(w) + ";height:" + px(BH));
      e._num = cardNum(e, n, FB); e._num.style.position = "relative"; setXY(e, x, y); e._n = n; e.dataset.n = n; e._home = { x, y }; return e; };
    const B = { w: bar("pvi-bar-w", X0, Y0, BW, d.whole), p1: bar("pvi-bar-p1", X0, Y1, w1 - 5, d.p1), p2: bar("pvi-bar-p2", X0 + w1 + 5, Y1, BW - w1 - 5, d.p2) };
    const bars = Object.values(B); bars.forEach(e => e.classList.add("pv-hide"));
    const guides = [X0, X0 + BW].map(x =>{ const g = add(Wd, "i", "g3-guide", "height:" + px(Y1 + BH - Y0 + 16)); setXY(g, x - 2, Y0 - 8); return g; });
    const clear = ()=> bars.forEach(e => e.classList.remove("on", "dim"));
    const dimAll = ()=> bars.forEach(e =>{ e.classList.remove("on"); e.classList.add("dim"); });
    const undim = k =>{ B[k].classList.remove("dim"); B[k].classList.add("on"); };
    const hatch = (k, on)=> B[k].classList.toggle("r5-hatch", on !== false);
    /* the parts change places (an arc each) - and back */
    let swapped = false;
    function swap(){ swapped = !swapped; const a = B.p1, b = B.p2;
      const pa = swapped ? { x: X0 + b.offsetWidth + 10, y: Y1 } : a._home, pb = swapped ? { x: X0, y: Y1 } : b._home;
      [[a, pa, -1], [b, pb, 1]].forEach(([e, p, s])=>{ const dx = p.x - e._x;
        if(!K.reduce()) e.animate([{ translate: "0 0" }, { translate: px(dx / 2) + " " + px(s * 46), offset: .5 }, { translate: px(dx) + " 0" }], { duration: 760, easing: ease });
        setTimeout(()=> setXY(e, p.x, p.y), K.reduce() ? 0 : 750); });
      try{ PVSFX.move(); }catch(e){} setTimeout(()=> K.knock(), 760); }

    /* ---- (round 4, point 3) the whole's copy drops just below it, and cracks into the two parts ---- */
    let CP = null;
    function dropCopy(){
      CP = add(Wd, "div", "pvi-bar g3-bar pvi-bar-w g4-copy", "width:" + px(BW) + ";height:" + px(BH));
      const n = cardNum(CP, d.whole, FB); n.style.position = "relative"; setXY(CP, X0, Y0); CP.style.zIndex = 4;
      try{ playSfxFile("sfx_whoosh", .3); }catch(e){}
      return K.glide(CP, { x: X0, y: Y1 }, 650, false).then(()=> K.knock());
    }
    function crack(){
      if(!CP) return;
      const cx = X0 + w1, z = add(Wd, "i", "g4-crack", "height:" + px(BH + 16)); setXY(z, cx - 9, Y1 - 8); z.style.zIndex = 6;
      R5SFX.crack();
      setTimeout(()=>{ if(!C.alive()) return;
        CP.remove(); CP = null; z.remove();
        [["p1", -1], ["p2", 1]].forEach(([k, s])=>{ const b = B[k]; b.classList.remove("pv-hide"); b._num.style.opacity = "0";
          if(!K.reduce()) b.animate([{ translate: px(-s * 5) + " 0", scale: "1" }, { translate: px(s * 10) + " -6px", scale: "1.02", offset: .45 }, { translate: "0 0", scale: "1" }], { duration: 520, easing: "ease-out" }); });
        try{ PVSFX.magic(); K.sparkles(C, cx, Y1 + BH / 2, 10); }catch(e){} K.knock(); }, 380);
    }
    /* a part named: its number shows, the bar lights (SME: "each lights as it is named") */
    const nameNum = k =>{ const n = B[k]._num; n.style.opacity = ""; K.pop(n); B[k].classList.add("on"); R5SFX.show(); };

    /* ---- the four sentences, one under the other, each with its pill on the left ---- */
    const RY0 = Y1 + BH + 26, RY1 = A.y1 - 6;
    const fit = F =>{ const H = HTOI.hsumOf(F, false, true, true), x = Math.max(SWX, A.cx - H.HW / 2), gap = .26 * F;
      return x + H.HW <= A.x1 - 8 && 4 * H.bh + 3 * gap <= RY1 - RY0 ? { H, x, gap } : null; };
    let F = 60; while(F > 36 && !fit(F)) F -= 2;
    const FL = fit(F) || { H: HTOI.hsumOf(F, false, true, true), x: SWX, gap: .26 * F }, HS = FL.H, lx = FL.x;
    const blockH = 4 * HS.bh + 3 * FL.gap, ry = i => RY0 + Math.max(0, (RY1 - RY0 - blockH) / 2) + HS.bh / 2 + i * (HS.bh + FL.gap);
    const DEF = [{ top: d.p1, bot: d.p2, op: "+", ans: d.whole, tag: "जोड़", map: ["p1", "p2", "w"] },
                 { top: d.p2, bot: d.p1, op: "+", ans: d.whole, tag: "जोड़", map: ["p2", "p1", "w"] },
                 { top: d.whole, bot: d.p2, op: "−", ans: d.p1, tag: "घटाव", map: ["w", "p2", "p1"] },
                 { top: d.whole, bot: d.p1, op: "−", ans: d.p2, tag: "घटाव", map: ["w", "p1", "p2"] }];
    const SUMS = DEF.map((o, i)=>{ const V = HTOI.hsum(Wd, { x: lx, y: ry(i), F, top: o.top, bot: o.bot, op: o.op, ans: o.ans, tag: o.tag,
      tagCls: o.op === "+" ? "pvi-tag-add" : "pvi-tag-sub", tagLeft: true, card: true });
      if(V.tag) V.tag.style.fontSize = px(Math.round(F * .5));
      V.hide(); V.def = o; return V; });
    C.syncV = null;

    /* a number flies from its bar into its place in a sentence (it grows to the sentence's size on the way) */
    async function flyNum(k, V, row){
      const src = B[k]._num, c = K.centre(src, sc), to = V[row], s0 = FB / V.F;
      const f = cardNum(Wd, B[k]._n, V.F); f.style.zIndex = 60; f.style.transformOrigin = "0 0"; setXY(f, to._x, to._y);
      try{ playSfxFile("tt_tray_fly", .35); }catch(e){}
      if(!K.reduce()){ const fx = c.x - f._w * s0 / 2, fy = c.y - f._h * s0 / 2, dx = fx - to._x, dy = fy - to._y;
        await f.animate([{ translate: px(dx) + " " + px(dy), scale: String(s0) }, { translate: px(dx * .5) + " " + px(Math.min(dy, 0) * .5 - 50), scale: String((1 + s0) / 2), offset: .5 }, { translate: "0 0", scale: "1" }],
                        { duration: 720, easing: ease, fill: "forwards" }).finished.catch(()=>{}); }
      f.remove(); V.show(row === "a" ? "a" : row === "b" ? "b" : "q"); K.pop(V[row]); K.knock();
    }
    /* (round 5b) an addition's total: copies of the two parts rise into the whole bar and melt into it - part + part = whole */
    function join(){ R5SFX.join(); if(K.reduce()) return;
      [B.p1, B.p2].forEach((b, i)=>{ const c = b.cloneNode(true); c.classList.remove("dim", "on", "r5-hatch", "g4-say"); c.classList.add("r5-ghost");
        Wd.appendChild(c); setXY(c, b._x, b._y); c.style.zIndex = 5;
        c.animate([{ translate: "0 0", opacity: .95 }, { translate: "0 " + px(Y0 - Y1), opacity: .9, offset: .7 }, { translate: "0 " + px(Y0 - Y1), opacity: 0 }],
                  { duration: 820, delay: i * 70, easing: ease, fill: "forwards" }).onfinish = ()=> c.remove(); });
      setTimeout(()=>{ if(!C.alive()) return; B.w.animate([{ scale: "1" }, { scale: "1.03" }, { scale: "1" }], { duration: 420, easing: "ease-out" }); K.sparkles(C, X0 + BW / 2, Y0 + BH / 2, 10); }, 640); }
    /* (round 5b) a subtraction's "हटाएँ": the part taken away lifts off and floats away, its place left hatched; afterwards it drops back */
    function lift(k){ if(B[k].classList.contains("r5-hatch")) return; hatch(k); R5SFX.lift(); if(K.reduce()) return;
      const b = B[k], c = b.cloneNode(true); c.classList.remove("dim", "r5-hatch", "g4-say"); c.classList.add("on", "r5-ghost");
      Wd.appendChild(c); setXY(c, b._x, b._y); c.style.zIndex = 5;
      c.animate([{ translate: "0 0", opacity: 1 }, { translate: "0 -24px", opacity: 1, offset: .35 }, { translate: px(70) + " " + px(-74), opacity: 0 }], { duration: 950, easing: ease, fill: "forwards" }).onfinish = ()=> c.remove(); }
    function dropBack(k){ if(!B[k].classList.contains("r5-hatch")) return; hatch(k, false); R5SFX.back(); K.knock();
      if(!K.reduce()) B[k].animate([{ translate: "0 -26px", opacity: .4 }, { translate: "0 0", opacity: 1 }], { duration: 440, easing: "cubic-bezier(.3,1.4,.5,1)" }); }
    const pulse = k =>{ if(!K.reduce()) B[k].animate([{ scale: "1" }, { scale: "1.04" }, { scale: "1" }], { duration: 460, easing: "ease-out" }); };
    /* a sentence built number by number as the line says it (SME: "the bars used light up when that number calls and till then
       other should grayish"; a subtraction: "the part taken away is hatched") */
    const sumCue = (i, role, extra)=>{ const V = SUMS[i], m = V.def.map, sub = V.def.op === "−"; const fl = [];
      const tk = at(role, "take", null);
      return cueIf(role, [[.01, ()=>{ clear(); dimAll(); }],
                          [at(role, "a", .05), ()=>{ undim(m[0]); fl.push(flyNum(m[0], V, "a")); }],
                          [at(role, "b", .35), ()=>{ undim(m[1]); fl.push(flyNum(m[1], V, "b").then(()=>{ if(sub && tk == null && C.alive()) lift(m[1]); })); }],
                          [sub ? tk : null, ()=> lift(m[1])],
                          [at(role, "q", .7), ()=>{ undim(m[2]); fl.push(flyNum(m[2], V, "q")); if(sub) pulse(m[2]); else join(); }]].concat(extra || []))
        .then(()=> Promise.all(fl)).then(()=>{ V.show(); if(sub) lift(m[1]); }); };
    const glow = (Vs, on)=> Vs.forEach(V => [V.a, V.b, V.q].forEach(e => e.classList.toggle("r5-lit", on !== false)));

    K.run(C, async ()=>{
      await C.wait(200);
      /* the whole bar runs out from its left end; its number */
      const grow = ()=>{ K.show(B.w); if(!K.reduce()) B.w.animate([{ clipPath: "inset(0 100% 0 0 round 14px)" }, { clipPath: "inset(0 0 0 0 round 14px)" }], { duration: 900, easing: ease });
        try{ playSfxFile("sfx_whoosh", .3); }catch(e){} R5SFX.grow(); };
      B.w._num.style.opacity = "0";
      await cueIf("intro1", [[at("intro1", "bar", .12), grow], [at("intro1", "n", .55), ()=> nameNum("w")]]);
      if(B.w.classList.contains("pv-hide")) K.show(B.w); B.w._num.style.opacity = ""; C.guard();
      /* its copy drops just below and cracks into the two parts; each part's number as it is said */
      let dropped = null;
      await cueIf("intro2", [[.02, ()=>{ B.w.classList.remove("on"); dropped = dropCopy(); }],
                             [Math.max(.06, at("intro2", "p1", .3) - .08), ()=>{ (dropped || Promise.resolve()).then(()=>{ if(C.alive()) crack(); }); }],
                             [at("intro2", "p1", .3) + .02, ()=> setTimeout(()=>{ if(C.alive()) nameNum("p1"); }, 420)],
                             [at("intro2", "p2", .66), ()=>{ B.p1.classList.remove("on"); nameNum("p2"); }]]);
      if(dropped) await dropped; if(CP) crack(); await C.wait(450); C.guard();
      bars.forEach(e =>{ K.show(e); e._num.style.opacity = ""; }); clear();
      /* the measuring lines: the two parts end where the whole ends; "ये तीन संख्याएँ, एक परिवार" - the three light together */
      await cueIf("family", [[at("family", "parts", .1), ()=> guides.forEach(g => g.classList.add("on"))],
                             [at("family", "all", .55), ()=> bars.forEach((e, i)=>{ e.classList.add("on"); setTimeout(()=>{ if(!C.alive()) return; K.pop(e); R5SFX.write(i); }, i * 160); })],
                             [.995, ()=> guides.forEach(g => g.classList.remove("on"))]]);
      guides.forEach(g => g.classList.remove("on")); clear(); C.guard();
      /* the two additions (the parts change places for the second) */
      await sumCue(0, "add1"); C.guard(); clear(); await C.wait(200);
      await sumCue(1, "add2", [[.02, swap]]); C.guard(); clear(); await C.wait(200);
      /* "अब घटाकर देखते हैं" */
      await cueIf("slide", [[.05, ()=>{ if(swapped) swap(); }]]);
      if(swapped) swap(); await C.wait(300); C.guard();
      await sumCue(2, "sub1"); C.guard(); await C.wait(400); dropBack("p2"); clear(); await C.wait(350);
      await sumCue(3, "sub2"); C.guard(); await C.wait(400); dropBack("p1"); clear(); await C.wait(300);
      /* "एक परिवार की तीन संख्याओं से, दो जोड़ और दो घटाव बनते हैं।" (SME: "All four sums glow") - in step with the voice and only
         while it is said (round 5b, point 2): the three bars pop as "तीन संख्याओं" is said, the two additions glow on "दो जोड़",
         the two subtractions on "दो घटाव"; when the line ends nothing is left lit */
      const fam = ()=> bars.forEach((e, i)=> setTimeout(()=>{ if(!C.alive()) return; K.pop(e); R5SFX.write(i); }, i * 150));
      await cueIf("rule", [[at("rule", "fam", .2), fam],
                           [at("rule", "glow", .4), ()=>{ glow(SUMS.slice(0, 2)); R5SFX.lit(); }],
                           [at("rule", "sub", .7), ()=>{ glow(SUMS.slice(0, 2), false); glow(SUMS.slice(2)); R5SFX.lit(); }]]);
      await C.wait(250); glow(SUMS, false); clear(); C.guard();
      GameBus.emit("hto_family_demo_done", { slide_id: slide.id, whole: d.whole, p1: d.p1, p2: d.p2 });
      await HTOI.clearNext(C, Wd, A, { top: Y0, bot: ry(3) + HS.bh / 2 + 6 });
      setNavActive(true);
    });
  }
};
