import React from "react";
import { Audio } from "@remotion/media";
import { loadFont } from "@remotion/fonts";
import { AbsoluteFill, Easing, interpolate, Sequence, spring, staticFile, useCurrentFrame } from "remotion";
import tl from "../timelines/liquidity-chai.json";

/*
 * "Liquidity, explained by a chai wala" — v2, studio-grade 2.5D editorial reel (9:16, 1080x1920, 30 fps).
 *
 * STRICT LAYOUT ZONES (screen px)
 *   TOP     120–360   step pill + headline only
 *   STAGE   380–1540  scene artwork or the chart card only (bubbles live inside the scene, in open sky)
 *   BOTTOM  1580–1800 subtitles / progress / CTA controls
 *
 * WORLD A (illustration) is drawn in three parallax layers (bg 0.7, mid 1.0, fg 1.25) under one camera;
 * the bg layer takes a Gaussian blur for shallow depth of field / rack focus.
 * WORLD B (chart) is one SVG camera inside a clipped card viewport: candles, zones, badges and markers
 * zoom together, and every label sits in a pre-computed lane so nothing can collide with a wick.
 */
for (const wt of ["500", "600", "700", "800"]) loadFont({ family: "Poppins", url: staticFile(`fonts/poppins-latin-${wt}-normal.woff2`), weight: wt });

const FPS = 30;
const T = tl as { duration: number; lines: { id: string; start: number; end: number; words: { text: string; start: number; end: number }[] }[] };
const LN = Object.fromEntries(T.lines.map((l) => [l.id, l]));
const w = (id: string, i: number) => LN[id].words[i].start - 0.03;
const st = (id: string) => LN[id].start;
export const LIQ_SEC = Math.ceil((T.duration + 1.6) * 10) / 10;

const POP = "Poppins, Inter, sans-serif";
const C = {
  gold: "#F5B942",
  emerald: "#2DD4BF",
  coral: "#F87171",
  bull: "#26D9A6",
  bear: "#F2617A",
  ink: "#F4F6F8",
  sub: "rgba(244,246,248,0.62)",
};
const E = Easing.bezier(0.22, 1, 0.36, 1); // every UI card, badge and text reveal
const IN = Easing.bezier(0.64, 0, 0.78, 0);
const INOUT = Easing.bezier(0.65, 0, 0.35, 1);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const p = (t: number, a: number, d: number, e = E) => interpolate(t, [a, a + d], [0, 1], { ...clamp, easing: e });
const spr = (t: number, at: number, damping = 14, stiffness = 210) => spring({ frame: Math.round((t - at) * FPS), fps: FPS, config: { stiffness, damping } });
const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

/* ===================================================================== CHARACTERS */
const SKIN = ["#F1C7A0", "#D9A57B", "#C68A60", "#A8714A", "#8A5A3A", "#E5B48E"];
const SHIRTS = ["#2563EB", "#2563EB", "#1D4ED8", "#F97316", "#F4F1EA", "#10B981", "#DB2777", "#FACC15", "#7C3AED", "#0EA5E9"];
const PANTS = ["#1F2937", "#334155", "#3F3A36", "#1E3A5F", "#4B5563"];

/** Reusable crowd member: varied hair, skin, eyes, brows, mouth, outfit; walking / breathing bob; ground shadow. */
const CrowdPerson: React.FC<{ x: number; y: number; s: number; i: number; walk: number | null; t: number; facing?: number }> = ({ x, y, s, i, walk, t, facing = 0 }) => {
  const swing = walk === null ? 0 : Math.sin(walk) * 20;
  const bob = walk === null ? Math.sin(t * 2.2 + i) * 1.2 : Math.abs(Math.sin(walk)) * 4;
  const skin = SKIN[i % SKIN.length];
  const shirt = SHIRTS[(i * 7) % SHIRTS.length];
  const pants = PANTS[i % PANTS.length];
  const hair = i % 5; // 0 short, 1 side-part, 2 long, 3 bun, 4 cricket cap
  const kurta = i % 6 === 4;
  const jersey = shirt === "#2563EB" || shirt === "#1D4ED8";
  const smile = i % 3 !== 0;
  const fx = facing * 3;
  const torsoBottom = kurta ? -34 : -52;
  return (
    <g transform={`translate(${x} ${y - bob * s}) scale(${s})`}>
      <ellipse cx={0} cy={3} rx={26} ry={7} fill="rgba(0,0,0,0.32)" />
      {/* legs */}
      <rect x={-11} y={-58} width={10} height={58} rx={5} fill={pants} transform={`rotate(${swing} -6 -58)`} />
      <rect x={1} y={-58} width={10} height={58} rx={5} fill={pants} transform={`rotate(${-swing} 6 -58)`} />
      <ellipse cx={-6 + Math.sin(((swing * Math.PI) / 180) * 1) * 10} cy={0} rx={8} ry={4} fill="#111" />
      <ellipse cx={6 - Math.sin(((swing * Math.PI) / 180) * 1) * 10} cy={0} rx={8} ry={4} fill="#111" />
      {/* back arm */}
      <rect x={14} y={-112} width={10} height={50} rx={5} fill={shirt} transform={`rotate(${swing * 0.9} 19 -110)`} filter="brightness(0.85)" />
      {/* torso with shoulder curve */}
      <path d={`M -23 -104 Q -24 -122 -10 -125 L 10 -125 Q 24 -122 23 -104 L 21 ${torsoBottom} Q 0 ${torsoBottom + 6} -21 ${torsoBottom} Z`} fill={shirt} />
      <path d={`M -23 -104 Q -24 -122 -10 -125 L -4 -125 Q -16 -118 -17 -100 L -16 ${torsoBottom + 2} L -21 ${torsoBottom} Z`} fill="rgba(0,0,0,0.12)" />
      {jersey ? <rect x={-21} y={-96} width={42} height={7} fill="#F97316" opacity={0.9} /> : null}
      {jersey ? <text x={0} y={-66} textAnchor="middle" fontFamily={POP} fontWeight={800} fontSize={18} fill="rgba(255,255,255,0.9)">{(i * 7) % 90 + 1}</text> : null}
      {kurta ? <path d="M -3 -125 L 0 -100 L 3 -125" stroke="rgba(0,0,0,0.25)" strokeWidth={2} fill="none" /> : null}
      {/* front arm */}
      <rect x={-24} y={-112} width={10} height={50} rx={5} fill={shirt} transform={`rotate(${-swing * 0.9} -19 -110)`} />
      <circle cx={-19 + Math.sin((-swing * Math.PI) / 180) * -50} cy={-64} r={5} fill={skin} />
      {/* neck + head */}
      <rect x={-5} y={-132} width={10} height={10} fill={skin} />
      {hair === 2 ? <path d="M -19 -146 Q -22 -112 -14 -108 L 14 -108 Q 22 -112 19 -146 Z" fill="#2B1B14" /> : null}
      <circle cx={0} cy={-148} r={18} fill={skin} />
      <path d="M 6 -164 A 18 18 0 0 1 6 -132 A 14 18 0 0 0 6 -164 Z" fill="rgba(0,0,0,0.10)" />
      {/* hair */}
      {hair === 0 ? <path d="M -18 -152 Q -18 -170 0 -169 Q 18 -170 18 -152 Q 12 -162 0 -161 Q -12 -162 -18 -152 Z" fill="#1E1714" /> : null}
      {hair === 1 ? <path d="M -18 -150 Q -20 -171 2 -170 Q 20 -168 18 -150 Q 14 -160 4 -162 Q -8 -158 -18 -150 Z" fill="#3A2418" /> : null}
      {hair === 2 ? <path d="M -19 -150 Q -18 -171 0 -170 Q 18 -171 19 -150 Q 8 -164 -2 -160 Q -10 -158 -19 -150 Z" fill="#2B1B14" /> : null}
      {hair === 3 ? (
        <>
          <circle cx={0} cy={-170} r={8} fill="#1E1714" />
          <path d="M -18 -152 Q -18 -168 0 -167 Q 18 -168 18 -152 Q 10 -160 0 -160 Q -10 -160 -18 -152 Z" fill="#1E1714" />
        </>
      ) : null}
      {hair === 4 ? (
        <>
          <path d="M -19 -152 Q -18 -172 0 -171 Q 18 -172 19 -152 Z" fill="#1D4ED8" />
          <path d={`M ${facing >= 0 ? 4 : -30} -153 L ${facing >= 0 ? 30 : -4} -152 L ${facing >= 0 ? 30 : -4} -148 L ${facing >= 0 ? 4 : -30} -149 Z`} fill="#1E3A8A" />
        </>
      ) : null}
      {/* face */}
      <path d={`M ${-10 + fx} -155 L ${-4 + fx} -156`} stroke="#2A1A12" strokeWidth={2} strokeLinecap="round" />
      <path d={`M ${4 + fx} -156 L ${10 + fx} -155`} stroke="#2A1A12" strokeWidth={2} strokeLinecap="round" />
      <ellipse cx={-6 + fx} cy={-149} rx={2.2} ry={2.8} fill="#1A1A1A" />
      <ellipse cx={6 + fx} cy={-149} rx={2.2} ry={2.8} fill="#1A1A1A" />
      {smile ? <path d={`M ${-5 + fx} -140 Q ${fx} -135 ${5 + fx} -140`} stroke="#7A3A2A" strokeWidth={2} fill="none" strokeLinecap="round" /> : <path d={`M ${-4 + fx} -139 L ${4 + fx} -139`} stroke="#7A3A2A" strokeWidth={2} strokeLinecap="round" />}
    </g>
  );
};

