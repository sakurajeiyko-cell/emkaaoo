// РОЛИК «Why prices end in 99 cents»: 8 шотов по таймингам английского голоса (секунды голоса).
// Голос и музыка сводятся в .github/workflows/render.yml — здесь только картинка и субтитры.
import React from "react";
import * as THREE from "three";
import { AbsoluteFill, Sequence, interpolate, spring, staticFile, useCurrentFrame } from "remotion";
import { loadFont } from "@remotion/fonts";
import plan from "./plan.json";
import { FPS, VFPS, Scene3D, Room, Box, Sign, Shelf, Plant, Mirror, Lamp, Clock, Doodle, Actor, CamKey,
  pointKeys, bonkAt, useSec, HIP, HEAD_Z, REST_F, REST_B, LightPreset } from "./kit";

const fontFamily = "Montserrat";
loadFont({ family: fontFamily, url: staticFile("fonts/montserrat-latin-900-normal.woff2"), weight: "900" });
type V3 = [number, number, number];
type K3 = [number, number, number];
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// ===================================================================== общий реквизит
const Cyl: React.FC<{ p: V3; r: number; h: number; c: string; rough?: number; rot?: V3 }> = ({ p, r, h, c, rough = 0.6, rot = [0, 0, 0] }) => (
  <mesh position={p} rotation={rot} castShadow receiveShadow><cylinderGeometry args={[r, r, h, 24]} />
    <meshStandardMaterial color={c} roughness={rough} /></mesh>);
const Ball: React.FC<{ p: V3; r: number; c: string; s?: V3 }> = ({ p, r, c, s = [1, 1, 1] }) => (
  <mesh position={p} scale={s} castShadow><sphereGeometry args={[r, 18, 12]} /><meshStandardMaterial color={c} roughness={0.6} /></mesh>);
const Rug: React.FC<{ p: V3; s: [number, number]; c: string }> = ({ p, s, c }) => <Box p={p} s={[s[0], 0.01, s[1]]} c={c} line={false} />;
const Pop: React.FC<{ at: number; amt?: number; until?: number; p?: V3; children: React.ReactNode }> = ({ at, amt = 0.5, until = 1e9, p = [0, 0, 0], children }) => {
  const s = useSec();
  const k = s >= at && s < until ? bonkAt(s, at, amt) : 0.0001;
  return <group position={p} scale={[k, k, k]}>{children}</group>;
};
// табличка, текст которой меняется по времени (каждая смена — «бонк»)
const Flip: React.FC<{ p: V3; w: number; h: number; keys: [number, string, string, string][]; sz?: number; frame?: string }> = ({ p, w, h, keys, sz, frame = "#1d1f23" }) => {
  const s = useSec();
  let cur = keys[0], tc = -1;
  for (const k of keys) if (s >= k[0]) { cur = k; tc = k[0]; }
  if (s < keys[0][0]) return null;
  const b = bonkAt(s, tc, 0.35);
  return (<group position={p} scale={[b, b, 1]}>
    <Box p={[0, 0, -0.02]} s={[w + 0.06, h + 0.06, 0.02]} c={frame} />
    <Sign p={[0, 0, 0]} w={w} h={h} text={cur[1]} bg={cur[2]} fg={cur[3]} glow={0.45} sz={sz} />
  </group>);
};
const up = (t0: number, t1: number, side: "f" | "b", x = 0.4, z = HEAD_Z + 0.3): K3[] => {
  const rest = side === "f" ? REST_F : REST_B, sx = side === "f" ? -x : x;
  return [[t0 - 0.2, ...rest], [t0, sx, z], [t1, sx, z], [t1 + 0.25, ...rest]];
};
const D = (as: Actor[]) => as.map((a, i) => <Doodle key={i} a={a} />);
const Bubble: React.FC<{ p: V3; text: string; w?: number; h?: number; sz?: number; bg?: string; fg?: string }> = ({ p, text, w = 0.9, h = 0.24, sz = 46, bg = "#7cc243", fg = "#ffffff" }) => (
  <group position={p}>
    <Box p={[0, 0, -0.02]} s={[w + 0.05, h + 0.05, 0.02]} c="#1d1f23" />
    <Sign p={[0, 0, 0]} w={w} h={h} text={text} bg={bg} fg={fg} glow={0.6} sz={sz} />
  </group>);
const Frame: React.FC<{ p: V3; w: number; h: number; bg: string; fg: string; text: string; sz?: number }> = ({ p, w, h, bg, fg, text, sz }) => (
  <group position={p}><Box p={[0, 0, -0.015]} s={[w + 0.05, h + 0.05, 0.02]} c="#1d1f23" /><Sign p={[0, 0, 0]} w={w} h={h} text={text} bg={bg} fg={fg} glow={0.25} sz={sz} /></group>);

// ценник: «$» + первая цифра (подсвечивается с момента hi) + остаток; бонки в моменты bonks
const PriceTag: React.FC<{ p: V3; d: string; rest: string; hi?: number; bonks?: number[]; scale?: number }> = ({ p, d, rest, hi = 1e9, bonks = [], scale = 1 }) => {
  const s = useSec();
  let k = scale; for (const t of bonks) k *= bonkAt(s, t, 0.3);
  const on = s >= hi, kd = on ? bonkAt(s, hi, 0.45) : 1;
  return (<group position={p} scale={[k, k, k]}>
    <Box p={[0, 0, -0.03]} s={[1.08, 0.56, 0.03]} c="#1d1f23" />
    <Sign p={[0, 0, 0]} w={1.02} h={0.5} text="" bg="#ffffff" fg="#ffffff" glow={0.4} />
    <Sign p={[-0.4, 0.07, 0.005]} w={0.14} h={0.22} text="$" bg="#ffffff" fg="#d64545" glow={0.4} sz={400} />
    <group position={[-0.18, 0, 0.01]} scale={[kd, kd, 1]}>
      <Sign p={[0, 0, 0]} w={0.28} h={0.42} text={d} bg={on ? "#ffd23f" : "#ffffff"} fg="#1d1f23" glow={on ? 0.8 : 0.4} sz={560} />
    </group>
    <Sign p={[0.23, 0, 0.005]} w={0.5} h={0.42} text={rest} bg="#ffffff" fg="#1d1f23" glow={0.4} sz={380} />
  </group>);
};

// ===================================================================== улица (пригород США)
const House: React.FC<{ p: V3; c: string; roof?: string; door?: string }> = ({ p, c, roof = "#8a3b2c", door = "#2f6fd6" }) => (
  <group position={p}>
    <Box p={[0, 0.9, 0]} s={[2.4, 1.8, 2]} c={c} />
    {[-1, 1].map((k) => <Box key={k} p={[k * 0.62, 2.12, 0]} s={[1.45, 0.12, 2.2]} c={roof} rot={[0, 0, -k * 0.6]} />)}
    <Box p={[0, 0.5, 1.01]} s={[0.45, 1.0, 0.04]} c={door} />
    {[-0.75, 0.75].map((x) => <group key={x}><Box p={[x, 1.15, 1.01]} s={[0.5, 0.45, 0.03]} c="#cfe3f2" /><Box p={[x, 1.15, 1.03]} s={[0.04, 0.45, 0.02]} c="#ffffff" line={false} /></group>)}
    <Box p={[0, 0.03, 1.4]} s={[0.5, 0.06, 0.8]} c="#d9d4c8" line={false} />
  </group>);
const Tree: React.FC<{ p: V3; h?: number }> = ({ p, h = 1.0 }) => (
  <group position={p}><Cyl p={[0, h / 2, 0]} r={0.08} h={h} c="#7a4a2c" />
    <Ball p={[0, h + 0.35, 0]} r={0.55} c="#3f8a4b" /><Ball p={[0.3, h + 0.15, 0.1]} r={0.38} c="#4f9e55" /><Ball p={[-0.3, h + 0.2, -0.05]} r={0.4} c="#357a40" /></group>);
const Mailbox: React.FC<{ p: V3 }> = ({ p }) => (
  <group position={p}><Box p={[0, 0.45, 0]} s={[0.06, 0.9, 0.06]} c="#7a4a2c" />
    <Box p={[0, 0.98, 0]} s={[0.2, 0.18, 0.36]} c="#2f6fd6" /><Box p={[0.12, 1.08, -0.05]} s={[0.02, 0.18, 0.04]} c="#d64545" line={false} />
    <Box p={[0.12, 1.15, 0.0]} s={[0.02, 0.06, 0.12]} c="#d64545" line={false} /></group>);
