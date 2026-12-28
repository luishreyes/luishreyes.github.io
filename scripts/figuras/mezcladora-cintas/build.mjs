/* ====================================================================
   Mezcladora de cintas por lotes en isométrico (skill anatomy), para el capítulo 9 del libro de operaciones unitarias.
   Concepto: una artesa en U con un rotor de dos cintas helicoidales de manos contrarias. La exterior arrastra el polvo
   por la pared hacia el centro, la interior lo devuelve junto al eje hacia los extremos, y el lote sale por la
   compuerta del centro del fondo.
   Corte: el plano vertical del eje (y = 0). Se quita lo que mira al lector de la artesa, las tapas, la cubierta y la
   descarga; el rotor, los sellos, los rodamientos y el bastidor van enteros.
   Uso: node build.mjs [--detalle] [--audit] [--fast]   (MZ_ITEM="pieza" lista lo que se cruza con ella en pantalla;
   MZ_PAIRS="pieza", los pares del orden)
   Unidades: 1 = 1 mm. Medidas en geo.mjs; las piezas del banco, en ../secador-rotatorio/banco.mjs.
   ==================================================================== */
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { banco, compact, k, G, A, X, PI, TAU, D2R, XD, YD, ZD, unit, add, sub, mul, len, cross, dot, rect, circ, sector, frameUp, FXL, FYL, FZ, pth1, pthO } from "../secador-rotatorio/banco.mjs";
import { MZ, R, L, XE, HR, NIVEL, angulo, mano } from "./geo.mjs";
import { CSS } from "./estilo.mjs";
import { personaDePie as PER } from "../persona.mjs";
const HERE = dirname(fileURLToPath(import.meta.url));
const FAST = process.argv.includes("--fast"), DET = process.argv.includes("--detalle");
const ANCH = {}, ZA = MZ.ZA, T = MZ.T, RO = MZ.rotor, TP = MZ.tapa, CU = MZ.cubierta;
const W0 = DET ? 400 : 1000, H0 = DET ? 400 : 880;

const EXT = [
  [-1960, 60, 0], [-1960, 60, 700], [-1650, -230, 2460], [1920, 400, 0], [1920, -460, 700], [1690, -760, ZA + 170], [1570, 535, 0], [60, -250, 2330],
];
// el detalle: el extremo derecho del eje, dentro de un círculo de RDET, a MDET px por milímetro y con su propia cámara
const CDET = [1134, 0, ZA + 4], MDET = 0.95, RDET = 196, AZD = 74, ELD = 15;
const enCirculo = (c, r, az, el) => { const a = az * D2R, e = el * D2R, u = [Math.sin(a), -Math.cos(a), 0], v = [-Math.cos(a) * Math.sin(e), -Math.sin(a) * Math.sin(e), Math.cos(e)]; return [add(c, mul(u, r)), add(c, mul(u, -r)), add(c, mul(v, r)), add(c, mul(v, -r))]; };
const B = DET
  ? banco({ EXT: enCirculo(CDET, RDET / MDET, AZD, ELD), W: W0, H: H0, pad: W0 / 2 - RDET, AZ: AZD, EL: ELD })
  : banco({ EXT, W: W0, H: H0, pad: 8, AZ: MZ.AZ, EL: MZ.EL });
