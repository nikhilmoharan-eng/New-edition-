import React from "react";
import { AbsoluteFill } from "remotion";
import { BEB, C, glassDark, SANS, WarmBG } from "../storykit/kit";
import { Person } from "../storykit/rig";
import { BAG_H, GateBack, GateFront, Lathi, LATHI_H, Ledger, Sack } from "./GuardUncleReel";

/*
 * Reel cover for "Term vs Money-Back (Security Guard Uncle)" (1080x1920), same frame as the other covers:
 * everything that matters sits inside the 4:5 grid crop (y 285–1635).
 * Numbers are the reel's worked example: ₹1 lakh a year → ₹10 lakh cover in the mixed policy, ₹1 crore with term + SIP.
 */
const T = 16.6; // the gate stands open in the reel at this moment
const Total: React.FC<{ label: string; n: string; col: string }> = ({ label, n, col }) => (
  <div style={{ textAlign: "center", width: 390 }}>
    <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 30, letterSpacing: "0.06em", color: C.white }}>{label}</div>
    <div style={{ fontFamily: BEB, fontSize: 118, lineHeight: 1.1, whiteSpace: "nowrap", color: col, textShadow: `0 0 30px ${col}88` }}>{n}</div>
  </div>
);

export const GuardUncleCover: React.FC = () => (
  <AbsoluteFill style={{ background: "#F4F2EE", overflow: "hidden" }}>
    <WarmBG t={2.2} />
    {/* the gate nobody is watching */}
    <AbsoluteFill style={{ WebkitMaskImage: "linear-gradient(180deg, transparent 745px, #000 850px)", maskImage: "linear-gradient(180deg, transparent 745px, #000 850px)" }}>
      <div style={{ position: "absolute", inset: 0, transformOrigin: "0 0", transform: "translate(-108px, 74px) scale(1.2)", filter: "blur(1.5px)" }}>
        <GateBack t={T} sun={false} />
        <GateFront t={T} />
      </div>
    </AbsoluteFill>
    {/* brand pill */}
    <div style={{ position: "absolute", top: 312, width: 1080, display: "flex", justifyContent: "center" }}>
      <div style={{ height: 64, padding: "0 30px", display: "flex", alignItems: "center", gap: 14, borderRadius: 999, background: "rgba(255,255,255,0.9)", border: "1px solid rgba(20,26,46,0.08)", boxShadow: "0 12px 30px rgba(80,60,20,0.16)", fontFamily: SANS, fontWeight: 800, fontSize: 28, letterSpacing: "0.08em", color: C.ink }}>
        <span style={{ width: 16, height: 16, borderRadius: 8, background: C.crimson, boxShadow: `0 0 14px ${C.crimson}` }} />
        @niks.finance · INSURANCE
      </div>
    </div>
    {/* headline */}
    <div style={{ position: "absolute", top: 400, width: 1080, textAlign: "center", fontFamily: BEB, lineHeight: 0.92, whiteSpace: "nowrap" }}>
      <div style={{ color: C.ink, fontSize: 216 }}>MONEY-BACK</div>
      <div style={{ color: C.crimson, fontSize: 206, marginTop: 4, textShadow: "0 10px 40px rgba(239,68,68,0.3)" }}>POLICY TRAP</div>
    </div>
    <Person who="nikhil" x={262} y={1700} s={1.2} id="cvN" t={2.2} shadow={false} act={() => ({ lookX: 0.8, lookY: 0, turn: 0.15, blink: 0, brow: 0.9, open: 0.6, smile: 1, head: 3, lean: 3, R: { to: [134, -346], w: 1, hand: "open", hr: -92, hrW: 1 } })} />
    {/* one man, two jobs */}
    <Person
      who="guard"
      x={778}
      y={1700}
      s={1.2}
      id="cvG"
      t={2.2}
      shadow={false}
      act={() => ({
        lookX: -0.75, lookY: -0.1, blink: 0, smile: -0.5, open: 0.7, mouthW: 8, brow: 1.4, browTilt: 0.8, head: 6, lean: 5, cap: 11,
        L: {
          to: [-158, -322], w: 1, hand: "open", hr: 97, hrW: 1,
          item: <g transform="rotate(-97)"><g transform="rotate(-6)"><Sack /><g transform={`translate(8,${-BAG_H - 32}) rotate(-11)`}><Ledger flap={0.6} /></g></g></g>,
        },
        R: { to: [114, -LATHI_H], w: 1, plumb: true, hand: "fist", hr: 7, hrW: 1, item: <Lathi /> },
      })}
    />
    <div style={{ position: "absolute", left: 0, top: 1392, width: 1080, height: 528, background: "linear-gradient(180deg, #1D3A63, #0D1C36)", borderTop: "14px solid #C9A57A", boxSizing: "border-box" }} />
    {/* the damage */}
    <div style={{ position: "absolute", left: 70, top: 1378, width: 940, height: 242, boxSizing: "border-box", ...glassDark(40), background: "linear-gradient(150deg, #0B1230, #030614)", border: `2px solid ${C.crimson}`, boxShadow: "0 30px 70px rgba(3,6,20,0.45), 0 0 50px rgba(239,68,68,0.35)" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 14, marginTop: 20 }}>
        <Total label="MONEY-BACK" n="₹10 LAKH" col={C.coral} />
        <div style={{ fontFamily: BEB, fontSize: 64, color: C.white }}>VS</div>
        <Total label="TERM + SIP" n="₹1 CRORE" col={C.emerald} />
      </div>
      <div style={{ textAlign: "center", fontFamily: SANS, fontWeight: 700, fontSize: 25, color: C.sub, marginTop: 4 }}>Life cover for the same ₹1 lakh a year (example)</div>
    </div>
    <div style={{ position: "absolute", top: 1652, width: 1080, textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: 46, color: C.ivory, letterSpacing: "-0.02em", textShadow: "0 3px 12px rgba(0,0,0,0.45)" }}>
      Pehra bhi do, <span style={{ color: "#FFD27A" }}>paisa bhi double karo?</span>
    </div>
  </AbsoluteFill>
);
