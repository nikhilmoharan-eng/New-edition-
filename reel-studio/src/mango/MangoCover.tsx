import React from "react";
import { AbsoluteFill } from "remotion";
import { BEB, C, glassDark, SANS, WarmBG } from "../storykit/kit";
import { Person } from "../storykit/rig";
import { Hourglass, Mango, MangoTree, Pot, Sapling } from "./Garden";
import { Meadow } from "./MangoReel";

/*
 * Reel cover for "The cost of delay in SIP (Mali Chacha's mango tree)" (1080x1920), same frame as the other covers:
 * everything that matters sits inside the 4:5 grid crop (y 285–1635).
 * Numbers are the reel's worked example: ₹10,000 a month at 12% until 55 → ~₹3.5 crore from 25, ~₹1 crore from 35.
 */
const T = 2.2;
const Total: React.FC<{ label: string; n: string; col: string }> = ({ label, n, col }) => (
  <div style={{ textAlign: "center", width: 400 }}>
    <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 30, letterSpacing: "0.06em", color: C.white }}>{label}</div>
    <div style={{ fontFamily: BEB, fontSize: 122, lineHeight: 1.07, whiteSpace: "nowrap", color: col, textShadow: `0 0 30px ${col}88` }}>{n}</div>
  </div>
);

export const MangoCover: React.FC = () => (
  <AbsoluteFill style={{ background: "#F4F2EE", overflow: "hidden" }}>
    <WarmBG t={T} />
    {/* his tree has had ten more years */}
    <AbsoluteFill style={{ WebkitMaskImage: "linear-gradient(180deg, transparent 780px, #000 900px)", maskImage: "linear-gradient(180deg, transparent 780px, #000 900px)" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, filter: "blur(1.5px)" }}><Meadow sun={[900, 960]} /></svg>
    </AbsoluteFill>
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <g transform="translate(228,1590) scale(1.12)"><MangoTree g={1} t={T} id="cvT" /></g>
    </svg>
    {/* brand pill */}
    <div style={{ position: "absolute", top: 312, width: 1080, display: "flex", justifyContent: "center" }}>
      <div style={{ height: 64, padding: "0 30px", display: "flex", alignItems: "center", gap: 14, borderRadius: 999, background: "rgba(255,255,255,0.9)", border: "1px solid rgba(20,26,46,0.08)", boxShadow: "0 12px 30px rgba(80,60,20,0.16)", fontFamily: SANS, fontWeight: 800, fontSize: 28, letterSpacing: "0.08em", color: C.ink }}>
        <span style={{ width: 16, height: 16, borderRadius: 8, background: C.crimson, boxShadow: `0 0 14px ${C.crimson}` }} />
        @niks.finance · SIP
      </div>
    </div>
    {/* headline */}
    <div style={{ position: "absolute", top: 400, width: 1080, textAlign: "center", fontFamily: BEB, lineHeight: 0.92, whiteSpace: "nowrap" }}>
      <div style={{ color: C.ink, fontSize: 212 }}>10 YEARS LATE</div>
      <div style={{ color: C.crimson, fontSize: 192, marginTop: 4, textShadow: "0 10px 40px rgba(239,68,68,0.3)" }}>COSTS ~₹2.5 CR</div>
    </div>
    <Person who="nikhil" x={196} y={1700} s={1.2} id="cvN" t={T} shadow={false} act={() => ({ lookX: 0.35, lookY: 0, turn: 0.1, blink: 0, brow: 0.5, smile: 1, squint: 0.2, head: -2, R: { to: [138, -312], w: 1, hand: "open", hr: 180, hrW: 1, item: <g transform="translate(0,30) rotate(180) scale(1.5)"><Mango /></g> } })} />
    {/* Mali Chacha: the ten years are the point */}
    <Person who="mali" x={548} y={1700} s={1.2} id="cvM" t={T} shadow={false} act={() => ({ lookX: 0, lookY: 0, blink: 0, brow: 0.7, smile: 0.7, open: 0.25, head: -3, R: { to: [106, -478], w: 1, hand: "point", hr: 10, hrW: 1 } })} />
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      <g transform="translate(716,932) rotate(8) scale(1.12)" style={{ filter: "drop-shadow(0 14px 22px rgba(80,60,20,0.3))" }}><Hourglass id="cvH" t={T} u={0.7} /></g>
    </svg>
    <Person
      who="late"
      x={884}
      y={1700}
      s={1.2}
      id="cvR"
      t={T}
      shadow={false}
      act={() => ({
        lookX: -0.8, lookY: -0.25, blink: 0, smile: -0.6, open: 0.75, mouthW: 8, brow: 1.4, browTilt: 0.8, head: 4, lean: 3,
        L: { to: [-104, -316], w: 1, hand: "open", hr: 97, hrW: 1, item: <g transform="translate(16,0) rotate(-97)"><Pot id="cvP"><Sapling t={T} ph={1} dull={0.35} /></Pot></g> },
      })}
    />
    <div style={{ position: "absolute", left: 0, top: 1392, width: 1080, height: 528, background: "linear-gradient(180deg, #1F6148, #0C3325)", borderTop: "14px solid #8A5A34", boxSizing: "border-box" }} />
    {/* the damage */}
    <div style={{ position: "absolute", left: 70, top: 1378, width: 940, height: 242, boxSizing: "border-box", ...glassDark(40), background: "linear-gradient(150deg, #0B1230, #030614)", border: `2px solid ${C.crimson}`, boxShadow: "0 30px 70px rgba(3,6,20,0.45), 0 0 50px rgba(239,68,68,0.35)" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 14, marginTop: 20 }}>
        <Total label="START AT 25" n="~₹3.5 CR" col={C.emerald} />
        <div style={{ fontFamily: BEB, fontSize: 64, color: C.white }}>VS</div>
        <Total label="START AT 35" n="~₹1 CR" col={C.coral} />
      </div>
      <div style={{ textAlign: "center", fontFamily: SANS, fontWeight: 700, fontSize: 25, color: C.sub, marginTop: 4 }}>Example: ₹10,000/month SIP at 12% till age 55</div>
    </div>
    <div style={{ position: "absolute", top: 1652, width: 1080, textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: 46, color: C.ivory, letterSpacing: "-0.02em", textShadow: "0 3px 12px rgba(0,0,0,0.45)" }}>
      Paani double hota hai, <span style={{ color: "#FFD27A" }}>time nahi</span>
    </div>
  </AbsoluteFill>
);
