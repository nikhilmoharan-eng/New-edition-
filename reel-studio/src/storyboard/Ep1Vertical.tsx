import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Easing, Img, interpolate, Sequence, spring, staticFile, useCurrentFrame } from "remotion";
import { BRAND as B } from "./Ep1Board";
import tl from "../timelines/meta-scale-hi.json";

/*
 * "The $14B Hire" (Hindi) 0:00–0:16.5, vertical 9:16 redesign.
 * Layout: big media zone on top (cards 920 px wide, y 300–1000) carries every frame;
 * type sits in a fixed zone below (y 1060–1500), inside the safe area (top 220, bottom 380).
 * Chapters get their own background colour, wiped in from the bottom.
 */
export const EP1V_SEC = 16.5;
const FPS = 30;
export const OUT = Easing.bezier(0.16, 1, 0.3, 1);
export const IN = Easing.bezier(0.7, 0, 0.84, 0);
export const INOUT = Easing.bezier(0.65, 0, 0.35, 1);
export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const M = (f: string) => staticFile(`meta-scale/media/${f}`);
export const p = (t: number, a: number, d: number, ease = OUT) => interpolate(t, [a, a + d], [0, 1], { ...clamp, easing: ease });
export const pop = (t: number, at: number, damping = 14) => spring({ frame: Math.round((t - at) * FPS), fps: FPS, config: { damping, stiffness: 180 } });
const L = Object.fromEntries((tl as { lines: { id: string; words: { start: number }[] }[] }).lines.map((l) => [l.id, l.words.map((x) => x.start)]));
export const w = (id: string, i: number) => L[id][i] - 0.04;

export const MX = 80; // side margin
export const CARD = { x: MX, y: 300, w: 920, h: 700 }; // media zone
export const TYPE_Y = 1080; // type zone top
export const FIELD = { hook: B.bg, number: "#E3E8EC", twist: B.bg };

export const H1: React.CSSProperties = { fontFamily: B.sans, fontWeight: 500, fontSize: 96, letterSpacing: -3, lineHeight: 1.04, color: B.ink, whiteSpace: "nowrap" };
export const ITAL: React.CSSProperties = { fontFamily: B.serif, fontStyle: "italic", fontWeight: 400, letterSpacing: 0 };

/** true when another language's text layer replaces the built-in (Hinglish) words */
export const HideWords = React.createContext(false);
export const W: React.FC<{ t: number; at: number; children: React.ReactNode; style?: React.CSSProperties; force?: boolean }> = ({ t, at, children, style, force }) => {
  const hide = React.useContext(HideWords);
  const k = p(t, at, 0.3);
  if (hide && !force) return null;
  return (
    <span style={{ display: "inline-block", overflow: "hidden", verticalAlign: "bottom", paddingBottom: "0.12em", marginBottom: "-0.12em" }}>
      <span style={{ display: "inline-block", translate: `0px ${(1 - k) * 105}%`, opacity: k > 0 ? 1 : 0, ...style }}>{children}</span>
    </span>
  );
};
export const Gap = () => <span style={{ display: "inline-block", width: "0.26em" }} />;
export const Label: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <div style={{ fontFamily: B.mono, fontSize: 24, letterSpacing: 3, color: B.sub, textTransform: "uppercase", ...style }}>{children}</div>
);
export const Pill: React.FC<{ children: React.ReactNode; dark?: boolean; style?: React.CSSProperties }> = ({ children, dark, style }) => (
  <div style={{ fontFamily: B.mono, fontSize: 24, padding: "8px 18px", borderRadius: 40, background: dark ? B.ink : "#fff", color: dark ? "#fff" : B.ink, boxShadow: "0 8px 20px rgba(0,0,0,0.12)", whiteSpace: "nowrap", ...style }}>{children}</div>
);
export const Chrome: React.FC<{ n: string; tc: string; o: number }> = ({ n, tc, o }) => (
  <div style={{ position: "absolute", left: MX, right: MX, top: 220, display: "flex", justifyContent: "space-between", opacity: o }}>
    <Label>{n}</Label>
    <Label>{tc}</Label>
  </div>
);
/** a photo card: rounded, soft shadow, slow push inside (no static frames) */
export const Photo: React.FC<{ src: string; x: number; y: number; w: number; h: number; tilt?: number; pos?: string; t: number; style?: React.CSSProperties; children?: React.ReactNode }> = ({ src, x, y, w: cw, h, tilt = 0, pos = "50% 40%", t, style, children }) => (
  <div style={{ position: "absolute", left: x, top: y, width: cw, height: h, borderRadius: 28, overflow: "hidden", rotate: `${tilt}deg`, boxShadow: "0 30px 70px rgba(20,20,20,0.22)", background: "#ddd", ...style }}>
    <Img src={M(src)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: pos, scale: String(1.02 + 0.03 * Math.sin(t * 0.4)) }} />
    {children}
  </div>
);
export const Cursor: React.FC<{ left: number; top: number; o?: number }> = ({ left, top, o = 1 }) => (
  <svg width={44} height={54} viewBox="0 0 17 21" style={{ position: "absolute", left, top, opacity: o, filter: "drop-shadow(0 3px 4px rgba(0,0,0,0.3))" }}>
    <path d="M1 1 L1 17 L5.2 13.2 L8 19.6 L10.8 18.4 L8.1 12.2 L13.8 12.2 Z" fill="#111" stroke="#fff" strokeWidth={1.3} />
  </svg>
);
export const LogoTile: React.FC<{ src: string; size: number; style?: React.CSSProperties }> = ({ src, size, style }) => (
  <div style={{ width: size, height: size * 0.72, borderRadius: 22, background: "#fff", boxShadow: "0 14px 34px rgba(0,0,0,0.14)", display: "flex", alignItems: "center", justifyContent: "center", ...style }}>
    <Img src={M(src)} style={{ width: "72%", height: "60%", objectFit: "contain" }} />
  </div>
);

