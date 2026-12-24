---
name: animated-story-reels
description: Make animated cartoon-story reels like "Inflation vs Savings (Samosa Stall)", with rigged Indian characters who talk, a warm story scene, a dark data scene with charts and counters, word-synced Hinglish captions and sound effects. Vertical 9:16, 60 fps, built in Remotion. Use when the user asks for an animated, cartoon, character, story or analogy reel, "this type of animated video", or "like the samosa / inflation reel", from a topic, script, storyboard or voiceover.
---

# Animated story reels

An everyday Indian scene explains a money idea, then the lights go down and the numbers prove it.

- Reference render: `renders/inflation-samosa-9x16.mp4`
- Reference code: `reel-studio/src/inflation/InflationReel.tsx` (all scenes), `Characters.tsx` (the rigs)
- **Characters: use `reel-studio/src/storykit/rig.tsx` (`Person`) for new reels.** It is the smooth rig: every joint is
  low-pass filtered, feet stay planted, turns are gradual, hands are placed with `glide`/`reach`. Worked example:
  `src/brokertrap/BrokerTrapReel.tsx`. Before rendering, run `scripts/smooth_check.tsx` (command in its header; point `runs`
  at the new reel's act functions): fix any arm jolt above about 3 degrees per frame unless it is a deliberate hit, and any
  jump in `root`.
- Building blocks: `reel-studio/src/storykit/kit.tsx`; runnable example: `storykit/StarterReel.tsx` (composition `StoryStarter9x16`, silent)
- Read before building scenes: `references/motion-rules.md`. Component and pose lookup: `references/kit.md`.

Run commands from `reel-studio/`, with `SK=../.claude/skills/animated-story-reels`. In a new container run `npm ci` first.

## What the user has to give
A topic is enough. A script, storyboard or voice file, when given, is followed as is. If there is no voice, build on draft
timings and say plainly that the reel is silent until a voice is added. Do not make up statistics: use a worked example,
label it EXAMPLE on screen, and check the arithmetic. No real brands, no copied characters, no invented follower counts.

## Steps

1. **Script.** `script/<slug>.json`: `{title, lang, lines:[{id, say, showAlign?, show}]}`. `say` is what is spoken
   (Devanagari), `show` is the Hinglish caption. Short ids (`hook`, `ask`, `cta`): scenes refer to them. 60–70 s is about 200 words.
   If `say` and `show` split words differently, add `showAlign`: `say` with words joined so its count equals `show`'s.
2. **Timing.**
   - Voice file exists: `python3 scripts/align_vo.py script/<slug>.json <voice.mp3> --name <slug> --lang hi --whisper <model dir>`,
     then copy the original mp3 to `public/<slug>/vo.mp3`. Needs `pip install faster-whisper librosa` and a model, e.g.
     `python3 -c "from huggingface_hub import snapshot_download as d; d('Systran/faster-whisper-small', local_dir='<model dir>')"`.
     Read the printed word list; fix any word that is clearly off in the JSON.
   - No voice yet: `python3 $SK/scripts/draft_timeline.py script/<slug>.json src/timelines/<slug>.json`.
     Align later; scene code reads times by line id and word index, so it follows the real voice.
   - Voiceover with long pauses: `python3 scripts/tighten_vo.py <in.mp3> public/<slug>/vo.mp3 --speed 1.08 --keep 0.68` first (shortens silences, keeps pitch), then align.
3. **Storyboard.** Before coding, list per scene: lines covered, setting, who acts, the one prop, the headline, the number shown.
   Use the arc below. Show it to the user only if they asked for a storyboard.
4. **Scaffold.** `python3 $SK/scripts/new_reel.py <slug> <Name>` copies the starter to `src/<slug>/<Name>Reel.tsx` and
   registers `<Name>9x16`. Rewrite `K`, the scenes, `TOPS`, `SFX`; set `vo` and `music` (`public/<slug>/`).
   Music: reuse a bed from an earlier reel (e.g. `inflation/music.wav`) unless the user supplies one.
5. **Stills.** `npx tsc --noEmit`, then `mkdir <new dir>` and
   `node scripts/stills.mjs <Name>9x16 <new dir> <f,f,...> 0.4`. Look at the first, middle and last frame of every scene.
6. **Render** in the background (a 70 s reel takes about 20 min at full size; a `--scale=0.5` draft is much quicker):
   ```
   export REMOTION_CHROME=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
   npx remotion render <Name>9x16 out/x.mp4 --browser-executable=$REMOTION_CHROME --concurrency=4 --jpeg-quality=100 --crf=14 --x264-preset=slow --log=error
   ffmpeg -v error -y -i out/x.mp4 -c:v copy -af loudnorm=I=-14:TP=-1.5:LRA=11 -c:a aac -b:a 256k -ar 48000 ../renders/<slug>-9x16.mp4
   ```
   If that Chrome path is missing, `ls /opt/pw-browsers`. Skip the loudnorm line for a silent reel.
7. **QA**, on the render, not only on stills:
   - `$SK/scripts/sheet.sh out/x.mp4 <dir>`: look at every sheet.
   - `python3 $SK/scripts/scan.py out/x.mp4` and `tiles.py`: any one-frame flash is a bug. For each jump, view it with
     `sheet.sh out/x.mp4 <dir2> 10 <start> 2`. Caption swaps, wipes and whip-pans are expected.
   - Fix, re-render, scan again.
8. **Deliver.** Send the mp4, commit and push. Renders over 100 MB are not committed.

## Story arc (about 70 s)

| Beat | Look | What happens |
|---|---|---|
| Hook, 0–6 s | warm | The character at work, one prop in motion in the first second, big gold keyword |
| Compare | warm | Two cards, THEN and NOW: same note, fewer things |
| Dialogue | warm | Two characters, one speech bubble at a time, the insight as the punchline |
| Turn | lights down, 0.5 s | The story prop becomes the data prop (the torn note becomes a bank card) |
| Proof | dark | Chart, then ledger with a rolling total; a small round character reacts |
| Remember | dark, blurred | One line, music dips |
| Call to action | soft wipe to warm | Free guide, comment keyword typed out, profile card, Follow click |

Drop beats for a shorter reel; keep hook, dialogue, proof and call to action.

## Layout (1080x1920)
- Top 120–360: pill + headline only. Centre 390–1450: the stage (`stageMask`). Bottom 1520–1780: captions + progress only.
- Characters: scale 1.3–1.45, feet around y 1520–1560 behind a counter at y 1260. Bubbles at y 560–730, above the heads.
- Headline is English caps, two lines; captions are Hinglish; the headline never repeats a bubble or card.

## New characters
`Nikhil` (young customer, the channel's host) and `Bhaiya` (vendor, about 45) take `look` to change shirt, scarf and hair colours:
`<Bhaiya look={{ scarf: ["#5FB58A", "#2F7D57", "#1F5A3D"], hair: "#3A3A40" }} … />`. For someone structurally different
(a woman, a child), copy a rig in `Characters.tsx` and redraw head, hair and clothes; keep the bones and the pose API.

## Cover (when asked)
Copy `src/inflation/InflationCover.tsx` (a `Still`, 1080x1920): brand pill, two-line Bebas headline with the twist, both characters
with a clear reaction, one dark card with the before/after numbers, Hinglish tagline. Keep the essentials inside y 285–1635
(the 4:5 grid crop) and check it at 270 px wide. `npx remotion still <Name>Cover ../renders/<slug>-cover.png --browser-executable=$REMOTION_CHROME`
