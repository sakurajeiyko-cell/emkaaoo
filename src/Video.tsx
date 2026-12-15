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
const FrontDoor: React.FC<{ p: V3; open?: number; jolt?: number; note?: boolean; hole?: boolean; c?: string }> = ({ p, open = 0, jolt = 0, note, hole, c = "#b5382f" }) => (
  <group position={p}>
    {[-0.55, 0.55].map((x) => <Box key={x} p={[x, 1.1, 0]} s={[0.12, 2.2, 0.16]} c="#e9e2cf" />)}
    <Box p={[0, 2.24, 0]} s={[1.24, 0.12, 0.16]} c="#e9e2cf" />
    <group position={[-0.49 + jolt * 0.012, 0, 0]} rotation={[0, open + jolt * 0.03, jolt * 0.006]}>
      <Box p={[0.49, 1.08, 0]} s={[0.96, 2.14, 0.07]} c={c} r={0.5} />
      {[0.27, 0.71].flatMap((x) => [0.5, 1.82].map((y) => <Box key={x + "_" + y} p={[x, y, 0.038]} s={[0.32, y < 1 ? 0.62 : 0.36, 0.015]} c="#982c25" />))}
      <Ball p={[0.88, 1.0, 0.07]} r={0.045} c="#f2c230" />
      <Box p={[0.88, 1.17, 0.045]} s={[0.07, 0.1, 0.02]} c="#f2c230" />
      {hole ? <><Cyl p={[0.49, 1.48, 0.045]} r={0.035} h={0.02} c="#f2c230" rot={[Math.PI / 2, 0, 0]} /><Cyl p={[0.49, 1.48, 0.057]} r={0.02} h={0.01} c={INK} rot={[Math.PI / 2, 0, 0]} /></> : null}
      {note ? <Paper p={[0.49, 1.13, 0.06]} w={0.5} h={0.42} lines={NOTE} size={88} rot={-0.04} /> : null}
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

// ===================================================================== прихожая
const Hall: React.FC<{ hits?: number[]; note?: boolean; lamp?: (s: number) => number; children?: React.ReactNode }> = ({ hits = [], note = true, lamp, children }) => {
  const s = useSec(); const j = knock(s, hits); const k = lamp ? lamp(s) : 1;
  return (<>
    <Room wall="#3f6b78" floor="#5a3a26" wain="#2b4a58" ceil="#3a4258" window={false} />
    <FrontDoor p={[0.75, 0, -1.93]} jolt={j} note={note} hole />
    <Box p={[0.75, 0.012, -1.35]} s={[1.0, 0.02, 0.55]} c="#8a6a3a" />
    <Sign p={[0.75, 0.026, -1.35]} w={0.01} h={0.01} text="" bg="#8a6a3a" fg="#000" />
    <YardWindow p={[-1.02, 1.5, -1.96]} />
    <Clock p={[2.0, 2.2, -1.97]} hh={3} mm={0} r={0.2} />
    {/* вешалка с одеждой и обувь */}
    <Box p={[2.1, 1.62, -1.95]} s={[0.9, 0.08, 0.05]} c="#7a4a2c" />
    {[["#d99a2e", 1.82], ["#3f8a4b", 2.12], ["#8e6bd6", 2.4]].map(([c, x], i) => <Box key={i} p={[x as number, 1.2 - (i % 2) * 0.04, -1.86]} s={[0.24, 0.78, 0.12]} c={c as string} rot={[0, 0, (i - 1) * 0.04]} />)}
    {[1.75, 1.92, 2.2, 2.37].map((x, i) => <Box key={x} p={[x, 0.05, -1.65]} s={[0.11, 0.1, 0.26]} c={i < 2 ? "#d64545" : "#2f6fd6"} rot={[0, (i % 2 ? 1 : -1) * 0.08, 0]} />)}
    {/* комод под окном */}
    <Box p={[-0.95, 0.36, -1.72]} s={[1.3, 0.72, 0.42]} c="#8e5a36" />
    {[-1.27, -0.63].flatMap((x) => [0.22, 0.52].map((y) => <React.Fragment key={x + "_" + y}><Box p={[x, y, -1.5]} s={[0.56, 0.25, 0.015]} c="#a56c43" /><Ball p={[x, y, -1.48]} r={0.02} c="#f2c230" /></React.Fragment>))}
    <TableLamp p={[-1.42, 0.72, -1.7]} k={k} />
    <Plant p={[-0.45, 0.72, -1.75]} h={0.28} />
    <Box p={[-0.95, 0.76, -1.66]} s={[0.22, 0.06, 0.28]} c="#d64545" rot={[0, 0.3, 0]} /><Box p={[-0.95, 0.81, -1.66]} s={[0.2, 0.04, 0.25]} c="#f2c230" rot={[0, -0.1, 0]} />
    {/* фото, список, зеркало, полка, цветок, ковёр, зонт */}
    <Paper p={[-0.02, 1.5, -1.95]} w={0.25} h={0.36} lines={LIST} size={118} bg="#f6f3ea" rot={0.03} />
    <Sign p={[-2.1, 1.9, -1.97]} w={0.42} h={0.52} text="♥" bg="#e46b2b" fg="#fff3d8" glow={0.2} sz={200} />
    <Sign p={[-2.55, 1.6, -1.97]} w={0.3} h={0.36} text="ME" bg="#2fe0c8" fg="#14123a" glow={0.2} sz={190} />
    <Shelf p={[-2.78, 0, -0.8]} rotY={Math.PI / 2} w={1.0} h={1.8} />
    <Plant p={[-2.25, 0, -1.65]} h={0.8} />
    <Cyl p={[1.5, 0.22, -1.75]} r={0.1} h={0.44} c="#2f6fd6" /><Box p={[1.52, 0.5, -1.75]} s={[0.03, 0.7, 0.03]} c="#ff5fa2" rot={[0, 0, -0.12]} line={false} />
    <Bench p={[2.65, 0, -0.5]} rotY={-Math.PI / 2} w={1.2} c="#a56c43" />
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
// фасад (стена z = −1.2): дверь слева, настоящее окно справа, за ним тёплая прихожая
const Outside: React.FC<{ open?: number; jolt?: number; inside?: React.ReactNode; children?: React.ReactNode }> = ({ open = 0, jolt = 0, inside, children }) => {
  const Z = -1.2, c = "#4f6f9e";
  return (<>
    <Box p={[0, -0.05, 0.5]} s={[14, 0.1, 9]} c={SNOW} line={false} r={0.95} />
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
const MUG = "#ff5fa2";
const CUP: [number, number] = [-0.2, HIP + 0.3];
const D = (as: Actor[]) => as.map((a, i) => <Doodle key={i} a={a} />);
const still = (t: number, p: [number, number]): K3[] => [[t, ...p]];
// стучит правой рукой: короткие удары
const knocking = (hits: number[], x = 0.34, z = HIP + 0.62): K3[] => [[hits[0] - 0.4, ...REST_B], ...hits.flatMap((h) => [[h - 0.12, x - 0.1, z - 0.02], [h, x, z], [h + 0.1, x - 0.1, z - 0.02]] as K3[])];

type Shot = { t0: number; t1: number; cam: CamKey[]; focus: V3; light?: LightPreset; bg?: string; cut?: boolean; body: React.ReactNode; over?: React.ReactNode };
const cam3 = (t0: number, t1: number, a: V3, c: V3, la: V3, lc: V3, f0 = 72, f1 = 68): CamKey[] => [[t0 - 0.6, a, la, f0], [t1 + 0.1, c, lc, f1]];
const N = { light: "dark" as LightPreset, bg: NIGHT };
const hold = { handF: still(0, CUP), mug: MUG };

const A1: Actor = { pos: [-0.2, 0, -0.75], seed: 1, look: ME, ...hold, lean: [[0, 0.05, 0], [T.knocking1, 0.05, 0], [T.knocking1 + 0.2, -0.12, 0], [T.alone, -0.05, 0]],
  expr: [[-5, "blank"], [T.knocking1, "terror"], [T.door1, "nervous"], [T.alone, "realize"]] };
const A2: Actor = { pos: [0.72, 0.1, -1.85], seed: 1, look: ME, lean: [[T.s2, -0.1, 0], [T.prints, 0.12, 0], [T.knocking2, 0, 0]],
  expr: [[-5, "nervous"], [T.prints, "stern"], [T.knocking2, "terror"]] };
const A3: Actor = { pos: [-0.2, 0, -0.95], seed: 1, look: ME, ...hold, walk: [[T.s3, -0.75, -0.75], [T.note, 0.0, -1.05]],
  expr: [[-5, "nervous"], [T.note, "realize"], [T.dont, "terror"], [T.dont + 1.1, "nervous"]] };
const A4: Actor = { pos: [0.02, 0, -0.95], seed: 1, look: ME, lean: [[T.s4, 0, 0], [T.remember, -0.08, 0], [T.hand, 0.08, 0]],
  handB: [[T.s4, ...REST_B], [T.hand - 0.3, ...REST_B], [T.hand, 0.36, HEAD_Z - 0.02]],
  handF: [[T.s4, ...REST_F], [T.remember - 0.2, ...REST_F], [T.remember, -0.34, HEAD_Z + 0.08], [T.hand - 0.4, -0.34, HEAD_Z + 0.08], [T.hand - 0.1, ...REST_F]],
  expr: [[-5, "blank"], [T.remember, "nervous"], [T.but, "realize"], [T.hand, "terror"]] };
const A5: Actor = { pos: [0.1, 0, -1.0], seed: 1, look: ME, walk: [[T.look, 0.1, -0.95], [T.peep, 0.42, -1.4]],
  lean: [[T.k1, 0, 0], [T.k1 + 0.12, -0.14, 0], [T.k2, -0.06, 0], [T.k2 + 0.12, -0.16, 0], [T.k3, -0.08, 0], [T.k3 + 0.12, -0.2, 0], [T.look, 0, 0], [T.peep, 0.16, 0]],
  expr: [[-5, "nervous"], [T.k1, "terror"], [T.k2, "nervous"], [T.k3, "terror"], [T.look, "stern"], [T.peep, "nervous"]] };
const wave = (t0: number, t1: number, s: 1 | -1): K3[] => { const r: K3[] = []; for (let t = t0, i = 0; t < t1; t += 0.2, i++) r.push([t, s * (0.28 + (i % 2) * 0.16), HEAD_Z - 0.1 + (i % 2) * 0.14]); return r; };
const B5: Actor = { pos: [0, 0.07, 0.1], seed: 4, look: ME, shake: [[T.shaking, T.s7]],
  expr: [[-5, "blank"], [T.pajamas, "nervous"], [T.face, "realize"], [T.shaking, "nervous"], [T.dontopen, "terror"]],
  handF: [[T.see, ...REST_F], [T.shaking - 0.2, ...REST_F], ...wave(T.shaking, T.s7 + 0.5, -1)], handB: [[T.see, ...REST_B], [T.shaking - 0.2, ...REST_B], ...wave(T.shaking, T.s7 + 0.5, 1)], talk: [[T.dontopen, T.s7]] };
const A7: Actor = { pos: [-0.6, 0.08, -0.6], seed: 1, look: ME, walk: [[T.s7 + 0.1, -0.7, -1.75], [T.nobody, -0.35, -0.45]],
  expr: [[-5, "nervous"], [T.nobody, "stern"], [T.then, "blank"], [T.locks, "terror"]],
  lean: [[T.nobody, 0, 0], [T.nobody + 0.4, -0.12, 0], [T.then, 0.1, 0], [T.locks, 0, 0], [T.locks + 0.15, -0.16, 0]],
  handF: [[T.locks, ...REST_F], [T.locks + 0.15, -0.38, HEAD_Z]], handB: [[T.locks, ...REST_B], [T.locks + 0.15, 0.38, HEAD_Z]] };
const HITS8 = [T.knock8, T.knock8 + 0.3, T.knock8 + 0.6];
const A8: Actor = { pos: [-0.35, 0.05, -0.35], seed: 1, look: ME, walk: [[T.s8, -0.2, -0.3], [T.he, -0.2, -0.3], [T.knock8 - 0.15, -0.78, -0.6]],
  expr: [[-5, "nervous"], [T.someone, "realize"], [T.he, "terror"], [T.so, "nervous"], [T.knock8, "terror"]], handB: knocking(HITS8) };
const B8: Actor = { pos: [0.85, 0.12, -1.75], seed: 4, look: ME, mug: MUG,
  handF: [[T.s8, ...CUP], [T.drinking - 0.2, ...CUP], [T.drinking, -0.1, HEAD_Z - 0.2], [T.cocoa, -0.1, HEAD_Z - 0.2], [T.cocoa + 0.3, ...CUP]],
  expr: [[-5, "smug"], [T.drinking, "proud"], [T.he, "smug"], [T.face8, "grin"]],
  handB: [[T.so - 0.2, ...REST_B], [T.so, 0.36, HEAD_Z], [T.so + 0.2, 0.28, HEAD_Z + 0.04], [T.so + 0.4, 0.4, HEAD_Z], [T.so + 0.6, 0.28, HEAD_Z + 0.04], [T.so + 0.8, 0.38, HEAD_Z]] };
const A9: Actor = { pos: [-0.15, 0, -0.35], seed: 4, look: ME, ...hold,
  expr: [[-5, "grin"], [T.sub, "proud"], [T.before, "smug"], [T.yours, "grin"]], lean: [[T.s9, 0, 0], [T.before, 0, 0], [T.yours, 0.12, 0]],
  handB: [[T.s9, ...REST_B], [T.like, 0.38, HEAD_Z + 0.1], [T.before, 0.38, HEAD_Z + 0.1], [T.before + 0.3, ...REST_B]] };
const flicker = (s: number) => (s > T.knocks9 ? (Math.sin(s * 47) > 0.1 ? 0.15 : 0.9) : 1);

// дверь на улице: распахнута, на «locks» захлопывается
const Porch: React.FC = () => { const s = useSec();
  const o = interpolate(s, [T.s7, T.s7 + 0.5, T.locks - 0.18, T.locks], [0.2, 1.75, 1.75, 0], clamp);
  return <Outside open={o} jolt={knock(s, [T.locks])}>{D([A7])}</Outside>; };
const WindowShot: React.FC = () => { const s = useSec(); return <Outside jolt={knock(s, HITS8)} inside={D([B8])}>{D([A8])}</Outside>; };

const K1 = [0.15, 0.45, T.knocking1, T.knocking1 + 0.3, T.knocking1 + 0.6, T.alone + 0.5];
const SHOTS: Shot[] = [
  { t0: 0, t1: T.s2, focus: [-0.2, 1, -0.7], ...N, cam: cam3(0, T.s2, [-0.55, 1.4, 1.75], [-0.25, 1.35, 1.4], [0.22, 1.12, -1.2], [0.22, 1.12, -1.2], 72, 69), body: <Hall hits={K1} note={false}>{D([A1])}</Hall> },
  { t0: T.s2, t1: T.s3, focus: [0.8, 1, -1.5], light: "dark", bg: NIGHT, cam: cam3(T.s2, T.s3, [1.5, 1.35, 2.6], [1.05, 1.3, 1.75], [0.35, 1.1, -1.2], [0.45, 1.1, -1.2], 70, 66), body: <Outside inside={D([A2])} /> },
  { t0: T.s3, t1: T.s4, focus: [0.3, 1, -1.2], ...N, cam: cam3(T.s3, T.s4, [0.1, 1.35, 1.3], [0.32, 1.3, 0.8], [0.25, 1.12, -1.5], [0.34, 1.1, -1.5], 72, 70), body: <Hall>{D([A3])}</Hall> },
  { t0: T.s4, t1: T.s5, focus: [0, 1, -1], ...N, cam: cam3(T.s4, T.s5, [0.75, 1.4, 0.85], [0.45, 1.38, 0.6], [0.2, 1.2, -1.4], [0.2, 1.2, -1.4], 72, 69), body: <Hall>{D([A4])}</Hall> },
  { t0: T.s5, t1: T.see, focus: [0.3, 1, -1], ...N, cut: true, cam: cam3(T.s5, T.see, [-0.5, 1.35, 1.1], [-0.15, 1.35, 0.5], [0.4, 1.15, -1.5], [0.5, 1.2, -1.6], 72, 66), body: <Hall hits={[T.k1, T.k2, T.k3]}>{D([A5])}</Hall> },
  { t0: T.see, t1: T.shaking, focus: [0, 1, 0], light: "dark", bg: NIGHT, cut: true, cam: cam3(T.see, T.shaking, [0, 1.3, 1.95], [0, 1.2, 1.5], [0, 1.0, 0], [0, 1.0, 0], 82, 80), body: <><YardView />{D([B5])}</>, over: <Peephole /> },
  { t0: T.shaking, t1: T.s7, focus: [0, 1, 0], light: "dark", bg: NIGHT, cut: true, cam: cam3(T.shaking, T.s7, [0.05, 1.12, 1.25], [0, 1.08, 1.05], [0, 0.95, 0], [0, 0.95, 0], 84, 84), body: <><YardView />{D([B5])}</>, over: <Peephole /> },
  { t0: T.s7, t1: T.s8, focus: [-0.4, 1, -0.5], light: "dark", bg: NIGHT, cut: true, cam: cam3(T.s7, T.s8, [0.5, 1.4, 2.2], [0.1, 1.35, 1.7], [-0.45, 1.15, -1.0], [-0.45, 1.12, -1.0], 72, 68), body: <Porch /> },
  { t0: T.s8, t1: T.s9, focus: [0.2, 1, -1], light: "dark", bg: NIGHT, cam: cam3(T.s8, T.s9, [0.7, 1.35, 1.6], [0.1, 1.35, 2.4], [0.4, 1.1, -1.2], [-0.04, 1.1, -1.2], 70, 72), body: <WindowShot /> },
  { t0: T.s9, t1: T.end, focus: [-0.1, 1, -0.4], ...N, cut: true, cam: cam3(T.s9, T.end, [0.1, 1.35, 1.75], [0.0, 1.25, 1.2], [0.15, 1.2, -0.8], [0.0, 1.1, -0.8], 72, 66), body: <Hall lamp={flicker} hits={[T.knocks9, T.knocks9 + 0.3, T.knocks9 + 0.6, T.yours + 0.3]}>
    <Pop at={T.like} p={[-0.42, 1.8, -0.6]}><Sign p={[0, 0, 0]} w={0.46} h={0.2} text="LIKE" bg="#2f6fd6" fg="#ffffff" glow={0.8} sz={150} /></Pop>
    <Pop at={T.sub} p={[0.3, 1.6, -0.6]}><Sign p={[0, 0, 0]} w={0.6} h={0.18} text="SUBSCRIBE" bg="#e62e2e" fg="#ffffff" glow={0.8} sz={74} /></Pop>
    {D([A9])}</Hall> },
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
const OV = 0.35;   // мягкий наплыв между шотами, с (cut: true — жёсткая склейка)
const Fade: React.FC<{ dur: number; children: React.ReactNode }> = ({ dur, children }) => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{ opacity: dur ? interpolate(f, [0, dur], [0, 1], clamp) : 1 }}>{children}</AbsoluteFill>;
};
export const TOTAL = RF(T.end);
export const Video: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "black" }}>
    {SHOTS.map((s, i) => {
      const ov = i && !s.cut ? OV : 0;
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
