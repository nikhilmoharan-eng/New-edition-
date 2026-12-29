import React from "react";
import { Easing } from "remotion";
import { Arm, ArmG, blinkAt, Eye, Mouth } from "../inflation/Characters";
import { INOUT, lerp, p } from "./kit";

/*
 * Smooth character rig (v2). One parametric body, several looks. What keeps it smooth:
 *   low-pass   every channel (hands, lean, head, mouth, pelvis) is averaged over a short window, so no pose can snap
 *   act(t)     acting is a FUNCTION of time; that is what lets the rig sample it earlier (lag) and around now (smoothing)
 *   weights    an arm goes from swinging to a hand target through `w` 0..1; never switch a spec on with a condition
 *   turning    -1..1, starts before the first step and ends after the last one; feet, knees, chest and head all follow it
 *   footprints a planted foot is fixed in the world; the pelvis moves over it
 * Character space: feet at (0,0), y up is negative, about 560 units tall. Relaxed hand about (±80,-236), reach 160 from (±64,-394).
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
      const rot = -24 * (1 - smooth(f / 0.55)) * (k > 0 ? 1 : smooth(f / 0.3)) + (k < N - 2 ? 17 : 0) * smooth((f - 0.55) / 0.35);
      return { x: lerp(plant(prev), plant(k), smooth(f)), lift: Math.sin(Math.PI * f) ** 1.6 * 24, rot };
    }
    if (u >= 1) return { x: w.x1, lift: 0, rot: 0 };
    const landed = prev === k - 1 && prev >= 0 ? 17 * (1 - smooth(f / 0.22)) * (prev < N - 2 ? 1 : 0) : 0; // heel strike → flat
    const push = k + 1 < N && (prev !== -1 || (i === 1 && k === 0 && u > 0)) ? -24 * smooth((f - 0.6) / 0.4) : 0; // heel lifts before the toe leaves
    return { x: plant(prev), lift: 0, rot: landed + push };
  };
  const feet: [Foot, Foot] = [foot(0), foot(1)];
  const wave = Math.cos(2 * Math.PI * (f - 0.14));
  return { x: w.x0 + D * u, feet, bob: 3 * wave * vel, squash: 1 - 0.014 * wave * vel, vel, dir, swing: D === 0 ? 0 : cl((feet[0].x - feet[1].x) / (Math.abs(D / N) * 1.4), -1, 1) };
};

/* ===================================================================== ACTING HELPERS */
/** hand path through keys [time, x, y]. Moves are ADDED, so overlapping ones blend instead of cutting; each travels on a small arc */
export const glide = (keys: [number, number, number][], dur = 0.6) => (t: number): Pt => {
  let x = keys[0][1];
  let y = keys[0][2];
  for (let i = 1; i < keys.length; i++) {
    const dx = keys[i][1] - keys[i - 1][1];
    const dy = keys[i][2] - keys[i - 1][2];
    const dist = Math.hypot(dx, dy);
    const u = p(t, keys[i][0], dur, Easing.bezier(0.5, 0, 0.2, 1));
    const over = 0.045 * Math.sin(Math.PI * cl((t - keys[i][0] - dur * 0.72) / 0.45)) ** 2; // soft overshoot, then settle
    const dip = Math.min(10, dist * 0.08) * Math.sin(Math.PI * cl((t - keys[i][0] + 0.12) / 0.3)) ** 2; // anticipation
    x += dx * (u + over);
    y += dy * (u + over) - 4 * u * (1 - u) * dist * 0.12 + dip;
  }
  return [x, y];
};
/**
 * hand path on real arcs: keys [time, x, y, seconds?, bow?]. A small wind-up the other way, a path bowed by `bow` of its length
 * (bent early, so it eases out along the curve), a 6 % overshoot that rings out. Moves ADD, so they may overlap.
 */
