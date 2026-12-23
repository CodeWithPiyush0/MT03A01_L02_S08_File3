"""Rebuild MT03A01_L02_S08_VO_manifest.xlsx for round 3 (2026-12-18): the lines in play order from card.json, the 28 lines that
round 3 made new (vo3_*: G1's take-out, G2's one table, the practice's bridge) marked in Status. Sheets: Lines to record ·
Full manifest (+ Status) · Notes · Retired in r1 / r2 (kept) · Retired in r3 (the vo2_ clips round 3 replaced, now in
_archive_v1/voiceover_r2_retired/ with their text in lines.json). The round-2 workbook is kept once as
_archive_v1/MT03A01_L02_S08_VO_manifest_r2.xlsx.
Run from the lesson folder:  PYTHONUTF8=1 python tools/r2/build_vo_manifest_r3.py"""
import json, os, shutil, copy
import openpyxl

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
XL = os.path.join(ROOT, "MT03A01_L02_S08_VO_manifest.xlsx")
R2XL = os.path.join(ROOT, "_archive_v1", "MT03A01_L02_S08_VO_manifest_r2.xlsx")
if not os.path.exists(R2XL): shutil.copy2(XL, R2XL)
card = json.load(open(os.path.join(ROOT, "card.json"), encoding="utf-8"))
TEXT = json.load(open(os.path.join(ROOT, "tools", "r2", "vo_r2.json"), encoding="utf-8"))
WORDS = json.load(open(os.path.join(ROOT, "tools", "r2", "vo_words_r2.json"), encoding="utf-8"))
RET = os.path.join(ROOT, "_archive_v1", "voiceover_r2_retired")
retired = json.load(open(os.path.join(RET, "lines.json"), encoding="utf-8")) if os.path.exists(os.path.join(RET, "lines.json")) else {}

