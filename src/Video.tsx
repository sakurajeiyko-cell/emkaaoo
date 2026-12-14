// РОЛИК «Why you can't put your phone down at night»: 9 шотов по таймингам английского голоса (секунды голоса).
// Голос и музыка сводятся в .github/workflows/render.yml — здесь только картинка и субтитры.
import React from "react";
import * as THREE from "three";
import { AbsoluteFill, Sequence, interpolate, spring, staticFile, useCurrentFrame } from "remotion";
import { loadFont } from "@remotion/fonts";
import plan from "./plan.json";
import { FPS, VFPS, Scene3D, Room, Box, Sign, Shelf, Plant, Desk, Chair, Monitor, Clock, Doodle, Actor, CamKey,
  pointKeys, bonkAt, useSec, HIP, HEAD_Z, REST_F, REST_B, LightPreset, canvasTex } from "./kit";

const fontFamily = "Montserrat";
loadFont({ family: fontFamily, url: staticFile("fonts/montserrat-latin-900-normal.woff2"), weight: "900" });
type V3 = [number, number, number];
type K3 = [number, number, number];
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const NIGHT = "#0e1633";

// ===================================================================== общий реквизит
const Cyl: React.FC<{ p: V3; r: number; h: number; c: string; rough?: number; rot?: V3 }> = ({ p, r, h, c, rough = 0.6, rot = [0, 0, 0] }) => (
  <mesh position={p} rotation={rot} castShadow receiveShadow><cylinderGeometry args={[r, r, h, 24]} />
    <meshStandardMaterial color={c} roughness={rough} /></mesh>);
const Ball: React.FC<{ p: V3; r: number; c: string }> = ({ p, r, c }) => (
  <mesh position={p} castShadow><sphereGeometry args={[r, 16, 12]} /><meshStandardMaterial color={c} roughness={0.5} /></mesh>);
const Rug: React.FC<{ p: V3; s: [number, number]; c: string }> = ({ p, s, c }) => <Box p={p} s={[s[0], 0.01, s[1]]} c={c} line={false} />;
// появление с «бонком»
const Pop: React.FC<{ at: number; amt?: number; until?: number; p?: V3; children: React.ReactNode }> = ({ at, amt = 0.5, until = 1e9, p = [0, 0, 0], children }) => {
  const s = useSec();
  const k = s >= at && s < until ? bonkAt(s, at, amt) : 0.0001;
  return <group position={p} scale={[k, k, k]}>{children}</group>;
};
// табличка, текст которой меняется по времени (каждая смена — «бонк»)
const Flip: React.FC<{ p: V3; w: number; h: number; keys: [number, string, string, string][]; sz?: number; frame?: string; glow?: number }> = ({ p, w, h, keys, sz, frame = "#1d1f23", glow = 0.45 }) => {
  const s = useSec();
  let cur = keys[0], tc = -1;
  for (const k of keys) if (s >= k[0]) { cur = k; tc = k[0]; }
  if (s < keys[0][0]) return null;
  const b = bonkAt(s, tc, 0.35);
  return (<group position={p} scale={[b, b, 1]}>
    <Box p={[0, 0, -0.02]} s={[w + 0.06, h + 0.06, 0.02]} c={frame} />
    <Sign p={[0, 0, 0]} w={w} h={h} text={cur[1]} bg={cur[2]} fg={cur[3]} glow={glow} sz={sz} />
  </group>);
};
const up = (t0: number, t1: number, side: "f" | "b", x = 0.4, z = HEAD_Z + 0.3): K3[] => {
  const rest = side === "f" ? REST_F : REST_B, sx = side === "f" ? -x : x;
  return [[t0 - 0.2, ...rest], [t0, sx, z], [t1, sx, z], [t1 + 0.25, ...rest]];
};
// руки держат телефон у груди
const HOLD_F: [number, number] = [-0.09, HIP + 0.26], HOLD_B: [number, number] = [0.09, HIP + 0.26];
const D = (as: Actor[]) => as.map((a, i) => <Doodle key={i} a={a} />);
const Bubble: React.FC<{ p: V3; text: string; w?: number; h?: number; sz?: number; bg?: string; fg?: string }> = ({ p, text, w = 0.9, h = 0.24, sz = 46, bg = "#7cc243", fg = "#ffffff" }) => (
  <group position={p}>
    <Box p={[0, 0, -0.02]} s={[w + 0.05, h + 0.05, 0.02]} c="#1d1f23" />
    <Sign p={[0, 0, 0]} w={w} h={h} text={text} bg={bg} fg={fg} glow={0.6} sz={sz} />
    <Box p={[-w / 2 + 0.1, -h / 2 - 0.04, -0.01]} s={[0.07, 0.07, 0.02]} c={bg} rot={[0, 0, 0.8]} line={false} />
  </group>);
const Frame: React.FC<{ p: V3; w: number; h: number; bg: string; fg: string; text: string; sz?: number }> = ({ p, w, h, bg, fg, text, sz }) => (
  <group position={p}><Box p={[0, 0, -0.015]} s={[w + 0.05, h + 0.05, 0.02]} c="#1d1f23" /><Sign p={[0, 0, 0]} w={w} h={h} text={text} bg={bg} fg={fg} glow={0.25} sz={sz} /></group>);
const PhoneProp: React.FC<{ p: V3; rot?: V3; scale?: number; glow?: string }> = ({ p, rot = [0, 0, 0], scale = 1, glow = "#8fd3ff" }) => (
  <group position={p} rotation={rot} scale={[scale, scale, scale]}>
    <Box p={[0, 0, 0]} s={[0.08, 0.15, 0.012]} c="#1d1f23" r={0.3} />
    <mesh position={[0, 0, 0.007]}><planeGeometry args={[0.068, 0.13]} /><meshBasicMaterial color={new THREE.Color(glow).multiplyScalar(1.5)} toneMapped={false} /></mesh>
  </group>);
