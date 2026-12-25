import React from "react";
import { AbsoluteFill, Easing } from "remotion";
import tl from "../timelines/flat-rate.json";
import { BEB, bump, C, CommentBar, DarkBG, DEV, Floor, focus, glassDark, glassLight, GoldText, INOUT, lerp, lightArc, makeStoryReel, mixC, p, Pill, ProfileCard, rack, SANS, Scene, Sfx, Slots, sp, Sparkles, stageMask, Bubble, talkOpen, ticks, Timeline, Top, TopPill, WarmBG, wordClock } from "../storykit/kit";
import { Acting, Agreement, Backpack, gaze, MovingBox, Person, reach, Suitcase, walkAt, WalkPlan, Who } from "./Cast";

/*
 * "Flat Rate vs Reducing Balance — the 4-room landlord" — @niks.finance, 9:16, 60 fps, cut to the Viraj v3 voice (73 s).
 *
 * NUMBERS (worked example, labelled on screen): ₹1,00,000 for 3 years.
 *   flat 10 %      1,00,000 × 10 % × 3 = ₹30,000 interest; EMI 1,30,000 / 36 = ₹3,611 → effective ≈ 17.9 % a year
 *   reducing 10 %  EMI ₹3,226.72 × 36 = 1,16,162 → ₹16,162 interest
 *   difference     ₹13,838 (1.86×)
 *   flat loans repay principal evenly (₹2,778 a month), so ₹25,000 blocks clear in months 9, 18 and 27.
 */
const clock = wordClock(tl as Timeline);
const { w, st, talking } = clock;
export const FLAT_RATE_SEC = clock.sec;

const K = {
  khel: w("hook1", 5),
  maalik: w("hook1", 8),
  sec60: w("hook2", 2),
  flat: st("flat"),
  rent1: w("flat", 8),
  left: st("left"),
  gaye: w("left", 5),
  one: st("one"),
  demand: st("demand"),
  rent: w("demand", 6),
  ask0: st("ask0"),
  ask: st("ask"),
  khaali: w("ask", 4),
  poora: w("ask", 6),
  laugh: st("laugh"),
  hanse: w("laugh", 1),
  agree: st("agree"),
  kh2: w("agree", 5),
  bhare: w("agree", 8),
  lagega: w("agree", 10),
  truth: st("truth"),
  game: st("game"),
  fir: w("game", 5),
  loan: st("loan"),
  p10: w("loan", 3),
  y3: w("loan", 7),
  lakh: w("loan", 11),
  shrink: st("shrink"),
  full: st("full"),
  poore: w("full", 5),
  lakh2: w("full", 6),
  ten: st("ten"),
  t10: w("ten", 5),
  eighteen: st("eighteen"),
  p18: w("eighteen", 4),
  sixteen: st("sixteen"),
  s16: w("sixteen", 0),
  t30: w("sixteen", 5),
  double: w("double", 1),
  whisper: st("whisper"),
  mehnga: w("whisper", 8),
  jaal: w("whisper", 9),
  next: st("next"),
  red: w("next", 6),
  guide: st("guide"),
  comment: w("guide", 4),
  kw: w("guide", 6),
  cta: st("cta"),
  follow: w("cta", 2),
};
const WIPE = K.next - 0.25;
const CLICK = K.follow + 0.5;
const arc = lightArc(K.game + 0.1, WIPE);

/* ===================================================================== LIGHT + DEPTH */
export const Shafts: React.FC<{ t: number; op?: number }> = ({ t, op = 1 }) => (
  <div style={{ position: "absolute", inset: 0, mixBlendMode: "screen", opacity: op, pointerEvents: "none" }}>
    {[0, 1, 2].map((i) => (
      <div key={i} style={{ position: "absolute", left: -260 + i * 210, top: 250, width: 110 + i * 26, height: 1500, transform: "rotate(-32deg)", transformOrigin: "0 0", background: "linear-gradient(180deg, rgba(255,227,179,0.62), rgba(255,227,179,0.10) 75%, rgba(255,227,179,0))", filter: "blur(14px)", opacity: 0.5 + 0.08 * Math.sin(t * 0.7 + i) }} />
    ))}
    {Array.from({ length: 16 }).map((_, i) => {
      const x = 80 + ((i * 197) % 760) + Math.sin(t * 0.5 + i) * 26;
      const y = 460 + ((i * 131 + t * 14) % 900);
      return <div key={`d${i}`} style={{ position: "absolute", left: x, top: y, width: 5 + (i % 3) * 2, height: 5 + (i % 3) * 2, borderRadius: 9, background: "#FFE9BF", opacity: 0.35 + 0.25 * Math.sin(t * 1.1 + i * 2) }} />;
    })}
  </div>
);
/** blurred foreground leaves: the plane closest to the lens */
export const Leaves: React.FC<{ x: number; y: number; s: number; t: number; flip?: boolean }> = ({ x, y, s, t, flip }) => (
  <svg width={360 * s} height={360 * s} viewBox="-180 -340 360 360" style={{ position: "absolute", left: x - 180 * s, top: y - 340 * s, overflow: "visible", filter: "blur(6px)", transform: flip ? "scaleX(-1)" : undefined }}>
    {[-62, -34, -8, 20, 48].map((r, i) => (
      <g key={r} transform={`rotate(${r + 2.2 * Math.sin(t * 0.9 + i)})`}>
        <path d={`M0,0 C-34,-90 -38,-200 0,${-280 - (i % 2) * 40} C38,-200 34,-90 0,0 Z`} fill={i % 2 ? "#3F7D4E" : "#2F6640"} />
        <path d="M0,-10 L0,-250" stroke="#6FAF78" strokeWidth={4} />
      </g>
    ))}
  </svg>
);

/* ===================================================================== THE BUILDING (scenes 1 + 2 share it) */
const ROOMS: { x: number; y: number; who: Who; wall: string; wallD: string }[] = [
  { x: 110, y: 486, who: "rohan", wall: "#F3E3C6", wallD: "#E0C89E" },
  { x: 550, y: 486, who: "aman", wall: "#F6DDB9", wallD: "#E4C08C" },
  { x: 110, y: 796, who: "kabir", wall: "#F1E0CB", wallD: "#DCC1A0" },
  { x: 550, y: 796, who: "nikhil", wall: "#F8E4BE", wallD: "#E7C88F" },
];
const RW = 420;
const RH = 292;
const STREET = 1402;
/** each roommate: walks to the door in his room, the lamp goes off, then he leaves the building at street level */
const LEAVE = [K.left + 0.15, K.left + 0.6, K.left + 1.05];
const OFF = LEAVE.map((a) => a + 0.95);
const OUT: WalkPlan[] = OFF.map((a) => ({ x0: 540, x1: -190, t0: a + 0.12, t1: a + 2.72, steps: 9, ramp: 0.3 }));
const lit = (i: number, t: number) => (i === 3 ? 1 : 1 - p(t, OFF[i], 0.18, INOUT));

const RoomProps: React.FC<{ i: number; t: number }> = ({ i, t }) => (
  <svg width={RW} height={RH} viewBox={`0 0 ${RW} ${RH}`} style={{ position: "absolute", left: 0, top: 0 }}>
    {/* door on the left wall */}
    <path d="M28,64 L98,64 L98,262 L28,262 Z" fill="#6B4227" stroke="#50301B" strokeWidth={4} />
    <path d="M36,74 L90,74 L90,150 L36,150 Z M36,162 L90,162 L90,250 L36,250 Z" fill="#7D4F30" />
    <circle cx={84} cy={166} r={5} fill="#E5B24C" />
    {/* window with afternoon sky */}
    <path d="M318,56 L396,56 L396,140 L318,140 Z" fill="#BFDDF8" stroke="#8C5332" strokeWidth={6} />
    <path d="M357,56 L357,140 M318,98 L396,98" stroke="#8C5332" strokeWidth={4} />
    <circle cx={378} cy={78} r={10} fill="#FFE9AE" />
    {i === 0 && (
      <g>
        <path d="M250,196 C250,176 396,176 396,196 L400,258 L246,258 Z" fill="#3E7F95" stroke="#2A5C6E" strokeWidth={3} />
        <path d="M240,212 C240,200 262,200 262,212 L262,258 L240,258 Z M386,212 C386,200 408,200 408,212 L408,258 L386,258 Z" fill="#4C93AA" stroke="#2A5C6E" strokeWidth={3} />
      </g>
    )}
    {i === 1 && (
      <g>
        <path d="M292,150 L402,150 L402,258 L292,258 Z" fill="#8C5332" stroke="#65391F" strokeWidth={4} />
        <path d="M300,204 L394,204" stroke="#65391F" strokeWidth={5} />
        {["#C64B2E", "#E5A93B", "#3E7F95", "#4BA27F", "#8C3141", "#53719F"].map((c, k) => (
          <path key={k} d={`M${304 + k * 15},${164 + (k % 3) * 5} h11 V201 H${304 + k * 15} Z M${306 + k * 15},${216 + ((k + 1) % 3) * 5} h11 V255 H${306 + k * 15} Z`} fill={c} />
        ))}
      </g>
    )}
    {i === 2 && (
      <g>
        <path d="M262,222 L404,222 L404,258 L262,258 Z" fill="#B5495A" stroke="#8C3141" strokeWidth={3} />
        <path d="M256,176 L268,176 L268,262 L256,262 Z M398,200 L410,200 L410,262 L398,262 Z" fill="#65391F" />
        <path d="M270,206 C270,198 312,198 312,206 L312,224 L270,224 Z" fill="#FFFDF8" stroke="#D8CDB8" strokeWidth={2} />
      </g>
    )}
    {/* lamp cord */}
    <path d="M210,0 L210,26" stroke="#3A3A40" strokeWidth={3} />
    <path d="M192,42 C192,24 228,24 228,42 Z" fill={["#C64B2E", "#1E4E5F", "#8C5332", "#1E4E5F"][i]} />
    <circle cx={210} cy={45} r={8} fill={lit(i, t) > 0.5 ? "#FFF3C4" : "#5B6472"} />
  </svg>
);

