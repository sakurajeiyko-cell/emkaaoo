// Живая улица: дорога уходит вдаль, машины едут, слева тротуар с очередью; вечерний фасад кинотеатра.
import React, { useMemo } from "react";
import * as THREE from "three";
import { interpolate } from "remotion";
import { Box, Sign, useSec, bonkAt } from "./kit";
import { Cyl, Ball, House, Tree, Mailbox, Hydrant, StreetLamp, Bush, Cloud, Dog, Bike, Flowers, V3, clamp } from "./sets";

const INK = "#1d1f23", WHT = "#ffffff", RED = "#d64545", YEL = "#ffd23f";

// --------------------------------------------------------------- транспорт (перед смотрит на +x)
const Wheel: React.FC<{ p: V3; r?: number; v: number }> = ({ p, r = 0.17, v }) => {
  const s = useSec(), k = p[2] > 0 ? 1 : -1;
  return (<group position={p}><Cyl p={[0, 0, 0]} r={r} h={0.12} c={INK} rot={[Math.PI / 2, 0, 0]} />
    <group position={[0, 0, k * 0.065]} rotation={[0, 0, (-s * v) / r]}>{[0, 1, 2].map((i) => <Box key={i} p={[0, 0, 0]} s={[r * 1.3, 0.035, 0.01]} c="#e8ecf0" rot={[0, 0, (i * Math.PI) / 3]} line={false} />)}</group></group>);
};
const Lights: React.FC<{ x: number; y: number; w: number }> = ({ x, y, w }) => (<>{[-1, 1].map((k) => <React.Fragment key={k}>
  <Box p={[x, y, k * w]} s={[0.02, 0.1, 0.15]} c="#fff6c0" e="#fff1a8" ei={1} line={false} /><Box p={[-x, y, k * w]} s={[0.02, 0.1, 0.12]} c="#ff3b2f" e="#ff3b2f" ei={0.7} line={false} /></React.Fragment>)}</>);
