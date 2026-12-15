// РОЛИК «Why you can't put your phone down at night»: 9 шотов, плавная камера, лента из 14 разных роликов.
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
const NIGHT = "#070b1c";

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

// ===================================================================== лента: 14 разных роликов (рисуем на Canvas)
const INK = "#1d1f23";
const drawRaccoon = (g: CanvasRenderingContext2D, cx: number, cy: number, k: number) => {
  const L = (w: number) => { g.lineWidth = w * k; g.strokeStyle = INK; };
  g.save(); g.translate(cx + 120 * k, cy + 60 * k); g.rotate(-0.6);
  for (let i = 0; i < 5; i++) { g.fillStyle = i % 2 ? "#3a3a42" : "#9a9aa6"; g.beginPath(); g.ellipse(0, -i * 34 * k, 30 * k, 22 * k, 0, 0, Math.PI * 2); g.fill(); }
  g.restore();
  g.fillStyle = "#8e8e9a"; g.beginPath(); g.ellipse(cx, cy + 70 * k, 95 * k, 80 * k, 0, 0, Math.PI * 2); g.fill(); L(7); g.stroke();
  for (const s of [-1, 1]) { g.fillStyle = "#6f6f7a"; g.beginPath(); g.moveTo(cx + s * 50 * k, cy - 70 * k); g.lineTo(cx + s * 95 * k, cy - 135 * k); g.lineTo(cx + s * 105 * k, cy - 55 * k); g.closePath(); g.fill(); L(7); g.stroke(); }
  g.fillStyle = "#b4b4be"; g.beginPath(); g.ellipse(cx, cy - 30 * k, 115 * k, 90 * k, 0, 0, Math.PI * 2); g.fill(); L(8); g.stroke();
  g.fillStyle = "#2a2a30"; g.beginPath(); g.ellipse(cx, cy - 35 * k, 100 * k, 32 * k, 0, 0, Math.PI * 2); g.fill();
  for (const s of [-1, 1]) {
    g.fillStyle = "#fff"; g.beginPath(); g.arc(cx + s * 42 * k, cy - 37 * k, 20 * k, 0, Math.PI * 2); g.fill();
    g.fillStyle = INK; g.beginPath(); g.arc(cx + s * 42 * k + 6 * k, cy - 35 * k, 9 * k, 0, Math.PI * 2); g.fill();
  }
  g.fillStyle = "#f6f3ea"; g.beginPath(); g.ellipse(cx, cy + 15 * k, 45 * k, 30 * k, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = INK; g.beginPath(); g.ellipse(cx, cy + 2 * k, 14 * k, 10 * k, 0, 0, Math.PI * 2); g.fill();
  L(5); g.beginPath(); g.arc(cx, cy + 18 * k, 14 * k, 0.2, Math.PI - 0.2); g.stroke();
  g.save(); g.translate(cx - 20 * k, cy + 95 * k); g.rotate(-0.35);
  g.fillStyle = "#f2d29a"; g.beginPath(); g.roundRect(-90 * k, -32 * k, 180 * k, 64 * k, 32 * k); g.fill(); L(6); g.stroke();
  g.fillStyle = "#7cc243"; g.fillRect(-92 * k, -14 * k, 22 * k, 28 * k); g.fillStyle = "#d64545"; g.fillRect(-92 * k, -4 * k, 18 * k, 10 * k);
  g.restore();
  for (const s of [-1, 1]) { g.fillStyle = "#2a2a30"; g.beginPath(); g.arc(cx + s * 70 * k - 20 * k, cy + 95 * k, 20 * k, 0, Math.PI * 2); g.fill(); }
};
const ell = (g: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number, c: string, stroke = 6) => {
  g.fillStyle = c; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); g.fill(); if (stroke) { g.lineWidth = stroke; g.strokeStyle = INK; g.stroke(); } };
const rr = (g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number, c: string, stroke = 6) => {
  g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); if (stroke) { g.lineWidth = stroke; g.strokeStyle = INK; g.stroke(); } };
const eyes = (g: CanvasRenderingContext2D, x: number, y: number, d: number, r = 12) => {
  for (const s of [-1, 1]) { ell(g, x + s * d, y, r, r * 1.1, "#fff", 4); ell(g, x + s * d + 3, y + 2, r * 0.5, r * 0.55, INK, 0); } };
