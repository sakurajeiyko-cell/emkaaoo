// РОЛИК «Почему в McDonald's вечно сломан аппарат с мороженым». Все ключи привязаны к словам голоса: at(абзац, слово).
// Голос и музыка сводятся в .github/workflows/render.yml — здесь только картинка и субтитры.
import React, { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, Sequence, interpolate, spring, staticFile, useCurrentFrame } from "remotion";
import { loadFont } from "@remotion/fonts";
import plan from "./plan.json";
import { FPS, VFPS, Scene3D, Room, Box, Sign, Plant, Doodle, Actor, Shelf, Desk, Chair, Monitor,
  pointKeys, bonkAt, useSec, canvasTex, HIP, HEAD_Z, REST_F, REST_B, LightPreset } from "./kit";
import { Cyl, Ball, Pop, Flip, up, D, Frame, Bubble, Balloons, Living, V3, K3, clamp } from "./sets";
import { HangLamp, Confetti, Cursor } from "./town";
import { at, END } from "./timing";

const fontFamily = "Montserrat";
loadFont({ family: fontFamily, url: staticFile("fonts/montserrat-latin-900-normal.woff2"), weight: "900" });
const RED = "#d64545", YEL = "#ffd23f", INK = "#1d1f23", WHT = "#ffffff", GRN = "#3f8a4b", BLU = "#2f5fb8", STEEL = "#c9ccd1", ORG = "#e46b2b";
type Keys = [number, string, string, string][];
const rnd = (i: number) => { const v = Math.sin(i * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
// индексы слов в Video.tsx написаны под короткий текст; REMAP переводит их в слова финального голоса
const REMAP: ((w: number) => number)[] = [
  (o) => (o < 4 ? o + 1 : o + 2), (o) => (o <= 3 ? o : o <= 15 ? o + 1 : o + 2), (o) => (o <= 9 ? o : o + 3), (o) => o,
  (o) => (o <= 5 ? o : o <= 14 ? o + 1 : o <= 19 ? o + 2 : o + 3), (o) => (o <= 13 ? o : o + 2), (o) => (o <= 7 ? o : o + 1), (o) => o, (o) => o, (o) => o];
const a = (p: number, w: number) => at(p, REMAP[p](w));

// ===================================================================== мороженое и аппарат
// рожок: вафля + завиток
const Cone: React.FC<{ p: V3; k?: number; rot?: V3 }> = ({ p, k = 1, rot = [0, 0, 0] }) => (
  <group position={p} scale={k} rotation={rot}>
    <mesh position={[0, -0.09, 0]} rotation={[Math.PI, 0, 0]} castShadow><coneGeometry args={[0.055, 0.18, 18]} /><meshStandardMaterial color="#d99a4e" roughness={0.8} /></mesh>
    {[0, 1, 2].map((i) => <mesh key={i} position={[0, 0.02 + i * 0.045, 0]} castShadow><sphereGeometry args={[0.062 - i * 0.017, 16, 12]} /><meshStandardMaterial color="#fff8ec" roughness={0.5} /></mesh>)}
    <mesh position={[0, 0.15, 0]}><coneGeometry args={[0.018, 0.05, 10]} /><meshStandardMaterial color="#fff8ec" /></mesh>
  </group>);

// аппарат для мороженого. heat — [с, по] прогрев (светится оранжевым), status — табло, broken — с какой секунды висит бумажка «BROKEN»
const Machine: React.FC<{ p: V3; k?: number; heat?: [number, number]; status?: Keys; broken?: number; lock?: number }> = ({ p, k = 1, heat, status, broken, lock }) => {
  const s = useSec();
  const hk = heat ? interpolate(s, [heat[0], heat[0] + 0.6, heat[1] - 0.3, heat[1]], [0, 1, 1, 0], clamp) : 0;
  const glow = hk * (0.7 + 0.3 * Math.sin(s * 6));
  return (<group position={p} scale={k}>
    <Box p={[0, 0.48, 0]} s={[0.72, 0.96, 0.6]} c={STEEL} metal={0.45} r={0.35} e={ORG} ei={glow * 0.9} />
    {[-0.18, 0.18].map((x) => <Box key={x} p={[x, 1.0, -0.02]} s={[0.3, 0.08, 0.5]} c="#9aa3ad" metal={0.4} r={0.4} />)}
    <Box p={[0, 0.78, 0.31]} s={[0.6, 0.24, 0.02]} c="#2a2d33" />
    {status ? <Flip p={[0, 0.78, 0.33]} w={0.5} h={0.15} keys={status} sz={62} /> : <Sign p={[0, 0.78, 0.325]} w={0.5} h={0.15} text="SOFT SERVE" bg="#2a2d33" fg="#7cf0ff" glow={0.9} sz={60} />}
    {[-0.16, 0, 0.16].map((x) => <group key={x}><Cyl p={[x, 0.5, 0.33]} r={0.035} h={0.12} c="#e8ecf0" /><Box p={[x, 0.62, 0.36]} s={[0.04, 0.12, 0.04]} c={RED} /></group>)}
    <Box p={[0, 0.1, 0.26]} s={[0.6, 0.04, 0.18]} c="#8d939b" />
    {[-0.22, 0.22].map((x) => <Ball key={x} p={[x, 0.3, 0.31]} r={0.02} c={x < 0 ? "#7cc243" : RED} />)}
    {broken !== undefined ? <Pop at={broken} p={[0.0, 0.3, 0.4]} amt={0.55}><group rotation={[0, 0, -0.08]}>
      <Box p={[0, 0, -0.005]} s={[0.46, 0.2, 0.005]} c="#fff6a8" line={false} />
      <Sign p={[0, 0, 0]} w={0.44} h={0.18} text="BROKEN" bg="#fff6a8" fg={RED} glow={0.6} sz={110} />
      {[-0.22, 0.22].map((x) => <Box key={x} p={[x, 0.09, 0.003]} s={[0.1, 0.035, 0.004]} c="#e8d9a0" rot={[0, 0, x > 0 ? 0.5 : -0.5]} line={false} />)}
    </group></Pop> : null}
    {lock !== undefined ? <Pop at={lock} p={[0, 0.55, 0.45]} amt={0.6}><Lock /></Pop> : null}
  </group>);
};
const Lock: React.FC = () => (<group>
  <mesh position={[0, 0.13, 0]}><torusGeometry args={[0.1, 0.03, 10, 24, Math.PI]} /><meshStandardMaterial color="#9aa3ad" metalness={0.6} roughness={0.3} /></mesh>
  {[-0.1, 0.1].map((x) => <Cyl key={x} p={[x, 0.1, 0]} r={0.03} h={0.08} c="#9aa3ad" />)}
  <Box p={[0, 0, 0]} s={[0.32, 0.24, 0.1]} c={YEL} e={YEL} ei={0.3} /><Ball p={[0, 0.02, 0.055]} r={0.03} c={INK} /><Box p={[0, -0.04, 0.055]} s={[0.02, 0.07, 0.01]} c={INK} line={false} />
</group>);

// бургер и картошка — реквизит закусочной
const Burger: React.FC<{ p: V3; k?: number }> = ({ p, k = 1 }) => (<group position={p} scale={k}>
  <Ball p={[0, 0.02, 0]} r={0.08} c="#e8a45a" s={[1, 0.35, 1]} /><Cyl p={[0, 0.045, 0]} r={0.082} h={0.025} c="#6b3a22" />
  <Cyl p={[0, 0.06, 0]} r={0.086} h={0.008} c="#7cc243" /><Ball p={[0, 0.085, 0]} r={0.08} c="#e8a45a" s={[1, 0.55, 1]} /></group>);
const Fries: React.FC<{ p: V3; k?: number }> = ({ p, k = 1 }) => (<group position={p} scale={k}>
  <Box p={[0, 0.06, 0]} s={[0.1, 0.12, 0.06]} c={RED} />{Array.from({ length: 7 }, (_, i) => <Box key={i} p={[-0.04 + i * 0.013, 0.14 + (i % 3) * 0.012, 0]} s={[0.012, 0.09, 0.012]} c={YEL} rot={[0, 0, (i - 3) * 0.06]} line={false} />)}</group>);
const Stool: React.FC<{ p: V3; c?: string }> = ({ p, c = RED }) => (<group position={p}><Cyl p={[0, 0.42, 0]} r={0.16} h={0.06} c={c} /><Cyl p={[0, 0.21, 0]} r={0.025} h={0.42} c="#9aa3ad" /><Cyl p={[0, 0.01, 0]} r={0.14} h={0.02} c="#9aa3ad" /></group>);
const Table: React.FC<{ p: V3; food?: boolean }> = ({ p, food }) => (<group position={p}>
  <Cyl p={[0, 0.6, 0]} r={0.38} h={0.04} c={WHT} /><Cyl p={[0, 0.3, 0]} r={0.04} h={0.6} c="#9aa3ad" /><Cyl p={[0, 0.01, 0]} r={0.2} h={0.02} c="#9aa3ad" />
  {food ? <><Box p={[0, 0.63, 0]} s={[0.36, 0.015, 0.26]} c={RED} /><Burger p={[-0.07, 0.65, 0]} k={0.9} /><Fries p={[0.1, 0.64, 0]} k={0.9} /></> : null}
  <Stool p={[-0.5, 0, 0.1]} /><Stool p={[0.5, 0, 0.1]} c={YEL} /></group>);


// ===================================================================== детали закусочной
const Kiosk: React.FC<{ p: V3; ry?: number }> = ({ p, ry = 0 }) => { const s = useSec(); return (<group position={p} rotation={[0, ry, 0]}>
  <Box p={[0, 0.5, 0]} s={[0.1, 1.0, 0.1]} c="#2a2d33" /><Box p={[0, 0.02, 0]} s={[0.4, 0.04, 0.3]} c="#2a2d33" />
  <Box p={[0, 1.35, 0]} s={[0.52, 0.82, 0.07]} c={INK} /><Box p={[0, 1.35, 0.04]} s={[0.46, 0.74, 0.01]} c={WHT} line={false} />
  <Sign p={[0, 1.62, 0.05]} w={0.44} h={0.12} text="ORDER HERE" bg={RED} fg={WHT} glow={0.8} sz={70} />
  <Burger p={[0, 1.33, 0.06]} k={1.3} /><Sign p={[0, 1.1, 0.05]} w={0.36} h={0.1} text={Math.floor(s * 0.7) % 2 ? "TAP TO START" : "NEW: COMBO"} bg={YEL} fg={INK} glow={0.8} sz={60} /></group>); };
const WetFloor: React.FC<{ p: V3; ry?: number }> = ({ p, ry = 0.3 }) => (<group position={p} rotation={[0, ry, 0]}>
  {[-1, 1].map((k) => <Box key={k} p={[0, 0.3, k * 0.08]} s={[0.36, 0.62, 0.02]} c={YEL} rot={[k * 0.25, 0, 0]} />)}
  <Sign p={[0, 0.38, 0.13]} w={0.3} h={0.1} text="CAUTION" bg={YEL} fg={INK} glow={0.4} sz={70} /><Sign p={[0, 0.24, 0.12]} w={0.3} h={0.08} text="WET FLOOR" bg={YEL} fg={INK} glow={0.4} sz={56} /></group>);
const Poster: React.FC<{ p: V3; title: string; price: string; bg: string; children?: React.ReactNode }> = ({ p, title, price, bg, children }) => (<group position={p}>
  <Box p={[0, 0, -0.02]} s={[0.62, 0.86, 0.03]} c={INK} /><Box p={[0, 0, 0]} s={[0.56, 0.8, 0.01]} c={bg} line={false} />
  <Sign p={[0, 0.3, 0.01]} w={0.5} h={0.12} text={title} bg={bg} fg={WHT} glow={0.5} sz={70} /><Sign p={[0, -0.3, 0.01]} w={0.36} h={0.12} text={price} bg={YEL} fg={RED} glow={0.6} sz={90} />
  <group position={[0, 0.0, 0.05]}>{children}</group></group>);
const Napkins: React.FC<{ p: V3 }> = ({ p }) => (<group position={p}><Box p={[0, 0.08, 0]} s={[0.12, 0.16, 0.1]} c="#9aa3ad" metal={0.4} /><Box p={[0, 0.17, 0.02]} s={[0.08, 0.03, 0.06]} c={WHT} line={false} />
  <Cyl p={[0.16, 0.09, 0]} r={0.04} h={0.18} c="#cfe3f2" /><Box p={[0.16, 0.22, 0]} s={[0.05, 0.1, 0.05]} c={RED} line={false} /></group>);
const Trays: React.FC<{ p: V3 }> = ({ p }) => (<group position={p}>{[0, 1, 2, 3, 4].map((i) => <Box key={i} p={[0, 0.012 + i * 0.022, 0]} s={[0.4, 0.018, 0.3]} c={i % 2 ? RED : "#b8452e"} />)}</group>);
const KidsBox: React.FC<{ p: V3; k?: number }> = ({ p, k = 1 }) => (<group position={p} scale={k}><Box p={[0, 0.07, 0]} s={[0.18, 0.14, 0.12]} c={RED} />
  {[-1, 1].map((x) => <Box key={x} p={[x * 0.05, 0.17, 0]} s={[0.03, 0.08, 0.1]} c={YEL} line={false} />)}<Sign p={[0, 0.07, 0.061]} w={0.14} h={0.06} text="KIDS" bg={RED} fg={YEL} glow={0.4} sz={90} /></group>);
const HeatShelf: React.FC<{ p: V3 }> = ({ p }) => (<group position={p}>
  <Box p={[0, 0.02, 0]} s={[0.9, 0.04, 0.4]} c={STEEL} metal={0.4} /><Box p={[0, 0.42, 0]} s={[0.9, 0.04, 0.4]} c={STEEL} metal={0.4} />
  <Box p={[0, 0.4, 0]} s={[0.8, 0.02, 0.3]} c="#ff9a3c" e="#ff7a1a" ei={1.2} line={false} />
  {[-0.3, -0.1, 0.1, 0.3].map((x, i) => <group key={x}><Burger p={[x, 0.05, 0]} k={0.9} />{i % 2 ? <Fries p={[x, 0.05, 0.1]} k={0.7} /> : null}</group>)}</group>);
const OrderUp: React.FC<{ p: V3 }> = ({ p }) => { const s = useSec(), n = 40 + (Math.floor(s / 2.5) % 9);
  return (<group position={p}><Box p={[0, 0, -0.02]} s={[0.86, 0.36, 0.03]} c={INK} /><Sign p={[0, 0.08, 0]} w={0.8} h={0.12} text="NOW SERVING" bg={INK} fg={WHT} glow={0.8} sz={60} />
    <Sign p={[0, -0.07, 0]} w={0.5} h={0.16} text={"#" + n} bg={INK} fg={YEL} glow={1.0} sz={120} /></group>); };
const Employee: React.FC<{ p: V3 }> = ({ p }) => (<group position={p}><Box p={[0, 0, -0.02]} s={[0.46, 0.56, 0.03]} c="#c8a24a" metal={0.4} /><Box p={[0, 0.03, 0]} s={[0.38, 0.4, 0.01]} c="#ffe9c4" line={false} />
  <Ball p={[0, 0.07, 0.01]} r={0.09} c="#f5f1ea" s={[1, 1, 0.2]} /><Box p={[0, 0.0, 0.02]} s={[0.04, 0.012, 0.005]} c={INK} line={false} />{[-1, 1].map((k) => <Ball key={k} p={[k * 0.03, 0.09, 0.03]} r={0.01} c={INK} />)}
  <Sign p={[0, -0.21, 0.01]} w={0.4} h={0.08} text="EMPLOYEE OF THE MONTH" bg="#c8a24a" fg={INK} glow={0.4} sz={30} /></group>);
const STEELP = STEEL;
const life = (seed: number, list: string[]): [number, string][] => Array.from({ length: 48 }, (_, i) => [i * 1.3 + (rnd(seed + i) * 0.6), list[(i + seed) % list.length]] as [number, string]);

// ===================================================================== закусочная (стойка, аппарат, меню)
const DINER = { wall: "#fff1d6", wain: RED };
const Diner: React.FC<{ store?: Keys; broken?: number; wall?: string; menu?: Keys; heat?: number; crew?: boolean; guests?: boolean; children?: React.ReactNode }> =
  ({ store, broken, wall = DINER.wall, menu = [[-9, "ICE CREAM $1.99", YEL, RED]], heat, crew = true, guests = false, children }) => (<>
  <Room w={7} d={5} h={3.2} wall={wall} floor="#e9dcc6" wain={RED} ceil="#ffffff" sky={heat !== undefined ? "#ffcf7a" : "#bfe0ff"} />
  <ambientLight intensity={0.9} /><hemisphereLight args={["#ffffff", "#ffe9c4", 0.7]} /><pointLight position={[0, 2.8, 0.8]} intensity={4} decay={1.2} color="#fff6e6" />
  {/* шахматная полоса пола */}
  {Array.from({ length: 14 }, (_, i) => <Box key={i} p={[-3.25 + i * 0.5, 0.004, -0.45]} s={[0.5, 0.008, 0.5]} c={i % 2 ? INK : WHT} line={false} />)}
  {/* задняя стойка с техникой */}
  <Box p={[0, 0.45, -2.1]} s={[6.6, 0.9, 0.7]} c="#9aa3ad" metal={0.3} r={0.45} />
  <Machine p={[-1.25, 0.9, -2.05]} broken={broken} />
  <group position={[0.9, 0.9, -2.1]}><Box p={[0, 0.35, 0]} s={[0.8, 0.7, 0.5]} c="#2a2d33" />{[RED, "#7cc243", ORG, BLU].map((c, i) => <Box key={c} p={[-0.27 + i * 0.18, 0.5, 0.26]} s={[0.14, 0.22, 0.02]} c={c} e={c} ei={0.3} />)}<Sign p={[0, 0.2, 0.26]} w={0.6} h={0.1} text="DRINKS" bg="#2a2d33" fg={WHT} glow={0.6} sz={70} /></group>
  <group position={[2.2, 0.9, -2.1]}><Box p={[0, 0.2, 0]} s={[0.9, 0.4, 0.5]} c={STEEL} metal={0.4} />{[-0.25, 0, 0.25].map((x) => <Fries key={x} p={[x, 0.4, 0.1]} />)}</group>
  {/* меню */}
  <Box p={[0, 2.3, -2.42]} s={[2.7, 0.9, 0.06]} c={INK} />
  {[["BURGER $5.49", -0.62, 2.52], ["FRIES $2.99", 0.62, 2.52], ["SHAKE $3.99", -0.62, 2.27]].map(([t, x, y]) => <Sign key={t as string} p={[x as number, y as number, -2.38]} w={1.15} h={0.2} text={t as string} bg="#2a2d33" fg={WHT} glow={0.7} sz={56} />)}
  <Flip p={[0.62, 2.27, -2.38]} w={1.15} h={0.2} keys={menu} sz={50} />
  <Sign p={[0, 1.98, -2.38]} w={2.6} h={0.18} text="FRESH · FAST · TASTY" bg={RED} fg={YEL} glow={0.6} sz={44} />
  {store ? <Flip p={[-2.45, 2.55, -2.42]} w={0.9} h={0.3} keys={store} sz={70} /> : <Sign p={[-2.45, 2.55, -2.42]} w={0.9} h={0.3} text="OPEN 24/7" bg={YEL} fg={RED} glow={0.5} sz={70} />}
  {heat !== undefined ? <Pop at={heat} p={[2.45, 2.5, -2.4]} amt={0.5}><Box p={[0, 0, -0.02]} s={[0.84, 0.44, 0.02]} c={INK} /><Sign p={[0, 0, 0]} w={0.8} h={0.4} text="100°F" bg={RED} fg={WHT} glow={0.8} sz={160} /></Pop>
    : <Frame p={[2.45, 2.5, -2.43]} w={0.8} h={0.4} bg={YEL} fg={RED} text="★ NEW ★" sz={90} />}
  {/* передняя стойка */}
  <Box p={[0, 0.36, -1.15]} s={[4.4, 0.72, 0.6]} c={RED} /><Box p={[0, 0.74, -1.15]} s={[4.5, 0.05, 0.7]} c="#e8eef5" />
  <Box p={[0, 0.36, -0.845]} s={[4.4, 0.12, 0.01]} c={YEL} line={false} />
  <group position={[0.35, 0.76, -1.2]}><Box p={[0, 0.08, 0]} s={[0.36, 0.16, 0.3]} c="#2a2d33" /><Box p={[0, 0.28, -0.05]} s={[0.3, 0.2, 0.04]} c="#4ac0ff" e="#4ac0ff" ei={0.5} /></group>
  <Burger p={[-0.6, 0.78, -1.15]} /><Fries p={[-0.4, 0.765, -1.1]} /><Box p={[1.3, 0.8, -1.2]} s={[0.3, 0.1, 0.22]} c="#c98a4b" />
  <Sign p={[-1.55, 0.36, -0.84]} w={0.9} h={0.18} text="ORDER HERE" bg={RED} fg={WHT} glow={0.4} sz={70} />
  {/* зал */}
  <Table p={[-2.3, 0, 0.2]} food /><Table p={[2.4, 0, 0.3]} /><Plant p={[3.0, 0, -0.9]} h={0.8} /><Plant p={[-3.05, 0, -0.85]} h={0.7} />
  <group position={[2.9, 0, 0.9]}><Box p={[0, 0.4, 0]} s={[0.4, 0.8, 0.4]} c="#7a4a2c" /><Sign p={[0, 0.55, 0.205]} w={0.32} h={0.12} text="THANK YOU" bg={WHT} fg={RED} glow={0.3} sz={50} /></group>
  {[-1.6, 0, 1.6].map((x) => <HangLamp key={x} p={[x, 3.2, -0.6]} len={0.5} c={x ? YEL : RED} />)}
  <Balloons p={[-2.9, 1.3, -1.9]} cs={[RED, YEL, WHT]} />
  {/* киоски, постеры, табло заказов, мокрый пол */}
  <Kiosk p={[-2.75, 0, -0.35]} ry={0.5} /><Kiosk p={[2.8, 0, -0.1]} ry={-0.5} />
  <Poster p={[-2.45, 1.55, -2.42]} title="SOFT SERVE" price="$1.49" bg={BLU}><Cone p={[0, 0.02, 0]} k={1.5} /></Poster>
  <Poster p={[2.45, 1.55, -2.42]} title="BIG BURGER" price="$5.49" bg={RED}><Burger p={[0, -0.04, 0]} k={1.6} /></Poster>
  <OrderUp p={[1.75, 2.42, -2.4]} /><Employee p={[-1.75, 2.4, -2.42]} />
  <HeatShelf p={[0.0, 0.92, -2.05]} /><WetFloor p={[1.75, 0, 0.35]} />
  <Napkins p={[-1.6, 0.765, -1.05]} /><Trays p={[1.75, 0.765, -1.15]} /><KidsBox p={[-1.05, 0.765, -1.15]} /><KidsBox p={[1.05, 0.765, -1.1]} k={0.9} />
  {[-1.15, 1.15].map((x) => <Box key={x} p={[x, 3.15, -1.6]} s={[0.04, 0.3, 0.04]} c={INK} line={false} />)}
  <Box p={[0, 2.98, -1.6]} s={[2.6, 0.12, 0.04]} c={RED} /><Sign p={[0, 2.98, -1.575]} w={2.5} h={0.1} text="DRIVE-THRU →" bg={RED} fg={WHT} glow={0.6} sz={70} />
  {crew ? <>{D([FRY, TRAYGUY])}<Trays p={[TRAYGUY.pos[0], 0.61, TRAYGUY.pos[2] + 0.12]} /><Burger p={[TRAYGUY.pos[0] - 0.08, 0.72, TRAYGUY.pos[2] + 0.12]} /><Fries p={[TRAYGUY.pos[0] + 0.1, 0.7, TRAYGUY.pos[2] + 0.12]} /><Fries p={[FRY.pos[0] - 0.25, 0.64, FRY.pos[2] + 0.1]} k={1.3} /></> : null}{guests ? <>{D([KID, EATER])}<Burger p={[EATER.pos[0] - 0.22, 0.66, EATER.pos[2] + 0.08]} k={1.2} /><Balloons p={[KID.pos[0] + 0.28, 0.9, KID.pos[2]]} cs={[RED]} /></> : null}
  {children}</>);

// ===================================================================== карта сломанных аппаратов
const US: [number, number][] = [[0.03, 0.27], [0.1, 0.12], [0.3, 0.1], [0.55, 0.14], [0.62, 0.11], [0.7, 0.2], [0.82, 0.13], [0.95, 0.09], [0.93, 0.3], [0.86, 0.45], [0.83, 0.62],
  [0.88, 0.86], [0.82, 0.89], [0.74, 0.7], [0.6, 0.72], [0.5, 0.92], [0.42, 0.76], [0.3, 0.73], [0.18, 0.64], [0.07, 0.52]];
const inUS = (x: number, y: number) => { let c = false; for (let i = 0, j = US.length - 1; i < US.length; j = i++) { const [xi, yi] = US[i], [xj, yj] = US[j]; if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c; } return c; };
const PINS = (() => { const o: [number, number][] = []; for (let i = 0; o.length < 46; i++) { const x = 0.05 + rnd(i) * 0.9, y = 0.1 + rnd(i + 99) * 0.8; if (inUS(x, y)) o.push([x, y]); } return o; })();
const MapWall: React.FC<{ t0: number; t1: number }> = ({ t0, t1 }) => {
  const s = useSec(), W = 2.6, H = 1.6;
  const tex = useMemo(() => canvasTex(1024, 630, (g) => { g.fillStyle = "#18233d"; g.fillRect(0, 0, 1024, 630);
    g.strokeStyle = "#263a63"; g.lineWidth = 2; for (let x = 0; x < 1024; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 630); g.stroke(); } for (let y = 0; y < 630; y += 64) { g.beginPath(); g.moveTo(0, y); g.lineTo(1024, y); g.stroke(); }
    g.fillStyle = "#3f8a4b"; g.strokeStyle = "#e8f5e9"; g.lineWidth = 10; g.beginPath(); US.forEach(([x, y], i) => (i ? g.lineTo(x * 1024, y * 630) : g.moveTo(x * 1024, y * 630))); g.closePath(); g.fill(); g.stroke(); }), []);
  const n = Math.floor(interpolate(s, [t0, t1], [0, PINS.length], clamp));
  return (<group position={[0, 1.55, -2.38]}>
    <Box p={[0, 0, -0.04]} s={[W + 0.12, H + 0.12, 0.05]} c={INK} />
    <mesh><planeGeometry args={[W, H]} /><meshStandardMaterial map={tex} emissive="#ffffff" emissiveMap={tex} emissiveIntensity={0.55} /></mesh>
    {PINS.slice(0, n).map(([x, y], i) => { const tt = t0 + (i / PINS.length) * (t1 - t0), k = bonkAt(s, tt, 0.6) * (0.85 + 0.15 * Math.sin(s * 8 + i));
      return <group key={i} position={[(x - 0.5) * W, (0.5 - y) * H, 0.03]} scale={k}><mesh><circleGeometry args={[0.045, 16]} /><meshBasicMaterial color={[1.6, 0.25, 0.2]} toneMapped={false} /></mesh>
        <mesh position={[0, 0, -0.001]}><circleGeometry args={[0.06, 16]} /><meshBasicMaterial color={WHT} /></mesh></group>; })}
    <Sign p={[0, H / 2 + 0.17, 0]} w={1.9} h={0.2} text="● LIVE MAP" bg={RED} fg={WHT} glow={0.8} sz={90} />
    <Box p={[0.95, -H / 2 + 0.16, 0.03]} s={[0.56, 0.2, 0.01]} c={INK} line={false} />
    <Sign p={[0.95, -H / 2 + 0.16, 0.04]} w={0.52} h={0.17} text={String(n * 37 + (n ? 12 : 0))} bg={INK} fg={YEL} glow={0.9} sz={110} />
  </group>);
};
const Studio: React.FC<{ children?: React.ReactNode }> = ({ children }) => (<>
  <Room w={7} d={5} h={3.2} wall="#2a3550" floor="#1d2438" wain="#3b4a70" ceil="#2a3550" window={false} />
  <ambientLight intensity={0.8} /><hemisphereLight args={["#cfe0ff", "#1d2438", 0.6]} /><pointLight position={[0, 2.6, 1]} intensity={4} decay={1.2} color="#e6f0ff" />
  {[-2.6, 2.6].map((x) => <group key={x}><Box p={[x, 1.4, -2.3]} s={[0.9, 2.8, 0.2]} c="#3b4a70" /><Box p={[x, 1.4, -2.18]} s={[0.06, 2.4, 0.02]} c="#4ac0ff" e="#4ac0ff" ei={1} line={false} /></group>)}
  <Box p={[0, 0.4, -1.2]} s={[2.2, 0.8, 0.6]} c="#3b4a70" /><Sign p={[0, 0.45, -0.895]} w={1.6} h={0.2} text="NEWS" bg={RED} fg={WHT} glow={0.6} sz={110} />
  <Cone p={[-0.7, 0.95, -1.2]} k={1.2} /><Plant p={[3.0, 0, -1.4]} h={0.8} /><Plant p={[-3.0, 0, -1.4]} h={0.6} />
  <Cyl p={[0.6, 0.86, -1.2]} r={0.05} h={0.12} c={WHT} /><Box p={[0.3, 0.81, -1.15]} s={[0.3, 0.02, 0.2]} c={WHT} line={false} />
  <Pop at={-9} p={[0, 2.75, -2.38]}><Box p={[0, 0, -0.02]} s={[0.66, 0.22, 0.02]} c={INK} /><Sign p={[0, 0, 0]} w={0.6} h={0.18} text="● ON AIR" bg={RED} fg={WHT} glow={1.2} sz={80} /></Pop>
  {[-1.95, 1.95].map((x, i) => <group key={x} position={[x, 1.75, -2.35]}><Box p={[0, 0, -0.02]} s={[0.72, 0.46, 0.03]} c={INK} /><Sign p={[0, 0.05, 0]} w={0.66} h={0.18} text={i ? "BREAKING" : "LIVE"} bg={i ? RED : BLU} fg={WHT} glow={0.9} sz={70} /><Cone p={[0, -0.12, 0.03]} k={0.8} /></group>)}
  {[-2.3, 2.3].map((x) => <group key={x} position={[x, 0, 0.3]}><Cyl p={[0, 0.8, 0]} r={0.02} h={1.6} c={INK} /><Box p={[0, 1.65, 0]} s={[0.36, 0.26, 0.2]} c="#2a2d33" rot={[0.3, 0, 0]} /><Box p={[0, 1.6, 0.11]} s={[0.3, 0.2, 0.01]} c="#fff6dc" e="#fff6dc" ei={1.4} line={false} rot={[0.3, 0, 0]} /></group>)}
  <group position={[1.7, 0, 0.6]}>{[-1, 0, 1].map((k) => <Cyl key={k} p={[k * 0.15, 0.45, k === 0 ? -0.15 : 0.08]} r={0.015} h={0.9} c={INK} rot={[k === 0 ? 0.2 : 0, 0, k * 0.2]} />)}<Box p={[0, 1.0, 0]} s={[0.3, 0.22, 0.38]} c="#2a2d33" /><Cyl p={[0, 1.0, -0.25]} r={0.07} h={0.15} c={INK} rot={[Math.PI / 2, 0, 0]} /><Ball p={[0.1, 1.08, 0.12]} r={0.02} c={RED} /></group>
  {children}</>);

// ===================================================================== ночная кухня
const Bacteria: React.FC<{ t: number; kill: number }> = ({ t, kill }) => { const s = useSec(); if (s < t) return null;
  return <>{Array.from({ length: 9 }, (_, i) => { const k = interpolate(s, [t + i * 0.05, t + i * 0.05 + 0.3, kill + i * 0.04, kill + i * 0.04 + 0.25], [0, 1, 1, 0], clamp); if (k < 0.01) return null;
    const ang = i * 0.7 + s * 1.2;
    return <group key={i} position={[Math.cos(ang) * 0.55, 1.55 + Math.sin(ang * 1.3) * 0.25, -1.1 + (i % 3) * 0.08]} scale={k}>
      <Ball p={[0, 0, 0]} r={0.06} c="#7cc243" />{[-1, 1].map((e) => <Ball key={e} p={[e * 0.022, 0.015, 0.05]} r={0.012} c={WHT} />)}{[-1, 1].map((e) => <Ball key={"p" + e} p={[e * 0.022, 0.015, 0.06]} r={0.006} c={INK} />)}</group>; })}</>; };
const Progress: React.FC<{ p: V3; t0: number; t1: number }> = ({ p, t0, t1 }) => { const s = useSec(); if (s < t0 - 0.1) return null; const k = interpolate(s, [t0, t1], [0.001, 1], clamp);
  return (<group position={p}><Box p={[0, 0, -0.02]} s={[1.26, 0.16, 0.02]} c={INK} /><Box p={[-0.6 + 0.6 * k, 0, 0]} s={[1.2 * k, 0.1, 0.02]} c={ORG} e={ORG} ei={0.8} line={false} />
    <Sign p={[0, 0.17, 0]} w={0.8} h={0.13} text={`HEATING ${Math.round(k * 100)}%`} bg={INK} fg={WHT} glow={0.8} sz={70} /></group>); };
const Kitchen: React.FC<{ children?: React.ReactNode }> = ({ children }) => (<>
  <Room w={6} d={4} h={3} wall="#7d8aa3" floor="#3a4256" wain="#5a6680" ceil="#5a6680" sky="#141a35" />
  <ambientLight intensity={0.55} /><hemisphereLight args={["#8ea2ff", "#141a35", 0.5]} /><pointLight position={[0, 2.4, 0.4]} intensity={2.4} decay={1.3} color="#b9c8ff" />
  <mesh position={[-4.4, 2.3, 0.2]}><sphereGeometry args={[0.35, 20, 14]} /><meshBasicMaterial color={[1.4, 1.4, 1.2]} toneMapped={false} /></mesh>
  <Box p={[0, 0.45, -1.45]} s={[2.0, 0.9, 0.7]} c={STEEL} metal={0.4} r={0.4} />
  {/* стеллаж со смесью, фритюр, раковина, кастрюли */}
  <group position={[2.1, 0, -1.6]}>{[0.3, 0.95, 1.6].map((y) => <Box key={y} p={[0, y, 0]} s={[1.2, 0.04, 0.5]} c={STEEL} />)}{[-0.58, 0.58].map((x) => <Box key={x} p={[x, 0.9, 0]} s={[0.04, 1.8, 0.04]} c={STEEL} />)}
    {[0.3, 0.95].flatMap((y, r) => [-0.35, 0, 0.35].map((x, i) => <group key={y + "" + x}><Box p={[x, y + 0.17, 0]} s={[0.3, 0.3, 0.3]} c="#e8d2a8" /><Sign p={[x, y + 0.17, 0.155]} w={0.24} h={0.1} text="MIX" bg={WHT} fg={BLU} glow={0.2} sz={70} /></group>))}</group>
  <group position={[-2.0, 0, -1.55]}><Box p={[0, 0.45, 0]} s={[1.0, 0.9, 0.7]} c={STEEL} metal={0.4} /><Box p={[0, 0.91, 0]} s={[0.8, 0.04, 0.5]} c="#2a2d33" line={false} />
    {[-0.2, 0.2].map((x) => <Box key={x} p={[x, 1.05, -0.1]} s={[0.25, 0.04, 0.3]} c="#9aa3ad" />)}<Sign p={[0, 0.6, 0.355]} w={0.6} h={0.14} text="FRYER" bg={INK} fg={YEL} glow={0.4} sz={70} /></group>
  {[-0.25, 0.25].map((x, i) => <group key={x} position={[x, 2.6, -1.6]}><Cyl p={[0, 0.15, 0]} r={0.005} h={0.3} c={INK} /><Cyl p={[0, 0, 0]} r={0.12 + (i % 2) * 0.03} h={0.06} c="#9aa3ad" rot={[Math.PI / 2, 0, 0]} /></group>)}
  <group position={[-2.5, 0, 0.3]}><Cyl p={[0, 0.17, 0]} r={0.18} h={0.34} c={YEL} /><Cyl p={[0, 0.7, -0.05]} r={0.015} h={1.1} c="#7a4a2c" rot={[0.15, 0, 0]} /></group>
  <Sign p={[-2.2, 2.1, -1.98]} w={0.7} h={0.24} text="WASH HANDS" bg={WHT} fg={BLU} glow={0.3} sz={60} /><Plant p={[2.6, 0, 0.3]} h={0.5} />
  <group position={[-2.75, 0, -0.6]}><Cyl p={[0, 0.25, 0]} r={0.08} h={0.5} c={RED} /><Box p={[0, 0.55, 0]} s={[0.06, 0.1, 0.06]} c={INK} /><Sign p={[0, 0.25, 0.085]} w={0.12} h={0.12} text="!" bg={RED} fg={WHT} glow={0.3} sz={200} /></group>
  <group position={[2.6, 0, -0.5]}><Box p={[0, 0.45, 0]} s={[0.7, 0.9, 0.6]} c={WHT} /><Box p={[0, 0.91, 0]} s={[0.6, 0.02, 0.5]} c="#cfe3f2" line={false} /><Sign p={[0, 0.6, 0.305]} w={0.5} h={0.12} text="FREEZER" bg={BLU} fg={WHT} glow={0.4} sz={70} /></group>
  {[0, 1, 2].map((i) => <group key={i}><Box p={[-1.05, 0.15 + i * 0.3, -1.0]} s={[0.4, 0.28, 0.35]} c="#c98a4b" /><Sign p={[-1.05, 0.15 + i * 0.3, -0.82]} w={0.3} h={0.1} text="CONES" bg={WHT} fg={RED} glow={0.2} sz={70} /></group>)}
  <group position={[1.0, 0.92, -1.45]}>{[0, 1, 2, 3].map((i) => <Cone key={i} p={[i * 0.08, 0.12, 0]} k={0.8} />)}</group>
  <Box p={[0, 2.45, -1.97]} s={[0.9, 0.18, 0.02]} c={YEL} /><Sign p={[0, 2.45, -1.955]} w={0.86} h={0.15} text="CLEAN EVERY NIGHT" bg={YEL} fg={INK} glow={0.4} sz={44} />
  {children}</>);

// ===================================================================== гараж стартапа
const Garage: React.FC<{ children?: React.ReactNode }> = ({ children }) => (<>
  <Room w={6} d={4} h={3} wall="#b9d9c1" floor="#8d939b" wain="#5a8a66" ceil="#e8eef5" sky="#bfe0ff" />
  <ambientLight intensity={0.9} /><hemisphereLight args={["#ffffff", "#ffe9c4", 0.6]} /><pointLight position={[0, 2.5, 0.6]} intensity={3.5} decay={1.2} color="#fff6e6" />
  <Desk p={[0, 0, -1.4]} w={2.0} /><Monitor p={[-0.55, 0.77, -1.55]} screen="#1d2438" />
  {/* перфопанель с инструментами */}
  <Box p={[0, 1.75, -1.97]} s={[2.4, 1.0, 0.03]} c="#c98a4b" />
  {[[-0.9, "#d64545", 0.08, 0.4], [-0.6, "#2f6fd6", 0.05, 0.5], [-0.3, YEL, 0.12, 0.25], [0.1, "#2a2d33", 0.05, 0.45], [0.4, ORG, 0.1, 0.3], [0.75, GRN, 0.06, 0.4]].map(([x, c, w, h], i) =>
    <Box key={i} p={[x as number, 1.8, -1.94]} s={[w as number, h as number, 0.03]} c={c as string} rot={[0, 0, (i % 2 ? 0.15 : -0.1)]} />)}
  <Shelf p={[2.5, 0, -1.6]} w={0.9} h={1.6} /><Plant p={[-2.6, 0, -1.5]} h={0.7} />
  <group position={[-2.3, 0, 0.2]}>{[0, 1, 2].map((i) => <Box key={i} p={[0, 0.18 + i * 0.36, 0]} s={[0.5 - i * 0.06, 0.34, 0.4]} c="#c98a4b" />)}</group>
  <Frame p={[1.4, 2.1, -1.97]} w={0.6} h={0.35} bg={YEL} fg={INK} text="FIX IT!" sz={90} />
  <group position={[-2.75, 1.4, -0.6]} rotation={[0, Math.PI / 2, 0]}><Box p={[0, 0, -0.02]} s={[1.3, 0.8, 0.03]} c="#9aa3ad" /><Box p={[0, 0, 0]} s={[1.22, 0.72, 0.01]} c={WHT} line={false} />
    <Sign p={[0, 0.18, 0.01]} w={1.1} h={0.16} text="MACHINE → BOX → FIX" bg={WHT} fg={BLU} glow={0.3} sz={60} /><Sign p={[0, -0.08, 0.01]} w={0.8} h={0.14} text="ERROR 7 = TOO MUCH MIX" bg={WHT} fg={RED} glow={0.3} sz={40} /></group>
  <group position={[0.75, 0.77, -1.45]}><Box p={[0, 0.01, 0]} s={[0.4, 0.02, 0.28]} c="#5a606b" /><Box p={[0, 0.14, -0.13]} s={[0.4, 0.26, 0.02]} c="#5a606b" rot={[-0.2, 0, 0]} /><Box p={[0, 0.14, -0.115]} s={[0.36, 0.22, 0.005]} c="#1d2438" e="#4ac0ff" ei={0.4} line={false} rot={[-0.2, 0, 0]} /></group>
  <Box p={[-0.15, 0.79, -1.3]} s={[0.4, 0.05, 0.4]} c="#d9b98a" /><Sign p={[-0.15, 0.82, -1.3]} w={0.3} h={0.1} text="PIZZA" bg={RED} fg={WHT} glow={0.3} sz={70} />
  {[0, 1, 2].map((i) => <Cyl key={i} p={[0.45 + i * 0.07, 0.83, -1.15]} r={0.03} h={0.11} c={["#7cc243", "#2fe0c8", YEL][i]} />)}
  <group position={[2.55, 0, 0.1]}><Box p={[0, 0.8, 0]} s={[0.55, 1.6, 0.5]} c={INK} />{Array.from({ length: 8 }, (_, i) => <group key={i}><Box p={[0, 0.25 + i * 0.18, 0.255]} s={[0.45, 0.12, 0.01]} c="#2a2d33" line={false} /><Ball p={[0.17, 0.25 + i * 0.18, 0.27]} r={0.012} c={i % 3 ? "#7cff6a" : "#4ac0ff"} /></group>)}</group><Sign p={[-1.5, 2.3, -1.97]} w={0.8} h={0.22} text="STARTUP HQ" bg={INK} fg="#7cf0ff" glow={0.7} sz={60} />
  {children}</>);
const Sparkle: React.FC<{ p: V3; r: number }> = ({ p, r }) => { const s = useSec(); return <group position={p}>{Array.from({ length: 8 }, (_, i) => { const q = i * 0.8 + s * 0.8, k = 0.5 + 0.5 * Math.sin(s * 7 + i * 2); return <mesh key={i} position={[Math.cos(q) * r, Math.sin(q * 1.7) * r * 0.7, 0.15]} rotation={[0, 0, Math.PI / 4]} scale={0.3 + k}><planeGeometry args={[0.04, 0.04]} /><meshBasicMaterial color={[1.6, 1.5, 0.9]} toneMapped={false} /></mesh>; })}</group>; };
// маленькая коробочка-диагност с зелёным огоньком
const TinyBox: React.FC<{ p: V3; k?: number }> = ({ p, k = 1 }) => { const s = useSec(), on = Math.sin(s * 8) > 0;
  return (<group position={p} scale={k}><Box p={[0, 0.05, 0]} s={[0.22, 0.1, 0.15]} c={INK} /><Box p={[0, 0.05, 0.076]} s={[0.12, 0.05, 0.005]} c="#1d2438" line={false} />
    <Ball p={[0.075, 0.05, 0.08]} r={0.012} c={on ? "#7cff6a" : "#2b5a2b"} /><Cyl p={[-0.08, 0.13, 0]} r={0.005} h={0.08} c={INK} /></group>); };

// ===================================================================== офис
const cashTex = () => canvasTex(256, 128, (g) => { g.fillStyle = "#6cc067"; g.fillRect(0, 0, 256, 128); g.strokeStyle = "#1f4a24"; g.lineWidth = 12; g.strokeRect(0, 0, 256, 128);
  g.fillStyle = "#fffbe6"; g.fillRect(88, 0, 80, 128); g.strokeRect(88, 0, 80, 128); g.fillStyle = "#2b6b33"; g.font = "900 84px Arial Black, Arial"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("$", 128, 68); });
const Brick: React.FC<{ p: V3; nx: number; ny: number; nz: number; grow: [number, number] }> = ({ p, nx, ny, nz, grow }) => { const s = useSec(), k = Math.max(0.001, interpolate(s, grow, [0, 1], clamp));
  const m = useMemo(() => { const ps: [number, number, number, number][] = []; for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) for (let z = 0; z < nz; z++) ps.push([(x - (nx - 1) / 2) * 0.265, 0.045 + y * 0.092, (z - (nz - 1) / 2) * 0.135, (rnd(x + y * 9 + z * 5) - 0.5) * 0.08]);
    const g = new THREE.BoxGeometry(0.26, 0.09, 0.13), mt = new THREE.MeshStandardMaterial({ map: cashTex(), roughness: 0.75 }), im = new THREE.InstancedMesh(g, mt, ps.length), o = new THREE.Object3D();
    ps.forEach(([x, y, z, r], i) => { o.position.set(x, y, z); o.rotation.set(0, r, 0); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }); im.castShadow = true; im.frustumCulled = false; return im; }, []);
  return <group position={p} scale={[1, k, 1]} visible={k > 0.01}><primitive object={m} /></group>; };
