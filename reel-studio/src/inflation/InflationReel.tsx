import React from "react";
import { Audio } from "@remotion/media";
import { loadFont } from "@remotion/fonts";
import { AbsoluteFill, Easing, interpolate, Sequence, spring, staticFile, useCurrentFrame } from "remotion";
import tl from "../timelines/inflation.json";
import { Arm, Bhaiya, bhaiBreath, bhaiSway, bhaiyaReach, blinkAt, CharPose, Jhara, Nikhil, nikBreath, nikDrift } from "./Characters";

/*
 * "Inflation vs. Savings Account — the Samosa Stall story" — @niks.finance
 * 9:16, 1080x1920, 60 fps, cut to the Raju v3 voiceover (69 s).
 *
 * ZONES (screen px)   TOP 120–360 pill + headline   ·   CENTER 390–1450 stage   ·   BOTTOM 1520–1780 captions + progress only
 * MODES  warm daylight story (scenes 1–3, 8)  ·  #030614 obsidian data (scenes 4–7)
 * RULES  scene overlaps 0.25–0.3 s (never a blank frame) · captions on the top layer, always 100 % opaque ·
 *        odometer slots fixed at 1.15 em · no linear easing · speech bubbles never over a face or the sign ·
 *        headline text never repeats a card/bubble.
 * NUMBERS a worked example, labelled on screen: ₹1,00,000 at 3 % interest → ₹1,03,000; 7 % inflation → the same
 *        basket costs ₹1,07,000; purchasing power lost ≈ ₹4,000 (1,03,000 / 1,07,000 × 10 ≈ 9.6 samosas).
 */
for (const wt of ["500", "600", "700", "800"]) loadFont({ family: "PJS", url: staticFile(`fonts/plus-jakarta-sans-latin-${wt}-normal.woff2`), weight: wt });
for (const wt of ["600", "700", "800"]) loadFont({ family: "PJSX", url: staticFile(`fonts/plus-jakarta-sans-latin-ext-${wt}-normal.woff2`), weight: wt });
loadFont({ family: "BEB", url: staticFile("fonts/bebas-neue-latin-400-normal.woff2"), weight: "400" });
loadFont({ family: "BEBX", url: staticFile("fonts/bebas-neue-latin-ext-400-normal.woff2"), weight: "400" });
for (const wt of ["700", "800"]) loadFont({ family: "MUK", url: staticFile(`fonts/mukta-devanagari-${wt}-normal.woff2`), weight: wt });

const FPS = 60;
const T = tl as { duration: number; lines: { id: string; start: number; end: number; words: { text: string; start: number; end: number }[] }[] };
const LN = Object.fromEntries(T.lines.map((l) => [l.id, l]));
const w = (id: string, i: number) => LN[id].words[i].start - 0.02;
const st = (id: string) => LN[id].start;
export const INFLATION_SEC = Math.ceil((T.duration + 1.7) * 10) / 10;

const SANS = "PJS, PJSX, Inter, 'DejaVu Sans', sans-serif";
const BEB = "BEB, BEBX, PJSX, sans-serif";
const DEV = "MUK, PJS, PJSX, sans-serif";
const C = {
  gold: "#F5B942",
  emerald: "#2DD4BF",
  teal: "#0E9F8E",
  coral: "#F87171",
  crimson: "#EF4444",
  blue: "#3B82F6",
  ink: "#141A2E",
  inkSub: "rgba(20,26,46,0.6)",
  white: "#F5F7FF",
  sub: "rgba(245,247,255,0.62)",
  obsidian: "#030614",
  ivory: "#FFFDF8",
  wood: "#8C5332",
  brass: "#C98A2E",
};
const E = Easing.bezier(0.16, 1, 0.3, 1);
const POPE = Easing.bezier(0.34, 1.56, 0.64, 1);
const INOUT = Easing.bezier(0.65, 0, 0.35, 1);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const p = (t: number, a: number, d = 0.5, e = E) => interpolate(t, [a, a + d], [0, 1], { ...clamp, easing: e });
const sp = (t: number, a: number, cfg: Partial<{ damping: number; stiffness: number; mass: number }> = {}) =>
  t < a ? 0 : spring({ frame: (t - a) * FPS, fps: FPS, config: { damping: 14, stiffness: 160, mass: 0.9, ...cfg } });
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
/** focus pulls ease in AND out (an ease-out pull snaps most of the blur in 3 frames) */
const rack = (t: number, wins: [number, number][]) => Math.max(0, ...wins.map(([a, b]) => Math.min(p(t, a, 0.4, INOUT), 1 - p(t, b, 0.35, INOUT))));
const focus = (r: number, blur = 14, bright = 0.7): React.CSSProperties => (r < 0.005 ? {} : { filter: `blur(${blur * r}px) brightness(${1 - (1 - bright) * r})` });
const inr = (v: number) => "₹" + Math.round(v).toLocaleString("en-IN");
/** is the speaker mid-word? → talking mouth */
const talking = (t: number, ids: string[]) => ids.some((id) => LN[id].words.some((wd) => t >= wd.start - 0.02 && t < wd.end - 0.03));
const talkOpen = (t: number, on: boolean) => (on ? 0.18 + 0.5 * Math.abs(Math.sin(t * 13.5)) * (0.6 + 0.4 * Math.abs(Math.sin(t * 5.1))) : 0);

/* ---- key moments (all from the voice) */
const K = {
  infl: w("hook1", 1),
  samjhaya: w("hook1", 7),
  sec60: w("hook2", 2),
  past: st("past"),
  note1: w("past", 4),
  dukaan: w("past", 9),
  ten: w("ten", 4),
  today: st("today"),
  note2: w("today", 2),
  five: w("five", 2),
  ask: st("ask"),
  askNote: w("ask", 6),
  aadhe: w("ask", 10),
  laugh: st("laugh"),
  power: st("power"),
  taakat: w("power", 6),
  aadhi: w("power", 7),
  truth: st("truth"),
  game: st("game"),
  savings: w("game", 3),
  lakh: st("lakh"),
  lakhW: w("lakh", 5),
  interest: st("interest"),
  p3: w("interest", 4),
  bal: st("bal"),
  b103: w("bal", 3),
  good: st("good"),
  infl7: st("infl"),
  p7: w("infl", 7),
  cost: st("cost"),
  c107: w("cost", 9),
  gave: st("gave"),
  g3k: w("gave", 4),
  took: st("took"),
  t7k: w("took", 4),
  lose: st("lose"),
  l4k: w("lose", 6),
  emerg: st("emerg"),
  badh: w("emerg", 3),
  nahi: w("emerg", 6),
  emW: w("emerg", 8),
  beat: st("beat"),
  guide: st("guide"),
  comment: w("guide", 4),
  kw: w("guide", 6),
  cta: st("cta"),
  follow: w("cta", 2),
  handle: w("cta", 4),
};
const FLIP = K.game + 0.35;
const WIPE = K.beat - 0.25;
/** whip-pan from the split cards into the two-shot, landing on "Bhaiya," */
const WHIP = w("ask", 2) - 0.15;
const WHIP_D = 0.42;
const whipU = (t: number) => p(t, WHIP, WHIP_D, Easing.bezier(0.7, 0, 0.2, 1));
/** story → data: the lights go down over 0.5 s from "Yahi" (background, captions and progress bar together) */
const darkIn = (t: number) => p(t, K.game, 0.5, INOUT);
/** data → outro: a soft-edged wipe rises from the bottom; wipeEdge is the screen y of the middle of its feather */
const WIPE_FEATHER = 90;
const wipeEdge = (t: number) => lerp(1920 + WIPE_FEATHER, -WIPE_FEATHER, p(t, WIPE, 0.6, Easing.bezier(0.7, 0, 0.2, 1)));
/** 0 = light UI, 1 = dark UI — always matches the background right behind the captions (y ≈ 1540–1720) */
const uiDark = (t: number) => (t < WIPE ? darkIn(t) : interpolate(wipeEdge(t), [1540, 1720], [0, 1], clamp));
type RGBA = [number, number, number, number];
const mixC = (a: RGBA, b: RGBA, u: number) =>
  `rgba(${Math.round(lerp(a[0], b[0], u))},${Math.round(lerp(a[1], b[1], u))},${Math.round(lerp(a[2], b[2], u))},${lerp(a[3], b[3], u).toFixed(3)})`;
const CLICK = K.follow + 0.45;
/** first frame of the data stage — its note replaces the story note on exactly this frame (hard cut, no fade) */
const DATA_START = K.game - 0.02;

/* ===================================================================== BACKGROUNDS + GLASS */
const WarmBG: React.FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill style={{ background: "linear-gradient(180deg, #EAF1FF 0%, #F4F2EE 45%, #FAF4E6 100%)", overflow: "hidden" }}>
    {[
      ["#F5B942", 0.38, 200, 520, 420, 0],
      ["#7FA2FF", 0.3, 880, 420, 460, 1.7],
      ["#F5B942", 0.3, 860, 1300, 520, 3.1],
      ["#9DB8FF", 0.26, 180, 1500, 480, 4.4],
    ].map(([col, op, x, y, r, ph], i) => (
      <div
        key={i}
        style={{
          position: "absolute",
          left: (x as number) - (r as number) / 2 + Math.sin(t * 0.4 + (ph as number)) * 70,
          top: (y as number) - (r as number) / 2 + Math.cos(t * 0.33 + (ph as number)) * 80,
          width: r as number,
          height: r as number,
          borderRadius: "50%",
          background: col as string,
          opacity: op as number,
          filter: "blur(110px)",
        }}
      />
    ))}
  </AbsoluteFill>
);

const DarkBG: React.FC<{ t: number; beams?: number }> = ({ t, beams = 0 }) => (
  <AbsoluteFill style={{ background: C.obsidian, overflow: "hidden" }}>
    <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse 70% 45% at 50% 48%, rgba(11,22,54,1), rgba(11,22,54,0) 75%)" }} />
    <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse 50% 30% at 85% 10%, rgba(245,185,66,0.10), rgba(245,185,66,0) 70%)" }} />
    <div
      style={{
        position: "absolute",
        inset: 0,
        backgroundImage: "radial-gradient(rgba(255,255,255,0.06) 1.5px, transparent 1.5px)",
        backgroundSize: "44px 44px",
        backgroundPosition: `0px ${(t * 12) % 44}px`,
        maskImage: "radial-gradient(ellipse at 50% 50%, black 30%, transparent 75%)",
      }}
    />
    {beams > 0.01 &&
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
              background: `linear-gradient(to top, rgba(0,0,0,0), ${i % 2 ? "rgba(248,113,113,0.36)" : "rgba(245,185,66,0.30)"}, rgba(0,0,0,0))`,
              filter: "blur(14px)",
              opacity: beams,
            }}
          />
        );
      })}
    <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)" }} />
  </AbsoluteFill>
);

const stageMask: React.CSSProperties = {
  maskImage: "linear-gradient(to bottom, transparent 384px, black 420px, black 1430px, transparent 1462px)",
  WebkitMaskImage: "linear-gradient(to bottom, transparent 384px, black 420px, black 1430px, transparent 1462px)",
};
const glassDark = (r = 32): React.CSSProperties => ({
  background: "rgba(15,23,42,0.68)",
  backdropFilter: "blur(20px)",
  border: "1px solid rgba(255,255,255,0.16)",
  borderRadius: r,
  boxShadow: "0 30px 80px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.18)",
});
const glassLight = (r = 32): React.CSSProperties => ({
  background: "linear-gradient(160deg, rgba(255,255,255,0.9), rgba(255,255,255,0.62))",
  backdropFilter: "blur(20px)",
  border: "1.5px solid rgba(255,255,255,0.95)",
  borderRadius: r,
  boxShadow: "0 24px 60px rgba(60,40,10,0.18), inset 0 1px 0 rgba(255,255,255,1)",
});

/* ===================================================================== SMALL PIECES */
export const Samosa: React.FC<{ size: number; ghost?: boolean; dim?: number; style?: React.CSSProperties; crop?: number }> = ({ size, ghost, dim = 0, style, crop = 1 }) => (
  <svg width={size} height={size * 0.9} viewBox="0 0 100 90" style={{ overflow: "visible", ...style }}>
    <defs>
      <linearGradient id="samG" x1="0.3" y1="0" x2="0.6" y2="1">
        <stop offset="0" stopColor="#F2B04A" />
        <stop offset="0.5" stopColor="#E59B2C" />
        <stop offset="1" stopColor="#B86B14" />
      </linearGradient>
      <clipPath id={`samC${Math.round(crop * 100)}`}>
        <path d={`M0,-10 L${100 * crop},-10 L${100 * crop},100 L0,100 Z`} />
      </clipPath>
    </defs>
    {ghost ? (
      <path d="M50,6 C56,6 60,10 63,16 L92,70 C96,78 92,86 82,86 L18,86 C8,86 4,78 8,70 L37,16 C40,10 44,6 50,6 Z" fill="rgba(248,113,113,0.06)" stroke={C.coral} strokeWidth={4} strokeDasharray="9 7" />
    ) : (
      <g opacity={1 - dim}>
        {crop < 1 && <path d="M50,6 C56,6 60,10 63,16 L92,70 C96,78 92,86 82,86 L18,86 C8,86 4,78 8,70 L37,16 C40,10 44,6 50,6 Z" fill="none" stroke="rgba(245,247,255,0.35)" strokeWidth={3.5} strokeDasharray="8 6" />}
        <g clipPath={crop < 1 ? `url(#samC${Math.round(crop * 100)})` : undefined}>
          <path d="M50,6 C56,6 60,10 63,16 L92,70 C96,78 92,86 82,86 L18,86 C8,86 4,78 8,70 L37,16 C40,10 44,6 50,6 Z" fill="url(#samG)" stroke="#9A5510" strokeWidth={2.5} />
          <path d="M14,80 C38,73 62,73 86,80" fill="none" stroke="#9A5510" strokeWidth={3} opacity={0.5} />
          <path d="M45,20 L25,62" stroke="rgba(255,240,200,0.6)" strokeWidth={6} strokeLinecap="round" />
          {[22, 34, 46, 58, 70].map((x) => (
            <circle key={x} cx={x + 4} cy={60 + (x % 3) * 3} r={1.8} fill="#8A4A0C" opacity={0.5} />
          ))}
        </g>
      </g>
    )}
  </svg>
);

