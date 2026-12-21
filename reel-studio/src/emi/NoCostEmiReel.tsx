import React from "react";
import { Audio } from "@remotion/media";
import { loadFont } from "@remotion/fonts";
import { AbsoluteFill, Easing, interpolate, Sequence, spring, staticFile, useCurrentFrame } from "remotion";
import tl from "../timelines/no-cost-emi.json";

/*
 * "No-Cost EMI ka asli sach" — @niks.finance (9:16, 1080x1920, 60 fps, cut to the Viraj v3 voiceover)
 *
 * STRICT SAFE ZONES (screen px)
 *   TOP     140–380   step pill + headline only
 *   STAGE   400–1480  3D cards / store scene / statement (scene artwork is masked to this band)
 *   BOTTOM  1520–1760 Hinglish captions, 2–3 words per pop
 *
 * DUAL MODE: light mesh (hook, store, flip-front, outro) / obsidian glass (trap breakdown, total damage).
 * RACK FOCUS: whenever a callout pill or fee badge enters, the layer behind it goes to
 *   blur(20px) brightness(0.55) scale(0.94) over 0.25 s (rack()).
 * EASING: no linear motion. Camera + reveals: cubic-bezier(0.16,1,0.3,1); badge pops: (0.34,1.56,0.64,1);
 *   springs: { damping: 14, stiffness: 160, mass: 0.9 }.
 * NUMBERS are an illustrative example (₹60,000 phone, ₹4,000 cash offer, 6-month EMI), labelled on screen.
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
export const EMI_SEC = Math.ceil((T.duration + 1.7) * 10) / 10;

export const SANS = "PJS, PJSX, Inter, 'DejaVu Sans', sans-serif";
export const BEB = "BEB, BEBX, PJSX, sans-serif";
export const C = {
  gold: "#F5B942",
  emerald: "#2DD4BF",
  coral: "#F87171",
  blue: "#1A4BFF",
  navy: "#002699",
  ink: "#0A1230",
  inkSub: "rgba(10,18,48,0.6)",
  white: "#F5F7FF",
  sub: "rgba(245,247,255,0.62)",
  obsidian: "#030614",
  cream: "#FAF7F0",
  mist: "#EAF1FF",
};
const E = Easing.bezier(0.16, 1, 0.3, 1); // camera pulls + reveals
const POPE = Easing.bezier(0.34, 1.56, 0.64, 1); // badge pops
const INOUT = Easing.bezier(0.65, 0, 0.35, 1);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const p = (t: number, a: number, d = 0.5, e = E) => interpolate(t, [a, a + d], [0, 1], { ...clamp, easing: e });
const sp = (t: number, a: number, cfg: Partial<{ damping: number; stiffness: number; mass: number }> = {}) =>
  t < a ? 0 : spring({ frame: (t - a) * FPS, fps: FPS, config: { damping: 14, stiffness: 160, mass: 0.9, ...cfg } });
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const win = (t: number, a: number, b: number, fi = 0.3, fo = 0.3) => Math.min(p(t, a, fi), 1 - p(t, b - fo, fo, INOUT));
const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
/** rack-focus amount 0..1 for a list of [enter, leave] windows (0.25 s in, 0.35 s out) */
const rack = (t: number, wins: [number, number][]) => Math.max(0, ...wins.map(([a, b]) => Math.min(p(t, a, 0.25), 1 - p(t, b, 0.35, INOUT))));
const focusStyle = (r: number, blur = 20, bright = 0.55): React.CSSProperties =>
  r < 0.005 ? {} : { filter: `blur(${blur * r}px) brightness(${1 - (1 - bright) * r})`, transform: `scale(${1 - 0.06 * r})`, transformOrigin: "540px 940px" };

/* ---- key moments (all from the voice) */
const K = {
  stamp: w("hook1", 10),
  timer: w("hook2", 2),
  store: st("friend"),
  price: w("friend", 4),
  pitch: st("pitch1"),
  bubble: w("pitch2", 0),
  zero: w("pitch2", 6),
  extra: w("pitch2", 12),
  sarc: st("sarc"),
  flip: w("truth", 0),
  trap1: st("trap1"),
  disc: w("trap1", 11),
  strike: w("trap1", 15),
  you56: w("trap1", 16),
  toggle: w("gone", 1),
  gone: w("gone", 4),
  trap2: st("trap2"),
  row1: w("trap2", 3),
  row2: w("trap2", 7),
  brand: st("brand"),
  ghata: w("brand", 8),
  gst: st("gst"),
  gst18: w("gst", 6),
  fee: w("gst", 11),
  seedha: w("gst", 13),
  jeb: w("gst", 15),
  free: st("free"),
  freeW: w("free", 6),
  hazaar: w("paid", 3),
  diye: w("paid", 8),
  bank: w("bank", 0),
  next: st("next"),
  check: w("next", 8),
  the: w("next", 9),
  math: w("next", 10),
  cta: st("cta"),
  follow: w("cta", 11),
  handle: w("cta", 13),
};
const FLIP_MID = K.flip + 0.35;
const WIPE = K.next - 0.15;
const isDark = (t: number) => t >= FLIP_MID && t < WIPE + 0.3;

/* ===================================================================== BACKGROUNDS */
export const LightMesh: React.FC<{ t: number; base?: string }> = ({ t, base = C.mist }) => (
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

const DarkBG: React.FC<{ t: number; beams?: boolean }> = ({ t, beams }) => (
  <AbsoluteFill style={{ background: C.obsidian, overflow: "hidden" }}>
    <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse 70% 45% at 50% 48%, rgba(20,75,255,0.28), rgba(20,75,255,0) 70%)" }} />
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
        const y = 1920 - (((t * (90 + i * 17) + i * 400) % 2600) as number);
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
              background: `linear-gradient(to top, rgba(0,0,0,0), ${i % 2 ? "rgba(248,113,113,0.38)" : "rgba(26,75,255,0.42)"}, rgba(0,0,0,0))`,
              filter: "blur(14px)",
            }}
          />
        );
      })}
    <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)" }} />
  </AbsoluteFill>
);

/** scene artwork lives only in the stage band; soft edges so it never reads as a hard crop */
const stageMask: React.CSSProperties = {
  maskImage: "linear-gradient(to bottom, transparent 380px, black 440px, black 1440px, transparent 1500px)",
  WebkitMaskImage: "linear-gradient(to bottom, transparent 380px, black 440px, black 1440px, transparent 1500px)",
};

