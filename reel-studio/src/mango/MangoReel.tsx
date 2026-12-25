import React from "react";
import { AbsoluteFill, Easing } from "remotion";
import tl from "../timelines/mango.json";
import { Leaves, Shafts } from "../flatrate/FlatRateReel";
import { BEB, Bubble, bump, C, DarkBG, DEV, Floor, focus, glassDark, GoldText, INOUT, lerp, lightArc, makeStoryReel, mixC, p, ProfileCard, SANS, Scene, Sfx, sp, Sparkles, stageMask, talkOpen, ticks, Timeline, Top, TopPill, WarmBG, wordClock } from "../storykit/kit";
import { Acting, gaze, glide, hold, Person, WalkPlan } from "../storykit/rig";
import { Can, GRIP2, Hourglass, Mango, MangoTree, Pot, Sapling, SPOUT, Water, YoungTree } from "./Garden";

/*
 * "The cost of delay in SIP — Mali Chacha's mango tree" — @niks.finance, 9:16, 60 fps, cut to the Raju v3 voice.
 *
 * NUMBERS (worked example, labelled as an example on screen). ₹10,000 a month at 12 % a year, invested at the start of each month:
 *   from 25 to 55 (360 months)  ₹3.53 crore, paid in ₹36 lakh   → "about 3.5 crore"
 *   from 35 to 55 (240 months)  ₹99.9 lakh,  paid in ₹24 lakh   → "about 1 crore"
 *   ten years late: ₹12 lakh less invested, about ₹2.5 crore less at 55
 */
const clock = wordClock(tl as Timeline);
const { w, st, talking } = clock;
export const MANGO_SEC = clock.sec;
const sip = (m: number) => (m <= 0 ? 0 : 10000 * ((1.01 ** m - 1) / 0.01) * 1.01);

const K = {
  mali: w("secret", 8),
  chacha: w("secret", 9),
  sec60: w("hook2", 2),
  tum: w("hook2", 5),
  two: st("two"),
  paudha: w("two", 5),
  pehle: st("first"),
  lagaya: w("first", 4),
  later: st("later"),
  socha: w("later", 2),
  dus: w("later", 3),
  saal: w("later", 4),
  baad: w("later", 5),
  lagaunga: w("later", 6),
  asked: st("asked"),
  poocha: w("asked", 4),
  why: st("why"),
  dbl: w("why", 1),
  phal: w("why", 6),
  said: st("said"),
  beta: w("said", 2),
  paani: w("said", 3),
  dbl2: w("said", 4),
  par: st("cant"),
  dus2: w("cant", 2),
  saal2: w("cant", 3),
  wapas: w("cant", 4),
  sakte: w("cant", 7),
  costly: st("costly"),
  mehengi: w("costly", 3),
  kam: w("costly", 5),
  nahi: w("costly", 7),
  late: st("late"),
  shuru: w("late", 2),
  sip: st("sip"),
  dost: w("sip", 1),
  k10: w("sip", 4),
  p12: w("rate", 0),
  a25: st("a25"),
  n25: w("a25", 1),
  a35: st("a35"),
  n35: w("a35", 1),
  till: st("till55"),
  n55: w("till55", 0),
  one: st("one"),
  cr1: w("one", 6),
  three: st("three"),
  cr3: w("three", 6),
  ten: st("ten"),
  n10: w("ten", 1),
  saved: st("saved"),
  loss: st("loss"),
  l25: w("loss", 1),
  nuksaan: w("loss", 4),
  comp: st("time"),
  samay: w("time", 5),
  hai: w("time", 9),
  start: st("start"),
  shuru2: w("start", 4),
  cta: st("cta"),
  follow: w("cta", 5),
};
const GROUND = 1405;
const S = 1.1;
const T2 = K.two - 0.3; // the two cards slide in
const KN = K.pehle - 0.4; // Nikhil goes down on one knee
const SET = K.lagaya - 0.1; // sapling is in the soil
const PAT = [SET + 0.42, SET + 0.8];
const UP = SET + 1.05;
const GROW = UP + 0.1;
const YEARS = K.dus - 0.1; // calendar over the untouched pot starts to run
const PLACE = K.socha - 0.1; // Rohan's pot lands on the stool
const T3 = K.asked - 0.2;
const TIP = T3 + 0.35; // the can tilts
const DRY = K.said + 0.05; // …and comes back up
const GLASS = K.dus2 - 0.35; // the hourglass appears over Chacha's finger
const FUSE = K.sakte + 0.12;
const FLIP = K.costly - 0.1;
const WIPE = K.hai + 0.02;
const TURN = K.shuru2 - 0.05;
const CLICK = K.follow + 0.75;
const arc = lightArc(FLIP + 0.12, WIPE);
const clean = (v: number) => Math.min(1, Math.max(0, v));

/* ===================================================================== ACTING */
const MX = 712;
const MS = 1.18;
export const M_IN: WalkPlan = { x0: 1250, x1: MX, t0: 0.05, t1: 2.15, steps: 4, ramp: 0.55 };
/** Mali Chacha walks in with a potted sapling, lifts it with both hands, then opens a palm to the viewer */
export const maliA = (t: number): Acting => {
  const lift = glide([[0, -116, -276], [K.chacha - 0.45, -114, -318], [K.tum - 0.2, -118, -300]], 0.8)(t);
  // the free hand shows the big tree behind him, then settles lower; it never crosses the chest (that lifts the elbow to his chin)
  const r = glide([[0, 84, -240], [K.chacha - 0.55, 140, -350], [K.tum - 0.35, 132, -318]], 0.85)(t);
  const talk = hold(t, K.chacha, 99, 0.6);
  const g = gaze(t, [[0, -0.7, 0], [M_IN.t1 - 0.1, 0, 0], [K.chacha - 0.3, -0.55, 0.15], [K.sec60 - 0.35, 0, 0], [K.two - 0.6, -0.6, 0]], 0.7);
  const warm = hold(t, M_IN.t1 - 0.1, 99);
  return {
    ...g,
    smile: 0.7 + 0.25 * warm,
    squint: 0.25 * warm,
    brow: 0.3 * hold(t, K.chacha - 0.2, K.sec60),
    nod: 5 * hold(t, K.tum + 0.25, K.tum + 0.45, 0.25),
    lean: -2 * hold(t, K.chacha - 0.5, K.sec60 - 0.2, 0.6),
    cap: 1.5 * Math.sin(t * 1.4),
    L: { to: [lift[0], lift[1]], w: 1, hand: "open", hr: 97, hrW: 1, item: <g transform="translate(16,0) rotate(-97)"><Pot id="mpot"><Sapling t={t} /></Pot></g> },
    R: { to: [r[0] + 3 * talk * Math.sin(t * 2.3), r[1] + 6 * talk * Math.sin(t * 3.1)], w: hold(t, K.chacha - 0.6, 99, 0.5), hand: "open", hr: -128, hrW: hold(t, K.chacha - 0.5, 99, 0.8) },
  };
};
const friendA = (who: 0 | 1) => (t: number): Acting => {
  const g = gaze(t, who ? [[0, -0.5, 0.5], [1.5, 0.7, 0], [K.chacha + 0.2, -0.5, 0.45], [K.tum, 0.7, 0]] : [[0, 0.5, 0.5], [1.2, 0.7, 0], [K.chacha + 0.5, 0.45, 0.45], [K.tum + 0.2, 0.7, 0]], who ? 1.3 : 2.9);
  return { ...g, smile: 0.6, brow: 0.3 * hold(t, 1.2, K.chacha), nod: 4 * hold(t, 3 + who * 0.5, 3.2 + who * 0.5, 0.25) };
};

/** Friend 1: down on one knee, plants, pats twice, stands up and looks at his tree */
const MOUND = 185; // from his feet to the middle of the soil bed (character units)
const MH = 66;
const kneel = (t: number) => p(t, KN, 0.8, INOUT) * (1 - p(t, UP, 0.85, INOUT));
export const nikPlant = (t: number): Acting => {
  const kn = kneel(t);
  const pat = Math.max(...PAT.map((a) => Math.sin(Math.PI * clean((t - a + 0.24) / 0.36)) ** 2));
  const r = glide([[0, 80, -300], [KN + 0.12, MOUND + 4, -MH - 40], [SET - 0.3, MOUND + 4, -MH - 26], [SET + 0.06, MOUND + 34, -MH - 14], [K.lagaunga - 0.5, 152, -330]], 0.8)(t);
  const l = glide([[0, 46, -288], [KN + 0.12, 104, -156]], 0.75)(t);
  const g = gaze(t, [[0, 0.3, 0.5], [K.two + 0.55, 0, 0], [K.paudha, 0.5, 0.5], [KN + 0.2, 0.65, 0.8], [UP + 0.15, 0.7, 0], [GROW + 0.7, 0.55, -0.7], [K.lagaunga, 0, 0]], 0.4);
  const stand = p(t, UP + 0.05, 0.5, INOUT);
  const trunk = p(t, K.lagaunga - 0.5, 0.5, INOUT);
  return {
    ...g,
    face: 0.8 * hold(t, KN - 0.05, UP + 0.6, 0.5),
    kneel: kn,
    lean: 35 * p(t, KN + 0.12, 0.85, INOUT) * (1 - p(t, UP - 0.1, 0.8, INOUT)) + 2.5 * pat * kn,
    smile: 0.65 + 0.3 * stand,
    squint: 0.35 * trunk,
    brow: 0.7 * hold(t, GROW + 0.6, K.lagaunga),
    open: 0.3 * hold(t, GROW + 0.7, K.lagaunga - 0.2, 0.3),
    R: {
      to: [r[0], r[1] - 40 * pat],
      w: (1 - stand) + trunk,
      plumb: true,
      hand: t < SET + 0.08 ? "fist" : "open",
      hr: lerp(0, -28, p(t, SET + 0.1, 0.4, INOUT)) - 120 * trunk,
      hrW: 1 - stand + trunk,
      item: t < SET ? <g transform="translate(-4,32)"><Sapling t={t} ball /></g> : undefined,
    },
    L: { to: [l[0], l[1]], w: 1 - p(t, UP + 0.05, 0.5, INOUT), plumb: true, hand: "open", hr: lerp(-60, -10, p(t, KN + 0.12, 0.7, INOUT)), hrW: 1 - stand },
  };
};
/** Friend 2: sets the pot aside, shrugs, waves it off */
const STOOL = 150;
const STOOL_H = 205;
export const rohDelay = (t: number): Acting => {
  const l = glide([[0, -118, -326], [PLACE - 0.66, -STOOL, -STOOL_H - 66], [PLACE + 0.12, -78, -262]], 0.66)(t);
  const r = glide([[0, 84, -240], [K.dus - 0.3, 128, -326], [K.saal + 0.1, 104, -368], [K.baad + 0.02, 150, -316], [K.lagaunga + 0.55, 90, -250]], 0.5)(t);
  const flick = p(t, K.saal + 0.05, 0.3, INOUT) * (1 - p(t, K.baad + 0.05, 0.4, INOUT));
  const shrug = hold(t, K.dus - 0.25, K.lagaunga + 0.4, 0.4);
  const g = gaze(t, [[0, -0.4, 0.4], [K.two + 0.75, 0, 0], [K.paudha + 0.2, -0.5, 0.5], [KN + 0.5, -0.7, 0], [PLACE - 0.6, -0.65, 0.6], [K.socha + 0.25, 0.45, -0.5], [K.dus - 0.15, 0, 0], [K.lagaunga + 0.4, 0.6, 0]], 1.6);
  return {
    ...g,
    lean: -7 * hold(t, PLACE - 0.6, PLACE + 0.1, 0.4) + 5 * shrug,
    head: 5 * shrug,
    smile: 0.5 + 0.15 * shrug,
    brow: 0.75 * shrug + 0.5 * hold(t, K.socha + 0.2, K.dus),
    squint: 0.35 * shrug,
    open: talkOpen(t, t > K.dus - 0.05 && t < K.lagaunga + 0.75),
    L: {
      to: l,
      w: 1 - p(t, K.lagaunga + 0.4, 0.5, INOUT),
      plumb: true,
      hand: t < PLACE + 0.05 ? "fist" : "open",
      hr: lerp(0, -46, p(t, PLACE + 0.14, 0.5, INOUT)),
      hrW: 1 - p(t, K.lagaunga + 0.3, 0.5, INOUT),
      item: t < PLACE ? <g transform="translate(0,66)"><Pot id="rpot"><Sapling t={t} ph={1} /></Pot></g> : undefined,
    },
    R: { to: r, w: hold(t, K.dus - 0.35, K.lagaunga + 0.7, 0.45), hand: "open", hr: -122 - 42 * flick, hrW: hold(t, K.dus - 0.3, K.lagaunga + 0.6, 0.45) },
  };
};