/** Raju: shaded face, expressive eyes and brows, turban with folds, mustache, articulated pouring arm with kettle */
const Raju: React.FC<{ t: number; pour: number; look: number; speak: boolean; smile: number; count: boolean }> = ({ t, pour, look, speak, smile, count }) => {
  const blink = (Math.floor(t * 30) % 96) < 4;
  const brow = speak ? -4 - Math.abs(Math.sin(t * 5)) * 2 : 0;
  const ex = look * 4;
  const shoulder = -30 - pour * 38 + Math.sin(t * 6) * 3 * pour;
  const elbow = 20 + pour * 30;
  const countArm = Math.sin(t * 10) * 6;
  return (
    <g>
      {/* torso: kurta with shading */}
      <path d="M -46 -20 Q -48 -112 -20 -124 L 20 -124 Q 48 -112 46 -20 Z" fill="#8DBBE0" />
      <path d="M -46 -20 Q -48 -112 -20 -124 L -8 -124 Q -34 -110 -34 -20 Z" fill="rgba(0,0,0,0.12)" />
      <path d="M -6 -124 L 0 -92 L 6 -124" stroke="#6E9CC4" strokeWidth={3} fill="none" />
      {[-104, -92].map((yy) => (
        <circle key={yy} cx={0} cy={yy} r={2.5} fill="#F4F1EA" />
      ))}
      {/* left arm holding a cup */}
      <rect x={-58} y={-118} width={16} height={62} rx={8} fill="#8DBBE0" transform="rotate(22 -50 -116)" />
      <g transform="translate(-74 -66)">
        <path d="M -9 -14 L 9 -14 L 7 8 L -7 8 Z" fill="#F4F1EA" />
        <rect x={-8} y={-12} width={16} height={7} fill="#B8692E" />
      </g>
      {/* neck + head */}
      <rect x={-9} y={-136} width={18} height={16} fill="#A86E45" />
      <circle cx={look * 3} cy={-166} r={33} fill="#B97A50" />
      <path d={`M ${look * 3 + 14} -196 A 33 33 0 0 1 ${look * 3 + 14} -136 A 26 33 0 0 0 ${look * 3 + 14} -196 Z`} fill="rgba(0,0,0,0.12)" />
      <ellipse cx={look * 3 - 34} cy={-164} rx={6} ry={9} fill="#A86E45" />
      <ellipse cx={look * 3 + 34} cy={-164} rx={6} ry={9} fill="#A86E45" />
      {/* turban (pagdi) with folds */}
      <path d={`M ${look * 3 - 36} -176 Q ${look * 3 - 38} -214 ${look * 3} -216 Q ${look * 3 + 38} -214 ${look * 3 + 36} -176 Q ${look * 3} -188 ${look * 3 - 36} -176 Z`} fill="#F59E0B" />
      {[0, 1, 2, 3].map((k) => (
        <path key={k} d={`M ${look * 3 - 34 + k * 4} ${-182 - k * 8} Q ${look * 3} ${-196 - k * 9} ${look * 3 + 34 - k * 4} ${-182 - k * 8}`} stroke="#D97706" strokeWidth={3} fill="none" opacity={0.85} />
      ))}
      <circle cx={look * 3 + 22} cy={-196} r={6} fill="#DC2626" />
      {/* brows, eyes */}
      <path d={`M ${-18 + ex} ${-178 + brow} Q ${-11 + ex} ${-183 + brow} ${-4 + ex} ${-178 + brow}`} stroke="#2A1A12" strokeWidth={3.2} fill="none" strokeLinecap="round" />
      <path d={`M ${4 + ex} ${-178 + brow} Q ${11 + ex} ${-183 + brow} ${18 + ex} ${-178 + brow}`} stroke="#2A1A12" strokeWidth={3.2} fill="none" strokeLinecap="round" />
      {blink ? (
        <>
          <path d={`M ${-16 + ex} -167 Q ${-11 + ex} -164 ${-6 + ex} -167`} stroke="#2A1A12" strokeWidth={2.5} fill="none" />
          <path d={`M ${6 + ex} -167 Q ${11 + ex} -164 ${16 + ex} -167`} stroke="#2A1A12" strokeWidth={2.5} fill="none" />
        </>
      ) : (
        <>
          <ellipse cx={-11 + ex} cy={-168} rx={6} ry={5} fill="#FFF" />
          <ellipse cx={11 + ex} cy={-168} rx={6} ry={5} fill="#FFF" />
          <circle cx={-11 + ex + look * 2} cy={-168} r={3.2} fill="#1A1A1A" />
          <circle cx={11 + ex + look * 2} cy={-168} r={3.2} fill="#1A1A1A" />
          <circle cx={-10 + ex + look * 2} cy={-169} r={1} fill="#FFF" />
          <circle cx={12 + ex + look * 2} cy={-169} r={1} fill="#FFF" />
        </>
      )}
      {/* nose with shading */}
      <path d={`M ${ex} -164 Q ${ex + 6} -152 ${ex - 1} -150`} stroke="#8F5A37" strokeWidth={3} fill="none" strokeLinecap="round" />
      {/* mustache + mouth */}
      <path d={`M ${ex - 20} -145 Q ${ex - 10} -153 ${ex} -147 Q ${ex + 10} -153 ${ex + 20} -145 Q ${ex + 10} -141 ${ex} -144 Q ${ex - 10} -141 ${ex - 20} -145 Z`} fill="#2A1A12" />
      <path d={`M ${ex - 9} -136 Q ${ex} ${-136 + 6 * smile} ${ex + 9} -136`} stroke="#6B2E1E" strokeWidth={3} fill={smile > 0.5 ? "#7A2E22" : "none"} strokeLinecap="round" />
      {/* right arm: shoulder -> elbow -> kettle (or counting notes) */}
      <g transform={`rotate(${count ? -60 + countArm : shoulder} 46 -116)`}>
        <rect x={38} y={-118} width={17} height={46} rx={8.5} fill="#8DBBE0" />
        <g transform={`rotate(${count ? -40 : elbow} 46 -76)`}>
          <rect x={39} y={-80} width={15} height={44} rx={7.5} fill="#A86E45" />
          {count ? (
            <g transform="translate(46 -36)">
              {[0, 1, 2].map((k) => (
                <rect key={k} x={-24 + k * 3} y={-6 - k * 6} width={48} height={24} rx={3} fill={["#C084FC", "#F472B6", "#FB7185"][k]} stroke="rgba(0,0,0,0.25)" />
              ))}
            </g>
          ) : (
            <g transform="translate(46 -30)">
              <path d="M -26 -4 Q -26 -30 0 -30 Q 26 -30 26 -4 L 21 22 L -21 22 Z" fill="url(#kettle)" stroke="#7C828C" strokeWidth={2} />
              <path d="M -8 -30 Q 0 -42 8 -30" stroke="#7C828C" strokeWidth={4} fill="none" />
              <path d="M 24 -10 L 46 -26" stroke="#7C828C" strokeWidth={7} strokeLinecap="round" />
            </g>
          )}
        </g>
      </g>
    </g>
  );
};

/** the chai stall: canopy, warm hanging bulbs with glow, wooden counter, sign, cups, pour stream, steam particles */
const Stall: React.FC<{ t: number; pour: number; look: number; speak: boolean; smile: number; count?: boolean }> = ({ t, pour, look, speak, smile, count = false }) => (
  <g>
    <ellipse cx={0} cy={10} rx={210} ry={26} fill="rgba(0,0,0,0.42)" />
    {/* warm glow under the canopy */}
    <ellipse cx={0} cy={-150} rx={260} ry={200} fill="url(#warm)" style={{ mixBlendMode: "screen" }} />
    <rect x={-162} y={-330} width={11} height={260} rx={4} fill="#5B3B22" />
    <rect x={151} y={-330} width={11} height={260} rx={4} fill="#5B3B22" />
    <g transform={`translate(0 -18) scale(1.12)`}>
      <Raju t={t} pour={pour} look={look} speak={speak} smile={smile} count={count} />
    </g>
    {/* canopy */}
    <path d="M -186 -332 L 186 -332 L 200 -300 L -200 -300 Z" fill="#B91C1C" />
    {Array.from({ length: 9 }, (_, k) => (
      <path key={k} d={`M ${-200 + k * 44.4} -300 L ${-200 + (k + 1) * 44.4} -300 L ${-200 + (k + 1) * 44.4} -276 Q ${-200 + (k + 0.5) * 44.4} -258 ${-200 + k * 44.4} -276 Z`} fill={k % 2 ? "#F8F3EA" : "#DC2626"} />
    ))}
    {/* hanging bulbs */}
    {[-110, 0, 110].map((bx, k) => (
      <g key={bx}>
        <line x1={bx} y1={-276} x2={bx} y2={-246} stroke="#222" strokeWidth={2} />
        <circle cx={bx} cy={-238} r={40} fill="url(#bulb)" opacity={0.85 + 0.15 * Math.sin(t * 7 + k)} />
        <circle cx={bx} cy={-238} r={9} fill="#FFF3C4" />
      </g>
    ))}
    {/* pour stream into a cup on the counter */}
    {pour > 0.5 ? <path d="M 118 -146 Q 130 -132 126 -112" stroke="#C7843E" strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.9} /> : null}
    {/* counter */}
    <rect x={-172} y={-112} width={344} height={118} rx={12} fill="url(#wood)" />
    {[-80, -40, 0, 40, 80].map((yy, k) => (
      <line key={k} x1={-168} x2={168} y1={-70 + k * 18} y2={-70 + k * 18} stroke="rgba(0,0,0,0.12)" strokeWidth={2} />
    ))}
    <rect x={-172} y={-122} width={344} height={16} rx={6} fill="#B07A45" />
    <rect x={-126} y={-90} width={252} height={52} rx={10} fill="#F5B942" stroke="#B7791F" strokeWidth={3} />
    <text x={0} y={-54} textAnchor="middle" fontFamily={POP} fontWeight={800} fontSize={30} fill="#3A2412" letterSpacing={1}>
      RAJU CHAI ₹10
    </text>
    {[-136, -112, 112, 136].map((cx, k) => (
      <g key={k}>
        <path d={`M ${cx - 10} -150 L ${cx + 10} -150 L ${cx + 7} -124 L ${cx - 7} -124 Z`} fill="#F8F3EA" />
        <rect x={cx - 8} y={-148} width={16} height={8} fill="#B8692E" />
      </g>
    ))}
    {/* steam particles */}
    {Array.from({ length: 10 }, (_, k) => {
      const ph = (t * 0.45 + k / 10) % 1;
      const sx = (k % 2 ? 124 : -124) + Math.sin(t * 2 + k) * 8;
      return <circle key={k} cx={sx} cy={-156 - ph * 120} r={6 + ph * 10} fill="rgba(255,255,255,0.35)" opacity={Math.sin(ph * Math.PI) * 0.8} style={{ filter: "blur(3px)" }} />;
    })}
    {[-130, 130].map((cx) => (
      <g key={cx}>
        <circle cx={cx} cy={8} r={30} fill="#1F2026" />
        <circle cx={cx} cy={8} r={14} fill="#8C8F98" />
      </g>
    ))}
  </g>
);

