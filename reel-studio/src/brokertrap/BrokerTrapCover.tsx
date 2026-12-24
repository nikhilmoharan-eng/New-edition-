import React from "react";
import { AbsoluteFill } from "remotion";
import { BEB, C, glassDark, SANS, WarmBG } from "../storykit/kit";
import { Person } from "../storykit/rig";
import { Briefcase, DoorArt } from "./BrokerTrapReel";

/*
 * Reel cover for "Direct vs Regular (Property Broker 1% Trap)" (1080x1920), same frame as the other covers:
 * everything that matters sits inside the 4:5 grid crop (y 285–1635).
 * Numbers: ₹10,000 a month, 20 years → 12 % direct ₹99.9 lakh, 11 % regular ₹87.4 lakh (gap ≈ ₹12.6 lakh).
 */
const Total: React.FC<{ label: string; n: string; col: string }> = ({ label, n, col }) => (
  <div style={{ textAlign: "center", width: 390 }}>
    <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 30, letterSpacing: "0.08em", color: C.white }}>{label}</div>
    <div style={{ fontFamily: BEB, fontSize: 110, lineHeight: 1.18, whiteSpace: "nowrap", color: col, textShadow: `0 0 30px ${col}88` }}>{n}</div>
  </div>
);

export const BrokerTrapCover: React.FC = () => (
  <AbsoluteFill style={{ background: "#F4F2EE", overflow: "hidden" }}>
    <WarmBG t={2.2} />
    {/* brand pill */}
    <div style={{ position: "absolute", top: 312, width: 1080, display: "flex", justifyContent: "center" }}>
      <div style={{ height: 64, padding: "0 30px", display: "flex", alignItems: "center", gap: 14, borderRadius: 999, background: "rgba(255,255,255,0.85)", border: "1px solid rgba(20,26,46,0.08)", boxShadow: "0 12px 30px rgba(80,60,20,0.16)", fontFamily: SANS, fontWeight: 800, fontSize: 28, letterSpacing: "0.08em", color: C.ink }}>
        <span style={{ width: 16, height: 16, borderRadius: 8, background: C.crimson, boxShadow: `0 0 14px ${C.crimson}` }} />
        @niks.finance · MUTUAL FUND TRAP
      </div>
    </div>
    {/* headline */}
    <div style={{ position: "absolute", top: 404, width: 1080, textAlign: "center", fontFamily: BEB, lineHeight: 0.92, whiteSpace: "nowrap" }}>
      <div style={{ color: C.ink, fontSize: 196 }}>1% COMMISSION</div>
      <div style={{ color: C.crimson, fontSize: 178, marginTop: 8, textShadow: "0 10px 40px rgba(239,68,68,0.3)" }}>COSTS ~₹13 LAKH</div>
    </div>
    {/* the house: wall, roof, open door with a lit hallway */}
    <div style={{ position: "absolute", left: 60, top: 826, width: 960, height: 1100, background: "linear-gradient(180deg, #FFF6E2, #E6CFA6)", border: "8px solid #8C5332", boxSizing: "border-box", boxShadow: "0 30px 60px rgba(60,40,20,0.28)" }} />
    <svg width={1080} height={60} style={{ position: "absolute", left: 0, top: 782 }}>
      <path d="M22,4 H1058 L1036,56 H44 Z" fill="#C46A42" stroke="#9A4C2A" strokeWidth={4} strokeLinejoin="round" />
    </svg>
    <div style={{ position: "absolute", left: 100, top: 872, width: 390, height: 800, boxSizing: "border-box", border: "22px solid #8F5532", borderBottom: 0, background: "radial-gradient(circle at 60% 30%, #FFF4CD, #F2C98A 55%, #C98C4C)", boxShadow: "0 0 50px rgba(255,205,110,0.6)" }} />
    <Person who="nikhil" x={316} y={1690} s={1.2} id="cvN" t={2.2} shadow={false} act={() => ({ lookX: 0.75, lookY: 0.1, turn: 0.2, blink: 0, brow: 1.4, browTilt: 0.4, open: 0.8, mouthW: 10, smile: -0.5, head: -4 })} />
    <div style={{ position: "absolute", left: 122, top: 894, width: 330, height: 700, perspective: 1100 }}>
      <div style={{ width: "100%", height: "100%", transformOrigin: "0 50%", transform: "rotateY(76deg)", filter: "brightness(0.78)" }}>
        <DoorArt />
      </div>
    </div>
    <Person
      who="broker"
      x={826}
      y={1690}
      s={1.22}
      id="cvB"
      t={2.2}
      shadow={false}
      act={() => ({ lookX: -0.75, lookY: 0, turn: -0.2, blink: 0, squint: 0.25, smile: 1, open: 0.45, brow: 0.8, head: 4, lean: -4, L: { to: [-172, -338], w: 1, hand: "open", hr: 96, hrW: 1 }, R: { hand: "fist", hrW: 1, hr: 0, item: <Briefcase /> } })}
    />
    {/* what he keeps asking for */}
    <div style={{ position: "absolute", left: 508, top: 1062, width: 180, height: 166, boxSizing: "border-box", borderRadius: 30, background: "linear-gradient(150deg, #F6504F, #C41F24)", border: "4px solid #FFC2BE", boxShadow: "0 18px 40px rgba(180,20,25,0.45)", textAlign: "center", color: "#fff", transform: "rotate(-5deg)" }}>
      <div style={{ fontFamily: BEB, fontSize: 108, lineHeight: "108px", marginTop: 6 }}>+1%</div>
      <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 25, letterSpacing: "0.04em", lineHeight: "30px" }}>HAR SAAL</div>
    </div>
    <div style={{ position: "absolute", left: 0, top: 1392, width: 1080, height: 528, background: "linear-gradient(180deg, #2A6275, #153B4A)", borderTop: "14px solid #8C5332", boxSizing: "border-box" }} />
    {/* the damage */}
    <div style={{ position: "absolute", left: 70, top: 1384, width: 940, height: 236, boxSizing: "border-box", ...glassDark(40), background: "linear-gradient(150deg, #0B1230, #030614)", border: `2px solid ${C.crimson}`, boxShadow: "0 30px 70px rgba(3,6,20,0.45), 0 0 50px rgba(239,68,68,0.35)" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 14, marginTop: 18 }}>
        <Total label="DIRECT" n="~₹1 CRORE" col={C.emerald} />
        <div style={{ fontFamily: BEB, fontSize: 64, color: C.white }}>VS</div>
        <Total label="REGULAR" n="~₹87 LAKH" col={C.coral} />
      </div>
      <div style={{ textAlign: "center", fontFamily: SANS, fontWeight: 700, fontSize: 25, color: C.sub, marginTop: 2 }}>Example: ₹10,000/month SIP, 20 years, 12% vs 11%</div>
    </div>
    <div style={{ position: "absolute", top: 1652, width: 1080, textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: 46, color: C.ivory, letterSpacing: "-0.02em", textShadow: "0 3px 12px rgba(0,0,0,0.45)" }}>
      Kaam ek baar, <span style={{ color: "#FFD27A" }}>commission har saal</span>
    </div>
  </AbsoluteFill>
);