SCREEN = {
    "T1": "Tutorial 1 · Rohan's godown: the truck takes 123 of 245, then brings them back (blocks)",
    "T3": "Tutorial 2 · the family 362 / 217 / 145: two additions, then two subtractions slide in",
    "T2": "Tutorial 3 · 362 − 145 = 217, checked by 217 + 145 (blocks, a carry)",
    "G1": "Guided 1 · 437 − 215: take the boxes out, the truck takes them; predict; they come back",
    "G2": "Guided 2 · 325 + 218 on one table: the godown's boxes on top, the truck's below; predict, then take back",
    "G3": "Guided 3 · which addition checks 614 − 238 = 376?",
    "G4": "Guided 4 · 452 − 237 = 225: check by adding, stamp सही / गलत",
    "P1": "Practice 1 · the bridge: gap 586, planks 243 + 343", "P2": "Practice 2 · the bridge: gap 471, planks 156 + 325 (wrong slip)",
    "P3": "Practice 3 · the bridge: gap 730, planks 384 + 346", "P4": "Practice 4 · the bridge: 248 + 175 = 423, which plank fills the rest?",
    "P5": "Practice 5 · the bridge: the smudged start, ? − 258 = 147", "P6": "Practice 6 · the bridge: gap 905, planks 467 + 438",
    "CEL": "Celebration",
}
PLAYS = {
    "story1": "The godown's front; the truck drives in from the left and stops in its door",
    "story2": "Inside: the stock hops as 245 is named; the truck is happy at 123",
    "blocks": "The stock turns into blocks, each place as it is named: heap → सैकड़ा, bundle → दहाई, box → इकाई",
    "intro": "The page opens; each number lights as it is named", "sub": "The take-away is written on the slip",
    "take": "The hand taps the blocks one by one; each block's boxes fly into the truck",
    "take_o": "The child taps the cubes: one tap takes one out (it turns grey)", "take_t": "The child taps the rods: one tap takes one out",
    "take_h": "The child taps the flats: one tap takes one out",
    "left": "The truck comes, the taken boxes fly into it, it leaves; what is left beats", "predict": "The truck is away; the grey (taken) blocks pulse",
    "back": "The check line is built under the take-away", "why": "The question: is the answer right?",
    "add_o": "Ones: the boxes come back (blocks coloured again), the digit is written", "add_t": "Tens: the same", "add_h": "Hundreds: the same",
    "carry_o": "Ten cubes tie into one ten (the tens make room); a 1 over the tens", "match": "Both numbers glow green; a सही stamp on the slip",
    "rule": "The rule; → after the line", "ask": "The parcels come; the child picks one", "hint1": "Help after the 1st wrong pick",
    "hint2": "Help after the 2nd wrong pick", "reveal": "After the 3rd: the answer shown", "yes": "After the right parcel",
    "correct": "The page's last line (right on the first try)", "correct_late": "The page's last line (after help)",
    "tap_o": "The truck is back; the child taps the grey cubes to put the boxes back", "tap_t": "The child taps the grey rod to put it back",
    "tap_h": "The child taps the grey flats to put them back",
    "make_o": "Ten ones are ringed; a tap ties them into a ten", "sum_t": "The tens are counted", "sum_h": "The total is named",
    "open_o": "A ten is tapped open", "rm_o": "The child taps ones out (they turn grey)", "rm_t": "A ten out", "rm_h": "Hundreds out",
    "sum": "The addition column by column", "h2": "The addition column by column (after the parcels / the typing)",
    "stamp_ask": "The stamps come: सही / गलत", "cmp": "Help: the two numbers digit over digit", "stamp_reveal": "After a 2nd wrong stamp",
    "stamp_hint": "Help after a wrong stamp", "order": "Help: start from the ones", "end": "The page's last line; the truck comes for the slip",
    "prompt": "The parcels come; the child picks one", "ask_type": "The keypad comes", "keys": "Help: the glowing key", "great": "A right digit",
    "intro1": "The whole bar 362 runs out", "intro2": "The part bars drive in from both sides", "family": "The measuring lines; all three bars pop",
    "add1": "217 + 145 = 362 built as named, each number flying from its bar", "add2": "The parts swap; 145 + 217 = 362",
    "slide": "The additions slide out left, the subtractions slide in", "sub1": "One part drives away (a hatched outline stays); 362 − 145 = 217",
    "sub2": "The other part drives away; 362 − 217 = 145", "prompt_cel": "",
}
PRAC = {"intro": "The bridge: the gap's number lights, then each plank drops in over the gap as it is named",
        "back": "The check line is built; the planks light as named", "stamp_ask": "The stamps come: सही / गलत (the joined plank over the gap's number)",
        "end": "The planks drop in and fit; the truck drives over the bridge to the shop"}
PAGE = {("G2", "intro"): "The table: the godown's 325 (top half); the truck brings 218 and unloads them as boxes into the bottom half",
        ("G2", "add_o"): "Ones: the child taps the truck's boxes, one tap turns one into a block", ("G2", "add_t"): "Tens: the same",
        ("G2", "add_h"): "Hundreds: the same", ("G1", "sub"): "The take-away is written on the slip; the child will take the boxes out",
        ("G1", "ask"): "The truck brings the boxes back (onto the grey blocks); the parcels come",
        ("P2", "end"): "The joined plank is too long; the slip is put right (315), the plank shrinks, fits; the truck drives over",
        ("P4", "intro"): "The slip's addition; the gap 423 and the 175 plank, already in", ("P4", "prompt"): "The plank cards come; the child picks one",
        ("P4", "correct"): "The plank drops in and fits; the truck drives over", ("P4", "correct_late"): "The same, after help",
        ("P5", "intro"): "The smudged start; the gap's number is smudged too; the two planks as named",
        ("P5", "end"): "The start is written back; the joined plank fits; the truck drives over"}
