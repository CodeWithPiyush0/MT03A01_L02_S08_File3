"""MT03A01_L02_S08 · round 2 (2026-12-18, the user's 19 points) - builds card.json and embeds it into index.html and
MT03A01_L02_S08.html (identical).

Base: the round-1 card.json (metadata kept). Slides: T1 -> T3 (the family: T3A + T3B on one page, point 8) -> T2 -> G1 .. G4 ->
P1 .. P6 -> CEL. Every line is the round-2 voice (tools/r2/vo_r2.json, made by tools/r2/edge_vo_r2.py); a cue (where a word
starts in its clip, 0..1) is read from the voice's own word marks (tools/r2/vo_words_r2.json).

Round 3 (2026-12-18, the user: the truck takes too much space; G2's three tables too small to count; better games for P1-P6):
G1 / G2 / P1-P6 lines that changed are new clips (vo3_*, same voice and finishing, in vo_r2.json); every other clip is the
round-2 file, unchanged. P1-P6 are the bridge (bg "bridge"; cues fit = the planks drop in, cross = the truck drives over,
fix = P2's slip put right).

Round 4 (2026-12-18, the user's 13 points): pages renamed (family = T2, check = T3; order unchanged, clip names kept); every
page bare digits + SYNC lights (assets.vo_sync, tools/r2/vo_sync_r4.py); G4 / P1-P3 / P6 judge with the scale buttons; P1-P6
are the balance scale (bg "weigh"; new clips vo4_*, same voice and finishing).

Round 8 (2026-12-22, the user played the P1-P6 demo: "go ahead and add the game in the file, also remove the progress bar"):
P1-P6 are Rohan's slips at the Scanner bot (bot + rohan, bg "godown"; no scale, no progress row). The lines that named the
scale are new clips (vo8_*, same voice and finishing); the practice screen's line too (vo8_pt_practice).

Run from the lesson folder:  PYTHONUTF8=1 python tools/r2/build_card_r2.py
"""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from vo_sync_r4 import events as sync_events

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
VO = os.path.join(ROOT, "assets", "voiceover")
VER = "20261222f3r8c"

base = json.load(open(os.path.join(ROOT, "card.json"), encoding="utf-8")) if len(sys.argv) < 2 else json.load(open(sys.argv[1], encoding="utf-8"))
TEXT = json.load(open(os.path.join(HERE, "vo_r2.json"), encoding="utf-8"))
WORDS = json.load(open(os.path.join(HERE, "vo_words_r2.json"), encoding="utf-8"))


def at(clip, marker, nth=1):
    """where `marker` starts in `clip` (0..1): the start of the voice's word that holds its first letter"""
    text = TEXT[clip]; pos = -1
    for _ in range(nth):
        pos = text.find(marker, pos + 1)
    if pos < 0: raise SystemExit("marker %r not in %s: %s" % (marker, clip, text))
    ws = [w for w in WORDS[clip]["words"] if w[1] <= pos]
    if not ws: raise SystemExit("no word mark before %r in %s" % (marker, clip))
    return round(ws[-1][0], 3)


def secs(clip, marker, nth=1):
    return round(at(clip, marker, nth) * WORDS[clip]["dur"], 2)


def aud(page, roles, shared=None):
    out = {r: "vo2_%s_%s" % (page, r) for r in roles}
    out.update(shared or {})
    for r, v in out.items():
        if v not in TEXT: raise SystemExit("no line %s for %s.%s" % (v, page, r))
    return out


# (round 5, 2026-12-19) T1-T3 in File2's way: HTO_TUT5 / HTO_FAM5 (r5_tut.js, r5_family.js) - G1 keeps HTO_INV
# (round 5b, 2026-12-22) the user: "after showing the table we're not showing truck so we can remove truck related VO" - T1's
# four lines after the story are the SME deck's own (slide 3, steps 3 5 6 7: vo5_t1_*); T3: "remove unnecessary VOs but keep
# the one that is mentioned in SME ppt" - its 8 lines are slide 6's (vo5_t3_*; the extra "why" line is gone). Every number lit
# only while it is said: the rules' cues name what is lit (left / taken / start).
def roles(page, order, new):
    out = {r: new.get(r, "vo2_%s_%s" % (page, r)) for r in order}
    for r, v in out.items():
        if v not in TEXT: raise SystemExit("no line %s for %s.%s" % (v, page, r))
    return out


