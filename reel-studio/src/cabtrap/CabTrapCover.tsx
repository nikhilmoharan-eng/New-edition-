import React from "react";
import { AbsoluteFill } from "remotion";
import { BEB, C, glassDark, SANS, WarmBG } from "../storykit/kit";
import { Person } from "../storykit/rig";
import { CabSide, ITPark, lanyard } from "./Cab";
import { atWheel } from "./CabTrapReel";

/*
 * Reel cover for "Corporate health insurance trap (office cab Bhaiya)" (1080x1920), same frame as the other covers:
 * everything that matters sits inside the 4:5 grid crop (y 285–1635).
 * ₹5 lakh is the reel's example cover, labelled as an example.
 */
const T = 2.2;
const CAB = { x: 640, y: 1612, s: 1.5 };
const Side: React.FC<{ label: string; n: string; col: string }> = ({ label, n, col }) => (
  <div style={{ textAlign: "center", width: 400 }}>
    <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 32, letterSpacing: "0.05em", color: C.white }}>{label}</div>
    <div style={{ fontFamily: BEB, fontSize: 122, lineHeight: 1.07, whiteSpace: "nowrap", color: col, textShadow: `0 0 30px ${col}88` }}>{n}</div>
  </div>
);

export const CabTrapCover: React.FC = () => (
  <AbsoluteFill style={{ background: "#F4F2EE", overflow: "hidden" }}>
    <WarmBG t={T} />
    <AbsoluteFill style={{ WebkitMaskImage: "linear-gradient(180deg, transparent 780px, #000 920px)", maskImage: "linear-gradient(180deg, transparent 780px, #000 920px)" }}>
      <div style={{ position: "absolute", inset: 0, transform: "translateY(230px)", filter: "blur(3px)" }}><ITPark t={T} cam={0} /></div>
    </AbsoluteFill>
    {/* road */}
    <div style={{ position: "absolute", left: 0, top: 1560, width: 1080, height: 360, background: "linear-gradient(180deg, #34415A, #0B1222 75%)", borderTop: "14px solid #A9B4C6", boxSizing: "border-box" }} />
    {/* brand pill */}
    <div style={{ position: "absolute", top: 312, width: 1080, display: "flex", justifyContent: "center" }}>
      <div style={{ height: 64, padding: "0 30px", display: "flex", alignItems: "center", gap: 14, borderRadius: 999, background: "rgba(255,255,255,0.9)", border: "1px solid rgba(20,26,46,0.08)", boxShadow: "0 12px 30px rgba(80,60,20,0.16)", fontFamily: SANS, fontWeight: 800, fontSize: 28, letterSpacing: "0.08em", color: C.ink }}>
        <span style={{ width: 16, height: 16, borderRadius: 8, background: C.crimson, boxShadow: `0 0 14px ${C.crimson}` }} />
        @niks.finance · HEALTH INSURANCE
      </div>
    </div>
    {/* headline */}
    <div style={{ position: "absolute", top: 398, width: 1080, textAlign: "center", fontFamily: BEB, lineHeight: 0.92, whiteSpace: "nowrap" }}>
      <div style={{ color: C.ink, fontSize: 222 }}>JOB GONE?</div>
      <div style={{ color: C.crimson, fontSize: 208, textShadow: "0 10px 40px rgba(239,68,68,0.3)" }}>COVER GONE!</div>
    </div>
    {/* Bhaiya at the wheel of the company cab */}
    <CabSide
      x={CAB.x} y={CAB.y} s={CAB.s} id="cvC" sheen={-1} sticker={false}
      driver={atWheel(T, "cvB", () => ({ lookX: -0.7, lookY: 0.05, blink: 0, smile: 0.9, squint: 0.15, brow: 0.8, open: 0.2, lean: -4, head: -4, R: { to: [98, -446], w: 1, hand: "point", hr: 6, hrW: 1 }, L: { to: [-74, -262], w: 1 } }), -0.4)}
    />
    <div style={{ position: "absolute", left: 640, top: 1268, width: 340, height: 100, borderRadius: 16, background: "linear-gradient(180deg, #2F6BFF, #1B3FBF)", border: "4px solid #16308F", boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: BEB, fontSize: 68, lineHeight: 1, paddingTop: 8, letterSpacing: "0.03em", color: "#fff" }}>COMPANY CAB</div>
    {/* the employee has just understood */}
    <AbsoluteFill style={{ clipPath: "inset(0 0 420px 0)" }}>
    <Person
      who="nikhil" x={236} y={1716} s={1.27} id="cvN" t={T} shadow={false} front={lanyard}
      act={() => ({ lookX: 0.7, lookY: 0.1, blink: 0, smile: -0.5, open: 0.75, mouthW: 9, brow: 1.3, browTilt: 0.7, head: -4, lean: -3, R: { to: [66, -500], w: 1, hand: "open" }, L: { to: [-66, -500], w: 1, hand: "open" } })}
    />
    </AbsoluteFill>
    {/* what happens to the cover */}
    <div style={{ position: "absolute", left: 70, top: 1392, width: 940, height: 236, boxSizing: "border-box", ...glassDark(40), background: "linear-gradient(150deg, #0B1230, #030614)", border: `2px solid ${C.crimson}`, boxShadow: "0 30px 70px rgba(3,6,20,0.45), 0 0 50px rgba(239,68,68,0.35)" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 14, marginTop: 18 }}>
        <Side label="WITH THE JOB" n="₹5 LAKH" col={C.emerald} />
        <svg width={84} height={60} viewBox="0 0 84 60"><path d="M4,30 H70 M48,8 L72,30 L48,52" fill="none" stroke={C.white} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" /></svg>
        <Side label="AFTER LAYOFF" n="₹0" col={C.coral} />
      </div>
      <div style={{ textAlign: "center", fontFamily: SANS, fontWeight: 700, fontSize: 25, color: C.sub, marginTop: 2 }}>Example: office group health cover</div>
    </div>
    <div style={{ position: "absolute", top: 1662, width: 1080, textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: 46, color: C.ivory, letterSpacing: "-0.02em", textShadow: "0 3px 12px rgba(0,0,0,0.45)" }}>
      Ye cab aapki nahi, <span style={{ color: "#FFD27A" }}>naukri ki hai!</span>
    </div>
  </AbsoluteFill>
);
