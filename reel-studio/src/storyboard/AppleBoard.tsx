import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
import "../reel/kit"; // Inter, Instrument Serif, JetBrains Mono, Tiro (₹)

/*
 * Storyboard (stills) for "The $14B Hire" (Hindi) 0:00–0:21 in the apple-ui-motion-reels style.
 * 1080x1920. Light lavender canvas for functional beats, pastel sky for emotional beats,
 * squircle icons, white cards, frosted glass chips, a blue cursor, typed headlines with one blue word.
 */
export const A = {
  canvas: "#EFEDF4",
  ink: "#1C1C1E",
  sub: "#6E6E78",
  blue: "#0A84FF",
  sans: "Inter, 'Tiro Devanagari Hindi', sans-serif",
};
export const M = (f: string) => staticFile(`meta-scale/media/${f}`);
export const SHADOW = "0 24px 60px rgba(40,30,80,0.16), 0 4px 12px rgba(40,30,80,0.08)";

export const Canvas: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 40%, #F6F5FA 0%, ${A.canvas} 60%, #E3E0EC 100%)` }}>{children}</AbsoluteFill>
);
export const Sky: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill style={{ background: "linear-gradient(160deg, #FFD9C4 0%, #F9C7D9 34%, #DCCEF6 66%, #BDD6FA 100%)", overflow: "hidden" }}>
    {[
      [120, 300, 520, 160],
      [560, 520, 600, 190],
      [-80, 1080, 640, 200],
      [520, 1300, 560, 170],
    ].map(([x, y, w, h], i) => (
      <div key={i} style={{ position: "absolute", left: x, top: y, width: w, height: h, borderRadius: "50%", background: "rgba(255,255,255,0.65)", filter: "blur(40px)" }} />
    ))}
    {children}
  </AbsoluteFill>
);
export const Head: React.FC<{ children: React.ReactNode; top: number; size?: number; caret?: boolean; color?: string }> = ({ children, top, size = 92, caret, color = A.ink }) => (
  <div style={{ position: "absolute", left: 96, right: 96, top, fontFamily: A.sans, fontWeight: 600, fontSize: size, letterSpacing: size * -0.03, lineHeight: 1.06, color }}>
    {children}
    {caret ? <span style={{ display: "inline-block", width: 6, height: size * 0.9, background: A.blue, marginLeft: 6, verticalAlign: "-0.12em", borderRadius: 3 }} /> : null}
  </div>
);
export const Blue: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: A.blue }}>{children}</span>;
export const Icon: React.FC<{ src?: string; size: number; x?: number; y?: number; bg?: string; rot?: number; children?: React.ReactNode }> = ({ src, size, x, y, bg = "#fff", rot = 0, children }) => (
  <div style={{ position: x === undefined ? "relative" : "absolute", left: x, top: y, flexShrink: 0, width: size, height: size, borderRadius: size * 0.225, background: bg, boxShadow: SHADOW, display: "flex", alignItems: "center", justifyContent: "center", rotate: `${rot}deg`, overflow: "hidden" }}>
    {src ? <Img src={M(src)} style={{ width: "72%", height: "72%", objectFit: "contain" }} /> : children}
  </div>
);
export const Glass: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <div style={{ position: "absolute", padding: "18px 26px", borderRadius: 26, background: "rgba(255,255,255,0.62)", backdropFilter: "blur(26px)", border: "1px solid rgba(255,255,255,0.8)", boxShadow: "0 14px 40px rgba(40,30,80,0.12)", fontFamily: A.sans, fontSize: 30, color: A.ink, display: "flex", alignItems: "center", gap: 16, ...style }}>{children}</div>
);
export const Card: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <div style={{ position: "absolute", borderRadius: 20, background: "#fff", boxShadow: SHADOW, overflow: "hidden", ...style }}>{children}</div>
);
export const Cursor: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <svg width={64} height={78} viewBox="0 0 17 21" style={{ position: "absolute", left: x, top: y, filter: "drop-shadow(0 4px 6px rgba(10,60,140,0.35))" }}>
    <path d="M1 1 L1 17 L5.2 13.2 L8 19.6 L10.8 18.4 L8.1 12.2 L13.8 12.2 Z" fill={A.blue} stroke="#fff" strokeWidth={1.4} />
  </svg>
);
export const Tap: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <div style={{ position: "absolute", left: x - 50, top: y - 50, width: 100, height: 100, borderRadius: 50, border: `4px solid ${A.blue}`, opacity: 0.45 }} />
);

