# MT03A01_L02_S08 — round 8, part 2: Rohan's art brief in codex.md, and the demo's slip row (2026-12-22)

Source: the user, after round 8: "is the new assets mentioned in the codex.md? as we'll need new character assets / try
again / try again". Codex.md had no Rohan: it still said "P1–P6 have no brief yet" and "No people or characters". "Try again"
is the demo update that had failed (the artifact server could not be reached). Status key: ✅ DONE (proof) · ⚑ FLAGGED-BACK · ⏳ PENDING · N/C

**Result: 2 ✅ · 0 ⚑ · 0 ⏳ — 2 rows.** Every browser test ran muted.

## Checklist

| # | page | change (the user's words) | status | proof |
|---|---|---|---|---|
| C1 | P1–P6 | "is the new assets mentioned in the codex.md? as we'll need new character assets" | ✅ | **codex.md has a new first section, "Round 8: what to make now — Rohan (6 files)".** He moves, so he comes in six parts: `rohan_head`, `rohan_body`, `rohan_arm_back`, `rohan_arm_front`, `rohan_hand` and `rohan_leg` (one leg, used twice). It gives each file's exact size and its pivot pixel, his look, notes part by part, and the guides' key. The page keeps drawing his face, the slip and the receipt, his shadow and the bot. Seven new guides are in `codex_guides/`: one per part at the file's exact size, plus `rohan_rig_guide.png`, the whole boy with every box and pivot. The page uses each part as soon as its file is on disk (tested; see Tests) |
| C2 | the demo | "try again" (hide the six-slip row in the demo as well) | ✅ | The demo artifact "Inverse P1–P6 prototype" is updated (version 1797952445-447e): `#rack{display:none!important}`, and nothing else changed. The session's local copy of the demo matches |

## Card diff (round 8 → round 8, part 2)

**No difference** in card.json. The tag moved from `20261222f3r8a` to `20261222f3r8b`, because app.js changed (see below).
index.html and MT03A01_L02_S08.html are identical (`cmp`).

## Changed beyond the asks

1. **`tools/src_r2/r8_rohan.js`:** Rohan's drawing is split into the same six parts, and each one switches to its picture
   once the file is listed in `ASSET_SIZES` (the lesson's `codexArt`, as for the truck and the backdrop). With no file on
   disk, the drawing is **byte-for-byte the same as before** (checked: the SVG strings are equal). `R8.PARTS` is exported
   for the guide script.
2. **`tools/src_r2/base.js` (`slideArt`):** P1–P6 preload Rohan's pictures, only those that exist. It does nothing today.
3. **New `tools/r2/make_codex_guides_r8.py`** draws the 7 guides from his drawing. `bare` mode saves plain stand-ins for
   testing the hooks.
4. **The rest of codex.md** is brought in line: the title and opening paragraph; the "Style" rule (no characters except
   Rohan's parts); "Don't make these" (his face, the slip and receipt, his shadow, the bot); "How it works"; the `VER`
   example; and a check list for Rohan under "After adding the files". Round 7's heading now says what it covers. Its
   text is unchanged.

## Observations — noticed, NOT changed

1. **The judge buttons' pictures.** P1–P6 now use G4's scale-picture buttons. The page has had hooks for painted ones
   since round 4 (`assets/codex/sb_level.webp` and `sb_tipped.webp`, r4.css), and their old guides are in
   `codex_guides/`. The current codex.md does not list them as something to make. Say if they should be added to the
   brief.
2. **His look is the stand-in's** (a purple T-shirt with a yellow band, navy shorts, short black hair with a curl). The
   brief asks the artist to keep it. If Rohan should look different, change "His look" in codex.md before the art is made.
3. The guides are in `codex_guides/`, which `.vercelignore` keeps out of the deploy, as before.

## Tests (all muted)

| run | what | result |
|---|---|---|
| — | his drawing before and after the split, with no pictures (node) | the SVG strings are identical. With all six files listed: 7 pictures (the leg twice), the shorts' shape left out, the face and the slip still drawn |
| — | hook test: the 6 bare stand-ins saved as test WebP files in `assets/codex/`, rebuilt, P3's arrival captured every 0.5 s, drawn and with the pictures | 9 + 9 frames, 0 errors. The frames match side by side (walking in, the arm held out with the slip at the slot, standing, walking off). In the page: 1 Rohan, 7 pictures loaded, 0 failed requests. **The test files were then deleted and the lesson rebuilt** (ASSET_SIZES back to 257 files, no Rohan file in app.js) |
| g | P1 · right, after the final rebuild | done at 48 s, 0 page errors |

# MT03A01_L02_S08 — round 8: P1–P6 as Rohan's slips at the Scanner bot (2026-12-22)

Source: the user, after playing the P1–P6 demo: "go ahead and add the game in the file, also remove the progress bar". The
demo's design (idea A: the bot checks Rohan's slip, and Rohan walks in) is now in the file for P1–P6. T1–T3 and G1–G4 are
unchanged, except the fix noted under "Changed beyond the asks". Status key: ✅ DONE (proof) · ⚑ FLAGGED-BACK · ⏳ PENDING · N/C

**Result: 2 ✅ · 1 ⚑ · 0 ⏳ — 3 rows.** Shots and logs are in the session's scratchpad (`r8/`), not in the lesson. Every browser test ran muted.

## Checklist

| # | page | change (the user's words) | status | proof |
|---|---|---|---|---|
| C1 | P1–P6 | "go ahead and add the game in the file" | ✅ | **The scale is gone. Each page is now one of Rohan's slips at G4's Scanner bot, in the godown.** Rohan walks in (P3 and P6: runs) and posts his slip into a new slot on the bot's left side. The bot wakes (sparks run from the slot to its lights) and he waves and leaves. The slip shows on the bot's screen as the line reads it, each number with its name (शुरू में / भेजे / बचे). The maths is the same as before: the check line is copied down (a ray from the bot's lens to each number), the sum is typed on File1's keypad beside the bot, and the judge buttons sit under the bot. Then the bot scans while the line says what it found. **P2:** the slip is put right (325 → 315) and scanned again. **P4:** the answer is a glowing chip that goes into the bot. **P5:** the start number sits under a blue water blot, and the sum flies up into it and dries it. At the end, Rohan comes back, the bot prints his receipt, and he cheers (a jump or a sway, taking turns and starting at random, so a replay is not the same). **P6:** a big jump, more confetti, and the bot dances. Rohan is on screen only before and after the maths. Played through on every page, 0 page errors (Tests) |
| C2 | P1–P6 | "also remove the progress bar" | ✅ | The demo's row of six slips (top right) is not in the file. No P page has a progress row: the P code (r2_check.js, r8_rohan.js, r8.css) has no slip row (0 matches for `rack`; the other matches in app.js are T1's shelf of goods). Seen in every P test shot |
| C3 | P1–P6 | (the demo left two choices open, and the user did not pick) | ⚑ | Chosen by default, as in the demo: **the godown backdrop** (as G1–G4), and **G4's scale-picture judge buttons** «बराबर» / «बराबर नहीं». Either can be changed on its own if you prefer the "weigh" wall, or the = / ≠ cards |

## How it works

- **`tools/src_r2/r8_rohan.js` (new):** Rohan, drawn as an SVG (ported from the demo). He walks or runs in and out, holds
  out his slip, waves and cheers, and shows faces for happy, oops (P2) and wet (P5, with drips). It also has the flight of
  the slip into the slot (and of the receipt out of it) and the page-made sounds: steps, the slot, the printer, a drip, and
  the cheer.
- **`r7_bot.js`:** `G.mouth` turns the bot's left ear into a teal slot with a dark slit. `B.gulp()` and `B.slit()` are new.
  G1–G4 do not set it, so their bot is unchanged.
- **`r6_bot.js`:** `R6.bot(…, { lab })` gives the screen room for a name under each number, as P1–P6 have.
- **`r2_kit.js`:** two options that only P1–P6 use. `labsEach` shows a number's name with that number, not all three
  names with the first. `pick(…, { cues })` lights things as the question names them («जोड़», then «शुरू की संख्या»).
- **`r2_check.js`:** `data.rohan` runs the new P flow (`rohanRun`). The bot sits low, with Rohan's place on its left (his
  slip reaches the slot), the keypad on its right (centred on the bot's body), and the answers under it. As before, the
  whole group stays centred, and the bot moves when something comes or goes. The scale's code is still there, but no page
  uses it now.

## Card diff (round 7 part 2 → round 8)

| field | before | now | row |
|---|---|---|---|
| P1–P6 data | `story: true`, `bg: "weigh"` | `bot: true`, `rohan: true`, `bg: "godown"`, `walk` ("run" on P3 and P6), P6 `last: true` | C1 |
| P1–P3, P6 prompt_hi | «… दोनों पलड़े बराबर हैं या नहीं?» | «… दोनों संख्याएँ बराबर हैं या नहीं?» | C1 |
| P4 prompt_hi; P4 labels.R | «… सही बाट चुनिए।»; कुल / रखा / बाकी | «… सही संख्या चुनिए।»; कुल / हटाए / बाकी (the demo's) | C1 |
| P1–P6 audio | 15 lines that named the scale (vo4_*) | 21 new lines (vo8_*); every other line is unchanged | C1 |
| P1–P6 cues | intro = the weights dropping; fix / fit = the scale | intro = each number shown as named; ask (the judge question's words); P2 fix / rescan; P4 copy; P5 fill | C1 |
| assets.audio / audio_text / vo_sync | — | 21 vo8 entries in, 20 vo4 entries out | C1 |
| assets.audio.vo_pt_practice | vo4_pt_practice «… तराज़ू पर पर्चियों की जाँच …» | vo8_pt_practice «… रोहन की पर्चियों की जाँच …» | beyond (1) |

T1–T3, G1–G4 and CEL: **no difference.** The tag moved from `20261222f3r7e` to `20261222f3r8a`. index.html and
MT03A01_L02_S08.html are identical (`cmp`).

## Changed beyond the asks

1. **The practice screen's line** said «तराज़ू पर पर्चियों की जाँच», and there is no scale now. It is re-voiced as «चलिए,
   रोहन की पर्चियों की जाँच करते हैं!» (vo8_pt_practice).
2. **A carry mark lost when a slip is put right (G4 and P2).** The old carry was still fading when the new one was placed,
   so the new one was skipped (G4: no "1" over 215's tens after the fix). It now comes 0.42 s later. Found in P2's test;
   G4 was re-tested.
3. **The VO manifest** (`MT03A01_L02_S08_VO_manifest.xlsx`) is rebuilt by the new `tools/r2/build_vo_manifest_r8.py`:
   134 lines in play order, 21 marked "r8". It also lists round 6's 4 lines (vo6_*), which it had missed. The G1–G4 and
   P1–P6 descriptions are updated. A new sheet, "Retired in r6-r8", lists the 20 lines no longer used. The round-5
   workbook is kept as `_archive_v1/MT03A01_L02_S08_VO_manifest_r5.xlsx`.
4. **The keypad stays File1's** (the lesson's own). It checks the sum as soon as the third digit is typed. The demo's ✓
   button is not used.
5. The judge buttons on P pages fade out at once after the right tap, so the bot does not slide over them.

## EAR-CHECK (please listen before this goes out)

- **21 new voice lines** (Edge hi-IN-SwaraNeural, File2's finish, the same as every other line): vo8_pt_practice,
  vo8_iv_judge_ask, vo8_p1_intro, vo8_p1_end, vo8_p2_intro, vo8_p2_fix, vo8_p2_end, vo8_p3_intro, vo8_p3_end,
  vo8_p4_intro, vo8_p4_copy, vo8_p4_ask, vo8_p4_reveal, vo8_p4_correct, vo8_p4_correct_late, vo8_p4_end, vo8_p5_intro,
  vo8_p5_fill, vo8_p5_end, vo8_p6_intro, vo8_p6_end. Edge refused 6 of them on the first try (a rate limit); they were made
  on the second try, with the same voice and settings.
- **New page-made sounds** (r8_rohan.js): Rohan's soft steps, the slot taking the slip, the receipt printer, P5's drip, and
  the two cheer jingles (P6 has the longer one).

## Observations — noticed, NOT changed

1. **20 clips are on disk but no longer used** (16 vo4 P lines, vo4_iv_scale_ask, vo4_pt_practice, and from before
   vo2_g1/g2/g3_ask, vo2_iv_ask_sum, sfx_celebrate). Like earlier rounds, they were left in `assets/voiceover/`. Say if
   they should be moved out.
2. **The scale's code** (r2_check.js `story` paths, ART4's scale, the `bg_weigh` hook and its codex.md entry) is no longer
   used by any page. It can be removed in a later round. G4 still uses ART4's scale-picture buttons.
3. **The demo artifact still shows the six-slip row.** I tried to hide it there too, but the artifact server could not be
   reached. The file never had the row.
4. **The carry marks stay on the check line** after the sum is typed, as on G4 and in the demo.

## Tests (all muted)

| run | page · mode | result |
|---|---|---|
| a | P1 · right | done at 47 s, 0 page errors. Found the bot sliding over the fading judge buttons |
| b | P2 · wrong (3 wrong sums, 2 wrong buttons), P4 · wrong (3 wrong chips), P5 · 1 wrong sum | done at 102 / 57 / 53 s, 0 page errors. Found P5's blot not showing (a stronger style won), and P2's / G4's lost carry |
| — | P3 · Rohan's arrival, a frame every ~0.3 s | runs in, slip into the slot, the slot glows, lights come on one by one, waves, runs off; his feet on the floor line |
| c | P3, P6 · right | done at 46 / 46 s, 0 page errors; P6 then shows the celebration page |
| d | P2 · right, G4 · wrong (regression), P5 frames | done at 54 / 99 s, 0 page errors; the carry shows after the fix on both; the blue blot shows |
| — | jumping between P pages mid-walk, mid-keypad and mid-cheer (`mountSlide`) | 0 errors; always 1 Rohan and 1 bot on the page |
| — | P1 · right, reduced motion | done at 41 s, 0 page errors |
| f | G3 · wrong (regression) | done at 55 s, 0 page errors (the kit's two new options are not set on G3: unchanged) |

# MT03A01_L02_S08 — round 7, part 2: the bot's screen centred; the godown's backdrop in codex.md (2026-12-22)

Source: the user's message after round 7: "is the new assets required for g1 to g4, and do we need to changes the backgound,
as it looks quite basic, should we change the bg of godown, in t1 and g1 to g4, if yes then add it in the codex.md file / also
in the bot the numbers should be in the center, and if new number arrives then existing numbers will move". G1–G4's bot
screen changed; codex.md and one guide changed. No other page changed. Status key: ✅ DONE (proof) · ⚑ FLAGGED-BACK · ⏳ PENDING · N/C

**Result: 3 ✅ · 0 ⚑ · 0 ⏳ — 3 rows.** Shots and logs in `_review_shots/r7/` (local, not in git). Every browser test ran muted.

## Checklist

| # | page | change (the user's words) | status | proof |
|---|---|---|---|---|
| C1 | G1–G4 | "is the new assets required for g1 to g4" | ✅ (answered) | **No new picture is required.** Every piece is drawn by the page. The bot, the chips, the blocks and the digit cards should stay drawn: they light up, count and move. The truck already uses round 5's Codex cab and wheel. The one place a picture adds something is the backdrop (C2) |
| C2 | T1, G1–G4 | "do we need to changes the backgound, as it looks quite basic, should we change the bg of godown, in t1 and g1 to g4, if yes then add it in the codex.md file" | ✅ | **Yes for G1–G4, and for T1's godown front.** Both are in codex.md's new section, "Round 7: what to make now". #8 `bg_godown` is a new 2666 × 1500 painted room for G1–G4. The page already switches to it once the file exists: tested with a stand-in picture, then removed (sheet_bg_godown_hook_test.png). #1 v2 `t1_godown` is a richer redraw of the front, with the same size, zones and guide. **No for T1's inside:** on screen the rack covers its whole wall, so only its floor shows, and the new backdrop uses that same floor. T1's teaching part, T2 and T3 keep the framed card (File2's way, as picked). New guide `codex_guides/bg_godown_guide.png` (2666 × 1500). It was measured from 348 frames of muted play-throughs of G1–G4: blue is where content sits at some moment (84% of the screen), orange dashed is the two wall strips that stay in view, green is the wall/floor line at file y 1360 |
| C3 | G1–G4 | "also in the bot the numbers should be in the center, and if new number arrives then existing numbers will move" | ✅ | The sentences on the bot's screen are now kept centred. **Across:** the parts shown are centred as one block, so line 2's columns stay under line 1's. **Down:** a line alone sits in the middle, and when line 2 comes, the pair is centred and line 1 slides up to make room. **A new part:** the parts already shown slide over (450 ms, eased), then the new one pops in at its place (200 ms later, so they never overlap). Measured every 0.5 s on all four pages: the shown parts' centre stays within 1 px of the screen's, across and down, at every stage. The «325» card glides from x 314 to x 110 in about 450 ms. sheet_screen_slide.png (the screen every ~110 ms as «− 215» comes), sheet_screen_centred.png, log_r7b_g1–g4.txt |

## How it works (C3)

- `HTOI.hsum`'s show and hide tell their screen when a part comes or goes (`sc._relay`). Only the bot's screen listens, so
  the T and P pages behave exactly as before.
- `R6` re-places both lines and moves their own coordinates at once (`V.X`, the rows' `_y`). A digit copied onto line 2 is
  aimed at where its card will be. G1/G2 also wait for a slide still running before a copy flies (`R6.settled`).
- The slide is a FLIP on `translate`, so the pop-in (opacity and scale) and the scan's marks are untouched.
- `Bd.lines(2)` (G3/G4 already call it before line 2 comes) now moves line 1 up first.

## Card diff (round 7 → round 7 part 2)

**No difference in card.json.** The tag moved `20261222f3r7a` → `20261222f3r7b`, because the r7a build had already been
handed over. index.html and MT03A01_L02_S08.html are identical (`cmp`).

## Changed beyond the asks

- `tools/src_r2/r2_kit.js`: show and hide call the screen's re-placing (only the bot's screen has one).
- `tools/src_r2/r6_bot.js`: the centring (`relayout`, `settled`), `lines(2)`, and the lines placed before the bot rolls in.
- `r2_inv.js` (G1), `r2_add3.js` (G2): their two copies onto line 2 wait for a slide still running.
- **Found in testing and fixed:**
  - G2's two lines sat 12 px low, because the screen kept carry room above line 1 after its marks had gone. The pair is now
    centred as a whole.
  - A new part popped in over the cards still sliding away, so it now comes 200 ms later.
- `codex_guides/bg_godown_guide.png` is new. Round 4's guide with that name was renamed to `bg_godown_r4_guide.png`, and
  codex.md says so. codex.md and codex_guides/ are not in git.

## EAR-CHECK

None: no new sounds.

## Observations — noticed, NOT changed

1. **P1–P6's backdrop is just as basic** (the drawn "weigh" wall and counter). The page has a hook for `bg_weigh.webp`. Say
   if it should get a codex.md entry too.
2. **Picture links carry no version tag**, so after replacing `t1_godown.webp` the browser may show the old one until a
   hard refresh (noted in codex.md).
3. **Each test's last seconds log "connection refused" for files the page preloads** (the landing picture, fonts, block
   pictures). The test's local server shuts down while the page is still preloading. All 9 named files exist on disk.

## Tests (all muted)

| run | code | page · mode | result |
|---|---|---|---|
| 9 | centring, first version | G1, G2, G3, G4 · right | done at 102.3 / 110.8 / 34.6 / 56.4 s, 0 page errors. Found G2's pair 12 px low |
| 10 | + the pair centred | G2 · right, G3 · 3 wrong then right | done at 110.7 / 53.8 s, 0 page errors; centred at every stage |
| — | same | G2 · the «325» card every 40 ms | slides 314 → 110 px in about 450 ms, eased |
| — | stand-in `bg_godown.webp`, then removed | G1 at 1333 × 750 and 1800 × 900 | the picture fills the stage and mirrors past it; removed and rebuilt (`cmp` same) |
| 11 | r7b | G1 · wrong, G2 · right, G3 · wrong, G4 · wrong, P1 · right | done at 119.5 / 111.9 / 54.0 / 97.9 / 46.1 s, 0 page errors. Found the pop-in over the slide |
| — | + 200 ms pop-in (final) | G1 · the screen every ~110 ms | the cards slide first, then «− 215» comes (sheet_screen_slide.png) |
| 12 | final | G1, G3, G4 · right, G2 · wrong | done at 102.3 / 33.7 / 56.7 / 126.5 s, 0 page errors; centred at every stage |

# MT03A01_L02_S08 — round 7: G1–G4 bigger — the Scanner bot, beam rays, glowing chips (2026-12-22)

Source: the user's message after round 6 ("the elements looks too small, specially blocks … we can make it different and
better"), then the picks from the design board: "1) Yes go ahead 2) Scanner bot 3) Beam rays 4) Glowing chip, just make the
small stripe made little smaller so that focus must be on the number not chip". G1–G4 changed. T1–T3 and P1–P6 code is
unchanged. Status key: ✅ DONE (proof) · ⚑ FLAGGED-BACK (done as described, please confirm) · ⏳ PENDING · N/C

