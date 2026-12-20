import React from "react";
import { Audio } from "@remotion/media";
import { loadFont } from "@remotion/fonts";
import { AbsoluteFill, Easing, interpolate, Sequence, spring, staticFile, useCurrentFrame } from "remotion";
import tl from "../timelines/min-due.json";

/*
 * "Credit Card Minimum Due ka jaal" — @niks.finance (9:16, 1080x1920, 60 fps, cut to the Raju v3 voiceover)
 *
 * STRICT SAFE ZONES (screen px)
 *   TOP     140–380   step pill + headline only
 *   STAGE   400–1460  credit card, statement app, interest chart, bill stack (artwork masked to this band)
 *   BOTTOM  1500–1760 Hinglish captions (2–3 words per pop) + progress bar
 *
 * DUAL MODE: light mesh (scenes 1, 2, 7) / obsidian glass with a top-right glow (scenes 3–6).
 * RACK FOCUS: a foreground callout never hides the layer behind it — that layer goes to
 *   blur(22px) brightness(0.55) scale(0.94) over 0.25 s while the pill scales 0.7 → 1.0.
 * EASING: no linear motion. Camera + slides: cubic-bezier(0.16,1,0.3,1); badge pops: (0.34,1.56,0.64,1);
 *   springs: { damping: 14, stiffness: 160, mass: 0.9 }.
 * NUMBERS are a worked example, labelled on screen: ₹50,000 bill, 5% minimum due (incl. interest),
 *   3.5%/month + 18% GST on interest. The bill-stack figures come from that month-by-month simulation.
 */
for (const wt of ["500", "600", "700", "800"]) loadFont({ family: "PJS", url: staticFile(`fonts/plus-jakarta-sans-latin-${wt}-normal.woff2`), weight: wt });
for (const wt of ["600", "700", "800"]) loadFont({ family: "PJSX", url: staticFile(`fonts/plus-jakarta-sans-latin-ext-${wt}-normal.woff2`), weight: wt });
loadFont({ family: "BEB", url: staticFile("fonts/bebas-neue-latin-400-normal.woff2"), weight: "400" });
loadFont({ family: "BEBX", url: staticFile("fonts/bebas-neue-latin-ext-400-normal.woff2"), weight: "400" });

const FPS = 60;
const T = tl as { duration: number; lines: { id: string; start: number; end: number; words: { text: string; start: number; end: number }[] }[] };
const LN = Object.fromEntries(T.lines.map((l) => [l.id, l]));
const w = (id: string, i: number) => LN[id].words[i].start - 0.02;
const st = (id: string) => LN[id].start;
export const MIN_DUE_SEC = Math.ceil((T.duration + 1.7) * 10) / 10;

const SANS = "PJS, PJSX, Inter, 'DejaVu Sans', sans-serif";
const BEB = "BEB, BEBX, PJSX, sans-serif";
const C = {
  gold: "#F5B942",
  emerald: "#2DD4BF",
  coral: "#F87171",
  crimson: "#EF4444",
  blue: "#1A4BFF",
  navy: "#002699",
  ink: "#0A1230",
  inkSub: "rgba(10,18,48,0.6)",
  white: "#F5F7FF",
  sub: "rgba(245,247,255,0.62)",
  obsidian: "#030614",
  mist: "#EAF1FF",
};
const E = Easing.bezier(0.16, 1, 0.3, 1);
const POPE = Easing.bezier(0.34, 1.56, 0.64, 1);
const INOUT = Easing.bezier(0.65, 0, 0.35, 1);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const p = (t: number, a: number, d = 0.5, e = E) => interpolate(t, [a, a + d], [0, 1], { ...clamp, easing: e });
const sp = (t: number, a: number, cfg: Partial<{ damping: number; stiffness: number; mass: number }> = {}) =>
  t < a ? 0 : spring({ frame: (t - a) * FPS, fps: FPS, config: { damping: 14, stiffness: 160, mass: 0.9, ...cfg } });
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const win = (t: number, a: number, b: number, fi = 0.3, fo = 0.3) => Math.min(p(t, a, fi), 1 - p(t, b - fo, fo, INOUT));
const rack = (t: number, wins: [number, number][]) => Math.max(0, ...wins.map(([a, b]) => Math.min(p(t, a, 0.25), 1 - p(t, b, 0.35, INOUT))));
const focusStyle = (r: number, blur = 22, bright = 0.55): React.CSSProperties =>
  r < 0.005 ? {} : { filter: `blur(${blur * r}px) brightness(${1 - (1 - bright) * r})`, transform: `scale(${1 - 0.06 * r})`, transformOrigin: "540px 930px" };
/** foreground pill entering with a rack focus: 0.7 → 1.0 */
const fgScale = (t: number, at: number) => 0.7 + 0.3 * sp(t, at, { damping: 12, stiffness: 200 });
const inr = (v: number) => "₹" + Math.round(v).toLocaleString("en-IN");

/* ---- key moments (all from the voice) */
const K = {
  minBtn: w("hook1", 7),
  bank: w("hook2", 0),
  nahi: w("hook2", 7),
  karz: w("hook2", 9),
  phas: w("hook2", 11),
  spend: st("spend"),
  r50: w("spend", 5),
  bill: st("bill"),
  min: st("min"),
  min2500: w("min", 3),
  think: st("think"),
  click: w("think", 4),
  late: st("late"),
  game: st("game"),
  two: st("two"),
  doW: w("two", 5),
  trap1: st("trap1"),
  unpaid: w("trap1", 4),
  rate: w("trap1", 9),
  yearly: st("yearly"),
  p42: w("yearly", 2),
  gst: st("gst"),
  g18: w("gst", 4),
  trap2: st("trap2"),
  khatam: w("trap2", 7),
  coffee: st("coffee"),
  c100: w("coffee", 3),
  day1: w("coffee", 12),
  years: st("years"),
  saalon: w("years", 16),
  extra: st("extra"),
  hazaar: w("extra", 7),
  doge: w("extra", 11),
  whisper: st("whisper"),
  total: st("total"),
  always: w("total", 1),
  pay: w("total", 2),
  tdue: w("total", 3),
  bharo: w("total", 4),
  cta: st("cta"),
  follow: w("cta", 10),
  handle: w("cta", 12),
};
const FLIP_MID = K.game + 0.35;
const WIPE = K.total - 0.2;
const isDark = (t: number) => t >= FLIP_MID && t < WIPE + 0.3;

/* ===================================================================== BACKGROUNDS + GLASS */
const LightMesh: React.FC<{ t: number; base?: string }> = ({ t, base = C.mist }) => (
  <AbsoluteFill style={{ background: base, overflow: "hidden" }}>
    {[
      [C.blue, 0.33, 260, 560, 720, 0],
      [C.navy, 0.22, 860, 1240, 760, 1.7],
      ["#7FA2FF", 0.35, 760, 300, 560, 3.1],
      [C.blue, 0.18, 200, 1560, 640, 4.4],
    ].map(([col, op, x, y, r, ph], i) => (
      <div
        key={i}
        style={{
          position: "absolute",
          left: (x as number) - (r as number) / 2 + Math.sin(t * 0.45 + (ph as number)) * 90,
          top: (y as number) - (r as number) / 2 + Math.cos(t * 0.38 + (ph as number)) * 110,
          width: r as number,
          height: r as number,
          borderRadius: "50%",
          background: col as string,
          opacity: op as number,
          filter: "blur(120px)",
        }}
      />
    ))}
    <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 45%, rgba(255,255,255,0.55), rgba(255,255,255,0) 65%)" }} />
  </AbsoluteFill>
);

const DarkBG: React.FC<{ t: number; beams?: boolean; dim?: number }> = ({ t, beams, dim = 0 }) => (
  <AbsoluteFill style={{ background: C.obsidian, overflow: "hidden" }}>
    <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse 65% 45% at 85% 12%, rgba(20,75,255,0.28), rgba(20,75,255,0) 70%)" }} />
    <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse 60% 40% at 20% 80%, rgba(239,68,68,0.10), rgba(239,68,68,0) 70%)" }} />
    <div
      style={{
        position: "absolute",
        inset: 0,
        backgroundImage: "radial-gradient(rgba(255,255,255,0.07) 1.5px, transparent 1.5px)",
        backgroundSize: "44px 44px",
        backgroundPosition: `0px ${(t * 12) % 44}px`,
        maskImage: "radial-gradient(ellipse at 50% 50%, black 30%, transparent 75%)",
      }}
    />
    {beams &&
      [0, 1, 2, 3, 4, 5, 6].map((i) => {
        const x = 90 + i * 150 + Math.sin(i * 2.1) * 40;
        const y = 1920 - ((t * (90 + i * 17) + i * 400) % 2600);
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x,
              top: y,
              width: 26 + (i % 3) * 14,
              height: 700,
              borderRadius: 40,
              background: `linear-gradient(to top, rgba(0,0,0,0), ${i % 2 ? "rgba(239,68,68,0.40)" : "rgba(26,75,255,0.42)"}, rgba(0,0,0,0))`,
              filter: `blur(14px)`,
              opacity: 1 - dim,
            }}
          />
        );
      })}
    <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)" }} />
  </AbsoluteFill>
);

const stageMask: React.CSSProperties = {
  maskImage: "linear-gradient(to bottom, transparent 380px, black 440px, black 1420px, transparent 1480px)",
  WebkitMaskImage: "linear-gradient(to bottom, transparent 380px, black 440px, black 1420px, transparent 1480px)",
};
const glassDark = (r = 36): React.CSSProperties => ({
  background: "linear-gradient(160deg, rgba(255,255,255,0.14), rgba(255,255,255,0.07))",
  backdropFilter: "blur(20px)",
  border: "1px solid rgba(255,255,255,0.25)",
  borderRadius: r,
  boxShadow: "0 24px 60px rgba(0,20,80,0.25), 0 40px 90px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,255,255,0.25)",
});
const glassLight = (r = 36): React.CSSProperties => ({
  background: "linear-gradient(160deg, rgba(255,255,255,0.80), rgba(255,255,255,0.45))",
  backdropFilter: "blur(20px)",
  border: "1.5px solid rgba(255,255,255,0.9)",
  borderRadius: r,
  boxShadow: "0 24px 60px rgba(0,20,80,0.25), inset 0 1px 0 rgba(255,255,255,1)",
});

