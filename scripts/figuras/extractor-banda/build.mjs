/* ====================================================================
   Extractor de percolación de banda en isométrico (skill anatomy), para el capítulo 41 del libro de operaciones unitarias.
   Concepto: la hojuela entra por la tolva de la izquierda y va sobre una banda perforada hacia la derecha; el hexano
   limpio entra en la última sección y va, sección por sección, hacia la izquierda: lo que baja por el lecho cae en la
   tolva de su sección y la bomba lo sube al distribuidor de la sección anterior. Después de la última sección el lecho
   escurre sin riego, y el raspador rotatorio desmorona su frente sobre la tolva de descarga.
   Corte: se quitó toda la pared larga que mira al lector (y > 0), con la mitad de adelante del techo, por un plano
   vertical a ras de la cara del lecho; la máquina va interrumpida entre las secciones 2 y 6.
   Uso: node build.mjs [--audit] [--fast]     la vista (out/fig.svg)
        node detalle.mjs [--audit] [--fast]   el círculo con las hojuelas del lecho escurrido (out/detalle.svg)
   (EB_PER="x,y,rumbo" prueba otro lugar para la persona; EB_ITEM="pieza" lista lo que se cruza con una pieza en pantalla)
   Unidades: 1 = 1 mm. Medidas en geo.mjs.
   ==================================================================== */
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
const HERE = dirname(fileURLToPath(import.meta.url));
const KIT = process.env.ANATOMY_KIT || fileURLToPath(new URL("../../../.claude/skills/anatomy", import.meta.url));
const k = await import(KIT + "/kit/iso-kit.mjs");
const G = await import(KIT + "/kit/lathe.mjs");
const { tubePieces, tubeSvg } = await import(KIT + "/kit/tube.mjs");
const A = await import(KIT + "/kit/audit.mjs");
const X = await import(join(HERE, "xprism.mjs"));
const GEO = await import(join(HERE, "geo.mjs"));
const { personaDePie, CSS_PERSONA } = await import(join(HERE, "../persona.mjs"));
const FAST = process.argv.includes("--fast");
const STEP = Number(process.env.EB_STEP || 0.25);
const { EB, DN, x0Sec, RX } = GEO;
const { AZ, EL, W, H } = EB;
const XD = [1, 0, 0], YD = [0, 1, 0], ZD3 = [0, 0, 1];
const D2R = Math.PI / 180, PI = Math.PI, TAU = 2 * Math.PI;
const ANCH = {};                                                  // los puntos de los rótulos del libro (libro.mjs)

/* ---------- lugares que se usan en varias partes ---------- */
const { yb, yw, t: TH, zf: ZF, zr: ZR, yr: YR } = EB;
const BT = EB.belt, BD = EB.bed, HP = EB.hop, PM = EB.pump, PI_ = EB.pipe, RK = EB.rake, DS = EB.dist, FE = EB.feed, SC = EB.scr, DC = EB.dis;
const xl0 = EB.L.x0, xl1 = EB.L.x1, xr0 = EB.R.x0, xr1 = EB.R.x1;
const yo = yw - TH;                                               // la cara de afuera de la pared de atrás
const SL = EB.sec.L;

/* ---------- la cámara ---------- */
const EXT = [];
for (const y of [yo, 0]) EXT.push([xl0, y, 0], [xl0, y, ZR + 30], [xr1, y, 0], [xr1, y, ZR + 30]);
EXT.push([-25, yb, FE.zTop + 380], [925, yb, FE.zTop], [-950, PI_.y, PI_.zLow], [-950, PI_.y, PI_.zLow - 200]);
EXT.push([EB.persona.x, EB.persona.y, 0], [EB.persona.x + 200, EB.persona.y + 100, 0], [RX(16950), -400, 150], [RX(13250), 560, 0]);
EXT.push([x0Sec(6) + DS.dx, PI_.y, 4900], [EB.vapor.x, EB.vapor.y, 4700]);
const P = k.fitProjection(EXT, W, H, { pad: 10, azimuth: AZ, elevation: EL });
const C = X.xCam(P);
const at = (p) => k.iso(p, P);
const S = (paths, style) => k.solidSvg(paths, style);
const Ln = (d, style) => k.lineSvg(d, style);
const Dots = (points, style) => k.dotsSvg(points, style);
const path3 = (points, closed = false) => k.pathOf(points.map(at), closed);
const V3 = G.viewOf(P), L3 = G.lightOf(P);

/* El dibujo va en milímetros; el audit, en centímetros (como el extractor): cm() pasa cada forma registrada a
   centímetros (con sus cortes) y PA es la misma cámara con la escala por 10. */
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
  if (sh.kind === "ball") { out.o = sc(sh.o); out.r = sh.r * U; if (sh.flats) out.flats = sh.flats.map(([a, b, c, d]) => [a, b, c, d * U]); }
  if (sh.kind === "tube") { out.points = sh.points.map(sc); out.radii = sh.radii.map((r) => r * U); if (sh.tips) out.tips = sh.tips.map((t) => t && sc(t)); }
  if (sh.cut) out.cut = Array.isArray(sh.cut) ? sh.cut.map(cm) : cm(sh.cut);
  CMC.set(sh, out);
  return out;
}
const PA = { ...P, scale: P.scale / U };
const R_ = A.recorder(PA, { order: [], spring: {} });
const record = (sh) => { R_.solid(cm(sh)); return sh; };
const put = (name, ref, svg, shapes = [], rest = {}) => R_.put({ piece: "frame", ride: "frame", name, at: ref.map((v) => v * U), svg, shapes: shapes.map(cm), move: [0, 0, 0], ...rest });
const wrap = (body, cls) => (cls ? `<g class="${cls}">${body}</g>` : body);
function box(name, [x0, y0, z0], [x1, y1, z1], style = {}, { r = 0.4, steps = 2, bevel = 0, extra = "", ground, owner, cls = "", inner = "" } = {}) {
  const plan = { x: x0, y: y0, w: x1 - x0, d: y1 - y0, r };
  const shape = record(A.slab(plan, z0, z1 - z0, { name, ground, owner }, steps));
  put(name, [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], wrap(S(k.slabOf(plan, z0, z1 - z0, P, steps, bevel), { tone: "mid", inner, ...style }) + extra, cls), [shape]);
  return shape;
}
// prisma en un marco cualquiera (sección en u, v; a lo largo de a)
function fp(name, F, poly, s0, s1, style = {}, { extra = "", skip = null, cls = "", cut = null, ref = null, cap = "auto", owner, ground, shapes = null, rec = true } = {}) {
  const sh = A.prism(F, poly, s0, s1, { name, owner, ...(cut ? { cut } : {}), ...(ground ? { ground } : {}) });
  const shape = rec ? record(sh) : sh;
  const cu = poly.reduce((q, p) => q + p[0], 0) / poly.length, cv = poly.reduce((q, p) => q + p[1], 0) / poly.length;
  const centre = ref || G.add3(G.add3(G.add3(F.o, G.mul3(F.a, (s0 + s1) / 2)), G.mul3(F.u, cu)), G.mul3(F.v, cv));
  put(name, centre, X.prismSvg(C, poly, s0, s1, { F, tone: "mid", ...style, skip, cls, cap }) + extra, shapes || [shape]);
  return shape;
}
function turned(name, F, profile, style = {}, { extra = "", rims, owner, smooth, steps, bevel = 0, cls = "", cut = null, inner = "", hole = null } = {}) {
  const opts = { bevel, ...(rims ? { rims } : {}), ...(smooth !== undefined ? { smooth } : {}), ...(steps ? { steps } : {}), ...(hole ? { hole } : {}) };
  const paths = G.solidOf(profile, F, P, opts);
  const mid = (profile[0][0] + profile[profile.length - 1][0]) / 2;
  // un anillo (con hole) se registra tal como es, sin cerrarlo al eje, y su relleno deja ver por el hueco
  const meta = { name, owner, ...(cut ? { cut } : {}) };
  const shape = record(hole ? A.body(F, profile.map(([s, r]) => [s, r]), meta) : A.solid(F, profile, meta));
  let body = S(paths, { tone: "mid", inner, ...style });
  if (hole) body = body.replace('<g class="iso-solid"', '<g class="iso-solid" fill-rule="evenodd"');
  put(name, G.add3(F.o, G.mul3(F.a, mid)), wrap(body + extra, cls), [shape]);
  return shape;
}
// un cilindro corto (perno, pasador, tapón, brida) o un tramo recto de tubo: prisma de sección circular
function disc(name, F, s0, s1, r, style = {}, { extra = "", owner, cls = "", n = 0, cut = null, cap = "auto" } = {}) {
  const m = n || Math.max(16, Math.min(64, Math.round((r * G.scaleOf(P)) / 1.2)));
  const poly = Array.from({ length: m }, (_, i) => { const t = (2 * Math.PI * i) / m; return [r * Math.cos(t), r * Math.sin(t)]; });
  const shape = record(A.disc(F, Math.min(s0, s1), Math.max(s0, s1), r, { name, owner, ...(cut ? { cut } : {}) }));
  put(name, G.add3(F.o, G.mul3(F.a, (s0 + s1) / 2)), wrap(X.prismSvg(C, poly, Math.min(s0, s1), Math.max(s0, s1), { F, tone: "mid", cap, ...style }), cls) + extra, [shape]);
  return shape;
}
function tubeItems(name, route, r, { tone = "mid", maxLength = 700, cls = "", caps = [true, true], ends = [true, true], touch, owner = name } = {}) {
  R_.route(name, route.map((q) => q.map((v) => v * U)), r * U, { owner, ends, touch, piece: "frame", move: [0, 0, 0], ride: "frame" });
  // los tramos rectos van en piezas largas de dos puntos y los codos con su paso: menos trazo, el mismo dibujo
  const segs = [];
  let cur = [route[0]];
  for (let i = 1; i < route.length; i++) {
    const a = route[i - 1], b = route[i], L = G.len3(G.sub3(b, a));
    if (L > 60) {
      if (cur.length > 1) segs.push(cur);
      const n = Math.max(1, Math.round(L / maxLength));
      for (let j = 0; j < n; j++) segs.push([G.lerp3(a, b, j / n), G.lerp3(a, b, (j + 1) / n)]);
      cur = [b];
    } else cur.push(b);
  }
  if (cur.length > 1) segs.push(cur);
  let index = 0;
  segs.forEach((pts, q) => tubePieces(pts, r, P, { maxLength: 1e6, spacing: pts.length > 2 ? 14 : 5000, caps: [caps[0] && q === 0, caps[1] && q === segs.length - 1] }).forEach((part) => {
    R_.put({ piece: "frame", ride: "frame", at: part.mid.map((v) => v * U), svg: wrap(tubeSvg(part, { tone }), cls), move: [0, 0, 0], name: `${name}:${index}`, route: name, chunk: index, shapes: [cm(A.tube(part.points, part.radii))] });
    index++;
  }));
}
// un racor o una te: una esfera con el paso de cada tubo que la cruza o termina en ella
function ball(name, c, Rb, style = {}, { owner, cls = "", bores = [] } = {}) {
  const cut = bores.map((b) => A.tube([G.add3(c, G.mul3(b.dir, -(Rb + 0.6))), G.add3(c, G.mul3(b.dir, Rb + 0.6))], b.r + 0.03, { owner: b.owner }));
  const shape = record(A.ball(c, Rb, { name, owner, ...(cut.length ? { cut } : {}) }));
  put(name, c, wrap(S(G.sphereOf(c, Rb, P), { tone: "mid", ...style }), cls), [shape]);
  return shape;
}
const entry = (Rb, r) => Math.sqrt(Math.max(0, Rb * Rb - r * r)) - 0.02;
// un cilindro (cuello, asiento) de radio a a lo largo de F.a, desde la superficie curva (start(ángulo) = s donde la
// generatriz toca la superficie) hasta la cara plana en s = h. Se registra como disco cortado por sus anfitriones.
function saddle(name, F, a, start, h, style = {}, { owner, cls = "", extra = "", hosts = [], ref = null } = {}) {
  const low = Math.min(...Array.from({ length: 72 }, (_, i) => start((i / 72) * TAU)));
  const body = S(G.saddleOf(F, a, start, h, P), { tone: "mid", ...style }) + extra;
  put(name, ref ?? G.add3(F.o, G.mul3(F.a, (low + h) / 2)), wrap(body, cls), [record(A.disc(F, low - 0.05, h, a, { name, owner, cut: hosts }))]);
  return { F, face: G.add3(F.o, G.mul3(F.a, h)), low };
}
const rect = (u0, u1, v0, v1) => [[u0, v0], [u1, v0], [u1, v1], [u0, v1]];

