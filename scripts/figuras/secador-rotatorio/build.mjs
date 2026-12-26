/* ====================================================================
   Secador rotatorio de cascada en isométrico (skill anatomy), para el capítulo 43 del libro de operaciones unitarias.
   Concepto: la cáscara prensada baja por el conducto a la boca del tambor D-501, las espirales la empujan hacia
   adelante, los levantadores la suben por el lado de atrás y la dejan caer en cortina a través del gas caliente, que
   corre en el mismo sentido. El gas sale de la cámara de combustión H-501, donde la llama se mezcla con la mitad de los
   gases que vuelven, da dos codos de 90° y entra por el eje; a la salida pasa por el ciclón S-501 y el ventilador C-501,
   que lo reparte: la mitad vuelve a H-501 y la otra mitad sigue al evaporador E-501.
   Cortes: el tambor, por el plano vertical de su eje (y = 0), sin la mitad que mira al lector, en dos ventanas: la de
   las espirales y la de los levantadores; las llantas, la corona y los extremos quedan enteros, y el cuerpo está
   interrumpido en tres lugares. H-501, por el plano vertical de su eje, de la tapa del quemador a la entrada de los
   gases recirculados.
   El círculo de detalle (`--detalle`, con su propia cámara) es la sección del tambor vista desde la descarga.
   Uso: node build.mjs [--detalle] [--audit] [--fast]   (SR_ITEM="pieza" lista lo que se cruza con ella en pantalla;
   SR_PAIRS="pieza", los pares del orden)
   Unidades: 1 = 1 mm. Medidas en geo.mjs; las piezas del banco, en banco.mjs.
   ==================================================================== */
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { banco, compact, k, G, A, X, PI, TAU, D2R, XD, YD, ZD, unit, add, sub, mul, len, cross, dot, rect, circ, sector, frameUp, FXL, FYL, FZ, r10, pth1, pthO } from "./banco.mjs";
import * as GEO from "./geo.mjs";
import { CSS } from "./estilo.mjs";
import { personaDePie as PER } from "../persona.mjs";
const HERE = dirname(fileURLToPath(import.meta.url));
const FAST = process.argv.includes("--fast"), DET = process.argv.includes("--detalle");
const { SR, Ri } = GEO, TB = SR.tambor, SS = SR.s, R = TB.R;
const ANCH = {};

/* ---------- el marco del tambor: a lo largo de su eje inclinado; u = y, v = hacia arriba ---------- */
const AL = Math.atan(TB.pend), FD = { o: [0, 0, TB.ZA], a: [Math.cos(AL), 0, -Math.sin(AL)], u: YD, v: [Math.sin(AL), 0, Math.cos(AL)] };
const dp = (s, u, v) => [FD.o[0] + FD.a[0] * s + FD.v[0] * v, u, FD.o[2] + FD.a[2] * s + FD.v[2] * v];
const dr = (s, r, f) => dp(s, r * Math.cos(f), r * Math.sin(f));
const zEje = (s) => dp(s, 0, 0)[2];
const val = (q, f) => (typeof q === "function" ? q(f) : q);
const onda = (s, fase = 0) => (f) => s + 45 * Math.sin(3 * f + fase);          // el borde de una interrupción

/* ---------- los dos bancos ---------- */
const HO = SR.horno, CA = SR.cabeza, CJ = SR.caja, CI = SR.ciclon, VE = SR.vent, RE = SR.rec, TP = SR.transp, CO = SR.conducto;
const EXT = [
  [SR.ducto.xc - 900, HO.y, HO.z], [SR.ducto.xc - 700, HO.y, HO.z - 700], [HO.x0, HO.y + 1400, 0], [-3400, 0, 8450], [CI.x, 0, 11650], [CI.x + 2350, 0, 11650],
  [VE.x + 1250, VE.y, 1450], [VE.x + 700, 8400, 100], [VE.x - 2400, 8650, 300], [-2050, 6900, 200], [VE.x + 600, 0, 9000],
];
const B = DET
  ? banco({ EXT: [0, 0.5, 1, 1.5].map((q) => [0, 1.17 * R * Math.cos(q * PI), 1.17 * R * Math.sin(q * PI)]), W: 400, H: 400, pad: 4, AZ: 14, EL: 10 })
  : banco({ EXT, W: 1000, H: 680, pad: 8, AZ: SR.AZ, EL: SR.EL });
const { P, C, V3, HV, at, pr, S, Ln, Dots, path3, PA, R_, record, put, box, fp, disc, turned, aro, ball, surface, toned, flatFace, cutFace, caras, ducto, flecha, U } = B;
// las siluetas de un cilindro a lo largo del eje del tambor (TS arriba, detrás; TS0 abajo, adelante)
const PHI = Math.atan2(dot(V3, FD.v), dot(V3, YD)), TS = PHI + PI / 2, TS0 = PHI - PI / 2;
const dN = (sg) => (f) => mul(add(mul(YD, Math.cos(f)), mul(FD.v, Math.sin(f))), sg);
const arcD = (r, s, f0, f1, n = 72) => Array.from({ length: n + 1 }, (_, i) => { const f = f0 + ((f1 - f0) * i) / n; return dr(val(s, f), r, f); });
const surfD = (r, s0, s1) => (f, u) => dr(val(s0, f) + (val(s1, f) - val(s0, f)) * u, r, f);

/* ---------- la cáscara: trozos sueltos en el marco del tambor; húmeda (cascara), a medio secar y seca (solido) ---------- */
const trozo = (c, a, b, g) => { const q = Math.cos(g), w = Math.sin(g), pts = [[-a, -b * 0.8], [a * 0.7, -b], [a, b * 0.6], [-a * 0.5, b]]; return pts.map(([x, y]) => [c[0] + x * q - y * w, c[1] + x * w + y * q]); };
function trozos(list, clase, rnd, esc = 1) {
  const KS = B.KS, by = ["", "", ""];
  for (const p of list) { const a = (34 + 26 * rnd()) * KS * esc, b = (20 + 14 * rnd()) * KS * esc; by[Math.min(2, Math.floor(rnd() * 3))] += pth1(trozo(pr(p), a, b, rnd() * PI)); }
  return by.map((d, i) => (d ? `<path class="${clase}${i}" d="${d}"/>` : "")).join("");
}

if (DET) await detalle(); else vista();
salida();

/* ====================================================================
   LA VISTA
   ==================================================================== */
function vista() {
  tambor(); llantasYcorona(); cabeza(); horno(); descarga(); cicloN(); ventilador(); flechas(); persona();
}