const { P, C, V3, L3, HV, KS, at, pr, S, Ln, Dots, path3, PA, R_, record, put, wrap, box, fp, disc, turned, aro, surface, toned, flatFace, cutFace, caras, ducto, flecha, BAND } = B;
const FX = FXL(0, ZA);
const SE = { x0: XE + TP.t, brida: 14, rb: 108, rc: 84, x1: XE + TP.t + 102, prensa: XE + TP.t + 126, rp: 104, aire: XE + TP.t + 27 };
const RD = { x: 1258, w: 112, r: 118 };
const azar = (s) => () => { s |= 0; s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
// la cara cortada de una lámina o una pieza por el plano y = 0: puntos [x, z] con z desde el piso
const corte = (pts, cls = "mzc-cut", holes = []) => cutFace(pts.map(([x, z]) => [x, 0, z]), cls, holes.map((h) => h.map(([x, z]) => [x, 0, z])));
const rc = (x0, x1, z0, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
// un tornillo de cabeza hexagonal visto de frente a lo largo de a: solo sus trazos, sobre la cara de la pieza que lo lleva
const hexa = (c, a, r) => { const F = frameUp(c, a), pts = Array.from({ length: 6 }, (_, i) => add(c, add(mul(F.u, r * Math.cos((i * PI) / 3)), mul(F.v, r * Math.sin((i * PI) / 3))))); return Ln(path3(pts, true), { tone: "mid" }); };
const corona = (F, s, r, n, rb, ph = 0) => Array.from({ length: n }, (_, i) => { const t = ph + (TAU * i) / n; return hexa(add(add(F.o, mul(F.a, s)), add(mul(F.u, r * Math.cos(t)), mul(F.v, r * Math.sin(t)))), F.a, rb); }).join("");

/* ====================================================================
   1 · la artesa: medio cilindro y paredes rectas, cortada por y = 0
   ==================================================================== */
function artesa() {
  const own = "artesa", Rt = R + T, x0 = -XE, x1 = XE;
  const arc = (r, a, b, n) => Array.from({ length: n + 1 }, (_, i) => { const f = a + ((b - a) * i) / n; return [r * Math.cos(f), r * Math.sin(f)]; });
  // la mitad de atrás: de φ = 180° (el nivel del eje) a 270° (el fondo)
  const sec = [...arc(R, PI, 1.5 * PI, 28), ...arc(Rt, 1.5 * PI, PI, 28), [-Rt, HR], [-R, HR]];
  const sh = A.prism(FX, sec, x0, x1, { name: own, owner: own, ground: false, cut: A.box([MZ.gate.x0, -MZ.gate.y - 4, ZA - R - 60], [MZ.gate.x1, 10, ZA - R + 40]) });
  record(sh);
  // por dentro solo se ve la pared recta: el lote tapa el medio cilindro
  const dentro = toned((o) => surface((f, u) => [x0 + (x1 - x0) * u, -R, ZA + f], () => YD, 0, HR, 1, o), "mzc-in");
  const linea = Ln(path3([[x0, -R, ZA + HR], [x1, -R, ZA + HR]]), { tone: "faint" });
  put("artesa", [0, -R, ZA + HR / 2], dentro + linea, [A.box([x0, -Rt, ZA], [x1, -R, ZA + HR])]);
  const G0 = MZ.gate;
  // el corte de la lámina, abierto en la boca de descarga
  put("artesa.corte", [0, 0, ZA - R - T / 2], corte(rc(x0, G0.x0, ZA - Rt, ZA - R)) + corte(rc(G0.x1, x1, ZA - Rt, ZA - R)), [A.box([x0, -1, ZA - Rt], [x1, 0, ZA - R])]);
  // los refuerzos: cinchos por fuera de la lámina
  for (const [i, xr] of [-660, -330, 330, 660].entries()) {
    const s2 = [...arc(Rt, PI, 1.5 * PI, 24), ...arc(Rt + 55, 1.5 * PI, PI, 24)];
    fp(`cincho${i}`, FX, s2, xr - 6, xr + 6, "mzc-ss", { owner: own, extra: corte(rc(xr - 6, xr + 6, ZA - Rt - 55, ZA - Rt)) });
  }
  ANCH.ARTESA = [-610, 0, ZA - R - T / 2];
}
MZ.gate = { x0: -130, x1: 130, y: 135 };

/* ---------- las tapas de los extremos ---------- */
function tapas() {
  const hueco = 58, n = 14, half = Array.from({ length: n + 1 }, (_, i) => { const f = 1.5 * PI - (PI * i) / n; return [hueco * Math.cos(f), hueco * Math.sin(f)]; }).map(([y, z]) => [Math.min(0, y), z]);
  const Rb = TP.y, fuera = Array.from({ length: 29 }, (_, i) => { const f = PI + (i * PI) / 56; return [i === 28 ? 0 : Rb * Math.cos(f), Rb * Math.sin(f)]; });
  const sec = [[0, -Rb], [0, -hueco], ...half.slice(1, -1), [0, hueco], [0, HR], [-Rb, HR], ...fuera.slice(0, -1)];
  for (const [nm, a, b] of [["izq", -XE - TP.t, -XE], ["der", XE, XE + TP.t]]) {
    const F = FX, pernos = nm === "der" ? "" : "";
    fp(`tapa.${nm}`, F, sec, a, b, "mzc-ss", { owner: "artesa", extra: corte(rc(a, b, ZA - Rb, ZA - hueco)) + corte(rc(a, b, ZA + hueco, ZA + HR)) + pernos, crease: "faint" });
    // la pestaña de arriba, donde se atornilla la cubierta
    const f0 = nm === "der" ? b : a - 45, f1 = nm === "der" ? b + 45 : a;
    box(`pestana.${nm}`, [f0, -TP.y, ZA + HR - 10], [f1, 0, ZA + HR], "mzc-ss", { owner: "artesa", r: 0, steps: 1, extra: corte(rc(f0, f1, ZA + HR - 10, ZA + HR)) });
  }
  // los montantes de atrás, de la mesa a la cara de afuera de cada tapa (los de adelante se fueron con el corte)
  for (const [nm, a, b] of [["izq", -XE - TP.t - 70, -XE - TP.t], ["der", XE + TP.t, XE + TP.t + 70]]) box(`montante.${nm}`, [a, -470, 730], [b, -390, ZA - 230], "mzc-paint", { owner: "artesa", r: 0, steps: 1 });
}

/* ---------- la cubierta: una campana baja que deja pasar la cinta por encima del borde ---------- */
function cubierta() {
  const own = "artesa", z0 = ZA + HR, z1 = ZA + CU.z, x1 = XE + TP.t;
  for (const [nm, a, b, s] of [["izq", -x1, -x1 + CU.t, -1], ["der", x1 - CU.t, x1, 1]]) {
    box(`falda.${nm}`, [a, -CU.y, z0], [b, 0, z1], "mzc-ss", { owner: own, r: 0, steps: 1, extra: corte(rc(a, b, z0, z1)) });
    const f0 = s > 0 ? b : a - 45, f1 = s > 0 ? b + 45 : a;
    box(`pestana2.${nm}`, [f0, -CU.y, z0], [f1, 0, z0 + 10], "mzc-ss", { owner: own, r: 0, steps: 1, extra: corte(rc(f0, f1, z0, z0 + 10)) + [-90, -250, -410].map((y) => hexa([(f0 + f1) / 2 + 2, y, z0 + 10], ZD, 9)).join("") });
  }
  record(A.box([-x1, -CU.y, z0], [x1, -CU.y + CU.t, z1], { name: "falda.atras", owner: own }));
  box("cubierta", [-x1, -CU.y, z1], [x1, 0, z1 + CU.t], "mzc-ss", { owner: own, r: 0, steps: 1, extra: corte(rc(-x1, x1, z1, z1 + CU.t)) });
  for (const [i, x] of [-330, 345, 900].entries()) box(`costilla${i}`, [x - 5, -CU.y + 20, z1 + CU.t], [x + 5, 0, z1 + CU.t + 45], "mzc-ss", { owner: own, r: 0, steps: 1, extra: corte(rc(x - 5, x + 5, z1 + CU.t, z1 + CU.t + 45)) });
}

/* ====================================================================
   2 · el lote, cortado por y = 0
   ==================================================================== */
const zTop = (x) => ZA + NIVEL + 7 * Math.sin(x / 120) + 4 * Math.sin(x / 47 + 1);
function lote() {
  const [xa, xb] = [-XE, XE], top = Array.from({ length: 50 }, (_, i) => { const x = xa + ((xb - xa) * i) / 49; return [x, zTop(x)]; });
  const cara = [[xa, 0, ZA - R], [xb, 0, ZA - R], ...top.slice().reverse().map(([x, z]) => [x, 0, z])];
  const arriba = [...top.map(([x, z]) => [x, 0, z]), ...top.slice().reverse().map(([x, z]) => [x, -R, z])];
  const face = (cls, pts) => `<path class="${cls}" d="${pth1(pts.map(pr))}"/>`;
  let s = "";
  if (xb < XE - 5) {
    const sx = [[xb, 0, ZA - R], [xb, 0, zTop(xb)], [xb, -R, zTop(xb)], ...Array.from({ length: 25 }, (_, i) => { const f = PI + (i * PI) / 48; return [xb, R * Math.cos(f), ZA + R * Math.sin(f)]; })];
    s += face("mzc-se-x", sx) + Ln(path3(sx, true), { tone: "mid" });
  }
  s += face("mzc-se-t", arriba) + face("mzc-se-f", cara);
  // el grano: puntos sueltos en las dos caras
  const rnd = azar(7), g = ["", ""];
  const pto = (p) => { const [x, y] = pr(p); return `M${x.toFixed(1)} ${y.toFixed(1)}h.01`; };
  for (let i = 0; i < 1500 * ((xb - xa) / L); i++) { const x = xa + 8 + (xb - xa - 16) * rnd(), z = ZA - R + 8 + (zTop(x) - ZA + R - 14) * rnd(); g[i % 5 < 3 ? 0 : 1] += pto([x, 0, z]); }
  for (let i = 0; i < 520 * ((xb - xa) / L); i++) { const x = xa + 8 + (xb - xa - 16) * rnd(), y = -R + 8 + (R - 16) * rnd(); g[i % 5 < 3 ? 0 : 1] += pto([x, y, zTop(x)]); }
  s += `<path class="mzc-g0" d="${g[0]}"/><path class="mzc-g1" d="${g[1]}"/>`;
  HUNDIDO.sort((a, b) => a[0] - b[0]);
  s += HUNDIDO.map(([, d, l]) => `<path class="mzc-hund" d="${d}"/><path class="mzc-hund-l" d="${l}"/>`).join("");
  s += Ln(path3(cara, true) + path3(top.map(([x, z]) => [x, -R, z])), { tone: "mid" });
  const F = { o: [0, 0, 0], a: YD, u: ZD, v: XD };
  put("lote", [(xa + xb) / 2, -R / 2, ZA - 200], `<g class="mzc-lote">${s}</g>`, [A.prism(F, [[ZA - R, xa], [ZA - R, xb], [ZA + NIVEL, xb], [ZA + NIVEL, xa]], -R, -1)]);
  ANCH.LOTE = [-770, 0, ZA - 458];
}

/* ====================================================================
   3 · el rotor: eje, cubos, brazos y las dos cintas, que cambian de mano en el centro
   ==================================================================== */
const er = (f) => [0, Math.cos(f), Math.sin(f)], et = (f) => [0, -Math.sin(f), Math.cos(f)];
const clipZ = (pts, z0) => { // lo que queda por encima de z0 (o todo, si z0 es null)
  if (z0 === null) return pts;
  const out = [];
  for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length], ia = a[2] >= z0, ib = b[2] >= z0; if (ia) out.push(a); if (ia !== ib) out.push(G.lerp3(a, b, (z0 - a[2]) / (b[2] - a[2]))); }
  return out;
};
const clipL = (pts, z0) => { // los tramos de una polilínea por encima de z0
  if (z0 === null) return [pts];
  const out = []; let cur = [];
  for (let i = 0; i < pts.length; i++) {
    const b = pts[i], ib = b[2] >= z0;
    if (i) { const a = pts[i - 1], ia = a[2] >= z0; if (ia !== ib) { const m = G.lerp3(a, b, (z0 - a[2]) / (b[2] - a[2])); if (ia) { cur.push(m); out.push(cur); cur = []; } else cur = [m]; } }
    if (ib) cur.push(b);
  }
  if (cur.length > 1) out.push(cur);
  return out;
};
const MALLA = [], FLECHAS = [];                             // los tramos dibujados de las cintas y las flechas del polvo, para la cuenta de la mano
const HUNDIDO = [];                                         // lo que queda detrás del corte, dentro del lote
const clipBajo = (pts, z0) => clipZ(pts.map(([x, y, z]) => [x, y, -z]), -z0).map(([x, y, z]) => [x, y, -z]);
function cinta(cual, nm, xa, xb) {
  const { r0, r1, t } = RO[cual], ht = t / 2, kp = RO.paso / TAU, h = mano(cual, (xa + xb) / 2), phi = (x) => angulo(cual, x);
  const mid = (r, x) => [x, r * Math.cos(phi(x)), ZA + r * Math.sin(phi(x))];
  const nrm = (r, x) => unit(sub(mul(XD, r), mul(et(phi(x)), h * kp)));
  const off = (r, x, s) => add(mid(r, x), mul(nrm(r, x), s * ht));
  // tramos de 22,5°, partidos donde la cinta cruza el plano y = 0
  const f0 = phi(xa), f1 = phi(xb), lo = Math.min(f0, f1), hi = Math.max(f0, f1), cuts = [xa, xb];
  for (let m = Math.ceil(lo / (PI / 8) + 1e-9); m * (PI / 8) < hi - 1e-9; m++) cuts.push(xa + ((m * (PI / 8) - f0) / (f1 - f0)) * (xb - xa));
  cuts.sort((p, q) => p - q);
  for (let c = 0; c < cuts.length - 1; c++) {
    const a = cuts[c], b = cuts[c + 1], xm = (a + b) / 2, fm = phi(xm), n = 9, xs = Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);
    const z0 = Math.cos(fm) < 0 ? ZA + NIVEL + 6 : null;     // detrás del corte y dentro del polvo no se ve
    const by = [[], [], [], [], []], caraS = [], cara = (pts, nn, dst) => { const q = clipZ(pts, z0); if (q.length > 2) dst.push([Math.min(4, BAND(dot(nn, L3))), pth1(q.map(pr))]); };
    const bordes = [], frente = [], rm = (r0 + r1) / 2;
    const tramo = (P3, N3, dst) => { // tiras seguidas con el mismo tono
      let i = 0;
      while (i < n) {
        const tn = (j) => { const nn = N3((xs[j] + xs[j + 1]) / 2), v = dot(nn, V3); return v > 1e-3 ? BAND(dot(nn, L3)) : -1; };
        const b0 = tn(i); let j = i; while (j + 1 < n && tn(j + 1) === b0) j++;
        if (b0 >= 0) { const up = [], dn = []; for (let q = i; q <= j + 1; q++) { const [p1, p2] = P3(xs[q]); up.push(p1); dn.push(p2); } cara([...up, ...dn.reverse()], N3((xs[i] + xs[j + 1]) / 2), dst); dst[dst.length - 1] && (dst[dst.length - 1][0] = b0); }
        i = j + 1;
      }
    };
    tramo((x) => [off(r1, x, -1), off(r1, x, 1)], (x) => er(phi(x)), bordes);
    tramo((x) => [off(r0, x, -1), off(r0, x, 1)], (x) => mul(er(phi(x)), -1), bordes);
    tramo((x) => [off(r0, x, 1), off(r1, x, 1)], (x) => nrm(rm, x), frente);
    tramo((x) => [off(r0, x, -1), off(r1, x, -1)], (x) => mul(nrm(rm, x), -1), frente);
    const pinta = (l) => l.map(([bn, d]) => (bn >= 4 ? `<path class="iso-top" d="${d}"/>` : `<path class="iso-shade" data-shade="${bn}" d="${d}"/>`)).join("");
    const sg = dot(nrm(rm, xm), V3) >= 0 ? 1 : -1;
    const lin = { mid: "", faint: "" }, poli = (r, s, tono) => { for (const q of clipL(xs.map((x) => off(r, x, s)), z0)) if (q.length > 1) lin[tono] += path3(q); };
    const fuera = dot(er(fm), V3) > 0;
    poli(r1, sg, fuera ? "faint" : "mid"); poli(r0, sg, fuera ? "mid" : "faint");
    if (fuera) poli(r1, -sg, "mid"); else poli(r0, -sg, "mid");
    // los extremos de la cinta y su costura en el centro
    let ends = "";
    for (const [xe, s] of [[xa, -1], [xb, 1]]) {
      if (Math.abs(xe - (s < 0 ? a : b)) > 1e-6) continue;
      const q = clipZ([off(r0, xe, 1), off(r1, xe, 1), off(r1, xe, -1), off(r0, xe, -1)], z0), nE = mul(et(phi(xe)), s * h);
      if (q.length > 2 && dot(nE, V3) > 0) ends += `<path class="iso-shade" data-shade="${Math.min(3, BAND(dot(nE, L3)))}" d="${pth1(q.map(pr))}"/>`;
      for (const l of clipL([off(r0, xe, sg), off(r1, xe, sg)], z0)) if (l.length > 1) lin.mid += path3(l);
    }
    const shapes = [], vis = [];
    for (let i = 0; i < 4; i++) {
      const x0 = a + ((b - a) * i) / 4, x1 = a + ((b - a) * (i + 1)) / 4;
      const q = [mid(r0, x0), mid(r1, x0), mid(r1, x1), mid(r0, x1)], o = mul(add(add(q[0], q[1]), add(q[2], q[3])), 0.25);
      const nn = unit(cross(sub(q[2], q[0]), sub(q[3], q[1]))), u0 = sub(q[1], q[0]), u = unit(sub(u0, mul(nn, dot(u0, nn)))), v = cross(nn, u), fr = { o, a: nn, u, v }, pl = (pts) => pts.map((p) => [dot(sub(p, o), u), dot(sub(p, o), v)]);
      shapes.push(A.prism(fr, pl(q), -ht, ht, { name: `${nm}.${c}`, owner: "rotor" }));
      const qc = clipZ(q, z0); if (qc.length > 2) vis.push(z0 === null ? shapes[shapes.length - 1] : A.prism(fr, pl(qc), -ht, ht));
    }
    if (z0 !== null) {
      const q = clipBajo([...xs.map((x) => off(r1, x, 0)), ...xs.slice().reverse().map((x) => off(r0, x, 0))], z0);
      if (q.length > 2) HUNDIDO.push([dot(mid(rm, xm), V3), pth1(q.map(pr)), [r0, r1].flatMap((r) => { const l = xs.map((x) => mid(r, x)).map(([x, y, z]) => [x, y, -z]); return clipL(l, -z0).filter((m) => m.length > 1).map((m) => path3(m.map(([x, y, z]) => [x, y, -z]))); }).join(""), cual]);
    }
    shapes.forEach(record);
    MALLA.push({ cual, x: xm, p: mid(rm, xm), n: nrm(rm, xm) });
    const cuerpo = pinta(bordes) + ends + pinta(frente);
    if (vis.length && cuerpo) put(`${nm}.${c}`, mid(rm, xm), `<g class="mzc-${cual}"><g class="iso-solid" data-seamless="">${cuerpo}</g>${lin.faint ? Ln(lin.faint, { tone: "faint" }) : ""}${lin.mid ? Ln(lin.mid, { tone: "mid" }) : ""}</g>`, vis);
  }
}
// la mitad de adelante de una pieza del rotor: lo que se ve de ella contra la cara cortada del lote
const delante = (it, sh) => { const o = R_.items.find((q) => q.name === it); o.shapes = [Object.assign({}, B.cm ? B.cm(sh) : aCm(sh))]; };
const aCm = (sh) => { const U = 0.1; return { ...sh, F: { ...sh.F, o: sh.F.o.map((v) => v * U) }, poly: sh.poly.map(([p, q]) => [p * U, q * U]), s0: sh.s0 * U, s1: sh.s1 * U }; };
const medio = (r, n = 16) => Array.from({ length: n + 1 }, (_, i) => { const f = -PI / 2 + (i * PI) / n; return [r * Math.cos(f), r * Math.sin(f)]; });
// el eje se ve entre las piezas que lo rodean: ni dentro del sello ni dentro del rodamiento
function eje(nm, a, b) {
  const tapa = [[-RD.x - RD.w / 2, -RD.x + RD.w / 2 + 8], [-SE.prensa, -XE], [XE, SE.prensa], [RD.x - RD.w / 2, RD.x + RD.w / 2 + 8]];
  record(A.disc(FX, a, b, RO.eje, { name: nm, owner: "rotor", ground: true }));
  let p = a, n = 0;
  for (const [t0, t1] of [...tapa.filter(([t0, t1]) => t1 > a && t0 < b), [b, b]]) {
    if (t0 > p + 1) { const q = `${nm}.${n++}`; disc(q, FX, p, Math.min(t0, b), RO.eje, "mzc-eje", { owner: "rotor", rec: false }); if (Math.abs(p + Math.min(t0, b)) < 2 * XE) delante(q, A.prism(FX, medio(RO.eje), p, Math.min(t0, b))); }
    p = Math.max(p, t1);
  }
}
function rotor() {
  const own = "rotor", xe = XE - 20, mm = Math.floor((xe - 60) / (RO.paso / 2)), xs = [-xe, ...Array.from({ length: 2 * mm + 1 }, (_, i) => ((i - mm) * RO.paso) / 2), xe], re = RO.eje, cb = RO.cubo, bz = RO.brazo;
  const xI = -1338, xD = 1352;
  let x = xI;
  for (const [i, xc] of xs.entries()) {
    const s0 = i === 0 ? xc - 14 : xc - cb.h / 2, s1 = i === xs.length - 1 ? xc + 14 : xc + cb.h / 2;
    eje(`eje${i}`, x, s0);
    turned(`cubo${i}`, FX, [[s0, cb.r - 5], [s0 + 5, cb.r], [s1 - 5, cb.r], [s1, cb.r - 5]], "mzc-eje", { owner: own });
    delante(`cubo${i}`, A.prism(FX, medio(cb.r), s0, s1));
    x = s1;
    // el brazo: el largo, hasta la cinta exterior; al otro lado del eje, el corto, hasta la interior
    for (const cual of ["ext", "int"]) {
      const f = angulo(cual, xc + 1e-6 * Math.sign(xc || 1)), F = { o: [xc, 0, ZA], a: er(f), u: XD, v: cross(er(f), XD) }, rf = RO[cual].r0;
      const zb0 = Math.sqrt(cb.r ** 2 - (bz.w / 2) ** 2), sh = rect(-bz.t / 2, bz.t / 2, -bz.w / 2, bz.w / 2), xm = Math.max(-XE + bz.t / 2 + 6, Math.min(XE - bz.t / 2 - 6, xc));
      fp(`brazo${i}.${cual}`, { ...F, o: [xm, 0, ZA] }, sh, zb0, rf + 2, "mzc-eje", { owner: own });
      delante(`brazo${i}.${cual}`, A.prism(FX, [[0, Math.sin(f) * zb0], [bz.w / 2, Math.sin(f) * zb0], [bz.w / 2, Math.sin(f) * rf], [0, Math.sin(f) * rf]], xm - bz.t / 2, xm + bz.t / 2));
    }
  }
  eje("eje.f", x, xD);
  const xf = xe;
  for (const cual of ["ext", "int"]) { cinta(cual, `${cual}.izq`, -xf, 0); cinta(cual, `${cual}.der`, 0, xf); }
  // los puntos de los rótulos: la cinta exterior abajo y adelante, la interior arriba y adelante, las dos en la mitad izquierda
  const enCinta = (cual, r, x0, x1, f0) => { let m = null; for (let x = x0; x <= x1; x += 2) { const f = angulo(cual, x), d = 1 - Math.cos(f - f0); if (!m || d < m.d) m = { d, x, f }; } return [m.x, r * Math.cos(m.f), ZA + r * Math.sin(m.f)]; };
  ANCH.EXT = enCinta("ext", 452, -XE, 0, -58 * D2R);
  ANCH.INT = enCinta("int", 220, -640, 0, 84 * D2R);
  ANCH.EJE = [-RO.paso / 2, bz.w / 2, ZA - 275];
}

