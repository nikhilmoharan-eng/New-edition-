import React from "react";
import { BEB, C, DEV, lerp, SANS } from "../storykit/kit";

/* Props and set for "CIBIL score — Kirana Uncle's red diary": the udhaar khata, pen, jars, scale, shelves, counter. */
const clamp1 = (v: number) => Math.min(1, Math.max(0, v));
export const RED = "#B8292F";
export const THREAD = "#E5B24C";

/* ===================================================================== THE RED DIARY */
export const KW = 118;
export const KH = 156;
const TICK = "M-15,1 L-4,13 L17,-14";
const CROSS = "M-12,-12 L12,12 M12,-12 L-12,12";
/** a mark in ballpoint: u = how much of it is drawn */
export const Mark: React.FC<{ ok: boolean; u: number; w?: number; col?: string }> = ({ ok, u, w = 6, col }) =>
  u <= 0 ? null : <path d={ok ? TICK : CROSS} fill="none" stroke={col ?? (ok ? "#0F9C70" : "#E02B2B")} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - u} />;
const lineYs = [0, 1, 2, 3, 4, 5].map((i) => -KH + 34 + i * 20);
/** cloth cover, front side. Spine at x = 0 */
const Cover: React.FC<{ id: string; swing: number }> = ({ id, swing }) => (
  <g>
    <path d={`M2,${-KH - 3} H${KW - 4} C${KW + 2},${-KH - 3} ${KW + 4},${-KH} ${KW + 4},${-KH + 6} V-4 C${KW + 4},2 ${KW + 2},4 ${KW - 4},4 H2 Z`} fill={`url(#${id}cl)`} stroke="#7A1319" strokeWidth={3} strokeLinejoin="round" />
    {/* woven cloth */}
    {[0, 1, 2, 3, 4, 5, 6].map((i) => <path key={i} d={`M16,${-KH + 12 + i * 22} H${KW - 4}`} stroke="#FFB3A6" strokeWidth={1.2} opacity={0.16} />)}
    <path d={`M12,${-KH - 2} V3`} stroke="#7A1319" strokeWidth={3} opacity={0.7} />
    <path d={`M6,${-KH + 2} V-2`} stroke="#E8797A" strokeWidth={2.4} opacity={0.6} />
    <path d={`M20,${-KH + 8} H${KW - 6} V-8 H20 Z`} fill="none" stroke={THREAD} strokeWidth={2} opacity={0.75} />
    {/* paper label */}
    <path d={`M28,${-KH + 30} H${KW - 14} C${KW - 11},${-KH + 30} ${KW - 10},${-KH + 32} ${KW - 10},${-KH + 35} V${-KH + 82} C${KW - 10},${-KH + 85} ${KW - 11},${-KH + 87} ${KW - 14},${-KH + 87} H28 C25,${-KH + 87} 24,${-KH + 85} 24,${-KH + 82} V${-KH + 35} C24,${-KH + 32} 25,${-KH + 30} 28,${-KH + 30} Z`} fill="#FFF7E2" stroke={THREAD} strokeWidth={2.4} />
    <text x={66} y={-KH + 55} textAnchor="middle" style={{ fontFamily: DEV, fontWeight: 800, fontSize: 25 }} fill={RED}>उधार</text>
    <text x={66} y={-KH + 79} textAnchor="middle" style={{ fontFamily: DEV, fontWeight: 800, fontSize: 25 }} fill={RED}>डायरी</text>
    {/* gold thread tie, tassel on a pendulum */}
    <path d={`M2,-42 H${KW + 4}`} stroke="#9A6E1D" strokeWidth={5.5} />
    <path d={`M2,-43 H${KW + 4}`} stroke={THREAD} strokeWidth={3.2} strokeDasharray="6 2" />
    <g transform={`translate(88,-42) rotate(${swing})`}>
      <path d="M0,0 C-16,-12 -20,6 0,2 C20,6 16,-12 0,0" fill="none" stroke={THREAD} strokeWidth={3.4} />
      <path d="M-1,1 L-5,24 M1,1 L6,27" stroke={THREAD} strokeWidth={3} strokeLinecap="round" />
      <path d="M-9,24 L-1,24 L-3,36 L-10,36 Z M2,27 L10,27 L11,39 L3,39 Z" fill="#D99B26" />
    </g>
  </g>
);
/**
 * The udhaar khata. Origin: bottom of the spine. open 0 = shut (cover up), 1 = both pages showing.
 * left = pen lines written on the left page (0..1); marks = ticks/crosses on the right page.
 */
