// РОЛИК «Don't answer the knock»: ночь, дом, стук в дверь. Всё время — в секундах ГОЛОСА.
// Голос и музыка сводятся в .github/workflows/render.yml — здесь только картинка и субтитры.
import React from "react";
import * as THREE from "three";
import { AbsoluteFill, Sequence, interpolate, spring, staticFile, useCurrentFrame } from "remotion";
import { loadFont } from "@remotion/fonts";
import plan from "./plan.json";
import { T } from "./timing";
import { FPS, VFPS, Scene3D, Room, Box, Sign, Shelf, Plant, Bench, Clock, Mirror, Doodle, Actor, CamKey,
  bonkAt, useSec, HIP, HEAD_Z, REST_F, REST_B, LightPreset, canvasTex } from "./kit";

const fontFamily = "Montserrat";
loadFont({ family: fontFamily, url: staticFile("fonts/montserrat-latin-900-normal.woff2"), weight: "900" });
type V3 = [number, number, number];
type K3 = [number, number, number];
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const INK = "#1d1f23", NIGHT = "#0a1230", SNOW = "#dfe9ff";

// ===================================================================== реквизит
const Cyl: React.FC<{ p: V3; r: number; r2?: number; h: number; c: string; rot?: V3; n?: number }> = ({ p, r, r2, h, c, rot = [0, 0, 0], n = 24 }) => (
  <mesh position={p} rotation={rot} castShadow receiveShadow><cylinderGeometry args={[r2 ?? r, r, h, n]} /><meshStandardMaterial color={c} roughness={0.7} /></mesh>);
const Ball: React.FC<{ p: V3; r: number; c: string; s?: V3 }> = ({ p, r, c, s = [1, 1, 1] }) => (
  <mesh position={p} scale={s} castShadow receiveShadow><sphereGeometry args={[r, 20, 14]} /><meshStandardMaterial color={c} roughness={0.85} /></mesh>);
const Glow: React.FC<{ p: V3; s: V3; c: string; k?: number }> = ({ p, s, c, k = 1.4 }) => (
  <mesh position={p}><boxGeometry args={s} /><meshBasicMaterial color={new THREE.Color(c).multiplyScalar(k)} toneMapped={false} /></mesh>);
const Pop: React.FC<{ at: number; p: V3; children: React.ReactNode }> = ({ at, p, children }) => {
  const s = useSec(); const k = s >= at ? bonkAt(s, at, 0.5) : 0.0001;
  return <group position={p} scale={[k, k, k]}>{children}</group>;
};
// дрожание двери от ударов
const knock = (s: number, hits: number[]) => hits.reduce((a, h) => { const d = s - h; return d > 0 && d < 0.5 ? a + Math.exp(-d * 11) * Math.cos(d * 60) : a; }, 0);
// рукописный лист: один и тот же почерк на записке и на списке покупок
const Paper: React.FC<{ p: V3; w: number; h: number; lines: string[]; size: number; bg?: string; rot?: number }> = ({ p, w, h, lines, size, bg = "#fff3b8", rot = 0 }) => {
  const tex = React.useMemo(() => canvasTex(640, Math.round((640 * h) / w), (g) => {
    const H = (640 * h) / w;
    g.fillStyle = bg; g.fillRect(0, 0, 640, H); g.strokeStyle = "#b3261e"; g.fillStyle = "#b3261e"; g.lineCap = "round"; g.lineJoin = "round";
    g.font = `italic 900 ${size}px Montserrat, Arial`; g.textAlign = "center"; g.textBaseline = "middle";
    lines.forEach((t, i) => { g.save(); g.translate(320, ((i + 0.6) * H) / (lines.length + 0.2)); g.rotate((i % 2 ? 1 : -1) * 0.035); g.fillText(t, 0, 0); g.restore(); });
  }), []);
  return (<group position={p} rotation={[0, 0, rot]}>
    <Box p={[0, 0, -0.006]} s={[w + 0.012, h + 0.012, 0.008]} c={INK} line={false} />
    <mesh><planeGeometry args={[w, h]} /><meshStandardMaterial map={tex} emissive="#ffffff" emissiveMap={tex} emissiveIntensity={0.45} /></mesh>
    <Box p={[0, h / 2, 0.004]} s={[0.12, 0.035, 0.004]} c="#8fd3ff" line={false} rot={[0, 0, 0.08]} />
  </group>);
};
const NOTE = ["DON'T", "ANSWER", "THE KNOCK"], LIST = ["MILK", "EGGS", "COCOA", "SOCKS"];

// входная дверь; петли слева, open — угол (рад) внутрь/наружу
const FrontDoor: React.FC<{ p: V3; open?: number; jolt?: number; note?: boolean; hole?: boolean; feet?: boolean; pulse?: number; c?: string }> = ({ p, open = 0, jolt = 0, note, hole, feet, pulse = 1, c = "#b5382f" }) => (
  <group position={p}>
    {[-0.55, 0.55].map((x) => <Box key={x} p={[x, 1.1, 0]} s={[0.12, 2.2, 0.16]} c="#e9e2cf" />)}
    <Box p={[0, 2.24, 0]} s={[1.24, 0.12, 0.16]} c="#e9e2cf" />
    <group position={[-0.49 + jolt * 0.012, 0, 0]} rotation={[0, open + jolt * 0.03, jolt * 0.006]}>
      <Box p={[0.49, 1.08, 0]} s={[0.96, 2.14, 0.07]} c={c} r={0.5} />
      {[0.27, 0.71].flatMap((x) => [0.5, 1.82].map((y) => <Box key={x + "_" + y} p={[x, y, 0.038]} s={[0.32, y < 1 ? 0.62 : 0.36, 0.015]} c="#982c25" />))}
      <Ball p={[0.88, 1.0, 0.07]} r={0.045} c="#f2c230" />
      <Box p={[0.88, 1.17, 0.045]} s={[0.07, 0.1, 0.02]} c="#f2c230" />
      {hole ? <><Cyl p={[0.49, 1.48, 0.045]} r={0.035} h={0.02} c="#f2c230" rot={[Math.PI / 2, 0, 0]} /><Cyl p={[0.49, 1.48, 0.057]} r={0.02} h={0.01} c={INK} rot={[Math.PI / 2, 0, 0]} /></> : null}
      {note ? <group position={[0.49, 1.13, 0.06]} scale={[pulse, pulse, 1]}><Paper p={[0, 0, 0]} w={0.5} h={0.42} lines={NOTE} size={88} rot={-0.04} /></group> : null}
      {feet ? <><Glow p={[0.49, 0.045, 0.04]} s={[0.9, 0.05, 0.01]} c="#9cc4ff" k={1.5} />{[0.36, 0.62].map((x) => <Glow key={x} p={[x, 0.045, 0.048]} s={[0.13, 0.055, 0.01]} c="#05060c" k={1} />)}</> : null}
    </group>
  </group>);
