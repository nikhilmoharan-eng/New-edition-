import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Easing, Img, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { BRAND as B } from "./Ep1Board";
import { Card, Head, Stamp } from "./Ep1Full";
import { CARD, clamp, Cursor, Gap, H1, IN, INOUT, ITAL, Label, LogoTile, M, MX, p, Photo, Pill, pop, TYPE_Y, W } from "./Ep1Vertical";
import tl from "../timelines/microsoft-openai.json";

/*
 * Episode 4 "Microsoft's $13B Bet", ENGLISH (local voice), vertical 9:16, in the house style
 * (ui-collage-reels skill = The $14B Hire 9:16): media card on top, word-synced text below,
 * one colour field per chapter.
 */
const FPS = 30;
type TL = { duration: number; lines: { id: string; start: number; words: { start: number }[] }[] };
const T = tl as TL;
const LN = Object.fromEntries(T.lines.map((l) => [l.id, l]));
const w = (id: string, i: number) => LN[id].words[i].start - 0.04;
export const EP4C_SEC = Math.ceil((T.duration + 1.4) * 10) / 10;
const GREEN = "#00C46A";
const F = { cream: B.bg, blue: "#E3E8EC", yellow: B.field, green: "#E3ECE3", ink: "#141414", rose: "#F2E2DC" };

