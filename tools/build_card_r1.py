"""MT03A01_L02_S08 · revise round 1 (2026-12-17) - builds card.json and embeds it into index.html / MT03A01_L02_S08.html.

Base: _archive_v1/card.json (the first draft, metadata + every unchanged line kept). The slides follow the SME deck
(MT03A01_L02_S08_Feedback PPT.pptx): T1 -> T3A (the family: additions) -> T3B (subtractions) -> T2 -> G1 .. G4 -> P1 .. P6 -> CEL.
New / reworded lines: tools/vo_r1.tsv (made with Microsoft Kalpana, as the first draft's; see CHANGES.md D3).
Cue times (where a word starts in its clip, 0..1) are measured from the clips: ffmpeg silencedetect finds the speech and its
pauses, the line's text is laid over them (each stretch between pauses gets its own words), and a marker's place in its
stretch is taken by its share of the letters.

Run from the lesson folder:  PYTHONUTF8=1 python tools/build_card_r1.py
Needs ffmpeg / ffprobe on PATH. The page shell is tools/index_template.html (File2's index.html, the card block a placeholder).
"""
import json, os, re, subprocess, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
VO = os.path.join(ROOT, "assets", "voiceover")
VER = "20261217f3r2"

base = json.load(open(os.path.join(ROOT, "_archive_v1", "card.json"), encoding="utf-8"))
NEW = {}
for line in open(os.path.join(ROOT, "tools", "vo_r1.tsv"), encoding="utf-8"):
    if line.strip():
        k, t = line.rstrip("\n").split("\t", 1); NEW[k.strip()] = t.strip()
TEXT = dict(base["assets"]["audio_text"]); TEXT.update(NEW)

# ---------------------------------------------------------------- measuring the clips
def dur(path):
    return float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path],
                                capture_output=True, text=True).stdout.strip())

def speech(path):
    """the speech stretches [(t0, t1)] of a clip: between silences of 120 ms or more under -32 dB"""
    d = dur(path)
    err = subprocess.run(["ffmpeg", "-v", "info", "-i", path, "-af", "silencedetect=noise=-32dB:d=0.12", "-f", "null", "-"],
                         capture_output=True, text=True).stderr
    sil, s0 = [], None
    for m in re.finditer(r"silence_(start|end): ([0-9.]+)", err):
        if m.group(1) == "start": s0 = float(m.group(2))
        else: sil.append((s0 if s0 is not None else 0.0, float(m.group(2)))); s0 = None
    if s0 is not None: sil.append((s0, d))
    st, t = [], 0.0
    for a, b in sil:
        if a > t + 0.03: st.append((t, a))
        t = max(t, b)
    if t < d - 0.03: st.append((t, d))
    return d, st

BREAK = re.compile(r"[,।!?—:;]")
def letters(s): return len(re.sub(r"[\s,।!?—:;\-\"'.…]", "", s))

WORDS = json.load(open(os.path.join(ROOT, "tools", "vo_words_r1.json"), encoding="utf-8"))

def at(clip, marker, nth=1, after=0.0):
    """where `marker` starts in clip (fraction of its length), + `after` x the marker's own length.
    Exact when tools/vo_words_r1.json has the clip: the voice's own word timings (WinRT SpeechSynthesizer word boundaries,
    the same voice and rate as the clip - every clip there was checked to last as long as its re-synthesis, within 60 ms)"""
    text = TEXT[clip]; path = os.path.join(VO, clip + ".ogg")
    pos = -1
    for _ in range(nth): pos = text.find(marker, pos + 1)
    if pos < 0: raise SystemExit("marker %r not in %s: %s" % (marker, clip, text))
    W = WORDS.get(clip)
    if W and not after:
        ws = [w for w in W["words"] if w[1] <= pos]
        if ws: return round(ws[-1][0] / 1000.0 / W["clip_s"], 3)
    d, st = speech(path)
    pos += after * len(marker)
    # the text's pieces between its pauses (punctuation); laid over the speech stretches when they are as many
    cuts = [m.end() for m in BREAK.finditer(text)]
    pieces, s = [], 0
    for c in cuts + [len(text)]:
        if letters(text[s:c]): pieces.append((s, c))
        s = c
    if len(pieces) == len(st):
        for (a, b), (t0, t1) in zip(pieces, st):
            if a <= pos < b or (a, b) == pieces[-1]:
                k = letters(text[a:int(pos)]) / max(1, letters(text[a:b]))
                return round((t0 + k * (t1 - t0)) / d, 3)
    t0, t1 = (st[0][0], st[-1][1]) if st else (0, d)
    k = letters(text[:int(pos)]) / max(1, letters(text))
    return round((t0 + k * (t1 - t0)) / d, 3)