const Hydrant: React.FC<{ p: V3 }> = ({ p }) => (
  <group position={p}><Cyl p={[0, 0.2, 0]} r={0.08} h={0.4} c="#d64545" /><Ball p={[0, 0.42, 0]} r={0.08} c="#d64545" />
    <Cyl p={[0, 0.26, 0]} r={0.04} h={0.26} c="#b83a3a" rot={[0, 0, Math.PI / 2]} /></group>);
const Fence: React.FC<{ p: V3; n?: number }> = ({ p, n = 8 }) => (
  <group position={p}>{Array.from({ length: n }, (_, i) => <Box key={i} p={[i * 0.22, 0.3, 0]} s={[0.1, 0.6, 0.03]} c="#f6f3ea" />)}
    <Box p={[(n - 1) * 0.11, 0.42, -0.03]} s={[n * 0.22, 0.06, 0.03]} c="#f6f3ea" line={false} /></group>);
const StreetLamp: React.FC<{ p: V3 }> = ({ p }) => (
  <group position={p}><Cyl p={[0, 1.2, 0]} r={0.035} h={2.4} c="#2a2d33" /><Box p={[0, 2.45, 0]} s={[0.22, 0.14, 0.22]} c="#2a2d33" /></group>);
const Bush: React.FC<{ p: V3 }> = ({ p }) => <group position={p}><Ball p={[0, 0.2, 0]} r={0.28} c="#4f9e55" s={[1.3, 0.8, 1]} /></group>;

// лимонадный ларёк: стол, вывеска LEMONADE, кувшин, стаканы, ценник (меняется по времени)
const Stand: React.FC<{ p: V3; price: [number, string, string, string][]; c?: string }> = ({ p, price, c = "#ffd23f" }) => (
  <group position={p}>
    <Box p={[0, 0.3, 0]} s={[1.1, 0.6, 0.5]} c={c} />
    <Box p={[0, 0.62, 0]} s={[1.2, 0.04, 0.58]} c="#b8784a" />
    {[-1, 1].map((k) => <Box key={k} p={[k * 0.56, 0.95, -0.22]} s={[0.05, 1.3, 0.05]} c="#b8784a" />)}
    <Box p={[0, 1.6, -0.22]} s={[1.25, 0.06, 0.06]} c="#b8784a" />
    <Sign p={[0, 1.42, -0.2]} w={1.05} h={0.28} text="LEMONADE" bg="#d64545" fg="#ffffff" glow={0.35} sz={62} />
    {/* полосатый тент */}
    {[0, 1, 2, 3, 4].map((i) => <Box key={i} p={[-0.48 + i * 0.24, 1.72, -0.05]} s={[0.24, 0.05, 0.5]} c={i % 2 ? "#ffffff" : "#d64545"} rot={[0.35, 0, 0]} line={false} />)}
    <Cyl p={[-0.3, 0.76, 0.05]} r={0.08} h={0.24} c="#fff3a0" rough={0.2} />
    {[0.05, 0.22, 0.39].map((x) => <Cyl key={x} p={[x, 0.7, 0.12]} r={0.04} h={0.11} c="#f6f3ea" />)}
    <Ball p={[0.42, 0.68, -0.1]} r={0.05} c="#f2e33a" /><Ball p={[0.33, 0.68, -0.14]} r={0.05} c="#f2e33a" />
    <Flip p={[0, 0.33, 0.27]} w={0.6} h={0.32} keys={price} sz={150} />
  </group>);

// машина, облако, флаг, собака, велосипед, кольцо, шарики, клумба, табличка улицы
const Car: React.FC<{ p: V3; c: string; rotY?: number }> = ({ p, c, rotY = 0 }) => (
  <group position={p} rotation={[0, rotY, 0]}>
    <Box p={[0, 0.32, 0]} s={[1.6, 0.36, 0.78]} c={c} r={0.35} />
    <Box p={[-0.1, 0.66, 0]} s={[0.9, 0.32, 0.72]} c={c} r={0.35} />
    {[-1, 1].map((k) => <Box key={k} p={[-0.1, 0.66, k * 0.365]} s={[0.8, 0.24, 0.01]} c="#bfe0ff" line={false} />)}
    <Box p={[0.36, 0.66, 0]} s={[0.01, 0.24, 0.64]} c="#bfe0ff" line={false} />
    {[-1, 1].flatMap((a) => [-1, 1].map((b) => <Cyl key={a + "" + b} p={[a * 0.52, 0.16, b * 0.38]} r={0.16} h={0.1} c="#1d1f23" rot={[Math.PI / 2, 0, 0]} />))}
    <Box p={[0.81, 0.36, 0.25]} s={[0.02, 0.08, 0.14]} c="#fff6c0" e="#fff6c0" ei={0.8} line={false} />
    <Box p={[0.81, 0.36, -0.25]} s={[0.02, 0.08, 0.14]} c="#fff6c0" e="#fff6c0" ei={0.8} line={false} />
  </group>);
const Cloud: React.FC<{ p: V3; k?: number }> = ({ p, k = 1 }) => {
  const s = useSec(); const x = p[0] + s * 0.05;
  return <group position={[x, p[1], p[2]]} scale={[k, k, k]}>
    <mesh><sphereGeometry args={[0.7, 16, 12]} /><meshBasicMaterial color="#ffffff" /></mesh>
    <mesh position={[0.8, -0.15, 0]}><sphereGeometry args={[0.55, 16, 12]} /><meshBasicMaterial color="#ffffff" /></mesh>
    <mesh position={[-0.8, -0.2, 0]}><sphereGeometry args={[0.5, 16, 12]} /><meshBasicMaterial color="#ffffff" /></mesh>
  </group>;
};
const Flag: React.FC<{ p: V3 }> = ({ p }) => {
  const s = useSec();
  return (<group position={p}><Cyl p={[0, 1.2, 0]} r={0.025} h={2.4} c="#c9ccd1" />
    <group position={[0.36, 2.15, 0]} rotation={[0, Math.sin(s * 3) * 0.15, 0]}>
      {[0, 1, 2, 3, 4, 5, 6].map((i) => <Box key={i} p={[0, 0.18 - i * 0.06, 0]} s={[0.7, 0.06, 0.01]} c={i % 2 ? "#ffffff" : "#d64545"} line={false} />)}
      <Box p={[-0.2, 0.09, 0.006]} s={[0.3, 0.24, 0.01]} c="#2f4fa8" line={false} />
    </group></group>);
};
const Dog: React.FC<{ p: V3; rotY?: number }> = ({ p, rotY = 0 }) => {
  const s = useSec();
  return (<group position={p} rotation={[0, rotY, 0]}>
    <Box p={[0, 0.3, 0]} s={[0.45, 0.2, 0.2]} c="#c98a4b" />
    {[-1, 1].flatMap((a) => [-1, 1].map((b) => <Box key={a + "" + b} p={[a * 0.16, 0.1, b * 0.07]} s={[0.05, 0.2, 0.05]} c="#c98a4b" line={false} />))}
    <Box p={[0.27, 0.45, 0]} s={[0.2, 0.18, 0.18]} c="#c98a4b" />
    <Box p={[0.38, 0.42, 0]} s={[0.06, 0.06, 0.08]} c="#1d1f23" line={false} />
    {[-1, 1].map((k) => <Box key={k} p={[0.24, 0.56, k * 0.08]} s={[0.06, 0.1, 0.03]} c="#7a4a2c" line={false} />)}
    <Box p={[-0.27, 0.42, 0]} s={[0.04, 0.16, 0.04]} c="#c98a4b" rot={[0, 0, 0.6 + Math.sin(s * 14) * 0.4]} line={false} />
  </group>);
};
const Bike: React.FC<{ p: V3; rotY?: number }> = ({ p, rotY = 0 }) => (
  <group position={p} rotation={[0, rotY, 0]}>
    {[-1, 1].map((k) => <mesh key={k} position={[k * 0.3, 0.22, 0]}><torusGeometry args={[0.2, 0.025, 8, 24]} /><meshStandardMaterial color="#1d1f23" /></mesh>)}
    <Box p={[0, 0.35, 0]} s={[0.6, 0.04, 0.04]} c="#d64545" rot={[0, 0, 0.1]} line={false} />
    <Box p={[-0.1, 0.5, 0]} s={[0.16, 0.04, 0.08]} c="#1d1f23" line={false} /><Box p={[0.25, 0.55, 0]} s={[0.04, 0.04, 0.3]} c="#1d1f23" line={false} />
  </group>);
const Hoop: React.FC<{ p: V3 }> = ({ p }) => (
  <group position={p}><Cyl p={[0, 1.2, 0]} r={0.04} h={2.4} c="#2a2d33" />
    <Box p={[0, 2.3, 0.1]} s={[0.7, 0.45, 0.04]} c="#ffffff" />
    <mesh position={[0, 2.12, 0.3]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.15, 0.015, 8, 24]} /><meshStandardMaterial color="#e46b2b" /></mesh>
    <Ball p={[0.25, 0.12, 0.5]} r={0.12} c="#e46b2b" /></group>);