// вид в окно из прихожей: пустой снежный двор
const YardWindow: React.FC<{ p: V3 }> = ({ p }) => {
  const tex = React.useMemo(() => canvasTex(512, 512, (g) => {
    const b = g.createLinearGradient(0, 0, 0, 360); b.addColorStop(0, "#0b1440"); b.addColorStop(1, "#33509a"); g.fillStyle = b; g.fillRect(0, 0, 512, 512);
    g.fillStyle = "#fff"; for (let i = 0; i < 40; i++) g.fillRect((i * 137) % 512, (i * 71) % 250, 3, 3);
    g.beginPath(); g.arc(400, 90, 38, 0, 7); g.fillStyle = "#fff6d0"; g.fill();
    g.fillStyle = "#132a3a"; for (const [x, k] of [[60, 1], [170, 0.7], [470, 0.9]]) { g.beginPath(); g.moveTo(x, 330 - 190 * k); g.lineTo(x - 70 * k, 345); g.lineTo(x + 70 * k, 345); g.fill(); }
    g.fillStyle = "#b9cdf5"; g.beginPath(); g.moveTo(0, 345); g.quadraticCurveTo(250, 310, 512, 350); g.lineTo(512, 512); g.lineTo(0, 512); g.fill();
  }), []);
  return (<group position={p}>
    <Box p={[0, 0, -0.02]} s={[1.14, 1.14, 0.06]} c="#e9e2cf" />
    <mesh position={[0, 0, 0.015]}><planeGeometry args={[1, 1]} /><meshBasicMaterial map={tex} /></mesh>
    <Box p={[0, 0, 0.03]} s={[0.04, 1, 0.03]} c="#e9e2cf" /><Box p={[0, 0, 0.03]} s={[1, 0.04, 0.03]} c="#e9e2cf" />
    <Box p={[0, -0.6, 0.08]} s={[1.3, 0.05, 0.2]} c="#e9e2cf" />
    {[-0.68, 0.68].map((x) => <Box key={x} p={[x, 0, 0.07]} s={[0.26, 1.4, 0.06]} c="#7a3f8e" />)}
    <Box p={[0, 0.74, 0.07]} s={[1.75, 0.04, 0.04]} c="#c8a24a" line={false} />
  </group>);
};
const TableLamp: React.FC<{ p: V3; k?: number }> = ({ p, k = 1 }) => (
  <group position={p}><Cyl p={[0, 0.13, 0]} r={0.05} h={0.26} c="#2f9e9a" />
    <mesh position={[0, 0.34, 0]}><cylinderGeometry args={[0.09, 0.15, 0.18, 20, 1, true]} /><meshStandardMaterial color="#f6e3b0" side={THREE.DoubleSide} emissive="#ffb04a" emissiveIntensity={0.9 * k} /></mesh>
    <pointLight position={[0, 0.35, 0.25]} intensity={2.6 * k} decay={1.4} color="#ffb860" /></group>);

// ===================================================================== дом: гостиная (x −8.6…−3) + арка + прихожая с лестницей (x −3…3)
const ChristmasTree: React.FC<{ p: V3 }> = ({ p }) => { const s = useSec(); return (
  <group position={p}><Cyl p={[0, 0.12, 0]} r={0.16} h={0.24} c="#b5382f" />
    {[0, 1, 2, 3].map((i) => <Cyl key={i} p={[0, 0.55 + i * 0.36, 0]} r={0.58 - i * 0.12} r2={0.06} h={0.55} c={i % 2 ? "#2f7a4a" : "#276a40"} n={10} />)}
    {Array.from({ length: 18 }, (_, i) => { const y = 0.42 + (i / 18) * 1.25, rr = 0.56 * (1 - (y - 0.4) / 1.65), a = i * 1.1 + 0.3;
      return <mesh key={i} position={[Math.sin(a) * rr, y, Math.abs(Math.cos(a)) * rr + 0.04]}><sphereGeometry args={[0.035, 8, 6]} /><meshBasicMaterial color={new THREE.Color(["#ffd23f", "#ff5f5f", "#6fb3ff", "#ff8fe0"][i % 4]).multiplyScalar(0.8 + 0.6 * Math.abs(Math.sin(s * 1.6 + i)))} toneMapped={false} /></mesh>; })}
    <Glow p={[0, 1.98, 0]} s={[0.12, 0.12, 0.05]} c="#ffd23f" k={1.5} />
    {[[-0.35, "#2f6fd6", "#ffd23f"], [0.05, "#d64545", "#f6f3ea"], [0.42, "#8e6bd6", "#7cc243"]].map(([x, c, b], i) => <group key={i} position={[x as number, 0.11 + i * 0.015, 0.5]}><Box p={[0, 0, 0]} s={[0.26, 0.22 + i * 0.03, 0.24]} c={c as string} /><Box p={[0, 0, 0]} s={[0.05, 0.225 + i * 0.03, 0.245]} c={b as string} line={false} /></group>)}
  </group>); };
const Fireplace: React.FC<{ p: V3 }> = ({ p }) => { const s = useSec(); const f = 0.85 + 0.15 * Math.sin(s * 9) * Math.sin(s * 5.3); return (
  <group position={p}><Box p={[0, 0.55, 0]} s={[1.3, 1.1, 0.4]} c="#8a4a3a" /><Box p={[0, 1.14, 0.04]} s={[1.5, 0.09, 0.5]} c="#6e4128" /><Box p={[0, 2.1, -0.06]} s={[0.9, 1.85, 0.26]} c="#7d4234" />
    {Array.from({ length: 9 }, (_, i) => <Box key={i} p={[-0.52 + (i % 2) * 1.04, 0.12 + i * 0.11, 0.205]} s={[0.2, 0.08, 0.01]} c={i % 3 ? "#9c5846" : "#73392c"} line={false} />)}
    <Box p={[0, 0.4, 0.2]} s={[0.76, 0.66, 0.02]} c="#140a0a" />
    {[-0.12, 0.12].map((x) => <Cyl key={x} p={[x, 0.15, 0.24]} r={0.05} h={0.4} c="#5a3018" rot={[0, 0, Math.PI / 2 + x]} />)}
    {[-0.16, 0, 0.15].map((x, i) => <mesh key={x} position={[x, 0.3 + (i % 2) * 0.05, 0.25]} scale={[1, f + (i % 2) * 0.25, 0.4]}><coneGeometry args={[0.1, 0.34, 8]} /><meshBasicMaterial color={i % 2 ? "#ffd23f" : "#ff8a2a"} toneMapped={false} /></mesh>)}
    <pointLight position={[0, 0.5, 0.6]} intensity={2.2 * f} decay={1.5} color="#ff8a3a" />
    {[[-0.5, "#d64545"], [-0.2, "#3f8a4b"], [0.42, "#f2c230"]].map(([x, c], i) => <group key={i} position={[x as number, 0.98, 0.3]}><Box p={[0, 0, 0]} s={[0.12, 0.24, 0.04]} c={c as string} /><Box p={[0.04, -0.12, 0]} s={[0.19, 0.08, 0.04]} c={c as string} line={false} /><Box p={[0, 0.11, 0]} s={[0.14, 0.06, 0.05]} c="#f6f3ea" line={false} /></group>)}
    <Cyl p={[-0.45, 1.28, 0.05]} r={0.035} h={0.2} c="#f6f3ea" /><Glow p={[-0.45, 1.41, 0.05]} s={[0.03, 0.06, 0.03]} c="#ffc04a" k={1.5} />
    <Sign p={[0.0, 1.75, 0.08]} w={0.56} h={0.66} text="ME" bg="#2fe0c8" fg="#14123a" glow={0.2} sz={190} />
    <Cyl p={[0.5, 1.26, 0.05]} r={0.06} h={0.15} c="#2f6fd6" /></group>); };
