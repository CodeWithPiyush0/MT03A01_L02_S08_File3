# codex.md: art for T1–T3, the G1–G4 backdrop and Rohan (P1–P6) of MT03A01_L02_S08 (File3, the inverse relationship)

This is the brief for Codex, or any image model, to paint the lesson's pictures: T1–T3 (round 5), the room behind G1–G4
(round 7) and, new in round 8, Rohan, the boy who brings his slips to the bot on P1–P6. It matches the build of 2026-12-22
(round 8, part 2, `VER 20261222f3r8b`).

**Start with "Round 8: what to make now" below.** Round 7's backdrop and round 5's 7 pictures are already in `assets/codex/`.
Their sections further down stay as the reference for their sizes, zones and guides.

## Round 8: what to make now — Rohan (6 files)

P1–P6 are Rohan's slips at the Scanner bot. Before the maths, Rohan walks in (he runs on P3 and P6), posts his slip into a
slot on the bot's side, waves and leaves. After the maths, he comes back, takes his receipt and cheers (a jump or a sway).
Today the page draws him from plain shapes. These six pictures give him a painted look. Apart from Swiftie, he is the
lesson's only character.

**He moves, so he comes in parts.** The page turns his arms at the shoulders: forward to post the slip, up to wave, and
swinging as he walks. It turns his legs at the hips, bobs him as he walks, and flips him to walk out to the left. Each
part is one still picture, and the page moves it round its pivot. **The page draws his face**, as it does the truck's eyes
and smile, because the face changes with his mood: a smile, a big grin, happy closed eyes, an "oops".

| # | File | Size (px) | Pivot in the file (px) | Guide | What it is |
|---|---|---|---|---|---|
| 9 | `assets/codex/rohan_head.webp` | 390 × 372 | the head's middle, (195, 198) | `rohan_head_guide.png` | the head, hair, ears and neck; the face is plain skin |
| 10 | `assets/codex/rohan_body.webp` | 270 × 372 | shoulders (30, 72) and (240, 72); hips (90, 312) and (180, 312) | `rohan_body_guide.png` | the T-shirt and the shorts, with no arms or legs |
| 11 | `assets/codex/rohan_arm_back.webp` | 108 × 300 | the shoulder, (54, 36) | `rohan_arm_back_guide.png` | the far arm (on the left of the screen): sleeve, arm and hand, hanging down |
| 12 | `assets/codex/rohan_arm_front.webp` | 108 × 300 | the shoulder, (54, 36) | `rohan_arm_front_guide.png` | the near arm (on the right): sleeve and arm, with no hand |
| 13 | `assets/codex/rohan_hand.webp` | 84 × 84 | its middle, (42, 42) | `rohan_hand_guide.png` | the near arm's hand: a loose fist that holds the slip |
| 14 | `assets/codex/rohan_leg.webp` | 120 × 294 | the hip, (42, 18); the soles on the line y = 285 | `rohan_leg_guide.png` | one leg with its shoe; the page uses it for both legs |

All six are **transparent**. Each is 3 px for every unit of his 150 × 320 drawing, which is about 2.6× his size on the
page (he stands about 172 × 368 px). **A pivot must stay at exactly its pixel**, or the part comes loose when it turns.

**The whole boy:** `codex_guides/rohan_rig_guide.png` (450 × 960) shows how the six parts fit together. It marks every
part's box (orange dashed), every pivot (magenta), the face zone (blue dashed) and the floor (green line). Give it to the
image model along with each part's guide, so the six parts match.

**His look.** A boy of about 8 or 9, Indian, with warm brown skin and short black hair with a little curl on top. His
round head is big, in children's-book proportions like the stand-in's. He wears a purple T-shirt with one yellow band
and a white collar line, navy shorts, and dark sneakers with white soles. The head, arms, hand and legs share one skin
tone. No logos, text or numbers on his clothes. He must read clearly at his size on the page, so use big, simple shapes.
The page's face has dark eyes with a white glint, soft pink cheeks and a brown mouth. Paint the head so they sit well
on it.

**Part by part:**

