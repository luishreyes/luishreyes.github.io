/* ====================================================================
   El elemento de ósmosis inversa en espiral en isométrico (skill anatomy), para el capítulo 46 del libro de operaciones
   unitarias (separación por membranas): un elemento de 8 × 40 in fuera de su carcasa, acostado, con una hoja desenrollada.
   Concepto: el jugo entra por la cara de la izquierda, solo a los canales de la malla, y corre derecho a lo largo del
   elemento; el agua que cruza la membrana camina por dentro de la hoja, atravesada, hasta el tubo del centro. La hoja
   desenrollada muestra sus capas en escalera, y sobre ella los dos recorridos se cruzan.
   Cortes: a la envoltura se le quita una ventana del lado que mira al lector; el dispositivo antitelescopio de la entrada
   va corrido hacia afuera; la mitad de la hoja que da a la salida pierde una capa por escalón.
   La cara (x = 0) lleva menos hojas y menos vueltas que la de verdad; los espesores de la hoja van muy aumentados.
   El círculo (--detalle) es un corte perpendicular al eje, con su propia cámara, casi de frente.
   Uso: node build.mjs [--audit] [--fast] [--detalle]
   Unidades: 1 = 1 mm (en el círculo, unidades del dibujo). Medidas en geo.mjs.
   ==================================================================== */
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
const HERE = dirname(fileURLToPath(import.meta.url));
const KIT = process.env.ANATOMY_KIT || fileURLToPath(new URL("../../../.claude/skills/anatomy", import.meta.url));
const k = await import(KIT + "/kit/iso-kit.mjs");
const G = await import(KIT + "/kit/lathe.mjs");
const A = await import(KIT + "/kit/audit.mjs");
const X = await import(join(HERE, "../extractor-arrastre/xprism.mjs"));
const { ME } = await import(join(HERE, "geo.mjs"));
const { manoEnBorde, CSS_PERSONA } = await import(join(HERE, "../persona.mjs"));
const FAST = process.argv.includes("--fast");
const DET = process.argv.includes("--detalle");
const STEP = Number(process.env.ME_STEP || 0.5);
const PI = Math.PI, TAU = 2 * PI, D2R = PI / 180;
const XD = [1, 0, 0], YD = [0, 1, 0], ZD = [0, 0, 1];
const ANCH = {};
const { R, L } = ME, TB = ME.tubo, EN = ME.envoltura, AT = ME.atd, HO = ME.hoja, DE = ME.detalle, MN = ME.mano, RDET = DE.RDET;
const Ri = R - EN.t;                       // el rollo, por dentro de la envoltura
const FX = { o: [0, 0, R], a: XD, u: YD, v: ZD };       // el eje del elemento
const FZ = { o: [0, 0, 0], a: ZD, u: XD, v: YD };       // la mesa
const onAxis = (x, r, phi) => [x, r * Math.cos(phi * D2R), R + r * Math.sin(phi * D2R)];

/* ---------- la cámara ---------- */
const W_ = DET ? 320 : 1300, H_ = DET ? 320 : 860;
const cam = { azimuth: ME.AZ, elevation: ME.EL };
const manoDe = (Pm) => manoEnBorde({ P: Pm, borde: [MN.x, 0, 2 * R], hacia: [0, 1, 0], lado: "der", mm: 1, adentro: MN.adentro, alto: MN.alto, inclina: MN.inclina, gira: MN.gira,
  apoyo: (p) => Math.hypot(p[1], p[2] - R) - R });
const EXT = [[-340, 0, R], [-AT.corrido - AT.t, -R, 0], [-AT.corrido - AT.t, -R, 2 * R], [0, HO.y, 0], [L, HO.y, 0], [L + 230, 0, R], [L, -40, 2 * R], [0, -R, 0]];
const PMAIN = k.fitProjection([...EXT, ...manoDe(k.fitProjection(EXT, 1300, 860, { pad: 16, ...cam })).pts], 1300, 860, { pad: 16, ...cam });
const P = DET ? { origin: [W_ / 2, H_ / 2], scale: 1 / Math.sqrt(1.6), azimuth: DE.AZ, elevation: DE.EL } : PMAIN;
const C = X.xCam(P);
const at = (p) => k.iso(p, P);
const Ln = (d, style) => k.lineSvg(d, style);
const V3 = G.viewOf(P), L3 = G.lightOf(P), KS = G.scaleOf(P);
const PHIV = Math.atan2(V3[2], V3[1]) / D2R, PH0 = PHIV - 90, PH1 = PHIV + 90;      // lo que se ve de un cilindro a lo largo de x
const pr = (p) => C.pr(p[0], p[1], p[2]);
const r10 = (v) => { const t = (Math.round(v * 10) / 10).toFixed(1).replace(/\.0$/, ""); return t === "-0" ? "0" : t; };
const pthO = (pts) => pts.map(([x, y], i) => (i ? "L" : "M") + r10(x) + " " + r10(y)).join("");
const pth1 = (pts) => pthO(pts) + "Z";
const p3 = (pts) => pth1(pts.map(pr)), l3 = (pts) => pthO(pts.map(pr));
const BAND = (s) => { const B = [0, 0.2, 0.42, 0.62]; let t = 0; while (t < B.length && s >= B[t]) t++; return t; };
const keyOfN = (n) => { const b = BAND(G.dot3(n, L3)); return b >= 4 ? `<path class="iso-top" d="D"/>` : `<path class="iso-shade" data-shade="${b}" d="D"/>`; };
const smooth = (t) => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
const seg = (a, b, n = 12) => Array.from({ length: n + 1 }, (_, i) => G.lerp3(a, b, i / n));

/* El dibujo va en milímetros; el audit, en centímetros (como el ciclón y la línea de vapor). */
const U = 0.1, CMC = new WeakMap();
function cm(sh) {
  if (!sh || typeof sh !== "object") return sh;
  if (Array.isArray(sh)) return sh.map(cm);
  if (CMC.has(sh)) return CMC.get(sh);
  const sc = (v) => v.map((q) => q * U), out = { ...sh };
  delete out._b; delete out._f;
  if (sh.F) out.F = { ...sh.F, o: sc(sh.F.o) };
  if (sh.kind === "body") out.poly = sh.poly.map(([a, b]) => [a * U, b * U]);
  if (sh.kind === "prism") { out.poly = sh.poly.map(([a, b]) => [a * U, b * U]); out.s0 = sh.s0 * U; out.s1 = sh.s1 * U; }
  if (sh.kind === "box") { out.o = sc(sh.o); out.half = sc(sh.half); }
  if (sh.kind === "ball") { out.o = sc(sh.o); out.r = sh.r * U; }
  if (sh.kind === "tube") { out.points = sh.points.map(sc); out.radii = sh.radii.map((r) => r * U); if (sh.tips) out.tips = sh.tips.map((t) => t && sc(t)); }
  if (sh.cut) out.cut = Array.isArray(sh.cut) ? sh.cut.map(cm) : cm(sh.cut);
  CMC.set(sh, out);
  return out;
}
const PA = { ...P, scale: P.scale / U };
const R_ = A.recorder(PA, { order: [], spring: {} });
const record = (sh) => { R_.solid(cm(sh)); return sh; };
const put = (name, ref, svg, shapes = [], rest = {}) => { R_.put({ piece: "frame", ride: "frame", name, at: ref.map((v) => v * U), svg, shapes: shapes.map(cm), move: [0, 0, 0], ...rest }); };