/** big players' food truck: metallic body, tinted cab, headlights with light cones, serving window + menu, rolling wheels */
const FoodTruck: React.FC<{ roll: number; lights: number }> = ({ roll, lights }) => (
  <g>
    {/* headlight cones on the asphalt (drawn first, under the truck) */}
    <path d="M 760 150 L 1180 110 L 1180 250 L 760 196 Z" fill="url(#cone)" opacity={lights} style={{ mixBlendMode: "screen" }} />
    <ellipse cx={380} cy={262} rx={420} ry={30} fill="rgba(0,0,0,0.5)" />
    {/* body */}
    <rect x={0} y={0} width={600} height={240} rx={26} fill="url(#metal)" />
    <rect x={0} y={196} width={760} height={30} rx={10} fill="#9A6A1A" />
    {/* serving window with awning + menu */}
    <path d="M 30 26 L 400 26 L 418 56 L 12 56 Z" fill="#B91C1C" />
    {Array.from({ length: 8 }, (_, k) => (
      <path key={k} d={`M ${12 + k * 50.75} 56 L ${12 + (k + 1) * 50.75} 56 L ${12 + (k + 1) * 50.75} 70 Q ${12 + (k + 0.5) * 50.75} 82 ${12 + k * 50.75} 70 Z`} fill={k % 2 ? "#F8F3EA" : "#DC2626"} />
    ))}
    <rect x={40} y={86} width={350} height={96} rx={10} fill="#1B1309" />
    <circle cx={140} cy={120} r={60} fill="url(#warm)" opacity={0.8} />
    <text x={215} y={126} textAnchor="middle" fontFamily={POP} fontWeight={800} fontSize={38} fill={C.gold} letterSpacing={1}>
      BIG PLAYERS
    </text>
    <text x={215} y={162} textAnchor="middle" fontFamily={POP} fontWeight={600} fontSize={18} fill="#F8F3EA" letterSpacing={2}>
      MENU · 10,000 MEALS
    </text>
    <rect x={420} y={70} width={150} height={112} rx={12} fill="#FFF7E0" />
    {["CHAI", "VADA PAV", "SAMOSA"].map((m, k) => (
      <text key={m} x={432} y={98 + k * 28} fontFamily={POP} fontWeight={700} fontSize={17} fill="#3A2412">
        {m}
      </text>
    ))}
    {/* cab with tinted windshield */}
    <path d="M 600 60 L 700 60 Q 750 64 760 120 L 760 226 L 600 226 Z" fill="url(#metal2)" />
    <path d="M 618 76 L 694 76 Q 732 82 740 128 L 618 128 Z" fill="url(#glass)" />
    <rect x={740} y={150} width={22} height={34} rx={6} fill="#FFF6C8" style={{ filter: `drop-shadow(0 0 ${12 * lights}px #FFE9A0)` }} />
    {/* wheels */}
    {[170, 640].map((wx) => (
      <g key={wx} transform={`translate(${wx} 236)`}>
        <circle r={50} fill="#16171C" />
        <circle r={30} fill="#B9BEC6" />
        <g transform={`rotate(${roll})`}>
          {[0, 60, 120].map((a) => (
            <rect key={a} x={-3} y={-28} width={6} height={56} rx={3} fill="#6B7280" transform={`rotate(${a})`} />
          ))}
        </g>
        <circle r={8} fill="#374151" />
      </g>
    ))}
  </g>
);

/* ===================================================================== WORLD A: SET + CAMERA */
const DEFS = (pfx: string) => (
  <defs>
    <linearGradient id={`${pfx}sky`} x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#070B24" />
      <stop offset="0.5" stopColor="#1C1A45" />
      <stop offset="1" stopColor="#3B2552" />
    </linearGradient>
    <linearGradient id={`${pfx}beam`} x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="rgba(255,246,214,0.42)" />
      <stop offset="1" stopColor="rgba(255,246,214,0)" />
    </linearGradient>
    <radialGradient id="flood">
      <stop offset="0" stopColor="rgba(255,246,214,0.75)" />
      <stop offset="1" stopColor="rgba(255,246,214,0)" />
    </radialGradient>
    <radialGradient id="warm">
      <stop offset="0" stopColor="rgba(255,196,110,0.6)" />
      <stop offset="1" stopColor="rgba(255,196,110,0)" />
    </radialGradient>
    <radialGradient id="bulb">
      <stop offset="0" stopColor="rgba(255,230,160,0.9)" />
      <stop offset="1" stopColor="rgba(255,200,110,0)" />
    </radialGradient>
    <linearGradient id="lampcone" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="rgba(255,214,140,0.45)" />
      <stop offset="1" stopColor="rgba(255,214,140,0)" />
    </linearGradient>
    <linearGradient id="cone" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stopColor="rgba(255,240,190,0.55)" />
      <stop offset="1" stopColor="rgba(255,240,190,0)" />
    </linearGradient>
    <linearGradient id="kettle" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stopColor="#E5E7EB" />
      <stop offset="1" stopColor="#9CA3AF" />
    </linearGradient>
    <linearGradient id="wood" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#9A6532" />
      <stop offset="1" stopColor="#6E4422" />
    </linearGradient>
    <linearGradient id="metal" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#FCD777" />
      <stop offset="0.45" stopColor="#F5B942" />
      <stop offset="1" stopColor="#C98A1E" />
    </linearGradient>
    <linearGradient id="metal2" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#F9CB5C" />
      <stop offset="1" stopColor="#B7791F" />
    </linearGradient>
    <linearGradient id="glass" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stopColor="#5B7A99" />
      <stop offset="0.5" stopColor="#23384F" />
      <stop offset="1" stopColor="#3F5E7D" />
    </linearGradient>
  </defs>
);

/** background layer: sky, stars, floodlights with volumetric beams, stadium bowl, signs, scoreboard, gate */
const BackSet: React.FC<{ t: number; over: boolean; flood: number; gate: number }> = ({ t, over, flood, gate }) => (
  <g>
    <rect x={-400} y={-400} width={1880} height={1400} fill="url(#Asky)" />
    {Array.from({ length: 60 }, (_, i) => (
      <circle key={i} cx={-200 + rnd(i) * 1480} cy={-100 + rnd(i + 99) * 560} r={1.2 + rnd(i + 5) * 1.8} fill="#fff" opacity={0.25 + 0.45 * Math.abs(Math.sin(t * 1.2 + i))} />
    ))}
    {[150, 930].map((x, k) => (
      <g key={x}>
        <path d={`M ${x - 40} 470 L ${x + (k ? -560 : 560)} 930 L ${x + (k ? -40 : 40)} 930 Z`} fill="url(#Abeam)" opacity={0.35 + 0.65 * flood} style={{ mixBlendMode: "screen" }} />
        <rect x={x - 7} y={470} width={14} height={250} fill="#1F2340" />
        <rect x={x - 64} y={430} width={128} height={60} rx={8} fill="#262B4D" />
        {Array.from({ length: 8 }, (_, j) => (
          <circle key={j} cx={x - 48 + (j % 4) * 32} cy={446 + Math.floor(j / 4) * 26} r={10} fill={`rgba(255,248,222,${0.7 + 0.3 * flood})`} />
        ))}
        <circle cx={x} cy={460} r={150 + 70 * flood} fill="url(#flood)" />
      </g>
    ))}
    <path d="M 40 900 L 40 640 Q 540 520 1040 640 L 1040 900 Z" fill="#252948" />
    <path d="M 40 640 Q 540 520 1040 640 L 1040 670 Q 540 552 40 670 Z" fill="#363B66" />
    {Array.from({ length: 4 }, (_, r) =>
      Array.from({ length: 23 }, (_, c) => (
        <rect key={`${r}-${c}`} x={70 + c * 42} y={724 + r * 34} width={26} height={12} rx={3} fill={rnd(r * 31 + c + Math.floor(t * 4)) > 0.8 - flood * 0.15 ? "#FFE7A8" : "#454A78"} />
      )),
    )}
    <rect x={110} y={674} width={250} height={40} rx={8} fill="#BE123C" />
    <text x={235} y={702} textAnchor="middle" fontFamily={POP} fontWeight={800} fontSize={21} fill="#FFF" letterSpacing={1}>
      T20 FINAL TONIGHT
    </text>
    <rect x={720} y={674} width={250} height={40} rx={8} fill="#1D4ED8" />
    <text x={845} y={702} textAnchor="middle" fontFamily={POP} fontWeight={800} fontSize={21} fill="#FFF" letterSpacing={1}>
      GO INDIA GO!
    </text>
    <rect x={372} y={556} width={336} height={100} rx={12} fill="#0B0D18" stroke="#4B5181" strokeWidth={4} />
    <text x={540} y={620} textAnchor="middle" fontFamily={POP} fontWeight={800} fontSize={over ? 42 : 36} fill={over ? C.gold : "#7CF2B8"} style={{ filter: over ? `drop-shadow(0 0 ${10 + 10 * flood}px ${C.gold})` : undefined }}>
      {over ? "MATCH OVER" : "IND 287/4 · 48.2"}
    </text>
    <path d="M 446 900 L 446 798 Q 540 746 634 798 L 634 900 Z" fill={`rgb(${16 + 225 * gate},${14 + 176 * gate},${26 + 96 * gate})`} />
    <path d="M 446 900 L 446 798 Q 540 746 634 798 L 634 900" stroke="#5A5F8A" strokeWidth={8} fill="none" />
    <rect x={484} y={756} width={112} height={30} rx={6} fill="#F5B942" />
    <text x={540} y={779} textAnchor="middle" fontFamily={POP} fontWeight={800} fontSize={20} fill="#2A1C0A">
      GATE 3
    </text>
  </g>
);
const GroundSet: React.FC = () => (
  <g>
    <rect x={-400} y={900} width={1880} height={60} fill="#363847" />
    <rect x={-400} y={960} width={1880} height={1300} fill="#272834" />
    {Array.from({ length: 7 }, (_, i) => (
      <rect key={i} x={398 + i * 42} y={972} width={26} height={110} rx={3} fill="rgba(255,255,255,0.14)" />
    ))}
    {Array.from({ length: 10 }, (_, i) => (
      <rect key={`d${i}`} x={-250 + i * 160} y={1560} width={90} height={12} rx={6} fill="#4E505E" />
    ))}
  </g>
);
/** foreground layer: curb, street lamp with volumetric cone, a bin */
const FrontSet: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <path d="M 196 1262 L 40 1690 L 440 1690 Z" fill="url(#lampcone)" style={{ mixBlendMode: "screen" }} opacity={0.85 + 0.15 * Math.sin(t * 3)} />
    <rect x={-400} y={1690} width={1880} height={26} fill="#4A4C5C" />
    <rect x={-400} y={1716} width={1880} height={500} fill="#30313E" />
    <rect x={96} y={1250} width={16} height={450} rx={6} fill="#1B1C26" />
    <path d="M 104 1252 Q 104 1206 170 1206" stroke="#1B1C26" strokeWidth={14} fill="none" strokeLinecap="round" />
    <rect x={160} y={1198} width={70} height={22} rx={9} fill="#FFE7A8" style={{ filter: "drop-shadow(0 0 18px #FFD27A)" }} />
    <rect x={900} y={1622} width={62} height={72} rx={8} fill="#1F6B45" />
    <rect x={894} y={1614} width={74} height={14} rx={6} fill="#2E8A5B" />
  </g>
);