# ---------------------------------------------------------------- the slides
S = {s["id"]: s for s in base["slides"]}
def keep(i): return json.loads(json.dumps(S[i], ensure_ascii=False))

T1 = {"id": "T1", "phase": "tutorial", "eis": "enactive", "type": "HTO_INV", "prompt_hi": "हटाया, फिर वापस रखा",
      "data": {"a": 245, "b": 123, "mode": "tut", "start": "do", "story": True, "form": "h"},
      "audio": {"story1": "vo_t1_story1", "story2": "vo_t1_story2", "intro": "vo_t1_intro_r1", "sub": "vo_t1_sub_r1",
                "take": "vo_t1_take_r1", "left": "vo_t1_left", "predict": "vo_t1_predict", "back": "vo_t1_back",
                "add_o": "vo_t1_add_o", "add_t": "vo_t1_add_t", "add_h": "vo_t1_add_h", "match": "vo_t1_match", "rule": "vo_t1_rule"}}
T1["data"]["cues"] = {
    "story1": {"truck": at("vo_t1_story1", "सामान")},
    "story2": {"n245": at("vo_t1_story2", "दो सौ पैंतालीस"), "n123": at("vo_t1_story2", "एक सौ तेईस")},
    "intro": {"table": at("vo_t1_intro_r1", "ब्लॉक्स की"), "a": at("vo_t1_intro_r1", "दो सौ पैंतालीस")},
    "sub": {"b": at("vo_t1_sub_r1", "एक सौ तेईस"), "q": at("vo_t1_sub_r1", "हटाते")},
    "take": {"o": at("vo_t1_take_r1", "तीन इकाइयाँ"), "t": at("vo_t1_take_r1", "दो दहाइयाँ"), "h": at("vo_t1_take_r1", "एक सैकड़ा")},
    "back": {"q": at("vo_t1_back", "बचे हुए"), "b": at("vo_t1_back", "हटाए हुए")},
    "add_o": {"back": at("vo_t1_add_o", "तीन"), "sum": at("vo_t1_add_o", "पाँच")},
    "add_t": {"back": at("vo_t1_add_t", "दो", 2), "sum": at("vo_t1_add_t", "चार")},
    "add_h": {"back": at("vo_t1_add_h", "एक", 2), "sum": at("vo_t1_add_h", "दो")},
    "match": {"n": at("vo_t1_match", "दो सौ पैंतालीस")}}

FAM = {"whole": 362, "p1": 217, "p2": 145, "form": "h"}
T3A = {"id": "T3A", "phase": "tutorial", "eis": "iconic", "type": "HTO_FAMILY", "prompt_hi": "तीन संख्याओं का परिवार",
       "data": dict(FAM, part="add"),
       "audio": {"intro1": "vo_t3_intro1", "intro2": "vo_t3_intro2", "family": "vo_t3_family", "whole": "vo_t3_whole",
                 "add1": "vo_t3_add1_r1", "add2": "vo_t3_add2_r1", "rule": "vo_t3_rule_add"}}
T3A["data"]["cues"] = {
    "intro1": {"bar": at("vo_t3_intro1", "बड़ी पट्टी"), "n": at("vo_t3_intro1", "तीन सौ बासठ")},
    "intro2": {"p1": at("vo_t3_intro2", "दो सौ सत्रह"), "p2": at("vo_t3_intro2", "एक सौ पैंतालीस")},
    "family": {"all": at("vo_t3_family", "तीन संख्याएँ")},
    "whole": {"w": at("vo_t3_whole", "तीन सौ बासठ"), "parts": at("vo_t3_whole", "बाकी दो")},
    "add1": {"a": at("vo_t3_add1_r1", "दो सौ सत्रह"), "b": at("vo_t3_add1_r1", "एक सौ पैंतालीस"), "q": at("vo_t3_add1_r1", "तीन सौ बासठ")},
    "add2": {"a": at("vo_t3_add2_r1", "एक सौ पैंतालीस"), "b": at("vo_t3_add2_r1", "दो सौ सत्रह"), "q": at("vo_t3_add2_r1", "तीन सौ बासठ")},
    "rule": {"glow": at("vo_t3_rule_add", "दो जोड़")}}
