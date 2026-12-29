import React from "react";
import { BEB, SANS } from "../storykit/kit";

/*
 * The set for "Office Cab Bhaiya": the company cab (side view, rear door swings on a real hinge), the IT park,
 * the cab interior seen from the windscreen, and the monsoon street. Everything is a function of t, no randomness.
 */
type Pt = [number, number];
const RAD = Math.PI / 180;
const cl = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const h = (n: number) => {
  const v = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return v - Math.floor(v);
};
export const Frame: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, overflow: "visible", ...style }}>
    {children}
  </svg>
);

/* ===================================================================== THE CAB, SIDE VIEW (faces right, ground at y 0) */
const OX = 560;
const OY = 520;
export const HINGE = -8;
const BODY =
  "M-508,-84 C-526,-120 -528,-200 -512,-258 C-500,-286 -470,-296 -440,-300 L-346,-306 C-312,-372 -268,-440 -196,-460 C-120,-476 70,-478 140,-458 C206,-434 262,-366 306,-304 C390,-296 468,-276 502,-236 C524,-204 528,-130 514,-84 C508,-72 470,-66 424,-66 A109,109 0 0 0 206,-66 L-206,-66 A109,109 0 0 0 -424,-66 C-470,-66 -498,-70 -508,-84 Z";
const WINDOW = "M14,-440 C70,-445 108,-442 136,-432 C182,-408 224,-360 252,-312 L14,-312 Z";
const QUARTER = "M-268,-312 L-300,-312 C-284,-344 -262,-378 -238,-404 L-228,-392 C-244,-368 -258,-340 -268,-312 Z";
const DOOR: Pt[] = [[-8, -452], [-60, -455], [-110, -455], [-160, -450], [-192, -442], [-212, -420], [-234, -390], [-256, -350], [-270, -312], [-272, -280], [-268, -250], [-258, -214], [-240, -184], [-222, -154], [-210, -118], [-204, -74], [-8, -74]];
const GLASS: Pt[] = [[-26, -438], [-70, -441], [-120, -440], [-164, -434], [-184, -426], [-204, -402], [-226, -366], [-244, -332], [-250, -314], [-26, -314]];
/** a point of the rear door after it has swung open by `a` degrees (perspective included), in cab coordinates */
export const doorPoint = (x: number, y: number, a: number, out = 0): Pt => {
  const u = HINGE - x;
  const X = HINGE - u * Math.cos(a * RAD) + out * Math.sin(a * RAD);
  const z = u * Math.sin(a * RAD) + out * Math.cos(a * RAD);
  const k = 1 + z / 1500;
  return [-45 + (X + 45) * k, -380 + (y + 380) * k];
};
export const HANDLE: Pt = [-232, -268];
const poly = (pts: Pt[], a: number, out = 0) => `M${pts.map(([x, y]) => doorPoint(x, y, a, out).map((v) => v.toFixed(2)).join(",")).join(" L")} Z`;

const Wheel: React.FC<{ x: number; rot: number }> = ({ x, rot }) => (
  <g transform={`translate(${x},-82)`}>
    <circle r={82} fill="#15181F" />
    <circle r={74} fill="none" stroke="#2C313C" strokeWidth={5} />
    <circle r={55} fill="#C9D2DE" stroke="#7F8A9C" strokeWidth={3} />
    <g transform={`rotate(${rot})`}>
      {[0, 72, 144, 216, 288].map((a) => (
        <path key={a} d="M-9,-8 C-8,-30 -14,-44 -17,-51 C-6,-54 6,-54 17,-51 C14,-44 8,-30 9,-8 Z" transform={`rotate(${a})`} fill="#EEF2F7" stroke="#8D98AA" strokeWidth={2} />
      ))}
    </g>
    <circle r={13} fill="#9AA6B8" stroke="#6C7789" strokeWidth={2} />
  </g>
);

