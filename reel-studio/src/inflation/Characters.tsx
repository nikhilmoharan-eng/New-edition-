import React from "react";

/*
 * Bone-rigged SVG characters for the "Samosa Stall" inflation reel.
 * Every body part is an organic cubic-Bézier path (no rects). Nested groups act as bones:
 *   char-root › torso(breath) › arm-back › forearm-back › hand-back
 *                              › head-group › face-base › eyes-group(pupils, lids) › brows › mouth › hair-front
 *                              › arm-front › forearm-front › hand-front
 * Character space: feet at (0,0), y up is negative, ~560 units tall.
 */

export type Arm = { sh: number; el: number; hand?: "open" | "fist" | "thumb" | "point" | "two"; hr?: number | null; item?: React.ReactNode };
export type CharPose = {
  breathe?: number; // torso scaleY (Nikhil) / belly scale (Bhaiya)
  tilt?: number; // torso sway (deg)
  bob?: number; // whole body y offset
  head?: number; // head roll (deg)
  nod?: number; // head y offset (nodding)
  lookX?: number; // -1..1
  lookY?: number; // -1..1
  blink?: number; // 0..1
  squint?: number; // 0..1 lower lid (crescent eyes)
  brow?: number; // -1..1 raise
  browTilt?: number; // confused asymmetric brow
  open?: number; // mouth open 0..1
  smile?: number; // -1..1
  mouthW?: number; // half width
  aB?: Arm;
  aF?: Arm;
  legs?: [number, number];
  back?: boolean; // 3/4 back view (no face)
  shake?: number; // x jitter
};

/** mouth: corners lift with smile, lower lip drops with open */
const mouthPath = (cx: number, cy: number, hw: number, open: number, smile: number) => {
  const cyC = cy - smile * 5;
  const up = cy + smile * 2.5 - open * 2;
  const lo = cy + smile * 6 + open * 20;
  return `M${cx - hw},${cyC} C${cx - hw * 0.45},${up} ${cx + hw * 0.45},${up} ${cx + hw},${cyC} C${cx + hw * 0.5},${lo} ${cx - hw * 0.5},${lo} ${cx - hw},${cyC} Z`;
};

export const Mouth: React.FC<{ cx: number; cy: number; hw: number; open: number; smile: number; lip: string }> = ({ cx, cy, hw, open, smile, lip }) => {
  if (open < 0.06) {
    const cyC = cy - smile * 5;
    const mid = cy + smile * 4;
    return <path d={`M${cx - hw},${cyC} C${cx - hw * 0.4},${mid} ${cx + hw * 0.4},${mid} ${cx + hw},${cyC}`} fill="none" stroke={lip} strokeWidth={4} strokeLinecap="round" />;
  }
  const lo = cy + smile * 6 + open * 20;
  return (
    <g>
      <path d={mouthPath(cx, cy, hw, open, smile)} fill="#5B1A1E" stroke={lip} strokeWidth={2.5} strokeLinejoin="round" />
      {open > 0.35 && smile > 0.3 && (
        <path d={`M${cx - hw * 0.72},${cy - smile * 3} C${cx - hw * 0.3},${cy + 1} ${cx + hw * 0.3},${cy + 1} ${cx + hw * 0.72},${cy - smile * 3} C${cx + hw * 0.3},${cy + 6} ${cx - hw * 0.3},${cy + 6} ${cx - hw * 0.72},${cy - smile * 3} Z`} fill="#FFFDF5" />
      )}
      {open > 0.3 && <path d={`M${cx - hw * 0.45},${lo - 3} C${cx - hw * 0.2},${lo - 9 * open} ${cx + hw * 0.2},${lo - 9 * open} ${cx + hw * 0.45},${lo - 3} Z`} fill="#E06A72" />}
    </g>
  );
};