/* ---------- superficies con tonos suaves (del filtro de arena y del extractor) ---------- */
const BAND = (s) => { const B = [0, 0.2, 0.42, 0.62]; let t = 0; while (t < B.length && s >= B[t]) t++; return t; };
const pr = (p) => C.pr(p[0], p[1], p[2]);
const r10 = (v) => { const t = (Math.round(v * 10) / 10).toFixed(1).replace(/\.0$/, ""); return t === "-0" ? "0" : t; };
const pth1 = (pts) => pts.map(([x, y], i) => (i ? "L" : "M") + r10(x) + " " + r10(y)).join("") + "Z";
// una cara plana: polígono 3D con su normal; tono por la luz
function flatFace(pts, n, cls = "", holes = []) {
  const b = BAND(G.dot3(G.unit3(n), L3)), d = pth1(pts.map(pr)) + holes.map((h) => pth1(h.map(pr))).join("");
  const rule = holes.length ? ` fill-rule="evenodd"` : "";
  return `<g class="iso-solid${cls ? " " + cls : ""}">` + (b >= 4 ? `<path class="iso-top"${rule} d="${d}"/>` : `<path class="iso-shade" data-shade="${b}"${rule} d="${d}"/>`) + "</g>";
}
const FZ = (x = 0, y = 0, z = 0) => ({ o: [x, y, z], a: ZD3, u: XD, v: YD });
const FXM = (y, z) => ({ o: [0, y, z], a: [-1, 0, 0], u: [0, -1, 0], v: ZD3 });  // hacia −x
const FYL = (x, z) => ({ o: [x, 0, z], a: YD, u: [-1, 0, 0], v: ZD3 });     // a lo largo de y, por (x, z)
const FYP = { o: [0, 0, 0], a: YD, u: XD, v: ZD3 };                   // secciones (x, z) corridas a lo largo de y
const FXP = { o: [0, 0, 0], a: XD, u: YD, v: ZD3 };                   // secciones (y, z) corridas a lo largo de x
const DEFS = [];
let seed = 11;
const rnd = () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
// la línea de la interrupción: ondula con la altura, igual en todo lo que cruza
const wav = (z) => 55 * Math.sin((TAU * (z - 1000)) / 1700);
const xBrk = (side, z) => (side === "L" ? xl1 : xr0) + wav(z);
const brk = (side, z0, z1) => { const n = Math.max(1, Math.ceil(Math.abs(z1 - z0) / 60)); return Array.from({ length: n + 1 }, (_, i) => { const z = z0 + ((z1 - z0) * i) / n; return [xBrk(side, z), z]; }); };
// una lámina o un perfil de sección (x, z) que llega a la interrupción por un lado y a x = xe por el otro
const toBrk = (side, xe, z0, z1) => (side === "L" ? [[xe, z0], ...brk("L", z0, z1), [xe, z1]] : [[xe, z1], ...brk("R", z1, z0), [xe, z0]]);
const sheetXZ = (name, poly, y0, y1, o = {}) => fp(name, FYP, poly, y0, y1, { tone: o.tone || "mid" }, o);
const sheetYZ = (name, poly, x0, x1, o = {}) => fp(name, FXP, poly, x0, x1, { tone: o.tone || "mid" }, o);
// texturas: un patrón cuadrado en milímetros llevado a una cara por su transformación
function facePattern(id, base, to3) {
  const O = pr(to3(0, 0)), U1 = pr(to3(1, 0)), V1 = pr(to3(0, 1));
  DEFS.push(`<pattern id="${id}" href="#${base}" patternTransform="matrix(${[U1[0] - O[0], U1[1] - O[1], V1[0] - O[0], V1[1] - O[1], O[0], O[1]].map((v) => +v.toFixed(5)).join(" ")})"/>`);
  return id;
}
const face = (cls, poly3) => `<path class="${cls}" d="${pth1(poly3.map(pr))}"/>`;
const texF = (pat, poly3) => `<path fill="url(#${pat})" d="${pth1(poly3.map(pr))}"/>`;
/* las hojuelas: láminas delgadas, casi acostadas, vistas de canto en la cara del lecho y de plano en la de arriba. Van
   mucho más grandes que las reales (4 mm), para que se lean como hojuelas */
function flakeTile(id, T, n, tilt, len, thick) {
  let dark = "", light = "";
  for (let i = 0; i < n; i++) {
    const cx = rnd() * T, cy = rnd() * T, L = len * (0.7 + 0.6 * rnd()), w = thick * (0.8 + 0.5 * rnd()), a = (rnd() - 0.5) * 2 * tilt;
    const ux = Math.cos(a), uy = Math.sin(a);
    for (const dx of [-T, 0, T]) for (const dy of [-T, 0, T]) {
      const x = cx + dx, y = cy + dy;
      if (x < -L || x > T + L || y < -L || y > T + L) continue;
      const q = [[-L / 2, 0], [0, w / 2], [L / 2, 0], [0, -w / 2]].map(([s, t]) => [(x + s * ux - t * uy).toFixed(1), (y + s * uy + t * ux).toFixed(1)].join(" "));
      const d = `M${q.join("L")}Z`;
      if (i % 3) dark += d; else light += d;
    }
  }
  DEFS.push(`<pattern id="${id}" width="${T}" height="${T}" patternUnits="userSpaceOnUse"><path class="eb-h1" d="${dark}"/><path class="eb-h2" d="${light}"/></pattern>`);
}
// válvula de bola bridada: F.a es el sentido del flujo y la cara de entrada está en s0; con palanca
function ballValve(name, F, s0, d, { stem = ZD3, owner = name, lever = 170 } = {}) {
  const Lv = 178, ft = d.ft, r0 = d.fl * 0.56, r1 = d.fl * 0.8, s1 = s0 + Lv;
  disc(`${name}.fl0`, F, s0, s0 + ft, d.fl, { tone: "mid" }, { owner, cls: "eb-cast" });
  const vm = (s0 + s1) / 2, half = Lv / 2 - ft;
  const bulge = (s) => r0 + (r1 - r0) * Math.cos(((s - vm) / half) * (PI / 2));
  const prof = Array.from({ length: 13 }, (_, i) => { const s = s0 + ft + ((Lv - 2 * ft) * i) / 12; return [s, bulge(s), i > 0 && i < 12 ? 1 : 0]; });
  turned(`${name}.body`, F, prof, { tone: "mid" }, { owner, cls: "eb-cast" });
  disc(`${name}.fl1`, F, s1 - ft, s1, d.fl, { tone: "mid" }, { owner, cls: "eb-cast" });
  const c = G.add3(F.o, G.mul3(F.a, vm)), FS = { o: c, a: stem, u: G.unit3(G.cross3(stem, F.a)), v: F.a };
  disc(`${name}.neck`, FS, Math.sqrt(r1 * r1 - 16 * 16) - 2, r1 + 30, 16, { tone: "mid" }, { owner, cls: "eb-cast" });
  disc(`${name}.stem`, FS, r1 + 30, r1 + 42, 7, { tone: "mid" }, { owner, cls: "eb-ss" });
  const FL2 = { o: G.add3(c, G.mul3(stem, r1 + 42)), a: F.a, u: stem, v: G.unit3(G.cross3(F.a, stem)) };
  fp(`${name}.lever`, FL2, [[0, -11], [7, -11], [7, 11], [0, 11]], -16, lever, { tone: "mid" }, { owner, cls: "eb-cast" });
  return { s1, top: G.add3(c, G.mul3(stem, r1 + 30)), c };
}

flakeTile("ebHF", 610, 340, 0.42, 66, 11);
flakeTile("ebHT", 730, 420, 3.1, 52, 15);
flakeTile("ebHX", 610, 300, 0.42, 60, 11);

