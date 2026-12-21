// РОЛИК «В этом городе у 13 человек синий нос» (загадка об общем знании). Ключи привязаны к словам голоса: at(абзац, слово).
// Голос и музыка сводятся в .github/workflows/render.yml — здесь только картинка и субтитры.
import React, { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, Sequence, interpolate, spring, staticFile, useCurrentFrame } from "remotion";
import { loadFont } from "@remotion/fonts";
import plan from "./plan.json";
import { FPS, VFPS, Scene3D, Room, Box, Sign, Plant, Doodle, Actor, Clock, Chair, Shelf, Bench, Lamp,
  pointKeys, bonkAt, useSec, HIP, HEAD_Z, REST_F, REST_B, LightPreset } from "./kit";
import { Cyl, Ball, Pop, Flip, up, D, Frame, Bubble, House, Tree, Bush, Flowers, Mailbox, Hydrant, StreetLamp, Cloud, Dog, Bike, Balloons, V3, K3, clamp } from "./sets";
import { Bunting, Confetti, Cursor, Vehicle } from "./town";
import { MainStreet, CityBus, PhoneBooth, HotDog, Traffic, DOOR } from "./street";
import { at, END } from "./timing";

const fontFamily = "Montserrat";
loadFont({ family: fontFamily, url: staticFile("fonts/montserrat-latin-900-normal.woff2"), weight: "900" });
const RED = "#d64545", YEL = "#ffd23f", INK = "#1d1f23", WHT = "#ffffff", GRN = "#3f8a4b", BLU = "#2f5fb8", ORG = "#e46b2b", NAVY = "#1f2f6b";
const BN = "#1e7bff", PN = "#f2b8a0";     // синий нос / обычный нос
const a = at;

// ===================================================================== площадь
const Fountain: React.FC<{ p: V3 }> = ({ p }) => { const s = useSec(); return (<group position={p}>
  <Cyl p={[0, 0.18, 0]} r={0.95} h={0.36} c="#c9c2b4" /><Cyl p={[0, 0.37, 0]} r={0.82} h={0.02} c="#6fc3f2" />
  <Cyl p={[0, 0.65, 0]} r={0.12} h={0.7} c="#b9b2a4" /><Cyl p={[0, 1.0, 0]} r={0.4} h={0.1} c="#c9c2b4" />
  {Array.from({ length: 14 }, (_, i) => { const q = (s * 0.9 + i / 14) % 1, an = i * 2.4; return <Ball key={i} p={[Math.cos(an) * q * 0.6, 1.1 + 1.5 * q - 2.1 * q * q, Math.sin(an) * q * 0.6]} r={0.04} c="#a9defc" />; })}
</group>); };
const Hall: React.FC = () => (<group position={[0, 0, -4.2]}>
  <Box p={[0, 1.9, 0]} s={[4.6, 3.8, 1.6]} c="#f6e3b0" /><Box p={[0, 3.9, 0]} s={[5.0, 0.25, 1.9]} c="#8a3b2c" />
  <Box p={[0, 4.6, 0]} s={[1.2, 1.3, 1.2]} c="#f6e3b0" /><mesh position={[0, 5.7, 0]} rotation={[0, Math.PI / 4, 0]}><coneGeometry args={[1.05, 1.0, 4]} /><meshStandardMaterial color="#8a3b2c" /></mesh>
  <Clock p={[0, 4.7, 0.62]} r={0.42} hh={12} mm={0} />
  {[-1.75, -0.75, 0.75, 1.75].map((x) => <Cyl key={x} p={[x, 1.7, 1.0]} r={0.13} h={3.4} c="#ffffff" />)}
  <Box p={[0, 1.1, 0.82]} s={[0.9, 2.2, 0.05]} c={BLU} />{[-1.25, 1.25].map((x) => <Box key={x} p={[x, 1.9, 0.82]} s={[0.6, 0.9, 0.04]} c="#cfe9ff" />)}
  <Box p={[0, 3.25, 1.18]} s={[3.0, 0.5, 0.06]} c={INK} /><Sign p={[0, 3.25, 1.22]} w={2.9} h={0.42} text="TOWN HALL" bg={BLU} fg={WHT} glow={0.4} sz={64} />
</group>);
const Square: React.FC<{ steps?: boolean; fountain?: boolean; children?: React.ReactNode }> = ({ steps, fountain = true, children }) => (<>
  <ambientLight intensity={0.55} />
  <Box p={[0, -0.05, -6]} s={[44, 0.1, 34]} c="#7cc243" line={false} r={0.9} />
  <Box p={[0, 0.0, -0.8]} s={[8.4, 0.04, 9]} c="#ffe3b3" line={false} />
  {Array.from({ length: 9 }, (_, i) => <Box key={"h" + i} p={[0, 0.022, -4.4 + i]} s={[8.4, 0.004, 0.03]} c="#cdbf9f" line={false} />)}
  {Array.from({ length: 9 }, (_, i) => <Box key={"v" + i} p={[-4 + i, 0.022, -0.8]} s={[0.03, 0.004, 9]} c="#cdbf9f" line={false} />)}
  <Hall />
  <House p={[-4.6, 0, -4.4]} c="#ffc9d9" roof="#6a3a5a" door={RED} /><House p={[4.6, 0, -4.4]} c="#a8d8ff" roof="#3a4a6a" door={YEL} />
  <House p={[-7.4, 0, -5.2]} c="#c9f2c9" roof="#2e7a3f" /><House p={[7.4, 0, -5.2]} c="#e6d4ff" roof="#4a3a7a" door={ORG} />
  <Tree p={[-3.1, 0, -2.6]} h={1.2} /><Tree p={[3.1, 0, -2.6]} h={1.3} /><Tree p={[-5.8, 0, -2.4]} h={1.4} /><Tree p={[5.8, 0, -2.2]} h={1.2} />
  {steps ? [0, 1, 2].map((i) => <Box key={i} p={[0, 0.16 + i * 0.16, -0.85 - i * 0.62]} s={[4.6, 0.32 * (i + 1) - 0.0, 0.62]} c={["#d9d1c0", "#cdc4b1", "#c1b7a3"][i]} />) : null}
  {fountain && !steps ? <Fountain p={[0.1, 0, -2.0]} /> : null}
  <StreetLamp p={[-2.3, 0, -1.6]} /><StreetLamp p={[2.3, 0, -1.6]} /><Bush p={[-2.7, 0, -1.2]} /><Bush p={[2.8, 0, -1.1]} />
  <group position={[-3.4, 0, -1.7]}><Flowers p={[0, 0, 0]} n={5} /></group><group position={[2.3, 0, -2.0]}><Flowers p={[0, 0, 0]} n={5} /></group>
  <PhoneBooth p={[-1.95, 0, -0.75]} rotY={0.3} /><PhoneBooth p={[1.95, 0, -0.75]} rotY={-0.3} /><group position={[-2.9, 0.02, 0.2]} rotation={[0, 0.5, 0]} scale={1.4}><Vehicle kind="taxi" v={0} /></group><group position={[2.9, 0.02, 0.2]} rotation={[0, Math.PI - 0.5, 0]} scale={1.4}><Vehicle kind="car" c="#ff4d86" v={0} /></group>
  <Mailbox p={[2.4, 0, -1.7]} /><Dog p={[1.5, 0, 0.1]} rotY={2.6} />
  <Bunting a={[-2.3, 2.45, -1.6]} b={[2.3, 2.45, -1.6]} n={18} sag={0.3} size={0.14} />
  <Cloud p={[-4, 7.2, -15]} k={1.2} /><Cloud p={[3.4, 7.8, -16]} /><Cloud p={[-0.5, 9.0, -16]} k={0.8} />
  {children}</>);
