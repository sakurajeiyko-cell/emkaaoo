// РОЛИК «The medium popcorn is a trap» (эффект приманки). Все ключи привязаны к словам голоса: at(абзац, слово).
// Голос и музыка сводятся в .github/workflows/render.yml — здесь только картинка и субтитры.
import React, { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, Sequence, interpolate, spring, staticFile, useCurrentFrame } from "remotion";
import { loadFont } from "@remotion/fonts";
import plan from "./plan.json";
import { FPS, VFPS, Scene3D, Room, Box, Sign, Plant, Lamp, Clock, Monitor, Doodle, Actor, CamKey,
  pointKeys, bonkAt, useSec, canvasTex, HIP, HEAD_Z, REST_F, REST_B, LightPreset } from "./kit";
import { Cyl, Ball, Rug, Pop, Flip, up, D, Bubble, Frame, Street, Balloons, V3, K3, clamp } from "./sets";
import { at, END } from "./timing";

const fontFamily = "Montserrat";
loadFont({ family: fontFamily, url: staticFile("fonts/montserrat-latin-900-normal.woff2"), weight: "900" });
const RED = "#d64545", YEL = "#ffd23f", INK = "#1d1f23", WHT = "#ffffff", GRN = "#3f8a4b";

// ===================================================================== попкорн
// ведро: r — радиус сверху, h — высота; начало координат — дно
const Bucket: React.FC<{ p?: V3; r: number; h: number; c?: string; letter?: string; dusty?: boolean }> = ({ p = [0, 0, 0], r, h, c = RED, letter, dusty }) => {
  const tex = useMemo(() => canvasTex(1024, 256, (g) => {
    for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? "#fffaf0" : c; g.fillRect(i * 64, 0, 64, 256); }
  }), [c]);
  const pop = useMemo(() => Array.from({ length: 46 }, (_, i) => {
    const a = i * 2.39996, q = Math.sqrt((i + 0.5) / 46) * r * 0.95;
    return { p: [Math.cos(a) * q, h + (1 - (q / r) ** 2) * r * 0.55 + (i % 3) * r * 0.05, Math.sin(a) * q] as V3, s: r * (0.2 + (i % 4) * 0.025), c: ["#fff6d8", "#ffeaa6", "#fffdf2", "#ffdf7e"][i % 4] };
  }), [r, h]);
  return (<group position={p}>
    <mesh position={[0, h / 2, 0]} castShadow receiveShadow><cylinderGeometry args={[r, r * 0.74, h, 32]} /><meshStandardMaterial map={tex} roughness={0.6} emissive="#ffffff" emissiveMap={tex} emissiveIntensity={0.15} /></mesh>
    {[[h, r], [0, r * 0.74]].map(([y, q], i) => <mesh key={i} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[q, 0.012, 8, 32]} /><meshStandardMaterial color="#20180f" /></mesh>)}
    {pop.map((k, i) => <mesh key={i} position={k.p} castShadow><icosahedronGeometry args={[k.s, 1]} /><meshStandardMaterial color={dusty ? "#b9b3a2" : k.c} roughness={0.8} /></mesh>)}
    {letter ? <Sign p={[0, h * 0.5, r * 1.0]} w={r * 0.95} h={r * 0.95} text={letter} bg={YEL} fg={INK} glow={0.5} sz={380} /> : null}
  </group>);
};
const SIZES = { S: { x: -0.8, r: 0.13, h: 0.22 }, M: { x: -0.06, r: 0.18, h: 0.34 }, L: { x: 0.78, r: 0.26, h: 0.48 } };
const SHELF = 1.52;
type TagKeys = [number, string, string, string][];
// место на витрине: ведро + ценник
const Slot: React.FC<{ k: "S" | "M" | "L"; show?: number; tag: TagKeys; bonks?: number[]; dusty?: boolean; children?: React.ReactNode }> = ({ k, show = -1, tag, bonks = [], dusty, children }) => {
  const s = useSec(), z = SIZES[k];
  let b = s >= show ? bonkAt(s, show, 0.5) : 0.0001; for (const t of bonks) b *= bonkAt(s, t, 0.25);
  return (<group position={[z.x, 0, -1.72]}>
    <group position={[0, SHELF + 0.02, 0]} scale={[b, b, b]} visible={b > 0.001}><Bucket r={z.r} h={z.h} letter={k} dusty={dusty} />{children}</group>
    <Flip p={[0, SHELF - 0.16, 0.2]} w={0.56} h={0.25} keys={tag} sz={180} />
  </group>);
};
// клетка-ловушка, падающая на средний
const Cage: React.FC<{ t: number }> = ({ t }) => {
  const s = useSec(); if (s < t - 0.3) return null;
  const y = interpolate(s, [t - 0.22, t], [1.1, 0], { ...clamp, easing: (k) => k * k }) + (s > t ? Math.abs(Math.sin((s - t) * 16)) * 0.06 * Math.exp(-(s - t) * 7) : 0);
  const R = 0.29, H = 0.62;
  return (<group position={[0, y, 0]}>
    {Array.from({ length: 12 }, (_, i) => <Cyl key={i} p={[Math.cos((i / 12) * 6.283) * R, H / 2, Math.sin((i / 12) * 6.283) * R]} r={0.013} h={H} c="#2a2d33" rough={0.3} />)}
    {[0.01, H].map((q) => <mesh key={q} position={[0, q, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[R, 0.02, 8, 32]} /><meshStandardMaterial color="#2a2d33" /></mesh>)}
    <Cyl p={[0, H, 0]} r={R} h={0.02} c="#3a3e46" /><Ball p={[0, H + 0.06, 0]} r={0.05} c={YEL} />
  </group>);
};

// ===================================================================== фойе кинотеатра
const Poster: React.FC<{ p: V3; a: string; b: string; bg: string; fg: string; ic: string }> = ({ p, a, b, bg, fg, ic }) => (
  <group position={p}><Box p={[0, 0, -0.015]} s={[0.62, 0.88, 0.03]} c="#c8a24a" />
    <Sign p={[0, 0, 0.005]} w={0.55} h={0.8} text={ic} bg={bg} fg={fg} glow={0.4} sz={260} />
    <Sign p={[0, 0.3, 0.01]} w={0.53} h={0.13} text={a} bg={bg} fg={WHT} glow={0.5} sz={86} /><Sign p={[0, -0.3, 0.01]} w={0.53} h={0.13} text={b} bg={bg} fg={WHT} glow={0.5} sz={86} /></group>);
const Bulbs: React.FC<{ a: V3; b: V3; n: number }> = ({ a, b, n }) => {
  const s = useSec();
  return <>{Array.from({ length: n }, (_, i) => { const k = i / (n - 1), on = (i + Math.floor(s * 5)) % 3 ? 1.5 : 0.7;
    return <mesh key={i} position={[a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]}><sphereGeometry args={[0.025, 10, 8]} /><meshBasicMaterial color={[on, on * 0.85, on * 0.45]} toneMapped={false} /></mesh>; })}</>;
};
const PopMachine: React.FC<{ p: V3 }> = ({ p }) => {
  const s = useSec();
  return (<group position={p}>
    <Box p={[0, 0.06, 0]} s={[0.5, 0.12, 0.4]} c={RED} /><Box p={[0, 0.68, 0]} s={[0.5, 0.12, 0.4]} c={RED} />
    {[-1, 1].flatMap((a) => [-1, 1].map((b) => <Box key={a + "" + b} p={[a * 0.23, 0.37, b * 0.18]} s={[0.03, 0.5, 0.03]} c="#c8a24a" line={false} />))}
    <mesh position={[0, 0.37, -0.17]}><planeGeometry args={[0.45, 0.5]} /><meshBasicMaterial color={[1.1, 0.85, 0.45]} toneMapped={false} /></mesh>
    {Array.from({ length: 34 }, (_, i) => <Ball key={i} p={[((i * 7) % 10) * 0.044 - 0.2, 0.15 + (i % 3) * 0.045, ((i * 3) % 7) * 0.045 - 0.13]} r={0.035} c={i % 2 ? "#fff6d8" : "#ffe08a"} />)}
    {Array.from({ length: 7 }, (_, i) => { const k = (s * 1.4 + i * 0.37) % 1; return <Ball key={"j" + i} p={[Math.sin(i * 2.1) * 0.15, 0.22 + Math.sin(k * Math.PI) * 0.32, 0.05]} r={0.028} c="#fff6d8" />; })}
    <Sign p={[0, 0.68, 0.205]} w={0.46} h={0.1} text="POPCORN" bg={RED} fg={YEL} glow={0.6} sz={80} />
  </group>);
};
const Post: React.FC<{ p: V3 }> = ({ p }) => <group position={p}><Cyl p={[0, 0.015, 0]} r={0.12} h={0.03} c="#c8a24a" /><Cyl p={[0, 0.35, 0]} r={0.02} h={0.7} c="#c8a24a" rough={0.3} /><Ball p={[0, 0.72, 0]} r={0.045} c="#c8a24a" /></group>;
const Marquee: React.FC<{ keys: [number, string, string, string, number][] }> = ({ keys }) => {
  const s = useSec(); let k = keys[0]; for (const q of keys) if (s >= q[0]) k = q; const b = bonkAt(s, k[0], 0.25);
  return <group position={[0, 2.63, -1.9]} scale={[b, b, 1]}><Sign p={[0, 0, 0]} w={2.2} h={0.32} text={k[1]} bg={k[2]} fg={k[3]} glow={0.7} sz={k[4]} /></group>;
};
const Lobby: React.FC<{ sign?: [number, string, string, string, number][]; children?: React.ReactNode }> = ({ sign = [], children }) => (<>
  <Room wall="#3f6fb5" floor="#8a2f3a" wain="#2c4f8a" ceil="#ffe9c4" window={false} />
  <ambientLight intensity={0.55} />
  <pointLight position={[0, 2.4, 0.8]} intensity={3.4} decay={1.2} color="#fff2dc" />
  <pointLight position={[-1.9, 2.2, -0.8]} intensity={1.8} decay={1.3} color="#ffd9a8" /><pointLight position={[1.9, 2.2, -0.8]} intensity={1.8} decay={1.3} color="#ffd9a8" />
  {Array.from({ length: 30 }, (_, i) => (i + Math.floor(i / 6)) % 2 ? null : <Box key={i} p={[-2.5 + (i % 6), 0.004, -1.5 + Math.floor(i / 6)]} s={[1, 0.008, 1]} c="#a83a46" line={false} />)}
  {/* вывеска с лампочками */}
  <Box p={[0, 2.63, -1.95]} s={[2.5, 0.42, 0.06]} c={RED} /><Marquee keys={[[-1, "SNACK BAR", "#fff6dc", RED, 56], ...sign]} />
  <Bulbs a={[-1.2, 2.82, -1.9]} b={[1.2, 2.82, -1.9]} n={17} /><Bulbs a={[-1.2, 2.44, -1.9]} b={[1.2, 2.44, -1.9]} n={17} />
  {/* витрина-полка */}
  <Box p={[0, 1.9, -1.96]} s={[2.5, 0.92, 0.04]} c="#ffe08a" /><Box p={[0, SHELF - 0.02, -1.74]} s={[2.5, 0.05, 0.48]} c="#b8784a" />
  {/* стойка */}
  <Box p={[0, 0.31, -1.1]} s={[3.6, 0.62, 0.45]} c={RED} /><Box p={[0, 0.64, -1.1]} s={[3.7, 0.04, 0.52]} c="#fff6dc" />
  {Array.from({ length: 9 }, (_, i) => <Box key={i} p={[-1.6 + i * 0.4, 0.31, -0.865]} s={[0.2, 0.6, 0.01]} c="#fff6dc" line={false} />)}
  <PopMachine p={[-1.45, 0.66, -1.1]} />
  {["#2f6fd6", "#e46b2b", "#7cc243"].map((c, i) => <group key={c}><Cyl p={[1.25 + i * 0.16, 0.77, -1.0]} r={0.055} h={0.2} c={c} /><Cyl p={[1.27 + i * 0.16, 0.9, -1.0]} r={0.008} h={0.16} c={WHT} /></group>)}
  <Poster p={[-2.2, 1.55, -1.96]} a="SPACE" b="TACOS" bg="#4a3a7a" fg={YEL} ic="★" /><Poster p={[2.2, 1.55, -1.96]} a="LOVE" b="& SOCKS" bg="#ff5fa2" fg={WHT} ic="♥" />
  <Post p={[-1.5, 0, -0.1]} /><Post p={[1.5, 0, -0.1]} /><Post p={[-2.3, 0, -0.1]} /><Post p={[2.3, 0, -0.1]} />
  <Box p={[-1.9, 0.62, -0.1]} s={[0.8, 0.04, 0.04]} c="#8e1f2c" line={false} /><Box p={[1.9, 0.62, -0.1]} s={[0.8, 0.04, 0.04]} c="#8e1f2c" line={false} />
  <Plant p={[-2.65, 0, -1.6]} h={0.8} /><Plant p={[2.65, 0, -1.6]} h={0.8} /><Lamp p={[-1.1, 2.97, -0.2]} glow={1.3} /><Lamp p={[1.1, 2.97, -0.2]} glow={1.3} />
  {children}
</>);

// ===================================================================== зал
const Seat: React.FC<{ p: V3 }> = ({ p }) => (<group position={p}>
  <Box p={[0, 0.3, 0]} s={[0.5, 0.14, 0.42]} c="#b82f3c" /><Box p={[0, 0.62, -0.2]} s={[0.5, 0.6, 0.1]} c="#d64545" />{[-1, 1].map((k) => <Box key={k} p={[k * 0.28, 0.42, 0]} s={[0.06, 0.1, 0.4]} c="#2a2d33" />)}</group>);
const Hall: React.FC<{ children?: React.ReactNode }> = ({ children }) => (<>
  <Room wall="#5a3f8f" floor="#3a2a5f" wain="#46307a" ceil="#2f2350" window={false} />
  <ambientLight intensity={0.6} /><pointLight position={[0, 2.2, 1.2]} intensity={4} decay={1.2} color="#fff0d8" />
  {[0, 1].map((r) => <Box key={r} p={[0, 0.12 + r * 0.14, -1.05 - r * 0.75]} s={[6, 0.24 + r * 0.28, 0.75]} c="#4a357a" />)}
  {[0, 1].flatMap((r) => [-2, -1, 0, 1, 2].map((i) => <Seat key={r + "" + i} p={[i * 0.72 + r * 0.2, 0.24 + r * 0.28, -1.0 - r * 0.75]} />))}
  <Box p={[0, 2.15, -1.97]} s={[0.9, 0.4, 0.05]} c={INK} /><mesh position={[0, 2.15, -1.93]}><circleGeometry args={[0.12, 24]} /><meshBasicMaterial color={[1.8, 1.7, 1.3]} toneMapped={false} /></mesh>
  {[-1.7, 1.7].map((x) => <group key={x}><Sign p={[x, 2.2, -1.96]} w={0.5} h={0.2} text="EXIT" bg={GRN} fg={WHT} glow={0.9} sz={130} /></group>)}
  {[-2.4, -1.1, 1.1, 2.4].map((x) => <mesh key={x} position={[x, 1.75, -1.93]}><coneGeometry args={[0.12, 0.2, 16]} /><meshBasicMaterial color={[1.4, 1.0, 0.5]} toneMapped={false} /></mesh>)}
  <Rug p={[0, 0.006, 0.4]} s={[6, 1.1]} c={RED} /><Bulbs a={[-2.8, 0.05, -0.1]} b={[2.8, 0.05, -0.1]} n={25} />
  {children}
</>);
// предмет, едущий вместе с идущим героем
const Carry: React.FC<{ walk: K3[]; off: V3; children: React.ReactNode }> = ({ walk, off, children }) => {
  const s = useSec(); let [x, z] = [walk[walk.length - 1][1], walk[walk.length - 1][2]];
  if (s <= walk[0][0]) [x, z] = [walk[0][1], walk[0][2]];
  else for (let i = 1; i < walk.length; i++) if (s <= walk[i][0]) { const a = walk[i - 1], b = walk[i], q = (s - a[0]) / (b[0] - a[0]), k = q * q * (3 - 2 * q); x = a[1] + (b[1] - a[1]) * k; z = a[2] + (b[2] - a[2]) * k; break; }
  const mv = s < walk[walk.length - 1][0] ? Math.abs(Math.sin(s * 11)) * 0.05 : 0;
  return <group position={[x + off[0], off[1] + mv, z + off[2]]}>{children}</group>;
};

// ===================================================================== фотозона
const Softbox: React.FC<{ p: V3; ry: number }> = ({ p, ry }) => (<group position={p} rotation={[0, ry, 0]}><Cyl p={[0, 0.85, 0]} r={0.02} h={1.7} c={INK} /><Box p={[0, 1.8, 0]} s={[0.55, 0.55, 0.12]} c={INK} />
  <mesh position={[0, 1.8, 0.065]}><planeGeometry args={[0.48, 0.48]} /><meshBasicMaterial color={[1.15, 1.1, 1.0]} toneMapped={false} /></mesh></group>);
const Photo: React.FC<{ children?: React.ReactNode }> = ({ children }) => (<>
  <Room wall="#7fd6cf" floor="#e8b98a" wain="#4fb0a8" ceil="#ffffff" window={false} />
  <ambientLight intensity={0.6} /><pointLight position={[0, 2.2, 1.0]} intensity={3.6} decay={1.2} color="#fff6ea" />
  <Box p={[0, 1.35, -1.6]} s={[2.9, 2.3, 0.04]} c={YEL} /><Box p={[0, 0.01, -0.7]} s={[2.9, 0.02, 1.8]} c={YEL} line={false} />
  {Array.from({ length: 15 }, (_, i) => <Ball key={i} p={[-1.2 + (i % 5) * 0.6, 0.75 + Math.floor(i / 5) * 0.62, -1.575]} r={0.09} c={["#ff8fbf", "#ffffff", "#e46b2b"][i % 3]} s={[1, 1, 0.1]} />)}
  <Softbox p={[-1.75, 0, -0.9]} ry={0.5} /><Softbox p={[1.75, 0, -0.9]} ry={-0.5} />
  <Sign p={[0, 2.82, -1.55]} w={1.6} h={0.26} text="PHOTO CORNER" bg="#ff5fa2" fg={WHT} glow={0.5} sz={52} />
  <Balloons p={[-1.35, 1.0, -1.3]} /><Balloons p={[1.35, 1.0, -1.3]} cs={["#2fe0c8", "#ff5fa2", "#8e6bd6"]} />
  <Plant p={[-2.5, 0, -1.6]} h={0.9} /><Plant p={[2.5, 0, -1.6]} h={0.9} />
  <Frame p={[-2.2, 1.7, -1.97]} w={0.5} h={0.6} bg="#8e6bd6" fg={WHT} text="☺" sz={260} /><Frame p={[2.2, 1.7, -1.97]} w={0.5} h={0.6} bg={RED} fg={WHT} text="★" sz={260} />
  {children}
</>);
// рамка полароида вокруг пары
const Polaroid: React.FC<{ t: number }> = ({ t }) => {
  const s = useSec(); if (s < t) return null; const k = bonkAt(s, t, 0.12);
  return (<group position={[0, 0.92, 0.12]} rotation={[0, 0, -0.03]} scale={[k, k, 1]}>
    <Box p={[0, 0.84, 0]} s={[1.44, 0.08, 0.02]} c={WHT} /><Box p={[0, -0.72, 0]} s={[1.44, 0.34, 0.02]} c={WHT} />
    {[-1, 1].map((q) => <Box key={q} p={[q * 0.69, 0.12, 0]} s={[0.07, 1.5, 0.02]} c={WHT} line={false} />)}</group>);
};

// ===================================================================== лаборатория
const Bar: React.FC<{ x: number; t: number; v: number; c: string; txt: string; cap: string }> = ({ x, t, v, c, txt, cap }) => {
  const s = useSec(), h = Math.max(0.02, v * interpolate(s, [t - 0.25, t + 0.15], [0, 1], clamp) * bonkAt(s, t + 0.15, 0.1));
  return (<group position={[x, 1.45, -1.83]}>
    <Box p={[0, h / 2, 0]} s={[0.46, h, 0.1]} c={c} e={c} ei={0.25} />
    <Pop at={t} p={[0, h + 0.15, 0.03]} amt={0.5}><Sign p={[0, 0, 0]} w={0.5} h={0.24} text={txt} bg={WHT} fg={c} glow={0.6} sz={190} /></Pop>
    <Sign p={[0, -0.12, 0.03]} w={0.66} h={0.16} text={cap} bg={INK} fg={WHT} glow={0.5} sz={66} /></group>);
};
const Mag: React.FC<{ p: V3; c: string; t: string; rot?: V3 }> = ({ p, c, t, rot = [0, 0, 0] }) => (<group position={p} rotation={rot}><Box p={[0, 0, 0]} s={[0.27, 0.36, 0.02]} c={c} />
  <Sign p={[0, 0.11, 0.012]} w={0.25} h={0.09} text={t} bg={c} fg={WHT} glow={0.5} sz={130} /><Ball p={[0, -0.05, 0.012]} r={0.07} c={YEL} s={[1, 1, 0.1]} /></group>);
const Lab: React.FC<{ children?: React.ReactNode }> = ({ children }) => (<>
  <Room wall="#bfe3c4" floor="#d9e2ea" wain="#7cb68a" ceil="#ffffff" window={false} />
  <ambientLight intensity={0.55} /><pointLight position={[0, 2.3, 0.9]} intensity={3.4} decay={1.2} color="#ffffff" />
  <Lamp p={[-1, 2.97, -0.4]} glow={1.4} /><Lamp p={[1, 2.97, -0.4]} glow={1.4} />
  <Box p={[0, 1.72, -1.95]} s={[2.5, 1.65, 0.05]} c="#9aa3ad" /><Box p={[0, 1.72, -1.92]} s={[2.4, 1.55, 0.02]} c={WHT} line={false} />
  <Sign p={[0, 2.38, -1.9]} w={2.2} h={0.17} text="WHO PICKED THE EXPENSIVE ONE?" bg={WHT} fg={INK} glow={0.4} sz={26} />
  {/* стеллаж с журналами */}
  {[-2.1, 2.1].map((x, j) => <group key={x} position={[x, 0, -1.7]}><Box p={[0, 0.95, -0.1]} s={[1.0, 1.9, 0.06]} c="#b8784a" />
    {[0.35, 0.9, 1.45].map((y, r) => <group key={y}><Box p={[0, y - 0.2, 0]} s={[1.0, 0.04, 0.2]} c="#b8784a" />{[-0.3, 0, 0.3].map((q, i) => <Mag key={q} p={[q, y, 0]} c={["#d64545", "#2f6fd6", "#8e6bd6", "#e46b2b", "#3f8a4b"][(i + r * 2 + j) % 5]} t={["NEWS", "CATS", "FOOD", "CARS", "SPACE"][(i * 2 + r + j) % 5]} rot={[-0.15, 0, 0]} />)}</group>)}</group>)}
  <Box p={[1.25, 0.5, -0.9]} s={[0.8, 0.04, 0.5]} c={WHT} /><Box p={[1.25, 0.25, -0.9]} s={[0.6, 0.5, 0.3]} c="#9aa3ad" /><Monitor p={[1.3, 0.52, -0.95]} />
  <Box p={[-1.3, 0.5, -0.9]} s={[0.8, 0.04, 0.5]} c={WHT} /><Box p={[-1.3, 0.25, -0.9]} s={[0.6, 0.5, 0.3]} c="#9aa3ad" />
  {["#2fe0c8", "#ff5fa2", YEL].map((c, i) => <Cyl key={c} p={[-1.5 + i * 0.16, 0.62, -0.9]} r={0.05} h={0.2} c={c} rough={0.2} />)}
  <Plant p={[-2.7, 0, -0.6]} h={0.7} /><Plant p={[2.7, 0, -0.6]} h={0.7} />
  {children}
</>);

// ===================================================================== лимонадный ларёк с тремя стаканами
const Lemon: React.FC<{ p: V3; r: number; h: number }> = ({ p, r, h }) => (<group position={p}>
  <mesh position={[0, h / 2, 0]} castShadow><cylinderGeometry args={[r, r * 0.78, h, 24]} /><meshStandardMaterial color="#ffe34d" roughness={0.25} emissive="#ffd23f" emissiveIntensity={0.25} /></mesh>
  {[0, h].map((y) => <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[y ? r : r * 0.78, 0.009, 8, 24]} /><meshStandardMaterial color="#20180f" /></mesh>)}
  <Cyl p={[r * 0.3, h + 0.06, 0]} r={0.012} h={h * 0.5 + 0.1} c={RED} rot={[0, 0, -0.2]} /><Ball p={[-r * 0.85, h, 0.02]} r={r * 0.5} c="#f2e33a" s={[1, 1, 0.25]} /></group>);
