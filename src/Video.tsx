// РОЛИК «What happens if you don't sleep for 7 days»: 9 шотов по таймингам английского голоса (секунды голоса).
// Голос и музыка сводятся в .github/workflows/render.yml — здесь только картинка и субтитры.
import React from "react";
import * as THREE from "three";
import { AbsoluteFill, Sequence, interpolate, spring, staticFile, useCurrentFrame } from "remotion";
import { loadFont } from "@remotion/fonts";
import plan from "./plan.json";
import { FPS, VFPS, Scene3D, Room, Box, Sign, Clock, Shelf, Plant, Desk, Chair, Monitor, Doodle, Actor, CamKey,
  pointKeys, bonkAt, useSec, HIP, HEAD_Z, REST_F, REST_B, LightPreset, canvasTex } from "./kit";

const fontFamily = "Montserrat";
loadFont({ family: fontFamily, url: staticFile("fonts/montserrat-latin-900-normal.woff2"), weight: "900" });
type V3 = [number, number, number];
type K3 = [number, number, number];
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const NIGHT = "#0e1633";


// ===================================================================== общий реквизит
const Neon: React.FC<{ p: V3; s: V3; c: string; k?: number }> = ({ p, s, c, k = 2.2 }) => (
  <mesh position={p}><boxGeometry args={s} /><meshBasicMaterial color={new THREE.Color(c).multiplyScalar(k)} toneMapped={false} /></mesh>);
const Cyl: React.FC<{ p: V3; r: number; h: number; c: string; e?: string; rough?: number; rot?: V3 }> = ({ p, r, h, c, e, rough = 0.6, rot = [0, 0, 0] }) => (
  <mesh position={p} rotation={rot} castShadow receiveShadow><cylinderGeometry args={[r, r, h, 24]} />
    <meshStandardMaterial color={c} roughness={rough} emissive={e ?? "#000"} emissiveIntensity={e ? 0.5 : 0} /></mesh>);
const Ball: React.FC<{ p: V3; r: number; c: string }> = ({ p, r, c }) => (
  <mesh position={p} castShadow><sphereGeometry args={[r, 16, 12]} /><meshStandardMaterial color={c} roughness={0.5} /></mesh>);
const Rug: React.FC<{ p: V3; s: [number, number]; c: string }> = ({ p, s, c }) => <Box p={p} s={[s[0], 0.01, s[1]]} c={c} line={false} />;
const Coin: React.FC<{ p: V3 }> = ({ p }) => <Box p={p} s={[0.06, 0.012, 0.06]} c="#f2c230" metal={0.6} r={0.35} line={false} />;
// появление с «бонком»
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

