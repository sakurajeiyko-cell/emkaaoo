// РОЛИК «Timmy waited for GTA 6»: 13 шотов по таймингам английского голоса (секунды голоса).
// Голос и музыка сводятся в .github/workflows/render.yml — здесь только картинка и субтитры.
import React from "react";
import * as THREE from "three";
import { AbsoluteFill, Sequence, interpolate, spring, staticFile, useCurrentFrame } from "remotion";
import { loadFont } from "@remotion/fonts";
import plan from "./plan.json";
import { FPS, VFPS, Scene3D, Room, Box, Sign, Clock, Shelf, Plant, Desk, Chair, Monitor, Door, Doodle, Actor, CamKey,
  pointKeys, bonkAt, useSec, HIP, HEAD_Z, REST_F, REST_B, LightPreset } from "./kit";

const fontFamily = "Montserrat";
loadFont({ family: fontFamily, url: staticFile("fonts/montserrat-latin-900-normal.woff2"), weight: "900" });
type V3 = [number, number, number];
type K3 = [number, number, number];
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const hide = (s: number) => (s ? 1 : 0.0001);

// ===================================================================== реквизит
const Jar: React.FC<{ p: V3; scale?: number; coins?: number; label?: boolean }> = ({ p, scale = 1, coins = 5, label = true }) => (
  <group position={p} scale={[scale, scale, scale]}>
    <mesh position={[0, 0.12, 0]} castShadow><cylinderGeometry args={[0.1, 0.1, 0.24, 24]} />
      <meshStandardMaterial color="#cdeeff" transparent opacity={0.55} roughness={0.15} emissive="#bfe8ff" emissiveIntensity={0.15} /></mesh>
    <Box p={[0, 0.255, 0]} s={[0.17, 0.035, 0.17]} c="#d64545" />
    {Array.from({ length: coins }, (_, i) => (
      <Box key={i} p={[((i * 37) % 7 - 3) * 0.018, 0.015 + Math.floor(i / 3) * 0.02, ((i * 53) % 5 - 2) * 0.018]} s={[0.05, 0.012, 0.05]} c="#f2c230" metal={0.6} r={0.35} line={false} />
    ))}
    {label ? <Sign p={[0, 0.13, 0.102]} w={0.14} h={0.07} text="GTA" bg="#f6f3ea" fg="#d64545" glow={0.3} /> : null}
  </group>
);
const Sneakers: React.FC<{ p: V3; k: number; c: string; scale?: number }> = ({ p, k, c, scale = 1 }) => (
  <group position={p} scale={[k * scale, k * scale, k * scale]}>
    {[-1, 1].map((s) => (<group key={s} position={[s * 0.08, 0, 0]}>
      <Box p={[0, 0.02, 0]} s={[0.12, 0.04, 0.28]} c="#f6f3ea" />
      <Box p={[0, 0.08, -0.03]} s={[0.11, 0.08, 0.2]} c={c} />
      <Box p={[0, 0.125, -0.1]} s={[0.1, 0.03, 0.06]} c={c} line={false} />
    </group>))}
  </group>
);
const Coin: React.FC<{ p: V3 }> = ({ p }) => <Box p={p} s={[0.06, 0.012, 0.06]} c="#f2c230" metal={0.6} r={0.35} line={false} />;
const Rug: React.FC<{ p: V3; s: [number, number]; c: string }> = ({ p, s, c }) => <Box p={p} s={[s[0], 0.01, s[1]]} c={c} line={false} />;

