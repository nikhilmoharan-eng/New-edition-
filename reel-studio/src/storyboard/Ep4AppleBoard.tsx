import React from "react";
import { AbsoluteFill, Img, useCurrentFrame } from "remotion";
import { A, Blue, Canvas, Card, Cursor, Glass, Head, Icon, M, SHADOW, Sky, Tap } from "./AppleBoard";

/*
 * Storyboard (stills): Episode 4 "Microsoft's $13B Bet" (Hindi voice), rebuilt in the
 * apple-ui-motion-reels style, 1080x1920. One frame per voice-over line (17 lines, 1:40).
 */
const Row: React.FC<{ l: React.ReactNode; r: React.ReactNode; strong?: boolean }> = ({ l, r, strong }) => (
  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "26px 0", borderBottom: "1px solid #EEEDF3", fontFamily: A.sans, fontSize: 36, fontWeight: strong ? 600 : 400, color: A.ink }}>
    <span style={{ display: "flex", alignItems: "center", gap: 18 }}>{l}</span>
    <span>{r}</span>
  </div>
);
const Pill: React.FC<{ children: React.ReactNode; blue?: boolean; style?: React.CSSProperties }> = ({ children, blue, style }) => (
  <span style={{ fontFamily: A.sans, fontSize: 28, padding: "10px 22px", borderRadius: 30, background: blue ? A.blue : "#F2F1F6", color: blue ? "#fff" : A.ink, ...style }}>{children}</span>
);
const Banner: React.FC<{ icon: string; app: string; text: string; top: number; style?: React.CSSProperties }> = ({ icon, app, text, top, style }) => (
  <Glass style={{ left: 80, right: 80, top, padding: "24px 28px", fontSize: 30, ...style }}>
    <Icon src={icon} size={84} />
    <div style={{ flex: 1 }}>
      <div style={{ display: "flex", justifyContent: "space-between" }}>
        <span style={{ fontWeight: 600 }}>{app}</span>
        <span style={{ color: A.sub, fontSize: 24 }}>now</span>
      </div>
      <div style={{ color: A.ink }}>{text}</div>
    </div>
  </Glass>
);