const Book: React.FC<{ p: V3; c: string; s?: V3; rot?: V3 }> = ({ p, c, s = [0.2, 0.04, 0.27], rot = [0, 0, 0] }) => <Box p={p} s={s} c={c} rot={rot} />;
const BookStack: React.FC<{ p: V3; n?: number; rot?: number }> = ({ p, n = 4, rot = 0 }) => {
  const cs = ["#d64545", "#2f6fd6", "#f2c230", "#3f8a4b", "#8e6bd6", "#e46b2b"];
  return <group position={p} rotation={[0, rot, 0]}>{Array.from({ length: n }, (_, i) =>
    <Book key={i} p={[((i * 37) % 5 - 2) * 0.008, 0.02 + i * 0.042, 0]} c={cs[(i * 2 + n) % 6]} s={[0.2 - (i % 3) * 0.02, 0.04, 0.27 - (i % 2) * 0.03]} rot={[0, (i % 3 - 1) * 0.15, 0]} />)}</group>;
};
const Can: React.FC<{ p: V3; c?: string; down?: boolean }> = ({ p, c = "#2fe0c8", down = false }) => (
  <group position={p} rotation={down ? [Math.PI / 2, 0, 0.6] : [0, 0, 0]}>
    <Cyl p={[0, 0.06, 0]} r={0.032} h={0.12} c={c} rough={0.3} />
    <Cyl p={[0, 0.06, 0]} r={0.033} h={0.03} c="#1d1f23" />
    <Cyl p={[0, 0.122, 0]} r={0.028} h={0.005} c="#c9ccd1" />
  </group>);
const Mug: React.FC<{ p: V3; c: string }> = ({ p, c }) => (
  <group position={p}><Cyl p={[0, 0.045, 0]} r={0.035} h={0.09} c={c} /><mesh position={[0.04, 0.045, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.022, 0.007, 6, 12]} /><meshStandardMaterial color={c} /></mesh></group>);
const WallShelf: React.FC<{ p: V3; w?: number; children?: React.ReactNode }> = ({ p, w = 0.9, children }) => (
  <group position={p}><Box p={[0, 0, 0]} s={[w, 0.03, 0.22]} c="#b8784a" />
    {[-1, 1].map((k) => <Box key={k} p={[k * (w / 2 - 0.08), -0.05, -0.06]} s={[0.03, 0.08, 0.08]} c="#1d1f23" line={false} />)}{children}</group>);
const StringLights: React.FC<{ y: number; z: number; x0: number; x1: number }> = ({ y, z, x0, x1 }) => {
  const s = useSec(); const n = 16; const cs = ["#ffd23f", "#ff5fa2", "#2fe0c8", "#7cc243"];
  return <>{Array.from({ length: n }, (_, i) => { const t = i / (n - 1); const x = x0 + (x1 - x0) * t; const yy = y - Math.sin(t * Math.PI * 3) ** 2 * 0.08;
    const k = 1.3 + 0.6 * Math.sin(s * 3 + i);
    return <mesh key={i} position={[x, yy, z]}><sphereGeometry args={[0.022, 8, 6]} /><meshBasicMaterial color={new THREE.Color(cs[i % 4]).multiplyScalar(k)} toneMapped={false} /></mesh>; })}</>;
};
const AlarmClock: React.FC<{ p: V3; scale?: number }> = ({ p, scale = 1 }) => (
  <group position={p} scale={[scale, scale, scale]}>
    <Cyl p={[0, 0.07, 0]} r={0.06} h={0.04} c="#d64545" rot={[Math.PI / 2, 0, 0]} />
    <Cyl p={[0, 0.07, 0.021]} r={0.048} h={0.004} c="#f6f3ea" rot={[Math.PI / 2, 0, 0]} />
    <Box p={[0, 0.085, 0.025]} s={[0.006, 0.035, 0.002]} c="#1d1f23" line={false} />
    <Box p={[0, 0.058, 0.025]} s={[0.006, 0.03, 0.002]} c="#1d1f23" line={false} />
    {[-1, 1].map((k) => <Ball key={k} p={[k * 0.04, 0.13, 0]} r={0.02} c="#c9ccd1" />)}
  </group>);
const Laptop: React.FC<{ p: V3; rotY?: number }> = ({ p, rotY = 0 }) => {
  const tex = React.useMemo(() => canvasTex(256, 160, (g) => {
    g.fillStyle = "#14123a"; g.fillRect(0, 0, 256, 160);
    const cs = ["#ff5fa2", "#2fe0c8", "#f2c230", "#8e6bd6", "#e46b2b", "#7cc243"];
    for (let i = 0; i < 6; i++) { g.fillStyle = cs[i]; g.fillRect(16 + (i % 3) * 78, 30 + Math.floor(i / 3) * 62, 68, 52); }
  }), []);
  return (<group position={p} rotation={[0, rotY, 0]}>
    <Box p={[0, 0.01, 0]} s={[0.38, 0.02, 0.26]} c="#9aa3ad" metal={0.5} r={0.3} />
    <group position={[0, 0.02, -0.13]} rotation={[-0.3, 0, 0]}>
      <Box p={[0, 0.13, 0]} s={[0.38, 0.26, 0.015]} c="#9aa3ad" metal={0.5} r={0.3} />
      <mesh position={[0, 0.13, 0.009]}><planeGeometry args={[0.34, 0.22]} /><meshBasicMaterial map={tex} toneMapped={false} /></mesh>
    </group>
  </group>);
};

