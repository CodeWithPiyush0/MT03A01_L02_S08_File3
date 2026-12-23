"""Rebuild MT03A01_L02_S08_VO_manifest.xlsx for round 8 (2026-12-22): the lines in play order from card.json. Round 8 (P1-P6:
Rohan's slips at the Scanner bot - no scale) made 21 lines new (vo8_*, marked "r8" in Status); round 6 had made 4 (vo6_*, G1-G4's
questions) that the workbook did not list yet. Sheets: Lines to record · Full manifest (+ Status) · Notes · Retired in r1 .. r5
(kept) · Retired in r6-r8 (the clips those rounds replaced; they stay on disk unused, their text stays in tools/r2/vo_r2.json).
The round-5 workbook is kept once as _archive_v1/MT03A01_L02_S08_VO_manifest_r5.xlsx.
Run from the lesson folder:  PYTHONUTF8=1 python tools/r2/build_vo_manifest_r8.py"""
import json, os, shutil, copy
import openpyxl

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
XL = os.path.join(ROOT, "MT03A01_L02_S08_VO_manifest.xlsx")
R5XL = os.path.join(ROOT, "_archive_v1", "MT03A01_L02_S08_VO_manifest_r5.xlsx")
os.makedirs(os.path.dirname(R5XL), exist_ok=True)
if not os.path.exists(R5XL): shutil.copy2(XL, R5XL)
card = json.load(open(os.path.join(ROOT, "card.json"), encoding="utf-8"))
TEXT = json.load(open(os.path.join(ROOT, "tools", "r2", "vo_r2.json"), encoding="utf-8"))
WORDS = json.load(open(os.path.join(ROOT, "tools", "r2", "vo_words_r2.json"), encoding="utf-8"))
# (rounds 6 and 8) the lines they replaced and what replaced them
RET = {"vo2_g1_ask": "vo6_g1_ask (r6)", "vo2_g2_ask": "vo6_g2_ask (r6)", "vo2_g3_ask": "vo6_g3_ask (r6)", "vo2_iv_ask_sum": "vo6_iv_ask_sum (r6)",
       "vo4_iv_scale_ask": "vo8_iv_judge_ask (r8)", "vo4_pt_practice": "vo8_pt_practice (r8)",
       **{"vo4_%s_intro" % p: "vo8_%s_intro (r8)" % p for p in ["p1", "p2", "p3", "p4", "p5", "p6"]},
       "vo4_p1_end": "vo8_p1_end, vo8_p3_end (r8)", "vo4_p2_end": "vo8_p2_fix + vo8_p2_end (r8)", "vo4_p5_end": "vo8_p5_fill + vo8_p5_end (r8)", "vo4_p6_end": "vo8_p6_end (r8)",
       "vo4_p4_prompt": "vo8_p4_ask (r8)", "vo4_p4_reveal": "vo8_p4_reveal (r8)", "vo4_p4_correct": "vo8_p4_correct (r8)", "vo4_p4_correct_late": "vo8_p4_correct_late (r8)"}

SCREEN = {
    "T1": "Tutorial 1 · Rohan's godown: the truck drives in through the door; inside, the rack of goods becomes the table; 245 − 123 with the blocks, then they are put back",
    "T2": "Tutorial 2 · the family 362 / 217 / 145: a copy of the big strip drops and breaks into two parts; two additions (the parts join the whole), two subtractions (a part lifts away)",
    "T3": "Tutorial 3 · 362 − 145 = 217, checked by 217 + 145 (digit cards, blocks, a carry) - the SME deck's slide-6 lines",
    "G1": "Guided 1 · 437 − 215 in Rohan's godown: the table across the top, the Scanner bot low on the left (its screen holds the sentences); take the boxes out, predict with the glowing chips; they come back",
    "G2": "Guided 2 · 325 + 218 on one table: the truck delivers 218 and unloads it; predict with the chips, then take back",
    "G3": "Guided 3 · which addition checks 614 − 238 = 376? The bot rolls in; the answer is a glowing chip; the bot scans with beam rays",
    "G4": "Guided 4 · 452 − 237 = 225 on the bot: the sum as a chip, then «बराबर» (a level scale) / «बराबर नहीं» (a tipped one); the bot scans; the answer is put right",
    "P1": "Practice 1 · Rohan posts his slip into the bot: 586 − 243 = 343; type the check 343 + 243 on the keypad; judge; the bot scans; Rohan takes his receipt",
    "P2": "Practice 2 · Rohan's slip 471 − 156 = 325 (a wrong slip): type the check, judge «बराबर नहीं», the bot scans, the slip is put right (315) and scanned again",
    "P3": "Practice 3 · Rohan runs in: 730 − 384 = 346; type the check, judge, the bot scans",
    "P4": "Practice 4 · Rohan's slip 248 + 175 = 423, so 423 − 175 = ?: the answer picked as a glowing chip, without subtracting",
    "P5": "Practice 5 · Rohan's slip is wet: ? − 258 = 147; type 147 + 258 on the keypad; the sum fills the blot (405)",
    "P6": "Practice 6 · the last slip, 905 − 467 = 438: type, judge, scan; the big cheer",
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
PRAC = {"intro": "Rohan walks in, posts his slip into the bot's side slot, the bot wakes; the slip shows on the screen, each number with its name as it is said; Rohan waves and goes",
        "back": "The check line is built: a ray from the bot's lens to each number, which flies down", "ask_type": "The keypad comes beside the bot",
        "stamp_ask": "The two picture buttons come under the bot: «बराबर» / «बराबर नहीं»; the sum and the start light as named",
        "stamp_reveal": "The bot scans the start and the sum, digit by digit (green: the same, amber: not) - or, after a 2nd wrong button, the help",
        "cmp": "Help: the two numbers' digits lit, the different ones amber", "h2": "Help: the addition column by column (after a 2nd wrong sum)",
        "end": "Rohan comes back; the bot prints his receipt; he cheers (confetti) and goes"}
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
        ("P2", "fix"): "The slip is put right (325 → 315), the check line changes (481 → 471), the bot scans again: all green",
        ("P2", "end"): "Rohan comes back (oops face); the bot prints his receipt; he cheers",
        ("P4", "intro"): "Rohan posts his slip; «क्योंकि» 248 + 175 = 423 shows as named", ("P4", "copy"): "«इसलिए» 423 − 175 = ? : 423 and 175 fly down",
        ("P4", "prompt"): "The three glowing chips come under the bot; the child picks one", ("P4", "reveal"): "After the 3rd wrong pick: the right chip glows (the hand)",
        ("P4", "correct"): "The chip goes into the bot; 248 flies out into the answer; the bot rays 248 and 248 (green)", ("P4", "correct_late"): "The same, after help",
        ("P5", "intro"): "Rohan's slip is wet (drips): the start is a blue blot «? ? ?», then 258 and 147 as named",
        ("P5", "back"): "The check line is built: 147 and 258 fly down", ("P5", "fill"): "405 flies up into the blot, which dries; the bot rays the two (green)",
        ("P5", "end"): "Rohan comes back for his receipt; he cheers", ("P6", "end"): "Rohan runs in for the last receipt; a big jump, more confetti, the bot dances"}
