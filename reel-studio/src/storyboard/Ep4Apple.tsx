import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Easing, Img, interpolate, spring, staticFile, useCurrentFrame } from "remotion";
import { A, Card, Cursor, Glass, Icon, M, SHADOW } from "./AppleBoard";
import tl from "../timelines/microsoft-openai-hi.json";
import pages from "./ep4-pages.json";

/*
 * Episode 4 "Microsoft's $13B Bet" (Hindi voice), vertical 9:16.
 * Two systems combined:
 *  - The $14B Hire 9:16 edit: media card on top (y 300–1100), text zone below, every word on its spoken frame.
 *  - apple-ui-motion-reels: lavender canvas / pastel sky, glass chips, squircle icons, blue accent word,
 *    typed text with caret, camera null push on every scene, soft hand-offs (drift up + blur), eased keys, springs.
 * UI sounds are pre-mixed to one track by scripts/apple_sfx.py (exact frame times).
 */
const FPS = 30;
const DUR = (tl as { duration: number }).duration;
export const EP4A_SEC = Math.ceil((DUR + 1.2) * 10) / 10;
const OUT = Easing.bezier(0.16, 1, 0.3, 1);
const IN = Easing.bezier(0.7, 0, 0.84, 0);
const INOUT = Easing.bezier(0.65, 0, 0.35, 1);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const p = (t: number, a: number, d: number, e = OUT) => interpolate(t, [a, a + d], [0, 1], { ...clamp, easing: e });
/** soft spring: ~5% overshoot (stiffness 230, damping 22) */
const pop = (t: number, at: number) => spring({ frame: Math.round((t - at) * FPS), fps: FPS, config: { stiffness: 230, damping: 22 } });
type TL = { id: string; start: number; end: number; words: { start: number }[] };
const LINES = (tl as { lines: TL[] }).lines;
const L = Object.fromEntries(LINES.map((l) => [l.id, l]));
const w = (id: string, i: number) => L[id].words[i].start - 0.03;
const CPS = 22;

/* ---------------------------------------------------------------- typed headline (pages) */
type Page = { rows: number[][]; accent: number | null };
type LP = { id: string; words: string[]; pages: Page[] };
const PAGES = pages as LP[];
const Typed: React.FC<{ t: number; id: string; top?: number; size?: number }> = ({ t, id, top = 1180, size = 84 }) => {
  const lp = PAGES.find((x) => x.id === id)!;
  const firsts = lp.pages.map((pg) => w(id, pg.rows[0][0]));
  let k = 0;
  firsts.forEach((f, i) => {
    if (t >= f - 0.05) k = i;
  });
  const pg = lp.pages[k];
  const next = firsts[k + 1];
  const out = next !== undefined ? p(t, next - 0.25, 0.2, IN) : 0; // hand-off: drift up + blur out
  const inn = p(t, firsts[k] - 0.05, 0.3);
  const maxChars = Math.max(...pg.rows.map((r) => r.map((i) => lp.words[i]).join(" ").length));
  const fs = Math.min(size, 900 / (maxChars * 0.56));
  // caret after the last word that has started typing
  let caretWord = -1;
  pg.rows.flat().forEach((i) => {
    if (t >= w(id, i)) caretWord = i;
  });
  const typingDone = caretWord >= 0 && t > w(id, caretWord) + lp.words[caretWord].length / CPS;
  const blinkOn = !typingDone || Math.floor((t * 1000) / 530) % 2 === 0;
  return (
    <div style={{ position: "absolute", left: 96, right: 64, top: top + (1 - inn) * 30 - out * 40, opacity: Math.min(inn, 1 - out), filter: `blur(${out * 14 + (1 - inn) * 8}px)`, fontFamily: A.sans, fontWeight: 600, fontSize: fs, letterSpacing: fs * -0.03, lineHeight: 1.1, color: A.ink }}>
      {pg.rows.map((r, ri) => (
        <div key={ri} style={{ whiteSpace: "nowrap" }}>
          {r.map((i, j) => {
            const txt = lp.words[i];
            const n = Math.max(0, Math.min(txt.length, Math.floor((t - w(id, i)) * CPS + 0.5)));
            const acc = pg.accent === i;
            return (
              <React.Fragment key={i}>
                {j ? " " : ""}
                <span style={{ color: acc ? A.blue : A.ink }}>{txt.slice(0, n)}</span>
                {i === caretWord ? <span style={{ display: "inline-block", width: fs * 0.07, height: fs * 0.92, background: A.blue, marginLeft: 3, verticalAlign: "-0.14em", borderRadius: 3, opacity: blinkOn ? 1 : 0 }} /> : null}
                <span style={{ color: "transparent" }}>{txt.slice(n)}</span>
              </React.Fragment>
            );
          })}
        </div>
      ))}
    </div>
  );
};

