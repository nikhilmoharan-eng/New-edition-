import React from "react";
import { AbsoluteFill, Easing } from "remotion";
import tl from "../timelines/cibil.json";
import { Shafts } from "../flatrate/FlatRateReel";
import { BEB, Bubble, bump, C, DarkBG, DEV, Floor, focus, glassDark, GoldText, INOUT, lerp, lightArc, makeStoryReel, mixC, p, ProfileCard, SANS, Scene, Sfx, Slots, sp, Sparkles, stageMask, talkOpen, ticks, Timeline, Top, TopPill, WarmBG, wordClock } from "../storykit/kit";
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
const REST: [number, number] = [78, -258]; // his left hand on the right edge of the diary, on the counter
/** flat on the counter (up = 0) → upright, cover to the camera (up = 1); drawn in the frame of a hand turned by hr */
const inHand = (hr: number, up: number, book: React.ReactNode, hop = 0) => (
  <g transform={`rotate(${-hr})`}>
    <ellipse cx={-46} cy={26} rx={lerp(100, 60, up)} ry={8} fill="rgba(40,14,6,0.4)" opacity={1 - clean(up * 3)} />
    <g transform={`translate(${lerp(-104, -KW * 0.62, up)},${lerp(22, 30, up) + hop}) scale(1,${lerp(0.34, 1, up)})`}>{book}</g>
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
  const penX = -132 + 66 * (wr >= 1 ? 1 : line);
  const writing = hold(t, -1, CLOSE1 - 0.1, 0.4);
  const l = glide([[0, -100, -292], [CLOSE1 - 0.05, -36, -300], [UP1 + 0.05, -92, -268], [K.tum - 0.2, -122, -322], [K.two - 0.2, -96, -270]], 0.7)(t);
  const lx = l[0] + writing * (penX + 100);
  const ly = l[1] + writing * (row * 7 + 2.2 * Math.sin(t * 34));
  const r = glide([[0, REST[0], REST[1]], [UP1, 148, -352], [K.tum - 0.1, 142, -340]], 0.85)(t);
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
    R: { to: r, w: 1, plumb: true, hand: "open", hr, hrW: 1, item: inHand(hr, up, <Khata id="k1" open={1 - p(t, CLOSE1, 0.42, INOUT)} left={0.3 + 0.55 * wr} swing={9 * Math.sin(t * 2.4) * Math.exp(-Math.max(0, t - UP1 - 0.6) * 0.5) * up} />) },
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
const FEET = 1436;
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
              <Sack x={842} y={1452} s={0.86} fill="#F7F2E4" label="चावल" />
              <Sack x={1000} y={1462} s={0.86} fill="#E3B04B" label="दाल" />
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
  return { ...g, over: "L", smile: 0.8, squint: 0.35, nod: 4 * hold(t, GIVE + 0.1, GIVE + 0.25, 0.2), L: { to: l, w: 1, plumb: true, hand: "open", hr: 92, hrW: 1, item: t >= GIVE && kept < 1 ? <g opacity={1 - kept}>{cashAt(-1, 92, 0.825)}</g> : undefined }, R: { to: REST, w: 1, plumb: true, hand: "open", hr: 74, hrW: 1, item: inHand(74, 0, <Khata id="k2" open={1} left={0.9} />) } };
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
  return { ...g, over: "L", smile: 0.4 - 0.9 * cross, brow: -0.6 * cross, browTilt: -0.5 * cross, head: 3 * Math.sin((t - K.second) * 6) * hold(t, K.second + 0.1, K.rehta + 0.2, 0.3), L: { to: [l[0], l[1] - 16 * hit], w: 1, plumb: true, hand: "fist", hr: 20, hrW: 1, item: penIn(20) }, R: { to: REST, w: 1, plumb: true, hand: "open", hr: 74, hrW: 1, item: inHand(74, 0, <Khata id="k3" open={1} left={0.9} />) } };
};
const Tag: React.FC<{ children: React.ReactNode; bg: string; u: number }> = ({ children, bg, u }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top: 24, display: "flex", justifyContent: "center", transform: `scale(${0.7 + 0.3 * u})`, opacity: Math.min(1, u * 1.5) }}>
    <div style={{ padding: "9px 24px 11px", borderRadius: 999, background: bg, color: "#fff", fontFamily: SANS, fontWeight: 800, fontSize: 28, letterSpacing: "0.03em", whiteSpace: "nowrap", boxShadow: "0 8px 20px rgba(20,26,46,0.2)" }}>{children}</div>
  </div>
);
/** the diary page under each friend */
const Page: React.FC<{ t: number; ok: boolean; at: number[]; words: string[] }> = ({ t, ok, at, words }) => {
  const u = sp(t, T2 + 0.55, { damping: 17, stiffness: 130 });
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
        <Bubble x={xr + 22} y={512} w={380} h={106} tail={[xr + wr / 2 + CF * Z, 682]} u={sp(t, K.second + 0.1, { damping: 16, stiffness: 130 })} out={p(t, T3 - 0.2, 0.3, INOUT)}>
          <span style={{ fontFamily: DEV, fontWeight: 800, fontSize: 46, color: C.ink, whiteSpace: "nowrap" }}>कल दे दूँगा <span style={{ color: C.crimson }}>अंकल!</span></span>
        </Bubble>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ===================================================================== SCENE 3 — "TRUST COMES FROM PAYING ON TIME" */
const UX3 = 590;
const RX = 205;
const NX = 925;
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
  const l = glide([[0, -92, -268], [SNAP + 0.02, -122, -424], [K.protest - 0.2, -92, -268], [K.beta - 0.1, -136, -336], [K.paise, -146, -318], [K.nahi, -126, -344], [K.ontime - 0.42, 18, -306]], 0.55)(t);
  const down = p(t, K.ontime - 0.4, 0.5, INOUT); // the hand comes over the diary, index finger down
  const palm = p(t, SNAP, 0.5, INOUT) * (1 - p(t, K.protest - 0.2, 0.5, INOUT));
  const talk = p(t, K.beta - 0.1, 0.5, INOUT) * (1 - down);
  const hr = 12 + 166 * palm + 116 * talk;
  const point = down > 0.5;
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
    L: { to: [l[0], l[1] - 26 * tap(t)], w: 1, plumb: true, hand: point ? "point" : "open", hr: hr + (point ? 180 : 0) - 24 * down, hrW: 1 },
    R: { to: REST, w: 1, plumb: true, hand: "open", hr: 74, hrW: 1, item: t < FUSE ? inHand(74, up3(t), <Khata id="k4" open={open3(t)} left={0.95} title="FRIEND 2" marks={[0, 1, 2].map((i) => ({ ok: false, u: p(t, OPEN3 + 0.5 + i * 0.16, 0.2) }))} />, hop) : undefined },
  };
};
export const R_IN: WalkPlan = { x0: -160, x1: RX, t0: T3 - 0.1, t1: K.bada - 0.05, steps: 3, ramp: 0.4 };
export const rohAsk = (t: number): Acting => {
  const g = gaze(t, [[0, 0.7, 0], [K.bada - 0.3, 0.7, -0.4], [OPEN3 + 0.6, 0.65, 0.3], [SNAP + 0.1, 0.7, -0.4], [K.ise - 0.1, 1, 0], [K.diya, 0.7, -0.4], [K.nahi, 0, 0.8], [K.lautane, 0.7, -0.35]], 1.7);
  const ask = hold(t, K.bada - 0.35, SNAP + 0.05, 0.5);
  const mad = hold(t, K.protest - 0.05, K.laugh, 0.5);
  const r = glide([[0, 92, -262], [K.bada - 0.3, 136, -336], [SNAP + 0.1, 104, -272], [K.protest, 148, -386]], 0.55)(t);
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
  return { ...g, face: -0.5, smile: 0.7 - 0.3 * oops, brow: 1.1 * oops + 0.2, open: 0.3 * hold(t, K.ise + 0.15, K.ise + 0.6, 0.15), nod: 4 * hold(t, K.lautane, K.lautane + 0.2, 0.25), L: { to: [-104, -306], w: 1, hand: "open", hr: 100, hrW: 1, item: <g transform="rotate(-100) translate(-12,-12) scale(1.12)"><Cash n={3} label="₹" /></g> } };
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
  const bx = UX3 + U.s * (REST[0] - 104);
  const by = U.y + U.s * (REST[1] + 22);
  const fl = p(t, FUSE, FLIP - FUSE + 0.02, INOUT);
  const [sx, sy] = through(bx, by, cam, ox, oy);
  const say = (x: React.ReactNode) => <span style={{ fontFamily: DEV, fontWeight: 800, fontSize: 50, lineHeight: 1.2, color: C.ink }}>{x}</span>;
  return (
    <AbsoluteFill>
      <WarmBG t={t} />
      <AbsoluteFill style={{ ...stageMask, ...focus(dark, 10, 0.4) }}>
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

/* ===================================================================== EDIT */
const SCENES: Scene[] = [
  [0, T2 + 0.5, SceneShop, 0.3],
  [T2, T3 + 0.4, SceneCards, 0.3],
  [T3, FLIP + 0.75, SceneWisdom, 0.35],
];
const TOPS: Top[] = [
  { a: K.two, b: K.second - 0.3, pill: "THE UDHAAR STORY", dot: C.gold, l1: "TWO FRIENDS,", l2: "ONE SHOP", c2: C.teal, dark: false },
];
const SFX: Sfx[] = [];
export const CibilReel = makeStoryReel({ timeline: tl as Timeline, scenes: SCENES, tops: TOPS, sfx: SFX, sfxVolume: 0.65, uiDark: arc.uiDark, vo: "cibil/vo.mp3", music: "cibil/music.wav", dip: [K.rule1 - 0.1, WIPE], hook: Hook });
