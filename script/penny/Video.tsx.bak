// РОЛИК «$1,000,000 или цент, который удваивается 30 дней». Все ключи привязаны к словам голоса: at(абзац, слово).
// Голос и музыка сводятся в .github/workflows/render.yml — здесь только картинка и субтитры.
import React, { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, Sequence, interpolate, spring, staticFile, useCurrentFrame } from "remotion";
import { loadFont } from "@remotion/fonts";
import plan from "./plan.json";
import { FPS, VFPS, Scene3D, Room, Box, Sign, Plant, Clock, Doodle, Actor, Shelf,
  pointKeys, bonkAt, useSec, canvasTex, HIP, HEAD_Z, REST_F, REST_B, LightPreset } from "./kit";
import { Cyl, Ball, Rug, Pop, Flip, up, D, Frame, Balloons, Cloud, Living, V3, K3, clamp } from "./sets";
import { Bunting, HangLamp, Confetti, Cursor } from "./town";
import { at, END } from "./timing";

const fontFamily = "Montserrat";
loadFont({ family: fontFamily, url: staticFile("fonts/montserrat-latin-900-normal.woff2"), weight: "900" });
const RED = "#d64545", YEL = "#ffd23f", INK = "#1d1f23", WHT = "#ffffff", GRN = "#3f8a4b", CASH = "#5fb05a";
type Keys = [number, string, string, string][];
const Bulbs: React.FC<{ a: V3; b: V3; n: number }> = ({ a, b, n }) => {
  const s = useSec();
  return <>{Array.from({ length: n }, (_, i) => { const k = i / (n - 1), on = (i + Math.floor(s * 5)) % 3 ? 1.5 : 0.7;
    return <mesh key={i} position={[a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]}><sphereGeometry args={[0.025, 10, 8]} /><meshBasicMaterial color={[on, on * 0.85, on * 0.45]} toneMapped={false} /></mesh>; })}</>;
};
const Carry: React.FC<{ walk: K3[]; off: V3; children: React.ReactNode }> = ({ walk, off, children }) => {
  const s = useSec(); let [x, z] = [walk[walk.length - 1][1], walk[walk.length - 1][2]];
  if (s <= walk[0][0]) [x, z] = [walk[0][1], walk[0][2]];
  else for (let i = 1; i < walk.length; i++) if (s <= walk[i][0]) { const a = walk[i - 1], b = walk[i], q = (s - a[0]) / (b[0] - a[0]), k = q * q * (3 - 2 * q); x = a[1] + (b[1] - a[1]) * k; z = a[2] + (b[2] - a[2]) * k; break; }
  const mv = s < walk[walk.length - 1][0] ? Math.abs(Math.sin(s * 11)) * 0.05 : 0;
  return <group position={[x + off[0], off[1] + mv, z + off[2]]}>{children}</group>;
};

const Sparkle: React.FC<{ p: V3; r: number }> = ({ p, r }) => { const s = useSec(); return <group position={p}>{Array.from({ length: 7 }, (_, i) => { const a = i * 0.9 + s * 0.8, k = 0.5 + 0.5 * Math.sin(s * 7 + i * 2); return <mesh key={i} position={[Math.cos(a) * r, 0.22 + Math.sin(a * 1.7) * r * 0.8, 0.15]} rotation={[0, 0, Math.PI / 4]} scale={0.3 + k}><planeGeometry args={[0.035, 0.035]} /><meshBasicMaterial color={[1.6, 1.5, 0.9]} toneMapped={false} /></mesh>; })}</group>; };
const TimeSwitch: React.FC<{ t: number; a: React.ReactNode; b: React.ReactNode }> = ({ t, a, b }) => <>{useSec() < t ? a : b}</>;
const ColTable: React.FC = () => <><Box p={[0, 0.58, -0.95]} s={[2.1, 0.06, 0.4]} c="#fff6dc" /><Box p={[0, 0.28, -0.95]} s={[1.9, 0.55, 0.3]} c="#8e6bd6" /><Sign p={[-0.72, 0.42, -0.79]} w={0.36} h={0.12} text="DAY 1" bg={YEL} fg={INK} glow={0.4} sz={110} /><Sign p={[0.72, 0.42, -0.79]} w={0.4} h={0.12} text="DAY 30" bg={YEL} fg={INK} glow={0.4} sz={110} /></>;
// лист, который складывают пополам
const Fold: React.FC<{ t: number }> = ({ t }) => { const s = useSec(), a = interpolate(s, [t, t + 0.4], [0, Math.PI * 0.94], clamp); const L = <>{[-0.15, -0.05, 0.05, 0.15].map((y) => <Box key={y} p={[0, y, 0]} s={[0.24, 0.012, 0.012]} c="#9fb0c8" line={false} />)}</>;
  return (<group position={[-0.17 * (a / 2.95), 0.755, -0.12]} scale={[1, 0.85, 1]}><group position={[0.17, 0, 0]}><Box p={[0, 0, 0]} s={[0.34, 0.46, 0.008]} c="#fffdf2" />{L}</group><group rotation={[0, a, 0]}><group position={[-0.17, 0, 0.004]}><Box p={[0, 0, 0]} s={[0.34, 0.46, 0.008]} c="#fffdf2" />{L}</group></group></group>); };
// ===================================================================== деньги
const cashTex = () => canvasTex(256, 128, (g) => { g.fillStyle = "#6cc067"; g.fillRect(0, 0, 256, 128); g.strokeStyle = "#1f4a24"; g.lineWidth = 12; g.strokeRect(0, 0, 256, 128);
  g.fillStyle = "#fffbe6"; g.fillRect(88, 0, 80, 128); g.strokeRect(88, 0, 80, 128); g.fillStyle = "#2b6b33"; g.font = "900 84px Arial Black, Arial"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("$", 128, 68); });
