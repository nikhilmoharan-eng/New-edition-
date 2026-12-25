import React from "react";
import { BEB, C, lerp, mixC } from "../storykit/kit";

/* Props and plants of the mango reel. Plants are pure functions of (growth, time). Origin of every plant and pot: bottom centre. */
const sm = (v: number) => {
  const x = Math.min(1, Math.max(0, v));
  return x * x * (3 - 2 * x);
};
/** 0→1 with a small overshoot */
const pop = (v: number) => {
  const x = Math.min(1, Math.max(0, v));
  return x <= 0 ? 0 : 1 + 2.6 * (x - 1) ** 3 + 1.6 * (x - 1) ** 2;
};

const LEAF = "M0,0 C10,-14 13,-38 0,-62 C-13,-38 -10,-14 0,0 Z";
export const Sapling: React.FC<{ t: number; ph?: number; ball?: boolean; dull?: number }> = ({ t, ph = 0, ball, dull = 0 }) => {
  const w = 2.4 * Math.sin(t * 2.6 + ph);
  const g = (a: [number, number, number]) => mixC([...a, 1], [150, 146, 92, 1], dull);
  return (
    <g>
      {ball && <path d="M-26,2 C-34,20 -24,44 0,46 C24,44 34,20 26,2 C12,-5 -12,-5 -26,2 Z" fill="#6B4423" stroke="#472B14" strokeWidth={2.5} />}
      <g transform={`rotate(${w * 0.6})`}>
        <path d="M0,4 C-3,-30 4,-60 1,-104" fill="none" stroke="#6E8B3D" strokeWidth={6} strokeLinecap="round" />
        {([[0, -34, -68, 0.72], [1, -42, 62, 0.74], [1, -64, -52, 0.86], [2, -72, 48, 0.88], [1, -92, -30, 0.92], [1, -96, 26, 0.95], [1, -102, -2, 1]] as const).map(([x, y, r, s], i) => (
          <g key={i} transform={`translate(${x},${y}) rotate(${r + (1 + dull * 0) * w * (0.8 + i * 0.12) + dull * Math.sign(r || 1) * 26}) scale(${s})`}>
            <path d={LEAF} fill={i % 2 ? g([82, 183, 136]) : g([46, 140, 92])} stroke={g([31, 98, 66])} strokeWidth={2.2} strokeLinejoin="round" />
            <path d="M0,-4 L0,-52" stroke="rgba(230,255,225,0.55)" strokeWidth={2} />
          </g>
        ))}
      </g>
    </g>
  );
};
export const Pot: React.FC<{ id: string; children?: React.ReactNode }> = ({ id, children }) => (
  <g>
    <defs><linearGradient id={id} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#E08D66" /><stop offset="0.55" stopColor="#C86D4A" /><stop offset="1" stopColor="#97482B" /></linearGradient></defs>
    <g transform="translate(0,-60)">{children}</g>
    <path d="M-35,-56 L35,-56 L26,-4 C25,1 -25,1 -26,-4 Z" fill={`url(#${id})`} stroke="#7C371E" strokeWidth={2.5} strokeLinejoin="round" />
    <path d="M-42,-72 H42 C45,-72 45,-54 42,-54 H-42 C-45,-54 -45,-72 -42,-72 Z" fill={`url(#${id})`} stroke="#7C371E" strokeWidth={2.5} />
    <path d="M-37,-67 H10" stroke="#FFF1C1" strokeWidth={3} strokeLinecap="round" opacity={0.6} />
  </g>
);
export const Mango: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <g transform={`scale(${s})`}>
    <path d="M0,-34 C1,-28 0,-22 1,-16" stroke="#6B4423" strokeWidth={3} fill="none" />
    <path d="M2,-18 C18,-18 24,0 16,14 C9,26 -8,26 -15,13 C-22,-1 -14,-18 2,-18 Z" fill="#F5B942" stroke="#B56E12" strokeWidth={2.4} />
    <path d="M12,-12 C19,-2 18,10 10,17 C16,6 16,-4 12,-12 Z" fill="#EE7A33" opacity={0.75} />
    <path d="M-9,-6 C-11,0 -10,5 -7,9" stroke="#FFF1C1" strokeWidth={4} strokeLinecap="round" fill="none" />
  </g>
);