export type Kind = "car" | "taxi" | "bus" | "van";
export const Vehicle: React.FC<{ kind: Kind; c?: string; v: number }> = ({ kind, c = RED, v }) => {
  if (kind === "bus") return (<group>
    <Box p={[0, 0.72, 0]} s={[2.5, 0.95, 0.86]} c="#ffb020" r={0.35} /><Box p={[0, 1.22, 0]} s={[2.44, 0.06, 0.8]} c={WHT} /><Box p={[1.35, 0.42, 0]} s={[0.3, 0.4, 0.8]} c="#ffb020" r={0.35} />
    {[-1, 1].map((k) => <React.Fragment key={k}>{[-0.95, -0.5, -0.05, 0.4, 0.85].map((x) => <Box key={x} p={[x, 0.9, k * 0.435]} s={[0.36, 0.32, 0.01]} c="#bfe0ff" line={false} />)}<Box p={[0, 0.55, k * 0.437]} s={[2.5, 0.06, 0.01]} c={INK} line={false} /></React.Fragment>)}
    <Box p={[1.255, 0.93, 0]} s={[0.01, 0.36, 0.7]} c="#bfe0ff" line={false} /><Lights x={1.51} y={0.42} w={0.28} />
    {[-0.8, 0.9].flatMap((x) => [-1, 1].map((k) => <Wheel key={x + "" + k} p={[x, 0.2, k * 0.42]} r={0.2} v={v} />))}</group>);
  if (kind === "van") return (<group>
    <Box p={[-0.2, 0.72, 0]} s={[1.5, 1.0, 0.86]} c="#fff6ea" r={0.35} /><Box p={[0.78, 0.55, 0]} s={[0.5, 0.66, 0.84]} c="#ff8fbf" r={0.35} /><Box p={[-0.2, 0.32, 0]} s={[1.52, 0.2, 0.88]} c="#ff8fbf" line={false} />
    {[-1, 1].map((k) => <React.Fragment key={k}><group rotation={[0, k > 0 ? 0 : Math.PI, 0]}><Sign p={[-0.2 * k, 0.8, 0.437]} w={1.1} h={0.3} text="ICE CREAM" bg="#ff5fa2" fg={WHT} glow={0.5} sz={76} /></group><Box p={[0.8, 0.7, k * 0.425]} s={[0.34, 0.26, 0.01]} c="#bfe0ff" line={false} /></React.Fragment>)}
    <Box p={[1.035, 0.7, 0]} s={[0.01, 0.28, 0.7]} c="#bfe0ff" line={false} />
    <mesh position={[-0.2, 1.38, 0]} rotation={[Math.PI, 0, 0]}><coneGeometry args={[0.14, 0.32, 16]} /><meshStandardMaterial color="#d9a15a" /></mesh><Ball p={[-0.2, 1.6, 0]} r={0.16} c="#ffc9de" />
    <Lights x={1.04} y={0.4} w={0.28} />{[-0.65, 0.65].flatMap((x) => [-1, 1].map((k) => <Wheel key={x + "" + k} p={[x, 0.18, k * 0.42]} v={v} />))}</group>);
  const col = kind === "taxi" ? YEL : c;
  return (<group>
    <Box p={[0, 0.36, 0]} s={[1.7, 0.34, 0.82]} c={col} r={0.3} /><Box p={[-0.1, 0.68, 0]} s={[0.92, 0.32, 0.74]} c={col} r={0.3} />
    {[-1, 1].map((k) => <React.Fragment key={k}><Box p={[-0.33, 0.68, k * 0.375]} s={[0.36, 0.23, 0.01]} c="#bfe0ff" line={false} /><Box p={[0.12, 0.68, k * 0.375]} s={[0.36, 0.23, 0.01]} c="#bfe0ff" line={false} />
      <Box p={[-0.1, 0.36, k * 0.415]} s={[0.012, 0.28, 0.01]} c={INK} line={false} />{kind === "taxi" ? <Box p={[0, 0.42, k * 0.416]} s={[1.6, 0.06, 0.01]} c={INK} line={false} /> : null}</React.Fragment>)}
    <Box p={[0.365, 0.68, 0]} s={[0.01, 0.24, 0.64]} c="#bfe0ff" line={false} /><Box p={[-0.565, 0.68, 0]} s={[0.01, 0.24, 0.64]} c="#bfe0ff" line={false} />
    {kind === "taxi" ? <Box p={[-0.1, 0.9, 0]} s={[0.16, 0.12, 0.36]} c={WHT} e="#fff6c0" ei={0.6} /> : null}
    <Lights x={0.86} y={0.4} w={0.27} />{[-0.53, 0.53].flatMap((x) => [-1, 1].map((k) => <Wheel key={x + "" + k} p={[x, 0.17, k * 0.4]} v={v} />))}</group>);
};
// машина, едущая по кругу вдоль оси: from → to, off — начальный сдвиг (м)
export const Drive: React.FC<{ axis: "x" | "z"; lane: number; from: number; to: number; v: number; off: number; kind: Kind; c?: string }> = ({ axis, lane, from, to, v, off, kind, c }) => {
  const s = useSec(), L = Math.abs(to - from), d = Math.sign(to - from), q = from + d * ((((s * v + off) % L) + L) % L), y = 0.01 + Math.abs(Math.sin(s * 9 + off)) * 0.012;
  const rot = axis === "z" ? (d > 0 ? -Math.PI / 2 : Math.PI / 2) : d > 0 ? 0 : Math.PI;
  return <group position={axis === "z" ? [lane, y, q] : [q, y, lane]} rotation={[0, rot, 0]} scale={1.12}><Vehicle kind={kind} c={c} v={v} /></group>;
};

