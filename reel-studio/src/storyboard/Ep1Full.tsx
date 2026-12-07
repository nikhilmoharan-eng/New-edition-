import React from "react";
import { Audio, Video } from "@remotion/media";
import { AbsoluteFill, Easing, Img, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { BRAND as B } from "./Ep1Board";
import { HideWords } from "./Ep1Vertical";
import { CARD, clamp, Convert, Cursor, Deal, Gap, H1, Hook, IN, INOUT, ITAL, Label, LogoTile, M, MX, p, Person, Photo, Pill, pop, Twist, TYPE_Y, W, w } from "./Ep1Vertical";
import tl from "../timelines/meta-scale-hi.json";

/*
 * "The $14B Hire" (Hindi), full episode, vertical 9:16, UI-collage style.
 * 0:00–0:16.5 is the approved motion test (Hook, Deal, Convert, Twist, Person); the rest follows the
 * same system: one media card on top (920 px, y 300), the spoken line in the type zone below
 * (y 1080), one colour field per chapter, every word on the frame it is spoken.
 */
const FPS = 30;
/** Re-time the whole edit to a different voice take: `warp` pairs [newTime, oldTime] (from scripts/warp_props.py). */
type EnLine = { id: string; start: number; end: number; words: { text: string; start: number }[] };
export type Ep1Props = { vo?: string; warp?: [number, number][]; durationSec?: number; en?: { lines: EnLine[] } };

/** English text layer: the current line, wrapped into rows on the type zone, each word rising on its spoken frame. */
const EnText: React.FC<{ t: number; lines: EnLine[]; dark: boolean; end: number }> = ({ t, lines, dark, end }) => {
  let i = -1;
  lines.forEach((l, k) => {
    if (t >= l.start - 0.15) i = k;
  });
  if (i < 0) return null;
  const ln = lines[i];
  const next = lines[i + 1]?.start ?? end;
  const out = p(t, next - 0.35, 0.2, IN);
  // wrap into rows of ~19 characters, pages of at most 4 rows (a page turns when its first word is spoken)
  const rows: number[][] = [];
  let cur: number[] = [], len = 0;
  ln.words.forEach((wd, k) => {
    const add = wd.text.length + (cur.length ? 1 : 0);
    if (cur.length && len + add > 19) {
      rows.push(cur);
      cur = [];
      len = 0;
    }
    cur.push(k);
    len += cur.length === 1 ? wd.text.length : add;
  });
  if (cur.length) rows.push(cur);
  const pages: number[][][] = [];
  for (let k = 0; k < rows.length; k += 4) pages.push(rows.slice(k, k + 4));
  let pg = 0;
  pages.forEach((pgRows, k) => {
    if (t >= ln.words[pgRows[0][0]].start - 0.1) pg = k;
  });
  const shown = pages[pg];
  const maxLen = Math.max(...shown.map((r) => r.map((k) => ln.words[k].text).join(" ").length));
  const size = Math.min(92, 900 / (maxLen * 0.55));
  const lastWord = ln.words.length - 1;
  return (
    <div style={{ position: "absolute", left: MX, top: dark ? 760 : TYPE_Y, opacity: 1 - out, translate: `0px ${-30 * out}px` }}>
      {shown.map((r, ri) => (
        <div key={ri} style={{ ...H1, fontSize: size, color: dark ? "#fff" : B.ink, marginTop: ri ? 4 : 0 }}>
          {r.map((k, j) => {
            const txt = ln.words[k].text;
            const num = /[0-9$%]/.test(txt);
            const punch = k === lastWord && !num;
            const st: React.CSSProperties = num ? { color: B.accent, fontWeight: 600 } : punch ? { ...ITAL, fontSize: "1.14em", lineHeight: 0.9, color: B.accent } : {};
            return (
              <React.Fragment key={k}>
                {j ? <Gap /> : null}
                <W t={t} at={ln.words[k].start - 0.04} style={st} force>
                  {txt}
                </W>
              </React.Fragment>
            );
          })}
        </div>
      ))}
    </div>
  );
};
const lerpPairs = (pairs: [number, number][], x: number, a: 0 | 1, b: 0 | 1) => {
  if (x <= pairs[0][a]) return pairs[0][b] + (x - pairs[0][a]);
  for (let k = 1; k < pairs.length; k++) {
    if (x <= pairs[k][a]) {
      const [p0, p1] = [pairs[k - 1], pairs[k]];
      const u = (x - p0[a]) / Math.max(1e-6, p1[a] - p0[a]);
      return p0[b] + u * (p1[b] - p0[b]);
    }
  }
  const l = pairs[pairs.length - 1];
  return l[b] + (x - l[a]);
};
const ToNew = React.createContext<(old: number) => number>((x) => x);
export const EP1F_SEC = Math.ceil(((tl as { duration: number }).duration + 1.3) * 10) / 10;
const GREEN = "#00C46A";

/* ---------------------------------------------------------------- shared pieces */
type Tok = [string, number, string, ("a" | "i" | "s" | "ai")?]; // line id, word index, text, style
const Lines: React.FC<{ t: number; lines: Tok[][]; size?: number; color?: string; top?: number }> = ({ t, lines, size = 80, color, top = TYPE_Y }) => (
  <div style={{ position: "absolute", left: MX, top }}>
    {lines.map((ln, li) => (
      <div key={li} style={{ ...H1, fontSize: ln.every((x) => x[3] === "i" || x[3] === "ai") ? size * 1.1 : size, color: color ?? B.ink, marginTop: li ? 4 : 0 }}>
        {ln.map(([id, i, txt, k], j) => {
          // in a mixed line the serif italic is set 14% larger so its x-height matches Inter
          const mixed = !ln.every((x) => x[3] === "i" || x[3] === "ai");
          const it: React.CSSProperties = { ...ITAL, ...(mixed ? { fontSize: "1.14em", lineHeight: 0.9 } : {}) };
          const st: React.CSSProperties = k === "a" ? { color: B.accent, fontWeight: 600 } : k === "i" ? it : k === "ai" ? { ...it, color: B.accent } : k === "s" ? { color: color ? "rgba(255,255,255,0.6)" : B.sub } : {};
          return (
            <React.Fragment key={j}>
              {j ? <Gap /> : null}
              <W t={t} at={w(id, i)} style={st}>
                {txt}
              </W>
            </React.Fragment>
          );
        })}
      </div>
    ))}
  </div>
);
/** the white UI card in the media zone; slides up 80 px and fades in (ease-out) */
export const Card: React.FC<{ t: number; at: number; h?: number; tilt?: number; children: React.ReactNode; pad?: number }> = ({ t, at, h = 640, tilt = 0, children, pad = 40 }) => {
  const k = p(t, at, 0.45);
  return (
    <div style={{ position: "absolute", left: CARD.x, top: CARD.y + (1 - k) * 80, width: CARD.w, height: h, borderRadius: 28, background: "#fff", boxShadow: "0 30px 70px rgba(20,20,20,0.16)", opacity: k, rotate: `${tilt}deg`, padding: pad, overflow: "hidden" }}>
      {children}
    </div>
  );
};
export const Head: React.FC<{ l: string; r?: string; rc?: string }> = ({ l, r, rc }) => (
  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 24 }}>
    <Label>{l}</Label>
    {r ? <Label style={{ color: rc ?? B.sub }}>{r}</Label> : null}
  </div>
);
export const Stamp: React.FC<{ t: number; at: number; text: string; style?: React.CSSProperties }> = ({ t, at, text, style }) => {
  const s = interpolate(t, [at, at + 0.12, at + 0.22], [1.6, 0.94, 1], clamp);
  return t >= at ? <div style={{ position: "absolute", fontFamily: B.mono, fontWeight: 700, fontSize: 30, letterSpacing: 4, padding: "10px 20px", background: B.accent, color: "#fff", rotate: "6deg", scale: String(s), boxShadow: "0 10px 24px rgba(215,38,43,0.35)", ...style }}>{text}</div> : null;
};