/* ---------------------------------------------------------------- shared */
const rise = (t: number, at: number, dy = 90) => ({ opacity: p(t, at, 0.3), translate: `0px ${(1 - p(t, at, 0.45)) * dy}px` });
const popS = (t: number, at: number) => ({ scale: String(pop(t, at)), opacity: p(t, at, 0.12) });
const Pill: React.FC<{ children: React.ReactNode; blue?: boolean; style?: React.CSSProperties }> = ({ children, blue, style }) => (
  <span style={{ display: "inline-block", fontFamily: A.sans, fontSize: 28, padding: "10px 22px", borderRadius: 30, background: blue ? A.blue : "#F2F1F6", color: blue ? "#fff" : A.ink, ...style }}>{children}</span>
);
const Banner: React.FC<{ t: number; at: number; icon: string; app: string; text: string; top: number }> = ({ t, at, icon, app, text, top }) => {
  const k = p(t, at, 0.5);
  return (
    <Glass style={{ left: 80, right: 80, top: interpolate(k, [0, 1], [top - 220, top]), opacity: k, padding: "24px 28px", fontSize: 30 }}>
      <Icon src={icon} size={84} />
      <div style={{ flex: 1 }}>
        <div style={{ display: "flex", justifyContent: "space-between" }}>
          <span style={{ fontWeight: 600 }}>{app}</span>
          <span style={{ color: A.sub, fontSize: 24 }}>now</span>
        </div>
        <div>{text}</div>
      </div>
    </Glass>
  );
};
const Row: React.FC<{ l: React.ReactNode; r: React.ReactNode; strong?: boolean; style?: React.CSSProperties }> = ({ l, r, strong, style }) => (
  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "24px 0", borderBottom: "1px solid #EEEDF3", fontFamily: A.sans, fontSize: 36, fontWeight: strong ? 600 : 400, color: A.ink, ...style }}>
    <span style={{ display: "flex", alignItems: "center", gap: 18 }}>{l}</span>
    <span>{r}</span>
  </div>
);
const money = (v: number) => (v < 1 ? "$ —" : "$" + Math.round(v).toLocaleString("en-US"));
const Big: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <div style={{ fontFamily: A.sans, fontWeight: 600, fontSize: 100, letterSpacing: -4, color: A.ink, fontVariantNumeric: "tabular-nums", ...style }}>{children}</div>
);