/* ---------- piezas ---------- */
// una cara plana o un conjunto de caras de una clase, con su contorno
const caras = (d, cls, { n = null, edge = d, tone = "mid" } = {}) => `<g class="iso-solid ${cls}">${n ? keyOfN(n).replace("D", d) : `<path class="iso-shade" data-shade="0" d="${d}"/>`}${edge ? `<path class="iso-line iso-edge" data-tone="${tone}" d="${edge}"/>` : ""}</g>`;
// un prisma (sección en u, v; a lo largo de a)
function fp(name, F, poly, s0, s1, { cls, extra = "", cap = "auto", owner = name, ground, seated, ref = null, tone = "mid" } = {}) {
  const sh = record(A.prism(F, poly, s0, s1, { name, owner, ...(ground ? { ground } : {}), ...(seated ? { seated } : {}) }));
  const cu = poly.reduce((q, p) => q + p[0], 0) / poly.length, cv = poly.reduce((q, p) => q + p[1], 0) / poly.length;
  const c = ref || G.add3(G.add3(G.add3(F.o, G.mul3(F.a, (s0 + s1) / 2)), G.mul3(F.u, cu)), G.mul3(F.v, cv));
  put(name, c, X.prismSvg(C, poly, s0, s1, { F, tone, cls, cap }) + extra, [sh]);
  return sh;
}
const rect = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
// un parche de cilindro alrededor del eje: solo la superficie de afuera, por facetas del mismo tono
function parche(x0, x1, f0, f1, r, cls) {
  const a = Math.max(f0, PH0), b = Math.min(f1, PH1); if (b <= a) return "";
  const n = Math.max(1, Math.ceil((b - a) / 3)), por = new Map();
  let run = null, out = "";
  const flush = () => { if (!run) return; const pts = [...run.f.map((f) => onAxis(x0, r, f)), ...run.f.slice().reverse().map((f) => onAxis(x1, r, f))]; out += run.key.replace("D", p3(pts)); run = null; };
  for (let i = 0; i < n; i++) {
    const fa = a + ((b - a) * i) / n, fb = a + ((b - a) * (i + 1)) / n, m = ((fa + fb) / 2) * D2R;
    const key = keyOfN([0, Math.cos(m), Math.sin(m)]);
    if (!run || run.key !== key) { flush(); run = { key, f: [fa] }; }
    run.f.push(fb);
  }
  flush();
  return `<g class="iso-solid ${cls}" data-seamless="">${out}</g>`;
}
const arco = (x, r, f0, f1, n = 0) => { const m = n || Math.max(4, Math.round(Math.abs(f1 - f0) / 3)); return Array.from({ length: m + 1 }, (_, i) => onAxis(x, r, f0 + ((f1 - f0) * i) / m)); };
const sector = (r0, r1, f0, f1) => { const m = Math.max(6, Math.round(Math.abs(f1 - f0) / 4)), q = (r, i) => { const f = (f0 + ((f1 - f0) * i) / m) * D2R; return [r * Math.cos(f), r * Math.sin(f)]; }; const o = []; for (let i = 0; i <= m; i++) o.push(q(r1, i)); for (let i = m; i >= 0; i--) o.push(q(r0, i)); return o; };
// una flecha: el trazo con su borde blanco y la punta; la forma del audit es el tubo delgado de su recorrido
function trazo(pts, { cls = "agua", w = 2.6, head = 15, hw = 6, punta = true, trazos = false, borde = 2.4 } = {}) {
  const sc = pts.map(at), n = sc.length, b = sc[n - 1];
  let j = n - 2; while (j > 0 && Math.hypot(sc[j][0] - b[0], sc[j][1] - b[1]) < head) j--;
  const a = sc[j], Lh = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ux = (b[0] - a[0]) / Lh, uy = (b[1] - a[1]) / Lh;
  const base = [b[0] - ux * head, b[1] - uy * head], entra = [b[0] - ux * head * 0.8, b[1] - uy * head * 0.8];
  const d = punta ? pthO([...sc.slice(0, j + 1), entra]) : pthO(sc);
  const h = `M${r10(b[0])} ${r10(b[1])}L${r10(base[0] - uy * hw)} ${r10(base[1] + ux * hw)}L${r10(base[0] + uy * hw)} ${r10(base[1] - ux * hw)}Z`;
  return (borde ? `<path class="me-orla${punta ? "" : " me-roma"}" style="stroke-width:${r10(w + borde)}px" d="${d}"/>${punta ? `<path class="me-orla-p" d="${h}"/>` : ""}` : "") +
    `<path class="me-${cls}-f${trazos ? " me-trazos" : ""}" style="stroke-width:${w}px" d="${d}"/>` + (punta ? `<path class="me-${cls}-p" d="${h}"/>` : "");
}
function flecha(name, pts, { r = 4, ...o } = {}) {
  const head = o.head || 15, hw = o.hw || 6, n = pts.length, b = pts[n - 1], sb = at(b), sh = [A.tube(pts, r)];
  if (o.punta !== false) { let j = n - 2; while (j > 0 && Math.hypot(at(pts[j])[0] - sb[0], at(pts[j])[1] - sb[1]) < head * 0.8) j--; sh.push(A.tube([pts[j], b], Math.max(r, Math.min(r * 4, (0.6 * hw) / KS)))); }
  put(name, pts[Math.floor(n / 2)], trazo(pts, o), sh);
}

if (!DET) await principal(); else detalle();

/* ====================================================================
   LA VISTA ENTERA
   ==================================================================== */
