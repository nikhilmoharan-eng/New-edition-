import React from "react";
import { Audio } from "@remotion/media";
import { loadFont } from "@remotion/fonts";
import { AbsoluteFill, Easing, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Grain, Vignette } from "../reel/kit";

/*
 * Motivational reel: "When you lose your money, you lose nothing..."
 * Four scenes, each with a background drawn in code: falling gold coins (money), a heartbeat
 * monitor (health), god-rays and dust (character), and black with one gold line (remember that).
 * Big words in Anton, the verdicts in Cinzel, the connecting words in Instrument Serif italic.
 */
loadFont({ family: "Anton", url: staticFile("fonts/anton-latin-400-normal.woff2"), weight: "400" });
for (const w of ["400", "700", "900"]) loadFont({ family: "Cinzel", url: staticFile(`fonts/cinzel-latin-${w}-normal.woff2`), weight: w });

const ANTON = "Anton, Impact, sans-serif";
const CINZEL = "Cinzel, serif";
const SERIF = "'Instrument Serif', serif";
const GOLD = "#E8C26A";
export const MOTIV_FPS = 30;
export const MOTIV_FRAMES = Math.ceil(14.97 * MOTIV_FPS);

// word timings from Whisper (seconds)
const T = {
  money: [0.0, 0.86, 2.08, 2.56],
  health: [3.64, 4.48, 5.56, 5.96],
  character: [7.16, 7.84, 8.68, 9.22],
  remember: [12.1, 12.66],
};
const SCENES = [0, 3.4, 6.95, 11.4, 14.97];

/* ------------------------------------------------------------------ helpers */
const useT = () => useCurrentFrame() / MOTIV_FPS;
const ease = Easing.bezier(0.16, 1, 0.3, 1);
const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
/** blur-in word reveal at time `at` (s) */
const reveal = (t: number, at: number, dur = 0.3) => {
  const p = interpolate(t, [at, at + dur], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease });
  return { opacity: p, filter: `blur(${(1 - p) * 14}px)`, translate: `0px ${(1 - p) * 24}px` };
};
/** impact slam: 1.25 -> 1.00 in 5 frames with a small decaying shake */
const slam = (t: number, at: number) => {
  const k = (t - at) * MOTIV_FPS;
  if (k < 0) return { opacity: 0, scale: "1.25" };
  const s = interpolate(k, [0, 5], [1.25, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const shake = k < 8 ? Math.sin(k * 2.7) * 4 * (1 - k / 8) : 0;
  return { opacity: interpolate(k, [0, 2], [0, 1], { extrapolateRight: "clamp" }), scale: String(s), translate: `${shake}px ${-shake * 0.6}px` };
};

/* A scene's text stack: lead-in line, big word, small line, verdict. */
const Stack: React.FC<{ times: number[]; lead: string; big: string; small: string; verdict: string; bigColor: string; verdictStyle: React.CSSProperties }> = ({ times, lead, big, small, verdict, bigColor, verdictStyle }) => {
  const t = useT();
  const { width } = useVideoConfig();
  const u = width / 1080;
  const leadWords = lead.split(" ");
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", flexDirection: "column", padding: `0 ${70 * u}px`, translate: `0px ${-60 * u}px` }}>
      <div style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 76 * u, color: "rgba(255,255,255,0.88)", display: "flex", gap: 18 * u }}>
        {leadWords.map((w, i) => (
          <span key={i} style={reveal(t, times[0] + i * ((times[1] - times[0]) / leadWords.length))}>
            {w}
          </span>
        ))}
      </div>
      <div style={{ fontFamily: ANTON, fontSize: (big.length > 7 ? 200 : 290) * u, lineHeight: 1.05, color: bigColor, letterSpacing: 2 * u, textTransform: "uppercase", textShadow: "0 10px 40px rgba(0,0,0,0.6)", ...slam(t, times[1]) }}>{big}</div>
      <div style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 72 * u, color: "rgba(255,255,255,0.8)", marginTop: 26 * u, ...reveal(t, times[2]) }}>{small}</div>
      <div style={{ fontFamily: CINZEL, ...verdictStyle, ...reveal(t, times[3], 0.4) }}>{verdict}</div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ backgrounds */