/* ---------- 1 · el tambor ---------- */
function tambor() {
  // un tramo entero de la carcasa, por fuera: de TS0 a TS, con sus dos bordes
  const tramo = (name, s0, s1, { r = R, cls = "sr-ss", hueco = false, medio = false, extra = "", solo = false } = {}) => {
    const n0 = typeof s0 === "function" ? s0(0) : s0, n1 = typeof s1 === "function" ? s1(0) : s1;
    let svg = toned((o) => surface(surfD(r, s0, s1), dN(1), TS0, TS, 90, o), cls);
    svg += Ln(path3([dr(val(s0, TS), r, TS), dr(val(s1, TS), r, TS)]) + path3([dr(val(s0, TS0), r, TS0), dr(val(s1, TS0), r, TS0)]) + path3(arcD(r, s0, TS0, TS)) , { tone: "mid" });
    if (hueco) { // el extremo de la derecha, abierto: el espesor y lo oscuro de adentro
      svg = `<path class="sr-hueco" d="${pth1(arcD(Ri, s1, 0, TAU).slice(0, -1).map(pr))}"/>` + svg;
      svg = svg + cutFace(arcD(r, s1, 0, TAU).slice(0, -1), "sr-cut", [arcD(Ri, s1, 0, TAU).slice(0, -1).reverse()]).replace(/<path class="iso-shade"/, '<path class="iso-shade"') + `<path class="sr-hueco" d="${pth1(arcD(Ri, s1, 0, TAU).slice(0, -1).map(pr))}"/>`;
    } else if (medio) svg += cutFace([...arcD(r, s1, -PI / 2, PI / 2), ...arcD(Ri, s1, PI / 2, -PI / 2)], "sr-cut") ;
    else svg += Ln(path3(arcD(r, s1, TS0, TS)), { tone: "mid" });
    const sh = medio || solo ? A.prism(FD, sector(Ri, r, -PI / 2, TS, 40), n0, n1, { name, owner: "tambor" }) : A.body(FD, [[n0, Ri], [n0, r], [n1, r], [n1, Ri]], { name, owner: "tambor" });
    record(sh);
    put(name, dr((n0 + n1) / 2, r * 0.7, PHI), svg + extra, [sh]);
  };
  // un tramo abierto: la pared de atrás por dentro, la franja de arriba por fuera y las caras del corte
  const abierto = (name, s0, s1, sIn0, { fin = true } = {}) => {
    const n1 = typeof s1 === "function" ? s1(0) : s1;
    const wv = (f) => val(s1, f);
    let svg = toned((o) => surface(surfD(Ri, sIn0, s1), dN(-1), TS, 1.5 * PI, 100, o), "sr-in");
    if (typeof sIn0 === "number" && s0 - sIn0 > 100) svg = toned((o) => surface(surfD(Ri, sIn0, s0), dN(-1), 1.5 * PI, TS + PI, 24, o), "sr-in") + svg;
    svg += Ln(path3(arcD(Ri, s1, TS, 1.5 * PI, 60)), { tone: "mid" });
    svg += cutFace([dr(s0, R, 1.5 * PI), dr(wv(1.5 * PI), R, 1.5 * PI), dr(wv(1.5 * PI), Ri, 1.5 * PI), dr(s0, Ri, 1.5 * PI)], "sr-cut");
    const shB = A.prism(FD, sector(Ri, R, TS, 1.5 * PI, 40), sIn0, n1, { name: name + ".in", owner: "tambor" });
    record(shB);
    put(name + ".in", dr((sIn0 + n1) / 2, Ri, 1.2 * PI), svg, [shB]);
    let top = toned((o) => surface(surfD(R, s0, s1), dN(1), PI / 2, TS, 24, o), "sr-ss");
    top += Ln(path3([dr(s0, R, TS), dr(wv(TS), R, TS)]) + path3(arcD(R, s1, PI / 2, TS, 16)), { tone: "mid" });
    top += cutFace([dr(s0, Ri, PI / 2), dr(wv(PI / 2), Ri, PI / 2), dr(wv(PI / 2), R, PI / 2), dr(s0, R, PI / 2)], "sr-cut");
    const shT = A.prism(FD, sector(Ri, R, PI / 2, TS, 16), s0, n1, { name: name + ".top", owner: "tambor" });
    record(shT);
    put(name + ".top", dr((s0 + n1) / 2, R, PI / 2 + 0.2), top, [shT]);
  };
  // la boca y la ventana de las espirales
  put("boca.hueco", dr(SS.boca, 0, 0), `<path class="sr-hueco" d="${pth1(arcD(Ri, SS.boca, 0, TAU).slice(0, -1).map(pr))}"/>`, [A.disc(FD, SS.boca - 4, SS.boca, Ri)]);
  tramo("tambor.boca", SS.boca, SS.win0, { medio: true });
  abierto("tambor.esp", SS.win0, onda(SS.r1a), SS.boca);
  // el tramo de la primera llanta y la corona
  const L1 = SR.llantas.s[0], L2 = SR.llantas.s[1], hw = SR.llantas.w / 2, hr = SR.llantas.wRef / 2, rr = SR.llantas.rRef, G0 = SR.corona.s, gw = SR.corona.w / 2;
  tramo("tambor.b1", onda(SS.r1b), L1 - hr);
  tramo("tambor.ref1a", L1 - hr, L1 - hw, { r: rr });
  tramo("tambor.ref1b", L1 + hw, L1 + hr, { r: rr });
  tramo("tambor.b2", L1 + hr, 4300);
  tramo("tambor.b3", 4300, G0 - gw, { solo: true });
  tramo("tambor.b4", G0 + gw, SS.winA, { medio: true });
  // la ventana, con la interrupción en la mitad
  abierto("tambor.v1", SS.winA, onda(SS.r2a), 4300);
  abierto("tambor.v2", onda(SS.r2b)(PI), SS.winB, SS.r2b);
  // el tramo de la segunda llanta y el de la salida
  tramo("tambor.c1", SS.winB, L2 - hr);
  tramo("tambor.ref2a", L2 - hr, L2 - hw, { r: rr });
  tramo("tambor.ref2b", L2 + hw, L2 + hr, { r: rr });
  tramo("tambor.c2", L2 + hr, onda(SS.r3a), { hueco: true });
  tramo("tambor.d", onda(SS.r3b), SS.fin);
  ANCH.TAMBOR = dr(4100, R, 1.15);

  // los levantadores: tramos de 1,2 m, cada uno corrido medio paso; planos, con labio a 45° y con labio a 90°
  const LV = SR.lev, seg = [
    [4300, 5300, 0, 0], [5300, 6400, 1, 0], [6400, 7600, 0, 45], [7600, SS.r2a - 70, 1, 45],
    [SS.r2b + 70, 9500, 0, 90], [9500, 10700, 1, 90], [10700, 11900, 0, 90], [11900, SS.winB, 1, 90],
  ];
  const { d: dc, n: nc } = GEO.CARGA, rnd = GEO.azar(43);
  seg.forEach(([s0, s1, ph, lip], q) => {
    const seca = s0 > SS.r2a, psi = lip === 0 ? SR.psi.humeda : lip === 45 ? 45 * D2R : SR.psi.seca, cl = seca ? "sr-se" : "sr-hu", g = 10;
    const fs = Array.from({ length: 12 }, (_, i) => PI / 2 + (ph ? 0.75 : 0.25) * LV.paso + i * LV.paso);
    const debajo = [];
    fs.forEach((f, i) => {
      // cada levantador: el alma, el labio y la cáscara que lleva entre los dos, en el orden en que se ven
      const sec = GEO.levantador(f, lip), fuera = GEO.clip(sec, nc, dc);
      if (fuera.length < 3 || Math.max(...fuera.map(([u, v]) => dc - nc[0] * u - nc[1] * v)) < 75) return;
      debajo.push(fuera);
      const partes = [], shapes = [], nom = `lev${q}.${i}`, enterrado = nc[0] * sec[0][0] + nc[1] * sec[0][1] > dc;
      const pieza = (id, poly, inglete) => {
        const pol = GEO.clip(poly, nc, dc); if (pol.length < 3 || GEO.area(pol) < 200) return;
        const sh = A.prism(FD, pol, s0 + g, s1 - g, { name: `${nom}.${id}`, owner: "tambor", ...(enterrado ? { ground: true } : {}) });
        record(sh); shapes.push(sh);
        partes.push([id, X.prismSvg(C, pol, s0 + g, s1 - g, { F: FD, tone: "mid", cls: "sr-lev", cap: "auto", crease: "faint", skip: pol.length === poly.length && inglete >= 0 ? new Set([inglete]) : null })]);
      };
      if (lip) { pieza("alma", [sec[0], sec[1], sec[4], sec[5]], 1); pieza("labio", [sec[1], sec[2], sec[3], sec[4]], 3); } else pieza("alma", sec, -1);
      const ll = GEO.lleva(f, lip, psi), pol = ll && GEO.clip(ll, nc, dc);
      if (pol && pol.length > 2 && GEO.area(pol) > 3000) {
        const pts = [], S0 = GEO.borde(f, lip);
        for (let j = 0; j < 7 * ((s1 - s0) / 1200); j++) { const s = s0 + 40 + rnd() * (s1 - s0 - 80), t = rnd(); pts.push(dp(s, S0[0] - t * 190 * Math.cos(psi), S0[1] + t * 190 * Math.sin(psi) + 14)); }
        shapes.push(A.prism(FD, pol, s0 + g + 12, s1 - g - 12));
        partes.push(["lleva", X.prismSvg(C, pol, s0 + g + 12, s1 - g - 12, { F: FD, tone: "mid", cls: cl, cap: "auto", crease: "faint" }) + trozos(pts, cl + "-t", rnd)]);
      }
      const m = fuera.reduce((t, [u, v]) => [t[0] + u / fuera.length, t[1] + v / fuera.length], [0, 0]);
      put(nom, dp((s0 + s1) / 2, m[0], m[1]), apila(nom, partes, sec, f, lip), shapes);
    });
    // la cortina del tramo: lo que cada levantador suelta en su lugar
    const caen = [], sh = [];
    for (const f of fs) {
      if (f > PI) continue;     // los que apenas salen de la carga
      // la caída termina en el levantador que esté debajo, si lo hay
      const [y0, zt] = GEO.borde(f, lip), tope = Math.max(-1e9, ...debajo.flatMap((g) => GEO.clip(GEO.clip(g, [-1, 0], -y0), [1, 0], y0 + 74).map((p) => p[1])).filter((z) => z < zt - 150));
      const lista = GEO.cae(f, lip, psi, rnd, ((s1 - s0) / 1200) * 0.0019).filter(([y, z]) => y < -230 && z > tope + 30);
      if (!lista.length) continue;
      const zs = lista.map((p) => p[1]);
      for (const [y, z, c] of lista) caen.push([dp(Math.min(s1 - 20, s0 + 20 + rnd() * (s1 - s0 - 60) + c * 0.05), y, z), c]);
      sh.push(A.prism(FD, rect(y0 + 2, y0 + 74, Math.min(...zs), Math.max(...zs)), s0 + 10, s1 - 10));
    }
    if (!caen.length) return;
    const est = caen.map(([p, c], j) => (c > 160 && j % 2 === 0 ? pthO([pr(add(p, [0, 0, 70 + Math.min(c - 90, 5.5 * Math.sqrt(c))])), pr(p)]) : "")).join("");
    put(`cae${q}`, dp((s0 + s1) / 2, -700, 0), `<path class="${cl}-e" d="${est}"/>` + trozos(caen.map(([p]) => p), cl + "-t", rnd), sh);
  });
  // la carga: el segmento del fondo, corrido hacia el lado que sube, con su superficie llena de trozos
  const carga = (name, s0, s1, cl, costura = false) => {
    const poly = GEO.clip(GEO.carga(Ri - 3), [1, 0], 0), pts = [];
    const a = GEO.carga(Ri - 3)[0], bq = GEO.carga(Ri - 3).slice(-1)[0], n = Math.round(((s1 - s0) / 1000) * 36);
    for (let i = 0; i < n; i++) { const t = 0.02 + rnd() * 0.9, y = a[0] + (bq[0] - a[0]) * t, z = a[1] + (bq[1] - a[1]) * t; if (y < -20) pts.push(dp(s0 + 40 + rnd() * (s1 - s0 - 80), y, z + 10)); }
    // la superficie sigue de un tramo al otro: se tapa la línea de la costura
    const L = GEO.carga(Ri - 3), q0 = L[0], q1 = GEO.clip(L, [1, 0], 0).reduce((p, c) => (c[0] > p[0] || (c[0] === p[0] && c[1] > p[1]) ? c : p));
    const une = costura ? flatFace([dp(s0 - 40, q0[0] + 14, q0[1] - 8), dp(s0 + 40, q0[0] + 14, q0[1] - 8), dp(s0 + 40, q1[0] - 12, q1[1] + 6), dp(s0 - 40, q1[0] - 12, q1[1] + 6)], add(mul(YD, -GEO.CARGA.n[0]), mul(FD.v, -GEO.CARGA.n[1])), cl) : "";
    fp(name, FD, poly, s0, s1, cl, { owner: "cascara", rec: false, extra: une + trozos(pts, cl + "-t", rnd) });
  };
  carga("carga.esp0", SS.boca, SS.win0, "sr-hu");
  carga("carga.esp", SS.win0, SS.r1a - 90, "sr-hu", true);
  carga("carga.v0", 4300, SS.winA, "sr-hu");
  carga("carga.v1", SS.winA, SS.r2a - 90, "sr-hu", true);
  carga("carga.v2", SS.r2b + 90, SS.winB, "sr-se");
  ANCH.LEV = dr(9900, Ri - 160, PI - 0.35); ANCH.CORTINA = dp(9700, -700, -200); ANCH.CARGA = dp(7300, -500, -1080);
  ANCH.CORTINA_H = dp(7000, -900, 0);

  // las espirales: varias tiras helicoidales de 0,25 en el primer metro
  const E = SR.esp;
  for (let i = 0; i < E.n; i++) {
    const f0 = 1.52 * PI - E.giro - i * ((PI * 1.06) / E.n), m = 10, ri = Ri - E.h;
    const P0 = (t, r) => dr(E.s0 + E.largo * t, r, f0 + E.giro * t);
    let svg = "";
    const fMax = 1.5 * PI - 0.02, tMax = Math.min(1, (fMax - f0) / E.giro), tMin = Math.max(0, (PI / 2 + 0.05 - f0) / E.giro);
    if (tMax - tMin < 0.15) continue;
    // cada tira, por tramos planos, sin lo que tapa la carga
    const V = (t, r) => { const f = f0 + E.giro * t; return [E.s0 + E.largo * t, r * Math.cos(f), r * Math.sin(f)]; }, dc0 = GEO.CARGA.d, n0 = GEO.CARGA.n, h3 = (q) => dc0 - n0[0] * q[1] - n0[1] * q[2];
    const corta = (poly) => { const out = []; poly.forEach((q, j) => { const r = poly[(j + 1) % poly.length], a = h3(q), b = h3(r); if (a >= 0) out.push(q); if (a * b < 0) { const t = a / (a - b); out.push(q.map((v, w) => v + (r[w] - v) * t)); } }); return out; };
    const shapes = [], bordes = [[], []];
    for (let j = 0; j < m; j++) {
      const a = tMin + ((tMax - tMin) * j) / m, b = tMin + ((tMax - tMin) * (j + 1)) / m, q4 = corta([V(a, Ri - 4), V(b, Ri - 4), V(b, ri), V(a, ri)]);
      if (q4.length < 3) continue;
      const w = q4.map((q) => dp(...q)); let n = [0, 0, 0]; for (let e = 1; e < w.length - 1; e++) n = add(n, cross(sub(w[e], w[0]), sub(w[e + 1], w[0]))); n = unit(n); if (dot(n, V3) < 0) n = mul(n, -1);
      svg += flatFace(w, n, "sr-lev");
      for (const [r, lista] of [[ri, bordes[0]], [Ri - 4, bordes[1]]]) { const p = V(a, r), q = V(b, r); if (h3(p) > 0 && h3(q) > 0) lista.push(path3([dp(...p), dp(...q)])); }
      const u = unit(sub(w[1], w[0])), v = cross(n, u);
      shapes.push(A.prism({ o: w[0], a: n, u, v }, w.map((p) => { const d = sub(p, w[0]); return [dot(d, u), dot(d, v)]; }), 0, 4, { name: `esp${i}`, owner: "tambor" }));
    }
    if (!shapes.length) continue;
    const canto = (t) => { const p = V(t, Ri - 4), q = V(t, ri); return h3(p) > 0 && h3(q) > 0 ? path3([dp(...p), dp(...q)]) : ""; };
    svg += Ln(bordes[0].join("") + bordes[1].join("") + canto(tMin) + canto(tMax), { tone: "mid" });
    put(`esp${i}`, P0(0.5, Ri - E.h / 2), svg, shapes);
  }
  ANCH.ESPIRAL = dr(620, Ri - 220, PI * 0.98);
}