const SOFA_X = -5.55;
const Living: React.FC = () => { const s = useSec(); const tv = 0.8 + 0.5 * Math.abs(Math.sin(s * 5.1) * Math.sin(s * 3.3 + 1)); return (<>
  <Box p={[-5.8, 1.5, -2.05]} s={[5.6, 3, 0.1]} c="#6a3f58" r={0.85} /><Box p={[-5.8, 0.45, -1.98]} s={[5.6, 0.9, 0.04]} c="#4c2c40" /><Box p={[-5.8, 0.92, -1.95]} s={[5.6, 0.04, 0.05]} c="#e9e2cf" />
  <Box p={[-8.65, 1.5, 0]} s={[0.1, 3, 4]} c="#6a3f58" />
  {/* диван, плед, подушки */}
  <group position={[SOFA_X, 0, -1.5]}>
    <Box p={[0, 0.24, 0.08]} s={[1.9, 0.36, 0.8]} c="#2f7f8a" /><Box p={[0, 0.62, -0.28]} s={[1.9, 0.75, 0.22]} c="#37929e" />
    {[-1.02, 1.02].map((x) => <Box key={x} p={[x, 0.38, 0.06]} s={[0.22, 0.66, 0.84]} c="#286d77" />)}
    {[-0.46, 0.46].map((x) => <Box key={x} p={[x, 0.47, 0.12]} s={[0.88, 0.12, 0.7]} c="#3fa3b0" />)}
    <Box p={[-0.68, 0.7, 0.02]} s={[0.36, 0.36, 0.12]} c="#f2c230" rot={[-0.2, 0, 0.2]} /><Box p={[0.7, 0.7, 0.02]} s={[0.36, 0.36, 0.12]} c="#e46b2b" rot={[-0.2, 0, -0.15]} />
    <Box p={[0.62, 0.55, 0.2]} s={[0.5, 0.05, 0.72]} c="#d64545" rot={[0, 0.1, 0]} /><Box p={[0.62, 0.36, 0.5]} s={[0.5, 0.34, 0.04]} c="#b5382f" rot={[0, 0.1, 0]} /></group>
  <Sign p={[-5.95, 1.95, -1.98]} w={0.5} h={0.64} text="♥" bg="#e46b2b" fg="#fff3d8" glow={0.2} sz={230} /><Sign p={[-5.3, 2.05, -1.98]} w={0.42} h={0.42} text="HOME" bg="#ffd23f" fg={INK} glow={0.2} sz={130} /><Sign p={[-5.3, 1.6, -1.98]} w={0.42} h={0.3} text="SWEET" bg="#f6f3ea" fg={INK} glow={0.2} sz={110} />
  <Clock p={[-4.72, 2.2, -1.97]} hh={3} mm={0} r={0.2} />
  {/* торшер, столик с попкорном, ковёр, тапки */}
  <Cyl p={[-4.3, 0.75, -1.65]} r={0.02} h={1.5} c={INK} /><Cyl p={[-4.3, 0.02, -1.65]} r={0.15} h={0.04} c={INK} /><mesh position={[-4.3, 1.56, -1.65]}><cylinderGeometry args={[0.12, 0.22, 0.28, 20, 1, true]} /><meshStandardMaterial color="#f6e3b0" side={THREE.DoubleSide} emissive="#ffb04a" emissiveIntensity={0.9} /></mesh><pointLight position={[-4.3, 1.5, -1.2]} intensity={2.6} decay={1.4} color="#ffb860" />
  <Box p={[-5.8, 0.008, -0.6]} s={[2.6, 0.012, 1.5]} c="#d9b36a" line={false} /><Box p={[-5.8, 0.012, -0.6]} s={[2.2, 0.012, 1.15]} c="#a8434a" line={false} />
  <Box p={[-6.35, 0.34, -0.55]} s={[0.7, 0.05, 0.45]} c="#8e5a36" />{[-6.62, -6.08].map((x) => <Box key={x} p={[x, 0.16, -0.55]} s={[0.05, 0.32, 0.38]} c="#6e4128" line={false} />)}
  <Cyl p={[-6.45, 0.45, -0.55]} r={0.08} r2={0.12} h={0.17} c="#d64545" />{[0, 1, 2, 3, 4].map((i) => <Ball key={i} p={[-6.45 + Math.sin(i * 1.3) * 0.06, 0.56, -0.55 + Math.cos(i * 1.3) * 0.06]} r={0.04} c="#fff3d0" />)}<Box p={[-6.18, 0.375, -0.5]} s={[0.07, 0.03, 0.2]} c={INK} rot={[0, 0.4, 0]} />
  {/* отсвет телевизора */}
  <pointLight position={[-5.6, 1.2, 1.4]} intensity={1.8 * tv} decay={1.3} color="#8fb8ff" />
  <Fireplace p={[-7.35, 0, -1.8]} />
  <ChristmasTree p={[-3.62, 0, -1.45]} />
  {/* кухонный уголок */}
  <Box p={[-8.35, 0.9, -0.6]} s={[0.55, 1.8, 0.6]} c="#e8ecf0" r={0.4} /><Box p={[-8.06, 1.2, -0.42]} s={[0.03, 0.4, 0.04]} c="#8d939b" /><Box p={[-8.35, 0.45, 0.4]} s={[0.55, 0.9, 1.3]} c="#3f8a4b" /><Box p={[-8.35, 0.92, 0.4]} s={[0.6, 0.05, 1.35]} c="#f6f3ea" />
  {/* арка в прихожую */}
  <Box p={[-3.0, 1.5, -1.68]} s={[0.14, 3, 0.64]} c="#54566a" /><Box p={[-3.0, 1.1, -1.34]} s={[0.2, 2.2, 0.08]} c="#e9e2cf" /><Box p={[-3.0, 2.62, 0.2]} s={[0.14, 0.76, 3.2]} c="#54566a" /><Box p={[-3.0, 2.22, 0.2]} s={[0.2, 0.08, 3.2]} c="#e9e2cf" />
</>); };
const Stairs: React.FC = () => (<>
  {Array.from({ length: 8 }, (_, i) => <React.Fragment key={i}><Box p={[-1.83 - i * 0.145, 0.15 * (i + 1), -1.68]} s={[0.145, 0.3 * (i + 1), 0.6]} c={i % 2 ? "#7a4a2c" : "#85522f"} /><Box p={[-1.82 - i * 0.145, 0.3 * (i + 1) + 0.012, -1.68]} s={[0.17, 0.025, 0.36]} c="#b5382f" line={false} /></React.Fragment>)}
  {Array.from({ length: 7 }, (_, i) => <Box key={i} p={[-1.83 - i * 0.145, 0.3 * (i + 1) + 0.3, -1.36]} s={[0.03, 0.6, 0.03]} c="#e9e2cf" line={false} />)}
  <Box p={[-2.27, 1.83, -1.36]} s={[2.15, 0.06, 0.06]} c="#5a3420" rot={[0, 0, -1.12]} /><Box p={[-1.74, 0.5, -1.36]} s={[0.1, 1.0, 0.1]} c="#5a3420" /><Ball p={[-1.74, 1.05, -1.36]} r={0.07} c="#f2c230" />
</>);
const Hall: React.FC<{ hits?: number[]; note?: boolean; feet?: boolean; full?: boolean; pulse?: [number, number]; lamp?: (s: number) => number; children?: React.ReactNode }> = ({ hits = [], note = true, feet, full, pulse = [1e9, 1e9], lamp, children }) => {
  const s = useSec(); const j = knock(s, hits); const k = lamp ? lamp(s) : 1; const lp = bonkAt(s, pulse[0], 0.45);
  return (<>
    {/* пол и потолок на весь дом, стены прихожей */}
    <Box p={[-2.8, -0.05, 0]} s={[11.8, 0.1, 4.4]} c="#5a3a26" line={false} r={0.8} />{Array.from({ length: 9 }, (_, i) => <Box key={i} p={[-2.8, 0.002, -1.8 + i * 0.45]} s={[11.8, 0.004, 0.012]} c="#3e2718" line={false} />)}
    <Box p={[-2.8, 3.05, 0]} s={[11.8, 0.1, 4.4]} c="#3a4258" />
    <Box p={[0, 1.5, -2.05]} s={[6, 3, 0.1]} c="#3f6b78" r={0.85} /><Box p={[3.05, 1.5, 0]} s={[0.1, 3, 4]} c="#3f6b78" /><Box p={[0, 0.45, -1.98]} s={[6, 0.9, 0.04]} c="#2b4a58" /><Box p={[0, 0.92, -1.95]} s={[6, 0.04, 0.05]} c="#e9e2cf" />
    {full ? <Living /> : <Box p={[-3.05, 1.5, 0]} s={[0.1, 3, 4]} c="#3f6b78" />}
    <Stairs />
    <FrontDoor p={[0.75, 0, -1.93]} jolt={j} note={note} hole feet={feet} pulse={bonkAt(s, pulse[1], 0.3)} />
    <Box p={[0.75, 0.012, -1.35]} s={[1.0, 0.02, 0.55]} c="#8a6a3a" />
    <Box p={[0.75, 0.025, -1.35]} s={[0.8, 0.004, 0.38]} c="#a8844e" line={false} />
    <YardWindow p={[-1.02, 1.5, -1.96]} />
    <Clock p={[1.62, 2.3, -1.97]} hh={3} mm={0} r={0.17} />
    {/* вешалка с одеждой и обувь */}
    <Box p={[2.1, 1.62, -1.95]} s={[0.9, 0.08, 0.05]} c="#7a4a2c" /><Box p={[2.1, 1.9, -1.88]} s={[1.0, 0.04, 0.24]} c="#7a4a2c" /><Cyl p={[1.85, 2.0, -1.88]} r={0.1} h={0.16} c="#e46b2b" /><Cyl p={[1.85, 1.94, -1.88]} r={0.16} h={0.02} c="#e46b2b" /><Box p={[2.3, 2.01, -1.88]} s={[0.4, 0.18, 0.2]} c="#c9a070" />
    {[["#d99a2e", 1.82], ["#3f8a4b", 2.12], ["#8e6bd6", 2.4]].map(([c, x], i) => <Box key={i} p={[x as number, 1.2 - (i % 2) * 0.04, -1.86]} s={[0.24, 0.78, 0.12]} c={c as string} rot={[0, 0, (i - 1) * 0.04]} />)}
    {[1.75, 1.92, 2.2, 2.37].map((x, i) => <Box key={x} p={[x, 0.05, -1.65]} s={[0.11, 0.1, 0.26]} c={i < 2 ? "#d64545" : "#2f6fd6"} rot={[0, (i % 2 ? 1 : -1) * 0.08, 0]} />)}
    {/* комод под окном */}
    <Box p={[-0.95, 0.36, -1.72]} s={[1.3, 0.72, 0.42]} c="#8e5a36" />
    {[-1.27, -0.63].flatMap((x) => [0.22, 0.52].map((y) => <React.Fragment key={x + "_" + y}><Box p={[x, y, -1.5]} s={[0.56, 0.25, 0.015]} c="#a56c43" /><Ball p={[x, y, -1.48]} r={0.02} c="#f2c230" /></React.Fragment>))}
    <TableLamp p={[-1.42, 0.72, -1.7]} k={k} />
    <Plant p={[-0.45, 0.72, -1.75]} h={0.28} />
    <Box p={[-0.95, 0.76, -1.66]} s={[0.22, 0.06, 0.28]} c="#d64545" rot={[0, 0.3, 0]} /><Box p={[-0.95, 0.81, -1.66]} s={[0.2, 0.04, 0.25]} c="#f2c230" rot={[0, -0.1, 0]} />
    <Cyl p={[-0.72, 0.75, -1.58]} r={0.07} h={0.04} c="#2fe0c8" /><Box p={[-0.72, 0.785, -1.58]} s={[0.09, 0.012, 0.03]} c="#f2c230" rot={[0, 0.5, 0.1]} line={false} />
    {/* список покупок тем же почерком */}
    <group position={[-0.02, 1.5, -1.95]} scale={[lp, lp, 1]}><Paper p={[0, 0, 0]} w={0.25} h={0.36} lines={LIST} size={118} bg="#f6f3ea" rot={0.03} /></group>
    {/* люстра */}
    <group position={[0, 2.95, -0.7]} rotation={[0, 0, j * 0.12 + Math.sin(s * 2) * 0.03]}><Box p={[0, -0.18, 0]} s={[0.02, 0.36, 0.02]} c={INK} line={false} /><mesh position={[0, -0.42, 0]}><coneGeometry args={[0.24, 0.2, 20, 1, true]} /><meshStandardMaterial color="#c8a24a" side={THREE.DoubleSide} emissive="#ffb04a" emissiveIntensity={0.5 * k} /></mesh></group>
    <Cyl p={[1.5, 0.22, -1.75]} r={0.1} h={0.44} c="#2f6fd6" /><Box p={[1.52, 0.5, -1.75]} s={[0.03, 0.7, 0.03]} c="#ff5fa2" rot={[0, 0, -0.12]} line={false} />
    <Bench p={[2.65, 0, -0.5]} rotY={-Math.PI / 2} w={1.2} c="#a56c43" /><Mirror p={[2.98, 1.5, -0.6]} scale={0.0001} />
    <Box p={[0, 0.006, -0.5]} s={[3.0, 0.01, 1.2]} c="#7a3f8e" line={false} /><Box p={[0, 0.009, -0.5]} s={[2.6, 0.01, 0.85]} c="#c98a4e" line={false} />
    <pointLight position={[0.9, 2.3, 0.4]} intensity={2.4 * k} decay={1.3} color="#ffcf90" />
    {children}
  </>);
};