T3B = {"id": "T3B", "phase": "tutorial", "eis": "iconic", "type": "HTO_FAMILY", "prompt_hi": "तीन संख्याओं का परिवार",
       "data": dict(FAM, part="sub"),
       "audio": {"intro": "vo_t3_intro_sub", "sub1": "vo_t3_sub1", "sub2": "vo_t3_sub2_r1", "rule": "vo_t3_rule_r1"}}
T3B["data"]["cues"] = {
    "sub1": {"a": at("vo_t3_sub1", "तीन सौ बासठ"), "b": at("vo_t3_sub1", "एक सौ पैंतालीस"), "q": at("vo_t3_sub1", "दो सौ सत्रह")},
    "sub2": {"a": at("vo_t3_sub2_r1", "तीन सौ बासठ"), "b": at("vo_t3_sub2_r1", "दो सौ सत्रह"), "q": at("vo_t3_sub2_r1", "एक सौ पैंतालीस")},
    "rule": {"glow": at("vo_t3_rule_r1", "एक जोड़ से")}}

T2 = {"id": "T2", "phase": "tutorial", "eis": "iconic", "type": "HTO_INV", "prompt_hi": "जोड़कर घटाव की जाँच",
      "data": {"a": 362, "b": 145, "mode": "tut", "start": "done", "form": "h"},
      "audio": {"intro": "vo_t2_intro", "why": "vo_t2_why", "back": "vo_t2_back", "add_o": "vo_t2_add_o_r1", "carry_o": "vo_t2_carry_o_r1",
                "add_t": "vo_t2_add_t_r1", "add_h": "vo_t2_add_h_r1", "match": "vo_t2_match_r1", "rule": "vo_t2_rule_r1"}}
T2["data"]["cues"] = {
    "intro": {"a": at("vo_t2_intro", "तीन सौ बासठ"), "b": at("vo_t2_intro", "एक सौ पैंतालीस"), "q": at("vo_t2_intro", "दो सौ सत्रह")},
    "back": {"q": at("vo_t2_back", "दो सौ सत्रह"), "b": at("vo_t2_back", "एक सौ पैंतालीस")},
    "add_o": {"back": at("vo_t2_add_o_r1", "पाँच")},
    "carry_o": {"join": at("vo_t2_carry_o_r1", "दस इकाइयाँ"), "digit": at("vo_t2_carry_o_r1", "इकाई में दो"), "mark": at("vo_t2_carry_o_r1", "यह एक दहाई")},
    "add_t": {"back": at("vo_t2_add_t_r1", "चार"), "sum": at("vo_t2_add_t_r1", "कुल छह")},
    "add_h": {"back": at("vo_t2_add_h_r1", "और एक"), "sum": at("vo_t2_add_h_r1", "कुल तीन")},
    "match": {"n": at("vo_t2_match_r1", "तीन सौ बासठ")}}

G1 = {"id": "G1", "phase": "guided", "eis": "enactive", "type": "HTO_INV", "prompt_hi": "हटाइए, फिर वापस रखकर देखिए।",
      "data": {"a": 437, "b": 215, "mode": "guided", "start": "do", "ask": "predict", "options": [437, 222, 652], "form": "h"},
      "audio": {"intro": "vo_g1_intro_r1", "sub": "vo_g1_sub_r1", "take_o": "vo_g1_take_o_r1", "take_t": "vo_g1_take_t_r1", "take_h": "vo_g1_take_h_r1",
                "left": "vo_g1_left_r1", "ask": "vo_g1_ask", "hint1": "vo_g1_hint1", "hint2": "vo_g1_hint2", "reveal": "vo_g1_reveal",
                "yes": "vo_g1_yes", "back": "vo_g1_back", "tap_o": "vo_iv_tap_o", "tap_t": "vo_iv_tap_t", "tap_h": "vo_iv_tap_h",
                "add_o": "vo_g1_add_o", "add_t": "vo_g1_add_t", "add_h": "vo_g1_add_h", "match": "vo_g1_match",
                "correct": "vo_g1_correct", "correct_late": "vo_g1_correct_late"}}
G1["data"]["cues"] = {
    "intro": {"table": 0.03, "a": at("vo_g1_intro_r1", "चार सौ सैंतीस")},
    "sub": {"b": at("vo_g1_sub_r1", "दो सौ पंद्रह"), "q": at("vo_g1_sub_r1", "हटाइए")},
    "back": {"q": at("vo_g1_back", "दो सौ बाईस"), "b": at("vo_g1_back", "दो सौ पंद्रह")},
    "add_o": {"sum": at("vo_g1_add_o", "सात")}, "add_t": {"sum": at("vo_g1_add_t", "तीन")}, "add_h": {"sum": at("vo_g1_add_h", "चार")},
    "match": {"n": at("vo_g1_match", "चार सौ सैंतीस")}}