const RuleRow: React.FC<{ t: number; y: number; text: string; bg: string; x?: boolean }> = ({ t, y, text, bg }) => <Pop at={t} p={[0, y, 0.03]} amt={0.35}><Sign p={[0, 0, 0]} w={1.42} h={0.3} text={text} bg={bg} fg={WHT} glow={0.45} sz={50} /></Pop>;
const Rules: React.FC<{ p: V3 }> = ({ p }) => (<group position={p}>
  {[-0.72, 0.72].map((x) => <Box key={x} p={[x, 0.82, -0.05]} s={[0.09, 2.16, 0.09]} c="#7a4a2c" />)}
  <Box p={[0, 1.42, 0]} s={[1.65, 1.5, 0.05]} c="#c98a4b" /><Box p={[0, 2.24, 0]} s={[1.85, 0.12, 0.3]} c="#8a3b2c" />
  <Sign p={[0, 1.98, 0.03]} w={1.42} h={0.24} text="TOWN RULES" bg={INK} fg={YEL} glow={0.5} sz={56} />
  <RuleRow t={a(1, 6)} y={1.64} text="NO MIRRORS" bg={RED} /><RuleRow t={a(1, 10)} y={1.28} text="NO NOSE TALK" bg={ORG} /><RuleRow t={a(1, 22)} y={0.92} text="BLUE? BYE!" bg={BN} />
</group>);
// пустая рама вместо зеркала
const NoMirror: React.FC<{ p: V3 }> = ({ p }) => (<group position={p}>
  {[-0.36, 0.36].map((x) => <Box key={x} p={[x, 0.9, 0]} s={[0.09, 1.4, 0.07]} c="#c8a24a" r={0.4} />)}{[0.2, 1.6].map((y) => <Box key={y} p={[0, y, 0]} s={[0.81, 0.09, 0.07]} c="#c8a24a" r={0.4} />)}
  <Box p={[0, 0.08, 0]} s={[0.5, 0.16, 0.4]} c="#7a4a2c" />
  <Pop at={a(1, 7)} p={[0, 0.95, 0.05]} amt={0.6}>{[1, -1].map((r) => <Box key={r} p={[0, 0, 0]} s={[0.72, 0.09, 0.03]} rot={[0, 0, r * 0.9]} c={RED} e={RED} ei={0.35} />)}</Pop>
</group>);

// ===================================================================== кафе
const Cafe: React.FC<{ children?: React.ReactNode }> = ({ children }) => (<>
  <Room w={6} d={4.4} h={3} wall="#ffd9a8" floor="#b8784a" wain="#2f8f86" ceil="#fff6ea" sky="#cfeaff" />
  <ambientLight intensity={0.6} /><pointLight position={[0, 2.3, 0.6]} intensity={2.6} decay={1.3} color="#fff0d8" />
  <Box p={[0, 0.5, -1.75]} s={[2.6, 1.0, 0.45]} c="#8a3b2c" /><Box p={[0, 1.02, -1.75]} s={[2.7, 0.05, 0.55]} c="#e9d3a8" />
  <Box p={[0.85, 1.25, -1.8]} s={[0.45, 0.42, 0.32]} c="#9aa3ad" metal={0.5} r={0.3} />{[-0.8, -0.6, -0.4].map((x, i) => <Cyl key={x} p={[x, 1.11, -1.7]} r={0.06} h={0.13} c={[RED, YEL, BLU][i]} />)}
  <Box p={[0, 2.15, -2.18]} s={[1.9, 0.95, 0.04]} c={INK} /><Sign p={[0, 2.45, -2.15]} w={1.7} h={0.26} text="LOGIC CAFE" bg={INK} fg={YEL} glow={0.7} sz={64} />
  <Sign p={[0, 2.14, -2.15]} w={1.7} h={0.2} text="SOUP ....... $4" bg={INK} fg={WHT} glow={0.5} sz={44} /><Sign p={[0, 1.88, -2.15]} w={1.7} h={0.2} text="SPOONS ... $0" bg={INK} fg={WHT} glow={0.5} sz={44} />
  <Frame p={[-1.75, 2.0, -2.17]} w={0.8} h={0.5} bg={ORG} fg={WHT} text="SHHH!" sz={110} /><Frame p={[1.8, 2.05, -2.17]} w={0.75} h={0.5} bg={GRN} fg={WHT} text="1+1=2" sz={110} />
  <Plant p={[-2.5, 0, -1.7]} h={0.8} /><Shelf p={[2.5, 0, -1.9]} w={0.8} h={1.5} /><Lamp p={[-1.1, 2.96, 0]} /><Lamp p={[1.1, 2.96, 0]} />
  {[-1.35, 1.45].map((x, i) => <group key={x} position={[x, 0, -0.75]}><Cyl p={[0, 0.27, 0]} r={0.05} h={0.54} c={INK} /><Cyl p={[0, 0.55, 0]} r={0.42} h={0.05} c={WHT} /><Cyl p={[0.05, 0.6, 0.1]} r={0.12} h={0.07} c={i ? YEL : RED} /><Cyl p={[-0.2, 0.63, 0]} r={0.045} h={0.12} c={BLU} /></group>)}
  <Chair p={[-2.1, 0, -0.5]} rotY={1.2} c={RED} /><Chair p={[2.2, 0, -0.4]} rotY={-1.2} c={YEL} />
  {children}</>);