// ===================================================================== реквизит
// вешалка с пальто и шляпой — в темноте похожа на человека (в шоте 7 и в финале у неё «появляются» глаза)
const CoatRack: React.FC<{ p: V3; eyes?: [number, number][] }> = ({ p, eyes = [] }) => {
  const s = useSec();
  const on = eyes.find(([a, b]) => s >= a && s < b);
  const blink = on && Math.floor(s * 30) % 70 < 3;
  const look = on ? Math.sin(s * 1.3) * 0.008 : 0;
  const pop = on ? bonkAt(s, on[0], 0.6) : 1;
  return (<group position={p}>
    <Box p={[0, 0.02, 0]} s={[0.5, 0.04, 0.08]} c="#4a2f1e" /><Box p={[0, 0.02, 0]} s={[0.08, 0.04, 0.5]} c="#4a2f1e" />
    <Cyl p={[0, 0.9, 0]} r={0.025} h={1.8} c="#4a2f1e" />
    {/* пальто */}
    <Box p={[0, 1.12, 0.06]} s={[0.46, 0.82, 0.22]} c="#6b4a3a" r={0.8} />
    <Box p={[0, 1.18, 0.175]} s={[0.04, 0.68, 0.01]} c="#3b2820" line={false} />
    {[1.35, 1.15, 0.95].map((y) => <Ball key={y} p={[0.05, y, 0.18]} r={0.018} c="#f2c230" />)}
    <Box p={[0, 1.5, 0.08]} s={[0.3, 0.1, 0.24]} c="#4e352a" />
    {/* шарф */}
    <Box p={[0, 1.58, 0.08]} s={[0.24, 0.07, 0.2]} c="#d64545" />
    <Box p={[0.07, 1.42, 0.19]} s={[0.07, 0.24, 0.02]} c="#d64545" rot={[0, 0, 0.1]} />
    {/* «голова»-темнота и шляпа */}
    <mesh position={[0, 1.7, 0.05]} castShadow><sphereGeometry args={[0.12, 16, 12]} /><meshStandardMaterial color="#1e1a22" roughness={0.9} /></mesh>
    <Cyl p={[0, 1.8, 0.04]} r={0.22} h={0.025} c="#24202a" />
    <Cyl p={[0, 1.88, 0.04]} r={0.13} h={0.16} c="#24202a" />
    <Cyl p={[0, 1.83, 0.04]} r={0.135} h={0.03} c="#8e6bd6" />
    {on ? <group position={[0, 1.7, 0.16]} scale={[pop, blink ? 0.1 : pop, pop]}>
      {[-1, 1].map((k) => <group key={k}>
        <mesh position={[k * 0.045, 0, 0]}><sphereGeometry args={[0.032, 14, 10]} /><meshBasicMaterial color={[1.6, 1.5, 1.2]} toneMapped={false} /></mesh>
        <mesh position={[k * 0.045 + look, 0, 0.028]}><sphereGeometry args={[0.013, 10, 8]} /><meshBasicMaterial color="#000" /></mesh>
      </group>)}
    </group> : null}
  </group>);
};
const Sofa: React.FC<{ p: V3; c?: string }> = ({ p, c = "#2f9e9a" }) => (
  <group position={p}>
    <Box p={[0, 0.25, 0]} s={[1.8, 0.3, 0.75]} c={c} />
    <Box p={[0, 0.62, -0.3]} s={[1.8, 0.55, 0.18]} c={c} />
    {[-1, 1].map((k) => <Box key={k} p={[k * 0.95, 0.4, 0]} s={[0.16, 0.5, 0.75]} c={c} />)}
    <Box p={[-0.42, 0.44, 0.05]} s={[0.8, 0.08, 0.6]} c="#3fb8b2" /><Box p={[0.42, 0.44, 0.05]} s={[0.8, 0.08, 0.6]} c="#3fb8b2" />
    <Box p={[-0.6, 0.62, -0.12]} s={[0.32, 0.3, 0.1]} c="#f2c230" rot={[0, 0, 0.2]} />
    <Box p={[0.65, 0.62, -0.12]} s={[0.3, 0.3, 0.1]} c="#ff5fa2" rot={[0, 0, -0.15]} />
    {[-1, 1].map((k) => <Box key={"l" + k} p={[k * 0.8, 0.05, 0.28]} s={[0.06, 0.1, 0.06]} c="#2a1d1a" line={false} />)}
  </group>);
const ChipsBag: React.FC<{ p: V3; rot?: V3; scale?: number }> = ({ p, rot = [0, 0, 0], scale = 1 }) => (
  <group position={p} rotation={rot} scale={[scale, scale, scale]}>
    <Box p={[0, 0.12, 0]} s={[0.2, 0.24, 0.07]} c="#ffd23f" r={0.4} />
    <Box p={[0, 0.25, 0]} s={[0.2, 0.03, 0.05]} c="#e46b2b" />
    <Sign p={[0, 0.12, 0.036]} w={0.16} h={0.08} text="CHIPS" bg="#d64545" fg="#ffffff" glow={0.3} sz={70} />
  </group>);
const PhoneProp: React.FC<{ p: V3; rot?: V3; scale?: number; glow?: string }> = ({ p, rot = [0, 0, 0], scale = 1, glow = "#2fe0c8" }) => (
  <group position={p} rotation={rot} scale={[scale, scale, scale]}>
    <Box p={[0, 0, 0]} s={[0.08, 0.15, 0.012]} c="#1d1f23" r={0.3} />
    <mesh position={[0, 0, 0.007]}><planeGeometry args={[0.068, 0.13]} /><meshBasicMaterial color={new THREE.Color(glow).multiplyScalar(1.3)} toneMapped={false} /></mesh>
  </group>);
const Bill: React.FC<{ p: V3; rot?: V3; scale?: number }> = ({ p, rot = [0, 0, 0], scale = 1 }) => (
  <group position={p} rotation={rot} scale={[scale, scale, scale]}>
    <Box p={[0, 0, -0.004]} s={[0.36, 0.17, 0.006]} c="#2e7a3f" line />
    <Sign p={[0, 0, 0]} w={0.33} h={0.14} text="$100" bg="#8fd18b" fg="#1f4f2a" glow={0.35} sz={90} />
  </group>);
const Bubble: React.FC<{ p: V3; text: string; w?: number; h?: number; sz?: number }> = ({ p, text, w = 0.9, h = 0.24, sz = 46 }) => (
  <group position={p}>
    <Box p={[0, 0, -0.02]} s={[w + 0.05, h + 0.05, 0.02]} c="#1d1f23" />
    <Sign p={[0, 0, 0]} w={w} h={h} text={text} bg="#7cc243" fg="#ffffff" glow={0.6} sz={sz} />
    <Box p={[-w / 2 + 0.1, -h / 2 - 0.04, -0.01]} s={[0.07, 0.07, 0.02]} c="#7cc243" rot={[0, 0, 0.8]} line={false} />
  </group>);
