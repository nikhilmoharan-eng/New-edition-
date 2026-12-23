import React from "react";
import { Easing } from "remotion";
import { Arm, ArmG, blinkAt, Eye, Mouth } from "../inflation/Characters";
import { INOUT, lerp, p } from "../storykit/kit";

/*
 * Cast of "Flat Rate vs Reducing Balance": Landlord Uncle, Nikhil and three roommates on ONE parametric rig.
 *   legs   two-bone IK to world-space feet; walks are planned as footprints, so a planted foot never slides
 *   arms   two-bone IK to hand targets (paths in time); the wrist follows the forearm 0.11 s late
 *   body   pelvis → chest (0.04 s) → head (0.09 s) → hair (0.14 s) lag chain
 * Character space: feet at (0,0), y up is negative, about 560 units tall.
 */
type Pt = [number, number];
const RAD = Math.PI / 180;
const cl = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (v: number) => {
  const x = cl(v);
  return x * x * (3 - 2 * x);
};

/** law-of-cosines IK with a soft limit near full extension, so a joint never snaps straight */
export const solveTwoBoneIK = (s: Pt, e: Pt, l1: number, l2: number, bend: 1 | -1) => {
  const dx = e[0] - s[0];
  const dy = e[1] - s[1];
  const L = l1 + l2;
  let d = Math.max(Math.hypot(dx, dy), Math.abs(l1 - l2) + 2);
  const soft = 0.985 * L;
  if (d > soft) d = soft + 0.012 * L * (1 - Math.exp(-(d - soft) / (0.012 * L)));
  const base = Math.atan2(dy, dx);
  const a = Math.acos(cl((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1));
  const mid: Pt = [s[0] + l1 * Math.cos(base + bend * a), s[1] + l1 * Math.sin(base + bend * a)];
  const end: Pt = [s[0] + d * Math.cos(base), s[1] + d * Math.sin(base)];
  return { mid, end };
};
/** rig angle of a bone (0 = hanging straight down) */
const ang = (a: Pt, b: Pt) => Math.atan2(-(b[0] - a[0]), b[1] - a[1]) / RAD;
const norm = (d: number) => ((((d + 180) % 360) + 360) % 360) - 180;

/* ===================================================================== WALK (footprints) */
type Foot = { x: number; lift: number; rot: number };
export type Gait = { x: number; feet: [Foot, Foot]; bob: number; squash: number; vel: number; dir: 1 | -1; swing: number };
export type WalkPlan = { x0: number; x1: number; t0: number; t1: number; steps: number; ramp?: number };
/** body and feet for a walk of `steps` steps; every footprint is fixed in advance, the foot only moves while it swings */
export const walkAt = (t: number, w: WalkPlan): Gait => {
  const D = w.x1 - w.x0;
  const dir = D < 0 ? -1 : 1;
  const dur = w.t1 - w.t0;
  const r = Math.min(0.5, (w.ramp ?? 0.4) / dur);
  const v = cl((t - w.t0) / dur);
  const area = 1 - r;
  const u = v < r ? (v * v) / (2 * r) / area : v > 1 - r ? 1 - ((1 - v) * (1 - v)) / (2 * r) / area : (v - r / 2) / area;
  const vel = v <= 0 || v >= 1 ? 0 : smooth(Math.min(v, 1 - v) / r);
  const N = w.steps;
  const k = Math.min(N - 1, Math.floor(u * N));
  const f = u >= 1 ? 1 : u * N - k;
  const plant = (j: number) => (j < 0 ? w.x0 : j >= N - 2 ? w.x1 : w.x0 + (D * (j + 1.6)) / N);
  const foot = (i: number): Foot => {
    const prev = [k - 1, k - 2, k - 3].find((j) => j % 2 === i && j >= 0) ?? -1;
    if (k % 2 === i && u < 1 && u > 0) {
      const rot = -24 * (1 - smooth(f / 0.55)) * (k > 1 ? 1 : smooth(f / 0.12)) + (k < N - 2 ? 17 : 0) * smooth((f - 0.55) / 0.35);
      return { x: lerp(plant(prev), plant(k), smooth(f)), lift: Math.sin(Math.PI * f) * 24, rot };
    }
    if (u >= 1) return { x: w.x1, lift: 0, rot: 0 };
    const landed = prev === k - 1 && prev >= 0 ? 17 * (1 - smooth(f / 0.22)) * (prev < N - 2 ? 1 : 0) : 0; // heel strike → flat
    const push = k + 1 < N && prev !== -1 ? -24 * smooth((f - 0.72) / 0.28) : 0; // heel lifts before the toe leaves
    return { x: plant(prev), lift: 0, rot: landed + push };
  };
  const feet: [Foot, Foot] = [foot(0), foot(1)];
  const wave = Math.cos(2 * Math.PI * (f - 0.14));
  return { x: w.x0 + D * u, feet, bob: 3 * wave * vel, squash: 1 - 0.014 * wave * vel, vel, dir, swing: D === 0 ? 0 : cl((feet[0].x - feet[1].x) / (Math.abs(D / N) * 1.4), -1, 1) };
};

/* ===================================================================== ACTING HELPERS */
/** hand path through keys [time, x, y]: small dip against the move, an arc, a 6 % overshoot, settle */
export const reach = (keys: [number, number, number][], dur = 0.42) => (t: number): Pt => {
  let i = 0;
  while (i < keys.length - 1 && t >= keys[i + 1][0]) i++;
  if (i === 0) return [keys[0][1], keys[0][2]];
  const [ta, ax, ay] = [keys[i][0], keys[i - 1][1], keys[i - 1][2]];
  const [, bx, by] = keys[i];
  const dist = Math.hypot(bx - ax, by - ay);
  const u = p(t, ta + 0.08, dur, Easing.bezier(0.45, 0, 0.15, 1));
  const over = 0.06 * Math.sin(Math.PI * cl((t - ta - 0.08 - dur * 0.8) / 0.3));
  const dip = Math.min(14, dist * 0.12) * Math.sin(Math.PI * cl((t - ta) / 0.22));
  const arc = 4 * u * (1 - u) * dist * 0.16;
  return [lerp(ax, bx, u + over), lerp(ay, by, u + over) - arc + dip];
};
/** eye-lead: pupils move first (0.07 s), a blink covers the move, the head follows 0.08 s later */
export const gaze = (t: number, keys: [number, number, number][], blinkOff = 0) => {
  let i = 0;
  while (i < keys.length - 1 && t >= keys[i + 1][0]) i++;
  const [ta, bx, by] = keys[i];
  const [, ax, ay] = keys[Math.max(0, i - 1)];
  const eye = i === 0 ? 1 : p(t, ta, 0.09, INOUT);
  const head = i === 0 ? 1 : p(t, ta + 0.08, 0.34, INOUT);
  const cover = i === 0 ? 0 : Math.sin(Math.PI * cl((t - ta - 0.05) / 0.16));
  const turn = lerp(ax, bx, head);
  const x = lerp(ax, bx, eye);
  // once the head has turned, the eyes relax back toward the centre
  return { lookX: cl(x - turn * 0.35, -1, 1), lookY: lerp(ay, by, eye), turn, blink: Math.max(cover, blinkAt(t, blinkOff)) };
};
export const breath = (t: number, ph = 0) => 0.5 - 0.5 * Math.cos(2 * Math.PI * (0.28 * t + ph));
export const sway = (t: number, ph = 0) => Math.sin(2 * Math.PI * (0.14 * t + ph));

/* ===================================================================== LOOKS */
export type Who = "nikhil" | "uncle" | "rohan" | "aman" | "kabir";
type Body = { w: number; b: number; hw: number; thick: number; skin: [string, string, string]; hair: string; top: [string, string, string]; pants: [string, string]; shoe: [string, string]; rolled: boolean; round?: boolean };
const LOOK: Record<Who, Body> = {
  nikhil: { w: 62, b: 62, hw: 56, thick: 1, skin: ["#E7B08A", "#D09068", "#B9785A"], hair: "#1C1F26", top: ["#5A9BFB", "#2F6FE0", "#2563EB"], pants: ["#2B3A55", "#1A253A"], shoe: ["#F3F4F6", "#9CA3AF"], rolled: true },
  uncle: { w: 74, b: 94, hw: 70, thick: 1.14, skin: ["#DDA179", "#C2835B", "#9C6442"], hair: "#4B5563", top: ["#FBF6EA", "#E9DFC9", "#CFC2A4"], pants: ["#33333A", "#1D1D22"], shoe: ["#6B4226", "#43270F"], rolled: true, round: true },
  rohan: { w: 60, b: 60, hw: 56, thick: 1.02, skin: ["#D9A079", "#C08059", "#9A6242"], hair: "#231A17", top: ["#4BA27F", "#2F7A5C", "#246349"], pants: ["#3B4252", "#262B38"], shoe: ["#E8ECF3", "#8E97A8"], rolled: false },
  aman: { w: 63, b: 66, hw: 58, thick: 1, skin: ["#EBB993", "#D69A70", "#B37A55"], hair: "#2B211C", top: ["#EBB03A", "#C98718", "#A56C10"], pants: ["#4A5A78", "#33405A"], shoe: ["#C64B2E", "#8A2F1A"], rolled: true },
  kabir: { w: 72, b: 62, hw: 56, thick: 1.1, skin: ["#CF9670", "#B4764F", "#8C5738"], hair: "#17171B", top: ["#B5495A", "#8C3141", "#6E2332"], pants: ["#D3C3A3", "#A8987A"], shoe: ["#2B2F3A", "#15171E"], rolled: true },
};

export type ArmSpec = { path?: (t: number) => Pt; bend?: 1 | -1; sh?: number; el?: number; hand?: Arm["hand"]; hr?: number; item?: React.ReactNode };
export type Acting = {
  lean?: number;
  head?: number;
  nod?: number;
  lookX?: number;
  lookY?: number;
  turn?: number;
  blink?: number;
  squint?: number;
  brow?: number;
  browTilt?: number;
  open?: number;
  smile?: number;
  mouthW?: number;
  bob?: number;
  squash?: number;
  /** screen-left / screen-right arm */
  L?: ArmSpec;
  R?: ArmSpec;
};

const capsule = (a: Pt, b: Pt, r1: number, r2: number) => {
  const th = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const n: Pt = [-Math.sin(th), Math.cos(th)];
  const q = (pt: Pt, r: number, s: number) => `${(pt[0] + n[0] * r * s).toFixed(2)},${(pt[1] + n[1] * r * s).toFixed(2)}`;
  return `M${q(a, r1, 1)} L${q(b, r2, 1)} A${r2},${r2} 0 0 0 ${q(b, r2, -1)} L${q(a, r1, -1)} A${r1},${r1} 0 0 0 ${q(a, r1, 1)} Z`;
};

const HIP_Y = -238;
const HIP_X = 21;
const THIGH = 114;
const SHIN = 111;
const Leg: React.FC<{ hip: Pt; foot: Foot; fx: number; dir: number; side: 1 | -1; pants: [string, string]; shoe: [string, string]; k: number }> = ({ hip, foot, fx, dir, side, pants, shoe, k }) => {
  // the ankle rides up as the heel lifts, so the toe stays on the ground
  const heel = foot.rot < 0 ? Math.sin(-foot.rot * RAD) * 26 : 0;
  const ankle: Pt = [fx + (dir || side) * (foot.rot < 0 ? heel * 0.35 : 0), -17 - foot.lift - heel];
  const { mid, end } = solveTwoBoneIK(hip, ankle, THIGH, SHIN, (dir === 0 ? -side : -dir) as 1 | -1);
  const d1 = capsule(hip, mid, 25 * k, 19 * k);
  const d2 = capsule(mid, end, 18.5 * k, 14 * k);
  const fd = dir || side;
  return (
    <g>
      <g transform={`translate(${end[0]},${end[1]}) scale(${fd},1) rotate(${-foot.rot})`}>
        <path d="M-15,-6 C-18,8 -17,17 -8,17 L26,17 C36,17 36,6 24,2 C14,-2 13,-8 12,-10 Z" fill={shoe[0]} stroke={shoe[1]} strokeWidth={2.5} strokeLinejoin="round" />
        <path d="M-16,13 L31,13" stroke={shoe[1]} strokeWidth={3} strokeLinecap="round" />
      </g>
      <path d={d1} fill={pants[1]} stroke={pants[1]} strokeWidth={4} />
      <path d={d2} fill={pants[1]} stroke={pants[1]} strokeWidth={4} />
      <path d={d1} fill={pants[0]} />
      <path d={d2} fill={pants[0]} />
    </g>
  );
};

const Torso: React.FC<{ who: Who; b: Body; id: string }> = ({ who, b, id }) => {
  const fill = `url(#${id}tp)`;
  const o = b.top[2];
  const shape = `M${-b.w},-400 C${-b.w - 12},-372 ${-b.b - 3},-318 ${-b.b},-276 C${-b.b + 2},-250 ${-b.hw - 3},-236 ${-b.hw},-220 C-24,-211 24,-211 ${b.hw},-220 C${b.hw + 3},-236 ${b.b - 2},-250 ${b.b},-276 C${b.b + 3},-318 ${b.w + 12},-372 ${b.w},-400 C30,-418 -30,-418 ${-b.w},-400 Z`;
  if (who === "nikhil")
    return (
      <g>
        <path d="M-60,-404 C-68,-330 -62,-270 -54,-222 C-20,-212 20,-212 54,-222 C62,-270 68,-330 60,-404 C30,-418 -30,-418 -60,-404 Z" fill="#F4F6FA" stroke="#D5DAE3" strokeWidth={2} />
        {[1, -1].map((s) => (
          <g key={s} transform={`scale(${s},1)`}>
            <path d="M-66,-408 C-84,-398 -80,-330 -70,-280 C-66,-255 -62,-236 -58,-218 C-42,-213 -28,-213 -20,-216 C-24,-280 -26,-350 -28,-402 C-40,-414 -54,-414 -66,-408 Z" fill={fill} stroke={o} strokeWidth={2} />
            <path d="M-28,-404 C-36,-396 -40,-384 -38,-372 L-22,-388 Z" fill={o} />
            <path d="M-25,-370 C-24,-320 -22,-270 -21,-222" stroke="rgba(255,255,255,0.35)" strokeWidth={1.8} fill="none" strokeDasharray="5 4" />
          </g>
        ))}
      </g>
    );
  return (
    <g>
      {who === "rohan" && <path d="M-40,-398 C-46,-432 46,-432 40,-398 C24,-384 -24,-384 -40,-398 Z" fill={b.top[1]} stroke={o} strokeWidth={2} />}
      <path d={shape} fill={fill} stroke={o} strokeWidth={2.5} />
      {who === "uncle" && (
        <g fill="none" stroke={o} strokeWidth={2.4} strokeLinecap="round">
          <path d="M0,-398 C2,-340 3,-280 0,-216" />
          {[-374, -340, -306, -272, -240].map((y, i) => (
            <circle key={y} cx={6} cy={y} r={3.4} fill="#B89A5E" stroke="none" opacity={i === 0 ? 0 : 1} />
          ))}
          {[1, -1].map((s) => (
            <g key={s} transform={`scale(${s},1)`}>
              <path d="M2,-398 L-30,-408 C-38,-398 -38,-388 -34,-380 Z" fill={b.top[0]} />
              <path d="M-62,-352 L-22,-352 L-23,-308 C-34,-303 -50,-303 -61,-308 Z" fill={b.top[1]} opacity={0.75} />
              <path d="M-64,-354 L-20,-354 L-21,-340 L-42,-332 L-63,-340 Z" fill={b.top[0]} />
            </g>
          ))}
          <path d="M50,-366 L50,-344" stroke="#D9A23A" strokeWidth={4.5} />
          <path d="M-70,-262 C-40,-246 40,-246 70,-262" opacity={0.5} />
        </g>
      )}
      {who === "rohan" && (
        <g fill="none" stroke={o} strokeWidth={2.4} strokeLinecap="round">
          <path d="M-34,-290 L34,-290 L44,-244 L-44,-244 Z" fill={b.top[1]} strokeLinejoin="round" />
          <path d="M-12,-396 L-14,-352 M12,-396 L14,-356" stroke="#E8F3EC" strokeWidth={3} />
        </g>
      )}
      {who === "aman" && (
        <g fill="none">
          <path d="M-22,-407 C-14,-390 14,-390 22,-407" stroke={o} strokeWidth={5} />
          <path d="M-46,-406 C-52,-360 -52,-320 -46,-280 M46,-406 C52,-360 52,-320 46,-280" stroke="#3A4256" strokeWidth={11} strokeLinecap="round" />
        </g>
      )}
      {who === "kabir" && (
        <g stroke={o} strokeWidth={2.4} strokeLinejoin="round">
          <path d="M0,-396 L0,-346" fill="none" />
          <path d="M0,-394 L-26,-410 L-34,-388 L-14,-374 Z M0,-394 L26,-410 L34,-388 L14,-374 Z" fill="#E9D8DB" />
        </g>
      )}
      {/* warm rim light on the sun side */}
      <path d={`M${-b.w + 2},-398 C${-b.w - 9},-372 ${-b.b},-318 ${-b.b + 3},-276`} fill="none" stroke="#FFF1C1" strokeWidth={2.5} opacity={0.55} />
    </g>
  );
};

const Head: React.FC<{ who: Who; b: Body; id: string; a: Acting; hairLag: number; t: number }> = ({ who, b, id, a, hairLag, t }) => {
  const skin = `url(#${id}sk)`;
  const [sL, , sD] = b.skin;
  const tx = (a.turn ?? 0) * 9; // 3/4 turn: the features travel across the face, the far ear tucks away
  const sm = Math.max(0, a.smile ?? 0.2);
  const lx = a.lookX ?? 0;
  const ly = a.lookY ?? 0;
  const brow = a.brow ?? 0;
  const bt = a.browTilt ?? 0;
  const bl = a.blink ?? 0;
  const sq = a.squint ?? 0;
  const E0 = b.round ? 58 : 48;
  const ear = (s: 1 | -1) => <path key={s} d={`M${s * (E0 - 1) - tx * 0.5},-492 C${s * (E0 + 13) - tx * 0.5},-496 ${s * (E0 + 14) - tx * 0.5},-466 ${s * (E0 - 1) - tx * 0.5},-460 Z`} fill={skin} stroke={sD} strokeWidth={2} />;
  const ex = b.round ? 21 : 19;
  const ey = b.round ? -488 : -484;
  const glasses = who === "uncle" || who === "aman";
  return (
    <g>
      {who === "rohan" && <path d="M-54,-470 C-72,-520 -50,-566 0,-570 C50,-566 72,-520 54,-470 Z" fill={b.hair} />}
      {ear(-1)}
      {ear(1)}
      <path d={b.round ? "M-58,-480 C-60,-528 -30,-552 0,-552 C30,-552 60,-528 58,-480 C57,-438 34,-410 0,-408 C-34,-410 -57,-438 -58,-480 Z" : "M-48,-482 C-50,-522 -26,-544 0,-544 C26,-544 50,-522 48,-482 C47,-450 30,-422 0,-420 C-30,-422 -47,-450 -48,-482 Z"} fill={skin} stroke={sD} strokeWidth={2} />
      {who === "kabir" && <path d="M-46,-466 C-42,-436 -26,-420 0,-419 C26,-420 42,-436 46,-466 C36,-448 22,-442 0,-442 C-22,-442 -36,-448 -46,-466 Z" fill={b.hair} opacity={0.32} />}
      <g transform={`translate(${tx},0)`}>
        <ellipse cx={-ex - 11} cy={-457} rx={10} ry={7} fill="#E8735E" opacity={0.14 + 0.18 * sm} />
        <ellipse cx={ex + 11} cy={-457} rx={10} ry={7} fill="#E8735E" opacity={0.14 + 0.18 * sm} />
        {who === "uncle" && (
          <g opacity={0.3 + 0.6 * sm} fill="none" stroke={sD} strokeWidth={2.2} strokeLinecap="round">
            <path d="M-25,-462 C-31,-452 -31,-442 -27,-432 M25,-462 C31,-452 31,-442 27,-432" />
            <path d="M-20,-526 C-8,-530 8,-530 20,-526" opacity={0.6} />
          </g>
        )}
        <Eye cx={-ex} cy={ey} lx={lx} ly={ly} blink={bl} squint={sq} skin={sL} lash={who === "uncle" ? "#3A3A40" : b.hair} />
        <Eye cx={ex} cy={ey} lx={lx} ly={ly} blink={bl} squint={sq} skin={sL} lash={who === "uncle" ? "#3A3A40" : b.hair} />
        <path d={`M${-ex - 13},${ey - 17} C${-ex - 6},${ey - 24} ${-ex + 5},${ey - 25} ${-ex + 12},${ey - 20}`} transform={`translate(0,${-brow * 6 - bt * 4}) rotate(${-bt * 10} ${-ex} ${ey - 21})`} fill="none" stroke={b.hair} strokeWidth={who === "uncle" ? 7.5 : 5} strokeLinecap="round" />
        <path d={`M${ex - 12},${ey - 20} C${ex - 5},${ey - 25} ${ex + 6},${ey - 24} ${ex + 13},${ey - 17}`} transform={`translate(0,${-brow * 6 + bt * 3}) rotate(${bt * 6} ${ex} ${ey - 21})`} fill="none" stroke={b.hair} strokeWidth={who === "uncle" ? 7.5 : 5} strokeLinecap="round" />
        <path d={`M2,${ey + 2} C0,${ey + 13} -5,${ey + 21} 1,${ey + 25} C5,${ey + 27} 9,${ey + 25} 10,${ey + 22}`} fill="none" stroke={sD} strokeWidth={2.8} strokeLinecap="round" />
        {glasses && (
          <g>
            <g fill="rgba(255,255,255,0.10)" stroke={who === "uncle" ? "#D9A23A" : "#2B2F3A"} strokeWidth={who === "uncle" ? 3 : 3.6}>
              {[-ex, ex].map((cx) => (who === "uncle" ? <path key={cx} d={`M${cx - 15},${ey - 11} L${cx + 15},${ey - 11} C${cx + 18},${ey - 11} ${cx + 18},${ey + 11} ${cx + 13},${ey + 12} L${cx - 13},${ey + 12} C${cx - 18},${ey + 11} ${cx - 18},${ey - 11} ${cx - 15},${ey - 11} Z`} /> : <circle key={cx} cx={cx} cy={ey} r={15.5} />))}
              <path d={`M${-ex + 17},${ey - 2} C-1,${ey - 7} 1,${ey - 7} ${ex - 17},${ey - 2}`} fill="none" />
            </g>
            {[-ex, ex].map((cx) => {
              const g = ((t * 0.22 + 0.35) % 1) * 2.4 - 0.7;
              return g > -0.1 && g < 1.1 ? <path key={cx} d={`M${cx - 10 + 20 * g},${ey - 9} L${cx - 15 + 20 * g},${ey + 9}`} stroke="#fff" strokeWidth={4} opacity={0.5 * Math.sin(Math.PI * cl(g))} strokeLinecap="round" /> : null;
            })}
          </g>
        )}
        <Mouth cx={1} cy={b.round ? -437 : -446} hw={a.mouthW ?? (b.round ? 15 : 13)} open={a.open ?? 0} smile={a.smile ?? 0.2} lip={who === "uncle" ? "#8A3F30" : "#9A4A3A"} />
        {who === "uncle" && (
          <g transform={`translate(1,${-451 - 3 * sm}) scale(${1 + 0.06 * sm},1) translate(-1,451)`}>
            <path d="M-33,-446 C-26,-463 -8,-465 1,-456 C10,-465 28,-463 35,-446 C26,-451 12,-449 1,-446 C-10,-449 -24,-451 -33,-446 Z" fill="#4A4F5A" />
            <path d="M-24,-454 C-18,-458 -12,-459 -6,-455 M8,-455 C14,-459 20,-458 26,-454" fill="none" stroke="#A9AEB9" strokeWidth={2} />
          </g>
        )}
      </g>
      <g transform={`translate(${tx * 0.45 + hairLag * 0.5},0)`}>
        {who === "nikhil" && (
          <>
            <path d="M-52,-478 C-60,-536 -30,-566 4,-564 C40,-562 62,-532 52,-478 C50,-498 46,-510 40,-518 C24,-508 0,-512 -16,-526 C-30,-514 -42,-502 -48,-476 Z" fill={b.hair} />
            <path d="M-16,-526 C2,-548 34,-548 48,-520 C36,-530 12,-532 -16,-526 Z" fill="#2E3440" transform={`rotate(${hairLag * 0.8} -16 -530)`} />
          </>
        )}
        {who === "aman" && <path d="M-51,-480 C-60,-540 -28,-566 2,-565 C36,-564 60,-538 51,-480 C49,-504 40,-516 22,-514 C4,-512 -14,-524 -26,-518 C-40,-512 -48,-500 -51,-480 Z" fill={b.hair} />}
        {who === "kabir" && <path d="M-49,-490 C-54,-536 -28,-558 0,-558 C28,-558 54,-536 49,-490 C47,-512 40,-526 0,-528 C-40,-526 -47,-512 -49,-490 Z" fill={b.hair} />}
        {who === "rohan" && (
          <g fill={b.hair} stroke="#3A2D28" strokeWidth={2}>
            {[[-44, -512, 15], [-34, -532, 18], [-14, -544, 19], [10, -546, 19], [31, -534, 18], [44, -513, 15], [-22, -526, 13], [2, -529, 14], [24, -524, 12]].map(([cx, cy, r], i) => (
              <circle key={i} cx={cx + hairLag * 0.4} cy={cy} r={r} />
            ))}
          </g>
        )}
        {who === "uncle" && (
          <>
            <path d="M-58,-482 C-68,-540 -36,-572 2,-572 C40,-572 68,-540 58,-482 C56,-506 48,-524 36,-532 C14,-542 -16,-542 -36,-532 C-48,-524 -56,-506 -58,-482 Z" fill={b.hair} />
            <path d="M-46,-520 C-40,-546 -20,-560 4,-562 M-30,-534 C-22,-548 0,-554 22,-552 M52,-506 C52,-524 46,-540 36,-548 M-55,-500 C-55,-510 -53,-518 -50,-524" fill="none" stroke="#C9CED8" strokeWidth={2.6} strokeLinecap="round" opacity={0.85} />
          </>
        )}
        <path d={b.round ? "M-50,-524 C-42,-554 -20,-568 2,-569" : "M-46,-520 C-42,-546 -20,-561 2,-561"} fill="none" stroke="#FFF1C1" strokeWidth={2.5} strokeLinecap="round" opacity={0.55} />
      </g>
    </g>
  );
};

/** hand targets are in character space; angles come out in the ArmG convention */
const armOf = (spec: ArmSpec | undefined, side: 1 | -1, b: Body, t: number, lean: number, gait: Gait | null, dLag: number, ph: number): Arm => {
  const s = spec ?? {};
  const sho: Pt = [(b.w + 2) * side, -394];
  if (!s.path) {
    const swing = gait ? gait.vel * dLag * (side === -1 ? 1 : -1) * 26 : 0;
    const sh = s.sh ?? -side * (5 + 1.5 * breath(t, ph)) + swing;
    const el = s.el ?? (gait && gait.vel > 0 ? -gait.dir * (8 + 18 * gait.vel) : side * 7);
    return { sh, el, hand: s.hand, hr: s.hr ?? null, item: s.item };
  }
  const at = (tt: number) => {
    const [x, y] = s.path!(tt);
    // undo the torso lean, so the hand stays where it was asked to be
    const r = -lean * RAD;
    const q: Pt = [x * Math.cos(r) - (y + 232) * Math.sin(r), x * Math.sin(r) + (y + 232) * Math.cos(r) - 232];
    const { mid, end } = solveTwoBoneIK(sho, q, 84, 78, s.bend ?? (side as 1 | -1));
    return { sh: ang(sho, mid), fore: ang(mid, end) };
  };
  const now = at(t);
  const wrist = now.fore + 0.8 * norm(at(t - 0.11).fore - now.fore);
  return { sh: now.sh, el: norm(now.fore - now.sh), hand: s.hand, hr: s.hr ?? wrist, item: s.item };
};

export const Person: React.FC<{ who: Who; x: number; y: number; s: number; id: string; t: number; a?: Acting; walk?: WalkPlan; ph?: number; shadow?: boolean; back?: React.ReactNode; front?: React.ReactNode; style?: React.CSSProperties }> = ({ who, x, y, s, id, t, a = {}, walk, ph = 0, shadow = true, back, front, style }) => {
  const b = LOOK[who];
  const g = walk && t > walk.t0 && t < walk.t1 ? walkAt(t, walk) : null;
  const gx = walk ? (t <= walk.t0 ? walk.x0 : t >= walk.t1 ? walk.x1 : g!.x) : x;
  const lagG = walk && g ? walkAt(t - 0.07, walk) : null;
  const slow = walk ? walkAt(t - 0.04, walk).vel - walkAt(t - 0.22, walk).vel : 0; // speeding up (+) / braking (−)
  const dirN = walk && walk.x1 < walk.x0 ? -1 : 1;
  const lean = (a.lean ?? 0) + (g ? dirN * 3 * g.vel : 0) + dirN * 5 * slow + 0.7 * sway(t - 0.04, ph);
  const headLag = -dirN * 4 * slow + 1.2 * sway(t - 0.09, ph);
  const hairLag = walk ? -dirN * 14 * (walkAt(t - 0.06, walk).vel - walkAt(t - 0.3, walk).vel) : 1.2 * sway(t - 0.14, ph);
  const facing = g ? dirN * smooth(g.vel * 1.6) : 0;
  const br = 1 + 0.012 * breath(t - 0.04, ph);
  const sq = (g?.squash ?? 1) * (a.squash ?? 1);
  const hipShift = 2.4 * sway(t, ph) * (g ? 0 : 1);
  const feet: { f: Foot; fx: number }[] = ([0, 1] as const).map((i) => {
    const side = i === 0 ? -1 : 1;
    const f = g ? g.feet[i] : { x: gx, lift: 0, rot: 0 };
    return { f: { ...f }, fx: (f.x - gx) / s + side * 20 };
  });
  // the pelvis sinks just enough for both feet to reach their footprints (inverted pendulum: lowest at each heel strike)
  const drop = Math.max(...feet.map(({ f, fx }, i) => {
    const dx = fx - (i ? 1 : -1) * HIP_X;
    const heel = f.rot < 0 ? Math.sin(-f.rot * RAD) * 26 : 0;
    return -17 - f.lift - heel - Math.sqrt(((THIGH + SHIN) * 0.984) ** 2 - Math.min(dx * dx, 12000)) - HIP_Y;
  }));
  const bob = (g?.bob ?? 0) + (a.bob ?? 0) + Math.max(0, drop);
  const L = armOf(a.L, -1, b, t, lean, g, lagG?.swing ?? 0, ph);
  const R = armOf(a.R, 1, b, t, lean, g, lagG?.swing ?? 0, ph + 0.2);
  const arm = (side: 1 | -1, v: Arm) => <ArmG side={side} shX={b.w + 2} shY={-394} a={v} sleeve={`url(#${id}tp)`} sleeveD={b.top[2]} skin={`url(#${id}sk)`} skinD={b.skin[2]} rolled={b.rolled} thick={b.thick} watch={side === 1 && (who === "nikhil" || who === "uncle")} />;
  return (
    <svg width={400 * s} height={680 * s} viewBox="-200 -620 400 680" style={{ position: "absolute", left: gx - 200 * s, top: y - 620 * s, overflow: "visible", ...style }}>
      <defs>
        <linearGradient id={`${id}sk`} x1="0" y1="0" x2="0.4" y2="1">
          <stop offset="0" stopColor={b.skin[0]} />
          <stop offset="1" stopColor={b.skin[1]} />
        </linearGradient>
        <linearGradient id={`${id}tp`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={b.top[0]} />
          <stop offset="1" stopColor={b.top[1]} />
        </linearGradient>
        <radialGradient id={`${id}sd`}>
          <stop offset="0" stopColor="#0F172A" stopOpacity={0.42} />
          <stop offset="1" stopColor="#0F172A" stopOpacity={0} />
        </radialGradient>
      </defs>
      {/* contact shadows: tight and dark under a planted foot, wide and faint under a lifted one */}
      {shadow && (
        <>
          <ellipse cx={0} cy={4} rx={105} ry={15} fill={`url(#${id}sd)`} opacity={0.7} />
          {feet.map(({ f, fx }, i) => (
            <ellipse key={i} cx={fx + 6 * (dirN || 1)} cy={3} rx={40 + f.lift * 0.6} ry={8} fill={`url(#${id}sd)`} opacity={1 - f.lift / 36} />
          ))}
        </>
      )}
      <g>
        {feet.map(({ f, fx }, i) => (
          <Leg key={i} hip={[(i ? 1 : -1) * HIP_X * (1 - 0.35 * Math.abs(facing)) + hipShift, HIP_Y + bob]} foot={f} fx={fx} dir={g ? dirN : 0} side={i ? 1 : -1} pants={b.pants} shoe={b.shoe} k={b.thick} />
        ))}
        <path d={`M${-b.hw},${-252 + bob} C${-b.hw - 2},-236 ${-50},${-218 + bob} -44,${-212 + bob} L44,${-212 + bob} C50,${-218 + bob} ${b.hw + 2},-236 ${b.hw},${-252 + bob} Z`} fill={b.pants[0]} transform={`translate(${hipShift},0)`} />
      </g>
      <g transform={`translate(${hipShift},${bob}) translate(0,-232) rotate(${lean}) scale(${1 / sq},${br * sq}) translate(0,232)`}>
        {back}
        <Torso who={who} b={b} id={id} />
        <path d={b.round ? "M-22,-430 C-22,-414 -20,-404 -18,-398 C-8,-389 8,-389 18,-398 C20,-404 22,-414 22,-430 Z" : "M-15,-432 C-15,-416 -13,-406 -11,-400 C-4,-393 4,-393 11,-400 C13,-406 15,-416 15,-432 Z"} fill={b.skin[2]} />
        <g transform={`translate(0,${a.nod ?? 0}) rotate(${(a.head ?? 0) + headLag - lean * 0.45} 0 -416)`}>
          <Head who={who} b={b} id={id} t={t} hairLag={hairLag} a={{ ...a, turn: (a.turn ?? 0) + facing * 0.9 }} />
        </g>
        {front}
        {arm(-1, L)}
        {arm(1, R)}
      </g>
    </svg>
  );
};

/* ===================================================================== PROPS */
/** the landlord's paper; origin = where the fingers hold it (bottom centre) */
export const Agreement: React.FC<{ flex?: number }> = ({ flex = 0 }) => (
  <g transform={`translate(0,14) skewX(${flex * 5})`}>
    <path d={`M-62,-168 C-30,${-172 - flex * 5} 30,${-164 + flex * 5} 62,-168 L62,0 C30,${4 + flex * 4} -30,${-4 - flex * 4} -62,0 Z`} fill="#FFF7E3" stroke="#D8C79E" strokeWidth={2.5} strokeLinejoin="round" />
    <text x={0} y={-140} textAnchor="middle" fontFamily="BEB" fontSize={25} fill="#1E293B">4-ROOM</text>
    <text x={0} y={-118} textAnchor="middle" fontFamily="BEB" fontSize={20} fill="#1E293B">AGREEMENT</text>
    {[-100, -86, -72, -58].map((y, i) => (
      <path key={y} d={`M-46,${y} L${i === 3 ? 8 : 46},${y}`} stroke="#B9AB86" strokeWidth={4} strokeLinecap="round" />
    ))}
    <g transform="translate(26,-32) rotate(-14)">
      <circle r={20} fill="rgba(198,52,43,0.12)" stroke="#C6342B" strokeWidth={3.5} />
      <path d="M-9,1 L-3,8 L10,-7" fill="none" stroke="#C6342B" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  </g>
);
export const Suitcase: React.FC<{ x: number; y: number; s: number; roll: number }> = ({ x, y, s, roll }) => (
  <svg width={120 * s} height={240 * s} viewBox="-60 -220 120 240" style={{ position: "absolute", left: x - 60 * s, top: y - 220 * s, overflow: "visible" }}>
    <ellipse cx={0} cy={4} rx={56} ry={9} fill="rgba(15,23,42,0.25)" />
    <path d="M-22,-130 L-22,-206 C-22,-214 22,-214 22,-206 L22,-130" fill="none" stroke="#8A93A3" strokeWidth={6} />
    <path d="M-34,-140 L34,-140 C44,-140 48,-134 48,-126 L48,-26 C48,-18 44,-14 36,-14 L-36,-14 C-44,-14 -48,-18 -48,-26 L-48,-126 C-48,-134 -44,-140 -34,-140 Z" fill="#24407F" stroke="#152A5A" strokeWidth={3} />
    <path d="M-22,-136 L-22,-18 M0,-136 L0,-18 M22,-136 L22,-18" stroke="#3B5CA8" strokeWidth={4} />
    {[-32, 32].map((wx) => (
      <g key={wx} transform={`translate(${wx},-7) rotate(${roll})`}>
        <circle r={10} fill="#1F2430" />
        <path d="M-7,0 L7,0 M0,-7 L0,7" stroke="#9AA3B2" strokeWidth={3} />
      </g>
    ))}
  </svg>
);
export const Backpack: React.FC<{ dy: number; side: 1 | -1 }> = ({ dy, side }) => (
  <g transform={`translate(${side * 34},${dy})`}>
    <path d="M-46,-388 C-52,-404 52,-404 46,-388 C62,-350 62,-290 50,-262 C30,-252 -30,-252 -50,-262 C-62,-290 -62,-350 -46,-388 Z" fill="#3F5A8C" stroke="#2A3F68" strokeWidth={3} />
    <path d="M-34,-316 L34,-316 L38,-272 L-38,-272 Z" fill="#53719F" stroke="#2A3F68" strokeWidth={2.5} />
  </g>
);
export const MovingBox: React.FC = () => (
  <g>
    <path d="M-78,-92 L78,-92 L72,30 L-72,30 Z" fill="#C99A62" stroke="#8D6536" strokeWidth={3} strokeLinejoin="round" />
    <path d="M-78,-92 L-60,-112 L60,-112 L78,-92 Z" fill="#DDB37E" stroke="#8D6536" strokeWidth={3} strokeLinejoin="round" />
    <path d="M-12,-112 L-13,-40 L13,-40 L12,-112 Z" fill="#EAD2A8" />
    <path d="M-52,-6 L-16,-6 M-52,8 L-28,8" stroke="#8D6536" strokeWidth={4} strokeLinecap="round" />
  </g>
);