async function principal() {
  const ES = ME.espiral, e = ES.sobre, e3 = e / 3, NV = ES.hojas * ES.vueltas;
  const p = (Ri - TB.ro) / (NV + 1), s = p - e;            // el paso entre hojas vecinas y el canal de la malla
  const rc0 = TB.ro + e / 2, rc1 = rc0 + NV * p, GIRO = 360 * ES.vueltas;
  // el centro del sobre de la hoja i (la 0 es la que se desenrolla: llega a φ = 270°), t de 0 (el tubo) a 1 (su borde)
  const brazo = (i, t, dr = 0) => { const f = (270 + (360 * i) / ES.hojas - GIRO + GIRO * t) * D2R, r = rc0 + (rc1 - rc0) * t + dr; return [r * Math.cos(f), R + r * Math.sin(f)]; };
  // el contorno del rollo sin la hoja desenrollada: baja un paso donde ella salió y vuelve al círculo un cuarto de vuelta después
  const rb = (f) => (f >= 0 ? Ri : Ri + (p * f) / 90);
  const CONT = []; for (let f = -90; f <= 270; f += 3) CONT.push([rb(f) * Math.cos(f * D2R), rb(f) * Math.sin(f * D2R)]);
  // la altura del rollo sobre la mesa a una distancia y del eje (abajo, del lado del lector)
  const zRollo = (y) => { let a = -90, b = -20; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (rb(m) * Math.cos(m * D2R) < y) a = m; else b = m; } return R + rb(a) * Math.sin(a * D2R); };

  /* ---------- 1 · la hoja desenrollada, sobre la mesa ---------- */
  const E = HO.e, Y0 = 50, Y1 = HO.y, XM = HO.xm, PG = HO.pega, own = "hoja", YC = 330, CRUZA = [130, 250, 370], TEJ = [600, 735, 870];
  {
    const o = 9, d = p3([[-o, 40, 0], [-o, Y1 + o, 0], [L - 4, Y1 + o, 0], [L + 2, Y1 - 20, 0], [L, 40, 0]]);
    put("sombra.hoja", [L / 2, Y1 / 2, -1], `<path class="me-sombra" d="${d}"/>`, [record(A.prism(FZ, rect(-o, 40, L, Y1 + o), -0.4, -0.1, { name: "sombra.hoja", owner: "mesa", ground: true }))]);
  }
  // lo que sale del rollo, tangente por abajo, hasta quedar plano: de abajo arriba, la malla y el sobre
  const perfil = Array.from({ length: 26 }, (_, i) => (50 * i) / 25).map((y) => {
    const q = smooth(y / 45), z0 = EN.t * (1 - q), z1 = EN.t + s + (E - EN.t - s) * q, z2 = Math.min(4 * E, zRollo(y) - 0.15);
    return { y, z0, z1, z2 };
  });
  perfil.push({ y: Y1, z0: 0, z1: E, z2: 4 * E });
  const capa = (a, b) => [...perfil.map((q) => [q.y, a(q)]), ...perfil.slice().reverse().map((q) => [q.y, b(q)])];
  record(A.prism({ o: [0, 0, 0], a: XD, u: YD, v: ZD }, [...perfil.filter((q) => q.y <= Y0).map((q) => [q.y, q.z0]), ...perfil.filter((q) => q.y <= Y0).reverse().map((q) => [q.y, q.z2])], 0, L, { name: "hoja.salida", owner: own, ground: true }));
  // las cuatro capas, cada una con su escalón en la mitad de la salida
  const ele = (y) => [[0, Y0], [L, Y0], [L, y], [XM, y], [XM, Y1], [0, Y1]];
  const enPlano = (z, pts) => l3(pts.map(([x, y]) => [x, y, z]));
  // la malla: un tejido de hilos a 45° sobre el canal del jugo
  const recorta = (a, b, x0, y0, x1, y1) => { // Liang-Barsky
    let t0 = 0, t1 = 1; const dx = b[0] - a[0], dy = b[1] - a[1];
    for (const [q, m] of [[-dx, a[0] - x0], [dx, x1 - a[0]], [-dy, a[1] - y0], [dy, y1 - a[1]]]) { if (Math.abs(q) < 1e-9) { if (m < 0) return null; continue; } const r = m / q; if (q < 0) { if (r > t1) return null; t0 = Math.max(t0, r); } else { if (r < t0) return null; t1 = Math.min(t1, r); } }
    return [[a[0] + dx * t0, a[1] + dy * t0], [a[0] + dx * t1, a[1] + dy * t1]];
  };
  const red = (x0, y0, x1, y1, z, paso) => { let d = ""; for (const sg of [1, -1]) for (let c = Math.ceil((x0 - 2000) / paso) * paso; c < x1 + 2000; c += paso) { const q = recorta([c, 0], [c + sg * 2000, 2000], x0, y0, x1, y1); if (q && Math.hypot(q[1][0] - q[0][0], q[1][1] - q[0][1]) > 1) d += enPlano(z, q); } return d; };
  fp("hoja.malla", FZ, rect(0, Y0, L, Y1), 0, E, { cls: "me-malla", owner: own, ground: true, extra: `<path class="me-hilo" d="${red(XM, HO.membrana2, L, Y1, E, ME.malla.paso)}"/>`, ref: [L / 2, Y1 / 2, E / 2] });
  // la membrana de abajo: por este lado se ve su soporte poroso (punteado)
  let poros = ""; for (let i = 0, y = HO.tejido + 9; y < HO.membrana2 - 4; y += 13, i++) for (let x = XM + 26 + (i % 2) * 9; x < L - 4; x += 18) { const [a, b] = pr([x, y, 2 * E]); poros += `M${r10(a - 0.8)} ${r10(b)}h1.6`; }
  fp("hoja.membrana-abajo", FZ, ele(HO.membrana2), E, 2 * E, { cls: "me-mem", owner: own, extra: `<path class="me-poro" d="${poros}"/>`, ref: [L / 2, HO.membrana2 / 2, 1.5 * E] });
  // el tejido de permeado, con sus surcos hacia el tubo, y la pega que lo cierra en los bordes
  let surcos = ""; for (let x = XM + 12; x < L; x += 9) surcos += enPlano(3 * E, [[x, HO.membrana], [x, HO.tejido]]);
  fp("hoja.tejido", FZ, [[PG, Y0], [L, Y0], [L, HO.tejido], [XM, HO.tejido], [XM, Y1 - PG], [PG, Y1 - PG]], 2 * E, 3 * E, { cls: "me-tej", owner: own, extra: `<path class="me-surco" d="${surcos}"/>`, ref: [L / 2, HO.tejido / 2, 2.5 * E] });
  fp("hoja.pega", FZ, [[0, Y0], [PG, Y0], [PG, Y1 - PG], [XM, Y1 - PG], [XM, Y1], [0, Y1]], 2 * E, 3 * E, { cls: "me-pega", owner: own, ref: [PG, Y1 / 2, 2.5 * E] });
  {
    // la línea de pega, que se nota por encima de la membrana: una franja en los bordes de lo que queda
    const z = 4 * E, fr = p3([[0, Y0, z], [PG, Y0, z], [PG, Y1 - PG, z], [XM, Y1 - PG, z], [XM, Y1, z], [0, Y1, z]]) + p3([[L - PG, Y0, z], [L, Y0, z], [L, HO.membrana, z], [L - PG, HO.membrana, z]]);
    const li = enPlano(z, [[PG, Y0], [PG, Y1 - PG], [XM, Y1 - PG]]) + enPlano(z, [[L - PG, Y0], [L - PG, HO.membrana]]);
    // el agua, a trazos por debajo de esta membrana, hasta el rollo
    const bajo = [...CRUZA.map((x) => [x, YC - 8]), ...TEJ.map((x) => [x, HO.membrana - 4])].map(([x, y]) => trazo([[x, y, z], [x, 84, z]], { trazos: true, w: 2.8, head: 16, hw: 7, borde: 0 })).join("");
    fp("hoja.membrana-arriba", FZ, ele(HO.membrana), 3 * E, 4 * E, { cls: "me-mem", owner: own, extra: `<path class="me-franja" d="${fr}"/><path class="me-franja-l" d="${li}"/>${bajo}`, ref: [L / 2, HO.membrana / 2, 3.5 * E] });
  }
  // el canto de la hoja en la cara de entrada, desde el rollo hasta su borde
  {
    const f3 = (q, m) => q.z1 + ((q.z2 - q.z1) * m) / 3, yz = (pts) => p3(pts.map(([y, z]) => [0, y, z]));
    const svg = caras(yz(capa((q) => q.z0, (q) => q.z1)), "me-malla") + caras(yz(capa((q) => q.z1, (q) => f3(q, 1))), "me-mem") + caras(yz(capa((q) => f3(q, 1), (q) => f3(q, 2))), "me-pega") + caras(yz(capa((q) => f3(q, 2), (q) => q.z2)), "me-mem");
    put("hoja.canto", [0, 200, 10], svg, [record(A.prism({ o: [0, 0, 0], a: XD, u: YD, v: ZD }, capa((q) => q.z0, (q) => q.z2), -0.3, 0, { name: "hoja.canto", owner: own, ground: true }))]);
  }
  ANCH.MEMBRANA = [745, 440, 2 * E]; ANCH.TEJIDO = [665, 330, 3 * E]; ANCH.MALLA = [815, 585, E];
  ANCH.PEGA = [PG / 2, 430, 4 * E]; ANCH.HOJA = [60, 572, 4 * E];

  /* ---------- 2 · el rollo: su costado (la malla de la última vuelta) y la cara de entrada, con la espiral ---------- */
  {
    // la malla, como hélices a 45° sobre el costado
    let hel = ""; const paso = ME.malla.paso, f0 = PH0 + 0.5, f1 = EN.a1;
    for (const sg of [1, -1]) for (let c = EN.x0 - 400; c < EN.x1 + 400; c += paso) {
      let run = [];
      for (let f = f0; f <= f1 + 1e-9; f += (f1 - f0) / 24) { const x = c + sg * Ri * f * D2R; if (x >= EN.x0 && x <= EN.x1) run.push(onAxis(x, rb(f), f)); }
      if (run.length > 1) hel += l3(run);
    }
    const sh = record(A.prism(FX, CONT, 0, L, { name: "rollo", owner: "rollo", ground: true }));
    put("rollo", [L / 2, 0, R], X.prismSvg(C, CONT, 0, L, { F: FX, tone: "mid", cls: "me-malla", cap: "none" }) + `<path class="me-hilo" d="${hel}"/>`, [sh]);
  }
  {
    const yz = (pts) => p3(pts.map(([y, z]) => [0, y, z])), yzO = (pts) => l3(pts.map(([y, z]) => [0, y, z]));
    const cont = CONT.map(([y, z]) => [y, R + z]);
    let svg = caras(yz(cont), "me-canal", { tone: "mid" });
    // cada sobre: las dos membranas y, en medio, la pega de su borde
    let mem = "", cen = "";
    for (let i = 0; i < ES.hojas; i++) {
      const n = 210, pts = (dr, a = 0) => Array.from({ length: n + 1 - a }, (_, j) => brazo(i, (j + a) / n, dr));
      mem += yz([...pts(e / 2), ...pts(-e / 2).reverse()]); cen += yzO(pts(0));
    }
    svg += `<path class="me-sobre" d="${mem}"/><path class="me-nucleo" style="stroke-width:${r10(e3 * KS * 1.15)}px" d="${cen}"/>`;
    // el camino del agua por la hoja desenrollada, hasta el tubo
    svg += trazo(Array.from({ length: 241 }, (_, j) => { const [y, z] = brazo(0, 1 - j / 240); return [0, y, z]; }), { trazos: true, w: 2.6, borde: 0, punta: false });
    put("rollo.cara", [0, 0, R], svg, [record(A.prism(FX, CONT, -0.3, 0, { name: "rollo.cara", owner: "rollo", ground: true }))]);
  }

  /* ---------- 3 · el tubo de permeado ---------- */
  {
    const n = 40, ng = (r) => Array.from({ length: n }, (_, i) => [r * Math.cos((TAU * i) / n), r * Math.sin((TAU * i) / n)]);
    const x0 = -TB.sale, ri = TB.ro - TB.t, cara = (r) => p3(ng(r).map(([y, z]) => [x0, y, R + z]));
    const svg = X.prismSvg(C, ng(TB.ro), x0, -0.3, { F: FX, tone: "mid", cls: "me-tubo" }) + `<path class="me-boca" d="${cara(ri)}"/>` + `<path class="iso-line iso-edge" data-tone="mid" d="${cara(ri)}"/>`;
    put("tubo", [x0 / 2, 0, R], svg, [record(A.disc(FX, x0, -0.3, TB.ro, { name: "tubo", owner: "rollo", ground: true }))]);
    ANCH.TUBO = onAxis(x0 * 0.55, TB.ro, 60);
  }

  /* ---------- 4 · la envoltura, con su ventana ---------- */
  {
    const { x0, x1, a0, a1 } = EN, cls = "me-env";
    let hel = "";
    const dentro = (x, f) => x >= 0 && x <= L && (f >= a1 || x <= x0 || x >= x1);
    for (const sg of [1, -1]) for (let c = -300; c < L + 300; c += 52) {
      let run = []; const cierra = () => { if (run.length > 1) hel += l3(run); run = []; };
      for (let f = Math.max(PH0, a0) + 0.4; f <= PH1 - 0.4; f += 2) { const x = c + sg * 52 * (f / 45); if (dentro(x, f)) run.push(onAxis(x, R, f)); else cierra(); }
      cierra();
    }
    const svg = parche(0, L, a1, 270, R, cls) + parche(0, x0, a0, a1, R, cls) + parche(x1, L, a0, a1, R, cls) + `<path class="me-fibra" d="${hel}"/>`
      // el canto: en la cara de entrada, en el borde de la ventana que mira a la entrada y en el de arriba
      + caras(p3([...arco(0, R, a0, 270), ...arco(0, Ri, 270, a0)]), "me-env-c")
      + caras(p3([...arco(x1, R, PH0 - 3, a1), ...arco(x1, Ri, a1, PH0 - 3)]), "me-env-c")
      + caras(p3([onAxis(x0, R, a1), onAxis(x1, R, a1), onAxis(x1, Ri, a1), onAxis(x0, Ri, a1)]), "me-env-c")
      + Ln(l3(arco(x0, R, PH0, a1)) + l3([onAxis(0, R, PH1), onAxis(L, R, PH1)]) + l3([onAxis(0, R, PH0), onAxis(x0, R, PH0)]) + l3([onAxis(x1, R, PH0), onAxis(L, R, PH0)]) + l3(arco(L, R, PH0, PH1)), { tone: "mid", className: "iso-edge" });
    const sh = [A.prism(FX, sector(Ri, R, a1, 270), 0, L, { name: "envoltura", owner: "rollo", ground: true }), A.prism(FX, sector(Ri, R, a0, a1), 0, x0, { name: "envoltura.entrada", owner: "rollo", ground: true }), A.prism(FX, sector(Ri, R, a0, a1), x1, L, { name: "envoltura.salida", owner: "rollo", ground: true })];
    sh.forEach(record);
    // al orden de pintura van solo las partes que se dibujan: lo que mira al lector y el canto de la cara de entrada
    const ve = (f0, f1, xa, xb) => A.prism(FX, sector(Ri, R, f0, f1), xa, xb, { name: "envoltura", owner: "rollo" });
    put("envoltura", [L / 2, 30, 2 * R], svg, [ve(a1, PH1, 0, L), ve(PH0, a1, 0, x0), ve(PH0, a1, x1, L), ve(a0, 270, 0, 0.5)]);
    ANCH.ENVOLTURA = onAxis(330, R, 96);
  }

  /* ---------- 5 · los dispositivos antitelescopio ---------- */
  const rueda = (x0, x1, name) => {
    // una sola pieza moldeada: el aro, el cubo y los radios; las ventanas dejan ver las paredes de adentro
    const nA = 96, ng = (r, n) => Array.from({ length: n }, (_, i) => [r * Math.cos((TAU * i) / n), r * Math.sin((TAU * i) / n)]);
    const huecos = [ng(AT.rb, 32)];
    for (let i = 0; i < AT.n; i++) {
      const f0 = (TAU * i) / AT.n, f1 = (TAU * (i + 1)) / AT.n, m = AT.w / 2, pts = [], a = (r) => Math.asin(m / r);
      const arcoDe = (r, fa, fb, n) => { for (let j = 0; j <= n; j++) { const f = fa + ((fb - fa) * j) / n; pts.push([r * Math.cos(f), r * Math.sin(f)]); } };
      arcoDe(AT.ra, f0 + a(AT.ra) + 0.05, f1 - a(AT.ra) - 0.05, 12);
      { const r = AT.ra - 4.5; pts.push([r * Math.cos(f1 - a(r)), r * Math.sin(f1 - a(r))]); }
      { const r = AT.rc + 3; pts.push([r * Math.cos(f1 - a(r)), r * Math.sin(f1 - a(r))]); }
      arcoDe(AT.rc, f1 - a(AT.rc) - 0.12, f0 + a(AT.rc) + 0.12, 4);
      { const r = AT.rc + 3; pts.push([r * Math.cos(f0 + a(r)), r * Math.sin(f0 + a(r))]); }
      { const r = AT.ra - 4.5; pts.push([r * Math.cos(f0 + a(r)), r * Math.sin(f0 + a(r))]); }
      huecos.push(pts);
    }
    const w = (x, [y, z]) => [x, y, R + z];
    // las paredes de adentro que miran al lector: la normal va hacia el hueco
    const par = [];
    for (const h of huecos) {
      let ar = 0; h.forEach(([y, z], i) => { const q = h[(i + 1) % h.length]; ar += y * q[1] - q[0] * z; });
      const sg = ar > 0 ? -1 : 1;
      h.forEach((a, i) => { const b = h[(i + 1) % h.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, n = [0, (sg * (b[1] - a[1])) / l, (-sg * (b[0] - a[0])) / l]; if (G.dot3(n, V3) > 1e-6) par.push({ n, q: [w(x0, a), w(x0, b), w(x1, b), w(x1, a)], d: G.dot3(w(x0, a), V3) }); });
    }
    par.sort((a, b) => a.d - b.d);
    let svg = `<g class="iso-solid me-atd" data-seamless="">` + par.map((q) => keyOfN(q.n).replace("D", p3(q.q))).join("") + `<path class="iso-line iso-edge" data-tone="mid" d="${huecos.map((h) => p3(h.map((q) => w(x1, q)))).join("")}"/>` + "</g>";
    // la línea de atrás de las ventanas se tapa con las paredes: solo queda donde se ve por el hueco
    svg = svg.replace(/<path class="iso-line iso-edge"[^>]*\/>/, "");
    const ext = X.prismSvg(C, ng(R, nA), x0, x1, { F: FX, tone: "mid", cls: "me-atd", cap: "none" });
    const front = p3(ng(R, nA).map((q) => w(x0, q))) + huecos.map((h) => p3(h.map((q) => w(x0, q)))).join("");
    const n = [-1, 0, 0];
    svg += ext + `<g class="iso-solid me-atd"><path class="iso-shade" data-shade="${Math.min(3, BAND(G.dot3(n, L3)))}" fill-rule="evenodd" d="${front}"/><path class="iso-line iso-edge" data-tone="mid" d="${front}"/></g>`;
    // la ranura del sello, en el canto
    const xm = (x0 + x1) / 2; svg += Ln(l3(arco(xm - 3, R, PH0, PH1)) + l3(arco(xm + 3, R, PH0, PH1)), { tone: "mid" });
    const own = name, sh = [A.ring(FX, x0, x1, AT.ra, R, { name: `${name}.aro`, owner: own, ground: true }), A.ring(FX, x0, x1, AT.rb, AT.rc, { name: `${name}.cubo`, owner: own, ground: true })];
    for (let i = 0; i < AT.n; i++) { const f = (TAU * i) / AT.n, u = [0, Math.cos(f), Math.sin(f)], v = [0, -Math.sin(f), Math.cos(f)]; sh.push(A.orientedBox(G.add3([xm, 0, R], G.mul3(u, (AT.ra + AT.rc) / 2)), [XD, u, v], [(x1 - x0) / 2, (AT.ra - AT.rc) / 2, AT.w / 2], { name: `${name}.radio${i}`, owner: own, ground: true })); }
    sh.forEach(record);
    put(name, [xm, 0, R], svg, sh);
  };
  const xa1 = -AT.corrido, xa0 = xa1 - AT.t;
  rueda(xa0, xa1, "atd.entrada");
  {
    const n = 96, ng = Array.from({ length: n }, (_, i) => [R * Math.cos((TAU * i) / n), R * Math.sin((TAU * i) / n)]), x0 = L + 0.3, x1 = L + AT.t;
    const xm = (x0 + x1) / 2;
    put("atd.salida", [xm, 0, R], X.prismSvg(C, ng, x0, x1, { F: FX, tone: "mid", cls: "me-atd" }) + Ln(l3(arco(xm - 3, R, PH0, PH1)) + l3(arco(xm + 3, R, PH0, PH1)), { tone: "mid" }), [record(A.disc(FX, x0, x1, R, { name: "atd.salida", owner: "atd.salida", ground: true }))]);
  }
  // el corrimiento: dos líneas finas entre el dispositivo y la cara
  for (const [nm, f] of [["arriba", PH1], ["abajo", PH0]]) { const q = [onAxis(xa1, R, f), onAxis(0, R, f)]; put(`corrimiento.${nm}`, onAxis(xa1 / 2, R, f), `<path class="me-corrido" d="${l3(q)}"/>`, [A.tube(q, 1)]); }
  ANCH.ATD = onAxis(xa0, (AT.ra + R) / 2, 118);

  /* ---------- 6 · los recorridos ---------- */
  // el jugo: entra por las ventanas del dispositivo a los canales de la cara
  [[164, 64], [5, 55], [-78, 73.5]].forEach(([f, r], i) => {
    flecha(`jugo.entra${i}a`, seg(onAxis(i ? -290 : -325, r, f), onAxis(xa1 - 1, r, f)), { cls: "jugo", punta: false, r: 1.5, w: 3.4 });
    flecha(`jugo.entra${i}b`, seg(onAxis(xa1 + 1, r, f), onAxis(-5, r, f)), { cls: "jugo", r: 1.5, w: 3.4, head: 17, hw: 7.5 });
  });
  ANCH.ENTRADA = onAxis(-268, 73.5, -78);
  // corre derecho sobre la hoja desenrollada
  flecha("jugo.hoja0", seg([26, 545, 4 * E + 6], [452, 545, 4 * E + 6], 24), { cls: "jugo", w: 4, head: 22, hw: 9 });
  flecha("jugo.hoja1", seg([520, 555, E + 6], [L - 14, 555, E + 6], 24), { cls: "jugo", w: 4, head: 22, hw: 9 });
  // y sale por la otra cara, más concentrado
  flecha("concentrado", seg(onAxis(L + AT.t + 4, 40, 100), onAxis(L + 205, 40, 100)), { cls: "conc", w: 4, head: 22, hw: 9 });
  ANCH.CONCENTRADO = onAxis(L + 150, 40, 100);
  // el agua: cruza la membrana…
  CRUZA.forEach((x, i) => {
    flecha(`agua.cruza${i}`, seg([x, YC, 100], [x, YC, 4 * E + 1]), { w: 4, head: 20, hw: 8.5 });
  });
  // …y camina por dentro de la hoja, hacia el tubo
  TEJ.forEach((x, i) => {
    flecha(`agua.tejido${i}`, seg([x, 352, 3 * E + 6], [x, 238, 3 * E + 6]), { w: 4, head: 21, hw: 9, r: 1.5 });
  });
  // …y sale por el extremo del tubo
  flecha("agua.salea", seg(onAxis(-TB.sale - 2, 0, 0), onAxis(xa0 + 11, 0, 0)), { punta: false, w: 5, r: 1.5 });
  flecha("agua.saleb", seg(onAxis(xa0 + 10, 0, 0), onAxis(-345, 0, 0)), { r: 1.5, w: 5, head: 25, hw: 10.5 });
  ANCH.SALIDA = onAxis(-312, 0, 0);

  /* ---------- 7 · la mano de referencia ---------- */
  {
    const m = manoDe(P);
    m.shapes.forEach(record);
    put("mano", m.ref, m.svg, m.shapes);
    ANCH.MANO = m.anclas.MANO;
  }
}