/* canopy: [x, y, r, growth at which the cluster appears] */
const BLOBS: [number, number, number, number][] = [
  [-120, -120, 72, 0.7], [112, -126, 74, 0.74], [-196, -26, 72, 0.6], [200, -34, 74, 0.64], [0, -128, 106, 0.42], [-150, 34, 92, 0.34], [152, 30, 94, 0.38], [-84, -56, 106, 0.09], [90, -60, 108, 0.12], [-62, 62, 82, 0.3], [68, 66, 84, 0.34], [0, 4, 116, 0.05],
];
const FRUIT: [number, number][] = [[-168, 72], [-96, 96], [-18, 104], [62, 112], [136, 82], [-206, 16], [204, 14], [-120, 4], [118, 2], [-50, 26], [44, 20], [-80, -92], [74, -96], [0, -52], [166, -58], [-166, -58], [6, -150]];
/** a mango tree at growth g (0 = the sapling, 1 = full grown, about 650 tall and 540 wide) */
export const MangoTree: React.FC<{ g: number; t: number; id: string; fruit?: number }> = ({ g, t, id, fruit = FRUIT.length }) => {
  const k = sm(g);
  const H = lerp(70, 330, k);
  const cs = lerp(0.24, 1, k);
  const tw = lerp(5, 34, k);
  const cy = -H - 110 * cs;
  const wind = (i: number) => Math.sin(t * 2.8 + i * 0.7);
  return (
    <g>
      <defs>
        <linearGradient id={`${id}b`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#8E6238" /><stop offset="0.5" stopColor="#6B4423" /><stop offset="1" stopColor="#4A2C14" /></linearGradient>
        <linearGradient id={`${id}l`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#6CCB9A" /><stop offset="1" stopColor="#2E7D5B" /></linearGradient>
        <linearGradient id={`${id}d`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#3F9A6E" /><stop offset="1" stopColor="#1F6245" /></linearGradient>
      </defs>
      {g < 0.24 && <g opacity={1 - sm((g - 0.12) / 0.12)} transform={`scale(${1 + g * 2})`}><Sapling t={t} /></g>}
      {g > 0.02 && (
        <g opacity={sm((g - 0.05) / 0.12)}>
          <path d={`M${-tw * 1.5},2 C${-tw * 0.9},${-H * 0.14} ${-tw * 0.75},${-H * 0.5} ${-tw * 0.6},${-H - 40 * cs} L${tw * 0.6},${-H - 40 * cs} C${tw * 0.75},${-H * 0.5} ${tw * 0.9},${-H * 0.14} ${tw * 1.5},2 C${tw * 0.6},${-tw * 0.3} ${-tw * 0.6},${-tw * 0.3} ${-tw * 1.5},2 Z`} fill={`url(#${id}b)`} stroke="#472B14" strokeWidth={2.5} strokeLinejoin="round" />
          <path d={`M0,${-H * 0.82} C${-60 * cs},${-H - 30 * cs} ${-110 * cs},${-H - 40 * cs} ${-140 * cs},${-H - 90 * cs} M0,${-H * 0.86} C${60 * cs},${-H - 30 * cs} ${100 * cs},${-H - 40 * cs} ${140 * cs},${-H - 90 * cs}`} fill="none" stroke="#6B4423" strokeWidth={tw * 0.62} strokeLinecap="round" />
          <g transform={`translate(0,${cy}) scale(${cs})`}>
            {BLOBS.map(([x, y, r, at], i) => {
              const u = pop((g - at * 0.8) / 0.2);
              if (u <= 0) return null;
              const back = i < 7;
              return (
                <g key={i} transform={`translate(${x + 3.5 * wind(i)},${y + 1.6 * wind(i + 2)}) scale(${u})`}>
                  {[20, 75, 130, 185, 240, 295, 345].map((a, j) => (
                    <path key={a} d={LEAF} transform={`rotate(${a + i * 17 + 3 * wind(i + j)}) translate(0,${-r * 0.8}) scale(${r / 92})`} fill={back ? "#2B7551" : j % 2 ? "#4FB184" : "#3A9468"} stroke="#1F6245" strokeWidth={1.6} />
                  ))}
                  <circle r={r} fill={`url(#${id}${back ? "d" : "l"})`} />
                  <path d={`M${-r * 0.62},${-r * 0.36} C${-r * 0.42},${-r * 0.74} ${-r * 0.04},${-r * 0.84} ${r * 0.26},${-r * 0.76}`} fill="none" stroke="#D8F7D0" strokeWidth={6} strokeLinecap="round" opacity={0.35} />
                  {[[-0.3, 0.1, 30], [0.22, 0.3, -40], [0.3, -0.2, 60], [-0.1, 0.6, 100]].map(([lx, ly, rr], j) => <path key={j} d={LEAF} transform={`translate(${lx * r},${ly * r}) rotate(${rr}) scale(${r / 150})`} fill="#D8F7D0" opacity={0.2} />)}
                </g>
              );
            })}
            {FRUIT.slice(0, fruit).map(([x, y], i) => {
              const u = pop((g - 0.78 - i * 0.008) / 0.08);
              return u > 0 ? <g key={i} transform={`translate(${x + 3 * wind(i)},${y}) rotate(${5 * wind(i * 1.7)})`}><Mango s={1.15 * u} /></g> : null;
            })}
          </g>
        </g>
      )}
    </g>
  );
};
/** a young tree that never caught up: thin trunk, little crown, a few small mangoes */
export const YoungTree: React.FC<{ t: number; id: string }> = ({ t, id }) => {
  const w = Math.sin(t * 2.7);
  return (
    <g>
      <g transform="scale(0.72)"><MangoTree g={0.36} t={t} id={id} fruit={0} /></g>
      {[[-44, -182], [34, -170], [2, -232]].map(([x, y], i) => <g key={i} transform={`translate(${x + 2 * w},${y}) rotate(${5 * Math.sin(t * 2.7 + i)})`}><Mango s={0.62} /></g>)}
    </g>
  );
};

/* ------------------------------------------------------------------ watering can: origin = the hand on the top handle */
export const SPOUT = [158, 44] as const;
export const GRIP2 = [-46, 96] as const; // where the second hand supports it
export const Can: React.FC = () => (
  <g strokeLinejoin="round" strokeLinecap="round">
    <defs><linearGradient id="brass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FFE9A8" /><stop offset="0.45" stopColor="#D99B26" /><stop offset="1" stopColor="#8F5E12" /></linearGradient></defs>
    <path d="M-34,52 C-34,-6 44,-8 48,50" fill="none" stroke="#7A4E0E" strokeWidth={15} />
    <path d="M-34,52 C-34,-6 44,-8 48,50" fill="none" stroke="#E5B24C" strokeWidth={9} />
    <path d="M52,112 C88,108 112,84 138,50 L150,58 C126,96 96,128 54,132 Z" fill="url(#brass)" stroke="#7A4E0E" strokeWidth={2.5} />
    <path d="M130,44 L162,60 L172,38 L146,24 Z" fill="url(#brass)" stroke="#7A4E0E" strokeWidth={2.5} />
    <path d="M-52,48 C-20,40 34,40 66,48 L60,134 C34,143 -20,143 -46,134 Z" fill="url(#brass)" stroke="#7A4E0E" strokeWidth={3} />
    <path d="M-50,58 C-18,66 32,66 64,58 M-46,124 C-18,132 34,132 60,124" fill="none" stroke="#7A4E0E" strokeWidth={2.5} opacity={0.6} />
    <path d="M-40,72 C-42,92 -40,106 -37,116" stroke="#FFF6DA" strokeWidth={6} opacity={0.8} fill="none" />
    <text x={9} y={114} textAnchor="middle" style={{ fontFamily: BEB, fontSize: 56 }} fill="#5E3C08">2X</text>
  </g>
);
/** water from the spout tip (x0,y0) to the ground, all positions are closed-form in time */
export const Water: React.FC<{ t: number; x0: number; y0: number; gy: number; op: number }> = ({ t, x0, y0, gy, op }) => {
  if (op <= 0.01) return null;
  const G = 1500;
  const at = (vx: number, vy: number, s: number) => [x0 + vx * s, y0 + vy * s + 0.5 * G * s * s] as const;
  const land = (vy: number) => (-vy + Math.sqrt(vy * vy + 2 * G * (gy - y0))) / G;
  return (
    <g opacity={op}>
      {[0, 1, 2, 3, 4].map((k) => {
        const vx = 86 + k * 17;
        const vy = 60 - k * 16;
        const T = land(vy);
        const d = Array.from({ length: 13 }).map((_, i) => at(vx, vy, (T * i) / 12)).map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
        return (
          <g key={k}>
            <path d={d} fill="none" stroke="#7CC4F5" strokeWidth={5} strokeLinecap="round" opacity={0.55} />
            <path d={d} fill="none" stroke="#fff" strokeWidth={2.6} strokeLinecap="round" opacity={0.85} strokeDasharray="16 30" strokeDashoffset={-t * 760 - k * 19} />
          </g>
        );
      })}
      {Array.from({ length: 12 }).map((_, i) => {
        const u = (t * 2.1 + i * 0.283) % 1;
        const vx = -90 + ((i * 53) % 190);
        const x = x0 + 58 + ((i * 29) % 40) + vx * u * 0.42;
        const y = gy - 150 * u * (1 - u) * (0.5 + (i % 3) * 0.28);
        return <circle key={i} cx={x} cy={y} r={4.5 - 2 * u} fill="#A9DBFB" opacity={1 - u} />;
      })}
      {[0, 1].map((i) => {
        const u = (t * 1.5 + i * 0.5) % 1;
        return <ellipse key={i} cx={x0 + 78} cy={gy + 3} rx={16 + 52 * u} ry={4 + 9 * u} fill="none" stroke="#DDF1FF" strokeWidth={3.5} opacity={0.8 * (1 - u)} />;
      })}
    </g>
  );
};

/** hourglass, about 130 x 200, origin = centre. u 0..1 = sand that has run through; sprout 0..1 = a leaf grows out of the lower heap */
export const Hourglass: React.FC<{ u: number; t: number; id: string; sprout?: number }> = ({ u, t, id, sprout = 0 }) => {
  const top = lerp(-58, -14, u); // sand level in the upper bulb
  const half = (y: number) => (y < 0 ? 46 * Math.sqrt(Math.max(0, Math.min(1, (-y - 4) / 58))) : 0) + 3;
  const heap = lerp(6, 40, u);
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <defs>
        <linearGradient id={`${id}g`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FFF1C1" /><stop offset="0.5" stopColor={C.gold} /><stop offset="1" stopColor="#A9741A" /></linearGradient>
        <clipPath id={`${id}c`}><path d="M-48,-76 H48 C50,-36 8,-18 6,0 C8,18 50,36 48,76 H-48 C-50,36 -8,18 -6,0 C-8,-18 -50,-36 -48,-76 Z" /></clipPath>
      </defs>
      <path d="M-48,-76 H48 C50,-36 8,-18 6,0 C8,18 50,36 48,76 H-48 C-50,36 -8,18 -6,0 C-8,-18 -50,-36 -48,-76 Z" fill="rgba(190,220,255,0.22)" />
      <g clipPath={`url(#${id}c)`}>
        <path d={`M${-half(top) - 8},${top} C-14,${top + 7} 14,${top + 7} ${half(top) + 8},${top} L10,2 H-10 Z`} fill={`url(#${id}g)`} />
        {u < 0.99 && <path d={`M0,-6 V${76 - heap}`} stroke="#F5C95F" strokeWidth={4.5} strokeDasharray="9 5" strokeDashoffset={-t * 90} />}
        <path d={`M-56,78 C-34,${78 - heap * 0.5} -14,${78 - heap} 0,${78 - heap} C14,${78 - heap} 34,${78 - heap * 0.5} 56,78 Z`} fill={`url(#${id}g)`} />
      </g>
      {sprout > 0 && (
        <g transform={`translate(0,${80 - heap}) scale(${0.52 * sprout})`} style={{ filter: "drop-shadow(0 0 8px rgba(45,212,191,0.6))" }}>
          <path d="M0,4 C-2,-14 2,-26 0,-40" fill="none" stroke="#2DD4BF" strokeWidth={7} />
          <path d={LEAF} transform="translate(0,-34) rotate(-46)" fill="#2DD4BF" /><path d={LEAF} transform="translate(0,-34) rotate(46)" fill="#5EE6D3" />
        </g>
      )}
      <path d="M-48,-76 C-50,-36 -8,-18 -6,0 C-8,18 -50,36 -48,76 M48,-76 C50,-36 8,-18 6,0 C8,18 50,36 48,76" fill="none" stroke="#E6F0FF" strokeWidth={5} />
      <path d="M-34,-64 C-34,-44 -24,-32 -16,-24" fill="none" stroke="#fff" strokeWidth={5} opacity={0.75} />
      <path d="M-60,-88 H60 V-74 H-60 Z M-60,74 H60 V88 H-60 Z" fill={`url(#${id}g)`} stroke="#8A5C10" strokeWidth={3} />
    </g>
  );
};
