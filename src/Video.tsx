// РОЛИК «13 years for one game»: 12 шотов по таймингам английского голоса (секунды голоса).
// Голос и музыка сводятся в .github/workflows/render.yml — здесь только картинка и субтитры.
// Все персонажи, предметы и надписи — свои (без логотипов, героев и кадров реальной игры).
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
const NIGHT = "#101a3a";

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

// ---------- телевизор с абстрактной «игрой» (своя картинка: закатный город)
const TvScreen: React.FC<{ p: V3; w?: number }> = ({ p, w = 1.04 }) => {
  const sec = useSec();
  const tex = React.useMemo(() => {
    const cv = document.createElement("canvas"); cv.width = 320; cv.height = 180;
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return { cv, t };
  }, []);
  const g = tex.cv.getContext("2d")!;
  const gr = g.createLinearGradient(0, 0, 0, 180); gr.addColorStop(0, "#3d1a78"); gr.addColorStop(0.6, "#ff3d8b"); gr.addColorStop(1, "#ff9f43");
  g.fillStyle = gr; g.fillRect(0, 0, 320, 180);
  g.fillStyle = "#ffd23f"; g.beginPath(); g.arc(160, 110, 34, 0, Math.PI * 2); g.fill();
  const off = (sec * 120) % 80;
  g.fillStyle = "#1a0b33"; for (let i = -1; i < 6; i++) { const x = i * 80 - off; g.fillRect(x, 70 + (i % 3) * 12, 46, 110); }
  g.fillStyle = "#24113f"; g.fillRect(0, 140, 320, 40);
  g.fillStyle = "#2fe0c8"; g.fillRect(130 + Math.sin(sec * 3) * 20, 142, 60, 18);
  tex.t.needsUpdate = true;
  const h = w * 0.5625;
  return (<group position={p}>
    <Box p={[0, 0, -0.02]} s={[w + 0.08, h + 0.08, 0.05]} c="#111216" />
    <mesh position={[0, 0, 0.008]}><planeGeometry args={[w, h]} /><meshBasicMaterial map={tex.t} toneMapped={false} /></mesh>
  </group>);
};
// своя приставка (не копия реальной)
const Console: React.FC<{ p: V3; rotY?: number }> = ({ p, rotY = 0 }) => (
  <group position={p} rotation={[0, rotY, 0]}>
    <Box p={[0, 0.17, 0]} s={[0.12, 0.34, 0.3]} c="#17181c" r={0.3} />
    <Neon p={[0.062, 0.17, 0]} s={[0.004, 0.3, 0.02]} c="#2fe0c8" />
    <Box p={[0, 0.02, 0]} s={[0.2, 0.04, 0.2]} c="#2a2d33" />
    <group position={[0.24, 0.025, 0.05]}>
      <Box p={[0, 0, 0]} s={[0.16, 0.035, 0.08]} c="#17181c" />
      {[-1, 1].map((s) => <Box key={s} p={[s * 0.07, 0, 0.035]} s={[0.05, 0.035, 0.07]} c="#17181c" line={false} />)}
      <Neon p={[0, 0.019, -0.01]} s={[0.05, 0.003, 0.012]} c="#2fe0c8" />
    </group>
  </group>);
const GameBox: React.FC<{ p: V3; scale?: number; rot?: V3 }> = ({ p, scale = 1, rot = [0, 0, 0] }) => (
  <group position={p} rotation={rot} scale={[scale, scale, scale]}>
    <Box p={[0, 0, 0]} s={[0.24, 0.3, 0.05]} c="#1d1f23" />
    <Sign p={[0, 0.04, 0.027]} w={0.21} h={0.16} text="GTA VI" bg="#ff5fa2" fg="#ffffff" glow={0.4} sz={70} />
  </group>);

// ---------- спальня героя
const Bedroom: React.FC<{ wall?: React.ReactNode }> = ({ wall }) => (<>
  <Room wall="#5b7fc9" floor="#8a5a3c" wain="#3f5f9f" ceil="#8f897d" sky="#bfe0ff" />
  <Rug p={[0.2, 0.006, -0.4]} s={[2.2, 1.4]} c="#2f9e9a" />
  {/* кровать справа */}
  <Box p={[2.15, 0.22, -1.0]} s={[1.2, 0.44, 1.9]} c="#e8e4dc" />
  <Box p={[2.15, 0.5, -0.8]} s={[1.24, 0.12, 1.4]} c="#d64545" />
  <Box p={[2.15, 0.55, -1.7]} s={[0.75, 0.15, 0.35]} c="#ffffff" />
  <Box p={[2.15, 0.7, -1.98]} s={[1.32, 1.0, 0.06]} c="#7a4a2c" />
  {/* стол с компьютером слева */}
  <Desk p={[-1.55, 0, -1.6]} w={1.2} />
  <Monitor p={[-1.6, 0.775, -1.65]} screen="#e46b2b" />
  <Chair p={[-1.4, 0, -0.95]} rotY={Math.PI} c="#e46b2b" />
  {/* тумба с телевизором и приставкой в центре */}
  <Box p={[0.0, 0.25, -1.75]} s={[1.5, 0.5, 0.4]} c="#2a2d33" />
  <Neon p={[0.0, 0.5, -1.545]} s={[1.5, 0.012, 0.01]} c="#2fe0c8" k={1.6} />
  <TvScreen p={[0.0, 0.96, -1.9]} />
  <Console p={[0.5, 0.5, -1.75]} rotY={-0.3} />
  {/* постеры, часы, полки */}
  <Sign p={[-1.9, 2.2, -1.97]} w={0.7} h={0.5} text="LEVEL UP" bg="#f2c230" fg="#1d1f23" glow={0.2} sz={70} />
  <Sign p={[1.55, 2.1, -1.97]} w={0.5} h={0.66} text="GAMER" bg="#20354f" fg="#2fe0c8" glow={0.25} sz={80} />
  <Clock p={[2.45, 2.45, -1.98]} hh={9} mm={20} />
  <Shelf p={[-2.55, 0, -1.0]} rotY={Math.PI / 2} w={0.9} h={1.5} />
  <Plant p={[2.75, 0, 0.3]} h={0.6} />
  <Box p={[-0.85, 0.12, -0.35]} s={[0.4, 0.24, 0.3]} c="#2f6fd6" />
  <Box p={[-0.85, 0.3, -0.35]} s={[0.25, 0.12, 0.2]} c="#f2c230" />
  {wall}
</>);