export const CabSide: React.FC<{
  x: number;
  y: number;
  s: number;
  id: string;
  /** rear door angle in degrees */
  door?: number;
  rot?: number;
  bob?: number;
  /** body pitch in degrees (squats back when it accelerates) */
  pitch?: number;
  /** drawn in the driver's window; its origin (0,0) is the ground point of the cab */
  driver?: (ox: number, oy: number) => React.ReactNode;
  /** 0..1 lamps on */
  lamps?: number;
  sheen?: number;
  sticker?: boolean;
}> = ({ x, y, s, id, door = 0, rot = 0, bob = 0, pitch = 0, driver, lamps = 0, sheen = -1, sticker = true }) => {
  const box: React.CSSProperties = { position: "absolute", left: 0, top: 0, overflow: "visible" };
  const vb = `${-OX} ${-OY} 1120 560`;
  const body: React.CSSProperties = { position: "absolute", inset: 0, transform: `translateY(${bob}px) rotate(${pitch}deg)`, transformOrigin: `${OX}px ${OY - 90}px` };
  const hd = doorPoint(HANDLE[0], HANDLE[1], door, 9);
  const hd2 = doorPoint(HANDLE[0] + 46, HANDLE[1], door, 9);
  return (
    <div style={{ position: "absolute", left: x - OX, top: y - OY, width: 1120, height: 560, transform: `scale(${s})`, transformOrigin: `${OX}px ${OY}px` }}>
      <svg width={1120} height={560} viewBox={vb} style={box}>
        <defs>
          <radialGradient id={`${id}sh`}><stop offset="0" stopColor="#0B1222" stopOpacity="0.55" /><stop offset="0.7" stopColor="#0B1222" stopOpacity="0.32" /><stop offset="1" stopColor="#0B1222" stopOpacity="0" /></radialGradient>
        </defs>
        <ellipse cx={0} cy={2} rx={560} ry={30} fill={`url(#${id}sh)`} />
      </svg>
      <div style={body}>
        {/* what you see through the glass */}
        <svg width={1120} height={560} viewBox={vb} style={box}>
          <path d="M-425,-68 A110,110 0 0 1 -205,-68 Z M205,-68 A110,110 0 0 1 425,-68 Z" fill="#141923" />
          <path d="M-330,-304 C-300,-366 -260,-438 -190,-454 C-110,-468 70,-470 136,-452 C200,-428 252,-364 292,-304 L292,-70 L-330,-70 Z" fill="#2A3445" />
          <path d="M-300,-316 C-280,-360 -250,-410 -214,-428 L150,-430 C190,-404 226,-356 250,-316 Z" fill="#7FA3C9" opacity={0.55} />
          <path d="M-198,-290 C-206,-350 -196,-384 -168,-388 C-138,-390 -128,-360 -130,-290 Z" fill="#C9A47B" stroke="#8F6A45" strokeWidth={3} />
          <path d="M-196,-400 C-196,-424 -140,-424 -138,-400 C-138,-384 -196,-384 -196,-400 Z" fill="#D9B68E" stroke="#8F6A45" strokeWidth={3} />
          <path d="M18,-290 C10,-350 20,-388 46,-392 C74,-394 84,-360 82,-290 Z" fill="#C9A47B" stroke="#8F6A45" strokeWidth={3} />
        </svg>
        {driver && (
          <div style={{ position: "absolute", inset: 0, clipPath: `path("${shift(WINDOW)}")` }}>{driver(OX, OY)}</div>
        )}
        <svg width={1120} height={560} viewBox={vb} style={box}>
          <defs>
            <linearGradient id={`${id}bd`} x1="0" y1="0" x2="0.15" y2="1"><stop offset="0" stopColor="#FFFFFF" /><stop offset="0.55" stopColor="#F2F6FB" /><stop offset="1" stopColor="#C3CFDE" /></linearGradient>
            <linearGradient id={`${id}dr`} x1="0" y1="0" x2="1" y2="0.2"><stop offset="0" stopColor="#FFFFFF" /><stop offset="1" stopColor={door > 1 ? "#D3DDEA" : "#F3F7FB"} /></linearGradient>
            <linearGradient id={`${id}gl`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#DCEBFB" stopOpacity="0.92" /><stop offset="0.5" stopColor="#8FB2D6" stopOpacity="0.72" /><stop offset="1" stopColor="#5C7EA6" stopOpacity="0.8" /></linearGradient>
            <clipPath id={`${id}cb`}><path d={BODY} /></clipPath>
            <clipPath id={`${id}cd`}><path d={poly(DOOR, 0)} /></clipPath>
          </defs>
          {/* body with the driver's window and the rear quarter glass cut out */}
          <path d={`${BODY} ${WINDOW} ${QUARTER} ${poly(DOOR, 0)}`} fillRule="evenodd" fill={`url(#${id}bd)`} stroke="#94A3B8" strokeWidth={3} strokeLinejoin="round" />
          <path d={QUARTER} fill={`url(#${id}gl)`} />
          {/* the doorway: seat, floor and sill, seen when the door is open */}
          <g clipPath={`url(#${id}cd)`}>
            <path d="M-290,-460 H0 V-60 H-290 Z" fill={door > 0.5 ? "#3A4558" : "none"} />
            {door > 0.5 && (
              <>
                <path d="M-290,-460 H0 V-318 H-290 Z" fill="#B9D3EE" opacity={0.75} />
                <path d="M-262,-150 C-268,-260 -262,-372 -232,-386 C-196,-398 -178,-360 -172,-250 L-168,-190 L-22,-184 C-10,-182 -8,-150 -14,-136 L-20,-96 L-250,-96 Z" fill="#C9A47B" stroke="#8F6A45" strokeWidth={3} />
                <path d="M-248,-346 C-232,-352 -206,-352 -194,-340 M-252,-290 C-232,-298 -200,-298 -184,-286 M-150,-187 V-100 M-86,-185 V-100" fill="none" stroke="#A47F58" strokeWidth={3} />
                <path d="M-290,-96 H0 V-60 H-290 Z" fill="#1B2230" />
              </>
            )}
          </g>
          <g fill="none" strokeLinecap="round">
            {/* seams, shoulder line, sill */}
            <path d="M6,-450 L4,-300 C2,-220 2,-140 4,-74 M256,-306 C262,-250 258,-190 236,-160" stroke="#9FB0C5" strokeWidth={2.6} />
            <path d="M-500,-246 C-300,-262 100,-266 496,-240" stroke="#FFFFFF" strokeWidth={5} opacity={0.9} />
            <path d="M-500,-236 C-300,-252 100,-256 496,-230" stroke="#B6C3D4" strokeWidth={3} />
            <path d="M-204,-82 L204,-82" stroke="#8291A7" strokeWidth={7} />
            <path d="M36,-268 L84,-268" stroke="#8796AB" strokeWidth={13} />
            <path d="M38,-271 L82,-271" stroke="#EAF1F8" strokeWidth={5} />
          </g>
          {/* lamps, bumper, mirror, plate edge */}
          <path d="M-514,-256 C-506,-280 -480,-290 -452,-292 L-448,-248 L-516,-238 Z" fill="#E03B3B" stroke="#8F1D1D" strokeWidth={2.4} />
          <path d="M-505,-256 L-460,-264" stroke="#FFB4A8" strokeWidth={5} strokeLinecap="round" />
          <path d="M452,-284 C480,-276 500,-258 508,-232 L446,-242 Z" fill="#F4F9FF" stroke="#7F8EA4" strokeWidth={2.4} />
          <path d="M-520,-140 L-470,-140 M470,-130 L524,-130" stroke="#8D9BB0" strokeWidth={7} strokeLinecap="round" />
          <path d="M-519,-196 L-490,-200 L-490,-166 L-520,-164 Z" fill="#F5C518" stroke="#A8830A" strokeWidth={2} />
          <path d="M232,-318 C230,-346 246,-352 270,-346 C284,-342 284,-320 272,-316 Z" fill="#E6EDF5" stroke="#8291A7" strokeWidth={2.6} />
          <path d={WINDOW} fill="none" stroke="#64748B" strokeWidth={5} strokeLinejoin="round" />
          {sticker && (
            <g transform="translate(112,-182)">
              <path d="M-98,-32 H98 C108,-32 112,-28 112,-18 V18 C112,28 108,32 98,32 H-98 C-108,32 -112,28 -112,18 V-18 C-112,-28 -108,-32 -98,-32 Z" fill="#1D4ED8" stroke="#143B9E" strokeWidth={3} />
              <path d="M-100,-24 H100" stroke="#7EA6FF" strokeWidth={3} strokeLinecap="round" opacity={0.7} />
              <text y={16} textAnchor="middle" style={{ fontFamily: BEB, fontSize: 47, letterSpacing: "0.04em" }} fill="#FFFFFF">COMPANY CAB</text>
            </g>
          )}
          {sheen > -0.5 && <g clipPath={`url(#${id}cb)`}><path d={`M${-700 + 1400 * sheen},-500 l110,0 l-160,480 l-110,0 Z`} fill="#fff" opacity={0.42} /></g>}
          {lamps > 0 && (
            <g opacity={lamps}>
              <ellipse cx={-500} cy={-262} rx={90} ry={66} fill="#EF4444" opacity={0.35} style={{ filter: "blur(16px)" }} />
              <ellipse cx={560} cy={-250} rx={130} ry={60} fill="#FFF3C9" opacity={0.4} style={{ filter: "blur(18px)" }} />
            </g>
          )}
          {/* the rear door */}
          <g strokeLinejoin="round">
            <path d={poly(DOOR, door)} fill={door > 0.5 ? "#93A3B8" : "none"} stroke="#6F7F95" strokeWidth={3} />
            <path d={`${poly(DOOR, door, 7)} ${poly(GLASS, door, 7)}`} fillRule="evenodd" fill={`url(#${id}dr)`} stroke="#94A3B8" strokeWidth={2.6} />
            <path d={poly(GLASS, door, 6)} fill={`url(#${id}gl)`} stroke="#64748B" strokeWidth={4} />
            <path d={poly([[-226, -330], [-150, -432], [-116, -432], [-200, -322]], door, 7)} fill="#fff" opacity={0.35} />
            <path d={`M${doorPoint(-262, -240, door, 8).join(",")} L${doorPoint(-12, -250, door, 8).join(",")}`} stroke="#B6C3D4" strokeWidth={3} />
            <path d={`M${hd.join(",")} L${hd2.join(",")}`} stroke="#6E7C91" strokeWidth={16} strokeLinecap="round" />
            <path d={`M${hd[0]},${hd[1] - 3} L${hd2[0]},${hd2[1] - 3}`} stroke="#F4F8FC" strokeWidth={6} strokeLinecap="round" />
          </g>
        </svg>
      </div>
      <svg width={1120} height={560} viewBox={vb} style={box}>
        <Wheel x={-315} rot={rot} />
        <Wheel x={315} rot={rot + 20} />
      </svg>
    </div>
  );
};
/** move an absolute "M L C Z" path into the cab's pixel box */
function shift(d: string) {
  return d.replace(/(-?[\d.]+),(-?[\d.]+)/g, (_, a, b) => `${+a + OX},${+b + OY}`);
}

/* ===================================================================== IT PARK, MORNING */
const Tower: React.FC<{ x: number; w: number; top: number; bot: number; id: string; tone?: number; dark?: boolean; lit?: number }> = ({ x, w, top, bot, id, tone = 0, dark, lit = 0 }) => {
  const cols = Math.max(3, Math.round(w / 44));
  const rows = Math.floor((bot - top - 40) / 46);
  const cw = (w - 28) / cols;
  return (
    <g>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={dark ? "#26334B" : tone ? "#D9E4F2" : "#E4ECF6"} />
          <stop offset="1" stopColor={dark ? "#162036" : tone ? "#AEBFD6" : "#C3D0E2"} />
        </linearGradient>
      </defs>
      <path d={`M${x},${bot} V${top + 14} C${x},${top + 4} ${x + 4},${top} ${x + 14},${top} H${x + w - 14} C${x + w - 4},${top} ${x + w},${top + 4} ${x + w},${top + 14} V${bot} Z`} fill={`url(#${id})`} stroke={dark ? "#0F172A" : "#9FB2CC"} strokeWidth={2} />
      {Array.from({ length: rows * cols }).map((_, i) => {
        const c = i % cols;
        const r = Math.floor(i / cols);
        const on = h(i * 3.7 + x) < lit;
        return <path key={i} d={`M${x + 14 + c * cw + 4},${top + 26 + r * 46} h${cw - 8} v30 h${-(cw - 8)} Z`} fill={dark ? (on ? "#F5C97A" : "#0F1930") : (c + r) % 3 === 0 ? "#F6FAFF" : "#9DBBE0"} opacity={dark ? (on ? 0.75 : 0.8) : 0.85} />;
      })}
    </g>
  );
};
const Tree: React.FC<{ x: number; y: number; s: number; t: number; dark?: boolean }> = ({ x, y, s, t, dark }) => {
  const [a, b, c] = dark ? ["#16283A", "#1C3346", "#101E2D"] : ["#5E9C6A", "#7DB886", "#3F7A4D"];
  const r = 1.6 * Math.sin(t * 0.9 + x);
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <path d="M-9,0 C-6,-60 -7,-100 -5,-140 L5,-140 C7,-100 6,-60 9,0 Z" fill={dark ? "#0C1522" : "#8A6547"} />
      <g transform={`rotate(${r} 0 -130)`}>
        <path d="M-78,-140 C-96,-190 -62,-232 -30,-228 C-18,-262 36,-262 46,-226 C84,-226 98,-180 74,-146 C50,-112 -52,-110 -78,-140 Z" fill={c} />
        <path d="M-66,-158 C-78,-196 -46,-226 -22,-216 C-10,-246 32,-242 38,-212 C66,-210 74,-176 56,-154 C28,-134 -42,-134 -66,-158 Z" fill={a} />
        <path d="M-46,-184 C-46,-206 -22,-214 -8,-202 C4,-222 26,-216 28,-198" fill="none" stroke={b} strokeWidth={8} strokeLinecap="round" />
      </g>
    </g>
  );
};
export const ITPark: React.FC<{ t: number; cam: number }> = ({ t, cam }) => (
  <Frame>
    <defs>
      <linearGradient id="sky" x1="0" y1="380" x2="0" y2="1260" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#BFD8FA" /><stop offset="0.6" stopColor="#E5EFFB" /><stop offset="1" stopColor="#FFEBC9" /></linearGradient>
      <linearGradient id="road" x1="0" y1="1240" x2="0" y2="1470" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#A7B2C3" /><stop offset="1" stopColor="#8995A9" /></linearGradient>
      <radialGradient id="sun"><stop offset="0" stopColor="#FFF3D2" /><stop offset="0.35" stopColor="#FFE8C2" stopOpacity="0.75" /><stop offset="1" stopColor="#FFE8C2" stopOpacity="0" /></radialGradient>
      <clipPath id="tw2"><path d="M556,440 H766 V1140 H556 Z" /></clipPath>
    </defs>
    <path d="M-200,300 H1280 V1300 H-200 Z" fill="url(#sky)" />
    <circle cx={150} cy={520} r={420} fill="url(#sun)" />
    <g transform={`translate(${-cam * 0.25},0)`} opacity={0.62}>
      <Tower x={-60} w={190} top={640} bot={1180} id="ta" tone={1} />
      <Tower x={330} w={170} top={560} bot={1180} id="tb" tone={1} />
      <Tower x={820} w={210} top={600} bot={1180} id="tc" tone={1} />
    </g>
    <g transform={`translate(${-cam * 0.45},0)`}>
      <Tower x={130} w={214} top={520} bot={1180} id="td" />
      <Tower x={556} w={210} top={450} bot={1180} id="te" />
      <Tower x={940} w={230} top={540} bot={1180} id="tf" />
      {/* one slow glint on the glass */}
      <g clipPath="url(#tw2)"><path d={`M${380 + ((t * 70) % 620)},420 l70,0 l-240,760 l-70,0 Z`} fill="#fff" opacity={0.42} /></g>
      <path d="M160,560 H314 V604 H160 Z" fill="#1D4ED8" /><text x={237} y={594} textAnchor="middle" style={{ fontFamily: SANS, fontWeight: 800, fontSize: 27 }} fill="#fff">IT PARK</text>
    </g>
    <g transform={`translate(${-cam * 0.7},0)`}>
      <path d="M-200,1150 C0,1138 300,1146 540,1140 C800,1134 1000,1146 1280,1138 V1262 H-200 Z" fill="#8FBF8E" />
      <Tree x={60} y={1200} s={1.15} t={t} />
      <Tree x={470} y={1190} s={0.95} t={t + 2} />
      <Tree x={820} y={1192} s={0.9} t={t + 4} />
      <Tree x={1030} y={1205} s={1.2} t={t + 1} />
    </g>
    <g transform={`translate(${-cam},0)`}>
      <path d="M-200,1236 H1280 V1262 H-200 Z" fill="#DCE3EC" stroke="#AEB9C9" strokeWidth={2} />
      {Array.from({ length: 13 }).map((_, i) => <path key={i} d={`M${-180 + i * 116},1238 h58 v22 h-58 Z`} fill="#F5C518" opacity={0.85} />)}
      <path d="M-200,1262 H1280 V1500 H-200 Z" fill="url(#road)" />
      {/* leaf shadows drifting on the ground */}
      {Array.from({ length: 9 }).map((_, i) => <ellipse key={i} cx={60 + i * 128 + 10 * Math.sin(t * 0.8 + i)} cy={1300 + ((i * 47) % 120)} rx={64} ry={12} fill="#6E7B90" opacity={0.25} />)}
    </g>
  </Frame>
);