const CUPS: [number, number, number][] = [[-0.56, 0.065, 0.14], [0.22, 0.085, 0.23], [0.6, 0.12, 0.33]];
const Stand3: React.FC<{ p: V3; show: number[]; tags: TagKeys[] }> = ({ p, show, tags }) => (<group position={p}>
  <Box p={[0, 0.27, 0]} s={[1.6, 0.54, 0.5]} c={YEL} /><Box p={[0, 0.56, 0]} s={[1.7, 0.04, 0.58]} c="#b8784a" />
  {[-1, 1].map((k) => <Box key={k} p={[k * 0.8, 1.05, -0.24]} s={[0.05, 1.6, 0.05]} c="#b8784a" />)}
  <Sign p={[0, 1.62, -0.2]} w={1.5} h={0.3} text="LEMONADE" bg={RED} fg={WHT} glow={0.4} sz={76} />
  {Array.from({ length: 7 }, (_, i) => <Box key={i} p={[-0.72 + i * 0.24, 1.86, -0.05]} s={[0.24, 0.05, 0.55]} c={i % 2 ? WHT : RED} rot={[0.35, 0, 0]} line={false} />)}
  {CUPS.map(([x, r, h], i) => <React.Fragment key={x}><Pop at={show[i]} p={[x, 0.58, 0.08]} amt={0.5}><Lemon p={[0, 0, 0]} r={r} h={h} /></Pop>
    <Flip p={[[-0.54, 0, 0.54][i], 0.28, 0.28]} w={0.46} h={0.26} keys={tags[i]} sz={150} /></React.Fragment>)}
</group>);