/** Friend 2, years later: pours double water and turns to ask */
const RX = 606;
const CX = 246;
const tilt = (t: number) => 14 + 25 * p(t, TIP, 0.8, INOUT) * (1 - p(t, DRY, 0.7, INOUT)) - 11 * p(t, DRY, 0.7, INOUT);
const canHand = (t: number) => glide([[0, 118, -338], [DRY + 0.15, 100, -282]], 0.9)(t);
const inCan = (pt: readonly [number, number], deg: number) => {
  const r = (deg * Math.PI) / 180;
  return [pt[0] * Math.cos(r) - (pt[1] + 12) * Math.sin(r), pt[0] * Math.sin(r) + (pt[1] + 12) * Math.cos(r)] as const;
};
export const rohPour = (t: number): Acting => {
  const h = canHand(t);
  const a = tilt(t);
  const shake = 1.6 * Math.sin(t * 9) * hold(t, TIP + 0.6, DRY, 0.3);
  const g2 = inCan(GRIP2, a);
  const ask = hold(t, K.why - 0.1, K.said);
  const real = hold(t, K.wapas, 99, 0.5);
  const g = gaze(t, [[0, 0.65, 0.6], [K.poocha - 0.35, -0.75, 0], [K.phal - 0.1, 0.65, 0.5], [K.phal + 0.75, -0.75, 0], [GLASS + 0.2, -0.6, -0.5], [K.wapas + 0.3, 0.6, 0.5], [K.sakte + 0.1, -0.6, 0.1]], 2.1);
  return {
    ...g,
    lean: 6 * hold(t, TIP, DRY, 0.7) - 2 * real,
    head: -3 * ask + 4 * real,
    smile: 0.1 - 0.35 * hold(t, K.poocha - 0.2, K.beta) - 0.15 * real,
    brow: 0.6 * ask + 0.9 * real,
    browTilt: 0.9 * hold(t, T3, K.dbl2 + 0.2, 0.4) + 0.6 * real,
    open: Math.max(talkOpen(t, talking(t, ["why"])), 0.35 * hold(t, K.dus2 + 0.2, K.sakte + 0.3, 0.3)),
    R: { to: [h[0], h[1] + shake], w: 1, hand: "fist", hr: a, hrW: 1, item: <g transform="translate(0,12)"><Can /></g> },
    L: { to: [h[0] + g2[0] - 4, h[1] + shake + g2[1]], w: 1, hand: "open", hr: a - 62, hrW: 1 },
  };
};
/** Mali Chacha: watches, chuckles (two bounces), offers the point with an open palm, then taps the hourglass */
export const maliB = (t: number): Acting => {
  const laugh = hold(t, K.said - 0.15, K.beta - 0.05, 0.3);
  const bounce = laugh * Math.sin((t - K.said + 0.15) * 9.6) ** 2;
  const tap = Math.max(...[K.dus2 + 0.04, K.saal2 + 0.12].map((a) => Math.sin(Math.PI * clean((t - a + 0.14) / 0.28)) ** 2));
  const r = glide([[0, 84, -240], [K.paani - 0.45, 150, -332], [GLASS - 0.1, 140, -418], [K.wapas + 0.05, 146, -352]], 0.72)(t);
  const l = glide([[0, -84, -240], [K.said - 0.45, -44, -292], [K.beta + 0.25, -92, -250]], 0.62)(t);
  const bow = Math.sin(Math.PI * p(t, K.said - 0.45, 0.6, INOUT)) ** 2 + Math.sin(Math.PI * p(t, K.beta + 0.25, 0.6, INOUT)) ** 2;
  const up = p(t, GLASS - 0.1, 0.6, INOUT) * (1 - p(t, K.wapas + 0.05, 0.6, INOUT));
  const no = hold(t, K.wapas + 0.35, K.sakte + 0.1, 0.3);
  const g = gaze(t, [[0, 0.7, 0], [T3 + 1.3, 0.75, 0.3], [K.why, 0.75, 0], [K.said + 0.1, 0.3, 0], [K.beta, 0.75, 0], [K.paani + 0.05, 0.75, 0.35], [K.par, 0.75, 0], [GLASS + 0.2, 0.55, -0.6], [K.wapas, 0.7, 0]], 1.1);
  return {
    ...g,
    bob: -8 * bounce,
    squash: 1 + 0.022 * bounce,
    lean: -4 * laugh + 3.5 * hold(t, K.beta, K.sakte + 0.2, 0.6),
    head: -5 * laugh + 3.5 * no * Math.sin((t - K.wapas) * 8.5),
    cap: -4 * bounce + 1.2 * Math.sin(t * 1.3),
    smile: 0.65 + 0.35 * laugh - 0.35 * hold(t, K.par, K.sakte + 0.3, 0.4),
    squint: 0.95 * laugh + 0.15,
    brow: 0.3 * hold(t, K.beta, K.par) + 0.5 * hold(t, K.dus2, K.sakte),
    open: Math.max(talkOpen(t, talking(t, ["cant"]) || (t > K.beta - 0.05 && t < K.par - 0.15)), 0.7 * laugh),
    nod: 5 * hold(t, K.dbl2 + 0.1, K.dbl2 + 0.3, 0.25),
    R: { to: [r[0], r[1] - 14 * tap], w: hold(t, K.paani - 0.55, 99, 0.5), hand: up > 0.5 ? "point" : "open", hr: lerp(-104, -176, up) + (up > 0.5 ? 180 : 0), hrW: hold(t, K.paani - 0.5, 99, 0.5) },
    L: { to: [l[0] - 48 * bow, l[1]], w: hold(t, K.said - 0.5, K.beta + 0.45, 0.45), hand: "open" },
  };
};