/* ===================================================================== INSIDE THE CAB (camera at the windscreen, looking back) */
/** rear window, side windows, rear bench: everything behind the passenger */
export const CabinBack: React.FC<{ t: number }> = ({ t }) => {
  const run = (sp: number, n: number, i: number) => ((t * sp + i / n) % 1 + 1) % 1;
  return (
    <Frame>
      <defs>
        <linearGradient id="cbs" x1="0" y1="560" x2="0" y2="960" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#CDE2FB" /><stop offset="1" stopColor="#FFF0D4" /></linearGradient>
        <linearGradient id="tan" x1="0" y1="0" x2="0.3" y2="1"><stop offset="0" stopColor="#DDBB93" /><stop offset="0.5" stopColor="#C9A47B" /><stop offset="1" stopColor="#A07A52" /></linearGradient>
        <linearGradient id="roof" x1="0" y1="380" x2="0" y2="640" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#F4EDE0" /><stop offset="1" stopColor="#D9CDB9" /></linearGradient>
        <clipPath id="rw"><path d="M300,640 C420,622 760,622 880,640 C908,700 926,780 934,850 L246,850 C254,780 272,700 300,640 Z" /></clipPath>
        <clipPath id="lw"><path d="M-40,600 C40,602 120,614 176,640 C182,740 172,860 158,960 C90,980 20,990 -40,992 Z" /></clipPath>
        <clipPath id="rrw"><path d="M1120,600 C1040,602 976,614 944,640 C952,740 966,860 984,960 C1040,980 1080,990 1120,992 Z" /></clipPath>
      </defs>
      <path d="M-60,380 H1140 V1480 H-60 Z" fill="#CFC2AC" />
      {/* the avenue falling away behind us */}
      <g clipPath="url(#rw)">
        <path d="M200,600 H980 V860 H200 Z" fill="url(#cbs)" />
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const u = run(0.16, 6, i);
          const k = 1.5 * (1 - u) ** 1.7 + 0.12;
          return [-1, 1].map((s) => (
            <path key={`${i}${s}`} d={`M${590 + s * 330 * k - 60 * k},${770} v${-240 * k} h${120 * k} v${240 * k} Z`} fill={i % 2 ? "#C6D4E8" : "#AFC4DF"} opacity={Math.min(1, u * 5) * Math.min(1, (1 - u) * 5)} />
          ));
        })}
        <path d="M200,768 H980 V870 H200 Z" fill="#9CCB9B" />
        <path d="M570,768 H610 L800,870 H380 Z" fill="#97A3B6" />
        {[0, 1, 2, 3].map((i) => {
          const u = run(0.9, 4, i);
          const k = (1 - u) ** 2;
          return <path key={i} d={`M${590 - 2 - 7 * k},${772 + 88 * k} L${590 + 2 + 7 * k},${772 + 88 * k} L${590 + 1 + 4 * k},${772 + 62 * k} L${590 - 1 - 4 * k},${772 + 62 * k} Z`} fill="#FDFDF8" opacity={Math.min(1, u * 6) * 0.9} />;
        })}
      </g>
      <path d="M300,640 C420,622 760,622 880,640 C908,700 926,780 934,850 L246,850 C254,780 272,700 300,640 Z" fill="none" stroke="#6B7280" strokeWidth={9} strokeLinejoin="round" />
      {/* street trees whip past the side windows */}
      {(["lw", "rrw"] as const).map((c, k) => (
        <g key={c} clipPath={`url(#${c})`}>
          <path d={k ? "M900,560 H1140 V1010 H900 Z" : "M-60,560 H200 V1010 H-60 Z"} fill="url(#cbs)" />
          {[0, 1, 2].map((i) => {
            const u = run(0.62, 3, i);
            const x = k ? 1240 - 360 * u : -170 + 400 * u;
            return <g key={i} opacity={0.9}><path d={`M${x - 12},1010 V800 h24 V1010 Z`} fill="#8A6547" /><ellipse cx={x} cy={760} rx={96} ry={104} fill="#6BA876" /><ellipse cx={x - 20} cy={730} rx={52} ry={50} fill="#8CC593" /></g>;
          })}
          <path d={k ? "M900,930 H1140 V1010 H900 Z" : "M-60,930 H200 V1010 H-60 Z"} fill="#A9CFA2" />
        </g>
      ))}
      <path d="M-40,600 C40,602 120,614 176,640 C182,740 172,860 158,960 C90,980 20,990 -40,992 Z M1120,600 C1040,602 976,614 944,640 C952,740 966,860 984,960 C1040,980 1080,990 1120,992 Z" fill="none" stroke="#6B7280" strokeWidth={9} />
      {/* headliner */}
      <path d="M-60,370 H1140 V588 C960,600 900,624 880,634 C760,612 420,612 300,634 C280,624 120,600 -60,588 Z" fill="url(#roof)" stroke="#BBAE97" strokeWidth={3} />
      <path d="M560,566 C590,558 640,558 668,566 C664,584 566,584 560,566 Z" fill="#FFF9EC" stroke="#C9BCA4" strokeWidth={2.4} />
      <path d="M910,604 C930,596 960,592 990,594" stroke="#8D8370" strokeWidth={9} strokeLinecap="round" fill="none" />
      {/* rear bench */}
      {[372, 860].map((x) => <path key={x} d={`M${x - 66},862 C${x - 72},806 ${x - 52},790 ${x},790 C${x + 52},790 ${x + 72},806 ${x + 66},862 Z`} fill="url(#tan)" stroke="#8F6A45" strokeWidth={3} />)}
      <path d="M176,1480 C168,1200 176,960 214,888 C240,852 380,846 590,846 C800,846 944,852 968,888 C1004,960 1012,1200 1004,1480 Z" fill="url(#tan)" stroke="#8F6A45" strokeWidth={4} />
      <path d="M440,850 C432,1000 432,1200 438,1480 M770,850 C780,1000 780,1200 774,1480 M200,1070 C360,1082 820,1082 982,1070" fill="none" stroke="#9C764E" strokeWidth={4} opacity={0.75} />
      <path d="M448,858 C440,1000 440,1200 446,1480 M762,858 C772,1000 772,1200 766,1480" fill="none" stroke="#EBD2B2" strokeWidth={2} strokeDasharray="9 8" opacity={0.7} />
    </Frame>
  );
};
export const Seat: React.FC<{ x: number; y: number; s: number; tone?: string }> = ({ x, y, s, tone = "url(#tan)" }) => (
  <g transform={`translate(${x},${y}) scale(${s})`} strokeLinejoin="round">
    <path d="M-20,-40 V10 M20,-40 V10" stroke="#8A93A3" strokeWidth={9} />
    <path d="M-72,-46 C-80,-120 -58,-142 0,-142 C58,-142 80,-120 72,-46 C64,-26 -64,-26 -72,-46 Z" fill={tone} stroke="#8F6A45" strokeWidth={3.4} />
    <path d="M-150,520 C-166,330 -160,120 -132,44 C-118,8 -60,-6 0,-6 C60,-6 118,8 132,44 C160,120 166,330 150,520 Z" fill={tone} stroke="#8F6A45" strokeWidth={4} />
    <path d="M-88,24 C-104,140 -108,330 -98,520 M88,24 C104,140 108,330 98,520" fill="none" stroke="#9C764E" strokeWidth={4} />
    <path d="M-80,28 C-96,140 -100,330 -90,520 M80,28 C96,140 100,330 90,520" fill="none" stroke="#EBD2B2" strokeWidth={2} strokeDasharray="9 8" opacity={0.7} />
  </g>
);
export const WHEEL = { x: 285, y: 1292, rx: 164, ry: 116 };
export const rim = (deg: number): Pt => [WHEEL.x + WHEEL.rx * Math.cos(deg * RAD), WHEEL.y + WHEEL.ry * Math.sin(deg * RAD)];
export const SteeringWheel: React.FC<{ a: number }> = ({ a }) => (
  <g transform={`translate(${WHEEL.x},${WHEEL.y}) scale(1,${WHEEL.ry / WHEEL.rx}) rotate(${a})`}>
    <ellipse cx={0} cy={6} rx={164} ry={164} fill="none" stroke="rgba(10,14,24,0.35)" strokeWidth={30} />
    <path d="M-150,12 C-90,2 -60,-10 -44,-18 L44,-18 C60,-10 90,2 150,12 L148,42 C100,40 70,44 46,52 L20,150 L-20,150 L-46,52 C-70,44 -100,40 -148,42 Z" fill="#262D3A" stroke="#11151D" strokeWidth={3} />
    <circle r={164} fill="none" stroke="#1A1F29" strokeWidth={31} />
    <circle r={164} fill="none" stroke="#39414F" strokeWidth={21} />
    <circle r={171} fill="none" stroke="#5C6678" strokeWidth={4} strokeDasharray="260 771" transform="rotate(-150)" />
    <path d="M-52,-22 C-40,-52 40,-52 52,-22 L44,42 C24,58 -24,58 -44,42 Z" fill="#313A49" stroke="#11151D" strokeWidth={3} />
    <circle cy={4} r={19} fill="none" stroke="#AEB8C8" strokeWidth={5} />
    <path d="M-10,4 H10 M0,-6 V14" stroke="#AEB8C8" strokeWidth={5} strokeLinecap="round" />
  </g>
);
/** dashboard top at the bottom of the frame, AC vent, the duty board */
export const Dash: React.FC<{ t: number; board: number }> = ({ t, board }) => (
  <g>
    <defs>
      <linearGradient id="dsh" x1="0" y1="1370" x2="0" y2="1480" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#334155" /><stop offset="0.3" stopColor="#1E293B" /><stop offset="1" stopColor="#0F172A" /></linearGradient>
      <linearGradient id="bdg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#2F6BFF" /><stop offset="1" stopColor="#1740B0" /></linearGradient>
    </defs>
    <path d="M-60,1392 C140,1366 380,1362 560,1364 C800,1362 980,1372 1140,1396 V1500 H-60 Z" fill="url(#dsh)" stroke="#0B1120" strokeWidth={3} />
    <path d="M-60,1398 C140,1372 380,1368 560,1370 C800,1368 980,1378 1140,1402" fill="none" stroke="#2DD4BF" strokeWidth={4} opacity={0.5 + 0.08 * Math.sin(t * 2)} style={{ filter: "drop-shadow(0 0 12px rgba(45,212,191,0.9))" }} />
    {/* AC vent */}
    <path d="M826,1400 C880,1394 960,1396 1010,1404 L1004,1442 C950,1436 880,1434 832,1438 Z" fill="#0B1120" stroke="#475569" strokeWidth={4} strokeLinejoin="round" />
    {[1410, 1421, 1432].map((y) => <path key={y} d={`M840,${y} C890,${y - 5} 950,${y - 4} 1000,${y + 2}`} stroke="#64748B" strokeWidth={4} fill="none" />)}
    {/* duty board standing on the dashboard */}
    <g transform={`translate(646,1376) scale(${1 + 0.05 * board}) rotate(${-1.5 + 0.8 * Math.sin(t * 2.8)})`}>
      <ellipse cx={0} cy={2} rx={170} ry={10} fill="rgba(3,6,20,0.5)" />
      <path d="M-160,-106 H160 C168,-106 172,-102 172,-94 L176,-10 C176,-2 172,2 164,2 H-164 C-172,2 -176,-2 -176,-10 L-172,-94 C-172,-102 -168,-106 -160,-106 Z" fill="url(#bdg)" stroke="#DCE8FF" strokeWidth={5} style={{ filter: `drop-shadow(0 0 ${18 * board}px rgba(80,140,255,0.95))` }} />
      <text y={-36} textAnchor="middle" style={{ fontFamily: BEB, fontSize: 74, letterSpacing: "0.03em" }} fill="#fff">COMPANY CAB</text>
      <path d="M-150,-14 H150" stroke="#F5C518" strokeWidth={8} strokeLinecap="round" />
    </g>
  </g>
);
export const Mirror: React.FC<{ t: number; swing: number; children?: React.ReactNode }> = ({ t, swing, children }) => (
  <div style={{ position: "absolute", left: 0, top: 26, width: 1080, height: 1920, transform: `rotate(${0.35 * Math.sin(t * 2.83)}deg)`, transformOrigin: "540px 400px" }}>
    <Frame>
      <path d="M520,340 L516,424 H564 L560,380 Z" fill="#3B4454" />
      {/* marigold charm: damped pendulum, 0.14 s behind the car */}
      <g transform={`rotate(${swing} 540 500)`}>
        <path d="M540,500 V566" stroke="#7A5A2A" strokeWidth={3.4} />
        {[572, 592, 612].map((y, i) => (
          <g key={y} transform={`rotate(${swing * 0.35 * (i + 1)} 540 ${y - 14})`}>
            {[0, 1, 2, 3, 4, 5, 6, 7].map((k) => <circle key={k} cx={540 + 11 * Math.cos((k * Math.PI) / 4)} cy={y + 9 * Math.sin((k * Math.PI) / 4)} r={7} fill={i === 1 ? "#F5B942" : "#F28A1E"} stroke="#C2640C" strokeWidth={1.2} />)}
            <circle cx={540} cy={y} r={7} fill="#FFD777" />
          </g>
        ))}
        <path d="M534,624 L530,652 M540,626 V658 M546,624 L550,652" stroke="#D22F2F" strokeWidth={4} strokeLinecap="round" />
      </g>
      <path d="M396,418 C392,406 402,400 416,400 H664 C678,400 688,406 684,418 L676,494 C674,508 664,514 650,514 H430 C416,514 406,508 404,494 Z" fill="#AEB9C8" stroke="#667388" strokeWidth={4} />
      <path d="M408,414 H672" stroke="#fff" strokeWidth={4} strokeLinecap="round" opacity={0.9} />
    </Frame>
    <div style={{ position: "absolute", left: 412, top: 414, width: 256, height: 86, borderRadius: 18, overflow: "hidden", background: "linear-gradient(180deg,#DCE9F7,#D9C6A8 70%)" }}>
      {children}
      <div style={{ position: "absolute", left: -90 + ((t * 60) % 520), top: -20, width: 40, height: 140, transform: "skewX(-25deg)", background: "rgba(255,255,255,0.4)" }} />
    </div>
  </div>
);
/** cool air from the vent: drawn as soft moving ribbons */
export const AirWisps: React.FC<{ t: number; op?: number }> = ({ t, op = 1 }) => (
  <Frame style={{ filter: "blur(8px)", opacity: op }}>
    {[0, 1, 2, 3, 4].map((i) => {
      const u = (t * 0.32 + i / 5) % 1;
      const x = 920 - 210 * u - i * 12;
      const y = 1400 - 430 * u;
      const w = 34 * Math.sin(t * 1.7 + i * 1.9);
      return <path key={i} d={`M${x},${y} C${x - 40 + w},${y - 50} ${x + 34 - w},${y - 90} ${x - 30},${y - 150} C${x - 70},${y - 190} ${x - 24 + w},${y - 220} ${x - 70},${y - 260}`} fill="none" stroke="rgb(186,220,255)" strokeWidth={30 - 10 * u} strokeLinecap="round" opacity={0.5 * Math.sin(Math.PI * u)} />;
    })}
  </Frame>
);
/** street trees outside throw moving bands of shade and sun across the cabin */
export const Dapple: React.FC<{ t: number; op?: number }> = ({ t, op = 1 }) => (
  <div style={{ position: "absolute", left: 0, top: 380, width: 1080, height: 1090, overflow: "hidden", pointerEvents: "none", opacity: op }}>
    {[0, 1, 2, 3, 4].map((i) => {
      const u = (t * 0.24 + i / 5) % 1;
      return <div key={i} style={{ position: "absolute", left: -420 + 1700 * u, top: -160, width: 90 + 50 * (i % 3), height: 1500, transform: "rotate(18deg)", background: i % 2 ? "linear-gradient(90deg, rgba(255,232,194,0), rgba(255,232,194,0.42), rgba(255,232,194,0))" : "linear-gradient(90deg, rgba(30,41,70,0), rgba(30,41,70,0.15), rgba(30,41,70,0))", filter: "blur(9px)" }} />;
    })}
  </div>
);

