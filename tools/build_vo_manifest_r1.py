"""Rebuild MT03A01_L02_S08_VO_manifest.xlsx for revise round 1 from card.json (the clips in play order).
Unchanged clips keep their row (screen moves with the new page order, 'Plays when' and Status as before); the 43 r1 lines are
added with their own 'Plays when' and a status that says what they replace. The 29 clips no longer used go to a 'Retired in r1'
sheet. The previous workbook is kept as _archive_v1/MT03A01_L02_S08_VO_manifest.xlsx (copied once).
Run:  PYTHONUTF8=1 python tools/build_vo_manifest_r1.py"""
import json, os, shutil, copy
import openpyxl

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
XL = os.path.join(ROOT, "MT03A01_L02_S08_VO_manifest.xlsx")
OLDXL = os.path.join(ROOT, "_archive_v1", "MT03A01_L02_S08_VO_manifest.xlsx")
if not os.path.exists(OLDXL):
    shutil.copy2(XL, OLDXL)
card = json.load(open(os.path.join(ROOT, "card.json"), encoding="utf-8"))
old_card = json.load(open(os.path.join(ROOT, "_archive_v1", "card.json"), encoding="utf-8"))
at, old_at = card["assets"]["audio_text"], old_card["assets"]["audio_text"]

wb = openpyxl.load_workbook(OLDXL)
full_old = {r[2]: r for r in wb["Full manifest"].iter_rows(min_row=2, values_only=True) if r[2]}

SCREEN = {
    "T1": "Tutorial 1 · Rohan's warehouse: 245 − 123, then put back (blocks)",
    "T3A": "Tutorial 2 · the family 362 / 217 / 145 — two additions (bar picture)",
    "T3B": "Tutorial 3 · the family 362 / 217 / 145 — two subtractions (bar picture)",
    "T2": "Tutorial 4 · 362 − 145 = 217, checked by 217 + 145",
    "G1": "Guided 1 · 437 − 215: take away, predict, put back",
    "G2": "Guided 2 · 325 + 218: add, predict, then take away to check",
}
TEMP = "To record (temporary voice now)"
# r1 line -> the clip it replaces (None = a new line)
WAS = {k: k[:-3] for k in at if k.endswith("_r1")}
WAS.update({"vo_t3_add1_r1": "vo_t3_add1", "vo_t3_add2_r1": "vo_t3_add2", "vo_t3_rule_r1": "vo_t3_rule", "vo_t3_sub2_r1": "vo_t3_sub2",
            "vo_g2_ask": "vo_iv_ask_sum (on this page)", "vo_t3_intro1": "vo_t3_intro", "vo_t3_intro2": "vo_t3_intro"})
PLAYS = {
    "vo_t1_story1": "The screen opens: Rohan beside the warehouse (गोदाम); the truck drives in",
    "vo_t1_story2": "The 245 on the warehouse sign is named; boxes are loaded into the truck and 123 is painted on it",
    "vo_t1_intro_r1": "The warehouse leaves; the place-value table fills with 245 blocks and 245 starts the घटाव line",
    "vo_t1_sub_r1": "123 is written in the line; the answer shows ? ? ?",
    "vo_t1_take_r1": "The hand takes 3 cubes, 2 rods, 1 flat one by one (they turn grey); 2, 2, 1 fill the boxes",
    "vo_t3_intro1": "The whole bar 362 appears alone",
    "vo_t3_intro2": "The part bars 217 and 145 appear, each as it is named",
    "vo_t3_family": "All three bars light together on “एक परिवार”",
    "vo_t3_add1_r1": "217 + 145 = 362 appears as named; only the bars in use are lit",
    "vo_t3_add2_r1": "145 + 217 = 362 appears as named; only the bars in use are lit",
    "vo_t3_rule_add": "Both additions glow; → after the line",
    "vo_t3_intro_sub": "The subtraction page opens with the same three bars",
    "vo_t3_sub2_r1": "362 − 217 = 145 appears as named; the part taken away is hatched",
    "vo_t3_rule_r1": "All four sums glow; → after the line",
    "vo_t2_add_o_r1": "इकाई lights: the 5 grey cubes turn coloured — 12 cubes",
    "vo_t2_carry_o_r1": "Ten cubes join into one rod; 2 in the इकाई box; a green 1 over the दहाई digit",
    "vo_t2_add_t_r1": "दहाई: 1 + 4 + the carried 1 = 6; the carry 1 is removed",
    "vo_t2_add_h_r1": "सैकड़ा: 2 + 1 = 3; the boxes join into 362",
    "vo_t2_match_r1": "362 and 362 glow green",
    "vo_t2_rule_r1": "The rule; → after the line",
    "vo_g1_intro_r1": "437 blocks fill the table; 437 is written",
    "vo_g1_sub_r1": "− 215 is written; the answer shows ? ? ?",
    "vo_g1_take_o_r1": "The child takes 5 cubes (only 5 can be taken; the hand at 7 s)",
    "vo_g1_take_t_r1": "The child takes 1 rod (G2 also uses this line for its tens: 3 tens, take 1)",
    "vo_g1_take_h_r1": "The child takes 2 flats",
    "vo_g1_left_r1": "222 is written in the box",
    "vo_g2_intro_r1": "Table 325 comes in, then + and table 218 as named; then the empty = table slides in",
    "vo_g2_add_o": "The ones of both tables are lit; the child taps each (the hand on the first)",
    "vo_g2_make_o": "13 cubes in the new table; ten are ringed — the child taps them into one rod",
    "vo_g2_add_t": "The tens of both tables are lit; the child taps each",
    "vo_g2_sum_t": "4 is written in the दहाई box",
    "vo_g2_add_h": "The hundreds of both tables are lit; the child taps each",
    "vo_g2_sum_h": "5 is written; the boxes join into 543",
    "vo_g2_ask": "PREDICT: the top tables grey; the cards 325 / 543 / 761 pop in on “सही … चुनिए”",
    "vo_g2_hint1": "1st wrong card — 218's line lights",
    "vo_g2_hint2": "2nd wrong card — 325 lights",
    "vo_g2_reveal_r1": "3rd wrong card — the right card glows and the hand points at it",
    "vo_g2_take": "Line 2 जाँच: 543 − 218 = ? ? ? (543 and 218 fly down)",
    "vo_g2_open_o": "The child taps a rod: it opens into 10 cubes",
    "vo_g2_rm_o": "The child takes 8 cubes (they turn grey); 5 is written",
    "vo_g2_rm_h": "The child takes 2 flats; 3 is written",
    "vo_g2_match_r1": "325 = 325 glows green; confetti",
    "vo_g2_correct_late_r1": "After a wrong pick: the close instead of “शाबाश”",
}