/* ====================================================================
   1 · los apoyos y la carcasa: patas con su placa, largueros, piso, pared de atrás, las dos paredes de los extremos y la
   mitad del techo que queda
   ==================================================================== */
{
  const own = "carcasa", BM = EB.beam, w = 130;
  const legs = [...EB.legsL, ...EB.legsR];
  legs.forEach((x, i) => {
    [[-w, 0], [yo, yo + w]].forEach(([y0, y1], j) => {
      box(`zapata${i}.${j}`, [x - 150, (y0 + y1) / 2 - 150, -90], [x + 150, (y0 + y1) / 2 + 150, 0], { tone: "mid" }, { cls: "eb-conc", ground: true, r: 5 });
      box(`placa${i}.${j}`, [x - 105, (y0 + y1) / 2 - 105, 0], [x + 105, (y0 + y1) / 2 + 105, 16], { tone: "mid" }, { cls: "eb-pint", owner: own, r: 2 });
      box(`pata${i}.${j}`, [x - w / 2, y0, 16], [x + w / 2, y1, BM.z0], { tone: "mid" }, { cls: "eb-pint", owner: own, r: 3 });
    });
  });
  for (const [s, side, xe] of [["izq", "L", xl0 - TH], ["der", "R", xr1]]) {
    // el piso: a la derecha llega hasta la tolva de descarga
    const xF = side === "L" ? xe : DC.x0 + ((DC.xb0 - DC.x0) * (DC.zTop - ZF)) / (DC.zTop - DC.zBot) - 3;
    for (const [j, y0, y1] of [["a", yo, yo + w], ["b", -w, 0]]) {
      const lo = side === "L" ? xe : xBrk("R", BM.z0), hi = side === "L" ? xBrk("L", BM.z0) : xe;
      const ribs = (a, b) => Ln(path3([[a + 6, y1 + 0.3, BM.z0 + 16], [b - 6, y1 + 0.3, BM.z0 + 16]]) + path3([[a + 6, y1 + 0.3, BM.z1 - 16], [b - 6, y1 + 0.3, BM.z1 - 16]]), { tone: "lo" });
      if (s === "der" && j === "b") {
        // el de adelante, en dos trozos: uno bajo el piso y otro por delante de la tolva de descarga
        sheetXZ("larguero.der.b", toBrk(side, xF, BM.z0, BM.z1), y0, y1, { cls: "eb-pint", owner: own, extra: ribs(lo, xF + 6) });
        sheetXZ("larguero.der.c", rect(xF, xe, BM.z0, BM.z1), y0, y1, { cls: "eb-pint", owner: own, extra: ribs(xF - 6, xe) });
      } else sheetXZ(`larguero.${s}.${j}`, toBrk(side, xe, BM.z0, BM.z1), y0, y1, { cls: "eb-pint", owner: own, extra: ribs(lo, hi) });
    }
    sheetXZ(`piso.${s}`, toBrk(side, xF, ZF - TH, ZF), yo, 0, { cls: "eb-casco", owner: own });
    // la pared de atrás, con sus costuras y sus refuerzos por fuera (no se ven)
    const seams = (side === "L" ? [1500, 3400] : [RX(13850), RX(15900)]).map((x) => path3([[x, yw + 0.4, ZF], [x, yw + 0.4, ZR]])).join("");
    sheetXZ(`pared.${s}`, toBrk(side, xe, ZF, ZR), yo, yw, { cls: "eb-casco", owner: own, extra: Ln(seams, { tone: "faint" }) });
  }
  // las paredes de los extremos, cortadas en el plano y = 0
  sheetYZ("extremo.izq", rect(yw, 0, ZF, ZR), xl0 - TH, xl0, { cls: "eb-casco", owner: own });
  {
    // la de la descarga, por fuera: la puerta de inspección con sus pernos y la mirilla
    const xo = xr1 + 0.4, dy0 = -1010, dy1 = -290, dz0 = 2250, dz1 = 3350, B = [];
    const bolt = [];
    for (let i = 0; i <= 4; i++) { bolt.push([dy0 + 45 + ((dy1 - dy0 - 90) * i) / 4, dz0 + 45], [dy0 + 45 + ((dy1 - dy0 - 90) * i) / 4, dz1 - 45]); }
    for (let i = 1; i < 6; i++) { bolt.push([dy0 + 45, dz0 + 45 + ((dz1 - dz0 - 90) * i) / 6], [dy1 - 45, dz0 + 45 + ((dz1 - dz0 - 90) * i) / 6]); }
    sheetYZ("extremo.der", rect(yo, 0, ZF - TH, ZR), xr1 - TH, xr1, { cls: "eb-casco", owner: own });
    sheetYZ("puerta", rect(dy0, dy1, dz0, dz1), xr1, xr1 + 18, { cls: "eb-pint", owner: own, extra: Dots(bolt.map(([y, z]) => at([xr1 + 18.4, y, z])), { size: 0.6 }) });
    disc("mirilla", { o: [0, -650, 2830], a: XD, u: YD, v: ZD3 }, xr1 + 18, xr1 + 44, 150, { tone: "mid" }, { cls: "eb-cast", owner: own, extra: `<path class="eb-vidrio" d="${pth1(Array.from({ length: 40 }, (_, i) => pr([xr1 + 44.4, -650 + 100 * Math.cos((TAU * i) / 40), 2830 + 100 * Math.sin((TAU * i) / 40)])))}"/>` });
    ANCH.CARCASA = [xr1, -200, 1700];
  }
  // el techo: la mitad de atrás, con el paso de la tolva de alimentación
  const zt0 = ZR, zt1 = ZR + TH;
  box("techo.0", [xl0 - TH, yo, zt0], [-TH, YR, zt1], { tone: "mid" }, { cls: "eb-casco", owner: own, r: 0.4 });
  box("techo.1", [-TH, yo, zt0], [FE.x1 + TH, yb - TH, zt1], { tone: "mid" }, { cls: "eb-casco", owner: own, r: 0.4 });
  sheetXZ("techo.2", [[FE.x1 + TH, zt0], [xBrk("L", zt0), zt0], [xBrk("L", zt1), zt1], [FE.x1 + TH, zt1]], yo, YR, { cls: "eb-casco", owner: own });
  sheetXZ("techo.3", [[xBrk("R", zt0), zt0], [xr1, zt0], [xr1, zt1], [xBrk("R", zt1), zt1]], yo, YR, { cls: "eb-casco", owner: own });
}

/* ====================================================================
   2 · la banda: el tramo de arriba con el lecho, el de abajo, que vuelve, y las vueltas en las dos ruedas dentadas; en
   el canto se ve la cadena con sus rodillos
   ==================================================================== */
{
  const own = "banda", R0 = BT.R, R1 = BT.R + BT.t, zc = BT.zc, pitch = (TAU * R0) / BT.teeth;
  const pins = (list) => Dots(list.map(([x, z]) => at([x, 0.4, z])), { size: 0.75 });
  const span = (a, b, z) => { const n = Math.floor((b - a) / pitch); return Array.from({ length: n + 1 }, (_, i) => [a + pitch * (i + 0.5), z]).filter((q) => q[0] < b - 20); };
  const mid = (z, a, b) => Ln(path3([[a, 0.4, z], [b, 0.4, z]]), { tone: "faint" });
  const zm = zc + R0 + BT.t / 2, zn = zc - R0 - BT.t / 2;
  sheetXZ("banda.arriba.izq", toBrk("L", EB.sprL, zc + R0, zc + R1), yb, 0, { cls: "eb-banda", owner: own, extra: pins(span(EB.sprL, xl1, zm)) });
  sheetXZ("banda.abajo.izq", toBrk("L", EB.sprL, zc - R1, zc - R0), yb, 0, { cls: "eb-banda", owner: own, extra: pins(span(EB.sprL, xl1, zn)) });
  sheetXZ("banda.arriba.der", toBrk("R", EB.sprR, zc + R0, zc + R1), yb, 0, { cls: "eb-banda", owner: own, extra: pins(span(xr0 + 60, EB.sprR, zm)) });
  sheetXZ("banda.abajo.der", toBrk("R", EB.sprR, zc - R1, zc - R0), yb, 0, { cls: "eb-banda", owner: own, extra: pins(span(xr0 + 60, EB.sprR, zn)) });
  const wrapPoly = (xc, a0, a1) => { const n = 30, o = [], q = []; for (let i = 0; i <= n; i++) { const a = a0 + ((a1 - a0) * i) / n; o.push([xc + R1 * Math.cos(a), zc + R1 * Math.sin(a)]); q.push([xc + R0 * Math.cos(a), zc + R0 * Math.sin(a)]); } return [...o, ...q.reverse()]; };
  // el tramo que da la vuelta en la descarga muestra la cara de afuera: los paneles de malla entre los travesaños
  const cuarto = (name, xc, a0, a1, pn, extra = "") => sheetXZ(name, wrapPoly(xc, a0, a1), yb, 0, { cls: "eb-banda", owner: own, extra: extra + pn });
  // cada vuelta va en dos trozos, partidos donde se deja de ver su cara de afuera: la rueda queda entre los dos
  const paso = TAU / BT.teeth, aI = PI / 2 + 2 * paso, aD = -PI / 2 + 2 * paso, pinsDe = (xc, a0, n) => pins(Array.from({ length: n }, (_, i) => { const a = a0 + (i + 0.5) * paso; return [xc + (R0 + 25) * Math.cos(a), zc + (R0 + 25) * Math.sin(a)]; }));
  cuarto("banda.vuelta.izq.alta", EB.sprL, PI / 2, aI, pinsDe(EB.sprL, PI / 2, 2));
  cuarto("banda.vuelta.izq.baja", EB.sprL, aI, 1.5 * PI, pinsDe(EB.sprL, aI, 7));
  const mesh = { alta: "", baja: "" };
  for (let i = 0; i <= BT.teeth / 2; i++) { const a = -PI / 2 + (PI * i) / (BT.teeth / 2), n3 = [Math.cos(a), 0, Math.sin(a)]; if (G.dot3(n3, V3) > 0.05) mesh[i >= 2 ? "alta" : "baja"] += path3([[EB.sprR + R1 * Math.cos(a), yb, zc + R1 * Math.sin(a)], [EB.sprR + R1 * Math.cos(a), 0, zc + R1 * Math.sin(a)]]); }
  cuarto("banda.vuelta.der.baja", EB.sprR, -PI / 2, aD, pinsDe(EB.sprR, -PI / 2, 2), Ln(mesh.baja, { tone: "mid" }));
  cuarto("banda.vuelta.der.alta", EB.sprR, aD, PI / 2, pinsDe(EB.sprR, aD, 7), Ln(mesh.alta, { tone: "mid" }));
  ANCH.BANDA = [4300, 0, zm];
  ANCH.BANDA_VUELTA = [EB.sprR + R1 * Math.cos(0.52), -250, zc + R1 * Math.sin(0.52)];
  // la malla de los paneles, en la cara de arriba del tramo que vuelve y en la vuelta de la descarga
  DEFS.push(`<pattern id="ebMalla" width="64" height="64" patternUnits="userSpaceOnUse"><circle class="eb-malla" cx="32" cy="32" r="13"/></pattern>`);
  const zr = zc - R0 + 0.3, fMa = facePattern("ebMallaR", "ebMalla", (u, v) => [u, v, zr]);
  for (const [s, a, b] of [["izq", EB.sprL + 330, xl1 - 70], ["der", xr0 + 70, EB.sprR - 330]]) {
    const it = R_.items.find((q) => q.name === `banda.abajo.${s}`);
    it.svg += texF(fMa, [[a, yb + 60, zr], [b, yb + 60, zr], [b, -60, zr], [a, -60, zr]]);
  }
  {
    const n = BT.teeth / 2;
    for (let i = 0; i < n; i++) {
      const a0 = -PI / 2 + (PI * i) / n, a1 = a0 + PI / n, am = (a0 + a1) / 2, tg = [-Math.sin(am), 0, Math.cos(am)];
      if (G.dot3([Math.cos(am), 0, Math.sin(am)], V3) < 0.12) continue;
      const it = R_.items.find((e) => e.name === `banda.vuelta.der.${i >= 2 ? "alta" : "baja"}`);
      const q = (a) => [EB.sprR + R1 * Math.cos(a), zc + R1 * Math.sin(a)], [xa, za] = q(a0), [xb, zb] = q(a1), Lp = Math.hypot(xb - xa, zb - za), m = 14 / Lp;
      const to = (u, y) => [xa + ((xb - xa) * u) / Lp, y, za + ((zb - za) * u) / Lp];
      it.svg = it.svg.replace(/<\/g>$/, texF(facePattern(`ebMallaV${i}`, "ebMalla", (u, v) => to(u, v)), [to(m * Lp, yb + 60), to(Lp - m * Lp, yb + 60), to(Lp - m * Lp, -60), to(m * Lp, -60)]) + "</g>");
    }
  }
  // las ruedas dentadas, dos por eje, con sus ejes, y el tramo de pared de adelante que lleva cada cojinete
  for (const [s, xc] of [["izq", EB.sprL], ["der", EB.sprR]]) {
    const poly = [];
    for (let i = 0; i < BT.teeth; i++) { const a = (TAU * i) / BT.teeth, d = TAU / BT.teeth; for (const [f, r] of [[-0.3, 418], [-0.12, 447], [0.12, 447], [0.3, 418]]) poly.push([-r * Math.cos(a + f * d), r * Math.sin(a + f * d)]); }
    const F = FYL(xc, zc);
    const holes = Array.from({ length: 6 }, (_, i) => { const a = (TAU * (i + 0.5)) / 6; return Array.from({ length: 24 }, (_, j) => pr([xc + 265 * Math.cos(a) + 78 * Math.cos((TAU * j) / 24), -39.6, zc + 265 * Math.sin(a) + 78 * Math.sin((TAU * j) / 24)])); });
    const cr = (r) => path3(Array.from({ length: 60 }, (_, j) => [xc + r * Math.cos((TAU * j) / 60), -39.6, zc + r * Math.sin((TAU * j) / 60)]), true);
    fp(`rueda.${s}.a`, F, poly, yb + 40, yb + 100, { tone: "mid" }, { cls: "eb-cast", owner: own });
    fp(`rueda.${s}.b`, F, poly, -100, -40, { tone: "mid" }, { cls: "eb-cast", owner: own, extra: `<path class="eb-hueco" d="${holes.map(pth1).join("")}"/>` + Ln(holes.map((h) => k.pathOf(h, true)).join("") + cr(385), { tone: "mid" }) });
    disc(`eje.${s}.0`, F, yw, yb + 40, 45, { tone: "mid" }, { cls: "eb-ss", owner: own });
    disc(`eje.${s}.1`, F, yb + 100, -100, 45, { tone: "mid" }, { cls: "eb-ss", owner: own });
    disc(`eje.${s}.2`, F, -40, 0, 45, { tone: "mid" }, { cls: "eb-ss", owner: own });
    sheetXZ(`soporte.${s}`, rect(xc - 120, xc + 120, ZF, zc + 150), 0, TH, { cls: "eb-casco", owner: "carcasa" });
    disc(`cojinete.${s}`, F, TH, TH + 70, 92, { tone: "mid" }, { cls: "eb-cast", owner: "cojinete." + s });
    box(`cojinete.${s}.base`, [xc - 130, TH, zc - 118], [xc + 130, TH + 55, zc - 84], { tone: "mid" }, { cls: "eb-cast", owner: "cojinete." + s, r: 3 });
  }
  ANCH.RUEDA = [EB.sprL + 330, -40, zc - 200];
}