const Balloons: React.FC<{ p: V3; cs?: string[] }> = ({ p, cs = ["#d64545", "#ffd23f", "#2f6fd6"] }) => {
  const s = useSec();
  return (<group position={p}>{cs.map((c, i) => { const x = (i - 1) * 0.14, y = 0.55 + (i % 2) * 0.12, w = Math.sin(s * 2 + i) * 0.03;
    return <group key={i}><Box p={[x / 2, y / 2, 0]} s={[0.008, y, 0.008]} c="#1d1f23" line={false} rot={[0, 0, -x * 0.5]} />
      <Ball p={[x + w, y + 0.12, 0]} r={0.11} c={c} s={[1, 1.2, 1]} /></group>; })}</group>);
};
const Flowers: React.FC<{ p: V3; n?: number }> = ({ p, n = 7 }) => {
  const cs = ["#ff5fa2", "#ffd23f", "#d64545", "#8e6bd6", "#ffffff"];
  return <group position={p}><Box p={[(n - 1) * 0.1, 0.05, 0]} s={[n * 0.2, 0.1, 0.25]} c="#7a4a2c" line={false} />
    {Array.from({ length: n }, (_, i) => <Ball key={i} p={[i * 0.2, 0.18, (i % 2) * 0.06 - 0.03]} r={0.07} c={cs[i % 5]} />)}</group>;
};
const StreetSign: React.FC<{ p: V3; text: string }> = ({ p, text }) => (
  <group position={p}><Cyl p={[0, 1.0, 0]} r={0.025} h={2.0} c="#9aa3ad" />
    <Sign p={[0, 2.0, 0.02]} w={0.7} h={0.18} text={text} bg="#2e7a3f" fg="#ffffff" glow={0.4} sz={60} /></group>);
const Garage: React.FC<{ p: V3; c: string }> = ({ p, c }) => (
  <group position={p}><Box p={[0, 0.7, 0]} s={[1.4, 1.4, 1.6]} c={c} />
    <Box p={[0, 0.55, 0.81]} s={[1.1, 1.0, 0.02]} c="#f6f3ea" />
    {[0.25, 0.5, 0.75, 1.0].map((y) => <Box key={y} p={[0, y, 0.825]} s={[1.1, 0.015, 0.01]} c="#c9ccd1" line={false} />)}
    <Box p={[0, 0.02, 1.5]} s={[1.2, 0.03, 1.4]} c="#9aa3ad" line={false} /></group>);

const Street: React.FC<{ hero: [number, string, string, string][]; children?: React.ReactNode }> = ({ hero, children }) => (<>
  <ambientLight intensity={0.35} />
  <Box p={[0, -0.05, -8]} s={[30, 0.1, 26]} c="#7cc243" line={false} r={0.9} />
  <Box p={[0, 0.005, -8]} s={[1.5, 0.02, 26]} c="#4a4f5a" line={false} />
  {[-1, 1].map((k) => <Box key={k} p={[k * 1.05, 0.012, -8]} s={[0.55, 0.02, 26]} c="#d9d4c8" line={false} />)}
  {Array.from({ length: 16 }, (_, i) => <Box key={i} p={[0, 0.02, 1.5 - i * 1.2]} s={[0.08, 0.005, 0.5]} c="#ffd23f" line={false} />)}
  {/* поперечная улица и зебра */}
  <Box p={[0, 0.006, -7.2]} s={[30, 0.02, 1.4]} c="#4a4f5a" line={false} />
  {Array.from({ length: 6 }, (_, i) => <Box key={i} p={[-0.6 + i * 0.24, 0.02, -6.3]} s={[0.14, 0.005, 0.5]} c="#ffffff" line={false} />)}
  {/* дома: ближний ряд, дальний ряд */}
  <House p={[-3.4, 0, -4.6]} c="#f6e3b0" /><House p={[3.4, 0, -4.8]} c="#a8d8ff" roof="#3a4a6a" door="#d64545" />
  <House p={[-6.6, 0, -4.4]} c="#c9f2c9" roof="#2e7a3f" door="#e46b2b" /><House p={[6.7, 0, -4.6]} c="#ffd9b0" roof="#8a3b2c" door="#3f8a4b" />
  <Garage p={[-4.95, 0, -4.8]} c="#f6e3b0" /><Garage p={[4.95, 0, -5.0]} c="#a8d8ff" />
  <House p={[-2.2, 0, -10.0]} c="#ffc9d9" roof="#6a3a5a" /><House p={[2.4, 0, -10.2]} c="#e6d4ff" roof="#4a3a7a" door="#ffd23f" />
  <House p={[-5.6, 0, -10.4]} c="#fff3a0" roof="#a0522d" /><House p={[5.8, 0, -10.6]} c="#bfe8e6" roof="#2f6f7a" door="#d64545" />
  {/* деревья, кусты, клумбы, заборы */}
  <Tree p={[-2.3, 0, -2.6]} h={1.1} /><Tree p={[2.4, 0, -2.5]} h={1.3} /><Tree p={[-4.4, 0, -1.6]} /><Tree p={[4.5, 0, -1.4]} h={1.2} />
  <Tree p={[-1.6, 0, -6.0]} h={1.4} /><Tree p={[1.7, 0, -6.2]} h={1.2} /><Tree p={[-7.5, 0, -7.5]} h={1.5} /><Tree p={[7.6, 0, -7.6]} h={1.4} />
  <Fence p={[-4.2, 0, -3.3]} n={7} /><Fence p={[2.65, 0, -3.3]} n={7} />
  <Flowers p={[-4.1, 0, -3.05]} n={7} /><Flowers p={[2.75, 0, -3.05]} n={7} />
  <Bush p={[-2.6, 0, -1.0]} /><Bush p={[2.75, 0, -0.9]} /><Bush p={[-3.0, 0, -3.6]} /><Bush p={[3.8, 0, -3.7]} />
  {/* улица живёт: машины, флаг, собака, велосипед, кольцо, знак */}
  <Car p={[0.4, 0, -5.3]} c="#d64545" rotY={Math.PI / 2} /><Car p={[-0.42, 0, -8.8]} c="#2f6fd6" rotY={-Math.PI / 2} />
  <Car p={[-3.4, 0, -7.2]} c="#ffd23f" /><Car p={[4.0, 0, -7.25]} c="#2fe0c8" rotY={Math.PI} />
  <Flag p={[-2.05, 0, -3.8]} /><Hoop p={[4.95, 0, -3.6]} />
  <Dog p={[-2.6, 0, -0.35]} rotY={0.6} /><Bike p={[2.5, 0, -1.9]} rotY={0.3} />
  <Mailbox p={[-2.3, 0, -1.6]} /><Mailbox p={[2.25, 0, -2.9]} /><Hydrant p={[0.85, 0, 0.2]} /><Hydrant p={[-0.9, 0, -5.6]} />
  <StreetLamp p={[-0.8, 0, -3.6]} /><StreetLamp p={[0.8, 0, -9.0]} /><StreetSign p={[0.95, 0, -6.6]} text="MAPLE ST" />
  <Cloud p={[-3, 5.0, -14]} k={1.2} /><Cloud p={[3.5, 6.0, -16]} /><Cloud p={[0.5, 4.4, -13]} k={0.8} /><Cloud p={[-7, 6.2, -16]} />
  <mesh position={[5.5, 7.5, -18]}><sphereGeometry args={[1.0, 24, 16]} /><meshBasicMaterial color={[1.6, 1.4, 0.6]} toneMapped={false} /></mesh>
  {/* ларьки + шарики */}
  <Stand p={[-1.6, 0, -1.3]} price={hero} />
  <Balloons p={[-2.15, 1.6, -1.45]} />
  <Stand p={[1.6, 0, -1.3]} c="#7cc243" price={[[0, "99¢", "#ffffff", "#d64545"]]} />
  <Balloons p={[2.15, 1.6, -1.45]} cs={["#7cc243", "#ff5fa2", "#ffd23f"]} />
  {children}
</>);

