import React from "react";
import { AbsoluteFill, Easing } from "remotion";
import tl from "../timelines/cabtrap.json";
import { Leaves } from "../flatrate/FlatRateReel";
import { BEB, Bubble, C, DarkBG, DEV, Floor, focus, glassDark, GoldText, INOUT, lerp, lightArc, makeStoryReel, p, ProfileCard, SANS, Scene, Sfx, Slots, sp, Sparkles, stageMask, talkOpen, ticks, Timeline, Top, TopPill, WarmBG, wordClock } from "../storykit/kit";
import { Acting, arcs, gaze, hold, Person, routeAt, toChar, WalkPlan } from "../storykit/rig";
import { AirWisps, belt, CabinBack, CabSide, Coffee, Cross, Dapple, Dash, doorPoint, Frame, HANDLE, ITPark, lanyard, Mirror, packBack, packStraps, Rain, rim, Seat, SHIELD, Spit, Splashes, SteeringWheel, Street, Umbrella } from "./Cab";

/*
 * "Corporate health insurance trap — Office Cab Bhaiya" — @niks.finance, 9:16, 60 fps, cut to the Raju v3 voice.
 *
 * The numbers are the ones in the voice: company cover ₹3–5 lakh, big hospital bill ₹8–10 lakh. Labelled as an example on
 * screen; the gap shown (₹3–7 lakh) is 8 − 5 … 10 − 3.
 */
const clock = wordClock(tl as Timeline);
const { w, st, talking } = clock;
export const CABTRAP_SEC = clock.sec;
export const K = {
  cab: w("hook", 10),
  bhaiya: w("hook", 12),
  samjhaya: w("hook", 14),
  sec60: w("hook2", 2),
  tum: w("hook2", 5),
  samajh: w("hook2", 7),
  daily: st("daily"),
  ac: w("daily", 4),
  said: st("said"),
  ask: st("ask"),
  hai: w("ask", 5),
  toh: w("ask2", 0),
  apni: w("ask2", 1),
  kyun: w("ask2", 3),
  laugh: st("laugh"),
  hanse: w("laugh", 1),
  bole: w("laugh", 3),
  sir: st("sir"),
  ye: w("sir", 1),
  nahi: w("sir", 4),
  aapki: w("job", 0),
  naukri: w("job", 1),
  jobEnd: w("job", 3),
  lost: st("lost"),
  chhooti: w("lost", 3),
  rain: st("rain"),
  baarish: w("rain", 2),
  paidal: w("rain", 4),
  chalna: w("rain", 5),
  same: st("same"),
  health: w("same", 3),
  bilkul: w("same", 6),
  isi: w("same", 7),
  cabW: w("same", 8),
  jaisa: w("same", 9),
  cover: st("cover"),
  comp: w("cover", 1),
  c35: w("cover", 3),
  cov: w("cover", 6),
  bill: st("bill"),
  bade: w("bill", 2),
  hosp: w("bill", 3),
  b810: w("bill", 8),
  lakh: w("bill", 9),
  pahunch: w("bill", 10),
  shock: st("shock"),
  jhatka: w("shock", 3),
  badlo: w("layoff", 3),
  layoff: w("layoff", 5),
  zero: st("zero"),
  ye0: w("zero", 2),
  zeroW: w("zero", 4),
  later: st("later"),
  zyada: w("later", 1),
  umar: w("later", 2),
  bimari: w("later", 4),
  policy: w("costly", 1),
  mehngi: w("costly", 2),
  reject: w("reject", 1),
  emerg: st("emerg"),
  medical: w("emerg", 2),
  saalon: w("drain", 1),
  savings: w("drain", 3),
  ek: w("drain", 4),
  raat: w("drain", 5),
  saaf: w("drain", 7),
  bonus: st("bonus"),
  bonusW: w("bonus", 3),
  own: st("own"),
  apne: w("own", 2),
  personal: w("own", 3),
  rakho: w("own", 7),
  young: st("young"),
  pers2: w("young", 4),
  lo: w("young", 7),
  more: st("more"),
  follow: w("follow", 1),
};
const clean = (v: number) => Math.min(1, Math.max(0, v));
const IN = K.daily - 0.42; // the camera is through the door
const RAIN = K.lost - 0.08; // whip-cut to the monsoon
const CARD = K.same - 0.3; // the ID card fills the frame
const BARS = K.cover - 0.22;
const GATE = K.shock - 0.22;
const FORM = K.later - 0.28;
const NIGHT = K.emerg - 0.22;
const OWN = K.bonus - 0.3;
const WIPE = K.young - 0.34;
const CTA = K.more + 0.3;
const CLICK = K.follow + 0.6;
const arc = lightArc(RAIN, WIPE);
const POWER3 = Easing.bezier(0.55, 0.06, 0.68, 0.19);

