// РОЛИК «Почему хот-дог в Costco стоит $1.50 с 1985 года». Все ключи привязаны к словам голоса: at(абзац, слово).
// Голос и музыка сводятся в .github/workflows/render.yml — здесь только картинка и субтитры.
import React, { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, Sequence, interpolate, spring, staticFile, useCurrentFrame } from "remotion";
import { loadFont } from "@remotion/fonts";
import plan from "./plan.json";
import { FPS, VFPS, Scene3D, Room, Box, Sign, Plant, Clock, Doodle, Actor, Shelf,
  pointKeys, bonkAt, useSec, canvasTex, HIP, HEAD_Z, REST_F, REST_B, LightPreset } from "./kit";
import { Cyl, Ball, Rug, Pop, Flip, up, D, Frame, Balloons, Cloud, Tree, House, Car, Bush, StreetLamp, V3, K3, clamp } from "./sets";
import { Bunting, HangLamp, Confetti, Cursor } from "./town";
import { at, END } from "./timing";

const fontFamily = "Montserrat";
loadFont({ family: fontFamily, url: staticFile("fonts/montserrat-latin-900-normal.woff2"), weight: "900" });
const RED = "#d64545", YEL = "#ffd23f", INK = "#1d1f23", WHT = "#ffffff", GRN = "#3f8a4b", BLU = "#2f5fb8", CASH = "#5fb05a";
type Keys = [number, string, string, string][];
const rnd = (i: number) => { const v = Math.sin(i * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };

// ===================================================================== еда
// хот-дог: булка + сосиска + горчица зигзагом. Лежит вдоль оси x.
const HotDog: React.FC<{ p: V3; k?: number; rot?: V3 }> = ({ p, k = 1, rot = [0, 0, 0] }) => (
  <group position={p} scale={k} rotation={rot}>
    {[-1, 1].map((s) => <mesh key={s} position={[0, 0, s * 0.032]} rotation={[0, 0, Math.PI / 2]} castShadow><capsuleGeometry args={[0.04, 0.2, 6, 14]} /><meshStandardMaterial color="#e8b26a" roughness={0.7} /></mesh>)}
    <mesh position={[0, 0.03, 0]} rotation={[0, 0, Math.PI / 2]} castShadow><capsuleGeometry args={[0.032, 0.27, 6, 14]} /><meshStandardMaterial color="#b8452e" roughness={0.45} /></mesh>
    {Array.from({ length: 7 }, (_, i) => <Box key={i} p={[-0.12 + i * 0.04, 0.064, 0]} s={[0.045, 0.012, 0.016]} rot={[0, i % 2 ? 0.6 : -0.6, 0]} c={YEL} line={false} />)}
  </group>);
// стакан газировки с крышкой и трубочкой
const Soda: React.FC<{ p: V3; k?: number }> = ({ p, k = 1 }) => (
  <group position={p} scale={k}>
    <mesh position={[0, 0.12, 0]} castShadow><cylinderGeometry args={[0.075, 0.058, 0.24, 24]} /><meshStandardMaterial color={RED} roughness={0.5} /></mesh>
    <mesh position={[0, 0.12, 0]}><cylinderGeometry args={[0.0755, 0.068, 0.06, 24]} /><meshStandardMaterial color={WHT} /></mesh>
    <Cyl p={[0, 0.25, 0]} r={0.08} h={0.02} c={WHT} /><Cyl p={[0.02, 0.33, 0]} r={0.008} h={0.16} c={YEL} rot={[0, 0, -0.2]} />
  </group>);
const Combo: React.FC<{ p: V3; k?: number }> = ({ p, k = 1 }) => (<group position={p} scale={k}><Box p={[0, 0.01, 0]} s={[0.5, 0.02, 0.3]} c="#c9a36b" /><HotDog p={[-0.08, 0.06, 0.02]} /><Soda p={[0.17, 0.02, -0.03]} k={0.8} /></group>);

// ===================================================================== деньги и карта
const cashTex = () => canvasTex(256, 128, (g) => { g.fillStyle = "#6cc067"; g.fillRect(0, 0, 256, 128); g.strokeStyle = "#1f4a24"; g.lineWidth = 12; g.strokeRect(0, 0, 256, 128);
  g.fillStyle = "#fffbe6"; g.fillRect(88, 0, 80, 128); g.strokeRect(88, 0, 80, 128); g.fillStyle = "#2b6b33"; g.font = "900 84px Arial Black, Arial"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("$", 128, 68); });
const Stacks: React.FC<{ ps: [number, number, number, number][]; s?: V3 }> = ({ ps, s = [0.26, 0.09, 0.13] }) => {
  const m = useMemo(() => { const g = new THREE.BoxGeometry(...s), mt = new THREE.MeshStandardMaterial({ map: cashTex(), roughness: 0.75 }), im = new THREE.InstancedMesh(g, mt, ps.length), o = new THREE.Object3D();
    ps.forEach(([x, y, z, r], i) => { o.position.set(x, y, z); o.rotation.set(0, r, 0); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }); im.castShadow = im.receiveShadow = true; im.frustumCulled = false; return im; }, []);
  return <primitive object={m} />;
};
// столбик из пачек, растёт с grow[0] до grow[1]
const Brick: React.FC<{ p: V3; nx: number; ny: number; nz: number; grow?: [number, number] }> = ({ p, nx, ny, nz, grow }) => { const s = useSec(), k = grow ? Math.max(0.001, interpolate(s, grow, [0, 1], clamp)) : 1;
  const ps = useMemo(() => { const o: [number, number, number, number][] = []; for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) for (let z = 0; z < nz; z++) o.push([(x - (nx - 1) / 2) * 0.265, 0.045 + y * 0.092, (z - (nz - 1) / 2) * 0.135, (rnd(x + y * 9 + z * 5) - 0.5) * 0.08]); return o; }, []);
  return <group position={p} scale={[1, k, 1]} visible={k > 0.01}><Stacks ps={ps} /></group>; };
const cardTex = () => canvasTex(512, 320, (g) => { g.fillStyle = WHT; g.fillRect(0, 0, 512, 320); g.fillStyle = RED; g.fillRect(0, 0, 512, 92); g.fillStyle = BLU; g.fillRect(0, 92, 512, 26);
  g.fillStyle = WHT; g.font = "900 64px Arial Black, Arial"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("MEMBER", 256, 50);
  g.fillStyle = "#e8eef5"; g.fillRect(36, 150, 120, 140); g.strokeStyle = INK; g.lineWidth = 6; g.strokeRect(36, 150, 120, 140);
  g.fillStyle = "#f5f1ea"; g.beginPath(); g.arc(96, 205, 34, 0, 7); g.fill(); g.stroke(); g.fillStyle = "#e46b2b"; g.fillRect(64, 248, 64, 42);
  g.fillStyle = INK; g.font = "900 40px Arial Black, Arial"; g.textAlign = "left"; g.fillText("GOLD STAR", 180, 190); g.font = "700 30px Arial"; g.fillText("$65 / year", 180, 240); g.fillText("No. 1985 0150", 180, 280);
  g.strokeStyle = INK; g.lineWidth = 14; g.strokeRect(0, 0, 512, 320); });