/* ---------------------------------------------------------------- scenes (media zone) */
const S_hook1: React.FC<{ t: number }> = ({ t }) => {
  const amt = 1e9 * p(t, w("hook1", 4), 0.7, Easing.out(Easing.cubic));
  return (
    <>
      <Glass style={{ left: 170, top: 430, fontSize: 46, padding: "26px 38px", ...popS(t, w("hook1", 0)) }}>📅 2019</Glass>
      <Card style={{ left: 170, top: 600, width: 740, height: 430, padding: 48, ...rise(t, w("hook1", 2)) }}>
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <Icon src="logo-msft.png" size={90} />
          <div style={{ fontFamily: A.sans, fontSize: 30, color: A.sub }}>Microsoft · Transfer</div>
        </div>
        <Big style={{ fontSize: 90, marginTop: 50 }}>{money(amt)}</Big>
        <div style={{ marginTop: 26, ...popS(t, w("hook1", 8)) }}>
          <Pill blue>To: a non-profit</Pill>
        </div>
      </Card>
    </>
  );
};
const S_hook2: React.FC<{ t: number }> = ({ t }) => {
  const draw = p(t, w("hook2", 0), w("hook2", 9) - w("hook2", 0), INOUT);
  const swapAt = w("hook2", 11);
  const hl = t >= swapAt && t < swapAt + 0.45;
  const retype = "₹12 lakh crore";
  const n = Math.max(0, Math.min(retype.length, Math.floor((t - w("hook2", 13)) * CPS)));
  const showRupee = t >= swapAt + 0.45;
  return (
    <Card style={{ left: 90, right: 90, top: 330, height: 760, padding: 56, ...rise(t, LINES[1].start - 0.2) }}>
      <div style={{ fontFamily: A.sans, fontSize: 30, color: A.sub }}>Microsoft's stake · value</div>
      <Big style={{ marginTop: 20 }}>
        {showRupee ? (
          <>
            {retype.slice(0, n)}
            <span style={{ display: "inline-block", width: 7, height: 92, background: A.blue, marginLeft: 4, verticalAlign: "-0.12em", borderRadius: 3 }} />
          </>
        ) : (
          <span style={{ background: hl ? "rgba(10,132,255,0.22)" : "transparent", borderRadius: 12, padding: "0 10px", marginLeft: -10 }}>${Math.max(1, Math.round(135 * draw))}B</span>
        )}
      </Big>
      <div style={{ marginTop: 6, ...popS(t, w("hook2", 9) + 0.25) }}>
        <Pill blue>27% stake · Oct 2025</Pill>
      </div>
      <svg width={790} height={330} style={{ position: "absolute", left: 56, bottom: 50 }}>
        <defs>
          <linearGradient id="g4" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={A.blue} stopOpacity="0.28" />
            <stop offset="1" stopColor={A.blue} stopOpacity="0" />
          </linearGradient>
          <clipPath id="c4">
            <rect x={0} y={0} width={790 * draw} height={330} />
          </clipPath>
        </defs>
        <g clipPath="url(#c4)">
          <path d="M0 320 C 200 315, 330 300, 450 240 S 650 60, 790 20 L 790 330 L 0 330 Z" fill="url(#g4)" />
          <path d="M0 320 C 200 315, 330 300, 450 240 S 650 60, 790 20" fill="none" stroke={A.blue} strokeWidth={6} strokeLinecap="round" />
        </g>
      </svg>
    </Card>
  );
};
const S_name: React.FC<{ t: number }> = ({ t }) => {
  // circle reveal from the centre; the inside counter-zooms 1.12 -> 1.0
  const r = p(t, LINES[2].start - 0.25, 0.7, INOUT);
  return (
    <div style={{ position: "absolute", inset: 0, clipPath: `circle(${r * 130}% at 50% 40%)` }}>
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(circle at 50% 36%, rgba(255,255,255,0.95) 0%, rgba(255,255,255,0.55) 22%, rgba(255,255,255,0) 48%)", scale: String(interpolate(r, [0, 1], [1.12, 1])) }}>
        <div style={{ position: "absolute", left: 310, top: 500, ...popS(t, w("name", 3) - 0.05) }}>
          <Icon src="logo-openai.png" size={460} />
        </div>
      </div>
    </div>
  );
};
const S_founded: React.FC<{ t: number }> = ({ t }) => {
  const mission = "AI that benefits all of humanity";
  const n = Math.max(0, Math.min(mission.length, Math.floor((t - w("founded", 5)) * CPS)));
  return (
    <>
      <Glass style={{ left: 130, top: 380, fontSize: 40, fontWeight: 600, ...popS(t, w("founded", 0)) }}>2015</Glass>
      <Card style={{ left: 130, right: 130, top: 500, height: 520, padding: 56, ...rise(t, w("founded", 4) - 0.2) }}>
        <div style={{ fontFamily: A.sans, fontSize: 30, color: A.sub }}>Mission</div>
        <div style={{ fontFamily: A.sans, fontWeight: 600, fontSize: 64, letterSpacing: -2, lineHeight: 1.12, marginTop: 24 }}>
          {mission.slice(0, n).replace("humanity", "")}
          {n > mission.indexOf("humanity") ? <span style={{ color: A.blue }}>{mission.slice(mission.indexOf("humanity"), n)}</span> : null}
          <span style={{ display: "inline-block", width: 5, height: 58, background: A.blue, marginLeft: 6, verticalAlign: "-0.1em", borderRadius: 3, opacity: Math.floor(t * 1.9) % 2 ? 1 : 0.2 }} />
        </div>
      </Card>
    </>
  );
};
const S_compute: React.FC<{ t: number }> = ({ t }) => {
  const a = w("compute", 4), b = w("compute", 6) + 0.6;
  return (
    <>
      <Card style={{ left: 90, right: 90, top: 330, height: 620, padding: 50, ...rise(t, LINES[4].start - 0.2) }}>
        <div style={{ fontFamily: A.sans, fontSize: 30, color: A.sub }}>Compute · GPUs</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(6, 1fr)", gap: 18, marginTop: 36 }}>
          {Array.from({ length: 24 }, (_, i) => {
            const on = t >= a + (i / 24) * (b - a);
            return <div key={i} style={{ aspectRatio: "1", borderRadius: 22, background: on ? "#E1EEFF" : "#F4F3F8", border: `2px solid ${on ? "#9CC6FF" : "#ECEBF1"}`, scale: on ? String(pop(t, a + (i / 24) * (b - a))) : "1" }} />;
          })}
        </div>
      </Card>
      <Banner t={t} at={w("compute", 12) - 0.35} icon="logo-openai.png" app="OpenAI · compute bill" text="Funds running low" top={990} />
    </>
  );
};
const S_cash: React.FC<{ t: number }> = ({ t }) => (
  <Card style={{ left: 90, right: 90, top: 380, height: 620, padding: "40px 56px", ...rise(t, LINES[5].start - 0.2) }}>
    <div style={{ fontFamily: A.sans, fontSize: 30, color: A.sub, marginBottom: 10 }}>Microsoft → OpenAI</div>
    <Row l={<><span style={{ fontSize: 44 }}>💵</span> Cash</>} r={<span style={{ color: A.blue, ...popS(t, w("cash", 5)), display: "inline-block" }}>✓</span>} style={{ opacity: p(t, w("cash", 3), 0.3) }} />
    <Row l={<><Icon src="logo-azure.png" size={64} /> Azure cloud credits</>} r={<span style={{ color: A.blue, ...popS(t, w("cash", 9)), display: "inline-block" }}>✓</span>} style={{ opacity: p(t, w("cash", 8), 0.3) }} />
    <div style={{ marginTop: 40, ...popS(t, w("cash", 12)) }}>
      <Pill blue>Both</Pill>
    </div>
  </Card>
);
const S_chatgpt: React.FC<{ t: number }> = ({ t }) => {
  // zoom into the icon, then circle-reveal the chat inside
  const fly = p(t, w("chatgpt", 5) - 0.3, 0.5, INOUT);
  const reveal = p(t, w("chatgpt", 5) + 0.05, 0.5, INOUT);
  return (
    <>
      {reveal < 1 ? (
        <div style={{ position: "absolute", left: 390, top: 540, scale: String(1 + fly * 6), opacity: 1 - reveal }}>
          <div style={popS(t, LINES[6].start - 0.1)}>
            <Icon src="logo-openai.png" size={300} />
          </div>
        </div>
      ) : null}
      <div style={{ position: "absolute", inset: 0, clipPath: `circle(${reveal * 80}% at 50% 36%)` }}>
        <Card style={{ left: 120, right: 120, top: 300, height: 700, padding: 44 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <Icon src="logo-openai.png" size={70} />
            <div style={{ fontFamily: A.sans, fontWeight: 600, fontSize: 34 }}>ChatGPT</div>
          </div>
          <div style={{ marginTop: 50, display: "flex", flexDirection: "column", gap: 22 }}>
            <div style={{ alignSelf: "flex-end", background: A.blue, color: "#fff", fontFamily: A.sans, fontSize: 34, padding: "18px 26px", borderRadius: 30, ...popS(t, w("chatgpt", 6)) }}>Hello!</div>
            <div style={{ alignSelf: "flex-start", background: "#F2F1F6", fontFamily: A.sans, fontSize: 34, padding: "18px 26px", borderRadius: 30, maxWidth: 560, ...popS(t, w("chatgpt", 8)) }}>Hi! How can I help you today?</div>
          </div>
        </Card>
      </div>
      <Glass style={{ left: 500, top: 920, fontSize: 32, fontWeight: 600, ...popS(t, w("chatgpt", 10)) }}>100M users · 2 months</Glass>
    </>
  );
};
const S_allin: React.FC<{ t: number }> = ({ t }) => {
  const amt = 1e10 * p(t, w("allin", 8), 0.7, Easing.out(Easing.cubic));
  const tapAt = w("allin", 10);
  const cx = interpolate(p(t, tapAt - 0.7, 0.6, INOUT), [0, 1], [860, 560]);
  const cy = interpolate(p(t, tapAt - 0.7, 0.6, INOUT), [0, 1], [1200, 960]);
  const sent = t >= tapAt + 0.08;
  return (
    <>
      <Card style={{ left: 90, right: 90, top: 380, height: 640, padding: 56, ...rise(t, LINES[7].start - 0.2) }}>
        <div style={{ fontFamily: A.sans, fontSize: 30, color: A.sub }}>Microsoft · Transfer · 2023</div>
        <Big style={{ marginTop: 80 }}>{money(amt)}</Big>
        <div style={{ position: "absolute", left: 56, right: 56, bottom: 56, height: 100, borderRadius: 50, background: sent ? "#34C759" : A.blue, color: "#fff", fontFamily: A.sans, fontWeight: 600, fontSize: 36, display: "flex", alignItems: "center", justifyContent: "center", scale: t >= tapAt && t < tapAt + 0.12 ? "0.96" : "1" }}>{sent ? "Sent ✓" : "Send"}</div>
      </Card>
      {t > tapAt - 0.75 && t < tapAt + 0.9 ? <Cursor x={cx} y={cy} /> : null}
    </>
  );
};
const S_total: React.FC<{ t: number }> = ({ t }) => {
  const a = w("total", 0);
  const rows: [string, string][] = [["2019", "$1B"], ["2021", "$2B"], ["2023", "$10B"]];
  return (
    <Card style={{ left: 120, right: 120, top: 400, height: 600, padding: "40px 56px", ...rise(t, LINES[8].start - 0.2) }}>
      {rows.map(([y, v], k) => (
        <Row key={y} l={y} r={v} style={{ opacity: p(t, a + 0.15 + k * 0.28, 0.25), translate: `0px ${(1 - p(t, a + 0.15 + k * 0.28, 0.35)) * 20}px` }} />
      ))}
      <Row l={<span style={{ color: A.blue }}>Total</span>} r={<span style={{ color: A.blue, fontSize: 64, display: "inline-block", ...popS(t, w("total", 3)) }}>≈ $13B</span>} strong style={{ borderBottom: "none" }} />
    </Card>
  );
};
const S_crazy: React.FC<{ t: number }> = () => null; // the key line: least motion, least sound
const S_fired: React.FC<{ t: number }> = ({ t }) => {
  const grey = p(t, w("fired", 13), 0.6);
  return (
    <>
      <Banner t={t} at={w("fired", 3)} icon="logo-openai.png" app="OpenAI" text="Board removes Sam Altman as CEO" top={260} />
      <Card style={{ left: 170, top: 470, width: 740, height: 620, rotate: "-1.5deg", filter: `grayscale(${grey})`, ...rise(t, w("fired", 9) - 0.1) }}>
        <Img src={M("altman.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 25%", scale: String(1 + (t - LINES[10].start) * 0.006) }} />
      </Card>
      <Glass style={{ left: 620, top: 1000, fontSize: 32, ...popS(t, w("fired", 1)) }}>Nov 17, 2023</Glass>
    </>
  );
};
const S_offer: React.FC<{ t: number }> = ({ t }) => {
  const a = w("offer", 14), b = a + 1.3;
  const filled = Math.round(55 * p(t, a, b - a, INOUT));
  return (
    <>
      <Banner t={t} at={w("offer", 4)} icon="logo-msft.png" app="Microsoft" text="Sam Altman to join Microsoft" top={260} />
      <Card style={{ left: 90, right: 90, top: 470, height: 560, padding: 44, ...rise(t, w("offer", 11)) }}>
        <div style={{ fontFamily: A.sans, fontSize: 30, color: A.sub }}>OpenAI staff letter</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(12, 1fr)", gap: 10, marginTop: 30 }}>
          {Array.from({ length: 60 }, (_, i) => (
            <div key={i} style={{ aspectRatio: "1", borderRadius: 30, background: i < filled ? A.blue : "#E4E3EA", opacity: i < filled ? 0.88 : 1 }} />
          ))}
        </div>
        <div style={{ fontFamily: A.sans, fontWeight: 600, fontSize: 64, letterSpacing: -2, marginTop: 34, fontVariantNumeric: "tabular-nums" }}>
          {filled === 0 ? "—" : Math.round((filled / 55) * 700)}
          {filled >= 55 ? "+" : ""} <span style={{ fontWeight: 400, fontSize: 34, color: A.sub }}>of ~770 signed</span>
        </div>
      </Card>
    </>
  );
};
const S_back: React.FC<{ t: number }> = ({ t }) => {
  const step = Math.floor(interpolate(t, [w("back", 0), w("back", 3)], [0, 5], clamp));
  return (
    <>
      <Card style={{ left: 120, right: 120, top: 400, height: 460, padding: 44, ...rise(t, LINES[12].start - 0.2) }}>
        <div style={{ fontFamily: A.sans, fontSize: 30, color: A.sub }}>November 2023</div>
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 50 }}>
          {[17, 18, 19, 20, 21, 22].map((d, i) => (
            <div key={d} style={{ width: 104, height: 104, borderRadius: 52, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: A.sans, fontWeight: 600, fontSize: 38, background: i === 0 ? "#FFE5E3" : i === step && i === 5 ? A.blue : i <= step ? "#DCEBFF" : "#F2F1F6", color: i === 0 ? "#FF3B30" : i === 5 && step === 5 ? "#fff" : A.ink, scale: i === step ? String(pop(t, w("back", 0) + (i / 5) * (w("back", 3) - w("back", 0)))) : "1" }}>
              {d}
            </div>
          ))}
        </div>
        <div style={{ fontFamily: A.sans, fontWeight: 600, fontSize: 56, letterSpacing: -2, marginTop: 50 }}>{step === 0 ? "Day 1" : `${step} day${step > 1 ? "s" : ""}`}</div>
      </Card>
      <Banner t={t} at={w("back", 4) - 0.1} icon="logo-openai.png" app="OpenAI" text="Sam Altman returns as CEO" top={900} />
    </>
  );
};
const S_rival: React.FC<{ t: number }> = ({ t }) => {
  const hl = w("rival", 8);
  const del = hl + 0.45;
  const word = "competitor";
  const n = Math.max(0, Math.min(word.length, Math.floor((t - w("rival", 10)) * CPS)));
  return (
    <Card style={{ left: 90, right: 90, top: 400, height: 560, padding: 56, ...rise(t, LINES[13].start - 0.2) }}>
      <div style={{ fontFamily: A.sans, fontSize: 30, color: A.sub }}>Microsoft annual report · 2024</div>
      <div style={{ fontFamily: A.sans, fontSize: 40, marginTop: 50, color: A.sub }}>OpenAI is listed as a</div>
      <Big style={{ marginTop: 14 }}>
        {t < del ? (
          <span style={{ background: t >= hl ? "rgba(10,132,255,0.22)" : "transparent", borderRadius: 12, padding: "0 12px", marginLeft: -12 }}>partner</span>
        ) : (
          <>
            <span style={{ color: A.blue }}>{word.slice(0, n)}</span>
            <span style={{ display: "inline-block", width: 7, height: 92, background: A.blue, marginLeft: 4, verticalAlign: "-0.12em", borderRadius: 3, opacity: Math.floor((t * 1000) / 530) % 2 === 0 || n < word.length ? 1 : 0 }} />
          </>
        )}
      </Big>
    </Card>
  );
};
const S_restructure: React.FC<{ t: number }> = ({ t }) => {
  const flip = p(t, w("restructure", 7), 0.3, INOUT);
  const donut = p(t, w("restructure", 16) - 0.2, 0.8, INOUT);
  return (
    <Card style={{ left: 90, right: 90, top: 340, height: 700, padding: "40px 56px", ...rise(t, LINES[14].start - 0.2) }}>
      <div style={{ fontFamily: A.sans, fontSize: 30, color: A.sub, marginBottom: 10 }}>OpenAI · structure · 2025</div>
      <Row l={<span style={{ color: flip > 0.5 ? A.sub : A.ink }}>Non-profit</span>} r={<span style={{ width: 96, height: 56, borderRadius: 28, background: interpolate(flip, [0, 1], [1, 0]) > 0.5 ? "#34C759" : "#E4E3EA", display: "inline-flex", justifyContent: flip > 0.5 ? "flex-start" : "flex-end", padding: 4 }}><span style={{ width: 48, height: 48, borderRadius: 24, background: "#fff" }} /></span>} />
      <Row l="Public benefit corp" r={<span style={{ width: 96, height: 56, borderRadius: 28, background: flip > 0.5 ? "#34C759" : "#E4E3EA", display: "inline-flex", padding: 4 }}><span style={{ width: 48, height: 48, borderRadius: 24, background: "#fff", translate: `${flip * 40}px 0px` }} /></span>} strong />
      <div style={{ display: "flex", alignItems: "center", gap: 30, marginTop: 50, opacity: p(t, w("restructure", 12) - 0.2, 0.3) }}>
        <svg width={200} height={200}>
          <circle cx={100} cy={100} r={80} fill="none" stroke="#EEEDF3" strokeWidth={30} />
          <circle cx={100} cy={100} r={80} fill="none" stroke={A.blue} strokeWidth={30} strokeDasharray={`${2 * Math.PI * 80 * 0.27 * donut} 999`} transform="rotate(-90 100 100)" />
        </svg>
        <div style={{ fontFamily: A.sans }}>
          <div style={{ fontWeight: 600, fontSize: 80, letterSpacing: -3, fontVariantNumeric: "tabular-nums" }}>{Math.round(27 * donut)}%</div>
          <div style={{ fontSize: 30, color: A.sub }}>Microsoft's stake</div>
        </div>
      </div>
    </Card>
  );
};
const S_outro1: React.FC<{ t: number }> = ({ t }) => {
  // shrink to card: starts full-frame, settles as a floating card on the sky
  const k = p(t, LINES[15].start - 0.25, 0.8, INOUT);
  const R = { x: interpolate(k, [0, 1], [0, 120]), y: interpolate(k, [0, 1], [0, 380]), w: interpolate(k, [0, 1], [1080, 840]), h: interpolate(k, [0, 1], [1920, 620]) };
  return (
    <>
      <Card style={{ left: R.x, top: R.y, width: R.w, height: R.h, borderRadius: interpolate(k, [0, 1], [0, 20]) }}>
        <Img src={M("nadella-altman.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 30%" }} />
      </Card>
      <Glass style={{ left: 150, top: 940, fontSize: 32, fontWeight: 600, ...popS(t, w("outro1", 6)) }}>🏆 The AI race</Glass>
    </>
  );
};
const S_outro2: React.FC<{ t: number }> = ({ t }) => {
  const s = LINES[16].start - 0.25;
  return (
    <>
      <div style={{ position: "absolute", left: interpolate(p(t, s, 0.6), [0, 1], [-320, 130]), top: 560 }}>
        <Icon src="logo-msft.png" size={300} />
      </div>
      <div style={{ position: "absolute", left: interpolate(p(t, s + 0.08, 0.6), [0, 1], [1100, 650]), top: 560 }}>
        <Icon src="logo-openai.png" size={300} />
      </div>
      <Glass style={{ left: 440, top: 640, width: 200, height: 140, justifyContent: "center", fontSize: 80, fontWeight: 600, color: A.blue, ...popS(t, w("outro2", 9)) }}>?</Glass>
      <Glass style={{ left: 290, top: 420, fontSize: 32, ...popS(t, w("outro2", 2)) }}>$13B → biggest rival</Glass>
    </>
  );
};