// ===================================================================== герои
const HERO = { body: "#e46b2b", hair: "spiky" as const };
const CLERK = { body: "#d64545", hair: "slick" as const, tie: "#ffd23f" };
const LOOKS = [{ body: "#4a90d9", hair: "bowl" as const }, { body: "#d65a7a", hair: "long" as const }, { body: "#8e6bd6", hair: "spiky" as const }, { body: "#f2c230", hair: "slick" as const }, { body: "#2f9e9a", hair: "long" as const }];
const start = (p: number) => Math.max(0, at(p, 0) - 0.1);
const S = [0, 1, 2, 3, 4, 5, 6, 7, 8].map(start).concat(END);
const tag = (t: number, txt: string): TagKeys => [[t, txt, WHT, INK]];
const shrug = (a: number, b: number, side: "f" | "b"): K3[] => { const r = side === "f" ? REST_F : REST_B, x = side === "f" ? -0.42 : 0.42; return [[a - 0.2, ...r], [a, x, HIP + 0.5], [b, x, HIP + 0.5], [b + 0.25, ...r]]; };

const C1: Actor = { pos: [-0.75, 0, -1.5], seed: 2, look: CLERK, expr: [[0, "grin"], [at(0, 4), "smug"], [at(0, 8), "nervous"], [at(0, 10), "laugh"]] };
const H1: Actor = { pos: [0.1, 0, -0.6], seed: 1, look: HERO,
  expr: [[0, "grin"], [at(0, 2), "neutral"], [at(0, 6), "realize"], [at(0, 8), "nervous"], [at(0, 10), "shock"]], handF: pointKeys(at(0, 6), -0.5, 1.3, 0.8, "f"), handB: up(at(0, 10), at(0, 10) + 0.8, "b") };