// ---------- спальня Тимми
const Bedroom: React.FC<{ jar?: React.ReactNode; cal?: React.ReactNode; tree?: boolean }> = ({ jar, cal, tree }) => (<>
  <Room wall="#5b7fc9" floor="#8a5a3c" wain="#3f5f9f" ceil="#8f897d" sky="#bfe0ff" />
  <Rug p={[0.2, 0.006, -0.3]} s={[2.0, 1.3]} c="#2f9e9a" />
  {/* кровать справа */}
  <Box p={[2.1, 0.22, -1.0]} s={[1.2, 0.44, 1.9]} c="#e8e4dc" />
  <Box p={[2.1, 0.5, -0.8]} s={[1.24, 0.12, 1.4]} c="#d64545" />
  <Box p={[2.1, 0.55, -1.7]} s={[0.75, 0.15, 0.35]} c="#ffffff" />
  <Box p={[2.1, 0.7, -1.98]} s={[1.32, 1.0, 0.06]} c="#7a4a2c" />
  {/* стол с монитором слева */}
  <Desk p={[-1.25, 0, -1.6]} w={1.3} />
  <Monitor p={[-1.3, 0.775, -1.65]} screen="#e46b2b" />
  <Box p={[-0.85, 0.79, -1.5]} s={[0.36, 0.02, 0.14]} c="#2a2d33" />
  <Chair p={[-1.1, 0, -0.95]} rotY={Math.PI} c="#e46b2b" />
  {/* полка для банки */}
  <Box p={[0.55, 1.32, -1.86]} s={[0.9, 0.04, 0.26]} c="#7a4a2c" />
  <Box p={[0.85, 1.42, -1.86]} s={[0.1, 0.16, 0.12]} c="#3f8a4b" />
  {jar}
  {/* постеры и часы */}
  <Sign p={[-1.0, 2.25, -1.97]} w={0.7} h={0.5} text="LEVEL UP" bg="#f2c230" fg="#1d1f23" glow={0.2} sz={70} />
  <Sign p={[1.45, 2.1, -1.97]} w={0.5} h={0.66} text="GAMER" bg="#20354f" fg="#2fe0c8" glow={0.25} sz={80} />
  <Clock p={[-2.2, 2.3, -1.98]} hh={7} mm={40} />
  {cal}
  <Shelf p={[-2.55, 0, -1.2]} rotY={Math.PI / 2} w={0.9} h={1.5} />
  <Plant p={[2.75, 0, 0.2]} h={0.6} />
  <Box p={[0.9, 0.12, 0.2]} s={[0.45, 0.24, 0.35]} c="#2f6fd6" />
  <Box p={[0.9, 0.26, 0.2]} s={[0.25, 0.04, 0.18]} c="#1d1f23" />
  {tree ? <XmasTree /> : null}
</>);

const XmasTree: React.FC = () => {
  const sec = useSec();
  const on = sec >= 35.8;
  const s = bonkAt(sec, 35.8, 0.25);
  const cols = ["#ff4d4d", "#ffd23f", "#4dd2ff", "#7dff7a", "#ff8fe0"];
  return (<group position={[-1.9, 0, -1.25]} scale={[s, s, s]}>
    <Box p={[0, 0.12, 0]} s={[0.16, 0.24, 0.16]} c="#7a4a2c" />
    {[0, 1, 2].map((i) => <mesh key={i} position={[0, 0.55 + i * 0.42, 0]} castShadow>
      <coneGeometry args={[0.62 - i * 0.16, 0.7, 10]} /><meshStandardMaterial color="#2f7a3f" roughness={0.8} /></mesh>)}
    <mesh position={[0, 1.66, 0]}><octahedronGeometry args={[0.1]} /><meshBasicMaterial color={on ? [2.2, 1.8, 0.4] : [0.8, 0.7, 0.2]} toneMapped={false} /></mesh>
    {Array.from({ length: 16 }, (_, i) => {
      const lvl = i % 3, a = i * 2.4, r = 0.5 - lvl * 0.15;
      const c = new THREE.Color(cols[i % 5]).multiplyScalar(on ? (1.6 + 0.6 * Math.sin(sec * 6 + i)) : 0.4);
      return <mesh key={i} position={[Math.cos(a) * r, 0.35 + lvl * 0.42 + 0.1, Math.sin(a) * r]}>
        <sphereGeometry args={[0.035, 10, 10]} /><meshBasicMaterial color={c} toneMapped={false} /></mesh>;
    })}
    <Box p={[0.55, 0.12, 0.35]} s={[0.26, 0.24, 0.26]} c="#d64545" /><Box p={[0.55, 0.12, 0.35]} s={[0.05, 0.25, 0.27]} c="#ffd23f" line={false} />
    <Box p={[-0.5, 0.1, 0.45]} s={[0.3, 0.2, 0.22]} c="#2f6fd6" /><Box p={[-0.5, 0.1, 0.45]} s={[0.31, 0.21, 0.05]} c="#f6f3ea" line={false} />
  </group>);
};

const Snow: React.FC = () => {
  const sec = useSec();
  return (<>{Array.from({ length: 36 }, (_, i) => {
    const y = 2.6 - ((sec * 0.35 + i * 0.173) % 2.2);
    return <mesh key={i} position={[-3.25 - (i % 6) * 0.22, y, -0.65 + ((i * 0.37) % 1.7)]}>
      <sphereGeometry args={[0.025, 8, 8]} /><meshBasicMaterial color={[1.3, 1.3, 1.4]} toneMapped={false} /></mesh>;
  })}</>);
};