const Card: React.FC<{ p: V3; k?: number; spin?: number; rz?: number }> = ({ p, k = 1, spin = 0, rz = 0 }) => { const s = useSec(), tex = useMemo(cardTex, []);
  return (<group position={p} scale={k} rotation={[0, spin ? Math.sin(s * spin) * 0.45 : 0, rz]}><Box p={[0, 0, -0.006]} s={[0.58, 0.37, 0.01]} c={INK} line={false} />
    <mesh><planeGeometry args={[0.56, 0.35]} /><meshStandardMaterial map={tex} emissive="#ffffff" emissiveMap={tex} emissiveIntensity={0.45} /></mesh></group>); };
const Sparkle: React.FC<{ p: V3; r: number }> = ({ p, r }) => { const s = useSec(); return <group position={p}>{Array.from({ length: 8 }, (_, i) => { const a = i * 0.8 + s * 0.8, k = 0.5 + 0.5 * Math.sin(s * 7 + i * 2); return <mesh key={i} position={[Math.cos(a) * r, Math.sin(a * 1.7) * r * 0.7, 0.15]} rotation={[0, 0, Math.PI / 4]} scale={0.3 + k}><planeGeometry args={[0.04, 0.04]} /><meshBasicMaterial color={[1.6, 1.5, 0.9]} toneMapped={false} /></mesh>; })}</group>; };
const Pow: React.FC<{ t: number; p: V3; text: string; rz?: number; w?: number; bg?: string; fg?: string; until?: number; sz?: number }> = ({ t, p, text, rz = 0, w = 0.5, bg = YEL, fg = RED, until, sz = 96 }) =>
  <Pop at={t} until={until ?? t + 1.2} p={p} amt={0.6}><group rotation={[0, 0, rz]}><Box p={[0, 0, -0.02]} s={[w + 0.05, 0.22, 0.02]} c={INK} /><Sign p={[0, 0, 0]} w={w} h={0.17} text={text} bg={bg} fg={fg} glow={0.7} sz={sz} /></group></Pop>;
// красный крест «нет»
const Nope: React.FC<{ t: number; p: V3; k?: number }> = ({ t, p, k = 1 }) => <Pop at={t} p={p} amt={0.6}><group scale={k}>{[1, -1].map((r) => <Box key={r} p={[0, 0, 0]} s={[0.5, 0.08, 0.03]} rot={[0, 0, r * 0.78]} c={RED} e={RED} ei={0.4} />)}</group></Pop>;


// подвесная вывеска на тросах (качается)
const HangSign: React.FC<{ p: V3; text: string; bg: string }> = ({ p, text, bg }) => { const s = useSec();
  return (<group position={p} rotation={[0, 0, Math.sin(s * 1.3 + p[0]) * 0.04]}>{[-0.32, 0.32].map((x) => <Box key={x} p={[x, 0.45, 0]} s={[0.01, 0.9, 0.01]} c={INK} line={false} />)}
    <Box p={[0, 0, -0.01]} s={[0.9, 0.26, 0.03]} c={INK} /><Sign p={[0, 0, 0.01]} w={0.86} h={0.22} text={text} bg={bg} fg={WHT} glow={0.6} sz={64} /></group>); };
// бутылка соуса
const Bottle: React.FC<{ p: V3; c: string; k?: number }> = ({ p, c, k = 1 }) => (<group position={p} scale={k}>
  <mesh position={[0, 0.16, 0]} castShadow><cylinderGeometry args={[0.07, 0.08, 0.32, 18]} /><meshStandardMaterial color={c} roughness={0.35} /></mesh>
  <mesh position={[0, 0.36, 0]}><coneGeometry args={[0.07, 0.1, 18]} /><meshStandardMaterial color={WHT} /></mesh><Cyl p={[0, 0.16, 0]} r={0.081} h={0.12} c={WHT} /></group>);
// паллета с товаром: туалетная бумага или кетчуп/горчица
const Pallet: React.FC<{ p: V3; kind: "tp" | "sauce" }> = ({ p, kind }) => (<group position={p}>
  <Box p={[0, 0.06, 0]} s={[0.9, 0.12, 0.9]} c="#c98a4b" />
  {kind === "tp" ? Array.from({ length: 12 }, (_, i) => <group key={i}><Cyl p={[-0.3 + (i % 3) * 0.3, 0.29 + Math.floor(i / 6) * 0.34, -0.15 + (Math.floor(i / 3) % 2) * 0.3]} r={0.14} h={0.32} c={WHT} /><Cyl p={[-0.3 + (i % 3) * 0.3, 0.29 + Math.floor(i / 6) * 0.34, -0.15 + (Math.floor(i / 3) % 2) * 0.3]} r={0.142} h={0.1} c="#5aa0ff" /></group>)
    : Array.from({ length: 12 }, (_, i) => <Bottle key={i} p={[-0.3 + (i % 4) * 0.2, 0.12 + Math.floor(i / 8) * 0.0, -0.25 + Math.floor(i / 4) * 0.25]} c={i % 2 ? RED : YEL} />)}
  <Sign p={[0, 0.06, 0.455]} w={0.7} h={0.1} text={kind === "tp" ? "30 ROLLS" : "KETCHUP + MUSTARD"} bg={YEL} fg={INK} glow={0.4} sz={kind === "tp" ? 70 : 40} /></group>);
// неоновые лампочки по периметру
const Bulbs: React.FC<{ a: V3; b: V3; n: number }> = ({ a, b, n }) => { const s = useSec();
  return <>{Array.from({ length: n }, (_, i) => { const k = i / (n - 1), on = (i + Math.floor(s * 5)) % 3 ? 1.6 : 0.7;
    return <mesh key={i} position={[a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]}><sphereGeometry args={[0.025, 10, 8]} /><meshBasicMaterial color={[on, on * 0.85, on * 0.45]} toneMapped={false} /></mesh>; })}</>; };