/* ====================================================================
   4 · la descarga: la compuerta curva, su caja y su actuador
   ==================================================================== */
function descarga() {
  const g = MZ.gate, own = "descarga", zc = ZA - R, Rt = R + T, cx0 = -180, cx1 = 235, yc = 170, zb = ZA - R - 372;
  const yz = (y, r = Rt) => -Math.sqrt(r * r - y * y);
  // la compuerta: una plancha con el radio de la artesa, a ras por dentro, con su empaque
  const arcG = (r, y0, y1, n = 10) => Array.from({ length: n + 1 }, (_, i) => { const y = y0 + ((y1 - y0) * i) / n; return [y, yz(y, r)]; });
  fp("compuerta", FX, [...arcG(R, -g.y, 0), ...arcG(R + 20, 0, -g.y)], g.x0 + 12, g.x1 - 12, "mzc-ss", { owner: "compuerta", extra: corte(rc(g.x0 + 12, g.x1 - 12, zc - 20, zc), "mzc-cut-cast") + corte(rc(g.x0, g.x0 + 12, zc - 20, zc), "mzc-rub") + corte(rc(g.x1 - 12, g.x1, zc - 20, zc), "mzc-rub") });
  // su nervio y su brazo hasta el pasador
  const px = 182, pz = zc - 48;
  fp("nervio", FYL(0, 0), [[zc - 20, g.x0 + 40], [zc - 20, g.x1 - 20], [pz + 16, px - 12], [pz - 18, px - 12], [zc - 46, g.x0 + 64]], -14, 0, "mzc-ss", { owner: "compuerta", extra: corte([[g.x0 + 40, zc - 20], [g.x1 - 20, zc - 20], [px - 12, pz + 16], [px - 12, pz - 18], [g.x0 + 64, zc - 46]], "mzc-cut-cast") });
  disc("pasador", FYL(px, pz), -yc, 0, 12, "mzc-eje", { owner: "compuerta" });
  // abierta: a trazos, colgada del pasador
  {
    const giro = (x, z) => { const q = 88 * D2R, dx = x - px, dz = z - pz; return [px + dx * Math.cos(q) - dz * Math.sin(q), 0, pz + dx * Math.sin(q) + dz * Math.cos(q)]; };
    const sg = rc(g.x0 + 12, g.x1 - 12, zc - 20, zc).map(([x, z]) => giro(x, z)), arco = Array.from({ length: 15 }, (_, i) => { const q = ((8 + (70 * i) / 14) * D2R), dx = g.x0 + 12 - px, dz = zc - 20 - pz; return [px + dx * Math.cos(q) - dz * Math.sin(q), 0, pz + dx * Math.sin(q) + dz * Math.cos(q)]; });
    put("compuerta.abierta", [0, 0, zc - 200], `<path class="mzc-trazos" d="${path3(sg, true)}"/><path class="mzc-trazos" d="${path3(arco)}"/>`, [A.box([g.x0, -2, zb + 20], [px, -0.5, zc - 60])]);
  }
  // la caja y el chute, cortados por y = 0
  const zt = (y) => ZA + yz(y);
  const atras = [[cx0, zt(-yc)], [cx1, zt(-yc)], [cx1, zb], [cx0 + 60, zb], [cx0, zb + 120]];
  put("caja.atras", [0, -yc, zb + 150], flatFace(atras.map(([x, z]) => [x, -yc, z]), YD, "mzc-in") + Ln(path3(atras.map(([x, z]) => [x, -yc, z]), true), { tone: "mid" }), [record(A.box([cx0, -yc - 6, zb], [cx1, -yc, zt(-yc)], { name: "caja.atras", owner: "artesa" }))]);
  // los costados
  const lado = (nm, xa, xb, zA, zB) => { // plancha de xa (arriba) a xb (abajo)
    const tt = 6, F = FYL(0, 0), s = xa < 0 ? -1 : 1;
    fp(nm, F, [[zA, xa], [zA, xa + s * tt], [zB, xb + s * tt], [zB, xb]], -yc, 0, "mzc-ss", { owner: "artesa", extra: corte([[xa, zA], [xa + s * tt, zA], [xb + s * tt, zB], [xb, zB]]) });
  };
  lado("caja.izq", cx0, cx0, zc - T, zb + 120); lado("caja.izq2", cx0, cx0 + 60, zb + 120, zb); lado("caja.der", cx1, cx1, zc - T, zb);
  for (const [nm, a, b] of [["izq", cx0 + 20, cx0 + 60], ["der", cx1, cx1 + 40]]) box(`brida.${nm}`, [a, -yc - 40, zb - 10], [b, 0, zb], "mzc-ss", { owner: "artesa", r: 0, steps: 1, extra: corte(rc(a, b, zb - 10, zb)) });
  // el actuador: palanca, vástago y cilindro, por detrás de la caja
  const ya = -yc - 45, lx = px + 45, lz = pz - 92, xc0 = 345, xc1 = 590;
  fp("palanca", FYL(0, 0), [[pz + 24, px - 16], [pz + 24, px + 18], [lz - 18, lx + 18], [lz - 18, lx - 14]], ya - 10, ya + 10, "mzc-cast", { owner: "compuerta" });
  const Fc = FXL(ya, lz);
  disc("vastago", Fc, lx + 13, xc0, 9, "mzc-eje", { owner: "compuerta" });
  disc("cilindro.t0", Fc, xc0, xc0 + 26, 50, "mzc-cast", { owner: "actuador" });
  disc("cilindro", Fc, xc0 + 26, xc1 - 26, 42, "mzc-paint", { owner: "actuador" });
  disc("cilindro.t1", Fc, xc1 - 26, xc1, 50, "mzc-cast", { owner: "actuador" });
  disc("cilindro.ojo", Fc, xc1, xc1 + 40, 14, "mzc-cast", { owner: "actuador" });
  box("cilindro.soporte", [xc1 + 40, ya - 30, lz - 35], [xc1 + 56, ya + 30, ZA + yz(ya + 0) - 2], "mzc-ss", { owner: "artesa", r: 0, steps: 1 });
  ANCH.COMPUERTA = [-60, 0, zc - 10]; ANCH.ACTUADOR = [(xc0 + xc1) / 2, ya + 42 * HV[1] * 0.7, lz + 25];
  ANCH.ENSACADO = [30, 6, zb - 110];
  flecha("fl.sale", [[30, 0, zb - 25], [30, 0, zb - 215]], "mzc-fs", { bias: 0 });
}