const count = (s: number, t0: number, t1: number) => { const k = interpolate(s, [t0, t1], [0, 1], { ...clamp, easing: (q) => 1 - (1 - q) ** 3 }); return "$" + Math.round(900_000_000 * k).toLocaleString("en-US"); };
const Counter: React.FC<{ p: V3; t0: number; t1: number }> = ({ p, t0, t1 }) => { const s = useSec(); if (s < t0 - 0.05) return null; const done = s >= t1;
  return <group position={p} scale={done ? bonkAt(s, t1, 0.25) : bonkAt(s, t0, 0.3)}><Box p={[0, 0, -0.03]} s={[1.72, 0.4, 0.04]} c={INK} /><Sign p={[0, 0, 0]} w={1.65} h={0.33} text={count(s, t0, t1)} bg={done ? YEL : WHT} fg={done ? RED : INK} glow={0.6} sz={80} /></group>; };
const Office: React.FC<{ screen: Keys; children?: React.ReactNode }> = ({ screen, children }) => (<>
  <Room w={6} d={4} h={3} wall="#e8eef5" floor="#4a5f8a" wain={BLU} ceil="#ffffff" sky="#bfe0ff" />
  <ambientLight intensity={0.9} /><hemisphereLight args={["#ffffff", "#dfe8ff", 0.6]} /><pointLight position={[0, 2.5, 0.6]} intensity={3.5} decay={1.2} color="#ffffff" />
  <Box p={[0.4, 1.7, -1.96]} s={[2.0, 1.15, 0.05]} c={INK} /><Box p={[0.4, 1.7, -1.93]} s={[1.9, 1.05, 0.01]} c="#eef2f7" line={false} />
  <Sign p={[0.4, 2.1, -1.92]} w={1.9} h={0.18} text="TO: ALL STORES" bg={BLU} fg={WHT} glow={0.5} sz={36} />
  <Flip p={[0.4, 1.62, -1.91]} w={1.6} h={0.42} keys={screen} sz={66} />
  <Desk p={[1.6, 0, -1.3]} w={1.4} /><Monitor p={[1.8, 0.77, -1.45]} screen="#3d7bd6" /><Chair p={[1.6, 0, -0.75]} c={INK} />
  <Shelf p={[-2.3, 0, -1.7]} w={1.0} h={1.8} /><Plant p={[2.6, 0, -1.5]} h={0.9} /><Plant p={[-2.6, 0, 0.3]} h={0.6} />
  <Frame p={[2.3, 2.1, -1.97]} w={0.6} h={0.45} bg={RED} fg={YEL} text="#1" sz={150} />
  <group position={[-1.5, 0, -1.6]}><Box p={[0, 0.35, 0]} s={[0.32, 0.7, 0.32]} c={WHT} /><Cyl p={[0, 0.9, 0]} r={0.14} h={0.4} c="#8fd0ff" /><Box p={[0.08, 0.5, 0.17]} s={[0.05, 0.05, 0.03]} c={BLU} line={false} /></group>
  <group position={[-0.75, 0, -1.7]}><Box p={[0, 0.6, 0]} s={[0.5, 1.2, 0.5]} c="#9aa3ad" metal={0.3} />{[0.25, 0.6, 0.95].map((y) => <Box key={y} p={[0, y, 0.255]} s={[0.12, 0.03, 0.02]} c={INK} line={false} />)}
    <group position={[0, 1.2, 0]}><Cyl p={[0, 0.05, 0]} r={0.08} h={0.1} c="#c8a24a" /><Cyl p={[0, 0.18, 0]} r={0.025} h={0.16} c="#c8a24a" /><Ball p={[0, 0.32, 0]} r={0.09} c="#ffd23f" s={[1.2, 0.8, 1.2]} /></group></group>
  <group position={[1.55, 0.79, -1.15]}>{[0, 1, 2, 3, 4, 5].map((i) => <Box key={i} p={[0.02 * Math.sin(i * 3), 0.012 + i * 0.022, 0]} s={[0.3, 0.02, 0.4]} c={WHT} />)}</group>
  <Burger p={[1.95, 0.8, -1.05]} k={1.2} /><Cyl p={[1.25, 0.83, -1.05]} r={0.04} h={0.11} c={RED} /><Sign p={[-1.3, 2.55, -1.97]} w={0.9} h={0.2} text="HQ" bg={RED} fg={YEL} glow={0.5} sz={60} />
  {children}</>);


