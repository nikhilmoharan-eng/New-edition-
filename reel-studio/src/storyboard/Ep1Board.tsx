import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
import "../reel/kit"; // loads Inter, Instrument Serif, JetBrains Mono, Tiro (₹)

/*
 * Still-frame storyboard: "The $14B Hire" (Hindi), 0:00–0:21, in the Wix / Base44 UI-collage style.
 * One frame = one panel. Rules from script/motion-principles.md: 12-col grid (96 px margins),
 * one focal point, ≥40% empty, headline 64–96 px, italic only for the key phrase, mono for labels.
 * BRAND is a placeholder (channel look) until the brand colours and fonts arrive.
 */
export const BRAND = {
  bg: "#F6F1E4",
  field: "#F1E3BE", // chapter colour (origin)
  ink: "#141414",
  sub: "#6B655A",
  accent: "#D7262B",
  gold: "#D9B26B",
  sans: "Inter, 'Tiro Devanagari Hindi', sans-serif",
  serif: "'Instrument Serif', 'Tiro Devanagari Hindi', serif",
  mono: "'JetBrains Mono', monospace",
};
const B = BRAND;
const M = (f: string) => staticFile(`meta-scale/media/${f}`);
const MARGIN = 96;
const COL = (1920 - MARGIN * 2 - 11 * 24) / 12; // 12 columns, 24 px gutters
const x = (c: number) => MARGIN + c * (COL + 24);

const H1: React.CSSProperties = { fontFamily: B.sans, fontWeight: 500, fontSize: 88, letterSpacing: -3, lineHeight: 1.0, color: B.ink };
const Label: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <div style={{ fontFamily: B.mono, fontSize: 20, letterSpacing: 3, color: B.sub, textTransform: "uppercase", ...style }}>{children}</div>
);
const Chip: React.FC<{ src: string; w: number; h: number; pos?: string; fit?: "cover" | "contain"; bg?: string; tilt?: number; style?: React.CSSProperties }> = ({ src, w, h, pos = "50% 40%", fit = "cover", bg = "#ddd", tilt = 0, style }) => (
  <div style={{ width: w, height: h, borderRadius: 16, overflow: "hidden", background: bg, flexShrink: 0, rotate: `${tilt}deg`, boxShadow: "0 18px 40px rgba(20,20,20,0.18)", ...style }}>
    <Img src={M(src)} style={{ width: "100%", height: "100%", objectFit: fit, objectPosition: pos, padding: fit === "contain" ? 14 : 0 }} />
  </div>
);
const Cursor: React.FC<{ left: number; top: number }> = ({ left, top }) => (
  <svg width={34} height={42} viewBox="0 0 17 21" style={{ position: "absolute", left, top, filter: "drop-shadow(0 3px 4px rgba(0,0,0,0.3))" }}>
    <path d="M1 1 L1 17 L5.2 13.2 L8 19.6 L10.8 18.4 L8.1 12.2 L13.8 12.2 Z" fill="#111" stroke="#fff" strokeWidth={1.3} />
  </svg>
);
/** section tag + timecode, top-left: the "UI chrome" of the style */
const Chrome: React.FC<{ n: string; t: string }> = ({ n, t }) => (
  <div style={{ position: "absolute", left: MARGIN, top: 64, right: MARGIN, display: "flex", justifyContent: "space-between" }}>
    <Label>{n}</Label>
    <Label>{t}</Label>
  </div>
);
const Row: React.FC<{ top: number; left?: number; gap?: number; children: React.ReactNode }> = ({ top, left = x(1), gap = 22, children }) => (
  <div style={{ position: "absolute", left, top, display: "flex", alignItems: "center", gap }}>{children}</div>
);

/* ---------------------------------------------------------------- panels */
const P1 = () => (
  // INTENT: the promise. The frame is being built live: a cursor drags the first chip onto the grid.
  <AbsoluteFill style={{ background: B.bg }}>
    <Chrome n="01 · The hook" t="0:00.0" />
    {/* alignment guide, like a design tool */}
    <div style={{ position: "absolute", left: 0, right: 0, top: 540, borderTop: `1.5px dashed ${B.accent}`, opacity: 0.45 }} />
    <div style={{ position: "absolute", left: x(1) - 6, top: 360, bottom: 360, borderLeft: `1.5px dashed ${B.accent}`, opacity: 0.45 }} />
    <Row top={470}>
      <Chip src="meta-hq.jpg" w={190} h={140} tilt={-3} style={{ outline: `3px solid ${B.accent}`, outlineOffset: 4 }} />
      <div style={H1}>June 2025</div>
    </Row>
    <div style={{ position: "absolute", left: x(1) + 120, top: 628, fontFamily: B.mono, fontSize: 16, color: "#fff", background: B.accent, padding: "3px 8px", borderRadius: 6 }}>x 216 · y 470</div>
    <Cursor left={x(1) + 150} top={580} />
  </AbsoluteFill>
);