// ===================================================================== магазин
const ShelfUnit: React.FC<{ p: V3; tags: string[] }> = ({ p, tags }) => {
  const cs = ["#d64545", "#2f6fd6", "#f2c230", "#3f8a4b", "#8e6bd6", "#e46b2b", "#ff5fa2", "#2fe0c8"];
  return (<group position={p}>
    <Box p={[0, 1.0, -0.2]} s={[1.3, 2.0, 0.06]} c="#9aa3ad" />
    {[0.15, 0.65, 1.15, 1.65].map((y, r) => <group key={y}>
      <Box p={[0, y, 0]} s={[1.3, 0.04, 0.45]} c="#c9ccd1" />
      {[0, 1, 2, 3, 4].map((i) => <Box key={i} p={[-0.5 + i * 0.25, y + 0.15, 0]} s={[0.18, 0.26 - ((i + r) % 3) * 0.04, 0.28]} c={cs[(i * 3 + r) % 8]} />)}
      <Sign p={[-0.35 + (r % 2) * 0.5, y - 0.04, 0.235]} w={0.26} h={0.09} text={tags[r % tags.length]} bg="#ffd23f" fg="#1d1f23" glow={0.3} sz={60} />
    </group>)}
  </group>);
};
const Cart: React.FC<{ p: V3; rotY?: number }> = ({ p, rotY = 0 }) => (
  <group position={p} rotation={[0, rotY, 0]}>
    <Box p={[0, 0.55, 0]} s={[0.55, 0.3, 0.38]} c="#c9ccd1" metal={0.5} r={0.3} />
    <Box p={[0, 0.25, 0]} s={[0.04, 0.5, 0.04]} c="#9aa3ad" line={false} />
    <Box p={[-0.3, 0.75, 0]} s={[0.04, 0.12, 0.38]} c="#d64545" />
    {[-1, 1].flatMap((a) => [-1, 1].map((b) => <Ball key={a + "" + b} p={[a * 0.22, 0.05, b * 0.15]} r={0.05} c="#1d1f23" />))}
    <Box p={[0.05, 0.72, 0.02]} s={[0.16, 0.12, 0.12]} c="#e46b2b" /><Box p={[0.15, 0.74, -0.08]} s={[0.1, 0.16, 0.1]} c="#2f6fd6" />
  </group>);
const CanPyramid: React.FC<{ p: V3; c: string; rows?: number }> = ({ p, c, rows = 4 }) => (
  <group position={p}>{Array.from({ length: rows }, (_, r) => Array.from({ length: rows - r }, (_, i) =>
    <group key={r + "_" + i}><Cyl p={[(i - (rows - r - 1) / 2) * 0.13, 0.07 + r * 0.14, 0]} r={0.06} h={0.14} c={c} rough={0.3} />
      <Cyl p={[(i - (rows - r - 1) / 2) * 0.13, 0.07 + r * 0.14, 0]} r={0.061} h={0.05} c="#ffffff" /></group>))}</group>);
const Crate: React.FC<{ p: V3; c: string; tag: string }> = ({ p, c, tag }) => (
  <group position={p}>
    <Box p={[0, 0.3, 0]} s={[0.6, 0.6, 0.45]} c="#b8784a" />
    <group rotation={[-0.35, 0, 0]} position={[0, 0.62, 0.02]}>
      {Array.from({ length: 12 }, (_, i) => <Ball key={i} p={[-0.22 + (i % 4) * 0.145, 0.04 + Math.floor(i / 4) * 0.02, -0.12 + Math.floor(i / 4) * 0.11]} r={0.07} c={c} />)}
    </group>
    <Sign p={[0, 0.3, 0.23]} w={0.4} h={0.16} text={tag} bg="#ffd23f" fg="#1d1f23" glow={0.35} sz={60} />
  </group>);
const Freezer: React.FC<{ p: V3 }> = ({ p }) => (
  <group position={p}>
    <Box p={[0, 0.95, 0]} s={[1.3, 1.9, 0.6]} c="#e8ecf0" r={0.35} />
    {[-0.31, 0.31].map((x) => <group key={x}>
      <mesh position={[x, 1.0, 0.305]}><planeGeometry args={[0.56, 1.5]} /><meshBasicMaterial color={[0.75, 0.95, 1.2]} toneMapped={false} /></mesh>
      {[0.5, 0.95, 1.4].map((y, r) => [0, 1, 2].map((i) => <Box key={y + "" + i} p={[x - 0.17 + i * 0.17, y, 0.2]} s={[0.12, 0.2, 0.08]} c={["#2f6fd6", "#ff5fa2", "#ffd23f", "#7cc243"][(i + r) % 4]} line={false} />))}
    </group>)}
    <Sign p={[0, 1.82, 0.31]} w={0.9} h={0.12} text="ICE CREAM" bg="#2fe0c8" fg="#ffffff" glow={0.6} sz={56} />
  </group>);
const HangSign: React.FC<{ p: V3; text: string; bg: string }> = ({ p, text, bg }) => {
  const s = useSec();
  return (<group position={p} rotation={[0, 0, Math.sin(s * 1.3 + p[0]) * 0.04]}>
    {[-0.3, 0.3].map((x) => <Box key={x} p={[x, 0.25, 0]} s={[0.01, 0.5, 0.01]} c="#1d1f23" line={false} />)}
    <Box p={[0, 0, -0.01]} s={[0.84, 0.26, 0.02]} c="#1d1f23" />
    <Sign p={[0, 0, 0.005]} w={0.8} h={0.22} text={text} bg={bg} fg="#ffffff" glow={0.5} sz={70} /></group>);
};
const Store: React.FC<{ children?: React.ReactNode }> = ({ children }) => (<>
  <Room wall="#fff3c4" floor="#f6f3ea" wain="#ffb84d" ceil="#ffffff" window={false} />
  <ambientLight intensity={0.55} />
  <pointLight position={[0, 2.6, 0.6]} intensity={3.6} decay={1.2} color="#fff8ea" />
  <pointLight position={[-1.8, 2.4, -0.8]} intensity={2.0} decay={1.3} color="#fff4e0" /><pointLight position={[1.8, 2.4, -0.8]} intensity={2.0} decay={1.3} color="#fff4e0" />
  <Lamp p={[-1.2, 2.96, -0.6]} glow={1.4} /><Lamp p={[1.2, 2.96, -0.6]} glow={1.4} /><Lamp p={[-1.2, 2.96, 0.6]} glow={1.4} /><Lamp p={[1.2, 2.96, 0.6]} glow={1.4} />
  {/* пол-«шахматка» */}
  {Array.from({ length: 30 }, (_, i) => (i + Math.floor(i / 6)) % 2 ? null :
    <Box key={i} p={[-2.5 + (i % 6) * 1.0, 0.004, -1.5 + Math.floor(i / 6) * 1.0]} s={[1.0, 0.008, 1.0]} c="#ffe08a" line={false} />)}
  <Sign p={[0, 2.62, -1.97]} w={1.7} h={0.32} text="SUPER MART" bg="#2f6fd6" fg="#ffffff" glow={0.5} sz={58} />
  {[-1.3, 1.3].map((x) => <Box key={x} p={[x, 2.62, -1.97]} s={[0.7, 0.1, 0.02]} c={x < 0 ? "#d64545" : "#ffd23f"} line={false} />)}
  <ShelfUnit p={[-2.25, 0, -1.6]} tags={["$2.99", "$0.99", "$9.99", "$1.49"]} />
  <ShelfUnit p={[2.25, 0, -1.6]} tags={["$3.99", "$4.99", "$19.99", "$0.89"]} />
  <group position={[-2.8, 0, -0.1]} rotation={[0, Math.PI / 2, 0]}><ShelfUnit p={[0, 0, 0]} tags={["$5.99", "$1.99", "$7.99", "$2.49"]} /></group>
  <Freezer p={[2.6, 0, -0.15]} />
  <Sign p={[-2.25, 2.25, -1.97]} w={0.6} h={0.26} text="SALE" bg="#d64545" fg="#ffffff" glow={0.45} sz={120} />
  <Sign p={[2.25, 2.25, -1.97]} w={0.9} h={0.26} text="BEST PRICE" bg="#3f8a4b" fg="#ffffff" glow={0.45} sz={56} />
  <HangSign p={[-1.5, 2.45, -0.6]} text="SNACKS" bg="#e46b2b" /><HangSign p={[1.5, 2.45, -0.6]} text="DRINKS" bg="#2f6fd6" />
  <CanPyramid p={[-1.3, 0, -1.55]} c="#d64545" /><CanPyramid p={[1.3, 0, -1.55]} c="#2fe0c8" />
  <Sign p={[-1.3, 0.75, -1.5]} w={0.5} h={0.18} text="2 FOR $5" bg="#ffd23f" fg="#d64545" glow={0.5} sz={60} />
  <Sign p={[1.3, 0.75, -1.5]} w={0.5} h={0.18} text="NEW!" bg="#ff5fa2" fg="#ffffff" glow={0.5} sz={80} />
  <Crate p={[-1.65, 0, -0.25]} c="#e46b2b" tag="$0.99/lb" /><Crate p={[1.75, 0, -0.55]} c="#d64545" tag="$1.29/lb" />
  <Cart p={[1.05, 0, 0.1]} rotY={-0.4} /><Plant p={[-1.0, 0, -1.7]} h={0.7} />
  {/* выкладка в центре: коробки хлопьев и бутылки */}
  {[-0.72, 0.72].map((x, j) => <group key={x} position={[x, 0, -1.55]}>
    <Box p={[0, 0.2, 0]} s={[0.8, 0.4, 0.4]} c={j ? "#2f6fd6" : "#d64545"} />
    {[0, 1, 2, 3].map((i) => <Box key={i} p={[-0.28 + i * 0.19, 0.55, 0]} s={[0.16, 0.28, 0.1]} c={["#ffd23f", "#e46b2b", "#7cc243", "#ff5fa2"][(i + j) % 4]} />)}
    {[0, 1, 2].map((i) => <Box key={"b" + i} p={[-0.19 + i * 0.19, 0.83, 0]} s={[0.16, 0.26, 0.1]} c={["#2fe0c8", "#8e6bd6", "#ffd23f"][(i + j) % 3]} />)}
    <Sign p={[0, 0.2, 0.205]} w={0.6} h={0.16} text={j ? "SODA" : "CEREAL"} bg="#ffffff" fg="#1d1f23" glow={0.4} sz={70} />
  </group>)}
  <Balloons p={[-2.6, 1.9, -1.5]} cs={["#d64545", "#ffd23f", "#ff5fa2"]} />
  {children}
</>);

