import React from "react";
import { AbsoluteFill, Easing } from "remotion";
import tl from "../timelines/guard-uncle.json";
import { Book, Leaves, Shafts } from "../flatrate/FlatRateReel";
import { BEB, Bubble, bump, C, CommentBar, DarkBG, DEV, Floor, focus, glassDark, GoldText, INOUT, lerp, lightArc, makeStoryReel, mixC, p, ProfileCard, rack, SANS, Scene, Sfx, Slots, sp, Sparkles, stageMask, talkOpen, ticks, Timeline, Top, TopPill, WarmBG, wordClock } from "../storykit/kit";
import { Acting, gaze, glide, hold, Person, toChar, WalkPlan } from "../storykit/rig";

/*
 * "Term insurance vs money-back / endowment — the security guard who is asked to double your money" — @niks.finance, 9:16, 60 fps,
 * cut to the Viraj v3 voice.
 *
 * NUMBERS (worked example from the voice, labelled as an example on screen). ₹1,00,000 a year for 20 years, two ways:
 *   mixed policy  ₹10 lakh life cover, about ₹36 lakh back   (≈ 5.4 % a year, premiums paid at the start of each year)
 *   split         ₹15,000 term premium → ₹1 crore cover (premium depends on age and health)
 *                 ₹85,000 a year into SIP at 12 % → ₹70.8 lakh paid monthly (₹68.6 lakh paid once a year), "about 70"
 */
const clock = wordClock(tl as Timeline);
const { w, st, talking } = clock;
export const GUARD_UNCLE_SEC = clock.sec;
/** value of the ₹85,000-a-year SIP after m months */
const sip = (m: number) => (85000 / 12) * (((1.01 ** m) - 1) / 0.01) * 1.01;

const K = {
  guard: w("hook1", 7),
  uncle: w("hook1", 9),
  sec60: w("hook2", 2),
  hire: st("hire"),
  ghar: w("hire", 2),
  sur: w("hire", 4),
  ask: st("ask"),
  unc: w("ask", 2),
  pehra: w("ask", 4),
  double: st("double"),
  paisa: w("double", 4),
  dbl: w("double", 6),
  laugh: st("laugh"),
  hans: w("laugh", 1),
  either: st("either"),
  pehra2: w("either", 6),
  dhandha: w("either", 9),
  both: st("both"),
  saath: w("both", 2),
  naGhar: w("both", 6),
  naPaisa: w("both", 9),
  truth: st("truth"),
  wahin: w("truth", 1),
  mistake: st("mistake"),
  mb: w("mistake", 3),
  endow: w("mistake", 5),
  ins: st("mix"),
  inv: w("mix", 2),
  mix: w("mix", 4),
  karke: w("mix", 5),
  pay: st("pay"),
  lakh1: w("pay", 5),
  cover: st("cover10"),
  ten: w("cover10", 5),
  ret: st("ret36"),
  l36: w("ret36", 8),
  split: st("split"),
  alag: w("split", 4),
  term: st("term"),
  k15: w("term", 1),
  cr: w("term", 4),
  sip: st("sip"),
  k85: w("sip", 2),
  ret70: st("ret70"),
  l70: w("ret70", 8),
  same: st("same"),
  one: w("same", 2),
  x10: st("ten"),
  x2: w("ten", 5),
  rule: st("rule"),
  inv2: w("rule", 6),
  never: st("never"),
  guide: st("guide"),
  comment: st("comment"),
  kw: w("comment", 2),
  cta: st("cta"),
  follow: w("cta", 2),
};
const FLIP = K.wahin + 0.02;
const WIPE = K.never - 0.2;
const CLICK = K.follow + 0.75;
const arc = lightArc(FLIP + 0.12, WIPE);

/* ===================================================================== STAGING (world px) */
const GROUND = 1405;
const S = 1.1;
const GX = 740; // guard
const NX = 350; // Nikhil
export const G_IN: WalkPlan = { x0: 1240, x1: GX, t0: 0.05, t1: 2.25, steps: 5, ramp: 0.55 };
export const N_IN: WalkPlan = { x0: 236, x1: NX, t0: 0.9, t1: 2.0, steps: 2, ramp: 0.45 };
export const BAG_H = 122; // character units: sack from the ground to its neck
const HOLD = [564, 1055] as const; // world: the guard's palm under the sack
const SWAP = K.unc + 0.66; // the sack changes hands
const SWAP2 = K.paisa + 0.12; // the ledger lands on top
const DROP = K.laugh + 0.02; // he gives up and lets go
const LAND = DROP + 0.42;
const FUSE = K.naPaisa + 0.55; // both broken icons fly together

/** how hard he is wobbling, 0..1 */
const amp = (t: number) => 0.45 * hold(t, SWAP + 0.35, SWAP2 - 0.45, 0.4) + hold(t, SWAP2 + 0.05, DROP - 0.05, 0.4);
const wob = (t: number) => Math.sin((t - SWAP) * 5.6) * amp(t);

/* ===================================================================== PROPS */
/** sack: origin = bottom centre, y up is negative */
export const Sack: React.FC<{ squash?: number }> = ({ squash = 0 }) => (
  <g transform={`scale(${1 + 0.16 * squash},${1 - 0.16 * squash})`}>
    <path d="M-44,0 C-62,-10 -62,-52 -42,-76 C-32,-88 -20,-92 -14,-98 L14,-98 C20,-92 32,-88 42,-76 C62,-52 62,-10 44,0 C20,5 -20,5 -44,0 Z" fill="#3E9B6A" stroke="#1F6242" strokeWidth={3} strokeLinejoin="round" />
    <path d="M-14,-98 C-24,-108 -26,-120 -18,-124 C-8,-118 8,-118 18,-124 C26,-120 24,-108 14,-98 Z" fill="#57B886" stroke="#1F6242" strokeWidth={3} strokeLinejoin="round" />
    <path d="M-17,-98 C-6,-93 6,-93 17,-98" fill="none" stroke="#E5B24C" strokeWidth={6} strokeLinecap="round" />
    <path d="M-40,-66 C-50,-46 -50,-24 -42,-12" fill="none" stroke="#8FE0B4" strokeWidth={4} strokeLinecap="round" opacity={0.7} />
    <circle cx={0} cy={-44} r={27} fill="#F5C95F" stroke="#9A6A17" strokeWidth={3} />
    <text x={0} y={-30} textAnchor="middle" style={{ fontFamily: BEB, fontSize: 40 }} fill="#5E3C08">₹</text>
  </g>
);
/** the "2X" stock ledger: origin = centre */
export const Ledger: React.FC<{ flap?: number }> = ({ flap = 0 }) => (
  <g>
    <path d={`M-48,-33 L48,-33 L48,${30 + 3 * flap} C16,${38 - 5 * flap} -16,${24 + 5 * flap} -48,${32 - 3 * flap} Z`} fill="#FFFDF5" stroke="#8A6B3C" strokeWidth={3} strokeLinejoin="round" />
    <path d="M-48,-33 H48 V-20 H-48 Z" fill="#3B82F6" />
    <text x={-22} y={18} textAnchor="middle" style={{ fontFamily: BEB, fontSize: 40 }} fill="#1F2937">2X</text>
    <path d="M4,18 L16,6 L24,12 L40,-10 M28,-10 L40,-10 L40,2" fill="none" stroke="#12A06A" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
  </g>
);
export const LATHI_H = 252;
/** teak stick: origin = the hand */
export const Lathi: React.FC = () => (
  <g>
    <path d={`M-6,-150 L-7,${LATHI_H - 10} L7,${LATHI_H - 10} L6,-150 Z`} fill="#A9672F" stroke="#5E3213" strokeWidth={2.5} strokeLinejoin="round" />
    <path d={`M-2,-140 L-2,${LATHI_H - 20}`} stroke="#D79A5B" strokeWidth={2.5} />
    <path d="M-8,-154 C-8,-164 8,-164 8,-154 L8,-138 L-8,-138 Z" fill="#E5B24C" stroke="#8F6414" strokeWidth={2} />
    <path d={`M-8,${LATHI_H - 16} L8,${LATHI_H - 16} L7,${LATHI_H} L-7,${LATHI_H} Z`} fill="#4B5563" stroke="#1F2937" strokeWidth={2} />
    {[-96, -40, 60, 130, 196].map((y) => <path key={y} d={`M-6,${y} H6`} stroke="#5E3213" strokeWidth={2} opacity={0.6} />)}
  </g>
);
const CRACK = "M4,-66 L-12,-34 L10,-12 L-8,16 L8,36 L-2,66";
const Cross: React.FC<{ u: number }> = ({ u }) =>
  u > 0 ? (
    <g transform={`scale(${1.5 - 0.5 * u})`} opacity={Math.min(1, u * 1.6)}>
      <path d="M-40,-40 L40,40 M40,-40 L-40,40" stroke="#fff" strokeWidth={26} strokeLinecap="round" />
      <path d="M-40,-40 L40,40 M40,-40 L-40,40" stroke={C.crimson} strokeWidth={16} strokeLinecap="round" />
    </g>
  ) : null;
/** faceted shield, about 130 x 150, origin = centre */
const Shield: React.FC<{ id: string; tone?: "blue" | "emerald" | "coral" | "gold"; crack?: number; mark?: React.ReactNode }> = ({ id, tone = "blue", crack = 0, mark }) => {
  const [a, b, d, rim] = { blue: ["#7DB4FF", "#2563EB", "#1B45A8", "#DCEBFF"], emerald: ["#7FF3DF", "#17B3A0", "#0B7468", "#D6FFF7"], coral: ["#F7A3A3", "#C94F54", "#7E2A31", "#FFD9D9"], gold: ["#FFE9A8", "#E5B24C", "#A9741A", "#FFF6DA"] }[tone];
  const O = "M0,-76 C22,-62 44,-56 64,-55 C68,0 48,48 0,76 C-48,48 -68,0 -64,-55 C-44,-56 -22,-62 0,-76 Z";
  return (
    <g>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={a} /><stop offset="1" stopColor={b} /></linearGradient>
      </defs>
      <path d={O} fill={`url(#${id})`} stroke={d} strokeWidth={5} strokeLinejoin="round" />
      <path d="M0,-76 C22,-62 44,-56 64,-55 C68,0 48,48 0,76 Z" fill={d} opacity={0.35} />
      <path d="M0,-60 C18,-49 36,-44 51,-43 C54,0 38,38 0,60 C-38,38 -54,0 -51,-43 C-36,-44 -18,-49 0,-60 Z" fill="none" stroke={rim} strokeWidth={3} opacity={0.75} />
      {mark ?? <path d="M-24,0 L-7,18 L27,-20" fill="none" stroke="#fff" strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" />}
      {crack > 0 && <path d={CRACK} fill="none" stroke="#2B0B0E" strokeWidth={6} strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - crack} />}
    </g>
  );
};
/** three-high stack of gold coins, origin = centre */
const Coins: React.FC<{ id: string; crack?: number; grow?: number }> = ({ id, crack = 0, grow = 1 }) => (
  <g>
    <defs>
      <linearGradient id={id} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FFE9A8" /><stop offset="0.5" stopColor={C.gold} /><stop offset="1" stopColor="#A9741A" /></linearGradient>
    </defs>
    {[0, 1, 2, 3].map((i) => {
      const y = 48 - i * 25 * grow;
      return (
        <g key={i}>
          <path d={`M-56,${y} C-56,${y + 28} 56,${y + 28} 56,${y} L56,${y - 18} L-56,${y - 18} Z`} fill={`url(#${id})`} stroke="#8A5C10" strokeWidth={3} />
          <ellipse cx={0} cy={y - 18} rx={56} ry={19} fill="#FFE08A" stroke="#8A5C10" strokeWidth={3} />
        </g>
      );
    })}
    <text textAnchor="middle" transform={`translate(0,${39 - 75 * grow}) scale(1,0.55)`} style={{ fontFamily: BEB, fontSize: 48 }} fill="#7A4F0A">₹</text>
    {crack > 0 && <path d="M6,-48 L-12,-22 L12,-2 L-8,20 L10,40 L0,64" fill="none" stroke="#2B0B0E" strokeWidth={6} strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - crack} />}
  </g>
);