const SCENES: Record<string, { C: React.FC<{ t: number }>; sky?: boolean }> = {
  hook1: { C: S_hook1, sky: true },
  hook2: { C: S_hook2 },
  name: { C: S_name },
  founded: { C: S_founded, sky: true },
  compute: { C: S_compute },
  cash: { C: S_cash },
  chatgpt: { C: S_chatgpt },
  allin: { C: S_allin },
  total: { C: S_total },
  crazy: { C: S_crazy },
  fired: { C: S_fired },
  offer: { C: S_offer },
  back: { C: S_back },
  rival: { C: S_rival },
  restructure: { C: S_restructure },
  outro1: { C: S_outro1, sky: true },
  outro2: { C: S_outro2 },
};

/** New background: an animated aurora mesh. Four soft colour fields drift slowly over a light base;
 *  `k` (0 calm, 1 emotional beat) makes them larger, warmer and richer. A faint dot grid adds texture. */
const AuroraBg: React.FC<{ t: number; k: number }> = ({ t, k }) => {
  const blobs = [
    { c: [120, 175, 255], x: 0.15, y: 0.18, r: 0.75, sp: 0.11, ph: 0 }, // blue
    { c: [190, 165, 255], x: 0.85, y: 0.32, r: 0.7, sp: 0.09, ph: 1.7 }, // lilac
    { c: [255, 196, 168], x: 0.25, y: 0.78, r: 0.8, sp: 0.08, ph: 3.1 }, // peach
    { c: [255, 170, 210], x: 0.82, y: 0.86, r: 0.7, sp: 0.1, ph: 4.4 }, // pink
  ];
  const bg = blobs
    .map((b, i) => {
      const x = (b.x + 0.08 * Math.sin(t * b.sp * 2 + b.ph)) * 100;
      const y = (b.y + 0.06 * Math.cos(t * b.sp * 1.6 + b.ph)) * 100;
      const a = (0.42 + 0.28 * k) * (i >= 2 ? 0.85 + 0.35 * k : 1); // warm fields swell on emotional beats
      const r = (b.r + 0.18 * k) * 100;
      return `radial-gradient(circle at ${x}% ${y}%, rgba(${b.c.join(",")},${a}) 0%, rgba(${b.c.join(",")},0) ${r}%)`;
    })
    .join(", ");
  return (
    <AbsoluteFill style={{ background: `${bg}, #F4F3F8` }}>
      <AbsoluteFill style={{ backgroundImage: "radial-gradient(rgba(60,50,110,0.09) 1.6px, transparent 1.8px)", backgroundSize: "36px 36px", opacity: 0.8 - 0.4 * k }} />
      {/* soft light sweep */}
      <AbsoluteFill style={{ background: `linear-gradient(${115 + 10 * Math.sin(t * 0.2)}deg, rgba(255,255,255,0) 30%, rgba(255,255,255,0.35) 50%, rgba(255,255,255,0) 70%)` }} />
    </AbsoluteFill>
  );
};