// ===================================================================== улица
const Snowfall: React.FC<{ n?: number }> = ({ n = 110 }) => {
  const s = useSec();
  return <>{Array.from({ length: n }, (_, i) => {
    const y = 3.4 - ((s * (0.35 + (i % 5) * 0.07) + i * 0.317) % 3.4);
    return <mesh key={i} position={[-3.2 + ((i * 0.6180339) % 1) * 6.4 + Math.sin(s + i) * 0.08, y, -0.9 + ((i * 0.4142135) % 1) * 1.7]}><sphereGeometry args={[0.012 + (i % 3) * 0.004, 6, 5]} /><meshBasicMaterial color="#ffffff" /></mesh>;
  })}</>;
};
const Tree: React.FC<{ p: V3; k?: number }> = ({ p, k = 1 }) => (
  <group position={p} scale={[k, k, k]}><Cyl p={[0, 0.25, 0]} r={0.1} h={0.5} c="#5a3a26" />
    {[0, 1, 2].map((i) => <group key={i}><Cyl p={[0, 0.8 + i * 0.5, 0]} r={0.75 - i * 0.18} r2={0.05} h={0.8} c="#1f5a4a" n={9} /><Cyl p={[0, 1.02 + i * 0.5, 0]} r={0.36 - i * 0.09} r2={0.05} h={0.4} c={SNOW} n={9} /></group>)}</group>);
const Sky: React.FC<{ z: number }> = ({ z }) => (<>
  {Array.from({ length: 60 }, (_, i) => <mesh key={i} position={[-8 + ((i * 0.618) % 1) * 16, 1.8 + ((i * 0.414) % 1) * 7, z]}><sphereGeometry args={[0.025, 5, 4]} /><meshBasicMaterial color="#ffffff" /></mesh>)}
  <mesh position={[2.8, 5.0, z]}><sphereGeometry args={[0.5, 24, 16]} /><meshBasicMaterial color={[1.3, 1.25, 1.05]} toneMapped={false} /></mesh>
</>);
const Fence: React.FC<{ z: number }> = ({ z }) => (<>
  {Array.from({ length: 19 }, (_, i) => <React.Fragment key={i}><Box p={[-4 + i * 0.44, 0.4, z]} s={[0.13, 0.8, 0.05]} c="#c9b79a" /><Box p={[-4 + i * 0.44, 0.83, z]} s={[0.16, 0.06, 0.09]} c="#f4f8ff" line={false} /></React.Fragment>)}
  <Box p={[0, 0.55, z - 0.04]} s={[8.4, 0.08, 0.04]} c="#a8947a" /></>);
const StreetLight: React.FC<{ p: V3 }> = ({ p }) => (
  <group position={p}><Box p={[0, 1.3, 0]} s={[0.08, 2.6, 0.08]} c="#2a2d33" /><Box p={[0.18, 2.6, 0]} s={[0.45, 0.06, 0.08]} c="#2a2d33" /><Glow p={[0.34, 2.53, 0]} s={[0.2, 0.06, 0.14]} c="#ffd890" /><pointLight position={[0.34, 2.3, 0.1]} intensity={6} decay={1.4} color="#ffcf80" /></group>);
