"""Rebuild MT03A01_L02_S08_VO_manifest.xlsx for round 4 (2026-12-18): the lines in play order from card.json, the 17 lines that
round 4 made new (vo4_*: the practice's balance scale, the level / tipped picture buttons that replaced the stamps) marked in
Status. Sheets: Lines to record · Full manifest (+ Status) · Notes · Retired in r1 / r2 / r3 (kept) · Retired in r4 (the 18
clips round 4 replaced, now in _archive_v1/voiceover_r3_retired/ with their text in lines.json). The round-3 workbook is kept
once as _archive_v1/MT03A01_L02_S08_VO_manifest_r3.xlsx. Round 4 also renamed two pages (the family page is now T2, the
checking page T3; their clips keep their names: vo2_t3_* = T2, vo2_t2_* = T3).
Run from the lesson folder:  PYTHONUTF8=1 python tools/r2/build_vo_manifest_r4.py"""
import json, os, shutil, copy
import openpyxl

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
XL = os.path.join(ROOT, "MT03A01_L02_S08_VO_manifest.xlsx")
R3XL = os.path.join(ROOT, "_archive_v1", "MT03A01_L02_S08_VO_manifest_r3.xlsx")
if not os.path.exists(R3XL): shutil.copy2(XL, R3XL)
card = json.load(open(os.path.join(ROOT, "card.json"), encoding="utf-8"))
TEXT = json.load(open(os.path.join(ROOT, "tools", "r2", "vo_r2.json"), encoding="utf-8"))
WORDS = json.load(open(os.path.join(ROOT, "tools", "r2", "vo_words_r2.json"), encoding="utf-8"))
RET = os.path.join(ROOT, "_archive_v1", "voiceover_r3_retired")
retired = json.load(open(os.path.join(RET, "lines.json"), encoding="utf-8")) if os.path.exists(os.path.join(RET, "lines.json")) else {}