// --------------------------------------------------------------- декор
export const Bunting: React.FC<{ a: V3; b: V3; n?: number; sag?: number; size?: number }> = ({ a, b, n = 12, sag = 0.22, size = 0.11 }) => {
  const s = useSec(), cs = [RED, YEL, "#2fe0c8", "#ff5fa2", "#7cc243", "#2f6fd6"];
  const pt = (k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k - Math.sin(k * Math.PI) * sag, a[2] + (b[2] - a[2]) * k];
  return (<>{Array.from({ length: n }, (_, i) => { const p = pt((i + 0.5) / n); return <group key={i} position={p} rotation={[Math.sin(s * 2.5 + i) * 0.2, 0, 0]}>
    <mesh position={[0, -size * 0.6, 0]} rotation={[Math.PI, 0, 0]}><coneGeometry args={[size * 0.7, size * 1.3, 3]} /><meshStandardMaterial color={cs[i % 6]} emissive={cs[i % 6]} emissiveIntensity={0.25} /></mesh></group>; })}
    {Array.from({ length: 16 }, (_, i) => { const p = pt(i / 16), q = pt((i + 1) / 16), dx = q[0] - p[0], dy = q[1] - p[1], dz = q[2] - p[2], l = Math.hypot(dx, dy, dz);
      const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(dx / l, dy / l, dz / l));
      return <mesh key={"l" + i} position={[(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2]} quaternion={quat}><cylinderGeometry args={[0.007, 0.007, l, 5]} /><meshStandardMaterial color={INK} /></mesh>; })}</>);
};
export const HangLamp: React.FC<{ p: V3; c?: string; len?: number }> = ({ p, c = YEL, len = 0.4 }) => {
  const s = useSec();
  return (<group position={[p[0], p[1] + len, p[2]]} rotation={[0, 0, Math.sin(s * 1.2 + p[0] * 3) * 0.05]}><Cyl p={[0, -len / 2, 0]} r={0.007} h={len} c={INK} />
    <mesh position={[0, -len, 0]}><coneGeometry args={[0.15, 0.17, 20, 1, true]} /><meshStandardMaterial color={c} side={THREE.DoubleSide} emissive={c} emissiveIntensity={0.3} /></mesh>
    <mesh position={[0, -len - 0.07, 0]}><sphereGeometry args={[0.055, 12, 10]} /><meshBasicMaterial color={[1.7, 1.5, 1.0]} toneMapped={false} /></mesh></group>);
};
export const Confetti: React.FC<{ t: number; p: V3; n?: number; w?: number; loop?: boolean }> = ({ t, p, n = 46, w = 1.6, loop }) => {
  const s = useSec() - t; if (s < 0) return null; const cs = [RED, YEL, "#2fe0c8", "#ff5fa2", "#7cc243", "#2f6fd6", WHT];
  return (<group position={p}>{Array.from({ length: n }, (_, i) => { const r = (k: number) => (Math.sin(i * 127.1 + k * 311.7) * 43758.5453) % 1; let q = s - Math.abs(r(3)) * (loop ? 2.4 : 0.35); if (q < 0) return null; if (loop) q %= 2.4;
    const y = 1.1 * Math.min(q * 4, 1) * Math.abs(r(2)) - 0.55 * q * q; if (y < -2.2) return null;
    return <mesh key={i} position={[r(1) * w * Math.min(1, 0.3 + q * 1.6) + Math.sin(q * 5 + i) * 0.05, y, r(4) * 0.5]} rotation={[q * 6 + i, q * 4, i]}><planeGeometry args={[0.06, 0.035]} /><meshBasicMaterial color={cs[i % 7]} side={THREE.DoubleSide} /></mesh>; })}</group>);
};
const Bird: React.FC<{ i: number }> = ({ i }) => { const s = useSec(), x = ((s * 0.5 + i * 2.3) % 14) - 7, f = Math.sin(s * 9 + i * 2) * 0.5;
  return <group position={[x, 5.2 + (i % 3) * 0.6, -13 - i]}>{[-1, 1].map((k) => <mesh key={k} position={[k * 0.14, 0, 0]} rotation={[0, 0, k * f]}><planeGeometry args={[0.3, 0.06]} /><meshBasicMaterial color={INK} side={THREE.DoubleSide} /></mesh>)}</group>; };
const Tower: React.FC<{ p: V3; w: number; h: number; c: string }> = ({ p, w, h, c }) => (<group position={p}><Box p={[0, h / 2, 0]} s={[w, h, 1]} c={c} />
  {Array.from({ length: Math.floor(h / 0.55) }, (_, r) => [-1, 0, 1].map((k) => <Box key={r + "" + k} p={[k * w * 0.3, 0.45 + r * 0.55, 0.51]} s={[w * 0.18, 0.28, 0.01]} c={(r * 3 + k) % 4 ? "#dff1ff" : "#ffe9a0"} line={false} />))}</group>);