const CARDS: Record<string, { bg: string; title: string; user: string; draw: (g: CanvasRenderingContext2D, cy: number) => void }> = {
  raccoon: { bg: "#ffd23f", title: "RACCOON vs BURRITO", user: "@trashpanda", draw: (g, cy) => drawRaccoon(g, 256, cy - 40, 1.2) },
  raccoon2: { bg: "#7cc243", title: "RACCOON PART 2", user: "@trashpanda", draw: (g, cy) => drawRaccoon(g, 256, cy - 40, 1.2) },
  raccoon47: { bg: "#ff9f6b", title: "RACCOON PART 47", user: "@trashpanda", draw: (g, cy) => drawRaccoon(g, 256, cy - 40, 1.2) },
  sink: { bg: "#8fd3ff", title: "FIXING A SINK (4K)", user: "@plumberdan", draw: (g, cy) => {
    rr(g, 86, cy - 20, 340, 130, 30, "#c9ccd1", 8); g.fillStyle = "#8d939b"; g.fillRect(241, cy - 120, 30, 100); rr(g, 241, cy - 120, 110, 28, 6, "#8d939b", 5);
    g.fillStyle = "#3d7bd6"; for (let i = 0; i < 4; i++) { g.beginPath(); g.ellipse(336, cy - 70 + i * 26, 8, 12, 0, 0, Math.PI * 2); g.fill(); }
    g.save(); g.translate(136, cy - 90); g.rotate(0.7); g.fillStyle = "#e46b2b"; g.fillRect(-12, -70, 24, 140); g.beginPath(); g.arc(0, -78, 30, 0, Math.PI * 2); g.fill(); g.restore(); } },
  cat: { bg: "#ff8fe0", title: "CAT ON A ROOMBA", user: "@roombacat", draw: (g, cy) => {
    ell(g, 256, cy + 110, 180, 48, "#2a2d33"); ell(g, 256, cy + 96, 150, 30, "#5a5f73", 0); ell(g, 330, cy + 100, 10, 10, "#7cc243", 0);
    ell(g, 256, cy + 20, 110, 80, "#e46b2b"); for (const s of [-1, 1]) { g.fillStyle = "#e46b2b"; g.beginPath(); g.moveTo(256 + s * 30, cy - 120); g.lineTo(256 + s * 85, cy - 175); g.lineTo(256 + s * 95, cy - 100); g.fill(); }
    ell(g, 256, cy - 95, 85, 65, "#f2a35a"); eyes(g, 256, cy - 100, 30); ell(g, 256, cy - 72, 8, 6, "#d66a6c", 0); } },
  dog: { bg: "#2fe0c8", title: "DOG LEARNS TO DANCE", user: "@goodboi", draw: (g, cy) => {
    ell(g, 256, cy + 70, 100, 85, "#b8784a"); ell(g, 256, cy - 60, 95, 80, "#d99a4e"); for (const s of [-1, 1]) ell(g, 256 + s * 95, cy - 40, 28, 60, "#7a4a2c");
    eyes(g, 256, cy - 75, 32); ell(g, 256, cy - 30, 22, 15, INK, 0); rr(g, 240, cy - 10, 32, 40, 14, "#ff5fa2", 4);
    g.fillStyle = INK; g.font = "900 70px Arial"; g.fillText("♪", 90, cy - 120); g.fillText("♫", 380, cy - 60); } },
  pasta: { bg: "#ffcf9f", title: "PASTA IN 60 SECONDS", user: "@chefnonna", draw: (g, cy) => {
    ell(g, 256, cy - 20, 170, 40, "#f6f3ea"); g.strokeStyle = "#f2c230"; g.lineWidth = 10;
    for (let i = 0; i < 9; i++) { g.beginPath(); for (let x = -140; x <= 140; x += 10) g.lineTo(256 + x, cy - 30 + Math.sin(x / 18 + i) * 14 + (i - 4) * 4); g.stroke(); }
    rr(g, 96, cy, 320, 150, 26, "#c9ccd1", 8); g.fillStyle = "#d64545"; g.beginPath(); g.arc(256, cy - 40, 24, 0, Math.PI * 2); g.fill();
    for (const x of [140, 220, 300]) { g.fillStyle = "rgba(255,255,255,0.7)"; g.beginPath(); g.arc(x, cy - 110 - (x % 40), 18, 0, Math.PI * 2); g.fill(); } } },
  ducks: { bg: "#8fd3ff", title: "DUCKS FOLLOW HIM HOME", user: "@quackdad", draw: (g, cy) => {
    for (let i = 0; i < 4; i++) { const x = 110 + i * 100, y = cy + 40 - (i % 2) * 20, k = 1 - i * 0.12;
      ell(g, x, y, 50 * k, 38 * k, "#ffd23f", 5); ell(g, x - 22 * k, y - 45 * k, 28 * k, 26 * k, "#ffd23f", 5);
      g.fillStyle = "#e46b2b"; g.beginPath(); g.moveTo(x - 48 * k, y - 48 * k); g.lineTo(x - 72 * k, y - 40 * k); g.lineTo(x - 48 * k, y - 36 * k); g.fill();
      ell(g, x - 28 * k, y - 50 * k, 5, 6, INK, 0); } } },
  soap: { bg: "#efe6d2", title: "SATISFYING SOAP CUT", user: "@asmrsoap", draw: (g, cy) => {
    const cs = ["#ff8fe0", "#8fd3ff", "#ffd23f", "#7cc243", "#8e6bd6"];
    cs.forEach((c, i) => rr(g, 96 + (i % 2) * 20, cy + 80 - i * 52, 300, 48, 10, c, 5));
    g.save(); g.translate(330, cy - 120); g.rotate(0.5); rr(g, -18, -110, 36, 140, 8, "#c9ccd1", 5); rr(g, -14, 30, 28, 70, 8, INK, 0); g.restore(); } },
  frog: { bg: "#d6f5a8", title: "FROG ON A SKATEBOARD", user: "@froggo", draw: (g, cy) => {
    rr(g, 76, cy + 90, 360, 36, 18, "#d64545", 5); for (const x of [126, 386]) ell(g, x, cy + 140, 22, 22, "#2a2d33", 0);
    ell(g, 256, cy + 10, 120, 85, "#3f8a4b"); for (const s of [-1, 1]) { ell(g, 256 + s * 55, cy - 80, 38, 38, "#3f8a4b"); ell(g, 256 + s * 55, cy - 80, 20, 22, "#fff", 3); ell(g, 256 + s * 58, cy - 78, 10, 11, INK, 0); }
    g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.arc(256, cy - 10, 50, 0.2, Math.PI - 0.2); g.stroke(); } },
  space: { bg: "#14123a", title: "SPACE FACTS #12", user: "@cosmo", draw: (g, cy) => {
    g.fillStyle = "#fff"; for (let i = 0; i < 40; i++) g.fillRect((i * 97) % 480 + 16, (i * 53) % 600 + 60, 4, 4);
    ell(g, 256, cy, 120, 120, "#e46b2b"); ell(g, 220, cy - 30, 30, 20, "#f2a35a", 0);
    g.strokeStyle = "#ffd23f"; g.lineWidth = 12; g.beginPath(); g.ellipse(256, cy, 200, 45, -0.3, 0, Math.PI * 2); g.stroke(); } },
  pillows: { bg: "#b9a6f0", title: "TOP 10 PILLOWS", user: "@sleepreview", draw: (g, cy) => {
    rr(g, 76, cy + 20, 360, 110, 50, "#f6f3ea"); rr(g, 106, cy - 70, 300, 100, 46, "#8fd3ff"); rr(g, 136, cy - 150, 240, 90, 42, "#ffd23f");
    g.fillStyle = INK; g.font = "900 90px Arial Black, Arial"; g.textAlign = "center"; g.fillText("#1", 256, cy - 190); } },
  burger: { bg: "#ffd8a8", title: "ASMR BURGER", user: "@crunchtime", draw: (g, cy) => {
    ell(g, 256, cy + 90, 170, 40, "#d99a4e"); rr(g, 96, cy + 30, 320, 34, 14, "#7a4a2c"); rr(g, 86, cy + 5, 340, 24, 10, "#f2c230");
    rr(g, 96, cy - 20, 320, 22, 10, "#d64545"); rr(g, 86, cy - 42, 340, 22, 10, "#7cc243");
    g.fillStyle = "#d99a4e"; g.beginPath(); g.ellipse(256, cy - 60, 170, 110, 0, Math.PI, Math.PI * 2); g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke();
    g.fillStyle = "#f6f3ea"; for (let i = 0; i < 8; i++) g.fillRect(150 + i * 28, cy - 120 + (i % 3) * 18, 10, 5); } },
  hack: { bg: "#2f6fd6", title: "LIFE HACK #37", user: "@hackz", draw: (g, cy) => {
    ell(g, 256, cy - 40, 110, 110, "#ffd23f"); rr(g, 206, cy + 60, 100, 70, 10, "#c9ccd1");
    g.strokeStyle = "#ffd23f"; g.lineWidth = 10; for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; g.beginPath(); g.moveTo(256 + Math.cos(a) * 140, cy - 40 + Math.sin(a) * 140); g.lineTo(256 + Math.cos(a) * 180, cy - 40 + Math.sin(a) * 180); g.stroke(); } } },
  gamer: { bg: "#8e6bd6", title: "1v5 CLUTCH (NO WAY)", user: "@proplayer", draw: (g, cy) => {
    rr(g, 76, cy - 120, 360, 220, 20, "#14123a"); g.fillStyle = "#7cc243"; g.fillRect(100, cy + 60, 120, 14); g.fillStyle = "#d64545"; for (let i = 0; i < 5; i++) ell(g, 140 + i * 60, cy - 40 + (i % 2) * 30, 18, 18, "#d64545", 3);
    rr(g, 146, cy + 130, 220, 70, 35, "#2a2d33"); for (const s of [-1, 1]) ell(g, 256 + s * 60, cy + 165, 14, 14, "#c9ccd1", 0); } },
};
const subCard = (done: boolean) => (g: CanvasRenderingContext2D, cy: number) => {
  // большой палец вверх
  g.save(); g.translate(256, cy - 90);
  rr(g, -70, -10, 140, 120, 24, "#2f6fd6", 8); rr(g, -30, -110, 60, 120, 30, "#2f6fd6", 8); rr(g, -110, 0, 40, 110, 14, "#8fd3ff", 8);
  g.restore();
  rr(g, 66, cy + 80, 380, 110, 55, done ? "#5a5f73" : "#e62e2e", 8);
  g.fillStyle = "#ffffff"; g.font = "900 54px Arial Black, Arial, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText(done ? "SUBSCRIBED" : "SUBSCRIBE", 256, cy + 137);
};
CARDS.subscribe = { bg: "#14123a", title: "LIKE + SUBSCRIBE", user: "@yourchannel", draw: subCard(false) };
CARDS.subscribed = { bg: "#14123a", title: "THANK YOU!", user: "@yourchannel", draw: subCard(true) };
CARDS.raccoonsub = { bg: "#ffd23f", title: "SUBSCRIBED!", user: "@trashpanda", draw: (g, cy) => drawRaccoon(g, 256, cy - 40, 1.2) };
const CARD_CANVAS: Record<string, HTMLCanvasElement> = {};
const cardCanvas = (id: string) => {
  if (CARD_CANVAS[id]) return CARD_CANVAS[id];
  const c = CARDS[id], cv = document.createElement("canvas"); cv.width = 512; cv.height = 900;
  const g = cv.getContext("2d")!;
  g.fillStyle = c.bg; g.fillRect(0, 0, 512, 900);
  g.save(); c.draw(g, 400); g.restore();
  g.textAlign = "left"; g.textBaseline = "middle"; g.fillStyle = "rgba(255,255,255,0.92)"; g.font = "900 30px Arial Black, Arial, sans-serif"; g.fillText(c.user, 24, 40);
  for (let i = 0; i < 3; i++) { g.fillStyle = ["#ff5fa2", "#ffffff", "#ffffff"][i]; g.beginPath(); g.arc(470, 520 + i * 80, 24, 0, Math.PI * 2); g.fill(); }
  g.fillStyle = "rgba(0,0,0,0.6)"; g.fillRect(0, 790, 512, 110);
  g.fillStyle = "#ffffff"; g.font = "900 38px Arial Black, Arial, sans-serif"; g.textAlign = "center"; g.fillText(c.title, 256, 845);
  CARD_CANVAS[id] = cv; return cv;
};
// бесконечная лента: каждые period секунд — свайп вверх к следующему ролику
const feedEvery = (t0: number, t1: number, period: number, ids: string[]): [number, string][] =>
  Array.from({ length: Math.ceil((t1 - t0) / period) }, (_, i) => [t0 + i * period, ids[i % ids.length]] as [number, string]);