type Tok = [string, number, string, ("a" | "i" | "s" | "ai")?];
const Lines: React.FC<{ t: number; lines: Tok[][]; size?: number; color?: string; top?: number }> = ({ t, lines, size = 80, color, top = TYPE_Y }) => (
  <div style={{ position: "absolute", left: MX, top }}>
    {lines.map((ln, li) => {
      const allIt = ln.every((x) => x[3] === "i" || x[3] === "ai");
      return (
        <div key={li} style={{ ...H1, fontSize: allIt ? size * 1.1 : size, color: color ?? B.ink, marginTop: li ? 4 : 0 }}>
          {ln.map(([id, i, txt, k], j) => {
            const it: React.CSSProperties = { ...ITAL, ...(!allIt ? { fontSize: "1.14em", lineHeight: 0.9 } : {}) };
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
      );
    })}
  </div>
);
const money = (v: number) => (v < 1 ? "$ —" : "$" + Math.round(v).toLocaleString("en-US"));
const Num: React.FC<{ children: React.ReactNode; size?: number; color?: string }> = ({ children, size = 96, color = B.ink }) => (
  <div style={{ fontFamily: B.sans, fontWeight: 600, fontSize: size, letterSpacing: -4, color, fontVariantNumeric: "tabular-nums" }}>{children}</div>
);
const slideUp = (t: number, at: number) => CARD.y + (1 - p(t, at, 0.45)) * 80;

/* ---------------------------------------------------------------- 01 · the hook */
const Hook: React.FC<{ t: number }> = ({ t }) => {
  const drag = p(t, 0, 0.65, INOUT);
  const x = interpolate(drag, [0, 1], [560, CARD.x]);
  const y = interpolate(drag, [0, 1], [1500, CARD.y]) - Math.sin(drag * Math.PI) * 80;
  const guides = p(t, 0.05, 0.3) * (1 - p(t, 0.8, 0.25));
  const amt = 1e9 * p(t, w("hook1", 4), 0.6, Easing.out(Easing.cubic));
  return (
    <>
      <div style={{ position: "absolute", left: 540, top: 260, bottom: 880, borderLeft: `2px dashed ${B.accent}`, opacity: 0.5 * guides }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 640, borderTop: `2px dashed ${B.accent}`, opacity: 0.5 * guides }} />
      <Photo src="msft-sign.jpg" t={t} x={x} y={y} w={CARD.w} h={680} tilt={-1.5 * drag} pos="50% 50%" style={{ outline: `4px solid rgba(215,38,43,${guides})`, outlineOffset: 6 }}>
        <div style={{ position: "absolute", left: 24, top: 24, scale: String(pop(t, 0.55)) }}>
          <Pill>2019 · REDMOND</Pill>
        </div>
        <div style={{ position: "absolute", left: 24, right: 24, bottom: 24, padding: "22px 28px", borderRadius: 20, background: "#fff", boxShadow: "0 14px 30px rgba(0,0,0,0.2)", display: "flex", alignItems: "center", justifyContent: "space-between", opacity: p(t, w("hook1", 3), 0.3), translate: `0px ${(1 - p(t, w("hook1", 3), 0.4)) * 40}px` }}>
          <div>
            <Label style={{ fontSize: 20 }}>Microsoft · transfer</Label>
            <Num size={64}>{money(amt)}</Num>
          </div>
          <div style={{ scale: String(pop(t, w("hook1", 8))) }}>
            <Pill dark>TO: A NON-PROFIT</Pill>
          </div>
        </div>
      </Photo>
      {t < 1.0 ? <Cursor left={x + 700} top={y + 600} o={1 - p(t, 0.7, 0.2)} /> : null}
      <Lines
        t={t}
        size={84}
        lines={[
          [["hook1", 0, "In", "s"], ["hook1", 1, "2019,", "s"], ["hook1", 2, "Microsoft"], ["hook1", 3, "gave"]],
          [["hook1", 4, "$1", "a"], ["hook1", 5, "billion…", "a"]],
          [["hook1", 6, "to", "i"], ["hook1", 7, "a", "i"], ["hook1", 8, "non-profit.", "ai"]],
        ]}
      />
    </>
  );
};

/* ---------------------------------------------------------------- 02 · the stake */
const Stake: React.FC<{ t: number }> = ({ t }) => {
  const a = w("hook2", 0), b = w("hook2", 8);
  const draw = p(t, a, b - a, INOUT);
  const v = Math.max(1, Math.round(1 + 134 * draw));
  return (
    <>
      <Card t={t} at={5.2}>
        <Head l="Microsoft's stake in OpenAI · value" r="2019 → 2025" />
        <Num size={110}>${v}B</Num>
        <div style={{ marginTop: 6, display: "inline-block", scale: String(pop(t, w("hook2", 8) + 0.2)) }}>
          <Pill dark>27% STAKE · OCT 2025</Pill>
        </div>
        <svg width={840} height={300} style={{ position: "absolute", left: 40, bottom: 40 }}>
          <defs>
            <clipPath id="cl2">
              <rect x={0} y={0} width={840 * draw} height={300} />
            </clipPath>
          </defs>
          <g clipPath="url(#cl2)">
            <path d="M0 290 C 220 286, 360 270, 480 210 S 700 50, 840 14 L 840 300 L 0 300 Z" fill="rgba(215,38,43,0.1)" />
            <path d="M0 290 C 220 286, 360 270, 480 210 S 700 50, 840 14" fill="none" stroke={B.accent} strokeWidth={6} strokeLinecap="round" />
          </g>
        </svg>
      </Card>
      <Lines
        t={t}
        size={84}
        lines={[
          [["hook2", 0, "Six", "s"], ["hook2", 1, "years", "s"], ["hook2", 2, "later,", "s"]],
          [["hook2", 3, "its"], ["hook2", 4, "stake"], ["hook2", 5, "was"], ["hook2", 6, "worth"]],
          [["hook2", 7, "about", "i"], ["hook2", 8, "$135", "ai"], ["hook2", 9, "billion.", "ai"]],
        ]}
      />
    </>
  );
};

/* ---------------------------------------------------------------- 03 · the name */
const Name: React.FC<{ t: number }> = ({ t }) => (
  <>
    <Card t={t} at={10.55}>
      <Head l="The non-profit" r="San Francisco" />
      <div style={{ position: "absolute", left: 0, right: 0, top: 150, display: "flex", justifyContent: "center", scale: String(pop(t, w("name", 3) - 0.05)), opacity: p(t, w("name", 3) - 0.05, 0.12) }}>
        <LogoTile src="logo-openai.png" size={460} />
      </div>
      <div style={{ position: "absolute", left: 40, bottom: 40, display: "flex", gap: 12 }}>
        {["NON-PROFIT", "FOUNDED 2015"].map((x, k) => (
          <div key={x} style={{ scale: String(pop(t, w("name", 3) + 0.15 + k * 0.07)) }}>
            <Pill dark={k === 0}>{x}</Pill>
          </div>
        ))}
      </div>
    </Card>
    <Lines
      t={t}
      size={96}
      lines={[
        [["name", 0, "That", "s"], ["name", 1, "non-profit", "s"]],
        [["name", 2, "was"], ["name", 3, "OpenAI.", "ai"]],
      ]}
    />
  </>
);

/* ---------------------------------------------------------------- 04 · the mission */
const Mission: React.FC<{ t: number }> = ({ t }) => {
  const mark = p(t, w("founded", 7), 0.6);
  return (
    <>
      <Photo src="devday.jpg" t={t} x={CARD.x} y={slideUp(t, 12.95)} w={CARD.w} h={660} pos="55% 40%" style={{ opacity: p(t, 12.95, 0.3) }}>
        <div style={{ position: "absolute", left: 24, top: 24, scale: String(pop(t, w("founded", 2))) }}>
          <Pill>2015 · THE MISSION</Pill>
        </div>
        <div style={{ position: "absolute", left: 24, right: 24, bottom: 24, padding: "26px 30px", borderRadius: 20, background: "#fff", boxShadow: "0 14px 30px rgba(0,0,0,0.2)", opacity: p(t, w("founded", 4), 0.3) }}>
          <Label style={{ fontSize: 20, marginBottom: 10 }}>OpenAI charter</Label>
          <div style={{ fontFamily: B.sans, fontWeight: 700, fontSize: 44, letterSpacing: -1.5, lineHeight: 1.15 }}>
            Build AI that{" "}
            <span style={{ backgroundImage: "linear-gradient(#F5C518,#F5C518)", backgroundRepeat: "no-repeat", backgroundSize: `${mark * 100}% 86%`, backgroundPosition: "0 70%", padding: "0 4px" }}>benefits all of humanity</span>
          </div>
        </div>
      </Photo>
      <Lines
        t={t}
        size={84}
        lines={[
          [["founded", 0, "Started", "s"], ["founded", 1, "in", "s"], ["founded", 2, "2015,", "a"]],
          [["founded", 3, "to"], ["founded", 4, "build"], ["founded", 5, "AI"], ["founded", 6, "that"]],
          [["founded", 7, "benefits", "i"], ["founded", 8, "all", "i"], ["founded", 9, "of", "i"], ["founded", 10, "humanity.", "ai"]],
        ]}
      />
    </>
  );
};

/* ---------------------------------------------------------------- 05 · compute and money */
const Compute: React.FC<{ t: number }> = ({ t }) => {
  const a = w("compute", 3), b = w("compute", 4) + 0.6;
  const fuel = interpolate(t, [w("compute", 7), w("compute", 9) + 0.4], [1, 0.08], { ...clamp, easing: Easing.in(Easing.quad) });
  const low = fuel < 0.3;
  return (
    <>
      <Card t={t} at={17.95}>
        <Head l="Compute · GPUs" r={low ? "FUNDS LOW" : "FUNDS"} rc={low ? B.accent : B.sub} />
        <div style={{ display: "grid", gridTemplateColumns: "repeat(6, 1fr)", gap: 16, width: 640 }}>
          {Array.from({ length: 24 }, (_, i) => {
            const on = t >= a + (i / 24) * (b - a);
            return <div key={i} style={{ aspectRatio: "1", borderRadius: 14, background: on ? "#2a2a28" : "#eeeee9", border: `3px solid ${on ? B.gold : "#e2e2dc"}`, boxShadow: on ? "0 0 14px rgba(217,178,107,0.6)" : "none" }} />;
          })}
        </div>
        <div style={{ position: "absolute", right: 50, top: 110, width: 90, height: 430, borderRadius: 18, border: "4px solid #d6d6d0", padding: 8, display: "flex", alignItems: "flex-end" }}>
          <div style={{ width: "100%", height: `${fuel * 100}%`, borderRadius: 10, background: low ? B.accent : fuel < 0.6 ? "#E0A030" : GREEN, opacity: low ? 0.6 + 0.4 * Math.sin(t * 9) : 1 }} />
        </div>
      </Card>
      <Lines
        t={t}
        size={80}
        lines={[
          [["compute", 0, "But", "s"], ["compute", 1, "AI", "s"], ["compute", 2, "needs", "s"]],
          [["compute", 3, "giant"], ["compute", 4, "computers…"]],
          [["compute", 5, "and", "s"], ["compute", 6, "giant", "s"], ["compute", 7, "computers", "s"]],
          [["compute", 8, "need", "i"], ["compute", 9, "money.", "ai"]],
        ]}
      />
    </>
  );
};

/* ---------------------------------------------------------------- 06 · cash + credits */
const Cash: React.FC<{ t: number }> = ({ t }) => {
  const row = (icon: React.ReactNode, name: string, at: number) => (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "30px 0", borderBottom: "2px solid #eeeee9", opacity: p(t, at - 0.2, 0.3) }}>
      <div style={{ display: "flex", alignItems: "center", gap: 22, fontFamily: B.sans, fontWeight: 600, fontSize: 44 }}>
        {icon}
        {name}
      </div>
      <div style={{ width: 70, height: 70, borderRadius: 35, background: GREEN, color: "#fff", fontSize: 40, display: "flex", alignItems: "center", justifyContent: "center", scale: String(pop(t, at)) }}>✓</div>
    </div>
  );
  return (
    <>
      <Card t={t} at={22.65}>
        <Head l="Microsoft → OpenAI" r="How it paid" />
        {row(<span style={{ fontSize: 60 }}>💵</span>, "Cash", w("cash", 4))}
        {row(<Img src={M("logo-azure.png")} style={{ width: 70, height: 70, objectFit: "contain" }} />, "Azure cloud credits", w("cash", 7))}
        <div style={{ marginTop: 40, display: "inline-block", scale: String(pop(t, w("cash", 9))) }}>
          <Pill dark>BOTH</Pill>
        </div>
      </Card>
      <Lines
        t={t}
        size={84}
        lines={[
          [["cash", 0, "So", "s"], ["cash", 1, "Microsoft"], ["cash", 2, "paid"]],
          [["cash", 3, "in"], ["cash", 4, "cash,", "a"], ["cash", 5, "and", "s"], ["cash", 6, "in", "s"]],
          [["cash", 7, "Azure", "ai"], ["cash", 8, "cloud", "i"], ["cash", 9, "credits.", "i"]],
        ]}
      />
    </>
  );
};