**Result: 5 ✅ · 0 ⚑ · 0 ⏳ — 5 rows.** "Shot r7/…" = `_review_shots/r7/` (local, not in git): `sheet_*.png` are contact
sheets and `log_*.txt` the play logs. Every browser test ran muted (`--mute-audio`) and was announced with its estimated time.

## Checklist

| # | page | change (the user's words) | status | proof |
|---|---|---|---|---|
| S1 | G1–G4 | "the elements looks too small, specially blocks, can't u make it little bigger so that max space can be utilized" (pick 1: "Yes go ahead" — the low bot with the bigger table) | ✅ | The bot now lies low and wide at the bottom left, so the table gets the room above and to the right. Measured in muted runs, band closed. G1: hundreds flat 163 × 147 → **207 × 187** px, rod 22 → 28 wide, cube 22 → 28. G2: flat 133 × 120 → **195 × 176**, rod 18 → 26, cube 18 → 26. The bot's digit cards 39 × 50 → **48 × 62** (G1, G2, G4) and 43 × 55 → **63 × 81** on G3, File2's own size. log_g1.txt, log_g2.txt; sheet_g1_end.png, sheet_g2.png |
| S2 | G1–G4 | "ca we use different design of bot as this one has already used in previous file, and we can make it better" (pick 2: "Scanner bot") | ✅ | A new bot drawn in code (`R7.bot`). Its wide body is a glass screen on two hover pads; on top sit a dome with a dark visor and one round lens, an antenna bulb, 3 charge lights and a card slot. The screen holds the two sentences. It hovers in from the left dark, and wakes when the right chip goes in: the lights fill one by one, then the lens, the bulb and the pads glow and it hops. File2's bot is no longer used on any page. sheet_g1_end.png, sheet_truck.png |
| S3 | G1–G4 | "we can also try rays beem scanning of bot, whichever looks better" (pick 3: "Beam rays") | ✅ | The scan (`R6.scan`). Ones, then tens, then hundreds: the lens fires a ray to the two digits of that place (the start and the check's answer). They lock cyan, then turn green if they match or amber if not. If all three match, the pads flare, it hops, and a ring and sparkles come off the lens; if not, the visor flickers amber and the bot dips and shakes (no red). It now runs **while the line says the number** (timed to the word). G3: rays at 28.49 / 28.99 / 29.49 s, against the line ending at about 29.65 s. G4: the first scan finds the tens amber; after the fix to 215, the re-scan at «जाँच भी» is all green. sheet_scan_final.png (all four pages), log_g3d3.txt, log_g4d.txt |
| S4 | G1–G4 | "also change the dersign of option, on option card the number should be bigger just like file2 … its not necessary to use the same battery concept as file2, we can make it different and better" (pick 4: "Glowing chip") | ✅ | Glowing chips: a dark navy chip with a teal glowing edge, a light face, and the number in big place-coloured digits. **62 px digits** on G1, G2 and G4 (they were 34 px; File2 uses 56 px), chip 150 × 124. G3's sums are 52 px, chip 302 × 124. File2's logic is unchanged (wiggle on a wrong tap, the help ladder, and on the 3rd wrong the right chip glows, the others fade and the hand points at it). The right chip flies into the bot's slot. sheet_g1g2_wrong.png, sheet_g1g2_lock.png, sheet_g3_wrong.png, sheet_g4_wrong.png |
| S5 | G1–G4 | "just make the small stripe made little smaller so that focus must be on the number not chip" | ✅ | The gold pin stripe is now 56 × 5 px, centred under the number. On the board it ran the chip's width less 44 px (106 px on a 150 px chip) and was 11 px high. The light face grew down to 17 px from the chip's foot (26 on the board), so the number has more room. Same sheets as S4 |

## How I read the points (decisions — each can be undone on its own)

1. **The bot is its own screen.** The sentences live on the bot's glass body; there is no separate dark scan screen any more.
   The scan happens on the same digit cards the child has been reading.
2. **The scan is timed into the voice line that says the number** (G1/G2 «… चार सौ सैंतीस!», G3 «छह सौ चौदह», G4 «जाँच भी …»),
   using the same word timings that light a number while it is said. In round 6 it ran after the line. No voice changed.
3. **While the bot scans, its rays do the lighting.** The yellow "being said" glow is held back on the bot's screen for that
   moment, so a card never shows yellow, cyan and green at once. Highlight-in-sync still holds; nothing stays lit at the end.
4. **The chips carry bare place-coloured digits**, as on the board you picked. The bot's screen keeps File2-style digit cards.
5. **G4's judge (बराबर / बराबर नहीं)** keeps the two sentences on the screen. Its hint now lights one place at a time with a soft
   ray (4 and 4, then 5 and 6, then 2 and 2). The scan still comes only after the child answers.
6. **P1–P6 keep their round-6 look** (bare digits, the scale, no bot). The bot and chips stay behind `data.bot` / the G pages.

## Card diff (round 6 → round 7)

**No difference in card.json.** No text, option, number, cue or voice line changed. Proof: the card's build reads
`tools/r2/vo_r2.json` (last changed 15:36 IST) and `vo_words_r2.json` (15:42), both before this round began (16:57). Its build
script's only edit this round is the tag (`sed`, recorded in the session). The tag goes only into the page's two asset links:
`20261222f3r6d` → `20261222f3r7a`. index.html and MT03A01_L02_S08.html are identical (`cmp`).

## Changed beyond the asks

- `tools/src_r2/r7_bot.js` (new, `R7`): the Scanner bot (drawing, hover pads, lens, lights, slot, its sounds), the rays and the
  chips. `tools/src_r2/r7.css` (new): their look, plus a reduced-motion block. Both are added to `install.py`.
- `tools/src_r2/r6_bot.js` rewritten on top of R7, keeping its calls: the low-bot layout plan, the roll-in, the scan with rays,
  the G4 hint and the chip row. Round 6's power cells, the dark scan screen and its `view` / `viewIn` / `cell` are gone.
- `tools/src_r2/r6.css` trimmed to G4's dashed «?» cards; the rest (the dark screen, the cells) went with them.
- `r2_inv.js` (G1), `r2_add3.js` (G2), `r2_check.js` (G3/G4): the new bot size, 62 px chips (52 on G3), and the scan moved
  into the voice line. G4's judge no longer switches the screen.
- **Found in testing and fixed:**
  - The scan and the voice's yellow glow lit cards at the same moment (decision 3).
  - G3's answer blinked out mid-scan twice. A safety re-set of the answer replayed its pop-in, so it now runs only if a digit
    is missing. A card's pop-in, held back by the voice's glow, also replayed when the glow ended; the scan now drops it.
    Every scan sample since then is at full opacity: log_g3d3.txt and log_g1d / g2d / g4d.txt. Before: sheet_g3_scan_blink_before_fix.png.
  - The happy hop lifted the bot over the table's edge, so it was lowered from 18 to 10 px.
  - G4's hint lit two places at once, so it is now one at a time (sheet_g4_hint_pairs.png).

## EAR-CHECK (please listen before this goes out)

- **Code-made sounds (new this round):**
  - the hover hum as the bot comes in;
  - three rising blips as it starts to scan;
  - a ray "zap" per place, higher each time;
  - a bright two-note ding for a match and a low buzz for no match;
  - a 4-note rising chime when all match;
  - the «oops» boing with a low buzz;
  - the slot's clunk and "read" chirp as the chip goes in;
  - a note per charge light.
- **From the kit, as before:** tt_tray_fly (the chip flying in) and tt_machine_happy (the bot waking).
- Round 6's laser sweep, motor, lock beeps and the File2 bot's sounds are no longer played on G1–G4.

## Observations — noticed, NOT changed

1. **G4's corrected 215 keeps a pale-green "fixed" look until the page ends.** This is round 6's rule (inv_base.css line 107).
   Say if it should fade after the re-scan.
2. **A card's pop-in can replay when the voice's glow on it ends.** This happens if the number was set while the glow held its
   animation. I fixed it only on the bot's screen during a scan, and did not see it anywhere else in these runs.
3. **Round 6's observations 1, 3 and 4 still stand:**
   - P1–P6 have bare digits and no bot.
   - The 4 old vo2 ask clips are unused.
   - The horn's "OscillatorType" warning is still logged.
4. **File2's bot code (`HTOS.bot`) is no longer called by any page.** It stays in File3's copy of the engine, untouched.
5. **T2 and T3 were not re-run this round.** Their code is unchanged and the new CSS is scoped to the bot and chips; T1 was re-run.

## Tests (all muted; every run was on tag r7a, with the fixes listed up to that run)

| run | code | page · mode | result |
|---|---|---|---|
| 1 | bot, chips, rays | G1 · right, G2 · right (with sizes) | page done at 102 / 111 s, 0 page errors (log_g1.txt, log_g2.txt). Sizes in S1 |
| 2 | + hop 10 px | G3 · right, G4 · right (ray timing) | G3 done at 33.8 s, G4 done; 0 page errors. Found the yellow / cyan / green clash |
| 3 | + yellow held back | G3 · 3 wrong then right, G4 · 3 wrong, 2 wrong judges, then right | done at 55 / 97 s, 0 page errors (log_g3w.txt, log_g4w.txt). Found G3's blink and G4's two-pair hint |
| 4 | + one pair at a time | G1 · 3 wrong then right, G2 · 3 wrong then right, P2 · right | done at 119.0 / 126.0 / 43.4 s, 0 page errors (log_g1w, g2w, p2) |
| 5 | same | G3 · right, card opacity logged during the scan | traced the first blink to the answer's re-set |
| 6 | + re-set only if missing | G3 · right, G4 · wrong, T1 · right, P1 · wrong | done at 34.4 / 97 / 90.8 / 85.0 s, 0 page errors. Found the "6" blink (held-back pop-in) |
| 7 | + pop-in dropped (final) | G1, G2, G3 · right, card opacity logged | done at 101.5 / 110.1 / 34.1 s, 0 page errors; no card below full opacity in any scan sample |
| 8 | final | G4 · right (opacity logged), P3, P4, P5, P6 · right | done at 56.9 / 40.3 / 33.8 / 44.1 / 43.1 s, 0 page errors; G4's 10 scan samples all at full opacity |
| card | final | card.json, the build's inputs | no difference (Card diff) |

# MT03A01_L02_S08 — round 6: G1–G4 hybrid — Rohan's godown + the checking bot (2026-12-22)

Source: the user's pasted message after the G1–G4 prototype ("We need to try hybrid approach … will have better design for
option"), with "go ahead and apply the above in the file not in demo". G1–G4 changed. So did two shared things the message
asks for on every page from G1 on: the options' wrong tap and the block pulse. T1–T3 code is unchanged. P1–P6 keep their scale
and bare digits: the bot is switched on per page by `data.bot`. Status key: ✅ DONE (proof) · ⚑ FLAGGED-BACK (done as
described, please confirm) · ⏳ PENDING · N/C

**Result: 7 ✅ · 2 ⚑ · 0 ⏳ — 9 rows.** "Shot r6/…" = `_review_shots/r6/` (local, not in git). `g1_*`, `g2_*`, `g3_*`, `g4_*`
are each page played as a child (a shot every 4 s), `sheet_*.png` are contact sheets, and `log_*.txt` are the play logs. Every
browser test ran muted (`--mute-audio`) and was announced with its estimated time.

## Checklist

| # | page | change (the user's words) | status | proof |
|---|---|---|---|---|
| H1 | G1–P6 | "we can use full screen from g1 to the last page as only teaching part (t1 to t3) we had restriction to use rectangular area" | ✅ | G1–P6 already used the full 1333 × 750 stage; only T1–T3 sit in the framed card. G1–G4's new layout fills it: the table runs from Swiftie's circle to the right edge, and the bot stands on the floor at the bottom left with its wheels at the stage's foot. Shot r6/sheet_g1a.png |
| H2 | G1–P6 | "just at top we would have same instruction panel that we used in my file1 and file2, and it can be open and close as per need" | ✅ | The File1/File2 band. Every page opens with it open, showing the instruction; it closes into Swiftie's circle only when the next step needs the room. G1/G2: the table is smaller under the open band and grows when it closes (g1_008 → g1_016). G3: everything fits under the open band, so it stays open (sheet_g3.png). G4: it closes for the judge (g4_032). The speaker button replays the line |
| H3 | G1–P6 | "also the option's logic will be same as file1 and 2" | ✅ | `HTOI.pick` drives every option row from G1 to P6, and it now works like File2's `K.mcq`. A wrong card wiggles with the wrong sound and **no amber**; the amber flash is gone. The help ladder stays: 1st wrong gives hint 1, 2nd gives hint 2, 3rd makes the right card glow while the others fade and the hand points at it (the child still taps it). When idle, the cards pulse at 7 s and the question repeats at 12 s. The order changes on every visit. The cards come in one by one at «सही …». G1 with 3 wrong taps: sheet_g1_taps.png (the bot's «oops», no amber) and g1_068 (the lock with the hand). P1: sheet_p1b.png |
| H4 | G1, G2 | "when we have to tap on blocks the blocks should pulse, just like file1 and 2, not the entire column will pulse" | ✅ | File2's `T.only`: in a take-away, only the blocks still to take pulse, one fewer after each tap. Pulse log (log_pulse_g1.txt, log_pulse_g2.txt: before every tap, pulsing blocks / blocks left in that column). G1: cubes 5/7, 4/6, 3/5, 2/4, 1/3; rods 1/3; flats 2/4, 1/3. G2: cubes 8/13 … 1/6; open a ten 1 rod of 4; rods 1/3; flats 2/5, 1/4. G2's make-a-ten (unchanged): File2's dashed ring marks the 10 cubes, and only those 10 pulse when idle. Put-back taps pulse only the grey blocks (as before). The idle cue and the hand follow the same blocks |
| H5 | G1–G4 | "also we can choose godown and checking robot, skipping the third option, scene will be the same roahn's godown" | ✅ | Ideas A (godown) and B (robot) together; C (the lock) is not used. The godown background stays on G1–G4. G1 and G2 keep the truck's story trips (it takes or brings the boxes). The paper card is gone and its two sentences are now on the bot's screen. Sheets r6/sheet_g1a–b, sheet_g2a–c, sheet_g3, sheet_g4 |
| H6 | G1–G4 | "the bot will come from left and if space allow the bot will remain on the screen and interaction will happen" | ✅ | File2's checking bot rolls in from beyond the left edge on turning wheels (a motor hum, a small overshoot) at the start of each page. It arrives with an empty battery and shut eyes, and stays for the whole page. G1/G2: bottom left on the floor, the table above it, the truck (now as big as its spot, about 535 px: g1b_039) and the answers to its right. G3/G4 have no table, so the bot is in the middle at 1.1 × size with the answers under it. The sentences build on its screen as the voice reads them (G1, G2) or are already there (G3, G4: the subtraction is solved). The right answer goes into its head slot, breaks inside and charges it: the battery fills, the eyes open, the antenna lights and it hops (g1_068 → g1_072 → g1_080). A wrong answer gets its «oops»: dizzy eyes, a shake, a boing (sheet_g1_taps.png) |
| H7 | G1–G4 | "and at last the bot will scan, the scanning will have some cool animation and sfx that will make the file next level without affecting teaching" | ⚑ | The scan (`R6.scan`). The screen turns into a dark display showing «शुरू» (the start number) over «जाँच» (the check's answer), digit over digit. The bot's eyes become a cyan visor and its antenna blinks (three rising blips). A laser sweeps down and back up (a filtered sweep). Then इकाई, दहाई, सैकड़ा in turn: both digits are locked in a cyan ring, a beam joins them, a rising beep plays, and they turn green (equal) or amber (not). All equal: a green flash, a ring, glowing wheels, a hop and a chime. Not equal (G4): the screen turns amber and the bot does its «oops». It runs where each page already compares: G1 before «फिर से चार सौ सैंतीस!» (g1_112–116); G2 before «बचे तीन सौ पच्चीस…» (sheet_g2c: g2_104 → g2_108 → g2_112); G3 before «शाबाश! शुरू वाली संख्या मिल गई» (sheet_g3_scan.png). G4 scans after the child's judge, finding the tens differ (g4_040), then quickly again as «…और अब जाँच भी मिल गई» says the slip is put right, this time green (g4_052). Then the screen returns to the sentences with nothing lit (g4_056, sheet_g1_end.png). **Please confirm:** the scan lights digits green / amber for about 4 s with no voice; the rule so far is that a number lights only while it is said |
| H8 | G1–G4 | "will have better design for option" | ✅ | The prototype's cartridges, as power cells: a blue cell with a terminal nub, the number in File2's digit cards in a white window, and a yellow charge strip. G3's cells hold a sum (two numbers and +). The right one turns green as it goes into the bot. sheet_g1_taps.png, g1_068, sheet_g3_cells.png (G3's sums; a wrong tap gets the «oops», the 3rd wrong locks: the right cell glows with the hand) |
| H9 | G1–G4 | (follows from H8) the questions said «सही पार्सल चुनिए» | ⚑ | The parcels are gone, so 4 lines were re-voiced in the SME's own words: vo6_g1_ask, vo6_g2_ask, vo6_iv_ask_sum (G4) «… सही संख्या चुनिए।», and vo6_g3_ask «इसकी जाँच किस जोड़ से करेंगे? सही जोड़ चुनिए।». The rest of each line is unchanged. Please listen (EAR-CHECK) |

## How I read the points (decisions — each can be undone on its own)

1. **The bot holds the sentences.** In the prototype the robot showed only the match. Here it is on screen all page, so its
   screen does the card's job (the two sentences), and the scan is a mode of that same screen. Nothing else on the page
   carries numbers.
2. **The truck stays only where the story needs it** (G1: takes the 215 boxes and brings them back; G2: brings the 218 and
   takes them back). It no longer carries a card. G3/G4 had a truck only to bring the card, so they have none now.
3. **The answer cards are the prototype's blue cartridges** (the design you saw in idea B), not File2's pale battery
   picture. Putting the number in digit cards keeps "numbers in cards".
