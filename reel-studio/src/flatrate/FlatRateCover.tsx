import React from "react";
import { AbsoluteFill } from "remotion";
import { BEB, C, glassDark, SANS, WarmBG } from "../storykit/kit";
import { Agreement, Person } from "./Cast";

/*
 * Reel cover for "Flat Rate vs Reducing Balance" (1080x1920), same frame as the other covers:
 * everything that matters sits inside the 4:5 grid crop (y 285–1635).
 * Numbers: ₹1,00,000, 10 %, 3 years → ₹16,162 reducing, ₹30,000 flat (≈ 17.9 % effective).
 */
const Total: React.FC<{ label: string; n: string; col: string }> = ({ label, n, col }) => (
  <div style={{ textAlign: "center", width: 380 }}>
    <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 30, letterSpacing: "0.08em", color: C.white }}>{label}</div>
    <div style={{ fontFamily: BEB, fontSize: 134, lineHeight: 0.98, color: col, textShadow: `0 0 30px ${col}88` }}>{n}</div>
  </div>
);

export const FlatRateCover: React.FC = () => (
  <AbsoluteFill style={{ background: "#F4F2EE", overflow: "hidden" }}>
    <WarmBG t={2.2} />
    {/* brand pill */}
    <div style={{ position: "absolute", top: 312, width: 1080, display: "flex", justifyContent: "center" }}>
      <div style={{ height: 64, padding: "0 30px", display: "flex", alignItems: "center", gap: 14, borderRadius: 999, background: "rgba(255,255,255,0.85)", border: "1px solid rgba(20,26,46,0.08)", boxShadow: "0 12px 30px rgba(80,60,20,0.16)", fontFamily: SANS, fontWeight: 800, fontSize: 28, letterSpacing: "0.08em", color: C.ink }}>
        <span style={{ width: 16, height: 16, borderRadius: 8, background: C.crimson, boxShadow: `0 0 14px ${C.crimson}` }} />
        @niks.finance · LOAN TRAP
      </div>
    </div>
    {/* headline */}
    <div style={{ position: "absolute", top: 398, width: 1080, textAlign: "center", fontFamily: BEB, fontSize: 208, lineHeight: 0.9, whiteSpace: "nowrap" }}>
      <div style={{ color: C.ink }}>10% FLAT LOAN</div>
      <div style={{ color: C.crimson, textShadow: "0 10px 40px rgba(239,68,68,0.3)" }}>COSTS ~18%</div>
    </div>
    {/* the building: roof, one floor of four rooms, ground floor */}
    <div style={{ position: "absolute", left: 60, top: 826, width: 960, height: 1100, background: "linear-gradient(180deg, #FFF3D8, #E6CB9E)", border: "8px solid #8C5332", boxSizing: "border-box", boxShadow: "0 30px 60px rgba(60,40,20,0.28)" }} />
    <svg width={1080} height={60} style={{ position: "absolute", left: 0, top: 782 }}>
      <path d="M22,4 H1058 L1036,56 H44 Z" fill="#C46A42" stroke="#9A4C2A" strokeWidth={4} strokeLinejoin="round" />
    </svg>
    {[0, 1, 2, 3].map((i) => {
      const on = i === 3;
      return (
        <div key={i} style={{ position: "absolute", left: 88 + i * 229, top: 854, width: 217, height: 122, boxSizing: "border-box", border: "7px solid #8C5332", background: on ? "radial-gradient(circle at 50% 30%, #FFF6D2, #FFD27A)" : "linear-gradient(180deg, #334155, #1E293B)", boxShadow: on ? "0 0 44px rgba(255,200,90,0.95)" : undefined, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: BEB, fontSize: 62, letterSpacing: "0.05em", color: on ? "#7A3E12" : "#AEBBD0" }}>
          {on ? "IN USE" : "EMPTY"}
        </div>
      );
    })}
    <Person who="nikhil" x={300} y={1690} s={1.24} id="cvN" t={2.2} shadow={false} a={{ lookX: 0.75, lookY: 0.15, turn: 0.2, blink: 0, brow: 1.4, browTilt: 0.4, open: 0.8, mouthW: 10, smile: -0.5, head: -4 }} />
    <Person
      who="uncle"
      x={800}
      y={1690}
      s={1.22}
      id="cvU"
      t={2.2}
      shadow={false}
      a={{ lookX: -0.7, lookY: 0, turn: -0.2, blink: 0, squint: 0.35, smile: 0.9, brow: 0.5, head: -4, L: { path: () => [-150, -322], hand: "fist", hr: -5, item: <g transform="scale(1.12)"><Agreement flex={0} /></g> }, R: { path: () => [2, -352], bend: -1, hand: "point", hr: -72 } }}
    />
    <div style={{ position: "absolute", left: 0, top: 1392, width: 1080, height: 528, background: "linear-gradient(180deg, #2A6275, #153B4A)", borderTop: "14px solid #8C5332", boxSizing: "border-box" }} />
    {/* the damage */}
    <div style={{ position: "absolute", left: 70, top: 1384, width: 940, height: 236, boxSizing: "border-box", ...glassDark(40), background: "linear-gradient(150deg, #0B1230, #030614)", border: `2px solid ${C.crimson}`, boxShadow: "0 30px 70px rgba(3,6,20,0.45), 0 0 50px rgba(239,68,68,0.35)" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 14, marginTop: 18 }}>
        <Total label="REDUCING" n="₹16,162" col={C.emerald} />
        <div style={{ fontFamily: BEB, fontSize: 64, color: C.white }}>VS</div>
        <Total label="FLAT" n="₹30,000" col={C.coral} />
      </div>
      <div style={{ textAlign: "center", fontFamily: SANS, fontWeight: 700, fontSize: 25, color: C.sub, marginTop: 2 }}>Interest on ₹1,00,000 at 10% for 3 years</div>
    </div>
    <div style={{ position: "absolute", top: 1652, width: 1080, textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: 46, color: C.ivory, letterSpacing: "-0.02em", textShadow: "0 3px 12px rgba(0,0,0,0.45)" }}>
      Kamre khaali, <span style={{ color: "#FFD27A" }}>kiraya poora</span>
    </div>
  </AbsoluteFill>
);