T1 = {"id": "T1", "phase": "tutorial", "eis": "enactive", "type": "HTO_TUT5", "prompt_hi": "",
      "data": {"a": 245, "b": 123, "mode": "tut", "start": "do", "story": True, "form": "h"},
      "audio": roles("t1", ["story1", "story2", "blocks", "intro", "take", "left", "predict", "back", "add_o", "add_t", "add_h", "match", "rule"],
                     {r: "vo5_t1_" + r for r in ["intro", "left", "predict", "back"]})}
T1["data"]["cues"] = {
    "story1": {"godown": at("vo2_t1_story1", "गोदाम"), "truck": at("vo2_t1_story1", "देखिए")},
    "story2": {"n245": at("vo2_t1_story2", "दो सौ पैंतालीस"), "n123": at("vo2_t1_story2", "एक सौ तेईस")},
    "blocks": {"go": at("vo2_t1_blocks", "ब्लॉक्स"), "h": at("vo2_t1_blocks", "सौ बॉक्स"), "t": at("vo2_t1_blocks", "दस बॉक्स"), "o": at("vo2_t1_blocks", "और एक बॉक्स")},
    "intro": {"a": at("vo5_t1_intro", "दो सौ पैंतालीस"), "b": at("vo5_t1_intro", "एक सौ तेईस"), "q": at("vo5_t1_intro", "हटाते")},
    "take": {"o": at("vo2_t1_take", "तीन इकाइयाँ"), "t": at("vo2_t1_take", "दो दहाइयाँ"), "h": at("vo2_t1_take", "एक सैकड़ा")},
    "left": {"n": at("vo5_t1_left", "एक सौ बाईस")},
    "predict": {"b": at("vo5_t1_predict", "हटाए हुए")},
    "back": {"q": at("vo5_t1_back", "एक सौ बाईस"), "b": at("vo5_t1_back", "एक सौ तेईस")},
    "add_o": {"back": at("vo2_t1_add_o", "तीन"), "sum": at("vo2_t1_add_o", "पाँच")},
    "add_t": {"back": at("vo2_t1_add_t", "दो", 2), "sum": at("vo2_t1_add_t", "चार")},
    "add_h": {"back": at("vo2_t1_add_h", "एक", 2), "sum": at("vo2_t1_add_h", "दो")},
    "match": {"n": at("vo2_t1_match", "दो सौ पैंतालीस")},
    "rule": {"left": at("vo2_t1_rule", "बचे हुए"), "taken": at("vo2_t1_rule", "घटाए हुए"), "start": at("vo2_t1_rule", "शुरू वाली")}}

TF = {"id": "T2", "phase": "tutorial", "eis": "iconic", "type": "HTO_FAM5", "prompt_hi": "",
      "data": {"whole": 362, "p1": 217, "p2": 145, "form": "h"},
      "audio": aud("t3", ["intro1", "intro2", "family", "add1", "add2", "slide", "sub1", "sub2", "rule"])}
TF["data"]["cues"] = {
    "intro1": {"bar": at("vo2_t3_intro1", "पूरी पट्टी"), "n": at("vo2_t3_intro1", "तीन सौ बासठ")},
    "intro2": {"p1": at("vo2_t3_intro2", "दो सौ सत्रह"), "p2": at("vo2_t3_intro2", "एक सौ पैंतालीस")},
    "family": {"parts": at("vo2_t3_family", "दोनों हिस्से"), "all": at("vo2_t3_family", "ये तीन संख्याएँ")},
    "add1": {"a": at("vo2_t3_add1", "दो सौ सत्रह"), "b": at("vo2_t3_add1", "एक सौ पैंतालीस"), "q": at("vo2_t3_add1", "तीन सौ बासठ")},
    "add2": {"a": at("vo2_t3_add2", "एक सौ पैंतालीस"), "b": at("vo2_t3_add2", "दो सौ सत्रह"), "q": at("vo2_t3_add2", "तीन सौ बासठ")},
    "sub1": {"a": at("vo2_t3_sub1", "तीन सौ बासठ"), "b": at("vo2_t3_sub1", "एक सौ पैंतालीस"), "take": at("vo2_t3_sub1", "हटाएँ"), "q": at("vo2_t3_sub1", "दो सौ सत्रह")},
    "sub2": {"a": at("vo2_t3_sub2", "तीन सौ बासठ"), "b": at("vo2_t3_sub2", "दो सौ सत्रह"), "take": at("vo2_t3_sub2", "हटाएँ"), "q": at("vo2_t3_sub2", "एक सौ पैंतालीस")},
    "rule": {"fam": at("vo2_t3_rule", "तीन संख्याओं"), "glow": at("vo2_t3_rule", "दो जोड़"), "sub": at("vo2_t3_rule", "दो घटाव")}}