// огромный «телефон» на стене: батарея 1% и приложения, которые сами закрываются
const BigPhone: React.FC<{ p: V3; closes: [string, string, number][] }> = ({ p, closes }) => {
  const s = useSec();
  const blinkR = Math.floor(s * 3) % 2 === 0;
  return (<group position={p}>
    <Box p={[0, 0, -0.03]} s={[0.9, 1.5, 0.05]} c="#1d1f23" r={0.3} />
    <mesh position={[0, 0, 0.0]}><planeGeometry args={[0.8, 1.38]} /><meshBasicMaterial color="#15204a" toneMapped={false} /></mesh>
    <Sign p={[0, 0.58, 0.004]} w={0.36} h={0.14} text="1%" bg={blinkR ? "#d64545" : "#7a1f22"} fg="#ffffff" glow={1.0} sz={100} />
    {closes.map(([name, col, at], i) => {
      const k = s < at ? 1 : Math.max(0.0001, 1 - (s - at) / 0.18) * (s < at + 0.06 ? 1.25 : 1);
      return (<group key={name} position={[(i % 2 ? 0.19 : -0.19), 0.25 - Math.floor(i / 2) * 0.42, 0.006]} scale={[k, k, k]}>
        <Sign p={[0, 0, 0]} w={0.32} h={0.32} text={name[0]} bg={col} fg="#ffffff" glow={0.7} sz={260} />
        <Sign p={[0, -0.21, 0]} w={0.34} h={0.07} text={name} bg="#15204a" fg="#ffffff" glow={0.8} sz={70} />
      </group>);
    })}
  </group>);
};

