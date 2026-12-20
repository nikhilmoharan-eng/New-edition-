import React from "react";
import { Audio } from "@remotion/media";
import { loadFont } from "@remotion/fonts";
import { AbsoluteFill, Easing, interpolate, Sequence, spring, staticFile, useCurrentFrame } from "remotion";
import tl from "../timelines/liquidity-chai.json";

/*
 * "Liquidity, explained by a chai seller" — vertical 9:16 reel in the analogy -> chart style
 * (script/analogy-chart-style-blueprint.md). Original analogy: Raju's chai cart outside a cricket stadium.
 * World A: flat 2D illustrated night stadium (drawn in SVG, characters animated in code).
 * World B: dark-teal chart card. Bridge = crowd heads morph into order dots. Everything lands on the voice.
 */
for (const w of ["500", "600", "700", "800"]) loadFont({ family: "Poppins", url: staticFile(`fonts/poppins-latin-${w}-normal.woff2`), weight: w });

const FPS = 30;
const T = tl as { duration: number; lines: { id: string; start: number; end: number; words: { text: string; start: number; end: number }[] }[] };
const LN = Object.fromEntries(T.lines.map((l) => [l.id, l]));
const w = (id: string, i: number) => LN[id].words[i].start - 0.03;
const st = (id: string) => LN[id].start;
export const LIQ_SEC = Math.ceil((T.duration + 1.6) * 10) / 10;

const POP = "Poppins, Inter, sans-serif";
const C = {
  gold: "#F2B33D",
  green: "#2EE59D",
  red: "#F0566A",
  teal0: "#081219",
  teal1: "#0E1E26",
  ink: "#F2F5F5",
  sub: "rgba(242,245,245,0.62)",
};
const OUT = Easing.bezier(0.16, 1, 0.3, 1);
const IN = Easing.bezier(0.7, 0, 0.84, 0);
const INOUT = Easing.bezier(0.65, 0, 0.35, 1);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const p = (t: number, a: number, d: number, e = OUT) => interpolate(t, [a, a + d], [0, 1], { ...clamp, easing: e });
const pop = (t: number, at: number, damping = 13) => spring({ frame: Math.round((t - at) * FPS), fps: FPS, config: { stiffness: 220, damping } });
const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

/* ============================================================ WORLD A: illustrated night stadium */
const SKIN = ["#C98B5E", "#A86E45", "#E0A97E", "#8A5634", "#D69A6B"];
const SHIRT = ["#2F6FD6", "#2F6FD6", "#2F6FD6", "#F28C28", "#E8E8E8", "#1F9D73", "#C43D5A", "#2F6FD6"];

/** a simple flat person; walk = phase (radians) when moving, null when standing */
const Person: React.FC<{ x: number; y: number; s: number; i: number; walk: number | null }> = ({ x, y, s, i, walk }) => {
  const sw = walk === null ? 0 : Math.sin(walk) * 18;
  const bob = walk === null ? 0 : Math.abs(Math.sin(walk)) * 3;
  const skin = SKIN[i % SKIN.length];
  const shirt = SHIRT[i % SHIRT.length];
  return (
    <g transform={`translate(${x} ${y - bob * s}) scale(${s})`}>
      <ellipse cx={0} cy={2} rx={22} ry={6} fill="rgba(0,0,0,0.28)" />
      <rect x={-9} y={-54} width={8} height={54} rx={4} fill="#2A3350" transform={`rotate(${sw} -5 -54)`} />
      <rect x={1} y={-54} width={8} height={54} rx={4} fill="#253049" transform={`rotate(${-sw} 5 -54)`} />
      <rect x={-17} y={-112} width={34} height={64} rx={14} fill={shirt} />
      <rect x={-25} y={-106} width={9} height={46} rx={4.5} fill={shirt} transform={`rotate(${-sw * 0.8} -20 -104)`} />
      <rect x={16} y={-106} width={9} height={46} rx={4.5} fill={shirt} transform={`rotate(${sw * 0.8} 20 -104)`} />
      <circle cx={0} cy={-128} r={17} fill={skin} />
      <path d="M -17 -132 Q -15 -150 0 -149 Q 15 -150 17 -132 Q 9 -142 0 -141 Q -9 -142 -17 -132 Z" fill="#1E1A1A" />
    </g>
  );
};

/** Raju: chai seller with a white topi, mustache, kurta; pours from a kettle when `pour` > 0 */
const Raju: React.FC<{ x: number; y: number; s: number; t: number; pour: number; count?: number }> = ({ x, y, s, t, pour, count = 0 }) => {
  const blink = Math.floor(t * 30) % 110 < 4;
  const arm = -25 - pour * 45 + Math.sin(t * 6) * 3 * pour;
  const notes = count > 0 ? Math.sin(t * 9) * 8 : 0;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-34} y={-150} width={68} height={100} rx={22} fill="#7FB2D9" />
      <rect x={-6} y={-150} width={12} height={40} fill="#5E93BD" />
      <circle cx={0} cy={-176} r={30} fill="#B97A50" />
      <path d="M -30 -186 Q -30 -214 0 -214 Q 30 -214 30 -186 Z" fill="#F4F1EA" />
      <rect x={-31} y={-190} width={62} height={7} rx={3} fill="#E5E0D4" />
      {blink ? <rect x={-14} y={-178} width={9} height={2} fill="#1E1A1A" /> : <circle cx={-10} cy={-177} r={3.4} fill="#1E1A1A" />}
      {blink ? <rect x={6} y={-178} width={9} height={2} fill="#1E1A1A" /> : <circle cx={10} cy={-177} r={3.4} fill="#1E1A1A" />}
      <path d="M -16 -162 Q -8 -168 0 -163 Q 8 -168 16 -162 Q 8 -158 0 -161 Q -8 -158 -16 -162 Z" fill="#2A1E18" />
      <path d="M -7 -153 Q 0 -149 7 -153" stroke="#7A4A2E" strokeWidth={2.5} fill="none" strokeLinecap="round" />
      {/* left arm holds the cup; right arm pours from the kettle (or counts money) */}
      <rect x={-46} y={-142} width={14} height={58} rx={7} fill="#7FB2D9" transform="rotate(18 -39 -140)" />
      <g transform={`rotate(${count > 0 ? -70 + notes : arm} 39 -140)`}>
        <rect x={32} y={-142} width={14} height={60} rx={7} fill="#7FB2D9" />
        {count > 0 ? (
          <g transform="translate(39 -80)">
            {[0, 1, 2].map((k) => (
              <rect key={k} x={-22 + k * 4} y={-8 - k * 5} width={44} height={22} rx={3} fill={k === 2 ? "#E58FB5" : "#D07AA2"} stroke="#9A4F75" strokeWidth={1.5} />
            ))}
          </g>
        ) : (
          <g transform="translate(39 -78)">
            <path d="M -22 -6 Q -22 -26 0 -26 Q 22 -26 22 -6 L 18 18 L -18 18 Z" fill="#B9BDC4" stroke="#8C9097" strokeWidth={2} />
            <path d="M 20 -12 L 40 -26" stroke="#8C9097" strokeWidth={6} strokeLinecap="round" />
          </g>
        )}
      </g>
    </g>
  );
};