const H2: Actor = { pos: [0.05, 0, -0.3], seed: 1, look: HERO, walk: [[S[1], 1.5, -0.1], [S[1] + 1.1, 0.05, -0.3], [at(1, 14), 0.05, -0.3], [at(1, 17), -0.4, -0.5]],
  expr: [[S[1], "grin"], [at(1, 4), "proud"], [at(1, 6), "smug"], [at(1, 7), "neutral"], [at(1, 8), "realize"], [at(1, 9), "shock"], [at(1, 11), "terror"], [at(1, 13), "stern"], [at(1, 17), "smug"]],
  talk: [[at(1, 9), at(1, 12) + 0.5]], handF: [...shrug(at(1, 9), at(1, 12) + 0.3, "f"), ...pointKeys(at(1, 16) + 0.1, -0.7, 1.3, 1.6, "f").slice(1)], handB: shrug(at(1, 9), at(1, 12) + 0.3, "b") };
const C2: Actor = { pos: [0.95, 0, -1.5], seed: 2, look: CLERK, expr: [[S[1], "grin"], [at(1, 7), "proud"], [at(1, 9), "nervous"], [at(1, 11), "blank"], [at(1, 14), "stern"], [at(1, 17), "smug"]] };
const H3: Actor = { pos: [-0.4, 0, -0.5], seed: 1, look: HERO, walk: [[at(2, 6), -0.4, -0.6], [at(2, 8), 0.1, -0.6]],
  expr: [[S[2], "smug"], [at(2, 2), "realize"], [at(2, 5), "neutral"], [at(2, 6), "shock"], [at(2, 8), "realize"], [at(2, 11), "grin"], [at(2, 13), "laugh"]],
  handB: pointKeys(at(2, 8), 0.7, 1.3, 1.6, "b"), handF: up(at(2, 13), at(2, 13) + 0.8, "f"), talk: [[at(2, 6), at(2, 13) + 0.4]] };