// ---------- кухня
const Kitchen: React.FC<{ jarCoins?: number; coinAt?: number; jarBonk?: number[] }> = ({ jarCoins = 6, coinAt, jarBonk = [] }) => {
  const sec = useSec();
  const plus = sec >= 16.7;
  const coinY = coinAt === undefined ? -1 : interpolate(sec, [coinAt, coinAt + 0.75], [1.45, 0.86], clamp);
  const jb = jarBonk.reduce((m, t) => m * bonkAt(sec, t, 0.3), 1);
  return (<>
    <Room wall="#f2b36b" floor="#c9c4b8" wain="#e08a4a" ceil="#8f897d" sky="#cfe9ff" />
    <Box p={[-1.95, 0.9, -1.55]} s={[0.8, 1.8, 0.7]} c="#f6f3ea" r={0.4} />
    <Box p={[-1.95, 1.25, -1.19]} s={[0.78, 0.02, 0.02]} c="#9aa3ad" line={false} />
    <Box p={[-1.65, 1.55, -1.18]} s={[0.04, 0.35, 0.04]} c="#9aa3ad" line={false} />
    <group position={[-1.95, 0.85, -1.18]} scale={plus ? bonkAt(sec, 16.7, 0.5) : 0.0001}>
      <Sign p={[0, 0, 0]} w={0.5} h={0.4} text="18+" bg="#d64545" fg="#ffffff" glow={0.5} sz={150} /></group>
    <Box p={[0.6, 0.45, -1.7]} s={[3.0, 0.9, 0.6]} c="#3f8a4b" />
    <Box p={[0.6, 0.92, -1.7]} s={[3.04, 0.05, 0.64]} c="#efe6d2" />
    <Box p={[0.6, 2.05, -1.82]} s={[3.0, 0.6, 0.35]} c="#3f8a4b" />
    <Box p={[1.4, 0.96, -1.7]} s={[0.6, 0.03, 0.5]} c="#2a2d33" />
    <Box p={[-0.2, 1.05, -1.75]} s={[0.22, 0.22, 0.22]} c="#d64545" />
    <Box p={[0.3, 1.02, -1.8]} s={[0.12, 0.16, 0.12]} c="#2f6fd6" />
    <Clock p={[0.6, 2.6, -1.98]} hh={8} mm={15} />
    <Plant p={[2.6, 0, -1.6]} h={0.7} />
    {/* стол с банкой */}
    <Box p={[0.05, 0.75, -0.6]} s={[1.0, 0.05, 0.7]} c="#b8784a" r={0.6} />
    {[-1, 1].flatMap((sx) => [-1, 1].map((sz) => <Box key={sx + "" + sz} p={[0.05 + sx * 0.44, 0.37, -0.6 + sz * 0.29]} s={[0.05, 0.74, 0.05]} c="#7a4a2c" />))}
    <Box p={[-0.25, 0.79, -0.45]} s={[0.22, 0.02, 0.22]} c="#f6f3ea" line={false} />
    <Jar p={[0.1, 0.775, -0.6]} coins={jarCoins + (coinAt !== undefined && sec >= coinAt + 0.75 ? 1 : 0)} scale={jb} />
    {coinAt !== undefined && sec >= coinAt - 0.3 && coinY > 0.87 ? <Coin p={[0.1, coinY, -0.6]} /> : null}
  </>);
};