const WARM = "#f0b060";
const Gable: React.FC<{ z: number; c: string }> = ({ z, c }) => {
  const sh = React.useMemo(() => { const q = new THREE.Shape(); q.moveTo(-3.5, 3.0); q.lineTo(3.5, 3.0); q.lineTo(0, 5.1); q.closePath(); return q; }, []);
  return <mesh position={[0, 0, z]}><shapeGeometry args={[sh]} /><meshStandardMaterial color={c} roughness={0.85} side={THREE.DoubleSide} /></mesh>;
};
// фасад (стена z = −1.2): дверь слева, настоящее окно справа, за ним тёплая прихожая
const Outside: React.FC<{ open?: number; jolt?: number; inside?: React.ReactNode; lurker?: boolean; children?: React.ReactNode }> = ({ open = 0, jolt = 0, inside, lurker, children }) => {
  const Z = -1.2, c = "#4f6f9e";
  return (<>
    <Box p={[0, -0.05, 0.5]} s={[30, 0.1, 26]} c={SNOW} line={false} r={0.95} />
    {/* стена с проёмами: дверь x −1.3…−0.2, окно x 0.2…1.5, y 0.7…1.85 */}
    <Box p={[-2.3, 1.45, Z]} s={[2.0, 2.9, 0.14]} c={c} /><Box p={[-0.75, 2.6, Z]} s={[1.1, 0.6, 0.14]} c={c} line={false} />
    <Box p={[0.0, 1.45, Z]} s={[0.4, 2.9, 0.14]} c={c} line={false} /><Box p={[2.5, 1.45, Z]} s={[2.0, 2.9, 0.14]} c={c} />
    <Box p={[0.85, 0.35, Z]} s={[1.3, 0.7, 0.14]} c={c} line={false} /><Box p={[0.85, 2.375, Z]} s={[1.3, 1.05, 0.14]} c={c} line={false} />
    {Array.from({ length: 8 }, (_, i) => <React.Fragment key={i}><Box p={[-2.35, 0.3 + i * 0.36, Z + 0.075]} s={[1.9, 0.015, 0.01]} c="#3a5580" line={false} /><Box p={[2.55, 0.3 + i * 0.36, Z + 0.075]} s={[1.9, 0.015, 0.01]} c="#3a5580" line={false} /></React.Fragment>)}
    {/* рама окна, подоконник со снегом, ставни */}
    <Box p={[0.85, 1.275, Z + 0.06]} s={[0.04, 1.15, 0.04]} c="#f6f3ea" line={false} />
    {[0.18, 1.52].map((x) => <Box key={x} p={[x, 1.275, Z + 0.07]} s={[0.07, 1.25, 0.08]} c="#f6f3ea" />)}<Box p={[0.85, 1.88, Z + 0.07]} s={[1.42, 0.07, 0.08]} c="#f6f3ea" />
    <Box p={[0.85, 0.67, Z + 0.13]} s={[1.5, 0.06, 0.2]} c="#f6f3ea" /><Ball p={[0.85, 0.71, Z + 0.14]} r={0.1} s={[6.8, 0.5, 0.9]} c="#f4f8ff" />
    <Box p={[1.78, 1.275, Z + 0.09]} s={[0.36, 1.2, 0.05]} c="#b5382f" />
    {/* крыша, сосульки, фонарь, номер, веранда */}
    <Box p={[0, 2.98, Z + 0.35]} s={[7.2, 0.14, 1.0]} c="#4a3340" /><Box p={[0, 3.1, Z + 0.35]} s={[7.2, 0.14, 1.02]} c="#f4f8ff" line={false} />
    {Array.from({ length: 16 }, (_, i) => <Cyl key={i} p={[-3.0 + i * 0.4, 2.82 - (i % 3) * 0.03, Z + 0.82]} r={0.003} r2={0.025} h={0.18 + (i % 3) * 0.08} c="#cfe6ff" n={6} />)}
    <Box p={[-0.02, 1.8, Z + 0.12]} s={[0.1, 0.2, 0.1]} c={INK} /><Glow p={[-0.02, 1.79, Z + 0.14]} s={[0.07, 0.13, 0.09]} c="#ffd27a" /><pointLight position={[-0.02, 1.85, Z + 0.55]} intensity={2.6} decay={1.4} color="#ffc070" />
    <Sign p={[-1.62, 1.6, Z + 0.09]} w={0.26} h={0.2} text="13" bg="#f6f3ea" fg={INK} glow={0.2} sz={280} />
    <Box p={[-0.75, 0.04, Z + 0.5]} s={[1.6, 0.1, 0.9]} c="#8e5a36" /><Box p={[-0.75, 0.1, Z + 0.42]} s={[0.8, 0.02, 0.4]} c="#8a6a3a" />
    <FrontDoor p={[-0.75, 0.05, Z]} open={open} jolt={jolt} />
    {/* второй этаж: фронтон, скаты, чердачное окно, труба */}
    <Gable z={Z + 0.07} c="#46648f" />
    {[-1, 1].map((k) => <React.Fragment key={k}><Box p={[k * 1.87, 4.22, Z + 0.2]} s={[4.5, 0.14, 1.1]} c="#4a3340" rot={[0, 0, -k * 0.538]} /><Box p={[k * 1.93, 4.34, Z + 0.2]} s={[4.5, 0.12, 1.14]} c="#f4f8ff" rot={[0, 0, -k * 0.538]} line={false} /></React.Fragment>)}
    <Box p={[0, 3.92, Z + 0.1]} s={[0.9, 0.9, 0.06]} c="#f6f3ea" /><Glow p={[0, 3.92, Z + 0.14]} s={[0.74, 0.74, 0.02]} c="#c98a3a" k={0.9} />
    {lurker ? <><Glow p={[0.19, 3.75, Z + 0.155]} s={[0.17, 0.4, 0.004]} c="#07060a" k={1} /><mesh position={[0.19, 4.06, Z + 0.158]}><circleGeometry args={[0.15, 24]} /><meshBasicMaterial color="#07060a" /></mesh>
      {[-0.05, 0.05].map((x) => <mesh key={x} position={[0.19 + x * 1.2, 4.07, Z + 0.162]}><circleGeometry args={[0.022, 12]} /><meshBasicMaterial color="#ffffff" /></mesh>)}</> : null}
    <Box p={[0, 3.92, Z + 0.17]} s={[0.04, 0.78, 0.02]} c="#f6f3ea" line={false} /><Box p={[0, 3.92, Z + 0.17]} s={[0.78, 0.04, 0.02]} c="#f6f3ea" line={false} />
    <Box p={[2.1, 4.75, Z - 0.1]} s={[0.5, 1.3, 0.5]} c="#8a4630" /><Box p={[2.1, 5.43, Z - 0.1]} s={[0.6, 0.1, 0.6]} c="#f4f8ff" />
    {/* гирлянда под крышей */}
    {Array.from({ length: 22 }, (_, i) => <mesh key={i} position={[-3.4 + i * 0.324, 2.84 - Math.abs(Math.sin(i * 1.05)) * 0.09, Z + 0.88]}><sphereGeometry args={[0.032, 8, 6]} /><meshBasicMaterial color={new THREE.Color(["#ffd23f", "#ff5f5f", "#5fd08a", "#6fb3ff"][i % 4]).multiplyScalar(1.3)} toneMapped={false} /></mesh>)}
    {/* венок на двери */}
    {open < 0.05 ? <mesh position={[-0.75, 1.62, Z + 0.09]}><torusGeometry args={[0.13, 0.04, 8, 20]} /><meshStandardMaterial color="#2f7a4a" /></mesh> : null}
    {open < 0.05 ? <Ball p={[-0.75, 1.5, Z + 0.13]} r={0.035} c="#d64545" /> : null}
    {/* внутри */}
    <Box p={[0, 1.4, -3.1]} s={[6, 2.9, 0.1]} c={WARM} e="#d98a3a" ei={0.35} /><Box p={[0, -0.02, -2.2]} s={[6, 0.06, 1.8]} c="#7a4a2c" line={false} />
    <Sign p={[0.45, 1.75, -3.03]} w={0.34} h={0.34} text="♥" bg="#e46b2b" fg="#fff3d8" glow={0.3} sz={320} /><Shelf p={[1.55, 0, -2.85]} w={0.9} h={1.8} />
    <pointLight position={[0.6, 2.2, -2.0]} intensity={5} decay={1.2} color="#ffc070" />
    {inside}
    {/* двор */}
    <Tree p={[-3.1, 0, -0.6]} k={1.1} /><Tree p={[3.3, 0, -0.4]} k={1.25} />
    <Ball p={[2.5, 0.05, -0.6]} r={0.4} s={[1.5, 0.6, 1]} c={SNOW} /><Ball p={[-2.1, 0.02, -0.7]} r={0.35} s={[1.4, 0.6, 1]} c={SNOW} />
    {/* снеговик */}
    <group position={[2.35, 0, -0.15]}><Ball p={[0, 0.24, 0]} r={0.27} c="#f4f8ff" /><Ball p={[0, 0.62, 0]} r={0.19} c="#f4f8ff" /><Cyl p={[0, 0.6, 0.24]} r={0.03} r2={0.004} h={0.16} c="#e46b2b" rot={[Math.PI / 2, 0, 0]} />
      {[-0.06, 0.06].map((x) => <Ball key={x} p={[x, 0.68, 0.17]} r={0.02} c={INK} />)}<Cyl p={[0, 0.84, 0]} r={0.14} h={0.16} c={INK} /><Cyl p={[0, 0.77, 0]} r={0.21} h={0.02} c={INK} /><Box p={[0, 0.46, 0.1]} s={[0.34, 0.07, 0.24]} c="#d64545" line={false} /></group>
    <Snowfall />
    {children}
  </>);
};
// двор глазами того, кто смотрит в глазок
const YardView: React.FC = () => (<>
  <Box p={[0, -0.05, -3]} s={[18, 0.1, 14]} c={SNOW} line={false} r={0.95} />
  <Box p={[0, 0.02, 0.2]} s={[1.6, 0.1, 1.0]} c="#8e5a36" />
  <Fence z={-3.2} /><Sky z={-9} /><Tree p={[-2.4, 0, -4.2]} k={1.5} /><Tree p={[2.7, 0, -4.6]} k={1.7} /><Tree p={[-4.3, 0, -5]} k={1.8} />
  <StreetLight p={[1.5, 0, -2.7]} />
  <Box p={[-1.3, 0.5, -2.4]} s={[0.07, 1.0, 0.07]} c="#7a4a2c" /><Box p={[-1.3, 1.05, -2.4]} s={[0.3, 0.24, 0.4]} c="#d64545" /><Ball p={[-1.3, 1.18, -2.4]} r={0.15} s={[1.1, 0.4, 1.3]} c="#f4f8ff" />
  <pointLight position={[0.3, 1.9, 1.0]} intensity={2.6} decay={1.4} color="#ffc070" /><Snowfall n={80} />
</>);
const Peephole: React.FC = () => (<AbsoluteFill style={{ background: "radial-gradient(circle 620px at 50% 43%, rgba(0,0,0,0) 72%, rgba(20,10,4,0.65) 86%, #050306 97%)" }} />);