SCREEN = {
    "T1": "Tutorial 1 · Rohan's godown: the truck drives in through the gate (left) and takes 123 of 245, then brings them back from the right (blocks)",
    "T2": "Tutorial 2 · the family 362 / 217 / 145: a copy of the big strip drops and breaks into two parts; two additions, two subtractions",
    "T3": "Tutorial 3 · 362 − 145 = 217, checked by 217 + 145 (big digits, blocks, a carry)",
    "G1": "Guided 1 · 437 − 215: the truck delivers the card; take the boxes out, the truck takes them; predict; they come back",
    "G2": "Guided 2 · 325 + 218 on one table: the truck delivers 218 and unloads it; predict, then take back",
    "G3": "Guided 3 · which addition checks 614 − 238 = 376? (the parcels under the card)",
    "G4": "Guided 4 · 452 − 237 = 225: check by adding, then «बराबर» (a level scale) or «बराबर नहीं» (a tipped scale)",
    "P1": "Practice 1 · the balance scale: 586 on the left, 243 + 343 on the right", "P2": "Practice 2 · the balance scale: 471 against 156 + 325 (a wrong slip)",
    "P3": "Practice 3 · the balance scale: 730 against 384 + 346", "P4": "Practice 4 · the balance scale: 423 against 175 + ?, which weight levels it?",
    "P5": "Practice 5 · the balance scale: the smudged start, ? − 258 = 147", "P6": "Practice 6 · the balance scale: 905 against 467 + 438",
    "CEL": "Celebration",
}
PLAYS = {
    "story1": "The godown lane: the boom lifts and the truck drives in through the gate on the left",
    "story2": "Inside: the stock hops as 245 is named; the truck is happy at 123",
    "blocks": "The stock turns into blocks, each place as it is named: heap → सैकड़ा, bundle → दहाई, box → इकाई",
    "intro": "The page opens; each number lights as it is named", "sub": "The take-away is written on the slip",
    "take": "The hand taps the blocks one by one; each block's boxes fly into the truck",
    "take_o": "The child taps the cubes: one tap takes one out (it turns grey)", "take_t": "The child taps the rods: one tap takes one out",
    "take_h": "The child taps the flats: one tap takes one out",
    "left": "The truck comes, the taken boxes fly into it, it leaves; what is left beats", "predict": "The truck is away; the grey (taken) blocks pulse",
    "back": "The check line is built under the take-away", "why": "The question: is the answer right?",
    "add_o": "Ones: the boxes come back (blocks coloured again), the digit is written", "add_t": "Tens: the same", "add_h": "Hundreds: the same",
    "carry_o": "Ten cubes tie into one ten (the tens make room); a 1 over the tens", "match": "The two numbers beat together (they are the same)",
    "rule": "The rule; → after the line", "ask": "The parcels come; the child picks one", "hint1": "Help after the 1st wrong pick",
    "hint2": "Help after the 2nd wrong pick", "reveal": "After the 3rd: the answer shown", "yes": "After the right parcel",
    "correct": "The page's last line (right on the first try)", "correct_late": "The page's last line (after help)",
    "tap_o": "The truck is back; the child taps the grey cubes to put the boxes back", "tap_t": "The child taps the grey rod to put it back",
    "tap_h": "The child taps the grey flats to put them back",
    "make_o": "Ten ones are ringed; a tap ties them into a ten", "sum_t": "The tens are counted", "sum_h": "The total is named",
    "open_o": "A ten is tapped open", "rm_o": "The child taps ones out (they turn grey)", "rm_t": "A ten out", "rm_h": "Hundreds out",
    "sum": "The addition column by column", "h2": "The addition column by column (after the parcels / the typing)",
    "stamp_ask": "The two picture buttons come: «बराबर» (a level scale) / «बराबर नहीं» (a tipped scale)", "cmp": "Help: the two numbers, digit over digit, under the card",
    "stamp_reveal": "After a 2nd wrong button", "stamp_hint": "Help after a wrong button", "order": "Help: start from the ones", "end": "The page's last line",
    "prompt": "The parcels come; the child picks one", "ask_type": "The keypad comes", "keys": "Help: the glowing key", "great": "A right digit",
    "intro1": "The big strip 362, big digits", "intro2": "A copy of the strip drops just below and cracks into two parts (217 and 145)", "family": "All three strips light as named",
    "add1": "217 + 145 = 362 built as named, each number flying from its bar", "add2": "The parts swap; 145 + 217 = 362",
    "slide": "The page makes room: two columns «जोड़» | «घटाव»", "sub1": "One part leaves the strip; 362 − 145 = 217",
    "sub2": "The other part leaves; 362 − 217 = 145", "prompt_cel": "",
}
PRAC = {"intro": "The balance scale: the start number's weight drops on the left pan, the two parts' weights on the right, each as named",
        "back": "The check line is built; the weights light as named", "stamp_ask": "The two picture buttons come: «बराबर» / «बराबर नहीं»; the right pan's weights have joined",
        "end": "The chocks slide away; the scale settles level (a right slip)"}
PAGE = {("G2", "intro"): "The table: the godown's 325 (top half); the truck brings 218 and unloads them as boxes into the bottom half",
        ("G2", "add_o"): "Ones: the child taps the truck's boxes, one tap turns one into a block", ("G2", "add_t"): "Tens: the same",
        ("G2", "add_h"): "Hundreds: the same", ("G1", "sub"): "The take-away is written on the card; the child will take the boxes out",
        ("G1", "ask"): "The truck brings the boxes back (onto the grey blocks); the parcels come",
        ("G4", "stamp_ask"): "The two picture buttons come under the card: «बराबर» / «बराबर नहीं»",
        ("P2", "end"): "The scale stayed tipped: the slip is put right (315), the weight changes, the chocks slide away, the scale levels",
        ("P4", "intro"): "423 on the left pan, 175 on the right; the scale tips", ("P4", "prompt"): "The weights to choose from come; the child picks one",
        ("P4", "reveal"): "After the 3rd wrong pick: the right weight shown", ("P4", "correct"): "The weight flies onto the right pan; the scale levels",
        ("P4", "correct_late"): "The same, after help",
        ("P5", "intro"): "The smudged start: a «?» weight on the left pan; the two parts' weights on the right as named",
        ("P5", "end"): "The start is written back (405) on the weight; the chocks slide away; the scale levels"}