/** the chai cart: counter, striped canopy, sign, warm lamp, cups, rising steam */
const Cart: React.FC<{ x: number; y: number; s: number; t: number; pour: number; count?: number }> = ({ x, y, s, t, pour, count }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={8} rx={190} ry={22} fill="rgba(0,0,0,0.35)" />
    {/* lamp glow */}
    <circle cx={0} cy={-260} r={230} fill="url(#lampGlow)" />
    <rect x={-150} y={-330} width={10} height={250} fill="#6B4A2E" />
    <rect x={140} y={-330} width={10} height={250} fill="#6B4A2E" />
    {Array.from({ length: 8 }, (_, k) => (
      <path key={k} d={`M ${-170 + k * 42.5} -330 L ${-170 + (k + 1) * 42.5} -330 L ${-170 + (k + 1) * 42.5} -296 Q ${-170 + (k + 0.5) * 42.5} -280 ${-170 + k * 42.5} -296 Z`} fill={k % 2 ? "#F4F1EA" : "#D6453B"} />
    ))}
    <circle cx={0} cy={-268} r={11} fill="#FFE7A8" />
    <Raju x={0} y={-80} s={1} t={t} pour={pour} count={count} />
    <rect x={-160} y={-110} width={320} height={110} rx={10} fill="#8B5A2B" />
    <rect x={-160} y={-118} width={320} height={16} rx={6} fill="#A9713A" />
    <rect x={-118} y={-86} width={236} height={50} rx={8} fill="#F2B33D" />
    <text x={0} y={-52} textAnchor="middle" fontFamily={POP} fontWeight={800} fontSize={30} fill="#3A2412">
      RAJU CHAI ₹10
    </text>
    {[-120, -96, 96, 120].map((cx, k) => (
      <g key={k}>
        <path d={`M ${cx - 10} -146 L ${cx + 10} -146 L ${cx + 7} -122 L ${cx - 7} -122 Z`} fill="#F4F1EA" />
        <rect x={cx - 8} y={-144} width={16} height={8} fill="#C47A3A" />
      </g>
    ))}
    {[0, 1, 2].map((k) => {
      const ph = (t * 0.6 + k / 3) % 1;
      return <path key={k} d={`M ${-100 + k * 10} ${-150 - ph * 90} q 10 -14 0 -28 q -10 -14 0 -28`} stroke="rgba(255,255,255,0.45)" strokeWidth={5} fill="none" strokeLinecap="round" opacity={Math.sin(ph * Math.PI)} />;
    })}
    {[-120, 120].map((cx) => (
      <g key={cx}>
        <circle cx={cx} cy={6} r={28} fill="#2A2A30" />
        <circle cx={cx} cy={6} r={12} fill="#77787F" />
      </g>
    ))}
  </g>
);

const Stadium: React.FC<{ t: number; over: boolean; gateGlow: number }> = ({ t, over, gateGlow }) => (
  <g>
    {/* floodlight beams */}
    {[170, 910].map((x, k) => (
      <g key={x}>
        <path d={`M ${x} 470 L ${x + (k ? -420 : 420)} 900 L ${x + (k ? -120 : 120)} 900 Z`} fill="rgba(255,244,210,0.07)" />
        <rect x={x - 6} y={470} width={12} height={250} fill="#262A40" />
        <rect x={x - 60} y={430} width={120} height={56} rx={6} fill="#2C3150" />
        {Array.from({ length: 8 }, (_, j) => (
          <circle key={j} cx={x - 45 + (j % 4) * 30} cy={446 + Math.floor(j / 4) * 24} r={9} fill="#FFF6D8" />
        ))}
        <circle cx={x} cy={458} r={170} fill="url(#floodGlow)" />
      </g>
    ))}
    {/* the bowl */}
    <path d="M 60 900 L 60 640 Q 540 520 1020 640 L 1020 900 Z" fill="#2B2E4A" />
    <path d="M 60 640 Q 540 520 1020 640 L 1020 668 Q 540 552 60 668 Z" fill="#3A3E63" />
    {Array.from({ length: 4 }, (_, r) =>
      Array.from({ length: 22 }, (_, c) => (
        <rect key={`${r}-${c}`} x={90 + c * 42} y={700 + r * 36} width={26} height={12} rx={3} fill={rnd(r * 30 + c + Math.floor(t * 3)) > 0.82 ? "#FFE7A8" : "#4A4F7A"} />
      )),
    )}
    <rect x={120} y={672} width={230} height={40} rx={6} fill="#C43D5A" />
    <text x={235} y={700} textAnchor="middle" fontFamily={POP} fontWeight={800} fontSize={20} fill="#FFF">T20 FINAL TONIGHT</text>
    <rect x={730} y={672} width={230} height={40} rx={6} fill="#2F6FD6" />
    <text x={845} y={700} textAnchor="middle" fontFamily={POP} fontWeight={800} fontSize={20} fill="#FFF">GO INDIA GO!</text>
    {/* scoreboard */}
    <rect x={380} y={560} width={320} height={96} rx={10} fill="#11131F" stroke="#4A4F7A" strokeWidth={4} />
    <text x={540} y={622} textAnchor="middle" fontFamily={POP} fontWeight={800} fontSize={over ? 40 : 38} fill={over ? C.gold : "#7CF2B8"}>
      {over ? "MATCH OVER" : "IND 287/4 · 48.2"}
    </text>
    {/* gate */}
    <path d="M 450 900 L 450 800 Q 540 750 630 800 L 630 900 Z" fill={`rgb(${20 + 220 * gateGlow},${18 + 170 * gateGlow},${30 + 90 * gateGlow})`} />
    <path d="M 450 900 L 450 800 Q 540 750 630 800 L 630 900" stroke="#5A5F8A" strokeWidth={8} fill="none" />
    <rect x={486} y={760} width={108} height={30} rx={6} fill="#F2B33D" />
    <text x={540} y={783} textAnchor="middle" fontFamily={POP} fontWeight={800} fontSize={20} fill="#2A1C0A">
      GATE 3
    </text>
  </g>
);

