"""Rebuild MT03A01_L02_S08_VO_manifest.xlsx for round 2 (2026-12-18): every line is new (point 1), in play order from card.json.
Sheets: Lines to record · Full manifest (+ Status) · Notes · Retired in r1 (kept) · Retired in r2 (the 131 round-1 clips, now in
_archive_v1/voiceover_r1/). The round-1 workbook is kept once as _archive_v1/MT03A01_L02_S08_VO_manifest_r1.xlsx.
Run from the lesson folder:  PYTHONUTF8=1 python tools/r2/build_vo_manifest_r2.py"""
import json, os, shutil, copy
import openpyxl

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
XL = os.path.join(ROOT, "MT03A01_L02_S08_VO_manifest.xlsx")
OLDXL = os.path.join(ROOT, "_archive_v1", "MT03A01_L02_S08_VO_manifest_r1.xlsx")
if not os.path.exists(OLDXL): shutil.copy2(XL, OLDXL)
card = json.load(open(os.path.join(ROOT, "card.json"), encoding="utf-8"))
TEXT = json.load(open(os.path.join(ROOT, "tools", "r2", "vo_r2.json"), encoding="utf-8"))
WORDS = json.load(open(os.path.join(ROOT, "tools", "r2", "vo_words_r2.json"), encoding="utf-8"))
R1DIR = os.path.join(ROOT, "_archive_v1", "voiceover_r1")
old_wb = openpyxl.load_workbook(OLDXL)
old_text = {r[2]: r[3] for r in old_wb["Full manifest"].iter_rows(min_row=2, values_only=True) if r[2]}

SCREEN = {
    "T1": "Tutorial 1 · Rohan's godown: the truck takes 123 of 245, then brings them back (blocks)",
    "T3": "Tutorial 2 · the family 362 / 217 / 145: two additions, then two subtractions slide in",
    "T2": "Tutorial 3 · 362 − 145 = 217, checked by 217 + 145 (blocks, a carry)",
    "G1": "Guided 1 · 437 − 215: load the truck, predict, unload",
    "G2": "Guided 2 · 325 + 218: the godown's boxes + the truck's, predict, then take back",
    "G3": "Guided 3 · which addition checks 614 − 238 = 376?",
    "G4": "Guided 4 · 452 − 237 = 225: check by adding, stamp सही / गलत",
    "P1": "Practice 1 · the godown's gate: 586 − 243 = 343", "P2": "Practice 2 · the gate: 471 − 156 = 325 (wrong slip)",
    "P3": "Practice 3 · the gate: 730 − 384 = 346", "P4": "Practice 4 · the gate: 248 + 175 = 423, so 423 − 175 = ?",
    "P5": "Practice 5 · the gate: the smudged start, ? − 258 = 147", "P6": "Practice 6 · the gate: 905 − 467 = 438",
    "CEL": "Celebration",
}
PLAYS = {
    "story1": "The godown's front; the truck drives in from the left and stops in its door",
    "story2": "Inside: the stock hops as 245 is named; the truck is happy at 123",
    "blocks": "The stock turns into blocks, each place as it is named: heap → सैकड़ा, bundle → दहाई, box → इकाई",
    "intro": "The page opens; each number lights as it is named", "sub": "The take-away is written on the truck's slip",
    "take": "The hand taps the blocks one by one; each block's boxes fly into the truck",
    "take_o": "The child taps the cubes: one tap loads one", "take_t": "The child taps the rods: one tap loads one", "take_h": "The child taps the flats: one tap loads one",
    "left": "The truck honks and leaves; what is left beats", "predict": "The truck is away; the grey (taken) blocks pulse",
    "back": "The truck is back; the check line is built under the take-away", "why": "The question: is the answer right?",
    "add_o": "Ones: the boxes come back (blocks coloured again), the digit is written", "add_t": "Tens: the same", "add_h": "Hundreds: the same",
    "carry_o": "Ten cubes tie into one ten (the tens make room); a 1 over the tens", "match": "Both numbers glow green; a सही stamp on the slip",
    "rule": "The rule; → after the line", "ask": "The parcels come; the child picks one", "hint1": "Help after the 1st wrong pick",
    "hint2": "Help after the 2nd wrong pick", "reveal": "After the 3rd: the answer shown", "yes": "After the right parcel",
    "correct": "The page's last line (right on the first try)", "correct_late": "The page's last line (after help)",
    "tap_o": "The child taps the grey cubes to unload", "tap_t": "The child taps the grey rod to unload", "tap_h": "The child taps the grey flats to unload",
    "make_o": "Ten ones are ringed; a tap ties them into a ten", "sum_t": "The tens are counted", "sum_h": "The total is named",
    "open_o": "A ten is tapped open", "rm_o": "The child taps ones back into the truck", "rm_t": "A ten back into the truck", "rm_h": "Hundreds back into the truck",
    "sum": "The addition column by column", "h2": "The addition column by column (after the parcels / the typing)",
    "stamp_ask": "The stamps come: सही / गलत", "cmp": "Help: the two numbers digit over digit", "stamp_reveal": "After a 2nd wrong stamp",
    "stamp_hint": "Help after a wrong stamp", "order": "Help: start from the ones", "end": "The gate opens; the truck drives on",
    "prompt": "The parcels come; the child picks one", "ask_type": "The keypad comes", "keys": "Help: the glowing key", "great": "A right digit",
    "intro1": "The whole bar 362 runs out", "intro2": "The part bars drive in from both sides", "family": "The measuring lines; all three bars pop",
    "add1": "217 + 145 = 362 built as named, each number flying from its bar", "add2": "The parts swap; 145 + 217 = 362",
    "slide": "The additions slide out left, the subtractions slide in", "sub1": "One part drives away (a hatched outline stays); 362 − 145 = 217",
    "sub2": "The other part drives away; 362 − 217 = 145", "prompt_cel": "",
}
order = [("vo_landing", "Title screen", "Swiftie's greeting; the truck drives up to the godown (≤ 10 s)")]
seen = {"vo_landing"}
PT = {"tutorial": "vo_pt_tutorial", "guided": "vo_pt_guided", "practice": "vo_pt_practice"}
phase = None
for s in card["slides"]:
    if s["phase"] != phase and s["id"] != "CEL":
        phase = s["phase"]; order.append((PT[phase], "—", "Section start · " + {"tutorial": "teach", "guided": "together", "practice": "your turn"}[phase])); seen.add(PT[phase])
    for role, clip in (s.get("audio") or {}).items():
        if clip in seen: continue
        seen.add(clip); order.append((clip, SCREEN.get(s["id"], s["id"]), "The end screen" if s["id"] == "CEL" else PLAYS.get(role, "")))