// ===================================================================== подписка
const SubBtn: React.FC<{ t: number }> = ({ t }) => { const s = useSec(), on = s >= t; return <group scale={on ? bonkAt(s, t, 0.2) : 1}><Box p={[0, 0, -0.02]} s={[1.14, 0.28, 0.03]} c={WHT} /><Sign p={[0, 0, 0]} w={1.08} h={0.23} text={on ? "SUBSCRIBED ✓" : "SUBSCRIBE"} bg={on ? "#5a606b" : "#e62e2e"} fg={WHT} glow={0.9} sz={on ? 60 : 72} /></group>; };
const LikeBtn: React.FC<{ t: number }> = ({ t }) => { const s = useSec(), b = s >= t ? bonkAt(s, t, 0.4) : 1; return <group scale={b}><Box p={[0, 0, -0.02]} s={[0.66, 0.28, 0.03]} c={WHT} /><Sign p={[0, 0, 0]} w={0.6} h={0.23} text="♥ LIKE" bg={s >= t ? "#ff3b6b" : "#9aa3ad"} fg={WHT} glow={0.9} sz={118} /></group>; };
const Hearts: React.FC<{ t: number }> = ({ t }) => { const s = useSec() - t; if (s < 0) return null; return <>{Array.from({ length: 9 }, (_, i) => { const q = s * 0.7 - i * 0.16; if (q < 0 || q > 1.1) return null; return <group key={i} position={[-0.42 + Math.sin(i * 2.4 + q * 5) * 0.12, 1.75 + q * 0.75, 0.75]} scale={0.6 + (i % 3) * 0.25}>{[-1, 1].map((k) => <mesh key={k} position={[k * 0.028, 0.02, 0]}><sphereGeometry args={[0.04, 12, 10]} /><meshBasicMaterial color="#ff3b6b" /></mesh>)}<mesh position={[0, -0.022, 0]} rotation={[0, 0, Math.PI]}><coneGeometry args={[0.062, 0.09, 12]} /><meshBasicMaterial color="#ff3b6b" /></mesh></group>; })}</>; };