// ===================================================================== комната с телефоном
const Sofa: React.FC<{ p: V3; c?: string }> = ({ p, c = "#2f9e9a" }) => (
  <group position={p}>
    <Box p={[0, 0.25, 0]} s={[1.8, 0.3, 0.75]} c={c} /><Box p={[0, 0.62, -0.3]} s={[1.8, 0.55, 0.18]} c={c} />
    {[-1, 1].map((k) => <Box key={k} p={[k * 0.95, 0.4, 0]} s={[0.16, 0.5, 0.75]} c={c} />)}
    <Box p={[-0.6, 0.62, -0.12]} s={[0.32, 0.3, 0.1]} c="#f2c230" rot={[0, 0, 0.2]} /><Box p={[0.65, 0.62, -0.12]} s={[0.3, 0.3, 0.1]} c="#ff5fa2" rot={[0, 0, -0.15]} />
  </group>);
const FloorLamp: React.FC<{ p: V3 }> = ({ p }) => (
  <group position={p}><Cyl p={[0, 0.015, 0]} r={0.15} h={0.03} c="#1d1f23" /><Cyl p={[0, 0.8, 0]} r={0.015} h={1.6} c="#1d1f23" />
    <mesh position={[0, 1.65, 0]}><cylinderGeometry args={[0.13, 0.22, 0.26, 20, 1, true]} /><meshStandardMaterial color="#f6e3b0" side={THREE.DoubleSide} emissive="#ffd27a" emissiveIntensity={0.6} /></mesh></group>);
// огромный телефон: переписка с мамой
const BigPhone: React.FC<{ p: V3 }> = ({ p }) => (
  <group position={p}>
    <Box p={[0, 0, -0.03]} s={[0.95, 1.6, 0.05]} c="#1d1f23" r={0.3} />
    <mesh position={[0, 0, 0]}><planeGeometry args={[0.85, 1.48]} /><meshBasicMaterial color="#eef2f7" toneMapped={false} /></mesh>
    <Sign p={[0, 0.62, 0.004]} w={0.85} h={0.2} text="MOM ♥" bg="#2f6fd6" fg="#ffffff" glow={0.6} sz={80} />
    <Pop at={24.29} p={[-0.08, 0.25, 0.01]} amt={0.5}><Bubble p={[0, 0, 0]} text="We need to talk..." w={0.78} h={0.2} sz={50} bg="#c9ccd1" fg="#1d1f23" /></Pop>
    <Pop at={27.57} p={[-0.08, -0.1, 0.01]} amt={0.6}><Bubble p={[0, 0, 0]} text="...about PIZZA!" w={0.78} h={0.2} sz={54} bg="#ffd23f" fg="#1d1f23" /></Pop>
  </group>);
// сердце, которое «падает» на «heart drops»
const Heart: React.FC<{ p: V3; at: number }> = ({ p, at }) => {
  const s = useSec();
  if (s < at - 0.8) return null;
  const y = interpolate(s, [at, at + 0.45], [0, -1.05], { ...clamp, easing: (k) => k * k });
  const k = s < at ? bonkAt(s, at - 0.8, 0.5) : 1;
  return <group position={[p[0], p[1] + y, p[2]]} scale={[k, k, k]}><Sign p={[0, 0, 0]} w={0.26} h={0.24} text="♥" bg="#ffffff" fg="#d64545" glow={0.5} sz={200} /></group>;
};
const Cat: React.FC<{ p: V3 }> = ({ p }) => {
  const s = useSec();
  return (<group position={p}>
    <Ball p={[0, 0.12, 0]} r={0.16} c="#e46b2b" s={[1.4, 0.8, 1]} /><Ball p={[0.2, 0.22, 0.02]} r={0.1} c="#e46b2b" />
    {[-1, 1].map((k) => <Box key={k} p={[0.2, 0.33, k * 0.05]} s={[0.04, 0.07, 0.04]} c="#e46b2b" rot={[0, 0, 0.3]} line={false} />)}
    <Box p={[-0.24, 0.12, 0]} s={[0.22, 0.03, 0.03]} c="#e46b2b" rot={[0, 0, Math.sin(s * 3) * 0.4]} line={false} />
    {[-1, 1].map((k) => <Box key={"e" + k} p={[0.29, 0.24, k * 0.035]} s={[0.01, 0.02, 0.02]} c="#1d1f23" line={false} />)}
  </group>);
};
const TV: React.FC<{ p: V3 }> = ({ p }) => (
  <group position={p}>
    <Box p={[0, 0.25, 0]} s={[1.2, 0.5, 0.4]} c="#7a4a2c" />
    <Box p={[0, 0.95, -0.05]} s={[1.0, 0.6, 0.05]} c="#1d1f23" />
    <mesh position={[0, 0.95, -0.02]}><planeGeometry args={[0.92, 0.52]} /><meshBasicMaterial color={[0.4, 0.9, 1.3]} toneMapped={false} /></mesh>
    <Sign p={[0, 0.95, -0.015]} w={0.6} h={0.2} text="GAME DAY" bg="#2f6fd6" fg="#ffd23f" glow={0.8} sz={70} />
    <Box p={[-0.35, 0.53, 0]} s={[0.2, 0.06, 0.15]} c="#1d1f23" /><Plant p={[0.45, 0.5, 0]} h={0.25} />
  </group>);