/* ===================================================================== SCENE 1 — THE NURSERY */
const Bamboo: React.FC<{ x: number; y: number; w: number }> = ({ x, y, w: W }) => (
  <g transform={`translate(${x},${y})`} strokeLinecap="round">
    {[26, W - 26].map((px) => (
      <g key={px}>
        <path d={`M${px},20 V${1340 - y}`} stroke="#9C7436" strokeWidth={19} />
        <path d={`M${px - 3},20 V${1340 - y}`} stroke="#D2A85C" strokeWidth={10} />
        {[160, 340, 520, 700].map((q) => <path key={q} d={`M${px - 9},${q} h18`} stroke="#7A5722" strokeWidth={4} />)}
      </g>
    ))}
    <path d={`M-30,0 L${W + 30},0 L${W + 6},112 L-6,112 Z`} fill="#D9B36A" stroke="#8F6A2E" strokeWidth={3} strokeLinejoin="round" />
    {Array.from({ length: 13 }).map((_, i) => <path key={i} d={`M${lerp(-26, W + 26, (i + 0.5) / 13)},4 L${lerp(-4, W + 4, (i + 0.5) / 13)},108`} stroke={i % 2 ? "#B98D42" : "#EBCB86"} strokeWidth={9} />)}
    <path d={`M-32,2 H${W + 32} M-8,110 H${W + 8}`} stroke="#8F6A2E" strokeWidth={12} />
    <path d={`M-32,-1 H${W + 32} M-8,107 H${W + 8}`} stroke="#EBCB86" strokeWidth={4} />
  </g>
);
export const Meadow: React.FC<{ sun?: [number, number] }> = ({ sun = [180, 560] }) => (
  <g>
    <defs>
      <linearGradient id="nsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#D3E6FF" /><stop offset="0.6" stopColor="#F3F3EC" /><stop offset="1" stopColor="#FCEBCB" /></linearGradient>
      <radialGradient id="nsun"><stop offset="0" stopColor="#FFF6DA" stopOpacity={1} /><stop offset="0.3" stopColor="#FFE4B3" stopOpacity={0.75} /><stop offset="1" stopColor="#FFE4B3" stopOpacity={0} /></radialGradient>
      <linearGradient id="ngr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#A9D08B" /><stop offset="1" stopColor="#79B06C" /></linearGradient>
    </defs>
    <path d="M-120,340 H1200 V1240 H-120 Z" fill="url(#nsky)" />
    <circle cx={sun[0]} cy={sun[1]} r={330} fill="url(#nsun)" />
    <path d="M-120,1060 C80,940 260,980 420,1040 C620,930 860,950 1200,1070 V1300 H-120 Z" fill="#CBE2BE" />
    <path d="M-120,1130 C160,1050 380,1080 560,1130 C760,1060 980,1070 1200,1140 V1320 H-120 Z" fill="#B0D19D" />
    <path d="M-120,1230 C200,1206 820,1206 1200,1230 V1700 H-120 Z" fill="url(#ngr)" />
  </g>
);
const NurseryBack: React.FC<{ t: number }> = ({ t }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
    <Meadow />
    {/* glass house */}
    <g transform="translate(560,1120)" fill="rgba(222,240,255,0.55)" stroke="#fff" strokeWidth={6} strokeLinejoin="round">
      <path d="M-120,90 V-60 C-120,-150 120,-150 120,-60 V90 Z" />
      <path d="M-60,90 V-112 M0,90 V-128 M60,90 V-112 M-120,-40 H120 M-120,30 H120" fill="none" strokeWidth={4} />
    </g>
    {/* two shelves of terracotta pots */}
    {[[1090, 0.62], [1236, 0.78]].map(([y, s], r) => (
      <g key={r}>
        <path d={`M-20,${y} H1110`} stroke="#8F6A3E" strokeWidth={r ? 18 : 13} />
        <path d={`M-20,${y - 4} H1110`} stroke="#C99E63" strokeWidth={r ? 7 : 5} />
        {Array.from({ length: 9 }).map((_, i) => <g key={i} transform={`translate(${44 + i * 126 + r * 40},${y - 6}) scale(${s})`}><Pot id={`sp${r}${i}`}><Sapling t={t} ph={i + r * 3} /></Pot></g>)}
      </g>
    ))}
    <ellipse cx={820} cy={1350} rx={330} ry={34} fill="#3E6B3C" opacity={0.28} />
    <g transform="translate(835,1348) scale(1.34)"><MangoTree g={1} t={t} id="nt" /></g>
  </svg>
);
const Path: React.FC = () => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
    <path d="M-120,1356 C240,1336 840,1336 1200,1352 V1500 H-120 Z" fill="#E8D6B4" />
    <path d="M-120,1356 C240,1336 840,1336 1200,1352" fill="none" stroke="#C9B183" strokeWidth={4} />
    {[[70, 1392, 74], [236, 1384, 66], [400, 1396, 78], [566, 1386, 70], [736, 1398, 80], [906, 1388, 70], [1056, 1398, 66], [150, 1434, 88], [350, 1438, 90], [560, 1438, 92], [780, 1440, 92], [990, 1436, 88]].map(([x, y, r], i) => (
      <ellipse key={i} cx={x} cy={y} rx={r} ry={r * 0.2} fill={i % 2 ? "#F4E8CF" : "#EFE0C2"} stroke="#CDB68A" strokeWidth={2.5} />
    ))}
  </svg>
);
const Table: React.FC<{ t: number }> = ({ t }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
    <ellipse cx={250} cy={1392} rx={230} ry={18} fill="rgba(15,23,42,0.22)" />
    <path d="M62,1180 V1386 M438,1180 V1386" stroke="#6B4423" strokeWidth={24} strokeLinecap="round" />
    <path d="M58,1180 V1384 M434,1180 V1384" stroke="#A97645" strokeWidth={8} strokeLinecap="round" />
    <path d="M60,1290 H440" stroke="#7A5230" strokeWidth={16} />
    <path d="M28,1160 H472 C480,1160 480,1190 472,1190 H28 C20,1190 20,1160 28,1160 Z" fill="#B98350" stroke="#6B4423" strokeWidth={3} />
    <path d="M36,1167 H464" stroke="#E7BE8A" strokeWidth={4} strokeLinecap="round" />
    <g transform="translate(196,1164) scale(0.82)"><Pot id="tb1"><Sapling t={t} ph={0.4} /></Pot></g>
    <g transform="translate(312,1164) scale(0.82)"><Pot id="tb2"><Sapling t={t} ph={2.2} /></Pot></g>
  </svg>
);
const SceneNursery: React.FC<{ t: number }> = ({ t }) => {
  const out = p(t, T2, 0.45, INOUT);
  const cam = 1 + 0.08 * p(t, 0, T2 + 0.4, Easing.bezier(0.4, 0, 0.6, 1));
  return (
    <AbsoluteFill>
      <WarmBG t={t} />
      <AbsoluteFill style={{ ...stageMask, ...focus(out, 14, 0.75) }}>
        <AbsoluteFill style={{ transform: `scale(${cam})`, transformOrigin: "640px 1210px" }}>
          <div style={{ position: "absolute", inset: 0, filter: "blur(3px)", transform: `translateX(${14 * p(t, 0, 7, INOUT) - 7}px)` }}><NurseryBack t={t} /></div>
          <div style={{ position: "absolute", inset: 0, filter: "blur(1.2px)" }}><svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}><Bamboo x={-6} y={486} w={500} /></svg></div>
          <Path />
          <div style={{ position: "absolute", inset: 0, filter: "blur(1.4px)" }}>
            <Person who="nikhil" x={128} y={1368} s={0.92} id="n1" t={t} ph={0.3} act={friendA(0)} />
            <Person who="late" x={376} y={1368} s={0.94} id="r1" t={t} ph={0.7} act={friendA(1)} />
            <Table t={t} />
          </div>
          <Person who="mali" y={GROUND} s={MS} id="m1" t={t} walks={[M_IN]} act={maliA} />
        </AbsoluteFill>
        <Shafts t={t} op={0.75} />
        <Leaves x={30} y={1505} s={0.6} t={t} />
        <Leaves x={1056} y={1512} s={0.68} t={t} flip />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
const Hook: React.FC<{ t: number }> = ({ t }) => {
  const end = K.two - 0.35;
  if (t > end + 0.35) return null;
  const out = p(t, end, 0.3, INOUT);
  const swap = p(t, K.sec60 - 0.15, 0.3, INOUT);
  const ring = p(t, K.sec60 - 0.1, 1.9, Easing.bezier(0.45, 0, 0.55, 1));
  return (
    <div style={{ position: "absolute", inset: 0, opacity: 1 - out, transform: `translateY(${-24 * out}px)` }}>
      <div style={{ position: "absolute", top: 116, left: 0, width: 1080, display: "flex", justifyContent: "center" }}>
        <div style={{ position: "absolute", opacity: 1 - p(t, K.sec60 - 0.15, 0.15, INOUT), transform: `translateY(${-14 * swap}px)` }}>
          <TopPill dark={false} dot={C.gold} pin={1}>HOW A GARDENER EXPLAINED</TopPill>
        </div>
        {swap > 0 && (
          <div style={{ position: "absolute", opacity: p(t, K.sec60, 0.15, INOUT), transform: `translateY(${14 * (1 - swap)}px) scale(${0.8 + 0.2 * sp(t, K.sec60 - 0.15)})` }}>
            <TopPill dark={false} dot={C.coral} pin={1}>
              <svg width={30} height={30} viewBox="-15 -15 30 30" style={{ marginLeft: -6 }}>
                <circle r={11} fill="none" stroke="rgba(20,26,46,0.15)" strokeWidth={4} />
                <circle r={11} fill="none" stroke={C.coral} strokeWidth={4} strokeDasharray={69.1} strokeDashoffset={69.1 * ring} transform="rotate(-90)" strokeLinecap="round" />
              </svg>
              IN 60 SECONDS
            </TopPill>
          </div>
        )}
      </div>
      {["THE WEALTH", "SECRET"].map((s, i) => (
        <div key={s} style={{ position: "absolute", top: 178 + i * 102, left: 0, width: 1080, display: "flex", justifyContent: "center", filter: "drop-shadow(0 5px 10px rgba(150,95,10,0.35))" }}>
          <GoldText text={s} w={860} h={106} size={112} family={BEB} id={`hk${i}`} shine={(t * 0.35) % 1} y={96} spacing={4} />
        </div>
      ))}
    </div>
  );
};

/* ===================================================================== SCENE 2 — DAY 1 / TEN YEARS LATER */
const cyc = (t: number) => p(t, GROW, T3 - GROW - 0.1, Easing.bezier(0.45, 0, 0.55, 1));
const CARD_TOP = 430;
const CARD_H = 985;
const FEET = 884;
const Plot: React.FC<{ t: number; id: string; W: number; children?: React.ReactNode }> = ({ t, id, W, children }) => {
  const u = cyc(t);
  const eve = 0.5 - 0.5 * Math.cos(2 * Math.PI * 2 * u);
  const sun = (0.24 + 2 * u) % 1;
  return (
    <svg width={W} height={CARD_H} viewBox={`${-W / 2} 0 ${W} ${CARD_H}`} style={{ position: "absolute", inset: 0 }}>
      <defs>
        <linearGradient id={`${id}s`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={mixC([204, 226, 255, 1], [246, 170, 108, 1], eve)} /><stop offset="1" stopColor={mixC([252, 240, 214, 1], [255, 214, 150, 1], eve)} /></linearGradient>
        <linearGradient id={`${id}g`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={mixC([164, 208, 136, 1], [170, 178, 98, 1], eve)} /><stop offset="1" stopColor={mixC([112, 170, 100, 1], [124, 138, 70, 1], eve)} /></linearGradient>
        <radialGradient id={`${id}u`}><stop offset="0" stopColor="#FFF9E6" /><stop offset="0.22" stopColor="#FFE9B0" stopOpacity={0.95} /><stop offset="1" stopColor="#FFD98A" stopOpacity={0} /></radialGradient>
      </defs>
      <path d={`M-400,0 H400 V800 H-400 Z`} fill={`url(#${id}s)`} />
      <circle cx={lerp(-400, 400, sun)} cy={470 - 300 * Math.sin(Math.PI * sun)} r={150} fill={`url(#${id}u)`} />
      {[0, 1, 2].map((i) => {
        const x = ((((i * 310 + t * 9 + u * 1900) % 960) + 960) % 960) - 480;
        return <path key={i} d="M-70,16 C-92,16 -92,-14 -62,-14 C-54,-42 -10,-44 0,-20 C22,-38 58,-24 52,-2 C78,-4 80,18 58,18 Z" transform={`translate(${x},${190 + i * 74}) scale(${0.9 - i * 0.14})`} fill="#fff" opacity={0.72} />;
      })}
      <path d="M-400,690 C-240,620 -90,640 40,690 C170,630 300,640 400,680 V860 H-400 Z" fill={mixC([190, 218, 172, 1], [205, 182, 120, 1], eve)} />
      <path d="M-400,776 C-200,760 200,760 400,776 V1000 H-400 Z" fill={`url(#${id}g)`} />
      {children}
    </svg>
  );
};
const Tag: React.FC<{ children: React.ReactNode; bg: string; col: string; u: number }> = ({ children, bg, col, u }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top: 24, display: "flex", justifyContent: "center", transform: `scale(${0.7 + 0.3 * u})`, opacity: Math.min(1, u * 1.5) }}>
    <div style={{ padding: "9px 24px 11px", borderRadius: 999, background: bg, color: col, fontFamily: SANS, fontWeight: 800, fontSize: 27, letterSpacing: "0.03em", whiteSpace: "nowrap", boxShadow: "0 8px 20px rgba(20,26,46,0.2)" }}>{children}</div>
  </div>
);
const NX = -142; // Nikhil in his card, from the middle of the card
const RXC = 78;
const SceneCards: React.FC<{ t: number }> = ({ t }) => {
  const inn = sp(t, T2, { damping: 18, stiffness: 120 });
  const f = p(t, K.later - 0.1, 0.6, INOUT); // attention moves from friend 1 to friend 2
  const wl = lerp(570, 478, f);
  const wr = 980 - wl;
  const g = p(t, GROW, 2.35, Easing.bezier(0.35, 0, 0.35, 1));
  const zoom = 1 + 0.1 * p(t, T3 - 0.05, 0.5, INOUT);
  const yr = 1 + 9 * p(t, YEARS, K.lagaunga + 0.25 - YEARS, Easing.bezier(0.4, 0, 0.6, 1));
  const tagU = sp(t, YEARS - 0.1, { damping: 14, stiffness: 150 });
  const pat = Math.max(...PAT.map((a) => bump(t, a, 0.25)));
  const ls = sp(t, PLACE - 0.02, { damping: 10, stiffness: 260 });
  const card = (x: number, W: number, side: number, rim: string, kids: React.ReactNode) => (
    <div style={{ position: "absolute", left: x + side * (1 - inn) * 560, top: CARD_TOP, width: W, height: CARD_H, borderRadius: 44, overflow: "hidden", boxShadow: "0 26px 60px rgba(60,50,20,0.28)", border: `6px solid ${rim}`, boxSizing: "border-box" }}>
      <div style={{ position: "absolute", left: -6, top: -6, width: W, height: CARD_H }}>{kids}</div>
    </div>
  );
  return (
    <AbsoluteFill>
      <WarmBG t={t} />
      <AbsoluteFill style={{ ...stageMask, transform: `scale(${zoom})`, transformOrigin: "540px 900px" }}>
        {card(40, wl, -1, "#2DB8A6", (
          <>
            <Plot t={t} id="pl" W={wl}>
              <ellipse cx={NX + MOUND} cy={FEET - 8} rx={lerp(100, 250, g)} ry={lerp(12, 26, g)} fill="#2C5232" opacity={0.3} />
              <path d={`M${NX + MOUND - 92},${FEET + 4} C${NX + MOUND - 76},${FEET - 52} ${NX + MOUND - 40},${FEET - MH} ${NX + MOUND},${FEET - MH + 3 * pat} C${NX + MOUND + 40},${FEET - MH} ${NX + MOUND + 76},${FEET - 52} ${NX + MOUND + 92},${FEET + 4} C${NX + MOUND + 40},${FEET + 14} ${NX + MOUND - 40},${FEET + 14} ${NX + MOUND - 92},${FEET + 4} Z`} fill="#7A4E2A" stroke="#4F2F16" strokeWidth={3} />
              <path d={`M${NX + MOUND - 60},${FEET - 30} l14,-6 M${NX + MOUND - 20},${FEET - 44} l12,-3 M${NX + MOUND + 26},${FEET - 38} l14,4 M${NX + MOUND + 10},${FEET - 14} l16,-2 M${NX + MOUND - 44},${FEET - 8} l14,2`} stroke="#A87546" strokeWidth={5} strokeLinecap="round" />
              {t >= SET && <g transform={`translate(${NX + MOUND},${FEET - MH + 4}) scale(${lerp(1, 0.86, Math.min(1, g * 4))})`}><MangoTree g={g} t={t} id="ct" /></g>}
              {PAT.map((a) => t > a && t < a + 0.6 ? [-1, 1].map((q) => <circle key={`${a}${q}`} cx={NX + MOUND + 34 + q * (20 + 50 * p(t, a, 0.6))} cy={FEET - MH - 6 - 26 * Math.sin(Math.PI * p(t, a, 0.6))} r={8} fill="#A87546" opacity={0.7 * (1 - p(t, a + 0.1, 0.5))} />) : null)}
            </Plot>
            <Person who="nikhil" x={wl / 2 + NX} y={FEET} s={1} id="n2" t={t} ph={0.2} act={nikPlant} />
            <Tag bg="#0F9C8C" col="#fff" u={sp(t, T2 + 0.35)}>{t < GROW + 0.9 ? "FRIEND 1 • DAY 1" : "FRIEND 1 • 10 YEARS"}</Tag>
          </>
        ))}
        {card(40 + wl + 20, wr, 1, "#E9A24A", (
          <>
            <Plot t={t} id="pr" W={wr}>
              <ellipse cx={RXC - STOOL} cy={FEET + 2} rx={78} ry={11} fill="#2C5232" opacity={0.35} />
              <g transform={`translate(${RXC - STOOL},${FEET})`} strokeLinecap="round">
                <path d={`M-40,-${STOOL_H - 14} L-58,0 M40,-${STOOL_H - 14} L58,0 M-50,-76 H50`} stroke="#6B4423" strokeWidth={14} />
                <path d={`M-42,-${STOOL_H - 14} L-60,-2 M38,-${STOOL_H - 14} L56,-2`} stroke="#A97645" strokeWidth={5} />
                <path d={`M-66,-${STOOL_H} H66 C74,-${STOOL_H} 74,-${STOOL_H - 22} 66,-${STOOL_H - 22} H-66 C-74,-${STOOL_H - 22} -74,-${STOOL_H} -66,-${STOOL_H} Z`} fill="#B98350" stroke="#6B4423" strokeWidth={3} />
                {t >= PLACE && <g transform={`translate(0,-${STOOL_H}) scale(${1 + 0.05 * (1 - ls)},${0.93 + 0.07 * ls})`}><Pot id="rpot2"><Sapling t={t} ph={1} dull={p(t, YEARS, 2.0, INOUT)} /></Pot></g>}
              </g>
            </Plot>
            <Person who="late" x={wr / 2 + RXC} y={FEET} s={1.02} id="r2" t={t} ph={0.6} act={rohDelay} />
            <Tag bg="linear-gradient(150deg, #F59E4A, #DB6B3C)" col="#fff" u={sp(t, T2 + 0.45)}>{t < YEARS + 0.4 ? "FRIEND 2 • DAY 1" : "FRIEND 2 • 10 YEARS"}</Tag>
            {tagU > 0 && (
              <div style={{ position: "absolute", left: wr / 2 + RXC - STOOL - 152, top: 330, width: 190, opacity: Math.min(1, tagU * 1.5), transform: `scale(${0.7 + 0.3 * tagU})`, transformOrigin: "60% 100%", padding: "6px 0 8px", boxSizing: "border-box", borderRadius: 22, background: "rgba(255,253,248,0.94)", border: `4px solid ${yr > 9.5 ? C.crimson : "#E9A24A"}`, textAlign: "center", boxShadow: "0 12px 26px rgba(60,40,10,0.24)" }}>
                <div style={{ fontFamily: BEB, fontSize: 52, lineHeight: 1, color: yr > 9.5 ? C.crimson : C.ink }}>YEAR {Math.floor(yr + 0.02)}</div>
                <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 21, color: C.inkSub }}>STILL WAITING</div>
              </div>
            )}
          </>
        ))}
        <div style={{ position: "absolute", left: 40 + wl + 10 - 46, top: CARD_TOP + 440, width: 92, height: 92, borderRadius: 46, background: "linear-gradient(150deg, #FFE9A8, #F5B942 50%, #C98718)", border: "5px solid #fff", boxSizing: "border-box", boxShadow: "0 0 34px rgba(245,185,66,0.75), 0 10px 24px rgba(60,40,10,0.3)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: BEB, fontSize: 46, color: "#4A2E05", transform: `scale(${sp(t, T2 + 0.5, { damping: 12, stiffness: 170 })})` }}>VS</div>
        <Bubble x={540} y={532} w={470} h={176} tail={[40 + wl + 20 + wr / 2 + RXC + 6, 742]} u={sp(t, K.socha + 0.22, { damping: 16, stiffness: 130 })} out={p(t, T3 - 0.2, 0.3, INOUT)}>
          <span style={{ fontFamily: DEV, fontWeight: 800, fontSize: 46, lineHeight: 1.2, color: C.ink }}>अभी जल्दी क्या?<br /><span style={{ color: C.crimson }}>10 साल बाद लगाऊँगा!</span></span>
        </Bubble>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ===================================================================== SCENE 3 — DOUBLE WATER CANNOT BUY TEN YEARS */
const MID = [505, 640] as const; // above both heads
const Sign: React.FC<{ x: number; y: number; a: string; b: string; col: string; r?: number }> = ({ x, y, a, b, col, r = 0 }) => (
  <g transform={`translate(${x},${y}) rotate(${r})`}>
    <path d="M0,0 V-96" stroke="#6B4423" strokeWidth={13} strokeLinecap="round" />
    <path d="M-84,-168 H84 C90,-168 92,-164 92,-158 V-96 C92,-90 90,-86 84,-86 H-84 C-90,-86 -92,-90 -92,-96 V-158 C-92,-164 -90,-168 -84,-168 Z" fill="#E7C492" stroke="#6B4423" strokeWidth={4} />
    <text y={-136} textAnchor="middle" style={{ fontFamily: SANS, fontWeight: 800, fontSize: 20 }} fill="#5B3A1C">{a}</text>
    <text y={-99} textAnchor="middle" style={{ fontFamily: BEB, fontSize: 40 }} fill={col}>{b}</text>
  </g>
);
const YT = [918, 1392] as const;
const SceneOrchard: React.FC<{ t: number }> = ({ t }) => {
  const ask = hold(t, T3 + 0.2, DRY + 0.05, 0.7);
  const wise = hold(t, DRY - 0.1, FUSE + 0.1, 0.7);
  const cam = 1 + 0.055 * ask + 0.075 * wise;
  const ox = lerp(760, 330, p(t, DRY - 0.2, 0.9, INOUT));
  const dark = arc.darkIn(t);
  const h = canHand(t);
  const sp0 = inCan(SPOUT, tilt(t));
  const spx = RX + (h[0] + sp0[0]) * S;
  const spy = GROUND + (h[1] + sp0[1]) * S;
  const flow = p(t, TIP + 0.4, 0.3, INOUT) * (1 - p(t, DRY + 0.02, 0.25, INOUT));
  const fuse = p(t, FUSE, FLIP - FUSE - 0.04, INOUT);
  const gu = sp(t, GLASS, { damping: 13, stiffness: 150 });
  const turnBack = -34 * Math.sin(Math.PI * clean((t - K.wapas + 0.1) / 0.85)) ** 2; // he tries to turn it back: it falls right back
  const gx = lerp(432, MID[0] + 82, fuse);
  const gy = lerp(806, MID[1] + 6, fuse) + 5 * Math.sin(t * 2.3) * (1 - fuse);
  const say = (x: React.ReactNode) => <span style={{ fontFamily: DEV, fontWeight: 800, fontSize: 50, lineHeight: 1.2, color: C.ink }}>{x}</span>;
  return (
    <AbsoluteFill>
      <WarmBG t={t} />
      <AbsoluteFill style={{ ...stageMask, ...focus(dark, 10, 0.4) }}>
        <AbsoluteFill style={{ transform: `scale(${cam})`, transformOrigin: `${ox}px 1210px` }}>
          <div style={{ position: "absolute", inset: 0, ...focus(0.3 + 0.7 * ask, 5, 0.95) }}>
            <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
              <Meadow sun={[840, 560]} />
              <ellipse cx={250} cy={1352} rx={330} ry={32} fill="#2C5232" opacity={0.32} />
              <g transform="translate(236,1350) scale(1.36)"><MangoTree g={1} t={t} id="bt" /></g>
            </svg>
          </div>
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
            <path d="M-120,1376 C240,1362 840,1362 1200,1374 V1700 H-120 Z" fill="#86BB72" />
            <Sign x={426} y={1398} a="FRIEND 1'S TREE" b="SINCE DAY 1" col="#0F8A7C" r={-3} />
            <path d={`M${YT[0] - 130},${YT[1] + 6} C${YT[0] - 90},${YT[1] - 26} ${YT[0] + 90},${YT[1] - 26} ${YT[0] + 130},${YT[1] + 6} C${YT[0] + 70},${YT[1] + 20} ${YT[0] - 70},${YT[1] + 20} ${YT[0] - 130},${YT[1] + 6} Z`} fill={mixC([122, 78, 42, 1], [84, 52, 28, 1], p(t, TIP + 0.6, 2, INOUT))} stroke="#4F2F16" strokeWidth={3} />
            <g transform={`translate(${YT[0]},${YT[1] - 12}) scale(1.5)`}><YoungTree t={t} id="yt" /></g>
          </svg>
          <div style={{ position: "absolute", inset: 0, ...focus(wise, 2.4, 0.96) }}>
            <Person who="late" x={RX} y={GROUND} s={S} id="r3" t={t} ph={0.6} act={rohPour} />
            <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
              <Water t={t} x0={spx} y0={spy} gy={YT[1] - 10} op={flow} />
              {/* worry drops */}
              {[0, 1].map((i) => {
                const u = (t * 0.8 + i * 0.5) % 1;
                return <path key={i} d="M0,-9 C6,0 7,5 0,9 C-7,5 -6,0 0,-9 Z" transform={`translate(${RX + 82 + 26 * u + i * 8},${850 - 30 * Math.sin(Math.PI * u) + 40 * u})`} fill="#8FD0F7" stroke="#4A9FD6" strokeWidth={1.5} opacity={hold(t, K.poocha, K.beta, 0.3) * Math.sin(Math.PI * u)} />;
              })}
            </svg>
          </div>
          <div style={{ position: "absolute", inset: 0, ...focus(ask, 2.6, 0.96) }}>
            <Person who="mali" x={CX} y={GROUND} s={S} id="m3" t={t} act={maliB} />
          </div>
          {gu > 0 && t < FLIP + 0.03 && (
            <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
              <defs><radialGradient id="gg"><stop offset="0" stopColor="#FFF3CF" stopOpacity={0.95} /><stop offset="0.6" stopColor="#FFE9A8" stopOpacity={0.5} /><stop offset="1" stopColor="#FFE9A8" stopOpacity={0} /></radialGradient></defs>
              <g transform={`translate(${gx},${gy}) scale(${(0.5 + 0.5 * gu) * lerp(1, 1.12, fuse)})`} opacity={Math.min(1, gu * 1.6)}>
                <circle r={150} fill="url(#gg)" opacity={1 - fuse} />
                <g transform={`rotate(${turnBack + 3 * Math.sin(t * 2) * (1 - fuse)}) scale(${lerp(0.8, 0.92, fuse) + 0.07 * bump(t, K.dus2, 0.3) + 0.07 * bump(t, K.saal2 + 0.1, 0.3)})`}><Hourglass id="hg" t={t} u={p(t, GLASS, FLIP - GLASS, (x) => x) * 0.9 + 0.05} /></g>
                <g opacity={(1 - p(t, FUSE, 0.2, INOUT))} transform="translate(0,-101)">
                  <path d="M-80,-27 H80 C98,-27 98,27 80,27 H-80 C-98,27 -98,-27 -80,-27 Z" fill={C.crimson} stroke="#fff" strokeWidth={4} />
                  <text y={15} textAnchor="middle" style={{ fontFamily: BEB, fontSize: 42 }} fill="#fff">10 YEARS</text>
                </g>
              </g>
              {t > FUSE && <g transform={`translate(${MID[0] - 76},${MID[1] + 112}) scale(${0.325 * sp(t, FUSE + 0.02, { damping: 15, stiffness: 190 })})`}><MangoTree g={1} t={t} id="mt" /></g>}
            </svg>
          )}
        </AbsoluteFill>
        <Shafts t={t} op={0.65} />
        <Leaves x={24} y={1512} s={0.6} t={t} />
        <Leaves x={1062} y={1512} s={0.66} t={t} flip />
        <Bubble x={430} y={432} w={590} h={176} tail={[640, 752]} u={sp(t, K.why - 0.1, { damping: 16, stiffness: 130 })} out={p(t, K.said - 0.1, 0.3, INOUT)}>
          {say(<>डबल पानी देने पर भी<br /><span style={{ color: C.crimson }}>फल कम क्यों?</span></>)}
        </Bubble>
        <Bubble x={56} y={426} w={600} h={176} tail={[232, 678]} u={sp(t, K.beta - 0.05, { damping: 16, stiffness: 130 })} out={p(t, FUSE, 0.3, INOUT)}>
          {say(<>पानी डबल कर सकते हो,<br /><span style={{ color: C.crimson }}>वो 10 साल नहीं!</span></>)}
        </Bubble>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ===================================================================== SCENE 4 — WHAT HURTS MORE? */
const CARD = { x: 70, y: 450, w: 940, h: 950 };
const CoinStack: React.FC<{ n?: number }> = ({ n = 3 }) => (
  <g>
    {Array.from({ length: n }).map((_, i) => (
      <g key={i} transform={`translate(${i % 2 ? 3 : -2},${-i * 17})`}>
        <path d="M-40,0 V14 C-40,30 40,30 40,14 V0 Z" fill="#C98718" stroke="#8A5C10" strokeWidth={2.5} />
        <ellipse rx={40} ry={14} fill="#FFD977" stroke="#8A5C10" strokeWidth={2.5} />
        <ellipse rx={25} ry={8} fill="none" stroke="#C98718" strokeWidth={2.5} />
      </g>
    ))}
  </g>
);
const Verdict: React.FC<{ t: number }> = ({ t }) => {
  const no = p(t, K.nahi - 0.05, 0.35, INOUT);
  const yes = sp(t, K.late + 0.02, { damping: 12, stiffness: 170 });
  const row = (i: number, at: number, icon: React.ReactNode, label: string, sub: React.ReactNode, dim: number, hot: number) => {
    const u = sp(t, at, { damping: 16, stiffness: 140 });
    return (
      <div style={{ position: "absolute", left: 44, right: 44, top: 128 + i * 232, height: 208, borderRadius: 34, boxSizing: "border-box", background: mixC([255, 255, 255, 0.06], [248, 113, 113, 0.2], hot), border: `3px solid ${mixC([255, 255, 255, 0.2], [248, 113, 113, 1], hot)}`, boxShadow: `0 0 ${(44 + 10 * Math.sin(t * 5)) * hot}px rgba(248,113,113,0.55)`, opacity: Math.min(1, u * 1.5) * (1 - 0.5 * dim), transform: `translateY(${(1 - u) * 60}px) scale(${1 + 0.02 * hot})` }}>
        <svg width={170} height={204} viewBox="-85 -102 170 204" style={{ position: "absolute", left: 24, top: 0, overflow: "visible" }}>{icon}</svg>
        <div style={{ position: "absolute", left: 222, top: 26, fontFamily: BEB, fontSize: 98, lineHeight: "104px", color: C.white, whiteSpace: "nowrap" }}>{label}</div>
        <div style={{ position: "absolute", left: 222, top: 132, fontFamily: SANS, fontWeight: 800, fontSize: 34, whiteSpace: "nowrap" }}>{sub}</div>
      </div>
    );
  };
  const ax = (a: number) => 100 + ((a - 25) / 30) * 740;
  return (
    <div style={{ position: "absolute", inset: 0, width: CARD.w, height: CARD.h }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 44, textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: 40, color: C.white }}>What hurts your SIP more?</div>
      {row(0, FLIP + 0.5, <g transform="translate(0,28) scale(1.15)"><CoinStack /></g>, "SMALL AMOUNT", <span style={{ color: no > 0.5 ? C.emerald : C.sub }}>{no > 0.5 ? "Not the real problem" : "Investing too little"}</span>, no, 0)}
      {row(1, FLIP + 0.72, <g transform={`rotate(${4 * Math.sin(t * 6) * yes}) scale(0.92)`}><Hourglass id="vh" t={t} u={0.55} /></g>, "LATE START", <span style={{ color: yes > 0.3 ? C.coral : C.sub }}>{yes > 0.3 ? "= BIGGEST LOSS!" : "Investing too late"}</span>, 0, clean(yes))}
      <svg width={CARD.w} height={CARD.h} style={{ position: "absolute", inset: 0 }}>
        <path d="M250,206 H766" stroke={C.coral} strokeWidth={12} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - no} opacity={no > 0 ? 1 : 0} />
        <path d={`M${ax(25)},858 H${ax(55)}`} stroke="rgba(255,255,255,0.35)" strokeWidth={6} strokeLinecap="round" />
        <path d={`M${ax(25)},858 H${ax(35)}`} stroke={C.coral} strokeWidth={10} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p(t, K.late, 0.7, INOUT)} opacity={t > K.late ? 1 : 0} />
        {[25, 35, 45, 55].map((a) => (
          <g key={a}>
            <circle cx={ax(a)} cy={858} r={10} fill={a === 35 ? C.coral : a === 25 ? C.emerald : "#93A0BD"} />
            <text x={ax(a)} y={910} textAnchor="middle" style={{ fontFamily: SANS, fontWeight: 800, fontSize: 32 }} fill={C.white}>{a === 25 ? "AGE 25" : a}</text>
          </g>
        ))}
        {[[25, FLIP + 1.1], [35, FLIP + 1.35]].map(([a, at], i) => {
          const u = sp(t, at, { damping: 11, stiffness: 140 });
          return u > 0 ? <g key={a} transform={`translate(${ax(a)},846) scale(${(i ? 0.72 : 1.12) * u})`} style={{ filter: "drop-shadow(0 0 10px rgba(45,212,191,0.6))" }}><Sapling t={t} ph={i} /></g> : null;
        })}
        <text x={(ax(25) + ax(35)) / 2 + 6} y={818} textAnchor="middle" style={{ fontFamily: SANS, fontWeight: 800, fontSize: 27 }} fill={C.coral} opacity={p(t, K.shuru, 0.3)}>10 YEARS</text>
        <text x={(ax(45) + ax(55)) / 2 - 60} y={818} textAnchor="middle" style={{ fontFamily: SANS, fontWeight: 700, fontSize: 27 }} fill={C.sub}>when you plant it matters</text>
      </svg>
    </div>
  );
};
const Backdrop: React.FC<{ t: number; beams: number }> = ({ t, beams }) => (
  <>
    <DarkBG t={t} beams={beams} />
    <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse 60% 34% at 92% 6%, rgba(26,75,255,0.26), rgba(26,75,255,0) 70%)" }} />
  </>
);
const Sheen: React.FC<{ t: number }> = ({ t }) => <div style={{ position: "absolute", top: -100, left: -300 + ((t * 190) % 1800), width: 150, height: 1300, background: "rgba(255,255,255,0.06)", transform: "skewX(-25deg)", filter: "blur(12px)" }} />;
const SceneMistake: React.FC<{ t: number }> = ({ t }) => {
  const fl = p(t, FLIP, 0.95, INOUT);
  const a = 180 * fl;
  const front = a < 90;
  const out = p(t, K.sip - 0.25, 0.4, INOUT);
  const tl2 = 1 - p(t, K.kam, 1.2, INOUT);
  const W = lerp(330, CARD.w, fl);
  const H = lerp(330, CARD.h, fl);
  return (
    <AbsoluteFill style={{ opacity: 1 - out }}>
      <AbsoluteFill style={{ opacity: arc.darkIn(t) }}><Backdrop t={t} beams={0.5 * arc.darkIn(t)} /></AbsoluteFill>
      <AbsoluteFill style={stageMask}>
        <div style={{ position: "absolute", left: lerp(MID[0] - 165, CARD.x, fl), top: lerp(MID[1] - 165, CARD.y, fl), width: W, height: H, transform: `perspective(1700px) translateX(${-90 * out}px) scale(${(1 - 0.14 * Math.sin(fl * Math.PI)) * (1 - 0.12 * out)}) rotateX(${5 * tl2 * fl}deg) rotateY(${(front ? a : a - 180) - 5 * tl2 * fl}deg)` }}>
          {front ? (
            <svg width={W} height={H} viewBox="-165 -165 330 330" style={{ overflow: "visible" }}>
              <path d="M-125,-165 H125 C150,-165 165,-150 165,-125 V125 C165,150 150,165 125,165 H-125 C-150,165 -165,150 -165,125 V-125 C-165,-150 -150,-165 -125,-165 Z" fill="#FFFDF8" stroke={C.gold} strokeWidth={6} opacity={p(t, FLIP, 0.18, INOUT)} />
              <g transform="translate(-76,112) scale(0.325)"><MangoTree g={1} t={t} id="cf" /></g>
              <g transform="translate(82,6) scale(1.03)"><Hourglass id="ch" t={t} u={0.95} /></g>
            </svg>
          ) : (
            <div style={{ position: "absolute", inset: 0, borderRadius: 40, ...glassDark(40), background: "linear-gradient(160deg, rgba(20,32,66,0.96), rgba(8,13,32,0.96))", border: "2px solid rgba(255,255,255,0.16)", boxSizing: "border-box", overflow: "hidden" }}>
              <Sheen t={t} />
              <Verdict t={t} />
            </div>
          )}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ===================================================================== SCENES 5 + 6 — SAME SIP, TEN YEARS APART */
const PW = 980;
const PH = 626;
const AXY = 536;
const ageX = (a: number) => 92 + ((a - 25) / 30) * 790;
const valY = (v: number) => AXY - (v / 3.55e7) * 468;
const RACE = K.till - 0.05;
/** how old each friend is on the chart right now */
const age2 = (t: number) => 35 + 20 * p(t, RACE + 0.25, K.cr1 + 0.05 - RACE - 0.25, Easing.bezier(0.4, 0, 0.45, 1));
const age1 = (t: number) => 25 + 20 * p(t, RACE + 0.1, K.cr1 - 0.3 - RACE, Easing.bezier(0.4, 0, 0.45, 1)) + 10 * p(t, K.three - 0.05, K.cr3 + 0.1 - K.three, Easing.bezier(0.45, 0, 0.35, 1));
const curve = (from: number, to: number) => {
  const n = Math.max(2, Math.ceil((to - from) * 3));
  return Array.from({ length: n + 1 }).map((_, i) => {
    const a = lerp(from, to, i / n);
    return `${i ? "L" : "M"}${ageX(a).toFixed(1)},${valY(sip((a - from) * 12)).toFixed(1)}`;
  }).join(" ");
};
const crore = (v: number) => (Math.min(v, 3.5e7) / 1e7).toFixed(2);
const Digits: React.FC<{ s: string; size: number }> = ({ s, size }) => <>{s.split("").map((c, i) => <span key={i} style={{ display: "inline-block", width: c === "." ? size * 0.2 : size * 0.4, textAlign: "center" }}>{c}</span>)}</>;

const Face: React.FC<{ t: number; who: "nikhil" | "late"; col: string }> = ({ t, who, col }) => {
  const shock = who === "late" ? p(t, K.cr3 - 0.1, 0.3, INOUT) : 0;
  const S0 = 154;
  return (
    <div style={{ position: "absolute", left: 20, top: 22, width: S0, height: S0, borderRadius: "50%", overflow: "hidden", border: `5px solid ${col}`, background: "linear-gradient(180deg, #EAF1FF, #FAF4E6)", boxSizing: "border-box", boxShadow: `0 0 30px ${col}88`, transform: `translateX(${3.5 * shock * Math.sin(t * 44) * (1 - p(t, K.cr3 + 0.5, 0.5))}px) scale(${1 + 0.12 * shock + 0.06 * bump(t, K.cr3, 0.6)})` }}>
      <Person who={who} x={71} y={362} s={0.6} id={`av${who}`} t={t} shadow={false} act={(tt) => {
        const g = who === "nikhil"
          ? gaze(tt, [[0, 0, 0], [K.sip + 0.4, 0.7, 0], [K.k10, 0, 0], [RACE, 0.5, 0.5], [K.three, 0.6, 0.2], [K.cr3 + 0.4, 0, 0]], 0.6)
          : gaze(tt, [[0, 0, 0], [K.sip + 0.7, -0.7, 0], [K.k10 + 0.2, 0, 0], [RACE + 0.2, 0.3, 0.5], [K.cr1 + 0.2, 0, 0], [K.three + 0.3, -0.7, 0], [K.cr3 + 0.9, 0, 0.3]], 2.4);
        const s = who === "late" ? p(tt, K.cr3 - 0.1, 0.3, INOUT) : 0;
        const pr = who === "nikhil" ? p(tt, K.cr3, 0.4, INOUT) : 0;
        const nice = hold(tt, K.cr1, K.three + 0.2, 0.3);
        return { ...g, smile: 0.5 + 0.45 * pr + 0.2 * nice - 0.75 * s, brow: 1.4 * s + 0.5 * pr, browTilt: 0.7 * s, open: 0.9 * s + 0.3 * pr, mouthW: 13 - 4 * s, squint: 0.4 * pr };
      }} />
    </div>
  );
};
const Investor: React.FC<{ t: number; i: 0 | 1 }> = ({ t, i }) => {
  const col = i ? C.coral : C.emerald;
  const at = i ? K.dost + 0.05 : K.sip + 0.05;
  const u = sp(t, at, { damping: 16, stiffness: 140 });
  const nAt = i ? K.n35 : K.n25;
  const told = sp(t, nAt - 0.12, { damping: 13, stiffness: 170 });
  const race = p(t, RACE, 0.3, INOUT);
  const v = i ? sip((age2(t) - 35) * 12) : sip((age1(t) - 25) * 12);
  const done = i ? K.cr1 : K.cr3;
  const hit = bump(t, done, 0.35);
  const lab = (x: string, y: number, size: number, c: string, op: number) => <div style={{ position: "absolute", left: 192, top: y, fontFamily: SANS, fontWeight: 800, fontSize: size, color: c, whiteSpace: "nowrap", opacity: op }}>{x}</div>;
  return (
    <div style={{ position: "absolute", left: i ? 550 : 50, top: 524, width: 480, height: 246, borderRadius: 36, boxSizing: "border-box", ...glassDark(36), background: "linear-gradient(160deg, rgba(20,32,66,0.95), rgba(8,13,32,0.95))", border: `3px solid ${mixC([255, 255, 255, 0.2], i ? [248, 113, 113, 1] : [45, 212, 191, 1], Math.min(1, 0.35 + 0.65 * told))}`, boxShadow: `0 0 ${20 + 40 * hit}px ${col}55`, opacity: Math.min(1, u * 1.5), transform: `translateY(${(1 - u) * 60}px) scale(${1 + 0.03 * hit})` }}>
      <Face t={t} who={i ? "late" : "nikhil"} col={col} />
      <div style={{ position: "absolute", left: 12, top: 186, width: 170, textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: 25, color: C.white }}>FRIEND {i + 1}</div>
      {race < 1 && (
        <div style={{ opacity: clean(1 - 2 * race) }}>
          {lab(told > 0.02 ? "STARTS AT" : "SAME SIP", 32, 28, C.sub, 1)}
          <div style={{ position: "absolute", left: 190, top: 66, fontFamily: BEB, fontSize: 100, lineHeight: "104px", whiteSpace: "nowrap", color: told > 0.02 ? col : C.white, transform: `scale(${told > 0.02 ? 1.25 - 0.25 * told : 1})`, transformOrigin: "0 60%" }}>{told > 0.02 ? `AGE ${i ? 35 : 25}` : "AGE ?"}</div>
          {lab(`${i ? 20 : 30} YEARS INVESTED`, 184, 26, C.white, clean(told * 1.4 - 0.3))}
          {told <= 0.02 && lab("both invest monthly", 184, 25, C.sub, 1)}
        </div>
      )}
      {race > 0 && (
        <div style={{ opacity: clean(2 * race - 1) }}>
          {lab(t < done ? "GROWING…" : "AT AGE 55", 32, 28, t < done ? C.sub : C.gold, 1)}
          <div style={{ position: "absolute", left: 190, top: 68, fontFamily: BEB, fontSize: 86, lineHeight: "100px", whiteSpace: "nowrap", color: col, textShadow: `0 0 24px ${col}77`, transform: `scale(${1 + 0.1 * hit})`, transformOrigin: "0 60%" }}>~₹<Digits s={crore(v)} size={86} /><span style={{ fontSize: 58 }}> CR</span></div>
          {lab(`INVESTED ₹${Math.round((i ? age2(t) - 35 : age1(t) - 25) * 1.2)} LAKH`, 184, 26, C.white, 1)}
        </div>
      )}
    </div>
  );
};
const Strip: React.FC<{ t: number }> = ({ t }) => (
  <div style={{ position: "absolute", left: 50, top: 434, width: PW, height: 74, display: "flex", gap: 14 }}>
    {([["MONTHLY SIP", "₹10,000", K.k10 - 0.1, C.gold], ["RETURN", "12% A YEAR", K.p12 - 0.1, C.gold], ["TARGET", "AGE 55", K.p12 + 0.75, C.gold]] as const).map(([a, b, at, c], i) => {
      const u = sp(t, at, { damping: 15, stiffness: 160 });
      return (
        <div key={a} style={{ flex: i === 1 ? 1.12 : i ? 0.86 : 1.1, height: 74, borderRadius: 24, background: "rgba(255,255,255,0.07)", border: `2px solid ${mixC([255, 255, 255, 0.16], [245, 185, 66, 0.8], u)}`, boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center", gap: 12, whiteSpace: "nowrap", opacity: p(t, K.sip - 0.05 + i * 0.08, 0.3) }}>
          <span style={{ fontFamily: SANS, fontWeight: 800, fontSize: 21, color: C.sub }}>{a}</span>
          <span style={{ fontFamily: BEB, fontSize: 46, color: c, opacity: clean(u * 1.5), transform: `scale(${1.3 - 0.3 * Math.min(1, u)})`, display: "inline-block" }}>{b}</span>
        </div>
      );
    })}
  </div>
);
const MANGOES = [46.2, 48, 49.6, 51, 52.3, 53.5, 54.6];
const Chart: React.FC<{ t: number }> = ({ t }) => {
  const u = sp(t, K.sip + 0.35, { damping: 17, stiffness: 120 });
  const race = p(t, RACE, 0.45, INOUT);
  const a1 = age1(t);
  const a2 = age2(t);
  const wait = p(t, K.a35 + 0.05, 0.7, INOUT);
  const lit1 = p(t, K.n25 - 0.05, 0.9, INOUT);
  const lit2 = p(t, K.n35 + 0.1, 0.7, INOUT);
  const pots = 1 - p(t, K.a25 - 0.35, 0.25, INOUT);
  const tracks = p(t, K.a25 - 0.1, 0.25, INOUT);
  const pot = (x: number, i: number) => {
    const at = K.sip + 0.55 + i * 0.12;
    const k = sp(t, at, { damping: 13, stiffness: 140 });
    const grow = 0.74 + 0.22 * p(t, K.k10, K.a25 - K.k10, INOUT) + 0.05 * bump(t, K.p12 + 0.1, 0.5);
    return (
      <g transform={`translate(${x},${492}) scale(${k})`} opacity={Math.min(1, k * 1.5)}>
        <ellipse cy={2} rx={120} ry={13} fill="rgba(0,0,0,0.4)" />
        <g transform="scale(1.72)">
          <Pot id={`mp${i}`}>
            <g transform={`translate(-8,0) scale(${grow})`}><Sapling t={t} ph={i * 2} /></g>
            {/* one coin a month drops in behind the rim */}
            {[0, 1, 2, 3, 4, 5].map((n) => {
              const u = (t - K.k10 + 0.25 - n * 0.5) / 0.5;
              return u > 0 && u < 1 ? <g key={n} transform={`translate(${25 - 4 * u},${-168 + 178 * u * u})`} opacity={Math.min(1, u * 6)}><circle r={14.5} fill="#FFD977" stroke="#8A5C10" strokeWidth={2} /><text y={7} textAnchor="middle" style={{ fontFamily: SANS, fontWeight: 800, fontSize: 19 }} fill="#7A4E0E">₹</text></g> : null;
            })}
          </Pot>
        </g>
        <text y={-38} textAnchor="middle" style={{ fontFamily: BEB, fontSize: 48 }} fill="#FFF1C1">SIP</text>
      </g>
    );
  };
  const track = (y: number, from: number, on: number, col: string, label: string) => (
    <g opacity={(1 - race) * tracks}>
      <text x={ageX(25)} y={y - 30} style={{ fontFamily: SANS, fontWeight: 800, fontSize: 28 }} fill={C.white}>{label}</text>
      <path d={`M${ageX(25)},${y} H${ageX(55)}`} stroke="rgba(255,255,255,0.13)" strokeWidth={34} strokeLinecap="round" />
      {on > 0.001 && <path d={`M${ageX(from)},${y} H${lerp(ageX(from), ageX(55), on)}`} stroke={col} strokeWidth={34} strokeLinecap="round" style={{ filter: `drop-shadow(0 0 12px ${col}99)` }} />}
    </g>
  );
  const tipX = ageX(a1);
  const tipY = valY(sip((a1 - 25) * 12));
  const tx2 = ageX(a2);
  const ty2 = valY(sip((a2 - 35) * 12));
  return (
    <div style={{ position: "absolute", left: 50, top: 788, width: PW, height: PH, borderRadius: 40, boxSizing: "border-box", ...glassDark(40), background: "linear-gradient(160deg, rgba(18,30,64,0.92), rgba(7,11,28,0.94))", border: "2px solid rgba(255,255,255,0.16)", opacity: Math.min(1, u * 1.5), transform: `translateY(${(1 - u) * 80}px)`, overflow: "hidden" }}>
      <Sheen t={t} />
      <svg width={PW} height={PH} style={{ position: "absolute", left: -2, top: -2 }}>
        <defs>
          <pattern id="hat" width={18} height={18} patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0,0 V18" stroke="rgba(248,113,113,0.6)" strokeWidth={7} /></pattern>
          <linearGradient id="f1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={C.emerald} stopOpacity={0.42} /><stop offset="1" stopColor={C.emerald} stopOpacity={0.02} /></linearGradient>
          <linearGradient id="f2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={C.coral} stopOpacity={0.4} /><stop offset="1" stopColor={C.coral} stopOpacity={0.02} /></linearGradient>
        </defs>
        {/* axis */}
        <g opacity={tracks}>
        <path d={`M${ageX(25) - 20},${AXY} H${ageX(55) + 24}`} stroke="rgba(255,255,255,0.4)" strokeWidth={4} strokeLinecap="round" />
        {[25, 35, 45, 55].map((a) => (
          <g key={a}>
            <path d={`M${ageX(a)},${AXY - 8} v16`} stroke="rgba(255,255,255,0.6)" strokeWidth={4} strokeLinecap="round" />
            <text x={ageX(a)} y={AXY + 46} textAnchor="middle" style={{ fontFamily: SANS, fontWeight: 800, fontSize: 32 }} fill={a === 55 ? C.gold : C.white}>{a === 25 ? "AGE 25" : a}</text>
          </g>
        ))}
        </g>
        <text x={PW / 2} y={AXY + 80} textAnchor="middle" style={{ fontFamily: SANS, fontWeight: 700, fontSize: 21 }} fill="#A9B4CC">Example only • returns are not guaranteed</text>
        {race < 1 && (
          <g>
            <text x={ageX(25)} y={74} style={{ fontFamily: SANS, fontWeight: 800, fontSize: 34 }} fill={C.white} opacity={(1 - race) * tracks}>How long does the money grow?</text>
            {pots > 0 && (
              <g opacity={pots}>
                <text x={PW / 2} y={70} textAnchor="middle" style={{ fontFamily: SANS, fontWeight: 800, fontSize: 36 }} fill={C.white}>Both plant the same money, every month</text>
                {pot(252, 0)}
                {pot(728, 1)}
              </g>
            )}
            {track(196, 25, lit1, C.emerald, "FRIEND 1")}
            {track(370, 35, lit2, C.coral, "FRIEND 2")}
          </g>
        )}
        {/* the ten lost years */}
        <g opacity={wait}>
          <path d={`M${ageX(25)},${lerp(352, 478, race)} H${lerp(ageX(25), ageX(35), wait)} V${lerp(388, AXY - 3, race)} H${ageX(25)} Z`} fill="url(#hat)" stroke="rgba(248,113,113,0.8)" strokeWidth={3} strokeDasharray="10 8" />
          <text x={(ageX(25) + ageX(35)) / 2} y={lerp(432, 466, race)} textAnchor="middle" style={{ fontFamily: SANS, fontWeight: 800, fontSize: 25 }} fill={C.coral} opacity={clean(wait * 3 - 2)}>10 YEARS WAITED</text>
        </g>
        {race > 0 && (
          <g opacity={race}>
            {[1, 2, 3].map((c) => (
              <g key={c}>
                <path d={`M${ageX(25)},${valY(c * 1e7)} H${ageX(55)}`} stroke="rgba(255,255,255,0.12)" strokeWidth={2.5} strokeDasharray="8 10" />
                <text x={ageX(25)} y={valY(c * 1e7) - 10} style={{ fontFamily: SANS, fontWeight: 700, fontSize: 24 }} fill="#A9B4CC">₹{c} crore</text>
              </g>
            ))}
            {a1 > 25.05 && <path d={`${curve(25, a1)} L${tipX},${AXY} L${ageX(25)},${AXY} Z`} fill="url(#f1)" />}
            {a2 > 35.05 && <path d={`${curve(35, a2)} L${tx2},${AXY} L${ageX(35)},${AXY} Z`} fill="url(#f2)" />}
            {a1 > 25.05 && <path d={curve(25, a1)} fill="none" stroke={C.emerald} strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" style={{ filter: "drop-shadow(0 0 14px rgba(45,212,191,0.7))" }} />}
            {a2 > 35.05 && <path d={curve(35, a2)} fill="none" stroke={C.coral} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" style={{ filter: "drop-shadow(0 0 10px rgba(248,113,113,0.6))" }} />}
            {MANGOES.map((a, i) => {
              const k = sp(t, K.three + 0.2 + i * 0.27, { damping: 10, stiffness: 190 });
              const on = a1 > a ? k : 0;
              return on > 0 ? <g key={a} transform={`translate(${ageX(a) - 22},${valY(sip((a - 25) * 12)) - 30}) rotate(${6 * Math.sin(t * 2.6 + i)}) scale(${1.02 * on})`} style={{ filter: "drop-shadow(0 0 8px rgba(245,185,66,0.7))" }}><Mango /></g> : null;
            })}
            <g opacity={hold(t, K.cr1 - 0.1, K.three + 0.05, 0.3)}>
              <text x={tipX - 8} y={tipY - 62} textAnchor="middle" style={{ fontFamily: SANS, fontWeight: 800, fontSize: 28 }} fill={C.emerald}>same amount</text>
              <text x={tipX - 8} y={tipY - 28} textAnchor="middle" style={{ fontFamily: SANS, fontWeight: 800, fontSize: 28 }} fill={C.emerald}>already at 45</text>
            </g>
            <circle cx={tipX} cy={tipY} r={15} fill="#fff" stroke={C.emerald} strokeWidth={7} />
            <circle cx={tx2} cy={ty2} r={13} fill="#fff" stroke={C.coral} strokeWidth={6} />
            {a2 < 54.8 && a2 > 35.05 && <g transform={`translate(${tx2 + 4},${ty2 - 66}) rotate(28) scale(0.32)`}><Can /></g>}
          </g>
        )}
      </svg>
    </div>
  );
};
const Loss: React.FC<{ t: number; gone: number }> = ({ t, gone }) => {
  const u = sp(t, K.ten - 0.05, { damping: 16, stiffness: 130 });
  if (u <= 0 || gone >= 1) return null;
  const slam = sp(t, K.l25 - 0.02, { damping: 13, stiffness: 210 });
  const jolt = 5 * Math.sin((t - K.l25) * 48) * bump(t, K.l25 + 0.03, 0.3);
  const row = (i: number, at: number, icon: React.ReactNode, label: string, val: React.ReactNode, top: number, col: string) => {
    const q = sp(t, K.ten + 0.08 + i * 0.16, { damping: 15, stiffness: 150 });
    const v = sp(t, at, { damping: 13, stiffness: 170 });
    return (
      <div style={{ position: "absolute", left: 40, right: 40, top, height: 146, borderRadius: 30, background: "rgba(255,255,255,0.06)", border: `2px solid ${v > 0.05 ? `${col}99` : "rgba(255,255,255,0.16)"}`, boxSizing: "border-box", opacity: Math.min(1, q * 1.5), transform: `translateY(${(1 - q) * 44}px)` }}>
        <svg width={120} height={142} viewBox="-60 -71 120 142" style={{ position: "absolute", left: 14, top: 0, overflow: "visible" }}>{icon}</svg>
        <div style={{ position: "absolute", left: 146, top: 0, height: 142, display: "flex", alignItems: "center", fontFamily: SANS, fontWeight: 800, fontSize: 34, lineHeight: 1.15, color: C.white }}>{label}</div>
        <div style={{ position: "absolute", right: 30, top: 0, height: 142, display: "flex", alignItems: "center", fontFamily: BEB, fontSize: 86, color: col, whiteSpace: "nowrap", opacity: clean(v * 1.6), transform: `scale(${1.25 - 0.25 * v})`, transformOrigin: "100% 50%" }}>{val}</div>
      </div>
    );
  };
  return (
    <AbsoluteFill style={{ ...stageMask, ...focus(gone, 20, 0.4), opacity: 1 - gone }}>
      <div style={{ position: "absolute", left: 50, top: 452, width: 980, height: 930, borderRadius: 44, boxSizing: "border-box", ...glassDark(44), background: "linear-gradient(160deg, rgba(28,24,56,0.98), rgba(9,9,26,0.98))", border: `3px solid ${C.coral}`, boxShadow: "0 0 60px rgba(248,113,113,0.32), 0 40px 90px rgba(0,0,0,0.6)", opacity: Math.min(1, u * 1.5), transform: `translate(${jolt}px,${(1 - u) * 90}px)`, overflow: "hidden" }}>
        <Sheen t={t} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 36, textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: 40, color: C.white }}>Friend 2, at age 55</div>
        {row(0, K.n10 - 0.1, <g transform="scale(0.62)"><Hourglass id="lh" t={t} u={0.6} /></g>, "Started late by", "10 YEARS", 112, C.gold)}
        {row(1, K.saved - 0.05, <g transform="translate(0,16) scale(0.92)"><CoinStack /></g>, "Invested less", <span><span style={{ fontSize: 52, color: C.white }}>saved </span>₹12 LAKH</span>, 276, C.emerald)}
        {row(2, K.loss - 0.12, <path d="M-34,26 L-10,-4 L8,10 L34,-28 M14,-30 H36 V-8" fill="none" stroke={C.coral} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" transform="scale(1,-1)" />, "The gap", <span><span style={{ color: C.emerald }}>₹3.50 CR</span><span style={{ color: C.white }}> − </span>₹1.00 CR</span>, 440, C.coral)}
        <div style={{ position: "absolute", left: 40, right: 40, top: 616, height: 224, borderRadius: 34, border: "4px dashed rgba(248,113,113,0.6)", boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: BEB, fontSize: 84, color: C.coral, opacity: sp(t, K.ten + 0.6) * (1 - clean(slam * 2)), transform: `scale(${1 + 0.012 * Math.sin(t * 6)})` }}>WHAT DID IT COST?</div>
        <div style={{ position: "absolute", left: 40, right: 40, top: 616, height: 224, borderRadius: 34, background: "linear-gradient(150deg, #F05252, #B91C1C)", border: "4px solid #FFD0D0", boxSizing: "border-box", textAlign: "center", color: "#fff", opacity: clean(slam * 2), transform: `scale(${1.35 - 0.35 * slam})`, boxShadow: "0 0 70px rgba(239,68,68,0.6)" }}>
          <div style={{ marginTop: 14, fontFamily: BEB, fontSize: 150, lineHeight: "140px" }}>−₹2.50 CRORE</div>
          <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 32, opacity: p(t, K.nuksaan - 0.1, 0.3) }}>LOST TO A 10-YEAR DELAY</div>
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 28, textAlign: "center", fontFamily: SANS, fontWeight: 700, fontSize: 23, color: "#A9B4CC" }}>₹10,000 a month at 12% • example only, rounded</div>
      </div>
    </AbsoluteFill>
  );
};

/* ===================================================================== SCENE 7 — THE COMPOUNDING LAW */
const Whisper: React.FC<{ t: number }> = ({ t }) => {
  const u = p(t, K.comp - 0.2, 0.4, INOUT);
  if (u <= 0) return null;
  const l1 = p(t, K.comp + 0.05, 0.5);
  const l2 = p(t, K.samay - 0.3, 0.5);
  const g = sp(t, K.comp - 0.1, { damping: 15, stiffness: 120 });
  const leaf = sp(t, K.samay - 0.2, { damping: 11, stiffness: 90 });
  const sheen = p(t, K.comp + 0.6, 1.8, INOUT);
  return (
    <AbsoluteFill style={{ opacity: u }}>
      <div style={{ position: "absolute", left: 140, top: 380, width: 800, height: 1000, background: "linear-gradient(180deg, rgba(255,240,200,0), rgba(255,240,200,0.15) 14%, rgba(180,255,230,0))", clipPath: "polygon(42% 0, 58% 0, 100% 100%, 0 100%)", filter: "blur(18px)" }} />
      <div style={{ position: "absolute", inset: 0, transform: `scale(${0.97 + 0.05 * p(t, K.comp, WIPE - K.comp, INOUT)})`, transformOrigin: "540px 900px" }}>
        <svg width={600} height={460} viewBox="-300 -230 600 460" style={{ position: "absolute", left: 240, top: 440, overflow: "visible" }}>
          <g transform={`translate(0,${6 * Math.sin(t * 1.2)}) scale(${2.25 * g})`} style={{ filter: "drop-shadow(0 0 20px rgba(245,185,66,0.45))" }}>
            <Hourglass id="wh" t={t} u={0.35 + 0.55 * p(t, K.comp, 3.4, (x) => x)} sprout={leaf} />
            <path d={`M${lerp(-90, 60, sheen)},-88 l22,0 l-40,176 l-22,0 Z`} fill="#fff" opacity={0.2 * Math.sin(Math.PI * sheen)} />
          </g>
        </svg>
        <div style={{ position: "absolute", left: 40, width: 1000, top: 970, textAlign: "center", fontFamily: SANS, fontWeight: 800, letterSpacing: "-0.02em", fontSize: 72, lineHeight: 1.2, color: C.white }}>
          <div style={{ opacity: l1, transform: `translateY(${(1 - l1) * 26}px)` }}>In compounding,</div>
          <div style={{ opacity: l2, transform: `translateY(${(1 - l2) * 26}px)`, marginTop: 10 }}><span style={{ color: C.emerald }}>Time</span> beats <span style={{ color: C.gold }}>money.</span></div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
const SceneRace: React.FC<{ t: number }> = ({ t }) => {
  const r = p(t, K.ten - 0.15, 0.45, INOUT);
  const gone = p(t, K.comp - 0.3, 0.45, INOUT);
  return (
    <AbsoluteFill>
      <Backdrop t={t} beams={0.5 + 0.5 * hold(t, RACE, K.ten)} />
      {gone < 1 && (
        <AbsoluteFill style={{ ...stageMask, opacity: 1 - gone }}>
          <AbsoluteFill style={{ ...focus(r, 9, 0.45), transform: `scale(${1 - 0.04 * r})`, transformOrigin: "540px 920px" }}>
            <Strip t={t} />
            <Investor t={t} i={0} />
            <Investor t={t} i={1} />
            <Chart t={t} />
          </AbsoluteFill>
        </AbsoluteFill>
      )}
      <Loss t={t} gone={gone} />
      <Whisper t={t} />
    </AbsoluteFill>
  );
};

/* ===================================================================== SCENE 8 — LOOK CLOSER, START TODAY, FOLLOW */
const BAN = { x: 100, y: 720, w: 880, h: 290 };
const R = 184;
export const maliOut = (t: number): Acting => {
  const on = p(t, K.cta - 0.05, 0.35, INOUT);
  const up = p(t, K.cta + 0.4, 0.85, INOUT);
  const g = gaze(t, [[0, 0, 0], [CLICK - 0.75, 0.45, 0.7], [CLICK + 0.45, 0, 0]], 0.9);
  return { ...g, smile: 0.95, squint: 0.35, brow: 0.3, nod: 5 * hold(t, CLICK + 0.3, CLICK + 0.5, 0.25), cap: 1.5 * Math.sin(t * 1.4), head: -3 + 2 * Math.sin(t * 1.1), L: { to: [lerp(-90, -130, up) - 5 * Math.sin(t * 5) * up - 46 * Math.sin(Math.PI * up) ** 2, lerp(-244, -430, up)], w: on, hand: "open", hr: lerp(12, 176, up) + 9 * Math.sin(t * 5) * up, hrW: on } };
};
const SceneOutro: React.FC<{ t: number }> = ({ t }) => {
  const inn = sp(t, WIPE + 0.1, { damping: 16, stiffness: 140 });
  const scan = p(t, WIPE + 0.62, TURN - WIPE - 0.72, INOUT);
  const lx = lerp(lerp(-220, 330, p(t, WIPE + 0.1, 0.55, INOUT)), 742, scan);
  const ly = BAN.y + 150 - 10 * Math.sin(scan * Math.PI);
  const lens = p(t, WIPE + 0.1, 0.25, INOUT) * (1 - p(t, TURN - 0.1, 0.22, INOUT));
  const a = 180 * p(t, TURN, 0.45, INOUT);
  const out = p(t, K.cta - 0.02, 0.35, INOUT);
  const coin = sp(t, K.cta + 0.25, { damping: 14, stiffness: 115 });
  const spin = Math.cos(0.55 * Math.sin(t * 1.3));
  const pop = p(t, TURN + 0.2, 0.9);
  const card = (small: string, big: string, col: string, bg: string, border: string, ok = false) => (
    <div style={{ position: "absolute", left: BAN.x, top: BAN.y, width: BAN.w, height: BAN.h, boxSizing: "border-box", borderRadius: 44, background: bg, border: `4px solid ${border}`, boxShadow: "0 26px 60px rgba(30,50,110,0.2)", textAlign: "center", whiteSpace: "nowrap" }}>
      <div style={{ marginTop: 44, fontFamily: SANS, fontWeight: 800, fontSize: 40, color: ok ? "#D7FFF8" : "#64748B" }}>{small}</div>
      <div style={{ fontFamily: BEB, fontSize: ok ? 100 : 116, lineHeight: ok ? 1.45 : 1.25, color: col }}>{big}</div>
    </div>
  );
  return (
    <AbsoluteFill style={arc.wipeMask(t)}>
      <WarmBG t={t} />
      <Floor t={t} op={p(t, WIPE + 0.2, 0.6)} />
      {out < 1 && (
        <AbsoluteFill style={{ ...stageMask, opacity: (1 - out) * Math.min(1, inn * 1.4), transform: `translateY(${(1 - inn) * 60 - 40 * out}px)` }}>
          {/* leaves burst out from behind the card when it turns */}
          {pop > 0 && pop < 1 && (
            <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
              {Array.from({ length: 14 }).map((_, i) => {
                const an = (i / 14) * 2 * Math.PI + 0.3;
                return <path key={i} d="M0,0 C10,-14 13,-38 0,-62 C-13,-38 -10,-14 0,0 Z" transform={`translate(${540 + Math.cos(an) * (330 + 190 * pop)},${BAN.y + 145 + Math.sin(an) * (110 + 210 * pop)}) rotate(${(an * 180) / Math.PI + 90 + 120 * pop}) scale(${0.95 * (1 - pop * 0.5)})`} fill={i % 3 ? "#52B788" : C.gold} opacity={1 - pop} />;
              })}
            </svg>
          )}
          <div style={{ position: "absolute", inset: 0, transform: `perspective(1600px) rotateX(${a < 90 ? a : a - 180}deg)`, transformOrigin: `540px ${BAN.y + BAN.h / 2}px` }}>
            {a < 90 ? card("My plan", "I'LL START SIP LATER…", C.ink, "linear-gradient(150deg, #FFFFFF, #F1F5FF)", "#fff") : card("A better plan", "START YOUR SIP TODAY ✓", "#fff", "linear-gradient(150deg, #12A594, #0B7F72)", "#8FF3E4", true)}
          </div>
          {lens > 0 && (
            <div style={{ position: "absolute", inset: 0, opacity: lens }}>
              <AbsoluteFill style={{ clipPath: `circle(${R}px at ${lx}px ${ly}px)` }}>
                <div style={{ position: "absolute", inset: 0, background: "#FFF5F5" }} />
                <div style={{ position: "absolute", left: lx - R, top: ly - 108, width: 2 * R, textAlign: "center", color: C.crimson }}>
                  <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 28 }}>THIS COSTS</div>
                  <div style={{ fontFamily: BEB, fontSize: 118, lineHeight: 1 }}>−₹2.5 CR</div>
                  <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 28 }}>BY AGE 55</div>
                </div>
              </AbsoluteFill>
              <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
                <g transform={`translate(${lx},${ly})`}>
                  <path d={`M${R * 0.74},${R * 0.74} L${R * 1.4},${R * 1.4}`} stroke="#1E293B" strokeWidth={44} strokeLinecap="round" />
                  <circle r={R} fill="rgba(255,255,255,0.05)" stroke="#1E293B" strokeWidth={20} />
                  <circle r={R - 12} fill="none" stroke="rgba(255,255,255,0.6)" strokeWidth={3} />
                  <path d={`M${-R * 0.66},${-R * 0.5} A${R * 0.83},${R * 0.83} 0 0 1 ${-R * 0.2},${-R * 0.8}`} fill="none" stroke="#fff" strokeWidth={11} strokeLinecap="round" opacity={0.75} />
                </g>
              </svg>
            </div>
          )}
        </AbsoluteFill>
      )}
      {coin > 0 && (
        <AbsoluteFill style={stageMask}>
          <div style={{ position: "absolute", inset: 0, opacity: Math.min(1, coin * 1.5), transform: `translateY(${(1 - coin) * 220}px)` }}>
            <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1030, overflow: "hidden" }}><Person who="mali" x={300} y={1372} s={1.16} id="mo" t={t} shadow={false} act={maliOut} /></div>
            <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
              <defs>
                <linearGradient id="oc" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FFF1C1" /><stop offset="0.45" stopColor={C.gold} /><stop offset="1" stopColor="#A9741A" /></linearGradient>
                <clipPath id="occ"><circle r={138} /></clipPath>
              </defs>
              <g transform={`translate(706,${716 + 8 * Math.sin(t * 1.6)})`}>
                <g transform={`scale(${spin},1)`} style={{ filter: "drop-shadow(0 22px 26px rgba(120,80,10,0.35))" }}>
                  <circle cx={9} r={150} fill="#8A5C10" />
                  <circle r={150} fill="url(#oc)" stroke="#FFF3CF" strokeWidth={6} />
                  <circle r={124} fill="none" stroke="#8A5C10" strokeWidth={4} opacity={0.6} />
                  <text y={42} textAnchor="middle" style={{ fontFamily: BEB, fontSize: 132 }} fill="#4A2E05">SIP</text>
                  <g clipPath="url(#occ)"><path d={`M${-260 + ((t * 210) % 640)},-160 l60,0 l-90,320 l-60,0 Z`} fill="#fff" opacity={0.35} /></g>
                </g>
                <g transform="translate(0,-146) scale(0.92)"><Sapling t={t} /></g>
              </g>
            </svg>
          </div>
        </AbsoluteFill>
      )}
      <div style={{ position: "absolute", left: 446, top: 918, width: 520, display: "flex", justifyContent: "center", gap: 12 }}>
        {["SIP", "COMPOUNDING", "LOANS", "TAX"].map((x, i) => {
          const q = sp(t, K.cta + 0.7 + i * 0.1, { damping: 13, stiffness: 170 });
          return <div key={x} style={{ padding: "8px 17px 10px", borderRadius: 999, background: "#fff", border: "2px solid rgba(59,130,246,0.35)", boxShadow: "0 8px 20px rgba(30,50,110,0.14)", fontFamily: SANS, fontWeight: 800, fontSize: 23, color: C.ink, whiteSpace: "nowrap", opacity: Math.min(1, q * 1.5), transform: `scale(${0.6 + 0.4 * q})` }}>{x}</div>;
        })}
      </div>
      <ProfileCard t={t} at={K.cta + 0.1} click={CLICK} tagline="Smart Money, Zero Traps" />
      <Sparkles t={t} at={CLICK + 0.05} cx={559} cy={1348} />
    </AbsoluteFill>
  );
};