/* ---------- 2 · las llantas con sus rodillos, la corona y el piñón, los sellos ---------- */
function llantasYcorona() {
  const LL = SR.llantas, RO = SR.rod, ZB = 1450;
  LL.s.forEach((s0, i) => {
    const hw = LL.w / 2;
    // la llanta, con el borde de sus tacos en la cara
    const own = `llanta${i}`, cara = Ln(path3(arcD(LL.rRef + 45, s0 + hw + 1, 0, TAU, 96)), { tone: "faint" });
    const poly = circ(LL.r, 110);
    const sh = A.body(FD, [[s0 - hw, LL.rRef - 60], [s0 - hw, LL.r], [s0 + hw, LL.r], [s0 + hw, LL.rRef - 60]], { name: own, owner: "tambor" });
    record(sh);
    put(own, dr(s0, LL.r, PHI), X.prismSvg(C, poly, s0 - hw, s0 + hw, { F: FD, tone: "mid", cls: "sr-cast" }) + cara, [sh]);
    if (i === 0) ANCH.LLANTA = dr(s0, LL.r, 0.75);
    if (i === 1) ANCH.LLANTA2 = dr(s0, LL.r, -0.42);
    // la base de concreto y la de acero
    box(`stand.base${i}`, [s0 - 900, -1750, 0], [s0 + 900, 1750, ZB], "sr-conc", { ground: true, r: 20 });
    box(`placa${i}`, [s0 - 760, -1650, ZB], [s0 + 760, 1650, ZB + 50], "sr-paint", { owner: `base${i}` });
    // los rodillos, con sus ejes y sus chumaceras
    const rc = LL.r + RO.r;
    [-1, 1].forEach((sg) => {
      const o = dp(s0, sg * rc * Math.sin(RO.ang), -rc * Math.cos(RO.ang)), F = { o, a: FD.a, u: YD, v: FD.v }, nm = `rod${i}.${sg > 0 ? "f" : "b"}`, w = RO.w / 2;
      disc(nm, F, -w, w, RO.r, "sr-cast", { owner: nm, extra: Ln(path3(circ(RO.r * 0.45, 40).map(([u, v]) => add(add(add(o, mul(F.a, w + 1)), mul(F.u, u)), mul(F.v, v))), true), { tone: "faint" }) });
      [-1, 1].forEach((q) => {
        const s1 = q > 0 ? w : -w - 330;
        disc(`${nm}.eje${q}`, F, q > 0 ? w : -w - 110, q > 0 ? w + 110 : -w, RO.eje, "sr-ss", { owner: nm });
        const zb = ZB + 50 - o[2], sec = [[-230, zb], [230, zb], [230, zb + 60], ...Array.from({ length: 13 }, (_, j) => { const t = (PI * j) / 12; return [165 * Math.cos(t), 165 * Math.sin(t)]; }), [-230, zb + 60]];
        fp(`${nm}.chum${q}`, F, sec, q > 0 ? w + 110 : -w - 330, q > 0 ? w + 330 : -w - 110, "sr-paint", { owner: nm, extra: q > 0 ? Ln(path3(circ(95, 28).map(([u, v]) => add(add(add(o, mul(F.a, w + 331)), mul(F.u, u)), mul(F.v, v))), true), { tone: "faint" }) : "" });
      });
      if (sg > 0 && i === 0) ANCH.RODILLO = add(o, mul(HV, RO.r));
    });
    if (i === 0) {
      // el rodillo de empuje, contra la cara de abajo de la llanta
      const o = dp(s0 + hw + 185, 0, -(LL.rRef + LL.r) / 2 - 10);
      disc("empuje", FZ(o[0], 0), o[2] - 70, o[2] + 60, 183, "sr-cast", { owner: "empuje" });
      disc("empuje.eje", FZ(o[0], 0), ZB + 250, o[2] - 70, 60, "sr-ss", { owner: "empuje" });
      box("empuje.base", [o[0] - 190, -190, ZB + 50], [o[0] + 190, 190, ZB + 250], "sr-paint", { owner: "empuje" });
    }
  });
  // la corona, en dos mitades (la de atrás se pinta antes que la pared abierta), con sus dientes
  const CR = SR.corona, gw = CR.w / 2, dien = (r, z, h, f0, f1, ph = 0) => {
    const out = [], paso = TAU / z;
    for (let i = Math.ceil((f0 - ph) / paso - 0.5); i <= Math.floor((f1 - ph) / paso + 0.5); i++) { const c = ph + i * paso; for (const [df, rr] of [[-0.26, r - h], [-0.14, r], [0.14, r], [0.26, r - h]]) { const f = c + df * paso; if (f >= f0 - 1e-9 && f <= f1 + 1e-9) out.push([f, rr]); } }
    if (out[0][0] > f0) out.unshift([f0, r - h]); if (out[out.length - 1][0] < f1) out.push([f1, r - h]);
    return out.map(([f, rr]) => [rr * Math.cos(f), rr * Math.sin(f)]);
  };
  const media = (nm, f0, f1) => {
    const ext = dien(CR.r, CR.z, 90, f0, f1), int = Array.from({ length: 41 }, (_, j) => { const f = f1 + ((f0 - f1) * j) / 40; return [R * Math.cos(f), R * Math.sin(f)]; });
    const poly = [...ext, ...int], ne = ext.length, skip = new Set(); for (let j = ne - 1; j < poly.length; j++) skip.add(j);
    const s1 = CR.s + gw, W3 = ([u, v], s = s1) => dp(s, u, v);
    let svg = X.prismSvg(C, poly, CR.s - gw, s1, { F: FD, tone: "mid", cls: "sr-gear", cap: "none", skip });
    svg += flatFace(poly.map((p) => W3(p)), FD.a, "sr-gear") + Ln(path3(ext.map((p) => W3(p))) + path3(int.map((p) => W3(p))), { tone: "mid" });
    const arc = (r) => path3(Array.from({ length: 41 }, (_, j) => dr(s1 + 1, r, f0 + ((f1 - f0) * j) / 40)));
    svg += Ln(arc(CR.r - 250) + arc(R + 130), { tone: "faint" });
    const bolts = []; for (let j = 0; j < 40; j++) { const f = (j * TAU) / 40; for (const ff of [f, f - TAU, f + TAU]) if (ff > f0 + 0.02 && ff < f1 - 0.02) bolts.push(at(dr(s1 + 2, R + 65, ff))); }
    svg += Dots(bolts, { size: 0.5 });
    const sh = A.prism(FD, sector(R, CR.r - 45, f0, f1, 40), CR.s - gw, s1, { name: nm, owner: "tambor" });
    record(sh); put(nm, dr(CR.s, CR.r, (f0 + f1) / 2), svg, [sh]);
  };
  media("corona.b", TS, TS + PI); media("corona.f", TS0, TS);
  ANCH.CORONA = dr(CR.s, CR.r - 60, 1.86);
  // el piñón, su eje, las chumaceras, el reductor y el motor, sobre su base
  const PN = SR.pinon, dc = CR.r + PN.r - 80, o = dp(CR.s, dc * Math.sin(PN.ang), -dc * Math.cos(PN.ang)), F = { o, a: FD.a, u: YD, v: FD.v };
  const y0 = o[1], zp = o[2], ZP = 1450;
  const pp = []; for (let i = 0; i < PN.z; i++) { const c = (i * TAU) / PN.z + 0.1; for (const [df, rr] of [[-0.26, PN.r - 85], [-0.14, PN.r], [0.14, PN.r], [0.26, PN.r - 85]]) { const f = c + (df * TAU) / PN.z; pp.push([rr * Math.cos(f), rr * Math.sin(f)]); } }
  const own = "accion";
  fp("pinon", F, pp, -170, 170, "sr-gear", { owner: own, rec: false }); record(A.disc(F, -170, 170, PN.r - 45, { name: "pinon", owner: own }));
  disc("pinon.eje", F, 170, 260, 80, "sr-ss", { owner: own });
  disc("pinon.ejeb", F, -260, -170, 80, "sr-ss", { owner: own });
  const zb = ZP + 50 - zp, sec = [[-220, zb], [220, zb], [220, zb + 60], ...Array.from({ length: 13 }, (_, j) => { const t = (PI * j) / 12; return [150 * Math.cos(t), 150 * Math.sin(t)]; }), [-220, zb + 60]];
  fp("pinon.chumb", F, sec, -470, -260, "sr-paint", { owner: own });
  fp("pinon.chum", F, sec, 260, 470, "sr-paint", { owner: own });
  disc("pinon.ejec", F, 470, 560, 80, "sr-ss", { owner: own });
  disc("acople1", F, 560, 760, 170, "sr-cast", { owner: own });
  box("stand.basec", [CR.s - 650, y0 - 560, 0], [CR.s + 2750, y0 + 560, ZP], "sr-conc", { ground: true, r: 20 });
  box("placac", [CR.s - 560, y0 - 470, ZP], [CR.s + 2650, y0 + 470, ZP + 50], "sr-paint", { owner: own });
  const xr = CR.s + 760, tapa = (x, dy) => [[x, y0 + 401, ZP + 90], [x, y0 + 401, zp + 380]];
  box("reductor", [xr, y0 - 400, ZP + 50], [xr + 800, y0 + 400, zp + 420], "sr-paint", { owner: own, r: 60, steps: 4, bevel: 0.6, extra: Ln(path3([[xr + 40, y0 + 398, zp], [xr + 60, y0 + 400, zp], ...Array.from({ length: 5 }, (_, j) => [xr + 740 + 60 * Math.sin((j * PI) / 8), y0 + 340 + 60 * Math.cos((j * PI) / 8), zp]), [xr + 800, y0 - 340, zp]]), { tone: "lo" }) });
  const zm = zp - 60, Fm = FXL(y0, zm);
  disc("acople2", Fm, xr + 800, xr + 960, 130, "sr-cast", { owner: own });
  let fins = ""; for (let q = 0; q < 30; q++) { const a = (q / 30) * TAU, n3 = [0, Math.cos(a), Math.sin(a)]; if (dot(n3, V3) > 0.12) fins += path3([[xr + 1010, y0 + 281 * n3[1], zm + 281 * n3[2]], [xr + 1540, y0 + 281 * n3[1], zm + 281 * n3[2]]]); }
  disc("motor.t", Fm, xr + 960, xr + 1000, 295, "sr-motor", { owner: own });
  disc("motor", Fm, xr + 1000, xr + 1560, 280, "sr-motor", { owner: own, extra: Ln(fins, { tone: "faint" }) });
  disc("motor.c", Fm, xr + 1560, xr + 1660, 265, "sr-motor", { owner: own });
  box("motor.pie", [xr + 1060, y0 - 230, ZP + 50], [xr + 1500, y0 + 230, zm - 230], "sr-motor", { owner: own });
  ANCH.PINON = add(o, [0, PN.r * 0.5, PN.r * 0.6]); ANCH.MOTOR = [xr + 1300, y0 + 250, zm + 150];
}