export const glassDark = (r = 36): React.CSSProperties => ({
  background: "linear-gradient(160deg, rgba(255,255,255,0.14), rgba(255,255,255,0.06))",
  backdropFilter: "blur(20px)",
  border: "1px solid rgba(255,255,255,0.18)",
  borderRadius: r,
  boxShadow: "0 40px 90px rgba(0,0,0,0.55), inset 0 1px 0 rgba(255,255,255,0.25)",
});
export const glassLight = (r = 36): React.CSSProperties => ({
  background: "linear-gradient(160deg, rgba(255,255,255,0.78), rgba(255,255,255,0.42))",
  backdropFilter: "blur(20px)",
  border: "1.5px solid rgba(255,255,255,0.9)",
  borderRadius: r,
  boxShadow: "0 40px 90px rgba(0,38,153,0.22), inset 0 1px 0 rgba(255,255,255,1)",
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

/* ===================================================================== TOP ZONE (pill + headline only) */
type Top = { a: number; b: number; pill: string; dot: string; l1: string; l2?: string; c2?: string; dark: boolean };
const TOPS: Top[] = [
  { a: 0.05, b: K.timer - 0.25, pill: "MONEY MYTH", dot: C.coral, l1: "NO-COST EMI", l2: "= MYTH", c2: C.coral, dark: false },
  { a: K.timer - 0.05, b: K.store + 0.1, pill: "MONEY MYTH", dot: C.coral, l1: "THE REAL GAME", l2: "IN 50 SECONDS", c2: C.blue, dark: false },
  { a: K.store + 0.25, b: K.bubble - 0.2, pill: "THE STORY · LAST WEEK", dot: C.blue, l1: "A ₹60,000", l2: "NEW PHONE", c2: C.blue, dark: false },
  { a: K.bubble, b: K.sarc - 0.1, pill: "THE PITCH", dot: C.gold, l1: "“0% EMI LE LO,", l2: "₹0 EXTRA!”", c2: C.blue, dark: false },
  { a: K.sarc + 0.1, b: K.flip + 0.1, pill: "THE DEAL", dot: C.gold, l1: "SOUNDS AMAZING,", l2: "NA?", c2: C.blue, dark: false },
  { a: FLIP_MID + 0.3, b: K.trap1 - 0.05, pill: "THE TRUTH", dot: C.gold, l1: "THE REAL", l2: "MATH", c2: C.gold, dark: true },
  { a: K.trap1 + 0.1, b: K.gone - 0.15, pill: "TRAP 01 · HIDDEN COST", dot: C.coral, l1: "FULL CASH", l2: "vs NO-COST EMI", c2: C.gold, dark: true },
  { a: K.gone, b: K.trap2 - 0.05, pill: "TRAP 01 · HIDDEN COST", dot: C.coral, l1: "INSTANT DISCOUNT:", l2: "GONE", c2: C.coral, dark: true },
  { a: K.trap2 + 0.1, b: K.brand - 0.1, pill: "TRAP 02 · BANK BILLING", dot: C.coral, l1: "THE BANK CHARGES", l2: "FULL INTEREST", c2: C.gold, dark: true },
  { a: K.brand + 0.05, b: K.gst18 - 0.15, pill: "TRAP 02 · BANK BILLING", dot: C.coral, l1: "THE BRAND PAYS IT", l2: "UPFRONT…", c2: C.emerald, dark: true },
  { a: K.gst18, b: K.fee - 0.15, pill: "TRAP 02 · BANK BILLING", dot: C.coral, l1: "+18% GST", l2: "ON INTEREST", c2: C.coral, dark: true },
  { a: K.fee, b: K.free - 0.05, pill: "TRAP 02 · BANK BILLING", dot: C.coral, l1: "+ PROCESSING FEE", l2: "FROM YOUR POCKET", c2: C.coral, dark: true },
  { a: K.free + 0.1, b: K.hazaar - 0.15, pill: "THE TOTAL DAMAGE", dot: C.coral, l1: "THE “FREE”", l2: "DEAL?", c2: C.gold, dark: true },
  { a: K.hazaar, b: K.bank - 0.1, pill: "THE TOTAL DAMAGE", dot: C.coral, l1: "₹4,712", l2: "EXTRA PAID", c2: C.coral, dark: true },
  { a: K.bank + 0.05, b: WIPE, pill: "REMEMBER", dot: C.gold, l1: "", dark: true },
  { a: WIPE + 0.35, b: K.check - 0.15, pill: "NEXT TIME", dot: C.blue, l1: "SEE A “0% EMI”", l2: "BOARD?", c2: C.blue, dark: false },
  { a: K.check, b: K.cta - 0.1, pill: "NEXT TIME", dot: C.blue, l1: "CHECK THE", l2: "REAL MATH", c2: C.blue, dark: false },
  { a: K.cta + 0.05, b: 999, pill: "SMART MONEY · ZERO TRAPS", dot: C.blue, l1: "FOLLOW", l2: "@niks.finance", c2: C.blue, dark: false },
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

/* ===================================================================== CAPTIONS (bottom zone, 2–3 words per pop) */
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
    <div style={{ position: "absolute", left: 40, width: 1000, top: 1520, height: 240, display: "flex", alignItems: "center", justifyContent: "center" }}>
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

/* ===================================================================== SCENE 1 — HOOK (light mesh) */
export const PhoneMock: React.FC<{ w: number; h: number; dark?: boolean }> = ({ w: W, h: H }) => (
  <div style={{ width: W, height: H, borderRadius: W * 0.16, background: "linear-gradient(150deg,#2A3350,#0B1022)", padding: W * 0.035, boxShadow: "0 50px 100px rgba(0,38,153,0.35), inset 0 2px 0 rgba(255,255,255,0.3)" }}>
    <div style={{ width: "100%", height: "100%", borderRadius: W * 0.13, background: "linear-gradient(165deg,#3D6BFF 0%,#1A2E8A 55%,#0A1230 100%)", position: "relative", overflow: "hidden" }}>
      <div style={{ position: "absolute", top: H * 0.025, left: "50%", width: W * 0.3, height: W * 0.08, marginLeft: -W * 0.15, borderRadius: 99, background: "#05081A" }} />
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(115deg, rgba(255,255,255,0.28) 0%, rgba(255,255,255,0) 38%)" }} />
      <div style={{ position: "absolute", bottom: H * 0.1, left: 0, right: 0, textAlign: "center", fontFamily: SANS, fontWeight: 700, fontSize: W * 0.07, color: "rgba(255,255,255,0.7)" }}>₹60,000</div>
    </div>
  </div>
);

/** the glass "0% NO-COST EMI" price tag (hook + outro) */
export const EmiTag: React.FC<{ t: number; crack?: number; slash?: number }> = ({ t, crack = 0, slash = 0 }) => (
  <div style={{ position: "relative", width: 640, height: 330, transform: `rotateX(${8 + Math.sin(t * 1.3) * 4}deg) rotateY(${-10 + Math.sin(t * 0.9) * 6}deg) rotateZ(-4deg)`, transformStyle: "preserve-3d" }}>
    <div style={{ position: "absolute", inset: 0, ...glassLight(48), background: "linear-gradient(150deg, rgba(255,255,255,0.85), rgba(214,226,255,0.55))", overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 40, top: "50%", width: 46, height: 46, marginTop: -23, borderRadius: 23, background: C.mist, boxShadow: "inset 0 4px 10px rgba(0,38,153,0.25)" }} />
      <div style={{ position: "absolute", left: 120, top: 34, fontFamily: BEB, fontSize: 210, lineHeight: 1, color: C.blue, letterSpacing: "-0.01em" }}>0%</div>
      <div style={{ position: "absolute", left: 360, top: 92, fontFamily: SANS, fontWeight: 800, fontSize: 46, lineHeight: 1.02, color: C.ink, letterSpacing: "-0.03em" }}>
        NO-COST
        <br />
        EMI
      </div>
      <div style={{ position: "absolute", left: 360, top: 210, fontFamily: SANS, fontWeight: 600, fontSize: 24, color: C.inkSub }}>₹0 extra*</div>
      <div style={{ position: "absolute", inset: 0, background: `linear-gradient(105deg, rgba(255,255,255,0) ${((t * 22) % 160) - 40}%, rgba(255,255,255,0.7) ${((t * 22) % 160) - 30}%, rgba(255,255,255,0) ${((t * 22) % 160) - 20}%)` }} />
      {crack > 0 && (
        <svg width={640} height={330} style={{ position: "absolute", inset: 0 }}>
          {[
            "M300 160 L230 60 L210 0",
            "M300 160 L420 90 L520 70 L640 30",
            "M300 160 L200 230 L120 330",
            "M300 160 L380 260 L400 330",
            "M300 160 L160 150 L0 170",
            "M230 60 L180 90",
            "M420 90 L440 30",
            "M200 230 L150 200",
          ].map((d, i) => (
            <path key={i} d={d} fill="none" stroke="rgba(10,18,48,0.55)" strokeWidth={2.4} strokeDasharray={600} strokeDashoffset={600 * (1 - crack)} />
          ))}
        </svg>
      )}
    </div>
    {slash > 0 && <div style={{ position: "absolute", left: 90, top: 158, width: 300 * slash, height: 16, borderRadius: 8, background: C.coral, transform: "rotate(-18deg)", transformOrigin: "0 50%", boxShadow: `0 0 26px ${C.coral}` }} />}
  </div>
);

const Stamp: React.FC<{ t: number; at: number; text: string; x: number; y: number; rot?: number; col?: string }> = ({ t, at, text, x, y, rot = -12, col = C.coral }) => {
  if (t < at) return null;
  const u = p(t, at, 0.22, Easing.bezier(0.5, 0, 0.75, 0));
  const s = lerp(2.4, 1, u) + 0.06 * Math.sin(p(t, at + 0.22, 0.3) * Math.PI);
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${s})`, opacity: Math.min(1, u * 2), padding: "8px 34px", border: `9px solid ${col}`, borderRadius: 22, fontFamily: BEB, fontSize: 150, lineHeight: 1, color: col, letterSpacing: "0.04em", boxShadow: `0 20px 50px rgba(248,113,113,0.45), inset 0 0 30px rgba(248,113,113,0.18)`, background: "rgba(255,255,255,0.94)" }}>
      {text}
    </div>
  );
};

const TimerPill: React.FC<{ t: number }> = ({ t }) => {
  const u = sp(t, K.timer);
  if (t < K.timer) return null;
  const prog = p(t, K.timer, 2.6, Easing.linear);
  const R = 22;
  return (
    <div style={{ position: "absolute", left: 790, top: 450, transform: `scale(${u})`, transformOrigin: "100% 0%", height: 76, padding: "0 26px 0 14px", borderRadius: 999, display: "flex", alignItems: "center", gap: 14, ...glassLight(999), fontFamily: SANS, fontWeight: 800, fontSize: 30, color: C.ink }}>
      <svg width={54} height={54}>
        <circle cx={27} cy={27} r={R} fill="none" stroke="rgba(26,75,255,0.15)" strokeWidth={6} />
        <circle cx={27} cy={27} r={R} fill="none" stroke={C.blue} strokeWidth={6} strokeLinecap="round" strokeDasharray={2 * Math.PI * R} strokeDashoffset={2 * Math.PI * R * prog} transform="rotate(-90 27 27)" />
      </svg>
      50 SEC
    </div>
  );
};

const SceneHook: React.FC<{ t: number }> = ({ t }) => {
  const push = p(t, K.store - 0.55, 0.65, Easing.bezier(0.7, 0, 0.84, 0));
  const r = rack(t, [[K.stamp, K.stamp + 1.6]]);
  const shake = t > K.stamp + 0.2 && t < K.stamp + 0.55 ? Math.sin(t * 120) * 10 * (1 - p(t, K.stamp + 0.2, 0.35)) : 0;
  const tagIn = sp(t, 0.15, { damping: 16 });
  const phoneIn = p(t, 0.4, 1.2);
  return (
    <AbsoluteFill style={{ transform: `scale(${1 + push * 2.2})`, transformOrigin: "540px 1000px", filter: push > 0.02 ? `blur(${push * 14}px)` : undefined }}>
      <LightMesh t={t} />
      <AbsoluteFill style={{ ...stageMask, transform: `translateX(${shake}px)` }}>
        <AbsoluteFill style={focusStyle(r, 20, 0.78)}>
          <div style={{ position: "absolute", left: 360, top: 470 + (1 - phoneIn) * 120, opacity: phoneIn, transform: `perspective(1200px) rotateY(${18 + Math.sin(t) * 3}deg) rotateX(6deg) rotateZ(6deg)` }}>
            <PhoneMock w={360} h={740} />
          </div>
          {[0, 1, 2, 3, 4].map((i) => (
            <div key={i} style={{ position: "absolute", left: 120 + rnd(i) * 840, top: 520 + rnd(i + 9) * 860 + Math.sin(t * 0.8 + i) * 24, width: 16 + rnd(i + 3) * 26, height: 16 + rnd(i + 3) * 26, borderRadius: "50%", background: "rgba(255,255,255,0.8)", boxShadow: "0 0 30px rgba(26,75,255,0.5)", opacity: phoneIn * 0.8 }} />
          ))}
        </AbsoluteFill>
        <div style={{ position: "absolute", left: 220, top: 930 + (1 - tagIn) * 260, opacity: Math.min(1, tagIn * 1.5), perspective: 1200 }}>
          <EmiTag t={t} crack={p(t, K.stamp + 0.15, 0.4)} slash={p(t, K.stamp + 0.3, 0.3)} />
        </div>
        <Stamp t={t} at={K.stamp} text="FAKE" x={560} y={1080} />
      </AbsoluteFill>
      <TimerPill t={t} />
    </AbsoluteFill>
  );
};

/* ===================================================================== SCENE 2 — THE STORE PITCH (warm cream, 2.5D) */
type Cam = { s: number; fx: number; fy: number; blur: number };
const camAt = (t: number, keys: [number, number, number, number, number][]): Cam => {
  let k = 0;
  while (k < keys.length - 2 && t >= keys[k + 1][0]) k++;
  const [a, b] = [keys[k], keys[k + 1]];
  const u = interpolate(t, [a[0], b[0]], [0, 1], { ...clamp, easing: E });
  return { s: lerp(a[1], b[1], u), fx: lerp(a[2], b[2], u), fy: lerp(a[3], b[3], u), blur: lerp(a[4], b[4], u) };
};
const tf = (c: Cam, depth: number) => {
  const s = 1 + (c.s - 1) * depth;
  return `translate(${540 - c.fx * s} ${940 - c.fy * s}) scale(${s})`;
};
const toScreen = (c: Cam, x: number, y: number, depth = 1) => {
  const s = 1 + (c.s - 1) * depth;
  return [540 - c.fx * s + x * s, 940 - c.fy * s + y * s];
};

const StoreBack: React.FC<{ t: number }> = ({ t }) => {
  const phones = ["#1C1F2A", "#C9D2E3", "#E9C7B5", "#2B4C7E", "#F1F1F1", "#3B3F4C", "#B7C9A8", "#E3D9F7"];
  return (
    <g>
      <rect x={-300} y={300} width={1680} height={1300} fill="url(#wallG)" />
      <rect x={-300} y={300} width={1680} height={120} fill="#E4CBA8" />
      {[140, 400, 680, 940].map((x, i) => (
        <g key={i}>
          <ellipse cx={x} cy={420} rx={60} ry={16} fill="#FFF6E0" />
          <ellipse cx={x} cy={470} rx={190} ry={120} fill="url(#spotG)" opacity={0.7 + 0.1 * Math.sin(t * 2 + i)} />
        </g>
      ))}
      {[600, 760, 920].map((y, r) => (
        <g key={r}>
          {phones.map((col, i) => {
            const x = 70 + i * 122 + (r % 2) * 40;
            return (
              <g key={i}>
                <rect x={x} y={y - 104} width={54} height={100} rx={11} fill={col} />
                <rect x={x + 5} y={y - 99} width={44} height={90} rx={8} fill={i % 3 === 0 ? "url(#scrG)" : "rgba(10,18,48,0.85)"} />
              </g>
            );
          })}
          <rect x={30} y={y} width={1020} height={12} rx={4} fill="rgba(255,255,255,0.85)" />
          <rect x={30} y={y + 12} width={1020} height={26} fill="url(#ledG)" opacity={0.55} />
        </g>
      ))}
      <g transform="translate(830 1000)">
        <rect width={190} height={110} rx={14} fill={C.blue} />
        <text x={95} y={48} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={30} fill="#fff">
          EMI
        </text>
        <text x={95} y={84} textAnchor="middle" fontFamily={SANS} fontWeight={700} fontSize={22} fill="rgba(255,255,255,0.8)">
          AVAILABLE
        </text>
      </g>
      <g transform="translate(60 1000)">
        <rect width={170} height={110} rx={14} fill={C.coral} />
        <text x={85} y={72} textAnchor="middle" fontFamily={BEB} fontSize={64} fill="#fff">
          SALE
        </text>
      </g>
    </g>
  );
};

const Shopkeeper: React.FC<{ t: number; talk: boolean; smile: number }> = ({ t, talk, smile }) => {
  const blink = [2.2, 5.6, 8.1, 11.3].some((b) => Math.abs(((t - 10) % 12) - b) < 0.07) ? 0.1 : 1;
  const mouth = talk ? 10 + Math.abs(Math.sin(t * 15)) * 12 : 6;
  const bob = Math.sin(t * 2.1) * 3;
  return (
    <g transform={`translate(0 ${bob})`}>
      {/* torso */}
      <path d="M400 1180 C405 1040 440 985 540 975 C640 985 675 1040 680 1180 Z" fill="url(#shirtG)" />
      <path d="M505 978 L540 1030 L575 978 Z" fill="#E9EEF9" />
      <path d="M498 978 L520 1020 L540 1000 L560 1020 L582 978" fill="none" stroke="#2550B8" strokeWidth={6} strokeLinejoin="round" />
      <rect x={430} y={1060} width={76} height={34} rx={6} fill="#fff" />
      <text x={468} y={1084} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={18} fill={C.blue}>
        STAFF
      </text>
      {/* arm resting on the box */}
      <path d="M650 1010 C700 1030 720 1070 712 1110" fill="none" stroke="url(#shirtG)" strokeWidth={46} strokeLinecap="round" />
      <circle cx={712} cy={1112} r={24} fill="#C98B5E" />
      {/* neck + head */}
      <rect x={515} y={925} width={50} height={60} rx={18} fill="#B87A4F" />
      <ellipse cx={460} cy={865} rx={14} ry={22} fill="#C08155" />
      <ellipse cx={620} cy={865} rx={14} ry={22} fill="#C08155" />
      <ellipse cx={540} cy={860} rx={80} ry={88} fill="url(#skinG)" />
      <path d="M462 840 C455 770 505 748 545 750 C600 752 628 785 620 842 C610 805 585 795 545 798 C505 800 478 810 462 840 Z" fill="#1F1712" />
      <path d="M492 828 q16 -10 32 -2" stroke="#1F1712" strokeWidth={6} fill="none" strokeLinecap="round" />
      <path d="M558 826 q16 -8 32 2" stroke="#1F1712" strokeWidth={6} fill="none" strokeLinecap="round" />
      <ellipse cx={508} cy={852} rx={8} ry={9 * blink} fill="#1F1712" />
      <ellipse cx={574} cy={852} rx={8} ry={9 * blink} fill="#1F1712" />
      <circle cx={511} cy={849} r={2.5} fill="#fff" opacity={blink} />
      <circle cx={577} cy={849} r={2.5} fill="#fff" opacity={blink} />
      <path d="M540 858 q-8 22 4 26" stroke="#9E6440" strokeWidth={4} fill="none" strokeLinecap="round" />
      <path d="M505 898 C520 886 560 886 576 898 C560 893 520 893 505 898 Z" fill="#1F1712" stroke="#1F1712" strokeWidth={7} strokeLinejoin="round" />
      <path d={`M512 912 Q541 ${912 + mouth + smile * 8} 570 912`} fill={talk ? "#6B2A22" : "none"} stroke="#6B2A22" strokeWidth={5} strokeLinecap="round" />
      <ellipse cx={492} cy={890} rx={16} ry={9} fill="#E39A7A" opacity={0.35 * smile} />
      <ellipse cx={590} cy={890} rx={16} ry={9} fill="#E39A7A" opacity={0.35 * smile} />
    </g>
  );
};

const StoreMid: React.FC<{ t: number }> = ({ t }) => {
  const talk = (t > K.bubble - 0.05 && t < LN.pitch2.end) || (t > K.pitch && t < LN.pitch1.end);
  const smile = p(t, K.pitch, 0.6);
  const priceIn = sp(t, K.price);
  const gleam = p(t, K.zero, 0.9);
  return (
    <g>
      <Shopkeeper t={t} talk={talk} smile={smile} />
      {/* phone box on the counter */}
      <g>
        <rect x={640} y={1040} width={170} height={112} rx={12} fill="#FDFDFD" stroke="#E2E6F0" strokeWidth={3} />
        <rect x={700} y={1056} width={50} height={80} rx={9} fill="none" stroke="#B9C2D8" strokeWidth={4} />
        <circle cx={725} cy={1066} r={4} fill="#B9C2D8" />
      </g>
      <circle cx={712} cy={1112} r={24} fill="#C98B5E" />
      {/* ₹60,000 price card on a string */}
      <g transform={`translate(750 1040) rotate(${Math.sin(t * 2) * 3}) scale(${priceIn})`}>
        <line x1={0} y1={0} x2={10} y2={-40} stroke="#B0773F" strokeWidth={3} />
        <rect x={-80} y={-118} width={210} height={80} rx={18} fill="#fff" stroke={C.gold} strokeWidth={4} />
        <rect x={-80} y={-118} width={210} height={80} rx={18} fill="none" stroke={C.gold} strokeWidth={14} opacity={0.18} />
        <text x={25} y={-64} textAnchor="middle" fontFamily={BEB} fontSize={58} fill={C.ink}>
          ₹60,000
        </text>
      </g>
      {/* counter */}
      <rect x={40} y={1150} width={1000} height={30} rx={8} fill="url(#woodG)" />
      <rect x={60} y={1180} width={960} height={320} fill="url(#counterG)" />
      <path d="M60 1180 L360 1180 L240 1500 L60 1500 Z" fill="rgba(255,255,255,0.18)" />
      {[150, 330, 510, 690, 870].map((x, i) => (
        <g key={i}>
          <rect x={x} y={1300} width={110} height={56} rx={10} fill={["#1C1F2A", "#E9C7B5", "#2B4C7E", "#C9D2E3", "#3B3F4C"][i]} transform={`rotate(${-8 + i * 4} ${x + 55} 1328)`} />
        </g>
      ))}
      <rect x={60} y={1180} width={960} height={10} fill="rgba(255,214,150,0.6)" />
      {/* 0% acrylic sign */}
      <g transform="translate(230 1000)">
        <rect x={20} y={140} width={150} height={14} rx={4} fill="#C8D3EE" />
        <rect x={0} y={0} width={190} height={144} rx={18} fill="rgba(26,75,255,0.9)" />
        <rect x={0} y={0} width={190} height={144} rx={18} fill="url(#acrylG)" />
        <text x={95} y={94} textAnchor="middle" fontFamily={BEB} fontSize={96} fill="#fff">
          0%
        </text>
        <text x={95} y={126} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={20} fill="rgba(255,255,255,0.9)" letterSpacing={2}>
          NO-COST EMI
        </text>
        <clipPath id="acClip">
          <rect x={0} y={0} width={190} height={144} rx={18} />
        </clipPath>
        <rect x={-120 + gleam * 420} y={-20} width={50} height={200} fill="rgba(255,255,255,0.6)" transform="skewX(-20)" clipPath="url(#acClip)" opacity={gleam > 0 && gleam < 1 ? 1 : 0} />
        <rect x={-14} y={-14} width={218} height={172} rx={26} fill="none" stroke="#7FA2FF" strokeWidth={6} opacity={0.6 * Math.sin(gleam * Math.PI)} />
      </g>
    </g>
  );
};

const StoreFront: React.FC = () => (
  <g>
    <circle cx={180} cy={1390} r={92} fill="#2A1E18" />
    <path d="M30 1600 C40 1470 100 1440 180 1440 C260 1440 330 1470 340 1600 Z" fill="#4A5A78" />
  </g>
);

const SpeechBubble: React.FC<{ t: number; at: number; until: number; x: number; y: number; w: number; tail: [number, number] }> = ({ t, at, until, x, y, w: W, tail }) => {
  const u = sp(t, at, { damping: 12, stiffness: 200 });
  const o = 1 - p(t, until, 0.25);
  if (t < at || o <= 0) return null;
  const H = 150;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: o, overflow: "visible" }}>
      <defs>
        <filter id="bubSh" x="-20%" y="-30%" width="140%" height="180%">
          <feDropShadow dx={0} dy={16} stdDeviation={16} floodColor="#7A4A1E" floodOpacity={0.25} />
        </filter>
      </defs>
      <g transform={`translate(${x + W / 2} ${y + H}) scale(${u}) translate(${-(x + W / 2)} ${-(y + H)})`} filter="url(#bubSh)">
        <path d={`M${x + W / 2 - 40} ${y + H - 4} L${tail[0]} ${tail[1]} L${x + W / 2 + 20} ${y + H - 4} Z`} fill="#FFFDF7" />
        <rect x={x} y={y} width={W} height={H} rx={40} fill="#FFFDF7" />
        <text x={x + W / 2} y={y + 66} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={50} fill={C.ink} letterSpacing="-1">
          0% EMI le lo,
        </text>
        <text x={x + W / 2} y={y + 120} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={50} fill={C.blue} letterSpacing="-1">
          ₹0 Extra!
        </text>
      </g>
    </svg>
  );
};

const SceneStore: React.FC<{ t: number }> = ({ t }) => {
  const c0 = K.store;
  const cam = camAt(t, [
    [c0 - 0.2, 1.0, 540, 1000, 0],
    [K.pitch - 0.1, 1.09, 540, 990, 2],
    [K.pitch + 0.9, 1.4, 560, 930, 8],
    [K.zero - 0.1, 1.4, 560, 930, 8],
    [K.zero + 0.8, 1.42, 540, 1060, 8],
    [K.extra + 1.4, 1.46, 540, 1060, 8],
  ]);
  const r = rack(t, [[K.sarc - 0.3, K.sarc + 2]]);
  const mouth = toScreen(cam, 541, 905);
  const sign = toScreen(cam, 325, 1000);
  const zeroPop = sp(t, K.extra, { damping: 11 });
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: C.cream }} />
      <AbsoluteFill style={{ ...stageMask, ...focusStyle(r, 20, 0.75) }}>
        <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, filter: cam.blur > 0.05 ? `blur(${cam.blur}px)` : undefined }}>
          <defs>
            <linearGradient id="wallG" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#F7EDDD" />
              <stop offset="1" stopColor="#EBD3B2" />
            </linearGradient>
            <radialGradient id="spotG">
              <stop offset="0" stopColor="#FFF3D6" stopOpacity={0.9} />
              <stop offset="1" stopColor="#FFF3D6" stopOpacity={0} />
            </radialGradient>
            <linearGradient id="scrG" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#5B8CFF" />
              <stop offset="1" stopColor="#1A2E8A" />
            </linearGradient>
            <linearGradient id="ledG" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#FFD9A0" />
              <stop offset="1" stopColor="#FFD9A0" stopOpacity={0} />
            </linearGradient>
          </defs>
          <g transform={tf(cam, 0.7)}>
            <StoreBack t={t} />
          </g>
        </svg>
        <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
          <defs>
            <linearGradient id="shirtG" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#3D74E8" />
              <stop offset="1" stopColor="#2450B5" />
            </linearGradient>
            <radialGradient id="skinG" cx="0.42" cy="0.38" r="0.7">
              <stop offset="0" stopColor="#D9A073" />
              <stop offset="1" stopColor="#B47448" />
            </radialGradient>
            <linearGradient id="woodG" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#C58A52" />
              <stop offset="1" stopColor="#8E5A2E" />
            </linearGradient>
            <linearGradient id="counterG" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#D8E4F5" stopOpacity={0.95} />
              <stop offset="1" stopColor="#AFC2DE" stopOpacity={0.95} />
            </linearGradient>
            <linearGradient id="acrylG" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#fff" stopOpacity={0.35} />
              <stop offset="0.5" stopColor="#fff" stopOpacity={0} />
            </linearGradient>
          </defs>
          <g transform={tf(cam, 1)}>
            <StoreMid t={t} />
          </g>
          <g transform={tf(cam, 1.25)}>
            <StoreFront />
          </g>
        </svg>
      </AbsoluteFill>
      <div style={{ ...focusStyle(r, 20, 0.75), position: "absolute", inset: 0 }}>
        <SpeechBubble t={t} at={K.bubble + 0.05} until={K.zero - 0.05} x={60} y={440} w={540} tail={[mouth[0] - 105, mouth[1] - 80]} />
        {t > K.extra && (
          <div style={{ position: "absolute", left: sign[0] - 10, top: sign[1] - 175, transform: `translate(-50%,0) scale(${zeroPop}) rotate(-6deg)`, padding: "14px 30px", borderRadius: 24, background: C.blue, color: "#fff", fontFamily: BEB, fontSize: 92, lineHeight: 1, boxShadow: "0 24px 60px rgba(26,75,255,0.45)", whiteSpace: "nowrap" }}>
            “₹0 EXTRA!”
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};

/* ===================================================================== SCENE 3 — THE FLIP (light → dark) */
const SceneFlip: React.FC<{ t: number }> = ({ t }) => {
  const enter = p(t, K.sarc - 0.15, 1.6);
  const flip = p(t, K.flip, 0.75, INOUT);
  const tilt = p(t, K.flip + 0.6, 1.0);
  const s = lerp(1.4, 1, enter) * (1 - 0.08 * tilt);
  const darkOp = p(t, FLIP_MID - 0.12, 0.28, INOUT);
  const out = p(t, K.trap1 - 0.5, 0.35, INOUT);
  return (
    <AbsoluteFill>
      <LightMesh t={t} />
      <AbsoluteFill style={{ opacity: darkOp }}>
        <DarkBG t={t} />
      </AbsoluteFill>
      <AbsoluteFill style={{ perspective: 1200, perspectiveOrigin: "540px 940px", opacity: 1 - out }}>
        <div
          style={{
            position: "absolute",
            left: 160,
            top: 700,
            width: 760,
            height: 480,
            transformStyle: "preserve-3d",
            transform: `scale(${s * (1 + out * 0.4)}) rotateX(${12 * tilt}deg) rotateY(${flip * 180 - 12 * tilt}deg)`,
          }}
        >
          {/* front — light */}
          <div style={{ position: "absolute", inset: 0, backfaceVisibility: "hidden", ...glassLight(44), padding: 46, fontFamily: SANS }}>
            <div style={{ fontWeight: 800, fontSize: 26, letterSpacing: "0.12em", color: C.inkSub }}>DEAL OF THE DAY</div>
            <div style={{ fontFamily: BEB, fontSize: 200, lineHeight: 0.95, color: C.ink, marginTop: 12 }}>₹60,000</div>
            <div style={{ display: "flex", gap: 16, marginTop: 18 }}>
              <div style={{ padding: "12px 24px", borderRadius: 999, background: C.blue, color: "#fff", fontWeight: 800, fontSize: 32 }}>0% EMI</div>
              <div style={{ padding: "12px 24px", borderRadius: 999, background: "rgba(45,212,191,0.18)", color: "#0E8F80", fontWeight: 800, fontSize: 32 }}>✓ ₹0 extra</div>
            </div>
          </div>
          {/* back — dark */}
          <div style={{ position: "absolute", inset: 0, backfaceVisibility: "hidden", transform: "rotateY(180deg)", ...glassDark(44), padding: 46, fontFamily: SANS, overflow: "hidden" }}>
            <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.06) 1px, transparent 1px)", backgroundSize: "40px 40px" }} />
            <div style={{ position: "relative", fontWeight: 800, fontSize: 26, letterSpacing: "0.12em", color: C.gold }}>THE REAL MATH</div>
            <div style={{ position: "relative", fontFamily: BEB, fontSize: 170, lineHeight: 0.95, color: C.white, marginTop: 12, whiteSpace: "nowrap" }}>
              ₹60,000 <span style={{ color: C.coral }}>+ ?</span>
            </div>
            <div style={{ position: "relative", display: "flex", gap: 16, marginTop: 18 }}>
              {["LOST DISCOUNT", "GST", "FEES"].map((x, i) => (
                <div key={x} style={{ padding: "12px 22px", borderRadius: 999, border: `1.5px solid ${C.coral}`, color: C.coral, fontWeight: 800, fontSize: 26, opacity: p(t, K.flip + 0.9 + i * 0.25, 0.4), transform: `translateY(${(1 - p(t, K.flip + 0.9 + i * 0.25, 0.4, POPE)) * 30}px)` }}>
                  {x}
                </div>
              ))}
            </div>
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ===================================================================== SCENE 4 — TRAP 01: LOST DISCOUNT */
const Pill: React.FC<{ col: string; children: React.ReactNode; style?: React.CSSProperties }> = ({ col, children, style }) => (
  <div style={{ display: "inline-flex", alignItems: "center", gap: 10, padding: "12px 22px", borderRadius: 999, background: `${col}22`, border: `2px solid ${col}`, color: col, fontFamily: SANS, fontWeight: 800, fontSize: 28, whiteSpace: "nowrap", ...style }}>
    {children}
  </div>
);

const Particles: React.FC<{ t: number; at: number; x: number; y: number; w: number; h: number; col: string }> = ({ t, at, x, y, w: W, h: H, col }) => {
  const u = p(t, at, 0.9);
  if (t < at || u >= 1) return null;
  return (
    <>
      {Array.from({ length: 26 }).map((_, i) => {
        const px = x + rnd(i) * W;
        const py = y + rnd(i + 40) * H - u * (120 + rnd(i + 7) * 220);
        const s = 6 + rnd(i + 3) * 12;
        return <div key={i} style={{ position: "absolute", left: px + Math.sin(i + u * 6) * 20 * u, top: py, width: s, height: s, borderRadius: 3, background: col, opacity: (1 - u) * 0.9, boxShadow: `0 0 10px ${col}` }} />;
      })}
    </>
  );
};

const Toggle: React.FC<{ on: number }> = ({ on }) => (
  <div style={{ width: 100, height: 56, borderRadius: 28, background: on > 0.5 ? C.gold : "rgba(255,255,255,0.2)", position: "relative", boxShadow: on > 0.5 ? `0 0 24px ${C.gold}88` : "none" }}>
    <div style={{ position: "absolute", top: 6, left: 6 + 44 * on, width: 44, height: 44, borderRadius: 22, background: "#fff", boxShadow: "0 4px 10px rgba(0,0,0,0.35)" }} />
  </div>
);

const SceneTrap1: React.FC<{ t: number }> = ({ t }) => {
  const a = K.trap1;
  const cardIn = (d: number) => sp(t, a - 0.1 + d, { damping: 15 });
  const L = cardIn(0);
  const R = cardIn(0.15);
  const strike = p(t, K.strike, 0.45);
  const disc = sp(t, K.disc, { damping: 11 });
  const disc2 = sp(t, K.disc + 0.15, { damping: 11 });
  const you56 = sp(t, K.you56, { damping: 10 });
  const on = p(t, K.toggle + 0.05, 0.25, POPE);
  const gray = p(t, K.toggle + 0.1, 0.3);
  const glitch = t > K.gone - 0.45 && t < K.gone;
  const goneU = p(t, K.gone, 0.35);
  const lock = sp(t, K.gone + 0.2, { damping: 11 });
  const r = rack(t, [[K.gone + 0.25, 99]]);
  const callout = sp(t, K.gone + 0.25, { damping: 11, stiffness: 220 });
  const cmp = p(t, K.you56 + 0.5, 0.5);
  // cursor: glides in, clicks the EMI switch
  const cu = p(t, K.toggle - 0.9, 0.85);
  const cx = lerp(980, 900, cu);
  const cy = lerp(1460, 676, cu);
  const press = Math.sin(p(t, K.toggle, 0.2) * Math.PI);
  const cop = Math.min(p(t, K.toggle - 0.9, 0.2), 1 - p(t, K.gone + 0.2, 0.3));
  const jitter = glitch ? (rnd(Math.floor(t * 60)) - 0.5) * 14 : 0;
  return (
    <AbsoluteFill>
      <DarkBG t={t} />
      <AbsoluteFill style={{ ...focusStyle(r) }}>
        <AbsoluteFill style={{ perspective: 1200, perspectiveOrigin: "540px 940px" }}>
          {/* LEFT — full cash */}
          <div style={{ position: "absolute", left: 60, top: 500, width: 450, height: 700, ...glassDark(36), border: `2px solid ${C.emerald}`, boxShadow: `0 40px 90px rgba(0,0,0,0.55), 0 0 40px rgba(45,212,191,${0.12 + 0.25 * you56})`, transform: `translateY(${(1 - L) * 200}px) rotateY(12deg) rotateX(4deg)`, opacity: Math.min(1, L * 1.5), fontFamily: SANS, color: C.white, padding: 34 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
              <div style={{ width: 56, height: 56, borderRadius: 16, background: "rgba(45,212,191,0.18)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 30, fontWeight: 800, color: C.emerald }}>₹</div>
              <div style={{ fontWeight: 800, fontSize: 34, letterSpacing: "-0.02em" }}>FULL CASH</div>
            </div>
            <div style={{ position: "relative", marginTop: 56, fontFamily: BEB, fontSize: 132, lineHeight: 1, color: `rgba(245,247,255,${1 - 0.55 * strike})` }}>
              ₹60,000
              <div style={{ position: "absolute", left: -6, top: 58, width: 330 * strike, height: 9, borderRadius: 5, background: C.emerald }} />
            </div>
            <div style={{ marginTop: 26, transform: `scale(${disc})`, transformOrigin: "0 50%" }}>
              <Pill col={C.emerald} style={{ fontSize: 24 }}>−₹4,000 CASH DISCOUNT</Pill>
            </div>
            <div style={{ height: 1, background: "rgba(255,255,255,0.16)", margin: "40px 0 22px" }} />
            <div style={{ fontWeight: 700, fontSize: 24, letterSpacing: "0.12em", color: C.sub }}>YOU PAY</div>
            <div style={{ fontFamily: BEB, fontSize: 150, lineHeight: 1, color: C.emerald, transform: `scale(${0.4 + 0.6 * you56})`, transformOrigin: "0 60%", opacity: Math.min(1, you56 * 2), textShadow: `0 0 30px ${C.emerald}88` }}>₹56,000</div>
          </div>
          {/* RIGHT — no-cost EMI */}
          <div style={{ position: "absolute", left: 570, top: 500, width: 450, height: 700, ...glassDark(36), border: `2px solid ${C.coral}`, boxShadow: `0 40px 90px rgba(0,0,0,0.55), 0 0 40px rgba(248,113,113,${0.12 + 0.3 * lock})`, transform: `translateY(${(1 - R) * 200}px) rotateY(-12deg) rotateX(4deg)`, opacity: Math.min(1, R * 1.5), fontFamily: SANS, color: C.white, padding: 34 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
              <div style={{ width: 56, height: 56, borderRadius: 16, background: "rgba(248,113,113,0.18)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <svg width={34} height={26}>
                  <rect x={1} y={1} width={32} height={24} rx={5} fill="none" stroke={C.coral} strokeWidth={3} />
                  <rect x={1} y={7} width={32} height={5} fill={C.coral} />
                </svg>
              </div>
              <div style={{ fontWeight: 800, fontSize: 34, letterSpacing: "-0.02em" }}>NO-COST EMI</div>
            </div>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 22, padding: "10px 16px", borderRadius: 18, background: "rgba(255,255,255,0.06)" }}>
              <div style={{ fontWeight: 700, fontSize: 26, color: C.sub }}>Pay via EMI</div>
              <Toggle on={on} />
            </div>
            <div style={{ marginTop: 14, fontFamily: BEB, fontSize: 132, lineHeight: 1 }}>₹60,000</div>
            <div style={{ position: "relative", marginTop: 26, height: 60 }}>
              <div style={{ position: "absolute", left: jitter, transform: `scale(${disc2 * (1 - goneU)}) translateY(${-goneU * 40}px)`, transformOrigin: "0 50%", opacity: (1 - goneU) * (glitch && rnd(Math.floor(t * 30)) > 0.6 ? 0.35 : 1), filter: `grayscale(${gray})`, textShadow: glitch ? "4px 0 #F87171, -4px 0 #2DD4BF" : undefined }}>
                <Pill col={gray > 0.5 ? "#8A93A8" : C.emerald} style={{ fontSize: 24 }}>−₹4,000 CASH DISCOUNT</Pill>
              </div>
            </div>
            <div style={{ height: 1, background: "rgba(255,255,255,0.16)", margin: "40px 0 22px" }} />
            <div style={{ fontWeight: 700, fontSize: 24, letterSpacing: "0.12em", color: C.sub }}>YOU PAY</div>
            <div style={{ display: "flex", alignItems: "center", gap: 18, opacity: Math.min(1, lock * 2), transform: `scale(${0.5 + 0.5 * lock})`, transformOrigin: "0 60%" }}>
              <div style={{ fontFamily: BEB, fontSize: 150, lineHeight: 1, color: C.coral, textShadow: `0 0 30px ${C.coral}88` }}>₹60,000</div>
              <svg width={46} height={58}>
                <rect x={4} y={24} width={38} height={30} rx={7} fill={C.coral} />
                <path d="M12 24 V16 a11 11 0 0 1 22 0 V24" fill="none" stroke={C.coral} strokeWidth={6} />
              </svg>
            </div>
          </div>
          <Particles t={t} at={K.gone} x={600} y={940} w={380} h={60} col="#9AA3B8" />
        </AbsoluteFill>
        <div style={{ position: "absolute", top: 1260, left: 0, width: 1080, display: "flex", justifyContent: "center", alignItems: "baseline", gap: 28, fontFamily: BEB, fontSize: 96, opacity: cmp, transform: `translateY(${(1 - cmp) * 30}px)` }}>
          <span style={{ color: C.emerald }}>₹56,000</span>
          <span style={{ fontFamily: SANS, fontWeight: 800, fontSize: 40, color: C.sub }}>vs</span>
          <span style={{ color: C.coral }}>₹60,000</span>
        </div>
        <div style={{ position: "absolute", top: 1392, width: 1080, textAlign: "center", fontFamily: SANS, fontWeight: 600, fontSize: 24, color: "rgba(245,247,255,0.45)", opacity: L }}>
          Example: ₹60,000 phone · ₹4,000 cash offer
        </div>
        <Cursor x={cx} y={cy} press={press} op={cop} />
        <Ripple x={cx + 8} y={cy + 6} t={t} at={K.toggle} col={C.gold} />
      </AbsoluteFill>
      {/* foreground callout (sharp) */}
      {t > K.gone + 0.25 && (
        <AbsoluteFill style={{ perspective: 1200 }}>
          <div style={{ position: "absolute", left: 160, top: 760, width: 760, height: 300, transform: `rotateX(10deg) rotateY(-6deg) scale(${callout})`, ...glassDark(48), background: "linear-gradient(160deg, rgba(248,113,113,0.32), rgba(248,113,113,0.12))", border: `2px solid ${C.coral}`, boxShadow: `0 50px 120px rgba(0,0,0,0.6), 0 0 80px rgba(248,113,113,0.45)`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
            <div style={{ fontFamily: BEB, fontSize: 190, lineHeight: 0.92, color: C.white, textShadow: `0 0 40px ${C.coral}` }}>−₹4,000</div>
            <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 40, letterSpacing: "0.2em", color: C.coral }}>LOST</div>
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

/* ===================================================================== SCENE 5 — TRAP 02: INTEREST + 18% GST */
const Row: React.FC<{ t: number; at: number; label: React.ReactNode; sub: string; amt: React.ReactNode; red?: boolean; top: number }> = ({ t, at, label, sub, amt, red, top }) => {
  const u = p(t, at, 0.45);
  const glow = red ? 0.5 + 0.5 * Math.sin(t * 5) : 0;
  return (
    <div style={{ position: "absolute", left: 30, right: 30, top, height: 108, borderRadius: 22, padding: "0 28px", display: "flex", alignItems: "center", justifyContent: "space-between", opacity: u, transform: `translateX(${(1 - u) * -60}px)`, background: red ? `rgba(248,113,113,${0.1 + 0.06 * glow})` : "rgba(255,255,255,0.05)", borderLeft: red ? `6px solid ${C.coral}` : "6px solid transparent", boxShadow: red ? `0 0 ${20 + 20 * glow}px rgba(248,113,113,0.25)` : "none" }}>
      <div>
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 32, color: red ? C.coral : C.white, letterSpacing: "-0.02em" }}>{label}</div>
        <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 21, color: C.sub, marginTop: 4 }}>{sub}</div>
      </div>
      <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 44, color: red ? C.coral : C.white, letterSpacing: "-0.02em" }}>{amt}</div>
    </div>
  );
};

const FeePill: React.FC<{ t: number; at: number; top: number; title: string; amt: string }> = ({ t, at, top, title, amt }) => {
  const u = sp(t, at, { damping: 11, stiffness: 220 });
  if (t < at) return null;
  return (
    <div style={{ position: "absolute", left: 150, top, width: 780, height: 150, transform: `perspective(1200px) rotateX(10deg) scale(${u})`, opacity: Math.min(1, u * 1.6), ...glassDark(75), background: "linear-gradient(160deg, rgba(248,113,113,0.38), rgba(248,113,113,0.14))", border: `2px solid ${C.coral}`, boxShadow: "0 40px 100px rgba(0,0,0,0.6), 0 0 70px rgba(248,113,113,0.45)", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 48px" }}>
      <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 48, color: C.white, letterSpacing: "-0.02em" }}>{title}</div>
      <div style={{ fontFamily: BEB, fontSize: 104, color: C.coral, lineHeight: 1, textShadow: `0 0 26px ${C.coral}` }}>{amt}</div>
    </div>
  );
};

const SceneTrap2: React.FC<{ t: number }> = ({ t }) => {
  const a = K.trap2;
  const inU = sp(t, a + 0.2, { damping: 15 });
  const zoom = Math.min(p(t, K.brand + 0.1, 0.9), 1 - p(t, K.gst - 0.05, 0.8));
  const conv = p(t, K.ghata, 0.5);
  const r = rack(t, [[K.gst18, K.jeb + 0.85]]);
  const lineU = p(t, K.seedha, 0.6);
  const wallet = sp(t, K.jeb, { damping: 11 });
  const total = p(t, K.jeb + 0.95, 0.4);
  const s = 1 + 0.2 * zoom;
  const fy = lerp(940, 820, zoom);
  return (
    <AbsoluteFill>
      <DarkBG t={t} />
      <AbsoluteFill style={{ ...focusStyle(r, 18, 0.5), ...stageMask }}>
        <AbsoluteFill style={{ transform: `translate(${540 - 540 * s}px, ${940 - fy * s}px) scale(${s})`, transformOrigin: "0 0" }}>
          <AbsoluteFill style={{ perspective: 1300, perspectiveOrigin: "540px 900px" }}>
            <div style={{ position: "absolute", left: 100, top: 470, width: 880, height: 900, ...glassDark(40), transform: `translateY(${(1 - inU) * 260}px) rotateX(${14 - 6 * zoom}deg) rotateY(-10deg) rotateZ(1deg)`, opacity: Math.min(1, inU * 1.5), fontFamily: SANS, color: C.white }}>
              <div style={{ position: "absolute", left: 36, top: 30, right: 36, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                  <svg width={58} height={58} viewBox="0 0 58 58">
                    <rect width={58} height={58} rx={16} fill="rgba(26,75,255,0.3)" />
                    <path d="M12 24 L29 14 L46 24 Z" fill="#9DB4FF" />
                    {[16, 25, 34, 41].map((x) => (
                      <rect key={x} x={x - 1} y={27} width={4} height={14} fill="#9DB4FF" />
                    ))}
                    <rect x={12} y={43} width={34} height={4} fill="#9DB4FF" />
                  </svg>
                  <div>
                    <div style={{ fontWeight: 800, fontSize: 30 }}>EMI STATEMENT</div>
                    <div style={{ fontWeight: 600, fontSize: 21, color: C.sub }}>6 months · ₹60,000 phone</div>
                  </div>
                </div>
                <div style={{ padding: "8px 16px", borderRadius: 999, border: "1px solid rgba(255,255,255,0.25)", fontWeight: 700, fontSize: 19, color: C.sub }}>EXAMPLE</div>
              </div>
              <Row
                t={t}
                at={K.row1}
                top={140}
                label={conv > 0.5 ? "Principal (discounted)" : "Phone price"}
                sub={conv > 0.5 ? "brand cut the price by the interest" : "what the tag says"}
                amt={
                  <span style={{ display: "inline-flex", flexDirection: "column", alignItems: "flex-end" }}>
                    {conv > 0 && <span style={{ fontSize: 24, color: C.sub, textDecoration: "line-through", opacity: conv }}>₹60,000</span>}
                    <span style={{ color: conv > 0.5 ? C.emerald : C.white }}>{conv > 0.5 ? "₹57,350" : "₹60,000"}</span>
                  </span>
                }
              />
              <Row t={t} at={K.row2} top={264} label="Bank interest" sub="15% p.a., charged in full" amt="+₹2,650" />
              <Row t={t} at={K.gst + 0.15} top={388} label="18% GST on interest" sub="you pay this" amt="+₹477" red />
              <Row t={t} at={K.gst + 0.6} top={512} label="Processing fee + GST" sub="you pay this" amt="+₹235" red />
              <div style={{ position: "absolute", left: 36, right: 36, top: 650, height: 1, background: "rgba(255,255,255,0.16)" }} />
              <div style={{ position: "absolute", left: 36, right: 36, top: 676, display: "flex", justifyContent: "space-between", alignItems: "center", opacity: Math.max(p(t, K.row2 + 0.6, 0.4) * (1 - total) * (1 - zoom), 0) }}>
                <div style={{ fontWeight: 800, fontSize: 30, color: C.sub }}>Shown to you</div>
                <div style={{ fontWeight: 800, fontSize: 52, color: C.emerald }}>₹60,000 ✓</div>
              </div>
              <div style={{ position: "absolute", left: 36, right: 36, top: 676, display: "flex", justifyContent: "space-between", alignItems: "center", opacity: total }}>
                <div style={{ fontWeight: 800, fontSize: 30, color: C.gold }}>YOU ACTUALLY PAY</div>
                <div style={{ fontWeight: 800, fontSize: 60, color: C.gold }}>₹60,712</div>
              </div>
              {/* emerald brand tag */}
              <div style={{ position: "absolute", right: 40, top: 102, transform: `scale(${sp(t, K.ghata + 0.1, { damping: 11 })})`, transformOrigin: "100% 50%" }}>
                <Pill col={C.emerald} style={{ fontSize: 22, padding: "8px 16px", background: "rgba(3,6,20,0.85)" }}>
                  BRAND: −₹2,650 ✓
                </Pill>
              </div>
            </div>
          </AbsoluteFill>
        </AbsoluteFill>
      </AbsoluteFill>
      {/* sharp foreground: fee pills + deduction line + wallet */}
      <AbsoluteFill style={{ opacity: 1 - p(t, K.jeb + 0.85, 0.35, INOUT) }}>
        <FeePill t={t} at={K.gst18} top={520} title="18% GST" amt="+₹477" />
        <FeePill t={t} at={K.fee} top={712} title="PROCESSING FEE" amt="+₹235" />
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <path d="M540 870 L540 1150" stroke={C.coral} strokeWidth={6} strokeDasharray="14 12" fill="none" opacity={lineU > 0 ? 1 : 0} strokeDashoffset={0} style={{ clipPath: `inset(0 0 ${(1 - lineU) * 100}% 0)` }} />
          <path d="M520 1132 L540 1158 L560 1132" stroke={C.coral} strokeWidth={6} fill="none" strokeLinecap="round" opacity={lineU > 0.95 ? 1 : 0} />
        </svg>
        {t > K.jeb && (
          <div style={{ position: "absolute", left: 540, top: 1180, transform: `translate(-50%,0) scale(${wallet})`, display: "flex", alignItems: "center", gap: 22, padding: "18px 34px", borderRadius: 32, ...glassDark(32), border: `2px solid ${C.coral}` }}>
            <svg width={84} height={68} viewBox="0 0 84 68">
              <rect x={2} y={10} width={80} height={56} rx={12} fill="#3A2A2A" stroke={C.coral} strokeWidth={3} />
              <rect x={52} y={28} width={30} height={20} rx={6} fill={C.coral} />
              <circle cx={62} cy={38} r={4} fill="#3A2A2A" />
              <path d="M10 10 L56 2 L62 10" fill="none" stroke={C.coral} strokeWidth={3} />
            </svg>
            <div>
              <div style={{ fontFamily: BEB, fontSize: 84, lineHeight: 0.9, color: C.coral }}>−₹712</div>
              <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 24, color: C.sub }}>straight from your pocket</div>
            </div>
          </div>
        )}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ===================================================================== SCENE 6 — THE TOTAL DAMAGE */
const Odometer: React.FC<{ v: number; size: number; col: string }> = ({ v, size, col }) => {
  const H = size * 0.92;
  const places = [1000, 100, 10, 1];
  return (
    <div style={{ display: "flex", alignItems: "flex-end", fontFamily: BEB, fontSize: size, lineHeight: `${H}px`, color: col }}>
      <span>₹</span>
      {places.map((P, i) => {
        const pos = P === 1 ? v % 10 : (Math.floor(v / P) % 10) + Math.min(1, Math.max(0, (v % P) - (P - 1)));
        return (
          <React.Fragment key={P}>
            {i === 1 && <span>,</span>}
            <span style={{ display: "inline-block", height: H, overflow: "hidden", position: "relative", width: size * 0.42 }}>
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

const SceneDamage: React.FC<{ t: number }> = ({ t }) => {
  const a = K.free;
  const inU = sp(t, a + 0.1, { damping: 15 });
  const zero = p(t, K.freeW - 0.2, 0.4);
  const cross = p(t, K.freeW + 0.35, 0.35);
  const countU = interpolate(t, [K.hazaar - 0.1, K.diye], [0, 1], { ...clamp, easing: Easing.bezier(0.3, 0.1, 0.25, 1) });
  const v = 4712 * countU;
  const lockS = t > K.diye ? 1 + 0.16 * (1 - sp(t, K.diye, { damping: 8, stiffness: 240 })) : 1;
  const r = rack(t, [[K.bank - 0.05, 99]]);
  const deep = p(t, K.bank - 0.05, 0.3);
  const vaultIn = sp(t, K.bank + 0.15, { damping: 15 });
  const vlock = p(t, K.bank + 0.6, 0.7, POPE);
  const textIn = p(t, w("bank", 2), 0.6);
  const pulse = 0.5 + 0.5 * Math.sin(t * 4);
  const out = p(t, WIPE, 0.6);
  return (
    <AbsoluteFill>
      <DarkBG t={t} beams />
      <AbsoluteFill style={{ ...focusStyle(r, 20, 0.4) }}>
        {/* tall condensed type */}
        <div style={{ position: "absolute", left: -380, top: 900, width: 1000, transform: "rotate(-90deg)", textAlign: "center", fontFamily: BEB, fontSize: 250, lineHeight: 0.92, color: "transparent", WebkitTextStroke: "2px rgba(248,113,113,0.45)", opacity: inU, letterSpacing: "0.02em" }}>
          EXTRA PAID
        </div>
        <div
          style={{
            position: "absolute",
            left: 270,
            top: 500,
            width: 720,
            height: 840,
            transform: `perspective(1200px) translateY(${(1 - inU) * 240}px) rotateY(-10deg) rotateX(6deg) scale(${lockS})`,
            opacity: Math.min(1, inU * 1.5),
            ...glassDark(40),
            background: "linear-gradient(165deg, rgba(248,113,113,0.20), rgba(120,20,30,0.18))",
            border: `2px solid rgba(248,113,113,${0.45 + 0.3 * pulse})`,
            boxShadow: `0 50px 120px rgba(0,0,0,0.6), 0 0 ${50 + 40 * pulse}px rgba(248,113,113,0.35)`,
            fontFamily: SANS,
            color: C.white,
            padding: "40px 44px",
          }}
        >
          <div style={{ fontWeight: 800, fontSize: 24, letterSpacing: "0.14em", color: C.sub }}>WHAT YOU THOUGHT</div>
          <div style={{ position: "relative", display: "inline-block", fontFamily: BEB, fontSize: 150, lineHeight: 1, opacity: zero, marginTop: 4 }}>
            ₹0?
            <svg width={180} height={150} style={{ position: "absolute", left: -10, top: -6 }}>
              <path d="M20 20 L160 130" stroke={C.coral} strokeWidth={14} strokeLinecap="round" strokeDasharray={190} strokeDashoffset={190 * (1 - cross)} />
              <path d="M160 20 L20 130" stroke={C.coral} strokeWidth={14} strokeLinecap="round" strokeDasharray={190} strokeDashoffset={190 * (1 - p(t, K.freeW + 0.55, 0.35))} />
            </svg>
          </div>
          <div style={{ height: 1, background: "rgba(255,255,255,0.16)", margin: "26px 0" }} />
          <div style={{ fontWeight: 800, fontSize: 24, letterSpacing: "0.14em", color: C.coral }}>WHAT YOU PAID EXTRA</div>
          <div style={{ marginTop: 10, opacity: p(t, K.hazaar - 0.3, 0.3) }}>
            <Odometer v={v} size={190} col={t > K.diye ? C.coral : C.white} />
          </div>
          <div style={{ marginTop: 28 }}>
            {[
              ["Lost cash discount", "₹4,000"],
              ["18% GST on interest", "₹477"],
              ["Processing fee + GST", "₹235"],
            ].map(([l, val], i) => {
              const u = p(t, K.diye + 0.15 + i * 0.18, 0.4);
              return (
                <div key={l} style={{ display: "flex", justifyContent: "space-between", fontWeight: 700, fontSize: 28, padding: "10px 0", borderBottom: "1px dashed rgba(255,255,255,0.14)", opacity: u, transform: `translateY(${(1 - u) * 16}px)` }}>
                  <span style={{ color: C.sub }}>{l}</span>
                  <span>{val}</span>
                </div>
              );
            })}
          </div>
        </div>
      </AbsoluteFill>
      {/* whisper: darkness + vault */}
      <AbsoluteFill style={{ background: `rgba(3,6,20,${0.55 * deep})` }} />
      {t > K.bank && (
        <AbsoluteFill style={{ opacity: 1 - out }}>
          <div style={{ position: "absolute", left: 390, top: 640, transform: `scale(${vaultIn})`, filter: `drop-shadow(0 0 ${40 * vlock}px rgba(245,185,66,0.45))` }}>
            <Vault lock={vlock} t={t} />
          </div>
          <div style={{ position: "absolute", top: 1010, width: 1080, textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: 84, letterSpacing: "-0.03em", color: C.white, opacity: textIn, transform: `translateY(${(1 - textIn) * 24}px)`, filter: `blur(${(1 - textIn) * 8}px)` }}>
            Bank Never Loses.
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

/* ===================================================================== SCENE 7 — OUTRO & CTA (light mesh) */
const SceneOutro: React.FC<{ t: number }> = ({ t }) => {
  const wipe = p(t, WIPE, 0.7, INOUT);
  const tagIn = sp(t, WIPE + 0.3, { damping: 16 });
  const lensU = p(t, w("next", 2), 1.4, INOUT);
  const tagOut = p(t, K.check - 0.2, 0.35, INOUT);
  const words = [
    ["CHECK", K.check],
    ["THE", K.the],
    ["MATH", K.math],
  ] as const;
  const wordsOut = p(t, K.cta - 0.1, 0.45, INOUT);
  const card = sp(t, K.cta + 0.2, { damping: 15 });
  const cu = p(t, K.follow - 0.9, 0.8);
  const bx = 540;
  const by = 1135;
  const cx = lerp(980, bx + 40, cu);
  const cy = lerp(1480, by + 10, cu);
  const press = Math.sin(p(t, K.follow, 0.22) * Math.PI);
  const done = t > K.follow + 0.08;
  const fol = sp(t, K.follow + 0.08, { damping: 10 });
  const r = rack(t, [[K.handle - 0.05, 99]]);
  const lock = sp(t, K.handle + 0.05, { damping: 13 });
  const bob = Math.sin(t * 1.6) * 8;
  return (
    <AbsoluteFill style={{ clipPath: `inset(${(1 - wipe) * 100}% 0 0 0)` }}>
      <LightMesh t={t} />
      <AbsoluteFill style={{ ...focusStyle(r, 20, 0.75) }}>
        {/* the 0% tag again, with an x-ray lens that shows what it hides */}
        {tagOut < 1 && (
          <div style={{ position: "absolute", left: 220, top: 760 + (1 - tagIn) * 200, opacity: Math.min(1, tagIn * 1.5) * (1 - tagOut), perspective: 1200, transform: `scale(${1 - 0.2 * tagOut})` }}>
            <EmiTag t={t} />
            {lensU > 0 && (
              <div style={{ position: "absolute", left: lerp(-60, 420, lensU), top: lerp(260, -40, Math.sin(lensU * Math.PI) * 0.6 + lensU * 0.4) - 40, width: 260, height: 260 }}>
                <div style={{ width: 230, height: 230, borderRadius: "50%", background: "rgba(3,6,20,0.92)", border: "10px solid #fff", boxShadow: "0 30px 60px rgba(0,38,153,0.4)", display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column" }}>
                  <div style={{ fontFamily: BEB, fontSize: 82, color: C.coral, lineHeight: 0.9 }}>+₹4,712</div>
                  <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 18, color: C.sub, letterSpacing: "0.1em" }}>HIDDEN</div>
                </div>
                <div style={{ position: "absolute", left: 190, top: 196, width: 34, height: 120, borderRadius: 17, background: C.ink, transform: "rotate(-45deg)", transformOrigin: "50% 0" }} />
              </div>
            )}
          </div>
        )}
        {/* CHECK → THE → MATH */}
        {t > K.check - 0.05 && wordsOut < 1 && (
          <div style={{ position: "absolute", top: 560, width: 1080, display: "flex", flexDirection: "column", alignItems: "center", fontFamily: BEB, fontSize: 250, lineHeight: 0.92, color: C.ink, opacity: 1 - wordsOut, transform: `translateY(${-wordsOut * 80}px)` }}>
            {words.map(([wd, at], i) => {
              const u = p(t, at, 0.45);
              return (
                <div key={wd} style={{ overflow: "hidden", height: 240 }}>
                  <div style={{ transform: `translateY(${(1 - u) * 110}%)`, color: i === 2 ? C.blue : C.ink }}>{wd}</div>
                </div>
              );
            })}
          </div>
        )}
        {/* profile card */}
        {t > K.cta && (
          <AbsoluteFill style={{ perspective: 1200 }}>
            <div style={{ position: "absolute", left: 130, top: 560 + bob, width: 820, height: 680, transform: `translateY(${(1 - card) * 300}px) rotateX(10deg) rotateY(-8deg)`, opacity: Math.min(1, card * 1.5), ...glassLight(48), fontFamily: SANS, padding: 50, display: "flex", flexDirection: "column", alignItems: "center" }}>
              <div style={{ width: 190, height: 190, borderRadius: 95, background: `linear-gradient(140deg, ${C.blue}, ${C.navy})`, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 20px 50px rgba(26,75,255,0.45), inset 0 3px 0 rgba(255,255,255,0.35)", border: "6px solid #fff" }}>
                <span style={{ fontFamily: BEB, fontSize: 130, color: "#fff", lineHeight: 1, marginTop: 10 }}>N</span>
              </div>
              <div style={{ marginTop: 26, fontWeight: 800, fontSize: 58, color: C.ink, letterSpacing: "-0.03em" }}>@niks.finance</div>
              <div style={{ marginTop: 6, fontWeight: 600, fontSize: 30, color: C.inkSub }}>Smart Money, Zero Traps</div>
              <div style={{ display: "flex", gap: 12, marginTop: 24 }}>
                {["EMI", "LOANS", "CARDS", "TAX"].map((x) => (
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
                  background: done ? "#fff" : `linear-gradient(140deg, ${C.blue}, ${C.navy})`,
                  color: done ? C.blue : "#fff",
                  border: done ? `3px solid ${C.blue}` : "3px solid transparent",
                  boxShadow: done ? "0 10px 30px rgba(26,75,255,0.2)" : "0 20px 50px rgba(26,75,255,0.45)",
                }}
              >
                {done ? "Following ✓" : "Follow"}
              </div>
            </div>
          </AbsoluteFill>
        )}
        <Cursor x={cx} y={cy} press={press} op={Math.min(p(t, K.follow - 0.9, 0.2), 1 - p(t, K.handle - 0.2, 0.3))} />
        <Ripple x={cx + 8} y={cy + 6} t={t} at={K.follow} col={C.blue} />
      </AbsoluteFill>
      {/* sharp brand lockup over the blurred card */}
      {t > K.handle && (
        <div style={{ position: "absolute", left: 540, top: 820, transform: `translate(-50%,0) scale(${lock})`, opacity: Math.min(1, lock * 1.5), padding: "36px 56px", ...glassLight(44), background: "rgba(255,255,255,0.86)", textAlign: "center", fontFamily: SANS, whiteSpace: "nowrap" }}>
          <div style={{ fontWeight: 800, fontSize: 84, color: C.ink, letterSpacing: "-0.035em", lineHeight: 1 }}>@niks.finance</div>
          <div style={{ marginTop: 14, fontWeight: 700, fontSize: 34, color: C.blue }}>Smart Money · Zero Traps</div>
        </div>
      )}
    </AbsoluteFill>
  );
};

/* ===================================================================== FILM GRAIN */
const Grain: React.FC<{ f: number }> = ({ f }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: 0.03, mixBlendMode: "overlay", pointerEvents: "none" }}>
    <filter id="grainE">
      <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={Math.floor(f / 3) % 9} />
    </filter>
    <rect width={1080} height={1920} filter="url(#grainE)" />
  </svg>
);

/* ===================================================================== THE REEL */
const SCENES: [number, number, React.FC<{ t: number }>][] = [
  [0, K.store + 0.15, SceneHook],
  [K.store - 0.12, K.sarc + 1.2, SceneStore],
  [K.sarc - 0.02, K.trap1 + 0.05, SceneFlip],
  [K.trap1 - 0.15, K.trap2 + 0.25, SceneTrap1],
  [K.trap2 - 0.15, K.free + 0.25, SceneTrap2],
  [K.free - 0.15, WIPE + 0.8, SceneDamage],
  [WIPE, 999, SceneOutro],
];

const SFX: [number, string, number, number?][] = [
  [0.02, "lowhit", 0.5],
  [w("hook1", 4) - 0.1, "whoosh", 0.35],
  [K.stamp + 0.12, "stamp", 0.7],
  [K.stamp + 0.12, "impact", 0.55],
  [K.stamp + 0.2, "glass", 0.45],
  [K.timer, "tick", 0.5],
  [K.timer + 0.5, "tick", 0.3],
  [K.timer + 1.0, "tick", 0.3],
  [K.store - 0.5, "whoosh2", 0.45],
  [K.store + 0.05, "storebell", 0.35],
  [K.price, "pop", 0.45],
  [K.bubble + 0.05, "pop", 0.5],
  [K.zero, "ding", 0.35],
  [K.extra, "coin", 0.45],
  [K.sarc - 0.15, "whoosh", 0.4],
  [K.flip - 0.08, "scratch", 0.5],
  [K.flip, "whoosh2", 0.45],
  [K.flip + 0.2, "swell", 0.4],
  [K.trap1 + 0.1, "click", 0.45],
  [K.trap1 + 0.35, "whoosh", 0.3],
  [K.disc, "pop", 0.45],
  [K.you56, "cash", 0.5],
  [K.toggle, "click", 0.6],
  [K.gone, "buzz", 0.5],
  [K.gone + 0.25, "impact", 0.45],
  [K.trap2 + 0.1, "click", 0.45],
  [K.row1, "printer", 0.3, 1.2],
  [K.row2, "tick", 0.45],
  [K.brand + 0.1, "whoosh", 0.3],
  [K.ghata + 0.1, "coin", 0.4],
  [K.gst + 0.1, "printer", 0.35, 1.0],
  [K.gst18, "alarm", 0.35],
  [K.gst18, "pop", 0.5],
  [K.fee, "pop", 0.5],
  [K.seedha, "whoosh2", 0.35],
  [K.jeb, "thump", 0.55],
  [K.free - 0.1, "whoosh2", 0.4],
  [K.freeW + 0.35, "buzz", 0.35],
  [K.hazaar - 0.1, "counter", 0.35, K.diye - K.hazaar + 0.1],
  [K.diye, "thump", 0.65],
  [K.diye, "impact", 0.5],
  [K.bank - 0.05, "subdrop", 0.7],
  [K.bank + 0.7, "key", 0.5],
  [WIPE, "whoosh", 0.45],
  [K.check, "tick", 0.45],
  [K.the, "tick", 0.45],
  [K.math, "tick", 0.5],
  [K.cta - 0.05, "whoosh2", 0.4],
  [K.follow, "click", 0.6],
  [K.handle, "bell", 0.5],
];

export const NoCostEmiReel: React.FC = () => {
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
      <Grain f={f} />
      <Audio src={staticFile("no-cost-emi/vo.mp3")} />
      <Audio
        src={staticFile("no-cost-emi/music.wav")}
        volume={(fr) => {
          const s = fr / FPS;
          const dip = s > K.bank - 0.1 && s < K.next - 0.1 ? 0.25 : 1;
          return 0.12 * dip * interpolate(s, [0, 0.6, T.duration, EMI_SEC], [0, 1, 1, 0], clamp);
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