/* ===================================================================== ACTING */
const bagRot = (t: number) => 9 * wob(t);
const tower = (t: number, ledger: boolean) => (
  <g transform={`rotate(${bagRot(t)})`}>
    <Sack />
    {ledger && <g transform={`translate(${-10 * wob(t - 0.1)},${-BAG_H - 33}) rotate(${-15 * wob(t - 0.14)})`}><Ledger flap={Math.sin(t * 13) * amp(t)} /></g>}
  </g>
);
export const guardAct = (t: number): Acting => {
  const [hx, hy] = toChar(HOLD[0], HOLD[1], GX, GROUND, S);
  const path = glide([
    [0, -90, -250],
    [K.guard - 0.1, -62, -520], // half salute
    [K.uncle + 0.62, -90, -250],
    [SWAP - 0.76, hx, hy], // palm under the sack
    [DROP + 0.02, -112, -300],
    [K.hans - 0.46, -66, -545], // straightens the cap
    [K.hans + 0.28, -46, -292], // hand on the belly while he laughs
    [K.either + 0.1, -96, -262],
    [K.dhandha - 0.32, -158, -338], // "ya dhandha": palm out
    [K.both + 0.1, -128, -330],
    [K.naGhar - 0.5, -118, -352], // "na… na…": the waving palm
    [K.truth - 0.2, -92, -256],
  ], 0.74);
  // hand moves between hip and cap swing out to the side: a straight line would run through the shoulder and whip the elbow round
  const bow = (a: number) => Math.sin(Math.PI * p(t, a, 0.7, INOUT)) ** 2;
  const [px, y0] = path(t);
  const x0 = px - 78 * (bow(K.guard - 0.1) + bow(K.uncle + 0.62) + bow(K.hans - 0.46) + bow(K.hans + 0.28));
  const no = hold(t, K.naGhar - 0.2, K.naPaisa + 0.55, 0.3);
  const wave = no * Math.sin((t - K.naGhar) * 11);
  const W = wob(t);
  const A = amp(t);
  const carry = 1 - p(t, G_IN.t1 - 0.45, 0.35, INOUT);
  const tapAt = (a: number) => Math.sin(Math.PI * Math.min(1, Math.max(0, (t - a + 0.2) / 0.3))) ** 2;
  const lift = 13 * carry * p(t, G_IN.t0, 0.3, INOUT) + 26 * (tapAt(K.sur) + tapAt(K.sur + 0.42) + tapAt(K.pehra2) + tapAt(K.pehra2 + 0.42)) + 9 * A * Math.abs(Math.sin((t - SWAP) * 5.6));
  const g = gaze(t, [
    [0, -0.7, 0], [K.guard - 0.35, 0, 0], [K.uncle + 0.7, -0.6, 0], [K.sec60 - 0.1, 0, 0], [K.hire + 0.1, -0.75, 0], [K.sur - 0.1, 0, -0.1], [K.ask, -0.75, 0], [SWAP - 0.5, -0.7, 0.5],
    [SWAP + 0.75, 0.75, 0.1], [SWAP + 1.35, -0.8, 0.1], [SWAP2 - 0.5, -0.8, -0.1], [SWAP2 + 0.45, 0.7, 0], [SWAP2 + 0.95, -0.8, 0], [DROP + 0.1, -0.5, 0.7], [K.hans - 0.35, -0.3, 0], [K.either, -0.75, 0], [K.pehra2 - 0.1, 0.35, -0.15], [K.dhandha - 0.15, -0.65, 0.1], [K.both, -0.75, 0],
  ], 0.7);
  const jolly = hold(t, K.hans - 0.1, K.either - 0.1, 0.35);
  const bounce = jolly * Math.sin((t - K.hans + 0.1) * 12.5) ** 2;
  const speak = talkOpen(t, talking(t, ["either", "both"]));
  const worry = p(t, SWAP + 0.3, 0.4, INOUT) * (1 - p(t, DROP + 0.05, 0.4, INOUT));
  const firm = hold(t, K.both, K.truth - 0.2);
  return {
    ...g,
    lean: 6.5 * W - 3.5 * hold(t, K.either, K.both + 0.1) - 2 * hold(t, SWAP - 0.6, SWAP + 0.4) + 3 * jolly - 2 * firm,
    head: 6 * wob(t - 0.09) + 5 * jolly + 4.5 * no * Math.sin((t - K.naGhar - 0.06) * 8),
    cap: 9 * p(t, SWAP + 0.7, 1.3, INOUT) * (1 - p(t, K.hans - 0.1, 0.3, INOUT)) + 3 * W,
    bob: -7 * bounce,
    squash: 1 + 0.02 * bounce,
    smile: 0.75 - 0.85 * worry + 0.25 * jolly - 0.35 * firm,
    squint: 0.95 * jolly + 0.2 * hold(t, K.guard, K.uncle + 0.8),
    brow: 0.25 + 1.0 * worry + 0.4 * hold(t, K.either, K.both) + 0.2 * firm,
    browTilt: 0.7 * worry,
    open: Math.max(speak, 0.75 * jolly, 0.45 * worry * hold(t, SWAP2, DROP, 0.25), 0.3 * hold(t, K.guard, K.uncle + 0.7, 0.35)),
    nod: 5 * hold(t, K.sur + 0.1, K.sur + 0.35, 0.25),
    L: {
      to: [x0 + 13 * wave + 7 * W, y0 + 5 * Math.abs(W)],
      w: Math.max(hold(t, K.guard - 0.6, K.uncle + 1.25), p(t, SWAP - 0.8, 0.5, INOUT)),
      hand: "open",
      hr: t < K.uncle + 1.4 ? 158 : lerp(97, t < K.both ? 97 : 168, p(t, K.both, 0.4, INOUT)),
      hrW: t < K.uncle + 1.4 ? hold(t, K.guard - 0.1, K.uncle + 0.65) : t < K.hans ? hold(t, SWAP - 0.6, DROP + 0.05, 0.4) : hold(t, K.dhandha - 0.32, K.truth - 0.25, 0.4),
      item: t >= SWAP && t < DROP ? <g transform={`rotate(-97)`}>{tower(t, t >= SWAP2)}</g> : undefined,
    },
    R: { to: [112, -LATHI_H - lift], w: 1, plumb: true, hand: "fist", hr: 7 * W, hrW: 1, item: <Lathi /> },
  };
};

export const nikhilAct = (t: number): Acting => {
  // the sack hangs from his fist by its neck; its bottom meets the guard's palm
  const [bx, by] = toChar(HOLD[0], HOLD[1] - (BAG_H - 8) * S, NX, GROUND, S);
  const [lx, ly] = toChar(HOLD[0] - 44, HOLD[1] - (BAG_H + 2) * S, NX, GROUND, S);
  const path = glide([
    [0, 84, -240],
    [SWAP - 0.62, bx, by],
    [SWAP + 0.14, 96, -262],
    [SWAP2 - 0.62, lx, ly],
    [SWAP2 + 0.12, 128, -330], // both palms: "easy, no?"
    [DROP + 0.3, 84, -246],
  ], 0.58);
  const [gx, y] = path(t);
  const x = gx - 62 * Math.sin(Math.PI * p(t, SWAP2 - 0.62, 0.56, INOUT)) ** 2; // the paper swings round the sack, not behind it
  const g = gaze(t, [
    [0, 0.75, 0], [K.sec60 - 0.1, 0.1, 0], [K.hire + 0.05, 0.75, 0], [K.ghar - 0.15, 0.4, -0.6], [K.ghar + 0.7, 0.75, 0], [SWAP - 0.45, 0.7, 0.45], [SWAP + 0.4, 0.75, 0],
    [DROP + 0.12, 0.7, 0.75], [K.hans + 0.1, 0.75, 0], [K.dhandha, 0.7, 0.25], [K.both, 0.75, 0], [K.naPaisa + 0.1, 0.4, 0.7],
  ], 2.2);
  const talk = talkOpen(t, talking(t, ["ask", "double"]) && t > K.unc - 0.1);
  const shy = p(t, DROP + 0.3, 0.5, INOUT);
  const wince = hold(t, DROP + 0.1, DROP + 0.8, 0.25);
  const guide = hold(t, K.hire + 0.55, K.ask - 0.05); // free hand shows the house
  return {
    ...g,
    smile: 0.65 - 0.45 * shy - 0.5 * wince + 0.2 * hold(t, K.ask, DROP - 0.1),
    brow: 0.35 * hold(t, K.ask, DROP) + 1.1 * wince + 0.35 * hold(t, K.naGhar - 0.1, K.truth + 0.4),
    browTilt: 0.5 * hold(t, K.either + 0.4, K.truth + 0.4),
    open: Math.max(talk, 0.5 * wince),
    lean: 3 * hold(t, SWAP - 0.6, SWAP + 0.3) + 3 * hold(t, SWAP2 - 0.6, SWAP2 + 0.2),
    nod: 5 * (hold(t, K.pehra2 + 0.2, K.pehra2 + 0.4, 0.25) + hold(t, K.naGhar + 0.35, K.naGhar + 0.55, 0.25)),
    head: 3 * hold(t, K.naGhar, K.truth + 0.4),
    R: {
      to: [x, y],
      w: hold(t, SWAP - 0.65, DROP + 0.4),
      hand: t < SWAP + 0.05 || (t > SWAP + 0.75 && t < SWAP2 + 0.05) ? "fist" : "open",
      hr: -86 * p(t, SWAP2 + 0.04, 0.5, INOUT),
      hrW: t < SWAP + 0.45 ? 1 - p(t, SWAP + 0.02, 0.35, INOUT) : hold(t, SWAP2 - 0.85, DROP + 0.2, 0.4),
      item:
        t < SWAP ? <g transform={`translate(0,${BAG_H - 8}) rotate(${2.5 * Math.sin(t * 2.1)} 0 ${-BAG_H})`}><Sack /></g>
        : t > SWAP + 0.7 && t < SWAP2 ? <g transform="translate(44,-35)" opacity={p(t, SWAP + 0.75, 0.2, INOUT)}><Ledger flap={Math.sin(t * 9) * 0.5} /></g>
        : undefined,
    },
    L: { to: [-120 - 8 * Math.sin(t * 2.2), -338], w: guide, hand: "open", hr: 128, hrW: guide },
  };
};

/* ===================================================================== THE GATE */
const ajar = (t: number) => 46 * hold(t, SWAP + 0.55, K.hans + 0.1, 0.9);
const alarm = (t: number) => hold(t, SWAP + 0.8, K.hans - 0.1, 0.4);
const lampAt = (t: number, i: number) => 1 - 0.55 * alarm(t) * (Math.sin(t * 31 + i) * Math.sin(t * 13.7 + 2 * i) > 0.15 ? 1 : 0.15);

