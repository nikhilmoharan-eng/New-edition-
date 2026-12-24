import React from "react";
import { AbsoluteFill, Easing } from "remotion";
import tl from "../timelines/broker-trap.json";
import { Book, Leaves, Shafts } from "../flatrate/FlatRateReel";
import { BEB, Bubble, bump, C, CommentBar, DarkBG, DEV, Floor, focus, glassDark, glassLight, GoldText, INOUT, lerp, lightArc, makeStoryReel, mixC, p, Pill, ProfileCard, rack, SANS, Scene, Sfx, Slots, sp, Sparkles, stageMask, talkOpen, ticks, Timeline, Top, TopPill, WarmBG, wordClock } from "../storykit/kit";
import { Acting, gaze, glide, hold, Person, toChar, WalkPlan } from "../storykit/rig";

/*
 * "Direct vs Regular — the property broker who wants 1 % every year" — @niks.finance, 9:16, 60 fps, cut to the Viraj v3 voice.
 *
 * NUMBERS (worked example, labelled on screen): SIP of ₹10,000 a month for 20 years, paid at the start of each month.
 *   direct  12 % a year → ₹99.9 lakh  (≈ ₹1 crore)
 *   regular 11 % a year → ₹87.4 lakh  (the ~1 % yearly commission is the whole difference)
 *   gap     ₹12.6 lakh  (the voice rounds to "about 13 lakh")
 *   1 % of the regular pot after 1/5/10/15/20 years: ₹1,300 · ₹8,000 · ₹21,900 · ₹45,900 · ₹87,400
 */
const clock = wordClock(tl as Timeline);
const { w, st, talking } = clock;
export const BROKER_TRAP_SEC = clock.sec;
const corpus = (rate: number, months: number) => {
  const r = rate / 12;
  return 10000 * (((1 + r) ** months - 1) / r) * (1 + r);
};

const K = {
  broker: w("hook1", 10),
  sec60: w("hook2", 2),
  deal: st("deal"),
  ghar: w("deal", 5),
  once: st("once"),
  comm: w("once", 4),
  khatam: w("once", 7),
  years: st("years"),
  har: w("years", 8),
  again: st("again"),
  ghar2: w("again", 2),
  one: w("again", 9),
  door: st("door"),
  hans: w("door", 1),
  reply: st("reply"),
  kaam: w("reply", 2),
  har2: w("reply", 7),
  kis: w("reply", 10),
  game: st("game"),
  reg: w("game", 4),
  plan: st("plan"),
  agent: w("plan", 4),
  regplan: w("plan", 6),
  cut: st("cut"),
  pct: w("cut", 11),
  small: st("small"),
  chhota: w("small", 3),
  sip: st("sip"),
  crore: w("direct", 6),
  direct: st("direct"),
  regular: st("regular"),
  lakh87: w("regular", 8),
  word: st("word"),
  wreg: w("word", 4),
  lost: w("lost", 2),
  gone: w("lost", 8),
  same: st("same"),
  mgr: w("same", 3),
  eats: st("eats"),
  comm2: w("eats", 3),
  khaa: w("eats", 6),
  check: st("check"),
  name: st("name"),
  dir: w("name", 3),
  guide: st("guide"),
  comment: w("guide", 3),
  kw: w("guide", 5),
  cta: st("cta"),
  follow: w("cta", 2),
};
const WIPE = K.check - 0.25;
const CLICK = K.follow + 0.55;
const SLAM = K.game - 0.55; // the door starts to swing
const FLIP = K.game + 0.05;
const arc = lightArc(FLIP + 0.12, WIPE);

/* ===================================================================== STAGING (world px) */
const GROUND = 1405;
const INSIDE = 1338;
const DOOR = { x: 90, y: 672, w: 340, h: 673 };
const BS = 1.1; // broker scale
const BX = 760; // where he does the deal
const BK = 612; // where he knocks
const NX = 350;
export const IN1: WalkPlan = { x0: 1250, x1: BX, t0: 0.1, t1: 2.35, steps: 5, ramp: 0.55 };
export const OUT1: WalkPlan = { x0: BX, x1: 1205, t0: K.khatam - 0.15, t1: K.khatam + 1.35, steps: 4, ramp: 0.45 };
export const IN2: WalkPlan = { x0: 1205, x1: BK, t0: OUT1.t1 + 0.02, t1: K.har - 0.02, steps: 5, ramp: 0.45 };
export const N1: WalkPlan = { x0: 262, x1: NX, t0: 0.9, t1: 2.0, steps: 2, ramp: 0.45 };
export const N2: WalkPlan = { x0: NX, x1: 255, t0: K.khatam + 0.15, t1: K.khatam + 1.25, steps: 3, ramp: 0.45 };
const KNOCKS = [K.har + 0.25, K.har + 0.47, K.har + 0.95, K.har + 1.17, K.har + 1.65, K.har + 1.87].map((k) => k - 0.1);
const OPEN2 = KNOCKS[5] + 0.22;
const YEARS: [number, number][] = [[1, K.har - 0.35], [5, KNOCKS[1] + 0.2], [10, KNOCKS[3] + 0.2], [20, KNOCKS[5] - 0.05]];

/** door angle in degrees, 0 = shut. Opens inward on the left hinge. */
const doorAt = (t: number) =>
  80 * (p(t, K.khatam - 0.25, 0.7, INOUT) * (1 - p(t, N2.t1 - 0.05, 0.6, INOUT)) + p(t, OPEN2, 0.65, INOUT) * (1 - p(t, SLAM, 0.42, Easing.bezier(0.5, 0, 0.85, 0.6))));
const PERSP = 1400;
/** projected x of the leaf's free edge */
const edgeX = (deg: number) => {
  const a = (deg * Math.PI) / 180;
  const k = PERSP / (PERSP + DOOR.w * Math.sin(a));
  return DOOR.x + DOOR.w / 2 + (DOOR.w * Math.cos(a) - DOOR.w / 2) * k;
};
const LAPSE = (t: number) => p(t, KNOCKS[0], KNOCKS[5] + 0.2 - KNOCKS[0], Easing.bezier(0.4, 0, 0.6, 1));

/* ===================================================================== PROPS */
const HouseKey: React.FC<{ rot: number }> = ({ rot }) => (
  <g transform={`translate(0,12) rotate(${rot})`}>
    <circle cx={0} cy={6} r={11} fill="none" stroke="#B57C1E" strokeWidth={4} />
    <g transform="rotate(-14 0 14)">
      <path d="M-15,34 A15,15 0 1 1 15,34 A15,15 0 1 1 -15,34 Z M-5,34 A5,5 0 1 0 5,34 A5,5 0 1 0 -5,34 Z" fill="#F3C255" stroke="#A97211" strokeWidth={2.5} fillRule="evenodd" />
      <path d="M-5,48 L5,48 L5,94 L17,94 L17,86 L22,86 L22,74 L5,74 L5,102 L-5,102 Z" fill="#F3C255" stroke="#A97211" strokeWidth={2.5} strokeLinejoin="round" />
    </g>
    <g transform={`rotate(${20 + rot * 0.6} 0 14)`}>
      <path d="M0,16 L0,34" stroke="#B57C1E" strokeWidth={3} />
      <path d="M-20,54 L0,34 L20,54 L15,54 L15,76 L-15,76 L-15,54 Z" fill="#EF4444" stroke="#A92222" strokeWidth={2.5} strokeLinejoin="round" />
      <path d="M-5,76 L-5,62 L5,62 L5,76 Z" fill="#FFE3E0" />
    </g>
  </g>
);
export const Briefcase: React.FC = () => (
  <g transform="translate(0,8)">
    <path d="M-20,16 C-20,-6 20,-6 20,16" fill="none" stroke="#7A4A22" strokeWidth={8} strokeLinecap="round" />
    <path d="M-56,16 L56,16 C64,16 67,20 67,28 L66,86 C66,94 62,98 54,98 L-54,98 C-62,98 -66,94 -66,86 L-67,28 C-67,20 -64,16 -56,16 Z" fill="#C08A50" stroke="#7A4A22" strokeWidth={3} />
    <path d="M-66,48 C-30,60 30,60 66,48" fill="none" stroke="#7A4A22" strokeWidth={3} />
    <path d="M-9,46 L9,46 L9,64 L-9,64 Z" fill="#F3C255" stroke="#A97211" strokeWidth={2} />
    <path d="M-52,24 L52,24" stroke="#E0B27B" strokeWidth={3} strokeLinecap="round" />
  </g>
);

/* ===================================================================== ACTING */
const HAND = [(NX + BX) / 2, 1052] as const; // where the two hands meet
const shake = (t: number) => 11 * Math.sin((t - K.comm - 0.05) * 13) * p(t, K.comm - 0.05, 0.25, INOUT) * (1 - p(t, K.comm + 0.65, 0.3, INOUT));
const SWAP = K.ghar + 0.12; // the key changes hands
const knockAt = (t: number) => KNOCKS.reduce((s, k) => s + Math.sin(Math.PI * Math.min(1, Math.max(0, (t - k + 0.12) / 0.24))) ** 2, 0);

