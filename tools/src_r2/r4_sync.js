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
