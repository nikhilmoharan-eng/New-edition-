import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Easing, Img, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { BRAND as B } from "./Ep1Board";
import tl from "../timelines/meta-scale-hi.json";

/*
 * "The $14B Hire" (Hindi), 0:00–0:16.5, animated from the approved storyboard (Ep1Board).
 * Motion rules (script/motion-principles.md):
 * - entrances ease-out (0.16,1,0.3,1); exits ease-in (0.7,0,0.84,0); moves within the frame ease-in-out
 * - UI pops 6–10 f, layout moves 12–18 f, staggered children 2–3 f apart
 * - anticipation before the big grow, springs with one small overshoot, continuous slow drift (no static frames)
 * - every word appears on the frame it is spoken (Hindi VO timeline)
 */
export const EP1M_FPS = 30;
export const EP1M_SEC = 16.5;
const FPS = EP1M_FPS;
const OUT = Easing.bezier(0.16, 1, 0.3, 1);
const IN = Easing.bezier(0.7, 0, 0.84, 0);
const INOUT = Easing.bezier(0.65, 0, 0.35, 1);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const M = (f: string) => staticFile(`meta-scale/media/${f}`);
const p = (t: number, a: number, d: number, ease = OUT) => interpolate(t, [a, a + d], [0, 1], { ...clamp, easing: ease });

// spoken word start times (s)
const L = Object.fromEntries((tl as { lines: { id: string; words: { start: number }[] }[] }).lines.map((l) => [l.id, l.words.map((w) => w.start)]));
const w = (id: string, i: number) => L[id][i] - 0.04;

// panel windows (s): [start, end]; each panel exits over its last 0.25 s
const WIN: [number, number][] = [
  [0, 2.35], // 1 June 2025 mein (line carries over into 2)
  [2.0, 3.08], // 2 Meta ne
  [3.0, 5.15], // 3 $14.3B
  [5.1, 8.75], // 4 rupee conversion
  [8.7, 10.35], // 5 company struck
  [10.3, 13.72], // 6 sirf ek [chip] 28 saal ke ladke ke liye
  [13.68, EP1M_SEC], // 7 chip grows into Wang; name types in
];
const exitOf = (t: number, i: number) => p(t, WIN[i][1] - 0.25, 0.25, IN);
const live = (t: number, i: number) => t >= WIN[i][0] && t < WIN[i][1];

const H1: React.CSSProperties = { fontFamily: B.sans, fontWeight: 500, fontSize: "var(--h1, 88px)", letterSpacing: -3, lineHeight: 1.0, color: B.ink, whiteSpace: "nowrap" };
const ITAL: React.CSSProperties = { fontFamily: B.serif, fontStyle: "italic", fontWeight: 400, letterSpacing: 0 };
type Lay = ReturnType<typeof layOf>;
const layOf = (V: boolean) => ({
  V,
  margin: V ? 80 : 96,
  chromeTop: V ? 220 : 64,
  X1: V ? 80 : 242, // grid column 1
  // 1-2
  h1: V ? 100 : 88,
  chipFrom: V ? [760, 1320] : [1280, 640],
  rowY: V ? 690 : 470, // HQ chip top
  textY: V ? 862 : 496, // 9:16: the line sits under the chip; 16:9: beside it
  textX0: V ? 80 : 242 + 190 + 22,
  guideY: V ? 912 : 540,
  guideV: V ? [660, 960] : [360, 360], // vertical guide inset top/bottom
  line1Y: V ? 640 : 360,
  row2Y: V ? 780 : 480,
  // 3
  numTop: V ? 800 : 390,
  numSize: V ? 98 : 128,
  // 4
  convTop: V ? 700 : 420,
  convLabelTop: V ? 1190 : 560,
  // 5
  twistTop: V ? 600 : 420,
  card: V ? { x: 280, y: 900, fx: 900, fy: 1500 } : { x: 1264, y: 360, fx: 1700, fy: 760 },
  // 6-7
  chip6: V ? { left: 398, top: 800, w: 180, h: 130 } : { left: 520, top: 380, w: 210, h: 150 },
  line6b: V ? 975 : 560,
  W: V ? 1080 : 1920,
  H: V ? 1920 : 1080,
  nameBottom: V ? 400 : 80,
  portraitPos: V ? "52% 30%" : "45% 32%",
});
const useLay = (): Lay => {
  const { width, height } = useVideoConfig();
  return layOf(height > width);
};

