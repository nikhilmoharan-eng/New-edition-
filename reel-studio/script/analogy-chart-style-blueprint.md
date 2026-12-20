# Visual & Motion Style Blueprint: "Analogy → Chart" explainer reels

Reverse-engineered from 4 reference videos (all 720×1280, 9:16, 30 fps, 51–79 s):
**Liquidity** (auto-rickshaw stand, light theme), **Fair Value Gap** (railway station, dark teal theme),
**Order Block** (wedding dosa counter, dark navy theme), **Trading Journey** (fishing → deep-sea dive, underwater theme).
Method: 1 frame / 2 s contact sheets, 10 fps strips across transitions, scene-cut detection, pixel colour samples.
Anything marked *[Inferred]* is read from frame differences, not known. Hex values are *estimates* from compressed video.

---

## 1. Visual design system

### Aesthetic
Two worlds in every video, and the edit always moves from one to the other:

| World | Look | Role |
|---|---|---|
| **A · Illustrated analogy** | Flat 2D vector, soft gradients, gentle shading, everyday Indian setting (station, auto stand, shaadi food counter, fishing boat), simple round-faced characters with small eyes and minimal features | Makes the concept feel obvious ("the station is where passengers gather") |
| **B · Chart UI** | Clean trading-terminal card: candlesticks, price axis, ticker label, highlighted zones, small labelled pills | Shows the same idea on a real chart |

The bridge between the two is always an explicit line ("Market mein bhi…", "Chart pe bhi ek station hota hai") plus a **morph or dissolve** from analogy object to chart element.

### Aspect, grid and layout
- **9:16 vertical, 1080×1920 master** (the refs are 720×1280).
- **Title block: top-centre**, at 5–14% of frame height. Always 2 lines, centred.
- **Content zone: 30–78% height.** The illustrated scene fills the whole frame behind; chart cards are about 85–90% of the width, centred.
- **Bottom 20%:** mostly empty (platform captions), used only by the step "progress" pill, comment box and Follow button at the CTA.
- **Watermark:** a small semi-transparent `@handle`, mid-left over charts.
- **Chart chrome:** ticker label top-left ("XAUUSD · 15M"), price axis on the right, optional volume bars at the bottom, a terminal header bar with three dots in the dark themes.

### Recurring motifs
- **Chart zones:** candlesticks with highlighted zones (translucent fill, dashed or solid border, label pill on the edge).
- **Labels:** "Previous high" / "Candle 1 high" labels with thin horizontal lines, and numbered markers (1, 2, 3) popping on candles.
- **Order pills:** BUY STOP / SELL STOP / SL rows.
- **Data bars:** Buyers 80% vs Sellers progress bars, a volume profile on the side.
- **Step indicators:** a step pill ("1 · PRICE APPROACHES") with 3-dot pagination.
- **Comparison card:** split card, "FVG **vs** ORDER BLOCK".
- **Journey timeline:** nodes on a line for multi-day series.
- **Dialogue:** speech bubbles (white, rounded, with a tail) for analogy dialogue.
- **Hook pill:** "60 SECONDS" with a timer icon.
- **CTA:** an ebook/PDF cover mockup, a comment box with a typed keyword ("LIQUID|"), a Follow button that flips to "Following ✓".

### Estimated palettes (one theme per video)

| Role | Light cream (Liquidity) | Dark teal (FVG) | Dark navy (Order Block) | Underwater (Journey) |
|---|---|---|---|---|
| Background | `#EDE8DF` | `#081219` → `#06141F` | `#0C162D` → `#090F1B` | `#0F4E57` → `#0A2A33` |
| Surface / card | `#FAF5EC` | `#0E1E26` | `#111C33` | `#0D3A44` |
| Primary text | `#1E1E1E` | `#EEF2F2` | `#EEF0F5` | `#E8F6F7` |
| Accent 1 (key word, bull) | `#C8443A` red + `#2E9B5B` green candles | `#2EE59D` glowing green | `#2BD4A4` teal | `#39D3E6` cyan |
| Accent 2 (hero / highlight) | `#D9A43A` amber, `#3D6FB6` blue pill | `#E8B54A` gold, `#E05264` red | `#F2B33D` gold, `#E0607E` pink | `#F2B33D` gold, `#E0443A` red |