const C3: Actor = { pos: [-0.95, 0, -1.5], seed: 2, look: CLERK, expr: [[S[2], "neutral"], [at(2, 4), "grin"], [at(2, 6), "smug"], [at(2, 10), "holdlaugh"]] };
const W4: K3[] = [[S[3], 1.5, 0.05], [at(3, 5), 0.0, 0.05]];
const H4: Actor = { pos: [0, 0, 0], seed: 1, look: HERO, walk: W4, expr: [[S[3], "grin"], [at(3, 5), "proud"], [at(3, 10), "laugh"], [at(3, 11), "smug"], [at(3, 13), "proud"], [at(3, 16), "grin"]],
  handF: [[0, -0.2, 0.62], [99, -0.2, 0.62]], handB: [[0, 0.2, 0.62], [at(3, 15), 0.2, 0.62], [at(3, 16), 0.42, HEAD_Z + 0.3], [99, 0.42, HEAD_Z + 0.3]] };
const A4: Actor[] = [[-0.72, 0], [0.0, 0], [0.74, 0], [-0.5, 1], [0.95, 1]].map(([x, r], i) => ({ pos: [x as number, 0.2 + (r as number) * 0.28, -0.92 - (r as number) * 0.75] as V3, seed: 30 + i, look: LOOKS[i],
  expr: [[S[3], "neutral"], [at(3, 3) + i * 0.15, "realize"], [at(3, 7) + i * 0.1, "shock"], [at(3, 11) + i * 0.15, "blank"], [at(3, 14) + i * 0.1, i % 2 ? "holdlaugh" : "stern"]] }));