TC = {"id": "T3", "phase": "tutorial", "eis": "iconic", "type": "HTO_TUT5", "prompt_hi": "",
      "data": {"a": 362, "b": 145, "mode": "tut", "start": "done", "form": "h"},
      "audio": roles("t2", ["intro", "back", "add_o", "carry_o", "add_t", "add_h", "match", "rule"],
                     {r: "vo5_t3_" + r for r in ["intro", "back", "add_o", "carry_o", "add_t", "add_h", "match", "rule"]})}
TC["data"]["cues"] = {
    "intro": {"a": at("vo5_t3_intro", "तीन सौ बासठ"), "b": at("vo5_t3_intro", "एक सौ पैंतालीस"), "q": at("vo5_t3_intro", "दो सौ सत्रह")},
    "back": {"ask": at("vo5_t3_back", "उत्तर"), "q": at("vo5_t3_back", "दो सौ सत्रह"), "b": at("vo5_t3_back", "एक सौ पैंतालीस")},
    "add_o": {"back": at("vo5_t3_add_o", "पाँच")},
    "carry_o": {"join": at("vo5_t3_carry_o", "दस इकाइयाँ"), "mark": at("vo5_t3_carry_o", "एक दहाई"), "digit": at("vo5_t3_carry_o", "इकाई में")},
    "add_t": {"back": at("vo5_t3_add_t", "चार"), "cin": at("vo5_t3_add_t", "आई हुई"), "sum": at("vo5_t3_add_t", "छह")},
    "add_h": {"back": at("vo5_t3_add_h", "और एक"), "sum": at("vo5_t3_add_h", "तीन")},
    "match": {"n": at("vo5_t3_match", "तीन सौ बासठ"), "start": at("vo5_t3_match", "शुरू")},
    "rule": {"left": at("vo5_t3_rule", "बचे हुए"), "taken": at("vo5_t3_rule", "घटाई गई"), "start": at("vo5_t3_rule", "शुरू वाली")}}

G1 = {"id": "G1", "phase": "guided", "eis": "enactive", "type": "HTO_INV", "prompt_hi": "ब्लॉक पर टैप करके बॉक्स निकालिए, फिर वापस रखिए।",
      "data": {"a": 437, "b": 215, "mode": "guided", "start": "do", "ask": "predict", "options": [437, 222, 652], "form": "h", "bg": "godown"},
      "audio": aud("g1", ["intro", "sub", "take_o", "take_t", "take_h", "left", "ask", "hint1", "hint2", "reveal", "yes", "back",
                          "add_o", "add_t", "add_h", "match", "correct", "correct_late"],
                   {"tap_o": "vo2_iv_tap_o", "tap_t": "vo2_iv_tap_t", "tap_h": "vo2_iv_tap_h",
                    "sub": "vo3_g1_sub", "take_o": "vo3_g1_take_o", "take_t": "vo3_g1_take_t", "take_h": "vo3_g1_take_h", "left": "vo3_g1_left",
                    "ask": "vo6_g1_ask"})}
G1["data"]["cues"] = {
    "intro": {"table": 0.03, "a": at("vo2_g1_intro", "चार सौ सैंतीस")},
    "sub": {"b": at("vo3_g1_sub", "दो सौ पंद्रह"), "q": at("vo3_g1_sub", "ब्लॉक पर")},
    "left": {"n": at("vo3_g1_left", "दो सौ बाईस")},
    "back": {"q": at("vo2_g1_back", "दो सौ बाईस"), "b": at("vo2_g1_back", "दो सौ पंद्रह")},
    "add_o": {"sum": at("vo2_g1_add_o", "सात")}, "add_t": {"sum": at("vo2_g1_add_t", "तीन")}, "add_h": {"sum": at("vo2_g1_add_h", "चार")},
    "match": {"n": at("vo2_g1_match", "चार सौ सैंतीस")}}

