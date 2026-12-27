import React from "react";
import { AbsoluteFill } from "remotion";
import { BEB, C, glassDark, SANS, WarmBG } from "../storykit/kit";
import { Person } from "../storykit/rig";
import { Khata, KW, ShopBack } from "./Shop";

/*
 * Reel cover for "CIBIL score and the home loan (Kirana Uncle's red diary)" (1080x1920), same frame as the other covers:
 * everything that matters sits inside the 4:5 grid crop (y 285–1635).
 * Numbers are the reel's worked example: ₹50 lakh for 20 years → ₹54.14 lakh interest at 8.5%, ₹61.86 lakh at 9.5%.
 */
const T = 2.2;
const Rate: React.FC<{ label: string; n: string; col: string }> = ({ label, n, col }) => (
  <div style={{ textAlign: "center", width: 400 }}>
    <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 32, letterSpacing: "0.05em", color: C.white }}>{label}</div>
    <div style={{ fontFamily: BEB, fontSize: 122, lineHeight: 1.07, whiteSpace: "nowrap", color: col, textShadow: `0 0 30px ${col}88` }}>{n}</div>
  </div>
);
const DIARY = 1.38;

export const CibilCover: React.FC = () => (
  <AbsoluteFill style={{ background: "#F4F2EE", overflow: "hidden" }}>
    <WarmBG t={T} />
    <AbsoluteFill style={{ WebkitMaskImage: "linear-gradient(180deg, transparent 790px, #000 900px)", maskImage: "linear-gradient(180deg, transparent 790px, #000 900px)" }}>
      <div style={{ position: "absolute", inset: 0, transform: "translateY(214px)", filter: "blur(3px)" }}><ShopBack /></div>
    </AbsoluteFill>
    {/* brand pill */}
    <div style={{ position: "absolute", top: 312, width: 1080, display: "flex", justifyContent: "center" }}>
      <div style={{ height: 64, padding: "0 30px", display: "flex", alignItems: "center", gap: 14, borderRadius: 999, background: "rgba(255,255,255,0.9)", border: "1px solid rgba(20,26,46,0.08)", boxShadow: "0 12px 30px rgba(80,60,20,0.16)", fontFamily: SANS, fontWeight: 800, fontSize: 28, letterSpacing: "0.08em", color: C.ink }}>
        <span style={{ width: 16, height: 16, borderRadius: 8, background: C.crimson, boxShadow: `0 0 14px ${C.crimson}` }} />
        @niks.finance · HOME LOAN
      </div>
    </div>
    {/* headline */}
    <div style={{ position: "absolute", top: 398, width: 1080, textAlign: "center", fontFamily: BEB, lineHeight: 0.92, whiteSpace: "nowrap" }}>
      <div style={{ color: C.ink, fontSize: 236 }}>LOW CIBIL</div>
      <div style={{ color: C.crimson, fontSize: 180, marginTop: 0, textShadow: "0 10px 40px rgba(239,68,68,0.3)" }}>~₹8 LAKH EXTRA</div>
    </div>
    {/* pays on time: relaxed */}
    <Person who="nikhil" x={172} y={1700} s={1.2} id="cvN" t={T} shadow={false} act={() => ({ lookX: 0.3, lookY: 0, turn: 0.1, blink: 0, brow: 0.5, smile: 1, squint: 0.2, head: -2, R: { to: [116, -392], w: 1, hand: "thumb", hr: 0, hrW: 1 } })} />
    {/* pays late: just saw the number */}
    <Person who="late" x={874} y={1700} s={1.2} id="cvR" t={T} shadow={false} act={() => ({ lookX: -0.8, lookY: -0.1, blink: 0, smile: -0.6, open: 0.75, mouthW: 8, brow: 1.4, browTilt: 0.8, head: 4, lean: 3, R: { to: [76, -470], w: 1, hand: "open", hr: 196, hrW: 1 } })} />
    {/* Uncle and the red diary */}
    <Person
      who="kirana"
      x={452}
      y={1716}
      s={1.24}
      id="cvU"
      t={T}
      shadow={false}
      act={() => ({
        lookX: 0, lookY: 0, blink: 0, brow: 0.6, smile: 0.7, open: 0.2, head: -3,
        L: { to: [-94, -258], w: 1, hand: "open", hr: 10, hrW: 1 },
        R: { to: [184, -338], w: 1, plumb: true, hand: "fist", hr: 172, hrW: 1, item: <g transform={`rotate(-172) translate(${(-KW * DIARY) / 2 - 6},-14) scale(${DIARY}) rotate(4)`}><Khata id="cvK" open={0} swing={6} /></g> },
      })}
    />
    <div style={{ position: "absolute", left: 0, top: 1392, width: 1080, height: 528, background: "linear-gradient(180deg, #7A2A22, #3A0E0D)", borderTop: "14px solid #B9764A", boxSizing: "border-box" }} />
    {/* why it costs more */}
    <div style={{ position: "absolute", left: 70, top: 1378, width: 940, height: 242, boxSizing: "border-box", ...glassDark(40), background: "linear-gradient(150deg, #0B1230, #030614)", border: `2px solid ${C.crimson}`, boxShadow: "0 30px 70px rgba(3,6,20,0.45), 0 0 50px rgba(239,68,68,0.35)" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 14, marginTop: 20 }}>
        <Rate label="780+ SCORE" n="8.5% RATE" col={C.emerald} />
        <div style={{ fontFamily: BEB, fontSize: 64, color: C.white }}>VS</div>
        <Rate label="650 SCORE" n="9.5% RATE" col={C.coral} />
      </div>
      <div style={{ textAlign: "center", fontFamily: SANS, fontWeight: 700, fontSize: 25, color: C.sub, marginTop: 4 }}>Example: ₹50 lakh home loan for 20 years</div>
    </div>
    <div style={{ position: "absolute", top: 1652, width: 1080, textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: 46, color: C.ivory, letterSpacing: "-0.02em", textShadow: "0 3px 12px rgba(0,0,0,0.45)" }}>
      Bank ki bhi ek <span style={{ color: "#FFD27A" }}>laal diary hoti hai</span>
    </div>
  </AbsoluteFill>
);