{
  // el lavado de la banda: un tubo de rociado bajo cada extremo del tramo que vuelve (con miscela del lado de la
  // alimentación y con hexano del lado de la descarga)
  for (const [n, x, cl, ch] of [["izq", EB.sprL + 640, "eb-p2", "eb-chorro"], ["der", EB.sprR - 640, "eb-p6", "eb-chorro6"]]) {
    const F = FYL(x, 1190), r = DN[25].ro, own = `lavado.${n}`;
    disc(`${own}.tubo`, F, yw, -20, r, { tone: "mid" }, { cls: cl, owner: own });
    disc(`${own}.tapa`, F, -20, -4, r + 6, { tone: "mid" }, { cls: "eb-cast", owner: own });
    let d = "";
    for (let i = 0; i < 9; i++) { const y = -60 - (1080 * i) / 8; for (const vx of [-1, 0, 1]) d += path3([[x + vx * 6, y, 1190 + r], [x + vx * 50, y, 1296]]); }
    put(`${own}.chorros`, [x, -600, 1252], `<path class="${ch}" d="${d}"/>`, [record(A.box([x - 52, -1150, 1190 + r + 1], [x + 52, -50, 1298], { name: `${own}.chorros`, owner: own }))]);
  }
}

/* ====================================================================
   3 · el lecho de hojuelas, cortado a ras de su cara: con la columna de la tolva que lo alimenta, el montón que levanta
   cada rastrillo y la franja mojada debajo de cada distribuidor; al final, el frente que desmorona el raspador
   ==================================================================== */
const mound = (x) => { let h = 0; for (const s of [2, 3, 6, 7]) { const c = x0Sec(s) - 245 - (s === 7 ? 0 : 0), d = x - c, w = d < 0 ? 150 : 62; h = Math.max(h, 92 * Math.exp(-(d * d) / (2 * w * w))); } return h; };
const zBed = (x) => BD.z1 + mound(x) + 5 * Math.sin(x / 47) + 4 * Math.sin(x / 19 + 1);
const topPts = (a, b, st = 30) => { const n = Math.max(1, Math.round((b - a) / st)); return Array.from({ length: n + 1 }, (_, i) => { const x = a + ((b - a) * i) / n; return [x, zBed(x)]; }); };
{
  const own = "lecho", z0 = BD.z0, zL = FE.zLevel;
  const heap = [[FE.x1, zL - 20], [FE.x1 * 0.72, zL + 70], [FE.x1 * 0.5, zL + 105], [FE.x1 * 0.28, zL + 60], [FE.x0, zL - 30]];
  const xDm = FE.x1 + TH + 20;                                        // la cara de la compuerta
  const pL = [[FE.x0, z0], ...brk("L", z0, zBed(xl1)), ...topPts(xDm, xl1 - 30).reverse(), [FE.x1, BD.z1], ...heap];
  const rs = SC.r + 14, a0 = Math.asin((z0 + 60 - SC.z) / rs), xScr = (z) => SC.x - Math.sqrt(Math.max(0, rs * rs - (z - SC.z) ** 2));
  const front = Array.from({ length: 15 }, (_, i) => { const z = z0 + 8 + ((BD.z1 - 30 - z0 - 8) * i) / 14; return [xScr(z) - 6 * ((i % 2) ? 1 : 0), z]; });
  const xEnd = front[front.length - 1][0];
  const pR = [[xBrk("R", z0), z0], [front[0][0], z0], ...front, ...topPts(xr0 + 60, xEnd - 30).reverse(), ...brk("R", zBed(xr0), z0 + 60)];
  const faceF = (poly) => poly.map(([x, z]) => [x, 0, z]);
  const fF = facePattern("ebHFf", "ebHF", (u, v) => [u, 0, v]), fT = facePattern("ebHTt", "ebHT", (u, v) => [u, v, BD.z1]), fX = facePattern("ebHXx", "ebHX", (u, v) => [xl1, u, v]);
  const topOf = (pts) => [...pts.map(([x, z]) => [x, 0, z]), ...pts.slice().reverse().map(([x, z]) => [x, yb, z])];
  // el color: el aceite que le queda a la hojuela, más en la tolva y nada en el drenaje final
  const band = (a, b, op, sh = 0) => { const z1 = BD.z1; return `<path class="eb-ov${op}" d="${pth1([[a, 0, z0], [b, 0, z0], [b, 0, z1], [a, 0, z1]].map(pr))}"/>` + `<path class="eb-ov${op}" d="${pth1([[a, yb, z1], [b, yb, z1], [b, 0, z1], [a, 0, z1]].map(pr))}"/>`; };
  // la franja mojada: el líquido baja mientras el lecho avanza
  const wet = (s) => {
    const b = x0Sec(s) + 5 + EB.sec.spray, a = Math.max(x0Sec(s) + 5, xDm + 12), sh = 350, z1 = BD.z1;
    const cl = s === 6 ? "eb-mojado6" : "eb-mojado";
    let g = "";
    for (let i = 0; i < 15; i++) {
      const u = a + 25 + ((b - a - 50) * i) / 14, L = 0.62 + 0.38 * rnd(), f0 = rnd() * 0.12, pts = [];
      for (let j = 0; j <= 8; j++) { const f = f0 + (L - f0) * (j / 8); pts.push([u + sh * f + 9 * Math.sin(j * 1.9 + i), 0.3, z1 - 6 - (z1 - z0 - 12) * f]); }
      g += path3(pts);
    }
    return `<path class="${cl}" d="${pth1([[a, 0, z1], [b, 0, z1], [b + sh, 0, z0], [a + sh, 0, z0]].map(pr))}"/><path class="${s === 6 ? "eb-hilo6" : "eb-hilo"}" d="${g}"/>` +
      `<path class="${cl}" d="${pth1([[a, yb, z1], [b, yb, z1], [b, 0, z1], [a, 0, z1]].map(pr))}"/>`;
  };
  // a la izquierda: la columna de la tolva y las secciones 1, 2 y el comienzo de la 3
  const wx = brk("L", z0, zBed(xl1));
  const cross = [...wx.map(([x, z]) => [x, 0, z]), ...wx.slice().reverse().map(([x, z]) => [x, yb, z])];
  const heapT = topOf(heap.slice().reverse());
  let sL = "";
  sL += face("eb-lecho-x", cross) + texF(fX, cross);
  const tL = topPts(xDm, xl1 - 30); tL.push([xBrk("L", BD.z1), zBed(xl1)]);
  sL += face("eb-lecho-t", topOf(tL)) + texF(fT, topOf(tL));
  sL += face("eb-lecho-t", heapT) + texF(fT, heapT);
  sL += face("eb-lecho-f", faceF(pL)) + texF(fF, faceF(pL));
  const clipL = `<clipPath id="ebClL"><path d="${pth1(faceF(pL).map(pr))}${pth1(topOf(tL).map(pr))}"/></clipPath>`;
  DEFS.push(clipL);
  sL += `<g clip-path="url(#ebClL)">` + `<path class="eb-ov0" d="${pth1([[0, 0, z0], [x0Sec(1), 0, z0], [x0Sec(1), 0, 4800], [0, 0, 4800]].map(pr))}"/>` + band(x0Sec(1), x0Sec(2), 1) + band(x0Sec(2), x0Sec(3), 2) + band(x0Sec(3), xl1 + 80, 3) + wet(1) + wet(2) + wet(3) + "</g>";
  sL += Ln(path3(faceF(pL), true) + path3(topOf(tL), true) + path3(cross, true), { tone: "mid" });
  put("lecho.izq", [2500, -600, 2700], `<g class="eb-lecho">${sL}</g>`, [record(A.prism(FYP, pL, yb, 0, { name: "lecho.izq", owner: own }))]);
  // a la derecha: el final de la 5, la 6 y el drenaje, hasta el raspador
  let sR = "";
  const tR = [[xBrk("R", BD.z1), zBed(xr0)], ...topPts(xr0 + 60, xEnd - 30), [front[14][0], front[14][1]]];
  const fr3 = front.map(([x, z]) => [x, 0, z]), fr3b = front.slice().reverse().map(([x, z]) => [x, yb, z]);
  sR += face("eb-lecho-x", [...fr3, ...fr3b]) + texF(fX, [...fr3, ...fr3b]);
  sR += face("eb-lecho-t", topOf(tR)) + texF(fT, topOf(tR));
  sR += face("eb-lecho-f", faceF(pR)) + texF(fF, faceF(pR));
  DEFS.push(`<clipPath id="ebClR"><path d="${pth1(faceF(pR).map(pr))}${pth1(topOf(tR).map(pr))}"/></clipPath>`);
  sR += `<g clip-path="url(#ebClR)">` + band(xr0 - 80, x0Sec(6), 4) + band(x0Sec(6), x0Sec(7), 5) + band(x0Sec(7), SC.x, 6) + wet(6) + "</g>";
  sR += Ln(path3(faceF(pR), true) + path3(topOf(tR), true) + path3([...fr3, ...fr3b], true), { tone: "mid" });
  put("lecho.der", [RX(13500), -600, 2700], `<g class="eb-lecho">${sR}</g>`, [record(A.prism(FYP, pR, yb, 0, { name: "lecho.der", owner: own }))]);
  ANCH.LECHO = [2350, 0, 2760];
  ANCH.SEC1 = [2230, 0, 2760]; ANCH.SEC2 = [x0Sec(2) + 1500, 0, 2760]; ANCH.SEC6 = [x0Sec(6) + 1500, 0, 2760];
  ANCH.LINEA3 = [xBrk("L", EB.pipe.zRun), EB.pipe.y, EB.pipe.zRun]; ANCH.LINEA5 = [xBrk("R", EB.pipe.zRun), EB.pipe.y, EB.pipe.zRun];
  ANCH.DRENAJE = [x0Sec(7) + 1720, -420, BD.z1]; ANCH.LECHO_T = [xl1 - 260, -560, BD.z1];
  ANCH.HOJUELA = [450, 0, 3700];
  ANCH.CDET = [x0Sec(7) + 1450, 0, 2620];
}