G2 = {"id": "G2", "phase": "guided", "eis": "enactive", "type": "HTO_ADD3", "prompt_hi": "ट्रक के बॉक्स पर टैप करके उन्हें ब्लॉक्स में मिलाइए।",
      "data": {"a": 325, "b": 218, "options": [325, 543, 761], "bg": "godown"},
      "audio": aud("g2", ["intro", "add_o", "make_o", "add_t", "sum_t", "add_h", "sum_h", "ask", "hint1", "hint2", "reveal", "take",
                          "open_o", "rm_o", "rm_t", "rm_h", "match", "correct", "correct_late"],
                   dict({k: "vo3_g2_" + k for k in ["add_o", "add_t", "add_h", "rm_o", "rm_t", "rm_h"]}, ask="vo6_g2_ask"))}
G2["data"]["cues"] = {
    "intro": {"a": at("vo2_g2_intro", "तीन सौ पच्चीस"), "b": at("vo2_g2_intro", "ट्रक")},
    "sum_t": {"n": at("vo2_g2_sum_t", "चार")}, "sum_h": {"n": at("vo2_g2_sum_h", "पाँच सौ तैंतालीस")},
    "take": {"a": at("vo2_g2_take", "पाँच सौ तैंतालीस"), "b": at("vo2_g2_take", "दो सौ अठारह")},
    "open_o": {"open": at("vo2_g2_open_o", "एक दहाई")},
    "match": {"n": at("vo2_g2_match", "तीन सौ पच्चीस")}}

G3 = {"id": "G3", "phase": "guided", "eis": "symbolic", "type": "HTO_CHECK", "prompt_hi": "इस घटाव की जाँच किस जोड़ से करेंगे?",
      "data": {"kind": "pick", "a": 614, "b": 238, "given": 376, "options": ["376+238", "614+238", "614+376"], "check": "376+238", "form": "h", "bg": "godown", "bot": True},
      "audio": aud("g3", ["intro", "hint1", "hint2", "reveal", "sum", "correct", "correct_late"], {"ask": "vo6_g3_ask"})}
G3["data"]["cues"] = {"intro": [at("vo2_g3_intro", "छह सौ चौदह"), at("vo2_g3_intro", "दो सौ अड़तीस"), at("vo2_g3_intro", "तीन सौ छिहत्तर")],
                      "sum": [at("vo2_g3_sum", "इकाई"), at("vo2_g3_sum", "दहाई"), at("vo2_g3_sum", "सैकड़ा")]}

# (round 4, point 10: "cant we think of something else instead of stamp") the judge is a picture button: a level scale
# «बराबर» / a tipped one «बराबर नहीं»; G4's question is a new line (vo4_g4_ask)
ADDH = {"ask": "vo6_iv_ask_sum", "order": "vo2_iv_add_order", "stamp_hint": "vo2_iv_stamp_hint"}   # (round 6) "सही संख्या चुनिए" - the answers are power cells
G4 = {"id": "G4", "phase": "guided", "eis": "symbolic", "type": "HTO_CHECK", "prompt_hi": "जोड़कर जाँचिए: दोनों संख्याएँ बराबर हैं या नहीं?",
      "data": {"kind": "record", "a": 452, "b": 237, "given": 225, "answer": "mcq", "options": [462, 452, 352], "form": "h", "bg": "godown", "bot": True},
      "audio": aud("g4", ["intro", "back", "h2", "reveal", "cmp", "stamp_reveal", "end"], dict(ADDH, stamp_ask="vo4_g4_ask"))}
G4["data"]["cues"] = {"intro": [at("vo2_g4_intro", "चार सौ बावन"), at("vo2_g4_intro", "दो सौ सैंतीस"), at("vo2_g4_intro", "दो सौ पच्चीस")],
                      "back": [at("vo2_g4_back", "दो सौ पच्चीस"), at("vo2_g4_back", "दो सौ सैंतीस")],
                      "h2": [at("vo2_g4_h2", "इकाई"), at("vo2_g4_h2", "दहाई:"), at("vo2_g4_h2", "सैकड़ा")],
                      "fix": at("vo2_g4_end", "सही उत्तर"), "match": at("vo2_g4_end", "जाँच भी")}