if "vo2_cel" not in seen: order.append(("vo_cel", "Celebration", "The end screen"))
ALIAS = {"vo_landing": "vo2_landing", "vo_pt_tutorial": "vo2_pt_tutorial", "vo_pt_guided": "vo2_pt_guided", "vo_pt_practice": "vo2_pt_practice", "vo_cel": "vo2_cel"}
rows = []
for i, (clip, screen, plays) in enumerate(order, 1):
    f = ALIAS.get(clip, clip)
    rows.append([i, screen, f, TEXT[f], plays, "To record (temporary voice now: r2, %.1f s)" % WORDS[f]["dur"]])

wb = openpyxl.load_workbook(OLDXL)
def fill(ws, data, ncols):
    style = [copy.copy(ws.cell(row=2, column=c)._style) for c in range(1, ncols + 1)]
    ws.delete_rows(2, ws.max_row)
    for r, row in enumerate(data, 2):
        for c, v in enumerate(row[:ncols], 1):
            cell = ws.cell(row=r, column=c, value=v); cell._style = copy.copy(style[c - 1])
fill(wb["Lines to record"], rows, 5)
fill(wb["Full manifest"], rows, 6)
if "Retired in r2" in wb.sheetnames: del wb["Retired in r2"]
ws = wb.create_sheet("Retired in r2")
ws.append(["Audio Name (no longer used)", "Audio Text", "Why"])
for f in sorted(os.listdir(R1DIR)):
    k = f.rsplit(".", 1)[0]
    ws.append([k, old_text.get(k, ""), "Round 2 (point 1): every line re-voiced and rewritten; the file is kept in _archive_v1/voiceover_r1/"])
for col, w in zip("ABC", (34, 90, 60)): ws.column_dimensions[col].width = w
notes = wb["Notes"]
for r in notes.iter_rows(min_row=1):
    if r[0].value == "Lines to record": r[1].value = "%d (sheet 1) — every line of the lesson is new in round 2 (TTS stand-ins now)." % len(rows)
    if r[0].value == "Skill" and r[1].value: r[1].value = r[1].value.replace("Practice game: दुकान का रजिस्टर — a shop's stock register (ConGov pathway 2), 6 pages.",
                                                                          "Practice game (round 2): «गोदाम का गेट» — each truck's slip is checked at the godown's gate, 6 pages.")
notes.append(["Revise round 2", "The user's 19 points (2026-12-18). All %d lines rewritten short and plain in File2's style and re-voiced (Edge hi-IN-SwaraNeural, "
              "File2's finish). Audio Names now start vo2_ (the engine's greeting / section / celebration ids point at them). The 131 round-1 clips: "
              "sheet 'Retired in r2'." % len(rows)])
wb.save(XL)
print("manifest:", len(rows), "lines;", len(os.listdir(R1DIR)), "retired")