/* ====================================================================
   5 · los extremos del eje: sello con purga, rodamiento por fuera, acople y motorreductor
   ==================================================================== */
function extremos() {
  for (const s of [-1, 1]) {
    const nm = s < 0 ? "izq" : "der", F = { ...FX, a: mul(XD, s), u: YD, v: mul(ZD, s) }, hoyo = A.disc(FX, -1400, 1400, RO.eje + 0.3, { owner: "rotor" });
    disc(`sello.brida.${nm}`, F, SE.x0, SE.x0 + SE.brida, SE.rb, "mzc-ss", { owner: "artesa", cut: hoyo, extra: s > 0 ? corona(F, SE.x0 + SE.brida, SE.rb - 12, 8, 7, 0.3) : "" });
    turned(`sello.${nm}`, F, [[SE.x0 + SE.brida, SE.rc], [SE.x1 - 12, SE.rc]], "mzc-ss", { owner: "artesa", cut: hoyo });
    disc(`sello.brida2.${nm}`, F, SE.x1 - 12, SE.x1, SE.rp, "mzc-ss", { owner: "artesa", cut: hoyo });
    disc(`prensa.${nm}`, F, SE.x1 + 10, SE.prensa, SE.rp, "mzc-cast", { owner: "artesa", cut: hoyo, extra: s > 0 ? [0.6, 0.6 + PI].map((t) => hexa(add(add(F.o, mul(F.a, SE.prensa)), add(mul(F.u, (SE.rp - 10) * Math.cos(t)), mul(F.v, (SE.rp - 10) * Math.sin(t)))), F.a, 9)).join("") : "" });
    for (const [i, t] of [0.6, 0.6 + PI].entries()) { const Fb = { ...F, o: add(F.o, add(mul(F.u, (SE.rp - 10) * Math.cos(t)), mul(F.v, (SE.rp - 10) * Math.sin(t)))) }; disc(`prensa.${nm}.t${i}`, Fb, SE.x1, SE.x1 + 10, 6, "mzc-eje", { owner: "artesa" }); }
    // el rodamiento: soporte de pie sobre su pedestal
    const a = RD.x - RD.w / 2, b = RD.x + RD.w / 2, zb = ZA - RD.r - 28;
    const perfil = [[-RD.r - 62, -RD.r - 28], [RD.r + 62, -RD.r - 28], [RD.r + 62, -RD.r + 6], [RD.r + 4, -RD.r + 14], ...Array.from({ length: 19 }, (_, i) => { const t = (-20 + (220 * i) / 18) * D2R; return [RD.r * Math.cos(t), RD.r * Math.sin(t)]; }), [-RD.r - 4, -RD.r + 14], [-RD.r - 62, -RD.r + 6]];
    const Fr = FX, xa = s < 0 ? -b : a, xb = s < 0 ? -a : b;
    fp(`rodamiento.${nm}`, Fr, perfil, xa, xb, "mzc-cast", { owner: `rod.${nm}`, cut: A.disc(Fr, xa - 5, xb + 5, RO.eje + 0.3, { owner: "rotor" }), extra: Ln(path3([[xb, -RD.r, ZA], [xb, -RO.eje - 16, ZA]]) + path3([[xb, RO.eje + 16, ZA], [xb, RD.r, ZA]]), { tone: "mid" }) });
    disc(`rodamiento.sello.${nm}`, Fr, xb, xb + 8, RO.eje + 17, "mzc-cast", { owner: `rod.${nm}`, cut: A.disc(Fr, xb - 5, xb + 15, RO.eje + 0.3, { owner: "rotor" }) });
    for (const [i, y] of [RD.r + 36, -RD.r - 36].entries()) turned(`rodamiento.perno.${nm}.${i}`, FZ((xa + xb) / 2, y), [[ZA - RD.r + 7, 12], [ZA - RD.r + 20, 12]], "mzc-eje", { owner: `rod.${nm}` });
    // el pedestal
    box(`pedestal.placa.${nm}`, [xa - 14, -190, zb - 22], [xb + 14, 190, zb], "mzc-paint", { owner: `ped.${nm}`, r: 4 });
    fp(`pedestal.${nm}`, { o: [0, 0, 0], a: XD, u: YD, v: ZD }, [[-185, 730], [185, 730], [150, zb - 22], [-150, zb - 22]], xa + 10, xb - 10, "mzc-paint", { owner: `ped.${nm}` });
  }
  // la purga de aire del sello: del filtro regulador, fijo en la tapa, al anillo
  const xp = SE.aire, zr = ZA + 270;
  box("purga.placa", [XE + TP.t, -60, zr - 30], [XE + TP.t + 3, 0, zr + 80], "mzc-paint", { owner: "artesa", r: 0, steps: 1 });
  turned("purga.filtro", FZ(xp, 0), [[zr - 50, 15], [zr - 44, 20], [zr + 18, 20], [zr + 18, 23.5], [zr + 56, 23.5], [zr + 56, 15], [zr + 84, 15]], "mzc-paint", { owner: "artesa" });
  record(A.box([XE + TP.t + 3, -8, zr + 25], [xp - 23, 8, zr + 50], { name: "purga.brazo", owner: "artesa" }));
  disc("purga.tubo", FZ(xp, 0), ZA + SE.rc, zr - 50, 8, "mzc-ss", { owner: "artesa" });
}
function motor() {
  const xR0 = 1535, xR1 = 1845, yR = 165, zS = ZA - 215;
  box("stand.placa", [1385, -200, zS - 22], [1872, 200, zS], "mzc-paint", { owner: "stand", r: 4 });
  fp("stand", { o: [0, 0, 0], a: YD, u: ZD, v: XD }, [[730, 1510], [730, 1872], [zS - 22, 1842], [zS - 22, 1540]], -165, 165, "mzc-paint", { owner: "stand" });
  // el acople, debajo de su guarda
  record(A.disc(FX, 1352, 1525, 78, { name: "acople", owner: "rotor", ground: true }));
  const xa = 1398, xb = 1528, w = 112;
  const U = [[-w, zS], [w, zS], ...Array.from({ length: 19 }, (_, i) => { const t = (PI * i) / 18; return [w * Math.cos(t), ZA + w * Math.sin(t)]; })];
  fp("guarda", { o: [0, 0, 0], a: XD, u: YD, v: ZD }, U, xa, xb, "mzc-yel", { owner: "stand", cut: A.disc(FX, xa - 20, xb + 20, 84, { owner: "rotor" }), extra: `<path class="mzc-hueco" d="${pth1(circ(RO.eje + 14, 40).map(([y, z]) => pr([xb + 0.5, y, ZA + z])))}"/>`.replace(/.*/, "") });
  // el reductor
  const cj = [[-yR, zS], [yR, zS], [yR, zS + 26], [yR - 18, zS + 34], [yR - 18, ZA + 120], [yR - 60, ZA + 165], [-yR + 60, ZA + 165], [-yR + 18, ZA + 120], [-yR + 18, zS + 34], [-yR, zS + 26]];
  fp("reductor", { o: [0, 0, 0], a: XD, u: YD, v: ZD }, cj, xR0, xR1, "mzc-paint", { owner: "stand" });
  disc("reductor.tapa", FX, xR1, xR1 + 16, 118, "mzc-paint", { owner: "stand", extra: corona(FX, xR1 + 16, 100, 8, 8) });
  disc("reductor.tapa2", FX, xR1 + 16, xR1 + 26, 60, "mzc-paint", { owner: "stand" });
  // el motor, hacia atrás
  const Fm = { o: [(xR0 + xR1) / 2, 0, ZA + 10], a: mul(YD, -1), u: ZD, v: mul(XD, -1) }, y0 = yR - 18;
  disc("motor.brida", Fm, y0, y0 + 26, 140, "mzc-paint", { owner: "stand" });
  disc("motor", Fm, y0 + 26, y0 + 400, 118, "mzc-paint", { owner: "stand", extra: Ln(Array.from({ length: 11 }, (_, i) => { const t = -1.35 + i * 0.27; const q = (s) => add(add(add(Fm.o, mul(Fm.a, s)), mul(Fm.u, 118 * Math.cos(t))), mul(Fm.v, 118 * Math.sin(t))); const nn = add(mul(Fm.u, Math.cos(t)), mul(Fm.v, Math.sin(t))); return dot(nn, V3) > 0.05 ? path3([q(y0 + 26), q(y0 + 400)]) : ""; }).join(""), { tone: "mid" }) });
  disc("motor.ventilador", Fm, y0 + 400, y0 + 500, 126, "mzc-paint", { owner: "stand" });
  box("motor.bornes", [Fm.o[0] - 65, -y0 - 260, ZA + 10 + 118], [Fm.o[0] + 65, -y0 - 120, ZA + 10 + 185], "mzc-paint", { owner: "stand", r: 8 });
  ANCH.MOTOR = [Fm.o[0] + 40, -(y0 + 300), ZA + 118];
}