const Coins: React.FC = () => {
  const t = useT();
  const { width: W, height: H } = useVideoConfig();
  const fade = interpolate(t, [2.56, 3.3], [1, 0.15], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 35%, #2a2214 0%, #0b0906 70%)" }}>
      {Array.from({ length: 46 }, (_, i) => {
        const size = (40 + rnd(i) * 90) * (W / 1080);
        const depth = 0.35 + rnd(i + 9) * 0.65;
        const y = ((rnd(i + 3) * 1.4 + t * (0.18 + depth * 0.32)) % 1.4) * H - 0.2 * H;
        const x = rnd(i + 5) * W;
        const flip = Math.cos(t * (2 + rnd(i + 7) * 4) + i);
        return (
          <div key={i} style={{ position: "absolute", left: x, top: y, width: size, height: size, borderRadius: "50%", scale: `${Math.max(0.08, Math.abs(flip))} 1`, rotate: `${rnd(i + 11) * 60 - 30}deg`, background: "radial-gradient(circle at 35% 30%, #fff3c4 0%, #e8c26a 30%, #a87a26 70%, #5e3f10 100%)", boxShadow: `inset 0 0 0 ${size * 0.07}px rgba(94,63,16,0.6)`, opacity: depth * fade, filter: `blur(${(1 - depth) * 6}px) saturate(${fade})` }} />
        );
      })}
    </AbsoluteFill>
  );
};

const Heartbeat: React.FC = () => {
  const t = useT() - SCENES[1];
  const { width: W, height: H } = useVideoConfig();
  const y0 = H * 0.78;
  const period = 0.85;
  const speed = W * 0.5; // px per second
  const pts: string[] = [];
  for (let x = 0; x <= W; x += 6) {
    const s = (x - W * 0.82) / speed + t; // time at this x (head at 82% width)
    const ph = ((s % period) + period) % period;
    let dy = 0;
    if (ph > 0.3 && ph < 0.34) dy = -(ph - 0.3) * 1600;
    else if (ph >= 0.34 && ph < 0.38) dy = -64 + (ph - 0.34) * 4800;
    else if (ph >= 0.38 && ph < 0.42) dy = 128 - (ph - 0.38) * 3200;
    if (x > W * 0.82) dy = 0;
    pts.push(`${x},${y0 + dy}`);
  }
  // the beat glows on each spike, stronger when "health" and "something" land
  const ph = ((t % period) + period) % period;
  const pulse = Math.max(0, 1 - Math.abs(ph - 0.36) * 8);
  const alarm = interpolate(useT(), [5.96, 6.9], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 45%, rgba(${120 + 60 * pulse},18,24,1) 0%, #120406 65%, #070203 100%)` }}>
      {/* monitor grid */}
      <AbsoluteFill style={{ backgroundImage: "linear-gradient(rgba(255,80,90,0.07) 1px, transparent 1px), linear-gradient(90deg, rgba(255,80,90,0.07) 1px, transparent 1px)", backgroundSize: `${W / 12}px ${W / 12}px` }} />
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <polyline points={pts.join(" ")} fill="none" stroke="#ff5a64" strokeWidth={5} strokeLinejoin="round" style={{ filter: "drop-shadow(0 0 12px #ff2a3a)", opacity: 1 - alarm * 0.6 }} />
        <circle cx={W * 0.82} cy={y0} r={10 + 8 * pulse} fill="#ffd0d4" style={{ filter: "drop-shadow(0 0 18px #ff2a3a)" }} />
      </svg>
      <div style={{ position: "absolute", right: W * 0.08, top: H * 0.12, fontFamily: "'JetBrains Mono', monospace", fontSize: W * 0.045, color: "#ff5a64", opacity: 0.85 }}>♥ {Math.round(72 - alarm * 30)} BPM</div>
    </AbsoluteFill>
  );
};