const SWIPE = 0.28;
// огромный «телефон» с лентой; keys: [секунда начала ролика, id]; переход — свайп
const FeedPhone: React.FC<{ p: V3; keys: [number, string][]; scale?: number; rotY?: number }> = ({ p, keys, scale = 1, rotY = 0 }) => {
  const s = useSec();
  const { cv, tex } = React.useMemo(() => {
    const c = document.createElement("canvas"); c.width = 512; c.height = 900;
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return { cv: c, tex: t };
  }, []);
  let i = 0; for (let k = 0; k < keys.length; k++) if (s >= keys[k][0] - SWIPE) i = k;
  const g = cv.getContext("2d")!;
  const e = i > 0 ? Math.min(1, Math.max(0, (s - (keys[i][0] - SWIPE)) / SWIPE)) : 1;
  const ee = e * e * (3 - 2 * e);
  g.clearRect(0, 0, 512, 900);
  if (ee < 1 && i > 0) g.drawImage(cardCanvas(keys[i - 1][1]), 0, -ee * 900);
  g.drawImage(cardCanvas(keys[i][1]), 0, (1 - ee) * 900);
  // полоска прогресса видео
  const dur = (keys[i + 1]?.[0] ?? keys[i][0] + 4) - keys[i][0];
  g.fillStyle = "rgba(255,255,255,0.35)"; g.fillRect(0, 892, 512, 8); g.fillStyle = "#ffffff"; g.fillRect(0, 892, 512 * Math.min(1, Math.max(0, (s - keys[i][0]) / dur)), 8);
  tex.needsUpdate = true;
  return (<group position={p} rotation={[0, rotY, 0]} scale={[scale, scale, scale]}>
    <Box p={[0, 0, -0.03]} s={[0.66, 1.2, 0.05]} c="#1d1f23" r={0.3} />
    <Box p={[0, 0.56, 0.0]} s={[0.14, 0.03, 0.01]} c="#000000" line={false} />
    <mesh position={[0, -0.02, 0.0]}><planeGeometry args={[0.58, 1.02]} /><meshBasicMaterial map={tex} toneMapped={false} /></mesh>
    <pointLight position={[0, 0, 0.5]} intensity={1.6} decay={1.5} color="#9ccfff" />
  </group>);
};

// ===================================================================== мелкий реквизит
const Cat: React.FC<{ p: V3; rotY?: number }> = ({ p, rotY = 0 }) => {
  const s = useSec(); const br = 1 + Math.sin(s * 2.2) * 0.04;
  return (<group position={p} rotation={[0, rotY, 0]}>
    <mesh position={[0, 0.09, 0]} scale={[1.5, 0.75 * br, 1]} castShadow><sphereGeometry args={[0.12, 18, 12]} /><meshStandardMaterial color="#e46b2b" /></mesh>
    <mesh position={[0.17, 0.1, 0.03]} castShadow><sphereGeometry args={[0.085, 16, 12]} /><meshStandardMaterial color="#f2a35a" /></mesh>
    {[-1, 1].map((k) => <mesh key={k} position={[0.17 + k * 0.045, 0.18, 0.03]} rotation={[0, 0, -k * 0.3]}><coneGeometry args={[0.03, 0.06, 4]} /><meshStandardMaterial color="#e46b2b" /></mesh>)}
    {[-1, 1].map((k) => <Box key={"e" + k} p={[0.17 + k * 0.03, 0.105, 0.11]} s={[0.035, 0.006, 0.004]} c={INK} line={false} />)}
    <mesh position={[-0.2, 0.05, 0.07]} rotation={[Math.PI / 2, 0, 0.4]}><torusGeometry args={[0.08, 0.022, 8, 16, Math.PI]} /><meshStandardMaterial color="#e46b2b" /></mesh>
  </group>);
};
const Guitar: React.FC<{ p: V3; rot?: number }> = ({ p, rot = 0.15 }) => (
  <group position={p} rotation={[0, 0, rot]}>
    <mesh position={[0, 0.25, 0]} scale={[1, 1.25, 0.35]} castShadow><sphereGeometry args={[0.2, 20, 14]} /><meshStandardMaterial color="#d64545" /></mesh>
    <Cyl p={[0, 0.27, 0.07]} r={0.05} h={0.01} c={INK} rot={[Math.PI / 2, 0, 0]} />
    <Box p={[0, 0.75, 0]} s={[0.06, 0.6, 0.04]} c="#7a4a2c" />
    <Box p={[0, 1.08, 0]} s={[0.1, 0.12, 0.04]} c={INK} />
  </group>);
const PizzaBox: React.FC<{ p: V3; rot?: number }> = ({ p, rot = 0 }) => (
  <group position={p} rotation={[0, rot, 0]}>
    <Box p={[0, 0.025, 0]} s={[0.42, 0.05, 0.42]} c="#d9b98a" />
    <mesh position={[0, 0.052, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.17, 24, 0, Math.PI * 1.4]} /><meshStandardMaterial color="#f2a83a" /></mesh>
    {[[0.06, 0.05], [-0.07, 0.03], [0.02, -0.08]].map(([x, z], i) => <Cyl key={i} p={[x, 0.056, z]} r={0.025} h={0.006} c="#c0392b" />)}
    <Box p={[0, 0.24, -0.21]} s={[0.42, 0.42, 0.02]} c="#d9b98a" rot={[-0.25, 0, 0]} />
  </group>);
const ClothesPile: React.FC<{ p: V3 }> = ({ p }) => (
  <group position={p}>
    <Box p={[0, 0.05, 0]} s={[0.5, 0.1, 0.4]} c="#2f6fd6" rot={[0, 0.3, 0]} />
    <Box p={[0.05, 0.12, 0.02]} s={[0.4, 0.06, 0.3]} c="#d64545" rot={[0.1, -0.4, 0.05]} />
    <Box p={[-0.05, 0.17, -0.02]} s={[0.3, 0.05, 0.25]} c="#f2c230" rot={[-0.1, 0.8, 0]} />
  </group>);
const Headphones: React.FC<{ p: V3 }> = ({ p }) => (
  <group position={p}>
    <mesh position={[0, 0.1, 0]}><torusGeometry args={[0.08, 0.012, 8, 24, Math.PI]} /><meshStandardMaterial color="#ff5fa2" /></mesh>
    {[-1, 1].map((s) => <Cyl key={s} p={[s * 0.08, 0.08, 0]} r={0.04} h={0.035} c="#ff5fa2" rot={[0, 0, Math.PI / 2]} />)}
  </group>);
const Glow: React.FC<{ p: V3; s: V3; c: string; k?: number }> = ({ p, s, c, k = 1.6 }) => (
  <mesh position={p}><boxGeometry args={s} /><meshBasicMaterial color={new THREE.Color(c).multiplyScalar(k)} toneMapped={false} /></mesh>);
const Moon: React.FC = () => (<>
  <mesh position={[-4.3, 2.2, 0.6]}><sphereGeometry args={[0.28, 24, 16]} /><meshBasicMaterial color={[1.5, 1.45, 1.2]} toneMapped={false} /></mesh>
  {Array.from({ length: 22 }, (_, i) => <mesh key={i} position={[-4.4, 1.0 + ((i * 37) % 19) / 10, -0.6 + ((i * 53) % 29) / 10]}><sphereGeometry args={[0.018, 6, 4]} /><meshBasicMaterial color={[1.4, 1.4, 1.6]} toneMapped={false} /></mesh>)}
</>);
// печатает: руки прыгают над клавиатурой
const typing = (t0: number, t1: number): { handF: K3[]; handB: K3[] } => {
  const f: K3[] = [], b: K3[] = [];
  for (let t = t0, i = 0; t < t1; t += 0.14, i++) { f.push([t, -0.16, HIP + 0.22 + (i % 2) * 0.05]); b.push([t, 0.16, HIP + 0.27 - (i % 2) * 0.05]); }
  return { handF: f, handB: b };
};
// трёт тарелку
const scrub = (t0: number, t1: number): { handF: K3[]; handB: K3[] } => {
  const f: K3[] = [], b: K3[] = [];
  for (let t = t0, i = 0; t < t1; t += 0.22, i++) { f.push([t, -0.12 + (i % 2) * 0.08, HIP + 0.24]); b.push([t, 0.14, HIP + 0.24 + (i % 2) * 0.04]); }
  return { handF: f, handB: b };
};

// ===================================================================== локации
// ---------- спальня (глубокая ночь)
const Bed: React.FC<{ p: V3 }> = ({ p }) => (
  <group position={p}>
    <Box p={[0, 0.2, -0.95]} s={[1.6, 0.3, 2.0]} c="#5a3420" />
    <Box p={[0, 0.7, -1.93]} s={[1.7, 1.1, 0.1]} c="#5a3420" />
    <Box p={[0, 1.18, -1.9]} s={[1.6, 0.14, 0.12]} c="#6e4128" />
    <Box p={[0, 0.42, -0.95]} s={[1.52, 0.16, 1.92]} c="#d9d4c8" />
    {[-0.38, 0.38].map((x, i) => <Box key={x} p={[x, 0.6, -1.72]} s={[0.6, 0.22, 0.3]} c={i ? "#e0b52f" : "#6fb3e6"} rot={[0.35, 0, 0]} />)}
    <Box p={[0, 0.62, -0.68]} s={[1.58, 0.26, 1.36]} c="#3e4fae" r={0.85} />
    <Box p={[0, 0.76, -1.3]} s={[1.58, 0.06, 0.16]} c="#d9d4c8" />
    {[-0.5, 0, 0.5].map((x) => <Box key={x} p={[x, 0.755, -0.6]} s={[0.36, 0.005, 0.9]} c="#5466c2" line={false} />)}
  </group>);
const Nightstand: React.FC<{ p: V3; children?: React.ReactNode }> = ({ p, children }) => (
  <group position={p}>
    <Box p={[0, 0.27, 0]} s={[0.5, 0.54, 0.42]} c="#8e5a36" />
    <Box p={[0, 0.36, 0.215]} s={[0.4, 0.14, 0.01]} c="#6e4128" />
    <Box p={[0, 0.36, 0.23]} s={[0.08, 0.025, 0.02]} c="#c9ccd1" line={false} />
    <group position={[0, 0.54, 0]}>{children}</group>
  </group>);