/** A word that rises out of a line mask on the frame it is spoken. */
const W: React.FC<{ t: number; at: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ t, at, children, style }) => {
  const k = p(t, at, 0.3);
  return (
    <span style={{ display: "inline-block", overflow: "hidden", verticalAlign: "bottom", paddingBottom: "0.12em", marginBottom: "-0.12em" }}>
      <span style={{ display: "inline-block", translate: `0px ${(1 - k) * 105}%`, opacity: k > 0 ? 1 : 0, ...style }}>{children}</span>
    </span>
  );
};
const Gap = () => <span style={{ display: "inline-block", width: "0.26em" }} />;
const Label: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <div style={{ fontFamily: B.mono, fontSize: 20, letterSpacing: 3, color: B.sub, textTransform: "uppercase", ...style }}>{children}</div>
);
const Chrome: React.FC<{ n: string; t: number; tc: string; at: number }> = ({ n, t, tc, at }) => {
  const G = useLay();
  return (
  <div style={{ position: "absolute", left: G.margin, top: G.chromeTop, right: G.margin, display: "flex", justifyContent: "space-between", opacity: p(t, at, 0.3) }}>
    <Label>{n}</Label>
    <Label>{tc}</Label>
  </div>
  );
};
const Chip: React.FC<{ src: string; w: number; h: number; pos?: string; fit?: "cover" | "contain"; bg?: string; style?: React.CSSProperties }> = ({ src, w: cw, h, pos = "50% 40%", fit = "cover", bg = "#ddd", style }) => (
  <div style={{ width: cw, height: h, borderRadius: 16, overflow: "hidden", background: bg, flexShrink: 0, boxShadow: "0 18px 40px rgba(20,20,20,0.18)", ...style }}>
    <Img src={M(src)} style={{ width: "100%", height: "100%", objectFit: fit, objectPosition: pos, padding: fit === "contain" ? 14 : 0 }} />
  </div>
);
const Cursor: React.FC<{ left: number; top: number; press?: number }> = ({ left, top, press = 0 }) => (
  <svg width={34} height={42} viewBox="0 0 17 21" style={{ position: "absolute", left, top, scale: String(1 - 0.15 * press), filter: "drop-shadow(0 3px 4px rgba(0,0,0,0.3))" }}>
    <path d="M1 1 L1 17 L5.2 13.2 L8 19.6 L10.8 18.4 L8.1 12.2 L13.8 12.2 Z" fill="#111" stroke="#fff" strokeWidth={1.3} />
  </svg>
);
/** pop with a small overshoot (spring) */
const pop = (t: number, at: number, damping = 14) => spring({ frame: Math.round((t - at) * FPS), fps: FPS, config: { damping, stiffness: 180 } });