// табличка-календарь со сменой надписи + обводки-кольца
const calText = (s: number): [string, string, string] =>
  s < 18.0 ? ["2025?", "#f6f3ea", "#20354f"] : s < 21.4 ? ["FALL 2025", "#f6f3ea", "#20354f"] : s < 22.3 ? ["DELAYED", "#d64545", "#ffffff"]
    : s < 25.1 ? ["MAY 2026", "#f6f3ea", "#20354f"] : ["DELAYED", "#d64545", "#ffffff"];
const CalSign: React.FC<{ p: V3; w?: number; h?: number }> = ({ p, w = 1.0, h = 0.55 }) => {
  const s = useSec();
  const [t, bg, fg] = calText(s);
  const sc = [18.0, 21.4, 22.3, 25.1].reduce((m, x) => m * bonkAt(s, x, 0.3), 1);
  return (<group position={p} scale={[sc, sc, 1]}>
    <Box p={[0, h / 2 + 0.06, -0.02]} s={[w + 0.06, 0.12, 0.03]} c="#d64545" />
    <Box p={[0, 0, -0.02]} s={[w + 0.06, h + 0.06, 0.02]} c="#f6f3ea" />
    <Sign p={[0, -0.02, 0]} w={w} h={h} text={t} bg={bg} fg={fg} glow={0.35} sz={Math.round(110 / Math.max(1, t.length / 7))} />
  </group>);
};
const Ring: React.FC<{ p: V3; at: number; r?: number; tilt?: number }> = ({ p, at, r = 0.5, tilt = 0.15 }) => {
  const s = useSec();
  if (s < at) return null;
  const k = bonkAt(s, at, 0.5) * Math.min(1, (s - at) / 0.15 + 0.3);
  return (<mesh position={p} rotation={[0, 0, tilt]} scale={[1.25 * k, 0.75 * k, k]}>
    <torusGeometry args={[r, 0.022, 8, 56]} /><meshBasicMaterial color={[2.0, 0.25, 0.25]} toneMapped={false} /></mesh>);
};
// большой календарь-сетка: кружочки по датам, крестик «как на карте сокровищ», или пустой
const ORDER = [3, 17, 9, 24, 12, 28, 5, 20, 14, 1, 26, 8, 31, 18, 11, 23, 6, 29, 15, 2, 21, 10, 27, 4, 16, 30, 7, 19, 13, 25, 22];
const CalGrid: React.FC<{ p: V3; head: string; n: number; x?: boolean; scale?: number }> = ({ p, head, n, x = false, scale = 1 }) => {
  const tex = React.useMemo(() => canvasTex(560, 440, (g) => {
    g.fillStyle = "#fbf7ea"; g.fillRect(0, 0, 560, 440);
    g.fillStyle = "#d64545"; g.fillRect(0, 0, 560, 70);
    g.fillStyle = "#ffffff"; g.font = "900 46px Arial Black, Arial"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(head, 280, 38);
    const cx = (d: number) => 40 + ((d - 1) % 7) * 80, cy = (d: number) => 110 + Math.floor((d - 1) / 7) * 70;
    g.font = "700 26px Arial"; g.fillStyle = "#20354f";
    for (let d = 1; d <= 31; d++) g.fillText(String(d), cx(d), cy(d));
    g.strokeStyle = "#e6dfcc"; g.lineWidth = 2;
    for (let i = 1; i < 7; i++) { g.beginPath(); g.moveTo(i * 80, 75); g.lineTo(i * 80, 440); g.stroke(); }
    for (let j = 0; j < 6; j++) { g.beginPath(); g.moveTo(0, 75 + j * 70); g.lineTo(560, 75 + j * 70); g.stroke(); }
    g.strokeStyle = "#d64545"; g.lineWidth = 7;
    const cs = ORDER.slice(0, n);
    cs.forEach((d, i) => { g.beginPath(); g.ellipse(cx(d), cy(d), 33 + (i % 3) * 3, 27, (i % 5) * 0.2, 0, Math.PI * 2); g.stroke(); });
    if (x && cs.length > 3) {
      g.setLineDash([10, 10]); g.lineWidth = 5; g.strokeStyle = "#7a4a2c"; g.beginPath();
      cs.slice(0, 6).forEach((d, i) => (i ? g.lineTo(cx(d), cy(d)) : g.moveTo(cx(d), cy(d)))); g.stroke(); g.setLineDash([]);
      const d = cs[5] ?? cs[cs.length - 1]; g.strokeStyle = "#d64545"; g.lineWidth = 12;
      g.beginPath(); g.moveTo(cx(d) - 26, cy(d) - 22); g.lineTo(cx(d) + 26, cy(d) + 22); g.moveTo(cx(d) + 26, cy(d) - 22); g.lineTo(cx(d) - 26, cy(d) + 22); g.stroke();
    }
  }), [head, n, x]);
  return (<group position={p} scale={[scale, scale, 1]}>
    <Box p={[0, 0, -0.02]} s={[1.48, 1.18, 0.03]} c="#7a4a2c" />
    <mesh position={[0, 0, 0.002]}><planeGeometry args={[1.4, 1.1]} /><meshStandardMaterial map={tex} emissive="#ffffff" emissiveMap={tex} emissiveIntensity={0.4} /></mesh>
  </group>);
};
const GridLive: React.FC<{ p: V3 }> = ({ p }) => {
  const s = useSec();
  const n = Math.round(interpolate(s, [26.3, 29.2], [6, 31], clamp));
  const b = bonkAt(s, 27.7, 0.15) * bonkAt(s, 29.1, 0.15);
  return <CalGrid p={p} head="2026" n={n} x={s >= 27.7} scale={b} />;
};
const GridEmpty: React.FC<{ p: V3 }> = ({ p }) => { const s = useSec(); return <CalGrid p={p} head="2027" n={0} scale={bonkAt(s, 60.0, 0.25)} />; };