// ---------- магазин
const Store: React.FC<{ boxOnCounter?: boolean; badge?: number }> = ({ boxOnCounter = true, badge = 999 }) => {
  const sec = useSec();
  const cols = ["#d64545", "#2f6fd6", "#f2c230", "#3f8a4b", "#8e6bd6", "#e46b2b", "#2f9e9a"];
  return (<>
    <Room wall="#2f3d70" floor="#e8e4dc" wain="#20294f" ceil="#5a5f73" window={false} />
    <Sign p={[0, 2.45, -1.96]} w={1.5} h={0.3} text="GAME STORE" bg="#1d1f23" fg="#ffd23f" glow={0.9} sz={62} />
    {[0, 1, 2, 3].map((row) => (<group key={row}>
      <Box p={[0, 0.5 + row * 0.45, -1.85]} s={[5.4, 0.04, 0.3]} c="#7a4a2c" />
      {Array.from({ length: 22 }, (_, i) => <Box key={i} p={[-2.55 + i * 0.24, 0.62 + row * 0.45, -1.85]} s={[0.17, 0.22, 0.04]} c={cols[(i + row * 3) % 7]} line={i % 2 === 0} />)}
    </group>))}
    <Sign p={[2.2, 2.55, -1.96]} w={0.6} h={0.3} text="NEW!" bg="#d64545" fg="#ffffff" glow={0.6} sz={110} />
    {/* прилавок */}
    <Box p={[-0.45, 0.37, -0.9]} s={[2.0, 0.74, 0.6]} c="#d64545" />
    <Box p={[-0.45, 0.76, -0.9]} s={[2.04, 0.04, 0.64]} c="#efe6d2" />
    <Box p={[-1.1, 0.88, -0.95]} s={[0.36, 0.2, 0.3]} c="#2a2d33" />
    <Box p={[-1.1, 1.04, -1.0]} s={[0.3, 0.14, 0.04]} c="#3d7bd6" e="#3d7bd6" ei={0.6} />
    <Plant p={[2.6, 0, -1.4]} h={0.8} />
    <Box p={[1.9, 0.4, -1.2]} s={[0.6, 0.8, 0.5]} c="#f2c230" />
    {[0, 1, 2].map((i) => <Box key={i} p={[1.9 + (i - 1) * 0.17, 0.92, -1.2]} s={[0.15, 0.2, 0.04]} c="#1d1f23" />)}
    {boxOnCounter ? <GameBox p={[0.15, 0.93, -0.85]} badge={badge} /> : null}
  </>);
};
const GameBox: React.FC<{ p: V3; badge?: number; scale?: number }> = ({ p, badge = 999, scale = 1 }) => {
  const sec = useSec();
  return (<group position={p} scale={[scale, scale, scale]}>
    <Box p={[0, 0, 0]} s={[0.24, 0.3, 0.05]} c="#1d1f23" />
    <Sign p={[0, 0.04, 0.027]} w={0.21} h={0.16} text="GTA VI" bg="#ff5fa2" fg="#ffffff" glow={0.4} sz={70} />
    <group position={[0.07, -0.1, 0.028]} scale={sec >= badge ? bonkAt(sec, badge, 0.8) : 1}>
      <Sign p={[0, 0, 0]} w={0.08} h={0.07} text="18+" bg="#ffffff" fg="#d64545" glow={0.4} sz={90} /></group>
  </group>);
};

// ===================================================================== герои
const LOOK_T = { body: "#e46b2b", hair: "spiky" as const };
const LOOK_MOM = { body: "#d65a7a", hair: "long" as const };
const LOOK_C = { body: "#3f8a4b", hair: "slick" as const, tie: "#1d1f23", lanyard: true };
const D = (as: Actor[]) => as.map((a, i) => <Doodle key={i} a={a} />);
const cyc = (t0: number, t1: number, list: string[], step = 1.5): [number, string][] => { const r: [number, string][] = []; let i = 0; for (let t = t0; t < t1; t += step) r.push([t, list[i++ % list.length]]); return r; };
const up = (t0: number, t1: number, side: "f" | "b", x = 0.4, z = HEAD_Z + 0.3): K3[] => {
  const rest = side === "f" ? REST_F : REST_B, sx = side === "f" ? -x : x;
  return [[t0 - 0.2, ...rest], [t0, sx, z], [t1, sx, z], [t1 + 0.25, ...rest]];
};

// ===================================================================== шоты
type Shot = { t0: number; t1: number; cam: CamKey[]; focus: V3; light?: LightPreset; bg?: string; body: React.ReactNode };

// 1. хук: три пары кроссовок
const S1Props: React.FC = () => { const s = useSec(); return (<>
  <Sneakers p={[-1.25, 0, 0.15]} k={0.75} c="#2f6fd6" scale={bonkAt(s, 3.2, 0.5)} />
  <Sneakers p={[-0.85, 0, 0.2]} k={1.0} c="#3f8a4b" scale={bonkAt(s, 3.5, 0.5)} />
  <Sneakers p={[-0.38, 0, 0.25]} k={1.3} c="#d64545" scale={bonkAt(s, 3.9, 0.5)} />
</>); };
const S1_T: Actor = { pos: [0.35, 0, -0.35], seed: 1, look: LOOK_T,
  expr: [[0, "grin"], [0.9, "proud"], [1.8, "smug"], [2.5, "realize"], [3.2, "shock"], [3.9, "grin"]],
  handF: pointKeys(3.3, -0.8, -0.55, 1.1, "f") };

