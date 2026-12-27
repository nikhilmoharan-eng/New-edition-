import React from "react";
import { AbsoluteFill, Easing } from "remotion";
import tl from "../timelines/cibil.json";
import { Shafts } from "../flatrate/FlatRateReel";
import { BEB, Bubble, bump, C, DarkBG, DEV, Floor, focus, glassDark, GoldText, INOUT, lerp, lightArc, makeStoryReel, mixC, p, ProfileCard, SANS, Scene, Sfx, sp, Sparkles, stageMask, talkOpen, ticks, Timeline, Top, TopPill, WarmBG, wordClock } from "../storykit/kit";
import { Acting, gaze, glide, hold, Person, WalkPlan } from "../storykit/rig";
import { Bag, Cash, Counter, KH, Khata, KW, Lamp, LensJar, Mark, Pen, Sachets, Sack, ShopBack } from "./Shop";

/*
 * "CIBIL score & the home loan trap — Kirana Uncle's red diary" — @niks.finance, 9:16, 60 fps, cut to the Raju v3 voice.
 *
 * NUMBERS (worked example, labelled as an example on screen). ₹50 lakh for 240 months, reducing balance:
 *   8.5 %  EMI ₹43,391   total interest ₹54.14 lakh
 *   9.5 %  EMI ₹46,607   total interest ₹61.86 lakh
 *   gap    ₹7.72 lakh    → "about 8 lakh"
 * Shown with two decimals, because the one-decimal figures (61.9 − 54.1) would look like 7.8.
 */
const clock = wordClock(tl as Timeline);
const { w, st, talking } = clock;
export const CIBIL_SEC = clock.sec;
const emi = (rate: number) => {
  const r = rate / 1200;
  return (50e5 * r * (1 + r) ** 240) / ((1 + r) ** 240 - 1);
};
const interest = (rate: number) => emi(rate) * 240 - 50e5;

const K = {
  uncle: w("hook", 10),
  samjhaya: w("hook", 12),
  sec60: w("hook2", 2),
  tum: w("hook2", 5),
  samajh: w("hook2", 7),
  two: st("two"),
  udhaar: w("two", 4),
  first: st("first"),
  har: w("first", 1),
  time1: w("first", 3),
  chukata: w("first", 5),
  second: st("second"),
  hamesha: w("second", 1),
  taalta: w("second", 2),
  rehta: w("second", 3),
  big: st("big"),
  bada: w("big", 4),
  chahiye: w("big", 6),
  no: st("no"),
  mana: w("no", 3),
  protest: st("protest"),
  ise: w("protest", 3),
  diya: w("protest", 7),
  laugh: st("laugh"),
  hanse: w("laugh", 1),
  beta: w("trust", 0),
  paise: w("trust", 2),
  nahi: w("trust", 4),
  ontime: w("ontime", 0),
  lautane: w("ontime", 2),
  banta: w("ontime", 4),
  hai: w("ontime", 5),
  bank: st("bank"),
  yahi: w("bank", 4),
  laal: w("bank", 7),
  cibil: w("bank", 10),
  score: w("bank", 11),
  loan: st("loan"),
  l50: w("loan", 3),
  home: w("loan", 6),
  y20: w("years", 0),
  good: st("good"),
  s780: w("good", 0),
  r85: w("good", 4),
  byaaj: w("good", 5),
  bad: st("bad"),
  kam: w("bad", 1),
  r95: w("bad", 5),
  one: st("one"),
  p1: w("one", 1),
  fark: w("one", 3),
  l8: w("eight", 0),
  extra: w("eight", 2),
  padega: w("eight", 5),
  late: st("latebill"),
  lateW: w("latebill", 2),
  card: st("card"),
  zyada: w("card", 1),
  use: w("card", 3),
  burn: st("burn"),
  jala: w("burn", 3),
  rule1: st("rule1"),
  time2: w("rule1", 2),
  rule2: st("rule2"),
  p30: w("rule2", 3),
  andar: w("rule2", 5),
  rakho: w("rule2", 6),
  check: st("check"),
  chk: w("check", 5),
  cta: st("more"),
  follow: w("follow", 1),
};
const clean = (v: number) => Math.min(1, Math.max(0, v));
const T2 = K.two - 0.3; // the two cards slide in
const GIVE = K.time1 + 0.05; // the note changes hands
const T3 = K.big - 0.25;
const OPEN3 = K.bada + 0.1; // Uncle opens the diary
const SNAP = K.mana - 0.06; // …and claps it shut
const LAUGH = K.hanse - 0.1;
const TAPS = [K.ontime + 0.1, K.banta + 0.08];
const FUSE = K.hai - 0.02; // the diary leaves the counter
const FLIP = K.bank - 0.02;
const WIPE = K.rakho + 0.34;
const TURN = K.chk - 0.05;
const CTA = K.cta + 0.42;
const CLICK = K.follow + 0.6;
const arc = lightArc(FLIP + 0.12, WIPE);

/* ===================================================================== THE DIARY IN HIS HAND */
const U = { s: 1.4, y: 1561 }; // Uncle stands behind the counter
const BX = 124; // spine of the flat diary, left of that hand
const REST: [number, number] = [78, -258]; // his left hand on the right edge of the diary, on the counter
/** flat on the counter (up = 0) → upright, cover to the camera (up = 1); drawn in the frame of a hand turned by hr */
const inHand = (hr: number, up: number, book: React.ReactNode, hop = 0, off: readonly [number, number] = [0, 0]) => (
  <g transform={`rotate(${-hr}) translate(${off[0]},${off[1]})`}>
    <ellipse cx={-62} cy={26} rx={lerp(100, 60, up)} ry={8} fill="rgba(40,14,6,0.4)" opacity={1 - clean(up * 3)} />
    <g transform={`translate(${lerp(-BX, -KW * 0.62, up)},${lerp(22, 10, up) + hop}) scale(1,${lerp(0.34, 1, up)})`}>{book}</g>
  </g>
);
/** pen in a fist; the tip is 14 right and 26 below the hand */
const penIn = (hr: number, a = 0) => <g transform={`rotate(${-hr}) translate(13,30) rotate(${a})`}><Pen /></g>;

/* ===================================================================== SCENE 1 — THE KIRANA SHOP */
const UP1 = 2.05; // the diary comes up
const CLOSE1 = 1.7;
export const uncleA = (t: number): Acting => {
  const wr = clean(t / 1.6); // three strokes across the left page
  const line = (wr * 3) % 1;
  const row = Math.min(2, Math.floor(wr * 3));
  const back = row < 2 ? p(line, 0.66, 0.34, INOUT) : 0; // the pen glides back to start the next line
  const penX = -152 + 58 * p(line, 0, 0.66, INOUT) * (1 - back) + (wr >= 1 ? 58 : 0);
  const writing = hold(t, -1, CLOSE1 - 0.1, 0.4);
  const l = glide([[0, -100, -292], [CLOSE1 - 0.05, -36, -300], [UP1 + 0.05, -92, -268], [K.tum - 0.2, -122, -322], [K.two - 0.2, -96, -270]], 0.7)(t);
  const lx = l[0] + writing * (penX + 100);
  const ly = l[1] + writing * ((row + back) * 7 - 7 * Math.sin(Math.PI * back) + 1.6 * Math.sin(t * 26) * (1 - back));
  const r = glide([[0, REST[0], REST[1]], [UP1, 164, -326], [K.tum - 0.1, 160, -338]], 0.85)(t);
  const up = p(t, UP1 + 0.02, 0.8, INOUT);
  const hr = lerp(74, 172, p(t, UP1, 0.85, INOUT));
  const g = gaze(t, [[0, -0.35, 1], [1.95, 0, -0.1], [K.uncle + 0.3, -0.7, 0], [K.sec60 - 0.3, 0, 0]], 0.7);
  const seen = hold(t, 1.95, 99, 0.5);
  return {
    ...g,
    over: "L",
    head: 6 * (1 - seen) - 2 * hold(t, K.sec60, 99, 0.6),
    nod: 6 * (1 - seen) + 5 * hold(t, K.samajh, K.samajh + 0.2, 0.25),
    lean: -1.5 * (1 - seen),
    smile: 0.35 + 0.6 * seen,
    squint: 0.3 * seen,
    brow: 0.5 * hold(t, 2.0, 3.0, 0.35) + 0.3 * hold(t, K.sec60, 99),
    L: { to: [lx, ly], w: 1, plumb: true, hand: "fist", hr: 20, hrW: 1, item: penIn(20, 4 * Math.sin(t * 17) * writing) },
    R: { to: r, w: 1, plumb: true, hand: up > 0.16 ? "fist" : "open", hr, hrW: 1, item: inHand(hr, up, <Khata id="k1" open={1 - p(t, CLOSE1, 0.42, INOUT)} left={0.3 + 0.55 * wr} swing={9 * Math.sin(t * 2.4) * Math.exp(-Math.max(0, t - UP1 - 0.6) * 0.5) * up} />) },
  };
};
export const N_IN: WalkPlan = { x0: -180, x1: 190, t0: 0.35, t1: 2.25, steps: 3, ramp: 0.5 };
export const nikA = (t: number): Acting => {
  const g = gaze(t, [[0, 0.6, 0], [2.2, 0.75, -0.35], [K.sec60 + 0.1, 0, 0], [K.two - 0.3, 0.5, 0]], 0.2);
  const thumb = hold(t, K.tum - 0.1, 99, 0.6);
  const r = glide([[0, 80, -240], [K.tum - 0.2, 112, -352]], 0.7)(t);
  return { ...g, face: 0.62 * hold(t, 1.95, K.sec60 - 0.1, 0.6) + 0.12 * hold(t, 1.95, 99, 0.6), smile: 0.75, squint: 0.2, brow: 0.4 * hold(t, UP1 + 0.2, K.sec60), nod: 5 * hold(t, K.samjhaya, K.samjhaya + 0.2, 0.25), R: { to: r, w: thumb, hand: t > K.tum - 0.02 ? "thumb" : "open", hr: 4, hrW: thumb } };
};
/** wall and shelves, Uncle, counter, his arms again on top of the counter, whatever stands in front */
const Shop: React.FC<{ t: number; ux: number; id: string; act: (t: number) => Acting; back?: number; stock?: boolean; uncleBlur?: number; children?: React.ReactNode }> = ({ t, ux, id, act, back = 2.2, stock, uncleBlur = 0, children }) => {
  const f: React.CSSProperties = uncleBlur > 0.02 ? { filter: `blur(${uncleBlur}px)` } : {};
  return (
    <>
      <div style={{ position: "absolute", inset: 0, filter: `blur(${back}px)` }}><ShopBack /></div>
      <Lamp x={352} y={560} t={t} />
      <div style={{ position: "absolute", inset: 0, ...f }}><Person who="kirana" x={ux} y={U.y} s={U.s} id={id} t={t} shadow={false} act={act} /></div>
      <Counter t={t} stock={stock} />
      <div style={{ position: "absolute", inset: 0, ...f }}><Person who="kirana" x={ux} y={U.y} s={U.s} id={id} t={t} shadow={false} act={act} only="arms" /></div>
      {children}
    </>
  );
};
const UX1 = 590;
const FEET = 1424;
const SceneShop: React.FC<{ t: number }> = ({ t }) => {
  const out = p(t, T2, 0.45, INOUT);
  const cam = 1 + 0.08 * p(t, 0, T2 + 0.4, Easing.bezier(0.4, 0, 0.6, 1));
  return (
    <AbsoluteFill>
      <WarmBG t={t} />
      <AbsoluteFill style={{ ...stageMask, ...focus(out, 14, 0.75) }}>
        <AbsoluteFill style={{ transform: `scale(${cam})`, transformOrigin: "640px 1080px" }}>
          <Shop t={t} ux={UX1} id="u1" act={uncleA} stock>
            <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
              <Sack x={842} y={1436} s={0.86} fill="#F7F2E4" label="चावल" />
              <Sack x={1000} y={1442} s={0.86} fill="#E3B04B" label="दाल" />
            </svg>
            <Person who="nikhil" y={FEET} s={1.08} id="n1" t={t} ph={0.3} walks={[N_IN]} act={nikA} />
          </Shop>
        </AbsoluteFill>
        <Shafts t={t} op={0.7} />
        <Sachets x={44} y={400} t={t} s={1.0} n={4} />
        <Sachets x={1046} y={384} t={t} s={1.1} n={3} ph={2} />
        <LensJar x={1052} y={1500} s={0.9} />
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
          <TopPill dark={false} dot={C.crimson} pin={1}>HOW A KIRANA UNCLE EXPLAINED</TopPill>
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
      {["CIBIL SCORE", "REALITY"].map((s, i) => (
        <div key={s} style={{ position: "absolute", top: 178 + i * 102, left: 0, width: 1080, display: "flex", justifyContent: "center", filter: "drop-shadow(0 5px 10px rgba(150,95,10,0.35))" }}>
          <GoldText text={s} w={860} h={106} size={112} family={BEB} id={`hk${i}`} shine={(t * 0.35) % 1} y={96} spacing={4} />
        </div>
      ))}
    </div>
  );
};