// ===================================================================== подписи над головами
const Say: React.FC<{ t: number; until?: number; p: V3; text: string; w?: number; bg?: string; fg?: string; sz?: number }> = ({ t, until, p, text, w = 0.95, bg = WHT, fg = INK, sz = 60 }) =>
  <Pop at={t} until={until} p={p} amt={0.5}><Bubble p={[0, 0, 0]} text={text} w={w} h={0.22} sz={sz} bg={bg} fg={fg} /></Pop>;
const Pow: React.FC<{ t: number; p: V3; text: string; rz?: number; w?: number; bg?: string; fg?: string; until?: number; sz?: number }> = ({ t, p, text, rz = 0, w = 0.5, bg = YEL, fg = RED, until, sz = 96 }) =>
  <Pop at={t} until={until ?? t + 1.3} p={p} amt={0.6}><group rotation={[0, 0, rz]}><Box p={[0, 0, -0.02]} s={[w + 0.05, 0.22, 0.02]} c={INK} /><Sign p={[0, 0, 0]} w={w} h={0.17} text={text} bg={bg} fg={fg} glow={0.7} sz={sz} /></group></Pop>;
const Nope: React.FC<{ t: number; p: V3; k?: number }> = ({ t, p, k = 1 }) => <Pop at={t} p={p} amt={0.6}><group scale={k}>{[1, -1].map((r) => <Box key={r} p={[0, 0, 0]} s={[0.5, 0.08, 0.03]} rot={[0, 0, r * 0.78]} c={RED} e={RED} ei={0.4} />)}</group></Pop>;
const Thought: React.FC<{ t: number; until?: number; p: V3; children: React.ReactNode }> = ({ t, until, p, children }) => (<Pop at={t} until={until} p={p} amt={0.5}>
  <Ball p={[0, 0, -0.05]} r={0.2} c={WHT} s={[1.3, 1, 0.3]} />{[[-0.18, -0.22, 0.05], [-0.25, -0.33, 0.03]].map(([x, y, r], i) => <Ball key={i} p={[x, y, 0]} r={r} c={WHT} />)}{children}</Pop>);