/** foreground: zebra crossing, curb, a street lamp with a warm pool of light */
const Foreground: React.FC<{ t: number }> = ({ t }) => (
  <g>
    {Array.from({ length: 7 }, (_, i) => (
      <rect key={i} x={400 + i * 42} y={975} width={26} height={110} rx={3} fill="rgba(255,255,255,0.16)" />
    ))}
    <rect x={-200} y={1640} width={1480} height={24} fill="#4A4B5A" />
    <rect x={-200} y={1664} width={1480} height={400} fill="#363746" />
    <circle cx={110} cy={1310} r={260} fill="url(#lampGlow)" opacity={0.9 + 0.1 * Math.sin(t * 3)} />
    <rect x={102} y={1300} width={16} height={360} rx={6} fill="#22232E" />
    <path d="M 110 1300 Q 110 1250 170 1250" stroke="#22232E" strokeWidth={14} fill="none" strokeLinecap="round" />
    <rect x={150} y={1244} width={60} height={20} rx={8} fill="#FFE7A8" />
    <rect x={880} y={1580} width={60} height={70} rx={8} fill="#2F7A4F" />
    <rect x={874} y={1572} width={72} height={14} rx={6} fill="#3B9662" />
  </g>
);

/** crowd: people come out of the gate and spread over the road; `toward` pulls them to a point (the cart) */
const CROWD = 44;
const Crowd: React.FC<{ t: number; out: number; toward: { x: number; y: number } | null; pull: number; fade?: number }> = ({ t, out, toward, pull, fade = 1 }) => {
  const people = Array.from({ length: CROWD }, (_, i) => {
    const delay = (i / CROWD) * 1.6;
    const k = interpolate(t, [out + delay, out + delay + 2.2], [0, 1], { ...clamp, easing: Easing.out(Easing.quad) });
    if (k <= 0) return null;
    const tx0 = 120 + rnd(i) * 840;
    const ty0 = 980 + rnd(i + 7) * 460;
    const cx = toward ? toward.x + (rnd(i + 3) - 0.5) * 380 : tx0;
    const cy = toward ? toward.y + 60 + rnd(i + 5) * 200 : ty0;
    const tx = interpolate(pull, [0, 1], [tx0, cx]);
    const ty = interpolate(pull, [0, 1], [ty0, cy]);
    const x = interpolate(k, [0, 1], [540 + (rnd(i + 9) - 0.5) * 120, tx]);
    const y = interpolate(k, [0, 1], [890, ty]);
    const moving = (k > 0 && k < 1) || (pull > 0 && pull < 1);
    return { i, x, y, s: interpolate(y, [880, 1500], [0.55, 1.05]), walk: moving ? t * 11 + i : null };
  }).filter(Boolean) as { i: number; x: number; y: number; s: number; walk: number | null }[];
  people.sort((a, b) => a.y - b.y);
  return (
    <g opacity={fade}>
      {people.map((q) => (
        <Person key={q.i} x={q.x} y={q.y} s={q.s} i={q.i} walk={q.walk} />
      ))}
    </g>
  );
};

/** world A for 0:00–0:17 (hook, Raju, empty road, match ends, crowd at the cart) */
const WorldA1: React.FC<{ t: number }> = ({ t }) => {
  const over = t >= w("ends", 5);
  const gate = p(t, w("ends", 5), 0.6);
  const cartX = interpolate(t, [w("waits", 9), w("waits", 9) + 1.2], [780, 640], { ...clamp, easing: INOUT });
  const pour = t > w("raju", 1) && t < st("empty") + 0.4 ? 1 : 0;
  // camera keys: [time, scale, focusX, focusY]
  const keys: [number, number, number, number][] = [
    [0, 1.0, 540, 900],
    [st("raju") - 0.2, 1.06, 540, 900],
    [w("raju", 3), 1.32, 760, 1050],
    [st("ends") - 0.1, 1.36, 760, 1050],
    [w("ends", 4), 1.0, 540, 960],
    [w("waits", 8), 1.04, 560, 1000],
    [st("bridge"), 1.16, 640, 1060],
    [st("orders"), 1.3, 640, 1060],
  ];
  let k = 0;
  while (k < keys.length - 2 && t >= keys[k + 1][0]) k++;
  const [a, b] = [keys[k], keys[k + 1]];
  const u = interpolate(t, [a[0], b[0]], [0, 1], { ...clamp, easing: INOUT });
  const sc = a[1] + (b[1] - a[1]) * u;
  const fx = a[2] + (b[2] - a[2]) * u;
  const fy = a[3] + (b[3] - a[3]) * u;
  const crowdFade = 1 - p(t, st("bridge") + 0.1, 0.6); // the bridge: heads turn into order dots (world B)
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0B1230" />
          <stop offset="0.45" stopColor="#24204A" />
          <stop offset="1" stopColor="#3E2A55" />
        </linearGradient>
        <radialGradient id="floodGlow">
          <stop offset="0" stopColor="rgba(255,244,210,0.55)" />
          <stop offset="1" stopColor="rgba(255,244,210,0)" />
        </radialGradient>
        <radialGradient id="lampGlow">
          <stop offset="0" stopColor="rgba(255,196,110,0.5)" />
          <stop offset="1" stopColor="rgba(255,196,110,0)" />
        </radialGradient>
      </defs>
      <g transform={`translate(${540 - fx * sc} ${960 - fy * sc}) scale(${sc})`}>
        <rect x={-200} y={-200} width={1480} height={1300} fill="url(#sky)" />
        {Array.from({ length: 50 }, (_, i) => (
          <circle key={i} cx={rnd(i) * 1080} cy={rnd(i + 99) * 480} r={1.5 + rnd(i + 5) * 2} fill="#fff" opacity={0.3 + 0.5 * Math.abs(Math.sin(t * 1.5 + i))} />
        ))}
        <Stadium t={t} over={over} gateGlow={gate} />
        <rect x={-200} y={900} width={1480} height={60} fill="#3A3B4A" />
        <rect x={-200} y={960} width={1480} height={1200} fill="#2B2C38" />
        {Array.from({ length: 9 }, (_, i) => (
          <rect key={i} x={-100 + i * 150} y={1560} width={80} height={12} rx={6} fill="#5B5C6A" />
        ))}
        <Foreground t={t} />
        <Crowd t={t} out={w("ends", 6)} toward={{ x: cartX, y: 1180 }} pull={p(t, w("waits", 9) + 0.2, 1.4, INOUT)} fade={crowdFade} />
        <Cart x={cartX} y={1180} s={1} t={t} pour={pour} />
      </g>
    </svg>
  );
};