/** one eye: white, pupil (look), upper lid (blink) and lower lid (squint) in skin colour */
export const Eye: React.FC<{ cx: number; cy: number; lx: number; ly: number; blink: number; squint: number; skin: string; rx?: number; lash: string }> = ({ cx, cy, lx, ly, blink, squint, skin, rx = 9, lash }) => {
  const ry = rx * 0.82;
  const b = Math.min(1, blink + squint * 0.35);
  const top = cy - ry - 2;
  const lidLow = top + (2 * ry + 6) * b;
  const sq = squint;
  return (
    <g>
      <path d={`M${cx - rx},${cy} C${cx - rx},${cy - ry * 1.35} ${cx + rx},${cy - ry * 1.35} ${cx + rx},${cy} C${cx + rx},${cy + ry * 1.35} ${cx - rx},${cy + ry * 1.35} ${cx - rx},${cy} Z`} fill="#FFFFFF" />
      <circle cx={cx + lx * rx * 0.38} cy={cy + ly * ry * 0.3} r={rx * 0.56} fill="#2B1A12" />
      <circle cx={cx + lx * rx * 0.38 + 2} cy={cy + ly * ry * 0.3 - 2} r={rx * 0.17} fill="#FFFFFF" />
      {/* upper lid */}
      <path d={`M${cx - rx - 2},${cy - ry * 0.2} C${cx - rx * 0.6},${top - 3} ${cx + rx * 0.6},${top - 3} ${cx + rx + 2},${cy - ry * 0.2} C${cx + rx * 0.6},${lidLow - 2} ${cx - rx * 0.6},${lidLow - 2} ${cx - rx - 2},${cy - ry * 0.2} Z`} fill={skin} />
      {/* lower lid (crescent / happy eyes) */}
      {sq > 0.01 && (
        <path d={`M${cx - rx - 2},${cy + ry * 0.1} C${cx - rx * 0.6},${cy + ry + 4} ${cx + rx * 0.6},${cy + ry + 4} ${cx + rx + 2},${cy + ry * 0.1} C${cx + rx * 0.6},${cy + ry + 4 - (ry * 2.2) * sq} ${cx - rx * 0.6},${cy + ry + 4 - (ry * 2.2) * sq} ${cx - rx - 2},${cy + ry * 0.1} Z`} fill={skin} />
      )}
      {/* lash line follows the lid */}
      <path d={`M${cx - rx - 1},${cy - ry * 0.2 + (b > 0.85 ? ry * 0.9 : 0)} C${cx - rx * 0.6},${(b > 0.85 ? cy + ry * 0.4 : lidLow - 2)} ${cx + rx * 0.6},${(b > 0.85 ? cy + ry * 0.4 : lidLow - 2)} ${cx + rx + 1},${cy - ry * 0.2 + (b > 0.85 ? ry * 0.9 : 0)}`} fill="none" stroke={lash} strokeWidth={2.6} strokeLinecap="round" opacity={b > 0.08 ? 1 : 0.85} />
    </g>
  );
};

const HAND = {
  open: "M-11,0 C-15,10 -14,26 -6,32 C-1,35 6,34 10,28 C14,20 13,8 11,0 Z",
  fist: "M-13,-8 C-15,6 -10,16 0,16 C10,16 15,6 13,-8 C8,-14 -8,-14 -13,-8 Z",
  thumb: "M-2,-10 C-4,-22 -2,-32 4,-34 C9,-35 11,-30 9,-24 C8,-18 9,-12 9,-8 Z",
  point: "M-6,-10 C-7,-24 -6,-38 -2,-42 C2,-44 5,-40 4,-34 C4,-24 4,-16 4,-8 Z",
};

