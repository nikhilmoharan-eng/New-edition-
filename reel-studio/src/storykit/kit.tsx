import React from "react";
import { Audio } from "@remotion/media";
import { loadFont } from "@remotion/fonts";
import { AbsoluteFill, Easing, interpolate, Sequence, spring, staticFile, useCurrentFrame } from "remotion";

/*
 * storykit — the shared pieces of the channel's animated story reels (1080x1920, 60 fps).
 * Extracted from ../inflation/InflationReel.tsx; that file stays the full reference for story scenes.
 * How to use it: .claude/skills/animated-story-reels/SKILL.md, starting point: ./StarterReel.tsx
 *
 * ZONES (screen px)   TOP 120–360 pill + headline   ·   CENTER 390–1450 stage   ·   BOTTOM 1520–1780 captions + progress
 */
for (const wt of ["500", "600", "700", "800"]) loadFont({ family: "PJS", url: staticFile(`fonts/plus-jakarta-sans-latin-${wt}-normal.woff2`), weight: wt });
for (const wt of ["600", "700", "800"]) loadFont({ family: "PJSX", url: staticFile(`fonts/plus-jakarta-sans-latin-ext-${wt}-normal.woff2`), weight: wt });
loadFont({ family: "BEB", url: staticFile("fonts/bebas-neue-latin-400-normal.woff2"), weight: "400" });
loadFont({ family: "BEBX", url: staticFile("fonts/bebas-neue-latin-ext-400-normal.woff2"), weight: "400" });
for (const wt of ["700", "800"]) loadFont({ family: "MUK", url: staticFile(`fonts/mukta-devanagari-${wt}-normal.woff2`), weight: wt });