/** stylised ₹100 note (no real-currency artwork) */
const Note: React.FC<{ w: number; h: number; dimRight?: number; split?: number }> = ({ w: W, h: H, dimRight = 0, split = 0 }) => {
  const half = (right: boolean) => (
    <div
      style={{
        position: "absolute",
        inset: 0,
        borderRadius: 22,
        background: "linear-gradient(135deg, #D6C6F0 0%, #B9A2E2 50%, #9F86CC 100%)",
        border: "3px solid rgba(255,255,255,0.7)",
        boxShadow: "0 24px 50px rgba(60,30,110,0.28)",
        overflow: "hidden",
        clipPath: split > 0 ? (right ? "polygon(50% 0, 100% 0, 100% 100%, 50% 100%, 53% 88%, 48% 76%, 53% 62%, 48% 50%, 53% 36%, 48% 24%, 53% 12%)" : "polygon(0 0, 50% 0, 53% 12%, 48% 24%, 53% 36%, 48% 50%, 53% 62%, 48% 76%, 53% 88%, 50% 100%, 0 100%)") : undefined,
        transform: split > 0 ? `translateX(${(right ? 1 : -1) * 22 * split}px) rotate(${(right ? 3 : -2) * split}deg)` : undefined,
        filter: right && dimRight > 0 ? `grayscale(${dimRight}) brightness(${1 - 0.45 * dimRight})` : undefined,
        opacity: right ? 1 - 0.45 * dimRight : 1,
      }}
    >
      <div style={{ position: "absolute", inset: 12, borderRadius: 14, border: "2px dashed rgba(80,50,140,0.35)" }} />
      <div style={{ position: "absolute", left: W * 0.36, top: H * 0.12, width: H * 0.76, height: H * 0.76, borderRadius: "50%", border: "3px solid rgba(255,255,255,0.45)", background: "radial-gradient(circle, rgba(255,255,255,0.35), rgba(255,255,255,0))" }} />
      <div style={{ position: "absolute", left: 26, top: 18, fontFamily: BEB, fontSize: H * 0.2, color: "#4B2E83" }}>100</div>
      <div style={{ position: "absolute", right: 26, bottom: 14, fontFamily: BEB, fontSize: H * 0.2, color: "#4B2E83" }}>100</div>
      <div style={{ position: "absolute", left: 0, width: W, top: H * 0.26, textAlign: "center", fontFamily: BEB, fontSize: H * 0.44, color: "#3B1F70", letterSpacing: "0.02em" }}>₹100</div>
      <div style={{ position: "absolute", left: 30, bottom: 20, width: W * 0.2, height: 10, borderRadius: 5, background: "rgba(80,50,140,0.25)" }} />
    </div>
  );
  return (
    <div style={{ position: "relative", width: W, height: H }}>
      {half(false)}
      {split > 0 && half(true)}
    </div>
  );
};

const Cursor: React.FC<{ x: number; y: number; press: number; op: number }> = ({ x, y, press, op }) => (
  <svg width={90} height={90} viewBox="0 0 30 30" style={{ position: "absolute", left: x - 8, top: y - 6, opacity: op, transform: `scale(${1 - 0.18 * press})`, transformOrigin: "8px 6px", filter: "drop-shadow(0 8px 14px rgba(0,0,0,0.35))" }}>
    <path d="M3 2 L3 24 L9 18.5 L13 27 L17 25.3 L13 17 L21 17 Z" fill="#fff" stroke="#141A2E" strokeWidth={1.6} strokeLinejoin="round" />
  </svg>
);
const Ripple: React.FC<{ x: number; y: number; t: number; at: number; col?: string }> = ({ x, y, t, at, col = "#fff" }) => {
  const u = p(t, at, 0.6);
  if (t < at || u >= 1) return null;
  return <div style={{ position: "absolute", left: x - 70 * u, top: y - 70 * u, width: 140 * u, height: 140 * u, borderRadius: "50%", border: `4px solid ${col}`, opacity: 1 - u }} />;
};
const Pill: React.FC<{ col: string; children: React.ReactNode; style?: React.CSSProperties; solid?: boolean }> = ({ col, children, style, solid }) => (
  <div style={{ display: "inline-flex", alignItems: "center", gap: 10, padding: "12px 24px", borderRadius: 999, background: solid ? col : `${col}26`, border: `2px solid ${col}`, color: solid ? "#fff" : col, fontFamily: SANS, fontWeight: 800, fontSize: 28, whiteSpace: "nowrap", ...style }}>
    {children}
  </div>
);
const Sparkles: React.FC<{ t: number; at: number; cx: number; cy: number; col?: string }> = ({ t, at, cx, cy, col = C.emerald }) => {
  if (t < at || t > at + 1.6) return null;
  return (
    <>
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
        const a = (i / 8) * Math.PI * 2 + 0.3;
        const u = p(t, at + i * 0.03, 1.1);
        const r = 40 + 130 * u;
        const s = Math.sin(u * Math.PI);
        return (
          <svg key={i} width={34} height={34} viewBox="-10 -10 20 20" style={{ position: "absolute", left: cx + Math.cos(a) * r - 17, top: cy + Math.sin(a) * r - 17, opacity: s, transform: `scale(${0.5 + s}) rotate(${u * 90}deg)` }}>
            <path d="M0,-10 C1,-3 3,-1 10,0 C3,1 1,3 0,10 C-1,3 -3,1 -10,0 C-3,-1 -1,-3 0,-10 Z" fill={i % 2 ? C.gold : col} />
          </svg>
        );
      })}
    </>
  );
};

/**
 * digit slots — every slot is a fixed 1.15 em window holding a 0…9,0 strip. Each slot gets its own position,
 * so only the digit that actually changes rolls (₹1,00,000 → ₹1,03,000 rolls just the "0→3").
 */
const Slots: React.FC<{ slots: number[]; commas: number[]; size: number; col: string; prefix?: string }> = ({ slots, commas, size, col, prefix = "₹" }) => {
  const H = size * 1.15;
  const SW = size * 0.44;
  return (
    <div style={{ display: "flex", alignItems: "flex-start", fontFamily: BEB, fontSize: size, lineHeight: `${H}px`, height: H, color: col }}>
      {prefix && <span>{prefix}</span>}
      {slots.map((pos, i) => (
        <React.Fragment key={i}>
          {commas.includes(i) && <span>,</span>}
          <span style={{ display: "inline-block", height: H, overflow: "hidden", position: "relative", width: SW }}>
            <span style={{ position: "absolute", left: 0, top: 0, transform: `translateY(${-pos * H}px)`, display: "flex", flexDirection: "column" }}>
              {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((d, k) => (
                <span key={k} style={{ height: H, width: SW, textAlign: "center" }}>
                  {d}
                </span>
              ))}
            </span>
          </span>
        </React.Fragment>
      ))}
    </div>
  );
};

/** ivory speech bubble with a tail to the speaker (never over the face) */
const Bubble: React.FC<{ x: number; y: number; w: number; h: number; tail: [number, number]; u: number; children: React.ReactNode; out?: number }> = ({ x, y, w: W, h: H, tail, u, children, out = 0 }) => {
  if (u <= 0.001 || out >= 0.999) return null;
  const tx = tail[0] - x;
  const ty = tail[1] - y;
  const bx = Math.max(60, Math.min(W - 60, tx));
  return (
    <div style={{ position: "absolute", left: x, top: y, width: W, height: H, transform: `scale(${(0.6 + 0.4 * u) * (1 - 0.1 * out)})`, transformOrigin: `${tx}px ${ty}px`, opacity: Math.min(1, u * 1.5) * (1 - out) }}>
      <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        <path d={`M${bx - 34},${H - 4} L${tx},${ty} L${bx + 34},${H - 4} Z`} fill={C.ivory} stroke="rgba(120,80,30,0.18)" strokeWidth={2} />
      </svg>
      <div style={{ position: "absolute", inset: 0, borderRadius: 40, background: C.ivory, border: "2px solid rgba(120,80,30,0.14)", boxShadow: "0 22px 50px rgba(80,50,10,0.22)", display: "flex", alignItems: "center", justifyContent: "center", padding: "0 30px", textAlign: "center" }}>
        {children}
      </div>
    </div>
  );
};

/* ===================================================================== TOP ZONE (pill + headline only, 120–360) */
/*
 * Strictly sequential: an entry's headline is fully gone (0.25 s out) before the next one starts (next.a ≥ b + 0.28).
 * Consecutive entries with the same pill text share ONE pill (no re-pop); only its dot changes colour.
 */
type Top = { a: number; b: number; pill: string; dot: string; l1: string; l2?: string; c2?: string; dark: boolean };
const TOP_OUT = 0.25;
const TOPS: Top[] = [
  { a: K.past + 0.45, b: K.five - 0.3, pill: "THE SAMOSA TEST", dot: C.gold, l1: "ONE ₹100 NOTE,", l2: "TWO DIFFERENT DEALS", c2: C.blue, dark: false },
  { a: K.five, b: WHIP - 0.3, pill: "THE SAMOSA TEST", dot: C.coral, l1: "SAME NOTE,", l2: "HALF THE SAMOSAS", c2: C.crimson, dark: false },
  { a: WHIP + 0.05, b: K.laugh - 0.25, pill: "THE QUESTION", dot: C.blue, l1: "WHERE DID", l2: "5 SAMOSAS GO?", c2: C.blue, dark: false },
  { a: K.laugh + 0.05, b: K.taakat - 0.35, pill: "BHAIYA'S ANSWER", dot: C.gold, l1: "IT'S NOT", l2: "THE PRICE…", c2: "#C47A12", dark: false },
  { a: K.taakat - 0.05, b: K.truth - 0.25, pill: "BHAIYA'S ANSWER", dot: C.coral, l1: "IT'S THE", l2: "NOTE'S POWER", c2: C.crimson, dark: false },
  { a: K.truth + 0.05, b: K.game - 0.25, pill: "THE REAL LESSON", dot: C.coral, l1: "THIS IS", l2: "INFLATION", c2: C.crimson, dark: false },
  { a: FLIP + 0.1, b: K.lakh - 0.3, pill: "THE HIDDEN REALITY", dot: C.gold, l1: "YOUR SAVINGS", l2: "ACCOUNT TRAP", c2: C.gold, dark: true },
  { a: K.lakh, b: K.infl7 - 0.3, pill: "STEP 01 • WHAT BANK SHOWS", dot: C.emerald, l1: "3% SAVINGS", l2: "INTEREST", c2: C.emerald, dark: true },
  { a: K.infl7, b: K.gave - 0.3, pill: "STEP 02 • REAL INFLATION", dot: C.coral, l1: "7% INFLATION", l2: "BEATS YOUR BANK", c2: C.coral, dark: true },
  { a: K.gave, b: K.lose - 0.3, pill: "STEP 03 • THE REAL MATH", dot: C.gold, l1: "BANK GIVES,", l2: "INFLATION TAKES", c2: C.coral, dark: true },
  { a: K.lose, b: K.emerg - 0.3, pill: "STEP 03 • THE REAL MATH", dot: C.coral, l1: "YOUR 'SAFE' MONEY", l2: "IS SHRINKING", c2: C.coral, dark: true },
  { a: K.emerg + 0.05, b: WIPE, pill: "REMEMBER", dot: C.gold, l1: "", dark: true },
  { a: K.beat + 0.1, b: K.guide - 0.3, pill: "THE FIX", dot: C.emerald, l1: "PUT THE REST", l2: "TO WORK", c2: C.teal, dark: false },
  { a: K.guide, b: K.cta - 0.3, pill: "FREE GUIDE", dot: C.gold, l1: "WANT THIS", l2: "GUIDE FREE?", c2: C.blue, dark: false },
  { a: K.cta + 0.05, b: 999, pill: "FOLLOW FOR MORE", dot: C.blue, l1: "MORE MONEY", l2: "TRUTHS AHEAD", c2: C.blue, dark: false },
];
const PILL_GROUPS = (() => {
  const g: { a: number; b: number; pill: string; dark: boolean; items: Top[] }[] = [];
  for (const e of TOPS) {
    const last = g[g.length - 1];
    if (last && last.pill === e.pill) {
      last.b = e.b;
      last.items.push(e);
    } else g.push({ a: e.a, b: e.b, pill: e.pill, dark: e.dark, items: [e] });
  }
  return g;
})();
const Masked: React.FC<{ text: string; t: number; at: number; color: string; size: number; stagger?: number; style?: React.CSSProperties }> = ({ text, t, at, color, size, stagger = 0.1, style }) => (
  <div style={{ display: "flex", justifyContent: "center", gap: size * 0.24, flexWrap: "nowrap", ...style }}>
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
const TopPill: React.FC<{ dark: boolean; dot: string; pin: number; pulse?: number; children: React.ReactNode }> = ({ dark, dot, pin, pulse = 0, children }) => (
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
      background: dark ? "rgba(255,255,255,0.10)" : "rgba(255,255,255,0.78)",
      border: dark ? "1px solid rgba(255,255,255,0.18)" : "1px solid rgba(20,26,46,0.08)",
      boxShadow: dark ? "none" : "0 10px 30px rgba(80,60,20,0.12)",
      fontFamily: SANS,
      fontWeight: 800,
      fontSize: 24,
      letterSpacing: "0.08em",
      color: dark ? C.white : C.ink,
      whiteSpace: "nowrap",
    }}
  >
    <span style={{ width: 14, height: 14, borderRadius: 7, background: dot, boxShadow: `0 0 14px ${dot}`, transform: `scale(${1 + 0.7 * pulse})` }} />
    {children}
  </div>
);