/* ---------------------------------------------------------------- 1-2 · hook: June 2025 mein · Meta ne */
export const Hook: React.FC<{ t: number }> = ({ t }) => {
  // cursor drags the HQ card up from the bottom-right on an arc, onto the guides
  const drag = p(t, 0.0, 0.65, INOUT);
  const hx = interpolate(drag, [0, 1], [560, CARD.x]);
  const hy = interpolate(drag, [0, 1], [1500, CARD.y]) - Math.sin(drag * Math.PI) * 80;
  const guides = p(t, 0.05, 0.3) * (1 - p(t, 0.8, 0.25));
  // 2.0 s: the HQ card steps back (smaller, tilted, top-left); Zuckerberg's card comes forward
  const back = p(t, 1.95, 0.4, INOUT);
  const hw = interpolate(back, [0, 1], [CARD.w, 560]);
  const hh = interpolate(back, [0, 1], [CARD.h, 430]);
  const zIn = p(t, w("hook1", 3) - 0.1, 0.45);
  const line1 = p(t, 2.0, 0.4, INOUT);
  return (
    <>
      <div style={{ position: "absolute", left: 540, top: 260, bottom: 880, borderLeft: `2px dashed ${B.accent}`, opacity: 0.5 * guides }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 650, borderTop: `2px dashed ${B.accent}`, opacity: 0.5 * guides }} />
      <Photo src="meta-hq.jpg" t={t} x={hx} y={hy} w={hw} h={hh} tilt={interpolate(back, [0, 1], [-1.5 * drag, -4])} pos="42% 50%" style={{ outline: `4px solid rgba(215,38,43,${guides})`, outlineOffset: 6 }}>
        <div style={{ position: "absolute", left: 24, top: 24, scale: String(pop(t, 0.55)) }}>
          <Pill>JUN 2025 · MENLO PARK</Pill>
        </div>
      </Photo>
      {t < 1.0 ? (
        <>
          <div style={{ position: "absolute", left: hx + 600, top: hy + 720, fontFamily: B.mono, fontSize: 20, color: "#fff", background: B.accent, padding: "4px 10px", borderRadius: 6, opacity: guides }}>
            x {Math.round(hx)} · y {Math.round(hy)}
          </div>
          <Cursor left={hx + 700} top={hy + 640} o={1 - p(t, 0.7, 0.2)} />
        </>
      ) : null}
      {/* Zuckerberg card + Meta logo tile */}
      <Photo src="zuck-mwc.jpg" t={t} x={interpolate(zIn, [0, 1], [1100, 400])} y={460} w={600} h={540} tilt={3} pos="50% 16%" style={{ opacity: zIn }} />
      <div style={{ position: "absolute", left: 300, top: 840, scale: String(pop(t, w("hook1", 3) - 0.04)), opacity: p(t, w("hook1", 3) - 0.04, 0.12) }}>
        <LogoTile src="logo-meta.png" size={220} />
      </div>
      {/* type zone */}
      <div style={{ position: "absolute", left: MX, top: interpolate(line1, [0, 1], [TYPE_Y + 60, TYPE_Y]), ...H1, fontSize: interpolate(line1, [0, 1], [96, 64]), color: line1 > 0.5 ? B.sub : B.ink }}>
        <W t={t} at={w("hook1", 0)}>June</W>
        <Gap />
        <W t={t} at={w("hook1", 1)}>2025</W>
        <Gap />
        <W t={t} at={w("hook1", 2)}>mein</W>
      </div>
      <div style={{ position: "absolute", left: MX, top: TYPE_Y + 90, ...H1 }}>
        <W t={t} at={w("hook1", 3)}>Meta</W>
        <Gap />
        <W t={t} at={w("hook1", 4)} style={{ ...ITAL, color: B.accent }}>
          ne
        </W>
      </div>
    </>
  );
};