type Cam = { s: number; fx: number; fy: number; blur: number };
const camAt = (t: number, keys: [number, number, number, number, number][]): Cam => {
  let k = 0;
  while (k < keys.length - 2 && t >= keys[k + 1][0]) k++;
  const [a, b] = [keys[k], keys[k + 1]];
  const u = interpolate(t, [a[0], b[0]], [0, 1], { ...clamp, easing: INOUT });
  return { s: lerp(a[1], b[1], u), fx: lerp(a[2], b[2], u), fy: lerp(a[3], b[3], u), blur: lerp(a[4], b[4], u) };
};
/** one camera, three parallax layers: depth 0.7 (bg), 1 (mid), 1.25 (fg) */
const Layers: React.FC<{ cam: Cam; bg: React.ReactNode; mid: React.ReactNode; fg: React.ReactNode; defs: React.ReactNode }> = ({ cam, bg, mid, fg, defs }) => {
  const tf = (d: number) => {
    const s = 1 + (cam.s - 1) * d;
    return `translate(${540 - cam.fx * s} ${960 - cam.fy * s}) scale(${s})`;
  };
  const svg = (child: React.ReactNode, d: number, style?: React.CSSProperties) => (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, ...style }}>
      {defs}
      <g transform={tf(d)}>{child}</g>
    </svg>
  );
  return (
    <AbsoluteFill>
      {svg(bg, 0.7, { filter: cam.blur > 0.05 ? `blur(${cam.blur}px)` : undefined })}
      {svg(mid, 1)}
      {svg(fg, 1.25)}
    </AbsoluteFill>
  );
};

/** floating night dust / bokeh (screen space) */
const Bokeh: React.FC<{ t: number; n?: number }> = ({ t, n = 26 }) => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    {Array.from({ length: n }, (_, i) => {
      const y = 1700 - (((rnd(i) * 1600 + t * (14 + rnd(i + 3) * 26)) % 1500));
      const x = rnd(i + 9) * 1080 + Math.sin(t * 0.6 + i) * 20;
      const r = 3 + rnd(i + 4) * 9;
      return <div key={i} style={{ position: "absolute", left: x, top: y, width: r * 2, height: r * 2, borderRadius: r, background: i % 3 ? "rgba(255,226,170,0.35)" : "rgba(170,210,255,0.3)", filter: `blur(${1 + rnd(i + 2) * 3}px)` }} />;
    })}
  </AbsoluteFill>
);

/** crowd timeline: streams from Gate 3 with staggered walk cycles, then gathers in front of the stall */
const CROWD = 58;
const crowdPeople = (t: number, out: number, pullAt: number) => {
  const pull = p(t, pullAt, 1.6, INOUT);
  const list = Array.from({ length: CROWD }, (_, i) => {
    const delay = (i / CROWD) * 2.4;
    const k = interpolate(t, [out + delay, out + delay + 2.2], [0, 1], { ...clamp, easing: Easing.out(Easing.quad) });
    if (k <= 0) return null;
    // spread targets avoid the stall rectangle (x 430–850, y 1000–1200)
    let tx = 80 + rnd(i) * 920;
    let ty = 1000 + rnd(i + 7) * 430;
    if (tx > 430 && tx < 850 && ty < 1210) ty = 1215 + rnd(i + 11) * 200;
    const gx = 400 + rnd(i + 3) * 480; // gathered in front of the stall (y > 1220, below Raju's face)
    const gy = 1232 + rnd(i + 5) * 230;
    const x = lerp(lerp(540 + (rnd(i + 9) - 0.5) * 140, tx, k), gx, pull);
    const y = lerp(lerp(892, ty, k), gy, pull);
    const moving = (k > 0 && k < 1) || (pull > 0 && pull < 1);
    return { i, x, y, s: interpolate(y, [880, 1500], [0.5, 1.02], clamp), walk: moving ? t * 10 + i * 1.7 : null, facing: moving ? (pull > 0 && pull < 1 ? Math.sign(gx - tx) : Math.sign(tx - 540)) : 0 };
  }).filter(Boolean) as { i: number; x: number; y: number; s: number; walk: number | null; facing: number }[];
  return list.sort((a, b) => a.y - b.y);
};

const WorldA1: React.FC<{ t: number }> = ({ t }) => {
  const over = t >= w("ends", 5);
  const flood = p(t, w("ends", 4), 0.6);
  const gate = p(t, w("ends", 5), 0.6);
  const cam = camAt(t, [
    [0, 1.0, 540, 900, 0],
    [st("raju") - 0.1, 1.07, 560, 980, 0],
    [st("raju") + 0.8, 1.48, 640, 1010, 6], // push in on Raju, background racks out of focus
    [st("empty"), 1.52, 640, 1010, 6],
    [st("ends") - 0.05, 1.56, 640, 1010, 6],
    [w("ends", 4), 1.0, 540, 990, 0], // sharp pull-back as the floodlights brighten
    [w("waits", 2), 1.04, 560, 1010, 0],
    [w("waits", 2) + 0.8, 1.36, 640, 1060, 6], // rack focus onto Raju while the crowd gathers
    [st("bridge") + 0.9, 1.5, 640, 1060, 6],
  ]);
  const pour = t > w("raju", 1) && t < st("empty") + 0.2 ? 1 : 0;
  const look = t > st("empty") && t < st("ends") ? Math.sin((t - st("empty")) * 2.2) : 0;
  const speakEmpty = t > w("empty", 7) && t < st("ends");
  const speakWaits = t > w("waits", 2) + 0.9 && t < st("bridge") + 0.2;
  const smile = p(t, w("waits", 2) + 0.6, 0.6);
  const people = crowdPeople(t, w("ends", 6), w("waits", 2) + 0.2);
  const leafK = interpolate(t, [st("empty") + 0.2, st("ends")], [0, 1], clamp);
  const fade = 1 - p(t, st("bridge") + 0.2, 0.6);
  return (
    <AbsoluteFill>
      <Layers
        cam={cam}
        defs={DEFS("A")}
        bg={<BackSet t={t} over={over} flood={flood} gate={gate} />}
        mid={
          <g>
            <GroundSet />
            <g opacity={fade}>
              {people.filter((q) => q.y < 1180).map((q) => (
                <CrowdPerson key={q.i} {...q} t={t} />
              ))}
            </g>
            <g transform="translate(640 1180)">
              <Stall t={t} pour={pour} look={look} speak={speakEmpty || speakWaits} smile={smile} />
            </g>
            <g opacity={fade}>
              {people.filter((q) => q.y >= 1180).map((q) => (
                <CrowdPerson key={q.i} {...q} t={t} />
              ))}
            </g>
            {/* lonely leaf during the match */}
            {leafK > 0 && leafK < 1 ? (
              <path d="M 0 0 Q 14 -12 28 0 Q 14 12 0 0 Z" fill="#B45309" transform={`translate(${lerp(1100, 160, leafK)} ${1320 + Math.sin(leafK * 12) * 28}) rotate(${leafK * 720})`} />
            ) : null}
          </g>
        }
        fg={<FrontSet t={t} />}
      />
      <Bokeh t={t} />
    </AbsoluteFill>
  );
};

const WorldBig: React.FC<{ t: number }> = ({ t }) => {
  const drive = p(t, w("big", 4) - 0.5, 1.3, Easing.out(Easing.cubic));
  const cam = camAt(t, [
    [st("big") - 0.3, 1.04, 540, 980, 3],
    [st("sweep"), 1.0, 540, 960, 3],
  ]);
  const people = crowdPeople(t + 100, 0, -100).map((q, k) => ({ ...q, x: 140 + rnd(k + 40) * 640, y: 990 + rnd(k + 60) * 110, s: 0.58 + rnd(k + 60) * 0.12, walk: null, facing: 1 })).sort((a, b) => a.y - b.y);
  return (
    <AbsoluteFill>
      <Layers
        cam={cam}
        defs={DEFS("A")}
        bg={<BackSet t={t} over flood={1} gate={1} />}
        mid={
          <g>
            <GroundSet />
            {people.map((q) => (
              <CrowdPerson key={q.i} {...q} t={t} />
            ))}
            <g transform="translate(905 1100) scale(0.6)">
              <Stall t={t} pour={0} look={0} speak={false} smile={1} />
            </g>
            {/* dedicated foreground lane: the truck never crosses the crowd or the stall */}
            <g transform={`translate(${lerp(-980, 30, drive)} 1262)`}>
              <FoodTruck roll={(1 - drive) * 1100} lights={0.6 + 0.4 * drive} />
            </g>
          </g>
        }
        fg={<FrontSet t={t} />}
      />
      <Bokeh t={t} n={18} />
    </AbsoluteFill>
  );
};

const WorldLesson: React.FC<{ t: number }> = ({ t }) => {
  const cam = camAt(t, [
    [st("lesson") - 0.3, 1.3, 640, 1060, 6],
    [st("cta"), 1.4, 640, 1060, 6],
  ]);
  return (
    <AbsoluteFill>
      <Layers
        cam={cam}
        defs={DEFS("A")}
        bg={<BackSet t={t} over flood={0.3} gate={0.15} />}
        mid={
          <g>
            <GroundSet />
            <g transform="translate(640 1180)">
              <Stall t={t} pour={0} look={0} speak={t > w("lesson", 13)} smile={1} count />
            </g>
          </g>
        }
        fg={<FrontSet t={t} />}
      />
      <Bokeh t={t} n={16} />
    </AbsoluteFill>
  );
};

