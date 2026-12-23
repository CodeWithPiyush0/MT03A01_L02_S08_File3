"""Rebuild MT03A01_L02_S08_VO_manifest.xlsx for round 5 (2026-12-22): the lines in play order from card.json, the 12 lines
round 5 made new marked in Status (vo5_*: T1's four lines after the story in the SME deck's own words - no truck words now that
the truck stays in the story - and T3's eight lines, the SME's slide 6). Sheets: Lines to record · Full manifest (+ Status) ·
Notes · Retired in r1 / r2 / r3 / r4 (kept) · Retired in r5 (the 13 clips round 5 replaced, now in _archive_v1/r5a_unused_vo/;
their text stays in tools/r2/vo_r2.json). The round-4 workbook is kept once as _archive_v1/MT03A01_L02_S08_VO_manifest_r4.xlsx.
Run from the lesson folder:  PYTHONUTF8=1 python tools/r2/build_vo_manifest_r5.py"""
import json, os, shutil, copy
import openpyxl

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
XL = os.path.join(ROOT, "MT03A01_L02_S08_VO_manifest.xlsx")
R4XL = os.path.join(ROOT, "_archive_v1", "MT03A01_L02_S08_VO_manifest_r4.xlsx")
if not os.path.exists(R4XL): shutil.copy2(XL, R4XL)
card = json.load(open(os.path.join(ROOT, "card.json"), encoding="utf-8"))
TEXT = json.load(open(os.path.join(ROOT, "tools", "r2", "vo_r2.json"), encoding="utf-8"))
WORDS = json.load(open(os.path.join(ROOT, "tools", "r2", "vo_words_r2.json"), encoding="utf-8"))
# (round 5) the 13 lines round 5 replaced and what replaced them
RET5 = {**{"vo2_t1_" + r: "vo5_t1_" + r for r in ["intro", "left", "predict", "back"]},
        **{"vo2_t2_" + r: "vo5_t3_" + r for r in ["intro", "back", "add_o", "carry_o", "add_t", "add_h", "match", "rule"]},
        "vo2_t2_why": "— (its question is now the start of vo5_t3_back)"}