/* ===================================================================== MONSOON */
/** slanted deterministic rain; `keep` can hide drops (e.g. under an umbrella) */
export const Rain: React.FC<{ t: number; n: number; len: number; speed: number; w: number; op: number; seed?: number; col?: string; blur?: number; keep?: (x: number, y: number) => boolean }> = ({ t, n, len, speed, w, op, seed = 0, col = "#BFD6F5", blur = 0, keep }) => {
  let d = "";
  for (let i = 0; i < n; i++) {
    const y = 360 + ((h(i + seed) * 1200 + t * speed * (0.85 + 0.3 * h(i * 2.3 + seed))) % 1200);
    const x = -60 + h(i * 7.7 + seed) * 1420 - (y - 360) * 0.2;
    if (keep && !keep(x, y)) continue;
    d += `M${x.toFixed(1)},${y.toFixed(1)}l${(-len * 0.2).toFixed(1)},${len}`;
  }
  return <Frame style={blur ? { filter: `blur(${blur}px)` } : undefined}><path d={d} stroke={col} strokeWidth={w} strokeLinecap="round" opacity={op} fill="none" /></Frame>;
};
/** a drop breaking: three droplets on small ballistic arcs */
export const Spit: React.FC<{ u: number; s?: number; col?: string }> = ({ u, s = 1, col = "#DCEAFD" }) => (
  <g fill={col} opacity={0.9 * (1 - u * u)}>
    {[[-17, 20], [4, 27], [19, 17]].map(([x, y], i) => <circle key={i} cx={x * u * s} cy={-y * 4 * u * (1 - u * 0.8) * 0.62 * s} r={(2.9 - 1.5 * u) * s} />)}
  </g>
);
export const Splashes: React.FC<{ t: number; n?: number; y0?: number; y1?: number; op?: number }> = ({ t, n = 26, y0 = 1290, y1 = 1450, op = 1 }) => (
  <g opacity={op}>
    {Array.from({ length: n }).map((_, i) => {
      const per = 0.6 + 0.5 * h(i * 3.1);
      const c = t / per + h(i * 5.3);
      const k = Math.floor(c);
      const u = c - k;
      const x = 1080 * h(i * 11.3 + k * 1.7);
      const y = y0 + (y1 - y0) * h(i * 2.9 + k * 3.3);
      const s = 0.6 + (0.9 * (y - y0)) / (y1 - y0);
      return (
        <g key={i} transform={`translate(${x},${y}) scale(${s})`}>
          <ellipse rx={6 + 30 * u} ry={2 + 7 * u} fill="none" stroke="#C8DCF7" strokeWidth={2.4} opacity={0.75 * (1 - u)} />
          {u < 0.5 && <Spit u={u * 2} s={1.1} />}
        </g>
      );
    })}
  </g>
);
export const Street: React.FC<{ t: number; cam: number }> = ({ t, cam }) => (
  <Frame>
    <defs>
      <linearGradient id="stm" x1="0" y1="300" x2="0" y2="1240" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#141D31" /><stop offset="0.55" stopColor="#26334C" /><stop offset="1" stopColor="#43546F" /></linearGradient>
      <linearGradient id="wet" x1="0" y1="1236" x2="0" y2="1920" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#3A4A66" /><stop offset="0.35" stopColor="#1F2B43" /><stop offset="1" stopColor="#0F172A" /></linearGradient>
      <radialGradient id="halo"><stop offset="0" stopColor="#FFE3A8" stopOpacity="0.95" /><stop offset="0.25" stopColor="#F5C97A" stopOpacity="0.4" /><stop offset="1" stopColor="#F5C97A" stopOpacity="0" /></radialGradient>
      <linearGradient id="refl" x1="0" y1="1250" x2="0" y2="1470" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#F5C97A" stopOpacity="0.55" /><stop offset="1" stopColor="#F5C97A" stopOpacity="0" /></linearGradient>
    </defs>
    <path d="M-300,0 H1400 V1240 H-300 Z" fill="url(#stm)" />
    {/* clouds */}
    <g fill="#0F1729" opacity={0.55} style={{ filter: "blur(22px)" }}>
      {[0, 1, 2, 3].map((i) => <ellipse key={i} cx={((i * 380 + t * 16) % 1500) - 200} cy={430 + (i % 2) * 70} rx={270} ry={62} />)}
    </g>
    <g transform={`translate(${-cam * 0.3},0)`}>
      <Tower x={-90} w={230} top={640} bot={1230} id="m1" dark lit={0.14} />
      <Tower x={210} w={200} top={560} bot={1230} id="m2" dark lit={0.1} />
      <Tower x={520} w={240} top={690} bot={1230} id="m3" dark lit={0.16} />
      <Tower x={850} w={220} top={590} bot={1230} id="m4" dark lit={0.12} />
      <Tower x={1130} w={240} top={660} bot={1230} id="m5" dark lit={0.14} />
    </g>
    <g transform={`translate(${-cam * 0.6},0)`}>
      <Tree x={110} y={1226} s={1.1} t={t * 2.4} dark /><Tree x={700} y={1222} s={0.95} t={t * 2.4 + 3} dark /><Tree x={1240} y={1226} s={1.15} t={t * 2.4 + 5} dark />
      {[430, 980, 1500].map((x) => (
        <g key={x}>
          <path d={`M${x - 6},1236 L${x - 4},800 C${x - 4},770 ${x + 20},764 ${x + 52},764 L${x + 52},774 C${x + 26},774 ${x + 5},782 ${x + 5},806 L${x + 7},1236 Z`} fill="#0C1424" />
          <path d={`M${x + 40},774 h44 l-6,14 h-32 Z`} fill="#FFE9BE" />
          <circle cx={x + 62} cy={786} r={150} fill="url(#halo)" />
        </g>
      ))}
    </g>
    <path d="M-300,1226 H1500 V1244 H-300 Z" fill="#6A7B97" />
    <path d="M-300,1244 H1500 V1920 H-300 Z" fill="url(#wet)" />
    <g transform={`translate(${-cam * 0.6},0)`} style={{ filter: "blur(5px)" }}>
      {[430, 980, 1500].map((x) => <path key={x} d={`M${x + 34 + 6 * Math.sin(t * 5)},1250 C${x + 20},1330 ${x + 50 + 8 * Math.sin(t * 4)},1390 ${x + 30},1470 L${x + 96},1470 C${x + 80},1390 ${x + 104 + 8 * Math.sin(t * 4.4)},1330 ${x + 92},1250 Z`} fill="url(#refl)" />)}
    </g>
    <g transform={`translate(${-cam},0)`} fill="none" stroke="#9FB4D3" strokeLinecap="round" opacity={0.35}>
      <path d="M120,1420 C220,1412 330,1412 420,1420 M640,1330 C760,1324 860,1324 960,1332 M980,1440 C1080,1432 1200,1432 1300,1440" strokeWidth={7} />
    </g>
  </Frame>
);