/* ---------------------------------------------------------------- 07 · ChatGPT */
const Chat: React.FC<{ t: number }> = ({ t }) => (
  <>
    <Photo src="ask-chatgpt.jpg" t={t} x={CARD.x} y={slideUp(t, 26.7)} w={CARD.w} h={660} pos="50% 50%" style={{ opacity: p(t, 26.7, 0.3) }}>
      <div style={{ position: "absolute", left: 24, top: 24, scale: String(pop(t, w("chatgpt", 2))) }}>
        <Pill>NOV 30, 2022</Pill>
      </div>
      <div style={{ position: "absolute", right: 24, bottom: 24, scale: String(pop(t, w("chatgpt", 9))) }}>
        <Pill style={{ background: B.accent, color: "#fff" }}>100M USERS · 2 MONTHS</Pill>
      </div>
    </Photo>
    <Lines
      t={t}
      size={80}
      lines={[
        [["chatgpt", 0, "Then", "s"], ["chatgpt", 1, "in", "s"], ["chatgpt", 2, "2022,", "s"], ["chatgpt", 3, "OpenAI", "s"]],
        [["chatgpt", 4, "launched"], ["chatgpt", 5, "ChatGPT…", "a"]],
        [["chatgpt", 6, "and", "i"], ["chatgpt", 7, "the", "i"], ["chatgpt", 8, "world", "i"]],
        [["chatgpt", 9, "changed", "i"], ["chatgpt", 10, "overnight.", "ai"]],
      ]}
    />
  </>
);