/** The skill's own background: lavender canvas for functional beats, pastel sky with soft clouds for emotional beats. */
const SkillBg: React.FC<{ t: number; k: number }> = ({ t, k }) => (
  <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 40%, #F6F5FA 0%, ${A.canvas} 60%, #E3E0EC 100%)` }}>
    <AbsoluteFill style={{ opacity: k, background: "linear-gradient(160deg, #FFD9C4 0%, #F9C7D9 34%, #DCCEF6 66%, #BDD6FA 100%)", overflow: "hidden" }}>
      {[
        [120, 300, 520, 160],
        [560, 520, 600, 190],
        [-80, 1080, 640, 200],
        [520, 1300, 560, 170],
      ].map(([x, y, ww, h], i) => (
        <div key={i} style={{ position: "absolute", left: x, top: y, width: ww, height: h, borderRadius: "50%", background: "radial-gradient(ellipse, rgba(255,255,255,0.75) 0%, rgba(255,255,255,0) 70%)", translate: `${Math.sin(t / 3 + i) * 24}px 0px` }} />
      ))}
    </AbsoluteFill>
  </AbsoluteFill>
);

export const Ep4Apple: React.FC<{ bg?: "aurora" | "skill" }> = ({ bg = "aurora" }) => {
  const t = useCurrentFrame() / FPS;
  // scene i runs from its line start - 0.25 s to the next line start - 0.25 s
  const starts = LINES.map((l) => l.start - 0.25);
  let i = 0;
  starts.forEach((s, k) => {
    if (t >= s) i = k;
  });
  const id = LINES[i].id;
  const S = SCENES[id];
  const s0 = Math.max(0, starts[i]);
  const s1 = i + 1 < starts.length ? starts[i + 1] : EP4A_SEC;
  const enter = i === 0 ? 1 : p(t, s0, 0.45);
  const exit = i + 1 < starts.length ? p(t, s1 - 0.22, 0.22, IN) : p(t, EP4A_SEC - 0.7, 0.7);
  // camera null: slow push across the scene; scene 1 opens punched in 1.3x and tilted, eases back over 1.2 s
  const push = interpolate(t, [s0, s1], [1.0, 1.04], clamp);
  const open = i === 0 ? p(t, 0, 1.2, OUT) : 1;
  const camScale = push * interpolate(open, [0, 1], [1.3, 1]);
  const camRot = interpolate(open, [0, 1], [-4, 0]);
  // background: sky on emotional beats, crossfade 0.4 s on the transition
  const prevSky = i > 0 && !!SCENES[LINES[i - 1].id].sky;
  const skyO = S.sky ? (prevSky ? 1 : p(t, s0, 0.4, INOUT)) : prevSky ? 1 - p(t, s0, 0.4, INOUT) : 0;
  return (
    <AbsoluteFill style={{ background: "#F4F3F8" }}>
      {bg === "skill" ? <SkillBg t={t} k={skyO} /> : <AuroraBg t={t} k={skyO} />}
      {/* vignette */}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 60%, rgba(40,30,80,0.10) 100%)" }} />
      <AbsoluteFill
        style={{
          scale: String(camScale),
          rotate: `${camRot}deg`,
          opacity: Math.min(enter, 1 - exit),
          translate: `0px ${(1 - enter) * 50 - exit * 50}px`,
          filter: `blur(${(1 - enter) * 10 + exit * 12}px)`,
        }}
      >
        <S.C t={t} />
        <Typed t={t} id={id} top={id === "crazy" ? 760 : 1180} size={id === "crazy" ? 104 : 84} />
      </AbsoluteFill>
      <Audio src={staticFile("microsoft-openai-hi/vo.wav")} />
      <Audio src={staticFile("microsoft-openai-hi/music.wav")} volume={(fr) => 0.1 * (fr / FPS > 54.1 && fr / FPS < 57.6 ? 0.3 : 1) * interpolate(fr / FPS, [DUR, EP4A_SEC], [1, 0], clamp)} />
      <Audio src={staticFile("microsoft-openai-hi/ui-sfx.wav")} />
    </AbsoluteFill>
  );
};
export const EP4A_SHADOW = SHADOW;