// ===================================================================== герои
const ME = { body: "#6fb3e6", hair: "spiky" as const, stripes: "#f6f3ea" };
const IT = { body: "#587a93", hair: "spiky" as const, stripes: "#b9c2bd", creepy: true };   // двойник: бледный, не моргает
const MUG = "#ff5fa2";
const CUP: [number, number] = [-0.2, HIP + 0.3];
const D = (as: Actor[]) => as.map((a, i) => <Doodle key={i} a={a} />);
const still = (t: number, p: [number, number]): K3[] => [[t, ...p]];
const knocking = (hits: number[], x = 0.34, z = HIP + 0.62): K3[] => [[hits[0] - 0.4, ...REST_B], ...hits.flatMap((h) => [[h - 0.12, x - 0.1, z - 0.02], [h, x, z], [h + 0.1, x - 0.1, z - 0.02]] as K3[])];
const hold = { handF: still(0, CUP), mug: MUG };
const wave = (t0: number, t1: number, s: 1 | -1): K3[] => { const r: K3[] = []; for (let t = t0, i = 0; t < t1; t += 0.2, i++) r.push([t, s * (0.28 + (i % 2) * 0.16), HEAD_Z - 0.1 + (i % 2) * 0.14]); return r; };

type Shot = { t0: number; t1: number; cam: CamKey[]; focus: V3; light?: LightPreset; bg?: string; soft?: boolean; body: React.ReactNode; over?: React.ReactNode };
const cam2 = (t0: number, t1: number, a: V3, c: V3, la: V3, lc: V3, f0 = 72, f1 = 68): CamKey[] => [[t0 - 0.4, a, la, f0], [t1 + 0.1, c, lc, f1]];
const N = { light: "dark" as LightPreset, bg: NIGHT };

// 1–3: гостиная → дверь → герой один
const SIT: V3 = [SOFA_X, 0.24, -1.2];
const A1: Actor = { pos: SIT, seed: 1, look: ME, ...hold, lean: [[0, 0.04, 0]], expr: [[-5, "blank"], [0.75, "realize"]] };
const A1b: Actor = { pos: SIT, seed: 1, look: ME, ...hold, lean: [[T.s1c, -0.1, 0], [T.alone, 0.05, 0]], expr: [[-5, "terror"], [T.s1c + 0.45, "nervous"], [T.alone, "realize"]] };
// 5: выглядывает из окна
const A2: Actor = { pos: [0.72, 0.1, -1.85], seed: 1, look: ME, lean: [[T.s2b, -0.1, 0], [T.prints + 0.4, 0.14, 0]], expr: [[-5, "nervous"], [T.prints + 0.4, "stern"], [7.2, "nervous"]] };
// 6: идёт из гостиной к двери одним проездом
const W0 = T.walk, W1 = T.s3 + 1.1, X0 = -4.95, X1 = 0.0;
const A3: Actor = { pos: [0, 0, 0], seed: 1, look: ME, ...hold, walk: [[W0, X0, -0.55], [W1, X1, -1.05]],
  expr: [[-5, "nervous"], [T.knocking2, "terror"], [T.knocking2 + 0.5, "nervous"], [T.note, "realize"], [T.dont, "terror"], [T.dont + 1.0, "nervous"]], lean: [[W0, 0.1, 0], [W1 - 0.3, 0.1, 0], [W1, 0, 0], [T.dont, -0.1, 0]] };
const ease = (k: number) => k * k * (3 - 2 * k);
const WALKCAM: CamKey[] = Array.from({ length: 13 }, (_, i) => { const u = i / 12, x = X0 + (X1 - X0) * ease(u);
  return [W0 + (W1 - W0) * u, [x + 0.1 + 0.1 * u, 1.35, 1.75 - 0.35 * u], [x + 0.25, 1.14 , -1.3], 73] as CamKey; });
const A4: Actor = { pos: [0.02, 0, -0.95], seed: 1, look: ME, lean: [[T.s4, 0, 0], [T.remember, -0.08, 0]],
  handF: [[T.s4, ...REST_F], [T.remember - 0.2, ...REST_F], [T.remember, -0.34, HEAD_Z + 0.08]], expr: [[-5, "blank"], [T.remember, "nervous"]] };
const A5: Actor = { pos: [-0.1, 0, -0.7], seed: 1, look: ME, lean: [[T.k2, 0, 0], [T.k2 + 0.12, -0.16, 0]], expr: [[-5, "nervous"], [T.k2, "terror"]], handB: [[T.k2, ...REST_B], [T.k2 + 0.12, 0.36, HEAD_Z - 0.1]], handF: [[T.k2, ...REST_F], [T.k2 + 0.12, -0.36, HEAD_Z - 0.1]] };
const A5c: Actor = { pos: [0.05, 0, -1.1], seed: 1, look: ME, lean: [[T.k3, 0, 0], [T.k3 + 0.12, -0.18, 0]], expr: [[-5, "nervous"], [T.k3, "terror"]] };
const A5d: Actor = { pos: [0.1, 0, -1.0], seed: 1, look: ME, walk: [[T.look, 0.1, -0.95], [T.peep, 0.42, -1.4]], lean: [[T.look, 0, 0], [T.peep, 0.16, 0]], expr: [[-5, "nervous"], [T.look, "stern"], [T.peep, "nervous"]] };
// глазок: далеко у забора → вплотную
const B0: Actor = { pos: [0.25, 0, -2.35], seed: 4, look: IT, expr: [[-5, "stare"]], tiltK: [[T.see, 0.12, 0]] };
const B5: Actor = { pos: [0, 0.07, 0.1], seed: 4, look: IT, shake: [[T.shaking, T.s7]], tiltK: [[T.you, 0, 0], [T.pajamas, 0, 0], [T.pajamas + 0.25, 0.24, 0], [T.face, 0.24, 0], [T.face + 0.25, -0.2, 0], [T.shaking, 0, 0]],
  expr: [[-5, "stare"], [T.shaking, "nervous"], [T.dontopen, "terror"]],
  handF: [[T.see, ...REST_F], [T.shaking - 0.2, ...REST_F], ...wave(T.shaking, T.s7 + 0.5, -1)], handB: [[T.see, ...REST_B], [T.shaking - 0.2, ...REST_B], ...wave(T.shaking, T.s7 + 0.5, 1)], talk: [[T.dontopen, T.s7]] };