/* ---------------------------------------------------------------- 08 · all in */
const AllIn: React.FC<{ t: number }> = ({ t }) => {
  const amt = 1e10 * p(t, w("allin", 4), 0.6, Easing.out(Easing.cubic));
  const tap = w("allin", 7);
  const cx = interpolate(p(t, tap - 0.7, 0.6, INOUT), [0, 1], [860, 520]);
  const cy = interpolate(p(t, tap - 0.7, 0.6, INOUT), [0, 1], [1100, 860]);
  const sent = t >= tap + 0.08;
  return (
    <>
      <Card t={t} at={32.9}>
        <Head l="Microsoft · transfer" r="2023" />
        <div style={{ display: "flex", alignItems: "center", gap: 20, marginTop: 10 }}>
          <LogoTile src="logo-msft.png" size={150} />
          <div style={{ fontFamily: B.sans, fontSize: 40, color: B.sub }}>→</div>
          <LogoTile src="logo-openai.png" size={150} />
        </div>
        <div style={{ marginTop: 40 }}>
          <Num size={92}>{money(amt)}</Num>
        </div>
        <div style={{ position: "absolute", left: 40, right: 40, bottom: 40, height: 96, borderRadius: 48, background: sent ? GREEN : B.ink, color: "#fff", fontFamily: B.sans, fontWeight: 600, fontSize: 36, display: "flex", alignItems: "center", justifyContent: "center", scale: t >= tap && t < tap + 0.12 ? "0.96" : "1" }}>{sent ? "Sent ✓" : "Send"}</div>
      </Card>
      {t > tap - 0.75 && t < tap + 0.9 ? <Cursor left={cx} top={cy} /> : null}
      <Lines
        t={t}
        size={84}
        lines={[
          [["allin", 0, "Microsoft"], ["allin", 1, "went"], ["allin", 2, "all", "a"], ["allin", 3, "in.", "a"]],
          [["allin", 4, "$10", "ai"], ["allin", 5, "billion", "ai"], ["allin", 6, "more,", "i"]],
          [["allin", 7, "in", "s"], ["allin", 8, "2023.", "s"]],
        ]}
      />
    </>
  );
};

/* ---------------------------------------------------------------- 09 · the total */
const Total: React.FC<{ t: number }> = ({ t }) => {
  const rows: [string, string][] = [["2019", "$1B"], ["2021", "$2B"], ["2023", "$10B"]];
  const a = w("total", 0);
  return (
    <>
      <Card t={t} at={37.7}>
        <Head l="Microsoft → OpenAI · committed" r="2019–2023" />
        {rows.map(([y, v], k) => (
          <div key={y} style={{ display: "flex", justifyContent: "space-between", padding: "26px 0", borderBottom: "2px solid #eeeee9", fontFamily: B.sans, fontSize: 44, opacity: p(t, a + 0.1 + k * 0.25, 0.25) }}>
            <span style={{ color: B.sub }}>{y}</span>
            <span style={{ fontWeight: 600 }}>{v}</span>
          </div>
        ))}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", paddingTop: 30, opacity: p(t, w("total", 3) - 0.05, 0.2) }}>
          <span style={{ fontFamily: B.sans, fontWeight: 700, fontSize: 44, color: B.accent }}>Total</span>
          <span style={{ display: "inline-block", scale: String(pop(t, w("total", 3))) }}>
            <Num size={96} color={B.accent}>
              ≈ $13B
            </Num>
          </span>
        </div>
      </Card>
      <Lines
        t={t}
        size={96}
        lines={[
          [["total", 0, "In", "s"], ["total", 1, "total,", "s"], ["total", 2, "about", "s"]],
          [["total", 3, "$13", "ai"], ["total", 4, "billion.", "ai"]],
        ]}
      />
    </>
  );
};