const BedLamp: React.FC<{ p: V3; on?: boolean }> = ({ p, on = true }) => (
  <group position={p}>
    <Cyl p={[0, 0.12, 0]} r={0.05} h={0.24} c="#2f9e9a" />
    <mesh position={[0, 0.32, 0]} castShadow><cylinderGeometry args={[0.08, 0.13, 0.16, 20, 1, true]} /><meshStandardMaterial color="#f6e3b0" side={THREE.DoubleSide} emissive="#ffb04a" emissiveIntensity={on ? 0.9 : 0} /></mesh>
    {on ? <pointLight position={[0, 0.3, 0.15]} intensity={1.1} decay={1.7} color="#ffb860" /> : null}
  </group>);
const Slipper: React.FC<{ p: V3; rot?: number }> = ({ p, rot = 0 }) => (
  <group position={p} rotation={[0, rot, 0]}><Box p={[0, 0.03, 0]} s={[0.1, 0.06, 0.24]} c="#ff8fe0" /><Box p={[0, 0.065, -0.04]} s={[0.1, 0.02, 0.1]} c="#f6f3ea" line={false} /></group>);
const Basket: React.FC<{ p: V3 }> = ({ p }) => (
  <group position={p}>
    <Cyl p={[0, 0.18, 0]} r={0.2} h={0.36} c="#a8844e" />
    <Box p={[0.02, 0.38, 0.02]} s={[0.26, 0.08, 0.22]} c="#2f6fd6" rot={[0.2, 0.4, 0.1]} />
    <Box p={[-0.06, 0.4, -0.05]} s={[0.2, 0.06, 0.18]} c="#ff5fa2" rot={[-0.2, -0.3, 0.2]} />
  </group>);

const Bedroom: React.FC<{ sky?: string; clock?: [number, string][]; dawn?: boolean; wall?: React.ReactNode }> = ({ sky = "#03061a", clock = [[0, "1:00 AM"]], dawn = false, wall }) => (<>
  <Room wall={dawn ? "#3e4a78" : "#28325a"} floor="#3e2b1c" wain={dawn ? "#2c365c" : "#1b2342"} ceil="#2e2e48" sky={sky} />
  {dawn ? <pointLight position={[-2.6, 1.6, 0.2]} intensity={3.2} decay={1.3} color="#ffb27a" /> : <Moon />}
  <pointLight position={[-2.4, 1.6, 0.3]} intensity={dawn ? 0 : 0.9} decay={1.5} color="#7d95ff" />
  {/* светодиодная лента под потолком */}
  <Glow p={[0.3, 2.93, -1.96]} s={[5.6, 0.03, 0.03]} c="#8e6bd6" k={1.8} />
  <pointLight position={[0.3, 2.7, -1.6]} intensity={0.8} decay={1.6} color="#a27cff" />
  <Rug p={[0.3, 0.006, -0.2]} s={[2.6, 1.6]} c="#5a3f9e" /><Rug p={[0.3, 0.008, -0.2]} s={[2.0, 1.1]} c="#c9c2b0" />
  <Bed p={[0.3, 0, 0]} />
  <Cat p={[0.75, 0.75, -0.35]} rotY={-0.4} />
  <Nightstand p={[-0.85, 0, -1.7]}>
    <BedLamp p={[-0.1, 0, -0.05]} />
    <AlarmClock p={[0.13, 0, 0.05]} />
  </Nightstand>
  <Nightstand p={[1.45, 0, -1.7]}>
    <BookStack p={[-0.05, 0, 0]} n={3} rot={0.4} />
    <Mug p={[0.15, 0.13, 0.06]} c="#ff5fa2" />
    <Glow p={[0.15, 0.03, 0.12]} s={[0.04, 0.04, 0.04]} c="#7cc243" k={2} />
  </Nightstand>
  <Flip p={[0.3, 2.25, -1.96]} w={0.9} h={0.3} sz={100} glow={0.9} keys={clock.map(([t, s]) => [t, s, "#0d0b1a", "#2fe0c8"])} />
  <Frame p={[-0.75, 1.7, -1.97]} w={0.4} h={0.5} bg="#ff5fa2" fg="#ffffff" text="♥" sz={200} />
  <Frame p={[1.4, 1.65, -1.97]} w={0.5} h={0.36} bg="#3f8a4b" fg="#ffd23f" text="ZZZ" sz={110} />
  <Frame p={[2.2, 1.85, -1.97]} w={0.55} h={0.75} bg="#14123a" fg="#ff5fa2" text="GG" sz={200} />
  <Frame p={[-1.45, 2.15, -1.97]} w={0.42} h={0.3} bg="#ffd23f" fg="#1d1f23" text="★" sz={170} />
  <StringLights y={2.75} z={-1.93} x0={-2.8} x1={2.8} />
  {/* шторы у окна */}
  <Box p={[-2.92, 1.4, -0.85]} s={[0.06, 2.4, 0.35]} c="#5a3f9e" />
  <Box p={[-2.92, 1.4, 1.25]} s={[0.06, 2.4, 0.35]} c="#5a3f9e" />
  <Box p={[-2.9, 2.62, 0.2]} s={[0.04, 0.04, 2.6]} c="#c9ccd1" line={false} />
  {/* правый угол: полка, корзина, гитара, одежда */}
  <Shelf p={[2.75, 0, -0.6]} rotY={-Math.PI / 2} w={0.9} h={1.5} />
  <Basket p={[2.4, 0, -1.6]} />
  <Guitar p={[1.95, 0, -1.75]} />
  <ClothesPile p={[1.7, 0, -0.3]} />
  <Plant p={[-2.6, 0, -1.6]} h={0.8} />
  {/* левый угол: стол, ноутбук, наушники, игровое кресло */}
  <Desk p={[-2.1, 0, -1.55]} w={1.1} />
  <Laptop p={[-2.1, 0.775, -1.55]} rotY={0.3} />
  <Headphones p={[-1.75, 0.775, -1.75]} />
  <Can p={[-1.75, 0.775, -1.4]} c="#2fe0c8" /><Can p={[-1.68, 0.775, -1.6]} c="#7cc243" />
  <Chair p={[-1.9, 0, -0.95]} rotY={Math.PI + 0.4} c="#d64545" />
  <WallShelf p={[-2.1, 1.55, -1.88]} w={0.9}><BookStack p={[-0.25, 0.015, 0]} n={3} /><Plant p={[0.28, 0.015, 0]} h={0.25} /></WallShelf>
  {/* пол: тапки, пицца, банки, носок */}
  <Slipper p={[-0.35, 0, 0.2]} rot={0.3} /><Slipper p={[-0.15, 0, 0.25]} rot={-0.2} />
  <PizzaBox p={[-0.95, 0, -0.2]} rot={0.5} />
  <Can p={[1.1, 0, 0.35]} c="#ff5fa2" down /><Can p={[-0.6, 0, 0.5]} c="#2fe0c8" down />
  <Box p={[0.9, 0.01, 0.55]} s={[0.12, 0.02, 0.22]} c="#f6f3ea" rot={[0, 0.7, 0]} />
  {wall}
</>);

// ---------- офис (день, людно)
const Printer: React.FC<{ p: V3 }> = ({ p }) => (
  <group position={p}>
    <Box p={[0, 0.35, 0]} s={[0.6, 0.7, 0.5]} c="#c9ccd1" />
    <Box p={[0, 0.78, 0]} s={[0.55, 0.16, 0.45]} c="#e8ecf0" />
    <Box p={[0, 0.88, 0.1]} s={[0.3, 0.02, 0.25]} c="#f6f3ea" line={false} />
    <Glow p={[0.2, 0.8, 0.23]} s={[0.04, 0.02, 0.01]} c="#7cc243" k={2} />
  </group>);
const Cabinet: React.FC<{ p: V3 }> = ({ p }) => (
  <group position={p}>
    <Box p={[0, 0.6, 0]} s={[0.5, 1.2, 0.5]} c="#8d939b" />
    {[0.25, 0.65, 1.0].map((y) => <Box key={y} p={[0, y, 0.255]} s={[0.15, 0.03, 0.02]} c="#2a2d33" line={false} />)}
    <BookStack p={[0, 1.2, 0]} n={3} />
  </group>);
const CoffeeMachine: React.FC<{ p: V3 }> = ({ p }) => (
  <group position={p}><Box p={[0, 0.18, -0.03]} s={[0.22, 0.36, 0.22]} c={INK} /><Box p={[0, 0.02, 0.05]} s={[0.22, 0.04, 0.16]} c={INK} />
    <Mug p={[0, 0.04, 0.06]} c="#f6f3ea" /><Glow p={[0.06, 0.3, 0.085]} s={[0.03, 0.03, 0.01]} c="#d64545" k={2} /></group>);