const Room: React.FC<{ i: number; t: number }> = ({ i, t }) => {
  const r = ROOMS[i];
  const L = lit(i, t);
  const leave = i < 3 ? LEAVE[i] : 999;
  const idle: Acting = { smile: 0.5, ...gaze(t, [[0, 0.1, 0]], i * 2.1) };
  const home = 215;
  const walk: WalkPlan | undefined = i < 3 ? { x0: home, x1: 66, t0: leave, t1: leave + 0.95, steps: 4, ramp: 0.25 } : undefined;
  const gone = i < 3 ? p(t, leave + 0.72, 0.2, INOUT) : 0;
  // everyday life before the move: tea, book, wave, laptop. Hands are back at rest, prop gone, before the first step.
  const settle = i < 3 ? p(t, leave - 0.45, 0.42, INOUT) : 0;
  const rest = (s: 1 | -1, x: number, y: number): [number, number] => [lerp(x, s * 74, settle), lerp(y, -240, settle)];
  const prop = (n: React.ReactNode) => <g opacity={1 - Math.min(1, settle * 1.8)}>{n}</g>;
  const act: Acting =
    i === 0
      ? { ...idle, R: { path: (tt) => rest(1, ...reach([[0, 40, -300], [K.flat + 0.9, 20, -416], [K.flat + 1.9, 40, -300]])(tt)), bend: -1, hand: "fist", hr: 0, item: prop(<Mug />) } }
      : i === 1
        ? { ...idle, lookY: 0.8, nod: 3, L: { path: () => rest(-1, -34, -300), bend: 1, hand: "fist", hr: 0 }, R: { path: () => rest(1, 34, -300), bend: -1, hand: "fist", hr: 0, item: prop(<OpenBook />) } }
        : i === 2
          ? { ...idle, smile: 0.9, open: 0.2, R: { path: (tt) => rest(1, 118 + 22 * Math.sin(tt * 7), -500), hand: "open", hr: 180 * (1 - settle) } }
          : (() => {
              const look = gaze(t, [[0, -0.2, 0.8], [K.demand + 1.25, 0.1, 0.9], [K.rent + 0.35, -0.5, 1]], 1.4);
              const shock = p(t, K.rent + 0.4, 0.25, INOUT);
              return { ...look, smile: 0.3 - 0.6 * shock, brow: 1.2 * shock, open: 0.55 * shock, mouthW: 13 - 4 * shock, L: { path: (tt: number) => [-26, -286 + 4 * Math.sin(tt * 17) * (1 - shock)] as [number, number], bend: 1 as const, hand: "fist" as const }, R: { path: (tt: number) => [30, -286 + 4 * Math.sin(tt * 17 + 2) * (1 - shock)] as [number, number], bend: -1 as const, hand: "fist" as const } };
            })();
  return (
    <div style={{ position: "absolute", left: r.x, top: r.y, width: RW, height: RH, overflow: "hidden", background: `linear-gradient(180deg, ${r.wall}, ${r.wallD})` }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 258, height: 34, background: "linear-gradient(180deg, #A9683F, #7E4A2B)" }} />
      <RoomProps i={i} t={t} />
      {/* tungsten halo */}
      <div style={{ position: "absolute", left: -20, top: -150, width: 460, height: 460, background: "radial-gradient(circle, rgba(255,223,158,0.75), rgba(255,223,158,0) 66%)", opacity: L * (0.8 + 0.05 * Math.sin(t * 2 + i)), mixBlendMode: "screen" }} />
      {gone < 1 && (
        <div style={{ position: "absolute", inset: 0, opacity: 1 - gone }}>
          <Person who={r.who} x={i === 3 ? 268 : home} y={272} s={0.4} id={`rm${i}`} t={t} ph={i * 0.27} a={i < 3 && t > leave ? { smile: 0.4, blink: act.blink } : act} walk={walk} />
        </div>
      )}
      {i === 3 && (
        <svg width={RW} height={RH} style={{ position: "absolute", left: 0, top: 0 }}>
          {/* desk + laptop in front of him */}
          <path d="M196,184 L342,184 L342,196 L196,196 Z" fill="#A9683F" stroke="#7A4527" strokeWidth={2} />
          <path d="M206,196 L216,196 L216,266 L206,266 Z M322,196 L332,196 L332,266 L322,266 Z" fill="#7A4527" />
          <path d="M240,146 L298,146 L302,184 L236,184 Z" fill="#CBD5E1" stroke="#94A3B8" strokeWidth={2.5} strokeLinejoin="round" />
          <circle cx={269} cy={166} r={5} fill="#94A3B8" />
        </svg>
      )}
      {/* lamp off: cool slate */}
      {L < 1 && <div style={{ position: "absolute", inset: 0, background: "#1E293B", opacity: 0.72 * (1 - L) }} />}
      {i < 3 && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 128, textAlign: "center", fontFamily: BEB, fontSize: 60, letterSpacing: "0.16em", color: "#C7D2E3", opacity: 0.9 * p(t, OFF[i] + 0.2, 0.3, INOUT) }}>EMPTY</div>
      )}
      <div style={{ position: "absolute", left: 14, bottom: 5, fontFamily: SANS, fontWeight: 800, fontSize: 19, letterSpacing: "0.06em", color: mixC([199, 210, 227, 0.75], [255, 247, 227, 1], L) }}>ROOM {i + 1} · ₹10K</div>
    </div>
  );
};
const Mug: React.FC = () => (
  <g transform="translate(-6,-4)">
    <path d="M-20,-30 L16,-30 L13,14 C6,18 -10,18 -17,14 Z" fill="#FFFDF8" stroke="#C64B2E" strokeWidth={4} />
    <path d="M16,-22 C34,-22 34,4 14,4" fill="none" stroke="#C64B2E" strokeWidth={5} />
  </g>
);
const OpenBook: React.FC = () => (
  <g transform="translate(-34,-6)">
    <path d="M0,-6 C-18,-20 -42,-20 -58,-12 L-58,-66 C-42,-74 -18,-72 0,-60 C18,-72 42,-74 58,-66 L58,-12 C42,-20 18,-20 0,-6 Z" fill="#FFFDF8" stroke="#1E4E5F" strokeWidth={5} strokeLinejoin="round" />
    <path d="M0,-6 L0,-60" stroke="#1E4E5F" strokeWidth={3} />
  </g>
);