/* ===================================================================== WORLD B: CHART */
type Candle = { o: number; h: number; l: number; c: number; v: number };
/** organic XAUUSD M15 data: rally to a swing high (2668.0), pullback to a swing low (2641.0), grind back,
 *  tight consolidation under the high, a sweep wick to 2671.6, then a bearish cascade. */
const CANDLES: Candle[] = (() => {
  const path: [number, number][] = [
    [0, 2652.4], [3, 2656.1], [5, 2655.2], [7, 2662.8], [9, 2667.2], [10, 2665.6], [12, 2659.4], [13, 2660.3], [15, 2649.8], [17, 2642.0],
    [19, 2648.6], [21, 2655.9], [22, 2654.7], [24, 2662.4], [27, 2664.9], [29, 2666.1],
  ];
  const at = (i: number) => {
    for (let k = 1; k < path.length; k++) if (i <= path[k][0]) return lerp(path[k - 1][1], path[k][1], (i - path[k - 1][0]) / (path[k][0] - path[k - 1][0]));
    return path[path.length - 1][1];
  };
  const out: Candle[] = [];
  let prev = 2651.8;
  for (let i = 0; i < 30; i++) {
    const o = prev;
    const c = at(i) + (rnd(i * 3) - 0.5) * 1.6;
    let h = Math.max(o, c) + 0.3 + rnd(i * 5) * 1.4;
    let l = Math.min(o, c) - 0.3 - rnd(i * 7) * 1.4;
    h = Math.min(h, 2667.4);
    l = Math.max(l, 2641.6);
    out.push({ o, h, l, c, v: 30 + rnd(i * 11) * 34 });
    prev = c;
  }
  out[9] = { o: out[9].o, h: 2668.0, l: out[9].l, c: 2666.4, v: 78 };
  out[17] = { o: out[17].o, h: out[17].h, l: 2641.0, c: 2643.1, v: 74 };
  // the sweep candle: wick into buy-side liquidity, bearish close back under the high
  out.push({ o: out[29].c, h: 2671.6, l: out[29].c - 0.8, c: 2664.4, v: 132 });
  // bearish cascade with small pullbacks
  const drops = [-3.6, -4.2, 0.9, -3.1, -2.4, 1.1, -2.8, -1.6, 0.7, -1.9, -1.2];
  let px = 2664.4;
  drops.forEach((d, k) => {
    const o = px;
    const c = Math.max(2643.6, o + d + (rnd(k + 400) - 0.5) * 0.6);
    out.push({ o, c, h: Math.max(o, c) + 0.4 + rnd(k + 300) * 1.0, l: Math.min(o, c) - 0.4 - rnd(k + 350) * 1.0, v: d < -2 ? 96 + rnd(k) * 30 : 40 + rnd(k) * 20 });
    px = c;
  });
  return out;
})();
const N1 = 25, NSW = 30, NN = CANDLES.length;
// chart geometry (screen px). Card: x 60–1020, y 470–1500. Plot viewport: x 80–1000, y 550–1430.
const CARD = { x: 60, y: 470, w: 960, h: 1030 };
const VP = { x: 80, y: 550, w: 920, h: 880 };
const PMAX = 2676, PMIN = 2634;
const py = (v: number) => 560 + ((PMAX - v) / (PMAX - PMIN)) * 760;
const SLOT = 760 / 44;
const cxAt = (i: number) => 100 + i * SLOT + SLOT / 2;
const SWEEP_X = cxAt(NSW);

const appearAt = (i: number) =>
  i < N1 ? interpolate(i, [0, N1 - 1], [st("orders") + 0.15, w("orders", 8)]) : i < NSW ? interpolate(i, [N1, NSW - 1], [w("sweep", 1), w("sweep", 6)]) : i === NSW ? w("sweep", 8) : interpolate(i, [NSW + 1, NN - 1], [w("turn", 6), w("turn", 13)]);

/** an SVG badge: stays inside the chart camera so it never drifts off its anchor */
const Badge: React.FC<{ x: number; y: number; text: string; color: string; solid?: boolean; scale?: number; glow?: number; opacity?: number; size?: number }> = ({ x, y, text, color, solid, scale = 1, glow = 0, opacity = 1, size = 17 }) => {
  const wd = text.length * size * 0.66 + 22;
  const ht = size + 14;
  return (
    <g transform={`translate(${x + wd / 2} ${y + ht / 2}) scale(${scale}) translate(${-wd / 2} ${-ht / 2})`} opacity={opacity} style={{ filter: glow > 0 ? `drop-shadow(0 0 ${8 + 14 * glow}px ${color})` : undefined }}>
      <rect width={wd} height={ht} rx={8} fill={solid ? color : "rgba(7,20,28,0.9)"} stroke={color} strokeWidth={1.8} />
      <text x={wd / 2} y={ht / 2 + size * 0.36} textAnchor="middle" fontFamily={POP} fontWeight={700} fontSize={size} fill={solid ? "#06131A" : color} letterSpacing={0.6}>
        {text}
      </text>
    </g>
  );
};