// ===================================================================== склад-магазин (общая основа)
const RackRow: React.FC<{ p: V3; w?: number; ry?: number }> = ({ p, w = 2.2, ry = 0 }) => {
  const cs = ["#c98a4b", "#e8d2a8", "#d64545", "#2f6fd6", "#7cc243", "#ffd23f", "#e46b2b", "#8e6bd6"];
  return (<group position={p} rotation={[0, ry, 0]}>
    {[-w / 2, 0, w / 2].map((x) => <Box key={x} p={[x, 1.4, 0]} s={[0.07, 2.8, 0.07]} c="#e46b2b" />)}
    {[0.05, 0.95, 1.85, 2.7].map((y) => <Box key={y} p={[0, y, 0]} s={[w + 0.08, 0.07, 0.62]} c="#2f6fd6" />)}
    {[0.1, 1.0, 1.9].flatMap((y, r) => Array.from({ length: 6 }, (_, i) => { const h = 0.34 + rnd(i * 7 + r) * 0.4, bw = w / 6 - 0.05;
      return <Box key={y + "_" + i} p={[-w / 2 + bw / 2 + 0.04 + i * (w / 6), y + h / 2 + 0.03, 0]} s={[bw, h, 0.5]} c={cs[(i * 3 + r * 5) % 8]} />; }))}
  </group>);
};
const Warehouse: React.FC<{ title?: string; children?: React.ReactNode }> = ({ title = "WAREHOUSE", children }) => (<>
  <Room w={7} d={5} h={3.4} wall="#f7f9fc" floor="#dfe3ea" wain="#5aa0ff" ceil="#ffffff" window={false} />
  <ambientLight intensity={1.0} /><hemisphereLight args={["#ffffff", "#ffe9c4", 0.8]} /><pointLight position={[0, 2.9, 0.8]} intensity={4.2} decay={1.2} color="#fff8ea" />
  {/* праздничные флажки, подвесные вывески, шарики */}
  <Bunting a={[-3.3, 3.25, -1.6]} b={[3.3, 3.25, -1.6]} n={24} sag={0.22} size={0.13} /><Bunting a={[-3.3, 3.25, 0.2]} b={[3.3, 3.25, 0.2]} n={24} sag={0.18} size={0.12} />
  <HangSign p={[-1.9, 2.55, -1.0]} text="BULK SAVINGS" bg={GRN} /><HangSign p={[1.9, 2.55, -1.0]} text="LOW PRICES" bg={"#ff5fa2"} />
  <Balloons p={[-3.1, 1.6, -2.0]} cs={[YEL, "#ff5fa2", "#2fe0c8"]} /><Balloons p={[3.1, 1.6, -2.0]} cs={[RED, YEL, BLU]} />
  <Pallet p={[-3.0, 0, -0.9]} kind="tp" /><Pallet p={[3.0, 0, -0.9]} kind="sauce" />
  {[-2.2, 0, 2.2].flatMap((x) => [-1.2, 0.6].map((z) => <Box key={x + "" + z} p={[x, 3.34, z]} s={[1.4, 0.04, 0.16]} c="#fffbe8" e="#fffbe8" ei={1.2} line={false} />))}
  <Box p={[0, 3.32, -2.45]} s={[7, 0.12, 0.04]} c={RED} line={false} /><Box p={[0, 3.22, -2.45]} s={[7, 0.05, 0.04]} c={BLU} line={false} />
  <RackRow p={[-2.2, 0, -2.1]} /><RackRow p={[2.2, 0, -2.1]} />
  <Sign p={[0, 2.98, -2.44]} w={1.9} h={0.34} text={title} bg={RED} fg={WHT} glow={0.5} sz={64} />
  {children}</>);

// фудкорт у выхода
const Umbrella: React.FC<{ p: V3; c: string }> = ({ p, c }) => (<group position={p}>
  <Box p={[0, 0.72, 0]} s={[0.8, 0.04, 0.8]} c={WHT} /><Cyl p={[0, 0.36, 0]} r={0.04} h={0.72} c="#9aa3ad" /><Cyl p={[0, 1.2, 0]} r={0.02} h={0.95} c="#9aa3ad" />
  <mesh position={[0, 1.72, 0]}><coneGeometry args={[0.7, 0.28, 8]} /><meshStandardMaterial color={c} roughness={0.6} /></mesh>
  {[-0.55, 0.55].map((x) => <Box key={x} p={[x, 0.24, 0]} s={[0.25, 0.04, 0.7]} c={WHT} />)}</group>);
const Court: React.FC<{ menu?: Keys; price?: Keys; children?: React.ReactNode }> = ({ menu = [[-9, "1/4 LB ALL-BEEF HOT DOG", WHT, RED]], price = [[-9, "$1.50", YEL, RED]], children }) => (<Warehouse title="FOOD COURT">
  {/* стойка */}
  <Box p={[0, 0.5, -1.35]} s={[2.6, 1.0, 0.5]} c={RED} /><Box p={[0, 1.02, -1.35]} s={[2.7, 0.05, 0.6]} c="#e8eef5" />
  <Box p={[0, 0.5, -1.095]} s={[2.4, 0.18, 0.01]} c={WHT} line={false} /><Sign p={[0, 0.5, -1.09]} w={1.2} h={0.16} text="ORDER HERE" bg={WHT} fg={BLU} glow={0.3} sz={80} />
  <Box p={[0, 1.98, -1.75]} s={[2.3, 1.1, 0.06]} c={INK} /><Sign p={[0, 2.44, -1.71]} w={2.15} h={0.14} text="KIRKLAND SIGNATURE" bg={RED} fg={WHT} glow={0.7} sz={40} /><Bulbs a={[-1.16, 2.56, -1.7]} b={[1.16, 2.56, -1.7]} n={18} /><Bulbs a={[-1.16, 1.42, -1.7]} b={[1.16, 1.42, -1.7]} n={18} />
  <Flip p={[0, 2.2, -1.71]} w={2.15} h={0.32} keys={menu} sz={38} /><Flip p={[0, 1.78, -1.71]} w={1.0} h={0.42} keys={price} sz={150} />
  {[-0.85, 0.85].map((x, i) => <Sign key={x} p={[x, 1.78, -1.71]} w={0.48} h={0.38} text={i ? "REFILLS!" : "20 OZ SODA"} bg={i ? "#e46b2b" : BLU} fg={WHT} glow={0.4} sz={i ? 90 : 76} />)}
  <Soda p={[-0.9, 1.05, -1.4]} k={0.9} /><Soda p={[-0.7, 1.05, -1.45]} k={0.9} /><HotDog p={[0.75, 1.1, -1.35]} k={1.1} /><HotDog p={[1.0, 1.1, -1.4]} k={1.1} />
  <Umbrella p={[-2.1, 0, -0.3]} c={RED} /><Umbrella p={[2.1, 0, -0.3]} c={BLU} /><Bottle p={[-0.35, 1.04, -1.4]} c={RED} k={0.7} /><Bottle p={[-0.2, 1.04, -1.42]} c={YEL} k={0.7} />
  <Balloons p={[-1.5, 1.3, -1.6]} cs={[RED, YEL, BLU]} /><Plant p={[3.0, 0, -1.2]} h={0.8} />
  {children}</Warehouse>);

// ===================================================================== доска цен 1985 → сегодня
const PriceRow: React.FC<{ y: number; name: string; c: string; a: string; b: Keys }> = ({ y, name, c, a, b }) => (<group position={[0, y, -2.4]}>
  <Sign p={[-0.72, 0, 0]} w={0.74} h={0.28} text={name} bg={c} fg={WHT} glow={0.4} sz={86} />
  <Sign p={[0.0, 0, 0]} w={0.6} h={0.28} text={a} bg={WHT} fg={INK} glow={0.4} sz={110} />
  <Sign p={[0.38, 0, 0.01]} w={0.13} h={0.28} text="→" bg={WHT} fg={INK} glow={0.4} sz={300} />
  <Flip p={[0.76, 0, 0.02]} w={0.6} h={0.28} keys={b} sz={110} /></group>);