order = [("vo_landing", "Title screen", "Swiftie's greeting; the truck drives up to the godown (≤ 10 s)")]
seen = {"vo_landing"}
PT = {"tutorial": "vo_pt_tutorial", "guided": "vo_pt_guided", "practice": "vo_pt_practice"}
phase = None
for s in card["slides"]:
    if s["phase"] != phase and s["id"] != "CEL":
        phase = s["phase"]; order.append((PT[phase], "—", "Section start · " + {"tutorial": "teach", "guided": "together", "practice": "your turn (the bridge)"}[phase])); seen.add(PT[phase])
    for role, clip in (s.get("audio") or {}).items():
        if clip in seen: continue
        plays = PAGE.get((s["id"], role)) or (PRAC.get(role) if s["id"].startswith("P") else None) or PLAYS.get(role, "")
        seen.add(clip); order.append((clip, SCREEN.get(s["id"], s["id"]), "The end screen" if s["id"] == "CEL" else plays))
if "vo2_cel" not in seen: order.append(("vo_cel", "Celebration", "The end screen"))
ALIAS = {"vo_landing": "vo2_landing", "vo_pt_tutorial": "vo2_pt_tutorial", "vo_pt_guided": "vo2_pt_guided", "vo_pt_practice": "vo3_pt_practice", "vo_cel": "vo2_cel"}
rows, new3 = [], 0
for i, (clip, screen, plays) in enumerate(order, 1):
    f = ALIAS.get(clip, clip)
    r3 = f.startswith("vo3_"); new3 += r3
    rows.append([i, screen, f, TEXT[f], plays, ("To record (temporary voice now: r3 — new in round 3, %.1f s)" if r3 else "To record (temporary voice now: r2, %.1f s)") % WORDS[f]["dur"]])

wb = openpyxl.load_workbook(R2XL)
def fill(ws, data, ncols):
    style = [copy.copy(ws.cell(row=2, column=c)._style) for c in range(1, ncols + 1)]
    ws.delete_rows(2, ws.max_row)
    for r, row in enumerate(data, 2):
        for c, v in enumerate(row[:ncols], 1):
            cell = ws.cell(row=r, column=c, value=v); cell._style = copy.copy(style[c - 1])
fill(wb["Lines to record"], rows, 5)
fill(wb["Full manifest"], rows, 6)
if "Retired in r3" in wb.sheetnames: del wb["Retired in r3"]
ws = wb.create_sheet("Retired in r3")
ws.append(["Audio Name (no longer used)", "Audio Text", "Replaced by"])
for k in sorted(retired):
    rep = k.replace("vo2_", "vo3_", 1)
    if rep not in TEXT: rep = {"vo2_iv_stamp_ask_pr": "vo3_iv_stamp_ask_br"}.get(k, "—")
    ws.append([k, retired[k], rep + " (round 3; the file is kept in _archive_v1/voiceover_r2_retired/)"])
for col, w in zip("ABC", (30, 90, 70)): ws.column_dimensions[col].width = w
notes = wb["Notes"]
for r in notes.iter_rows(min_row=1):
    if r[0].value == "Lines to record":
        r[1].value = "%d (sheet 1) — %d of them new in round 3 (Status says “r3”). All are TTS stand-ins now." % (len(rows), new3)
    if r[0].value == "Skill" and r[1].value:
        r[1].value = r[1].value.replace("Practice game (round 2): «गोदाम का गेट» — each truck's slip is checked at the godown's gate, 6 pages.",
                                        "Practice game (round 3): «पुल पार» — the slip's numbers are a bridge's gap and two planks; a right slip's planks fit and the truck crosses, 6 pages.")
    if r[0].value == "Temporary voice":
        r[1].value = "Until the recordings arrive, these lines play in a temporary voice (Microsoft Edge hi-IN-SwaraNeural, File2's finish)."
notes.append(["Revise round 3", "The user's round-3 points (2026-12-18): the truck only in story moments, G2 on one table, the practice as a bridge. "
              "%d lines are new (Audio Names vo3_…); %d round-2 lines are no longer used (sheet 'Retired in r3'). Every other line is unchanged." % (new3, len(retired))])
wb.save(XL)
print("manifest:", len(rows), "lines;", new3, "new in r3;", len(retired), "retired")