const P2 = () => (
  // INTENT: who paid. Logos sit inside the sentence as words; Zuckerberg's chip completes the line.
  <AbsoluteFill style={{ background: B.bg }}>
    <Chrome n="01 · The hook" t="0:02.3" />
    <Row top={360}>
      <div style={{ ...H1, color: B.sub }}>June 2025 mein</div>
    </Row>
    <Row top={480}>
      <Chip src="logo-meta.png" w={150} h={110} fit="contain" bg="#fff" />
      <div style={H1}>Meta ne</div>
      <Chip src="zuck-mwc.jpg" w={150} h={110} pos="50% 18%" tilt={2} />
    </Row>
  </AbsoluteFill>
);

const P3 = () => (
  // INTENT: the shock number. One focal number, small label beneath, lots of air.
  <AbsoluteFill style={{ background: B.bg }}>
    <Chrome n="02 · The number" t="0:03.1" />
    <div style={{ position: "absolute", left: x(1), top: 390 }}>
      <Label style={{ marginBottom: 18 }}>Paid by Meta · June 2025</Label>
      <div style={{ fontFamily: B.sans, fontWeight: 600, fontSize: 128, letterSpacing: -5, color: B.ink, fontVariantNumeric: "tabular-nums" }}>$14,300,000,000</div>
      <div style={{ display: "flex", gap: 12, marginTop: 22 }}>
        <div style={{ fontFamily: B.mono, fontSize: 20, padding: "6px 14px", borderRadius: 30, background: B.ink, color: "#fff" }}>49% of Scale AI</div>
        <div style={{ fontFamily: B.mono, fontSize: 20, padding: "6px 14px", borderRadius: 30, border: `1.5px solid ${B.ink}`, color: B.ink }}>cash deal</div>
      </div>
    </div>
  </AbsoluteFill>
);

const P4 = () => (
  // INTENT: make it local. The dollar figure converts into rupees: a UI conversion row, not a slogan.
  <AbsoluteFill style={{ background: B.bg }}>
    <Chrome n="02 · The number" t="0:05.2" />
    <div style={{ position: "absolute", left: x(1), top: 420, display: "flex", alignItems: "center", gap: 36 }}>
      <div style={{ fontFamily: B.sans, fontWeight: 500, fontSize: 72, letterSpacing: -3, color: B.sub }}>$14.3B</div>
      <div style={{ fontFamily: B.mono, fontSize: 22, padding: "10px 18px", borderRadius: 40, background: "#fff", boxShadow: "0 10px 24px rgba(0,0,0,0.12)" }}>× ₹88 →</div>
      <div style={{ fontFamily: B.sans, fontWeight: 600, fontSize: 96, letterSpacing: -3, color: B.ink }}>
        ₹1.2 <span style={{ fontFamily: B.serif, fontStyle: "italic", fontWeight: 400, color: B.accent }}>lakh crore</span>
      </div>
    </div>
    <Label style={{ position: "absolute", left: x(1), top: 560 }}>yaani kareeb · about</Label>
  </AbsoluteFill>
);

const P5 = () => (
  // INTENT: the twist. The company card gets struck through: the money did not buy a company.
  <AbsoluteFill style={{ background: B.bg }}>
    <Chrome n="03 · The twist" t="0:08.8" />
    <div style={{ position: "absolute", left: x(1), top: 420 }}>
      <div style={H1}>Kisi company</div>
      <div style={{ ...H1, marginTop: 10 }}>
        ke liye <span style={{ fontFamily: B.serif, fontStyle: "italic", fontWeight: 400, color: B.accent, letterSpacing: 0 }}>nahi…</span>
      </div>
    </div>
    <div style={{ position: "absolute", left: x(8), top: 360, width: 520, height: 320, borderRadius: 24, background: "#fff", boxShadow: "0 24px 60px rgba(0,0,0,0.14)", display: "flex", alignItems: "center", justifyContent: "center", rotate: "2deg" }}>
      <Img src={M("logo-scale.png")} style={{ width: 300, opacity: 0.5 }} />
      <div style={{ position: "absolute", left: -20, right: -20, top: "50%", height: 8, background: B.accent, rotate: "-8deg", borderRadius: 4 }} />
      <Label style={{ position: "absolute", left: 24, bottom: 20 }}>company</Label>
    </div>
  </AbsoluteFill>
);

