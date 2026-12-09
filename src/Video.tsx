// РОЛИК «13 years for one game»: 12 шотов по таймингам английского голоса (секунды голоса).
// Голос и музыка сводятся в .github/workflows/render.yml — здесь только картинка и субтитры.
// Все персонажи, предметы и надписи — свои (без логотипов, героев и кадров реальной игры).
import React from "react";
import * as THREE from "three";
import { AbsoluteFill, Sequence, interpolate, spring, staticFile, useCurrentFrame } from "remotion";
import { loadFont } from "@remotion/fonts";
import plan from "./plan.json";
import { FPS, VFPS, Scene3D, Room, Box, Sign, Clock, Shelf, Plant, Desk, Chair, Monitor, Lamp, Doodle, Actor, CamKey,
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
const TvScreen: React.FC<{ p: V3; w?: number; hue?: number }> = ({ p, w = 1.04, hue = 0 }) => {
  const sec = useSec();
  const tex = React.useMemo(() => {
    const cv = document.createElement("canvas"); cv.width = 320; cv.height = 180;
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return { cv, t };
  }, []);
  const g = tex.cv.getContext("2d")!;
  const pal = [["#3d1a78", "#ff3d8b", "#ff9f43"], ["#0b3d6b", "#2fe0c8", "#c9f27a"], ["#3a0b0b", "#ff6a3d", "#ffd23f"], ["#14123a", "#8e6bd6", "#ff8fe0"]][hue % 4];
  const gr = g.createLinearGradient(0, 0, 0, 180); gr.addColorStop(0, pal[0]); gr.addColorStop(0.6, pal[1]); gr.addColorStop(1, pal[2]);
  g.fillStyle = gr; g.fillRect(0, 0, 320, 180);
  g.fillStyle = "#ffd23f"; g.beginPath(); g.arc(160 + hue * 30, 110, 34, 0, Math.PI * 2); g.fill();
  const off = (sec * (120 + hue * 25)) % 80;
  g.fillStyle = "#1a0b33"; for (let i = -1; i < 6; i++) { const x = i * 80 - off; g.fillRect(x, 70 + ((i + hue) % 3) * 12, 46, 110); }
  g.fillStyle = "#24113f"; g.fillRect(0, 140, 320, 40);
  g.fillStyle = "#2fe0c8"; g.fillRect(130 + Math.sin(sec * 3 + hue) * 20, 142, 60, 18);
  tex.t.needsUpdate = true;
  const h = w * 0.5625;
  return (<group position={p}>
    <Box p={[0, 0, -0.02]} s={[w + 0.08, h + 0.08, 0.05]} c="#111216" />
    <mesh position={[0, 0, 0.008]}><planeGeometry args={[w, h]} /><meshBasicMaterial map={tex.t} toneMapped={false} /></mesh>
  </group>);
};
// геймпад (своего дизайна)
const Gamepad: React.FC<{ p: V3; c?: string; rot?: V3; scale?: number }> = ({ p, c = "#f2f2f0", rot = [0, 0, 0], scale = 1 }) => (
  <group position={p} rotation={rot} scale={[scale, scale, scale]}>
    <Box p={[0, 0, 0]} s={[0.16, 0.035, 0.08]} c={c} r={0.4} />
    {[-1, 1].map((s) => <Box key={s} p={[s * 0.07, 0, 0.035]} s={[0.05, 0.035, 0.07]} c={c} line={false} />)}
    <Box p={[-0.045, 0.019, -0.005]} s={[0.03, 0.004, 0.01]} c="#1d1f23" line={false} />
    <Box p={[-0.045, 0.019, -0.005]} s={[0.01, 0.004, 0.03]} c="#1d1f23" line={false} />
    {[["#d64545", 0.05, -0.012], ["#2f6fd6", 0.035, 0.003], ["#3f8a4b", 0.065, 0.003], ["#f2c230", 0.05, 0.018]].map(([cc, x, z], i) =>
      <mesh key={i} position={[x as number, 0.02, z as number]}><sphereGeometry args={[0.007, 8, 8]} /><meshStandardMaterial color={cc as string} /></mesh>)}
  </group>);
// своя приставка: плоский бело-чёрный корпус с фиолетовой полоской (не копия реальной)
const Console: React.FC<{ p: V3; rotY?: number; pad?: boolean }> = ({ p, rotY = 0, pad = true }) => (
  <group position={p} rotation={[0, rotY, 0]}>
    <Box p={[0, 0.045, 0]} s={[0.42, 0.09, 0.3]} c="#f2f2f0" r={0.3} />
    <Box p={[0, 0.095, 0]} s={[0.42, 0.012, 0.3]} c="#1d1f23" line={false} />
    <Neon p={[0, 0.045, 0.151]} s={[0.3, 0.008, 0.004]} c="#8e6bd6" />
    <Box p={[0.16, 0.06, 0.152]} s={[0.02, 0.02, 0.004]} c="#1d1f23" line={false} />
    {pad ? <Gamepad p={[0.33, 0.02, 0.12]} rot={[0, -0.4, 0]} /> : null}
  </group>);
const GameBox: React.FC<{ p: V3; scale?: number; rot?: V3 }> = ({ p, scale = 1, rot = [0, 0, 0] }) => (
  <group position={p} rotation={rot} scale={[scale, scale, scale]}>
    <Box p={[0, 0, 0]} s={[0.24, 0.3, 0.05]} c="#1d1f23" />
    <Sign p={[0, 0.04, 0.027]} w={0.21} h={0.16} text="GTA VI" bg="#ff5fa2" fg="#ffffff" glow={0.4} sz={70} />
  </group>);
const Laptop: React.FC<{ p: V3; rotY?: number }> = ({ p, rotY = 0 }) => {
  const tex = React.useMemo(() => canvasTex(256, 160, (g) => {
    g.fillStyle = "#14123a"; g.fillRect(0, 0, 256, 160);
    const cs = ["#ff5fa2", "#2fe0c8", "#f2c230", "#8e6bd6", "#e46b2b", "#7cc243"];
    for (let i = 0; i < 6; i++) { g.fillStyle = cs[i]; g.fillRect(16 + (i % 3) * 78, 30 + Math.floor(i / 3) * 62, 68, 52); }
    g.fillStyle = "#ffffff"; g.fillRect(16, 10, 90, 10);
  }), []);
  return (<group position={p} rotation={[0, rotY, 0]}>
    <Box p={[0, 0.01, 0]} s={[0.38, 0.02, 0.26]} c="#9aa3ad" metal={0.5} r={0.3} />
    <Box p={[0, 0.022, 0.03]} s={[0.32, 0.004, 0.11]} c="#2a2d33" line={false} />
    <group position={[0, 0.02, -0.13]} rotation={[-0.3, 0, 0]}>
      <Box p={[0, 0.13, 0]} s={[0.38, 0.26, 0.015]} c="#9aa3ad" metal={0.5} r={0.3} />
      <mesh position={[0, 0.13, 0.009]}><planeGeometry args={[0.34, 0.22]} /><meshBasicMaterial map={tex} toneMapped={false} /></mesh>
    </group>
  </group>);
};
const DeskLamp: React.FC<{ p: V3 }> = ({ p }) => (
  <group position={p}>
    <Cyl p={[0, 0.01, 0]} r={0.07} h={0.02} c="#1d1f23" />
    <Box p={[0, 0.2, 0]} s={[0.02, 0.38, 0.02]} c="#1d1f23" line={false} />
    <mesh position={[0.06, 0.38, 0.04]} rotation={[0.5, 0, -0.6]}><coneGeometry args={[0.07, 0.12, 16, 1, true]} /><meshStandardMaterial color="#f2c230" side={THREE.DoubleSide} /></mesh>
    <mesh position={[0.08, 0.35, 0.06]}><sphereGeometry args={[0.025, 10, 10]} /><meshBasicMaterial color={[2.2, 2.0, 1.4]} toneMapped={false} /></mesh>
  </group>);
const Headphones: React.FC<{ p: V3 }> = ({ p }) => (
  <group position={p}>
    <Cyl p={[0, 0.01, 0]} r={0.05} h={0.02} c="#1d1f23" />
    <Box p={[0, 0.12, 0]} s={[0.015, 0.22, 0.015]} c="#1d1f23" line={false} />
    <mesh position={[0, 0.24, 0]}><torusGeometry args={[0.08, 0.012, 8, 24, Math.PI]} /><meshStandardMaterial color="#d64545" /></mesh>
    {[-1, 1].map((s) => <Cyl key={s} p={[s * 0.08, 0.22, 0]} r={0.04} h={0.035} c="#d64545" rot={[0, 0, Math.PI / 2]} />)}
  </group>);
const Speaker: React.FC<{ p: V3 }> = ({ p }) => (
  <group position={p}><Box p={[0, 0.1, 0]} s={[0.12, 0.2, 0.12]} c="#1d1f23" />
    <Cyl p={[0, 0.07, 0.061]} r={0.035} h={0.005} c="#5a5f73" rot={[Math.PI / 2, 0, 0]} />
    <Cyl p={[0, 0.15, 0.061]} r={0.02} h={0.005} c="#5a5f73" rot={[Math.PI / 2, 0, 0]} /></group>);
const GamerChair: React.FC<{ p: V3; rotY?: number }> = ({ p, rotY = 0 }) => (
  <group position={p} rotation={[0, rotY, 0]}>
    <Box p={[0, 0.48, 0]} s={[0.5, 0.1, 0.48]} c="#1d1f23" />
    <Box p={[0, 0.95, -0.22]} s={[0.46, 0.85, 0.1]} c="#1d1f23" />
    <Box p={[0, 0.95, -0.16]} s={[0.14, 0.8, 0.02]} c="#d64545" line={false} />
    <Box p={[0, 0.24, 0]} s={[0.07, 0.44, 0.07]} c="#2a2d33" /><Box p={[0, 0.03, 0]} s={[0.55, 0.05, 0.55]} c="#2a2d33" />
  </group>);
const PixelPoster: React.FC<{ p: V3 }> = ({ p }) => {
  const tex = React.useMemo(() => canvasTex(160, 200, (g) => {
    g.fillStyle = "#20354f"; g.fillRect(0, 0, 160, 200);
    const heart = ["0110110", "1111111", "1111111", "0111110", "0011100", "0001000"];
    heart.forEach((row, y) => [...row].forEach((c, x) => { if (c === "1") { g.fillStyle = "#ff5fa2"; g.fillRect(24 + x * 16, 30 + y * 16, 15, 15); } }));
    g.fillStyle = "#ffd23f"; g.font = "900 34px Arial Black, Arial"; g.textAlign = "center"; g.fillText("1UP", 80, 170);
  }), []);
  return (<group position={p}><Box p={[0, 0, -0.01]} s={[0.46, 0.56, 0.02]} c="#f6f3ea" />
    <mesh position={[0, 0, 0.002]}><planeGeometry args={[0.4, 0.5]} /><meshStandardMaterial map={tex} emissive="#ffffff" emissiveMap={tex} emissiveIntensity={0.35} /></mesh></group>);
};

// ---------- спальня героя: светлая, с ноутбуком, приставкой, подсветкой
const Bedroom: React.FC<{ wall?: React.ReactNode }> = ({ wall }) => {
  const s = useSec();
  const led = new THREE.Color().setHSL((s * 0.08) % 1, 0.8, 0.55);
  return (<>
    <Room wall="#94baf0" floor="#b98a5e" wain="#5f8fd6" ceil="#cfc6b4" sky="#cfeaff" />
    <pointLight position={[0.2, 2.1, 0.9]} intensity={3.5} decay={1.2} color="#fff2dc" />
    <pointLight position={[-1.6, 1.4, -0.9]} intensity={1.6} decay={1.4} color="#9fe8ff" />
    {/* RGB-подсветка по периметру потолка */}
    <mesh position={[0, 2.93, -1.93]}><boxGeometry args={[6, 0.03, 0.03]} /><meshBasicMaterial color={led.clone().multiplyScalar(2)} toneMapped={false} /></mesh>
    <Rug p={[0.2, 0.006, -0.4]} s={[2.2, 1.4]} c="#2fb5ae" />
    <Rug p={[0.2, 0.008, -0.4]} s={[1.6, 0.9]} c="#f6f3ea" />
    {/* кровать справа с пледом и игрушкой */}
    <Box p={[2.15, 0.22, -1.0]} s={[1.2, 0.44, 1.9]} c="#e8e4dc" />
    <Box p={[2.15, 0.5, -0.8]} s={[1.24, 0.12, 1.4]} c="#d64545" />
    <Box p={[2.15, 0.565, -0.55]} s={[1.0, 0.02, 0.5]} c="#f2c230" line={false} />
    <Box p={[2.15, 0.55, -1.7]} s={[0.75, 0.15, 0.35]} c="#ffffff" />
    <Box p={[2.15, 0.7, -1.98]} s={[1.32, 1.0, 0.06]} c="#7a4a2c" />
    <Ball p={[1.85, 0.68, -1.35]} r={0.1} c="#ff8fe0" /><Ball p={[1.79, 0.79, -1.35]} r={0.035} c="#ff8fe0" /><Ball p={[1.91, 0.79, -1.35]} r={0.035} c="#ff8fe0" />
    {/* стол: ноутбук, монитор, клавиатура, лампа, наушники, колонки */}
    <Desk p={[-1.55, 0, -1.6]} w={1.3} />
    <Monitor p={[-1.75, 0.775, -1.7]} screen="#e46b2b" />
    <Laptop p={[-1.25, 0.775, -1.55]} rotY={0.25} />
    <Box p={[-1.75, 0.785, -1.45]} s={[0.4, 0.02, 0.13]} c="#2a2d33" />
    <Box p={[-1.45, 0.785, -1.4]} s={[0.05, 0.02, 0.08]} c="#2a2d33" line={false} />
    <DeskLamp p={[-2.05, 0.775, -1.75]} />
    <Headphones p={[-0.98, 0.775, -1.75]} />
    <Speaker p={[-2.13, 0.775, -1.45]} />
    <GamerChair p={[-1.45, 0, -0.95]} rotY={Math.PI + 0.3} />
    {/* тумба: телевизор, приставка, геймпад, диски игр */}
    <Box p={[0.0, 0.25, -1.75]} s={[1.6, 0.5, 0.4]} c="#f6f3ea" />
    <Box p={[0.0, 0.25, -1.545]} s={[1.5, 0.02, 0.01]} c="#cfc7b6" line={false} />
    <mesh position={[0.0, 0.03, -1.54]}><boxGeometry args={[1.6, 0.02, 0.02]} /><meshBasicMaterial color={led.clone().multiplyScalar(2.2)} toneMapped={false} /></mesh>
    <TvScreen p={[0.0, 0.98, -1.9]} w={1.15} />
    <Console p={[0.42, 0.5, -1.72]} rotY={-0.15} />
    {[0, 1, 2, 3].map((i) => <Box key={"gc" + i} p={[-0.55, 0.52 + i * 0.022, -1.7]} s={[0.15, 0.02, 0.19]} c={["#ff5fa2", "#2f6fd6", "#f2c230", "#3f8a4b"][i]} rot={[0, i * 0.12, 0]} />)}
    <Speaker p={[-0.72, 0.5, -1.75]} /><Speaker p={[0.72, 0.5, -1.75]} />
    {/* постеры, часы, полки */}
    <Sign p={[-1.95, 2.25, -1.97]} w={0.66} h={0.46} text="LEVEL UP" bg="#f2c230" fg="#1d1f23" glow={0.25} sz={70} />
    <PixelPoster p={[-1.15, 2.2, -1.96]} />
    <Sign p={[1.5, 2.15, -1.97]} w={0.5} h={0.66} text="GAMER" bg="#20354f" fg="#2fe0c8" glow={0.3} sz={80} />
    <Clock p={[2.45, 2.45, -1.98]} hh={9} mm={20} />
    <Shelf p={[-2.55, 0, -1.0]} rotY={Math.PI / 2} w={0.9} h={1.5} />
    <Plant p={[2.75, 0, 0.3]} h={0.6} />
    {/* кресло-мешок и коробка от пиццы */}
    <mesh position={[-2.1, 0.2, -0.15]} scale={[1, 0.62, 1]} castShadow><sphereGeometry args={[0.32, 20, 14]} /><meshStandardMaterial color="#8e6bd6" roughness={0.7} /></mesh>
    <Box p={[1.2, 0.025, -0.35]} s={[0.36, 0.05, 0.36]} c="#f6f3ea" rot={[0, 0.4, 0]} />
    <Gamepad p={[0.55, 0.03, -0.15]} c="#1d1f23" rot={[0, 0.7, 0]} />
    {wall}
  </>);
};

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

// ---------- GAME STORE: светлый магазин, стена из геймпадов, ТВ-стена, VR, игровой ПК, гоночный симулятор
const ArtTex = (kind: "race" | "space" | "knight") => canvasTex(256, 360, (g) => {
  if (kind === "race") {
    const gr = g.createLinearGradient(0, 0, 0, 360); gr.addColorStop(0, "#ff7a1a"); gr.addColorStop(0.55, "#ff3d8b"); gr.addColorStop(1, "#2a1050");
    g.fillStyle = gr; g.fillRect(0, 0, 256, 360);
    g.fillStyle = "#ffd23f"; g.beginPath(); g.arc(128, 170, 60, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#1a0b33"; g.beginPath(); g.moveTo(0, 360); g.lineTo(110, 200); g.lineTo(146, 200); g.lineTo(256, 360); g.fill();
  } else if (kind === "space") {
    g.fillStyle = "#0b1033"; g.fillRect(0, 0, 256, 360);
    for (let i = 0; i < 60; i++) { g.fillStyle = "#ffffff"; g.fillRect((i * 97) % 256, (i * 53) % 360, 3, 3); }
    g.fillStyle = "#8e6bd6"; g.beginPath(); g.arc(190, 80, 44, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#e8e4dc"; g.beginPath(); g.moveTo(128, 120); g.lineTo(160, 250); g.lineTo(96, 250); g.fill();
  } else {
    const gr = g.createLinearGradient(0, 0, 0, 360); gr.addColorStop(0, "#2f9e9a"); gr.addColorStop(1, "#103b3a");
    g.fillStyle = gr; g.fillRect(0, 0, 256, 360);
    g.fillStyle = "#e8e4dc"; g.fillRect(122, 60, 12, 170); g.fillStyle = "#f2c230"; g.fillRect(100, 220, 56, 12);
  }
});
const Poster: React.FC<{ p: V3; kind: "race" | "space" | "knight"; w?: number; title: string; rotY?: number }> = ({ p, kind, w = 0.5, title, rotY = 0 }) => {
  const tex = React.useMemo(() => ArtTex(kind), [kind]);
  const h = w * 1.4;
  return (<group position={p} rotation={[0, rotY, 0]}>
    <Box p={[0, 0, -0.01]} s={[w + 0.05, h + 0.05, 0.02]} c="#1d1f23" />
    <mesh position={[0, 0, 0.002]}><planeGeometry args={[w, h]} /><meshStandardMaterial map={tex} emissive="#ffffff" emissiveMap={tex} emissiveIntensity={0.45} /></mesh>
    <Sign p={[0, -h / 2 + 0.07, 0.004]} w={w * 0.9} h={0.1} text={title} bg="#1d1f23" fg="#ffffff" glow={0.5} sz={60} />
  </group>);
};
const VR: React.FC<{ p: V3; c?: string }> = ({ p, c = "#f2f2f0" }) => (
  <group position={p}>
    <Box p={[0, 0, 0]} s={[0.2, 0.1, 0.1]} c={c} r={0.4} />
    <Box p={[0, 0, 0.051]} s={[0.16, 0.06, 0.004]} c="#1d1f23" line={false} />
    <mesh position={[0, 0, -0.07]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.1, 0.012, 8, 24]} /><meshStandardMaterial color="#1d1f23" /></mesh>
  </group>);
const GamingPC: React.FC<{ p: V3; rotY?: number }> = ({ p, rotY = 0 }) => {
  const s = useSec();
  return (<group position={p} rotation={[0, rotY, 0]}>
    <Box p={[0, 0.24, 0]} s={[0.22, 0.48, 0.44]} c="#1d1f23" />
    <mesh position={[0.112, 0.24, 0]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[0.4, 0.42]} />
      <meshStandardMaterial color="#9fd8ff" transparent opacity={0.25} roughness={0.05} /></mesh>
    {[0, 1, 2].map((i) => { const c = new THREE.Color().setHSL((s * 0.25 + i * 0.33) % 1, 0.9, 0.55).multiplyScalar(2.2);
      return <mesh key={i} position={[0.06, 0.38 - i * 0.13, 0.12]} rotation={[0, Math.PI / 2, s * 4]}><torusGeometry args={[0.045, 0.008, 8, 24]} /><meshBasicMaterial color={c} toneMapped={false} /></mesh>; })}
  </group>);
};
const RaceSim: React.FC<{ p: V3; rotY?: number }> = ({ p, rotY = 0 }) => {
  const s = useSec();
  return (<group position={p} rotation={[0, rotY, 0]}>
    <Box p={[0, 0.05, 0]} s={[0.6, 0.1, 1.1]} c="#2a2d33" />
    <GamerChair p={[0, 0, 0.25]} />
    <Box p={[0, 0.55, -0.3]} s={[0.06, 0.6, 0.06]} c="#2a2d33" line={false} />
    <mesh position={[0, 0.85, -0.25]} rotation={[-0.4, 0, Math.sin(s * 2) * 0.4]}><torusGeometry args={[0.13, 0.02, 8, 28]} /><meshStandardMaterial color="#1d1f23" /></mesh>
    <TvScreen p={[0, 1.2, -0.55]} w={0.8} hue={2} />
  </group>);
};
const Balloon: React.FC<{ p: V3; c: string; i: number }> = ({ p, c, i }) => {
  const s = useSec();
  const dy = Math.sin(s * 1.5 + i) * 0.04;
  return (<group position={[p[0], p[1] + dy, p[2]]}>
    <mesh scale={[1, 1.2, 1]}><sphereGeometry args={[0.12, 16, 12]} /><meshStandardMaterial color={c} roughness={0.25} /></mesh>
    <Box p={[0, -0.45, 0]} s={[0.004, 0.7, 0.004]} c="#f6f3ea" line={false} />
  </group>);
};
const Store: React.FC = () => {
  const cols = ["#ff5fa2", "#2f6fd6", "#f2c230", "#2fe0c8", "#8e6bd6", "#e46b2b", "#7cc243"];
  return (<>
    <Room wall="#eef2f7" floor="#c9ced8" wain="#1d1f23" ceil="#b9bfc9" window={false} />
    <pointLight position={[0, 2.1, 0.8]} intensity={4} decay={1.2} color="#ffffff" />
    <pointLight position={[-1.8, 2.4, -0.8]} intensity={3} decay={1.4} color="#cfe6ff" />
    {[-1.8, -0.6, 0.6, 1.8].map((x) => <Lamp key={x} p={[x, 2.97, -0.3]} len={0.9} />)}
    {/* пол: дорожка-«очередь» со стрелками */}
    <Box p={[0.3, 0.006, 0.2]} s={[0.9, 0.006, 2.2]} c="#20354f" line={false} />
    {[0, 1, 2].map((i) => <Box key={"ar" + i} p={[0.3, 0.012, 0.9 - i * 0.55]} s={[0.25, 0.004, 0.12]} c="#f2c230" rot={[0, Math.PI / 4, 0]} line={false} />)}
    {/* вывеска GAME STORE с эмблемой-геймпадом */}
    <Box p={[0.15, 2.62, -1.96]} s={[2.15, 0.44, 0.05]} c="#d64545" />
    <Sign p={[0.35, 2.62, -1.93]} w={1.6} h={0.34} text="GAME STORE" bg="#d64545" fg="#ffffff" glow={0.7} sz={50} />
    <Gamepad p={[-0.68, 2.62, -1.92]} rot={[Math.PI / 2, 0, 0]} scale={1.5} />
    {/* ТВ-стена 2×2 слева */}
    {[0, 1, 2, 3].map((i) => <TvScreen key={"tv" + i} p={[-2.15 + (i % 2) * 0.8, 1.98 - Math.floor(i / 2) * 0.47, -1.93]} w={0.74} hue={i} />)}
    {/* стена с геймпадами по центру */}
    <Box p={[0.15, 1.6, -1.95]} s={[1.3, 0.8, 0.02]} c="#2a2d33" />
    {Array.from({ length: 15 }, (_, i) => <Gamepad key={"gp" + i} p={[-0.35 + (i % 5) * 0.25, 1.85 - Math.floor(i / 5) * 0.25, -1.92]} rot={[Math.PI / 2, 0, 0]} c={cols[i % 7]} />)}
    {/* стеллаж с играми справа */}
    {[0, 1, 2, 3].map((row) => (<group key={"r" + row}>
      <Box p={[1.95, 0.45 + row * 0.42, -1.85]} s={[1.5, 0.03, 0.28]} c="#2a2d33" />
      {Array.from({ length: 7 }, (_, i) => <Box key={i} p={[1.35 + i * 0.2, 0.585 + row * 0.42, -1.85]} s={[0.15, 0.22, 0.035]} c={cols[(i + row * 3) % 7]} line={i % 2 === 0} />)}
    </group>))}
    {/* витрина: приставки и VR-шлемы */}
    <Box p={[-1.55, 0.4, -1.05]} s={[0.9, 0.8, 0.5]} c="#1d1f23" />
    <mesh position={[-1.55, 1.05, -1.05]}><boxGeometry args={[0.88, 0.48, 0.48]} /><meshStandardMaterial color="#cfeeff" transparent opacity={0.16} roughness={0.05} /></mesh>
    <Console p={[-1.75, 0.8, -1.05]} rotY={0.2} pad={false} />
    <VR p={[-1.3, 0.87, -1.05]} />
    <Sign p={[-1.55, 0.55, -0.795]} w={0.7} h={0.14} text="VR ZONE" bg="#1d1f23" fg="#2fe0c8" glow={0.9} sz={70} />
    {/* аркадный автомат и постеры у левой стены */}
    <group position={[-2.55, 0, 0.3]} rotation={[0, Math.PI / 2, 0]}>
      <Box p={[0, 0.85, 0]} s={[0.6, 1.7, 0.6]} c="#8e6bd6" />
      <mesh position={[0, 1.3, 0.305]}><planeGeometry args={[0.44, 0.34]} /><meshBasicMaterial color={[0.3, 1.6, 1.4]} toneMapped={false} /></mesh>
      <Box p={[0, 0.98, 0.3]} s={[0.56, 0.06, 0.2]} c="#1d1f23" />
    </group>
    <Poster p={[-2.94, 1.85, -0.75]} kind="race" title="TURBO 9" rotY={Math.PI / 2} />
    {/* гоночный симулятор справа */}
    <RaceSim p={[2.3, 0, -0.15]} rotY={-Math.PI / 2 + 0.25} />
    <Poster p={[2.94, 1.9, -0.9]} kind="space" w={0.42} title="STAR RUSH" rotY={-Math.PI / 2} />
    {/* касса */}
    <Box p={[0.15, 0.45, -1.2]} s={[1.9, 0.9, 0.55]} c="#20354f" />
    <Box p={[0.15, 0.45, -0.92]} s={[1.9, 0.08, 0.01]} c="#d64545" line={false} />
    <Box p={[0.15, 0.92, -1.2]} s={[1.94, 0.04, 0.59]} c="#f6f3ea" />
    <Sign p={[0.15, 0.62, -0.917]} w={1.2} h={0.16} text="LAUNCH NIGHT" bg="#20354f" fg="#f2c230" glow={0.9} sz={46} />
    <Box p={[-0.55, 1.03, -1.25]} s={[0.3, 0.18, 0.26]} c="#2a2d33" />
    <Box p={[-0.55, 1.17, -1.3]} s={[0.26, 0.12, 0.03]} c="#3d7bd6" e="#3d7bd6" ei={0.6} />
    {[0, 1, 2, 3].map((i) => <GameBox key={i} p={[-0.15 + i * 0.26, 1.09, -1.22 + (i % 2) * 0.04]} rot={[0, (i - 1.5) * 0.08, 0]} />)}
    <Box p={[0.75, 1.07, -1.15]} s={[0.22, 0.26, 0.1]} c="#ffffff" />
    <Box p={[0.75, 1.24, -1.15]} s={[0.12, 0.08, 0.005]} c="#d64545" line={false} />
    <GamingPC p={[0.95, 0.94, -1.25]} rotY={-0.3} />
    {[["#ff5fa2", -0.9, 2.2, -0.75], ["#2fe0c8", -0.75, 2.35, -0.85], ["#f2c230", 1.25, 2.25, -0.8], ["#8e6bd6", 1.4, 2.1, -0.7]].map(([c, x, y, z], i) =>
      <Balloon key={i} p={[x as number, y as number, z as number]} c={c as string} i={i} />)}
    <Plant p={[2.7, 0, -1.6]} h={0.8} />
  </>);
};
const Money: React.FC = () => {
  const s = useSec();
  const v = interpolate(s, [32.7, 34.3], [0, 3.79], clamp);
  return (<>
    <Pop at={32.7} p={[0.45, 2.05, -1.35]} amt={0.4}>
      <Box p={[0, 0, -0.03]} s={[1.3, 0.48, 0.04]} c="#0d0b1a" />
      <Sign p={[0, 0, 0]} w={1.2} h={0.4} text={`$${v.toFixed(2)}B`} bg="#0d0b1a" fg="#7cff7a" glow={1.2} sz={130} />
    </Pop>
    <Pop at={35.0} p={[0.45, 1.68, -1.33]} amt={0.6}>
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

// ---------- пиццерия: кирпичная стена, дровяная печь, витрина, меню-доска, холодильник с напитками
const Pizza: React.FC<{ p: V3; scale?: number; kind?: number }> = ({ p, scale = 1, kind = 0 }) => (
  <group position={p} scale={[scale, scale, scale]}>
    <Cyl p={[0, 0.02, 0]} r={0.34} h={0.04} c="#e0a548" />
    <Cyl p={[0, 0.03, 0]} r={0.3} h={0.04} c="#c8392b" />
    <Cyl p={[0, 0.035, 0]} r={0.28} h={0.04} c={kind === 2 ? "#f3e7b0" : "#f6d66b"} />
    {Array.from({ length: 9 }, (_, i) => <Cyl key={i} p={[Math.cos(i * 0.7) * (0.07 + (i % 3) * 0.07), 0.058, Math.sin(i * 0.7) * (0.07 + (i % 3) * 0.07)]}
      r={kind === 1 ? 0.025 : 0.035} h={0.012} c={kind === 1 ? "#3f8a4b" : kind === 2 ? "#f6f3ea" : "#a8322a"} />)}
  </group>);
const FundJar: React.FC<{ p: V3 }> = ({ p }) => (
  <group position={p}>
    <mesh position={[0, 0.14, 0]} castShadow><cylinderGeometry args={[0.12, 0.12, 0.28, 24]} />
      <meshStandardMaterial color="#cdeeff" transparent opacity={0.55} roughness={0.15} emissive="#bfe8ff" emissiveIntensity={0.15} /></mesh>
    <Box p={[0, 0.295, 0]} s={[0.2, 0.035, 0.2]} c="#d64545" />
    {Array.from({ length: 12 }, (_, i) => <Coin key={i} p={[((i * 37) % 7 - 3) * 0.02, 0.015 + Math.floor(i / 3) * 0.02, ((i * 53) % 5 - 2) * 0.02]} />)}
    <Sign p={[0, 0.16, 0.122]} w={0.18} h={0.09} text="PIZZA FUND" bg="#f6f3ea" fg="#d64545" glow={0.3} sz={44} />
  </group>);
const brickTex = () => canvasTex(512, 256, (g) => {
  g.fillStyle = "#e8dccb"; g.fillRect(0, 0, 512, 256);
  for (let r = 0; r < 8; r++) for (let c = -1; c < 9; c++) {
    const x = c * 64 + (r % 2 ? 32 : 0), y = r * 32;
    g.fillStyle = ["#b5533a", "#a84a32", "#c25f42", "#9e4630"][(r * 3 + c * 7 + 8) % 4];
    g.fillRect(x + 2, y + 2, 60, 28);
  }
});
const menuTex = () => canvasTex(512, 360, (g) => {
  g.fillStyle = "#1f2e24"; g.fillRect(0, 0, 512, 360);
  g.strokeStyle = "#c98a4a"; g.lineWidth = 14; g.strokeRect(7, 7, 498, 346);
  g.fillStyle = "#ffffff"; g.font = "900 46px Arial Black, Arial"; g.textAlign = "center"; g.fillText("MENU", 256, 64);
  g.font = "700 30px Arial"; g.textAlign = "left";
  [["MARGHERITA", "$9"], ["PEPPERONI", "$11"], ["4 CHEESE", "$12"], ["VEGGIE", "$10"], ["SLICE", "$3"]].forEach(([n, pr], i) => {
    g.fillStyle = "#f6f3ea"; g.fillText(n, 40, 120 + i * 48); g.fillStyle = "#f2c230"; g.textAlign = "right"; g.fillText(pr, 470, 120 + i * 48); g.textAlign = "left";
  });
});
const seaTex = () => canvasTex(200, 150, (g) => {
  g.fillStyle = "#8fd0ff"; g.fillRect(0, 0, 200, 90); g.fillStyle = "#2f6fd6"; g.fillRect(0, 90, 200, 60);
  g.fillStyle = "#ffd23f"; g.beginPath(); g.arc(150, 40, 18, 0, Math.PI * 2); g.fill();
  g.fillStyle = "#f6f3ea"; g.beginPath(); g.moveTo(70, 85); g.lineTo(100, 35); g.lineTo(100, 85); g.fill(); g.fillStyle = "#7a4a2c"; g.fillRect(60, 85, 60, 10);
});
const TexPlane: React.FC<{ p: V3; w: number; h: number; tex: () => THREE.Texture; glow?: number; frame?: string; rotY?: number; repeat?: number }> = ({ p, w, h, tex, glow = 0.3, frame, rotY = 0, repeat = 1 }) => {
  const t = React.useMemo(() => { const x = tex(); if (repeat > 1) { x.wrapS = x.wrapT = THREE.RepeatWrapping; x.repeat.set(repeat, repeat * h / w * 2); } return x; }, [w, h]);
  return (<group position={p} rotation={[0, rotY, 0]}>
    {frame ? <Box p={[0, 0, -0.015]} s={[w + 0.06, h + 0.06, 0.02]} c={frame} /> : null}
    <mesh><planeGeometry args={[w, h]} /><meshStandardMaterial map={t} emissive="#ffffff" emissiveMap={t} emissiveIntensity={glow} roughness={0.85} /></mesh>
  </group>);
};
const Oven: React.FC<{ p: V3 }> = ({ p }) => {
  const s = useSec();
  const fl = 1.2 + 0.5 * Math.sin(s * 13) * Math.sin(s * 7.3);
  return (<group position={p}>
    <Box p={[0, 0.45, 0]} s={[1.3, 0.9, 1.0]} c="#8f4a33" />
    <Box p={[0, 0.92, 0]} s={[1.36, 0.06, 1.06]} c="#5a5f73" />
    <mesh position={[0, 0.95, 0]} castShadow><sphereGeometry args={[0.6, 28, 16, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color="#c8643f" roughness={0.9} /></mesh>
    <mesh position={[0, 1.13, 0.56]} rotation={[0, 0, 0]}><circleGeometry args={[0.2, 24, 0, Math.PI]} /><meshBasicMaterial color={[fl * 1.6, fl * 0.7, 0.1]} toneMapped={false} /></mesh>
    <Box p={[0, 1.12, 0.57]} s={[0.4, 0.02, 0.02]} c="#2a1a12" line={false} />
    <Cyl p={[0, 1.75, -0.1]} r={0.1} h={1.2} c="#5a5f73" />
    <pointLight position={[0, 1.15, 0.8]} intensity={fl * 1.4} decay={1.6} color="#ff9a3d" />
    {/* дрова */}
    {[0, 1, 2, 3, 4].map((i) => <Cyl key={i} p={[0.8 + (i % 3) * 0.11 - 0.1, 0.06 + Math.floor(i / 3) * 0.1, 0.25]} r={0.05} h={0.42} c="#7a4a2c" rot={[Math.PI / 2, 0, 0]} />)}
    {/* лопата для пиццы */}
    <group position={[-0.78, 0.0, 0.45]} rotation={[0, 0, 0.18]}>
      <Box p={[0, 0.7, 0]} s={[0.04, 1.2, 0.04]} c="#b8784a" line={false} />
      <Box p={[0, 0.08, 0]} s={[0.32, 0.3, 0.015]} c="#c9ccd1" metal={0.6} r={0.3} />
    </group>
    <Sign p={[0, 2.0, 0.4]} w={0.8} h={0.2} text="WOOD FIRED" bg="#1d1f23" fg="#ff9a3d" glow={0.9} sz={52} />
  </group>);
};
const Pendant: React.FC<{ p: V3 }> = ({ p }) => (
  <group position={p}>
    <Box p={[0, (3 - p[1]) / 2, 0]} s={[0.01, 3 - p[1], 0.01]} c="#1d1f23" line={false} />
    <mesh rotation={[Math.PI, 0, 0]}><coneGeometry args={[0.14, 0.14, 20, 1, true]} /><meshStandardMaterial color="#1d1f23" side={THREE.DoubleSide} /></mesh>
    <mesh position={[0, -0.06, 0]}><sphereGeometry args={[0.04, 10, 10]} /><meshBasicMaterial color={[2.4, 2.0, 1.3]} toneMapped={false} /></mesh>
  </group>);
const Fridge: React.FC<{ p: V3 }> = ({ p }) => (
  <group position={p}>
    <Box p={[0, 0.95, 0]} s={[0.7, 1.9, 0.6]} c="#d64545" />
    <mesh position={[0, 0.95, 0.302]}><planeGeometry args={[0.6, 1.6]} /><meshStandardMaterial color="#e9f6ff" emissive="#dff2ff" emissiveIntensity={0.35} transparent opacity={0.6} /></mesh>
    {[0, 1, 2, 3].map((r) => Array.from({ length: 5 }, (_, i) => <Cyl key={r + "_" + i} p={[-0.22 + i * 0.11, 0.38 + r * 0.38, 0.12]} r={0.035} h={0.24}
      c={["#3f8a4b", "#d64545", "#f2c230", "#2f6fd6", "#e46b2b"][(i + r) % 5]} />))}
    <Sign p={[0, 1.83, 0.303]} w={0.5} h={0.1} text="COLD DRINKS" bg="#d64545" fg="#ffffff" glow={0.6} sz={48} />
  </group>);
const CheckTable: React.FC<{ p: V3 }> = ({ p }) => {
  const tex = React.useMemo(() => canvasTex(128, 128, (g) => { for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.fillStyle = (x + y) % 2 ? "#d64545" : "#f6f3ea"; g.fillRect(x * 16, y * 16, 16, 16); } }), []);
  return (<group position={p}>
    <mesh position={[0, 0.74, 0]} castShadow receiveShadow><boxGeometry args={[0.75, 0.04, 0.75]} /><meshStandardMaterial map={tex} /></mesh>
    <Box p={[0, 0.36, 0]} s={[0.07, 0.72, 0.07]} c="#2a2d33" /><Box p={[0, 0.02, 0]} s={[0.4, 0.04, 0.4]} c="#2a2d33" />
    <Cyl p={[-0.15, 0.81, 0.05]} r={0.03} h={0.1} c="#f6f3ea" /><Cyl p={[-0.07, 0.81, 0.05]} r={0.03} h={0.1} c="#d64545" />
    <Box p={[0.15, 0.83, -0.1]} s={[0.12, 0.14, 0.02]} c="#20354f" />
    <Pizza p={[0.08, 0.76, 0.12]} scale={0.45} kind={1} />
  </group>);
};
const Pizzeria: React.FC = () => {
  const s = useSec();
  return (<>
    <Room wall="#f3e3c3" floor="#3f3a36" wain="#7a4a2c" ceil="#a8916f" sky="#bfe0ff" />
    <pointLight position={[0.3, 2.1, 0.9]} intensity={3.5} decay={1.2} color="#ffe9c8" />
    <TexPlane p={[0, 1.5, -1.945]} w={6} h={2.8} tex={brickTex} glow={0.15} repeat={3} />
    {Array.from({ length: 24 }, (_, i) => <Box key={"t" + i} p={[-1.5 + (i % 8) * 0.42, 0.008, -0.6 + Math.floor(i / 8) * 0.42]} s={[0.42, 0.006, 0.42]} c={(i + Math.floor(i / 8)) % 2 ? "#1d1f23" : "#f6f3ea"} line={false} />)}
    <Oven p={[-1.8, 0, -1.4]} />
    {/* прилавок с витриной */}
    <Box p={[0.55, 0.5, -1.25]} s={[2.2, 1.0, 0.6]} c="#7a4a2c" />
    {[0, 1, 2, 3, 4].map((i) => <Box key={"pn" + i} p={[-0.3 + i * 0.42, 0.5, -0.948]} s={[0.36, 0.8, 0.01]} c="#8f5a37" line={false} />)}
    <Box p={[0.55, 1.02, -1.25]} s={[2.24, 0.05, 0.64]} c="#efe6d2" />
    <mesh position={[0.15, 1.22, -1.3]}><boxGeometry args={[0.95, 0.36, 0.45]} /><meshStandardMaterial color="#e9f6ff" transparent opacity={0.22} roughness={0.05} /></mesh>
    <Pizza p={[-0.12, 1.05, -1.3]} scale={0.42} kind={0} /><Pizza p={[0.2, 1.05, -1.3]} scale={0.42} kind={1} /><Pizza p={[0.5, 1.05, -1.3]} scale={0.42} kind={2} />
    {/* касса, баночка, салфетки, коробки */}
    <Box p={[1.38, 1.12, -1.3]} s={[0.3, 0.16, 0.26]} c="#2a2d33" />
    <Box p={[1.38, 1.26, -1.36]} s={[0.24, 0.12, 0.03]} c="#3d7bd6" e="#3d7bd6" ei={0.6} />
    <FundJar p={[1.05, 1.045, -1.12]} />
    <Box p={[0.82, 1.1, -1.1]} s={[0.12, 0.1, 0.08]} c="#c9ccd1" metal={0.5} r={0.3} />
    {[0, 1, 2, 3].map((i) => <Box key={"bx" + i} p={[-0.32, 1.07 + i * 0.05, -1.35]} s={[0.36, 0.045, 0.36]} c={i % 2 ? "#f6f3ea" : "#e8dccb"} rot={[0, i * 0.06, 0]} />)}
    {/* большая пицца на подставке — «бонк» на словах про пиццу */}
    <Cyl p={[0.85, 1.15, -1.05]} r={0.02} h={0.2} c="#9aa3ad" />
    <Pizza p={[0.85, 1.26, -1.05]} scale={bonkAt(s, 41.6, 0.35) * bonkAt(s, 44.8, 0.6) * (s >= 44.8 ? 0.85 : 0.7)} />
    {/* меню-доска, неон, фото моря, часы */}
    <TexPlane p={[1.15, 2.05, -1.92]} w={1.2} h={0.84} tex={menuTex} glow={0.35} frame="#7a4a2c" />
    <Sign p={[0.05, 2.62, -1.92]} w={1.5} h={0.34} text="PIZZERIA" bg="#2a1a12" fg="#ff5a4a" glow={1.3} sz={68} />
    <TexPlane p={[-0.2, 2.05, -1.93]} w={0.46} h={0.34} tex={seaTex} glow={0.3} frame="#c98a4a" />
    <Clock p={[2.45, 2.45, -1.98]} hh={7} mm={30} />
    {/* полка: мука, томаты, базилик */}
    <Box p={[-0.35, 1.62, -1.86]} s={[0.9, 0.04, 0.24]} c="#7a4a2c" />
    <Box p={[-0.65, 1.76, -1.86]} s={[0.2, 0.24, 0.14]} c="#efe6d2" /><Box p={[-0.42, 1.74, -1.86]} s={[0.18, 0.2, 0.13]} c="#efe6d2" />
    {[0, 1, 2].map((i) => <Cyl key={"cn" + i} p={[-0.2 + i * 0.09, 1.69, -1.86]} r={0.04} h={0.1} c="#d64545" />)}
    <Cyl p={[0.05, 1.68, -1.86]} r={0.05} h={0.08} c="#b5653a" /><Ball p={[0.05, 1.76, -1.86]} r={0.06} c="#3f8a4b" />
    {[0.1, 0.65, 1.2].map((x) => <Pendant key={x} p={[x, 2.25, -1.05]} />)}
    <Fridge p={[2.45, 0, -1.55]} />
    {/* столики */}
    <CheckTable p={[-2.15, 0, 0.35]} /><Chair p={[-2.15, 0, 0.95]} rotY={Math.PI} c="#d64545" />
    <CheckTable p={[2.3, 0, 0.35]} /><Chair p={[2.3, 0, 0.95]} rotY={Math.PI} c="#d64545" />
    <Plant p={[-2.7, 0, -0.5]} h={0.7} />
    <Pop at={43.6} p={[0.25, 1.85, -1.0]} amt={0.6}>
      <Sign p={[0, 0, 0]} w={0.9} h={0.3} text="ORDER!" bg="#ffd23f" fg="#d64545" glow={0.8} sz={120} />
    </Pop>
  </>);
};
// колпак шефа поверх головы дудла
const ChefHat: React.FC<{ p: V3 }> = ({ p }) => (
  <group position={p}>
    <Cyl p={[0, 0, 0]} r={0.17} h={0.14} c="#ffffff" />
    <mesh position={[0, 0.13, 0]} scale={[1, 0.7, 1]}><sphereGeometry args={[0.22, 16, 12]} /><meshStandardMaterial color="#ffffff" roughness={0.6} /></mesh>
  </group>);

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
    <Pop at={55.0} p={[0.05, 1.7, -1.0]} amt={0.4}><Sign p={[0, 0, 0]} w={1.2} h={0.24} text="BIGGEST LAUNCH EVER" bg="#d64545" fg="#ffffff" glow={0.8} sz={34} /></Pop>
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
type Shot = { t0: number; t1: number; cam: CamKey[]; focus: V3; light?: LightPreset; bg?: string; blur?: number; body: React.ReactNode };

// 1. хук: «13 лет — дольше всей школы» (герой входит в кадр)
const S1_H: Actor = { pos: [0.75, 0, -0.75], seed: 1, look: LOOK_H, walk: [[0, 1.7, -0.45], [1.0, 0.75, -0.75]],
  expr: [[0, "blank"], [0.8, "shock"], [1.8, "nervous"], [2.7, "realize"], [3.8, "stern"], [4.7, "shock"]],
  handF: pointKeys(1.3, -0.9, 0.8, 1.6, "f") };
// 2. 2013: прошёл пятую, «шестая через пару лет»
const S2_H: Actor = { pos: [0.55, 0, -0.75], seed: 1, look: LOOK_H, walk: [[5.4, -0.2, -0.5], [6.6, 0.55, -0.75], [11.0, 0.55, -0.75], [12.1, 0.8, -0.6]],
  expr: [[5.4, "grin"], [6.4, "proud"], [7.9, "laugh"], [8.9, "proud"], [9.9, "smug"], [11.0, "grin"]],
  talk: [[9.9, 11.9]], handF: up(8.5, 9.6, "f"), handB: up(8.5, 9.6, "b") };
// 3. школа, колледж — «Ну где?!»
const S3_H: Actor = { pos: [0.5, 0, -0.6], seed: 1, look: LOOK_H, hidden: [[13.7, 99]], walk: [[12.1, 0.2, -0.5], [13.0, 0.5, -0.6]],
  expr: [[12.1, "proud"], [12.8, "smug"], [13.3, "realize"]] };
const S3_H2: Actor = { pos: [0.5, 0, -0.6], seed: 1, look: LOOK_H2, hidden: [[0, 13.7]],
  expr: [[13.7, "proud"], [14.3, "stern"], [14.6, "shock"]],
  talk: [[14.4, 15.3]], handF: up(14.4, 15.2, "f"), handB: up(14.4, 15.2, "b") };
// 4–5. трейлер, дата, переносы (герой подходит к календарю)
const S4_H: Actor = { pos: [0.95, 0, -0.95], seed: 1, look: LOOK_H2, walk: [[15.4, 1.5, -0.3], [16.4, 0.95, -0.95]],
  expr: [[15.4, "realize"], [16.5, "shock"], [17.3, "grin"], [18.0, "proud"], [19.8, "smug"], [20.8, "grin"], [21.4, "shock"]],
  handF: [...up(16.5, 17.2, "f"), ...pointKeys(19.9, -0.9, 0.9, 1.0, "f")], handB: up(16.5, 17.2, "b") };
const S5_H: Actor = { pos: [0.85, 0, -0.95], seed: 1, look: LOOK_H2, walk: [[21.9, 0.95, -0.95], [23.4, 0.7, -0.9], [25.0, 0.85, -0.95]],
  expr: [[21.9, "nervous"], [22.3, "grin"], [23.2, "proud"], [24.1, "smug"], [25.1, "shock"], [25.7, "stern"]],
  handF: [...pointKeys(24.2, -0.9, 0.9, 0.7, "f"), ...up(25.3, 26.2, "f", 0.3, HEAD_Z + 0.12)], handB: up(25.3, 26.2, "b", 0.3, HEAD_Z + 0.12) };
// 6. календарь как карта сокровищ (герой проходит вдоль)
const S6_H: Actor = { pos: [1.05, 0, -0.9], seed: 1, look: LOOK_H2, walk: [[26.3, -0.9, -0.8], [27.5, 1.05, -0.9]],
  expr: [[26.3, "proud"], [27.0, "laugh"], [27.7, "grin"], [28.5, "holdlaugh"], [29.1, "proud"]],
  handF: pointKeys(27.8, -0.9, 0.85, 1.2, "f") };
// 7–8. ночь релиза в GAME STORE: друзья вбегают в кадр
const S7_H: Actor = { pos: [0.3, 0, -0.45], seed: 1, look: LOOK_H2, walk: [[29.9, 0.3, 0.6], [30.9, 0.3, -0.45]],
  expr: [[29.9, "grin"], [30.6, "proud"], [31.9, "laugh"], [32.7, "shock"], [33.7, "realize"], [34.8, "shock"]],
  handF: up(31.9, 32.6, "f"), handB: [...up(31.9, 32.6, "b"), ...pointKeys(33.0, 0.6, 1.0, 1.2, "b")] };
const S7_A: Actor = { pos: [-0.65, 0, -0.55], seed: 2, look: LOOK_A, walk: [[29.9, -2.0, 0.0], [31.0, -0.65, -0.55]],
  expr: [[29.9, "proud"], [31.0, "grin"], [31.9, "laugh"], [32.9, "shock"], [34.0, "grin"], [35.0, "shock"]],
  handF: up(31.9, 32.8, "f"), handB: up(31.9, 32.8, "b") };
const S7_B: Actor = { pos: [1.2, 0, -0.5], seed: 3, look: LOOK_B, walk: [[29.9, 2.2, 0.3], [31.1, 1.2, -0.5]],
  expr: [[29.9, "smug"], [30.9, "grin"], [31.9, "laugh"], [32.8, "realize"], [33.8, "shock"], [35.0, "laugh"]],
  handF: up(32.0, 32.9, "f"), handB: up(32.0, 32.9, "b") };
const S8_H: Actor = { pos: [0.35, 0, -0.5], seed: 1, look: LOOK_H2, walk: [[35.9, 0.15, -0.4], [37.0, 0.35, -0.5]],
  expr: [[35.9, "realize"], [36.7, "shock"], [37.5, "nervous"], [38.1, "realize"]],
  talk: [[35.9, 38.5]], handB: pointKeys(37.8, 0.4, 1.0, 0.7, "b") };
const S8_B: Actor = { pos: [1.3, 0, -0.55], seed: 3, look: LOOK_B, walk: [[35.9, 1.3, -0.55], [37.4, 1.1, -0.6]],
  expr: [[35.9, "laugh"], [36.8, "shock"], [37.6, "blank"], [38.2, "nervous"]] };
// 9. пицца всем районом: очередь подвигается, потом все разом «ORDER!»
const qx = [-0.95, -0.25, 0.5, 1.25], qz = [-0.2, -0.1, -0.2, -0.35];
const S9: Actor[] = [LOOK_A, LOOK_H2, LOOK_B, LOOK_C].map((look, k) => ({
  pos: [qx[k], 0, qz[k]] as V3, seed: [2, 1, 3, 4][k], look,
  walk: [[38.7, qx[k] + 0.25, qz[k] + 0.25], [40.0, qx[k], qz[k]], [43.4, qx[k], qz[k]], [44.0, qx[k] * 0.85 + 0.12, qz[k] - 0.3]] as K3[],
  expr: [
    [[38.7, "grin"], [39.8, "proud"], [41.0, "smug"], [42.2, "nervous"], [43.6, "shock"], [44.8, "laugh"]],
    [[38.7, "realize"], [39.6, "grin"], [40.6, "proud"], [41.6, "laugh"], [42.7, "stern"], [43.6, "shock"], [44.8, "laugh"]],
    [[38.7, "smug"], [40.0, "grin"], [41.4, "proud"], [42.5, "holdlaugh"], [43.6, "shock"], [44.8, "laugh"]],
    [[38.7, "proud"], [40.3, "laugh"], [41.8, "smug"], [43.0, "grin"], [43.6, "shock"], [44.8, "laugh"]],
  ][k] as [number, string][],
  handF: k === 1 ? pointKeys(41.7, 0.3, 1.0, 1.0, "b") : k === 3 ? pointKeys(43.7, -0.9, 0.7, 1.0, "f") : up(43.6, 44.6, "f"),
  handB: k === 1 ? undefined : up(43.6, 44.6, "b"),
}));
const S9_CHEF: Actor = { pos: [0.3, 0, -1.75], seed: 7, look: { body: "#f6f3ea", hair: "bowl" as const },
  expr: [[38.7, "grin"], [40.2, "proud"], [41.6, "laugh"], [43.0, "neutral"], [43.6, "shock"], [44.8, "laugh"]] };
// 10. предзаказы (ведущий выходит к экрану)
const S10_P: Actor = { pos: [-0.75, 0, -0.6], seed: 5, look: LOOK_P, walk: [[45.5, -1.7, -0.3], [46.3, -0.75, -0.6]],
  expr: [[45.5, "neutral"], [46.4, "shock"], [47.2, "realize"], [48.0, "grin"], [48.8, "proud"]],
  handB: pointKeys(46.6, 0.9, 0.9, 1.4, "b") };
// 11. график: пятая vs шестая
const S11_P: Actor = { pos: [-0.8, 0, -0.65], seed: 5, look: LOOK_P, walk: [[49.7, -1.0, -0.5], [50.6, -0.8, -0.65], [55.0, -0.8, -0.65], [56.0, -1.05, -0.45]],
  expr: [[49.7, "neutral"], [50.8, "proud"], [51.9, "smug"], [52.9, "realize"], [54.0, "shock"], [55.0, "laugh"], [56.0, "grin"], [57.0, "proud"]],
  handB: [...pointKeys(50.9, 0.9, 0.2, 1.0, "b"), ...pointKeys(54.0, 0.9, 1.0, 1.2, "b")] };
// 12. пустой календарь (герой медленно подходит)
const S12_H: Actor = { pos: [0.95, 0, -0.85], seed: 1, look: LOOK_H2, walk: [[58.1, 1.7, -0.35], [59.2, 0.95, -0.85]],
  expr: [[58.1, "neutral"], [59.0, "realize"], [60.0, "blank"], [60.8, "nervous"], [61.8, "blank"]],
  handF: pointKeys(59.3, -0.9, 0.85, 0.9, "f"), lean: [[60.6, 0, 0], [61.4, -0.08, 0]] };

const SHOTS: Shot[] = [
  { t0: 0.0, t1: 5.4, focus: [0.6, 1.1, -0.8],
    cam: [[0, [1.6, 1.55, 2.5], [0.3, 1.2, -1.2], 76], [2.5, [0.7, 1.35, 2.15], [0.1, 1.25, -1.2], 74], [5.4, [-0.1, 1.3, 1.95], [0.1, 1.3, -1.2], 72]],
    body: <><Bedroom wall={<>
      <Flip p={[-0.35, 2.05, -1.94]} w={0.9} h={0.42} sz={110} keys={[[0.2, "13 YEARS", "#ffd23f", "#1d1f23"]]} />
      <Flip p={[0.55, 1.6, -1.94]} w={0.75} h={0.26} sz={64} keys={[[4.5, "SCHOOL: 12", "#f6f3ea", "#20354f"]]} />
    </>} />{D([S1_H])}</> },
  { t0: 5.4, t1: 12.1, focus: [0.4, 1.1, -0.9],
    cam: [[5.4, [-1.2, 1.4, 2.0], [0.2, 1.15, -1.2], 74], [8.9, [-0.5, 1.3, 1.7], [0.3, 1.15, -1.2], 72], [12.1, [0.3, 1.25, 1.75], [0.4, 1.2, -1.2], 72]],
    body: <><Bedroom wall={<>
      <Flip p={[-0.35, 2.05, -1.94]} w={0.9} h={0.42} sz={110} keys={[[6.8, "2013", "#f6f3ea", "#20354f"]]} />
      <Flip p={[0.75, 1.6, -1.94]} w={0.8} h={0.28} sz={54} keys={[[8.9, "GTA 5: DONE", "#3f8a4b", "#ffffff"], [10.4, "GTA 6: SOON", "#ff5fa2", "#ffffff"]]} />
    </>} />{D([S2_H])}</> },
  { t0: 12.1, t1: 15.4, focus: [0.45, 1.15, -0.7],
    cam: [[12.1, [1.7, 1.35, 1.8], [0.0, 1.2, -1.1], 74], [13.7, [1.2, 1.3, 1.55], [0.0, 1.2, -1.1], 72], [15.4, [0.7, 1.2, 1.35], [0.1, 1.3, -1.1], 70]],
    body: <><Bedroom wall={
      <Flip p={[-0.35, 2.0, -1.94]} w={1.0} h={0.42} sz={46} keys={[[12.4, "SCHOOL: DONE", "#3f8a4b", "#ffffff"], [13.7, "COLLEGE: DONE", "#2f6fd6", "#ffffff"], [14.4, "GTA 6: ???", "#d64545", "#ffffff"]]} />
    } />{D([S3_H, S3_H2])}</> },
  { t0: 15.4, t1: 21.9, focus: [0.6, 1.3, -1.3],
    cam: [[15.4, [1.2, 1.3, 2.4], [0.4, 1.2, -1.6], 76], [18.0, [0.4, 1.4, 2.1], [0.2, 1.45, -1.6], 74], [21.9, [-0.2, 1.45, 1.9], [0.2, 1.5, -1.6], 72]],
    body: <><Bedroom wall={<>
      <CalSign p={[0.0, 2.05, -1.93]} />
      <Ring p={[0.0, 2.02, -1.91]} at={19.8} />
      <Pop at={16.5} p={[0.0, 1.62, -1.88]} amt={0.5}><Sign p={[0, 0, 0]} w={0.62} h={0.16} text="TRAILER" bg="#e46b2b" fg="#ffffff" glow={0.9} sz={90} /></Pop>
    </>} />{D([S4_H])}</> },
  { t0: 21.9, t1: 26.3, focus: [0.4, 1.5, -1.4],
    cam: [[21.9, [-0.8, 1.45, 1.9], [0.2, 1.55, -1.6], 72], [24.1, [-0.3, 1.45, 1.6], [0.2, 1.6, -1.6], 70], [26.3, [0.3, 1.4, 1.75], [0.3, 1.5, -1.6], 72]],
    body: <><Bedroom wall={<>
      <CalSign p={[0.0, 2.05, -1.93]} />
      <Ring p={[0.0, 2.02, -1.91]} at={-1} />
      <Ring p={[0.0, 2.04, -1.905]} at={24.1} r={0.55} tilt={-0.2} />
    </>} />{D([S5_H])}</> },
  { t0: 26.3, t1: 29.9, focus: [0.5, 1.4, -1.3],
    cam: [[26.3, [-0.6, 1.5, 2.1], [0.0, 1.5, -1.6], 74], [28.0, [0.3, 1.45, 2.0], [0.1, 1.55, -1.6], 74], [29.9, [0.9, 1.35, 2.2], [0.2, 1.45, -1.6], 76]],
    body: <><Bedroom wall={<GridLive p={[-0.05, 1.95, -1.93]} />} />{D([S6_H])}</> },
  { t0: 29.9, t1: 35.9, focus: [0.3, 1.1, -0.6], bg: "#dfe6ef",
    cam: [[29.9, [0.3, 1.7, 3.0], [0.2, 1.4, -1.0], 78], [32.7, [0.5, 1.4, 2.4], [0.3, 1.45, -1.0], 76], [35.9, [-0.2, 1.35, 2.15], [0.3, 1.4, -1.0], 74]],
    body: <><Store /><Money /><Rain from={32.7} />{D([S7_A, S7_H, S7_B])}</> },
  { t0: 35.9, t1: 38.7, focus: [0.4, 1.2, -0.5], bg: "#dfe6ef",
    cam: [[35.9, [-1.2, 1.3, 1.6], [0.6, 1.3, -0.9], 72], [38.7, [-0.6, 1.3, 1.4], [0.6, 1.35, -0.9], 70]],
    body: <><Store /><Money /><Rain from={32.7} />{D([S8_H, S8_B])}</> },
  { t0: 38.7, t1: 45.5, focus: [0.3, 1.1, -0.6], blur: 1.2,
    cam: [[38.7, [-1.0, 1.85, 3.0], [0.2, 1.2, -1.2], 78], [41.6, [0.2, 1.8, 2.8], [0.3, 1.2, -1.2], 78], [45.5, [1.1, 1.75, 2.8], [0.3, 1.2, -1.2], 78]],
    body: <><Pizzeria /><ChefHat p={[0.3, 1.36, -1.75]} />{D([S9_CHEF, ...S9])}</> },
  { t0: 45.5, t1: 49.7, focus: [0.0, 1.2, -1.0], light: "night", bg: NIGHT,
    cam: [[45.5, [-0.6, 1.4, 2.5], [0.2, 1.2, -1.3], 76], [49.7, [0.4, 1.33, 2.05], [0.2, 1.3, -1.3], 74]],
    body: <><Studio /><Stack />{D([S10_P])}</> },
  { t0: 49.7, t1: 58.1, focus: [0.3, 1.1, -1.2], light: "night", bg: NIGHT,
    cam: [[49.7, [-0.5, 1.25, 2.1], [0.0, 1.0, -1.3], 72], [53.0, [0.2, 1.3, 2.3], [0.3, 1.2, -1.3], 74], [56.0, [0.6, 1.5, 2.6], [0.4, 1.35, -1.3], 76], [58.1, [0.2, 1.45, 2.4], [0.3, 1.3, -1.3], 76]],
    body: <><Studio chart /><Chart />{D([S11_P])}</> },
  { t0: 58.1, t1: 63.0, focus: [0.6, 1.3, -1.2],
    cam: [[58.1, [1.1, 1.5, 2.5], [0.2, 1.45, -1.6], 76], [60.5, [0.5, 1.42, 2.1], [0.1, 1.5, -1.6], 72], [63.0, [0.2, 1.4, 1.8], [0.1, 1.5, -1.6], 68]],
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
const OV = 0.35;   // наплыв между шотами, с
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