const Board: React.FC<{ rows: [number, number, number]; children?: React.ReactNode }> = ({ rows, children }) => (<Warehouse title="PRICES">
  <Box p={[0, 1.55, -2.44]} s={[2.4, 1.75, 0.04]} c={INK} /><Box p={[0, 1.55, -2.42]} s={[2.3, 1.65, 0.02]} c="#2a3550" line={false} />
  <Sign p={[0.0, 2.22, -2.4]} w={0.6} h={0.2} text="1985" bg="#2a3550" fg={YEL} glow={0.5} sz={150} /><Sign p={[0.76, 2.22, -2.4]} w={0.6} h={0.2} text="TODAY" bg="#2a3550" fg={YEL} glow={0.5} sz={120} />
  <PriceRow y={1.82} name="GAS" c="#e46b2b" a="$1.20" b={[[-9, "?", WHT, INK], [rows[0], "x3", RED, WHT]]} />
  <PriceRow y={1.42} name="RENT" c="#8e6bd6" a="$375" b={[[-9, "?", WHT, INK], [rows[1], "x3", RED, WHT]]} />
  <PriceRow y={1.02} name="HOT DOG" c={RED} a="$1.50" b={[[-9, "?", WHT, INK], [rows[2], "$1.50", GRN, WHT]]} />
  {children}</Warehouse>);

// ===================================================================== касса
const Register: React.FC<{ p: V3; receipt?: [number, number] }> = ({ p, receipt }) => { const s = useSec(), L = receipt ? interpolate(s, receipt, [0.02, 1.05], clamp) : 0;
  const tex = useMemo(() => { const t = canvasTex(128, 512, (g) => { g.fillStyle = "#fffdf2"; g.fillRect(0, 0, 128, 512); g.fillStyle = "#9aa3ad"; for (let i = 0; i < 30; i++) g.fillRect(10, 10 + i * 17, 40 + (i * 37) % 60, 6); });
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1, 3); return t; }, []);
  return (<group position={p}>
    <Box p={[0, 0.45, 0]} s={[1.4, 0.9, 0.6]} c="#9aa3ad" /><Box p={[0, 0.92, 0]} s={[1.5, 0.04, 0.7]} c="#2a2d33" />
    <Box p={[0.45, 1.08, -0.05]} s={[0.36, 0.26, 0.3]} c="#2a2d33" /><Box p={[0.45, 1.3, -0.12]} s={[0.3, 0.18, 0.04]} c="#4ac0ff" e="#4ac0ff" ei={0.6} />
    {L > 0 ? <mesh position={[0.45, 1.2 - L / 2, 0.16]}><planeGeometry args={[0.14, L]} /><meshStandardMaterial map={tex} side={THREE.DoubleSide} /></mesh> : null}
    {L > 1.0 ? <mesh position={[0.45, 0.02, 0.16 + (L - 1.0) * 6]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.14, (L - 1.0) * 12 + 0.01]} /><meshStandardMaterial map={tex} side={THREE.DoubleSide} /></mesh> : null}
    <Sign p={[-0.3, 1.65, 0]} w={0.5} h={0.2} text="CHECKOUT" bg={BLU} fg={WHT} glow={0.5} sz={70} /><Cyl p={[-0.3, 1.3, 0]} r={0.015} h={0.5} c={INK} /></group>); };
const BigCart: React.FC<{ p: V3; ry?: number; full?: number }> = ({ p, ry = 0, full = 1 }) => { const cs = ["#d64545", "#2f6fd6", "#ffd23f", "#7cc243", "#e46b2b", "#8e6bd6", "#2fe0c8", "#c98a4b"];
  return (<group position={p} rotation={[0, ry, 0]}>
    <Box p={[0, 0.62, 0]} s={[0.95, 0.5, 0.6]} c="#c9ccd1" metal={0.5} r={0.3} /><Box p={[0, 0.25, 0]} s={[0.85, 0.04, 0.5]} c="#9aa3ad" />
    <Box p={[-0.52, 0.95, 0]} s={[0.05, 0.06, 0.6]} c={RED} />{[-1, 1].flatMap((a) => [-1, 1].map((b) => <Ball key={a + "" + b} p={[a * 0.38, 0.06, b * 0.24]} r={0.06} c={INK} />))}
    {Array.from({ length: Math.round(14 * full) }, (_, i) => <Box key={i} p={[-0.32 + (i % 4) * 0.21, 0.98 + Math.floor(i / 4) * 0.2, -0.12 + ((i * 3) % 3) * 0.12]} s={[0.18, 0.18 + rnd(i) * 0.12, 0.16]} rot={[0, rnd(i + 4) - 0.5, rnd(i + 9) * 0.3 - 0.15]} c={cs[i % 8]} />)}
    {full > 0.6 ? <><Box p={[0.1, 1.72, 0]} s={[0.55, 0.35, 0.4]} c="#e8d2a8" /><Sign p={[0.1, 1.72, 0.205]} w={0.42} h={0.14} text={'TV 65"'} bg={WHT} fg={INK} glow={0.3} sz={80} /></> : null}</group>); };

// ===================================================================== фабрика
const Factory: React.FC<{ children?: React.ReactNode }> = ({ children }) => { const s = useSec(); return (<>
  <Room w={7} d={5} h={3.4} wall="#d9f7e2" floor="#cfd5dc" wain="#5aa860" ceil="#eef2f6" window={false} />
  <ambientLight intensity={1.0} /><hemisphereLight args={["#ffffff", "#ffe9c4", 0.8]} /><pointLight position={[0, 2.8, 0.9]} intensity={4.2} decay={1.2} color="#fff8ea" />
  <Sign p={[0, 2.75, -2.44]} w={1.9} h={0.32} text="HOT DOG FACTORY" bg={RED} fg={YEL} glow={0.5} sz={52} />
  {/* машина с трубами и конвейер */}
  <Box p={[-1.9, 0.9, -1.6]} s={[1.1, 1.8, 0.9]} c="#9aa3ad" metal={0.4} r={0.4} /><Box p={[-1.9, 1.3, -1.14]} s={[0.5, 0.3, 0.02]} c="#2a2d33" /><Sign p={[-1.9, 1.3, -1.12]} w={0.44} h={0.24} text="●●●" bg="#2a2d33" fg={["#7cc243", YEL, RED][Math.floor(s * 3) % 3]} glow={1.0} sz={110} />
  {[-2.2, -1.6].map((x) => <Cyl key={x} p={[x, 2.4, -1.6]} r={0.08} h={1.2} c="#c9ccd1" />)}
  <Box p={[0.3, 0.7, -1.4]} s={[3.6, 0.1, 0.5]} c="#2a2d33" />{[-1.2, 0, 1.2, 1.9].map((x) => <Box key={x} p={[x, 0.33, -1.4]} s={[0.08, 0.66, 0.4]} c="#9aa3ad" />)}
  {Array.from({ length: 12 }, (_, i) => { const x = ((s * 0.6 + i * 0.3) % 3.6) - 1.5; return <HotDog key={i} p={[x, 0.8, -1.4]} k={0.9} rot={[0, 0.2, 0]} />; })}
  {[[2.5, 0.3], [2.5, 0.9], [-2.9, 0.3]].map(([x, y], i) => <group key={i}><Box p={[x, y, -1.3]} s={[0.9, 0.6, 0.7]} c="#c98a4b" /><Sign p={[x, y, -0.94]} w={0.8} h={0.16} text="KIRKLAND SIGNATURE" bg={RED} fg={WHT} glow={0.4} sz={36} /></group>)}<Bottle p={[1.3, 0.75, -1.15]} c={RED} k={0.9} /><Bottle p={[1.45, 0.75, -1.15]} c={YEL} k={0.9} />
  {[0.6, 1.6].map((x) => <HangLamp key={x} p={[x - 1, 2.6, -0.8]} len={0.4} c={YEL} />)}<Bunting a={[-3.2, 3.1, -1.9]} b={[3.2, 3.1, -1.9]} n={20} sag={0.18} size={0.12} />
  {children}</>); };