SCREEN = {
    "T1": "Tutorial 1 · Rohan's godown: the truck drives in through the door; inside, the rack of goods becomes the table; 245 − 123 with the blocks, then they are put back",
    "T2": "Tutorial 2 · the family 362 / 217 / 145: a copy of the big strip drops and breaks into two parts; two additions (the parts join the whole), two subtractions (a part lifts away)",
    "T3": "Tutorial 3 · 362 − 145 = 217, checked by 217 + 145 (digit cards, blocks, a carry) - the SME deck's slide-6 lines",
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
PAGE = {("T1", "story1"): "Outside: half of the godown on the right; the truck comes from the left and drives in through its open door; the picture follows it in",
        ("T1", "story2"): "Inside: the goods on the rack hop as 245 is named; the parked truck shows 123",
        ("T1", "blocks"): "The rack turns into the place-value table; each kind of goods turns into its blocks as it is named: heap → सैकड़ा, bundle → दहाई, box → इकाई",
        ("T1", "intro"): "The take-away line comes as it is said: 245 − 123 = ?", ("T1", "take"): "The hand taps the blocks one by one (each turns grey); each column's digit is written",
        ("T1", "left"): "The answer's cards join into 122; what is left beats", ("T1", "predict"): "The grey (taken) blocks pulse from «हटाए हुए»",
        ("T1", "back"): "The check line: 122 and 123 fly down from line 1", ("T1", "add_o"): "Ones: the hand puts the cubes back one by one; 5 is written",
        ("T1", "add_t"): "Tens: the same; 4", ("T1", "add_h"): "Hundreds: the same; 2", ("T1", "match"): "245 lights in both lines while it is said",
        ("T1", "rule"): "122, then 123, then 245 light (in both lines), each only while it is said",
        ("T2", "intro1"): "The big strip runs out; its number 362 in digit cards", ("T2", "slide"): "The two parts go back to their places",
        ("T2", "add1"): "217 + 145 = 362 built as named; on 362 the two parts rise into the whole", ("T2", "add2"): "The parts swap; 145 + 217 = 362, the parts join the whole",
        ("T2", "sub1"): "362 − 145 = 217: on «हटाएँ» the 145 part lifts away (its place hatched), then drops back", ("T2", "sub2"): "362 − 217 = 145: the 217 part lifts away, then drops back",
        ("T2", "rule"): "The three bars pop; the additions glow on «दो जोड़», the subtractions on «दो घटाव»; nothing is left lit",
        ("T3", "intro"): "362 − 145 = 217 already done: the table and the line", ("T3", "back"): "217 lights on «उत्तर»; 217 and 145 fly down into the check line",
        ("T3", "add_o"): "Ones: the hand puts the 5 cubes back", ("T3", "carry_o"): "Ten cubes join into one ten; a 1 over the tens; 2 is written",
        ("T3", "add_t"): "Tens: the rods come back; the carried 1 lights on «आई हुई»; 6 is written", ("T3", "add_h"): "Hundreds: the flat comes back; 3 is written",
        ("T3", "match"): "362 lights in the check line, then the start 362 on «शुरू»", ("T3", "rule"): "217, then 145, then 362 light, each only while it is said",
        ("G2", "intro"): "The table: the godown's 325 (top half); the truck brings 218 and unloads them as boxes into the bottom half",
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
rows, new5 = [], 0
for i, (clip, screen, plays) in enumerate(order, 1):
    f = ALIAS.get(clip, clip)
    r5 = f.startswith("vo5_"); new5 += r5
    tag = "r5 — new in round 5" if r5 else ("r4" if f.startswith("vo4_") else ("r3" if f.startswith("vo3_") else "r2"))
    rows.append([i, screen, f, TEXT[f], plays, "To record (temporary voice now: %s, %.1f s)" % (tag, WORDS[f]["dur"])])

wb = openpyxl.load_workbook(R4XL)
def fill(ws, data, ncols):
    style = [copy.copy(ws.cell(row=2, column=c)._style) for c in range(1, ncols + 1)]
    ws.delete_rows(2, ws.max_row)
    for r, row in enumerate(data, 2):
        for c, v in enumerate(row[:ncols], 1):
            cell = ws.cell(row=r, column=c, value=v); cell._style = copy.copy(style[c - 1])
fill(wb["Lines to record"], rows, 5)
fill(wb["Full manifest"], rows, 6)
if "Retired in r5" in wb.sheetnames: del wb["Retired in r5"]
ws = wb.create_sheet("Retired in r5")
ws.append(["Audio Name (no longer used)", "Audio Text", "Replaced by"])
for k in sorted(RET5): ws.append([k, TEXT[k], RET5[k] + " (round 5; the file is kept in _archive_v1/r5a_unused_vo/)"])
for col, w in zip("ABC", (30, 90, 70)): ws.column_dimensions[col].width = w
notes = wb["Notes"]
for r in notes.iter_rows(min_row=1):
    if r[0].value == "Lines to record":
        r[1].value = "%d (sheet 1) — %d of them new in round 5 (Status says “r5”). All are TTS stand-ins now." % (len(rows), new5)
for r in list(notes.iter_rows(min_row=1)):
    if r[0].value == "Revise round 5": notes.delete_rows(r[0].row)
notes.append(["Revise round 5", "Round 5 (2026-12-19 / 22): T1-T3 redone in File2's way (digit cards, the hand takes and puts back each block). "
              "T1 now opens outside the godown, the truck drives in, and inside the rack becomes the table; after the story T1 speaks the SME's own "
              "lines (no truck words); T3 speaks the SME's slide-6 lines. %d lines are new (Audio Names vo5_…); %d earlier lines are no longer used "
              "(sheet 'Retired in r5'). Every other line is unchanged." % (new5, len(RET5))])
wb.save(XL)
print("manifest:", len(rows), "lines;", new5, "new in r5;", len(RET5), "retired")