/* ===================================================================== SCENE 2 — ON TIME / ALWAYS LATE */
const CARD_TOP = 430;
const CARD_H = 985;
const Z = 0.66; // the shop inside a card
const WY = 440;
const CU = 165; // Uncle and the customer, from the middle of the card
const CF = -178;
export const PAY_IN: WalkPlan = { x0: CF - 330, x1: CF, t0: T2 + 0.15, t1: K.first - 0.15, steps: 3, ramp: 0.5 };
export const LATE_IN: WalkPlan = { x0: CF - 330, x1: CF, t0: T2 + 0.4, t1: K.first + 0.2, steps: 3, ramp: 0.5 };
const cashAt = (dir: 1 | -1, hr: number, k: number) => <g transform={`rotate(${-hr}) translate(${dir * 25 * k},-8) scale(${k})`}><Cash /></g>;
/** on time: cash held out before anyone asks */
export const nikPay = (t: number): Acting => {
  const g = gaze(t, [[0, 0.6, 0], [K.first - 0.1, 0.7, -0.3], [GIVE + 0.5, 0.75, -0.3], [K.second + 0.1, 0, 0]], 0.4);
  const on = hold(t, K.first - 0.05, GIVE + 0.35, 0.55);
  const r = glide([[0, 96, -262], [K.har - 0.12, 126, -334], [GIVE + 0.2, 92, -268]], 0.55)(t);
  return { ...g, face: 0.6 * hold(t, K.first - 0.4, K.second, 0.6) + 0.15, smile: 0.85, squint: 0.35, nod: 5 * hold(t, GIVE + 0.35, GIVE + 0.5, 0.22), brow: 0.3, L: { item: <g transform="translate(0,14)"><Bag /></g> }, R: { to: r, w: on, plumb: true, hand: "open", hr: -92, hrW: on, item: t < GIVE && on > 0.05 ? <g opacity={clean(on * 3 - 0.4)}>{cashAt(1, -92, 1.05)}</g> : undefined } };
};
const STAMPS = [K.hamesha + 0.05, K.taalta + 0.02, K.rehta + 0.05];
const TICKS = [GIVE + 0.12, GIVE + 0.38, GIVE + 0.64];
export const unclePaid = (t: number): Acting => {
  const g = gaze(t, [[0, -0.6, 0.1], [GIVE + 0.35, -0.35, 1], [K.second - 0.1, -0.5, 0]], 0.9);
  const l = glide([[0, -84, -272], [K.har - 0.05, -104, -342], [GIVE + 0.18, -78, -268]], 0.55)(t);
  const kept = p(t, GIVE + 0.42, 0.25, INOUT);
  return { ...g, over: "L", smile: 0.8, squint: 0.35, nod: 4 * hold(t, GIVE + 0.1, GIVE + 0.25, 0.2), L: { to: l, w: 1, plumb: true, hand: "open", hr: 92, hrW: 1, item: t >= GIVE && kept < 1 ? <g opacity={1 - kept}>{cashAt(-1, 92, 0.825)}</g> : undefined }, R: { to: REST, w: 1, bend: -1, plumb: true, hand: "open", hr: 74, hrW: 1, item: inHand(74, 0, <Khata id="k2" open={1} left={0.9} />) } };
};
/** always late: "kal de dunga", waves it off */
export const rohLate = (t: number): Acting => {
  const g = gaze(t, [[0, 0.6, 0], [K.first + 0.3, 0.5, -0.2], [K.second + 0.1, -0.7, 0.2], [K.hamesha, 0.55, -0.2], [K.rehta, -0.6, 0]], 1.4);
  const on = hold(t, K.second - 0.1, K.rehta + 0.25, 0.5);
  const r = glide([[0, 90, -262], [K.second - 0.05, 128, -352], [K.taalta - 0.15, 150, -330]], 0.55)(t);
  const wave = 16 * Math.sin((t - K.second) * 9) * hold(t, K.second + 0.35, K.taalta, 0.3);
  return { ...g, face: 0.45 * hold(t, K.first, 99, 0.6), lean: -4 * hold(t, K.second, 99, 0.5), head: 5 * hold(t, K.second, 99, 0.5), smile: lerp(0.5, 0.75, on), mouthW: 15, brow: 0.7 * on, browTilt: 0.8 * on, open: talkOpen(t, t > K.second + 0.15 && t < K.taalta), L: { item: <g transform="translate(0,14)"><Bag /></g> }, R: { to: r, w: on, hand: "open", hr: -128 + wave, hrW: on } };
};
export const uncleLate = (t: number): Acting => {
  const g = gaze(t, [[0, -0.6, 0.1], [K.hamesha - 0.1, -0.35, 1], [K.rehta + 0.15, -0.7, 0]], 2.1);
  const cross = hold(t, K.second, 99, 0.5);
  const hit = STAMPS.reduce((s, a) => s + Math.sin(Math.PI * clean((t - a + 0.16) / 0.3)) ** 2, 0);
  const l = glide([[0, -84, -272], [K.second + 0.1, -98, -294]], 0.5)(t);
  return { ...g, over: "L", smile: 0.4 - 0.9 * cross, brow: -0.6 * cross, browTilt: -0.5 * cross, head: 3 * Math.sin((t - K.second) * 6) * hold(t, K.second + 0.1, K.rehta + 0.2, 0.3), L: { to: [l[0], l[1] - 16 * hit], w: 1, plumb: true, hand: "fist", hr: 20, hrW: 1, item: penIn(20) }, R: { to: REST, w: 1, bend: -1, plumb: true, hand: "open", hr: 74, hrW: 1, item: inHand(74, 0, <Khata id="k3" open={1} left={0.9} />) } };
};
const Tag: React.FC<{ children: React.ReactNode; bg: string; u: number }> = ({ children, bg, u }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top: 24, display: "flex", justifyContent: "center", transform: `scale(${0.7 + 0.3 * u})`, opacity: Math.min(1, u * 1.5) }}>
    <div style={{ padding: "9px 24px 11px", borderRadius: 999, background: bg, color: "#fff", fontFamily: SANS, fontWeight: 800, fontSize: 28, letterSpacing: "0.03em", whiteSpace: "nowrap", boxShadow: "0 8px 20px rgba(20,26,46,0.2)" }}>{children}</div>
  </div>
);
/** the diary page under each friend */
const Page: React.FC<{ t: number; ok: boolean; at: number[]; words: string[] }> = ({ t, ok, at, words }) => {
  const u = sp(t, T2 + 0.22, { damping: 17, stiffness: 130 });
  const col = ok ? "#0C8F6B" : "#D92B2B";
  const jolt = ok ? 0 : at.reduce((s, a) => s + 5 * Math.sin((t - a) * 60) * bump(t, a, 0.2), 0);
  return (
    <div style={{ position: "absolute", left: 20, right: 20, top: 690, height: 272, borderRadius: 22, background: "#FFF9EA", border: "5px solid #B8292F", boxSizing: "border-box", boxShadow: "0 -10px 30px rgba(60,30,10,0.25)", overflow: "hidden", transform: `translate(${jolt}px,${(1 - u) * 300}px)` }}>
      <div style={{ position: "absolute", left: 62, top: 0, bottom: 0, width: 3, background: "#F0A5A5" }} />
      <div style={{ height: 50, background: "linear-gradient(180deg, #C9353B, #A92229)", color: "#FFF1C1", fontFamily: SANS, fontWeight: 800, fontSize: 27, letterSpacing: "0.04em", display: "flex", alignItems: "center", justifyContent: "center", position: "relative", whiteSpace: "nowrap" }}>UDHAAR ₹500 / MONTH</div>
      {words.map((x, i) => {
        const s = sp(t, at[i], { damping: ok ? 13 : 15, stiffness: ok ? 190 : 260 });
        return (
          <div key={i} style={{ position: "absolute", left: 0, right: 0, top: 52 + i * 70, height: 70, borderBottom: i < 2 ? "2px solid #C4D3E8" : undefined }}>
            <div style={{ position: "absolute", left: 80, top: 0, height: 70, display: "flex", alignItems: "center", fontFamily: SANS, fontWeight: 800, fontSize: 32, color: "#3A3247", whiteSpace: "nowrap" }}>Month {i + 1}</div>
            <div style={{ position: "absolute", right: 18, top: 8, height: 54, padding: "0 14px", borderRadius: 12, border: `4px solid ${col}`, boxSizing: "border-box", display: "flex", alignItems: "center", gap: 8, fontFamily: BEB, fontSize: 42, color: col, background: ok ? "rgba(45,212,191,0.14)" : "rgba(239,68,68,0.10)", whiteSpace: "nowrap", opacity: clean(s * 2), transform: `rotate(${ok ? 0 : -3}deg) scale(${lerp(ok ? 0.6 : 1.7, 1, s)})` }}>
              {x}
              <svg width={34} height={34} viewBox="-20 -20 40 40"><Mark ok={ok} u={1} w={7} col={col} /></svg>
            </div>
          </div>
        );
      })}
    </div>
  );
};
const SceneCards: React.FC<{ t: number }> = ({ t }) => {
  const inn = sp(t, T2, { damping: 18, stiffness: 120 });
  const f = p(t, K.second - 0.15, 0.6, INOUT); // attention moves from friend 1 to friend 2
  const wl = lerp(540, 460, f);
  const wr = 980 - wl;
  const cool = STAMPS.reduce((s, a) => s + p(t, a, 0.3, INOUT) / 3, 0);
  const zoom = 1 + 0.08 * p(t, T3 - 0.05, 0.5, INOUT);
  const card = (x: number, W: number, side: number, rim: string, dim: number, kids: React.ReactNode) => (
    <div style={{ position: "absolute", left: x + side * (1 - inn) * 560, top: CARD_TOP, width: W, height: CARD_H, borderRadius: 44, overflow: "hidden", boxShadow: "0 26px 60px rgba(60,50,20,0.28)", border: `6px solid ${rim}`, boxSizing: "border-box" }}>
      <div style={{ position: "absolute", left: -6, top: -6, width: W, height: CARD_H, filter: dim > 0.01 ? `brightness(${1 - 0.16 * dim}) saturate(${1 - 0.35 * dim})` : undefined }}>{kids}</div>
    </div>
  );
  const world = (W: number, kids: React.ReactNode) => <div style={{ position: "absolute", left: W / 2 - 540 * Z, top: -WY * Z, width: 1080, height: 1920, transform: `scale(${Z})`, transformOrigin: "0 0" }}>{kids}</div>;
  const at = (x0: number, pl: WalkPlan): WalkPlan => ({ ...pl, x0: pl.x0 + x0, x1: pl.x1 + x0 });
  const xr = 40 + wl + 20;
  return (
    <AbsoluteFill>
      <WarmBG t={t} />
      <AbsoluteFill style={{ ...stageMask, transform: `scale(${zoom})`, transformOrigin: "540px 900px" }}>
        {card(40, wl, -1, "#2DB8A6", f, (
          <>
            {world(wl, <Shop t={t} ux={540 + CU} id="u2" act={unclePaid} back={1.6} stock={false}><Person who="nikhil" y={FEET} s={1.1} id="n2" t={t} ph={0.2} walks={[at(540, PAY_IN)]} act={nikPay} /></Shop>)}
            <Page t={t} ok at={TICKS} words={["PAID", "PAID", "PAID"]} />
            <Tag bg="#0F9C8C" u={sp(t, T2 + 0.35)}>FRIEND 1 • ON TIME</Tag>
          </>
        ))}
        {card(xr, wr, 1, "#E5645F", (1 - f) * p(t, K.first - 0.1, 0.5, INOUT), (
          <>
            {world(wr, <Shop t={t} ux={540 + CU} id="u3" act={uncleLate} back={1.6} stock={false}><Person who="late" y={FEET} s={1.12} id="r2" t={t} ph={0.6} walks={[at(540, LATE_IN)]} act={rohLate} /></Shop>)}
            <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, #57416B, #8A3B46)", mixBlendMode: "multiply", opacity: 0.42 * cool }} />
            <Page t={t} ok={false} at={STAMPS} words={["LATE", "DELAYED", "MISSED"]} />
            <Tag bg="linear-gradient(150deg, #F0716C, #D23B3B)" u={sp(t, T2 + 0.45)}>FRIEND 2 • ALWAYS LATE</Tag>
          </>
        ))}
        <div style={{ position: "absolute", left: 40 + wl + 10 - 46, top: CARD_TOP + 590, width: 92, height: 92, borderRadius: 46, background: "linear-gradient(150deg, #FFE9A8, #F5B942 50%, #C98718)", border: "5px solid #fff", boxSizing: "border-box", boxShadow: "0 0 34px rgba(245,185,66,0.75), 0 10px 24px rgba(60,40,10,0.3)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: BEB, fontSize: 46, color: "#4A2E05", transform: `scale(${sp(t, T2 + 0.5, { damping: 12, stiffness: 170 })})` }}>VS</div>
        <Bubble x={xr + 22} y={512} w={380} h={106} tail={[xr + wr / 2 + CF * Z, 666]} u={sp(t, K.second + 0.1, { damping: 16, stiffness: 130 })} out={p(t, T3 - 0.2, 0.3, INOUT)}>
          <span style={{ fontFamily: DEV, fontWeight: 800, fontSize: 46, color: C.ink, whiteSpace: "nowrap" }}>कल दे दूँगा <span style={{ color: C.crimson }}>अंकल!</span></span>
        </Bubble>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ===================================================================== SCENE 3 — "TRUST COMES FROM PAYING ON TIME" */
const UX3 = 590;
const RX = 205;
const NX = 948;
const MID = [540, 770] as const; // where the diary meets the lens
const open3 = (t: number) => p(t, OPEN3, 0.45, INOUT) * (1 - p(t, SNAP - 0.12, 0.14, Easing.in(Easing.quad)));
const up3 = (t: number) => 0.62 * p(t, OPEN3, 0.5, INOUT) * (1 - p(t, SNAP - 0.16, 0.18, INOUT));
const tap = (t: number) => TAPS.reduce((s, a) => s + Math.sin(Math.PI * clean((t - a + 0.34) / 0.36)) ** 2, 0); // finger up, then down on `a`
const laughs = (t: number) => [0, 0.42].reduce((s, d) => s + Math.sin(Math.PI * clean((t - LAUGH - d) / 0.4)) ** 2, 0);
export const uncleB = (t: number): Acting => {
  const no = hold(t, SNAP + 0.1, K.protest - 0.1, 0.45);
  const ha = hold(t, LAUGH - 0.1, K.beta - 0.05, 0.3);
  const wise = hold(t, K.beta - 0.1, 99, 0.6);
  const g = gaze(t, [[0, -0.65, 0.1], [OPEN3 + 0.1, 0.15, 1], [SNAP + 0.1, -0.7, 0], [K.ise + 0.2, 0.6, 0], [K.laugh - 0.1, -0.5, 0], [K.beta - 0.1, -0.7, 0], [K.ontime - 0.15, 0, 0.4], [K.lautane, -0.65, 0], [FUSE - 0.1, 0, 0.3]], 1.1);
  const l = glide([[0, -92, -268], [SNAP + 0.02, -122, -424], [K.protest - 0.2, -92, -268], [K.beta - 0.1, -136, -336], [K.paise, -146, -318], [K.nahi, -126, -344], [K.ontime - 0.1, -140, -312], [K.banta, -132, -330], [FUSE, -92, -268]], 0.6)(t);
  const rh = glide([[0, REST[0], REST[1]], [K.ontime - 0.5, 14, -324], [FUSE + 0.02, 90, -262]], 0.5)(t);
  const down = hold(t, K.ontime - 0.48, FUSE + 0.05, 0.5); // the hand on the diary lifts, index finger down
  const palm = p(t, SNAP, 0.5, INOUT) * (1 - p(t, K.protest - 0.2, 0.5, INOUT));
  const talk = hold(t, K.beta - 0.1, FUSE, 0.5);
  const hr = 12 + 166 * palm + 116 * talk;
  const point = down > 0.5;
  const hrR = point ? lerp(254, 184, clean(down * 2 - 1)) : lerp(74, 40, clean(down * 2));
  const hop = 1.5 * TAPS.reduce((s, a) => s + bump(t, a, 0.16), 0);
  return {
    ...g,
    over: "L",
    head: 5 * Math.sin((t - SNAP) * 11) * hold(t, SNAP + 0.2, K.protest - 0.35, 0.25) + 5 * ha - 2 * wise,
    nod: -4 * ha + 5 * TAPS.reduce((s, a) => s + bump(t, a - 0.03, 0.3), 0),
    lean: -3.5 * wise,
    bob: -5 * laughs(t),
    squash: 1 - 0.018 * laughs(t),
    smile: 0.35 - 0.75 * no + 0.65 * ha + 0.35 * wise,
    squint: 0.9 * ha + 0.25 * wise,
    brow: 0.5 * hold(t, OPEN3 + 0.3, SNAP, 0.2) - 0.4 * no + 0.5 * ha + 0.35 * wise,
    browTilt: 0.4 * hold(t, OPEN3 + 0.3, SNAP, 0.2),
    open: Math.max(talkOpen(t, talking(t, ["trust", "ontime"])), ha * (0.5 + 0.25 * laughs(t))),
    L: { to: l, w: 1, plumb: true, hand: "open", hr, hrW: 1 },
    R: { to: [rh[0], rh[1] - 26 * tap(t)], w: 1, bend: -1, plumb: true, hand: point ? "point" : "open", hr: hrR, hrW: 1, item: t < FUSE ? inHand(hrR, up3(t), <Khata id="k4" open={open3(t)} left={0.95} title="FRIEND 2" marks={[0, 1, 2].map((i) => ({ ok: false, u: p(t, OPEN3 + 0.5 + i * 0.16, 0.2) }))} />, hop, [REST[0] - rh[0], REST[1] - rh[1] + 26 * tap(t)]) : undefined },
  };
};
export const R_IN: WalkPlan = { x0: -120, x1: RX, t0: T3 - 0.15, t1: K.bada + 0.2, steps: 3, ramp: 0.5 };
export const rohAsk = (t: number): Acting => {
  const g = gaze(t, [[0, 0.7, 0], [K.bada - 0.3, 0.7, -0.4], [OPEN3 + 0.6, 0.65, 0.3], [SNAP + 0.1, 0.7, -0.4], [K.ise - 0.1, 1, 0], [K.diya, 0.7, -0.4], [K.nahi, 0, 0.8], [K.lautane, 0.7, -0.35]], 1.7);
  const ask = hold(t, K.bada - 0.35, SNAP + 0.05, 0.5);
  const mad = hold(t, K.protest - 0.05, K.laugh, 0.5);
  const r = glide([[0, 92, -262], [K.bada - 0.3, 136, -336], [SNAP + 0.1, 104, -272], [K.protest, 204, -384]], 0.55)(t);
  const l = glide([[0, -92, -262], [K.bada - 0.26, -134, -330], [SNAP + 0.14, -104, -272], [K.protest + 0.08, -132, -340]], 0.55)(t);
  const shake = 3.5 * Math.sin((t - K.ise) * 13) * hold(t, K.ise, K.diya + 0.1, 0.2);
  const point = t > K.protest + 0.12 && t < K.laugh + 0.25;
  const got = hold(t, K.lautane, 99, 0.6);
  return {
    ...g,
    face: 0.55 * hold(t, K.bada - 0.4, 99, 0.6) + 0.25 * mad,
    lean: 4 * mad - 2 * hold(t, SNAP + 0.1, K.protest - 0.1, 0.4),
    smile: 0.6 * (1 - p(t, SNAP, 0.4, INOUT)) - 0.55 * p(t, SNAP, 0.4, INOUT) + 0.75 * got,
    brow: 0.9 * ask + 1.2 * mad + 0.7 * hold(t, SNAP + 0.1, K.protest, 0.3) + 0.5 * got,
    browTilt: 0.8 * hold(t, SNAP + 0.1, K.protest, 0.3) - 0.5 * mad + 0.4 * got,
    nod: 5 * hold(t, K.banta + 0.1, K.banta + 0.3, 0.25),
    open: Math.max(talkOpen(t, talking(t, ["protest"]) && t > K.protest + 0.3), 0.4 * hold(t, SNAP + 0.1, SNAP + 0.5, 0.2)),
    L: { to: l, w: Math.max(ask, mad), hand: "open", hr: 126, hrW: Math.max(ask, mad) },
    R: { to: [r[0] + shake, r[1]], w: Math.max(ask, mad), hand: point ? "point" : "open", hr: point ? 84 : lerp(-126, -96, p(t, K.protest - 0.1, 0.3, INOUT)), hrW: Math.max(ask, mad) },
  };
};
export const nikWait = (t: number): Acting => {
  const g = gaze(t, [[0, -0.6, 0], [OPEN3 + 0.3, -0.7, 0.2], [SNAP + 0.2, -0.7, 0], [K.ise + 0.15, -0.8, 0], [K.diya + 0.1, 0, 0], [K.hanse, -0.6, 0], [K.ontime, -0.7, 0]], 2.6);
  const oops = hold(t, K.ise + 0.1, K.hanse, 0.3);
  return { ...g, face: -0.5, smile: 0.7 - 0.3 * oops, brow: 1.1 * oops + 0.2, open: 0.3 * hold(t, K.ise + 0.15, K.ise + 0.6, 0.15), nod: 4 * hold(t, K.lautane, K.lautane + 0.2, 0.25), L: { to: [-98, -300], w: 1, hand: "open", hr: 100, hrW: 1, item: <g transform="rotate(-100) translate(-12,-12) scale(1.12)"><Cash n={3} label="₹" /></g> } };
};
/** a point in the shop, seen through the scene's camera */
const through = (x: number, y: number, cam: number, ox: number, oy: number) => [ox + (x - ox) * cam, oy + (y - oy) * cam] as const;
const SceneWisdom: React.FC<{ t: number }> = ({ t }) => {
  const mad = hold(t, K.protest - 0.2, K.laugh - 0.1, 0.45);
  const wise = hold(t, K.laugh, 99, 0.6);
  const cam = 1 + 0.03 * p(t, T3, 3, INOUT) + 0.04 * mad + 0.045 * wise;
  const ox = lerp(lerp(540, 300, p(t, K.protest - 0.3, 0.8, INOUT)), 620, p(t, K.laugh - 0.1, 0.9, INOUT));
  const oy = 1080;
  const dark = arc.darkIn(t);
  const puff = p(t, SNAP, 0.7);
  const bx = UX3 + U.s * (REST[0] - BX);
  const by = U.y + U.s * (REST[1] + 22);
  const fl = p(t, FUSE, FLIP - FUSE + 0.02, INOUT);
  const [sx, sy] = through(bx, by, cam, ox, oy);
  const say = (x: React.ReactNode) => <span style={{ fontFamily: DEV, fontWeight: 800, fontSize: 50, lineHeight: 1.2, color: C.ink }}>{x}</span>;
  return (
    <AbsoluteFill style={dark > 0.005 ? { filter: `brightness(${1 - 0.6 * dark})` } : {}}>
      <WarmBG t={t} />
      <AbsoluteFill style={{ ...stageMask, ...focus(dark, 10, 1) }}>
        <AbsoluteFill style={{ transform: `scale(${cam})`, transformOrigin: `${ox}px ${oy}px` }}>
          <Shop t={t} ux={UX3} id="u4" act={uncleB} back={2.2 + 2 * Math.max(mad, wise)} stock={false} uncleBlur={3.6 * mad}>
            {puff > 0 && puff < 1 && (
              <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
                {[-1, -0.6, -0.2, 0.25, 0.65, 1].map((q, i) => <circle key={q} cx={bx + 82 + q * (70 + 90 * puff)} cy={by - 26 - 40 * puff * (1 + (i % 2) * 0.6)} r={14 + 22 * puff} fill="#EAD8B4" opacity={0.75 * (1 - puff)} />)}
              </svg>
            )}
            <div style={{ position: "absolute", inset: 0, ...(mad > 0.02 || wise > 0.02 ? { filter: `blur(${1.6 * mad + 2.4 * wise}px)` } : {}) }}>
              <Person who="nikhil" x={NX} y={FEET} s={1.08} id="n3" t={t} ph={0.3} act={nikWait} />
            </div>
            <div style={{ position: "absolute", inset: 0, ...(wise > 0.02 ? { filter: `blur(${2.4 * wise}px)` } : {}) }}>
              <Person who="late" y={FEET} s={1.12} id="r3" t={t} ph={0.6} walks={[R_IN]} act={rohAsk} />
            </div>
          </Shop>
        </AbsoluteFill>
        <Shafts t={t} op={0.6} />
        <Sachets x={1052} y={384} t={t} s={1.1} n={3} ph={2} />
        <LensJar x={14} y={1512} s={0.86} />
        <Bubble x={56} y={436} w={560} h={172} tail={[226, 772]} u={sp(t, K.protest + 0.1, { damping: 16, stiffness: 130 })} out={p(t, K.laugh - 0.15, 0.3, INOUT)}>
          {say(<>अंकल, इसे तो<br /><span style={{ color: C.crimson }}>तुरंत दे दिया!</span></>)}
        </Bubble>
        <Bubble x={436} y={420} w={594} h={172} tail={[640, 716]} u={sp(t, K.nahi - 0.1, { damping: 16, stiffness: 130 })} out={p(t, FUSE - 0.05, 0.3, INOUT)}>
          {say(<>भरोसा <span style={{ color: "#0F8A7C" }}>टाइम पर</span><br />लौटाने से बनता है!</>)}
        </Bubble>
      </AbsoluteFill>
      {t >= FUSE && t < FLIP + 0.03 && (
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          <g transform={`translate(${lerp(sx, MID[0] - (KW * 2.2) / 2, fl)},${lerp(sy, MID[1] + (KH * 2.2) / 2, fl) - 60 * Math.sin(Math.PI * fl)}) scale(${lerp(U.s * cam, 2.2, fl)},${lerp(U.s * cam * 0.34, 2.2, fl)})`} style={{ filter: "drop-shadow(0 10px 12px rgba(40,14,6,0.4))" }}><Khata id="k5" open={0} swing={14 * Math.sin(fl * 5)} /></g>
        </svg>
      )}
    </AbsoluteFill>
  );
};

/* ===================================================================== SCENE 4 — THE BANK'S DIARY IS THE CIBIL SCORE */
const CARD = { x: 100, y: 446, w: 880, h: 930 };
/** half-circle score meter, 300 → 900, centre of the arc at (0,0) */
const Gauge: React.FC<{ id: string; r: number; w: number; v: number; dim?: number; labels?: number; glow?: number; light?: boolean }> = ({ id, r, w: W, v, dim = 0, labels = 0, glow = 0, light }) => {
  const u = clean((v - 300) / 600);
  const arcD = `M${-r},0 A${r},${r} 0 0 1 ${r},0`;
  const at = (x: number, k: number) => {
    const a = Math.PI * (1 - (x - 300) / 600);
    return [Math.cos(a) * r * k, -Math.sin(a) * r * k] as const;
  };
  return (
    <g>
      <defs><linearGradient id={`${id}g`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#EF4444" /><stop offset="0.34" stopColor="#F08A4B" /><stop offset="0.66" stopColor={C.gold} /><stop offset="0.86" stopColor={C.emerald} /><stop offset="1" stopColor="#14B8A6" /></linearGradient></defs>
      <path d={arcD} fill="none" stroke={light ? "rgba(20,26,46,0.10)" : "rgba(255,255,255,0.10)"} strokeWidth={W + 12} strokeLinecap="round" />
      <path d={arcD} fill="none" stroke={`url(#${id}g)`} strokeWidth={W} opacity={0.26 * (1 - 0.5 * dim)} />
      {u > 0.001 && <path d={arcD} fill="none" stroke={`url(#${id}g)`} strokeWidth={W} pathLength={1} strokeDasharray={`${u} 2`} opacity={1 - 0.7 * dim} style={{ filter: `drop-shadow(0 0 ${8 + 22 * glow}px rgba(45,212,191,${0.25 + 0.6 * glow}))` }} />}
      {Array.from({ length: 13 }).map((_, i) => {
        const x = 300 + i * 50;
        const [ax, ay] = at(x, 1 - (W / 2 + 8) / r);
        const [bx, by] = at(x, 1 - (W / 2 + (i % 2 ? 16 : 24)) / r);
        return <path key={i} d={`M${ax},${ay} L${bx},${by}`} stroke={light ? "rgba(20,26,46,0.35)" : "rgba(255,255,255,0.5)"} strokeWidth={3} strokeLinecap="round" />;
      })}
      {labels > 0 && [300, 500, 700, 900].map((x) => {
        const [lx, ly] = at(x, 1 + (W / 2 + 34) / r);
        return <text key={x} x={x === 300 || x === 900 ? at(x, 1)[0] : lx} y={x === 300 || x === 900 ? 74 : ly + 8} textAnchor="middle" style={{ fontFamily: SANS, fontWeight: 800, fontSize: labels }} fill={C.white}>{x}</text>;
      })}
      {/* a bead rides the arc, so nothing ever touches the number */}
      <g transform={`rotate(${180 * u}) translate(${-r},0)`} opacity={1 - 0.6 * dim}>
        <circle r={W * 0.72} fill="#fff" style={{ filter: "drop-shadow(0 0 10px rgba(255,255,255,0.75))" }} />
        <circle r={W * 0.42} fill={u < 0.45 ? "#EF4444" : u < 0.72 ? "#F5B942" : "#14B8A6"} />
      </g>
    </g>
  );
};
/** three digits in fixed slots (no jitter while it rolls); plus 0→1 brings the "+" in and re-centres the group */
const ScoreNum: React.FC<{ v: number; size: number; y: number; fill: string; plus?: number }> = ({ v, size, y, fill, plus = 0 }) => (
  <g transform={`translate(${-0.17 * size * plus},0)`} style={{ fontFamily: BEB, fontSize: size }} fill={fill}>
    {String(Math.round(v)).split("").map((d, i) => <text key={i} x={(i - 1) * size * 0.4} y={y} textAnchor="middle">{d}</text>)}
    {plus > 0 && <text x={size * 0.785} y={y} textAnchor="middle" opacity={plus}>+</text>}
  </g>
);
const Digits: React.FC<{ s: string; size: number }> = ({ s, size }) => <>{s.split("").map((c, i) => <span key={i} style={{ display: "inline-block", width: c === "." || c === "," ? size * 0.2 : size * 0.4, textAlign: "center" }}>{c}</span>)}</>;
const Backdrop: React.FC<{ t: number; beams: number }> = ({ t, beams }) => (
  <>
    <DarkBG t={t} beams={beams} />
    <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse 60% 34% at 92% 6%, rgba(26,75,255,0.26), rgba(26,75,255,0) 70%)" }} />
  </>
);
const Sheen: React.FC<{ t: number }> = ({ t }) => <div style={{ position: "absolute", top: -100, left: -300 + ((t * 190) % 1800), width: 150, height: 1300, background: "rgba(255,255,255,0.06)", transform: "skewX(-25deg)", filter: "blur(12px)" }} />;
const DARKCARD: React.CSSProperties = { ...glassDark(40), background: "linear-gradient(160deg, rgba(20,32,66,0.96), rgba(8,13,32,0.96))", border: "2px solid rgba(255,255,255,0.16)", boxSizing: "border-box", overflow: "hidden" };
const SWEEP = FLIP + 0.75;
const BankCard: React.FC<{ t: number }> = ({ t }) => {
  const v = lerp(300, 780, p(t, SWEEP, K.score + 0.1 - SWEEP, Easing.bezier(0.45, 0, 0.3, 1)));
  const hit = p(t, K.score + 0.05, 0.3, INOUT);
  const chip = (i: number, at: number, ok: boolean, a: string, b: string) => {
    const u = sp(t, at, { damping: 15, stiffness: 150 });
    const col = ok ? C.emerald : C.coral;
    return (
      <div style={{ position: "absolute", left: 40 + i * 410, width: 390, top: 704, height: 178, borderRadius: 32, boxSizing: "border-box", background: ok ? "rgba(45,212,191,0.12)" : "rgba(248,113,113,0.12)", border: `3px solid ${col}`, opacity: Math.min(1, u * 1.5), transform: `translateY(${(1 - u) * 50}px)` }}>
        <svg width={110} height={172} viewBox="-55 -86 110 172" style={{ position: "absolute", left: 14, top: 0 }}>
          <circle r={42} fill={col} opacity={0.22} />
          <g transform={`translate(0,${(ok ? -1 : 1) * 4 * Math.sin(t * 4)}) ${ok ? "" : "scale(1,-1)"}`}><path d="M0,26 V-22 M-20,-3 L0,-24 L20,-3" fill="none" stroke={col} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" /></g>
        </svg>
        <div style={{ position: "absolute", left: 132, top: 34, fontFamily: BEB, fontSize: 60, lineHeight: "64px", color: C.white, whiteSpace: "nowrap" }}>{a}</div>
        <div style={{ position: "absolute", left: 132, top: 104, fontFamily: SANS, fontWeight: 800, fontSize: 28, color: col, whiteSpace: "nowrap" }}>{b}</div>
      </div>
    );
  };
  return (
    <div style={{ position: "absolute", inset: 0, width: CARD.w, height: CARD.h }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 38, textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: 38, color: C.white }}>How well do you repay?</div>
      <svg width={CARD.w} height={CARD.h} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <g transform={`translate(440,540)`}>
          <ellipse cx={0} cy={-90} rx={300 + 40 * hit} ry={200} fill={C.emerald} opacity={0.13 * hit} style={{ filter: "blur(40px)" }} />
          <g transform="translate(-41,146) scale(0.7)"><Khata id="kb" open={0} swing={7 * Math.sin(t * 2.2)} /></g>
          <Gauge id="big" r={300} w={56} v={v} labels={30} glow={hit} />
          <ScoreNum v={v} size={184 * (1 + 0.07 * bump(t, K.score + 0.08, 0.35))} y={-66} fill={C.white} plus={p(t, K.score - 0.1, 0.25, INOUT)} />
          <text y={-8} textAnchor="middle" style={{ fontFamily: SANS, fontWeight: 800, fontSize: 36, letterSpacing: "0.03em" }} fill={mixC([169, 180, 204, 1], [45, 212, 191, 1], hit)}>{hit > 0.3 ? "EXCELLENT" : "OUT OF 900"}</text>
        </g>
      </svg>
      {chip(0, FLIP + 0.85, true, "PAY ON TIME", "score goes up")}
      {chip(1, FLIP + 1.05, false, "PAY LATE", "score goes down")}
    </div>
  );
};
const SceneBank: React.FC<{ t: number }> = ({ t }) => {
  const fl = p(t, FLIP, 0.95, INOUT);
  const a = 180 * fl;
  const front = a < 90;
  const out = p(t, K.loan - 0.25, 0.4, INOUT);
  const tl2 = 1 - p(t, FLIP + 0.9, 1.4, INOUT);
  const W = lerp(KW * 2.2, CARD.w, fl);
  const H = lerp(KH * 2.2, CARD.h, fl);
  return (
    <AbsoluteFill style={{ opacity: 1 - out }}>
      <AbsoluteFill style={{ opacity: arc.darkIn(t) }}><Backdrop t={t} beams={0.5 * arc.darkIn(t)} /></AbsoluteFill>
      <AbsoluteFill style={stageMask}>
        <div style={{ position: "absolute", left: lerp(MID[0] - KW * 1.1, CARD.x, fl), top: lerp(MID[1] - KH * 1.1, CARD.y, fl), width: W, height: H, transform: `perspective(1700px) translateX(${-90 * out}px) scale(${(1 - 0.12 * Math.sin(fl * Math.PI)) * (1 + 0.025 * p(t, FLIP + 0.9, 3.4, (x) => x)) * (1 - 0.12 * out)}) rotateX(${6 * tl2 * fl}deg) rotateY(${(front ? a : a - 180) - 6 * tl2 * fl}deg)` }}>
          {front ? (
            <svg width={W} height={H} viewBox={`0 ${-KH} ${KW} ${KH}`} preserveAspectRatio="none" style={{ overflow: "visible" }}><Khata id="kf" open={0} swing={6 * Math.sin(t * 6)} /></svg>
          ) : (
            <div style={{ position: "absolute", inset: 0, ...DARKCARD }}>
              <Sheen t={t} />
              <BankCard t={t} />
            </div>
          )}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ===================================================================== SCENE 5 — SAME LOAN, TWO SCORES */
const Face: React.FC<{ t: number; who: "nikhil" | "late"; col: string; size: number; id: string; act: (t: number) => Acting; style?: React.CSSProperties }> = ({ t, who, col, size, id, act, style }) => {
  const k = size / 154;
  return (
    <div style={{ position: "absolute", width: size, height: size, borderRadius: "50%", overflow: "hidden", border: `5px solid ${col}`, background: "linear-gradient(180deg, #EAF1FF, #FAF4E6)", boxSizing: "border-box", boxShadow: `0 0 30px ${col}88`, ...style }}>
      <Person who={who} x={size / 2 - 5} y={362 * k} s={0.6 * k} id={id} t={t} shadow={false} act={act} />
    </div>
  );
};
export const goodFace = (t: number): Acting => {
  const g = gaze(t, [[0, 0, 0], [K.loan + 0.6, 0.6, 0], [K.good - 0.1, 0.2, 0.7], [K.r85, 0, 0], [K.bad + 0.2, 0.7, 0], [K.r95 + 0.4, 0, 0]], 0.6);
  const joy = hold(t, K.r85 - 0.1, K.bad, 0.4);
  return { ...g, smile: 0.55 + 0.4 * joy, squint: 0.4 * joy, brow: 0.4 * joy, nod: 5 * hold(t, K.r85 + 0.2, K.r85 + 0.4, 0.22) };
};
export const badFace = (t: number): Acting => {
  const g = gaze(t, [[0, 0, 0], [K.loan + 0.9, -0.6, 0], [K.good + 0.3, -0.7, 0.3], [K.kam - 0.1, 0.1, 0.8], [K.r95 + 0.25, 0, 0]], 2.4);
  const sad = p(t, K.kam, 0.4, INOUT);
  const gasp = hold(t, K.r95 - 0.02, 99, 0.3);
  return { ...g, smile: 0.5 - 1.1 * sad, brow: 0.6 * sad + 0.7 * gasp, browTilt: 0.7 * sad, open: 0.45 * gasp, mouthW: 12 };
};
const Home: React.FC<{ col: string; id: string }> = ({ col, id }) => (
  <g strokeLinejoin="round">
    <defs><linearGradient id={id} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FFF6DF" /><stop offset="1" stopColor="#D9C29A" /></linearGradient></defs>
    <ellipse cy={2} rx={128} ry={12} fill="rgba(0,0,0,0.45)" />
    <path d="M-92,0 V-104 H92 V0 Z" fill={`url(#${id})`} stroke="#8A6236" strokeWidth={4} />
    <path d="M44,-176 V-206 H70 V-150 Z" fill="#A9583B" stroke="#6E2F1C" strokeWidth={4} />
    <path d="M-118,-96 L0,-198 L118,-96 L104,-84 L0,-172 L-104,-84 Z" fill={col} stroke="rgba(0,0,0,0.4)" strokeWidth={4} />
    <path d="M-92,-100 L0,-176 L92,-100 Z" fill={`url(#${id})`} />
    <path d="M-20,0 V-66 C-20,-78 20,-78 20,-66 V0 Z" fill="#854D2B" stroke="#4A2612" strokeWidth={4} />
    <circle cx={11} cy={-32} r={4} fill={C.gold} />
    {[-58, 58].map((x) => <g key={x}><path d={`M${x - 20},-78 H${x + 20} V-42 H${x - 20} Z`} fill="#BFE3FF" stroke="#8A6236" strokeWidth={4} /><path d={`M${x},-78 V-42 M${x - 20},-60 H${x + 20}`} stroke="#8A6236" strokeWidth={3} /></g>)}
    <circle cy={-124} r={14} fill="#BFE3FF" stroke="#8A6236" strokeWidth={4} />
  </g>
);
const CW = 480;
const CH = 852;
const LoanCard: React.FC<{ t: number; i: 0 | 1 }> = ({ t, i }) => {
  const ok = i === 0;
  const col = ok ? C.emerald : C.coral;
  const rgb: [number, number, number, number] = ok ? [45, 212, 191, 1] : [248, 113, 113, 1];
  const on = (ok ? K.good : K.bad) - 0.12;
  const u = sp(t, K.loan - 0.2 + i * 0.1, { damping: 16, stiffness: 140 });
  const lit = p(t, on, 0.4, INOUT);
  const v = lerp(300, ok ? 780 : 650, p(t, on + 0.05, ok ? 1.0 : 1.1, Easing.bezier(0.4, 0, 0.3, 1)));
  const swap = p(t, on + 0.1, 0.5, INOUT);
  const rAt = ok ? K.r85 : K.r95;
  const rate = sp(t, rAt - 0.04, { damping: 13, stiffness: 190 });
  const e = sp(t, rAt + (ok ? K.byaaj - K.r85 + 0.1 : 0.2), { damping: 15, stiffness: 160 });
  const b = p(t, rAt + (ok ? K.byaaj - K.r85 + 0.4 : 0.3), ok ? 0.7 : 0.55, INOUT);
  const total = interest(ok ? 8.5 : 9.5) / 1e5;
  const hit = bump(t, rAt, 0.35);
  const house = sp(t, K.loan + 0.08 + i * 0.14, { damping: 12, stiffness: 130 });
  return (
    <div style={{ position: "absolute", left: i ? 550 : 50, top: 526, width: CW, height: CH, ...DARKCARD, borderRadius: 36, border: `3px solid ${mixC([255, 255, 255, 0.2], rgb, lit)}`, boxShadow: `0 24px 60px rgba(0,0,0,0.5), 0 0 ${26 * lit + 40 * hit}px ${col}55`, opacity: Math.min(1, u * 1.5), transform: `translateY(${(1 - u) * 80}px) scale(${1 + 0.02 * hit})` }}>
      <Sheen t={t + i * 1.4} />
      <Face t={t} who={ok ? "nikhil" : "late"} col={mixC([169, 180, 204, 1], rgb, lit)} size={146} id={`fc${i}`} act={ok ? goodFace : badFace} style={{ left: 18, top: 20, boxShadow: "none" }} />
      <div style={{ position: "absolute", left: 184, top: 40, fontFamily: SANS, fontWeight: 800, fontSize: 28, color: C.sub, whiteSpace: "nowrap" }}>FRIEND {i + 1}</div>
      <div style={{ position: "absolute", left: 184, top: 76, fontFamily: BEB, fontSize: 62, lineHeight: "66px", color: col, whiteSpace: "nowrap" }}>{ok ? "PAYS ON TIME" : "PAYS LATE"}</div>
      <svg width={CW} height={CH} style={{ position: "absolute", left: -3, top: -3, overflow: "visible" }}>
        <g transform="translate(240,372)">
          <Gauge id={`sm${i}`} r={164} w={36} v={v} dim={1 - lit} />
          {lit > 0.02 ? <ScoreNum v={v} size={104} y={-26} fill={lit > 0.5 ? C.white : "#8592B0"} plus={ok ? p(t, on + 0.85, 0.25, INOUT) : 0} /> : <text y={-26} textAnchor="middle" style={{ fontFamily: BEB, fontSize: 104 }} fill="#8592B0">???</text>}
          <text y={10} textAnchor="middle" style={{ fontFamily: SANS, fontWeight: 800, fontSize: 24 }} fill={lit > 0.5 ? col : "#8592B0"}>{ok || lit < 0.5 ? "CIBIL SCORE" : "LOW SCORE"}</text>
        </g>
        {swap < 0.5 && (
          <g opacity={clean(1 - 2 * swap)} transform={`translate(240,${742 + 30 * swap}) scale(${1.24 * house * (1 - 0.2 * swap)})`}>
            <Home col={ok ? "#2C9C8C" : "#D0605A"} id={`hm${i}`} />
          </g>
        )}
        {swap < 0.5 && <text x={240} y={806} textAnchor="middle" opacity={clean(1 - 2 * swap) * clean(house)} style={{ fontFamily: SANS, fontWeight: 800, fontSize: 30 }} fill={C.white}>Same home, same bank</text>}
      </svg>
      {swap > 0.5 && (
        <div style={{ position: "absolute", inset: 0, opacity: clean(2 * swap - 1) }}>
          <div style={{ position: "absolute", left: 24, right: 24, top: 410, height: 158, borderRadius: 28, boxSizing: "border-box", background: mixC([255, 255, 255, 0.05], [rgb[0], rgb[1], rgb[2], 0.16], clean(rate)), border: `3px ${rate > 0.02 ? "solid" : "dashed"} ${rate > 0.02 ? col : "rgba(255,255,255,0.3)"}`, display: "flex", alignItems: "center", justifyContent: "center", gap: 16 }}>
            <span style={{ fontFamily: BEB, fontSize: 138, lineHeight: "150px", color: rate > 0.02 ? col : "#8592B0", transform: `scale(${rate > 0.02 ? 1.16 - 0.16 * rate : 1})`, transformOrigin: "100% 50%", textShadow: rate > 0.02 ? `0 0 30px ${col}77` : undefined }}>{rate > 0.02 ? (ok ? "8.5%" : "9.5%") : "?%"}</span>
            <span style={{ fontFamily: SANS, fontWeight: 800, fontSize: 27, lineHeight: 1.2, color: C.white, textAlign: "left" }}>INTEREST<br />A YEAR</span>
          </div>
          <div style={{ position: "absolute", left: 30, right: 30, top: 590, height: 66, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <span style={{ fontFamily: SANS, fontWeight: 800, fontSize: 28, color: C.sub }}>Monthly EMI</span>
            <span style={{ fontFamily: BEB, fontSize: 64, color: e > 0.02 ? C.white : "#5F6C8C", display: "inline-block", transform: `scale(${e > 0.02 ? 1.25 - 0.25 * e : 1})`, transformOrigin: "100% 50%" }}>{e > 0.02 ? `₹${Math.round(emi(ok ? 8.5 : 9.5)).toLocaleString("en-IN")}` : "₹ ?"}</span>
          </div>
          <div style={{ position: "absolute", left: 30, right: 30, top: 666, height: 3, background: "rgba(255,255,255,0.14)" }} />
          <div style={{ position: "absolute", left: 30, right: 30, top: 682 }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", height: 78 }}>
              <span style={{ fontFamily: SANS, fontWeight: 800, fontSize: 28, lineHeight: 1.15, color: C.sub }}>Total<br />interest</span>
              <span style={{ fontFamily: BEB, fontSize: 70, color: b > 0 ? col : "#5F6C8C", whiteSpace: "nowrap" }}>{b > 0 ? <>₹<Digits s={(total * b).toFixed(2)} size={70} /><span style={{ fontSize: 44 }}> LAKH</span></> : "₹ ?"}</span>
            </div>
            <div style={{ marginTop: 12, height: 34, borderRadius: 17, background: "rgba(255,255,255,0.10)", overflow: "hidden" }}>
              <div style={{ width: `${(100 * total * b) / 64}%`, height: "100%", borderRadius: 17, background: ok ? "linear-gradient(90deg, #0F9C8C, #2DD4BF)" : "linear-gradient(90deg, #B91C1C, #F87171)", boxShadow: `0 0 20px ${col}99` }} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
const Strip: React.FC<{ t: number }> = ({ t }) => (
  <div style={{ position: "absolute", left: 50, top: 434, width: 980, height: 74, display: "flex", gap: 14 }}>
    {([["EXAMPLE LOAN", "₹50 LAKH", K.l50 - 0.08], ["TIME", "20 YEARS", K.y20 - 0.08]] as const).map(([a, b, at], i) => {
      const u = sp(t, at, { damping: 15, stiffness: 160 });
      return (
        <div key={a} style={{ flex: i ? 0.8 : 1, height: 74, borderRadius: 24, background: "rgba(255,255,255,0.07)", border: `2px solid ${mixC([255, 255, 255, 0.16], [245, 185, 66, 0.8], u)}`, boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center", gap: 16, whiteSpace: "nowrap", opacity: p(t, K.loan - 0.1 + i * 0.08, 0.3) }}>
          <span style={{ fontFamily: SANS, fontWeight: 800, fontSize: 24, color: C.sub }}>{a}</span>
          <span style={{ fontFamily: BEB, fontSize: 52, color: C.gold, opacity: clean(u * 1.5), transform: `scale(${1.3 - 0.3 * Math.min(1, u)})`, transformOrigin: "0 50%", display: "inline-block" }}>{b}</span>
        </div>
      );
    })}
  </div>
);

/* ===================================================================== SCENE 6 — ONE PER CENT IS ABOUT EIGHT LAKH */
export const shockFace = (t: number): Acting => {
  const g = gaze(t, [[0, -0.5, 0.4], [K.fark, -0.5, 0.7], [K.l8 + 0.05, 0, 0], [K.extra, -0.4, 0.8], [K.padega - 0.2, 0, 0]], 1.2);
  const s = p(t, K.l8 - 0.04, 0.22, INOUT);
  return { ...g, smile: -0.3 - 0.3 * s, brow: 0.5 + 1.2 * s, browTilt: 0.7, open: 0.12 + 0.85 * s * (1 - 0.35 * p(t, K.extra, 0.5, INOUT)), mouthW: 12 - 3 * s };
};
const Penalty: React.FC<{ t: number; gone: number }> = ({ t, gone }) => {
  const u = sp(t, K.one - 0.12, { damping: 16, stiffness: 130 });
  if (u <= 0 || gone >= 1) return null;
  const slam = sp(t, K.l8 - 0.04, { damping: 13, stiffness: 210 });
  const jolt = 6 * Math.sin((t - K.l8) * 48) * bump(t, K.l8 + 0.02, 0.32);
  const shake = 3.5 * Math.sin(t * 44) * hold(t, K.l8 + 0.05, K.l8 + 0.5, 0.15);
  const row = (i: number, at: number, top: number, sign: string, a: string, b: string, val: string, col: string) => {
    const q = sp(t, K.one - 0.06 + i * 0.1, { damping: 15, stiffness: 150 });
    const v = sp(t, at, { damping: 13, stiffness: 170 });
    return (
      <div style={{ position: "absolute", left: 40, right: 40, top, height: 156, borderRadius: 30, background: "rgba(255,255,255,0.06)", border: `3px solid ${v > 0.05 ? `${col}aa` : "rgba(255,255,255,0.16)"}`, boxSizing: "border-box", opacity: Math.min(1, q * 1.5), transform: `translateY(${(1 - q) * 44}px)` }}>
        <div style={{ position: "absolute", left: 34, top: 26, fontFamily: BEB, fontSize: 60, lineHeight: "62px", color: col, whiteSpace: "nowrap" }}>{a}</div>
        <div style={{ position: "absolute", left: 34, top: 92, fontFamily: SANS, fontWeight: 800, fontSize: 28, color: C.sub, whiteSpace: "nowrap" }}>{b}</div>
        <div style={{ position: "absolute", right: 34, top: 0, height: 150, display: "flex", alignItems: "center", gap: 14, fontFamily: BEB, fontSize: 98, color: C.white, whiteSpace: "nowrap", opacity: clean(v * 1.6), transform: `scale(${1.25 - 0.25 * v})`, transformOrigin: "100% 50%" }}><span style={{ color: C.sub }}>{sign}</span>{val}<span style={{ fontSize: 56 }}>LAKH</span></div>
      </div>
    );
  };
  return (
    <AbsoluteFill style={{ ...stageMask, ...focus(gone, 20, 0.4), opacity: 1 - gone }}>
      <div style={{ position: "absolute", inset: 0, transform: `scale(${1 + 0.02 * p(t, K.one, K.late - K.one, (x) => x)})`, transformOrigin: "540px 1000px" }}>
        <div style={{ position: "absolute", left: 50, top: 468, width: 980, height: 916, ...DARKCARD, borderRadius: 44, background: "linear-gradient(160deg, rgba(28,24,56,0.98), rgba(9,9,26,0.98))", border: `3px solid ${C.coral}`, boxShadow: "0 0 60px rgba(248,113,113,0.32), 0 40px 90px rgba(0,0,0,0.6)", opacity: Math.min(1, u * 1.5), transform: `translate(${jolt}px,${(1 - u) * 90}px)` }}>
          <Sheen t={t} />
          <div style={{ position: "absolute", left: 44, top: 40, fontFamily: SANS, fontWeight: 800, fontSize: 40, lineHeight: 1.2, color: C.white }}>Total interest on the<br />same ₹50 lakh loan</div>
          {row(0, K.p1 + 0.05, 164, "", "LOW SCORE", "9.5% for 20 years", "₹61.86", C.coral)}
          {row(1, K.fark, 340, "−", "GOOD SCORE", "8.5% for 20 years", "₹54.14", C.emerald)}
          <div style={{ position: "absolute", left: 60, right: 60, top: 520, height: 6, borderRadius: 3, background: "rgba(255,255,255,0.55)", transform: `scaleX(${p(t, K.fark + 0.3, 0.45, INOUT)})`, transformOrigin: "0 50%" }} />
          <div style={{ position: "absolute", left: 40, right: 40, top: 552, height: 276, borderRadius: 34, border: "4px dashed rgba(248,113,113,0.6)", boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: BEB, fontSize: 84, color: C.coral, opacity: sp(t, K.one + 0.12) * (1 - clean(slam * 2)), transform: `scale(${1 + 0.012 * Math.sin(t * 6)})` }}>HOW MUCH EXTRA?</div>
          <div style={{ position: "absolute", left: 40, right: 40, top: 552, height: 276, borderRadius: 34, background: "linear-gradient(150deg, #F05252, #B91C1C)", border: "4px solid #FFD0D0", boxSizing: "border-box", textAlign: "center", color: "#fff", opacity: clean(slam * 2), transform: `scale(${1.3 - 0.3 * slam})`, boxShadow: "0 0 70px rgba(239,68,68,0.6)" }}>
            <div style={{ marginTop: 18, fontFamily: BEB, fontSize: 184, lineHeight: "168px", whiteSpace: "nowrap" }}>~₹8 LAKH</div>
            <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 37, opacity: p(t, K.l8 + 0.32, 0.3), whiteSpace: "nowrap" }}>₹7.72 LAKH MORE IN INTEREST</div>
          </div>
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 28, textAlign: "center", fontFamily: SANS, fontWeight: 700, fontSize: 24, color: "#A9B4CC" }}>Example only • your rate depends on the bank</div>
        </div>
        <Face t={t} who="late" col={C.coral} size={204} id="pip" act={shockFace} style={{ left: 806 + shake, top: 414, opacity: clean(sp(t, K.one + 0.1) * 1.5), transform: `scale(${sp(t, K.one + 0.1, { damping: 12, stiffness: 150 }) * (1 + 0.1 * p(t, K.l8 - 0.04, 0.25, INOUT))})` }} />
        <Sparkles t={t} at={K.l8 + 0.02} cx={540} cy={1158} col={C.coral} />
      </div>
    </AbsoluteFill>
  );
};
/** three-tongue cartoon flame, base at (0,0); u = how tall it stands */
const Flame: React.FC<{ t: number; ph: number; u: number }> = ({ t, ph, u }) => {
  if (u <= 0.01) return null;
  const s = (k: number, a: number) => a * Math.sin(t * (7 + k * 1.7) + ph + k * 1.3);
  const one = (h: number, W: number, k: number) => `M${-W},0 C${-W * 1.25},${-h * 0.3} ${-W * 0.5 + s(k, 6)},${-h * 0.42} ${-W * 0.62 + s(k, 9)},${-h * 0.72} C${-W * 0.3 + s(k, 6)},${-h * 0.6} ${-W * 0.16},${-h * 0.62} ${s(k + 1, 13)},${-h * (1 + 0.06 * Math.sin(t * 9 + ph + k))} C${W * 0.2 + s(k, 6)},${-h * 0.66} ${W * 0.42},${-h * 0.62} ${W * 0.6 + s(k + 2, 9)},${-h * 0.62} C${W * 0.5},${-h * 0.4} ${W * 1.25},${-h * 0.3} ${W},0 C${W * 0.5},${W * 0.24} ${-W * 0.5},${W * 0.24} ${-W},0 Z`;
  return (
    <g transform={`scale(${0.55 + 0.45 * u},${u})`}>
      <path d={one(190, 62, 0)} fill="#EF4444" />
      <path d={one(142, 46, 1)} fill="#F97316" />
      <path d={one(92, 30, 2)} fill="#FFD35A" />
    </g>
  );
};
const Bundle: React.FC = () => (
  <g>
    {[4, 3, 2, 1, 0].map((i) => <path key={i} d={`M-104,${-34 + i * 11} H104 V${-20 + i * 11} H-104 Z`} fill={i % 2 ? "#BBDCC0" : "#D3EBD4"} stroke="#4E8A63" strokeWidth={2.4} />)}
    <path d="M-104,-34 L-78,-66 H126 L104,-34 Z" fill="#DDF1DD" stroke="#4E8A63" strokeWidth={2.6} strokeLinejoin="round" />
    <path d="M-24,-66 H22 L0,-34 H-46 Z M-46,-34 H0 V26 H-46 Z" fill="#F5B942" stroke="#9A6E1D" strokeWidth={2.4} />
    <text x={-23} y={7} textAnchor="middle" style={{ fontFamily: BEB, fontSize: 40 }} fill="#5B3D08">₹</text>
  </g>
);
const Habits: React.FC<{ t: number; gone: number }> = ({ t, gone }) => {
  const at1 = K.late - 0.19;
  if (t < at1 || gone >= 1) return null;
  const u1 = sp(t, at1, { damping: 16, stiffness: 140 });
  const u2 = sp(t, at1 + 0.1, { damping: 16, stiffness: 140 });
  const u3 = sp(t, at1 + 0.2, { damping: 16, stiffness: 140 });
  const x1 = sp(t, K.lateW + 0.06, { damping: 14, stiffness: 210 });
  const use = lerp(12, 85, p(t, K.zyada - 0.1, K.use + 0.55 - K.zyada, Easing.bezier(0.4, 0, 0.35, 1)));
  const over = p(use, 30, 6, (x) => x);
  const x2 = sp(t, K.use + 0.42, { damping: 14, stiffness: 210 });
  const lit = p(t, K.card - 0.1, 0.4, INOUT);
  const burn = p(t, K.burn + 0.1, 1.1, INOUT);
  const boom = sp(t, K.jala - 0.02, { damping: 13, stiffness: 190 });
  const verdict = (u: number, s: string) => (
    <div style={{ position: "absolute", left: 238, top: 128, height: 74, padding: "0 24px", borderRadius: 22, background: "linear-gradient(150deg, #F05252, #B91C1C)", display: "flex", alignItems: "center", gap: 14, fontFamily: BEB, fontSize: 58, color: "#fff", whiteSpace: "nowrap", opacity: clean(u * 2), transform: `scale(${1.3 - 0.3 * u})`, transformOrigin: "0 50%" }}>{s}<svg width={42} height={42} viewBox="-20 -20 40 40"><Mark ok={false} u={1} w={8} col="#fff" /></svg></div>
  );
  const box = (top: number, h: number, u: number, hot: number, kids: React.ReactNode) => (
    <div style={{ position: "absolute", left: 50, top, width: 980, height: h, ...DARKCARD, borderRadius: 38, background: mixC([22, 26, 56, 0.96], [66, 18, 32, 0.97], hot), border: `3px solid ${mixC([255, 255, 255, 0.2], [248, 113, 113, 1], hot)}`, boxShadow: `0 20px 50px rgba(0,0,0,0.5), 0 0 ${40 * hot}px rgba(239,68,68,0.4)`, opacity: Math.min(1, u * 1.5), transform: `translateY(${(1 - u) * 70}px)` }}>{kids}</div>
  );
  return (
    <AbsoluteFill style={{ ...stageMask, ...focus(gone, 16, 0.5), opacity: 1 - gone }}>
      {box(440, 246, u1, clean(x1), (
        <>
          <Sheen t={t} />
          <svg width={210} height={240} viewBox="-105 -120 210 240" style={{ position: "absolute", left: 16, top: 0, overflow: "visible" }}>
            <g transform={`rotate(${-4 + 3 * Math.sin(t * 30) * bump(t, K.lateW + 0.08, 0.4)})`}>
              <path d="M-72,-70 H72 C78,-70 82,-66 82,-60 V72 C82,78 78,82 72,82 H-72 C-78,82 -82,78 -82,72 V-60 C-82,-66 -78,-70 -72,-70 Z" fill="#FFFDF6" stroke="#D8C79E" strokeWidth={3} />
              <path d="M-72,-70 H72 C78,-70 82,-66 82,-60 V-30 H-82 V-60 C-82,-66 -78,-70 -72,-70 Z" fill="#D8434A" />
              {[-40, 40].map((x) => <path key={x} d={`M${x},-84 V-58`} stroke="#8592B0" strokeWidth={9} strokeLinecap="round" />)}
              <text y={-39} textAnchor="middle" style={{ fontFamily: SANS, fontWeight: 800, fontSize: 25 }} fill="#fff">BILL DUE</text>
              <text y={58} textAnchor="middle" style={{ fontFamily: BEB, fontSize: 92 }} fill="#3A3247" opacity={1 - 0.65 * clean(x1)}>5</text>
              {x1 > 0 && <g transform="translate(0,26) scale(3.1)"><Mark ok={false} u={clean((t - K.lateW - 0.04) / 0.22)} w={5} /></g>}
            </g>
          </svg>
          <div style={{ position: "absolute", left: 238, top: 34, fontFamily: BEB, fontSize: 86, lineHeight: "88px", color: C.white, whiteSpace: "nowrap" }}>EVEN 1 LATE BILL</div>
          <div style={{ position: "absolute", left: 238, top: 136, fontFamily: SANS, fontWeight: 800, fontSize: 34, color: C.sub, opacity: 1 - p(t, K.lateW - 0.12, 0.18, INOUT) }}>missed by a few days</div>
          {verdict(x1, "SCORE FALLS")}
        </>
      ))}
      {box(706, 300, u2, clean(x2), (
        <>
          <Sheen t={t + 2} />
          <svg width={210} height={294} viewBox="-105 -147 210 294" style={{ position: "absolute", left: 16, top: -22, overflow: "visible", opacity: 0.55 + 0.45 * lit }}>
            <g transform={`rotate(${-7 + 1.5 * Math.sin(t * 1.6)})`}>
              <path d="M-84,-54 H84 C91,-54 96,-49 96,-42 V42 C96,49 91,54 84,54 H-84 C-91,54 -96,49 -96,42 V-42 C-96,-49 -91,-54 -84,-54 Z" fill={mixC([46, 92, 214, 1], [200, 40, 48, 1], over)} stroke="rgba(255,255,255,0.6)" strokeWidth={3} />
              <path d="M-96,-30 H96 V-10 H-96 Z" fill="rgba(0,0,0,0.45)" />
              <path d="M-78,6 H-46 V28 H-78 Z" fill={C.gold} />
              <path d="M-30,18 H40 M56,18 H78" stroke="#fff" strokeWidth={6} strokeLinecap="round" opacity={0.8} />
            </g>
          </svg>
          <div style={{ position: "absolute", left: 238, top: 32, fontFamily: BEB, fontSize: 86, lineHeight: "88px", color: C.white, whiteSpace: "nowrap", opacity: 0.6 + 0.4 * lit }}>TOO MUCH CARD USE</div>
          <div style={{ position: "absolute", left: 238, top: 134, fontFamily: SANS, fontWeight: 800, fontSize: 34, color: C.sub, opacity: 1 - p(t, K.use + 0.24, 0.18, INOUT) }}>spending close to the limit</div>
          {verdict(x2, "SCORE FALLS")}
          <div style={{ position: "absolute", left: 44, right: 170, top: 232, height: 34, borderRadius: 17, background: "rgba(255,255,255,0.12)" }}>
            <div style={{ width: `${use}%`, height: "100%", borderRadius: 17, background: mixC([45, 212, 191, 1], [239, 68, 68, 1], over), boxShadow: `0 0 18px ${mixC([45, 212, 191, 0.6], [239, 68, 68, 0.8], over)}` }} />
            <div style={{ position: "absolute", left: "30%", top: -10, width: 5, height: 54, borderRadius: 3, background: C.gold }} />
          </div>
          <div style={{ position: "absolute", right: 36, top: 216, width: 120, textAlign: "right", fontFamily: BEB, fontSize: 62, lineHeight: "66px", color: over > 0.5 ? C.coral : C.emerald }}>{Math.round(use)}%</div>
        </>
      ))}
      {box(1026, 362, u3, burn, (
        <>
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 300, background: "radial-gradient(ellipse 60% 90% at 28% 100%, rgba(249,115,22,0.55), rgba(249,115,22,0) 70%)", opacity: burn }} />
          <svg width={974} height={356} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
            <g transform="translate(262,300)">
              <ellipse cy={30} rx={186} ry={16} fill="rgba(0,0,0,0.5)" />
              <g opacity={burn}>{[[-104, 0.85, 0], [96, 0.95, 2], [-4, 1.25, 4]].map(([x, s, ph]) => <g key={ph} transform={`translate(${x},-20) scale(${s})`}><Flame t={t} ph={ph} u={burn} /></g>)}</g>
              <g style={{ filter: burn > 0.02 ? `brightness(${1 - 0.5 * burn}) sepia(${0.6 * burn})` : undefined }}>
                <g transform="translate(-86,0) scale(0.82)"><Bundle /></g>
                <g transform="translate(92,0) scale(0.82)"><Bundle /></g>
                <g transform="translate(0,-50) scale(0.82)"><Bundle /></g>
              </g>
              <g opacity={burn}>{[[-160, 0.5, 1], [-56, 0.58, 3], [52, 0.52, 5], [156, 0.5, 6]].map(([x, s, ph]) => <g key={ph} transform={`translate(${x},36) scale(${s})`}><Flame t={t} ph={ph} u={burn} /></g>)}</g>
              {Array.from({ length: 16 }).map((_, i) => {
                const q = (t * (0.45 + (i % 4) * 0.09) + i * 0.37) % 1;
                return <circle key={i} cx={-170 + ((i * 67) % 350) + 16 * Math.sin(t * 2 + i)} cy={-20 - 290 * q} r={5 - 3 * q} fill={i % 2 ? "#FFD35A" : "#F97316"} opacity={burn * Math.sin(Math.PI * q)} />;
              })}
            </g>
          </svg>
          <div style={{ position: "absolute", left: 500, top: 96, width: 450, textAlign: "center", opacity: 1 - clean(boom * 3) }}>
            <div style={{ fontFamily: BEB, fontSize: 100, lineHeight: "104px", color: C.white }}>YOUR MONEY</div>
            <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 30, color: C.sub }}>saved over many years</div>
          </div>
          <div style={{ position: "absolute", left: 500, top: 66, width: 450, textAlign: "center", opacity: clean(boom * 3 - 0.6), transform: `scale(${1.35 - 0.35 * boom})` }}>
            <div style={{ fontFamily: BEB, fontSize: 128, lineHeight: "116px", color: "#FFB27A", textShadow: "0 0 34px rgba(249,115,22,0.8)" }}>LAKHS<br />BURNED</div>
          </div>
        </>
      ))}
    </AbsoluteFill>
  );
};

/* ===================================================================== SCENE 7 — TWO GOLDEN RULES */
const Whisper: React.FC<{ t: number }> = ({ t }) => {
  const u = p(t, K.rule1 - 0.28, 0.35, INOUT);
  if (u <= 0) return null;
  const mv = p(t, K.rule2 - 0.2, 0.7, INOUT);
  const g = sp(t, K.rule1 - 0.26, { damping: 16, stiffness: 130 });
  const m = sp(t, K.rule2 + 0.02, { damping: 15, stiffness: 120 });
  const l1 = p(t, K.rule1 + 0.05, 0.5);
  const l2 = p(t, K.rule2 + 0.05, 0.5);
  const use = lerp(80, 24, p(t, K.rule2 + 0.3, K.andar + 0.2 - K.rule2, INOUT));
  const safe = p(30 - use, 0, 4, (x) => x);
  const cap = (x: number, s: string, op: number) => <div style={{ position: "absolute", left: x - 230, width: 460, top: 850, textAlign: "center", fontFamily: BEB, fontSize: 74, color: C.gold, whiteSpace: "nowrap", opacity: op }}>{s}</div>;
  const cx = lerp(540, 296, mv);
  return (
    <AbsoluteFill style={{ opacity: u }}>
      <div style={{ position: "absolute", left: 140, top: 380, width: 800, height: 1000, background: "linear-gradient(180deg, rgba(255,240,200,0), rgba(255,240,200,0.15) 14%, rgba(180,255,230,0))", clipPath: "polygon(42% 0, 58% 0, 100% 100%, 0 100%)", filter: "blur(18px)" }} />
      <div style={{ position: "absolute", inset: 0, transform: `translateY(34px) scale(${0.97 + 0.05 * p(t, K.rule1, WIPE - K.rule1, INOUT)})`, transformOrigin: "540px 900px" }}>
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          <defs><linearGradient id="gd" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FFF1C1" /><stop offset="0.45" stopColor={C.gold} /><stop offset="1" stopColor="#A9741A" /></linearGradient></defs>
          <g transform={`translate(${cx},${650 + 6 * Math.sin(t * 1.2)}) scale(${lerp(1.18, 1, mv) * (0.7 + 0.3 * g)})`} opacity={clean(g * 1.4)} style={{ filter: "drop-shadow(0 0 22px rgba(245,185,66,0.4))" }}>
            <path d="M-128,-112 H128 C140,-112 148,-104 148,-92 V128 C148,140 140,148 128,148 H-128 C-140,148 -148,140 -148,128 V-92 C-148,-104 -140,-112 -128,-112 Z" fill="#121B3C" stroke="url(#gd)" strokeWidth={10} />
            <path d="M-128,-112 H128 C140,-112 148,-104 148,-92 V-52 H-148 V-92 C-148,-104 -140,-112 -128,-112 Z" fill="url(#gd)" />
            {[-74, 74].map((x) => <path key={x} d={`M${x},-138 V-92`} stroke="#FFF1C1" strokeWidth={16} strokeLinecap="round" />)}
            {Array.from({ length: 12 }).map((_, i) => {
              const k = sp(t, K.rule1 + 0.25 + i * 0.07, { damping: 12, stiffness: 200 });
              return (
                <g key={i} transform={`translate(${-99 + (i % 4) * 66},${-10 + Math.floor(i / 4) * 58})`}>
                  <circle r={22} fill="rgba(255,255,255,0.08)" />
                  <g transform={`scale(${k})`}><circle r={22} fill={C.emerald} /><path d="M-10,1 L-3,8 L11,-8" fill="none" stroke="#053B35" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" /></g>
                </g>
              );
            })}
          </g>
          {m > 0 && (
            <g transform={`translate(784,${650 + 6 * Math.sin(t * 1.2 + 1)}) scale(${m})`} style={{ filter: "drop-shadow(0 0 22px rgba(245,185,66,0.4))" }}>
              <path d="M-168,-106 H168 C182,-106 192,-96 192,-82 V34 C192,48 182,58 168,58 H-168 C-182,58 -192,48 -192,34 V-82 C-192,-96 -182,-106 -168,-106 Z" fill="#121B3C" stroke="url(#gd)" strokeWidth={9} />
              <path d="M-192,-68 H192 V-36 H-192 Z" fill="url(#gd)" />
              <path d="M-160,-6 H-112 V28 H-160 Z" fill="url(#gd)" />
              <text x={166} y={34} textAnchor="end" style={{ fontFamily: BEB, fontSize: 66 }} fill={mixC([248, 113, 113, 1], [45, 212, 191, 1], safe)}>{Math.round(use)}%</text>
              <path d="M-176,112 H176" stroke="rgba(255,255,255,0.14)" strokeWidth={34} strokeLinecap="round" />
              <path d={`M-176,112 H${-176 + 352 * (use / 100)}`} stroke={mixC([248, 113, 113, 1], [45, 212, 191, 1], safe)} strokeWidth={34} strokeLinecap="round" />
              <path d={`M${-176 + 352 * 0.3 + 14},84 V140`} stroke={C.gold} strokeWidth={6} strokeLinecap="round" />
            </g>
          )}
        </svg>
        {cap(cx, "100% ON TIME", l1)}
        {cap(784, "UNDER 30% USED", l2)}
        <div style={{ position: "absolute", left: 30, width: 1020, top: 990, textAlign: "center", fontFamily: SANS, fontWeight: 800, letterSpacing: "-0.02em", fontSize: 64, lineHeight: 1.2, color: C.white }}>
          <div style={{ opacity: l1, transform: `translateY(${(1 - l1) * 26}px)` }}>Pay every bill <span style={{ color: C.emerald }}>on time.</span></div>
          <div style={{ opacity: l2, transform: `translateY(${(1 - l2) * 26}px)`, marginTop: 18 }}>Use <span style={{ color: C.gold }}>less than 30%</span> of<br />your card limit.</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
const SceneLoan: React.FC<{ t: number }> = ({ t }) => {
  const r = p(t, K.one - 0.18, 0.4, INOUT);
  const next = p(t, K.late - 0.38, 0.32, INOUT);
  const gone = p(t, K.rule1 - 0.3, 0.45, INOUT);
  return (
    <AbsoluteFill>
      <Backdrop t={t} beams={0.5 + 0.5 * hold(t, K.one, K.rule1)} />
      {next < 1 && (
        <AbsoluteFill style={{ ...stageMask, opacity: 1 - next }}>
          <AbsoluteFill style={{ ...focus(r, 9, 0.4), transform: `scale(${1 + 0.03 * p(t, K.loan, K.one - K.loan, (x) => x) + 0.08 * r})`, transformOrigin: "540px 1050px" }}>
            <Strip t={t} />
            <LoanCard t={t} i={0} />
            <LoanCard t={t} i={1} />
            <div style={{ position: "absolute", left: 494, top: 806, width: 92, height: 92, borderRadius: 46, background: "linear-gradient(150deg, #FFE9A8, #F5B942 50%, #C98718)", border: "5px solid #fff", boxSizing: "border-box", boxShadow: "0 0 34px rgba(245,185,66,0.6)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: BEB, fontSize: 46, color: "#4A2E05", transform: `scale(${sp(t, K.loan + 0.5, { damping: 12, stiffness: 170 })})` }}>VS</div>
            <div style={{ position: "absolute", left: 0, width: 1080, top: 1390, textAlign: "center", fontFamily: SANS, fontWeight: 700, fontSize: 24, color: "#A9B4CC", opacity: p(t, K.good, 0.4) }}>Example only • rates change from bank to bank</div>
          </AbsoluteFill>
        </AbsoluteFill>
      )}
      <Penalty t={t} gone={next} />
      <Habits t={t} gone={gone} />
      <Whisper t={t} />
    </AbsoluteFill>
  );
};

/* ===================================================================== SCENE 8 — LOOK CLOSER, CHECK TODAY, FOLLOW */
const BAN = { x: 80, y: 896, w: 920, h: 290 };
const R = 184;
export const uncleOut = (t: number): Acting => {
  const on = p(t, CTA - 0.05, 0.35, INOUT);
  const up = p(t, CTA + 0.4, 0.85, INOUT);
  const g = gaze(t, [[0, 0, 0], [CLICK - 0.75, 0.45, 0.7], [CLICK + 0.45, 0, 0]], 0.9);
  return {
    ...g,
    smile: 0.95,
    squint: 0.35,
    brow: 0.3,
    nod: 5 * hold(t, CLICK + 0.3, CLICK + 0.5, 0.25),
    head: -2 + 2 * Math.sin(t * 1.1),
    L: { to: [lerp(-90, -136, up) - 5 * Math.sin(t * 5) * up - 46 * Math.sin(Math.PI * up) ** 2, lerp(-244, -430, up)], w: on, hand: "open", hr: lerp(12, 176, up) + 9 * Math.sin(t * 5) * up, hrW: on },
    R: { to: [160, -392], w: 1, plumb: true, hand: "fist", hr: 172, hrW: 1, item: inHand(172, 1, <Khata id="ko" open={0} swing={7 * Math.sin(t * 2.1)} />) },
  };
};
const SceneOutro: React.FC<{ t: number }> = ({ t }) => {
  const inn = sp(t, WIPE + 0.1, { damping: 16, stiffness: 140 });
  const scan = p(t, WIPE + 0.58, TURN - WIPE - 0.7, INOUT);
  const lx = lerp(lerp(-220, 330, p(t, WIPE + 0.1, 0.5, INOUT)), 742, scan);
  const ly = BAN.y + 150 - 10 * Math.sin(scan * Math.PI);
  const lens = p(t, WIPE + 0.1, 0.25, INOUT) * (1 - p(t, TURN - 0.1, 0.22, INOUT));
  const a = 180 * p(t, TURN, 0.45, INOUT);
  const out = p(t, CTA - 0.02, 0.35, INOUT);
  const inU = sp(t, CTA + 0.25, { damping: 14, stiffness: 115 });
  const spin = Math.cos(0.5 * Math.sin(t * 1.3));
  const pop = p(t, TURN + 0.2, 0.9);
  const card = (small: string, big: string, col: string, bg: string, border: string, ok = false) => (
    <div style={{ position: "absolute", left: BAN.x, top: BAN.y, width: BAN.w, height: BAN.h, boxSizing: "border-box", borderRadius: 44, background: bg, border: `4px solid ${border}`, boxShadow: "0 26px 60px rgba(30,50,110,0.2)", textAlign: "center", whiteSpace: "nowrap" }}>
      <div style={{ marginTop: 40, fontFamily: SANS, fontWeight: 800, fontSize: 42, color: ok ? "#D7FFF8" : "#64748B" }}>{small}</div>
      <div style={{ fontFamily: BEB, fontSize: ok ? 92 : 136, lineHeight: ok ? 1.6 : 1.15, color: col, display: "flex", alignItems: "center", justifyContent: "center", gap: 22 }}>
        {big}
        {ok && <svg width={74} height={74} viewBox="-22 -22 44 44"><circle r={21} fill="#fff" /><path d="M-10,1 L-3,8 L11,-8" fill="none" stroke="#0B7F72" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" /></svg>}
      </div>
    </div>
  );
  const shield = "M0,-172 C40,-142 92,-126 146,-124 C152,-10 128,98 0,170 C-128,98 -152,-10 -146,-124 C-92,-126 -40,-142 0,-172 Z";
  return (
    <AbsoluteFill style={arc.wipeMask(t)}>
      <WarmBG t={t} />
      <Floor t={t} op={p(t, WIPE + 0.2, 0.6)} />
      {out < 1 && (
        <AbsoluteFill style={{ ...stageMask, opacity: (1 - out) * Math.min(1, inn * 1.4), transform: `translateY(${(1 - inn) * 60 - 40 * out}px)` }}>
          {pop > 0 && pop < 1 && (
            <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
              {Array.from({ length: 14 }).map((_, i) => {
                const an = (i / 14) * 2 * Math.PI + 0.3;
                return <path key={i} d="M0,-22 C3,-6 6,-3 22,0 C6,3 3,6 0,22 C-3,6 -6,3 -22,0 C-6,-3 -3,-6 0,-22 Z" transform={`translate(${540 + Math.cos(an) * (330 + 190 * pop)},${BAN.y + 145 + Math.sin(an) * (110 + 210 * pop)}) rotate(${90 * pop}) scale(${1.3 * (1 - pop * 0.5)})`} fill={i % 3 ? "#2DB8A6" : C.gold} opacity={1 - pop} />;
              })}
            </svg>
          )}
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
            <g transform="translate(540,766)">
              <Gauge id="og" r={190} w={40} v={lerp(lerp(780, 610, p(t, WIPE + 0.62, 0.8, INOUT)), 780, p(t, TURN + 0.12, 0.55, INOUT))} light />
              <text y={-20} textAnchor="middle" style={{ fontFamily: SANS, fontWeight: 800, fontSize: 34 }} fill={C.ink}>YOUR</text>
              <text y={20} textAnchor="middle" style={{ fontFamily: SANS, fontWeight: 800, fontSize: 34 }} fill={C.ink}>SCORE</text>
            </g>
          </svg>
          <div style={{ position: "absolute", inset: 0, transform: `perspective(1600px) rotateX(${a < 90 ? a : a - 180}deg)`, transformOrigin: `540px ${BAN.y + BAN.h / 2}px` }}>
            {a < 90 ? card("Just 1 late payment…", "NO BIG DEAL, RIGHT?", C.ink, "linear-gradient(150deg, #FFFFFF, #F1F5FF)", "#fff") : card("Before any big loan", "CHECK YOUR SCORE TODAY", "#fff", "linear-gradient(150deg, #12A594, #0B7F72)", "#8FF3E4", true)}
          </div>
          {lens > 0 && (
            <div style={{ position: "absolute", inset: 0, opacity: lens }}>
              <AbsoluteFill style={{ clipPath: `circle(${R}px at ${lx}px ${ly}px)` }}>
                <div style={{ position: "absolute", inset: 0, background: "#FFF5F5" }} />
                <div style={{ position: "absolute", left: lx - R, top: ly - 108, width: 2 * R, textAlign: "center", color: C.crimson }}>
                  <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 28 }}>IT CAN COST</div>
                  <div style={{ fontFamily: BEB, fontSize: 98, lineHeight: 1.2 }}>~₹8 LAKH</div>
                  <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 28 }}>ON A HOME LOAN</div>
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
      {inU > 0 && (
        <AbsoluteFill style={stageMask}>
          <div style={{ position: "absolute", inset: 0, opacity: Math.min(1, inU * 1.5), transform: `translateY(${(1 - inU) * 220}px)` }}>
            <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1030, overflow: "hidden" }}><Person who="kirana" x={246} y={1372} s={1.16} id="uo" t={t} shadow={false} act={uncleOut} /></div>
            <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
              <defs>
                <linearGradient id="sh" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#5EEAD4" /><stop offset="0.5" stopColor="#14A394" /><stop offset="1" stopColor="#0B6B61" /></linearGradient>
                <linearGradient id="sg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FFF1C1" /><stop offset="0.45" stopColor={C.gold} /><stop offset="1" stopColor="#A9741A" /></linearGradient>
                <clipPath id="shc"><path d={shield} transform="scale(0.86)" /></clipPath>
              </defs>
              <g transform={`translate(764,${668 + 8 * Math.sin(t * 1.6)})`}>
                <g transform={`scale(${1.08 * spin},1.08)`} style={{ filter: "drop-shadow(0 22px 26px rgba(10,80,70,0.35))" }}>
                  <path d={shield} transform="translate(11,2)" fill="#7A5010" />
                  <path d={shield} fill="url(#sg)" stroke="#FFF3CF" strokeWidth={4} />
                  <path d={shield} transform="scale(0.86)" fill="url(#sh)" stroke="#8A5C10" strokeWidth={4} />
                  <text y={-58} textAnchor="middle" style={{ fontFamily: BEB, fontSize: 70, letterSpacing: "0.05em" }} fill="#fff">CIBIL</text>
                  <path d="M-52,24 L-14,62 L58,-26" fill="none" stroke="#FFF1C1" strokeWidth={24} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p(t, CTA + 0.7, 0.5, INOUT)} opacity={p(t, CTA + 0.72, 0.06)} />
                  <g clipPath="url(#shc)"><path d={`M${-260 + ((t * 210) % 640)},-180 l60,0 l-90,360 l-60,0 Z`} fill="#fff" opacity={0.3} /></g>
                </g>
              </g>
            </svg>
          </div>
        </AbsoluteFill>
      )}
      <div style={{ position: "absolute", left: 512, top: 912, width: 520, display: "flex", justifyContent: "center", gap: 12 }}>
        {["CIBIL", "LOANS", "CARDS", "SIP"].map((x, i) => {
          const q = sp(t, CTA + 0.6 + i * 0.1, { damping: 13, stiffness: 170 });
          return <div key={x} style={{ padding: "8px 19px 10px", borderRadius: 999, background: "#fff", border: "2px solid rgba(59,130,246,0.35)", boxShadow: "0 8px 20px rgba(30,50,110,0.14)", fontFamily: SANS, fontWeight: 800, fontSize: 25, color: C.ink, whiteSpace: "nowrap", opacity: Math.min(1, q * 1.5), transform: `scale(${0.6 + 0.4 * q})` }}>{x}</div>;
        })}
      </div>
      <ProfileCard t={t} at={CTA + 0.1} click={CLICK} tagline="Smart Money, Zero Traps" />
      <Sparkles t={t} at={CLICK + 0.05} cx={559} cy={1348} />
    </AbsoluteFill>
  );
};

/* ===================================================================== EDIT */
const SCENES: Scene[] = [
  [0, T2 + 0.5, SceneShop, 0.3],
  [T2, T3 + 0.4, SceneCards, 0.3],
  [T3, FLIP + 0.75, SceneWisdom, 0.35],
  [FLIP, K.loan + 0.2, SceneBank, 0.01],
  [K.loan - 0.25, WIPE + 0.8, SceneLoan, 0.35],
  [WIPE, 999, SceneOutro, 0.01],
];
const BLUE = C.blue;
const TOPS: Top[] = [
  { a: K.two, b: T3 - 0.05, pill: "THE UDHAAR STORY", dot: C.gold, l1: "TWO FRIENDS,", l2: "ONE SHOP", c2: C.teal, dark: false },
  { a: K.big + 0.05, b: K.laugh - 0.3, pill: "ONE DAY…", dot: C.coral, l1: "WHO GETS THE", l2: "BIG UDHAAR?", c2: C.crimson, dark: false },
  { a: K.laugh, b: FLIP - 0.25, pill: "UNCLE'S ANSWER", dot: BLUE, l1: "TRUST CAN'T", l2: "BE BOUGHT", c2: BLUE, dark: false },
  { a: FLIP + 0.4, b: K.loan - 0.3, pill: "THE BANK'S DIARY", dot: C.coral, l1: "THE RED DIARY =", l2: "YOUR CIBIL SCORE", c2: C.gold, dark: true },
  { a: K.loan, b: K.good - 0.3, pill: "1 • THE HOME LOAN", dot: C.gold, l1: "SAME LOAN,", l2: "TWO SCORES", c2: C.gold, dark: true },
  { a: K.good, b: K.bad - 0.3, pill: "2 • THE RATE", dot: C.emerald, l1: "GOOD SCORE,", l2: "CHEAPER LOAN", c2: C.emerald, dark: true },
  { a: K.bad, b: K.one - 0.3, pill: "2 • THE RATE", dot: C.coral, l1: "LOW SCORE,", l2: "COSTLIER LOAN", c2: C.coral, dark: true },
  { a: K.one, b: K.late - 0.3, pill: "3 • THE REAL COST", dot: C.coral, l1: "JUST 1% GAP,", l2: "20 LONG YEARS", c2: C.coral, dark: true },
  { a: K.late, b: K.rule1 - 0.3, pill: "WATCH THESE TWO", dot: C.coral, l1: "SMALL HABITS,", l2: "BIG DAMAGE", c2: C.coral, dark: true },
  { a: K.rule1, b: WIPE - 0.1, pill: "2 GOLDEN CIBIL RULES", dot: C.gold, l1: "", dark: true },
  { a: WIPE + 0.4, b: CTA - 0.3, pill: "LOOK CLOSER", dot: C.coral, l1: "SMALL DELAY,", l2: "BIG BILL", c2: C.crimson, dark: false },
  { a: CTA, b: 999, pill: "FOLLOW FOR MORE", dot: BLUE, l1: "PROTECT YOUR", l2: "CREDIT SCORE", c2: BLUE, dark: false },
];
const steps = (pl: WalkPlan, vol: number): Sfx[] => Array.from({ length: pl.steps }).map((_, k) => [pl.t0 + ((k + 0.95) / pl.steps) * (pl.t1 - pl.t0), "thump", vol, 0.4] as Sfx);
const SFX: Sfx[] = [
  [0.02, "whoosh", 0.32],
  [0.12, "impact", 0.26],
  [0.12, "scratch", 0.12, 0.5],
  [0.62, "scratch", 0.12, 0.5],
  [1.12, "scratch", 0.12, 0.5],
  ...steps(N_IN, 0.15),
  [CLOSE1 + 0.34, "thump", 0.32, 0.5],
  [UP1 + 0.1, "whoosh", 0.18],
  [K.uncle, "chime", 0.3],
  [K.sec60 - 0.15, "tick", 0.45],
  [K.tum, "pop", 0.18],
  [T2, "whoosh2", 0.35],
  [T2 + 0.5, "pop", 0.3],
  [T2 + 0.4, "thump", 0.24, 0.5],
  ...steps(PAY_IN, 0.12),
  [GIVE + 0.02, "bills", 0.42, 0.7],
  ...TICKS.map((a) => [a, "stamp", 0.24, 0.6] as Sfx),
  [K.second + 0.1, "pop", 0.3],
  ...STAMPS.map((a) => [a, "stamp", 0.4, 0.8] as Sfx),
  ...STAMPS.map((a) => [a + 0.02, "lowhit", 0.16, 0.8] as Sfx),
  [T3 - 0.05, "whoosh2", 0.35],
  ...steps(R_IN, 0.15),
  [OPEN3 + 0.05, "whoosh", 0.22],
  [OPEN3 + 0.52, "scratch", 0.16, 0.4],
  [SNAP, "impact", 0.36, 1],
  [SNAP + 0.02, "thump", 0.5, 0.5],
  [K.protest + 0.1, "pop", 0.3],
  [LAUGH, "chime", 0.18],
  [K.nahi - 0.08, "pop", 0.3],
  ...TAPS.map((a) => [a, "thump", 0.42, 0.4] as Sfx),
  [FUSE + 0.02, "whoosh", 0.32],
  [FLIP + 0.1, "whoosh2", 0.45],
  [FLIP + 0.4, "subdrop", 0.5],
  [FLIP + 0.87, "pop", 0.26],
  [FLIP + 1.07, "pop", 0.26],
  [SWEEP + 0.3, "riser", 0.2],
  ...ticks(SWEEP, K.score - SWEEP, 10, 0.2),
  [K.score + 0.08, "powerup", 0.4],
  [K.loan - 0.15, "whoosh", 0.3],
  [K.loan + 0.1, "pop", 0.24],
  [K.loan + 0.24, "pop", 0.24],
  [K.l50 - 0.05, "coin", 0.36],
  [K.y20 - 0.05, "tick", 0.42],
  [K.good - 0.1, "whoosh", 0.24],
  [K.good + 0.85, "ding", 0.3],
  [K.r85, "stamp", 0.38],
  [K.byaaj + 0.12, "pop", 0.24],
  [K.byaaj + 0.4, "counter", 0.18, 0.7],
  [K.bad - 0.1, "whoosh", 0.24],
  [K.kam + 0.45, "lowhit", 0.28],
  [K.r95, "stamp", 0.42],
  [K.r95 + 0.22, "pop", 0.22],
  [K.r95 + 0.32, "counter", 0.18, 0.6],
  [K.one - 0.15, "whoosh2", 0.32],
  [K.p1 + 0.07, "pop", 0.28],
  [K.fark + 0.02, "pop", 0.28],
  [K.l8 - 0.02, "impact", 0.6],
  [K.l8 + 0.04, "buzz", 0.16],
  [K.late - 0.22, "whoosh", 0.3],
  [K.lateW + 0.08, "stamp", 0.42],
  [K.zyada, "riser", 0.2],
  [K.use + 0.44, "stamp", 0.42],
  [K.burn + 0.15, "sizzle", 0.34, 2],
  [K.jala, "impact", 0.42],
  [K.rule1 - 0.2, "subdrop", 0.45],
  [K.rule1 + 0.28, "chime", 0.2],
  [K.rule2, "whoosh", 0.16],
  [K.andar + 0.1, "chime", 0.22],
  [WIPE, "whoosh", 0.45],
  [WIPE + 0.1, "swell", 0.3],
  [TURN, "whoosh2", 0.3],
  [TURN + 0.3, "ding", 0.42],
  [CTA + 0.05, "whoosh2", 0.3],
  [CTA + 0.75, "coin", 0.3],
  [CLICK, "click", 0.6],
  [CLICK + 0.1, "bell", 0.45],
];
export const CibilReel = makeStoryReel({ timeline: tl as Timeline, scenes: SCENES, tops: TOPS, sfx: SFX, sfxVolume: 0.65, uiDark: arc.uiDark, vo: "cibil/vo.mp3", music: "cibil/music.wav", dip: [K.rule1 - 0.1, WIPE], hook: Hook });