// ===================================================================== герои
const HERO = { body: ORG, hair: "spiky" as const };
const CASH1 = { body: RED, hair: "bowl" as const, lanyard: true, cap: RED };
const CASH2 = { body: RED, hair: "long" as const, lanyard: true, cap: RED };
const CASH3 = { body: "#2a2d33", hair: "slick" as const, tie: YEL, lanyard: true };
const BOSS = { body: BLU, hair: "slick" as const, tie: RED };
const h = (pos: V3, expr: [number, string][], x: Partial<Actor> = {}): Actor => ({ pos, seed: 1, look: HERO, expr, ...x });
const who = (look: any, seed: number) => (pos: V3, expr: [number, string][], x: Partial<Actor> = {}): Actor => ({ pos, seed, look, expr, ...x });
const c1 = who(CASH1, 3), c2 = who(CASH2, 5), c3 = who(CASH3, 6), boss = who(BOSS, 4);
const eng1 = who({ body: "#2fe0c8", hair: "long" as const }, 8), eng2 = who({ body: "#7cc243", hair: "spiky" as const }, 9), owner = who({ body: RED, hair: "bowl" as const, tie: YEL }, 11);
const tech = who({ body: "#5a606b", hair: "slick" as const, lanyard: true }, 12);
// персонал и гости закусочной (живые лица: эмоции меняются сами)
const FRY: Actor = { pos: [1.85, 0, -1.62], seed: 21, look: { body: RED, hair: "spiky", cap: RED, lanyard: true }, expr: life(2, ["grin", "neutral", "proud", "smug", "grin", "nervous"]),
  handF: [[0, -0.25, 0.66], [99, -0.25, 0.66]] };