const C5: Actor = { pos: [-0.28, 0, -0.65], seed: 2, look: CLERK, expr: [[S[4], "neutral"], [at(4, 2), "smug"], [at(4, 4), "stern"], [at(4, 6), "holdlaugh"], [at(4, 8), "smug"], [at(4, 13), "grin"], [at(4, 15), "laugh"]],
  handF: pointKeys(at(4, 2), 0.2, 1.5, 1.2, "f"), handB: pointKeys(at(4, 13), 0.9, 0.9, 1.2, "b"), shake: [[at(4, 3), at(4, 6)]], talk: [[at(4, 1), at(4, 6)], [at(4, 8), at(4, 15)]] };
const BL = at(5, 10);
const H6: Actor = { pos: [-0.36, 0, -0.35], seed: 1, look: HERO, expr: [[S[5], "grin"], [at(5, 4), "proud"], [BL, "grin"], [at(5, 11), "blank"], [at(5, 15), "nervous"], [at(5, 17), "realize"], [at(5, 19), "smug"], [at(5, 21), "proud"]],
  handF: up(at(5, 4), BL + 0.5, "f", 0.36), handB: pointKeys(at(5, 21), 0.8, 0.8, 1.2, "b") };
const F6: Actor = { pos: [0.4, 0, -0.35], seed: 4, look: { body: "#4a90d9", hair: "bowl" }, expr: [[S[5], "grin"], [at(5, 5), "proud"], [BL - 0.12, "sleep"], [at(5, 13), "realize"], [at(5, 16), "shock"], [at(5, 19), "stern"]],
  handB: up(at(5, 4), BL + 0.5, "b", 0.36) };
