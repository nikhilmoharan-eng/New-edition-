# storykit lookup

`t` is seconds. Coordinates are screen pixels unless noted. Props are typed in `kit.tsx`.

| Need | Use |
|---|---|
| Progress 0→1 | `p(t, start, dur, ease)`, spring `sp(t, start, cfg)`, `lerp`, `bez` (one axis of an arc), `bump` (jolt) |
| Focus pull | `rack(t, [[from, to]])` into `focus(r)` |
| Backgrounds | `WarmBG`, `DarkBG` (`beams`), `Floor`, `glassLight()`, `glassDark()`, `stageMask` |
| Light → dark → light | `lightArc(darkAt, wipeAt)` → `darkIn`, `uiDark`, `wipeMask` (root of the scene that wipes in) |
| Voice clock | `wordClock(tl)` → `w(id, i)`, `st(id)`, `sec`, `talking(t, ids)`; `talkOpen(t, on)` for the mouth |
| Text | `Bubble`, `Masked`, `GoldText`, `Pill`, `TopPill` |
| Numbers | `Slots` (`slots` = position of each digit, `commas` = indexes that get a comma before them), `inr` |
| Props | `Note` (`value`, `split`, `dimRight`), `Steam`, `Bulb`, `Sparkles`, `Cursor`, `Ripple` |
| Ending | `CommentBar`, `ProfileCard` |
| Whole reel | `makeStoryReel({ timeline, scenes, tops, sfx, uiDark, vo, music, dip, hook })` |

`₹1,03,000` in slots: `slots={[1, 0, 3 * u, 0, 0, 0]} commas={[1, 3]}`.

## Pose (`CharPose`)
`breathe tilt bob head nod shake` body · `lookX lookY blink squint brow browTilt` eyes · `open smile mouthW` mouth ·
`aB` / `aF` arms (`sh` shoulder, `el` elbow, `hr` hand angle, `hand` open/fist/point/thumb, `item`) · `legs`, `back` (Nikhil only).
Character space: feet at (0,0), about 560 units tall, y up is negative.

Arms that work: thumbs up `{sh:-24, el:128, hand:"thumb", hr:0}` · open palm out `{sh:-22, el:-96, hand:"open"}` · relaxed `{sh:-4, el:6}`.
Moods: happy `smile 0.8, squint 0.3` · confused `browTilt 1, smile 0` · shocked `open 0.6, brow 1.2, mouthW 9, blink 0` · sad `smile -0.3, lookY 0.6`.

## Bigger pieces to copy from `InflationReel.tsx`
| Piece | Name |
|---|---|
| Gold keyword hook with a timer pill | `HookTop` (pass as `hook`) |
| Full food stall, frying, tossing into a tray | `StallBack`, `Kadhai`, `Tray`, `SceneHook` |
| THEN / NOW cards | `SplitCard`, `SceneSplit` |
| Whip-pan, two-shot, note tearing | `SceneTalk` |
| Note becoming a bank card, chart, ledger | `SceneData`, `BankCard`, `Chart`, `Ledger` |
| Round reacting character | `PiP` |
| "Remember" line, 3D guide book | `Whisper`, `Book` |

## Sound effects (`public/sfx-earshot/`)
alarm bell bills buzz cash cheer chime click coin counter ding glass horn impact key lowhit pop pour powerup printer riser scratch
sizzle stamp storebell subdrop swell thump tick whoosh whoosh2