/* ====================================================================
   4 · la tolva de alimentación, llena, y la compuerta de nivel con su tornillo
   ==================================================================== */
{
  const own = "tolva.alim", x0 = FE.x0, x1 = FE.x1, zT = FE.zTop;
  sheetXZ("alim.atras", rect(x0 - TH, x1 + TH, BD.z1 + 200, zT), yb - TH, yb, { cls: "eb-ss", owner: own });
  sheetYZ("alim.izq", rect(yb, 0, BD.z0 + 60, zT), x0 - TH, x0, { cls: "eb-ss", owner: own });
  sheetYZ("alim.der", rect(yb, 0, BD.z1 + 200, zT), x1, x1 + TH, { cls: "eb-ss", owner: own });
  // la brida de arriba, abierta por el corte
  sheetYZ("alim.brida.izq", rect(yb - TH, 0, zT, zT + 22), x0 - 80, x0, { cls: "eb-ss", owner: own });
  sheetYZ("alim.brida.der", rect(yb - TH, 0, zT, zT + 22), x1, x1 + 80, { cls: "eb-ss", owner: own });
  box("alim.brida.atras", [x0 - 80, yb - 80, zT], [x1 + 80, yb - TH, zT + 22], { tone: "mid" }, { cls: "eb-ss", owner: own });
  // la compuerta: una placa que corre por fuera de la pared, con su tornillo y su volante
  const xc = x1 + TH, zc1 = 3680, ys = -130, xt = xc + 118;
  sheetYZ("compuerta", rect(yb + 10, 0, BD.z1 + 2, zc1), xc, xc + 20, { cls: "eb-pint", owner: own });
  sheetYZ("compuerta.oreja", rect(ys - 45, ys + 45, zc1 - 90, zc1 - 60), xc + 20, xt + 30, { cls: "eb-pint", owner: own });
  disc("compuerta.tornillo", FZ(xt, ys, 0), zc1 - 60, 4240, 12, { tone: "mid" }, { cls: "eb-ss", owner: own, n: 10 });
  sheetYZ("compuerta.mensula", rect(ys - 50, ys + 50, 4240, 4270), xc, xt + 45, { cls: "eb-pint", owner: own });
  disc("compuerta.husillo", FZ(xt, ys, 0), 4270, 4330, 12, { tone: "mid" }, { cls: "eb-ss", owner: own, n: 10 });
  disc("compuerta.volante", FZ(xt, ys, 0), 4330, 4352, 100, { tone: "mid" }, { cls: "eb-cast", owner: own });
  ANCH.TOLVA = [x1 + TH, -520, 4560];
  ANCH.COMPUERTA = [xc + 20, -60, 3560];
}

/* ====================================================================
   5 · las tolvas de miscela, entre los dos tramos de la banda: una por sección y la del drenaje final, con el fondo
   inclinado hacia el lector, la miscela que recogen y su boca de 2 in
   ==================================================================== */
{
  const zs = (y) => HP.zLow + ((HP.zBack - HP.zLow) * y) / yw;            // el fondo, a la altura de cada y
  const yl = (yw * (HP.zLiq - HP.zLow)) / (HP.zBack - HP.zLow);           // hasta dónde llega la miscela
  const plate = (name, x) => sheetYZ(name, [[yw, zs(yw) - 12], [0, zs(0) - 12], [0, HP.zTop], [yw, HP.zTop]], x - HP.t / 2, x + HP.t / 2, { cls: "eb-ss", owner: "tolvas" });
  const hop = (n, tone, a, b, sideA, sideB) => {
    // el fondo, la pared baja de adelante y la miscela
    const own = "tolvas";
    sheetYZ(`tolva${n}.fondo`, [[yw, zs(yw) - HP.t], [0, zs(0) - HP.t], [0, zs(0)], [yw, zs(yw)]], a, b, { cls: "eb-ss", owner: own });
    sheetYZ(`tolva${n}.labio`, rect(-HP.t, 0, zs(0), HP.zLip), a, b, { cls: "eb-ss", owner: own });
    const top = [[a, yl, HP.zLiq], [b, yl, HP.zLiq], [b, 0, HP.zLiq], [a, 0, HP.zLiq]], fr = [[a, 0, HP.zLip], [b, 0, HP.zLip], [b, 0, HP.zLiq], [a, 0, HP.zLiq]];
    const poly = [[0, HP.zLip], [0, HP.zLiq], [yl, HP.zLiq], [-HP.t, zs(-HP.t)], [-HP.t, HP.zLip]];
    let g = face(`eb-m${tone}-t`, top) + face(`eb-m${tone}-f`, fr) + Ln(path3(top, true) + path3(fr, true), { tone: "lo" });
    // las ondas de lo que cae
    put(`miscela${n}`, [(a + b) / 2, yl / 2, HP.zLiq - 20], g, [record(A.prism(FXP, poly, a, b, { name: `miscela${n}`, owner: own }))]);
  };
  const h = HP.t / 2, X = [1, 2, 3].map(x0Sec);
  plate("tolva1.0", X[0] - 0); hop(1, 1, X[0] + h, X[1] - h);
  plate("tolva2.0", X[1]); hop(2, 2, X[1] + h, X[2] - h);
  plate("tolva3.0", X[2]); hop(3, 3, X[2] + h, xl1 + wav(1700));
  const X6 = x0Sec(6), X7 = x0Sec(7);
  hop(5, 5, xr0 + wav(1700), X6 - h);
  plate("tolva6.0", X6); hop(6, 6, X6 + h, X7 - h);
  plate("tolva7.0", X7); hop(7, 6, X7 + h, EB.drain.x1 - h); plate("tolva7.1", EB.drain.x1);
  ANCH.TOLVA_MISCELA = [X6 + 2010, 0, 1590];
  ANCH.MISCELA = [X[1] + 1500, -300, HP.zLiq];
  // las gotas que caen de la banda, más seguidas debajo de la franja mojada
  const rain = (n, a, b, wa, wb, cls, m) => {
    let d = "";
    for (let i = 0; i < m; i++) {
      const wetZ = rnd() < 0.72 && wb > wa, x = wetZ ? wa + (wb - wa) * rnd() : a + (b - a) * rnd(), y = -70 - 790 * rnd(), z0 = 2170 - 330 * rnd(), L = 40 + 60 * rnd();
      d += path3([[x, y, z0], [x, y, Math.max(HP.zLiq + 8, z0 - L)]]);
    }
    put(`gotas${n}`, [(a + b) / 2, -500, 1960], `<path class="${cls}" d="${d}"/>`, [record(A.box([a, -872, HP.zLiq + 1], [b, -65, 2175], { name: `gotas${n}`, owner: "tolvas" }))]);
  };
  for (const s of [1, 2]) rain(s, x0Sec(s) + 40, x0Sec(s) + SL - 40, x0Sec(s) + 330, x0Sec(s) + 1220, "eb-gota", 60);
  rain(6, X6 + 40, X7 - 40, X6 + 330, X6 + 1220, "eb-gota6", 60);
  rain(7, X7 + 40, EB.drain.x1 - 60, 0, 0, "eb-gota6", 16);
}

/* ====================================================================
   6 · los distribuidores: un tubo perforado a lo ancho del lecho por sección, con sus chorros; y los rastrillos, cada
   uno en su eje, al final de cada sección
   ==================================================================== */
{
  const jet = (s, cls) => {
    const xd = x0Sec(s) + DS.dx, r = DS.r;
    let d = "";
    for (let i = 0; i < 7; i++) {
      const y = -90 - (1020 * i) / 6;
      for (const vx of [-1, -0.5, 0, 0.5, 1]) {
        const zE = BD.z1 + 14, z0 = DS.z - r * (1 - 0.35 * Math.abs(vx)), pts = [];
        for (let j = 0; j <= 8; j++) { const t = j / 8; pts.push([xd + vx * r * 0.8 + vx * 345 * t, y, z0 - (z0 - zE) * (0.3 * t + 0.7 * t * t)]); }
        d += path3(pts);
      }
    }
    put(`chorros${s}`, [xd, -600, 3230], `<path class="${cls}" d="${d}"/>`, [record(A.box([xd - 382, -1150, BD.z1 + 12], [xd + 382, -55, DS.z - r], { name: `chorros${s}`, owner: `dist${s}` }))]);
  };
  for (const s of [1, 2, 6]) {
    const xd = x0Sec(s) + DS.dx, F = FYL(xd, DS.z), own = `dist${s}`;
    const holes = Array.from({ length: 23 }, (_, i) => at([xd + DS.r * 0.45, -60 - (1080 * i) / 22, DS.z - DS.r * 0.6]));
    disc(`dist${s}.tubo`, F, yb + 20, 60, DS.r, { tone: "mid" }, { cls: s === 6 ? "eb-p6" : `eb-p${s + 1}`, owner: own, extra: Dots(holes, { size: 0.45 }) });
    disc(`dist${s}.tapa`, F, yb, yb + 20, DS.r + 9, { tone: "mid" }, { cls: "eb-cast", owner: own });
    box(`dist${s}.cuelga`, [xd - 14, yb - 40, DS.z + DS.r], [xd + 14, yb + 60, DS.z + DS.r + 12], { tone: "mid" }, { cls: "eb-ss", owner: own });
    box(`dist${s}.cuelga2`, [xd - 14, yw, DS.z + DS.r - 60], [xd + 14, yb - 40, DS.z + DS.r + 12], { tone: "mid" }, { cls: "eb-ss", owner: own });
    jet(s, s === 6 ? "eb-chorro6" : "eb-chorro");
  }
  ANCH.DISTRIBUIDOR = [x0Sec(2) + DS.dx, -1060, DS.z + DS.r];
  for (const s of [2, 3, 6, 7]) {
    const xs = x0Sec(s) + RK.dx, xt = x0Sec(s) - 172, zt = zBed(xt) + 16, F = FYL(xs, RK.z), own = `rastrillo${s}`, r = 24;
    disc(`rastrillo${s}.eje`, F, yw, 0, r, { tone: "mid" }, { cls: "eb-ss", owner: own });
    const dir = G.unit3([xt - xs, 0, zt - RK.z]), Lr = Math.hypot(xt - xs, zt - RK.z), n = G.cross3(dir, YD);
    let svg = "";
    const shapes = [], N = 13;
    for (let i = 0; i < N; i++) {
      const y = yb + 70 + ((-yb - 130) * i) / (N - 1), Ft = { o: [xs, y, RK.z], a: dir, u: YD, v: n };
      const sh = record(A.prism(Ft, rect(-16, 16, -7, 7), r, Lr, { name: `${own}.d${i}`, owner: own }));
      shapes.push(sh);
      svg += X.prismSvg(C, rect(-16, 16, -7, 7), r, Lr, { F: Ft, tone: "mid" });
    }
    put(`${own}.dientes`, [(xs + xt) / 2, -600, (RK.z + zt) / 2], `<g class="eb-ss">${svg}</g>`, shapes);
  }
  ANCH.RASTRILLO = [x0Sec(2) + RK.dx, -1040, RK.z + 24];
  ANCH.RASTRILLO6 = [x0Sec(7) + RK.dx, -4, RK.z + 14];
}