/* ===================================================================== SMALL PIECES */
const Cursor: React.FC<{ x: number; y: number; press: number; op: number }> = ({ x, y, press, op }) => (
  <svg width={90} height={90} viewBox="0 0 30 30" style={{ position: "absolute", left: x - 8, top: y - 6, opacity: op, transform: `scale(${1 - 0.18 * press})`, transformOrigin: "8px 6px", filter: "drop-shadow(0 8px 14px rgba(0,0,0,0.45))" }}>
    <path d="M3 2 L3 24 L9 18.5 L13 27 L17 25.3 L13 17 L21 17 Z" fill="#fff" stroke="#0A1230" strokeWidth={1.6} strokeLinejoin="round" />
  </svg>
);

const Ripple: React.FC<{ x: number; y: number; t: number; at: number; col?: string }> = ({ x, y, t, at, col = "#fff" }) => {
  const u = p(t, at, 0.6);
  if (t < at || u >= 1) return null;
  return <div style={{ position: "absolute", left: x - 70 * u, top: y - 70 * u, width: 140 * u, height: 140 * u, borderRadius: "50%", border: `4px solid ${col}`, opacity: 1 - u }} />;
};

const Pill: React.FC<{ col: string; children: React.ReactNode; style?: React.CSSProperties }> = ({ col, children, style }) => (
  <div style={{ display: "inline-flex", alignItems: "center", gap: 10, padding: "12px 22px", borderRadius: 999, background: `${col}22`, border: `2px solid ${col}`, color: col, fontFamily: SANS, fontWeight: 800, fontSize: 28, whiteSpace: "nowrap", ...style }}>
    {children}
  </div>
);
const Check: React.FC<{ size: number; col?: string; u?: number }> = ({ size, col = C.emerald, u = 1 }) => (
  <svg width={size} height={size} viewBox="0 0 40 40">
    <circle cx={20} cy={20} r={19} fill={col} />
    <path d="M11 20.5 L17.5 27 L29.5 14" fill="none" stroke="#fff" strokeWidth={4.5} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={30} strokeDashoffset={30 * (1 - u)} />
  </svg>
);

/* ===================================================================== TOP ZONE (pill + headline only) */
type Top = { a: number; b: number; pill: string; dot: string; l1: string; l2?: string; c2?: string; dark: boolean };
const TOPS: Top[] = [
  { a: 0.05, b: K.bank - 0.1, pill: "CREDIT CARD TRUTH", dot: C.blue, l1: "MINIMUM DUE", l2: "BUTTON?", c2: C.blue, dark: false },
  { a: K.bank, b: K.nahi - 0.12, pill: "CREDIT CARD TRUTH", dot: C.blue, l1: "THE BANK'S", l2: "HELP?", c2: C.blue, dark: false },
  { a: K.nahi, b: K.phas - 0.12, pill: "CREDIT CARD TRUTH", dot: C.coral, l1: "HELP?", l2: "NO.", c2: C.coral, dark: false },
  { a: K.phas, b: K.spend + 0.1, pill: "CREDIT CARD TRUTH", dot: C.coral, l1: "BANK'S", l2: "DEBT TRAP", c2: C.coral, dark: false },
  { a: K.spend + 0.2, b: K.bill - 0.1, pill: "EXAMPLE", dot: C.blue, l1: "₹50,000", l2: "SHOPPING", c2: C.blue, dark: false },
  { a: K.bill, b: K.min - 0.1, pill: "THE STATEMENT", dot: C.blue, l1: "TOTAL BILL:", l2: "₹50,000", c2: C.blue, dark: false },
  { a: K.min, b: K.click + 0.1, pill: "THE STATEMENT", dot: C.gold, l1: "MINIMUM DUE:", l2: "ONLY ₹2,500", c2: C.blue, dark: false },
  { a: K.click + 0.25, b: K.late - 0.05, pill: "THE STATEMENT", dot: C.emerald, l1: "₹2,500", l2: "PAID ✓", c2: "#0E9F8E", dark: false },
  { a: K.late + 0.05, b: K.game - 0.05, pill: "PHEW…", dot: C.emerald, l1: "LATE FEE", l2: "SAVED…", c2: "#0E9F8E", dark: false },
  { a: FLIP_MID + 0.25, b: K.two - 0.1, pill: "THE TURN", dot: C.gold, l1: "NOW THE REAL", l2: "GAME BEGINS", c2: C.gold, dark: true },
  { a: K.two, b: K.trap1 - 0.05, pill: "THE TURN", dot: C.coral, l1: "2 DANGEROUS", l2: "TRAPS", c2: C.coral, dark: true },
  { a: K.trap1 + 0.1, b: K.rate - 0.12, pill: "TRAP 01 · INTEREST EXPLOSION", dot: C.crimson, l1: "₹47,500", l2: "STILL UNPAID", c2: C.coral, dark: true },
  { a: K.rate, b: K.p42 - 0.12, pill: "TRAP 01 · INTEREST EXPLOSION", dot: C.crimson, l1: "3.5% INTEREST", l2: "EVERY MONTH", c2: C.gold, dark: true },
  { a: K.p42, b: K.g18 - 0.12, pill: "TRAP 01 · INTEREST EXPLOSION", dot: C.crimson, l1: "= 42%", l2: "PER YEAR", c2: C.coral, dark: true },
  { a: K.g18, b: K.trap2 - 0.05, pill: "TRAP 01 · INTEREST EXPLOSION", dot: C.crimson, l1: "+18% GST", l2: "ON THAT INTEREST", c2: C.coral, dark: true },
  { a: K.trap2 + 0.1, b: K.khatam - 0.12, pill: "TRAP 02 · NO GRACE PERIOD", dot: C.crimson, l1: "YOUR INTEREST-FREE", l2: "PERIOD…", c2: C.gold, dark: true },
  { a: K.khatam, b: K.c100 - 0.12, pill: "TRAP 02 · NO GRACE PERIOD", dot: C.crimson, l1: "45 DAYS", l2: "→ 0 DAYS", c2: C.coral, dark: true },
  { a: K.c100, b: K.years - 0.05, pill: "TRAP 02 · NO GRACE PERIOD", dot: C.crimson, l1: "₹100 COFFEE =", l2: "DAY-1 INTEREST", c2: C.coral, dark: true },
  { a: K.years + 0.1, b: K.extra - 0.1, pill: "THE SNOWBALL", dot: C.crimson, l1: "YEARS", l2: "TO PAY IT OFF", c2: C.coral, dark: true },
  { a: K.extra, b: K.whisper - 0.1, pill: "THE SNOWBALL", dot: C.crimson, l1: "THOUSANDS EXTRA", l2: "IN INTEREST", c2: C.coral, dark: true },
  { a: K.whisper + 0.05, b: WIPE, pill: "REMEMBER", dot: C.gold, l1: "", dark: true },
  { a: K.always, b: K.cta - 0.1, pill: "THE FIX", dot: C.emerald, l1: "ALWAYS PAY", l2: "TOTAL DUE ✓", c2: "#0E9F8E", dark: false },
  { a: K.cta + 0.05, b: 999, pill: "SMART FINANCE · ZERO TRAPS", dot: C.blue, l1: "FOLLOW", l2: "@niks.finance", c2: C.blue, dark: false },
];
const Masked: React.FC<{ text: string; t: number; at: number; color: string; size: number; stagger?: number }> = ({ text, t, at, color, size, stagger = 0.12 }) => (
  <div style={{ display: "flex", justifyContent: "center", gap: size * 0.24, flexWrap: "nowrap" }}>
    {text.split(" ").map((wd, i) => {
      const u = p(t, at + i * stagger, 0.55);
      return (
        <span key={i} style={{ display: "inline-block", overflow: "hidden", paddingBottom: size * 0.08, marginBottom: -size * 0.08 }}>
          <span style={{ display: "inline-block", transform: `translateY(${(1 - u) * 110}%)`, color }}>{wd}</span>
        </span>
      );
    })}
  </div>
);

const TopZone: React.FC<{ t: number }> = ({ t }) => (
  <>
    {TOPS.filter((e) => t > e.a - 0.05 && t < e.b + 0.4).map((e, k) => {
      const out = p(t, e.b, 0.3, INOUT);
      const pin = sp(t, e.a);
      const ink = e.dark ? C.white : C.ink;
      const long = Math.max(e.l1.length, (e.l2 || "").length);
      const size = long > 15 ? 64 : 76;
      return (
        <div key={k} style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 400, opacity: 1 - out, transform: `translateY(${-24 * out}px)` }}>
          <div style={{ position: "absolute", top: 150, left: 0, width: 1080, display: "flex", justifyContent: "center" }}>
            <div
              style={{
                height: 54,
                padding: "0 26px",
                display: "flex",
                alignItems: "center",
                gap: 12,
                borderRadius: 999,
                transform: `scale(${0.6 + 0.4 * pin})`,
                opacity: Math.min(1, pin * 1.4),
                background: e.dark ? "rgba(255,255,255,0.10)" : "rgba(255,255,255,0.72)",
                border: e.dark ? "1px solid rgba(255,255,255,0.18)" : "1px solid rgba(10,18,48,0.08)",
                boxShadow: e.dark ? "none" : "0 10px 30px rgba(0,38,153,0.12)",
                fontFamily: SANS,
                fontWeight: 800,
                fontSize: 24,
                letterSpacing: "0.08em",
                color: ink,
              }}
            >
              <span style={{ width: 14, height: 14, borderRadius: 7, background: e.dot, boxShadow: `0 0 14px ${e.dot}` }} />
              {e.pill}
            </div>
          </div>
          {e.l1 && (
            <div style={{ position: "absolute", top: 228, left: 40, width: 1000, fontFamily: SANS, fontWeight: 800, fontSize: size, letterSpacing: "-0.03em", lineHeight: 1.0, textAlign: "center" }}>
              <Masked text={e.l1} t={t} at={e.a + 0.05} color={ink} size={size} />
              {e.l2 && <Masked text={e.l2} t={t} at={e.a + 0.05 + e.l1.split(" ").length * 0.12} color={e.c2 || ink} size={size} />}
            </div>
          )}
        </div>
      );
    })}
  </>
);