/* ---------- 3 · la cabeza de entrada, su sello y el conducto de la cáscara ---------- */
function cabeza() {
  // las patas y la caja
  for (const [x, y] of [[CA.x0 + 150, -1700], [CA.x1 - 150, -1700], [CA.x0 + 150, 1700], [CA.x1 - 150, 1700]]) box(`stand.cab${x > -1000 ? 1 : 0}${y > 0 ? "f" : "b"}`, [x - 90, y - 90, 0], [x + 90, y + 90, CA.z0], "sr-paint", { ground: true });
  const reg = [[CA.x0 + 380, CA.y + 1, 2700], [CA.x1 - 380, CA.y + 1, 2700], [CA.x1 - 380, CA.y + 1, 3700], [CA.x0 + 380, CA.y + 1, 3700]];
  const nerv = Ln([4350, 5150].map((z) => path3([[CA.x0, CA.y + 1, z], [CA.x1, CA.y + 1, z], [CA.x1 + 1, -CA.y, z]])).join(""), { tone: "faint" });
  box("cabeza", [CA.x0, -CA.y, CA.z0], [CA.x1, CA.y, CA.z1], "sr-paint", { extra: nerv + Ln(path3(reg, true), { tone: "lo" }) + Dots([0, 1, 2, 3].flatMap((i) => [0.12, 0.5, 0.88].map((t) => at(G.lerp3(reg[i], reg[(i + 1) % 4], t)))), { size: 0.45 }) });
  // el collar, el anillo de roce y su aro
  disc("sello.collar", FD, CA.x1, CA.x1 + 90, CA.collar, "sr-paint", { owner: "cabeza" });
  disc("sello.anillo", FD, CA.x1 + 90, CA.x1 + 160, CA.collar - 60, "sr-rub", { owner: "cabeza" });
  disc("sello.aro", FD, CA.x1 + 160, SS.boca, R + 55, "sr-cast", { owner: "tambor" });
  ANCH.SELLO = dr(CA.x1 + 160, CA.collar - 60, 1.75);
  // el conducto: el tramo de afuera, a 60°, apoyado en el techo, y el de adentro, que asoma en el tambor
  const xc = (z) => CO.xf - (z - CO.zf) / Math.tan(CO.ang), hx = CO.a / Math.sin(CO.ang), Fy = FYL(0, 0), YZ = (x, z) => [z, x];
  const z0 = CA.z1 + 45, z1 = CO.zt;
  box("cond.collar", [xc(CA.z1) - hx - 110, -CO.a - 110, CA.z1], [xc(CA.z1) + hx + 110, CO.a + 110, z0], "sr-paint", { owner: "conducto" });
  fp("conducto", Fy, [YZ(xc(z0) - hx, z0), YZ(xc(z0) + hx, z0), YZ(xc(z1) + hx, z1), YZ(xc(z1) - hx, z1)], -CO.a, CO.a, "sr-ss", { owner: "conducto" });
  const d = [Math.cos(CO.ang), -Math.sin(CO.ang)], nv = [Math.sin(CO.ang), Math.cos(CO.ang)], e0 = [CO.xf + nv[0] * CO.a, CO.zf + nv[1] * CO.a], e1 = [CO.xf - nv[0] * CO.a, CO.zf - nv[1] * CO.a], xb = SS.boca + 6, ta = Math.tan(CO.ang);
  const inn = [YZ(xb, e1[1] + (e1[0] - xb) * ta), YZ(...e1), YZ(...e0), YZ(xb, e0[1] + (e0[0] - xb) * ta)];
  const bocaC = [[e0[0], -CO.a + 35, e0[1]], [e0[0], CO.a - 35, e0[1]], [e1[0], CO.a - 35, e1[1]], [e1[0], -CO.a + 35, e1[1]]];
  fp("conducto.in", Fy, inn, -CO.a, CO.a, "sr-ss", { owner: "conducto", rec: false });
  // la cáscara que sale del conducto y cae al fondo
  const rnd = GEO.azar(7), pts = [];
  const { d: cd, n: cn } = GEO.CARGA, zcg = (y) => (cd - cn[0] * y) / cn[1] + TB.ZA, zt = CO.zf - 60;
  for (let i = 0; i < 46; i++) { const u = rnd(), y = -60 + (rnd() - 0.5) * 460 - u * 200, x = CO.xf + 40 + rnd() * 260 + u * 200; pts.push([x, y, zt - u * u * (zt - zcg(y) - 30)]); }
  put("conducto.cae", [CO.xf + 300, 0, 3000], trozos(pts, "sr-hu-t", rnd), [A.prism(FXL(0, 0), [[-480, zt], [-480, zcg(-480) + 30], [160, zcg(160) + 30], [160, zt]], CO.xf + 30, CO.xf + 520)]);
  // el tornillo que trae la cáscara: una artesa abierta por arriba, sobre dos pórticos en el techo de la cabeza
  const xt0 = -4300, xt1 = xc(z1) + hx + 60, zt0 = z1, h = 520, w = 340;
  const art = (r, zc) => Array.from({ length: 19 }, (_, j) => { const t = PI + (PI * j) / 18; return [r * Math.cos(t), zc + r * Math.sin(t)]; });
  const zc = zt0 + w + 20;
  const U1 = [[-w, zc + h - w], ...art(w, zc), [w, zc + h - w], [w - 40, zc + h - w], ...art(w - 40, zc).reverse(), [-w + 40, zc + h - w]];
  const Fx = FXL(0, 0), own = "tornillo";
  // el lecho de cáscara y las espiras que asoman
  const esp = []; let hel = "";
  for (let x = xt0 + 120; x < xt1 - 80; x += 330) { const c = []; for (let j = 0; j <= 14; j++) { const t = PI * 0.08 + (PI * 0.84 * j) / 14; c.push([x + (165 * j) / 14, 270 * Math.cos(t), zc + 40 + 270 * Math.sin(t)]); } esp.push(c); }
  hel = esp.map((c) => flatFace([...c, ...c.slice().reverse().map(([x, y, z]) => [x, y * 0.35, zc + 40 + (z - zc - 40) * 0.35])], [1, 0, 0.3], "sr-lev") + Ln(path3(c), { tone: "mid" })).join("");
  const pt2 = []; for (let i = 0; i < 90; i++) pt2.push([xt0 + 40 + rnd() * (xt1 - xt0 - 80), (rnd() - 0.5) * 540, zc + 62]);
  const pared = [[w - 40, zc], [w, zc], [w, zc + h - w], [w - 40, zc + h - w]];
  fp("tornillo.artesa", Fx, U1, xt0, xt1, "sr-ss", { owner: own, extra:
    flatFace([[xt0 + 4, -w + 40, zc + 60], [xt1 - 4, -w + 40, zc + 60], [xt1 - 4, w - 40, zc + 60], [xt0 + 4, w - 40, zc + 60]], ZD, "sr-hu") + trozos(pt2, "sr-hu-t", rnd) + hel + X.prismSvg(C, pared, xt0, xt1, { F: Fx, tone: "mid", cls: "sr-ss", skip: new Set([0]) }) });
  box("tornillo.tapa", [xt1, -w - 30, zt0 - 20], [xt1 + 40, w + 30, zc + h - w + 30], "sr-paint", { owner: own });
  const Ft = FXL(0, zc + 40);
  disc("tornillo.mot1", Ft, xt1 + 40, xt1 + 240, 190, "sr-motor", { owner: own }); disc("tornillo.mot2", Ft, xt1 + 240, xt1 + 640, 150, "sr-motor", { owner: own });
  // dos tirantes, del borde del techo de la cabeza a la artesa
  const zfa = zc - Math.sqrt(w * w - 220 * 220), xa = CA.x0 + 60, xb2 = xt0 + 700;
  for (const y of [-260, 260]) fp(`tornillo.tir${y > 0 ? "f" : "b"}`, Fy, [YZ(xa - 60, CA.z1), YZ(xa + 60, CA.z1), YZ(xb2 + 60, zfa), YZ(xb2 - 60, zfa)], y - 40, y + 40, "sr-paint", { owner: "cabeza" });
  ANCH.CASCARA_IN = [xt0 + 1000, 0, zc + 62]; ANCH.TORNILLO = [xt0 + 60, w, zc]; ANCH.CONDUCTO = [xc(6900), CO.a, 6900];
  // TI-502, en la cara de adelante de la cabeza
  const Fi = FYL(CA.x0 + 520, 5450);
  disc("ti502", Fi, CA.y, CA.y + 160, 45, "sr-ss", { owner: "ti502" }); disc("ti502.c", Fi, CA.y + 160, CA.y + 300, 120, "sr-cast", { owner: "ti502" });
  ANCH.TI502 = [CA.x0 + 520, CA.y + 300, 5450];
}