export const arcs = (keys: [number, number, number, number?, number?][]) => (t: number): Pt => {
  let x = keys[0][1];
  let y = keys[0][2];
  const ring = (v: number) => (v > 0 ? v * v * Math.exp(2 * (1 - v)) : 0);
  for (let i = 1; i < keys.length; i++) {
    const [at, kx, ky, d = 0.5, bow = 0.16] = keys[i];
    const [, px, py] = keys[i - 1];
    const dx = kx - px;
    const dy = ky - py;
    const dist = Math.hypot(dx, dy);
    if (dist < 0.5 || t < at - 0.2) continue;
    // bow upward; a nearly vertical move bows away from the body
    const up = Math.abs(dx) > 0.35 * Math.abs(dy) ? (dx > 0 ? 1 : -1) : (px + kx > 0 ? 1 : -1) * (dy > 0 ? 1 : -1);
    const cx = 0.38 * dx + up * dy * 2 * bow;
    const cy = 0.38 * dy - up * dx * 2 * bow;
    const cn = Math.hypot(cx, cy) || 1;
    const u = p(t, at, d, Easing.bezier(0.34, 0, 0.14, 1));
    const wind = Math.min(15, dist * 0.09) * Math.sin(Math.PI * cl((t - at + 0.18) / 0.34)) ** 2;
    const q = t - at - d * 0.66;
    const over = 0.06 * (ring(q / 0.17) - 0.3 * ring((q - 0.28) / 0.17));
    x += 2 * (1 - u) * u * cx + u * u * dx + over * dx - (cx / cn) * wind;
    y += 2 * (1 - u) * u * cy + u * u * dy + over * dy - (cy / cn) * wind + 0.3 * wind;
  }
  return [x, y];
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
export type Who = "kirana" | "mali" | "late" | "guard" | "broker" | "nikhil" | "uncle" | "rohan" | "aman" | "kabir" | "cabbie";
export type Body = { w: number; b: number; hw: number; thick: number; skin: [string, string, string]; hair: string; top: [string, string, string]; pants: [string, string]; shoe: [string, string]; rolled: boolean; round?: boolean; /** nikhil: colour of the front lock */ lock?: string };
const LOOK: Record<Who, Body> = {
  kirana: { w: 73, b: 92, hw: 72, thick: 1.12, skin: ["#DFA47B", "#C2835B", "#9A6242"], hair: "#575E6B", top: ["#FDF8EC", "#EDE2CB", "#C9B78F"], pants: ["#F1E9D8", "#CDBF9F"], shoe: ["#6B4226", "#43270F"], rolled: true, round: true },
  mali: { w: 70, b: 82, hw: 70, thick: 1.1, skin: ["#D99B72", "#BC7C54", "#935E3D"], hair: "#A9AEB9", top: ["#FCF7EA", "#EBDFC6", "#C9B78F"], pants: ["#6E6353", "#4A4236"], shoe: ["#7A4A2A", "#4A2A14"], rolled: true, round: true },
  late: { w: 60, b: 58, hw: 54, thick: 0.98, skin: ["#DDA47C", "#C58560", "#9C6545"], hair: "#2A1E19", top: ["#EBB03A", "#CF8F1E", "#A56C10"], pants: ["#434B5C", "#2B3140"], shoe: ["#EEF1F6", "#98A1B0"], rolled: true },
  guard: { w: 72, b: 86, hw: 67, thick: 1.12, skin: ["#DDA179", "#C18058", "#9A6242"], hair: "#6B717C", top: ["#31588C", "#1E3A5F", "#132640"], pants: ["#1D3352", "#0F1D31"], shoe: ["#2A2E37", "#0B0D12"], rolled: true, round: true },
  broker: { w: 64, b: 64, hw: 57, thick: 1.04, skin: ["#DDA179", "#C4855C", "#9E6645"], hair: "#1F242D", top: ["#6A3850", "#4A2535", "#33172A"], pants: ["#34343A", "#202024"], shoe: ["#6B4226", "#43270F"], rolled: false },
  nikhil: { w: 62, b: 62, hw: 56, thick: 1, skin: ["#E7B08A", "#D09068", "#B9785A"], hair: "#1C1F26", top: ["#5A9BFB", "#2F6FE0", "#2563EB"], pants: ["#2B3A55", "#1A253A"], shoe: ["#F3F4F6", "#9CA3AF"], rolled: true },
  cabbie: { w: 66, b: 74, hw: 61, thick: 1.07, skin: ["#DDA179", "#C1825A", "#98603F"], hair: "#23262E", top: ["#FBFCFE", "#DFE6EF", "#A7B3C4"], pants: ["#47505F", "#2B323E"], shoe: ["#2A2E37", "#0B0D12"], rolled: true },
  uncle: { w: 74, b: 94, hw: 70, thick: 1.14, skin: ["#DDA179", "#C2835B", "#9C6442"], hair: "#4B5563", top: ["#FBF6EA", "#E9DFC9", "#CFC2A4"], pants: ["#33333A", "#1D1D22"], shoe: ["#6B4226", "#43270F"], rolled: true, round: true },
  rohan: { w: 60, b: 60, hw: 56, thick: 1.02, skin: ["#D9A079", "#C08059", "#9A6242"], hair: "#231A17", top: ["#4BA27F", "#2F7A5C", "#246349"], pants: ["#3B4252", "#262B38"], shoe: ["#E8ECF3", "#8E97A8"], rolled: false },
  aman: { w: 63, b: 66, hw: 58, thick: 1, skin: ["#EBB993", "#D69A70", "#B37A55"], hair: "#2B211C", top: ["#EBB03A", "#C98718", "#A56C10"], pants: ["#4A5A78", "#33405A"], shoe: ["#C64B2E", "#8A2F1A"], rolled: true },
  kabir: { w: 72, b: 62, hw: 56, thick: 1.1, skin: ["#CF9670", "#B4764F", "#8C5738"], hair: "#17171B", top: ["#B5495A", "#8C3141", "#6E2332"], pants: ["#D3C3A3", "#A8987A"], shoe: ["#2B2F3A", "#15171E"], rolled: true },
};

/** `to` = hand position at this moment, `w` = how much the hand obeys it (0 = hangs and swings with the walk) */
export type ArmSpec = { to?: Pt; w?: number; /** elbow side: default = arm side (right for raised or sideways hands); use the opposite sign for a hand held low and close to the body. May be animated through 0 while the arm is nearly straight */ bend?: number; hand?: Arm["hand"]; hr?: number; hrW?: number; item?: React.ReactNode; /** hand stays put in the world whatever the body does (a stick planted on the ground) */ plumb?: boolean };
export type Acting = {
  /** hat tilt in degrees */
  cap?: number;
  /** body turned on the spot, -1 (left) .. 1 (right); walking adds its own turn */
  face?: number;
  /** 0..1: down on one knee, in the direction he is facing (set face too) */
  kneel?: number;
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
  /** which arm is drawn last (on top); normally the screen-right one */
  over?: "L" | "R";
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
/** how far the pelvis sinks when one knee is on the ground */
const KNEEL = 105;
const THIGH = 114;
const SHIN = 111;
const Leg: React.FC<{ hip: Pt; foot: Foot; fx: number; turn: number; side: 1 | -1; pants: [string, string]; shoe: [string, string]; k: number }> = ({ hip, foot, fx, turn, side, pants, shoe, k }) => {
  const m = Math.abs(turn);
  const fs = lerp(side, turn < 0 ? -1 : 1, m); // where the toe points: outward when he faces us, along the walk when turned
  const heel = foot.rot < 0 ? Math.sin(-foot.rot * RAD) * 26 : 0;
  const ankle: Pt = [fx + fs * heel * 0.35, -17 - foot.lift - heel];
  // the planted foot wins: if the smoothed pelvis is a hair too high the leg stretches by a percent instead of the foot lifting
  const st = Math.max(1, Math.hypot(ankle[0] - hip[0], ankle[1] - hip[1]) / (0.985 * (THIGH + SHIN)));
  const A = solveTwoBoneIK(hip, ankle, THIGH * st, SHIN * st, 1).mid;
  const B = solveTwoBoneIK(hip, ankle, THIGH * st, SHIN * st, -1).mid;
  const beta = (1 + lerp(-side, turn < 0 ? 1 : -1, m)) / 2;
  const mid: Pt = [lerp(B[0], A[0], beta), lerp(B[1], A[1], beta)];
  const d1 = capsule(hip, mid, 25 * k, 19 * k);
  const d2 = capsule(mid, ankle, 18.5 * k, 14 * k);
  return (
    <g>
      <g transform={`translate(${ankle[0]},${ankle[1]})`}>
        {/* toe-on shoe: carries the shape while the foot swings through the front view */}
        <path d="M-14,-8 C-19,6 -18,17 -9,17 L9,17 C18,17 19,6 14,-8 Z" fill={shoe[0]} stroke={shoe[1]} strokeWidth={2.5} strokeLinejoin="round" opacity={1 - Math.min(1, Math.max(0, (Math.abs(fs) - 0.6) / 0.35))} />
        <g transform={`scale(${Math.abs(fs) < 0.02 ? 0.02 : fs},1) rotate(${-foot.rot})`}>
          <path d="M-15,-6 C-18,8 -17,17 -8,17 L26,17 C36,17 36,6 24,2 C14,-2 13,-8 12,-10 Z" fill={shoe[0]} stroke={shoe[1]} strokeWidth={2.5} strokeLinejoin="round" />
          <path d="M-16,13 L31,13" stroke={shoe[1]} strokeWidth={3} strokeLinecap="round" />
        </g>
      </g>
      <path d={d1} fill={pants[1]} stroke={pants[1]} strokeWidth={4} />
      <path d={d2} fill={pants[1]} stroke={pants[1]} strokeWidth={4} />
      <path d={d1} fill={pants[0]} />
      <path d={d2} fill={pants[0]} />
    </g>
  );
};

const Torso: React.FC<{ who: Who; b: Body; id: string; tie: number }> = ({ who, b, id, tie }) => {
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
  if (who === "broker")
    return (
      <g>
        <path d="M-40,-408 C-44,-340 -40,-270 -34,-218 C-14,-212 14,-212 34,-218 C40,-270 44,-340 40,-408 C22,-418 -22,-418 -40,-408 Z" fill="#FAFBFD" stroke="#D5DAE3" strokeWidth={2} />
        {/* silk tie: knot fixed, blade on a pendulum */}
        <g transform={`rotate(${tie} 0 -392)`}>
          <path d="M-7,-388 L7,-388 C11,-350 14,-310 13,-272 L0,-254 L-13,-272 C-14,-310 -11,-350 -7,-388 Z" fill="#D99B26" stroke="#A97211" strokeWidth={2} strokeLinejoin="round" />
          <path d="M-9,-352 L11,-340 M-11,-322 L13,-308 M-12,-292 L13,-278" stroke="#F3C765" strokeWidth={4} strokeLinecap="round" />
        </g>
        <path d="M-11,-404 L11,-404 L8,-384 L-8,-384 Z" fill="#E5AB3A" stroke="#A97211" strokeWidth={2} strokeLinejoin="round" />
        {[1, -1].map((s) => (
          <g key={s} transform={`scale(${s},1)`}>
            <path d="M-2,-402 L-24,-414 L-30,-396 L-13,-384 Z" fill="#FFFFFF" stroke="#D5DAE3" strokeWidth={2} strokeLinejoin="round" />
            <path d="M-64,-404 C-84,-396 -80,-330 -72,-284 C-68,-255 -64,-232 -60,-206 C-42,-198 -18,-200 -3,-212 C-5,-244 -6,-262 -8,-284 C-16,-320 -26,-366 -32,-406 C-42,-414 -54,-412 -64,-404 Z" fill={fill} stroke={o} strokeWidth={2.4} strokeLinejoin="round" />
            <path d="M-32,-408 C-46,-396 -52,-380 -50,-364 L-38,-358 L-44,-346 C-30,-326 -18,-304 -8,-284 C-14,-326 -24,-368 -32,-408 Z" fill={b.top[0]} stroke={o} strokeWidth={2} strokeLinejoin="round" />
            <path d="M-62,-262 L-34,-256" stroke={o} strokeWidth={4} strokeLinecap="round" />
          </g>
        ))}
        <circle cx={-4} cy={-270} r={4} fill="#D9A23A" />
        <path d="M42,-352 L58,-356 L57,-344 L43,-342 Z" fill="#F3C765" />
        <path d={`M${-b.w + 1},-400 C${-b.w - 14},-388 ${-b.b - 12},-330 ${-b.b - 6},-284`} fill="none" stroke="#FFF1C1" strokeWidth={2.5} opacity={0.5} />
      </g>
    );
  return (
    <g>
      {who === "rohan" && <path d="M-40,-398 C-46,-432 46,-432 40,-398 C24,-384 -24,-384 -40,-398 Z" fill={b.top[1]} stroke={o} strokeWidth={2} />}
      <path d={shape} fill={fill} stroke={o} strokeWidth={2.5} />
      {who === "guard" && (
        <g strokeLinecap="round" strokeLinejoin="round">
          <path d="M0,-398 C2,-340 3,-290 0,-252" fill="none" stroke={o} strokeWidth={2.4} />
          {[-366, -334, -302, -270].map((y) => <circle key={y} cx={7} cy={y} r={3.6} fill="#E5B24C" stroke="#8F6414" strokeWidth={1} />)}
          {[1, -1].map((s) => (
            <g key={s} transform={`scale(${s},1)`}>
              <path d="M2,-398 L-30,-410 C-39,-399 -38,-386 -32,-376 Z" fill={b.top[0]} stroke={o} strokeWidth={2} />
              <path d="M-62,-350 L-24,-350 L-25,-306 C-34,-300 -50,-300 -61,-306 Z" fill={b.top[1]} stroke={o} strokeWidth={2} />
              <path d="M-64,-354 L-22,-354 L-23,-338 L-43,-329 L-63,-338 Z" fill={b.top[0]} stroke={o} strokeWidth={2} />
              <circle cx={-43} cy={-338} r={3.4} fill="#E5B24C" />
              <path d="M-34,-409 L-72,-400 C-78,-396 -76,-386 -70,-386 L-38,-396 Z" fill="#E5B24C" stroke="#8F6414" strokeWidth={2} />
              <path d="M-45,-403 L-42,-394 M-56,-400 L-53,-391" stroke="#8F6414" strokeWidth={2} />
            </g>
          ))}
          {/* brass badge */}
          <path d="M43,-383 L55,-379 C56,-368 52,-361 43,-356 C34,-361 30,-368 31,-379 Z" fill="#F3C765" stroke="#8F6414" strokeWidth={2} />
          {/* belt */}
          <path d="M-84,-262 C-40,-249 40,-249 84,-262 L79,-238 C40,-227 -40,-227 -79,-238 Z" fill="#15171D" stroke="#050608" strokeWidth={2} />
          <path d="M-17,-256 H17 V-228 H-17 Z" fill="#E5B24C" stroke="#8F6414" strokeWidth={2.5} />
          <path d="M-8,-248 H8 V-236 H-8 Z" fill="#15171D" />
          {/* red whistle cord: the loop is fixed at the shoulder, the whistle hangs on a pendulum */}
          <path d="M-60,-392 C-70,-352 -40,-330 -14,-352 C-6,-366 -10,-386 -24,-396" fill="none" stroke="#8E2A22" strokeWidth={6.5} />
          <path d="M-60,-392 C-70,-352 -40,-330 -14,-352 C-6,-366 -10,-386 -24,-396" fill="none" stroke="#D9584B" strokeWidth={3.4} strokeDasharray="5 4" />
          <g transform={`rotate(${tie * 1.6} -40 -343)`}>
            <path d="M-40,-343 V-306" stroke="#C94A3F" strokeWidth={4.5} fill="none" />
            <path d="M-46,-306 L-34,-306 L-33,-292 C-33,-282 -47,-282 -47,-292 Z" fill="#F0F3F8" stroke="#7B8494" strokeWidth={2} />
          </g>
        </g>
      )}
      {who === "cabbie" && (
        <g strokeLinecap="round" strokeLinejoin="round">
          <path d="M0,-392 C2,-340 3,-280 0,-216" fill="none" stroke={o} strokeWidth={2.4} />
          {[-360, -326, -292, -258].map((y) => <circle key={y} cx={6} cy={y} r={3.2} fill="#8C9AAE" />)}
          <path d="M-13,-402 C-9,-388 9,-388 13,-402 L0,-374 Z" fill={b.skin[1]} />
          {[1, -1].map((s) => (
            <g key={s} transform={`scale(${s},1)`}>
              <path d="M0,-378 L-15,-411 C-27,-410 -34,-404 -37,-394 L-19,-368 Z" fill="#FFFFFF" stroke={o} strokeWidth={2.2} />
              {/* blue stripe on the shoulder */}
              <path d="M-40,-407 L-66,-398 C-72,-394 -72,-384 -66,-384 L-42,-393 Z" fill="#3B6FC4" stroke="#27508F" strokeWidth={1.8} />
              <path d="M-49,-402 L-46,-393 M-57,-399 L-54,-390" stroke="#DCE8FB" strokeWidth={2} />
            </g>
          ))}
          <path d="M22,-350 L56,-352 L55,-314 C46,-307 32,-307 23,-313 Z" fill={b.top[1]} stroke={o} strokeWidth={2} />
          <path d="M46,-364 L46,-340" stroke="#3B6FC4" strokeWidth={4.4} />
          <path d="M-62,-262 C-40,-250 40,-250 62,-262" fill="none" stroke={o} strokeWidth={2} opacity={0.5} />
        </g>
      )}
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
      {who === "kirana" && (
        <g strokeLinecap="round" strokeLinejoin="round">
          <path d="M-10,-400 L-9,-300 C-5,-295 5,-295 9,-300 L10,-400" fill={b.top[1]} stroke={o} strokeWidth={2} />
          {[-384, -360, -336, -312].map((y) => <circle key={y} cx={0} cy={y} r={3.3} fill="#9C7A45" />)}
          <path d="M-26,-408 C-20,-396 -10,-392 -2,-396 L0,-402 L2,-396 C10,-392 20,-396 26,-408 L20,-414 C8,-404 -8,-404 -20,-414 Z" fill={b.top[0]} stroke={o} strokeWidth={2.2} />
          <path d="M-60,-350 L-24,-350 L-25,-312 C-36,-307 -50,-307 -59,-312 Z" fill={b.top[1]} stroke={o} strokeWidth={2} opacity={0.85} />
          <path d="M-46,-366 L-42,-338 M-42,-366 L-39,-338" stroke="#2C5FB3" strokeWidth={3.4} />
          {/* beige gamcha over his left shoulder, on a pendulum */}
          <g transform={`rotate(${tie * 1.1} 48 -398)`}>
            <path d="M26,-410 C40,-420 62,-416 72,-402 C77,-360 78,-318 75,-272 L36,-268 C37,-316 34,-364 26,-410 Z" fill="#DCC49A" stroke="#98794A" strokeWidth={2.4} />
            <path d="M37,-404 C44,-360 46,-316 45,-270 M64,-406 C69,-360 69,-318 67,-272" fill="none" stroke="#B8292F" strokeWidth={3.4} opacity={0.8} />
            <path d="M37,-292 L75,-296 M37,-284 L75,-288" stroke="#B8292F" strokeWidth={3} opacity={0.8} />
            {[40, 49, 58, 67].map((x) => <path key={x} d={`M${x},-269 L${x + 1},-255`} stroke="#98794A" strokeWidth={3} />)}
          </g>
        </g>
      )}
      {who === "mali" && (
        <g strokeLinecap="round" strokeLinejoin="round">
          {/* long kurta: the skirt swings from the waist */}
          <g transform={`rotate(${tie * 0.35} 0 -236)`}>
            <path d="M-79,-262 C-82,-226 -84,-190 -82,-158 C-58,-150 -34,-148 -12,-150 L-6,-176 L2,-150 C30,-148 58,-150 82,-158 C84,-190 82,-226 79,-262 Z" fill={fill} stroke={o} strokeWidth={2.5} />
            <path d="M-46,-240 C-48,-210 -48,-184 -46,-158 M40,-240 C43,-210 43,-184 42,-158" fill="none" stroke={o} strokeWidth={2} opacity={0.55} />
            <path d="M-81,-168 C-56,-160 -34,-158 -12,-160 M4,-160 C30,-158 58,-160 81,-168" fill="none" stroke={o} strokeWidth={2} strokeDasharray="5 5" />
          </g>
          <path d="M-77,-268 C-40,-256 40,-256 77,-268 L77,-250 C40,-240 -40,-240 -77,-250 Z" fill={fill} />
          <path d="M-9,-396 L-8,-318 L8,-318 L9,-396" fill={b.top[1]} stroke={o} strokeWidth={2} />
          {[-382, -360, -338].map((y) => <circle key={y} cx={0} cy={y} r={3.2} fill="#9C7A45" />)}
          <path d="M-24,-406 C-14,-392 14,-392 24,-406" fill="none" stroke={o} strokeWidth={4} />
          {/* checked cotton gamcha: round the neck, one end hanging on a pendulum */}
          <path d="M-60,-404 C-34,-422 34,-422 58,-406 C48,-390 26,-388 4,-390 C-22,-392 -44,-384 -56,-374 Z" fill="#D9764B" stroke="#94411F" strokeWidth={2.4} />
          <path d="M-40,-411 L-34,-384 M-14,-416 L-12,-391 M14,-416 L14,-390 M38,-412 L34,-390" stroke="#FBE3C2" strokeWidth={3} opacity={0.8} />
          <g transform={`rotate(${tie * 1.1} -46 -396)`}>
            <path d="M-64,-402 C-68,-360 -70,-320 -68,-282 L-28,-278 C-27,-320 -26,-360 -30,-398 Z" fill="#D9764B" stroke="#94411F" strokeWidth={2.4} />
            <path d="M-56,-398 C-59,-360 -60,-320 -58,-283 M-40,-398 C-41,-360 -41,-320 -40,-281" fill="none" stroke="#FBE3C2" strokeWidth={3.4} opacity={0.85} />
            <path d="M-66,-372 L-29,-368 M-68,-342 L-28,-338 M-69,-312 L-28,-308" stroke="#FBE3C2" strokeWidth={3.4} opacity={0.85} />
            {[-64, -54, -44, -34].map((x) => <path key={x} d={`M${x},-282 L${x - 1},-268`} stroke="#94411F" strokeWidth={3} />)}
          </g>
        </g>
      )}
      {who === "late" && (
        <g stroke={o} strokeWidth={2.4} strokeLinejoin="round" strokeLinecap="round">
          <path d="M-16,-406 L0,-372 L16,-406 Z" fill="#FFF6E4" stroke="none" />
          <path d="M0,-374 L0,-222" fill="none" />
          <path d="M0,-374 L-26,-412 L-36,-392 L-18,-368 Z M0,-374 L26,-412 L36,-392 L18,-368 Z" fill={b.top[0]} />
          {[-346, -314, -282, -250].map((y) => <circle key={y} cx={5} cy={y} r={3} fill="#FFF1C1" stroke="none" />)}
          <path d="M22,-350 L50,-352 L49,-318 C42,-312 30,-312 23,-317 Z" fill={b.top[1]} />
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
  const o2 = b.top[2];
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
  const old = who === "uncle" || who === "guard" || who === "mali" || who === "kirana";
  const glasses = who === "uncle" || who === "aman";
  const gy = ey + 8; // half-rims sit low on the nose; he looks over them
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
        {old && (
          <g opacity={0.3 + 0.6 * sm} fill="none" stroke={sD} strokeWidth={2.2} strokeLinecap="round">
            <path d="M-25,-462 C-31,-452 -31,-442 -27,-432 M25,-462 C31,-452 31,-442 27,-432" />
            {who !== "kirana" && <path d="M-20,-526 C-8,-530 8,-530 20,-526" opacity={0.6} />}
          </g>
        )}
        <Eye cx={-ex} cy={ey} lx={lx} ly={ly} blink={bl} squint={sq} skin={sL} lash={old ? "#3A3A40" : b.hair} />
        <Eye cx={ex} cy={ey} lx={lx} ly={ly} blink={bl} squint={sq} skin={sL} lash={old ? "#3A3A40" : b.hair} />
        <path d={`M${-ex - 13},${ey - 17} C${-ex - 6},${ey - 24} ${-ex + 5},${ey - 25} ${-ex + 12},${ey - 20}`} transform={`translate(0,${-brow * 6 - bt * 4}) rotate(${-bt * 10} ${-ex} ${ey - 21})`} fill="none" stroke={who === "guard" ? "#4A4F5A" : who === "mali" ? "#7C828E" : b.hair} strokeWidth={old ? 7.5 : 5} strokeLinecap="round" />
        <path d={`M${ex - 12},${ey - 20} C${ex - 5},${ey - 25} ${ex + 6},${ey - 24} ${ex + 13},${ey - 17}`} transform={`translate(0,${-brow * 6 + bt * 3}) rotate(${bt * 6} ${ex} ${ey - 21})`} fill="none" stroke={who === "guard" ? "#4A4F5A" : who === "mali" ? "#7C828E" : b.hair} strokeWidth={old ? 7.5 : 5} strokeLinecap="round" />
        <path d={`M2,${ey + 2} C0,${ey + 13} -5,${ey + 21} 1,${ey + 25} C5,${ey + 27} 9,${ey + 25} 10,${ey + 22}`} fill="none" stroke={sD} strokeWidth={2.8} strokeLinecap="round" />
        {who === "kirana" && (
          <g>
            <path d="M0,-538 C5,-530 5,-520 0,-513 C-5,-520 -5,-530 0,-538 Z" fill="#D22F2F" stroke="#9E1C1C" strokeWidth={1.4} />
            <g fill="rgba(255,255,255,0.2)" stroke="#5A3A16" strokeWidth={3.2}>
              {[-ex, ex].map((cx) => <path key={cx} d={`M${cx - 16},${gy - 6} C${cx - 16},${gy + 15} ${cx + 16},${gy + 15} ${cx + 16},${gy - 6}`} />)}
              <path d={`M${-ex + 16},${gy - 5} C-2,${gy - 10} 2,${gy - 10} ${ex - 16},${gy - 5}`} fill="none" />
            </g>
            {[-ex, ex].map((cx) => {
              const g = ((t * 0.22 + 0.35) % 1) * 2.4 - 0.7;
              return g > -0.1 && g < 1.1 ? <path key={cx} d={`M${cx - 8 + 16 * g},${gy - 4} L${cx - 12 + 16 * g},${gy + 8}`} stroke="#fff" strokeWidth={4} opacity={0.6 * Math.sin(Math.PI * cl(g))} strokeLinecap="round" /> : null;
            })}
          </g>
        )}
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
        <Mouth cx={1} cy={b.round ? -437 : -446} hw={a.mouthW ?? (b.round ? 15 : 13)} open={a.open ?? 0} smile={a.smile ?? 0.2} lip={old ? "#8A3F30" : "#9A4A3A"} />
        {who === "cabbie" && (
          <>
            <path d="M-23,-464 C-29,-455 -29,-446 -25,-438 M25,-464 C31,-455 31,-446 27,-438" fill="none" stroke={sD} strokeWidth={2} strokeLinecap="round" opacity={0.2 + 0.6 * sm} />
            <path d={`M-23,${-450 - 3 * sm} C-15,${-461 - 3 * sm} -4,${-461 - 3 * sm} 1,${-457 - 3 * sm} C6,${-461 - 3 * sm} 17,${-461 - 3 * sm} 25,${-450 - 3 * sm} C16,${-454 - 3 * sm} 8,${-453 - 3 * sm} 1,${-451 - 3 * sm} C-6,${-453 - 3 * sm} -14,${-454 - 3 * sm} -23,${-450 - 3 * sm} Z`} fill={b.hair} />
          </>
        )}
        {who === "broker" && (
          <path d={`M-20,${-452 - 2 * sm} C-13,${-460 - 2 * sm} -4,${-460 - 2 * sm} 1,${-456 - 2 * sm} C6,${-460 - 2 * sm} 15,${-460 - 2 * sm} 22,${-452 - 2 * sm} C14,${-455 - 2 * sm} 7,${-454 - 2 * sm} 1,${-452 - 2 * sm} C-5,${-454 - 2 * sm} -12,${-455 - 2 * sm} -20,${-452 - 2 * sm} Z`} fill={b.hair} />
        )}
        {old && (
          <g transform={`translate(1,${-451 - 3 * sm}) scale(${1 + 0.06 * sm},1) translate(-1,451)`}>
            <path d="M-33,-446 C-26,-463 -8,-465 1,-456 C10,-465 28,-463 35,-446 C26,-451 12,-449 1,-446 C-10,-449 -24,-451 -33,-446 Z" fill={who === "mali" ? "#8D939F" : "#4A4F5A"} />
            <path d="M-24,-454 C-18,-458 -12,-459 -6,-455 M8,-455 C14,-459 20,-458 26,-454" fill="none" stroke={who === "mali" ? "#E3E6EC" : "#A9AEB9"} strokeWidth={2} />
          </g>
        )}
      </g>
      <g transform={`translate(${tx * 0.45 + hairLag * 0.5},0)`}>
        {who === "nikhil" && (
          <>
            <path d="M-52,-478 C-60,-536 -30,-566 4,-564 C40,-562 62,-532 52,-478 C50,-498 46,-510 40,-518 C24,-508 0,-512 -16,-526 C-30,-514 -42,-502 -48,-476 Z" fill={b.hair} />
            <path d="M-16,-526 C2,-548 34,-548 48,-520 C36,-530 12,-532 -16,-526 Z" fill={b.lock ?? "#2E3440"} transform={`rotate(${hairLag * 0.8} -16 -530)`} />
          </>
        )}
        {who === "broker" && (
          <>
            <path d="M-51,-476 C-58,-530 -40,-560 -8,-564 C34,-570 62,-542 52,-476 C51,-494 49,-506 44,-516 C28,-528 -4,-530 -30,-522 C-42,-514 -48,-500 -51,-476 Z" fill={b.hair} />
            <path d="M-34,-524 C-22,-552 22,-572 48,-538 C28,-548 -4,-544 -34,-524 Z" fill="#343C4A" transform={`rotate(${hairLag * 0.5} -30 -526)`} />
            <path d="M-22,-540 C-4,-554 18,-558 34,-550" fill="none" stroke="#7C879B" strokeWidth={2.4} strokeLinecap="round" opacity={0.8} />
          </>
        )}
        {who === "cabbie" && (
          <>
            <path d="M-50,-474 C-57,-530 -44,-566 -4,-569 C40,-570 60,-534 50,-474 C50,-494 47,-508 42,-519 C28,-535 -26,-537 -41,-519 C-46,-508 -50,-494 -50,-474 Z" fill={b.hair} />
            <path d="M-34,-524 C-28,-546 -12,-557 6,-559 M-14,-530 C-8,-546 6,-554 24,-553 M10,-531 C16,-543 28,-548 38,-544 M-46,-508 C-46,-526 -40,-542 -30,-550" fill="none" stroke="#5A6376" strokeWidth={2.6} strokeLinecap="round" opacity={0.75} transform={`rotate(${hairLag * 0.35} 0 -530)`} />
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
        {(who === "uncle" || who === "kirana") && (
          <>
            <path d="M-58,-482 C-68,-540 -36,-572 2,-572 C40,-572 68,-540 58,-482 C56,-506 48,-524 36,-532 C14,-542 -16,-542 -36,-532 C-48,-524 -56,-506 -58,-482 Z" fill={b.hair} />
            <path d="M-46,-520 C-40,-546 -20,-560 4,-562 M-30,-534 C-22,-548 0,-554 22,-552 M52,-506 C52,-524 46,-540 36,-548 M-55,-500 C-55,-510 -53,-518 -50,-524" fill="none" stroke="#C9CED8" strokeWidth={2.6} strokeLinecap="round" opacity={0.85} />
          </>
        )}
        {who === "late" && (
          <>
            <path d="M-52,-474 C-64,-528 -46,-566 -10,-566 C-2,-576 34,-574 46,-552 C62,-540 60,-500 52,-474 C51,-492 48,-504 42,-512 C32,-506 24,-514 18,-522 C8,-510 -8,-512 -14,-522 C-22,-510 -36,-508 -42,-512 C-48,-502 -51,-490 -52,-474 Z" fill={b.hair} />
            <path d="M-40,-528 C-34,-548 -18,-556 -6,-552 M-8,-532 C2,-550 18,-556 32,-548 M22,-532 C32,-542 42,-542 48,-532" fill="none" stroke="#5B463C" strokeWidth={3.4} strokeLinecap="round" transform={`rotate(${hairLag * 0.4} 0 -530)`} />
          </>
        )}
        {who === "mali" && (
          <>
            <path d="M-59,-528 C-64,-506 -62,-484 -57,-466 L-49,-476 C-53,-492 -52,-508 -48,-522 Z M59,-528 C64,-506 62,-484 57,-466 L49,-476 C53,-492 52,-508 48,-522 Z" fill={b.hair} />
            {/* woven straw hat; it slides on its own (cap = degrees) and lags the head */}
            <g transform={`rotate(${(a.cap ?? 0) + hairLag * 0.3} 0 -528)`}>
              <path d="M-46,-520 C-20,-514 20,-514 46,-520 L44,-508 C20,-503 -20,-503 -44,-508 Z" fill="#7A4A2A" opacity={0.28} />
              <path d="M-52,-532 C-52,-580 -34,-606 0,-606 C34,-606 52,-580 52,-532 Z" fill="#EBCB86" stroke="#A97B32" strokeWidth={2.5} />
              <path d="M-47,-566 C-20,-558 20,-558 47,-566 M-38,-588 C-16,-581 16,-581 38,-588 M-26,-602 C-32,-580 -34,-556 -33,-534 M0,-606 V-534 M26,-602 C32,-580 34,-556 33,-534" fill="none" stroke="#C79A4C" strokeWidth={2.2} />
              <path d="M-53,-550 C-24,-540 24,-540 53,-550 L53,-534 C24,-524 -24,-524 -53,-534 Z" fill="#C96A42" stroke="#94411F" strokeWidth={2} />
              <path d="M-102,-522 C-96,-540 -58,-544 -50,-540 C-22,-530 22,-530 50,-540 C58,-544 96,-540 102,-522 C70,-508 30,-505 0,-505 C-30,-505 -70,-508 -102,-522 Z" fill="#F0D595" stroke="#A97B32" strokeWidth={2.5} strokeLinejoin="round" />
              <path d="M-88,-522 C-50,-513 50,-513 88,-522 M-74,-532 C-40,-521 40,-521 74,-532" fill="none" stroke="#C79A4C" strokeWidth={2} />
              <path d="M-96,-526 C-88,-535 -66,-540 -52,-538" fill="none" stroke="#FFF6DA" strokeWidth={3} strokeLinecap="round" />
            </g>
          </>
        )}
        {who === "guard" && (
          <>
            <path d="M-58,-530 C-62,-506 -60,-484 -56,-468 L-49,-476 C-53,-492 -52,-508 -48,-524 Z M58,-530 C62,-506 60,-484 56,-468 L49,-476 C53,-492 52,-508 48,-524 Z" fill={b.hair} />
            {/* peaked cap; it slides on its own (cap = degrees) and lags the head */}
            <g transform={`translate(${(a.cap ?? 0) * 0.7},${-Math.abs(a.cap ?? 0) * 0.2}) rotate(${(a.cap ?? 0) + hairLag * 0.35} 0 -532)`}>
              <path d="M-58,-554 C-82,-566 -88,-590 -68,-600 C-32,-616 32,-616 68,-600 C88,-590 82,-566 58,-554 Z" fill={b.top[1]} stroke={o2} strokeWidth={2.5} />
              <path d="M-66,-594 C-34,-608 6,-610 34,-606" fill="none" stroke="#6E94C6" strokeWidth={4} strokeLinecap="round" opacity={0.75} />
              <path d="M-60,-558 C-30,-567 30,-567 60,-558 L59,-532 C30,-541 -30,-541 -59,-532 Z" fill="#132640" stroke={o2} strokeWidth={2} />
              <path d="M-59,-535 C-30,-544 30,-544 59,-535" fill="none" stroke="#E5B24C" strokeWidth={5} />
              <path d="M-60,-534 C-30,-543 30,-543 60,-534 C54,-519 30,-514 0,-514 C-30,-514 -54,-519 -60,-534 Z" fill="#171A21" stroke="#050608" strokeWidth={2} />
              <path d="M-44,-526 C-28,-532 -6,-534 10,-533" fill="none" stroke="#8E9BB3" strokeWidth={3} strokeLinecap="round" opacity={0.7} />
              <path d="M0,-590 L15,-584 C17,-568 11,-557 0,-550 C-11,-557 -17,-568 -15,-584 Z" fill="#F3C765" stroke="#8F6414" strokeWidth={2.5} strokeLinejoin="round" />
              <circle cx={0} cy={-572} r={5} fill="#C94A3F" />
            </g>
          </>
        )}
        {who !== "guard" && who !== "mali" && <path d={b.round ? "M-50,-524 C-42,-554 -20,-568 2,-569" : "M-46,-520 C-42,-546 -20,-561 2,-561"} fill="none" stroke="#FFF1C1" strokeWidth={2.5} strokeLinecap="round" opacity={0.55} />}
      </g>
    </g>
  );
};

/* ===================================================================== SMOOTHING */
const TAPS: [number, number][] = [[-0.075, 0.06], [-0.05, 0.13], [-0.025, 0.2], [0, 0.22], [0.025, 0.2], [0.05, 0.13], [0.075, 0.06]];
const avg = (f: (t: number) => number, t: number) => TAPS.reduce((s, [o, w]) => s + w * f(t + o), 0);
const quick = (f: (t: number) => number, t: number) => 0.3 * f(t - 0.02) + 0.4 * f(t) + 0.3 * f(t + 0.02);
/** a hand target that rises 0→1→0 between two times; use as ArmSpec.w */
export const hold = (t: number, a: number, b: number, d = 0.5) => p(t, a, d, INOUT) * (1 - p(t, b, d, INOUT));
/** world point → character space of someone standing at (x,y) with scale s */
export const toChar = (wx: number, wy: number, x: number, y: number, s: number): Pt => [(wx - x) / s, (wy - y) / s];

type State = { x: number; g: Gait | null; turn: number };
/** a character's whole route: stands, walks, stands, walks … */
export const routeAt = (t: number, x: number, walks: WalkPlan[]): State => {
  let at = walks.length ? walks[0].x0 : x;
  let g: Gait | null = null;
  let turn = 0;
  for (const w of walks) {
    if (t >= w.t1) at = w.x1;
    if (t > w.t0 && t < w.t1) {
      g = walkAt(t, w);
      at = g.x;
    }
    turn += (w.x1 < w.x0 ? -1 : 1) * p(t, w.t0 - 0.22, 0.42, INOUT) * (1 - p(t, w.t1 - 0.2, 0.5, INOUT));
  }
  return { x: at, g, turn };
};

type PersonProps = { who: Who; x?: number; y: number; s: number; id: string; t: number; act?: (t: number) => Acting; walks?: WalkPlan[]; ph?: number; shadow?: boolean; /** extra parts on the torso; as a function they get the pendulum angle of the rig (tie, lanyard, strap) */ back?: React.ReactNode | ((swing: number) => React.ReactNode); front?: React.ReactNode | ((swing: number) => React.ReactNode); /** change colours of a look (soaked shirt, greying hair) */ look?: Partial<Body>; style?: React.CSSProperties; /** draw only the arms: a second copy in front of a counter he stands behind */ only?: "arms" };
export const Person: React.FC<PersonProps> = ({ who, x = 0, y, s, id, t, act = (): Acting => ({}), walks = [], ph = 0, shadow = true, back, front, style, only, look }) => {
  const b = look ? { ...LOOK[who], ...look } : LOOK[who];
  const at = (tt: number): State => {
    const r = routeAt(tt, x, walks);
    const f = act(tt).face;
    return f ? { ...r, turn: Math.min(1, Math.max(-1, r.turn + f)) } : r;
  };
  const now = at(t);
  const gx = now.x;
  const cur = act(t);
  const num = (k: keyof Acting, lag = 0, d = 0) => avg((tt) => (act(tt)[k] as number | undefined) ?? d, t - lag);
  const T = avg((tt) => at(tt).turn, t);
  const TH = avg((tt) => at(tt).turn, t + 0.1); // the head leads the turn
  const m = Math.abs(T);
  // speeding up (+) / braking (−), signed by direction
  const push = (tt: number) => {
    const v = (q: number) => {
      const r = at(q);
      return r.g ? r.g.vel * r.g.dir : 0;
    };
    return v(tt) - v(tt - 0.2);
  };
  const vel = (tt: number) => at(tt).g?.vel ?? 0;
  const leanAt = (tt: number) => (act(tt).lean ?? 0) + 3 * at(tt).turn * vel(tt) + 5 * push(tt) + 0.7 * sway(tt, ph);
  const lean = avg(leanAt, t - 0.04);
  const headLag = -4 * avg(push, t - 0.09) + 1.2 * sway(t - 0.09, ph);
  const hairLag = -12 * avg(push, t - 0.14) + 1.2 * sway(t - 0.14, ph);
  const tie = -16 * avg(push, t - 0.12) + 1.3 * (avg(leanAt, t - 0.18) - lean) + avg((tt) => 4 * (at(tt).g?.swing ?? 0) * vel(tt), t - 0.14) + 0.8 * sway(t - 0.14, ph) - lean * 0.5;
  const br = 1 + 0.013 * breath(t - 0.04, ph);
  const sq = avg((tt) => (at(tt).g?.squash ?? 1) * (act(tt).squash ?? 1), t);
  const hipShift = 2.6 * sway(t, ph) * (1 - m) + avg((tt) => 4 * (at(tt).g?.swing ?? 0) * vel(tt), t);

  const feetAt = (tt: number) => {
    const r = at(tt);
    return ([0, 1] as const).map((i) => {
      const f = r.g ? r.g.feet[i] : { x: r.x, lift: 0, rot: 0 };
      const fx = (f.x - r.x) / s + (i ? 1 : -1) * 20;
      const kn = act(tt).kneel ?? 0;
      if (!kn) return { f, fx };
      // one knee down: the front foot steps out a little, the back foot goes behind and stands on its toes
      const dir = r.turn < 0 ? -1 : 1;
      const front = (i === 1) === dir > 0;
      return { f: { x: f.x, lift: f.lift + 16 * Math.sin(Math.PI * kn) * (front ? 0.5 : 1), rot: f.rot - (front ? 0 : 74 * kn) }, fx: fx + dir * kn * (front ? 46 : -82) };
    });
  };
  const feet = feetAt(t);
  // the pelvis sinks just enough for both feet to reach their footprints; averaged, so heel strikes land softly
  const dropAt = (tt: number) =>
    Math.max(0, ...feetAt(tt).map(({ f, fx }, i) => {
      const dx = fx - (i ? 1 : -1) * HIP_X;
      const heel = f.rot < 0 ? Math.sin(-f.rot * RAD) * 26 : 0;
      return -17 - f.lift - heel - Math.sqrt(((THIGH + SHIN) * 0.984) ** 2 - Math.min(dx * dx, 12000)) - HIP_Y;
    }));
  const bob = avg((tt) => (at(tt).g?.bob ?? 0) + (act(tt).bob ?? 0) + Math.max(dropAt(tt), KNEEL * (act(tt).kneel ?? 0)), t);

  const shX = (b.w + 2) * (1 - 0.14 * m);
  const armAngles = (side: 1 | -1, tt: number) => {
    const r = at(tt);
    const spec = (side === -1 ? act(tt).L : act(tt).R) ?? {};
    const v = r.g?.vel ?? 0;
    const sw = r.g ? v * (at(tt - 0.07).g?.swing ?? 0) * (side === -1 ? 1 : -1) * 24 : 0;
    const restSh = -side * (5 + 1.6 * breath(tt, ph)) + sw;
    const restFore = restSh + lerp(side * 7, -Math.sign(r.turn || 1) * (8 + 16 * v), Math.min(1, Math.abs(r.turn)));
    const W = spec.to ? cl(spec.w ?? 1) : 0;
    if (!W || !spec.to) return { sh: restSh, fore: restFore, W: 0 };
    const hx = spec.to[0] - (spec.plumb ? hipShift : 0);
    const hy = spec.to[1] - (spec.plumb ? bob : 0);
    const q = -lean * RAD; // undo the torso lean, so the hand stays where it was asked to be
    const hit: Pt = [hx * Math.cos(q) - (hy + 232) * Math.sin(q), hx * Math.sin(q) + (hy + 232) * Math.cos(q) - 232];
    const sho: Pt = [shX * side, -394];
    const bd = spec.bend ?? side;
    const { mid, end } = solveTwoBoneIK(sho, hit, 84, 78, bd < 0 ? -1 : 1);
    if (Math.abs(bd) < 1) {
      const o = solveTwoBoneIK(sho, hit, 84, 78, bd < 0 ? 1 : -1).mid;
      const k = (1 - Math.abs(bd)) / 2;
      mid[0] = lerp(mid[0], o[0], k);
      mid[1] = lerp(mid[1], o[1], k);
    }
    const sh = restSh + W * norm(ang(sho, mid) - restSh);
    return { sh, fore: restFore + W * norm(ang(mid, end) - restFore), W };
  };
  const arm = (side: 1 | -1): Arm => {
    const spec = (side === -1 ? cur.L : cur.R) ?? {};
    const ref = armAngles(side, t);
    const mean = (k: "sh" | "fore", lag: number) => ref[k] + avg((tt) => norm(armAngles(side, tt)[k] - ref[k]), t - lag);
    const sh = mean("sh", 0);
    const fore = mean("fore", 0.02);
    const wrist = fore + 0.45 * norm(mean("fore", 0.1) - fore);
    const hw = spec.hr == null ? 0 : (spec.hrW ?? avg((tt) => armAngles(side, tt).W, t));
    return { sh, el: norm(fore - sh), hand: spec.hand, hr: wrist + hw * norm((spec.hr ?? 0) - (spec.plumb ? lean : 0) - wrist), item: spec.item };
  };
  const L = arm(-1);
  const R = arm(1);
  const armEl = (side: 1 | -1, v: Arm) => <ArmG side={side} shX={shX} shY={-394} a={v} sleeve={`url(#${id}tp)`} sleeveD={b.top[2]} skin={`url(#${id}sk)`} skinD={b.skin[2]} rolled={b.rolled} thick={b.thick} watch={side === 1 && (who === "nikhil" || who === "uncle" || who === "late" || who === "cabbie")} />;
  // turned: the far arm passes behind the chest. It cross-fades between the layers, so there is no pop.
  const farL = cl(-T * 1.4 - 0.2) * (1 - armAngles(-1, t).W);
  const farR = cl(T * 1.4 - 0.2) * (1 - armAngles(1, t).W);
  const face: Acting = {
    ...cur,
    lookX: quick((tt) => act(tt).lookX ?? 0, t),
    lookY: quick((tt) => act(tt).lookY ?? 0, t),
    open: quick((tt) => act(tt).open ?? 0, t),
    smile: num("smile", 0.02, 0.2),
    squint: num("squint"),
    brow: num("brow"),
    browTilt: num("browTilt"),
    cap: num("cap", 0.05),
    turn: num("turn", 0.03) + TH * 0.9,
  };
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
      {shadow && !only && (
        <>
          <ellipse cx={0} cy={4} rx={105} ry={15} fill={`url(#${id}sd)`} opacity={0.7} />
          {feet.map(({ f, fx }, i) => (
            <ellipse key={i} cx={fx + 6 * T} cy={3} rx={40 + f.lift * 0.6} ry={8} fill={`url(#${id}sd)`} opacity={1 - f.lift / 36} />
          ))}
        </>
      )}
      {!only && <g>
        {feet.map(({ f, fx }, i) => (
          <Leg key={i} hip={[(i ? 1 : -1) * HIP_X * (1 - 0.35 * m) + hipShift, HIP_Y + bob]} foot={f} fx={fx} turn={T} side={i ? 1 : -1} pants={b.pants} shoe={b.shoe} k={b.thick} />
        ))}
        <path d={`M${-b.hw},${-252 + bob} C${-b.hw - 2},${-236 + bob} -50,${-218 + bob} -44,${-212 + bob} L44,${-212 + bob} C50,${-218 + bob} ${b.hw + 2},${-236 + bob} ${b.hw},${-252 + bob} Z`} fill={b.pants[0]} transform={`translate(${hipShift},0) scale(${1 - 0.12 * m},1)`} />
      </g>}
      <g transform={`translate(${hipShift},${bob}) translate(0,-232) rotate(${lean}) scale(${1 / sq},${br * sq}) translate(0,232)`}>
        {!only && (
          <>
        {typeof back === "function" ? back(tie) : back}
        {farL > 0 && armEl(-1, L)}
        {farR > 0 && armEl(1, R)}
        <g transform={`translate(${T * 3},0) scale(${1 - 0.12 * m},1)`}>
          <Torso who={who} b={b} id={id} tie={tie} />
        </g>
        <path d={b.round ? "M-22,-430 C-22,-414 -20,-404 -18,-398 C-8,-389 8,-389 18,-398 C20,-404 22,-414 22,-430 Z" : "M-15,-432 C-15,-416 -13,-406 -11,-400 C-4,-393 4,-393 11,-400 C13,-406 15,-416 15,-432 Z"} fill={b.skin[2]} />
        <g transform={`translate(${T * 4},${num("nod", 0.05)}) rotate(${num("head", 0.06) + headLag - lean * 0.45} 0 -416)`}>
          <Head who={who} b={b} id={id} t={t} hairLag={hairLag} a={face} />
        </g>
        {typeof front === "function" ? front(tie) : front}
          </>
        )}
        {farL < 1 && cur.over !== "L" && <g opacity={1 - farL}>{armEl(-1, L)}</g>}
        {farR < 1 && <g opacity={1 - farR}>{armEl(1, R)}</g>}
        {farL < 1 && cur.over === "L" && <g opacity={1 - farL}>{armEl(-1, L)}</g>}
      </g>
    </svg>
  );
};