/* ---------------------------------------------------------------- 10 · the crazy part (interrupt) */
const Crazy: React.FC<{ t: number }> = ({ t }) => (
  <Lines
    t={t}
    size={104}
    color="#ffffff"
    top={760}
    lines={[
      [["crazy", 0, "And", "s"], ["crazy", 1, "here's", "s"], ["crazy", 2, "the", "s"]],
      [["crazy", 3, "crazy", "ai"], ["crazy", 4, "part.", "i"]],
    ]}
  />
);

/* ---------------------------------------------------------------- 11 · fired */
const Fired: React.FC<{ t: number }> = ({ t }) => {
  const grey = p(t, w("fired", 6), 0.5);
  return (
    <>
      <Photo src="altman.jpg" t={t} x={CARD.x} y={slideUp(t, 42.4)} w={CARD.w} h={680} pos="50% 25%" style={{ opacity: p(t, 42.4, 0.3), filter: `grayscale(${grey})` }}>
        <div style={{ position: "absolute", left: 24, top: 24, scale: String(pop(t, w("fired", 1))) }}>
          <Pill>NOV 17, 2023</Pill>
        </div>
        <div style={{ position: "absolute", left: 24, right: 24, bottom: 24, padding: "22px 28px", borderRadius: 20, background: "#fff", boxShadow: "0 14px 30px rgba(0,0,0,0.2)", opacity: p(t, w("fired", 10), 0.3) }}>
          <div style={{ fontFamily: B.sans, fontWeight: 600, fontSize: 48, letterSpacing: -1.5 }}>Sam Altman</div>
          <Label>CEO, OpenAI</Label>
        </div>
      </Photo>
      <Stamp t={t} at={w("fired", 6)} text="FIRED" style={{ left: 640, top: 380 }} />
      <Lines
        t={t}
        size={76}
        lines={[
          [["fired", 0, "In", "s"], ["fired", 1, "November", "s"], ["fired", 2, "2023,", "s"]],
          [["fired", 3, "the"], ["fired", 4, "OpenAI"], ["fired", 5, "board"]],
          [["fired", 6, "fired", "a"], ["fired", 7, "its"], ["fired", 8, "own"], ["fired", 9, "CEO,"]],
          [["fired", 10, "Sam", "i"], ["fired", 11, "Altman.", "i"]],
        ]}
      />
    </>
  );
};

/* ---------------------------------------------------------------- 12 · the offer + staff letter */
const Offer: React.FC<{ t: number }> = ({ t }) => {
  const a = w("offer", 9), b = a + 1.6;
  const filled = Math.round(60 * 0.92 * p(t, a, b - a, INOUT)); // ~700 of ~770
  return (
    <>
      <Card t={t} at={48.55} h={680}>
        <div style={{ display: "flex", alignItems: "center", gap: 20, padding: "16px 20px", borderRadius: 20, background: "#f4f4f1", opacity: p(t, w("offer", 2), 0.3) }}>
          <LogoTile src="logo-msft.png" size={110} />
          <div>
            <Label style={{ fontSize: 20 }}>Microsoft · Nov 20, 2023</Label>
            <div style={{ fontFamily: B.sans, fontWeight: 600, fontSize: 38 }}>Sam Altman to join Microsoft</div>
          </div>
        </div>
        <Label style={{ marginTop: 30, color: B.ink }}>OpenAI staff letter</Label>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(15, 1fr)", gap: 8, marginTop: 18 }}>
          {Array.from({ length: 60 }, (_, i) => (
            <div key={i} style={{ aspectRatio: "1", borderRadius: 30, background: i < filled ? B.accent : "#e4e4de" }} />
          ))}
        </div>
        <div style={{ marginTop: 22, fontFamily: B.sans, fontWeight: 700, fontSize: 60, letterSpacing: -2, fontVariantNumeric: "tabular-nums" }}>
          {filled === 0 ? "—" : `${Math.round((filled / 55) * 700)}${filled >= 55 ? "+" : ""}`} <span style={{ fontWeight: 400, fontSize: 30, color: B.sub }}>of ~770 signed</span>
        </div>
      </Card>
      <Lines
        t={t}
        size={70}
        lines={[
          [["offer", 0, "Within", "s"], ["offer", 1, "days,", "s"], ["offer", 2, "Microsoft"], ["offer", 3, "said"]],
          [["offer", 4, "it"], ["offer", 5, "would"], ["offer", 6, "hire", "a"], ["offer", 7, "him…"]],
          [["offer", 8, "and", "s"], ["offer", 9, "hundreds"], ["offer", 10, "of"], ["offer", 11, "OpenAI"]],
          [["offer", 12, "employees", "i"], ["offer", 13, "threatened", "ai"], ["offer", 14, "to", "i"], ["offer", 15, "follow.", "i"]],
        ]}
      />
    </>
  );
};