const Lamp: React.FC<{ x: number; y: number; on: number; id: string }> = ({ x, y, on, id }) => (
  <g transform={`translate(${x},${y})`}>
    <defs><radialGradient id={id}><stop offset="0" stopColor="#FFE9A8" stopOpacity={0.85} /><stop offset="1" stopColor="#FFE099" stopOpacity={0} /></radialGradient></defs>
    <circle cy={-44} r={120} fill={`url(#${id})`} opacity={0.75 * on} />
    <path d="M-10,0 L-6,-14 L6,-14 L10,0 Z" fill="#2A313C" />
    <path d="M-20,-14 L-26,-62 L26,-62 L20,-14 Z" fill={mixC([255, 214, 130, 0.55], [255, 243, 200, 1], on)} stroke="#2A313C" strokeWidth={5} strokeLinejoin="round" />
    <path d="M0,-14 V-62" stroke="#2A313C" strokeWidth={4} />
    <path d="M-34,-60 L0,-88 L34,-60 Z" fill="#2A313C" />
    <circle cy={-92} r={6} fill="#2A313C" />
  </g>
);
/** one wrought-iron leaf, 280 x 440 */
const Leaf: React.FC = () => (
  <svg width={280} height={440} viewBox="0 0 280 440" style={{ display: "block", overflow: "visible" }}>
    <g fill="none" stroke="#2A313C" strokeLinecap="round">
      <path d="M8,434 V60 C90,60 190,34 272,6 V434" strokeWidth={13} strokeLinejoin="round" />
      <path d="M8,424 H272 M8,300 H272 M8,276 H272 M8,96 C90,96 190,72 272,44" strokeWidth={9} />
      {[48, 88, 128, 168, 208, 244].map((x) => <path key={x} d={`M${x},424 V${66 - ((x - 8) / 264) * 34}`} strokeWidth={6} />)}
      {[68, 148, 226].map((x) => <path key={x} d={`M${x - 18},396 C${x - 30},366 ${x},352 ${x},330 C${x},352 ${x + 30},366 ${x + 18},396 C${x + 10},410 ${x - 10},410 ${x - 18},396 Z`} strokeWidth={5} />)}
    </g>
    {[48, 88, 128, 168, 208, 244].map((x) => <path key={x} d={`M${x - 7},${66 - ((x - 8) / 264) * 34} L${x},${40 - ((x - 8) / 264) * 34} L${x + 7},${66 - ((x - 8) / 264) * 34} Z`} fill="#E5B24C" />)}
    <path d="M12,430 V62" stroke="#66707F" strokeWidth={2.5} />
  </svg>
);
const GATE = { x: 262, y: 910, w: 560, h: 440 };
const Bloom: React.FC<{ x: number; y: number; s: number; t: number }> = ({ x, y, s, t }) => (
  <g transform={`translate(${x},${y}) scale(${s}) rotate(${1.2 * Math.sin(t * 0.8 + x)})`}>
    {[[-70, 0, 46], [-24, -26, 54], [34, -18, 50], [78, 8, 40], [4, 18, 50], [-46, 34, 34], [52, 38, 32]].map(([cx, cy, r], i) => <circle key={i} cx={cx} cy={cy} r={r} fill={i % 2 ? "#3A8F6E" : "#2F7A5C"} />)}
    {[[-84, -8], [-58, 22], [-34, -44], [-8, -8], [18, -46], [40, 10], [62, -22], [88, 18], [-20, 38], [24, 44], [-60, -20], [70, 44]].map(([cx, cy], i) => (
      <g key={i} transform={`translate(${cx},${cy}) rotate(${i * 40})`}><path d="M0,0 C-12,-8 -10,-20 0,-20 C10,-20 12,-8 0,0 C10,6 6,18 -4,16 C-14,12 -12,2 0,0 Z" fill={i % 3 ? "#D9468C" : "#EE7DB2"} /></g>
    ))}
  </g>
);
export const GateBack: React.FC<{ t: number; sun?: boolean }> = ({ t, sun = true }) => (
  <>
    <div style={{ position: "absolute", left: -120, top: 330, width: 1320, height: 1020, background: "linear-gradient(180deg, #CFE0FA 0%, #FFE9C8 46%, #FFF6E4 80%)" }} />
    {sun && <div style={{ position: "absolute", left: 90, top: 470, width: 190, height: 190, borderRadius: 95, background: "radial-gradient(circle, #FFFBE8 26%, rgba(255,226,150,0.85) 46%, rgba(255,226,150,0) 72%)" }} />}
    <svg width={1320} height={1200} viewBox="-120 330 1320 1200" style={{ position: "absolute", left: -120, top: 330 }}>
      {[[60, 440, 0.9], [560, 420, 0.8], [960, 480, 0.9]].map(([x, y, k], i) => (
        <path key={i} transform={`translate(${x + 14 * Math.sin(t * 0.12 + i) + t * 3},${y}) scale(${k})`} d="M-70,18 C-92,18 -92,-10 -66,-12 C-60,-40 -18,-46 -4,-22 C18,-38 52,-24 48,0 C74,-2 78,18 58,18 Z" fill="#fff" opacity={0.8} />
      ))}
      {/* bungalow */}
      <defs>
        <linearGradient id="bung" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FFFAEC" /><stop offset="1" stopColor="#E9D8B8" /></linearGradient>
        <linearGradient id="sand" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#F3E3C8" /><stop offset="1" stopColor="#CDB48E" /></linearGradient>
        <linearGradient id="glow" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFE7A8" /><stop offset="1" stopColor="#FFC76B" /></linearGradient>
      </defs>
      {[[70, 1060, 1], [1010, 1050, 1.1]].map(([x, y, k], i) => (
        <g key={i} transform={`translate(${x},${y}) scale(${k}) rotate(${0.7 * Math.sin(t * 0.7 + i)})`}>
          <path d="M-10,60 C-8,-40 -8,-90 -4,-170 L8,-170 C8,-90 10,-40 14,60 Z" fill="#7A5232" />
          <circle cx={-46} cy={-190} r={74} fill="#3A8F6E" /><circle cx={44} cy={-200} r={80} fill="#2F7A5C" /><circle cx={0} cy={-262} r={70} fill="#4BA27F" />
        </g>
      ))}
      <path d="M250,650 H760 V850 H250 Z" fill="url(#bung)" />
      <path d="M226,628 H784 V656 H226 Z" fill="#B9764E" stroke="#8C5332" strokeWidth={3} />
      <path d="M180,846 H905 V1260 H180 Z" fill="url(#bung)" />
      <path d="M156,824 H930 V854 H156 Z" fill="#C4835A" stroke="#8C5332" strokeWidth={3} />
      {[[300, 694], [560, 694]].map(([x, y]) => (
        <g key={x}><path d={`M${x},${y} h140 v106 h-140 Z`} fill="url(#glow)" stroke="#7C4728" strokeWidth={8} /><path d={`M${x + 70},${y} v106`} stroke="#7C4728" strokeWidth={6} /></g>
      ))}
      <path d="M455,930 H625 V1250 H455 Z" fill="#8A502B" stroke="#5E3216" strokeWidth={8} />
      <path d="M478,956 H532 V1090 H478 Z M548,956 H602 V1090 H548 Z M478,1110 H532 V1226 H478 Z M548,1110 H602 V1226 H548 Z" fill="#9F6236" stroke="#5E3216" strokeWidth={3} />
      <circle cx={608} cy={1100} r={8} fill="#E5B24C" />
      {[[270, 940], [700, 940]].map(([x, y]) => (
        <g key={x}><path d={`M${x},${y} h116 v150 h-116 Z`} fill="url(#glow)" stroke="#7C4728" strokeWidth={8} /><path d={`M${x + 58},${y} v150 M${x},${y + 75} h116`} stroke="#7C4728" strokeWidth={5} /></g>
      ))}
      {/* lawn, drive, hedge */}
      <path d="M-120,1236 H1200 V1350 H-120 Z" fill="#8FC08A" />
      <path d="M462,1246 H618 L742,1350 H342 Z" fill="#E9D9BF" />
      {Array.from({ length: 9 }).map((_, i) => <circle key={i} cx={-60 + i * 48} cy={1250} r={40} fill={i % 2 ? "#3A8F6E" : "#338263"} />)}
      {Array.from({ length: 11 }).map((_, i) => <circle key={i} cx={700 + i * 46} cy={1250} r={40} fill={i % 2 ? "#338263" : "#3A8F6E"} />)}
    </svg>
  </>
);
export const GateFront: React.FC<{ t: number }> = ({ t }) => {
  const a = ajar(t);
  const al = alarm(t);
  const pulse = 0.55 + 0.45 * Math.sin(t * 7);
  return (
    <>
      <svg width={1320} height={1200} viewBox="-120 330 1320 1200" style={{ position: "absolute", left: -120, top: 330 }}>
        {/* boundary wall */}
        <path d="M-120,1010 H190 V1350 H-120 Z M900,1010 H1200 V1350 H900 Z" fill="#EAD9BC" stroke="#C9AE84" strokeWidth={3} />
        <path d="M-120,992 H190 V1020 H-120 Z M900,992 H1200 V1020 H900 Z" fill="#C9A57A" />
        <Bloom x={56} y={1000} s={0.95} t={t} />
        <Bloom x={1052} y={990} s={1.05} t={t} />
        {/* pavement */}
        <path d="M-120,1345 H1200 V1440 H-120 Z" fill="#E6D5BC" />
        <path d="M-120,1440 H1200 V1530 H-120 Z" fill="#B9B4AE" />
        <path d="M-120,1345 H1200 V1353 H-120 Z" fill="#fff" opacity={0.45} />
        <path d="M-120,1434 H1200 V1446 H-120 Z" fill="#8E8A86" opacity={0.6} />
        {[-20, 150, 320, 490, 660, 830, 1000].map((x) => <path key={x} d={`M${x + 24},1353 L${x - 6},1436`} stroke="#CBB592" strokeWidth={3} />)}
      </svg>
      {/* the open gap glows red while nobody is watching it */}
      {al > 0.01 && <div style={{ position: "absolute", left: GATE.x + 40, top: GATE.y + 20, width: GATE.w - 80, height: GATE.h - 20, borderRadius: 30, opacity: al * pulse, background: "radial-gradient(ellipse at 60% 60%, rgba(239,68,68,0.5), rgba(239,68,68,0) 70%)" }} />}
      {[0, 1].map((i) => (
        <div key={i} style={{ position: "absolute", left: GATE.x + i * 280, top: GATE.y, width: 280, height: GATE.h, perspective: 1300, filter: al > 0.01 && i ? `drop-shadow(0 0 ${14 * pulse * al}px rgba(239,68,68,0.9))` : undefined }}>
          <div style={{ width: 280, height: GATE.h, transformOrigin: i ? "100% 50%" : "0 50%", transform: `rotateY(${i ? -a : 0}deg)` }}>
            <div style={{ transform: i ? "scaleX(-1)" : undefined, width: 280 }}><Leaf /></div>
          </div>
        </div>
      ))}
      <svg width={1320} height={1200} viewBox="-120 330 1320 1200" style={{ position: "absolute", left: -120, top: 330 }}>
        {[215, 868].map((x, i) => (
          <g key={x}>
            <path d={`M${x - 46},800 H${x + 46} V1350 H${x - 46} Z`} fill="url(#sand)" stroke="#B99B6E" strokeWidth={3} />
            {[880, 960, 1040, 1120, 1200, 1280].map((y, k) => <path key={y} d={`M${x - 46},${y} H${x + 46} M${x + (k % 2 ? -14 : 16)},${y} V${y + 80 > 1350 ? 1350 : y + 80}`} stroke="#B99B6E" strokeWidth={2} opacity={0.65} />)}
            <path d={`M${x - 58},778 H${x + 58} V804 H${x - 58} Z M${x - 56},1318 H${x + 56} V1352 H${x - 56} Z`} fill="#DCC49C" stroke="#B99B6E" strokeWidth={3} />
            <Lamp x={x} y={778} on={lampAt(t, i)} id={`lamp${i}`} />
          </g>
        ))}
        {/* house name plate */}
        <path d="M824,1010 H912 V1056 H824 Z" fill="#7C4728" stroke="#E5B24C" strokeWidth={3} />
        <text x={868} y={1044} textAnchor="middle" style={{ fontFamily: BEB, fontSize: 34 }} fill="#FFF1C1">HOME</text>
      </svg>
    </>
  );
};