# the clips in play order: landing, the section lines, the pages, the shared lines, the end
order, seen = [], set()
def push(clip, screen):
    if clip and clip not in seen:
        seen.add(clip); order.append((clip, screen))
push("vo_landing", "Title screen")
for k in ("vo_pt_tutorial", "vo_pt_guided", "vo_pt_practice"): push(k, "—")
shared = []
for s in card["slides"]:
    if s["id"] == "CEL": continue
    for role, clip in s["audio"].items():
        o = full_old.get(clip)
        if o and o[1] == "Shared · several screens":
            if clip not in shared: shared.append(clip)
            continue
        push(clip, SCREEN.get(s["id"]) or (o[1] if o else s["id"]))
for clip in shared: push(clip, "Shared · several screens")
push("vo_cel", "End")
missing = [k for k in card["assets"]["audio"] if k not in seen]
assert not missing, missing

rows = []
for i, (clip, screen) in enumerate(order, 1):
    o = full_old.get(clip)
    if o and o[3] == at[clip]:
        plays, status = o[4], o[5]
    else:
        plays = PLAYS[clip]
        was = WAS.get(clip)
        status = TEMP + " · r1: " + ("rewrites " + was if was else "new line")
    rows.append([i, screen, clip, at[clip], plays, status])

def rewrite(ws, data, ncols):
    style = [copy.copy(ws.cell(row=2, column=c)._style) for c in range(1, ncols + 1)]
    ws.delete_rows(2, ws.max_row)
    for r, vals in enumerate(data, 2):
        for c, v in enumerate(vals, 1):
            cell = ws.cell(row=r, column=c, value=v); cell._style = copy.copy(style[c - 1])

rewrite(wb["Full manifest"], rows, 6)
to_rec = [r[:5] for r in rows if not str(r[5]).startswith("Recorded")]
for i, r in enumerate(to_rec, 1): r[0] = i
rewrite(wb["Lines to record"], to_rec, 5)

retired = sorted(k for k in old_at if k not in at)
ws = wb.create_sheet("Retired in r1") if "Retired in r1" not in wb.sheetnames else wb["Retired in r1"]
ws.delete_rows(1, ws.max_row)
ws.append(["Audio Name (no longer used)", "Audio Text", "Replaced by"])
by = {}
for new, old in WAS.items():
    by.setdefault(old.split(" ")[0], []).append(new)
REASON = {"vo_iv_idle_take": "— (the 12 s idle now repeats the step's own line)", "vo_iv_idle_back": "— (the 12 s idle now repeats the step's own line)",
          "vo_g2_back": "— (G2 is now 325 + 218, checked by taking away)", "vo_g2_h2": "— (G2 is now 325 + 218, checked by taking away)",
          "vo_g2_correct": "vo_g1_correct (the same words without a number)"}
for k in retired:
    ws.append([k, old_at[k], ", ".join(by.get(k, [])) or REASON.get(k, "—")])
for col, w in zip("ABC", (34, 90, 46)): ws.column_dimensions[col].width = w

notes = wb["Notes"]
for r in notes.iter_rows(min_row=1):
    if r[0].value == "Lines to record":
        r[1].value = f"{len(to_rec)} (sheet 1). {len(rows) - len(to_rec)} more are already recorded (the same words as in S05, batch 3)."
have = {r[0].value for r in notes.iter_rows(min_row=1)}
if "Revise round 1" not in have:
    notes.append(["Revise round 1", "SME feedback deck (17 pages) + the G2 mock-up. 43 lines are new or reworded (Status says “r1”); "
                  f"{len(retired)} old lines are no longer used (sheet ‘Retired in r1’). Tutorial 1 now opens with Rohan's warehouse; the "
                  "number family is two pages (additions, then subtractions) and comes before the 362 − 145 check; Guided 2 is now "
                  "325 + 218, predicted, then checked by taking away."])
wb.save(XL)
print("rows", len(rows), "to record", len(to_rec), "retired", len(retired), "new/changed", sum(1 for r in rows if "r1:" in str(r[5])))