/* ---------------------------------------------------------------- 13 · back in five days */
const Back: React.FC<{ t: number }> = ({ t }) => {
  const step = Math.floor(interpolate(t, [w("back", 0), w("back", 3)], [0, 5], clamp));
  return (
    <>
      <Card t={t} at={55.3}>
        <Head l="November 2023" r="OpenAI" />
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 40 }}>
          {[17, 18, 19, 20, 21, 22].map((d, i) => (
            <div key={d} style={{ width: 118, height: 118, borderRadius: 59, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: B.sans, fontWeight: 700, fontSize: 42, background: i === 0 ? B.accent : i === 5 && step === 5 ? GREEN : i <= step ? "#e9e2d2" : "#f2f2ee", color: i === 0 || (i === 5 && step === 5) ? "#fff" : B.ink }}>{d}</div>
          ))}
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 14 }}>
          <Label style={{ color: B.accent }}>Fired</Label>
          <Label style={{ color: GREEN, opacity: step === 5 ? 1 : 0 }}>Back</Label>
        </div>
        <div style={{ marginTop: 70 }}>
          <Num size={120}>{step === 0 ? "Day 1" : `${step} day${step > 1 ? "s" : ""}`}</Num>
        </div>
      </Card>
      <Stamp t={t} at={w("back", 4) + 0.1} text="BACK AS CEO" style={{ left: 520, top: 760, background: GREEN, boxShadow: "0 10px 24px rgba(0,196,106,0.35)" }} />
      <Lines
        t={t}
        size={96}
        lines={[
          [["back", 0, "Five", "s"], ["back", 1, "days", "s"], ["back", 2, "later,", "s"]],
          [["back", 3, "Altman"], ["back", 4, "was", "i"], ["back", 5, "back.", "ai"]],
        ]}
      />
    </>
  );
};

/* ---------------------------------------------------------------- 14 · partner -> competitor */
const Rival: React.FC<{ t: number }> = ({ t }) => {
  const strike = p(t, w("rival", 6), 0.3, INOUT);
  const c = pop(t, w("rival", 8));
  return (
    <>
      <Card t={t} at={57.8}>
        <Head l="Microsoft annual report · FY2024" r="10-K" />
        <div style={{ fontFamily: B.sans, fontSize: 38, color: B.sub, marginTop: 40 }}>OpenAI is listed as a…</div>
        <div style={{ position: "relative", display: "inline-block", marginTop: 30 }}>
          <Num size={110} color={strike > 0.5 ? "#b8b8b2" : B.ink}>
            partner
          </Num>
          <div style={{ position: "absolute", left: -10, top: "52%", height: 12, width: `${strike * 105}%`, background: B.accent, rotate: "-4deg", borderRadius: 6 }} />
        </div>
        <div style={{ scale: String(c), opacity: Math.min(1, c * 2), transformOrigin: "0 50%" }}>
          <Num size={120} color={B.accent}>
            competitor
          </Num>
        </div>
      </Card>
      <Lines
        t={t}
        size={78}
        lines={[
          [["rival", 0, "In", "s"], ["rival", 1, "2024,", "s"], ["rival", 2, "Microsoft"]],
          [["rival", 3, "officially"], ["rival", 4, "listed"], ["rival", 5, "OpenAI…"]],
          [["rival", 6, "as", "i"], ["rival", 7, "a", "i"], ["rival", 8, "competitor.", "ai"]],
        ]}
      />
    </>
  );
};