/* ---------------------------------------------------------------- 3 · the number: deal card */
export const Deal: React.FC<{ t: number }> = ({ t }) => {
  const at = w("hook1", 5);
  const cIn = p(t, 3.02, 0.45);
  const flow = (t - 3.2) / 0.9; // dots travel Meta -> Scale
  const val = Math.round((14_300_000_000 * p(t, at, 0.6, Easing.out(Easing.cubic))) / 1e6) * 1e6;
  return (
    <>
      <div style={{ position: "absolute", left: CARD.x, top: CARD.y + (1 - cIn) * 80, width: CARD.w, height: 620, borderRadius: 28, background: "#fff", boxShadow: "0 30px 70px rgba(20,20,20,0.16)", opacity: cIn }}>
        <div style={{ position: "absolute", left: 40, top: 34, right: 40, display: "flex", justifyContent: "space-between" }}>
          <Label>Investment</Label>
          <Label style={{ color: B.accent }}>● live</Label>
        </div>
        <div style={{ position: "absolute", left: 60, top: 170, scale: String(pop(t, 3.1)) }}>
          <LogoTile src="logo-meta.png" size={260} />
        </div>
        <div style={{ position: "absolute", right: 60, top: 170, scale: String(pop(t, 3.2)) }}>
          <LogoTile src="logo-scale.png" size={260} />
        </div>
        {/* connector with money packets */}
        <div style={{ position: "absolute", left: 330, right: 330, top: 263, borderTop: `3px dashed ${B.sub}`, opacity: 0.5 }} />
        {[0, 0.33, 0.66].map((o, k) => {
          const u = (((flow + o) % 1) + 1) % 1;
          return t > 3.2 ? <div key={k} style={{ position: "absolute", left: 330 + u * (920 - 660) - 16, top: 247, width: 34, height: 34, borderRadius: 17, background: B.accent, color: "#fff", fontFamily: B.sans, fontWeight: 700, fontSize: 20, display: "flex", alignItems: "center", justifyContent: "center", opacity: Math.sin(u * Math.PI) }}>$</div> : null;
        })}
        <div style={{ position: "absolute", left: 40, right: 40, bottom: 40, display: "flex", gap: 12 }}>
          {["49% STAKE", "CASH", "JUNE 2025"].map((x, k) => (
            <div key={x} style={{ scale: String(pop(t, w("hook1", 7) + k * 0.07)) }}>
              <Pill dark={k === 0}>{x}</Pill>
            </div>
          ))}
        </div>
      </div>
      <div style={{ position: "absolute", left: MX, top: React.useContext(HideWords) ? TYPE_Y + 250 : TYPE_Y }}>
        <Label style={{ marginBottom: 16, opacity: p(t, 3.0, 0.25) }}>Paid by Meta</Label>
        <div style={{ fontFamily: B.sans, fontWeight: 600, fontSize: 104, letterSpacing: -4, color: B.ink, fontVariantNumeric: "tabular-nums", opacity: p(t, at, 0.12) }}>${val.toLocaleString("en-US")}</div>
      </div>
    </>
  );
};