const TRAYGUY: Actor = { pos: [-2.0, 0, -1.62], seed: 22, look: { body: YEL, hair: "bowl", cap: RED, lanyard: true }, expr: life(5, ["neutral", "grin", "blank", "smug", "proud"]),
  handF: [[0, -0.24, 0.62], [99, -0.24, 0.62]], handB: [[0, 0.24, 0.62], [99, 0.24, 0.62]] };
const KID: Actor = { pos: [-2.6, 0, 0.55], seed: 23, look: { body: "#2fe0c8", hair: "bowl" }, expr: life(7, ["laugh", "grin", "proud", "grin"]) };
const EATER: Actor = { pos: [2.65, 0, 0.75], seed: 24, look: { body: "#8e6bd6", hair: "long" }, expr: life(9, ["grin", "smug", "proud", "neutral"]), handF: [[0, -0.22, 0.66], [99, -0.22, 0.66]] };
const inHand = (p: V3, z = 0.66, dx = -0.22): V3 => [p[0] + dx, p[1] + z, p[2] + 0.08];
const start = (p: number) => Math.max(0, at(p, 0) - 0.1);
const S = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(start).concat(END);
type Shot = { t: number; cam: [V3, V3, V3, V3, number, number]; light?: LightPreset; bg?: string; body: React.ReactNode };
const PHONE: K3[] = [[0, -0.2, 0.62], [99, -0.2, 0.62]];
const BEHIND = -1.5;   // где стоит кассир (за стойкой)