/* ---------------------------------------------------------------- 15 · restructure */
const Restructure: React.FC<{ t: number }> = ({ t }) => {
  const flip = p(t, w("restructure", 6), 0.35, INOUT);
  const donut = p(t, w("restructure", 13) - 0.2, 0.8, INOUT);
  const R = 120, C = 2 * Math.PI * R;
  return (
    <>
      <Card t={t} at={63.3}>
        <Head l="OpenAI · structure" r="Oct 2025" />
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <div style={{ padding: "18px 26px", borderRadius: 16, border: `3px solid ${flip > 0.5 ? "#d6d6d0" : B.ink}`, fontFamily: B.sans, fontWeight: 700, fontSize: 34, color: flip > 0.5 ? "#b8b8b2" : B.ink }}>NON-PROFIT</div>
          <div style={{ fontSize: 40, color: B.sub }}>→</div>
          <div style={{ padding: "18px 26px", borderRadius: 16, background: flip > 0.5 ? B.ink : "#f2f2ee", color: flip > 0.5 ? "#fff" : "#b8b8b2", fontFamily: B.sans, fontWeight: 700, fontSize: 34, scale: String(flip > 0.5 ? pop(t, w("restructure", 6) + 0.15) : 1) }}>FOR-PROFIT PBC</div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 40, marginTop: 60, opacity: p(t, w("restructure", 11) - 0.2, 0.3) }}>
          <svg width={300} height={300}>
            <circle cx={150} cy={150} r={R} fill="none" stroke="#eeeee9" strokeWidth={46} />
            <circle cx={150} cy={150} r={R} fill="none" stroke={B.accent} strokeWidth={46} strokeDasharray={`${C * 0.27 * donut} ${C}`} transform="rotate(-90 150 150)" />
          </svg>
          <div>
            <Num size={110}>{Math.round(27 * donut)}%</Num>
            <Label>Microsoft's stake</Label>
          </div>
        </div>
      </Card>
      <Lines
        t={t}
        size={74}
        lines={[
          [["restructure", 0, "And", "s"], ["restructure", 1, "in", "s"], ["restructure", 2, "2025,", "s"], ["restructure", 3, "OpenAI"], ["restructure", 4, "became"]],
          [["restructure", 5, "a"], ["restructure", 6, "for-profit", "a"], ["restructure", 7, "public"]],
          [["restructure", 8, "benefit"], ["restructure", 9, "company…"], ["restructure", 10, "and", "s"]],
          [["restructure", 11, "Microsoft", "i"], ["restructure", 12, "kept", "i"], ["restructure", 13, "27%.", "ai"]],
        ]}
      />
    </>
  );
};

/* ---------------------------------------------------------------- 16-17 · the question */
const Outro1: React.FC<{ t: number }> = ({ t }) => (
  <>
    <Photo src="nadella-altman.jpg" t={t} x={CARD.x} y={slideUp(t, 71.8)} w={CARD.w} h={680} pos="50% 30%" style={{ opacity: p(t, 71.8, 0.3) }}>
      <div style={{ position: "absolute", left: 24, top: 24, scale: String(pop(t, w("outro1", 5))) }}>
        <Pill dark>THE AI RACE</Pill>
      </div>
    </Photo>
    <Lines
      t={t}
      size={96}
      lines={[
        [["outro1", 0, "So", "s"], ["outro1", 1, "did", "s"], ["outro1", 2, "Microsoft"]],
        [["outro1", 3, "win", "ai"], ["outro1", 4, "the", "i"], ["outro1", 5, "AI", "i"], ["outro1", 6, "race?", "i"]],
      ]}
    />
  </>
);
const Outro2: React.FC<{ t: number }> = ({ t }) => {
  const s = 74.75;
  return (
    <>
      <div style={{ position: "absolute", left: CARD.x, top: slideUp(t, s), width: CARD.w, height: 640, borderRadius: 28, overflow: "hidden", display: "flex", boxShadow: "0 30px 70px rgba(20,20,20,0.18)", opacity: p(t, s, 0.3) }}>
        <div style={{ width: "50%", background: "#fff", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 20 }}>
          <LogoTile src="logo-msft.png" size={260} />
          <Label>The partner</Label>
        </div>
        <div style={{ width: "50%", background: "#141414", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 20 }}>
          <LogoTile src="logo-openai.png" size={260} />
          <Label style={{ color: "rgba(255,255,255,0.7)" }}>The rival?</Label>
        </div>
      </div>
      <div style={{ position: "absolute", left: 440, top: CARD.y + 220, width: 200, height: 200, borderRadius: 100, background: B.accent, color: "#fff", fontFamily: B.serif, fontStyle: "italic", fontSize: 150, lineHeight: 1, display: "flex", alignItems: "center", justifyContent: "center", scale: String(pop(t, w("outro2", 10), 9)), boxShadow: "0 18px 44px rgba(215,38,43,0.4)" }}>?</div>
      <div style={{ position: "absolute", left: CARD.x + 30, top: CARD.y + 560, scale: String(pop(t, w("outro2", 4))) }}>
        <Pill dark>$13B</Pill>
      </div>
      <Lines
        t={t}
        size={80}
        lines={[
          [["outro2", 0, "Or", "s"], ["outro2", 1, "did", "s"], ["outro2", 2, "it", "s"], ["outro2", 3, "pay"]],
          [["outro2", 4, "$13", "a"], ["outro2", 5, "billion…", "a"], ["outro2", 6, "to"], ["outro2", 7, "build"]],
          [["outro2", 8, "its", "i"], ["outro2", 9, "biggest", "i"], ["outro2", 10, "rival?", "ai"]],
        ]}
      />
    </>
  );
};

