# Motion rulebook for the "UI-collage founder story" edit

Research summary (design, animation and frame-interpolation principles), turned into concrete values for this project (Remotion, 30 fps). The style references are Wix "Forge to Table" and the Base44 sting.

## 1. Design principles (layout and type)

| Principle | Rule for this edit |
|---|---|
| **Hierarchy** (size, weight, colour, position, timing) | One focal element per frame. The headline is 64–96 px (6–9% of frame height), the supporting line 32–40 px, labels 18–22 px mono. The eye goes headline → image chip → label. |
| **One family first** | One grotesk in 2 weights (regular plus medium/bold); italic is reserved for the single key phrase per section. A second face (mono) is used only for UI labels and data. |
| **Grid** | 12-column grid; 16:9 margins 96 px, 9:16 margins 80 px. Every element snaps to a column or to the baseline (8 px). Type and photo chips share the same baseline, so photos read as words. |
| **Grouping** (proximity) | Related items move together and sit close together; unrelated groups have at least 64 px between them. |
| **Negative space** | At least 40% of every frame is empty background. There is never a full-frame word. |
| **Contrast and colour** | Neutral canvas plus one brand accent per section; the accent marks only the thing that matters (a key word, a number, the cursor). |
| **Readability in motion** | A line must hold still and fully readable for at least 0.6 s plus 0.25 s per word before it moves again. |

## 2. Animation principles (Disney's 12, filtered for UI and motion graphics)

| Principle | Applied as |
|---|---|
| **Timing** | UI pops take 6–10 frames, layout moves 12–18 frames, scene transitions 18–24 frames. |
| **Slow in, slow out** (easing) | Never linear. Entrances use ease-out `cubic-bezier(0.16, 1, 0.3, 1)`; exits use ease-in `(0.7, 0, 0.84, 0)`; moves within the frame use ease-in-out `(0.65, 0, 0.35, 1)`. |
| **Anticipation** | Before a big move the element pulls back 3–4% for 3 frames (a photo chip shrinks slightly before it grows to full frame). |
| **Follow-through and overlapping action** | Children settle 2–4 frames after their parent; a light spring (damping 14–18) lets cards land with one small overshoot, never wobble. |
| **Staging** | One action at a time: while type builds, the background holds; while a chip expands, the type waits. |
| **Arcs** | Floating photo cards travel on slight curves (a bezier path), not straight lines. |
| **Secondary action** | A cursor does the moving (drag, click, scrub), giving the edit a human hand. |
| **Exaggeration** | Only on payoff numbers (a scale punch of 1.08 → 1.00), and kept subtle. |
| **Solid drawing** | Cards get a small 3D tilt (rotateX/Y ≤ 6°) and a soft shadow that changes with height. |
| **Appeal** | Rounded 12–16 px corners, consistent strokes, real photos. |

From the UX-in-Motion principles ([Willenskomer](https://medium.com/ux-in-motion/ui-animation-principles-disney-is-dead-8bf6c66207f9)):
- **Offset and delay:** list items arrive 2–3 frames apart, which groups them.
- **Parenting:** the chip and its label move as one.
- **Masking:** text rises out of a line mask.
- **Value change:** numbers count up.
- **Dimensionality:** a chip "becomes" the next frame.

## 3. Keyframe interpolation (After Effects terms → this project)

| After Effects | Meaning | Our equivalent |
|---|---|---|
| Linear keyframe | constant speed, a mechanical feel | not used |
| Easy Ease (F9), 33% influence | gentle in and out | `Easing.bezier(0.33, 0, 0.67, 1)`, used only for camera drift |
| Custom ease, 70–90% outgoing influence (Speed Graph) | fast start, long settle: "UI snap" | `Easing.bezier(0.16, 1, 0.3, 1)` |
| Hold keyframe | frozen pose, an intentional pause | the speed graph flat at zero: hold 0.6–1.0 s on payoff frames |
| Spatial bezier (roving) | curved motion paths | quadratic path interpolation for card fly-ins |
| Motion blur (180° shutter, 16 samples) | natural blur on fast moves | `@remotion/motion-blur` `CameraMotionBlur`, only on moves faster than about 40 px per frame |

## 4. Frame interpolation (retiming footage)

| After Effects | Use | Our equivalent |
|---|---|---|
| Frame Mix (frame blending) | cheap crossfades between frames | `ffmpeg tblend` (not used: it gives ghosting) |
| Pixel Motion / Timewarp (optical flow) | smooth slow motion and speed ramps | `ffmpeg minterpolate=mi_mode=mci:mc_mode=aobmc:vsbmc=1` |
| Known artifacts | warping on fast or occluded motion | preview every ramp; fall back to a plain cut when edges tear |

**Rules:**
- Interpolate only real footage (interview clips, B-roll speed ramps), never graphics: graphics are rendered natively at 30 fps.
- Speed ramps: 100% → 40% over 8 frames into the key moment, then back to 100%.
- Render ramps as an intermediate file first, then place it in the edit, the same as After Effects' advice to render a lossless intermediate before time-remapping.

## 5. Edit structure (every frame has an intent)

| Section | Intent | Device |
|---|---|---|
| Hook, 0–3 s | **Promise**: the frame assembles itself | cursor drags photo chips in; type builds on the grid |
| 3–7 s | **Who**: name and role | chip grows to full-frame interview; the name types in |
| Story | **Show, don't tell** | screen-recording-style UI and photos on flat colour fields, one colour per chapter |
| Proof | **Evidence** | stat collage, numbers counting up, chart with a scrubbing cursor |
| Payoff | **Memorable line** | italic key phrase plus a hold keyframe |
| Sting, last 2 s | **Brand** | collage collapses into the logo; the wordmark types out |

## Sources
- [Disney's 12 principles applied to UI (IxDF)](https://ixdf.org/literature/article/ui-animation-how-to-apply-disney-s-12-principles-of-animation-to-ui-design)
- [Redesigning the 12 principles for motion design (Adobe)](https://blog.adobe.com/en/publish/2016/11/08/redesigning-the-12-principles-of-animation-for-motion-design)
- [UI animation principles: Disney is dead (UX in Motion)](https://medium.com/ux-in-motion/ui-animation-principles-disney-is-dead-8bf6c66207f9)
- [Motion design principles (Toptal)](https://www.toptal.com/designers/ux/motion-design-principles)
- [Speed between keyframes / Speed Graph (Adobe Help)](https://helpx.adobe.com/after-effects/using/speed.html)
- [Speed Graph (Noble Desktop)](https://www.nobledesktop.com/learn/after-effects/speed-graph)
- [Tiny typography decisions in motion graphics (School of Motion)](https://schoolofmotion.com/blog/tiny-typography-decisions-motion-graphics)
- [Typography in motion design (Graduate School USA)](https://www.graduateschool.edu/learn/premiere-pro/typography-motion-design)
- [Time-stretching and time-remapping (Adobe Help)](https://helpx.adobe.com/after-effects/using/time-stretching-time-remapping.html)
- [Frame-rate manipulation: frame blending and Pixel Motion (ProVideo Coalition)](https://www.provideocoalition.com/cmg_hidden_gems_chapter_28_frame_rate_manipulation/)