/** the sack and the ledger after he lets go: gravity, a squash, and a page that floats down */
const Fallen: React.FC<{ t: number }> = ({ t }) => {
  if (t < DROP) return null;
  const x0 = HOLD[0];
  const y0 = HOLD[1] - 4;
  const u = Math.min(1, (t - DROP) / (LAND - DROP));
  const y = lerp(y0, GROUND + 4, u * u) - 16 * Math.sin(Math.PI * Math.min(1, Math.max(0, (t - LAND) / 0.24)));
  const sq = bump(t, LAND, 0.2) * 1 + 0.5 * bump(t, LAND + 0.24, 0.2);
  const v = p(t, DROP, 1.25, Easing.bezier(0.35, 0, 0.6, 1));
  const lx = x0 - 6 + 74 * Math.sin(v * Math.PI * 2.2) * (1 - v) - 92 * v;
  const ly = lerp(y0 - (BAG_H + 33) * S, GROUND - 42, v);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
      <ellipse cx={x0} cy={GROUND + 6} rx={lerp(30, 74, u)} ry={11} fill="#0F172A" opacity={0.26 * u} />
      <g transform={`translate(${x0},${y}) scale(${S})`}><Sack squash={sq} /></g>
      <g transform={`translate(${lx},${ly}) rotate(${26 * Math.sin(v * Math.PI * 2.2 + 0.4) * (1 - v) + 20 * v}) scale(${S})`}><Ledger flap={Math.sin(t * 12) * (1 - v)} /></g>
    </svg>
  );
};

const camAt = (t: number) => {
  const hook = 0.07 * p(t, 0, K.hire, INOUT) * (1 - p(t, K.hire - 0.4, 0.9, INOUT));
  const juggle = 0.08 * hold(t, SWAP - 0.3, DROP + 0.1, 1.0);
  const wise = 0.08 * hold(t, K.either - 0.5, FUSE + 0.1, 1.0);
  return 1 + hook + juggle + wise + 0.012 * bump(t, LAND, 0.3);
};
const MID = [540, 900] as const;
const SH = [902, 858] as const; // over the stick
const CO = [560, 936] as const; // over the open palm
const SceneGate: React.FC<{ t: number }> = ({ t }) => {
  const cam = camAt(t);
  const ox = lerp(540, 610, p(t, SWAP - 0.3, 1, INOUT));
  const rackG = hold(t, K.either - 0.4, FUSE + 0.2, 0.6); // focus on the guard
  const dark = arc.darkIn(t);
  const jolt = 5 * Math.sin((t - LAND) * 46) * bump(t, LAND, 0.25);
  const job = sp(t, K.sur - 0.05, { damping: 14, stiffness: 150 });
  const jobOut = p(t, K.ask - 0.15, 0.3, INOUT);
  const say = (x: React.ReactNode) => <span style={{ fontFamily: DEV, fontWeight: 800, fontSize: 42, lineHeight: 1.2, color: C.ink }}>{x}</span>;
  const fuse = p(t, FUSE, FLIP - FUSE - 0.05, INOUT);
  const icon = (at: number, from: readonly [number, number], hit: number, el: (crack: number) => React.ReactNode, side: number) => {
    const u = sp(t, at, { damping: 13, stiffness: 150 });
    if (u <= 0 || t > FLIP + 0.02) return null;
    const rattle = 7 * Math.sin((t - K.saath) * 26) * hold(t, K.saath - 0.15, K.naPaisa + 0.2, 0.25);
    const [tx, ty] = [MID[0] + side * 62, MID[1]];
    const x = lerp(from[0], tx, fuse) + rattle;
    const y = lerp(from[1], ty, fuse) + 6 * Math.sin(t * 2.2 + side) * (1 - fuse) - (side < 0 ? 980 : 60) * fuse * (1 - fuse);
    const k = p(t, hit, 0.25);
    return (
      <g transform={`translate(${x},${y}) scale(${(0.5 + 0.5 * u) * lerp(0.92, 1.05, fuse) * (1 + 0.14 * bump(t, hit, 0.3))}) rotate(${side * -8 * fuse})`} opacity={Math.min(1, u * 1.6)}>
        <circle r={104} fill={mixC([255, 253, 248, 0.92], [255, 226, 226, 0.95], k)} opacity={1 - fuse} stroke={mixC([255, 255, 255, 1], [239, 68, 68, 1], k)} strokeWidth={5} />
        <g transform="scale(0.98)">{el(k)}</g>
        <Cross u={p(t, hit + 0.05, 0.3)} />
      </g>
    );
  };
  return (
    <AbsoluteFill>
      <WarmBG t={t} />
      <AbsoluteFill style={{ ...stageMask, ...focus(dark, 10, 0.4) }}>
        <AbsoluteFill style={{ transform: `translateX(${jolt}px) scale(${cam})`, transformOrigin: `${ox}px 1210px` }}>
          <div style={{ position: "absolute", inset: 0, ...focus(rackG, 5, 0.93) }}>
            <GateBack t={t} />
            <GateFront t={t} />
          </div>
          <div style={{ position: "absolute", inset: 0, ...focus(rackG, 2, 0.97) }}>
            <Person who="nikhil" y={GROUND} s={S} id="nk" t={t} ph={0.3} walks={[N_IN]} act={nikhilAct} />
          </div>
          <Person who="guard" y={GROUND} s={S} id="gu" t={t} walks={[G_IN]} act={guardAct} />
          <Fallen t={t} />
          {/* the one job he was hired for */}
          {job > 0 && jobOut < 1 && (
            <div style={{ position: "absolute", left: 345, top: 610, width: 400, display: "flex", justifyContent: "center", opacity: Math.min(1, job * 1.5) * (1 - jobOut), transform: `translateY(${(1 - job) * 40 - 16 * jobOut}px) scale(${0.7 + 0.3 * job})` }}>
              <div style={{ padding: "12px 28px 14px", borderRadius: 24, background: "linear-gradient(150deg, #12A594, #0B7F72)", border: "3px solid #8FF3E4", boxShadow: "0 16px 36px rgba(14,120,110,0.4)", color: "#fff", textAlign: "center" }}>
                <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 22, letterSpacing: "0.1em" }}>HIS JOB</div>
                <div style={{ fontFamily: BEB, fontSize: 60, lineHeight: 1 }}>KEEP US SAFE ✓</div>
              </div>
            </div>
          )}
          {alarm(t) > 0.01 && (
            <div style={{ position: "absolute", left: 442, top: 1148, width: 190, display: "flex", justifyContent: "center", opacity: alarm(t) * (1 - p(t, DROP - 0.22, 0.22, INOUT)), transform: `scale(${(0.8 + 0.2 * alarm(t)) * (1 + 0.03 * Math.sin(t * 7))})` }}>
              <div style={{ padding: "4px 18px 6px", borderRadius: 16, background: "linear-gradient(150deg, #F87171, #DC2626)", border: "3px solid #FFD7D7", boxShadow: "0 10px 26px rgba(220,38,38,0.45)", color: "#fff", fontFamily: BEB, fontSize: 46, lineHeight: 1.05, whiteSpace: "nowrap" }}>GATE OPEN!</div>
            </div>
          )}
          <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
            {icon(K.pehra2 - 0.05, SH, K.naGhar, (c) => <Shield id="icS" crack={c} />, -1)}
            {icon(K.dhandha - 0.02, CO, K.naPaisa, (c) => <Coins id="icC" crack={c} />, 1)}
          </svg>
        </AbsoluteFill>
        <Shafts t={t} op={0.7} />
        <Leaves x={30} y={1505} s={0.62} t={t} />
        <Leaves x={1056} y={1512} s={0.7} t={t} flip />
        <Bubble x={64} y={440} w={600} h={176} tail={[330, 712]} u={sp(t, K.unc - 0.15, { damping: 16, stiffness: 130 })} out={p(t, DROP - 0.15, 0.3, INOUT)}>
          {say(<>अंकल, पहरा भी दो,<br />और <span style={{ color: C.teal }}>पैसा भी डबल करो!</span></>)}
        </Bubble>
        <Bubble x={440} y={424} w={580} h={176} tail={[745, 668]} u={sp(t, K.both - 0.1, { damping: 16, stiffness: 130 })} out={p(t, FUSE, 0.3, INOUT)}>
          {say(<>दोनों एक साथ?<br /><span style={{ color: C.crimson }}>ना घर बचेगा, ना पैसा!</span></>)}
        </Bubble>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const Hook: React.FC<{ t: number }> = ({ t }) => {
  const end = K.hire - 0.35;
  if (t > end + 0.35) return null;
  const out = p(t, end, 0.3, INOUT);
  const swap = p(t, K.sec60 - 0.15, 0.3, INOUT);
  const ring = p(t, K.sec60 - 0.1, 2.0, Easing.bezier(0.45, 0, 0.55, 1));
  return (
    <div style={{ position: "absolute", inset: 0, opacity: 1 - out, transform: `translateY(${-24 * out}px)` }}>
      <div style={{ position: "absolute", top: 116, left: 0, width: 1080, display: "flex", justifyContent: "center" }}>
        <div style={{ position: "absolute", opacity: 1 - p(t, K.sec60 - 0.15, 0.15, INOUT), transform: `translateY(${-14 * swap}px)` }}>
          <TopPill dark={false} dot={C.gold} pin={1}>HOW A SECURITY GUARD EXPLAINED</TopPill>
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
      {["THE INSURANCE", "TRAP"].map((s, i) => (
        <div key={s} style={{ position: "absolute", top: 178 + i * 102, left: 0, width: 1080, display: "flex", justifyContent: "center", filter: "drop-shadow(0 5px 10px rgba(150,95,10,0.35))" }}>
          <GoldText text={s} w={860} h={106} size={112} family={BEB} id={`hk${i}`} shine={(t * 0.35) % 1} y={96} spacing={4} />
        </div>
      ))}
    </div>
  );
};