/* ---------- 4 · la cámara de combustión H-501, su quemador y el ducto caliente ---------- */
function horno() {
  const F = FXL(HO.y, HO.z), PX = Math.atan2(V3[2], V3[1]), TX = PX + PI / 2, TX0 = PX - PI / 2, rp = HO.ro - 35;
  const hr = (x, r, f) => [x, HO.y + r * Math.cos(f), HO.z + r * Math.sin(f)], arc = (r, x, f0, f1, n = 72) => Array.from({ length: n + 1 }, (_, i) => hr(x, r, f0 + ((f1 - f0) * i) / n));
  const hN = (sg) => (f) => [0, sg * Math.cos(f), sg * Math.sin(f)], sP = (r, x0, x1) => (f, u) => hr(x0 + (x1 - x0) * u, r, f);
  // las sillas de concreto
  for (const [i, x] of [[0, HO.x0 + 500], [1, HO.x1 - 700]]) {
    const yh = 800, th = Math.acos(yh / HO.ro), a = []; for (let q = 0; q <= 24; q++) { const t = -th - ((PI - 2 * th) * q) / 24; a.push([HO.ro * Math.cos(t), HO.ro * Math.sin(t)]); }
    fp(`stand.silla${i}`, F, [[-yh, -HO.z], [yh, -HO.z], ...a], x - 170, x + 170, "sr-conc", { ground: true });
  }
  // la pared de atrás por dentro (refractario), la franja de arriba y las caras del corte
  {
    let svg = toned((o) => { surface(sP(HO.ri, HO.x0 + 60, HO.xw1), hN(-1), TX, 1.5 * PI, 90, o); surface(sP(HO.ri, HO.x0 + 60, HO.xw), hN(-1), 1.5 * PI, TX + PI, 24, o); }, "sr-refr");
    const bl = []; for (let x = HO.x0 + 300; x < HO.xw1; x += 460) bl.push(path3(arc(HO.ri - 1, x, TX, 1.5 * PI, 40)));
    for (const f of [1.12, 1.24, 1.36]) bl.push(path3([hr(HO.x0 + 60, HO.ri - 1, f * PI), hr(HO.xw1, HO.ri - 1, f * PI)]));
    svg += Ln(bl.join(""), { tone: "faint" });
    svg += cutFace([hr(HO.xw, HO.ri, 1.5 * PI), hr(HO.xw1, HO.ri, 1.5 * PI), hr(HO.xw1, rp, 1.5 * PI), hr(HO.xw, rp, 1.5 * PI)], "sr-refr-cut") + cutFace([hr(HO.xw, rp, 1.5 * PI), hr(HO.xw1, rp, 1.5 * PI), hr(HO.xw1, HO.ro, 1.5 * PI), hr(HO.xw, HO.ro, 1.5 * PI)], "sr-cut");
    const sh = A.prism(F, sector(HO.ri, HO.ro, TX, 1.5 * PI, 40), HO.x0, HO.xw1, { name: "horno.in", owner: "horno" }); record(sh);
    put("horno.in", hr(500, HO.ri, 1.2 * PI), svg, [sh]);
    let top = toned((o) => surface(sP(HO.ro, HO.xw, HO.xw1), hN(1), PI / 2, TX, 24, o), "sr-paint") + Ln(path3([hr(HO.xw, HO.ro, TX), hr(HO.xw1, HO.ro, TX)]), { tone: "mid" });
    top += cutFace([hr(HO.xw, HO.ri, PI / 2), hr(HO.xw1, HO.ri, PI / 2), hr(HO.xw1, rp, PI / 2), hr(HO.xw, rp, PI / 2)], "sr-refr-cut") + cutFace([hr(HO.xw, rp, PI / 2), hr(HO.xw1, rp, PI / 2), hr(HO.xw1, HO.ro, PI / 2), hr(HO.xw, HO.ro, PI / 2)], "sr-cut");
    const sh2 = A.prism(F, sector(HO.ri, HO.ro, PI / 2, TX, 12), HO.xw, HO.xw1, { name: "horno.top", owner: "horno" }); record(sh2);
    put("horno.top", hr(500, HO.ro, PI / 2 + 0.2), top, [sh2]);
  }
  // el tramo entero de la salida, con la cara cortada de su refractario
  {
    const h = (a, b) => arc(a, HO.xw, -PI / 2, PI / 2, 48).concat(arc(b, HO.xw, PI / 2, -PI / 2, 48));
    let svg = toned((o) => surface(sP(HO.ro, HO.x0, HO.xw), hN(1), TX0, TX, 90, o), "sr-paint");
    svg += Ln(path3([hr(HO.x0, HO.ro, TX), hr(HO.xw, HO.ro, TX)]) + path3([hr(HO.x0, HO.ro, TX0), hr(HO.xw, HO.ro, TX0)]) + path3(arc(HO.ro, HO.x0, TX0, TX)), { tone: "mid" });
    svg += cutFace(h(rp, HO.ri), "sr-refr-cut") + cutFace(h(HO.ro, rp), "sr-cut");
    const sh = A.prism(F, sector(HO.ri, HO.ro, -PI / 2, TX, 40), HO.x0, HO.xw, { name: "horno.sal", owner: "horno" }); record(sh);
    put("horno.sal", hr((HO.x0 + HO.xw) / 2, HO.ro, PX), svg, [sh]);
    ANCH.HORNO = hr(-1500, HO.ro, -0.5);
  }
  // el anillo y la tapa del lado del quemador
  disc("horno.anillo", F, HO.xw1, HO.x1, HO.ro, "sr-paint", { owner: "horno" });
  disc("horno.tapa", F, HO.x1, HO.x1 + 50, HO.ro + 70, "sr-paint", { owner: "horno", extra: Dots(G.dotsOf(F, HO.x1 + 51, HO.ro + 20, 24, P, { all: true }), { size: 0.5 }) });
  // la llama, en el plano del corte
  {
    const xf = HO.xw1 - 10, L = HO.llama, y = HO.y - 40, q = (sc, um, z0 = 0) => { const a = [], b = []; for (let i = 0; i <= 40; i++) { const u = (i / 40) * um, h = sc * (260 + 330 * Math.sin(Math.min(1, u / 0.5) * PI / 2)) * (1 - u ** 2.4); a.push([xf - L * u, y, HO.z + z0 + h]); b.push([xf - L * u, y, HO.z + z0 - h * 0.92]); } return [...a, ...b.reverse()]; };
    put("llama", [1200, y, HO.z], `<path class="sr-llama" d="${pth1(q(1, 1).map(pr))}"/><path class="sr-llama-n" d="${pth1(q(0.55, 0.75).map(pr))}"/>`, [A.box([xf - L, y - 4, HO.z - 560], [xf, y, HO.z + 600])]);
    ANCH.LLAMA = [900, y, HO.z];
  }
  // el quemador: la brida, la caja con la entrada de aire, el ventilador y su motor, y el tren de gas
  const own = "quemador", xq = HO.x1 + 50;
  disc("quem.brida", F, xq, xq + 45, 620, "sr-cast", { owner: own, extra: Dots(G.dotsOf(F, xq + 46, 560, 12, P, { all: true }), { size: 0.5 }) });
  disc("quem.tambor", F, xq + 45, xq + 420, 500, "sr-burn", { owner: own });
  disc("quem.voluta", F, xq + 420, xq + 760, 610, "sr-burn", { owner: own, extra: Ln(path3(arc(330, xq + 761, 0, TAU, 48)), { tone: "lo" }) + `<path class="sr-boca" d="${pth1(arc(300, xq + 761, 0, TAU, 48).slice(0, -1).map(pr))}"/>` });
  disc("quem.cubo", F, xq + 760, xq + 900, 150, "sr-motor", { owner: own }); disc("quem.motor", F, xq + 900, xq + 1230, 190, "sr-motor", { owner: own });
  box("quem.pie", [xq + 480, HO.y - 420, 0], [xq + 700, HO.y + 420, HO.z - 610], "sr-paint", { owner: "stand.quem", ground: true });
  const yg = HO.y + 800, zg = 760, rg = 60, xg = xq + 235;
  disc("quem.toma", FYL(xg, HO.z), HO.y + 490, HO.y + 570, 95, "sr-cast", { owner: own });
  B.ductoLinea("gas", codo3([[xq + 1900, yg, zg], [xg, yg, zg], [xg, yg, HO.z], [xg, HO.y + 570, HO.z]], 150), rg, "sr-yel", { ends: [false, true], owner: "gas", touch: ["stand.gas"] });
  box("stand.gas", [xq + 1500, yg - 60, 0], [xq + 1580, yg + 60, zg - rg], "sr-paint", { ground: true });
  ANCH.QUEMADOR = hr(xq + 560, 610, -0.35); ANCH.GAS = [xq + 1500, yg, zg + rg];
  // el fondo y el ducto de los gases calientes, con dos codos de 90°
  const D = SR.ducto, zh = zEje(CA.x0), xs = HO.x0 - 50, Fr = codo3([[xs, HO.y, HO.z], [D.xc, HO.y, HO.z], [D.xc, 0, zh], [CA.x0, 0, zh]], D.bend);
  disc("horno.fondo", F, xs, HO.x0, HO.ro + 70, "sr-paint", { owner: "horno" });
  B.ductoLinea("caliente", Fr, D.r, "sr-paint", { owner: "caliente", juntas: [40, -40], touch: ["stand.ducto", "horno"] });
  // el apoyo del ducto inclinado
  const m = [D.xc, 2300, HO.z + ((zh - HO.z) * (HO.y - 2300)) / HO.y];
  box("stand.ducto", [D.xc - 90, 2210, 0], [D.xc + 90, 2390, m[2] - D.r / Math.cos(Math.atan2(zh - HO.z, HO.y)) - 49], "sr-paint", { ground: true });
  ANCH.DUCTO = add(m, mul(HV, D.r));
}
// una polilínea con sus codos exactos (el radio es el del eje del ducto)
function codo3(pts, Rb, n = 16) {
  const out = [pts[0]];
  for (let i = 1; i < pts.length - 1; i++) {
    const a = unit(sub(pts[i - 1], pts[i])), b = unit(sub(pts[i + 1], pts[i])), rb = Array.isArray(Rb) ? Rb[i - 1] : Rb;
    const th = Math.acos(Math.max(-1, Math.min(1, dot(a, b)))), t = rb / Math.tan(th / 2), c = add(pts[i], mul(unit(add(a, b)), rb / Math.sin(th / 2)));
    const p0 = add(pts[i], mul(a, t)), p1 = add(pts[i], mul(b, t)), e0 = unit(sub(p0, c)), e1 = unit(sub(p1, c)), w = PI - th;
    for (let j = 0; j <= n; j++) { const q = j / n; out.push(add(c, mul(add(mul(e0, Math.sin((1 - q) * w)), mul(e1, Math.sin(q * w))), rb / Math.sin(w)))); }
  }
  out.push(pts[pts.length - 1]);
  return out;
}

/* ---------- 5 · la caja de descarga, la tolva y el transportador ---------- */
function descarga() {
  const own = "caja";
  // las patas, por fuera, atornilladas a sus caras
  for (const x of [CJ.x0 + 80, CJ.x1 - 80]) for (const sg of [-1, 1]) box(`stand.caja${x > 15500 ? 1 : 0}${sg > 0 ? "f" : "b"}`, [x - 75, sg > 0 ? CJ.y + 2 : -CJ.y - 152, 0], [x + 75, sg > 0 ? CJ.y + 152 : -CJ.y - 2, CJ.zq + 420], "sr-paint", { ground: true });
  const sec = [[-CJ.y, CJ.z1], [-CJ.y, CJ.zq], [-CJ.yb, CJ.zb], [CJ.yb, CJ.zb], [CJ.y, CJ.zq], [CJ.y, CJ.z1]].reverse();
  fp("caja", FXL(0, 0), sec, CJ.x0, CJ.x1, "sr-paint", { owner: own, extra: Ln(path3([[CJ.x1 + 1, CJ.y, CJ.zq], [CJ.x1 + 1, -CJ.y, CJ.zq]]), { tone: "lo" }) });
  disc("sello2.collar", FD, CJ.x0 - 90, CJ.x0 - 4, CA.collar, "sr-paint", { owner: own });
  disc("sello2.anillo", FD, CJ.x0 - 160, CJ.x0 - 90, CA.collar - 60, "sr-rub", { owner: own });
  disc("sello2.aro", FD, SS.fin, CJ.x0 - 160, R + 55, "sr-cast", { owner: "tambor" });
  ANCH.SELLO2 = dr(CJ.x0 - 125, CA.collar - 60, 0.75);
  // TT-501
  const Fi = FYL((CJ.x0 + CJ.x1) / 2, 5350);
  disc("tt501", Fi, CJ.y, CJ.y + 160, 45, "sr-ss", { owner: "tt501" }); disc("tt501.c", Fi, CJ.y + 160, CJ.y + 300, 120, "sr-cast", { owner: "tt501" });
  ANCH.TT501 = [(CJ.x0 + CJ.x1) / 2, CJ.y + 300, 5350];
  // el transportador de tornillo de la cáscara seca: una artesa en U, sin su tapa para ver la cáscara
  const Fx = FXL(0, 0), w = TP.w, e = 30, zc = TP.z0 + w, zl = zc + 90, art = (r) => Array.from({ length: 19 }, (_, j) => { const t = PI + (PI * j) / 18; return [r * Math.cos(t), zc + r * Math.sin(t)]; });
  const U1 = [[-w, TP.z1], ...art(w), [w, TP.z1], [w - e, TP.z1], ...art(w - e).reverse(), [-w + e, TP.z1]];
  const rnd = GEO.azar(11), pts = []; for (let i = 0; i < 110; i++) pts.push([TP.x0 + 40 + rnd() * (TP.x1 - TP.x0 - 80), (rnd() - 0.5) * 420, zl + 2]);
  // en dos tramos: el que pasa por debajo de la tolva y el que sigue bajo el ciclón
  const xm = 16320, enTramo = (x) => (x < xm ? 0 : 1), hel = ["", ""];
  for (let x = TP.x0 + 100; x < TP.x1 - 200; x += 300) { const c = []; for (let j = 0; j <= 14; j++) { const t = PI * 0.12 + (PI * 0.76 * j) / 14; c.push([x + (150 * j) / 14, 215 * Math.cos(t), zc + 20 + 215 * Math.sin(t)]); } hel[enTramo(x + 150)] += flatFace([...c, [x + 150, c[14][1], zl], [x, c[0][1], zl]], [1, 0, 0.3], "sr-lev") + Ln(path3(c), { tone: "mid" }); }
  [[TP.x0, xm], [xm, TP.x1]].forEach(([a, b], i) => fp(`transp${i}`, Fx, U1, a, b, "sr-ss", { owner: "transp", extra:
    flatFace([[a + 4, -w + e, zl], [b - 4, -w + e, zl], [b - 4, w - e, zl], [a + 4, w - e, zl]], ZD, "sr-se") + trozos(pts.filter((p) => enTramo(p[0]) === i), "sr-se-t", rnd) + hel[i] + X.prismSvg(C, [[w - e, zc], [w, zc], [w, TP.z1], [w - e, TP.z1]], a, b, { F: Fx, tone: "mid", cls: "sr-ss", skip: new Set([0]) }) }));
  [14900, 16700, 19000].forEach((x, i) => { fp(`stand.transp${i}`, FYL(0, 0), [[0, x - 60], [0, x + 60], [TP.z0 + 70, x + 60], [TP.z0 + 70, x - 60]], w * 0.72, w + 60, "sr-paint", { ground: true }); });
  ANCH.CASCARA_OUT = [17050, 60, zl]; ANCH.TRANSP = [17300, w, 900];
}