/* ---------------------------------------------------------------- 04 · origin */
const Origin: React.FC<{ t: number }> = ({ t }) => (
  <>
    <Photo src="mit.jpg" t={t} x={CARD.x} y={CARD.y + (1 - p(t, 16.95, 0.5)) * 100} w={CARD.w} h={680} tilt={-2} pos="50% 45%" style={{ opacity: p(t, 16.95, 0.3) }}>
      <div style={{ position: "absolute", left: 28, top: 28, display: "flex", gap: 10 }}>
        {["MIT", "AGE 19", "2015"].map((x, k) => (
          <div key={x} style={{ scale: String(pop(t, 17.1 + k * 0.08)) }}>
            <Pill>{x}</Pill>
          </div>
        ))}
      </div>
    </Photo>
    <Stamp t={t} at={w("origin", 7)} text="DROPOUT" style={{ left: 640, top: 340 }} />
    <Lines
      t={t}
      size={84}
      lines={[
        [["origin", 0, "19", "a"], ["origin", 1, "saal"], ["origin", 2, "ki"], ["origin", 3, "umar"], ["origin", 4, "mein"]],
        [["origin", 5, "usne", "s"], ["origin", 6, "MIT", "i"], ["origin", 7, "chhod", "i"], ["origin", 8, "diya…", "i"]],
      ]}
    />
  </>
);

const Launch: React.FC<{ t: number }> = ({ t }) => {
  const click = w("origin", 12);
  const cx = interpolate(p(t, 19.7, 0.6, INOUT), [0, 1], [820, 470]);
  const cy = interpolate(p(t, 19.7, 0.6, INOUT), [0, 1], [600, 455]);
  const live = t >= click + 0.1;
  return (
    <>
      <Card t={t} at={19.55} pad={0}>
        <div style={{ height: 64, borderBottom: "1px solid #eee", display: "flex", alignItems: "center", gap: 10, paddingLeft: 26 }}>
          {["#ff5f57", "#febc2e", "#28c840"].map((c) => (
            <div key={c} style={{ width: 16, height: 16, borderRadius: 8, background: c }} />
          ))}
          <div style={{ marginLeft: 20, fontFamily: B.mono, fontSize: 22, color: B.sub, padding: "6px 18px", borderRadius: 20, background: "#f2f2f0" }}>scale.com</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 46, paddingTop: 110 }}>
          <Img src={M("logo-scale.png")} style={{ width: 460 }} />
          <div style={{ fontFamily: B.sans, fontWeight: 600, fontSize: 34, padding: "18px 54px", borderRadius: 40, background: live ? GREEN : B.ink, color: "#fff", scale: String(t >= click && t < click + 0.15 ? 0.94 : 1) }}>{live ? "Live ✓" : "Launch"}</div>
        </div>
        <Cursor left={cx} top={cy} />
      </Card>
      <Label style={{ position: "absolute", left: MX, top: 970, opacity: p(t, click + 0.2, 0.3) }}>Founded 2016 · San Francisco</Label>
      <Lines
        t={t}
        size={96}
        lines={[
          [["origin", 9, "aur", "s"], ["origin", 10, "shuru", "s"], ["origin", 11, "ki,", "s"]],
          [["origin", 12, "Scale"], ["origin", 13, "AI.", "ai"]],
        ]}
      />
    </>
  );
};