const SoupTable: React.FC<{ p: V3 }> = ({ p }) => { const s = useSec(); return (<group position={p}>
  <Cyl p={[0, 0.26, 0]} r={0.06} h={0.52} c={INK} /><Cyl p={[0, 0.54, 0]} r={0.58} h={0.05} c={WHT} /><Cyl p={[0, 0.572, 0]} r={0.5} h={0.01} c={RED} />
  <Cyl p={[0, 0.62, 0.05]} r={0.21} h={0.1} c="#f6f3ea" /><Cyl p={[0, 0.675, 0.05]} r={0.18} h={0.012} c={ORG} />
  {[0, 1, 2].map((i) => { const q = (s * 0.5 + i / 3) % 1; return <mesh key={i} position={[-0.08 + i * 0.08 + Math.sin(q * 6 + i) * 0.03, 0.72 + q * 0.3, 0.05]}><sphereGeometry args={[0.025 * (1 - q), 8, 6]} /><meshBasicMaterial color="#ffffff" transparent opacity={0.7} /></mesh>; })}
</group>); };
// вилка: ездит из супа ко рту, капли падают
const SCOOP = (t: number) => { const q = ((t * 0.9) % 1 + 1) % 1; return q < 0.45 ? q / 0.45 : q < 0.6 ? 1 : 1 - (q - 0.6) / 0.4; };
const Fork: React.FC<{ p: V3 }> = ({ p }) => { const k = SCOOP(useSec()); return (<group position={[p[0] + 0.42 - k * 0.15, 0.55 + k * 0.1, p[2]]} rotation={[0, 0, 0.9]} scale={1.15}>
  <Box p={[-0.03, 0, 0]} s={[0.035, 0.3, 0.02]} c="#c9ccd1" metal={0.3} r={0.3} /><Box p={[-0.03, 0.17, 0]} s={[0.13, 0.04, 0.02]} c="#c9ccd1" line={false} />
  {[-0.05, 0, 0.05].map((x) => <Box key={x} p={[x - 0.03, 0.24, 0]} s={[0.022, 0.12, 0.02]} c="#c9ccd1" line={false} />)}
</group>); };

// ===================================================================== ночная остановка
const Night: React.FC<{ keys: [number, string][]; drive?: (s: number) => number; open?: boolean; bus?: boolean; sz?: number; children?: React.ReactNode }> = ({ keys, drive, open = true, bus = true, sz = 96, children }) => {
  const s = useSec();
  return (<MainStreet night near="none" cars={false} sh={1}>
    {bus ? <CityBus drive={drive ? drive(s) : 0} open={open} /> : null}
    <group position={[-1.75, 0.05, -0.35]}><Cyl p={[0, 1.05, 0]} r={0.03} h={2.1} c="#c9ccd1" /><Cyl p={[0, 2.12, 0]} r={0.27} h={0.04} c={WHT} rot={[Math.PI / 2, 0, 0]} /><Sign p={[0, 2.12, 0.03]} w={0.4} h={0.2} text="BUS" bg={BLU} fg={WHT} glow={0.8} sz={170} /><Sign p={[0, 1.72, 0.03]} w={0.46} h={0.15} text="12:00 AM" bg={WHT} fg={INK} glow={0.6} sz={90} /></group>
    <PhoneBooth p={[2.25, 0.05, -1.0]} rotY={-0.35} night /><StreetLamp p={[-2.05, 0.05, -1.1]} /><mesh position={[-2.05, 2.5, -1.1]}><sphereGeometry args={[0.13, 14, 10]} /><meshBasicMaterial color={[1.7, 1.4, 0.8]} toneMapped={false} /></mesh>
    <Flip p={[0, 3.35, -1.2]} w={1.7} h={0.46} keys={keys.map(([t, n]) => [t, n, NAVY, YEL] as [number, string, string, string])} sz={sz} />
    {children}</MainStreet>);
};

// ===================================================================== герои
const PPL: Partial<Actor["look"]>[] = [
  { body: "#ff4b4b", hair: "bowl", hat: "beanie", hatC: "#2f6fd6", scarf: YEL },
  { body: "#2f9bff", hair: "spiky", glasses: "round", tie: RED, bag: "#a0522d" },
  { body: "#3fbf5a", hair: "slick", hat: "top", hatC: "#2a2d3a", stache: "#3a241a", bow: RED },
  { body: "#ff8a2b", hair: "spiky", hat: "phones", hatC: "#35d1c0", stripes: WHT },
  { body: "#9b6bff", hair: "long", hat: "flower", hatC: "#ff5fa2", earrings: YEL, blush: true, hairC: "#7a3b1e" },
  { body: "#c98a4b", hair: "slick", hat: "cowboy", hatC: "#a5673a", scarf: RED, buttons: true },
  { body: "#ff6fa8", hair: "long", hat: "bow", hatC: "#ff3b6b", blush: true, buttons: true, hairC: "#d9a03a" },
  { body: "#f4f6fa", hair: "bowl", hat: "chef", apron: "#ff5b3a", stache: "#1b1615" },
  { body: "#22b8a6", hair: "slick", glasses: "square", scarf: "#ff8a2b", beard: "#8a4a22", hairC: "#8a4a22" },
  { body: "#3a5bd6", hair: "long", hat: "beret", hatC: "#e8383d", stripes: WHT, blush: true },
  { body: "#ffcf3a", hair: "spiky", hat: "helmet", hatC: "#ff8a1f", bag: "#2f6fd6" },
  { body: "#7cc243", hair: "bowl", hat: "straw", hatC: "#f2d37a", apron: "#2f8f56" },
  { body: "#5a4bd0", hair: "long", hat: "grad", hatC: "#22253a", glasses: "round", tie: YEL } ];
const lookOf = (i: number, nose = BN) => ({ ...PPL[i % 13], nose, shoe: "sneaker", shoeC: [RED, BLU, GRN, ORG][i % 4] } as Actor["look"]);
const YOU = { body: YEL, hair: "bowl" as const, nose: "?", bag: "#e8383d", shoe: "sneaker" as const, shoeC: RED, hairC: "#6b3a1c", blush: true };
const TOUR = { body: "#ff7fb0", hair: "slick" as const, hat: "straw", hatC: "#f2d37a", stripes: YEL, nose: PN, camera: true, shoe: "sneaker" as const, shoeC: ORG, stache: "#8a4a22", hairC: "#8a4a22" };
const DRV = { body: "#2a4bb0", hair: "slick" as const, cap: "#2a4bb0", tie: RED, nose: PN, stache: "#5a5a62", buttons: true };
const ex = (...e: [number, string][]) => e;
const pathAt = (w: K3[], tt: number): [number, number] => {
  if (tt <= w[0][0]) return [w[0][1], w[0][2]];
  for (let i = 1; i < w.length; i++) if (tt <= w[i][0]) { const p = w[i - 1], q = w[i], k0 = (tt - p[0]) / Math.max(1e-6, q[0] - p[0]), k = k0 * k0 * (3 - 2 * k0); return [p[1] + (q[1] - p[1]) * k, p[2] + (q[2] - p[2]) * k]; }
  const l = w[w.length - 1]; return [l[1], l[2]];
};
// герой с чемоданом в руке
const Trav: React.FC<{ a: Actor; c?: string }> = ({ a: A, c = "#a0522d" }) => { const s = useSec(), [x, z] = A.walk ? pathAt(A.walk, s) : [A.pos[0], A.pos[2]];
  const hid = A.hidden?.some(([p, q]) => s >= p && s < q);
  return (<><Doodle a={A} />{hid ? null : <group position={[x + 0.27, A.pos[1], z + 0.04]}><Box p={[0, 0.2, 0]} s={[0.3, 0.34, 0.1]} c={c} /><Box p={[0, 0.41, 0]} s={[0.12, 0.05, 0.04]} c={INK} line={false} />{[-0.08, 0.08].map((k) => <Box key={k} p={[k, 0.2, 0.052]} s={[0.025, 0.34, 0.01]} c={YEL} line={false} />)}</group>}</>); };