// 2. ночь, трейлер 40 раз
const TrailerCount: React.FC = () => {
  const s = useSec();
  const n = Math.max(1, Math.round(interpolate(s, [8.9, 10.2], [1, 40], clamp)));
  return (<>
    <group position={[-1.3, 1.62, -1.6]} scale={bonkAt(s, 10.2, 0.4)}><Sign p={[0, 0, 0]} w={0.42} h={0.2} text={`x${n}`} bg="#1d1f23" fg="#ffd23f" glow={0.9} sz={120} /></group>
    <Sign p={[-1.3, 1.1, -1.6]} w={0.44} h={0.12} text="TRAILER" bg="#e46b2b" fg="#ffffff" glow={0.8} sz={90} />
  </>);
};
const CalSign: React.FC<{ p: V3; text: string | ((s: number) => [string, string, string]); at?: number[]; w?: number; h?: number }> = ({ p, text, at = [], w = 0.6, h = 0.42 }) => {
  const s = useSec();
  const [t, bg, fg] = typeof text === "function" ? text(s) : [text, "#f6f3ea", "#20354f"];
  const sc = at.reduce((m, x) => m * bonkAt(s, x, 0.35), 1);
  return (<group position={p} scale={[sc, sc, 1]}>
    <Box p={[0, 0, -0.02]} s={[w + 0.06, h + 0.1, 0.02]} c="#d64545" />
    <Sign p={[0, -0.03, 0]} w={w} h={h} text={t} bg={bg} fg={fg} glow={0.35} sz={Math.round(400 * h / w * 0.55 / Math.max(1, t.length / 6))} />
  </group>);
};
const S2_T: Actor = { pos: [-0.35, 0, -0.85], seed: 1, look: LOOK_T,
  expr: [[4.8, "grin"], [5.9, "realize"], [6.9, "smug"], [7.8, "proud"], [8.6, "shock"], [9.4, "laugh"], [10.2, "grin"], [10.6, "shock"]],
  handF: pointKeys(9.0, -0.8, 0.5, 1.3, "f") };
const ShelfJar: React.FC<{ p: V3; appear: number; labelAt: number; grow?: [number, number, number, number]; bonks?: number[]; smash?: number }> = ({ p, appear, labelAt, grow, bonks = [], smash }) => {
  const s = useSec();
  if (smash !== undefined && s >= smash) return null;
  const g = grow ? interpolate(s, [grow[0], grow[1]], [grow[2], grow[3]], clamp) : 1;
  const sc = (s >= appear ? bonkAt(s, appear, 0.5) : 0.0001) * g * bonks.reduce((m, x) => m * bonkAt(s, x, 0.3), 1);
  const coins = grow ? Math.round(interpolate(s, [grow[0], grow[1]], [3, 14], clamp)) : 3;
  return <Jar p={p} scale={sc} coins={coins} label={s >= labelAt} />;
};
const S2b_T: Actor = { pos: [0.0, 0, -1.0], seed: 1, look: LOOK_T,
  expr: [[11.0, "grin"], [11.6, "proud"], [12.3, "smug"], [13.2, "proud"]],
  handB: pointKeys(11.3, 0.7, 0.9, 1.6, "b") };

// 3. кухня: мама и «18+»
const S3_MOM: Actor = { pos: [-0.95, 0, -0.95], seed: 4, look: LOOK_MOM,
  expr: [[13.9, "laugh"], [14.9, "smug"], [15.6, "grin"], [16.7, "laugh"], [17.7, "smug"], [18.3, "holdlaugh"]],
  talk: [[14.9, 17.3]], handF: pointKeys(16.6, -0.9, 0.35, 1.3, "f") };
const S3_T: Actor = { pos: [0.4, 0, -0.1], seed: 1, look: LOOK_T,
  expr: [[13.9, "neutral"], [14.9, "nervous"], [15.9, "stern"], [16.7, "shock"], [17.5, "stern"], [18.2, "smug"]] };
const S3b_T: Actor = { pos: [0.55, 0, -0.2], seed: 1, look: LOOK_T,
  expr: [[18.6, "stern"], [19.1, "smug"], [20.0, "realize"], [20.5, "proud"]],
  handF: [[18.7, ...REST_F], [19.0, -0.45, HIP + 0.62], [19.4, -0.45, HIP + 0.62], [19.7, ...REST_F]] };
const S3b_MOM: Actor = { pos: [-0.85, 0, -1.3], seed: 4, look: LOOK_MOM, expr: cyc(18.6, 21.4, ["holdlaugh", "laugh", "smug"], 0.9) };