Rules: one accent word per headline; green for bullish or "yes", red for stops and danger, gold for the concept name and CTA.

### Typography
- **Headlines:** heavy geometric sans in ALL CAPS (Montserrat / Poppins ExtraBold look), tight leading.
  - Line 1 is the smaller set-up (about 4–5% of frame height).
  - Line 2 is the payoff (about 5–7%), with one word in the accent colour.
- **Concept / hero titles:** large gold bevelled or gradient type, sometimes a serif display (the Order Block cover). Used once for the hook and once for "ISI KO KEHTE HAIN ___".
- **Labels:** tiny bold caps (about 1.2–1.6% of height) inside rounded pills with coloured fills.
- **Speech bubbles:** sentence-case semibold sans.
- **Weight hierarchy:** ExtraBold (headline) > Bold (labels) > SemiBold (bubbles) > Regular (axis numbers).

### Depth, borders, glows
- **Cards:** soft large drop shadows; 12–20 px corners at 1080 px.
- **Dark themes:** bloom glow on the active candle and zones, radial spotlight behind the focus, and a vignette.
- **Underwater theme:** god-rays, floating particles, a caustics shimmer.
- **Focus pull:** when a chart card or CTA appears over an illustrated scene, the background is blurred (depth of field) rather than removed.

---

## 2. Motion & timing (from frame changes)

**Few hard cuts.** Scene detection found 0–14 hard cuts per video; the edits are mostly continuous animation, dissolves and morphs. Something changes every **~1–2 s**, and a full beat lasts 3–6 s.

| What animates | How *[Inferred]* |
|---|---|
| **Camera** | A constant slow push-in on illustrated scenes (scale ~1.00 → 1.06–1.10 over the beat), with layered parallax (sky, building, crowd, vehicles). |
| **Title build** | The kicker fades up (opacity, +10 px); the hero word pops (scale 0.9 → 1.0 plus fade, ~6–8 f); the subtitle follows 0.3–0.5 s later. Built word by word in the hook (0 → 1.6 s). |
| **Headline swaps** | The old line blurs and fades out, and the new line fades in at the same position (~8–10 f crossfade). The position never jumps. |
| **Characters** | Limited 2D puppet animation: idle sway, arm gestures, a head turn. Speech bubbles pop with a small overshoot. |
| **Candles** | Grow left to right, one every 2–4 frames. The impulse candle grows tall with a glow flare. |
| **Zones / boxes** | Wipe in left to right, or fade with an outline draw; the label pill pops on the border. |
| **Lines** | Horizontal levels draw out (ease-out); arrows and markers pop. |
| **Counters / bars** | Percent bars fill; price tags tick on the axis. |
| **Chart camera** | A slow zoom into the active zone or the newest candles. |

**Transitions** (in order of frequency):
1. **Dissolve with blur, 0.4–0.6 s:** scene to scene, and analogy to chart.
2. **Morph:** an analogy object becomes a chart element. The train streaks into a glowing green line that rotates into a candle; the crowd dissolves into orange particles that re-form as order pills; plates on the dosa counter become zone markers. This is the signature move.
3. **Background blur and card rise:** the chart card or ebook floats up over the blurred scene.
4. **Hard cut:** rare, used for the "Wait…" / "Ruko." punch beats or a return to the analogy world.

**Easing *[Inferred]*:**
- Camera and moves: smooth ease-in-out.
- Pops and labels: ease-out with a soft overshoot (spring, ~4–6%).
- Crossfades: near-linear.
- Nothing bounces hard.

**Static anchors** (stay fixed across scenes):
- the headline's position (top-centre)
- the `@handle` watermark
- the chart card frame, ticker label and price axis (contents change, frame stays)
- the step pill position
- the bottom CTA zone