order = [("vo_landing", "Title screen", "Swiftie's greeting; the truck drives up to the godown (≤ 10 s)")]
seen = {"vo_landing"}
PT = {"tutorial": "vo_pt_tutorial", "guided": "vo_pt_guided", "practice": "vo_pt_practice"}
phase = None
for s in card["slides"]:
    if s["phase"] != phase and s["id"] != "CEL":
        phase = s["phase"]; order.append((PT[phase], "—", "Section start · " + {"tutorial": "teach", "guided": "together", "practice": "your turn (the balance scale)"}[phase])); seen.add(PT[phase])
    for role, clip in (s.get("audio") or {}).items():
        if clip in seen: continue
        plays = PAGE.get((s["id"], role)) or (PRAC.get(role) if s["id"].startswith("P") else None) or PLAYS.get(role, "")
        seen.add(clip); order.append((clip, SCREEN.get(s["id"], s["id"]), "The end screen" if s["id"] == "CEL" else plays))
if "vo2_cel" not in seen: order.append(("vo_cel", "Celebration", "The end screen"))
ALIAS = {"vo_landing": "vo2_landing", "vo_pt_tutorial": "vo2_pt_tutorial", "vo_pt_guided": "vo2_pt_guided", "vo_pt_practice": "vo4_pt_practice", "vo_cel": "vo2_cel"}
rows, new4 = [], 0
for i, (clip, screen, plays) in enumerate(order, 1):
    f = ALIAS.get(clip, clip)
    r4 = f.startswith("vo4_"); new4 += r4
    tag = "r4 — new in round 4" if r4 else ("r3" if f.startswith("vo3_") else "r2")
    rows.append([i, screen, f, TEXT[f], plays, "To record (temporary voice now: %s, %.1f s)" % (tag, WORDS[f]["dur"])])

wb = openpyxl.load_workbook(R3XL)
def fill(ws, data, ncols):
    style = [copy.copy(ws.cell(row=2, column=c)._style) for c in range(1, ncols + 1)]
    ws.delete_rows(2, ws.max_row)
    for r, row in enumerate(data, 2):
        for c, v in enumerate(row[:ncols], 1):
            cell = ws.cell(row=r, column=c, value=v); cell._style = copy.copy(style[c - 1])
fill(wb["Lines to record"], rows, 5)
fill(wb["Full manifest"], rows, 6)
if "Retired in r4" in wb.sheetnames: del wb["Retired in r4"]
ws = wb.create_sheet("Retired in r4")
ws.append(["Audio Name (no longer used)", "Audio Text", "Replaced by"])
SPECIAL = {"vo2_g4_stamp_ask": "vo4_g4_ask", "vo3_iv_stamp_ask_br": "vo4_iv_scale_ask", "vo3_p3_end": "vo4_p1_end"}
for k in sorted(retired):
    rep = SPECIAL.get(k) or k.replace("vo3_", "vo4_", 1)
    if rep not in TEXT: rep = "—"
    ws.append([k, retired[k], rep + " (round 4; the file is kept in _archive_v1/voiceover_r3_retired/)"])
for col, w in zip("ABC", (30, 90, 70)): ws.column_dimensions[col].width = w
notes = wb["Notes"]
for r in notes.iter_rows(min_row=1):
    if r[0].value == "Lines to record":
        r[1].value = "%d (sheet 1) — %d of them new in round 4 (Status says “r4”). All are TTS stand-ins now." % (len(rows), new4)
    if r[0].value == "Skill" and r[1].value:
        r[1].value = r[1].value.replace("Practice game (round 3): «पुल पार» — the slip's numbers are a bridge's gap and two planks; a right slip's planks fit and the truck crosses, 6 pages.",
                                        "Practice game (round 4): «तराज़ू» — the slip's start number on one pan, its two parts on the other; a right slip levels the balance scale, 6 pages.")
    if r[0].value == "Temporary voice":
        r[1].value = "Until the recordings arrive, these lines play in a temporary voice (Microsoft Edge hi-IN-SwaraNeural, File2's finish)."
for r in list(notes.iter_rows(min_row=1)):
    if r[0].value == "Revise round 4": notes.delete_rows(r[0].row)
notes.append(["Revise round 4", "The user's 13 round-4 points (2026-12-18): the practice as a balance scale, the stamps replaced by two picture buttons "
              "(a level / a tipped scale), the family page renamed T2 and the checking page T3 (their clips keep their names). "
              "%d lines are new (Audio Names vo4_…); %d earlier lines are no longer used (sheet 'Retired in r4'). Every other line is unchanged." % (new4, len(retired))])
wb.save(XL)
print("manifest:", len(rows), "lines;", new4, "new in r4;", len(retired), "retired")