// ---------- игровой магазин ночью (неон, очередь, сумма за день)
const Store: React.FC = () => {
  const sec = useSec();
  const cols = ["#ff5fa2", "#2f6fd6", "#f2c230", "#2fe0c8", "#8e6bd6", "#e46b2b", "#7cc243"];
  const pulse = 1.8 + 0.5 * Math.sin(sec * 4);
  return (<>
    <Room wall="#2c2260" floor="#34374a" wain="#151030" ceil="#14121f" window={false} />
    <Neon p={[0, 2.96, -1.95]} s={[6, 0.03, 0.03]} c="#ff5fa2" k={pulse} />
    <Neon p={[0, 0.03, -1.95]} s={[6, 0.03, 0.03]} c="#2fe0c8" />
    <Neon p={[2.94, 2.96, 0]} s={[0.03, 0.03, 4]} c="#ff5fa2" k={pulse} />
    <Box p={[0, 0.006, -0.3]} s={[2.4, 0.01, 1.6]} c="#3a2f6b" line={false} />
    <Box p={[0, 2.62, -1.97]} s={[1.9, 0.38, 0.03]} c="#0d0b1a" />
    <Sign p={[0, 2.62, -1.95]} w={1.8} h={0.3} text="GAME ZONE" bg="#0d0b1a" fg="#2fe0c8" glow={1.1} sz={80} />
    <TvScreen p={[-0.45, 1.8, -1.93]} />
    {[-1, 1].map((side) => [0, 1, 2, 3].map((row) => (<group key={side + "_" + row}>
      <Box p={[side * 1.95, 0.45 + row * 0.42, -1.85]} s={[1.6, 0.03, 0.28]} c="#2a2d33" />
      <Neon p={[side * 1.95, 0.465 + row * 0.42, -1.705]} s={[1.6, 0.012, 0.01]} c={row % 2 ? "#2fe0c8" : "#ff5fa2"} />
      {Array.from({ length: 8 }, (_, i) => <Box key={i} p={[side * 1.95 - 0.7 + i * 0.2, 0.585 + row * 0.42, -1.85]} s={[0.15, 0.22, 0.035]} c={cols[(i + row * 3 + (side > 0 ? 2 : 0)) % 7]} line={i % 2 === 0} />)}
    </group>)))}
    <Sign p={[-2.94, 2.3, -0.2]} w={0.9} h={0.28} text="MIDNIGHT LAUNCH" bg="#ff5fa2" fg="#ffffff" glow={0.9} rotY={Math.PI / 2} sz={56} />
    {/* прилавок */}
    <Box p={[-0.45, 0.37, -1.0]} s={[2.0, 0.74, 0.6]} c="#151030" />
    <Neon p={[-0.45, 0.72, -0.695]} s={[2.0, 0.02, 0.01]} c="#2fe0c8" />
    <Sign p={[-0.45, 0.4, -0.697]} w={0.9} h={0.18} text="NOV 19" bg="#151030" fg="#ff5fa2" glow={1.0} sz={80} />
    <Box p={[-0.45, 0.76, -1.0]} s={[2.04, 0.04, 0.64]} c="#2a2d33" />
    <Box p={[-1.1, 0.88, -1.05]} s={[0.36, 0.2, 0.3]} c="#111216" />
    <Box p={[-1.1, 1.04, -1.1]} s={[0.3, 0.14, 0.04]} c="#3d7bd6" e="#3d7bd6" ei={0.6} />
    {[0, 1, 2, 3, 4].map((i) => <GameBox key={i} p={[-0.6 + i * 0.26, 0.93, -1.05 + (i % 2) * 0.05]} rot={[0, (i - 2) * 0.08, 0]} />)}
    <Plant p={[2.65, 0, -1.6]} h={0.8} />
    <Box p={[2.5, 0.85, -0.3]} s={[0.6, 1.7, 0.6]} c="#8e6bd6" />
    <mesh position={[2.19, 1.3, -0.3]} rotation={[0, -Math.PI / 2, 0]}><planeGeometry args={[0.44, 0.34]} /><meshBasicMaterial color={[0.3, 1.6, 1.4]} toneMapped={false} /></mesh>
  </>);
};
const Money: React.FC = () => {
  const s = useSec();
  const v = interpolate(s, [32.7, 34.3], [0, 3.79], clamp);
  return (<>
    <Pop at={32.7} p={[1.05, 1.95, -1.6]} amt={0.4}>
      <Box p={[0, 0, -0.03]} s={[1.3, 0.48, 0.04]} c="#0d0b1a" />
      <Sign p={[0, 0, 0]} w={1.2} h={0.4} text={`$${v.toFixed(2)}B`} bg="#0d0b1a" fg="#7cff7a" glow={1.2} sz={130} />
    </Pop>
    <Pop at={35.0} p={[1.05, 1.55, -1.6]} amt={0.6}>
      <Sign p={[0, 0, 0]} w={0.7} h={0.22} text="1 DAY" bg="#ffd23f" fg="#1d1f23" glow={0.7} sz={110} />
    </Pop>
  </>);
};
const Rain: React.FC<{ from: number }> = ({ from }) => {
  const s = useSec();
  if (s < from) return null;
  return (<>{Array.from({ length: 26 }, (_, i) => {
    const y = 2.8 - (((s - from) * 1.2 + i * 0.13) % 2.8);
    return <Box key={i} p={[-1.8 + (i * 0.37) % 3.6, y, -0.9 + (i * 0.23) % 1.2]} s={[0.14, 0.07, 0.005]} c="#7cc243" rot={[0.3, i, 0.2]} line={false} />;
  })}</>);
};