G2 = {"id": "G2", "phase": "guided", "eis": "enactive", "type": "HTO_ADD3", "prompt_hi": "जोड़िए, फिर हटाकर देखिए।",
      "data": {"a": 325, "b": 218, "options": [325, 543, 761]},
      "audio": {"intro": "vo_g2_intro_r1", "add_o": "vo_g2_add_o", "make_o": "vo_g2_make_o", "add_t": "vo_g2_add_t", "sum_t": "vo_g2_sum_t",
                "add_h": "vo_g2_add_h", "sum_h": "vo_g2_sum_h", "ask": "vo_g2_ask", "hint1": "vo_g2_hint1", "hint2": "vo_g2_hint2",
                "reveal": "vo_g2_reveal_r1", "take": "vo_g2_take", "open_o": "vo_g2_open_o", "rm_o": "vo_g2_rm_o", "rm_t": "vo_g1_take_t_r1",
                "rm_h": "vo_g2_rm_h", "match": "vo_g2_match_r1", "correct": "vo_g1_correct", "correct_late": "vo_g2_correct_late_r1"}}
G2["data"]["cues"] = {
    "intro": {"a": at("vo_g2_intro_r1", "तीन सौ पच्चीस"), "b": at("vo_g2_intro_r1", "दो सौ अठारह")},
    "sum_t": {"n": at("vo_g2_sum_t", "चार")}, "sum_h": {"n": at("vo_g2_sum_h", "पाँच सौ तैंतालीस")},
    "take": {"a": at("vo_g2_take", "पाँच सौ तैंतालीस"), "b": at("vo_g2_take", "दो सौ अठारह")},
    "open_o": {"open": at("vo_g2_open_o", "एक दहाई")},
    "match": {"n": at("vo_g2_match_r1", "तीन सौ पच्चीस")}}

slides = [T1, T3A, T3B, T2, G1, G2] + [keep(i) for i in ["G3", "G4", "P1", "P2", "P3", "P4", "P5", "P6", "CEL"]]
# (D9) the tutorial pages have no heading, as File2's: the card's whole room goes to the blocks (the heading was never spoken)
for s in slides:
    if s["phase"] == "tutorial": s["prompt_hi"] = ""

# ---------------------------------------------------------------- the card
card = json.loads(json.dumps(base, ensure_ascii=False))
card["slides"] = slides
pd = {}
for s in slides:
    pd[s["phase"]] = pd.get(s["phase"], 0) + 1
card["phase_distribution"] = {k: pd.get(k, 0) for k in ["tutorial", "guided", "practice"]}
for sig in ["hto_add3_checked", "hto_add3_moved", "pv_block_removed", "pv_ten_opened"]:
    if sig not in card["signals_expected"]: card["signals_expected"].insert(-2, sig)
used = {v for s in slides for v in (s.get("audio") or {}).values()} | {"vo_landing", "vo_pt_tutorial", "vo_pt_guided", "vo_pt_practice"}
missing = [v for v in used if not os.path.exists(os.path.join(VO, v + ".ogg"))]
if missing: raise SystemExit("missing clips: %s" % missing)
order = list(base["assets"]["audio"].keys()) + [k for k in NEW if k not in base["assets"]["audio"]]
card["assets"]["audio"] = {k: "assets/voiceover/%s.ogg" % k for k in order if k in used}
card["assets"]["audio_text"] = {k: TEXT[k] for k in order if k in used}
dropped = [k for k in base["assets"]["audio"] if k not in used]

json.dump(card, open(os.path.join(ROOT, "card.json"), "w", encoding="utf-8", newline="\n"), ensure_ascii=False, indent=2)
tpl = open(os.path.join(ROOT, "tools", "index_template.html"), encoding="utf-8").read()
html = tpl.replace("@@CARD@@", json.dumps(card, ensure_ascii=False, indent=1)).replace("@@VER@@", VER)
assert "@@" not in html
for name in ["index.html", "MT03A01_L02_S08.html"]:
    open(os.path.join(ROOT, name), "w", encoding="utf-8", newline="").write(html.replace("\r\n", "\n").replace("\n", "\r\n"))
print("slides:", [s["id"] for s in slides])
print("phase_distribution:", card["phase_distribution"])
print("clips used:", len(card["assets"]["audio"]), "· new:", len([k for k in NEW if k in used]), "· no longer used:", dropped)
for s in slides[:6]:
    print(s["id"], json.dumps(s["data"].get("cues"), ensure_ascii=False))