// ===================================================================== улица с билбордом
const Billboard: React.FC<{ keys: Keys }> = ({ keys }) => (<group position={[0.1, 0, -2.6]}>
  {[-1, 1].map((k) => <Box key={k} p={[k * 0.7, 1.2, 0]} s={[0.1, 2.4, 0.1]} c="#9aa3ad" />)}
  <Box p={[0, 2.45, 0]} s={[1.9, 1.15, 0.1]} c={INK} /><Flip p={[0, 2.6, 0.07]} w={1.78} h={0.62} keys={keys} sz={96} />
  <Sign p={[0, 2.06, 0.07]} w={1.78} h={0.2} text="SINCE 1985" bg={RED} fg={WHT} glow={0.6} sz={80} /><HotDog p={[0, 3.25, 0.05]} k={4.5} /><Bulbs a={[-0.95, 3.03, 0.07]} b={[0.95, 3.03, 0.07]} n={16} /></group>);
const Street: React.FC<{ keys: Keys; children?: React.ReactNode }> = ({ keys, children }) => (<>
  <ambientLight intensity={0.8} /><Box p={[0, -0.05, -8]} s={[30, 0.1, 26]} c="#7cc243" line={false} r={0.9} />
  <Box p={[0, 0.005, -0.4]} s={[30, 0.02, 1.6]} c="#4a4f5a" line={false} />{Array.from({ length: 14 }, (_, i) => <Box key={i} p={[-7 + i * 1.1, 0.02, -0.4]} s={[0.5, 0.005, 0.08]} c={YEL} line={false} />)}
  <Box p={[0, 0.01, 0.75]} s={[30, 0.03, 0.7]} c="#d9d4c8" line={false} />
  <Billboard keys={keys} />
  <House p={[-3.6, 0, -4.4]} c="#f6e3b0" /><House p={[3.8, 0, -4.6]} c="#a8d8ff" roof="#3a4a6a" door={RED} /><House p={[-6.4, 0, -5.4]} c="#c9f2c9" roof="#2e7a3f" />
  <Tree p={[-2.0, 0, -2.4]} h={1.2} /><Tree p={[2.3, 0, -2.2]} h={1.3} /><Tree p={[-4.6, 0, -2.0]} /><Tree p={[5.2, 0, -2.5]} h={1.1} /><Bush p={[-1.3, 0, -1.6]} /><Bush p={[1.6, 0, -1.6]} />
  <StreetLamp p={[-1.9, 0, 0.6]} /><Car p={[-2.2, 0, -0.4]} c={BLU} rotY={Math.PI / 2} /><Car p={[2.6, 0, -0.4]} c={YEL} rotY={-Math.PI / 2} />
  <Cloud p={[-3, 5.0, -14]} k={1.2} /><Cloud p={[3.5, 6.0, -16]} /><Cloud p={[0.5, 4.4, -13]} k={0.8} />
  <mesh position={[5.5, 7.5, -18]}><sphereGeometry args={[1.0, 24, 16]} /><meshBasicMaterial color={[1.6, 1.4, 0.6]} toneMapped={false} /></mesh>
  {children}</>);

// ===================================================================== гора хот-догов и счётчик
const Mountain: React.FC<{ t0: number; t1: number }> = ({ t0, t1 }) => { const s = useSec(), n = Math.floor(interpolate(s, [t0, t1], [0, 70], clamp));
  return <>{Array.from({ length: n }, (_, i) => { const r = Math.floor(Math.sqrt(i)), a = rnd(i) * 6.28, rad = (1 - r / 9) * 1.1 * rnd(i + 3);
    return <HotDog key={i} p={[Math.cos(a) * rad, 0.05 + r * 0.075, -1.1 + Math.sin(a) * rad * 0.5]} k={1.2} rot={[0, a, rnd(i + 7) * 0.4 - 0.2]} />; })}</>; };
const Rain: React.FC<{ t: number }> = ({ t }) => { const q = useSec() - t; if (q < 0) return null;
  return <>{Array.from({ length: 18 }, (_, i) => { const y = 3.2 - ((q * 1.6 + rnd(i) * 3) % 3.4); return <HotDog key={i} p={[(rnd(i + 2) - 0.5) * 3, y, -1.6 + rnd(i + 5) * 1.6]} k={1.1} rot={[q * 2 + i, q * 3 + i, i]} />; })}</>; };
const count = (s: number, t0: number, t1: number) => { const k = interpolate(s, [t0, t1], [0, 1], { ...clamp, easing: (q) => 1 - (1 - q) ** 3 }); return Math.round(200_000_000 * k).toLocaleString("en-US"); };
const Counter: React.FC<{ p: V3; t0: number; t1: number }> = ({ p, t0, t1 }) => { const s = useSec(), done = s >= t1;
  return <group position={p} scale={done ? bonkAt(s, t1, 0.25) : 1}><Box p={[0, 0, -0.03]} s={[1.62, 0.4, 0.04]} c={INK} /><Sign p={[0, 0, 0]} w={1.55} h={0.33} text={count(s, t0, t1)} bg={done ? YEL : WHT} fg={done ? RED : INK} glow={0.6} sz={84} /></group>; };

// ===================================================================== подписка
const SubBtn: React.FC<{ t: number }> = ({ t }) => { const s = useSec(), on = s >= t; return <group scale={on ? bonkAt(s, t, 0.2) : 1}><Box p={[0, 0, -0.02]} s={[1.14, 0.28, 0.03]} c={WHT} /><Sign p={[0, 0, 0]} w={1.08} h={0.23} text={on ? "SUBSCRIBED ✓" : "SUBSCRIBE"} bg={on ? "#5a606b" : "#e62e2e"} fg={WHT} glow={0.9} sz={on ? 60 : 72} /></group>; };
const LikeBtn: React.FC<{ t: number }> = ({ t }) => { const s = useSec(), b = s >= t ? bonkAt(s, t, 0.4) : 1; return <group scale={b}><Box p={[0, 0, -0.02]} s={[0.66, 0.28, 0.03]} c={WHT} /><Sign p={[0, 0, 0]} w={0.6} h={0.23} text="♥ LIKE" bg={s >= t ? "#ff3b6b" : "#9aa3ad"} fg={WHT} glow={0.9} sz={118} /></group>; };
const Hearts: React.FC<{ t: number }> = ({ t }) => { const s = useSec() - t; if (s < 0) return null; return <>{Array.from({ length: 9 }, (_, i) => { const q = s * 0.7 - i * 0.16; if (q < 0 || q > 1.1) return null; return <group key={i} position={[-0.42 + Math.sin(i * 2.4 + q * 5) * 0.12, 1.75 + q * 0.75, 0.75]} scale={0.6 + (i % 3) * 0.25}>{[-1, 1].map((k) => <mesh key={k} position={[k * 0.028, 0.02, 0]}><sphereGeometry args={[0.04, 12, 10]} /><meshBasicMaterial color="#ff3b6b" /></mesh>)}<mesh position={[0, -0.022, 0]} rotation={[0, 0, Math.PI]}><coneGeometry args={[0.062, 0.09, 12]} /><meshBasicMaterial color="#ff3b6b" /></mesh></group>; })}</>; };

