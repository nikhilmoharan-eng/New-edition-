// Joint-by-joint smoothness test for rig characters: renders each one at 60 fps without a browser and reports the biggest
// frame-to-frame jolts (change of velocity, in character units or degrees).
//   npx esbuild scripts/smooth_check.tsx --bundle --platform=node --outfile=out/smooth.cjs --loader:.woff2=empty && node out/smooth.cjs
import React from "react";
// @ts-expect-error no type package installed
import { renderToStaticMarkup } from "react-dom/server";
import { brokerAct, IN1, IN2, N1, N2, nikhilIn, nikhilOut, OUT1 } from "../src/brokertrap/BrokerTrapReel";
import { badFace, goodFace, LATE_IN, N_IN as CN_IN, nikA, nikPay, nikWait, PAY_IN, R_IN, rohAsk, rohLate, uncleA, uncleB, uncleLate, uncleOut, unclePaid } from "../src/cibil/CibilReel";
import { alertFace, bhai2, bhaiGo, bhaiOut, bhaiWin, formFace, nik1, nik2, nik3, nikBar, nikNight, nikOut as cabOut, nikOwn, STEP1, WALK1, WALK3 } from "../src/cabtrap/CabTrapReel";
import { G_IN, guardAct, N_IN, nikhilAct } from "../src/guarduncle/GuardUncleReel";
import { M_IN, maliA, maliB, maliOut, nikPlant, rohDelay, rohPour } from "../src/mango/MangoReel";
import { Person } from "../src/storykit/rig";

