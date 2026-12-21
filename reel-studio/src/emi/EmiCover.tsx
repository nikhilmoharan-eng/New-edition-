import React from "react";
import { AbsoluteFill } from "remotion";
import { BEB, C, EmiTag, glassDark, LightMesh, PhoneMock, SANS } from "./NoCostEmiReel";

/*
 * Reel cover for "No-Cost EMI ka asli sach" (1080x1920).
 * Everything that matters sits inside the 4:5 grid crop (y 285–1635) and clear of the
 * Instagram UI at the very top and bottom.
 */
export const EmiCover: React.FC = () => (
  <AbsoluteFill style={{ background: C.mist, overflow: "hidden" }}>
    <LightMesh t={2.2} />
    {/* brand pill */}
    <div style={{ position: "absolute", top: 320, width: 1080, display: "flex", justifyContent: "center" }}>
      <div style={{ height: 64, padding: "0 30px", display: "flex", alignItems: "center", gap: 14, borderRadius: 999, background: "rgba(255,255,255,0.8)", border: "1px solid rgba(10,18,48,0.08)", boxShadow: "0 12px 30px rgba(0,38,153,0.14)", fontFamily: SANS, fontWeight: 800, fontSize: 28, letterSpacing: "0.08em", color: C.ink }}>
        <span style={{ width: 16, height: 16, borderRadius: 8, background: C.coral, boxShadow: `0 0 14px ${C.coral}` }} />
        @niks.finance · MONEY MYTH
      </div>
    </div>
    {/* headline */}
    <div style={{ position: "absolute", top: 410, width: 1080, textAlign: "center", fontFamily: BEB, lineHeight: 0.9 }}>
      <div style={{ fontSize: 210, color: C.ink, letterSpacing: "0.005em" }}>NO-COST EMI</div>
      <div style={{ fontSize: 210, color: C.coral, textShadow: "0 10px 40px rgba(248,113,113,0.35)" }}>IS A MYTH</div>
    </div>
    {/* phone + tag + stamp */}
    <div style={{ position: "absolute", left: 380, top: 820, transform: "perspective(1200px) rotateY(18deg) rotateX(6deg) rotateZ(6deg)", filter: "blur(1.5px)", opacity: 0.95 }}>
      <PhoneMock w={320} h={660} />
    </div>
    <div style={{ position: "absolute", left: 220, top: 1010, perspective: 1200 }}>
      <EmiTag t={2.2} crack={0.55} />
    </div>
    <div style={{ position: "absolute", left: 790, top: 1265, transform: "translate(-50%,-50%) rotate(-12deg)", padding: "6px 30px", border: `9px solid ${C.coral}`, borderRadius: 22, fontFamily: BEB, fontSize: 128, lineHeight: 1, color: C.coral, letterSpacing: "0.04em", background: "rgba(255,255,255,0.94)", boxShadow: "0 24px 60px rgba(248,113,113,0.45)" }}>FAKE</div>
    {/* the hidden cost */}
    <div style={{ position: "absolute", left: 140, top: 1395, width: 800, height: 200, ...glassDark(40), background: "linear-gradient(150deg, #0B1230, #030614)", border: `2px solid ${C.coral}`, boxShadow: "0 30px 70px rgba(3,6,20,0.35), 0 0 50px rgba(248,113,113,0.35)", display: "flex", alignItems: "center", justifyContent: "center", gap: 28 }}>
      <div style={{ fontFamily: BEB, fontSize: 140, lineHeight: 1, color: C.coral, textShadow: `0 0 30px ${C.coral}88` }}>₹4,712</div>
      <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 40, lineHeight: 1.05, color: C.white, letterSpacing: "-0.02em" }}>
        HIDDEN
        <br />
        <span style={{ color: C.gold }}>EXTRA COST</span>
      </div>
    </div>
    <div style={{ position: "absolute", top: 1650, width: 1080, textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: 44, color: C.ink, letterSpacing: "-0.02em" }}>
      0% EMI ka <span style={{ color: C.blue }}>asli sach</span>
    </div>
  </AbsoluteFill>
);