const Living: React.FC<{ children?: React.ReactNode }> = ({ children }) => (<>
  <Room wall="#a8dcff" floor="#b8784a" wain="#ffd23f" ceil="#ffffff" sky="#cfeaff" />
  <ambientLight intensity={0.5} />
  <pointLight position={[0.2, 2.3, 0.9]} intensity={3.4} decay={1.2} color="#fff2dc" />
  <pointLight position={[-1.8, 1.6, -1.2]} intensity={1.6} decay={1.4} color="#ffd9a8" />
  <Rug p={[-0.2, 0.006, -0.6]} s={[2.4, 1.5]} c="#ff5fa2" /><Rug p={[-0.2, 0.008, -0.6]} s={[1.8, 1.0]} c="#ffffff" />
  <Sofa p={[-0.9, 0, -1.55]} c="#e46b2b" /><Cat p={[-1.4, 0.48, -1.45]} />
  <FloorLamp p={[-2.15, 0, -1.7]} /><Shelf p={[2.75, 0, -0.5]} rotY={-Math.PI / 2} w={0.9} h={1.5} />
  <Plant p={[-2.6, 0, -0.4]} h={0.7} /><Plant p={[1.55, 0, -1.75]} h={0.9} /><Plant p={[2.5, 0, -1.7]} h={0.6} />
  <Frame p={[-1.4, 2.05, -1.97]} w={0.45} h={0.55} bg="#ff5fa2" fg="#ffffff" text="♥" sz={200} />
  <Frame p={[-0.6, 2.05, -1.97]} w={0.5} h={0.36} bg="#3f8a4b" fg="#ffd23f" text="HOME" sz={90} />
  <Frame p={[1.55, 2.2, -1.97]} w={0.4} h={0.4} bg="#ffd23f" fg="#d64545" text="★" sz={200} />
  <Clock p={[-0.15, 2.55, -1.97]} hh={6} mm={30} />
  {/* гирлянда */}
  {Array.from({ length: 14 }, (_, i) => <mesh key={i} position={[-2.7 + i * 0.42, 2.78 - Math.sin((i / 13) * Math.PI * 3) ** 2 * 0.08, -1.93]}>
    <sphereGeometry args={[0.025, 8, 6]} /><meshBasicMaterial color={new THREE.Color(["#ffd23f", "#ff5fa2", "#2fe0c8", "#7cc243"][i % 4]).multiplyScalar(1.8)} toneMapped={false} /></mesh>)}
  {/* шторы у окна */}
  {[-0.75, 1.15].map((z) => <Box key={z} p={[-2.9, 1.5, z]} s={[0.04, 1.8, 0.3]} c="#ff5fa2" />)}
  <Box p={[-0.9, 0.22, -0.75]} s={[0.8, 0.04, 0.4]} c="#b8784a" />
  <Box p={[-1.05, 0.26, -0.75]} s={[0.4, 0.05, 0.4]} c="#d9b98a" /><Sign p={[-1.05, 0.29, -0.75]} w={0.3} h={0.1} text="PIZZA" bg="#d64545" fg="#ffffff" glow={0.3} sz={60} rotY={0} />
  <Cyl p={[-0.65, 0.29, -0.7]} r={0.04} h={0.11} c="#2fe0c8" />
  {/* игрушки на полу */}
  {[["#d64545", 0.9], ["#2f6fd6", 1.05], ["#ffd23f", 0.97]].map(([c, x], i) => <Box key={i} p={[x as number, 0.06 + (i === 2 ? 0.12 : 0), -0.2 + (i === 1 ? 0.05 : 0)]} s={[0.12, 0.12, 0.12]} c={c as string} rot={[0, i * 0.4, 0]} />)}
  <Ball p={[1.25, 0.12, 0.1]} r={0.12} c="#e46b2b" />
  {children}
</>);

// ===================================================================== бутик
const Mannequin: React.FC<{ p: V3; c: string }> = ({ p, c }) => (
  <group position={p}>
    <Cyl p={[0, 0.02, 0]} r={0.2} h={0.04} c="#1d1f23" /><Cyl p={[0, 0.3, 0]} r={0.02} h={0.6} c="#1d1f23" />
    <mesh position={[0, 0.95, 0]} castShadow><coneGeometry args={[0.36, 0.75, 24, 1, true]} /><meshStandardMaterial color={c} side={THREE.DoubleSide} /></mesh>
    <Box p={[0, 1.42, 0]} s={[0.3, 0.32, 0.16]} c={c} />
    <Ball p={[0, 1.7, 0]} r={0.11} c="#efe0cf" />
    <Box p={[0, 1.2, 0.09]} s={[0.32, 0.05, 0.02]} c="#ffffff" line={false} />
  </group>);
const Rack: React.FC<{ p: V3; cs: string[] }> = ({ p, cs }) => (
  <group position={p}>
    {[-1, 1].map((k) => <Box key={k} p={[k * 0.55, 0.75, 0]} s={[0.04, 1.5, 0.04]} c="#1d1f23" />)}
    <Box p={[0, 1.48, 0]} s={[1.15, 0.03, 0.03]} c="#1d1f23" />
    {cs.map((c, i) => <Box key={i} p={[-0.42 + i * 0.17, 1.05, 0]} s={[0.12, 0.8, 0.38]} c={c} />)}
  </group>);
const Pendant: React.FC<{ p: V3; c?: string }> = ({ p, c = "#ffd23f" }) => (
  <group position={p}><Box p={[0, 0.3, 0]} s={[0.01, 0.6, 0.01]} c="#1d1f23" line={false} />
    <mesh position={[0, 0, 0]}><coneGeometry args={[0.16, 0.16, 20, 1, true]} /><meshStandardMaterial color={c} side={THREE.DoubleSide} /></mesh>
    <mesh position={[0, -0.07, 0]}><sphereGeometry args={[0.05, 10, 8]} /><meshBasicMaterial color={[1.3, 1.2, 0.9]} toneMapped={false} /></mesh></group>);
const Bag: React.FC<{ p: V3; c: string }> = ({ p, c }) => (
  <group position={p}><Box p={[0, 0.1, 0]} s={[0.24, 0.18, 0.1]} c={c} />
    <mesh position={[0, 0.2, 0]}><torusGeometry args={[0.07, 0.01, 6, 16, Math.PI]} /><meshStandardMaterial color="#1d1f23" /></mesh></group>);
const ShoeShelf: React.FC<{ p: V3 }> = ({ p }) => (
  <group position={p}>{[0.3, 0.7, 1.1].map((y, r) => <group key={y}>
    <Box p={[0, y, 0]} s={[1.0, 0.03, 0.3]} c="#ffffff" />
    {[0, 1, 2].map((i) => <Box key={i} p={[-0.32 + i * 0.32, y + 0.06, 0]} s={[0.2, 0.09, 0.12]} c={["#d64545", "#1d1f23", "#ffd23f", "#2f6fd6", "#ff5fa2"][(i + r * 2) % 5]} />)}
  </group>)}</group>);
const Boutique: React.FC<{ children?: React.ReactNode }> = ({ children }) => (<>
  <Room wall="#ffd1e3" floor="#f6f3ea" wain="#ff8fbf" ceil="#f2b8cf" sky="#ffe3ef" />
  <ambientLight intensity={0.5} />
  <pointLight position={[0, 1.9, 0.8]} intensity={2.3} decay={1.2} color="#fff0e6" />
  <pointLight position={[0, 2.2, -1.0]} intensity={1.6} decay={1.4} color="#ffe6f0" />
  {[-1.4, 0, 1.4].map((x, i) => <Pendant key={x} p={[x, 2.45, -0.9]} c={["#ffd23f", "#2fe0c8", "#ff5fa2"][i]} />)}
  <Sign p={[0, 2.62, -1.97]} w={1.5} h={0.3} text="BOUTIQUE" bg="#1d1f23" fg="#ffd23f" glow={0.5} sz={64} />
  <Mannequin p={[-0.72, 0, -1.3]} c="#8e6bd6" /><Mannequin p={[0.72, 0, -1.3]} c="#8e6bd6" />
  <Box p={[0, 0.05, -1.3]} s={[2.4, 0.1, 0.7]} c="#ffffff" />
  <Rack p={[-2.2, 0, -1.6]} cs={["#d64545", "#2f6fd6", "#f2c230", "#3f8a4b", "#ff5fa2", "#2fe0c8"]} />
  <Rack p={[2.2, 0, -1.6]} cs={["#e46b2b", "#8e6bd6", "#ffffff", "#2f6fd6", "#d64545", "#f2c230"]} />
  <group position={[-2.75, 0, -0.3]} rotation={[0, Math.PI / 2, 0]}><Rack p={[0, 0, 0]} cs={["#ffd23f", "#ff5fa2", "#2fe0c8", "#d64545", "#7cc243", "#8e6bd6"]} /></group>
  <group position={[2.8, 0, -0.5]} rotation={[0, -Math.PI / 2, 0]}><ShoeShelf p={[0, 0, 0]} /></group>
  <Mirror p={[1.45, 1.2, -1.93]} w={0.5} h={1.1} />
  {/* стол с сумками */}
  <Box p={[-1.45, 0.4, -0.35]} s={[0.8, 0.04, 0.45]} c="#ffffff" /><Box p={[-1.45, 0.2, -0.35]} s={[0.6, 0.4, 0.3]} c="#ff8fbf" />
  <Bag p={[-1.7, 0.42, -0.35]} c="#d64545" /><Bag p={[-1.4, 0.42, -0.3]} c="#ffd23f" /><Bag p={[-1.15, 0.42, -0.4]} c="#1d1f23" />
  <Plant p={[-2.65, 0, -1.7]} h={0.8} /><Plant p={[2.65, 0, -1.7]} h={0.8} />
  <Sign p={[-2.2, 2.05, -1.97]} w={0.6} h={0.26} text="SALE" bg="#d64545" fg="#ffffff" glow={0.45} sz={120} />
  <Sign p={[2.2, 2.05, -1.97]} w={0.6} h={0.26} text="NEW IN" bg="#2fe0c8" fg="#ffffff" glow={0.45} sz={90} />
  <Balloons p={[-1.95, 1.6, -1.2]} cs={["#ff5fa2", "#ffffff", "#ffd23f"]} />
  <Rug p={[0, 0.006, -0.5]} s={[2.6, 1.6]} c="#ff8fbf" /><Rug p={[0, 0.008, -0.5]} s={[2.2, 1.2]} c="#ffffff" />
  {children}
</>);