export const FPS = 60;
/* ===================================================================== TOKENS */
export const SANS = "PJS, PJSX, Inter, 'DejaVu Sans', sans-serif";
export const BEB = "BEB, BEBX, PJSX, sans-serif";
export const DEV = "MUK, PJS, PJSX, sans-serif";
export const C = {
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
/* ===================================================================== MOTION */
export const E = Easing.bezier(0.16, 1, 0.3, 1);
export const POPE = Easing.bezier(0.34, 1.56, 0.64, 1);
export const INOUT = Easing.bezier(0.65, 0, 0.35, 1);
export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const p = (t: number, a: number, d = 0.5, e = E) => interpolate(t, [a, a + d], [0, 1], { ...clamp, easing: e });
export const sp = (t: number, a: number, cfg: Partial<{ damping: number; stiffness: number; mass: number }> = {}) =>
  t < a ? 0 : spring({ frame: (t - a) * FPS, fps: FPS, config: { damping: 14, stiffness: 160, mass: 0.9, ...cfg } });
export const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
/** focus pulls ease in AND out (an ease-out pull snaps most of the blur in 3 frames) */
export const rack = (t: number, wins: [number, number][]) => Math.max(0, ...wins.map(([a, b]) => Math.min(p(t, a, 0.4, INOUT), 1 - p(t, b, 0.35, INOUT))));
export const focus = (r: number, blur = 14, bright = 0.7): React.CSSProperties => (r < 0.005 ? {} : { filter: `blur(${blur * r}px) brightness(${1 - (1 - bright) * r})` });
export const bez = (a: number, b: number, c: number, d: number, u: number) => (1 - u) ** 3 * a + 3 * (1 - u) ** 2 * u * b + 3 * (1 - u) * u * u * c + u ** 3 * d;
/** a quick jolt: up in 0.08 s, settles over d */
export const bump = (t: number, a: number, d: number) => (t < a ? 0 : p(t, a, 0.08) * (1 - p(t, a + 0.08, d, INOUT)));
export const inr = (v: number) => "₹" + Math.round(v).toLocaleString("en-IN");
type RGBA = [number, number, number, number];
export const mixC = (a: RGBA, b: RGBA, u: number) =>
  `rgba(${Math.round(lerp(a[0], b[0], u))},${Math.round(lerp(a[1], b[1], u))},${Math.round(lerp(a[2], b[2], u))},${lerp(a[3], b[3], u).toFixed(3)})`;
/* ===================================================================== BACKGROUNDS + GLASS */
export const WarmBG: React.FC<{ t: number }> = ({ t }) => (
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
export const DarkBG: React.FC<{ t: number; beams?: number }> = ({ t, beams = 0 }) => (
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
/** perspective floor: converging lines + receding rows that scroll toward the camera */
export const Floor: React.FC<{ t: number; op: number }> = ({ t, op }) => {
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
export const Grain: React.FC<{ f: number; dark: boolean }> = ({ f, dark }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: dark ? 0.02 : 0.015, mixBlendMode: "overlay", pointerEvents: "none" }}>
    <filter id="grainI">
      <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={Math.floor(f / 3) % 9} />
    </filter>
    <rect width={1080} height={1920} filter="url(#grainI)" />
  </svg>
);
export const stageMask: React.CSSProperties = {
  maskImage: "linear-gradient(to bottom, transparent 384px, black 420px, black 1430px, transparent 1462px)",
  WebkitMaskImage: "linear-gradient(to bottom, transparent 384px, black 420px, black 1430px, transparent 1462px)",
};
export const glassDark = (r = 32): React.CSSProperties => ({
  background: "rgba(15,23,42,0.68)",
  backdropFilter: "blur(20px)",
  border: "1px solid rgba(255,255,255,0.16)",
  borderRadius: r,
  boxShadow: "0 30px 80px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.18)",
});
export const glassLight = (r = 32): React.CSSProperties => ({
  background: "linear-gradient(160deg, rgba(255,255,255,0.9), rgba(255,255,255,0.62))",
  backdropFilter: "blur(20px)",
  border: "1.5px solid rgba(255,255,255,0.95)",
  borderRadius: r,
  boxShadow: "0 24px 60px rgba(60,40,10,0.18), inset 0 1px 0 rgba(255,255,255,1)",
});

/* ===================================================================== SMALL PIECES */
/** stylised rupee note (no real-currency artwork); split 0→1 tears it in half */
export const Note: React.FC<{ w: number; h: number; value?: string; dimRight?: number; split?: number }> = ({ w: W, h: H, value = "100", dimRight = 0, split = 0 }) => {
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
      <div style={{ position: "absolute", left: 26, top: 18, fontFamily: BEB, fontSize: H * 0.2, color: "#4B2E83" }}>{value}</div>
      <div style={{ position: "absolute", right: 26, bottom: 14, fontFamily: BEB, fontSize: H * 0.2, color: "#4B2E83" }}>{value}</div>
      <div style={{ position: "absolute", left: 0, width: W, top: H * 0.26, textAlign: "center", fontFamily: BEB, fontSize: H * 0.44, color: "#3B1F70", letterSpacing: "0.02em" }}>₹{value}</div>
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
export const Cursor: React.FC<{ x: number; y: number; press: number; op: number }> = ({ x, y, press, op }) => (
  <svg width={90} height={90} viewBox="0 0 30 30" style={{ position: "absolute", left: x - 8, top: y - 6, opacity: op, transform: `scale(${1 - 0.18 * press})`, transformOrigin: "8px 6px", filter: "drop-shadow(0 8px 14px rgba(0,0,0,0.35))" }}>
    <path d="M3 2 L3 24 L9 18.5 L13 27 L17 25.3 L13 17 L21 17 Z" fill="#fff" stroke="#141A2E" strokeWidth={1.6} strokeLinejoin="round" />
  </svg>
);
export const Ripple: React.FC<{ x: number; y: number; t: number; at: number; col?: string }> = ({ x, y, t, at, col = "#fff" }) => {
  const u = p(t, at, 0.6);
  if (t < at || u >= 1) return null;
  return <div style={{ position: "absolute", left: x - 70 * u, top: y - 70 * u, width: 140 * u, height: 140 * u, borderRadius: "50%", border: `4px solid ${col}`, opacity: 1 - u }} />;
};
export const Pill: React.FC<{ col: string; children: React.ReactNode; style?: React.CSSProperties; solid?: boolean }> = ({ col, children, style, solid }) => (
  <div style={{ display: "inline-flex", alignItems: "center", gap: 10, padding: "12px 24px", borderRadius: 999, background: solid ? col : `${col}26`, border: `2px solid ${col}`, color: solid ? "#fff" : col, fontFamily: SANS, fontWeight: 800, fontSize: 28, whiteSpace: "nowrap", ...style }}>
    {children}
  </div>
);
export const Sparkles: React.FC<{ t: number; at: number; cx: number; cy: number; col?: string }> = ({ t, at, cx, cy, col = C.emerald }) => {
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
export const Slots: React.FC<{ slots: number[]; commas: number[]; size: number; col: string; prefix?: string }> = ({ slots, commas, size, col, prefix = "₹" }) => {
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
export const Bubble: React.FC<{ x: number; y: number; w: number; h: number; tail: [number, number]; u: number; children: React.ReactNode; out?: number }> = ({ x, y, w: W, h: H, tail, u, children, out = 0 }) => {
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
/** gradient text drawn in SVG (CSS background-clip:text is unreliable in the renderer) */
export const GoldText: React.FC<{ text: string; w: number; h: number; size: number; family: string; id: string; shine: number; y: number; weight?: number; spacing?: number; stroke?: number }> = ({ text, w: W, h: H, size, family, id, shine, y, weight = 400, spacing = 0, stroke = 4 }) => (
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
export const Steam: React.FC<{ x: number; y: number; t: number; n?: number; h?: number }> = ({ x, y, t, n = 5, h = 260 }) => (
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
export const Bulb: React.FC<{ x: number; y: number; t: number; i: number }> = ({ x, y, t, i }) => {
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
export const Masked: React.FC<{ text: string; t: number; at: number; color: string; size: number; stagger?: number; style?: React.CSSProperties }> = ({ text, t, at, color, size, stagger = 0.1, style }) => (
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
export const TopPill: React.FC<{ dark: boolean; dot: string; pin: number; pulse?: number; children: React.ReactNode }> = ({ dark, dot, pin, pulse = 0, children }) => (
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
/* ===================================================================== SOUND HELPERS */
/** times at which an eased roll of `steps` digits lands on each whole digit (one tick per digit) */
export const solveEase = (e: (x: number) => number, y: number) => {
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 30; i++) {
    const m = (lo + hi) / 2;
    if (e(m) < y) lo = m;
    else hi = m;
  }
  return (lo + hi) / 2;
};
export const ticks = (a: number, d: number, steps: number, vol: number) =>
  Array.from({ length: steps }).map((_, k) => [a + d * solveEase(INOUT, Math.min(0.985, (k + 1) / steps)), "tick", vol] as [number, string, number]);

/* ===================================================================== STORY: everything that depends on the voice */
export type Word = { text: string; start: number; end: number };
export type Timeline = { title: string; duration: number; lines: { id: string; show: string; start: number; end: number; words: Word[] }[] };
/** one headline: pill (dot colour) + line 1 (ink) + line 2 (accent c2) */
export type Top = { a: number; b: number; pill: string; dot: string; l1: string; l2?: string; c2?: string; dark: boolean };
/** [start, end, component, fade-in seconds] — a fade of 0.02 or less is a hard cut */
export type Scene = [number, number, React.FC<{ t: number }>, number];
/** [time, file in public/sfx-earshot, volume, optional length in seconds] */
export type Sfx = [number, string, number, number?];

const TOP_OUT = 0.25;
const WIPE_FEATHER = 90;

/** word clock for a timeline: w(id, i) = when word i of a line starts (one frame early), st(id) = when the line starts */
export const wordClock = (tl: Timeline, tail = 1.7) => {
  const LN = Object.fromEntries(tl.lines.map((l) => [l.id, l]));
  const line = (id: string) => {
    if (!LN[id]) throw new Error(`storykit: no line "${id}" in the timeline (${Object.keys(LN).join(", ")})`);
    return LN[id];
  };
  return {
    w: (id: string, i: number) => {
      const wd = line(id).words[i];
      if (!wd) throw new Error(`storykit: line "${id}" has ${line(id).words.length} words, no index ${i}`);
      return wd.start - 0.02;
    },
    st: (id: string) => line(id).start,
    /** length of the reel in seconds: voice + tail */
    sec: Math.ceil((tl.duration + tail) * 10) / 10,
    /** is one of these lines mid-word? */
    talking: (t: number, ids: string[]) => ids.some((id) => line(id).words.some((wd) => t >= wd.start - 0.02 && t < wd.end - 0.03)),
  };
};
/** mouth opening while a character talks: talkOpen(t, clock.talking(t, ["line-id"])) */
export const talkOpen = (t: number, on: boolean) => (on ? 0.18 + 0.5 * Math.abs(Math.sin(t * 13.5)) * (0.6 + 0.4 * Math.abs(Math.sin(t * 5.1))) : 0);

/**
 * The light → dark → light arc. `dark` = the lights go down (0.5 s); `wipe` = a soft-edged wipe brings the daylight back.
 * uiDark(t) is what captions and progress bar follow, so they always match the background right behind them.
 */
export const lightArc = (dark: number, wipe: number) => {
  const darkIn = (t: number) => p(t, dark, 0.5, INOUT);
  const wipeEdge = (t: number) => lerp(1920 + WIPE_FEATHER, -WIPE_FEATHER, p(t, wipe, 0.6, Easing.bezier(0.7, 0, 0.2, 1)));
  return {
    darkIn,
    uiDark: (t: number) => (t < wipe ? darkIn(t) : interpolate(wipeEdge(t), [1540, 1720], [0, 1], clamp)),
    /** put this on the root of the scene that wipes in (a 180 px feather instead of a hard clip line) */
    wipeMask: (t: number): React.CSSProperties => {
      const edge = wipeEdge(t);
      if (edge <= -WIPE_FEATHER + 0.5) return {};
      const m = `linear-gradient(to bottom, transparent ${(edge - WIPE_FEATHER).toFixed(1)}px, black ${(edge + WIPE_FEATHER).toFixed(1)}px)`;
      return { maskImage: m, WebkitMaskImage: m };
    },
  };
};

/** headlines: strictly sequential; neighbours with the same pill text share one pill (only its dot changes) */
const TopZone: React.FC<{ t: number; tops: Top[] }> = ({ t, tops }) => {
  const groups: { a: number; b: number; pill: string; dark: boolean; items: Top[] }[] = [];
  for (const e of tops) {
    const last = groups[groups.length - 1];
    if (last && last.pill === e.pill) {
      last.b = e.b;
      last.items.push(e);
    } else groups.push({ a: e.a, b: e.b, pill: e.pill, dark: e.dark, items: [e] });
  }
  return (
    <>
      {groups.filter((g) => t > g.a - 0.05 && t < g.b + TOP_OUT + 0.05).map((g) => {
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
      {tops.filter((e) => e.l1 && t > e.a - 0.05 && t < e.b + TOP_OUT + 0.05).map((e) => {
        const out = p(t, e.b, TOP_OUT, INOUT);
        const ink = e.dark ? C.white : C.ink;
        const size = Math.max(e.l1.length, (e.l2 || "").length) > 15 ? 64 : 72;
        return (
          <div key={`h${e.a}`} style={{ position: "absolute", top: 204, left: 40, width: 1000, fontFamily: SANS, fontWeight: 800, fontSize: size, letterSpacing: "-0.03em", lineHeight: 1.0, textAlign: "center", opacity: 1 - out, transform: `translateY(${-24 * out}px)` }}>
            <Masked text={e.l1} t={t} at={e.a + 0.05} color={ink} size={size} />
            {e.l2 && <Masked text={e.l2} t={t} at={e.a + 0.05 + e.l1.split(" ").length * 0.1} color={e.c2 || ink} size={size} />}
          </div>
        );
      })}
    </>
  );
};

type Chunk = { words: Word[]; start: number; end: number };
/** captions of 3–4 words, broken at punctuation */
export const captionChunks = (tl: Timeline): Chunk[] => {
  const out: Chunk[] = [];
  for (const l of tl.lines) {
    let cur: Word[] = [];
    const push = () => {
      if (cur.length) out.push({ words: cur, start: cur[0].start, end: cur[cur.length - 1].end });
      cur = [];
    };
    l.words.forEach((wd, i) => {
      cur.push(wd);
      const left = l.words.length - 1 - i;
      if (/[,.?!…—"”]$/.test(wd.text) || (cur.length >= 3 && left !== 1) || cur.length >= 4) push();
    });
    push();
  }
  return out.map((c, i) => ({ ...c, end: Math.min(out[i + 1]?.start ?? 999, c.end + 0.6) }));
};

/** m: 0 = light UI, 1 = dark UI (from lightArc().uiDark) */
const Captions: React.FC<{ t: number; chunks: Chunk[]; m: number }> = ({ t, chunks, m }) => {
  const c = chunks.find((x) => t >= x.start - 0.04 && t < x.end);
  if (!c) return null;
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

const Progress: React.FC<{ u: number; m: number }> = ({ u, m }) => (
  <div style={{ position: "absolute", left: 140, top: 1758, width: 800, height: 8, borderRadius: 4, background: mixC([20, 26, 46, 0.1], [255, 255, 255, 0.12], m) }}>
    <div style={{ position: "relative", width: `${u * 100}%`, height: "100%", borderRadius: 4, overflow: "hidden", background: `linear-gradient(90deg, ${C.gold}, #E07A2C)` }}>
      {m > 0.001 && <div style={{ position: "absolute", inset: 0, opacity: m, background: `linear-gradient(90deg, ${C.emerald}, ${C.gold}, ${C.coral})` }} />}
    </div>
  </div>
);

/** headline rules that are easy to break while editing times; throws in Studio/render instead of overlapping on screen */
const checkTops = (tops: Top[]) =>
  tops.forEach((e, i) => {
    const n = tops[i + 1];
    if (e.b <= e.a) throw new Error(`storykit: headline "${e.l1}" ends before it starts`);
    if (n && n.a < e.b + TOP_OUT) throw new Error(`storykit: headline "${n.l1}" starts before "${e.l1}" is gone (needs a ≥ previous b + 0.28)`);
  });

/** the whole reel: scenes + headline + captions + progress + grain + voice, music and effects */
export const makeStoryReel = (o: {
  timeline: Timeline;
  scenes: Scene[];
  tops: Top[];
  sfx: Sfx[];
  /** master level for all sound effects (1 = as listed) */
  sfxVolume?: number;
  uiDark: (t: number) => number;
  /** files in public/ ; leave vo out while the timeline is still a draft */
  vo?: string;
  music?: string;
  musicVolume?: number;
  /** quiet passage (e.g. the "remember this" line): music drops to 30 % */
  dip?: [number, number];
  /** extra layer in the top zone (custom hook title) */
  hook?: React.FC<{ t: number }>;
}): React.FC => {
  checkTops(o.tops);
  const { sec } = wordClock(o.timeline);
  const chunks = captionChunks(o.timeline);
  const Hook = o.hook;
  const StoryReel: React.FC = () => {
    const f = useCurrentFrame();
    const t = f / FPS;
    const m = o.uiDark(t);
    return (
      // the base follows the light/dark arc: with a light base, a cross-fade between two dark scenes dips to grey
      <AbsoluteFill style={{ background: mixC([244, 242, 238, 1], [3, 6, 20, 1], m) }}>
        {o.scenes.filter(([a, b]) => t >= a && t < b).map(([a, b, S, fi], i) => (
          // fades ease in-out (an ease-out fade reads as a cut); a cut (fi ≤ 0.02) is opaque from its first frame
          <AbsoluteFill key={a} style={{ opacity: i === 0 || fi <= 0.02 ? 1 : Math.min(p(t, a, fi, INOUT), 1 - p(t, b - 0.01, 0.01, INOUT)) }}>
            <S t={t} />
          </AbsoluteFill>
        ))}
        {Hook && <Hook t={t} />}
        <TopZone t={t} tops={o.tops} />
        <Captions t={t} chunks={chunks} m={m} />
        <Progress u={Math.min(1, t / o.timeline.duration)} m={m} />
        <Grain f={f} dark={m >= 0.5} />
        {o.vo && <Audio src={staticFile(o.vo)} />}
        {o.music && (
          <Audio
            src={staticFile(o.music)}
            volume={(fr) => {
              const s = fr / FPS;
              const dip = o.dip && s > o.dip[0] && s < o.dip[1] ? 0.3 : 1;
              return (o.musicVolume ?? 0.12) * dip * interpolate(s, [0, 0.6, o.timeline.duration, sec], [0, 1, 1, 0], clamp);
            }}
          />
        )}
        {o.sfx.map(([at, src, vol, dur], k) => (
          <Sequence key={k} from={Math.max(0, Math.round(at * FPS))} durationInFrames={Math.round((dur ?? 2.5) * FPS)}>
            <Audio src={staticFile(`sfx-earshot/${src}.wav`)} volume={vol * (o.sfxVolume ?? 1)} />
          </Sequence>
        ))}
      </AbsoluteFill>
    );
  };
  return StoryReel;
};

/* ===================================================================== CALL TO ACTION */
/** comment bar that types the keyword and sends it; `out` = when it leaves */
export const CommentBar: React.FC<{ t: number; at: number; typeAt: number; keyword: string; out: number; y?: number }> = ({ t, at, typeAt, keyword, out, y = 1130 }) => {
  const u = sp(t, at);
  const o = p(t, out, 0.3, INOUT);
  if (u <= 0 || o >= 1) return null;
  const typed = Math.round(lerp(0, keyword.length, p(t, typeAt, 0.6, Easing.bezier(0.45, 0, 0.55, 1))));
  const sent = p(t, typeAt + 0.65, 0.3);
  return (
    <div style={{ position: "absolute", left: 90, top: y, width: 900, height: 120, ...glassLight(60), display: "flex", alignItems: "center", gap: 20, padding: "0 20px 0 26px", transform: `translateY(${(1 - u) * 80 + 40 * o}px)`, opacity: Math.min(1, u * 1.5) * (1 - o) }}>
      <div style={{ width: 72, height: 72, borderRadius: 36, background: "linear-gradient(135deg, #F5B942, #E07A2C)", flexShrink: 0 }} />
      <div style={{ flex: 1, fontFamily: SANS, fontWeight: 800, fontSize: 44, color: typed ? C.ink : "rgba(20,26,46,0.35)", letterSpacing: typed ? "0.04em" : 0 }}>
        {typed ? keyword.slice(0, typed) : "Add a comment…"}
        {typed > 0 && typed < keyword.length && <span style={{ display: "inline-block", width: 4, height: 46, marginLeft: 4, background: C.blue, verticalAlign: "middle" }} />}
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
  );
};

/** profile card with a cursor that clicks Follow at `click` */
export const ProfileCard: React.FC<{ t: number; at: number; click: number; handle?: string; tagline?: string; y?: number }> = ({ t, at, click, handle = "@niks.finance", tagline = "Smart Money · Zero Traps", y = 1000 }) => {
  const X = 140;
  const B = { x: 210, y: 296, w: 380, h: 96 };
  const u = sp(t, at, { damping: 13, stiffness: 150 });
  if (u <= 0) return null;
  const press = p(t, click - 0.06, 0.06) * (1 - p(t, click + 0.04, 0.12));
  const done = t >= click + 0.02;
  const cur = p(t, click - 0.7, 0.6);
  return (
    <>
      <div style={{ position: "absolute", left: X, top: y, width: 800, height: 420, ...glassLight(44), transform: `translateY(${(1 - u) * 60}px) scale(${0.8 + 0.2 * u})`, opacity: Math.min(1, u * 1.5) }}>
        <div style={{ position: "absolute", left: 334, top: 30, width: 132, height: 132, borderRadius: 66, padding: 6, boxSizing: "border-box", background: `conic-gradient(${C.gold}, #E07A2C, ${C.blue}, ${C.gold})` }}>
          <div style={{ width: "100%", height: "100%", borderRadius: "50%", background: "linear-gradient(135deg, #0E2160, #1C3A94)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: BEB, fontSize: 74, color: C.gold }}>{handle.replace("@", "")[0].toUpperCase()}</div>
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 176, textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: 48, color: C.ink, letterSpacing: "-0.02em" }}>{handle}</div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 240, textAlign: "center", fontFamily: SANS, fontWeight: 700, fontSize: 28, color: C.inkSub }}>{tagline}</div>
        <div style={{ position: "absolute", left: B.x, top: B.y, width: B.w, height: B.h, borderRadius: B.h / 2, background: done ? C.emerald : C.blue, boxShadow: done ? "0 16px 40px rgba(45,212,191,0.45)" : "0 16px 40px rgba(59,130,246,0.45)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 800, fontSize: 42, color: done ? "#053B35" : "#fff", transform: `scale(${1 - 0.06 * press + (done ? 0.06 * Math.sin(p(t, click, 0.35) * Math.PI) : 0)})` }}>
          {done ? "Following ✓" : "Follow"}
        </div>
        <Ripple x={B.x + B.w * 0.55} y={B.y + B.h * 0.55} t={t} at={click} col={C.emerald} />
      </div>
      {t > click - 0.75 && <Cursor x={lerp(1000, X + B.x + B.w * 0.55, cur)} y={lerp(1500, y + B.y + B.h * 0.55, cur)} press={press} op={cur * (1 - p(t, click + 0.9, 0.4))} />}
    </>
  );
};