// ---------- пиццерия
const Pizza: React.FC<{ p: V3; scale?: number }> = ({ p, scale = 1 }) => (
  <group position={p} scale={[scale, scale, scale]}>
    <Cyl p={[0, 0.02, 0]} r={0.34} h={0.04} c="#e8b04a" />
    <Cyl p={[0, 0.03, 0]} r={0.3} h={0.04} c="#d64545" />
    <Cyl p={[0, 0.035, 0]} r={0.28} h={0.04} c="#f6d66b" />
    {Array.from({ length: 8 }, (_, i) => <Cyl key={i} p={[Math.cos(i * 0.8) * (0.08 + (i % 3) * 0.06), 0.06, Math.sin(i * 0.8) * (0.08 + (i % 3) * 0.06)]} r={0.035} h={0.012} c="#a8322a" />)}
  </group>);
const FundJar: React.FC<{ p: V3 }> = ({ p }) => (
  <group position={p}>
    <mesh position={[0, 0.14, 0]} castShadow><cylinderGeometry args={[0.12, 0.12, 0.28, 24]} />
      <meshStandardMaterial color="#cdeeff" transparent opacity={0.55} roughness={0.15} emissive="#bfe8ff" emissiveIntensity={0.15} /></mesh>
    <Box p={[0, 0.295, 0]} s={[0.2, 0.035, 0.2]} c="#d64545" />
    {Array.from({ length: 12 }, (_, i) => <Coin key={i} p={[((i * 37) % 7 - 3) * 0.02, 0.015 + Math.floor(i / 3) * 0.02, ((i * 53) % 5 - 2) * 0.02]} />)}
    <Sign p={[0, 0.16, 0.122]} w={0.18} h={0.09} text="PIZZA FUND" bg="#f6f3ea" fg="#d64545" glow={0.3} sz={44} />
  </group>);
const Pizzeria: React.FC = () => {
  const s = useSec();
  return (<>
    <Room wall="#f3e3c3" floor="#3f3a36" wain="#d64545" ceil="#8f897d" sky="#bfe0ff" />
    {Array.from({ length: 24 }, (_, i) => <Box key={"t" + i} p={[-1.5 + (i % 8) * 0.42, 0.008, -0.9 + Math.floor(i / 8) * 0.42]} s={[0.42, 0.006, 0.42]} c={(i + Math.floor(i / 8)) % 2 ? "#1d1f23" : "#f6f3ea"} line={false} />)}
    {/* печь */}
    <Box p={[-1.75, 0.9, -1.65]} s={[1.0, 1.8, 0.6]} c="#b5653a" />
    <Box p={[-1.75, 0.75, -1.34]} s={[0.55, 0.35, 0.02]} c="#2a1a12" e="#ff8a00" ei={1.0} />
    <Box p={[-1.75, 1.85, -1.65]} s={[0.3, 0.2, 0.3]} c="#7a4a2c" />
    {/* прилавок */}
    <Box p={[0.35, 0.5, -1.35]} s={[2.4, 1.0, 0.6]} c="#d64545" />
    <Box p={[0.35, 1.02, -1.35]} s={[2.44, 0.05, 0.64]} c="#efe6d2" />
    <Box p={[-0.45, 1.15, -1.45]} s={[0.3, 0.22, 0.25]} c="#2a2d33" />
    <Box p={[-0.45, 1.29, -1.5]} s={[0.24, 0.1, 0.03]} c="#3d7bd6" e="#3d7bd6" ei={0.6} />
    <group scale={[1, 1, 1]}><Pizza p={[0.35, 1.045, -1.3]} scale={bonkAt(s, 41.6, 0.35) * bonkAt(s, 44.8, 0.6) * (s >= 44.8 ? 1.25 : 1)} /></group>
    <FundJar p={[1.25, 1.045, -1.35]} />
    {/* меню и вывески */}
    <Sign p={[0.35, 2.45, -1.97]} w={1.6} h={0.42} text="PIZZA" bg="#20354f" fg="#ffd23f" glow={0.6} sz={130} />
    <Sign p={[-0.45, 1.85, -1.97]} w={0.6} h={0.36} text="SLICE $3" bg="#1d1f23" fg="#ffffff" glow={0.4} sz={80} />
    <Sign p={[1.15, 1.85, -1.97]} w={0.6} h={0.36} text="OPEN 24/7" bg="#1d1f23" fg="#7cff7a" glow={0.4} sz={70} />
    <Clock p={[2.45, 2.45, -1.98]} hh={7} mm={30} />
    {/* столик со стульями справа и растения */}
    <Box p={[2.3, 0.72, 0.1]} s={[0.7, 0.05, 0.7]} c="#f6f3ea" />
    <Box p={[2.3, 0.36, 0.1]} s={[0.07, 0.72, 0.07]} c="#2a2d33" />
    <Chair p={[2.3, 0, 0.6]} rotY={Math.PI} c="#d64545" />
    <Cyl p={[2.2, 0.8, 0.0]} r={0.05} h={0.12} c="#d64545" />
    <Plant p={[2.7, 0, -1.6]} h={0.8} />
    <Plant p={[-2.7, 0, 0.4]} h={0.6} />
    <Pop at={43.6} p={[0.35, 1.5, -1.2]} amt={0.6}>
      <Sign p={[0, 0, 0]} w={0.9} h={0.3} text="ORDER!" bg="#ffd23f" fg="#d64545" glow={0.8} sz={120} />
    </Pop>
  </>);
};