export const Khata: React.FC<{ id: string; open: number; left?: number; marks?: { ok: boolean; u: number }[]; swing?: number; title?: string }> = ({ id, open, left = 1, marks = [], swing = 0, title }) => {
  const a = Math.PI * clamp1(open);
  const c = Math.cos(a);
  const lift = -12 * Math.sin(a); // the free edge rises while the cover turns
  return (
    <g>
      <defs><linearGradient id={`${id}cl`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#D8434A" /><stop offset="0.45" stopColor={RED} /><stop offset="1" stopColor="#8E1C22" /></linearGradient></defs>
      {/* back cover + page block */}
      <path d={`M0,${-KH - 3} H${KW + 4} C${KW + 9},${-KH - 3} ${KW + 9},${-KH + 2} ${KW + 9},${-KH + 6} V-1 C${KW + 9},6 ${KW + 7},8 ${KW + 1},8 H0 Z`} fill="#8E1C22" stroke="#5E0E13" strokeWidth={2.5} />
      <path d={`M0,${-KH + 1} H${KW} V3 H0 Z`} fill="#E9DDBF" stroke="#BFA878" strokeWidth={2} />
      <path d={`M0,${-KH} H${KW - 4} V-1 H0 Z`} fill="#FFF9EA" stroke="#D8C79E" strokeWidth={1.5} />
      {open > 0.02 && (
        <g>
          <path d={`M24,${-KH + 2} V-3`} stroke="#E58A8A" strokeWidth={1.8} />
          {lineYs.map((y) => <path key={y} d={`M8,${y} H${KW - 12}`} stroke="#9DB6D8" strokeWidth={1.4} opacity={0.8} />)}
          {title && <text x={68} y={-KH + 27} textAnchor="middle" style={{ fontFamily: SANS, fontWeight: 800, fontSize: 17 }} fill="#7A1319">{title}</text>}
          {marks.map((m, i) => <g key={i} transform={`translate(66,${-KH + 52 + i * 38}) scale(1.05)`}><Mark ok={m.ok} u={m.u} w={8} /></g>)}
        </g>
      )}
      {/* the front cover turns on the spine */}
      <g transform={`skewY(${lift * Math.sign(c || 1)}) scale(${Math.abs(c) < 0.02 ? 0.02 : Math.abs(c)},1)`}>
        {c >= 0 ? (
          <Cover id={id} swing={swing} />
        ) : (
          <g>
            <path d={`M2,${-KH - 3} H${-KW - 4} C${-KW - 9},${-KH - 3} ${-KW - 9},${-KH + 2} ${-KW - 9},${-KH + 6} V-1 C${-KW - 9},6 ${-KW - 7},8 ${-KW - 1},8 H2 Z`} fill="#8E1C22" stroke="#5E0E13" strokeWidth={2.5} />
            <path d={`M0,${-KH} H${-KW + 2} V1 H0 Z`} fill="#FFF9EA" stroke="#D8C79E" strokeWidth={1.5} />
            <path d={`M${-KW + 22},${-KH + 2} V-3`} stroke="#E58A8A" strokeWidth={1.8} />
            {lineYs.map((y, i) => {
              const u = clamp1(left * 6 - i);
              return (
                <g key={y}>
                  <path d={`M${-KW + 8},${y} H-8`} stroke="#9DB6D8" strokeWidth={1.4} opacity={0.8} />
                  {u > 0 && <path d={`M${-KW + 28},${y - 5} c5,-9 8,6 13,-2 c4,-8 8,7 12,-1 c5,-7 9,6 13,-2 c4,-6 8,5 12,-2`} fill="none" stroke="#24408E" strokeWidth={2.6} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - u} />}
                </g>
              );
            })}
          </g>
        )}
      </g>
      <path d={`M0,${-KH - 2} V5`} stroke="#5E0E13" strokeWidth={open > 0.5 ? 2.5 : 4} opacity={0.65} />
    </g>
  );
};
/** ballpoint: tip at (0,0), body up and to the left */
export const Pen: React.FC = () => (
  <g transform="rotate(-24)">
    <path d="M0,0 L-4,-11 L4,-11 Z" fill="#D99B26" />
    <path d="M-5,-11 H5 V-52 H-5 Z" fill="#2458C7" stroke="#173B87" strokeWidth={1.6} />
    <path d="M-5.5,-52 H5.5 V-76 C5.5,-82 -5.5,-82 -5.5,-76 Z" fill="#E5B24C" stroke="#9A6E1D" strokeWidth={1.6} />
    <path d="M5,-74 V-44" stroke="#FFF1C1" strokeWidth={2.6} strokeLinecap="round" />
  </g>
);