const P7: Actor = { pos: [0.0, 0, -0.8], seed: 5, look: { body: "#f6f3ea", hair: "slick", tie: "#2f6fd6", lanyard: true },
  expr: [[S[6], "proud"], [at(6, 2), "grin"], [at(6, 5), "smug"], [at(6, 8), "realize"], [at(6, 12), "shock"], [at(6, 14), "grin"], [at(6, 17), "neutral"], [at(6, 19), "realize"], [at(6, 19) + 0.7, "smug"]],
  handF: pointKeys(at(6, 12), -0.75, 0.8, 1.1, "f"), handB: pointKeys(at(6, 19), 0.75, 0.8, 0.9, "b"), talk: [[S[6], at(6, 5)], [at(6, 6), at(6, 16)]] };
const ST: V3 = [-1.6, 0, -1.1];
const H8: Actor = { pos: [-1.75, 0, -1.6], seed: 1, look: HERO, expr: [[S[7], "grin"], [at(7, 7), "proud"], [at(7, 10), "neutral"], [at(7, 12), "grin"], [at(7, 13), "smug"], [at(7, 15), "holdlaugh"], [at(7, 17), "smug"]],
  handF: up(at(7, 5), at(7, 8), "f"), handB: up(at(7, 5), at(7, 8), "b") };
const H9: Actor = { ...H8, expr: [[S[8], "smug"], [at(8, 1), "proud"], [at(8, 4), "grin"], [at(8, 8), "laugh"], [at(8, 8) + 1.0, "smug"]], handF: up(at(8, 8), at(8, 8) + 1.0, "f"), handB: undefined };
const QP: [number, number][] = [[-0.5, -0.75], [0.0, -1.6], [0.58, -2.5], [1.28, -3.5], [2.0, -4.4]];
const Q9: Actor[] = QP.map(([x, z], i) => ({ pos: [x, 0, z] as V3, seed: 10 + i, look: LOOKS[i % 5], handF: [[0, -0.12, 0.6], [99, -0.12, 0.6]], handB: [[0, 0.12, 0.6], [99, 0.12, 0.6]],
  expr: [[S[8], "neutral"], [at(8, 2) + i * 0.1, "grin"], [at(8, 5) + i * 0.1, "proud"], [at(8, 8) + i * 0.12, i % 2 ? "laugh" : "smug"], [at(8, 8) + 1.1 + i * 0.1, "grin"]] }));
const Flash: React.FC<{ t: number }> = ({ t }) => { const f = useCurrentFrame() / VFPS + S[5]; return <AbsoluteFill style={{ backgroundColor: "white", opacity: interpolate(f, [t - 0.06, t, t + 0.35], [0, 0.9, 0], clamp) }} />; };