export const brokerAct = (t: number): Acting => {
  const [hx, hy] = toChar(HAND[0], HAND[1], BX, GROUND, BS);
  const path = glide([
    [0, -92, -250],
    [K.broker - 0.55, -156, -404], // key up
    [K.ghar - 0.65, hx, hy], // hand it over
    [SWAP + 0.2, -104, -290],
    [K.comm - 0.65, hx, hy], // handshake
    [K.comm + 0.95, -92, -250],
    [IN2.t1 - 0.25, -146, -386], // ready to knock
    [OPEN2 - 0.05, -108, -300],
    [K.ghar2 + 0.1, -128, -330],
    [K.one - 0.45, -166, -342], // palm up: one more percent
    [K.reply - 0.45, -104, -286],
  ]);
  const [x0, y0] = path(t);
  const kn = knockAt(t);
  const g = gaze(t, [
    [0, -0.8, 0], [K.broker - 0.75, -0.1, 0.05], [K.deal - 0.2, -0.75, 0], [K.ghar - 0.5, -0.7, 0.6], [K.ghar + 0.7, -0.75, 0],
    [IN2.t1 - 0.4, -0.85, 0.05], [K.har2, -0.75, 0],
  ], 0.7);
  const speak = talkOpen(t, talking(t, ["again"]) && t > K.ghar2 - 0.05);
  const pitch = p(t, K.ghar2 - 0.1, 0.6, INOUT) * (1 - p(t, K.door + 0.2, 0.7, INOUT));
  const startle = p(t, SLAM + 0.05, 0.25, INOUT);
  return {
    ...g,
    lean: -5 * pitch + 4 * startle + 1.2 * kn - 2 * hold(t, K.comm - 0.5, K.comm + 0.8),
    head: 4 * pitch - 4 * startle,
    nod: 5 * hold(t, K.comm, K.comm + 0.3, 0.3),
    brow: 0.35 + 0.7 * pitch + 1.1 * startle,
    smile: 0.75 + 0.2 * pitch - 0.9 * startle,
    squint: 0.2 * pitch,
    open: Math.max(speak, 0.55 * startle, 0.4 * hold(t, K.broker - 0.3, K.sec60 + 0.6, 0.35), 0.4 * hold(t, K.comm - 0.1, K.khatam + 0.2, 0.35), 0.42 * hold(t, w("again", 12) + 0.35, K.hans, 0.3)),
    L: {
      to: [x0 - 34 * kn, y0 + shake(t) - 4 * kn],
      w: Math.max(hold(t, K.broker - 0.55, K.comm + 1.0), p(t, IN2.t1 - 0.35, 0.55, INOUT)),
      hand: (t > K.ghar + 0.35 && t < IN2.t1 - 0.1) || t > OPEN2 + 0.1 ? "open" : "fist",
      hr: lerp(0, t < SWAP + 0.75 ? 0 : t < K.har ? 68 : 96, t < K.har ? hold(t, K.comm - 0.5, K.comm + 0.9, 0.35) : hold(t, K.ghar2 + 0.1, K.reply - 0.45)),
      hrW: t < SWAP + 0.75 ? hold(t, K.broker - 0.5, SWAP + 0.05) : t < K.har - 1 ? hold(t, K.comm - 0.5, K.comm + 0.9, 0.35) : hold(t, K.ghar2 + 0.1, K.reply - 0.45),
      item: t < SWAP && t > K.broker - 0.5 ? <g opacity={p(t, K.broker - 0.42, 0.18, INOUT)}><HouseKey rot={keyRot(t)} /></g> : undefined,
    },
    R: { hand: "fist", hr: caseRot(t), hrW: 1, item: <Briefcase /> },
  };
};
const keyRot = (t: number) => 16 * Math.sin((t - K.broker) * 7) * Math.exp(-Math.max(0, t - K.broker) * 0.9) * p(t, K.broker - 0.3, 0.3, INOUT) + 3 * Math.sin(t * 2.6);
/** the case hangs plumb and swings a little behind the walk */
const caseRot = (t: number) => {
  const sw = (pl: WalkPlan) => hold(t, pl.t0 + 0.05, pl.t1 - 0.25, 0.5) * Math.sin(((t - pl.t0) / (pl.t1 - pl.t0)) * Math.PI * pl.steps - 0.9) * 8;
  return sw(IN1) + sw(OUT1) + sw(IN2) + 1.2 * Math.sin(t * 1.3);
};

export const nikhilOut = (t: number): Acting => {
  const [hx, hy] = toChar(HAND[0], HAND[1], NX, GROUND, BS);
  const g = gaze(t, [
    [0, 0.8, 0], [K.broker - 0.2, 0.75, -0.55], [K.sec60 - 0.1, 0.15, 0], [K.deal - 0.1, 0.75, 0], [K.ghar - 0.6, 0.6, 0.7], [K.ghar + 0.45, 0.55, -0.2],
    [K.comm - 0.55, 0.7, 0.4], [K.comm + 0.1, 0.75, 0],
  ], 2.2);
  const path = glide([
    [0, 84, -250],
    [K.ghar - 0.55, hx, hy], // takes the key
    [K.ghar + 0.42, 136, -388], // admires it
    [K.ghar + 1.0, 92, -240], // pocket
    [K.comm - 0.6, hx, hy],
    [K.comm + 0.95, 84, -250],
  ], 0.55);
  const [x, y] = path(t);
  const joy = p(t, K.ghar, 0.4, INOUT);
  return {
    ...g,
    smile: 0.55 + 0.35 * joy,
    brow: 0.5 * hold(t, K.broker - 0.1, K.sec60 - 0.3) + 0.8 * hold(t, K.ghar + 0.2, K.ghar + 1.1),
    open: 0.35 * hold(t, K.ghar + 0.25, K.ghar + 1.0, 0.3),
    nod: 5 * hold(t, K.comm, K.comm + 0.3, 0.3),
    lean: 2 * hold(t, K.comm - 0.5, K.comm + 0.8),
    R: {
      to: [x, y + shake(t)],
      w: hold(t, K.ghar - 0.6, K.comm + 1.0),
      hand: t > K.ghar - 0.05 && t < K.ghar + 1.45 ? "fist" : "open",
      hr: t < K.ghar + 1.5 ? 0 : -68,
      hrW: t < K.ghar + 1.5 ? hold(t, K.ghar - 0.4, K.ghar + 1.1, 0.35) : hold(t, K.comm - 0.5, K.comm + 0.9, 0.35),
      item: t >= SWAP && t < K.ghar + 1.6 ? <g opacity={1 - p(t, K.ghar + 1.35, 0.2, INOUT)}><HouseKey rot={keyRot(t)} /></g> : undefined,
    },
  };
};
export const nikhilIn = (t: number): Acting => {
  const g = gaze(t, [[0, 0.7, 0], [K.one - 0.1, 0.6, 0.65], [K.one + 0.75, 0.75, 0], [K.reply + 0.05, 0.7, 0], [SLAM - 0.35, 0.35, 0.1]], 1.3);
  const laugh = hold(t, K.hans - 0.35, K.reply - 0.75, 0.4);
  const bounce = laugh * Math.sin((t - K.hans) * 15) ** 2;
  const talk = talkOpen(t, talking(t, ["reply"]) && t > K.kaam - 0.2);
  const puzzled = hold(t, K.ghar2 + 0.3, K.door - 0.05);
  const flick = (a: number) => 14 * Math.sin(Math.PI * Math.min(1, Math.max(0, (t - a) / 0.42))) ** 2;
  const [x, y] = glide([[0, 84, -250], [K.reply - 0.05, 134, -344], [SLAM - 0.4, 96, -270]])(t);
  // the other hand rests on the edge of the door and then pushes it shut
  const e = edgeX(doorAt(t));
  const [ex, ey] = toChar(e + 4, 1092, 255, INSIDE, 1.02);
  return {
    ...g,
    smile: 0.45 - 0.55 * puzzled + 0.5 * laugh + 0.15 * p(t, K.reply, 0.4, INOUT),
    squint: 0.95 * laugh,
    open: Math.max(0.7 * laugh, talk),
    brow: 0.6 * puzzled + 0.55 * p(t, K.reply - 0.1, 0.4, INOUT),
    browTilt: 0.8 * puzzled,
    bob: -7 * bounce,
    squash: 1 + 0.018 * bounce,
    head: -5 * laugh + 3 * puzzled + 2 * Math.sin(t * 3) * p(t, K.reply, 0.5, INOUT),
    lean: -3.5 * laugh + 4 * hold(t, SLAM - 0.4, SLAM + 0.3, 0.35),
    R: { to: [x + flick(K.kaam + 0.1), y - flick(K.har2) - flick(K.kis)], w: hold(t, K.reply - 0.1, SLAM - 0.2, 0.6), hand: "open", hr: -96 + flick(K.har2) + flick(K.kis), hrW: hold(t, K.reply - 0.1, SLAM - 0.2, 0.6) },
    L: { to: [Math.min(20, ex), ey], w: p(t, SLAM - 0.75, 0.6, INOUT), hand: "fist" },
  };
};

/* ===================================================================== THE HOUSE */
export const DoorArt: React.FC<{ glow?: number }> = ({ glow = 0 }) => (
  <svg width="100%" height="100%" viewBox="0 0 340 673" preserveAspectRatio="none" style={{ display: "block" }}>
    <defs>
      <linearGradient id="teak" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#96592F" />
        <stop offset="0.5" stopColor="#7C4728" />
        <stop offset="1" stopColor="#643619" />
      </linearGradient>
    </defs>
    <path d="M0,0 H340 V673 H0 Z" fill="url(#teak)" />
    {[40, 118, 222, 300].map((x, i) => (
      <path key={x} d={`M${x},0 C${x + 7},180 ${x - 8},420 ${x + 4},673`} stroke="#54290F" strokeWidth={2} fill="none" opacity={0.25 + 0.06 * i} />
    ))}
    {[[36, 40, 122, 250], [182, 40, 122, 250], [36, 330, 122, 300], [182, 330, 122, 300]].map(([x, y, W, H], i) => (
      <g key={i}>
        <path d={`M${x},${y} h${W} v${H} h${-W} Z`} fill="#6E3D20" stroke="#4A2410" strokeWidth={4} />
        <path d={`M${x + 14},${y + 14} h${W - 28} v${H - 28} h${-(W - 28)} Z`} fill="#8A502B" stroke="#A56A3C" strokeWidth={2.5} />
      </g>
    ))}
    <circle cx={314} cy={348} r={15} fill="#E5B24C" stroke="#9A6A17" strokeWidth={3} />
    <path d="M306,342 C309,336 315,335 319,338" stroke="#FFF1C1" strokeWidth={4} fill="none" strokeLinecap="round" />
    {glow > 0 && <path d="M0,0 H340 V673 H0 Z" fill="#FFE4B5" opacity={0.12 * glow} />}
  </svg>
);