/* ===================================================================== SCENES 4 + 5 — THE BROKEN EMBLEM BECOMES THE MIXED POLICY */
const CARD = { x: 70, y: 450, w: 940, h: 950 };
const juggle = (t: number): Acting => {
  const W = Math.sin(t * 5.6);
  const L = Math.sin(t * 5.6 - 0.7);
  return {
    lean: 6.5 * W, head: 6 * L, cap: 9 + 3 * W, smile: -0.1, brow: 1.1, browTilt: 0.7, open: 0.35, lookX: 0.8 * Math.sin(t * 2.8), lookY: 0,
    L: { to: [-160 + 7 * W, -318 + 5 * Math.abs(W)], w: 1, hand: "open", hr: 97, hrW: 1, item: <g transform="rotate(-97)"><g transform={`rotate(${9 * W})`}><Sack /><g transform={`translate(${-10 * L},${-BAG_H - 33}) rotate(${-15 * L})`}><Ledger flap={Math.sin(t * 13)} /></g></g></g> },
    R: { to: [112, -LATHI_H], w: 1, plumb: true, hand: "fist", hr: 7 * W, hrW: 1, item: <Lathi /> },
  };
};
const Chip: React.FC<{ children: React.ReactNode; u: number; col: string; x: number; w: number }> = ({ children, u, col, x, w: W }) => (
  <div style={{ position: "absolute", left: x, top: 44, width: W, height: 100, borderRadius: 26, boxSizing: "border-box", background: "rgba(248,113,113,0.14)", border: `3px solid ${col}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: BEB, fontSize: 70, color: C.white, opacity: Math.min(1, u * 1.5), transform: `translateY(${(1 - u) * 40}px) scale(${0.8 + 0.2 * u})` }}>{children}</div>
);
/** jar outline in card space, mouth at y 372 */
const JAR = "M286,372 H654 L616,716 C612,748 598,762 570,762 H370 C342,762 328,748 324,716 Z";
const Mixer: React.FC<{ t: number }> = ({ t }) => {
  const ghost = p(t, FLIP + 0.5, 0.35, INOUT) * (1 - p(t, K.ins - 0.35, 0.4, INOUT));
  const spin = p(t, K.mix - 0.05, 0.6, INOUT);
  const murk = p(t, K.mix + 0.15, 0.7, INOUT);
  const stamp = sp(t, K.karke - 0.05, { damping: 13, stiffness: 170 });
  const shake = 4 * Math.sin(t * 52) * hold(t, K.mix + 0.15, K.karke + 0.35, 0.2);
  const fly = (at: number, sx: number, el: React.ReactNode, label: string, col: string, ph: number) => {
    const u = sp(t, at - 0.1, { damping: 14, stiffness: 150 });
    if (u <= 0) return null;
    const v = p(t, K.mix - 0.1, 0.5, INOUT);
    const th = ph + (t - K.mix) * 9 * spin;
    const x = lerp(sx, 470 + 74 * Math.cos(th), v);
    const y = lerp(270, 610 + 26 * Math.sin(th), v) - 120 * v * (1 - v) * 2;
    return (
      <>
        <g transform={`translate(${x},${y}) scale(${(0.6 + 0.4 * u) * lerp(1.05, 0.62, v)}) rotate(${40 * Math.sin(th) * v})`} opacity={Math.min(1, u * 1.5) * (1 - 0.45 * murk)}>{el}</g>
        <text x={sx} y={392} textAnchor="middle" style={{ fontFamily: SANS, fontWeight: 800, fontSize: 32 }} fill={col} opacity={Math.min(1, u) * (1 - v)}>{label}</text>
      </>
    );
  };
  return (
    <>
      <Chip x={60} w={390} col={C.coral} u={sp(t, K.mb - 0.08, { damping: 14, stiffness: 150 })}>MONEY-BACK</Chip>
      <Chip x={490} w={390} col={C.coral} u={sp(t, K.endow - 0.08, { damping: 14, stiffness: 150 })}>ENDOWMENT</Chip>
      <div style={{ position: "absolute", inset: 0, transform: `translateX(${shake}px)`, opacity: p(t, FLIP + 0.4, 0.25, INOUT) }}>
        <svg width={940} height={950} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
          <defs><clipPath id="jarc"><path d={JAR} /></clipPath></defs>
          <path d={JAR} fill="rgba(180,210,255,0.08)" />
          <g clipPath="url(#jarc)">
            <path d={`M240,${lerp(770, 520, murk)} C330,${lerp(770, 500, murk) + 14 * Math.sin(t * 8)} 420,${lerp(770, 540, murk)} 470,${lerp(770, 540, murk) + 16 * murk} C540,${lerp(770, 545, murk)} 620,${lerp(770, 500, murk) - 14 * Math.sin(t * 8)} 700,${lerp(770, 520, murk)} V790 H240 Z`} fill="#A9323B" opacity={0.8} />
            {[0, 1, 2].map((i) => <ellipse key={i} cx={470} cy={600 + i * 48} rx={(120 - i * 22) * murk} ry={18} fill="none" stroke="#F7A3A3" strokeWidth={5} opacity={0.5 * murk} strokeDasharray="90 60" strokeDashoffset={-t * 520 - i * 40} />)}
          </g>
        </svg>
        {ghost > 0.01 && (
          <div style={{ position: "absolute", inset: 0, opacity: ghost }}>
            <Person who="guard" x={500} y={752} s={0.86} id="gg" t={t} act={juggle} shadow={false} />
          </div>
        )}
        <svg width={940} height={950} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
          {fly(K.ins, 176, <Shield id="mxS" tone="emerald" />, "INSURANCE", C.emerald, Math.PI)}
          {fly(K.inv, 764, <Coins id="mxC" />, "INVESTMENT", C.gold, 0)}
          <path d={JAR} fill="none" stroke="rgba(214,230,255,0.75)" strokeWidth={7} strokeLinejoin="round" />
          <path d="M318,400 L346,700" stroke="#fff" strokeWidth={9} strokeLinecap="round" opacity={0.35} />
          <path d="M654,430 C740,430 736,610 634,610" fill="none" stroke="rgba(214,230,255,0.6)" strokeWidth={14} />
          <path d="M344,762 H596 L624,842 C626,852 620,858 610,858 H330 C320,858 314,852 316,842 Z" fill="#1B2747" stroke="#4A5B86" strokeWidth={4} />
          <circle cx={470} cy={812} r={22} fill={mixC([74, 91, 134, 1], [239, 68, 68, 1], spin)} stroke="#0B1230" strokeWidth={5} />
        </svg>
      </div>
      {stamp > 0 && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 838, display: "flex", justifyContent: "center", opacity: Math.min(1, stamp * 1.6), transform: `scale(${1.35 - 0.35 * stamp})` }}>
          <div style={{ padding: "8px 34px 10px", borderRadius: 22, background: "linear-gradient(150deg, #EF4444, #A91B22)", border: "3px solid #FFB4B4", fontFamily: BEB, fontSize: 66, lineHeight: 1, color: "#fff", whiteSpace: "nowrap", boxShadow: "0 0 40px rgba(239,68,68,0.5)" }}>LOW COVER + LOW RETURN</div>
        </div>
      )}
    </>
  );
};
const Audit: React.FC<{ t: number }> = ({ t }) => {
  const pay = sp(t, K.pay + 0.02, { damping: 15, stiffness: 140 });
  const a = sp(t, K.cover - 0.05, { damping: 16, stiffness: 130 });
  const b = sp(t, K.ret - 0.05, { damping: 16, stiffness: 130 });
  const ten = p(t, K.ten - 0.15, 0.7, INOUT);
  const l36 = p(t, K.l36 - 0.2, 0.8, INOUT);
  const box = (x: number, u: number, kids: React.ReactNode) => (
    <div style={{ position: "absolute", left: x, top: 226, width: 412, height: 610, borderRadius: 34, boxSizing: "border-box", background: "rgba(248,113,113,0.08)", border: "2px solid rgba(248,113,113,0.5)", opacity: Math.min(1, u * 1.4), transform: `translateY(${(1 - u) * 60}px)`, textAlign: "center" }}>{kids}</div>
  );
  const label = (s: string) => <div style={{ marginTop: 28, fontFamily: SANS, fontWeight: 800, fontSize: 32, letterSpacing: "0.04em", color: C.white }}>{s}</div>;
  const tag = (s: string, u: number) => (
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 30, display: "flex", justifyContent: "center", opacity: u, transform: `translateY(${14 * (1 - u)}px)` }}>
      <div style={{ padding: "10px 22px", borderRadius: 999, background: "rgba(239,68,68,0.2)", border: `2px solid ${C.coral}`, fontFamily: SANS, fontWeight: 800, fontSize: 26, color: "#FFD0D0", whiteSpace: "nowrap" }}>{s}</div>
    </div>
  );
  return (
    <>
      <div style={{ position: "absolute", left: 44, right: 44, top: 50, height: 140, borderRadius: 30, background: "rgba(255,255,255,0.07)", border: "2px solid rgba(255,255,255,0.2)", display: "flex", alignItems: "center", justifyContent: "center", gap: 26, opacity: Math.min(1, pay * 1.5), transform: `translateY(${(1 - pay) * 40}px) scale(${1 + 0.05 * bump(t, K.lakh1, 0.35)})` }}>
        <span style={{ fontFamily: SANS, fontWeight: 800, fontSize: 32, color: C.sub }}>YOU PAY</span>
        <span style={{ fontFamily: BEB, fontSize: 100, lineHeight: 1, color: C.gold }}>₹1,00,000</span>
        <span style={{ fontFamily: SANS, fontWeight: 800, fontSize: 32, lineHeight: 1.15, color: C.white }}>every year<br />for 20 years</span>
      </div>
      {/* twenty yearly premiums, one coin each */}
      {a < 1 && (
        <svg width={940} height={950} style={{ position: "absolute", left: 0, top: 0, opacity: 1 - Math.min(1, 1.6 * a) }}>
          {Array.from({ length: 20 }).map((_, i) => {
            const u = p(t, K.lakh1 - 0.35 + i * 0.1, 0.32);
            return u > 0 ? (
              <g key={i} transform={`translate(${166 + (i % 5) * 152},${312 + Math.floor(i / 5) * 128 - 44 * (1 - u)}) scale(${0.6 + 0.4 * u})`} opacity={Math.min(1, u * 2)}>
                <circle r={54} fill="#F5C95F" stroke="#FFF1C1" strokeWidth={5} /><circle r={42} fill="none" stroke="#9A6A17" strokeWidth={3} opacity={0.6} />
                <text y={15} textAnchor="middle" style={{ fontFamily: BEB, fontSize: 42 }} fill="#5E3C08">₹1L</text>
              </g>
            ) : null;
          })}
          <text x={470} y={858} textAnchor="middle" style={{ fontFamily: BEB, fontSize: 76 }} fill={C.gold} opacity={p(t, K.lakh1 + 1.6, 0.35, INOUT)}>₹20 LAKH PAID IN</text>
        </svg>
      )}
      {box(44, a, (
        <>
          {label("LIFE COVER")}
          <svg width={412} height={250} viewBox="-206 -125 412 250" style={{ display: "block", overflow: "visible" }}>
            <g transform={`scale(${0.95 * sp(t, K.cover + 0.15, { damping: 14, stiffness: 140 })})`} style={{ filter: `drop-shadow(0 0 ${14 + 6 * Math.sin(t * 5)}px rgba(248,113,113,0.42))` }}><Shield id="auS" tone="coral" crack={p(t, K.ten + 0.1, 0.4, INOUT)} mark={<g />} /></g>
          </svg>
          <div style={{ display: "flex", justifyContent: "center", alignItems: "baseline", opacity: Math.min(1, ten * 4) }}><Slots slots={[1 * ten, 10 * ten]} commas={[]} size={124} col={C.coral} /><span style={{ fontFamily: BEB, fontSize: 74, color: C.coral, marginLeft: 16 }}>LAKH</span></div>
          {tag("Only 10x the premium", p(t, K.ten + 0.35, 0.35, INOUT))}
        </>
      ))}
      {box(484, b, (
        <>
          {label("AFTER 20 YEARS")}
          <svg width={408} height={250} viewBox="0 0 408 250" style={{ display: "block" }}>
            <path d="M44,222 H372" stroke="rgba(255,255,255,0.3)" strokeWidth={3} />
            <path d="M50,214 C150,200 270,176 362,138 L362,222 L50,222 Z" fill={C.coral} opacity={0.16 * l36} />
            <path d="M50,214 C150,200 270,176 362,138" fill="none" stroke={C.coral} strokeWidth={9} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p(t, K.ret + 0.2, K.l36 - K.ret + 0.1, INOUT)} style={{ filter: "drop-shadow(0 0 10px rgba(248,113,113,0.6))" }} />
            <text x={50} y={60} style={{ fontFamily: SANS, fontWeight: 800, fontSize: 26 }} fill={C.sub} opacity={b}>You paid in ₹20 lakh</text>
          </svg>
          <div style={{ display: "flex", justifyContent: "center", alignItems: "baseline", opacity: Math.min(1, l36 * 4) }}><span style={{ fontFamily: BEB, fontSize: 110, color: C.coral }}>~</span><Slots slots={[3 * l36, 6 * l36]} commas={[]} size={124} col={C.coral} /><span style={{ fontFamily: BEB, fontSize: 74, color: C.coral, marginLeft: 14 }}>LAKH</span></div>
          {tag("Grows ~5-6% a year", p(t, K.l36 + 0.45, 0.35, INOUT))}
        </>
      ))}
      <div style={{ position: "absolute", left: 0, right: 0, top: 868, textAlign: "center", fontFamily: SANS, fontWeight: 600, fontSize: 25, color: C.sub, opacity: a }}>Example policy. Real plans differ.</div>
    </>
  );
};
const ScenePolicy: React.FC<{ t: number }> = ({ t }) => {
  const fl = p(t, FLIP, 0.95, INOUT);
  const a = 180 * fl;
  const front = a < 90;
  const out = p(t, K.split - 0.25, 0.4, INOUT);
  const tilt = 1 - p(t, K.pay - 0.2, 1.0, INOUT);
  const W = lerp(330, CARD.w, fl);
  const H = lerp(330, CARD.h, fl);
  const mixer = 1 - p(t, K.pay - 0.2, 0.35, INOUT);
  const audit = p(t, K.pay + 0.05, 0.35, INOUT);
  return (
    <AbsoluteFill style={{ opacity: 1 - out }}>
      <AbsoluteFill style={{ opacity: arc.darkIn(t) }}>
        <DarkBG t={t} beams={0.5 * arc.darkIn(t)} />
        <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse 60% 34% at 92% 6%, rgba(26,75,255,0.26), rgba(26,75,255,0) 70%)" }} />
      </AbsoluteFill>
      <AbsoluteFill style={stageMask}>
        <div style={{ position: "absolute", left: lerp(MID[0] - 165, CARD.x, fl), top: lerp(MID[1] - 165, CARD.y, fl), width: W, height: H, transform: `perspective(1700px) translateX(${-90 * out}px) scale(${(1 - 0.14 * Math.sin(fl * Math.PI)) * (1 - 0.12 * out)}) rotateX(${5 * tilt * fl}deg) rotateY(${(front ? a : a - 180) - 5 * tilt * fl}deg)` }}>
          {front ? (
            <svg width={W} height={H} viewBox="-165 -165 330 330" style={{ overflow: "visible" }}>
              <path d="M-125,-165 H125 C150,-165 165,-150 165,-125 V125 C165,150 150,165 125,165 H-125 C-150,165 -165,150 -165,125 V-125 C-165,-150 -150,-165 -125,-165 Z" fill="#FFFDF8" stroke={C.crimson} strokeWidth={6} opacity={p(t, FLIP, 0.18, INOUT)} />
              <g transform="translate(-62,0) scale(1.03) rotate(8)"><Shield id="flS" crack={1} /><Cross u={1} /></g>
              <g transform="translate(62,0) scale(1.03) rotate(-8)"><Coins id="flC" crack={1} /><Cross u={1} /></g>
            </svg>
          ) : (
            <div style={{ position: "absolute", inset: 0, borderRadius: 40, ...glassDark(40), background: "linear-gradient(160deg, rgba(20,32,66,0.96), rgba(8,13,32,0.96))", border: `2px solid ${mixC([255, 255, 255, 0.16], [248, 113, 113, 0.8], audit)}`, boxSizing: "border-box", overflow: "hidden" }}>
              <div style={{ position: "absolute", top: -100, left: -300 + ((t * 190) % 1800), width: 150, height: 1300, background: "rgba(255,255,255,0.06)", transform: "skewX(-25deg)", filter: "blur(12px)" }} />
              {mixer > 0 && <div style={{ position: "absolute", inset: 0, opacity: mixer }}><Mixer t={t} /></div>}
              {audit > 0 && <div style={{ position: "absolute", inset: 0, opacity: audit }}><Audit t={t} /></div>}
            </div>
          )}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ===================================================================== SCENE 6 — SPLIT THE SAME LAKH */
const TOP6 = 596;
const H6 = 680;
const PiP: React.FC<{ t: number }> = ({ t }) => {
  const at = K.l70 + 0.1;
  const u = sp(t, at, { damping: 15, stiffness: 140 }) * (1 - p(t, K.same - 0.35, 0.35, INOUT));
  if (u <= 0.001) return null;
  return (
    <div style={{ position: "absolute", left: 834, top: 414, width: 176, height: 176, borderRadius: "50%", overflow: "hidden", transform: `scale(${u})`, border: `6px solid ${C.gold}`, background: "linear-gradient(180deg, #EAF1FF, #FAF4E6)", boxSizing: "border-box", boxShadow: "0 0 40px rgba(245,185,66,0.45), 0 18px 40px rgba(0,0,0,0.5)" }}>
      <Person who="nikhil" x={66} y={322} s={0.54} id="nkp" t={t} shadow={false} act={(tt) => {
        const q = p(tt, at + 0.25, 0.35, INOUT);
        const g = gaze(tt, [[0, -0.8, 0.3], [at + 0.3, 0.1, 0.6], [at + 0.95, 0, 0]], 0.4);
        return { ...g, brow: 1.3 * q, open: 0.55 * q, smile: 0.4 + 0.6 * q, head: 4 * q, R: { to: [122, -392], w: p(tt, at + 0.5, 0.45, INOUT), hand: "open", hr: -168, hrW: p(tt, at + 0.5, 0.45, INOUT) } };
      }} />
    </div>
  );
};
const HalfCoin: React.FC<{ side: 1 | -1 }> = ({ side }) => (
  <svg width={400} height={400} viewBox="-200 -200 400 400" style={{ overflow: "visible", clipPath: side < 0 ? "polygon(-20% -20%, 51% -20%, 47% 30%, 53% 60%, 49% 120%, -20% 120%)" : "polygon(51% -20%, 120% -20%, 120% 120%, 49% 120%, 53% 60%, 47% 30%)" }}>
    <defs><linearGradient id={`hc${side}`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FFE9A8" /><stop offset="0.5" stopColor={C.gold} /><stop offset="1" stopColor="#A9741A" /></linearGradient></defs>
    <circle r={190} fill={`url(#hc${side})`} stroke="#FFF3CF" strokeWidth={8} />
    <circle r={160} fill="none" stroke="#8A5C10" strokeWidth={4} opacity={0.6} />
    <text y={20} textAnchor="middle" style={{ fontFamily: BEB, fontSize: 100 }} fill="#3A2404">₹1,00,000</text>
    <text y={74} textAnchor="middle" style={{ fontFamily: SANS, fontWeight: 800, fontSize: 30 }} fill="#5E3C08">A YEAR</text>
  </svg>
);
const SceneSplit: React.FC<{ t: number }> = ({ t }) => {
  const r = p(t, K.same - 0.25, 0.45, INOUT); // cards go soft behind the comparison
  const gone = p(t, K.rule - 0.35, 0.45, INOUT);
  const strip = sp(t, K.split + 0.05, { damping: 16, stiffness: 130 });
  const coin = sp(t, K.split - 0.05, { damping: 14, stiffness: 130 });
  const cut = p(t, K.alag - 0.12, 0.55, Easing.bezier(0.6, 0, 0.2, 1));
  const lift = p(t, K.term - 0.25, 0.45, INOUT);
  const cardU = sp(t, K.term - 0.2, { damping: 16, stiffness: 130 });
  const sipOn = p(t, K.sip - 0.1, 0.45, INOUT);
  const slam = p(t, K.cr - 0.3, 0.32, Easing.bezier(0.6, 0, 0.9, 0.5));
  const jolt = 5 * Math.sin((t - K.cr) * 48) * bump(t, K.cr + 0.02, 0.3);
  const draw = p(t, K.ret70 + 0.1, K.l70 - K.ret70 + 0.15, Easing.bezier(0.45, 0, 0.5, 1));
  const l70 = p(t, K.l70 - 0.25, 0.85, INOUT);
  const crU = p(t, K.cr + 0.02, 0.35);
  const Gx = { x: 38, y: 24, w: 372, h: 276 };
  const N = Math.max(2, Math.round(60 * draw));
  const pts = Array.from({ length: N + 1 }).map((_, i) => {
    const m = (240 * Math.max(0.01, draw) * i) / N;
    return [Gx.x + (Gx.w * m) / 240, Gx.y + Gx.h - (sip(m) / 7.4e6) * Gx.h] as const;
  });
  const d = pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  const y36 = Gx.y + Gx.h - (36 / 74) * Gx.h;
  const end = pts[pts.length - 1];
  const card = (x: number, col: string, on: number, kids: React.ReactNode) => (
    <div style={{ position: "absolute", left: x, top: TOP6, width: 458, height: H6, borderRadius: 36, boxSizing: "border-box", ...glassDark(36), background: "linear-gradient(165deg, rgba(20,32,66,0.95), rgba(8,13,32,0.97))", border: `3px solid ${col}`, boxShadow: `0 0 ${36 * on}px ${col}55`, opacity: Math.min(1, cardU * 1.4) * lerp(0.4, 1, on), transform: `translateY(${(1 - cardU) * 70}px)`, textAlign: "center" }}>{kids}</div>
  );
  return (
    <AbsoluteFill>
      <DarkBG t={t} beams={0.8} />
      <AbsoluteFill style={{ ...stageMask, ...focus(Math.max(0.55 * r, gone), 24, 0.16), transform: `translateX(${jolt}px) scale(${1 - 0.05 * r})` }}>
        {/* what the mixed policy gave, kept in sight */}
        <div style={{ position: "absolute", left: 70, top: 440, width: 740, height: 124, borderRadius: 30, boxSizing: "border-box", background: "linear-gradient(150deg, rgba(80,14,20,0.9), rgba(34,6,14,0.95))", border: "2px solid rgba(248,113,113,0.7)", display: "flex", alignItems: "center", justifyContent: "space-around", opacity: Math.min(1, strip * 1.4), transform: `translateY(${(1 - strip) * 60}px)`, padding: "0 20px" }}>
          <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 28, lineHeight: 1.15, color: C.white, textAlign: "left" }}>MIXED<br />POLICY</div>
          {[["₹10 LAKH", "life cover"], ["~₹36 LAKH", "after 20 years"]].map(([n, l]) => (
            <div key={l} style={{ textAlign: "center" }}><div style={{ fontFamily: BEB, fontSize: 62, lineHeight: 1, color: C.coral }}>{n}</div><div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 23, color: C.sub }}>{l}</div></div>
          ))}
        </div>
        {/* the ₹1 lakh coin splits */}
        {lift < 1 && ([-1, 1] as const).map((s) => (
          <div key={s} style={{ position: "absolute", left: 340 + s * 235 * cut, top: 730 - 90 * lift + 14 * Math.sin(cut * Math.PI), opacity: Math.min(1, coin * 1.5) * (1 - lift), transform: `scale(${(0.6 + 0.4 * coin) * (1 - 0.35 * lift)}) rotate(${s * 7 * cut}deg)`, filter: "drop-shadow(0 0 30px rgba(245,185,66,0.45))" }}><HalfCoin side={s} /></div>
        ))}
        {lift < 1 && <div style={{ position: "absolute", left: 340, top: 730, width: 400, height: 400, borderRadius: 200, background: "radial-gradient(circle, rgba(255,250,225,0.95), rgba(255,240,190,0) 62%)", opacity: bump(t, K.alag + 0.05, 0.4) }} />}
        {cardU > 0 && card(70, C.emerald, 1, (
          <>
            <div style={{ marginTop: 22, fontFamily: BEB, fontSize: 84, lineHeight: 1, color: C.white }}>₹15,000<span style={{ fontSize: 44, color: C.sub }}> / YEAR</span></div>
            <div style={{ marginTop: 6, fontFamily: SANS, fontWeight: 800, fontSize: 29, color: C.emerald, letterSpacing: "0.03em" }}>TERM INSURANCE</div>
            <svg width={452} height={330} viewBox="-226 -165 452 330" style={{ display: "block", overflow: "visible" }}>
              {slam > 0 && (
                <g transform={`scale(${lerp(3.1, 1.9, slam)}) translate(0,0)`} opacity={Math.min(1, slam * 3)} style={{ filter: `drop-shadow(0 0 ${10 + 14 * crU}px rgba(45,212,191,0.55))` }}><Shield id="bigS" tone="emerald" /></g>
              )}
              {crU > 0 && crU < 1 && <circle r={110 + 120 * crU} fill="none" stroke={C.emerald} strokeWidth={10 * (1 - crU)} opacity={1 - crU} />}
              <g opacity={p(t, K.k15 + 0.15, 0.35, INOUT)} transform={`translate(${-174 * p(t, K.cr - 0.36, 0.4, INOUT)},${lerp(-14, 62, p(t, K.cr - 0.36, 0.4, INOUT))}) scale(${lerp(1.9, 1, p(t, K.cr - 0.36, 0.4, INOUT))})`}>
                <g transform="scale(0.4)"><Shield id="tinyS" tone="coral" crack={1} mark={<g />} /></g>
                <text y={54} textAnchor="middle" style={{ fontFamily: SANS, fontWeight: 800, fontSize: 25 }} fill={C.coral}>₹10L</text>
              </g>
            </svg>
            <div style={{ fontFamily: BEB, fontSize: 118, lineHeight: 1.05, color: C.emerald, opacity: crU, transform: `scale(${0.8 + 0.2 * crU})`, textShadow: "0 0 26px rgba(45,212,191,0.5)" }}>₹1 CRORE</div>
            <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 28, color: C.white, opacity: crU }}>life cover</div>
          </>
        ))}
        {cardU > 0 && card(552, C.gold, sipOn, (
          <>
            <div style={{ marginTop: 22, fontFamily: BEB, fontSize: 84, lineHeight: 1, color: C.white, opacity: p(t, K.k85 - 0.15, 0.3, INOUT) }}>₹85,000<span style={{ fontSize: 44, color: C.sub }}> / YEAR</span></div>
            <div style={{ marginTop: 6, fontFamily: SANS, fontWeight: 800, fontSize: 29, color: C.gold, letterSpacing: "0.03em" }}>EQUITY SIP</div>
            <svg width={452} height={330} viewBox="0 0 452 330" style={{ display: "block", overflow: "visible" }}>
              <path d={`M${Gx.x},${Gx.y + Gx.h} H${Gx.x + Gx.w}`} stroke="rgba(255,255,255,0.3)" strokeWidth={3} opacity={p(t, K.ret70 - 0.1, 0.4, INOUT)} />
              <g opacity={p(t, K.ret70, 0.4, INOUT)}>
                <path d={`M${Gx.x},${y36} H${Gx.x + Gx.w}`} stroke={C.coral} strokeWidth={4} strokeDasharray="12 10" />
                <text x={Gx.x + 4} y={y36 - 12} style={{ fontFamily: SANS, fontWeight: 800, fontSize: 23 }} fill={C.coral}>Mixed policy ₹36L</text>
              </g>
              {sipOn > 0 && draw < 0.2 && (
                <g transform="translate(226,176) scale(1.5)" opacity={sp(t, K.k85 + 0.1) * (1 - p(t, K.ret70 - 0.15, 0.35, INOUT))}><Coins id="spC" grow={p(t, K.k85 + 0.1, K.ret70 - K.k85 - 0.6, INOUT)} /></g>
              )}
              {draw > 0 && (
                <>
                  <path d={`${d} L${end[0]},${Gx.y + Gx.h} L${Gx.x},${Gx.y + Gx.h} Z`} fill={C.gold} opacity={0.16} />
                  <path d={d} fill="none" stroke={C.gold} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" style={{ filter: "drop-shadow(0 0 12px rgba(245,185,66,0.7))" }} />
                  <circle cx={end[0]} cy={end[1]} r={12} fill="#fff" stroke={C.gold} strokeWidth={7} />
                </>
              )}
            </svg>
            <div style={{ display: "flex", justifyContent: "center", alignItems: "baseline", height: 124, opacity: Math.min(1, l70 * 4) }}><span style={{ fontFamily: BEB, fontSize: 104, color: C.gold }}>~</span><Slots slots={[7 * l70, 10 * l70]} commas={[]} size={112} col={C.gold} /><span style={{ fontFamily: BEB, fontSize: 70, color: C.gold, marginLeft: 12 }}>LAKH</span></div>
            <div style={{ marginTop: 10, fontFamily: SANS, fontWeight: 800, fontSize: 28, color: C.white, opacity: p(t, w("ret70", 1) - 0.1, 0.35, INOUT) }}>20 years at 12%</div>
          </>
        ))}
        <div style={{ position: "absolute", left: 40, right: 40, top: 1300, textAlign: "center", fontFamily: SANS, fontWeight: 600, fontSize: 25, lineHeight: 1.35, color: C.sub, opacity: p(t, K.k15 + 0.4, 0.4, INOUT) }}>Example. Premium depends on age and health.<br />Market returns are not guaranteed.</div>
      </AbsoluteFill>
      <PiP t={t} />
      <Compare t={t} gone={gone} />
      <Whisper t={t} />
    </AbsoluteFill>
  );
};
const Compare: React.FC<{ t: number; gone: number }> = ({ t, gone }) => {
  const u = sp(t, K.same - 0.08, { damping: 16, stiffness: 130 });
  if (u <= 0 || gone >= 1) return null;
  const row = (at: number, inAt: number, label: string, from: string, to: string, badge: string, col: string, top: number) => {
    const q = sp(t, inAt, { damping: 16, stiffness: 140 });
    const b = sp(t, at, { damping: 12, stiffness: 170 });
    return (
      <div style={{ position: "absolute", left: 36, right: 36, top, height: 290, borderRadius: 32, background: "rgba(255,255,255,0.05)", border: `2px solid ${col}88`, opacity: Math.min(1, q * 1.4), transform: `translateY(${(1 - q) * 50}px)` }}>
        <div style={{ position: "absolute", left: 34, top: 24, fontFamily: SANS, fontWeight: 800, fontSize: 32, letterSpacing: "0.03em", color: C.white }}>{label}</div>
        <div style={{ position: "absolute", left: 34, top: 114, fontFamily: BEB, fontSize: 84, lineHeight: "120px", color: C.coral, whiteSpace: "nowrap" }}>{from}</div>
        <svg width={84} height={60} viewBox="0 0 84 60" style={{ position: "absolute", left: 378, top: 144 }}><path d="M6,30 H70 M48,8 L72,30 L48,52" fill="none" stroke={C.white} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p(t, at - 0.15, 0.4, INOUT)} /></svg>
        <div style={{ position: "absolute", left: 484, top: 108, fontFamily: BEB, fontSize: 108, lineHeight: "130px", color: col, whiteSpace: "nowrap", opacity: Math.min(1, b * 1.6), transform: `scale(${0.8 + 0.2 * b})`, transformOrigin: "0 50%", textShadow: `0 0 26px ${col}88` }}>{to}</div>
        {b > 0 && <div style={{ position: "absolute", right: 24, top: -30, padding: "4px 24px 6px", borderRadius: 20, background: col, color: "#06251F", fontFamily: BEB, fontSize: 62, lineHeight: 1.05, opacity: Math.min(1, b * 1.6), transform: `scale(${1.5 - 0.5 * b}) rotate(-3deg)`, boxShadow: `0 0 34px ${col}88` }}>{badge}</div>}
      </div>
    );
  };
  return (
    <AbsoluteFill style={{ ...stageMask, ...focus(gone, 20, 0.4), opacity: 1 - gone }}>
      <div style={{ position: "absolute", left: 50, top: 436, width: 980, height: 880, borderRadius: 44, boxSizing: "border-box", ...glassDark(44), background: "linear-gradient(160deg, rgba(18,30,64,0.98), rgba(7,11,28,0.98))", border: `3px solid ${C.emerald}`, boxShadow: "0 0 60px rgba(45,212,191,0.3), 0 40px 90px rgba(0,0,0,0.6)", opacity: Math.min(1, u * 1.5), transform: `translateY(${(1 - u) * 90}px)` }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 40, textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: 38, color: C.white }}>You pay <span style={{ color: C.gold }}>₹1,00,000 a year</span> either way</div>
        <div style={{ position: "absolute", left: 70, top: 120, fontFamily: SANS, fontWeight: 800, fontSize: 30, color: C.coral }}>MIXED POLICY</div>
        <div style={{ position: "absolute", left: 522, top: 120, fontFamily: SANS, fontWeight: 800, fontSize: 30, color: C.emerald }}>TERM + SIP</div>
        {row(K.x10, K.same + 0.04, "LIFE COVER", "₹10 LAKH", "₹1 CRORE", "10X", C.emerald, 200)}
        {row(K.x2, K.same + 0.18, "MONEY AFTER 20 YEARS", "~₹36 LAKH", "~₹70 LAKH", "~2X", C.gold, 540)}
      </div>
    </AbsoluteFill>
  );
};