const ChartWorld: React.FC<{ t: number }> = ({ t }) => {
  const enter = p(t, st("bridge") + 0.05, 0.7);
  const bsl = p(t, w("pools", 1), 0.55);
  const ssl = p(t, w("pools", 10), 0.55);
  // chart camera: zoom & pan into the buy-side zone for the sweep, then pull back for the cascade
  const z = interpolate(t, [w("sweep", 2), w("sweep", 8), st("turn") - 0.1, w("turn", 7)], [0, 1, 1, 0], { ...clamp, easing: INOUT });
  const S = 1 + 0.75 * z;
  const fx = SWEEP_X, fy = 660;
  const vx = lerp(fx, 560, z), vy = lerp(fy, 820, z);
  const cam = `translate(${vx - fx * S} ${vy - fy * S}) scale(${S})`;
  // last visible candle sets the live price badge
  let last = 0;
  CANDLES.forEach((_, i) => {
    if (t >= appearAt(i)) last = i;
  });
  const live = CANDLES[last];
  const bloom = p(t, w("sweep", 8) + 0.25, 0.4) * (1 - p(t, w("turn", 6), 0.5));
  const sweepGrow = p(t, w("sweep", 8), 0.5);
  const markerText = t < w("sweep", 12) ? "BREAKS THE HIGH" : t < w("sweep", 16) ? "STOPS TRIGGERED" : "ORDERS FILLED ✓";
  const arrow = p(t, w("turn", 9), 1.2, INOUT);
  // micro-badges inside the zones (lanes clear of all candles, see geometry notes)
  const bslBadges = [
    { x: 330, y: 632, t: "SL" }, { x: 392, y: 632, t: "SL" }, { x: 454, y: 632, t: "SL" },
    { x: 330, y: 668, t: "BUY STOP" }, { x: 478, y: 668, t: "BUY STOP" },
  ];
  const sslBadges = [
    { x: 430, y: 1199, t: "SL" }, { x: 492, y: 1199, t: "SL" }, { x: 554, y: 1199, t: "SL" },
    { x: 430, y: 1234, t: "SELL STOP" }, { x: 590, y: 1234, t: "SELL STOP" },
  ];
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 42%, #0E2A33 0%, #07141C 72%)" }}>
      {/* card */}
      <div style={{ position: "absolute", left: CARD.x, top: CARD.y + (1 - enter) * 70, width: CARD.w, height: CARD.h, borderRadius: 28, background: "radial-gradient(ellipse at 50% 30%, #0E2A33 0%, #07141C 85%)", border: "1.5px solid rgba(255,255,255,0.08)", boxShadow: "0 50px 110px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.06)", opacity: enter, overflow: "hidden" }}>
        {/* macOS-style header */}
        <div style={{ height: 64, display: "flex", alignItems: "center", gap: 10, padding: "0 24px", borderBottom: "1px solid rgba(255,255,255,0.07)", background: "rgba(255,255,255,0.025)" }}>
          {["#FF5F57", "#FEBC2E", "#28C840"].map((c) => (
            <div key={c} style={{ width: 14, height: 14, borderRadius: 7, background: c }} />
          ))}
          <div style={{ marginLeft: 16, fontFamily: POP, fontWeight: 700, fontSize: 20, letterSpacing: 2, color: C.sub }}>XAUUSD • 15M • SMART MONEY VIEW</div>
          <div style={{ marginLeft: "auto", fontFamily: POP, fontWeight: 700, fontSize: 20, padding: "6px 12px", borderRadius: 8, background: live.c >= live.o ? C.bull : C.bear, color: "#06131A", fontVariantNumeric: "tabular-nums" }}>{live.c.toFixed(1)}</div>
        </div>
      </div>
      {/* plot viewport (clipped) with one SVG camera */}
      <div style={{ position: "absolute", left: VP.x, top: VP.y + (1 - enter) * 70, width: VP.w, height: VP.h, overflow: "hidden", opacity: enter }}>
        <svg width={1080} height={1920} style={{ position: "absolute", left: -VP.x, top: -VP.y }}>
          <defs>
            <radialGradient id="bloom">
              <stop offset="0" stopColor="rgba(245,185,66,0.85)" />
              <stop offset="0.4" stopColor="rgba(245,185,66,0.3)" />
              <stop offset="1" stopColor="rgba(245,185,66,0)" />
            </radialGradient>
          </defs>
          <g transform={cam}>
            {/* grid + y-axis */}
            {[2636, 2642, 2648, 2654, 2660, 2666, 2672].map((v) => (
              <g key={v}>
                <line x1={90} x2={930} y1={py(v)} y2={py(v)} stroke="rgba(255,255,255,0.05)" />
                <text x={995} y={py(v) + 6} textAnchor="end" fontFamily={POP} fontWeight={500} fontSize={17} fill="rgba(255,255,255,0.38)">
                  {v.toFixed(1)}
                </text>
              </g>
            ))}
            {Array.from({ length: 9 }, (_, k) => (
              <line key={k} x1={100 + k * 95} x2={100 + k * 95} y1={560} y2={1320} stroke="rgba(255,255,255,0.035)" />
            ))}
            {/* liquidity zones */}
            <rect x={90} y={py(2672.5)} width={840 * bsl} height={py(2668) - py(2672.5)} fill="rgba(45,212,191,0.10)" stroke="rgba(45,212,191,0.7)" strokeDasharray="10 8" strokeWidth={2} opacity={bsl} />
            <rect x={90} y={py(2641)} width={840 * ssl} height={py(2637) - py(2641)} fill="rgba(248,113,113,0.10)" stroke="rgba(248,113,113,0.7)" strokeDasharray="10 8" strokeWidth={2} opacity={ssl} />
            {/* level lines from the swing points */}
            <line x1={cxAt(9)} x2={cxAt(9) + (930 - cxAt(9)) * p(t, w("pools", 3), 0.6)} y1={py(2668)} y2={py(2668)} stroke={C.emerald} strokeWidth={2.5} strokeDasharray="12 7" />
            <line x1={cxAt(17)} x2={cxAt(17) + (930 - cxAt(17)) * p(t, w("pools", 12), 0.6)} y1={py(2641)} y2={py(2641)} stroke={C.coral} strokeWidth={2.5} strokeDasharray="12 7" />
            {/* volume */}
            {CANDLES.map((cd, i) => {
              const g = p(t, appearAt(i), 0.25);
              return g > 0 ? <rect key={`v${i}`} x={cxAt(i) - SLOT * 0.3} y={1420 - cd.v * 0.6 * g} width={SLOT * 0.6} height={cd.v * 0.6 * g} rx={2} fill={cd.c >= cd.o ? "rgba(38,217,166,0.35)" : "rgba(242,97,122,0.35)"} /> : null;
            })}
            {/* candles */}
            {CANDLES.map((cd, i) => {
              const g = p(t, appearAt(i), 0.2);
              if (g <= 0) return null;
              const up = cd.c >= cd.o;
              const col = up ? C.bull : C.bear;
              const top = py(Math.max(cd.o, cd.c)), bot = py(Math.min(cd.o, cd.c));
              const mid = (top + bot) / 2;
              const high = i === NSW ? lerp(Math.max(cd.o, cd.c), cd.h, sweepGrow) : cd.h;
              return (
                <g key={i} style={{ filter: `drop-shadow(0 0 6px ${col}66)` }}>
                  <line x1={cxAt(i)} x2={cxAt(i)} y1={lerp(mid, py(high), g)} y2={lerp(mid, py(cd.l), g)} stroke={col} strokeWidth={2.4} strokeLinecap="round" />
                  <rect x={cxAt(i) - SLOT * 0.33} width={SLOT * 0.66} y={lerp(mid, top, g)} height={Math.max(2.5, (bot - top) * g)} rx={2.5} fill={col} />
                </g>
              );
            })}
            {/* bloom on the sweep wick */}
            {bloom > 0 ? <circle cx={SWEEP_X} cy={py(2671.6)} r={50 + 30 * Math.sin(t * 8) * bloom + 40 * bloom} fill="url(#bloom)" opacity={bloom} style={{ mixBlendMode: "screen" }} /> : null}
            {/* zone badges OUTSIDE the dashed borders (>=16 px) */}
            <Badge x={100} y={py(2672.5) - 16 - 31} text="BUY-SIDE LIQUIDITY (BSL)" color={C.emerald} solid scale={spr(t, w("pools", 2))} />
            <Badge x={100} y={py(2637) + 16} text="SELL-SIDE LIQUIDITY (SSL)" color={C.coral} solid scale={spr(t, w("pools", 11))} />
            {/* level labels in clear lanes (left, inside the zones, away from all candles) */}
            <Badge x={100} y={py(2668) - 36} text="OLD HIGH" color={C.emerald} scale={spr(t, w("pools", 3))} size={15} />
            <Badge x={100} y={py(2641) + 6} text="OLD LOW" color={C.coral} scale={spr(t, w("pools", 12))} size={15} />
            {/* stacked micro-badges; during the sweep they flash and pop away (orders filled) */}
            {bslBadges.map((b, k) => {
              const s0 = spr(t, w("pools", 5) + k * 0.09);
              const hit = w("sweep", 12) + k * 0.1;
              const flash = interpolate(t, [hit, hit + 0.12, hit + 0.3], [1, 1.28, 0], clamp);
              return <Badge key={`b${k}`} x={b.x} y={b.y} text={b.t} color={b.t === "SL" ? C.coral : C.emerald} size={14} scale={t < hit ? s0 : flash} glow={t >= hit ? 1 : 0} />;
            })}
            {sslBadges.map((b, k) => (
              <Badge key={`s${k}`} x={b.x} y={b.y} text={b.t} color={b.t === "SL" ? C.emerald : C.coral} size={14} scale={spr(t, w("pools", 14) + k * 0.09)} />
            ))}
            {/* sweep marker: above the zone, right of the wick */}
            <Badge x={SWEEP_X + 22} y={py(2672.5) - 16 - 31} text={markerText} color={C.gold} solid scale={spr(t, w("sweep", 11))} glow={0.6} />
            {/* the reversal arrow, in the empty right lane */}
            {arrow > 0 ? (
              <g opacity={arrow}>
                <line x1={900} x2={900} y1={py(2664)} y2={lerp(py(2664), py(2646), arrow)} stroke={C.coral} strokeWidth={6} strokeLinecap="round" style={{ filter: `drop-shadow(0 0 10px ${C.coral})` }} />
                <path d={`M 884 ${lerp(py(2664), py(2646), arrow) - 6} L 900 ${lerp(py(2664), py(2646), arrow) + 14} L 916 ${lerp(py(2664), py(2646), arrow) - 6} Z`} fill={C.coral} />
              </g>
            ) : null}
          </g>
        </svg>
      </div>
      {/* bridge: SL badges fly from the street into their zone slots */}
      {t < w("pools", 6) ? (
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          {Array.from({ length: 14 }, (_, i) => {
            const k = p(t, st("bridge") + 0.25 + i * 0.05, 1.2, INOUT);
            const out = p(t, w("pools", 5) - 0.1, 0.25);
            const top = i % 2 === 0;
            const x = lerp(120 + rnd(i) * 840, 330 + (i % 7) * 62, k);
            const y = lerp(1300 + rnd(i + 7) * 200, top ? 640 : 1207, k) - Math.sin(k * Math.PI) * 140;
            return k > 0 ? <Badge key={i} x={x} y={y} text="SL" color={top ? C.coral : C.emerald} size={14} opacity={(1 - out) * Math.min(1, k * 3)} /> : null;
          })}
        </svg>
      ) : null}
    </AbsoluteFill>
  );
};

/* ===================================================================== TOP ZONE: step pill + headline */
const H: Record<string, { l1: string; l2: string; acc: string; i2: number; col?: string; gold?: boolean }> = {
  raju: { l1: "RAJU SELLS CHAI", l2: "OUTSIDE A STADIUM", acc: "STADIUM", i2: 3 },
  empty: { l1: "DURING THE MATCH…", l2: "ZERO CUSTOMERS", acc: "ZERO", i2: 7, col: C.coral },
  ends: { l1: "THE MATCH ENDS…", l2: "THOUSANDS POUR OUT", acc: "THOUSANDS", i2: 6 },
  waits: { l1: "HE SETS UP WHERE", l2: "THE CROWD WILL BE", acc: "CROWD", i2: 9 },
  bridge: { l1: "THE MARKET WORKS", l2: "THE SAME WAY", acc: "SAME", i2: 3, col: C.emerald },
  orders: { l1: "ON A CHART,", l2: "THE CROWD = ORDERS", acc: "ORDERS", i2: 4, col: C.emerald },
  pools: { l1: "ABOVE HIGHS · BELOW LOWS", l2: "STOPS ARE WAITING", acc: "STOPS", i2: 5, col: C.emerald },
  big: { l1: "BIG PLAYERS NEED", l2: "THE WHOLE CROWD", acc: "WHOLE", i2: 14 },
  sweep: { l1: "PRICE RUNS TO", l2: "THE CROWD FIRST", acc: "FIRST", i2: 4, col: C.emerald },
  name: { l1: "THIS IS CALLED A", l2: "LIQUIDITY SWEEP", acc: "", i2: 4, gold: true },
  turn: { l1: "CROWD SERVED…", l2: "NOW PRICE TURNS", acc: "TURNS", i2: 6, col: C.coral },
  lesson: { l1: "STOP HIT BEFORE THE MOVE?", l2: "YOU WERE RAJU'S CUSTOMER", acc: "CUSTOMER", i2: 12 },
  cta: { l1: "COMMENT", l2: "“LIQUIDITY”", acc: "", i2: 1, gold: true },
};
const GOLD_TEXT: React.CSSProperties = { backgroundImage: "linear-gradient(180deg, #FFF1C2 0%, #F5B942 52%, #B7791F 100%)", WebkitBackgroundClip: "text", color: "transparent", filter: "drop-shadow(0 4px 0 #6B4308) drop-shadow(0 10px 24px rgba(0,0,0,0.55))" };
const fit = (s: string, max: number, size: number) => Math.min(size, max / (s.length * 0.68));