// ---------- квартира: стол с монитором (слева), диван (центр), вешалка (угол справа)
const Apartment: React.FC<{ night?: boolean; wall?: React.ReactNode; screen?: string }> = ({ night = true, wall, screen = "#3d7bd6" }) => (<>
  <Room wall={night ? "#4a5c8f" : "#94baf0"} floor="#8a5f3e" wain={night ? "#33446e" : "#5f8fd6"} ceil="#cfc6b4" sky={night ? "#0b1230" : "#cfeaff"} />
  {night ? <>
    <pointLight position={[-1.6, 1.3, -1.2]} intensity={3.2} decay={1.4} color="#8fb8ff" />
    <pointLight position={[0.6, 2.2, 0.8]} intensity={2.2} decay={1.3} color="#ffd9a8" />
  </> : <pointLight position={[0.2, 2.1, 0.9]} intensity={3.0} decay={1.2} color="#fff2dc" />}
  <Rug p={[0.2, 0.006, -0.5]} s={[2.4, 1.5]} c="#e46b2b" /><Rug p={[0.2, 0.008, -0.5]} s={[1.8, 1.0]} c="#f6f3ea" />
  {/* стол */}
  <Desk p={[-1.75, 0, -1.6]} w={1.3} />
  <Monitor p={[-1.85, 0.775, -1.7]} screen={screen} />
  <Box p={[-1.85, 0.785, -1.45]} s={[0.4, 0.02, 0.13]} c="#2a2d33" />
  <Cyl p={[-1.35, 0.83, -1.5]} r={0.045} h={0.11} c="#f6f3ea" />
  <Cyl p={[-1.25, 0.83, -1.62]} r={0.045} h={0.11} c="#d64545" />
  <Box p={[-2.2, 0.8, -1.55]} s={[0.22, 0.05, 0.3]} c="#2f6fd6" rot={[0, 0.3, 0]} />
  <Chair p={[-1.6, 0, -0.95]} rotY={Math.PI + 0.2} c="#d64545" />
  {/* диван, столик, чипсы */}
  <Sofa p={[0.35, 0, -1.55]} />
  <Box p={[0.35, 0.22, -0.75]} s={[0.9, 0.04, 0.45]} c="#b8784a" />
  {[-1, 1].flatMap((a) => [-1, 1].map((b) => <Box key={a + "_" + b} p={[0.35 + a * 0.4, 0.1, -0.75 + b * 0.18]} s={[0.04, 0.2, 0.04]} c="#7a4a2c" line={false} />))}
  <ChipsBag p={[0.15, 0.24, -0.75]} rot={[0, 0.3, 0]} scale={0.8} />
  <ChipsBag p={[0.55, 0.24, -0.8]} rot={[0, -0.4, -1.3]} scale={0.7} />
  {/* вешалка, полка, растение */}
  <Shelf p={[2.75, 0, -0.4]} rotY={-Math.PI / 2} w={0.9} h={1.5} />
  <Plant p={[-2.7, 0, -0.3]} h={0.7} />
  <Sign p={[0.35, 2.2, -1.97]} w={0.9} h={0.5} text="CHILL" bg="#f2c230" fg="#1d1f23" glow={0.2} sz={110} />
  <Sign p={[-1.8, 2.1, -1.97]} w={0.5} h={0.66} text="GG" bg="#20354f" fg="#2fe0c8" glow={0.3} sz={160} />
  {wall}
</>);
const Kitchen: React.FC<{ open: number; wall?: React.ReactNode }> = ({ open, wall }) => {
  const s = useSec();
  const a = interpolate(s, [open, open + 0.5], [0, 1.9], clamp);
  return (<>
    <Room wall="#f0d9a8" floor="#3f6f8f" wain="#e6c27a" ceil="#efe6d2" sky="#ffc98f" />
    <pointLight position={[0.2, 2.2, 0.8]} intensity={3.0} decay={1.2} color="#fff2dc" />
    {/* холодильник справа, дверь открывается */}
    <Box p={[1.1, 0.95, -1.94]} s={[0.8, 1.9, 0.06]} c="#e8ecf0" r={0.35} />
    {[-1, 1].map((k) => <Box key={k} p={[1.1 + k * 0.37, 0.95, -1.6]} s={[0.06, 1.9, 0.68]} c="#e8ecf0" r={0.35} />)}
    <Box p={[1.1, 1.87, -1.6]} s={[0.8, 0.06, 0.68]} c="#e8ecf0" /><Box p={[1.1, 0.06, -1.6]} s={[0.8, 0.12, 0.68]} c="#e8ecf0" />
    <mesh position={[1.1, 0.95, -1.9]}><planeGeometry args={[0.68, 1.7]} /><meshBasicMaterial color={[1.05, 1.08, 1.12]} toneMapped={false} /></mesh>
    <pointLight position={[1.1, 1.6, -1.45]} intensity={1.2} decay={1.6} color="#e8f4ff" />
    {[0.45, 0.85, 1.25].map((y) => <Box key={y} p={[1.1, y, -1.45]} s={[0.72, 0.02, 0.35]} c="#cfe3f2" line={false} />)}
    <Box p={[0.95, 0.53, -1.45]} s={[0.12, 0.14, 0.12]} c="#f6f3ea" />
    <Box p={[1.25, 0.94, -1.45]} s={[0.1, 0.16, 0.1]} c="#3f8a4b" />
    <Box p={[0.95, 1.33, -1.45]} s={[0.2, 0.12, 0.15]} c="#d64545" />
    <Pop at={20.3} p={[1.2, 0.95, -1.3]} amt={0.6}><PhoneProp p={[0, 0, 0]} rot={[-0.3, 0, 0.2]} scale={1.4} /></Pop>
    <Pop at={21.6} p={[0.95, 0.93, -1.33]} amt={0.6}><ChipsBag p={[0, 0, 0]} scale={0.75} /></Pop>
    <group position={[1.5, 0, -1.27]} rotation={[0, a, 0]}>
      <Box p={[-0.4, 0.95, 0]} s={[0.8, 1.9, 0.06]} c="#dfe5ea" r={0.35} />
      <Box p={[-0.72, 1.05, 0.05]} s={[0.04, 0.5, 0.04]} c="#9aa3ad" metal={0.6} />
      <Sign p={[-0.35, 1.45, 0.035]} w={0.2} h={0.14} text="MILK!" bg="#ffd23f" fg="#1d1f23" glow={0.2} sz={70} />
    </group>
    {/* столешница слева: плита, раковина, чайник, тостер */}
    <Box p={[-1.3, 0.45, -1.65]} s={[2.4, 0.9, 0.65]} c="#3f8a4b" />
    <Box p={[-1.3, 0.92, -1.65]} s={[2.45, 0.05, 0.7]} c="#f6f3ea" />
    {[-0.3, 0.1].map((x) => [-1.75, -1.5].map((z) => <Cyl key={x + "" + z} p={[-2.0 + x, 0.95, z]} r={0.08} h={0.01} c="#1d1f23" />))}
    <Box p={[-0.9, 0.93, -1.65]} s={[0.5, 0.02, 0.4]} c="#9aa3ad" metal={0.6} line={false} />
    <Cyl p={[-0.9, 1.08, -1.85]} r={0.015} h={0.3} c="#9aa3ad" />
    <Cyl p={[-0.45, 1.05, -1.7]} r={0.09} h={0.2} c="#d64545" />
    <Box p={[-1.35, 1.02, -1.75]} s={[0.26, 0.16, 0.15]} c="#c9ccd1" metal={0.5} />
    {[-2.1, -1.4, -0.7].map((x) => <Box key={x} p={[x, 2.0, -1.8]} s={[0.66, 0.6, 0.35]} c="#f6f3ea" />)}
    <Clock p={[0.1, 2.3, -1.98]} hh={8} mm={45} />
    {/* книга на столе и стол с табуретом */}
    <Box p={[-0.2, 0.4, -0.3]} s={[0.9, 0.04, 0.6]} c="#b8784a" />
    <Box p={[-0.2, 0.2, -0.3]} s={[0.06, 0.4, 0.06]} c="#7a4a2c" line={false} />
    <Box p={[-0.35, 0.44, -0.3]} s={[0.3, 0.04, 0.22]} c="#2f6fd6" rot={[0, 0.3, 0]} />
    <Plant p={[2.7, 0, -1.6]} h={0.7} />
    {wall}
  </>);
};