// ---------- студия с графиками
const Studio: React.FC<{ chart?: boolean }> = ({ chart = false }) => {
  const s = useSec();
  const pulse = 1.8 + 0.4 * Math.sin(s * 3);
  return (<>
    <Room wall="#3a5a8f" floor="#34374a" wain="#20354f" ceil="#14121f" window={false} />
    <Neon p={[0, 2.96, -1.95]} s={[6, 0.03, 0.03]} c="#2fe0c8" k={pulse} />
    <Neon p={[0, 0.03, -1.95]} s={[6, 0.03, 0.03]} c="#ff5fa2" />
    <Box p={[0.4, 2.75, -1.97]} s={[2.0, 0.36, 0.03]} c="#0d0b1a" />
    <Sign p={[0.4, 2.75, -1.95]} w={1.9} h={0.3} text={chart ? "DAY ONE" : "PRE-ORDERS"} bg="#0d0b1a" fg="#ffd23f" glow={1.0} sz={72} />
    <Box p={[0.4, 0.1, -1.4]} s={[2.6, 0.2, 1.0]} c="#151030" />
    <Neon p={[0.4, 0.2, -0.895]} s={[2.6, 0.02, 0.01]} c="#2fe0c8" />
    <Desk p={[-1.9, 0, -1.4]} w={1.0} />
    <Monitor p={[-1.95, 0.775, -1.45]} screen="#2fe0c8" />
    <Box p={[-2.6, 0.5, -1.7]} s={[0.4, 1.0, 0.4]} c="#1d1f23" />
    <Cyl p={[-2.6, 0.65, -1.49]} r={0.12} h={0.02} c="#5a5f73" rot={[Math.PI / 2, 0, 0]} />
    <Box p={[2.6, 0.5, -1.7]} s={[0.4, 1.0, 0.4]} c="#1d1f23" />
    <Cyl p={[2.6, 0.65, -1.49]} r={0.12} h={0.02} c="#5a5f73" rot={[Math.PI / 2, 0, 0]} />
    <Plant p={[2.7, 0, -0.6]} h={0.8} />
    <Plant p={[-2.7, 0, -0.6]} h={0.6} />
    <Clock p={[-2.2, 2.45, -1.98]} hh={11} mm={55} />
  </>);
};
const Stack: React.FC = () => {
  const s = useSec();
  const n = Math.round(interpolate(s, [46.4, 48.8], [0, 18], clamp));
  const v = interpolate(s, [46.4, 48.0], [0, 32.5], clamp);
  return (<>
    {Array.from({ length: n }, (_, i) => <GameBox key={i} p={[0.0 + (i % 6) * 0.27, 0.36 + Math.floor(i / 6) * 0.32, -1.5]} />)}
    <Pop at={46.4} p={[0.7, 1.85, -1.6]} amt={0.3}>
      <Box p={[0, 0, -0.03]} s={[1.7, 0.44, 0.04]} c="#0d0b1a" />
      <Sign p={[0, 0, 0]} w={1.6} h={0.36} text={`${v.toFixed(1)} MILLION`} bg="#0d0b1a" fg="#2fe0c8" glow={1.1} sz={64} />
    </Pop>
  </>);
};
const Bar: React.FC<{ x: number; h: number; c: string; label: string; value: string; showAt: number }> = ({ x, h, c, label, value, showAt }) => {
  const s = useSec();
  if (s < showAt) return null;
  const hh = Math.max(0.02, h);
  return (<>
    <Box p={[x, 0.2 + hh / 2, -1.45]} s={[0.55, hh, 0.4]} c={c} e={c} ei={0.25} />
    <Sign p={[x, 0.2 + hh + 0.16, -1.25]} w={0.75} h={0.22} text={value} bg="#0d0b1a" fg="#ffffff" glow={0.9} sz={90} />
    <Sign p={[x, 0.1, -0.899]} w={0.5} h={0.12} text={label} bg="#151030" fg={c} glow={0.9} sz={80} />
  </>);
};
const Chart: React.FC = () => {
  const s = useSec();
  const h5 = interpolate(s, [50.8, 51.6], [0.02, 0.45], clamp);
  const h6 = interpolate(s, [52.9, 54.3], [0.02, 1.95], clamp);
  const v6 = interpolate(s, [52.9, 54.3], [0, 3.79], clamp);
  return (<>
    <Bar x={-0.1} h={h5} c="#2f6fd6" label="GTA 5" value="$800M" showAt={49.7} />
    <Bar x={0.9} h={h6} c="#ff5fa2" label="GTA 6" value={`$${v6.toFixed(2)}B`} showAt={52.6} />
    <Pop at={54.0} p={[1.55, 1.3, -1.3]} amt={0.6}><Sign p={[0, 0, 0]} w={0.5} h={0.26} text="x5" bg="#ffd23f" fg="#1d1f23" glow={0.8} sz={150} /></Pop>
    {/* «больше любого фильма и альбома»: маленькие хлопушка и пластинка рядом с огромным столбцом */}
    <Pop at={56.0} p={[-0.65, 0.42, -1.2]} amt={0.6}>
      <Box p={[0, 0, 0]} s={[0.3, 0.2, 0.04]} c="#1d1f23" />
      <Box p={[0, 0.13, 0]} s={[0.3, 0.05, 0.04]} c="#f6f3ea" rot={[0, 0, 0.25]} />
      <Sign p={[0, -0.18, 0.03]} w={0.4} h={0.1} text="MOVIE" bg="#151030" fg="#ffffff" glow={0.7} sz={80} />
    </Pop>
    <Pop at={56.9} p={[0.4, 0.42, -1.2]} amt={0.6}>
      <Cyl p={[0, 0, 0]} r={0.14} h={0.02} c="#111216" rot={[Math.PI / 2, 0, 0]} />
      <Cyl p={[0, 0, 0.012]} r={0.05} h={0.005} c="#d64545" rot={[Math.PI / 2, 0, 0]} />
      <Sign p={[0, -0.22, 0.03]} w={0.4} h={0.1} text="ALBUM" bg="#151030" fg="#ffffff" glow={0.7} sz={80} />
    </Pop>
    <Pop at={55.0} p={[0.05, 1.7, -1.0]} amt={0.4}><Sign p={[0, 0, 0]} w={1.2} h={0.24} text="BIGGEST LAUNCH EVER" bg="#d64545" fg="#ffffff" glow={0.8} sz={70} /></Pop>
  </>);
};