/* ===================================================================== SCENE 1 — THE DROP-OFF BAY */
const CAB = { x: 590, y: 1405, s: 1.1 };
const N1 = { y: 1420, s: 1.06 };
export const WALK1: WalkPlan = { x0: 34, x1: 236, t0: 0.12, t1: 2.2, steps: 4, ramp: 0.45 };
export const STEP1: WalkPlan = { x0: 236, x1: 268, t0: 2.95, t1: 3.65, steps: 2, ramp: 0.3 };
const DOOR = 2.72;
const doorA = (t: number) => {
  const u = p(t, DOOR, 0.95, Easing.bezier(0.45, 0, 0.18, 1));
  const q = t - DOOR - 0.72;
  return 57 * u + (q > 0 ? 2.4 * Math.sin(q * 7) * Math.exp(-3.4 * q) : 0); // the hinge gives a little and settles
};
const cabBob = (t: number) => 1.3 * Math.sin(t * 2 * Math.PI * 0.45) + 0.4 * Math.sin(t * 23); // engine idling
const nikX = (t: number) => routeAt(t, 0, [WALK1, STEP1]).x;
export const nik1 = (t: number): Acting => {
  const [hx, hy] = doorPoint(HANDLE[0] + 20, HANDLE[1] + 2, doorA(t), 12);
  const grip = toChar(CAB.x + hx * CAB.s, CAB.y + (hy + cabBob(t)) * CAB.s, nikX(t), N1.y, N1.s);
  const g = gaze(t, [[0, 0.7, 0], [1.75, 0.6, 0.6], [2.95, 0.9, -0.1], [K.sec60 - 0.1, 0, 0], [6.55, 0.8, 0.2]], 0.7);
  const inn = p(t, 6.5, 0.8, INOUT);
  return {
    ...g,
    face: 0.36 * p(t, 1.95, 0.5, INOUT) * (1 - 0.7 * hold(t, K.sec60 - 0.15, 6.45, 0.4)),
    smile: 0.55 + 0.3 * hold(t, 3.2, 6.2, 0.4),
    brow: 0.4 * hold(t, K.bhaiya, K.sec60, 0.35),
    lean: 1.4 * hold(t, 2.5, 3.6, 0.5) + 5 * inn,
    head: 2 * hold(t, 3.2, 5.2, 0.5),
    nod: 4 * hold(t, K.samajh - 0.05, K.samajh + 0.2, 0.22),
    R: { to: arcs([[0, 78, -236], [2.02, grip[0], grip[1], 0.5, 0.2]])(t), w: p(t, 1.95, 0.35, INOUT), hand: "fist", hr: -30, hrW: p(t, 2.1, 0.4, INOUT) },
    L: { to: arcs([[0, -72, -282], [K.sec60 - 0.2, -82, -300, 0.5], [6.5, -72, -284, 0.5]])(t), w: 1, bend: 1, hand: "fist", hr: 0, hrW: 1, item: <Coffee hr={0} slosh={2.4 * Math.sin(t * 6.1) * (t < 2.3 ? 1 : 0.35)} /> },
  };
};
export const bhaiWin = (t: number): Acting => {
  const g = gaze(t, [[0, 0.7, 0], [1.3, -0.8, 0.1], [K.sec60, 0, 0], [K.tum + 0.3, -0.6, 0.1]], 2.1);
  return {
    ...g,
    smile: 0.6 + 0.4 * hold(t, 2.9, 9, 0.5),
    squint: 0.3 * hold(t, 3.2, 9, 0.5),
    brow: 0.7 * hold(t, K.bhaiya - 0.1, K.sec60 - 0.4, 0.3),
    lean: -4 * p(t, 1.4, 0.7, INOUT),
    head: -3 * p(t, 1.4, 0.8, INOUT) + 3 * hold(t, K.sec60, 7, 0.5),
    nod: 5 * hold(t, K.samjhaya, K.samjhaya + 0.22, 0.2) + 5 * hold(t, K.samajh, K.samajh + 0.22, 0.2),
    R: { to: arcs([[0, 86, -330], [K.bhaiya - 0.2, 98, -452, 0.62, 0.3], [K.sec60 - 0.25, 90, -334, 0.62, 0.2]])(t), w: 1, hand: "two", hr: 6 + 8 * Math.sin((t - K.bhaiya) * 9) * Math.exp(-1.6 * Math.max(0, t - K.bhaiya)) * (t > K.bhaiya ? 1 : 0), hrW: 1 },
    L: { to: [-74, -262], w: 1 },
  };
};
/** last day: he looks back at Nikhil once, then drives on */
export const bhaiGo = (t: number): Acting => ({
  ...gaze(t, [[0, -0.8, 0.1], [RAIN + 0.75, 0.9, 0]], 1.3),
  smile: t < CARD ? -0.25 : 0.6,
  brow: 0.3,
  browTilt: t < CARD ? 0.4 : 0,
  lean: t < CARD ? -3 : -2,
  R: { to: [84, -262], w: 1 },
  L: { to: [-74, -262], w: 1 },
});
/** Bhaiya behind the wheel of the side-view cab */
export const atWheel = (t: number, id: string, act: (t: number) => Acting, rise = 1) => (ox: number, oy: number) => (
  <>
    <svg width={1120} height={560} viewBox={`${-ox} ${-oy} 1120 560`} style={{ position: "absolute", inset: 0 }}><path d="M212,-300 C206,-342 222,-368 238,-372" fill="none" stroke="#12161E" strokeWidth={13} strokeLinecap="round" /></svg>
    <Person who="cabbie" x={ox + 112} y={oy - 42 + 6 * rise} s={0.7 + 0.035 * rise} id={id} t={t} shadow={false} act={act} front={belt} />
  </>
);
const SceneBay: React.FC<{ t: number }> = ({ t }) => {
  const push = p(t, 0.3, 6.4, INOUT);
  const dive = p(t, 6.72, 0.95, Easing.bezier(0.6, 0, 0.35, 1));
  const cam = 26 * push;
  const s = lerp(1, 1.075, push) * lerp(1, 2.9, dive);
  return (
    <AbsoluteFill style={{ background: "#E9F1FB" }}>
      <AbsoluteFill style={stageMask}>
        <div style={{ position: "absolute", inset: 0, transform: `scale(${s})`, transformOrigin: "418px 1096px", filter: dive > 0.02 ? `blur(${9 * dive}px)` : undefined }}>
          <ITPark t={t} cam={cam} />
          <CabSide
            x={CAB.x} y={CAB.y} s={CAB.s} id="c1" door={doorA(t)} bob={cabBob(t)} sheen={((t * 0.3) % 1.7) * 1.1 - 0.2}
            driver={atWheel(t, "b1", bhaiWin, p(t, 1.4, 0.75, INOUT))}
          />
          <Person who="nikhil" y={N1.y} s={N1.s} id="n1" t={t} ph={0.3} walks={[WALK1, STEP1]} act={nik1} back={packBack} front={(sw) => <>{packStraps}{lanyard(sw)}</>} />
          <div style={{ position: "absolute", inset: 0, transform: `translateX(${-cam * 2.4}px)` }}>
            <Leaves x={1010} y={1560} s={1.05} t={t} />
          </div>
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(125deg, rgba(255,232,194,0.34), rgba(255,232,194,0) 48%)", mixBlendMode: "screen" }} />
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
const Hook: React.FC<{ t: number }> = ({ t }) => {
  const end = 6.95;
  if (t > end + 0.35) return null;
  const out = p(t, end, 0.3, INOUT);
  const at = 2.2;
  const swap = p(t, at - 0.15, 0.3, INOUT);
  const ring = p(t, at - 0.1, 4.6, (x) => x);
  return (
    <div style={{ position: "absolute", inset: 0, opacity: 1 - out, transform: `translateY(${-24 * out}px)` }}>
      <div style={{ position: "absolute", top: 116, left: 0, width: 1080, display: "flex", justifyContent: "center" }}>
        <div style={{ position: "absolute", opacity: 1 - p(t, at - 0.15, 0.15, INOUT), transform: `translateY(${-14 * swap}px)` }}>
          <TopPill dark={false} dot={C.blue} pin={1}>HOW AN OFFICE CAB DRIVER EXPLAINED</TopPill>
        </div>
        {swap > 0 && (
          <div style={{ position: "absolute", opacity: p(t, at, 0.15, INOUT), transform: `translateY(${14 * (1 - swap)}px) scale(${0.8 + 0.2 * sp(t, at - 0.15)})` }}>
            <TopPill dark={false} dot={C.coral} pin={1} pulse={Math.sin(p(t, K.sec60, 0.5) * Math.PI)}>
              <svg width={30} height={30} viewBox="-15 -15 30 30" style={{ marginLeft: -6 }}>
                <circle r={11} fill="none" stroke="rgba(20,26,46,0.15)" strokeWidth={4} />
                <circle r={11} fill="none" stroke={C.coral} strokeWidth={4} strokeDasharray={69.1} strokeDashoffset={69.1 * ring} transform="rotate(-90)" strokeLinecap="round" />
              </svg>
              60 SECONDS
            </TopPill>
          </div>
        )}
      </div>
      {["CORPORATE HEALTH", "INSURANCE TRAP"].map((s, i) => (
        <div key={s} style={{ position: "absolute", top: 178 + i * 100, left: 0, width: 1080, display: "flex", justifyContent: "center", filter: "drop-shadow(0 5px 10px rgba(150,95,10,0.35))" }}>
          <GoldText text={s} w={1000} h={106} size={116} family={BEB} id={`hk${i}`} shine={(t * 0.35) % 1} y={96} spacing={3} />
        </div>
      ))}
    </div>
  );
};

/* ===================================================================== SCENES 2 + 3A — INSIDE THE AC CAB */
const B2 = { x: 285, y: 1620, s: 1.5 };
const N2 = { x: 672, y: 1462, s: 1.2 };
/** road micro-corrections, never more than 6 degrees */
const steer = (t: number) => 3.6 * Math.sin(t * 1.15) + 2.2 * Math.sin(t * 2.3 + 1);
const susp = (t: number) => 2.5 * Math.sin(2 * Math.PI * 0.45 * t) + 0.7 * Math.sin(t * 9.1);
const chuckle = (t: number) => Math.sin(Math.PI * clean((t - K.hanse + 0.05) / 0.3)) ** 2 + 0.7 * Math.sin(Math.PI * clean((t - K.hanse - 0.27) / 0.3)) ** 2;
const FWD = K.said - 0.05;
export const nik2 = (t: number): Acting => {
  const fwd = p(t, FWD, 0.7, INOUT);
  const say = talking(t, ["ask", "ask2"]);
  const g = gaze(t, [[0, 0.7, -0.1], [K.ac - 0.2, 0, -0.4], [FWD - 0.1, -0.7, 0], [K.toh - 0.05, -0.4, -0.2], [K.kyun - 0.1, -0.75, 0], [K.ye, -0.2, 0.7], [K.nahi, -0.7, 0], [K.naukri + 0.1, 0, 0.9]], 1.6);
  const cool = hold(t, K.ac - 0.1, FWD - 0.25, 0.45);
  return {
    ...g,
    blink: Math.max(g.blink, 0.75 * cool),
    smile: 0.6 + 0.35 * cool + 0.15 * hold(t, K.laugh, K.sir, 0.3) - 0.95 * p(t, K.nahi, 0.6, INOUT),
    brow: 0.5 * hold(t, K.ask, K.laugh, 0.35) + 0.8 * p(t, K.naukri, 0.4, INOUT),
    browTilt: 0.6 * p(t, K.naukri, 0.4, INOUT),
    lean: -2.6 * cool - 3 * fwd,
    head: -4 * cool + 3 * hold(t, K.ask, K.laugh, 0.5) - 3 * hold(t, K.kyun - 0.1, K.laugh + 0.2, 0.35),
    open: talkOpen(t, say),
    R: {
      to: arcs([[0, 66, -238], [K.ask - 0.12, 122, -322, 0.55, 0.22], [K.hai - 0.05, 104, -296, 0.42, 0.14], [K.apni - 0.05, 128, -330, 0.45, 0.18], [K.kyun - 0.02, 134, -348, 0.4, 0.14], [K.laugh + 0.15, 66, -238, 0.65, 0.16]])(t),
      w: 1,
      hand: "open",
      hr: lerp(24, -112, hold(t, K.ask - 0.1, K.laugh + 0.15, 0.5)),
      hrW: 1,
    },
    L: { to: arcs([[0, -58, -262], [K.daily + 0.15, -30, -372, 0.6, 0.2], [K.ac - 0.3, -58, -262, 0.65, 0.16]])(t), w: 1, bend: 1, hand: "fist", hr: 0, hrW: 1, item: <Coffee hr={0} slosh={2.2 * Math.sin(t * 5.2)} /> },
  };
};
export const bhai2 = (t: number): Acting => {
  const L = toChar(...rim(202 + steer(t - 0.03)), B2.x, B2.y, B2.s);
  const R = toChar(...rim(-22 + steer(t - 0.03)), B2.x, B2.y, B2.s);
  const say = talking(t, ["sir", "job"]);
  const g = gaze(t, [[0, 0, 0], [K.daily + 1.2, -0.5, 0], [K.ac + 0.5, 0, 0], [K.toh, 0.55, -1], [K.laugh - 0.1, 0.2, 0], [K.sir - 0.1, 0.8, 0.1], [K.ye, 0.7, 0.8], [K.nahi - 0.05, 0, 0], [K.naukri - 0.1, 0.9, 0.1]], 0.2);
  const mir = hold(t, K.toh, K.laugh - 0.1, 0.3);
  const wag = hold(t, K.nahi - 0.02, K.aapki + 0.1, 0.22);
  return {
    ...g,
    smile: 0.35 + 0.35 * mir + 0.5 * hold(t, K.laugh, K.jobEnd + 1, 0.35),
    squint: 0.45 * hold(t, K.laugh, K.sir, 0.25) + 0.15,
    brow: 0.6 * mir + 0.8 * hold(t, K.sir, K.aapki, 0.3),
    lean: 1.5 * Math.sin(t * 0.8) - 2 * chuckle(t) + 3 * p(t, K.sir - 0.1, 0.5, INOUT),
    head: 2.5 * mir - 4 * chuckle(t) + 3 * hold(t, K.sir, K.nahi, 0.4) - 3 * wag,
    nod: -5 * mir + 6 * hold(t, K.naukri, K.naukri + 0.25, 0.2),
    bob: -7 * chuckle(t), // two shoulder bounces
    open: Math.max(0.65 * hold(t, K.hanse - 0.08, K.bole + 0.1, 0.16), talkOpen(t, say)),
    mouthW: 15,
    L: { to: L, w: 1, hand: "fist", hr: 128 + steer(t), hrW: 1 },
    R: {
      to: arcs([[0, R[0], R[1]], [K.ye - 0.2, 152, -286, 0.5, 0.22], [K.nahi - 0.12, 116, -404, 0.45, 0.2], [K.aapki - 0.02, 146, -372, 0.45, 0.2]])(t),
      w: 1,
      hand: t > K.ye - 0.24 ? "point" : "fist",
      hr: t > K.ye - 0.24 ? lerp(lerp(136, 6 + 15 * Math.sin((t - K.nahi) * 15), p(t, K.nahi - 0.1, 0.35, INOUT)), 74, p(t, K.aapki - 0.02, 0.4, INOUT)) : 136 + steer(t),
      hrW: 1,
    },
  };
};
const SceneCabin: React.FC<{ t: number }> = ({ t }) => {
  const settle = p(t, IN, 0.9);
  const fwd = p(t, FWD, 0.7, INOUT);
  const back = p(t, K.laugh + 0.15, 0.5, INOUT);
  const nf = hold(t, FWD + 0.1, K.laugh - 0.1, 0.35); // he has the focus
  const bf = p(t, K.laugh - 0.05, 0.4, INOUT); // the driver has it
  const swing = 6 * Math.sin((t - 0.14) * 2.83) + 3 * Math.sin((t - 0.14) * 1.7 + 1);
  const wh = steer(t);
  const y = susp(t);
  const whip = p(t, RAIN - 0.14, 0.16, POWER3);
  const say1 = sp(t, K.ask - 0.05, { damping: 13, stiffness: 190 });
  const say2 = sp(t, K.sir - 0.05, { damping: 13, stiffness: 190 });
  const act = (tt: number): Acting => {
    const a = bhai2(tt);
    return { ...a, lookX: 0, lookY: -0.1, turn: 0 };
  };
  const ns = N2.s + 0.09 * fwd - 0.05 * back;
  return (
    <AbsoluteFill style={{ background: "#E9F1FB" }}>
      <AbsoluteFill style={stageMask}>
        <div style={{ position: "absolute", inset: 0, transform: `translateX(${-420 * whip}px) scale(${lerp(1.16, 1, settle)})`, transformOrigin: "560px 940px", filter: whip > 0.02 ? `blur(${16 * whip}px)` : undefined }}>
          <div style={{ position: "absolute", inset: 0, transform: `translateY(${y * 0.7}px) scale(${1 + 0.03 * nf - 0.02 * bf})`, transformOrigin: "672px 900px", ...focus(bf, 9, 0.74) }}>
            <CabinBack t={t} />
            <Person who="nikhil" x={N2.x - 10 * fwd} y={N2.y + 34 * fwd - 18 * back} s={ns} id="n2" t={t} ph={0.3} shadow={false} act={nik2} front={lanyard} />
            {/* the laptop bag on his lap */}
            <Frame>
              <g transform={`translate(0,${10 * fwd})`}>
                <path d="M560,1196 C556,1172 576,1162 600,1160 H742 C768,1162 788,1172 784,1196 L796,1420 H548 Z" fill="#2B3750" stroke="#141C2E" strokeWidth={4} />
                <path d="M636,1160 C636,1138 708,1138 708,1160" fill="none" stroke="#141C2E" strokeWidth={9} />
                <path d="M572,1214 H772" stroke="#4A5B7D" strokeWidth={5} strokeDasharray="10 7" />
              </g>
            </Frame>
            <Person who="nikhil" x={N2.x - 10 * fwd} y={N2.y + 34 * fwd - 18 * back} s={ns} id="n2" t={t} ph={0.3} shadow={false} act={nik2} only="arms" />
            <Frame style={{ filter: "blur(2.5px)" }}><Seat x={968} y={1040} s={0.98} tone="#C9A47B" /></Frame>
          </div>
          <Dapple t={t} op={1 - 0.3 * bf} />
          <div style={{ position: "absolute", inset: 0, transform: `translateY(${y}px) scale(${1 + 0.06 * bf - 0.02 * nf})`, transformOrigin: "300px 1150px", ...focus(nf, 3.4, 0.94) }}>
            <Frame><Seat x={B2.x} y={1040} s={1.1} tone="#C9A47B" /></Frame>
            <Person who="cabbie" x={B2.x} y={B2.y} s={B2.s} id="b2" t={t} shadow={false} act={bhai2} front={belt} />
            <Frame><SteeringWheel a={wh} /></Frame>
            <Person who="cabbie" x={B2.x} y={B2.y} s={B2.s} id="b2" t={t} shadow={false} act={bhai2} only="arms" />
          </div>
          <div style={{ position: "absolute", inset: 0, transform: `translateY(${y * 1.1}px)` }}>
            <Mirror t={t} swing={swing}>
              <div style={{ position: "absolute", inset: 0, transform: "scaleX(-1)" }}><Person who="cabbie" x={128} y={604} s={1.15} id="b3" t={t} shadow={false} act={act} /></div>
            </Mirror>
            <Frame><Dash t={t} board={hold(t, K.ye - 0.05, K.nahi, 0.25)} /></Frame>
          </div>
          <AirWisps t={t} op={1 - 0.75 * Math.max(bf, nf)} />
          <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse 80% 30% at 50% 76%, rgba(45,212,191,0.14), rgba(45,212,191,0))" }} />
        </div>
        <div style={{ position: "absolute", inset: 0, opacity: 1 - whip }}>
          <Bubble x={452} y={560} w={590} h={166} tail={[700, 776]} u={say1} out={p(t, K.laugh - 0.12, 0.25, INOUT)}>
            <div style={{ fontFamily: DEV, fontWeight: 800, fontSize: 45, lineHeight: 1.24, color: C.ink }}>जब कंपनी की कैब है, तो<br /><span style={{ color: "#1D4ED8" }}>अपनी गाड़ी क्यों लूँ?</span></div>
          </Bubble>
          <Bubble x={40} y={560} w={480} h={166} tail={[318, 762]} u={say2}>
            <div style={{ fontFamily: DEV, fontWeight: 800, fontSize: 46, lineHeight: 1.24, color: C.ink }}>ये कैब आपकी नहीं —<br /><span style={{ color: "#DC2626", opacity: p(t, K.aapki - 0.05, 0.2) }}>आपकी नौकरी की है!</span></div>
          </Bubble>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ===================================================================== SCENE 3B — THE DAY THE JOB ENDS */
const N3 = { y: 1424, s: 1.06 };
const GO = RAIN + 0.1;
export const WALK3: WalkPlan = { x0: 300, x1: 470, t0: K.paidal - 0.1, t1: K.same + 0.35, steps: 4, ramp: 0.5 };
export const nik3 = (t: number): Acting => {
  const g = gaze(t, [[0, 0.9, 0], [K.chhooti + 0.4, 0, -0.7], [K.rain + 0.35, 0, 0], [K.paidal - 0.15, 0.4, 0.6]], 1.2);
  const call = hold(t, RAIN + 0.12, K.chhooti + 0.3, 0.4);
  const sad = p(t, K.chhooti + 0.35, 0.6, INOUT);
  const cold = p(t, K.rain, 0.5, INOUT);
  return {
    ...g,
    face: 0.55 * (1 - p(t, K.chhooti + 0.3, 0.5, INOUT)),
    smile: -0.3 - 0.45 * sad,
    brow: 0.9 - 0.3 * sad,
    browTilt: 0.3 + 0.6 * sad,
    open: 0.62 * hold(t, RAIN + 0.05, K.chhooti + 0.3, 0.25) + 0.25 * hold(t, K.baarish, K.paidal, 0.3),
    mouthW: 11,
    lean: 4 * call + 4 * p(t, K.paidal - 0.3, 0.6, INOUT),
    head: 3 * call + 5 * sad,
    bob: 1.5 * cold + 0.9 * Math.sin(t * 38) * cold, // shoulders hunch, a small shiver
    R: { to: arcs([[0, 84, -238], [RAIN + 0.05, 142, -418, 0.5, 0.2], [K.chhooti + 0.28, 80, -240, 0.7, 0.14], [K.rain + 0.12, -36, -306, 0.65, 0.2]])(t), w: hold(t, RAIN - 0.3, 99, 0.3), bend: 1 - 2 * p(t, K.chhooti + 0.72, 0.32, INOUT), hand: "open", hr: lerp(lerp(-118, 0, p(t, K.chhooti + 0.28, 0.6, INOUT)), 96, p(t, K.rain + 0.12, 0.6, INOUT)), hrW: 1 },
    L: { to: arcs([[0, -82, -238], [K.rain + 0.2, 34, -288, 0.65, 0.2]])(t), w: p(t, K.rain + 0.05, 0.4, INOUT), bend: 1, hand: "open", hr: -96, hrW: p(t, K.rain + 0.2, 0.5, INOUT) },
  };
};
const cab3 = (t: number) => {
  const q = Math.max(0, t - GO);
  return 640 + 210 * q + 780 * q * q;
};
const WET = { top: ["#3F77CC", "#2453AC", "#183D88"] as [string, string, string], hair: "#0F1218", lock: "#1B212C", pants: ["#1D2940", "#111A2C"] as [string, string], skin: ["#CFA083", "#AF7D60", "#8F614A"] as [string, string, string] };
const SceneRain: React.FC<{ t: number }> = ({ t }) => {
  const inn = p(t, RAIN, 0.3);
  const x = cab3(t);
  const v = clean((t - GO) / 0.9);
  const nx = routeAt(t, 300, [WALK3]).x;
  const zoom = p(t, CARD - 0.12, 0.62, Easing.bezier(0.6, 0, 0.3, 1));
  const cam = 60 * p(t, RAIN, 4, INOUT);
  const flash = 0.28 * Math.sin(Math.PI * clean((t - K.chhooti + 0.05) / 0.5)) ** 2;
  const lampY = 1405 - 262 * 0.98;
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg,#141D31 0%,#1E293B 30%,#334155 62%,#1B2539 80%,#0F172A 100%)" }}>
      <div style={{ position: "absolute", inset: 0, transform: `translateX(${320 * (1 - inn)}px)`, filter: inn < 0.97 ? `blur(${14 * (1 - inn)}px)` : undefined }}>
        <div style={{ position: "absolute", inset: 0, transform: `scale(${lerp(1.03, 1, inn) * lerp(1, 5.4, zoom)})`, transformOrigin: `${nx + 6}px 1118px`, filter: zoom > 0.03 ? `blur(${7 * zoom}px)` : undefined }}>
          <Street t={t} cam={cam} />
          <Rain t={t} n={90} len={34} speed={1500} w={2} op={0.35} seed={3} blur={1} />
          {x < 2100 && (
            <>
              {/* reflections and the red streaks the tail lamps leave in the mist */}
              <Frame>
                <defs>
                  <linearGradient id="tail" x1={x - 500 - 900 * v} y1="0" x2={x - 490} y2="0" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#EF4444" stopOpacity="0" /><stop offset="1" stopColor="#FF6A5A" stopOpacity="0.95" /></linearGradient>
                </defs>
                <g style={{ filter: "blur(6px)" }}>
                  <path d={`M${x - 500 - 900 * v},${lampY + 4} C${x - 760},${lampY - 6} ${x - 600},${lampY - 12} ${x - 494},${lampY - 14} L${x - 494},${lampY + 24} C${x - 600},${lampY + 22} ${x - 760},${lampY + 12} ${x - 500 - 900 * v},${lampY + 6} Z`} fill="url(#tail)" />
                  <path d={`M${x - 520 - 500 * v},1424 C${x - 640},1418 ${x - 560},1416 ${x - 440},1416 L${x - 440},1450 C${x - 560},1456 ${x - 640},1450 ${x - 520 - 500 * v},1430 Z`} fill="url(#tail)" opacity={0.6} />
                </g>
              </Frame>
              <div style={{ position: "absolute", inset: 0, filter: "brightness(0.74) saturate(0.9)" }}>
                <CabSide x={x} y={1405} s={0.98} id="c3" rot={(x - 640) * 0.7} bob={2 * Math.sin(t * 21)} pitch={-1.5 * hold(t, GO, GO + 0.9, 0.35)} lamps={0} driver={atWheel(t, "b3", bhaiGo)} />
              </div>
              <Frame>
                <ellipse cx={x - 490} cy={lampY} rx={80} ry={60} fill="#EF4444" opacity={0.5} style={{ filter: "blur(20px)" }} />
                {[-315, 315].map((wx) => Array.from({ length: 12 }).map((_, i) => {
                  const u = (t * 2.6 + i / 12) % 1;
                  return <circle key={`${wx}${i}`} cx={x + wx * 0.98 - 60 - 190 * u} cy={1400 - (30 + 90 * ((i * 7) % 5) / 5) * Math.sin(Math.PI * u)} r={7 * (1 - u) + 2} fill="#C9DCF6" opacity={0.6 * v * (1 - u)} />;
                }))}
              </Frame>
            </>
          )}
          {/* stretched reflection under his shoes */}
          <Frame style={{ filter: "blur(7px)" }}><path d={`M${nx - 52},1432 C${nx - 60},1452 ${nx - 48 + 5 * Math.sin(t * 6)},1480 ${nx - 40},1520 L${nx + 40},1520 C${nx + 50 + 5 * Math.sin(t * 5)},1480 ${nx + 60},1452 ${nx + 52},1432 Z`} fill="#1B2F5C" opacity={0.7} /></Frame>
          <Person who="nikhil" y={N3.y} s={N3.s} id="n3" t={t} ph={0.3} walks={[WALK3]} act={nik3} look={WET} back={packBack} front={(sw) => <>{packStraps}{lanyard(sw)}</>} />
          {/* rain breaking on his head and shoulders, drips from the hair */}
          <Frame>
            {Array.from({ length: 10 }).map((_, i) => {
              const c = t * 3.4 + i * 0.37;
              const u = c % 1;
              const k = Math.floor(c) + i * 13;
              const a = [[-62, -412], [58, -414], [-34, -560], [2, -572], [36, -560], [-76, -392], [74, -394], [-16, -570], [20, -570], [50, -540]][i];
              return <g key={i} transform={`translate(${nx + a[0] * 1.06 + ((k * 7) % 11) - 5},${N3.y + a[1] * 1.06 + 4})`}><Spit u={u} /></g>;
            })}
            <Splashes t={t} />
          </Frame>
          <Rain t={t} n={70} len={62} speed={2100} w={3} op={0.5} seed={40} />
        </div>
        <Rain t={t} n={16} len={130} speed={2700} w={7} op={0.28} seed={90} blur={4} />
      </div>
      <div style={{ position: "absolute", inset: 0, background: "#BFD4F5", opacity: flash }} />
    </AbsoluteFill>
  );
};

/* ===================================================================== THE DARK HALF: SHARED */
const Night: React.FC<{ t: number; beams?: number }> = ({ t, beams = 0 }) => (
  <>
    <DarkBG t={t} beams={beams} />
    <div style={{ position: "absolute", left: 560, top: -200, width: 900, height: 900, borderRadius: "50%", background: "radial-gradient(circle, rgba(26,75,255,0.26), rgba(26,75,255,0) 68%)" }} />
    <Floor t={t} op={0.8} />
  </>
);
const sweep = (t: number, at: number, w: number, h: number, r = 32) => {
  const u = p(t, at, 1.1, INOUT);
  return u > 0 && u < 1 ? (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", borderRadius: r, pointerEvents: "none" }}>
      <div style={{ position: "absolute", left: lerp(-0.4, 1.2, u) * w, top: -20, width: 0.18 * w, height: h + 40, transform: "skewX(-25deg)", background: "rgba(255,255,255,0.14)" }} />
    </div>
  ) : null;
};
/** a hit: ±4 px, gone in 0.35 s */
const shake = (t: number, at: number) => (t < at || t > at + 0.45 ? [0, 0] : [4 * Math.sin((t - at) * 95) * Math.exp(-9 * (t - at)), 4 * Math.cos((t - at) * 82) * Math.exp(-9 * (t - at))]);
const Face: React.FC<{ t: number; col: string; size: number; id: string; act: (t: number) => Acting; look?: React.ComponentProps<typeof Person>["look"]; style?: React.CSSProperties; round?: boolean }> = ({ t, col, size, id, act, look, style, round = true }) => {
  const k = size / 154;
  return (
    <div style={{ position: "absolute", width: size, height: size, borderRadius: round ? "50%" : 26, overflow: "hidden", border: `5px solid ${col}`, background: "linear-gradient(180deg, #EAF1FF, #FAF4E6)", boxSizing: "border-box", ...style }}>
      <Person who="nikhil" x={size / 2 - 5} y={362 * k} s={0.6 * k} id={id} t={t} shadow={false} act={act} look={look} front={lanyard} />
    </div>
  );
};

/* ===================================================================== SCENE 4 — THE ID CARD FLIPS: OFFICE COVER = THIS CAB */
const CW = 440;
const CH = 620;
const idFace = (t: number): Acting => ({ ...gaze(t, [[0, 0, 0]], 0.5), smile: 0.6 });
const IdFront: React.FC<{ t: number }> = ({ t }) => (
  <div style={{ position: "absolute", inset: 0, borderRadius: 34, background: "linear-gradient(160deg,#FFFFFF,#E3ECFA)", border: "3px solid #B9CBE8", boxSizing: "border-box", overflow: "hidden" }}>
    <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 108, background: "linear-gradient(90deg,#1D4ED8,#2F6BFF)" }} />
    <div style={{ position: "absolute", left: 160, top: 22, width: 114, height: 22, borderRadius: 12, background: "#0B1636" }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 52, textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: 32, letterSpacing: "0.12em", color: "#fff" }}>EMPLOYEE</div>
    <Face t={t} col="#2F6BFF" size={236} id="idf" act={idFace} round={false} style={{ left: 99, top: 138 }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 388, textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: 50, color: C.ink, letterSpacing: "-0.02em" }}>Nikhil</div>
    <div style={{ position: "absolute", left: 30, right: 30, top: 462, textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: 25, color: "#1D4ED8", letterSpacing: "0.04em" }}>EMP ID • CORP HEALTH</div>
    <svg width={CW} height={80} viewBox={`0 0 ${CW} 80`} style={{ position: "absolute", left: -3, top: 518 }}>
      {Array.from({ length: 34 }).map((_, i) => <path key={i} d={`M${72 + i * 9},4 v58`} stroke="#1E293B" strokeWidth={2 + ((i * 7) % 4)} />)}
    </svg>
  </div>
);
const IdBack: React.FC = () => (
  <div style={{ position: "absolute", inset: 0, borderRadius: 34, background: "linear-gradient(155deg,#2C6BF2,#173FA8 60%,#102C78)", border: "3px solid #8DB4FF", boxSizing: "border-box", overflow: "hidden" }}>
    <svg width={CW} height={300} viewBox={`0 0 ${CW} 300`} style={{ position: "absolute", left: -3, top: 34 }}>
      <g transform="translate(220,150) scale(0.72)"><path d={SHIELD} fill="rgba(255,255,255,0.16)" stroke="#CFE0FF" strokeWidth={9} strokeLinejoin="round" /><Cross s={2.5} /></g>
    </svg>
    <div style={{ position: "absolute", left: 0, right: 0, top: 324, textAlign: "center", fontFamily: BEB, fontSize: 84, lineHeight: 0.98, color: "#fff", letterSpacing: "0.02em" }}>OFFICE HEALTH<br />INSURANCE</div>
    <div style={{ position: "absolute", left: 52, right: 52, top: 520, height: 52, borderRadius: 26, background: "rgba(255,255,255,0.16)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 800, fontSize: 26, color: "#DCE8FF" }}>GROUP COVER</div>
  </div>
);
const SceneCard: React.FC<{ t: number }> = ({ t }) => {
  const inn = p(t, CARD, 0.7);
  const a = 180 * p(t, K.health - 0.12, 0.62, INOUT);
  const lift = Math.sin(Math.PI * p(t, K.health - 0.12, 0.62, INOUT));
  const mv = p(t, K.bilkul - 0.12, 0.7, INOUT);
  const cabIn = sp(t, K.isi - 0.12, { damping: 14, stiffness: 120 });
  const job = sp(t, K.bilkul + 0.02, { damping: 13, stiffness: 170 });
  const eq = sp(t, K.jaisa - 0.05, { damping: 11, stiffness: 210 });
  const out = p(t, BARS - 0.1, 0.24, INOUT);
  const pend = (ph: number, at: number) => 1.6 * Math.sin(t * 2.1 + ph) + 7 * Math.exp(-1.5 * Math.max(0, t - at)) * Math.sin((t - at) * 4.2) * (t > at ? 1 : 0);
  const s = lerp(lerp(0.5, 1, inn), 0.6, mv);
  const cx = lerp(540, 792, mv);
  const cy = lerp(880, 936, mv) - 30 * Math.sin(Math.PI * mv);
  const strap = (x: number, y0: number, x1: number, y1: number, col: string, op: number) => <path d={`M${x},${y0} C${x},${(y0 + y1) / 2} ${x1},${(y0 + y1) / 2} ${x1},${y1}`} fill="none" stroke={col} strokeWidth={9} strokeLinecap="round" opacity={op} />;
  const thA = pend(0.4, K.bilkul + 0.45);
  const thB = pend(2.2, K.isi + 0.25);
  return (
    <AbsoluteFill>
      <Night t={t} />
      <AbsoluteFill style={{ ...stageMask, opacity: 1 - out, transform: `translateY(${-50 * out}px)` }}>
        {/* the ID card: from his neck to the middle of the frame, then it turns over */}
        <div style={{ position: "absolute", inset: 0, transform: `rotate(${thA * mv + (1 - mv) * 1.4 * Math.sin(t * 1.9)}deg)`, transformOrigin: `${lerp(540, 640, mv)}px ${lerp(300, 560, mv)}px`, opacity: p(t, CARD, 0.3, INOUT) }}>
          <Frame>
            <g opacity={1 - Math.min(1, mv * 4)}>
              <path d={`M${540 - 170},340 C${540 - 110},470 ${540 - 40},530 540,${cy - (CH / 2) * s + 28}`} fill="none" stroke="#2F6BFF" strokeWidth={22} />
              <path d={`M${540 + 170},340 C${540 + 110},470 ${540 + 40},530 540,${cy - (CH / 2) * s + 28}`} fill="none" stroke="#1D4ED8" strokeWidth={22} />
            </g>
            {strap(640, 560, cx, cy - (CH / 2) * s + 12, "#F5B942", mv)}
            <ellipse cx={cx} cy={lerp(1290, 1240, mv)} rx={(200 - 60 * lift) * s} ry={18} fill="#000" opacity={0.45} style={{ filter: "blur(10px)" }} />
          </Frame>
          <div style={{ position: "absolute", left: cx - CW / 2, top: cy - CH / 2 - 26 * lift, width: CW, height: CH, transform: `perspective(1200px) scale(${s * (1 + 0.07 * lift)}) rotateY(${a < 90 ? a : a - 180}deg)`, filter: `drop-shadow(0 26px 40px rgba(0,0,0,0.55)) drop-shadow(0 0 ${30 * mv + 16}px rgba(47,107,255,0.4))` }}>
            {a < 90 ? <IdFront t={t} /> : <IdBack />}
            {sweep(t, K.health + 0.55, CW, CH, 34)}
          </div>
        </div>
        {cabIn > 0 && (
          <div style={{ position: "absolute", inset: 0, transform: `rotate(${thB}deg)`, transformOrigin: "440px 560px" }}>
            <Frame>
              {strap(440, 560, 288, 790, "#F5B942", Math.min(1, cabIn))}
              <ellipse cx={288} cy={1240} rx={150} ry={16} fill="#000" opacity={0.45 * cabIn} style={{ filter: "blur(10px)" }} />
            </Frame>
            <div style={{ position: "absolute", left: 88, top: 784, width: 400, height: 306, borderRadius: 32, background: "linear-gradient(180deg,#26334C,#3E5071 62%,#1D2940 63%)", border: "3px solid #8DB4FF", boxSizing: "border-box", overflow: "hidden", transform: `scale(${0.6 + 0.4 * cabIn})`, transformOrigin: "200px 0px", opacity: Math.min(1, cabIn * 1.5), boxShadow: "0 26px 50px rgba(0,0,0,0.5)" }}>
              <CabSide x={196} y={258} s={0.35} id="c4" rot={t * 260} bob={2 * Math.sin(t * 9)} driver={atWheel(t, "b4", bhaiGo)} />
            </div>
          </div>
        )}
        {job > 0 && (
          <div style={{ position: "absolute", left: 0, width: 1080, top: 510, display: "flex", justifyContent: "center", transform: `scale(${0.6 + 0.4 * job})`, transformOrigin: "540px 40px", opacity: Math.min(1, job * 1.5) }}>
            <div style={{ padding: "12px 46px 6px", borderRadius: 22, background: "linear-gradient(180deg,#FFE7A6,#F5B942 55%,#C98A2E)", fontFamily: BEB, fontSize: 74, lineHeight: 1.05, letterSpacing: "0.04em", color: "#2A1B05", boxShadow: "0 18px 40px rgba(245,185,66,0.28)" }}>YOUR JOB</div>
          </div>
        )}
        <div style={{ position: "absolute", left: 440, width: 200, top: 870, textAlign: "center", fontFamily: BEB, fontSize: 150, lineHeight: 1, color: C.gold, opacity: Math.min(1, eq * 1.4), transform: `scale(${eq})` }}>=</div>
        <div style={{ position: "absolute", left: 60, width: 960, top: 1282, textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: 48, letterSpacing: "-0.02em", color: C.white, opacity: p(t, K.jaisa, 0.35), transform: `translateY(${20 * (1 - p(t, K.jaisa, 0.45))}px)` }}>
          Both hang on <span style={{ color: C.gold }}>one thing.</span>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ===================================================================== SCENE 5 — ₹3–5 LAKH vs ₹8–10 LAKH */
const BASE = 1300;
const PX = 61; // pixels per lakh
const g1 = (t: number) => p(t, K.comp - 0.1, K.c35 + 0.25 - K.comp, Easing.bezier(0.35, 0, 0.12, 1));
const g2 = (t: number) => p(t, K.hosp - 0.1, K.b810 + 0.12 - K.hosp, Easing.bezier(0.45, 0, 0.12, 1));
export const nikBar = (t: number): Acting => {
  const g = gaze(t, [[0, 0, 0], [K.c35 + 0.3, 0, 0.8], [K.bill, 0, 0], [K.hosp - 0.05, 0.9, 0.3], [K.b810 - 0.5, 0.9, -0.7], [K.pahunch + 0.4, 0, 0]], 0.9);
  const joy = hold(t, K.c35 - 0.1, K.bill + 0.2, 0.4);
  const shock = p(t, K.b810 - 0.2, 0.45, INOUT);
  return {
    ...g,
    smile: 0.55 + 0.4 * joy - 1.2 * shock,
    squint: 0.35 * joy,
    brow: 0.3 * joy + shock,
    browTilt: 0.6 * shock,
    open: 0.55 * hold(t, K.b810 - 0.05, K.pahunch + 0.3, 0.2),
    mouthW: 11,
    lean: -5 * shock + 1.5 * Math.sin(t * 1.3),
    head: 2 * joy - 3 * shock,
    bob: 1.5 * hold(t, K.comp + 0.02, K.c35 - 0.2, 0.25),
    R: { to: arcs([[0, 82, -238], [K.c35 - 0.12, 116, -430, 0.62, 0.34], [K.bill - 0.05, 82, -238, 0.8, 0.36], [K.b810 - 0.12, 62, -500, 0.62, 0.3]])(t), w: hold(t, K.c35 - 0.25, 99, 0.35), hand: t < K.bill + 0.8 ? "thumb" : "open", hr: 0, hrW: hold(t, K.c35 - 0.35, K.bill + 0.75, 0.2) },
    L: { to: arcs([[0, -82, -238], [K.b810 - 0.02, -62, -500, 0.62, 0.3]])(t), w: p(t, K.b810 - 0.25, 0.4, INOUT), hand: "open" },
  };
};
const SceneBars: React.FC<{ t: number }> = ({ t }) => {
  const a = g1(t);
  const b = g2(t);
  const inn = p(t, BARS + 0.05, 0.6);
  const [sx, sy] = shake(t, K.b810 + 0.02);
  const gap = sp(t, K.pahunch - 0.04, { damping: 13, stiffness: 170 });
  const out = p(t, GATE - 0.09, 0.24, INOUT);
  const y1 = BASE - 14 - 5 * PX * a;
  const y2 = BASE - 14 - 10 * PX * b;
  const hot = hold(t, K.b810, 99, 0.3);
  const near = 1 - p(t, K.bill - 0.1, 1.05, INOUT);
  const zoom = 1 + 0.42 * near;
  const bar = (x: number, wd: number, lo: number, hi: number, u: number, id: string, c: string[]) => {
    const top = BASE - 14 - hi * PX * u;
    const mid = BASE - 14 - lo * PX * u;
    return (
      <g>
        <defs>
          <linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={c[0]} /><stop offset="1" stopColor={c[1]} /></linearGradient>
          <pattern id={`${id}h`} width={22} height={22} patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0,0 V22" stroke={c[2]} strokeWidth={12} opacity={0.42} /></pattern>
        </defs>
        <path d={`M${x},${BASE} V${mid} H${x + wd} V${BASE} Z`} fill={`url(#${id})`} />
        <path d={`M${x},${mid} V${top + 18} C${x},${top + 6} ${x + 6},${top} ${x + 18},${top} H${x + wd - 18} C${x + wd - 6},${top} ${x + wd},${top + 6} ${x + wd},${top + 18} V${mid} Z`} fill={c[1]} opacity={0.45} />
        <path d={`M${x},${mid} V${top + 18} C${x},${top + 6} ${x + 6},${top} ${x + 18},${top} H${x + wd - 18} C${x + wd - 6},${top} ${x + wd},${top + 6} ${x + wd},${top + 18} V${mid} Z`} fill={`url(#${id}h)`} />
        <path d={`M${x},${BASE} V${top + 18} C${x},${top + 6} ${x + 6},${top} ${x + 18},${top} H${x + wd - 18} C${x + wd - 6},${top} ${x + wd},${top + 6} ${x + wd},${top + 18} V${BASE}`} fill="none" stroke={c[2]} strokeWidth={4} />
      </g>
    );
  };
  return (
    <AbsoluteFill>
      <Night t={t} beams={0.5 * hot} />
      <AbsoluteFill style={{ ...stageMask, opacity: Math.min(1, inn * 1.3) * (1 - out), transform: `translate(${sx}px,${sy + 50 * (1 - inn) - 40 * out}px)` }}>
        <div style={{ position: "absolute", inset: 0, transform: `translateX(${262 * near}px) scale(${zoom})`, transformOrigin: `278px ${BASE}px` }}>
        <Frame>
          <ellipse cx={278} cy={BASE + 6} rx={210} ry={18} fill="#000" opacity={0.5} style={{ filter: "blur(9px)" }} />
          <ellipse cx={776} cy={BASE + 6} rx={230} ry={18} fill="#000" opacity={0.5} style={{ filter: "blur(9px)" }} />
          <path d={`M${60 - 200 * near},${BASE} H1020`} stroke="rgba(255,255,255,0.35)" strokeWidth={4} strokeLinecap="round" />
          {bar(128, 300, 3, 5, a, "bb", ["#5B93FF", "#1D4ED8", "#A9C7FF"])}
          <g style={{ filter: `drop-shadow(0 0 ${24 * hot}px rgba(248,113,113,0.45))` }} opacity={p(t, K.bill + 0.1, 0.4, INOUT)}>
            {bar(606, 340, 8, 10, b, "rb", ["#F87171", "#B91C1C", "#FFB3AB"])}
            {/* the roof sign: this bar is a hospital */}
            <g transform={`translate(776,${y2 - 44})`}>
              <path d="M-58,44 V-24 C-58,-36 -50,-44 -38,-44 H38 C50,-44 58,-36 58,-24 V44 Z" fill="#fff" stroke="#FFB3AB" strokeWidth={4} />
              <Cross s={1.15} fill="#DC2626" />
            </g>
            {Array.from({ length: 8 }).map((_, i) => {
              const wy = BASE - 74 - i * 62;
              return wy > y2 + 30 && (i < 2 || i > 5) ? [0, 1, 2, 3].map((c) => <path key={`${i}${c}`} d={`M${640 + c * 72},${wy} h44 v30 h-44 Z`} fill="#FFE3DE" opacity={0.28} />) : null;
            })}
          </g>
        </Frame>
        <Person who="nikhil" x={278} y={y1 + 2} s={0.5} id="n5" t={t} ph={0.3} act={nikBar} front={lanyard} />
        <div style={{ position: "absolute", left: 128, width: 300, top: BASE - 14 - 4.55 * PX, textAlign: "center", opacity: p(t, K.c35 - 0.12, 0.25), transform: `scale(${0.7 + 0.3 * sp(t, K.c35 - 0.12, { damping: 11, stiffness: 220 })})` }}>
          <div style={{ fontFamily: BEB, fontSize: 142, lineHeight: 0.95, color: "#fff", textShadow: "0 6px 18px rgba(4,12,40,0.5)" }}>₹3–5</div>
          <div style={{ fontFamily: BEB, fontSize: 62, lineHeight: 1, color: "#DCE8FF", letterSpacing: "0.08em" }}>LAKH</div>
        </div>
        <div style={{ position: "absolute", left: 606, width: 340, top: BASE - 14 - 6.55 * PX, textAlign: "center", opacity: p(t, K.b810 - 0.1, 0.22), transform: `scale(${0.7 + 0.3 * sp(t, K.b810 - 0.1, { damping: 11, stiffness: 220 })})` }}>
          <div style={{ fontFamily: BEB, fontSize: 154, lineHeight: 0.95, color: "#fff", textShadow: "0 6px 22px rgba(60,4,4,0.6)" }}>₹8–10</div>
          <div style={{ fontFamily: BEB, fontSize: 70, lineHeight: 1, color: "#FFE3DE", letterSpacing: "0.08em" }}>LAKH</div>
        </div>
        <div style={{ position: "absolute", left: 78, width: 400, top: BASE + 16, textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: 34, color: "#A9C7FF", opacity: inn }}>COMPANY COVER</div>
        <div style={{ position: "absolute", left: 576, width: 400, top: BASE + 16, textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: 34, color: "#FFB3AB", opacity: p(t, K.bade - 0.1, 0.4) }}>HOSPITAL BILL</div>
        {gap > 0 && (
          <>
            <Frame>
              <g opacity={Math.min(1, gap * 1.4)} stroke={C.gold} fill="none" strokeLinecap="round" strokeWidth={6}>
                <path d={`M444,${BASE - 14 - 5 * PX} H594`} strokeDasharray="4 15" />
                <path d={`M516,${BASE - 24 - 5 * PX} V${lerp(BASE - 24 - 5 * PX, BASE - 4 - 10 * PX, p(t, K.pahunch, 0.5))}`} />
                <path d={`M498,${BASE - 14 - 10 * PX} H534 M500,${BASE - 42 - 5 * PX} L516,${BASE - 22 - 5 * PX} L532,${BASE - 42 - 5 * PX}`} opacity={p(t, K.pahunch + 0.3, 0.2)} />
              </g>
            </Frame>
            <div style={{ position: "absolute", left: 56, top: 470, width: 480, height: 176, ...glassDark(30), border: `2px solid ${C.gold}`, transform: `scale(${0.6 + 0.4 * gap})`, transformOrigin: "460px 176px", opacity: Math.min(1, gap * 1.5), textAlign: "center" }}>
              <div style={{ fontFamily: BEB, fontSize: 100, lineHeight: 1, marginTop: 20, color: C.gold }}>₹3–7 LAKH</div>
              <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 32, color: C.white }}>from your own pocket</div>
              {sweep(t, K.pahunch + 0.3, 480, 176, 30)}
            </div>
          </>
        )}
        </div>
        <div style={{ position: "absolute", left: 0, width: 1080, top: BASE + 98, textAlign: "center", fontFamily: SANS, fontWeight: 700, fontSize: 25, color: "rgba(245,247,255,0.6)", opacity: inn }}>Example • varies by company, city and treatment</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ===================================================================== SCENE 6A — THE BARRIER SLAMS: COVER → ₹0 */
const SLAM = K.layoff + 0.02;
const armA = (t: number) => {
  const up = 87 + 0.8 * Math.sin(t * 2.2) + 7 * hold(t, SLAM - 0.72, SLAM - 0.42, 0.22); // it lifts a little before it drops
  const u = p(t, SLAM - 0.4, 0.4, POWER3);
  const q = t - SLAM;
  return up * (1 - u) + (q > 0 ? 6.5 * Math.abs(Math.sin(q * 9)) * Math.exp(-5.5 * q) : 0);
};
export const alertFace = (t: number): Acting => {
  const g = gaze(t, [[0, 0, 0], [K.shock + 0.6, 0.5, -0.4], [K.badlo - 0.1, 0.7, -0.8], [SLAM + 0.1, 0.5, -0.3], [K.ye0, 0.3, -0.8], [K.zeroW + 0.25, 0, 0]], 1.4);
  const s1 = hold(t, SLAM, K.zero, 0.2);
  const z = p(t, K.zeroW - 0.02, 0.35, INOUT);
  return { ...g, smile: 0.1 - 0.6 * z - 0.3 * s1, brow: 0.5 + 0.6 * s1 + 0.4 * z, browTilt: 0.4 + 0.5 * z, open: 0.5 * hold(t, SLAM, SLAM + 0.55, 0.14) + 0.6 * hold(t, K.zeroW, K.zeroW + 0.6, 0.16), mouthW: 11, nod: -4 * hold(t, SLAM, SLAM + 0.2, 0.12) };
};
const SceneGate: React.FC<{ t: number }> = ({ t }) => {
  const inn = sp(t, GATE + 0.08, { damping: 16, stiffness: 130 });
  const [ax, ay] = shake(t, SLAM);
  const [bx, by] = shake(t, K.zeroW);
  const ang = armA(t);
  const roll = (i: number) => p(t, K.ye0 + i * 0.045, K.zeroW - K.ye0 - 0.22, INOUT);
  const zero = p(t, K.zeroW - 0.04, 0.1);
  const zp = sp(t, K.zeroW - 0.04, { damping: 12, stiffness: 240 });
  const out = p(t, FORM - 0.09, 0.24, INOUT);
  const beat = 0.5 + 0.5 * Math.sin(t * 5.2);
  const row = p(t, SLAM - 0.15, 0.3);
  const say0 = p(t, SLAM + 0.3, 0.45);
  const say = p(t, K.zeroW + 0.12, 0.45);
  const col = zero > 0.5 ? C.crimson : C.emerald;
  return (
    <AbsoluteFill>
      <Night t={t} beams={zero * 0.8} />
      <AbsoluteFill style={{ ...stageMask, opacity: Math.min(1, inn * 1.4) * (1 - out), transform: `translate(${ax + bx}px,${ay + by + 60 * (1 - inn) - 40 * out}px)` }}>
        <div style={{ position: "absolute", left: 56, top: 460, width: 846, height: 400, ...glassDark(40), border: `3px solid ${zero > 0.5 ? "rgba(239,68,68,0.9)" : "rgba(45,212,191,0.55)"}`, boxShadow: `0 30px 80px rgba(0,0,0,0.5), 0 0 ${zero > 0.5 ? 60 : 24}px ${zero > 0.5 ? "rgba(239,68,68,0.45)" : "rgba(45,212,191,0.22)"}` }}>
          <div style={{ position: "absolute", left: 44, top: 36, fontFamily: SANS, fontWeight: 800, fontSize: 40, color: C.white, letterSpacing: "0.02em" }}>COMPANY COVER<div style={{ fontWeight: 700, fontSize: 25, color: C.sub, marginTop: 2 }}>Example amount</div></div>
          <div style={{ position: "absolute", right: 40, top: 30, height: 60, padding: "0 26px", borderRadius: 30, display: "flex", alignItems: "center", gap: 12, background: `${col}26`, border: `2px solid ${col}`, fontFamily: SANS, fontWeight: 800, fontSize: 28, color: zero > 0.5 ? "#FF9C94" : col }}>
            <span style={{ width: 16, height: 16, borderRadius: 8, background: col, transform: `scale(${zero > 0.5 ? 1 : 0.8 + 0.4 * beat})` }} />
            {zero > 0.5 ? "ENDED" : "ACTIVE"}
          </div>
          <div style={{ position: "absolute", left: 0, right: 0, top: 134, height: 250, display: "flex", justifyContent: "center", opacity: 1 - zero, transform: `scale(${1 + 0.012 * beat})` }}>
            <Slots slots={[lerp(5, 10, roll(0)), 10 * roll(1), 10 * roll(2), 10 * roll(3), 10 * roll(4), 10 * roll(5)]} commas={[1, 3]} size={216} col={C.white} />
          </div>
          <div style={{ position: "absolute", left: 0, right: 0, top: 98, textAlign: "center", fontFamily: BEB, fontSize: 290, lineHeight: 1, color: C.crimson, opacity: zero, transform: `scale(${1.35 - 0.35 * zp})`, textShadow: "0 0 40px rgba(239,68,68,0.6)" }}>₹0</div>
          {sweep(t, GATE + 0.6, 846, 400, 40)}
        </div>
        {/* the office gate: a boom barrier with the two words on it */}
        <Frame>
          <defs>
            <linearGradient id="arm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFFFFF" /><stop offset="1" stopColor="#CBD5E1" /></linearGradient>
            <clipPath id="armc"><path d="M-900,-38 H10 C20,-38 26,-30 26,-20 V20 C26,30 20,38 10,38 H-900 C-912,38 -920,30 -920,20 V-20 C-920,-30 -912,-38 -900,-38 Z" /></clipPath>
          </defs>
          <ellipse cx={976} cy={1300} rx={120} ry={16} fill="#000" opacity={0.5} style={{ filter: "blur(8px)" }} />
          <path d="M930,1296 L940,930 C942,912 1010,912 1012,930 L1022,1296 Z" fill="#F5C518" stroke="#8A6A05" strokeWidth={5} strokeLinejoin="round" />
          <path d="M938,1010 L1014,1060 M936,1110 L1018,1164 M933,1210 L1020,1268" stroke="#1E293B" strokeWidth={26} />
          <g transform={`translate(976,985) rotate(${ang})`}>
            <g style={{ filter: "drop-shadow(0 14px 18px rgba(0,0,0,0.5))" }}>
              <path d="M-900,-38 H10 C20,-38 26,-30 26,-20 V20 C26,30 20,38 10,38 H-900 C-912,38 -920,30 -920,20 V-20 C-920,-30 -912,-38 -900,-38 Z" fill="url(#arm)" stroke="#7F1D1D" strokeWidth={4} />
              <g clipPath="url(#armc)">{Array.from({ length: 9 }).map((_, i) => <path key={i} d={`M${-920 + i * 118},44 l40,-88 h58 l-40,88 Z`} fill="#DC2626" />)}</g>
            </g>
          </g>
          <circle cx={976} cy={985} r={27} fill="#1E293B" stroke="#F8FAFC" strokeWidth={6} />
          <circle cx={976} cy={900} r={24} fill={beat > 0.5 ? "#FF5A4E" : "#8F1D1D"} stroke="#3B0A0A" strokeWidth={4} />
          <circle cx={976} cy={900} r={70} fill="#EF4444" opacity={0.25 * beat} style={{ filter: "blur(14px)" }} />
        </Frame>
        {row > 0 && (
          <div style={{ position: "absolute", inset: 0, transform: `rotate(${ang}deg)`, transformOrigin: "976px 985px", opacity: row }}>
            <div style={{ position: "absolute", left: 96, top: 918, width: 780, height: 134, borderRadius: 26, background: "linear-gradient(180deg,#2A0E12,#14060A)", border: `5px solid ${C.crimson}`, boxSizing: "border-box", boxShadow: "0 0 40px rgba(239,68,68,0.5)", display: "flex", alignItems: "center", justifyContent: "center", gap: 22, fontFamily: BEB, fontSize: 96, letterSpacing: "0.03em", color: "#fff", paddingTop: 10 }}>
              <span>LAYOFF</span><span style={{ color: C.crimson }}>/</span><span>JOB SWITCH</span>
            </div>
          </div>
        )}
        <Face t={t} col={zero > 0.5 ? C.crimson : C.gold} size={240} id="n6" act={alertFace} style={{ left: 72, top: 1104, transform: `scale(${sp(t, GATE + 0.35)})`, boxShadow: `0 0 34px ${zero > 0.5 ? "rgba(239,68,68,0.6)" : "rgba(245,185,66,0.4)"}` }} />
        <div style={{ position: "absolute", left: 346, width: 570, top: 1162, fontFamily: SANS, fontWeight: 800, fontSize: 48, lineHeight: 1.2, letterSpacing: "-0.02em", color: C.white }}>
          <div style={{ opacity: say0, transform: `translateX(${-26 * (1 - say0)}px)` }}>The cover goes home</div>
          <div style={{ color: C.coral, opacity: say, transform: `translateX(${-26 * (1 - say)}px)` }}>with the company.</div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ===================================================================== SCENE 6B — BUYING LATER: COSTLY, OR REJECTED */
export const formFace = (t: number): Acting => {
  const g = gaze(t, [[0, 0, 0], [K.zyada, 0.7, 0], [K.bimari, 0.5, 0.7], [K.mehngi - 0.05, 0.6, 1], [K.reject + 0.1, 0, 0]], 2.2);
  const s = p(t, K.bimari - 0.1, 0.6, INOUT);
  const r = p(t, K.reject, 0.4, INOUT);
  return { ...g, smile: 0.5 - 0.6 * s - 0.4 * r, brow: 0.3 + 0.6 * r + 0.4 * hold(t, K.mehngi, K.reject, 0.3), browTilt: 0.5 * s + 0.4 * r, open: 0.5 * hold(t, K.reject + 0.02, K.reject + 0.6, 0.16), mouthW: 11 };
};
const STAMP = K.reject + 0.1;
const SceneForm: React.FC<{ t: number }> = ({ t }) => {
  const inn = sp(t, FORM + 0.05, { damping: 16, stiffness: 120 });
  const [sx, sy] = shake(t, STAMP);
  const old = p(t, K.zyada, 0.8, INOUT);
  const age = lerp(25, 48, p(t, K.zyada - 0.05, 0.85, INOUT));
  const ill = sp(t, K.bimari - 0.05, { damping: 12, stiffness: 210 });
  const pr = p(t, K.mehngi - 0.35, 0.85, INOUT);
  const cost = sp(t, K.mehngi - 0.02, { damping: 11, stiffness: 220 });
  const st1 = p(t, STAMP - 0.16, 0.16, POWER3);
  const sq = t > STAMP ? 1 + 0.05 * Math.sin((t - STAMP) * 26) * Math.exp(-9 * (t - STAMP)) : 1;
  const out = p(t, NIGHT - 0.09, 0.24, INOUT);
  const row = (at: number) => ({ opacity: p(t, at, 0.35), transform: `translateX(${24 * (1 - p(t, at, 0.45))}px)` });
  const lab: React.CSSProperties = { fontFamily: SANS, fontWeight: 800, fontSize: 32, letterSpacing: "0.04em", color: "rgba(20,26,46,0.55)" };
  return (
    <AbsoluteFill>
      <Night t={t} beams={0.7 * p(t, STAMP, 0.3)} />
      <AbsoluteFill style={{ ...stageMask, opacity: Math.min(1, inn * 1.4) * (1 - out), transform: `translate(${sx}px,${sy - 40 * out}px)` }}>
        <div style={{ position: "absolute", left: 130, top: 450, width: 820, height: 900, transform: `translateY(${120 * (1 - inn)}px) rotate(${-1.4 + 0.4 * Math.sin(t * 1.1) + 2 * (1 - inn)}deg)`, borderRadius: 34, background: "linear-gradient(170deg,#FFFEFA,#F1ECE0)", boxShadow: "0 40px 90px rgba(0,0,0,0.6)", overflow: "hidden" }}>
          <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 128, background: "linear-gradient(90deg,#0F766E,#14A394)" }}>
            <svg width={90} height={128} viewBox="-45 -64 90 128" style={{ position: "absolute", left: 30, top: 0 }}><Cross s={1.25} /></svg>
            <div style={{ position: "absolute", left: 136, top: 22, fontFamily: BEB, fontSize: 60, lineHeight: 1, color: "#fff", letterSpacing: "0.03em" }}>PERSONAL HEALTH POLICY</div>
            <div style={{ position: "absolute", left: 138, top: 80, fontFamily: SANS, fontWeight: 800, fontSize: 25, color: "#CFF7F0", letterSpacing: "0.12em" }}>APPLICATION FORM</div>
          </div>
          {/* the same face, 20 years later */}
          <div style={{ position: "absolute", left: 48, top: 168, width: 250, height: 250 }}>
            <Face t={t} col="#14A394" size={250} id="f1" act={formFace} round={false} style={{ left: 0, top: 0 }} />
            <div style={{ position: "absolute", inset: 0, opacity: old }}><Face t={t} col="#C98A2E" size={250} id="f2" act={formFace} round={false} look={{ hair: "#8B919C", lock: "#A9AFBA", skin: ["#DDA67F", "#C48660", "#A06A4C"], top: ["#8496B4", "#5F7192", "#4A5A78"] }} style={{ left: 0, top: 0 }} /></div>
          </div>
          <div style={{ position: "absolute", left: 346, top: 172, ...row(FORM + 0.25) }}>
            <div style={lab}>AGE</div>
            <div style={{ display: "flex", alignItems: "center", gap: 18, height: 150 }}>
              <Slots slots={[Math.floor(age / 10) + clean((age % 10) - 9), age % 10]} commas={[]} size={150} col={C.ink} prefix="" />
              <svg width={150} height={90} viewBox="0 0 150 90" style={{ opacity: old }}><path d="M12,66 C44,62 78,48 112,20 M112,20 L82,22 M112,20 L106,48" fill="none" stroke="#C98A2E" strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" /></svg>
            </div>
          </div>
          <div style={{ position: "absolute", left: 346, top: 372, display: "flex", alignItems: "center", gap: 20, ...row(FORM + 0.35) }}>
            <div style={lab}>ILLNESS</div>
            <div style={{ position: "relative", width: 280, height: 62 }}>
              <div style={{ position: "absolute", inset: 0, borderRadius: 31, background: "#E7F7F3", border: "2px solid #14A394", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 800, fontSize: 30, color: "#0F766E", opacity: 1 - Math.min(1, ill * 1.4) }}>NONE</div>
              <div style={{ position: "absolute", inset: 0, borderRadius: 31, background: "#FDE7E5", border: `2px solid ${C.crimson}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 800, fontSize: 30, color: "#B91C1C", opacity: Math.min(1, ill * 1.4), transform: `scale(${0.7 + 0.3 * ill})` }}>BP • SUGAR</div>
            </div>
          </div>
          <div style={{ position: "absolute", left: 48, right: 48, top: 462, height: 3, background: "rgba(20,26,46,0.12)" }} />
          <div style={{ position: "absolute", left: 48, top: 492, ...row(FORM + 0.45) }}><div style={lab}>PREMIUM</div></div>
          <svg width={820} height={400} viewBox="0 0 820 400" style={{ position: "absolute", left: 0, top: 500, opacity: 1 - 0.72 * st1 }}>
            {[0, 1, 2, 3, 4, 5].map((i) => {
              const u = i < 2 ? p(t, FORM + 0.5 + i * 0.08, 0.5) : p(t, K.mehngi - 0.35 + (i - 2) * 0.13, 0.5);
              const hh = (54 + i * 42) * u;
              const cc = ["#14A394", "#4FAF7C", "#D9A32A", "#E8853B", "#E45A3C", "#DC2626"][i];
              return <path key={i} d={`M${56 + i * 82},330 V${330 - Math.max(12, hh) + 10} q0,-10 10,-10 h44 q10,0 10,10 V330 Z`} fill={cc} opacity={u} />;
            })}
            <path d="M44,332 H556" stroke="rgba(20,26,46,0.3)" strokeWidth={4} strokeLinecap="round" />
          </svg>
          <div style={{ position: "absolute", left: 566, top: 600, width: 230, textAlign: "center", opacity: Math.min(1, cost * 1.4) * (1 - st1), transform: `scale(${0.6 + 0.4 * cost})` }}>
            <svg width={110} height={92} viewBox="-55 -46 110 92"><g transform={`translate(0,${-6 * pr * Math.abs(Math.sin(t * 5))})`}><path d="M0,-38 L40,8 H16 V38 H-16 V8 H-40 Z" fill="#DC2626" /></g></svg>
            <div style={{ fontFamily: BEB, fontSize: 84, lineHeight: 1, color: "#DC2626" }}>COSTLY</div>
          </div>
          {st1 > 0 && (
            <div style={{ position: "absolute", left: 56, top: 590, width: 708, height: 220, transform: `rotate(-9deg) scale(${lerp(2.1, 1, st1) * sq})`, opacity: st1, borderRadius: 26, border: "14px solid #DC2626", boxSizing: "border-box", background: "rgba(255,244,242,0.93)", display: "flex", alignItems: "center", justifyContent: "center", gap: 26, fontFamily: BEB, fontSize: 168, letterSpacing: "0.03em", color: "#DC2626", paddingTop: 14 }}>
              REJECTED
              <svg width={96} height={96} viewBox="-48 -48 96 96" style={{ marginTop: -16 }}><path d="M-30,-30 L30,30 M30,-30 L-30,30" stroke="#DC2626" strokeWidth={19} strokeLinecap="round" /></svg>
            </div>
          )}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ===================================================================== SCENE 7 — YEARS OF SAVINGS, GONE IN ONE NIGHT */
const YEARS = 8;
const SX = 560;
const SW = 400;
const SH = 74;
const sTop = (i: number) => 1392 - (i + 1) * (SH + 6);
const goes = (i: number) => lerp(K.raat - 0.02, K.saaf + 0.28, (YEARS - 1 - i) / (YEARS - 1)); // the newest year goes first
export const nikNight = (t: number): Acting => {
  const g = gaze(t, [[0, 0.6, -0.4], [K.medical + 0.2, -0.3, -0.9], [K.medical + 0.75, 0.7, -0.6], [K.saalon, 0.8, 0.3], [K.raat, 0.9, -0.4], [K.saaf, 0.8, 0.6], [K.saaf + 0.75, 0, 0]], 0.8);
  const fear = p(t, K.medical + 0.1, 0.5, INOUT);
  const gone = p(t, K.saaf - 0.1, 0.5, INOUT);
  return {
    ...g,
    face: 0.4,
    smile: 0.2 - 0.6 * fear - 0.4 * gone,
    brow: 0.4 + 0.6 * fear,
    browTilt: 0.4 * fear + 0.5 * gone,
    open: 0.4 * hold(t, K.medical + 0.15, K.saalon, 0.25) + 0.55 * hold(t, K.raat, K.saaf + 0.6, 0.25),
    mouthW: 11,
    lean: -3 * hold(t, K.medical + 0.1, K.saalon, 0.4) + 5 * hold(t, K.raat, K.saaf + 0.3, 0.45) + 3 * gone,
    head: 5 * gone,
    bob: 4 * gone,
    R: { to: arcs([[0, 84, -238], [K.raat - 0.12, 150, -356, 0.55, 0.2], [K.saaf + 0.06, 60, -506, 0.7, 0.26]])(t), w: p(t, K.raat - 0.2, 0.35, INOUT), hand: "open", hr: -86, hrW: hold(t, K.raat - 0.15, K.saaf - 0.2, 0.36) },
    L: { to: arcs([[0, -84, -238], [K.saaf + 0.12, -60, -506, 0.72, 0.19]])(t), w: p(t, K.saaf - 0.05, 0.35, INOUT), hand: "open" },
  };
};
const ecg = (x: number) => {
  const u = ((x % 270) + 270) % 270;
  if (u > 90 && u < 104) return -26 * Math.sin(((u - 90) / 14) * Math.PI);
  if (u >= 118 && u < 126) return 26 * ((u - 118) / 8);
  if (u >= 126 && u < 142) return lerp(26, -118, (u - 126) / 16);
  if (u >= 142 && u < 160) return lerp(-118, 48, (u - 142) / 18);
  if (u >= 160 && u < 170) return lerp(48, 0, (u - 160) / 10);
  if (u > 192 && u < 222) return -20 * Math.sin(((u - 192) / 30) * Math.PI);
  return 0;
};
const SceneNight: React.FC<{ t: number }> = ({ t }) => {
  const inn = p(t, NIGHT + 0.05, 0.55);
  const [sx, sy] = shake(t, K.medical + 0.12);
  const head = lerp(-60, 1140, p(t, K.medical - 0.25, 1.25, Easing.bezier(0.4, 0, 0.5, 1)));
  const night = p(t, K.ek - 0.05, K.saaf + 0.45 - K.ek, INOUT);
  const strip = p(t, K.ek - 0.35, 0.4);
  const out = p(t, OWN - 0.09, 0.24, INOUT);
  let d = "";
  for (let x = 0; x <= Math.min(1080, head); x += 4) d += `${x ? "L" : "M"}${x},${(600 + ecg(x + 40)).toFixed(1)}`;
  const mx = lerp(170, 910, night);
  const my = 560 - 74 * Math.sin(Math.PI * night);
  return (
    <AbsoluteFill>
      <Night t={t} beams={0.5 * hold(t, K.raat, 99, 0.4)} />
      <AbsoluteFill style={{ ...stageMask, opacity: Math.min(1, inn * 1.3) * (1 - out), transform: `translate(${sx}px,${sy + 40 * (1 - inn)}px)` }}>
        <Frame>
          <defs>
            <linearGradient id="slab" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#FFE7A6" /><stop offset="0.5" stopColor="#F5B942" /><stop offset="1" stopColor="#C98A2E" /></linearGradient>
          </defs>
          <ellipse cx={SX + SW / 2} cy={1398} rx={250} ry={18} fill="#000" opacity={0.5} style={{ filter: "blur(9px)" }} />
          {/* heartbeat line */}
          <g opacity={1 - strip}>
            <path d={d} fill="none" stroke="#EF4444" strokeWidth={9} strokeLinejoin="round" strokeLinecap="round" style={{ filter: "drop-shadow(0 0 16px rgba(239,68,68,0.9))" }} />
            {head < 1080 && head > 0 && <circle cx={head} cy={600 + ecg(head + 40)} r={13} fill="#fff" style={{ filter: "drop-shadow(0 0 18px #EF4444)" }} />}
          </g>
          {/* one night: the moon crosses the sky */}
          <g opacity={strip}>
            <path d="M170,556 Q540,408 910,556" fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth={5} strokeDasharray="3 16" strokeLinecap="round" />
            <circle cx={mx} cy={my} r={76} fill="#F5E6B8" opacity={0.2} style={{ filter: "blur(14px)" }} />
            <path d={`M${mx - 8},${my - 36} a37,37 0 1 0 38,52 a31,31 0 0 1 -38,-52 Z`} fill="#FFF1C1" />
            <text x={170} y={664} textAnchor="middle" style={{ fontFamily: BEB, fontSize: 50, letterSpacing: "0.03em" }} fill="rgba(245,247,255,0.75)">11 PM</text>
            <text x={910} y={664} textAnchor="middle" style={{ fontFamily: BEB, fontSize: 50, letterSpacing: "0.03em" }} fill={night > 0.94 ? C.coral : "rgba(245,247,255,0.75)"}>6 AM</text>
          </g>
          <text x={SX + SW / 2} y={728} textAnchor="middle" style={{ fontFamily: SANS, fontWeight: 800, fontSize: 34, letterSpacing: "0.06em" }} fill={C.gold} opacity={p(t, NIGHT + 0.7, 0.4) * (1 - p(t, K.saaf - 0.1, 0.3))}>YOUR SAVINGS</text>
          <g opacity={p(t, K.saaf + 0.42, 0.3)} transform={`translate(${SX + SW / 2},1070) scale(${0.8 + 0.2 * sp(t, K.saaf + 0.42, { damping: 12, stiffness: 200 })})`}>
            <text y={-6} textAnchor="middle" style={{ fontFamily: BEB, fontSize: 128, letterSpacing: "0.03em" }} fill={C.coral}>NOTHING</text>
            <text y={108} textAnchor="middle" style={{ fontFamily: BEB, fontSize: 128, letterSpacing: "0.03em" }} fill={C.coral}>LEFT</text>
          </g>
          {Array.from({ length: YEARS }).map((_, i) => {
            const y = sTop(i);
            const u = sp(t, NIGHT + 0.12 + i * 0.075, { damping: 15, stiffness: 190 });
            const o = p(t, goes(i), 0.42, Easing.bezier(0.5, 0, 0.7, 0.4));
            const lit = Math.sin(Math.PI * clean((t - K.saalon + 0.05 - i * 0.1) / 0.45));
            const hot = p(t, goes(i) - 0.16, 0.2, INOUT);
            const shape = `M${SX + 14},${y} H${SX + SW - 14} C${SX + SW - 4},${y} ${SX + SW},${y + 5} ${SX + SW},${y + 14} V${y + SH - 14} C${SX + SW},${y + SH - 5} ${SX + SW - 4},${y + SH} ${SX + SW - 14},${y + SH} H${SX + 14} C${SX + 4},${y + SH} ${SX},${y + SH - 5} ${SX},${y + SH - 14} V${y + 14} C${SX},${y + 5} ${SX + 4},${y} ${SX + 14},${y} Z`;
            return (
              <g key={i}>
                <path d={shape} fill="none" stroke="rgba(245,185,66,0.45)" strokeWidth={3} strokeDasharray="10 10" opacity={p(t, goes(i) + 0.1, 0.3)} />
                {o < 1 && (
                  <g transform={`translate(${70 * o + 420 * o * o},${(1 - u) * -160 - 60 * Math.sin(Math.PI * o * 0.8)}) rotate(${16 * o} ${SX + SW / 2} ${y})`} opacity={Math.min(1, u * 1.6) * (1 - o)}>
                    <path d={shape} fill="url(#slab)" stroke="#8A5C10" strokeWidth={3} style={lit > 0.02 ? { filter: `brightness(${1 + 0.28 * lit})` } : undefined} />
                    <path d={shape} fill="#DC2626" opacity={0.75 * hot} />
                    <circle cx={SX + 48} cy={y + SH / 2} r={23} fill="#FFF3CF" stroke="#A97211" strokeWidth={4} />
                    <text x={SX + 48} y={y + SH / 2 + 12} textAnchor="middle" style={{ fontFamily: SANS, fontWeight: 800, fontSize: 32 }} fill="#A97211">₹</text>
                    <text x={SX + SW / 2 + 34} y={y + 55} textAnchor="middle" style={{ fontFamily: BEB, fontSize: 56, letterSpacing: "0.05em" }} fill="#3A2606">{`YEAR ${i + 1}`}</text>
                  </g>
                )}
              </g>
            );
          })}
        </Frame>
        <Person who="nikhil" x={270} y={1398} s={1.02} id="n7" t={t} ph={0.3} act={nikNight} front={lanyard} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ===================================================================== WHISPER — COMPANY COVER = BONUS, YOUR OWN COVER = THE UMBRELLA */
const U = { x: 540, y: 1424, s: 1.02 };
const LET = K.own - 0.2; // the small one floats aside
const RAISE = K.own + 0.12;
const OPEN = K.personal - 0.06;
const small = (t: number): [number, number] => [-88 + 2 * Math.sin(t * 1.6), -276 + 3 * Math.sin(t * 2.2)];
const big = (t: number): [number, number] => {
  const [x, y] = arcs([[0, 104, -214], [RAISE, 88, -278, 0.75, 0.2]])(t);
  return [x + 1.6 * Math.sin(t * 1.5), y + 2.6 * Math.sin(t * 2) - 9 * Math.sin(Math.PI * clean((t - OPEN) / 0.4)) ** 2];
};
export const nikOwn = (t: number): Acting => {
  const g = gaze(t, [[0, -0.2, -0.9], [K.bonusW + 0.1, -0.5, -0.8], [LET + 0.05, -0.9, 0], [RAISE + 0.15, 0.4, -0.6], [OPEN, 0, -1], [K.personal + 0.75, 0, 0]], 1.1);
  const safe = p(t, OPEN + 0.1, 0.6, INOUT);
  const go = p(t, LET, 0.5, INOUT);
  return {
    ...g,
    smile: 0.05 + 0.85 * safe,
    brow: 0.5 - 0.3 * safe,
    browTilt: 0.3 * (1 - safe),
    squint: 0.35 * safe,
    lean: 1.2 * Math.sin(t * 0.9),
    nod: 5 * hold(t, K.rakho, K.rakho + 0.25, 0.22),
    bob: 3 * hold(t, OPEN - 0.15, OPEN + 0.05, 0.16),
    L: { to: arcs([[0, 0, 0], [LET, -16, 84, 0.7, 0.16]])(t).map((v, i) => v + small(t)[i] * (i ? 1 : 1)) as [number, number], w: 1 - 0.999 * p(t, LET + 0.45, 0.6, INOUT), plumb: true, bend: 1, hand: "fist", hr: -8, hrW: 1 - go },
    R: { to: big(t), w: p(t, OWN - 1, 0.3), plumb: true, bend: -1, hand: "fist", hr: lerp(24, 6, p(t, RAISE, 0.6, INOUT)), hrW: 1 },
  };
};
const SceneOwn: React.FC<{ t: number }> = ({ t }) => {
  const inn = p(t, OWN - 0.02, 0.26, INOUT);
  const o1 = p(t, OWN + 0.12, 0.5, Easing.bezier(0.3, 0, 0.2, 1));
  const o2 = Math.min(1.06, sp(t, OPEN, { damping: 12, stiffness: 150, mass: 0.8 }));
  const fly = p(t, LET, 1.1, Easing.bezier(0.45, 0, 0.2, 1));
  const [ax, ay] = small(t);
  const [bx, by] = big(t);
  const sx = lerp(U.x + ax * U.s, 170, fly);
  const sy = lerp(U.y + ay * U.s, 1190, fly) - 150 * Math.sin(Math.PI * fly) + 8 * Math.sin(t * 1.3) * fly;
  const hx = U.x + bx * U.s;
  const hy = U.y + by * U.s;
  const edge1 = U.y + (small(t)[1] - 286) * U.s;
  const edge2 = hy - 292;
  const keep = (x: number, y: number) => !(o2 > 0.1 && y > edge2 - 60 && Math.abs(x - hx + (y - edge2) * 0.12) < 318 * Math.min(1, o2)) && !(fly < 0.2 && o1 > 0.3 && y > edge1 && Math.abs(x - sx) < 170 * o1);
  const tag = sp(t, K.bonusW - 0.06, { damping: 11, stiffness: 200 });
  const lab = sp(t, K.personal + 0.4, { damping: 14, stiffness: 160 });
  return (
    <AbsoluteFill style={{ opacity: 1 }}>
      <Night t={t} />
      <AbsoluteFill style={{ opacity: inn }}>
        <div style={{ position: "absolute", left: 540 - 420, top: 500, width: 840, height: 940, borderRadius: "50%", background: `radial-gradient(ellipse, rgba(45,212,191,${0.26 * Math.min(1, o2)}), rgba(45,212,191,0) 68%)` }} />
        <AbsoluteFill style={stageMask}>
          <Rain t={t} n={70} len={40} speed={1050} w={2.4} op={0.34} seed={12} keep={keep} />
          <Frame><Splashes t={t} n={18} y0={1380} y1={1440} op={0.55} /></Frame>
          <div style={{ position: "absolute", inset: 0, transform: `scale(${0.985 + 0.04 * p(t, OWN, WIPE - OWN, INOUT)})`, transformOrigin: "540px 1000px" }}>
            <Person who="nikhil" x={U.x} y={U.y} s={U.s} id="n8" t={t} ph={0.3} act={nikOwn} front={lanyard} />
            <Frame>
              <g transform={`translate(${sx},${sy}) rotate(${lerp(-7, 9, fly) + 3 * Math.sin(t * 1.7)}) scale(${lerp(U.s, 0.74, fly)})`}>
                <Umbrella o={o1} w={186} len={420} col={["#6FA3FF", "#2456C9", "#163A8F"]} id="u1" />
                {tag > 0 && (
                  <g transform={`translate(${lerp(-148, 0, fly)},${lerp(-288, -276, fly)}) rotate(${lerp(7, -9, fly) + 5 * Math.sin(t * 2.3 - 0.4)}) scale(${tag})`}>
                    <path d="M0,0 V26" stroke="#F5B942" strokeWidth={5} />
                    <path d="M-92,26 H92 C102,26 106,31 106,40 V84 C106,94 102,98 92,98 H-92 C-102,98 -106,94 -106,84 V40 C-106,31 -102,26 -92,26 Z" fill="#F5B942" stroke="#FFF1C1" strokeWidth={4} />
                    <text y={86} textAnchor="middle" style={{ fontFamily: BEB, fontSize: 70, letterSpacing: "0.05em" }} fill="#2A1B05">BONUS</text>
                  </g>
                )}
              </g>
              <g transform={`translate(${hx},${hy}) rotate(${lerp(16, 2, p(t, RAISE, 0.7, INOUT)) + 1.6 * Math.sin(t * 1.5)}) scale(${U.s})`} style={{ filter: `drop-shadow(0 0 ${26 * Math.min(1, o2)}px rgba(45,212,191,0.45))` }}>
                <Umbrella o={Math.max(0.03, o2)} w={330} len={426} emblem col={["#5EEAD4", "#0E9F8E", "#0B6B61"]} id="u2" />
              </g>
              {/* rain breaking on the canopy */}
              {o2 > 0.6 && Array.from({ length: 12 }).map((_, i) => {
                const c = t * 2.4 + i * 0.41;
                const u = c % 1;
                const q = -0.86 + (1.72 * i) / 11 + 0.05 * Math.sin(Math.floor(c) * 3 + i);
                const px = hx + 336 * q;
                const py = hy - 452 + 128 * q * q;
                return <g key={i} transform={`translate(${px},${py})`}><Spit u={u} col="#C9FFF5" /></g>;
              })}
            </Frame>
            <Person who="nikhil" x={U.x} y={U.y} s={U.s} id="n8" t={t} ph={0.3} act={nikOwn} only="arms" />
          </div>
        </AbsoluteFill>
        {lab > 0 && (
          <div style={{ position: "absolute", left: 0, width: 1080, top: 486, display: "flex", justifyContent: "center", opacity: Math.min(1, lab * 1.4), transform: `translateY(${18 * (1 - lab)}px)` }}>
            <div style={{ padding: "14px 34px 16px", borderRadius: 999, background: "rgba(45,212,191,0.16)", border: `2px solid ${C.emerald}`, fontFamily: SANS, fontWeight: 800, fontSize: 36, color: "#C9FFF5" }}>Job changes? This one stays.</div>
          </div>
        )}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ===================================================================== SCENE 8 — MORNING AGAIN */
const PC = { x: 130, y: 560, w: 820, h: 620 };
const LR = 172;
export const nikOut = (t: number): Acting => {
  const on = p(t, CTA - 0.05, 0.35, INOUT);
  const g = gaze(t, [[0, 0, 0], [CTA + 0.9, -0.8, 0], [CTA + 1.7, 0, 0], [CLICK - 0.8, -0.35, 0.9], [CLICK + 0.45, 0, 0]], 2.3);
  return {
    ...g,
    smile: 0.9,
    squint: 0.3,
    brow: 0.3 + 0.4 * hold(t, CLICK, CLICK + 0.5, 0.2),
    lean: 1.5 * Math.sin(t * 1.2),
    head: -3 + 2 * Math.sin(t * 1.3 + 1),
    nod: 5 * hold(t, CLICK + 0.25, CLICK + 0.45, 0.22),
    L: { to: arcs([[0, -84, -240], [CTA + 0.45, -112, -430, 0.8, 0.36], [CLICK + 0.2, -112, -452, 0.4, 0.1]])(t), w: on, hand: "thumb", hr: -6 + 4 * Math.sin(t * 2.2), hrW: on },
  };
};
export const bhaiOut = (t: number): Acting => {
  const on = p(t, CTA - 0.05, 0.35, INOUT);
  const up = p(t, CTA + 0.35, 0.6, INOUT);
  const g = gaze(t, [[0, 0, 0], [CTA + 1.2, 0.8, 0], [CTA + 2, 0, 0], [CLICK - 0.7, 0.4, 0.9], [CLICK + 0.55, 0, 0]], 0.7);
  return {
    ...g,
    smile: 0.95,
    squint: 0.4,
    brow: 0.35,
    lean: -1.5 * Math.sin(t * 1.05 + 0.5),
    head: 2 + 2 * Math.sin(t * 1.1),
    nod: 5 * hold(t, CLICK + 0.35, CLICK + 0.55, 0.22),
    L: { to: arcs([[0, -82, -240], [CTA + 0.35, -128, -426, 0.65, 0.22]])(t).map((v, i) => (i ? v : v - 7 * Math.sin(t * 5.4) * up)) as [number, number], w: on, hand: "open", hr: lerp(8, 178, up) + 11 * Math.sin(t * 5.4 - 0.5) * up, hrW: on },
  };
};
const SceneOutro: React.FC<{ t: number }> = ({ t }) => {
  const inn = sp(t, WIPE + 0.08, { damping: 16, stiffness: 140 });
  const scan = p(t, WIPE + 0.62, 1.5, INOUT);
  const lx = lerp(lerp(-200, 330, p(t, WIPE + 0.12, 0.55, INOUT)), 760, scan);
  const ly = PC.y + 408 - 26 * Math.sin(scan * Math.PI);
  const lens = p(t, WIPE + 0.12, 0.25, INOUT) * (1 - p(t, CTA - 0.42, 0.25, INOUT));
  const out = p(t, CTA - 0.08, 0.28, INOUT);
  const inU = sp(t, CTA + 0.15, { damping: 14, stiffness: 115 });
  const spin = Math.cos(0.45 * Math.sin(t * 1.3));
  const rows: [string, string][] = [["Job switch", "stays"], ["Layoff", "stays"]];
  const face = (xray: boolean, open = false) => (
    <div style={{ position: "absolute", left: PC.x, top: PC.y, width: PC.w, height: PC.h, borderRadius: 44, overflow: "hidden", background: xray ? "linear-gradient(160deg,#062F2A,#0B4A42)" : "linear-gradient(150deg,#14B8A6,#0B7F72)", boxShadow: xray || open ? "none" : "0 40px 80px rgba(8,80,70,0.35)" }}>
      <svg width={PC.w} height={PC.h} viewBox={`0 0 ${PC.w} ${PC.h}`} style={{ position: "absolute", inset: 0 }}>
        <g transform="translate(130,140) scale(0.5)"><path d={SHIELD} fill={xray ? "none" : "rgba(255,255,255,0.18)"} stroke={xray ? "#5EEAD4" : "#E6FFFA"} strokeWidth={14} strokeLinejoin="round" /><Cross s={2.4} fill={xray ? "#5EEAD4" : "#fff"} /></g>
        {xray && <path d="M0,250 H820 M0,410 H820 M0,570 H820 M200,0 V620 M410,0 V620 M620,0 V620" stroke="rgba(94,234,212,0.16)" strokeWidth={3} />}
      </svg>
      <div style={{ position: "absolute", left: 238, top: 66, fontFamily: BEB, fontSize: 92, lineHeight: 0.98, letterSpacing: "0.02em", color: xray ? "#5EEAD4" : "#fff" }}>PERSONAL<br />HEALTH COVER</div>
      {!xray && !open && (
        <div style={{ position: "absolute", left: 60, right: 60, top: 318, height: 180, borderRadius: 30, background: "rgba(255,255,255,0.14)", border: "2px dashed rgba(255,255,255,0.55)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 800, fontSize: 46, color: "#E6FFFA" }}>What’s inside?</div>
      )}
      {(xray || open) && rows.map(([a, b], i) => (
        <div key={a} style={{ position: "absolute", left: 60, right: 60, top: 306 + i * 106, height: 92, borderRadius: 24, background: open ? "rgba(255,255,255,0.17)" : "rgba(94,234,212,0.14)", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 34px", fontFamily: SANS, fontWeight: 800, fontSize: 48, color: "#fff" }}>
          <span>{a}</span><span style={{ color: open ? "#FFE7A6" : "#5EEAD4" }}>{b} ✓</span>
        </div>
      ))}
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 44, textAlign: "center", fontFamily: SANS, fontWeight: 700, fontSize: 28, color: xray ? "#9FF3E4" : "#D5FFF8" }}>as long as you renew it on time</div>
    </div>
  );
  return (
    <AbsoluteFill style={arc.wipeMask(t)}>
      <WarmBG t={t} />
      <Floor t={t} op={p(t, WIPE + 0.2, 0.6)} />
      {out < 1 && (
        <AbsoluteFill style={{ ...stageMask, opacity: (1 - out) * Math.min(1, inn * 1.4), transform: `translateY(${(1 - inn) * 60 - 40 * out}px) scale(${1 - 0.05 * out})` }}>
          {face(false)}
          {lx > PC.x && <div style={{ position: "absolute", inset: 0, clipPath: `inset(0 ${1080 - (lx > 758 ? lerp(760, 1080, p(t, WIPE + 2.02, 0.35, INOUT)) : lx)}px 0 0)` }}>{face(false, true)}</div>}
          {lens > 0 && (
            <div style={{ position: "absolute", inset: 0, opacity: lens }}>
              <AbsoluteFill style={{ clipPath: `circle(${LR}px at ${lx}px ${ly}px)` }}><div style={{ position: "absolute", inset: 0, background: "#041F1B" }} />{face(true)}</AbsoluteFill>
              <Frame>
                <g transform={`translate(${lx},${ly})`}>
                  <path d={`M${LR * 0.74},${LR * 0.74} L${LR * 1.4},${LR * 1.4}`} stroke="#1E293B" strokeWidth={42} strokeLinecap="round" />
                  <path d={`M${LR * 0.86},${LR * 0.82} L${LR * 1.34},${LR * 1.3}`} stroke="#64748B" strokeWidth={9} strokeLinecap="round" />
                  <circle r={LR} fill="rgba(255,255,255,0.04)" stroke="#1E293B" strokeWidth={20} />
                  <circle r={LR - 12} fill="none" stroke="rgba(255,255,255,0.6)" strokeWidth={3} />
                  <path d={`M${-LR * 0.66},${-LR * 0.5} A${LR * 0.83},${LR * 0.83} 0 0 1 ${-LR * 0.2},${-LR * 0.8}`} fill="none" stroke="#fff" strokeWidth={11} strokeLinecap="round" opacity={0.75} />
                </g>
              </Frame>
            </div>
          )}
        </AbsoluteFill>
      )}
      {inU > 0 && (
        <AbsoluteFill style={stageMask}>
          <div style={{ position: "absolute", inset: 0, opacity: Math.min(1, inU * 1.5), transform: `translateY(${(1 - inU) * 220}px)` }}>
            <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1030, overflow: "hidden" }}>
              <Person who="cabbie" x={280} y={1400} s={1.2} id="o1" t={t} shadow={false} act={bhaiOut} />
              <Person who="nikhil" x={798} y={1396} s={1.2} id="o2" t={t} ph={0.4} shadow={false} act={nikOut} front={lanyard} />
            </div>
            <Frame>
              <defs>
                <linearGradient id="sh" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#5EEAD4" /><stop offset="0.5" stopColor="#14A394" /><stop offset="1" stopColor="#0B6B61" /></linearGradient>
                <linearGradient id="sg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FFF1C1" /><stop offset="0.45" stopColor={C.gold} /><stop offset="1" stopColor="#A9741A" /></linearGradient>
                <clipPath id="shc"><path d={SHIELD} transform="scale(0.86)" /></clipPath>
              </defs>
              <g transform={`translate(544,${640 + 8 * Math.sin(t * 1.6)})`}>
                <g transform={`scale(${0.84 * spin},0.84)`} style={{ filter: "drop-shadow(0 22px 26px rgba(10,80,70,0.35))" }}>
                  <path d={SHIELD} transform="translate(11,2)" fill="#7A5010" />
                  <path d={SHIELD} fill="url(#sg)" stroke="#FFF3CF" strokeWidth={4} />
                  <path d={SHIELD} transform="scale(0.86)" fill="url(#sh)" stroke="#8A5C10" strokeWidth={4} />
                  <Cross s={2.7} />
                  <g clipPath="url(#shc)"><path d={`M${-260 + ((t * 210) % 640)},-180 l60,0 l-90,360 l-60,0 Z`} fill="#fff" opacity={0.3} /></g>
                </g>
              </g>
            </Frame>
          </div>
        </AbsoluteFill>
      )}
      <ProfileCard t={t} at={CTA + 0.1} click={CLICK} tagline="Smart Money, Zero Traps" />
      <Sparkles t={t} at={CLICK + 0.05} cx={559} cy={1348} />
    </AbsoluteFill>
  );
};

/* ===================================================================== EDIT */
const SCENES: Scene[] = [
  [0, IN + 0.55, SceneBay, 0.3],
  [IN, RAIN + 0.12, SceneCabin, 0.4],
  [RAIN, CARD + 0.5, SceneRain, 0.1],
  [CARD, BARS + 0.45, SceneCard, 0.32],
  [BARS, GATE + 0.45, SceneBars, 0.2],
  [GATE, FORM + 0.45, SceneGate, 0.2],
  [FORM, NIGHT + 0.45, SceneForm, 0.2],
  [NIGHT, OWN + 0.45, SceneNight, 0.2],
  [OWN, WIPE + 0.8, SceneOwn, 0.2],
  [WIPE, 999, SceneOutro, 0.01],
];
const TOPS: Top[] = [
  { a: K.daily + 0.05, b: K.ask - 0.4, pill: "EVERY MORNING", dot: C.blue, l1: "FREE RIDE,", l2: "ZERO TENSION", c2: C.blue, dark: false },
  { a: K.ask, b: K.laugh - 0.05, pill: "ONE DAY I ASKED", dot: C.gold, l1: "A FAIR", l2: "QUESTION, NO?", c2: "#D97706", dark: false },
  { a: K.laugh + 0.3, b: RAIN - 0.28, pill: "BHAIYA’S ANSWER", dot: C.coral, l1: "WHO REALLY", l2: "OWNS THIS RIDE?", c2: "#DC2626", dark: false },
  { a: K.lost + 0.05, b: CARD - 0.12, pill: "THE LAST DAY", dot: C.crimson, l1: "NO JOB,", l2: "NO RIDE", c2: C.coral, dark: true },
  { a: K.same + 0.1, b: BARS - 0.12, pill: "SAME STORY", dot: C.gold, l1: "YOUR OFFICE COVER", l2: "IS THIS CAB", c2: C.gold, dark: true },
  { a: K.cover + 0.1, b: K.bill - 0.2, pill: "1 • THE COVER", dot: C.blue, l1: "SOUNDS LIKE", l2: "ENOUGH…", c2: "#8DB4FF", dark: true },
  { a: K.bill + 0.12, b: GATE - 0.12, pill: "2 • THE BILL", dot: C.coral, l1: "ONE BIG HOSPITAL", l2: "STAY COSTS MORE", c2: C.coral, dark: true },
  { a: K.shock + 0.08, b: FORM - 0.12, pill: "3 • THE SHOCK", dot: C.crimson, l1: "SAME DAY,", l2: "ZERO PROTECTION", c2: C.coral, dark: true },
  { a: K.later + 0.1, b: NIGHT - 0.12, pill: "4 • BUYING LATER", dot: C.gold, l1: "OLDER OR ILL?", l2: "IT GETS HARDER", c2: C.gold, dark: true },
  { a: K.emerg + 0.1, b: OWN - 0.12, pill: "5 • THE DAMAGE", dot: C.crimson, l1: "ONE EMERGENCY,", l2: "ONE NIGHT", c2: C.coral, dark: true },
  { a: K.bonus + 0.05, b: K.own - 0.28, pill: "REMEMBER THIS", dot: C.gold, l1: "COMPANY COVER?", l2: "NICE EXTRA", c2: C.gold, dark: true },
  { a: K.own + 0.02, b: WIPE - 0.15, pill: "REMEMBER THIS", dot: C.emerald, l1: "YOUR OWN COVER", l2: "IS THE REAL ONE", c2: C.emerald, dark: true },
  { a: WIPE + 0.35, b: CTA - 0.2, pill: "DO THIS NOW", dot: C.teal, l1: "BUY IT YOUNG,", l2: "BUY YOUR OWN", c2: C.teal, dark: false },
  { a: CTA + 0.1, b: 999, pill: "FREE TO FOLLOW", dot: C.blue, l1: "MORE MONEY TRUTHS", l2: "LIKE THIS ONE", c2: C.blue, dark: false },
];
const SFX: Sfx[] = [
  [0.1, "whoosh", 0.16],
  [2.02, "whoosh2", 0.2],
  [2.5, "key", 0.4],
  [DOOR, "click", 0.45],
  [DOOR + 0.1, "whoosh", 0.22],
  [K.bhaiya - 0.05, "pop", 0.3],
  [K.sec60, "ding", 0.28],
  [6.72, "whoosh", 0.45],
  [K.ac - 0.1, "whoosh2", 0.16],
  [K.ask - 0.05, "pop", 0.4],
  [K.sir - 0.05, "pop", 0.4],
  [K.ye, "tick", 0.4],
  [K.aapki - 0.02, "lowhit", 0.28],
  [RAIN - 0.12, "whoosh", 0.55],
  [RAIN + 0.05, "subdrop", 0.4],
  [GO + 0.15, "swell", 0.24],
  [K.chhooti, "lowhit", 0.35],
  [CARD - 0.1, "whoosh", 0.35],
  [K.health - 0.05, "whoosh2", 0.36],
  [K.health + 0.45, "ding", 0.3],
  [K.bilkul + 0.05, "pop", 0.35],
  [K.isi - 0.05, "whoosh2", 0.24],
  [K.jaisa, "stamp", 0.3],
  [BARS + 0.05, "whoosh2", 0.24],
  [K.comp - 0.05, "swell", 0.18],
  [K.c35, "pop", 0.42],
  [K.hosp - 0.1, "riser", 0.24, 1.6],
  [K.b810 + 0.02, "impact", 0.42],
  [K.pahunch, "coin", 0.34],
  [GATE + 0.05, "whoosh2", 0.26],
  [K.jhatka - 0.05, "buzz", 0.16, 0.5],
  [SLAM - 0.4, "whoosh", 0.3],
  [SLAM, "impact", 0.62],
  ...ticks(K.ye0, K.zeroW - K.ye0 - 0.1, 7, 0.22),
  [K.zeroW, "stamp", 0.6],
  [K.zeroW + 0.02, "lowhit", 0.45],
  [FORM + 0.05, "whoosh2", 0.28],
  ...ticks(K.zyada, 0.8, 7, 0.18),
  [K.bimari, "pop", 0.35],
  [K.mehngi - 0.3, "counter", 0.2, 0.7],
  [K.mehngi, "thump", 0.35],
  [STAMP, "stamp", 0.75],
  [STAMP + 0.02, "impact", 0.32],
  [NIGHT + 0.1, "bills", 0.22, 0.8],
  [K.medical + 0.02, "alarm", 0.16, 0.8],
  [K.medical + 0.1, "lowhit", 0.4],
  [K.saalon, "chime", 0.2],
  [K.raat - 0.05, "whoosh", 0.36],
  [K.saaf - 0.2, "whoosh2", 0.3],
  [K.saaf + 0.3, "subdrop", 0.45],
  [K.bonusW, "ding", 0.24],
  [LET, "whoosh2", 0.16],
  [OPEN, "whoosh", 0.26],
  [OPEN + 0.12, "chime", 0.34],
  [WIPE, "whoosh", 0.45],
  [WIPE + 0.1, "swell", 0.3],
  [WIPE + 0.62, "glass", 0.14],
  [K.lo, "ding", 0.34],
  [CTA + 0.05, "whoosh2", 0.3],
  [CTA + 0.35, "coin", 0.24],
  [CLICK, "click", 0.6],
  [CLICK + 0.1, "bell", 0.45],
];
export const CabTrapReel = makeStoryReel({ timeline: tl as Timeline, scenes: SCENES, tops: TOPS, sfx: SFX, sfxVolume: 0.65, uiDark: arc.uiDark, vo: "cabtrap/vo.mp3", music: "cabtrap/music.wav", dip: [K.bonus - 0.1, WIPE], hook: Hook });
