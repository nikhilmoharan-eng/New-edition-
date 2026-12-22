import React from "react";
import { AbsoluteFill } from "remotion";
import tl from "../timelines/story-starter.json";
import { Bhaiya, bhaiBreath, bhaiSway, blinkAt, CharPose, Nikhil, nikBreath, nikDrift } from "../inflation/Characters";
import { BEB, bez, Bubble, Bulb, C, CommentBar, DarkBG, Floor, focus, glassDark, INOUT, lerp, lightArc, makeStoryReel, Note, p, ProfileCard, rack, SANS, Scene, Sfx, Slots, sp, Sparkles, stageMask, Steam, talkOpen, ticks, Timeline, Top, WarmBG, wordClock } from "./kit";

/*
 * STARTER for animated story reels: hook → dialogue → data → call to action, in ~15 s.
 * Copy it with .claude/skills/animated-story-reels/scripts/new_reel.py, then rewrite K, the scenes, TOPS and SFX.
 * It has no voice: its timeline is a draft (draft_timeline.py). Set `vo` and `music` at the bottom once they exist.
 */
const clock = wordClock(tl as Timeline);
const { w, st } = clock;
export const STARTER_SEC = clock.sec;

/* ---- every moment in the reel, all taken from the voice */
const K = {
  hook: st("hook"),
  budget: w("hook", 5),
  ask: st("ask"),
  answer: st("answer"),
  data: st("data"),
  total: w("data", 3),
  guide: st("guide"),
  comment: w("guide", 3),
  kw: w("guide", 5),
  cta: st("cta"),
  follow: w("cta", 2),
};
const WIPE = K.guide - 0.25;
const CLICK = K.follow + 0.45;
const arc = lightArc(K.data, WIPE);

/* ===================================================================== STORY (warm) */
/** the vendor: idle motion + mouth from the voice; the raised hand uses INOUT so it never snaps */
const vendor = (t: number, lines: string[], look: number): CharPose => {
  const on = clock.talking(t, lines);
  const raise = p(t, K.answer - 0.15, 0.45, INOUT);
  return {
    breathe: bhaiBreath(t),
    tilt: bhaiSway(t) * 0.5,
    blink: blinkAt(t, 1.2),
    lookX: look,
    open: talkOpen(t, on),
    smile: 0.7,
    squint: 0.25,
    aF: { sh: lerp(-4, -22, raise), el: lerp(6, -96, raise), hand: "open" },
  };
};
const Stall: React.FC<{ t: number; bulbs?: boolean }> = ({ t, bulbs = true }) => (
  <>
    <div style={{ position: "absolute", left: 0, right: 0, top: 440, height: 90, background: `repeating-linear-gradient(90deg, ${C.crimson} 0 90px, ${C.ivory} 90px 180px)`, borderRadius: "0 0 30px 30px", boxShadow: "0 18px 40px rgba(80,40,10,0.25)" }} />
    {bulbs && [170, 910].map((x, i) => <Bulb key={x} x={x} y={620} t={t} i={i} />)}
  </>
);
const Counter: React.FC = () => (
  <div style={{ position: "absolute", left: 0, right: 0, top: 1260, height: 240, background: `linear-gradient(180deg, #A9683F, ${C.wood} 30%, #6B3D22)`, borderTop: "14px solid #C58A5C" }} />
);
const Cup: React.FC<{ x: number; y: number; t: number }> = ({ x, y, t }) => (
  <>
    <Steam x={x} y={y - 60} t={t} n={2} h={150} />
    <svg width={110} height={110} viewBox="-55 -55 110 110" style={{ position: "absolute", left: x - 55, top: y - 55 }}>
      <path d="M-34,-40 L34,-40 L25,44 C10,50 -10,50 -25,44 Z" fill="#C67A3C" stroke="#fff" strokeWidth={5} strokeLinejoin="round" />
      <ellipse cx={0} cy={-40} rx={34} ry={8} fill="#9A5626" stroke="#fff" strokeWidth={4} />
    </svg>
  </>
);