/* ====================================================================
   6 · el bastidor y la tarima
   ==================================================================== */
function bastidor() {
  for (const [nm, x0, x1, xl] of [["izq", -1345, -980, -1165], ["der", 980, 1915, 1470]]) {
    const own = `mesa.${nm}`;
    box(`mesa.${nm}`, [x0, -470, 705], [x1, 470, 730], "mzc-paint", { owner: own, r: 0, steps: 1 });
    for (const [i, y] of [[0, -440], [1, 440]]) box(`viga.${nm}.${i}`, [x0 + 10, y - 26, 585], [x1 - 10, y + 26, 705], "mzc-paint", { owner: own, r: 0, steps: 1 });
    for (const [i, x] of [[0, x0 + 36], [1, x1 - 36]]) box(`viga2.${nm}.${i}`, [x - 26, -414, 585], [x + 26, 414, 705], "mzc-paint", { owner: own, r: 0, steps: 1 });
    for (const [i, y] of [[0, -440], [1, 440]]) {
      box(`stand.pata.${nm}.${i}`, [xl - 48, y - 48, 14], [xl + 48, y + 48, 585], "mzc-paint", { owner: own, r: 6 });
      box(`stand.base.${nm}.${i}`, [xl - 95, y - 95, 0], [xl + 95, y + 95, 14], "mzc-paint", { owner: own, r: 0, steps: 1 });
    }
    box(`tirante.${nm}`, [xl - 26, -392, 190], [xl + 26, 392, 245], "mzc-paint", { owner: own, r: 0, steps: 1 });
  }
}
function tarima() {
  const own = "tarima", x0 = -1960, x1 = -1420, y0 = -520, y1 = 60, z = 700;
  box("tarima", [x0, y0, z - 40], [x1, y1, z], "mzc-paint", { owner: own, r: 0, steps: 1, extra: (() => { let d = ""; for (let y = y0 + 40; y < y1; y += 40) d += path3([[x0, y, z], [x1, y, z]]); for (let x = x0 + 60; x < x1; x += 60) d += path3([[x, y0, z], [x, y1, z]]); return Ln(d, { tone: "faint" }); })() });
  for (const [i, [x, y]] of [[x0 + 25, y0 + 25], [x1 - 25, y0 + 25], [x0 + 25, y1 - 25], [x1 - 25, y1 - 25]].entries()) box(`stand.tarima${i}`, [x - 22, y - 22, 0], [x + 22, y + 22, z - 40], "mzc-paint", { owner: own, r: 0, steps: 1 });
  // los dos escalones, hacia atrás
  for (const x of [x0 + 5, x1 - 17]) fp(`stand.zanca${x < -1700 ? 0 : 1}`, { o: [0, 0, 0], a: XD, u: YD, v: ZD }, [[y0, z - 40], [y0, z - 260], [y0 - 330, 0], [y0 - 470, 0], [y0 - 40, z - 40]], x, x + 12, "mzc-paint", { owner: own });
  for (const [i, zz] of [[0, 235], [1, 465]]) { const yy = y0 - (i ? 60 : 225); box(`escalon${i}`, [x0 + 17, yy - 200, zz - 30], [x1 - 17, yy, zz], "mzc-paint", { owner: own, r: 0, steps: 1 }); }
}

