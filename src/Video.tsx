// РОЛИК «Why planes dim the lights»: 4 непрерывные сцены, ракурсы меняются пролётом камеры (без склеек),
// между локациями — быстрый «вжух»-поворот камеры с размытием. Все ключи — во «времени истории» (старая
// русская озвучка); setTimeMap переводит реальное время английского голоса в это время по опорным словам.
import React from "react";
import * as THREE from "three";
import { AbsoluteFill, Audio, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { loadFont } from "@remotion/fonts";
import plan from "./plan.json";
import { FPS, VFPS, Scene3D, Room, Box, Sign, Clock, Shelf, Plant, Doodle, Actor, CamKey, pointKeys, bonkAt, useSec, HEAD_Z, REST_F, REST_B, canvasTex, setTimeMap } from "./kit";

const fontFamily = "Montserrat";
loadFont({ family: fontFamily, url: staticFile("fonts/montserrat-latin-900-normal.woff2"), weight: "900" });
type V3 = [number, number, number];

// ===================================================================== время: история ↔ голос
// [время истории, время английского голоса] — по ударным словам.
const ANCH: [number, number][] = [[0, 0], [1.4, 1.4], [1.6, 1.85], [2.6, 3.3], [3.6, 4.2], [5.2, 5.5], [6.1, 6.4], [7.1, 7.4], [8.2, 8.5],
  [9.4, 9.8], [10.2, 10.7], [11.0, 11.3], [12.7, 12.8], [16.0, 16.6], [17.5, 17.3], [18.3, 17.6], [19.9, 18.7], [21.2, 19.3], [21.7, 20.2],
  [22.7, 21.4], [25.1, 22.9], [25.9, 24.5], [27.0, 25.2], [29.3, 26.9], [32.1, 29.1], [33.0, 30.0], [34.9, 31.9], [36.5, 33.3], [38.6, 35.2],
  [40.0, 36.2], [42.1, 38.6], [43.3, 39.4], [45.7, 41.8], [47.5, 43.6], [50.4, 46.6], [51.1, 47.3], [52.4, 48.6], [53.0, 49.0], [55.5, 51.3],
  [57.6, 52.8], [59.0, 54.0], [60.4, 55.8]];
const lerpT = (x: number, a: number[], b: number[]) => interpolate(x, a, b, { extrapolateLeft: "extend", extrapolateRight: "extend" });
const N = (story: number) => lerpT(story, ANCH.map((k) => k[0]), ANCH.map((k) => k[1]));   // история → голос
const M = (real: number) => lerpT(real, ANCH.map((k) => k[1]), ANCH.map((k) => k[0]));    // голос → история
setTimeMap(M);

// ===================================================================== САЛОН САМОЛЁТА
const ROWS = [0.2, -0.75, -1.7, -2.65, -3.6];
const SEAT_X = [-1.12, -0.6, 0.6, 1.12];
const Seat: React.FC<{ x: number; z: number; c?: string }> = ({ x, z, c = "#2f4f8f" }) => (<>
  <Box p={[x, 0.45, z]} s={[0.48, 0.12, 0.46]} c={c} />
  <Box p={[x, 0.86, z - 0.25]} s={[0.48, 0.82, 0.1]} c={c} />
  <Box p={[x, 1.17, z - 0.19]} s={[0.36, 0.16, 0.02]} c="#f4f1ea" line={false} />
  <Box p={[x - 0.26, 0.6, z]} s={[0.04, 0.06, 0.42]} c="#8d939b" line={false} />
  <Box p={[x, 0.2, z]} s={[0.4, 0.4, 0.4]} c="#3a3f4a" line={false} />
</>);

type WinState = "day" | "closed" | "fire" | "water";
const WIN: Record<WinState, string> = { day: "#bfe3ff", closed: "#e6dccb", fire: "#ff7a1a", water: "#2a7fd6" };
const Window: React.FC<{ side: 1 | -1; z: number; st: WinState; scale?: number }> = ({ side, z, st, scale = 1 }) => (
  <group position={[side * 1.6, 1.18, z]} scale={[1, scale, scale]}>
    <Box p={[0, 0, 0]} s={[0.04, 0.44, 0.34]} c="#cfd3d8" r={0.5} />
    <mesh position={[-side * 0.025, 0, 0]} rotation={[0, -side * Math.PI / 2, 0]}>
      <planeGeometry args={[0.24, 0.34]} />
      <meshBasicMaterial color={new THREE.Color(WIN[st]).multiplyScalar(st === "closed" ? 0.9 : 1.25)} toneMapped={false} />
    </mesh>
    {st !== "closed" ? <mesh position={[-side * 0.027, 0.14, 0]} rotation={[0, -side * Math.PI / 2, 0]}><planeGeometry args={[0.24, 0.06]} /><meshStandardMaterial color="#e6dccb" /></mesh> : null}
    {st === "fire" ? <mesh position={[-side * 0.028, -0.06, 0]} rotation={[0, -side * Math.PI / 2, 0]}><planeGeometry args={[0.2, 0.14]} /><meshBasicMaterial color={[2.4, 1.2, 0.2]} toneMapped={false} /></mesh> : null}
    {st === "water" ? <mesh position={[-side * 0.028, -0.07, 0]} rotation={[0, -side * Math.PI / 2, 0]}><planeGeometry args={[0.24, 0.12]} /><meshBasicMaterial color="#0f3f8a" /></mesh> : null}
  </group>
);

const Cabin: React.FC<{ lit: (s: number) => boolean; win?: (s: number) => WinState; heroWinScale?: number; poster?: number; strips?: (s: number) => boolean }> =
  ({ lit, win = () => "day", heroWinScale = 1, poster = 999, strips = () => false }) => {
    const sec = useSec();
    const on = lit(sec), w = win(sec), st = strips(sec);
    return (<>
      <Box p={[0, -0.05, -0.3]} s={[3.4, 0.1, 8.4]} c="#4a4f7a" line={false} r={0.9} />
      <Box p={[0, 0.006, -0.3]} s={[0.5, 0.01, 8.4]} c="#a83b3b" line={false} />
      {[-1, 1].map((s) => <Box key={s} p={[s * 1.7, 1.2, -0.3]} s={[0.1, 2.4, 8.4]} c="#e8e4dc" r={0.85} />)}
      <Box p={[0, 2.42, -0.3]} s={[3.4, 0.1, 8.4]} c="#f1eee8" e="#f1eee8" ei={0.3} />
      {[-1, 1].map((s) => <Box key={s} p={[s * 1.28, 1.98, -0.3]} s={[0.74, 0.4, 8.4]} c="#f6f3ec" r={0.6} />)}
      {[-1, 1].map((s) => <Box key={"b" + s} p={[s * 1.28, 1.77, -0.3]} s={[0.74, 0.02, 8.4]} c="#9aa3ad" line={false} />)}
      <mesh position={[0, 2.36, -0.9]}><boxGeometry args={[0.22, 0.03, 6.8]} />
        <meshBasicMaterial color={on ? [1.05, 1.0, 0.92] : [0.08, 0.09, 0.14]} toneMapped={false} /></mesh>
      {[-1, 1].map((s) => <mesh key={"st" + s} position={[s * 0.3, 0.012, -0.9]}><boxGeometry args={[0.03, 0.01, 7]} />
        <meshBasicMaterial color={st ? [0.5, 2.0, 0.8] : [0.25, 0.5, 0.3]} toneMapped={false} /></mesh>)}
      <Box p={[0, 1.2, -4.5]} s={[3.4, 2.4, 0.1]} c="#e8e4dc" />
      <Box p={[0, 1.0, -4.43]} s={[0.9, 2.0, 0.05]} c="#b9c0c8" r={0.35} metal={0.4} />
      <Box p={[0.3, 1.0, -4.39]} s={[0.2, 0.05, 0.05]} c="#d64545" />
      <group position={[0, 2.18, -4.42]} scale={bonkAt(sec, 44.9, 0.25)}><Sign p={[0, 0, 0]} w={0.72} h={0.22} text="EXIT" bg="#1f9d55" fg="#ffffff" glow={0.9} /></group>
      <group position={[-1.05, 1.45, -4.43]} scale={sec < poster ? 0.0001 : bonkAt(sec, poster, 0.4)}>
        <Sign p={[0, 0, 0]} w={0.75} h={0.5} text="90 SEC" bg="#f2c230" fg="#1d1f23" glow={0.35} sz={120} /></group>
      <Sign p={[1.05, 1.5, -4.43]} w={0.45} h={0.3} text="WC" bg="#20354f" fg="#ffffff" glow={0.3} />
      {ROWS.map((z, ri) => SEAT_X.map((x) => <Seat key={ri + "_" + x} x={x} z={z} c={ri === 0 && x > 0 ? "#2f6fd6" : "#2f4f8f"} />))}
      {ROWS.map((z, ri) => [-1, 1].map((s) => <Window key={ri + "w" + s} side={s as 1 | -1} z={z + 0.05} st={ri === 0 && s === 1 ? w : (w === "closed" ? "closed" : "day")} scale={ri === 0 && s === 1 ? heroWinScale : 1} />))}
      <Box p={[0.92, 0.45, 0.85]} s={[1.4, 0.9, 0.06]} c="#d9d4c8" />
      <group position={[1.12, 0.66, 0.89]} scale={bonkAt(sec, 6.1, 0.3)}><Box p={[0, 0, 0]} s={[0.42, 0.3, 0.025]} c="#9aa3ad" r={0.5} /></group>
      <group position={[0.58, 0.72, 0.885]} scale={bonkAt(sec, 5.2, 0.45)}><Sign p={[0, 0, 0]} w={0.3} h={0.15} text="23C" bg="#f6f3ea" fg="#20354f" glow={0.25} /></group>
    </>);
  };

// ===================================================================== ЖУРНАЛ (3D-модель: две половинки-обложки со страницами)
const coverTex = () => canvasTex(256, 340, (g) => {
  const gr = g.createLinearGradient(0, 0, 0, 340); gr.addColorStop(0, "#2f6fd6"); gr.addColorStop(1, "#8fd3ff");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 340);
  g.fillStyle = "#ffd23f"; g.beginPath(); g.arc(180, 95, 42, 0, Math.PI * 2); g.fill();
  g.fillStyle = "#ffffff"; [[40, 150, 70], [120, 190, 55], [30, 230, 45]].forEach(([x, y, r]) => { g.beginPath(); g.ellipse(x, y, r, r * 0.35, 0, 0, Math.PI * 2); g.fill(); });
  g.fillStyle = "#3f8a4b"; g.beginPath(); g.moveTo(0, 340); g.lineTo(0, 270); g.lineTo(90, 225); g.lineTo(170, 280); g.lineTo(256, 240); g.lineTo(256, 340); g.fill();
  g.fillStyle = "#d64545"; g.fillRect(0, 0, 256, 34);
  g.fillStyle = "#ffffff"; g.fillRect(16, 12, 120, 10);
});
const pageTex = () => canvasTex(256, 340, (g) => {
  g.fillStyle = "#fbf8f0"; g.fillRect(0, 0, 256, 340);
  g.fillStyle = "#f2c230"; g.fillRect(20, 24, 216, 110);
  g.fillStyle = "#b9b4aa"; for (let y = 152; y < 320; y += 14) g.fillRect(20, y, 150 + ((y * 37) % 66), 6);
});
type MagKey = [number, V3, V3, number];   // [секунда, позиция, поворот, раскрытие 0..1]
const MAG: MagKey[] = [
  [0, [0.98, 0.925, 0.8], [Math.PI / 2, 0, 0.3], 1], [9.0, [0.98, 0.925, 0.8], [Math.PI / 2, 0, 0.3], 1],
  [9.35, [1.12, 0.93, 0.5], [-0.15, 0, 0], 0.55], [11.0, [1.12, 0.93, 0.5], [-0.15, 0, 0], 0.55],
  [11.15, [1.08, 1.25, 0.6], [0.8, 0.6, 0.4], 0.3], [11.5, [1.0, 0.925, 0.78], [Math.PI / 2, 0, -0.35], 1],
];
const Magazine: React.FC = () => {
  const sec = useSec();
  const tex = React.useMemo(() => ({ c: coverTex(), p: pageTex() }), []);
  let i = 0; while (i < MAG.length - 1 && sec >= MAG[i + 1][0]) i++;
  const a = MAG[i], b = MAG[Math.min(i + 1, MAG.length - 1)];
  const k = b === a ? 0 : Math.min(1, Math.max(0, (sec - a[0]) / (b[0] - a[0])));
  const e = k * k * (3 - 2 * k);
  const L = (x: V3, y: V3): V3 => [x[0] + (y[0] - x[0]) * e, x[1] + (y[1] - x[1]) * e, x[2] + (y[2] - x[2]) * e];
  const open = a[3] + (b[3] - a[3]) * e, ang = (1 - open) * (Math.PI / 2) * 0.9;
  const W = 0.2, H = 0.27;
  const half = (side: 1 | -1) => (
    <group rotation={[0, side * ang, 0]}>
      <Box p={[side * W / 2, 0, 0.004]} s={[W, H, 0.006]} c="#ffffff" map={tex.c} r={0.5} />
      <Box p={[side * (W / 2 - 0.004), 0, -0.006]} s={[W - 0.01, H - 0.01, 0.012]} c="#ffffff" map={tex.p} r={0.9} line={false} />
    </group>);
  return <group position={L(a[1], b[1])} rotation={L(a[2], b[2])}>{half(-1)}{half(1)}</group>;
};