/** world A again for "big players" (0:28–0:33): a huge food truck pulls up to the crowd */
const WorldBig: React.FC<{ t: number }> = ({ t }) => {
  const drive = p(t, w("big", 4) - 0.4, 1.1, Easing.out(Easing.cubic));
  const tx = interpolate(drive, [0, 1], [-900, 60]);
  const wheel = (1 - drive) * 900;
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
      <defs>
        <linearGradient id="sky2" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0B1230" />
          <stop offset="1" stopColor="#3E2A55" />
        </linearGradient>
        <radialGradient id="floodGlow">
          <stop offset="0" stopColor="rgba(255,244,210,0.55)" />
          <stop offset="1" stopColor="rgba(255,244,210,0)" />
        </radialGradient>
        <radialGradient id="lampGlow">
          <stop offset="0" stopColor="rgba(255,196,110,0.5)" />
          <stop offset="1" stopColor="rgba(255,196,110,0)" />
        </radialGradient>
      </defs>
      <g transform={`translate(${540 - 560 * 1.08} ${960 - 1000 * 1.08}) scale(1.08)`}>
        <rect x={-200} y={-200} width={1480} height={1300} fill="url(#sky2)" />
        <Stadium t={t} over gateGlow={1} />
        <rect x={-200} y={900} width={1480} height={60} fill="#3A3B4A" />
        <rect x={-200} y={960} width={1480} height={1200} fill="#2B2C38" />
        <Foreground t={t} />
        <Crowd t={t + 20} out={0} toward={{ x: 700, y: 1060 }} pull={1} />
        {/* small chai cart, right */}
        <Cart x={900} y={1250} s={0.7} t={t} pour={0} />
        {/* the big food truck */}
        <g transform={`translate(${tx} 1080)`}>
          <ellipse cx={330} cy={250} rx={360} ry={28} fill="rgba(0,0,0,0.4)" />
          <rect x={0} y={0} width={560} height={240} rx={26} fill="#F2B33D" />
          <rect x={560} y={70} width={150} height={170} rx={22} fill="#E2A12C" />
          <rect x={590} y={92} width={96} height={64} rx={10} fill="#9FD3F0" />
          <rect x={36} y={34} width={300} height={110} rx={12} fill="#2A1C0A" />
          <text x={186} y={84} textAnchor="middle" fontFamily={POP} fontWeight={800} fontSize={36} fill={C.gold}>
            BIG PLAYERS
          </text>
          <text x={186} y={124} textAnchor="middle" fontFamily={POP} fontWeight={600} fontSize={22} fill="#F4F1EA">
            FOOD TRUCK · 10,000 MEALS
          </text>
          <rect x={360} y={34} width={170} height={110} rx={12} fill="#FFF3D6" />
          <circle cx={150} cy={244} r={46} fill="#2A2A30" />
          <circle cx={150} cy={244} r={20} fill="#77787F" transform={`rotate(${wheel} 150 244)`} />
          <circle cx={600} cy={244} r={46} fill="#2A2A30" />
          <circle cx={600} cy={244} r={20} fill="#77787F" />
        </g>
      </g>
    </svg>
  );
};

/** world A for the lesson: the crowd has gone, Raju counts his money */
const WorldLesson: React.FC<{ t: number }> = ({ t }) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
    <defs>
      <linearGradient id="sky3" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#0B1230" />
        <stop offset="1" stopColor="#3E2A55" />
      </linearGradient>
      <radialGradient id="floodGlow">
        <stop offset="0" stopColor="rgba(255,244,210,0.4)" />
        <stop offset="1" stopColor="rgba(255,244,210,0)" />
      </radialGradient>
      <radialGradient id="lampGlow">
        <stop offset="0" stopColor="rgba(255,196,110,0.5)" />
        <stop offset="1" stopColor="rgba(255,196,110,0)" />
      </radialGradient>
    </defs>
    <g transform={`translate(${540 - 640 * 1.3} ${960 - 1060 * 1.3}) scale(${1.3 + (t - st("lesson")) * 0.01})`}>
      <rect x={-200} y={-200} width={1480} height={1300} fill="url(#sky3)" />
      <Stadium t={t} over gateGlow={0.2} />
      <rect x={-200} y={900} width={1480} height={60} fill="#3A3B4A" />
      <rect x={-200} y={960} width={1480} height={1200} fill="#2B2C38" />
<Foreground t={t} />
      <Cart x={640} y={1180} s={1} t={t} pour={0} count={1} />
    </g>
  </svg>
);

/* ============================================================ WORLD B: chart */
type Candle = { o: number; h: number; l: number; c: number };
const CANDLES: Candle[] = (() => {
  const out: Candle[] = [];
  let px = 46;
  const push = (to: number, n: number, noise = 2.5) => {
    for (let k = 0; k < n; k++) {
      const target = px + (to - px) / (n - k);
      const o = px;
      const c = target + (rnd(out.length) - 0.5) * noise;
      out.push({ o, c, h: Math.max(o, c) + 1 + rnd(out.length + 50) * 2, l: Math.min(o, c) - 1 - rnd(out.length + 80) * 2 });
      px = c;
    }
  };
  push(77, 7); // up to the old high
  out[6].h = 78;
  push(31, 7); // down to the old low
  out[13].l = 30;
  push(60, 4); // back to the middle (17 candles = phase 1)
  push(74, 5); // phase 2: climb toward the high
  out.push({ o: 74, h: 87, l: 72.5, c: 75.5 }); // the sweep candle: wick into the buy stops, close back below
  px = 75.5;
  push(36, 10, 3); // phase 3: the real move down
  return out;
})();
const N1 = 17, N2 = 23, N3 = CANDLES.length;

