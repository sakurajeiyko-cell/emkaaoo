// Персонаж-дудл на Canvas 2D — порт kit/chars.py: тот же дизайн и та же мимика.
// Локальные координаты в метрах: x вправо, z вверх, 0 = пол. Плоскость PLANE_W × PLANE_H.
export type Look = { body: string; hair: "bowl" | "spiky" | "long" | "slick"; tie?: string; lanyard?: boolean; stripes?: string; creepy?: boolean; cap?: string;
  shoe?: "boot" | "sneaker" | "skate"; shoeC?: string; poles?: boolean; nose?: string;
  hat?: string; hatC?: string; glasses?: "round" | "sun" | "square"; stache?: string; beard?: string; scarf?: string; bag?: string; apron?: string; camera?: boolean; bow?: string; buttons?: boolean; blush?: boolean; earrings?: string; hairC?: string };
export type Pose = {
  expr: string; blink: boolean; bonk: number; breathe: number; lookX?: number; talk?: number;
  lean?: number; tilt?: number; squash?: number; hip?: number;
  handF?: [number, number]; handB?: [number, number]; bendF?: number; bendB?: number; mug?: string;
};

const INK = "#2a1d1a";
export const PLANE_W = 1.4, PLANE_H = 2.1;
export const CW = 1024, CH = Math.round((CW * PLANE_H) / PLANE_W);
const K = CW / PLANE_W;
const X = (x: number) => CW / 2 + x * K;
const Y = (z: number) => CH - z * K;
const R0 = 0.27, W = 0.27, H = 0.36, HIP = 0.4;

const EXPR: Record<string, { eyes: string; brow: [number, number]; mouth: [string, number]; sweat?: boolean; cheeks?: boolean; shake?: boolean; look?: number }> = {
  neutral: { eyes: "oval", brow: [0, 0], mouth: ["flat", 0] },
  smug: { eyes: "lid", brow: [0.25, 0.015], mouth: ["smirk", 0.6] },
  proud: { eyes: "happy", brow: [0.2, 0.02], mouth: ["grin", 0.8] },
  grin: { eyes: "oval", brow: [-0.15, 0], mouth: ["grin", 1] },
  laugh: { eyes: "happy", brow: [0.25, 0.03], mouth: ["open", 0.85], shake: true },
  nervous: { eyes: "wide", brow: [0.4, 0.03], mouth: ["squiggle", 0], sweat: true, look: -0.35 },
  shock: { eyes: "wide", brow: [0.55, 0.06], mouth: ["open", 0.95], sweat: true, shake: true },
  terror: { eyes: "wide", brow: [0.75, 0.06], mouth: ["scream", 1], sweat: true, shake: true },
  stare: { eyes: "stare", brow: [0, -0.02], mouth: ["flat", -0.5] },
  creep: { eyes: "stare", brow: [-0.5, 0.01], mouth: ["creepgrin", 0.75] },
  creepmax: { eyes: "stare", brow: [-0.7, 0.03], mouth: ["creepgrin", 1.15] },
  realize: { eyes: "wide", brow: [0.45, 0.05], mouth: ["o", 0.7] },
  blank: { eyes: "lid", brow: [0, -0.01], mouth: ["o", 0.3] },
  holdlaugh: { eyes: "squeeze", brow: [0.3, 0], mouth: ["pressed", 0], cheeks: true, shake: true },
  sleep: { eyes: "closed", brow: [0.1, -0.01], mouth: ["o", 0.55] },
  stern: { eyes: "lid", brow: [-0.45, -0.02], mouth: ["flat", -0.2] },
};