// табличка-день на стене
const DaySign: React.FC<{ p: V3; at: number; text: string; bg?: string }> = ({ p, at, text, bg = "#d64545" }) =>
  <Flip p={p} w={0.8} h={0.3} sz={110} keys={[[at, text, bg, "#ffffff"]]} />;
// затемнение кадра (микросон)
const Dim: React.FC<{ a: number; b: number }> = ({ a, b }) => {
  const f = useCurrentFrame();
  const t = f / VFPS;
  const o = interpolate(t, [a, a + 0.25, b - 0.15, b], [0, 0.88, 0.88, 0], clamp);
  return o > 0 ? <AbsoluteFill style={{ backgroundColor: "black", opacity: o }} /> : null;
};

// ===================================================================== герои
const LOOK_H = { body: "#e46b2b", hair: "spiky" as const };
const LOOK_B = { body: "#3f8a4b", hair: "slick" as const };

type Shot = { t0: number; t1: number; cam: CamKey[]; focus: V3; light?: LightPreset; bg?: string; blur?: number; body: React.ReactNode };

// 1. хук: мозг засыпает с открытыми глазами (ночь, у стола)
const S1_H: Actor = { pos: [-1.05, 0, -0.75], seed: 1, look: LOOK_H,
  expr: [[0, "blank"], [1.0, "blank"], [1.6, "nervous"], [2.4, "blank"], [3.3, "shock"], [3.9, "realize"]],
  lean: [[0.9, 0, 0], [1.5, 0.12, 0], [3.2, 0.12, 0], [3.4, -0.05, 0], [3.7, 0, 0]] };
// 2. спор на 100 баксов (день, у дивана)
const S2_H: Actor = { pos: [-0.25, 0, -0.55], seed: 1, look: LOOK_H, walk: [[4.2, -0.9, -0.3], [5.0, -0.25, -0.55]],
  expr: [[4.2, "neutral"], [5.2, "realize"], [6.0, "grin"], [7.0, "proud"], [7.9, "smug"], [8.8, "laugh"]],
  handF: up(8.8, 9.3, "f"), handB: up(8.8, 9.3, "b") };
const S2_B: Actor = { pos: [0.75, 0, -0.6], seed: 2, look: LOOK_B,
  expr: [[4.2, "smug"], [5.2, "grin"], [6.3, "smug"], [7.5, "holdlaugh"], [8.4, "stern"], [8.9, "smug"]],
  talk: [[5.2, 7.7]], handF: pointKeys(5.8, -0.5, 0.6, 2.8, "f") };
// 3. день первый: чипсы, игры, «Sleep is for the weak»
const S3_H: Actor = { pos: [0.35, 0, -0.45], seed: 1, look: LOOK_H,
  expr: [[9.4, "proud"], [10.5, "grin"], [11.2, "laugh"], [11.9, "proud"], [12.6, "smug"], [13.6, "grin"], [14.6, "smug"]],
  handB: up(11.2, 11.9, "b"), handF: [[12.3, ...REST_F], [12.55, -0.12, HIP + 0.42], [15.2, -0.12, HIP + 0.42]] as K3[], talk: [[13.6, 14.9]] };
// 4. день второй: одно предложение шесть раз, телефон в холодильнике
const S4_H: Actor = { pos: [-0.35, 0, -0.75], seed: 1, look: LOOK_H, walk: [[18.3, -0.35, -0.75], [19.2, -0.05, -0.75]],
  expr: [[15.2, "blank"], [16.2, "nervous"], [17.1, "blank"], [17.7, "stern"], [18.6, "neutral"], [19.4, "realize"], [20.3, "shock"], [21.0, "blank"], [21.6, "realize"]],
  handF: [[15.2, -0.12, HIP + 0.35], [18.2, -0.12, HIP + 0.35], [18.5, ...REST_F]] as K3[],
  handB: [[15.2, 0.12, HIP + 0.35], [18.2, 0.12, HIP + 0.35], [18.5, ...REST_B], ...pointKeys(20.4, 0.9, 0.55, 1.4, "b")] as K3[] };