/* ===================================================================== SHOP STOCK */
type JarP = { x: number; y: number; w?: number; h?: number; fill: string; dots?: string; lid?: string };
/** glass jar, base at (x,y) */
export const Jar: React.FC<JarP> = ({ x, y, w = 74, h = 104, fill, dots, lid = "#B8292F" }) => (
  <g transform={`translate(${x},${y})`}>
    <path d={`M${-w / 2},-8 C${-w / 2},2 ${w / 2},2 ${w / 2},-8 V${-h + 26} C${w / 2},${-h + 12} ${w / 2 - 8},${-h + 12} ${w / 2 - 12},${-h + 8} H${-w / 2 + 12} C${-w / 2 + 8},${-h + 12} ${-w / 2},${-h + 12} ${-w / 2},${-h + 26} Z`} fill="rgba(226,242,240,0.6)" stroke="#7FA9A2" strokeWidth={2.4} />
    <path d={`M${-w / 2 + 4},-9 C${-w / 2 + 4},-1 ${w / 2 - 4},-1 ${w / 2 - 4},-9 V${-h + 38} C${w * 0.2},${-h + 30} ${-w * 0.2},${-h + 42} ${-w / 2 + 4},${-h + 36} Z`} fill={fill} />
    {dots && [0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => <circle key={i} cx={-w * 0.3 + (i % 3) * w * 0.3 + (Math.floor(i / 3) % 2) * 5} cy={-16 - Math.floor(i / 3) * (h * 0.2)} r={w * 0.1} fill={dots} opacity={0.9} />)}
    <path d={`M${-w / 2 + 10},${-h + 10} V${-h - 2} C${-w / 2 + 10},${-h - 8} ${w / 2 - 10},${-h - 8} ${w / 2 - 10},${-h - 2} V${-h + 10} Z`} fill={lid} stroke="rgba(0,0,0,0.35)" strokeWidth={2} />
    <path d={`M${-w / 2 + 10},${-h + 34} V-22`} stroke="#fff" strokeWidth={5} strokeLinecap="round" opacity={0.75} />
  </g>
);
const Tin: React.FC<{ x: number; y: number; w?: number; h?: number; col: string; band: string; label: string }> = ({ x, y, w = 78, h = 108, col, band, label }) => (
  <g transform={`translate(${x},${y})`}>
    <path d={`M${-w / 2},0 V${-h + 6} C${-w / 2},${-h - 4} ${w / 2},${-h - 4} ${w / 2},${-h + 6} V0 C${w / 2 - 10},4 ${-w / 2 + 10},4 ${-w / 2},0 Z`} fill={col} stroke="rgba(0,0,0,0.35)" strokeWidth={2.4} />
    <path d={`M${-w / 2},${-h * 0.72} H${w / 2} V${-h * 0.3} H${-w / 2} Z`} fill={band} />
    <text y={-h * 0.44} textAnchor="middle" style={{ fontFamily: SANS, fontWeight: 800, fontSize: w * 0.27 }} fill={col}>{label}</text>
    <path d={`M${-w / 2 + 9},${-h + 14} V-8`} stroke="#fff" strokeWidth={5} opacity={0.4} strokeLinecap="round" />
  </g>
);
const Packet: React.FC<{ x: number; y: number; col: string; dot: string; w?: number; h?: number }> = ({ x, y, col, dot, w = 60, h = 84 }) => (
  <g transform={`translate(${x},${y})`}>
    <path d={`M${-w / 2 + 2},0 C${-w / 2 - 4},${-h * 0.4} ${-w / 2},${-h * 0.8} ${-w / 2 + 4},${-h} L${w / 2 - 4},${-h} C${w / 2},${-h * 0.8} ${w / 2 + 4},${-h * 0.4} ${w / 2 - 2},0 Z`} fill={col} stroke="rgba(0,0,0,0.3)" strokeWidth={2} />
    <circle cy={-h * 0.46} r={w * 0.27} fill={dot} />
    <path d={`M${-w / 2 + 4},${-h + 9} H${w / 2 - 4}`} stroke="#fff" strokeWidth={3} opacity={0.55} strokeDasharray="5 3" />
  </g>
);
export const Sack: React.FC<{ x: number; y: number; s?: number; fill: string; label: string }> = ({ x, y, s = 1, fill, label }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <path d="M-74,0 C-92,-46 -88,-104 -66,-138 L66,-138 C88,-104 92,-46 74,0 C40,10 -40,10 -74,0 Z" fill="#D9BF93" stroke="#94754A" strokeWidth={3} />
    <path d="M-66,-138 C-40,-172 40,-172 66,-138 C40,-122 -40,-122 -66,-138 Z" fill={fill} stroke="#94754A" strokeWidth={2} />
    <path d="M-76,-136 C-50,-114 50,-114 76,-136 L72,-118 C46,-98 -46,-98 -72,-118 Z" fill="#EAD5AE" stroke="#94754A" strokeWidth={2.4} />
    <text y={-46} textAnchor="middle" style={{ fontFamily: DEV, fontWeight: 800, fontSize: 40 }} fill="#7A4E22">{label}</text>
  </g>
);
/** brass balance on the counter, base at (x,y); it sways a little */
export const Balance: React.FC<{ x: number; y: number; t: number; s?: number }> = ({ x, y, t, s = 1 }) => {
  const a = 3.2 * Math.sin(t * 1.5);
  const pan = (q: 1 | -1) => (
    <g transform={`translate(${q * 74},-150) rotate(${-a})`}>
      <path d="M0,0 L-30,62 M0,0 L30,62" stroke="#A9741A" strokeWidth={2.4} />
      <path d="M-36,62 C-28,84 28,84 36,62 Z" fill="url(#brs)" stroke="#8A5C10" strokeWidth={2.4} />
      {q === 1 ? <path d="M-14,62 V46 C-14,42 14,42 14,46 V62 Z" fill="#6B7280" stroke="#374151" strokeWidth={2} /> : <path d="M-24,62 C-14,40 14,40 24,62 Z" fill="#E9A23B" stroke="#B5751B" strokeWidth={2} />}
    </g>
  );
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <defs><linearGradient id="brs" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FFE9A8" /><stop offset="0.5" stopColor="#D99B26" /><stop offset="1" stopColor="#8F5E12" /></linearGradient></defs>
      <path d="M-40,0 C-36,-16 36,-16 40,0 C24,6 -24,6 -40,0 Z" fill="url(#brs)" stroke="#8A5C10" strokeWidth={2.4} />
      <path d="M-5,-10 L-4,-150 H4 L5,-10 Z" fill="url(#brs)" stroke="#8A5C10" strokeWidth={2} />
      <g transform={`translate(0,-150) rotate(${a}) translate(0,150)`}>
        <path d="M-78,-153 C-40,-162 40,-162 78,-153 L78,-147 C40,-154 -40,-154 -78,-147 Z" fill="url(#brs)" stroke="#8A5C10" strokeWidth={2} />
        {pan(-1)}
        {pan(1)}
      </g>
      <circle cy={-155} r={10} fill="#FFE9A8" stroke="#8A5C10" strokeWidth={2.4} />
    </g>
  );
};
/** strip of small packets hanging from the shop front (blurred, closest to the lens) */
export const Sachets: React.FC<{ x: number; y: number; t: number; n?: number; s?: number; ph?: number; blur?: number }> = ({ x, y, t, n = 5, s = 1, ph = 0, blur = 6 }) => (
  <svg width={2} height={2} style={{ position: "absolute", left: x, top: y, overflow: "visible", filter: `blur(${blur}px)` }}>
    <g transform={`scale(${s}) rotate(${2.4 * Math.sin(t * 1.1 + ph)})`}>
      {Array.from({ length: n }).map((_, i) => (
        <g key={i} transform={`translate(${2 * Math.sin(t * 1.1 + ph + i * 0.5)},${i * 84})`}>
          <path d="M-34,4 H34 L31,76 H-31 Z" fill={["#D8434A", "#3A8F6E", "#E9A23B", "#3B6FD0", "#A8568F"][(i + Math.round(ph)) % 5]} stroke="rgba(0,0,0,0.25)" strokeWidth={2} />
          <circle cy={40} r={18} fill="#FFF4D6" />
          <path d="M-32,12 H32" stroke="#fff" strokeWidth={4} opacity={0.6} />
        </g>
      ))}
    </g>
  </svg>
);
export const Lamp: React.FC<{ x: number; y: number; t: number; dim?: number }> = ({ x, y, t, dim = 0 }) => {
  const a = 1.3 * Math.sin(t * 0.9);
  const fl = (0.92 + 0.05 * Math.sin(t * 7) * Math.sin(t * 2.3)) * (1 - 0.5 * dim);
  return (
    <>
      <div style={{ position: "absolute", left: x - 330, top: y - 270, width: 660, height: 660, borderRadius: "50%", background: "radial-gradient(circle, rgba(255,214,130,0.62), rgba(255,223,158,0.22) 38%, rgba(255,223,158,0) 68%)", opacity: fl }} />
      <svg width={2} height={2} style={{ position: "absolute", left: x, top: y - 170, overflow: "visible" }}>
        <g transform={`rotate(${a})`}>
          <path d="M0,-60 V116" stroke="#3A2A1C" strokeWidth={4} />
          <path d="M-14,120 C-60,128 -66,160 -68,170 H68 C66,160 60,128 14,120 Z" fill="#B8292F" stroke="#7A1319" strokeWidth={3} />
          <path d="M-9,108 H9 V124 H-9 Z" fill="#6B5A3A" />
          <path d="M-20,170 C-24,196 -10,208 0,208 C10,208 24,196 20,170 Z" fill="#FFE9B0" stroke="#FFF8E0" strokeWidth={2} />
          <path d="M-56,162 C-52,142 -34,134 -18,130" stroke="#F09A9A" strokeWidth={4} fill="none" strokeLinecap="round" />
        </g>
      </svg>
    </>
  );
};