/* ---------------------------------------------------------------- the episode */
const SCENES: { id: string; C: React.FC<{ t: number }>; n: string; field: string }[] = [
  { id: "hook1", C: Hook, n: "01 · The bet", field: F.cream },
  { id: "hook2", C: Stake, n: "02 · The number", field: F.blue },
  { id: "name", C: Name, n: "03 · The non-profit", field: F.cream },
  { id: "founded", C: Mission, n: "03 · The non-profit", field: F.cream },
  { id: "compute", C: Compute, n: "04 · The problem", field: F.green },
  { id: "cash", C: Cash, n: "04 · The problem", field: F.green },
  { id: "chatgpt", C: Chat, n: "05 · The boom", field: F.yellow },
  { id: "allin", C: AllIn, n: "06 · All in", field: F.blue },
  { id: "total", C: Total, n: "06 · All in", field: F.blue },
  { id: "crazy", C: Crazy, n: "07 · The crazy part", field: F.ink },
  { id: "fired", C: Fired, n: "08 · Five days", field: F.rose },
  { id: "offer", C: Offer, n: "08 · Five days", field: F.rose },
  { id: "back", C: Back, n: "08 · Five days", field: F.rose },
  { id: "rival", C: Rival, n: "09 · The rival", field: F.blue },
  { id: "restructure", C: Restructure, n: "09 · The rival", field: F.yellow },
  { id: "outro1", C: Outro1, n: "10 · The question", field: F.cream },
  { id: "outro2", C: Outro2, n: "10 · The question", field: F.cream },
];
const FROM = SCENES.map((s, i) => (i === 0 ? 0 : LN[s.id].start - 0.15));

export const Ep4Collage: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  let i = 0;
  FROM.forEach((f, k) => {
    if (t >= f) i = k;
  });
  const S = SCENES[i];
  const prev = SCENES[Math.max(0, i - 1)];
  const next = FROM[i + 1];
  const wipe = i > 0 && prev.field !== S.field ? p(t, FROM[i], 0.4, INOUT) : 1;
  const ex = next !== undefined ? p(t, next - 0.22, 0.22, IN) : p(t, EP4C_SEC - 0.6, 0.6);
  const chapterStart = SCENES.findIndex((s) => s.n === S.n);
  const dark = S.field === F.ink;
  const crazyAt = LN.crazy.start;
  const sfx: [number, string, number][] = [
    [0.6, "tick", 0.16],
    [w("hook1", 4), "ding", 0.1],
    [w("hook1", 8), "tick", 0.14],
    [w("hook2", 8), "ding", 0.1],
    [w("name", 3), "tick", 0.16],
    [w("founded", 7), "tick", 0.1],
    [w("compute", 9), "alarm", 0.08],
    [w("cash", 4), "tick", 0.14],
    [w("cash", 7), "tick", 0.14],
    [w("chatgpt", 9), "tick", 0.12],
    [w("allin", 4), "ding", 0.1],
    [w("allin", 7), "click", 0.2],
    [w("total", 3), "thump", 0.3],
    [crazyAt - 0.15, "impact", 0.2],
    [w("fired", 6), "stamp", 0.24],
    [w("offer", 9), "tick", 0.1],
    [w("back", 4) + 0.1, "stamp", 0.2],
    [w("rival", 6), "stamp", 0.18],
    [w("rival", 8), "tick", 0.16],
    [w("restructure", 6), "click", 0.18],
    [w("restructure", 13), "ding", 0.1],
    [w("outro2", 10), "tick", 0.16],
    ...SCENES.slice(1).map((s, k): [number, string, number] | null => (SCENES[k].field !== s.field ? [FROM[k + 1] - 0.05, "whoosh", 0.06] : null)).filter((x): x is [number, string, number] => !!x),
  ];
  return (
    <AbsoluteFill style={{ background: prev.field }}>
      <AbsoluteFill style={{ background: S.field, clipPath: `inset(${(1 - wipe) * 100}% 0 0 0)` }} />
      <AbsoluteFill style={{ scale: String(1 + 0.01 * Math.sin(t * 0.35)), opacity: 1 - ex, translate: `0px ${(next !== undefined ? -50 : 0) * ex}px` }}>
        <S.C t={t} />
      </AbsoluteFill>
      <div style={{ position: "absolute", left: MX, right: MX, top: 220, display: "flex", justifyContent: "space-between", opacity: p(t, FROM[chapterStart], 0.3) * (next !== undefined ? 1 : 1 - ex) }}>
        <Label style={{ color: dark ? "rgba(255,255,255,0.6)" : B.sub }}>{S.n}</Label>
        <Label style={{ color: dark ? "rgba(255,255,255,0.6)" : B.sub }}>{`${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, "0")}`}</Label>
      </div>
      <Audio src={staticFile("microsoft-openai/vo.wav")} />
      <Audio
        src={staticFile("microsoft-openai/music.wav")}
        volume={(fr) => {
          const tt = fr / FPS;
          const duck = tt > crazyAt - 0.2 && tt < LN.fired.start ? 0.35 : 1;
          return 0.16 * duck * interpolate(tt, [T.duration, EP4C_SEC], [1, 0], clamp);
        }}
      />
      {sfx.map(([at, src, vol], k) => (
        <Sequence key={k} from={Math.max(0, Math.round(at * FPS))} durationInFrames={45}>
          <Audio src={staticFile(`sfx-earshot/${src}.wav`)} volume={vol} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
