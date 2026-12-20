// РОЛИК «Его чуть не запретили: лыжник, который бегал как на коньках» (Билл Кох, 1982). Ключи привязаны к словам голоса: at(абзац, слово).
// Голос и музыка сводятся в .github/workflows/render.yml — здесь только картинка и субтитры.
import React, { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, Sequence, interpolate, spring, staticFile, useCurrentFrame } from "remotion";
import { loadFont } from "@remotion/fonts";
import plan from "./plan.json";
import { FPS, VFPS, Scene3D, Room, Box, Sign, Plant, Doodle, Actor, Shelf, Desk, Monitor, Clock,
  pointKeys, bonkAt, useSec, canvasTex, HIP, HEAD_Z, REST_F, REST_B, LightPreset } from "./kit";
import { Cyl, Ball, Pop, Flip, up, D, Frame, Bubble, V3, K3, clamp } from "./sets";
import { Confetti, Bunting, Cursor } from "./town";
import { at, END } from "./timing";

const fontFamily = "Montserrat";
loadFont({ family: fontFamily, url: staticFile("fonts/montserrat-latin-900-normal.woff2"), weight: "900" });
const RED = "#d64545", YEL = "#ffd23f", INK = "#1d1f23", WHT = "#ffffff", GRN = "#3f8a4b", BLU = "#2f5fb8", ORG = "#e46b2b", NAVY = "#1f2f6b", SNOW = "#f2f7ff";
const a = at;
const rnd = (i: number) => { const v = Math.sin(i * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };

// ===================================================================== флаги
const flagTex = (kind: "NO" | "US" | "SE" | "FI") => canvasTex(300, 200, (g) => {
  if (kind === "US") {
    for (let i = 0; i < 13; i++) { g.fillStyle = i % 2 ? WHT : "#c8313b"; g.fillRect(0, (i * 200) / 13, 300, 200 / 13 + 1); }
    g.fillStyle = "#24306b"; g.fillRect(0, 0, 130, 108); g.fillStyle = WHT;
    for (let r = 0; r < 5; r++) for (let c = 0; c < 6; c++) { g.beginPath(); g.arc(12 + c * 21, 12 + r * 21, 3.5, 0, 7); g.fill(); }
    return;
  }
  const [bg, cross, edge] = kind === "NO" ? ["#ba0c2f", "#00205b", WHT] : kind === "SE" ? ["#006aa7", "#fecc00", ""] : [WHT, "#002f6c", ""];
  g.fillStyle = bg; g.fillRect(0, 0, 300, 200);
  if (edge) { g.fillStyle = edge; g.fillRect(80, 0, 50, 200); g.fillRect(0, 75, 300, 50); }
  g.fillStyle = cross; g.fillRect(92, 0, 26, 200); g.fillRect(0, 87, 300, 26);
});
const Flag: React.FC<{ p: V3; kind: "NO" | "US" | "SE" | "FI"; k?: number }> = ({ p, kind, k = 1 }) => {
  const s = useSec(); const tex = useMemo(() => flagTex(kind), [kind]);
  return (<group position={p} scale={k}>
    <Cyl p={[0, 1.0, 0]} r={0.025} h={2.0} c="#9aa3ad" /><Ball p={[0, 2.02, 0]} r={0.045} c={YEL} />
    <mesh position={[0.4, 1.72, 0]} rotation={[0, Math.sin(s * 3 + p[0]) * 0.18, Math.sin(s * 2 + p[0]) * 0.03]}><planeGeometry args={[0.75, 0.5]} />
      <meshStandardMaterial map={tex} emissive="#ffffff" emissiveMap={tex} emissiveIntensity={0.25} side={THREE.DoubleSide} /></mesh>
  </group>);
};

// ===================================================================== зима: ёлки, горы, лыжня
const Pine: React.FC<{ p: V3; h?: number }> = ({ p, h = 2.2 }) => (<group position={p}>
  <Cyl p={[0, 0.2, 0]} r={0.08} h={0.4} c="#6b4226" />
  {[0, 1, 2].map((i) => <group key={i}>
    <mesh position={[0, 0.45 + i * h * 0.24, 0]} castShadow><coneGeometry args={[h * (0.36 - i * 0.08), h * 0.42, 9]} /><meshStandardMaterial color="#2f6b45" roughness={0.8} /></mesh>
    <mesh position={[0, 0.45 + i * h * 0.24 + h * 0.13, 0]}><coneGeometry args={[h * (0.2 - i * 0.045), h * 0.16, 9]} /><meshStandardMaterial color={SNOW} roughness={0.6} /></mesh>
  </group>)}
</group>);
const Mountain: React.FC<{ p: V3; r: number; h: number }> = ({ p, r, h }) => (<group position={p}>
  <mesh position={[0, h / 2, 0]}><coneGeometry args={[r, h, 7]} /><meshStandardMaterial color="#9fb5d6" roughness={0.9} /></mesh>
  <mesh position={[0, h * 0.82, 0]}><coneGeometry args={[r * 0.37, h * 0.36, 7]} /><meshStandardMaterial color={SNOW} /></mesh>
</group>);
const Snowman: React.FC<{ p: V3 }> = ({ p }) => (<group position={p}>
  <Ball p={[0, 0.25, 0]} r={0.27} c={SNOW} /><Ball p={[0, 0.62, 0]} r={0.19} c={SNOW} /><Ball p={[0, 0.9, 0]} r={0.13} c={SNOW} />
  <mesh position={[0, 0.9, 0.15]} rotation={[Math.PI / 2, 0, 0]}><coneGeometry args={[0.025, 0.12, 8]} /><meshStandardMaterial color={ORG} /></mesh>
  {[-1, 1].map((k) => <Ball key={k} p={[k * 0.045, 0.94, 0.11]} r={0.016} c={INK} />)}
  <Cyl p={[0, 1.04, 0]} r={0.1} h={0.12} c={INK} /><Box p={[0, 0.74, 0.02]} s={[0.36, 0.06, 0.3]} c={RED} line={false} />
</group>);
// трибуна-заборчик с флажками
const Fence: React.FC<{ z: number; x0: number; x1: number }> = ({ z, x0, x1 }) => (<>
  {Array.from({ length: Math.round((x1 - x0) / 0.8) + 1 }, (_, i) => <Box key={i} p={[x0 + i * 0.8, 0.35, z]} s={[0.06, 0.7, 0.06]} c={i % 2 ? RED : BLU} />)}
  <Box p={[(x0 + x1) / 2, 0.62, z]} s={[x1 - x0, 0.05, 0.03]} c={ORG} line={false} />
</>);
// лыжня: снег, две колеи, лес, горы, баннер
const Snow: React.FC<{ banner?: string; finish?: boolean; children?: React.ReactNode }> = ({ banner = "WORLD CUP · 1982", finish, children }) => (<>
  <fog attach="fog" args={["#e3efff", 9, 26]} />
  <ambientLight intensity={0.7} /><hemisphereLight args={["#ffffff", "#cfe0ff", 0.6]} />
  <Box p={[0, -0.05, -4]} s={[44, 0.1, 30]} c={SNOW} line={false} r={0.9} />
  {[-0.62, 0.62].map((z) => [-0.13, 0.13].map((dz) => <Box key={z + "" + dz} p={[0, 0.003, z + dz]} s={[30, 0.008, 0.06]} c="#c9d8ea" line={false} />))}
  {Array.from({ length: 16 }, (_, i) => <Pine key={i} p={[-9 + i * 1.25 + rnd(i) * 0.5, 0, -3.4 - rnd(i + 7) * 1.6]} h={1.8 + rnd(i + 3) * 1.4} />)}
  {Array.from({ length: 6 }, (_, i) => <Pine key={"b" + i} p={[-6 + i * 2.4 + rnd(i + 40), 0, -6.5 - rnd(i + 50) * 2]} h={2.6 + rnd(i + 9)} />)}
  <Mountain p={[-7, 0, -16]} r={6} h={7} /><Mountain p={[2, 0, -18]} r={7} h={9} /><Mountain p={[10, 0, -15]} r={5} h={6} />
  <Fence z={-1.75} x0={-6} x1={6} />
  <group position={[0, 0, -2.4]}>{[-1.6, 1.6].map((x) => <Box key={x} p={[x, 1.1, 0]} s={[0.08, 2.2, 0.08]} c="#5a606b" />)}
    <Box p={[0, 2.05, -0.02]} s={[3.3, 0.44, 0.04]} c={INK} /><Sign p={[0, 2.05, 0.01]} w={3.2} h={0.36} text={banner} bg={BLU} fg={WHT} glow={0.5} sz={90} /></group>
  <Flag p={[-3.1, 0, -2.2]} kind="NO" /><Flag p={[3.2, 0, -2.2]} kind="SE" /><Flag p={[-4.6, 0, -2.0]} kind="FI" /><Flag p={[4.6, 0, -2.0]} kind="US" />
  <Snowman p={[-2.4, 0, 1.4]} /><Bunting a={[-5.5, 1.7, -1.75]} b={[5.5, 1.7, -1.75]} n={22} />
  {finish ? <group position={[0, 0, -0.6]}>{[-1.15, 1.15].map((x) => <Box key={x} p={[x, 1.25, 0]} s={[0.14, 2.5, 0.14]} c={RED} />)}
    <Box p={[0, 2.5, 0]} s={[2.5, 0.42, 0.14]} c={RED} /><Sign p={[0, 2.5, 0.075]} w={2.3} h={0.34} text="FINISH" bg={RED} fg={WHT} glow={0.6} sz={120} />
    {Array.from({ length: 10 }, (_, i) => <Box key={i} p={[-1.05 + i * 0.233, 0.005, 0]} s={[0.233, 0.01, 0.12]} c={i % 2 ? INK : WHT} line={false} />)}</group> : null}
  {children}</>);

// ===================================================================== лыжник: доодл + лыжи
type Mode = "classic" | "skate";
const pathAt = (w: K3[], tt: number): [number, number] => {
  if (tt <= w[0][0]) return [w[0][1], w[0][2]];
  for (let i = 1; i < w.length; i++) if (tt <= w[i][0]) { const p = w[i - 1], q = w[i], k0 = (tt - p[0]) / Math.max(1e-6, q[0] - p[0]);
    const k = k0 * k0 * (3 - 2 * k0); return [p[1] + (q[1] - p[1]) * k, p[2] + (q[2] - p[2]) * k]; }
  const l = w[w.length - 1]; return [l[1], l[2]];
};
// машем руками-палками, пока едем
const swing = (t0: number, t1: number, side: "f" | "b", per = 0.7, ph = 0): K3[] => {
  const o: K3[] = []; const sx = side === "f" ? -1 : 1;
  for (let t = t0, i = 0; t < t1; t += per / 2, i++) o.push([t + ph, sx * (i % 2 ? 0.16 : 0.34), i % 2 ? HIP - 0.02 : HIP + 0.3]);
  o.push([t1 + ph + 0.3, ...(side === "f" ? REST_F : REST_B)]); return o;
};
// одна лыжа: тонкая, с загнутым носком, полоской и креплением
const Ski: React.FC<{ c: string }> = ({ c }) => (<group>
  <Box p={[0, 0, 0]} s={[1.5, 0.016, 0.075]} c={c} r={0.35} />
  <Box p={[0, 0.0095, 0]} s={[1.3, 0.003, 0.025]} c={WHT} line={false} />
  {[[0.79, 0.012, 0.35, 0.1], [0.87, 0.04, 0.75, 0.08], [0.91, 0.075, 1.15, 0.05]].map(([x, y, r, l], i) => <Box key={i} p={[x, y, 0]} s={[l, 0.016, 0.075 - i * 0.008]} c={c} rot={[0, 0, r]} r={0.35} />)}
  <Box p={[-0.77, 0.008, 0]} s={[0.06, 0.016, 0.075]} c={c} rot={[0, 0, -0.25]} r={0.35} />
  <Box p={[0.0, 0.016, 0]} s={[0.3, 0.018, 0.08]} c="#5a606b" metal={0.5} r={0.3} />
  <Box p={[0.12, 0.035, 0]} s={[0.06, 0.03, 0.082]} c="#2a2d33" line={false} />
</group>);
const Skis: React.FC<{ w?: K3[]; pos: V3; mode: Mode; c?: string; per?: number; seed?: number }> = ({ w, pos, mode, c = RED, per = 0.7, seed = 0 }) => {
  const s = useSec();
  const [x, z] = w ? pathAt(w, s) : [pos[0], pos[2]];
  const [x2] = w ? pathAt(w, s - 0.05) : [x];
  const moving = Math.abs(x - x2) > 0.002;
  const ph = moving ? (s / per + seed) * Math.PI * 2 : 0;
  const dir = w && w[w.length - 1][1] < w[0][1] ? -1 : 1;
  return (<group position={[x, 0, z]} scale={[dir, 1, 1]}>{[-1, 1].map((k) => {
    const sk = mode === "skate" ? -k * 0.22 : 0;
    const slide = mode === "classic" ? Math.sin(ph) * 0.14 * k : 0;
    const lift = mode === "skate" ? Math.max(0, Math.sin(ph) * k) * 0.06 : 0;
    return (<group key={k} position={[slide, 0.012 + lift, k * (mode === "skate" ? 0.16 : 0.1)]} rotation={[0, sk, 0]}><Ski c={c} /></group>);
  })}</group>);
};
const Skier: React.FC<{ a: Actor; mode: Mode; c?: string; per?: number }> = ({ a, mode, c = RED, per }) => (<>
  <Doodle a={{ ...a, pos: [a.pos[0], 0.04, a.pos[2]], look: { ...a.look, shoe: "boot", shoeC: c, poles: true } }} /><Skis w={a.walk} pos={a.pos} mode={mode} c={c} per={per} seed={a.seed * 0.37} />
</>);

// ===================================================================== каток
const Rink: React.FC<{ children?: React.ReactNode }> = ({ children }) => (<>
  <Room w={7} d={5} h={3.4} wall="#d9ecff" floor="#cfe8ff" wain="#2f5fb8" ceil="#eef4fb" window={false} />
  <ambientLight intensity={0.9} /><hemisphereLight args={["#ffffff", "#bcd8f2", 0.6]} /><pointLight position={[0, 2.9, 0.6]} intensity={3.2} decay={1.2} color="#f4f8ff" />
  <Box p={[0, 0.006, -0.3]} s={[6.6, 0.012, 4.2]} c="#e6f4ff" metal={0.1} r={0.12} line={false} />
  {[-0.6, 0.9].map((z) => <Box key={z} p={[0, 0.014, z]} s={[6.6, 0.004, 0.06]} c={z > 0 ? RED : BLU} line={false} />)}
  <mesh position={[0, 0.015, -0.3]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[0.55, 0.6, 40]} /><meshBasicMaterial color={BLU} /></mesh>
  {/* борта */}
  <Box p={[0, 0.5, -2.3]} s={[6.8, 1.0, 0.08]} c={WHT} /><Box p={[0, 0.12, -2.25]} s={[6.8, 0.2, 0.02]} c={YEL} line={false} />
  {/* ворота */}
  <group position={[2.4, 0, -1.6]}><Box p={[0, 0.6, -0.3]} s={[1.2, 0.04, 0.6]} c={RED} />{[-0.6, 0.6].map((x) => <Box key={x} p={[x, 0.3, 0]} s={[0.05, 0.62, 0.05]} c={RED} />)}<Box p={[0, 0.6, 0]} s={[1.24, 0.05, 0.05]} c={RED} />
    <Box p={[0, 0.3, -0.32]} s={[1.18, 0.6, 0.01]} c="#eef4fb" line={false} /></group>
  {/* трибуны */}
  {[0, 1, 2].map((i) => <Box key={i} p={[0, 1.2 + i * 0.35, -2.45 + i * -0.0]} s={[6.6, 0.12, 0.1]} c={[RED, BLU, ORG][i]} line={false} />)}
  <Box p={[0, 2.75, -2.42]} s={[2.4, 0.5, 0.05]} c={INK} /><Sign p={[0, 2.75, -2.39]} w={2.3} h={0.42} text="ICE RINK" bg={BLU} fg={WHT} glow={0.7} sz={120} />
  <Frame p={[-2.4, 2.2, -2.43]} w={1.0} h={0.36} bg={YEL} fg={RED} text="NO RUNNING!" sz={70} />
  <Frame p={[2.4, 2.2, -2.43]} w={0.9} h={0.36} bg={WHT} fg={BLU} text="SKATE RENTAL" sz={60} />
  <group position={[-2.9, 0, 0.6]}>{[0, 1, 2].map((i) => <Box key={i} p={[0, 0.14 + i * 0.26, 0]} s={[0.4, 0.04, 0.4]} c="#9aa3ad" />)}{[0, 1].map((i) => <Box key={"s" + i} p={[-0.08 + i * 0.16, 0.48, 0]} s={[0.1, 0.12, 0.22]} c={i ? WHT : INK} />)}</group>
  <Plant p={[3.1, 0, 0.8]} h={0.7} />
  {/* табло, гирлянда, конусы, пингвин-помощник, клюшки, шайбы, ледовый комбайн, какао */}
  <group position={[-1.3, 2.25, -2.4]}><Box p={[0, 0, -0.02]} s={[1.0, 0.42, 0.04]} c={INK} /><Sign p={[0, 0.08, 0]} w={0.9} h={0.16} text="HOME 3 : 2 AWAY" bg={INK} fg={YEL} glow={0.9} sz={56} /><Sign p={[0, -0.1, 0]} w={0.6} h={0.12} text="PERIOD 2" bg={INK} fg={RED} glow={0.9} sz={60} /></group>
  <Bunting a={[-3.2, 3.0, -2.3]} b={[3.2, 3.0, -2.3]} n={20} />
  {[[-1.6, 0.9], [-0.9, 1.1], [1.0, 1.0], [1.7, 0.8]].map(([x, z], i) => <group key={i} position={[x, 0, z]}><mesh position={[0, 0.13, 0]} castShadow><coneGeometry args={[0.08, 0.26, 12]} /><meshStandardMaterial color={ORG} /></mesh><Box p={[0, 0.01, 0]} s={[0.17, 0.02, 0.17]} c={ORG} line={false} /><Box p={[0, 0.15, 0]} s={[0.1, 0.03, 0.1]} c={WHT} line={false} /></group>)}
  <group position={[1.45, 0, -0.9]}><Ball p={[0, 0.3, 0]} r={0.22} c={INK} s={[1, 1.4, 1]} /><Ball p={[0, 0.27, 0.12]} r={0.15} c={WHT} s={[1, 1.4, 0.6]} /><Ball p={[0, 0.66, 0]} r={0.13} c={INK} />
    {[-1, 1].map((k) => <Ball key={k} p={[k * 0.05, 0.69, 0.11]} r={0.025} c={WHT} />)}<mesh position={[0, 0.63, 0.14]} rotation={[Math.PI / 2, 0, 0]}><coneGeometry args={[0.03, 0.07, 8]} /><meshStandardMaterial color={ORG} /></mesh>
    <Box p={[0, 0.5, -0.18]} s={[0.36, 0.04, 0.04]} c={RED} /><Box p={[0, 0.02, 0]} s={[0.4, 0.04, 0.3]} c={ORG} /></group>
  <group position={[-3.0, 0, -1.4]}><Box p={[0, 0.5, 0]} s={[0.12, 1.0, 0.6]} c="#7a4a2c" />{[0, 1, 2, 3].map((i) => <group key={i}><Box p={[0.08, 0.6, -0.22 + i * 0.15]} s={[0.03, 1.1, 0.03]} c={[RED, BLU, YEL, GRN][i]} rot={[0.1, 0, 0]} /><Box p={[0.16, 0.08, -0.22 + i * 0.15]} s={[0.2, 0.05, 0.04]} c={INK} rot={[0, 0, 0.2]} /></group>)}</group>
  {[[0.2, 0.3], [0.55, -0.5], [-0.6, -1.2]].map(([x, z], i) => <Cyl key={i} p={[x, 0.025, z]} r={0.04} h={0.025} c={INK} />)}
  <group position={[-2.2, 0, -1.55]}><Box p={[0, 0.4, 0]} s={[0.9, 0.55, 0.55]} c={BLU} /><Box p={[0.25, 0.85, 0]} s={[0.35, 0.35, 0.5]} c="#cfe8ff" /><Box p={[0.25, 0.85, 0]} s={[0.36, 0.36, 0.51]} c={BLU} line={false} />
    {[-0.28, 0.28].map((x) => <Cyl key={x} p={[x, 0.12, 0.29]} r={0.1} h={0.06} c={INK} rot={[Math.PI / 2, 0, 0]} />)}<Sign p={[-0.1, 0.42, 0.28]} w={0.6} h={0.13} text="ICE MACHINE" bg={BLU} fg={WHT} glow={0.5} sz={60} /></group>
  <group position={[2.85, 0, -0.3]}><Box p={[0, 0.45, 0]} s={[0.5, 0.9, 0.6]} c="#7a4a2c" /><Box p={[0, 1.15, 0]} s={[0.6, 0.06, 0.7]} c={RED} /><Sign p={[-0.255, 0.65, 0]} w={0.5} h={0.14} text="HOT COCOA" bg={WHT} fg="#7a4a2c" glow={0.4} sz={60} rotY={-Math.PI / 2} />
    {[0, 1].map((i) => <Cyl key={i} p={[0, 0.95, -0.12 + i * 0.22]} r={0.04} h={0.1} c={WHT} />)}</group>
  {children}</>);
const Arrow: React.FC<{ t: number; p: V3; rz?: number; c?: string; text?: string; until?: number }> = ({ t, p, rz = 0, c = RED, text, until }) => (
  <Pop at={t} until={until} p={p} amt={0.6}><group rotation={[0, 0, rz]}>
    <Box p={[0, 0, 0]} s={[0.6, 0.1, 0.03]} c={c} e={c} ei={0.3} />
    <mesh position={[0.36, 0, 0]} rotation={[0, 0, -Math.PI / 2]}><coneGeometry args={[0.12, 0.2, 3]} /><meshStandardMaterial color={c} emissive={c} emissiveIntensity={0.3} /></mesh>
  </group>{text ? <Sign p={[0, 0.17, 0]} w={0.7} h={0.16} text={text} bg={WHT} fg={c} glow={0.5} sz={70} /> : null}</Pop>);

// ===================================================================== кабинет чиновников
const Office: React.FC<{ board?: [number, string, string, string][]; children?: React.ReactNode }> = ({ board, children }) => (<>
  <Room w={6} d={4} h={3} wall="#e9dcc6" floor="#7a5a42" wain="#8a4630" ceil="#f4efe6" sky="#cfe6ff" />
  <ambientLight intensity={0.8} /><hemisphereLight args={["#ffffff", "#ffe9c4", 0.5]} /><pointLight position={[0, 2.3, -0.3]} intensity={1.8} decay={1.3} color="#fff3e0" />
  <Desk p={[0, 0, -0.95]} w={2.2} /><Monitor p={[-0.65, 0.77, -1.1]} screen="#3d7bd6" />
  <Box p={[0.5, 0.8, -0.9]} s={[0.35, 0.06, 0.25]} c={WHT} /><Box p={[0.55, 0.84, -0.88]} s={[0.33, 0.02, 0.23]} c="#f4efe6" rot={[0, 0.2, 0]} line={false} />
  <Cyl p={[0.9, 0.82, -0.95]} r={0.04} h={0.1} c={RED} />
  <Shelf p={[-2.4, 0, -1.7]} w={1.0} h={1.8} /><Plant p={[2.6, 0, -1.6]} h={0.8} /><Clock p={[1.5, 2.45, -1.99]} hh={10} mm={10} />
  <Box p={[0.1, 1.85, -1.97]} s={[2.0, 1.0, 0.04]} c={WHT} /><Box p={[0.1, 1.85, -1.99]} s={[2.1, 1.1, 0.02]} c="#9aa3ad" />
  {board ? <Flip p={[0.1, 2.15, -1.93]} w={1.8} h={0.28} keys={board} sz={44} /> : null}
  <Sign p={[-1.3, 2.55, -1.97]} w={1.3} h={0.22} text="SKI FEDERATION" bg={NAVY} fg={WHT} glow={0.4} sz={60} />
  <Flag p={[2.2, 0, -1.4]} kind="NO" k={0.8} /><Flag p={[-1.7, 0, -1.3]} kind="SE" k={0.8} />
  {/* склон «как было» и «круче» на доске */}
  {children}</>);
const Slope: React.FC<{ p: V3; t: number }> = ({ p, t }) => { const s = useSec(); const ang = interpolate(s, [t, t + 0.6], [0.18, 0.62], clamp);
  return (<group position={p}><group rotation={[0, 0, ang]}><Box p={[0.35, 0, 0]} s={[0.7, 0.04, 0.02]} c={GRN} /></group><Box p={[0.35, -0.01, 0]} s={[0.75, 0.025, 0.02]} c={INK} line={false} />
    <Ball p={[0.02, 0.05, 0.02]} r={0.04} c={BLU} /></group>); };

// ===================================================================== герои
const KOCH = { body: BLU, hair: "bowl" as const, stripes: RED };
const NOR = [{ body: RED, hair: "slick" as const, stripes: WHT }, { body: RED, hair: "spiky" as const, stripes: NAVY }, { body: "#efe6d2", hair: "long" as const, stripes: RED }];
const OFF = [{ body: "#4a4f5a", hair: "slick" as const, tie: RED }, { body: "#6b5a4a", hair: "bowl" as const, tie: BLU, lanyard: true }];
const ex = (...e: [number, string][]) => e;

// ---- 1. хук: на финише чиновники хотят запретить «секретное оружие»
const K1: Actor = { pos: [0, 0, 0.62], seed: 1, look: KOCH, expr: ex([0, "grin"], [a(0, 5), "nervous"], [a(0, 9), "smug"], [a(0, 11), "proud"]),
  walk: [[0, -3.2, 0.62], [a(0, 4), 0.2, 0.62]] };
const O1a: Actor = { pos: [1.5, 0, -0.95], seed: 2, look: OFF[0], expr: ex([0, "neutral"], [a(0, 2), "stern"], [a(0, 5), "stern"], [a(0, 11), "shock"]), handF: pointKeys(a(0, 5), -0.9, 0.5, 1.3, "f"), talk: [[a(0, 2), a(0, 6)]] };
const O1b: Actor = { pos: [2.35, 0, -1.1], seed: 3, look: OFF[1], expr: ex([0, "blank"], [a(0, 3), "stern"], [a(0, 9), "realize"], [a(0, 11), "shock"]) };
// ---- 2. Билл Кох из Вермонта
const K2: Actor = { pos: [-0.2, 0, 0.0], seed: 1, look: KOCH, expr: ex([0, "grin"], [a(1, 2), "proud"], [a(1, 5), "smug"], [a(1, 7), "grin"], [a(1, 10), "nervous"]), handB: up(a(1, 2), a(1, 4), "b", 0.38, HEAD_Z + 0.25) };
// ---- 3. скандинавы: «рождаются в лыжах»
const N3 = NOR.map((look, i): Actor => ({ pos: [-0.9 + i * 0.85, 0, -0.35 - (i % 2) * 0.25], seed: 4 + i, look,
  expr: ex([0, "proud"], [a(1, 13) + i * 0.15, "smug"], [a(1, 16) + i * 0.1, "grin"], [a(1, 18), i === 1 ? "laugh" : "proud"]),
  handB: i === 2 ? up(a(1, 16), a(1, 18) + 0.4, "b", 0.4) : undefined }));
// ---- 4. сто лет одинаково: шаг, шаг, шаг
const LINE4: [number, number][] = [[-3.0, 0], [-4.2, 1], [-5.4, 2], [-1.8, 3]];
const C4 = LINE4.map(([x0, i]): Actor => ({ pos: [0, 0, 0.62], seed: 7 + i, look: i === 3 ? NOR[0] : NOR[i % 3],
  expr: ex([0, "blank"], [a(2, 5), "neutral"], [a(2, 11), "blank"], [a(2, 12), "neutral"], [a(2, 13), "blank"]),
  walk: [[a(2, 0) - 0.1, x0 + 1.5, 0.62], [a(2, 13) + 1.5, x0 + 6.3, 0.62]], handF: swing(a(2, 0), a(2, 13) + 1, "f", 1.1, i * 0.1), handB: swing(a(2, 0) + 0.55, a(2, 13) + 1, "b", 1.1, i * 0.1) }));
// ---- 5. а ты — ёлочкой, как хоккеист
const K5: Actor = { pos: [0, 0, 0.62], seed: 1, look: KOCH, expr: ex([0, "smug"], [a(3, 2), "grin"], [a(3, 10), "proud"], [a(3, 14), "laugh"]),
  walk: [[a(3, 0) - 0.1, -2.2, 0.62], [a(3, 16) + 0.3, 1.6, 0.62]], handF: swing(a(3, 0), a(3, 15), "f", 0.55), handB: swing(a(3, 0) + 0.27, a(3, 15), "b", 0.55) };
const N5: Actor = { pos: [0, 0, -0.62], seed: 5, look: NOR[1], expr: ex([0, "blank"], [a(3, 9), "realize"], [a(3, 14), "stare"]), walk: [[a(3, 0) - 0.1, -1.0, -0.62], [a(3, 16) + 0.3, 0.2, -0.62]] };
// ---- 6. «Он что, перепутал каток?»
const N6: Actor = { pos: [-0.6, 0, -0.62], seed: 4, look: NOR[0], expr: ex([0, "smug"], [a(3, 21), "laugh"], [a(3, 24), "smug"], [a(3, 27), "laugh"]),
  talk: [[a(3, 21), a(3, 28) + 0.3]], handB: pointKeys(a(3, 21), 0.9, 0.4, 1.8, "b") };
const N6b: Actor = { pos: [-1.45, 0, -0.9], seed: 6, look: NOR[2], expr: ex([0, "neutral"], [a(3, 23), "holdlaugh"], [a(3, 27), "laugh"]) };
const K6: Actor = { pos: [1.3, 0, 0.62], seed: 1, look: KOCH, expr: ex([0, "smug"], [a(3, 24), "grin"], [a(3, 27), "smug"]),
  walk: [[a(3, 16) - 0.1, 0.9, 0.62], [a(4, 0), 2.4, 0.62]], handF: swing(a(3, 16), a(3, 28), "f", 0.55), handB: swing(a(3, 16) + 0.27, a(3, 28), "b", 0.55) };
// ---- 7. обгоняешь всех: «Как такое возможно?»
const K7: Actor = { pos: [0, 0, 0.62], seed: 1, look: KOCH, expr: ex([0, "grin"], [a(4, 2), "proud"], [a(4, 6), "smug"]),
  walk: [[a(4, 0) - 0.1, -3.4, 0.62], [a(4, 5) + 0.3, 0.9, 0.62], [END, 3.5, 0.62]], handF: swing(a(4, 0), a(4, 9) + 1, "f", 0.5), handB: swing(a(4, 0) + 0.25, a(4, 9) + 1, "b", 0.5) };
const N7 = [0, 1, 2].map((i): Actor => ({ pos: [0, 0, -0.62], seed: 4 + i, look: NOR[i],
  expr: ex([0, "smug"], [a(4, 2) + i * 0.2, "shock"], [a(4, 6) + i * 0.1, "realize"], [a(4, 9), i === 1 ? "terror" : "shock"]),
  walk: [[a(4, 0) - 0.1, -1.6 + i * 0.9, -0.62], [END, -0.6 + i * 0.9, -0.62]], handF: swing(a(4, 0), a(4, 9) + 1, "f", 1.1, i * 0.2) }));
// ---- 8. каток: кроссовки скользят
const R8: Actor = { pos: [-0.2, 0, -0.2], seed: 9, look: { body: ORG, hair: "spiky", shoe: "sneaker", shoeC: BLU }, expr: ex([0, "grin"], [a(5, 1), "nervous"], [a(5, 6), "shock"], [a(5, 8), "terror"]),
  walk: [[a(5, 0), -0.6, -0.2], [a(5, 5), -0.1, -0.2], [a(5, 7), -0.25, -0.2], [a(5, 9), -0.7, -0.2]],
  lean: [[a(5, 0), 0, 0], [a(5, 6), -0.15, 0], [a(5, 8), 0.35, 0], [a(5, 9) + 0.3, 0.25, 0]],
  handF: up(a(5, 7), a(5, 9) + 0.5, "f", 0.45, HEAD_Z + 0.2), handB: up(a(5, 7), a(5, 9) + 0.5, "b", 0.45, HEAD_Z + 0.25) };
// ---- 9. каток: конькобежец толкается вбок
const R9: Actor = { pos: [0, 0, -0.2], seed: 10, look: { body: GRN, hair: "slick", stripes: WHT, shoe: "skate", shoeC: INK }, expr: ex([0, "smug"], [a(5, 12), "grin"], [a(5, 13), "proud"], [a(5, 19), "smug"], [a(5, 21), "proud"]),
  walk: [[a(5, 10), -1.3, -0.3], [a(5, 13), -0.6, 0.05], [a(5, 16), 0.1, -0.35], [a(5, 19), 0.8, 0.0], [a(5, 22) + 0.5, 1.5, -0.3]],
  lean: [[a(5, 10), 0, 0], [a(5, 13), -0.2, 0], [a(5, 16), 0.2, 0], [a(5, 19), -0.2, 0], [a(5, 22), 0.15, 0]], handF: swing(a(5, 10), a(5, 22), "f", 0.9), handB: swing(a(5, 10) + 0.45, a(5, 22), "b", 0.9) };
const R9b: Actor = { pos: [-1.9, 0, -1.2], seed: 9, look: { body: ORG, hair: "spiky", shoe: "sneaker", shoeC: BLU }, expr: ex([0, "nervous"], [a(5, 13), "realize"], [a(5, 20), "shock"]), lean: [[0, 0.3, 0]] };
// ---- 10. лыжа под углом = лезвие
const K10: Actor = { pos: [0, 0, 0.62], seed: 1, look: KOCH, expr: ex([0, "smug"], [a(6, 4), "grin"], [a(6, 8), "proud"]),
  walk: [[a(6, 0) - 0.1, -1.4, 0.62], [a(6, 9) + 0.2, 0.6, 0.62]], handF: swing(a(6, 0), a(6, 9), "f", 0.6), handB: swing(a(6, 0) + 0.3, a(6, 9), "b", 0.6) };
// ---- 11. +10% и Кубок мира
const K11: Actor = { pos: [0, 0, 0.1], seed: 1, look: KOCH, expr: ex([0, "grin"], [a(6, 15), "proud"], [a(6, 19), "realize"], [a(6, 21), "laugh"], [a(6, 24), "proud"]),
  handB: up(a(6, 21), a(7, 0), "b", 0.38, HEAD_Z + 0.35), handF: up(a(6, 21), a(7, 0), "f", 0.38, HEAD_Z + 0.35) };
const N11 = [0, 2].map((j, i): Actor => ({ pos: [-1.25 + i * 2.5, 0, -0.6], seed: 4 + j, look: NOR[j], expr: ex([0, "nervous"], [a(6, 15), "shock"], [a(6, 21) + i * 0.2, "terror"], [a(6, 24), "stare"]) }));
// ---- 12–13. чиновники в бешенстве: запрет и крутые трассы
const O12a: Actor = { pos: [-0.45, 0, -0.35], seed: 2, look: OFF[0], expr: ex([0, "stern"], [a(7, 1), "shock"], [a(7, 2), "stern"]), talk: [[a(7, 0), a(7, 2) + 0.4]],
  handF: [[a(7, 0), ...REST_F], [a(7, 2) - 0.1, -0.36, HEAD_Z + 0.2], [a(7, 2), -0.3, HIP + 0.32], [a(7, 2) + 0.35, -0.36, HEAD_Z + 0.2], [a(7, 2) + 0.5, -0.3, HIP + 0.32], [a(7, 3) + 0.3, ...REST_F]],
  lean: [[a(7, 0), 0, 0], [a(7, 2), 0.18, 0], [a(7, 3), 0, 0]] };
const O12b: Actor = { pos: [0.55, 0, -0.45], seed: 3, look: OFF[1], expr: ex([0, "nervous"], [a(7, 1), "stern"], [a(7, 2), "shock"]) };
const O13a: Actor = { pos: [-0.75, 0, -0.45], seed: 2, look: OFF[0], expr: ex([0, "stern"], [a(7, 4), "smug"], [a(7, 10), "stern"], [a(7, 14), "smug"], [a(7, 17), "proud"]),
  handB: pointKeys(a(7, 4), 0.9, 0.9, 1.6, "b"), talk: [[a(7, 3), a(7, 17) + 0.3]] };
const O13b: Actor = { pos: [0.95, 0, -0.5], seed: 3, look: OFF[1], expr: ex([0, "stern"], [a(7, 8), "smug"], [a(7, 14), "grin"], [a(7, 17), "laugh"]), handF: pointKeys(a(7, 14), -0.9, 0.9, 1.4, "f") };
// ---- 14. сегодня «коньком» бегают все — даже норвежцы
const K14: Actor = { pos: [0, 0, 0.62], seed: 1, look: KOCH, expr: ex([0, "grin"], [a(8, 1), "smug"], [a(8, 3), "proud"], [a(8, 10), "laugh"]),
  walk: [[a(8, 0) - 0.1, -1.0, 0.62], [END, 1.7, 0.62]], handF: swing(a(8, 0), END, "f", 0.55), handB: swing(a(8, 0) + 0.27, END, "b", 0.55) };
const N14 = [0, 1, 2].map((i): Actor => ({ pos: [0, 0, -0.62], seed: 4 + i, look: NOR[i],
  expr: ex([0, "stern"], [a(8, 3) + i * 0.2, "nervous"], [a(8, 8), "holdlaugh"], [a(8, 12) + i * 0.15, i === 1 ? "laugh" : "grin"]),
  walk: [[a(8, 0) - 0.1, -3.6 + i * 1.15, -0.62], [END, -1.0 + i * 1.15, -0.62]], handF: swing(a(8, 0), END, "f", 0.6, i * 0.15), handB: swing(a(8, 0) + 0.3, END, "b", 0.6, i * 0.15) }));

// ---- 15. подпишись и ставь лайк
const CLICK = a(9, 0) + 0.3, LIKE = a(9, 3);
const K15: Actor = { pos: [-0.5, 0, 0.0], seed: 1, look: KOCH, expr: ex([0, "grin"], [a(9, 0), "proud"], [a(9, 3), "laugh"], [a(9, 5), "grin"], [a(9, 9), "smug"], [a(9, 12), "laugh"]),
  talk: [[a(9, 0), a(9, 12) + 0.4]], handF: up(a(9, 0), a(9, 4), "f", 0.36, HEAD_Z + 0.3) };
const N15: Actor = { pos: [0.55, 0, -0.15], seed: 5, look: NOR[1], expr: ex([0, "smug"], [a(9, 2), "grin"], [a(9, 4), "laugh"], [a(9, 9), "proud"]), handB: up(a(9, 3), a(9, 8), "b", 0.36) };

// ===================================================================== всплывашки
const Say: React.FC<{ t: number; until?: number; p: V3; text: string; w?: number; bg?: string; fg?: string; sz?: number }> = ({ t, until, p, text, w = 0.95, bg = WHT, fg = INK, sz = 60 }) =>
  <Pop at={t} until={until} p={p} amt={0.5}><Bubble p={[0, 0, 0]} text={text} w={w} h={0.22} sz={sz} bg={bg} fg={fg} /></Pop>;
const Pow: React.FC<{ t: number; p: V3; text: string; rz?: number; w?: number; bg?: string; fg?: string; until?: number; sz?: number }> = ({ t, p, text, rz = 0, w = 0.5, bg = YEL, fg = RED, until, sz = 96 }) =>
  <Pop at={t} until={until ?? t + 1.3} p={p} amt={0.6}><group rotation={[0, 0, rz]}><Box p={[0, 0, -0.02]} s={[w + 0.05, 0.22, 0.02]} c={INK} /><Sign p={[0, 0, 0]} w={w} h={0.17} text={text} bg={bg} fg={fg} glow={0.7} sz={sz} /></group></Pop>;
const Nope: React.FC<{ t: number; p: V3; k?: number }> = ({ t, p, k = 1 }) => <Pop at={t} p={p} amt={0.6}><group scale={k}>{[1, -1].map((r) => <Box key={r} p={[0, 0, 0]} s={[0.5, 0.08, 0.03]} rot={[0, 0, r * 0.78]} c={RED} e={RED} ei={0.4} />)}</group></Pop>;
const Cradle: React.FC<{ p: V3 }> = ({ p }) => (<group position={p}>
  <Box p={[0, 0.2, 0]} s={[0.6, 0.28, 0.34]} c="#c98a4b" />{[-1, 1].map((k) => <Box key={k} p={[k * 0.25, 0.03, 0]} s={[0.12, 0.06, 0.44]} c="#7a4a2c" rot={[0, 0, 0]} />)}
  <Ball p={[-0.1, 0.42, 0]} r={0.1} c="#f5f1ea" />{[-1, 1].map((k) => <Ball key={"e" + k} p={[-0.1 + k * 0.035, 0.44, 0.09]} r={0.012} c={INK} />)}
  <Box p={[-0.1, 0.5, 0]} s={[0.16, 0.06, 0.16]} c={RED} line={false} /><Ball p={[-0.1, 0.56, 0]} r={0.03} c={WHT} />
  {[-0.07, 0.07].map((z) => <Box key={z} p={[0.1, 0.36, z]} s={[0.62, 0.02, 0.05]} c={RED} rot={[0, 0, 0.12]} />)}
</group>);
const Trophy: React.FC<{ p: V3; k?: number }> = ({ p, k = 1 }) => (<group position={p} scale={k}>
  <Cyl p={[0, 0.03, 0]} r={0.09} h={0.06} c={INK} /><Cyl p={[0, 0.13, 0]} r={0.025} h={0.16} c="#e8c547" />
  <mesh position={[0, 0.3, 0]}><sphereGeometry args={[0.13, 20, 14]} /><meshStandardMaterial color="#e8f2ff" metalness={0.5} roughness={0.2} emissive="#bcd8ff" emissiveIntensity={0.3} /></mesh>
</group>);
const Score: React.FC<{ p: V3; keys: [number, string, string, string][] }> = ({ p, keys }) => (<group position={p}>
  {[-0.85, 0.85].map((x) => <Box key={x} p={[x, -1.0, -0.05]} s={[0.08, 2.1, 0.08]} c="#5a606b" />)}
  <Flip p={[0, 0, 0]} w={1.6} h={0.5} keys={keys} sz={150} />
</group>);

const SubBtn: React.FC<{ t: number }> = ({ t }) => { const s = useSec(), on = s >= t; return <group scale={on ? bonkAt(s, t, 0.2) : 1}><Box p={[0, 0, -0.02]} s={[1.14, 0.28, 0.03]} c={WHT} /><Sign p={[0, 0, 0]} w={1.08} h={0.23} text={on ? "SUBSCRIBED ✓" : "SUBSCRIBE"} bg={on ? "#5a606b" : "#e62e2e"} fg={WHT} glow={0.9} sz={on ? 60 : 72} /></group>; };
const LikeBtn: React.FC<{ t: number }> = ({ t }) => { const s = useSec(), b = s >= t ? bonkAt(s, t, 0.4) : 1; return <group scale={b}><Box p={[0, 0, -0.02]} s={[0.66, 0.28, 0.03]} c={WHT} /><Sign p={[0, 0, 0]} w={0.6} h={0.23} text="♥ LIKE" bg={s >= t ? "#ff3b6b" : "#9aa3ad"} fg={WHT} glow={0.9} sz={118} /></group>; };
const Hearts: React.FC<{ t: number }> = ({ t }) => { const s = useSec() - t; if (s < 0) return null; return <>{Array.from({ length: 9 }, (_, i) => { const q = s * 0.7 - i * 0.16; if (q < 0 || q > 1.1) return null; return <group key={i} position={[Math.sin(i * 2.4 + q * 5) * 0.14, q * 0.75, 0]} scale={0.6 + (i % 3) * 0.25}>{[-1, 1].map((k) => <mesh key={k} position={[k * 0.028, 0.02, 0]}><sphereGeometry args={[0.04, 12, 10]} /><meshBasicMaterial color="#ff3b6b" /></mesh>)}<mesh position={[0, -0.022, 0]} rotation={[0, 0, Math.PI]}><coneGeometry args={[0.062, 0.09, 12]} /><meshBasicMaterial color="#ff3b6b" /></mesh></group>; })}</>; };

// ===================================================================== шоты
const start = (p: number) => Math.max(0, at(p, 0) - 0.1);
type Shot = { t: number; cam: [V3, V3, V3, V3, number, number]; light?: LightPreset; bg?: string; body: React.ReactNode };
const SKY = "#bcdcff";
const SHOTS: Shot[] = [
  // 1. «In 1982, officials tried to ban an American skier's secret weapon. Ice skating.»
  { t: 0, bg: SKY, cam: [[-0.9, 1.5, 4.2], [0.3, 1.4, 3.7], [0.3, 1.05, -0.5], [0.6, 1.05, -0.5], 72, 70], body: <Snow finish>
    <Skier a={K1} mode="skate" per={0.55} />{D([O1a, O1b])}
    <Pow t={a(0, 1)} p={[-1.1, 2.35, -0.4]} text="1982" w={0.5} until={a(0, 5)} bg={BLU} fg={WHT} />
    <Say t={a(0, 5)} until={a(0, 11)} p={[1.7, 2.05, -0.8]} text="BAN IT!" w={0.6} bg={RED} fg={WHT} sz={80} />
    <Pow t={a(0, 11)} p={[0.2, 2.05, 0.2]} text="ICE SKATING?!" w={0.95} until={99} sz={70} /></Snow> },
  // 2. «Imagine you're Bill Koch from Vermont…»
  { t: start(1), bg: SKY, cam: [[0.4, 1.3, 2.3], [0.15, 1.28, 2.0], [-0.2, 1.05, -0.3], [-0.2, 1.08, -0.3], 70, 68], body: <Snow banner="VERMONT · USA">
    <Skier a={K2} mode="classic" /><Flag p={[0.75, 0, -0.5]} kind="US" />
    <Pop at={a(1, 2)} until={a(1, 7)} p={[-0.2, 2.05, 0.0]} amt={0.5}><Bubble p={[0, 0, 0]} text="BILL KOCH" w={0.75} sz={70} bg={BLU} fg={WHT} /></Pop>
    <Pow t={a(1, 7)} p={[-0.2, 2.05, 0.0]} text="CROSS-COUNTRY" w={0.95} until={99} bg={WHT} fg={BLU} sz={64} /></Snow> },
  // 3. «…sacred to Scandinavians. Norwegians are basically born on skis.»
  { t: a(1, 10) - 0.1, bg: SKY, cam: [[-0.3, 1.4, 2.6], [0.2, 1.35, 2.3], [0, 1.05, -0.5], [0, 1.05, -0.5], 72, 70], body: <Snow banner="NORGE · SVERIGE · SUOMI">
    {N3.map((n, i) => <Skier key={i} a={n} mode="classic" />)}
    <Flag p={[-1.9, 0, -0.9]} kind="NO" /><Flag p={[1.55, 0, -1.0]} kind="SE" />
    <Pow t={a(1, 10)} p={[0, 2.3, -0.4]} text="SACRED" w={0.6} until={a(1, 16)} bg={RED} fg={WHT} />
    <Pop at={a(1, 16)} p={[0.3, 0.02, 0.95]} amt={0.6}><Cradle p={[0, 0, 0]} /></Pop>
    <Pow t={a(1, 16)} p={[0.05, 0.95, 1.0]} text="BORN ON SKIS" w={0.75} until={99} sz={60} /></Snow> },
  // 4. «For a hundred years, everyone skis the same way. Skis parallel. Step, step, step.»
  { t: start(2), bg: SKY, cam: [[-0.8, 1.5, 3.4], [0.6, 1.45, 3.2], [-0.3, 0.95, 0.0], [0.8, 0.95, 0.0], 72, 70], body: <Snow banner="SINCE 1882">
    {C4.map((c, i) => <Skier key={i} a={c} mode="classic" per={1.1} c={[RED, YEL, BLU, GRN][i]} />)}
    <Flip p={[-1.6, 2.3, -1.5]} w={1.0} h={0.3} keys={[[a(2, 1), "100 YEARS", NAVY, WHT], [a(2, 9), "PARALLEL ‖", NAVY, YEL]]} sz={70} />
    {[11, 12, 13].map((w, i) => <Pow key={w} t={a(2, w)} p={[-0.5 + i * 0.5, 1.7 + (i % 2) * 0.12, 0.7]} text="STEP" w={0.42} until={a(2, w) + 0.7} rz={(i - 1) * 0.12} sz={90} />)}</Snow> },
  // 5. «But you point your skis out in a V and push sideways, like a hockey player.»
  { t: start(3), bg: SKY, cam: [[-1.3, 1.35, 2.6], [1.0, 1.3, 2.5], [-1.0, 0.9, 0.3], [1.1, 0.9, 0.3], 70, 70], body: <Snow>
    <Skier a={K5} mode="skate" per={0.55} c={YEL} /><Skier a={N5} mode="classic" per={1.1} />
    <Pow t={a(3, 8)} p={[0, 1.95, 0.4]} text="V" w={0.3} until={a(3, 12)} sz={150} bg={YEL} fg={BLU} />
    <Pow t={a(3, 11)} p={[0.6, 2.2, 0.4]} text="← PUSH →" w={0.7} until={a(3, 14)} bg={WHT} fg={RED} sz={70} />
    <Pop at={a(3, 14)} p={[0.75, 1.35, 0.7]} amt={0.4}><group scale={0.6}><group rotation={[0, 0, -0.5]}><Box p={[0, 0, 0]} s={[0.05, 0.6, 0.05]} c="#7a4a2c" /><Box p={[0.1, -0.3, 0]} s={[0.25, 0.07, 0.05]} c="#7a4a2c" /></group>
      <Ball p={[0.35, -0.3, 0]} r={0.06} c={INK} s={[1, 0.4, 1]} /></group></Pop></Snow> },
  // 6. «The Norwegian next to you: "Did he confuse this with an ice rink?"»
  { t: a(3, 16) - 0.1, bg: SKY, cam: [[-0.6, 1.4, 2.5], [-0.2, 1.35, 2.2], [-0.4, 1.05, -0.4], [-0.2, 1.05, -0.4], 70, 68], body: <Snow>
    <Skier a={N6} mode="classic" /><Skier a={N6b} mode="classic" c={GRN} /><Skier a={K6} mode="skate" per={0.55} c={YEL} />
    <Say t={a(3, 21)} p={[-0.9, 2.05, -0.5]} text="ICE RINK?!" w={0.75} bg={WHT} fg={RED} sz={80} /></Snow> },
  // 7. «And you pass all of them. How is that possible?»
  { t: start(4), bg: SKY, cam: [[-1.6, 1.4, 3.0], [0.9, 1.35, 2.8], [-1.0, 0.95, 0.0], [1.0, 0.95, 0.0], 72, 72], body: <Snow finish>
    <Skier a={K7} mode="skate" per={0.5} c={YEL} />{N7.map((n, i) => <Skier key={i} a={n} mode="classic" per={1.1} />)}
    <Pop at={a(4, 6)} p={[0.2, 2.3, -0.2]} amt={0.6}><Sign p={[0, 0, 0]} w={0.3} h={0.38} text="?" bg={YEL} fg={RED} glow={0.6} sz={420} /></Pop></Snow> },
  // 8. «Try running on ice in sneakers. Your foot slides back.»
  { t: start(5), cam: [[0.3, 1.35, 2.5], [0.0, 1.3, 2.2], [-0.3, 1.0, -0.6], [-0.3, 1.0, -0.6], 70, 68], body: <Rink>
    {D([R8])}<Pow t={a(5, 4)} p={[-0.25, 2.0, -0.1]} text="SNEAKERS" w={0.8} until={a(5, 9) + 1} bg={ORG} fg={WHT} sz={90} /><Arrow t={a(5, 5)} until={a(5, 8)} p={[0.35, 0.3, 0.1]} rz={Math.PI * 0.85} c={ORG} />
    <Arrow t={a(5, 8)} p={[-0.95, 0.75, 0.2]} rz={Math.PI} text="SLIDES BACK" /></Rink> },
  // 9. «But a skater pushes to the side, so the ice can't slip away.»
  { t: start(5) + (a(5, 10) - start(5)) - 0.1, cam: [[-0.2, 1.4, 2.7], [0.3, 1.35, 2.4], [0, 1.0, -0.5], [0.2, 1.0, -0.5], 72, 70], body: <Rink>
    {D([R9, R9b])}
    <Arrow t={a(5, 13)} p={[-0.25, 0.3, 0.45]} rz={0.5} text="PUSH SIDE" c={GRN} until={a(5, 16)} />
    <Arrow t={a(5, 16)} p={[0.3, 0.3, 0.45]} rz={-0.5} c={GRN} until={a(5, 19)} />
    <Pow t={a(5, 19)} p={[0.8, 2.0, -0.3]} text="GRIP!" w={0.45} until={99} bg={GRN} fg={WHT} /></Rink> },
  // 10. «A ski on an angle works like a blade.»
  { t: start(6), bg: SKY, cam: [[-0.7, 1.15, 2.9], [0.3, 1.1, 2.7], [-0.6, 0.65, 0.6], [0.4, 0.65, 0.6], 68, 66], body: <Snow>
    <Skier a={K10} mode="skate" per={0.6} c={YEL} />
    <Pow t={a(6, 4)} p={[-0.3, 1.25, 0.8]} text="ANGLE = BLADE" w={0.95} until={a(6, 9) + 0.5} bg={WHT} fg={BLU} sz={64} /></Snow> },
  // 11. «…about 10% faster, and in 1982 he won the overall World Cup.»
  { t: a(6, 9) - 0.1, bg: SKY, cam: [[0.5, 1.45, 2.8], [0.0, 1.4, 2.4], [0, 1.2, -0.4], [0, 1.25, -0.4], 72, 70], body: <Snow finish banner="WORLD CUP · 1982">
    <Skier a={K11} mode="skate" c={YEL} />{N11.map((n, i) => <Skier key={i} a={n} mode="classic" />)}
    <Score p={[-0.55, 2.25, -0.2]} keys={[[a(6, 9), "FAST", INK, WHT], [a(6, 15), "+10%", INK, YEL]]} />
    <Pop at={a(6, 21)} p={[0.05, 1.62, 0.2]} amt={0.6}><Trophy p={[0, 0, 0]} k={1.2} /></Pop>
    <Pow t={a(6, 24)} p={[0.35, 2.3, -0.1]} text="WORLD CUP!" w={0.8} until={99} sz={80} /><Confetti t={a(6, 21)} p={[0, 2.6, 0]} n={60} /></Snow> },
  // 12. «Officials were furious.»
  { t: start(7), cam: [[0.3, 1.35, 2.0], [0.0, 1.33, 1.8], [0, 1.05, -0.7], [0, 1.05, -0.7], 70, 68], body: <Office board={[[-9, "KOCH: 1ST", BLU, WHT]]}>
    {D([O12a, O12b])}<Pow t={a(7, 2)} p={[0.05, 2.0, -0.2]} text="FURIOUS" w={0.65} until={99} bg={RED} fg={WHT} sz={80} /></Office> },
  // 13. «They banned skating in the first and last 200 meters, and made the courses steeper.»
  { t: a(7, 3) - 0.1, cam: [[-0.4, 1.4, 2.4], [0.2, 1.38, 2.2], [0, 1.4, -1.0], [0.1, 1.4, -1.0], 72, 70], body: <Office board={[[a(7, 4), "NO SKATING", RED, WHT], [a(7, 11), "FIRST & LAST 200 m", RED, WHT]]}>
    {D([O13a, O13b])}<Nope t={a(7, 5)} p={[-0.55, 1.65, -1.9]} k={0.5} />
    <Pop at={a(7, 14)} p={[0.25, 1.62, -1.9]} amt={0.5}><Slope p={[0, 0, 0]} t={a(7, 16)} /></Pop>
    <Pow t={a(7, 17)} p={[0.65, 1.95, -1.85]} text="STEEPER" w={0.55} until={99} sz={80} /></Office> },
  // 14. «It didn't work. Today the whole world skates. Even the Norwegians are on the rink.»
  { t: start(8), bg: SKY, cam: [[-0.6, 1.5, 3.6], [0.5, 1.55, 3.9], [-0.3, 1.0, -0.2], [0.1, 1.05, -0.3], 74, 76], body: <Snow banner="TODAY">
    <Skier a={K14} mode="skate" per={0.55} c={YEL} />{N14.map((n, i) => <Skier key={i} a={n} mode="skate" per={0.6} />)}
    <Pow t={a(8, 1)} p={[-0.6, 2.2, 0]} text="DIDN'T WORK" w={0.8} until={a(8, 3)} bg={INK} fg={YEL} sz={70} />
    <Pop at={a(8, 14)} p={[0.4, 2.35, -0.3]} amt={0.6}><Bubble p={[0, 0, 0]} text="ICE RINK ✓" w={0.8} sz={80} bg={BLU} fg={WHT} /></Pop>
    <Confetti t={a(8, 14)} p={[0, 2.6, 0]} n={50} /></Snow> },
  // 15. «Subscribe and hit like! I've got a lot more interesting stuff for you.»
  { t: start(9), bg: SKY, cam: [[0.3, 1.5, 2.6], [0, 1.45, 2.3], [0, 1.3, -0.3], [0, 1.3, -0.3], 72, 70], body: <Snow finish banner="THANKS FOR WATCHING">
    <Skier a={K15} mode="classic" c={YEL} /><Skier a={N15} mode="classic" />
    <Pop at={a(9, 0) - 0.05} p={[0, 2.12, 0.35]} amt={0.4}><SubBtn t={CLICK} /></Pop><Pop at={a(9, 2)} p={[0, 1.78, 0.35]} amt={0.4}><LikeBtn t={LIKE} /></Pop>
    <group position={[0.15, 1.85, 0.45]}><Hearts t={LIKE} /></group><Cursor t={CLICK} p={[0.38, 2.02, 0.45]} />
    <Confetti t={CLICK} p={[0, 2.6, 0]} n={60} w={1.2} loop /></Snow> },
];

// ===================================================================== субтитры
const Caption: React.FC = () => {
  const f = useCurrentFrame() * (FPS / VFPS);
  const g = plan.groups.find((x) => f >= x.start && f < Math.max(x.end, x.start + 6));
  if (!g) return null;
  const s = spring({ frame: f - g.start, fps: FPS, config: { damping: 11, stiffness: 240, mass: 0.55 } });
  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 330 }}>
      <div style={{ fontFamily, fontWeight: 900, fontSize: 92, lineHeight: 1.05, color: "white", textAlign: "center", maxWidth: 920,
        transform: `scale(${interpolate(s, [0, 1], [0.72, 1])})`, WebkitTextStroke: "16px black", paintOrder: "stroke fill",
        textShadow: "0 6px 0 rgba(0,0,0,0.55)" }}>{g.text}</div>
    </AbsoluteFill>
  );
};

const RF = (t: number) => Math.round(t * VFPS);
export const TOTAL = RF(END);
export const Video: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "black" }}>
    {SHOTS.map((s, i) => {
      const t1 = SHOTS[i + 1]?.t ?? END, from = RF(s.t), to = RF(t1), [p0, p1, l0, l1, f0, f1] = s.cam;
      return (<Sequence key={i} from={from} durationInFrames={to - from}>
        <Scene3D t0={from / VFPS} cam={[[s.t, p0, l0, f0], [t1, p1, l1, f1]]} focus={[0, 1, -1]} light={s.light} bg={s.bg} exposure={1.35}>{s.body}</Scene3D>
      </Sequence>);
    })}
    <Caption />
  </AbsoluteFill>
);