// ===================================================================== герои
const LOOK_H = { body: "#2f6fd6", hair: "spiky" as const };
const LOOK_H2 = { body: "#2f6fd6", hair: "spiky" as const, tie: "#d64545" };   // он же, повзрослевший (галстук)
const LOOK_A = { body: "#d65a7a", hair: "long" as const };
const LOOK_B = { body: "#3f8a4b", hair: "slick" as const };
const LOOK_C = { body: "#e46b2b", hair: "bowl" as const };
const LOOK_P = { body: "#8e6bd6", hair: "slick" as const, tie: "#ffd23f", lanyard: true };

// ===================================================================== шоты
type Shot = { t0: number; t1: number; cam: CamKey[]; focus: V3; light?: LightPreset; bg?: string; body: React.ReactNode };

// 1. хук: «13 лет — дольше всей школы»
const S1_H: Actor = { pos: [0.75, 0, -0.75], seed: 1, look: LOOK_H,
  expr: [[0, "blank"], [0.8, "shock"], [1.8, "nervous"], [2.7, "realize"], [3.8, "stern"], [4.7, "shock"]],
  handF: pointKeys(1.0, -0.9, 0.8, 1.6, "f") };
// 2. 2013: прошёл пятую, «шестая через пару лет»
const S2_H: Actor = { pos: [0.55, 0, -0.75], seed: 1, look: LOOK_H,
  expr: [[5.4, "grin"], [6.4, "proud"], [7.9, "laugh"], [8.9, "proud"], [9.9, "smug"], [11.0, "grin"]],
  talk: [[9.9, 11.9]], handF: up(8.5, 9.6, "f"), handB: up(8.5, 9.6, "b") };
// 3. школа, колледж — «Ну где?!»
const S3_H: Actor = { pos: [0.5, 0, -0.6], seed: 1, look: LOOK_H, hidden: [[13.7, 99]],
  expr: [[12.1, "proud"], [12.8, "smug"], [13.3, "realize"]] };
const S3_H2: Actor = { pos: [0.5, 0, -0.6], seed: 1, look: LOOK_H2, hidden: [[0, 13.7]],
  expr: [[13.7, "proud"], [14.3, "stern"], [14.6, "shock"]],
  talk: [[14.4, 15.3]], handF: up(14.4, 15.2, "f"), handB: up(14.4, 15.2, "b") };
// 4–5. трейлер, дата, переносы
const S4_H: Actor = { pos: [0.95, 0, -0.95], seed: 1, look: LOOK_H2,
  expr: [[15.4, "realize"], [16.5, "shock"], [17.3, "grin"], [18.0, "proud"], [19.8, "smug"], [20.8, "grin"], [21.4, "shock"]],
  handF: [...up(16.5, 17.2, "f"), ...pointKeys(19.9, -0.9, 0.9, 1.0, "f")], handB: up(16.5, 17.2, "b") };
const S5_H: Actor = { pos: [0.85, 0, -0.95], seed: 1, look: LOOK_H2,
  expr: [[21.9, "nervous"], [22.3, "grin"], [23.2, "proud"], [24.1, "smug"], [25.1, "shock"], [25.7, "stern"]],
  handF: [...pointKeys(24.2, -0.9, 0.9, 0.7, "f"), ...up(25.3, 26.2, "f", 0.3, HEAD_Z + 0.12)], handB: up(25.3, 26.2, "b", 0.3, HEAD_Z + 0.12) };
// 6. календарь как карта сокровищ
const S6_H: Actor = { pos: [1.05, 0, -0.9], seed: 1, look: LOOK_H2,
  expr: [[26.3, "proud"], [27.0, "laugh"], [27.7, "grin"], [28.5, "holdlaugh"], [29.1, "proud"]],
  handF: pointKeys(27.8, -0.9, 0.85, 1.2, "f") };
// 7–8. ночь релиза в магазине
const S7_H: Actor = { pos: [0.2, 0, -0.55], seed: 1, look: LOOK_H2,
  expr: [[29.9, "grin"], [30.6, "proud"], [31.9, "laugh"], [32.7, "shock"], [33.7, "realize"], [34.8, "shock"]],
  handF: up(31.9, 32.6, "f"), handB: [...up(31.9, 32.6, "b"), ...pointKeys(33.0, 0.9, 0.9, 1.2, "b")] };
const S7_A: Actor = { pos: [-0.85, 0, -0.65], seed: 2, look: LOOK_A,
  expr: [[29.9, "proud"], [31.0, "grin"], [31.9, "laugh"], [32.9, "shock"], [34.0, "grin"], [35.0, "shock"]],
  handF: up(31.9, 32.8, "f"), handB: up(31.9, 32.8, "b") };
const S7_B: Actor = { pos: [1.25, 0, -0.6], seed: 3, look: LOOK_B,
  expr: [[29.9, "smug"], [30.9, "grin"], [31.9, "laugh"], [32.8, "realize"], [33.8, "shock"], [35.0, "laugh"]],
  handF: up(32.0, 32.9, "f"), handB: up(32.0, 32.9, "b") };
const S8_H: Actor = { pos: [0.35, 0, -0.55], seed: 1, look: LOOK_H2,
  expr: [[35.9, "realize"], [36.7, "shock"], [37.5, "nervous"], [38.1, "realize"]],
  talk: [[35.9, 38.5]], handB: pointKeys(37.8, 0.9, 0.9, 0.7, "b") };