/* ===================================================================== SCENE 7 — THE GOLDEN RULE */
const Whisper: React.FC<{ t: number }> = ({ t }) => {
  const u = p(t, K.rule - 0.2, 0.4, INOUT);
  if (u <= 0) return null;
  const l1 = p(t, K.rule + 0.05, 0.5);
  const l2 = p(t, K.inv2 - 0.15, 0.5);
  const g = sp(t, K.rule - 0.1, { damping: 15, stiffness: 120 });
  const h = sp(t, K.inv2 - 0.3, { damping: 15, stiffness: 120 });
  return (
    <AbsoluteFill style={{ opacity: u }}>
      <div style={{ position: "absolute", left: 140, top: 380, width: 800, height: 1000, background: "linear-gradient(180deg, rgba(255,240,200,0.15), rgba(255,240,200,0))", clipPath: "polygon(42% 0, 58% 0, 100% 100%, 0 100%)", filter: "blur(18px)" }} />
      <div style={{ position: "absolute", inset: 0, transform: `scale(${0.97 + 0.05 * p(t, K.rule, WIPE - K.rule, INOUT)})`, transformOrigin: "540px 900px" }}>
        <svg width={800} height={340} viewBox="-400 -170 800 340" style={{ position: "absolute", left: 140, top: 520, overflow: "visible" }}>
          <g transform={`translate(-205,${6 * Math.sin(t * 1.2)}) scale(${1.65 * g})`} style={{ filter: "drop-shadow(0 0 16px rgba(45,212,191,0.4))" }}><Shield id="whS" tone="emerald" /></g>
          <g transform={`translate(205,${10 + 6 * Math.sin(t * 1.2 + 2)}) scale(${1.65 * h})`} style={{ filter: "drop-shadow(0 0 16px rgba(245,185,66,0.4))" }}><Coins id="whC" grow={h} /></g>
          <path d="M0,-150 V150" stroke={C.gold} strokeWidth={7} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p(t, K.inv2 - 0.35, 0.6, INOUT)} style={{ filter: "drop-shadow(0 0 12px rgba(245,185,66,0.9))" }} />
        </svg>
        <div style={{ position: "absolute", left: 40, width: 1000, top: 930, textAlign: "center", fontFamily: SANS, fontWeight: 800, letterSpacing: "-0.02em", fontSize: 66, lineHeight: 1.2, color: C.white }}>
          <div style={{ opacity: l1, transform: `translateY(${(1 - l1) * 26}px)` }}>Insurance <span style={{ color: C.emerald }}>protects.</span></div>
          <div style={{ opacity: l2, transform: `translateY(${(1 - l2) * 26}px)`, marginTop: 14 }}>Investment <span style={{ color: C.gold }}>grows.</span></div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ===================================================================== SCENE 8 — LOOK CLOSER, CHECKLIST, FOLLOW */
const BAN = { x: 110, y: 740, w: 860, h: 290 };
const R = 184;
const TURN = K.guide - 0.72; // the brochure turns over
const SceneOutro: React.FC<{ t: number }> = ({ t }) => {
  const inn = sp(t, WIPE + 0.12, { damping: 16, stiffness: 130 });
  const scan = p(t, WIPE + 0.95, TURN - WIPE - 1.1, INOUT);
  const lx = lerp(lerp(-220, 330, p(t, WIPE + 0.25, 0.7, INOUT)), 752, scan);
  const ly = BAN.y + 152 - 10 * Math.sin(scan * Math.PI);
  const lens = p(t, WIPE + 0.2, 0.3, INOUT) * (1 - p(t, TURN - 0.12, 0.25, INOUT));
  const a = 180 * p(t, TURN, 0.5, INOUT);
  const out = p(t, K.guide + 0.1, 0.35, INOUT);
  const bookU = sp(t, K.guide + 0.22, { damping: 14, stiffness: 115 });
  const fy = 14 * Math.sin(t * 1.6);
  const r = rack(t, [[K.cta - 0.05, 99]]);
  const card = (small: string, big: string, col: string, bg: string, border: string, ok = false) => (
    <div style={{ position: "absolute", left: BAN.x, top: BAN.y, width: BAN.w, height: BAN.h, boxSizing: "border-box", borderRadius: 44, background: bg, border: `4px solid ${border}`, boxShadow: "0 26px 60px rgba(30,50,110,0.2)", textAlign: "center", whiteSpace: "nowrap" }}>
      <div style={{ marginTop: 34, fontFamily: SANS, fontWeight: 800, fontSize: 38, color: ok ? "#D7FFF8" : "#64748B" }}>{small}</div>
      <div style={{ fontFamily: BEB, fontSize: 158, lineHeight: 1.08, color: col }}>{big}</div>
    </div>
  );
  return (
    <AbsoluteFill style={arc.wipeMask(t)}>
      <WarmBG t={t} />
      <Floor t={t} op={p(t, WIPE + 0.2, 0.6)} />
      {out < 1 && (
        <AbsoluteFill style={{ ...stageMask, opacity: (1 - out) * Math.min(1, inn * 1.4), transform: `translateY(${(1 - inn) * 60 - 40 * out}px)` }}>
          <div style={{ position: "absolute", inset: 0, transform: `perspective(1600px) rotateX(${a < 90 ? a : a - 180}deg)`, transformOrigin: `540px ${BAN.y + BAN.h / 2}px` }}>
            {a < 90 ? card("Money-back policy", "SAFE + DOUBLE!", C.ink, "linear-gradient(150deg, #FFFFFF, #F1F5FF)", "#fff") : card("The smart move", "TERM + SIP ✓", "#fff", "linear-gradient(150deg, #12A594, #0B7F72)", "#8FF3E4", true)}
          </div>
          {lens > 0 && (
            <div style={{ position: "absolute", inset: 0, opacity: lens }}>
              <AbsoluteFill style={{ clipPath: `circle(${R}px at ${lx}px ${ly}px)` }}>
                <div style={{ position: "absolute", inset: 0, background: "#FFF5F5" }} />
                <div style={{ position: "absolute", left: lx - R, top: ly - 112, width: 2 * R, textAlign: "center", color: C.crimson }}>
                  <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 29 }}>LOW COVER</div>
                  <div style={{ fontFamily: BEB, fontSize: 124, lineHeight: 1 }}>~5%</div>
                  <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 29 }}>RETURN A YEAR</div>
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
      <AbsoluteFill style={{ ...stageMask, ...focus(r, 8, 0.9) }}>
        {bookU > 0 && (
          <>
            <div style={{ position: "absolute", left: 360, top: 470 + fy + (1 - bookU) * 300, opacity: Math.min(1, bookU * 1.5), transform: `scale(${0.85 + 0.15 * bookU})` }}>
              <Book t={t} l1="TERM COVER" l2="CHECKLIST" sub="PROTECT FIRST" emblem={<g transform="translate(100,74) scale(0.92)"><Shield id="bkS" tone="gold" /></g>} />
            </div>
            <div style={{ position: "absolute", left: 370, top: 1000, width: 340, height: 40, borderRadius: "50%", background: "radial-gradient(ellipse, rgba(20,30,70,0.28), rgba(20,30,70,0) 70%)", transform: `scale(${1 - fy / 80})`, opacity: Math.min(1, bookU) }} />
          </>
        )}
        <CommentBar t={t} at={K.comment - 0.25} typeAt={K.kw - 0.25} keyword="TERM" out={K.cta + 0.05} />
      </AbsoluteFill>
      <ProfileCard t={t} at={K.cta + 0.1} click={CLICK} />
      <Sparkles t={t} at={CLICK + 0.05} cx={559} cy={1348} />
    </AbsoluteFill>
  );
};

/* ===================================================================== EDIT */
const SCENES: Scene[] = [
  [0, FLIP + 0.75, SceneGate, 0.3],
  [FLIP, K.split + 0.2, ScenePolicy, 0.01],
  [K.split - 0.25, WIPE + 0.8, SceneSplit, 0.35],
  [WIPE, 999, SceneOutro, 0.01],
];
const BLUE = C.blue;
const TOPS: Top[] = [
  { a: K.hire, b: K.ask - 0.3, pill: "YOU HIRE A GUARD", dot: C.gold, l1: "ONE MAN,", l2: "ONE JOB", c2: C.teal, dark: false },
  { a: K.ask, b: K.laugh - 0.3, pill: "THEN YOU GET GREEDY", dot: C.coral, l1: "SAME MAN,", l2: "TWO JOBS", c2: C.crimson, dark: false },
  { a: K.laugh, b: K.both - 0.3, pill: "UNCLE'S ANSWER", dot: BLUE, l1: "PICK ONE,", l2: "NOT BOTH", c2: BLUE, dark: false },
  { a: K.both, b: FLIP - 0.25, pill: "UNCLE'S WARNING", dot: C.coral, l1: "DO BOTH,", l2: "LOSE BOTH", c2: C.crimson, dark: false },
  { a: FLIP + 0.4, b: K.pay - 0.3, pill: "THE BIGGEST MISTAKE", dot: C.coral, l1: "NEVER MIX", l2: "COVER + INVESTING", c2: C.gold, dark: true },
  { a: K.pay, b: K.split - 0.3, pill: "1 • MIXED POLICY", dot: C.coral, l1: "WHAT ₹1 LAKH", l2: "A YEAR GETS YOU", c2: C.coral, dark: true },
  { a: K.split, b: K.same - 0.3, pill: "2 • THE SMART SPLIT", dot: C.emerald, l1: "NOW SPLIT", l2: "THAT ₹1 LAKH", c2: C.emerald, dark: true },
  { a: K.same, b: K.rule - 0.3, pill: "THE DIFFERENCE", dot: C.gold, l1: "SAME MONEY,", l2: "FAR BETTER DEAL", c2: C.gold, dark: true },
  { a: K.rule, b: WIPE - 0.1, pill: "THE GOLDEN RULE", dot: C.gold, l1: "", dark: true },
  { a: WIPE + 0.4, b: K.guide - 0.2, pill: "CHECK YOUR POLICY", dot: C.coral, l1: "LOOK PAST", l2: "THE PROMISE", c2: C.crimson, dark: false },
  { a: K.guide + 0.1, b: K.cta - 0.3, pill: "FREE CHECKLIST", dot: C.gold, l1: "PROTECT FIRST,", l2: "THEN INVEST", c2: BLUE, dark: false },
  { a: K.cta, b: 999, pill: "FOLLOW FOR MORE", dot: BLUE, l1: "MORE MONEY", l2: "TRUTHS AHEAD", c2: BLUE, dark: false },
];
const steps = (pl: WalkPlan, vol: number): Sfx[] => Array.from({ length: pl.steps }).map((_, k) => [pl.t0 + ((k + 0.95) / pl.steps) * (pl.t1 - pl.t0), "thump", vol, 0.4] as Sfx);
const SFX: Sfx[] = [
  [0.02, "whoosh", 0.35],
  [0.15, "impact", 0.35],
  ...steps(G_IN, 0.15),
  [G_IN.t1 - 0.1, "tick", 0.3],
  [K.guard + 0.35, "chime", 0.3],
  [K.sec60 - 0.15, "tick", 0.45],
  [K.sur - 0.05, "thump", 0.35, 0.6],
  [K.sur + 0.37, "thump", 0.35, 0.6],
  [K.sur, "ding", 0.28],
  [K.unc - 0.15, "pop", 0.3],
  [SWAP, "cash", 0.3],
  [SWAP + 0.8, "alarm", 0.14],
  [SWAP2, "bills", 0.35],
  [SWAP2 + 0.35, "whoosh", 0.2],
  [SWAP2 + 0.9, "whoosh", 0.2],
  [DROP + 0.05, "whoosh2", 0.3],
  [LAND, "impact", 0.45],
  [LAND + 0.05, "coin", 0.35],
  [K.hans + 0.2, "thump", 0.2, 0.5],
  [K.pehra2 - 0.05, "thump", 0.4, 0.6],
  [K.pehra2, "ding", 0.3],
  [K.dhandha, "coin", 0.35],
  [K.both - 0.1, "pop", 0.3],
  [K.naGhar, "glass", 0.35],
  [K.naPaisa, "glass", 0.35],
  [FUSE + 0.1, "whoosh", 0.3],
  [FLIP + 0.1, "whoosh2", 0.45],
  [FLIP + 0.4, "subdrop", 0.5],
  [K.mb - 0.05, "stamp", 0.35],
  [K.endow - 0.05, "stamp", 0.35],
  [K.ins - 0.05, "pop", 0.3],
  [K.inv - 0.05, "coin", 0.3],
  [K.mix, "whoosh2", 0.35],
  [K.mix + 0.2, "buzz", 0.22],
  [K.karke, "stamp", 0.5],
  [K.pay + 0.08, "pop", 0.3],
  ...Array.from({ length: 7 }).map((_, i) => [K.lakh1 - 0.25 + i * 0.3, "tick", 0.22] as Sfx),
  [K.lakh1 + 1.6, "coin", 0.35],
  ...ticks(K.ten - 0.15, 0.7, 5, 0.3),
  [K.ten + 0.4, "lowhit", 0.4],
  ...ticks(K.l36 - 0.2, 0.8, 6, 0.3),
  [K.l36 + 0.5, "lowhit", 0.4],
  [K.split - 0.1, "whoosh", 0.3],
  [K.alag - 0.02, "glass", 0.4],
  [K.term - 0.15, "pop", 0.3],
  [K.cr - 0.25, "whoosh2", 0.3],
  [K.cr + 0.02, "impact", 0.55],
  [K.cr + 0.1, "ding", 0.35],
  [K.sip, "pop", 0.3],
  [K.ret70 + 0.2, "riser", 0.22],
  ...ticks(K.l70 - 0.25, 0.85, 7, 0.3),
  [K.l70 + 0.55, "powerup", 0.35],
  [K.same - 0.05, "whoosh2", 0.35],
  [K.x10, "stamp", 0.45],
  [K.x2, "stamp", 0.45],
  [K.x2 + 0.15, "ding", 0.35],
  [K.rule - 0.2, "subdrop", 0.45],
  [WIPE, "whoosh", 0.45],
  [WIPE + 0.1, "swell", 0.3],
  [TURN, "whoosh2", 0.3],
  [TURN + 0.35, "ding", 0.4],
  [K.guide + 0.2, "powerup", 0.3],
  [K.comment - 0.25, "pop", 0.35],
  ...Array.from({ length: 4 }).map((_, i) => [K.kw - 0.2 + i * 0.14, "key", 0.32] as Sfx),
  [K.kw + 0.42, "ding", 0.32],
  [K.cta + 0.05, "whoosh2", 0.3],
  [CLICK, "click", 0.6],
  [CLICK + 0.1, "bell", 0.45],
];

export const GuardUncleReel = makeStoryReel({ timeline: tl as Timeline, scenes: SCENES, tops: TOPS, sfx: SFX, sfxVolume: 0.65, uiDark: arc.uiDark, vo: "guard-uncle/vo.mp3", music: "guard-uncle/music.wav", dip: [K.rule - 0.1, WIPE], hook: Hook });