const CASES = ["#a0522d", "#3a5a9a", "#8e1f2c", "#2f7a5a"];
// идёт к двери автобуса и заходит
const board = (t: number, x: number, z: number, d = 0.8): Pick<Actor, "walk" | "hidden"> => ({ walk: [[t, x, z], [t + d, DOOR[0], DOOR[2] + 0.3]], hidden: [[t + d + 0.02, 999]] });
const Q = (t: number, w: number, bg: string, fg: string, text: string, p: V3, until?: number, sz = 70) => <Pop at={t} until={until} p={p} amt={0.5}><Bubble p={[0, 0, 0]} text={text} w={w} h={0.24} sz={sz} bg={bg} fg={fg} /></Pop>;
const Big: React.FC<{ t: number; p: V3; text?: string }> = ({ t, p, text = "?" }) => <Pop at={t} p={p} amt={0.6}><Sign p={[0, 0, 0]} w={0.42} h={0.5} text={text} bg={YEL} fg={RED} glow={0.6} sz={420} /></Pop>;

// ---- 1. тринадцать на ступенях
const ROWS = [4, 5, 4].flatMap((n, r) => Array.from({ length: n }, (_, i) => ({ x: (i - (n - 1) / 2) * 0.7, r })));
const C1 = ROWS.map(({ x, r }, i): Actor => ({ pos: [x, [0.02, 0.36, 0.72][r], -0.1 - r * 0.62], seed: i + 1, look: lookOf(i),
  expr: ex([0, ["grin", "proud", "smug"][i % 3]], [a(0, 3) + i * 0.035, "grin"], [a(0, 7) + (i % 4) * 0.1, i % 2 ? "proud" : "laugh"]), handB: i % 4 === 1 ? up(0.1, a(0, 8), "b", 0.36) : undefined }));
const C1b = [4, 1, 10].map((k, i): Actor => ({ pos: [(i - 1) * 0.72, 0.05, i === 1 ? 0.2 : -0.1], seed: 5 + i, look: lookOf(k),
  expr: ex([0, "grin"], [a(0, 10) + i * 0.1, "realize"], [a(0, 12) + i * 0.1, "nervous"], [a(0, 14) + i * 0.08, i === 1 ? "blank" : "shock"]),
  handB: i === 0 ? pointKeys(a(0, 11), 0.9, 0.8, 1.2, "b") : undefined, handF: i === 2 ? pointKeys(a(0, 11) + 0.2, -0.9, 0.8, 1.2, "f") : undefined }));
// ---- 2. ты живёшь здесь
const Y2: Actor = { pos: [0, 0.05, 0.3], seed: 20, look: YOU, expr: ex([0, "grin"], [a(1, 2), "proud"]), walk: [[a(1, 0) - 0.2, -1.5, 0.3], [a(1, 1) + 0.3, 0, 0.3]], handB: up(a(1, 1) + 0.1, a(1, 3) + 0.3, "b", 0.4) };
const P2 = [[-1.0, 8, PN], [0.95, 5, BN]].map(([x, k, n], i): Actor => ({ pos: [x as number, 0.05, -0.45], seed: 21 + i, look: lookOf(k as number, n as string), expr: ex([0, "smug"], [a(1, 1), "grin"], [a(1, 3), "neutral"]), handB: i ? up(a(1, 2), a(1, 3) + 0.4, "b", 0.34) : undefined }));
const Y2b: Actor = { pos: [-0.25, 0, 0.4], seed: 20, look: YOU, expr: ex([0, "neutral"], [a(1, 7), "realize"], [a(1, 10), "nervous"], [a(1, 12), "holdlaugh"]), handB: pointKeys(a(1, 5), 0.8, 0.8, 0.8, "b") };
const Y2d: Actor = { pos: [0, 0.05, 0.35], seed: 20, look: YOU, expr: ex([0, "blank"], [a(1, 16), "realize"], [a(1, 20), "nervous"], [a(1, 22), "shock"]), lean: [[a(1, 13), 0, 0], [a(1, 16), -0.12, 0], [a(1, 19), 0.12, 0], [a(1, 22), 0, 0]],
  handF: up(a(1, 22), a(1, 23), "f", 0.36, HEAD_Z - 0.02), handB: up(a(1, 22), a(1, 23), "b", 0.36, HEAD_Z - 0.02) };
const Y2c: Actor = { pos: [0.75, 0.05, 0.5], seed: 20, look: { ...YOU, nose: BN }, expr: ex([0, "nervous"], [a(1, 26), "shock"], [a(1, 29), "blank"]), ...board(a(1, 27), 0.75, 0.5, 1.2) };
const DR: Actor = { pos: [-1.0, 0.05, -0.45], seed: 30, look: DRV, expr: ex([0, "blank"], [a(1, 26), "neutral"], [a(1, 29), "stern"]) };
// ---- 3. все видят, все молчат
const C3 = [[-1.05, -0.4, 9, BN], [-0.36, 0.1, 8, PN], [0.36, -0.3, 6, BN], [1.05, 0.05, 2, BN]].map(([x, z, k, n], i): Actor => ({ pos: [x as number, 0.05, z as number], seed: 40 + i, look: lookOf(k as number, n as string),
  expr: ex([0, "neutral"], [a(2, 1) + i * 0.12, "realize"], [a(2, 4), "nervous"]), handB: i === 0 ? pointKeys(a(2, 2), 0.9, 0.6, 0.6, "b") : undefined }));
const C3b = [[-0.75, 0.1, 0, BN], [0, 0.25, 11, PN], [0.75, 0.05, 5, BN]].map(([x, z, k, n], i): Actor => ({ pos: [x as number, 0.05, z as number], seed: 44 + i, look: lookOf(k as number, n as string),
  expr: ex([0, "nervous"], [a(2, 6) + i * 0.1, "holdlaugh"], [a(2, 7) + 0.15, ["blank", "smug", "holdlaugh"][i]]), handF: i === 1 ? up(a(2, 6), a(2, 8), "f", 0.1, HEAD_Z - 0.2) : undefined }));