// 4. календарь переносов
const calText = (s: number): [string, string, string] =>
  s < 23.8 ? ["FALL 2025", "#f6f3ea", "#20354f"] : s < 25.0 ? ["DELAYED", "#d64545", "#ffffff"] : s < 26.5 ? ["MAY 2026", "#f6f3ea", "#20354f"] : ["DELAYED", "#d64545", "#ffffff"];
const S4_T: Actor = { pos: [0.75, 0, -1.0], seed: 1, look: LOOK_T,
  expr: [[21.3, "grin"], [22.2, "proud"], [23.0, "smug"], [23.8, "shock"], [24.4, "nervous"], [25.0, "grin"], [25.8, "proud"], [26.5, "shock"], [27.1, "stern"]],
  handF: [...pointKeys(22.2, -0.85, 0.85, 1.1, "f"), ...up(26.6, 27.4, "f")], handB: up(23.85, 24.4, "b") };

// 5. крик в подушку, банка тяжелеет
const S5_T: Actor = { pos: [1.3, 0, -0.55], seed: 1, look: LOOK_T,
  expr: [[27.6, "shock"], [28.4, "stern"], [28.8, "shock"], [29.6, "nervous"], [30.6, "realize"]],
  talk: [[27.8, 29.2]],
  handF: [[27.6, -0.24, HIP + 0.5], [29.3, -0.24, HIP + 0.5], [29.6, ...REST_F]], handB: [[27.6, 0.24, HIP + 0.5], [29.3, 0.24, HIP + 0.5], [29.6, ...REST_B]] };
const Pillow: React.FC = () => { const s = useSec(); return s < 29.4 ? <Box p={[1.3, 0.95, -0.38]} s={[0.55, 0.3, 0.16]} c="#ffffff" rot={[0, 0, Math.sin(s * 9) * 0.06]} /> : <Box p={[2.1, 0.62, -1.4]} s={[0.55, 0.14, 0.3]} c="#ffffff" />; };

// 6. «как Новый год»: снег за окном и ёлка
const S6_T: Actor = { pos: [-1.65, 0, 0.15], seed: 1, look: LOOK_T,
  expr: [[31.2, "blank"], [32.3, "nervous"], [33.4, "realize"], [34.4, "neutral"]] };
const S6b_T: Actor = { pos: [-0.7, 0, -0.55], seed: 1, look: LOOK_T,
  expr: [[35.0, "neutral"], [35.8, "grin"], [36.7, "proud"], [37.8, "smug"], [38.5, "laugh"]],
  handF: pointKeys(35.8, -0.9, 0.45, 1.2, "f") };

// 7. 19 ноября: банку вдребезги, бегом в магазин
const Burst: React.FC<{ at: number; p: V3 }> = ({ at, p }) => {
  const s = useSec();
  if (s < at) return null;
  const k = Math.min(1, (s - at) / 0.6);
  return (<>{Array.from({ length: 16 }, (_, i) => {
    const a = i * 2.39, r = 0.2 + (i % 4) * 0.12;
    const x = p[0] + Math.cos(a) * r * k, z = p[2] + Math.sin(a) * r * k * 0.7;
    const y = Math.max(0.01, p[1] + 0.35 * Math.sin(Math.PI * k) * (0.6 + (i % 3) * 0.3) - p[1] * k);
    return <Coin key={i} p={[x, y, z]} />;
  })}</>);
};
const S7_T: Actor = { pos: [-0.45, 0, -0.85], seed: 1, look: LOOK_T,
  walk: [[43.3, -0.45, -0.85], [44.0, 2.0, -1.4]],
  expr: [[39.0, "realize"], [39.9, "shock"], [40.6, "grin"], [41.6, "laugh"], [42.5, "stern"], [42.8, "grin"], [43.4, "proud"]],
  handB: [[42.3, ...REST_B], [42.55, 0.35, HEAD_Z + 0.35], [42.8, 0.45, HIP + 0.3], [43.1, ...REST_B]],
  handF: up(41.6, 42.2, "f") };
const S7b_T: Actor = { pos: [2.2, 0, 0.3], seed: 1, look: LOOK_T,
  walk: [[44.0, 2.4, 0.4], [44.8, 0.6, -0.3]],
  expr: [[44.0, "grin"], [44.8, "proud"], [45.3, "shock"], [45.8, "laugh"]],
  handF: up(45.3, 46.3, "f"), handB: up(45.3, 46.3, "b") };
const RaisedBox: React.FC = () => { const s = useSec(); return s >= 45.3 ? <GameBox p={[0.6, 1.62, -0.2]} scale={bonkAt(s, 45.3, 0.4) * 1.3} /> : <GameBox p={[-0.2, 0.93, -0.85]} />; };