/* ===================================================================== THINGS NIKHIL CARRIES */
/** woven blue lanyard with the ID card; pivots at the neck, the card lags the strap */
export const lanyard = (swing: number) => (
  <g transform={`rotate(${swing * 1.25} 0 -404)`} strokeLinejoin="round">
    <path d="M-21,-409 C-18,-380 -9,-350 -3,-326 L3,-326 C9,-350 18,-380 21,-409" fill="none" stroke="#1E40AF" strokeWidth={7.5} />
    <path d="M-21,-409 C-18,-380 -9,-350 -3,-326 M3,-326 C9,-350 18,-380 21,-409" fill="none" stroke="#6E9BFF" strokeWidth={2} strokeDasharray="4 4" />
    <g transform={`rotate(${swing * 0.7} 0 -326)`}>
      <path d="M-5,-332 H5 V-318 H-5 Z" fill="#B8C3D3" stroke="#6E7C91" strokeWidth={1.5} />
      <path d="M-20,-318 H20 C23,-318 24,-316 24,-314 V-262 C24,-259 23,-257 20,-257 H-20 C-23,-257 -24,-259 -24,-262 V-314 C-24,-316 -23,-318 -20,-318 Z" fill="#FFFFFF" stroke="#8FA3C2" strokeWidth={2} />
      <path d="M-24,-314 C-24,-316 -23,-318 -20,-318 H20 C23,-318 24,-316 24,-314 V-305 H-24 Z" fill="#1D4ED8" />
      <circle cx={0} cy={-289} r={10} fill="#D8E5FA" /><path d="M-7,-282 C-6,-289 6,-289 7,-282 Z" fill="#2F6FE0" /><circle cx={0} cy={-292} r={4.4} fill="#D09068" />
      <path d="M-15,-271 H15 M-10,-264 H10" stroke="#8FA3C2" strokeWidth={3} strokeLinecap="round" />
    </g>
  </g>
);
export const packBack = (swing: number) => (
  <g transform={`rotate(${swing * 0.25} 0 -380)`}>
    <path d="M-76,-300 C-92,-350 -84,-404 -58,-416 C-30,-428 30,-428 58,-416 C84,-404 92,-350 76,-300 C82,-262 80,-240 70,-228 L-70,-228 C-80,-240 -82,-262 -76,-300 Z" fill="#27324A" stroke="#141C2E" strokeWidth={3} />
  </g>
);
export const packStraps = (
  <g fill="none" strokeLinecap="round">
    <path d="M-44,-407 C-52,-374 -53,-330 -62,-284 M44,-407 C52,-374 53,-330 62,-284" stroke="#141C2E" strokeWidth={16} />
    <path d="M-44,-407 C-52,-374 -53,-330 -62,-284 M44,-407 C52,-374 53,-330 62,-284" stroke="#34435F" strokeWidth={11} />
  </g>
);
/** iced coffee; held upright by the hand (origin = palm) */
export const Coffee: React.FC<{ hr: number; slosh: number }> = ({ hr, slosh }) => (
  <g transform={`rotate(${-hr}) translate(0,10)`}>
    <path d="M7,-66 L15,-36" stroke="#EF4444" strokeWidth={4.5} strokeLinecap="round" />
    <path d="M-19,-38 H19 L14,30 C13,34 -13,34 -14,30 Z" fill="#F1F7FF" fillOpacity={0.75} stroke="#93A8C4" strokeWidth={2} strokeLinejoin="round" />
    <path d={`M-16.5,${-20 + slosh} L16.5,${-20 - slosh} L13,28 C12,31 -12,31 -13,28 Z`} fill="#8A5A34" />
    <path d={`M-12,${-16 + slosh} h9 v9 h-9 Z M3,${-14 - slosh} h9 v9 h-9 Z`} fill="#E9D2B4" opacity={0.85} />
    <path d="M-22,-42 H22 V-34 H-22 Z" fill="#FFFFFF" stroke="#93A8C4" strokeWidth={2} strokeLinejoin="round" />
  </g>
);
export const belt = (
  <g fill="none" strokeLinecap="round">
    <path d="M-56,-402 C-30,-350 14,-290 56,-226" stroke="#1C222D" strokeWidth={15} />
    <path d="M-56,-402 C-30,-350 14,-290 56,-226" stroke="#3B4454" strokeWidth={10} />
  </g>
);