/* ====================================================================
   7 · lo que va sobre la cubierta: la entrada del carbonato, la puerta de carga y el filtro de venteo
   ==================================================================== */
function encima() {
  const z = ZA + CU.z + CU.t;
  {
    const F = FZ(70, -255), own = "entrada";
    let s = z;
    const pon = (nm, h, r, cls, extra = "") => { disc(`entrada.${nm}`, F, s, s + h, r, cls, { owner: "artesa", extra }); s += h; };
    pon("cuello", 46, 125, "mzc-ss"); pon("brida0", 14, 165, "mzc-ss");
    // el fuelle flexible
    const h = 168, n = 5, pf = []; for (let i = 0; i < n; i++) { const a = s + (h * i) / n; pf.push([a + 1, 122, 0], [a + h / n / 2, 144, 0], [a + h / n - 1, 122, 0]); }
    turned("entrada.fuelle", F, pf, "mzc-rub", { owner: "artesa" }); s += h;
    pon("brida1", 14, 165, "mzc-ss");
    const zv = s; pon("valvula", 62, 158, "mzc-cast"); pon("brida2", 14, 165, "mzc-ss");
    // su actuador, al costado
    disc("entrada.vastago", { o: [70, -255, zv + 31], a: XD, u: YD, v: ZD }, 158, 215, 20, "mzc-cast", { owner: "artesa" });
    box("entrada.actuador", [285, -255 - 95, zv - 12], [365, -255 + 95, zv + 74], "mzc-paint", { owner: "artesa", r: 10 });
    // el cono de la tolva báscula, interrumpido
    const zc = s, hc = 170;
    turned("entrada.tolva", F, [[zc, 128, 0], [zc + hc, 232, 0]], "mzc-ss", { owner: "artesa", extra: (() => { const c = (r, zz) => circ(r, 72).map(([u, v]) => pr([70 + u, -255 + v, zz])); return `<path class="mzc-se-t" d="${pth1(c(222, zc + hc))}"/>`; })() });
    ANCH.CARBONATO = [-70, -300, zc + hc];
    const w = [98, -255 + 236, 22]; flecha("fl.entra", [[w[0], w[1], zc + 150 + w[2]], [w[0], w[1], zv + 10 + w[2]]], "mzc-fs", { bias: 0 });
  }
  {
    // la puerta de carga: el marco, la rejilla y la hoja abierta hacia atrás
    const x0 = -880, x1 = -460, y0 = -470, y1 = -110, h = 62, own = "artesa", t = 8;
    box("puerta.m.atras", [x0, y0, z], [x1, y0 + t, z + h], "mzc-ss", { owner: own, r: 0, steps: 1 });
    box("puerta.m.izq", [x0, y0 + t, z], [x0 + t, y1 - t, z + h], "mzc-ss", { owner: own, r: 0, steps: 1 });
    const reja = (() => { let d = ""; for (let x = x0 + t + 38; x < x1 - 20; x += 58) d += path3([[x, y0 + t, z + h - 10], [x, y1 - t, z + h - 10]]); for (let y = y0 + t + 40; y < y1 - 20; y += 58) d += path3([[x0 + t, y, z + h - 10], [x1 - t, y, z + h - 10]]); return d; })();
    put("puerta.reja", [(x0 + x1) / 2, (y0 + y1) / 2, z + h - 12], `<path class="mzc-hueco" d="${pth1([[x0 + t, y0 + t], [x1 - t, y0 + t], [x1 - t, y1 - t], [x0 + t, y1 - t]].map(([x, y]) => pr([x, y, z + h - 12])))}"/><path class="mzc-reja" d="${reja}"/>`, [record(A.box([x0 + t, y0 + t, z + h - 16], [x1 - t, y1 - t, z + h - 10], { name: "puerta.reja", owner: own }))]);
    box("puerta.m.der", [x1 - t, y0 + t, z], [x1, y1 - t, z + h], "mzc-ss", { owner: own, r: 0, steps: 1 });
    box("puerta.m.ade", [x0, y1 - t, z], [x1, y1, z + h], "mzc-ss", { owner: own, r: 0, steps: 1 });
    // la hoja, abierta 100°
    const al = 100 * D2R, Fh = { o: [0, y0, z + h + 8], a: XD, u: [0, Math.cos(al), Math.sin(al)], v: [0, -Math.sin(al), Math.cos(al)] };
    fp("puerta.hoja", Fh, rect(6, 372, -6, 6), x0 - 8, x1 + 8, "mzc-ss", { owner: own, extra: (() => { const q = (x, u) => add(add(Fh.o, mul(Fh.a, x)), add(mul(Fh.u, u), mul(Fh.v, -6))); return Ln(path3([q(x0 + 14, 30), q(x1 - 14, 30), q(x1 - 14, 350), q(x0 + 14, 350)], true), { tone: "mid" }); })() });
    for (const [i, x] of [x0 + 70, x1 - 70].entries()) disc(`puerta.bisagra${i}`, { o: [0, y0 - 2, z + h + 6], a: XD, u: YD, v: ZD }, x - 30, x + 30, 9, "mzc-cast", { owner: own });
    // el interruptor de enclavamiento de la rejilla
    box("puerta.interruptor", [x1, y1 - 120, z], [x1 + 40, y1 - 40, z + h + 16], "mzc-yel", { owner: own, r: 4 });
    ANCH.PUERTA = [x0 + 60, y0 - 40, z + h + 230];
  }
  {
    const F = FZ(650, -260), own = "artesa";
    disc("venteo.cuello", F, z, z + 50, 90, "mzc-ss", { owner: own }); disc("venteo.brida", F, z + 50, z + 64, 135, "mzc-ss", { owner: own });
    disc("venteo", F, z + 64, z + 330, 112, "mzc-tela", { owner: own, extra: (() => { let d = ""; for (let i = 0; i < 40; i++) { const t = (TAU * i) / 40, n = [Math.cos(t), Math.sin(t), 0]; if (dot(n, V3) > 0.03) d += path3([[650 + 112 * n[0], -260 + 112 * n[1], z + 64], [650 + 112 * n[0], -260 + 112 * n[1], z + 330]]); } return Ln(d, { tone: "faint" }); })() });
    turned("venteo.tapa", F, [[z + 330, 128], [z + 352, 128], [z + 366, 96]], "mzc-ss", { owner: own });
    ANCH.VENTEO = [722, -245, z + 366];
  }
}

/* ---------- 8 · las flechas y la persona ---------- */
function flechas() {
  const zP = ZA - 418, zE = ZA - 128, y = 3;
  for (const s of [-1, 1]) {
    FLECHAS.push({ cual: "ext", lado: s, hacia: Math.sign(95 - 905) * s }, { cual: "int", lado: s, hacia: Math.sign(905 - 95) * s });
    flecha(`fl.ext${s}`, [[s * 905, y, zP], [s * 95, y, zP]], "mzc-fs", { r: 3, w: 6, h: 11 });
    flecha(`fl.int${s}`, [[s * 95, y, zE], [s * 905, y, zE]], "mzc-fs", { r: 3, w: 6, h: 11 });
  }
  // el giro: por delante, la cinta sube
  const r = 345, a0 = -0.1, a1 = 1.15, x = 285;
  flecha("fl.giro", Array.from({ length: 11 }, (_, i) => { const f = RO.sentido > 0 ? a0 + ((a1 - a0) * i) / 10 : a1 + ((a0 - a1) * i) / 10; return [x, r * Math.cos(f), ZA + r * Math.sin(f)]; }), "mzc-fg", { r: 6 });
}
function persona() {
  const per = PER({ P, pie: [-1690, -230, 711], rumbo: 8, mm: 1, adelante: "der" });
  per.shapes.forEach(record);
  put("persona", per.ref, per.svg, per.shapes);
  ANCH.PERSONA = per.anclas.CABEZA || per.anclas.PECHO;
}