/* ====================================================================
   EL CÍRCULO DE LAS CAPAS
   ==================================================================== */
function detalle() {
  const D = DE.fondo, YM = 340, t2 = DE.tejido / 2, s2 = t2 + DE.soporte, h = s2 + DE.densa, zc = h + DE.canal;       // de media hoja a la hoja vecina
  const FD = { o: [0, 0, 0], a: XD, u: YD, v: ZD }, CX = 0.5, own = "hojas";
  const cara = (y0, y1, z0, z1, x = 0) => [[x, y0, z0], [x, y1, z0], [x, y1, z1], [x, y0, z1]];
  // una hoja: capa densa, soporte, tejido, soporte, capa densa
  const hoja = (z, nombre) => {
    const capas = [["densa-abajo", -h, -s2, "me-densa"], ["soporte-abajo", -s2, -t2, "me-mem"], ["tejido", -t2, t2, "me-tej"], ["soporte-arriba", t2, s2, "me-mem"], ["densa-arriba", s2, h, "me-densa"]];
    for (const [nm, a, b, cls] of capas) {
      let extra = "";
      if (cls === "me-mem") { let d = ""; for (let i = 0, zz = a + 4.6; zz < b - 2; zz += 4.9, i++) for (let y = -YM + 3 + (i % 2) * 5; y < YM; y += 10) { const [px, py] = pr([0, y, z + zz]); d += `M${r10(px - 0.8)} ${r10(py)}h1.6`; } extra = `<path class="me-poro" d="${d}"/>`; }
      if (cls === "me-tej") { let d = ""; for (let y = -YM + 8; y < YM; y += 17) { const q = Array.from({ length: 14 }, (_, i) => { const f = (TAU * i) / 14; return pr([0, y + 5.4 * Math.cos(f), z + 9.5 * Math.sin(f)]); }); d += pth1(q); } extra = `<path class="me-hebra" d="${d}"/>`; }
      if (nm === "densa-arriba") extra += caras(p3([[0, -YM, z + b], [0, YM, z + b], [D, YM, z + b], [D, -YM, z + b]]), "me-canal");
      fp(`${nombre}.${nm}`, FD, rect(-YM, z + a, YM, z + b), 0, D, { cls, extra, owner: own, ground: true });
    }
  };
  hoja(-(h + zc), "hoja-vecina-abajo"); hoja(0, "hoja"); hoja(h + zc, "hoja-vecina-arriba");
  // los hilos de la malla: dos por canal, uno apoyado en cada hoja, cruzados a 45°, cortados por el plano del corte
  const hilo = (nombre, y0, z, sg) => {
    const r = DE.hilo / 2, q = Math.SQRT1_2, F = { o: [0, y0, z], a: [q, sg * q, 0], u: [-sg * q, q, 0], v: ZD };
    // el cilindro, cortado por x = 0 (el corte es una elipse de semiejes r·√2 y r)
    const n = 48, Lh = Math.min(D / q, (sg > 0 ? YM - y0 : YM + y0) / q) - r, p0 = [], p1 = [], ns = [];
    for (let i = 0; i <= n; i++) {
      const f = (TAU * i) / n, d = G.add3(G.mul3(F.u, r * Math.cos(f)), [0, 0, r * Math.sin(f)]), t0 = -d[0] / q;
      p0.push(G.add3(G.add3(F.o, d), G.mul3(F.a, t0))); p1.push(G.add3(G.add3(F.o, d), G.mul3(F.a, Lh))); ns.push(G.add3(G.mul3(F.u, Math.cos(f + PI / n)), [0, 0, Math.sin(f + PI / n)]));
    }
    let lado = "", run = null; const flush = () => { if (run) lado += run.key.replace("D", p3([...run.a, ...run.b.slice().reverse()])); run = null; };
    for (let i = 0; i < n; i++) { if (G.dot3(ns[i], V3) <= 0) { flush(); continue; } const key = keyOfN(ns[i]); if (!run || run.key !== key) { flush(); run = { key, a: [p0[i]], b: [p1[i]] }; } run.a.push(p0[i + 1]); run.b.push(p1[i + 1]); }
    flush();
    const vis = ns.map((m) => G.dot3(m, V3) > 0); let sil = "";
    for (let i = 0; i < n; i++) if (vis[i] !== vis[(i + n - 1) % n]) sil += l3([p0[i], p1[i]]);
    const svg = `<g class="iso-solid me-hebra-m" data-seamless="">${lado}</g>` + Ln(sil, { tone: "mid", className: "iso-edge" }) + caras(p3(p0.slice(0, n)), "me-hebra-c");
    const pts = [G.add3(F.o, G.mul3(F.a, r * 1.02)), G.add3(F.o, G.mul3(F.a, Lh))];
    put(nombre, G.lerp3(pts[0], pts[1], 0.3), svg, [record(A.disc(F, r * 1.02, Lh, r - 0.05, { name: nombre, owner: own, ground: true }))]);
  };
  const r = DE.hilo / 2;
  hilo("malla.arriba-1", 85, h + r + 0.2, -1); hilo("malla.arriba-2", 0, zc - r - 0.2, 1);
  hilo("malla.abajo-1", 62, -zc + r + 0.2, -1); hilo("malla.abajo-2", 78, -h - r - 0.2, 1);
  // la película: en el corte, el jugo más concentrado junto a cada membrana
  const N = 5, pel = DE.pelicula;
  for (const [nm, zm, sg] of [["pelicula.arriba", h, 1], ["pelicula.abajo", -h, -1], ["pelicula.vecina-abajo", -zc, 1], ["pelicula.vecina-arriba", zc, -1]]) {
    let svg = ""; for (let i = 0; i < N; i++) svg += `<path class="me-pel" d="${p3(cara(-YM, YM, zm, zm + (sg * pel * (i + 1)) / N))}"/>`;
    put(nm, [-CX, 0, zm + (sg * pel) / 2], svg, [record(A.prism(FD, rect(-YM, Math.min(zm, zm + sg * pel), YM, Math.max(zm, zm + sg * pel)), -2 * CX, -CX, { name: nm, owner: "corte", ground: true }))]);
  }
  // el jugo corre hacia el fondo; el agua cruza las dos membranas y se va por el tejido hacia el tubo
  const xf = -4;
  flecha("d.jugo-arriba", seg([xf, -108, h + 40], [122, -108, h + 40]), { cls: "jugo", w: 4, head: 19, hw: 8.5, r: 1 });
  flecha("d.jugo-abajo", seg([xf, -92, -h - 72], [122, -92, -h - 72]), { cls: "jugo", w: 4, head: 19, hw: 8.5, r: 1 });
  for (const y of [-72, 16, 124]) flecha(`d.agua-baja${y}`, seg([xf, y, h + 24], [xf, y, t2 - 5]), { w: 3, head: 12, hw: 5.5, r: 1 });
  for (const y of [-104, 4, 126]) flecha(`d.agua-sube${y}`, seg([xf, y, -h - 24], [xf, y, -t2 + 5]), { w: 3, head: 12, hw: 5.5, r: 1 });
  flecha("d.agua-tubo", seg([xf - 1, 112, 0], [xf - 1, -132, 0]), { w: 4.4, head: 20, hw: 9, r: 1 });
  ANCH.D_CANAL = [xf, -92, h + 64]; ANCH.D_PELICULA = [xf, 20, -h - 5]; ANCH.D_DENSA = [xf, 58, -h + 2.4]; ANCH.D_SOPORTE = [xf, 106, -t2 - 9];
}