const ChartWorld: React.FC<{ t: number }> = ({ t }) => {
  // card geometry
  const cx = 70, cy = 420, cw = 940, ch = 1000;
  const px = (v: number) => cy + ch - 90 - ((v - 20) / 75) * (ch - 180);
  const slot = (cw - 150) / N3;
  const xAt = (i: number) => cx + 40 + i * slot + slot / 2;
  // when each candle appears
  const appear = (i: number) =>
    i < N1 ? interpolate(i, [0, N1 - 1], [st("orders") + 0.1, w("orders", 7)]) : i < N2 ? interpolate(i, [N1, N2 - 1], [w("sweep", 1), w("sweep", 5)]) : i === N2 ? w("sweep", 6) : interpolate(i, [N2 + 1, N3 - 1], [w("turn", 7), w("turn", 11) + 0.2]);
  const bridgeIn = p(t, st("bridge") + 0.05, 0.6);
  const buyZone = p(t, w("pools", 1), 0.5);
  const sellZone = p(t, w("pools", 10), 0.5);
  const hi = px(78), lo = px(30);
  const sweepIdx = N2;
  const wickX = xAt(sweepIdx), wickY = px(87);
  // chart camera: push toward the sweep, then settle
  const zoom = interpolate(t, [w("sweep", 4), w("sweep", 7), st("name") + 1.6, st("turn") + 0.3], [1, 1.12, 1.12, 1], { ...clamp, easing: INOUT });
  // morph dots (crowd heads -> orders) during the bridge
  const morph = p(t, st("bridge") + 0.1, 1.5, INOUT);
  const dotsOut = p(t, w("pools", 5) - 0.2, 0.4);
  const filled = (k: number) => t >= w("sweep", 9) + k * 0.14;
  const dim = p(t, st("name") - 0.1, 0.3) * (1 - p(t, st("turn") - 0.2, 0.3));
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 40%, #0F2A30 0%, ${C.teal0} 70%)` }}>
      <AbsoluteFill style={{ scale: String(zoom), transformOrigin: `${wickX}px ${wickY + 60}px` }}>
        <div style={{ position: "absolute", left: cx, top: cy + (1 - bridgeIn) * 80, width: cw, height: ch, borderRadius: 26, background: "rgba(14,30,38,0.92)", border: "1.5px solid rgba(255,255,255,0.08)", boxShadow: "0 40px 90px rgba(0,0,0,0.55)", opacity: bridgeIn }} />
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: bridgeIn }}>
          {/* header + axis */}
          <text x={cx + 36} y={cy + 52} fontFamily={POP} fontWeight={700} fontSize={22} fill={C.sub} letterSpacing={2}>
            XAUUSD · 15M
          </text>
          {[30, 40, 50, 60, 70, 80, 90].map((v) => (
            <g key={v}>
              <line x1={cx + 30} x2={cx + cw - 90} y1={px(v)} y2={px(v)} stroke="rgba(255,255,255,0.05)" />
              <text x={cx + cw - 30} y={px(v) + 7} textAnchor="end" fontFamily={POP} fontSize={18} fill="rgba(255,255,255,0.35)">
                {(4200 + v).toFixed(0)}
              </text>
            </g>
          ))}
          {/* liquidity zones */}
          <g opacity={buyZone}>
            <rect x={cx + 30} y={px(88)} width={(cw - 120) * buyZone} height={hi - px(88)} fill="rgba(46,229,157,0.10)" stroke="rgba(46,229,157,0.6)" strokeDasharray="10 8" strokeWidth={2} />
          </g>
          <g opacity={sellZone}>
            <rect x={cx + 30} y={lo} width={(cw - 120) * sellZone} height={px(21) - lo} fill="rgba(240,86,106,0.10)" stroke="rgba(240,86,106,0.6)" strokeDasharray="10 8" strokeWidth={2} />
          </g>
          {/* old high / old low lines */}
          <line x1={xAt(6)} x2={xAt(6) + (cx + cw - 90 - xAt(6)) * p(t, w("pools", 3), 0.5)} y1={hi} y2={hi} stroke={C.green} strokeWidth={3} strokeDasharray="12 8" />
          <line x1={xAt(13)} x2={xAt(13) + (cx + cw - 90 - xAt(13)) * p(t, w("pools", 12), 0.5)} y1={lo} y2={lo} stroke={C.red} strokeWidth={3} strokeDasharray="12 8" />
          {/* candles */}
          {CANDLES.map((cd, i) => {
            const a = appear(i);
            const g = p(t, a, 0.16);
            if (g <= 0) return null;
            const up = cd.c >= cd.o;
            const col = up ? C.green : C.red;
            const top = px(Math.max(cd.o, cd.c)), bot = px(Math.min(cd.o, cd.c));
            const mid = (top + bot) / 2;
            const glow = i === sweepIdx ? 0.6 + 0.4 * Math.sin(t * 6) * dim : 0;
            return (
              <g key={i} style={{ filter: i === sweepIdx && t > w("sweep", 6) ? `drop-shadow(0 0 ${14 + glow * 16}px ${C.gold})` : `drop-shadow(0 0 8px ${col}55)` }}>
                <line x1={xAt(i)} x2={xAt(i)} y1={interpolate(g, [0, 1], [mid, px(cd.h)])} y2={interpolate(g, [0, 1], [mid, px(cd.l)])} stroke={col} strokeWidth={3} />
                <rect x={xAt(i) - slot * 0.32} width={slot * 0.64} y={interpolate(g, [0, 1], [mid, top])} height={Math.max(3, (bot - top) * g)} rx={3} fill={col} />
              </g>
            );
          })}
        </svg>
        {/* labels */}
        <Tag x={xAt(6) - 60} y={hi - 64} at={w("pools", 3)} t={t} color={C.green} text="OLD HIGH" />
        <Tag x={xAt(13) - 60} y={lo + 18} at={w("pools", 12)} t={t} color={C.red} text="OLD LOW" />
        <Tag x={cx + 46} y={px(88) + 12} at={w("pools", 2)} t={t} color={C.green} text="BUY-SIDE LIQUIDITY" solid />
        <Tag x={cx + 46} y={px(21) - 52} at={w("pools", 11)} t={t} color={C.red} text="SELL-SIDE LIQUIDITY" solid />
        {/* order pills */}
        {Array.from({ length: 3 }, (_, k) => {
          const at = w("pools", 5) + k * 0.15;
          const s = pop(t, at);
          const done = filled(k);
          return (
            <div key={`b${k}`} style={{ position: "absolute", left: cx + 400 + k * 160, top: px(84) - 4, scale: String(s), opacity: Math.min(1, s * 2) }}>
              <Pill color={done ? C.gold : C.green} filled={done}>
                {done ? "FILLED ✓" : "BUY STOP"}
              </Pill>
            </div>
          );
        })}
        {Array.from({ length: 3 }, (_, k) => {
          const at = w("pools", 14) + k * 0.15;
          const s = pop(t, at);
          return (
            <div key={`s${k}`} style={{ position: "absolute", left: cx + 400 + k * 160, top: px(26) - 4, scale: String(s), opacity: Math.min(1, s * 2) }}>
              <Pill color={C.red}>SELL STOP</Pill>
            </div>
          );
        })}
        {/* numbered markers on the sweep */}
        <Marker n={1} x={wickX + 30} y={px(78) + 14} at={w("sweep", 7)} t={t} text="BREAKS THE HIGH" />
        <Marker n={2} x={wickX - 230} y={px(92) - 58} at={w("sweep", 9)} t={t} text="STOPS TRIGGERED" />
        <Marker n={3} x={wickX - 230} y={px(92) - 108} at={w("sweep", 13)} t={t} text="BIG ORDERS FILLED" />
        {/* the real direction */}
        <div style={{ position: "absolute", left: xAt(N3 - 4) - 140, top: px(44), ...popStyle(t, w("turn", 11)) }}>
          <Pill color={C.red} filled>
            ↓ REAL DIRECTION
          </Pill>
        </div>
      </AbsoluteFill>
      {/* morph: crowd heads become order dots */}
      {morph > 0 && dotsOut < 1 ? (
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: 1 - dotsOut }}>
          {Array.from({ length: 36 }, (_, i) => {
            const fromX = 120 + rnd(i) * 840, fromY = 1100 + rnd(i + 7) * 420;
            const top = i % 2 === 0;
            const toX = cx + 400 + (i % 9) * 52 + rnd(i + 2) * 30;
            const toY = top ? px(84) + 10 + rnd(i + 4) * 30 : px(26) + 10 + rnd(i + 4) * 30;
            const k = interpolate(morph, [0, 1], [0, 1]);
            const x = interpolate(k, [0, 1], [fromX, toX]);
            const y = interpolate(k, [0, 1], [fromY, toY]) - Math.sin(k * Math.PI) * 160;
            return <circle key={i} cx={x} cy={y} r={interpolate(k, [0, 1], [16, 8])} fill={top ? C.green : C.red} style={{ filter: `drop-shadow(0 0 10px ${top ? C.green : C.red})` }} opacity={0.9} />;
          })}
        </svg>
      ) : null}
      {/* name it: dim the chart, keep the wick */}
      <AbsoluteFill style={{ background: "rgba(4,10,14,0.55)", opacity: dim * 0.8 }} />
    </AbsoluteFill>
  );
};
const popStyle = (t: number, at: number): React.CSSProperties => {
  const s = pop(t, at);
  return { scale: String(s), opacity: Math.min(1, s * 2) };
};
const Pill: React.FC<{ children: React.ReactNode; color: string; filled?: boolean }> = ({ children, color, filled }) => (
  <div style={{ display: "inline-block", fontFamily: POP, fontWeight: 700, fontSize: 19, letterSpacing: 1, padding: "7px 12px", borderRadius: 10, background: filled ? color : "rgba(10,20,26,0.85)", color: filled ? "#08131A" : color, border: `2px solid ${color}`, whiteSpace: "nowrap", boxShadow: `0 0 16px ${color}44` }}>{children}</div>
);
const Tag: React.FC<{ x: number; y: number; at: number; t: number; color: string; text: string; solid?: boolean }> = ({ x, y, at, t, color, text, solid }) => (
  <div style={{ position: "absolute", left: x, top: y, ...popStyle(t, at) }}>
    <Pill color={color} filled={solid}>
      {text}
    </Pill>
  </div>
);
const Marker: React.FC<{ n: number; x: number; y: number; at: number; t: number; text: string }> = ({ n, x, y, at, t, text }) => (
  <div style={{ position: "absolute", left: x, top: y, display: "flex", alignItems: "center", gap: 10, ...popStyle(t, at) }}>
    <div style={{ width: 40, height: 40, borderRadius: 20, background: C.gold, color: "#1A1205", fontFamily: POP, fontWeight: 800, fontSize: 22, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: `0 0 18px ${C.gold}` }}>{n}</div>
    <Pill color={C.gold}>{text}</Pill>
  </div>
);