// ===================================================================== герои
const HERO = { body: "#e46b2b", hair: "spiky" as const };
const BOSS = { body: BLU, hair: "slick" as const, tie: RED, lanyard: true };
const SUP = { body: "#7cc243", hair: "bowl" as const, tie: YEL };
const h = (pos: V3, expr: [number, string][], x: Partial<Actor> = {}): Actor => ({ pos, seed: 1, look: HERO, expr, ...x });
const boss = (pos: V3, expr: [number, string][], x: Partial<Actor> = {}): Actor => ({ pos, seed: 4, look: BOSS, expr, ...x });
const hold = (x = 0.2, z = 0.62): { handF: K3[]; handB: K3[] } => ({ handF: [[0, -x, z], [99, -x, z]], handB: [[0, x, z], [99, x, z]] });
// предмет в передней руке героя (рука на высоте z): x героя + смещение
const inHand = (a: Actor, z = 0.62, dx = -0.2): V3 => [a.pos[0] + dx, a.pos[1] + z, a.pos[2] + 0.08];
const start = (p: number) => Math.max(0, at(p, 0) - 0.1);
const S = [0, 1, 2, 3, 4, 5, 6, 7, 8].map(start).concat(END);
type Shot = { t: number; cam: [V3, V3, V3, V3, number, number]; light?: LightPreset; bg?: string; body: React.ReactNode };
const SKY = "#9fd3ff";
const CLICK = at(8, 1) + 0.15, LIKE = at(8, 3);

// ---- шот 1–2: хук
const H1 = h([0.1, 0, -0.55], [[0, "grin"], [at(0, 2), "proud"], [at(0, 5), "laugh"], [at(0, 7), "realize"], [at(0, 7) + 0.6, "grin"]], { handF: [[0, -0.22, 0.7], [99, -0.22, 0.7]], handB: up(at(0, 5), at(0, 5) + 0.9, "b") });
const H2 = h([-0.45, 0, -0.45], [[0, "grin"], [at(0, 10), "realize"], [at(0, 12), "laugh"]], { handF: [[0, -0.22, 0.7], [99, -0.22, 0.7]] });
const B2 = boss([0.45, 0, -0.75], [[0, "smug"], [at(0, 9), "stern"], [at(0, 12), "smug"]], { shake: [[at(0, 10), at(0, 12)]], handF: [[0, -0.36, 0.56], [99, -0.36, 0.56]], handB: [[0, 0.36, 0.56], [99, 0.36, 0.56]] });
// ---- шот 3–4: цены
const H3 = h([-0.72, 0, -0.35], [[0, "neutral"], [at(1, 1), "realize"], [at(1, 5), "grin"], [at(1, 8), "shock"], [at(1, 10), "terror"], [at(1, 14), "realize"], [at(1, 15), "laugh"]], { handB: pointKeys(at(1, 4), 0.8, 1.0, 1.3, "b") });
const H4 = h([-0.1, 0, -0.5], [[0, "laugh"], [at(1, 18), "realize"], [at(1, 21), "proud"]], { handF: [[0, -0.22, 0.7], [99, -0.22, 0.7]], handB: [[0, ...REST_B], [at(1, 20), ...REST_B], [at(1, 21), 0.26, 0.72], [99, 0.26, 0.72]] });
// ---- шот 5: «теряют деньги?»
const H5 = h([0, 0, -0.35], [[0, "neutral"], [at(2, 2), "nervous"], [at(2, 6), "realize"], [at(2, 7), "smug"], [at(2, 8), "grin"]], { handF: [[0, -0.22, 0.7], [99, -0.22, 0.7]], shake: [[at(2, 7), at(2, 8) + 0.3]], talk: [[at(2, 0), at(2, 6) + 0.3]] });
// ---- шот 6–7: карта
const H6 = h([-0.45, 0, -0.4], [[0, "neutral"], [at(3, 1), "stern"], [at(3, 4), "blank"], [at(3, 8), "realize"], [at(3, 13), "proud"]], { handB: [[0, ...REST_B], [at(3, 12), ...REST_B], [at(3, 13), 0.3, 0.85], [99, 0.3, 0.85]] });
const B7 = boss([-0.6, 0, -0.6], [[0, "smug"], [at(3, 16), "proud"], [at(3, 18), "laugh"], [at(3, 21), "smug"]], { handB: pointKeys(at(3, 18), 0.9, 0.7, 2.0, "b"), talk: [[at(3, 15), at(3, 22) + 0.3]] });
// ---- шот 8: билборд
const H8 = h([-0.35, 0.03, 0.8], [[0, "grin"], [at(4, 4), "proud"], [at(4, 12), "realize"], [at(4, 16), "grin"], [at(4, 25), "shock"], [at(4, 26) + 0.3, "laugh"]], { handB: pointKeys(at(4, 2), 0.7, 1.0, 1.6, "b"), handF: up(at(4, 25), at(4, 26) + 0.6, "f") });
// ---- шот 9–10: поставщик и фабрика
const SUPA: Actor = { pos: [0.5, 0, -0.6], seed: 7, look: SUP, expr: [[0, "smug"], [at(5, 2), "grin"], [at(5, 6), "shock"], [at(5, 9), "nervous"]], talk: [[at(5, 0), at(5, 4) + 0.3]], handB: up(at(5, 3), at(5, 5), "b", 0.4) };
const B9 = boss([-0.55, 0, -0.55], [[0, "neutral"], [at(5, 3), "stern"], [at(5, 7), "stern"], [at(5, 9), "smug"]], { shake: [[at(5, 6), at(5, 8)]], handF: pointKeys(at(5, 7), -0.2, 1.0, 0.8, "f") });
const B10 = boss([-0.3, 0, -0.35], [[0, "grin"], [at(5, 11), "proud"], [at(5, 16), "laugh"]], { handF: up(at(5, 16), 99, "f"), handB: up(at(5, 16), 99, "b") });
// ---- шот 11: 200 млн
const H11 = h([0.55, 0, -0.15], [[0, "realize"], [at(6, 2), "shock"], [at(6, 5), "laugh"], [at(6, 8), "proud"]], { handF: up(at(6, 5), 99, "f"), handB: up(at(6, 5), 99, "b") });
// ---- шот 12–13: пришёл за хот-догом, ушёл с чеком
const W12: K3[] = [[at(7, 0) - 0.1, -1.0, 0.1], [at(7, 6) + 0.3, 0.05, -0.3]];
const H12 = h([0, 0, 0], [[0, "grin"], [at(7, 3), "proud"], [at(7, 6), "laugh"]], { walk: W12, handF: [[0, -0.22, 0.7], [99, -0.22, 0.7]] });
const H13 = h([-0.4, 0, -0.3], [[0, "proud"], [at(7, 8), "neutral"], [at(7, 10), "realize"], [at(7, 11), "shock"], [at(7, 12), "terror"], [at(7, 13) + 0.2, "laugh"]], { handF: [[0, -0.22, 0.7], [99, -0.22, 0.7]], handB: [[0, ...REST_B], [at(7, 11), ...REST_B], [at(7, 11) + 0.2, 0.3, HEAD_Z], [at(7, 13), 0.3, HEAD_Z], [at(7, 13) + 0.3, ...REST_B]] });
const B13 = boss([0.55, 0, -0.9], [[0, "smug"], [at(7, 11), "grin"], [at(7, 13), "proud"], [at(7, 14) + 0.3, "smug"]], { talk: [[at(7, 13), at(7, 15) + 0.4]], handB: up(at(7, 14), at(7, 15) + 0.8, "b") });