# (round 8, 2026-12-22) P1-P6: ROHAN'S SLIPS AT THE SCANNER BOT - the user played the demo and picked it ("go ahead and add the
# game in the file, also remove the progress bar"). G4's bot with a side slot (data.rohan): Rohan posts his slip, it shows on the
# screen as the intro reads it (cues intro: each number with its name); the check's line copied down (back / P4: copy); the sum
# on the keypad beside the bot; the judge under it (stamp_ask: the sum and the start light as named - cues ask); the bot scans
# while the line says what it found (stamp_reveal); P2: the slip put right (fix: cues fix, rescan); P4: a chip; P5: the sum
# fills the wet start (fill); the end line while Rohan takes his receipt. walk: run on P3 / P6; last: P6's big cheer.
REC_L, REC_R = ["शुरू में", "भेजे", "बचे"], ["बचे", "भेजे", "जोड़"]
PRH = {"back": "vo2_iv_pr_back", "ask_type": "vo2_iv_ask_type", "keys": "vo2_iv_keys", "great": "vo2_iv_great", "order": "vo2_iv_add_order",
       "stamp_hint": "vo2_iv_stamp_hint", "stamp_ask": "vo8_iv_judge_ask"}
BACK_PR = [at("vo2_iv_pr_back", "बचे हुए"), at("vo2_iv_pr_back", "भेजे हुए")]
JASK = [at("vo8_iv_judge_ask", "जोड़"), at("vo8_iv_judge_ask", "शुरू की संख्या")]
ROHAN = {"form": "h", "bg": "godown", "bot": True, "rohan": True}


def h2cues(pid):
    c = "vo2_%s_h2" % pid.lower()
    return [at(c, "इकाई"), at(c, "दहाई:"), at(c, "सैकड़ा")]


def rec(pid, a, b, given, n_intro, walk="walk", last=False, fix=None):
    p = pid.lower()
    s = {"id": pid, "phase": "practice", "eis": "symbolic", "type": "HTO_CHECK", "prompt_hi": "जोड़ लिखिए, फिर बताइए: दोनों संख्याएँ बराबर हैं या नहीं?",
         "data": dict({"kind": "record", "a": a, "b": b, "given": given, "answer": "type", "labels": {"L": REC_L, "R": REC_R}}, **ROHAN, walk=walk),
         "audio": aud(p, ["h2", "cmp", "stamp_reveal"], dict(PRH, intro="vo8_%s_intro" % p, end="vo8_%s_end" % p, **({"fix": fix} if fix else {})))}
    if last: s["data"]["last"] = True
    s["data"]["cues"] = {"intro": [at("vo8_%s_intro" % p, n) for n in n_intro], "back": BACK_PR, "h2": h2cues(pid), "ask": JASK}
    if fix: s["data"]["cues"].update(fix=at(fix, "सही में"), rescan=at(fix, "अब फिर से"))
    return s


P1 = rec("P1", 586, 243, 343, ["पाँच सौ छियासी", "दो सौ तैंतालीस", "तीन सौ तैंतालीस"])
P2 = rec("P2", 471, 156, 325, ["चार सौ इकहत्तर", "एक सौ छप्पन", "तीन सौ पच्चीस"], fix="vo8_p2_fix")
P3 = rec("P3", 730, 384, 346, ["सात सौ तीस", "तीन सौ चौरासी", "तीन सौ छियालीस"], walk="run")
P6 = rec("P6", 905, 467, 438, ["नौ सौ पाँच", "चार सौ सड़सठ", "चार सौ अड़तीस"], walk="run", last=True)
P4 = {"id": "P4", "phase": "practice", "eis": "symbolic", "type": "HTO_CHECK", "prompt_hi": "बिना घटाए, पर्ची देखकर सही संख्या चुनिए।",
      "data": dict({"kind": "fact", "a": 423, "p1": 248, "p2": 175, "options": [248, 175, 598],
                    "labels": {"L": ["पहला", "दूसरा", "कुल"], "R": ["कुल", "हटाए", "बाकी"]}, "tags": {"L": "क्योंकि", "R": "इसलिए"}}, **ROHAN, walk="walk"),
      "audio": aud("p4", ["hint1", "hint2"], dict({r: "vo8_p4_" + r for r in ["intro", "copy", "reveal", "correct", "correct_late", "end"]}, prompt="vo8_p4_ask"))}
P4["data"]["cues"] = {"intro": [at("vo8_p4_intro", "दो सौ अड़तालीस"), at("vo8_p4_intro", "एक सौ पचहत्तर"), at("vo8_p4_intro", "चार सौ तेईस")],
                      "copy": [at("vo8_p4_copy", "चार सौ तेईस"), at("vo8_p4_copy", "एक सौ पचहत्तर")]}