/* ====================================================================
   7 · la descarga: el raspador rotatorio, la marca que cae, la tolva con su válvula rotativa y el motorreductor
   ==================================================================== */
{
  const F = FYL(SC.x, SC.z), own = "raspador", poly = [], nB = 6, rh = 70, tb = 13;
  for (let i = 0; i < nB; i++) {
    const a = 0.24 + (TAU * i) / nB, ca = Math.cos(a), sa = Math.sin(a), g = Math.asin(tb / rh);
    poly.push([rh * Math.cos(a - g), rh * Math.sin(a - g)], [SC.r * ca + tb * sa, SC.r * sa - tb * ca], [SC.r * ca - tb * sa, SC.r * sa + tb * ca], [rh * Math.cos(a + g), rh * Math.sin(a + g)]);
    const b = a + PI / nB; poly.push([rh * Math.cos(b), rh * Math.sin(b)]);
  }
  fp("raspador", F, poly, yb + 30, -30, { tone: "mid" }, { cls: "eb-ss", owner: own });
  disc("raspador.eje.0", F, yw, yb + 30, 38, { tone: "mid" }, { cls: "eb-ss", owner: own });
  disc("raspador.eje.1", F, -30, 0, 38, { tone: "mid" }, { cls: "eb-ss", owner: own });
  ANCH.RASPADOR = [SC.x + SC.r * Math.cos(0.24 + TAU / 6) * 0.8, -200, SC.z + SC.r * Math.sin(0.24 + TAU / 6) * 0.8];
  // la tolva de descarga: dos caras por dentro, la marca que la llena y las dos caras por fuera
  const zT = DC.zTop, zB = DC.zBot, lin = (a, b, z) => b + ((a - b) * (z - zB)) / (zT - zB);
  const q = (z) => ({ x0: lin(DC.x0, DC.xb0, z), x1: lin(DC.x1, DC.xb1, z), y0: lin(yw, DC.yb0, z), y1: lin(0, DC.yb1, z) });
  const T4 = q(zT), B4 = q(zB), zM = 1400, M4 = q(zM);
  const fB = [[T4.x0, T4.y0, zT], [T4.x1, T4.y0, zT], [M4.x1, M4.y0, zM], [M4.x0, M4.y0, zM]], fL = [[T4.x0, T4.y0, zT], [T4.x0, T4.y1, zT], [M4.x0, M4.y1, zM], [M4.x0, M4.y0, zM]];
  const mt = [[M4.x0, M4.y0, zM], [M4.x1, M4.y0, zM], [M4.x1, M4.y1, zM], [M4.x0, M4.y1, zM]];
  const fF = [[T4.x0, 0, zT], [T4.x1, 0, zT], [B4.x1, B4.y1, zB], [B4.x0, B4.y1, zB]], fR = [[T4.x1, T4.y0, zT], [T4.x1, T4.y1, zT], [B4.x1, B4.y1, zB], [B4.x1, B4.y0, zB]];
  const nF = G.unit3(G.cross3(G.sub3(fF[1], fF[0]), G.sub3(fF[3], fF[0]))), up = (n, y) => (n[1] * y < 0 ? n.map((c) => -c) : n);
  const nR = G.unit3(G.cross3(G.sub3(fR[1], fR[0]), G.sub3(fR[3], fR[0])));
  const fM = facePattern("ebHM", "ebHT", (u, v) => [u, v, zM]);
  // una pared: su cuadrilátero con 6 mm de espesor
  const muro = (name, qd, n0) => { const a = G.unit3(n0), u = G.unit3(G.sub3(qd[1], qd[0])), v = G.cross3(a, u); return record(A.prism({ o: qd[0], a, u, v }, qd.map((p3) => { const d = G.sub3(p3, qd[0]); return [G.dot3(d, u), G.dot3(d, v)]; }), -3, 3, { name, owner: "carcasa" })); };
  const nB2 = G.cross3(G.sub3(fB[1], fB[0]), G.sub3(fB[3], fB[0])), nL2 = G.cross3(G.sub3(fL[1], fL[0]), G.sub3(fL[3], fL[0]));
  put("descarga.dentro", [(DC.x0 + DC.x1) / 2, -900, 1450], flatFace(fB, [0, 1, 0.5], "eb-ss") + flatFace(fL, [1, 0, 0.3], "eb-ss") + Ln(path3(fB, true) + path3(fL, true), { tone: "mid" }) + face("eb-marca-t", mt) + texF(fM, mt), [muro("descarga.atras", fB, nB2), muro("descarga.izq", fL, nL2), muro("descarga.marca", mt, [0, 0, 1])]);
  put("descarga.fuera", [(DC.x0 + DC.x1) / 2, -200, 1250], flatFace(fR, nR[0] < 0 ? nR.map((c) => -c) : nR, "eb-ss") + flatFace(fF, up(nF, 1), "eb-ss") + Ln(path3(fF, true) + path3(fR, true), { tone: "mid" }), [muro("descarga.frente", fF, nF), muro("descarga.der", fR, nR)]);
  // la válvula rotativa
  const xv = (DC.xb0 + DC.xb1) / 2, zv = 790, ov = "valv.rot", y0 = DC.yb0, y1 = DC.yb1;
  box("valv.brida0", [DC.xb0 - 40, y0 - 40, zB - 22], [DC.xb1 + 40, y1 + 40, zB], { tone: "mid" }, { cls: "eb-cast", owner: ov });
  sheetXZ("valv.cuerpo", [[DC.xb0, zB - 22], [xv - 170, zv + 70], [xv - 170, zv - 70], [DC.xb0 + 40, 652], [DC.xb1 - 40, 652], [xv + 170, zv - 70], [xv + 170, zv + 70], [DC.xb1, zB - 22]], y0, y1, { cls: "eb-cast", owner: ov });
  disc("valv.tapa", FYL(xv, zv), y1, y1 + 26, 128, { tone: "mid" }, { cls: "eb-cast", owner: ov, extra: Dots(G.dotsOf(FYL(xv, zv), y1 + 26.4, 106, 8, P, { all: true }), { size: 0.5 }) });
  disc("valv.eje", FYL(xv, zv), y1 + 26, y1 + 110, 22, { tone: "mid" }, { cls: "eb-ss", owner: ov });
  box("valv.brida1", [DC.xb0 + 10, y0 - 30, 632], [DC.xb1 - 10, y1 + 30, 652], { tone: "mid" }, { cls: "eb-cast", owner: ov });
  box("valv.boca", [DC.xb0 + 50, y0, 560], [DC.xb1 - 50, y1, 632], { tone: "mid" }, { cls: "eb-ss", owner: ov });
  // la marca que cae del frente del lecho, entre el raspador y la banda, a la tolva
  const clump = (c, r) => { const n = 7, f = rnd() * 6; return Array.from({ length: n }, (_, i) => { const a = f + (TAU * i) / n, q2 = r * (0.7 + 0.5 * rnd()); return [c[0] + q2 * Math.cos(a), c[1], c[2] + q2 * Math.sin(a) * 0.8]; }); };
  let d = "", d2 = "";
  for (let i = 0; i < 90; i++) {
    const f = rnd(), z = 2280 - 800 * f, xm = RX(16760) + 70 * f, x = xm + (rnd() - 0.5) * 2 * (85 + 60 * f), y = -70 - 1040 * Math.pow(rnd(), 1.5);
    const q3 = pth1(clump([x, y, z], 24 + 26 * rnd()).map(pr));
    if (i % 2) d += q3; else d2 += q3;
  }
  put("marca.cae", [RX(16800), -600, 1900], `<path class="eb-marca" d="${d}"/><path class="eb-marca2" d="${d2}"/>`, [record(A.box([RX(16610), -1140, 1404], [RX(17010), -50, 2320], { name: "marca.cae", owner: "carcasa" }))]);
  ANCH.MARCA = [xv + 60, y1, 600];
  ANCH.DESCARGA = [RX(17000), -100, 1300];
  // el motorreductor, montado sobre el eje de la descarga, con su brazo de reacción
  const xs = EB.sprR, zs = BT.zc, om = "motor", yr0 = TH + 95;
  disc("motor.eje", FYL(xs, zs), TH + 70, yr0, 45, { tone: "mid" }, { cls: "eb-ss", owner: "banda" });
  box("motor.reductor", [xs - 150, yr0, zs - 150], [xs + 150, yr0 + 210, zs + 150], { tone: "mid" }, { cls: "eb-motor", owner: om, r: 18, steps: 4, bevel: 0.6 });
  disc("motor.tapa", FYL(xs, zs), yr0 + 210, yr0 + 226, 95, { tone: "mid" }, { cls: "eb-motor", owner: om });
  const Fm = { o: [xs, yr0 + 105, 0], a: [0, 0, -1], u: XD, v: [0, -1, 0] };
  disc("motor.brida", Fm, -(zs - 150), -(zs - 178), 112, { tone: "mid" }, { cls: "eb-motor", owner: om });
  let fins = "";
  for (let i = 0; i < 24; i++) { const a = (TAU * i) / 24, n3 = [Math.cos(a), Math.sin(a), 0]; if (G.dot3(n3, V3) > 0.12) fins += path3([[xs + 96.4 * n3[0], yr0 + 105 + 96.4 * n3[1], zs - 180], [xs + 96.4 * n3[0], yr0 + 105 + 96.4 * n3[1], zs - 470]]); }
  disc("motor.cuerpo", Fm, -(zs - 178), -(zs - 475), 96, { tone: "mid" }, { cls: "eb-motor", owner: om, extra: Ln(fins, { tone: "lo" }) });
  disc("motor.ventilador", Fm, -(zs - 475), -(zs - 540), 88, { tone: "mid" }, { cls: "eb-motor", owner: om });
  box("motor.oreja", [xs + 150, yr0 + 20, zs - 60], [xs + 215, yr0 + 50, zs + 10], { tone: "mid" }, { cls: "eb-motor", owner: om, r: 4 });
  box("motor.brazo", [xs + 172, yr0 + 50, 1010], [xs + 200, yr0 + 64, zs], { tone: "mid" }, { cls: "eb-ss", owner: om, r: 3 });
  box("motor.ancla", [xs + 150, 0, 985], [xs + 222, yr0 + 50, 1045], { tone: "mid" }, { cls: "eb-pint", owner: "carcasa", r: 3 });
  ANCH.MOTOR = [xs, yr0 + 201, zs - 330];
}

/* ====================================================================
   8 · las bombas de sección, sobre el piso, y las líneas de 2 in: la succión baja de la boca de cada tolva; la descarga
   sube al distribuidor de la sección anterior. La de la sección 1 sale a recuperación; a la de la 6 le llega también lo
   que recoge el drenaje final; el hexano limpio entra de arriba al distribuidor de la 6
   ==================================================================== */