// ===================================================================== СПАЛЬНЯ (ночь)
const Bedroom: React.FC = () => {
  const sec = useSec();
  const mm = Math.round(interpolate(sec, [29.0, 32.1], [2, 22], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  return (<>
    <Room wall="#3d4f8f" floor="#7a5a3c" wain="#2f3d70" ceil="#c9c4b8" sky="#1b2a55" />
    <Box p={[1.25, 0.24, -1.05]} s={[1.3, 0.46, 1.9]} c="#e8e4dc" />
    <Box p={[1.25, 0.52, -0.85]} s={[1.34, 0.12, 1.4]} c="#d64545" />
    <Box p={[1.25, 0.56, -1.75]} s={[0.8, 0.16, 0.35]} c="#ffffff" />
    <Box p={[1.25, 0.7, -1.98]} s={[1.44, 1.0, 0.06]} c="#7a4a2c" />
    <Box p={[2.3, 0.3, -1.7]} s={[0.45, 0.6, 0.45]} c="#b8784a" />
    <Box p={[2.3, 0.85, -1.7]} s={[0.3, 0.26, 0.3]} c="#f2c230" />
    <Box p={[2.3, 0.66, -1.7]} s={[0.05, 0.14, 0.05]} c="#2a2d33" line={false} />
    <Box p={[-0.75, 1.25, -1.96]} s={[0.12, 0.18, 0.03]} c="#f6f3ea" />
    <Box p={[-0.75, 1.28, -1.94]} s={[0.04, 0.06, 0.02]} c="#c9ccd1" line={false} />
    <Shelf p={[-2.1, 0, -1.78]} w={1.0} h={1.8} />
    <Plant p={[-2.65, 0, -1.2]} h={0.7} />
    <Box p={[0.25, 0.006, -0.45]} s={[1.7, 0.01, 1.1]} c="#2f9e9a" line={false} />
    <group position={[0.45, 0, -0.1]} scale={bonkAt(sec, 25.9, 0.6)}>
      <Box p={[-0.09, 0.04, 0]} s={[0.12, 0.07, 0.26]} c="#ff8fb1" /><Box p={[0.09, 0.04, 0.03]} s={[0.12, 0.07, 0.26]} c="#ff8fb1" />
    </group>
    <Box p={[-1.25, 1.7, -1.97]} s={[0.62, 0.82, 0.03]} c="#ffffff" />
    <Sign p={[-1.25, 1.88, -1.95]} w={0.5} h={0.26} text="E" bg="#ffffff" fg="#1d1f23" glow={0.2} />
    <Sign p={[-1.25, 1.58, -1.95]} w={0.5} h={0.18} text="F P" bg="#ffffff" fg="#1d1f23" glow={0.2} />
    <Sign p={[-1.25, 1.42, -1.95]} w={0.5} h={0.12} text="T O Z" bg="#ffffff" fg="#1d1f23" glow={0.2} />
    <Clock p={[0.35, 2.3, -1.98]} hh={1} mm={mm} scale={bonkAt(sec, 32.1, 0.35)} />
  </>);
};

// ===================================================================== ГЕРОИ
const LOOK_HERO = { body: "#e46b2b", hair: "spiky" as const };
const LOOK_NB = { body: "#6aa84f", hair: "bowl" as const };
const LOOK_ST = { body: "#1f3f7a", hair: "long" as const, tie: "#d64545" };
const SIT_Y = 0.4;
const heroSeat: V3 = [1.12, SIT_Y, 0.25], nbSeat: V3 = [0.6, SIT_Y, 0.25];
type K3 = [number, number, number];
const lin = (t0: number, t1: number, x: number, z0: number, z1: number): K3[] => { const r: K3[] = []; for (let i = 0; i <= 20; i++) r.push([t0 + (t1 - t0) * i / 20, x, z0 + (z1 - z0) * i / 20]); return r; };
const snore = (t0: number, t1: number): [number, string][] => { const r: [number, string][] = []; for (let t = t0; t < t1; t += 1.6) r.push([t, "sleep"]); return r; };
const cyc = (t0: number, t1: number, list: string[], step = 1.7, off = 0): [number, string][] => { const r: [number, string][] = []; let i = off; for (let t = t0; t < t1; t += step) r.push([t, list[i++ % list.length]]); return r; };
const pax = (x: number, z: number, seed: number, body: string, hair: any, expr: [number, string][], hidden?: [number, number][]): Actor =>
  ({ pos: [x, SIT_Y, z + 0.05], seed, look: { body, hair }, expr, hidden });
const EYE_Z = HEAD_Z + 0.06;
const eyeKeys = (t: number, hold: number, side: "f" | "b"): K3[] => {
  const rest = side === "f" ? REST_F : REST_B, x = side === "f" ? -0.36 : 0.36;
  return [[t - 0.3, ...rest], [t, x, EYE_Z], [t + hold, x, EYE_Z], [t + hold + 0.25, ...rest]];
};
const HOLD_Z = 0.53;   // кисти на краях журнала

// ---------- сцена A: салон (история 0–19.9)
const A_hero: Actor = { pos: heroSeat, seed: 1, look: LOOK_HERO,
  expr: [[0, "grin"], [0.9, "smug"], [1.7, "shock"], [2.4, "realize"], [3.1, "nervous"],
    [3.6, "grin"], [4.6, "smug"], [5.2, "proud"], [6.1, "grin"], [7.1, "proud"], [8.2, "nervous"], [8.8, "stern"],
    [9.4, "smug"], [10.2, "shock"], [11.0, "stern"], [12.0, "shock"],
    [12.7, "stern"], [14.0, "nervous"], [16.0, "shock"], [16.8, "nervous"], [17.5, "realize"], [18.3, "blank"], [19.3, "nervous"]],
  talk: [[11.0, 12.6]],
  handF: [[3.6, ...REST_F], ...pointKeys(6.1, -0.05, -0.55, 0.7, "f"), [8.9, ...REST_F], [9.3, -0.19, HOLD_Z], [11.0, -0.19, HOLD_Z],
    [11.2, -0.42, HEAD_Z + 0.2], [12.3, -0.42, HEAD_Z + 0.2], [12.6, ...REST_F]],
  handB: [...pointKeys(7.1, 0.75, 0.75, 0.9, "b"), [8.9, ...REST_B], [9.3, 0.19, HOLD_Z], [11.0, 0.19, HOLD_Z],
    [11.2, 0.42, HEAD_Z + 0.2], [12.3, 0.42, HEAD_Z + 0.2], [12.6, ...REST_B]] };
const A_nb: Actor = { pos: nbSeat, seed: 2, look: LOOK_NB,
  expr: [[0, "neutral"], [0.8, "blank"], [1.7, "realize"], [2.6, "nervous"], [3.6, "blank"], [5.0, "sleep"], ...snore(6.6, 20)] };
const A_st: Actor = { pos: [0.1, 0, -4.0], seed: 7, look: LOOK_ST, hidden: [[0, 12.5]],
  walk: lin(12.7, 15.6, 0.12, -4.0, 0.75),
  expr: [[12.7, "neutral"], [14.0, "smug"], [15.4, "stern"], [16.6, "smug"], [17.5, "proud"], [18.9, "grin"]],
  handB: pointKeys(16.0, 0.9, 0.6, 1.4, "b") };
const A_pax: Actor[] = [
  pax(-0.6, ROWS[1], 3, "#d65a7a", "slick", [[0, "smug"], [1.7, "shock"], [2.8, "blank"], ...cyc(3.6, 10.2, ["smug", "grin", "neutral"]), [10.2, "shock"], ...cyc(11.0, 20, ["nervous", "blank", "stern"])]),
  pax(-1.12, ROWS[2], 4, "#8e6bd6", "long", [[0, "grin"], [1.7, "nervous"], ...cyc(3.6, 10.2, ["grin", "proud", "smug"], 1.9), [10.2, "realize"], ...cyc(11.2, 20, ["blank", "nervous"], 1.9)]),
  pax(0.6, ROWS[2], 5, "#2f9e9a", "spiky", [[0, "proud"], [1.8, "realize"], ...cyc(3.6, 10.2, ["neutral", "smug", "grin"], 1.6), [10.2, "shock"], ...cyc(11.0, 20, ["stern", "nervous", "blank"], 1.6)]),
];

// ---------- сцена B: спальня (история 19.9–33.0)
const B_hero: Actor = { pos: [-0.25, 0, -1.3], seed: 1, look: LOOK_HERO,
  walk: [[26.85, -0.25, -1.3], [27.0, -0.25, -1.3], [27.45, 0.15, -0.55]],
  expr: [[19.9, "grin"], [20.8, "smug"], [21.7, "blank"], [22.7, "shock"], [23.8, "nervous"], [25.1, "realize"], [25.9, "grin"], [26.5, "proud"],
    [27.0, "realize"], [27.7, "proud"], [28.6, "smug"], [29.3, "stern"], [29.9, "nervous"], [31.1, "blank"], [32.1, "shock"]],
  handF: [[19.9, ...REST_F], [21.0, ...REST_F], [21.3, -0.45, HEAD_Z + 0.12], [21.9, -0.45, HEAD_Z + 0.12], [22.2, ...REST_F], ...eyeKeys(27.6, 0.9, "f")],
  handB: [...pointKeys(25.95, 0.5, -0.6, 0.9, "b"), ...eyeKeys(27.6, 0.9, "b")] };

// ---------- сцена C1: взлёт/посадка и эвакуация (история 33.0–47.5)
const C1: Actor[] = [
  { pos: heroSeat, seed: 1, look: LOOK_HERO, hidden: [[40.0, 99]],
    expr: [[33.0, "grin"], [34.4, "nervous"], [35.5, "realize"], [36.5, "nervous"], [37.9, "stern"], [38.6, "shock"], [39.5, "nervous"]] },
  { pos: [0, 0, 0], seed: 1, look: LOOK_HERO, hidden: [[0, 40.0]], walk: lin(40.0, 47.5, -0.05, 1.5, 0.3),
    expr: [[40.0, "nervous"], [41.1, "realize"], [42.1, "shock"], [43.3, "stern"], [44.3, "nervous"], [45.7, "realize"], [46.9, "grin"]] },
  { pos: nbSeat, seed: 2, look: LOOK_NB, expr: snore(33.0, 48) },
  pax(-0.6, ROWS[0], 3, "#d65a7a", "slick", [[33.0, "smug"], [34.9, "nervous"], [36.5, "realize"], [38.6, "shock"]], [[40.0, 99]]),
  { pos: [0, 0, 0], seed: 3, look: { body: "#d65a7a", hair: "slick" }, hidden: [[0, 40.0]], walk: lin(40.0, 47.5, 0.0, -0.6, -3.3),
    expr: [[40.0, "shock"], [42.0, "nervous"], [44.0, "stern"], [46.0, "grin"]] },
  pax(-1.12, ROWS[1], 4, "#8e6bd6", "long", [[33.0, "grin"], [35.5, "realize"], [37.0, "nervous"], [38.6, "shock"], ...cyc(40.2, 48, ["nervous", "realize", "stern"], 1.8)]),
  pax(0.6, ROWS[1], 5, "#2f9e9a", "spiky", [[33.0, "proud"], [34.5, "smug"], [36.5, "nervous"], [38.8, "shock"], ...cyc(40.5, 48, ["nervous", "shock", "realize"], 1.7)]),
  { pos: [-0.85, 0, -3.95], seed: 7, look: LOOK_ST, hidden: [[0, 39.9]], expr: [[40.0, "stern"], [42.1, "proud"], [44.0, "smug"], [46.2, "grin"]],
    handB: pointKeys(41.0, 0.8, 0.3, 5.5, "b"), talk: [[40.5, 43.0]] },
];

// ---------- сцена C2: шторка, финал (история 47.5–60.4)
const C2: Actor[] = [
  { pos: heroSeat, seed: 1, look: LOOK_HERO,
    expr: [[47.5, "smug"], [48.2, "proud"], [49.5, "realize"], [50.4, "shock"], [51.1, "nervous"], [52.0, "realize"], [52.4, "stern"],
      [53.0, "smug"], [53.8, "proud"], [55.5, "grin"], [56.4, "proud"], [57.6, "stern"], [58.2, "holdlaugh"], [59.0, "laugh"]],
    handB: [...pointKeys(48.2, 0.75, 0.7, 1.0, "b"), ...eyeKeys(55.5, 1.4, "b")],
    handF: [...pointKeys(52.4, -0.9, 0.4, 0.5, "f"), ...pointKeys(58.2, -0.6, 0.15, 1.8, "f")] },
  { pos: nbSeat, seed: 2, look: LOOK_NB, expr: snore(47.5, 61) },
  pax(-0.6, ROWS[1], 3, "#d65a7a", "slick", cyc(47.5, 61, ["smug", "blank", "grin", "neutral"], 1.8)),
  pax(-1.12, ROWS[2], 4, "#8e6bd6", "long", cyc(47.5, 61, ["grin", "proud", "smug"], 1.9)),
];

const D = (as: Actor[]) => as.map((a, i) => <Doodle key={i} a={a} />);

// ===================================================================== КАМЕРА: ракурсы внутри сцены + пролёты между ними
type Sub = { t0: number; t1: number; a: [V3, V3, number]; b: [V3, V3, number]; f: V3 };
const TR = 0.55;   // длительность пролёта между ракурсами (сек истории)
const camChain = (subs: Sub[], whipIn: boolean, whipOut: boolean): CamKey[] => {
  const keys: CamKey[] = [];
  subs.forEach((s, i) => {
    const st = i === 0 ? s.t0 + (whipIn ? 0.3 : 0) : s.t0 + TR / 2;
    const en = i === subs.length - 1 ? s.t1 - (whipOut ? 0.3 : 0) : s.t1 - TR / 2;
    keys.push([st, s.a[0], s.a[1], s.a[2]], [en, s.b[0], s.b[1], s.b[2]]);
  });
  if (whipIn) { const k = keys[0]; keys.unshift([subs[0].t0, k[1], [k[2][0] - 2.6, k[2][1], k[2][2] + 0.6], k[3]]); }
  if (whipOut) { const k = keys[keys.length - 1]; keys.push([subs[subs.length - 1].t1, k[1], [k[2][0] + 2.6, k[2][1], k[2][2] + 0.6], k[3]]); }
  return keys;
};
const focusChain = (subs: Sub[]) => (t: number): V3 => {
  for (let i = 0; i < subs.length; i++) {
    const s = subs[i];
    if (t < s.t1 - TR / 2 || i === subs.length - 1) {
      if (i > 0 && t < s.t0 + TR / 2) {
        const p = subs[i - 1].f, k = Math.max(0, Math.min(1, (t - (s.t0 - TR / 2)) / TR));
        return [p[0] + (s.f[0] - p[0]) * k, p[1] + (s.f[1] - p[1]) * k, p[2] + (s.f[2] - p[2]) * k];
      }
      return s.f;
    }
  }
  return subs[subs.length - 1].f;
};

const SUB_A: Sub[] = [
  { t0: 0, t1: 1.8, a: [[-0.15, 1.4, 3.0], [0.35, 1.05, -1.2], 76], b: [[-0.1, 1.38, 2.8], [0.4, 1.05, -1.2], 76], f: [0.8, 1.1, 0.25] },
  { t0: 1.8, t1: 3.6, a: [[0.15, 1.35, 2.5], [0.9, 1.05, 0.1], 72], b: [[0.2, 1.33, 2.25], [0.9, 1.05, 0.1], 72], f: heroSeat },
  { t0: 3.6, t1: 6.6, a: [[-0.1, 1.38, 2.75], [0.85, 1.0, 0.0], 74], b: [[0.1, 1.35, 2.5], [0.85, 1.0, 0.0], 74], f: [0.95, 1.1, 0.3] },
  { t0: 6.6, t1: 9.4, a: [[-0.3, 1.4, 1.95], [1.25, 1.05, 0.0], 72], b: [[-0.2, 1.38, 1.8], [1.25, 1.05, 0.0], 72], f: [0.9, 1.15, 0.25] },
  { t0: 9.4, t1: 12.7, a: [[0.1, 1.33, 2.45], [0.95, 1.0, 0.2], 72], b: [[0.25, 1.31, 2.2], [0.95, 1.0, 0.2], 72], f: heroSeat },
  { t0: 12.7, t1: 16.0, a: [[-0.35, 1.4, 2.9], [0.35, 1.1, -1.2], 74], b: [[-0.3, 1.38, 2.7], [0.6, 1.1, -0.3], 74], f: [0.3, 1.2, -0.3] },
  { t0: 16.0, t1: 19.9, a: [[-0.3, 1.45, 1.95], [1.0, 1.05, 0.1], 72], b: [[-0.2, 1.42, 1.75], [1.0, 1.05, 0.1], 72], f: [0.6, 1.2, 0.5] },
];
const SUB_B: Sub[] = [
  { t0: 19.9, t1: 22.7, a: [[0.9, 1.3, 1.6], [-0.4, 1.0, -1.4], 74], b: [[0.95, 1.29, 1.45], [-0.4, 1.0, -1.4], 74], f: [-0.25, 1.0, -1.3] },
  { t0: 22.7, t1: 27.0, a: [[1.1, 1.25, 1.3], [-0.1, 0.8, -1.0], 74], b: [[1.15, 1.22, 1.1], [0.0, 0.7, -0.8], 74], f: [0.2, 0.6, -0.6] },
  { t0: 27.0, t1: 29.9, a: [[-0.9, 1.3, 1.6], [0.3, 1.15, -1.0], 72], b: [[-0.8, 1.29, 1.4], [0.3, 1.15, -1.0], 72], f: [0.15, 1.1, -0.55] },
  { t0: 29.9, t1: 33.0, a: [[-0.35, 1.4, 1.3], [0.3, 1.55, -1.4], 74], b: [[-0.25, 1.38, 1.1], [0.3, 1.6, -1.4], 74], f: [0.2, 1.4, -1.0] },
];
const SUB_C1: Sub[] = [
  { t0: 33.0, t1: 36.5, a: [[-0.3, 1.38, 3.0], [0.4, 1.05, -1.0], 76], b: [[-0.2, 1.37, 2.8], [0.45, 1.05, -0.8], 76], f: [0.8, 1.1, 0.25] },
  { t0: 36.5, t1: 40.0, a: [[0.15, 1.34, 2.4], [0.85, 1.05, 0.1], 72], b: [[0.2, 1.33, 2.2], [0.85, 1.05, 0.1], 72], f: heroSeat },
  { t0: 40.0, t1: 43.6, a: [[-0.15, 1.42, 3.0], [0.0, 1.1, -2.5], 74], b: [[-0.12, 1.41, 2.8], [0.0, 1.1, -2.6], 74], f: [-0.03, 1.1, 0.8] },
  { t0: 43.6, t1: 47.5, a: [[0.3, 0.95, 2.5], [0.0, 1.35, -1.5], 76], b: [[0.25, 0.95, 2.3], [0.0, 1.4, -1.8], 76], f: [-0.03, 1.0, 0.5] },
];
const SUB_C2: Sub[] = [
  { t0: 47.5, t1: 50.4, a: [[-0.2, 1.34, 2.0], [1.25, 1.1, 0.0], 72], b: [[-0.1, 1.33, 1.85], [1.25, 1.1, 0.0], 72], f: [1.12, 1.15, 0.25] },
  { t0: 50.4, t1: 53.0, a: [[0.3, 1.3, 1.55], [1.45, 1.15, 0.15], 72], b: [[0.38, 1.28, 1.4], [1.45, 1.15, 0.15], 72], f: [1.3, 1.15, 0.25] },
  { t0: 53.0, t1: 57.6, a: [[0.2, 1.33, 2.5], [0.85, 1.05, 0.1], 72], b: [[0.35, 1.31, 2.25], [0.85, 1.05, 0.1], 72], f: heroSeat },
  { t0: 57.6, t1: 60.4, a: [[0.05, 1.3, 2.2], [0.75, 1.0, 0.1], 72], b: [[0.15, 1.28, 2.0], [0.75, 1.0, 0.1], 72], f: nbSeat },
];

const winC2 = (s: number): WinState => (s >= 50.4 && s < 51.1 ? "fire" : s >= 51.1 && s < 52.4 ? "water" : "day");

type Scene = { t0: number; t1: number; subs: Sub[]; body: React.ReactNode; dark: [number, number][] };
const SCENES: Scene[] = [
  { t0: 0, t1: 19.9, subs: SUB_A, dark: [[0, 0], [1.65, 0], [1.75, 0.45], [3.5, 0.4], [3.6, 0], [10.15, 0], [10.25, 0.55], [12.6, 0.5], [12.7, 0.45], [19.9, 0.42]],
    body: <><Cabin lit={(s) => s < 1.7 || (s >= 3.6 && s < 10.2)} /><Magazine />{D([A_hero, A_nb, A_st, ...A_pax])}</> },
  { t0: 19.9, t1: 33.0, subs: SUB_B, dark: [[19.9, 0], [21.6, 0], [21.8, 0.9], [23.3, 0.9], [25.1, 0.62], [25.9, 0.42], [27.0, 0.4], [33.0, 0.3]],
    body: <><Bedroom />{D([B_hero])}</> },
  { t0: 33.0, t1: 47.5, subs: SUB_C1, dark: [[33.0, 0], [38.5, 0], [38.65, 0.72], [40.0, 0.6], [47.5, 0.42]],
    body: <><Cabin lit={(s) => s < 38.6} poster={42.1} strips={(s) => s >= 38.6} />{D(C1)}</> },
  { t0: 47.5, t1: 60.4, subs: SUB_C2, dark: [[47.5, 0.3], [60.4, 0.3]],
    body: <><Cabin lit={() => false} win={winC2} heroWinScale={1.5} />{D(C2)}</> },
];

// Темнота поверх сцены (время истории).
const Dark: React.FC<{ t0: number; keys: [number, number][] }> = ({ t0, keys }) => {
  const f = useCurrentFrame();
  const t = M(t0 + f / VFPS);
  const op = interpolate(t, keys.map((k) => k[0]), keys.map((k) => k[1]), { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  if (op <= 0.001) return null;
  return <AbsoluteFill style={{ background: "radial-gradient(ellipse at 55% 45%, rgba(6,10,32,0.8) 0%, rgba(3,5,18,1) 100%)", opacity: op }} />;
};
// Размытие на «вжухе» между локациями (реальные секунды).
const Whip: React.FC<{ r0: number; r1: number; first: boolean; last: boolean; children: React.ReactNode }> = ({ r0, r1, first, last, children }) => {
  const f = useCurrentFrame();
  const r = r0 + f / VFPS, W = 0.22;
  let b = 0;
  if (!first && r - r0 < W) b = 1 - (r - r0) / W;
  if (!last && r1 - r < W) b = Math.max(b, 1 - (r1 - r) / W);
  return <AbsoluteFill style={{ filter: b > 0.01 ? `blur(${(b * 9).toFixed(1)}px)` : undefined }}>{children}</AbsoluteFill>;
};

// ===================================================================== субтитры
const Caption: React.FC = () => {
  const f = useCurrentFrame() * (FPS / VFPS);
  const fps = FPS;
  const g = plan.groups.find((x) => f >= x.start && f < Math.max(x.end, x.start + 6));
  if (!g) return null;
  const s = spring({ frame: f - g.start, fps, config: { damping: 11, stiffness: 240, mass: 0.55 } });
  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 600 }}>
      <div style={{ fontFamily, fontWeight: 900, fontSize: 92, lineHeight: 1.05, color: "white", textAlign: "center", maxWidth: 920,
        transform: `scale(${interpolate(s, [0, 1], [0.72, 1])})`, WebkitTextStroke: "16px black", paintOrder: "stroke fill",
        textShadow: "0 6px 0 rgba(0,0,0,0.55)" }}>{g.text}</div>
    </AbsoluteFill>
  );
};

const RF = (story: number) => Math.round(N(story) * VFPS);   // кадр рендера для секунды истории
export const TOTAL = RF(SCENES[SCENES.length - 1].t1);
export const Video: React.FC = () => {
  const { durationInFrames } = useVideoConfig();
  return (
    <AbsoluteFill style={{ backgroundColor: "black" }}>
      {SCENES.map((s, i) => {
        const from = RF(s.t0), to = RF(s.t1), r0 = from / VFPS;
        return (
          <Sequence key={i} from={from} durationInFrames={to - from}>
            <Whip r0={r0} r1={to / VFPS} first={i === 0} last={i === SCENES.length - 1}>
              <Scene3D t0={r0} cam={camChain(s.subs, i > 0, i < SCENES.length - 1)} focus={focusChain(s.subs)}>{s.body}</Scene3D>
            </Whip>
            <Dark t0={r0} keys={s.dark} />
          </Sequence>
        );
      })}
      <Audio src={staticFile(plan.voice)} />
      <Audio src={staticFile("music.wav")} loop
        volume={(f) => interpolate(f, [0, 10, durationInFrames - 22, durationInFrames], [0, 0.11, 0.11, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
      <Caption />
    </AbsoluteFill>
  );
};