// --------------------------------------------------------------- улица: тротуар x −1.63…−0.67, дорога x −0.6…2.6
export const WALK_X = -1.15, WALK_Y = 0.085;
export const Town: React.FC<{ evening?: boolean; near?: boolean; children?: React.ReactNode }> = ({ evening, near = true, children }) => (<>
  <ambientLight intensity={0.4} />
  <Box p={[0, -0.05, -9]} s={[44, 0.1, 32]} c="#7cc243" line={false} r={0.9} />
  <Box p={[1.0, 0.0, -9]} s={[3.2, 0.03, 32]} c="#4a4f5a" line={false} />
  {Array.from({ length: 22 }, (_, i) => <Box key={i} p={[1.0, 0.02, 5 - i * 1.25]} s={[0.09, 0.006, 0.62]} c={YEL} line={false} />)}
  {[[-1.15, 1], [3.15, 1]].map(([x]) => <group key={x}><Box p={[x, 0.04, -9]} s={[0.96, 0.08, 32]} c="#d9d4c8" /><Box p={[x < 0 ? -0.64 : 2.64, 0.045, -9]} s={[0.08, 0.1, 32]} c="#b9b4a8" />
    {Array.from({ length: 26 }, (_, i) => <Box key={i} p={[x, 0.083, 4.6 - i * 0.95]} s={[0.96, 0.004, 0.02]} c="#b3ad9f" line={false} />)}</group>)}
  {/* зебра */}
  {Array.from({ length: 7 }, (_, i) => <Box key={i} p={[-0.35 + i * 0.45, 0.022, -9.2]} s={[0.26, 0.006, 1.0]} c={WHT} line={false} />)}
  {/* дома лицом к дороге */}
  {[["#f6e3b0", "#8a3b2c", "#2f6fd6"], ["#ffc9d9", "#6a3a5a", RED], ["#a8d8ff", "#3a4a6a", YEL], ["#c9f2c9", "#2e7a3f", "#e46b2b"], ["#e6d4ff", "#4a3a7a", "#2f6fd6"], ["#ffd9b0", "#8a3b2c", "#3f8a4b"]].map(([c, r, d], i) => <React.Fragment key={i}>
    <group position={[-5.4, 0, -1.2 - i * 3.1]} rotation={[0, Math.PI / 2, 0]}><House p={[0, 0, 0]} c={c} roof={r} door={d} /></group>
    <group position={[6.6, 0, -2.6 - i * 3.1]} rotation={[0, -Math.PI / 2, 0]}><House p={[0, 0, 0]} c={["#ffd9b0", "#bfe8e6", "#f6e3b0", "#e6d4ff", "#ffc9d9", "#a8d8ff"][i]} roof={["#2f6f7a", "#a0522d", "#2e7a3f", "#8a3b2c", "#3a4a6a", "#6a3a5a"][i]} door={d} /></group></React.Fragment>)}
  {[-3.0, -5.6, -8.4, -11.2, -14].map((z, i) => <React.Fragment key={z}><Tree p={[-3.1, 0, z]} h={1.0 + (i % 3) * 0.2} /><Tree p={[4.5, 0, z + 1.1]} h={1.2 + (i % 2) * 0.2} /></React.Fragment>)}
  {[-4.2, -7.2, -10.2].map((z) => <React.Fragment key={z}><Bush p={[-2.2, 0, z]} /><Bush p={[4.0, 0, z - 0.6]} /><group position={[-2.0, 0, z - 0.5]} rotation={[0, Math.PI / 2, 0]}><Flowers p={[0, 0, 0]} n={6} /></group></React.Fragment>)}
  {[-2.6, -6.6, -10.6].map((z) => <React.Fragment key={z}><StreetLamp p={[-1.75, 0, z]} /><StreetLamp p={[3.55, 0, z - 1.6]} /></React.Fragment>)}
  <Mailbox p={[3.4, 0.08, -3.4]} /><Hydrant p={[2.8, 0.08, -1.9]} /><Mailbox p={[-1.85, 0, -5.4]} /><Bike p={[-2.5, 0, -3.1]} rotY={0.5} /><Dog p={[3.0, 0.085, -5.2]} rotY={2.2} />
  {/* город вдали, облака, птицы, солнце */}
  {[[-6, 1.6, 4.2, "#8fb8d8"], [-4.2, 1.4, 5.6, "#a9c4e0"], [-2.6, 1.5, 3.6, "#c7b6de"], [4.4, 1.6, 4.8, "#a9c4e0"], [6.2, 1.5, 6.0, "#8fb8d8"], [0.2, 1.3, 3.0, "#b9d2c0"], [2.4, 1.5, 4.0, "#c7b6de"]].map(([x, w, h, c], i) => <Tower key={i} p={[x as number, 0, -20.5 - (i % 2)]} w={w as number} h={h as number} c={c as string} />)}
  <Cloud p={[-5, 6.4, -18]} k={1.2} /><Cloud p={[1.5, 7.2, -19]} /><Cloud p={[-1.5, 5.4, -17]} k={0.8} /><Cloud p={[-9, 7.4, -19]} />
  <mesh position={[4.0, 8.2, -20]}><sphereGeometry args={[1.0, 24, 16]} /><meshBasicMaterial color={evening ? [1.7, 1.1, 0.5] : [1.6, 1.4, 0.6]} toneMapped={false} /></mesh>
  {[0, 1, 2, 3].map((i) => <Bird key={i} i={i} />)}
  <Bunting a={[-1.75, 2.5, -2.6]} b={[3.55, 2.5, -4.2]} n={18} sag={0.35} size={0.15} /><Bunting a={[-1.75, 2.5, -6.6]} b={[3.55, 2.5, -8.2]} n={18} sag={0.35} size={0.15} />
  {/* поток машин: ближняя полоса — к камере, дальняя — от неё */}
  {([["car", RED, 0], ["taxi", "", 6.2], ["van", "", 12.5], ["car", "#2fe0c8", 19]] as [Kind, string, number][]).map(([k, c, o], i) => <Drive key={"a" + i} axis="z" lane={0.25} from={-20} to={5} v={3.1} off={o} kind={k} c={c} />)}
  {!near ? null : ([["car", "#2f6fd6", 2], ["bus", "", 8.2], ["car", "#8e6bd6", 14.5], ["car", "#e46b2b", 20]] as [Kind, string, number][]).map(([k, c, o], i) => <Drive key={"b" + i} axis="z" lane={1.8} from={5} to={-20} v={2.7} off={o} kind={k} c={c} />)}
  {children}
</>);