/* ---------- 6 · el ducto al ciclón, el ciclón y su válvula ---------- */
function cicloN() {
  const GD = SR.gasd, F = FZ(CI.x, CI.y), z0 = CI.zT - CI.hc, zb = z0 - CI.hk, x0 = 16420, x1 = 16680;
  B.ductoLinea("salida", codo3([[GD.x, GD.y, CJ.z1], [GD.x, GD.y, GD.z], [x0 - 44, GD.y, GD.z]], GD.bend), GD.r, "sr-ss", { owner: "salida", juntas: [60], touch: ["ciclon", "salida.trans"] });
  disc("ciclon.brida", FXL(GD.y, GD.z), x0 - 44, x0, GD.r + 98, "sr-ss", { owner: "ciclon" });
  // la transición y la entrada tangencial
  const y0 = CI.y + CI.R - CI.b, y1 = CI.y + CI.R, za = CI.zT - CI.a, q = (x, a, b, c, d) => [[x, a, c], [x, b, c], [x, b, d], [x, a, d]];
  // de redondo a rectangular: caras planas entre el círculo de la brida y la boca del ciclón
  {
    const hy = CI.b / 2, hz = CI.a / 2, tc = Math.atan2(hz, hy), ang = [];
    for (const [t0, t1, m] of [[-tc, tc, 8], [tc, PI - tc, 6], [PI - tc, PI + tc, 8], [PI + tc, TAU - tc, 6]]) for (let i = 0; i < m; i++) ang.push(t0 + ((t1 - t0) * i) / m);
    const cir = ang.map((t) => [x0, GD.y + GD.r * Math.cos(t), GD.z + GD.r * Math.sin(t)]);
    const rec = ang.map((t) => { const k0 = Math.min(hy / Math.max(1e-9, Math.abs(Math.cos(t))), hz / Math.max(1e-9, Math.abs(Math.sin(t)))); return [x1, GD.y + k0 * Math.cos(t), GD.z + k0 * Math.sin(t)]; });
    let svg = "", ve = [];
    ang.forEach((_, i) => { const j = (i + 1) % ang.length, f = [cir[i], cir[j], rec[j], rec[i]]; let n = unit(cross(sub(f[2], f[0]), sub(f[3], f[1]))); const c = mul(f.reduce(add, [0, 0, 0]), 0.25); if (dot(n, sub(c, [x0, GD.y, GD.z])) < 0) n = mul(n, -1); ve[i] = dot(n, V3) > 1e-4; if (ve[i]) svg += flatFace(f, n, "sr-ss"); });
    let ln = ""; ang.forEach((_, i) => { const j = (i + 1) % ang.length, h = (i + ang.length - 1) % ang.length; if (ve[i]) ln += path3([rec[i], rec[j]]) + path3([cir[i], cir[j]]); if (ve[i] !== ve[h]) ln += path3([cir[i], rec[i]]); });
    const sh = A.box([x0, GD.y - hy, GD.z - 540], [x1, GD.y + hy, GD.z + 540], { name: "salida.trans", owner: "ciclon" });
    record(sh); put("salida.trans", [(x0 + x1) / 2, GD.y, GD.z], svg + Ln(ln, { tone: "mid" }), [sh]);
  }
  const cil = A.disc(F, z0, CI.zT, CI.R + 12);
  const nerv = Ln([17100].map((x) => path3([[x, y0, CI.zT + 1], [x, y1 + 1, CI.zT + 1], [x, y1 + 1, za]])).join(""), { tone: "faint" });
  fp("ciclon.boca", FXL(0, 0), rect(y0, y1 + 12, za, CI.zT), x1, CI.x - 6, "sr-ss", { owner: "salida", cut: [cil], cap: "none", extra: nerv });
  // el cuerpo, el cono, el techo y el tubo de salida
  turned("ciclon.cono", F, [[zb, CI.rB], [z0 - 40, CI.R + 6]], "sr-ss", { owner: "ciclon", extra: Ln([3300, 4900].map((z) => { const r = CI.rB + ((CI.R - CI.rB) * (z - zb)) / CI.hk + 13; return path3(Array.from({ length: 41 }, (_, i) => { const t = (SR.AZ - 90) * D2R + (PI * i) / 40; return [CI.x + r * Math.cos(t), r * Math.sin(t), z]; })); }).join(""), { tone: "faint" }) });
  turned("ciclon.cuerpo", F, [[z0, CI.R + 12], [CI.zT, CI.R + 12]], "sr-ss", { owner: "ciclon" });
  disc("ciclon.techo", F, CI.zT, CI.zT + 35, CI.R + 50, "sr-ss", { owner: "ciclon" });
  const zo = CI.zT + 35, za2 = 11080;
  turned("ciclon.tubo", F, [[zo, CI.De], [zo + 380, CI.De], [zo + 720, GD.r]], "sr-ss", { owner: "ciclon" });
  const Ls = codo3([[CI.x, 0, zo + 720], [CI.x, 0, za2], [VE.x, 0, za2], [VE.x, 0, VE.z], [VE.x, VE.y - VE.w / 2 - 260, VE.z]], 950), zAb = z0 - 120;
  let sAb = 0; for (let i = 1; i < Ls.length; i++) { const p = Ls[i - 1], q2 = Ls[i], l = len(sub(q2, p)); if (Math.abs(q2[0] - VE.x) < 1 && p[2] >= zAb && q2[2] <= zAb) { sAb += (l * (p[2] - zAb)) / (p[2] - q2[2]); break; } sAb += l; }
  B.ductoLinea("succion", Ls, GD.r, "sr-ss", { owner: "succion", juntas: [40, sAb - 3000, sAb, -500], touch: ["stand.succion", "succion.brazo"] });
  box("succion.brazo", [CI.x + 1130, -60, zAb - 70], [VE.x - GD.r - 98, 60, zAb + 70], "sr-paint", { owner: "cic.marco" });
  box("stand.succion", [VE.x - 330, 2700, 0], [VE.x + 330, 2900, VE.z - GD.r], "sr-conc", { ground: true });
  ANCH.CICLON = [CI.x + CI.R * HV[0], CI.R * HV[1], z0 + 1550]; ANCH.CONO = [CI.x + 640 * HV[0], 640 * HV[1], 4300];
  // el soporte: el aro del ciclón sobre un marco de cuatro columnas
  const c = 1060, zm = z0 - 40;
  turned("ciclon.aro", F, [[zm, CI.R + 180], [zm + 40, CI.R + 180]], "sr-paint", { owner: "ciclon" });
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) box(`stand.cic${sx > 0 ? 1 : 0}${sy > 0 ? "f" : "b"}`, [CI.x + sx * c - 70, sy * c - 70, 0], [CI.x + sx * c + 70, sy * c + 70, zm - 160], "sr-paint", { ground: true });
  for (const [z, nm] of [[zm - 160, "a"], [3000, "m"]]) {
    const h = nm === "a" ? 160 : 120, e = nm === "a" ? c + 70 : c - 70;
    for (const sy of [-1, 1]) box(`cic.vx${nm}${sy > 0 ? "f" : "b"}`, [CI.x - e, sy * c - 60, z], [CI.x + e, sy * c + 60, z + h], "sr-paint", { owner: "cic.marco" });
    for (const sx of [-1, 1]) box(`cic.vy${nm}${sx > 0 ? 1 : 0}`, [CI.x + sx * c - 60, -c + 70, z], [CI.x + sx * c + 60, c - 70, z + h], "sr-paint", { owner: "cic.marco" });
  }
  // la válvula rotatoria, que echa los finos al transportador
  const own = "valvula";
  disc("valv.fl", F, zb - 60, zb, 430, "sr-cast", { owner: own });
  disc("valv.cuerpo", FYL(CI.x, 1400), -300, 300, 285, "sr-cast", { owner: own });
  disc("valv.tapa", FYL(CI.x, 1400), 300, 350, 330, "sr-cast", { owner: own, extra: Dots(G.dotsOf(FYL(CI.x, 1400), 351, 285, 10, P, { all: true }), { size: 0.45 }) });
  disc("valv.motor", FYL(CI.x, 1400), 350, 640, 130, "sr-motor", { owner: own });
  ANCH.VALVULA = [CI.x, 350, 1500];
}