/* 1 · 0:00 hook */
const F1 = () => (
  <Sky>
    <AbsoluteFill style={{ scale: "1.1", rotate: "-3deg" }}>
      <Glass style={{ left: 170, top: 430, fontSize: 46, padding: "26px 38px" }}>📅 2019</Glass>
      <Card style={{ left: 170, top: 600, width: 740, height: 430, padding: 48 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <Icon src="logo-msft.png" size={90} />
          <div style={{ fontFamily: A.sans, fontSize: 30, color: A.sub }}>Microsoft · Transfer</div>
        </div>
        <div style={{ fontFamily: A.sans, fontWeight: 600, fontSize: 92, letterSpacing: -3, marginTop: 50 }}>$1,000,000,000</div>
        <div style={{ marginTop: 30 }}>
          <Pill>To: a non-profit</Pill>
        </div>
      </Card>
    </AbsoluteFill>
    <Head top={1180}>
      2019 mein, Microsoft ne <Blue>$1 billion</Blue> diye…
    </Head>
  </Sky>
);
/* 2 · 0:07 the stake grows */
const F2 = () => (
  <Canvas>
    <Card style={{ left: 90, right: 90, top: 330, height: 760, padding: 56 }}>
      <div style={{ fontFamily: A.sans, fontSize: 30, color: A.sub }}>Microsoft's stake · value</div>
      <div style={{ fontFamily: A.sans, fontWeight: 600, fontSize: 104, letterSpacing: -4, marginTop: 20 }}>$135B</div>
      <Pill blue style={{ position: "relative", top: 10 }}>27% stake · Oct 2025</Pill>
      <svg width={790} height={330} style={{ position: "absolute", left: 56, bottom: 50 }}>
        <defs>
          <linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={A.blue} stopOpacity="0.28" />
            <stop offset="1" stopColor={A.blue} stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d="M0 320 C 200 315, 330 300, 450 240 S 650 60, 790 20 L 790 330 L 0 330 Z" fill="url(#g)" />
        <path d="M0 320 C 200 315, 330 300, 450 240 S 650 60, 790 20" fill="none" stroke={A.blue} strokeWidth={6} strokeLinecap="round" />
        <circle cx={790} cy={20} r={12} fill={A.blue} />
      </svg>
    </Card>
    <Head top={1180}>
      Chhe saal baad… kareeb <Blue>$135 billion!</Blue>
    </Head>
  </Canvas>
);
/* 3 · 0:16 the reveal */
const F3 = () => (
  <Canvas>
    <div style={{ position: "absolute", left: 140, top: 340, width: 800, height: 800, borderRadius: 400, background: "radial-gradient(circle, #fff 0%, #EFEDF4 70%)" }} />
    <Icon src="logo-openai.png" size={460} x={310} y={510} />
    <Head top={1180}>
      Woh non-profit tha… <Blue>OpenAI.</Blue>
    </Head>
  </Canvas>
);
/* 4 · 0:19 the mission (emotional) */
const F4 = () => (
  <Sky>
    <Glass style={{ left: 130, top: 380, fontSize: 40, fontWeight: 600 }}>2015</Glass>
    <Card style={{ left: 130, right: 130, top: 500, height: 520, padding: 56 }}>
      <div style={{ fontFamily: A.sans, fontSize: 30, color: A.sub }}>Mission</div>
      <div style={{ fontFamily: A.sans, fontWeight: 600, fontSize: 64, letterSpacing: -2, lineHeight: 1.12, marginTop: 24 }}>
        AI that benefits all of <Blue>humanity</Blue>
        <span style={{ display: "inline-block", width: 5, height: 58, background: A.blue, marginLeft: 6, verticalAlign: "-0.1em", borderRadius: 3 }} />
      </div>
    </Card>
    <Head top={1180}>
      jo poori <Blue>insaaniyat</Blue> ke kaam aaye.
    </Head>
  </Sky>
);
/* 5 · 0:25 compute needs money */
const F5 = () => (
  <Canvas>
    <Card style={{ left: 90, right: 90, top: 330, height: 620, padding: 50 }}>
      <div style={{ fontFamily: A.sans, fontSize: 30, color: A.sub }}>Compute · GPUs</div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(6, 1fr)", gap: 18, marginTop: 36 }}>
        {Array.from({ length: 24 }, (_, i) => (
          <div key={i} style={{ aspectRatio: "1", borderRadius: 22, background: i < 17 ? "#E8F1FF" : "#F4F3F8", border: `2px solid ${i < 17 ? "#B9D6FF" : "#ECEBF1"}` }} />
        ))}
      </div>
    </Card>
    <Banner icon="logo-openai.png" app="OpenAI · compute bill" text="Funds running low" top={990} />
    <Head top={1240} size={84}>
      bade computeron ko chahiye <Blue>paisa.</Blue>
    </Head>
  </Canvas>
);
/* 6 · 0:32 cash and Azure credits */
const F6 = () => (
  <Canvas>
    <Card style={{ left: 90, right: 90, top: 380, height: 600, padding: "40px 56px" }}>
      <div style={{ fontFamily: A.sans, fontSize: 30, color: A.sub, marginBottom: 10 }}>Microsoft → OpenAI</div>
      <Row l={<><span style={{ fontSize: 44 }}>💵</span> Cash</>} r="✓" />
      <Row l={<><Icon src="logo-azure.png" size={64} /> Azure cloud credits</>} r="✓" />
      <div style={{ marginTop: 40 }}>
        <Pill blue>Both</Pill>
      </div>
    </Card>
    <Head top={1180}>
      cash mein bhi, aur <Blue>Azure</Blue> credits mein bhi.
    </Head>
  </Canvas>
);
/* 7 · 0:38 ChatGPT */
const F7 = () => (
  <Canvas>
    <Card style={{ left: 120, right: 120, top: 300, height: 700, padding: 44 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
        <Icon src="logo-openai.png" size={70} />
        <div style={{ fontFamily: A.sans, fontWeight: 600, fontSize: 34 }}>ChatGPT</div>
      </div>
      <div style={{ marginTop: 50, display: "flex", flexDirection: "column", gap: 22 }}>
        <div style={{ alignSelf: "flex-end", background: A.blue, color: "#fff", fontFamily: A.sans, fontSize: 34, padding: "18px 26px", borderRadius: 30 }}>Hello!</div>
        <div style={{ alignSelf: "flex-start", background: "#F2F1F6", fontFamily: A.sans, fontSize: 34, padding: "18px 26px", borderRadius: 30, maxWidth: 560 }}>Hi! How can I help you today?</div>
      </div>
    </Card>
    <Glass style={{ left: 520, top: 900, fontSize: 32, fontWeight: 600 }}>100M users · 2 months</Glass>
    <Head top={1180}>
      duniya <Blue>raaton-raat</Blue> badal gayi.
    </Head>
  </Canvas>
);
/* 8 · 0:45 all in */
const F8 = () => (
  <Canvas>
    <Card style={{ left: 90, right: 90, top: 380, height: 640, padding: 56 }}>
      <div style={{ fontFamily: A.sans, fontSize: 30, color: A.sub }}>Microsoft · Transfer · 2023</div>
      <div style={{ fontFamily: A.sans, fontWeight: 600, fontSize: 100, letterSpacing: -4, marginTop: 80 }}>$10,000,000,000</div>
      <div style={{ position: "absolute", left: 56, right: 56, bottom: 56, height: 100, borderRadius: 50, background: A.blue, color: "#fff", fontFamily: A.sans, fontWeight: 600, fontSize: 36, display: "flex", alignItems: "center", justifyContent: "center" }}>Send</div>
    </Card>
    <Tap x={540} y={970} />
    <Cursor x={560} y={960} />
    <Head top={1180}>
      2023 mein, <Blue>$10 billion</Blue> aur.
    </Head>
  </Canvas>
);
/* 9 · 0:51 the total */
const F9 = () => (
  <Canvas>
    <Card style={{ left: 120, right: 120, top: 400, height: 600, padding: "40px 56px" }}>
      <Row l="2019" r="$1B" />
      <Row l="2021" r="$2B" />
      <Row l="2023" r="$10B" />
      <Row l={<span style={{ color: A.blue }}>Total</span>} r={<span style={{ color: A.blue, fontSize: 64 }}>≈ $13B</span>} strong />
    </Card>
    <Head top={1180}>
      Kul milakar… kareeb <Blue>$13 billion.</Blue>
    </Head>
  </Canvas>
);
/* 10 · 0:54 the turn (least motion, least sound) */
const F10 = () => (
  <Canvas>
    <Head top={760} size={104}>
      Aur ab aati hai… sabse <Blue>paagalpan</Blue> waali baat.
    </Head>
  </Canvas>
);
/* 11 · 0:58 fired */
const F11 = () => (
  <Canvas>
    <Banner icon="logo-openai.png" app="OpenAI" text="Board removes Sam Altman as CEO" top={260} />
    <Card style={{ left: 170, top: 460, width: 740, height: 620, rotate: "-1.5deg", filter: "grayscale(1)" }}>
      <Img src={M("altman.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 25%" }} />
    </Card>
    <Glass style={{ left: 640, top: 1000, fontSize: 32 }}>Nov 17, 2023</Glass>
    <Head top={1200}>
      apne hi CEO, Sam Altman ko <Blue>nikaal</Blue> diya.
    </Head>
  </Canvas>
);
/* 12 · 1:05 Microsoft offers; staff threaten to follow */
const F12 = () => (
  <Canvas>
    <Banner icon="logo-msft.png" app="Microsoft" text="Sam Altman to join Microsoft" top={260} />
    <Card style={{ left: 90, right: 90, top: 460, height: 560, padding: 44 }}>
      <div style={{ fontFamily: A.sans, fontSize: 30, color: A.sub }}>OpenAI staff letter</div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(12, 1fr)", gap: 10, marginTop: 30 }}>
        {Array.from({ length: 60 }, (_, i) => (
          <div key={i} style={{ aspectRatio: "1", borderRadius: 30, background: i < 55 ? A.blue : "#E4E3EA", opacity: i < 55 ? 0.85 : 1 }} />
        ))}
      </div>
      <div style={{ fontFamily: A.sans, fontWeight: 600, fontSize: 64, letterSpacing: -2, marginTop: 34 }}>
        700+ <span style={{ fontWeight: 400, fontSize: 34, color: A.sub }}>of ~770 signed</span>
      </div>
    </Card>
    <Head top={1180}>
      saikdon karmchaari uske <Blue>peeche</Blue> jaane ko taiyaar.
    </Head>
  </Canvas>
);
/* 13 · 1:13 back in five days */
const F13 = () => (
  <Canvas>
    <Card style={{ left: 120, right: 120, top: 400, height: 460, padding: 44 }}>
      <div style={{ fontFamily: A.sans, fontSize: 30, color: A.sub }}>November 2023</div>
      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 50 }}>
        {[17, 18, 19, 20, 21, 22].map((d) => (
          <div key={d} style={{ width: 104, height: 104, borderRadius: 52, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: A.sans, fontWeight: 600, fontSize: 38, background: d === 17 ? "#FFE5E3" : d === 22 ? A.blue : "#F2F1F6", color: d === 17 ? "#FF3B30" : d === 22 ? "#fff" : A.ink }}>{d}</div>
        ))}
      </div>
      <div style={{ fontFamily: A.sans, fontWeight: 600, fontSize: 56, letterSpacing: -2, marginTop: 50 }}>5 days</div>
    </Card>
    <Banner icon="logo-openai.png" app="OpenAI" text="Sam Altman returns as CEO" top={900} />
    <Head top={1180}>
      Paanch din baad… Altman <Blue>wapas</Blue> aa gaya.
    </Head>
  </Canvas>
);
/* 14 · 1:16 partner -> competitor (word swap) */
const F14 = () => (
  <Canvas>
    <Card style={{ left: 90, right: 90, top: 400, height: 560, padding: 56 }}>
      <div style={{ fontFamily: A.sans, fontSize: 30, color: A.sub }}>Microsoft annual report · 2024</div>
      <div style={{ fontFamily: A.sans, fontSize: 40, marginTop: 50, color: A.sub }}>OpenAI is listed as a</div>
      <div style={{ fontFamily: A.sans, fontWeight: 600, fontSize: 104, letterSpacing: -4, marginTop: 14 }}>
        <span style={{ background: "rgba(10,132,255,0.22)", borderRadius: 12, padding: "0 12px" }}>partner</span>
      </div>
    </Card>
    <Head top={1180}>
      OpenAI ko apna <Blue>competitor</Blue> bata diya.
    </Head>
  </Canvas>
);
/* 15 · 1:23 restructure */
const F15 = () => (
  <Canvas>
    <Card style={{ left: 90, right: 90, top: 340, height: 700, padding: "40px 56px" }}>
      <div style={{ fontFamily: A.sans, fontSize: 30, color: A.sub, marginBottom: 10 }}>OpenAI · structure · 2025</div>
      <Row l="Non-profit" r={<span style={{ width: 96, height: 56, borderRadius: 28, background: "#E4E3EA", display: "inline-block" }} />} />
      <Row l="Public benefit corp" r={<span style={{ width: 96, height: 56, borderRadius: 28, background: "#34C759", display: "inline-flex", justifyContent: "flex-end", padding: 4 }}><span style={{ width: 48, height: 48, borderRadius: 24, background: "#fff" }} /></span>} strong />
      <div style={{ display: "flex", alignItems: "center", gap: 30, marginTop: 50 }}>
        <svg width={200} height={200}>
          <circle cx={100} cy={100} r={80} fill="none" stroke="#EEEDF3" strokeWidth={30} />
          <circle cx={100} cy={100} r={80} fill="none" stroke={A.blue} strokeWidth={30} strokeDasharray={`${2 * Math.PI * 80 * 0.27} 999`} transform="rotate(-90 100 100)" />
        </svg>
        <div style={{ fontFamily: A.sans }}>
          <div style={{ fontWeight: 600, fontSize: 80, letterSpacing: -3 }}>27%</div>
          <div style={{ fontSize: 30, color: A.sub }}>Microsoft's stake</div>
        </div>
      </div>
    </Card>
    <Head top={1180}>
      Microsoft ke paas raha <Blue>27%</Blue> hissa.
    </Head>
  </Canvas>
);
/* 16 · 1:32 did it win? (emotional) */
const F16 = () => (
  <Sky>
    <Card style={{ left: 120, top: 380, width: 840, height: 620 }}>
      <Img src={M("nadella-altman.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 30%" }} />
    </Card>
    <Glass style={{ left: 150, top: 940, fontSize: 32, fontWeight: 600 }}>🏆 The AI race</Glass>
    <Head top={1180}>
      Toh kya Microsoft ne AI ki race <Blue>jeet</Blue> li?
    </Head>
  </Sky>
);
/* 17 · 1:36 or built its rival */
const F17 = () => (
  <Canvas>
    <Icon src="logo-msft.png" size={300} x={130} y={560} />
    <Icon src="logo-openai.png" size={300} x={650} y={560} />
    <Glass style={{ left: 440, top: 640, width: 200, height: 140, justifyContent: "center", fontSize: 80, fontWeight: 600, color: A.blue }}>?</Glass>
    <Glass style={{ left: 300, top: 420, fontSize: 32 }}>$13B → biggest rival</Glass>
    <Head top={1180}>
      Ya apna hi sabse bada <Blue>rival</Blue> bana diya?
    </Head>
  </Canvas>
);

export const EP4_PANELS = [F1, F2, F3, F4, F5, F6, F7, F8, F9, F10, F11, F12, F13, F14, F15, F16, F17];
export const EP4_NOTES = [
  ["0:00", "Sky · opens punched in 1.3× + tilt, eases back; date chip pops; transfer card rises; $ counts up"],
  ["0:07", "Match cut on push-in; value counts $1B → $135B while the line draws; word swap → ₹12 lakh crore"],
  ["0:16", "Circle reveal grows from the chart dot into the OpenAI icon (counter-zoom 1.12 → 1.0)"],
  ["0:19", "Sky (emotional) · mission line types at ~20 cps; '2015' chip pops"],
  ["0:25", "GPU tiles light row by row (rising ticks); low-balance banner drops in on 'paisa'"],
  ["0:32", "Sideways pan; rows tick in on 'cash' and 'Azure'; 'Both' pill pops"],
  ["0:38", "Zoom into the OpenAI icon → chat opens; bubbles pop; '100M users' chip lands"],
  ["0:45", "Payment sheet rises; $10B rolls; cursor taps Send on 'aur' (click)"],
  ["0:51", "Rows add up one by one (ticks rising in pitch); total lands with a soft thump"],
  ["0:54", "The key line: almost no motion and no sound, just a slow push"],
  ["0:58", "Banner drops; Altman card desaturates; date chip"],
  ["1:05", "Microsoft banner drops; staff dots fill in a wave; 700+ counts up"],
  ["1:13", "Day dots step 17 → 22; 'returns' banner on 'wapas'"],
  ["1:16", "Word swap: 'partner' highlighted 0.4 s → deleted → 'competitor' typed"],
  ["1:23", "Toggle flips to PBC (click); donut draws to 27%"],
  ["1:32", "Shrink to card onto the sky; trophy chip pops"],
  ["1:36", "Icons slide in from both sides; '?' glass chip lands; music resolves"],
];

export const Ep4AppleBoard: React.FC = () => {
  const P = EP4_PANELS[Math.min(EP4_PANELS.length - 1, useCurrentFrame())];
  return <P />;
};

export const Ep4AppleBoardSheet: React.FC = () => {
  const s = 0.2;
  return (
    <AbsoluteFill style={{ background: "#1b1b1f", padding: 30, display: "grid", gridTemplateColumns: `repeat(6, ${1080 * s}px)`, gap: 22, alignContent: "start" }}>
      {EP4_PANELS.map((P, i) => (
        <div key={i}>
          <div style={{ width: 1080 * s, height: 1920 * s, overflow: "hidden", borderRadius: 10, position: "relative", boxShadow: SHADOW }}>
            <div style={{ width: 1080, height: 1920, scale: String(s), transformOrigin: "0 0", position: "absolute" }}>
              <P />
            </div>
          </div>
          <div style={{ fontFamily: "Inter", color: "#eee", fontSize: 12.5, marginTop: 6, lineHeight: 1.3 }}>
            <b>
              {i + 1} · {EP4_NOTES[i][0]}
            </b>
            <div style={{ color: "#aaa" }}>{EP4_NOTES[i][1]}</div>
          </div>
        </div>
      ))}
    </AbsoluteFill>
  );
};