/** scene-1 hook top: kicker → 60-second timer pill, gold metallic INFLATION */
const HookTop: React.FC<{ t: number }> = ({ t }) => {
  const end = K.past + 0.1;
  if (t > end + 0.4) return null;
  const out = p(t, end, 0.3, INOUT);
  const swap = p(t, K.sec60 - 0.15, 0.3, INOUT);
  const ring = p(t, K.sec60 - 0.1, 2.4, Easing.bezier(0.45, 0, 0.55, 1));
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 380, opacity: 1 - out, transform: `translateY(${-24 * out}px)` }}>
      <div style={{ position: "absolute", top: 128, left: 0, width: 1080, display: "flex", justifyContent: "center" }}>
        <div style={{ position: "absolute", opacity: 1 - p(t, K.sec60 - 0.15, 0.15), transform: `translateY(${-14 * swap}px)` }}>
          <TopPill dark={false} dot={C.gold} pin={sp(t, 0.05)}>
            HOW A SAMOSA SELLER EXPLAINED
          </TopPill>
        </div>
        {swap > 0 && (
          <div style={{ position: "absolute", opacity: p(t, K.sec60 + 0.0, 0.15), transform: `translateY(${14 * (1 - swap)}px) scale(${0.8 + 0.2 * sp(t, K.sec60 - 0.15)})` }}>
            <TopPill dark={false} dot={C.coral} pin={1}>
              <svg width={30} height={30} viewBox="-15 -15 30 30" style={{ marginLeft: -6 }}>
                <circle r={11} fill="none" stroke="rgba(20,26,46,0.15)" strokeWidth={4} />
                <circle r={11} fill="none" stroke={C.coral} strokeWidth={4} strokeDasharray={69.1} strokeDashoffset={69.1 * ring} transform="rotate(-90)" strokeLinecap="round" />
              </svg>
              EXPLAINED IN 60 SECONDS
            </TopPill>
          </div>
        )}
      </div>
      <div style={{ position: "absolute", top: 196, left: 0, width: 1080, fontFamily: BEB, fontSize: 168, lineHeight: 1, letterSpacing: "0.03em", textAlign: "center" }}>
        <div style={{ display: "inline-block", overflow: "hidden", padding: "0 10px" }}>
          <div style={{ transform: `translateY(${(1 - p(t, K.infl - 0.05, 0.6)) * 105}%)`, filter: "drop-shadow(0 6px 14px rgba(150,95,10,0.35))" }}>
            <GoldText text="INFLATION" w={760} h={172} size={168} family={BEB} id="hookG" shine={(t * 0.35) % 1} y={150} spacing={5} />
          </div>
        </div>
      </div>
    </div>
  );
};

const TopZone: React.FC<{ t: number }> = ({ t }) => (
  <>
    <HookTop t={t} />
    {PILL_GROUPS.filter((g) => t > g.a - 0.05 && t < g.b + TOP_OUT + 0.05).map((g) => {
      const out = p(t, g.b, TOP_OUT, INOUT);
      const cur = [...g.items].reverse().find((e) => t >= e.a) || g.items[0];
      const pulse = cur !== g.items[0] ? Math.sin(p(t, cur.a, 0.35) * Math.PI) : 0;
      return (
        <div key={`p${g.a}`} style={{ position: "absolute", top: 128, left: 0, width: 1080, display: "flex", justifyContent: "center", opacity: 1 - out, transform: `translateY(${-24 * out}px)` }}>
          <TopPill dark={g.dark} dot={cur.dot} pin={sp(t, g.a)} pulse={pulse}>
            {g.pill}
          </TopPill>
        </div>
      );
    })}
    {TOPS.filter((e) => e.l1 && t > e.a - 0.05 && t < e.b + TOP_OUT + 0.05).map((e) => {
      const out = p(t, e.b, TOP_OUT, INOUT);
      const ink = e.dark ? C.white : C.ink;
      const long = Math.max(e.l1.length, (e.l2 || "").length);
      const size = long > 15 ? 64 : 72;
      return (
        <div key={`h${e.a}`} style={{ position: "absolute", top: 204, left: 40, width: 1000, fontFamily: SANS, fontWeight: 800, fontSize: size, letterSpacing: "-0.03em", lineHeight: 1.0, textAlign: "center", opacity: 1 - out, transform: `translateY(${-24 * out}px)` }}>
          <Masked text={e.l1} t={t} at={e.a + 0.05} color={ink} size={size} />
          {e.l2 && <Masked text={e.l2} t={t} at={e.a + 0.05 + e.l1.split(" ").length * 0.1} color={e.c2 || ink} size={size} />}
        </div>
      );
    })}
  </>
);

/* ===================================================================== CAPTIONS + PROGRESS (bottom zone, always opaque) */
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
  return out.map((c, i) => ({ ...c, end: Math.min(out[i + 1]?.start ?? 999, c.end + 0.6) }));
})();

const Captions: React.FC<{ t: number }> = ({ t }) => {
  const c = CHUNKS.find((x) => t >= x.start - 0.04 && t < x.end);
  if (!c) return null;
  // the pill follows the background change behind it; the text swaps colour at the midpoint
  const m = uiDark(t);
  const dark = m >= 0.5;
  const pop = sp(t, c.start - 0.04, { damping: 13, stiffness: 260, mass: 0.7 });
  return (
    <div style={{ position: "absolute", left: 40, width: 1000, top: 1528, height: 200, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div
        style={{
          padding: "18px 34px",
          borderRadius: 30,
          background: mixC([255, 255, 255, 0.86], [3, 6, 20, 0.72], m),
          border: `1px solid ${mixC([20, 26, 46, 0.06], [255, 255, 255, 0.16], m)}`,
          boxShadow: `0 20px 50px ${mixC([80, 60, 20, 0.16], [0, 0, 0, 0.45], m)}`,
          backdropFilter: "blur(14px)",
          transform: `scale(${0.86 + 0.14 * pop}) translateY(${(1 - pop) * 18}px)`,
          fontFamily: SANS,
          fontWeight: 800,
          fontSize: 60,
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
            <span key={i} style={{ color: act ? (dark ? C.gold : "#D97706") : on ? (dark ? C.white : C.ink) : dark ? "rgba(245,247,255,0.38)" : "rgba(20,26,46,0.34)" }}>
              {wd.text.replace(/"/g, "")}
              {i < c.words.length - 1 ? " " : ""}
            </span>
          );
        })}
      </div>
    </div>
  );
};

const Progress: React.FC<{ t: number }> = ({ t }) => {
  const m = uiDark(t);
  const u = Math.min(1, t / T.duration);
  return (
    <div style={{ position: "absolute", left: 140, top: 1758, width: 800, height: 8, borderRadius: 4, background: mixC([20, 26, 46, 0.1], [255, 255, 255, 0.12], m) }}>
      <div style={{ position: "relative", width: `${u * 100}%`, height: "100%", borderRadius: 4, overflow: "hidden", background: `linear-gradient(90deg, ${C.gold}, #E07A2C)` }}>
        {m > 0.001 && <div style={{ position: "absolute", inset: 0, opacity: m, background: `linear-gradient(90deg, ${C.emerald}, ${C.gold}, ${C.coral})` }} />}
      </div>
    </div>
  );
};

/* ===================================================================== STALL PIECES */
const Bulb: React.FC<{ x: number; y: number; t: number; i: number }> = ({ x, y, t, i }) => {
  const fl = 0.85 + 0.15 * Math.sin(t * 9 + i * 2.3) * Math.sin(t * 3.1 + i);
  return (
    <>
      <div style={{ position: "absolute", left: x - 1.5, top: y - 90, width: 3, height: 70, background: "#2B2B30" }} />
      <div style={{ position: "absolute", left: x - 90, top: y - 60, width: 180, height: 180, borderRadius: "50%", background: "radial-gradient(circle, rgba(255,196,94,0.55), rgba(255,196,94,0) 65%)", opacity: fl }} />
      <svg width={44} height={64} viewBox="-22 -32 44 64" style={{ position: "absolute", left: x - 22, top: y - 30 }}>
        <path d="M-7,-30 L7,-30 L7,-20 L-7,-20 Z" fill="#6B5A3A" />
        <path d="M-7,-20 C-18,-8 -18,14 0,22 C18,14 18,-8 7,-20 Z" fill={`rgba(255,${200 + 30 * fl},120,0.95)`} stroke="rgba(255,240,200,0.9)" strokeWidth={1.5} />
        <path d="M-4,-14 C-6,-4 -2,6 0,10 C2,6 6,-4 4,-14" fill="none" stroke="#FFF6D8" strokeWidth={2} />
      </svg>
    </>
  );
};

const Steam: React.FC<{ x: number; y: number; t: number; n?: number; h?: number }> = ({ x, y, t, n = 5, h = 260 }) => (
  <>
    {Array.from({ length: n }).map((_, i) => {
      const ph = ((t * 0.55 + i / n) % 1 + 1) % 1;
      const yy = y - ph * h;
      const xx = x + (i - (n - 1) / 2) * 34 + Math.sin(t * 2 + i * 1.7) * 18 * ph;
      return (
        <svg key={i} width={70} height={110} viewBox="-35 -55 70 110" style={{ position: "absolute", left: xx - 35, top: yy - 55, opacity: Math.sin(ph * Math.PI) * 0.55, filter: "blur(5px)" }}>
          <path d={`M0,50 C-20,${25 + Math.sin(t * 3 + i) * 6} 20,${0 + Math.cos(t * 3 + i) * 6} 0,-25 C-14,-40 6,-50 0,-55`} fill="none" stroke="#FFFFFF" strokeWidth={14} strokeLinecap="round" />
        </svg>
      );
    })}
  </>
);

const Kadhai: React.FC<{ x: number; y: number; w: number; t: number; fry?: number }> = ({ x, y, w: W, t }) => (
  <svg width={W} height={W * 0.42} viewBox="-150 -40 300 126" style={{ position: "absolute", left: x - W / 2, top: y - W * 0.42 * (40 / 126), overflow: "visible" }}>
    <defs>
      <linearGradient id="brassG" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#E8B45A" />
        <stop offset="0.5" stopColor={C.brass} />
        <stop offset="1" stopColor="#7E5214" />
      </linearGradient>
      <radialGradient id="oilG" cx="0.5" cy="0.5" r="0.6">
        <stop offset="0" stopColor="#E0A23A" />
        <stop offset="1" stopColor="#9A6114" />
      </radialGradient>
    </defs>
    <path d="M-150,-6 C-142,60 -80,84 0,84 C80,84 142,60 150,-6 Z" fill="url(#brassG)" stroke="#6E4610" strokeWidth={3} />
    <path d="M-150,-6 C-150,-28 150,-28 150,-6 C150,14 -150,14 -150,-6 Z" fill="url(#oilG)" stroke="#E8B45A" strokeWidth={5} />
    {[-90, -30, 40, 95].map((bx, i) => (
      <g key={i} transform={`translate(${bx},${-8 + Math.sin(t * 4 + i) * 2}) rotate(${(i % 2 ? 1 : -1) * 18})`}>
        <path d="M0,-18 C4,-18 6,-15 8,-12 L24,10 C26,14 24,18 18,18 L-18,18 C-24,18 -26,14 -24,10 L-8,-12 C-6,-15 -4,-18 0,-18 Z" fill="#D88C24" stroke="#8A4A0C" strokeWidth={2} />
      </g>
    ))}
    {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
      const ph = (t * 2.2 + i * 0.37) % 1;
      return <circle key={i} cx={-120 + i * 34 + Math.sin(i * 3) * 10} cy={-4 + Math.cos(i) * 6} r={2 + 4 * ph} fill="none" stroke="rgba(255,240,190,0.8)" strokeWidth={1.5} opacity={1 - ph} />;
    })}
    <path d="M-160,-10 C-176,-12 -178,8 -160,8" fill="none" stroke="#7E5214" strokeWidth={8} strokeLinecap="round" />
    <path d="M160,-10 C176,-12 178,8 160,8" fill="none" stroke="#7E5214" strokeWidth={8} strokeLinecap="round" />
  </svg>
);

/** gradient text drawn in SVG (CSS background-clip:text is unreliable in the renderer) */
const GoldText: React.FC<{ text: string; w: number; h: number; size: number; family: string; id: string; shine: number; y: number; weight?: number; spacing?: number; stroke?: number }> = ({ text, w: W, h: H, size, family, id, shine, y, weight = 400, spacing = 0, stroke = 4 }) => (
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ display: "block", overflow: "visible" }}>
    <defs>
      <linearGradient id={id} x1="0" y1="0" x2="1" y2="0.25">
        <stop offset="0" stopColor="#9C6A12" />
        <stop offset={Math.max(0.01, 0.1 + 0.5 * shine)} stopColor="#F5B942" />
        <stop offset={0.2 + 0.6 * shine} stopColor="#FFE7A3" />
        <stop offset={Math.min(0.99, 0.35 + 0.6 * shine)} stopColor="#F5B942" />
        <stop offset="1" stopColor="#A9741A" />
      </linearGradient>
    </defs>
    {/* dark outline under the fill (paint-order: stroke) keeps the letters readable where the shine is brightest */}
    <text x={W / 2} y={y} textAnchor="middle" fontFamily={family} fontWeight={weight} fontSize={size} letterSpacing={spacing} fill={`url(#${id})`} stroke="#7A4E0E" strokeWidth={stroke} strokeLinejoin="round" paintOrder="stroke">
      {text}
    </text>
  </svg>
);

const Signboard: React.FC<{ y: number; t: number }> = ({ y, t }) => (
  <div style={{ position: "absolute", left: 150, top: y, width: 780, height: 104, borderRadius: 18, background: "linear-gradient(180deg, #C8342B, #9E2219)", border: "5px solid #E9B949", boxShadow: "0 16px 40px rgba(120,30,10,0.35), inset 0 0 0 3px rgba(255,220,140,0.35)", display: "flex", alignItems: "center", justifyContent: "center" }}>
    <GoldText text="गरमा-गरम समोसा" w={740} h={96} size={64} family={DEV} weight={800} id="signG" shine={(t * 0.25) % 1} y={70} stroke={3} />
  </div>
);