// 8–9. касса: «сколько тебе лет?»
const S8_C: Actor = { pos: [-0.4, 0, -1.4], seed: 6, look: LOOK_C,
  expr: [[46.3, "neutral"], [47.3, "stern"], [47.8, "realize"], [48.4, "stern"], [49.1, "smug"], [50.3, "realize"], [51.0, "stern"]],
  talk: [[49.1, 50.1]], handB: pointKeys(47.7, 0.85, 0.15, 1.1, "b") };
const S8_T: Actor = { pos: [0.6, 0, -0.2], seed: 1, look: LOOK_T,
  expr: [[46.3, "proud"], [47.4, "grin"], [48.4, "nervous"], [49.3, "neutral"], [50.3, "proud"]],
  talk: [[50.3, 51.0]], handF: up(50.3, 51.2, "f", 0.32) };
const S9_C: Actor = { pos: [-0.4, 0, -1.4], seed: 6, look: LOOK_C,
  expr: [[51.5, "smug"], [52.5, "stern"], [53.3, "smug"], [54.4, "holdlaugh"]], talk: [[51.5, 52.2]] };
const S9_T: Actor = { pos: [0.5, 0, -0.15], seed: 1, look: LOOK_T,
  expr: [[51.5, "shock"], [52.2, "blank"], [52.8, "nervous"], [53.3, "realize"], [53.8, "smug"], [54.5, "proud"]] };