const S8_B: Actor = { pos: [1.3, 0, -0.55], seed: 3, look: LOOK_B,
  expr: [[35.9, "laugh"], [36.8, "shock"], [37.6, "blank"], [38.2, "nervous"]] };
// 9. пицца всем районом
const S9: Actor[] = [
  { pos: [-0.95, 0, -0.45], seed: 2, look: LOOK_A,
    expr: [[38.7, "grin"], [39.8, "proud"], [41.0, "smug"], [42.2, "nervous"], [43.6, "shock"], [44.8, "laugh"]], handB: up(43.6, 44.6, "b") },
  { pos: [-0.25, 0, -0.3], seed: 1, look: LOOK_H2,
    expr: [[38.7, "realize"], [39.6, "grin"], [40.6, "proud"], [41.6, "laugh"], [42.7, "stern"], [43.6, "shock"], [44.8, "laugh"]],
    handF: pointKeys(41.7, -0.2, 0.95, 1.0, "f"), handB: up(43.6, 44.6, "b") },
  { pos: [0.5, 0, -0.4], seed: 3, look: LOOK_B,
    expr: [[38.7, "smug"], [40.0, "grin"], [41.4, "proud"], [42.5, "holdlaugh"], [43.6, "shock"], [44.8, "laugh"]], handF: up(43.6, 44.6, "f") },
  { pos: [1.25, 0, -0.6], seed: 4, look: LOOK_C,
    expr: [[38.7, "proud"], [40.3, "laugh"], [41.8, "smug"], [43.0, "grin"], [43.6, "shock"], [44.8, "laugh"]], handF: pointKeys(43.7, -0.9, 0.7, 1.0, "f") },
];
// 10. предзаказы
const S10_P: Actor = { pos: [-0.75, 0, -0.6], seed: 5, look: LOOK_P,
  expr: [[45.5, "neutral"], [46.4, "shock"], [47.2, "realize"], [48.0, "grin"], [48.8, "proud"]],
  handB: pointKeys(46.5, 0.9, 0.9, 1.4, "b") };
// 11. график: пятая vs шестая
const S11_P: Actor = { pos: [-0.8, 0, -0.65], seed: 5, look: LOOK_P,
  expr: [[49.7, "neutral"], [50.8, "proud"], [51.9, "smug"], [52.9, "realize"], [54.0, "shock"], [55.0, "laugh"], [56.0, "grin"], [57.0, "proud"]],
  handB: [...pointKeys(50.9, 0.9, 0.2, 1.0, "b"), ...pointKeys(54.0, 0.9, 1.0, 1.2, "b")] };
// 12. пустой календарь
const S12_H: Actor = { pos: [0.95, 0, -0.85], seed: 1, look: LOOK_H2,
  expr: [[58.1, "neutral"], [59.0, "realize"], [60.0, "blank"], [60.8, "nervous"], [61.8, "blank"]],
  handF: pointKeys(59.1, -0.9, 0.85, 0.9, "f"), lean: [[60.6, 0, 0], [61.4, -0.08, 0]] };