/* ===================================================================== EDIT */
const SCENES: Scene[] = [
  [0, T2 + 0.5, SceneNursery, 0.3],
  [T2, T3 + 0.4, SceneCards, 0.3],
  [T3, FLIP + 0.75, SceneOrchard, 0.35],
  [FLIP, K.sip + 0.2, SceneMistake, 0.01],
  [K.sip - 0.25, WIPE + 0.8, SceneRace, 0.35],
  [WIPE, 999, SceneOutro, 0.01],
];
const BLUE = C.blue;
const TOPS: Top[] = [
  { a: K.two, b: K.later - 0.3, pill: "TWO FRIENDS", dot: C.gold, l1: "SAME SAPLING,", l2: "SAME DAY", c2: C.teal, dark: false },
  { a: K.later, b: K.asked - 0.3, pill: "TWO FRIENDS", dot: C.coral, l1: "ONE PLANTED,", l2: "ONE WAITED", c2: C.crimson, dark: false },
  { a: K.asked, b: K.why - 0.3, pill: "YEARS LATER", dot: C.gold, l1: "SAME MANGO,", l2: "VERY SMALL TREE", c2: C.crimson, dark: false },
  { a: K.why, b: K.said - 0.3, pill: "FRIEND 2 ASKS", dot: C.coral, l1: "TWICE THE CARE,", l2: "FEW MANGOES", c2: C.crimson, dark: false },
  { a: K.said, b: FLIP - 0.25, pill: "MALI CHACHA'S ANSWER", dot: BLUE, l1: "WATER REFILLS,", l2: "TIME DOESN'T", c2: BLUE, dark: false },
  { a: FLIP + 0.4, b: K.late - 0.3, pill: "THE COST OF DELAY", dot: C.coral, l1: "THE COSTLIEST", l2: "SIP MISTAKE", c2: C.gold, dark: true },
  { a: K.late, b: K.sip - 0.3, pill: "THE COST OF DELAY", dot: C.coral, l1: "BIGGEST MISTAKE:", l2: "STARTING LATE", c2: C.coral, dark: true },
  { a: K.sip, b: K.a25 - 0.3, pill: "1 • SAME PLAN", dot: C.emerald, l1: "SAME MONEY,", l2: "SAME RETURN", c2: C.emerald, dark: true },
  { a: K.a25, b: K.till - 0.3, pill: "2 • 10-YEAR HEAD START", dot: C.gold, l1: "ONLY THE START", l2: "IS DIFFERENT", c2: C.gold, dark: true },
  { a: K.till, b: K.ten - 0.3, pill: "3 • THE RESULT", dot: C.emerald, l1: "WHO IS RICHER", l2: "AT 55?", c2: C.emerald, dark: true },
  { a: K.ten, b: K.comp - 0.3, pill: "THE COST OF DELAY", dot: C.coral, l1: "SAVED A LITTLE,", l2: "LOST A FORTUNE", c2: C.coral, dark: true },
  { a: K.comp, b: WIPE - 0.1, pill: "THE COMPOUNDING LAW", dot: C.gold, l1: "", dark: true },
  { a: WIPE + 0.4, b: K.cta - 0.3, pill: "LOOK CLOSER", dot: C.coral, l1: "WHAT WAITING", l2: "REALLY COSTS", c2: C.crimson, dark: false },
  { a: K.cta, b: 999, pill: "FOLLOW FOR MORE", dot: BLUE, l1: "PLANT YOUR", l2: "MONEY TREE", c2: BLUE, dark: false },
];
const steps = (pl: WalkPlan, vol: number): Sfx[] => Array.from({ length: pl.steps }).map((_, k) => [pl.t0 + ((k + 0.95) / pl.steps) * (pl.t1 - pl.t0), "thump", vol, 0.4] as Sfx);
const SFX: Sfx[] = [
  [0.02, "whoosh", 0.35],
  [0.15, "impact", 0.3],
  ...steps(M_IN, 0.16),
  [K.chacha - 0.1, "chime", 0.3],
  [K.sec60 - 0.15, "tick", 0.45],
  [K.tum - 0.2, "whoosh", 0.16],
  [T2, "whoosh2", 0.35],
  [T2 + 0.5, "pop", 0.3],
  [KN + 0.5, "thump", 0.22, 0.5],
  [SET, "thump", 0.35, 0.6],
  ...PAT.map((a) => [a, "thump", 0.3, 0.4] as Sfx),
  [PLACE, "thump", 0.4, 0.6],
  [GROW + 0.1, "riser", 0.2],
  ...[0, 1, 2, 3, 4].map((i) => [GROW + 1.72 + i * 0.09, "pop", 0.17] as Sfx),
  [K.socha + 0.2, "pop", 0.3],
  ...ticks(YEARS, K.lagaunga + 0.25 - YEARS, 9, 0.28),
  [K.baad + 0.1, "whoosh", 0.22],
  [T3 - 0.05, "whoosh2", 0.35],
  [TIP + 0.4, "pour", 0.34, DRY - TIP - 0.2],
  [K.why - 0.1, "pop", 0.3],
  [K.phal, "tick", 0.25],
  [K.said + 0.05, "thump", 0.18, 0.4],
  [K.beta - 0.05, "pop", 0.3],
  [GLASS + 0.05, "chime", 0.35],
  [K.dus2 + 0.05, "tick", 0.4],
  [K.saal2 + 0.12, "tick", 0.4],
  [K.wapas, "whoosh", 0.22],
  [FUSE + 0.1, "whoosh", 0.3],
  [FLIP + 0.1, "whoosh2", 0.45],
  [FLIP + 0.4, "subdrop", 0.5],
  [FLIP + 0.55, "pop", 0.28],
  [FLIP + 0.77, "pop", 0.28],
  [K.nahi, "scratch", 0.28],
  [K.late + 0.05, "stamp", 0.45],
  [K.late + 0.08, "lowhit", 0.35],
  [K.sip - 0.15, "whoosh", 0.3],
  [K.sip + 0.1, "pop", 0.28],
  [K.dost + 0.1, "pop", 0.28],
  [K.k10 - 0.05, "coin", 0.38],
  [K.p12 - 0.05, "ding", 0.28],
  [K.p12 + 0.78, "tick", 0.35],
  [K.n25 - 0.08, "stamp", 0.34],
  [K.n25 + 0.1, "whoosh", 0.22],
  [K.a35 + 0.1, "scratch", 0.2],
  [K.n35 - 0.08, "stamp", 0.34],
  [RACE + 0.15, "riser", 0.2],
  ...[0, 1, 2, 3, 4, 5].map((n) => [K.k10 + 0.22 + n * 0.5, "tick", 0.2] as Sfx),
  ...ticks(RACE + 0.4, K.cr1 - RACE - 0.4, 10, 0.2),
  [K.cr1 + 0.02, "lowhit", 0.42],
  [K.three + 0.05, "riser", 0.24],
  ...MANGOES.map((_, i) => [K.three + 0.25 + i * 0.27, "coin", 0.2] as Sfx),
  [K.cr3 + 0.1, "powerup", 0.4],
  [K.ten - 0.05, "whoosh2", 0.32],
  [K.ten + 0.12, "tick", 0.35],
  [K.saved, "coin", 0.32],
  [K.loss - 0.08, "pop", 0.28],
  [K.l25 + 0.03, "impact", 0.6],
  [K.l25 + 0.06, "buzz", 0.18],
  [K.comp - 0.2, "subdrop", 0.45],
  [K.samay - 0.2, "chime", 0.24],
  [WIPE, "whoosh", 0.45],
  [WIPE + 0.1, "swell", 0.3],
  [TURN, "whoosh2", 0.3],
  [TURN + 0.3, "ding", 0.42],
  [K.cta + 0.05, "whoosh2", 0.3],
  [K.cta + 0.4, "coin", 0.3],
  [CLICK, "click", 0.6],
  [CLICK + 0.1, "bell", 0.45],
];

export const MangoReel = makeStoryReel({ timeline: tl as Timeline, scenes: SCENES, tops: TOPS, sfx: SFX, sfxVolume: 0.65, uiDark: arc.uiDark, vo: "mango/vo.mp3", music: "mango/music.wav", dip: [K.comp - 0.1, WIPE], hook: Hook });