---

## 3. Visual beat structure (reusable template, 55–80 s)

| Scene | Time | Content | On-screen text budget |
|---|---|---|---|
| **1 · Hook card** | 0–4 s | Establishing analogy scene, slow push-in. Title builds: "MUJHE / **[CONCEPT]** / [CHARACTER] NE SAMJHAYA", plus a "60 SECONDS" pill | Kicker 1 word · concept 1–3 words (≤16 chars) · sub-line ≤6 words |
| **2 · Analogy set-up** | 4–12 s | Characters in the setting; a question bubble ("Bhaiya, aap hamesha yahin kyun khade rehte ho?") | Headline 2 lines: L1 ≤4 words, L2 ≤4 words (1 accent) · bubble ≤8 words |
| **3 · Analogy payoff** | 12–24 s | The insight in the analogy world (the crowd is where the rides are; the train skipped 3 stations); 2–3 micro-beats of 3–5 s | Per beat: headline ≤7 words total, bubble ≤8 words, 1 label pill ≤3 words |
| **4 · Bridge + morph** | 24–30 s | "MARKET MEIN BHI…" / "CHART PE BHI EK ___ HOTA HAI"; an analogy object morphs into the first chart element | L1 ≤4 words, L2 ≤4 words |
| **5 · Chart steps** | 30–55 s | 4–7 steps of 3–4 s each: step pill, header, one new chart element per step (zone, line, marker, bar) | Step pill ≤3 words · headline ≤7 words · max 2 new labels per step (≤3 words each) |
| **6 · Name it** | ~55–60 s | "ISI KO KEHTE HAIN / **[CONCEPT]**" in gold hero type over the completed chart | ≤4 + ≤3 words |
| **7 · Callback (optional)** | 60–66 s | Back to the analogy world for the lesson (the passenger missed the train, the counter is CLOSED) | Headline ≤7 words |
| **8 · CTA** | last 6–10 s | "NEXT: HOW TO TRADE ___" or an ebook mockup; "COMMENT '[KEYWORD]'" typed into a comment box; Follow → Following ✓ | Title ≤6 words · keyword 1 word · ≤4-word follow line |

**Pacing rule:** something changes every 1–2 s, and no hold lasts longer than 2.5 s without a camera push or element pop.
**Voice-over density *[Inferred]*:** about 140–160 words a minute, or 8–14 words per 4 s beat.

---

## 4. Reusable generation prompt