const WallTV: React.FC<{ p: V3 }> = ({ p }) => {
  const tex = React.useMemo(() => canvasTex(512, 288, (g) => {
    g.fillStyle = "#14123a"; g.fillRect(0, 0, 512, 288);
    const h = [60, 90, 70, 140, 120, 190, 230]; h.forEach((v, i) => { g.fillStyle = i === 6 ? "#7cc243" : "#2fe0c8"; g.fillRect(40 + i * 64, 250 - v, 44, v); });
    g.fillStyle = "#ffffff"; g.font = "900 34px Arial Black, Arial"; g.fillText("SALES ↑", 30, 44);
  }), []);
  return (<group position={p}><Box p={[0, 0, -0.03]} s={[1.0, 0.6, 0.04]} c={INK} />
    <mesh position={[0, 0, 0]}><planeGeometry args={[0.92, 0.52]} /><meshBasicMaterial map={tex} toneMapped={false} /></mesh></group>);
};
const Office: React.FC<{ wall?: React.ReactNode }> = ({ wall }) => (<>
  <Room wall="#94baf0" floor="#5a6d7a" wain="#5f8fd6" ceil="#e9e2cf" sky="#cfeaff" />
  <pointLight position={[0.2, 2.2, 0.8]} intensity={2.4} decay={1.2} color="#fff2dc" />
  {[-1.4, 0.0, 1.4].map((x) => <Glow key={x} p={[x, 2.96, -0.6]} s={[1.0, 0.03, 0.2]} c="#ffffff" k={1.1} />)}
  <Rug p={[0, 0.006, -0.3]} s={[3.6, 1.6]} c="#4c5f6b" />
  {/* стол героя */}
  <Desk p={[-0.6, 0, -1.3]} w={1.4} />
  <Monitor p={[-0.75, 0.775, -1.45]} screen="#3d7bd6" />
  <Box p={[-0.75, 0.785, -1.18]} s={[0.4, 0.02, 0.13]} c="#2a2d33" />
  <Mug p={[-0.15, 0.775, -1.25]} c="#f2c230" />
  <BookStack p={[-1.15, 0.775, -1.35]} n={3} rot={0.3} />
  <Plant p={[-0.05, 0.775, -1.5]} h={0.3} />
  {/* стол коллеги справа */}
  <Desk p={[1.9, 0, -1.5]} w={1.2} />
  <Monitor p={[1.9, 0.775, -1.65]} screen="#7cc243" />
  <Box p={[2.3, 0.79, -1.4]} s={[0.25, 0.03, 0.32]} c="#f6f3ea" rot={[0, 0.3, 0]} />
  {/* стол коллеги слева */}
  <Desk p={[-2.2, 0, -0.6]} rotY={Math.PI / 2} w={1.2} />
  <Monitor p={[-2.35, 0.775, -0.6]} rotY={Math.PI / 2} screen="#ff8fe0" />
  <Shelf p={[-2.75, 0, -1.6]} rotY={Math.PI / 2} w={0.7} h={1.6} />
  <Printer p={[2.5, 0, -0.4]} />
  <Cabinet p={[0.15, 0, -1.7]} />
  <group position={[0.75, 0, -1.75]}>
    <Box p={[0, 0.45, 0]} s={[0.32, 0.9, 0.32]} c="#e8ecf0" />
    <Cyl p={[0, 1.08, 0]} r={0.13} h={0.36} c="#8fd3ff" rough={0.1} />
  </group>
  <Box p={[1.3, 0.4, -1.8]} s={[0.4, 0.8, 0.35]} c="#b8784a" />
  <CoffeeMachine p={[1.3, 0.8, -1.8]} />
  <Plant p={[2.65, 0, -1.0]} h={0.9} /><Plant p={[-1.4, 0, -1.7]} h={0.7} />
  <Cyl p={[-0.05, 0.15, -1.0]} r={0.11} h={0.3} c="#5a5f73" />
  <Clock p={[-0.9, 2.35, -1.98]} hh={9} mm={0} />
  <WallTV p={[1.75, 2.15, -1.96]} />
  <Sign p={[-1.9, 2.3, -1.97]} w={0.7} h={0.3} text="DEADLINE" bg="#d64545" fg="#ffffff" glow={0.3} sz={64} />
  {[["#ffd23f", "!", -1.3, 1.25, 0.1], ["#ff8fe0", "$", -1.12, 1.32, -0.12], ["#7cc243", "?", -0.94, 1.22, 0.05], ["#8fd3ff", "!!", -1.2, 1.08, 0.08]].map(([c, t, x, y, r], i) =>
    <group key={i} position={[x as number, y as number, -1.965]} rotation={[0, 0, r as number]}><Sign p={[0, 0, 0]} w={0.16} h={0.16} text={t as string} bg={c as string} fg="#1d1f23" glow={0.15} sz={120} /></group>)}
  {wall}
</>);

// ---------- кухня (вечер)
const Plate: React.FC<{ p: V3; c?: string }> = ({ p, c = "#f6f3ea" }) => <Cyl p={p} r={0.11} h={0.018} c={c} />;
const Microwave: React.FC<{ p: V3 }> = ({ p }) => (
  <group position={p}>
    <Box p={[0, 0.16, 0]} s={[0.52, 0.32, 0.36]} c="#e8ecf0" r={0.35} />
    <Box p={[-0.06, 0.16, 0.181]} s={[0.34, 0.24, 0.01]} c={INK} line={false} />
    <Glow p={[0.18, 0.25, 0.185]} s={[0.08, 0.03, 0.005]} c="#7cc243" k={1.8} />
  </group>);
const Toaster: React.FC<{ p: V3 }> = ({ p }) => (
  <group position={p}><Box p={[0, 0.1, 0]} s={[0.26, 0.2, 0.16]} c="#c9ccd1" metal={0.4} r={0.3} />
    {[-0.05, 0.05].map((x) => <Box key={x} p={[x, 0.2, 0]} s={[0.03, 0.01, 0.11]} c={INK} line={false} />)}
    <Box p={[0.05, 0.25, 0]} s={[0.02, 0.1, 0.09]} c="#d99a4e" line={false} /></group>);