/* ============================================================ overlays: titles, headlines, bubbles, CTA */
const H: Record<string, { l1: string; l2: string; acc: string; i2: number; col?: string }> = {
  raju: { l1: "RAJU SELLS CHAI", l2: "OUTSIDE A STADIUM", acc: "STADIUM", i2: 3 },
  empty: { l1: "DURING THE MATCH…", l2: "ZERO CUSTOMERS", acc: "ZERO", i2: 7, col: C.red },
  ends: { l1: "THE MATCH ENDS…", l2: "THOUSANDS POUR OUT", acc: "THOUSANDS", i2: 6 },
  waits: { l1: "HE SETS UP WHERE", l2: "THE CROWD WILL BE", acc: "CROWD", i2: 9 },
  bridge: { l1: "THE MARKET WORKS", l2: "THE SAME WAY", acc: "SAME", i2: 3, col: C.green },
  orders: { l1: "ON A CHART,", l2: "THE CROWD = ORDERS", acc: "ORDERS", i2: 4, col: C.green },
  pools: { l1: "ABOVE HIGHS, BELOW LOWS", l2: "STOPS ARE WAITING", acc: "STOPS", i2: 5, col: C.green },
  big: { l1: "BIG PLAYERS NEED", l2: "THE WHOLE CROWD", acc: "WHOLE", i2: 14 },
  sweep: { l1: "PRICE RUNS TO", l2: "THE CROWD FIRST", acc: "FIRST", i2: 4, col: C.green },
  turn: { l1: "CROWD SERVED…", l2: "NOW PRICE TURNS", acc: "TURNS", i2: 6, col: C.red },
  lesson: { l1: "STOP HIT BEFORE THE MOVE?", l2: "YOU WERE RAJU'S CUSTOMER", acc: "CUSTOMER", i2: 12 },
};
const Headline: React.FC<{ t: number }> = ({ t }) => {
  const ids = Object.keys(H);
  let id: string | null = null;
  ids.forEach((k) => {
    if (t >= st(k) - 0.1) id = k;
  });
  if (!id || t >= st("name") - 0.15 && t < st("turn") - 0.1) return null;
  const h = H[id];
  const idx = T.lines.findIndex((l) => l.id === id);
  const next = T.lines[idx + 1]?.start ?? LIQ_SEC;
  if (t >= next - 0.15) return null;
  const inn = p(t, st(id) - 0.1, 0.3);
  const out = p(t, next - 0.35, 0.2, IN);
  const l2in = p(t, w(id, h.i2) - 0.05, 0.3);
  const fit = (s: string, max: number, size: number) => Math.min(size, max / (s.length * 0.66));
  const acc = h.col ?? C.gold;
  const word = (s: string) =>
    s.split(" ").map((x, k) => (
      <span key={k} style={{ color: x.replace(/[^A-Z']/g, "") === h.acc ? acc : C.ink }}>
        {k ? " " : ""}
        {x}
      </span>
    ));
  return (
    <div style={{ position: "absolute", left: 40, right: 40, top: 150, textAlign: "center", fontFamily: POP, fontWeight: 800, color: C.ink, opacity: inn * (1 - out), filter: `blur(${(1 - inn) * 10 + out * 12}px)`, translate: `0px ${(1 - inn) * 20 - out * 20}px`, textShadow: "0 4px 24px rgba(0,0,0,0.55)" }}>
      <div style={{ fontSize: fit(h.l1, 960, 50), letterSpacing: 1, lineHeight: 1.15 }}>{word(h.l1)}</div>
      <div style={{ fontSize: fit(h.l2, 980, 68), letterSpacing: 0.5, lineHeight: 1.15, opacity: l2in, translate: `0px ${(1 - l2in) * 16}px`, filter: `blur(${(1 - l2in) * 8}px)` }}>{word(h.l2)}</div>
    </div>
  );
};
const HookTitle: React.FC<{ t: number }> = ({ t }) => {
  const out = p(t, st("raju") - 0.3, 0.3, IN);
  if (out >= 1) return null;
  const hero = pop(t, w("hook", 0) - 0.1, 11);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 120, textAlign: "center", fontFamily: POP, opacity: 1 - out, filter: `blur(${out * 12}px)` }}>
      <div style={{ display: "inline-flex", alignItems: "center", gap: 10, padding: "10px 22px", borderRadius: 40, background: "rgba(10,14,30,0.75)", border: "1.5px solid rgba(255,255,255,0.18)", color: C.ink, fontWeight: 700, fontSize: 24, letterSpacing: 2, ...popStyle(t, 0.12) }}>
        <span style={{ width: 22, height: 22, borderRadius: 11, border: `3px solid ${C.gold}`, borderTopColor: "transparent", display: "inline-block", rotate: `${t * 200}deg` }} />
        60 SECONDS
      </div>
      <div style={{ fontWeight: 800, fontSize: 132, letterSpacing: 2, marginTop: 18, scale: String(interpolate(hero, [0, 1], [0.85, 1])), opacity: Math.min(1, hero * 2), backgroundImage: "linear-gradient(180deg, #FFE6A6 0%, #F2B33D 55%, #B87A16 100%)", WebkitBackgroundClip: "text", color: "transparent", filter: "drop-shadow(0 6px 0 #6B4308) drop-shadow(0 12px 30px rgba(0,0,0,0.6))" }}>LIQUIDITY</div>
      <div style={{ fontWeight: 700, fontSize: 40, color: C.ink, marginTop: 6, letterSpacing: 2, opacity: p(t, w("hook", 1), 0.35), translate: `0px ${(1 - p(t, w("hook", 1), 0.35)) * 16}px` }}>
        EXPLAINED BY A <span style={{ color: C.gold }}>CHAI WALA</span>
      </div>
    </div>
  );
};
const Bubble: React.FC<{ t: number; at: number; until: number; x: number; y: number; text: string; tail?: "left" | "right" }> = ({ t, at, until, x, y, text, tail = "left" }) => {
  const s = pop(t, at, 12);
  const o = Math.min(1, s * 2) * (1 - p(t, until - 0.2, 0.2, IN));
  if (o <= 0) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, scale: String(s), opacity: o, transformOrigin: tail === "left" ? "10% 100%" : "90% 100%" }}>
      <div style={{ position: "relative", padding: "20px 28px", borderRadius: 26, background: "#FFFFFF", color: "#1E1E1E", fontFamily: POP, fontWeight: 600, fontSize: 34, maxWidth: 560, boxShadow: "0 18px 40px rgba(0,0,0,0.35)" }}>
        {text}
        <div style={{ position: "absolute", bottom: -16, [tail]: 40, width: 0, height: 0, borderLeft: "16px solid transparent", borderRight: "16px solid transparent", borderTop: "20px solid #fff" } as React.CSSProperties} />
      </div>
    </div>
  );
};
const NameIt: React.FC<{ t: number }> = ({ t }) => {
  const a = st("name") - 0.05;
  const out = p(t, st("turn") - 0.3, 0.25, IN);
  if (t < a || out >= 1) return null;
  const hero = pop(t, w("name", 4) - 0.05, 11);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 150, textAlign: "center", fontFamily: POP, opacity: 1 - out }}>
      <div style={{ fontWeight: 700, fontSize: 44, color: C.ink, letterSpacing: 2, opacity: p(t, a, 0.3) }}>THIS IS CALLED A</div>
      <div style={{ fontWeight: 800, fontSize: 104, lineHeight: 1.02, marginTop: 10, scale: String(interpolate(hero, [0, 1], [0.85, 1])), opacity: Math.min(1, hero * 2), backgroundImage: "linear-gradient(180deg, #FFE6A6 0%, #F2B33D 55%, #B87A16 100%)", WebkitBackgroundClip: "text", color: "transparent", filter: "drop-shadow(0 6px 0 #6B4308) drop-shadow(0 12px 30px rgba(0,0,0,0.6))" }}>
        LIQUIDITY
        <br />
        SWEEP
      </div>
    </div>
  );
};
const StopNote: React.FC<{ t: number }> = ({ t }) => {
  const at = w("lesson", 5);
  const s = pop(t, at);
  return (
    <div style={{ position: "absolute", left: 90, right: 90, top: 1450, padding: "22px 28px", borderRadius: 24, background: "rgba(255,255,255,0.9)", display: "flex", alignItems: "center", gap: 20, fontFamily: POP, scale: String(s), opacity: Math.min(1, s * 2) * (1 - p(t, st("cta") - 0.3, 0.2)), boxShadow: "0 18px 40px rgba(0,0,0,0.4)" }}>
      <div style={{ width: 64, height: 64, borderRadius: 16, background: C.red, color: "#fff", fontWeight: 800, fontSize: 34, display: "flex", alignItems: "center", justifyContent: "center" }}>✕</div>
      <div>
        <div style={{ fontWeight: 700, fontSize: 30, color: "#1E1E1E" }}>Stop-loss hit</div>
        <div style={{ fontWeight: 500, fontSize: 24, color: "#666" }}>…right before price turned</div>
      </div>
    </div>
  );
};
const CTA: React.FC<{ t: number }> = ({ t }) => {
  const a = st("cta") - 0.2;
  if (t < a) return null;
  const inn = p(t, a, 0.5);
  const kw = "LIQUIDITY";
  const typed = Math.floor(interpolate(t, [w("cta", 1), w("cta", 1) + 0.7], [0, kw.length], clamp));
  const followed = t >= w("cta", 6) + 0.15;
  return (
    <AbsoluteFill style={{ opacity: inn }}>
      <AbsoluteFill style={{ background: "rgba(4,10,14,0.72)", backdropFilter: "blur(14px)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 380, textAlign: "center", fontFamily: POP }}>
        <div style={{ display: "inline-block", padding: "10px 22px", borderRadius: 30, border: `2px solid ${C.green}`, color: C.green, fontWeight: 700, fontSize: 24, letterSpacing: 2, ...popStyle(t, a + 0.1) }}>PART 2 · HOW TO TRADE THE SWEEP</div>
        <div style={{ fontWeight: 800, fontSize: 64, color: C.ink, marginTop: 50, letterSpacing: 2 }}>COMMENT</div>
        <div style={{ fontWeight: 800, fontSize: 112, marginTop: 4, ...popStyle(t, w("cta", 1) - 0.1), backgroundImage: "linear-gradient(180deg, #FFE6A6 0%, #F2B33D 55%, #B87A16 100%)", WebkitBackgroundClip: "text", color: "transparent", filter: "drop-shadow(0 5px 0 #6B4308)" }}>"LIQUIDITY"</div>
      </div>
      <div style={{ position: "absolute", left: 90, right: 90, top: 920, height: 100, borderRadius: 50, background: "#fff", display: "flex", alignItems: "center", padding: "0 18px 0 32px", fontFamily: POP, fontWeight: 600, fontSize: 34, color: "#1E1E1E", ...popStyle(t, a + 0.25) }}>
        <span style={{ flex: 1 }}>
          {kw.slice(0, typed)}
          <span style={{ display: "inline-block", width: 3, height: 38, background: "#1E1E1E", marginLeft: 3, verticalAlign: "-6px", opacity: Math.floor(t * 2.2) % 2 ? 1 : 0 }} />
        </span>
        <div style={{ width: 64, height: 64, borderRadius: 32, background: "#3D7BF5", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 30 }}>➤</div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1090, display: "flex", justifyContent: "center", ...popStyle(t, w("cta", 5)) }}>
        <div style={{ padding: "18px 56px", borderRadius: 40, background: followed ? "rgba(255,255,255,0.14)" : "#3D7BF5", border: followed ? "2px solid rgba(255,255,255,0.4)" : "2px solid #3D7BF5", color: "#fff", fontFamily: POP, fontWeight: 700, fontSize: 34, scale: t >= w("cta", 6) && t < w("cta", 6) + 0.15 ? "0.94" : "1" }}>{followed ? "Following ✓" : "Follow"}</div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1210, textAlign: "center", fontFamily: POP, fontWeight: 700, fontSize: 26, letterSpacing: 4, color: C.sub, opacity: p(t, w("cta", 7), 0.4) }}>FOLLOW FOR PART 2</div>
    </AbsoluteFill>
  );
};