const STEP = (t: number): { text: string; n: number } | null => {
  if (t < st("raju") - 0.2) return null; // the hook has its own timer pill
  if (t < st("bridge") - 0.1) return { text: "THE CHAI WALA", n: 0 };
  if (t < st("big") - 0.1) return { text: "THE CHART • WHERE IS THE CROWD?", n: 0 };
  if (t < st("sweep") - 0.1) return { text: "THE CHAI WALA", n: 0 };
  if (t < w("sweep", 8)) return { text: "1 • PRICE APPROACHES", n: 1 };
  if (t < st("turn") - 0.1) return { text: "2 • LIQUIDITY TAKEN", n: 2 };
  if (t < st("lesson") - 0.1) return { text: "3 • PRICE REVERSES", n: 3 };
  if (t < st("cta") - 0.1) return { text: "THE LESSON", n: 0 };
  return { text: "PART 2 • HOW TO TRADE THE SWEEP", n: 0 };
};
const TopZone: React.FC<{ t: number }> = ({ t }) => {
  const step = STEP(t);
  let id: string | null = null;
  Object.keys(H).forEach((k) => {
    if (t >= st(k) - 0.12) id = k;
  });
  const idx = id ? T.lines.findIndex((l) => l.id === id) : -1;
  const next = idx >= 0 ? T.lines[idx + 1]?.start ?? LIQ_SEC + 1 : 0;
  const h = id ? H[id] : null;
  const inn = id ? p(t, st(id) - 0.12, 0.35) : 0;
  const out = id ? p(t, next - 0.3, 0.2, IN) : 0;
  const l2 = id && h ? p(t, w(id, h.i2) - 0.06, 0.32) : 0;
  const stepKey = step?.text ?? "";
  // step pill changes cross-fade on text change
  const words = (s: string, acc: string, col: string) =>
    s.split(" ").map((x, k) => (
      <span key={k} style={{ color: acc && x.replace(/[^A-Z']/g, "") === acc ? col : C.ink }}>
        {k ? " " : ""}
        {x}
      </span>
    ));
  return (
    <>
      {step ? (
        <div key={stepKey} style={{ position: "absolute", top: 128, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "9px 20px", borderRadius: 30, background: "rgba(8,14,26,0.72)", border: "1.5px solid rgba(255,255,255,0.16)", backdropFilter: "blur(10px)", fontFamily: POP, fontWeight: 700, fontSize: 20, letterSpacing: 2, color: C.ink, scale: String(0.9 + 0.1 * spr(t, t - 0.0001)), boxShadow: "0 8px 24px rgba(0,0,0,0.35)" }}>
            {step.text}
            {step.n > 0 ? (
              <span style={{ display: "inline-flex", gap: 6, marginLeft: 6 }}>
                {[1, 2, 3].map((d) => (
                  <span key={d} style={{ width: 9, height: 9, borderRadius: 5, background: d <= step.n ? C.gold : "rgba(255,255,255,0.25)" }} />
                ))}
              </span>
            ) : null}
          </div>
        </div>
      ) : null}
      {h && id ? (
        <div style={{ position: "absolute", left: 40, right: 40, top: 196, height: 160, textAlign: "center", fontFamily: POP, fontWeight: 800, opacity: inn * (1 - out), filter: `blur(${(1 - inn) * 10 + out * 12}px)`, translate: `0px ${(1 - inn) * 18 - out * 18}px`, textShadow: h.gold ? undefined : "0 4px 22px rgba(0,0,0,0.6)" }}>
          <div style={{ fontSize: fit(h.l1, 980, 46), letterSpacing: 1.2, lineHeight: 1.18, color: C.ink }}>{words(h.l1, h.acc, h.col ?? C.gold)}</div>
          <div style={{ fontSize: fit(h.l2, 1000, h.gold ? 78 : 66), letterSpacing: 0.5, lineHeight: 1.15, opacity: l2, translate: `0px ${(1 - l2) * 14}px`, filter: `blur(${(1 - l2) * 8}px)`, ...(h.gold ? GOLD_TEXT : {}) }}>{h.gold ? h.l2 : words(h.l2, h.acc, h.col ?? C.gold)}</div>
        </div>
      ) : null}
    </>
  );
};
/** hook title: 60-second timer pill + metallic gold LIQUIDITY (fits inside 120–360) */
const HookTitle: React.FC<{ t: number }> = ({ t }) => {
  const out = p(t, st("raju") - 0.35, 0.3, IN);
  if (out >= 1) return null;
  const hero = spr(t, w("hook", 0) - 0.1, 12);
  const ring = Math.min(1, t / 2.8);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 124, textAlign: "center", fontFamily: POP, opacity: 1 - out, filter: `blur(${out * 12}px)` }}>
      <div style={{ display: "inline-flex", alignItems: "center", gap: 12, padding: "8px 20px 8px 10px", borderRadius: 30, background: "rgba(8,14,26,0.75)", border: "1.5px solid rgba(255,255,255,0.18)", color: C.ink, fontWeight: 700, fontSize: 21, letterSpacing: 2, scale: String(spr(t, 0.1)) }}>
        <svg width={30} height={30}>
          <circle cx={15} cy={15} r={12} stroke="rgba(255,255,255,0.2)" strokeWidth={3} fill="none" />
          <circle cx={15} cy={15} r={12} stroke={C.gold} strokeWidth={3} fill="none" strokeDasharray={`${75.4 * ring} 76`} transform="rotate(-90 15 15)" strokeLinecap="round" />
        </svg>
        60 SECONDS
      </div>
      <div style={{ fontWeight: 800, fontSize: 104, letterSpacing: 3, lineHeight: 1.08, marginTop: 10, scale: String(lerp(0.86, 1, hero)), opacity: Math.min(1, hero * 2), ...GOLD_TEXT }}>LIQUIDITY</div>
      <div style={{ fontWeight: 700, fontSize: 34, color: C.ink, letterSpacing: 2.5, opacity: p(t, w("hook", 1), 0.35), translate: `0px ${(1 - p(t, w("hook", 1), 0.35)) * 14}px`, textShadow: "0 3px 16px rgba(0,0,0,0.6)" }}>
        EXPLAINED BY A <span style={{ color: C.gold }}>CHAI WALA</span>
      </div>
    </div>
  );
};

/* ===================================================================== STAGE: speech bubbles (open sky, tails to the speaker) */
const Bubble: React.FC<{ t: number; at: number; until: number; x: number; y: number; w: number; text: string; tailX: number; tailY: number }> = ({ t, at, until, x, y, w: bw, text, tailX, tailY }) => {
  const s = spr(t, at, 13);
  const o = Math.min(1, s * 2) * (1 - p(t, until - 0.25, 0.25, IN));
  if (o <= 0) return null;
  const bh = 86;
  const baseX = Math.min(Math.max(tailX, x + 34), x + bw - 34);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: o }}>
      <g transform={`translate(${baseX} ${y + bh}) scale(${s}) translate(${-baseX} ${-(y + bh)})`} style={{ filter: "drop-shadow(0 14px 22px rgba(0,0,0,0.38))" }}>
        <rect x={x} y={y} width={bw} height={bh} rx={28} fill="#FFFFFF" />
        <path d={`M ${baseX - 16} ${y + bh - 2} L ${tailX} ${tailY} L ${baseX + 16} ${y + bh - 2} Z`} fill="#FFFFFF" />
        <text x={x + bw / 2} y={y + 55} textAnchor="middle" fontFamily={POP} fontWeight={600} fontSize={32} fill="#1E1E1E">
          {text}
        </text>
      </g>
    </svg>
  );
};

/* ===================================================================== BOTTOM ZONE: subtitles + progress, CTA controls */
const Subtitles: React.FC<{ t: number }> = ({ t }) => {
  if (t >= st("cta") - 0.2) return null;
  let li = -1;
  T.lines.forEach((l, k) => {
    if (t >= l.start - 0.1) li = k;
  });
  if (li < 0) return null;
  const ln = T.lines[li];
  if (t > ln.end + 0.35) return null;
  // chunks of up to 6 words
  const chunks: number[][] = [];
  ln.words.forEach((_, k) => {
    if (k % 6 === 0) chunks.push([]);
    chunks[chunks.length - 1].push(k);
  });
  let ci = 0;
  chunks.forEach((c, k) => {
    if (t >= ln.words[c[0]].start - 0.08) ci = k;
  });
  const ch = chunks[ci];
  const inn = p(t, ln.words[ch[0]].start - 0.1, 0.25);
  return (
    <div style={{ position: "absolute", left: 70, right: 70, top: 1600, textAlign: "center", fontFamily: POP, fontWeight: 600, fontSize: 36, lineHeight: 1.3, color: C.ink, opacity: inn, translate: `0px ${(1 - inn) * 10}px`, textShadow: "0 3px 14px rgba(0,0,0,0.85)" }}>
      {ch.map((k, j) => {
        const wd = ln.words[k];
        const active = t >= wd.start - 0.05 && t < wd.end + 0.1;
        return (
          <span key={k} style={{ color: active ? C.gold : t >= wd.start ? C.ink : "rgba(244,246,248,0.45)" }}>
            {j ? " " : ""}
            {wd.text}
          </span>
        );
      })}
    </div>
  );
};
const Progress: React.FC<{ t: number }> = ({ t }) => (
  <div style={{ position: "absolute", left: 80, right: 80, top: 1772, height: 6, borderRadius: 3, background: "rgba(255,255,255,0.14)" }}>
    <div style={{ width: `${Math.min(1, t / LIQ_SEC) * 100}%`, height: "100%", borderRadius: 3, background: `linear-gradient(90deg, ${C.emerald}, ${C.gold})` }} />
  </div>
);