/** closed facade over a room: plaster, two warm windows, balcony rail */
const Facade: React.FC<{ i: number; t: number }> = ({ i, t }) => {
  const r = ROOMS[i];
  const win = (x: number) => (
    <g key={x}>
      <path d={`M${x},62 C${x},34 ${x + 106},34 ${x + 106},62 L${x + 106},204 L${x},204 Z`} fill="#FFD98E" stroke="#8C5332" strokeWidth={8} />
      <path d={`M${x + 53},44 L${x + 53},204 M${x},118 L${x + 106},118`} stroke="#8C5332" strokeWidth={5} />
      <path d={`M${x + 8},60 L${x + 46},54 L${x + 14},112 L${x + 8},112 Z`} fill="#fff" opacity={0.35} />
    </g>
  );
  return (
    <svg width={RW} height={RH} viewBox={`0 0 ${RW} ${RH}`} style={{ position: "absolute", left: r.x, top: r.y }}>
      <defs>
        <linearGradient id={`fc${i}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FFF6E2" />
          <stop offset="1" stopColor="#E9D3AE" />
        </linearGradient>
      </defs>
      <path d={`M0,0 H${RW} V${RH} H0 Z`} fill={`url(#fc${i})`} />
      {win(62)}
      {win(252)}
      <path d="M36,212 L384,212 L384,224 L36,224 Z M36,270 L384,270 L384,280 L36,280 Z" fill="#8C5332" />
      {Array.from({ length: 13 }).map((_, k) => (
        <path key={k} d={`M${48 + k * 27},222 L${48 + k * 27},272`} stroke="#A9683F" strokeWidth={7} />
      ))}
      {[90, 330].map((x, k) => (
        <g key={x} transform={`translate(${x},212) rotate(${1.5 * Math.sin(t + k + i)})`}>
          {[-26, -9, 9, 26].map((q) => (
            <path key={q} d={`M0,0 C${q - 8},-14 ${q - 4},-34 ${q},-40 C${q + 6},-30 ${q + 6},-12 0,0 Z`} fill="#4E8F5C" />
          ))}
        </g>
      ))}
    </svg>
  );
};

const Building: React.FC<{ t: number; open: number }> = ({ t, open }) => (
  <>
    {/* skyline */}
    <svg width={1080} height={1000} style={{ position: "absolute", left: 0, top: 440, opacity: 0.35, filter: "blur(3px)" }}>
      <path d="M-20,1000 V360 H60 V220 H150 V420 H230 V150 H330 V1000 Z M720,1000 V190 H820 V330 H900 V120 H1000 V280 H1100 V1000 Z" fill="#9DB4DC" />
    </svg>
    {/* roof */}
    <svg width={1000} height={80} viewBox="0 0 1000 80" style={{ position: "absolute", left: 40, top: 412 }}>
      <path d="M22,24 H978 L960,76 H40 Z" fill="#C46A42" stroke="#9A4C2A" strokeWidth={4} strokeLinejoin="round" />
      <path d="M40,24 V8 H960 V24" fill="none" stroke="#8C5332" strokeWidth={6} />
      <path d="M700,8 V-34 H790 V8 Z" fill="#7F8EA6" stroke="#5D6A80" strokeWidth={3} />
    </svg>
    {/* shell */}
    <div style={{ position: "absolute", left: 84, top: 480, width: 912, height: STREET - 480, background: "linear-gradient(90deg, #E8D0A6, #F3E1C1 30%, #DDC096)", boxShadow: "0 30px 60px rgba(60,40,20,0.28), inset 0 0 0 8px #8C5332" }} />
    {ROOMS.map((_, i) => (
      <Room key={i} i={i} t={t} />
    ))}
    {open < 1 && (
      <div style={{ opacity: 1 - open }}>
        {ROOMS.map((_, i) => (
          <Facade key={i} i={i} t={t} />
        ))}
      </div>
    )}
    {/* ground floor + entrance */}
    <svg width={1080} height={330} viewBox="0 0 1080 330" style={{ position: "absolute", left: 0, top: 1096 }}>
      <path d="M92,0 H988 V306 H92 Z" fill="#E9D2AB" />
      <path d="M92,0 H988 V14 H92 Z" fill="#8C5332" />
      {[170, 300, 700, 830].map((x) => (
        <path key={x} d={`M${x},84 h88 v104 h-88 Z`} fill="#CFE2F6" stroke="#8C5332" strokeWidth={6} />
      ))}
      <path d="M462,306 V56 C462,26 618,26 618,56 V306 Z" fill="#3B2415" stroke="#8C5332" strokeWidth={10} />
      <path d="M474,306 V66 C474,46 606,46 606,66 V306 Z" fill="#241509" />
      <path d="M430,30 H650 L668,56 H412 Z" fill="#C46A42" stroke="#9A4C2A" strokeWidth={3} />
      <path d="M0,306 H1080 V330 H0 Z" fill="#B9AE9C" />
      <path d="M0,306 H1080 V313 H0 Z" fill="#D8CFBF" />
    </svg>
    <div style={{ position: "absolute", left: 0, top: STREET + 24, width: 1080, height: 60, background: "#8E8779" }} />
  </>
);

/* ===================================================================== SCENES 1 + 2 */
const UNCLE_IN: WalkPlan = { x0: 1240, x1: 735, t0: 0.15, t1: 2.35, steps: 4, ramp: 0.45 };
const UNCLE_RENT: WalkPlan = { x0: 1190, x1: 742, t0: K.demand - 0.3, t1: K.rent - 0.15, steps: 7, ramp: 0.45 };
const SPLIT = K.flat - 0.35; // the facade opens and the foreground pair clears
const SceneBuilding: React.FC<{ t: number }> = ({ t }) => {
  const open = p(t, SPLIT, 0.55, INOUT);
  const clear = p(t, SPLIT - 0.05, 0.42, INOUT);
  const push = 0.05 * p(t, 0, K.flat, INOUT) * (1 - open);
  const zoomIn = p(t, K.rent + 0.55, 1.1, INOUT); // dolly towards the doorstep
  const cam = 1 + push + 0.16 * Math.sin(open * Math.PI) * 0.5 + 0.3 * zoomIn;
  const u1 = gaze(t, [[0, -0.9, 0], [K.sec60 - 0.5, -0.1, 0.05]], 0.7);
  const tapA = bump(t, K.sec60 + 0.35, 0.25) + bump(t, K.sec60 + 0.75, 0.25);
  const n1 = gaze(t, [[0, 0.6, -0.7], [1.0, 0.9, -0.1], [K.sec60 + 0.4, 0.1, 0]], 2.2);
  const palm = p(t, K.rent - 0.1, 0.4, INOUT);
  const bill = sp(t, K.rent + 0.02, { damping: 12, stiffness: 170 });
  const u2 = gaze(t, [[0, -0.9, 0], [K.rent - 0.35, -0.55, -0.7]], 3.1);
  return (
    <AbsoluteFill>
      <WarmBG t={t} />
      <AbsoluteFill style={stageMask}>
        <AbsoluteFill style={{ transform: `scale(${cam})`, transformOrigin: "640px 1230px" }}>
          <Building t={t} open={open} />
          {/* the three who leave, at street level */}
          {OUT.map((plan, i) => {
            if (t < plan.t0 - 0.02 || t > plan.t1) return null;
            const S = 0.47;
            const fade = p(t, plan.t0, 0.25, INOUT);
            const g = walkAt(t, plan);
            const lagX = walkAt(t - 0.09, plan).x;
            const y = STREET - 4;
            const strap = 5 * Math.cos(2 * Math.PI * (((plan.x0 - lagX) / 81) % 1)) * g.vel;
            const face: Acting = { smile: 0.35, lookX: -0.4, ...{ blink: gaze(t, [[0, 0, 0]], i * 1.7).blink } };
            return (
              <div key={i} style={{ position: "absolute", inset: 0, opacity: fade }}>
                {i === 0 && <Suitcase x={lagX + 62} y={y} s={0.55} roll={(lagX - plan.x0) * 8} />}
                {i === 0 && <Person who="rohan" x={0} y={y} s={S * 1.05} id="out0" t={t} walk={plan} a={{ ...face, R: { path: () => [(lagX + 62 - g.x) / (S * 1.05), -232], hand: "fist" } }} />}
                {i === 1 && <Person who="aman" x={0} y={y} s={S} id="out1" t={t} walk={plan} a={face} back={<Backpack dy={strap} side={1} />} />}
                {i === 2 && <Person who="kabir" x={0} y={y} s={S} id="out2" t={t} walk={plan} a={{ ...face, lean: 5, L: { path: () => [-72, -262], hand: "fist", bend: 1 }, R: { path: () => [72, -262], hand: "fist", bend: -1 } }} front={<g transform={`translate(0,${-262 + strap * 0.5})`}><MovingBox /></g>} />}
              </div>
            );
          })}
          {/* rent day */}
          {t > UNCLE_RENT.t0 && (
            <Person
              who="uncle"
              x={0}
              y={STREET - 2}
              s={0.53}
              id="unc2"
              t={t}
              walk={UNCLE_RENT}
              a={{ ...u2, smile: 0.35, brow: 0.5 * palm, open: 0, L: t > UNCLE_RENT.t1 ? { path: reach([[0, -86, -238], [UNCLE_RENT.t1, -158, -352]], 0.4), hand: "open", hr: lerp(10, 96, palm) } : undefined }}
            />
          )}
          {bill > 0 && (
            <div style={{ position: "absolute", left: 566 - 150, top: 1096, width: 300, display: "flex", justifyContent: "center", transform: `translateY(${(1 - bill) * 40 + 4 * Math.sin(t * 2.4)}px) scale(${0.5 + 0.5 * bill})`, transformOrigin: "50% 100%", opacity: Math.min(1, bill * 1.6) }}>
              <div style={{ padding: "8px 26px 10px", borderRadius: 22, textAlign: "center", background: "linear-gradient(150deg, #FFE7A3, #F5B942 55%, #C98A2E)", border: "3px solid #FFF3CF", boxShadow: "0 16px 34px rgba(120,70,0,0.4), 0 0 30px rgba(245,185,66,0.5)", color: "#3A2404" }}>
                <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 20, letterSpacing: "0.12em" }}>RENT DUE</div>
                <div style={{ fontFamily: BEB, fontSize: 62, lineHeight: 0.95 }}>₹40,000</div>
              </div>
            </div>
          )}
        </AbsoluteFill>
        <Shafts t={t} op={1 - 0.6 * open} />
        {/* foreground pair of the hook */}
        {clear < 1 && (
          <AbsoluteFill style={{ opacity: 1 - clear, transform: `scale(${1 + 0.16 * clear + push})`, transformOrigin: "540px 1000px", filter: clear > 0.01 ? `blur(${10 * clear}px)` : undefined }}>
            <Person who="nikhil" x={225} y={1424} s={1.02} id="nk1" t={t} ph={0.3} a={{ ...n1, brow: 0.5 + 0.5 * p(t, K.sec60 + 0.4, 0.3, INOUT), smile: 0.35, head: -4 * p(t, K.sec60 + 0.5, 0.5, INOUT) }} />
            <Person
              who="uncle"
              x={0}
              y={1426}
              s={1.1}
              id="unc1"
              t={t}
              walk={UNCLE_IN}
              a={{
                ...u1,
                smile: lerp(0.4, 0.95, p(t, K.sec60 - 0.4, 0.4, INOUT)),
                squint: 0.25 * p(t, K.sec60 - 0.4, 0.4, INOUT),
                L: t > UNCLE_IN.t1 ? { path: reach([[0, -86, -240], [UNCLE_IN.t1, -124, -296]], 0.5), hand: "fist", hr: -6, item: <g opacity={p(t, 2.45, 0.22, INOUT)} transform={`scale(${0.7 + 0.3 * p(t, 2.45, 0.32, INOUT)})`}><Agreement flex={0.8 * tapA} /></g> } : undefined,
                R: t > K.sec60 - 0.3 ? { path: (tt) => { const b = bump(tt, K.sec60 + 0.35, 0.25) + bump(tt, K.sec60 + 0.75, 0.25); const [x, y] = reach([[0, 86, -240], [K.sec60 - 0.1, -8, -352]], 0.42)(tt); return [x - 26 * b, y - 10 * b]; }, bend: -1, hand: "point", hr: -70 } : undefined,
              }}
            />
            <Leaves x={60} y={1500} s={0.8} t={t} />
            <Leaves x={1040} y={1510} s={0.7} t={t} flip />
          </AbsoluteFill>
        )}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** hook title: kicker → timer pill, two lines of metallic gold */
const Hook: React.FC<{ t: number }> = ({ t }) => {
  const end = K.flat - 0.35;
  if (t > end + 0.35) return null;
  const out = p(t, end, 0.3, INOUT);
  const swap = p(t, K.sec60 - 0.15, 0.3, INOUT);
  const ring = p(t, K.sec60 - 0.1, 2.2, Easing.bezier(0.45, 0, 0.55, 1));
  const line = (text: string, top: number, at: number, id: string) => (
    <div style={{ position: "absolute", top, left: 0, width: 1080, display: "flex", justifyContent: "center" }}>
      <div style={{ overflow: "hidden", padding: "0 12px" }}>
        <div style={{ transform: `translateY(${(1 - p(t, at, 0.6)) * 108}%)`, filter: "drop-shadow(0 5px 10px rgba(150,95,10,0.35))" }}>
          <GoldText text={text} w={760} h={106} size={112} family={BEB} id={id} shine={(t * 0.35) % 1} y={96} spacing={4} />
        </div>
      </div>
    </div>
  );
  return (
    <div style={{ position: "absolute", inset: 0, opacity: 1 - out, transform: `translateY(${-24 * out}px)` }}>
      <div style={{ position: "absolute", top: 116, left: 0, width: 1080, display: "flex", justifyContent: "center" }}>
        <div style={{ position: "absolute", opacity: 1 - p(t, K.sec60 - 0.15, 0.15, INOUT), transform: `translateY(${-14 * swap}px)` }}>
          <TopPill dark={false} dot={C.gold} pin={sp(t, -0.8)}>HOW A LANDLORD EXPLAINED</TopPill>
        </div>
        {swap > 0 && (
          <div style={{ position: "absolute", opacity: p(t, K.sec60, 0.15, INOUT), transform: `translateY(${14 * (1 - swap)}px) scale(${0.8 + 0.2 * sp(t, K.sec60 - 0.15)})` }}>
            <TopPill dark={false} dot={C.coral} pin={1}>
              <svg width={30} height={30} viewBox="-15 -15 30 30" style={{ marginLeft: -6 }}>
                <circle r={11} fill="none" stroke="rgba(20,26,46,0.15)" strokeWidth={4} />
                <circle r={11} fill="none" stroke={C.coral} strokeWidth={4} strokeDasharray={69.1} strokeDashoffset={69.1 * ring} transform="rotate(-90)" strokeLinecap="round" />
              </svg>
              IN 60 SECONDS
            </TopPill>
          </div>
        )}
      </div>
      {line("FLAT RATE", 178, -0.5, "hk1")}
      {line("LOAN TRAP", 280, -0.4, "hk2")}
    </div>
  );
};

/* ===================================================================== SCENE 3 — HALLWAY */
const SceneTalk: React.FC<{ t: number }> = ({ t }) => {
  const swap = p(t, K.laugh - 0.1, 0.3, INOUT); // rack focus: Nikhil → Uncle
  const away = p(t, K.truth - 0.05, 0.6, INOUT); // both soften when the 4-room card takes over
  const chuck = (tt: number) => Math.max(0, Math.sin(Math.PI * Math.min(4, Math.max(0, (tt - K.hanse) / 0.24)))) * (tt > K.hanse && tt < K.hanse + 0.96 ? 1 : 0);
  const laughing = p(t, K.hanse - 0.1, 0.2, INOUT) * (1 - p(t, K.agree - 0.25, 0.3, INOUT));
  const nk = gaze(t, [[0, 0.8, 0], [K.khaali - 0.35, -0.8, 0.1], [K.poora - 0.1, 0.75, 0], [K.agree + 1.0, 0.7, 0.6], [K.truth, 0.1, -0.2]], 1.1);
  const un = gaze(t, [[0, -0.7, 0], [K.agree - 0.05, -0.45, 0.8], [K.kh2, -0.75, 0]], 2.6);
  const taps = [K.kh2, K.bhare, K.lagega].map((a) => a + 0.02);
  const tap = (tt: number) => taps.reduce((s, a) => s + bump(tt, a, 0.26), 0);
  const askOpen = talkOpen(t, talking(t, ["ask"]));
  const agOpen = talkOpen(t, talking(t, ["agree"]));
  const lean = p(t, K.agree - 0.1, 0.5, INOUT);
  const push = 1 + 0.03 * p(t, K.ask0, K.truth - K.ask0, INOUT);
  const bub = (txt: React.ReactNode, col: string) => <span style={{ fontFamily: DEV, fontWeight: 800, fontSize: 43, lineHeight: 1.2, color: col }}>{txt}</span>;
  return (
    <AbsoluteFill>
      <WarmBG t={t} />
      <AbsoluteFill style={{ ...stageMask, ...focus(away, 14, 0.75) }}>
        <AbsoluteFill style={{ transform: `scale(${push})`, transformOrigin: "540px 900px" }}>
          {/* wall, dado, floor */}
          <div style={{ position: "absolute", left: 0, top: 380, width: 1080, height: 960, background: "linear-gradient(115deg, #FFF4DA, #F1DEBB 55%, #DFC59A)" }} />
          <div style={{ position: "absolute", left: 0, top: 1130, width: 1080, height: 212, background: "linear-gradient(180deg, #2A6275, #1E4E5F)", borderTop: "12px solid #8C5332" }} />
          <div style={{ position: "absolute", left: 0, top: 1340, width: 1080, height: 140, background: "linear-gradient(180deg, #B07247, #7E4A2B)" }} />
          {/* the three empty rooms */}
          <div style={{ filter: "blur(3px)" }}>
            {[70, 300, 530].map((x, i) => (
              <div key={x} style={{ position: "absolute", left: x, top: 780, width: 180, height: 562, background: "linear-gradient(180deg, #1E293B, #0F172A)", border: "12px solid #8C5332", borderBottom: "none", boxSizing: "border-box" }}>
                <div style={{ position: "absolute", left: 0, right: 0, top: 34, textAlign: "center", fontFamily: BEB, fontSize: 38, letterSpacing: "0.1em", color: "#8FA0B8" }}>ROOM {i + 1}</div>
              </div>
            ))}
            {/* lit window on the uncle's side */}
            <div style={{ position: "absolute", left: 800, top: 770, width: 220, height: 280, border: "12px solid #8C5332", boxSizing: "border-box", background: "linear-gradient(180deg, #CDE6FF, #FFEFC9)" }}>
              <div style={{ position: "absolute", left: 92, top: 0, width: 10, height: 256, background: "#8C5332" }} />
            </div>
          </div>
          <Shafts t={t} />
          <div style={focus(swap * (1 - away), 3.5, 0.9)}>
            <Person
              who="nikhil"
              x={300}
              y={1400}
              s={1.13}
              id="nk3"
              t={t}
              ph={0.2}
              a={{
                ...nk,
                head: -5 * p(t, K.ask, 0.4, INOUT) * (1 - p(t, K.laugh, 0.5, INOUT)),
                brow: 0.7 * (1 - swap) + 0.9 * p(t, K.agree + 1, 0.3, INOUT),
                browTilt: 0.8 * p(t, K.ask + 0.2, 0.3, INOUT) * (1 - p(t, K.agree + 1, 0.4, INOUT)),
                open: Math.max(askOpen, 0.35 * p(t, K.lagega, 0.25, INOUT)),
                smile: 0.05 - 0.3 * p(t, K.agree + 1, 0.4, INOUT),
                L: { path: reach([[0, -72, -240], [K.khaali - 0.3, -158, -372], [K.laugh + 0.2, -72, -240]]), hand: t > K.khaali - 0.12 && t < K.laugh + 0.4 ? "point" : "open", hr: t > K.khaali - 0.12 && t < K.laugh + 0.4 ? -72 : undefined },
                R: { path: reach([[0, 72, -240], [K.poora - 0.25, 138, -338], [K.laugh + 0.3, 72, -240]]), hand: "open" },
              }}
            />
          </div>
          <div style={focus((1 - swap) * p(t, K.ask0 - 0.1, 0.3, INOUT) * (1 - away), 3.2, 0.92)}>
            <Person
              who="uncle"
              x={778 - 8 * lean}
              y={1402}
              s={1.18}
              id="un3"
              t={t}
              a={{
                ...un,
                lean: -4.5 * lean + 3 * laughing,
                bob: -8 * chuck(t),
                squash: 1 + 0.022 * chuck(t) - 0.01 * laughing,
                head: 6 * laughing - 2 * chuck(t - 0.06) * laughing,
                squint: Math.max(0.95 * laughing, 0.25),
                smile: Math.max(laughing, 0.65),
                open: Math.max(0.75 * laughing, agOpen),
                brow: 0.5 * laughing + 0.4 * p(t, K.kh2, 0.3, INOUT),
                L: { path: reach([[0, -92, -262], [K.agree - 0.25, -126, -306]], 0.5), hand: "fist", hr: -5 + 3 * tap(t), item: <Agreement flex={tap(t)} /> },
                R: {
                  path: (tt) => {
                    const [x, y] = reach([[0, 92, -240], [K.hanse, 52, -286], [K.agree + 0.3, -2, -360]], 0.42)(tt);
                    return [x - 34 * tap(tt), y - 10 * tap(tt)];
                  },
                  bend: -1,
                  hand: t > K.agree + 0.45 ? "point" : "open",
                  hr: t > K.agree + 0.45 ? -72 : undefined,
                },
              }}
            />
          </div>
          <Leaves x={30} y={1500} s={0.72} t={t} />
          {/* bubbles sit above the heads, tails stop short of the faces */}
          <Bubble x={56} y={470} w={510} h={176} tail={[300, 730]} u={sp(t, K.ask)} out={p(t, K.laugh - 0.15, 0.25, INOUT)}>
            {bub(<>3 कमरे खाली हैं —<br />पूरा ₹40,000 क्यों?</>, C.ink)}
          </Bubble>
          <Bubble x={500} y={456} w={520} h={176} tail={[775, 690]} u={sp(t, K.agree)} out={p(t, K.truth - 0.2, 0.25, INOUT)}>
            {bub(<>एग्रीमेंट 4 कमरों का है,<br /><span style={{ color: C.crimson }}>किराया पूरा लगेगा!</span></>, C.ink)}
          </Bubble>
        </AbsoluteFill>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ===================================================================== SCENES 4 + 5 — ONE CARD: 4 ROOMS → 4 LOAN BLOCKS */
const CARD = { x: 70, y: 610, w: 940, h: 790 };
const FLIP = K.game + 0.15;
const MONTHS = (t: number) => 1 + 26 * p(t, K.shrink + 0.1, K.full + 0.55 - K.shrink, INOUT);
/** block i is paid off in month 9, 18, 27 (even principal: ₹25,000 every 9 months) */
const paid = (i: number, t: number) => {
  if (i > 2) return 0;
  let lo = K.shrink;
  let hi = K.full + 0.7;
  for (let k = 0; k < 24; k++) {
    const m = (lo + hi) / 2;
    if (MONTHS(m) < 9 * (i + 1) - 0.02) lo = m;
    else hi = m;
  }
  return p(t, lo, 0.28, INOUT);
};
const RoomIcon: React.FC<{ on: number; w: number; label?: string }> = ({ on, w: W, label }) => (
  <svg width={W} height={W * 0.8} viewBox="0 0 100 80">
    <path d="M6,74 V30 L50,6 L94,30 V74 Z" fill={mixC([30, 41, 59, 0.9], [255, 217, 142, 1], on)} stroke={mixC([71, 85, 105, 1], [140, 83, 50, 1], on)} strokeWidth={4} strokeLinejoin="round" />
    <path d="M40,74 V48 H60 V74" fill={mixC([15, 23, 42, 1], [140, 83, 50, 1], on)} />
    {label && <text x={50} y={40} textAnchor="middle" fontFamily="BEB" fontSize={18} fill={mixC([148, 163, 184, 1], [90, 48, 20, 1], on)}>{label}</text>}
  </svg>
);
const PiP: React.FC<{ t: number }> = ({ t }) => {
  const at = K.full + 0.45;
  const u = sp(t, at, { damping: 13, stiffness: 170 }) * (1 - p(t, K.ten - 0.35, 0.25, INOUT));
  if (u <= 0.001) return null;
  const shock = p(t, K.lakh2 - 0.05, 0.22, INOUT);
  const g = gaze(t, [[0, -0.2, 0], [K.poore - 0.15, -0.7, 0.9]], 0.4);
  const sh = 5 * Math.sin(t * 60) * bump(t, K.lakh2, 0.5);
  return (
    <div style={{ position: "absolute", left: 790, top: 396, width: 196, height: 196, borderRadius: "50%", overflow: "hidden", transform: `scale(${u})`, border: `6px solid ${mixC([255, 255, 255, 0.45], [248, 113, 113, 1], shock)}`, background: "linear-gradient(180deg, #EAF1FF, #FAF4E6)", boxShadow: `0 0 40px rgba(248,113,113,${0.15 + 0.35 * shock}), 0 18px 40px rgba(0,0,0,0.5)` }}>
      <Person who="nikhil" x={92 + sh} y={376} s={0.615} id="nkp" t={t} shadow={false} a={{ ...g, blink: shock > 0.2 ? 0 : g.blink, brow: 1.5 * shock, open: 0.8 * shock, mouthW: 13 - 4 * shock, smile: 0.2 - 0.6 * shock }} />
    </div>
  );
};
const SceneLoan: React.FC<{ t: number }> = ({ t }) => {
  const u = p(t, K.truth - 0.1, 0.75, INOUT); // the card lifts off the agreement
  const fl = p(t, FLIP, 0.75, INOUT);
  const a = 180 * fl;
  const front = a < 90;
  const out = p(t, K.ten - 0.12, 0.3, INOUT);
  const tilt = 1 - p(t, K.loan + 0.2, 1.2, INOUT);
  const zoom = 1 + 0.045 * p(t, K.poore - 0.2, 0.7, INOUT);
  const m = MONTHS(t);
  const left = t < K.shrink ? 100000 : 100000 - (100000 * (m - (m < 2 ? 1 : 0))) / 36;
  const stuck = p(t, K.lakh2 - 0.05, 0.3, INOUT);
  const shake = 6 * Math.sin(t * 62) * bump(t, K.lakh2, 0.35);
  const brk = p(t, K.p10 - 0.05, 0.5, INOUT);
  const cx = lerp(660, 540, u);
  const cy = lerp(1010, CARD.y + CARD.h / 2, u);
  const k = lerp(0.12, 1, u);
  const chip = (txt: string, at: number, col: string) => {
    const q = sp(t, at);
    return <div style={{ opacity: Math.min(1, q * 1.5), transform: `scale(${0.75 + 0.25 * q})`, padding: "9px 22px", borderRadius: 999, border: `2px solid ${col}`, background: `${col}22`, fontFamily: SANS, fontWeight: 800, fontSize: 28, color: C.white, whiteSpace: "nowrap" }}>{txt}</div>;
  };
  const face: React.CSSProperties = { position: "absolute", inset: 0, borderRadius: 40, boxSizing: "border-box" };
  const BX = (i: number) => 44 + i * 216;
  return (
    <AbsoluteFill style={{ opacity: 1 - out }}>
      <AbsoluteFill style={{ opacity: arc.darkIn(t) }}>
        <DarkBG t={t} beams={0.6 * arc.darkIn(t)} />
        <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse 60% 34% at 92% 6%, rgba(26,75,255,0.26), rgba(26,75,255,0) 70%)" }} />
      </AbsoluteFill>
      <AbsoluteFill style={{ ...stageMask, opacity: p(t, K.truth - 0.1, 0.25, INOUT) }}>
        <div style={{ position: "absolute", left: cx - CARD.w / 2 + shake, top: cy - CARD.h / 2, width: CARD.w, height: CARD.h, transform: `perspective(1500px) scale(${k * zoom * (1 - 0.2 * Math.sin(fl * Math.PI))}) rotateX(${7 * tilt * fl}deg) rotateY(${(front ? a : a - 180) - 7 * tilt * fl}deg)`, transformOrigin: "50% 45%" }}>
          {front ? (
            <div style={{ ...face, background: "linear-gradient(150deg, #FFFDF8, #FAF0DA)", border: "3px solid #E6D2B5", boxShadow: "0 40px 90px rgba(60,40,10,0.35)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 34 }}>
              <div style={{ fontFamily: BEB, fontSize: 72, letterSpacing: "0.06em", color: C.ink }}>4-ROOM AGREEMENT</div>
              <div style={{ display: "flex", gap: 26 }}>
                {[0, 1, 2, 3].map((i) => (
                  <RoomIcon key={i} on={i === 3 ? 1 : 0} w={186} label={i === 3 ? "IN USE" : "EMPTY"} />
                ))}
              </div>
              <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 46, color: C.crimson, opacity: p(t, w("truth", 3), 0.35, INOUT) }}>FULL RENT ANYWAY: ₹40,000</div>
            </div>
          ) : (
            <div style={{ ...face, ...glassDark(40), background: "linear-gradient(160deg, rgba(20,32,66,0.96), rgba(8,13,32,0.96))", overflow: "hidden" }}>
              {/* specular sweep */}
              <div style={{ position: "absolute", top: -100, left: -300 + ((t * 190) % 1700), width: 150, height: 1100, background: "rgba(255,255,255,0.07)", transform: "skewX(-25deg)", filter: "blur(12px)" }} />
              <div style={{ position: "absolute", left: 0, right: 0, top: 30, display: "flex", justifyContent: "center", gap: 16 }}>
                {chip("₹1,00,000 LOAN", K.fir, C.gold)}
                {chip("10% FLAT", K.p10, C.coral)}
                {chip("3 YEARS", K.y3, C.blue)}
              </div>
              {/* interest bracket: always the full width */}
              {brk > 0 && (
                <>
                  <div style={{ position: "absolute", left: 0, right: 0, top: 116, textAlign: "center", opacity: brk, fontFamily: BEB, fontSize: 48, letterSpacing: "0.02em", color: C.coral, textShadow: `0 0 ${14 + 18 * stuck}px rgba(248,113,113,0.6)` }}>INTEREST: ₹10,000 / YEAR ON ₹1,00,000</div>
                  <svg width={CARD.w} height={60} style={{ position: "absolute", left: 0, top: 176, overflow: "visible", filter: `drop-shadow(0 0 ${10 + 12 * stuck}px rgba(248,113,113,0.8))` }}>
                    <path d={`M${CARD.w / 2 - 426 * brk},46 V14 H${CARD.w / 2 + 426 * brk} V46`} fill="none" stroke={C.coral} strokeWidth={8 + 3 * stuck} strokeLinejoin="round" strokeLinecap="round" />
                  </svg>
                </>
              )}
              {[0, 1, 2, 3].map((i) => {
                const q = sp(t, FLIP + 0.42 + i * 0.09);
                const off = paid(i, t);
                const live = 1 - off;
                return (
                  <React.Fragment key={i}>
                    <div style={{ position: "absolute", left: BX(i), top: 240, width: 204, height: 262, borderRadius: 26, boxSizing: "border-box", border: `3px solid ${mixC([71, 85, 105, 0.8], [45, 212, 191, 1], live)}`, background: mixC([15, 23, 42, 0.9], [45, 212, 191, 0.14], live), boxShadow: live > 0.02 ? `0 0 ${34 * live}px rgba(45,212,191,${0.35 * live})` : undefined, opacity: Math.min(1, q * 1.5), transform: `translateY(${(1 - q) * 50}px) scale(${0.8 + 0.2 * q})`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 14 }}>
                      <RoomIcon on={live} w={112} />
                      <div style={{ position: "relative", height: 62, width: 200, textAlign: "center" }}>
                        <div style={{ position: "absolute", inset: 0, fontFamily: BEB, fontSize: 56, lineHeight: "62px", color: C.white, opacity: 1 - Math.min(1, off * 2) }}>₹25,000</div>
                        <div style={{ position: "absolute", inset: 0, fontFamily: SANS, fontWeight: 800, fontSize: 32, lineHeight: "62px", color: "#94A3B8", opacity: Math.max(0, off * 2 - 1) }}>PAID ✓</div>
                      </div>
                    </div>
                    {/* red beams still land on the rooms that are already paid off */}
                    {stuck > 0 && (
                      <div style={{ position: "absolute", left: BX(i) + 12, top: 196, width: 180, height: 300 * stuck, background: `linear-gradient(180deg, rgba(248,113,113,${0.62 + 0.12 * Math.sin(t * 6)}), rgba(248,113,113,0.06))`, clipPath: "polygon(38% 0, 62% 0, 100% 100%, 0 100%)" }} />
                    )}
                  </React.Fragment>
                );
              })}
              {/* sum → loan left */}
              <div style={{ position: "absolute", left: 44, right: 44, top: 540, display: "flex", alignItems: "flex-end", justifyContent: "space-between", opacity: p(t, K.lakh - 0.1, 0.35, INOUT) }}>
                <div>
                  <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 24, letterSpacing: "0.1em", color: C.sub }}>LOAN LEFT</div>
                  <div style={{ fontFamily: BEB, fontSize: 104, lineHeight: 1, color: C.emerald, fontVariantNumeric: "tabular-nums" }}>₹{(Math.round(left / 100) * 100).toLocaleString("en-IN")}</div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 24, letterSpacing: "0.1em", color: C.sub }}>INTEREST CHARGED ON</div>
                  <div style={{ fontFamily: BEB, fontSize: 104, lineHeight: 1, color: C.coral, transform: `scale(${1 + 0.08 * bump(t, K.lakh2, 0.4)})`, transformOrigin: "100% 60%" }}>₹1,00,000</div>
                </div>
              </div>
              {/* month slider */}
              <div style={{ position: "absolute", left: 44, right: 44, top: 706, opacity: p(t, K.shrink - 0.25, 0.3, INOUT) }}>
                <div style={{ height: 12, borderRadius: 6, background: "rgba(255,255,255,0.12)" }}>
                  <div style={{ height: 12, borderRadius: 6, width: `${(m / 36) * 100}%`, background: `linear-gradient(90deg, ${C.blue}, ${C.emerald})` }} />
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", marginTop: 12, fontFamily: SANS, fontWeight: 800, fontSize: 24, color: C.sub }}>
                  <span style={{ color: C.white }}>MONTH {Math.floor(m)} OF 36</span>
                  <span>EXAMPLE LOAN</span>
                </div>
              </div>
            </div>
          )}
        </div>
        <PiP t={t} />
        {/* the trap, stamped on the full amount */}
        {stuck > 0 && (
          <div style={{ position: "absolute", left: 80, top: 470, width: 640, display: "flex", justifyContent: "center", transform: `scale(${1.25 - 0.25 * p(t, K.lakh2 - 0.05, 0.22, INOUT)}) rotate(-2deg)`, opacity: Math.min(1, stuck * 1.5) }}>
            <Pill col={C.crimson} solid style={{ fontSize: 34, padding: "14px 28px", boxShadow: "0 0 40px rgba(239,68,68,0.55)" }}>CHARGED ON EMPTY ROOMS TOO!</Pill>
          </div>
        )}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ===================================================================== SCENE 6 — 10 % vs ~18 % */
const VsCard: React.FC<{ t: number; flat: boolean }> = ({ t, flat }) => {
  const col = flat ? C.coral : C.emerald;
  const at = flat ? K.ten - 0.05 : K.ten + 0.1;
  const u = sp(t, at, { damping: 15, stiffness: 130 });
  const focusU = flat ? p(t, K.t30 - 0.4, 0.4, INOUT) : 0;
  const roll = flat ? p(t, K.t30 - 0.35, 0.8, INOUT) : p(t, K.s16 - 0.15, 0.85, INOUT);
  const badge = sp(t, K.p18 - 0.02, { damping: 12, stiffness: 190 });
  const heights = flat ? [4, 4, 4, 4] : [4, 3, 2, 1];
  const sl = flat ? [3 * roll, 0, 0, 0, 0] : [1 * roll, 6 * roll, 1 * roll, 6 * roll, 2 * roll];
  return (
    <div style={{ position: "absolute", left: flat ? 554 : 56, top: 420, width: 470, height: 700, ...glassDark(36), background: "linear-gradient(165deg, rgba(20,32,66,0.92), rgba(8,13,32,0.95))", border: `2px solid ${col}`, boxShadow: `0 0 ${28 + 30 * focusU}px ${col}66, 0 30px 70px rgba(0,0,0,0.5)`, opacity: Math.min(1, u * 1.4), transform: `perspective(1300px) translateX(${(flat ? 1 : -1) * (1 - u) * 120}px) rotateY(${(flat ? -1 : 1) * (4 + 1.2 * Math.sin(t * 0.8))}deg)` }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 30, textAlign: "center", fontFamily: BEB, fontSize: 104, lineHeight: 1, color: col }}>10%</div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 134, textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: 32, letterSpacing: "0.05em", color: C.white }}>{flat ? "FLAT RATE" : "REDUCING RATE"}</div>
      <div style={{ position: "absolute", left: 44, right: 44, top: 204, height: 210, display: "flex", alignItems: "flex-end", gap: 14, borderBottom: "3px solid rgba(255,255,255,0.25)" }}>
        {heights.map((n, i) => {
          const g = sp(t, at + 0.35 + i * 0.1, { damping: 15, stiffness: 140 });
          return (
            <div key={i} style={{ flex: 1, height: `${n * 24 * g}%`, display: "flex", flexDirection: "column-reverse", gap: 6 }}>
              {Array.from({ length: n }).map((_, k) => (
                <div key={k} style={{ flex: 1, borderRadius: 8, background: `${col}${flat ? "D0" : "B0"}`, boxShadow: `0 0 12px ${col}55` }} />
              ))}
            </div>
          );
        })}
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 428, textAlign: "center", fontFamily: SANS, fontWeight: 700, fontSize: 23, color: C.sub }}>{flat ? "interest never drops" : "interest drops as you repay"}</div>
      {/* the reveal, on "18%" */}
      {flat && badge > 0 && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 8, display: "flex", justifyContent: "center", opacity: Math.min(1, badge * 1.6), transform: `scale(${0.6 + 0.4 * badge})` }}>
          <div style={{ width: 430, padding: "8px 0 12px", borderRadius: 28, textAlign: "center", background: "linear-gradient(150deg, #EF4444, #B91C1C)", boxShadow: "0 0 50px rgba(239,68,68,0.6)" }}>
            <div style={{ fontFamily: BEB, fontSize: 118, lineHeight: 0.95, color: "#fff" }}>~18%</div>
            <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 26, letterSpacing: "0.05em", color: "#FFE1E1" }}>10% FLAT, REAL RATE</div>
          </div>
        </div>
      )}
      <div style={{ position: "absolute", left: 0, right: 0, top: 492, textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: 26, letterSpacing: "0.1em", color: C.white, opacity: p(t, (flat ? K.t30 : K.s16) - 0.3, 0.3, INOUT) }}>TOTAL INTEREST</div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 530, display: "flex", justifyContent: "center", opacity: Math.min(1, roll * 5), transform: `scale(${1 + 0.05 * bump(t, (flat ? K.t30 : K.s16) + 0.45, 0.35)})` }}>
        <Slots slots={sl} commas={[2]} size={124} col={col} />
      </div>
    </div>
  );
};
const SceneVs: React.FC<{ t: number }> = ({ t }) => {
  const r = p(t, K.whisper - 0.3, 0.5, INOUT);
  const eq = sp(t, K.double - 0.35, { damping: 14, stiffness: 150 });
  const stamp = sp(t, K.double, { damping: 12, stiffness: 200 });
  const shake = 4 * Math.sin(t * 60) * bump(t, K.double + 0.05, 0.35);
  const vs = sp(t, K.ten + 0.45);
  const lift = 130 * (1 - p(t, K.double - 0.55, 0.5, INOUT)); // centred until the total needs the room
  return (
    <AbsoluteFill>
      <DarkBG t={t} beams={0.8} />
      <AbsoluteFill style={{ ...stageMask, ...focus(r, 24, 0.3), transform: `scale(${1 - 0.06 * r})` }}>
        <AbsoluteFill style={{ transform: `translateY(${lift}px)` }}>
        <VsCard t={t} flat={false} />
        <VsCard t={t} flat />
        <div style={{ position: "absolute", left: 540 - 48, top: 700, width: 96, height: 96, borderRadius: 48, background: "linear-gradient(150deg, #1B2850, #0A1026)", border: `3px solid ${C.gold}`, boxShadow: "0 0 34px rgba(245,185,66,0.45)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: BEB, fontSize: 48, color: C.gold, transform: `scale(${vs})` }}>VS</div>
        </AbsoluteFill>
        {eq > 0 && (
          <div style={{ position: "absolute", left: 56 + shake, top: 1160, width: 968, height: 236, borderRadius: 36, boxSizing: "border-box", background: "linear-gradient(150deg, rgba(80,14,20,0.95), rgba(34,6,14,0.96))", border: `2px solid ${C.crimson}`, boxShadow: "0 0 50px rgba(239,68,68,0.35)", opacity: Math.min(1, eq * 1.5), transform: `translateY(${(1 - eq) * 70}px)`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
            <div style={{ fontFamily: BEB, fontSize: 118, lineHeight: 1, color: C.gold, textShadow: "0 0 30px rgba(245,185,66,0.45)", transform: `scale(${0.8 + 0.2 * stamp})`, opacity: Math.min(1, stamp * 1.6) }}>+₹13,838 EXTRA</div>
            <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 32, color: C.white, marginTop: 8 }}>Example: ₹1,00,000 for 3 years</div>
          </div>
        )}
      </AbsoluteFill>
      <Whisper t={t} />
    </AbsoluteFill>
  );
};

/* ===================================================================== SCENE 7 — REMEMBER */
const Whisper: React.FC<{ t: number }> = ({ t }) => {
  const u = p(t, K.whisper - 0.15, 0.4, INOUT);
  if (u <= 0) return null;
  const tag = sp(t, K.whisper + 0.05);
  const crack = p(t, K.mehnga - 0.45, 0.35, INOUT);
  const trap = p(t, K.mehnga - 0.15, 0.45, INOUT);
  const l1 = p(t, K.whisper + 0.3, 0.5);
  const l2 = p(t, K.mehnga - 0.35, 0.5);
  const drift = 0.97 + 0.05 * p(t, K.whisper, WIPE - K.whisper, INOUT);
  return (
    <AbsoluteFill style={{ opacity: u }}>
      <div style={{ position: "absolute", left: 140, top: 380, width: 800, height: 1000, background: "linear-gradient(180deg, rgba(255,240,200,0.16), rgba(255,240,200,0))", clipPath: "polygon(42% 0, 58% 0, 100% 100%, 0 100%)", filter: "blur(18px)" }} />
      <div style={{ position: "absolute", inset: 0, transform: `scale(${drift})`, transformOrigin: "540px 900px" }}>
        <svg width={420} height={360} viewBox="-210 -180 420 360" style={{ position: "absolute", left: 330, top: 470, overflow: "visible" }}>
          <defs>
            <linearGradient id="trG" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#FFE7A3" />
              <stop offset="0.5" stopColor={C.gold} />
              <stop offset="1" stopColor="#A9741A" />
            </linearGradient>
          </defs>
          {/* jaws of the trap close around the tag */}
          {[1, -1].map((s) => (
            <g key={s} transform={`scale(1,${s}) rotate(${0})`} opacity={trap}>
              <path d={`M-150,${lerp(-60, 0, trap)} A150,${lerp(90, 130, trap)} 0 0 1 150,${lerp(-60, 0, trap)}`} fill="none" stroke="url(#trG)" strokeWidth={22} strokeLinecap="round" />
              {[-108, -72, -36, 0, 36, 72, 108].map((x) => {
                const y = -Math.sqrt(Math.max(0, 1 - (x / 150) ** 2)) * 130;
                return <path key={x} d={`M${x - 15},${y + 8} L${x + 15},${y + 8} L${x * 0.94},${y + 44} Z`} fill="url(#trG)" />;
              })}
            </g>
          ))}
          <g transform={`scale(${tag * lerp(1, 0.62, trap)}) rotate(${-6 + 3 * Math.sin(t * 1.4)})`}>
            {[0, 1].map((h) => (
              <g key={h} transform={`translate(${(h ? 1 : -1) * 7 * crack},0) rotate(${(h ? 1 : -1) * 3 * crack})`}>
                <clipPath id={`tgc${h}`}>
                  <path d={h ? "M10,-120 L-8,-50 L14,-8 L-10,40 L8,120 H220 V-120 Z" : "M10,-120 L-8,-50 L14,-8 L-10,40 L8,120 H-220 V-120 Z"} />
                </clipPath>
                <g clipPath={`url(#tgc${h})`}>
                  <path d="M-130,0 L-84,-74 H118 C130,-74 138,-66 138,-54 V54 C138,66 130,74 118,74 H-84 Z" fill="url(#trG)" stroke="#FFF3CF" strokeWidth={4} strokeLinejoin="round" />
                  <circle cx={-88} cy={0} r={13} fill="#030614" />
                  <text x={32} y={38} textAnchor="middle" fontFamily="BEB" fontSize={108} fill="#3A2404">10%</text>
                </g>
              </g>
            ))}
          </g>
        </svg>
        <div style={{ position: "absolute", left: 40, width: 1000, top: 890, textAlign: "center", fontFamily: SANS, fontWeight: 800, letterSpacing: "-0.02em" }}>
          <div style={{ fontSize: 62, color: C.white, opacity: l1, transform: `translateY(${(1 - l1) * 26}px)` }}>Cheap-looking flat rate</div>
          <div style={{ fontSize: 78, marginTop: 20, color: C.coral, opacity: l2, transform: `translateY(${(1 - l2) * 26}px)`, textShadow: "0 0 34px rgba(248,113,113,0.4)" }}>= the costliest trap</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ===================================================================== SCENE 8 — LENS, BOOK, FOLLOW */
export const Book: React.FC<{ t: number; l1?: string; l2?: string; sub?: string; emblem?: React.ReactNode }> = ({ t, l1 = "SMART LOAN", l2 = "GUIDE", sub = "FLAT VS REDUCING", emblem }) => {
  const W = 360;
  const H = 480;
  const D = 60;
  const face: React.CSSProperties = { position: "absolute", backfaceVisibility: "hidden", WebkitBackfaceVisibility: "hidden" };
  const sheen = ((t * 0.32) % 1) * 900 - 300;
  return (
    <div style={{ width: W, height: H, perspective: 1800 }}>
      <div style={{ position: "relative", width: W, height: H, transformStyle: "preserve-3d", transform: `rotateY(${-26 + 8 * Math.sin(t * 0.9)}deg) rotateX(${6 + 2 * Math.sin(t * 1.3)}deg)` }}>
        <div style={{ ...face, left: W - D / 2 - 6, top: 8, width: D - 6, height: H - 16, transform: "rotateY(90deg)", background: "repeating-linear-gradient(90deg, #FFF8E8 0 3px, #E9DFC8 3px 5px)" }} />
        <div style={{ ...face, left: -D / 2, top: 0, width: D, height: H, transform: "rotateY(-90deg)", background: "linear-gradient(90deg, #0A1A4A, #13286B)", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ transform: "rotate(90deg)", whiteSpace: "nowrap", fontFamily: BEB, fontSize: 28, color: C.gold, letterSpacing: "0.1em" }}>{l1} {l2}</div>
        </div>
        <div style={{ ...face, inset: 0, transform: `translateZ(${-D / 2}px) rotateY(180deg)`, background: "#0A1A4A", borderRadius: "4px 14px 14px 4px" }} />
        <div style={{ ...face, inset: 0, transform: `translateZ(${D / 2}px)`, borderRadius: "4px 14px 14px 4px", background: "linear-gradient(150deg, #1C3A94 0%, #0E2160 55%, #0A1A4A 100%)", boxShadow: "inset 8px 0 0 rgba(0,0,0,0.25)", overflow: "hidden" }}>
          <div style={{ position: "absolute", inset: 16, border: "2px solid rgba(245,185,66,0.6)", borderRadius: 10 }} />
          <div style={{ position: "absolute", left: 0, right: 0, top: 42, textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: 18, letterSpacing: "0.2em", color: "rgba(245,247,255,0.7)" }}>@niks.finance</div>
          {/* 4-room emblem */}
          <svg width={200} height={150} viewBox="0 0 200 150" style={{ position: "absolute", left: 80, top: 82 }}>
            {emblem ?? (<>
            <path d="M20,58 L100,10 L180,58" fill="none" stroke={C.gold} strokeWidth={9} strokeLinejoin="round" strokeLinecap="round" />
            {[[38, 60], [104, 60], [38, 104], [104, 104]].map(([x, y], i) => (
              <path key={i} d={`M${x},${y} h58 v38 h-58 Z`} fill={i === 3 ? C.gold : "rgba(245,185,66,0.12)"} stroke={C.gold} strokeWidth={5} strokeLinejoin="round" />
            ))}
            </>)}
          </svg>
          <div style={{ position: "absolute", left: 0, top: 246 }}>
            <GoldText text={l1} w={360} h={66} size={66} family={BEB} id="bk1" shine={(t * 0.3) % 1} y={58} stroke={2} />
            <GoldText text={l2} w={360} h={76} size={78} family={BEB} id="bk2" shine={(t * 0.3 + 0.2) % 1} y={66} stroke={2} />
          </div>
          <div style={{ position: "absolute", left: 0, right: 0, top: 412, textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: 19, letterSpacing: "0.12em", color: C.white }}>{sub}</div>
          <div style={{ position: "absolute", top: -60, left: sheen, width: 90, height: 640, background: "rgba(255,255,255,0.14)", transform: "skewX(-25deg)", filter: "blur(8px)" }} />
        </div>
      </div>
    </div>
  );
};
const BAN = { x: 110, y: 760, w: 860, h: 250 };
const LENS_R = 172;
const SceneOutro: React.FC<{ t: number }> = ({ t }) => {
  const bannerU = sp(t, K.next - 0.02, { damping: 15, stiffness: 130 });
  const scan = p(t, K.next + 1.15, K.red - 0.3 - K.next - 1.15, INOUT);
  // the lens lands on the "10%", rests there long enough to read "18%", then sweeps the rest
  const lx = lerp(-220, 292, p(t, K.next + 0.05, 0.6, INOUT)) + (BAN.x + BAN.w - 330) * scan;
  const ly = BAN.y + BAN.h / 2 - 10 * Math.sin(scan * Math.PI);
  const lensOp = p(t, K.next + 0.1, 0.3, INOUT) * (1 - p(t, K.red - 0.3, 0.25, INOUT));
  const flip = p(t, K.red - 0.2, 0.5, INOUT);
  const a = 180 * flip;
  const bOut = p(t, K.guide - 0.2, 0.35, INOUT);
  const bookU = sp(t, K.guide - 0.05, { damping: 13, stiffness: 120 });
  const fy = 14 * Math.sin(t * 1.6);
  const r = rack(t, [[K.cta - 0.05, 99]]);
  const banner = (real: boolean) => (
    <div style={{ position: "absolute", left: BAN.x, top: BAN.y, width: BAN.w, height: BAN.h, boxSizing: "border-box", ...glassLight(44), background: real ? "linear-gradient(150deg, #FFF1F1, #FFD9D9)" : "linear-gradient(150deg, #FFFFFF, #F1F5FF)", border: `4px solid ${real ? C.crimson : "#fff"}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: BEB, fontSize: 158, letterSpacing: "0.01em", color: real ? C.crimson : C.ink, whiteSpace: "nowrap" }}>{real ? "18% REAL LOAN" : "10% FLAT LOAN"}</div>
  );
  return (
    <AbsoluteFill style={arc.wipeMask(t)}>
      <WarmBG t={t} />
      <Floor t={t} op={p(t, K.next, 0.6)} />
      {/* beat A: the lens shows what the flat rate really is */}
      {bOut < 1 && (
        <AbsoluteFill style={{ ...stageMask, opacity: (1 - bOut) * Math.min(1, bannerU * 1.4), transform: `translateY(${(1 - bannerU) * 60 - 40 * bOut}px)` }}>
          <div style={{ position: "absolute", inset: 0, transform: `perspective(1600px) rotateX(${a < 90 ? a : a - 180}deg)`, transformOrigin: `540px ${BAN.y + BAN.h / 2}px` }}>
            {a < 90 ? (
              banner(false)
            ) : (
              <div style={{ position: "absolute", left: BAN.x, top: BAN.y, width: BAN.w, height: BAN.h, boxSizing: "border-box", borderRadius: 44, background: "linear-gradient(150deg, #0E9F8E, #0B7F72)", border: "4px solid #7FF0E0", boxShadow: "0 26px 60px rgba(14,159,142,0.4)", display: "flex", alignItems: "center", justifyContent: "center", gap: 26, color: "#fff" }}>
                <svg width={96} height={96} viewBox="-24 -24 48 48"><circle r={21} fill="#fff" /><path d="M-10,1 L-3,8 L11,-7" fill="none" stroke="#0E9F8E" strokeWidth={5.5} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p(t, K.red + 0.15, 0.35, INOUT)} /></svg>
                <div>
                  <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 30, letterSpacing: "0.1em", opacity: 0.85 }}>ALWAYS ASK</div>
                  <div style={{ fontFamily: BEB, fontSize: 104, lineHeight: 1 }}>REDUCING OR FLAT?</div>
                </div>
              </div>
            )}
          </div>
          {lensOp > 0 && (
            <div style={{ position: "absolute", inset: 0, opacity: lensOp }}>
              <AbsoluteFill style={{ clipPath: `circle(${LENS_R}px at ${lx}px ${ly}px)` }}>
                <div style={{ position: "absolute", inset: 0, background: "#FFF5F5" }} />
                <div style={{ position: "absolute", inset: 0, transform: "scale(1.08)", transformOrigin: `${lx}px ${ly}px` }}>{banner(true)}</div>
              </AbsoluteFill>
              <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
                <g transform={`translate(${lx},${ly})`}>
                  <path d={`M${LENS_R * 0.74},${LENS_R * 0.74} L${LENS_R * 1.42},${LENS_R * 1.42}`} stroke="#1E293B" strokeWidth={44} strokeLinecap="round" />
                  <circle r={LENS_R} fill="rgba(255,255,255,0.06)" stroke="#1E293B" strokeWidth={20} />
                  <circle r={LENS_R - 12} fill="none" stroke="rgba(255,255,255,0.6)" strokeWidth={3} />
                  <path d={`M${-LENS_R * 0.62},${-LENS_R * 0.42} A${LENS_R * 0.75},${LENS_R * 0.75} 0 0 1 ${-LENS_R * 0.1},${-LENS_R * 0.74}`} fill="none" stroke="#fff" strokeWidth={13} strokeLinecap="round" opacity={0.75} />
                </g>
              </svg>
            </div>
          )}
        </AbsoluteFill>
      )}
      {/* beat B: the free guide */}
      <AbsoluteFill style={{ ...stageMask, ...focus(r, 8, 0.9) }}>
        {bookU > 0 && (
          <>
            <div style={{ position: "absolute", left: 360, top: 470 + fy + (1 - bookU) * 300, opacity: Math.min(1, bookU * 1.5), transform: `scale(${0.85 + 0.15 * bookU})` }}>
              <Book t={t} />
            </div>
            <div style={{ position: "absolute", left: 370, top: 1000, width: 340, height: 40, borderRadius: "50%", background: "radial-gradient(ellipse, rgba(20,30,70,0.28), rgba(20,30,70,0) 70%)", transform: `scale(${1 - fy / 80})`, opacity: Math.min(1, bookU) }} />
          </>
        )}
        <CommentBar t={t} at={K.comment - 0.2} typeAt={K.kw - 0.3} keyword="LOAN" out={K.cta + 0.05} />
      </AbsoluteFill>
      <ProfileCard t={t} at={K.cta + 0.2} click={CLICK} />
      <Sparkles t={t} at={CLICK + 0.05} cx={559} cy={1348} />
    </AbsoluteFill>
  );
};

/* ===================================================================== EDIT */
const SCENES: Scene[] = [
  [0, K.ask0 + 0.2, SceneBuilding, 0.3],
  [K.ask0 - 0.15, K.game + 0.75, SceneTalk, 0.35],
  [K.truth - 0.1, K.ten + 0.3, SceneLoan, 0.01],
  [K.ten - 0.12, WIPE + 0.8, SceneVs, 0.3],
  [WIPE, 999, SceneOutro, 0.01],
];
const BLUE = C.blue;
const TOPS: Top[] = [
  { a: K.flat, b: K.left - 0.3, pill: "4 ROOMS • ₹40,000 / MONTH", dot: C.gold, l1: "4 FRIENDS,", l2: "ONE FLAT", c2: BLUE, dark: false },
  { a: K.left, b: K.one - 0.3, pill: "4 ROOMS • ₹40,000 / MONTH", dot: C.coral, l1: "THEN THREE", l2: "MOVED OUT", c2: C.crimson, dark: false },
  { a: K.one, b: K.demand - 0.3, pill: "4 ROOMS • ₹40,000 / MONTH", dot: BLUE, l1: "ONLY ONE ROOM", l2: "IN USE", c2: BLUE, dark: false },
  { a: K.demand, b: K.ask0 - 0.3, pill: "RENT DAY", dot: C.coral, l1: "BUT THE BILL?", l2: "STILL FULL", c2: C.crimson, dark: false },
  { a: K.ask0, b: K.laugh - 0.3, pill: "THE QUESTION", dot: BLUE, l1: "WHY PAY FOR", l2: "EMPTY ROOMS?", c2: BLUE, dark: false },
  { a: K.laugh, b: K.truth - 0.3, pill: "THE LANDLORD'S LOGIC", dot: C.gold, l1: "THE CONTRACT", l2: "NEVER SHRINKS", c2: "#C47A12", dark: false },
  { a: K.truth, b: K.game - 0.27, pill: "THE LANDLORD'S LOGIC", dot: C.coral, l1: "THAT'S WHEN", l2: "IT CLICKED", c2: C.crimson, dark: false },
  { a: K.game + 0.4, b: K.loan - 0.3, pill: "THE BANK'S TRICK", dot: C.coral, l1: "FLAT INTEREST", l2: "RATE TRAP", c2: C.gold, dark: true },
  { a: K.loan, b: K.shrink - 0.3, pill: "THE BANK'S TRICK", dot: C.gold, l1: "SAME GAME,", l2: "NEW CONTRACT", c2: C.gold, dark: true },
  { a: K.shrink, b: K.full - 0.3, pill: "1 • LOAN GETS PAID DOWN", dot: C.emerald, l1: "YOUR LOAN", l2: "KEEPS SHRINKING", c2: C.emerald, dark: true },
  { a: K.full, b: K.ten - 0.3, pill: "2 • INTEREST STAYS FULL", dot: C.coral, l1: "THE INTEREST", l2: "DOESN'T", c2: C.coral, dark: true },
  { a: K.ten, b: K.eighteen - 0.02, pill: "THE REAL MATH", dot: C.gold, l1: "SOUNDS LIKE", l2: "A CHEAP LOAN", c2: C.gold, dark: true },
  { a: K.p18 - 0.25, b: K.sixteen - 0.3, pill: "THE REAL MATH", dot: C.coral, l1: "IT COSTS ALMOST", l2: "TWICE AS MUCH", c2: C.coral, dark: true },
  { a: K.sixteen, b: K.whisper - 0.3, pill: "THE REAL MATH", dot: C.coral, l1: "SAME LOAN,", l2: "ALMOST DOUBLE", c2: C.coral, dark: true },
  { a: K.whisper, b: WIPE - 0.1, pill: "REMEMBER", dot: C.gold, l1: "", dark: true },
  { a: K.next + 0.2, b: K.guide - 0.3, pill: "BEFORE YOU SIGN", dot: C.teal, l1: "ASK THIS", l2: "ONE QUESTION", c2: C.teal, dark: false },
  { a: K.guide, b: K.cta - 0.3, pill: "FREE GUIDE", dot: C.gold, l1: "BORROW SMART,", l2: "PAY LESS", c2: BLUE, dark: false },
  { a: K.cta, b: 999, pill: "FOLLOW FOR MORE", dot: BLUE, l1: "MORE MONEY", l2: "TRUTHS AHEAD", c2: BLUE, dark: false },
];
const steps = (plan: WalkPlan, vol: number): Sfx[] =>
  // one soft footfall per planned footprint, at the moment the body reaches it
  Array.from({ length: plan.steps }).map((_, k) => {
    let lo = plan.t0;
    let hi = plan.t1;
    const goal = Math.abs(((plan.x1 - plan.x0) * (k + 0.97)) / plan.steps);
    for (let i = 0; i < 22; i++) {
      const m = (lo + hi) / 2;
      if (Math.abs(walkAt(m, plan).x - plan.x0) < goal) lo = m;
      else hi = m;
    }
    return [lo, "thump", vol, 0.4] as Sfx;
  });
const SFX: Sfx[] = [
  [0.02, "whoosh", 0.35],
  [0.15, "impact", 0.4],
  ...steps(UNCLE_IN, 0.16),
  [2.5, "pop", 0.25],
  [K.sec60 - 0.15, "tick", 0.45],
  [K.sec60 + 0.37, "tick", 0.35],
  [K.sec60 + 0.77, "tick", 0.35],
  [SPLIT, "whoosh2", 0.45],
  [K.rent1, "cash", 0.3],
  ...OFF.map((a) => [a, "click", 0.55] as Sfx),
  ...OFF.map((a) => [a + 0.02, "lowhit", 0.22] as Sfx),
  [K.one, "swell", 0.2],
  ...steps(UNCLE_RENT, 0.18),
  [K.rent, "cash", 0.4],
  [K.rent + 0.45, "buzz", 0.22],
  [K.ask, "pop", 0.35],
  [K.laugh - 0.1, "whoosh", 0.22],
  [K.agree, "pop", 0.35],
  [K.kh2 + 0.04, "tick", 0.4],
  [K.bhare + 0.04, "tick", 0.4],
  [K.lagega + 0.04, "stamp", 0.4],
  [K.truth - 0.05, "swell", 0.3],
  [FLIP, "whoosh2", 0.5],
  [FLIP + 0.3, "subdrop", 0.5],
  ...[0, 1, 2, 3].map((i) => [FLIP + 0.45 + i * 0.09, "pop", 0.22] as Sfx),
  [K.p10, "stamp", 0.3],
  [K.y3, "pop", 0.25],
  [K.lakh, "ding", 0.3],
  ...ticks(K.shrink + 0.1, K.full + 0.55 - K.shrink, 9, 0.16),
  [K.full - 0.05, "riser", 0.25],
  [K.lakh2 - 0.02, "impact", 0.5],
  [K.lakh2, "alarm", 0.22],
  [K.ten - 0.12, "whoosh", 0.35],
  [K.p18 - 0.02, "impact", 0.5],
  [K.p18 + 0.05, "glass", 0.3],
  ...ticks(K.s16 - 0.15, 0.85, 6, 0.32),
  ...ticks(K.t30 - 0.35, 0.8, 3, 0.4),
  [K.t30 + 0.4, "lowhit", 0.45],
  [K.double, "stamp", 0.55],
  [K.double + 0.02, "thump", 0.45],
  [K.whisper - 0.2, "subdrop", 0.55],
  [K.mehnga - 0.4, "glass", 0.22],
  [K.jaal - 0.05, "lowhit", 0.4],
  [WIPE, "whoosh", 0.45],
  [WIPE + 0.1, "swell", 0.3],
  [K.next + 0.35, "whoosh", 0.18],
  [K.red - 0.15, "whoosh2", 0.3],
  [K.red + 0.2, "ding", 0.4],
  [K.guide - 0.05, "powerup", 0.32],
  [K.comment - 0.2, "pop", 0.35],
  ...Array.from({ length: 4 }).map((_, i) => [K.kw - 0.2 + i * 0.13, "key", 0.32] as Sfx),
  [K.kw + 0.4, "ding", 0.35],
  [K.cta + 0.15, "whoosh2", 0.35],
  [CLICK, "click", 0.6],
  [CLICK + 0.1, "bell", 0.45],
];

export const FlatRateReel = makeStoryReel({
  timeline: tl as Timeline,
  scenes: SCENES,
  tops: TOPS,
  sfx: SFX,
  uiDark: arc.uiDark,
  vo: "flat-rate/vo.mp3",
  music: "flat-rate/music.wav",
  dip: [K.whisper - 0.1, WIPE],
  hook: Hook,
});