/* ====================================================================
   EL DETALLE: el extremo del eje en corte
   ==================================================================== */
function detalle() {
  const F = FX, zz = (p) => p.map(([x, z]) => [x, ZA + z]), xl = 880, own = { owner: "fijo", ground: true };
  const dos = (pts, cls) => corte(zz(pts), cls) + corte(zz(pts.map(([x, z]) => [x, -z])), cls);
  const media = (r0, r1, n = 40) => sector(r0, r1, PI / 2, 1.5 * PI, n).map(([y, z]) => [Math.min(0, y), z]);
  // adentro de la artesa: la pared del fondo, la superficie del lote y su cara cortada
  const rnd = azar(23), g = ["", ""];
  for (let i = 0; i < 210; i++) { const [x, y] = pr([xl + rnd() * 106, 0, ZA - 235 + rnd() * (NIVEL + 230)]); g[i % 5 < 3 ? 0 : 1] += `M${x.toFixed(1)} ${y.toFixed(1)}h.01`; }
  const cara = (cls, pts) => `<path class="${cls}" d="${pth1(pts.map(pr))}"/>`;
  put("d.lote", [930, -200, ZA], flatFace([[xl, -R, ZA - 260], [XE, -R, ZA - 260], [XE, -R, ZA + 420], [xl, -R, ZA + 420]], YD, "mzc-in") +
    cara("mzc-se-t", [[xl, 0, ZA + NIVEL], [XE, 0, ZA + NIVEL], [XE, -R, ZA + NIVEL], [xl, -R, ZA + NIVEL]]) + cara("mzc-se-f", [[xl, 0, ZA - 260], [XE, 0, ZA - 260], [XE, 0, ZA + NIVEL], [xl, 0, ZA + NIVEL]]) +
    `<path class="mzc-g0" d="${g[0]}"/><path class="mzc-g1" d="${g[1]}"/>` + Ln(path3([[xl, 0, ZA + NIVEL], [XE, 0, ZA + NIVEL]]) + path3([[xl, -R, ZA + NIVEL], [XE, -R, ZA + NIVEL]]), { tone: "mid" }), [A.box([xl, -R, ZA - 260], [XE, -1, ZA + 420])]);
  // la tapa
  const hueco = 58, n = 14, arcoH = Array.from({ length: n + 1 }, (_, i) => { const f = 1.5 * PI - (PI * i) / n; return [Math.min(0, hueco * Math.cos(f)), hueco * Math.sin(f)]; });
  fp("d.tapa", F, [[0, -420], ...arcoH, [0, 300], [-555, 300], [-555, -420]], XE, XE + TP.t, "mzc-ss", { ...own, extra: dos([[XE, hueco], [XE + TP.t, hueco], [XE + TP.t, 260], [XE, 260]], "mzc-cut") });
  // el sello: la caja con su brida, la bocina, el anillo por donde entra el aire, la empaquetadura y el prensaestopas
  const x0 = SE.x0, rb = 70;
  fp("d.brida", F, media(rb, SE.rb), x0, x0 + SE.brida, "mzc-ss", { ...own });
  fp("d.caja", F, media(rb, SE.rc), x0 + SE.brida, SE.x1 - 12, "mzc-ss", { ...own });
  fp("d.brida2", F, media(rb, SE.rp), SE.x1 - 12, SE.x1, "mzc-ss", { ...own });
  fp("d.prensa", F, media(53, SE.rp), SE.x1 + 10, SE.prensa, "mzc-cast", { ...own });
  {
    const pk = (i) => { const a = x0 + 38 + i * 18; return [[a, 50], [a + 18, 50], [a + 18, rb], [a, rb]]; }, xa = SE.aire;
    let s = dos([[x0, rb], [x0 + SE.brida, rb], [x0 + SE.brida, SE.rb], [x0, SE.rb]], "mzc-cut");
    const caja = [[x0 + SE.brida, rb], [SE.x1, rb], [SE.x1, SE.rp], [SE.x1 - 12, SE.rp], [SE.x1 - 12, SE.rc], [x0 + SE.brida, SE.rc]];
    s += dos(caja, "mzc-cut");
    s += dos([[x0, 54], [x0 + 16, 54], [x0 + 16, rb], [x0, rb]], "mzc-bron");
    s += dos([[x0 + 16, 51], [x0 + 21, 51], [x0 + 21, 58], [x0 + 33, 58], [x0 + 33, 51], [x0 + 38, 51], [x0 + 38, rb], [x0 + 33, rb], [x0 + 33, 63], [x0 + 21, 63], [x0 + 21, rb], [x0 + 16, rb]], "mzc-cut1");
    for (let i = 0; i < 3; i++) { const p = pk(i); s += dos(p, "mzc-emp"); for (const m of [1, -1]) s += `<path class="mzc-emp-l" d="${path3([[p[0][0] + 1, 0, ZA + m * 51], [p[2][0] - 1, 0, ZA + m * (rb - 1)]])}${path3([[p[1][0] - 1, 0, ZA + m * 51], [p[3][0] + 1, 0, ZA + m * (rb - 1)]])}"/>`; }
    s += dos([[x0 + 92, 53], [SE.prensa, 53], [SE.prensa, SE.rp], [SE.x1 + 10, SE.rp], [SE.x1 + 10, rb - 1], [x0 + 92, rb - 1]], "mzc-cut-cast");
    // la entrada del aire por la caja
    s += corte(zz([[xa - 5, rb], [xa + 5, rb], [xa + 5, SE.rc], [xa - 5, SE.rc]]), "mzc-aire");
    // los espárragos del prensaestopas
    for (const m of [1, -1]) { const r0 = m * 94; s += corte(zz([[SE.x1 - 22, r0 - 5], [SE.prensa + 18, r0 - 5], [SE.prensa + 18, r0 + 5], [SE.x1 - 22, r0 + 5]]), "mzc-cut1") + corte(zz([[SE.prensa, r0 - 10], [SE.prensa + 9, r0 - 10], [SE.prensa + 9, r0 + 10], [SE.prensa, r0 + 10]]), "mzc-cut1"); }
    put("d.sello", [x0 + 60, 0, ZA], s, [A.box([x0, -2, ZA - SE.rb], [SE.prensa, -0.5, ZA + SE.rb])], { bias: 3 });
  }
  // el rodamiento: el soporte, la grasa, los sellos, el manguito, los aros y los rodillos
  const xc = RD.x, xa = xc - RD.w / 2, xb = xc + RD.w / 2, rr = RD.r;
  const perfil = [[0, -rr - 28], [0, rr], ...Array.from({ length: 13 }, (_, i) => { const t = (PI / 2) + ((i + 1) * PI) / 26; return [rr * Math.cos(t), rr * Math.sin(t)]; }), [-rr - 4, -rr + 14], [-rr - 62, -rr + 6], [-rr - 62, -rr - 28]];
  fp("d.soporte", F, perfil, xa, xb, "mzc-cast", { ...own, owner: "rod", ground: true, cut: A.disc(F, xa - 5, xb + 5, 56, { owner: "rotor" }) });
  {
    const X_ = (l) => l.map(([x, z]) => [xc + x, z]), h = RD.w / 2, esf = (r, a, b, m = 8) => Array.from({ length: m + 1 }, (_, i) => { const x = a + ((b - a) * i) / m; return [x, Math.sqrt(r * r - x * x)]; });
    let s = dos(X_([[-h + 13, 56], [h - 13, 56], [h - 13, 92], [h - 23, 100], [-h + 23, 100], [-h + 13, 92]]), "mzc-grasa");
    s += dos(X_([[-h, 57], [-h, 108], [-h + 9, rr], [h - 9, rr], [h, 108], [h, 57], [h - 13, 57], [h - 13, 92], [h - 23, 100], [-h + 23, 100], [-h + 13, 92], [-h + 13, 57]]), "mzc-cut-cast");
    s += corte(zz([[xa, -rr - 28], [xb, -rr - 28], [xb, -108], [xb - 9, -rr], [xa + 9, -rr], [xa, -108]]), "mzc-cut-cast");
    for (const m of [-1, 1]) s += dos(X_([[m * (h - 11), 50.5], [m * (h - 2), 50.5], [m * (h - 2), 62], [m * (h - 11), 62]]), "mzc-emp");
    s += dos(X_([[-33, 50], [40, 50], [40, 55], [-33, 55]]), "mzc-cut1") + dos(X_([[29, 55], [40, 55], [40, 72], [29, 72]]), "mzc-cut1");
    s += dos(X_([[-26, 100], ...esf(90, -26, 26), [26, 100]]), "mzc-cut");
    s += dos(X_([[-26, 55], [26, 55], [26, 73], [22, 73], [13, 67.5], [4, 70.5], [0, 71.5], [-4, 70.5], [-13, 67.5], [-22, 73], [-26, 73]]), "mzc-cut");
    for (const m of [1, -1]) for (const q of [-1, 1]) {
      const c = [q * 13.2, 78.4], t = -q * 0.165, w = 9.4, hr = 9.6, pt = [[-w, -hr * 0.86], [0, -hr], [w, -hr * 0.86], [w, hr * 0.86], [0, hr], [-w, hr * 0.86]].map(([u, v]) => [xc + c[0] + u * Math.cos(t) - v * Math.sin(t), 0, ZA + m * (c[1] + u * Math.sin(t) + v * Math.cos(t))]);
      s += `<path class="mzc-rodillo" d="${pth1(pt.map(pr))}"/>`;
    }
    put("d.rodamiento", [xc, 0, ZA], s, [A.box([xa, -2, ZA - rr - 28], [xb, -0.5, ZA + rr])], { bias: 3 });
  }
  box("d.placa", [xa - 14, -190, ZA - rr - 50], [xb + 14, 0, ZA - rr - 28], "mzc-paint", { ...own, owner: "ped", r: 0, steps: 1, extra: corte(zz([[xa - 14, -rr - 50], [xb + 14, -rr - 50], [xb + 14, -rr - 28], [xa - 14, -rr - 28]]), "mzc-cut-p") });
  box("d.ped", [xa + 10, -170, ZA - 280], [xb - 10, 0, ZA - rr - 50], "mzc-paint", { ...own, owner: "ped", r: 0, steps: 1 });
  // el rotor: el eje entero, el cubo y los brazos del extremo
  for (const [nm, a, b] of [["d.eje", xl, XE - 34], ["d.eje2", XE - 6, 1400]]) { disc(nm, F, a, b, RO.eje, "mzc-eje", { owner: "rotor", ground: true }); delante(nm, A.prism(F, medio(RO.eje), a, b)); }
  const xh = XE - 20, bz = RO.brazo;
  turned("d.cubo", F, [[xh - 14, RO.cubo.r - 4], [xh - 10, RO.cubo.r], [xh + 10, RO.cubo.r], [xh + 14, RO.cubo.r - 4]], "mzc-eje", { owner: "rotor", ground: true });
  delante("d.cubo", A.prism(F, medio(RO.cubo.r), xh - 14, xh + 14));
  const zb0 = Math.sqrt(RO.cubo.r ** 2 - (bz.w / 2) ** 2);
  for (const m of [1, -1]) {
    fp(`d.brazo${m}`, { o: [xh, 0, ZA], a: [0, 0, m], u: XD, v: cross([0, 0, m], XD) }, rect(-bz.t / 2, bz.t / 2, -bz.w / 2, bz.w / 2), zb0, 300, "mzc-eje", { owner: "rotor", ground: true });
    delante(`d.brazo${m}`, A.prism(F, rect(0, bz.w / 2, Math.min(75 * m, 300 * m), Math.max(75 * m, 300 * m)), xh - bz.t / 2, xh + bz.t / 2));
  }
  // el tubo del aire y su camino: baja al anillo y sale hacia la artesa a lo largo del eje
  disc("d.aire", FZ(SE.aire, 0), ZA + SE.rc, ZA + 300, 9, "mzc-ss", { ...own });
  flecha("d.fl1", [[SE.aire, 12, ZA + 205], [SE.aire, 12, ZA + 100]], "mzc-ff", { r: 7, bias: 9, w: 6, h: 11 });
  for (const m of [1, -1]) flecha(`d.fl${m}`, [[SE.aire, 0, ZA + m * 60], [x0 + 6, 0, ZA + m * 54], [XE + 1, 0, ZA + m * 62], [XE - 3, 0, ZA + m * 78], [XE - 3.5, 0, ZA + m * 124]], "mzc-ff", { r: 2, bias: 9, w: 5, h: 9 });
  Object.assign(ANCH, { D_EMP: [x0 + 38 + 27, 0, ZA + 61], D_AIRE: [SE.aire, 9, ZA + 150], D_ROD: [xc - 6, 0, ZA - 112] });
}