/* ===================================================================== OUTRO: tilted cheat-sheet over a perspective grid */
const Outro: React.FC<{ t: number }> = ({ t }) => {
  const a = st("cta") - 0.25;
  if (t < a) return null;
  const inn = p(t, a, 0.6);
  const card = spr(t, a + 0.15, 15, 150);
  const kw = "LIQUIDITY";
  const typed = Math.floor(interpolate(t, [w("cta", 1), w("cta", 1) + 0.75], [0, kw.length], clamp));
  const tap = w("cta", 6);
  const followed = t >= tap + 0.12;
  const press = interpolate(t, [tap, tap + 0.08, tap + 0.3], [1, 0.9, 1], clamp);
  const float = Math.sin(t * 1.6) * 10;
  return (
    <AbsoluteFill style={{ opacity: inn, background: "radial-gradient(ellipse at 50% 45%, #10303A 0%, #050D13 75%)" }}>
      {/* perspective grid floor (stage) */}
      <div style={{ position: "absolute", left: -300, right: -300, top: 1050, height: 600, perspective: 700 }}>
        <div style={{ width: "100%", height: "100%", transform: "rotateX(68deg)", transformOrigin: "50% 0%", backgroundImage: "linear-gradient(rgba(45,212,191,0.22) 2px, transparent 2px), linear-gradient(90deg, rgba(45,212,191,0.22) 2px, transparent 2px)", backgroundSize: "90px 90px", backgroundPosition: `0 ${(t * 40) % 90}px`, maskImage: "linear-gradient(transparent, #000 30%, #000 70%, transparent)" }} />
      </div>
      {/* 3D-tilted cheat-sheet card (stage 420–1380) */}
      <div style={{ position: "absolute", left: 230, top: 430 + float, width: 620, height: 820, perspective: 1400 }}>
        <div style={{ width: "100%", height: "100%", borderRadius: 26, background: "linear-gradient(160deg, #FDFBF5 0%, #EDE7DA 100%)", boxShadow: "0 60px 120px rgba(0,0,0,0.6)", transform: `rotateX(${10 - 4 * card}deg) rotateY(${-18 + 6 * Math.sin(t * 0.8)}deg) scale(${lerp(0.7, 1, card)})`, opacity: Math.min(1, card * 2), overflow: "hidden", fontFamily: POP }}>
          <div style={{ height: 140, background: "linear-gradient(135deg, #0E3A40, #0A2028)", padding: "26px 34px", color: "#fff" }}>
            <div style={{ fontWeight: 700, fontSize: 18, letterSpacing: 3, color: C.emerald }}>TRADING CHEAT SHEET</div>
            <div style={{ fontWeight: 800, fontSize: 52, letterSpacing: 1, ...GOLD_TEXT }}>LIQUIDITY</div>
          </div>
          <svg width={620} height={520} style={{ display: "block" }}>
            <rect x={40} y={40} width={540} height={70} rx={8} fill="rgba(45,212,191,0.14)" stroke="#14B8A6" strokeDasharray="8 6" />
            <text x={56} y={30} fontFamily={POP} fontWeight={700} fontSize={16} fill="#0F766E">BSL · ABOVE OLD HIGHS</text>
            <rect x={40} y={380} width={540} height={70} rx={8} fill="rgba(248,113,113,0.14)" stroke="#EF4444" strokeDasharray="8 6" />
            <text x={56} y={474} fontFamily={POP} fontWeight={700} fontSize={16} fill="#B91C1C">SSL · BELOW OLD LOWS</text>
            {[[90, 300, 260, 320], [130, 250, 230, 280], [170, 200, 180, 230], [210, 150, 110, 170], [250, 170, 150, 230], [290, 220, 200, 290], [330, 270, 250, 300], [370, 210, 180, 260], [410, 150, 130, 190], [450, 80, 70, 150], [490, 160, 140, 260], [530, 250, 230, 330]].map(([x, top, hi, lo], k) => (
              <g key={k}>
                <line x1={x} x2={x} y1={hi} y2={lo} stroke={k === 9 || k > 9 ? "#E11D48" : "#0D9488"} strokeWidth={3} />
                <rect x={x - 10} y={top} width={20} height={Math.max(14, lo - top - 16)} rx={3} fill={k === 9 || k > 9 ? "#E11D48" : "#0D9488"} />
              </g>
            ))}
            <circle cx={450} cy={70} r={22} fill="none" stroke="#F59E0B" strokeWidth={4} />
            <text x={310} y={512} textAnchor="middle" fontFamily={POP} fontWeight={600} fontSize={18} fill="#57534E">Sweep the crowd → then the real move</text>
          </svg>
        </div>
      </div>
      {/* bottom zone: comment input + follow */}
      <div style={{ position: "absolute", left: 90, right: 90, top: 1590, height: 84, borderRadius: 42, background: "#FFFFFF", display: "flex", alignItems: "center", padding: "0 14px 0 30px", fontFamily: POP, fontWeight: 600, fontSize: 32, color: "#1E1E1E", scale: String(spr(t, a + 0.3)), boxShadow: "0 16px 36px rgba(0,0,0,0.45)" }}>
        <span style={{ flex: 1 }}>
          {typed === 0 ? <span style={{ color: "#9CA3AF" }}>Add a comment…</span> : `"${kw.slice(0, typed)}${typed === kw.length ? '"' : ""}`}
          <span style={{ display: "inline-block", width: 3, height: 34, background: "#1E1E1E", marginLeft: 3, verticalAlign: "-6px", opacity: Math.floor(t * 2.2) % 2 ? 1 : 0 }} />
        </span>
        <div style={{ width: 58, height: 58, borderRadius: 29, background: "#3B82F6", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 26 }}>➤</div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1696, display: "flex", justifyContent: "center", scale: String(spr(t, w("cta", 5)) * press) }}>
        <div style={{ padding: "16px 60px", borderRadius: 40, background: followed ? "rgba(255,255,255,0.12)" : "#3B82F6", border: followed ? "2px solid rgba(255,255,255,0.4)" : "2px solid #3B82F6", color: "#fff", fontFamily: POP, fontWeight: 700, fontSize: 30, boxShadow: followed ? "none" : "0 10px 28px rgba(59,130,246,0.5)" }}>{followed ? "Following ✓" : "Follow"}</div>
      </div>
    </AbsoluteFill>
  );
};

/* ===================================================================== POLISH: vignette + 3% film grain */
const Grain: React.FC<{ f: number }> = ({ f }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: 0.035, mixBlendMode: "overlay", pointerEvents: "none" }}>
    <filter id="grainF">
      <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={Math.floor(f / 2) % 9} />
    </filter>
    <rect width={1080} height={1920} filter="url(#grainF)" />
  </svg>
);

/* ===================================================================== THE REEL */
const WIN = {
  a1: [0, st("bridge") + 1.4],
  chartA: [st("bridge") + 0.05, st("big") + 0.5],
  big: [st("big") - 0.25, st("sweep") + 0.5],
  chartB: [st("sweep") - 0.25, st("lesson") + 0.5],
  lesson: [st("lesson") - 0.25, st("cta") + 0.6],
};
const Layer: React.FC<{ t: number; from: number; to: number; first?: boolean; children: React.ReactNode }> = ({ t, from, to, first, children }) => {
  if (t < from || t > to) return null;
  const k = first ? 1 : p(t, from, 0.5, INOUT);
  return <AbsoluteFill style={{ opacity: k, filter: k < 1 ? `blur(${(1 - k) * 14}px)` : undefined }}>{children}</AbsoluteFill>;
};

export const LiquidityReel: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const tick = Array.from({ length: NN }, (_, i) => appearAt(i)).filter((_, i) => i % 3 === 0);
  const sfx: [number, string, number][] = [
    [0.1, "pop", 0.16],
    [w("hook", 0) - 0.1, "lowhit", 0.3],
    [w("hook", 1), "pop", 0.12],
    [st("raju") + 0.1, "whoosh2", 0.08],
    [w("raju", 1), "pour", 0.2],
    [w("empty", 7), "pop", 0.15],
    [w("ends", 4), "whoosh2", 0.12],
    [w("ends", 5), "impact", 0.16],
    [w("ends", 6), "cheer", 0.32],
    [w("waits", 2), "pop", 0.13],
    [w("waits", 9), "whoosh2", 0.08],
    [st("bridge"), "swell", 0.15],
    [w("pools", 2), "pop", 0.13],
    ...Array.from({ length: 5 }, (_, k): [number, string, number] => [w("pools", 5) + k * 0.09, "tick", 0.1]),
    [w("pools", 11), "pop", 0.13],
    ...Array.from({ length: 5 }, (_, k): [number, string, number] => [w("pools", 14) + k * 0.09, "tick", 0.1]),
    [w("big", 4) - 0.4, "whoosh2", 0.12],
    [w("big", 7), "horn", 0.18],
    [w("big", 9), "pop", 0.13],
    [w("sweep", 2), "riser", 0.13],
    [w("sweep", 8), "impact", 0.22],
    [w("sweep", 11), "pop", 0.13],
    ...Array.from({ length: 5 }, (_, k): [number, string, number] => [w("sweep", 12) + k * 0.1, "coin", 0.11]),
    [w("name", 4), "lowhit", 0.26],
    [w("name", 4) + 0.05, "ding", 0.09],
    [w("turn", 6), "whoosh2", 0.12],
    [w("lesson", 14), "cash", 0.17],
    [st("cta") - 0.25, "whoosh2", 0.1],
    ...Array.from({ length: 9 }, (_, k): [number, string, number] => [w("cta", 1) + k * 0.083, "key", 0.06]),
    [w("cta", 6), "click", 0.22],
    ...tick.map((at): [number, string, number] => [at, "tick", 0.045]),
  ];
  return (
    <AbsoluteFill style={{ background: "#070B24" }}>
      {/* STAGE worlds */}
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
      <Outro t={t} />
      {/* speech bubbles: open sky inside the stage, tails to the speaker (positions verified per camera) */}
      <Bubble t={t} at={w("empty", 7)} until={st("ends")} x={600} y={574} w={380} text="Zero customers…" tailX={612} tailY={712} />
      <Bubble t={t} at={w("waits", 2) + 0.9} until={st("bridge") + 0.25} x={590} y={548} w={440} text="I go where the crowd goes." tailX={640} tailY={672} />
      <Bubble t={t} at={w("big", 9)} until={st("sweep") - 0.1} x={330} y={1140} w={520} text="A few customers? Not enough." tailX={700} tailY={1300} />
      <Bubble t={t} at={w("lesson", 14) - 0.1} until={st("cta") - 0.1} x={600} y={548} w={400} text="Thank you, customer!" tailX={640} tailY={672} />
      {/* top-zone scrim so the title zone stays clean over any artwork */}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(5,9,22,0.9) 0%, rgba(5,9,22,0.75) 15%, rgba(5,9,22,0) 21%)", pointerEvents: "none" }} />
      {/* bottom-zone scrim */}
      <AbsoluteFill style={{ background: "linear-gradient(0deg, rgba(5,9,22,0.85) 0%, rgba(5,9,22,0.6) 10%, rgba(5,9,22,0) 20%)", pointerEvents: "none" }} />
      <HookTitle t={t} />
      <TopZone t={t} />
      <Subtitles t={t} />
      {t < st("cta") - 0.2 ? <Progress t={t} /> : null}
      {/* vignette + grain */}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 46%, rgba(0,0,0,0) 58%, rgba(0,0,0,0.42) 100%)", pointerEvents: "none" }} />
      <Grain f={f} />
      <Audio src={staticFile("liquidity-chai/vo.wav")} />
      <Audio src={staticFile("liquidity-chai/music.wav")} volume={(fr) => 0.11 * (fr / FPS > st("name") - 0.1 && fr / FPS < st("turn") ? 0.45 : 1) * interpolate(fr / FPS, [T.duration, LIQ_SEC], [1, 0], clamp)} />
      {sfx.map(([at, src, vol], k) => (
        <Sequence key={k} from={Math.max(0, Math.round(at * FPS))} durationInFrames={150}>
          <Audio src={staticFile(`sfx-earshot/${src}.wav`)} volume={vol} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