const SKY: [number, number, number, number][] = [[255, 232, 196, 1], [190, 222, 255, 1], [255, 196, 128, 1], [255, 232, 196, 1]];
const mix4 = (u: number) => {
  const v = Math.min(2.999, Math.max(0, u) * 3);
  return mixC(SKY[Math.floor(v)], SKY[Math.floor(v) + 1], v % 1);
};
const TINT: [number, number, number, number][] = [[255, 214, 140, 0.05], [120, 180, 255, 0.12], [255, 140, 50, 0.2], [255, 214, 140, 0.05]];
const tintAt = (u: number) => {
  const v = Math.min(2.999, Math.max(0, u) * 3);
  return mixC(TINT[Math.floor(v)], TINT[Math.floor(v) + 1], v % 1);
};

/** everything behind the actors */
const HouseBack: React.FC<{ t: number }> = ({ t }) => {
  const L = LAPSE(t);
  const aura = p(t, KNOCKS[0], 1.8, INOUT);
  const sun = L * Math.PI;
  return (
    <>
      <div style={{ position: "absolute", left: -120, top: 330, width: 1320, height: 1020, background: `linear-gradient(180deg, ${mix4(L)}, #FFF8EA 75%)` }} />
      {/* the sun crosses the sky once while the years pass */}
      <div style={{ position: "absolute", left: 1010 - 940 * L - 60, top: 560 - 150 * Math.sin(sun) - 60, width: 120, height: 120, borderRadius: 60, background: "radial-gradient(circle, #FFFBE8 30%, rgba(255,226,150,0.9) 50%, rgba(255,226,150,0) 72%)" }} />
      <svg width={1320} height={1200} viewBox="-120 330 1320 1200" style={{ position: "absolute", left: -120, top: 330 }}>
        {[[120, 440, 1], [660, 470, 0.8], [980, 520, 0.7]].map(([x, y, k], i) => (
          <path key={i} transform={`translate(${x + 14 * Math.sin(t * 0.12 + i) + t * 4},${y}) scale(${k})`} d="M-70,18 C-92,18 -92,-10 -66,-12 C-60,-40 -18,-46 -4,-22 C18,-38 52,-24 48,0 C74,-2 78,18 58,18 Z" fill="#fff" opacity={0.75} />
        ))}
        {/* neighbours + trees */}
        <g opacity={0.75}>
          <path d="M930,1345 V900 L1040,810 L1160,900 V1345 Z" fill="#EBD7C0" />
          <path d="M910,908 L1040,796 L1180,908 L1160,920 L1040,824 L930,920 Z" fill="#C98A6E" />
          <path d="M990,960 h60 v80 h-60 Z" fill="#BBD6EE" />
        </g>
        <g transform={`translate(1046,1345) rotate(${0.7 * Math.sin(t * 0.8)})`}>
          <path d="M-12,0 C-8,-90 -10,-140 -4,-210 L8,-210 C8,-140 12,-90 16,0 Z" fill="#7A5232" />
          <circle cx={-34} cy={-250} r={66} fill="#3A8F6E" />
          <circle cx={42} cy={-262} r={74} fill="#2F7A5C" />
          <circle cx={2} cy={-320} r={64} fill="#4BA27F" />
        </g>
        {/* wall */}
        <defs>
          <linearGradient id="stucco" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#FFFAEE" />
            <stop offset="1" stopColor="#EAD9BC" />
          </linearGradient>
        </defs>
        <path d="M-120,560 H905 V1345 H-120 Z" fill="url(#stucco)" />
        <path d="M-120,1250 H905 V1345 H-120 Z" fill="#D9BF98" />
        {/* window */}
        <path d="M600,770 C600,740 830,740 830,770 V1010 H600 Z" fill="#BFDDF5" stroke="#7C4728" strokeWidth={14} />
        <path d="M715,752 V1010 M600,880 H830" stroke="#7C4728" strokeWidth={9} />
        <path d="M614,770 L690,762 L632,866 L614,866 Z" fill="#fff" opacity={0.45} />
        <path d="M580,1010 H850 V1030 H580 Z" fill="#C86D4A" />
        {/* roof */}
        <g style={{ filter: aura > 0 ? `drop-shadow(0 0 ${26 * aura}px rgba(245,185,66,${0.75 * aura}))` : undefined }}>
          <path d="M-120,520 H946 L920,580 H-120 Z" fill="#C86D4A" stroke="#97492C" strokeWidth={4} />
          {Array.from({ length: 26 }).map((_, i) => (
            <path key={i} d={`M${-110 + i * 41},522 C${-104 + i * 41},548 ${-84 + i * 41},548 ${-78 + i * 41},522`} fill="none" stroke="#A95636" strokeWidth={4} />
          ))}
        </g>
        <path d="M-120,580 H912 V598 H-120 Z" fill="#B79A6E" opacity={0.5} />
        {/* porch floor + step */}
        <path d="M-120,1345 H960 V1440 H-120 Z" fill="#E6D5BC" />
        <path d="M960,1345 H1200 V1530 H960 Z" fill="#8FBF8A" />
        <path d="M-120,1440 H1200 V1530 H-120 Z" fill="#CDB997" />
        <path d="M-120,1345 H960 V1353 H-120 Z" fill="#fff" opacity={0.45} />
        {[60, 240, 420, 600, 780].map((x) => (
          <path key={x} d={`M${x + 24},1353 L${x - 6},1440`} stroke="#CBB592" strokeWidth={3} />
        ))}
        {/* pillar */}
        <path d="M868,598 H928 V1345 H868 Z" fill="#FFF6E2" stroke="#CDB48A" strokeWidth={3} />
        <path d="M856,1310 H940 V1350 H856 Z M856,590 H940 V622 H856 Z" fill="#E3CDA3" stroke="#CDB48A" strokeWidth={3} />
        {/* pot */}
        <g transform="translate(484,1352)">
          {[-34, -14, 8, 30].map((r, i) => (
            <path key={r} transform={`rotate(${r + 1.6 * Math.sin(t + i)} 0 -60)`} d="M0,-56 C-15,-92 -12,-130 0,-156 C12,-130 15,-92 0,-56 Z" fill={i % 2 ? "#3A8F6E" : "#4BA27F"} />
          ))}
          <path d="M-32,-62 H32 L24,0 H-24 Z" fill="#C86D4A" stroke="#97492C" strokeWidth={3} strokeLinejoin="round" />
        </g>
      </svg>
      {/* hallway seen through the doorway */}
      <div style={{ position: "absolute", left: DOOR.x, top: DOOR.y, width: DOOR.w, height: DOOR.h, background: "linear-gradient(180deg, #F2C98A, #D79E5C 72%, #8A5632 90%)", overflow: "hidden" }}>
        <div style={{ position: "absolute", left: 120, top: -60, width: 320, height: 320, background: "radial-gradient(circle, rgba(255,244,205,0.95), rgba(255,244,205,0) 68%)" }} />
        <div style={{ position: "absolute", left: 232, top: 130, width: 76, height: 96, background: "#1E4E5F", border: "7px solid #7C4728", boxSizing: "border-box" }} />
        <div style={{ position: "absolute", inset: 0, boxShadow: "inset 0 0 60px rgba(70,30,5,0.45)" }} />
      </div>
    </>
  );
};
const DoorLeaf: React.FC<{ t: number }> = ({ t }) => {
  const a = doorAt(t);
  const rattle = KNOCKS.reduce((s, k) => s + 2 * Math.sin((t - k) * 90) * bump(t, k, 0.12), 0);
  const e = edgeX(a);
  return (
    <>
      {/* daylight/shadow wedge the leaf drags over the floor */}
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
        <path d={`M${DOOR.x},1345 L${e},1345 L${lerp(e + 70, e + 20, a / 80)},1432 L${DOOR.x + 40},1432 Z`} fill="#3B2412" opacity={0.2} style={{ filter: "blur(6px)" }} />
      </svg>
      <div style={{ position: "absolute", left: DOOR.x + rattle, top: DOOR.y, width: DOOR.w, height: DOOR.h, perspective: PERSP }}>
        <div style={{ width: "100%", height: "100%", transformOrigin: "0 50%", transform: `rotateY(${a}deg)`, filter: `brightness(${1 - 0.3 * (a / 80)})` }}>
          <DoorArt />
        </div>
      </div>
      {/* frame */}
      <svg width={460} height={760} viewBox="0 0 460 760" style={{ position: "absolute", left: DOOR.x - 60, top: DOOR.y - 60 }}>
        <path d="M32,733 V32 H428 V733 H400 V60 H60 V733 Z" fill="#8F5532" stroke="#5E3216" strokeWidth={3} strokeLinejoin="round" />
        <path d="M32,32 H428" stroke="#FFF1C1" strokeWidth={3} opacity={0.6} />
      </svg>
    </>
  );
};
const Rings: React.FC<{ t: number }> = ({ t }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
    {KNOCKS.map((k) =>
      [0, 0.09].map((d) => {
        const u = p(t, k + d, 0.45);
        return u > 0 && u < 1 ? <circle key={`${k}${d}`} cx={412} cy={985} r={16 + 74 * u} fill="none" stroke="#FFFDF8" strokeWidth={8 * (1 - u)} opacity={0.9 * (1 - u)} /> : null;
      }),
    )}
  </svg>
);