/* ===================================================================== THE SET */
const COLS = ["#E9A23B", "#C9542F", "#7FA650", "#D9B36A", "#8C3B2E", "#EBD9A7", "#5E8F4A", "#B5651D"];
const LIDS = ["#B8292F", "#2F6E8F", "#3A8F6E", "#C98A2E"];
const Shelf: React.FC<{ y: number; row: number }> = ({ y, row }) => (
  <g>
    {Array.from({ length: 13 }).map((_, i) => {
      const x = 26 + i * 88 + (row % 2) * 22;
      const k = (i * 5 + row * 3) % 8;
      if (row === 0 && x > 800) return null; // the calendar hangs here
      if ((i + row) % 4 === 1) return <Tin key={i} x={x} y={y} col={["#C9542F", "#2F6E8F", "#3A8F6E", "#B8292F"][k % 4]} band="#FFF4D6" label={["DAL", "TEL", "CHAI", "GHEE"][k % 4]} w={76} h={104 + (k % 3) * 6} />;
      if ((i + row) % 4 === 3) return <Packet key={i} x={x} y={y} col={["#E9A23B", "#D8434A", "#5B8BD9", "#7FA650"][k % 4]} dot="#FFF4D6" w={62} h={88 + (k % 2) * 10} />;
      return <Jar key={i} x={x} y={y} fill={COLS[k]} dots={k % 2 ? COLS[(k + 3) % 8] : undefined} lid={LIDS[k % 4]} h={100 + (k % 3) * 8} />;
    })}
    <path d={`M-140,${y} H1220 V${y + 20} H-140 Z`} fill="#A9713F" />
    <path d={`M-140,${y + 2} H1220`} stroke="#D7A56C" strokeWidth={4} />
    <path d={`M-140,${y + 20} H1220 V${y + 44} H-140 Z`} fill="rgba(90,55,20,0.20)" />
  </g>
);
/** wall, shelves, calendar (behind Uncle) */
export const ShopBack: React.FC = () => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
    <defs><linearGradient id="wal" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FFF6DF" /><stop offset="0.5" stopColor="#F6E9CB" /><stop offset="1" stopColor="#E3CDA2" /></linearGradient></defs>
    <path d="M-140,300 H1220 V1600 H-140 Z" fill="url(#wal)" />
    {[652, 826, 1000, 1174].map((y, i) => <Shelf key={y} y={y} row={i} />)}
    {[-40, 388, 1130].map((x) => <path key={x} d={`M${x - 9},420 H${x + 9} V1200 H${x - 9} Z`} fill="#8F5C31" />)}
    {/* wall calendar */}
    <g transform="translate(936,520) rotate(-1.5)">
      <path d="M0,-34 L-20,-14 M0,-34 L20,-14" stroke="#6B4423" strokeWidth={3} />
      <path d="M-74,-16 H74 V122 H-74 Z" fill="#FFFDF6" stroke="#C8B48A" strokeWidth={3} />
      <path d="M-74,-16 H74 V20 H-74 Z" fill="#D8434A" />
      <text y={12} textAnchor="middle" style={{ fontFamily: SANS, fontWeight: 800, fontSize: 25 }} fill="#fff">MONTH 1</text>
      {Array.from({ length: 21 }).map((_, i) => <circle key={i} cx={-54 + (i % 7) * 18} cy={42 + Math.floor(i / 7) * 27} r={i === 0 ? 8 : 5} fill={i === 0 ? "#2DB38A" : "#C9BFA5"} />)}
    </g>
  </svg>
);
export const TOP = 1150; // back edge of the counter top
export const EDGE = 1244; // front edge
export const BASE = 1396; // where the counter meets the floor
export const Counter: React.FC<{ t: number; stock?: boolean }> = ({ t, stock = true }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
    <defs>
      <linearGradient id="ctp" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#B9764A" /><stop offset="1" stopColor="#D39A66" /></linearGradient>
      <linearGradient id="cfr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#854D2B" /><stop offset="1" stopColor="#5E3218" /></linearGradient>
    </defs>
    <path d={`M-140,${TOP} H1220 V${EDGE} H-140 Z`} fill="url(#ctp)" />
    {[20, 42, 68].map((d, i) => <path key={d} d={`M-140,${TOP + d} C200,${TOP + d + 5 - i * 4} 700,${TOP + d - 6 + i * 3} 1220,${TOP + d + 2}`} stroke="#9A5E36" strokeWidth={2.4} fill="none" opacity={0.45} />)}
    <path d={`M-140,${TOP + 3} H1220`} stroke="#EDBE8E" strokeWidth={4} opacity={0.8} />
    <path d={`M-140,${EDGE} H1220 V${EDGE + 26} H-140 Z`} fill="#9C5F38" />
    <path d={`M-140,${EDGE + 3} H1220`} stroke="#F0C595" strokeWidth={5} opacity={0.75} />
    <path d={`M-140,${BASE} H1220 V2200 H-140 Z`} fill="#D8BD92" />
    {[1420, 1470, 1545, 1660, 1830].map((y) => <path key={y} d={`M-140,${y} H1220`} stroke="#B99A6A" strokeWidth={3} opacity={0.6} />)}
    {[-7, -6, -5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6, 7].map((i) => <path key={i} d={`M${540 + i * 120},${BASE} L${540 + i * 300},2200`} stroke="#B99A6A" strokeWidth={3} opacity={0.6} />)}
    <path d={`M-140,${BASE} H1220 V${BASE + 20} H-140 Z`} fill="rgba(60,30,8,0.3)" />
    <path d={`M-140,${EDGE + 26} H1220 V${BASE} H-140 Z`} fill="url(#cfr)" />
    {[-60, 170, 400, 630, 860].map((x) => <path key={x} d={`M${x + 14},${EDGE + 48} H${x + 206} V${BASE - 26} H${x + 14} Z`} fill="rgba(255,205,150,0.08)" stroke="#4A2612" strokeWidth={4} />)}
    <path d={`M-140,${BASE - 14} H1220 V${BASE} H-140 Z`} fill="#46240F" />
    <path d={`M-140,${EDGE + 26} H1220 V${EDGE + 48} H-140 Z`} fill="rgba(30,12,4,0.28)" />
    {stock && (
      <g>
        <ellipse cx={918} cy={TOP + 40} rx={96} ry={11} fill="rgba(40,18,6,0.35)" />
        <Balance x={918} y={TOP + 40} t={t} s={1.08} />
      </g>
    )}
  </svg>
);
/** candy jar, very close to the lens */
export const LensJar: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <svg width={2} height={2} style={{ position: "absolute", left: x, top: y, overflow: "visible", filter: "blur(6px)" }}>
    <g transform={`scale(${s})`}><Jar x={0} y={0} w={190} h={250} fill="rgba(233,162,59,0.75)" dots="#D8434A" lid="#3A8F6E" /></g>
  </svg>
);
/** brown paper bag of groceries taken on credit, hangs from the hand (origin = hand) */
export const Bag: React.FC = () => (
  <g>
    <path d="M-15,16 C-15,-4 15,-4 15,16" fill="none" stroke="#7A5530" strokeWidth={4} />
    <path d="M10,18 C14,2 24,-4 30,2 C26,10 22,14 18,22 Z M-4,18 C-8,0 0,-8 6,-6 C8,4 6,12 4,20 Z" fill="#5FA35A" stroke="#3B733A" strokeWidth={1.6} />
    <path d="M-34,16 H34 L31,84 H-31 Z" fill="#C99A63" stroke="#8A6236" strokeWidth={2.6} strokeLinejoin="round" />
    <path d="M-34,16 L-24,26 L-12,16 L0,26 L12,16 L24,26 L34,16" fill="none" stroke="#8A6236" strokeWidth={2} />
    <path d="M-22,34 L-20,74" stroke="#E5BE8B" strokeWidth={4} opacity={0.7} strokeLinecap="round" />
  </g>
);
/** small folded cash note (stylised, no real-currency artwork), centre at (0,0) */
export const Cash: React.FC<{ n?: number; label?: string }> = ({ n = 1, label = "₹500" }) => (
  <g>
    {Array.from({ length: n }).map((_, i) => (
      <g key={i} transform={`translate(${(n - 1 - i) * -4},${(n - 1 - i) * 5}) rotate(${(n - 1 - i) * -5})`}>
        <path d="M-44,-22 H44 C47,-22 48,-20 48,-18 V18 C48,21 47,22 44,22 H-44 C-47,22 -48,21 -48,18 V-18 C-48,-20 -47,-22 -44,-22 Z" fill="#CFE6CF" stroke="#4E8A63" strokeWidth={2.4} />
        <circle r={15} fill="#E8F5E4" stroke="#7FB58D" strokeWidth={2} />
        {i === n - 1 && <text y={9} textAnchor="middle" style={{ fontFamily: BEB, fontSize: 28 }} fill="#1F6B45">{label}</text>}
      </g>
    ))}
  </g>
);
export const flat = (u: number) => lerp(1, 0.34, u); // the diary lying on the counter is seen at a low angle
export const INKRED = C.crimson;