const G3: Actor = { pos: [0, 0, -0.35], seed: 47, look: lookOf(12), expr: ex([0, "smug"], [a(2, 13), "proud"], [a(2, 17), "blank"], [a(2, 18), "grin"], [a(2, 21), "proud"]) };
const Soup: React.FC = () => { const k = SCOOP(useSec()); return <Doodle a={{ ...G3, handB: [[0, 0.56 - k * 0.15, 0.45 + k * 0.1]] }} />; };
const W3 = [-1.2, 1.2].map((x, i): Actor => ({ pos: [x, 0, -1.15], seed: 48 + i, look: lookOf(i ? 2 : 7, i ? BN : PN), expr: ex([0, "smug"], [a(2, 13), "proud"], [a(2, 18), "realize"], [a(2, 21), i ? "holdlaugh" : "stare"]) }));
// ---- 4. турист
const T4: Actor = { pos: [-0.2, 0.05, 0.45], seed: 50, look: TOUR, expr: ex([0, "grin"], [a(3, 3), "proud"], [a(3, 6), "realize"]), walk: [[a(3, 0), 0.7, -0.75], [a(3, 4), -0.3, 0.45]], handF: up(a(3, 3) + 0.2, a(3, 6), "f", 0.38) };
const T4b: Actor = { pos: [-0.55, 0.05, 0.4], seed: 50, look: TOUR, expr: ex([0, "realize"], [a(3, 8), "shock"], [a(3, 11), "laugh"], [a(3, 14), "grin"]), talk: [[a(3, 8), a(3, 14) + 0.4]], handB: pointKeys(a(3, 9), 0.9, 0.9, 1.7, "b") };
const C4 = [[0.35, -0.35, 3, BN], [0.95, 0.0, 6, BN], [-0.1, -0.85, 8, PN]].map(([x, z, k, n], i): Actor => ({ pos: [x as number, 0.05, z as number], seed: 51 + i, look: lookOf(k as number, n as string),
  expr: ex([0, "neutral"], [a(3, 9) + i * 0.08, "nervous"], [a(3, 13) + i * 0.08, "terror"]) }));
const C4b = [[-1.0, -0.3, 10, BN], [-0.34, 0.1, 11, PN], [0.36, -0.15, 9, BN], [1.0, 0.1, 5, BN]].map(([x, z, k, n], i): Actor => ({ pos: [x as number, 0.05, z as number], seed: 51 + i, look: lookOf(k as number, n as string),
  expr: ex([0, "shock"], [a(3, 15) + i * 0.07, "stare"], [a(3, 17) + i * 0.1, "blank"], [a(3, 19), i % 2 ? "smug" : "stern"], [a(3, 21), i === 1 ? "holdlaugh" : "smug"]) }));
// ---- 5. двенадцать пустых ночей и тринадцатая
const D5: Actor = { pos: [-0.95, 0.05, 0.25], seed: 30, look: DRV, expr: ex([0, "neutral"], [a(4, 1), "blank"], [a(4, 4), "sleep"], [a(4, 6), "blank"]), handB: [[0, ...REST_B], [a(4, 2), ...REST_B], [a(4, 3), 0.16, HEAD_Z - 0.16], [a(4, 5), 0.16, HEAD_Z - 0.16], [a(4, 6), ...REST_B]] };
const LINE = Array.from({ length: 13 }, (_, i) => (i < 6 ? { x: (i - 2.5) * 0.52 - 0.1, z: 0.05 } : { x: (i - 9) * 0.46, z: 0.75 }));
const ORDER = [2, 3, 1, 4, 0, 5, 9, 8, 10, 7, 11, 6, 12];
const queue = (t: number, gap: number, seed: number): Actor[] => LINE.map(({ x, z }, i) => ({ pos: [x, 0.05, z] as V3, seed: seed + i, look: lookOf(i), lo: true,
  expr: ex([0, i % 3 ? "stern" : "blank"], [t + i * 0.06, i % 2 ? "blank" : "stern"], [t + 1.6 + i * 0.05, "stern"]), ...board(t + ORDER.indexOf(i) * gap, x, z, 0.7) }));
const C5 = queue(a(4, 11), 0.14, 60);
const D5b: Actor = { pos: [0, 0.05, 0.3], seed: 30, look: DRV, expr: ex([0, "shock"], [a(4, 17), "realize"], [a(4, 19), "nervous"]), handF: up(a(4, 16), a(5, 0), "f", 0.4, HEAD_Z + 0.02), handB: up(a(4, 17), a(5, 0), "b", 0.4, HEAD_Z + 0.02), tiltK: [[a(4, 16), 0, 0], [a(4, 18), 0.16, 0], [a(4, 19) + 0.2, -0.12, 0]] };
// ---- 6. один синий нос
const O6: Actor = { pos: [0, 0.05, 0.3], seed: 80, look: lookOf(1), expr: ex([0, "grin"], [a(5, 3), "proud"], [a(5, 6), "neutral"], [a(5, 9), "nervous"]),
  lean: [[a(5, 6), 0, 0], [a(5, 7), -0.16, 0], [a(5, 8), 0.16, 0], [a(5, 9) + 0.2, 0, 0]] };
const C6 = [[-1.0, -0.3, 7], [1.0, -0.3, 4], [-0.52, -0.95, 0], [0.55, -0.95, 10]].map(([x, z, k], i): Actor => ({ pos: [x, 0.05, z], seed: 81 + i, look: lookOf(k, PN), expr: ex([0, "smug"], [a(5, 5) + i * 0.1, "nervous"], [a(5, 9), "blank"]) }));
const O6c: Actor = { pos: [0, 0.05, 0.4], seed: 80, look: lookOf(1), expr: ex([0, "nervous"], [a(5, 12), "realize"], [a(5, 15), "terror"]), handF: [[a(5, 15) - 0.2, ...REST_F], [a(5, 15), -0.36, HEAD_Z - 0.02], [999, -0.36, HEAD_Z - 0.02]], handB: [[a(5, 15) - 0.2, ...REST_B], [a(5, 15), 0.36, HEAD_Z - 0.02], [999, 0.36, HEAD_Z - 0.02]] };
const O6b: Actor = { pos: [0.6, 0.05, 0.6], seed: 80, look: lookOf(1), expr: ex([0, "nervous"], [a(5, 18), "blank"]), ...board(a(5, 17), 0.6, 0.6, 1.3) };
// ---- 7. двое: ночь 1, утро, ночь 2
const PAIR = [3, 6];
const T7 = [-1, 1].map((k, i): Actor => ({ pos: [k * 0.58, 0.05, 0.45], seed: 90 + i, look: lookOf(PAIR[i]), expr: ex([0, "smug"], [a(6, 4) + i * 0.2, "grin"], [a(6, 7), "smug"], [a(6, 11), i ? "proud" : "smug"]),
  handB: i ? undefined : pointKeys(a(6, 9), 0.9, 0.7, 0.9, "b"), handF: i ? pointKeys(a(6, 9) + 0.15, -0.9, 0.7, 0.9, "f") : undefined }));