const D2 = DN[50], ro = PI_.ro, yp = PI_.y, RB = 85;
const lineaDe = (s) => (s === 1 ? "eb-p1" : s === 2 ? "eb-p2" : s === 3 ? "eb-p3" : "eb-p6");
{
  const inlet = (name, x, owner) => {
    // la boca de la tolva, con su par de bridas; atraviesa la pared que se quitó
    const F = { o: [x, 0, HP.zN], a: YD, u: [-1, 0, 0], v: ZD3 };
    disc(`${name}.boca`, F, 0, 45, ro, { tone: "mid" }, { cls: "eb-ss", owner: "tolvas" });
    disc(`${name}.b0`, F, 45, 45 + D2.ft, D2.fl, { tone: "mid" }, { cls: "eb-cast", owner: "tolvas" });
    disc(`${name}.b1`, F, 45 + D2.ft, 45 + 2 * D2.ft, D2.fl, { tone: "mid" }, { cls: "eb-cast", owner });
    return 45 + 2 * D2.ft;
  };
  const pump = (s) => {
    const x0 = x0Sec(s), xn = x0 + PM.dn, xv = x0 + PM.dv, zp = PM.z, own = `bomba${s}`, cl = lineaDe(s), sg = `succion${s}`;
    // la bomba: brida y boca de succión hacia +x, voluta, linterna y motor hacia −x
    const F = FXM(yp, zp), hw = 38, Rv = 118;
    const sF = -(xv + hw + 62);
    disc(`${own}.sfl`, F, sF - D2.ft, sF, D2.fl, { tone: "mid" }, { owner: own, cls: "eb-bomba" });
    disc(`${own}.snz`, F, sF, -(xv + hw) + 4, ro + 6, { tone: "mid" }, { owner: own, cls: "eb-bomba" });
    const vol = [[-xv - hw, 62], [-xv - hw + 6, Rv - 18], [-xv - hw + 16, Rv, 1], [-xv + hw - 16, Rv, 1], [-xv + hw - 6, Rv - 18], [-xv + hw, 70]];
    turned(`${own}.voluta`, F, vol, { tone: "mid" }, { owner: own, cls: "eb-bomba" });
    const host = A.solid(F, vol.map(([q, r]) => [q, r]));
    const zd = zp + Rv + 34;
    saddle(`${own}.dnz`, { o: [xv, yp, zp], a: ZD3, u: YD, v: [-1, 0, 0] }, ro + 5, (t) => G.saddleStart(Rv, ro + 5, t), zd - zp, { tone: "mid" }, { owner: own, cls: "eb-bomba", hosts: [host] });
    disc(`${own}.dfl`, FZ(xv, yp, 0), zd, zd + D2.ft, D2.fl, { tone: "mid" }, { owner: own, cls: "eb-bomba" });
    const xa = -xv + hw;
    disc(`${own}.linterna`, F, xa, xa + 62, 68, { tone: "mid" }, { owner: own, cls: "eb-bomba" });
    let fins = "";
    for (let q = 0; q < 24; q++) { const a = (TAU * q) / 24, n3 = [0, Math.cos(a), Math.sin(a)]; if (G.dot3(n3, V3) > 0.12) fins += path3([[-(xa + 66), yp + 88.4 * n3[1], zp + 88.4 * n3[2]], [-(xa + 316), yp + 88.4 * n3[1], zp + 88.4 * n3[2]]]); }
    disc(`${own}.motor`, F, xa + 62, xa + 320, 88, { tone: "mid" }, { owner: own, cls: "eb-motor", extra: Ln(fins, { tone: "lo" }) });
    disc(`${own}.ventilador`, F, xa + 320, xa + 372, 80, { tone: "mid" }, { owner: own, cls: "eb-motor" });
    box(`${own}.caja`, [-(xa + 225), yp - 38, zp + 86], [-(xa + 135), yp + 38, zp + 136], { tone: "mid" }, { owner: own, cls: "eb-motor", r: 3 });
    const xb1 = xv + hw + 90, xb0 = -(xa + 400), zb = PM.plinth;
    box(`zocalo${s}`, [xb0 - 60, yp - 175, -90], [xb1 + 60, yp + 175, zb], { tone: "mid" }, { cls: "eb-conc", ground: true, r: 8, steps: 2, bevel: 0.5 });
    box(`${own}.base`, [xb0, yp - 125, zb], [xb1, yp + 125, zb + 24], { tone: "mid" }, { owner: own, cls: "eb-pint", r: 3 });
    box(`${own}.pie0`, [xv - 22, yp - 60, zb + 24], [xv + 22, yp + 60, zp - Rv + 1], { tone: "mid" }, { owner: own, cls: "eb-bomba", r: 2 });
    for (const [i, a, b] of [[1, 105, 150], [2, 250, 295]]) box(`${own}.pie${i}`, [-(xa + b), yp - 72, zb + 24], [-(xa + a), yp + 72, zp - 88 + 4], { tone: "mid" }, { owner: own, cls: "eb-motor", r: 2 });
    ANCH[`BOMBA${s}`] = [xv, yp + 70, zp + 60];
    // la succión: de la boca de la tolva baja, con su válvula de corte, y dobla a la bomba
    const y1 = inlet(sg, xn, `${sg}.n`), zv = 1180, xs = -(sF - D2.ft) + D2.ft;
    disc(`${sg}.fl`, F, sF - 2 * D2.ft, sF - D2.ft, D2.fl, { tone: "mid" }, { cls: "eb-cast", owner: `${sg}.n` });
    const v = ballValve(`${sg}.valv`, { o: [xn, yp, 0], a: [0, 0, -1], u: XD, v: [0, -1, 0] }, -zv, D2, { owner: `${sg}.v`, stem: YD, lever: 150 });
    const zv1 = -v.s1;
    if (s === 6) {
      // la te donde entra lo del drenaje final
      const zT = 1330, c = [xn, yp, zT], Rt = 50, xd = x0Sec(7) + 520;
      ball(`${sg}.te`, c, Rt, { tone: "mid" }, { owner: `${sg}.te`, cls: cl });
      tubeItems(`${sg}.p0`, G.fillet([[xn, y1, HP.zN], [xn, yp, HP.zN], [xn, yp, zT + entry(Rt, ro)]], RB, 8), ro, { cls: cl, owner: sg });
      tubeItems(`${sg}.p1`, [[xn, yp, zT - entry(Rt, ro)], [xn, yp, zv]], ro, { cls: cl, owner: sg });
      const y2 = inlet("drenaje", xd, "drenaje.n");
      tubeItems("drenaje.p", G.fillet([[xd, y2, HP.zN], [xd, yp, HP.zN], [xd, yp, zT + 10], [xn + entry(Rt, ro), yp, zT]], RB, 8), ro, { cls: cl, owner: "drenaje" });
      ANCH.LINEA_DRENAJE = [(xn + xd) / 2, yp + ro, zT + 5];
    } else tubeItems(`${sg}.p0`, G.fillet([[xn, y1, HP.zN], [xn, yp, HP.zN], [xn, yp, zv]], RB, 8), ro, { cls: cl, owner: sg });
    tubeItems(`${sg}.p2`, G.fillet([[xn, yp, zv1], [xn, yp, zp], [-(sF - 2 * D2.ft), yp, zp]], RB, 8), ro, { cls: cl, owner: sg });
    return { xv, zd: zd + D2.ft };
  };
  const down = (s, cl, own, zTop, feed) => {
    // la bajada a un distribuidor, con su válvula, y el codo que entra en el tubo
    const xd = x0Sec(s) + DS.dx, zv = 3860;
    disc(`dist${s}.b0`, FYL(xd, DS.z), 60, 60 + D2.ft, D2.fl, { tone: "mid" }, { cls: "eb-cast", owner: `dist${s}` });
    disc(`dist${s}.b1`, FYL(xd, DS.z), 60 + D2.ft, 60 + 2 * D2.ft, D2.fl, { tone: "mid" }, { cls: "eb-cast", owner: own + ".n" });
    const v = ballValve(`${own}.valv`, { o: [xd, yp, 0], a: [0, 0, -1], u: XD, v: [0, -1, 0] }, -zv, D2, { owner: own + ".v", stem: YD, lever: 150 });
    // el codo es un accesorio forjado: los dos tramos entran en él
    ball(`${own}.codo`, [xd, yp, DS.z], 46, { tone: "mid" }, { owner: `${own}.codo`, cls: cl });
    tubeItems(`${own}.baja1`, [[xd, yp, -v.s1], [xd, yp, DS.z + entry(46, ro)]], ro, { cls: cl, owner: own });
    tubeItems(`${own}.baja2`, [[xd, yp - entry(46, ro), DS.z], [xd, 60 + 2 * D2.ft, DS.z]], ro, { cls: cl, owner: own });
    return { xd, zv, valv: v };
  };
  // sección 1: a recuperación
  const p1 = pump(1), zL = PI_.zLow, zR = PI_.zRun;
  disc("desc1.fl", FZ(p1.xv, yp, 0), p1.zd, p1.zd + D2.ft, D2.fl, { tone: "mid" }, { cls: "eb-cast", owner: "desc1.n" });
  tubeItems("desc1.p", G.fillet([[p1.xv, yp, p1.zd + D2.ft], [p1.xv, yp, zL], [-820, yp, zL]], RB, 8), ro, { cls: "eb-p1", owner: "desc1" });
  disc("desc1.fin", FXM(yp, zL), 820, 820 + D2.ft, D2.fl, { tone: "mid" }, { cls: "eb-cast", owner: "desc1.n" });
  ANCH.RECUPERACION = [-700, yp + ro, zL];
  // las secciones 2 y 6: arriba, al distribuidor anterior
  const p2 = pump(2), xr2 = x0Sec(2) + 20, d1 = down(1, "eb-p2", "desc2");
  disc("desc2.fl", FZ(p2.xv, yp, 0), p2.zd, p2.zd + D2.ft, D2.fl, { tone: "mid" }, { cls: "eb-cast", owner: "desc2.n" });
  tubeItems("desc2.p", G.fillet([[p2.xv, yp, p2.zd + D2.ft], [p2.xv, yp, zL], [xr2, yp, zL], [xr2, yp, zR], [d1.xd, yp, zR], [d1.xd, yp, d1.zv]], RB, 8), ro, { cls: "eb-p2", owner: "desc2" });
  ANCH.SUBE = [xr2, yp + ro, 3000];
  const d2 = down(2, "eb-p3", "desc3");
  tubeItems("desc3.p", G.fillet([[xBrk("L", zR), yp, zR], [d2.xd, yp, zR], [d2.xd, yp, d2.zv]], RB, 8), ro, { cls: "eb-p3", owner: "desc3", ends: [false, true] });
  const p6 = pump(6), xr6 = x0Sec(6) + 20;
  disc("desc6.fl", FZ(p6.xv, yp, 0), p6.zd, p6.zd + D2.ft, D2.fl, { tone: "mid" }, { cls: "eb-cast", owner: "desc6.n" });
  tubeItems("desc6.p", G.fillet([[p6.xv, yp, p6.zd + D2.ft], [p6.xv, yp, zL], [xr6, yp, zL], [xr6, yp, zR], [xBrk("R", zR), yp, zR]], RB, 8), ro, { cls: "eb-p6", owner: "desc6", ends: [true, false] });
  // el hexano limpio
  const d6 = down(6, "eb-p6", "hexano"), zH = 4640;
  tubeItems("hexano.p", [[d6.xd, yp, zH], [d6.xd, yp, d6.zv]], ro, { cls: "eb-p6", owner: "hexano" });
  disc("hexano.fl", FZ(d6.xd, yp, 0), zH, zH + D2.ft, D2.fl, { tone: "mid" }, { cls: "eb-cast", owner: "hexano.n" });
  ANCH.HEXANO = [d6.xd, yp + ro, 4350];
}
/* ====================================================================
   9 · la salida de vapores, en el techo
   ==================================================================== */
{
  const V = EB.vapor, d = DN[150], F = FZ(V.x, V.y, 0), own = "vapor";
  disc("vapor.refuerzo", F, ZR + TH, ZR + TH + 12, d.ro + 70, { tone: "mid" }, { cls: "eb-ss", owner: own });
  disc("vapor.cuello", F, ZR + TH + 12, 4120, d.ro, { tone: "mid" }, { cls: "eb-ss", owner: own });
  disc("vapor.b0", F, 4120, 4120 + d.ft, d.fl, { tone: "mid" }, { cls: "eb-cast", owner: own });
  disc("vapor.b1", F, 4120 + d.ft, 4120 + 2 * d.ft, d.fl, { tone: "mid" }, { cls: "eb-cast", owner: own + "2" });
  disc("vapor.tubo", F, 4120 + 2 * d.ft, 4420, d.ro, { tone: "mid" }, { cls: "eb-ss", owner: own + "2" });
  ANCH.VAPORES = [V.x + d.ro * 0.4, V.y + d.ro * 0.8, 4330];
}
function arrowOf(ctl, cl, { w = 5.6, h = 10, r = 10 } = {}) {
  const smooth = (c, n = 24) => {
    const out = [];
    for (let i = 0; i < c.length - 1; i++) {
      const p0 = c[Math.max(0, i - 1)], p1 = c[i], p2 = c[i + 1], p3 = c[Math.min(c.length - 1, i + 2)];
      for (let j = 0; j < n; j++) {
        const t = j / n, t2 = t * t, t3 = t2 * t;
        out.push([0, 1, 2].map((q) => 0.5 * (2 * p1[q] + (-p0[q] + p2[q]) * t + (2 * p0[q] - 5 * p1[q] + 4 * p2[q] - p3[q]) * t2 + (-p0[q] + 3 * p1[q] - 3 * p2[q] + p3[q]) * t3)));
      }
    }
    out.push(c[c.length - 1]);
    return out;
  };
  const pts = ctl.length > 2 ? smooth(ctl) : [ctl[0], G.lerp3(ctl[0], ctl[1], 0.5), ctl[1]];
  const sc = pts.map(at), n = sc.length, b = sc[n - 1], a = sc[Math.max(0, n - 4)], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L;
  const base = [b[0] - ux * h, b[1] - uy * h];
  const keep = sc.filter((p) => (p[0] - b[0]) * ux + (p[1] - b[1]) * uy < -h + 0.5);
  const line = keep.map(([x, y], i) => (i ? "L" : "M") + r10(x) + " " + r10(y)).join("") + "L" + r10(base[0]) + " " + r10(base[1]);
  const head = `M${r10(b[0])} ${r10(b[1])}L${r10(base[0] - uy * w)} ${r10(base[1] + ux * w)}L${r10(base[0] + uy * w)} ${r10(base[1] - ux * w)}Z`;
  return { mid: pts[Math.floor(pts.length / 2)], svg: `<path class="eb-fo" d="${line}"/><path class="eb-f${cl}" d="${line}"/><path class="eb-f${cl}-p" d="${head}"/>`, shapes: [A.tube(pts, r), A.ball(pts[pts.length - 1], w / G.scaleOf(P))] };
}
function arrow(name, ctl, cl, opts = {}) { const f = arrowOf(ctl, cl, opts); put(name, f.mid, f.svg, f.shapes); }