/** back wall + awning + sign + bulbs + counter of the stall (story scenes) */
export const StallBack: React.FC<{ t: number; sign?: boolean; bulbs?: number[] }> = ({ t, sign = true, bulbs = [260, 540, 820] }) => (
  <>
    <div style={{ position: "absolute", left: 90, top: 470, width: 900, height: 760, borderRadius: "28px 28px 0 0", background: "linear-gradient(180deg, #6E3F24, #5A3119)", boxShadow: "inset 0 30px 60px rgba(0,0,0,0.25)" }}>
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <div key={i} style={{ position: "absolute", left: 0, top: 120 + i * 110, width: 900, height: 3, background: "rgba(0,0,0,0.18)" }} />
      ))}
      <div style={{ position: "absolute", left: 650, top: 330, width: 200, height: 14, borderRadius: 7, background: "#4A2812" }} />
      {[0, 1, 2].map((i) => (
        <div key={i} style={{ position: "absolute", left: 670 + i * 60, top: 270, width: 44, height: 60, borderRadius: "10px 10px 6px 6px", background: ["#E5A93B", "#C64B2E", "#E8D9B0"][i], opacity: 0.85 }} />
      ))}
    </div>
    {/* awning */}
    <svg width={1000} height={120} viewBox="0 0 1000 120" style={{ position: "absolute", left: 40, top: 420 }}>
      {Array.from({ length: 10 }).map((_, i) => (
        <path key={i} d={`M${i * 100},0 L${i * 100 + 100},0 L${i * 100 + 100},70 C${i * 100 + 80},100 ${i * 100 + 20},100 ${i * 100},70 Z`} fill={i % 2 ? "#F8F2E4" : "#D96B43"} stroke="rgba(0,0,0,0.12)" strokeWidth={2} />
      ))}
    </svg>
    {sign && <Signboard y={540} t={t} />}
    {bulbs.map((x, i) => (
      <Bulb key={x} x={x} y={x === 540 ? 760 : 720} t={t} i={i} />
    ))}
  </>
);
export const Counter: React.FC<{ top: number }> = ({ top }) => (
  <>
    <div style={{ position: "absolute", left: 30, top, width: 1020, height: 34, borderRadius: 10, background: "linear-gradient(180deg, #B7774C, #9A5F38)", boxShadow: "0 10px 20px rgba(60,30,10,0.35)" }} />
    <div style={{ position: "absolute", left: 50, top: top + 30, width: 980, height: 560, background: `linear-gradient(180deg, ${C.wood}, #6E3E22)` }}>
      {[0, 1, 2, 3, 4, 5, 6].map((i) => (
        <div key={i} style={{ position: "absolute", left: 20 + i * 140, top: 0, width: 4, height: 560, background: "rgba(0,0,0,0.16)" }} />
      ))}
      <div style={{ position: "absolute", left: 0, top: 40, width: 980, height: 3, background: "rgba(255,220,170,0.15)" }} />
    </div>
  </>
);
/** samosa centres on the tray, relative to the tray anchor: bottom row of 3, middle row of 2, one on top */
const TRAY_SLOTS: [number, number][] = [
  [-70, -20.5],
  [0, -20.5],
  [70, -20.5],
  [-35, -54.5],
  [35, -54.5],
  [0, -88.5],
];
const Tray: React.FC<{ x: number; y: number; n: number }> = ({ x, y, n }) => (
  <>
    <svg width={260} height={60} viewBox="-130 -20 260 60" style={{ position: "absolute", left: x - 130, top: y - 20 }}>
      <path d="M-128,-4 C-120,24 120,24 128,-4 C100,4 -100,4 -128,-4 Z" fill="#C9CED8" stroke="#8A93A3" strokeWidth={2} />
    </svg>
    {TRAY_SLOTS.slice(0, n).map(([dx, dy], i) => (
      <Samosa key={i} size={70} style={{ position: "absolute", left: x + dx - 35, top: y + dy - 31.5 }} />
    ))}
  </>
);