const T7b = [-1, 1].map((k, i): Actor => ({ pos: [k * 0.55, 0.05, 0.4], seed: 90 + i, look: lookOf(PAIR[i]), walk: [[a(6, 12) - 0.2, k * 1.5, 0.4], [a(6, 12) + 0.35, k * 0.55, 0.4]],
  expr: ex([0, "grin"], [a(6, 13) + i * 0.12, "shock"], [a(6, 15), "realize"], [a(6, 18) + i * 0.08, "terror"]) }));
const T7c = [-1, 1].map((k, i): Actor => ({ pos: [k * 0.58, 0.05, 0.5], seed: 90 + i, look: lookOf(PAIR[i]), expr: ex([0, "stern"], [a(6, 22), "nervous"], [a(6, 23), "stern"]), ...board(a(6, 21) + i * 0.3, k * 0.58, 0.5, 1.0) }));
// ---- 8. трое, потом тринадцать
const T8 = [-0.72, 0, 0.72].map((x, i): Actor => ({ pos: [x, 0.05, 0.4], seed: 95 + i, look: lookOf([10, 2, 9][i]), expr: ex([0, "stern"], [a(7, 2) + i * 0.1, "nervous"], [a(7, 5), "stern"]), ...board(a(7, 3) + i * 0.28, x, 0.4, 0.85) }));
const C8 = queue(a(7, 8) - 0.1, 0.09, 60);
// ---- 9. турист один на улице
const T9: Actor = { pos: [0, 0.05, 0.3], seed: 50, look: TOUR, expr: ex([0, "grin"], [a(8, 2), "proud"], [a(8, 5), "grin"]), handF: up(a(8, 0) + 0.2, a(8, 4), "f", 0.38), handB: up(a(8, 0) + 0.3, a(8, 4), "b", 0.38) };
const T9b: Actor = { pos: [0, 0.05, 0.1], seed: 50, look: TOUR, expr: ex([0, "neutral"], [a(8, 9), "nervous"], [a(8, 12), "shock"], [a(8, 12) + 0.7, "stare"]), lean: [[a(8, 6), 0, 0], [a(8, 8), -0.18, 0], [a(8, 10), 0.18, 0], [a(8, 12), 0, 0]] };
// ---- 10. подпишись и ставь лайк
const CLICK = a(9, 0) + 0.45, LIKE = a(9, 3);
const C10 = [[-1.05, -0.3, 4], [-0.55, 0.15, 1], [0.55, 0.15, 6], [1.05, -0.3, 2], [0, -0.55, 12]].map(([x, z, k], i): Actor => ({ pos: [x, 0.05, z], seed: 100 + i, look: lookOf(k),
  expr: ex([0, "grin"], [a(9, 0) + i * 0.08, "proud"], [a(9, 3) + i * 0.07, "laugh"], [a(9, 6), "grin"], [a(9, 9) + i * 0.1, "proud"], [a(9, 12), "laugh"]), talk: i === 1 || i === 2 ? [[a(9, 0), a(9, 12) + 0.4]] : undefined,
  handF: i % 2 ? up(a(9, 2), a(9, 5), "f", 0.36) : undefined, handB: i % 2 ? undefined : up(a(9, 1), a(9, 6), "b", 0.36) }));

const SubBtn: React.FC<{ t: number }> = ({ t }) => { const s = useSec(), on = s >= t; return <group scale={on ? bonkAt(s, t, 0.2) : 1}><Box p={[0, 0, -0.02]} s={[1.14, 0.28, 0.03]} c={WHT} /><Sign p={[0, 0, 0]} w={1.08} h={0.23} text={on ? "SUBSCRIBED ✓" : "SUBSCRIBE"} bg={on ? "#5a606b" : "#e62e2e"} fg={WHT} glow={0.9} sz={on ? 60 : 72} /></group>; };
const LikeBtn: React.FC<{ t: number }> = ({ t }) => { const s = useSec(), b = s >= t ? bonkAt(s, t, 0.4) : 1; return <group scale={b}><Box p={[0, 0, -0.02]} s={[0.66, 0.28, 0.03]} c={WHT} /><Sign p={[0, 0, 0]} w={0.6} h={0.23} text="♥ LIKE" bg={s >= t ? "#ff3b6b" : "#9aa3ad"} fg={WHT} glow={0.9} sz={118} /></group>; };
const Hearts: React.FC<{ t: number }> = ({ t }) => { const s = useSec() - t; if (s < 0) return null; return <>{Array.from({ length: 9 }, (_, i) => { const q = s * 0.7 - i * 0.16; if (q < 0 || q > 1.1) return null; return <group key={i} position={[Math.sin(i * 2.4 + q * 5) * 0.14, q * 0.75, 0]} scale={0.6 + (i % 3) * 0.25}>{[-1, 1].map((k) => <mesh key={k} position={[k * 0.028, 0.02, 0]}><sphereGeometry args={[0.04, 12, 10]} /><meshBasicMaterial color="#ff3b6b" /></mesh>)}<mesh position={[0, -0.022, 0]} rotation={[0, 0, Math.PI]}><coneGeometry args={[0.062, 0.09, 12]} /><meshBasicMaterial color="#ff3b6b" /></mesh></group>; })}</>; };

// такси привозит туриста; газета и перекати-поле на пустой улице
const Cab: React.FC = () => { const s = useSec(), k = Math.max(0, s - a(3, 4)); return <group position={[0.75 + k * k * 2.2, 0.03, -1.95]} scale={1.5}><Vehicle kind="taxi" v={k * 3} /></group>; };
const Tumble: React.FC = () => { const s = useSec() - a(8, 6), x = -2.4 + s * 1.05; return <group position={[x, 0.24 + Math.abs(Math.sin(s * 4)) * 0.22, 0.75]} rotation={[0, 0, -s * 5]}>{[0, 1, 2, 3, 4].map((i) => <mesh key={i} rotation={[i * 0.9, i * 1.3, i]}><torusGeometry args={[0.17, 0.014, 6, 18]} /><meshStandardMaterial color="#b98a4a" /></mesh>)}</group>; };