/* ---------------------------------------------------------------- frames */
const F1 = () => (
  // 0:00 · Hook. Pastel sky, punched in 1.3x and tilted 4°, easing back. A glass date chip; the headline types.
  <Sky>
    <AbsoluteFill style={{ scale: "1.12", rotate: "-3deg" }}>
      <Glass style={{ left: 200, top: 500, fontSize: 48, padding: "28px 40px" }}>
        <span style={{ fontSize: 44 }}>📅</span> June 2025
      </Glass>
      <Icon src="logo-meta.png" size={300} x={560} y={700} rot={6} />
      <Head top={1180} caret>
        June 2025 <Blue>mein</Blue>
      </Head>
    </AbsoluteFill>
  </Sky>
);
const F2 = () => (
  // 0:02 · Meta. Hero icon centred; a frosted notification banner drops from the top.
  <Canvas>
    <Glass style={{ left: 80, right: 80, top: 260, padding: "26px 30px", fontSize: 30 }}>
      <Icon src="logo-meta.png" size={84} />
      <div>
        <div style={{ fontWeight: 600 }}>Meta</div>
        <div style={{ color: A.sub }}>New investment · just now</div>
      </div>
    </Glass>
    <Icon src="logo-meta.png" size={460} x={310} y={560} />
    <Head top={1180}>
      June 2025 mein <Blue>Meta</Blue> ne
    </Head>
  </Canvas>
);
const F3 = () => (
  // 0:03 · The number. A payment sheet; the cursor taps Send on "de diye".
  <Canvas>
    <Card style={{ left: 90, right: 90, top: 360, height: 720, padding: 56 }}>
      <div style={{ fontFamily: A.sans, fontSize: 28, color: A.sub }}>Send to</div>
      <div style={{ display: "flex", alignItems: "center", gap: 18, marginTop: 14 }}>
        <Icon src="logo-scale.png" size={84} />
        <div style={{ fontFamily: A.sans, fontWeight: 600, fontSize: 40 }}>Scale AI</div>
      </div>
      <div style={{ fontFamily: A.sans, fontWeight: 600, fontSize: 104, letterSpacing: -4, marginTop: 110, color: A.ink }}>$14,300,000,000</div>
      <div style={{ position: "absolute", left: 50, right: 50, bottom: 50, height: 96, borderRadius: 48, background: A.blue, color: "#fff", fontFamily: A.sans, fontWeight: 600, fontSize: 36, display: "flex", alignItems: "center", justifyContent: "center" }}>Send</div>
    </Card>
    <Tap x={540} y={1000} />
    <Cursor x={560} y={990} />
    <Head top={1180}>
      $14 <Blue>billion</Blue> de diye
    </Head>
  </Canvas>
);
const F4 = () => (
  // 0:05 · Word swap. "$14.3 billion" is highlighted (held 0.3 s+), soft-deleted, then "₹1.2 lakh crore" types in.
  <Canvas>
    <Card style={{ left: 90, right: 90, top: 440, height: 600, padding: 56 }}>
      <div style={{ fontFamily: A.sans, fontSize: 28, color: A.sub }}>Converter · 1 USD ≈ ₹85</div>
      <div style={{ fontFamily: A.sans, fontWeight: 600, fontSize: 100, letterSpacing: -4, marginTop: 100 }}>
        <span style={{ background: "rgba(10,132,255,0.22)", borderRadius: 10, padding: "0 10px" }}>$14.3 billion</span>
      </div>
      <Glass style={{ left: 56, bottom: 56, fontSize: 34, padding: "16px 26px" }}>↓ ₹1.2 lakh crore</Glass>
    </Card>
    <Head top={1180} caret>
      yaani kareeb <Blue>₹1.2</Blue> lakh crore
    </Head>
  </Canvas>
);
const F5 = () => (
  // 0:09 · The twist. The Scale AI icon greys out and a glass "✕" chip lands on it.
  <Canvas>
    <Icon src="logo-scale.png" size={460} x={310} y={520} />
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div style={{ position: "absolute", left: 310, top: 520, width: 460, height: 460, borderRadius: 104, background: "rgba(239,237,244,0.55)" }} />
    </AbsoluteFill>
    <Glass style={{ left: 600, top: 460, fontSize: 44, padding: "16px 26px", color: "#FF3B30", fontWeight: 600 }}>✕ company</Glass>
    <Head top={1180}>
      Kisi company ke liye <Blue>nahi…</Blue>
    </Head>
  </Canvas>
);
const F6 = () => (
  // 0:10 · Emotional beat → pastel sky. Shrink-to-card transition: the portrait lands as a floating card.
  <Sky>
    <Card style={{ left: 120, top: 320, width: 840, height: 820, rotate: "-2deg" }}>
      <Img src={M("wang-redtie.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 28%" }} />
    </Card>
    <Glass style={{ left: 680, top: 280, fontSize: 40, fontWeight: 600 }}>Age 28</Glass>
    <Head top={1210}>
      sirf ek <Blue>28</Blue> saal ke ladke ke liye.
    </Head>
  </Sky>
);
const F7 = () => (
  // 0:14 · Circle reveal from the portrait into a contact card; the name types out.
  <Canvas>
    <Card style={{ left: 90, right: 90, top: 330, height: 820, display: "flex", flexDirection: "column", alignItems: "center", paddingTop: 70 }}>
      <div style={{ width: 300, height: 300, borderRadius: 150, overflow: "hidden", boxShadow: SHADOW }}>
        <Img src={M("wang-redtie.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "48% 25%" }} />
      </div>
      <div style={{ fontFamily: A.sans, fontWeight: 600, fontSize: 72, letterSpacing: -2, marginTop: 44, color: A.ink }}>
        Alexandr Wang<span style={{ display: "inline-block", width: 5, height: 64, background: A.blue, marginLeft: 6, verticalAlign: "-0.1em", borderRadius: 3 }} />
      </div>
      <div style={{ fontFamily: A.sans, fontSize: 32, color: A.sub, marginTop: 8 }}>Founder & CEO · Scale AI</div>
      <div style={{ display: "flex", gap: 16, marginTop: 44 }}>
        {["San Francisco", "Age 28"].map((x) => (
          <div key={x} style={{ fontFamily: A.sans, fontSize: 28, padding: "12px 24px", borderRadius: 30, background: "#F2F1F6", color: A.ink }}>{x}</div>
        ))}
      </div>
    </Card>
    <Head top={1230} size={84}>
      Uska naam hai… <Blue>Alexandr Wang.</Blue>
    </Head>
  </Canvas>
);
const F8 = () => (
  // 0:17 · Origin. Sideways pan: the contact card slides off left, the MIT card slides in; a glass banner confirms.
  <Canvas>
    <Card style={{ left: 90, right: 90, top: 380, height: 720, rotate: "1.5deg" }}>
      <Img src={M("mit.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
    </Card>
    <Glass style={{ left: 130, top: 290, fontSize: 34 }}>
      <span style={{ width: 16, height: 16, borderRadius: 8, background: "#FF3B30" }} />
      Dropped out · age 19
    </Glass>
    <Head top={1180}>
      19 saal ki umar mein <Blue>MIT</Blue> chhod diya…
    </Head>
  </Canvas>
);
const F9 = () => (
  // 0:20 · Zoom into object: the cursor taps the Scale AI icon; next, the camera flies into it.
  <Canvas>
    <div style={{ position: "absolute", left: 100, top: 400, display: "grid", gridTemplateColumns: "repeat(4, 190px)", gap: 40 }}>
      {Array.from({ length: 12 }, (_, i) =>
        i === 5 ? (
          <div key={i} style={{ width: 190, height: 190 }} />
        ) : (
          <div key={i} style={{ width: 190, height: 190, borderRadius: 43, background: "rgba(255,255,255,0.7)", boxShadow: "0 10px 26px rgba(40,30,80,0.08)" }} />
        ),
      )}
    </div>
    <Icon src="logo-scale.png" size={290} x={295} y={590} />
    <Tap x={440} y={735} />
    <Cursor x={450} y={725} />
    <Head top={1180}>
      aur shuru ki <Blue>Scale AI.</Blue>
    </Head>
  </Canvas>
);

export const APPLE_PANELS = [F1, F2, F3, F4, F5, F6, F7, F8, F9];
export const APPLE_NOTES = [
  { t: "0:00", vo: "June 2025 mein…", look: "Pastel sky (hook = emotional)", motion: "Opens punched in 1.3× and tilted 4°, eases back over 1.2 s; date chip pops (spring, 5% overshoot); headline types at ~20 cps" },
  { t: "0:02", vo: "Meta ne", look: "Light canvas", motion: "Transition: match cut on push-in. Glass banner drops in (ease-out 14 f); Meta icon lands with a soft thump" },
  { t: "0:03", vo: "$14 billion de diye", look: "Light canvas", motion: "Payment sheet rises in; number rolls up; the blue cursor taps Send on 'de diye' (click)" },
  { t: "0:05", vo: "yaani ₹1.2 lakh crore", look: "Light canvas", motion: "Word swap: highlight held 0.4 s → soft delete → retype '₹1.2 lakh crore'" },
  { t: "0:09", vo: "Kisi company ke liye nahi…", look: "Light canvas", motion: "Sideways pan in; the icon greys out; the ✕ chip pops on 'nahi' (low hit)" },
  { t: "0:10", vo: "sirf ek 28 saal ke ladke ke liye", look: "Pastel sky (emotional)", motion: "Shrink to card: the scene scales to 0.5 and becomes this portrait card; 'Age 28' chip pops" },
  { t: "0:14", vo: "Uska naam hai… Alexandr Wang", look: "Light canvas", motion: "Circle reveal out of the portrait (counter-zoom 1.12→1.0) into a contact card; the name types" },
  { t: "0:17", vo: "19 saal… MIT chhod diya", look: "Light canvas", motion: "Sideways pan: contact card out left, MIT card in right; glass banner drops in" },
  { t: "0:20", vo: "aur shuru ki Scale AI", look: "Light canvas", motion: "Cursor taps the Scale AI icon → zoom into object (rising swell) → circle-reveal the next chapter" },
];

export const AppleBoard: React.FC = () => {
  const P = APPLE_PANELS[Math.min(APPLE_PANELS.length - 1, useCurrentFrame())];
  return <P />;
};

export const AppleBoardSheet: React.FC = () => {
  const s = 0.26;
  return (
    <AbsoluteFill style={{ background: "#1b1b1f", padding: 36, display: "grid", gridTemplateColumns: `repeat(5, ${1080 * s}px)`, gap: 26, alignContent: "start" }}>
      {APPLE_PANELS.map((P, i) => (
        <div key={i}>
          <div style={{ width: 1080 * s, height: 1920 * s, overflow: "hidden", borderRadius: 12, position: "relative" }}>
            <div style={{ width: 1080, height: 1920, scale: String(s), transformOrigin: "0 0", position: "absolute" }}>
              <P />
            </div>
          </div>
          <div style={{ fontFamily: "Inter", color: "#eee", fontSize: 14, marginTop: 8, lineHeight: 1.35 }}>
            <b>
              {i + 1} · {APPLE_NOTES[i].t}
            </b>{" "}
            <i>"{APPLE_NOTES[i].vo}"</i>
            <div style={{ color: "#8fc1ff" }}>{APPLE_NOTES[i].look}</div>
            <div style={{ color: "#aaa" }}>{APPLE_NOTES[i].motion}</div>
          </div>
        </div>
      ))}
    </AbsoluteFill>
  );
};