/** calendar + house value, in the strip of sky above the roof */
const Lapse: React.FC<{ t: number }> = ({ t }) => {
  const u = sp(t, YEARS[0][1] - 0.1, { damping: 15, stiffness: 140 });
  const out = p(t, K.door - 0.3, 0.3, INOUT);
  if (u <= 0 || out >= 1) return null;
  let i = 0;
  while (i < YEARS.length - 1 && t >= YEARS[i + 1][1]) i++;
  const fl = i === 0 ? 1 : p(t, YEARS[i][1], 0.3, INOUT);
  const card = (n: number, style: React.CSSProperties) => (
    <div style={{ position: "absolute", inset: 0, borderRadius: 22, background: "#FFFDF8", overflow: "hidden", boxShadow: "0 14px 32px rgba(60,40,10,0.22)", ...style }}>
      <div style={{ height: 40, background: C.crimson, color: "#fff", fontFamily: SANS, fontWeight: 800, fontSize: 24, letterSpacing: "0.16em", textAlign: "center", lineHeight: "40px" }}>YEAR</div>
      <div style={{ fontFamily: BEB, fontSize: 94, lineHeight: "98px", textAlign: "center", color: C.ink }}>{n}</div>
    </div>
  );
  const lakh = 50 + [12, 23, 65].reduce((s, d, k) => s + d * p(t, YEARS[k + 1][1] - 0.1, 0.5, INOUT), 0);
  return (
    <div style={{ opacity: Math.min(1, u * 1.5) * (1 - out), transform: `translateY(${(1 - u) * -40}px)` }}>
      <div style={{ position: "absolute", left: 100, top: 396, width: 190, height: 140, perspective: 700 }}>
        {card(YEARS[i][0], {})}
        {fl < 1 && card(YEARS[Math.max(0, i - 1)][0], { transformOrigin: "50% 0", transform: `rotateX(${100 * fl}deg)`, opacity: fl > 0.9 ? 0 : 1 })}
      </div>
      <div style={{ position: "absolute", left: 500, top: 404, width: 480, height: 122, borderRadius: 30, boxSizing: "border-box", ...glassLight(30), background: "rgba(255,255,255,0.92)", border: `3px solid ${C.gold}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", boxShadow: `0 14px 32px rgba(60,40,10,0.2), 0 0 ${30 * p(t, KNOCKS[0], 1.8, INOUT)}px rgba(245,185,66,0.7)` }}>
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 22, letterSpacing: "0.12em", color: "#64748B" }}>HOUSE PRICE (EXAMPLE)</div>
        <div style={{ fontFamily: BEB, fontSize: 70, lineHeight: "70px", color: "#B26A05", fontVariantNumeric: "tabular-nums" }}>{lakh < 99.5 ? `₹${Math.round(lakh)} LAKH` : `₹${(lakh / 100).toFixed(2)} CRORE`}</div>
      </div>
    </div>
  );
};

const camAt = (t: number) => {
  const hook = 0.06 * p(t, 0, K.deal, INOUT) * (1 - p(t, K.deal - 0.35, 0.9, INOUT));
  const hand = 0.07 * hold(t, K.ghar - 0.9, K.khatam - 0.2, 0.9);
  const talk = 0.05 * hold(t, K.ghar2 - 0.4, SLAM - 0.55, 1.0);
  const knock = 0.012 * knockAt(t);
  return 1 + hook + hand + talk + knock;
};
const ScenePorch: React.FC<{ t: number }> = ({ t }) => {
  const cam = camAt(t);
  const inside = t > N2.t1 - 0.08;
  const u2 = p(t, N2.t0 + 0.1, N2.t1 - N2.t0 - 0.1, INOUT); // steps up over the threshold
  const rackN = p(t, K.door - 0.05, 0.45, INOUT); // focus moves to Nikhil
  const jolt = 5 * Math.sin((t - SLAM - 0.42) * 46) * bump(t, SLAM + 0.4, 0.28);
  const dark = arc.darkIn(t);
  const nod = <Person who="nikhil" y={lerp(GROUND, INSIDE, u2)} s={lerp(BS, 1.02, u2)} id="nk1" t={t} ph={0.3} walks={[N1, N2]} act={nikhilOut} />;
  const deal = sp(t, K.comm + 0.1, { damping: 14, stiffness: 150 });
  const dealOut = p(t, K.khatam + 0.55, 0.35, INOUT);
  const badge = sp(t, K.one - 0.02, { damping: 13, stiffness: 160 });
  const badgeOut = p(t, K.reply - 0.2, 0.35, INOUT);
  const say = (x: React.ReactNode) => <span style={{ fontFamily: DEV, fontWeight: 800, fontSize: 42, lineHeight: 1.2, color: C.ink }}>{x}</span>;
  return (
    <AbsoluteFill>
      <WarmBG t={t} />
      <AbsoluteFill style={{ ...stageMask, ...focus(dark, 10, 0.4) }}>
        <AbsoluteFill style={{ transform: `translateX(${jolt}px) scale(${cam})`, transformOrigin: `${lerp(540, 470, p(t, K.har, 1, INOUT))}px 1090px` }}>
          <div style={{ position: "absolute", inset: 0, ...focus(rackN * (1 - p(t, SLAM - 0.2, 0.4, INOUT)), 2.5, 0.96) }}>
            <HouseBack t={t} />
          </div>
          <div style={{ position: "absolute", inset: 0, clipPath: inside ? "inset(0 0 575px 0)" : undefined }}>
          {inside && t < SLAM + 0.5 && t > OPEN2 - 0.1 && <Person who="nikhil" x={255} y={INSIDE} s={1.02} id="nk2" t={t} ph={0.3} act={nikhilIn} />}
          {inside && t < N2.t1 + 0.7 && nod}
          </div>
          <DoorLeaf t={t} />
          {!inside && nod}
          <Rings t={t} />
          <div style={{ position: "absolute", inset: 0, ...focus(rackN * (1 - p(t, SLAM - 0.3, 0.4, INOUT)), 3, 0.93) }}>
            <Person who="broker" y={GROUND} s={BS} id="bk" t={t} walks={[IN1, OUT1, IN2]} act={brokerAct} />
          </div>
          {/* paid once */}
          {deal > 0 && dealOut < 1 && (
            <div style={{ position: "absolute", left: HAND[0] - 200, top: 640, width: 400, display: "flex", justifyContent: "center", opacity: Math.min(1, deal * 1.5) * (1 - dealOut), transform: `translateY(${(1 - deal) * 40 - 16 * dealOut}px) scale(${0.7 + 0.3 * deal})` }}>
              <div style={{ padding: "12px 26px 14px", borderRadius: 24, background: "linear-gradient(150deg, #12A594, #0B7F72)", border: "3px solid #8FF3E4", boxShadow: "0 16px 36px rgba(14,120,110,0.4)", color: "#fff", textAlign: "center" }}>
                <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 22, letterSpacing: "0.1em" }}>COMMISSION</div>
                <div style={{ fontFamily: BEB, fontSize: 60, lineHeight: 1 }}>PAID ONCE ✓</div>
              </div>
            </div>
          )}
          {badge > 0 && badgeOut < 1 && (
            <div style={{ position: "absolute", left: 340, top: 896 + 4 * Math.sin(t * 2.4), width: 180, display: "flex", justifyContent: "center", opacity: Math.min(1, badge * 1.5) * (1 - badgeOut), transform: `translateY(${(1 - badge) * 50}px) scale(${0.6 + 0.4 * badge})`, transformOrigin: "50% 100%" }}>
              <div style={{ padding: "6px 20px 8px", borderRadius: 20, background: "linear-gradient(150deg, #F87171, #DC2626)", border: "3px solid #FFD7D7", boxShadow: "0 12px 30px rgba(220,38,38,0.45)", color: "#fff", textAlign: "center", fontFamily: BEB, fontSize: 74, lineHeight: 0.98 }}>+1%</div>
            </div>
          )}
          {/* the light of twenty years */}
          <div style={{ position: "absolute", inset: 0, background: tintAt(LAPSE(t)), pointerEvents: "none" }} />
        </AbsoluteFill>
        <Shafts t={t} op={0.75} />
        <Leaves x={36} y={1500} s={0.62} t={t} />
        <Leaves x={1052} y={1510} s={0.7} t={t} flip />
        <Lapse t={t} />
        <Bubble x={470} y={566} w={540} h={168} tail={[640, 770]} u={sp(t, K.ghar2 - 0.1, { damping: 16, stiffness: 130 })} out={p(t, K.door - 0.25, 0.3, INOUT)}>
          {say(<>घर की कीमत बढ़ गई,<br /><span style={{ color: C.crimson }}>1% फिर से दो!</span></>)}
        </Bubble>
        <Bubble x={70} y={470} w={600} h={176} tail={[265, 726]} u={sp(t, K.kaam - 0.2, { damping: 16, stiffness: 130 })} out={p(t, SLAM - 0.15, 0.3, INOUT)}>
          {say(<>काम एक बार किया था,<br />हर साल पैसे क्यों?</>)}
        </Bubble>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const Hook: React.FC<{ t: number }> = ({ t }) => {
  const end = K.deal - 0.35;
  if (t > end + 0.35) return null;
  const out = p(t, end, 0.3, INOUT);
  const swap = p(t, K.sec60 - 0.15, 0.3, INOUT);
  const ring = p(t, K.sec60 - 0.1, 2.0, Easing.bezier(0.45, 0, 0.55, 1));
  return (
    <div style={{ position: "absolute", inset: 0, opacity: 1 - out, transform: `translateY(${-24 * out}px)` }}>
      <div style={{ position: "absolute", top: 116, left: 0, width: 1080, display: "flex", justifyContent: "center" }}>
        <div style={{ position: "absolute", opacity: 1 - p(t, K.sec60 - 0.15, 0.15, INOUT), transform: `translateY(${-14 * swap}px)` }}>
          <TopPill dark={false} dot={C.gold} pin={1}>HOW A PROPERTY BROKER EXPLAINED</TopPill>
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
      {["1% COMMISSION", "TRAP"].map((s, i) => (
        <div key={s} style={{ position: "absolute", top: 178 + i * 102, left: 0, width: 1080, display: "flex", justifyContent: "center", filter: "drop-shadow(0 5px 10px rgba(150,95,10,0.35))" }}>
          <GoldText text={s} w={860} h={106} size={112} family={BEB} id={`hk${i}`} shine={(t * 0.35) % 1} y={96} spacing={4} />
        </div>
      ))}
    </div>
  );
};

/* ===================================================================== SCENES 4 + 5 — THE DOOR BECOMES THE FUND CARD */
const CARD = { x: 70, y: 450, w: 940, h: 950 };
const BARS = [1, 5, 10, 15, 20].map((y) => ({ y, v: corpus(0.11, y * 12) }));
const cutTime = (i: number) => K.cut + 0.3 + i * 0.62;
const nice = (v: number) => `₹${(Math.round(v / 100) * 100).toLocaleString("en-IN")}`;
/** the broker's sleeve and open palm, now inside the chart */
const Reach: React.FC = () => (
  <svg width={150} height={70} viewBox="0 0 150 70" style={{ display: "block", overflow: "visible" }}>
    <path d="M150,20 L82,24 C76,34 76,46 82,56 L150,62 Z" fill="#6A3850" stroke="#33172A" strokeWidth={3} strokeLinejoin="round" />
    <path d="M88,24 L72,25 C67,34 67,46 72,55 L88,56 Z" fill="#FAFBFD" stroke="#CBD5E1" strokeWidth={2} />
    <path d="M72,28 C58,22 48,24 38,30 C24,30 10,30 6,34 C4,39 10,41 22,41 C12,43 10,48 18,50 C32,54 52,56 72,52 Z" fill="#DDA179" stroke="#9E6645" strokeWidth={2.5} strokeLinejoin="round" />
    <path d="M44,29 C42,18 50,14 54,20 L58,28" fill="#DDA179" stroke="#9E6645" strokeWidth={2.5} strokeLinejoin="round" />
  </svg>
);
const SceneFund: React.FC<{ t: number }> = ({ t }) => {
  const fl = p(t, FLIP, 0.95, INOUT);
  const grow = p(t, FLIP, 0.95, INOUT);
  const a = 180 * fl;
  const front = a < 90;
  const out = p(t, K.small - 0.25, 0.35, INOUT);
  const tilt = 1 - p(t, K.plan - 0.2, 1.0, INOUT);
  const near = hold(t, K.pct - 0.55, K.small - 0.75, 0.8);
  const zoom = 1 + 0.24 * near;
  const x = lerp(DOOR.x, CARD.x, grow);
  const y = lerp(DOOR.y, CARD.y, grow);
  const W = lerp(DOOR.w, CARD.w, grow);
  const H = lerp(DOOR.h, CARD.h, grow);
  const fund = 1 - p(t, K.plan - 0.15, 0.4, INOUT);
  const chart = p(t, K.plan + 0.05, 0.4, INOUT);
  const regU = p(t, K.reg - 0.1, 0.4, INOUT);
  const pulse = 0.5 + 0.5 * Math.sin(t * 5);
  const BASE = 800;
  return (
    <AbsoluteFill style={{ opacity: 1 - out }}>
      <AbsoluteFill style={{ opacity: arc.darkIn(t) }}>
        <DarkBG t={t} beams={0.6 * arc.darkIn(t)} />
        <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse 60% 34% at 92% 6%, rgba(26,75,255,0.26), rgba(26,75,255,0) 70%)" }} />
      </AbsoluteFill>
      <AbsoluteFill style={stageMask}>
        <div style={{ position: "absolute", left: x, top: y, width: W, height: H, transform: `perspective(1700px) scale(${zoom * (1 - 0.14 * Math.sin(fl * Math.PI))}) rotateX(${6 * tilt * fl}deg) rotateY(${(front ? a : a - 180) - 6 * tilt * fl}deg)`, transformOrigin: `${lerp(50, 88, p(t, K.pct - 1, 0.4))}% 62%` }}>
          {front ? (
            <div style={{ position: "absolute", inset: 0, overflow: "hidden", borderRadius: 40 * grow, opacity: p(t, FLIP, 0.2, INOUT), boxShadow: `0 40px 90px rgba(30,15,5,${0.5 * Math.min(1, grow * 5)})` }}><DoorArt /></div>
          ) : (
            <div style={{ position: "absolute", inset: 0, borderRadius: 40, boxSizing: "border-box", ...glassDark(40), background: "linear-gradient(160deg, rgba(20,32,66,0.96), rgba(8,13,32,0.96))", overflow: "hidden" }}>
              <div style={{ position: "absolute", top: -100, left: -300 + ((t * 190) % 1800), width: 150, height: 1300, background: "rgba(255,255,255,0.06)", transform: "skewX(-25deg)", filter: "blur(12px)" }} />
              {/* the fund, as it looks in an app */}
              {fund > 0 && (
                <div style={{ position: "absolute", inset: 0, opacity: fund }}>
                  <div style={{ position: "absolute", left: 60, right: 60, top: 70, display: "flex", alignItems: "center", gap: 28 }}>
                    <div style={{ width: 112, height: 112, borderRadius: 30, background: "linear-gradient(150deg, #2F6BFF, #123BBE)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <svg width={66} height={56} viewBox="0 0 66 56"><path d="M4,50 L22,30 L36,40 L60,8 M42,8 L60,8 L60,26" fill="none" stroke="#fff" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" /></svg>
                    </div>
                    <div>
                      <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 52, color: C.white, letterSpacing: "-0.02em" }}>Equity Growth Fund</div>
                      <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 28, color: C.sub, marginTop: 6 }}>Example fund · Monthly SIP</div>
                    </div>
                  </div>
                  <div style={{ position: "absolute", left: 0, right: 0, top: 262, display: "flex", justifyContent: "center", transform: `scale(${0.7 + 0.3 * sp(t, K.reg - 0.1)})`, opacity: regU }}>
                    <div style={{ padding: "20px 54px 22px", borderRadius: 34, background: "linear-gradient(150deg, #EF4444, #B91C1C)", border: "3px solid #FFB4B4", boxShadow: `0 0 ${40 + 26 * pulse}px rgba(239,68,68,0.6)`, fontFamily: BEB, fontSize: 122, lineHeight: 1, color: "#fff" }}>REGULAR PLAN</div>
                  </div>
                  <svg width={CARD.w} height={280} viewBox="0 0 940 280" style={{ position: "absolute", left: 0, top: 480 }}>
                    <path d="M60,240 C220,226 330,196 470,160 C620,118 720,86 880,24" fill="none" stroke={C.emerald} strokeWidth={9} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p(t, FLIP + 0.8, 1.6, INOUT)} style={{ filter: "drop-shadow(0 0 12px rgba(45,212,191,0.6))" }} />
                  </svg>
                  <div style={{ position: "absolute", left: 60, right: 60, top: 780, height: 108, borderRadius: 28, background: "rgba(248,113,113,0.13)", border: "2px solid rgba(248,113,113,0.6)", display: "flex", alignItems: "center", justifyContent: "center", gap: 20, fontFamily: SANS, fontWeight: 800, fontSize: 36, color: C.white, opacity: p(t, w("game", 8) - 0.1, 0.35, INOUT), transform: `translateY(${24 * (1 - p(t, w("game", 8) - 0.1, 0.45))}px)` }}>
                    Agent commission: <span style={{ color: C.coral }}>~1% every year</span>
                  </div>
                </div>
              )}
              {/* the same card fills with 20 years of SIP */}
              {chart > 0 && (
                <div style={{ position: "absolute", inset: 0, opacity: chart }}>
                  <div style={{ position: "absolute", left: 50, top: 44, opacity: 1 - near, fontFamily: SANS, fontWeight: 800, fontSize: 32, color: C.white }}>Regular plan value</div>
                  <div style={{ position: "absolute", left: 50, top: 90, opacity: 1 - near, fontFamily: SANS, fontWeight: 600, fontSize: 25, color: C.sub }}>Example: ₹10,000 a month at 11% a year</div>
                  <div style={{ position: "absolute", left: 44, right: 44, top: BASE, height: 3, background: "rgba(255,255,255,0.25)" }} />
                  {BARS.map((b, i) => {
                    const g = p(t, K.plan + 0.2 + i * 0.24, 0.9, Easing.bezier(0.3, 0, 0.1, 1));
                    const h = (b.v / BARS[4].v) * 480;
                    const c = cutTime(i);
                    const slide = sp(t, c, { damping: 17, stiffness: 120 });
                    const cut = p(t, c + 0.25, 0.45, INOUT);
                    const L = 50 + i * 172;
                    return (
                      <React.Fragment key={b.y}>
                        <div style={{ position: "absolute", left: L, top: BASE - h * g, width: 144, height: h * g, borderRadius: "16px 16px 0 0", background: "linear-gradient(180deg, #34E0CB, #0E8F82)", boxShadow: "0 0 26px rgba(45,212,191,0.35)" }} />
                        {/* the slice that goes to the agent */}
                        <div style={{ position: "absolute", left: L, top: BASE - h * g - 26 * cut, width: 144, height: 14 * p(t, c + 0.15, 0.2, INOUT), borderRadius: 8, background: C.coral, boxShadow: "0 0 24px rgba(248,113,113,0.8)" }} />
                        <div style={{ position: "absolute", left: L - 14, top: BASE + 14, width: 172, textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: 27, color: C.sub, opacity: p(t, K.plan + 0.2 + i * 0.24, 0.3, INOUT) }}>YEAR {b.y}</div>
                        <div style={{ position: "absolute", left: L - 14, top: BASE + 50, width: 172, textAlign: "center", fontFamily: BEB, fontSize: 40, color: C.emerald, opacity: p(t, K.plan + 0.6 + i * 0.24, 0.3, INOUT) }}>₹{(b.v / 1e5).toFixed(1)}L</div>
                        {slide > 0 && (
                          <div style={{ position: "absolute", left: L - 16, top: BASE - h - 26 - 66 - 30 * cut, width: 176, opacity: Math.min(1, slide * 1.5), transform: `translateX(${(1 - slide) * 90}px)`, textAlign: "center" }}>
                            <div style={{ display: "inline-block", padding: "4px 12px 5px", borderRadius: 14, background: "linear-gradient(150deg, #EF4444, #B91C1C)", fontFamily: BEB, fontSize: 40, lineHeight: 1.05, color: "#fff", whiteSpace: "nowrap", boxShadow: "0 0 22px rgba(239,68,68,0.5)" }}>−{nice(b.v * 0.01)}</div>
                          </div>
                        )}
                        {slide > 0 && (
                          <div style={{ position: "absolute", left: L + 66 + (1 - slide) * 120, top: BASE - h - 44 - 18 * cut, opacity: Math.min(1, slide * 1.5) * (1 - p(t, c + 0.75, 0.35, INOUT)) }}><Reach /></div>
                        )}
                      </React.Fragment>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ===================================================================== SCENE 6 — 1 CRORE vs 87 LAKH */
const G = { x: 56, y: 150, w: 828, h: 400 };
const curve = (rate: number, u: number) => {
  const N = Math.max(2, Math.round(60 * u));
  return Array.from({ length: N + 1 }).map((_, i) => {
    const m = (240 * u * i) / N;
    return [G.x + (G.w * m) / 240, G.y + G.h - (corpus(rate, m) / 1e7) * (G.h - 10)] as const;
  });
};
const toPath = (pts: readonly (readonly [number, number])[]) => pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
const PiP: React.FC<{ t: number }> = ({ t }) => {
  const at = K.lakh87 + 0.15;
  const u = sp(t, at, { damping: 15, stiffness: 140 }) * (1 - p(t, K.word - 0.3, 0.35, INOUT));
  if (u <= 0.001) return null;
  return (
    <div style={{ position: "absolute", left: 128, top: 612, width: 236, height: 236, borderRadius: "50%", overflow: "hidden", transform: `scale(${u})`, border: `6px solid ${mixC([255, 255, 255, 0.45], [248, 113, 113, 1], p(t, at + 0.35, 0.3, INOUT))}`, background: "linear-gradient(180deg, #EAF1FF, #FAF4E6)", boxShadow: "0 0 40px rgba(248,113,113,0.4), 0 18px 40px rgba(0,0,0,0.5)" }}>
      <Person who="nikhil" x={112} y={452} s={0.74} id="nkp" t={t} shadow={false} act={(tt) => {
        const s = p(tt, at + 0.35, 0.3, INOUT);
        const g = gaze(tt, [[0, 0.1, 0], [at + 0.25, 0.8, 0.5]], 0.4);
        return { ...g, blink: s > 0.3 ? 0 : g.blink, brow: 1.5 * s, open: 0.8 * s, mouthW: 9, smile: 0.2 - 0.6 * s, head: -4 * s };
      }} />
    </div>
  );
};
const SceneCurve: React.FC<{ t: number }> = ({ t }) => {
  const r = p(t, K.same - 0.3, 0.5, INOUT);
  const inn = sp(t, K.small - 0.1, { damping: 15, stiffness: 130 });
  const tiny = p(t, K.chhota - 0.1, 0.5, INOUT);
  const term = p(t, K.sip - 0.15, 0.6, INOUT);
  const draw = p(t, K.sip + 0.35, K.crore - K.sip - 0.2, Easing.bezier(0.4, 0, 0.5, 1));
  const A = curve(0.12, Math.max(0.01, draw));
  const B = curve(0.11, Math.max(0.01, draw));
  const gap = p(t, K.lakh87 - 0.2, 0.6, INOUT);
  const dU = p(t, K.crore - 0.15, 0.8, INOUT);
  const rU = p(t, K.lakh87 - 0.15, 0.8, INOUT);
  const eq = sp(t, K.word - 0.05, { damping: 16, stiffness: 130 });
  const loss = p(t, K.lost - 0.2, 0.8, INOUT);
  const soft = p(t, K.wreg - 0.4, 0.5, INOUT) * 0.5;
  const jolt = 4 * Math.sin((t - K.lost) * 48) * bump(t, K.lost + 0.5, 0.3);
  const total = (flat: boolean) => {
    const col = flat ? C.coral : C.emerald;
    const u = flat ? rU : dU;
    const [eA, eB] = flat ? [K.regular - 0.05, 554] : [K.direct - 0.05, 56];
    const q = sp(t, eA, { damping: 16, stiffness: 130 });
    return (
      <div style={{ position: "absolute", left: eB, top: 1120, width: 470, height: 200, borderRadius: 32, boxSizing: "border-box", ...glassDark(32), background: "linear-gradient(165deg, rgba(20,32,66,0.94), rgba(8,13,32,0.96))", border: `2px solid ${col}`, boxShadow: `0 0 30px ${col}55`, opacity: Math.min(1, q * 1.4), transform: `translateY(${(1 - q) * 50}px)`, textAlign: "center" }}>
        <div style={{ marginTop: 22, fontFamily: SANS, fontWeight: 800, fontSize: 28, letterSpacing: "0.06em", color: C.white }}>{flat ? "REGULAR · 11%" : "DIRECT · 12%"}</div>
        <div style={{ display: "flex", justifyContent: "center", alignItems: "baseline", opacity: Math.min(1, u * 4) }}>
          {flat ? <><span style={{ fontFamily: BEB, fontSize: 104, color: col }}>~</span><Slots slots={[8 * u, 7 * u]} commas={[]} size={104} col={col} /></> : <span style={{ fontFamily: BEB, fontSize: 104, lineHeight: "120px", color: col, transform: `scale(${0.8 + 0.2 * u})` }}>~₹1</span>}
          <span style={{ fontFamily: BEB, fontSize: 64, color: col, marginLeft: 14 }}>{flat ? "LAKH" : "CRORE"}</span>
        </div>
      </div>
    );
  };
  return (
    <AbsoluteFill>
      <DarkBG t={t} beams={0.8} />
      <AbsoluteFill style={{ ...stageMask, ...focus(r, 24, 0.3), transform: `scale(${1 - 0.06 * r})` }}>
        {/* "just 1 %" shrinks away … */}
        {term < 1 && (
          <div style={{ position: "absolute", left: 0, top: 640, width: 1080, height: 440, display: "flex", alignItems: "center", justifyContent: "center", opacity: Math.min(1, inn * 1.5) * (1 - term), transform: `scale(${(0.7 + 0.3 * inn) * lerp(1, 0.34, tiny) * (1 + 3 * term)})` }}>
            <div style={{ padding: "10px 70px 20px", borderRadius: 90, ...glassDark(90), border: `4px solid ${C.gold}`, boxShadow: "0 0 60px rgba(245,185,66,0.35)", fontFamily: BEB, fontSize: 330, lineHeight: 1, color: C.gold }}>1%</div>
          </div>
        )}
        {/* … and opens into 20 years */}
        {term > 0 && (
          <div style={{ position: "absolute", left: 70, top: 440, width: 940, height: 650, ...glassDark(36), background: "linear-gradient(160deg, rgba(20,32,66,0.95), rgba(8,13,32,0.96))", overflow: "hidden", opacity: term, transform: `scale(${lerp(0.72, 1, term)})`, ...focus(soft, 8, 0.6) }}>
            <div style={{ position: "absolute", left: 34, top: 32, display: "flex", gap: 12 }}>{["#F87171", "#F5B942", "#2DD4BF"].map((c) => <div key={c} style={{ width: 18, height: 18, borderRadius: 9, background: c }} />)}</div>
            <div style={{ position: "absolute", left: 0, right: 0, top: 24, textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: 27, color: C.white }}>Same fund, two plans</div>
            <svg width={940} height={650} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
              {[0.25, 0.5, 0.75, 1].map((g) => <path key={g} d={`M${G.x},${G.y + G.h - g * (G.h - 10)} H${G.x + G.w}`} stroke="rgba(255,255,255,0.09)" strokeWidth={2} />)}
              <path d={`M${G.x},${G.y + G.h} H${G.x + G.w}`} stroke="rgba(255,255,255,0.3)" strokeWidth={3} />
              <path d={`${toPath(A)} ${toPath([...B].reverse()).replace("M", "L")} Z`} fill={C.coral} opacity={0.12 + 0.4 * gap} />
              <path d={toPath(B)} fill="none" stroke={C.coral} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" style={{ filter: "drop-shadow(0 0 10px rgba(248,113,113,0.7))" }} />
              <path d={toPath(A)} fill="none" stroke={C.emerald} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" style={{ filter: "drop-shadow(0 0 12px rgba(45,212,191,0.7))" }} />
              {[[A, C.emerald], [B, C.coral]].map(([pts, c], i) => {
                const e = (pts as typeof A)[(pts as typeof A).length - 1];
                return <circle key={i} cx={e[0]} cy={e[1]} r={13} fill="#fff" stroke={c as string} strokeWidth={7} />;
              })}
              {[0, 5, 10, 15, 20].map((y) => <text key={y} x={G.x + (G.w * y) / 20} y={G.y + G.h + 38} textAnchor="middle" style={{ fontFamily: SANS, fontWeight: 800, fontSize: 24 }} fill={C.sub}>{y === 0 ? "START" : `${y} YRS`}</text>)}
            </svg>
            <div style={{ position: "absolute", left: 540, top: 118, opacity: gap, transform: `translateX(${(1 - gap) * -30}px)` }}><Pill col={C.crimson} solid style={{ fontSize: 26, padding: "9px 20px" }}>COMMISSION GAP →</Pill></div>
            <div style={{ position: "absolute", left: 0, right: 0, top: 606, textAlign: "center", fontFamily: SANS, fontWeight: 600, fontSize: 22, color: C.sub }}>Example returns, not guaranteed</div>
          </div>
        )}
        {eq < 0.999 && <div style={{ opacity: 1 - Math.min(1, eq * 1.4) }}>{total(false)}{total(true)}</div>}
        <PiP t={t} />
        {eq > 0 && (
          <div style={{ position: "absolute", left: 56 + jolt, top: 1000, width: 968, height: 390, borderRadius: 40, boxSizing: "border-box", background: "linear-gradient(150deg, rgba(80,14,20,0.98), rgba(34,6,14,0.98))", border: `3px solid ${C.crimson}`, boxShadow: "0 0 60px rgba(239,68,68,0.45)", opacity: Math.min(1, eq * 1.5), transform: `translateY(${(1 - eq) * 90}px)`, display: "flex", flexDirection: "column", alignItems: "center" }}>
            <div style={{ marginTop: 26, display: "flex", alignItems: "center", gap: 22, fontFamily: BEB, fontSize: 60, lineHeight: 1 }}>
              <span style={{ color: C.emerald }}>₹1 CRORE</span><span style={{ color: C.white }}>−</span><span style={{ color: C.coral }}>₹87 LAKH</span>
            </div>
            <div style={{ position: "relative", height: 178, width: 900, marginTop: 8 }}>
              <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", opacity: 1 - Math.min(1, loss * 2.5) }}>
                <div style={{ transform: `scale(${0.8 + 0.2 * sp(t, K.wreg - 0.1)})`, opacity: p(t, K.wreg - 0.1, 0.25, INOUT), fontFamily: BEB, fontSize: 130, color: C.gold }}>"REGULAR"</div>
              </div>
              <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", opacity: Math.min(1, Math.max(0, loss * 2.5 - 0.8)) }}>
                <span style={{ fontFamily: BEB, fontSize: 160, color: C.gold }}>~</span>
                <Slots slots={[1 * loss, 3 * loss]} commas={[]} size={160} col={C.gold} />
                <span style={{ fontFamily: BEB, fontSize: 160, color: C.gold, marginLeft: 24 }}>LAKH</span>
              </div>
            </div>
            <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 38, color: C.white, opacity: p(t, w("lost", 6) - 0.15, 0.35, INOUT) }}>gone in commission</div>
          </div>
        )}
      </AbsoluteFill>
      <Whisper t={t} />
    </AbsoluteFill>
  );
};

/* ===================================================================== SCENE 7 — THE SIMPLE TRUTH */
const Coin: React.FC<{ x: number; label: string; u: number; t: number; id: string }> = ({ x, label, u, t, id }) => (
  <g transform={`translate(${x},${6 * Math.sin(t * 1.2 + x)}) scale(${u})`}>
    <defs>
      <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#FFE7A3" />
        <stop offset="0.5" stopColor={C.gold} />
        <stop offset="1" stopColor="#A9741A" />
      </linearGradient>
    </defs>
    <circle r={104} fill={`url(#${id})`} stroke="#FFF3CF" strokeWidth={5} />
    <circle r={84} fill="none" stroke="#8A5C10" strokeWidth={3} opacity={0.6} />
    <text y={-8} textAnchor="middle" fontFamily="BEB" fontSize={44} fill="#3A2404">SAME</text>
    <text y={34} textAnchor="middle" fontFamily="BEB" fontSize={44} fill="#3A2404">{label}</text>
  </g>
);
const Whisper: React.FC<{ t: number }> = ({ t }) => {
  const u = p(t, K.same - 0.15, 0.4, INOUT);
  if (u <= 0) return null;
  const cut = p(t, K.comm2 - 0.2, 0.5, INOUT);
  const bite = p(t, K.khaa - 0.3, 0.7, INOUT);
  const l1 = p(t, K.same + 0.15, 0.5);
  const l2 = p(t, K.comm2 - 0.2, 0.5);
  return (
    <AbsoluteFill style={{ opacity: u }}>
      <div style={{ position: "absolute", left: 140, top: 380, width: 800, height: 1000, background: "linear-gradient(180deg, rgba(255,240,200,0.16), rgba(255,240,200,0))", clipPath: "polygon(42% 0, 58% 0, 100% 100%, 0 100%)", filter: "blur(18px)" }} />
      <div style={{ position: "absolute", inset: 0, transform: `scale(${0.97 + 0.05 * p(t, K.same, WIPE - K.same, INOUT)})`, transformOrigin: "540px 900px" }}>
        <svg width={700} height={300} viewBox="-350 -150 700 300" style={{ position: "absolute", left: 190, top: 500, overflow: "visible" }}>
          <path d="M-60,0 H60" stroke={C.gold} strokeWidth={16} opacity={sp(t, K.mgr) * (1 - cut)} />
          <Coin x={-168 + 0 * cut} label="FUND" u={sp(t, K.same)} t={t} id="cn1" />
          <Coin x={168} label="MANAGER" u={sp(t, K.mgr - 0.05)} t={t} id="cn2" />
          {/* the middleman between them */}
          <g opacity={cut} transform={`scale(${lerp(0.5, 1, cut) * (1 + 0.1 * bite)})`}>
            <circle r={62} fill="#3B0A10" stroke={C.crimson} strokeWidth={8} style={{ filter: "drop-shadow(0 0 18px rgba(239,68,68,0.8))" }} />
            <text y={22} textAnchor="middle" fontFamily="BEB" fontSize={62} fill="#FFB4B4">1%</text>
          </g>
        </svg>
        <div style={{ position: "absolute", left: 40, width: 1000, top: 890, textAlign: "center", fontFamily: SANS, fontWeight: 800, letterSpacing: "-0.02em" }}>
          <div style={{ fontSize: 58, color: C.white, opacity: l1, transform: `translateY(${(1 - l1) * 26}px)` }}>Nothing else is different.</div>
          <div style={{ fontSize: 70, lineHeight: 1.15, marginTop: 22, color: C.coral, opacity: l2, transform: `translateY(${(1 - l2) * 26}px)`, textShadow: "0 0 34px rgba(248,113,113,0.4)" }}>Commission eats<br />your profit.</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ===================================================================== SCENE 8 — CHECK, GUIDE, FOLLOW */
const BAN = { x: 110, y: 740, w: 860, h: 290 };
const R = 180;
const SceneOutro: React.FC<{ t: number }> = ({ t }) => {
  const inn = sp(t, K.check - 0.02, { damping: 16, stiffness: 130 });
  const scan = p(t, K.name - 0.1, K.dir - 0.35 - K.name + 0.1, INOUT);
  const lx = lerp(lerp(-220, 340, p(t, K.check + 0.15, 0.75, INOUT)), 760, scan);
  const ly = BAN.y + 178 - 10 * Math.sin(scan * Math.PI);
  const lens = p(t, K.check + 0.1, 0.3, INOUT) * (1 - p(t, K.dir - 0.32, 0.25, INOUT));
  const a = 180 * p(t, K.dir - 0.22, 0.55, INOUT);
  const out = p(t, K.guide - 0.25, 0.35, INOUT);
  const bookU = sp(t, K.guide - 0.02, { damping: 14, stiffness: 115 });
  const fy = 14 * Math.sin(t * 1.6);
  const r = rack(t, [[K.cta - 0.05, 99]]);
  const card = (big: string, col: string, bg: string, border: string, ok = false) => (
    <div style={{ position: "absolute", left: BAN.x, top: BAN.y, width: BAN.w, height: BAN.h, boxSizing: "border-box", borderRadius: 44, background: bg, border: `4px solid ${border}`, boxShadow: "0 26px 60px rgba(30,50,110,0.2)", textAlign: "center", whiteSpace: "nowrap" }}>
      <div style={{ marginTop: 34, fontFamily: SANS, fontWeight: 800, fontSize: 38, color: ok ? "#D7FFF8" : "#64748B" }}>My Equity Fund</div>
      <div style={{ fontFamily: BEB, fontSize: ok ? 144 : 168, lineHeight: ok ? 1.2 : 1.02, color: col }}>{big}</div>
    </div>
  );
  return (
    <AbsoluteFill style={arc.wipeMask(t)}>
      <WarmBG t={t} />
      <Floor t={t} op={p(t, K.check, 0.6)} />
      {out < 1 && (
        <AbsoluteFill style={{ ...stageMask, opacity: (1 - out) * Math.min(1, inn * 1.4), transform: `translateY(${(1 - inn) * 60 - 40 * out}px)` }}>
          <div style={{ position: "absolute", inset: 0, transform: `perspective(1600px) rotateX(${a < 90 ? a : a - 180}deg)`, transformOrigin: `540px ${BAN.y + BAN.h / 2}px` }}>
            {a < 90 ? card("REGULAR PLAN", C.ink, "linear-gradient(150deg, #FFFFFF, #F1F5FF)", "#fff") : card("DIRECT PLAN ✓", "#fff", "linear-gradient(150deg, #12A594, #0B7F72)", "#8FF3E4", true)}
          </div>
          {lens > 0 && (
            <div style={{ position: "absolute", inset: 0, opacity: lens }}>
              <AbsoluteFill style={{ clipPath: `circle(${R}px at ${lx}px ${ly}px)` }}>
                <div style={{ position: "absolute", inset: 0, background: "#FFF5F5" }} />
                <div style={{ position: "absolute", left: lx - R, top: ly - 104, width: 2 * R, textAlign: "center", color: C.crimson }}>
                  <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 27 }}>HIDDEN FEE</div>
                  <div style={{ fontFamily: BEB, fontSize: 112, lineHeight: 1 }}>~1%</div>
                  <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 30 }}>EVERY YEAR</div>
                </div>
              </AbsoluteFill>
              <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
                <g transform={`translate(${lx},${ly})`}>
                  <path d={`M${R * 0.74},${R * 0.74} L${R * 1.4},${R * 1.4}`} stroke="#1E293B" strokeWidth={44} strokeLinecap="round" />
                  <circle r={R} fill="rgba(255,255,255,0.05)" stroke="#1E293B" strokeWidth={20} />
                  <circle r={R - 12} fill="none" stroke="rgba(255,255,255,0.6)" strokeWidth={3} />
                  <path d={`M${-R * 0.62},${-R * 0.42} A${R * 0.75},${R * 0.75} 0 0 1 ${-R * 0.1},${-R * 0.74}`} fill="none" stroke="#fff" strokeWidth={13} strokeLinecap="round" opacity={0.75} />
                </g>
              </svg>
            </div>
          )}
        </AbsoluteFill>
      )}
      <AbsoluteFill style={{ ...stageMask, ...focus(r, 8, 0.9) }}>
        {bookU > 0 && (
          <>
            <div style={{ position: "absolute", left: 360, top: 470 + fy + (1 - bookU) * 300, opacity: Math.min(1, bookU * 1.5), transform: `scale(${0.85 + 0.15 * bookU})` }}>
              <Book t={t} l1="SMART SIP" l2="GUIDE" sub="DIRECT VS REGULAR" />
            </div>
            <div style={{ position: "absolute", left: 370, top: 1000, width: 340, height: 40, borderRadius: "50%", background: "radial-gradient(ellipse, rgba(20,30,70,0.28), rgba(20,30,70,0) 70%)", transform: `scale(${1 - fy / 80})`, opacity: Math.min(1, bookU) }} />
          </>
        )}
        <CommentBar t={t} at={K.comment - 0.3} typeAt={K.kw - 0.3} keyword="DIRECT" out={K.cta + 0.05} />
      </AbsoluteFill>
      <ProfileCard t={t} at={K.cta + 0.1} click={CLICK} />
      <Sparkles t={t} at={CLICK + 0.05} cx={559} cy={1348} />
    </AbsoluteFill>
  );
};

/* ===================================================================== EDIT */
const SCENES: Scene[] = [
  [0, FLIP + 0.75, ScenePorch, 0.3],
  [FLIP, K.small + 0.15, SceneFund, 0.01],
  [K.small - 0.25, WIPE + 0.8, SceneCurve, 0.3],
  [WIPE, 999, SceneOutro, 0.01],
];
const BLUE = C.blue;
const TOPS: Top[] = [
  { a: K.deal, b: K.years - 0.3, pill: "BUYING A HOME", dot: C.gold, l1: "ONE DEAL,", l2: "ONE COMMISSION", c2: C.teal, dark: false },
  { a: K.years, b: K.again - 0.3, pill: "BUT IMAGINE THIS", dot: C.coral, l1: "THE SAME BROKER,", l2: "EVERY YEAR", c2: C.crimson, dark: false },
  { a: K.again, b: K.door - 0.3, pill: "20 YEARS LATER", dot: C.coral, l1: "STILL ASKING", l2: "FOR HIS CUT", c2: C.crimson, dark: false },
  { a: K.door, b: K.reply - 0.3, pill: "WHAT WOULD YOU DO?", dot: BLUE, l1: "LAUGH AND", l2: "SHUT THE DOOR", c2: BLUE, dark: false },
  { a: K.reply, b: K.game - 0.3, pill: "FAIR QUESTION", dot: BLUE, l1: "ONE JOB,", l2: "ONE PAYMENT", c2: BLUE, dark: false },
  { a: K.game + 0.4, b: K.plan - 0.3, pill: "THE HIDDEN REALITY", dot: C.coral, l1: "REGULAR MUTUAL", l2: "FUND TRAP", c2: C.gold, dark: true },
  { a: K.plan, b: K.cut - 0.3, pill: "1 • YOUR WEALTH GROWS", dot: C.emerald, l1: "BOUGHT FROM A", l2: "BANK OR AGENT", c2: C.emerald, dark: true },
  { a: K.cut, b: K.small - 0.3, pill: "2 • SO DOES THEIR CUT", dot: C.coral, l1: "1% TAKEN", l2: "EVERY SINGLE YEAR", c2: C.coral, dark: true },
  { a: K.small, b: K.sip - 0.3, pill: "THE ILLUSION", dot: C.gold, l1: "SOUNDS TINY,", l2: "RIGHT?", c2: C.gold, dark: true },
  { a: K.sip, b: K.word - 0.3, pill: "₹10,000/MONTH SIP • 20 YEARS", dot: C.emerald, l1: "NOW LET IT", l2: "COMPOUND", c2: C.emerald, dark: true },
  { a: K.word, b: K.same - 0.3, pill: "THE REAL COST", dot: C.coral, l1: "ONE WORD", l2: "COST YOU THIS", c2: C.coral, dark: true },
  { a: K.same, b: WIPE - 0.1, pill: "THE SIMPLE TRUTH", dot: C.gold, l1: "", dark: true },
  { a: K.check + 0.2, b: K.guide - 0.3, pill: "DO THIS TODAY", dot: C.teal, l1: "CHECK YOUR", l2: "FUND'S NAME", c2: C.teal, dark: false },
  { a: K.guide, b: K.cta - 0.3, pill: "FREE GUIDE", dot: C.gold, l1: "INVEST SMART,", l2: "KEEP MORE", c2: BLUE, dark: false },
  { a: K.cta, b: 999, pill: "FOLLOW FOR MORE", dot: BLUE, l1: "MORE MONEY", l2: "TRUTHS AHEAD", c2: BLUE, dark: false },
];
const steps = (pl: WalkPlan, vol: number): Sfx[] => Array.from({ length: pl.steps }).map((_, k) => [pl.t0 + ((k + 0.95) / pl.steps) * (pl.t1 - pl.t0), "thump", vol, 0.4] as Sfx);
const SFX: Sfx[] = [
  [0.02, "whoosh", 0.35],
  [0.15, "impact", 0.35],
  ...steps(IN1, 0.15),
  [K.broker - 0.1, "chime", 0.3],
  [K.sec60 - 0.15, "tick", 0.45],
  [SWAP, "ding", 0.3],
  [K.comm + 0.1, "pop", 0.35],
  [K.khatam, "stamp", 0.25],
  ...steps(OUT1, 0.13),
  [N2.t1 + 0.5, "lowhit", 0.25],
  ...steps(IN2, 0.15),
  ...KNOCKS.map((k) => [k, "thump", 0.55, 0.9] as Sfx),
  ...YEARS.slice(1).map(([, a]) => [a, "whoosh", 0.18] as Sfx),
  [KNOCKS[5] + 0.1, "cash", 0.3],
  [OPEN2, "whoosh2", 0.2],
  [K.ghar2 - 0.1, "pop", 0.3],
  [K.one, "buzz", 0.25],
  [K.kaam - 0.2, "pop", 0.35],
  [SLAM + 0.05, "whoosh2", 0.4],
  [SLAM + 0.42, "impact", 0.55],
  [FLIP + 0.1, "whoosh2", 0.45],
  [FLIP + 0.4, "subdrop", 0.5],
  [K.reg - 0.05, "stamp", 0.45],
  [w("game", 8), "lowhit", 0.25],
  ...BARS.map((_, i) => [K.plan + 0.25 + i * 0.24, "pop", 0.2] as Sfx),
  ...BARS.map((_, i) => [cutTime(i) + 0.2, "tick", 0.35 + i * 0.04] as Sfx),
  [K.pct, "alarm", 0.16],
  [K.small - 0.1, "pop", 0.35],
  [K.chhota, "whoosh", 0.2],
  [K.sip - 0.1, "whoosh2", 0.35],
  [K.sip + 0.4, "riser", 0.22],
  [K.crore, "ding", 0.45],
  ...ticks(K.lakh87 - 0.15, 0.8, 7, 0.3),
  [K.lakh87 + 0.5, "lowhit", 0.45],
  [K.word, "whoosh", 0.3],
  [K.wreg - 0.05, "stamp", 0.4],
  ...ticks(K.lost - 0.2, 0.8, 5, 0.3),
  [K.lost + 0.5, "impact", 0.5],
  [K.same - 0.2, "subdrop", 0.5],
  [K.comm2 - 0.1, "lowhit", 0.35],
  [WIPE, "whoosh", 0.45],
  [WIPE + 0.1, "swell", 0.3],
  [K.check + 0.3, "whoosh", 0.18],
  [K.dir - 0.15, "whoosh2", 0.3],
  [K.dir + 0.2, "ding", 0.4],
  [K.guide - 0.05, "powerup", 0.32],
  [K.comment - 0.3, "pop", 0.35],
  ...Array.from({ length: 6 }).map((_, i) => [K.kw - 0.25 + i * 0.1, "key", 0.32] as Sfx),
  [K.kw + 0.4, "ding", 0.35],
  [K.cta + 0.05, "whoosh2", 0.35],
  [CLICK, "click", 0.6],
  [CLICK + 0.1, "bell", 0.45],
];

export const BrokerTrapReel = makeStoryReel({ timeline: tl as Timeline, scenes: SCENES, tops: TOPS, sfx: SFX, sfxVolume: 0.65, uiDark: arc.uiDark, vo: "broker-trap/vo.mp3", music: "broker-trap/music.wav", dip: [K.same - 0.1, WIPE], hook: Hook });