/* ---------------------------------------------------------------- 1 + 2: June 2025 mein · Meta ne */
const P12: React.FC<{ t: number }> = ({ t }) => {
  const G = useLay();
  const X1 = G.X1;
  // 1) cursor drags the HQ chip from the right onto the guides (0.0–0.6 s), then the words rise in
  const drag = p(t, 0.0, 0.6, INOUT);
  const chipX = interpolate(drag, [0, 1], [G.chipFrom[0], X1]);
  const chipY = interpolate(drag, [0, 1], [G.chipFrom[1], G.rowY]) - Math.sin(drag * Math.PI) * 60; // arc
  const guides = p(t, 0.05, 0.3) * (1 - p(t, 0.75, 0.25));
  // 1 -> 2 (2.0–2.4 s): line moves up to row 1 and dims; HQ chip leaves (anticipation then shrink)
  const move = p(t, 2.0, 0.4, INOUT);
  const chipOut = p(t, 1.72, 0.27, INOUT); // leaves before the line starts to move (staging: one action at a time)
  const lineX = interpolate(move, [0, 1], [G.textX0, X1]);
  const lineY = interpolate(move, [0, 1], [G.textY, G.line1Y]);
  const lineCol = move > 0.5 ? B.sub : B.ink;
  const ex = exitOf(t, 1); // whole of panel 2 exits at 3.08
  return (
    <AbsoluteFill style={{ opacity: 1 - ex, translate: `0px ${-40 * ex}px` }}>
      <Chrome n={move < 0.5 ? "01 · The hook" : "01 · The hook"} t={t} tc={t < 2.3 ? "0:00.0" : "0:02.3"} at={0} />
      <div style={{ position: "absolute", left: 0, right: 0, top: G.guideY, borderTop: `1.5px dashed ${B.accent}`, opacity: 0.45 * guides }} />
      <div style={{ position: "absolute", left: X1 - 6, top: G.guideV[0], bottom: G.guideV[1], borderLeft: `1.5px dashed ${B.accent}`, opacity: 0.45 * guides }} />
      <div style={{ position: "absolute", left: chipX, top: chipY, rotate: `${-3 * drag}deg`, scale: String((1 - 0.04 * p(t, 1.72, 0.08)) * (1 - chipOut)), translate: `${-80 * chipOut}px 0px`, opacity: 1 - chipOut }}>
        <Chip src="meta-hq.jpg" w={190} h={140} style={{ outline: `3px solid rgba(215,38,43,${guides})`, outlineOffset: 4 }} />
      </div>
      {drag < 1 || t < 0.8 ? (
        <>
          <div style={{ position: "absolute", left: chipX + 120, top: chipY + 158, fontFamily: B.mono, fontSize: 16, color: "#fff", background: B.accent, padding: "3px 8px", borderRadius: 6, opacity: guides }}>
            x {Math.round(chipX - 26)} · y {Math.round(chipY)}
          </div>
          <div style={{ opacity: 1 - p(t, 0.65, 0.2) }}>
            <Cursor left={chipX + 150} top={chipY + 110} press={drag < 1 ? 1 : 0} />
          </div>
        </>
      ) : null}
      <div style={{ position: "absolute", left: lineX, top: lineY, ...H1, color: lineCol, transition: "none" }}>
        <W t={t} at={w("hook1", 0)}>June</W>
        <Gap />
        <W t={t} at={w("hook1", 1)}>2025</W>
        <Gap />
        <W t={t} at={w("hook1", 2)}>mein</W>
      </div>
      {/* row 2: logo as a word, Zuckerberg chip completes the line */}
      <div style={{ position: "absolute", left: X1, top: G.row2Y, display: "flex", alignItems: "center", gap: 22 }}>
        <div style={{ scale: String(pop(t, w("hook1", 3) - 0.06)), opacity: p(t, w("hook1", 3) - 0.06, 0.15) }}>
          <Chip src="logo-meta.png" w={150} h={110} fit="contain" bg="#fff" />
        </div>
        <div style={H1}>
          <W t={t} at={w("hook1", 3)}>Meta</W>
          <Gap />
          <W t={t} at={w("hook1", 4)}>ne</W>
        </div>
        <div style={{ scale: String(pop(t, w("hook1", 4) + 0.1)), opacity: p(t, w("hook1", 4) + 0.1, 0.15), rotate: "2deg" }}>
          <Chip src="zuck-mwc.jpg" w={150} h={110} pos="50% 18%" />
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ---------------------------------------------------------------- 3: the number */
const P3: React.FC<{ t: number }> = ({ t }) => {
  const G = useLay();
  const at = w("hook1", 5);
  const c = p(t, at, 0.6, Easing.out(Easing.cubic)); // 18 f count-up
  const val = Math.round(14_300_000_000 * c / 1e6) * 1e6;
  const ex = exitOf(t, 2);
  return (
    <AbsoluteFill style={{ opacity: 1 - ex, translate: `0px ${-40 * ex}px` }}>
      <Chrome n="02 · The number" t={t} tc="0:03.1" at={3.0} />
      <div style={{ position: "absolute", left: G.X1, top: G.numTop }}>
        <Label style={{ marginBottom: 18, opacity: p(t, 3.0, 0.25) }}>Paid by Meta · June 2025</Label>
        <div style={{ fontFamily: B.sans, fontWeight: 600, fontSize: G.numSize, letterSpacing: -5, color: B.ink, fontVariantNumeric: "tabular-nums", opacity: p(t, at, 0.12), scale: String(interpolate(pop(t, at + 0.6, 12), [0, 1], [1, 1])) }}>
          ${val.toLocaleString("en-US")}
        </div>
        <div style={{ display: "flex", gap: 12, marginTop: 22 }}>
          {[
            ["49% of Scale AI", true],
            ["cash deal", false],
          ].map(([txt, dark], k) => {
            const s = pop(t, w("hook1", 7) + k * 0.07);
            return (
              <div key={k} style={{ fontFamily: B.mono, fontSize: 20, padding: "6px 14px", borderRadius: 30, background: dark ? B.ink : "transparent", border: `1.5px solid ${B.ink}`, color: dark ? "#fff" : B.ink, scale: String(s), opacity: Math.min(1, s * 2) }}>
                {txt as string}
              </div>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ---------------------------------------------------------------- 4: make it local */
const P4: React.FC<{ t: number }> = ({ t }) => {
  const G = useLay();
  const inn = p(t, 5.1, 0.4, INOUT); // $ figure slides left and shrinks into place
  const rupee = pop(t, w("hook1", 11), 13);
  const ex = exitOf(t, 3);
  return (
    <AbsoluteFill style={{ opacity: 1 - ex, translate: `0px ${-40 * ex}px` }}>
      <Chrome n="02 · The number" t={t} tc="0:05.2" at={5.1} />
      <div style={{ position: "absolute", left: G.X1, top: G.convTop, display: "flex", flexDirection: G.V ? "column" : "row", alignItems: G.V ? "flex-start" : "center", gap: G.V ? 28 : 36 }}>
        <div style={{ fontFamily: B.sans, fontWeight: 500, fontSize: interpolate(inn, [0, 1], [G.numSize, 72]), letterSpacing: -3, color: inn > 0.5 ? B.sub : B.ink, translate: `0px ${(1 - inn) * -30}px` }}>$14.3B</div>
        <div style={{ fontFamily: B.mono, fontSize: 22, padding: "10px 18px", borderRadius: 40, background: "#fff", boxShadow: "0 10px 24px rgba(0,0,0,0.12)", scale: String(pop(t, w("hook1", 10))), opacity: p(t, w("hook1", 10), 0.15) }}>× ₹88 →</div>
        <div style={{ fontFamily: B.sans, fontWeight: 600, fontSize: 96, letterSpacing: -3, color: B.ink, whiteSpace: "nowrap" }}>
          <span style={{ display: "inline-block", scale: String(rupee), opacity: Math.min(1, rupee * 2), transformOrigin: "0% 70%" }}>₹1.2</span>{" "}
          <W t={t} at={w("hook1", 12)} style={{ ...ITAL, color: B.accent }}>
            lakh crore
          </W>
        </div>
      </div>
      <Label style={{ position: "absolute", left: G.X1, top: G.convLabelTop, opacity: p(t, w("hook1", 9), 0.3) }}>yaani kareeb · about</Label>
    </AbsoluteFill>
  );
};

/* ---------------------------------------------------------------- 5: the twist */
const P5: React.FC<{ t: number }> = ({ t }) => {
  const G = useLay();
  const fly = p(t, 8.72, 0.55); // card flies in on an arc
  const strike = p(t, w("hook2", 4), 0.27, INOUT); // 8 f strike on "nahi"
  const ex = exitOf(t, 4);
  return (
    <AbsoluteFill style={{ opacity: 1 - ex, translate: `0px ${-40 * ex}px` }}>
      <Chrome n="03 · The twist" t={t} tc="0:08.8" at={8.7} />
      <div style={{ position: "absolute", left: G.X1, top: G.twistTop }}>
        <div style={H1}>
          <W t={t} at={w("hook2", 0)}>Kisi</W>
          <Gap />
          <W t={t} at={w("hook2", 1)}>company</W>
        </div>
        <div style={{ ...H1, marginTop: 10 }}>
          <W t={t} at={w("hook2", 2)}>ke</W>
          <Gap />
          <W t={t} at={w("hook2", 3)}>liye</W>
          <Gap />
          <W t={t} at={w("hook2", 4)} style={{ ...ITAL, color: B.accent }}>
            nahi…
          </W>
        </div>
      </div>
      <div style={{ position: "absolute", left: interpolate(fly, [0, 1], [G.card.fx, G.card.x]), top: interpolate(fly, [0, 1], [G.card.fy, G.card.y]) - Math.sin(fly * Math.PI) * 80, width: 520, height: 320, borderRadius: 24, background: "#fff", boxShadow: "0 24px 60px rgba(0,0,0,0.14)", display: "flex", alignItems: "center", justifyContent: "center", rotate: `${interpolate(fly, [0, 1], [12, 2])}deg`, opacity: p(t, 8.72, 0.15) }}>
        <Img src={M("logo-scale.png")} style={{ width: 300, opacity: interpolate(strike, [0, 1], [1, 0.5]) }} />
        <div style={{ position: "absolute", left: -20, top: "50%", height: 8, width: `${strike * 112}%`, background: B.accent, rotate: "-8deg", borderRadius: 4, transformOrigin: "0 50%" }} />
        <Label style={{ position: "absolute", left: 24, bottom: 20 }}>company</Label>
      </div>
    </AbsoluteFill>
  );
};

/* ---------------------------------------------------------------- 6 + 7: the person, then meet him */
const P67: React.FC<{ t: number }> = ({ t }) => {
  const G = useLay();
  const CHIP = G.chip6; // where the chip sits in panel 6
  const chipIn = p(t, w("hook2", 6), 0.35); // words part, chip slides in on "ek"
  const badge = pop(t, w("hook2", 7), 10);
  const wordsOut = p(t, 13.55, 0.2, IN);
  // grow (13.68 s): anticipation -4% for 3 f, then 14 f to fill the frame inset 40 px
  const g0 = 13.68;
  const antic = interpolate(t, [g0, g0 + 0.1, g0 + 0.15], [1, 0.96, 1], clamp);
  const grow = p(t, g0 + 0.1, 0.47, INOUT);
  const R = {
    left: interpolate(grow, [0, 1], [CHIP.left, 40]),
    top: interpolate(grow, [0, 1], [CHIP.top, 40]),
    w: interpolate(grow, [0, 1], [CHIP.w, G.W - 80]),
    h: interpolate(grow, [0, 1], [CHIP.h, G.H - 80]),
    r: interpolate(grow, [0, 1], [16, 28]),
  };
  const name = "Alexandr Wang";
  const typed = Math.floor(interpolate(t, [w("name", 3), w("name", 4) + 0.35], [0, name.length], clamp));
  const caret = Math.floor(t * 2.5) % 2 === 0;
  const drift = interpolate(t, [g0 + 0.6, EP1M_SEC], [1.0, 1.05], clamp); // slow push on the portrait
  return (
    <AbsoluteFill>
      <div style={{ opacity: 1 - wordsOut }}>
        <Chrome n="03 · The twist" t={t} tc="0:10.4" at={10.3} />
        {/* "sirf ek" ends 22 px left of the chip; "saal ke" starts 22 px right of it */}
        <div style={{ position: "absolute", right: G.W - CHIP.left + 22 + (1 - chipIn) * -60, top: CHIP.top + (CHIP.h - G.h1) / 2, ...H1, color: B.sub }}>
          <W t={t} at={w("hook2", 5)}>sirf</W>
          <Gap />
          <W t={t} at={w("hook2", 6)}>ek</W>
        </div>
        <div style={{ position: "absolute", left: CHIP.left + CHIP.w + 22, top: CHIP.top + (CHIP.h - G.h1) / 2, ...H1 }}>
          <W t={t} at={w("hook2", 8)}>saal</W>
          <Gap />
          <W t={t} at={w("hook2", 9)}>ke</W>
        </div>
        <div style={{ position: "absolute", left: G.X1, top: G.line6b, ...H1, ...ITAL, fontSize: "var(--h1b, 104px)" }}>
          <W t={t} at={w("hook2", 10)}>ladke</W>
          <Gap />
          <W t={t} at={w("hook2", 11)}>ke</W>
          <Gap />
          <W t={t} at={w("hook2", 12)}>liye.</W>
        </div>
      </div>
      {/* the chip that becomes the full frame */}
      <div style={{ position: "absolute", left: R.left, top: R.top + (1 - chipIn) * 40, width: R.w, height: R.h, borderRadius: R.r, overflow: "hidden", opacity: chipIn, scale: String(antic), boxShadow: "0 18px 40px rgba(20,20,20,0.18)" }}>
        <Img src={M("wang-redtie.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: G.portraitPos, scale: String(drift) }} />
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(rgba(0,0,0,0) 55%, rgba(0,0,0,0.55))", opacity: grow }} />
        {grow >= 1 ? (
          <div style={{ position: "absolute", left: G.V ? 60 : 80, bottom: G.nameBottom }}>
            <div style={{ fontFamily: B.sans, fontWeight: 500, fontSize: 64, letterSpacing: -2, color: "#fff", whiteSpace: "nowrap" }}>
              {name.slice(0, typed)}
              <span style={{ color: B.gold, opacity: caret ? 1 : 0 }}>|</span>
            </div>
            <div style={{ fontFamily: B.mono, fontSize: 22, letterSpacing: 2, color: "rgba(255,255,255,0.85)", marginTop: 8, opacity: p(t, w("name", 4) + 0.2, 0.3) }}>FOUNDER & CEO · SCALE AI</div>
          </div>
        ) : null}
      </div>
      {t < g0 + 0.2 ? (
        <div style={{ position: "absolute", left: CHIP.left + CHIP.w - 46, top: CHIP.top - 18, width: 64, height: 64, borderRadius: "50%", background: B.accent, color: "#fff", fontFamily: B.sans, fontWeight: 700, fontSize: 28, display: "flex", alignItems: "center", justifyContent: "center", scale: String(badge * (1 - p(t, g0, 0.15, IN))), opacity: Math.min(1, badge * 2) }}>28</div>
      ) : null}
    </AbsoluteFill>
  );
};

/* ---------------------------------------------------------------- reel */
export const Ep1Motion: React.FC = () => {
  const f = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const V = height > width;
  const t = f / fps;
  // continuous slow drift on the whole stage (no dead-still frames); resets gently per section
  const drift = 1 + 0.012 * Math.sin((t / EP1M_SEC) * Math.PI);
  const sfx: [number, string, number][] = [
    [0.55, "tick", 0.16], // chip lands
    [w("hook1", 3) - 0.06, "tick", 0.12],
    [w("hook1", 5), "ding", 0.1], // count-up
    [w("hook1", 11), "tick", 0.14],
    [w("hook2", 4), "stamp", 0.22], // strike
    [w("hook2", 7), "tick", 0.14], // 28 badge
    [13.78, "whoosh", 0.08], // the grow
  ];
  return (
    <AbsoluteFill style={{ background: B.bg, ["--h1" as string]: `${V ? 100 : 88}px`, ["--h1b" as string]: `${V ? 112 : 104}px` }}>
      <AbsoluteFill style={{ scale: String(drift) }}>
        {live(t, 0) || live(t, 1) ? <P12 t={t} /> : null}
        {live(t, 2) ? <P3 t={t} /> : null}
        {live(t, 3) ? <P4 t={t} /> : null}
        {live(t, 4) ? <P5 t={t} /> : null}
        {live(t, 5) || live(t, 6) ? <P67 t={t} /> : null}
      </AbsoluteFill>
      <Audio src={staticFile("meta-scale-hi/vo.wav")} />
      <Audio src={staticFile("meta-scale-hi/music.wav")} volume={(fr) => 0.16 * interpolate(fr / FPS, [EP1M_SEC - 0.8, EP1M_SEC], [1, 0], clamp)} />
      {sfx.map(([at, src, vol], i) => (
        <Sequence key={i} from={Math.max(0, Math.round(at * FPS))} durationInFrames={45}>
          <Audio src={staticFile(`sfx-earshot/${src}.wav`)} volume={vol} />
        </Sequence>
      ))}
      {/* typing clicks for the name */}
      {Array.from({ length: 13 }, (_, k) => (
        <Sequence key={`k${k}`} from={Math.round((w("name", 3) + k * 0.07) * FPS)} durationInFrames={6}>
          <Audio src={staticFile("sfx-earshot/key.wav")} volume={0.05} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