// 5. день четвёртый: микросон за монитором
const S5_H: Actor = { pos: [-1.05, 0, -0.85], seed: 1, look: LOOK_H,
  expr: [[22.4, "blank"], [23.5, "nervous"], [24.8, "blank"], [25.6, "realize"], [26.6, "blank"], [28.6, "shock"], [29.4, "realize"], [30.0, "nervous"]],
  lean: [[26.4, 0, 0], [27.0, 0.2, 0], [28.5, 0.2, 0], [28.7, -0.06, 0], [29.1, 0, 0]],
  handF: up(28.7, 29.6, "f", 0.36, HEAD_Z + 0.12), handB: up(28.7, 29.6, "b", 0.36, HEAD_Z + 0.12) };
// 6. «телефон на 1%»: приложения закрываются сами
const S6_H: Actor = { pos: [-0.75, 0, -0.75], seed: 1, look: LOOK_H,
  expr: [[30.7, "realize"], [31.5, "proud"], [32.5, "nervous"], [33.3, "shock"], [34.9, "nervous"], [35.6, "shock"], [36.5, "stern"], [37.2, "nervous"]],
  handB: [...pointKeys(32.8, 0.9, 0.8, 1.1, "b"), ...pointKeys(35.0, 0.9, 0.6, 1.2, "b")] };
// 7. день пятый: вешалка «смотрит»
const S7_H: Actor = { pos: [0.55, 0, -0.55], seed: 1, look: LOOK_H, walk: [[37.8, -0.2, -0.3], [38.8, 0.55, -0.55], [41.8, 0.55, -0.55], [42.4, 0.3, -0.4]],
  expr: [[37.8, "blank"], [38.7, "realize"], [39.4, "nervous"], [40.3, "shock"], [41.0, "nervous"], [42.0, "shock"]],
  handB: pointKeys(39.1, 0.9, 0.9, 1.3, "b") };
// 8. Рэнди Гарднер: 1964, 11 дней, счёт от 100
const S8_H: Actor = { pos: [-0.5, 0, -0.65], seed: 1, look: LOOK_H,
  expr: [[42.9, "neutral"], [43.7, "realize"], [45.1, "proud"], [46.3, "shock"], [47.5, "realize"], [48.2, "nervous"], [49.4, "stern"], [49.9, "blank"], [50.8, "realize"], [51.4, "blank"]],
  handB: [...pointKeys(43.4, 0.9, 0.9, 1.0, "b"), ...pointKeys(46.4, 0.9, 0.9, 0.9, "b")],
  handF: [[48.0, ...REST_F], [48.3, -0.36, HEAD_Z + 0.12], [50.6, -0.36, HEAD_Z + 0.12], [50.9, ...REST_F]] as K3[] };
// 9. финал: «спасибо» вешалке
const S9_H: Actor = { pos: [0.85, 0, -0.75], seed: 1, look: LOOK_H,
  expr: [[52.3, "blank"], [53.7, "proud"], [54.4, "grin"], [55.5, "proud"], [56.3, "grin"], [57.2, "smug"], [58.0, "grin"]],
  handB: pointKeys(56.6, 0.9, 0.5, 2.0, "b"), talk: [[56.5, 57.1]] };
const S9_B: Actor = { pos: [-0.35, 0, -0.7], seed: 2, look: LOOK_B,
  expr: [[52.3, "neutral"], [53.7, "grin"], [54.6, "smug"], [56.1, "realize"], [57.0, "shock"], [58.0, "stern"]],
  handB: pointKeys(54.8, 0.6, 0.6, 3.6, "b") };