const Rays: React.FC = () => {
  const t = useT() - SCENES[2];
  const { width: W, height: H } = useVideoConfig();
  const flash = interpolate(useT(), [9.22, 9.3, 9.9], [0, 0.55, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 0%, #2b2110 0%, #0a0805 55%, #050403 100%)", overflow: "hidden" }}>
      {/* god rays from the top */}
      {Array.from({ length: 9 }, (_, i) => (
        <div key={i} style={{ position: "absolute", left: W * 0.5 - W * 0.06, top: -H * 0.1, width: W * 0.12, height: H * 1.3, transformOrigin: "50% 0%", rotate: `${(i - 4) * 9 + Math.sin(t * 0.6 + i) * 2}deg`, background: "linear-gradient(rgba(255,220,150,0.28), rgba(255,220,150,0))", filter: `blur(${20 + i * 2}px)`, opacity: 0.45 + 0.25 * Math.sin(t * 1.3 + i * 1.7) }} />
      ))}
      {/* dust */}
      {Array.from({ length: 70 }, (_, i) => {
        const x = (rnd(i) * W + Math.sin(t * 0.5 + i) * 30) % W;
        const y = H - ((rnd(i + 2) * H + t * (20 + rnd(i + 4) * 50)) % H);
        return <div key={i} style={{ position: "absolute", left: x, top: y, width: 3 + rnd(i + 6) * 5, height: 3 + rnd(i + 6) * 5, borderRadius: "50%", background: "#ffe7b0", opacity: 0.25 + rnd(i + 8) * 0.5, filter: "blur(1px)" }} />;
      })}
      <AbsoluteFill style={{ background: "#fff6df", opacity: flash }} />
    </AbsoluteFill>
  );
};

const Remember: React.FC = () => {
  const t = useT();
  const { width: W } = useVideoConfig();
  const u = W / 1080;
  const line = interpolate(t, [12.7, 13.6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease });
  const out = interpolate(t, [14.3, 14.97], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ background: "#050505", justifyContent: "center", alignItems: "center", flexDirection: "column", opacity: out }}>
      <div style={{ display: "flex", gap: 26 * u, fontFamily: SERIF, fontStyle: "italic", fontSize: 150 * u, color: "#fff", textShadow: "0 0 30px rgba(255,255,255,0.35)", scale: String(interpolate(t, [12.1, 14.97], [1.0, 1.06])) }}>
        <span style={reveal(t, T.remember[0], 0.45)}>Remember</span>
        <span style={{ ...reveal(t, T.remember[1], 0.45), color: GOLD }}>that.</span>
      </div>
      <div style={{ width: 520 * u * line, height: 3 * u, background: GOLD, marginTop: 30 * u, boxShadow: `0 0 16px ${GOLD}` }} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ reel */
const Drift: React.FC<{ children: React.ReactNode; i: number }> = ({ children, i }) => {
  const t = useT();
  return <AbsoluteFill style={{ scale: String(interpolate(t, [SCENES[i], SCENES[i + 1]], [1.0, 1.06])) }}>{children}</AbsoluteFill>;
};

const STACKS = (u: number) => [
  { times: T.money, lead: "When you lose your", big: "Money", small: "you lose", verdict: "NOTHING.", bigColor: GOLD, verdictStyle: { fontWeight: 400, fontSize: 110 * u, letterSpacing: 18 * u, color: "rgba(255,255,255,0.75)" } },
  { times: T.health, lead: "When you lose your", big: "Health", small: "you lose", verdict: "SOMETHING.", bigColor: "#ffffff", verdictStyle: { fontWeight: 700, fontSize: 104 * u, letterSpacing: 12 * u, color: "#ff8088", textShadow: "0 0 24px rgba(255,60,70,0.5)" } },
  { times: T.character, lead: "When you lose your", big: "Character", small: "you lose", verdict: "EVERYTHING.", bigColor: "#ffffff", verdictStyle: { fontWeight: 900, fontSize: 108 * u, letterSpacing: 8 * u, color: GOLD, textShadow: "0 0 30px rgba(232,194,106,0.7), 0 0 80px rgba(232,194,106,0.35)" } },
];

export const Motivation: React.FC = () => {
  const t = useT();
  const { width } = useVideoConfig();
  const u = width / 1080;
  const scene = SCENES.findIndex((s, i) => t >= s && t < (SCENES[i + 1] ?? 1e9));
  const BG = [Coins, Heartbeat, Rays];
  const Bg = BG[scene];
  // quick white blink on each scene change
  const sinceCut = Math.min(...SCENES.slice(1, 4).map((s) => (t >= s ? t - s : 99)));
  const blink = interpolate(sinceCut, [0, 0.12], [0.35, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const sfx: [number, string, number][] = [
    [0.84, "impact", 0.22], [3.6, "whoosh", 0.12], [4.46, "impact", 0.22], [6.9, "riser", 0.14],
    [7.82, "impact", 0.28], [9.2, "impact", 0.42], [11.4, "whoosh", 0.1],
  ];
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {Bg ? <Drift i={scene}><Bg /></Drift> : null}
      {scene >= 0 && scene < 3 ? <Stack {...STACKS(u)[scene]} /> : null}
      {scene === 3 ? <Remember /> : null}
      <AbsoluteFill style={{ background: "#fff", opacity: blink }} />
      <Vignette strength={0.6} />
      <Grain opacity={0.08} />
      <Audio src={staticFile("motiv/lose.wav")} />
      {sfx.map(([at, src, vol], i) => (
        <Sequence key={i} from={Math.round(at * MOTIV_FPS)} durationInFrames={60}>
          <Audio src={staticFile(`sfx-earshot/${src}.wav`)} volume={vol} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