- **Head (#9):** keep the blue dashed zone plain skin. The page draws his eyes, eyebrows, cheeks and mouth there; the
  guide shows them faintly. The hair stays above the zone. The neck reaches down past the orange dashed line, onto the
  T-shirt's collar: the page draws the head over the body.
- **Body (#10):** the front of him, from the collar to the bottom of the shorts. The green dashed circles show where the
  arms' round sleeves sit over the shirt, so the shirt there can stay plain. The magenta crosses at the bottom are where
  the legs join, hidden under the shorts. The orange dashed box at the top is where the neck covers the collar.
- **Arms (#11, #12):** straight down from the pivot. The top of each arm is a **round sleeve cap centred on the pivot**
  (the green dashed circle), so the arm can turn right up (the page turns it as far as 165°) with no gap at the shoulder.
  The far arm's sleeve is a shade darker, because it is behind him. The near arm stops at the wrist: its hand is #13 (the
  orange dashed circle).
- **Hand (#13):** seen from the side, the fingers curled as if they hold a sheet of paper. The page draws the slip under
  the hand (blue dashed: the slip's corner), so the fingers lie over the slip's top-left corner.
- **Leg (#14):** a straight leg, the shoe pointing right (the way he walks to the bot). Above the orange dashed line the
  leg is under the shorts, so keep its top a plain rounded end: it turns 22° each way at the hip, with no gap. The soles
  sit on the green line, which is the floor.

**No code change is needed.** The page switches each part to its picture once the file is on disk (`pic` in `R8.rohan`,
`tools/src_r2/r8_rohan.js`), and P1–P6 load the pictures with the page. Each part switches on its own, so deliver all six
together: a mix of painted and drawn parts would look odd. On 2026-12-22 this was tested with stand-in pictures made from
the drawing: every part sat in its place in every pose, from walking in to cheering.

Make the six as one set: the head and the body first (they set his look), then the arms and the hand, then the leg.

**The guides' key** (`codex_guides/rohan_*_guide.png`, each at its file's exact size):

- **Magenta cross and ring:** the pivot. The page turns the part round this point (a shoulder, a hip) or places it by
  this point (the head's middle, the hand's middle).
- **Blue dashed:** the page draws over this, so keep it plain (the face on the head, the slip's corner under the hand).
- **Green:** a dashed circle is a round sleeve cap that turns in place at the shoulder; a solid line is the soles, on
  the floor.
- **Orange dashed:** where another part covers this one (the shorts over the legs' tops, the hand over the arm's end,
  the neck over the collar). On the rig guide, the orange dashed boxes are the six parts' boxes.

To redraw the guides after a change to his drawing, run `PYTHONUTF8=1 python tools/r2/make_codex_guides_r8.py . codex_guides`
from the project root. It needs Playwright, runs muted and takes about 15 seconds. Add `bare` (with another output folder)
to save plain transparent stand-ins for testing the hooks.

## Round 7: the G1–G4 backdrop and T1's front (2 files)

The G1–G4 backdrop is drawn by the page: cream stripes, three posts and a floor strip. It looks basic, so one painted room
replaces it. T1's godown front was kept very plain in round 5, so it gets a richer redraw. Both stay optional: the page keeps
its drawn wall until `bg_godown.webp` exists, and keeps round 5's front until the file is replaced.

| # | File | Size (px) | Box on the page | Transparent? | Guide | Note |
|---|---|---|---|---|---|---|
| 8 | `assets/codex/bg_godown.webp` | 2666 × 1500 | the whole stage, 1333 × 750 at (0, 0), on G1, G2, G3 and G4 | no | `bg_godown_guide.png` (new in round 7) | new — make this first |
| 1 v2 | `assets/codex/t1_godown.webp` | 1200 × 1064 | as #1: 600 × 532 at (688, 112) | yes: the same zones as #1 | `t1_godown_guide.png` (unchanged) | a redraw: replaces round 5's file |

**No code change is needed.** The page already uses `bg_godown.webp` once it is on disk (`r4.css` section 9, `.pic-bg_godown`),
and `t1_godown.webp` keeps its name.

**T1's inside (`t1_inside`) is not redrawn.** On screen the rack covers its whole wall and only its floor shows. The new
backdrop uses the same floor, so G1–G4 read as the room the truck drove into.

**The guide for #8** (`codex_guides/bg_godown_guide.png`, at the file's exact size) has its own key:

- **Blue:** the page's content covers this at some moment. Keep it plain and low in contrast.
- **Orange dashed:** where the backdrop stays in view. The few details go here.
- **Green line:** where the wall meets the floor.

It was made from muted play-throughs of G1–G4, not by `make_codex_guides_r5.py`. After a layout change on G1–G4, ask for it
to be redrawn the same way.

### 8. `bg_godown`: the room behind G1–G4 (opaque)

**What covers it.** The page puts a lot in front of this picture. Across the four pages this covers about 84% of the picture
at some moment: the blue area in the guide, measured from muted play-throughs of G1–G4 on build r7a.

- the instruction band across the top, with Swiftie's circle at the top left;
- the big place-value table (G1, G2);
- the bot: low and wide at the bottom left on G1/G2, large in the middle on G3/G4;
- the answer chips;
- the truck, which parks at the bottom right on G1/G2.

**What stays in view.**

- the left wall, file x 0–356, y 340–920 (the left orange box);
- the right edge, file x 2570–2666, y 120–1080 (the right orange box);
- the floor, in the gaps between the bot, the chips and the truck;
- on G3/G4, more of the wall around the bot.

On screens wider than the stage, the page mirrors the picture's edges out past it, so the edges show more than the guide
suggests.

**The layout:**

- **The wall meets the floor along one straight line at file y 1360** (green line). The bot and the truck stand on the floor,
  at about file y 1470–1490.
- **The wall** (above the line): warm cream planks running across (`#FBEFD9`, joints `#F3E1C2`), with a few honey-wood posts
  (`#EBD3AB`). It must be **plain and low in contrast inside the blue area**: it shows between the table, the bot and the
  chips, and anything busy there competes with the blocks and the numbers.
- **The floor** (below the line): light wooden planks running across, like T1's inside (`#DBC6A2`). It darkens a little to
  about **`#DCC197` at the bottom edge**, the colour the page fills in under the stage on tall screens.
- **The details go only in the orange boxes:**
  - on the left wall, one tall window with soft daylight;
  - at the right edge, the side of a big rolled-down shutter door (grey-blue `#9FB3C8`), where the truck comes and goes.
  - A wooden ceiling beam may run along the very top (file y 0–110); the band covers it most of the time.
- **No goods.** No boxes, crates, sacks, shelves or stacks anywhere. The lesson turns boxes into blocks (a heap of 100, a
  bundle of 10), so painted boxes would compete with the ones the child counts.
- Soft, even light, a little lighter in the middle, no strong shadows. Opaque, edge to edge.

```
Prompt (bg_godown): Flat vector children's-book illustration of the inside of a small, friendly warehouse (a godown), seen
straight on, as a calm background for an 8-year-old's maths lesson. A warm cream back wall (#FBEFD9) of soft horizontal
wooden planks with a few honey-coloured wooden posts (#EBD3AB), meeting a light wooden plank floor (#DBC6A2, a little
darker, #DCC197, at the bottom edge) along one straight horizontal line at y 1360. On the far left, one tall window with
soft daylight; at the far right edge, the side of a big rolled-down grey-blue shutter door; a wooden ceiling beam along the
very top. The middle of the wall is plain, even and low in contrast. Soft, even light, gently lighter in the centre. No
boxes, crates, sacks, shelves or goods, no people, no text, no numbers. Opaque, edge to edge. Exactly 2666 x 1500 px. Match
the attached guide: keep the blue area plain; the window goes in the left orange box and the shutter in the right orange
box; the floor line is the green line.
```

### 1 v2. `t1_godown`: a richer front (transparent)

Same file, size, box, guide and zones as #1 below. All of #1's rules stand:

- the door opening is a transparent cut-out;
- the sign area stays plain;
- the jambs and the lintel stay where they are;
- the wall right of the door is opaque;
- everything outside the building is transparent.

What changes is the character of the free parts:

- **The roof edge:** a corrugated metal edge with a gutter instead of the flat slab. It stays within file y 0–52, with a
  straight bottom edge.
- **Vents:** a row of three small, high vent windows with dark glass, right of the sign area, at file x 840–1160, y 150–250.
- **A lamp:** a small round wall lamp above the door's lintel, at file x 150–210, y 270–320.
- **A drain pipe** running down from the gutter at file x 1090–1120.
- **The base strip** in a muted blue, at file y 1024–1056, right of the door.
- **The wall:** soft vertical ribs and a little gentle weathering. No boxes or goods by the wall.

The camera zooms in through the door until the godown fills the screen, so the parts near the door must look good large.

```
Prompt (t1_godown v2): Flat vector children's-book illustration of the front of a small, friendly warehouse (a godown)
seen exactly from the front, for an 8-year-old's maths lesson. One tall rectangular building: a corrugated light-blue metal
roof edge (#5B8FC9 with darker #3F72A6 ridges) with a gutter along the top, cream walls (#FFF1DA) with soft vertical ribs and
light, gentle weathering, a row of three small high vent windows with dark glass on the right, a drain pipe running down
near the right side, a muted blue base strip along the bottom, and a small round wall lamp above the doorway. At the
bottom-left corner, flush with the building's left edge, a narrow tall doorway with a light wooden frame (#E2B985): the
doorway itself is a fully transparent cut-out (nothing inside it), with a rolled-up grey shutter at its very top. The
building runs off the right edge of the canvas. No sign, no text, no people, no truck, no boxes, no shadows on the ground.
Transparent background everywhere outside the building. Exactly 1200 x 1064 px. Match the attached guide's layout: the
door opening at x 42-304, y 354-1056 stays transparent; keep the area x 372-780, y 120-292 plain.
```

## Round 5 (done): the 7 T1 pictures

The rest of this brief is round 5's. Its "How it works", "Style", "Don't make these" and "After adding the files" sections
apply to round 7's and round 8's pictures too.

### What needed art

- **T1 (the story)** needs **7 pictures**. The truck drives along a road to Rohan's godown and in through its door. The camera follows it inside, where the rack becomes the place-value table.
- **T2 and T3 need no pictures.** They show only the table, the blocks, the digit cards and the number bars, and the page draws all of those itself.

**Every picture is optional.** The page draws every piece in code today, and it keeps a drawn piece until its picture exists. Any subset of the 7 works, and a picture never changes what happens on the page.

**No spritesheets.** Everything moves as one still picture. The layers slide and zoom, the truck drives and its wheels spin, and the page moves the pictures itself.

## How it works

1. Save each picture as a WebP at its exact path, `assets/codex/<name>.webp`, at its exact size. (The folder exists since round 5.)
2. Rebuild (see **After adding the files**). The build lists every file on disk in `ASSET_SIZES` in `app.js`, and the page uses a picture only if it is listed there.
3. On T1, the page puts each picture in the drawn piece's place and box (`R5ART.piece` in `tools/src_r2/r5_tut.js`). The truck's cab and wheel are swapped in the truck drawing (`tools/src_r2/r2_art.js` and `r4.css` section 9). On P1–P6, Rohan's parts are swapped in his drawing (`R8.rohan` in `tools/src_r2/r8_rohan.js`).

**Each picture is stretched to its box, so keep the exact size.** Every size is 2× the box on the page (Rohan's parts: about 2.6×), so the art stays sharp on tablets. The positions below are in the file's own pixels.

**Use the guides.** Each picture has a guide in `codex_guides/<name>_guide.png`, at exactly the file's size. A guide shows the drawn piece with the zones from this brief marked on it. Give the guide to the image model with the prompt and ask for the same layout, only nicer. The lesson never loads the guides.

- Pink: must stay fully transparent.
- Blue dashed: keep plain (the godown's sign), or the part that shows on screen (the sky, the inside).
- Green line: the ground or floor line.
- Orange line: where the godown's left wall stands, or where the road starts.

`codex_guides/` also holds older round-4 guides with other names (bg_weigh, bg_godown_r4, scale_*, parcel*, lane_*, card_paper, weight, sb_*, truck_cab_orange). They are not part of this brief. `bg_godown_guide.png` is round 7's (it has its own key, in **Round 7** above); round 4's guide with that name is now `bg_godown_r4_guide.png`.

To redraw the guides after a layout change, run `PYTHONUTF8=1 python tools/r2/make_codex_guides_r5.py . codex_guides` from the project root. It needs Playwright, runs muted and takes about 20 seconds. Add `bare` (with another output folder) to save plain transparent stand-ins instead: tinted copies of them make test pictures for checking the hooks.

## What to make (7 files)

| # | File | Size (px) | Box on the page | Transparent? | Guide |
|---|---|---|---|---|---|
| 1 | `assets/codex/t1_godown.webp` | 1200 × 1064 | 600 × 532 at (688, 112) | yes: the door and around the building | `t1_godown_guide.png` |
| 2 | `assets/codex/t1_road.webp` | 3200 × 264 | 1600 × 132 at (−130, 618) | no | `t1_road_guide.png` |
| 3 | `assets/codex/t1_hills.webp` | 2920 × 524 | 1460 × 262 at (−70, 380) | yes: above the hills | `t1_hills_guide.png` |
| 4 | `assets/codex/t1_sky.webp` | 2800 × 1400 | 1400 × 700 at (−30, 0) | no | `t1_sky_guide.png` |
| 5 | `assets/codex/t1_inside.webp` | 2666 × 1500 | 1333 × 750 at (0, 4.5) | no | `t1_inside_guide.png` |
| 6 | `assets/codex/truck_cab_blue.webp` | 264 × 310 | the cab, up to 132 × 155 | yes | `truck_cab_blue_guide.png` |
| 7 | `assets/codex/truck_wheel.webp` | 116 × 116 | each wheel, up to 58 × 58 | yes | `truck_wheel_guide.png` |

Make them in this order: the godown matters most. The page is 1333 × 750, and the card's inside, where the pictures show, is x 62–1271, y 62–688.

## The scene (T1, outside)

The layout follows the user's hand drawing of 2026-12-22. A truck stands on the road at the left. On the right is the godown: a tall, plain block with a flat top, running out past the card's right edge. Its door is a narrow, tall opening at the building's bottom-left corner, flush with its left wall.

The outside is built from four layers. As the truck comes in, the camera follows it: each layer slides left by its own amount (sky 18 px, hills 50 px, road and godown 120 px), which gives depth. Then the camera zooms in through the door: the godown grows to 9×, the hills to 1.6× and the sky to 1.25×, and the outside fades. **So the four layers must be separate files, and each runs past the card's edges as its box says.**

The page draws these itself, so leave them out of the pictures:

- the dark inside seen through the door;
- the truck;
- the doorway's shade on the truck;
- the green «गोदाम» sign on the wall.

### 1. `t1_godown`: the godown's front (transparent)

- **The roof edge** is flat, like a plain slab, at file y 0–52, across the whole width. It overhangs the wall a little on the left.
- **The wall** runs from file x 22 to the right edge (it continues off the card) and from file y 40 down to file y 1056. Keep it calm: plain sheet or plaster, with soft vertical ribs at most. No windows and no other doors.
- **The door opening must be fully transparent** at file x 42–304, y 354–1056 (pink in the guide). The page paints the dark inside behind it, and the truck drives in through it. A rolled-up shutter may hang in the opening's top 48 px (file y 354–402).
- **The door frame:** a left jamb at file x 22–42, flush with the building's left edge, as in the drawing. A lintel above the door at file y 326–354 (x 18–336), and a right jamb at file x 302–334.
- **Keep the sign area plain**, at file x 372–780, y 120–292 (blue dashed). The page puts the «गोदाम» sign there.
- A low base strip may run along the wall's foot, at file y 1024–1056, right of the door.
- **Transparent everywhere else:** left of file x 22 below the roof, where the sky and hills show, and below file y 1056.
- The wall right of the door must be opaque: the truck disappears behind it.

```
Prompt (t1_godown): Flat vector children's-book illustration of the front of a simple warehouse (a godown) seen exactly
from the front, for an 8-year-old's maths lesson. One tall plain rectangular building with a flat roof edge (a light blue
slab, #5B8FC9 with a #3F72A6 edge) across the top, cream walls (#FFF1DA) with soft vertical ribs, a calm warm look. At the
bottom-left corner, flush with the building's left edge, a narrow tall doorway with a light wooden frame (#E2B985): the
doorway itself is a fully transparent cut-out (nothing inside it), with a rolled-up grey shutter at its very top. The
building runs off the right edge of the canvas. No windows, no sign, no text, no people, no truck, no shadows on the
ground. Transparent background everywhere outside the building. Exactly 1200 x 1064 px. Match the attached guide's layout:
the door opening at x 42-304, y 354-1056 stays transparent; keep the area x 372-780, y 120-292 plain.
```

### 2. `t1_road`: the grass edge and the road (opaque)

- **A thin grass edge** at file y 0–20, then **the road's surface** (soft grey-blue, `#B3BDCB`) from file y 20 to the bottom, with a slightly darker top kerb at y 20–32.
- **The truck's wheels touch the road at about file y 40–44** (green line).
- **A dashed white centre line** at about file y 92, from the left edge to file x 1650 only. Right of that, the road runs along the godown's foot (orange line, file x 1658) with no dashes.
- Opaque, edge to edge. No cars, no signs, no people.

```
Prompt (t1_road): Flat vector children's-book illustration of a long straight road strip seen from the side: a thin strip
of bright grass along the top edge (#A6CF84), then a smooth soft grey-blue road (#B3BDCB) with a slightly darker kerb line
under the grass, and a dashed white centre line that stops about halfway across (at x 1650). Simple, clean, no texture
noise, no cars, no signs, no text. Opaque, edge to edge. Exactly 3200 x 264 px. Match the attached guide.
```

### 3. `t1_hills`: the hills (transparent above them)

- **Two soft rows of rolling hills**, the far row paler (`#D3EBC8`) and the near row greener (`#B7DDA2`). Their tops lie between file y 140 and 370.
- **A few small round trees**, six or so, small and simple.
- **Opaque from the hilltops to the bottom edge.** The road covers everything below file y 476 (orange line), so no gap may show there.
- **Transparent above the hills**, where the sky shows through.
- The right half sits mostly behind the godown, but keep it drawn: the layer slides and zooms.

```
Prompt (t1_hills): Flat vector children's-book illustration of two gentle rows of rolling green hills seen from the side,
the far row pale mint green (#D3EBC8), the near row soft green (#B7DDA2), with five or six small simple round trees.
Calm, light, low detail. The hills fill the canvas from their tops down to the bottom edge; everything above the hills is
fully transparent. No houses, no people, no text. Exactly 2920 x 524 px. Match the attached guide's hill line.
```

### 4. `t1_sky`: the sky (opaque)

- **A soft sky**, light blue at the top (`#A9DBFF`) fading to near-white at the bottom (`#EAF7FF`), with a gentle sun at the upper left (about file x 560, y 300) and four or five small white clouds.
- **What shows on screen:** about file x 190–2560, y 130–1370 (blue dashed). The godown covers the part right of about file x 1460 and below y 224. The hills cover the part below about y 900.
- Opaque, edge to edge.

```
Prompt (t1_sky): Flat vector children's-book illustration of a calm daytime sky: a smooth vertical gradient from light
blue (#A9DBFF) at the top to almost white (#EAF7FF) at the bottom, a soft round yellow sun with a faint glow in the upper
left, and four or five small simple white clouds spread across the top half. No birds, no ground, no text. Opaque, edge to
edge. Exactly 2800 x 1400 px.
```

## The scene (T1, inside)

### 5. `t1_inside`: the godown's back wall and floor (opaque)

The page draws the wooden rack, its goods, the 245 label and the parked truck in front of this picture, because they must line up exactly with the table the rack becomes.

- **The floor line**, where the back wall meets the floor, is at **file y 940** (green line). The page stands the rack's legs on it.
- **The back wall** runs above the floor line. It is mostly hidden behind the rack, so keep it plain: soft wooden planks or plaster with a low skirting board. No shelves, windows, doors, boxes or lamps.
- **The floor** runs below the floor line: plain wooden planks running across, a little darker than the wall. The 245 label and the big truck stand on it.
- **What shows on screen:** file x 124–2542, y 115–1367 (blue dashed). The edges beyond show only while the camera comes in.
- Opaque, edge to edge.

```
Prompt (t1_inside): Flat vector children's-book illustration of the inside of an empty warehouse seen straight on: a
plain warm cream back wall (#F6E8D0) made of soft vertical wooden planks with a low skirting board, meeting a light wooden
plank floor (#DBC6A2) along one straight horizontal line at y 940; the floor planks run across. Soft, even light, low
detail, completely empty room: no shelves, no boxes, no windows, no doors, no lamps, no people, no text. Opaque, edge to
edge. Exactly 2666 x 1500 px. Match the attached guide's floor line.
```

## The truck (T1; the same picture also shows on the cover, G1, G3 and G4)

The orange truck has a **blue cab**, `truck_cab_blue`. The page draws the orange cargo box and its number board, the eyes, smile, lamp and shadow. It shows this cab at several sizes, always with the same shape (264 × 310), so it must look right both small and big.

### 6. `truck_cab_blue`: the cab (transparent)

- **It faces RIGHT**, seen exactly from the side. Its left edge joins the cargo box, at file x 0.
- **The cab's body** runs from file x 0 to about x 236, and from the top edge to about y 302. Leave file x 236–264 clear, apart from a small grey bumper at the bottom right.
- **The window** is a slanted pane, plain light-blue glass (`#DDF3FF`). Its top edge runs from x 47 to 130 at y 41, and its bottom edge from x 47 to 194 at y 159. The page draws two big friendly eyes in it.
- **Keep these plain:** the front panel at file x 175–217, y 200–220 (the page draws a smile there), and the headlamp spot, round, centred at about (218, 235) with a radius of 21 (the page draws a lamp that glows).
- **No wheels.** The page puts one over the bottom edge at about file x 130.
- Colour: `#3F86D1`, with a darker edge `#2C66A8`.

```
Prompt (truck_cab_blue): Flat vector children's-book illustration of the cab of a small, friendly delivery truck, seen
exactly from the side and facing RIGHT. Rounded, simple shape: a flat back edge on the left, a slanted windscreen at the
upper right, a short rounded nose. Body colour #3F86D1 with a #2C66A8 edge. The window is one plain light-blue pane
(#DDF3FF) with no reflections or details (eyes are added later). No wheels, no face, no lights, no text, no logo.
Transparent background. Exactly 264 x 310 px. Match the attached guide's outline and keep the marked zones plain.
```

### 7. `truck_wheel`: one wheel (transparent)

- Seen straight on, perfectly round and centred, filling the canvas.
- A dark tyre and a light grey hub with a few bolts. It spins, so it must look right at any angle.

```
Prompt (truck_wheel): Flat vector children's-book illustration of one truck wheel seen straight on: a dark rubber tyre
(#2B3442) and a light grey hub (#C9D4E2) with five small bolts, perfectly round and centred, filling the canvas. It will be
spun, so it must look right at any angle. Transparent background, no text. Exactly 116 x 116 px.
```

## Style (all files)

- **Flat-vector children's-book style**, the same as the rest of the lesson: clean shapes, soft gradients, a light inner shadow, no hard black outlines.
- **Simple and quiet.** The child's attention belongs on the blocks and the numbers. When in doubt, leave detail out.
- **Warm, friendly colours** for 8-year-olds: cream walls, honey wood, soft greens and sky blue. The truck is orange with a blue cab.
- **No red as a warning colour.** The lesson never uses red for "wrong".
- **Real transparency** (alpha) where this brief says transparent: no white, checkerboard or coloured backdrop. The checkerboard in the guides only shows where the transparency is.
- **No text, letters, numbers, logos or brand marks** anywhere. The page writes every number and the «गोदाम» sign.
- **No people or characters**, except Rohan's six parts (round 8). Swiftie, the mascot, is drawn by the page.
- **WebP, quality 85–90.** Aim for under 250 KB each; the sky, road, hills and inside can go up to 400 KB.

## Don't make these

These stay drawn in code. They change size with the table, or a picture could get the maths wrong.

- **The goods on the rack:** the heap of a hundred boxes, the bundle of ten and the single boxes. A heap must show exactly 10 × 10 boxes and a bundle exactly 10, and a painted picture can't be trusted to keep the count. Each piece is also drawn in its block's exact box, so it can turn into that block where it stands.
- **The rack itself**, because it must match the place-value table it turns into.
- **The table, the blocks, the digit cards, the number bars and every sum** on T1, T2 and T3.
- **The truck's cargo box and number board**, its eyes, smile, lamp and shadow.
- **The «गोदाम» sign, the dark inside behind the door, and the doorway's shade.**
- **Swiftie, the hand and the sparkles.**
- **Rohan's face** (eyes, eyebrows, cheeks, mouth), **the slip and the receipt in his hand** (its lines, the green tick, P5's blot and drips), **his shadow**, and **the bot with its slot**. They change as the page plays.

## After adding the files (required)

From the project root, run:

```
PYTHONUTF8=1 python tools/src_r2/install.py
PYTHONUTF8=1 python tools/r2/build_card_r2.py
cmp index.html MT03A01_L02_S08.html
```

1. The first command rebuilds `app.js` and `style.css` and regenerates `ASSET_SIZES` from the files on disk, so the new pictures are listed.
2. Before the second command, bump `VER` in `tools/r2/build_card_r2.py` (for example `20261222f3r8b` → `20261222f3r8c`), so that browsers fetch the new `app.js?v=` and `style.css?v=`.
3. The `cmp` must print nothing: the two HTML files must be identical.

Then open `index.html?slide=0` (T1) in the browser and check:

- the godown's door frame sits flush with its left wall, and the sign sits on plain wall;
- while the camera follows the truck, no gap opens at the left or right of any layer;
- the truck goes through the door and disappears behind the wall to its right;
- during the zoom through the door, the outside fades without a hard edge;
- inside, the rack's legs stand on the floor line and the truck stands on the floor;
- the truck's eyes sit in its window, its smile and lamp on plain cab, and the wheels spin round.

If a picture is in the wrong place, the guide and the file disagree. Redraw the guides (see **Use the guides** above) and compare.

**Round 7's pictures.** Open `index.html?slide=3`, `?slide=4`, `?slide=5` and `?slide=6` (G1–G4) and check:

- the painted room shows behind each page, and nothing busy sits behind the table, the bot's screen or the chips;
- the window and the shutter peek out at the left and right edges;
- the bot and the truck look as if they stand on the floor;
- in a window wider than 16:9, the wall carries on at the sides without a seam, and the band under the stage matches the floor.

For the redrawn `t1_godown`, open `?slide=0` and run the T1 checks above again. **Refresh with Ctrl+F5:** the page asks for
the same file name, so the browser may still show round 5's picture from its cache.

**Round 8's pictures (Rohan).** Open `index.html?slide=7` (P1), `?slide=8` (P2: the "oops" face), `?slide=9` (P3: he runs)
and `?slide=11` (P5: the wet slip), and check:

- he stands with his soles on the floor and his shadow under his feet;
- as he walks, his legs swing from under the shorts and his far arm swings, with no gap at a hip or a shoulder;
- when he holds his slip out to the bot's slot, his arm turns at the shoulder with no gap, and the slip sits in his hand
  under his fingers;
- when he waves with his arm up, the sleeve still covers the shoulder;
- his face sits on plain skin, below the hair, and the smile, the grin, the happy eyes and the "oops" all look right;
- when he walks out to the left he is mirrored, and he still looks right.