// ===================================================================== лента: картинки в телефоне (рисуем на Canvas)
const drawRaccoon = (g: CanvasRenderingContext2D, cx: number, cy: number, k: number) => {
  const L = (w: number) => { g.lineWidth = w * k; g.strokeStyle = "#1d1f23"; };
  // хвост в полоску
  g.save(); g.translate(cx + 120 * k, cy + 60 * k); g.rotate(-0.6);
  for (let i = 0; i < 5; i++) { g.fillStyle = i % 2 ? "#3a3a42" : "#9a9aa6"; g.beginPath(); g.ellipse(0, -i * 34 * k, 30 * k, 22 * k, 0, 0, Math.PI * 2); g.fill(); }
  g.restore();
  // тело
  g.fillStyle = "#8e8e9a"; g.beginPath(); g.ellipse(cx, cy + 70 * k, 95 * k, 80 * k, 0, 0, Math.PI * 2); g.fill(); L(7); g.stroke();
  // уши
  for (const s of [-1, 1]) { g.fillStyle = "#6f6f7a"; g.beginPath(); g.moveTo(cx + s * 50 * k, cy - 70 * k); g.lineTo(cx + s * 95 * k, cy - 135 * k); g.lineTo(cx + s * 105 * k, cy - 55 * k); g.closePath(); g.fill(); L(7); g.stroke(); }
  // голова
  g.fillStyle = "#b4b4be"; g.beginPath(); g.ellipse(cx, cy - 30 * k, 115 * k, 90 * k, 0, 0, Math.PI * 2); g.fill(); L(8); g.stroke();
  // маска
  g.fillStyle = "#2a2a30"; g.beginPath(); g.ellipse(cx, cy - 35 * k, 100 * k, 32 * k, 0, 0, Math.PI * 2); g.fill();
  for (const s of [-1, 1]) {
    g.fillStyle = "#fff"; g.beginPath(); g.arc(cx + s * 42 * k, cy - 37 * k, 20 * k, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#1d1f23"; g.beginPath(); g.arc(cx + s * 42 * k + 6 * k, cy - 35 * k, 9 * k, 0, Math.PI * 2); g.fill();
  }
  g.fillStyle = "#f6f3ea"; g.beginPath(); g.ellipse(cx, cy + 15 * k, 45 * k, 30 * k, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = "#1d1f23"; g.beginPath(); g.ellipse(cx, cy + 2 * k, 14 * k, 10 * k, 0, 0, Math.PI * 2); g.fill();
  L(5); g.beginPath(); g.arc(cx, cy + 18 * k, 14 * k, 0.2, Math.PI - 0.2); g.stroke();
  // буррито в лапах
  g.save(); g.translate(cx - 20 * k, cy + 95 * k); g.rotate(-0.35);
  g.fillStyle = "#f2d29a"; g.beginPath(); g.roundRect(-90 * k, -32 * k, 180 * k, 64 * k, 32 * k); g.fill(); L(6); g.stroke();
  g.fillStyle = "#7cc243"; g.fillRect(-92 * k, -14 * k, 22 * k, 28 * k); g.fillStyle = "#d64545"; g.fillRect(-92 * k, -4 * k, 18 * k, 10 * k);
  g.strokeStyle = "#d9a65a"; g.lineWidth = 4 * k; for (const x of [-40, 0, 40]) { g.beginPath(); g.moveTo(x * k, -28 * k); g.lineTo(x * k + 14 * k, 28 * k); g.stroke(); }
  g.restore();
  for (const s of [-1, 1]) { g.fillStyle = "#2a2a30"; g.beginPath(); g.arc(cx + s * 70 * k - 20 * k, cy + 95 * k, 20 * k, 0, Math.PI * 2); g.fill(); }
};
const drawSink = (g: CanvasRenderingContext2D, cx: number, cy: number) => {
  g.fillStyle = "#c9ccd1"; g.beginPath(); g.roundRect(cx - 170, cy - 20, 340, 130, 30); g.fill(); g.lineWidth = 8; g.strokeStyle = "#1d1f23"; g.stroke();
  g.fillStyle = "#8d939b"; g.fillRect(cx - 15, cy - 120, 30, 100); g.fillRect(cx - 15, cy - 120, 110, 28); g.strokeRect(cx - 15, cy - 120, 110, 28);
  g.fillStyle = "#3d7bd6"; for (let i = 0; i < 4; i++) { g.beginPath(); g.ellipse(cx + 80, cy - 70 + i * 26, 8, 12, 0, 0, Math.PI * 2); g.fill(); }
  // гаечный ключ
  g.save(); g.translate(cx - 120, cy - 90); g.rotate(0.7); g.fillStyle = "#e46b2b"; g.fillRect(-12, -70, 24, 140); g.beginPath(); g.arc(0, -78, 30, 0, Math.PI * 2); g.fill(); g.restore();
};
const card = (g: CanvasRenderingContext2D, y: number, h: number, bg: string, title: string, draw: (cy: number) => void) => {
  g.fillStyle = bg; g.beginPath(); g.roundRect(26, y, 460, h, 26); g.fill();
  draw(y + h * 0.48);
  g.fillStyle = "rgba(0,0,0,0.55)"; g.fillRect(26, y + h - 92, 460, 92);
  g.fillStyle = "#ffffff"; g.font = "900 44px Arial Black, Arial, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(title, 256, y + h - 46);
  // сердечко + счётчик справа
  g.fillStyle = "#ff5fa2"; g.beginPath(); g.arc(440, y + 40, 16, 0, Math.PI * 2); g.fill();
};
type Feed = "raccoon" | "part2" | "sink" | "scroll" | "dawn";
const FEED_TEX: Record<string, THREE.Texture> = {};
const feedTex = (mode: Feed) => {
  if (FEED_TEX[mode]) return FEED_TEX[mode];
  const H = mode === "scroll" ? 2048 : 900;
  const t = canvasTex(512, H, (g) => {
    g.fillStyle = "#0b0f22"; g.fillRect(0, 0, 512, H);
    if (mode === "raccoon" || mode === "dawn") card(g, 40, 820, "#ffd23f", mode === "dawn" ? "RACCOON PART 47" : "RACCOON vs BURRITO", (cy) => drawRaccoon(g, 256, cy - 40, 1.25));
    if (mode === "part2") card(g, 40, 820, "#7cc243", "RACCOON PART 2", (cy) => drawRaccoon(g, 256, cy - 40, 1.25));
    if (mode === "sink") card(g, 40, 820, "#8fd3ff", "FIXING A SINK (4K)", (cy) => drawSink(g, 256, cy));
    if (mode === "scroll") {
      const list: [string, string, (cy: number) => void][] = [
        ["#ffd23f", "RACCOON vs BURRITO", (cy) => drawRaccoon(g, 256, cy - 30, 0.75)],
        ["#8fd3ff", "FIXING A SINK", (cy) => drawSink(g, 256, cy)],
        ["#ff8fe0", "CAT ON A ROOMBA", (cy) => { g.fillStyle = "#2a2d33"; g.beginPath(); g.ellipse(256, cy + 60, 150, 40, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = "#e46b2b"; g.beginPath(); g.ellipse(256, cy - 10, 90, 70, 0, 0, Math.PI * 2); g.fill(); }],
        ["#7cc243", "RACCOON PART 2", (cy) => drawRaccoon(g, 256, cy - 30, 0.75)],
      ];
      list.forEach(([bg, title, f], i) => card(g, 20 + i * 512, 480, bg, title, f));
    }
  });
  if (mode === "scroll") { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1, 0.45); }
  FEED_TEX[mode] = t; return t;
};
// огромный «телефон» с лентой. keys: [секунда, режим]; scroll — лента едет вверх без конца
const FeedPhone: React.FC<{ p: V3; keys: [number, Feed][]; scale?: number; rotY?: number }> = ({ p, keys, scale = 1, rotY = 0 }) => {
  const s = useSec();
  let cur = keys[0][1], tc = -1;
  for (const [t, m] of keys) if (s >= t) { cur = m; tc = t; }
  const tex = feedTex(cur);
  if (cur === "scroll") tex.offset.y = (-s * 0.32) % 1;
  const b = tc > 0 ? bonkAt(s, tc, 0.12) : 1;
  return (<group position={p} rotation={[0, rotY, 0]} scale={[scale * b, scale * b, scale]}>
    <Box p={[0, 0, -0.03]} s={[0.66, 1.2, 0.05]} c="#1d1f23" r={0.3} />
    <Box p={[0, 0.56, 0.0]} s={[0.14, 0.03, 0.01]} c="#000000" line={false} />
    <mesh position={[0, -0.02, 0.0]}><planeGeometry args={[0.58, 1.02]} /><meshBasicMaterial map={tex} toneMapped={false} /></mesh>
    <pointLight position={[0, 0, 0.4]} intensity={1.2} decay={1.6} color="#9ccfff" />
  </group>);
};

// ===================================================================== локации
// ---------- спальня (ночь): кровать у задней стены, тумбочки, окно слева
const Bed: React.FC<{ p: V3 }> = ({ p }) => (
  <group position={p}>
    <Box p={[0, 0.2, -0.95]} s={[1.6, 0.3, 2.0]} c="#7a4a2c" />
    <Box p={[0, 0.7, -1.93]} s={[1.7, 1.1, 0.1]} c="#7a4a2c" />
    <Box p={[0, 1.18, -1.9]} s={[1.6, 0.14, 0.12]} c="#8e5a36" />
    <Box p={[0, 0.42, -0.95]} s={[1.52, 0.16, 1.92]} c="#f6f3ea" />
    {[-0.38, 0.38].map((x, i) => <Box key={x} p={[x, 0.6, -1.72]} s={[0.6, 0.22, 0.3]} c={i ? "#ffd23f" : "#8fd3ff"} rot={[0.35, 0, 0]} />)}
    {/* одеяло: закрывает ноги героя */}
    <Box p={[0, 0.62, -0.68]} s={[1.58, 0.26, 1.36]} c="#5b6fd6" r={0.85} />
    <Box p={[0, 0.76, -1.3]} s={[1.58, 0.06, 0.16]} c="#f6f3ea" />
    {[-0.5, 0, 0.5].map((x) => <Box key={x} p={[x, 0.755, -0.6]} s={[0.36, 0.005, 0.9]} c="#7f90ea" line={false} />)}
  </group>);
const Nightstand: React.FC<{ p: V3; children?: React.ReactNode }> = ({ p, children }) => (
  <group position={p}>
    <Box p={[0, 0.27, 0]} s={[0.5, 0.54, 0.42]} c="#b8784a" />
    <Box p={[0, 0.36, 0.215]} s={[0.4, 0.14, 0.01]} c="#8e5a36" />
    <Box p={[0, 0.36, 0.23]} s={[0.08, 0.025, 0.02]} c="#c9ccd1" line={false} />
    <group position={[0, 0.54, 0]}>{children}</group>
  </group>);
const BedLamp: React.FC<{ p: V3 }> = ({ p }) => (
  <group position={p}>
    <Cyl p={[0, 0.12, 0]} r={0.05} h={0.24} c="#2f9e9a" />
    <mesh position={[0, 0.32, 0]} castShadow><cylinderGeometry args={[0.08, 0.13, 0.16, 20, 1, true]} /><meshStandardMaterial color="#f6e3b0" side={THREE.DoubleSide} emissive="#ffd27a" emissiveIntensity={0.7} /></mesh>
    <pointLight position={[0, 0.3, 0.1]} intensity={1.4} decay={1.6} color="#ffcf88" />
  </group>);
const Slipper: React.FC<{ p: V3; rot?: number }> = ({ p, rot = 0 }) => (
  <group position={p} rotation={[0, rot, 0]}><Box p={[0, 0.03, 0]} s={[0.1, 0.06, 0.24]} c="#ff8fe0" /><Box p={[0, 0.065, -0.04]} s={[0.1, 0.02, 0.1]} c="#f6f3ea" line={false} /></group>);
const Basket: React.FC<{ p: V3 }> = ({ p }) => (
  <group position={p}>
    <Cyl p={[0, 0.18, 0]} r={0.2} h={0.36} c="#c9a36b" />
    <Box p={[0.02, 0.38, 0.02]} s={[0.26, 0.08, 0.22]} c="#2f6fd6" rot={[0.2, 0.4, 0.1]} />
    <Box p={[-0.06, 0.4, -0.05]} s={[0.2, 0.06, 0.18]} c="#ff5fa2" rot={[-0.2, -0.3, 0.2]} />
  </group>);

const Bedroom: React.FC<{ sky?: string; clock?: [number, string][]; wall?: React.ReactNode }> = ({ sky = "#0b1230", clock = [[0, "1:00 AM"]], wall }) => (<>
  <Room wall="#4a5c8f" floor="#8a5f3e" wain="#33446e" ceil="#cfc6b4" sky={sky} />
  <pointLight position={[-1.6, 1.3, -1.2]} intensity={2.4} decay={1.4} color="#8fb8ff" />
  <Rug p={[0.3, 0.006, -0.2]} s={[2.6, 1.6]} c="#8e6bd6" /><Rug p={[0.3, 0.008, -0.2]} s={[2.0, 1.1]} c="#f6f3ea" />
  <Bed p={[0.3, 0, 0]} />
  <Nightstand p={[-0.85, 0, -1.7]}>
    <BedLamp p={[-0.1, 0, -0.05]} />
    <AlarmClock p={[0.13, 0, 0.05]} />
  </Nightstand>
  <Nightstand p={[1.45, 0, -1.7]}>
    <BookStack p={[-0.05, 0, 0]} n={3} rot={0.4} />
    <Mug p={[0.15, 0.13, 0.06]} c="#ff5fa2" />
  </Nightstand>
  {/* цифровые часы над кроватью */}
  <Flip p={[0.3, 2.25, -1.96]} w={0.9} h={0.3} sz={100} glow={0.9} keys={clock.map(([t, s]) => [t, s, "#0d0b1a", "#2fe0c8"])} />
  <Frame p={[-0.75, 1.7, -1.97]} w={0.4} h={0.5} bg="#ff5fa2" fg="#ffffff" text="♥" sz={200} />
  <Frame p={[1.4, 1.65, -1.97]} w={0.5} h={0.36} bg="#3f8a4b" fg="#ffd23f" text="ZZZ" sz={110} />
  <StringLights y={2.75} z={-1.93} x0={-2.8} x1={2.8} />
  {/* правый угол: шкаф-полка, корзина, растение */}
  <Shelf p={[2.75, 0, -0.6]} rotY={-Math.PI / 2} w={0.9} h={1.5} />
  <Basket p={[2.4, 0, -1.6]} />
  <Plant p={[-2.6, 0, -1.6]} h={0.8} />
  {/* левый угол: стол с ноутбуком */}
  <Desk p={[-2.1, 0, -1.55]} w={1.1} />
  <Laptop p={[-2.1, 0.775, -1.55]} rotY={0.3} />
  <Can p={[-1.75, 0.775, -1.4]} c="#2fe0c8" /><Can p={[-1.68, 0.775, -1.6]} c="#7cc243" />
  <WallShelf p={[-2.1, 1.55, -1.88]} w={0.9}><BookStack p={[-0.25, 0.015, 0]} n={3} /><Plant p={[0.28, 0.015, 0]} h={0.25} /></WallShelf>
  <Slipper p={[-0.35, 0, 0.2]} rot={0.3} /><Slipper p={[-0.15, 0, 0.25]} rot={-0.2} />
  <Can p={[1.1, 0, 0.35]} c="#ff5fa2" down />
  {wall}
</>);

// ---------- офис (день)
const Office: React.FC<{ wall?: React.ReactNode }> = ({ wall }) => (<>
  <Room wall="#94baf0" floor="#5a6d7a" wain="#5f8fd6" ceil="#e9e2cf" sky="#cfeaff" />
  <pointLight position={[0.2, 2.2, 0.8]} intensity={2.6} decay={1.2} color="#fff2dc" />
  <Desk p={[-0.6, 0, -1.3]} w={1.4} />
  <Monitor p={[-0.75, 0.775, -1.45]} screen="#3d7bd6" />
  <Box p={[-0.75, 0.785, -1.18]} s={[0.4, 0.02, 0.13]} c="#2a2d33" />
  <Mug p={[-0.15, 0.775, -1.25]} c="#f2c230" />
  <BookStack p={[-1.15, 0.775, -1.35]} n={3} rot={0.3} />
  <Desk p={[1.9, 0, -1.5]} w={1.2} />
  <Monitor p={[1.9, 0.775, -1.65]} screen="#7cc243" />
  <Chair p={[1.9, 0, -0.9]} rotY={Math.PI} c="#d64545" />
  <Shelf p={[-2.75, 0, -0.5]} rotY={Math.PI / 2} w={0.9} h={1.6} />
  <Plant p={[2.65, 0, -0.5]} h={0.9} /><Plant p={[-2.55, 0, -1.65]} h={0.7} />
  {/* кулер */}
  <group position={[0.75, 0, -1.75]}>
    <Box p={[0, 0.45, 0]} s={[0.32, 0.9, 0.32]} c="#e8ecf0" />
    <Cyl p={[0, 1.08, 0]} r={0.13} h={0.36} c="#8fd3ff" rough={0.1} />
  </group>
  <Clock p={[-0.9, 2.35, -1.98]} hh={9} mm={0} />
  <Sign p={[2.0, 2.35, -1.97]} w={0.8} h={0.3} text="WORK HARD" bg="#20354f" fg="#ffd23f" glow={0.3} sz={80} />
  {[["#ffd23f", "!", -1.3, 1.25, 0.1], ["#ff8fe0", "$", -1.12, 1.32, -0.12], ["#7cc243", "?", -0.94, 1.22, 0.05]].map(([c, t, x, y, r], i) =>
    <group key={i} position={[x as number, y as number, -1.965]} rotation={[0, 0, r as number]}><Sign p={[0, 0, 0]} w={0.16} h={0.16} text={t as string} bg={c as string} fg="#1d1f23" glow={0.15} sz={150} /></group>)}
  {wall}
</>);

// ---------- кухня (вечер): раковина с горой посуды
const Plate: React.FC<{ p: V3; c?: string }> = ({ p, c = "#f6f3ea" }) => <Cyl p={p} r={0.11} h={0.018} c={c} />;
const Kitchen: React.FC<{ wall?: React.ReactNode }> = ({ wall }) => (<>
  <Room wall="#f0d9a8" floor="#3f6f8f" wain="#e6c27a" ceil="#efe6d2" sky="#ff9f6b" />
  <pointLight position={[0.2, 2.2, 0.8]} intensity={2.6} decay={1.2} color="#ffe2c0" />
  {/* столешница */}
  <Box p={[-0.9, 0.45, -1.65]} s={[3.2, 0.9, 0.65]} c="#3f8a4b" />
  <Box p={[-0.9, 0.92, -1.65]} s={[3.25, 0.05, 0.7]} c="#f6f3ea" />
  <Box p={[-0.6, 0.93, -1.65]} s={[0.6, 0.02, 0.45]} c="#9aa3ad" metal={0.6} line={false} />
  <Cyl p={[-0.6, 1.1, -1.88]} r={0.015} h={0.34} c="#9aa3ad" />
  <Box p={[-0.6, 1.26, -1.8]} s={[0.03, 0.03, 0.18]} c="#9aa3ad" line={false} />
  {/* холодильник справа */}
  <Box p={[1.5, 0.95, -1.6]} s={[0.8, 1.9, 0.7]} c="#e8ecf0" r={0.35} />
  <Box p={[1.18, 1.25, -1.24]} s={[0.04, 0.5, 0.04]} c="#9aa3ad" metal={0.6} />
  {[[1.35, 1.6, "#d64545"], [1.6, 1.5, "#ffd23f"], [1.45, 1.2, "#2f6fd6"]].map(([x, y, c], i) => <Box key={i} p={[x as number, y as number, -1.24]} s={[0.06, 0.06, 0.015]} c={c as string} line={false} />)}
  {/* верхние шкафы, плита, часы */}
  {[-2.1, -1.4, -0.7, 0.0].map((x) => <Box key={x} p={[x, 2.0, -1.8]} s={[0.66, 0.6, 0.35]} c="#f6f3ea" />)}
  {[-0.3, 0.1].map((x) => [-1.75, -1.5].map((z) => <Cyl key={x + "" + z} p={[-1.8 + x, 0.95, z]} r={0.08} h={0.01} c="#1d1f23" />))}
  <Cyl p={[0.15, 1.05, -1.75]} r={0.08} h={0.2} c="#d64545" />
  <Mug p={[0.35, 0.945, -1.5]} c="#2f6fd6" /><Mug p={[0.5, 0.945, -1.55]} c="#ff5fa2" />
  <Clock p={[0.65, 2.35, -1.98]} hh={8} mm={0} />
  <Sign p={[-2.3, 1.55, -1.97]} w={0.5} h={0.66} text="EAT" bg="#d64545" fg="#ffffff" glow={0.2} sz={140} />
  <Plant p={[-2.6, 0.945, -1.55]} h={0.35} />
  <Plant p={[2.6, 0, -1.5]} h={0.8} />
  <Rug p={[-0.4, 0.006, -0.5]} s={[1.8, 1.0]} c="#ffd23f" />
  {wall}
</>);
// гора посуды в раковине — растёт на ударных словах
const DishPile: React.FC<{ p: V3; at: number[] }> = ({ p, at }) => {
  const s = useSec();
  const cs = ["#f6f3ea", "#8fd3ff", "#ffd23f", "#f6f3ea", "#ff8fe0", "#f6f3ea", "#7cc243", "#f6f3ea"];
  return <group position={p}>{cs.map((c, i) => {
    const t = at[Math.min(at.length - 1, Math.floor(i / 2))] + (i % 2) * 0.15;
    const k = s >= t ? bonkAt(s, t, 0.5) : 0.0001;
    return <group key={i} position={[((i * 37) % 5 - 2) * 0.012, i * 0.03, 0]} rotation={[((i % 3) - 1) * 0.08, 0, 0]} scale={[k, k, k]}><Plate p={[0, 0, 0]} c={c} /></group>;
  })}</group>;
};

// ===================================================================== герои
const LOOK_H = { body: "#e46b2b", hair: "spiky" as const };
const LOOK_BOSS = { body: "#20354f", hair: "slick" as const, tie: "#d64545", lanyard: true };
const HERO_BED: V3 = [0.3, 0.32, -1.38];                         // сидит в кровати, ноги под одеялом
const phoneAt = (x: number): V3 => [x - 0.0, HERO_BED[1] + HIP + 0.26, HERO_BED[2] + 0.12];
const holdKeys = (t0: number): { handF: K3[]; handB: K3[] } => ({ handF: [[t0, ...HOLD_F]], handB: [[t0, ...HOLD_B]] });

type Shot = { t0: number; t1: number; cam: CamKey[]; focus: V3; light?: LightPreset; bg?: string; blur?: number; body: React.ReactNode };

// 1. хук: час ночи, енот крадёт буррито
const S1: Actor = { pos: HERO_BED, seed: 1, look: LOOK_H, ...holdKeys(0),
  expr: [[0, "blank"], [1.36, "nervous"], [2.3, "blank"], [3.08, "realize"], [3.6, "grin"], [4.0, "laugh"]] };
// 2. «одно видео»: 11:00 → 12:30
const S2: Actor = { pos: HERO_BED, seed: 1, look: LOOK_H, handB: [[4.5, ...HOLD_B]],
  handF: [[4.5, ...HOLD_F], [7.0, ...HOLD_F], [7.15, -0.3, HEAD_Z + 0.05], [7.9, -0.3, HEAD_Z + 0.05], [8.1, ...HOLD_F]] as K3[],
  expr: [[4.5, "smug"], [6.48, "proud"], [7.12, "grin"], [8.4, "smug"], [9.1, "laugh"], [9.96, "blank"], [10.6, "realize"], [11.28, "blank"]], talk: [[7.12, 7.9]] };
// 3. глаза горят, будильник на семь
const S3: Actor = { pos: HERO_BED, seed: 1, look: LOOK_H, handB: [[11.8, ...HOLD_B]],
  handF: [[11.8, ...HOLD_F], [12.3, ...HOLD_F], [12.45, -0.3, HEAD_Z + 0.02], [13.3, -0.3, HEAD_Z + 0.02], [13.5, ...HOLD_F]] as K3[],
  expr: [[11.8, "blank"], [12.4, "stern"], [13.4, "nervous"], [14.36, "shock"], [15.2, "realize"], [16.0, "nervous"]] };
// 4. офис: босс, почта
const S4: Actor = { pos: [-0.45, 0, -0.6], seed: 1, look: LOOK_H,
  expr: [[16.4, "neutral"], [17.4, "blank"], [18.1, "nervous"], [18.9, "stern"], [19.34, "shock"], [20.1, "nervous"], [20.58, "realize"], [21.3, "blank"]] };
const S4_BOSS: Actor = { pos: [0.45, 0, -0.5], seed: 3, look: LOOK_BOSS,
  expr: [[16.4, "stern"], [18.1, "stern"], [19.0, "smug"], [20.0, "stern"], [21.0, "smug"]],
  handF: pointKeys(18.2, -0.9, 0.4, 1.6, "f"), talk: [[18.1, 19.2]] };
// 5. кухня: посуда, каждый час чужой
const S5: Actor = { pos: [0.3, 0, -0.95], seed: 1, look: LOOK_H,
  handF: [[21.5, -0.2, HIP + 0.3]], handB: [[21.5, 0.2, HIP + 0.3]],
  expr: [[21.5, "blank"], [22.18, "nervous"], [22.9, "stern"], [23.58, "blank"]] };
// 6. «Теперь это МОЁ время!»
const S6: Actor = { pos: HERO_BED, seed: 1, look: LOOK_H, ...holdKeys(24.0),
  expr: [[24.0, "blank"], [24.78, "realize"], [25.78, "smug"], [26.7, "proud"], [27.66, "grin"], [28.5, "smug"], [29.2, "laugh"]], talk: [[26.7, 28.0]] };
// 7. учёные назвали: revenge bedtime procrastination
const S7: Actor = { pos: HERO_BED, seed: 1, look: LOOK_H, handF: [[29.3, ...HOLD_F]],
  handB: [[29.3, ...HOLD_B], ...pointKeys(31.7, 0.9, 0.8, 1.6, "b")] as K3[],
  expr: [[29.3, "neutral"], [30.4, "realize"], [31.62, "shock"], [32.3, "realize"], [33.0, "grin"]] };
// 8. лента бесконечная
const S8: Actor = { pos: HERO_BED, seed: 1, look: LOOK_H, ...holdKeys(33.5),
  expr: [[33.5, "blank"], [34.76, "nervous"], [35.68, "shock"], [36.4, "blank"], [36.92, "nervous"], [38.3, "blank"], [39.48, "realize"]] };
// 9. финал: возвращаешь своё время, как енот
const S9: Actor = { pos: HERO_BED, seed: 1, look: LOOK_H, ...holdKeys(39.7),
  expr: [[39.7, "smug"], [40.56, "proud"], [41.48, "blank"], [42.2, "grin"], [43.28, "smug"], [44.0, "laugh"]] };

const N = { light: "night" as LightPreset, bg: NIGHT };
const T_END = 45.4;
const SHOTS: Shot[] = [
  { t0: 0.0, t1: 4.76, focus: [0.3, 1.2, -1.3], ...N,
    cam: [[0, [-0.3, 1.45, 1.9], [0.6, 1.15, -1.1], 70], [4.76, [-0.1, 1.42, 1.6], [0.6, 1.17, -1.1], 68]],
    body: <><Bedroom /><PhoneProp p={phoneAt(0.3)} />
      <FeedPhone p={[1.05, 1.45, -0.55]} keys={[[0, "raccoon"]]} rotY={-0.3} scale={0.9} />
      <Pop at={1.36} until={3.0} p={[-0.25, 1.85, -1.2]} amt={0.5}><Sign p={[0, 0, 0]} w={0.42} h={0.22} text="Zzz" bg="#20354f" fg="#ffffff" glow={0.9} sz={120} /></Pop>
      {D([S1])}</> },
  { t0: 4.76, t1: 12.08, focus: [0.3, 1.2, -1.3], ...N,
    cam: [[4.76, [1.3, 1.45, 1.9], [-0.05, 1.2, -1.1], 72], [12.08, [1.05, 1.42, 1.6], [-0.05, 1.2, -1.1], 70]],
    body: <><Bedroom clock={[[4.6, "11:00 PM"], [6.48, "11:00 PM"], [8.4, "11:40 PM"], [9.56, "12:30 AM"], [11.0, "12:55 AM"]]} wall={<>
      <Pop at={7.12} until={8.6} p={[0.85, 1.95, -1.2]} amt={0.5}><Bubble p={[0, 0, 0]} text="JUST ONE VIDEO" w={0.8} h={0.2} sz={40} /></Pop>
    </>} /><PhoneProp p={phoneAt(0.3)} />
      <FeedPhone p={[-0.45, 1.5, -0.55]} keys={[[4.5, "raccoon"], [8.8, "part2"], [9.96, "sink"]]} rotY={0.3} scale={0.9} />
      {D([S2])}</> },
  { t0: 12.08, t1: 16.66, focus: [0.3, 1.15, -1.3], ...N,
    cam: [[12.08, [-0.1, 1.4, 1.2], [0.25, 1.15, -1.3], 70], [16.66, [0.05, 1.38, 0.95], [0.25, 1.15, -1.3], 68]],
    body: <><Bedroom clock={[[11.8, "1:00 AM"]]} wall={<>
      <Pop at={12.6} until={14.2} p={[-0.2, 1.8, -1.2]} amt={0.5}><Sign p={[0, 0, 0]} w={0.5} h={0.22} text="O_O" bg="#d64545" fg="#ffffff" glow={0.9} sz={120} /></Pop>
      <Pop at={14.36} p={[-0.4, 1.0, -1.2]} amt={0.6}><Flip p={[0, 0, 0]} w={0.5} h={0.2} sz={110} glow={0.9} keys={[[14.36, "7:00", "#0d0b1a", "#ff5fa2"]]} /></Pop>
      <Pop at={15.2} p={[0.95, 1.75, -1.1]} amt={0.6}><Sign p={[0, 0, 0]} w={0.3} h={0.3} text="?" bg="#ffd23f" fg="#1d1f23" glow={0.8} sz={240} /></Pop>
    </>} /><PhoneProp p={phoneAt(0.3)} />
      {D([S3])}</> },
  { t0: 16.66, t1: 21.78, focus: [0.0, 1.2, -0.6], bg: "#cfeaff",
    cam: [[16.66, [0.35, 1.42, 2.1], [0.05, 1.3, -1.2], 74], [21.78, [0.15, 1.4, 1.8], [0.05, 1.3, -1.2], 72]],
    body: <><Office wall={<>
      <Box p={[0.45, 1.85, -1.97]} s={[1.3, 0.95, 0.03]} c="#f6f3ea" />
      <Sign p={[0.45, 2.22, -1.95]} w={1.2} h={0.18} text="YOUR DAY" bg="#20354f" fg="#ffffff" glow={0.4} sz={62} />
      <Pop at={18.1} p={[0.45, 1.98, -1.94]} amt={0.4}><Sign p={[0, 0, 0]} w={1.15} h={0.17} text="9:00  BOSS" bg="#d64545" fg="#ffffff" glow={0.5} sz={46} /></Pop>
      <Pop at={19.34} p={[0.45, 1.77, -1.94]} amt={0.4}><Sign p={[0, 0, 0]} w={1.15} h={0.17} text="10:00  EMAILS" bg="#2f6fd6" fg="#ffffff" glow={0.5} sz={46} /></Pop>
      <Pop at={20.58} p={[0.45, 1.56, -1.94]} amt={0.4}><Sign p={[0, 0, 0]} w={1.15} h={0.17} text="8:00  DISHES" bg="#3f8a4b" fg="#ffffff" glow={0.5} sz={46} /></Pop>
      <Pop at={19.34} p={[-0.75, 1.5, -1.3]} amt={0.6}><Flip p={[0, 0, 0]} w={0.5} h={0.2} glow={0.8} keys={[[19.34, "INBOX 99+", "#ffd23f", "#1d1f23"]]} sz={58} /></Pop>
    </>} />{D([S4, S4_BOSS])}</> },
  { t0: 21.78, t1: 24.26, focus: [0.2, 1.2, -1.0], bg: "#ffcf9f",
    cam: [[21.78, [0.35, 1.4, 1.9], [-0.15, 1.12, -1.3], 70], [24.26, [0.2, 1.38, 1.65], [-0.15, 1.12, -1.3], 68]],
    body: <><Kitchen wall={<>
      <DishPile p={[-0.6, 0.95, -1.65]} at={[21.78, 22.18, 22.62, 22.9]} />
      <Pop at={23.38} p={[-0.3, 1.95, -1.25]} amt={0.5}><Sign p={[0, 0, 0]} w={0.9} h={0.26} text="NOT YOURS" bg="#d64545" fg="#ffffff" glow={0.8} sz={66} /></Pop>
    </>} />{D([S5])}</> },
  { t0: 24.26, t1: 29.62, focus: [0.3, 1.2, -1.3], ...N,
    cam: [[24.26, [0.3, 1.45, 2.0], [0.3, 1.2, -1.3], 72], [29.62, [0.3, 1.42, 1.6], [0.3, 1.22, -1.3], 70]],
    body: <><Bedroom clock={[[24.0, "11:47 PM"]]} wall={<>
      <Pop at={26.7} until={29.3} p={[0.8, 1.78, -1.05]} amt={0.5}><Bubble p={[0, 0, 0]} text="NOW IT'S MY TIME!" w={0.95} h={0.22} sz={40} bg="#ff5fa2" /></Pop>
    </>} /><PhoneProp p={phoneAt(0.3)} />{D([S6])}</> },
  { t0: 29.62, t1: 33.8, focus: [0.5, 1.4, -1.3], ...N,
    cam: [[29.62, [0.05, 1.45, 1.9], [0.6, 1.45, -1.4], 72], [33.8, [0.15, 1.43, 1.6], [0.6, 1.47, -1.4], 70]],
    body: <><Bedroom clock={[[29.3, "12:10 AM"]]} wall={<>
      <Pop at={31.62} p={[1.0, 1.7, -1.55]} amt={0.4}>
        <Box p={[0, 0, -0.03]} s={[1.25, 0.66, 0.04]} c="#f6f3ea" />
        <Sign p={[0, 0.15, 0]} w={1.15} h={0.26} text="REVENGE BEDTIME" bg="#20354f" fg="#ffd23f" glow={0.6} sz={42} />
        <Sign p={[0, -0.15, 0]} w={1.15} h={0.26} text="PROCRASTINATION" bg="#d64545" fg="#ffffff" glow={0.6} sz={40} />
      </Pop>
    </>} /><PhoneProp p={phoneAt(0.3)} />{D([S7])}</> },
  { t0: 33.8, t1: 40.0, focus: [0.75, 1.4, -0.8], ...N,
    cam: [[33.8, [-0.2, 1.45, 1.95], [0.4, 1.35, -0.9], 74], [40.0, [-0.05, 1.43, 1.65], [0.4, 1.37, -0.9], 72]],
    body: <><Bedroom clock={[[33.5, "2:13 AM"], [36.92, "2:41 AM"], [38.32, "3:05 AM"]]} wall={<>
      <Pop at={35.68} p={[-0.12, 1.82, -1.0]} amt={0.5}><Sign p={[0, 0, 0]} w={0.6} h={0.16} text="NO LAST PAGE" bg="#ffd23f" fg="#1d1f23" glow={0.8} sz={50} /></Pop>
      <Pop at={36.92} p={[-0.12, 1.62, -1.0]} amt={0.5}><Sign p={[0, 0, 0]} w={0.6} h={0.16} text="NO END" bg="#8e6bd6" fg="#ffffff" glow={0.8} sz={66} /></Pop>
      <Pop at={39.48} p={[-0.12, 1.38, -1.0]} amt={0.6}><Sign p={[0, 0, 0]} w={0.4} h={0.26} text="STOP?" bg="#5a5f73" fg="#c9ccd1" glow={0.5} sz={90} /></Pop>
    </>} /><PhoneProp p={phoneAt(0.3)} />
      <FeedPhone p={[0.95, 1.45, -0.5]} keys={[[33.5, "scroll"]]} rotY={-0.25} />
      {D([S8])}</> },
  { t0: 40.0, t1: T_END, focus: [0.4, 1.25, -1.2], light: "night", bg: "#ffb27a",
    cam: [[40.0, [-0.3, 1.45, 1.95], [0.6, 1.2, -1.1], 70], [T_END, [-0.1, 1.42, 1.6], [0.6, 1.22, -1.1], 68]],
    body: <><Bedroom sky="#ffb27a" clock={[[39.7, "5:58 AM"]]} wall={<>
      <pointLight position={[-2.6, 1.6, 0.2]} intensity={3.0} decay={1.3} color="#ffb27a" />
    </>} /><PhoneProp p={phoneAt(0.3)} />
      <FeedPhone p={[1.05, 1.45, -0.55]} keys={[[39.7, "scroll"], [42.2, "dawn"]]} rotY={-0.3} scale={0.9} />
      {D([S9])}</> },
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
