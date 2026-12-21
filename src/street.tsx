// Яркая главная улица: магазины с маркизами, машины, телефонные будки, хот-доги, светофор; ночная версия; «настоящий» автобус.
import React, { useMemo } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { LineSegments2 } from "three/examples/jsm/lines/LineSegments2.js";
import { LineSegmentsGeometry } from "three/examples/jsm/lines/LineSegmentsGeometry.js";
import { Box, Sign, useSec, getLineMat } from "./kit";
import { Cyl, Ball, Tree, Mailbox, Hydrant, StreetLamp, Flowers, Cloud, Dog, Bike, Balloons, V3 } from "./sets";
import { Vehicle, Kind, Bunting } from "./town";

const INK = "#1d1f23", WHT = "#ffffff", RED = "#e8383d", YEL = "#ffd23f";

// скруглённый профиль, вытянутый по z, с обводкой
export const Round: React.FC<{ p: V3; s: V3; rad: number; c: string; rough?: number; e?: string; ei?: number; rot?: V3; line?: boolean }> = ({ p, s, rad, c, rough = 0.4, e, ei = 0, rot = [0, 0, 0], line = true }) => {
  const { size } = useThree();
  const [geo, edge] = useMemo(() => {
    const [w, h, d] = s, x = -w / 2, y = -h / 2, q = new THREE.Shape();
    q.moveTo(x + rad, y); q.lineTo(x + w - rad, y); q.quadraticCurveTo(x + w, y, x + w, y + rad); q.lineTo(x + w, y + h - rad); q.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
    q.lineTo(x + rad, y + h); q.quadraticCurveTo(x, y + h, x, y + h - rad); q.lineTo(x, y + rad); q.quadraticCurveTo(x, y, x + rad, y);
    const g = new THREE.ExtrudeGeometry(q, { depth: d, bevelEnabled: false, curveSegments: 6 }); g.translate(0, 0, -d / 2);
    const l = line ? new LineSegments2(new LineSegmentsGeometry().setPositions(new THREE.EdgesGeometry(g, 40).attributes.position.array as Float32Array), getLineMat(size.width, size.height)) : null;
    return [g, l];
  }, [s[0], s[1], s[2], rad]);
  return (<group position={p} rotation={rot}><mesh geometry={geo} castShadow receiveShadow><meshStandardMaterial color={c} roughness={rough} emissive={e ?? "#000"} emissiveIntensity={ei} /></mesh>{edge ? <primitive object={edge} /> : null}</group>);
};
const Glow: React.FC<{ p: V3; s: [number, number]; c: string; k?: number; rot?: V3 }> = ({ p, s, c, k = 1.2, rot = [0, 0, 0] }) => (
  <mesh position={p} rotation={rot}><planeGeometry args={s} /><meshBasicMaterial color={new THREE.Color(c).multiplyScalar(k)} toneMapped={false} /></mesh>);