const NIGHTCAM = { light: "night" as LightPreset, bg: NIGHT };
const cnt = [100, 95, 90, 85, 80, 75, 70, 65];
const SHOTS: Shot[] = [
  { t0: 0.0, t1: 4.2, focus: [-1.05, 1.1, -0.8], ...NIGHTCAM,
    cam: [[0, [0.2, 1.35, 1.4], [-1.3, 1.15, -1.2], 72], [4.2, [-0.25, 1.3, 1.1], [-1.3, 1.2, -1.2], 68]],
    body: <><Apartment screen="#2fe0c8" wall={<>
      <Pop at={1.0} until={3.3} p={[-0.6, 1.75, -0.7]} amt={0.5}><Sign p={[0, 0, 0]} w={0.42} h={0.22} text="Zzz" bg="#20354f" fg="#ffffff" glow={0.9} sz={120} /></Pop>
      <Pop at={3.3} p={[-0.6, 1.75, -0.7]} amt={0.6}><Sign p={[0, 0, 0]} w={0.5} h={0.22} text="O_O" bg="#ffd23f" fg="#1d1f23" glow={0.8} sz={120} /></Pop>
      <Clock p={[-1.0, 2.35, -1.98]} hh={3} mm={47} />
    </>} /><CoatRack p={[2.25, 0, -1.4]} />{D([S1_H])}</> },
  { t0: 4.2, t1: 9.4, focus: [0.25, 1.1, -0.6], bg: "#cfeaff",
    cam: [[4.2, [-0.4, 1.35, 1.8], [0.3, 1.15, -1.0], 74], [9.4, [0.2, 1.3, 1.55], [0.3, 1.15, -1.0], 72]],
    body: <><Apartment night={false} wall={<>
      <Pop at={5.8} p={[0.25, 1.0, -0.45]} amt={0.6}><Bill p={[0, 0, 0]} rot={[0, 0, 0.15]} /></Pop>
      <Flip p={[0.35, 1.75, -1.6]} w={0.9} h={0.26} sz={64} keys={[[7.4, "BET: 7 DAYS", "#ffd23f", "#1d1f23"]]} />
    </>} /><CoatRack p={[2.25, 0, -1.4]} />{D([S2_H, S2_B])}</> },
  { t0: 9.4, t1: 15.2, focus: [0.35, 1.1, -0.5], bg: "#cfeaff",
    cam: [[9.4, [1.4, 1.35, 1.7], [0.2, 1.1, -1.0], 74], [15.2, [0.8, 1.3, 1.45], [0.2, 1.15, -1.0], 70]],
    body: <><Apartment night={false} wall={<>
      <DaySign p={[0.35, 1.75, -1.6]} at={9.6} text="DAY 1" bg="#3f8a4b" />
      <Pop at={11.2} p={[-0.45, 0.24, -0.8]} amt={0.5}><Box p={[0, 0.02, 0]} s={[0.16, 0.035, 0.08]} c="#1d1f23" /></Pop>
      <Pop at={13.6} p={[0.55, 1.62, -0.4]} amt={0.5}><Bubble p={[0, 0, 0]} text="SLEEP IS FOR THE WEAK" w={0.85} h={0.2} sz={36} /></Pop>
      <Pop at={12.5} p={[0.17, 0.88, -0.3]} amt={0.4}><PhoneProp p={[0, 0, 0]} /></Pop>
    </>} /><CoatRack p={[2.25, 0, -1.4]} />{D([S3_H])}</> },
  { t0: 15.2, t1: 22.4, focus: [0.3, 1.1, -0.9],
    cam: [[15.2, [-0.9, 1.35, 1.7], [0.1, 1.15, -1.1], 74], [19.4, [-0.4, 1.3, 1.6], [0.4, 1.15, -1.2], 72], [22.4, [0.0, 1.3, 1.5], [0.6, 1.1, -1.3], 70]],
    body: <><Kitchen open={19.4} wall={<>
      <DaySign p={[-1.3, 1.5, -1.97]} at={15.4} text="DAY 2" bg="#e46b2b" />
      <Flip p={[-0.75, 1.65, -0.7]} w={0.3} h={0.2} sz={110} keys={[[16.2, "x1", "#20354f", "#ffffff"], [16.7, "x2", "#20354f", "#ffffff"], [17.1, "x3", "#20354f", "#ffffff"], [17.5, "x4", "#20354f", "#ffffff"], [17.8, "x5", "#d64545", "#ffffff"], [18.2, "x6", "#d64545", "#ffffff"]]} />
    </>} />{D([S4_H])}</> },
  { t0: 22.4, t1: 30.7, focus: [-1.05, 1.1, -0.9], ...NIGHTCAM,
    cam: [[22.4, [0.6, 1.4, 1.6], [-1.3, 1.1, -1.2], 74], [26.4, [0.0, 1.3, 1.2], [-1.3, 1.15, -1.2], 70], [30.7, [-0.4, 1.25, 1.05], [-1.3, 1.15, -1.2], 66]],
    body: <><Apartment screen="#2fe0c8" wall={<>
      <DaySign p={[-0.75, 2.3, -1.97]} at={22.5} text="DAY 4" bg="#8e6bd6" />
      <Flip p={[-0.75, 1.9, -1.96]} w={0.7} h={0.22} sz={84} keys={[[22.4, "03:47:12", "#0d0b1a", "#2fe0c8"], [28.3, "03:47:15", "#0d0b1a", "#ff5fa2"]]} />
    </>} /><CoatRack p={[2.25, 0, -1.4]} />{D([S5_H])}</> },
  { t0: 30.7, t1: 37.8, focus: [-0.3, 1.2, -1.0], ...NIGHTCAM,
    cam: [[30.7, [-0.3, 1.4, 1.9], [0.1, 1.3, -1.4], 74], [37.8, [0.1, 1.35, 1.6], [0.1, 1.35, -1.4], 70]],
    body: <><Apartment wall={<>
      <Pop at={31.5} p={[0.45, 1.5, -1.25]} amt={0.4}><BigPhone p={[0, 0, 0]} closes={[["FOCUS", "#2f6fd6", 34.9], ["MOOD", "#ffd23f", 35.5], ["MEMORY", "#ff5fa2", 36.1], ["LOGIC", "#3f8a4b", 36.9]]} /></Pop>
    </>} /><CoatRack p={[2.25, 0, -1.4]} />{D([S6_H])}</> },
  { t0: 37.8, t1: 42.9, focus: [1.2, 1.3, -1.0], ...NIGHTCAM,
    cam: [[37.8, [-0.5, 1.35, 1.6], [1.4, 1.3, -1.3], 74], [42.0, [0.2, 1.4, 1.2], [1.6, 1.45, -1.3], 66], [42.9, [0.35, 1.42, 1.05], [1.7, 1.5, -1.3], 62]],
    body: <><Apartment wall={<DaySign p={[0.35, 2.55, -1.97]} at={37.9} text="DAY 5" bg="#d64545" />} /><CoatRack p={[1.75, 0, -1.25]} eyes={[[41.6, 99]]} />{D([S7_H])}</> },
  { t0: 42.9, t1: 52.3, focus: [0.0, 1.3, -1.0], ...NIGHTCAM,
    cam: [[42.9, [-1.0, 1.4, 1.9], [0.3, 1.3, -1.4], 76], [47.5, [-0.4, 1.35, 1.7], [0.3, 1.35, -1.4], 74], [52.3, [0.2, 1.3, 1.6], [0.2, 1.4, -1.4], 70]],
    body: <><Apartment wall={<>
      <Pop at={43.1} p={[0.45, 2.05, -1.6]} amt={0.4}><Box p={[0, 0, -0.03]} s={[1.3, 0.62, 0.04]} c="#f6f3ea" />
        <Sign p={[0, 0.1, 0]} w={1.2} h={0.3} text="RANDY GARDNER" bg="#20354f" fg="#ffd23f" glow={0.6} sz={54} />
        <Sign p={[0, -0.17, 0]} w={1.2} h={0.2} text="1964" bg="#f6f3ea" fg="#20354f" glow={0.4} sz={110} /></Pop>
      <Flip p={[0.45, 1.45, -1.55]} w={0.9} h={0.32} sz={100} keys={[[46.4, "11 DAYS", "#d64545", "#ffffff"], [48.0, "100", "#0d0b1a", "#2fe0c8"],
        ...cnt.slice(1).map((n, i) => [48.0 + ((i + 1) * 1.9) / 7, String(n), "#0d0b1a", "#2fe0c8"] as [number, string, string, string]), [50.8, "???", "#d64545", "#ffffff"]]} />
    </>} /><CoatRack p={[2.25, 0, -1.4]} />{D([S8_H])}</> },
  { t0: 52.3, t1: 58.9, focus: [0.6, 1.2, -0.9], ...NIGHTCAM,
    cam: [[52.3, [-0.2, 1.35, 1.9], [0.7, 1.2, -1.1], 74], [56.0, [0.3, 1.35, 1.6], [0.9, 1.25, -1.1], 70], [58.9, [0.7, 1.4, 1.35], [1.2, 1.35, -1.1], 64]],
    body: <><Apartment wall={<>
      <DaySign p={[0.35, 2.55, -1.97]} at={52.4} text="DAY 7" bg="#ffd23f" />
      <Pop at={55.0} p={[0.15, 1.02, -0.5]} amt={0.6}><Bill p={[0, 0, 0]} rot={[0, 0, -0.15]} /></Pop>
      <Pop at={56.7} p={[1.25, 1.95, -0.9]} amt={0.5}><Sign p={[0, 0, 0]} w={0.7} h={0.22} text="THANKS!" bg="#ffffff" fg="#1d1f23" glow={0.7} sz={90} /></Pop>
    </>} /><CoatRack p={[1.75, 0, -1.25]} eyes={[[57.7, 99]]} />{D([S9_H, S9_B])}</> },
];
// микросон: на «you're gone» кадр гаснет и возвращается
const DIMS: [number, number][] = [[26.6, 28.4]];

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
    {DIMS.map(([a, b], i) => <Dim key={i} a={a} b={b} />)}
    {/* голос и музыка сводятся отдельно (ffmpeg в .github/workflows/render.yml) — рендер видео без звука */}
    <Caption />
  </AbsoluteFill>
);