const SHOTS: Shot[] = [
  // 1. хук: «этот хот-дог стоит $1.50 с 1985»
  { t: 0, cam: [[-0.35, 1.35, 1.95], [0.1, 1.4, 1.7], [0.05, 1.25, -1.0], [0.05, 1.3, -1.0], 72, 70], body: <Court price={[[-9, "$1.50", YEL, RED]]} menu={[[-9, "1/4 LB ALL-BEEF HOT DOG", WHT, RED], [at(0, 7), "SINCE 1985!", YEL, RED]]}>
    {D([H1])}<HotDog p={inHand(H1, 0.74)} k={1.4} rot={[0, 0.3, 0]} /><Sparkle p={[inHand(H1)[0], 0.8, -0.4]} r={0.3} /><Pow t={at(0, 5)} p={[0.65, 1.45, -0.5]} text="$1.50" w={0.5} /></Court> },
  // 2. «И Costco отказывается его менять»
  { t: at(0, 8) - 0.08, cam: [[0.4, 1.35, 2.0], [0.1, 1.35, 1.8], [0.0, 1.25, -1.0], [0.0, 1.25, -1.0], 70, 68], body: <Court menu={[[-9, "1/4 LB ALL-BEEF HOT DOG", WHT, RED], [at(0, 12), "NO CHANGE!", RED, WHT]]}>
    {D([H2, B2])}<HotDog p={inHand(H2, 0.74)} k={1.4} rot={[0, 0.3, 0]} /><Pow t={at(0, 10)} p={[0.45, 1.65, -0.6]} text="PRICE UP?" w={0.66} until={at(0, 12)} /><Nope t={at(0, 12)} p={[0.45, 1.65, -0.58]} /></Court> },
  // 3. доска цен: «должен стоить $4.60» → бензин ×3 → аренда ×3 → хот-дог $1.50
  { t: S[1], cam: [[-0.15, 1.45, 2.4], [0.1, 1.45, 2.2], [0.0, 1.3, -2.4], [0.05, 1.3, -2.4], 70, 70], body: <Board rows={[at(1, 8), at(1, 10), at(1, 15)]}>
    {D([H3])}<Pow t={at(1, 5)} p={[0.76, 0.62, -2.2]} text="$4.60?" w={0.56} until={at(1, 7)} /></Board> },
  // 4. «и к нему газировка»
  { t: at(1, 16) - 0.1, cam: [[0.35, 1.35, 2.0], [0.05, 1.32, 1.8], [-0.05, 1.2, -0.8], [-0.05, 1.2, -0.8], 70, 68], body: <Court>
    {D([H4])}<HotDog p={inHand(H4, 0.74)} k={1.4} rot={[0, 0.3, 0]} /><Pop at={at(1, 20)} p={[H4.pos[0] + 0.27, 0.64, H4.pos[2] + 0.08]} amt={0.6}><Soda p={[0, 0, 0]} k={1.4} /></Pop><Confetti t={at(1, 21)} p={[0, 1.9, -0.3]} n={40} /></Court> },
  // 5. «Значит, Costco теряет на нём деньги? Не совсем.»
  { t: S[2], cam: [[-0.3, 1.35, 2.0], [0.0, 1.32, 1.75], [0, 1.2, -0.8], [0, 1.2, -0.8], 70, 68], body: <Court price={[[-9, "$1.50", YEL, RED], [at(2, 2), "-$$$?", RED, WHT], [at(2, 7), "$1.50", YEL, RED]]}>
    {D([H5])}<HotDog p={inHand(H5, 0.74)} k={1.4} rot={[0, 0.3, 0]} /><Pop at={at(2, 1)} until={at(2, 7)} p={[0.4, 1.55, -0.3]} amt={0.5}><Sign p={[0, 0, 0]} w={0.22} h={0.26} text="?" bg={YEL} fg={RED} glow={0.6} sz={420} /></Pop>
    <Pow t={at(2, 7)} p={[0.05, 1.62, 0.05]} text="NOT EXACTLY" w={0.8} bg={GRN} fg={WHT} until={99} /></Court> },
  // 6. «зарабатывает не на продажах — на членской карте»
  { t: S[3], cam: [[0.35, 1.4, 2.3], [0.0, 1.4, 2.05], [0.1, 1.2, -1.2], [0.1, 1.2, -1.2], 72, 70], body: <Warehouse title="MEMBERS ONLY">
    <Register p={[0.75, 0, -1.25]} /><BigCart p={[-1.6, 0, -1.2]} ry={0.4} />
    <Flip p={[0.55, 2.15, -1.25]} w={0.9} h={0.24} keys={[[at(3, 0), "SALES", WHT, INK], [at(3, 5), "PROFIT: 2¢", "#c9ccd1", INK]]} sz={80} />
    {D([H6])}<Pop at={at(3, 12) - 0.1} p={[0.25, 1.22, -0.1]} amt={0.6}><Card p={[0, 0, 0]} k={1.0} spin={1.6} /><Sparkle p={[0, 0, 0]} r={0.45} /></Pop><Pow t={at(3, 9)} p={[0.25, 1.58, -0.05]} text="MEMBERSHIP" w={0.8} bg={RED} fg={WHT} until={99} sz={66} /></Warehouse> },
  // 7. «примерно половина прибыли — одни взносы»
  { t: at(3, 15) - 0.1, cam: [[0.0, 1.45, 2.4], [0.35, 1.45, 2.2], [0.25, 1.15, -1.2], [0.3, 1.15, -1.2], 72, 70], body: <Warehouse title="PROFIT">
    {[-0.0, 1.0].map((x, i) => <Box key={x} p={[x, 0.2, -1.4]} s={[0.8, 0.4, 0.6]} c={i ? RED : "#9aa3ad"} />)}
    <Sign p={[0, 0.22, -1.09]} w={0.7} h={0.18} text="EVERYTHING ELSE" bg={WHT} fg={INK} glow={0.4} sz={46} /><Sign p={[1.0, 0.22, -1.09]} w={0.7} h={0.18} text="FEES" bg={WHT} fg={RED} glow={0.4} sz={110} />
    <Brick p={[0, 0.4, -1.45]} nx={2} ny={11} nz={3} grow={[at(3, 15), at(3, 17)]} /><Brick p={[1.0, 0.4, -1.45]} nx={2} ny={11} nz={3} grow={[at(3, 19), at(3, 21) + 0.3]} />
    <Pop at={at(3, 21)} p={[1.0, 1.75, -1.2]} amt={0.5}><Card p={[0, 0, 0]} k={0.8} rz={0.12} /></Pop><Pow t={at(3, 16)} p={[0.5, 2.25, -1.3]} text="≈ HALF!" w={0.6} until={99} />
    {D([B7])}</Warehouse> },
  // 8. билборд: «лучшая реклама — цена, которая не менялась 40 лет»
  { t: S[4], bg: SKY, cam: [[-0.25, 1.45, 3.4], [0.2, 1.6, 3.15], [0.0, 1.55, -2.0], [0.1, 1.75, -2.6], 72, 72], body: <Street keys={[[-9, "$1.50", YEL, RED], [at(4, 15), "CHEAP PRICES?", WHT, BLU], [at(4, 22), "$1.50", YEL, RED], [at(4, 25), "40 YEARS!", RED, YEL]]}>
    {D([H8])}<HotDog p={inHand(H8, 0.66, -0.22)} k={1.3} rot={[0, 0.3, 0]} /><Confetti t={at(4, 25)} p={[0.1, 3.1, -2.2]} n={50} w={1.2} /></Street> },
  // 9. поставщик: «стало дорого — цену не подняли»
  { t: S[5], cam: [[0.3, 1.35, 2.2], [0.0, 1.35, 2.0], [0.1, 1.2, -0.9], [0.1, 1.2, -0.9], 70, 68], body: <Court price={[[-9, "$1.50", YEL, RED], [at(5, 7), "$1.50", GRN, WHT]]}>
    {D([SUPA, B9])}<Pop at={at(5, 2)} p={[0.55, 1.6, -0.5]} amt={0.5}><Box p={[0, 0, -0.02]} s={[0.5, 0.3, 0.02]} c={INK} /><Sign p={[0, 0, 0]} w={0.46} h={0.26} text="$$$ ↑" bg={RED} fg={WHT} glow={0.6} sz={120} /></Pop>
    <Box p={[0.95, 0.2, -0.1]} s={[0.5, 0.4, 0.4]} c="#c98a4b" /><Sign p={[0.95, 0.2, 0.11]} w={0.4} h={0.14} text="HOT DOGS" bg={WHT} fg={RED} glow={0.3} sz={70} /><Nope t={at(5, 7)} p={[0.55, 1.6, -0.45]} /></Court> },
  // 10. своя фабрика
  { t: at(5, 10) - 0.08, cam: [[-0.3, 1.5, 2.6], [0.2, 1.45, 2.4], [0, 1.25, -1.4], [0.05, 1.25, -1.4], 72, 70], body: <Factory>{D([B10])}<Pow t={at(5, 11)} p={[0.6, 1.8, -0.9]} text="OUR OWN!" w={0.62} until={99} /></Factory> },
  // 11. 200 миллионов в год
  { t: S[6], cam: [[0.1, 1.6, 2.7], [-0.1, 1.75, 2.45], [0, 1.2, -1.0], [0, 1.3, -1.0], 74, 74], body: <Warehouse title="EVERY YEAR">
    <Mountain t0={at(6, 2)} t1={at(6, 8) + 0.5} /><Rain t={at(6, 3)} /><Counter p={[0, 2.05, -1.6]} t0={at(6, 3)} t1={at(6, 5) + 0.1} /><Sign p={[0, 1.7, -1.6]} w={0.9} h={0.18} text="COMBOS" bg={RED} fg={WHT} glow={0.5} sz={90} />
    {D([H11])}<Confetti t={at(6, 5) + 0.1} p={[0, 2.6, -0.6]} n={60} /></Warehouse> },
  // 12. «пришёл за хот-догом за $1.50»
  { t: S[7], cam: [[0.15, 1.4, 2.2], [0.0, 1.4, 2.0], [-0.25, 1.25, -0.8], [0.0, 1.25, -0.8], 70, 70], body: <Court>{D([H12])}<Pow t={at(7, 4)} p={[0.45, 1.2, 0.2]} text="$1.50" w={0.5} /></Court> },
  // 13. касса: чек на $300 → «в этом и сделка»
  { t: at(7, 7) - 0.1, cam: [[-0.15, 1.45, 2.3], [0.15, 1.4, 2.1], [0.1, 1.2, -0.9], [0.15, 1.15, -0.8], 72, 70], body: <Warehouse title="CHECKOUT">
    <Register p={[0.55, 0, -1.4]} receipt={[at(7, 8), at(7, 12)]} /><BigCart p={[-1.35, 0, -0.9]} ry={0.5} />
    <Flip p={[0.4, 2.2, -1.4]} w={0.9} h={0.3} keys={[[at(7, 8), "TOTAL:", WHT, INK], [at(7, 11), "$300", RED, WHT], [at(7, 13), "THE DEAL", YEL, RED]]} sz={78} />
    {D([H13, B13])}<HotDog p={inHand(H13, 0.74)} k={1.4} rot={[0, 0.3, 0]} /></Warehouse> },
  // 14. подписка
  { t: at(8, 0) - 0.15, cam: [[0.35, 1.5, 2.15], [0, 1.45, 1.9], [0, 1.28, -0.5], [0, 1.28, -0.5], 74, 72], body: <Court><Confetti t={CLICK} p={[0, 2.2, 0]} n={60} w={1.2} loop />
    {D([h([-0.34, 0, 0], [[0, "grin"], [at(8, 0), "proud"], [at(8, 3), "laugh"], [at(8, 4), "grin"], [at(8, 7), "smug"], [at(8, 12), "laugh"]], { talk: [[at(8, 0), at(8, 3) + 0.3], [at(8, 4), at(8, 12) + 0.3]], handF: up(at(8, 0), at(8, 3) + 0.4, "f", 0.36, HEAD_Z + 0.3) }),
      boss([0.38, 0, -0.1], [[0, "smug"], [at(8, 1), "grin"], [at(8, 3), "proud"], [at(8, 9), "realize"], [at(8, 12), "laugh"]], { handB: up(at(8, 3), at(8, 7), "b", 0.34) })])}
    <Combo p={[0.38, 0.75, 0.25]} k={0.9} />
    <group position={[0.95, 0, -0.7]}><Pop at={at(8, 0) - 0.05} p={[-0.95, 1.6, 0.7]} amt={0.4}><SubBtn t={CLICK} /></Pop><Pop at={at(8, 2)} p={[-0.95, 1.94, 0.7]} amt={0.4}><LikeBtn t={LIKE} /></Pop></group><group position={[0.6, -0.1, -0.7]}><Hearts t={LIKE} /></group><Cursor t={CLICK} p={[0.42, 1.48, 0.1]} /></Court> },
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
      const t1 = SHOTS[i + 1]?.t ?? END, from = RF(s.t), to = RF(t1), [p0, p1, l0, l1, f0, f1] = s.cam;
      return (<Sequence key={i} from={from} durationInFrames={to - from}>
        <Scene3D t0={from / VFPS} cam={[[s.t, p0, l0, f0], [t1, p1, l1, f1]]} focus={[0, 1, -1]} light={s.light} bg={s.bg} exposure={1.45}>{s.body}</Scene3D>
      </Sequence>);
    })}
    <Caption />
  </AbsoluteFill>
);