// ===================================================================== АВТОБУС (перед = +x, двери на борту +z)
export const BUS_ROT = -0.6;
const DX = 1.62, HW = 0.78;
export const DOOR: V3 = [-0.15, 0, -1.35];             // точка двери на тротуаре
const cs = Math.cos(BUS_ROT), sn = Math.sin(BUS_ROT);
const BX = DOOR[0] - (DX * cs + HW * sn), BZ = DOOR[2] - (-DX * sn + HW * cs);
export const CityBus: React.FC<{ drive?: number; open?: boolean; text?: string }> = ({ drive = 0, open = true, text = "MIDNIGHT" }) => {
  const s = useSec(), roll = -drive / 0.36, y = Math.sin(s * 22) * 0.004;
  const wheel = (x: number, z: number) => (<group key={x + "" + z} position={[x, 0.36, z]}>
    <Cyl p={[0, 0, 0]} r={0.36} h={0.24} c="#22252c" rot={[Math.PI / 2, 0, 0]} /><Cyl p={[0, 0, 0.125]} r={0.21} h={0.02} c="#d5dae0" rot={[Math.PI / 2, 0, 0]} rough={0.3} /><Cyl p={[0, 0, 0.14]} r={0.07} h={0.02} c={RED} rot={[Math.PI / 2, 0, 0]} />
    <group rotation={[0, 0, roll]}>{[0, 1, 2, 3, 4].map((i) => <Cyl key={i} p={[Math.cos(i * 1.257) * 0.14, Math.sin(i * 1.257) * 0.14, 0.14]} r={0.022} h={0.02} c="#6a717c" rot={[Math.PI / 2, 0, 0]} />)}</group></group>);
  return (<group position={[BX + drive * cs, 0.04, BZ - drive * sn]} rotation={[0, BUS_ROT, 0]}><group position={[0, y, 0]}>
    {/* кузов: низ, полоса, окна, белая крыша */}
    <Round p={[0, 1.3, 0]} s={[5.4, 2.05, HW * 2]} rad={0.26} c="#ffb400" rough={0.3} />
    <Round p={[0, 2.31, 0]} s={[5.0, 0.16, HW * 1.86]} rad={0.07} c="#ffffff" /><Round p={[-1.2, 2.46, 0]} s={[1.3, 0.18, 0.9]} rad={0.07} c="#e2e6ea" />
    <Box p={[0, 0.76, HW + 0.004]} s={[5.38, 0.13, 0.012]} c={RED} line={false} /><Box p={[0, 0.63, HW + 0.004]} s={[5.38, 0.05, 0.012]} c={WHT} line={false} /><Box p={[0, 0.34, HW - 0.03]} s={[5.1, 0.16, 0.08]} c="#3a3f4a" line={false} />
    <Round p={[-0.75, 1.62, HW + 0.002]} s={[3.6, 0.78, 0.02]} rad={0.1} c="#262b38" />
    {[-2.2, -1.5, -0.8, -0.1, 0.6].map((x, i) => <group key={x}><Round p={[x + 0.02, 1.62, HW + 0.012]} s={[0.6, 0.66, 0.02]} rad={0.07} c="#ffe39a" e="#ffd468" ei={0.55} line={false} />
      <Box p={[x + 0.02, 1.8, HW + 0.026]} s={[0.6, 0.025, 0.01]} c="#262b38" line={false} />
      <Round p={[x + 0.02, 1.38, HW + 0.024]} s={[0.36, 0.2, 0.01]} rad={0.06} c={i % 2 ? "#2f6fd6" : "#c23a4a"} line={false} /></group>)}
    <Box p={[-0.75, 1.07, HW + 0.01]} s={[2.0, 0.24, 0.012]} c={WHT} line={false} /><Sign p={[-0.75, 1.07, HW + 0.02]} w={1.96} h={0.21} text="MIDNIGHT EXPRESS" bg={WHT} fg={RED} glow={0.4} sz={42} />
    {/* двери: две стеклянные створки */}
    <Box p={[DX, 1.22, HW + 0.002]} s={[0.94, 1.86, 0.03]} c="#262b38" /><Glow p={[DX, 1.2, HW + 0.02]} s={[0.8, 1.72]} c="#ffd98a" k={open ? 1.0 : 0.6} />
    {open ? [-1, 1].map((k) => <group key={k} position={[DX + k * 0.43, 1.2, HW + 0.12]} rotation={[0, k * 1.15, 0]}><Box p={[0, 0, 0]} s={[0.26, 1.7, 0.03]} c="#262b38" /><Box p={[0, 0.05, 0.018]} s={[0.18, 1.45, 0.01]} c="#bfe9ff" line={false} /></group>)
      : [-0.2, 0.2].map((x) => <group key={x}><Box p={[DX + x, 1.2, HW + 0.03]} s={[0.38, 1.7, 0.02]} c="#262b38" /><Box p={[DX + x, 1.25, HW + 0.045]} s={[0.28, 1.45, 0.01]} c="#bfe9ff" line={false} /></group>)}
    <Box p={[DX, 0.24, HW + 0.1]} s={[0.8, 0.08, 0.26]} c="#8a919c" /><Sign p={[DX, 2.2, HW + 0.02]} w={0.62} h={0.13} text="ENTER" bg="#1f9d55" fg={WHT} glow={0.7} sz={76} />
    {/* перед: лобовое стекло, табло, фары, бампер, номер, дворники */}
    <group position={[2.705, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
      <Box p={[0, 1.52, 0]} s={[1.38, 0.86, 0.02]} c="#262b38" /><Box p={[0, 1.52, 0.014]} s={[1.28, 0.76, 0.01]} c="#a9e0ff" e="#6fc3f2" ei={0.25} line={false} /><Box p={[0, 1.52, 0.022]} s={[0.035, 0.8, 0.01]} c="#262b38" line={false} />
      {[-0.42, 0.3].map((x) => <Box key={x} p={[x, 1.28, 0.03]} s={[0.5, 0.025, 0.012]} c={INK} rot={[0, 0, 0.35 + Math.sin(s * 3) * 0.25]} line={false} />)}
      {[-0.45, 0.15].map((x) => <Box key={x} p={[x, 1.62, 0.021]} s={[0.08, 0.5, 0.004]} c="#ffffff" rot={[0, 0, -0.5]} line={false} />)}
      <Box p={[0, 2.1, 0.0]} s={[1.28, 0.27, 0.05]} c={INK} /><Sign p={[0, 2.1, 0.03]} w={1.2} h={0.22} text={text} bg="#14161c" fg="#ffb52e" glow={1.2} sz={76} />
      {[-0.55, 0.55].map((x) => <group key={x} position={[x, 0.82, 0]}><Cyl p={[0, 0, 0.01]} r={0.15} h={0.04} c="#d5dae0" rot={[Math.PI / 2, 0, 0]} /><mesh position={[0, 0, 0.035]}><circleGeometry args={[0.115, 20]} /><meshBasicMaterial color={[1.7, 1.55, 1.0]} toneMapped={false} /></mesh><Box p={[0, -0.22, 0.01]} s={[0.2, 0.08, 0.02]} c="#ff8a1f" e="#ff8a1f" ei={0.5} line={false} /></group>)}
      <Box p={[0, 0.84, 0.01]} s={[0.66, 0.26, 0.02]} c="#3a3f4a" />{[0, 1, 2].map((i) => <Box key={i} p={[0, 0.76 + i * 0.08, 0.025]} s={[0.6, 0.025, 0.01]} c="#c9ccd1" line={false} />)}
      <Round p={[0, 0.42, 0.06]} s={[1.62, 0.24, 0.16]} rad={0.08} c="#4a505c" /><Sign p={[0, 0.42, 0.145]} w={0.42} h={0.16} text="B-13" bg={WHT} fg="#1f3f8a" glow={0.4} sz={110} />
      {[-1, 1].map((k) => <group key={k}><Box p={[k * 0.86, 1.86, 0.1]} s={[0.24, 0.035, 0.035]} c={INK} line={false} /><Round p={[k * 0.98, 1.64, 0.12]} s={[0.16, 0.36, 0.06]} rad={0.04} c="#3a3f4a" /></group>)}
    </group>
    {/* арки и колёса */}
    {[-1.75, 0.62].map((x) => <group key={x}><Cyl p={[x, 0.4, HW - 0.02]} r={0.46} h={0.06} c="#262b38" rot={[Math.PI / 2, 0, 0]} />{wheel(x, HW - 0.08)}</group>)}
    {[-0.55, 0.55].map((z) => <Box key={z} p={[-2.71, 0.9, z]} s={[0.02, 0.2, 0.16]} c={RED} e={RED} ei={0.8} line={false} />)}
  </group></group>);
};

// ===================================================================== телефонная будка и мелочи тротуара
export const PhoneBooth: React.FC<{ p: V3; rotY?: number; night?: boolean; c?: string }> = ({ p, rotY = 0, night, c = "#e0262e" }) => (<group position={p} rotation={[0, rotY, 0]}>
  <Box p={[0, 0.07, 0]} s={[0.86, 0.14, 0.86]} c="#7c1218" /><Box p={[0, 2.02, 0]} s={[0.86, 0.3, 0.86]} c={c} /><Box p={[0, 2.23, 0]} s={[0.74, 0.12, 0.74]} c={c} /><Ball p={[0, 2.28, 0]} r={0.2} c={c} s={[1.3, 0.5, 1.3]} />
  {[-1, 1].flatMap((x) => [-1, 1].map((z) => <Box key={x + "" + z} p={[x * 0.37, 1.0, z * 0.37]} s={[0.09, 1.76, 0.09]} c={c} />))}
  <Box p={[0, 1.0, -0.38]} s={[0.66, 1.74, 0.03]} c={night ? "#ffe9b0" : "#d8f3ff"} e={night ? "#ffd98a" : "#bfe9ff"} ei={night ? 0.7 : 0.25} line={false} />
  {[0.5, 0.92, 1.34].map((y) => <Box key={y} p={[0, y, 0.39]} s={[0.66, 0.035, 0.03]} c={c} line={false} />)}{[-0.12, 0.12].map((x) => <Box key={x} p={[x, 1.0, 0.39]} s={[0.03, 1.72, 0.03]} c={c} line={false} />)}
  {[-1, 1].map((k) => [0.5, 0.92, 1.34].map((y) => <Box key={k + "" + y} p={[k * 0.39, y, 0]} s={[0.03, 0.035, 0.66]} c={c} line={false} />))}
  <Box p={[0.02, 1.12, -0.28]} s={[0.3, 0.42, 0.14]} c="#2a2d33" /><Box p={[-0.07, 1.14, -0.19]} s={[0.07, 0.3, 0.06]} c={INK} />{[0, 1, 2].flatMap((i) => [0, 1, 2].map((j) => <Box key={i + "" + j} p={[0.05 + i * 0.04, 1.18 - j * 0.05, -0.205]} s={[0.025, 0.03, 0.01]} c={WHT} line={false} />))}
  <Box p={[0, 2.02, 0.435]} s={[0.76, 0.2, 0.01]} c={WHT} line={false} /><Sign p={[0, 2.02, 0.445]} w={0.74} h={0.18} text="TELEPHONE" bg={WHT} fg={INK} glow={night ? 0.9 : 0.4} sz={74} />
</group>);
export const HotDog: React.FC<{ p: V3 }> = ({ p }) => (<group position={p}>
  <Box p={[0, 0.5, 0]} s={[0.95, 0.5, 0.5]} c="#ff5b3a" /><Box p={[0, 0.78, 0]} s={[1.02, 0.06, 0.56]} c="#d5dae0" />{[-0.3, 0.3].map((x) => <Cyl key={x} p={[x, 0.17, 0.2]} r={0.17} h={0.05} c={INK} rot={[Math.PI / 2, 0, 0]} />)}
  <Sign p={[0, 0.5, 0.26]} w={0.86} h={0.26} text="HOT DOGS" bg={YEL} fg={RED} glow={0.4} sz={84} /><Cyl p={[0, 1.4, 0]} r={0.02} h={1.3} c="#d5dae0" />
  {Array.from({ length: 8 }, (_, i) => <mesh key={i} position={[0, 2.05, 0]}><coneGeometry args={[0.8, 0.34, 3, 1, true, (i * Math.PI) / 4, Math.PI / 4]} /><meshStandardMaterial color={i % 2 ? WHT : RED} side={THREE.DoubleSide} /></mesh>)}
  {[RED, YEL].map((c, i) => <Cyl key={c} p={[0.28 + i * 0.12, 0.9, 0.1]} r={0.04} h={0.18} c={c} />)}<Box p={[-0.2, 0.85, 0.05]} s={[0.34, 0.08, 0.12]} c="#e9b36a" /><Box p={[-0.2, 0.9, 0.05]} s={[0.4, 0.05, 0.06]} c="#b8402a" line={false} />
</group>);
export const Traffic: React.FC<{ p: V3 }> = ({ p }) => { const g = Math.floor(useSec() / 2.2) % 3; return (<group position={p}><Cyl p={[0, 1.1, 0]} r={0.035} h={2.2} c="#4a505c" /><Box p={[0, 2.35, 0]} s={[0.24, 0.66, 0.18]} c={INK} />
  {([[0.2, "#ff3b2f", 2], [0, "#ffc93f", 1], [-0.2, "#35d16b", 0]] as [number, string, number][]).map(([y, c, i]) => <mesh key={i} position={[0, 2.35 + y, 0.095]}><circleGeometry args={[0.075, 18]} /><meshBasicMaterial color={new THREE.Color(c).multiplyScalar(g === i ? 1.5 : 0.3)} toneMapped={false} /></mesh>)}</group>); };
const Bin: React.FC<{ p: V3 }> = ({ p }) => <group position={p}><Cyl p={[0, 0.28, 0]} r={0.17} h={0.56} c="#2fa86a" /><Cyl p={[0, 0.58, 0]} r={0.19} h={0.05} c="#1f7a4a" /></group>;
const News: React.FC<{ p: V3 }> = ({ p }) => <group position={p}><Box p={[0, 0.42, 0]} s={[0.42, 0.6, 0.34]} c="#2f6fd6" /><Sign p={[0, 0.5, 0.175]} w={0.34} h={0.3} text="NEWS" bg={WHT} fg={INK} glow={0.4} sz={150} /><Box p={[0, 0.06, 0]} s={[0.3, 0.12, 0.24]} c={INK} /></group>;

// ===================================================================== магазины
const SHOPS: [string, string, string, string, number, string[]][] = [
  ["BAKERY", "#ff9ec0", "#ff4d86", "#ffffff", 0.9, ["#e9b36a", "#c9803a", "#ffe0a0"]], ["PIZZA", "#ffe066", "#e8383d", "#ffffff", 1.5, ["#e8383d", "#ffb52e", "#7cc243"]], ["TOYS", "#7fd8ff", "#7a4bd6", "#ffd23f", 1.1, ["#ff5fa2", "#ffd23f", "#2fe0c8"]],
  ["BOOKS", "#9be28a", "#1f8a4c", "#ffffff", 1.7, ["#d64545", "#2f6fd6", "#f2c230"]], ["DINER", "#ffb46b", "#1fa5a0", "#ffffff", 1.0, ["#d64545", "#ffffff", "#ffd23f"]], ["FLOWERS", "#c9a6ff", "#ff5fa2", "#ffffff", 1.4, ["#ff5fa2", "#ffd23f", "#8e6bd6"]]];
const Shop: React.FC<{ x: number; i: number; night?: boolean }> = ({ x, i, night }) => { const [name, wall, aw, fg, up, goods] = SHOPS[((i % 6) + 6) % 6], h = 2.1 + up; const lit = night ? 0.75 : 0.05;
  const W = night ? "#" + new THREE.Color(wall).multiplyScalar(0.62).lerp(new THREE.Color("#4a55b0"), 0.3).getHexString() : wall;
  return (<group position={[x, 0, -5.9]}>
    <Box p={[0, h / 2, 0]} s={[2.14, h, 1]} c={W} /><Box p={[0, h + 0.07, 0.05]} s={[2.24, 0.16, 1.14]} c={WHT} />
    <Box p={[-0.35, 0.78, 0.51]} s={[1.18, 0.96, 0.03]} c={WHT} /><Box p={[-0.35, 0.78, 0.53]} s={[1.06, 0.84, 0.02]} c={night ? "#ffe39a" : "#c8efff"} e={night ? "#ffd468" : "#9fdcff"} ei={night ? lit : 0.2} line={false} />
    {[0, 1, 2, 3, 4].map((k) => <Ball key={k} p={[-0.75 + k * 0.2, 0.47 + (k % 2) * 0.06, 0.57]} r={0.09} c={goods[k % 3]} />)}
    <Box p={[0.68, 0.72, 0.51]} s={[0.5, 1.3, 0.04]} c={aw} /><Box p={[0.68, 0.95, 0.535]} s={[0.32, 0.6, 0.01]} c={night ? "#ffe39a" : "#c8efff"} e="#ffd468" ei={lit} line={false} />
    {Array.from({ length: 8 }, (_, k) => <Box key={k} p={[-0.91 + k * 0.26, 1.46, 0.72]} s={[0.26, 0.04, 0.5]} c={k % 2 ? WHT : aw} rot={[0.5, 0, 0]} line={false} />)}
    <Box p={[0, 1.85, 0.54]} s={[1.8, 0.4, 0.06]} c={INK} /><Sign p={[0, 1.85, 0.58]} w={1.72} h={0.33} text={name} bg={aw} fg={fg} glow={night ? 1.0 : 0.45} sz={76} />
    {up > 0.95 ? [-0.6, 0, 0.6].map((q, k) => <group key={q}><Box p={[q, 2.1 + up * 0.5, 0.51]} s={[0.4, 0.56, 0.03]} c={WHT} /><Box p={[q, 2.1 + up * 0.5, 0.53]} s={[0.31, 0.46, 0.01]} c={night ? ((k + i) % 3 ? "#ffe39a" : "#3a4580") : "#a8e2ff"} e="#ffd468" ei={night && (k + i) % 3 ? 0.7 : 0} line={false} /></group>) : null}
  </group>); };

// ===================================================================== улица: тротуар z>−1.4, дорога −4.4…−1.4, дальний тротуар, магазины
const Go: React.FC<{ kind: Kind; c?: string; v: number; off: number; dir: 1 | -1; night?: boolean }> = ({ kind, c, v, off, dir }) => { const s = useSec(), L = 17, q = (((s * v + off) % L) + L) % L - L / 2;
  return <group position={[q * dir, 0.02 + Math.abs(Math.sin(s * 9 + off)) * 0.012, dir > 0 ? -2.25 : -3.65]} rotation={[0, dir > 0 ? 0 : Math.PI, 0]} scale={1.42}><Vehicle kind={kind} c={c} v={v / 1.42} /></group>; };
export const MainStreet: React.FC<{ night?: boolean; sh?: number; x?: number; near?: "a" | "b" | "c" | "none"; cars?: boolean; children?: React.ReactNode }> = ({ night, sh = 0, x = 0, near = "a", cars = true, children }) => {
  const stars = useMemo(() => Array.from({ length: 45 }, (_, i) => [((i * 37) % 100) / 100 * 20 - 10, 4.6 + ((i * 53) % 100) / 100 * 6, -13] as V3), []);
  const C = night ? { g: "#2f5a45", r: "#3a4060", w: "#a39cc4", t: "#8a83ad" } : { g: "#6fd04a", r: "#5a6278", w: "#ffe3b3", t: "#e8c68e" };
  return (<>
    {night ? <><ambientLight intensity={0.95} color="#c3ceff" /><pointLight position={[-1.4, 2.4, 1.3]} intensity={3.4} decay={1.3} color="#ffd9a0" /><pointLight position={[1.6, 2.2, 1.7]} intensity={2.6} decay={1.4} color="#ff9ed0" /><pointLight position={[0, 2.2, -4.2]} intensity={6} decay={1.3} color="#ffcf80" />
      {stars.map((p, i) => <mesh key={i} position={p}><sphereGeometry args={[0.035 + (i % 3) * 0.015, 6, 5]} /><meshBasicMaterial color="#ffffff" /></mesh>)}
      <mesh position={[2.3, 10.2, -12]}><sphereGeometry args={[0.8, 24, 16]} /><meshBasicMaterial color={[1.4, 1.35, 1.1]} toneMapped={false} /></mesh></>
      : <><ambientLight intensity={0.75} /><hemisphereLight args={["#ffffff", "#ffe6c0", 0.5]} /><Cloud p={[-3.2, 6.6, -14]} k={1.1} /><Cloud p={[2.6, 7.8, -15]} /><Cloud p={[-0.6, 8.9, -15]} k={0.8} />
        <mesh position={[2.7, 6.6, -15]}><sphereGeometry args={[0.8, 24, 16]} /><meshBasicMaterial color={[1.7, 1.45, 0.5]} toneMapped={false} /></mesh></>}
    <Box p={[0, -0.06, -6]} s={[44, 0.1, 30]} c={C.g} line={false} /><Box p={[0, -0.01, -2.9]} s={[44, 0.05, 3.1]} c={C.r} line={false} />
    <Box p={[0, 0.0, 2.1]} s={[44, 0.1, 7]} c={C.w} line={false} /><Box p={[0, 0.02, -1.42]} s={[44, 0.13, 0.12]} c={night ? "#c8c2e0" : "#ffffff"} /><Box p={[0, 0.0, -5.0]} s={[44, 0.12, 1.2]} c={C.w} />
    {Array.from({ length: 13 }, (_, i) => <Box key={i} p={[-6 + i, 0.052, 2.1]} s={[0.025, 0.004, 7]} c={C.t} line={false} />)}{Array.from({ length: 6 }, (_, i) => <Box key={"h" + i} p={[0, 0.052, -0.6 + i]} s={[16, 0.004, 0.025]} c={C.t} line={false} />)}
    {Array.from({ length: 12 }, (_, i) => <Box key={"d" + i} p={[-6.6 + i * 1.2, 0.02, -2.95]} s={[0.62, 0.006, 0.08]} c={YEL} line={false} />)}
    <group position={[x, 0, 0]}>
      {[-3, -2, -1, 0, 1, 2, 3].map((k) => <Shop key={k} x={k * 2.2} i={k + 3 + sh} night={night} />)}
      <PhoneBooth p={[1.15, 0.05, -4.85]} night={night} /><Tree p={[-1.15, 0, -4.85]} h={1.0} /><Tree p={[3.4, 0, -4.85]} h={1.1} /><Tree p={[-3.6, 0, -4.85]} h={1.1} />
      <StreetLamp p={[2.2, 0, -4.6]} /><StreetLamp p={[-2.3, 0, -4.6]} />
    </group>
    <Bunting a={[-3.4, 3.35, -4.2]} b={[3.4, 3.35, -4.2]} n={22} sag={0.4} size={0.16} />
    {cars ? <><Go kind="taxi" v={2.6} off={3} dir={1} /><Go kind="car" c="#ff4d86" v={2.6} off={8.2} dir={1} /><Go kind="car" c="#22b8ff" v={2.6} off={13} dir={1} />
      <Go kind="van" v={2.2} off={1.5} dir={-1} /><Go kind="car" c="#35c46a" v={2.2} off={7} dir={-1} /><Go kind="bus" v={2.2} off={12.6} dir={-1} /></> : null}
    {near === "a" ? <><PhoneBooth p={[-1.75, 0.05, -0.95]} rotY={0.25} night={night} /><Traffic p={[1.75, 0.05, -1.1]} /><Mailbox p={[2.1, 0.05, -0.6]} /><Hydrant p={[-1.05, 0.05, -1.15]} /></>
      : near === "b" ? <><HotDog p={[1.75, 0.05, -0.85]} /><StreetLamp p={[-1.6, 0.05, -1.05]} /><Bin p={[-2.0, 0.05, -0.8]} /><News p={[-1.15, 0.05, -1.1]} /></>
      : near === "c" ? <><PhoneBooth p={[1.75, 0.05, -0.95]} rotY={-0.25} night={night} /><Balloons p={[-1.75, 0.9, -0.9]} cs={["#ff5fa2", "#ffd23f", "#22b8ff"]} /><group position={[-2.1, 0.05, -1.0]}><Flowers p={[0, 0, 0]} n={5} /></group><Bike p={[-1.2, 0.05, -1.05]} rotY={0.2} /></> : null}
    {children}</>);
};