/* ---------------------------------------------------------------- 4 · make it local: converter card */
export const Convert: React.FC<{ t: number }> = ({ t }) => {
  const cIn = p(t, 5.1, 0.4);
  const swap = p(t, w("hook1", 10), 0.35, INOUT);
  const inr = pop(t, w("hook1", 11), 13);
  const row = (cur: string, flag: string, val: React.ReactNode, o: number, hi = false) => (
    <div style={{ display: "flex", alignItems: "center", gap: 24, padding: "28px 32px", borderRadius: 22, background: hi ? "#FFF6E0" : "#F4F4F2", opacity: o }}>
      <div style={{ width: 72, height: 72, borderRadius: 36, background: hi ? B.gold : "#d9dde2", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: B.sans, fontWeight: 700, fontSize: 34 }}>{flag}</div>
      <div>
        <Label style={{ fontSize: 20 }}>{cur}</Label>
        <div style={{ fontFamily: B.sans, fontWeight: 600, fontSize: 56, letterSpacing: -2, color: B.ink }}>{val}</div>
      </div>
    </div>
  );
  return (
    <>
      <div style={{ position: "absolute", left: CARD.x, top: CARD.y + (1 - cIn) * 80, width: CARD.w, height: 640, borderRadius: 28, background: "#fff", boxShadow: "0 30px 70px rgba(20,20,20,0.16)", opacity: cIn, padding: 40, display: "flex", flexDirection: "column", gap: 22 }}>
        <div style={{ display: "flex", justifyContent: "space-between" }}>
          <Label>Converter</Label>
          <Label>1 USD ≈ ₹85</Label>
        </div>
        {row("US dollar", "$", "14,300,000,000", 1)}
        <div style={{ alignSelf: "center", width: 64, height: 64, borderRadius: 32, background: B.ink, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 30, rotate: `${swap * 180}deg` }}>↓</div>
        {row("Indian rupee", "₹", <span style={{ display: "inline-block", scale: String(inr), transformOrigin: "0 60%" }}>≈ 1,21,550 crore</span>, p(t, w("hook1", 10), 0.2), true)}
      </div>
      <div style={{ position: "absolute", left: MX, top: TYPE_Y }}>
        <Label style={{ marginBottom: 16, opacity: p(t, w("hook1", 9), 0.25) }}>Yaani kareeb</Label>
        <div style={{ ...H1, fontSize: 104 }}>
          <span style={{ display: "inline-block", scale: String(inr), opacity: Math.min(1, inr * 2), transformOrigin: "0 70%" }}>₹1.2</span>{" "}
          <W t={t} at={w("hook1", 12)} style={{ ...ITAL, color: B.accent }}>
            lakh crore
          </W>
        </div>
      </div>
    </>
  );
};

/* ---------------------------------------------------------------- 5 · twist: the company is crossed out */
export const Twist: React.FC<{ t: number }> = ({ t }) => {
  const fly = p(t, 8.72, 0.55);
  const strike = p(t, w("hook2", 4), 0.27, INOUT);
  return (
    <>
      <div style={{ position: "absolute", left: CARD.x, top: interpolate(fly, [0, 1], [1300, CARD.y]) - Math.sin(fly * Math.PI) * 60, width: CARD.w, height: 640, borderRadius: 28, background: "#fff", boxShadow: "0 30px 70px rgba(20,20,20,0.16)", rotate: `${interpolate(fly, [0, 1], [8, -1.5])}deg`, opacity: p(t, 8.72, 0.15) }}>
        <div style={{ position: "absolute", left: 40, top: 34, right: 40, display: "flex", justifyContent: "space-between" }}>
          <Label>scale.com</Label>
          <Label>Company</Label>
        </div>
        <Img src={M("logo-scale.png")} style={{ position: "absolute", left: 160, right: 160, top: 210, width: 600, opacity: interpolate(strike, [0, 1], [1, 0.4]) }} />
        <div style={{ position: "absolute", left: 40, right: 40, bottom: 60, display: "flex", flexDirection: "column", gap: 14, opacity: 0.5 }}>
          {[90, 70, 80].map((x, k) => (
            <div key={k} style={{ height: 16, width: `${x}%`, borderRadius: 8, background: "#e3e3e0" }} />
          ))}
        </div>
        <div style={{ position: "absolute", left: 30, top: 300, height: 14, width: `${strike * 94}%`, background: B.accent, rotate: "-10deg", borderRadius: 7, transformOrigin: "0 50%" }} />
        <div style={{ position: "absolute", right: 40, top: 110, scale: String(pop(t, w("hook2", 4) + 0.1, 10)) }}>
          <Pill style={{ background: B.accent, color: "#fff" }}>NOT THE BUY</Pill>
        </div>
      </div>
      <div style={{ position: "absolute", left: MX, top: TYPE_Y }}>
        <div style={H1}>
          <W t={t} at={w("hook2", 0)}>Kisi</W>
          <Gap />
          <W t={t} at={w("hook2", 1)}>company</W>
        </div>
        <div style={{ ...H1, marginTop: 6 }}>
          <W t={t} at={w("hook2", 2)}>ke</W>
          <Gap />
          <W t={t} at={w("hook2", 3)}>liye</W>
          <Gap />
          <W t={t} at={w("hook2", 4)} style={{ ...ITAL, color: B.accent }}>
            nahi…
          </W>
        </div>
      </div>
    </>
  );
};