/* ---------- 7 · el ventilador, la te con sus dos mariposas y el ducto de recirculación ---------- */
function ventilador() {
  const own = "ventilador", y0 = VE.y - VE.w / 2, y1 = VE.y + VE.w / 2, cx = VE.x, cz = VE.z, D2 = (g) => g * D2R;
  box("stand.vent", [cx - 1150, y0 - 150, 0], [cx + 1150, y1 + 1650, 180], "sr-conc", { ground: true, r: 20 });
  // la voluta: crece en el sentido del giro hasta la boca, abajo, hacia −x
  const vol = [], a0 = -135, a1 = 90 + 360 - 180; // de la lengüeta (−135°) por la izquierda, arriba y la derecha hasta abajo (−90°)
  for (let i = 0; i <= 60; i++) { const a = D2(-135 - (315 * i) / 60), r = VE.r0 + ((VE.r1 - VE.r0) * i) / 60; vol.push([cz + r * Math.sin(a), cx + r * Math.cos(a)]); }
  const xb = cx - 1300, zb0 = cz - VE.r1, zb1 = zb0 + 860;
  const poly = [...vol, [zb0, xb], [zb1, xb], [zb1, vol[0][1] - 60]];
  const Fy = FYL(0, 0), Fe = FYL(cx, cz);
  fp("voluta", Fy, poly, y0, y1, "sr-paint", { owner: own, extra: Ln(path3(circ(560, 64).map(([u, v]) => [cx + v, y1 + 1, cz + u]), true), { tone: "faint" }) + Dots(Array.from({ length: 16 }, (_, i) => { const t = (i * TAU) / 16; return at([cx + 620 * Math.cos(t), y1 + 2, cz + 620 * Math.sin(t)]); }), { size: 0.45 }) });
  // las patas de la voluta, la boca de entrada y el eje con su motor
  for (const sx of [-1, 1]) box(`voluta.pie${sx > 0 ? 1 : 0}`, [cx + sx * 620 - 90, y0 + 40, 180], [cx + sx * 620 + 90, y1 - 40, cz - (sx > 0 ? 780 : 1000)], "sr-paint", { owner: own });
  disc("vent.boca", Fe, y0 - 260, y0, 640, "sr-paint", { owner: own });
  disc("vent.eje", Fe, y1, y1 + 330, 75, "sr-ss", { owner: "vent.motor" });
  box("vent.ped", [cx - 330, y1 + 250, 180], [cx + 330, y1 + 1500, cz - 330], "sr-paint", { owner: "vent.motor" });
  let fins = ""; for (let q = 0; q < 32; q++) { const a = (q / 32) * TAU, n3 = [Math.cos(a), 0, Math.sin(a)]; if (dot(n3, V3) > 0.12) fins += path3([[cx + 321 * n3[0], y1 + 420, cz + 321 * n3[2]], [cx + 321 * n3[0], y1 + 1200, cz + 321 * n3[2]]]); }
  disc("vent.motor", Fe, y1 + 330, y1 + 1300, 320, "sr-motor", { owner: "vent.motor", extra: Ln(fins, { tone: "faint" }) + Ln(path3(circ(210, 40).map(([u, v]) => [cx + v, y1 + 1301, cz + u]), true), { tone: "faint" }) });
  ANCH.VENTILADOR = [cx + 200, y1, cz + 700];
  // la transición, la te y las dos ramas con su mariposa
  const zr = RE.z, rm = 500, xt = xb - 330, xT = xt - 700, q = (x, a, b, c, d) => [[x, a, c], [x, b, c], [x, b, d], [x, a, d]];
  const r0 = q(xb, y0, y1, zb0, zb1), r1 = q(xt, VE.y - 460, VE.y + 460, zr - 460, zr + 460);
  caras("vent.trans", [r0, r1, ...[0, 1, 2, 3].map((i) => [r0[i], r0[(i + 1) % 4], r1[(i + 1) % 4], r1[i]])], "sr-paint", [A.box([xt, VE.y - 455, zr - 440], [xb, VE.y + 455, zr + 440], { name: "vent.trans", owner: own })]);
  const Fx = FXL(VE.y, zr), xr = xT - 700;
  disc("te.br", Fx, xt - 60, xt, rm + 90, "sr-paint", { owner: "te" });
  disc("te", Fx, xr, xt - 60, rm, "sr-paint", { owner: "te" });
  turned("te.red", Fx, [[xr - 260, RE.r], [xr, rm]], "sr-paint", { owner: "te" });
  const mari = (nm, F, s0, sg, dueno) => { // una mariposa: el cuerpo entre bridas, el cuello y el actuador encima
    const a = sg > 0 ? s0 : s0 - 200;
    disc(nm, F, a, a + 200, RE.r + 85, "sr-cast", { owner: dueno });
    const c = add(F.o, mul(F.a, a + 100));
    disc(nm + ".cuello", FZ(c[0], c[1]), c[2] + RE.r + 75, c[2] + RE.r + 200, 55, "sr-cast", { owner: dueno });
    box(nm + ".act", [c[0] - 170, c[1] - 120, c[2] + RE.r + 200], [c[0] + 170, c[1] + 120, c[2] + RE.r + 430], "sr-yel", { owner: dueno, r: 30, steps: 3 });
    return add(c, [0, 0, RE.r + 430]);
  };
  // la rama a E-501, hacia el lector, cortada
  const Fb = FYL(xT, zr), ys = VE.y, yE = 8500;
  const surf = (t) => { const x = RE.r * Math.sin(t); return Math.sqrt(rm * rm - (RE.r * Math.cos(t)) ** 2); };
  const bodyR = S(G.saddleOf({ o: [xT, ys, zr], a: YD, u: ZD, v: XD }, RE.r, (t) => Math.sqrt(rm * rm - (RE.r * Math.cos(t)) ** 2), 720, P), { tone: "mid" });
  const shb = record(A.disc({ o: [xT, ys, zr], a: YD, u: ZD, v: XD }, 300, 720, RE.r, { name: "rama", owner: "te", cut: [A.disc(Fx, xr, xt, rm)] }));
  put("rama", [xT, ys + 620, zr], `<g class="sr-paint">${bodyR}</g>`, [shb]);
  ANCH.MARIPOSA = mari("mar.e", FYL(xT, zr), ys + 720, 1, "rama.e");
  disc("rama.e", FYL(xT, zr), ys + 920, yE, RE.r, "sr-paint", { owner: "rama.e", extra: `<path class="sr-boca" d="${pth1(circ(RE.r - 30, 48).map(([u, v]) => pr([xT + v, yE + 1, zr + u])))}"/>` });
  box("stand.rama", [xT - 330, yE - 420, 0], [xT + 330, yE - 260, zr - RE.r], "sr-conc", { ground: true });
  ANCH.E501 = [xT, yE, zr]; ANCH.RAMA = [xT - 330, yE, zr + 230];
  // la rama que vuelve a H-501: la mariposa, el ducto por el piso y su codo hacia la cámara
  ANCH.MARIPOSA2 = mari("mar.r", Fx, xr - 260, -1, "te");
  const x0 = xr - 460, dir = unit([0, HO.y - RE.y, HO.z - zr]), Lr = Math.hypot(HO.y - RE.y, HO.z - zr), fin = add([RE.xin, RE.y, zr], mul(dir, Lr - HO.ro - 60));
  const line = codo3([[x0, RE.y, zr], [RE.xin, RE.y, zr], fin], RE.bend);
  B.ductoLinea("rec", line, RE.r, "sr-paint", { owner: "rec", juntas: [3300, 7300, 11300, 15300], touch: ["stand.rec*"] });
  disc("rec.cuello", frameUp(fin, dir), 0, 60, RE.r + 110, "sr-paint", { owner: "horno" });
  [13600, 9900, 6000, 1900].forEach((x, i) => box(`stand.rec${i}`, [x - 110, RE.y - 420, 0], [x + 110, RE.y + 420, zr - RE.r], "sr-conc", { ground: true }));
  ANCH.REC = [9700, RE.y + RE.r * 0.9, zr - RE.r * 0.3];
}

/* ---------- 8 · las flechas ---------- */
function flechas() {
  const zh = zEje(-1000);
  flecha("fl.llama", [[HO.xw1 - 500, HO.y + 20, HO.z], [HO.xw + 900, HO.y + 20, HO.z]], "sr-fl");
  {
    const D = SR.ducto, zh2 = zEje(CA.x0), g = (y) => [D.xc, y, HO.z + ((zh2 - HO.z) * (HO.y - y)) / HO.y], up = mul(unit([0.2, 0.75, 0.75]), D.r + 40);
    flecha("fl.duc", [add(g(2650), up), add(g(1250), up)], "sr-fl", { r: 30 });
  }
  // el gas que entra al tambor por el eje, sobre la cáscara
  flecha("fl.entra", [dp(420, 60, 560), dp(1560, 60, 560)], "sr-fl");
  // el gas dentro del tambor, a lo largo
  flecha("fl.gas1", [dp(5950, 60, 330), dp(8050, 60, 330)], "sr-fl");
  flecha("fl.gas2", [dp(9200, 60, 330), dp(11100, 60, 330)], "sr-fl");
  // el giro, sobre la carcasa: por delante baja
  const g = Array.from({ length: 9 }, (_, i) => dr(4650, R + 30, 1.5 - (1.9 * i) / 8));
  flecha("fl.giro", g, "sr-fg");
  // los ductos, sobre su cara
  const sobre = (nm, a, b, off, cls) => flecha(nm, [add(a, off), add(b, off)], cls, { r: 100 });
  const n2 = [HV[0] * 0.55, HV[1] * 0.55, 0.62], esc = (r) => mul(unit(n2), r + 115);
  sobre("fl.rec", [12600, RE.y, RE.z], [11000, RE.y, RE.z], esc(RE.r), "sr-ff");
  sobre("fl.rec2", [4500, RE.y, RE.z], [2900, RE.y, RE.z], esc(RE.r), "sr-ff");
  flecha("fl.e501", [[ANCH.E501[0], 8650, RE.z], [ANCH.E501[0], 9650, RE.z]], "sr-ff");
  sobre("fl.succion", [VE.x, 0, 8700], [VE.x, 0, 7100], mul(HV, SR.gasd.r + 115), "sr-ff");
  sobre("fl.cic", [SR.gasd.x, SR.gasd.y, 6300], [SR.gasd.x, SR.gasd.y, 7300], mul(HV, SR.gasd.r + 115), "sr-ff");
}

/* ---------- 9 · la persona de referencia ---------- */
function persona() {
  const PS = SR.persona, per = PER({ P, pie: [PS.x, PS.y, 0], rumbo: PS.rumbo, mm: 1, adelante: "izq" });
  per.shapes.forEach(record);
  put("persona", per.ref, per.svg, per.shapes);
  ANCH.PERSONA = per.anclas.PECHO; ANCH.PERSONA_CABEZA = [PS.x, PS.y, 1760];
}

/* ====================================================================
   EL DETALLE: la sección del tambor vista desde la descarga
   ==================================================================== */