export const ArmG: React.FC<{ side: 1 | -1; shX: number; shY: number; a: Arm; sleeve: string; sleeveD: string; skin: string; skinD: string; rolled?: boolean; watch?: boolean; thick?: number }> = ({ side, shX, shY, a, sleeve, sleeveD, skin, skinD, rolled, watch, thick = 1 }) => {
  const total = a.sh + a.el;
  const hr = a.hr == null ? 0 : a.hr - total;
  const k = thick;
  const kind = a.hand || "open";
  const centered = kind !== "open";
  return (
    <g transform={`translate(${shX * side},${shY}) rotate(${a.sh})`}>
      <path d={`M${-15 * k},-4 C${-18 * k},30 ${-15 * k},60 ${-12 * k},88 L${12 * k},88 C${15 * k},60 ${18 * k},30 ${15 * k},-4 C${8 * k},-16 ${-8 * k},-16 ${-15 * k},-4 Z`} fill={sleeve} stroke={sleeveD} strokeWidth={2} />
      <g transform={`translate(0,84) rotate(${a.el})`}>
        {rolled ? (
          <>
            <path d={`M${-11 * k},0 C${-12 * k},24 ${-10 * k},50 ${-8 * k},68 L${8 * k},68 C${10 * k},50 ${12 * k},24 ${11 * k},0 Z`} fill={skin} stroke={skinD} strokeWidth={1.5} />
            <path d={`M${-14 * k},-6 C${-6 * k},-10 ${6 * k},-10 ${14 * k},-6 L${13 * k},10 C${5 * k},13 ${-5 * k},13 ${-13 * k},10 Z`} fill={sleeve} stroke={sleeveD} strokeWidth={2} />
          </>
        ) : (
          <>
            <path d={`M${-12 * k},0 C${-13 * k},24 ${-11 * k},48 ${-10 * k},62 L${10 * k},62 C${11 * k},48 ${13 * k},24 ${12 * k},0 Z`} fill={sleeve} stroke={sleeveD} strokeWidth={2} />
            <circle cx={0} cy={0} r={12.6 * k} fill={sleeve} />
            <path d={`M${-11 * k},56 C${-4 * k},53 ${4 * k},53 ${11 * k},56 L${10 * k},66 C${4 * k},68 ${-4 * k},68 ${-10 * k},66 Z`} fill={sleeveD} />
            <path d={`M${-8 * k},64 C${-3 * k},63 ${3 * k},63 ${8 * k},64 L${8 * k},72 C${3 * k},73 ${-3 * k},73 ${-8 * k},72 Z`} fill={skin} />
          </>
        )}
        {watch && (
          <g>
            <path d={`M${-9 * k},64 C${-3 * k},62 ${3 * k},62 ${9 * k},64 L${9 * k},71 C${3 * k},73 ${-3 * k},73 ${-9 * k},71 Z`} fill="#1F2937" />
            <circle cx={0} cy={67.5} r={5.5} fill="#E5E7EB" stroke="#9CA3AF" strokeWidth={1.5} />
          </g>
        )}
        <g transform={`translate(0,${rolled ? 70 : 72}) rotate(${hr})`}>
          {a.item}
          {centered ? (
            <g transform={`translate(0,${kind === "fist" ? 4 : 10})`}>
              <path d={HAND.fist} fill={skin} stroke={skinD} strokeWidth={2} />
              {kind === "thumb" && <path d={HAND.thumb} fill={skin} stroke={skinD} strokeWidth={2} />}
              {kind === "point" && <path d={HAND.point} fill={skin} stroke={skinD} strokeWidth={2} />}
              {kind === "two" && [[-5, -13], [5, 11]].map(([x, r]) => <path key={x} d={HAND.point} transform={`translate(${x},0) rotate(${r} 0 -8)`} fill={skin} stroke={skinD} strokeWidth={2} />)}
              <path d="M-8,2 C-3,4 3,4 8,2" fill="none" stroke={skinD} strokeWidth={1.6} opacity={0.7} />
            </g>
          ) : (
            <path d={HAND.open} fill={skin} stroke={skinD} strokeWidth={2} />
          )}
        </g>
      </g>
    </g>
  );
};

const D_ARM: Arm = { sh: 4, el: -6 };

/** wardrobe overrides, so the same rigs can play other people: [light, dark, outline] per garment */
export type Look = { shirt?: [string, string, string]; scarf?: [string, string, string]; hair?: string; hairHi?: string };