/* ---------------------------------------------------------------- 6-7 · the person, then meet him */
export const Person: React.FC<{ t: number }> = ({ t }) => {
  const cIn = p(t, w("hook2", 5), 0.5);
  const badge = pop(t, w("hook2", 7), 10);
  const typeOut = p(t, 13.5, 0.22, IN);
  const g0 = 13.68;
  const antic = interpolate(t, [g0, g0 + 0.1, g0 + 0.15], [1, 0.96, 1], clamp);
  const grow = p(t, g0 + 0.1, 0.5, INOUT);
  const R = {
    x: interpolate(grow, [0, 1], [CARD.x, 40]),
    y: interpolate(grow, [0, 1], [CARD.y, 40]),
    w: interpolate(grow, [0, 1], [CARD.w, 1000]),
    h: interpolate(grow, [0, 1], [CARD.h, 1840]),
  };
  const name = "Alexandr Wang";
  const typed = Math.floor(interpolate(t, [w("name", 3), w("name", 4) + 0.35], [0, name.length], clamp));
  return (
    <>
      <Photo src="wang-redtie.jpg" t={t} x={R.x} y={R.y + (1 - cIn) * 120} w={R.w} h={R.h} pos="50% 28%" tilt={interpolate(grow, [0, 1], [1.5, 0])} style={{ opacity: cIn, scale: String(antic), borderRadius: interpolate(grow, [0, 1], [28, 32]) }}>
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(rgba(0,0,0,0) 50%, rgba(0,0,0,0.6))", opacity: grow }} />
        {grow >= 1 ? (
          <div style={{ position: "absolute", left: 60, bottom: 380 }}>
            <div style={{ fontFamily: B.sans, fontWeight: 500, fontSize: 84, letterSpacing: -3, color: "#fff", whiteSpace: "nowrap" }}>
              {name.slice(0, typed)}
              <span style={{ color: B.gold, opacity: Math.floor(t * 2.5) % 2 === 0 ? 1 : 0 }}>|</span>
            </div>
            <div style={{ fontFamily: B.mono, fontSize: 26, letterSpacing: 2, color: "rgba(255,255,255,0.9)", marginTop: 10, opacity: p(t, w("name", 4) + 0.2, 0.3) }}>FOUNDER & CEO · SCALE AI</div>
          </div>
        ) : null}
      </Photo>
      {t < g0 + 0.15 ? (
        <>
          <div style={{ position: "absolute", left: CARD.x + CARD.w - 150, top: CARD.y - 40, width: 150, height: 150, borderRadius: 75, background: B.accent, color: "#fff", fontFamily: B.sans, fontWeight: 700, fontSize: 64, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 16px 40px rgba(215,38,43,0.35)", scale: String(badge * (1 - p(t, g0, 0.15, IN))) }}>28</div>
          <div style={{ position: "absolute", left: CARD.x + 30, top: CARD.y + CARD.h - 80, scale: String(pop(t, w("hook2", 8))), opacity: 1 - typeOut }}>
            <Pill>AGE 28 · FOUNDER</Pill>
          </div>
        </>
      ) : null}
      <div style={{ position: "absolute", left: MX, top: TYPE_Y, opacity: 1 - typeOut }}>
        <div style={H1}>
          <W t={t} at={w("hook2", 5)} style={{ color: B.sub }}>
            sirf
          </W>
          <Gap />
          <W t={t} at={w("hook2", 6)} style={{ color: B.sub }}>
            ek
          </W>
          <Gap />
          <W t={t} at={w("hook2", 7)} style={{ color: B.accent, fontWeight: 600 }}>
            28
          </W>
          <Gap />
          <W t={t} at={w("hook2", 8)}>saal</W>
          <Gap />
          <W t={t} at={w("hook2", 9)}>ke</W>
        </div>
        <div style={{ ...H1, ...ITAL, fontSize: 108, marginTop: 6 }}>
          <W t={t} at={w("hook2", 10)}>ladke</W>
          <Gap />
          <W t={t} at={w("hook2", 11)}>ke</W>
          <Gap />
          <W t={t} at={w("hook2", 12)}>liye.</W>
        </div>
      </div>
    </>
  );
};

/* ---------------------------------------------------------------- reel */
const SCENES: { from: number; to: number; C: React.FC<{ t: number }>; n: string; tc: string; field: string }[] = [
  { from: 0, to: 3.08, C: Hook, n: "01 · The hook", tc: "0:00", field: FIELD.hook },
  { from: 3.0, to: 5.15, C: Deal, n: "02 · The number", tc: "0:03", field: FIELD.number },
  { from: 5.1, to: 8.75, C: Convert, n: "02 · The number", tc: "0:05", field: FIELD.number },
  { from: 8.7, to: 10.35, C: Twist, n: "03 · The twist", tc: "0:08", field: FIELD.twist },
  { from: 10.3, to: EP1V_SEC, C: Person, n: "03 · The twist", tc: "0:10", field: FIELD.twist },
];

export const Ep1Vertical: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const i = SCENES.findIndex((s, k) => t >= s.from && (t < s.to || k === SCENES.length - 1) && (k === SCENES.length - 1 || t < SCENES[k + 1].from + 0.08));
  const S = SCENES[Math.max(0, i)];
  const prev = SCENES[Math.max(0, i - 1)];
  // chapter colour wipes up from the bottom when it changes (12 f)
  const wipe = i > 0 && prev.field !== S.field ? p(t, S.from, 0.4, INOUT) : 1;
  const ex = i < SCENES.length - 1 ? p(t, S.to - 0.22, 0.22, IN) : 0; // scene exit (ease-in)
  const sfx: [number, string, number][] = [
    [0.6, "tick", 0.16],
    [w("hook1", 3) - 0.06, "tick", 0.12],
    [w("hook1", 5), "ding", 0.1],
    [w("hook1", 11), "tick", 0.14],
    [w("hook2", 4), "stamp", 0.22],
    [w("hook2", 7), "tick", 0.14],
    [13.78, "whoosh", 0.08],
  ];
  return (
    <AbsoluteFill style={{ background: prev.field }}>
      <AbsoluteFill style={{ background: S.field, clipPath: `inset(${(1 - wipe) * 100}% 0 0 0)` }} />
      <AbsoluteFill style={{ scale: String(1 + 0.012 * Math.sin((t / EP1V_SEC) * Math.PI)), opacity: 1 - ex, translate: `0px ${-50 * ex}px` }}>
        <S.C t={t} />
      </AbsoluteFill>
      {t < 13.7 ? <Chrome n={S.n} tc={S.tc} o={p(t, S.from, 0.3)} /> : null}
      <Audio src={staticFile("meta-scale-hi/vo.wav")} />
      <Audio src={staticFile("meta-scale-hi/music.wav")} volume={(fr) => 0.16 * interpolate(fr / FPS, [EP1V_SEC - 0.8, EP1V_SEC], [1, 0], clamp)} />
      {sfx.map(([at, src, vol], k) => (
        <Sequence key={k} from={Math.max(0, Math.round(at * FPS))} durationInFrames={45}>
          <Audio src={staticFile(`sfx-earshot/${src}.wav`)} volume={vol} />
        </Sequence>
      ))}
      {Array.from({ length: 13 }, (_, k) => (
        <Sequence key={`k${k}`} from={Math.round((w("name", 3) + k * 0.07) * FPS)} durationInFrames={6}>
          <Audio src={staticFile("sfx-earshot/key.wav")} volume={0.05} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
