---
name: apple-ui-motion-reels
description: Edit short-form reels in a premium Apple-style UI motion-graphics look (soft light canvas, floating glass cards, app icons, typed text, smooth eased transitions) with matched sound design.
---

# Apple-style UI motion reels

Use this for reels and explainers that should feel like a premium Apple / Google launch
motion piece: clean light canvas, floating cards and icons, silky motion, typed text,
tight UI sound design.

## 1. Visual system
- Canvas: soft off-white lavender-grey (#ECEAF2 to #F4F3F8) with a light vignette. Never pure white.
- Emotional beats: pastel gradient sky (peach > pink > lilac > blue) with soft clouds.
  Functional beats: the light canvas. Background changes only on a transition.
- Cast: squircle app icons (22% radius, soft shadow), white cards (radius 16-20, lifted shadow),
  frosted glass chips and notification banners (blur 20-30px, white 55-70%), one hero prop,
  a blue cursor arrow that taps and selects.
- Type: one family (Inter Display / SF Pro), Semibold + Regular only. Headlines tight
  (tracking -2 to -4%). One accent word per line, in blue (#0A84FF).
- Typed text: caret blinks ~530ms, 14-26 chars/sec with small jitter. Word swaps use
  highlight > soft delete > retype, and the highlight must stay readable (0.3s+).
- Layout: one focal object at a time, slightly above centre, 8pt grid, keep the lower 25% clear for captions.

## 2. Motion system (most important)
- Use After Effects-style keyframes: every key eases (Easy Ease or custom influence).
  Nothing moves linearly except caret blink and slow drifts.
  - Enter / land: long ease-out, cubic-bezier(0.16,1,0.3,1), 10-16 frames.
  - Exit: ease-in, cubic-bezier(0.7,0,0.84,0), 6-12 frames.
  - Move: ease in-out, cubic-bezier(0.65,0,0.35,1), 12-20 frames.
  - Pops: soft spring, 4-6% overshoot (stiffness ~200-260, damping ~20-24).
- Put every scene under a camera null: slow push-in or pull-back so the frame is never static.
- Entrances soft, exits quick. Overlap moves: start the next while the last one settles.
- Motion blur only on genuinely fast moves.
- The first frame must already be moving: open punched-in (scale ~1.3) and slightly tilted,
  ease back over ~1.2s, then keep a slow push into the first big beat.

## 3. Transitions (smooth, never fast whips)
Rotate these, all with eased keyframes:
1. Match cut on motion: outgoing scene accelerates a gentle push-in, cut, incoming scene
   continues the same direction and settles. Use a 3-4 frame crossfade on the cut.
2. Circle reveal: the next scene grows from a hero object as a feathered circle mask,
   while the inside counter-zooms from 1.12 to 1.0.
3. Shrink to card: the whole scene scales to ~0.5, gains rounded corners and a shadow,
   and sits as a card on the next background, then floats away or becomes content.
4. Sideways pan: a card shrinks and slides off one side while the next slides in from the other.
5. Zoom into an object: camera flies into a button/icon until its colour fills the frame,
   then circle-reveal the world inside.
Hand-offs inside a scene: the old group drifts up and blurs out while the new one rises in.

## 4. Timing
- Force-align the voiceover to get word timings. Land each animation on its word.
- 1.2-2.5s per idea, no static hold over ~0.8s, a small change every 0.3-0.7s.
- The most important line gets the least motion and the least sound.

## 5. Sound design
- Layers: optional soft ethereal music bed, UI SFX (short, crisp, high-passed ~150Hz), whooshes.
- Map: typed letter > tick (thin to every 2nd above ~18 cps). Pop-in > pop.
  Land > soft thump on the overshoot peak. Button press > click.
  Transition > whoosh starting a few frames early, peaking on the cut.
  Zoom into object > rising swell peaking on the reveal. Big word > low hit.
  Rows of items > ticks rising in pitch.
- Mix: voice is king (~-14 LUFS overall), SFX 6-10 dB under voice peaks, vary pitch and
  volume slightly, never repeat the same sample twice in a row, no SFX on stressed syllables.

## 6. Workflow
1. Storyboard first (drawn frames, ~20s), get approval.
2. Build scenes as HTML/CSS/SVG driven by one setT(t) function so every frame is deterministic.
3. Easing with a cubic-bezier solver and an analytic spring.
4. Render with headless Chromium at 30fps, 1080x1920. Average sub-frames for motion blur.
5. Encode H.264 (-preset veryfast -crf 18 -pix_fmt yuv420p).
6. Place SFX on exact frame times, mix, loudness-normalise to about -14 LUFS.
7. Check contact sheets of every transition before sending.

## In this repo (reel-studio)
- Remotion already gives a deterministic setT(t): every component reads `t = frame / fps`.
  Easing helpers and springs live in `src/storyboard/Ep1Vertical.tsx` (`p`, `pop`, `OUT/IN/INOUT`).
- Word timings: `src/timelines/<reel>.json` (from `scripts/align_vo.py`); `w(line, i)` gives a word's start.
- Render: chrome-headless-shell at /opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell,
  then `ffmpeg ... -af loudnorm=I=-14:TP=-1.5:LRA=11`.
- UI sounds: `public/sfx-earshot/` (tick, key, whoosh, impact, ding, stamp, riser, coin, powerup, alarm);
  make more with `earshot make "<words>" -o x.wav`.
- Storyboards render as stills first (see `src/storyboard/Ep1Board.tsx` for the pattern).
