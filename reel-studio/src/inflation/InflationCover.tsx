import React from "react";
import { AbsoluteFill } from "remotion";
import { BEB, C, glassDark, Note, SANS, WarmBG } from "../storykit/kit";
import { Bhaiya, Nikhil } from "./Characters";
import { Counter, Samosa, StallBack } from "./InflationReel";

/*
 * Reel cover for "Inflation vs Savings (Samosa Stall)" (1080x1920).
 * Same frame as the No-Cost EMI cover: everything that matters sits inside the 4:5 grid crop (y 285–1635),
 * clear of the Instagram UI at the very top and bottom.
 */
const Pile: React.FC<{ rows: number[]; size: number }> = ({ rows, size }) => (
  <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
    {rows.map((n, r) => (
      <div key={r} style={{ display: "flex", marginTop: r ? -size * 0.2 : 0 }}>
        {Array.from({ length: n }).map((_, i) => (
          <Samosa key={i} size={size} style={{ marginLeft: i ? -size * 0.06 : 0 }} />
        ))}
      </div>
    ))}
  </div>
);
const Count: React.FC<{ n: string; label: string; col: string; rows: number[] }> = ({ n, label, col, rows }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
    <div style={{ textAlign: "center" }}>
      <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 28, letterSpacing: "0.1em", color: C.white }}>{label}</div>
      <div style={{ fontFamily: BEB, fontSize: 150, lineHeight: 0.95, color: col, textShadow: `0 0 30px ${col}88` }}>{n}</div>
    </div>
    <Pile rows={rows} size={54} />
  </div>
);

export const InflationCover: React.FC = () => (
  <AbsoluteFill style={{ background: "#F4F2EE", overflow: "hidden" }}>
    <WarmBG t={2.2} />
    {/* brand pill */}
    <div style={{ position: "absolute", top: 312, width: 1080, display: "flex", justifyContent: "center" }}>
      <div style={{ height: 64, padding: "0 30px", display: "flex", alignItems: "center", gap: 14, borderRadius: 999, background: "rgba(255,255,255,0.85)", border: "1px solid rgba(20,26,46,0.08)", boxShadow: "0 12px 30px rgba(80,60,20,0.16)", fontFamily: SANS, fontWeight: 800, fontSize: 28, letterSpacing: "0.08em", color: C.ink }}>
        <span style={{ width: 16, height: 16, borderRadius: 8, background: C.crimson, boxShadow: `0 0 14px ${C.crimson}` }} />
        @niks.finance · INFLATION
      </div>
    </div>
    {/* headline */}
    <div style={{ position: "absolute", top: 398, width: 1080, textAlign: "center", fontFamily: BEB, fontSize: 210, lineHeight: 0.9, whiteSpace: "nowrap" }}>
      <div style={{ color: C.ink }}>SAME ₹100</div>
      <div style={{ color: C.crimson, textShadow: "0 10px 40px rgba(239,68,68,0.3)" }}>HALF SAMOSAS</div>
    </div>
    {/* the stall */}
    <div style={{ position: "absolute", left: 0, top: 380, width: 1080, height: 1000 }}>
      <StallBack t={2.2} sign={false} bulbs={[540]} />
    </div>
    <Nikhil x={285} y={1640} s={1.3} id="cvN" pose={{ open: 0.75, mouthW: 10, smile: -0.4, brow: 1.4, browTilt: 0.3, lookX: 0.7, lookY: 0.6, head: 4, aF: { sh: -4, el: 6 }, aB: { sh: 10, el: -14 } }} />
    <Bhaiya x={800} y={1640} s={1.26} id="cvB" pose={{ smile: 0.9, squint: 0.35, brow: 0.5, lookX: -0.6, lookY: 0.2, head: -4, aB: { sh: 6, el: -8 }, aF: { sh: -6, el: 8 } }} />
    <Counter top={1350} />
    {/* the note, torn in half */}
    <div style={{ position: "absolute", left: 345, top: 1170, transform: "rotate(-6deg)", filter: "drop-shadow(0 20px 30px rgba(40,15,5,0.45))" }}>
      {/* solid backing copy: the dimmed half of Note is translucent */}
      <div style={{ position: "absolute", filter: "grayscale(1) brightness(0.62)" }}>
        <Note w={390} h={184} split={1} />
      </div>
      <Note w={390} h={184} split={1} dimRight={0.6} />
    </div>
    {/* 10 → 5 */}
    <div style={{ position: "absolute", left: 90, top: 1400, width: 900, height: 216, boxSizing: "border-box", ...glassDark(40), background: "linear-gradient(150deg, #0B1230, #030614)", border: `2px solid ${C.crimson}`, boxShadow: "0 30px 70px rgba(3,6,20,0.45), 0 0 50px rgba(239,68,68,0.35)", display: "flex", alignItems: "center", justifyContent: "center", gap: 34 }}>
      <Count n="10" label="PEHLE" col={C.gold} rows={[1, 2, 3, 4]} />
      <svg width={84} height={60} viewBox="0 0 84 60">
        <path d="M6,30 L72,30 M50,8 L74,30 L50,52" fill="none" stroke={C.white} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <Count n="5" label="AAJ" col={C.coral} rows={[2, 3]} />
    </div>
    {/* tagline on the counter */}
    <div style={{ position: "absolute", top: 1652, width: 1080, textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: 46, color: C.ivory, letterSpacing: "-0.02em", textShadow: "0 3px 12px rgba(0,0,0,0.45)" }}>
      Paisa safe hai, <span style={{ color: "#FFD27A" }}>value nahi</span>
    </div>
  </AbsoluteFill>
);