// ===================================================================== шоты
const start = (p: number) => Math.max(0, at(p, 0) - 0.1);
type Shot = { t: number; bg?: string; light?: LightPreset; cam: [V3, V3, V3, V3, number, number]; body: React.ReactNode };
const SKY = "#6fc8ff", DARK = "#1a1f5c";
const SHOTS: Shot[] = [
  // 1. хук: камера спускается к тринадцати на ступенях
  { t: 0, bg: SKY, cam: [[-0.9, 2.5, 4.7], [0.2, 1.7, 3.7], [0, 1.4, -0.8], [0, 1.3, -0.8], 74, 72], body: <Square steps>{D(C1)}
    <Pop at={a(0, 3)} p={[0, 2.62, -0.9]} amt={0.5}><Bubble p={[0, 0, 0]} text="13" w={0.75} h={0.42} sz={260} bg={BN} fg={WHT} /></Pop></Square> },
  { t: a(0, 9) - 0.1, bg: SKY, cam: [[0.4, 1.38, 3.1], [-0.1, 1.36, 2.8], [0, 1.12, -0.1], [0, 1.12, -0.1], 68, 68], body: <MainStreet near="a" sh={2}>{D(C1b)}
    {Q(a(0, 12), 0.95, WHT, BN, "NO IDEA", [0, 1.98, 0.1], undefined, 90)}</MainStreet> },
  // 2. ты здесь живёшь
  { t: start(1), bg: SKY, cam: [[1.0, 1.75, 3.7], [-0.2, 1.55, 3.2], [0, 1.2, -0.6], [0, 1.2, -0.6], 72, 70], body: <MainStreet near="c">{D([...P2, Y2])}
    {Q(a(1, 1), 0.6, YEL, INK, "YOU", [0, 1.98, 0.3], undefined, 130)}</MainStreet> },
  { t: a(1, 4) - 0.1, bg: SKY, cam: [[-0.3, 1.45, 3.5], [0.1, 1.43, 3.2], [0.0, 1.25, -0.5], [0.05, 1.25, -0.5], 70, 70], body: <Square fountain={false}><Rules p={[0.5, 0.25, -0.7]} /><NoMirror p={[-0.95, 0, -0.6]} />{D([Y2b])}</Square> },
  { t: a(1, 13) - 0.1, bg: SKY, cam: [[-0.45, 1.35, 2.35], [0.2, 1.32, 2.0], [0, 1.2, 0], [0, 1.2, 0], 68, 66], body: <MainStreet near="b" sh={4}>{D([Y2d])}
    {Q(a(1, 16), 0.72, WHT, INK, "MY NOSE...", [0, 1.75, 0.3], a(1, 22) - 0.05, 72)}{Q(a(1, 22), 0.66, BN, WHT, "BLUE?!", [0, 1.75, 0.3], undefined, 110)}</MainStreet> },
  { t: a(1, 23) - 0.1, bg: DARK, light: "night", cam: [[1.0, 1.6, 4.1], [0.3, 1.55, 3.7], [0.1, 1.55, -1.0], [0.1, 1.5, -1.0], 72, 72], body: <Night keys={[[0, "MIDNIGHT"], [a(1, 30), "GOODBYE!"]]}>{D([DR])}<Trav a={Y2c} /></Night> },
  // 3. все видят, все молчат, все гении
  { t: start(2), bg: SKY, cam: [[-0.7, 1.6, 3.7], [0.4, 1.5, 3.4], [0, 1.15, -0.5], [0.05, 1.15, -0.5], 70, 70], body: <MainStreet near="a" sh={1}>{D(C3)}</MainStreet> },
  { t: a(2, 5) - 0.1, bg: SKY, cam: [[0.5, 1.38, 3.2], [0.1, 1.36, 2.9], [0, 1.12, -0.1], [0, 1.12, -0.1], 68, 68], body: <MainStreet near="b" sh={3}>{D(C3b)}
    {Q(a(2, 7), 0.7, INK, YEL, "SHHH!", [0, 1.98, 0.2], undefined, 120)}</MainStreet> },
  { t: a(2, 8) - 0.1, cam: [[0.35, 1.45, 2.4], [0.0, 1.35, 1.95], [0, 1.15, -0.6], [0, 1.1, -0.6], 72, 68], body: <Cafe>{D(W3)}<Soup /><SoupTable p={[0, 0, 0.12]} /><Fork p={[0, 0, 0.1]} />
    {Q(a(2, 12), 0.95, BLU, WHT, "IQ 200", [0, 1.95, -0.3], a(2, 17), 110)}</Cafe> },
  // 4. турист приезжает на такси
  { t: start(3), bg: SKY, cam: [[-0.6, 1.7, 3.9], [0.1, 1.55, 3.3], [0.1, 1.15, -0.8], [0, 1.15, -0.6], 72, 70], body: <MainStreet near="none" sh={5} cars={false}><Cab /><PhoneBooth p={[-1.6, 0.05, -0.9]} rotY={0.25} /><Trav a={T4} c={BLU} /></MainStreet> },
  { t: a(3, 6) - 0.1, bg: SKY, cam: [[-0.3, 1.42, 3.5], [0.1, 1.4, 3.15], [0.1, 1.2, -0.1], [0.1, 1.2, -0.1], 70, 68], body: <MainStreet near="c" sh={5}>{D(C4)}<Trav a={T4b} c={BLU} />
    {Q(a(3, 11), 1.15, WHT, BN, "BLUE NOSE!", [0.05, 2.0, 0.3], undefined, 76)}</MainStreet> },
  { t: a(3, 15) - 0.1, bg: SKY, cam: [[0.5, 1.55, 3.5], [-0.1, 1.48, 3.15], [0, 1.15, -0.3], [0, 1.15, -0.3], 70, 70], body: <MainStreet near="b" sh={2}>{D(C4b)}
    {Q(a(3, 20), 0.95, INK, YEL, "WE KNOW.", [0.02, 2.1, 0.0], undefined, 84)}</MainStreet> },
  // 5. двенадцать пустых ночей, тринадцатая, «как они узнали?»
  { t: start(4), bg: DARK, light: "night", cam: [[-0.7, 1.7, 4.1], [0.3, 1.6, 3.8], [0.1, 1.6, -1.0], [0.1, 1.6, -1.0], 72, 72], body: <Night keys={Array.from({ length: 12 }, (_, i) => [i === 0 ? 0 : a(4, 0) + (i * (a(4, 6) - a(4, 0))) / 11.5, `NIGHT ${i + 1}`] as [number, string])}
      drive={(s) => { const k = Math.max(0, s - a(4, 5) + 0.2); return k * k * 3.0; }}>{D([D5])}</Night> },
  { t: a(4, 7) - 0.1, bg: DARK, light: "night", cam: [[0.9, 2.5, 5.4], [0.1, 2.1, 4.8], [0, 1.45, -0.7], [0, 1.45, -0.7], 72, 72], body: <Night keys={[[0, "NIGHT 13"]]}>{C5.map((c, i) => <Trav key={i} a={c} c={CASES[i % 4]} />)}</Night> },
  { t: a(4, 16) - 0.1, bg: DARK, light: "night", cam: [[0.3, 1.35, 2.7], [0.0, 1.33, 2.4], [0, 1.25, 0], [0, 1.25, 0], 70, 68], body: <Night keys={[[0, "NIGHT 13"]]} open={false}>{D([D5b])}
    <Big t={a(4, 16)} p={[-0.62, 1.75, 0]} /><Big t={a(4, 18)} p={[0.62, 1.75, 0]} /><Big t={a(4, 19)} p={[0, 2.12, 0.1]} /></Night> },
  // 6. один
  { t: start(5), bg: SKY, cam: [[-0.5, 1.6, 3.4], [0.15, 1.5, 3.0], [0, 1.15, -0.3], [0, 1.15, -0.3], 70, 68], body: <MainStreet near="c" sh={1}>{D([...C6, O6])}
    {Q(a(5, 3), 1.05, BN, WHT, "1 BLUE NOSE", [0, 2.05, 0.1], a(5, 6), 66)}{Q(a(5, 8), 1.05, WHT, INK, "NO OTHERS?", [0, 2.05, 0.1], undefined, 70)}</MainStreet> },
  { t: a(5, 10) - 0.1, bg: SKY, cam: [[0.25, 1.3, 2.2], [0.0, 1.28, 1.8], [0, 1.18, 0.1], [0, 1.15, 0.1], 68, 64], body: <MainStreet near="a" sh={3}>{D([O6c])}
    {Q(a(5, 15), 0.85, RED, WHT, "IT'S ME!", [0, 1.78, 0.35], undefined, 90)}</MainStreet> },
  { t: a(5, 16) - 0.1, bg: DARK, light: "night", cam: [[-0.6, 1.6, 4.0], [0.2, 1.55, 3.7], [0.1, 1.55, -1.0], [0.1, 1.55, -1.0], 72, 72], body: <Night keys={[[0, "NIGHT 1"]]}>{D([{ ...DR, expr: ex([0, "neutral"], [a(5, 19), "proud"]) }])}<Trav a={O6b} /></Night> },
  // 7. двое
  { t: start(6), bg: DARK, light: "night", cam: [[-0.35, 1.5, 3.6], [0.15, 1.47, 3.3], [0, 1.5, -0.7], [0, 1.45, -0.7], 72, 72], body: <Night keys={[[0, "NIGHT 1"]]}>{T7.map((c, i) => <Trav key={i} a={c} c={CASES[i]} />)}
    {Q(a(6, 9), 0.86, WHT, BN, "HE'LL GO", [-0.5, 1.85, 0.4], undefined, 80)}{Q(a(6, 11), 0.86, WHT, BN, "SHE'LL GO", [0.5, 2.15, 0.4], undefined, 72)}</Night> },
  { t: a(6, 12) - 0.1, bg: SKY, cam: [[0.4, 1.4, 3.0], [0.0, 1.35, 2.6], [0, 1.18, 0], [0, 1.18, 0], 70, 68], body: <MainStreet near="a" sh={4}>{T7b.map((c, i) => <Trav key={i} a={c} c={CASES[i]} />)}
    {Q(a(6, 13), 1.2, YEL, INK, "STILL HERE?!", [0, 2.02, 0.3], a(6, 18), 66)}{Q(a(6, 18), 0.95, RED, WHT, "ME TOO?!", [0, 2.02, 0.3], undefined, 84)}</MainStreet> },
  { t: a(6, 19) - 0.1, bg: DARK, light: "night", cam: [[0.8, 1.6, 4.0], [0.2, 1.55, 3.7], [0.1, 1.55, -1.0], [0.1, 1.55, -1.0], 72, 72], body: <Night keys={[[0, "NIGHT 2"]]}>{T7c.map((c, i) => <Trav key={i} a={c} c={CASES[i]} />)}</Night> },
  // 8. трое → тринадцать
  { t: start(7), bg: DARK, light: "night", cam: [[-0.5, 1.6, 3.9], [0.0, 1.55, 3.6], [0, 1.55, -0.9], [0, 1.55, -0.9], 72, 72], body: <Night keys={[[0, "NIGHT 3"]]}>{T8.map((c, i) => <Trav key={i} a={c} c={CASES[i]} />)}</Night> },
  { t: a(7, 7) - 0.1, bg: DARK, light: "night", cam: [[-0.7, 2.2, 5.0], [0.1, 2.4, 5.3], [0, 1.45, -0.7], [0, 1.45, -0.7], 72, 72], body: <Night keys={[[0, "NIGHT 13"]]}>{C8.map((c, i) => <Trav key={i} a={c} c={CASES[i % 4]} />)}</Night> },
  // 9. турист остался один
  { t: start(8), bg: SKY, cam: [[0.3, 1.4, 2.7], [0.0, 1.38, 2.4], [0, 1.18, 0], [0, 1.18, 0], 70, 68], body: <MainStreet near="c" sh={3}><Trav a={T9} c={BLU} />
    {Q(a(8, 2), 0.95, WHT, INK, "WHAT? ME?", [0, 1.95, 0.2], undefined, 74)}</MainStreet> },
  { t: a(8, 6) - 0.1, bg: SKY, cam: [[0.1, 1.6, 3.6], [-0.2, 2.1, 5.4], [0, 1.25, -0.5], [0, 1.35, -0.9], 70, 74], body: <MainStreet near="a" sh={2} cars={false}><Trav a={T9b} c={BLU} /><Tumble /><Big t={a(8, 12)} p={[0, 2.05, 0.1]} /></MainStreet> },
  // 10. подпишись и ставь лайк
  { t: start(9), bg: SKY, cam: [[0.4, 1.7, 3.9], [0, 1.6, 3.5], [0, 1.45, -0.2], [0, 1.45, -0.2], 72, 70], body: <MainStreet near="none" sh={0}><PhoneBooth p={[-1.75, 0.05, -1.0]} rotY={0.25} /><HotDog p={[1.9, 0.05, -0.95]} />{D(C10)}
    <Pop at={start(9)} p={[0, 2.42, 0.3]} amt={0.4}><group scale={1.35}><SubBtn t={CLICK} /></group></Pop><Pop at={a(9, 2)} p={[0, 1.98, 0.3]} amt={0.4}><group scale={1.25}><LikeBtn t={LIKE} /></group></Pop>
    <group position={[0.3, 2.05, 0.45]}><Hearts t={LIKE} /></group><Cursor t={CLICK} p={[0.68, 2.26, 0.45]} /><Confetti t={CLICK} p={[0, 3.0, 0.2]} n={60} w={1.4} loop /></MainStreet> },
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
      return (<Sequence key={i} from={from} durationInFrames={to - from} style={{ filter: "saturate(1.28) contrast(1.04)" }}>
        <Scene3D t0={from / VFPS} cam={[[s.t, p0, l0, f0], [t1, p1, l1, f1]]} focus={[0, 1, -1]} light={s.light} bg={s.bg} exposure={1.5}>{s.body}</Scene3D>
      </Sequence>);
    })}
    <Caption />
  </AbsoluteFill>
);