```
ROLE
You are a motion designer and scriptwriter making a vertical (9:16, 1080x1920, 30 fps, 55–80 s)
"Analogy → Chart" explainer reel. You turn ONE short topic idea into a complete visual script and an
animation spec in the style below. Output: (1) the analogy, (2) a beat-by-beat visual script table,
(3) a voiceover script, (4) an animation spec per beat, (5) the CTA.

STEP 1 — FIND THE ANALOGY
From the topic, pick ONE everyday, highly visual local setting (railway station, auto stand, wedding
food counter, cricket ground, chai stall, bus depot, fishing) where the concept happens physically.
Map 3–5 concept parts to 3–5 things in that setting (e.g. liquidity = the crowd at the station; price =
the auto going where the passengers are; big players = the bus that needs a full crowd).
Each mapping must be drawable as one object that can later MORPH into a chart element.

STEP 2 — WRITE THE BEATS (fit the text budgets exactly)
1 Hook (0–4 s): establishing shot of the setting. Title: kicker (1 word) / CONCEPT (1–3 words,
  gold or accent) / "[CHARACTER] NE SAMJHAYA" (≤6 words) + "60 SECONDS" pill.
2 Set-up (4–12 s): characters + a question speech bubble (≤8 words). Headline 2 lines (≤4 + ≤4 words).
3 Payoff (12–24 s): 2–3 micro-beats of 3–5 s; each = headline ≤7 words + bubble ≤8 words + one label pill ≤3 words.
4 Bridge (24–30 s): "MARKET MEIN BHI…" / "CHART PE BHI EK ___ HOTA HAI"; one analogy object morphs
  into the first chart element (train → glowing candle; crowd → order pills; plates → zone markers).
5 Chart steps (30–55 s): 4–7 steps, 3–4 s each. Each step = step pill (≤3 words, "1 · PRICE APPROACHES"),
  2-line headline (≤7 words, one accent word) and ONE new chart element (zone, level line, marker,
  bar, label). Max 2 labels per step.
6 Name it (≈55–60 s): "ISI KO KEHTE HAIN / [CONCEPT]" in gold hero type over the finished chart.
7 Callback (optional, 4–6 s): return to the analogy world with the lesson.
8 CTA (last 6–10 s): "NEXT: ___" or a free PDF/ebook mockup; "COMMENT '[KEYWORD]'" typed into a
  comment box; a Follow button that flips to "Following ✓".
Voiceover: conversational Hinglish (or the requested language), 140–160 wpm, 8–14 words per 4 s
beat, every headline is a shortened echo of the voiceover line.

STEP 3 — VISUAL SYSTEM
- Pick ONE theme for the whole video: Light cream (#EDE8DF bg, #FAF5EC cards, #1E1E1E text,
  red #C8443A / green #2E9B5B / amber #D9A43A), Dark teal (#081219 bg, #EEF2F2 text, glowing green
  #2EE59D, gold #E8B54A, red #E05264), Dark navy (#0C162D, teal #2BD4A4, pink #E0607E, gold #F2B33D)
  or Underwater (#0F4E57→#0A2A33, cyan #39D3E6, gold #F2B33D).
- Illustrated world: flat 2D vector, soft gradients, simple round-faced characters, layered for parallax.
- Chart world: a centred card (85–90% width) with ticker label top-left, price axis right, candlesticks,
  translucent zones with label pills, dashed level lines, numbered markers, order pills, % bars.
- Type: heavy geometric sans, ALL CAPS headlines, 2 lines, top-centre at 5–14% height; line 2 bigger
  with ONE accent word. Tiny bold caps in rounded pills for labels. Gold bevelled hero type only for
  the concept name. Speech bubbles: white, rounded, sentence case.
- Keep the bottom 20% clear except for the CTA. Small @handle watermark mid-left.
- Dark themes: bloom on active candles and zones, radial spotlight, vignette. Cards: soft shadow, 16 px radius.

STEP 4 — MOTION
- Constant slow push-in on every illustrated beat (1.00 → 1.08) with parallax layers.
- Title build word by word: kicker fade-up, hero word pop (0.9 → 1.0, 6–8 f, slight overshoot), sub-line +0.4 s.
- Headline swaps: blur-out / fade-in in place (8–10 f). The headline never moves position.
- Candles grow left to right (2–4 f each); zones wipe in left to right; levels draw out; pills pop
  with a soft spring (4–6% overshoot); numbered markers pop on candles; slow chart zoom toward the focus.
- Transitions: mostly 0.4–0.6 s dissolves with blur; the analogy → chart bridge is a MORPH; cards rise
  over a blurred background; hard cuts only for one-word punch beats ("RUKO.").
- Easing: ease-in-out for camera moves, ease-out + soft overshoot for pops, linear crossfades.
- Something changes every 1–2 s; never hold more than 2.5 s without motion.

OUTPUT FORMAT
A. Analogy map (concept part → setting object → chart element it morphs into)
B. Beat table: # | time | voiceover | headline L1 / L2 (accent word in CAPS brackets) | bubble/pills |
   visual (world A or B) | animation + transition
C. Full voiceover script with timings
D. CTA block (keyword, follow line, optional ebook title)

TOPIC: <your topic in one line>
LANGUAGE: <Hinglish | English | Hindi>
THEME: <light cream | dark teal | dark navy | underwater>
```

> Note: copy the **style** (structure, pacing, motion grammar), not the creator's characters, settings,
> branding or `@handle`. Use your own analogy world and your own channel name.
