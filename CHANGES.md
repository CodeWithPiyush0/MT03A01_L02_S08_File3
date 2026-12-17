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