/* ===================================================================== CARDS AND PROPS FOR THE DARK HALF */
export const Cross: React.FC<{ s?: number; fill?: string }> = ({ s = 1, fill = "#fff" }) => <path transform={`scale(${s})`} d="M-9,-27 H9 C11,-27 12,-26 12,-24 V-12 H24 C26,-12 27,-11 27,-9 V9 C27,11 26,12 24,12 H12 V24 C12,26 11,27 9,27 H-9 C-11,27 -12,26 -12,24 V12 H-24 C-26,12 -27,11 -27,9 V-9 C-27,-11 -26,-12 -24,-12 H-12 V-24 C-12,-26 -11,-27 -9,-27 Z" fill={fill} />;
export const SHIELD = "M0,-170 C52,-134 104,-124 148,-122 C152,-10 126,104 0,170 C-126,104 -152,-10 -148,-122 C-104,-124 -52,-134 0,-170 Z";
/** open umbrella, origin = the hand on the stick; `o` 0..1 = opened */
export const Umbrella: React.FC<{ o: number; col: [string, string, string]; w?: number; emblem?: boolean; /** stick length above the hand */ len?: number; id: string }> = ({ o, col, w = 330, emblem, len = 372, id }) => {
  const W = Math.max(16, w * o);
  const top = -len;
  const edge = top + 60 + 74 * o + 120 * (1 - o);
  const q = W / 2;
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <defs><linearGradient id={id} x1="0" y1="0" x2="1" y2="0.6"><stop offset="0" stopColor={col[0]} /><stop offset="1" stopColor={col[1]} /></linearGradient></defs>
      <path d={`M0,${top - 26} V44 C0,64 26,64 26,46`} fill="none" stroke="#6B4A2C" strokeWidth={10} />
      <path d={`M${-W},${edge} C${-W * 0.96},${top + 20 * o} ${-W * 0.5},${top - 10} 0,${top - 14} C${W * 0.5},${top - 10} ${W * 0.96},${top + 20 * o} ${W},${edge} C${W - q * 0.25},${edge - 26 * o} ${W - q * 0.75},${edge - 26 * o} ${q},${edge} C${q * 0.75},${edge - 26 * o} ${q * 0.25},${edge - 26 * o} 0,${edge} C${-q * 0.25},${edge - 26 * o} ${-q * 0.75},${edge - 26 * o} ${-q},${edge} C${-q - q * 0.25},${edge - 26 * o} ${-q - q * 0.75},${edge - 26 * o} ${-W},${edge} Z`} fill={`url(#${id})`} stroke={col[2]} strokeWidth={5} />
      <path d={`M0,${top - 12} C${-q * 0.5},${top + 20} ${-q},${top + 60} ${-q},${edge} M0,${top - 12} C${q * 0.5},${top + 20} ${q},${top + 60} ${q},${edge} M0,${top - 12} V${edge}`} fill="none" stroke={col[2]} strokeWidth={3} opacity={0.55} />
      <path d={`M${-W * 0.82},${edge - 34 * o} C${-W * 0.7},${top + 34} ${-W * 0.4},${top + 8} ${-W * 0.12},${top}`} fill="none" stroke="#fff" strokeWidth={6} opacity={0.45} />
      <path d={`M0,${top - 14} V${top - 34}`} stroke="#6B4A2C" strokeWidth={9} />
      {emblem && <g transform={`translate(0,${top + 62}) scale(${0.3 * o})`}><path d={SHIELD} fill="#FFF8E6" stroke="#B58A2A" strokeWidth={14} /><g transform="scale(3)"><Cross fill="#0E9F8E" /></g></g>}
    </g>
  );
};
export { cl };