order = [("vo_landing", "Title screen", "Swiftie's greeting; the truck drives up to the godown (≤ 10 s)")]
seen = {"vo_landing"}
PT = {"tutorial": "vo_pt_tutorial", "guided": "vo_pt_guided", "practice": "vo_pt_practice"}
phase = None
for s in card["slides"]:
    if s["phase"] != phase and s["id"] != "CEL":
        phase = s["phase"]; order.append((PT[phase], "—", "Section start · " + {"tutorial": "teach", "guided": "together", "practice": "your turn (Rohan's slips)"}[phase])); seen.add(PT[phase])
    for role, clip in (s.get("audio") or {}).items():
        if clip in seen: continue
        plays = PAGE.get((s["id"], role)) or (PRAC.get(role) if s["id"].startswith("P") else None) or PLAYS.get(role, "")
        seen.add(clip); order.append((clip, SCREEN.get(s["id"], s["id"]), "The end screen" if s["id"] == "CEL" else plays))
if "vo2_cel" not in seen: order.append(("vo_cel", "Celebration", "The end screen"))
ALIAS = {"vo_landing": "vo2_landing", "vo_pt_tutorial": "vo2_pt_tutorial", "vo_pt_guided": "vo2_pt_guided", "vo_pt_practice": "vo8_pt_practice", "vo_cel": "vo2_cel"}
rows, new8, new6 = [], 0, 0
for i, (clip, screen, plays) in enumerate(order, 1):
    f = ALIAS.get(clip, clip)
    r8 = f.startswith("vo8_"); new8 += r8; new6 += f.startswith("vo6_")
    tag = "r8 — new in round 8" if r8 else ("r" + f[2] if f[2].isdigit() else "r2")
    rows.append([i, screen, f, TEXT[f], plays, "To record (temporary voice now: %s, %.1f s)" % (tag, WORDS[f]["dur"])])

wb = openpyxl.load_workbook(R5XL)
def fill(ws, data, ncols):
    style = [copy.copy(ws.cell(row=2, column=c)._style) for c in range(1, ncols + 1)]
    ws.delete_rows(2, ws.max_row)
    for r, row in enumerate(data, 2):
        for c, v in enumerate(row[:ncols], 1):
            cell = ws.cell(row=r, column=c, value=v); cell._style = copy.copy(style[c - 1])
fill(wb["Lines to record"], rows, 5)
fill(wb["Full manifest"], rows, 6)
if "Retired in r6-r8" in wb.sheetnames: del wb["Retired in r6-r8"]
ws = wb.create_sheet("Retired in r6-r8")
ws.append(["Audio Name (no longer used)", "Audio Text", "Replaced by"])
for k in sorted(RET): ws.append([k, TEXT[k], RET[k] + " (the file stays in assets/voiceover/, unused)"])
for col, w in zip("ABC", (30, 90, 70)): ws.column_dimensions[col].width = w
notes = wb["Notes"]
for r in notes.iter_rows(min_row=1):
    if r[0].value == "Lines to record":
        r[1].value = "%d (sheet 1) — %d of them new in round 8 (Status says “r8”), %d from round 6 (“r6”). All are TTS stand-ins now." % (len(rows), new8, new6)
for r in list(notes.iter_rows(min_row=1)):
    if r[0].value in ("Revise round 6", "Revise round 8"): notes.delete_rows(r[0].row)
notes.append(["Revise round 6", "Round 6 (2026-12-22): G1-G4 in Rohan's godown with the checking bot; the parcels gone, so the questions were re-voiced: %d lines (vo6_…). Round 7 (the Scanner bot, beam rays, glowing chips) added no line." % new6])
notes.append(["Revise round 8", "Round 8 (2026-12-22): P1-P6 are Rohan's slips at the Scanner bot (no scale, no progress row): Rohan posts his slip, the child checks it, he takes his receipt. "
              "%d lines are new (vo8_…: every line that named the scale, P2's fix line, P4's copy line, P5's fill line, the practice screen's line); sheet 'Retired in r6-r8' lists the %d lines no longer used. Every other line is unchanged." % (new8, len(RET))])
wb.save(XL)
print("manifest:", len(rows), "lines;", new8, "new in r8;", new6, "from r6;", len(RET), "retired")