const P6 = () => (
  // INTENT: the real buy. The person sits between the words, as in "went [chip] solo".
  <AbsoluteFill style={{ background: B.bg }}>
    <Chrome n="03 · The twist" t="0:10.4" />
    <Row top={380}>
      <div style={{ ...H1, color: B.sub }}>sirf ek</div>
      <div style={{ position: "relative" }}>
        <Chip src="wang-redtie.jpg" w={210} h={150} pos="45% 30%" />
        <div style={{ position: "absolute", right: -18, top: -18, width: 64, height: 64, borderRadius: "50%", background: B.accent, color: "#fff", fontFamily: B.sans, fontWeight: 700, fontSize: 28, display: "flex", alignItems: "center", justifyContent: "center" }}>28</div>
      </div>
      <div style={H1}>saal ke</div>
    </Row>
    <Row top={560}>
      <div style={{ ...H1, fontFamily: B.serif, fontStyle: "italic", fontWeight: 400, letterSpacing: 0, fontSize: 104 }}>ladke ke liye.</div>
    </Row>
  </AbsoluteFill>
);

const P7 = () => (
  // INTENT: meet him. The chip from frame 6 has grown into the full frame; the name types in.
  <AbsoluteFill style={{ background: B.bg }}>
    <div style={{ position: "absolute", inset: 40, borderRadius: 28, overflow: "hidden" }}>
      <Img src={M("wang-redtie.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "45% 35%" }} />
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(rgba(0,0,0,0) 55%, rgba(0,0,0,0.55))" }} />
      <div style={{ position: "absolute", left: 80, bottom: 80 }}>
        <div style={{ fontFamily: B.sans, fontWeight: 500, fontSize: 64, letterSpacing: -2, color: "#fff" }}>Alexandr Wang<span style={{ color: B.gold }}>|</span></div>
        <div style={{ fontFamily: B.mono, fontSize: 22, letterSpacing: 2, color: "rgba(255,255,255,0.85)", marginTop: 8 }}>FOUNDER & CEO · SCALE AI</div>
      </div>
    </div>
    <div style={{ position: "absolute", right: 80, top: 72, fontFamily: B.mono, fontSize: 18, color: "#fff", opacity: 0.8 }}>0:13.8</div>
  </AbsoluteFill>
);

const P8 = () => (
  // INTENT: origin. A new chapter colour; the MIT photo as a tilted card with a small DROPOUT tag.
  <AbsoluteFill style={{ background: B.field }}>
    <Chrome n="04 · Origin" t="0:17.0" />
    <div style={{ position: "absolute", left: MARGIN, top: 120, display: "flex", gap: 10 }}>
      {["MIT", "age 19", "2016"].map((p) => (
        <div key={p} style={{ fontFamily: B.mono, fontSize: 18, padding: "5px 12px", borderRadius: 20, border: `1.5px solid ${B.ink}`, color: B.ink }}>{p}</div>
      ))}
    </div>
    <div style={{ position: "absolute", left: x(1), top: 300 }}>
      <Chip src="mit.jpg" w={620} h={420} tilt={-2} />
      <div style={{ position: "absolute", right: -24, top: 28, fontFamily: B.mono, fontWeight: 700, fontSize: 22, letterSpacing: 3, padding: "8px 16px", background: B.accent, color: "#fff", rotate: "6deg" }}>DROPOUT</div>
    </div>
    <div style={{ position: "absolute", left: x(7), top: 430 }}>
      <div style={{ ...H1, fontSize: 76 }}>
        <span style={{ color: B.accent }}>19</span> saal ki umar mein
      </div>
      <div style={{ ...H1, fontSize: 76, fontFamily: B.serif, fontStyle: "italic", fontWeight: 400, letterSpacing: 0, marginTop: 12 }}>MIT chhod diya.</div>
    </div>
  </AbsoluteFill>
);

const P9 = () => (
  // INTENT: the start. The cursor clicks "Launch" on the Scale AI card; the facts sit as a mono label.
  <AbsoluteFill style={{ background: B.field }}>
    <Chrome n="04 · Origin" t="0:19.6" />
    <div style={{ position: "absolute", left: x(1), top: 440 }}>
      <div style={{ ...H1, color: B.sub, fontSize: 76 }}>aur shuru ki</div>
      <div style={{ ...H1, fontSize: 96, marginTop: 8 }}>Scale AI.</div>
    </div>
    <div style={{ position: "absolute", left: x(7), top: 330, width: 640, height: 400, borderRadius: 24, background: "#fff", boxShadow: "0 24px 60px rgba(0,0,0,0.14)" }}>
      <div style={{ height: 44, borderBottom: "1px solid #eee", display: "flex", alignItems: "center", gap: 8, paddingLeft: 18 }}>
        {["#ff5f57", "#febc2e", "#28c840"].map((c) => <div key={c} style={{ width: 12, height: 12, borderRadius: 6, background: c }} />)}
      </div>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: 300, gap: 30 }}>
        <Img src={M("logo-scale.png")} style={{ width: 280 }} />
        <div style={{ fontFamily: B.sans, fontWeight: 600, fontSize: 24, padding: "12px 34px", borderRadius: 30, background: B.ink, color: "#fff" }}>Launch</div>
      </div>
      <Cursor left={360} top={300} />
    </div>
    <Label style={{ position: "absolute", left: x(7), top: 760 }}>Founded 2016 · San Francisco</Label>
  </AbsoluteFill>
);