/* ============================================================ the reel */
// world windows: [from, to] in seconds; a world dissolves in (blur + fade, 0.45 s) over the one before it
const WIN = {
  a1: [0, st("bridge") + 1.4],
  chartA: [st("bridge") + 0.05, st("big") + 0.5],
  big: [st("big") - 0.25, st("sweep") + 0.5],
  chartB: [st("sweep") - 0.25, st("lesson") + 0.5],
  lesson: [st("lesson") - 0.25, LIQ_SEC],
};
const Layer: React.FC<{ t: number; from: number; to: number; first?: boolean; children: React.ReactNode }> = ({ t, from, to, first, children }) => {
  if (t < from || t > to) return null;
  const k = first ? 1 : p(t, from, 0.45, INOUT);
  return <AbsoluteFill style={{ opacity: k, filter: k < 1 ? `blur(${(1 - k) * 14}px)` : undefined }}>{children}</AbsoluteFill>;
};

export const LiquidityReel: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const candleTicks = Array.from({ length: N3 }, (_, i) => (i < N1 ? interpolate(i, [0, N1 - 1], [st("orders") + 0.1, w("orders", 7)]) : i < N2 ? interpolate(i, [N1, N2 - 1], [w("sweep", 1), w("sweep", 5)]) : i === N2 ? w("sweep", 6) : interpolate(i, [N2 + 1, N3 - 1], [w("turn", 7), w("turn", 11) + 0.2]))).filter((_, i) => i % 2 === 0);
  const sfx: [number, string, number][] = [
    [0.12, "pop", 0.18],
    [w("hook", 0) - 0.1, "lowhit", 0.3],
    [w("hook", 1), "pop", 0.14],
    [w("raju", 1), "pour", 0.22],
    [w("empty", 7), "pop", 0.16],
    [w("ends", 5), "impact", 0.18],
    [w("ends", 6), "cheer", 0.32],
    [w("waits", 9), "whoosh2", 0.1],
    [w("waits", 2), "pop", 0.14],
    [st("bridge"), "swell", 0.16],
    [w("pools", 2), "pop", 0.14],
    ...Array.from({ length: 5 }, (_, k): [number, string, number] => [w("pools", 5) + k * 0.12, "tick", 0.12]),
    [w("pools", 11), "pop", 0.14],
    ...Array.from({ length: 5 }, (_, k): [number, string, number] => [w("pools", 14) + k * 0.12, "tick", 0.12]),
    [w("big", 4) - 0.3, "whoosh2", 0.12],
    [w("big", 6), "horn", 0.2],
    [w("big", 9), "pop", 0.14],
    [w("sweep", 3), "riser", 0.14],
    [w("sweep", 6), "impact", 0.22],
    [w("sweep", 7), "pop", 0.14],
    ...Array.from({ length: 5 }, (_, k): [number, string, number] => [w("sweep", 9) + k * 0.14, "coin", 0.12]),
    [w("sweep", 13), "pop", 0.14],
    [w("name", 4), "lowhit", 0.28],
    [w("name", 4) + 0.05, "ding", 0.1],
    [w("turn", 7), "whoosh2", 0.12],
    [w("turn", 11), "pop", 0.14],
    [w("lesson", 5), "alarm", 0.08],
    [w("lesson", 14), "cash", 0.18],
    [st("cta") - 0.2, "whoosh2", 0.1],
    ...Array.from({ length: 9 }, (_, k): [number, string, number] => [w("cta", 1) + k * 0.075, "key", 0.06]),
    [w("cta", 6), "click", 0.22],
    ...candleTicks.map((at): [number, string, number] => [at, "tick", 0.05]),
  ];
  return (
    <AbsoluteFill style={{ background: "#0B1230" }}>
      <Layer t={t} from={WIN.a1[0]} to={WIN.a1[1]} first>
        <WorldA1 t={t} />
      </Layer>
      <Layer t={t} from={WIN.chartA[0]} to={WIN.chartA[1]}>
        <ChartWorld t={t} />
      </Layer>
      <Layer t={t} from={WIN.big[0]} to={WIN.big[1]}>
        <WorldBig t={t} />
      </Layer>
      <Layer t={t} from={WIN.chartB[0]} to={WIN.chartB[1]}>
        <ChartWorld t={t} />
      </Layer>
      <Layer t={t} from={WIN.lesson[0]} to={WIN.lesson[1]}>
        <WorldLesson t={t} />
      </Layer>
      {/* headline scrim: keeps the title zone clean over the night scenes */}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(9,14,36,0.92) 0%, rgba(9,14,36,0.78) 18%, rgba(9,14,36,0) 30%)", opacity: t < st("bridge") + 0.3 || (t > st("big") - 0.2 && t < st("sweep")) || (t > st("lesson") - 0.2 && t < st("cta")) ? 1 : 0, pointerEvents: "none" }} />
      {/* bubbles (world A) */}
      <Bubble t={t} at={w("empty", 7)} until={st("ends")} x={150} y={760} text="Zero customers…" tail="right" />
      <Bubble t={t} at={w("waits", 2)} until={st("bridge")} x={120} y={720} text="Where the crowd goes, I go." tail="right" />
      <Bubble t={t} at={w("big", 9)} until={st("sweep") - 0.2} x={80} y={820} text="A few customers? Not enough." />
      <Bubble t={t} at={w("lesson", 14)} until={st("cta")} x={360} y={760} text="Thank you, customer!" tail="right" />
      {t > st("lesson") - 0.2 && t < st("cta") + 0.2 ? <StopNote t={t} /> : null}
      <HookTitle t={t} />
      <Headline t={t} />
      <NameIt t={t} />
      <CTA t={t} />
      {/* vignette */}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.45) 100%)", pointerEvents: "none" }} />
      <Audio src={staticFile("liquidity-chai/vo.wav")} />
      <Audio src={staticFile("liquidity-chai/music.wav")} volume={(fr) => 0.11 * (fr / FPS > st("name") - 0.1 && fr / FPS < st("turn") ? 0.4 : 1) * interpolate(fr / FPS, [T.duration, LIQ_SEC], [1, 0], clamp)} />
      {sfx.map(([at, src, vol], k) => (
        <Sequence key={k} from={Math.max(0, Math.round(at * FPS))} durationInFrames={150}>
          <Audio src={staticFile(`sfx-earshot/${src}.wav`)} volume={vol} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