/* ---------- orden y salida ---------- */
if (process.env.ME_ITEM) {
  for (const nm of process.env.ME_ITEM.split(",")) {
    const me = R_.items.find((it) => it.name === nm);
    for (const it of R_.items) {
      if (it === me) continue;
      const o = A.overlapsOf([me, it], PA, { step: STEP });
      for (const pp of o.pairs) console.log(nm, "|", it.name, "  ", pp.front.map((f) => f.area.toFixed(1) + (f.at ? " @" + f.at.map((v) => v.toFixed(1)).join(",") : "")).join(" / "));
    }
  }
  process.exit(0);
}
const t0 = Date.now();
if (!FAST) { A.settle(R_, PA, { step: STEP }); console.log("orden:", ((Date.now() - t0) / 1000).toFixed(1), "s"); }
R_.items.sort((a, b) => a.key - b.key);

const shades = (f, t, s) => `--anatomy-paper:${f};--anatomy-face:${f};--anatomy-top:${t};--anatomy-shade-0:${s[0]};--anatomy-shade-1:${s[1]};--anatomy-shade-2:${s[2]};--anatomy-shade-3:${s[3]}`;
const flat = (c) => shades(c, c, [c, c, c, c]);
const ACERO = ["#EEF0F2", "#F7F8F9", ["#C9CED3", "#D6DADE", "#E1E4E7", "#ECEEF0"]];
const PINT = ["#E4E8EA", "#EDF0F1", ["#C7CDD1", "#D0D5D8", "#D8DCDF", "#DFE2E4"]];
const VIDR = ["#F1F6FA", "#F7FBFD", ["#DFE9F1", "#E6EEF4", "#ECF2F7", "#F1F6FA"]];
const AGUA = ["#E4EEF7", "#EEF4FA", ["#BCD0E6", "#C9D9EB", "#D6E3F1", "#DDE8F4"]];
const JUGO = ["#F3E9BE", "#F7F0D2", ["#E3CF7A", "#E8D78E", "#EDDFA3", "#F0E4B0"]];
const CAUC = ["#5D666E", "#6B747C", ["#3E464D", "#475057", "#505960", "#576067"]];
const CSS = `.me-malla{${shades(...JUGO)}}.me-canal{${flat("#F3E9BE")}}.me-mem{${shades(...PINT)}}.me-tej{${shades(...AGUA)}}.me-pega{${shades(...CAUC)}}
.me-env{${shades(...VIDR)}}.me-env-c{${flat("#DFE9F1")}}.me-atd{${shades(...ACERO)}}.me-tubo{${shades(...ACERO)}}
.me-hilo{fill:none;stroke:#B08A1E;stroke-width:.8px}.me-surco{fill:none;stroke:#8FB0CF;stroke-width:.9px}.me-poro{fill:none;stroke:#8A96A3;stroke-width:1.6px;stroke-linecap:round}
.me-sobre{fill:#C7CDD1;stroke:#8A96A3;stroke-width:.4px}.me-nucleo{fill:none;stroke:#3E464D}.me-franja{fill:#5D666E;fill-opacity:.3}.me-franja-l{fill:none;stroke:#525C64;stroke-width:.7px;stroke-dasharray:5 3}
.me-boca{fill:#BCD0E6}.me-fibra{fill:none;stroke:#AEC3D6;stroke-width:1px}.me-corrido{fill:none;stroke:#525C64;stroke-width:.8px;stroke-dasharray:7 4}
.me-sombra{fill:#19222F;fill-opacity:.08;stroke:none}
.me-orla{fill:none;stroke:#FFFFFF;stroke-linecap:round;stroke-linejoin:round}.me-orla-p{fill:#FFFFFF;stroke:#FFFFFF;stroke-width:2.4px;stroke-linejoin:round}
.me-jugo-f{fill:none;stroke:#B08A1E;stroke-linecap:round;stroke-linejoin:round}.me-jugo-p{fill:#B08A1E;stroke:none}
.me-conc-f{fill:none;stroke:#7A5634;stroke-linecap:round;stroke-linejoin:round}.me-conc-p{fill:#7A5634;stroke:none}
.me-agua-f{fill:none;stroke:#2E5E9E;stroke-linecap:round;stroke-linejoin:round}.me-agua-p{fill:#2E5E9E;stroke:none}.me-trazos{stroke-dasharray:9 7}
.me-densa{${flat("#3E464D")}}.me-hebra{fill:#EEF4FA;stroke:#8FB0CF;stroke-width:.7px}.me-hebra-m{${shades("#D9BE62", "#EDDFA3", ["#C4A447", "#D0B45C", "#D9C170", "#E2CE86"])}}.me-hebra-c{${flat("#E8D78E")}}
.me-pel{fill:#7A5634;fill-opacity:.17}.me-roma{stroke-linecap:butt}
.me-det-fondo{fill:#F3E9BE;stroke:none}.me-det-marco{fill:none;stroke:#525C64;stroke-width:1px}
.me-items .me-hilo,.me-items .me-surco,.me-items .me-poro,.me-items .me-fibra,.me-items .me-nucleo,.me-items .me-sobre,.me-items .me-hebra,.me-items .me-orla,.me-items .me-orla-p,.me-items .me-jugo-f,.me-items .me-conc-f,.me-items .me-agua-f{vector-effect:none}
${CSS_PERSONA}`;
const groups = R_.items.map((item) => `<g class="it" data-name="${item.name}">${item.svg}</g>`);
function compact(svgText) {
  const num = (v) => { let t = (Math.round(v * 10) / 10).toFixed(1).replace(/\.0$/, ""); if (t === "-0") t = "0"; return t.replace(/^(-?)0\./, "$1."); };
  const cat = (list) => list.reduce((acc, t) => (!acc ? t : t.startsWith("-") || (t.startsWith(".") && /\.\d*$/.test(acc) && !/[a-z]$/i.test(acc)) ? acc + t : /[a-z]$/i.test(acc) ? acc + t : acc + " " + t), "");
  return svgText.replace(/ d="([MLZ0-9.\s,-]+)"/g, (whole, d) => {
    const tok = d.match(/[MLZ]|-?\d*\.?\d+(?:e-?\d+)?/g);
    if (!tok) return whole;
    const subs = []; let cur = null, cmd = "";
    for (let i = 0; i < tok.length; ) {
      const t = tok[i];
      if (t === "M") { cmd = "M"; i++; continue; }
      if (t === "L") { cmd = "L"; i++; continue; }
      if (t === "Z") { if (cur) cur.closed = true; cur = null; i++; continue; }
      const pnt = [Math.round(Number(t) * 10) / 10, Math.round(Number(tok[i + 1]) * 10) / 10]; i += 2;
      if (cmd === "M" || !cur) { cur = { pts: [pnt], closed: false }; subs.push(cur); cmd = "L"; } else cur.pts.push(pnt);
    }
    let out = "", cx = 0, cy = 0;
    subs.forEach((sp, k2) => {
      const [x0, y0] = sp.pts[0];
      out += k2 === 0 ? "M" + cat([num(x0), num(y0)]) : "m" + cat([num(x0 - cx), num(y0 - cy)]);
      cx = x0; cy = y0;
      if (sp.pts.length > 1) {
        const ds = [];
        for (let j = 1; j < sp.pts.length; j++) { ds.push(num(sp.pts[j][0] - cx), num(sp.pts[j][1] - cy)); cx = sp.pts[j][0]; cy = sp.pts[j][1]; }
        out += "l" + cat(ds);
      }
      if (sp.closed) { out += "z"; cx = x0; cy = y0; }
    });
    return ` d="${out}"`;
  });
}
const svg = DET
  ? k.figureSvg({ width: W_, height: H_, label: "Las capas de la hoja, ampliadas", body: [`<style>${CSS}</style><defs><clipPath id="meDet"><circle cx="${W_ / 2}" cy="${H_ / 2}" r="${RDET}"/></clipPath></defs><g class="me-items" clip-path="url(#meDet)"><circle class="me-det-fondo" cx="${W_ / 2}" cy="${H_ / 2}" r="${RDET}"/>${groups.join("")}</g><circle class="me-det-marco" cx="${W_ / 2}" cy="${H_ / 2}" r="${RDET}"/>`] })
  : k.figureSvg({ width: W_, height: H_, label: "Elemento de ósmosis inversa en espiral", body: [`<style>${CSS}</style><g class="me-items">${groups.join("")}</g>`] });
const OUTD = join(HERE, "out");
mkdirSync(OUTD, { recursive: true });
const svgOut = compact(svg);
const base = DET ? "detalle" : "fig";
writeFileSync(join(OUTD, `${base}.svg`), svgOut);
writeFileSync(join(OUTD, "fig.css"), k.ISO_CSS);
writeFileSync(join(OUTD, DET ? "preview-detalle.html" : "preview.html"), k.pageHtml({ title: "Elemento en espiral", theme: "light", width: DET ? 400 : W_, body: `<div class="iso-stage">${svgOut}</div>`, script: "" }));
console.log("items", R_.items.length, "scale", KS.toFixed(4), "svg", Math.round(svgOut.length / 1024), "KB");
writeFileSync(join(OUTD, `${base}_data.json`), JSON.stringify({ P, W: W_, H: H_, ANCLAS: ANCH, CDET: DE.marca, RMARCA: DE.rmarca, RDET }));
if (!FAST) A.auditOrExit(R_, PA, { crowd: [] });