// пачки купюр одним InstancedMesh: at — [x, y, z, поворот]
const Stacks: React.FC<{ ps: [number, number, number, number][]; s?: V3 }> = ({ ps, s = [0.26, 0.09, 0.13] }) => {
  const m = useMemo(() => { const g = new THREE.BoxGeometry(...s), mt = new THREE.MeshStandardMaterial({ map: cashTex(), roughness: 0.75 }), im = new THREE.InstancedMesh(g, mt, ps.length), o = new THREE.Object3D();
    ps.forEach(([x, y, z, r], i) => { o.position.set(x, y, z); o.rotation.set(0, r, 0); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }); im.castShadow = im.receiveShadow = true; im.frustumCulled = false; return im; }, []);
  return <primitive object={m} />;
};
const rnd = (i: number) => { const v = Math.sin(i * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
// горка-пирамида n×m
const pyr = (n: number, m: number, w = 0.27, h = 0.09, d = 0.14): [number, number, number, number][] => { const o: [number, number, number, number][] = []; for (let k = 0; k < Math.min(n, m); k++) for (let i = 0; i < n - k; i++) for (let j = 0; j < m - k; j++) o.push([(i - (n - k - 1) / 2) * w, h / 2 + k * h, (j - (m - k - 1) / 2) * d, (rnd(i * 7 + j * 13 + k * 31) - 0.5) * 0.16]); return o; };
const Pile: React.FC<{ p: V3; n: number; m: number; k?: number }> = ({ p, n, m, k = 1 }) => <group position={p} scale={k}><Stacks ps={pyr(n, m)} /></group>;
// стена из пачек w×h×d (бар графика)
const Brick: React.FC<{ p: V3; nx: number; ny: number; nz: number; grow?: [number, number] }> = ({ p, nx, ny, nz, grow }) => { const s = useSec(), k = grow ? Math.max(0.001, interpolate(s, grow, [0, 1], clamp)) : 1;
  const ps = useMemo(() => { const o: [number, number, number, number][] = []; for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) for (let z = 0; z < nz; z++) o.push([(x - (nx - 1) / 2) * 0.265, 0.045 + y * 0.092, (z - (nz - 1) / 2) * 0.135, (rnd(x + y * 9 + z * 5) - 0.5) * 0.08]); return o; }, []);
  return <group position={p} scale={[1, k, 1]} visible={k > 0.01}><Stacks ps={ps} /></group>; };
const FRONT = 0.45;
// комната, которую заполняют деньги: level(сек) — высота «уровня»
const Flood: React.FC<{ L: number }> = ({ L }) => {
  const top = useMemo(() => { const o: [number, number, number, number][] = []; for (let x = -2.85; x < 2.9; x += 0.27) for (let z = -1.85; z <= FRONT; z += 0.17) { const i = Math.round(x * 97 + z * 331); o.push([x, rnd(i) * 0.13 - 0.04 + Math.sin(x * 2.3 + z) * 0.05, z, (rnd(i + 5) - 0.5) * 1.2]); } return o; }, []);
  const side = useMemo(() => { const t = cashTex(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(22, 20); return t; }, []);
  return (<group position={[0, L, 0]}><Stacks ps={top} /><mesh position={[0, -1.0, (FRONT - 2) / 2]}><boxGeometry args={[5.95, 1.95, FRONT + 2]} /><meshStandardMaterial map={side} roughness={0.8} /></mesh></group>);
};
const lev = (s: number, ks: [number, number][]) => interpolate(s, ks.map((k) => k[0]), ks.map((k) => k[1]), { ...clamp, easing: undefined });
const Rise: React.FC<{ ks: [number, number][]; sink?: number; children?: React.ReactNode }> = ({ ks, sink = 0.5, children }) => { const s = useSec(), L = lev(s, ks);
  return <><Flood L={L} /><group position={[0, Math.max(0, L - sink), 0]}>{children}</group></>; };
const coinTex = (t: string) => canvasTex(256, 256, (g) => { g.fillStyle = "#e08a4a"; g.fillRect(0, 0, 256, 256); g.strokeStyle = "#8a4420"; g.lineWidth = 12; g.beginPath(); g.arc(128, 128, 104, 0, 7); g.stroke(); g.fillStyle = "#6b3014"; g.font = "900 120px Arial Black, Arial"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(t, 128, 136); });
// цент лицом к камере; spin — вращение
const Penny: React.FC<{ p: V3; r: number; spin?: number; lay?: boolean }> = ({ p, r, spin = 0, lay }) => { const s = useSec(), tex = useMemo(() => coinTex("1¢"), []);
  return (<group position={p} rotation={[lay ? -Math.PI / 2 : 0, spin ? Math.sin(s * spin) * 0.7 : 0, 0]}><Cyl p={[0, 0, 0]} r={r} h={r * 0.22} c="#c8743a" rough={0.35} rot={[Math.PI / 2, 0, 0]} />
    <mesh position={[0, 0, r * 0.115]}><circleGeometry args={[r * 0.97, 32]} /><meshStandardMaterial map={tex} emissive="#ffffff" emissiveMap={tex} emissiveIntensity={0.35} roughness={0.4} /></mesh></group>); };
const Case: React.FC<{ p: V3; k?: number; open?: boolean; empty?: boolean; ry?: number }> = ({ p, k = 1, open = true, empty, ry = 0 }) => (<group position={p} scale={k} rotation={[0, ry, 0]}>
  <Box p={[0, 0.07, 0]} s={[0.78, 0.14, 0.46]} c="#7a4a2c" />{open ? <group position={[0, 0.14, -0.23]} rotation={[-0.25, 0, 0]}><Box p={[0, 0.23, 0]} s={[0.78, 0.46, 0.08]} c="#7a4a2c" /><Box p={[0, 0.23, 0.045]} s={[0.68, 0.36, 0.01]} c="#b23a48" line={false} /></group> : <><Box p={[0, 0.2, 0]} s={[0.78, 0.12, 0.46]} c="#7a4a2c" /><Box p={[0, 0.3, 0]} s={[0.22, 0.05, 0.05]} c={INK} /></>}
  {empty ? <Box p={[0, 0.142, 0]} s={[0.68, 0.01, 0.36]} c="#b23a48" line={false} /> : open ? <group position={[0, 0.12, 0]} scale={[0.92, 1, 0.86]}><Stacks ps={pyr(2, 2, 0.27, 0.09, 0.15).slice(0, 4).concat([[0.27, 0.045, 0.07, 0], [0.27, 0.045, -0.07, 0], [-0.27, 0.045, 0.07, 0], [-0.27, 0.045, -0.07, 0], [0, 0.135, 0, 0.1], [0.2, 0.135, 0.02, 0.2], [-0.2, 0.135, 0, -0.15]])} /></group> : null}</group>);

// ===================================================================== студия «сделка»
const Deal: React.FC<{ sign?: Keys; bare?: boolean; children?: React.ReactNode }> = ({ sign = [], bare, children }) => (<>
  <Room wall="#6b4bb8" floor="#3a2a6f" wain="#4a3390" ceil="#2f2350" window={false} /><ambientLight intensity={0.65} /><pointLight position={[0, 2.3, 1.0]} intensity={4} decay={1.2} color="#fff0d8" />
  {Array.from({ length: 17 }, (_, i) => <Box key={i} p={[-2.8 + i * 0.35, 1.5, -1.88 + (i % 2) * 0.05]} s={[0.35, 3, 0.08]} c={i % 2 ? "#e0475c" : "#b82f48"} line={false} />)}
  {bare ? null : <><Box p={[0, 2.62, -1.72]} s={[2.0, 0.5, 0.06]} c={YEL} /><Flip p={[0, 2.62, -1.66]} w={1.8} h={0.36} keys={[[-1, "THE DEAL", "#4a3390", YEL], ...sign]} sz={78} />
  <Bulbs a={[-0.98, 2.84, -1.66]} b={[0.98, 2.84, -1.66]} n={15} /><Bulbs a={[-0.98, 2.4, -1.66]} b={[0.98, 2.4, -1.66]} n={15} /></>}
  <Cyl p={[0, 0.03, -0.7]} r={1.7} h={0.06} c="#ffb84d" /><Cyl p={[0, 0.04, -0.7]} r={1.5} h={0.07} c="#8e6bd6" />
  {[-1.45, 1.45].map((x, i) => <group key={x}><Balloons p={[x, 1.1, -1.4]} cs={i ? ["#2fe0c8", "#ff5fa2", YEL] : [RED, YEL, "#7cc243"]} /><Plant p={[x * 1.5, 0, -1.3]} h={0.8} /></group>)}
  {[-0.7, 0.7].map((x, i) => <HangLamp key={x} p={[x, 2.6, -0.5]} len={0.38} c={[YEL, "#2fe0c8"][i]} />)}
  {Array.from({ length: 12 }, (_, i) => <Sign key={i} p={[-1.95 + (i % 3) * 0.2 + (i > 5 ? 3.5 : 0), 0.9 + Math.floor((i % 6) / 3) * 0.35, -1.79]} w={0.13} h={0.13} text="★" bg={i % 2 ? "#e0475c" : "#b82f48"} fg={YEL} glow={0.6} sz={420} />)}
  {children}</>);
const Ped: React.FC<{ x: number; z?: number; c: string; tag: Keys }> = ({ x, z = -0.75, c, tag }) => (<group position={[x, 0, z]}><Box p={[0, 0.3, 0]} s={[0.62, 0.6, 0.5]} c={c} /><Box p={[0, 0.62, 0]} s={[0.72, 0.05, 0.58]} c="#fff6dc" /><Flip p={[0, 0.34, 0.27]} w={0.54} h={0.2} keys={tag} sz={88} /></group>);

// ===================================================================== дом героя
const Cal: React.FC<{ p: V3; keys: [number, number][]; k?: number }> = ({ p, keys, k = 1 }) => { const s = useSec(); let d = keys[0][1], tc = -1; for (const q of keys) if (s >= q[0]) { d = q[1]; tc = q[0]; }
  const tex = useMemo(() => Object.fromEntries(keys.map(([, n]) => [n, canvasTex(768, 720, (g) => { g.fillStyle = "#ffffff"; g.fillRect(0, 0, 768, 720); g.fillStyle = RED; g.fillRect(0, 0, 768, 130); g.fillStyle = "#fff"; g.font = "900 84px Arial Black, Arial"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("30 DAYS", 384, 70);
    for (let i = 0; i < 30; i++) { const x = 24 + (i % 6) * 120, y = 146 + Math.floor(i / 6) * 112; g.fillStyle = i + 1 === n ? "#ffd23f" : i < n ? "#ffe3e0" : "#f1efe8"; g.fillRect(x + 4, y + 4, 112, 104); g.strokeStyle = INK; g.lineWidth = 5; g.strokeRect(x + 4, y + 4, 112, 104); g.fillStyle = INK; g.font = "900 52px Arial Black, Arial"; g.fillText(String(i + 1), x + 60, y + 60);
      if (i + 1 < n) { g.strokeStyle = RED; g.lineWidth = 12; g.beginPath(); g.moveTo(x + 22, y + 20); g.lineTo(x + 98, y + 92); g.moveTo(x + 98, y + 20); g.lineTo(x + 22, y + 92); g.stroke(); } } })])), []);
  const b = bonkAt(s, tc, 0.06) * k; return (<group position={p} scale={[b, b, 1]}><Box p={[0, 0, -0.02]} s={[1.0, 0.94, 0.03]} c={INK} /><mesh><planeGeometry args={[0.95, 0.89]} /><meshStandardMaterial map={tex[d]} emissive="#ffffff" emissiveMap={tex[d]} emissiveIntensity={0.4} /></mesh></group>); };
const Home: React.FC<{ cal: [number, number][]; day?: Keys; amt?: Keys; table?: boolean; children?: React.ReactNode }> = ({ cal, day, amt, table, children }) => (<Living>
  <Cal p={[0.62, 1.72, -1.93]} keys={cal} />
  {day ? <Flip p={[-0.43, 2.22, -1.2]} w={0.64} h={0.26} keys={day} sz={130} /> : null}{amt ? <Flip p={[0.38, 2.22, -1.2]} w={0.76} h={0.3} keys={amt} sz={118} /> : null}
  {table ? <Table /> : null}{children}</Living>);
const Table: React.FC<{ p?: V3 }> = ({ p = [0, 0, -0.1] }) => (<group position={p}><Box p={[0, 0.5, 0]} s={[1.3, 0.05, 0.55]} c="#8e6bd6" />{[-1, 1].flatMap((a) => [-1, 1].map((b) => <Box key={a + "" + b} p={[a * 0.58, 0.24, b * 0.2]} s={[0.06, 0.48, 0.06]} c="#5a3f8f" />))}<Box p={[0, 0.53, 0]} s={[1.0, 0.01, 0.4]} c="#fff6dc" line={false} /></group>);
const PennyRow: React.FC<{ p: V3; n: number; t: number; per: number; r?: number }> = ({ p, n, t, per, r = 0.06 }) => <group position={p}>{Array.from({ length: n }, (_, i) => <Pop key={i} at={t + i * 0.05} p={[(Math.floor(i / per) - (Math.ceil(n / per) - 1) / 2) * r * 2.5, (i % per) * r * 0.45 + r * 0.2, (Math.floor(i / per) % 2) * 0.07]} amt={0.4}><Penny p={[0, 0, 0]} r={r} lay /></Pop>)}</group>;

// ===================================================================== море: яхта и причал
const Sea: React.FC<{ children?: React.ReactNode }> = ({ children }) => { const s = useSec(); return (<>
  <ambientLight intensity={0.55} /><Box p={[0, -0.2, -9]} s={[40, 0.1, 26]} c="#2f9fd6" line={false} r={0.35} />
  {Array.from({ length: 36 }, (_, i) => <Box key={i} p={[((i * 2.7 + s * 0.25) % 13) - 6.5, -0.14 + Math.sin(s * 2 + i) * 0.015, -1.2 - (i % 9) * 1.3]} s={[0.5 + (i % 3) * 0.25, 0.012, 0.05]} c="#bfe9ff" line={false} />)}
  {Array.from({ length: 16 }, (_, i) => <Box key={i} p={[-3 + i * 0.4, 0, 0.3]} s={[0.38, 0.08, 1.9]} c={i % 2 ? "#c98a4b" : "#b8784a"} />)}{[-1.6, -0.5, 0.6, 1.7].map((x) => <Cyl key={x} p={[x, 0.1, -0.6]} r={0.07} h={0.6} c="#7a4a2c" />)}
  {[[-5, 1.6], [4.5, 2.1], [0.6, 1.2]].map(([x, h], i) => <group key={i} position={[x, -0.2, -14 - i]}><Ball p={[0, 0, 0]} r={h} c={["#4f9e55", "#3f8a4b", "#5aa860"][i]} s={[1.7, 0.7, 0.5]} /></group>)}
  <Cloud p={[-3.5, 4.4, -13]} /><Cloud p={[1.6, 5.2, -14]} k={0.9} /><Cloud p={[-0.6, 6.2, -15]} k={0.8} /><mesh position={[2.6, 5.9, -15]}><sphereGeometry args={[0.8, 24, 16]} /><meshBasicMaterial color={[1.6, 1.4, 0.6]} toneMapped={false} /></mesh>
  {[0, 1, 2].map((i) => <group key={"b" + i} position={[((s * 0.4 + i * 3.1) % 9) - 4.5, 3.0 + i * 0.5, -7]}>{[-1, 1].map((k) => <mesh key={k} position={[k * 0.12, 0, 0]} rotation={[0, 0, k * (0.3 + Math.sin(s * 8 + i) * 0.35)]}><planeGeometry args={[0.26, 0.05]} /><meshBasicMaterial color={WHT} side={THREE.DoubleSide} /></mesh>)}</group>)}
  {children}</>); };
const Yacht: React.FC<{ children?: React.ReactNode }> = ({ children }) => { const s = useSec(); return (<group position={[0, Math.sin(s * 1.6) * 0.03, -2.3]} rotation={[0, 0, Math.sin(s * 1.3) * 0.012]}>
  <Box p={[0, 0.15, 0]} s={[3.2, 0.6, 1.1]} c={WHT} r={0.3} /><Box p={[0, 0.05, 0.56]} s={[3.2, 0.12, 0.02]} c={RED} line={false} /><Box p={[1.75, 0.2, 0]} s={[0.62, 0.45, 0.7]} c={WHT} rot={[0, Math.PI / 4, 0]} r={0.3} /><Box p={[0, 0.47, 0]} s={[3.1, 0.04, 1.0]} c="#c98a4b" />
  <Box p={[-0.75, 0.85, -0.15]} s={[1.3, 0.75, 0.7]} c={WHT} r={0.3} /><Box p={[-0.75, 0.95, 0.21]} s={[1.1, 0.32, 0.01]} c="#26306e" line={false} /><Box p={[-0.75, 1.26, -0.12]} s={[1.5, 0.06, 0.9]} c={YEL} /><Box p={[-0.95, 1.5, -0.2]} s={[0.7, 0.4, 0.5]} c={WHT} r={0.3} /><Box p={[-0.95, 1.52, 0.06]} s={[0.56, 0.2, 0.01]} c="#26306e" line={false} />
  <Cyl p={[-1.2, 2.1, -0.2]} r={0.02} h={0.9} c="#9aa3ad" /><Sign p={[-0.92, 2.36, -0.2]} w={0.5} h={0.3} text="$" bg={GRN} fg={YEL} glow={0.5} sz={260} />
  <Sign p={[0.25, 0.22, 0.565]} w={1.6} h={0.24} text="BIG SPENDER" bg={WHT} fg="#26306e" glow={0.35} sz={60} />{Array.from({ length: 5 }, (_, i) => <Cyl key={i} p={[0.1 + i * 0.36, 0.64, 0.48]} r={0.012} h={0.32} c="#c8a24a" />)}<Box p={[0.82, 0.8, 0.48]} s={[1.5, 0.025, 0.025]} c="#c8a24a" line={false} />
  <Bunting a={[-1.2, 2.5, -0.15]} b={[1.6, 0.95, 0]} n={14} sag={0.15} size={0.12} /><Balloons p={[-1.35, 1.3, 0.2]} />{children}</group>); };
const Sandwich: React.FC<{ p: V3; k?: number }> = ({ p, k = 1 }) => (<group position={p} scale={k}><Box p={[0, 0, 0]} s={[0.3, 0.05, 0.22]} c="#e8b978" /><Box p={[0, 0.035, 0.005]} s={[0.33, 0.025, 0.25]} c="#7cc243" line={false} /><Box p={[0, 0.06, 0]} s={[0.31, 0.03, 0.23]} c="#ffd23f" /><Box p={[0, 0.085, 0.004]} s={[0.29, 0.025, 0.22]} c={RED} line={false} /><Box p={[0, 0.125, 0]} s={[0.3, 0.06, 0.22]} c="#e8b978" /></group>);
const Cart: React.FC<{ p: V3 }> = ({ p }) => (<group position={p}><Box p={[0, 0.45, 0]} s={[0.95, 0.55, 0.45]} c="#2fe0c8" />{[-0.3, 0.3].map((x) => <Cyl key={x} p={[x, 0.14, 0.24]} r={0.14} h={0.06} c={INK} rot={[Math.PI / 2, 0, 0]} />)}<Sign p={[0, 0.47, 0.235]} w={0.84} h={0.2} text="SANDWICH" bg={RED} fg={WHT} glow={0.5} sz={80} />
  {[-1, 1].map((k) => <Cyl key={k} p={[k * 0.42, 1.2, 0]} r={0.015} h={1.0} c="#c8a24a" />)}{Array.from({ length: 6 }, (_, i) => <Box key={i} p={[-0.45 + i * 0.18, 1.72, 0.05]} s={[0.18, 0.04, 0.7]} c={i % 2 ? WHT : RED} rot={[0.25, 0, 0]} line={false} />)}<Sandwich p={[-0.2, 0.76, 0]} /><Sandwich p={[0.2, 0.76, 0]} /><Flip p={[0, 1.42, 0.1]} w={0.5} h={0.22} keys={[[0, "$5", YEL, RED]]} sz={170} /></group>);

// ===================================================================== бумага и Луна
const Space: React.FC<{ t: number; t1: number }> = ({ t, t1 }) => { const s = useSec(), H = interpolate(s, [t, t1], [0.4, 8.6], { ...clamp, easing: (k) => k * k * (3 - 2 * k) });
  const pap = useMemo(() => { const tx = canvasTex(64, 256, (g) => { g.fillStyle = "#fffdf2"; g.fillRect(0, 0, 64, 256); g.fillStyle = "#b9c4d6"; for (let i = 0; i < 16; i++) g.fillRect(0, i * 16, 64, 4); }); tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.repeat.set(1, 6); return tx; }, []);
  return (<><ambientLight intensity={0.9} /><directionalLight position={[-3, 8, 6]} intensity={1.6} />
    {Array.from({ length: 160 }, (_, i) => <mesh key={i} position={[(rnd(i) - 0.5) * 22, rnd(i + 200) * 20 - 3, -9 - rnd(i + 400) * 3]}><sphereGeometry args={[0.02 + rnd(i + 600) * 0.035, 6, 5]} /><meshBasicMaterial color={i % 5 ? "#ffffff" : "#ffe08a"} /></mesh>)}
    <Ball p={[0, -3.0, 0]} r={3.0} c="#2f8fd6" />{[[-0.9, -0.35, 1.0], [0.9, -0.3, 0.8], [0.1, -0.5, 1.9], [-1.6, -0.9, 1.5], [1.7, -0.9, 1.2]].map(([x, y, z], i) => <Ball key={i} p={[x, y - 0.06, z * 0.55]} r={0.5} c="#57b35e" s={[1.2, 0.35, 0.8]} />)}
    <mesh position={[0, H / 2, 0]}><boxGeometry args={[0.62, H, 0.5]} /><meshStandardMaterial map={pap} roughness={0.9} /></mesh>
    <mesh position={[0.75, 10.2, -1.4]}><sphereGeometry args={[1.45, 64, 48]} /><meshStandardMaterial color="#e9e4d2" roughness={0.9} /></mesh>{[[-0.3, 0.45, 0.25], [0.5, 0.1, 0.3], [0.0, -0.45, 0.2], [0.55, 0.62, 0.16], [-0.7, -0.1, 0.17]].map(([x, y, r], i) => <Ball key={"c" + i} p={[0.75 + x, 10.2 + y, -1.4 + Math.sqrt(Math.max(0.1, 2.1 - x * x - y * y)) - 0.02]} r={r} c="#c9c2aa" s={[1, 1, 0.15]} />)}
    <group position={[0, H, 0.05]}><Doodle a={{ pos: [0, 0, 0], seed: 1, look: HERO, expr: [[0, "realize"], [at(4, 14), "shock"], [at(4, 16), "grin"], [at(4, 18), "laugh"]], handF: up(at(4, 18) - 0.2, 99, "f"), handB: up(at(4, 18) - 0.2, 99, "b") }} />
      <mesh position={[0, 0.97, 0.12]}><sphereGeometry args={[0.36, 24, 18]} /><meshStandardMaterial color="#bfe6ff" transparent opacity={0.2} roughness={0.1} /></mesh></group></>); };
const SpaceCam: [V3, V3, V3, V3, number, number] = [[0.5, 1.7, 3.6], [0.1, 10.0, 4.1], [0, 1.0, 0], [0.15, 9.75, -0.3], 72, 72];

// ===================================================================== лаборатория с графиком
const Lab: React.FC<{ title: Keys; board?: boolean; children?: React.ReactNode }> = ({ title, board = true, children }) => (<>
  <Room wall="#bfe3c4" floor="#d9e2ea" wain="#7cb68a" ceil="#ffffff" window={false} /><ambientLight intensity={0.55} /><pointLight position={[0, 2.3, 0.9]} intensity={3.4} decay={1.2} color="#ffffff" />
  {[-0.95, 0.95].map((x) => <HangLamp key={x} p={[x, 2.66, -0.4]} len={0.34} c="#2fe0c8" />)}<Clock p={[-1.7, 2.6, -1.97]} hh={10} mm={10} /><Frame p={[1.75, 2.6, -1.97]} w={0.5} h={0.3} bg="#2f6fd6" fg={WHT} text="SCIENCE" sz={76} />
  {board ? <><Box p={[0, 1.62, -1.95]} s={[2.4, 1.75, 0.05]} c="#9aa3ad" /><Box p={[0, 1.62, -1.92]} s={[2.3, 1.65, 0.02]} c={WHT} line={false} /></> : null}<Flip p={[0, board ? 2.66 : 2.2, -1.8]} w={1.7} h={0.28} keys={title} sz={56} />
  {[-2.1, 2.1].map((x) => <Shelf key={x} p={[x, 0, -1.75]} w={0.9} h={1.8} />)}<Plant p={[-2.6, 0, -0.6]} h={0.7} /><Plant p={[2.6, 0, -0.6]} h={0.7} />
  {[-1.3, 1.3].map((x) => <group key={x}><Box p={[x, 0.5, -0.9]} s={[0.7, 0.04, 0.5]} c={WHT} /><Box p={[x, 0.25, -0.9]} s={[0.5, 0.5, 0.3]} c="#9aa3ad" />{["#2fe0c8", "#ff5fa2", YEL].map((c, i) => <Cyl key={c} p={[x - 0.18 + i * 0.16, 0.62, -0.9]} r={0.05} h={0.2 + i * 0.04} c={c} rough={0.2} />)}</group>)}
  {children}</>);
// линия из точек, рисуется от t0 до t1
const Curve: React.FC<{ f: (k: number) => number; t0: number; t1: number; c: string; r?: number; arrow?: boolean }> = ({ f, t0, t1, c, r = 0.03 }) => { const s = useSec(), k = interpolate(s, [t0, t1], [0, 1], clamp), N = 90, n = Math.floor(k * N);
  const pt = (q: number): V3 => [-0.82 + q * 1.64, 1.0 + f(q) * 1.15, -1.86]; if (k <= 0) return null;
  return <>{Array.from({ length: n }, (_, i) => { const a = pt(i / N), b = pt((i + 1) / N), dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy); return <mesh key={i} position={[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, a[2]]} rotation={[0, 0, Math.atan2(dy, dx)]}><boxGeometry args={[l + r * 0.8, r * 1.6, 0.02]} /><meshStandardMaterial color={c} emissive={c} emissiveIntensity={0.4} /></mesh>; })}<Ball p={pt(n / N)} r={r * 2} c={c} /></>; };
const Axes: React.FC = () => <><Box p={[-0.9, 1.6, -1.88]} s={[0.025, 1.4, 0.02]} c={INK} line={false} /><Box p={[0, 0.93, -1.88]} s={[1.85, 0.025, 0.02]} c={INK} line={false} /><Sign p={[-0.75, 0.86, -1.89]} w={0.3} h={0.09} text="DAY 1" bg={WHT} fg={INK} glow={0.4} sz={110} /><Sign p={[0.78, 0.86, -1.89]} w={0.32} h={0.09} text="DAY 30" bg={WHT} fg={INK} glow={0.4} sz={100} /></>;
// столбики дней 1…30: высота удваивается
const Columns: React.FC<{ t0: number; t1: number }> = ({ t0, t1 }) => { const s = useSec(); return <>{Array.from({ length: 15 }, (_, i) => { const d = 2 * i + 2, t = t0 + ((t1 - t0) * i) / 14, h = Math.max(0.015, 2.05 * 2 ** (d - 30)), k = interpolate(s, [t, t + 0.18], [0, 1], clamp), x = -0.84 + i * 0.12; if (k <= 0) return null;
  return <group key={i}><Box p={[x, 0.62 + (h * k) / 2, -0.95]} s={[0.1, h * k, 0.16]} c={d > 24 ? YEL : CASH} e={d > 24 ? YEL : CASH} ei={0.25} /></group>; })}</>; };

// ===================================================================== прихожая
const Hall: React.FC<{ open?: boolean; knock?: number; children?: React.ReactNode }> = ({ open, knock = 1e9, children }) => { const s = useSec(), j = s > knock && s < knock + 0.75 ? Math.sin(s * 70) * 0.012 * (((s - knock) % 0.25) < 0.12 ? 1 : 0) : 0; return (<>
  <Room wall="#a8dcff" floor="#b8784a" wain={YEL} ceil="#ffffff" window={false} /><ambientLight intensity={0.6} /><pointLight position={[0, 2.3, 0.9]} intensity={3.6} decay={1.2} color="#fff2dc" />
  {open ? <><mesh position={[0.42, 1.08, -1.93]}><planeGeometry args={[0.98, 2.1]} /><meshBasicMaterial color="#ffb777" toneMapped={false} /></mesh><Ball p={[0.15, 0.6, -1.92]} r={0.28} c="#4f9e55" s={[1, 0.8, 0.02]} /><Ball p={[0.72, 0.55, -1.92]} r={0.3} c="#3f8a4b" s={[1, 0.9, 0.02]} /><Box p={[0.96, 1.05, -1.5]} s={[0.05, 2.08, 0.9]} c={RED} /></> : <group position={[0.42 + j, 0, 0]}><Box p={[0, 1.05, -1.9]} s={[0.96, 2.1, 0.06]} c={RED} />{[0.55, 1.45].map((y) => <Box key={y} p={[0, y, -1.86]} s={[0.66, 0.66, 0.02]} c="#b83a3a" />)}<Ball p={[-0.36, 1.0, -1.82]} r={0.05} c="#c8a24a" /></group>}
  {[-0.55, 0.55].map((x) => <Box key={x} p={[0.42 + x, 1.08, -1.9]} s={[0.1, 2.2, 0.12]} c={WHT} />)}<Box p={[0.42, 2.2, -1.9]} s={[1.24, 0.1, 0.12]} c={WHT} /><Sign p={[0.42, 2.42, -1.95]} w={0.8} h={0.22} text="HOME" bg={GRN} fg={YEL} glow={0.5} sz={110} />
  <Rug p={[0.42, 0.006, -1.25]} s={[1.0, 0.6]} c="#ff5fa2" /><Pile p={[-1.0, 0, -1.4]} n={5} m={5} k={1.35} /><Pile p={[1.55, 0, -1.2]} n={4} m={5} k={1.3} /><Pile p={[-1.75, 0, -0.9]} n={4} m={4} k={1.5} /><Pile p={[1.9, 0, -0.5]} n={4} m={4} k={1.4} />
  <Frame p={[-0.75, 1.75, -1.97]} w={0.55} h={0.65} bg="#8e6bd6" fg={YEL} text="1¢" sz={230} /><Frame p={[1.4, 1.85, -1.97]} w={0.45} h={0.55} bg="#ff5fa2" fg={WHT} text="♥" sz={230} /><HangLamp p={[-0.4, 2.55, -0.7]} len={0.45} /><Plant p={[-2.6, 0, -1.6]} h={0.9} /><Bunting a={[-2.6, 2.9, -1.2]} b={[2.6, 2.9, -1.2]} n={20} sag={0.18} size={0.12} />
  {children}</>); };

// ===================================================================== герои
const HERO = { body: "#e46b2b", hair: "spiky" as const };
const BUD = { body: "#4a90d9", hair: "slick" as const, tie: YEL };
const start = (p: number) => Math.max(0, at(p, 0) - 0.1);
const S = [0, 1, 2, 3, 4, 5, 6, 7, 8].map(start).concat(END);
const hold = (x = 0.2, z = 0.62): { handF: K3[]; handB: K3[] } => ({ handF: [[0, -x, z], [99, -x, z]], handB: [[0, x, z], [99, x, z]] });
const shrug = (a: number, b: number, side: "f" | "b"): K3[] => { const r = side === "f" ? REST_F : REST_B, x = side === "f" ? -0.42 : 0.42; return [[a - 0.2, ...r], [a, x, HIP + 0.5], [b, x, HIP + 0.5], [b + 0.25, ...r]]; };
const h = (pos: V3, expr: [number, string][], x: Partial<Actor> = {}): Actor => ({ pos, seed: 1, look: HERO, expr, ...x });
const b = (pos: V3, expr: [number, string][], x: Partial<Actor> = {}): Actor => ({ pos, seed: 4, look: BUD, expr, ...x });
const W2: K3[] = [[at(1, 18) - 0.1, 0.72, -0.35], [at(1, 20), -0.25, -0.35], [at(1, 21), -0.25, -0.35], [at(1, 22) + 0.9, -1.6, 0.35]];
type Shot = { t: number; cam: [V3, V3, V3, V3, number, number]; light?: LightPreset; bg?: string; body: React.ReactNode; over?: React.ReactNode };
const SKY = "#9fd3ff", NIGHT = "#12163a", M1: Keys = [[0, "$1,000,000", WHT, GRN]], P1: Keys = [[0, "1 PENNY", WHT, INK]];
const CLICK = at(9, 1) + 0.15, LIKE = at(9, 3);
const Crown: React.FC<{ p: V3 }> = ({ p }) => <group position={p}><Box p={[0, 0.03, 0]} s={[0.34, 0.07, 0.03]} c={YEL} line={false} />{[-1, 0, 1].map((k) => <mesh key={k} position={[k * 0.13, 0.11, 0]}><coneGeometry args={[0.06, 0.13, 4]} /><meshStandardMaterial color={YEL} emissive={YEL} emissiveIntensity={0.3} /></mesh>)}</group>;
const Pow: React.FC<{ t: number; p: V3; text: string; rz?: number }> = ({ t, p, text, rz = 0 }) => <Pop at={t} until={t + 0.8} p={p} amt={0.6}><group rotation={[0, 0, rz]}><Sign p={[0, 0, 0]} w={0.46} h={0.17} text={text} bg={YEL} fg={RED} glow={0.7} sz={110} /></group></Pop>;
const LV5: [number, number][] = [[at(5, 7) - 0.1, 0.0], [at(5, 9) + 0.3, 0.2], [at(5, 10), 0.22], [at(5, 12) + 0.4, 0.46], [at(6, 0), 0.5], [at(6, 2), 0.7], [at(6, 3) + 0.1, 1.45]];
const HX = h([0, 0, -0.25], [[0, "grin"], [at(5, 7), "realize"], [at(5, 9), "shock"], [at(5, 10), "grin"], [at(5, 12), "laugh"], [at(6, 0), "shock"], [at(6, 2), "laugh"], [at(6, 3) + 0.4, "grin"]], { handF: up(at(5, 12), 99, "f", 0.42), handB: up(at(5, 12) + 0.1, 99, "b", 0.42) });
const FloodRoom: React.FC<{ day: Keys; amt: Keys; cal: [number, number][]; y?: number }> = ({ day, amt, cal, y = 2.2 }) => (<Living><Cal p={[0.62, 1.72, -1.93]} keys={cal} /><Rise ks={LV5} sink={0.42}>{D([HX])}</Rise>
  <Flip p={[-0.41, y, -0.55]} w={0.52} h={0.22} keys={day} sz={130} /><Flip p={[0.3, y, -0.55]} w={0.72} h={0.27} keys={amt} sz={100} /></Living>);

const SubBtn: React.FC = () => { const s = useSec(), on = s >= CLICK; return <group scale={on ? bonkAt(s, CLICK, 0.2) : 1}><Box p={[0, 0, -0.02]} s={[1.14, 0.28, 0.03]} c={WHT} /><Sign p={[0, 0, 0]} w={1.08} h={0.23} text={on ? "SUBSCRIBED ✓" : "SUBSCRIBE"} bg={on ? "#5a606b" : "#e62e2e"} fg={WHT} glow={0.9} sz={on ? 60 : 72} /></group>; };
const LikeBtn: React.FC = () => { const s = useSec(), b = s >= LIKE ? bonkAt(s, LIKE, 0.4) : 1; return <group scale={b}><Box p={[0, 0, -0.02]} s={[0.66, 0.28, 0.03]} c={WHT} /><Sign p={[0, 0, 0]} w={0.6} h={0.23} text="♥ LIKE" bg={s >= LIKE ? "#ff3b6b" : "#9aa3ad"} fg={WHT} glow={0.9} sz={118} /></group>; };
const Hearts: React.FC = () => { const s = useSec() - LIKE; if (s < 0) return null; return <>{Array.from({ length: 9 }, (_, i) => { const q = s * 0.7 - i * 0.16; if (q < 0 || q > 1.1) return null; return <group key={i} position={[-0.42 + Math.sin(i * 2.4 + q * 5) * 0.12, 1.75 + q * 0.75, 0.75]} scale={0.6 + (i % 3) * 0.25}>{[-1, 1].map((k) => <mesh key={k} position={[k * 0.028, 0.02, 0]}><sphereGeometry args={[0.04, 12, 10]} /><meshBasicMaterial color="#ff3b6b" /></mesh>)}<mesh position={[0, -0.022, 0]} rotation={[0, 0, Math.PI]}><coneGeometry args={[0.062, 0.09, 12]} /><meshBasicMaterial color="#ff3b6b" /></mesh></group>; })}</>; };


const SHOTS: Shot[] = [
  // 1. хук: обнимает миллион → «минус 4 миллиона»
  { t: 0, cam: [[0.35, 1.35, 2.0], [0.05, 1.3, 1.5], [0, 1.15, -0.8], [0, 1.15, -0.8], 72, 70], body: <Deal sign={[[0, "$1,000,000", GRN, WHT], [at(0, 8), "-$4,000,000", RED, WHT]]}>
    {D([h([0, 0.22, -0.75], [[0, "grin"], [at(0, 2), "proud"], [at(0, 4), "laugh"], [at(0, 6), "realize"], [at(0, 7), "shock"], [at(0, 8), "terror"]], { handF: [[0, -0.44, 0.62], [at(0, 7), -0.44, 0.62], [at(0, 8), -0.3, HEAD_Z], [99, -0.3, HEAD_Z]], handB: [[0, 0.44, 0.62], [at(0, 7), 0.44, 0.62], [at(0, 8), 0.3, HEAD_Z], [99, 0.3, HEAD_Z]] })])}
    <Pile p={[0, 0.06, -0.35]} n={5} m={4} k={1.2} /><Pile p={[-0.85, 0.06, -0.8]} n={3} m={4} k={1.3} /><Pile p={[0.85, 0.06, -0.8]} n={3} m={4} k={1.3} /><Confetti t={0} p={[0, 1.9, -0.2]} n={40} /></Deal> },
  { t: at(0, 7) - 0.05, cam: [[-0.2, 1.3, 0.95], [0.02, 1.28, 0.75], [0, 1.22, -0.75], [0, 1.22, -0.75], 66, 64], body: <Deal bare>
    {D([h([0, 0.22, -0.75], [[0, "shock"], [at(0, 8), "terror"]], hold(0.3, HEAD_Z - 0.05))])}<Pile p={[0, 0.06, -0.35]} n={5} m={4} k={1.2} /><Pop at={at(0, 8)} p={[0, 1.78, -0.5]} amt={0.6}><Sign p={[0, 0, 0]} w={0.74} h={0.21} text="-$4,000,000" bg={RED} fg={WHT} glow={0.8} sz={74} /></Pop></Deal> },
  // 2. сделка
  { t: S[1], cam: [[-0.4, 1.4, 2.3], [0.1, 1.35, 1.95], [0, 1.1, -0.8], [0, 1.12, -0.8], 74, 72], body: <Deal><Ped x={-0.42} c={GRN} tag={[[0, "???", WHT, INK]]} /><Ped x={0.42} c={RED} tag={[[0, "???", WHT, INK]]} />
    {[-0.42, 0.42].map((x) => <mesh key={x} position={[x, 0.65, -0.72]} castShadow><sphereGeometry args={[0.25, 24, 12, 0, 6.3, 0, 1.57]} /><meshStandardMaterial color="#c9ccd1" metalness={0.5} roughness={0.3} /></mesh>)}
    {D([h([-0.45, 0.06, -1.3], [[0, "grin"], [at(1, 2), "realize"]]), b([0.45, 0.06, -1.3], [[0, "smug"], [at(1, 2), "grin"]])])}</Deal> },
  { t: at(1, 3) - 0.08, cam: [[-0.2, 1.35, 0.75], [-0.5, 1.25, 0.45], [-0.42, 0.85, -0.8], [-0.42, 0.85, -0.8], 64, 62], body: <Deal sign={[[at(1, 6), "RIGHT NOW", GRN, WHT]]}><Ped x={-0.42} c={GRN} tag={[[0, "$1,000,000", YEL, RED]]} /><Ped x={0.42} c={RED} tag={[[0, "???", WHT, INK]]} /><Pop at={at(1, 3) - 0.05} p={[-0.42, 0.65, -0.72]} amt={0.4}><Case p={[0, 0, 0]} k={0.85} /></Pop><Sparkle p={[-0.42, 0.85, -0.6]} r={0.4} /></Deal> },
  { t: at(1, 8) - 0.1, cam: [[0.65, 1.2, 0.35], [0.4, 1.25, 0.55], [0.42, 0.84, -0.75], [0.42, 0.92, -0.75], 60, 64], body: <Deal sign={[[at(1, 12), "x2 EVERY DAY", "#4a3390", YEL]]}><Ped x={-0.42} c={GRN} tag={M1} /><Ped x={0.42} c={RED} tag={[[0, "1 PENNY", WHT, INK], [at(1, 12), "2¢", YEL, RED], [at(1, 14), "4¢", YEL, RED], [at(1, 16), "8¢", YEL, RED]]} />
    <Pop at={at(1, 9)} p={[0.42, 0.8, -0.72]} amt={0.5}><Penny p={[0, 0, 0]} r={0.14} spin={3} /></Pop>{[[at(1, 12), 0.2, 0], [at(1, 14), -0.2, 0], [at(1, 14) + 0.06, 0, 0.26], [at(1, 16), 0.22, 0.26], [at(1, 16) + 0.05, -0.22, 0.26], [at(1, 16) + 0.1, 0.11, 0.5], [at(1, 16) + 0.15, -0.11, 0.5]].map(([t, x, y], i) => <Pop key={i} at={t} p={[0.42 + x * 1.2, 0.8 + y, -0.74]} amt={0.5}><Penny p={[0, 0, 0]} r={0.11} spin={3} /></Pop>)}</Deal> },
  { t: at(1, 18) - 0.1, cam: [[0.45, 1.35, 2.0], [-0.1, 1.3, 2.1], [0.05, 1.05, -0.8], [-0.15, 1.05, -0.6], 74, 74], body: <Deal sign={[[at(1, 20), "SOLD!", RED, WHT]]}><Ped x={-0.42} c={GRN} tag={M1} /><Ped x={0.42} c={RED} tag={P1} /><Penny p={[0.42, 0.74, -0.6]} r={0.1} spin={2} />
    {D([h([0.5, 0.3, -1.2], [[0, "grin"], [at(1, 20), "realize"], [at(1, 22), "blank"]]), b([0, 0.06, 0], [[0, "smug"], [at(1, 20), "grin"], [at(1, 22), "laugh"]], { walk: W2, ...hold(0.3, 0.6) })])}
    <TimeSwitch t={at(1, 20)} a={<Case p={[-0.42, 0.65, -0.72]} k={0.85} />} b={<Carry walk={W2} off={[0, 0.5, 0.18]}><Case p={[0, 0, 0]} k={0.75} /></Carry>} /></Deal> },
  { t: at(1, 23) - 0.15, cam: [[-0.2, 1.3, 1.95], [0.04, 1.25, 1.75], [0.04, 1.05, -0.4], [0.04, 1.05, -0.4], 70, 70], body: <Deal sign={[[0, "BYE-BYE!", RED, WHT]]}>{D([b([-0.36, 0.06, -0.3], [[0, "laugh"], [at(1, 25), "holdlaugh"], [at(1, 25) + 0.4, "laugh"]], { ...hold(0.24, 0.6), talk: [[at(1, 23), at(1, 25) + 0.4]] }), h([0.4, 0.06, -0.45], [[0, "blank"], [at(1, 24), "stern"], [at(1, 25) + 0.3, "nervous"]], { handB: [[0, 0.32, 0.8], [99, 0.32, 0.8]] })])}<Case p={[-0.36, 0.5, -0.1]} k={0.62} /><Penny p={[0.72, 0.93, -0.4]} r={0.08} spin={2} /></Deal> },
  // 3. день 5, день 10, яхта, сэндвич
  { t: S[2], cam: [[0.45, 1.35, 1.95], [0.1, 1.32, 1.7], [0.02, 1.1, -0.8], [0.02, 1.12, -0.8], 74, 73], body: <Home cal={[[0, 1], [at(2, 0), 3], [at(2, 1), 5]]} day={[[at(2, 0), "DAY 5", YEL, INK]]} amt={[[at(2, 4), "16¢", WHT, RED]]} table>{D([h([-0.1, 0, -0.65], [[0, "grin"], [at(2, 1), "neutral"], [at(2, 4), "blank"], [at(2, 5) + 0.2, "stern"]])])}<PennyRow p={[0.02, 0.535, 0.02]} n={16} t={at(2, 2)} per={4} r={0.075} /></Home> },
  { t: at(2, 6) - 0.1, cam: [[-0.45, 1.45, 1.75], [-0.05, 1.45, 1.6], [0, 1.08, -0.8], [0, 1.1, -0.8], 74, 73], body: <Home cal={[[0, 5], [at(2, 6), 8], [at(2, 7), 10]]} day={[[0, "DAY 5", YEL, INK], [at(2, 7), "DAY 10", YEL, INK]]} amt={[[0, "16¢", WHT, RED], [at(2, 7), "...", WHT, INK], [at(2, 8), "$5.12", WHT, GRN]]} table>{D([h([-0.1, 0, -0.65], [[0, "stern"], [at(2, 7), "realize"], [at(2, 8), "grin"], [at(2, 8) + 0.9, "blank"]], { handF: pointKeys(at(2, 8), -0.4, 0.1, 1, "f") })])}
    <Pop at={at(2, 8)} p={[-0.2, 0.56, 0.05]} amt={0.5}><Stacks ps={[[0, 0.02, 0, 0.15]]} s={[0.36, 0.03, 0.17]} /></Pop><PennyRow p={[0.28, 0.535, 0.02]} n={12} t={at(2, 8) + 0.5} per={4} r={0.075} /></Home> },
  { t: at(2, 9) - 0.1, bg: SKY, cam: [[-0.9, 1.5, 2.4], [0.2, 1.4, 1.7], [0.1, 1.05, -2.3], [0.2, 1.1, -2.3], 70, 66], body: <Sea><Yacht>{D([b([0.6, 0.49, 0.12], [[0, "smug"], [at(2, 10), "proud"], [at(2, 12), "laugh"]], { handF: up(at(2, 10), 99, "f"), handB: up(at(2, 12), 99, "b") })])}</Yacht><Confetti t={at(2, 12) - 0.1} p={[0.4, 2.2, -1.8]} n={40} /></Sea> },
  { t: at(2, 13) - 0.08, bg: SKY, cam: [[0.5, 1.35, 2.7], [0.2, 1.28, 2.4], [0.12, 0.92, -0.2], [0.14, 0.95, -0.2], 70, 68], body: <Sea><group position={[-0.3, 0.5, -5]} scale={0.8}><Yacht /></group><Cart p={[0.5, 0.04, -0.2]} />{D([h([-0.35, 0.04, 0.1], [[0, "neutral"], [at(2, 14), "blank"], [at(2, 16), "nervous"], [at(2, 16) + 0.5, "stern"]], hold(0.15, 0.66))])}<Pop at={at(2, 16) - 0.1} p={[-0.35, 0.68, 0.22]} amt={0.5}><Sandwich p={[0, 0, 0]} k={1.15} /></Pop></Sea> },
  // 4. день 20
  { t: S[3], cam: [[-0.4, 1.4, 1.9], [0.0, 1.36, 1.6], [0, 1.08, -0.8], [0, 1.1, -0.8], 74, 73], body: <Home cal={[[0, 12], [at(3, 0), 16], [at(3, 1), 20]]} day={[[at(3, 0), "DAY 20", YEL, INK]]} amt={[[at(3, 2), "$5,200", WHT, GRN]]} table>{D([h([0, 0, -0.65], [[0, "neutral"], [at(3, 1), "realize"], [at(3, 2), "grin"], [at(3, 2) + 1.0, "neutral"]])])}<Pop at={at(3, 2)} p={[0, 0.535, 0]} amt={0.4}><Pile p={[0, 0, 0]} n={2} m={2} /></Pop></Home> },
  { t: at(3, 3) - 0.1, cam: [[0.3, 1.75, 0.1], [0.62, 1.72, -0.25], [0.62, 1.7, -1.93], [0.62, 1.68, -1.93], 58, 56], body: <Home cal={[[0, 12], [at(3, 3) + 0.15, 14], [at(3, 3) + 0.3, 16], [at(3, 4), 18], [at(3, 6), 20]]} /> },
  { t: at(3, 9) - 0.08, cam: [[0.25, 1.15, 1.2], [0.02, 1.12, 0.95], [0.04, 1.0, -0.35], [0.04, 1.0, -0.35], 68, 66], body: <Home cal={[[0, 20]]}>{D([h([0, 0, -0.35], [[0, "nervous"], [at(3, 12), "realize"], [at(3, 14), "terror"]], { talk: [[at(3, 9), at(3, 14) + 0.3]], handB: [[0, 0.36, 0.8], [99, 0.36, 0.8]], handF: shrug(at(3, 10), 99, "f") })])}<Penny p={[0.36, 0.95, -0.28]} r={0.1} spin={3} /><Pop at={at(3, 10)} p={[-0.34, 1.4, -0.4]} amt={0.5}><Sign p={[0, 0, 0]} w={0.22} h={0.26} text="?" bg={YEL} fg={RED} glow={0.6} sz={420} /></Pop></Home> },
  // 5. бумага: раз → кирпич → Луна
  { t: S[4], cam: [[-0.35, 1.35, 1.8], [0.1, 1.3, 1.5], [0, 1.02, -0.6], [0, 1.02, -0.6], 72, 70], body: <Home cal={[[0, 20]]} table>{D([h([0, 0.22, -0.7], [[0, "neutral"], [at(4, 2), "grin"], [at(4, 4), "proud"], [at(4, 6), "blank"]], { handF: [[0, -0.36, 0.5], [at(4, 4), -0.36, 0.5], [at(4, 5), -0.2, 0.5], [99, -0.2, 0.5]], handB: [[0, 0.36, 0.5], [at(4, 4), 0.36, 0.5], [at(4, 5), 0.2, 0.5], [99, 0.2, 0.5]] })])}<Fold t={at(4, 4)} /><Flip p={[0, 1.78, -0.6]} w={0.85} h={0.24} keys={[[at(4, 4), "1 FOLD", WHT, INK], [at(4, 6), "NOTHING", "#c9ccd1", INK]]} sz={90} /></Home> },
  { t: at(4, 7) - 0.1, cam: [[0.4, 1.2, 1.3], [0.0, 1.15, 1.15], [0, 0.98, -0.5], [0, 0.98, -0.5], 70, 68], body: <Home cal={[[0, 20]]} table>{D([h([0, 0, -0.55], [[0, "stern"], [at(4, 7) + 0.3, "holdlaugh"], [at(4, 10), "shock"]], { shake: [[at(4, 7), at(4, 10)]], ...hold(0.14, 0.82) })])}
    <Pop at={at(4, 7)} p={[0, 0.53, 0.02]} amt={0.3}><Box p={[0, 0.11, 0]} s={[0.4, 0.22, 0.26]} c="#fffdf2" />{Array.from({ length: 9 }, (_, i) => <Box key={i} p={[0, 0.02 + i * 0.023, 0.001]} s={[0.402, 0.006, 0.262]} c="#9fb0c8" line={false} />)}</Pop><Flip p={[0, 1.62, -0.4]} w={0.9} h={0.24} keys={[[at(4, 7), "7 FOLDS", WHT, INK], [at(4, 10), "BRICK!", YEL, RED]]} sz={92} /></Home> },
  { t: at(4, 11) - 0.1, bg: NIGHT, cam: SpaceCam, body: <Space t={at(4, 11) - 0.1} t1={at(4, 18) + 0.05} /> },
  // 6. столбики → деньги поднимаются
  { t: S[5], cam: [[-0.5, 1.5, 1.35], [0.05, 1.5, 1.2], [-0.05, 1.15, -1.0], [0, 1.15, -1.0], 72, 72], body: <Lab board={false} title={[[0, "DOUBLING", WHT, INK], [at(5, 3), "...NOTHING?", "#c9ccd1", INK]]}><ColTable /><Columns t0={S[5]} t1={S[5] + 2.6} /><group scale={1}>{D([h([-0.15, 0.2, -1.4], [[0, "grin"], [at(5, 1), "neutral"], [at(5, 2), "stern"], [at(5, 3), "blank"]])])}</group></Lab> },
  { t: at(5, 4) - 0.05, cam: [[0.1, 1.35, 1.6], [0, 1.5, 1.95], [0.15, 1.4, -1.0], [0.0, 1.5, -1.0], 72, 74], body: <Lab board={false} title={[[0, "WAIT...", WHT, INK], [at(5, 6) - 0.1, "EVERYTHING!", YEL, RED]]}><ColTable /><Columns t0={at(5, 4) - 5} t1={at(5, 6) - 0.1} /><Confetti t={at(5, 6)} p={[0.6, 2.2, -0.4]} n={40} w={0.9} />{D([h([-0.45, 0, -0.35], [[0, "blank"], [at(5, 5), "realize"], [at(5, 6), "shock"]], { handB: up(at(5, 6), 99, "b") })])}</Lab> },
  { t: at(5, 7) - 0.1, cam: [[-0.4, 1.4, 2.0], [0, 1.36, 1.75], [0, 1.05, -0.6], [0, 1.06, -0.6], 74, 72], body: <FloodRoom cal={[[0, 20], [at(5, 7), 23], [at(5, 8), 25]]} y={1.75} day={[[at(5, 7), "DAY 25", YEL, INK]]} amt={[[at(5, 9), "$167,000", WHT, GRN]]} /> },
  { t: at(5, 10) - 0.1, cam: [[0.4, 1.4, 1.85], [0.05, 1.4, 1.6], [0, 1.12, -0.6], [0, 1.15, -0.6], 74, 72], body: <FloodRoom cal={[[0, 25], [at(5, 10), 26], [at(5, 11), 28]]} y={1.85} day={[[0, "DAY 25", YEL, INK], [at(5, 11), "DAY 28", YEL, INK]]} amt={[[0, "$167,000", WHT, GRN], [at(5, 11), "...", WHT, INK], [at(5, 12), "$1.3M", GRN, YEL]]} /> },
  // 7. день 30
  { t: S[6], cam: [[-0.3, 1.5, 1.95], [0.1, 2.0, 1.75], [0, 1.45, -0.5], [0, 1.95, -0.5], 74, 74], body: <><FloodRoom cal={[[0, 28], [at(6, 1), 30]]} y={2.64} day={[[0, "DAY 28", YEL, INK], [at(6, 1), "DAY 30", YEL, INK]]} amt={[[0, "$1.3M", GRN, YEL], [at(6, 1), "...", WHT, INK], [at(6, 2), "$5.3M", RED, YEL]]} /><Confetti t={at(6, 3)} p={[0, 2.6, 0.5]} n={60} /></> },
  { t: at(6, 4) - 0.1, cam: [[-0.35, 1.4, 1.95], [0.1, 1.4, 1.75], [0, 0.98, -0.9], [0, 1.0, -0.9], 74, 72], body: <Lab board={false} title={[[0, "HALF AND HALF", WHT, INK], [at(6, 10), "ONE DAY!", YEL, RED]]}>
    {[-0.5, 0.5].map((x) => <Box key={x} p={[x, 0.2, -1.05]} s={[0.8, 0.4, 0.6]} c={x < 0 ? "#2f6fd6" : RED} />)}<Flip p={[-0.5, 0.22, -0.73]} w={0.68} h={0.2} keys={[[0, "DAYS 1-29", WHT, INK]]} sz={76} /><Flip p={[0.5, 0.22, -0.73]} w={0.68} h={0.2} keys={[[at(6, 5), "???", WHT, INK], [at(6, 11), "DAY 30", YEL, RED]]} sz={90} />
    <Brick p={[-0.5, 0.4, -1.1]} nx={2} ny={12} nz={3} /><Brick p={[0.5, 0.4, -1.1]} nx={2} ny={12} nz={3} grow={[at(6, 7), at(6, 8) + 0.35]} />{D([h([0, 0, -0.6], [[0, "neutral"], [at(6, 7), "realize"], [at(6, 8) + 0.3, "shock"], [at(6, 12), "laugh"]], { handB: pointKeys(at(6, 8), 0.8, 0.9, 1.0, "b") })])}</Lab> },
  // 8. прямая против кривой
  { t: S[7], cam: [[0.35, 2.0, 1.75], [-0.05, 2.0, 1.5], [0, 1.2, -1.6], [0, 1.2, -1.6], 72, 70], body: <Lab title={[[0, "YOUR BRAIN", WHT, INK]]}><Axes /><Curve f={(k) => k * 0.42} t0={at(7, 2)} t1={at(7, 5) + 0.2} c="#2f6fd6" />{D([h([-0.4, 0, -0.35], [[0, "smug"], [at(7, 2), "proud"], [at(7, 5), "grin"]], { handB: pointKeys(at(7, 3), 0.8, 0.9, 1.2, "b") })])}</Lab> },
  { t: at(7, 6) - 0.1, cam: [[-0.35, 2.0, 1.55], [0.06, 2.0, 1.75], [0, 1.22, -1.6], [0, 1.24, -1.6], 72, 72], body: <Lab title={[[0, "REALITY", WHT, INK], [at(7, 9), "EXPONENTIAL", YEL, RED], [at(7, 10), "GROWTH BIAS", YEL, RED]]}><Axes /><Curve f={(k) => k * 0.42} t0={-2} t1={-1} c="#2f6fd6" /><Curve f={(k) => 2 ** ((k - 1) * 9) * 1.15} t0={at(7, 6)} t1={at(7, 10)} c={RED} r={0.036} />
    {D([{ pos: [0.4, 0, -0.35], seed: 5, look: { body: "#f6f3ea", hair: "bowl", tie: "#2f6fd6", lanyard: true }, expr: [[0, "neutral"], [at(7, 7), "smug"], [at(7, 9), "grin"], [at(7, 11), "proud"]], talk: [[at(7, 6), at(7, 11) + 0.4]], handF: pointKeys(at(7, 9), -0.6, 1.0, 1.3, "f") }, h([-0.4, 0, -0.35], [[0, "grin"], [at(7, 8), "realize"], [at(7, 9) + 0.3, "shock"], [at(7, 11), "blank"]])])}</Lab> },
  // 9. стук: друг просит цент
  { t: S[8], cam: [[-0.35, 1.35, 1.9], [0.0, 1.32, 1.6], [0.1, 1.2, -1.5], [0.2, 1.2, -1.5], 74, 70], body: <Hall knock={at(8, 3) - 0.05}>{D([h([-0.4, 0, -0.75], [[0, "proud"], [at(8, 2), "neutral"], [at(8, 3), "realize"]])])}<Crown p={[-0.39, 1.22, -0.7]} /><Pow t={at(8, 3)} p={[0.25, 1.75, -1.5]} text="KNOCK" rz={0.12} /><Pow t={at(8, 3) + 0.22} p={[0.6, 1.5, -1.5]} text="KNOCK" rz={-0.1} /></Hall> },
  { t: at(8, 4) - 0.12, cam: [[0.35, 1.3, 1.5], [0.12, 1.25, 1.3], [0.18, 1.0, -1.2], [0.14, 1.0, -1.2], 70, 68], body: <Hall open>{D([b([0.42, 0, -1.35], [[0, "nervous"], [at(8, 5), "grin"], [at(8, 7), "nervous"]], { talk: [[at(8, 4), at(8, 9) + 0.4]], handF: [[0, ...REST_F], [at(8, 5), -0.3, 0.72], [99, -0.3, 0.72]] }), h([-0.28, 0, -0.85], [[0, "neutral"], [at(8, 5), "smug"], [at(8, 8) + 0.1, "holdlaugh"]])])}<Crown p={[-0.27, 1.22, -0.8]} /><Case p={[0.74, 0.02, -0.98]} k={0.6} empty ry={-0.35} /></Hall> },
  { t: at(8, 7) - 0.05, cam: [[0.1, 1.2, 1.4], [-0.0, 1.16, 1.25], [0.03, 1.02, -0.9], [0.03, 1.04, -0.9], 70, 68], body: <Hall open>{D([b([0.4, 0, -1.1], [[0, "nervous"], [at(8, 9), "realize"]], { talk: [[0, at(8, 9) + 0.4]], handF: [[0, -0.3, 0.72], [99, -0.3, 0.72]] }), h([-0.32, 0, -0.65], [[0, "smug"], [at(8, 9), "laugh"]], { handB: [[0, 0.2, 0.46], [at(8, 8), 0.2, 0.46], [at(8, 9), 0.3, 0.82], [99, 0.3, 0.82]] })])}<Crown p={[-0.31, 1.22, -0.6]} /><Pop at={at(8, 9) - 0.05} p={[0.0, 0.98, -0.55]} amt={0.6}><Penny p={[0, 0, 0]} r={0.12} spin={4} /></Pop></Hall> },
  // 10. подписка
  { t: at(9, 0) - 0.15, cam: [[0.35, 1.5, 2.15], [0, 1.45, 1.9], [0, 1.28, -0.5], [0, 1.28, -0.5], 74, 72], body: <Hall><Pile p={[0, 0, -0.95]} n={6} m={4} k={1.5} /><Confetti t={CLICK} p={[0, 2.2, 0]} n={60} w={1.2} loop />
    {D([h([-0.34, 0, 0], [[0, "grin"], [at(9, 0), "proud"], [at(9, 3), "laugh"], [at(9, 4), "grin"], [at(9, 7), "smug"], [at(9, 12), "laugh"]], { talk: [[at(9, 0), at(9, 3) + 0.3], [at(9, 4), at(9, 12) + 0.3]], handF: up(at(9, 0), at(9, 3) + 0.4, "f", 0.36, HEAD_Z + 0.3) }), b([0.38, 0, -0.1], [[0, "nervous"], [at(9, 1), "grin"], [at(9, 3), "proud"], [at(9, 9), "realize"], [at(9, 12), "laugh"]], { handB: up(at(9, 3), at(9, 7), "b", 0.34) })])}
    <Crown p={[-0.33, 1.22, 0.05]} /><group position={[0.95, 0, -0.7]}><Pop at={at(9, 0) - 0.05} p={[-0.95, 1.6, 0.7]} amt={0.4}><SubBtn /></Pop><Pop at={at(9, 2)} p={[-0.95, 1.94, 0.7]} amt={0.4}><LikeBtn /></Pop></group><group position={[0.6, -0.1, -0.7]}><Hearts /></group><Cursor t={CLICK} p={[0.42, 1.48, 0.1]} /></Hall> },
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
        <Scene3D t0={from / VFPS} cam={[[s.t, p0, l0, f0], [t1, p1, l1, f1]]} focus={[0, 1, -1]} light={s.light} bg={s.bg}>{s.body}</Scene3D>{s.over}
      </Sequence>);
    })}
    <Caption />
  </AbsoluteFill>
);