// ===================================================================== герои
const HERO = { body: "#e46b2b", hair: "spiky" as const };
const RIVAL = { body: "#3f8a4b", hair: "slick" as const };
const Q_LOOKS = [{ body: "#4a90d9", hair: "bowl" as const }, { body: "#d65a7a", hair: "long" as const }, { body: "#8e6bd6", hair: "spiky" as const },
  { body: "#f2c230", hair: "slick" as const }, { body: "#2f9e9a", hair: "long" as const }];
const Q_POS: [number, number][] = [[0.95, -0.95], [0.95, -1.95], [0.9, -2.95], [0.95, -3.95], [0.9, -4.95]];
const queue = (t0: number, show = 17.0, moveAt?: number): Actor[] => Q_POS.map(([x, z], i) => ({
  pos: [x, 0, z] as V3, seed: 10 + i, look: Q_LOOKS[i],
  hidden: show > t0 ? [[0, show + i * 0.12]] as [number, number][] : undefined,
  walk: moveAt ? [[moveAt + i * 0.12, x, z], [moveAt + 0.9 + i * 0.12, -x, z]] as K3[] : undefined,
  expr: moveAt ? [[t0, "neutral"], [t0 + 1.2 + i * 0.3, "grin"], [moveAt, "realize"], [moveAt + 0.6, "proud"], [moveAt + 1.4 + i * 0.2, "grin"]]
    : [[t0, "grin"], [show + i * 0.12, "proud"], [show + 0.8 + i * 0.2, "grin"], [show + 1.8, "smug"], [show + 2.8, "laugh"], [show + 3.6, "grin"]],
}));

type Shot = { t0: number; t1: number; cam: CamKey[]; focus: V3; light?: LightPreset; bg?: string; blur?: number; body: React.ReactNode };

// 1. хук: два одинаковых ценника
const S1_H: Actor = { pos: [0, 0, -0.75], seed: 1, look: HERO,
  expr: [[0, "neutral"], [0.3, "realize"], [1.0, "grin"], [1.7, "smug"], [2.6, "blank"], [3.2, "nervous"], [3.84, "shock"]],
  handF: pointKeys(0.35, -0.9, 0.9, 0.6, "f"), handB: pointKeys(1.1, 0.9, 0.9, 0.6, "b") };
// 2. мой ларёк за $1, прохожий уходит
const S2_H: Actor = { pos: [-1.55, 0, -1.75], seed: 1, look: HERO,
  expr: [[4.8, "grin"], [5.6, "proud"], [6.48, "grin"], [7.44, "proud"], [8.4, "smug"], [9.4, "realize"], [10.0, "grin"], [10.44, "nervous"], [11.2, "shock"], [11.7, "blank"]],
  handF: up(6.5, 7.2, "f"), handB: up(6.5, 7.2, "b"), talk: [[9.9, 10.4]] };
const S2_G: Actor = { pos: [0.2, 0, -4.0], seed: 3, look: { body: "#4a90d9", hair: "slick", tie: "#d64545" },
  walk: [[9.0, 0.2, -4.0], [10.0, -0.75, -1.15], [11.2, -0.75, -1.15], [12.4, 0.3, -3.6]],
  expr: [[4.8, "neutral"], [10.0, "neutral"], [10.44, "blank"], [10.95, "stern"], [11.4, "neutral"]] };
// 3. ларёк через дорогу: 99 центов и очередь
const S3_H: Actor = { pos: [-1.55, 0, -1.75], seed: 1, look: HERO,
  expr: [[12.16, "neutral"], [13.3, "realize"], [14.7, "stern"], [15.6, "shock"], [16.4, "nervous"], [17.2, "shock"]] };
const S3_R: Actor = { pos: [1.6, 0, -1.75], seed: 2, look: RIVAL,
  expr: [[12.16, "smug"], [13.6, "grin"], [15.52, "proud"], [16.4, "smug"], [17.1, "laugh"]],
  handB: up(15.5, 16.3, "b") };
// 4. «It's one cent!»
const S4_H: Actor = { pos: [-1.55, 0, -1.75], seed: 1, look: HERO,
  expr: [[18.25, "shock"], [19.5, "stern"], [20.29, "nervous"], [21.0, "shock"], [21.7, "blank"]], talk: [[18.25, 19.3]],
  handB: [...pointKeys(18.6, 0.9, 0.5, 1.2, "b"), [20.1, ...REST_B], [20.3, 0.42, HIP + 0.5], [21.4, 0.42, HIP + 0.5], [21.7, ...REST_B]] as K3[],
  handF: [[20.1, ...REST_F], [20.3, -0.42, HIP + 0.5], [21.4, -0.42, HIP + 0.5], [21.7, ...REST_F]] as K3[] };
const S4_R: Actor = { pos: [1.6, 0, -1.75], seed: 2, look: RIVAL,
  expr: [[18.25, "smug"], [19.4, "laugh"], [20.5, "smug"], [21.5, "grin"]] };
// 5. «Мама: нам надо поговорить… о пицце»
const S5_H: Actor = { pos: [-0.4, 0, -0.8], seed: 1, look: HERO,
  expr: [[22.17, "neutral"], [22.73, "grin"], [23.49, "realize"], [24.29, "nervous"], [25.3, "shock"], [26.1, "nervous"], [26.9, "blank"], [27.85, "laugh"], [28.3, "grin"]],
  handB: pointKeys(23.6, 0.9, 0.8, 0.9, "b"),
  handF: [[27.6, ...REST_F], [27.85, -0.36, HEAD_Z + 0.12], [28.4, -0.36, HEAD_Z + 0.12], [28.6, ...REST_F]] as K3[] };
// 6. мозг читает первую цифру
const S6_H: Actor = { pos: [0, 0, -0.65], seed: 1, look: HERO,
  expr: [[28.57, "neutral"], [29.25, "realize"], [30.9, "smug"], [32.1, "realize"], [33.2, "grin"], [34.13, "proud"], [35.08, "grin"], [35.87, "nervous"], [36.71, "shock"], [37.4, "stern"]],
  handF: pointKeys(34.13, -0.9, 0.9, 0.9, "f"), handB: pointKeys(35.87, 0.9, 0.9, 0.9, "b") };
// 7. эксперимент с платьями
const S7_P: Actor = { pos: [0, 0, -0.75], seed: 5, look: { body: "#f6f3ea", hair: "slick", tie: "#2f6fd6", lanyard: true },
  expr: [[37.87, "proud"], [38.9, "smug"], [39.96, "grin"], [41.15, "realize"], [42.15, "smug"], [43.35, "realize"], [44.27, "shock"], [45.3, "smug"], [46.4, "proud"], [47.2, "grin"]],
  handF: pointKeys(39.96, -0.9, 0.8, 0.8, "f"), handB: pointKeys(41.15, 0.9, 0.8, 0.8, "b"), talk: [[38.0, 39.6], [45.0, 46.2]] };
const S7_Q: Actor[] = [[1.25, -0.85], [1.5, -1.55], [0.3, -1.75]].map(([x, z], i) => ({ pos: [x, 0, z] as V3, seed: 20 + i, look: Q_LOOKS[i],
  hidden: [[0, 43.35 + i * 0.15]] as [number, number][],
  expr: [[37.87, "grin"], [43.35 + i * 0.15, "proud"], [44.27, "laugh"], [45.4 + i * 0.3, "grin"], [46.6, "smug"]] }));
// 8. финал: новая табличка 99¢ — и очередь переходит к герою
const S8_H: Actor = { pos: [-1.55, 0, -1.75], seed: 1, look: HERO,
  expr: [[47.79, "smug"], [48.5, "grin"], [49.43, "proud"], [50.0, "smug"], [50.87, "proud"], [51.7, "grin"], [52.3, "laugh"], [53.3, "proud"]],
  handB: [[49.2, ...REST_B], [49.43, 0.4, HEAD_Z + 0.25], [49.9, 0.4, HEAD_Z + 0.25], [50.2, 0.3, HIP + 0.2], [50.4, 0.18, HIP + 0.25], [50.6, 0.32, HIP + 0.2], [50.9, ...REST_B]] as K3[],
  handF: up(52.3, 53.3, "f") };
const S8_R: Actor = { pos: [1.6, 0, -1.75], seed: 2, look: RIVAL,
  expr: [[47.79, "smug"], [49.0, "grin"], [50.87, "realize"], [52.3, "shock"], [53.2, "nervous"]] };

const HERO_PRICE: [number, string, string, string][] = [[0, "$1", "#ffffff", "#1d1f23"]];
const FINAL_PRICE: [number, string, string, string][] = [[0, "$1", "#ffffff", "#1d1f23"], [50.87, "99¢", "#ffd23f", "#d64545"]];
const SKY = "#9fd3ff";