const A7: Actor = { pos: [-0.6, 0.08, -0.6], seed: 1, look: ME, walk: [[T.s7 + 0.1, -0.72, -1.75], [T.nobody, -0.4, -0.6]], expr: [[-5, "nervous"], [T.s7 + 0.6, "stern"]] };
const A7c: Actor = { pos: [-0.35, 0.08, -0.45], seed: 1, look: ME, expr: [[-5, "blank"], [T.locks, "terror"]], lean: [[T.then, 0.1, 0], [T.locks, 0, 0], [T.locks + 0.15, -0.16, 0]],
  handF: [[T.locks, ...REST_F], [T.locks + 0.15, -0.38, HEAD_Z]], handB: [[T.locks, ...REST_B], [T.locks + 0.15, 0.38, HEAD_Z]] };
const HITS8 = [T.knock8, T.knock8 + 0.22, T.knock8 + 0.44];
const A8: Actor = { pos: [-0.2, 0.05, -0.35], seed: 1, look: ME, expr: [[-5, "nervous"], [T.someone, "realize"], [T.drinking + 0.4, "terror"]] };
const A8c: Actor = { pos: [-0.78, 0.05, -0.6], seed: 1, look: ME, expr: [[-5, "terror"]], handB: knocking(HITS8) };
const B8: Actor = { pos: [0.82, 0.12, -1.75], seed: 4, look: IT, mug: MUG, handF: [[T.s8, ...CUP], [T.drinking - 0.2, ...CUP], [T.drinking, -0.1, HEAD_Z - 0.22], [T.cocoa, -0.1, HEAD_Z - 0.22], [T.cocoa + 0.3, ...CUP]],
  expr: [[-5, "stare"], [T.cocoa + 0.3, "creep"]] };
const B8b: Actor = { pos: [0.6, 0.12, -1.55], seed: 4, look: IT, ...hold, expr: [[-5, "stare"], [T.he + 0.35, "creep"], [T.face8, "creepmax"]], tiltK: [[T.he, 0, 0], [T.face8 - 0.1, 0, 0], [T.face8 + 0.2, 0.3, 0]] };
const B8c: Actor = { pos: [0.82, 0.12, -1.75], seed: 4, look: IT, ...hold, expr: [[-5, "creepmax"]], tiltK: [[0, 0.2, 0]], handB: [[T.so - 0.2, 0.28, HEAD_Z], [T.so, 0.4, HEAD_Z], [T.so + 0.25, 0.28, HEAD_Z + 0.04], [T.so + 0.5, 0.4, HEAD_Z], [T.so + 0.75, 0.28, HEAD_Z + 0.04], [T.so + 1.0, 0.38, HEAD_Z]] };
const A9: Actor = { pos: [-0.12, 0, -0.45], seed: 4, look: IT, ...hold, expr: [[-5, "creep"], [T.sub + 0.2, "creepmax"], [T.before, "creep"]], tiltK: [[T.s9, 0, 0], [T.before, 0, 0], [T.before + 0.4, 0.18, 0]], handB: [[T.s9, ...REST_B], [T.like, 0.38, HEAD_Z + 0.1], [T.before, 0.38, HEAD_Z + 0.1], [T.before + 0.3, ...REST_B]] };
const A9b: Actor = { pos: [0, 0, -0.3], seed: 4, look: IT, expr: [[-5, "stare"], [T.yours, "creepmax"]], tiltK: [[T.s9b, 0.1, 0], [T.yours - 0.05, 0.1, 0], [T.yours + 0.15, -0.28, 0]] };
const flicker = (s: number) => (s > T.knocks9 ? (Math.sin(s * 47) > 0.1 ? 0.12 : 0.9) : 1);
const jolt = (hits: number[]) => (s: number) => (hits.some((h) => s > h && s < h + 0.22) ? 0.25 : 1);

const Porch: React.FC<{ a: Actor }> = ({ a }) => { const s = useSec();
  const o = interpolate(s, [T.s7, T.s7 + 0.5, T.locks - 0.18, T.locks], [0.2, 1.75, 1.75, 0], clamp);
  return <Outside open={o} jolt={knock(s, [T.locks])}>{D([a])}</Outside>; };
const KnockShot: React.FC = () => { const s = useSec(); return <Outside jolt={knock(s, HITS8)} inside={D([B8c])}>{D([A8c])}</Outside>; };
const KH = [T.s1b + 0.1, T.s1b + 0.4, T.s1b + 0.7, T.s1b + 1.35, T.s1b + 1.6];
const WideYard: React.FC = () => (<><Outside lurker /><Sky z={-8} />
  {Array.from({ length: 8 }, (_, i) => <React.Fragment key={i}>{[-1, 1].map((k) => <React.Fragment key={k}><Box p={[-0.6 + k * (1.15 + i * 0.4), 0.35, 2.6]} s={[0.13, 0.7, 0.05]} c="#c9b79a" /><Box p={[-0.6 + k * (1.15 + i * 0.4), 0.72, 2.6]} s={[0.16, 0.06, 0.09]} c="#f4f8ff" line={false} /></React.Fragment>)}</React.Fragment>)}
  <StreetLight p={[-2.5, 0, 2.2]} /><Box p={[1.75, 0.5, 2.9]} s={[0.07, 1.0, 0.07]} c="#7a4a2c" /><Box p={[1.75, 1.05, 2.9]} s={[0.28, 0.24, 0.4]} c="#d64545" /><Ball p={[1.75, 1.18, 2.9]} r={0.15} s={[1.1, 0.4, 1.3]} c="#f4f8ff" />
  <Tree p={[-4.4, 0, -2.4]} k={1.9} /><Tree p={[4.6, 0, -2.6]} k={2.1} /></>);