// ---- 1. хук: аппарат, который ломается чаще всего
const H1 = h([0.55, 0, -0.3], [[0, "grin"], [a(0, 4), "shock"], [a(0, 7), "blank"], [a(0, 9), "smug"], [a(0, 12), "proud"]], { handF: pointKeys(a(0, 9), -0.9, 0.9, 1.4, "f") });
const C1a = c1([-0.25, 0, BEHIND], [[0, "neutral"], [a(0, 4), "nervous"], [a(0, 10), "blank"]]);
// ---- 2. жара, хочу мороженое
const W2: K3[] = [[S[1], 1.6, 0.3], [a(1, 7), 0.5, -0.3]];
const H2 = h([0.35, 0, -0.3], [[0, "nervous"], [a(1, 3), "terror"], [a(1, 5), "nervous"], [a(1, 9), "grin"], [a(1, 11), "proud"]], { walk: W2, handB: up(a(1, 2), a(1, 4), "b", 0.36, HEAD_Z + 0.05) });
const C2a = c1([-0.3, 0, BEHIND], [[0, "blank"], [a(1, 9), "neutral"], [a(1, 11), "blank"]], { handF: PHONE });
// ---- 3. «Machine's broken»
const H3 = h([0.45, 0, -0.35], [[0, "proud"], [a(1, 15), "neutral"], [a(1, 18), "shock"], [a(1, 19) + 0.3, "nervous"]], { talk: [] });
const C3a = c1([-0.15, 0, BEHIND], [[0, "blank"], [a(1, 18), "stern"], [a(1, 19) + 0.3, "blank"]], { handF: PHONE, talk: [[a(1, 18), a(1, 19) + 0.4]] });
// ---- 4–5. второй и третий ресторан
const H4 = h([0.45, 0, -0.35], [[0, "nervous"], [a(2, 2), "stern"]], {});
const C4 = c2([-0.15, 0, BEHIND], [[0, "blank"], [a(2, 2), "smug"]], { talk: [[a(2, 2), a(2, 2) + 0.6]] });
const H5 = h([0.45, 0, -0.35], [[0, "stern"], [a(2, 6), "terror"]], { handF: up(a(2, 6), a(2, 7), "f"), handB: up(a(2, 6), a(2, 7), "b") });
const C5 = c3([-0.15, 0, BEHIND], [[0, "neutral"], [a(2, 6), "blank"]], { talk: [[a(2, 6), a(2, 6) + 0.6]] });
// ---- 6. карта
const H6 = h([-0.65, 0, -0.2], [[0, "neutral"], [a(2, 9), "realize"], [a(2, 13), "shock"], [a(2, 16), "terror"]], { handB: pointKeys(a(2, 11), 0.8, 1.0, 1.6, "b") });
// ---- 7. «Как вообще так часто ломать мороженое?»
const H7 = h([0.05, 0, -0.3], [[0, "realize"], [a(3, 2), "stern"], [a(3, 5), "nervous"], [a(3, 8), "realize"]], { handF: up(a(3, 1), a(3, 8) + 0.3, "f", 0.42, HEAD_Z + 0.1), handB: up(a(3, 1), a(3, 8) + 0.3, "b", 0.42, HEAD_Z + 0.1) });
// ---- 8. ночная кухня: прогрев 4 часа, блокировка
const M8: K3[] = [[a(4, 15) - 0.1, 1.9, 0.2], [a(4, 18), 0.9, -0.45]];
const T8 = tech([0.9, 0, -0.45], [[0, "neutral"], [a(4, 17), "realize"], [a(4, 20), "shock"], [a(4, 21), "terror"]], { walk: M8, hidden: [[0, a(4, 15) - 0.1]], handF: up(a(4, 20), a(4, 21) + 0.6, "f"), handB: up(a(4, 20), a(4, 21) + 0.6, "b") });
// ---- 9. аналогия с телефоном
const H9 = h([-0.25, 0, -0.35], [[0, "grin"], [a(5, 5), "realize"], [a(5, 7), "stern"], [a(5, 12), "nervous"], [a(5, 17), "shock"]], { handF: [[0, ...REST_F], [a(5, 1), -0.24, 0.72], [99, -0.24, 0.72]] });
const R9 = tech([0.75, 0, -0.6], [[0, "smug"], [a(5, 15), "proud"], [a(5, 17), "smug"]], { hidden: [[0, a(5, 12) - 0.05]], handB: pointKeys(a(5, 14), -0.2, 1.0, 1.0, "b"), talk: [[a(5, 17), a(5, 19) + 0.4]] });
// ---- 10. гараж: коробочка
const E1 = eng1([-1.0, 0, -0.7], [[0, "neutral"], [a(6, 2), "proud"], [a(6, 7), "grin"], [a(6, 13), "laugh"]], { handB: pointKeys(a(6, 5), 0.6, 0.2, 1.2, "b") });
const E2 = eng2([-0.4, 0, -0.85], [[0, "grin"], [a(6, 4), "realize"], [a(6, 8), "proud"], [a(6, 13), "laugh"]], {});
const O10 = owner([0.85, 0, -0.5], [[0, "neutral"], [a(6, 11), "realize"], [a(6, 13), "laugh"]], { walk: [[a(6, 10), 1.8, 0.1], [a(6, 12), 0.85, -0.5]], handF: up(a(6, 13), 99, "f"), handB: up(a(6, 13), 99, "b") });
// ---- 11–12. офис: письмо и иск
const B11 = boss([-0.55, 0, -0.45], [[0, "smug"], [a(7, 2), "stern"], [a(7, 4), "stern"], [a(7, 6), "smug"]], { handB: pointKeys(a(7, 4), 0.8, 0.9, 1.4, "b"), talk: [[a(7, 4), a(7, 6) + 0.4]] });
const B12 = boss([0.6, 0, -0.5], [[0, "smug"], [a(7, 9), "shock"], [a(7, 11), "terror"], [a(7, 12) + 0.4, "nervous"]], { handF: up(a(7, 9), a(7, 12) + 0.6, "f"), handB: up(a(7, 9), a(7, 12) + 0.6, "b") });
const E12 = eng1([-1.0, 0, -0.35], [[0, "stern"], [a(7, 9), "smug"], [a(7, 12), "proud"]], { handB: pointKeys(a(7, 9), 0.8, 0.6, 1.2, "b") });
const E12b = eng2([-0.4, 0, -0.55], [[0, "stern"], [a(7, 10), "grin"], [a(7, 12), "laugh"]]);
// ---- 13. финал: снова у кассы
const H13 = h([0.45, 0, -0.35], [[0, "neutral"], [a(8, 2), "nervous"], [a(8, 6), "grin"], [a(8, 8), "blank"], [a(8, 9) + 0.3, "holdlaugh"]], { talk: [[a(8, 6), a(8, 7) + 0.4]] });
const C13 = c1([-0.15, 0, BEHIND], [[0, "blank"], [a(8, 8), "stern"], [a(8, 9) + 0.3, "blank"]], { handF: PHONE, talk: [[a(8, 8), a(8, 9) + 0.4]] });