/* ---------------------------------------------------------------- 05 · what Scale does */
const Pipeline: React.FC<{ t: number }> = ({ t }) => {
  const t0 = 22.45;
  const cards = ["IMG", "TXT", "VID", "AUD", "IMG", "TXT"];
  const travel = 1.6, gap = 0.55;
  const scanX = 430, sphereX = 740, y = 330;
  const hits = cards.filter((_, i) => t >= t0 + 0.3 + i * gap + travel).length;
  const last = hits ? t0 + 0.3 + (hits - 1) * gap + travel : -9;
  const pulse = Math.max(0, 1 - (t - last) / 0.4);
  const R = 90 + hits * 8 + pulse * 16;
  return (
    <>
      <Card t={t} at={t0}>
        <Head l="Scale AI // labeling" r="● running" rc={GREEN} />
        <div style={{ position: "absolute", left: 40, right: 120, top: y, borderTop: "3px dotted #cfcfca" }} />
        <div style={{ position: "absolute", left: scanX - 4, top: y - 200, width: 8, height: 400, background: GREEN, boxShadow: `0 0 30px ${GREEN}, 0 0 70px rgba(0,196,106,0.45)`, opacity: 0.85 + 0.15 * Math.sin(t * 9) }} />
        <svg style={{ position: "absolute", left: sphereX - 150, top: y - 150, width: 300, height: 300, overflow: "visible" }}>
          <circle cx={150} cy={150} r={R} fill={`rgba(0,196,106,${0.08 + 0.03 * hits + 0.25 * pulse})`} stroke={GREEN} strokeWidth={3} />
          {[0, 1, 2].map((k) => (
            <ellipse key={k} cx={150} cy={150} rx={R * Math.abs(Math.cos(t * 1.4 + k))} ry={R} fill="none" stroke="rgba(0,196,106,0.5)" strokeWidth={2} />
          ))}
        </svg>
        <Label style={{ position: "absolute", left: sphereX - 100, width: 200, textAlign: "center", top: y + 120 }}>AI model</Label>
        {cards.map((c, i) => {
          const a = t0 + 0.3 + i * gap;
          const q = interpolate(t, [a, a + travel], [0, 1], clamp);
          if (t < a || q >= 1) return null;
          const x = q < 0.55 ? interpolate(q, [0, 0.55], [30, scanX]) : interpolate(q, [0.55, 1], [scanX, sphereX], { easing: Easing.in(Easing.cubic) });
          const done = x >= scanX - 10;
          return (
            <div key={i} style={{ position: "absolute", left: x - 70, top: y - 50, width: 140, height: 100, scale: String(interpolate(q, [0.85, 1], [1, 0.2], clamp)), opacity: interpolate(q, [0, 0.06, 0.92, 1], [0, 1, 1, 0]) }}>
              <div style={{ position: "absolute", inset: 0, borderRadius: 12, background: done ? "#f4fff9" : "#f2f2f0", border: `2px solid ${done ? GREEN : "#ddd"}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: B.mono, fontWeight: 700, fontSize: 28, color: done ? B.ink : "#999" }}>{c}</div>
              {done ? <div style={{ position: "absolute", left: 0, top: -40, padding: "3px 10px", background: GREEN, color: "#04130b", fontFamily: B.mono, fontWeight: 700, fontSize: 18 }}>{i % 2 ? "VERIFIED" : "0.98"}</div> : null}
            </div>
          );
        })}
      </Card>
      <Lines
        t={t}
        size={78}
        lines={[
          [["feeds", 0, "Scale"], ["feeds", 1, "khud"], ["feeds", 2, "AI"]],
          [["feeds", 3, "nahi", "ai"], ["feeds", 4, "banati…", "i"]],
          [["feeds", 5, "woh", "s"], ["feeds", 6, "AI", "s"], ["feeds", 7, "ko", "s"], ["feeds", 8, "khaana", "a"]],
          [["feeds", 9, "khilaati", "i"], ["feeds", 10, "hai.", "i"]],
        ]}
      />
    </>
  );
};

const Labeling: React.FC<{ t: number }> = ({ t }) => {
  const t0 = 26.95;
  const toNew = React.useContext(ToNew);
  const boxes = [
    { x: 120, y: 120, w: 300, h: 360, tag: "PERSON 0.97", at: w("labels", 2) },
    { x: 470, y: 160, w: 330, h: 230, tag: "SCREEN 0.94", at: w("labels", 3) },
    { x: 520, y: 420, w: 220, h: 120, tag: "KEYBOARD 0.91", at: w("labels", 4) },
  ];
  return (
    <>
      <div style={{ position: "absolute", left: CARD.x, top: CARD.y + (1 - p(t, t0, 0.45)) * 80, width: CARD.w, height: 640, borderRadius: 28, overflow: "hidden", boxShadow: "0 30px 70px rgba(20,20,20,0.2)", opacity: p(t, t0, 0.3) }}>
        <Sequence from={Math.round(toNew(t0) * FPS)} layout="none">
          <Video src={M("worker1.mp4")} muted objectFit="cover" style={{ width: "100%", height: "100%" }} />
        </Sequence>
        {boxes.map((b, k) => {
          const s = p(t, b.at, 0.25);
          return (
            <div key={k} style={{ position: "absolute", left: b.x, top: b.y, width: b.w, height: b.h, border: `4px solid ${GREEN}`, boxShadow: `0 0 18px rgba(0,196,106,0.6)`, opacity: s, scale: String(interpolate(s, [0, 1], [1.15, 1])) }}>
              <div style={{ position: "absolute", left: -4, top: -40, padding: "4px 10px", background: GREEN, color: "#04130b", fontFamily: B.mono, fontWeight: 700, fontSize: 20, whiteSpace: "nowrap" }}>{b.tag}</div>
            </div>
          );
        })}
        <div style={{ position: "absolute", left: 24, bottom: 24 }}>
          <Pill>DATA LABELING</Pill>
        </div>
      </div>
      <Lines
        t={t}
        size={92}
        lines={[
          [["labels", 0, "Uske", "s"], ["labels", 1, "log", "s"], ["labels", 2, "data"]],
          [["labels", 3, "label", "ai"], ["labels", 4, "karte", "i"], ["labels", 5, "hain,", "i"]],
        ]}
      />
    </>
  );
};

const Clients: React.FC<{ t: number }> = ({ t }) => {
  const t0 = 29.0;
  const rows = [
    { at: w("labels", 7), el: <LogoTile src="logo-google.png" size={250} /> },
    { at: w("labels", 8), el: <LogoTile src="logo-openai.png" size={250} /> },
    {
      at: w("labels", 13),
      el: (
        <div style={{ width: 250, height: 180, borderRadius: 22, background: "#fff", boxShadow: "0 14px 34px rgba(0,0,0,0.14)", display: "flex", alignItems: "center", justifyContent: "center", gap: 14, padding: "0 16px" }}>
          <Img src={M("logo-us-army.jpg")} style={{ width: 120, height: 120, borderRadius: 60 }} />
          <div style={{ fontFamily: B.mono, fontWeight: 700, fontSize: 20, letterSpacing: 2, color: B.ink, lineHeight: 1.3 }}>U.S.<br />ARMY</div>
        </div>
      ),
    },
  ];
  const ys = [50, 250, 450];
  const fire = w("labels", 16);
  const shot = interpolate(t, [fire, fire + 0.4], [0, 1], { ...clamp, easing: INOUT });
  const ring = (k: number) => interpolate(t, [fire + 0.4 + k * 0.15, fire + 1.0 + k * 0.15], [0, 1], clamp);
  const cx = 720, cy = 330;
  return (
    <>
      <Card t={t} at={t0} pad={0} h={700}>
        <div style={{ position: "absolute", left: 40, top: 34 }}>
          <Label>Who trains on Scale's data</Label>
        </div>
        <svg style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
          {ys.map((y, k) => (
            <path key={k} d={`M 300 ${y + 130} C 480 ${y + 130}, 520 ${cy}, ${cx - 90} ${cy}`} fill="none" stroke="#d6d6d0" strokeWidth={3} opacity={p(t, rows[k].at, 0.3)} />
          ))}
          {shot > 0 && shot < 1
            ? ys.map((y, k) => {
                const u = shot, m = 1 - u;
                const x = m * m * m * 300 + 3 * m * m * u * 480 + 3 * m * u * u * 520 + u * u * u * (cx - 90);
                const yy = m * m * m * (y + 130) + 3 * m * m * u * (y + 130) + 3 * m * u * u * cy + u * u * u * cy;
                return <circle key={k} cx={x} cy={yy} r={12} fill={GREEN} style={{ filter: `drop-shadow(0 0 10px ${GREEN})` }} />;
              })
            : null}
          {[0, 1].map((k) => (
            <circle key={k} cx={cx} cy={cy} r={90 + 120 * ring(k)} fill="none" stroke={GREEN} strokeWidth={3} opacity={ring(k) > 0 ? 1 - ring(k) : 0} />
          ))}
        </svg>
        {ys.map((y, k) => (
          <div key={`slot${k}`} style={{ position: "absolute", left: 40, top: y + 40, width: 250, height: 180, borderRadius: 22, border: "3px dashed #d6d6d0", opacity: 1 - p(t, rows[k].at, 0.15) }} />
        ))}
        {rows.map((r, k) => (
          <div key={k} style={{ position: "absolute", left: 40, top: ys[k] + 40, scale: String(pop(t, r.at)), opacity: p(t, r.at, 0.12) }}>
            {r.el}
          </div>
        ))}
        <div style={{ position: "absolute", left: cx - 90, top: cy - 90, width: 180, height: 180, borderRadius: 90, background: shot >= 1 ? `radial-gradient(circle, #eafff3, ${GREEN} 62%, #0a5c33)` : "#eef3ef", border: `3px solid ${GREEN}`, boxShadow: shot >= 1 ? "0 0 60px rgba(0,196,106,0.55)" : "none" }} />
        <Label style={{ position: "absolute", left: cx - 120, width: 240, textAlign: "center", top: cy + 110, color: B.ink }}>Trained AI</Label>
      </Card>
      <Lines
        t={t}
        size={74}
        lines={[
          [["labels", 6, "jisse", "s"], ["labels", 7, "Google,"], ["labels", 8, "OpenAI…"]],
          [["labels", 9, "aur", "s"], ["labels", 10, "yahan", "s"], ["labels", 11, "tak", "s"], ["labels", 12, "ki", "s"]],
          [["labels", 13, "American"], ["labels", 14, "sena"], ["labels", 15, "ka"]],
          [["labels", 16, "AI", "i"], ["labels", 17, "train", "ai"], ["labels", 18, "hota", "i"], ["labels", 19, "hai.", "i"]],
        ]}
      />
    </>
  );
};

/* ---------------------------------------------------------------- 06 · the billionaire / why */
const Billionaire: React.FC<{ t: number }> = ({ t }) => {
  const t0 = 34.3;
  const mark = p(t, w("billionaire", 12), 0.45);
  return (
    <>
      <Photo src="wang-bloomberg.jpg" t={t} x={CARD.x} y={CARD.y + (1 - p(t, t0, 0.45)) * 80} w={CARD.w} h={640} pos="40% 35%" style={{ opacity: p(t, t0, 0.3) }}>
        <div style={{ position: "absolute", left: 28, right: 28, bottom: 28, padding: "26px 30px", borderRadius: 20, background: "#fff", boxShadow: "0 14px 30px rgba(0,0,0,0.2)", opacity: p(t, w("billionaire", 6), 0.3), translate: `0px ${(1 - p(t, w("billionaire", 6), 0.35)) * 40}px` }}>
          <Label style={{ fontSize: 20, marginBottom: 10 }}>Forbes · 2022</Label>
          <div style={{ fontFamily: B.sans, fontWeight: 700, fontSize: 44, letterSpacing: -1.5, color: B.ink, lineHeight: 1.15 }}>
            World's youngest{" "}
            <span style={{ backgroundImage: "linear-gradient(#F5C518,#F5C518)", backgroundRepeat: "no-repeat", backgroundSize: `${mark * 100}% 86%`, backgroundPosition: "0 70%", padding: "0 4px" }}>self-made billionaire</span>
          </div>
        </div>
      </Photo>
      <Lines
        t={t}
        size={76}
        lines={[
          [["billionaire", 0, "Aur", "s"], ["billionaire", 1, "isi", "s"], ["billionaire", 2, "ne", "s"], ["billionaire", 3, "use", "s"]],
          [["billionaire", 4, "bana"], ["billionaire", 5, "diya…"], ["billionaire", 6, "duniya"], ["billionaire", 7, "ka"]],
          [["billionaire", 8, "sabse"], ["billionaire", 9, "kam"], ["billionaire", 10, "umar"], ["billionaire", 11, "ka"]],
          [["billionaire", 12, "self-made", "ai"], ["billionaire", 13, "billionaire.", "ai"]],
        ]}
      />
    </>
  );
};

const Why: React.FC<{ t: number }> = ({ t }) => {
  const t0 = 40.2;
  const q = pop(t, w("why", 8), 9);
  return (
    <>
      <Photo src="zuck-team.jpg" t={t} x={CARD.x} y={CARD.y + (1 - p(t, t0, 0.45)) * 80} w={CARD.w} h={640} pos="50% 45%" style={{ opacity: p(t, t0, 0.3), filter: "grayscale(1) contrast(1.05)" }}>
        <div style={{ position: "absolute", left: 28, top: 28 }}>
          <Pill dark>$14,300,000,000</Pill>
        </div>
      </Photo>
      <div style={{ position: "absolute", left: CARD.x + CARD.w - 210, top: CARD.y - 50, width: 220, height: 220, borderRadius: 110, background: B.accent, color: "#fff", fontFamily: B.serif, fontStyle: "italic", fontSize: 170, lineHeight: 1, display: "flex", alignItems: "center", justifyContent: "center", scale: String(q), boxShadow: "0 18px 44px rgba(215,38,43,0.4)" }}>?</div>
      <Lines
        t={t}
        size={84}
        lines={[
          [["why", 0, "Toh", "s"], ["why", 1, "sawaal", "s"], ["why", 2, "yeh", "s"], ["why", 3, "hai…", "s"]],
          [["why", 4, "Meta"], ["why", 5, "ne"], ["why", 6, "itna"], ["why", 7, "paisa"]],
          [["why", 8, "kyun", "ai"], ["why", 9, "diya?", "ai"]],
        ]}
      />
    </>
  );
};

/* ---------------------------------------------------------------- 07 · Llama 4 and the race */
const Llama: React.FC<{ t: number }> = ({ t }) => {
  const t0 = 43.9;
  const drop = p(t, w("llama", 10), 0.6, INOUT);
  const val = interpolate(drop, [0, 1], [0.82, 0.24]);
  const col = val > 0.5 ? GREEN : val > 0.35 ? "#E0A030" : B.accent;
  return (
    <>
      <Card t={t} at={t0}>
        <Head l="New model · April 2025" r="Meta AI" />
        <div style={{ display: "flex", alignItems: "center", gap: 30, marginTop: 20 }}>
          <LogoTile src="logo-meta.png" size={200} />
          <div>
            <div style={{ fontFamily: B.sans, fontWeight: 700, fontSize: 96, letterSpacing: -4, color: B.ink, scale: String(pop(t, w("llama", 5))) }}>Llama 4</div>
            <Label>open-weight model</Label>
          </div>
        </div>
        <div style={{ marginTop: 70 }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 14 }}>
            <Label style={{ color: B.ink }}>Reception</Label>
            <Label style={{ color: col }}>{val > 0.5 ? "HYPE" : val > 0.35 ? "MIXED" : "UNDERWHELMING"}</Label>
          </div>
          <div style={{ height: 34, borderRadius: 17, background: "#eeeeea", overflow: "hidden" }}>
            <div style={{ height: "100%", width: `${val * 100 * p(t, t0 + 0.3, 0.6)}%`, borderRadius: 17, background: col }} />
          </div>
        </div>
      </Card>
      <Lines
        t={t}
        size={76}
        lines={[
          [["llama", 0, "Kyunki", "s"], ["llama", 1, "Meta", "s"], ["llama", 2, "ka", "s"], ["llama", 3, "naya", "s"]],
          [["llama", 4, "model,"], ["llama", 5, "Llama", "a"], ["llama", 6, "4…", "a"]],
          [["llama", 7, "logon"], ["llama", 8, "ko"], ["llama", 9, "khaas"]],
          [["llama", 10, "pasand", "ai"], ["llama", 11, "nahi", "ai"], ["llama", 12, "aaya.", "ai"]],
        ]}
      />
    </>
  );
};

const Race: React.FC<{ t: number }> = ({ t }) => {
  const t0 = 49.3;
  const k = (t - t0) / 3.6;
  const lanes = [
    { n: "OPENAI", s: 0.88 },
    { n: "GOOGLE", s: 0.84 },
    { n: "ANTHROPIC", s: 0.8 },
    { n: "META", s: 0.42, meta: true },
  ];
  return (
    <>
      <Card t={t} at={t0}>
        <Head l="The AI race" r="2025" />
        {lanes.map((l, i) => {
          const x = 20 + Math.min(1, k) * l.s * 560 + Math.max(0, k - 1) * 30;
          return (
            <div key={l.n} style={{ position: "relative", height: 120, borderBottom: "2px dashed #e2e2dc", opacity: p(t, t0 + 0.1 + i * 0.07, 0.3) }}>
              <div style={{ position: "absolute", left: 0, top: 46, height: 6, width: x, borderRadius: 3, background: l.meta ? "rgba(215,38,43,0.35)" : "#e7e7e2" }} />
              <div style={{ position: "absolute", left: x, top: 22, width: 56, height: 56, borderRadius: 28, background: l.meta ? "#fff" : B.ink, border: l.meta ? `5px solid ${B.accent}` : "none", boxShadow: l.meta ? "0 0 20px rgba(215,38,43,0.5)" : "none" }} />
              <div style={{ position: "absolute", left: x + 74, top: 34, fontFamily: B.mono, fontWeight: 700, fontSize: 26, letterSpacing: 2, color: l.meta ? B.accent : B.ink }}>{l.n}</div>
              {l.meta ? (
                <div style={{ position: "absolute", left: x + 74, top: -10, scale: String(pop(t, w("llama", 19))) }}>
                  <Pill style={{ background: B.accent, color: "#fff", fontSize: 20 }}>FALLING BEHIND</Pill>
                </div>
              ) : null}
            </div>
          );
        })}
      </Card>
      <Lines
        t={t}
        size={80}
        lines={[
          [["llama", 13, "Aur", "s"], ["llama", 14, "Zuckerberg"]],
          [["llama", 15, "AI"], ["llama", 16, "ki"], ["llama", 17, "race"], ["llama", 18, "mein"]],
          [["llama", 19, "peeche", "ai"], ["llama", 20, "chhoot", "ai"], ["llama", 21, "rahe", "ai"], ["llama", 22, "the.", "ai"]],
        ]}
      />
    </>
  );
};

/* ---------------------------------------------------------------- 08 · the deal */
const Stake: React.FC<{ t: number }> = ({ t }) => {
  const t0 = 52.9;
  const arc = p(t, w("deal", 5), 0.8, INOUT);
  const R = 200, C = 2 * Math.PI * R;
  return (
    <>
      <Card t={t} at={t0}>
        <Head l="Scale AI · ownership" r="June 2025" />
        <svg width={460} height={460} style={{ position: "absolute", left: 40, top: 120 }}>
          <circle cx={230} cy={230} r={R} fill="none" stroke="#eeeeea" strokeWidth={56} />
          <circle cx={230} cy={230} r={R} fill="none" stroke={B.accent} strokeWidth={56} strokeDasharray={`${C * 0.49 * arc} ${C}`} transform="rotate(-90 230 230)" strokeLinecap="butt" />
          <text x={230} y={250} textAnchor="middle" fontFamily="Inter" fontWeight={700} fontSize={84} fill={B.ink}>
            {Math.round(49 * arc)}%
          </text>
        </svg>
        <div style={{ position: "absolute", left: 560, top: 230, display: "flex", flexDirection: "column", gap: 26 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14, opacity: p(t, w("deal", 5), 0.3) }}>
            <div style={{ width: 26, height: 26, borderRadius: 6, background: B.accent }} />
            <div style={{ fontFamily: B.sans, fontWeight: 600, fontSize: 34 }}>Meta</div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 14, opacity: p(t, w("deal", 6), 0.3) }}>
            <div style={{ width: 26, height: 26, borderRadius: 6, background: "#d8d8d2" }} />
            <div style={{ fontFamily: B.sans, fontWeight: 500, fontSize: 34, color: B.sub }}>Others</div>
          </div>
          <div style={{ marginTop: 20, scale: String(pop(t, w("deal", 7))) }}>
            <Pill dark>$14.3B</Pill>
          </div>
        </div>
      </Card>
      <Lines
        t={t}
        size={84}
        lines={[
          [["deal", 0, "Toh", "s"], ["deal", 1, "Meta", "s"], ["deal", 2, "ne", "s"], ["deal", 3, "Scale", "s"], ["deal", 4, "ka", "s"]],
          [["deal", 5, "49%", "a"], ["deal", 6, "hissa"]],
          [["deal", 7, "khareed", "i"], ["deal", 8, "liya…", "i"]],
        ]}
      />
    </>
  );
};

const Lab: React.FC<{ t: number }> = ({ t }) => {
  const t0 = 56.3;
  return (
    <>
      <Photo src="zuck-team.jpg" t={t} x={CARD.x} y={CARD.y + (1 - p(t, t0, 0.45)) * 80} w={CARD.w} h={640} pos="50% 45%" style={{ opacity: p(t, t0, 0.3) }}>
        <div style={{ position: "absolute", left: 28, top: 28, scale: String(pop(t, w("deal", 14))) }}>
          <Pill dark>META SUPERINTELLIGENCE LABS</Pill>
        </div>
      </Photo>
      <div style={{ position: "absolute", left: CARD.x + 560, top: CARD.y + 470, display: "flex", alignItems: "center", gap: 16, padding: "14px 22px 14px 14px", borderRadius: 60, background: "#fff", boxShadow: "0 18px 40px rgba(0,0,0,0.2)", scale: String(pop(t, w("deal", 10))) }}>
        <div style={{ width: 88, height: 88, borderRadius: 44, overflow: "hidden" }}>
          <Img src={M("wang-redtie.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "45% 25%" }} />
        </div>
        <div>
          <div style={{ fontFamily: B.sans, fontWeight: 600, fontSize: 30 }}>Alexandr Wang</div>
          <Label style={{ fontSize: 18 }}>Chief AI Officer</Label>
        </div>
      </div>
      <Lines
        t={t}
        size={74}
        lines={[
          [["deal", 9, "aur", "s"], ["deal", 10, "Wang", "a"], ["deal", 11, "ko"], ["deal", 12, "apni"], ["deal", 13, "nayi"]],
          [["deal", 14, "superintelligence"], ["deal", 15, "lab"]],
          [["deal", 16, "ki", "i"], ["deal", 17, "kamaan", "ai"], ["deal", 18, "saunp", "i"], ["deal", 19, "di.", "i"]],
        ]}
      />
    </>
  );
};

/* ---------------------------------------------------------------- 09 · the crazy part (pattern interrupt: no card) */
const Crazy: React.FC<{ t: number }> = ({ t }) => (
  <Lines
    t={t}
    size={96}
    color="#ffffff"
    top={760}
    lines={[
      [["crazy", 0, "Aur", "s"], ["crazy", 1, "ab", "s"], ["crazy", 2, "aati", "s"], ["crazy", 3, "hai…", "s"]],
      [["crazy", 4, "sabse"], ["crazy", 5, "paagalpan", "ai"]],
      [["crazy", 6, "waali", "i"], ["crazy", 7, "baat.", "i"]],
    ]}
  />
);

/* ---------------------------------------------------------------- 10 · Google walks */
const Customer: React.FC<{ t: number }> = ({ t }) => {
  const t0 = 63.85;
  const reveal = w("google", 6);
  const flip = p(t, reveal - 0.1, 0.4, INOUT);
  const n = p(t, w("google", 10), 0.6, Easing.out(Easing.cubic));
  return (
    <>
      <Card t={t} at={t0}>
        <Head l="Scale AI · biggest customer" r="2025" />
        <div style={{ display: "flex", alignItems: "center", gap: 40, marginTop: 30 }}>
          {/* the tile turns over from "?" to Google on the word */}
          <div style={{ width: 300, height: 220, borderRadius: 24, transform: `perspective(1200px) rotateY(${flip * 180}deg)`, position: "relative" }}>
            {flip < 0.5 ? (
              <div style={{ position: "absolute", inset: 0, borderRadius: 24, background: B.ink, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: B.serif, fontStyle: "italic", fontSize: 140 }}>?</div>
            ) : (
              <div style={{ position: "absolute", inset: 0, transform: "rotateY(180deg)" }}>
                <LogoTile src="logo-google.png" size={300} style={{ height: 220 }} />
              </div>
            )}
          </div>
          <div style={{ opacity: p(t, reveal + 0.2, 0.3) }}>
            <div style={{ fontFamily: B.sans, fontWeight: 700, fontSize: 64, letterSpacing: -2, color: B.ink }}>Google</div>
            <Label>No. 1 customer</Label>
          </div>
        </div>
        <div style={{ position: "absolute", left: 40, right: 40, bottom: 50, opacity: p(t, w("google", 9), 0.3) }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 14 }}>
            <Label style={{ color: B.ink }}>Planned spend · 2025</Label>
            <div style={{ fontFamily: B.sans, fontWeight: 700, fontSize: 60, letterSpacing: -2, color: B.ink }}>${Math.round(200 * n)}M</div>
          </div>
          <div style={{ height: 34, borderRadius: 17, background: "#f1f1ed" }}>
            <div style={{ height: "100%", width: `${n * 100}%`, borderRadius: 17, background: B.ink }} />
          </div>
        </div>
      </Card>
      <Lines
        t={t}
        size={74}
        lines={[
          [["google", 0, "Scale", "s"], ["google", 1, "ka", "s"], ["google", 2, "sabse"], ["google", 3, "bada"]],
          [["google", 4, "customer"], ["google", 5, "tha,"], ["google", 6, "Google.", "a"]],
          [["google", 7, "Us", "s"], ["google", 8, "saal", "s"], ["google", 9, "kareeb", "s"]],
          [["google", 10, "$200", "ai"], ["google", 11, "million", "ai"], ["google", 12, "ka.", "i"]],
        ]}
      />
    </>
  );
};

const Split: React.FC<{ t: number }> = ({ t }) => {
  const t0 = 70.3;
  const mark = p(t, w("split", 6), 0.45);
  const brk = p(t, w("split", 9), 0.6, INOUT);
  return (
    <>
      <Card t={t} at={t0}>
        <Label style={{ marginBottom: 14 }}>Jun 13, 2025 · News</Label>
        <div style={{ fontFamily: B.sans, fontWeight: 800, fontSize: 52, lineHeight: 1.14, letterSpacing: -1.5, color: B.ink }}>
          Google plans to{" "}
          <span style={{ backgroundImage: "linear-gradient(#F5C518,#F5C518)", backgroundRepeat: "no-repeat", backgroundSize: `${mark * 100}% 86%`, backgroundPosition: "0 70%", padding: "0 4px" }}>cut ties with Scale AI</span> after Meta deal
        </div>
        <div style={{ position: "absolute", left: 40, right: 40, bottom: 40, height: 220 }}>
          <div style={{ position: "absolute", left: interpolate(brk, [0, 1], [150, 0]), top: 20, rotate: `${-8 * brk}deg` }}>
            <LogoTile src="logo-google.png" size={250} />
          </div>
          <div style={{ position: "absolute", right: interpolate(brk, [0, 1], [150, 0]), top: 20, rotate: `${8 * brk}deg` }}>
            <LogoTile src="logo-scale.png" size={250} />
          </div>
          <div style={{ position: "absolute", left: 400, right: 400, top: 110, borderTop: `4px dashed ${brk > 0.3 ? B.accent : "#c8c8c2"}`, opacity: 1 - brk }} />
        </div>
      </Card>
      <Lines
        t={t}
        size={74}
        lines={[
          [["split", 0, "Deal", "s"], ["split", 1, "ke", "s"], ["split", 2, "agle", "s"], ["split", 3, "hi", "s"], ["split", 4, "din", "s"]],
          [["split", 5, "khabar"], ["split", 6, "aayi…"], ["split", 7, "ki"], ["split", 8, "Google", "a"]],
          [["split", 9, "alag", "ai"], ["split", 10, "hone", "i"], ["split", 11, "ki", "i"]],
          [["split", 12, "taiyaari"], ["split", 13, "mein"], ["split", 14, "hai."]],
        ]}
      />
    </>
  );
};

const Layoffs: React.FC<{ t: number }> = ({ t }) => {
  const t0 = 74.8;
  const mark = w("layoffs", 7);
  const gone = new Set<number>([...Array.from({ length: 10 }, (_, r) => r * 10 + 9), 8, 18, 28, 38]);
  const order = [...gone];
  const pct = Math.round(interpolate(t, [mark, mark + 1.2], [0, 14], clamp));
  const cell = 46;
  return (
    <>
      <Card t={t} at={t0}>
        <Head l="+1 month later · July 2025" r="Scale AI staff" />
        {Array.from({ length: 100 }, (_, i) => {
          const r = Math.floor(i / 10), c = i % 10;
          const k = order.indexOf(i);
          const hit = k >= 0 ? p(t, mark + k * 0.06, 0.2) : 0;
          const fall = k >= 0 ? interpolate(t, [mark + 0.5 + k * 0.06, mark + 1.2 + k * 0.06], [0, 1], { ...clamp, easing: Easing.in(Easing.quad) }) : 0;
          return (
            <svg key={i} width={cell * 0.8} height={cell * 0.8} viewBox="0 0 20 20" style={{ position: "absolute", left: 40 + c * cell, top: 110 + r * cell + fall * 120, opacity: p(t, t0 + 0.3 + (r + c) * 0.025, 0.2) * (1 - fall) }}>
              <circle cx="10" cy="5.5" r="3.6" fill={hit > 0.5 ? B.accent : "#3a3a36"} />
              <path d="M3.5 19 C3.5 12.5 6.5 10.5 10 10.5 C13.5 10.5 16.5 12.5 16.5 19 Z" fill={hit > 0.5 ? B.accent : "#3a3a36"} />
            </svg>
          );
        })}
        <div style={{ position: "absolute", right: 40, top: 230, textAlign: "right", opacity: p(t, mark - 0.1, 0.2) }}>
          <div style={{ fontFamily: B.sans, fontWeight: 700, fontSize: 104, letterSpacing: -4, color: pct ? B.accent : B.ink, lineHeight: 1 }}>{pct ? `−${pct}%` : "0%"}</div>
          <Label style={{ marginTop: 10 }}>Staff laid off</Label>
        </div>
      </Card>
      <Lines
        t={t}
        size={76}
        lines={[
          [["layoffs", 0, "Aur", "s"], ["layoffs", 1, "ek", "s"], ["layoffs", 2, "mahine", "s"], ["layoffs", 3, "baad…", "s"]],
          [["layoffs", 4, "Scale"], ["layoffs", 5, "ne"], ["layoffs", 6, "apne"], ["layoffs", 7, "14%", "a"]],
          [["layoffs", 8, "karmchaariyon"], ["layoffs", 9, "ko"]],
          [["layoffs", 10, "nikaal", "ai"], ["layoffs", 11, "diya.", "ai"]],
        ]}
      />
    </>
  );
};

/* ---------------------------------------------------------------- 11 · reframe + closer */
const Reframe: React.FC<{ t: number }> = ({ t }) => {
  const t0 = 80.2;
  const strike = p(t, w("reframe", 3), 0.3, INOUT);
  const flip = p(t, w("reframe", 5) - 0.1, 0.5, INOUT); // card turns over to the person
  const side = flip < 0.5;
  return (
    <>
      <div style={{ position: "absolute", left: CARD.x, top: CARD.y + (1 - p(t, t0, 0.45)) * 80, width: CARD.w, height: 640, opacity: p(t, t0, 0.3), transform: `perspective(1800px) rotateY(${flip * 180}deg)` }}>
        {side ? (
          <div style={{ position: "absolute", inset: 0, borderRadius: 28, background: "#fff", boxShadow: "0 30px 70px rgba(20,20,20,0.16)" }}>
            <Label style={{ position: "absolute", left: 40, top: 34 }}>Company</Label>
            <Img src={M("logo-scale.png")} style={{ position: "absolute", left: 160, top: 230, width: 600, opacity: interpolate(strike, [0, 1], [1, 0.4]) }} />
            <div style={{ position: "absolute", left: 30, top: 300, height: 14, width: `${strike * 94}%`, background: B.accent, rotate: "-10deg", borderRadius: 7, transformOrigin: "0 50%" }} />
          </div>
        ) : (
          <div style={{ position: "absolute", inset: 0, borderRadius: 28, overflow: "hidden", transform: "rotateY(180deg)", boxShadow: "0 30px 70px rgba(20,20,20,0.22)" }}>
            <Img src={M("wang-redtie.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 28%" }} />
            <div style={{ position: "absolute", left: 28, top: 28, scale: String(pop(t, w("reframe", 6))) }}>
              <Pill dark>1 PERSON</Pill>
            </div>
          </div>
        )}
      </div>
      <Lines
        t={t}
        size={84}
        lines={[
          [["reframe", 0, "Meta", "s"], ["reframe", 1, "ne", "s"], ["reframe", 2, "company"]],
          [["reframe", 3, "nahi", "a"], ["reframe", 4, "khareedi."]],
          [["reframe", 5, "Ek", "i"], ["reframe", 6, "insaan", "ai"], ["reframe", 7, "khareeda.", "i"]],
        ]}
      />
    </>
  );
};

const Balance: React.FC<{ t: number }> = ({ t }) => {
  const t0 = 84.45;
  const land = w("reframe", 12);
  const tilt = 15 * pop(t, land, 7);
  const rad = (tilt * Math.PI) / 180;
  const cx = 460, py = 170, Lb = 330;
  const end = (s: number) => [cx + s * Lb * Math.cos(rad), py + s * Lb * Math.sin(rad)];
  const [lx, ly] = end(-1), [rx, ry] = end(1);
  const pan = (x: number, y: number, el: React.ReactNode, dropAt: number) => (
    <div style={{ position: "absolute", left: x - 140, top: y, width: 280, height: 190 }}>
      <svg width={280} height={190} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <line x1={140} y1={0} x2={20} y2={160} stroke={B.ink} strokeWidth={2} />
        <line x1={140} y1={0} x2={260} y2={160} stroke={B.ink} strokeWidth={2} />
        <path d="M 10 160 Q 140 200 270 160" fill="none" stroke={B.ink} strokeWidth={3} />
      </svg>
      <div style={{ position: "absolute", left: 0, right: 0, top: 160, display: "flex", justifyContent: "center" }}>
        <div style={{ translate: `0px calc(-100% + ${(1 - pop(t, dropAt, 12)) * -260}px)`, opacity: p(t, dropAt, 0.1) }}>{el}</div>
      </div>
    </div>
  );
  return (
    <>
      <Card t={t} at={t0}>
        <svg style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
          <path d={`M ${cx} ${py} L ${cx - 60} ${py + 360} L ${cx + 60} ${py + 360} Z`} fill="none" stroke={B.ink} strokeWidth={2} />
          <line x1={lx} y1={ly} x2={rx} y2={ry} stroke={B.ink} strokeWidth={3} />
          <circle cx={cx} cy={py} r={9} fill={B.gold} />
        </svg>
        {pan(lx, ly, <div style={{ padding: "10px 18px", border: `3px solid ${B.gold}`, borderRadius: 10, background: "#fffaf0", fontFamily: B.mono, fontWeight: 700, fontSize: 24, color: "#9a7a2a", whiteSpace: "nowrap" }}>1 PERSON</div>, t0 + 0.3)}
        {pan(rx, ry, <div style={{ padding: "16px 24px", borderRadius: 8, background: B.ink, color: "#fff", fontFamily: B.sans, fontWeight: 700, fontSize: 36, whiteSpace: "nowrap" }}>SCALE AI</div>, land - 0.25)}
        <div style={{ position: "absolute", right: 40, bottom: 40, display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 10 }}>
          {["−$200M CLIENT", "−14% STAFF"].map((x, k) => (
            <div key={x} style={{ scale: String(pop(t, land + 0.2 + k * 0.15)) }}>
              <Pill style={{ background: B.accent, color: "#fff" }}>{x}</Pill>
            </div>
          ))}
        </div>
      </Card>
      <Lines
        t={t}
        size={88}
        lines={[
          [["reframe", 8, "Aur", "s"], ["reframe", 9, "uski", "s"], ["reframe", 10, "keemat"]],
          [["reframe", 11, "chukaayi…"]],
          [["reframe", 12, "company", "ai"], ["reframe", 13, "ne.", "ai"]],
        ]}
      />
    </>
  );
};

const Question: React.FC<{ t: number }> = ({ t }) => {
  const t0 = 87.4;
  const color = p(t, t0 + 0.5, 1.2);
  const q = pop(t, w("outro2", 5), 9);
  return (
    <>
      <div style={{ position: "absolute", left: CARD.x, top: CARD.y + (1 - p(t, t0, 0.45)) * 80, width: CARD.w, height: 640, borderRadius: 28, overflow: "hidden", display: "flex", boxShadow: "0 30px 70px rgba(20,20,20,0.18)", opacity: p(t, t0, 0.3) }}>
        <div style={{ width: "50%", height: "100%", overflow: "hidden" }}>
          <Img src={M("wang-redtie.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "45% 30%", filter: `grayscale(${1 - color})`, scale: String(1.02 + 0.03 * (t - t0) / 6) }} />
        </div>
        <div style={{ width: "50%", height: "100%", background: "#fff", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 12 }}>
          <Label>The person</Label>
          <div style={{ fontFamily: B.sans, fontWeight: 700, fontSize: 54, letterSpacing: -2, color: B.ink }}>$14.3B</div>
          <Label>The price</Label>
        </div>
      </div>
      <div style={{ position: "absolute", left: 440, top: CARD.y + 220, width: 200, height: 200, borderRadius: 100, background: B.accent, color: "#fff", fontFamily: B.serif, fontStyle: "italic", fontSize: 150, lineHeight: 1, display: "flex", alignItems: "center", justifyContent: "center", scale: String(q), boxShadow: "0 18px 44px rgba(215,38,43,0.4)" }}>?</div>
      <Lines
        t={t}
        size={74}
        lines={[
          [["outro1", 0, "Toh", "s"], ["outro1", 1, "kya", "s"], ["outro1", 2, "yeh", "s"], ["outro1", 3, "AI", "s"]],
          [["outro1", 4, "itihaas"], ["outro1", 5, "ki"], ["outro1", 6, "sabse"], ["outro1", 7, "smart", "a"]],
          [["outro1", 8, "hiring"], ["outro1", 9, "thi?"]],
          [["outro2", 0, "Ya", "i"], ["outro2", 1, "ab", "i"], ["outro2", 2, "tak", "i"], ["outro2", 3, "ki…", "i"], ["outro2", 4, "sabse", "i"], ["outro2", 5, "mehngi?", "ai"]],
        ]}
      />
    </>
  );
};

/* ---------------------------------------------------------------- the episode */
const F = { cream: B.bg, blue: "#E3E8EC", yellow: B.field, green: "#E3ECE3", ink: "#141414", rose: "#F2E2DC" };
const SCENES: { from: number; C: React.FC<{ t: number }>; n: string; field: string }[] = [
  { from: 0, C: Hook, n: "01 · The hook", field: F.cream },
  { from: 3.0, C: Deal, n: "02 · The number", field: F.blue },
  { from: 5.1, C: Convert, n: "02 · The number", field: F.blue },
  { from: 8.7, C: Twist, n: "03 · The twist", field: F.cream },
  { from: 10.3, C: Person, n: "03 · The twist", field: F.cream },
  { from: 16.95, C: Origin, n: "04 · Origin", field: F.yellow },
  { from: 19.55, C: Launch, n: "04 · Origin", field: F.yellow },
  { from: 22.45, C: Pipeline, n: "05 · What Scale does", field: F.green },
  { from: 26.95, C: Labeling, n: "05 · What Scale does", field: F.green },
  { from: 29.0, C: Clients, n: "05 · What Scale does", field: F.green },
  { from: 34.3, C: Billionaire, n: "06 · The billionaire", field: F.cream },
  { from: 40.2, C: Why, n: "06 · The question", field: F.cream },
  { from: 43.9, C: Llama, n: "07 · Meta's problem", field: F.blue },
  { from: 49.3, C: Race, n: "07 · Meta's problem", field: F.blue },
  { from: 52.9, C: Stake, n: "08 · The deal", field: F.yellow },
  { from: 56.3, C: Lab, n: "08 · The deal", field: F.yellow },
  { from: 60.6, C: Crazy, n: "09 · The crazy part", field: F.ink },
  { from: 63.85, C: Customer, n: "10 · The cost", field: F.rose },
  { from: 70.3, C: Split, n: "10 · The cost", field: F.rose },
  { from: 74.8, C: Layoffs, n: "10 · The cost", field: F.rose },
  { from: 80.2, C: Reframe, n: "11 · The truth", field: F.cream },
  { from: 84.45, C: Balance, n: "11 · The truth", field: F.cream },
  { from: 87.4, C: Question, n: "12 · The question", field: F.cream },
];

export const Ep1Full: React.FC<Ep1Props> = ({ vo, warp, durationSec, en }) => {
  const real = useCurrentFrame() / FPS;
  const toOld = (x: number) => (warp ? lerpPairs(warp, x, 0, 1) : x);
  const toNew = (x: number) => (warp ? lerpPairs(warp, x, 1, 0) : x);
  const END = durationSec ?? EP1F_SEC;
  const t = toOld(real);
  let i = 0;
  for (let k = 0; k < SCENES.length; k++) if (t >= SCENES[k].from) i = k;
  const S = SCENES[i];
  const prev = SCENES[Math.max(0, i - 1)];
  const next = SCENES[i + 1];
  const wipe = i > 0 && prev.field !== S.field ? p(t, S.from, 0.4, INOUT) : 1;
  const ex = next ? p(t, next.from - 0.22, 0.22, IN) : p(t, EP1F_SEC - 0.6, 0.6); // exit before the next scene; fade at the end
  const chapterStart = SCENES.findIndex((s) => s.n === S.n);
  const fullBleed = S.C === Person && t > 13.7;
  const sfx: [number, string, number][] = [
    [0.6, "tick", 0.16],
    [w("hook1", 3) - 0.06, "tick", 0.12],
    [w("hook1", 5), "ding", 0.1],
    [w("hook1", 11), "tick", 0.14],
    [w("hook2", 4), "stamp", 0.22],
    [w("hook2", 7), "tick", 0.14],
    [13.78, "whoosh", 0.08],
    [w("origin", 7), "stamp", 0.24],
    [w("origin", 12), "tick", 0.18],
    [w("labels", 16), "ding", 0.1],
    [w("billionaire", 12), "tick", 0.12],
    [w("why", 8), "tick", 0.16],
    [w("llama", 10), "tick", 0.12],
    [w("deal", 5), "ding", 0.1],
    [60.6, "impact", 0.2],
    [w("google", 10), "ding", 0.1],
    [w("split", 9), "stamp", 0.2],
    [w("layoffs", 7), "stamp", 0.22],
    [w("reframe", 3), "stamp", 0.2],
    [w("reframe", 12), "impact", 0.22],
    [w("outro2", 5), "tick", 0.16],
    ...SCENES.slice(1).filter((s, k) => SCENES[k].field !== s.field).map((s): [number, string, number] => [s.from - 0.05, "whoosh", 0.06]),
  ];
  const tail = (tl as { duration: number }).duration;
  return (
    <ToNew.Provider value={toNew}>
    <HideWords.Provider value={!!en}>
    <AbsoluteFill style={{ background: prev.field }}>
      <AbsoluteFill style={{ background: S.field, clipPath: `inset(${(1 - wipe) * 100}% 0 0 0)` }} />
      <AbsoluteFill style={{ scale: String(1 + 0.01 * Math.sin(t * 0.35)), opacity: 1 - ex, translate: `0px ${(next ? -50 : 0) * ex}px` }}>
        <S.C t={t} />
      </AbsoluteFill>
      {en && !fullBleed ? <EnText t={real} lines={en.lines} dark={S.field === F.ink} end={END} /> : null}
      {!fullBleed ? (
        <div style={{ position: "absolute", left: MX, right: MX, top: 220, display: "flex", justifyContent: "space-between", opacity: p(t, SCENES[chapterStart].from, 0.3) * (1 - (next ? 0 : ex)) }}>
          <Label style={{ color: S.field === F.ink ? "rgba(255,255,255,0.6)" : B.sub }}>{S.n}</Label>
          <Label style={{ color: S.field === F.ink ? "rgba(255,255,255,0.6)" : B.sub }}>{`${Math.floor(real / 60)}:${String(Math.floor(real % 60)).padStart(2, "0")}`}</Label>
        </div>
      ) : null}
      <Audio src={staticFile(vo ?? "meta-scale-hi/vo.wav")} />
      <Audio
        src={staticFile("meta-scale-hi/music.wav")}
        volume={(fr) => {
          const tt = fr / FPS;
          const duck = tt > toNew(60.4) && tt < toNew(63.6) ? 0.35 : 1; // the crazy-part card: music dips
          return 0.16 * duck * interpolate(tt, [toNew(tail), END], [1, 0], clamp);
        }}
      />
      {sfx.map(([at, src, vol], k) => (
        <Sequence key={k} from={Math.max(0, Math.round(toNew(at) * FPS))} durationInFrames={45}>
          <Audio src={staticFile(`sfx-earshot/${src}.wav`)} volume={vol} />
        </Sequence>
      ))}
      {Array.from({ length: 13 }, (_, k) => (
        <Sequence key={`k${k}`} from={Math.round(toNew(w("name", 3) + k * 0.07) * FPS)} durationInFrames={6}>
          <Audio src={staticFile("sfx-earshot/key.wav")} volume={0.05} />
        </Sequence>
      ))}
    </AbsoluteFill>
    </HideWords.Provider>
    </ToNew.Provider>
  );
};