type Shot = { t0: number; t1: number; cam: CamKey[]; focus: V3; light?: LightPreset; bg?: string; body: React.ReactNode; over?: React.ReactNode };
const cam2 = (i: number, a: V3, b: V3, la: V3, lb: V3, f = 74, g = 72): CamKey[] => [[S[i], a, la, f], [S[i + 1], b, lb, g]];
const SKY = "#9fd3ff", F0: V3 = [0, 1, -1];
const SHOTS: Shot[] = [
  { t0: S[0], t1: S[1], focus: F0, cam: cam2(0, [0.1, 1.45, 1.75], [-0.02, 1.46, 1.5], [0, 1.45, -1.4], [-0.04, 1.52, -1.4]), body: <Lobby sign={[[at(0, 10), "IT'S A TRAP!", RED, WHT, 62]]}>
    <Slot k="S" tag={tag(0, "$4")} /><Slot k="M" tag={[[0, "$7.50", WHT, INK], [at(0, 6), "$7.50", YEL, RED]]} bonks={[at(0, 6)]}><Cage t={at(0, 10)} /></Slot><Slot k="L" tag={tag(0, "$8")} />
    {D([C1, H1])}</Lobby> },
  { t0: S[1], t1: S[2], focus: F0, cam: cam2(1, [0.3, 1.42, 1.85], [-0.05, 1.42, 1.5], [0.05, 1.4, -1.4], [-0.05, 1.42, -1.4], 76, 74), body: <Lobby sign={[[at(1, 9), "8 BUCKS?!", RED, WHT, 66], [at(1, 11), "FOR CORN?!", RED, WHT, 66], [at(1, 13), "SNACK BAR", "#fff6dc", RED, 56]]}>
    <Slot k="S" tag={tag(at(1, 6), "$4")} show={at(1, 5)} bonks={[at(1, 17)]} /><Slot k="L" tag={[[at(1, 8), "$8", WHT, INK], [at(1, 9), "$8", RED, WHT]]} show={at(1, 7)} />
    {D([C2, H2])}</Lobby> },
  { t0: S[2], t1: S[3], focus: F0, cam: cam2(2, [-0.15, 1.42, 1.6], [0.08, 1.44, 1.5], [-0.05, 1.44, -1.4], [0.06, 1.48, -1.4]), body: <Lobby sign={[[at(2, 10), "ONLY +50¢", YEL, RED, 66]]}>
    <Slot k="S" tag={tag(0, "$4")} /><Slot k="M" show={at(2, 4) - 0.1} tag={[[at(2, 5), "$7.50", YEL, INK]]} /><Slot k="L" tag={[[0, "$8", WHT, INK], [at(2, 8), "$8", "#7cc243", WHT]]} bonks={[at(2, 8)]} />
    {D([C3, H3])}</Lobby> },
  { t0: S[3], t1: S[4], focus: F0, cam: cam2(3, [0.35, 1.32, 2.0], [-0.1, 1.28, 1.8], [0.1, 1.15, -0.9], [0, 1.18, -0.9]), body: <Hall>{D(A4)}{D([H4])}
    <Carry walk={W4} off={[0, 0.2, 0.2]}><Bucket r={0.24} h={0.36} letter="L" /></Carry>
    <Pop at={at(3, 16)} p={[0, 1.72, 0]} amt={0.6}><Sign p={[0, 0, 0]} w={0.78} h={0.22} text="GENIUS" bg={YEL} fg={INK} glow={0.8} sz={100} /></Pop></Hall> },
  { t0: S[4], t1: S[5], focus: F0, cam: cam2(4, [-0.35, 1.45, 1.55], [0.08, 1.44, 1.45], [-0.1, 1.44, -1.4], [0.1, 1.46, -1.4]), body: <Lobby sign={[[at(4, 6), "DECOY", INK, YEL, 70], [at(4, 15), "LARGE = CHEAP!", GRN, WHT, 50]]}>
    <Slot k="S" tag={tag(0, "$4")} /><Slot k="M" dusty bonks={[at(4, 2)]} tag={[[0, "$7.50", WHT, INK], [at(4, 6), "NOPE", INK, WHT]]} /><Slot k="L" tag={[[0, "$8", WHT, INK], [at(4, 13), "$8", YEL, RED]]} bonks={[at(4, 13)]} />
    {D([C5])}</Lobby> },
  { t0: S[5], t1: S[6], focus: F0, cam: cam2(5, [0.1, 1.2, 2.25], [0, 1.15, 1.95], [0, 1.12, -0.6], [0, 1.1, -0.6], 72, 70), over: <Flash t={BL} />, body: <Photo>{D([H6, F6])}<Polaroid t={BL + 0.05} />
    <Flip p={[-0.36, 1.5, -0.3]} w={0.46} h={0.2} sz={150} keys={[[at(5, 11), "6/10", WHT, INK], [at(5, 15), "6/10", "#c9ccd1", INK], [at(5, 21), "6/10 ★", YEL, RED]]} />
    <Flip p={[0.4, 1.5, -0.3]} w={0.46} h={0.2} sz={150} keys={[[at(5, 18), "2/10", RED, WHT]]} /></Photo> },
  { t0: S[6], t1: S[7], focus: F0, cam: cam2(6, [-0.2, 1.42, 1.8], [0.1, 1.44, 1.5], [0, 1.45, -1.3], [0.02, 1.5, -1.3]), body: <Lab>
    {["NEWS", "CATS", "FOOD"].map((t, i) => <Pop key={t} at={at(6, 4) + i * 0.12} until={at(6, 8)} p={[-0.6 + i * 0.6, 1.75, -1.7]} amt={0.5}><group scale={1.5}><Mag p={[0, 0, 0]} c={[RED, "#2f6fd6", "#8e6bd6"][i]} t={t} /></group></Pop>)}
    <Bar x={-0.5} t={at(6, 12)} v={0.56} c={RED} txt="84%" cap="WITH DECOY" /><Bar x={0.5} t={at(6, 19)} v={0.213} c="#2f6fd6" txt="32%" cap="NO DECOY" />{D([P7])}</Lab> },
  { t0: S[7], t1: S[8], focus: F0, bg: SKY, cam: cam2(7, [-0.75, 1.3, 1.25], [-1.35, 1.2, 0.85], [-1.45, 0.72, -1.4], [-1.55, 0.62, -1.4], 76, 76), body: <Street>
    <Stand3 p={ST} show={[at(7, 9), at(7, 15), at(7, 11)]} tags={[tag(at(7, 10), "$1"), [[at(7, 17), "$2.90", YEL, RED]], tag(at(7, 12), "$3")]} /><Balloons p={[-2.4, 1.7, -1.3]} />{D([H8])}</Street> },
  { t0: S[8], t1: S[9], focus: F0, bg: "#ffd9b0", cam: cam2(8, [-1.15, 1.4, 1.9], [-0.9, 1.45, 2.3], [-0.85, 0.82, -1.8], [-0.75, 0.82, -1.8], 74, 76), body: <Street>
    <Stand3 p={ST} show={[0, 0, 0]} tags={[tag(0, "$1"), [[0, "$2.90", YEL, RED], [at(8, 8) + 0.7, "NOPE", INK, WHT]], [[0, "$3", WHT, INK], [at(8, 8), "$3", "#7cc243", WHT]]]} /><Balloons p={[-2.4, 1.7, -1.3]} />
    {D(Q9)}{QP.map(([x, z], i) => <Pop key={i} at={at(8, 6) + i * 0.1} p={[x - 0.02, 0.4, z + 0.12]} amt={0.5}><Lemon p={[0, 0, 0]} r={0.12} h={0.3} /></Pop>)}{D([H9])}</Street> },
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
      const from = RF(s.t0), to = RF(s.t1);
      return (<Sequence key={i} from={from} durationInFrames={to - from}>
        <Scene3D t0={from / VFPS} cam={s.cam} focus={s.focus} light={s.light} bg={s.bg}>{s.body}</Scene3D>{s.over}
      </Sequence>);
    })}
    <Caption />
  </AbsoluteFill>
);