const shade = (hex: string, k: number) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgb(${[(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => Math.round(v * k)).join(",")})`;
};

export function drawDoodle(ctx: CanvasRenderingContext2D, look: Look, p: Pose, rnd: () => number) {
  ctx.clearRect(0, 0, CW, CH);
  ctx.lineCap = "round"; ctx.lineJoin = "round";
  const E = EXPR[p.expr] ?? EXPR.neutral;
  const sq = (p.squash ?? 1) * (1 + p.breathe) * (1 - 0.07 * p.bonk);
  const hip = (p.hip ?? HIP);
  const lean = p.lean ?? 0;
  const bh = H * sq, bw = W / Math.sqrt(sq);
  // точка на теле (x,z от таза) → локальные координаты с наклоном
  const B = (x: number, z: number): [number, number] => {
    const c = Math.cos(lean), s = Math.sin(lean);
    return [x * c + z * s, hip - x * s + z * c];
  };
  const stroke = (w: number, col = INK) => { ctx.strokeStyle = col; ctx.lineWidth = w * K; };
  // тень
  ctx.fillStyle = "rgba(0,0,0,0.22)"; ctx.beginPath(); ctx.ellipse(X(0), Y(0.01), W * 0.85 * K, 0.03 * K, 0, 0, Math.PI * 2); ctx.fill();
  const limb = (a: [number, number], b: [number, number], bend: number) => {
    const dx = b[0] - a[0], dz = b[1] - a[1];
    const cx = (a[0] + b[0]) / 2 - dz * bend, cz = (a[1] + b[1]) / 2 + dx * bend;
    stroke(0.032); ctx.beginPath(); ctx.moveTo(X(a[0]), Y(a[1])); ctx.quadraticCurveTo(X(cx), Y(cz), X(b[0]), Y(b[1])); ctx.stroke();
  };
  const hand = (h: [number, number]) => {
    ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(X(h[0]), Y(h[1]), 0.05 * K, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.ellipse(X(h[0] - 0.017), Y(h[1] + 0.017), 0.009 * K, 0.006 * K, 0.6, 0, Math.PI * 2); ctx.fill();
  };
  // ноги
  for (const s of [1, -1]) {
    limb(B(s * W * 0.2, 0.05), [s * 0.08, 0.03], s * 0.04);
    const fx = s * 0.08 + 0.015;
    if (!look.shoe) { ctx.fillStyle = INK; ctx.beginPath(); ctx.ellipse(X(fx), Y(0.022), 0.05 * K, 0.026 * K, 0, 0, Math.PI * 2); ctx.fill(); continue; }
    const sc = look.shoeC ?? "#d64545";
    if (look.shoe === "sneaker") {        // кроссовок: белый верх, цветная полоска, серая подошва
      ctx.fillStyle = "#9aa3ad"; ctx.beginPath(); ctx.roundRect(X(fx - 0.065), Y(0.018), 0.135 * K, 0.018 * K, 0.008 * K); ctx.fill();
      ctx.fillStyle = "#ffffff"; ctx.strokeStyle = INK; ctx.lineWidth = 0.012 * K;
      ctx.beginPath(); ctx.moveTo(X(fx - 0.06), Y(0.018)); ctx.lineTo(X(fx - 0.055), Y(0.07)); ctx.quadraticCurveTo(X(fx - 0.01), Y(0.085), X(fx + 0.02), Y(0.05));
      ctx.quadraticCurveTo(X(fx + 0.07), Y(0.045), X(fx + 0.07), Y(0.018)); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = sc; ctx.lineWidth = 0.014 * K; ctx.beginPath(); ctx.moveTo(X(fx - 0.04), Y(0.035)); ctx.quadraticCurveTo(X(fx), Y(0.055), X(fx + 0.04), Y(0.035)); ctx.stroke();
      ctx.strokeStyle = INK; ctx.lineWidth = 0.008 * K; ctx.beginPath(); ctx.moveTo(X(fx - 0.03), Y(0.068)); ctx.lineTo(X(fx), Y(0.062)); ctx.stroke();
    } else {                               // лыжный/хоккейный ботинок: высокий, с застёжками
      const by = look.shoe === "skate" ? 0.035 : 0.004;
      ctx.fillStyle = sc; ctx.strokeStyle = INK; ctx.lineWidth = 0.013 * K;
      ctx.beginPath(); ctx.moveTo(X(fx - 0.05), Y(by)); ctx.lineTo(X(fx - 0.045), Y(by + 0.11)); ctx.lineTo(X(fx + 0.02), Y(by + 0.11));
      ctx.lineTo(X(fx + 0.025), Y(by + 0.055)); ctx.quadraticCurveTo(X(fx + 0.075), Y(by + 0.05), X(fx + 0.075), Y(by)); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#2a2d33"; ctx.fillRect(X(fx - 0.055), Y(by + 0.012), 0.135 * K, 0.012 * K);
      ctx.strokeStyle = "#e8eef5"; ctx.lineWidth = 0.008 * K; for (const yy of [0.075, 0.045]) { ctx.beginPath(); ctx.moveTo(X(fx - 0.04), Y(by + yy)); ctx.lineTo(X(fx + 0.01), Y(by + yy)); ctx.stroke(); }
      if (look.shoe === "skate") {          // лезвие конька
        ctx.strokeStyle = "#9aa3ad"; ctx.lineWidth = 0.01 * K; for (const xx of [-0.03, 0.045]) { ctx.beginPath(); ctx.moveTo(X(fx + xx), Y(by)); ctx.lineTo(X(fx + xx), Y(0.012)); ctx.stroke(); }
        ctx.strokeStyle = "#c9ccd1"; ctx.lineWidth = 0.012 * K; ctx.beginPath(); ctx.moveTo(X(fx - 0.06), Y(0.008)); ctx.lineTo(X(fx + 0.07), Y(0.008)); ctx.quadraticCurveTo(X(fx + 0.09), Y(0.01), X(fx + 0.085), Y(0.025)); ctx.stroke();
      }
    }
  }
  // лыжная палка: от кулака вниз к снегу, с кольцом и ремешком
  const pole = (h: [number, number], out: number) => {
    const top: [number, number] = [h[0] - out * 0.01, h[1] + 0.09], tip: [number, number] = [h[0] + out * 0.09, Math.max(-0.02, h[1] - 1.05)];
    const L = (a: [number, number], b: [number, number], w: number, c: string) => { ctx.strokeStyle = c; ctx.lineWidth = w * K; ctx.beginPath(); ctx.moveTo(X(a[0]), Y(a[1])); ctx.lineTo(X(b[0]), Y(b[1])); ctx.stroke(); };
    L(top, tip, 0.03, INK); L(top, tip, 0.014, "#c9ccd1");
    const k = (y: number): [number, number] => [top[0] + (tip[0] - top[0]) * y, top[1] + (tip[1] - top[1]) * y];
    L(top, k(0.16), 0.034, INK); L(top, k(0.16), 0.02, look.shoeC ?? "#d64545");
    const b = k(0.9); ctx.strokeStyle = INK; ctx.lineWidth = 0.01 * K; ctx.fillStyle = "#ffd23f"; ctx.beginPath(); ctx.ellipse(X(b[0]), Y(b[1]), 0.04 * K, 0.012 * K, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  };
  const shB = B(W * 0.44, bh * 0.7), shF = B(-W * 0.44, bh * 0.7);
  const hB = p.handB ?? [W * 0.75, HIP + 0.06], hF = p.handF ?? [-W * 0.75, HIP + 0.06];
  limb(shB, hB, p.bendB ?? -0.12); if (look.poles) pole(hB, 1); hand(hB);
  // тело
  ctx.save();
  const o = B(0, 0); ctx.translate(X(o[0]), Y(o[1])); ctx.rotate(lean);
  const body = () => { ctx.beginPath(); ctx.roundRect(-bw / 2 * K, -bh * K, bw * K, bh * K, bw * 0.45 * K); };
  ctx.fillStyle = look.body; body(); ctx.fill();
  if (look.stripes) { ctx.save(); body(); ctx.clip(); ctx.fillStyle = look.stripes;
    for (let i = -3; i <= 3; i++) ctx.fillRect((i * 0.052 - 0.009) * K, -bh * K, 0.018 * K, bh * K); ctx.restore(); }
  ctx.save(); body(); ctx.clip(); ctx.fillStyle = shade(look.body, 0.62); ctx.fillRect(bw * 0.2 * K, -bh * K, bw * K, bh * K); ctx.restore();
  stroke(0.028); body(); ctx.stroke();
  ctx.fillStyle = "#f7f7f2"; stroke(0.01);
  ctx.beginPath(); ctx.moveTo(-W * 0.2 * K, -bh * K); ctx.lineTo(0, -bh * 0.62 * K); ctx.lineTo(W * 0.2 * K, -bh * K); ctx.closePath(); ctx.fill(); ctx.stroke();
  if (look.tie) {
    ctx.fillStyle = look.tie; ctx.beginPath(); ctx.moveTo(-W * 0.035 * K, -bh * 0.95 * K); ctx.lineTo(W * 0.035 * K, -bh * 0.95 * K);
    ctx.lineTo(W * 0.05 * K, -bh * 0.55 * K); ctx.lineTo(0, -bh * 0.48 * K); ctx.lineTo(-W * 0.05 * K, -bh * 0.55 * K); ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  if (look.buttons) { ctx.fillStyle = "#fff6dc"; stroke(0.006); for (const k of [0.5, 0.33, 0.16]) { ctx.beginPath(); ctx.arc(0, -bh * k * K, 0.011 * K, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); } }
  if (look.apron) { ctx.fillStyle = look.apron; stroke(0.012); ctx.beginPath(); ctx.roundRect(-bw * 0.33 * K, -bh * 0.66 * K, bw * 0.66 * K, bh * 0.6 * K, 0.03 * K); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.roundRect(-bw * 0.17 * K, -bh * 0.36 * K, bw * 0.34 * K, bh * 0.18 * K, 0.015 * K); ctx.stroke(); }
  if (look.bag) { stroke(0.034); ctx.beginPath(); ctx.moveTo(-bw * 0.32 * K, -bh * 0.94 * K); ctx.lineTo(bw * 0.46 * K, -bh * 0.2 * K); ctx.stroke(); stroke(0.02, look.bag); ctx.beginPath(); ctx.moveTo(-bw * 0.32 * K, -bh * 0.94 * K); ctx.lineTo(bw * 0.46 * K, -bh * 0.2 * K); ctx.stroke();
    ctx.fillStyle = look.bag; stroke(0.014); ctx.beginPath(); ctx.roundRect(bw * 0.22 * K, -bh * 0.3 * K, 0.13 * K, 0.12 * K, 0.02 * K); ctx.fill(); ctx.stroke(); ctx.fillStyle = "#ffd23f"; ctx.fillRect((bw * 0.22 + 0.055) * K, (-bh * 0.3 + 0.045) * K, 0.022 * K, 0.028 * K); }
  if (look.camera) { stroke(0.012); ctx.beginPath(); ctx.moveTo(-bw * 0.26 * K, -bh * 0.96 * K); ctx.lineTo(-0.05 * K, -bh * 0.5 * K); ctx.moveTo(bw * 0.26 * K, -bh * 0.96 * K); ctx.lineTo(0.05 * K, -bh * 0.5 * K); ctx.stroke();
    ctx.fillStyle = "#3a3f4a"; stroke(0.012); ctx.beginPath(); ctx.roundRect(-0.075 * K, -bh * 0.52 * K, 0.15 * K, 0.1 * K, 0.015 * K); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#bfe0ff"; ctx.beginPath(); ctx.arc(0, (-bh * 0.52 + 0.052) * K, 0.034 * K, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.fillStyle = "#d64545"; ctx.beginPath(); ctx.arc(0.053 * K, (-bh * 0.52 + 0.02) * K, 0.01 * K, 0, Math.PI * 2); ctx.fill(); }
  if (look.lanyard) {
    stroke(0.018, "#2f6fd6"); ctx.beginPath(); ctx.moveTo(-W * 0.16 * K, -bh * 0.98 * K); ctx.lineTo(-W * 0.2 * K, -bh * 0.44 * K); ctx.stroke();
    ctx.fillStyle = "#fff"; stroke(0.008); ctx.fillRect(-W * 0.3 * K, -bh * 0.44 * K, W * 0.2 * K, bh * 0.22 * K); ctx.strokeRect(-W * 0.3 * K, -bh * 0.44 * K, W * 0.2 * K, bh * 0.22 * K);
  }
  stroke(0.008); ctx.beginPath(); ctx.moveTo(W * 0.12 * K, -bh * 0.5 * K); ctx.lineTo(W * 0.36 * K, -bh * 0.5 * K); ctx.stroke();
  ctx.restore();
  // голова
  const top = B(0, bh + R0 * 0.78);
  const hr = R0 * (1 + 0.14 * p.bonk);
  const shk = E.shake ? (rnd() - 0.5) * 0.012 : 0;
  ctx.save();
  ctx.translate(X(top[0] + shk), Y(top[1] + shk)); ctx.rotate(lean * 0.7 + (p.tilt ?? 0) + 0.06 * p.bonk);
  const r = hr * K;
  ctx.fillStyle = look.creepy ? "#ccd6d0" : "#f5f1ea"; ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
  ctx.save(); ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.clip();
  ctx.fillStyle = look.creepy ? "#94a39f" : "#d8d2c8"; ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.arc(-r * 0.1, -r * 0.08, r * 0.82, 0, Math.PI * 2, true); ctx.fill("evenodd");
  ctx.restore();
  stroke(0.028); ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke();
  // волосы (чёлка выше бровей)
  const HC = look.hairC ?? "#1b1615"; ctx.fillStyle = HC; ctx.beginPath(); ctx.arc(0, 0, r * 1.05, Math.PI, Math.PI * 2);
  const fr = look.hair === "slick" ? 0.55 : 0.46;
  ctx.lineTo(r * 0.85, -r * (fr - 0.04)); ctx.lineTo(r * 0.45, -r * (fr + 0.02)); ctx.lineTo(-r * 0.2, -r * (fr + 0.06)); ctx.lineTo(-r * 0.8, -r * fr);
  ctx.closePath(); ctx.fill(); stroke(0.022); ctx.stroke();
  ctx.fillStyle = HC;
  if (look.hair === "spiky") for (let i = 0; i < 6; i++) { const a = Math.PI * (1.08 + i * 0.17);
    ctx.beginPath(); ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r * 0.9); ctx.lineTo(Math.cos(a + 0.08) * r * 1.28, Math.sin(a + 0.08) * r * 1.22); ctx.lineTo(Math.cos(a + 0.17) * r, Math.sin(a + 0.17) * r * 0.9); ctx.fill(); }
  if (look.hair === "long") { ctx.fillRect(-r * 1.06, -r * 0.1, r * 0.22, r * 1.15); ctx.fillRect(r * 0.84, -r * 0.1, r * 0.22, r * 1.15); }
  if (look.cap) {   // кепка работника: тулья + козырёк + жёлтая полоса
    ctx.fillStyle = look.cap; ctx.beginPath(); ctx.arc(0, -r * 0.3, r * 1.02, Math.PI * 1.02, Math.PI * 1.98); ctx.closePath(); ctx.fill(); stroke(0.022); ctx.stroke();
    ctx.fillStyle = "#ffd23f"; ctx.fillRect(-r * 0.98, -r * 0.48, r * 1.96, r * 0.12);
    ctx.fillStyle = look.cap; ctx.beginPath(); ctx.ellipse(r * 0.55, -r * 0.33, r * 0.62, r * 0.12, -0.05, 0, Math.PI * 2); ctx.fill(); stroke(0.02); ctx.stroke();
    ctx.fillStyle = "#ffd23f"; ctx.beginPath(); ctx.arc(0, -r * 0.82, r * 0.13, 0, Math.PI * 2); ctx.fill(); stroke(0.012); ctx.stroke();
  }
  stroke(0.012, "#ffffff"); ctx.beginPath(); ctx.arc(-r * 0.15, -r * 0.2, r * 0.75, Math.PI * 1.25, Math.PI * 1.5); ctx.stroke();
  // глаза
  let eyes = E.eyes;
  if (p.blink && ["oval", "wide", "lid"].includes(eyes)) eyes = "closed";
  if (eyes === "closed" && p.expr === "sleep") eyes = "closed";
  const lx = ((p.lookX ?? 0) + (E.look ? 0 : 0)) * r;
  const [bt, bhh] = E.brow;
  if (look.creepy) for (const s of [-1, 1]) {   // тени вокруг глаз и впалые щёки
    const g = ctx.createRadialGradient(s * r * 0.34, r * 0.03, r * 0.08, s * r * 0.34, r * 0.03, r * 0.34);
    g.addColorStop(0, "rgba(38,22,44,0.85)"); g.addColorStop(0.6, "rgba(52,34,60,0.5)"); g.addColorStop(1, "rgba(52,34,60,0)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(s * r * 0.34, r * 0.03, r * 0.34, 0, Math.PI * 2); ctx.fill();
  }
  for (const s of [-1, 1]) {
    const ex = s * r * 0.34, ey = -r * 0.02;
    ctx.fillStyle = INK;
    if (eyes === "oval") {
      ctx.beginPath(); ctx.ellipse(ex + lx * 0.06, ey, r * 0.095, r * 0.13, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.ellipse(ex + lx * 0.06 - r * 0.03, ey - r * 0.05, r * 0.03, r * 0.035, 0, 0, Math.PI * 2); ctx.fill();
    } else if (eyes === "wide") {
      ctx.fillStyle = "#fff"; stroke(0.016); ctx.beginPath(); ctx.ellipse(ex, ey, r * 0.19, r * 0.15, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = INK; ctx.beginPath(); ctx.ellipse(ex + lx * 0.09, ey + (E.look ?? 0) * -r * 0.1, r * 0.045, r * 0.05, 0, 0, Math.PI * 2); ctx.fill();
    } else if (eyes === "stare") {
      ctx.fillStyle = "#fdfdf4"; stroke(0.018); ctx.beginPath(); ctx.arc(ex, ey, r * (s > 0 ? 0.2 : 0.18), 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#120a0c"; ctx.beginPath(); ctx.arc(ex, ey + r * 0.01, r * 0.042, 0, Math.PI * 2); ctx.fill();
    } else if (eyes === "lid") {
      ctx.beginPath(); ctx.ellipse(ex + lx * 0.05, ey + r * 0.02, r * 0.09, r * 0.08, 0, 0, Math.PI * 2); ctx.fill();
      stroke(0.018); ctx.beginPath(); ctx.moveTo(ex - r * 0.14, ey - r * 0.045); ctx.lineTo(ex + r * 0.14, ey - r * 0.045); ctx.stroke();
    } else if (eyes === "happy") {
      stroke(0.022); ctx.beginPath(); ctx.arc(ex, ey + r * 0.07, r * 0.12, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
    } else if (eyes === "closed") {
      stroke(0.018); ctx.beginPath(); ctx.arc(ex, ey - r * 0.08, r * 0.11, Math.PI * 0.2, Math.PI * 0.8); ctx.stroke();
    } else if (eyes === "squeeze") {
      stroke(0.022); ctx.beginPath(); ctx.moveTo(ex - s * r * 0.13, ey - r * 0.08); ctx.lineTo(ex + s * r * 0.09, ey); ctx.lineTo(ex - s * r * 0.13, ey + r * 0.08); ctx.stroke();
    }
    const by = ey - r * 0.27 - bhh * r * 2 - (eyes === "wide" ? 0.04 * r : 0);
    const inner = ex - s * r * 0.13, outer = ex + s * r * 0.15;
    stroke(0.028); ctx.beginPath(); ctx.moveTo(outer, by + bt * r * 0.07); ctx.lineTo((inner + outer) / 2, by - r * 0.02); ctx.lineTo(inner, by - bt * r * 0.14); ctx.stroke();
  }
  if (look.nose) {   // нос: цвет или "?" (зритель не знает своего)
    const q = look.nose === "?", ny = r * 0.2;
    ctx.fillStyle = q ? "#ffd23f" : look.nose; stroke(0.02); ctx.beginPath(); ctx.ellipse(lx * 0.05, ny, r * (q ? 0.2 : 0.17), r * (q ? 0.2 : 0.15), 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    if (q) { ctx.fillStyle = INK; ctx.font = `900 ${r * 0.32}px Arial Black, Arial, sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("?", lx * 0.05, ny + r * 0.02); }
    else { ctx.fillStyle = "rgba(255,255,255,0.8)"; ctx.beginPath(); ctx.ellipse(lx * 0.05 - r * 0.06, ny - r * 0.06, r * 0.04, r * 0.03, 0, 0, Math.PI * 2); ctx.fill(); }
  }
  if (look.blush && !E.cheeks) { ctx.fillStyle = "rgba(255,130,130,0.5)"; for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(s * r * 0.58, r * 0.27, r * 0.14, r * 0.09, 0, 0, Math.PI * 2); ctx.fill(); } }
  if (E.cheeks) { ctx.fillStyle = "#f0b3a4"; for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(s * r * 0.55, r * 0.3, r * 0.2, r * 0.14, 0, 0, Math.PI * 2); ctx.fill(); } }
  if (look.beard) { ctx.fillStyle = look.beard; stroke(0.018); ctx.beginPath(); ctx.arc(0, 0, r * 0.99, Math.PI * 0.05, Math.PI * 0.95); ctx.quadraticCurveTo(-r * 0.62, r * 0.36, -r * 0.3, r * 0.36); ctx.lineTo(r * 0.3, r * 0.36); ctx.quadraticCurveTo(r * 0.62, r * 0.36, r * 0.98, r * 0.16); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#f5f1ea"; ctx.beginPath(); ctx.ellipse(0, r * 0.56, r * 0.4, r * 0.23, 0, 0, Math.PI * 2); ctx.fill(); }
  // рот
  let [mt, mp] = E.mouth;
  const tk = p.talk ?? 0;
  if (tk > 0.15 && ["flat", "smirk", "squiggle", "pressed"].includes(mt)) { mt = "open"; mp = 0.4 + 0.6 * tk; }
  const my = r * (look.nose ? 0.53 : 0.45), mx = lx * 0.04;
  stroke(0.018);
  if (mt === "flat") { ctx.beginPath(); ctx.moveTo(mx - r * 0.17, my); ctx.quadraticCurveTo(mx, my - mp * r * 0.12, mx + r * 0.17, my); ctx.stroke(); }
  else if (mt === "smirk") { ctx.beginPath(); ctx.moveTo(mx - r * 0.14, my); ctx.quadraticCurveTo(mx + r * 0.05, my + r * 0.12, mx + r * 0.22, my - r * 0.08); ctx.stroke(); }
  else if (mt === "squiggle") { ctx.beginPath(); for (let i = 0; i <= 16; i++) { const x = -r * 0.22 + (i / 16) * r * 0.44; const yy = my + Math.sin((x / r) * 20) * r * 0.045; i ? ctx.lineTo(mx + x, yy) : ctx.moveTo(mx + x, yy); } ctx.stroke(); }
  else if (mt === "pressed") { stroke(0.022); ctx.beginPath(); ctx.moveTo(mx - r * 0.13, my); ctx.lineTo(mx + r * 0.13, my); ctx.stroke(); }
  else if (mt === "o") { ctx.fillStyle = "#5e1f22"; ctx.beginPath(); ctx.ellipse(mx, my, r * 0.07 * (0.7 + mp), r * 0.09 * (0.7 + mp), 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
  else if (mt === "creepgrin") {   // слишком широкая улыбка с зубами
    const mw = r * 0.56, up = r * 0.16 * mp, dn = r * 0.46 * mp, y0 = my - r * 0.08;
    const shape = () => { ctx.beginPath(); ctx.moveTo(-mw, y0 - up); ctx.quadraticCurveTo(0, y0 + up * 1.5, mw, y0 - up); ctx.quadraticCurveTo(0, y0 + dn * 2, -mw, y0 - up); ctx.closePath(); };
    ctx.fillStyle = "#f3eedb"; shape(); ctx.fill(); ctx.save(); shape(); ctx.clip(); stroke(0.007, "#3a1a1c");
    for (let i = -6; i <= 6; i++) { ctx.beginPath(); ctx.moveTo(i * mw / 6.5, y0 - up * 2); ctx.lineTo(i * mw / 6.8, y0 + dn * 2); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(-mw, y0 - up); ctx.quadraticCurveTo(0, y0 + (up * 1.5 + dn * 2) / 2, mw, y0 - up); ctx.stroke(); ctx.restore();
    stroke(0.02); shape(); ctx.stroke();
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(s * mw, y0 - up, r * 0.07, s > 0 ? -1.2 : Math.PI - 0.6, s > 0 ? 0.6 : Math.PI + 1.2); ctx.stroke(); }
  }
  else if (mt === "scream") {   // крик ужаса: вытянутый рот, уголки вниз
    const k = 0.85 + 0.15 * Math.sin(rnd() * 6.28) + 0.35 * tk;
    ctx.fillStyle = "#3a0f14"; ctx.beginPath(); ctx.moveTo(mx - r * 0.2, my + r * 0.26 * k); ctx.bezierCurveTo(mx - r * 0.17, my - r * 0.26 * k, mx + r * 0.17, my - r * 0.26 * k, mx + r * 0.2, my + r * 0.26 * k);
    ctx.quadraticCurveTo(mx, my + r * 0.36 * k, mx - r * 0.2, my + r * 0.26 * k); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#d66a6c"; ctx.beginPath(); ctx.ellipse(mx, my + r * 0.22 * k, r * 0.1, r * 0.05, 0, 0, Math.PI * 2); ctx.fill();
  }
  else if (mt === "grin") {
    const mw = r * 0.36;
    ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.moveTo(mx - mw, my - r * 0.05); ctx.quadraticCurveTo(mx, my + r * 0.36 * mp, mx + mw, my - r * 0.05); ctx.closePath(); ctx.fill(); ctx.stroke();
    stroke(0.008); for (const k of [-0.5, -0.17, 0.17, 0.5]) { ctx.beginPath(); ctx.moveTo(mx + k * mw, my - r * 0.04); ctx.lineTo(mx + k * mw * 0.95, my + r * 0.13 * mp); ctx.stroke(); }
  } else if (mt === "open") {
    const mw = r * 0.24, mh = r * 0.08 + r * 0.24 * mp;
    ctx.fillStyle = "#5e1f22"; ctx.beginPath(); ctx.moveTo(mx - mw, my - r * 0.05); ctx.quadraticCurveTo(mx, my - r * 0.05 + mh * 1.9, mx + mw, my - r * 0.05); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#d66a6c"; ctx.beginPath(); ctx.ellipse(mx, my + mh * 0.6, mw * 0.5, mh * 0.25, 0, 0, Math.PI * 2); ctx.fill();
    stroke(0.024, "#fff"); ctx.beginPath(); ctx.moveTo(mx - mw * 0.75, my - r * 0.025); ctx.lineTo(mx + mw * 0.75, my - r * 0.025); ctx.stroke();
  }
  if (look.stache) { ctx.fillStyle = look.stache; stroke(0.01); for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(0, r * 0.36); ctx.quadraticCurveTo(s * r * 0.2, r * 0.28, s * r * 0.4, r * 0.42); ctx.quadraticCurveTo(s * r * 0.5, r * 0.4, s * r * 0.48, r * 0.3); ctx.quadraticCurveTo(s * r * 0.44, r * 0.56, s * r * 0.1, r * 0.46); ctx.closePath(); ctx.fill(); ctx.stroke(); } }
  if (look.glasses) { const sun = look.glasses === "sun"; for (const s of [-1, 1]) { stroke(0.02, sun ? INK : "#7a2b1c"); ctx.beginPath(); if (look.glasses === "round") ctx.arc(s * r * 0.35, -r * 0.02, r * 0.25, 0, Math.PI * 2); else ctx.roundRect(s * r * 0.35 - r * 0.25, -r * 0.2, r * 0.5, r * 0.36, r * 0.09);
      if (sun) { ctx.fillStyle = "#26304a"; ctx.fill(); } else { ctx.fillStyle = "rgba(190,230,255,0.25)"; ctx.fill(); } ctx.stroke(); ctx.beginPath(); ctx.moveTo(s * r * 0.6, -r * 0.06); ctx.lineTo(s * r * 0.95, -r * 0.12); ctx.stroke();
      if (sun) { stroke(0.012, "#ffffff"); ctx.beginPath(); ctx.moveTo(s * r * 0.35 - r * 0.12, r * 0.04); ctx.lineTo(s * r * 0.35 - r * 0.02, -r * 0.12); ctx.stroke(); } }
    stroke(0.018, sun ? INK : "#7a2b1c"); ctx.beginPath(); ctx.moveTo(-r * 0.1, -r * 0.04); ctx.lineTo(r * 0.1, -r * 0.04); ctx.stroke(); }
  if (look.earrings) { ctx.fillStyle = look.earrings; stroke(0.01); for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(s * r * 0.95, r * 0.38, r * 0.09, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); } }
  if (look.hat) {   // головные уборы: поверх волос, лоб открыт
    const h = look.hatC ?? "#d64545"; ctx.fillStyle = h; stroke(0.022);
    const P = (f: () => void, c?: string) => { if (c) ctx.fillStyle = c; ctx.beginPath(); f(); ctx.fill(); ctx.stroke(); };
    switch (look.hat) {
      case "beanie": P(() => { ctx.arc(0, -r * 0.4, r * 0.93, Math.PI, Math.PI * 2); ctx.closePath(); }); P(() => ctx.roundRect(-r * 1.0, -r * 0.62, r * 2.0, r * 0.28, r * 0.1), "#fff6dc"); P(() => ctx.arc(0, -r * 1.42, r * 0.2, 0, Math.PI * 2)); break;
      case "top": P(() => ctx.rect(-r * 0.55, -r * 1.75, r * 1.1, r * 1.1), h); ctx.fillStyle = "#d64545"; ctx.fillRect(-r * 0.54, -r * 0.95, r * 1.08, r * 0.2); P(() => ctx.ellipse(0, -r * 0.68, r * 1.05, r * 0.14, 0, 0, Math.PI * 2), h); break;
      case "cowboy": P(() => { ctx.moveTo(-r * 0.62, -r * 0.7); ctx.quadraticCurveTo(-r * 0.6, -r * 1.55, -r * 0.2, -r * 1.42); ctx.quadraticCurveTo(0, -r * 1.25, r * 0.2, -r * 1.42); ctx.quadraticCurveTo(r * 0.6, -r * 1.55, r * 0.62, -r * 0.7); ctx.closePath(); }); P(() => { ctx.moveTo(-r * 1.45, -r * 0.95); ctx.quadraticCurveTo(-r * 0.8, -r * 0.5, 0, -r * 0.55); ctx.quadraticCurveTo(r * 0.8, -r * 0.5, r * 1.45, -r * 0.95); ctx.quadraticCurveTo(r * 0.8, -r * 0.82, 0, -r * 0.82); ctx.quadraticCurveTo(-r * 0.8, -r * 0.82, -r * 1.45, -r * 0.95); }); break;
      case "chef": for (const [x, y, q] of [[-0.45, -1.35, 0.38], [0.45, -1.35, 0.38], [0, -1.5, 0.45]]) P(() => ctx.arc(x * r, y * r, q * r, 0, Math.PI * 2), "#ffffff"); P(() => ctx.rect(-r * 0.68, -r * 1.2, r * 1.36, r * 0.55), "#ffffff"); break;
      case "grad": P(() => ctx.rect(-r * 0.72, -r * 1.0, r * 1.44, r * 0.42), h); P(() => { ctx.moveTo(0, -r * 1.6); ctx.lineTo(r * 1.3, -r * 1.15); ctx.lineTo(0, -r * 0.8); ctx.lineTo(-r * 1.3, -r * 1.15); ctx.closePath(); }, h); stroke(0.018, "#ffd23f"); ctx.beginPath(); ctx.moveTo(0, -r * 1.18); ctx.lineTo(r * 0.95, -r * 1.05); ctx.lineTo(r * 0.98, -r * 0.6); ctx.stroke(); ctx.fillStyle = "#ffd23f"; ctx.fillRect(r * 0.9, -r * 0.62, r * 0.16, r * 0.24); break;
      case "beret": P(() => ctx.ellipse(-r * 0.12, -r * 0.92, r * 1.02, r * 0.4, -0.16, 0, Math.PI * 2)); P(() => ctx.arc(-r * 0.05, -r * 1.36, r * 0.07, 0, Math.PI * 2)); break;
      case "phones": stroke(0.045); ctx.beginPath(); ctx.arc(0, -r * 0.05, r * 1.12, Math.PI * 1.02, Math.PI * 1.98); ctx.stroke(); stroke(0.026, h); ctx.beginPath(); ctx.arc(0, -r * 0.05, r * 1.12, Math.PI * 1.02, Math.PI * 1.98); ctx.stroke(); stroke(0.02); for (const s of [-1, 1]) P(() => ctx.roundRect(s * r * 1.1 - r * 0.15, -r * 0.25, r * 0.3, r * 0.55, r * 0.12), h); break;
      case "flower": for (let i = 0; i < 6; i++) P(() => ctx.arc(r * 0.62 + Math.cos(i * 1.047) * r * 0.2, -r * 0.82 + Math.sin(i * 1.047) * r * 0.2, r * 0.14, 0, Math.PI * 2), h); P(() => ctx.arc(r * 0.62, -r * 0.82, r * 0.13, 0, Math.PI * 2), "#ffd23f"); break;
      case "bow": for (const s of [-1, 1]) P(() => { ctx.moveTo(0, -r * 1.08); ctx.lineTo(s * r * 0.52, -r * 1.42); ctx.lineTo(s * r * 0.52, -r * 0.78); ctx.closePath(); }, h); P(() => ctx.arc(0, -r * 1.08, r * 0.13, 0, Math.PI * 2), h); break;
      case "straw": P(() => { ctx.arc(0, -r * 0.72, r * 0.68, Math.PI, Math.PI * 2); ctx.closePath(); }, h); ctx.fillStyle = "#d64545"; ctx.fillRect(-r * 0.67, -r * 0.92, r * 1.34, r * 0.18); P(() => ctx.ellipse(0, -r * 0.7, r * 1.3, r * 0.17, 0, 0, Math.PI * 2), h); break;
      case "helmet": P(() => { ctx.arc(0, -r * 0.45, r * 0.98, Math.PI, Math.PI * 2); ctx.closePath(); }, h); P(() => ctx.roundRect(-r * 0.12, -r * 1.48, r * 0.24, r * 1.0, r * 0.08), h); P(() => ctx.roundRect(-r * 1.12, -r * 0.56, r * 2.24, r * 0.16, r * 0.07), h); break;
      case "party": P(() => { ctx.moveTo(0, -r * 2.0); ctx.lineTo(r * 0.52, -r * 0.78); ctx.lineTo(-r * 0.52, -r * 0.78); ctx.closePath(); }, h); P(() => ctx.arc(0, -r * 2.0, r * 0.13, 0, Math.PI * 2), "#ffd23f"); for (const [x, y] of [[0, -1.5], [-0.2, -1.05], [0.22, -1.1]]) { ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.arc(x * r, y * r, r * 0.07, 0, Math.PI * 2); ctx.fill(); } break;
    }
  }
  if (E.sweat) { ctx.fillStyle = "#c9e6ff"; stroke(0.01, "#3d7fd0"); ctx.beginPath(); ctx.moveTo(r * 0.98, -r * 0.5); ctx.quadraticCurveTo(r * 1.1, -r * 0.25, r * 0.98, -r * 0.18); ctx.quadraticCurveTo(r * 0.86, -r * 0.25, r * 0.98, -r * 0.5); ctx.fill(); ctx.stroke(); }
  ctx.restore();
  if (look.scarf || look.bow) { ctx.save(); const n = B(0, bh); ctx.translate(X(n[0]), Y(n[1])); ctx.rotate(lean); stroke(0.016);
    if (look.scarf) { ctx.fillStyle = look.scarf; ctx.beginPath(); ctx.roundRect(0.03 * K, 0, 0.065 * K, 0.19 * K, 0.015 * K); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.roundRect(-0.13 * K, -0.035 * K, 0.26 * K, 0.075 * K, 0.035 * K); ctx.fill(); ctx.stroke(); }
    if (look.bow) { ctx.fillStyle = look.bow; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(0, 0.04 * K); ctx.lineTo(s * 0.075 * K, 0); ctx.lineTo(s * 0.075 * K, 0.08 * K); ctx.closePath(); ctx.fill(); ctx.stroke(); } }
    ctx.restore(); }
  // передняя рука поверх
  if (p.mug) {   // кружка в передней руке
    const x = X(hF[0]), y = Y(hF[1]), w = 0.12 * K, h = 0.14 * K;
    stroke(0.02); ctx.beginPath(); ctx.arc(x - w * 0.55, y, h * 0.28, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = p.mug; ctx.beginPath(); ctx.roundRect(x - w / 2, y - h * 0.6, w, h, 0.02 * K); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#5a3018"; ctx.beginPath(); ctx.ellipse(x, y - h * 0.56, w * 0.42, h * 0.11, 0, 0, Math.PI * 2); ctx.fill();
  }
  limb(shF, hF, p.bendF ?? 0.12); if (look.poles) pole(hF, -1); hand(hF);
}