// las partes de un levantador, en el orden en que se ven: el alma y la cáscara, a cada lado del plano del alma; el labio y
// la cáscara, del plano del labio
function apila(nom, partes, sec, f, lip) {
  const V2 = [dot(V3, YD), dot(V3, FD.v)], frente = (n) => V2[0] * n[0] + V2[1] * n[1] > 0;
  const ld = [Math.sin(f), -Math.cos(f)], ef = [Math.cos(f), Math.sin(f)], bL = lip * D2R, nL = [ld[0] * Math.cos(bL) + ef[0] * Math.sin(bL), ld[1] * Math.cos(bL) + ef[1] * Math.sin(bL)];
  const cL = lip ? [(sec[1][0] + sec[2][0]) / 2 - sec[1][0], (sec[1][1] + sec[2][1]) / 2 - sec[1][1]] : [0, 0], mt = lip ? [-(sec[4][1] - sec[1][1]), sec[4][0] - sec[1][0]] : [0, 0], sm = mt[0] * cL[0] + mt[1] * cL[1] < 0 ? [-mt[0], -mt[1]] : mt;
  const antes = { "alma lleva": frente(ld), "lleva alma": !frente(ld), "lleva labio": !frente(nL), "labio lleva": frente(nL), "alma labio": frente(sm), "labio alma": !frente(sm) };
  const orden = [];
  while (partes.length) { let j = partes.findIndex((x) => partes.every((y) => x === y || antes[`${x[0]} ${y[0]}`])); if (j < 0) { console.warn("levantador en ciclo", nom); j = 0; } orden.push(partes.splice(j, 1)[0][1]); }
  return orden.join("");
}
async function detalle() {
  const L = -620, lip = 90, psi = SR.psi.seca, cl = "sr-se", rnd = GEO.azar(91), { d: dc, n: nc } = GEO.CARGA;
  FD.o = [0, 0, 0]; FD.a = XD; FD.v = ZD;
  const PH = Math.atan2(dot(V3, ZD), dot(V3, YD)), T1 = PH + PI / 2;
  // el fondo claro: el tambor sigue
  put("d.fondo", [L, 0, 0], `<path class="sr-fondo" d="${pth1(arcD(Ri, L, 0, TAU).slice(0, -1).map(pr))}"/>`, [A.disc(FD, L - 4, L, Ri)]);
  // la pared por dentro
  record(A.body(FD, [[L, Ri], [L, R], [0, R], [0, Ri]], { name: "d.pared", owner: "tambor", ground: true }));
  put("d.pared", dr(L / 2, Ri, T1 + PI / 2), toned((o) => surface(surfD(Ri, L, 0), dN(-1), T1, T1 + PI, 100, o), "sr-in") + Ln(path3(arcD(Ri, L, T1, T1 + PI, 80)), { tone: "faint" }), [A.prism(FD, sector(Ri, R, T1, T1 + PI, 48), L, -1)]);
  // la carcasa por fuera, de arriba, y su cara cortada
  put("d.fuera", dr(L / 2, R, PH), toned((o) => surface(surfD(R, L, 0), dN(1), PH - PI / 2, T1, 100, o), "sr-ss") + Ln(path3([dr(L, R, T1), dr(0, R, T1)]) + path3([dr(L, R, PH - PI / 2), dr(0, R, PH - PI / 2)]) + path3(arcD(R, L, PH - PI / 2, T1)), { tone: "mid" }), [A.prism(FD, sector(Ri, R, PH - PI / 2, T1, 48), L, -1)]);
  put("d.cara", dr(0, R, PH), cutFace(arcD(R, 0, 0, TAU, 120).slice(0, -1), "sr-cut", [arcD(Ri, 0, 0, TAU, 120).slice(0, -1).reverse()]), [A.body(FD, [[-1, Ri], [-1, R], [0, R], [0, Ri]])]);
  const Fs = Array.from({ length: 24 }, (_, i) => -PI / 2 + (0.25 + i) * SR.lev.paso), debajo = [];
  Fs.forEach((f, i) => {
    const sec = GEO.levantador(f, lip), fuera = GEO.clip(sec, nc, dc), partes = [], shapes = [];
    if (fuera.length > 2 && Math.max(...fuera.map(([u, v]) => dc - nc[0] * u - nc[1] * v)) > 60) {
      debajo.push(fuera);
      for (const [id, poly, inglete] of [["alma", [sec[0], sec[1], sec[4], sec[5]], 1], ["labio", [sec[1], sec[2], sec[3], sec[4]], 3]]) {
        const pol = GEO.clip(poly, nc, dc); if (pol.length < 3 || GEO.area(pol) < 200) continue;
        const sh = A.prism(FD, pol, L + 4, 0, { name: `d.lev${i}.${id}`, owner: "tambor", ground: true });
        record(sh); shapes.push(sh);
        partes.push([id, X.prismSvg(C, pol, L + 4, 0, { F: FD, tone: "mid", cls: "sr-lev2", cap: "auto", crease: "faint", skip: pol.length === poly.length ? new Set([inglete]) : null })]);
      }
    }
    const ll = GEO.lleva(f, lip, psi), pol = ll && GEO.clip(ll, nc, dc);
    // del lado que baja solo tienen cáscara los que quedan debajo de la cortina
    if (pol && pol.length > 2 && GEO.area(pol) > 3000 && !(f > -PI / 2 && Math.sin(f) < Math.sin(62 * D2R) && Math.cos(f) > Math.cos(58 * D2R))) {
      const pts = [], us = pol.map((q) => q[0]), vs = pol.map((q) => q[1]);
      for (let j = 0, m = 0; j < 400 && m < GEO.area(pol) / 5200; j++) { const u = Math.min(...us) + rnd() * (Math.max(...us) - Math.min(...us)), v = Math.min(...vs) + rnd() * (Math.max(...vs) - Math.min(...vs)); if (dentro(pol, u, v, 26)) { pts.push([-1, u, v]); m++; } }
      shapes.push(A.prism(FD, pol, L + 8, -2));
      partes.push(["lleva", X.prismSvg(C, pol, L + 8, -2, { F: FD, tone: "mid", cls: cl, cap: "auto", crease: "faint" }) + trozos(pts, cl + "-t", rnd, 0.8)]);
    }
    if (partes.length) put(`d.lev${i}`, dr(-40, Ri - 160, f), apila(`d.lev${i}`, partes, sec, f, lip), shapes);
  });
  // la cortina: lo que suelta cada levantador, hasta la carga o el levantador de abajo
  Fs.forEach((f, i) => {
    if (f > PI) return;     // los que apenas salen de la carga
    const [y0, zt] = GEO.borde(f, lip), tope = Math.max(-1e9, ...debajo.flatMap((g) => GEO.clip(GEO.clip(g, [-1, 0], -y0), [1, 0], y0 + 74).map((p) => p[1])).filter((z) => z < zt - 150));
    const lista = GEO.cae(f, lip, psi, rnd, 0.0058).slice(0, 30).filter(([, z]) => z > tope + 40);
    if (!lista.length) return;
    const zs = lista.map((p) => p[1]), c3 = lista.map(([y, z]) => [-300 + 280 * rnd(), y, z]);
    const est = lista.map(([, , c], j) => (c > 200 && j % 2 === 0 ? pthO([pr(add(c3[j], [0, 0, 70 + Math.min(c - 90, 6 * Math.sqrt(c))])), pr(c3[j])]) : "")).join("");
    put(`d.cae${i}`, [-100, y0, 0], `<path class="${cl}-e" d="${est}"/>` + trozos(c3, cl + "-t", rnd), [A.prism(FD, rect(y0 + 2, y0 + 74, Math.min(...zs), Math.max(...zs)), -300, -20)]);
  });
  // la carga
  const pol = GEO.carga(Ri - 3), pts = []; for (let j = 0; pts.length < 95 && j < 4000; j++) { const u = -Ri + rnd() * Ri * 1.4, v = -Ri + rnd() * Ri; if (dentro(pol, u, v, 24)) pts.push([1, u, v]); }
  fp("d.carga", FD, pol, L + 6, -2, cl, { owner: "cascara", rec: false, extra: trozos(pts, cl + "-t", rnd, 0.9) });
  // el giro, por fuera, y el camino de un trozo: sube con el levantador y cae por el centro
  flecha("d.giro", Array.from({ length: 13 }, (_, i) => dr(10, R + 150, PI + 0.27 - (0.82 * i) / 12)), "sr-fg", { r: 20, w: 7, h: 13 });
  const sube = Array.from({ length: 12 }, (_, i) => dr(20, 1000, 1.2 * PI - (0.62 * PI * i) / 11)), u0 = sube[sube.length - 1];
  flecha("d.trozo", [...sube, [20, u0[1] + 160, u0[2] - 160], [20, u0[1] + 230, u0[2] - 620], [20, u0[1] + 240, -820]], "sr-fs", { r: 20, w: 7, h: 13 });
  const codoDet = Ri - SR.lev.h / 2;
  ANCH.D_LEV = dr(0, codoDet, PI - 0.68); ANCH.D_CORTINA = [0, -395, 330]; ANCH.D_CARGA = [0, -1000, -960]; ANCH.D_CENTRO = [0, 0, 0]; ANCH.D_BORDE = dr(0, R, PI / 2);
}
function dentro(poly, x, y, m) {
  const en = (px, py) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, yi] = poly[i], [xj, yj] = poly[j]; if ((yi > py) !== (yj > py) && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi) c = !c; } return c; };
  return en(x, y) && en(x + m, y) && en(x - m, y) && en(x, y + m) && en(x, y - m);
}


/* ====================================================================
   el orden y la salida
   ==================================================================== */
// el plano de donde sale la sección del detalle: la mitad del aro que mira al lector, por fuera del cuerpo
function seccion() {
  const f0 = Math.atan2(dot(V3, ZD), dot(V3, YD));
  return Array.from({ length: 33 }, (_, i) => dr(10650, R + 60, f0 - PI / 2 + (PI * i) / 32));
}
function salida() {
  const STEP = Number(process.env.SR_STEP || (FAST ? 1.5 : 0.35));
  if (process.env.SR_ITEM) {
    for (const nm of process.env.SR_ITEM.split(",")) for (const me of R_.items.filter((it) => it.name === nm)) for (const it of R_.items) {
      if (it === me) continue;
      for (const pp of A.overlapsOf([me, it], PA, { step: 0.5 }).pairs) console.log(nm, "|", it.name, "  ", pp.front.map((f) => f.area.toFixed(1)).join(" / "));
    }
    process.exit(0);
  }
  const t0 = Date.now();
  A.settle(R_, PA, { step: STEP });
  console.log("orden:", ((Date.now() - t0) / 1000).toFixed(1), "s");
  if (process.env.SR_PAIRS) {
    const names = process.env.SR_PAIRS.split(","), its = R_.settled.items;
    for (const pp of R_.settled.overlaps.pairs) { const a = its[pp.a].name, b = its[pp.b].name; if (names.includes(a) || names.includes(b)) console.log(a, "|", b, JSON.stringify(pp.front.map((f) => f && { area: f.area && +f.area.toFixed(2), at: f.at && f.at.map((v) => +v.toFixed(1)) }))); }
  }
  R_.items.sort((a, b) => a.key - b.key);
  const W = DET ? 400 : 1000, H = DET ? 400 : 680;
  const groups = R_.items.map((item) => `<g class="it" data-name="${item.name}">${item.svg}</g>`);
  const svg = compact(k.figureSvg({ width: W, height: H, label: "Secador rotatorio de cascada", body: [`<style>${CSS}</style><g class="sr-items">${groups.join("")}</g>`] }));
  const OUT = join(HERE, "out"), nm = DET ? "detalle" : "fig";
  mkdirSync(OUT, { recursive: true });
  writeFileSync(join(OUT, nm + ".svg"), svg);
  writeFileSync(join(OUT, "fig.css"), k.ISO_CSS);
  writeFileSync(join(DET ? OUT : HERE, DET ? "preview-detalle.html" : "preview.html"), k.pageHtml({ title: "Secador rotatorio", theme: "light", width: 1600, body: `<div class="iso-stage">${svg}</div>`, script: "" }));
  const proj = Object.fromEntries(Object.entries(ANCH).map(([n, p]) => [n, pr(p).map((v) => +v.toFixed(1))]));
  writeFileSync(join(OUT, nm + "_data.json"), JSON.stringify({ P, W, H, ANCLAS: ANCH, PUNTOS: proj, ...(DET ? {} : { SECCION: seccion() }) }));
  console.log("piezas", R_.items.length, "escala", B.KS.toFixed(4), "svg", Math.round(svg.length / 1024), "KB");
  if (!FAST) A.auditOrExit(R_, PA, {});
}