const CLICK = a(9, 1) + 0.15, LIKE = a(9, 3);
const H14 = h([-0.4, 0, -0.1], [[0, "grin"], [a(9, 0), "proud"], [a(9, 3), "laugh"], [a(9, 4), "grin"], [a(9, 7), "smug"], [a(9, 11), "laugh"]], { talk: [[a(9, 0), a(9, 3) + 0.3], [a(9, 4), a(9, 12) + 0.3]], handF: up(a(9, 0), a(9, 3) + 0.4, "f", 0.36, HEAD_Z + 0.3) });
const C14 = c1([0.4, 0, -0.2], [[0, "smug"], [a(9, 1), "grin"], [a(9, 3), "proud"], [a(9, 9), "realize"], [a(9, 11), "laugh"]], { handB: up(a(9, 3), a(9, 7), "b", 0.34) });
const CAM = (x = 0, z = 2.7): Shot["cam"] => [[x + 0.25, 1.32, z], [x - 0.05, 1.3, z - 0.2], [x * 0.5, 1.05, -1.2], [x * 0.5, 1.05, -1.2], 70, 68];
const SHOTS: Shot[] = [
  // 1. «One machine in America breaks more than anything else. And every McDonald's has one.»
  { t: 0, cam: [[0.8, 1.6, 3.3], [0.45, 1.55, 2.9], [-0.2, 1.0, -1.4], [-0.15, 1.0, -1.4], 72, 70], body: <Diner broken={a(0, 4)} guests>
    {D([H1, C1a])}<Cone p={inHand(H1.pos)} k={1.4} /><Pow t={a(0, 11)} p={[-1.25, 2.15, -1.7]} text="IN EVERY ONE" w={0.8} until={99} sz={70} /></Diner> },
  // 2. «Imagine it's 100 degrees… ask for ice cream.»
  { t: S[1], cam: [[-0.1, 1.55, 3.2], [0.25, 1.5, 2.9], [0.2, 1.0, -1.0], [0.2, 1.0, -1.0], 72, 70], body: <Diner heat={a(1, 2)} guests>
    {D([H2, C2a])}<Thought t={a(1, 11)} p={[0.75, 1.75, -0.2]}><Cone p={[0, -0.03, 0.06]} k={1.2} /></Thought></Diner> },
  // 3. «The cashier doesn't look up. "Machine's broken."»
  { t: a(1, 13) - 0.08, cam: [[0.4, 1.35, 2.2], [0.25, 1.32, 1.95], [0.1, 1.0, -1.1], [0.1, 1.0, -1.1], 66, 64], body: <Diner broken={-1}>
    {D([H3, C3a])}<Say t={a(1, 18)} p={[0.0, 1.78, -1.25]} text="MACHINE'S BROKEN." w={1.1} sz={46} /></Diner> },
  // 4. «Next McDonald's. "Broken."»
  { t: S[2], cam: CAM(0.1, 1.9), body: <Diner wall="#d9f0ff" store={[[-9, "STORE #2", BLU, WHT]]} broken={-1}>
    {D([H4, C4])}<Say t={a(2, 2)} p={[0.0, 1.78, -1.25]} text="BROKEN." w={0.6} bg={YEL} fg={RED} sz={80} /></Diner> },
  // 5. «The third one. "Broken."»
  { t: a(2, 3) - 0.08, cam: CAM(-0.1, 1.8), body: <Diner wall="#ffe0ec" store={[[-9, "STORE #3", RED, WHT]]} broken={-1}>
    {D([H5, C5])}<Say t={a(2, 6)} p={[0.0, 1.78, -1.25]} text="BROKEN!!" w={0.6} bg={RED} fg={WHT} sz={80} /></Diner> },
  // 6. «There's even a live map of every broken machine in the country.»
  { t: a(2, 7) - 0.08, cam: [[0.3, 1.5, 2.6], [0.05, 1.5, 2.3], [0, 1.3, -1.6], [0, 1.35, -1.6], 72, 70], body: <Studio><MapWall t0={a(2, 10)} t1={a(2, 18) + 0.4} />{D([H6])}</Studio> },
  // 7. «So how do you break ice cream this often?»
  { t: S[3], cam: [[0.25, 1.3, 1.75], [0.0, 1.3, 1.55], [0, 1.05, -1.0], [0, 1.08, -1.0], 68, 66], body: <Diner broken={-1}>
    {D([H7])}<Pop at={a(3, 1)} p={[0.55, 1.7, -0.3]} amt={0.5}><Sign p={[0, 0, 0]} w={0.24} h={0.3} text="?" bg={YEL} fg={RED} glow={0.6} sz={420} /></Pop>
    <Pop at={a(3, 5)} p={[-0.55, 1.75, -0.3]} amt={0.5}><Cone p={[0, 0, 0]} k={1.4} /></Pop><Nope t={a(3, 7)} p={[-0.55, 1.75, -0.25]} k={0.6} /></Diner> },
  // 8. «Every night, the machine heats itself… up to 4 hours. If anything goes wrong, it locks itself.»
  { t: S[4], light: "night", bg: "#141a35", cam: [[-0.5, 1.45, 2.2], [0.3, 1.4, 1.9], [0, 1.15, -1.4], [0.1, 1.15, -1.4], 70, 68], body: <Kitchen>
    <Machine p={[0, 0.9, -1.4]} heat={[a(4, 4), a(4, 15)]} status={[[-9, "IDLE", "#2a2d33", "#7cf0ff"], [a(4, 4), "HEATING", ORG, WHT], [a(4, 18), "ERROR", RED, WHT], [a(4, 20), "LOCKED", RED, YEL]]} lock={a(4, 20)} />
    <Flip p={[-1.1, 2.15, -1.97]} w={0.9} h={0.3} keys={[[-9, "1:00 AM", INK, "#7cf0ff"], [a(4, 13), "5:00 AM", INK, YEL]]} sz={80} />
    <Progress p={[1.1, 2.15, -1.95]} t0={a(4, 9)} t1={a(4, 14)} /><Bacteria t={a(4, 3)} kill={a(4, 7)} />
    <Pow t={a(4, 13)} p={[0, 2.05, -1.3]} text="4 HOURS" w={0.6} until={a(4, 18)} />
    {D([T8])}</Kitchen> },
  // 9. «Like a phone that sometimes won't turn on… only one repairman can fix it. For a fee.»
  { t: S[5], cam: [[0.3, 1.35, 2.0], [0.0, 1.33, 1.8], [0, 1.05, -1.0], [0, 1.05, -1.0], 70, 68], body: <Living>
    {D([H9, R9])}
    <group position={[H9.pos[0] - 0.3, 0.95, H9.pos[2] + 0.25]} scale={1.6}><Box p={[0, 0, -0.01]} s={[0.17, 0.3, 0.02]} c={INK} r={0.3} />
      <Flip p={[0, 0, 0.005]} w={0.14} h={0.26} keys={[[-9, "☺", "#4ac0ff", WHT], [a(5, 5), "OFF", "#111318", "#5a606b"]]} sz={150} frame={INK} /></group>
    <Say t={a(5, 13)} p={[0.5, 1.62, -0.5]} text="ONLY ME." w={0.62} bg={INK} fg={YEL} sz={80} />
    <Pow t={a(5, 17)} p={[0.5, 1.95, -0.45]} text="$$$" w={0.4} until={99} bg={GRN} fg={WHT} sz={120} /></Living> },
  // 10. «Two engineers built a tiny box… Restaurant owners loved it.»
  { t: S[6], cam: [[-0.2, 1.4, 2.1], [0.15, 1.38, 1.9], [0, 1.05, -1.1], [0.05, 1.05, -1.1], 70, 68], body: <Garage>
    <Pop at={a(6, 4)} p={[0.35, 0.78, -1.2]} amt={0.7}><TinyBox p={[0, 0, 0]} k={2.2} /><Sparkle p={[0, 0.15, 0]} r={0.3} /></Pop>
    <Flip p={[-0.55, 1.09, -1.52]} w={0.46} h={0.25} keys={[[-9, "...", "#1d2438", WHT], [a(6, 7), "ERROR FOUND", YEL, INK], [a(6, 10), "FIXED ✓", "#7cc243", WHT]]} sz={60} />
    {D([E1, E2, O10])}<Pow t={a(6, 13)} p={[0.85, 1.85, -0.4]} text="LOVE IT!" w={0.55} until={99} bg={RED} fg={WHT} /><Confetti t={a(6, 13)} p={[0.4, 2.3, -0.6]} n={50} /></Garage> },
  // 11. «Then McDonald's emailed everyone: "Don't use it."»
  { t: S[7], cam: [[0.35, 1.4, 2.1], [0.05, 1.38, 1.9], [0, 1.15, -1.3], [0.05, 1.15, -1.3], 70, 68], body: <Office screen={[[-9, "NEW EMAIL", "#eef2f7", INK], [a(7, 4), "DON'T USE IT!", RED, WHT]]}>
    {D([B11])}<Pop at={a(7, 3)} p={[0.25, 0.8, -0.85]} amt={0.6}><TinyBox p={[0, 0, 0]} k={1.3} /></Pop><Nope t={a(7, 5)} p={[0.25, 0.92, -0.75]} k={0.5} /></Office> },
  // 12. «The startup sued for $900 million.»
  { t: a(7, 7) - 0.08, cam: [[-0.3, 1.45, 2.3], [0.0, 1.45, 2.05], [0, 1.15, -1.2], [0, 1.2, -1.2], 72, 70], body: <Office screen={[[-9, "DON'T USE IT!", RED, WHT], [a(7, 9), "LAWSUIT", INK, YEL]]}>
    <Counter p={[0.3, 2.45, -1.6]} t0={a(7, 10)} t1={a(7, 12) + 0.2} /><Brick p={[1.5, 0, -0.6]} nx={2} ny={9} nz={3} grow={[a(7, 10), a(7, 12) + 0.3]} />
    {D([B12, E12, E12b])}</Office> },
  // 13. «And you're back at the counter. "Ice cream?" "Machine's broken."»
  { t: S[8], cam: [[0.45, 1.35, 2.2], [0.2, 1.28, 1.6], [0.1, 1.02, -1.1], [0.1, 1.02, -1.1], 70, 66], body: <Diner broken={-1} guests>
    {D([H13, C13])}<Say t={a(8, 6)} until={a(8, 8)} p={[0.55, 1.62, -0.2]} text="ICE CREAM?" w={0.7} />
    <Say t={a(8, 8)} p={[0.0, 1.78, -1.25]} text="MACHINE'S BROKEN." w={1.1} sz={46} /></Diner> },
  // 14. «Subscribe and hit like! I've got a lot more interesting stuff for you.»
  { t: S[9], cam: [[0.35, 1.5, 2.3], [0, 1.45, 2.0], [0, 1.28, -0.5], [0, 1.28, -0.5], 74, 72], body: <Diner broken={-1} guests><Confetti t={CLICK} p={[0, 2.2, 0]} n={60} w={1.2} loop />
    {D([H14, C14])}<Cone p={[C14.pos[0] - 0.22, 0.7, C14.pos[2] + 0.1]} k={1.4} />
    <group position={[0.95, 0, -0.7]}><Pop at={a(9, 0) - 0.05} p={[-0.95, 1.6, 0.7]} amt={0.4}><SubBtn t={CLICK} /></Pop><Pop at={a(9, 2)} p={[-0.95, 1.94, 0.7]} amt={0.4}><LikeBtn t={LIKE} /></Pop></group>
    <group position={[0.6, -0.1, -0.7]}><Hearts t={LIKE} /></group><Cursor t={CLICK} p={[0.42, 1.48, 0.1]} /></Diner> },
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
        <Scene3D t0={from / VFPS} cam={[[s.t, p0, l0, f0], [t1, p1, l1, f1]]} focus={[0, 1, -1]} light={s.light} bg={s.bg} exposure={s.light === "night" ? 1.6 : 1.45}>{s.body}</Scene3D>
      </Sequence>);
    })}
    <Caption />
  </AbsoluteFill>
);
