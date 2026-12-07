---
name: ui-collage-reels
description: The channel's house style (default for every new reel). Vertical 9:16 UI-collage edit as in "The $14B Hire (Hindi)": big photo/UI card on top, word-synced text below, one colour field per chapter. Use for any new episode unless the user asks for another style.
---

# UI-collage reels (house style)

Reference render: `renders/the-14b-hire-hindi-ui-9x16.mp4` (the user's favourite).
Code: `reel-studio/src/storyboard/Ep1Full.tsx` (scenes) + `Ep1Vertical.tsx` (building blocks).

## Layout (1080x1920)
- Media zone on top: one card, 920 px wide, x 80, y 300, about 640-700 px tall. Photos (rounded 28, soft shadow)
  or white UI cards (Head label row, logos, charts, pills, cursor).
- Type zone below at y 1080: 2-4 lines, Inter 74-96 px, tracking -3. Words appear on the frame they are spoken
  (rise out of a mask). Grey for lead-in words, ink for the line, red (#D7262B) for the key word, Instrument Serif
  italic for the punch phrase.
- Chrome: section label + timecode in mono at y 220. Safe zones: top 220, bottom 380, sides 80.

## Colour fields per chapter
cream #F6F1E4 (hook, twist, truth), pale blue #E3E8EC (numbers, problem), yellow #F1E3BE (origin, deal),
green #E3ECE3 (what it does), rose #F2E2DC (the cost), ink #141414 for the one "crazy part" interrupt.
Field changes wipe up from the bottom (0.4 s, ease in-out).

## Motion
Entrances ease-out (0.16,1,0.3,1), exits ease-in, moves ease in-out; springs damping 12-14; stagger 2-3 frames.
Scene exit: fade + 50 px up. Cards slide up 80 px on entry. Counters count up (18 f). Stamps slam (1.6 -> 1).
Strikes draw in 8 f. A chip grows into a full-frame photo for "meet the person".

## Scene toolkit (all in Ep1Full.tsx)
cursor-drag hook, investment card with flowing $ dots, currency converter, struck company card, person card + age badge,
dropout stamp, browser "Launch" click, labeling pipeline + scanner, video with bounding boxes, client tiles -> trained-AI core,
press card with yellow marker, "?" bubble, reception bar, race lanes, ownership donut, team photo + name chip,
black interrupt, "?"-flip reveal tile + spend bar, headline card + tiles breaking apart, 10x10 people grid,
card flip company -> person, balance scale, split card person | price.

## Sound
Hindi VO + music bed at 0.16 (dip on the interrupt), soft ticks on lands, ding on counts, stamp on strikes,
whoosh on chapter wipes, key clicks on typed names. Normalise to -14 LUFS.

## Rules learned
- Real data only (no placeholder rows); mark planned/approximate figures; logos/emblems small and labelled.
- Check a frame every second before sending; fix empty cards, overlaps and placeholder zeros.