const SHOTS: Shot[] = [
  { t0: 0.0, t1: 4.8, focus: [0.0, 0.9, -0.2],
    cam: [[0, [0.55, 1.3, 2.4], [-0.25, 0.75, -0.5], 74], [4.8, [0.3, 1.25, 2.1], [-0.25, 0.75, -0.5], 74]],
    body: <><Bedroom /><S1Props />{D([S1_T])}</> },
  { t0: 4.8, t1: 11.0, focus: [-0.6, 1.1, -1.1], light: "night", bg: "#101a3a",
    cam: [[4.8, [0.95, 1.3, 1.6], [-0.75, 1.05, -1.3], 72], [11.0, [0.7, 1.26, 1.35], [-0.75, 1.05, -1.3], 72]],
    body: <><Bedroom cal={<CalSign p={[0.55, 2.0, -1.95]} text="DEC 2023" at={[5.9]} />} /><TrailerCount />{D([S2_T])}</> },
  { t0: 11.0, t1: 13.9, focus: [0.3, 1.2, -1.4], light: "night", bg: "#101a3a",
    cam: [[11.0, [-0.75, 1.3, 1.3], [0.45, 1.2, -1.5], 72], [13.9, [-0.55, 1.3, 1.1], [0.45, 1.25, -1.5], 72]],
    body: <><Bedroom jar={<ShelfJar p={[0.4, 1.34, -1.86]} appear={11.3} labelAt={12.3} />} />{D([S2b_T])}</> },
  { t0: 13.9, t1: 18.6, focus: [-0.3, 1.1, -0.8],
    cam: [[13.9, [0.1, 1.32, 2.2], [-0.5, 1.05, -1.0], 74], [18.6, [-0.05, 1.3, 1.95], [-0.5, 1.05, -1.0], 74]],
    body: <><Kitchen />{D([S3_MOM, S3_T])}</> },
  { t0: 18.6, t1: 21.3, focus: [0.3, 0.95, -0.5],
    cam: [[18.6, [0.45, 1.24, 1.55], [0.05, 0.98, -0.6], 72], [21.3, [0.35, 1.22, 1.35], [0.05, 0.98, -0.6], 72]],
    body: <><Kitchen coinAt={19.25} jarBonk={[20.0, 20.5]} />{D([S3b_MOM, S3b_T])}</> },
  { t0: 21.3, t1: 27.6, focus: [0.3, 1.4, -1.3],
    cam: [[21.3, [0.15, 1.35, 2.3], [0.25, 1.35, -1.6], 74], [27.6, [0.3, 1.33, 1.95], [0.25, 1.35, -1.6], 74]],
    body: <><Bedroom cal={<CalSign p={[-0.05, 1.75, -1.94]} w={0.95} h={0.55} text={calText} at={[22.2, 23.8, 25.0, 26.5]} />} />{D([S4_T])}</> },
  { t0: 27.6, t1: 31.2, focus: [0.8, 1.1, -0.8], light: "night", bg: "#101a3a",
    cam: [[27.6, [0.0, 1.3, 1.9], [0.75, 1.1, -1.1], 74], [31.2, [0.15, 1.28, 1.65], [0.75, 1.15, -1.1], 74]],
    body: <><Bedroom jar={<ShelfJar p={[0.35, 1.34, -1.86]} appear={-1} labelAt={-1} grow={[29.3, 30.9, 1.0, 1.8]} bonks={[29.6, 30.6]} />} /><Pillow />{D([S5_T])}</> },
  { t0: 31.2, t1: 35.0, focus: [-1.8, 1.1, 0.1], light: "night", bg: "#101a3a",
    cam: [[31.2, [0.35, 1.3, 1.4], [-2.4, 1.2, -0.1], 72], [35.0, [0.15, 1.3, 1.25], [-2.4, 1.2, -0.1], 72]],
    body: <><Room wall="#5b7fc9" floor="#8a5a3c" wain="#3f5f9f" ceil="#d9d4c8" sky="#1b2a55" /><Snow /><Plant p={[-2.6, 0, 1.3]} h={0.6} />
      <Box p={[-2.7, 0.97, 0.2]} s={[0.3, 0.05, 1.9]} c="#f6f3ea" /><Clock p={[-0.5, 2.3, -1.98]} hh={6} mm={30} />
      <CalSign p={[0.6, 1.9, -1.95]} text="DEC" />
      <Sign p={[1.6, 2.0, -1.97]} w={0.5} h={0.66} text="GAMER" bg="#20354f" fg="#2fe0c8" glow={0.25} sz={80} />
      <Rug p={[-0.6, 0.006, 0.0]} s={[2.0, 1.4]} c="#2f9e9a" />{D([S6_T])}</> },
  { t0: 35.0, t1: 39.0, focus: [-1.2, 1.0, -0.8], light: "night", bg: "#101a3a",
    cam: [[35.0, [0.55, 1.3, 1.75], [-1.3, 1.0, -1.1], 74], [39.0, [0.35, 1.28, 1.5], [-1.3, 1.05, -1.1], 74]],
    body: <><Bedroom tree jar={<Jar p={[0.35, 1.34, -1.86]} scale={1.8} coins={14} />} /><Snow />{D([S6b_T])}</> },
  { t0: 39.0, t1: 44.0, focus: [0.0, 1.0, -1.0],
    cam: [[39.0, [0.1, 1.32, 2.35], [0.2, 1.1, -1.3], 74], [44.0, [0.35, 1.3, 2.1], [0.5, 1.05, -1.3], 74]],
    body: <><Bedroom cal={<CalSign p={[-0.05, 1.75, -1.94]} w={0.95} h={0.55} text={(s) => s < 39.9 ? ["NOV", "#f6f3ea", "#20354f"] : ["NOV 19 2026", "#3f8a4b", "#ffffff"]} at={[39.9]} />} />
      <Box p={[0.35, 0.22, -0.95]} s={[0.35, 0.44, 0.35]} c="#b8784a" />
      <ShelfJar p={[0.35, 0.44, -0.95]} appear={-1} labelAt={-1} grow={[0, 1, 1.8, 1.8]} smash={42.8} /><Burst at={42.8} p={[0.35, 0.6, -0.95]} />
      <Door p={[2.3, 0, -1.94]} c="#e46b2b" />{D([S7_T])}</> },
  { t0: 44.0, t1: 46.3, focus: [0.5, 1.1, -0.4],
    cam: [[44.0, [0.6, 1.32, 2.4], [0.0, 1.1, -1.0], 74], [46.3, [0.5, 1.3, 2.1], [0.2, 1.15, -0.8], 74]],
    body: <><Store boxOnCounter={false} /><RaisedBox />{D([S7b_T])}</> },
  { t0: 46.3, t1: 51.5, focus: [0.1, 1.15, -0.9],
    cam: [[46.3, [0.45, 1.3, 2.3], [0.1, 1.05, -1.0], 74], [51.5, [0.35, 1.28, 2.05], [0.1, 1.05, -1.0], 74]],
    body: <><Store badge={47.8} />{D([S8_C, S8_T])}</> },
  { t0: 51.5, t1: 55.8, focus: [0.4, 1.1, -0.3],
    cam: [[51.5, [0.55, 1.27, 1.85], [0.2, 1.05, -0.8], 72], [55.8, [0.45, 1.25, 1.6], [0.2, 1.05, -0.8], 72]],
    body: <><Store badge={999} />{D([S9_C, S9_T])}</> },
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