/* ===================================================================== SCENE 1 — HOOK (stall diorama) */
// the jhara stirs in the oil, lifts and flicks one samosa per toss onto the tray (release times below)
const TOSS = [0.4, 0.88, 1.36];
const FLIGHT = 0.55;
const BH1 = { x: 690, y: 1300, s: 1.05 };
const TRAY1 = { x: 880, y: 1138 };
const SCOOP: Arm = { sh: 26, el: -46, hr: 53 }; // bowl in the middle of the kadhai
const FLICK: Arm = { sh: 6, el: -96, hr: 73 }; // bowl lifted above the right rim, face turned to the tray
const REST: Arm = { sh: 18, el: -70, hr: 30 }; // after he turns to camera: jhara parked in the kadhai
const HOOK_TURN = 1.9;
const hookTurn = (t: number) => p(t, HOOK_TURN, 0.45);
const hookTilt = (t: number) => bhaiSway(t) * (1 - hookTurn(t)) + 0.8 * hookTurn(t);
const hookArm = (t: number): Arm => {
  let k = 0;
  for (const a of TOSS) k = Math.max(k, p(t, a - 0.24, 0.24, E) * (1 - p(t, a + 0.06, 0.34, INOUT)));
  const stir = Math.sin(t * 7.5) * (1 - k) * (1 - hookTurn(t));
  const tu = hookTurn(t);
  const sh = lerp(SCOOP.sh + 3 * stir, FLICK.sh, k);
  const el = lerp(SCOOP.el - 4 * stir, FLICK.el, k);
  const hr = lerp(SCOOP.hr! + 4 * stir, FLICK.hr!, k);
  return { sh: lerp(sh, REST.sh, tu), el: lerp(el, REST.el, tu), hr: lerp(hr, REST.hr!, tu) };
};
/** where the jhara bowl is on screen (inside the dolly layer) */
const bowlAt = (t: number) => {
  const { tip } = bhaiyaReach(-1, hookArm(t), hookTilt(t));
  return [BH1.x + tip[0] * BH1.s, BH1.y + tip[1] * BH1.s];
};
const bez = (a: number, b: number, c: number, d: number, u: number) => (1 - u) ** 3 * a + 3 * (1 - u) ** 2 * u * b + 3 * (1 - u) * u * u * c + u ** 3 * d;
const SceneHook: React.FC<{ t: number }> = ({ t }) => {
  const dolly = 1 + 0.08 * p(t, 0, 5.6, INOUT);
  const turn = hookTurn(t);
  const bh: CharPose = {
    breathe: bhaiBreath(t),
    tilt: hookTilt(t),
    head: lerp(-7, 0, turn) + nikDrift(t) * 0.5,
    lookX: lerp(-0.9, 0.1, turn),
    lookY: lerp(0.9, 0, turn),
    blink: blinkAt(t, 1.3),
    smile: lerp(0.35, 1, p(t, HOOK_TURN + 0.1, 0.35)),
    open: 0.55 * p(t, HOOK_TURN + 0.15, 0.3) * (1 - p(t, 4.6, 0.4)),
    squint: 0.55 * p(t, HOOK_TURN + 0.15, 0.3),
    brow: 0.4 * turn,
    aB: { ...hookArm(t), hand: "fist", item: <Jhara /> },
    aF: { sh: -14, el: 42, hand: "open" },
  };
  // Nikhil walks in from the left (3/4 back view)
  const walk = p(t, 0.7, 2.0, Easing.bezier(0.33, 0, 0.25, 1));
  const nx = lerp(-180, 190, walk);
  // steps are driven by distance covered (not time) and the stride matches it, so the feet don't skate:
  // 370 px over 8 rad of gait phase ≈ 145 px per step ≈ 2·(leg 288 px)·sin 13°
  const moving = t > 0.7 && t < 2.6;
  const settle = 1 - p(t, 2.3, 0.3);
  const ph = walk * 8;
  const sw = moving ? Math.sin(ph) * 13 * settle : 0;
  const nk: CharPose = { back: true, breathe: nikBreath(t), legs: [sw, -sw], aB: { sh: -sw * 0.9, el: -8 }, aF: { sh: sw * 0.9, el: 8 }, bob: moving ? -Math.abs(Math.cos(ph)) * 6 * settle : 0, head: nikDrift(t) * 0.6 + 4 };
  return (
    <AbsoluteFill style={stageMask}>
      <WarmBG t={t} />
      <AbsoluteFill style={{ transform: `scale(${dolly})`, transformOrigin: "540px 980px" }}>
        <StallBack t={t} />
        <Bhaiya x={BH1.x} y={BH1.y} s={BH1.s} id="bh1" pose={bh} />
        <Counter top={1150} />
        <Kadhai x={470} y={1130} w={330} t={t} />
        <Steam x={470} y={1080} t={t} />
        <Tray x={TRAY1.x} y={TRAY1.y} n={3 + TOSS.filter((a) => t >= a + FLIGHT).length} />
        {/* three samosas: ride up in the jhara bowl, then arc onto the tray (peak ≈ y 950, well below his chin at ≈ 870) */}
        {TOSS.map((a, i) => {
          if (t < a - 0.24 || t >= a + FLIGHT) return null;
          const [sx, sy] = TRAY_SLOTS[3 + i];
          const tx = TRAY1.x + sx;
          const ty = TRAY1.y + sy;
          let x: number;
          let y: number;
          let rot = 0;
          if (t < a) {
            [x, y] = bowlAt(t);
            y -= 24;
          } else {
            const [lx, ly0] = bowlAt(a);
            const ly = ly0 - 24;
            const u = p(t, a, FLIGHT, Easing.bezier(0.3, 0, 0.6, 1));
            x = bez(lx, lx + 70, tx - 70, tx, u);
            y = bez(ly, ly - 80, ty - 130, ty, u);
            rot = u * 360;
          }
          return <Samosa key={i} size={70} style={{ position: "absolute", left: x - 35, top: y - 31.5, transform: `rotate(${rot}deg)`, opacity: p(t, a - 0.24, 0.08) }} />;
        })}
        <Nikhil x={nx} y={1450} s={1.22} id="nk1" pose={nk} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ===================================================================== SCENE 2 — SPLIT CARDS */
const CW = 470;
const CH = 790;
const SplitCard: React.FC<{ t: number; today: boolean }> = ({ t, today }) => {
  const col = today ? C.crimson : C.teal;
  const a = today ? K.today : K.past;
  // the left card is already rising while the hook cross-fades out, so the stage is never empty
  const enter = sp(t, a - (today ? 0.1 : 0.32));
  const noteAt = today ? K.note2 : K.note1;
  const flipU = today ? p(t, K.today + 0.35, 0.5, INOUT) : 0;
  const price = flipU < 0.5 ? 10 : 20;
  const popAt = today ? K.five : K.ten;
  const n = today ? 5 : 10;
  const ghostAt = K.five + 0.3;
  const pillAt = today ? K.five + 0.55 : K.ten + 0.75;
  return (
    <div style={{ position: "absolute", width: CW, height: CH, ...glassLight(36), transform: `translateY(${(1 - enter) * 60}px)`, opacity: Math.min(1, enter * 1.5) }}>
      <div style={{ position: "absolute", top: 30, left: 0, width: CW, display: "flex", justifyContent: "center" }}>
        <Pill col={col} solid style={{ fontSize: 26 }}>
          {today ? "TODAY" : "5 YEARS AGO"}
        </Pill>
      </div>
      {/* price tag */}
      <div style={{ position: "absolute", top: 112, left: 0, width: CW, display: "flex", justifyContent: "center", perspective: 800 }}>
        <div style={{ transform: `rotateX(${flipU < 0.5 ? flipU * 180 : (flipU - 1) * 180}deg)`, display: "flex", alignItems: "center", gap: 10, padding: "8px 22px 8px 30px", borderRadius: "12px 40px 40px 12px", background: today && flipU >= 0.5 ? "#FEE2E2" : "#FEF3C7", border: `2.5px solid ${today && flipU >= 0.5 ? C.crimson : "#D99A1E"}`, fontFamily: SANS, fontWeight: 800, fontSize: 34, color: C.ink }}>
          <span style={{ width: 12, height: 12, borderRadius: 6, background: "#fff", border: "2px solid rgba(0,0,0,0.25)" }} />
          <span style={{ fontFamily: BEB, fontSize: 50, color: today && flipU >= 0.5 ? C.crimson : "#B7791F", lineHeight: 1 }}>₹{price}</span>/ samosa
        </div>
      </div>
      {/* the same ₹100 note */}
      <div style={{ position: "absolute", top: 192, left: (CW - 320) / 2, transform: `translateX(${(1 - p(t, noteAt - 0.1, 0.5)) * (today ? 400 : -400)}px) rotate(${(1 - p(t, noteAt - 0.1, 0.6)) * (today ? 12 : -12)}deg)`, opacity: p(t, noteAt - 0.1, 0.2) }}>
        <Note w={320} h={150} />
      </div>
      {/* the maths, big enough to read: ₹100 ÷ ₹10 = 10 */}
      <div style={{ position: "absolute", top: 350, left: 0, width: CW, height: 62, display: "flex", justifyContent: "center", alignItems: "center", gap: 12, fontFamily: SANS, fontWeight: 800, fontSize: 40, letterSpacing: "-0.01em", color: C.ink, opacity: p(t, noteAt + 0.15, 0.3) }}>
        <span>
          ₹100 ÷ ₹{price} =
        </span>
        <span style={{ display: "inline-block", minWidth: 50, fontFamily: BEB, fontSize: 64, lineHeight: 1, color: col, transform: `scale(${sp(t, popAt + n * 0.07, { damping: 10, stiffness: 220 })})` }}>{n}</span>
      </div>
      {/* plate */}
      <svg width={420} height={70} viewBox="-210 -20 420 70" style={{ position: "absolute", left: 25, top: 604 }}>
        <path d="M-205,-2 C-190,40 190,40 205,-2 C160,10 -160,10 -205,-2 Z" fill="#E7E2D6" stroke="#B9B2A0" strokeWidth={2} />
      </svg>
      {Array.from({ length: 10 }).map((_, i) => {
        const row = i < 5 ? 1 : 0;
        const x = 30 + (i % 5) * 82;
        const y = 424 + row * 94;
        const real = i < n;
        const at = real ? popAt + i * 0.07 : ghostAt + (i - 5) * 0.06;
        const u = sp(t, at, { damping: 11, stiffness: 220 });
        if (u <= 0) return null;
        return (
          <div key={i} style={{ position: "absolute", left: x, top: y, transform: `scale(${u}) translateY(${(1 - u) * -40}px)` }}>
            <Samosa size={80} ghost={!real} />
          </div>
        );
      })}
      <div style={{ position: "absolute", top: 684, left: 0, width: CW, display: "flex", justifyContent: "center", opacity: p(t, pillAt, 0.25), transform: `scale(${0.7 + 0.3 * sp(t, pillAt)})` }}>
        {today ? (
          <Pill col={C.crimson} style={{ fontSize: 30 }}>
            5 MISSING
          </Pill>
        ) : (
          <Pill col={C.teal} style={{ fontSize: 30 }}>
            FULL PLATE ✓
          </Pill>
        )}
      </div>
    </div>
  );
};

const SceneSplit: React.FC<{ t: number }> = ({ t }) => {
  // camera: framed on the left card from the first frame → whip-pan to the right card → pull back wide + rack onto Nikhil
  const whip = p(t, K.today - 0.15, 0.45, Easing.bezier(0.7, 0, 0.2, 1));
  const back = p(t, K.five + 0.55, 0.6, INOUT);
  const leftX = 45 + CW / 2;
  const rightX = 565 + CW / 2;
  // a slow 2.5 % push-in keeps the long card holds alive (≈ 2.8 s with no new element on the left card)
  const push = p(t, K.past - 0.3, K.five + 0.55 - (K.past - 0.3), INOUT);
  const z = lerp(1.2 * (1 + 0.025 * push), 1, back);
  const cx = lerp(lerp(leftX, rightX, whip), 540, back);
  const blurWhip = Math.sin(whip * Math.PI) * 14;
  // Nikhil rises into frame from below the stage (fully opaque), then shrugs on "Maine poochha".
  // A spring from rest: accelerates up, ~4 % overshoot, settles — an ease-out covered 720 px in ~5 frames.
  const rise = sp(t, K.five + 1.0, { damping: 16, stiffness: 140 });
  const r = rack(t, [[K.five + 1.0, 99]]);
  const shrug = p(t, K.five + 1.25, 0.35, POPE);
  // whip-pan out to the left into the two-shot
  const wu = whipU(t);
  const nk: CharPose = {
    breathe: nikBreath(t),
    head: nikDrift(t) + 6 * shrug,
    lookX: -0.3,
    lookY: 0.6 - 0.6 * shrug,
    blink: blinkAt(t),
    brow: 0.6 * shrug,
    browTilt: 0.8 * shrug,
    open: 0.55 * shrug,
    mouthW: 7,
    smile: -0.4 * shrug,
    aB: { sh: 40 * shrug + 4, el: 92 * shrug - 6 },
    aF: { sh: -40 * shrug - 4, el: -92 * shrug + 6 },
  };
  return (
    <AbsoluteFill style={{ ...stageMask, transform: `translateX(${-1080 * wu}px)`, filter: wu > 0.02 && wu < 0.98 ? `blur(${Math.sin(wu * Math.PI) * 16}px)` : undefined }}>
      <WarmBG t={t} />
      <AbsoluteFill style={{ ...focus(r, 12, 0.8) }}>
        <AbsoluteFill style={{ transform: `translateX(${(540 - cx) * z}px) scale(${z})`, transformOrigin: "540px 960px", filter: blurWhip > 0.5 ? `blur(${blurWhip}px)` : undefined }}>
          <div style={{ position: "absolute", left: 45, top: 960 - CH / 2 }}>
            <SplitCard t={t} today={false} />
          </div>
          <div style={{ position: "absolute", left: 565, top: 960 - CH / 2 }}>
            <SplitCard t={t} today />
          </div>
          {/* VS badge */}
          <div style={{ position: "absolute", left: 540 - 48, top: 960 - 48, width: 96, height: 96, borderRadius: 48, background: "linear-gradient(135deg, #1F2937, #0B1220)", border: "4px solid #F5B942", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: BEB, fontSize: 52, color: C.gold, transform: `scale(${sp(t, K.today - 0.05, { damping: 10, stiffness: 240 })})`, boxShadow: "0 12px 30px rgba(0,0,0,0.3)" }}>
            VS
          </div>
        </AbsoluteFill>
      </AbsoluteFill>
      {/* Nikhil, confused: kya hua? */}
      {rise > 0 && (
        <AbsoluteFill style={{ transform: `translateY(${(1 - rise) * 720}px)` }}>
          <Nikhil x={540} y={1760} s={1.75} id="nk2" pose={nk} />
          {[0, 1, 2].map((i) => {
            const u = sp(t, K.five + 1.3 + i * 0.1, { damping: 9, stiffness: 200 });
            return (
              <div key={i} style={{ position: "absolute", left: [690, 760, 820][i], top: [740, 680, 760][i] + Math.sin(t * 3 + i) * 8, fontFamily: BEB, fontSize: [96, 72, 60][i], color: [C.crimson, C.gold, C.blue][i], transform: `scale(${u}) rotate(${[-10, 12, -4][i]}deg)` }}>
                ?
              </div>
            );
          })}
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

/* ===================================================================== SCENE 3 — TWO-SHOT DIALOGUE */
const NOTE_BIG = { x: 240, y: 960, w: 600, h: 280 };
const SceneTalk: React.FC<{ t: number }> = ({ t }) => {
  const askTalk = talking(t, ["ask"]);
  const bhTalk = talking(t, ["power"]);
  // limbs ease in-out (ease-out moves snap ~70 % of the way in 3 frames)
  const laughU = p(t, K.laugh - 0.08, 0.32, INOUT) * (1 - p(t, K.power - 0.1, 0.35, INOUT));
  const finger = p(t, K.power + 0.6, 0.45, POPE) * (1 - p(t, K.truth - 0.2, 0.4, INOUT));
  const splitU = p(t, K.taakat, 0.6);
  // rack focus: Nikhil sharp while he asks, Bhaiya sharp while he answers, both soft behind the note
  const rN = Math.max(rack(t, [[K.laugh - 0.1, 99]]), 0);
  const rB = Math.max(rack(t, [[0, K.laugh - 0.2]]), rack(t, [[K.taakat - 0.1, 99]]));
  const noteU = p(t, K.taakat - 0.15, 0.5);
  const dolly = 1 + 0.04 * p(t, K.ask, 9, INOUT);
  const bounce = laughU > 0.01 ? -Math.abs(Math.sin(t * 13)) * 9 * laughU : 0;
  const holdUp = p(t, K.askNote - 0.5, 0.45, POPE) * (1 - p(t, K.laugh + 0.1, 0.5, INOUT));
  // the note fades + grows out of the fist as the arm comes up (and back as it goes down) — never pops in
  const noteIn = Math.min(1, holdUp * 2.2);
  const noteS = 0.7 + 0.3 * noteIn;
  const nk: CharPose = {
    breathe: nikBreath(t),
    head: nikDrift(t) + 3,
    lookX: 0.8,
    lookY: -0.2,
    blink: blinkAt(t, 0.7),
    brow: askTalk ? 0.5 : 0.2,
    browTilt: 0.35 * p(t, K.aadhe - 0.3, 0.3) * (1 - p(t, K.laugh, 0.4)),
    open: talkOpen(t, askTalk),
    smile: t > K.laugh + 0.3 ? 0.3 : 0,
    // the fist grips the note's lower-left corner (note drawn under the fist)
    aF: { sh: lerp(-4, -58, holdUp), el: lerp(6, -64, holdUp), hand: "fist", hr: 0, item: holdUp > 0.01 ? <g transform={`translate(${-20 * noteS},${-50 * noteS}) scale(${noteS})`} opacity={noteIn}><foreignObject x={0} y={0} width={120} height={58}><div style={{ transform: "scale(0.2)", transformOrigin: "0 0" }}><Note w={600} h={290} /></div></foreignObject></g> : undefined },
  };
  // laughing: both hands come up to hold the belly
  const bh: CharPose = {
    breathe: bhaiBreath(t),
    tilt: bhaiSway(t),
    bob: bounce,
    head: lerp(-5, 0, laughU) + (laughU > 0.01 ? Math.sin(t * 13) * 2 : 0) - 3,
    lookX: -0.8,
    lookY: 0,
    blink: laughU > 0.3 ? 0 : blinkAt(t, 2.1),
    squint: Math.max(laughU, 0.45 * finger, bhTalk ? 0.3 : 0),
    smile: Math.max(0.45, laughU, 0.8 * finger),
    open: Math.max(0.85 * laughU * (0.75 + 0.25 * Math.abs(Math.sin(t * 13))), talkOpen(t, bhTalk)),
    brow: 0.3 + 0.5 * finger,
    aB: { sh: lerp(10, 18, laughU), el: lerp(-40, -70, laughU), hand: "open" },
    aF: { sh: lerp(lerp(-12, -18, laughU), -150, finger), el: lerp(lerp(40, 70, laughU), 22, finger), hand: finger > 0.3 ? "point" : "open", hr: finger > 0.3 ? 0 : null },
  };
  const bubNOut = p(t, K.laugh + 0.2, 0.32, INOUT);
  const bubBOut = p(t, K.truth - 0.1, 0.32, INOUT);
  const bubN = sp(t, WHIP + 0.38) * (1 - bubNOut);
  const bubB = sp(t, K.power + 0.05) * (1 - bubBOut);
  const wu = whipU(t);
  return (
    <AbsoluteFill style={{ ...stageMask, transform: `translateX(${1080 * (1 - wu)}px)`, filter: wu > 0.02 && wu < 0.98 ? `blur(${Math.sin(wu * Math.PI) * 16}px)` : undefined }}>
      <WarmBG t={t} />
      <AbsoluteFill style={{ transform: `scale(${dolly})`, transformOrigin: "540px 960px" }}>
        <AbsoluteFill style={{ filter: "blur(7px) brightness(0.92)" }}>
          <StallBack t={t} sign={false} />
        </AbsoluteFill>
        <AbsoluteFill style={focus(rB, 10, 0.82)}>
          <Bhaiya x={770} y={1330} s={1.12} id="bh3" pose={bh} />
          <Counter top={1190} />
          <Tray x={830} y={1178} n={5} />
          <Steam x={830} y={1130} t={t} n={3} h={200} />
        </AbsoluteFill>
        <AbsoluteFill style={focus(rN, 10, 0.82)}>
          <Nikhil x={300} y={1470} s={1.32} id="nk3" pose={nk} />
        </AbsoluteFill>
      </AbsoluteFill>
      <Bubble x={40} y={430} w={600} h={190} tail={[330, 690]} u={bubN} out={bubNOut}>
        <div style={{ fontFamily: DEV, fontWeight: 800, fontSize: 50, lineHeight: 1.25, color: C.ink }}>
          नोट वही ₹100,
          <br />
          समोसे <span style={{ color: C.crimson }}>आधे</span> क्यों?
        </div>
      </Bubble>
      <Bubble x={420} y={430} w={620} h={190} tail={[700, 650]} u={bubB} out={bubBOut}>
        <div style={{ fontFamily: DEV, fontWeight: 800, fontSize: 50, lineHeight: 1.25, color: C.ink }}>
          नोट वही है —
          <br />
          ताक़त <span style={{ color: C.crimson }}>आधी</span> हो गई!
        </div>
      </Bubble>
      {/* the note splits: half its power is gone */}
      {noteU > 0 && (
        <div style={{ position: "absolute", left: NOTE_BIG.x, top: NOTE_BIG.y, transform: `translateY(${(1 - noteU) * 120}px) scale(${0.7 + 0.3 * noteU})`, opacity: Math.min(1, noteU * 1.5) }}>
          {/* from the data stage's first frame its identical note sits exactly on top — stop drawing this one so the
              see-through right half is never stacked twice (it would turn visibly more solid for a moment) */}
          {t < DATA_START ? <Note w={NOTE_BIG.w} h={NOTE_BIG.h} split={splitU} dimRight={p(t, K.aadhi, 0.5)} /> : <div style={{ width: NOTE_BIG.w, height: NOTE_BIG.h }} />}
          <div style={{ position: "absolute", left: NOTE_BIG.w * 0.55, top: NOTE_BIG.h + 26, transform: `scale(${0.7 + 0.3 * sp(t, K.aadhi + 0.3)})`, opacity: p(t, K.aadhi + 0.3, 0.2) }}>
            <Pill col={C.crimson} solid style={{ fontSize: 30 }}>
              50% POWER LOST
            </Pill>
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};

/* ===================================================================== SCENES 4–7 — DATA STAGE (one continuous dark stage) */
const POWER_FINAL = 103000 / 107000; // ≈ 0.963 → 9.6 samosas
const BankCard: React.FC<{ t: number; W: number }> = ({ t, W }) => {
  const g = p(t, K.b103 - 0.5, 1.1, INOUT);
  const drop = p(t, K.c107 + 0.1, 0.7);
  const shrink = 1 - 0.1 * drop;
  return (
    <div style={{ position: "absolute", inset: 0, ...glassDark(30), background: "linear-gradient(150deg, rgba(25,40,80,0.92), rgba(12,20,44,0.92))", overflow: "hidden" }}>
      <div style={{ position: "absolute", right: -80, top: -80, width: 260, height: 260, borderRadius: "50%", background: "radial-gradient(circle, rgba(245,185,66,0.25), rgba(245,185,66,0))" }} />
      <div style={{ position: "absolute", left: 30, top: 24, display: "flex", alignItems: "center", gap: 12, fontFamily: SANS, fontWeight: 800, fontSize: 24, color: C.white, letterSpacing: "0.06em" }}>
        <svg width={34} height={34} viewBox="0 0 34 34">
          <path d="M17,3 L32,11 L2,11 Z" fill={C.gold} />
          <path d="M5,13 L9,13 L9,26 L5,26 Z M15,13 L19,13 L19,26 L15,26 Z M25,13 L29,13 L29,26 L25,26 Z M2,28 L32,28 L32,31 L2,31 Z" fill={C.gold} />
        </svg>
        MY BANK
      </div>
      <div style={{ position: "absolute", right: 26, top: 22, padding: "6px 14px", borderRadius: 999, border: "1.5px solid rgba(245,185,66,0.7)", color: C.gold, fontFamily: SANS, fontWeight: 800, fontSize: 18, letterSpacing: "0.1em" }}>EXAMPLE</div>
      <div style={{ position: "absolute", left: 30, top: 80, fontFamily: SANS, fontWeight: 700, fontSize: 22, color: C.sub, letterSpacing: "0.12em" }}>BALANCE</div>
      <div style={{ position: "absolute", left: 26, top: 106 }}>
        <Slots slots={[1, 0, 3 * g, 0, 0, 0]} commas={[1, 3]} size={92} col={g > 0.04 ? C.emerald : C.white} />
      </div>
      <div style={{ position: "absolute", left: 30, top: 230, fontFamily: SANS, fontWeight: 700, fontSize: 20, color: C.sub, letterSpacing: "0.12em" }}>PURCHASING POWER</div>
      <div style={{ position: "absolute", left: 24, top: 262, display: "flex", gap: (W - 60 - 10 * 46) / 9 }}>
        {Array.from({ length: 10 }).map((_, i) => {
          const last = i === 9;
          return (
            <div key={i} style={{ transform: `scale(${shrink})`, transformOrigin: "50% 100%" }}>
              <Samosa size={46} crop={last ? lerp(1, (POWER_FINAL * 10) % 1, drop) : 1} dim={last ? 0.15 * drop : 0} />
            </div>
          );
        })}
      </div>
    </div>
  );
};

/** a quick jolt: up in 0.08 s, settles over d */
const bump = (t: number, a: number, d: number) => (t < a ? 0 : p(t, a, 0.08) * (1 - p(t, a + 0.08, d, INOUT)));
const SHOCK = K.p7 + 0.25;
const PiP: React.FC<{ t: number }> = ({ t }) => {
  const nodU = p(t, K.good - 0.05, 0.3) * (1 - p(t, K.infl7 - 0.1, 0.3));
  // shocked on "7%", jolted again on "₹1,07,000", sad once the ledger lands
  const shock = p(t, SHOCK, 0.25, POPE) * (1 - p(t, K.gave + 0.6, 0.5));
  const sad = p(t, K.gave + 0.6, 0.5);
  const sh = Math.sin(t * 70) * 5 * Math.max(bump(t, SHOCK, 0.6), 0.8 * bump(t, K.c107 - 0.1, 0.5));
  const nk: CharPose = {
    breathe: nikBreath(t),
    head: nikDrift(t),
    nod: nodU * Math.abs(Math.sin(t * 7)) * 8,
    lookX: -0.2,
    lookY: sad * 0.6,
    blink: shock > 0.2 ? 0 : blinkAt(t, 1.9),
    squint: 0.5 * nodU,
    brow: shock * 1.2 - 0.4 * sad,
    browTilt: 0.5 * sad,
    open: Math.max(0.6 * shock, 0.25 * nodU),
    mouthW: shock > 0.3 ? 9 : 14,
    smile: lerp(0.2, 1, nodU) - 0.6 * shock - 0.5 * sad,
    aF: { sh: lerp(-4, -24, nodU), el: lerp(6, 128, nodU), hand: nodU > 0.3 ? "thumb" : "open", hr: nodU > 0.3 ? 0 : null },
  };
  const ringCol = shock > 0.3 || sad > 0.3 ? C.coral : nodU > 0.3 ? C.emerald : "rgba(255,255,255,0.4)";
  return (
    <div style={{ position: "absolute", inset: 0, borderRadius: "50%", overflow: "hidden", background: "linear-gradient(180deg, #EAF1FF, #FAF4E6)", border: `6px solid ${ringCol}`, boxShadow: `0 0 40px ${ringCol}55, 0 20px 50px rgba(0,0,0,0.5)` }}>
      <Nikhil x={140 + sh} y={560} s={0.92} id="nkp" pose={nk} />
    </div>
  );
};

const SafeLock: React.FC<{ t: number }> = ({ t }) => {
  const u = sp(t, K.savings, { damping: 12, stiffness: 170 });
  const out = p(t, K.lakh - 0.3, 0.3, INOUT);
  if (u <= 0 || out >= 1) return null;
  const wob = Math.sin((t - K.savings) * 6) * 5 * (1 - p(t, K.savings + 0.4, 1.2));
  return (
    <div style={{ position: "absolute", left: 0, width: 1080, top: 1104, display: "flex", justifyContent: "center", opacity: Math.min(1, u * 1.4) * (1 - out), transform: `translateY(${(1 - u) * 40 - 20 * out}px)` }}>
      <div style={{ display: "flex", alignItems: "center", gap: 22, padding: "16px 40px 16px 26px", ...glassDark(999) }}>
        <svg width={64} height={76} viewBox="-32 -42 64 76" style={{ transform: `rotate(${wob}deg)`, transformOrigin: "50% 20%" }}>
          <path d="M-15,-10 L-15,-20 C-15,-38 15,-38 15,-20 L15,-10" fill="none" stroke={C.gold} strokeWidth={7} strokeLinecap="round" />
          <path d="M-26,-8 C-26,-12 -22,-14 -18,-14 L18,-14 C22,-14 26,-12 26,-8 L26,24 C26,28 22,32 18,32 L-18,32 C-22,32 -26,28 -26,24 Z" fill={C.gold} />
          <circle cx={0} cy={6} r={6} fill="#0B1636" />
          <path d="M0,8 L0,20" stroke="#0B1636" strokeWidth={5} strokeLinecap="round" />
        </svg>
        <span style={{ fontFamily: SANS, fontWeight: 800, fontSize: 48, color: C.white, letterSpacing: "0.01em" }}>
          FEELS SAFE<span style={{ color: C.gold }}>?</span>
        </span>
      </div>
    </div>
  );
};

const SceneData: React.FC<{ t: number }> = ({ t }) => {
  const bgIn = darkIn(t);
  // bank card: note (light) → flip → centre → shrink-left beside the PiP
  const flip = p(t, K.game + 0.1, 0.8, INOUT);
  const toTop = p(t, K.lakh - 0.25, 0.6, INOUT);
  const cw = lerp(lerp(NOTE_BIG.w, 860, flip), 660, toTop);
  const chh = lerp(lerp(NOTE_BIG.h, 340, flip), 340, toTop);
  const ccx = lerp(lerp(540, 540, flip), 370, toTop);
  const ccy = lerp(lerp(NOTE_BIG.y + NOTE_BIG.h / 2, 880, flip), 616, toTop);
  const angle = flip * 180;
  // once parked top-left, the card floats with a slight 3-D tilt
  const tiltX = (4.5 + 0.8 * Math.sin(t * 0.8)) * toTop;
  const tiltY = (-7 + 1.2 * Math.sin(t * 0.6)) * toTop;
  const pipU = sp(t, K.lakh + 0.3);
  // whisper: everything behind goes soft
  const wh = p(t, K.emerg - 0.05, 0.45, INOUT);
  const drift = 0.96 + 0.06 * p(t, K.emerg, WIPE - K.emerg, INOUT);
  // chart vs ledger rack
  const chartIn = p(t, K.lakh + 0.35, 0.6);
  const ledger = p(t, K.gave - 0.1, 0.55, INOUT);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ opacity: bgIn }}>
        <DarkBG t={t} beams={p(t, K.gave, 0.6) * (1 - wh)} />
      </AbsoluteFill>
      <AbsoluteFill style={{ ...stageMask, ...(wh > 0.005 ? { filter: `blur(${24 * wh}px) brightness(${1 - 0.68 * wh})` } : {}) }}>
        {/* card / note flip */}
        <div style={{ position: "absolute", left: ccx - cw / 2, top: ccy - chh / 2, width: cw, height: chh, perspective: 1600 }}>
          <div style={{ position: "absolute", inset: 0, transformStyle: "preserve-3d", transform: `rotateX(${tiltX}deg) rotateY(${angle + tiltY}deg)` }}>
            <div style={{ position: "absolute", inset: 0, backfaceVisibility: "hidden", WebkitBackfaceVisibility: "hidden" }}>
              <div style={{ transform: `scale(${cw / NOTE_BIG.w}, ${chh / NOTE_BIG.h})`, transformOrigin: "0 0" }}>
                <Note w={NOTE_BIG.w} h={NOTE_BIG.h} split={1 - flip} dimRight={1 - flip} />
              </div>
            </div>
            <div style={{ position: "absolute", inset: 0, backfaceVisibility: "hidden", WebkitBackfaceVisibility: "hidden", transform: "rotateY(180deg)" }}>
              <BankCard t={t} W={cw} />
            </div>
          </div>
        </div>
        {/* "feels safe?" — the padlock under the card while the voice says "savings account" */}
        <SafeLock t={t} />
        {/* PiP: Nikhil reacts */}
        {pipU > 0 && (
          <div style={{ position: "absolute", left: 750, top: 470, width: 290, height: 290, transform: `scale(${pipU})` }}>
            <PiP t={t} />
          </div>
        )}
        {/* chart (steps 1–2) */}
        {chartIn > 0 && ledger < 1 && (
          <div style={{ position: "absolute", left: 40, top: 820, width: 1000, height: 600, opacity: chartIn * (1 - ledger), transform: `translateY(${(1 - chartIn) * 80}px) scale(${1 - 0.06 * ledger})`, filter: ledger > 0.01 ? `blur(${16 * ledger}px)` : undefined }}>
            <Chart t={t} />
          </div>
        )}
        {/* ledger (step 3) */}
        {ledger > 0 && <Ledger t={t} u={ledger} />}
      </AbsoluteFill>
      {/* whisper: emergency fund only */}
      {wh > 0.01 && <Whisper t={t} u={wh} drift={drift} />}
    </AbsoluteFill>
  );
};

const PLOT = { x0: 220, x1: 940, base: 500, top: 80 };
const yOf = (v: number) => PLOT.base - ((v - 100000) / 8000) * (PLOT.base - PLOT.top);
const Chart: React.FC<{ t: number }> = ({ t }) => {
  const g = p(t, K.b103 - 0.5, 1.1, INOUT); // emerald grows with "₹1,03,000" (same curve as the card's digit)
  const c = p(t, K.cost, K.c107 - K.cost, Easing.bezier(0.33, 0, 0.25, 1)); // coral climbs through "Yaani … aaj ₹1,07,000"
  const colIn = p(t, K.lakhW, 0.4); // empty emerald column on "₹1 lakh"
  const pct3 = p(t, K.p3, 0.3);
  const coralIn = p(t, K.infl7 + 0.2, 0.4);
  const pct7 = p(t, K.p7, 0.3);
  const line = p(t, K.c107 - 0.1, 0.7, INOUT);
  const balTop = yOf(lerp(100000, 103000, g));
  const costTop = yOf(lerp(100000, 107000, c));
  const intPill = sp(t, K.b103 + 0.7);
  const costPill = sp(t, K.p7);
  // MONTH 01 → 12 on "saal bhar baad"
  const mm = 1 + 11 * p(t, K.interest - 0.02, 1.08, INOUT);
  const bar = (cx: number, top: number, col: string, op: number) => (
    <div style={{ position: "absolute", left: cx - 75, top, width: 150, height: Math.max(0, PLOT.base - top), borderRadius: "16px 16px 4px 4px", background: `linear-gradient(180deg, ${col}, ${col}88)`, boxShadow: `0 0 30px ${col}55`, opacity: op }} />
  );
  const slot = (cx: number, col: string, op: number) => (
    <div style={{ position: "absolute", left: cx - 85, top: PLOT.top, width: 170, height: PLOT.base - PLOT.top, borderRadius: 18, border: `2.5px dashed ${col}`, background: col.replace(/[\d.]+\)$/, "0.07)"), opacity: op }} />
  );
  return (
    <div style={{ position: "absolute", inset: 0, ...glassDark(32) }}>
      <div style={{ position: "absolute", left: 32, top: 22, fontFamily: SANS, fontWeight: 700, fontSize: 22, letterSpacing: "0.1em", color: C.sub }}>AFTER 1 YEAR · ₹1,00,000 EXAMPLE</div>
      <div style={{ position: "absolute", right: 26, top: 12, height: 50, display: "flex", alignItems: "center", gap: 10, padding: "0 18px", borderRadius: 999, background: "rgba(45,212,191,0.12)", border: "1.5px solid rgba(45,212,191,0.5)", opacity: p(t, K.interest - 0.2, 0.25) * (1 - p(t, K.infl7, 0.3, INOUT)), transform: `scale(${0.8 + 0.2 * sp(t, K.interest - 0.2)})` }}>
        <span style={{ fontFamily: SANS, fontWeight: 800, fontSize: 20, letterSpacing: "0.12em", color: C.emerald }}>MONTH</span>
        <Slots slots={[Math.min(1, Math.max(0, mm - 9)), mm < 10 ? mm : mm - 10]} commas={[]} size={34} col={C.white} prefix="" />
      </div>
      {[100000, 102000, 104000, 106000, 108000].map((v) => (
        <React.Fragment key={v}>
          <div style={{ position: "absolute", left: 24, width: 180, top: yOf(v) - 14, textAlign: "right", fontFamily: SANS, fontWeight: 700, fontSize: 20, color: "rgba(245,247,255,0.5)" }}>{inr(v)}</div>
          <div style={{ position: "absolute", left: PLOT.x0, width: PLOT.x1 - PLOT.x0, top: yOf(v), height: v === 100000 ? 3 : 1, background: v === 100000 ? "rgba(255,255,255,0.4)" : "rgba(255,255,255,0.1)" }} />
        </React.Fragment>
      ))}
      {/* emerald: your balance */}
      {slot(380, "rgba(45,212,191,0.65)", colIn * (1 - g))}
      {bar(380, balTop, C.emerald, colIn)}
      <div style={{ position: "absolute", left: 380 - 120, width: 240, top: balTop - 46, textAlign: "center", fontFamily: BEB, fontSize: 40, color: C.emerald, opacity: p(t, K.b103 + 0.5, 0.3) }}>₹1,03,000</div>
      <div style={{ position: "absolute", left: 380 - 160, width: 320, top: PLOT.base + 14, textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: 22, color: C.emerald, letterSpacing: "0.06em", opacity: colIn, whiteSpace: "nowrap" }}>
        YOUR BALANCE<span style={{ opacity: pct3 }}> · 3%</span>
      </div>
      {intPill > 0 && (
        <div style={{ position: "absolute", left: 380 - 175, width: 350, top: balTop - 118, display: "flex", justifyContent: "center", transform: `scale(${0.7 + 0.3 * intPill})`, opacity: Math.min(1, intPill * 1.5) * (1 - 0.55 * p(t, K.infl7, 0.4)) }}>
          <Pill col={C.emerald} style={{ fontSize: 26, background: "rgba(8,40,40,0.9)" }}>
            +₹3,000 INTEREST ✓
          </Pill>
        </div>
      )}
      <Sparkles t={t} at={K.b103 + 0.7} cx={380} cy={balTop - 90} />
      {/* coral: cost of the same stuff — the +7% pill lands on "7%" at the height the bar will reach */}
      {coralIn > 0 && (
        <>
          {slot(700, "rgba(248,113,113,0.65)", coralIn * (1 - c))}
          {bar(700, costTop, C.coral, coralIn)}
          <div style={{ position: "absolute", left: 700 - 175, width: 350, top: PLOT.base + 14, textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: 22, color: C.coral, letterSpacing: "0.06em", opacity: coralIn, whiteSpace: "nowrap" }}>
            COST OF SAME STUFF<span style={{ opacity: pct7 }}> · 7%</span>
          </div>
          {costPill > 0 && (
            <div style={{ position: "absolute", left: 700 - 170, width: 340, top: yOf(107000) - 62, display: "flex", justifyContent: "center", transform: `scale(${0.7 + 0.3 * costPill})`, opacity: Math.min(1, costPill * 1.5) }}>
              <Pill col={C.coral} style={{ fontSize: 24, background: "rgba(60,10,10,0.9)", padding: "8px 18px" }}>
                +7% COST OF LIVING
              </Pill>
            </div>
          )}
        </>
      )}
      {/* inflation line */}
      {line > 0 && (
        <>
          <div style={{ position: "absolute", left: PLOT.x0, top: yOf(107000) - 2, width: (PLOT.x1 - PLOT.x0) * line, height: 0, borderTop: `4px dashed ${C.crimson}`, filter: `drop-shadow(0 0 8px ${C.crimson})` }} />
          <div style={{ position: "absolute", left: PLOT.x0 + 8, top: yOf(107000) + 10, fontFamily: SANS, fontWeight: 800, fontSize: 21, color: C.coral, opacity: p(t, K.c107 + 0.4, 0.3), whiteSpace: "nowrap" }}>INFLATION LINE: ₹1,07,000</div>
        </>
      )}
    </div>
  );
};

const Ledger: React.FC<{ t: number; u: number }> = ({ t, u }) => {
  const r1 = sp(t, K.g3k - 0.1);
  const r2 = sp(t, K.t7k - 0.1);
  // the total only exists once it starts rolling (no "−₹0,000" placeholder); only the thousands digit moves
  const tot = p(t, K.l4k - 0.4, 0.75, INOUT);
  const totIn = p(t, K.l4k - 0.45, 0.15);
  const row = (k: number, label: string, val: string, col: string, uu: number) => (
    <div style={{ position: "absolute", left: 36, right: 36, top: 92 + k * 104, height: 86, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 26px", borderRadius: 22, background: `${col}14`, border: `1.5px solid ${col}55`, opacity: Math.min(1, uu * 1.4), transform: `translateX(${(1 - uu) * 80}px)` }}>
      <span style={{ fontFamily: SANS, fontWeight: 700, fontSize: 32, color: C.white }}>{label}</span>
      <span style={{ fontFamily: BEB, fontSize: 60, color: col }}>{val}</span>
    </div>
  );
  return (
    <>
      {/* left outline text with beams */}
      <div style={{ position: "absolute", left: 22, top: 1420, width: 600, height: 120, transform: "rotate(-90deg)", transformOrigin: "0 0", fontFamily: BEB, fontSize: 118, lineHeight: "120px", letterSpacing: "0.08em", color: "transparent", WebkitTextStroke: "2.5px rgba(248,113,113,0.75)", opacity: p(t, K.gave + 0.2, 0.6), whiteSpace: "nowrap" }}>SILENT LOSS</div>
      <div style={{ position: "absolute", left: 160, top: 820, width: 880, height: 600, ...glassDark(32), opacity: Math.min(1, u * 1.3), transform: `translateY(${(1 - u) * 60}px)` }}>
        <div style={{ position: "absolute", left: 36, top: 26, fontFamily: SANS, fontWeight: 700, fontSize: 22, letterSpacing: "0.1em", color: C.sub }}>1 YEAR · ₹1,00,000 EXAMPLE</div>
        {row(0, "Bank Interest (3%)", "+₹3,000", C.emerald, r1)}
        {row(1, "Real Inflation (7%)", "−₹7,000", C.coral, r2)}
        <div style={{ position: "absolute", left: 36, right: 36, top: 312, height: 3, background: "rgba(255,255,255,0.18)", opacity: p(t, K.lose, 0.3) }} />
        {totIn > 0 && (
          <div style={{ position: "absolute", left: 0, right: 0, top: 336, display: "flex", justifyContent: "center", alignItems: "flex-start", opacity: totIn, transform: `scale(${0.9 + 0.1 * totIn})` }}>
            <span style={{ fontFamily: BEB, fontSize: 130, lineHeight: `${130 * 1.15}px`, color: C.coral }}>−</span>
            <Slots slots={[4 * tot, 0, 0, 0]} commas={[1]} size={130} col={C.coral} />
          </div>
        )}
        <div style={{ position: "absolute", left: 0, right: 0, top: 506, textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: 28, letterSpacing: "0.14em", color: C.white, opacity: p(t, K.l4k + 0.5, 0.4) }}>REAL VALUE LOST / YEAR</div>
      </div>
    </>
  );
};

/** voice order: "Savings account" → "paisa badhaane ke liye nahi" → "sirf emergency fund" */
const Whisper: React.FC<{ t: number; u: number; drift: number }> = ({ t, u, drift }) => {
  const shield = sp(t, K.emerg + 0.1, { damping: 12, stiffness: 150 });
  const l1 = p(t, K.emerg + 0.3, 0.5);
  // "…badhaane ke liye" shows the claim plainly; "nahi," crosses it out (line draws across, ✗ draws in)
  const l2 = p(t, K.badh - 0.05, 0.5);
  const strike = p(t, K.nahi - 0.04, 0.34, INOUT);
  const l3 = p(t, K.emW - 0.05, 0.6);
  const mark = (ok: boolean, size: number, k = 1) => (
    <svg width={size} height={size} viewBox="-20 -20 40 40" style={{ flexShrink: 0, overflow: "visible", transform: `scale(${1 + 0.22 * Math.sin(Math.min(1, k) * Math.PI) * (ok ? 0 : 1)})` }}>
      <circle r={18} fill={ok ? "rgba(245,185,66,0.18)" : mixC([245, 247, 255, 0.06], [248, 113, 113, 0.16], k)} stroke={ok ? C.gold : mixC([245, 247, 255, 0.45], [248, 113, 113, 1], k)} strokeWidth={3} />
      {ok ? (
        <path d="M-9,1 L-3,7 L9,-6" fill="none" stroke={C.gold} strokeWidth={4.5} strokeLinecap="round" strokeLinejoin="round" />
      ) : (
        k > 0.001 && (
          <>
            <path d="M-7,-7 L7,7" stroke={C.coral} strokeWidth={4.5} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - Math.min(1, k * 1.6)} />
            <path d="M7,-7 L-7,7" stroke={C.coral} strokeWidth={4.5} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - Math.max(0, Math.min(1, k * 1.6 - 0.6))} />
          </>
        )
      )}
    </svg>
  );
  return (
    <AbsoluteFill style={{ opacity: Math.min(1, u * 1.3) }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transform: `scale(${drift})`, transformOrigin: "540px 920px" }}>
        <div style={{ position: "absolute", left: 540 - 140, top: 470, width: 280, height: 280, transform: `scale(${shield})` }}>
          <div style={{ position: "absolute", inset: -60, borderRadius: "50%", background: "radial-gradient(circle, rgba(245,185,66,0.35), rgba(245,185,66,0) 65%)" }} />
          <svg width={280} height={280} viewBox="-70 -70 140 140">
            <defs>
              <linearGradient id="shG" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#FFE7A3" />
                <stop offset="0.5" stopColor={C.gold} />
                <stop offset="1" stopColor="#B07A16" />
              </linearGradient>
            </defs>
            <path d="M0,-60 C20,-48 38,-44 52,-44 C52,0 40,36 0,60 C-40,36 -52,0 -52,-44 C-38,-44 -20,-48 0,-60 Z" fill="url(#shG)" stroke="#FFF3CF" strokeWidth={3} />
            <path d="M-24,-2 C-20,-22 20,-22 24,-2 Z" fill="#0B1636" />
            <path d="M0,-2 L0,22 C0,28 -8,28 -8,22" fill="none" stroke="#0B1636" strokeWidth={4} strokeLinecap="round" />
            <path d="M0,-20 L0,-26" stroke="#0B1636" strokeWidth={4} strokeLinecap="round" />
          </svg>
        </div>
        <div style={{ position: "absolute", left: 40, width: 1000, top: 816, display: "flex", flexDirection: "column", alignItems: "center", fontFamily: SANS, fontWeight: 800, letterSpacing: "-0.02em" }}>
          <div style={{ fontSize: 68, color: C.white, opacity: l1, transform: `translateY(${(1 - l1) * 30}px)` }}>Savings Account</div>
          <div style={{ display: "flex", alignItems: "center", gap: 16, marginTop: 22, fontSize: 48, color: mixC([245, 247, 255, 0.9], [248, 113, 113, 1], strike), opacity: l2, transform: `translateY(${(1 - l2) * 30}px)` }}>
            {mark(false, 54, strike)}
            <span style={{ position: "relative", display: "inline-block" }}>
              For Growing Wealth
              {strike > 0.001 && <span style={{ position: "absolute", left: -6, top: "54%", height: 5, width: `calc((100% + 12px) * ${strike.toFixed(4)})`, marginTop: -2.5, borderRadius: 3, background: C.coral }} />}
            </span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 18, marginTop: 20, fontSize: 74, color: C.gold, opacity: l3, transform: `translateY(${(1 - l3) * 30}px) scale(${0.92 + 0.08 * sp(t, K.emW - 0.05)})`, filter: "drop-shadow(0 0 24px rgba(245,185,66,0.35))" }}>
            {mark(true, 76)}
            <span>Emergency Fund Only</span>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ===================================================================== SCENE 8 — OUTRO */
const Book: React.FC<{ t: number }> = ({ t }) => {
  const W = 360;
  const H = 500;
  const D = 64;
  const ry = -26 + 8 * Math.sin(t * 0.9);
  const face: React.CSSProperties = { position: "absolute", backfaceVisibility: "hidden", WebkitBackfaceVisibility: "hidden" };
  return (
    <div style={{ width: W, height: H, perspective: 1800 }}>
      <div style={{ position: "relative", width: W, height: H, transformStyle: "preserve-3d", transform: `rotateY(${ry}deg) rotateX(${6 + 2 * Math.sin(t * 1.3)}deg)` }}>
        {/* pages edge */}
        <div style={{ ...face, left: W - D / 2 - 6, top: 8, width: D - 6, height: H - 16, transform: `rotateY(90deg) translateZ(${0}px)`, background: "repeating-linear-gradient(90deg, #FFF8E8 0 3px, #E9DFC8 3px 5px)" }} />
        {/* spine */}
        <div style={{ ...face, left: -D / 2, top: 0, width: D, height: H, transform: "rotateY(-90deg)", background: "linear-gradient(90deg, #0A1A4A, #13286B)", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ transform: "rotate(90deg)", whiteSpace: "nowrap", fontFamily: BEB, fontSize: 30, color: C.gold, letterSpacing: "0.1em" }}>BEAT INFLATION</div>
        </div>
        {/* back cover */}
        <div style={{ ...face, inset: 0, transform: `translateZ(${-D / 2}px) rotateY(180deg)`, background: "#0A1A4A", borderRadius: "4px 14px 14px 4px" }} />
        {/* front cover */}
        <div style={{ ...face, inset: 0, transform: `translateZ(${D / 2}px)`, borderRadius: "4px 14px 14px 4px", background: "linear-gradient(150deg, #1C3A94 0%, #0E2160 55%, #0A1A4A 100%)", boxShadow: "inset 8px 0 0 rgba(0,0,0,0.25)", overflow: "hidden" }}>
          <div style={{ position: "absolute", inset: 16, border: "2px solid rgba(245,185,66,0.6)", borderRadius: 10 }} />
          <div style={{ position: "absolute", left: 0, right: 0, top: 46, textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: 18, letterSpacing: "0.2em", color: "rgba(245,247,255,0.7)" }}>@niks.finance</div>
          {/* emblem: samosa → rocket */}
          <svg width={240} height={150} viewBox="0 0 240 150" style={{ position: "absolute", left: 60, top: 92 }}>
            <g transform="translate(14,48) scale(0.7)">
              <path d="M50,6 C56,6 60,10 63,16 L92,70 C96,78 92,86 82,86 L18,86 C8,86 4,78 8,70 L37,16 C40,10 44,6 50,6 Z" fill="#E59B2C" stroke="#FFE7A3" strokeWidth={3} />
            </g>
            <path d="M92,82 C110,82 120,82 136,82" stroke={C.gold} strokeWidth={5} strokeLinecap="round" />
            <path d="M130,72 L144,82 L130,92" fill="none" stroke={C.gold} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
            <g transform="translate(190,78) rotate(40)">
              <path d="M0,-46 C14,-32 16,-8 12,16 L-12,16 C-16,-8 -14,-32 0,-46 Z" fill="#F5F7FF" stroke={C.gold} strokeWidth={3} />
              <circle cx={0} cy={-14} r={6} fill="#3B82F6" stroke={C.gold} strokeWidth={2} />
              <path d="M-12,4 L-22,22 L-10,16 Z M12,4 L22,22 L10,16 Z" fill={C.coral} />
              <path d="M-7,18 C-6,30 0,38 0,38 C0,38 6,30 7,18 Z" fill={C.gold} />
            </g>
          </svg>
          <div style={{ position: "absolute", left: 0, right: 0, top: 262, textAlign: "center", fontFamily: BEB, fontSize: 76, lineHeight: 0.95, background: "linear-gradient(100deg, #C98A2E, #FFE7A3 50%, #F5B942)", WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }}>
            BEAT
            <br />
            INFLATION
          </div>
          <div style={{ position: "absolute", left: 40, right: 40, top: 420, height: 2, background: "rgba(245,185,66,0.5)" }} />
          <div style={{ position: "absolute", left: 0, right: 0, top: 436, textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: 20, letterSpacing: "0.16em", color: C.white }}>SMART MONEY GUIDE</div>
        </div>
      </div>
    </div>
  );
};

/** perspective floor: converging lines + receding rows that scroll toward the camera */
const Floor: React.FC<{ t: number; op: number }> = ({ t, op }) => {
  const VX = 540;
  const VY = 880; // vanishing point (just behind the book)
  const TOP = 1030;
  const BOT = 1460;
  const H0 = BOT - VY;
  const rows = Array.from({ length: 9 }).map((_, k) => {
    const z = 1 + (k + 1 - ((t * 0.45) % 1)) * 0.55;
    return { y: VY + H0 / z, o: Math.min(1, 1.6 / z) };
  });
  return (
    <svg width={1080} height={BOT - TOP} viewBox={`0 ${TOP} 1080 ${BOT - TOP}`} style={{ position: "absolute", left: 0, top: TOP, opacity: op }}>
      <defs>
        <linearGradient id="floorFade" x1="0" y1={TOP} x2="0" y2={BOT} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.35" stopColor="#fff" stopOpacity="1" />
          <stop offset="1" stopColor="#fff" stopOpacity="1" />
        </linearGradient>
        <mask id="floorMask">
          <rect x={0} y={TOP} width={1080} height={BOT - TOP} fill="url(#floorFade)" />
        </mask>
      </defs>
      <g mask="url(#floorMask)" stroke="rgba(59,130,246,0.38)" strokeWidth={2.2} fill="none">
        {Array.from({ length: 17 }).map((_, i) => {
          const bx = VX + (i - 8) * 150;
          const k = (TOP - VY) / H0;
          return <path key={i} d={`M${VX + (bx - VX) * k},${TOP} L${bx},${BOT}`} />;
        })}
        {rows.filter((r) => r.y >= TOP && r.y <= BOT).map((r, i) => (
          <path key={i} d={`M0,${r.y} L1080,${r.y}`} opacity={r.o} />
        ))}
      </g>
    </svg>
  );
};

const PROF = { x: 140, y: 1000, w: 800, h: 420 };
const FOLLOW_BTN = { x: 210, y: 296, w: 380, h: 96 }; // inside the profile card
const SceneOutro: React.FC<{ t: number }> = ({ t }) => {
  // soft-edged wipe (a 180 px feather instead of a hard clip line)
  const edge = wipeEdge(t);
  const wipeMask = edge > -WIPE_FEATHER + 0.5 ? `linear-gradient(to bottom, transparent ${(edge - WIPE_FEATHER).toFixed(1)}px, black ${(edge + WIPE_FEATHER).toFixed(1)}px)` : undefined;
  const bookU = sp(t, K.beat + 0.15, { damping: 13, stiffness: 120 });
  const fl = Math.sin(t * 1.6) * 14;
  const barU = sp(t, K.comment - 0.2);
  const barOut = p(t, K.cta - 0.1, 0.3, INOUT);
  const typed = Math.round(lerp(0, 9, p(t, K.kw - 0.2, 0.6, Easing.bezier(0.45, 0, 0.55, 1))));
  const sent = p(t, K.kw + 0.45, 0.3);
  const r = rack(t, [[K.cta - 0.05, 99]]);
  const prof = sp(t, K.cta + 0.1, { damping: 13, stiffness: 150 });
  const press = p(t, CLICK - 0.06, 0.06) * (1 - p(t, CLICK + 0.04, 0.12));
  const followed = t >= CLICK + 0.02;
  const curIn = p(t, K.follow - 0.25, 0.6);
  const btnX = PROF.x + FOLLOW_BTN.x + FOLLOW_BTN.w * 0.55;
  const btnY = PROF.y + FOLLOW_BTN.y + FOLLOW_BTN.h * 0.55;
  const curX = lerp(1000, btnX, curIn);
  const curY = lerp(1500, btnY, curIn);
  return (
    <AbsoluteFill style={wipeMask ? { maskImage: wipeMask, WebkitMaskImage: wipeMask } : undefined}>
      <WarmBG t={t} />
      <Floor t={t} op={p(t, K.beat, 0.6)} />
      {/* soft focus only: the book stays readable behind the profile card on the end frame */}
      <AbsoluteFill style={{ ...stageMask, ...focus(r, 8, 0.9) }}>
        {/* book */}
        <div style={{ position: "absolute", left: 540 - 180, top: 470 + fl + (1 - bookU) * 300, opacity: Math.min(1, bookU * 1.5), transform: `scale(${0.85 + 0.15 * bookU})` }}>
          <Book t={t} />
        </div>
        <div style={{ position: "absolute", left: 540 - 170, top: 1010, width: 340, height: 40, borderRadius: "50%", background: "radial-gradient(ellipse, rgba(20,30,70,0.28), rgba(20,30,70,0) 70%)", transform: `scale(${1 - fl / 80})`, opacity: bookU }} />
        {/* comment bar — hands over to the profile card on "aur abhi follow karo" */}
        {barU > 0 && barOut < 1 && (
          <div style={{ position: "absolute", left: 90, top: 1130, width: 900, height: 120, ...glassLight(60), display: "flex", alignItems: "center", gap: 20, padding: "0 20px 0 26px", transform: `translateY(${(1 - barU) * 80 + 40 * barOut}px)`, opacity: Math.min(1, barU * 1.5) * (1 - barOut) }}>
            <div style={{ width: 72, height: 72, borderRadius: 36, background: "linear-gradient(135deg, #F5B942, #E07A2C)", flexShrink: 0 }} />
            <div style={{ flex: 1, fontFamily: SANS, fontWeight: 800, fontSize: 44, color: typed ? C.ink : "rgba(20,26,46,0.35)", letterSpacing: typed ? "0.04em" : 0 }}>
              {typed ? "INFLATION".slice(0, typed) : "Add a comment…"}
              {typed > 0 && typed < 9 && <span style={{ display: "inline-block", width: 4, height: 46, marginLeft: 4, background: C.blue, verticalAlign: "middle" }} />}
            </div>
            <div style={{ width: 84, height: 84, borderRadius: 42, background: sent > 0 ? C.teal : C.blue, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${1 + 0.15 * Math.sin(sent * Math.PI)})` }}>
              {sent > 0.5 ? (
                <svg width={44} height={44} viewBox="0 0 40 40">
                  <path d="M10 21 L17 28 L30 13" fill="none" stroke="#fff" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              ) : (
                <svg width={40} height={40} viewBox="0 0 40 40">
                  <path d="M6 20 L34 7 L26 34 L19 23 Z" fill="#fff" />
                </svg>
              )}
            </div>
          </div>
        )}
      </AbsoluteFill>
      {/* profile card, below the book (rack focus pulls to it) */}
      {prof > 0 && (
        <div style={{ position: "absolute", left: PROF.x, top: PROF.y, width: PROF.w, height: PROF.h, ...glassLight(44), transform: `translateY(${(1 - prof) * 60}px) scale(${0.8 + 0.2 * prof})`, opacity: Math.min(1, prof * 1.5) }}>
          <div style={{ position: "absolute", left: 0, right: 0, top: 30, display: "flex", justifyContent: "center" }}>
            <div style={{ width: 132, height: 132, borderRadius: 66, padding: 6, background: `conic-gradient(${C.gold}, #E07A2C, ${C.blue}, ${C.gold})` }}>
              <div style={{ width: "100%", height: "100%", borderRadius: "50%", background: "linear-gradient(135deg, #0E2160, #1C3A94)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: BEB, fontSize: 74, color: C.gold }}>N</div>
            </div>
          </div>
          <div style={{ position: "absolute", left: 0, right: 0, top: 176, textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: 48, color: C.ink, letterSpacing: "-0.02em" }}>@niks.finance</div>
          <div style={{ position: "absolute", left: 0, right: 0, top: 240, textAlign: "center", fontFamily: SANS, fontWeight: 700, fontSize: 28, color: C.inkSub }}>Smart Money · Zero Traps</div>
          <div style={{ position: "absolute", left: FOLLOW_BTN.x, top: FOLLOW_BTN.y, width: FOLLOW_BTN.w, height: FOLLOW_BTN.h, borderRadius: FOLLOW_BTN.h / 2, background: followed ? C.emerald : C.blue, boxShadow: followed ? "0 16px 40px rgba(45,212,191,0.45)" : "0 16px 40px rgba(59,130,246,0.45)", display: "flex", alignItems: "center", justifyContent: "center", gap: 14, fontFamily: SANS, fontWeight: 800, fontSize: 42, color: followed ? "#053B35" : "#fff", transform: `scale(${1 - 0.06 * press + (followed ? 0.06 * Math.sin(p(t, CLICK, 0.35) * Math.PI) : 0)})` }}>
            {followed ? "Following ✓" : "Follow"}
          </div>
          <Ripple x={FOLLOW_BTN.x + FOLLOW_BTN.w * 0.55} y={FOLLOW_BTN.y + FOLLOW_BTN.h * 0.55} t={t} at={CLICK} col={C.emerald} />
        </div>
      )}
      {t > K.follow - 0.3 && <Cursor x={curX} y={curY} press={press} op={curIn * (1 - p(t, CLICK + 0.9, 0.4))} />}
    </AbsoluteFill>
  );
};

/* ===================================================================== GRAIN */
const Grain: React.FC<{ f: number; dark: boolean }> = ({ f, dark }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: dark ? 0.02 : 0.015, mixBlendMode: "overlay", pointerEvents: "none" }}>
    <filter id="grainI">
      <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={Math.floor(f / 3) % 9} />
    </filter>
    <rect width={1080} height={1920} filter="url(#grainI)" />
  </svg>
);

/* ===================================================================== THE REEL */
const SCENES: [number, number, React.FC<{ t: number }>, number][] = [
  [0, K.past + 0.3, SceneHook, 0.3],
  [K.past - 0.28, WHIP + WHIP_D + 0.05, SceneSplit, 0.3],
  [WHIP, K.game + 0.5, SceneTalk, 0.01], // enters by whip-pan, not a crossfade
  [DATA_START, WIPE + 0.8, SceneData, 0.01],
  [WIPE, 999, SceneOutro, 0.01],
];

/** times at which an eased roll of `steps` digits lands on each whole digit (one tick per digit) */
const solveEase = (e: (x: number) => number, y: number) => {
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 30; i++) {
    const m = (lo + hi) / 2;
    if (e(m) < y) lo = m;
    else hi = m;
  }
  return (lo + hi) / 2;
};
const ticks = (a: number, d: number, steps: number, vol: number) =>
  Array.from({ length: steps }).map((_, k) => [a + d * solveEase(INOUT, Math.min(0.985, (k + 1) / steps)), "tick", vol] as [number, string, number]);

const SFX: [number, string, number, number?][] = [
  [0.0, "sizzle", 0.16, 5.4],
  [0.02, "whoosh", 0.35],
  ...TOSS.map((a) => [a + FLIGHT, "pop", 0.35] as [number, string, number]),
  [K.infl - 0.05, "impact", 0.5],
  [K.samjhaya, "chime", 0.35],
  [K.sec60 - 0.15, "tick", 0.45],
  [K.sec60 + 0.25, "tick", 0.35],
  [K.past - 0.3, "whoosh2", 0.45],
  [K.note1 - 0.1, "cash", 0.35],
  ...Array.from({ length: 10 }).map((_, i) => [K.ten + i * 0.07, "pop", 0.22] as [number, string, number]),
  [K.ten + 0.6, "ding", 0.35],
  [K.today - 0.15, "whoosh", 0.5],
  [K.today + 0.35, "tick", 0.45],
  [K.today + 0.6, "stamp", 0.35],
  [K.note2 - 0.1, "cash", 0.3],
  ...Array.from({ length: 5 }).map((_, i) => [K.five + i * 0.07, "pop", 0.25] as [number, string, number]),
  [K.five + 0.3, "buzz", 0.35],
  [K.five + 1.0, "whoosh", 0.22],
  [K.five + 1.3, "pop", 0.3],
  [WHIP - 0.02, "whoosh2", 0.5],
  [WHIP + 0.38, "pop", 0.4],
  [K.laugh - 0.05, "whoosh", 0.25],
  [K.power + 0.05, "pop", 0.4],
  [K.taakat - 0.05, "glass", 0.45],
  [K.aadhi, "lowhit", 0.5],
  [K.aadhi + 0.3, "stamp", 0.4],
  [K.truth, "swell", 0.3],
  [K.game, "whoosh2", 0.45],
  [K.game + 0.25, "subdrop", 0.5],
  [K.savings + 0.05, "click", 0.3],
  [K.lakh - 0.2, "whoosh", 0.35],
  [K.lakh + 0.3, "pop", 0.35],
  [K.lakhW, "pop", 0.2],
  [K.interest - 0.2, "pop", 0.22],
  ...ticks(K.interest - 0.02, 1.08, 11, 0.22),
  [K.p3 - 0.05, "ding", 0.4],
  ...ticks(K.b103 - 0.5, 1.1, 3, 0.4),
  [K.b103 + 0.7, "coin", 0.45],
  [K.b103 + 0.75, "chime", 0.35],
  [K.good, "pop", 0.35],
  [K.infl7, "riser", 0.35],
  [K.p7, "alarm", 0.3],
  [K.cost, "counter", 0.14, K.c107 - K.cost],
  [K.c107 - 0.1, "impact", 0.5],
  [K.gave - 0.1, "whoosh2", 0.4],
  [K.g3k - 0.1, "pop", 0.4],
  [K.t7k - 0.1, "stamp", 0.5],
  [K.t7k, "thump", 0.45],
  ...ticks(K.l4k - 0.4, 0.75, 4, 0.42),
  [K.l4k + 0.5, "lowhit", 0.55],
  [K.emerg - 0.05, "subdrop", 0.6],
  [K.emerg + 0.1, "swell", 0.3],
  [K.nahi - 0.02, "thump", 0.4],
  [K.emW, "chime", 0.35],
  [WIPE, "whoosh", 0.45],
  [WIPE + 0.1, "swell", 0.35],
  [K.beat + 0.15, "powerup", 0.35],
  [K.comment - 0.2, "pop", 0.35],
  ...Array.from({ length: 9 }).map((_, i) => [K.kw - 0.2 + i * 0.067, "key", 0.3] as [number, string, number]),
  [K.kw + 0.45, "ding", 0.4],
  [K.cta, "whoosh2", 0.4],
  [CLICK, "click", 0.6],
  [CLICK + 0.1, "bell", 0.45],
];

export const InflationReel: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  return (
    <AbsoluteFill style={{ background: "#F4F2EE" }}>
      {SCENES.filter(([a, b]) => t >= a && t < b).map(([a, b, S, fi], i) => (
        // cross-dissolves ease in-out (an ease-out fade does ~70 % of the change in 3 frames and reads as a cut);
        // a scene marked as a cut (fi ≤ 0.02) is fully opaque from its first frame — a sub-frame fade would leave one
        // frame where it is almost invisible
        <AbsoluteFill key={a} style={{ opacity: i === 0 || fi <= 0.02 ? 1 : Math.min(p(t, a, fi, INOUT), 1 - p(t, b - 0.01, 0.01, INOUT)) }}>
          <S t={t} />
        </AbsoluteFill>
      ))}
      <TopZone t={t} />
      <Captions t={t} />
      <Progress t={t} />
      <Grain f={f} dark={uiDark(t) >= 0.5} />
      <Audio src={staticFile("inflation/vo.mp3")} />
      <Audio
        src={staticFile("inflation/music.wav")}
        volume={(fr) => {
          const s = fr / FPS;
          const dip = s > K.emerg - 0.1 && s < WIPE ? 0.3 : 1;
          return 0.12 * dip * interpolate(s, [0, 0.6, T.duration, INFLATION_SEC], [0, 1, 1, 0], clamp);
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