/* ====================================================================
   el orden y la salida
   ==================================================================== */
// la mano de las cintas, en el dibujo: con el giro de la flecha, la cara de cada tramo que empuja el polvo tiene que mirar,
// a lo largo del eje, hacia donde va la flecha de su mitad
function revisarMano() {
  for (const { cual, lado, hacia } of FLECHAS) {
    const nx = MALLA.filter((m) => m.cual === cual && m.x * lado > 0).map(({ p, n }) => { const v = mul(cross(XD, sub(p, [p[0], 0, ZA])), RO.sentido); return (dot(n, v) > 0 ? n : mul(n, -1))[0]; });
    const bien = nx.every((v) => Math.sign(v) === hacia);
    console.log(`mano: cinta ${cual === "ext" ? "exterior" : "interior"}, mitad ${lado < 0 ? "izquierda" : "derecha"}: ${nx.length} tramos, la cara que empuja mira a ${hacia > 0 ? "+x" : "-x"} (de ${Math.min(...nx).toFixed(2)} a ${Math.max(...nx).toFixed(2)}), ${hacia * lado < 0 ? "hacia el centro" : "hacia el extremo"}${bien ? "" : " · NO coincide con la flecha"}`);
    if (!bien) process.exitCode = 1;
  }
}
if (DET) detalle();
else { artesa(); tapas(); cubierta(); rotor(); lote(); descarga(); extremos(); motor(); bastidor(); tarima(); encima(); flechas(); persona(); revisarMano(); }
salida();

function salida() {
  const STEP = Number(process.env.MZ_STEP || (FAST ? 1.2 : 0.35));
  if (process.env.MZ_ITEM) {
    for (const nm of process.env.MZ_ITEM.split(",")) for (const me of R_.items.filter((it) => it.name === nm)) for (const it of R_.items) {
      if (it === me) continue;
      for (const pp of A.overlapsOf([me, it], PA, { step: 0.5 }).pairs) console.log(nm, "|", it.name, "  ", pp.front.map((f) => f.area.toFixed(1)).join(" / "));
    }
    process.exit(0);
  }
  const t0 = Date.now();
  A.settle(R_, PA, { step: STEP });
  console.log("orden:", ((Date.now() - t0) / 1000).toFixed(1), "s");
  if (process.env.MZ_PAIRS) {
    const names = process.env.MZ_PAIRS.split(","), its = R_.settled.items;
    for (const pp of R_.settled.overlaps.pairs) { const a = its[pp.a].name, b = its[pp.b].name; if (names.includes(a) || names.includes(b)) console.log(a, "|", b, JSON.stringify(pp.front.map((f) => f && { area: f.area && +f.area.toFixed(2), at: f.at && f.at.map((v) => +v.toFixed(1)) }))); }
  }
  R_.items.sort((a, b) => a.key - b.key);
  const groups = R_.items.map((item) => `<g class="it" data-name="${item.name}">${item.svg}</g>`);
  const c2 = `cx="${W0 / 2}" cy="${H0 / 2}" r="${RDET}"`;
  const svg = compact(k.figureSvg({ width: W0, height: H0, label: "Mezcladora de cintas", body: [DET
    ? `<style>${CSS}</style><defs><clipPath id="mzcDet"><circle ${c2}/></clipPath></defs><g class="mzc-items" clip-path="url(#mzcDet)"><circle class="mzc-det-fondo" ${c2}/>${groups.join("")}</g><circle class="mzc-det-marco" ${c2}/>`
    : `<style>${CSS}</style><g class="mzc-items">${groups.join("")}</g>`] }));
  const OUT = join(HERE, "out"), nm = DET ? "detalle" : "fig";
  mkdirSync(OUT, { recursive: true });
  writeFileSync(join(OUT, nm + ".svg"), svg);
  writeFileSync(join(OUT, "fig.css"), k.ISO_CSS);
  writeFileSync(join(DET ? OUT : HERE, DET ? "preview-detalle.html" : "preview.html"), k.pageHtml({ title: "Mezcladora de cintas", theme: "light", width: 1600, body: `<div class="iso-stage">${svg}</div>`, script: "" }));
  writeFileSync(join(OUT, nm + "_data.json"), JSON.stringify({ P, W: W0, H: H0, ANCLAS: ANCH, CDET, RDET, RMM: RDET / MDET }));
  console.log("piezas", R_.items.length, "escala", KS.toFixed(4), "svg", Math.round(svg.length / 1024), "KB");
  if (!FAST) A.auditOrExit(R_, PA, { cover: ["eje0.2", "eje.f.0"] });   // los 6 mm de eje entre la tapa y el primer cubo
}