export const PANELS = [P1, P2, P3, P4, P5, P6, P7, P8, P9];
export const NOTES = [
  { t: "0:00.0", vo: "June 2025 mein…", intent: "Promise: the frame builds itself", motion: "Cursor drags the HQ chip onto the guide lines (ease-out 12 f); type rises out of a mask" },
  { t: "0:02.3", vo: "Meta ne", intent: "Who paid: logos act as words", motion: "Line 1 dims and steps up; Meta logo and Zuck chips arrive 3 f apart" },
  { t: "0:03.1", vo: "$14 billion de diye", intent: "The shock number, one focal point", motion: "Number counts up 18 f, then a hold; pills follow 2 f apart" },
  { t: "0:05.2", vo: "yaani kareeb ₹1.2 lakh crore", intent: "Make it local: convert, don't shout", motion: "$ figure slides left and shrinks; ₹ figure lands with a light spring" },
  { t: "0:08.8", vo: "Kisi company ke liye nahi…", intent: "The twist: the company is crossed out", motion: "Card flies in on an arc; red strike draws in 8 f on 'nahi'" },
  { t: "0:10.4", vo: "sirf ek 28 saal ke ladke ke liye", intent: "The real buy: a person between words", motion: "Words part, chip slides in; the 28 badge pops (overshoot 1.08)" },
  { t: "0:13.8", vo: "Uska naam hai… Alexandr Wang", intent: "Meet him", motion: "The chip grows to fill the frame (anticipation −4%); the name types in" },
  { t: "0:17.0", vo: "19 saal ki umar mein MIT chhod diya", intent: "Origin: new chapter colour", motion: "Colour wipe to yellow; card drops with a 3° tilt; DROPOUT tag slaps in 6 f" },
  { t: "0:19.6", vo: "aur shuru ki Scale AI", intent: "The start: one click", motion: "Browser card slides in; cursor clicks Launch; label types in" },
];

/** One panel per frame, for still export. */
export const Ep1Board: React.FC = () => {
  const P = PANELS[Math.min(PANELS.length - 1, useCurrentFrame())];
  return <P />;
};

/** All 9 panels on one sheet with timecode, VO, intent and motion notes. */
export const Ep1BoardSheet: React.FC = () => {
  const s = 0.3;
  return (
    <AbsoluteFill style={{ background: "#1b1b1b", padding: 40, display: "grid", gridTemplateColumns: `repeat(3, ${1920 * s}px)`, gap: 28, alignContent: "start" }}>
      {PANELS.map((P, i) => (
        <div key={i}>
          <div style={{ width: 1920 * s, height: 1080 * s, overflow: "hidden", borderRadius: 8, position: "relative" }}>
            <div style={{ width: 1920, height: 1080, scale: String(s), transformOrigin: "0 0", position: "absolute" }}>
              <P />
            </div>
          </div>
          <div style={{ fontFamily: "Inter", color: "#eee", fontSize: 15, marginTop: 10, lineHeight: 1.35 }}>
            <b>
              {i + 1} · {NOTES[i].t}
            </b>{" "}
            <span style={{ fontFamily: "'Instrument Serif', serif", fontStyle: "italic", fontSize: 18 }}>"{NOTES[i].vo}"</span>
            <div style={{ color: "#D9B26B" }}>Intent: {NOTES[i].intent}</div>
            <div style={{ color: "#aaa" }}>Motion: {NOTES[i].motion}</div>
          </div>
        </div>
      ))}
    </AbsoluteFill>
  );
};