/* ===================================================================== NIKHIL (customer, 22–26) */
export const Nikhil: React.FC<{ x: number; y: number; s: number; pose: CharPose; id: string; flip?: boolean; look?: Look; style?: React.CSSProperties }> = ({ x, y, s, pose, id, flip, look = {}, style }) => {
  const P = { breathe: 1, tilt: 0, bob: 0, head: 0, nod: 0, lookX: 0, lookY: 0, blink: 0, squint: 0, brow: 0, browTilt: 0, open: 0, smile: 0.2, mouthW: 13, legs: [0, 0] as [number, number], shake: 0, ...pose };
  const aB = { ...D_ARM, ...(P.aB || {}) };
  const aF = { ...D_ARM, sh: -4, el: 6, ...(P.aF || {}) };
  const skin = `url(#${id}sk)`;
  const skinFlat = "#DFA27C";
  const skinD = "#B9785A";
  const hair = look.hair ?? "#1C1F26";
  const [shA, shB, cobD] = look.shirt ?? ["#4F91FA", "#2F6FE0", "#2563EB"];
  return (
    <svg width={340 * s} height={640 * s} viewBox="-170 -600 340 640" style={{ position: "absolute", left: x - 170 * s + P.shake, top: y - 600 * s, overflow: "visible", ...style }}>
      <defs>
        <linearGradient id={`${id}sk`} x1="0" y1="0" x2="0.4" y2="1">
          <stop offset="0" stopColor="#E7B08A" />
          <stop offset="1" stopColor="#D29269" />
        </linearGradient>
        <linearGradient id={`${id}cb`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={shA} />
          <stop offset="1" stopColor={shB} />
        </linearGradient>
      </defs>
      <g transform={`scale(${flip ? -1 : 1},1) translate(0,${P.bob})`}>
        {/* legs */}
        <g transform={`rotate(${P.legs[0]} -24 -236)`}>
          <path d="M-46,-240 C-48,-150 -44,-70 -42,-14 L-12,-14 C-11,-80 -8,-160 -4,-240 Z" fill="#2B3A55" stroke="#1E2A40" strokeWidth={2} />
          <path d="M-44,-18 C-52,-6 -46,4 -26,4 C-10,4 -6,-2 -9,-18 Z" fill="#F3F4F6" stroke="#9CA3AF" strokeWidth={2} />
        </g>
        <g transform={`rotate(${P.legs[1]} 24 -236)`}>
          <path d="M46,-240 C48,-150 44,-70 42,-14 L12,-14 C11,-80 8,-160 4,-240 Z" fill="#2B3A55" stroke="#1E2A40" strokeWidth={2} />
          <path d="M44,-18 C52,-6 46,4 26,4 C10,4 6,-2 9,-18 Z" fill="#F3F4F6" stroke="#9CA3AF" strokeWidth={2} />
        </g>
        <path d="M-56,-254 C-58,-240 -56,-232 -50,-226 L50,-226 C56,-232 58,-240 56,-254 Z" fill="#24324B" />
        {/* torso (breathing) */}
        <g transform={`translate(0,-232) rotate(${P.tilt}) scale(1,${P.breathe}) translate(0,232)`}>
          <ArmG side={-1} shX={64} shY={-396} a={aB} sleeve={`url(#${id}cb)`} sleeveD={cobD} skin={skin} skinD={skinD} />
          <path d="M-60,-404 C-68,-330 -62,-270 -54,-226 C-20,-216 20,-216 54,-226 C62,-270 68,-330 60,-404 C30,-418 -30,-418 -60,-404 Z" fill="#F4F6FA" stroke="#D5DAE3" strokeWidth={2} />
          {P.back ? (
            <path d="M-68,-406 C-86,-396 -82,-320 -72,-270 C-68,-250 -64,-234 -60,-222 C-20,-212 20,-212 60,-222 C64,-234 68,-250 72,-270 C82,-320 86,-396 68,-406 C34,-422 -34,-422 -68,-406 Z" fill={`url(#${id}cb)`} stroke={cobD} strokeWidth={2} />
          ) : (
            <>
              <path d="M-66,-408 C-84,-398 -80,-330 -70,-280 C-66,-255 -62,-236 -58,-222 C-42,-218 -28,-218 -20,-220 C-24,-280 -26,-350 -28,-402 C-40,-414 -54,-414 -66,-408 Z" fill={`url(#${id}cb)`} stroke={cobD} strokeWidth={2} />
              <path d="M66,-408 C84,-398 80,-330 70,-280 C66,-255 62,-236 58,-222 C42,-218 28,-218 20,-220 C24,-280 26,-350 28,-402 C40,-414 54,-414 66,-408 Z" fill={`url(#${id}cb)`} stroke={cobD} strokeWidth={2} />
              <path d="M-28,-404 C-36,-396 -40,-384 -38,-372 L-22,-388 Z" fill={cobD} />
              <path d="M28,-404 C36,-396 40,-384 38,-372 L22,-388 Z" fill={cobD} />
              <path d="M44,-360 C50,-361 56,-360 60,-358 L59,-344 C54,-345 49,-346 44,-345 Z" fill={cobD} opacity={0.7} />
            </>
          )}
          {/* neck */}
          <path d="M-15,-432 C-15,-416 -13,-406 -11,-398 C-4,-392 4,-392 11,-398 C13,-406 15,-416 15,-432 Z" fill={skinD} />
          {/* head group */}
          <g transform={`translate(0,${P.nod}) rotate(${P.head} 0 -420)`}>
            <path d="M-47,-490 C-60,-494 -62,-468 -47,-462 Z" fill={skin} stroke={skinD} strokeWidth={2} />
            <path d="M47,-490 C60,-494 62,-468 47,-462 Z" fill={skin} stroke={skinD} strokeWidth={2} />
            <path d="M-48,-482 C-50,-522 -26,-544 0,-544 C26,-544 50,-522 48,-482 C47,-450 30,-422 0,-420 C-30,-422 -47,-450 -48,-482 Z" fill={skin} stroke={skinD} strokeWidth={2} />
            {P.back ? (
              <path d="M-51,-480 C-54,-530 -26,-566 2,-566 C32,-566 56,-530 51,-480 C49,-458 38,-440 26,-434 C10,-430 -10,-430 -26,-434 C-38,-440 -49,-458 -51,-480 Z" fill={hair} />
            ) : (
              <g>
                {/* face-base */}
                <ellipse cx={-28} cy={-458} rx={9} ry={6} fill="#F08C7A" opacity={0.18 + 0.15 * Math.max(0, P.smile)} />
                <ellipse cx={30} cy={-458} rx={9} ry={6} fill="#F08C7A" opacity={0.18 + 0.15 * Math.max(0, P.smile)} />
                {/* eyes-group */}
                <Eye cx={-18} cy={-484} lx={P.lookX} ly={P.lookY} blink={P.blink} squint={P.squint} skin={skinFlat} lash={hair} />
                <Eye cx={20} cy={-484} lx={P.lookX} ly={P.lookY} blink={P.blink} squint={P.squint} skin={skinFlat} lash={hair} />
                {/* brows */}
                <path d="M-30,-502 C-24,-508 -14,-509 -7,-505" transform={`translate(0,${-P.brow * 5 - P.browTilt * 4}) rotate(${-P.browTilt * 10} -18 -505)`} fill="none" stroke={hair} strokeWidth={5} strokeLinecap="round" />
                <path d="M8,-505 C15,-509 25,-508 31,-502" transform={`translate(0,${-P.brow * 5 + P.browTilt * 3}) rotate(${P.browTilt * 6} 20 -505)`} fill="none" stroke={hair} strokeWidth={5} strokeLinecap="round" />
                <path d="M3,-482 C1,-472 -3,-466 2,-463 C5,-462 8,-463 9,-465" fill="none" stroke={skinD} strokeWidth={2.6} strokeLinecap="round" />
                <Mouth cx={2} cy={-446} hw={P.mouthW} open={P.open} smile={P.smile} lip="#9A4A3A" />
                {/* hair-front: side part */}
                <path d="M-52,-478 C-60,-536 -30,-566 4,-564 C40,-562 62,-532 52,-478 C50,-498 46,-510 40,-518 C24,-508 0,-512 -16,-526 C-30,-514 -42,-502 -48,-476 Z" fill={hair} />
                <path d="M-16,-526 C2,-548 34,-548 48,-520 C36,-530 12,-532 -16,-526 Z" fill={look.hairHi ?? "#2E3440"} />
              </g>
            )}
          </g>
          <ArmG side={1} shX={64} shY={-396} a={aF} sleeve={`url(#${id}cb)`} sleeveD={cobD} skin={skin} skinD={skinD} watch />
        </g>
      </g>
    </svg>
  );
};

/* ===================================================================== SAMOSA WALE BHAIYA (~45) */
const GAMCHA_PANEL = "M22,-390 C28,-350 32,-310 34,-272 L64,-276 C62,-310 58,-350 50,-390 Z";

/** forward kinematics for Bhaiya's arms (character space): where the hand and the held jhara bowl end up */
const rotV = (len: number, deg: number) => {
  const r = (deg * Math.PI) / 180;
  return [-len * Math.sin(r), len * Math.cos(r)];
};
export const bhaiyaReach = (side: 1 | -1, a: Arm, tilt = 0, bob = 0, itemLen = 128) => {
  const up = rotV(84, a.sh);
  const fo = rotV(70, a.sh + a.el);
  const hand = [84 * side + up[0] + fo[0], -392 + up[1] + fo[1]];
  const it = rotV(itemLen, a.hr == null ? a.sh + a.el : a.hr);
  const tip = [hand[0] + it[0], hand[1] + it[1]];
  const r = (tilt * Math.PI) / 180;
  const T = ([x, y]: number[]) => [x * Math.cos(r) - (y + 60) * Math.sin(r), x * Math.sin(r) + (y + 60) * Math.cos(r) - 60 + bob];
  return { hand: T(hand), tip: T(tip) };
};
export const Bhaiya: React.FC<{ x: number; y: number; s: number; pose: CharPose; id: string; look?: Look; style?: React.CSSProperties }> = ({ x, y, s, pose, id, look = {}, style }) => {
  const P = { breathe: 1, tilt: 0, bob: 0, head: 0, nod: 0, lookX: 0, lookY: 0, blink: 0, squint: 0, brow: 0, browTilt: 0, open: 0, smile: 0.4, mouthW: 15, shake: 0, ...pose };
  const aB = { ...D_ARM, ...(P.aB || {}) };
  const aF = { ...D_ARM, sh: -4, el: 6, ...(P.aF || {}) };
  const skin = `url(#${id}sk)`;
  const skinFlat = "#CF946D";
  const skinD = "#A56A47";
  const [kurta, , kurtaD] = look.shirt ?? ["#F8F2E4", "#F8F2E4", "#DDD2BA"];
  const [gaA, gaB, gaD] = look.scarf ?? ["#E07A52", "#C55A35", "#A94A2A"];
  const sm = Math.max(0, P.smile);
  const b = P.breathe;
  return (
    <svg width={380 * s} height={640 * s} viewBox="-190 -600 380 640" style={{ position: "absolute", left: x - 190 * s + P.shake, top: y - 600 * s, overflow: "visible", ...style }}>
      <defs>
        <linearGradient id={`${id}sk`} x1="0" y1="0" x2="0.4" y2="1">
          <stop offset="0" stopColor="#D9A07A" />
          <stop offset="1" stopColor="#BF7E55" />
        </linearGradient>
        <linearGradient id={`${id}ga`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={gaA} />
          <stop offset="1" stopColor={gaB} />
        </linearGradient>
        <clipPath id={`${id}gc`}>
          <path d={GAMCHA_PANEL} />
        </clipPath>
        <filter id={`${id}as`} x="-40%" y="-20%" width="180%" height="150%">
          <feDropShadow dx="0" dy="4" stdDeviation="3.5" floodColor="#5A3A1E" floodOpacity="0.32" />
        </filter>
      </defs>
      <g transform={`translate(0,${P.bob}) rotate(${P.tilt} 0 -60)`}>
        {/* kurta + belly (breathing) */}
        <g transform={`translate(0,-150) scale(${b},${1 + (b - 1) * 0.4}) translate(0,150)`}>
          <path d="M-82,-402 C-108,-380 -116,-300 -116,-240 C-116,-180 -104,-120 -96,-40 L96,-40 C104,-120 116,-180 116,-240 C116,-300 108,-380 82,-402 C42,-418 -42,-418 -82,-402 Z" fill={kurta} stroke={kurtaD} strokeWidth={2.5} />
          <path d="M-60,-250 C-40,-230 40,-230 60,-250" fill="none" stroke={kurtaD} strokeWidth={2} opacity={0.6} />
          <path d="M0,-404 C-1,-370 -1,-340 0,-310" fill="none" stroke={kurtaD} strokeWidth={3} />
          {[-388, -364, -340].map((yy) => (
            <circle key={yy} cx={0} cy={yy} r={4} fill="#C9B27E" />
          ))}
        </g>
        {/* neck */}
        <path d="M-22,-430 C-22,-414 -20,-404 -18,-396 C-8,-388 8,-388 18,-396 C20,-404 22,-414 22,-430 Z" fill={skinD} />
        {/* gamcha, part 1: the checked panel hanging down his chest (screen right) — arms pass in front of it */}
        <path d={GAMCHA_PANEL} fill={`url(#${id}ga)`} stroke={gaD} strokeWidth={2} />
        <g clipPath={`url(#${id}gc)`} fill="none" stroke="#FBE3C8" strokeWidth={3.2} opacity={0.85}>
          <path d="M28,-400 L40,-262 M40,-400 L52,-262" />
          <path d="M10,-352 L80,-356 M10,-322 L80,-326 M10,-292 L80,-296" />
        </g>
        {[37, 43, 49, 55, 61].map((fx, i) => (
          <path key={fx} d={`M${fx},${-272 - i * 0.8} L${fx + 0.5},${-262 - i * 0.8}`} stroke={gaB} strokeWidth={2.6} strokeLinecap="round" />
        ))}
        {/* arms in FRONT of the belly (drop shadow separates the cream sleeves from the cream kurta) */}
        <g filter={`url(#${id}as)`}>
          <ArmG side={-1} shX={84} shY={-392} a={aB} sleeve={kurta} sleeveD={kurtaD} skin={skin} skinD={skinD} rolled thick={1.15} />
          <ArmG side={1} shX={84} shY={-392} a={aF} sleeve={kurta} sleeveD={kurtaD} skin={skin} skinD={skinD} rolled thick={1.15} />
        </g>
        {/* gamcha, part 2: the fold draped over his left shoulder, on top of the shoulder cap */}
        <path d="M14,-408 C40,-421 84,-419 104,-398 C110,-390 109,-380 101,-375 C86,-384 66,-388 50,-386 L22,-386 C18,-393 14,-400 14,-408 Z" fill={`url(#${id}ga)`} stroke={gaD} strokeWidth={2} />
        <path d="M26,-404 C50,-412 80,-410 98,-394 M30,-396 C54,-402 78,-400 94,-386" fill="none" stroke="#FBE3C8" strokeWidth={3} opacity={0.75} />
        {/* head group */}
        <g transform={`translate(0,${P.nod}) rotate(${P.head} 0 -414)`}>
          <path d="M-57,-492 C-71,-496 -73,-466 -57,-460 Z" fill={skin} stroke={skinD} strokeWidth={2} />
          <path d="M57,-492 C71,-496 73,-466 57,-460 Z" fill={skin} stroke={skinD} strokeWidth={2} />
          <path d="M-58,-480 C-60,-528 -30,-552 0,-552 C30,-552 60,-528 58,-480 C57,-440 34,-412 0,-410 C-34,-412 -57,-440 -58,-480 Z" fill={skin} stroke={skinD} strokeWidth={2} />
          {/* salt-pepper hair, receding */}
          <path d="M-58,-484 C-63,-520 -50,-540 -34,-546 C-44,-530 -50,-510 -52,-486 Z" fill={look.hair ?? "#6B6B72"} />
          <path d="M58,-484 C63,-520 50,-540 34,-546 C44,-530 50,-510 52,-486 Z" fill={look.hair ?? "#6B6B72"} />
          <path d="M-36,-546 C-18,-560 18,-560 36,-546 C18,-552 -18,-552 -36,-546 Z" fill={look.hairHi ?? "#7C7C84"} />
          <path d="M-56,-500 C-55,-512 -52,-522 -46,-530 M56,-500 C55,-512 52,-522 46,-530" fill="none" stroke="#C8C8CE" strokeWidth={2} opacity={0.8} />
          {/* face-base: cheeks lift on smile */}
          <g transform={`translate(0,${-3 * sm})`}>
            <ellipse cx={-34} cy={-456} rx={12} ry={8} fill="#E57A63" opacity={0.18 + 0.18 * sm} />
            <ellipse cx={34} cy={-456} rx={12} ry={8} fill="#E57A63" opacity={0.18 + 0.18 * sm} />
          </g>
          {/* smile wrinkles */}
          <g opacity={0.35 + 0.65 * sm} fill="none" stroke={skinD} strokeWidth={2.2} strokeLinecap="round">
            <path d="M-38,-492 C-42,-490 -44,-486 -45,-482 M-37,-484 C-41,-482 -43,-478 -43,-475" />
            <path d="M38,-492 C42,-490 44,-486 45,-482 M37,-484 C41,-482 43,-478 43,-475" />
            <path d={`M-24,-462 C-30,-452 -30,-442 -26,-432`} />
            <path d={`M24,-462 C30,-452 30,-442 26,-432`} />
          </g>
          <Eye cx={-21} cy={-488} lx={P.lookX} ly={P.lookY} blink={P.blink} squint={P.squint} skin={skinFlat} rx={9.5} lash="#3A3A40" />
          <Eye cx={21} cy={-488} lx={P.lookX} ly={P.lookY} blink={P.blink} squint={P.squint} skin={skinFlat} rx={9.5} lash="#3A3A40" />
          {/* bushy brows */}
          <path d="M-36,-506 C-28,-514 -16,-515 -8,-509" transform={`translate(0,${-P.brow * 5})`} fill="none" stroke="#55555C" strokeWidth={8} strokeLinecap="round" />
          <path d="M8,-509 C16,-515 28,-514 36,-506" transform={`translate(0,${-P.brow * 5})`} fill="none" stroke="#55555C" strokeWidth={8} strokeLinecap="round" />
          <path d="M2,-488 C-2,-474 -7,-466 -1,-461 C4,-458 10,-460 12,-464" fill="none" stroke={skinD} strokeWidth={3} strokeLinecap="round" />
          <Mouth cx={1} cy={-438} hw={P.mouthW} open={P.open} smile={P.smile} lip="#8A3F30" />
          {/* moustache lifts on smile */}
          <g transform={`translate(1,${-452 - 2.5 * sm}) scale(${1 + 0.06 * sm},1) translate(-1,452)`}>
            <path d="M-34,-448 C-26,-464 -8,-466 1,-457 C10,-466 28,-464 36,-448 C26,-452 12,-450 1,-447 C-10,-450 -24,-452 -34,-448 Z" fill="#5C5C63" />
            <path d="M-26,-455 C-20,-459 -12,-460 -6,-456 M8,-456 C14,-460 22,-459 28,-455" fill="none" stroke="#B5B5BD" strokeWidth={2} opacity={0.9} />
          </g>
        </g>
      </g>
    </svg>
  );
};

/** steel jhara (skimmer) held in a hand: handle points along +y */
export const Jhara: React.FC = () => (
  <g>
    <path d="M-3,0 C-3,40 -2,80 -2,112 L2,112 C2,80 3,40 3,0 Z" fill="#B8BEC8" stroke="#7B8494" strokeWidth={1.5} />
    <path d="M-26,128 C-26,110 26,110 26,128 C26,146 -26,146 -26,128 Z" fill="#D3D8E0" stroke="#7B8494" strokeWidth={2} />
    {[-14, -5, 4, 13].map((dx) => [120, 128, 136].map((dy) => <circle key={`${dx}${dy}`} cx={dx + (dy === 128 ? 4 : 0)} cy={dy} r={2.2} fill="#8A93A3" />))}
  </g>
);

/* ===================================================================== idle helpers */
/** blinks every 2.7 / 3.9 / 2.2 s (cycle 8.8 s) */
export const blinkAt = (t: number, off = 0) => {
  const c = (t + off) % 8.8;
  const marks = [2.7, 6.6, 8.8];
  let best = 99;
  for (const m of marks) best = Math.min(best, Math.abs(c - m), Math.abs(c + 8.8 - m));
  return best < 0.07 ? 1 : best < 0.13 ? 1 - (best - 0.07) / 0.06 : 0;
};
export const nikBreath = (t: number) => 1 + 0.0075 * (1 - Math.cos((2 * Math.PI * t) / 1.8));
export const nikDrift = (t: number) => 1.5 * Math.sin((2 * Math.PI * t) / 2.6);
export const bhaiBreath = (t: number) => 1 + 0.01 * (1 - Math.cos((2 * Math.PI * t) / 1.6));
export const bhaiSway = (t: number) => 2 * Math.sin((2 * Math.PI * t) / 3.4);