const bare = (f: (t: number) => any) => (t: number) => {
  const a = f(t);
  return { ...a, blink: 0, L: a.L && { ...a.L, item: undefined, hand: "fist" }, R: a.R && { ...a.R, item: undefined, hand: "fist" } };
};
const runs: [string, number, number, (t: number) => React.ReactElement][] = [
  ["broker", 0, 28.9, (t) => <Person who="broker" y={0} s={1} id="a" t={t} walks={[IN1, OUT1, IN2]} act={bare(brokerAct)} />],
  ["nikhil outside", 0, 14.3, (t) => <Person who="nikhil" y={0} s={1} id="a" t={t} ph={0.3} walks={[N1, N2]} act={bare(nikhilOut)} />],
  ["nikhil doorway", 17.6, 28.7, (t) => <Person who="nikhil" x={255} y={0} s={1} id="a" t={t} ph={0.3} act={bare(nikhilIn)} />],
  ["guard A", 0, 14, (t) => <Person who="guard" y={0} s={1} id="a" t={t} walks={[G_IN]} act={bare(guardAct)} />],
  ["guard B", 13, 28.3, (t) => <Person who="guard" y={0} s={1} id="a" t={t} walks={[G_IN]} act={bare(guardAct)} />],
  ["nikhil gate", 0, 28.3, (t) => <Person who="nikhil" y={0} s={1} id="a" t={t} ph={0.3} walks={[N_IN]} act={bare(nikhilAct)} />],
  ["mali nursery", 0, 7.1, (t) => <Person who="mali" y={0} s={1} id="a" t={t} walks={[M_IN]} act={bare(maliA)} />],
  ["friend1 plants", 6.7, 14.1, (t) => <Person who="nikhil" y={0} s={1} id="a" t={t} ph={0.2} act={bare(nikPlant)} />],
  ["friend2 delays", 6.7, 14.1, (t) => <Person who="late" y={0} s={1} id="a" t={t} ph={0.6} act={bare(rohDelay)} />],
  ["friend2 pours", 13.8, 25.6, (t) => <Person who="late" y={0} s={1} id="a" t={t} ph={0.6} act={bare(rohPour)} />],
  ["mali answers", 13.8, 25.6, (t) => <Person who="mali" y={0} s={1} id="a" t={t} act={bare(maliB)} />],
  ["kirana A", 0, 7.5, (t) => <Person who="kirana" y={0} s={1} id="a" t={t} act={bare(uncleA)} />],
  ["kirana paid", 7.1, 14, (t) => <Person who="kirana" y={0} s={1} id="a" t={t} act={bare(unclePaid)} />],
  ["kirana late", 7.1, 14, (t) => <Person who="kirana" y={0} s={1} id="a" t={t} act={bare(uncleLate)} />],
  ["kirana B", 13.6, 25.9, (t) => <Person who="kirana" y={0} s={1} id="a" t={t} act={bare(uncleB)} />],
  ["kirana outro", 57.3, 63.7, (t) => <Person who="kirana" y={0} s={1} id="a" t={t} act={bare(uncleOut)} />],
  ["cibil nikhil A", 0, 7.5, (t) => <Person who="nikhil" y={0} s={1} id="a" t={t} ph={0.3} walks={[CN_IN]} act={bare(nikA)} />],
  ["cibil nikhil pays", 7.1, 14, (t) => <Person who="nikhil" y={0} s={1} id="a" t={t} ph={0.2} walks={[PAY_IN]} act={bare(nikPay)} />],
  ["cibil nikhil waits", 13.6, 25.9, (t) => <Person who="nikhil" y={0} s={1} id="a" t={t} ph={0.3} act={bare(nikWait)} />],
  ["cibil rohan late", 7.1, 14, (t) => <Person who="late" y={0} s={1} id="a" t={t} ph={0.6} walks={[LATE_IN]} act={bare(rohLate)} />],
  ["cibil rohan asks", 13.6, 25.9, (t) => <Person who="late" y={0} s={1} id="a" t={t} ph={0.6} walks={[R_IN]} act={bare(rohAsk)} />],
  ["cibil faces", 29.3, 40.5, (t) => <><Person who="nikhil" y={0} s={1} id="a" t={t} act={bare(goodFace)} /><Person who="late" y={0} s={1} id="b" t={t} act={bare(badFace)} /></>],
  ["cab1 nikhil bay", 0, 7.5, (t) => <Person who="nikhil" y={0} s={1.06} id="a" t={t} ph={0.3} walks={[WALK1, STEP1]} act={bare(nik1)} />],
  ["cab2 bhaiya window", 0, 7.5, (t) => <Person who="cabbie" y={0} s={1} id="a" t={t} act={bare(bhaiWin)} />],
  ["cab3 nikhil seat", 7.3, 18.7, (t) => <Person who="nikhil" y={0} s={1} id="a" t={t} ph={0.3} act={bare(nik2)} />],
  ["cab4 bhaiya drives", 7.3, 18.7, (t) => <Person who="cabbie" y={0} s={1} id="a" t={t} act={bare(bhai2)} />],
  ["cab5 nikhil rain", 18.4, 22.9, (t) => <Person who="nikhil" y={0} s={1.06} id="a" t={t} ph={0.3} walks={[WALK3]} act={bare(nik3)} />],
  ["cabC bhaiya leaves", 18.4, 22, (t) => <Person who="cabbie" y={0} s={1} id="a" t={t} act={bare(bhaiGo)} />],
  ["cab6 nikhil bar", 26, 34.9, (t) => <Person who="nikhil" y={0} s={1} id="a" t={t} ph={0.3} act={bare(nikBar)} />],
  ["cab7 faces", 34.6, 46.4, (t) => <><Person who="nikhil" y={0} s={1} id="a" t={t} act={bare(alertFace)} /><Person who="nikhil" y={0} s={1} id="b" t={t} act={bare(formFace)} /></>],
  ["cab8 nikhil night", 46.1, 52.1, (t) => <Person who="nikhil" y={0} s={1} id="a" t={t} ph={0.3} act={bare(nikNight)} />],
  ["cab9 nikhil umbrella", 51.8, 57.6, (t) => <Person who="nikhil" y={0} s={1} id="a" t={t} ph={0.3} act={bare(nikOwn)} />],
  ["cabA nikhil outro", 59.4, 66, (t) => <Person who="nikhil" y={0} s={1} id="a" t={t} ph={0.4} act={bare(cabOut)} />],
  ["cabB bhaiya outro", 59.4, 66, (t) => <Person who="cabbie" y={0} s={1} id="a" t={t} act={bare(bhaiOut)} />],
  ["mali outro", 56.4, 61.9, (t) => <Person who="mali" y={0} s={1} id="a" t={t} act={bare(maliOut)} />],
];
const PARTS: [string, RegExp][] = [
  ["root", /left:(-?[\d.]+)px/g],
  ["torso", /translate\(0,-232\) rotate\((-?[\d.e-]+)\)/g],
  ["head", /rotate\((-?[\d.e-]+) 0 -416\)/g],
  ["pelvis", /translate\(-?[\d.e-]+,(-?[\d.e-]+)\) translate\(0,-232\)/g],
  ["foot", /<g transform="translate\((-?[\d.e-]+),-?[\d.e-]+\)"><path d="M-14,-8/g],
  ["tie", /rotate\((-?[\d.e-]+) 0 -392\)/g],
];
const only = process.argv[2];
for (const [name, a, b, el] of runs.filter((r) => !only || r[0].includes(only))) {
  const hist: Record<string, number[][]> = {};
  for (let f = Math.ceil(a * 60); f < b * 60; f++) {
    const html = renderToStaticMarkup(el(f / 60));
    for (const [k, re] of PARTS) (hist[k] ??= []).push([...html.matchAll(re)].map((m) => +m[1]));
    // an arm may be drawn on two layers during a turn (same pose), so arms are keyed by side
    const arms: Record<string, number[]> = {};
    for (const m of html.matchAll(/translate\((-?[\d.]+),-394\) rotate\((-?[\d.e-]+)\).*?translate\(0,84\) rotate\((-?[\d.e-]+)\).*?translate\(0,7[02]\) rotate\((-?[\d.e-]+)\)/g)) arms[+m[1] < 0 ? "L" : "R"] = [+m[2], +m[3], +m[4]];
    ["shoulder", "elbow", "wrist"].forEach((k, i) => (hist[k] ??= []).push([arms.L[i], arms.R[i]]));
  }
  console.log(`== ${name}`);
  for (const [k, h] of Object.entries(hist)) {
    const jolts: [number, number][] = [];
    let speed = 0;
    for (let i = 2; i < h.length; i++)
      for (let j = 0; j < h[i].length; j++) {
        if (h[i - 2][j] === undefined || h[i - 1][j] === undefined) continue;
        const wrap = (d: number) => (k === "root" || k === "foot" || k === "pelvis" ? d : ((((d + 180) % 360) + 360) % 360) - 180);
        const d1 = wrap(h[i][j] - h[i - 1][j]);
        speed = Math.max(speed, Math.abs(d1));
        jolts.push([Math.abs(d1 - wrap(h[i - 1][j] - h[i - 2][j])), a + i / 60]);
      }
    jolts.sort((x, y) => y[0] - x[0]);
    console.log(`${k.padEnd(9)} top speed ${speed.toFixed(1)}/frame   worst jolts ${jolts.slice(0, 5).map(([v, t]) => `${v.toFixed(1)}@${t.toFixed(2)}`).join("  ")}`);
  }
}
process.exit(0);