// --------------------------------------------------------------- кинотеатр вечером
const Chase: React.FC<{ a: V3; b: V3; n: number }> = ({ a, b, n }) => { const s = useSec(); return <>{Array.from({ length: n }, (_, i) => { const k = i / (n - 1), on = (i + Math.floor(s * 7)) % 3 ? 1.7 : 0.5;
  return <mesh key={i} position={[a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2]]}><sphereGeometry args={[0.04, 10, 8]} /><meshBasicMaterial color={[on, on * 0.82, on * 0.4]} toneMapped={false} /></mesh>; })}</>; };
export const CinemaNight: React.FC<{ children?: React.ReactNode }> = ({ children }) => {
  const stars = useMemo(() => Array.from({ length: 50 }, (_, i) => [((i * 37) % 100) / 100 * 16 - 8, 4 + ((i * 53) % 100) / 100 * 5, -7] as V3), []);
  return (<>
    <ambientLight intensity={0.75} /><pointLight position={[0, 2.2, 0.6]} intensity={9} decay={1.2} color="#ffd9a0" /><pointLight position={[-2, 1.4, 1.4]} intensity={3} decay={1.4} color="#ff8fbf" /><pointLight position={[2, 1.4, 1.4]} intensity={3} decay={1.4} color="#8fd3ff" />
    {stars.map((p, i) => <mesh key={i} position={p}><sphereGeometry args={[0.025 + (i % 3) * 0.01, 6, 5]} /><meshBasicMaterial color="#ffffff" /></mesh>)}
    <mesh position={[2.0, 6.2, -6.5]}><sphereGeometry args={[0.55, 24, 16]} /><meshBasicMaterial color={[1.4, 1.35, 1.1]} toneMapped={false} /></mesh>
    <Box p={[0, 0.02, -0.4]} s={[14, 0.1, 2.2]} c="#8f8aa8" /><Box p={[0, -0.03, 2.6]} s={[14, 0.06, 3.6]} c="#353a4a" line={false} />{Array.from({ length: 12 }, (_, i) => <Box key={i} p={[-6 + i * 1.1, 0.005, 2.4]} s={[0.6, 0.006, 0.08]} c={YEL} line={false} />)}
    <Box p={[0, 1.9, -1.9]} s={[4.6, 3.8, 0.6]} c="#7a3fa0" /><Box p={[0, 4.0, -1.85]} s={[4.9, 0.3, 0.8]} c={RED} />
    <Box p={[-3.6, 1.5, -2.0]} s={[2.4, 3.0, 0.6]} c="#3a5a9a" /><Box p={[3.6, 1.7, -2.0]} s={[2.4, 3.4, 0.6]} c="#2f7a7a" />
    {[-3.6, 3.6].map((x) => [0, 1].map((r) => [-0.6, 0.1, 0.8].map((q) => <Box key={x + "" + r + q} p={[x + q - 0.1, 1.3 + r * 0.9, -1.69]} s={[0.4, 0.5, 0.02]} c="#ffe08a" e="#ffd27a" ei={0.7} line={false} />)))}
    {/* козырёк */}
    <Box p={[0, 2.55, -1.15]} s={[3.3, 0.8, 1.0]} c={RED} /><Sign p={[0, 2.68, -0.64]} w={2.9} h={0.42} text="MOVIES" bg="#fff6dc" fg={RED} glow={0.9} sz={72} /><Sign p={[0, 2.32, -0.64]} w={2.9} h={0.2} text="TONIGHT: SPACE TACOS" bg="#fff6dc" fg={INK} glow={0.7} sz={28} />
    <Chase a={[-1.6, 2.95, -0.62]} b={[1.6, 2.95, -0.62]} n={17} /><Chase a={[-1.6, 2.16, -0.62]} b={[1.6, 2.16, -0.62]} n={17} />
    {/* двери, касса, афиши */}
    {[-0.36, 0.36].map((x) => <group key={x}><Box p={[x, 0.95, -1.58]} s={[0.68, 1.75, 0.05]} c="#c8a24a" /><mesh position={[x, 0.98, -1.545]}><planeGeometry args={[0.54, 1.5]} /><meshBasicMaterial color={[1.25, 0.95, 0.55]} toneMapped={false} /></mesh><Box p={[x * 0.35, 0.95, -1.52]} s={[0.03, 0.3, 0.03]} c="#fff6dc" /></group>)}
    {[[-1.2, "#2f6fd6", "★", "SPACE"], [1.2, "#ff5fa2", "♥", "LOVE"]].map(([x, c, t, n]) => <group key={t as string} position={[x as number, 1.2, -1.57]}><Box p={[0, 0, -0.01]} s={[0.62, 0.95, 0.04]} c="#c8a24a" /><Sign p={[0, -0.05, 0.015]} w={0.54} h={0.76} text={t as string} bg={c as string} fg={YEL} glow={0.7} sz={250} /><Sign p={[0, 0.38, 0.02]} w={0.54} h={0.12} text={n as string} bg={INK} fg={WHT} glow={0.6} sz={86} /></group>)}
    <Box p={[0, 0.075, -0.5]} s={[1.0, 0.01, 1.9]} c={RED} line={false} />
    {[-0.62, 0.62].map((x) => [-1.1, -0.2].map((z) => <group key={x + "" + z} position={[x, 0.07, z]}><Cyl p={[0, 0.33, 0]} r={0.02} h={0.66} c="#c8a24a" rough={0.3} /><Ball p={[0, 0.68, 0]} r={0.045} c="#c8a24a" /></group>))}
    {[-0.62, 0.62].map((x) => <Box key={x} p={[x, 0.6, -0.65]} s={[0.035, 0.035, 0.9]} c="#8e1f2c" line={false} />)}
    <StreetLamp p={[-1.95, 0.06, 0.3]} /><Hydrant p={[1.75, 0.06, 0.4]} />
    <Drive axis="x" lane={1.75} from={-6} to={6} v={3.6} off={4.87} kind="taxi" /><Drive axis="x" lane={1.75} from={-6} to={6} v={3.6} off={8.37} kind="car" c="#2fe0c8" />
    {children}</>);
};
export const Cursor: React.FC<{ t: number; p: V3 }> = ({ t, p }) => { const s = useSec(); if (s < t - 0.7) return null;
  const k = interpolate(s, [t - 0.7, t - 0.08], [0, 1], clamp), e = 1 - (1 - k) ** 3, press = s > t - 0.05 && s < t + 0.12 ? 0.8 : 1; const tex = useCursor();
  return <mesh position={[p[0] + (1 - e) * 0.7, p[1] - (1 - e) * 0.7, p[2]]} scale={press * bonkAt(s, t, 0.1)}><planeGeometry args={[0.24, 0.3]} /><meshBasicMaterial map={tex} transparent toneMapped={false} /></mesh>; };
const useCursor = () => useMemo(() => { const c = document.createElement("canvas"); c.width = 200; c.height = 250; const g = c.getContext("2d")!; g.lineWidth = 14; g.lineJoin = "round"; g.strokeStyle = INK; g.fillStyle = WHT;
  g.beginPath(); [[30, 15], [30, 195], [75, 155], [105, 225], [140, 210], [110, 142], [170, 140]].forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); g.stroke(); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }, []);