const SceneHook: React.FC<{ t: number }> = ({ t }) => {
  const rise = sp(t, 0, { damping: 16, stiffness: 140 }); // characters rise on a spring from rest, never on E
  const push = 1 + 0.025 * p(t, 0, K.ask, INOUT); // slow push keeps long holds alive
  const fly = p(t, 0.5, 0.7, INOUT);
  return (
    <AbsoluteFill>
      <WarmBG t={t} />
      <AbsoluteFill style={{ ...stageMask, transform: `scale(${push})` }}>
        <Stall t={t} />
        <Bhaiya x={540} y={1560 + 60 * (1 - rise)} s={1.4} id="stV1" pose={vendor(t, [], -0.3)} />
        <Counter />
        <Cup x={190} y={1206} t={t} />
        {/* the note travels on an arc, clear of the face */}
        <div style={{ position: "absolute", left: bez(1100, 1000, 860, 700, fly), top: bez(700, 860, 1120, 1190, fly), transform: `rotate(${lerp(24, -4, fly)}deg)` }}>
          <Note w={230} h={108} value="20" />
        </div>
        <Sparkles t={t} at={K.budget} cx={815} cy={1240} col={C.gold} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const SceneTalk: React.FC<{ t: number }> = ({ t }) => {
  const askOut = p(t, K.answer - 0.2, 0.25, INOUT);
  const bubble = (text: string, col: string) => <span style={{ fontFamily: SANS, fontWeight: 800, fontSize: 44, lineHeight: 1.12, color: col }}>{text}</span>;
  return (
    <AbsoluteFill>
      <WarmBG t={t} />
      <AbsoluteFill style={{ ...stageMask, transform: `scale(${1 + 0.025 * p(t, K.ask, K.data - K.ask, INOUT)})` }}>
        <Stall t={t} bulbs={false} />
        <Nikhil x={270} y={1520} s={1.3} id="stN" pose={{ breathe: nikBreath(t), head: nikDrift(t), blink: blinkAt(t), lookX: 0.8, open: talkOpen(t, clock.talking(t, ["ask"])), brow: 0.5 * (1 - askOut), smile: 0.3 }} />
        <Bhaiya x={780} y={1520} s={1.3} id="stV2" pose={vendor(t, ["answer"], -0.7)} />
        <Counter />
        <Cup x={540} y={1206} t={t} />
        {/* one bubble at a time, above the heads; the tail stops short of the face */}
        <Bubble x={70} y={560} w={440} h={170} tail={[280, 775]} u={sp(t, K.ask)} out={askOut}>
          {bubble("Mahine ka kitna?", C.ink)}
        </Bubble>
        <Bubble x={540} y={560} w={440} h={150} tail={[780, 765]} u={sp(t, K.answer + 0.05)}>
          {bubble("Khud gin lo!", "#C47A12")}
        </Bubble>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ===================================================================== DATA (dark) */
const SceneData: React.FC<{ t: number }> = ({ t }) => {
  const u = sp(t, K.data + 0.15);
  const roll = p(t, K.total - 0.6, 0.8, INOUT); // lands on the word; invisible until it moves (no "₹000")
  return (
    <AbsoluteFill>
      {/* the story scene underneath dims away: lights down, not a cut to black */}
      <AbsoluteFill style={{ opacity: arc.darkIn(t) }}>
        <DarkBG t={t} beams={0.5 * arc.darkIn(t)} />
      </AbsoluteFill>
      <AbsoluteFill style={stageMask}>
        <div style={{ position: "absolute", left: 90, top: 560, width: 900, height: 720, ...glassDark(40), opacity: Math.min(1, u * 1.4), transform: `translateY(${(1 - u) * 70}px)` }}>
          {/* every example number is labelled as one */}
          <div style={{ position: "absolute", left: 44, top: 36, fontFamily: SANS, fontWeight: 700, fontSize: 24, letterSpacing: "0.1em", color: C.sub }}>EXAMPLE · ₹20 A DAY × 30 DAYS</div>
          <div style={{ position: "absolute", left: 44, right: 44, top: 110, display: "grid", gridTemplateColumns: "repeat(10, 1fr)", gap: 14 }}>
            {Array.from({ length: 30 }).map((_, i) => {
              const k = sp(t, K.data + 0.3 + i * 0.015);
              return <div key={i} style={{ height: 84, borderRadius: 18, background: `${C.gold}2E`, border: `2px solid ${C.gold}`, opacity: Math.min(1, k * 1.5), transform: `scale(${0.5 + 0.5 * k})` }} />;
            })}
          </div>
          <div style={{ position: "absolute", left: 0, right: 0, top: 440, display: "flex", justifyContent: "center", opacity: Math.min(1, roll * 6) }}>
            <Slots slots={[6 * roll, 0, 0]} commas={[]} size={180} col={C.gold} />
          </div>
          <div style={{ position: "absolute", left: 0, right: 0, top: 648, textAlign: "center", fontFamily: BEB, fontSize: 40, letterSpacing: "0.12em", color: C.white, opacity: p(t, K.total + 0.2, 0.3) }}>PER MONTH</div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ===================================================================== CALL TO ACTION (daylight again) */
const SceneOutro: React.FC<{ t: number }> = ({ t }) => {
  const r = rack(t, [[K.cta - 0.05, 99]]);
  return (
    <AbsoluteFill style={arc.wipeMask(t)}>
      <WarmBG t={t} />
      <Floor t={t} op={p(t, K.guide, 0.6)} />
      <AbsoluteFill style={{ ...stageMask, ...focus(r, 8, 0.9) }}>
        <Nikhil x={540} y={1090 + 60 * (1 - sp(t, WIPE + 0.2, { damping: 16, stiffness: 140 }))} s={1.05} id="stN2" pose={{ breathe: nikBreath(t), head: nikDrift(t), blink: blinkAt(t, 0.8), open: talkOpen(t, clock.talking(t, ["guide", "cta"])), smile: 0.8, aF: { sh: -24, el: 128, hand: "thumb", hr: 0 } }} />
        <CommentBar t={t} at={K.comment - 0.2} typeAt={K.kw - 0.2} keyword="BUDGET" out={K.cta - 0.1} />
      </AbsoluteFill>
      <ProfileCard t={t} at={K.cta + 0.1} click={CLICK} />
    </AbsoluteFill>
  );
};

/* ===================================================================== EDIT */
const SCENES: Scene[] = [
  [0, K.ask + 0.3, SceneHook, 0.3],
  [K.ask, K.data + 0.55, SceneTalk, 0.3],
  [K.data, WIPE + 0.8, SceneData, 0.01],
  [WIPE, 999, SceneOutro, 0.01],
];
const TOPS: Top[] = [
  { a: 0.1, b: K.ask - 0.1, pill: "THE CHAI TEST", dot: C.gold, l1: "BUDGETING,", l2: "ONE CUP AT A TIME", c2: "#C47A12", dark: false },
  { a: K.ask + 0.2, b: K.data - 0.2, pill: "THE QUESTION", dot: C.blue, l1: "SMALL SPEND,", l2: "BIG TOTAL?", c2: C.blue, dark: false },
  { a: K.data + 0.3, b: WIPE - 0.05, pill: "THE REAL MATH", dot: C.gold, l1: "IT ADDS", l2: "UP FAST", c2: C.gold, dark: true },
  { a: K.guide + 0.2, b: K.cta - 0.2, pill: "FREE GUIDE", dot: C.gold, l1: "WANT THE", l2: "BUDGET GUIDE?", c2: C.blue, dark: false },
  { a: K.cta + 0.1, b: 999, pill: "FOLLOW FOR MORE", dot: C.blue, l1: "MORE MONEY", l2: "STORIES AHEAD", c2: C.blue, dark: false },
];
const SFX: Sfx[] = [
  [0.02, "whoosh", 0.35],
  [1.15, "cash", 0.35],
  [K.budget, "chime", 0.35],
  [K.ask, "pop", 0.4],
  [K.answer, "pop", 0.4],
  [K.data, "subdrop", 0.5],
  ...ticks(K.total - 0.6, 0.8, 6, 0.4),
  [K.total + 0.2, "coin", 0.45],
  [WIPE, "whoosh", 0.45],
  [K.comment - 0.2, "pop", 0.35],
  [K.kw + 0.45, "ding", 0.4],
  [K.cta, "whoosh2", 0.4],
  [CLICK, "click", 0.6],
  [CLICK + 0.1, "bell", 0.45],
];

export const StarterReel = makeStoryReel({
  timeline: tl as Timeline,
  scenes: SCENES,
  tops: TOPS,
  sfx: SFX,
  uiDark: arc.uiDark,
  // vo: "<slug>/vo.mp3",
  // music: "<slug>/music.wav",
});