const SHOTS: Shot[] = [
  // 1. гостиная, 3 часа ночи
  { t0: 0, t1: T.s1b, focus: [SOFA_X, 1, -1], ...N, cam: cam2(0, T.s1b, [-5.25, 1.45, 2.0], [-5.35, 1.4, 1.5], [-5.35, 1.2, -1.4], [-5.4, 1.2, -1.4], 74, 72), body: <Hall full note={false}>{D([A1])}</Hall> },
  // 2. дверь трясётся, под ней тень ног
  { t0: T.s1b, t1: T.s1c, focus: [0.75, 1, -1.9], ...N, cam: cam2(T.s1b, T.s1c, [0.35, 0.6, 0.7], [0.55, 0.65, 0.1], [0.72, 0.62, -1.9], [0.75, 0.5, -1.9], 74, 72), body: <Hall hits={KH} note={false} feet lamp={jolt(KH)} /> },
  // 3. «ты живёшь один»: герой маленький в пустом доме
  { t0: T.s1c, t1: T.s2, focus: [SOFA_X, 1, -1], ...N, cam: cam2(T.s1c, T.s2, [-5.75, 1.2, 0.35], [-5.85, 1.45, 1.75], [-5.6, 1.1, -1.4], [-5.75, 1.25, -1.4], 70, 74), body: <Hall full note={false}>{D([A1b])}</Hall> },
  // 4. весь дом снаружи: ни машины
  { t0: T.s2, t1: T.s2b, focus: [0, 2, -1], ...N, cam: cam2(T.s2, T.s2b, [1.3, 1.9, 9.0], [0.9, 1.7, 8.2], [0.0, 2.35, -1.2], [0.0, 2.3, -1.2], 70, 70), body: <WideYard /> },
  // 5. выглядывает в окно: ни следов
  { t0: T.s2b, t1: T.walk, focus: [0.8, 1, -1.5], ...N, cam: cam2(T.s2b, T.walk, [1.3, 1.5, 2.3], [1.05, 1.35, 1.7], [0.5, 0.95, -1.2], [0.55, 1.05, -1.2], 70, 66), body: <Outside inside={D([A2])} /> },
  // 6. проход: гостиная → арка → лестница → дверь с запиской
  { t0: T.walk, t1: T.s3c, focus: [0, 1, -1], ...N, cam: [...WALKCAM], body: <Hall full hits={[T.knocking2, T.knocking2 + 0.28, T.knocking2 + 0.56]}>{D([A3])}</Hall> },
  // 7. записка и лицо
  { t0: T.s3c, t1: T.s4, focus: [0.3, 1, -1.2], ...N, cam: cam2(T.s3c, T.s4, [0.3, 1.3, 1.05], [0.33, 1.28, 0.8], [0.3, 1.12, -1.5], [0.32, 1.12, -1.5], 70, 69), body: <Hall pulse={[1e9, T.dont]}>{D([A3])}</Hall> },
  // 8. «не помнишь, как писал»
  { t0: T.s4, t1: T.s4b, focus: [0, 1, -1], ...N, cam: cam2(T.s4, T.s4b, [-0.45, 1.4, 0.8], [-0.2, 1.36, 0.65], [0.1, 1.2, -1.4], [0.18, 1.2, -1.4], 72, 70), body: <Hall>{D([A4])}</Hall> },
  // 9. список покупок и записка: один почерк
  { t0: T.s4b, t1: T.s5, focus: [0.4, 1.3, -1.9], ...N, cam: cam2(T.s4b, T.s5, [0.2, 1.36, 0.25], [0.42, 1.34, -0.05], [0.38, 1.32, -1.95], [0.42, 1.3, -1.95], 66, 64), body: <Hall pulse={[T.s4b + 0.45, T.hand]} /> },
  // 10–12. три удара — три склейки
  { t0: T.s5, t1: T.s5b, focus: [0.75, 1, -1.9], ...N, cam: cam2(T.s5, T.s5b, [1.05, 0.5, 0.0], [0.98, 0.5, -0.2], [0.74, 0.6, -1.95], [0.74, 0.55, -1.95], 76, 74), body: <Hall hits={[T.k1, T.k1 + 0.18]} feet lamp={jolt([T.k1])} /> },
  { t0: T.s5b, t1: T.s5c, focus: [-0.1, 1, -0.7], ...N, cam: cam2(T.s5b, T.s5c, [-0.25, 1.15, 0.55], [-0.22, 1.12, 0.35], [-0.1, 1.05, -0.9], [-0.1, 1.05, -0.9], 68, 64), body: <Hall hits={[T.k2, T.k2 + 0.18]} lamp={jolt([T.k2])}>{D([A5])}</Hall> },
  { t0: T.s5c, t1: T.s5d, focus: [0, 1, -1], ...N, cam: cam2(T.s5c, T.s5d, [-0.2, 2.35, 1.9], [-0.15, 2.25, 1.7], [0.2, 0.95, -1.3], [0.2, 0.95, -1.3], 76, 74), body: <Hall hits={[T.k3, T.k3 + 0.18]} lamp={jolt([T.k3, T.k3 + 0.35])}>{D([A5c])}</Hall> },
  // 13. к глазку
  { t0: T.s5d, t1: T.see, focus: [0.3, 1, -1], ...N, cam: cam2(T.s5d, T.see, [-0.35, 1.35, 0.9], [0.0, 1.35, 0.25], [0.4, 1.15, -1.5], [0.5, 1.2, -1.6], 72, 66), body: <Hall>{D([A5d])}</Hall> },
  // 14. глазок: фигура вдалеке → вплотную
  { t0: T.see, t1: T.you, focus: [0, 1, -2], ...N, cam: cam2(T.see, T.you, [0, 1.3, 1.95], [0, 1.28, 1.8], [0, 1.0, 0], [0, 1.0, 0], 80, 78), body: <><YardView />{D([B0])}</>, over: <Peephole /> },
  { t0: T.you, t1: T.shaking, focus: [0, 1, 0], ...N, cam: cam2(T.you, T.shaking, [0, 1.12, 1.15], [0, 1.12, 1.4], [0, 1.0, 0], [0, 1.0, 0], 80, 80), body: <><YardView />{D([B5])}</>, over: <Peephole /> },
  { t0: T.shaking, t1: T.s7, focus: [0, 1, 0], ...N, cam: cam2(T.shaking, T.s7, [0.05, 1.12, 1.35], [0, 1.08, 1.05], [0, 0.95, 0], [0, 0.95, 0], 84, 84), body: <><YardView />{D([B5])}</>, over: <Peephole /> },
  // 15–17. вышел, никого, дверь захлопнулась
  { t0: T.s7, t1: T.nobody - 0.1, focus: [-0.4, 1, -0.5], ...N, cam: cam2(T.s7, T.nobody, [0.5, 1.4, 2.0], [0.3, 1.36, 1.7], [-0.5, 1.15, -1.0], [-0.5, 1.12, -1.0], 72, 70), body: <Porch a={A7} /> },
  { t0: T.nobody - 0.1, t1: T.then, focus: [0, 1, -3], ...N, cam: cam2(T.nobody, T.then, [-0.35, 1.3, 1.6], [0.35, 1.3, 1.5], [-0.2, 1.1, -3], [0.2, 1.1, -3], 76, 76), body: <YardView /> },
  { t0: T.then, t1: T.s8, focus: [-0.4, 1, -0.5], ...N, cam: cam2(T.then, T.s8, [-0.15, 1.35, 1.35], [0.05, 1.35, 1.75], [-0.5, 1.15, -1.0], [-0.45, 1.12, -1.0], 70, 70), body: <Porch a={A7c} /> },
  // 18–20. за окном он
  { t0: T.s8, t1: T.he, focus: [0.2, 1, -1], ...N, soft: true, cam: cam2(T.s8, T.he, [0.3, 1.35, 2.1], [0.4, 1.32, 1.8], [0.3, 1.1, -1.2], [0.36, 1.1, -1.2], 72, 70), body: <Outside inside={D([B8])}>{D([A8])}</Outside> },
  { t0: T.he, t1: T.so, focus: [0.6, 1, -1.5], ...N, cam: cam2(T.he, T.so, [0.62, 1.2, 0.1], [0.6, 1.17, -0.3], [0.6, 1.13, -1.6], [0.6, 1.13, -1.6], 62, 60), body: <Outside inside={D([B8b])} /> },
  { t0: T.so, t1: T.s9, focus: [0, 1, -1], ...N, cam: cam2(T.so, T.s9, [0.1, 1.35, 2.25], [0.08, 1.35, 2.4], [-0.02, 1.1, -1.2], [-0.04, 1.1, -1.2], 72, 72), body: <KnockShot /> },
  // 21–22. подписка и финальный взгляд
  { t0: T.s9, t1: T.s9b, focus: [-0.1, 1, -0.4], ...N, cam: cam2(T.s9, T.s9b, [0.05, 1.38, 1.75], [0.05, 1.36, 1.55], [0.05, 1.22, -0.8], [0.05, 1.22, -0.8], 72, 72), body: <Hall lamp={flicker} hits={[T.knocks9, T.knocks9 + 0.2]}>
    <Pop at={T.like} p={[-0.3, 1.86, -0.6]}><Sign p={[0, 0, 0]} w={0.46} h={0.2} text="LIKE" bg="#2f6fd6" fg="#ffffff" glow={0.8} sz={150} /></Pop>
    <Pop at={T.sub} p={[0.33, 1.63, -0.6]}><Sign p={[0, 0, 0]} w={0.6} h={0.18} text="SUBSCRIBE" bg="#e62e2e" fg="#ffffff" glow={0.8} sz={74} /></Pop>
    {D([A9])}</Hall> },
  { t0: T.s9b, t1: T.end, focus: [0, 1, -0.3], ...N, cam: cam2(T.s9b, T.end, [0, 1.12, 0.95], [0, 1.08, 0.5], [0, 1.02, -0.5], [0, 1.0, -0.5], 68, 64), body: <Hall lamp={flicker} hits={[T.yours, T.yours + 0.3, T.yours + 0.6]}>{D([A9b])}</Hall> },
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
const OV = 0.35;   // мягкий наплыв между шотами, с (только soft: true, остальное — жёсткие склейки)
const Fade: React.FC<{ dur: number; children: React.ReactNode }> = ({ dur, children }) => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{ opacity: dur ? interpolate(f, [0, dur], [0, 1], clamp) : 1 }}>{children}</AbsoluteFill>;
};
export const TOTAL = RF(T.end);
export const Video: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "black" }}>
    {SHOTS.map((s, i) => {
      const ov = i && s.soft ? OV : 0;
      const from = RF(s.t0 - ov), to = RF(s.t1);
      return (
        <Sequence key={i} from={from} durationInFrames={to - from}>
          <Fade dur={RF(ov)}>
            <Scene3D t0={from / VFPS} cam={s.cam} focus={s.focus} light={s.light} bg={s.bg}>{s.body}</Scene3D>
            {s.over}
          </Fade>
        </Sequence>
      );
    })}
    <Caption />
  </AbsoluteFill>
);