const FruitBowl: React.FC<{ p: V3 }> = ({ p }) => (
  <group position={p}>
    <mesh position={[0, 0.04, 0]} scale={[1, 0.45, 1]}><sphereGeometry args={[0.15, 20, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} /><meshStandardMaterial color="#f6f3ea" side={THREE.DoubleSide} /></mesh>
    <Ball p={[-0.05, 0.07, 0.02]} r={0.05} c="#d64545" /><Ball p={[0.05, 0.07, -0.02]} r={0.05} c="#e46b2b" />
    <Ball p={[0.0, 0.08, 0.06]} r={0.045} c="#7cc243" /><Ball p={[0.01, 0.13, -0.01]} r={0.045} c="#d64545" />
  </group>);
const Carton: React.FC<{ p: V3; c: string; text: string; s?: V3 }> = ({ p, c, text, s = [0.12, 0.24, 0.08] }) => (
  <group position={p}><Box p={[0, s[1] / 2, 0]} s={s} c="#f6f3ea" />
    <Sign p={[0, s[1] * 0.5, s[2] / 2 + 0.002]} w={s[0] * 0.95} h={s[1] * 0.4} text={text} bg={c} fg="#ffffff" glow={0.25} sz={60} /></group>);
const Kitchen: React.FC<{ wall?: React.ReactNode }> = ({ wall }) => (<>
  <Room wall="#f0d9a8" floor="#3f6f8f" wain="#e6c27a" ceil="#efe6d2" sky="#ff9f6b" />
  <pointLight position={[0.2, 2.2, 0.8]} intensity={2.4} decay={1.2} color="#ffe2c0" />
  <pointLight position={[-2.6, 1.6, 0.2]} intensity={1.6} decay={1.4} color="#ff9f6b" />
  {/* столешница */}
  <Box p={[-0.9, 0.45, -1.65]} s={[3.2, 0.9, 0.65]} c="#3f8a4b" />
  {[-2.2, -1.6, -1.0, -0.4, 0.2].map((x) => <Box key={x} p={[x, 0.75, -1.32]} s={[0.12, 0.02, 0.02]} c="#c9ccd1" line={false} />)}
  <Box p={[-0.9, 0.92, -1.65]} s={[3.25, 0.05, 0.7]} c="#f6f3ea" />
  <Box p={[-0.6, 0.93, -1.65]} s={[0.6, 0.02, 0.45]} c="#9aa3ad" metal={0.6} line={false} />
  <Cyl p={[-0.6, 1.1, -1.88]} r={0.015} h={0.34} c="#9aa3ad" />
  <Box p={[-0.6, 1.26, -1.8]} s={[0.03, 0.03, 0.18]} c="#9aa3ad" line={false} />
  {/* сушилка для посуды и губка */}
  <Box p={[-0.05, 0.96, -1.7]} s={[0.36, 0.04, 0.26]} c="#c9ccd1" />
  {[0, 1, 2, 3].map((i) => <Cyl key={i} p={[-0.17 + i * 0.08, 1.06, -1.7]} r={0.09} h={0.01} c={["#8fd3ff", "#f6f3ea", "#ffd23f", "#f6f3ea"][i]} rot={[0, 0, Math.PI / 2]} />)}
  <Box p={[-0.95, 0.96, -1.5]} s={[0.1, 0.04, 0.06]} c="#ffd23f" />
  {/* холодильник справа */}
  <Box p={[1.5, 0.95, -1.6]} s={[0.8, 1.9, 0.7]} c="#e8ecf0" r={0.35} />
  <Box p={[1.18, 1.25, -1.24]} s={[0.04, 0.5, 0.04]} c="#9aa3ad" metal={0.6} />
  {[[1.35, 1.6, "#d64545"], [1.6, 1.5, "#ffd23f"], [1.45, 1.2, "#2f6fd6"], [1.7, 1.75, "#7cc243"]].map(([x, y, c], i) => <Box key={i} p={[x as number, y as number, -1.24]} s={[0.06, 0.06, 0.015]} c={c as string} line={false} />)}
  <Sign p={[1.5, 1.42, -1.24]} w={0.24} h={0.16} text="MILK!" bg="#ffd23f" fg="#1d1f23" glow={0.2} sz={60} />
  <Carton p={[1.3, 1.9, -1.6]} c="#e46b2b" text="CEREAL" s={[0.2, 0.28, 0.08]} />
  <Carton p={[1.65, 1.9, -1.6]} c="#8e6bd6" text="OATS" s={[0.16, 0.24, 0.08]} />
  {/* верхние шкафы, плита, техника */}
  {[-2.1, -1.4, -0.7, 0.0].map((x) => <Box key={x} p={[x, 2.0, -1.8]} s={[0.66, 0.6, 0.35]} c="#f6f3ea" />)}
  {[-0.3, 0.1].map((x) => [-1.75, -1.5].map((z) => <Cyl key={x + "" + z} p={[-1.8 + x, 0.95, z]} r={0.08} h={0.01} c={INK} />))}
  <Cyl p={[-1.7, 1.03, -1.75]} r={0.1} h={0.16} c="#c9ccd1" rough={0.3} />
  <Box p={[-1.85, 1.6, -1.8]} s={[0.7, 0.12, 0.4]} c="#c9ccd1" metal={0.5} r={0.3} />
  <Microwave p={[-2.3, 0.945, -1.72]} />
  <Toaster p={[0.35, 0.945, -1.75]} />
  <Cyl p={[0.6, 1.05, -1.75]} r={0.08} h={0.2} c="#d64545" />
  <Mug p={[0.35, 0.945, -1.45]} c="#2f6fd6" /><Mug p={[0.55, 0.945, -1.5]} c="#ff5fa2" />
  <Cyl p={[-1.2, 1.07, -1.85]} r={0.06} h={0.25} c="#f6f3ea" />
  <WallShelf p={[-0.55, 1.5, -1.88]} w={0.8}>
    {[0, 1, 2, 3, 4].map((i) => <group key={i}><Cyl p={[-0.3 + i * 0.15, 0.07, 0]} r={0.035} h={0.11} c="#f6f3ea" /><Cyl p={[-0.3 + i * 0.15, 0.135, 0]} r={0.037} h={0.025} c={["#d64545", "#3f8a4b", "#f2c230", "#8e6bd6", "#e46b2b"][i]} /></group>)}
  </WallShelf>
  <Clock p={[0.65, 2.35, -1.98]} hh={8} mm={0} />
  <Sign p={[-2.3, 1.55, -1.97]} w={0.5} h={0.66} text="EAT" bg="#d64545" fg="#ffffff" glow={0.2} sz={140} />
  <Plant p={[-2.6, 0.945, -1.55]} h={0.35} />
  <Plant p={[2.6, 0, -1.5]} h={0.8} />
  {/* обеденный стол и табуреты */}
  <Box p={[1.4, 0.72, -0.35]} s={[0.9, 0.04, 0.6]} c="#b8784a" />
  <Box p={[1.4, 0.36, -0.35]} s={[0.06, 0.72, 0.06]} c="#7a4a2c" line={false} />
  <FruitBowl p={[1.3, 0.74, -0.35]} />
  <Mug p={[1.65, 0.74, -0.25]} c="#f2c230" />
  {[1.0, 1.8].map((x) => <group key={x}><Cyl p={[x, 0.5, 0.05]} r={0.15} h={0.04} c="#d64545" /><Cyl p={[x, 0.25, 0.05]} r={0.02} h={0.5} c={INK} /></group>)}
  <Cyl p={[2.1, 0.22, -1.1]} r={0.14} h={0.44} c="#9aa3ad" rough={0.3} />
  <Rug p={[-0.4, 0.006, -0.5]} s={[1.8, 1.0]} c="#ffd23f" />
  {wall}
</>);
const DishPile: React.FC<{ p: V3; at: number[] }> = ({ p, at }) => {
  const s = useSec();
  const cs = ["#f6f3ea", "#8fd3ff", "#ffd23f", "#f6f3ea", "#ff8fe0", "#f6f3ea", "#7cc243", "#f6f3ea", "#8fd3ff", "#f6f3ea"];
  return <group position={p}>{cs.map((c, i) => {
    const t = at[Math.min(at.length - 1, Math.floor(i / 2))] + (i % 2) * 0.15;
    const k = i < 3 ? 1 : s >= t ? bonkAt(s, t, 0.5) : 0.0001;
    return <group key={i} position={[((i * 37) % 5 - 2) * 0.012, i * 0.03, 0]} rotation={[((i % 3) - 1) * 0.08, 0, 0]} scale={[k, k, k]}><Plate p={[0, 0, 0]} c={c} /></group>;
  })}
    <Cyl p={[0.18, 0.08, 0.05]} r={0.04} h={0.16} c="#d64545" /><Cyl p={[-0.16, 0.06, -0.05]} r={0.04} h={0.12} c="#2f6fd6" />
  </group>;
};

// ===================================================================== герои
const LOOK_H = { body: "#e46b2b", hair: "spiky" as const };
const LOOK_BOSS = { body: "#20354f", hair: "slick" as const, tie: "#d64545", lanyard: true };
const HERO_BED: V3 = [0.3, 0.32, -1.38];
const phoneAt = (x: number): V3 => [x - 0.0, HERO_BED[1] + HIP + 0.26, HERO_BED[2] + 0.12];
const holdKeys = (t0: number): { handF: K3[]; handB: K3[] } => ({ handF: [[t0, ...HOLD_F]], handB: [[t0, ...HOLD_B]] });
// лёгкое покачивание корпуса, чтобы герой «жил»
const sway = (t0: number, t1: number, a = 0.06): K3[] => Array.from({ length: Math.ceil((t1 - t0) / 1.1) + 1 }, (_, i) => [t0 + i * 1.1, (i % 2 ? 1 : -1) * a, 0] as K3);

type Shot = { t0: number; t1: number; cam: CamKey[]; focus: V3; light?: LightPreset; bg?: string; blur?: number; body: React.ReactNode };

const S1: Actor = { pos: HERO_BED, seed: 1, look: LOOK_H, ...holdKeys(0), lean: sway(0, 5),
  expr: [[0, "blank"], [1.36, "nervous"], [2.3, "blank"], [3.08, "realize"], [3.6, "grin"], [4.0, "laugh"]] };
const S2: Actor = { pos: HERO_BED, seed: 1, look: LOOK_H, handB: [[4.3, ...HOLD_B]], lean: sway(4.3, 12.3),
  handF: [[4.3, ...HOLD_F], [7.0, ...HOLD_F], [7.15, -0.3, HEAD_Z + 0.05], [7.9, -0.3, HEAD_Z + 0.05], [8.1, ...HOLD_F]] as K3[],
  expr: [[4.3, "smug"], [6.48, "proud"], [7.12, "grin"], [8.4, "smug"], [9.1, "laugh"], [9.96, "blank"], [10.6, "realize"], [11.28, "blank"]], talk: [[7.12, 7.9]] };
const S3: Actor = { pos: HERO_BED, seed: 1, look: LOOK_H, handB: [[11.6, ...HOLD_B]], lean: sway(11.6, 17, 0.04),
  handF: [[11.6, ...HOLD_F], [12.3, ...HOLD_F], [12.45, -0.3, HEAD_Z + 0.02], [13.3, -0.3, HEAD_Z + 0.02], [13.5, ...HOLD_F]] as K3[],
  expr: [[11.6, "blank"], [12.4, "stern"], [13.4, "nervous"], [14.36, "shock"], [15.2, "realize"], [16.0, "nervous"]] };
const S4: Actor = { pos: [-0.45, 0, -0.6], seed: 1, look: LOOK_H, lean: sway(16.2, 22, 0.04),
  expr: [[16.2, "neutral"], [17.4, "blank"], [18.1, "nervous"], [18.9, "stern"], [19.34, "shock"], [20.1, "nervous"], [20.58, "realize"], [21.3, "blank"]] };
const S4_BOSS: Actor = { pos: [0.45, 0, -0.5], seed: 3, look: LOOK_BOSS,
  expr: [[16.2, "stern"], [18.1, "stern"], [19.0, "smug"], [20.0, "stern"], [21.0, "smug"]],
  handF: pointKeys(18.2, -0.9, 0.4, 1.6, "f"), talk: [[18.1, 19.2]] };
const S4_C1: Actor = { pos: [1.2, 0, -1.2], seed: 5, look: { body: "#d65a7a", hair: "long" },
  expr: [[16.2, "neutral"], [17.8, "blank"], [19.4, "nervous"], [20.9, "neutral"]], ...typing(16.2, 22) };
const S4_C2: Actor = { pos: [-1.1, 0, -1.0], seed: 7, look: { body: "#6aa84f", hair: "bowl" },
  expr: [[16.2, "blank"], [18.5, "smug"], [20.3, "blank"]], ...typing(16.2, 22) };
const S5: Actor = { pos: [0.3, 0, -0.95], seed: 1, look: LOOK_H, ...scrub(21.4, 24.8),
  expr: [[21.4, "blank"], [22.18, "nervous"], [22.9, "stern"], [23.58, "blank"]] };
const S6: Actor = { pos: HERO_BED, seed: 1, look: LOOK_H, ...holdKeys(23.9), lean: [[23.9, 0, 0], [26.5, 0, 0], [26.8, -0.12, 0], [28.0, -0.12, 0], [28.4, 0.05, 0], [29.8, 0, 0]],
  expr: [[23.9, "blank"], [24.78, "realize"], [25.78, "smug"], [26.7, "proud"], [27.66, "grin"], [28.5, "smug"], [29.2, "laugh"]], talk: [[26.7, 28.0]] };
const S7: Actor = { pos: HERO_BED, seed: 1, look: LOOK_H, handF: [[29.2, ...HOLD_F]], lean: sway(29.2, 34, 0.04),
  handB: [[29.2, ...HOLD_B], ...pointKeys(31.7, 0.9, 0.8, 1.6, "b")] as K3[],
  expr: [[29.2, "neutral"], [30.4, "realize"], [31.62, "shock"], [32.3, "realize"], [33.0, "grin"]] };
const S8: Actor = { pos: HERO_BED, seed: 1, look: LOOK_H, ...holdKeys(33.4), lean: sway(33.4, 40.3, 0.05),
  expr: [[33.4, "blank"], [34.76, "nervous"], [35.68, "shock"], [36.4, "blank"], [36.92, "nervous"], [38.3, "blank"], [39.48, "realize"]] };
const S9: Actor = { pos: HERO_BED, seed: 1, look: LOOK_H, ...holdKeys(39.6), lean: sway(39.6, 46, 0.05),
  expr: [[39.6, "smug"], [40.56, "proud"], [41.48, "blank"], [42.2, "grin"], [43.28, "smug"], [44.0, "laugh"]] };

const N = { light: "dark" as LightPreset, bg: NIGHT };
const T_END = 45.4;
// плавная камера: три ключа (начало, середина, конец) — непрерывный проезд без остановок
const cam3 = (t0: number, t1: number, a: V3, b: V3, c: V3, la: V3, lc: V3, f0 = 72, f1 = 68): CamKey[] =>
  [[t0 - 0.6, a, la, f0], [(t0 + t1) / 2, b, [(la[0] + lc[0]) / 2, (la[1] + lc[1]) / 2, (la[2] + lc[2]) / 2], (f0 + f1) / 2], [t1 + 0.1, c, lc, f1]];
const SHOTS: Shot[] = [
  { t0: 0.0, t1: 4.76, focus: [0.3, 1.2, -1.3], ...N,
    cam: cam3(0, 4.76, [-0.55, 1.5, 2.15], [-0.3, 1.45, 1.8], [-0.05, 1.42, 1.5], [0.55, 1.15, -1.1], [0.6, 1.18, -1.1], 70, 66),
    body: <><Bedroom /><PhoneProp p={phoneAt(0.3)} />
      <pointLight position={[0.3, 1.2, -0.9]} intensity={0.9} decay={1.6} color="#8fd3ff" />
      <FeedPhone p={[1.05, 1.45, -0.55]} keys={[[0, "raccoon"]]} rotY={-0.3} scale={0.9} />
      <Pop at={1.36} until={3.0} p={[-0.25, 1.85, -1.2]} amt={0.5}><Sign p={[0, 0, 0]} w={0.42} h={0.22} text="Zzz" bg="#20354f" fg="#ffffff" glow={0.9} sz={120} /></Pop>
      {D([S1])}</> },
  { t0: 4.76, t1: 12.08, focus: [0.3, 1.2, -1.3], ...N,
    cam: cam3(4.76, 12.08, [1.55, 1.5, 2.1], [1.2, 1.45, 1.75], [0.85, 1.42, 1.5], [-0.05, 1.2, -1.1], [0.0, 1.22, -1.1], 72, 68),
    body: <><Bedroom clock={[[4.3, "11:00 PM"], [8.4, "11:40 PM"], [9.56, "12:30 AM"], [11.0, "12:55 AM"]]} wall={<>
      <Pop at={7.12} until={8.6} p={[0.85, 1.95, -1.2]} amt={0.5}><Bubble p={[0, 0, 0]} text="JUST ONE VIDEO" w={0.8} h={0.2} sz={40} /></Pop>
    </>} /><PhoneProp p={phoneAt(0.3)} />
      <pointLight position={[0.3, 1.2, -0.9]} intensity={0.9} decay={1.6} color="#8fd3ff" />
      <FeedPhone p={[-0.45, 1.5, -0.55]} keys={[[4.3, "cat"], [6.0, "raccoon"], [7.6, "dog"], [8.8, "raccoon2"], [9.96, "sink"], [11.3, "pasta"]]} rotY={0.3} scale={0.9} />
      {D([S2])}</> },
  { t0: 12.08, t1: 16.66, focus: [0.3, 1.15, -1.3], ...N,
    cam: cam3(12.08, 16.66, [-0.35, 1.45, 1.45], [-0.1, 1.4, 1.15], [0.15, 1.36, 0.9], [0.2, 1.15, -1.3], [0.3, 1.15, -1.3], 70, 64),
    body: <><Bedroom clock={[[11.6, "1:00 AM"]]} wall={<>
      <Pop at={12.6} until={14.2} p={[-0.2, 1.8, -1.2]} amt={0.5}><Sign p={[0, 0, 0]} w={0.5} h={0.22} text="O_O" bg="#d64545" fg="#ffffff" glow={0.9} sz={120} /></Pop>
      <Pop at={14.36} p={[-0.4, 1.0, -1.2]} amt={0.6}><Flip p={[0, 0, 0]} w={0.5} h={0.2} sz={110} glow={0.9} keys={[[14.36, "7:00", "#0d0b1a", "#ff5fa2"]]} /></Pop>
      <Pop at={15.2} p={[0.95, 1.75, -1.1]} amt={0.6}><Sign p={[0, 0, 0]} w={0.3} h={0.3} text="?" bg="#ffd23f" fg="#1d1f23" glow={0.8} sz={240} /></Pop>
    </>} /><PhoneProp p={phoneAt(0.3)} />
      <pointLight position={[0.3, 1.2, -0.9]} intensity={1.1} decay={1.6} color="#8fd3ff" />
      {D([S3])}</> },
  { t0: 16.66, t1: 21.78, focus: [0.0, 1.2, -0.6], bg: "#cfeaff",
    cam: cam3(16.66, 21.78, [0.75, 1.45, 2.3], [0.3, 1.42, 2.0], [-0.05, 1.4, 1.75], [0.1, 1.3, -1.2], [0.0, 1.28, -1.2], 74, 70),
    body: <><Office wall={<>
      <Box p={[0.45, 1.85, -1.97]} s={[1.3, 0.95, 0.03]} c="#f6f3ea" />
      <Sign p={[0.45, 2.22, -1.95]} w={1.2} h={0.18} text="YOUR DAY" bg="#20354f" fg="#ffffff" glow={0.4} sz={62} />
      <Pop at={18.1} p={[0.45, 1.98, -1.94]} amt={0.4}><Sign p={[0, 0, 0]} w={1.15} h={0.17} text="9:00  BOSS" bg="#d64545" fg="#ffffff" glow={0.5} sz={46} /></Pop>
      <Pop at={19.34} p={[0.45, 1.77, -1.94]} amt={0.4}><Sign p={[0, 0, 0]} w={1.15} h={0.17} text="10:00  EMAILS" bg="#2f6fd6" fg="#ffffff" glow={0.5} sz={46} /></Pop>
      <Pop at={20.58} p={[0.45, 1.56, -1.94]} amt={0.4}><Sign p={[0, 0, 0]} w={1.15} h={0.17} text="8:00  DISHES" bg="#3f8a4b" fg="#ffffff" glow={0.5} sz={46} /></Pop>
      <Pop at={19.34} p={[-0.75, 1.5, -1.3]} amt={0.6}><Flip p={[0, 0, 0]} w={0.5} h={0.2} glow={0.8} keys={[[19.34, "INBOX 99+", "#ffd23f", "#1d1f23"]]} sz={58} /></Pop>
    </>} />{D([S4_C1, S4_C2, S4, S4_BOSS])}</> },
  { t0: 21.78, t1: 24.26, focus: [0.2, 1.2, -1.0], bg: "#ffcf9f",
    cam: cam3(21.78, 24.26, [0.2, 1.45, 2.1], [0.35, 1.42, 1.85], [0.5, 1.4, 1.6], [0.25, 1.15, -1.1], [0.2, 1.15, -1.1], 72, 69),
    body: <><Kitchen wall={<>
      <DishPile p={[-0.6, 0.95, -1.65]} at={[21.78, 22.18, 22.62, 22.9]} />
      <Pop at={23.38} p={[-0.3, 1.95, -1.25]} amt={0.5}><Sign p={[0, 0, 0]} w={0.9} h={0.26} text="NOT YOURS" bg="#d64545" fg="#ffffff" glow={0.8} sz={66} /></Pop>
    </>} />{D([S5])}</> },
  { t0: 24.26, t1: 29.62, focus: [0.3, 1.2, -1.3], ...N,
    cam: cam3(24.26, 29.62, [0.6, 1.5, 2.2], [0.3, 1.45, 1.8], [0.15, 1.42, 1.45], [0.3, 1.2, -1.3], [0.35, 1.25, -1.3], 72, 66),
    body: <><Bedroom clock={[[23.9, "11:47 PM"]]} wall={<>
      <Pop at={26.7} until={29.3} p={[0.8, 1.78, -1.05]} amt={0.5}><Bubble p={[0, 0, 0]} text="NOW IT'S MY TIME!" w={0.95} h={0.22} sz={40} bg="#ff5fa2" /></Pop>
    </>} /><PhoneProp p={phoneAt(0.3)} />
      <pointLight position={[0.3, 1.2, -0.9]} intensity={0.9} decay={1.6} color="#8fd3ff" />{D([S6])}</> },
  { t0: 29.62, t1: 33.8, focus: [0.5, 1.4, -1.3], ...N,
    cam: cam3(29.62, 33.8, [-0.25, 1.5, 2.1], [0.0, 1.46, 1.8], [0.25, 1.43, 1.55], [0.55, 1.45, -1.4], [0.65, 1.47, -1.4], 72, 69),
    body: <><Bedroom clock={[[29.2, "12:10 AM"]]} wall={<>
      <Pop at={31.62} p={[1.0, 1.7, -1.55]} amt={0.4}>
        <Box p={[0, 0, -0.03]} s={[1.25, 0.66, 0.04]} c="#f6f3ea" />
        <Sign p={[0, 0.15, 0]} w={1.15} h={0.26} text="REVENGE BEDTIME" bg="#20354f" fg="#ffd23f" glow={0.6} sz={42} />
        <Sign p={[0, -0.15, 0]} w={1.15} h={0.26} text="PROCRASTINATION" bg="#d64545" fg="#ffffff" glow={0.6} sz={40} />
      </Pop>
    </>} /><PhoneProp p={phoneAt(0.3)} />
      <pointLight position={[0.3, 1.2, -0.9]} intensity={0.9} decay={1.6} color="#8fd3ff" />{D([S7])}</> },
  { t0: 33.8, t1: 40.0, focus: [0.75, 1.4, -0.8], ...N,
    cam: cam3(33.8, 40.0, [-0.45, 1.5, 2.15], [-0.15, 1.45, 1.85], [0.1, 1.42, 1.55], [0.4, 1.35, -0.9], [0.45, 1.38, -0.9], 74, 69),
    body: <><Bedroom clock={[[33.4, "2:13 AM"], [36.92, "2:41 AM"], [38.32, "3:05 AM"]]} wall={<>
      <Pop at={35.68} p={[-0.12, 1.82, -1.0]} amt={0.5}><Sign p={[0, 0, 0]} w={0.6} h={0.16} text="NO LAST PAGE" bg="#ffd23f" fg="#1d1f23" glow={0.8} sz={50} /></Pop>
      <Pop at={36.92} p={[-0.12, 1.62, -1.0]} amt={0.5}><Sign p={[0, 0, 0]} w={0.6} h={0.16} text="NO END" bg="#8e6bd6" fg="#ffffff" glow={0.8} sz={66} /></Pop>
      <Pop at={39.48} p={[-0.12, 1.38, -1.0]} amt={0.6}><Sign p={[0, 0, 0]} w={0.4} h={0.26} text="STOP?" bg="#5a5f73" fg="#c9ccd1" glow={0.5} sz={90} /></Pop>
    </>} /><PhoneProp p={phoneAt(0.3)} />
      <pointLight position={[0.3, 1.2, -0.9]} intensity={0.9} decay={1.6} color="#8fd3ff" />
      <FeedPhone p={[0.95, 1.45, -0.5]} keys={feedEvery(33.4, 40.4, 0.78, ["ducks", "soap", "frog", "gamer", "space", "burger", "hack", "pillows", "cat"])} rotY={-0.25} />
      {D([S8])}</> },
  { t0: 40.0, t1: T_END, focus: [0.4, 1.25, -1.2], light: "night", bg: "#ffb27a",
    cam: cam3(40.0, T_END, [-0.5, 1.5, 2.2], [-0.25, 1.45, 1.85], [0.0, 1.42, 1.55], [0.6, 1.2, -1.1], [0.62, 1.22, -1.1], 70, 66),
    body: <><Bedroom sky="#ffb27a" dawn clock={[[39.6, "5:58 AM"]]} /><PhoneProp p={phoneAt(0.3)} />
      <FeedPhone p={[1.05, 1.45, -0.55]} keys={[[39.6, "pasta"], [40.6, "frog"], [41.5, "dog"], [42.4, "raccoon47"]]} rotY={-0.3} scale={0.9} />
      {D([S9])}</> },
];

// ===================================================================== концовка «like and subscribe» (отдельная композиция, доклеивается к ролику)
export const OUTRO_DUR = 5.2;
const SO: Actor = { pos: HERO_BED, seed: 1, look: LOOK_H, handF: [[0, ...HOLD_F]],
  handB: [[0, ...HOLD_B], ...pointKeys(2.3, 0.9, 0.6, 1.4, "b"), [4.2, ...HOLD_B]] as K3[], lean: sway(0, 6, 0.05),
  expr: [[0, "grin"], [1.1, "smug"], [2.24, "proud"], [2.9, "grin"], [3.36, "smug"], [4.1, "laugh"]], talk: [[2.24, 3.2]] };
const OUTRO_CAPS: [number, number, string][] = [[0.0, 0.6, "So if you're"], [0.6, 1.12, "watching this"], [1.12, 2.2, "at 1 a.m..."], [2.24, 2.64, "like and"], [2.64, 3.36, "subscribe."], [3.36, 3.9, "The raccoon"], [3.9, 5.2, "would."]];
const OutroCaption: React.FC = () => {
  const f = useCurrentFrame(); const t = f / VFPS;
  const g = OUTRO_CAPS.find(([a, b]) => t >= a && t < b);
  if (!g) return null;
  const s = spring({ frame: (t - g[0]) * FPS, fps: FPS, config: { damping: 11, stiffness: 240, mass: 0.55 } });
  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 330 }}>
      <div style={{ fontFamily, fontWeight: 900, fontSize: 92, lineHeight: 1.05, color: "white", textAlign: "center", maxWidth: 920,
        transform: `scale(${interpolate(s, [0, 1], [0.72, 1])})`, WebkitTextStroke: "16px black", paintOrder: "stroke fill",
        textShadow: "0 6px 0 rgba(0,0,0,0.55)" }}>{g[2]}</div>
    </AbsoluteFill>);
};
export const Outro: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "black" }}>
    <Scene3D t0={0} light="night" bg="#ffb27a" focus={[0.4, 1.25, -1.2]}
      cam={[[0, [0.0, 1.42, 1.55], [0.62, 1.22, -1.1], 66], [2.6, [0.08, 1.41, 1.48], [0.6, 1.26, -1.1], 65], [OUTRO_DUR, [0.15, 1.4, 1.42], [0.58, 1.3, -1.1], 64]]}>
      <Bedroom sky="#ffb27a" dawn clock={[[-1, "6:00 AM"]]} wall={<>
        <Pop at={2.24} p={[0.05, 1.98, -1.0]} amt={0.6}><Sign p={[0, 0, 0]} w={0.42} h={0.2} text="LIKE" bg="#2f6fd6" fg="#ffffff" glow={0.9} sz={110} /></Pop>
        <Pop at={2.64} p={[0.3, 1.74, -0.9]} amt={0.6}><Sign p={[0, 0, 0]} w={0.62} h={0.2} text="SUBSCRIBE" bg="#e62e2e" fg="#ffffff" glow={0.9} sz={70} /></Pop>
      </>} /><PhoneProp p={phoneAt(0.3)} />
      <FeedPhone p={[1.05, 1.45, -0.55]} keys={[[-1, "raccoon47"], [1.0, "subscribe"], [2.9, "subscribed"], [3.5, "raccoonsub"]]} rotY={-0.3} scale={0.9} />
      {D([SO])}
    </Scene3D>
    <OutroCaption />
  </AbsoluteFill>
);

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
const OV = 0.5;   // мягкий наплыв между шотами, с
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