4. **G1–G4's numbers are File2's digit cards** (the scene carries the T pages' `.r5c` look). P1–P6 keep their bare digits.
5. **G4 keeps the round-4 judge buttons** (level scale «बराबर» / tipped scale «बराबर नहीं»). While the child judges, the bot's
   screen shows «शुरू 452 / जाँच 462» with no colours. The scan comes only after the child answers, so it never gives the
   answer away. Hint 1 lights each pair in turn; hint 2's «दहाई के अंक अलग हैं» marks the tens amber only while it is said.
6. **The bot stays at the end** (File2's bot drives off). You said it should stay if there is room.
7. **No new voice for the bot.** It arrives and scans with sound effects only. The only voice changes are the 4 lines in H9.

## Card diff (round 5 → round 6), every change mapped

Proof: the round-5 card was rebuilt from the build script with this round's edit undone (the edit is recorded in the session),
then compared field by field with the new card.json: **31 differences, all below.**

| field | before | after | row |
|---|---|---|---|
| G1, G2, G3 audio.ask | vo2_g1_ask, vo2_g2_ask, vo2_g3_ask | vo6_g1_ask, vo6_g2_ask, vo6_g3_ask | H9 |
| G4 audio.ask | vo2_iv_ask_sum | vo6_iv_ask_sum | H9 |
| assets.audio / audio_text / vo_sync (4 × 3 entries out, 4 × 3 in) | the 4 vo2 lines | the 4 vo6 lines (the same words, «सही संख्या/जोड़ चुनिए»; the number lit in step with the voice moved with them) | H9 |
| G3, G4 data.bot | — | true | H5–H7 (switches the bot on for these two; P1–P6 share the module) |
| G4 data.cues.match | — | 0.815 («जाँच भी» in vo2_g4_end) | H7 (the quick re-scan) |

No other text, option, number or cue changed, and no T or P page changed. The page's build tag went from `20261222f3r5d` to
`20261222f3r6d`. index.html and MT03A01_L02_S08.html are identical (`cmp`).

## Changed beyond the asks

- `tools/src_r2/r6_bot.js` (new, `R6`): the bot with the sentences on its screen, its roll-in, the power cells, feeding and
  charging, the digits flying out (G4), the scan and its sounds, and the G1/G2 layout plan. `tools/src_r2/r6.css` (new):
  the scan screen, the cells and the bot's scan look. Both are added to `install.py`.
- `r2_inv.js` (G1's guided part), `r2_add3.js` (G2) and `r2_check.js` (G3/G4, behind `data.bot`): the bot replaces the
  card and its truck delivery, the power cells replace the parcels, and the scan is added.
- `r2_kit.js`: `HTOI.pick` (no amber, on every page G1–P6) and `HTOI.tapBlocks` (only the blocks to take pulse; used by G1
  and G2).
- **Found in testing and fixed:** G4's sum still to come showed one bare «?», because the card look removed the box's dashed
  border. It now shows File2's three dashed «?» digit cards, as G1/G2 do (r6.css, bot pages only). Shot sheet_g4_cards.png.
- **T1 now shows the 7 Codex pictures** that arrived in `assets/codex/`: t1_sky, t1_hills, t1_road, t1_godown, t1_inside,
  truck_cab_blue and truck_wheel, all dated 14:02 today. The rebuild lists them and T1's picture hooks use any listed
  picture; T1's code was not changed for them. Seen in a muted T1 run: sheet_t1.png (the sky and hills, the road, the godown
  with its «गोदाम» sign, the shelves inside, the blue-cab truck). `assets/codex/` is new to git (untracked).
- `tools/r2/vo_r2.json`: 4 lines added. `assets/voiceover/`: 4 clips added (vo6_*). The 4 old clips stay on disk, unused.

## EAR-CHECK (please listen before this goes out)

- **4 new voice lines** (the same Edge Swara stand-in voice as every line): vo6_g1_ask, vo6_g2_ask, vo6_g3_ask, vo6_iv_ask_sum.
- **Code-made sounds (R6)**: the bot's motor as it rolls in, the scan-mode blips, the laser sweep, the rising lock beep per
  place, the equal tick and the not-equal buzz, and the match arpeggio (with the kit's tt_machine_happy).
- **The bot's own sounds from File2's engine**: the battery going in (tt_tray_fly and a clunk), the crack and tinkle, the
  charge notes, the «oops» boing and the wheel-glow chime.

## Observations — noticed, NOT changed

1. **P1–P6 still use bare digits, the scale and no bot.** The message's other points (full screen, the band, the options'
   logic) already hold there. Say if they should get the bot and digit cards too.
2. **G2's right side is empty for most of the page.** The truck leaves after it delivers, and the table cannot grow there
   because its height is set by the room above the bot.
3. **The 4 old clips** (vo2_g1_ask, vo2_g2_ask, vo2_g3_ask, vo2_iv_ask_sum) are no longer used and can go to `_archive_v1/`.
4. **The horn warning is still there.** The horn's settings have been passed in the wrong order since round 2, which logs
   "OscillatorType" warnings.
5. **File2's battery pictures** (`vb_cell.webp`, `vb_cell_ok.webp`) are not used; the cells are drawn in code. Codex art for
   the cells or the bot could come later, as in File2.

## Tests (all muted; the build tag each ran on)

| run | build | page · mode | result |
|---|---|---|---|
| 1 | r6a | G3 · 3 wrong, then right | page done at 162 s. Showed the sentences piling up in the top-left corner of the bot's screen → fixed in r6b (the screen's parts are placed absolutely) |
| 1 | r6a | G1, G2, G4 | timed out: 4 browsers at once overloaded the laptop. Re-run 2 at a time |
| 2 | r6b | G1 · 3 wrong, then right | page done at 124.4 s, 0 page errors (log_g1_wrong.txt). The truck was too small (about 200 px) → fixed in r6c |
| 2 | r6b | G4 · right | page done at 63.9 s, 0 page errors (log_g4.txt) |
| 3 | r6c | G2 · right | page done at 116.3 s, 0 page errors (log_g2.txt) |
| 3 | r6c | G3 · right | page done at 39.6 s, 0 page errors (log_g3.txt) |
| 4 | r6c | G1 (first 40 s) · P1 (3 wrong, then right) · T1 (first 24 s) | 0 page errors each. P1 page done at 84.6 s (log_p1.txt) |
| 5 | r6d | G4 (first 34 s) | the dashed «?» cards. 0 page errors (log_g4b.txt) |
| 6 | r6d | G1 · right, G2 · right (first 100 s) | the pulse log (H4). G1 page done at 107.5 s. 0 page errors |
| 7 | r6d | P2 · right, P3 · 2 wrong then right, P4 (fact) · right, P5 (start) · wrong, P6 · right | page done at 42.9 / 87.5 / 33.3 / 76.0 / 41.5 s, 0 page errors each (log_p2–p6.txt) |
| 8 | r6d | G3 · 3 wrong, then right (first 45 s) | the cells and the lock (H8). 0 page errors (log_g3b.txt) |
| card | r6d | card.json vs the rebuilt round-5 card | 31 differences, all mapped (Card diff) |

# MT03A01_L02_S08 — round 5, part 3: the "moved up" bug, the godown from the user's drawing, codex.md (2026-12-22)

Source: the user's message after part 2, with a hand drawing attached. The drawing shows a plain truck on the ground at the
left, and on the right a big plain rectangle (the godown) with a flat top and a narrow, tall door at its bottom-left corner.
Only T1's code, the shared scene placement (the bug fix) and codex.md changed. Status key: ✅ DONE (proof) · ⚑ FLAGGED-BACK
(done as described, please confirm) · ⏳ PENDING · N/C

**Result: 4 ✅ · 1 ⚑ · 0 ⏳ — 5 rows.** "Shot r5c/…" = `_review_shots/r5c/` (local, not in git): `q/q*.jpg` = the first 16 s
of T1 every 0.3 s, `full/s0_*` = all of T1 every 3 s, `sheet_*.png` = contact sheets. Every browser test ran muted
(`--mute-audio`) and was announced with its estimated time.

## Checklist

| # | ask | change (the user's words) | status | proof |
|---|---|---|---|---|
| B1 | bug | "sometimes the images/tables or elements getting outside of the main rectangular area, feeling like they are moved up, but its fixed once I refresh the page, I think its bug so we need to fix it asap" | ✅ | **Cause:** on every page the scene's offset was measured on the screen 0, 120, 450 and 900 ms after it opened. When the page's slide-in (16 px up, 0.34 s) was still running at that moment, for example in a busy or background tab, the measure took the animation's offset for a layout error. It then moved the whole scene by about 11 px left and 22 px up, until a refresh. **Fix:** `HTO.scene` (`tools/src_r2/base.js`) now works the offset out from the layout, which an animation can't change. The screen measure stays only as a fallback. **Proof:** a muted test holds the slide-in for 1.5 s, then reads the scene's offset. Before the fix: x −10.6, y −22.2. After: x 0.0, y 0.0 on slides 0, 1, 2, 3, 4 and 7, both normal and held, and again on 0–2 after this part's last build. |
| B2 | T1 | "I want the factory structure something like this uploaded refrence hand drawn" | ✅ | T1's outside is now the drawing. The truck stands on the road at the left, clear of Swiftie's corner. On the right is a tall plain godown with a flat roof edge, running out past the card's right edge. Its narrow, tall door (131 × 351 px) is at the bottom-left corner, flush with its left wall. Only the «गोदाम» sign is on the wall; the old gable roof and window are gone. Shot r5c/q/q023.jpg. |
| B3 | T1 | "the truck will go inside the factory if needed use parallax effect" | ✅ | **The way in, with parallax:** the outside is four layers (sky, hills, road with the godown). As the truck comes in, the camera follows it: the sky slides 18 px, the hills 50 px, the road and godown 120 px, so the near things move most. The truck honks, then drives in through the door: inside the doorway a shade darkens it, and it disappears behind the wall to the right of the door. Then the camera zooms in through the door at three speeds (the godown to 9×, the hills to 1.6×, the sky to 1.25×) and the outside fades. Inside, the room comes up in depth too: the back wall settles least, the rack and goods more, the truck most. Shots r5c/q/q009–q034 and sheet_q1.png. |
| B4 | T1 | "also the truck inside the factory feels small" | ✅ | The parked truck inside is now 560 × 270 px, up from 380 × 187: about twice the area. It stands in front of the rack's foot at the right (x 693–1253, y 412–682). It clears the blocks (the rods end at y 408) and the 245 label, which stands to its left. The 123 on its side is in cards of 80 px, up from 62. It still fades out as the table wipes in. Shots r5c/full/s0_005–s0_013 and sheet_b.png. |
| B5 | codex.md | "remove everything from codex.md and put only instruction/prompt for t1 to t3 assets" | ⚑ | codex.md now covers only T1–T3: **7 pictures, all for T1** (the godown front, road, hills, sky, the godown's inside wall and floor, the truck's cab and wheel). Each has its exact file size, its box, its zones, a prompt and a guide in `codex_guides/<name>_guide.png`. It says plainly that **T2 and T3 need no pictures**. The goods on the rack (heaps, bundles, boxes) and the rack stay code-drawn, as in round 4, because a painted heap can't be trusted to show exactly 100 boxes (decision 3). **The hooks were tested:** a tinted copy of each stand-in was saved under all 7 names in a scratch copy (not the project), and T1 was played muted. All 7 landed in place: the godown's door stayed a cut-out, the truck went behind the wall, the inside's floor line met the rack's legs, the cab and wheels were swapped. `assets/codex/` in the project is still empty. The round-4 brief is kept as `_archive_v1/codex_r4.md`. |

## How I read the points (decisions — each can be undone on its own)

1. **The door stays narrow, as drawn** (about a fifth of the building's width, two-thirds of its height). The truck, wider
   than the door, goes in sideways and passes behind the wall. A shade in the doorway darkens it as it enters, in place of
   the part-2 trick of darkening the whole truck.
2. **The camera starts a little to the left and comes to rest on the drawing's view** as the truck arrives, so the first
   and last frames of the outside are the drawing itself.
3. **codex.md has no goods pictures.** A goods hook was wired, then taken out: the round-4 rule stands (exact counts of
   100 and 10, and each piece drawn in its block's box).
4. **The pictures' names are T1's own** (`t1_sky`, `t1_hills`, `t1_road`, `t1_godown`, `t1_inside`), so they can't clash
   with G1–P6's art later. The truck's cab and wheel keep their round-4 names, because the same truck is drawn on other pages.

## Card diff (round 5 part 2 → part 3)

Only the version: 20261222f3r5b → 20261222f3r5c (`tools/r2/build_card_r2.py`). No text, cue or audio changed.
index.html and MT03A01_L02_S08.html are identical (`cmp`).

## Changed beyond the asks

- `tools/src_r2/r5_tut.js`: a new `R5ART` block holds T1's drawings (sky, hills, road, godown, the dark doorway, the
  inside, the rack) and each one's picture hook (`R5ART.piece`). The story's outside now uses three parallax layers, the inside
  has three depth layers, and the truck inside is bigger. The unused `svg()` helper is gone.
- `tools/src_r2/base.js`: `HTO.scene` (row B1).
- Backup of part 2's `base.js` and `r5_tut.js`: `_archive_v1/r5b_snapshot/`.
- `tools/r2/make_codex_guides_r5.py` (new): draws the 7 guides at file size, muted, about 20 s. `bare` saves plain
  stand-ins for hook tests. Running it overwrote the round-4 `truck_cab_blue_guide.png` and `truck_wheel_guide.png` with
  the new sizes (264 × 310 and 116 × 116). The round-4 tool can still redraw the old ones.
- `codex_guides/`: + `t1_sky`, `t1_hills`, `t1_road`, `t1_godown`, `t1_inside` guides.

## Observations — noticed, NOT changed

1. **The old round-4 guides are still in `codex_guides/`** (bg_*, scale_*, parcel*, lane_*, card_paper, weight, sb_*,
   truck_cab_orange). codex.md says they aren't part of this brief. They can go to `_archive_v1/` if you like.
2. **The inside wall picture will hardly show:** the rack covers almost all of the back wall in T1, so mainly its floor is
   seen. It is still listed because the floor band (about a third of the card) is in view for the whole story.
3. **The horn warning from part 2 is still there** (the horn's settings are passed in the wrong order since round 2):
   4 "OscillatorType" warnings in a T1 run.
4. **The truck still passes behind Swiftie for a moment** as it enters from the card's left edge. It now stops clear of
   Swiftie's corner (x 232).

## Tests (all muted)

| test | result |
|---|---|
| T1, the first 16 s, a shot every 0.3 s | the pan, honk, drive-in, shade, zoom and inside all seen; 0 page errors |
| T1, whole page, a shot every 3 s | → active at 93.3 s (part 2: 93.8 s); 0 page errors; nothing lit at the end |
| the bug test (slide-in held 1.5 s), slides 0–2 | x 0.0, y 0.0, normal and held |
| the hook test (7 tinted pictures, scratch copy) | all 7 in place; 0 page errors |

- The only warnings were the image preload notice (10) and the horn's (4), both seen before this part.
- T2 and G1–P6 code is unchanged, apart from the shared `HTO.scene` fix that the bug test covered.

# MT03A01_L02_S08 — round 5, part 2: the user's 4 points on T1–T3 (2026-12-22)

Source: the user's message after round 5 part 1 (four points on T1, T2, T3 and sound). Only T1, T2 and T3 changed; G1–G4 and
P1–P6 are untouched (card diff below). Status key: ✅ DONE (proof) · ⚑ FLAGGED-BACK (done as described, please confirm) ·
⏳ PENDING · N/C

**Result: 6 ✅ · 3 ⚑ · 0 ⏳ — 9 rows.** "Shot r5b/…" = `_review_shots/r5b/` (local, not in git): `s0_*` = T1, `s1_*` = T2,
`s2_*` = T3, plus `sheet_T1_a.png`, `sheet_T1_b.png`, `sheet_T2.png`, `sheet_T3.png`. "Lit log" = a muted run that read the page
every 0.15 s and logged what was lit, and when. Every browser test ran muted (`--mute-audio`) and was announced with its
estimated time.

## Checklist

| # | point | change (the user's words) | status | proof |
|---|---|---|---|---|
| 1a | T1 | "half of the godam is visible on the right side and the truck will come from the left and enter inside the godam and we'll enter inside the godam" | ✅ | T1 opens outside. The left half of the godown stands on the right of the card; its roof runs out of the card's top-right corner. The truck drives in from the left on "देखिए, उसका ट्रक आ गया!", stops at the door and honks. Then it drives in through the big open door: the wall round the door hides its front, and the doorway's shade darkens it. The picture then zooms in through the doorway and we are inside. Shots r5b/s0_001–s0_005. |
| 1b | T1 | "think of how we can show the godam without confusing and overwhelming the user" | ✅ | Outside: only the sky, the road, the godown's half with ONE big door, the «गोदाम» sign and one window. No goods outside. Inside: one back wall, the floor, ONE rack holding the stock, the 245 cards and the parked truck. The rack takes the table's exact place and size, so the eye never has to move. Shots r5b/s0_001, s0_005. |
| 1c | T1 | "at last when VO says "bache me...." then highlight the number so that user now how does things happen here" | ✅ | T1's last line "… बचे हुए में घटाए हुए जोड़ें, तो शुरू वाली संख्या मिलती है।" lights each number in BOTH lines while it is said. "बचे हुए": 122. "घटाए हुए": 123. "शुरू वाली संख्या": 245 (line 1's first, line 2's answer). Each goes off when the next comes; when the line ends nothing is lit. Lit log: 122 at 120.8 s, 123 at 121.5 s, 245 from 123.3 s to 126.7 s, then nothing lit, also when → is active. Shots r5b/s0_047–s0_050. |
| 1d | T1 | "after showing the table we're not showing truck so we can remove truck related VO" | ✅ | The four truck lines after the story are replaced by the SME deck's own lines (slide 3). Step 3 intro: "ये दो सौ पैंतालीस ब्लॉक्स हैं। इनमें से एक सौ तेईस ब्लॉक्स हटाते हैं।" Step 5 left: "बचे एक सौ बाईस।" Step 6 predict: "अब सोचिए, हटाए हुए एक सौ तेईस अगर वापस रख दें, तो कितने हो जाएँगे?" Step 7 back: "चलिए, वापस रखकर देखते हैं। बचे हुए एक सौ बाईस में, हटाए हुए एक सौ तेईस जोड़ते हैं।" The two story lines (truck on screen) are kept. No line after the story names the truck. |
| 1e | T1 | "can't we show something inside the godam that will later transform into table" | ✅ | Inside, a wooden rack holds the stock: 2 heaps of 100 boxes, 4 bundles of 10, 5 boxes. Each piece stands in the exact place and size of its block. On "चलिए, इन बॉक्स को ब्लॉक्स से समझते हैं" the rack turns into the place-value table: a bright sweep runs across it, its blank plates become «सैकड़ा / दहाई / इकाई», and the room and truck fade. Then, as each kind is named, its goods turn into its blocks where they stand: heaps into flats ("सौ बॉक्स का ढेर, एक सैकड़ा"), bundles into rods, boxes into cubes. Shots r5b/s0_005–s0_015. |
| 2a | T2 | "if there any other way to make this screen even more cool then implement it, otherwise keep it as it is" | ⚑ | Kept as it was, plus two moves that show what each sentence means. **An addition:** as its total is said, copies of the two parts rise into the whole bar and melt into it (part + part = whole); the whole bar swells and sparkles. **A subtraction:** on "हटाएँ" the part taken away lifts off and floats away, leaving its place hatched, while the part that is left pulses. When the sentence ends, the taken part drops back into place. Please confirm you like it; it can be taken out on its own. Shots r5b/s1_013, s1_016 (the hatched part). |
| 2b | T2 | "at the end all the numbers remain highlighted which should not happen, the numbers should only highlight with the sync of VO and once its done do not keep it highlighted" | ✅ | Nothing stays lit now. A bar lights only while its sentence is said. The last line "एक परिवार की तीन संख्याओं से, दो जोड़ और दो घटाव बनते हैं।" pops the three bars on "तीन संख्याओं". It lights the two additions on "दो जोड़", then switches to the two subtractions on "दो घटाव". When the line ends, nothing is lit. Lit log: rows 1–2 at 58.1 s, rows 3–4 at 60.1 s, nothing lit from 61.3 s, nothing when → is active. Shots r5b/s1_018, s1_019, s1_end. The same rule now holds on T1 and T3: the matched numbers go off when the match line ends (in part 1 they stayed lit to the end). |
| 3 | T3 | "t3 is fine for me, if possible remove unnecessary VOs but keep the one that is mentioned in SME ppt" | ⚑ | T3 now speaks the SME's slide-6 lines, 8 instead of 9. The extra "क्या दो सौ सत्रह सही है? जोड़कर जाँच करते हैं।" line is gone; its question is the start of the SME's step 2. The truck words are gone too. Step 1: "यह घटाव हल हो चुका है। तीन सौ बासठ में से एक सौ पैंतालीस हटाने पर, दो सौ सत्रह बचे।" Step 2: "क्या यह उत्तर सही है? बचे हुए दो सौ सत्रह में, हटाए हुए एक सौ पैंतालीस वापस जोड़ते हैं।" Step 3: "इकाइयाँ: सात और पाँच, बारह इकाइयाँ।" Step 4: "दस इकाइयाँ मिलकर फिर से एक दहाई बन गईं! इकाई में बचे दो।" Step 5: "दहाइयाँ: एक, चार, और यह आई हुई एक, कुल छह दहाइयाँ।" and "सैकड़े: दो और एक, हुए कुल तीन।" Step 6: "संख्या मिली, तीन सौ बासठ, जो शुरू में थी! तो घटाव सही है।" and "यहाँ घटाव की जाँच ऐसे करते हैं: बचे हुए में, घटाई गई संख्या जोड़िए। तो शुरू वाली संख्या मिल जाती है।" **Please confirm my four small edits:** (a) the deck's "जो शुरू मे हैं" made "जो शुरू में थी"; (b) "सैकड़ें" made "सैकड़े"; (c) the deck's "…" after steps 4 and 6 completed with "इकाई में बचे दो।" and "तो शुरू वाली संख्या मिल जाती है।" (the 2 is written then; the start number is what the check finds); (d) step 2's "…" left out. In step with the lines: 217 lights on "उत्तर"; the carried 1 lights on "आई हुई"; the rule lights 217, 145, 362 in turn. Lit log: 217 at 17.8 s, carried 1 at 40.5 s, rule 217 / 145 / 362 from 58.4 s, nothing lit from 65.0 s. |
| 4 | T1–T3 | "also add some cool sfx in t1, t2, t3, as its missing for now" | ⚑ | Sounds added (all soft, 60% under a voice line, never a long one over the voice). **T1:** the truck's engine purr as it drives and as it goes in, its horn, a whoosh into the doorway, a "ting" for the sign, a boing as each kind of goods hops, a pop for 245 and for 123, a rising magic run as the rack turns into the table, a sparkle note per kind as goods become blocks. **T1 and T3:** a click on each tap of the hand; each block taken (sparkle) or put back (pop) as before; a ping climbing a step for each digit written; a whoosh as the cards fly down; a soft chime as a number lights with the voice; the kit's "correct" tap at the match. **T2:** a rising tone as the bar runs out, a crack as the copy splits, a pop as each number is named, a whoosh and a landing for each number's flight, a three-note join, a lift sound and a drop-back. **Please listen:** every test ran muted, so I have not heard them (EAR-CHECK list below). |

## How I read the points (decisions — each can be undone on its own)

1. **The truck goes in sideways, through the door in the wall we see.** The wall round the door is in front of the truck and
   the dark doorway behind it, the way File3's round-2 godown did it. A short zoom through the doorway then takes us inside.
2. **The goods inside are drawn in their blocks' exact places**, so the change to blocks happens where they stand, with no
   flying. This keeps the eye still, which is my answer to "without confusing and overwhelming".
3. **T1's take line is kept**: "पहले तीन इकाइयाँ, फिर दो दहाइयाँ, और फिर एक सैकड़ा।" It names no truck, and the user
   asked only for the truck lines to go (observation 2).
4. **T1's rule lights both copies of each number** (122 in line 1's answer and line 2's first place, and so on). This shows
   where each one came from.
5. **The 13 replaced clips are moved, not deleted**: `_archive_v1/r5a_unused_vo/`. They were never committed, so a delete
   could not be undone. Their texts stay in `tools/r2/vo_r2.json`.

## Card diff (round 5 part 1 → part 2), every change mapped

| field | before → after | row |
|---|---|---|
| T1 `audio` intro / left / predict / back | vo2_t1_* → vo5_t1_* (the SME's words) | 1d |
| T1 `data.cues` | + story1.godown (the sign), + predict.b ("हटाए हुए"), + rule.left / taken / start; intro.q now on "हटाते"; intro.table dropped (unused) | 1a, 1c, 1d |
| T2 `data.cues` | + sub1.take, sub2.take ("हटाएँ"), + rule.fam ("तीन संख्याओं") | 2a, 2b |
| T3 `audio` | 9 lines vo2_t2_* → 8 lines vo5_t3_* (role "why" gone) | 3 |
| T3 `data.cues` | all re-timed to the new lines; + back.ask ("उत्तर"), add_t.cin ("आई हुई"), match.start, rule.left / taken / start | 3, 2b |
| `assets.audio_text`, `assets.vo_sync` | + the 12 vo5_* lines, − the 13 replaced lines (a consequence of the rows above) | 1d, 3 |
| `assets.audio` (sizes) | the same: 12 in, 13 out | 1d, 3 |

G1–G4, P1–P6 and CEL: no change (checked field by field against the round-4 snapshot). Version 20261222f3r5b;
index.html and MT03A01_L02_S08.html identical (`cmp`).

## Changed beyond the asks

- `tools/src_r2/r5_tut.js`: the new T1 opener; `R5SFX`, the T pages' sounds (new; used by r5_tut.js and r5_family.js only);
  T3's flow on its 8 lines; the in-sync lights. `r5_family.js`: the join / lift / drop-back, the in-sync lights, sounds.
  `r5.css`: the opener's layers, the sign, the sweep, the carried 1's light (all under `.r5c`).
- `tools/r2/vo_r2.json` + `vo_words_r2.json`: the 12 new lines and their word marks (made with `edge_vo_r2.py`, the same
  Edge voice and finish as every other line). Their mp3 sources are in `tools/r2/vo_source/edge_tts/`.
- `MT03A01_L02_S08_VO_manifest.xlsx`: rebuilt by the new `tools/r2/build_vo_manifest_r5.py`. T1–T3 descriptions are updated,
  the 12 new lines are marked "r5", and a sheet "Retired in r5" is added. The round-4 workbook is kept as
  `_archive_v1/MT03A01_L02_S08_VO_manifest_r4.xlsx`.
- Backup of round 5 part 1's changed sources: `_archive_v1/r5a_snapshot/`.

## EAR-CHECK (please listen before this goes out)

- **12 new voice lines** (temporary TTS voice, as all lines are until the recordings arrive): vo5_t1_intro, vo5_t1_left,
  vo5_t1_predict, vo5_t1_back, vo5_t3_intro, vo5_t3_back, vo5_t3_add_o, vo5_t3_carry_o, vo5_t3_add_t, vo5_t3_add_h,
  vo5_t3_match, vo5_t3_rule.
- **Code-made sounds (R5SFX)**: the engine, door whoosh, sign ting, goods hop, rack sweep, goods-to-blocks note, digit ping,
  number-lit chime, T2's join, lift, drop-back, crack and bar-run tone.
- **The kit's sound files they also use**: sfx_gate_whoosh, tt_panel_open, tt_bubble_pop, tt_tray_fly, tt_correct_tap.

## Observations — noticed, NOT changed

1. **The truck's horn still passes its sound settings in the wrong order** (since round 2), so the browser warns
   "0.05 is not a valid OscillatorType" on each honk and the horn plays its default wave. T1 honks twice (outside, and inside at 123).
2. **T1's take line is not word for word the SME's**: "… और फिर एक सैकड़ा।" against the deck's "… फिर एक सैकड़ा हटाते हैं।".
   It has no truck words, so I left it.
3. **T1's rule line is not the SME's step-9 wording** ("घटाने पर जो बचता है, उसमें हटाई हुई संख्या जोड़ें, तो शुरू की …").
   You asked for the highlights on the current line, so I kept it.
4. **In T1's rule, 122 stays lit for only about 0.7 s**, because "बचे हुए में घटाए हुए" is said quickly. If that feels too short,
   a re-voice with a small pause after "बचे हुए में" would hold it longer.
5. **The truck passes behind Swiftie for about half a second** as it drives in from the card's left edge.

## Tests (all muted)

| page | to → | screenshots | page errors |
|---|---|---|---|
| T1 | 94 s | 51 (every 1.5 s) | 0 |
| T2 | 59 s | 19 | 0 |
| T3 | 64 s | 21 | 0 |

- Then a second muted run of all three pages logged what was lit every 0.15 s (the lit log in the rows above). It found
  nothing lit when → became active on any page, and 0 page errors.
- Warnings were only the image preload notice and the horn's (observation 1).
- G1–P6 code is unchanged (only the r5 files and T1–T3's card entries changed), so they were not re-run this time.

# MT03A01_L02_S08 — round 5, part 1: T1–T3 in File2's way (2026-12-19)

Source: after round 4 the user wrote "I'm not liking it again / lets do this file in parts / starting with t1 to t3 / … we need
the number in cards like my file1 and file2". Three directions were offered, then a playable prototype (the claude.ai artifact
«Inverse T1–T3 prototype»). The user picked: "go with File2's way for T1 to T3, but try to make the table and blocks as big as
possible and when we tap on just one column and multiple blocks of that column goes away, does it follow the SME's ppt
instruction? and is it correct way? if not then we should be tapping on each block to remove". Their answers after that were
«Hand does every tap» and «Build into File3 now».

The answer to the question: **no**. The SME deck (T1 step 4) says "The hand taps इकाई one-by-one, दहाई one-by-one, सैकड़ा
one-by-one", and File2's rule B22 is "one tap = one item". So every block is taken and put back by its own tap.

Only T1, T2 and T3 changed. G1–G4 and P1–P6 are the later parts and are untouched.
Status key: ✅ DONE (proof) · ⚑ FLAGGED-BACK (done as described, please confirm) · ⏳ PENDING · N/C

**Result: 6 ✅ · 0 ⚑ · 0 ⏳ — 6 rows.** "Shot r5/…" = `_review_shots/r5/` (local, not in git): `s0_*` = T1, `s1_*` = T2,
`s2_*` = T3, plus contact sheets `sheet_*.png`. Every browser test ran muted (`--mute-audio`) and was announced with its
estimated time.

## Checklist

| # | ask | change (the user's words) | status | proof |
|---|---|---|---|---|
| F1 | direction | "go with File2's way for T1 to T3" | ✅ | T1 and T3 are now File2's layout: the place-value table on top, the number lines under it, and nothing else on the card while the blocks are worked. T1 opens with a short story picture (the godown, its stock, the truck that comes for 123). Then the picture goes, and each heap, bundle and box flies into the table and becomes its block as the voice names it. T2 is the bars on top with the four sentences under them. Shots r5/sheet_T1_story, sheet_T1_take_check, sheet_T2, sheet_T3. |
| F2 | size | "try to make the table and blocks as big as possible" | ✅ | The table spans the card's full width (x 77–1257). T1: table 1180 × 363 px, hundred flat 258 × 233, ten rod 35 × 233, cube 35 × 33. T3 (12 cubes and 6 rods at most): table 1178 × 287, flat 194 × 175. The two lines sit under the table with digit cards 60 × 78 px. Measured in the muted run. |
| F3 | one block a tap | "we should be tapping on each block to remove" | ✅ | One tap takes or puts back one block. T1: the hand taps 3 cubes, then 2 rods, then 1 flat, each greying on its tap (SME T1 step 4). In the check it taps each grey block back, one by one. T3: it puts back 5 cubes, then 4 rods, then 1 flat, one by one; the ten cubes then join into one rod. Shots r5/s0_008–s0_011, s2_008–s2_011. |
| F4 | who taps | «Hand does every tap» | ✅ | Swiftie's hand does every tap on T1 and T3, in step with the voice (its tap is a little quicker than before, so 5 cubes fit inside their line). The child only watches, then presses →. |
| F5 | cards | "we need the number in cards like my file1 and file2" | ✅ | Every number on T1–T3 (the lines, the stock's 245, the truck's 123, the bars' numbers) is in File2's digit cards: one rounded white card per digit, the digit in its place colour (hundreds blue, tens green, ones orange). An unknown digit is File2's dashed "?" card. The card being said or worked turns File2's yellow with a gold edge. The pills «घटाव» / «जाँच» / «जोड़» stand on the left of each line. Shots r5/s0_end, s1_end, s2_end. |
| F6 | build | «Build into File3 now» | ✅ | Built into index.html and MT03A01_L02_S08.html (identical, `cmp`), version 20261219f3r5a. |

## How the SME deck's T1–T3 steps are met

- **T1 (slide 3), story:**
  - steps 1–2: the godown picture, and the truck comes in;
  - "the number 123 is written on it": 123 in cards on the truck's side;
  - 245 in cards over the stock.
- **T1, take-away:**
  - step 3: the table with 245 blocks; under it ONE line «घटाव» 245 − 123 = ? ? ?;
  - step 4: the hand takes the blocks one by one, and 2, 2, 1 fill the boxes;
  - step 5: the three answer cards close up into one number, 122;
  - step 6: the grey blocks pulse.
- **T1, check:**
  - step 7: line 2 «जाँच» UNDER it; the 122 card flies down to the first place, then 123 to the second, then + and =;
  - step 8: from इकाई the hand turns the grey blocks coloured again; 5, 4, 2 fill the boxes and close up into 245;
  - step 9: both 245s light and the blocks beat; → after the voice.
- **T2 (slides 4–5):**
  - the whole bar 362 is blue, the parts 217 green and 145 orange;
  - each part lights as it is named, and all three light together on «एक परिवार»;
  - each sentence is built as it is said, with the bars in it lit and the others grey;
  - in a subtraction the part taken away is hatched;
  - all four sums glow at the end.
- **T3 (slide 6):**
  - 362 − 145 = 217 is already solved in one line, with the finished take-away and the exchanged ten ringed;
  - the «जाँच» line comes under it, with 217 and 145 flying down;
  - 5 grey cubes turn coloured (12 cubes); ten join into ONE rod; 2 goes in the इकाई box; a small green 1 appears over 217's दहाई;
  - दहाई gives 6 and the carry is removed; सैकड़ा gives 3;
  - 362 and 362 light.

## How I read the points (decisions — each can be undone on its own; correct any of them)

1. **T2's four sentences are one under the other, each with its pill on the left**, not the prototype's two columns
   (जोड़ | घटाव). Stacked, the cards are 65 × 84 px; in two columns they would be about 45 × 59.
2. **The matching numbers light yellow-gold, not green.** The SME deck says "glow green" (T1 step 9, T3 step 6) and "217 in
   green" (T3 step 1). Round 4's point 6 asked for no green, and File2's lit card is the yellow one. One CSS line switches this
   to green.
3. **A written answer digit is a plain white card in its place colour.** File2 turns it green; same reason as 2.
4. **The truck appears only in T1's opening picture.** This is direction A as played in the prototype, and round 3's answer
   «Truck only in story beats». See the observation about the voice lines below.
5. **Kept from round 4:** T2's whole bar drops a copy that cracks into the two parts (the user's round-4 point 3), the parts
   change places for the second addition, and the page shrinks to clear the → button when it appears (round-4 point 2).
6. **Changed from round 4:** in T2 the part taken away is hatched (SME), instead of driving away.

## Card diff (round 4 → round 5, part 1), every change mapped

| field | before → after | row |
|---|---|---|
| `slides[0].type` (T1) | HTO_INV → HTO_TUT5 | F1–F5 |
| `slides[1].type` (T2) | HTO_FAMILY → HTO_FAM5 | F1, F5 |
| `slides[2].type` (T3) | HTO_INV → HTO_TUT5 | F1–F5 |

Nothing else in card.json changed: the same voice clips, cue marks, numbers and signals (`hto_inv_demo_done`,
`hto_family_demo_done`).

## Changed beyond the asks

- New files: `tools/src_r2/r5_tut.js` (HTO_TUT5: T1, T3), `r5_family.js` (HTO_FAM5: T2), `r5.css` (cards, scoped to
  `.r5c`). They are added to `install.py`'s lists.
- `r2_kit.js`: the number line (`HTOI.hsum`) has a `card` option, off unless a page asks for it. G1–P6 do not ask, so their
  sizes are unchanged. Checked: G1, G2 and P1 render exactly as before (shot r5/sheet_ends_and_G_pages).
- `build_card_r2.py`: the three types above, and VER 20261219f3r5a.
- `HTO_INV` (still G1's) and `HTO_FAMILY` (now unused) are left as they were.
- Backup of every round-4 source and build: `_archive_v1/r4_snapshot/`.

## Observations — noticed, NOT changed

1. **Four T1 voice lines speak about the truck when no truck is on screen.** These are intro "…ट्रक में रखते हैं", left
   "ट्रक चल पड़ा!", predict "अगर ट्रक ये … वापस ले आए", and back "ट्रक वापस आ गया!".
   The SME deck's own lines for these steps have no truck:
   - step 3: "इनमें से एक सौ तेईस ब्लॉकस हटाते हैं";
   - step 5: "बचे एक सौ बाईस";
   - step 6: "अब सोचिए — हटाए हुए एक सौ तेईस अगर वापस रख दें, तो कितने हो जाएँगे?";
   - step 7: "चलिए, वापस रखकर देखते हैं। बचे हुए एक सौ बाईस में, हटाए हुए एक सौ तेईस जोड़ते हैं।"

   There are two ways to fix it:
   - re-record these 4 lines in the SME's words (recommended);
   - or park a small truck in the empty bottom-right corner of T1.
2. **The truck's horn passes its sound settings in the wrong order** (`ART3.truck` → `honk`, since round 2). The browser logs
   "0.05 is not a valid OscillatorType" on every honk, and the horn plays with the default wave.
3. **T3's ones column is the narrowest** (12 cubes at most, 5 to a row), so its cubes are 26 px while T1's are 35 px.

## Tests (all muted)

| page | to → | screenshots | script errors |
|---|---|---|---|
| T1 | 106 s | 22 | 0 |
| T2 | 66 s | 13 | 0 |
| T3 | 75 s | 15 | 0 |

- Each page played by itself, headless Chromium with `--mute-audio`, a screenshot every 4 s.
- Warnings were only the image preload notice and the horn's (observation 2).
- G1, G2 and P1 were snapshotted for regression: 0 errors, unchanged.

# MT03A01_L02_S08 — round 4: the user's 13 points (2026-12-18)

Source: the user's message after round 3 (13 points), and their answers to the four options I put to them first
(P1–P6: «Balance scale»; the stamps: «Level or tipped scale»; T1–T3: «Big bare digits»; the G cards: «Truck delivers it»).
The 13 points use the page names from before the rename (point 4). There, "t1" = T1, "t2" = the checking page (now **T3**)
and "t3" = the family page (now **T2**). This section uses the new names.
Status key: ✅ DONE (proof) · ⚑ FLAGGED-BACK (done as described, please confirm) · ⏳ PENDING · N/C

**Result: 14 ✅ · 0 ⚑ · 0 ⏳ — 14 rows.** "Shot r4/NN" = `_review_shots/r4/NN_*.png` (local, not in git). Every browser test ran
muted (`--mute-audio`) and was announced with its estimated time.

Shots:

- 01 the cover;
- T1: 02–04;
- T2: 05–07;
- T3: 08;
- G1: 09–12;
- G2: 13–15;
- G3: 16;
- G4: 17–18;
- P1: 19–22;
- P2: 23–24;
- P4: 25–27;
- P5: 28–29;
- P6: 30;
- 31 the voice-sync highlight;
- 32 the celebration.

## Checklist

| # | point | change (the user's words, shortened only where marked …) | status | proof |
|---|---|---|---|---|
| R1 | 1 | "In t1, t2, t3 remove that box where numbers are being written, write it directly on the screen, and after completion, no need to write "sahi" text, and in these screen many text and its box is green which is confusing as everything look same, even I'm not able to focus where to look and where and what things are going on the screen" | ✅ | Your choice «Big bare digits». On T1, T2 and T3 every number stands on the page with **no box**, big, in its place colour (hundreds blue, tens green, ones orange, as the blocks). A dashed "?" box shows only where a digit is still to be written. **No «सही» is written** anywhere, and no row or panel turns green when a check works. Only what the voice is saying lights up (R6). Shots r4/03, 07, 08. |
| R2 | 2 | "In t1, and t2, the gate of godam will be on left and its should be visible so that it will give feel of truck is entering in godam, you can use parallax effect, but make it more gamified feel, and when truck return it should return from right" | ✅ | T1 and T3 have a godown lane along the bottom. **The gate is on the left**, with a «गोदाम» sign on its lintel and a red-white boom barrier. The truck honks, the boom lifts with a clack, and the truck drives in through the gate. The lane's three layers slide at different speeds while the camera follows it in (**parallax**), and the gate's front post passes in front of the truck, so it really enters. It leaves to the right, **comes back from the right** (facing left), and at the end leaves through the gate. Shots r4/02, 04. |
| R3 | 3 | "In t3, when we show one big number stripe, so there we can show animation that big number's copy will come just below and will divided into two part … and at last when we show both addition and subtraction in the page, it looks cluttered, please fix it and make it look better not cluttered, currently its not readable, as not able to focus what and where to look" | ✅ | T2 (the family page): the big strip 362 shows. **A copy of it slides down just below and cracks** (a zig-zag) **into its two parts, 217 and 145**, which step apart; each part's number shows as the voice names it. At the end, the page has **two clean columns, «जोड़» and «घटाव»**, with a divider: two lines in each, big bare digits, no tags, no green. Each column heading beats when the rule names it. Shots r4/05, 06, 07. |
| R4 | 4 | "first of all why t3 comes first and then t2, is there any mismatch or mistake, if not then rename t3 and t2 so that it looks chronological order, dont change page, just rename the page numbers" | ✅ | **Not a mistake in the content.** In round 1, the SME's deck put the family page before the checking page, so the pages were reordered, but they kept their old names. **Renamed:** the family page is now T2 and the checking page T3. The page order is unchanged (T1, T2, T3, G1 …). The voice files keep their names, so the recordings need no change: `vo2_t3_*` are T2's lines and `vo2_t2_*` are T3's. |
| R5 | 5 | "in g1, g2, the card on which the numbers are written does not feels appealing, also resize the card as per the elements (numbers) present in the card, and make the numbers in the center but remember the numbers should be big enough to count also the option as well, it does not feels appealing, and when there is no truck move the number card in the center" | ✅ | The sums are on a **paper card** (cream, a strip of tape on top), **sized to its lines**, with the numbers centred in it and 52 px digits. The answers are **parcels** (214 × 108, the number on a white label in big digits). **When the truck is not there, the card moves to the centre** (and the table under it). Shots r4/09–15. |
| R6 | 6 | "In all the pages the number is not being highlighted with the syn of VO just like file 1, and 2" | ✅ | On every page, each number or digit lights up **while the voice says it** (File2's halo and gentle breathing), and goes back when the voice moves on. This covers the numbers in sentences, single digits, the T2 strips, the weights on the scale and the parcels. The timing comes from the voice files' word marks (`vo_sync` in the card). Shot r4/31: 343 lights on the card and on its weight together. |
| R7 | 7 | "In g3, the options should be at bottom and the numbers will be on top" | ✅ | G3: the card with the sums is at the top, and the three answer parcels are below it, the two centred as one group (R8). Shot r4/16. |
| R8 | 8 | "I already said every elements or activity will be on center and if new element arrive then only esixsting element will move" | ✅ | On G1–G4 and P1–P6, the elements on screen are **centred as one group**. When a new one arrives (the truck, the table, the parcels, the keypad, the compare pair), the others glide aside to make room. When one leaves, the rest glide back to the centre. Nothing jumps. Shots r4/09–17. |
| R9 | 9 | "or we can make the card better where the numbers are written, the truck will carry that card on its back and will appear on the screen and it will stop and then will go right (out of screen) by leaving that card and its size will be get bigger as per needed" | ✅ | Your choice «Truck delivers it». On G1–G4, **the truck brings the card on its back, stops, the card slides off and grows to its place, and the truck drives out to the right.** Shots r4/09, 13. |
| R10 | 10 | "cant we think of something else instead of stamp, and the number which we have to check is correct or not should be below not above the card" | ✅ | Your choice «Level or tipped scale». **The stamps are gone.** The child taps one of two picture buttons: **«बराबर»** (a level scale) or **«बराबर नहीं»** (a tipped scale). The tapped button's little scale moves (it settles level, or tips). On G4, **the two numbers being compared sit under the card**, one over the other (462 over 452). On P1–P3 and P6, the big scale then shows the answer: the chocks slide away, and it stays level or tips. Shots r4/17, 18, 21, 22. |
| R11 | 11 | "the truck only coming and going out of screen without any reason in many screen, make it logical and use it properly" | ✅ | **The truck now comes only when it carries something:** <br>• T1 and T3: the boxes taken away, and brought back; <br>• G1–G4: the card it delivers; <br>• G1 and G2: the boxes it takes away and brings back. <br>It no longer drives across at the end of a page, and **there is no truck on P1–P6**. When the truck carries no number, its board is plain, not an empty white panel. Shots r4/02, 04, 09, 11, 13. |
| R12 | 12 | "In the game part the concept looks cool but still it looks too much cluttered, we need to either fix it or think of some other game, where we have some space to show everything that is needed on the screen without affecting the learning (maths)" | ✅ | Your choice «Balance scale», described in E5 below. The card is at the top and the scale in the middle; the keypad comes beside the card only while the child types. The rest of the page is free. Shots r4/19–30. |
| R13 | 13 | "Also the current art is simply made using css, we'll need better assets (images/spritesheets) … the assets should be simple so main attention will go on the learning without distraction, so make codex.md file which will contain the instruction of prompts to generate assets and I'll generate assets using codex, only after completing the file and I'm satisfied with the screen" | ✅ | `codex.md` lists **19 pictures**: the 2 backgrounds, the scale's 5 parts, the weight, the 2 button pictures, the truck's 2 cabs and wheel, the 2 parcels, the card's paper and the lane's 3 layers. For each, it gives the exact path and size, rules, and **a ready-to-paste prompt**. Each picture has a guide in `codex_guides/` (the drawn piece at the exact file size, with its zones marked). **The page is ready for every picture:** each one replaces its drawn piece as soon as the file exists. This was tested with stand-in pictures on T1, G2, G3, G4 and P1 (see Tests). It also says **why no spritesheets are needed**, and **what must stay drawn in code** (the goods, whose counts must be exact, and all numbers). **Nothing is generated yet, as you asked: it waits for your approval of the screens.** |
| R14 | standing | "Whenever you're running test in bg each time mention the estimated time, and run the test on mute" | ✅ | Every browser run this round was muted and announced with its estimated time. |

## How I read the points (decisions — each can be undone on its own; correct any of them)

- **E1 · The tens stay green.** Point 1 was about the green boxes and the green «सही». Those are gone. The tens digits are still written in the tens colour (green, `#2E7D0F`), the same green as the ten-rods in the table, so each digit matches its blocks. This is the one green that is left on T1–T3. If it still reads as "everything green", it can become a dark teal.
- **E2 · The gate.** It has a **boom barrier** that lifts, not a shutter: it reads at a glance and stays out of the sums' way.
- **E3 · Who moves when (point 8).** "Centred" means the whole group on the page, not each element alone. So the card sits beside the truck while the truck is there, and above the table when it is gone.
- **E4 · G4 keeps its addition before the buttons.** The child first finds the sum (the parcels), then compares it with the start number (the pair under the card), then taps a button.
- **E5 · The balance scale (P1–P6).** The slip's start number is a weight on the **left pan**, its two parts are weights on the **right pan**, and wooden chocks hold the pans still.
  - The child writes the check addition on the card (the keypad beside it). The two right weights **join into one**, showing the sum. The child taps «बराबर» or «बराबर नहीं», the chocks slide away, and the scale **settles level** (a right slip) **or tips** (a wrong one).
  - **P2:** the slip is wrong, so the scale tips. The voice puts it right (325 → 315), the weight changes, and the scale levels.
  - **P4:** 423 against 175 tips the scale. The child picks the weight that levels it: a wrong one tips it the other way, or too little, and jumps off.
  - **P5:** the start is smudged, a «?» weight. The child finds it by adding (405), and the scale levels.
- **E6 · Voice.** Only lines whose story changed are new: **17 clips `vo4_*`**, with the same voice and finish as before (Edge hi-IN-SwaraNeural, File2's chain). The **18 clips they replace** (the bridge lines and the two stamp questions) are kept in `_archive_v1/voiceover_r3_retired/` with their text (`lines.json`), and were taken out of `tools/r2/vo_r2.json`, so the voice tool won't make them again. P3 reuses P1's end line. All other clips are unchanged.

## Card diff (round 3 → round 4), every change mapped

- The two page ids swapped places (R4): T3 → T2 (the family page, whose rule cues now light «जोड़» / «घटाव»: R3) and T2 → T3.
- G4: `prompt_hi` and `audio.stamp_ask` → `vo4_g4_ask` (R10).
- P1–P6: `bg` bridge → `weigh`; `audio` intro / end → vo4; `stamp_ask` → `vo4_iv_scale_ask`; the cues re-timed to the new clips; `prompt_hi` (R10, R12).
  - P4 also has its own prompt and labels «कुल / रखा / बाकी» (R12).
  - P5 has no stamp question (it never had one).
- `assets.audio` / `audio_text`: 17 old ids out, 16 vo4 ids in, and `vo_pt_practice` → `vo4_pt_practice` (R12).
- `assets.vo_sync`: new; it holds the times when each number is said, for the highlighting (R6).
- T1, T3, G1, G2, G3 and the celebration: no card change; their changes are in the code (R1, R2, R5, R7–R9, R11).

## Changed beyond the 13 points

- **The picture hooks for codex.md** (R13):
  - `PIC4` in `r4_art.js`;
  - section 9 of `r4.css`;
  - the cab swap in `r2_art.js`.

  With no files in `assets/codex/`, they do nothing.
- **New tools:**
  - `tools/r2/make_codex_guides.py` redraws the 19 guides;
  - `tools/r2/build_vo_manifest_r4.py` rebuilds the VO manifest.
- **The VO manifest is rebuilt for round 4:**
  - 130 lines, 17 marked "new in round 4";
  - a new sheet "Retired in r4";
  - the T2 and T3 screens renamed;
  - the practice described as the scale.

  The round-3 workbook is kept in `_archive_v1/`.
- **Fixes found in this round's own tests:**
  - T1's sentence digits stacked at the left edge (a missing layer class);
  - T2's closing columns ran under Swiftie;
  - the truck showed an empty white board when it carried no number;
  - P3–P6 asked for 18 retired clips until the asset list was rebuilt.
- **`.vercelignore`** now also lists `codex_guides/`, so the guides are not deployed; `codex.md` was already out, under `*.md`.
- **The cover** (`r2_cover.js`) still showed round 3's look: digits in boxes, 245 boxed in green, and a green «सही» stamp. Points 1 and 10 retired these on every other page, so the cover now matches the T pages:
  - bare digits, no stamp;
  - at «जाँच», both 245s light together with the voice-sync halo, as in T1's match.

  The cover's voice and timing are unchanged. Shots r4/01 and 01b. Say if you want the old cover back; it is in `_archive_v1/r3_snapshot/`.
- **The sources before round 4** are kept in `_archive_v1/r3_snapshot/`.
- **Build stamp** `VER` 20261218f3r3b → 20261218f3r4a.

## Observations — noticed, NOT changed

- **The P cards' small labels** under the numbers (शुरू में / मेजे / बचे …) are 18 px. They read on a desktop but are small on a phone. They could be larger if the card grows a little.
- **The bridge from round 3 is unused.** Its drawing code is still in `tools/src_r2/r2_art.js`; nothing calls it. It can be deleted.
- **The manifest builder needs `_archive_v1/`, which is not in git** (as in rounds 2 and 3). `build_vo_manifest_r4.py` reads the round-3 workbook and `voiceover_r3_retired/lines.json` from there. In a fresh clone it still runs, but its "Retired in r4" sheet comes out empty.
- **The cover's halo is faint.** On the cover, the gold halo on the two 245s is low-contrast against the orange truck board. It's visible, but softer than on the T pages' white.
- **On wide screens**, the lane on T1 and T3 ends at the tutorial card's edge. That's as intended; with Codex's pictures it will look more finished.

## Tests (all muted)

- **Final regression, right answers** (all 13 content pages): every page reached its end, in 35–113 s, with 0 page errors.
  - T1 and G2 each logged one file request for the next screen, made just as the test server was closing. Both files exist.
  - This ran on the build just before the cover change. That change touches only the cover, which was tested again after it.
- **Wrong answers first** (G1–G4, P1–P6): every page reached its end, in 50–127 s, with 0 errors. Each page with answer cards or buttons took 2–5 wrong picks (P5 has none), and P1–P3, P5 and P6 also got 3 wrong keys. The runs showed:
  - the help lines;
  - the locked wrong parcels;
  - a wrong «बराबर» on G4;
  - P4's wrong weight (598) tipping the scale and jumping off before 248 levels it.
- **Cover → T1:** 0 errors, after the cover change. The probe saw the halo land on both 245s.
- **The celebration:** 0 errors, its voice plays, and no score or timer shows.
- **The picture hooks (R13)** were tested in a scratch copy, with stand-in pictures under all 19 names (tinted copies of the drawn pieces). T1, G2, G3, G4 and P1 played to their end, and every picture sat in its place.
  - This came after one fix: the lane pictures now reach 400 px left of their layer, as the drawn lane does.
  - Without the files (this build), nothing changes: `assets/codex/` does not exist, so no `pic-` class is set.

## EAR-CHECK (please listen before delivery — synthesized voice)

The 17 new clips are in `assets/voiceover/vo4_*.ogg`:

- pt_practice;
- iv_scale_ask and g4_ask;
- p1_intro, p1_end;
- p2_intro, p2_end;
- p3_intro;
- p4_intro, p4_prompt, p4_reveal, p4_correct, p4_correct_late;
- p5_intro, p5_end;
- p6_intro, p6_end.

Their temporary voice is Edge hi-IN-SwaraNeural, finished like File2's. Listen to them before delivery. The full list to record is in `MT03A01_L02_S08_VO_manifest.xlsx`; the new lines say "r4" in Status.

---

# MT03A01_L02_S08 — round 3: the user's 3 points (2026-12-18)

Source: the user's message after round 2 (3 points), and their answers to the three options I put to them first, with
measured sizes (layout: «Truck only in story beats»; G2: «One table, two rows»; P1–P6: «Bridge of planks»).
Status key: ✅ DONE (proof) · ⚑ FLAGGED-BACK (done as described — please confirm) · ⏳ PENDING · N/C

**Result: 4 ✅ · 0 ⚑ · 0 ⏳ — 4 rows.** "Shot r3/NN" = `_review_shots/r3/NN_*.png` (local, not in git). Every browser test ran
muted (`--mute-audio`) and was announced with its estimated time.
Shots: 01 cover · 02 T1 · 03 T2 · 04–05 G1 · 06–08 G2 · 09 G3 · 10–11 G4 · 12–14 P1 · 15–16 P2 · 17 P3 · 18–20 P4 · 21–22 P5 ·
23 P6 · 24 the celebration.

## Checklist

| # | point | change (the user's words, shortened only where marked …) | status | proof |
|---|---|---|---|---|
| S1 | 1 | "The concept of truck you added is cool but its not solving our issue … we have to show too many of items/elements on the screen and have less space available, and truck is taking too much of space so we need to come up with better idea" | ✅ | Your choice «Truck only in story beats»: the two number sentences now sit on a paper slip under the table; the truck is off the page except for its short story moments, when it parks in a bay beside the slip and its side shows how many boxes it carries (a counter that counts as boxes fly in and out). T1 / T2: during the loading and unloading demos. G1: the child taps the blocks to take 215 out (no truck while tapping); then it comes, the boxes fly in, it leaves; it brings them back for the check. G2: it brings the 218 and comes for them at the end. G3 / G4: it brings the slip and comes back for it. It always drives in behind the slip, never over the sentences. Measured on screen (px, 1333 × 750 stage): hundreds T1 232 · T2 194 · G1 201 (round 2 ≈ 175) · G2 201 (round 2 ≈ 85); the sentences' digits T1 38 · G1 / G2 32 · G4 52 · P1 38. Shots r3/02–11. |
| S2 | 2 | "in the screen where we have 3 table there table and blocks looks soo small that its not even countable on desktop then how small it will look on tablet and even mobile, so we need to come up with better idea" | ✅ | Your choice «One table, two rows»: G2 is ONE table, as big as the page allows: the godown's 325 in its top half, a dashed line, the truck's 218 in its bottom half (labels «गोदाम» / «ट्रक» at the left). The truck unloads its 218 as boxes; the child taps each box (one tap = one box) and it becomes a block; when a column's boxes are all in, the line goes and the column closes up (13 ones → the ringed ten → tied). Predict (parcels in the bay), then the check 543 − 218 on the same table; the truck comes for the 218 at the end. Hundreds ≈ 85 → 201 px wide, ones ≈ 11 → 27 px (2.4×). Shots r3/06–08. |
| S3 | 3 | "we need some better game ideas for p1 to p6 as it does not looks better" | ✅ | Your choice «Bridge of planks» — «पुल पार». On each page the truck must cross a broken bridge to the shop (दुकान). The gap is the slip's start number (its measure line and number under the road); the two planks are the other two numbers, drawn to scale (in T3's bar colours: green = what was left, orange = what was sent, blue = the whole). The child types the sum on the keypad; the planks join into one plank with that number; the stamp सही / गलत compares the plank's number with the gap's, digit over digit. सही → the plank drops in and fits exactly, the truck drives across and parks at the shop. P2 (a wrong slip): the joined plank 481 is too long and will not go in; the slip is put right (315), the plank shrinks to 471, drops, fits. P4: 175 is already in; three plank cards (all one length — a true length would give the answer away); a wrong one shows itself over the gap: too long, or too short with a gap left. P5: the gap's number is smudged too; the planks added give 405 back. Same numbers and the same maths as before. Shots r3/12–23. |
| S4 | standing | "Whenever you're running test in bg each time mention the estimated time, and run the test on mute" | ✅ | Every browser run this round was muted and announced with its estimated time. |

## How I read the points (decisions — each can be undone on its own; correct any of them)

- **E1 · The slip.** The sentences moved off the truck onto a paper slip (same look as the truck's board had); on T1 / T2 / G1 /
  G2 it sits under the table with a bay beside it, on G3 / G4 at the bottom with the room above it for the parcels / the
  compare panel and the stamps, on P1–P6 at the top (under the band) above the bridge.
- **E2 · The truck's counter.** Its side shows the boxes it carries (T1 0 → 123 → 0; G1 215; G2 218; P pages: the boxes sent,
  P4 the slip's total 423). It counts up / down as boxes fly in / out.
- **E3 · G1's taps take the boxes out** (the blocks go grey) with the truck away; the truck comes after and takes them all at
  once. So its lines now say «निकालिए» instead of «ट्रक में रखिए».
- **E4 · The bridge's planks are to scale,** except a wrong total, which is drawn at least 48 px too long / short so the
  misfit is plain to see. The practice background is now the bridge (sky, hills, river); the gate is gone.
- **E5 · P4's slip labels:** «लाल / नीले / कुल» and «कुल / उतरे / बचे» were about red and blue boxes, which P4 no longer has —
  now «पहला / दूसरा / कुल» and «कुल / लगा / बाकी».
- **E6 · Voice:** only lines whose story changed are new — 28 clips `vo3_*`, same voice and finish as round 2 (Edge
  hi-IN-SwaraNeural, File2's chain). The 28 round-2 clips they replace are kept in `_archive_v1/voiceover_r2_retired/` with
  their text (`lines.json`) and left `tools/r2/vo_r2.json` (so the voice tool does not make them again). All other clips are
  the round-2 files, untouched.

## Card diff (round 2 → round 3), every change mapped

- G1 (S1): `prompt_hi`; `audio` sub / take_o / take_t / take_h / left → vo3; cues sub, left re-timed to the new clips.
- G2 (S2): `prompt_hi`; `audio` add_o / add_t / add_h / rm_o / rm_t / rm_h → vo3.
- P1–P6 (S3): `bg` gate → bridge; `audio` intro / end → vo3 (P4: intro, prompt, reveal, correct, correct_late);
  stamp_ask → `vo3_iv_stamp_ask_br`; cues: `gate` → `fit` + `cross` (P2 `fix` re-timed), intro cues re-timed;
  P4 `prompt_hi` and labels (E5).
- `assets.audio` / `audio_text`: 27 vo2 ids out, 27 vo3 ids in; `vo_pt_practice` → `vo3_pt_practice` (S3). Nothing else.

## Changed beyond the three points

- `HTOI.pick` hands the tapped card to the page's wrong-answer handler (P4 uses it to show the plank that was tapped).
- Fixes found in this round's own tests: G2's untapped boxes stopped pulsing after the first tap (now each pulses until it is
  tapped); the off-stage truck showed at the page's edge while the page was shrunk under the open band (it is now hidden
  while away); the keypad covered the shop's sign (it now sits beside the slip); a wrong plank flew across the slip (it now
  shows itself over the gap); G2's dashed line was under the table's panel.
- The VO manifest: rebuilt for round 3 (131 lines, 28 marked "new in round 3"; sheet "Retired in r3"); its "Temporary voice"
  note still named the Windows voice of round 1 — now Edge hi-IN-SwaraNeural. The round-2 workbook is kept in `_archive_v1/`.
- Build stamp `VER` 20261218f3r3 → 20261218f3r3b (cache).

## Observations — noticed, NOT changed

- T1 / T2 blocks are the same size as round 2 (232 / 194 px): there the table's width is the limit, not the truck. The room
  the truck gave back went to the sentences (T1 digits 34 → 38 px).
- On G3 / G4 the room above the slip is larger than the parcels / compare panel need; they could grow further if wanted.
- The celebration page and T3 are unchanged this round.

## Tests (all muted)

- **Final regression on the build that ships** (all 13 content pages, right answers): every page reached its end, page times
  37–109 s, 0 page errors. (G4 and P4 each logged one image request for the NEXT screen, made as the test server was closing —
  both files exist.)
- **Wrong answers first** (G1, G2, G3, G4, P1, P2, P4, P5): every page reached its end, its help lines / stamps / misfit plank
  shown. P2 and P4 were run again after the last change to P4's wrong plank: 0 errors. (G1, G2, G3, G4, P1 and P5 ran on the
  build just before the last two small changes: the slip now in front of the passing truck, and P4's plank cards 4 px shorter.)
- **Cover → T1** and **the celebration**: 0 errors.
- **Sizes** measured in the browser (S1 / S2 numbers above).

## EAR-CHECK (please listen before delivery — synthesized voice)

The 28 new clips (`assets/voiceover/vo3_*.ogg`): pt_practice · g1_sub, g1_take_o/t/h, g1_left · g2_add_o/t/h, g2_rm_o/t/h ·
iv_stamp_ask_br · p1–p3 intro / end · p4 intro, prompt, reveal, correct, correct_late · p5 intro / end · p6 intro / end.
Especially «तख्ता / तख्ते» and «पुल पार» in the practice lines.

---

# MT03A01_L02_S08 — round 2: the user's 19 points (2026-12-18)

Source: the user's message of 2026-12-18 (19 numbered points). File1 = MT03A01_L01_S05, File2 = MT03A01_L02_S07.
Rules: File2's `LESSON_RULES.md` (compiled 2026-12-18), cited by rule ID. A request for this lesson wins over a rule there
(LESSON_RULES "How to use"); where one does, the row says so.
Status key: ✅ DONE (proof) · ⚑ FLAGGED-BACK (done as described — please confirm) · ⏳ PENDING · N/C

**Result: 24 ✅ · 2 ⚑ · 0 ⏳ — 26 rows.** "Shot r2/NN" = `_review_shots/r2/NN_*.png` (local, not in git). Every test ran in a
muted browser (`--mute-audio`, point 19).
Shots: 01 cover · 02–05 T1 · 06–07 T3 · 08–09 T2 · 10–11 G1 · 12–14 G2 · 15–16 G3 · 17–18 G4 · 19–20 P1 · 21 P2 · 22 P3 ·
23 P4 · 24 P5 · 25–26 P6 · 27 the celebration.

## Checklist

| # | point | change (the user's words, shortened only where marked …) | status | proof |
|---|---|---|---|---|
| R1 | 1 | "Change the VOs as it feels too much AI generated, make it similar to file2" | ✅ | All 131 lines rewritten short and plain in File2's style (`tools/r2/vo_r2.json`), re-voiced with File2's stand-in voice and finish (Edge hi-IN-SwaraNeural −8 %, File2's `build_vo.py` chain → `assets/voiceover/vo2_*.ogg`); greeting 9.2 s (≤ 10 s). Every cue is timed from the voice's own word marks (`vo_words_r2.json`). Still TTS — see EAR-CHECK. |
| R2a | 2 | "We need to changes the cover page" | ✅ | New cover (`r2_cover.js`): the truck drives up to Rohan's godown; in step with the greeting the slip writes itself on the truck — 245 − 123 = 122 at «गोदाम», 122 + 123 = ? at «जोड़», 245 + both 245s green at «जाँच», a सही stamp at «सीखेंगे». Play waits for it as in File2. Shot r2/01. |
| R2b | 2 | "also the main rectangular area should also be same as my file2" | ✅ | The cover card is File2's (52 px from every edge, 1229 × 646, 8 px white border — `.sg-tt .sg-story`); the pages use File2's rooms unchanged (`HTOS.AREA`). Shots r2/01–27. |
| R3 | 3 | "use the space smartly in t1, t3A, t3B and t2 … (only rectangular area) and more elements" | ✅ | T1 / T2: one solver places the table on top and the truck (its slip = the sentences) under it, at the biggest scale that fits every step (T1 block scale 2.07, T2 1.75). T3: the bars on top, the sentences in one window under them; the closing shows all four side by side (scale .68, the pills dropped to make room). Shots r2/02–09. |
| R4 | 4 | "make this entire file fun gamified so that kid find it interesting to play and does not feel like they are reading ppt" | ✅ | One story through the whole lesson (D1): the truck with eyes, wheels and horn carries every sentence, hops when happy, shakes on a wrong pick; boxes fly between the blocks and the truck; parcels as options; rubber stamps; the godown's gate that opens for each checked truck. Shots r2/01–27. |
| R5 | 5 | "played on the tablet … make elements like blocks as bigger as possible and utilize max space … close the instruction panel after completion of intro" | ✅ | Every block page is solved for the biggest blocks (G1 flats ≈ 175 px wide; G2's three tables sized together); the compare numbers grow to the room (up to 72 px); the band closes after the intro where the page needs it (G1, G2, G4's compare, the typing pages). See R16. |
| R6a | 6 | T1: "a truck will come from left (out of screen but inside the rectangular area not outside) and will go inside the factory and we'll show the loading of box on the truck" | ⚑ | The truck drives in from beyond the card's left edge (clipped to the card) and stops in the godown's open door; the front fades and we are inside with it (shots r2/02–03). The loading is shown once, block by block: the hand taps each block and its boxes fly into the truck (D4). If you want a boxes-only loading BEFORE the blocks too, say so. |
| R6b | 6 | T1: "after that truck loading scene we need to show the block scene in such a way that if feels connected" | ✅ | The stock on the godown's shelf (heaps of 100, bundles of 10, single boxes) turns into the blocks in place, each place as the line names it (heap → सैकड़ा, bundle → दहाई, box → इकाई); the table forms round them. Shot r2/04. |
| R6c | 6 | T1: "the animation of number … currently its UI feels cluttered and confusing … make it simple … some animation of something interesting" | ✅ | One sentence at a time on the truck's slip, each number a crate label; the answer's boxes join into one card; the truck leaves and comes back; the check line builds under it as the boxes are unloaded; both 245s glow and a सही stamp lands on the slip. Shot r2/05. |
| R7 | 7 | "In all the screens, the highlight of blocks, numbers, pulse, wiggle, table header animation etc all will be same as file2" | ✅ | All of these are File2's own code in File2's engine (`base.js`): column light `pvh-lc`, pulse, amber wiggle `pvh-amber`, the header beat `beatHead`, the number-box light `pvs-on`. Round 2 adds no look of its own for them. |
| R8a | 8 | "make t3A and t3B interesting, also combine both the page as both are part of same page" | ✅ | One page T3 (card 15 → 14 slides). The bars run out, the parts drive in from both sides and click together, measuring lines, the parts swap for the 2nd addition, a part drives away (hatched outline) for each subtraction. Shots r2/06–07. |
| R8b | 8 | "the top thing remain same … once content of t3a ends it will slide to left and content of t3b will come" | ✅ | The bars stay put all page; under them the additions' panel slides out left as the subtractions' slides in from the right (`vo2_t3_slide`). Shot r2/06. |
| R8c | 8 | T3: "things are too cluttered and basic make it fun like game" | ✅ | One sentence at a time, each number flying from its bar; only the bars in use are lit. Shots r2/06–07. |
| R9a | 9 | "make t2 interesting, things are too cluttered and basic make it fun like game" | ✅ | T2 is on the same truck: the finished take-away on its slip, the boxes unloaded column by column for the check, the ten tied into a bundle, the stamp. Shots r2/08–09. |
| R9b | 9 | T2: "the blocks should not get overlap if any blocks goes from one column to another, the existing blocks will move and make space for new block" | ✅ | `joinTen`: the tens first glide to their new places, a dashed hole marks the room, the ten ones glide into it and are tied (a band and a tone), then the new rod. Shot r2/08. |
| R10 | 10 | "Just like we added a bg and bot in file2 for guided and practice screens … similar approach, but not the same" | ✅ | Backgrounds: guided = inside the godown, practice = the godown's gate outside (drawn in CSS, light). The "bot" is the truck: its slip holds the sentences, right answers make it hop and honk, a wrong one makes it shake (amber, never red). Options are parcels. Shots r2/10–26. |
| R11 | 11 | G1: "arrange hundred blocks in two row (two block per row) … to make the table bigger and utilize the max space" | ⚑ | The solver tries both and keeps the bigger: for G1, 4 flats in one row give block scale 1.605, 2 × 2 gives 1.45 (10 % smaller), so G1 keeps one row (flats ≈ 175 px). Tens / ones also go in 2 rows where that is bigger. If you prefer the 2 × 2 look even though smaller, say so — it is one setting. Shot r2/10. |
| R12a | 12 | G2: "the table and blocks looks too small … show two table which needs to be added side by side and final table below" | ✅ | The godown's table (325) and the truck's (218, on its back) side by side on top; the answer table below with the slip beside it; one block per tap comes down. Shots r2/12–14. |
| R12b | 12 | G2: "currently the options are coming on top which looks worse, and confusing" | ✅ | The parcels stand on the slip's line under the sum, at the bottom right — never over the top. Shot r2/13. |
| R13 | 13 | "In all the screens, if the space allow, if we have more than 2 or 3 blocks in hundred column, we can arrange hundred blocks in two row" | ✅ | The same solver on every block page keeps whichever row count gives bigger blocks: G2's 3 and 5 flats go in 2 rows (2 + 1, 3 + 2); T1 (2 flats) and T2 (3) keep 1 row (2 rows would be 44 % / 34 % smaller). |
| R14 | 14 | "when we tap on one blocks multiple blocks get broke … if I tap on one block only one block should break" | ✅ | A tap acts on the ONE block nearest the finger among all the column's blocks, and nothing if that one is not tappable; 380 ms lock. Test (G1, muted): 1 tap → 1 cube; a double tap 90 ms apart → 1 more; a tap on empty table → 0. G2's "open a ten": one tap opens one rod (play log). |
| R15 | 15 | "In all the screen where we have to select from options, shuffle options each time we visit, currently 1st option is always correct" | ✅ | Every option set (the सही / गलत stamps too) is shuffled on every visit, never in the last visit's order. Test, 3 visits each: G3 right answer at places 2, 1, 3; P4 at 3, 1, 2. |
| R16 | 16 | "if we have enough space there we don't need to close the instruction panel, it will only close when we don't have space" | ✅ | The band now closes only when what comes next would reach under it: G3 and P4 keep it open all page (their parcels fit under it); G4 closes it only for the compare panel; the typing pages close it when the keypad comes; G1 / G2 close it after the intro (their tables need the top). Shot r2/15. |
| R17 | 17 | "Need to come up with the better design for G4, no need to show tick or cross icon on option" | ✅ | G4: the total and the start number fly up from the slip into a compare panel, digit over digit; two rubber stamps «सही» / «गलत» (words only, no ✓ / ✗); the one tapped thumps and inks the slip; a wrong answer is put right on the slip. Shots r2/17–18. |
| R18 | 18 | "make gamified screen for p1 to p6 … register, and have to calculation (hisab) … similar and interesting ideas without affecting the learning" | ✅ | «गोदाम का गेट»: each truck (a new colour each page) drives up to the gate with its slip; the child checks it by adding (same maths, same numbers as before); सही → the light turns green, the barrier lifts, the truck honks and drives on; a wrong slip gets «गलत», is put right, then the gate opens. Shots r2/19–26. |
| R19 | 19 | "Whenever you're running test in bg each time mention the estimated time, and run the test on mute" | ✅ | Every browser run used `--mute-audio` and was announced with its estimated time. Also saved as a standing preference. |

## How I read the points (decisions — each can be undone on its own; correct any of them)

- **D1 · One story for the whole lesson: Rohan's godown and its truck.** Taking away = boxes go out on the truck; adding back
  = the truck brings them back. The same truck carries T1, T2, the guided pages and the practice game (points 4, 6, 10, 18).
- **D2 · The truck is this lesson's "bot" (point 10).** Its container's side is a slip that holds the number sentences. A right
  answer: the truck hops, its lamp flashes, a short horn. A wrong one: it shakes a little and the slip's edge goes amber (R4:
  never red). Options are **parcels** (a cardboard box with the number on its label) instead of File2's batteries.
- **D3 · Backgrounds (point 10):** guided pages — inside the godown (planks, pillars, the floor); practice — outside at the
  godown's gate (sky, road; the gate's signal and barrier stand by the truck). Drawn in CSS / SVG, light behind the content.
- **D4 · T1 (point 6):** the truck drives in from the left (clipped to the card) and stops in the godown's open door; the front
  fades and we are inside. The stock on the shelf turns into the blocks. The loading is shown ONCE, block by block: the hand
  taps each block, its boxes fly into the truck, the block stays grey (loading boxes first and then the same boxes again as
  blocks would show the take-away twice). The truck leaves, comes back, and unloads for the check (⚑ R6a).
- **D5 · Numbers made simple (point 6):** one sentence at a time on the slip, each number one crate-label card; the per-digit
  boxes show only while an answer is being filled, then join into one card. The ink of a stamp lands on the judged line's
  pill («घटाव»), never on a number.
- **D6 · T3A + T3B → one page T3 (point 8).** The bars stay at the top all page; the additions slide out left as the
  subtractions slide in; the closing shows all four side by side and glowing. 15 slides → 14.
- **D7 · Space (points 3, 5, 11, 13, 16):** one solver per block page (L2) — the biggest scale that fits every step, trying the
  hundreds in 1 or 2 rows and keeping the bigger (numbers in R11 / R13).
- **D8 · G2 (point 12):** the godown's table and the truck's side by side on top (the truck backs in, beeping); the answer
  table below with the slip beside it; the parcels on the slip's line, bottom right.
- **D9 · One tap = one block (point 14, B22)** — see R14. **D10 · Shuffle (point 15, B21)** — see R15.
- **D11 · G4 (point 17):** a compare panel (digit over digit) and two rubber stamps, words only.
- **D12 · Practice P1–P6 (point 18): «गोदाम का गेट»** (the VO says गेट). P4 (क्योंकि … इसलिए) and P5 (the slip smudged by
  water) keep their maths in the same frame.
- **D13 · Voice (point 1):** see R1 and EAR-CHECK. **D14 · Idle:** the deck's 7 s / 12 s rule from round 1 stays.
- **D15 · Engine:** File2's latest shared code (round 30) is the base (P15).
- **D16 · G1:** the truck leaves after the take-away and comes back with the boxes as the question «… कितने बॉक्स होंगे?»
  starts; the parcels stand on the slip's empty second line.
- **D17 · The band (point 16):** see R16.

## Tests (all muted)

- Mount sweep (cover + 14 pages): 0 errors.
- Play-through, every page tapping right (real clicks, waiting for each line): 13 / 13 pages reach their end, 0 errors
  (final run after the last change: see below).
- Wrong-first paths (3 wrong picks, then the reveal): G1, G2, G3, P4 — all reach their end, 0 errors.
- R14 / R15 tests: as in the rows.
- Final regression after the last change (cover + all 13 pages, right answers): every page reached its end, 0 errors
  (page times 33–109 s).

## Card diff (card.json before round 2 → now)

Changed: `slides` (every row above), `landing_hero` (R2a: kind `hto_truck` + the greeting's word times), `assets.audio` and
`assets.audio_text` (R1: the vo2 lines; the engine's own ids vo_landing / vo_pt_* / vo_cel point at the vo2 files),
`phase_distribution` (tutorial 4 → 3: a consequence of T3A + T3B → T3). Nothing else changed.

## Changed beyond the 19 points

- The 131 round-1 voice clips moved out of `assets/voiceover/` to `_archive_v1/voiceover_r1/` (local backup, as round 1 did):
  every file in `assets/` is preloaded behind the loading bar, and none of them is used any more. They are also in git history.
- `MT03A01_L02_S08_VO_manifest.xlsx` rebuilt for the new lines (`tools/r2/build_vo_manifest_r2.py`; sheet "Retired in r2"
  lists the old ones). The round-1 workbook: `_archive_v1/MT03A01_L02_S08_VO_manifest_r1.xlsx`.
- Cache version → `20261218f3r3`.

## Observations — noticed, NOT changed

- P4's story («248 लाल और 175 नीले बॉक्स … नीले बॉक्स दुकान पर उतर गए») is told by the voice and the slip only; no red / blue
  boxes are drawn. A picture of the two colours unloading would help — say if you want it.
- On the T1 / T2 / G1 pages the slip's numbers come out at the solver's smallest size (34 px), because the blocks get the
  space first (point 5). They read well on the screenshots; if the numbers should win over the blocks, that is one setting.
- File2's own clips are the SME's recordings; this lesson's are all TTS stand-ins (EAR-CHECK).

## EAR-CHECK (a person must listen before delivery)

All 131 `assets/voiceover/vo2_*.ogg` lines are TTS stand-ins (Edge hi-IN-SwaraNeural), not recordings. For File2's sound they
must be recorded the SME's way from `MT03A01_L02_S08_VO_manifest.xlsx` (sheet 1, file names = Audio Name). The truck's horn,
beeps and the gate's chime are short tones made in code (`_tone`): listen once.

## Files (round 2)

`tools/src_r2/` — `base.js` (File2's engine), `r2_art.js` (truck, goods, gate), `r2_kit.js`, `r2_godown.js` (layout + T1's
scene), `r2_inv.js` (T1 / T2 / G1), `r2_family.js` (T3), `r2_add3.js` (G2), `r2_check.js` (G3 / G4 / P1–P6), `r2_cover.js`,
`f2_style.css`, `inv_base.css`, `r2.css`, `install.py`. `tools/r2/` — `vo_r2.json`, `edge_vo_r2.py`, `vo_words_r2.json`,
`build_card_r2.py`, `build_vo_manifest_r2.py`. Rebuild: `python tools/src_r2/install.py` then
`PYTHONUTF8=1 python tools/r2/build_card_r2.py`. Nothing was committed or pushed.

---

# MT03A01_L02_S08 · Inverse Relationship of Addition & Subtraction — revise round 1

Source: `MT03A01_L02_S08_Feedback PPT.pptx` (17 pages, LXD: Saifur) + `MT03A01_L02_S08_GP_325_plus_218_check.pptx`
(one-page mock-up of Guided Practice 2, `mockup_325_plus_218.png`).
Shell, buttons, transitions, GIFs, tutorial card, 16:9 stage, block sizes and space use: from **File1**
(`MT03A01_L01_S05_Compose and Decompose`) and **File2** (`MT03A01_L02_S07 (File2)`), as the user asked.
Originals before this round: `_archive_v1/` (app.js, card.json, index.html, MT03A01_L02_S08.html, style.css, swiftpal-bridge.js,
the VO manifest, and `voiceover_superseded/` — the 29 clips this round replaced).

Status key: ✅ DONE (proof) · ⚑ FLAGGED-BACK · ⏳ PENDING · N/C (nothing asked)

**Result: 65 ✅ · 4 ⚑ (done as described, wording to confirm) · 1 N/C · 0 ⏳ — 70 rows.** “Shot NN” = `_review_shots/NN_*.png`
(also in `MT03A01_L02_S08_review_r1.pptx`, one page per screen with notes).

## Checklist

| # | page | target | change (verbatim from the deck / the user) | status | proof |
|---|---|---|---|---|---|
| S1 | user | whole lesson | "the layout, buttons and its functionality & logic (play button, next button), transition screens, animation, gifs, main rectangular area, 16:9 ration, etc can extract from my file1 … and … File2" | ✅ | app.js = File2's engine (its lines 1–7356 + 8996–9705: landing, Play, → button and its gating, phase-transition screens, Swiftie sprites/GIFs, tutorial card, nudge hand) + the new modules; style.css, index template, swifty-sprites.js, gsap from File2. Stage measured 1333 × 750 (cover probe); shots 01, 05, 06, 08 (→ after the VO), transition screen after Play. |
| S2 | user | all block pages | "the size of blocks and space utrilization must be extracted from my file1 of grade3 (Compose & decompose) and my file2" | ✅ | Blocks from File2's HTO kit (a cube as wide as a rod; rod = 100·s high; flat 499:552) in File1/File2's rooms (`HTOS.AREA` tutorial 76–1257 × 70–584, main 34–1299 × 30–716). G2's three tables are sized together (s ≈ 1.1). Shots 03, 07, 09, 12–14. |
| 1 | p1 | title page of the deck | (deck title only) | N/C | — |
| 2 | p2 | cover | "Visual: Title “जोड़ और घटाव का संबंध” over the hundred-flat, ten-rod and cube hero (the S05 / S07 art, blue / green / orange). Swiftee on the left with the speaker button." | ✅ | Unchanged cover: title + `hto_hero.webp` (100 / 10 / 1), Swiftie at the left with the speaker. Shot 01. |
| 3 | p2 | cover | "Animation if any: Swiftee waves while the greeting plays. The Play button appears and pulsates only after the VO ends; the speaker button is disabled while the VO plays." | ✅ | Probe: during the VO `#sgBtn` is `sg-waiting` (hidden) and the page is `spk-busy` (speaker greyed); at 13 s `sg-shown idle-pulse` (ltPlayIn, ltPlayPulse). Swiftie waves (shot 01). |
| 4 | p2 | cover VO | "VO: नमस्ते दोस्त! मैं हूँ स्विफ्टी! आज हम सीखेंगे कि जोड़ से घटाव की जाँच कैसे करते हैं।" | ✅ | `vo_landing` already says exactly this line (card `audio_text`); clip kept. |
| 5 | p3 | T1 step 1 | "रोहन गोदाम से सामान दुकानों में भेजता हैं। चलिए, जोड़ और घटाव की मदद से रोहन के हिसाब की जाँच करें।" — "Show an image of a warehouse with a truck coming in." | ✅ | New `vo_t1_story1`; drawn warehouse (गोदाम sign) + truck driving in, Rohan beside it. Shot 02; T1 played through (0 errors). |
| 6 | p3 | T1 step 2 | "गोदाम मे 245 बॉक्स हैं, जिनमें से एक सौ तेईस एक दुकान मे भेजने हैं।" — "Show animation like some boxes are putting inside the truck and the number 123 is written on it." | ✅ | New `vo_t1_story2`; 245 on the warehouse sign, boxes load into the truck, 123 painted on it (cues on “दो सौ पैंतालीस” / “एक सौ तेईस”). Shot 02. |
| 7 | p3 | T1 step 3 | "चलिए, ब्लॉकस की सहायता से इसको घटाना सीखते हैं। ये दो सौ पैंतालीस ब्लॉकस हैं। इनमें से एक सौ तेईस ब्लॉकस हटाते हैं।" — "Show the place value table with blocks 245. Then, ONE row of blocks; under it ONE LINE (“घटाव”): 245 and 123 are each ONE card; the answer shows 3 place-value boxes ? ? ?." | ✅ | New `vo_t1_intro_r1` + `vo_t1_sub_r1`; one table of 245, ONE line with the घटाव pill, 245 / 123 as one card each, answer ? ? ?. Shot 03. |
| 8 | p3 | T1 step 4 | "पहले तीन इकाइयाँ, फिर दो दहाइयाँ, फिर एक सैकड़ा हटाते हैं।" — "The hand taps इकाई one-by-one, दहाई one-by-one, सैकड़ा one-by-one: 3 cubes, 2 rods, 1 flat turn grey; 2, 2, 1 fill the boxes, then they" | ✅ | New `vo_t1_take_r1`; the hand takes 3 cubes, 2 rods, 1 flat one at a time (grey); 2, 2, 1 fill the boxes. Shot 03. |
| 9 | p3 | T1 step 5 | "बचे एक सौ बाईस।" — "Show animation of joining into one card 122." | ✅ | `vo_t1_left` kept (same words); the boxes join into one card 122. Shot 04. |
| 10 | p3 | T1 step 6 | "अब सोचिए — हटाए हुए एक सौ तेईस अगर वापस रख दें, तो कितने हो जाएँगे?" — "The grey (taken) blocks pulse." | ✅ | `vo_t1_predict` kept; the taken (grey) blocks pulse. Played through. |
| 11 | p3 | T1 step 7 | "चलिए, वापस रखकर देखते हैं। बचे हुए एक सौ बाईस में, हटाए हुए एक सौ तेईस जोड़ते हैं।" — "Line 2 UNDER it (pill “जाँच”): the card 122 flies DOWN to the first place, the card 123 to the second; + and =." | ✅ | `vo_t1_back` kept; line 2 under it (pill जाँच), 122 and 123 fly down, + and =. Shot 04. |
| 12 | p3 | T1 step 8 | "इकाई: दो और तीन, पाँच। दहाई: दो और दो, चार। सैकड़ा: एक और एक, दो।" — "From इकाई, the grey blocks turn coloured again; 5, 4, 2 fill the check's 3 boxes, which join into one card 245." | ✅ | `vo_t1_add_o/t/h` kept; column by column the grey blocks turn coloured; 5, 4, 2 join into 245. Shot 04. |
| 13 | p3 | T1 step 9 | "फिर से दो सौ पैंतालीस! … घटाने पर जो बचता है, उसमें हटाई हुई संख्या जोड़ें, तो शुरू की …" — "The two 245s (line 1's first number, line 2's answer) glow green; the blocks beat. Next enables after the VO." | ✅ | `vo_t1_match` / `vo_t1_rule` kept; both 245s green, the blocks beat, → only after the VO. Shot 04; played through. |
| 14 | p4 | T3 (family) · additions, step 1 | "यहाँ एक और तरीके से समझते हैं। यह एक बड़ी पट्टी, तीन सौ बासठ, की हैं।" — "The bar picture: the whole bar 362 (blue) appear only." | ✅ | New `vo_t3_intro1`; T3A shows the whole bar 362 alone first. Played through (T3A, 0 errors). |
| 15 | p4 | T3 additions, step 1 | "इसकी पट्टी, दो सौ सत्रह और एक सौ पैंतालीस की हैं" / "तो यह तीन संख्याएँ एक परिवार हैं।" — "Two part bars 217 (green) and 145 (orange); each lights as it is named." "When it calls “तीन संख्याएँ एक परिवार ”, the three rectangles should highlight altoghether." | ✅ | New `vo_t3_intro2` + `vo_t3_family`; 217 (green) and 145 (orange) light as named; all three together on “एक परिवार”. |
| 16 | p4 | T3 additions, step 2 | "सबसे बड़ी संख्या, तीन सौ बासठ, बाकी दो संख्याओं को जोड़कर बनती है।" — "The whole bar glows; then both parts." | ✅ | `vo_t3_whole` kept; the whole bar glows, then both parts. |
| 17 | p4 | T3 additions, step 3 | "दो सौ सत्रह में एक सौ पैंतालीस जोड़ें, तो तीन सौ बासठ मिलता हैं।" — "Under the bars, two addition sentences ( “जोड़”) appear one by one as per VO play: 217 + 145 = 362, then 145 + 217 = 362; the bars used light up when that number calls and till then other should grayish." | ✅ | New `vo_t3_add1_r1`; 217 + 145 = 362 appears as spoken (pill जोड़); the bars in use lit, the others grey. Shot 05. |
| 18 | p4 | T3 additions, step 4 | "और एक सौ पैंतालीस में दो सौ सत्रह जोड़ें, तब भी तीन सौ बासठ  मिलता हैं।" — "Appear one-by-one 145 + 217 = 362; the bars used light up when that number calls and till then other should grayish." | ✅ | New `vo_t3_add2_r1`; 145 + 217 = 362 the same way. Shot 05. |
| 19 | p4 | T3 additions, step 5 | "तो यहाँ हुमने 3 संख्याओं से, दो जोड़ करके देखे।" — "All four sums glow; Next enables after the VO." | ✅ | New `vo_t3_rule_add`; the page's sums glow, → after the VO. This page has two sums (D1); all four glow on p5. Shot 05. |
| 20 | p5 | T3 (family) · subtractions, step 1 | "अब इनसे घटाव करके देखते हैं।" — "The bar picture: the whole bar 362 (blue) over two part bars 217 (green) and 145 (orange); each lights as it is named." | ✅ | New `vo_t3_intro_sub`; T3B: the bars light one after another as the line plays, the two additions stay on the first row. Shot 06. |
| 21 | p5 | T3 subtractions, step 2 | "तीन सौ बासठ में से एक सौ पैंतालीस हटाएँ, तो बचे दो सौ सत्रह।" — "The subtraction sentence ( “घटाव”): 362 − 145 = 217 appear when calling it names; the part taken away is hatched." | ✅ | `vo_t3_sub1` kept; 362 − 145 = 217 appears as named, the part taken away hatched. Shot 06. |
| 22 | p5 | T3 subtractions, step 3 | "और अब तीन सौ बासठ में से दो सौ सत्रह हटाएँ, तो बचे एक सौ पैंतालीस।" — "The subtraction sentence 362 − 217 = 145 appear when clling it names; the part taken away is hatched." | ✅ | New `vo_t3_sub2_r1`; 362 − 217 = 145 the same way. Shot 06. |
| 23 | p5 | T3 subtractions, step 5 | "तो यहाँ एक जोड़ से दो घटाव बनते हैं। इसलिए घटाव की जाँच हम जोड़ से कर सकते हैं।" / "और जोड़ से घटाव की जाँच कर सकते हैं।" — "All four sums glow; Next enables after the VO." | ⚑ | New `vo_t3_rule_r1` = the FIRST closing line only; all four sums glow, → after the VO. Shot 06. ⚑ D7: the second line repeats the first — confirm. |
| 24 | p6 | T2 step 1 | "यह घटाव हल हो चुका है। तीन सौ बासठ में से एक सौ पैंतालीस हटाने पर, दो सौ सत्रह बचे।" — "The subtraction is already solved: 362 − 145 = 217 in one line (217 in green); the blocks show the finished take-away (145 grey, 217 coloured) with the exchanged ten ringed." | ✅ | `vo_t2_intro` kept; solved 362 − 145 = 217 in one line, blocks show the finished take-away with the opened ten ringed. Shot 07. |
| 25 | p6 | T2 step 2 | "क्या यह उत्तर सही है? … बचे हुए दो सौ सत्रह में, हटाए हुए एक सौ पैंतालीस वापस जोड़ते हैं।" — "The “जाँच” line under it: the cards 217 and 145 fly DOWN; its answer has 3 place boxes." | ✅ | `vo_t2_why` / `vo_t2_back` kept; जाँच line, 217 and 145 fly down, answer ? ? ?. Shot 07. |
| 26 | p6 | T2 step 3 | "इकाइयाँ: सात और पाँच, बारह इकाइयाँ।" — "इकाई lights: 5 grey cubes turn coloured — 12 cubes." | ✅ | New `vo_t2_add_o_r1`; इकाई lights, 5 grey cubes turn coloured → 12. Played through. |
| 27 | p6 | T2 step 4 | "दस इकाइयाँ मिलकर फिर से एक दहाई बन गईं! …" — "Ten cubes join into ONE rod (to दहाई); 2 goes in the इकाई box; a small green 1 appears over 217's दहाई digit (the carry)." | ✅ | New `vo_t2_carry_o_r1`; ten cubes join into one rod, 2 in the इकाई box, a green 1 over 217's दहाई digit. Shot 07. |
| 28 | p6 | T2 step 5 | "दहाइयाँ: एक, चार, और यह आई हुई एक — कुल छह दहाइयाँ। सैकड़ें: दो और एक, हुए कुल तीन।" — "दहाई: 1 + 4 + the carried 1 = 6; once tens added, the carry removed from above 1; सैकड़ा: 2 + 1 = 3." | ✅ | New `vo_t2_add_t_r1` + `vo_t2_add_h_r1`; 1 + 4 + carried 1 = 6, the carry 1 is removed, then 2 + 1 = 3. Shot 08. |
| 29 | p6 | T2 step 6 | "संख्या मिली, तीन सौ बासठ! जो शुरू मे हैं, तो घटाव सही है।" / "यहाँ घटाव की जाँच ऐसे करते हैं: बचे हुए में, घटाई गई संख्या जोड़िए। …" — "362 and 362 glow green; the rule. Next enables after the VO." | ✅ | New `vo_t2_match_r1` + `vo_t2_rule_r1`; 362 and 362 green, the rule, → after the VO, then the phase screen. Shot 08. |
| 30 | p7 | G1 Que Explan | "ये चार सौ सैंतीस ब्लॉकस हैं। इनमें से दो सौ पंद्रह ब्लॉकस हटाइए।" — "437 appears above/below the table when it calls ye 437 name; then show subtraction sign and then the number 215." | ✅ | New `vo_g1_intro_r1` + `vo_g1_sub_r1`; 437 written as named, then − and 215. Played through (G1, right and wrong, 0 errors). |
| 31 | p7 | G1 Take away (ones) | "पहले सात इकाइयों मे से पाँच इकाइयाँ हटाइए।" — "Hand nudge appear on ones blocks and removed only 5 max." | ✅ | New `vo_g1_take_o_r1`; the cubes are lit, the hand on one; only 5 can be taken (the tap zone closes at the 5th). Shot 09. |
| 32 | p7 | G1 Take away (tens) | "अब 3 दहाइयों में से 1 दहाई हटाइए।" — "Hand nudge appear on tens blocks and removed only 1 max." | ✅ | New `vo_g1_take_t_r1`; only 1 rod. Played through. |
| 33 | p7 | G1 Take away (hundreds) | "अब 4 सैकड़ों में से 2 सैकड़ें हटाइए।" / "अब बचे 222." — "Hand nudge appear on hundreds blocks and removed only 2 max. number 222 appears in the box." | ✅ | New `vo_g1_take_h_r1` + `vo_g1_left_r1`; only 2 flats; 222 in the box. Shot 09. |
| 34 | p7 | G1 Predict | "अगर हटाए हुए दो सौ पंद्रह वापस रख दें, तो कितने हो जाएँगे? सही संख्या चुनिए।" — "PREDICT FIRST (ConGov pathway 3): cards 437 / 222 / 652 pop in one by one on “सही … चुनिए”." | ✅ | `vo_g1_ask` kept; cards 437 / 222 / 652 pop in on “सही … चुनिए”, in line 2's place. Shot 10. |
| 35 | p7 | G1 WR1–3 | "हटाए हुए ब्लॉक वापस रखें, तो उतने ही हो जाएँगे, जितने हटाने से पहले थे। … हटाने से पहले चार सौ सैंतीस थे — वापस रखें, तो फिर से चार सौ सैंतीस।" — "Never red: 1) the grey blocks pulse 2) 437 lights 3) the right card lights, the hand points at it." | ✅ | `vo_g1_hint1/2`, `vo_g1_reveal` kept. Wrong-first run: a wrong card wiggles amber (shot 10), 1) the grey blocks pulse, 2) 437 lights, 3) the right card glows, the others fade, the hand points at it. |
| 36 | p7 | G1 Put back | "चलिए, वापस रखकर जाँचते हैं। बचे हुए दो सौ बाईस में, हटाए हुए दो सौ पंद्रह जोड़िए। → अब वापस रखिए — पहले इकाई के हटाए हुए ब्लॉकों पर टैप कीजिए।" — "The TEST: line 2 “जाँच” 222 + 215 = ? (222, 215 fly down); the child taps each column's grey blocks — coloured again; 7, 3, 4 written." | ✅ | `vo_g1_back`, `vo_iv_tap_*`, `vo_g1_add_*` kept; जाँच 222 + 215 = ?, the child taps each column's grey blocks back; 7, 3, 4 written. Shot 11. |
| 37 | p7 | G1 CR | "फिर से चार सौ सैंतीस — हटाने से पहले जितने थे! शाबाश! आपका अंदाज़ा सही था।" — "437 = 437 glows green; confetti." | ✅ | `vo_g1_match` + `vo_g1_correct` kept; 437 = 437 green + confetti (late: `vo_g1_correct_late`). |
| 38 | p8 + GP deck | G2 Que Explan | "ये तीन सौ पच्चीस ब्लॉक्स हैं। इनमें दो सौ अठारह ब्लॉक्स जोड़िए।" — "① Table 1 (325), then + and table 2 (218) come in as the VO names them; after the VO a new EMPTY table slides in. 325 + 218 = ? ? ?" | ✅ | New `vo_g2_intro_r1`; G2 = 325 + 218 (D2). Table 325, then + and table 218 as named, then the empty = table slides in; 325 + 218 = ? ? ?. Shot 12. |
| 39 | p8 | G2 Add (ones) | "पहले पाँच इकाइयों और आठ इकाइयों पर टैप कीजिए। … तेरह इकाइयाँ — दस इकाइयों से एक दहाई बनाइए।" — "② Hand nudge on each table's ones; the cubes move down (5 + 8 = 13). Ten are ringed → tap → ONE rod to दहाई; 3 in the box." | ✅ | New `vo_g2_add_o` + `vo_g2_make_o`; the child taps each table's ones (the hand on the first), they move down (13), ten ringed → tap → one rod; 3 written, carry 1. Shot 12. |
| 40 | p8 | G2 Add (tens) | "अब दो दहाइयों और एक दहाई पर टैप कीजिए। कुल चार दहाइयाँ।" — "Hand nudge on the tens; the rods join the new rod: 4; 4 in the दहाई box." | ✅ | New `vo_g2_add_t` + `vo_g2_sum_t`; the tens join: 4. The carry is removed once the tens are added (D10). |
| 41 | p8 | G2 Add (hundreds) | "अब तीन सैकड़ों और दो सैकड़ों पर टैप कीजिए। कुल हुए पाँच सौ तैंतालीस।" — "Hand nudge on the hundreds: 5 flats; the boxes join into ONE card 543." | ✅ | New `vo_g2_add_h` + `vo_g2_sum_h`; 5 flats; the boxes join into 543. Shot 13. |
| 42 | p8 | G2 Predict | "अगर जोड़े हुए दो सौ अठारह वापस हटा दें, तो कितने बचेंगे? सही संख्या चुनिए।" — "③ PREDICT FIRST (ConGov pathway 3): cards 325 / 543 / 761 pop in on “सही … चुनिए”." | ✅ | New `vo_g2_ask`; cards 325 / 543 / 761 pop in on “सही … चुनिए” (in line 2's place, D8). Shot 13. |
| 43 | p8 | G2 WR1–3 | "जोड़े हुए ब्लॉक हटाएँ, तो उतने ही बचते हैं, जितने पहले थे। … पहले तीन सौ पच्चीस थे — हटाएँ, तो फिर से तीन सौ पच्चीस।" — "Never red: 1) 218's blocks pulse 2) 325 lights 3) the right card lights + the hand." | ⚑ | New `vo_g2_hint1`, `vo_g2_hint2`, `vo_g2_reveal_r1`; wrong-first run: amber wiggle, 1) 218 lights, 2) 325 lights, 3) the right card + the hand. ⚑ `vo_g2_hint2` is my wording (D5) — confirm. |
| 44 | p8 | G2 Take away | "चलिए, हटाकर जाँचते हैं: पाँच सौ तैंतालीस में से दो सौ अठारह हटाइए। → तीन इकाइयों में से आठ नहीं हटतीं — एक दहाई खोलिए।" — "④ TEST line 2 “जाँच” 543 − 218 = ? ? ?. The child taps the new table column by column: a rod opens into 10 cubes; taken blocks turn grey; 5, 2, 3 written." | ⚑ | New `vo_g2_take`, `vo_g2_open_o`, `vo_g2_rm_o`, `vo_g2_rm_h` (tens: G1's `vo_g1_take_t_r1`, same words fit); जाँच 543 − 218 on line 2, a rod opens into 10 cubes, taken blocks grey; 5, 2, 3 written. Shot 14. ⚑ rm_o / rm_h are my wording — confirm. |
| 45 | p8 | G2 CR | "फिर से तीन सौ पच्चीस — जोड़ने से पहले जितने थे! शाबाश! आपका अंदाज़ा सही था।" — "325 = 325 glows green; confetti." | ⚑ | New `vo_g2_match_r1` + `vo_g1_correct` (the same words, no number); 325 = 325 green + confetti. ⚑ the late close `vo_g2_correct_late_r1` is my wording — confirm. |
| 46 | GP deck | G2 look | the mock-up: three tables stacked, labelled 325 / +218 / =, the sentence 325 + 218 = ? ? ? (pill जोड़) to their right; the blocks moved down leave greyed copies; at Predict the top two tables are greyed; band "जोड़िए, फिर हटाकर देखिए।" | ✅ | Mock-up layout: three stacked tables labelled 325 / + 218 / =, the sentence in the strip above them (D8); moved blocks leave grey copies; at Predict the top two tables grey; band “जोड़िए, फिर हटाकर देखिए।”. Shots 12–14. |
| 47 | p9 | G3 Que Explan | "यह घटाव हल हो चुका है। छह सौ चौदह में से दो सौ अड़तीस घटाने पर, तीन सौ छिहत्तर बचे।" — "Numbers only from here (ConGov pathway 3 — the tray is hidden): the solved subtraction, pill “घटाव”." | ✅ | Unchanged — the build already says this (`vo_g3_intro`), numbers only, pill घटाव. Shot 15. |
| 48 | p9 | G3 Cards | "इसकी जाँच किस जोड़ से करेंगे? सही जोड़ चुनिए।" — "Three cards, each a one-line addition: 614 + 238 / 376 + 238 / 614 + 376." | ✅ | Unchanged — `vo_g3_ask`, cards 614 + 238 / 376 + 238 / 614 + 376. Shot 15. |
| 49 | p9 | G3 WR1–3 | "जाँच में, बची हुई संख्या में घटाई गई संख्या जोड़ते हैं। … तीन सौ छिहत्तर में दो सौ अड़तीस — यही सही जाँच है।" — "WR1: 376 and 238 light as named. WR2: they pulse. WR3: the right card lights + the hand." | ✅ | Unchanged lines; wrong-first run: amber wiggle, WR1 376 and 238 light, WR2 they pulse, WR3 the right card + the hand. |
| 50 | p9 | G3 Sum | "जोड़कर देखते हैं: इकाई, दहाई, सैकड़ा — छह सौ चौदह!" — "Under the subtraction: cards 376 and 238 fly down; added place by place in 3 boxes (carries green) → one card 614." | ✅ | Unchanged — `vo_g3_sum`; 376 + 238 in 3 boxes, carries green → 614. Played through. |
| 51 | p9 | G3 CR | "शाबाश! शुरू वाली संख्या मिल गई — सही जाँच चुनी।" — "614 and 614 glow green; confetti." | ✅ | Unchanged — `vo_g3_correct`; 614 and 614 green + confetti. |
| 52 | p10 | G4 Que Explan | "यह घटाव किसी ने हल किया है: चार सौ बावन में से दो सौ सैंतीस घटाने …" — "Solved in one line: 452 − 237 = 225 (slip: the borrowed ten forgotten)." | ✅ | Unchanged — `vo_g4_intro`; 452 − 237 = 225 in one line. Shot 16. |
| 53 | p10 | G4 Check | "बचे हुए दो सौ पच्चीस में, घटाए गए दो सौ सैंतीस जोड़िए।" — "Line 2 under it: 225 + 237 = ? (numbers fly down)." | ✅ | Unchanged — `vo_g4_back`; 225 + 237 = ? under it. Shot 16. |
| 54 | p10 | G4 Total | "जोड़ने पर कितने होंगे? सही संख्या चुनिए। → पहले इकाई जोड़िए, फिर दहाई, फिर सैकड़ा। → इकाई: पाँच और सात, बारह — इकाई में दो, एक दहाई आगे। …" — "Cards 462 / 452 / 352 → the same ladder as Guided 2; 462 is filled." | ✅ | Unchanged — cards 462 / 452 / 352 with the ladder; wrong-first run checked; 462 filled. Shot 16. |
| 55 | p10 | G4 Stamp | "अब जोड़ के उत्तर को घटाव की पहली संख्या से मिलाइए। उत्तर सही है या गलत?" — "Two buttons: ✓ सही (green) and ✗ गलत (orange — never red)." | ✅ | Unchanged — ✓ सही (green) / ✗ गलत (orange). Shot 16. |
| 56 | p10 | G4 WR (stamp) | "दोनों संख्याओं के अंक एक-एक करके मिलाइए। → चार सौ बासठ और चार सौ बावन — दहाई के अंक अलग हैं: छह और पाँच। संख्याएँ मेल नहीं खातीं। संख्याएँ मेल नहीं खातीं, तो उत्तर गलत है।" — "WR1: the digit pairs light one by one. WR2: both numbers amber, the दहाई digits marked, गलत lit + the hand." | ✅ | Unchanged — wrong-first run: WR1 the digit pairs light, WR2 both numbers amber with the दहाई digits marked, गलत lit + the hand. |
| 57 | p10 | G4 End | "सही पकड़ा! जाँच में चार सौ बासठ आया, चार सौ बावन नहीं — तो उत्तर गलत था। …" — "“✗ गलत” stamp; the answer becomes 215, the check 215 + 237 = 452 — both green." | ✅ | Unchanged — ✗ गलत stamp, 215 and 215 + 237 = 452 green. Played through. |
| 58 | p10–p16 | all guided / practice pages | "*Idle - no tap: 7 s pulse (+ hand on a tap target), 12 s the question again" | ✅ | Every guided / practice step uses the 7 s pulse + hand / 12 s question-again rule (`HTOI.idle`). The old “idle” clips were dropped: at 12 s the step's own line repeats. |
| 59 | p11 | P1 (586 − 243 = 343) | "यह दुकान का रजिस्टर है! …" — "THE GAME (ConGov pathway 2): a shop's stock register (दुकान का रजिस्टर, pens) — शुरू में 586, भेजे 243, बचे 343 written as one line on a register page: 586 − 243 = 343, a label under each number." | ✅ | Unchanged — the register page, 586 − 243 = 343, a label under each number. Shot 17. |
| 60 | p11 | P1 Check | "जाँच के लिए, बचे हुए में भेजे हुए जोड़िए।" — "The “जाँच” line (बचे + भेजे = ?) is written under the subtraction, the numbers flying down; a label under each number." | ✅ | Unchanged — `vo_iv_pr_back`; the जाँच line with labels, numbers fly down. Shot 17. |
| 61 | p11 | P1 Type total | "जोड़ लिखिए — पहले इकाई का अंक। → पहले इकाई जोड़िए, फिर दहाई, फिर सैकड़ा। → इकाई: तीन और तीन, छह। … → चमकता हुआ बटन दबाइए।" — "Keypad: typed इकाई first into 3 place boxes; right → they join into ONE card. WR1: the places light in order; WR2: each column lit as named (carries in green); WR3: only the right key works and the hand walks through the keys." | ✅ | Unchanged — keypad (File1's, beside the register), इकाई first; wrong-first run: a wrong total shows amber and clears; the ladder ends with only the right key working + the hand. |
| 62 | p11 | P1 Stamp + End | "अब जोड़ को शुरू की संख्या से मिलाइए। हिसाब सही है या गलत?" — "✓ सही / ✗ गलत pop in on “सही”; help as Guided 4 (pairs → compare + the hand)." · "हिसाब सही है! जोड़ने पर शुरू के पाँच सौ छियासी फिर से मिल गए।" — "A “✓ सही” stamp; both numbers glow green; confetti." | ✅ | Unchanged — ✓ सही / ✗ गलत pop in on “सही”; ✓ सही stamp, both green + confetti. Shot 17; wrong-first run checked. |
| 63 | p12 | P2 (471 / 156 / 325, wrong record) | "अगला पन्ना। शुरू में चार सौ इकहत्तर, भेजे एक सौ छप्पन, बचे तीन सौ पच्चीस। जाँचिए!" … keypad / stamp as P1 … "आपने गलती पकड़ ली! …" — "A “✗ गलत” stamp; the right answer is written in green and the check is redone — it matches." | ✅ | Unchanged — ✗ गलत stamp, 315 written green, the check redone. Shot 18. |
| 64 | p13 | P3 (730 / 384 / 346, two carries) | "अगला पन्ना। शुरू में सात सौ तीस, भेजे तीन सौ चौरासी, बचे तीन सौ छियालीस।" … keypad / stamp as P1 … "हिसाब सही है! सात सौ तीस फिर से मिल गए।" — "A “✓ सही” stamp; both numbers glow green; confetti." | ✅ | Unchanged — two carries; ✓ सही + confetti. Shot 19. |
| 65 | p14 | P4 (क्योंकि … इसलिए) | "दुकान में दो सौ अड़तालीस लाल और एक सौ पचहत्तर नीले पेन थे — कुल … अब कितने बचे? …" — "Line 1: 248 + 175 = 423 (pill “क्योंकि”, labels लाल / नीले / कुल). Line 2: 423 − 175 = ? (pill “इसलिए”) — 423 and 175 fly DOWN from the addition. No working: read it from the addition." · "Cards 248 / 175 / 598 under the register." · WR1–3 "चार सौ तेईस, दो सौ अड़तालीस और एक सौ पचहत्तर को जोड़कर बना है। … दो सौ अड़तालीस बचे।" · CR "शाबाश! दो सौ अड़तालीस लाल पेन बचे — बिना घटाए!" — "248 is written after the subtraction's “=”; it glows green with the addition's 248." | ✅ | Unchanged — क्योंकि / इसलिए lines with labels, cards 248 / 175 / 598 under the register, 248 green after “=”. Shot 20; wrong-first run checked. |
| 66 | p15 | P5 (smudged start) | "अरे! रजिस्टर पर पानी गिर गया, शुरू की संख्या मिट गई। …" — "The register's start is smudged (hatched ? ? ?); भेजे 258, बचे 147" · "शुरू की संख्या वापस बनाइए: बचे हुए में, भेजे हुए जोड़िए।" — "its total is labelled “शुरू में”." · keypad as P1 · "शुरू में चार सौ पाँच पेन थे! मिटी हुई संख्या मिल गई।" — "405 flies UP into the smudged start; both glow green." | ✅ | Unchanged — hatched start, total labelled शुरू में, keypad, 405 flies up into the start, both green. Shot 21; wrong-first run checked. |
| 67 | p16 | P6 (905 / 467 / 438) | "आखिरी पन्ना। शुरू में नौ सौ पाँच, भेजे चार सौ सड़सठ, बचे चार सौ अड़तीस।" … keypad / stamp as P1 … "हिसाब सही है! पूरा रजिस्टर जाँच लिया — आप तो हिसाब-मास्टर बन गए!" — "A “✓ सही” stamp; both numbers glow green; confetti." | ✅ | Unchanged — ✓ सही + confetti. Shot 22. |
| 68 | p17 | End screen | "शाबाश! आपने कर दिखाया।" — "Visual: the standard Swiftee end animation (the live games' celebration sprite) with confetti. The VO plays as soon as the end screen loads; no score or timer is shown." | ✅ | Unchanged — File2's Swiftie celebration sprite with confetti; `vo_cel` starts on load (playing at 0.6 s); no score / timer element. Shot 23. |

## How I read the points (decisions — correct me if any is wrong)

- **D1 · Page order follows the deck.** The deck shows T1 (p3) → the family (p4 additions, p5 subtractions) → T2 (p6). The
  build had T1 → T2 → T3. The new order is T1 → T3a → T3b → T2 → G1 … P6 → end. T3 becomes **two pages**: additions (p4)
  and subtractions (p5). That makes 4 tutorial pages (were 3).
- **D2 · Guided 2 is now 325 + 218, then check by taking away.** p8's text and the separate GP deck both describe the addition
  first (the old page was 543 − 218, already solved). The band reads "जोड़िए, फिर हटाकर देखिए।" as in the mock-up.
- **D3 · Voice.** All of File3's lines are the temporary Windows voice (Kalpana; manifest Notes). New and changed lines are
  made with the same voice (Microsoft Kalpana, OneCore, normal rate → Opus mono 48 kHz), so the lesson keeps one voice.
  Lines the deck did not change keep their clips.
- **D4 · Spelling slips fixed in the spoken text only** (meaning unchanged): भेजता हैं → भेजता है · मे → में · ब्लॉकस → ब्लॉक्स ·
  सैकड़ें → सैकड़े · हुमने → हमने · मिलता हैं → मिलता है · की हैं → की है · "इसकी पट्टी … की हैं" → "इसकी पट्टियाँ … की हैं" ·
  "जो शुरू मे हैं" → "जो शुरू में थी". Digits in a line are spoken as words (245 → दो सौ पैंतालीस, 3 → तीन): numbers are
  always shown as digits and said in Hindi words.
- **D5 · "…" in a deck line = the build's line continues there** (T1 step 9, T2 steps 2/4/6, the WR lines). For G2's WR2, which
  had no line before, I wrote one on G1's pattern (flagged below).
- **D6 · Idle: the deck's 7 s / 12 s rule** (7 s: the target pulses, the hand on a tap target; 12 s: the question again) on every
  guided and practice page. File2's 12-second rule stays only where the shell runs its own screens.
- **D7 · p5's two closing lines say the same thing** ("इसलिए घटाव की जाँच हम जोड़ से कर सकते हैं।" / "और जोड़ से घटाव की
  जाँच कर सकते हैं।"). I use the first one only, so the idea is not said twice in a row. ⚑ Please confirm.
- **D8 · G2 layout.** Both number sentences sit in the strip at the top, right of Swiftie's circle; the three tables fill the room
  below, sized together. At Predict the cards stand where line 2 will be written (as on G1), so nothing jumps.
- **D9 · No heading on the tutorial pages**, as in File2 (the tutorial card is the frame). The bars and the table use that room.
- **D10 · G2's carry 1 goes once the tens are added** — the deck asks this for T2 (p6 step 5); G2 does the same.
- **D11 · Confetti only where the deck says it:** G1, G2, G3 and the ✓ सही ends of P1, P3, P6. Not on G4, P2, P4, P5.
- **D12 · The 12-second idle repeats the step's own line** (deck: “12 s the question again”), so the two generic idle clips
  `vo_iv_idle_take` / `vo_iv_idle_back` are no longer used.
- **D13 · Replaced clips are kept, not deleted:** the 29 clips no longer used are in `_archive_v1/voiceover_superseded/`.
- **D14 · T1 story picture.** The warehouse and the truck are drawn in code (shapes), Rohan is the existing `char_rohan_full.webp`.
  I added a sign on the warehouse showing 245 so the number the line names has something to point at (the deck names only
  the truck's 123). ⚑ Please check the look — real art can replace the drawing later.
- **D15 · G2 reuses two G1 clips whose words fit exactly:** `vo_g1_take_t_r1` (“अब तीन दहाइयों में से एक दहाई हटाइए।” — G2 also has
  3 tens after opening one) and `vo_g1_correct` (“शाबाश! आपका अंदाज़ा सही था।”, no number in it).

### Flagged back (please confirm)

1. **D7 / row 23** — only the first of p5's two closing lines is used.
2. **Row 43** — `vo_g2_hint2` “जोड़ने से पहले कितने थे? जोड़ में सबसे पहले लिखी संख्या देखिए।” (the deck gives no WR2 line for G2).
3. **Row 44** — `vo_g2_rm_o` “अब तेरह इकाइयों में से आठ इकाइयाँ हटाइए।” / `vo_g2_rm_h` “अब पाँच सैकड़ों में से दो सैकड़े हटाइए।” (the deck
   writes only the ones' exchange line).
4. **Row 45** — `vo_g2_correct_late_r1` “जोड़े हुए हटाए, तो शुरू की संख्या मिल गई।” (G1's pattern, for after a wrong pick).
5. **D14** — the drawn warehouse / truck and the 245 sign.

## Card diff (gate) — `_archive_v1/card.json` → `card.json`

| change | fields | maps to |
|---|---|---|
| slide order T1, T2, T3 → T1, **T3A, T3B**, T2 | T3 removed, T3A / T3B new | rows 14–23, D1 |
| `phase_distribution.tutorial` 3 → 4 | 1 | consequence of D1 |
| `signals_expected` + `hto_add3_checked`, `hto_add3_moved`, `pv_block_removed`, `pv_ten_opened` | 1 | consequence of rows 31–33, 38–45 (new actions) |
| T1: 5 audio ids, `story: true`, `prompt_hi` → "" , cue timings | 28 | rows 5–8, D9; cues = timing of the new clips |
| T2: 6 audio ids, `prompt_hi` → "", cue timings | 23 | rows 26–29, D9 |
| G1: 6 audio ids, `idle_take` / `idle_back` removed, cue timings | 19 | rows 30–33, row 58 / D12 |
| G2: type `HTO_INV` → `HTO_ADD3`, a 543 → 325, options → 325 / 543 / 761, prompt → “जोड़िए, फिर हटाकर देखिए।”, eis iconic → enactive, 21 audio roles, old data fields dropped | 42 | rows 38–46, D2, D8, D15 |
| G3, G4, P1–P6, CEL | **0** | the deck's text for these pages is what the build already had |
| `assets.audio` / `audio_text`: +43, −29, 0 edited in place | — | consequence of the new / replaced lines (D3, D13) |

Every difference maps to a row or is a listed consequence. **Unmapped differences: none.**

## Changed beyond the deck (scope-creep check)

- The shell itself (S1, S2 — the user's own request, not the deck): File2's engine, CSS, buttons, transitions, Swiftie and block kit.
- D9 (no tutorial headings), D10 (G2 carry), D11 (confetti placement), D12 (idle clips), D14 (the 245 sign), D15 (clip reuse) —
  each is a reading of a deck rule; listed above so they can be reversed.
- `eis` of G2 iconic → enactive: a label that follows the new hands-on G2.
- Nothing else changed: G3–P6 and the end page are byte-identical in the card.

## Receipt (`verify_bundle.py . --delivery`)

` 14 pass · 5 FAIL · 4 warn`

The 5 FAILs and 4 warns are the factory engine's checks that do not fit the File1/File2 shell. **File2 itself gives the same 5 FAILs**
(checked on a scratch copy):
- *CSS token --bg:#FAF7F1* — File2's stage is white (`--bg:#FFFFFF`, its lead-review note); kept with the shell.
- *Voice-over: all 131 lines have real audio* — the check looks in `assets/Audio/`; this engine plays `assets/voiceover/`, where all
  131 clips exist (checked file by file).
- *Engine UI assets in assets/UI* — a default path the card's `end_anim.base` overrides; Swiftie's art is in `assets/gif` / `assets/swifty`.
- *Optimized dist/ under 10 MB* — this lesson ships like File2 (the folder through Vercel, `.vercelignore`); see Observations.
- *Every slide SPEAKS its prompt* — this engine names its voice roles `intro` / `ask` / …, not `prompt`; every page speaks.
- warns: mechanic variety (the deck's tests are picks / keypads; G1 and G2 also have block taps), engine / CSS content-sync (no
  factory copy alongside), hint button (this shell has no hint button; help comes on wrong tries).

## EAR-CHECK — play these before delivery

All 43 new / reworded lines are **Microsoft Kalpana (Windows) stand-ins**, like every File3 line (D3). Real recordings come
from the VO manifest (`MT03A01_L02_S08_VO_manifest.xlsx`: 127 lines to record; the 43 are marked “r1”; 29 retired lines on
the sheet “Retired in r1”). Please listen to:
`vo_t1_story1`, `vo_t1_story2`, `vo_t1_intro_r1`, `vo_t1_sub_r1`, `vo_t1_take_r1`, `vo_t3_intro1`, `vo_t3_intro2`, `vo_t3_family`,
`vo_t3_add1_r1`, `vo_t3_add2_r1`, `vo_t3_rule_add`, `vo_t3_intro_sub`, `vo_t3_sub2_r1`, `vo_t3_rule_r1`, `vo_t2_add_o_r1`,
`vo_t2_carry_o_r1`, `vo_t2_add_t_r1`, `vo_t2_add_h_r1`, `vo_t2_match_r1`, `vo_t2_rule_r1`, `vo_g1_intro_r1`, `vo_g1_sub_r1`,
`vo_g1_take_o_r1`, `vo_g1_take_t_r1`, `vo_g1_take_h_r1`, `vo_g1_left_r1`, `vo_g2_intro_r1`, `vo_g2_add_o`, `vo_g2_make_o`,
`vo_g2_add_t`, `vo_g2_sum_t`, `vo_g2_add_h`, `vo_g2_sum_h`, `vo_g2_ask`, `vo_g2_hint1`, `vo_g2_hint2`, `vo_g2_reveal_r1`,
`vo_g2_take`, `vo_g2_open_o`, `vo_g2_rm_o`, `vo_g2_rm_h`, `vo_g2_match_r1`, `vo_g2_correct_late_r1`.
No sound effect was synthesized: the sfx added are File2's own files.

## Verification

- **Driver:** headless Chromium at 1333 × 750, audio muted, real mouse clicks at element centres. It waits while a line plays and
  taps what the page lights (blocks, cards, keys, →). “Right” = right answers; “wrong-first” = 3 wrong picks / 3 wrong digits first.
- **Right, every page:** all 15 pages played to the next page, 0 page errors (T1–G4 on the final build; P1–P6 before the
  amber fix below, which touches only a wrong tap). Cover probed (Play waits for the VO, then pulses) and the end page probed.
- **Wrong-first:** G1, G2, G3, G4, P1, P4, P5, P6 — 0 errors; each help step seen in the captures (amber, the lit numbers, the
  glowing right card + the hand, the keypad's amber total and the hand on the right key).
- **Fixed during verification (my own defect):** a wrong pick only shook — the shared card helper set File2's unstyled `.wrong`
  hook. It now uses File2's amber class (`pvh-amber`, as File2's own cards); re-checked on G1, G3 and P1 (amber in the shots).
- `index.html` = `MT03A01_L02_S08.html` (byte-identical); cache-bust `20261217f3r2`.
- **Not checked by machine:** how the clips sound (muted runs; their word timings were measured), a real touch device, and the
  exact 7 s / 12 s timings (the hand and pulse appear in the captures, not timed with a clock). A person should play it once.
- Sibling regression: not applicable — each File lesson carries its own app.js; File1 and File2 were only read.

## Observations — noticed, NOT changed

The game was left exactly as the deck and the user's request specified on these:
1. **Size:** `assets/` is 22 MB (Swiftie sheets 9.8 MB), the same as File2's, which ships through Vercel. Over the 10 MB guideline
   for zipped delivery; no dist was made because File2 has none.
2. **Deck p3 step 8** — its visual note is cut off (“…then they”); read with step 9 as “join into one card 122”.
3. **Deck p5** numbers its steps 1, 2, 3, 5 (no 4); nothing seems missing.
4. **Deck p4 step 5** says “All four sums glow”, but p4 has two sums; both glow there and all four glow on p5 (row 19).
5. **Keypad pages:** keys tapped during the ~1 s amber flash of a wrong total are ignored (the feedback is playing); a fast child
   may feel a key did nothing.
6. The factory receipt does not know the File1/File2 shell (5 FAILs on File2 too); a File-shell profile would make it useful here.
7. Running several headless play-throughs at once can log `ERR_CONNECTION_REFUSED` from the local test server; a single run is clean.

## How to rebuild (all in `tools/`, none of it shipped — `.vercelignore`)

- `PYTHONUTF8=1 python tools/build_card_r1.py` — writes `card.json`, `index.html` and `MT03A01_L02_S08.html` (identical) from
  `_archive_v1/card.json` + the r1 changes, with cue times from `tools/vo_words_r1.json`; cache-bust `VER` at its top.
- `python tools/src_r1/install.py` — joins File2's engine (`base.js`) + `l1_htoi.js` … `l5_check.js` into `app.js`, and File2's CSS +
  File3's old block + `inv_r1.css` into `style.css`; checks that app.js parses. (Re-running it gives byte-identical files.)
- `PYTHONUTF8=1 python tools/build_vo_manifest_r1.py` — rebuilds the VO manifest from the card.
- New lines' text: `tools/vo_r1.tsv`.