const SHOTS: Shot[] = [
  { t0: 0.0, t1: 4.8, focus: [0, 1.2, -0.8],
    cam: [[0, [0.0, 1.32, 1.7], [0, 1.4, -1.2], 76], [4.8, [0.25, 1.3, 1.4], [0, 1.4, -1.2], 74]],
    body: <Store>
      <PriceTag p={[-0.72, 1.75, -1.85]} d="4" rest=".99" bonks={[0.24]} scale={0.9} />
      <PriceTag p={[0.72, 1.75, -1.85]} d="5" rest=".00" bonks={[1.0]} scale={0.9} />
      <Pop at={3.84} p={[0.5, 1.6, -0.7]} amt={0.6}><Sign p={[0, 0, 0]} w={0.36} h={0.3} text="?!" bg="#d64545" fg="#ffffff" glow={0.8} sz={200} /></Pop>
      {D([S1_H])}</Store> },
  { t0: 4.8, t1: 12.16, focus: [-1.5, 1.0, -1.5], bg: SKY,
    cam: [[4.8, [-0.15, 1.3, 1.1], [-1.4, 1.0, -1.6], 74], [12.16, [-0.45, 1.28, 0.8], [-1.3, 1.0, -1.6], 72]],
    body: <Street hero={HERO_PRICE}>{D([S2_H, S2_G])}</Street> },
  { t0: 12.16, t1: 18.25, focus: [1.4, 1.0, -1.8], bg: SKY,
    cam: [[12.16, [-0.4, 1.35, 1.7], [1.1, 1.05, -2.2], 76], [18.25, [0.05, 1.33, 1.35], [1.2, 1.05, -2.2], 74]],
    body: <Street hero={HERO_PRICE}>
      <Pop at={15.52} p={[1.6, 2.15, -1.3]} amt={0.5}><Sign p={[0, 0, 0]} w={0.5} h={0.26} text="99¢!" bg="#ffd23f" fg="#d64545" glow={0.8} sz={150} /></Pop>
      {D([S3_H, S3_R, ...queue(12.16, 17.0)])}</Street> },
  { t0: 18.25, t1: 22.17, focus: [-1.5, 1.05, -1.7], bg: SKY,
    cam: [[18.25, [-3.0, 1.35, 0.8], [-0.3, 1.1, -2.2], 74], [22.17, [-2.8, 1.33, 0.55], [-0.3, 1.1, -2.2], 72]],
    body: <Street hero={HERO_PRICE}>
      <Pop at={18.25} until={19.6} p={[-1.15, 2.05, -1.55]} amt={0.6}><Bubble p={[0, 0, 0]} text="IT'S ONE CENT!" w={0.8} h={0.22} sz={80} bg="#d64545" /></Pop>
      <Pop at={20.29} p={[-1.3, 1.95, -1.55]} amt={0.5}><Sign p={[0, 0, 0]} w={0.3} h={0.3} text="?" bg="#ffd23f" fg="#1d1f23" glow={0.8} sz={220} /></Pop>
      {D([S4_H, S4_R, ...queue(18.25, 0)])}</Street> },
  { t0: 22.17, t1: 28.57, focus: [-0.4, 1.25, -1.0],
    cam: [[22.17, [-0.35, 1.32, 1.7], [0.1, 1.3, -1.3], 74], [28.57, [0.05, 1.3, 1.4], [0.15, 1.3, -1.3], 72]],
    body: <Living>
      <group position={[0.55, 1.5, -1.35]} scale={1.2}><BigPhone p={[0, 0, 0]} /></group>
      <Heart p={[0.0, 1.05, -0.55]} at={25.9} />
      {D([S5_H])}</Living> },
  { t0: 28.57, t1: 37.87, focus: [0, 1.3, -1.0],
    cam: [[28.57, [-0.2, 1.36, 1.8], [0, 1.45, -1.3], 76], [33.2, [0.0, 1.34, 1.6], [0, 1.45, -1.3], 74], [37.87, [0.2, 1.32, 1.45], [0, 1.45, -1.3], 72]],
    body: <Store>
      <PriceTag p={[-0.72, 1.75, -1.85]} d="4" rest=".99" hi={33.17} bonks={[34.13]} scale={0.9} />
      <PriceTag p={[0.72, 1.75, -1.85]} d="5" rest=".00" hi={33.17} bonks={[35.87]} scale={0.9} />
      <Sweep a={30.93} b={31.6} y={2.28} />
      <Pop at={35.08} p={[-0.72, 1.25, -1.82]} amt={0.6}><Sign p={[0, 0, 0]} w={0.7} h={0.22} text="CHEAP!" bg="#3f8a4b" fg="#ffffff" glow={0.6} sz={110} /></Pop>
      <Pop at={36.71} p={[0.72, 1.25, -1.82]} amt={0.6}><Sign p={[0, 0, 0]} w={0.9} h={0.22} text="EXPENSIVE!" bg="#d64545" fg="#ffffff" glow={0.6} sz={90} /></Pop>
      {D([S6_H])}</Store> },
  { t0: 37.87, t1: 47.79, focus: [0.2, 1.25, -1.0],
    cam: [[37.87, [-0.25, 1.36, 2.4], [0.15, 1.3, -1.2], 76], [42.8, [0.05, 1.34, 2.25], [0.2, 1.3, -1.2], 76], [47.79, [0.3, 1.32, 2.1], [0.25, 1.3, -1.2], 74]],
    body: <Boutique>
      <Flip p={[-0.72, 2.12, -1.3]} w={0.5} h={0.26} sz={150} keys={[[0, "$34", "#ffffff", "#1d1f23"]]} />
      <Flip p={[0.72, 2.12, -1.3]} w={0.5} h={0.26} sz={150} keys={[[0, "$39", "#ffffff", "#1d1f23"], [43.35, "$39", "#ffd23f", "#d64545"]]} />
      <Pop at={44.27} p={[0.72, 1.25, -1.05]} amt={0.7}><Sign p={[0, 0, 0]} w={0.6} h={0.24} text="SOLD!" bg="#d64545" fg="#ffffff" glow={0.8} sz={120} /></Pop>
      <Flip p={[0, 2.62, -1.5]} w={0.7} h={0.26} sz={120} keys={[[45.6, "$40.00", "#ffffff", "#1d1f23"], [46.96, "$39.99", "#ffd23f", "#d64545"]]} />
      {D([S7_P, ...S7_Q])}</Boutique> },
  { t0: 47.79, t1: 54.0, focus: [-1.5, 1.05, -1.7], bg: "#ffd9b0",
    cam: [[47.79, [-3.0, 1.35, 0.8], [-0.3, 1.1, -2.2], 74], [51.0, [-2.8, 1.33, 0.55], [-0.3, 1.1, -2.2], 72], [54.0, [-3.1, 1.36, 0.95], [-0.1, 1.1, -2.3], 74]],
    body: <Street hero={FINAL_PRICE}>
      {D([S8_H, S8_R, ...queue(47.79, 0, 52.19)])}</Street> },
];

// стрелка «слева направо» над ценниками
function Sweep({ a, b, y }: { a: number; b: number; y: number }) {
  const s = useSec();
  if (s < a - 0.1 || s > b + 0.8) return null;
  const x = interpolate(s, [a, b], [-1.1, 1.1], clamp);
  return <group position={[x, y, -1.8]} scale={bonkAt(s, a, 0.4)}><Sign p={[0, 0, 0]} w={0.4} h={0.22} text="→" bg="#2f6fd6" fg="#ffffff" glow={0.8} sz={200} /></group>;
}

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
const OV = 0.3;   // наплыв между шотами, с
const Fade: React.FC<{ dur: number; children: React.ReactNode }> = ({ dur, children }) => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{ opacity: dur ? interpolate(f, [0, dur], [0, 1], clamp) : 1 }}>{children}</AbsoluteFill>;
};
export const TOTAL = RF(SHOTS[SHOTS.length - 1].t1);
export const Video: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "black" }}>
    {SHOTS.map((s, i) => {
      const from = RF(i ? s.t0 - OV : s.t0), to = RF(s.t1);
      return (
        <Sequence key={i} from={from} durationInFrames={to - from}>
          <Fade dur={i ? RF(OV) : 0}>
            <Scene3D t0={from / VFPS} cam={s.cam} focus={s.focus} light={s.light} bg={s.bg} blur={s.blur}>{s.body}</Scene3D>
          </Fade>
        </Sequence>
      );
    })}
    {/* голос и музыка сводятся отдельно (ffmpeg в .github/workflows/render.yml) — рендер видео без звука */}
    <Caption />
  </AbsoluteFill>
);
