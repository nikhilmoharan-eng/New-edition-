# Motion rules (each one fixed a real bug in an earlier reel)

## Easing
- `E` (strong ease-out): UI entrances and text reveals only. It does about 70 % of its change in 3 frames, so on fades, limbs, exits
  and focus pulls it looks like a cut. Use `INOUT` there.
- Characters enter on a spring from rest: `sp(t, a, { damping: 16, stiffness: 140 })`. `POPE` for a small overshoot. Never linear.
- Holds longer than about 2 s get a slow 2.5 % push.

## Timing
- Every time comes from the voice through one `K` object (`w(id, i)`, `st(id)`). No typed-in seconds after the hook.
- A number, stamp or strike lands on its word. A ✗ or strike-through lands on the negation ("nahi").
- Counters roll so they finish on or just after the word, with one `tick` per digit (`ticks`). Only digits that change roll.
  Never show ₹0 or ₹000 waiting to start.

## Scene changes
- Overlap scenes by 0.25–0.3 s; never a blank frame. A fade of 0.02 or less is a hard cut and is opaque from frame 1.
- When two scenes share a prop, draw one copy at a time and switch both on the same constant.
- Captions and progress bar change colour with the background behind them: pass `lightArc().uiDark`.
- Headlines are sequential: next `a` ≥ previous `b` + 0.28 (the kit throws otherwise). Same pill text on neighbours = one pill.

## Characters
- Always on: breathing, sway or drift, blinking with a different offset per character, mouth from `clock.talking`.
- Eyes look at the person speaking or the prop in play.
- Things held in a hand go in the arm's `item`, or follow the hand with `bhaiyaReach`. They fade and scale in around the grip.
- Hands: change `hand` shape only while the arm is moving. `hr: 0` points a thumb or finger up; `hr: null` follows the forearm.
- Walking: stride matches distance, no sliding feet. Thrown props follow `bez` arcs clear of faces.
- Bubbles: one at a time, never over a face, bulb or sign; the tail stops just short of the head.
- Give each rendered character its own `id` (SVG gradients collide otherwise).

## Drawing
- Gradient text: `GoldText` (SVG). CSS `background-clip: text` renders as solid blocks.
- Example figures carry an EXAMPLE label. Notes are stylised, never real currency artwork.

## Sound
- Voice at 1, music 0.12 (dips to 30 % on the "remember" line), effects 0.2–0.6. An effect for each landing, not each movement.
- Final mix −14 LUFS.