P5 = {"id": "P5", "phase": "practice", "eis": "symbolic", "type": "HTO_CHECK", "prompt_hi": "मिटी हुई संख्या जोड़कर वापस बनाइए।",
      "data": dict({"kind": "start", "a": 405, "b": 258, "given": 147, "answer": "type",
                    "labels": {"L": ["शुरू में", "भेजे", "बचे"], "R": ["बचे", "भेजे", "शुरू में"]}}, **ROHAN, walk="walk"),
      "audio": aud("p5", ["back", "h2"], dict({k: v for k, v in PRH.items() if k in ("ask_type", "keys", "great", "order")}, intro="vo8_p5_intro", fill="vo8_p5_fill", end="vo8_p5_end"))}
P5["data"]["cues"] = {"intro": [at("vo8_p5_intro", "शुरू की संख्या"), at("vo8_p5_intro", "दो सौ अट्ठावन"), at("vo8_p5_intro", "एक सौ सैंतालीस")],
                      "back": [at("vo2_p5_back", "बचे हुए"), at("vo2_p5_back", "भेजे हुए")], "h2": h2cues("P5"), "fill": at("vo8_p5_fill", "यही")}

S = {s["id"]: s for s in base["slides"]}
CEL = json.loads(json.dumps(S["CEL"], ensure_ascii=False))
slides = [T1, TF, TC, G1, G2, G3, G4, P1, P2, P3, P4, P5, P6, CEL]

card = json.loads(json.dumps(base, ensure_ascii=False))
card["slides"] = slides
pd = {}
for s in slides: pd[s["phase"]] = pd.get(s["phase"], 0) + 1
card["phase_distribution"] = {k: pd.get(k, 0) for k in ["tutorial", "guided", "practice"]}
# (point 2) the cover: the truck at Rohan's godown, in step with the greeting's words
L = "vo2_landing"
card["landing_hero"] = {"kind": "hto_truck", "a": 245, "b": 123,
                        "t": {"go": secs(L, "नमस्ते"), "sub": secs(L, "गोदाम"), "add": secs(L, "जोड़"), "ok": secs(L, "जाँच"), "stamp": secs(L, "सीखेंगे")}}
# the clips: the engine's own ids (greeting, phase screens, celebration) point at the round-2 files (the practice screen: round 8)
ALIAS = {"vo_landing": "vo2_landing", "vo_pt_tutorial": "vo2_pt_tutorial", "vo_pt_guided": "vo2_pt_guided", "vo_pt_practice": "vo8_pt_practice", "vo_cel": "vo2_cel"}
if CEL.get("audio"):
    CEL["audio"] = {r: ALIAS.get(v, v) for r, v in CEL["audio"].items()}
used = []
for s in slides:
    for v in (s.get("audio") or {}).values():
        if v not in used: used.append(v)
audio, atext = {}, {}
for k, f in list(ALIAS.items()):
    audio[k] = "assets/voiceover/%s.ogg" % f; atext[k] = TEXT[f]
for v in used:
    audio[v] = "assets/voiceover/%s.ogg" % v; atext[v] = TEXT[v]
missing = [p for p in audio.values() if not os.path.exists(os.path.join(ROOT, p))]
if missing: raise SystemExit("missing clips: %s" % missing)
card["assets"]["audio"] = audio
card["assets"]["audio_text"] = atext
# (round 4, point 6) when each number / digit / column is said in each clip (tools/r2/vo_sync_r4.py)
card["assets"]["vo_sync"] = {v: sync_events(TEXT[v], WORDS[v]) for v in sorted(set(ALIAS.values()) | set(used)) if v in WORDS}
if card.get("end_anim"): card["end_anim"]["vo"] = "vo_cel"
for sig in ["hto_add3_checked", "hto_add3_moved", "pv_block_removed", "pv_ten_opened"]:
    if sig not in card["signals_expected"]: card["signals_expected"].insert(-2, sig)

json.dump(card, open(os.path.join(ROOT, "card.json"), "w", encoding="utf-8", newline="\n"), ensure_ascii=False, indent=2)
tpl = open(os.path.join(ROOT, "tools", "index_template.html"), encoding="utf-8").read()
html = tpl.replace("@@CARD@@", json.dumps(card, ensure_ascii=False, indent=1)).replace("@@VER@@", VER)
assert "@@" not in html
for name in ["index.html", "MT03A01_L02_S08.html"]:
    open(os.path.join(ROOT, name), "w", encoding="utf-8", newline="").write(html.replace("\r\n", "\n").replace("\n", "\r\n"))
print("slides:", [s["id"] for s in slides])
print("phase_distribution:", card["phase_distribution"])
print("landing_hero:", card["landing_hero"])
print("clips:", len(audio))