/* ===================================================================== CAPTIONS + PROGRESS (bottom zone) */
type Chunk = { words: { text: string; start: number; end: number }[]; start: number; end: number };
const CHUNKS: Chunk[] = (() => {
  const out: Chunk[] = [];
  for (const l of T.lines) {
    let cur: Chunk["words"] = [];
    const push = () => {
      if (cur.length) out.push({ words: cur, start: cur[0].start, end: cur[cur.length - 1].end });
      cur = [];
    };
    l.words.forEach((wd, i) => {
      cur.push(wd);
      const brk = /[,.?!…—"”]$/.test(wd.text) || wd.text.endsWith("...");
      const left = l.words.length - 1 - i;
      if (brk || (cur.length >= 3 && left !== 1) || cur.length >= 4) push();
    });
    push();
  }
  // a chunk stays until the next one starts (or 0.5 s after its last word)
  return out.map((c, i) => ({ ...c, end: Math.min(out[i + 1]?.start ?? 999, c.end + 0.5) }));
})();

const Captions: React.FC<{ t: number }> = ({ t }) => {
  const c = CHUNKS.find((x) => t >= x.start - 0.04 && t < x.end);
  if (!c) return null;
  const dark = isDark(t);
  const pop = sp(t, c.start - 0.04, { damping: 13, stiffness: 260, mass: 0.7 });
  const out = p(t, c.end - 0.08, 0.08);
  return (
    <div style={{ position: "absolute", left: 40, width: 1000, top: 1500, height: 210, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div
        style={{
          padding: "18px 34px",
          borderRadius: 30,
          background: dark ? "rgba(3,6,20,0.55)" : "rgba(255,255,255,0.7)",
          border: dark ? "1px solid rgba(255,255,255,0.14)" : "1px solid rgba(10,18,48,0.06)",
          boxShadow: dark ? "0 20px 50px rgba(0,0,0,0.4)" : "0 20px 50px rgba(0,38,153,0.14)",
          backdropFilter: "blur(14px)",
          transform: `scale(${0.82 + 0.18 * pop}) translateY(${(1 - pop) * 26}px)`,
          opacity: Math.min(1, pop * 1.6) * (1 - out),
          fontFamily: SANS,
          fontWeight: 800,
          fontSize: 62,
          letterSpacing: "-0.02em",
          lineHeight: 1.1,
          textAlign: "center",
          maxWidth: 1000,
        }}
      >
        {c.words.map((wd, i) => {
          const on = t >= wd.start - 0.02;
          const act = on && t < wd.end + 0.05;
          return (
            <span key={i} style={{ color: act ? (dark ? C.gold : C.blue) : on ? (dark ? C.white : C.ink) : dark ? "rgba(245,247,255,0.35)" : "rgba(10,18,48,0.32)" }}>
              {wd.text.replace(/^"|"$/g, "")}
              {i < c.words.length - 1 ? " " : ""}
            </span>
          );
        })}
      </div>
    </div>
  );
};

const Progress: React.FC<{ t: number }> = ({ t }) => {
  const dark = isDark(t);
  const u = Math.min(1, t / T.duration);
  return (
    <div style={{ position: "absolute", left: 140, top: 1736, width: 800, height: 8, borderRadius: 4, background: dark ? "rgba(255,255,255,0.12)" : "rgba(10,18,48,0.10)" }}>
      <div style={{ width: `${u * 100}%`, height: "100%", borderRadius: 4, background: dark ? `linear-gradient(90deg, ${C.gold}, ${C.coral})` : `linear-gradient(90deg, ${C.blue}, #5B8CFF)` }} />
    </div>
  );
};

/* ===================================================================== SCENE 1 — HOOK */
const CreditCard: React.FC<{ w?: number; glow?: string }> = ({ w: W = 620, glow }) => {
  const H = W * 0.63;
  return (
    <div style={{ position: "relative", width: W, height: H, borderRadius: W * 0.06, background: `linear-gradient(135deg, ${C.navy} 0%, ${C.blue} 55%, #6E8BFF 100%)`, boxShadow: `0 40px 90px rgba(0,20,80,0.35)${glow ? `, 0 0 60px ${glow}` : ""}, inset 0 2px 0 rgba(255,255,255,0.35)`, overflow: "hidden", fontFamily: SANS }}>
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(circle at 85% 10%, rgba(255,255,255,0.35), rgba(255,255,255,0) 45%)" }} />
      <div style={{ position: "absolute", left: -W * 0.2, top: H * 0.5, width: W * 1.4, height: H * 0.9, borderRadius: "50%", border: "2px solid rgba(255,255,255,0.12)" }} />
      <div style={{ position: "absolute", left: W * 0.08, top: H * 0.3, width: W * 0.14, height: W * 0.11, borderRadius: W * 0.02, background: "linear-gradient(135deg,#F6D98B,#C9A14A)", boxShadow: "inset 0 0 0 2px rgba(120,80,20,0.3)" }} />
      <svg style={{ position: "absolute", left: W * 0.25, top: H * 0.31 }} width={W * 0.07} height={W * 0.09} viewBox="0 0 20 26">
        {[0, 1, 2].map((i) => (
          <path key={i} d={`M${4 + i * 5} 3 Q${10 + i * 5} 13 ${4 + i * 5} 23`} fill="none" stroke="rgba(255,255,255,0.7)" strokeWidth={2} strokeLinecap="round" />
        ))}
      </svg>
      <div style={{ position: "absolute", left: W * 0.08, top: H * 0.58, fontWeight: 700, fontSize: W * 0.058, letterSpacing: "0.12em", color: "rgba(255,255,255,0.9)" }}>•••• •••• •••• 4821</div>
      <div style={{ position: "absolute", left: W * 0.08, top: H * 0.78, fontWeight: 700, fontSize: W * 0.032, letterSpacing: "0.14em", color: "rgba(255,255,255,0.7)" }}>CREDIT CARD</div>
      <div style={{ position: "absolute", right: W * 0.07, top: H * 0.74, display: "flex" }}>
        <div style={{ width: W * 0.09, height: W * 0.09, borderRadius: "50%", background: "rgba(255,255,255,0.55)" }} />
        <div style={{ width: W * 0.09, height: W * 0.09, borderRadius: "50%", background: "rgba(255,255,255,0.3)", marginLeft: -W * 0.035 }} />
      </div>
    </div>
  );
};

const SceneHook: React.FC<{ t: number }> = ({ t }) => {
  const push = p(t, K.spend - 0.55, 0.6, Easing.bezier(0.7, 0, 0.84, 0));
  const cardIn = sp(t, 0.1, { damping: 16 });
  const btnIn = sp(t, K.minBtn - 0.1, { damping: 12 });
  const red = p(t, K.nahi, 0.35);
  const cage = p(t, K.karz, 0.3, POPE);
  const slam = t > K.phas && t < K.phas + 0.35 ? Math.sin(t * 110) * 9 * (1 - p(t, K.phas, 0.35)) : 0;
  const pulse = 0.5 + 0.5 * Math.sin(t * 5);
  const glow = red > 0.5 ? `rgba(248,113,113,${0.35 + 0.35 * pulse})` : `rgba(45,212,191,${0.3 + 0.3 * pulse})`;
  const btnCol = red > 0.5 ? C.crimson : "#0FB5A2";
  return (
    <AbsoluteFill style={{ transform: `scale(${1 + push * 2.4})`, transformOrigin: "540px 1080px", filter: push > 0.02 ? `blur(${push * 12}px)` : undefined }}>
      <LightMesh t={t} />
      <AbsoluteFill style={{ ...stageMask, transform: `translateX(${slam}px)` }}>
        <AbsoluteFill style={{ perspective: 1200, perspectiveOrigin: "540px 1000px" }}>
          <div style={{ position: "absolute", left: 230, top: 930 + (1 - cardIn) * 260, opacity: Math.min(1, cardIn * 1.5), transformStyle: "preserve-3d", transform: `rotateX(${26 + Math.sin(t * 1.1) * 4}deg) rotateY(${-14 + Math.sin(t * 0.8) * 6}deg) rotateZ(${4 + Math.sin(t * 0.6) * 2}deg)` }}>
            <CreditCard w={620} glow={glow} />
          </div>
        </AbsoluteFill>
        {/* the button */}
        <div style={{ position: "absolute", left: 540, top: 700, transform: `translate(-50%,0) translateY(${Math.sin(t * 2.2) * 8}px) scale(${btnIn * (1 + 0.03 * pulse)})`, opacity: Math.min(1, btnIn * 1.4) }}>
          {/* cage bars */}
          {cage > 0 && (
            <svg width={760} height={260} viewBox="0 0 760 260" style={{ position: "absolute", left: -70, top: -60, overflow: "visible", zIndex: 0 }}>
              <rect x={10} y={10} width={740} height={240} rx={50} fill="none" stroke={C.crimson} strokeWidth={10} opacity={cage} style={{ filter: `drop-shadow(0 0 14px ${C.crimson})` }} />
              {Array.from({ length: 9 }).map((_, i) => {
                const x = 60 + i * 80;
                const u = p(t, K.karz + i * 0.03, 0.25, POPE);
                return <rect key={i} x={x - 6} y={10 + (1 - u) * -140} width={12} height={240} rx={6} fill="url(#barG)" opacity={u} style={{ filter: `drop-shadow(0 0 10px ${C.crimson})` }} />;
              })}
              <defs>
                <linearGradient id="barG" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0" stopColor="#7F1D1D" />
                  <stop offset="0.5" stopColor="#FCA5A5" />
                  <stop offset="1" stopColor="#7F1D1D" />
                </linearGradient>
              </defs>
            </svg>
          )}
          <div style={{ position: "relative", zIndex: 1, padding: "34px 64px", borderRadius: 40, background: `linear-gradient(160deg, ${btnCol}, ${red > 0.5 ? "#B91C1C" : "#0B8577"})`, color: "#fff", fontFamily: SANS, fontWeight: 800, fontSize: 54, letterSpacing: "-0.02em", whiteSpace: "nowrap", boxShadow: `0 20px 60px ${glow}, 0 0 ${40 + 30 * pulse}px ${glow}, inset 0 2px 0 rgba(255,255,255,0.35)` }}>PAY MINIMUM DUE</div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ===================================================================== SCENE 2 — THE ₹50,000 STATEMENT (light glass UI) */
const ShopIcons: React.FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill style={{ filter: "blur(7px)", opacity: 0.55 }}>
    {[
      [140, 560, 0],
      [900, 640, 1],
      [180, 1240, 2],
      [930, 1300, 0],
      [560, 470, 1],
    ].map(([x, y, k], i) => (
      <svg key={i} width={130} height={130} viewBox="0 0 40 40" style={{ position: "absolute", left: x - 65, top: y - 65 + Math.sin(t * 0.9 + i) * 22, transform: `rotate(${Math.sin(t * 0.5 + i) * 10}deg)` }}>
        {k === 0 && (
          <g>
            <path d="M8 14 H32 L30 36 H10 Z" fill={C.blue} />
            <path d="M14 14 V10 a6 6 0 0 1 12 0 V14" fill="none" stroke={C.navy} strokeWidth={3} />
          </g>
        )}
        {k === 1 && (
          <g>
            <rect x={13} y={4} width={14} height={32} rx={4} fill={C.navy} />
            <rect x={15} y={7} width={10} height={24} rx={2} fill="#7FA2FF" />
          </g>
        )}
        {k === 2 && (
          <g>
            <rect x={15} y={2} width={10} height={8} rx={2} fill={C.navy} />
            <rect x={15} y={30} width={10} height={8} rx={2} fill={C.navy} />
            <circle cx={20} cy={20} r={11} fill={C.blue} />
            <circle cx={20} cy={20} r={8} fill="#DDE6FF" />
            <path d="M20 14 V20 L24 22" stroke={C.navy} strokeWidth={2} fill="none" />
          </g>
        )}
      </svg>
    ))}
  </AbsoluteFill>
);

const SceneStatement: React.FC<{ t: number }> = ({ t }) => {
  const inU = sp(t, K.spend - 0.05, { damping: 16 });
  // camera: tight on ₹50,000 → pull back → punch-in on Minimum Due
  const pull = p(t, K.bill + 0.1, 1.4);
  const punch = Math.min(p(t, K.min, 0.6), 1 - p(t, K.think + 0.2, 0.6));
  const s = lerp(1.65, 1, pull) + 0.3 * punch;
  const fy = pull < 1 ? lerp(760, 930, pull) : lerp(930, 985, punch);
  const fx = lerp(470, 540, pull);
  const topBlur = 12 * punch;
  const v50 = interpolate(t, [K.spend + 0.1, K.r50 + 0.5], [0, 50000], { ...clamp, easing: E });
  const minIn = sp(t, K.min, { damping: 12 });
  const cu = p(t, K.click - 0.9, 0.85);
  const bx = 540;
  const by = 1225;
  const cx = lerp(950, bx + 30, cu);
  const cy = lerp(1460, by + 10, cu);
  const press = Math.sin(p(t, K.click, 0.22) * Math.PI);
  const paid = sp(t, K.click + 0.12, { damping: 10 });
  const flash = Math.max(0, 1 - p(t, K.click + 0.1, 0.6));
  const out = p(t, K.late - 0.35, 0.4, INOUT);
  return (
    <AbsoluteFill>
      <LightMesh t={t} />
      <ShopIcons t={t} />
      <AbsoluteFill style={{ ...stageMask }}>
        <AbsoluteFill style={{ transform: `translate(${540 - fx * s}px, ${930 - fy * s}px) scale(${s})`, transformOrigin: "0 0", opacity: 1 - out }}>
          <AbsoluteFill style={{ perspective: 1200, perspectiveOrigin: "540px 900px" }}>
            <div style={{ position: "absolute", left: 170, top: 470, width: 740, height: 900, transformStyle: "preserve-3d", transform: `translateY(${(1 - inU) * 200}px) rotateX(8deg) rotateY(-10deg)`, opacity: Math.min(1, inU * 1.5) }}>
              <div style={{ position: "absolute", inset: 0, ...glassLight(56), background: "linear-gradient(170deg, rgba(255,255,255,0.92), rgba(240,245,255,0.78))", fontFamily: SANS, color: C.ink }}>
                <div style={{ filter: topBlur > 0.1 ? `blur(${topBlur}px)` : undefined }}>
                  <div style={{ position: "absolute", left: 44, top: 40, right: 44, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <div style={{ fontWeight: 800, fontSize: 28, letterSpacing: "0.1em", color: C.inkSub }}>CREDIT CARD STATEMENT</div>
                    <div style={{ width: 70, height: 44, borderRadius: 8, background: `linear-gradient(135deg, ${C.navy}, ${C.blue})` }} />
                  </div>
                  <div style={{ position: "absolute", left: 44, top: 120, fontWeight: 700, fontSize: 28, color: C.inkSub }}>Total Amount Due</div>
                  <div style={{ position: "absolute", left: 40, top: 160, fontFamily: BEB, fontSize: 170, lineHeight: 1, color: C.ink }}>{inr(v50)}</div>
                  <div style={{ position: "absolute", left: 44, top: 345, fontWeight: 600, fontSize: 24, color: C.inkSub }}>Due date: 15th · Example bill</div>
                </div>
                <div style={{ position: "absolute", left: 30, right: 30, top: 410, height: 150, borderRadius: 30, padding: "0 32px", display: "flex", alignItems: "center", justifyContent: "space-between", background: "linear-gradient(120deg, rgba(245,185,66,0.25), rgba(245,185,66,0.10))", border: `2px solid ${C.gold}`, transform: `scale(${0.85 + 0.15 * minIn})`, opacity: minIn, boxShadow: `0 0 ${30 * punch}px rgba(245,185,66,0.55)` }}>
                  <div>
                    <div style={{ fontWeight: 800, fontSize: 34 }}>Minimum Due (5%)</div>
                    <div style={{ fontWeight: 600, fontSize: 22, color: C.inkSub, marginTop: 4 }}>pay this to avoid late fee</div>
                  </div>
                  <div style={{ fontFamily: BEB, fontSize: 96, lineHeight: 1, color: "#B7791F" }}>₹2,500</div>
                </div>
                <div style={{ position: "absolute", left: 30, right: 30, top: 590, height: 96, borderRadius: 24, padding: "0 32px", display: "flex", alignItems: "center", justifyContent: "space-between", background: "rgba(10,18,48,0.04)", opacity: p(t, K.min + 0.4, 0.4), filter: topBlur > 0.1 ? `blur(${topBlur * 0.5}px)` : undefined }}>
                  <div style={{ fontWeight: 700, fontSize: 28 }}>Pay Total Due</div>
                  <div style={{ fontWeight: 800, fontSize: 32, color: "#0E9F8E" }}>₹50,000</div>
                </div>
                {/* pay button */}
                <div style={{ position: "absolute", left: 100, right: 100, top: 720, height: 120, borderRadius: 60, display: "flex", alignItems: "center", justifyContent: "center", gap: 16, fontWeight: 800, fontSize: 44, color: "#fff", background: paid > 0 ? "linear-gradient(140deg,#14C3AE,#0E8F80)" : `linear-gradient(140deg, ${C.blue}, ${C.navy})`, transform: `scale(${1 - 0.06 * press})`, boxShadow: paid > 0 ? `0 20px 50px rgba(45,212,191,${0.4 + 0.4 * flash})` : "0 20px 50px rgba(26,75,255,0.4)", opacity: p(t, K.think, 0.4) }}>
                  {paid > 0 ? (
                    <>
                      <Check size={52} col="rgba(255,255,255,0.25)" u={paid} /> ₹2,500 PAID
                    </>
                  ) : (
                    "Pay ₹2,500"
                  )}
                </div>
              </div>
            </div>
          </AbsoluteFill>
        </AbsoluteFill>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: `rgba(45,212,191,${0.18 * flash * (paid > 0 ? 1 : 0)})`, opacity: 1 - out }} />
      <Cursor x={cx} y={cy} press={press} op={Math.min(p(t, K.click - 0.9, 0.2), 1 - p(t, K.click + 0.6, 0.3))} />
      <Ripple x={cx + 8} y={cy + 6} t={t} at={K.click} col={C.blue} />
    </AbsoluteFill>
  );
};

/* ===================================================================== SCENE 3 — SARCASTIC TURN (flip to dark) */
const SceneFlip: React.FC<{ t: number }> = ({ t }) => {
  const enter = sp(t, K.late - 0.3, { damping: 16 });
  const stamp = p(t, K.late + 0.55, 0.22, Easing.bezier(0.5, 0, 0.75, 0));
  const flip = p(t, K.game, 0.75, INOUT);
  const iso = p(t, K.game + 0.6, 1.1);
  const darkOp = p(t, FLIP_MID - 0.12, 0.28, INOUT);
  const out = p(t, K.trap1 - 0.45, 0.35, INOUT);
  const tab = (i: number) => sp(t, FLIP_MID + 0.7 + i * 0.18, { damping: 12 });
  const hot = (i: number) => p(t, K.doW + i * 0.18, 0.3);
  return (
    <AbsoluteFill>
      <LightMesh t={t} />
      <AbsoluteFill style={{ opacity: darkOp }}>
        <DarkBG t={t} />
      </AbsoluteFill>
      <AbsoluteFill style={{ perspective: 1200, perspectiveOrigin: "540px 930px", opacity: 1 - out }}>
        <div
          style={{
            position: "absolute",
            left: 150,
            top: 640,
            width: 780,
            height: 560,
            transformStyle: "preserve-3d",
            transform: `translateY(${(1 - enter) * 200}px) scale(${1 + out * 0.3}) rotateX(${12 * iso}deg) rotateY(${flip * 180 - 14 * iso}deg) rotateZ(${2 * iso}deg)`,
          }}
        >
          {/* front */}
          <div style={{ position: "absolute", inset: 0, backfaceVisibility: "hidden", ...glassLight(48), padding: 48, fontFamily: SANS, display: "flex", flexDirection: "column", alignItems: "center" }}>
            <Check size={110} />
            <div style={{ marginTop: 20, fontFamily: BEB, fontSize: 140, lineHeight: 1, color: C.ink }}>₹2,500 PAID</div>
            <div style={{ marginTop: 8, fontWeight: 700, fontSize: 28, color: C.inkSub }}>Minimum due · this month</div>
            {stamp > 0 && (
              <div style={{ position: "absolute", right: 40, bottom: 34, transform: `rotate(-8deg) scale(${lerp(2.2, 1, stamp)})`, opacity: Math.min(1, stamp * 2), padding: "10px 24px", border: "6px solid #0E9F8E", borderRadius: 18, color: "#0E9F8E", fontWeight: 800, fontSize: 32, background: "rgba(255,255,255,0.92)", whiteSpace: "nowrap" }}>
                LATE FEE: ₹0 (SAVED)
              </div>
            )}
          </div>
          {/* back — dark warning dashboard */}
          <div style={{ position: "absolute", inset: 0, backfaceVisibility: "hidden", transform: "rotateY(180deg)", ...glassDark(48), padding: 48, fontFamily: SANS, color: C.white }}>
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
              <div style={{ width: 18, height: 18, borderRadius: 9, background: C.crimson, boxShadow: `0 0 18px ${C.crimson}`, opacity: 0.5 + 0.5 * Math.sin(t * 6) }} />
              <div style={{ fontWeight: 800, fontSize: 28, letterSpacing: "0.12em", color: C.coral }}>WARNING · MINIMUM DUE PAID</div>
            </div>
            <div style={{ marginTop: 18, fontWeight: 700, fontSize: 28, color: C.sub }}>2 things switch on:</div>
            {["01 · 42% INTEREST", "02 · 0 FREE DAYS"].map((x, i) => (
              <div key={x} style={{ marginTop: 22, height: 120, borderRadius: 28, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 34px", background: `linear-gradient(120deg, rgba(239,68,68,${0.12 + 0.18 * hot(i)}), rgba(239,68,68,0.06))`, border: `2px solid rgba(239,68,68,${0.45 + 0.55 * hot(i)})`, boxShadow: `0 0 ${10 + 40 * hot(i)}px rgba(239,68,68,${0.15 + 0.25 * hot(i)})`, transform: `scale(${1 + 0.05 * Math.sin(hot(i) * Math.PI)}) translateX(${(1 - tab(i)) * 160}px) translateZ(${40 * tab(i)}px)`, opacity: Math.min(1, tab(i) * 1.5) }}>
                <div style={{ fontWeight: 800, fontSize: 44, letterSpacing: "-0.02em" }}>{x}</div>
                <svg width={40} height={52}>
                  <rect x={4} y={22} width={32} height={26} rx={6} fill={C.coral} />
                  <path d="M10 22 V14 a10 10 0 0 1 20 0 V22" fill="none" stroke={C.coral} strokeWidth={5} />
                </svg>
              </div>
            ))}
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ===================================================================== SCENE 4 — TRAP 01: 42% + 18% GST (chart) */
const CHART = (() => {
  // balance if left unpaid at 3.5% a month (no GST) — 12 points
  const pts = Array.from({ length: 13 }, (_, m) => 47500 * Math.pow(1.035, m));
  return pts;
})();
const AnimatedInterestChart: React.FC<{ t: number; at: number; dur: number }> = ({ t, at, dur }) => {
  const W = 780;
  const H = 360;
  const min = 45000;
  const max = 74000;
  const X = (m: number) => 20 + (m / 12) * (W - 60);
  const Y = (v: number) => H - 30 - ((v - min) / (max - min)) * (H - 60);
  const d = CHART.map((v, m) => `${m ? "L" : "M"}${X(m)} ${Y(v)}`).join(" ");
  const u = p(t, at, dur, Easing.bezier(0.45, 0, 0.25, 1));
  const L = 1100;
  const tipM = u * 12;
  const tipV = 47500 * Math.pow(1.035, tipM);
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ overflow: "visible" }}>
      <defs>
        <linearGradient id="areaG" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={C.crimson} stopOpacity={0.35} />
          <stop offset="1" stopColor={C.crimson} stopOpacity={0} />
        </linearGradient>
        <clipPath id="revealC">
          <rect x={0} y={-40} width={X(tipM) + 2} height={H + 80} />
        </clipPath>
      </defs>
      {[0, 1, 2, 3].map((i) => (
        <line key={i} x1={20} x2={W - 40} y1={30 + i * ((H - 60) / 3)} y2={30 + i * ((H - 60) / 3)} stroke="rgba(255,255,255,0.08)" strokeWidth={2} />
      ))}
      {[0, 3, 6, 9, 12].map((m) => (
        <text key={m} x={X(m)} y={H + 6} textAnchor="middle" fontFamily={SANS} fontWeight={700} fontSize={20} fill="rgba(245,247,255,0.45)">
          {m === 0 ? "NOW" : `M${m}`}
        </text>
      ))}
      <path d={`${d} L${X(12)} ${H - 30} L${X(0)} ${H - 30} Z`} fill="url(#areaG)" clipPath="url(#revealC)" />
      <path d={d} fill="none" stroke={C.crimson} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={L} strokeDashoffset={L * (1 - u)} style={{ filter: `drop-shadow(0 0 12px ${C.crimson})` }} />
      {u > 0 && (
        <g transform={`translate(${X(tipM)} ${Y(tipV)})`}>
          <circle r={14} fill={C.crimson} opacity={0.35} />
          <circle r={8} fill="#fff" />
          <g transform={`translate(${tipM > 8 ? -190 : 16} -62)`}>
            <rect width={176} height={46} rx={23} fill="rgba(3,6,20,0.9)" stroke={C.crimson} strokeWidth={2} />
            <text x={88} y={31} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={24} fill={C.white}>
              {inr(tipV)}
            </text>
          </g>
        </g>
      )}
    </svg>
  );
};

const SceneTrap1: React.FC<{ t: number }> = ({ t }) => {
  const inU = sp(t, K.trap1 - 0.1, { damping: 15 });
  const eq = (i: number) => (i < 3 ? p(t, K.trap1 + 0.25 + i * 0.3, 0.45, POPE) : p(t, K.unpaid - 0.1, 0.45, POPE));
  // camera: push in on the ₹47,500 line, then pan right/down along the chart
  const push = Math.min(p(t, K.unpaid - 0.3, 0.8), 1 - p(t, K.rate - 0.3, 0.8));
  const pan = Math.min(p(t, K.rate - 0.3, 1.6), 1 - p(t, K.p42 - 0.2, 0.6));
  const s = 1 + 0.25 * push + 0.1 * pan;
  const fx = lerp(540, 500, push) + 40 * pan;
  const fy = lerp(930, 720, push) + 210 * pan;
  const r = rack(t, [[K.g18, 99]]);
  const badge = p(t, K.rate - 0.1, 0.45, POPE);
  const morph = p(t, K.p42, 0.25);
  const pop = t > K.p42 ? 0.7 + 0.3 * sp(t, K.p42, { damping: 8, stiffness: 240 }) : 1;
  const shake = t > K.p42 && t < K.p42 + 0.3 ? Math.sin(t * 130) * 7 * (1 - p(t, K.p42, 0.3)) : 0;
  const gstS = fgScale(t, K.g18);
  return (
    <AbsoluteFill>
      <DarkBG t={t} />
      <AbsoluteFill style={{ ...focusStyle(r), ...stageMask }}>
        <AbsoluteFill style={{ transform: `translate(${540 - fx * s + shake}px, ${930 - fy * s}px) scale(${s})`, transformOrigin: "0 0" }}>
          <AbsoluteFill style={{ perspective: 1200, perspectiveOrigin: "540px 900px" }}>
            <div style={{ position: "absolute", left: 90, top: 450, width: 900, height: 960, ...glassDark(44), background: "linear-gradient(165deg, rgba(255,255,255,0.11), rgba(255,255,255,0.05))", transformStyle: "preserve-3d", transform: `translateY(${(1 - inU) * 240}px) rotateX(6deg) rotateY(-6deg)`, opacity: Math.min(1, inU * 1.5), fontFamily: SANS, color: C.white }}>
              <div style={{ position: "absolute", left: 44, top: 36, fontWeight: 800, fontSize: 24, letterSpacing: "0.14em", color: C.sub }}>AFTER PAYING THE MINIMUM</div>
              {/* equation ticker */}
              <div style={{ position: "absolute", left: 44, right: 44, top: 90, display: "flex", alignItems: "baseline", gap: 18, fontFamily: BEB, fontSize: 84, lineHeight: 1, whiteSpace: "nowrap" }}>
                <span style={{ opacity: eq(0), transform: `translateY(${(1 - eq(0)) * 30}px)`, display: "inline-block" }}>₹50,000</span>
                <span style={{ opacity: eq(1), color: C.sub }}>−</span>
                <span style={{ opacity: eq(1), transform: `translateY(${(1 - eq(1)) * 30}px)`, display: "inline-block", color: "#5EEAD4" }}>₹2,500</span>
                <span style={{ opacity: eq(2), color: C.sub }}>=</span>
              </div>
              <div style={{ position: "absolute", left: 44, top: 190, display: "flex", alignItems: "center", gap: 20, opacity: eq(3), transform: `scale(${0.8 + 0.2 * eq(3)})`, transformOrigin: "0 50%" }}>
                <span style={{ fontFamily: BEB, fontSize: 130, lineHeight: 1, color: C.coral, textShadow: `0 0 30px ${C.crimson}` }}>₹47,500</span>
                <Pill col={C.crimson} style={{ fontSize: 26 }}>UNPAID</Pill>
              </div>
              {/* rate badge */}
              <div style={{ position: "absolute", right: 44, top: 380, transform: `scale(${badge * pop})`, transformOrigin: "100% 50%" }}>
                <div style={{ padding: "14px 28px", borderRadius: 26, background: morph > 0.5 ? "linear-gradient(140deg, rgba(239,68,68,0.45), rgba(239,68,68,0.2))" : "rgba(245,185,66,0.16)", border: `2px solid ${morph > 0.5 ? C.crimson : C.gold}`, boxShadow: morph > 0.5 ? `0 0 50px rgba(239,68,68,0.55)` : "none", textAlign: "right" }}>
                  <div style={{ fontFamily: BEB, fontSize: morph > 0.5 ? 120 : 72, lineHeight: 0.95, color: morph > 0.5 ? C.white : C.gold }}>{morph > 0.5 ? "42%" : "3.5%"}</div>
                  <div style={{ fontWeight: 800, fontSize: 24, letterSpacing: "0.12em", color: morph > 0.5 ? C.coral : C.gold }}>{morph > 0.5 ? "PER YEAR" : "PER MONTH"}</div>
                </div>
              </div>
              <div style={{ position: "absolute", left: 44, top: 400, width: 500, fontWeight: 700, fontSize: 24, lineHeight: 1.35, color: C.sub, opacity: p(t, K.rate, 0.4) }}>
                If it sits unpaid for 12 months
                <div style={{ fontWeight: 600, fontSize: 19, color: "rgba(245,247,255,0.42)" }}>Example · 3.5%/month, compounding, before GST</div>
              </div>
              <div style={{ position: "absolute", left: 40, top: 560 }}>
                <AnimatedInterestChart t={t} at={K.rate - 0.1} dur={K.p42 - K.rate + 0.8} />
              </div>
            </div>
          </AbsoluteFill>
        </AbsoluteFill>
      </AbsoluteFill>
      {/* sharp foreground: +18% GST */}
      {t > K.g18 && (
        <AbsoluteFill style={{ perspective: 1200 }}>
          <div style={{ position: "absolute", left: 110, top: 720, width: 860, height: 330, transform: `rotateX(10deg) rotateY(-6deg) scale(${gstS})`, opacity: Math.min(1, sp(t, K.g18) * 1.6), ...glassDark(56), background: "linear-gradient(160deg, rgba(239,68,68,0.42), rgba(239,68,68,0.16))", border: `2px solid ${C.crimson}`, boxShadow: "0 50px 120px rgba(0,0,0,0.6), 0 0 90px rgba(239,68,68,0.5)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", fontFamily: SANS }}>
            <div style={{ fontFamily: BEB, fontSize: 150, lineHeight: 0.92, color: C.white, textShadow: `0 0 40px ${C.crimson}` }}>+ 18% GST</div>
            <div style={{ fontWeight: 800, fontSize: 36, letterSpacing: "0.16em", color: C.coral }}>ON INTEREST</div>
            <div style={{ marginTop: 14, fontWeight: 700, fontSize: 26, color: C.sub, opacity: p(t, K.g18 + 0.6, 0.4) }}>month 1: ₹1,663 interest + ₹299 GST</div>
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

/* ===================================================================== SCENE 5 — TRAP 02: NO GRACE PERIOD */
const SceneTrap2: React.FC<{ t: number }> = ({ t }) => {
  const slide = sp(t, K.trap2 - 0.1, { damping: 16 });
  const slash = p(t, K.khatam, 0.3);
  const roll = interpolate(t, [K.khatam + 0.05, K.khatam + 0.8], [45, 0], { ...clamp, easing: E });
  const r = rack(t, [[K.c100 - 0.05, 99]]);
  const drop = sp(t, K.c100 - 0.05, { damping: 11, stiffness: 180 });
  const tick = sp(t, w("coffee", 9), { damping: 12 });
  const lensU = p(t, K.day1, 0.6);
  const pulse = 0.5 + 0.5 * Math.sin(t * 7);
  const daysLeft = Math.round(roll);
  return (
    <AbsoluteFill>
      <DarkBG t={t} />
      <AbsoluteFill style={{ ...focusStyle(r, 18, 0.55), ...stageMask }}>
        <AbsoluteFill style={{ perspective: 1200, perspectiveOrigin: "540px 930px" }}>
          <div style={{ position: "absolute", left: 140, top: 620, width: 800, height: 560, ...glassDark(48), transform: `translateX(${(1 - slide) * 900}px) rotateY(${-10 - (1 - slide) * 30}deg) rotateX(8deg)`, fontFamily: SANS, color: C.white, display: "flex", flexDirection: "column", alignItems: "center", paddingTop: 44 }}>
            <div style={{ fontWeight: 800, fontSize: 26, letterSpacing: "0.14em", color: C.sub }}>INTEREST-FREE PERIOD</div>
            <div style={{ display: "flex", gap: 10, marginTop: 24 }}>
              {Array.from({ length: 7 }).map((_, i) => (
                <div key={i} style={{ width: 56, height: 14, borderRadius: 7, background: i < Math.ceil((daysLeft / 45) * 7) ? C.emerald : "rgba(255,255,255,0.12)" }} />
              ))}
            </div>
            <div style={{ position: "relative", marginTop: 10, fontFamily: BEB, fontSize: 260, lineHeight: 1, color: daysLeft === 0 ? C.coral : C.emerald, textShadow: `0 0 40px ${daysLeft === 0 ? C.crimson : C.emerald}66` }}>
              {daysLeft}
              <div style={{ position: "absolute", left: -40, top: 130, width: 300 * slash, height: 16, borderRadius: 8, background: C.crimson, transform: "rotate(-14deg)", transformOrigin: "0 50%", boxShadow: `0 0 26px ${C.crimson}`, opacity: 1 - p(t, K.khatam + 0.6, 0.3) }} />
            </div>
            <div style={{ fontWeight: 800, fontSize: 40, color: daysLeft === 0 ? C.coral : C.white }}>{daysLeft === 0 ? "DAYS LEFT" : "DAYS INTEREST-FREE"}</div>
          </div>
        </AbsoluteFill>
      </AbsoluteFill>
      {/* coffee notification drops in (sharp) */}
      {t > K.c100 - 0.05 && (
        <AbsoluteFill style={{ perspective: 1200 }}>
          <div style={{ position: "absolute", left: 120, top: 520 + (1 - drop) * -260, width: 840, transform: `scale(${0.7 + 0.3 * drop}) rotateX(6deg)`, opacity: Math.min(1, drop * 1.5), fontFamily: SANS, color: C.white }}>
            <div style={{ ...glassDark(40), background: "linear-gradient(160deg, rgba(255,255,255,0.20), rgba(255,255,255,0.09))", padding: "30px 36px", display: "flex", alignItems: "center", gap: 26 }}>
              <svg width={96} height={96} viewBox="0 0 48 48">
                <rect width={48} height={48} rx={14} fill="#6B4226" />
                <path d="M12 18 H32 V30 a8 8 0 0 1 -8 8 H20 a8 8 0 0 1 -8 -8 Z" fill="#F5E6D3" />
                <path d="M32 21 h3 a4 4 0 0 1 0 8 h-3" fill="none" stroke="#F5E6D3" strokeWidth={3} />
                {[17, 22, 27].map((x, i) => (
                  <path key={x} d={`M${x} 14 q2 -3 0 -6`} stroke="#F5E6D3" strokeWidth={2} fill="none" strokeLinecap="round" opacity={0.5 + 0.5 * Math.sin(t * 4 + i)} />
                ))}
              </svg>
              <div style={{ flex: 1 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                  <div style={{ fontWeight: 800, fontSize: 40 }}>Coffee</div>
                  <div style={{ fontWeight: 800, fontSize: 48 }}>₹100</div>
                </div>
                <div style={{ fontWeight: 600, fontSize: 24, color: C.sub, marginTop: 4 }}>Card payment · next day</div>
              </div>
            </div>
            {/* interest ticker attaches */}
            <div style={{ marginTop: 18, marginLeft: 60, marginRight: 60, transform: `scaleY(${tick})`, transformOrigin: "50% 0", opacity: tick, padding: "22px 30px", borderRadius: 30, background: "linear-gradient(120deg, rgba(239,68,68,0.35), rgba(239,68,68,0.14))", border: `2px solid ${C.crimson}`, display: "flex", alignItems: "center", gap: 18, boxShadow: "0 0 50px rgba(239,68,68,0.35)" }}>
              <div style={{ width: 22, height: 22, borderRadius: 11, background: C.crimson, boxShadow: `0 0 ${10 + 14 * pulse}px ${C.crimson}`, opacity: 0.6 + 0.4 * pulse }} />
              <div style={{ fontWeight: 800, fontSize: 34, letterSpacing: "0.02em" }}>
                + INTEREST ACTIVE FROM <span style={{ color: C.coral }}>DAY 1</span>
              </div>
            </div>
            {/* lens on DAY 1 */}
            {lensU > 0 && (
              <div style={{ position: "absolute", left: 560, top: 300, width: 190, height: 190, borderRadius: "50%", border: "8px solid #fff", background: "rgba(3,6,20,0.88)", transform: `scale(${sp(t, K.day1, { damping: 11 })})`, boxShadow: "0 30px 60px rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column" }}>
                <div style={{ fontFamily: BEB, fontSize: 84, lineHeight: 0.9, color: C.coral }}>DAY 1</div>
                <div style={{ fontWeight: 800, fontSize: 18, letterSpacing: "0.1em", color: C.sub }}>INTEREST</div>
                <div style={{ position: "absolute", left: 150, top: 150, width: 26, height: 90, borderRadius: 13, background: "#fff", transform: "rotate(-45deg)", transformOrigin: "50% 0" }} />
                <div style={{ position: "absolute", left: 60, top: -64, width: 0, height: 0, borderLeft: "20px solid transparent", borderRight: "20px solid transparent", borderBottom: "26px solid #fff" }} />
              </div>
            )}
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

/* ===================================================================== SCENE 6 — SNOWBALL + WHISPER */
const STACK = [
  { lbl: "MONTH 1", paid: 1962, owe: 46989 },
  { lbl: "MONTH 6", paid: 11458, owe: 44513 },
  { lbl: "YEAR 1", paid: 22196, owe: 41715 },
  { lbl: "YEAR 3", paid: 58807, owe: 32172 },
];
const Odometer: React.FC<{ v: number; size: number; col: string }> = ({ v, size, col }) => {
  const H = size * 0.92;
  const places = [10000, 1000, 100, 10, 1];
  return (
    <div style={{ display: "flex", alignItems: "flex-end", fontFamily: BEB, fontSize: size, lineHeight: `${H}px`, color: col }}>
      <span>₹</span>
      {places.map((P, i) => {
        const pos = P === 1 ? v % 10 : (Math.floor(v / P) % 10) + Math.min(1, Math.max(0, (v % P) - (P - 1)));
        return (
          <React.Fragment key={P}>
            {i === 2 && <span style={{ opacity: v >= 1000 ? 1 : 0.12 }}>,</span>}
            <span style={{ display: "inline-block", height: H, overflow: "hidden", position: "relative", width: size * 0.42, opacity: P === 1 || v >= P - 0.5 ? 1 : 0.12 }}>
              <span style={{ position: "absolute", left: 0, top: 0, transform: `translateY(${-pos * H}px)`, display: "flex", flexDirection: "column" }}>
                {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((d, k) => (
                  <span key={k} style={{ height: H, width: size * 0.42, textAlign: "center" }}>
                    {d}
                  </span>
                ))}
              </span>
            </span>
          </React.Fragment>
        );
      })}
    </div>
  );
};

const Vault: React.FC<{ lock: number; t: number }> = ({ lock, t }) => (
  <svg width={300} height={300} viewBox="-150 -150 300 300">
    <circle r={140} fill="#0B1230" stroke="rgba(255,255,255,0.5)" strokeWidth={6} />
    <circle r={112} fill="none" stroke="rgba(255,255,255,0.18)" strokeWidth={14} />
    {Array.from({ length: 12 }).map((_, i) => {
      const a = (i / 12) * Math.PI * 2;
      return <circle key={i} cx={Math.cos(a) * 126} cy={Math.sin(a) * 126} r={6} fill={lock > 0.98 ? C.gold : "rgba(255,255,255,0.45)"} />;
    })}
    <g transform={`rotate(${-120 + 120 * lock + Math.sin(t * 2) * 0})`}>
      {[0, 120, 240].map((d) => (
        <rect key={d} x={-8} y={-92} width={16} height={92} rx={8} fill="#fff" transform={`rotate(${d})`} />
      ))}
      <circle r={30} fill="#fff" />
      <circle r={14} fill="#0B1230" />
    </g>
  </svg>
);


const SceneSnowball: React.FC<{ t: number }> = ({ t }) => {
  const inU = sp(t, K.years - 0.1, { damping: 15 });
  const at = (i: number) => w("years", 2 + i * 2);
  const pullBack = p(t, K.years, 6, Easing.bezier(0.33, 0, 0.2, 1));
  const countU = interpolate(t, [K.hazaar - 0.6, K.doge + 0.1], [0, 1], { ...clamp, easing: Easing.bezier(0.3, 0.1, 0.25, 1) });
  const v = 58807 * countU;
  const lockS = t > K.doge + 0.1 ? 1 + 0.12 * (1 - sp(t, K.doge + 0.1, { damping: 8, stiffness: 240 })) : 1;
  const r = rack(t, [[K.whisper - 0.05, 99]]);
  const deep = p(t, K.whisper - 0.05, 0.4);
  const lockIn = p(t, K.whisper + 0.2, 0.9);
  const drift = interpolate(t, [K.whisper, WIPE], [0.96, 1.02], clamp);
  const vlock = p(t, K.whisper + 0.5, 0.8, POPE);
  const out = p(t, WIPE, 0.6);
  return (
    <AbsoluteFill>
      <DarkBG t={t} beams dim={deep * 0.6} />
      <AbsoluteFill style={{ ...focusStyle(r, 26, 0.35) }}>
        <div style={{ position: "absolute", left: -400, top: 880, width: 1060, transform: "rotate(-90deg)", textAlign: "center", fontFamily: BEB, fontSize: 230, lineHeight: 0.92, color: "transparent", WebkitTextStroke: "2px rgba(239,68,68,0.45)", opacity: inU, whiteSpace: "nowrap" }}>YEARS OF DEBT</div>
        <AbsoluteFill style={{ ...stageMask, transform: `scale(${1.06 - 0.06 * pullBack})`, transformOrigin: "600px 930px" }}>
          <AbsoluteFill style={{ perspective: 1200, perspectiveOrigin: "600px 700px" }}>
            {STACK.map((c, i) => {
              const u = sp(t, at(i), { damping: 13, stiffness: 200 });
              const y = 830 - i * 124;
              return (
                <div key={c.lbl} style={{ position: "absolute", left: 250, top: y - (1 - u) * 320, width: 730, height: 112, opacity: Math.min(1, u * 1.6), transform: `rotateX(14deg) rotateZ(${(i % 2 ? 1 : -1) * 1.5}deg) translateZ(${i * 10}px)`, ...glassDark(28), background: `linear-gradient(120deg, rgba(239,68,68,${0.14 + i * 0.06}), rgba(26,75,255,0.08))`, border: `1.5px solid rgba(248,113,113,${0.35 + i * 0.12})`, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 32px", fontFamily: SANS, color: C.white, zIndex: i }}>
                  <div style={{ fontFamily: BEB, fontSize: 58, lineHeight: 1 }}>{c.lbl}</div>
                  <div style={{ textAlign: "right" }}>
                    <div style={{ fontWeight: 800, fontSize: 28, color: C.coral }}>interest {inr(c.paid)}</div>
                    <div style={{ fontWeight: 600, fontSize: 22, color: C.sub }}>still owe {inr(c.owe)}</div>
                  </div>
                </div>
              );
            })}
            {/* counter panel */}
            <div style={{ position: "absolute", left: 250, top: 975, width: 730, height: 400, opacity: p(t, K.saalon - 0.2, 0.5), transform: `translateY(${(1 - p(t, K.saalon - 0.2, 0.5)) * 60}px) scale(${lockS})`, ...glassDark(36), background: "linear-gradient(165deg, rgba(239,68,68,0.20), rgba(120,20,30,0.16))", border: `2px solid rgba(239,68,68,0.6)`, fontFamily: SANS, color: C.white, padding: "30px 40px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                <div style={{ fontWeight: 800, fontSize: 24, letterSpacing: "0.12em", color: C.sub }}>ORIGINAL BILL</div>
                <div style={{ fontFamily: BEB, fontSize: 64, color: C.white }}>₹50,000</div>
              </div>
              <div style={{ height: 1, background: "rgba(255,255,255,0.16)", margin: "10px 0 14px" }} />
              <div style={{ fontWeight: 800, fontSize: 24, letterSpacing: "0.12em", color: C.coral }}>INTEREST + GST PAID IN 3 YEARS</div>
              <div style={{ marginTop: 8 }}>
                <Odometer v={v} size={150} col={t > K.doge + 0.1 ? C.coral : C.white} />
              </div>
              <div style={{ marginTop: 6, fontWeight: 600, fontSize: 20, color: "rgba(245,247,255,0.45)" }}>Example: 5% min due · 3.5%/mo + 18% GST · still owe ₹32,172</div>
            </div>
          </AbsoluteFill>
        </AbsoluteFill>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: `rgba(3,6,20,${0.5 * deep})` }} />
      {t > K.whisper && (
        <AbsoluteFill style={{ opacity: lockIn * (1 - out), transform: `scale(${drift})`, transformOrigin: "540px 930px" }}>
          <div style={{ position: "absolute", left: 415, top: 560, transform: "scale(0.84)", transformOrigin: "125px 0", filter: `drop-shadow(0 0 ${40 * vlock}px rgba(245,185,66,0.45))` }}>
            <Vault lock={vlock} t={t} />
          </div>
          <div style={{ position: "absolute", top: 900, width: 1080, textAlign: "center", fontFamily: SANS, fontWeight: 800, color: C.white, letterSpacing: "-0.03em" }}>
            <div style={{ fontSize: 72, opacity: p(t, w("whisper", 2), 0.6) }}>Not relief.</div>
            <div style={{ fontSize: 60, marginTop: 14, color: C.gold, opacity: p(t, w("whisper", 5), 0.6) }}>Bank's biggest</div>
            <div style={{ fontSize: 60, color: C.gold, opacity: p(t, w("whisper", 9), 0.6) }}>profit trap.</div>
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

/* ===================================================================== SCENE 7 — OUTRO & CTA */
const SceneOutro: React.FC<{ t: number }> = ({ t }) => {
  const wipe = p(t, WIPE, 0.7, INOUT);
  const words = [
    ["ALWAYS", K.always, C.ink],
    ["PAY", K.pay, C.ink],
    ["TOTAL DUE", K.tdue, "#0E9F8E"],
  ] as const;
  const chk = p(t, K.bharo, 0.5);
  const wordsOut = p(t, K.cta - 0.1, 0.45, INOUT);
  const card = sp(t, K.cta + 0.2, { damping: 15 });
  const bx = 540;
  const by = 1105;
  const cu = p(t, K.follow - 0.9, 0.8);
  const cx = lerp(980, bx + 40, cu);
  const cy = lerp(1440, by + 10, cu);
  const press = Math.sin(p(t, K.follow, 0.22) * Math.PI);
  const done = t > K.follow + 0.08;
  const fol = sp(t, K.follow + 0.08, { damping: 10 });
  const r = rack(t, [[K.handle - 0.05, 99]]);
  const lock = sp(t, K.handle + 0.05, { damping: 13 });
  const bob = Math.sin(t * 1.6) * 8;
  return (
    <AbsoluteFill style={{ clipPath: `inset(${(1 - wipe) * 100}% 0 0 0)` }}>
      <LightMesh t={t} />
      <AbsoluteFill style={{ ...focusStyle(r, 22, 0.75) }}>
        {wordsOut < 1 && (
          <div style={{ position: "absolute", top: 540, width: 1080, display: "flex", flexDirection: "column", alignItems: "center", fontFamily: BEB, fontSize: 250, lineHeight: 0.92, opacity: 1 - wordsOut, transform: `translateY(${-wordsOut * 80}px)` }}>
            {words.map(([wd, at, col]) => {
              const u = p(t, at, 0.45);
              return (
                <div key={wd} style={{ overflow: "hidden", height: 240 }}>
                  <div style={{ transform: `translateY(${(1 - u) * 110}%)`, color: col, textShadow: wd === "TOTAL DUE" ? `0 0 ${40 * chk}px rgba(45,212,191,0.6)` : undefined }}>{wd}</div>
                </div>
              );
            })}
            <div style={{ marginTop: 10, transform: `scale(${sp(t, K.bharo, { damping: 10 })})` }}>
              <Check size={120} u={chk} />
            </div>
          </div>
        )}
        {t > K.cta && (
          <AbsoluteFill style={{ perspective: 1200 }}>
            <div style={{ position: "absolute", left: 130, top: 540 + bob, width: 820, height: 680, transform: `translateY(${(1 - card) * 300}px) rotateX(10deg) rotateY(-8deg)`, opacity: Math.min(1, card * 1.5), ...glassLight(48), fontFamily: SANS, padding: 50, display: "flex", flexDirection: "column", alignItems: "center" }}>
              <div style={{ width: 190, height: 190, borderRadius: 95, background: `linear-gradient(140deg, ${C.blue}, ${C.navy})`, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 20px 50px rgba(26,75,255,0.45), inset 0 3px 0 rgba(255,255,255,0.35)", border: "6px solid #fff" }}>
                <span style={{ fontFamily: BEB, fontSize: 130, color: "#fff", lineHeight: 1, marginTop: 10 }}>N</span>
              </div>
              <div style={{ marginTop: 26, fontWeight: 800, fontSize: 58, color: C.ink, letterSpacing: "-0.03em" }}>@niks.finance</div>
              <div style={{ marginTop: 6, fontWeight: 600, fontSize: 30, color: C.inkSub }}>Smart Finance · Zero Traps</div>
              <div style={{ display: "flex", gap: 12, marginTop: 24 }}>
                {["CARDS", "EMI", "LOANS", "TAX"].map((x) => (
                  <div key={x} style={{ padding: "8px 18px", borderRadius: 999, background: "rgba(26,75,255,0.1)", color: C.blue, fontWeight: 800, fontSize: 22 }}>
                    {x}
                  </div>
                ))}
              </div>
              <div
                style={{
                  position: "absolute",
                  left: 130,
                  top: 520,
                  width: 560,
                  height: 110,
                  borderRadius: 55,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontWeight: 800,
                  fontSize: 42,
                  transform: `scale(${(1 - 0.06 * press) * (done ? 0.9 + 0.1 * fol : 1)})`,
                  background: done ? "linear-gradient(140deg,#14C3AE,#0E8F80)" : `linear-gradient(140deg, ${C.blue}, ${C.navy})`,
                  color: "#fff",
                  boxShadow: done ? "0 20px 50px rgba(45,212,191,0.45)" : "0 20px 50px rgba(26,75,255,0.45)",
                }}
              >
                {done ? "Following ✓" : "Follow"}
              </div>
            </div>
          </AbsoluteFill>
        )}
        <Cursor x={cx} y={cy} press={press} op={Math.min(p(t, K.follow - 0.9, 0.2), 1 - p(t, K.handle - 0.2, 0.3))} />
        <Ripple x={cx + 8} y={cy + 6} t={t} at={K.follow} col={C.emerald} />
      </AbsoluteFill>
      {t > K.handle && (
        <div style={{ position: "absolute", left: 540, top: 800, transform: `translate(-50%,0) scale(${lock})`, opacity: Math.min(1, lock * 1.5), padding: "36px 56px", ...glassLight(44), background: "rgba(255,255,255,0.88)", textAlign: "center", fontFamily: SANS, whiteSpace: "nowrap" }}>
          <div style={{ fontWeight: 800, fontSize: 84, color: C.ink, letterSpacing: "-0.035em", lineHeight: 1 }}>@niks.finance</div>
          <div style={{ marginTop: 14, fontWeight: 700, fontSize: 34, color: C.blue }}>Smart Finance · Zero Traps</div>
        </div>
      )}
    </AbsoluteFill>
  );
};

/* ===================================================================== FILM GRAIN (2%) */
const Grain: React.FC<{ f: number }> = ({ f }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: 0.02, mixBlendMode: "overlay", pointerEvents: "none" }}>
    <filter id="grainM">
      <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={Math.floor(f / 3) % 9} />
    </filter>
    <rect width={1080} height={1920} filter="url(#grainM)" />
  </svg>
);

/* ===================================================================== THE REEL */
const SCENES: [number, number, React.FC<{ t: number }>][] = [
  [0, K.spend + 0.15, SceneHook],
  [K.spend - 0.12, K.late + 0.1, SceneStatement],
  [K.late - 0.35, K.trap1 + 0.05, SceneFlip],
  [K.trap1 - 0.2, K.trap2 + 0.3, SceneTrap1],
  [K.trap2 - 0.15, K.years + 0.25, SceneTrap2],
  [K.years - 0.15, WIPE + 0.8, SceneSnowball],
  [WIPE, 999, SceneOutro],
];

const SFX: [number, string, number, number?][] = [
  [0.02, "whoosh", 0.4],
  [K.minBtn - 0.1, "chime", 0.4],
  [K.nahi, "buzz", 0.35],
  [K.karz, "stamp", 0.45],
  [K.phas, "impact", 0.65],
  [K.phas, "lowhit", 0.5],
  [K.spend - 0.5, "whoosh2", 0.45],
  [K.r50 - 0.1, "cash", 0.4],
  [K.bill + 0.1, "whoosh", 0.3],
  [K.min, "tick", 0.45],
  [K.min + 0.25, "tick", 0.35],
  [K.min2500, "pop", 0.45],
  [K.click, "click", 0.6],
  [K.click + 0.12, "ding", 0.5],
  [K.late + 0.55, "stamp", 0.45],
  [K.game - 0.1, "scratch", 0.45],
  [K.game, "whoosh2", 0.45],
  [K.game + 0.25, "subdrop", 0.45],
  [K.doW, "pop", 0.45],
  [K.doW + 0.18, "pop", 0.45],
  [K.trap1 - 0.1, "whoosh", 0.35],
  [K.unpaid, "counter", 0.3, 0.9],
  [K.rate - 0.1, "riser", 0.35],
  [K.p42, "alarm", 0.4],
  [K.p42, "impact", 0.45],
  [K.g18, "stamp", 0.55],
  [K.g18, "thump", 0.5],
  [K.trap2 - 0.1, "whoosh2", 0.4],
  [K.khatam, "glass", 0.45],
  [K.khatam + 0.05, "counter", 0.3, 0.75],
  [K.c100 - 0.05, "ding", 0.45],
  [K.c100 + 0.35, "buzz", 0.4],
  [K.day1, "pop", 0.45],
  [K.years - 0.1, "whoosh", 0.4],
  [w("years", 2), "whoosh2", 0.3],
  [w("years", 4), "whoosh2", 0.3],
  [w("years", 6), "whoosh2", 0.3],
  [w("years", 8), "whoosh2", 0.3],
  [K.hazaar - 0.6, "counter", 0.35, K.doge - K.hazaar + 0.7],
  [K.doge + 0.1, "thump", 0.6],
  [K.whisper - 0.05, "subdrop", 0.7],
  [K.whisper + 0.5, "key", 0.45],
  [WIPE, "whoosh", 0.45],
  [WIPE + 0.1, "swell", 0.35],
  [K.always, "pop", 0.45],
  [K.pay, "pop", 0.45],
  [K.tdue, "pop", 0.5],
  [K.bharo, "ding", 0.45],
  [K.cta - 0.05, "whoosh2", 0.4],
  [K.follow, "click", 0.6],
  [K.handle, "bell", 0.5],
];

export const MinDueReel: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  return (
    <AbsoluteFill style={{ background: C.mist }}>
      {SCENES.filter(([a, b]) => t >= a && t < b).map(([a, b, S], i) => (
        <AbsoluteFill key={a} style={{ opacity: i === 0 ? 1 : win(t, a, b, 0.3, 0.01) }}>
          <S t={t} />
        </AbsoluteFill>
      ))}
      <TopZone t={t} />
      <Captions t={t} />
      <Progress t={t} />
      <Grain f={f} />
      <Audio src={staticFile("min-due/vo-full.wav")} />
      <Audio
        src={staticFile("min-due/music.wav")}
        volume={(fr) => {
          const s = fr / FPS;
          const dip = s > K.whisper - 0.1 && s < K.total - 0.1 ? 0.25 : 1;
          return 0.12 * dip * interpolate(s, [0, 0.6, T.duration, MIN_DUE_SEC], [0, 1, 1, 0], clamp);
        }}
      />
      {SFX.map(([at, src, vol, dur], k) => (
        <Sequence key={k} from={Math.max(0, Math.round(at * FPS))} durationInFrames={Math.round((dur ?? 2.5) * FPS)}>
          <Audio src={staticFile(`sfx-earshot/${src}.wav`)} volume={vol} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