const SHOTS: Shot[] = [
  { t0: 0.0, t1: 5.4, focus: [0.6, 1.1, -0.8],
    cam: [[0, [0.6, 1.3, 2.3], [0.1, 1.25, -1.2], 74], [5.4, [0.35, 1.28, 2.0], [0.1, 1.25, -1.2], 74]],
    body: <><Bedroom wall={<>
      <Flip p={[-0.35, 2.05, -1.94]} w={0.9} h={0.42} sz={110} keys={[[0.2, "13 YEARS", "#ffd23f", "#1d1f23"]]} />
      <Flip p={[-0.35, 1.55, -1.94]} w={0.9} h={0.3} sz={70} keys={[[4.5, "SCHOOL: 12", "#f6f3ea", "#20354f"]]} />
    </>} />{D([S1_H])}</> },
  { t0: 5.4, t1: 12.1, focus: [0.4, 1.1, -0.9], light: "night", bg: NIGHT,
    cam: [[5.4, [-0.7, 1.3, 1.9], [0.25, 1.15, -1.2], 72], [12.1, [-0.45, 1.28, 1.65], [0.25, 1.15, -1.2], 72]],
    body: <><Bedroom wall={<>
      <Flip p={[-0.35, 2.05, -1.94]} w={0.9} h={0.42} sz={110} keys={[[6.8, "2013", "#f6f3ea", "#20354f"]]} />
      <Flip p={[0.75, 1.55, -1.94]} w={0.8} h={0.3} sz={64} keys={[[8.9, "GTA 5: DONE", "#3f8a4b", "#ffffff"], [10.4, "GTA 6: SOON", "#ff5fa2", "#ffffff"]]} />
    </>} />{D([S2_H])}</> },
  { t0: 12.1, t1: 15.4, focus: [0.45, 1.15, -0.7],
    cam: [[12.1, [1.3, 1.3, 1.7], [0.0, 1.2, -1.1], 74], [15.4, [1.1, 1.28, 1.5], [0.0, 1.2, -1.1], 74]],
    body: <><Bedroom wall={
      <Flip p={[-0.35, 2.0, -1.94]} w={1.0} h={0.42} sz={80} keys={[[12.4, "SCHOOL: DONE", "#3f8a4b", "#ffffff"], [13.7, "COLLEGE: DONE", "#2f6fd6", "#ffffff"], [14.4, "GTA 6: ???", "#d64545", "#ffffff"]]} />
    } />{D([S3_H, S3_H2])}</> },
  { t0: 15.4, t1: 21.9, focus: [0.6, 1.3, -1.3],
    cam: [[15.4, [0.4, 1.35, 2.35], [0.2, 1.4, -1.6], 74], [21.9, [0.55, 1.33, 2.05], [0.2, 1.4, -1.6], 74]],
    body: <><Bedroom wall={<>
      <CalSign p={[0.0, 2.05, -1.93]} />
      <Ring p={[0.0, 2.02, -1.91]} at={19.8} />
      <Pop at={16.5} p={[0.0, 1.38, -1.88]} amt={0.5}><Sign p={[0, 0, 0]} w={0.62} h={0.16} text="TRAILER" bg="#e46b2b" fg="#ffffff" glow={0.9} sz={90} /></Pop>
    </>} />{D([S4_H])}</> },
  { t0: 21.9, t1: 26.3, focus: [0.4, 1.5, -1.4],
    cam: [[21.9, [-0.55, 1.4, 1.8], [0.2, 1.55, -1.6], 72], [26.3, [-0.35, 1.38, 1.55], [0.2, 1.55, -1.6], 72]],
    body: <><Bedroom wall={<>
      <CalSign p={[0.0, 2.05, -1.93]} />
      <Ring p={[0.0, 2.02, -1.91]} at={-1} />
      <Ring p={[0.0, 2.04, -1.905]} at={24.1} r={0.55} tilt={-0.2} />
    </>} />{D([S5_H])}</> },
  { t0: 26.3, t1: 29.9, focus: [0.5, 1.4, -1.3],
    cam: [[26.3, [0.5, 1.4, 2.2], [0.1, 1.5, -1.6], 74], [29.9, [0.3, 1.38, 1.9], [0.1, 1.5, -1.6], 74]],
    body: <><Bedroom wall={<GridLive p={[-0.05, 1.95, -1.93]} />} />{D([S6_H])}</> },
  { t0: 29.9, t1: 35.9, focus: [0.2, 1.1, -0.4], light: "night", bg: NIGHT,
    cam: [[29.9, [0.35, 1.32, 2.45], [0.25, 1.3, -1.0], 76], [35.9, [0.2, 1.3, 2.15], [0.3, 1.32, -1.0], 76]],
    body: <><Store /><Money /><Rain from={32.7} />{D([S7_A, S7_H, S7_B])}</> },
  { t0: 35.9, t1: 38.7, focus: [0.4, 1.2, -0.3], light: "night", bg: NIGHT,
    cam: [[35.9, [-0.6, 1.3, 1.8], [0.6, 1.3, -0.9], 72], [38.7, [-0.45, 1.3, 1.6], [0.6, 1.35, -0.9], 72]],
    body: <><Store /><Money /><Rain from={32.7} />{D([S8_H, S8_B])}</> },
  { t0: 38.7, t1: 45.5, focus: [0.4, 1.1, -0.5],
    cam: [[38.7, [0.3, 1.6, 2.45], [0.2, 1.05, -1.1], 76], [45.5, [0.2, 1.55, 2.15], [0.2, 1.05, -1.1], 76]],
    body: <><Pizzeria />{D(S9)}</> },
  { t0: 45.5, t1: 49.7, focus: [0.0, 1.2, -1.0], light: "night", bg: NIGHT,
    cam: [[45.5, [0.3, 1.35, 2.4], [0.2, 1.2, -1.3], 74], [49.7, [0.15, 1.33, 2.1], [0.2, 1.25, -1.3], 74]],
    body: <><Studio /><Stack />{D([S10_P])}</> },
  { t0: 49.7, t1: 58.1, focus: [0.3, 1.1, -1.2], light: "night", bg: NIGHT,
    cam: [[49.7, [0.2, 1.3, 2.3], [0.2, 1.15, -1.3], 74], [54.0, [0.35, 1.4, 2.5], [0.3, 1.35, -1.3], 76], [58.1, [0.2, 1.38, 2.2], [0.3, 1.3, -1.3], 76]],
    body: <><Studio chart /><Chart />{D([S11_P])}</> },
  { t0: 58.1, t1: 63.0, focus: [0.6, 1.3, -1.2], light: "night", bg: NIGHT,
    cam: [[58.1, [0.55, 1.4, 2.3], [0.1, 1.5, -1.6], 74], [63.0, [0.4, 1.36, 2.0], [0.1, 1.5, -1.6], 74]],
    body: <><Bedroom wall={<GridEmpty p={[-0.05, 1.95, -1.93]} />} />{D([S12_H])}</> },
];

// ===================================================================== субтитры
const Caption: React.FC = () => {
  const f = useCurrentFrame() * (FPS / VFPS);
  const g = plan.groups.find((x) => f >= x.start && f < Math.max(x.end, x.start + 6));
  if (!g) return null;
  const s = spring({ frame: f - g.start, fps: FPS, config: { damping: 11, stiffness: 240, mass: 0.55 } });
  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 600 }}>
      <div style={{ fontFamily, fontWeight: 900, fontSize: 92, lineHeight: 1.05, color: "white", textAlign: "center", maxWidth: 920,
        transform: `scale(${interpolate(s, [0, 1], [0.72, 1])})`, WebkitTextStroke: "16px black", paintOrder: "stroke fill",
        textShadow: "0 6px 0 rgba(0,0,0,0.55)" }}>{g.text}</div>
    </AbsoluteFill>
  );
};

const RF = (t: number) => Math.round(t * VFPS);
export const TOTAL = RF(SHOTS[SHOTS.length - 1].t1);
export const Video: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "black" }}>
    {SHOTS.map((s, i) => {
      const from = RF(s.t0), to = RF(s.t1);
      return (
        <Sequence key={i} from={from} durationInFrames={to - from}>
          <Scene3D t0={from / VFPS} cam={s.cam} focus={s.focus} light={s.light} bg={s.bg}>{s.body}</Scene3D>
        </Sequence>
      );
    })}
    {/* голос и музыка сводятся отдельно (ffmpeg в .github/workflows/render.yml) — рендер видео без звука */}
    <Caption />
  </AbsoluteFill>
);