/* ====================================================================
   10 · las flechas (la hojuela, la banda, la miscela que sube, el hexano, la marca y los vapores), los números de las
   secciones y la persona
   ==================================================================== */
{
  const yf = yp + ro + 70;
  // puntas sobre los tubos: hacia dónde va la miscela
  const punta = (name, p, dir) => {
    const a = at(p), b = at(G.add3(p, G.mul3(dir, 100))), L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L, h = 6, w = 5.4;
    const q = [[a[0] + ux * h, a[1] + uy * h], [a[0] - ux * h - uy * w, a[1] - uy * h + ux * w], [a[0] - ux * h + uy * w, a[1] - uy * h - ux * w]];
    const pf = G.add3(p, G.mul3(V3, ro + 54));
    put(name, pf, `<path class="eb-punta-m" d="${pth1(q)}"/>`, [A.ball(pf, 52)]);
  };
  const zz = PI_.zRun, x2 = x0Sec(2) + 20, x6 = x0Sec(6) + 20, xd1 = x0Sec(1) + DS.dx, xd2 = x0Sec(2) + DS.dx;
  punta("punta.2a", [x2, yp, 1900], ZD3); punta("punta.2b", [(x2 + xd1) / 2, yp, zz], [-1, 0, 0]);
  punta("punta.3", [(xl1 + xd2) / 2, yp, zz], [-1, 0, 0]);
  punta("punta.6a", [x6, yp, 1900], ZD3);
  punta("punta.1", [250, yp, PI_.zLow], [-1, 0, 0]);
  punta("punta.7", [x0Sec(7) - 200, yp, 1337], [-1, 0, 0]);
  arrow("flujo.hojuela", [[450, -500, 5420], [450, -500, 5080]], "s");
  arrow("flujo.banda.izq", [[1500, 60, 2420], [2700, 60, 2420]], "s");
  arrow("flujo.banda.der", [[RX(14500), 60, 2420], [RX(15600), 60, 2420]], "s");
  arrow("flujo.marca", [[(DC.xb0 + DC.xb1) / 2, (DC.yb0 + DC.yb1) / 2, 540], [(DC.xb0 + DC.xb1) / 2, (DC.yb0 + DC.yb1) / 2, 200]], "s");
  arrow("flujo.recupera", [[-860, yp, PI_.zLow], [-1200, yp, PI_.zLow]], "m");
  arrow("flujo.hexano", [[x0Sec(6) + DS.dx, yp, 5060], [x0Sec(6) + DS.dx, yp, 4730]], "h");
  arrow("flujo.vapor", [[EB.vapor.x, EB.vapor.y, 4440], [EB.vapor.x, EB.vapor.y, 4760]], "v");
}
{
  const PS = process.env.EB_PER ? Object.fromEntries(["x", "y", "rumbo"].map((kk, i) => [kk, Number(process.env.EB_PER.split(",")[i])])) : EB.persona;
  const per = personaDePie({ P, pie: [PS.x, PS.y, 0], rumbo: PS.rumbo, mm: 1, adelante: "izq" });
  per.shapes.forEach(record);
  put("persona", per.ref, per.svg, per.shapes);
  ANCH.PERSONA = per.anclas.CADERA;
}
/* ---------- orden y salida ---------- */
if (process.env.EB_ITEM) {
  for (const nm of process.env.EB_ITEM.split(",")) {
    const me = R_.items.find((it) => it.name === nm);
    for (const it of R_.items) {
      if (it === me) continue;
      const o = A.overlapsOf([me, it], PA, { step: STEP });
      for (const pp of o.pairs) console.log(nm, "|", it.name, "  ", pp.front.map((f) => f.area.toFixed(1)).join(" / "));
    }
  }
  process.exit(0);
}
const t0 = Date.now();
A.settle(R_, PA, { step: FAST ? 0.6 : STEP });
console.log("orden:", ((Date.now() - t0) / 1000).toFixed(1), "s");
R_.items.sort((a, b) => a.key - b.key);
const shades = (p, f, t, s0, s1, s2, s3) => `--anatomy-paper:${p};--anatomy-face:${f};--anatomy-top:${t};--anatomy-shade-0:${s0};--anatomy-shade-1:${s1};--anatomy-shade-2:${s2};--anatomy-shade-3:${s3}`;
const ACERO = shades("#eef0f2", "#eef0f2", "#f7f8f9", "#c9ced3", "#d6dade", "#e1e4e7", "#eceef0");
const FUND = shades("#dfe2e5", "#dfe2e5", "#e9ebed", "#c1c6cb", "#cacfd3", "#d3d7da", "#dadde0");
const PINT = shades("#e4e8ea", "#e4e8ea", "#edf0f1", "#c7cdd1", "#d0d5d8", "#d8dcdf", "#dfe2e4");
const O = { s0: "#e3cf7a", s1: "#e8d78e", s2: "#eddfa3", s3: "#f0e4b0", c: "#f3e9be", t: "#f7f0d2", o: "#b08a1e" };
const CSS = `.eb-ss{${ACERO}}.eb-banda{${FUND}}.eb-cast{${FUND}}.eb-bomba{${FUND}}
.eb-pint{${PINT}}.eb-motor{${PINT}}.eb-casco{${PINT}}
.eb-conc{${shades("#e8e6e1", "#e8e6e1", "#efede9", "#d2cfc8", "#d9d6d0", "#dfddd7", "#e4e2dc")}}
.eb-p1{${shades(O.s2, O.s2, O.s3, O.s0, O.s0, O.s1, O.s2)}}
.eb-p2{${shades(O.c, O.c, O.t, O.s0, O.s1, O.s2, O.s3)}}.eb-p3{${shades(O.c, O.c, O.t, O.s0, O.s1, O.s2, O.s3)}}
.eb-p6{${shades(O.t, O.t, O.t, O.s2, O.s3, O.c, O.t)}}
.eb-m1-f{fill:${O.s0}}.eb-m1-t{fill:${O.s1}}.eb-m2-f{fill:${O.s1}}.eb-m2-t{fill:${O.s2}}.eb-m3-f{fill:${O.s2}}.eb-m3-t{fill:${O.s3}}
.eb-m5-f{fill:${O.s3}}.eb-m5-t{fill:${O.c}}.eb-m6-f{fill:${O.c}}.eb-m6-t{fill:${O.t}}
.eb-lecho-f{fill:#c6b68f}.eb-lecho-t{fill:#d9cfb8}.eb-lecho-x{fill:#b8a67a}
.eb-h1{fill:#e3dbc8}.eb-h2{fill:#a89464}
.eb-ov0{fill:${O.o};fill-opacity:.3}.eb-ov1{fill:${O.o};fill-opacity:.24}.eb-ov2{fill:${O.o};fill-opacity:.16}.eb-ov3{fill:${O.o};fill-opacity:.12}.eb-ov4{fill:${O.o};fill-opacity:.05}.eb-ov5{fill:${O.o};fill-opacity:.02}.eb-ov6{fill:${O.o};fill-opacity:0}
.eb-mojado{fill:${O.o};fill-opacity:.28}.eb-mojado6{fill:${O.o};fill-opacity:.16}
.eb-hilo{fill:none;stroke:${O.o};stroke-width:1px}.eb-hilo6{fill:none;stroke:${O.o};stroke-width:.8px}
.eb-chorro{fill:none;stroke:${O.o};stroke-width:.8px}.eb-chorro6{fill:none;stroke:${O.o};stroke-width:.7px}
.eb-gota{fill:none;stroke:${O.o};stroke-width:1px}.eb-gota6{fill:none;stroke:${O.o};stroke-width:.8px}
.eb-marca{fill:#cfc2a3;stroke:#7a5634;stroke-width:.5px}.eb-marca2{fill:#b8a67a;stroke:#7a5634;stroke-width:.5px}.eb-marca-t{fill:#c6b68f}
.eb-hueco{fill:#8a96a3}.eb-malla{fill:#8a96a3}.eb-vidrio{fill:#dfe9f1}
.eb-fs{fill:none;stroke:#7a5634;stroke-width:2.6px;stroke-linecap:round}.eb-fs-p{fill:#7a5634}
.eb-fm{fill:none;stroke:#b08a1e;stroke-width:2.6px;stroke-linecap:round}.eb-fm-p{fill:#b08a1e}
.eb-fh{fill:none;stroke:#525c64;stroke-width:2.6px;stroke-linecap:round}.eb-fh-p{fill:#525c64}
.eb-fv{fill:none;stroke:#c2410c;stroke-width:2.6px;stroke-linecap:round}.eb-fv-p{fill:#c2410c}
.eb-punta-m{fill:#b08a1e;stroke:#ffffff;stroke-width:1px;stroke-linejoin:round}
.eb-fo{fill:none;stroke:#ffffff;stroke-width:5.4px;stroke-linecap:round;stroke-opacity:.85}
${CSS_PERSONA}`;
const groupsSvg = R_.items.map((item) => `<g class="it" data-name="${item.name}">${item.svg}</g>`);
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
const svg = k.figureSvg({ width: W, height: H, label: "Extractor de percolación de banda en corte", body: [`<style>${CSS}</style><defs>${DEFS.join("")}</defs><g class="eb-items">${groupsSvg.join("")}</g>`] });
const OUT = join(HERE, "out");
mkdirSync(OUT, { recursive: true });
const svgOut = compact(svg);
writeFileSync(join(OUT, "fig.svg"), svgOut);
writeFileSync(join(OUT, "fig.css"), k.ISO_CSS);
writeFileSync(join(HERE, "preview.html"), k.pageHtml({ title: "Extractor de banda", theme: "light", width: W, body: `<div class="iso-stage">${svgOut}</div>`, script: "" }));
console.log("items", R_.items.length, "scale", G.scaleOf(P).toFixed(4), "svg", Math.round(svgOut.length / 1024), "KB");
writeFileSync(join(OUT, "fig_data.json"), JSON.stringify({ P, W, H, ANCLAS: ANCH }));
// los cruces en la pantalla que se miraron y están bien: un tubo que pasa por delante de una pieza que queda medio metro
// o más atrás (el piso, las patas, el rastrillo, el lecho, el tornillo de la compuerta), y la palanca de su propia válvula
if (!FAST) A.auditOrExit(R_, PA, { crowd: [
  ["desc2.p", "compuerta.tornillo"], ["desc3.p", "rastrillo2"], ["hexano.*", "rastrillo6"], ["hexano.*", "lecho.der"], ["succion2.p2", "pata2.1"],
  ["drenaje.p", "larguero.der.b"], ["drenaje.p", "piso.der"], ["desc1.p", "pata1.0"], ["desc6.p", "pata4.0"], ["succion*", "piso*"],
  ...["succion1", "succion2", "succion6", "desc2", "desc3", "hexano"].map((t) => [`${t}.*`, `${t}.valv.lever`]),
] });
