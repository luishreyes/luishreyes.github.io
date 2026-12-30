import Modelo from './modelo.js';
const salida = { Modelo };
/* El flujo que se dibuja en el tanque: la circulación media (una función de corriente), el giro, la dispersión turbulenta y
   el trazador. Es del explorador, no del libro, y está copiado sin cambios del explorador anterior. No toca la página. */
salida.Flujo = (function () {
var M = salida.Modelo, clamp = M.clamp, ramp = M.ramp;
/* ====================================================================
   Campo de flujo del tanque (axisimétrico) y transporte del trazador
   · Circulación media: función de corriente de Stokes ψ(r, z) que se
     obtiene resolviendo E²ψ = −r·ω con fuentes de vorticidad que
     representan la descarga de cada impulsor, ψ = 0 en eje, pared,
     fondo y superficie. Se escala para que el caudal total de
     circulación sea el de McCabe (q_T).
   · Giro tangencial: modelo analítico (con bafles débil; sin bafles,
     vórtice de Rankine con el mismo κ que la superficie).
   · Dispersión turbulenta: difusividad proporcional a N·D², mayor cerca
     del impulsor; nula en laminar salvo el pliegue que hacen ancla y
     cinta al barrer la pared.
   · Trazador: volúmenes finitos conservativos con los mismos ψ
     (MUSCL con limitador MC para no inventar difusión numérica).
   ==================================================================== */
var CT_TURB = { radial: 0.065, axial: 0.013 }, TB_BULK = 1, TB_NEAR = 1, FOLD = { cinta: 0.0003, ancla: 0.00035 }; // difusividad turbulenta: constante y reparto seno/impulsor (calibrados con Grenville)

// el número de flujo cae en transición y en laminar; la difusividad turbulenta cae como (Re/6400)^1,5 (calibrada con la rama de transición de Grenville)
function qLam(logRe) { return clamp((logRe - 1) / 3, 0.05, 1); }
function dtLam(Re) { return Math.pow(Math.min(1, Re / 6400), 1.5); }
function buildFlow(R, prev) {
  var g = R.geo, imp = R.imp, T = g.T, Rr = T / 2, NR = 30, dr = Rr / NR, NZ = Math.max(24, Math.round(g.H / dr)), dz = g.H / NZ;
  var a = g.D / 2 / T, c = g.C / T, HT = g.H / T, logRe = Math.log10(Math.max(R.Re, 1e-3));
  var conf = imp.close ? 1e9 : 0.05 + 0.6 * ramp(logRe, 0.3, 3.2); // confinamiento laminar alrededor del impulsor
  var nodes = (NR + 1) * (NZ + 1), psi = new Float64Array(nodes), src = new Float64Array(nodes);
  var id = function (i, j) { return j * (NR + 1) + i; };
  var gs = function (d, s) { return Math.exp(-(d * d) / (s * s)); };
  for (var j = 0; j <= NZ; j++) for (var i = 0; i <= NR; i++) {
    var x = i * dr / T, y = j * dz / T, w = 0;
    if (imp.kind === 'radial') {
      var win = ramp(x, a - 0.02, a + 0.03) * (1 - gs(0.5 - x, 0.05));
      w = (gs(y - (c + 0.04), 0.035) - gs(y - (c - 0.04), 0.035)) * win;
    } else if (imp.kind === 'axial') {
      var an = imp.ang * Math.PI / 180, best = 9;
      for (var t = 0; t < 1.2; t += 0.02) { var px = a * 0.85 + t * Math.cos(an), py = c - 0.02 - t * Math.sin(an); if (py < 0.035 || px > 0.47) break; var d = Math.hypot(x - px, y - py); if (d < best) best = d; }
      w = gs(best, 0.035);
      // retorno por la pared: refuerza el lazo único
      w += 0.25 * gs(x - 0.44, 0.04) * ramp(y, 0.1, 0.25) * (1 - ramp(y, HT - 0.2, HT - 0.05));
    } else if (imp.kind === 'ribbon') {
      w = gs(x - 0.36, 0.045) * ramp(y, 0.04, 0.12) * (1 - ramp(y, HT - 0.12, HT - 0.04));
    } else { // ancla: lazos secundarios débiles en las esquinas
      w = 0.6 * gs(Math.hypot(x - 0.42, y - 0.12), 0.07) - 0.6 * gs(Math.hypot(x - 0.42, y - (HT - 0.2)), 0.08);
    }
    if (!imp.close) { var dImp = Math.hypot(Math.max(0, x - a), y - c); w *= Math.exp(-dImp / conf); }
    src[id(i, j)] = w;
  }
  // SOR sobre E²ψ = −r·w (ψ = 0 en el contorno); arranca del campo anterior si la malla y el impulsor no cambiaron
  var warm = prev && prev.NR === NR && prev.NZ === NZ && prev.kind === imp.id;
  if (warm) psi.set(prev.raw);
  var aN = 1 / (dz * dz), om = 1.85;
  for (var it = 0; it < (warm ? 600 : 900); it++) {
    var dmax = 0;
    for (j = 1; j < NZ; j++) for (i = 1; i < NR; i++) {
      var r = i * dr, aE = 1 / (dr * dr) - 1 / (2 * r * dr), aW = 1 / (dr * dr) + 1 / (2 * r * dr), aP = 2 / (dr * dr) + 2 * aN, k = id(i, j);
      var nv = (aE * psi[k + 1] + aW * psi[k - 1] + aN * (psi[k + NR + 1] + psi[k - NR - 1]) + r * src[k]) / aP;
      var dv = nv - psi[k]; psi[k] += om * dv; if (Math.abs(dv) > dmax) dmax = Math.abs(dv);
    }
    if (it > (warm ? 10 : 60) && dmax < 1e-9 * (1 + Math.abs(psi[id(NR >> 1, NZ >> 1)]))) break;
  }
  // sentido físico: radial sale por el plano del impulsor; axial baja bajo el impulsor; cinta sube por la periferia
  var ic = Math.min(NR - 1, Math.round((a + 0.08) * T / dr)), jc = Math.round(c * T / dz), sgn = 1;
  if (imp.kind === 'radial') { var ur = -(psi[id(ic, jc + 1)] - psi[id(ic, jc - 1)]) / (2 * dz) / (ic * dr); sgn = ur > 0 ? 1 : -1; }
  else if (imp.kind === 'axial') { var ia = Math.max(1, Math.round(a * 0.6 * T / dr)), ja = Math.max(1, Math.round((c - 0.08) * T / dz)), uz = (psi[id(ia + 1, ja)] - psi[id(ia - 1, ja)]) / (2 * dr) / (ia * dr); sgn = uz < 0 ? 1 : -1; }
  else if (imp.kind === 'ribbon') { var ib = Math.round(0.44 * T / dr), jb = NZ >> 1, uz2 = (psi[id(ib + 1, jb)] - psi[id(ib - 1, jb)]) / (2 * dr) / (ib * dr); sgn = uz2 > 0 ? 1 : -1; }
  // escala: caudal total de circulación
  var pmax = 0, pmin = 0; for (k = 0; k < nodes; k++) { if (psi[k] > pmax) pmax = psi[k]; if (psi[k] < pmin) pmin = psi[k]; }
  var Nn = R.N, D = g.D, qT;
  if (imp.kind === 'radial') qT = 0.92 * Nn * D * D * D * (T / D);
  else if (imp.kind === 'axial') qT = 1.8 * imp.NQ * Nn * D * D * D;
  else qT = imp.NQ * Nn * D * D * D;
  qT *= (imp.close ? 1 : qLam(logRe)) * (R.baff || imp.close ? 1 : 0.35) * (R.gas && R.gas.ratio ? R.gas.ratio : 1);
  var raw = new Float64Array(psi);
  var tot = 2 * Math.PI * (imp.kind === 'radial' ? (pmax - pmin) : Math.max(pmax, -pmin));
  var scale = tot > 0 ? sgn * qT / tot : 0;
  for (k = 0; k < nodes; k++) psi[k] *= scale;
  // velocidades en los nodos
  var ur2 = new Float64Array(nodes), uz3 = new Float64Array(nodes), Dt = new Float64Array(nodes), Dv = new Float64Array(nodes);
  for (j = 0; j <= NZ; j++) for (i = 0; i <= NR; i++) {
    k = id(i, j); r = i * dr;
    var dpz = j === 0 ? (psi[k + NR + 1] - psi[k]) / dz : (j === NZ ? (psi[k] - psi[k - NR - 1]) / dz : (psi[k + NR + 1] - psi[k - NR - 1]) / (2 * dz));
    if (i === 0) { ur2[k] = 0; uz3[k] = 2 * psi[id(1, j)] / (dr * dr); }
    else { var dpr = i === NR ? (psi[k] - psi[k - 1]) / dr : (psi[k + 1] - psi[k - 1]) / (2 * dr); ur2[k] = -dpz / r; uz3[k] = dpr / r; }
    // difusividad turbulenta
    var x2 = r / T, y2 = j * dz / T, near = 0;
    if (!imp.close) {
      near = Math.exp(-Math.pow(Math.max(0, x2 - a) / 0.07, 2) - Math.pow((y2 - c) / 0.08, 2));
      if (imp.kind === 'radial') near = Math.max(near, 0.6 * Math.exp(-Math.pow((y2 - c) / 0.07, 2)) * ramp(x2, a - 0.02, a + 0.02));
      else near = Math.max(near, 0.5 * Math.exp(-Math.pow(Math.max(0, x2 - a) / 0.06, 2)) * (1 - ramp(y2, c, c + 0.05)));
    }
    // u' ∝ (ε·L)^(1/3) ∝ Np^(1/3)·N·D, de modo que D_t ∝ Np^(1/3)·N·D²
    var turb = (imp.close ? 0.013 : CT_TURB[imp.kind]) * Math.cbrt(R.NpG) * Nn * D * D * (TB_BULK + TB_NEAR * near) * dtLam(R.Re) * (R.baff || imp.close ? 1 : 0.4);
    var fold = imp.close ? FOLD[imp.id] * Nn * T * T * (1 - ramp(logRe, 2, 4)) * (0.4 + 0.6 * Math.min(1, x2 / 0.3)) : 0;
    Dt[k] = turb + fold + 1e-9;
    // para las partículas: la misma turbulencia, pero concentrada donde se disipa (junto al impulsor) y débil en el seno
    Dv[k] = turb / (TB_BULK + TB_NEAR * near) * (0.12 + 2.2 * near) + fold + 1e-9;
  }
  var umx = 1e-9; for (k = 0; k < nodes; k++) { var um = Math.hypot(ur2[k], uz3[k]); if (um > umx) umx = um; }
  return { NR: NR, NZ: NZ, dr: dr, dz: dz, Rr: Rr, H: g.H, psi: psi, raw: raw, kind: imp.id, ur: ur2, uz: uz3, Dt: Dt, Dv: Dv, id: id, qT: qT, a: a, c: c, umax: umx };
}
/* giro tangencial u_θ(r, z) */
function uTheta(R, F, r, z) {
  var g = R.geo, imp = R.imp, w = R.omega, a = g.D / 2, Rr = g.T / 2;
  if (imp.close) { var f = Math.pow(r / Rr, 1.6); return 0.55 * w * Rr * f * (imp.id === 'cinta' ? 0.7 : 1) * (0.3 + 0.7 * (1 - ramp(Math.log10(R.Re), 2, 4))); }
  var zn = Math.exp(-Math.pow((z - g.C) / (0.5 * g.D + 0.15 * g.T), 2));
  if (!R.baff && R.vx.on) { var Om = R.vx.Om, rc = R.vx.rc; return (r < rc ? Om * r : Om * rc * rc / r) * (0.75 + 0.25 * zn); }
  var lam = 1 - ramp(Math.log10(R.Re), 1, 3);
  if (r < a) return w * r * (0.18 + 0.5 * lam) * zn;
  return w * a * (0.18 + 0.5 * lam) * (a / r) * zn * (R.baff ? 0.6 : 1);
}
/* interpolación bilineal en los nodos */
function sampleUV(F, r, z) {
  var fi = clamp(r / F.dr, 0, F.NR - 1e-6), fj = clamp(z / F.dz, 0, F.NZ - 1e-6), i = Math.floor(fi), j = Math.floor(fj), tx = fi - i, ty = fj - j;
  var k00 = F.id(i, j), k10 = k00 + 1, k01 = k00 + F.NR + 1, k11 = k01 + 1;
  var L = function (A) { return (A[k00] * (1 - tx) + A[k10] * tx) * (1 - ty) + (A[k01] * (1 - tx) + A[k11] * tx) * ty; };
  return { ur: L(F.ur), uz: L(F.uz), D: L(F.Dt), Dv: L(F.Dv) };
}

/* ---------- trazador: volúmenes finitos ---------- */
function Tracer(F) {
  this.F = F; var NR = F.NR, NZ = F.NZ, nc = NR * NZ, P2 = 2 * Math.PI, dr = F.dr, dz = F.dz, psi = F.psi;
  this.c = new Float64Array(nc); this.n = new Float64Array(nc); this.vol = new Float64Array(nc);
  for (var j = 0; j < NZ; j++) for (var i = 0; i < NR; i++) this.vol[j * NR + i] = Math.PI * (Math.pow((i + 1) * dr, 2) - Math.pow(i * dr, 2)) * dz;
  this.Vt = 0; for (var k = 0; k < nc; k++) this.Vt += this.vol[k];
  // flujo convectivo y conductancia difusiva en cada cara interior
  this.FR = new Float64Array((NR + 1) * NZ); this.GR = new Float64Array((NR + 1) * NZ);
  this.FZ = new Float64Array(NR * (NZ + 1)); this.GZ = new Float64Array(NR * (NZ + 1));
  for (j = 0; j < NZ; j++) for (i = 1; i < NR; i++) { var q = j * (NR + 1) + i; this.FR[q] = -P2 * (psi[F.id(i, j + 1)] - psi[F.id(i, j)]); var Dk = 0.5 * (F.Dt[F.id(i, j)] + F.Dt[F.id(i, j + 1)]); this.GR[q] = Dk * P2 * i * dr * dz / dr; }
  for (j = 1; j < NZ; j++) for (i = 0; i < NR; i++) { var q2 = j * NR + i; this.FZ[q2] = P2 * (psi[F.id(i + 1, j)] - psi[F.id(i, j)]); var Dz = 0.5 * (F.Dt[F.id(i, j)] + F.Dt[F.id(i + 1, j)]); this.GZ[q2] = Dz * Math.PI * (Math.pow((i + 1) * dr, 2) - Math.pow(i * dr, 2)) / dz; }
  // paso estable celda por celda: Σ|F| + 2ΣG sobre el volumen (las celdas del eje son las más pequeñas)
  var rate = 1e-12;
  for (j = 0; j < NZ; j++) for (i = 0; i < NR; i++) {
    var a1 = i > 0 ? j * (NR + 1) + i : -1, a2 = i < NR - 1 ? j * (NR + 1) + i + 1 : -1, b1 = j > 0 ? j * NR + i : -1, b2 = j < NZ - 1 ? (j + 1) * NR + i : -1, sm = 0;
    if (a1 >= 0) sm += Math.abs(this.FR[a1]) + 2 * this.GR[a1]; if (a2 >= 0) sm += Math.abs(this.FR[a2]) + 2 * this.GR[a2];
    if (b1 >= 0) sm += Math.abs(this.FZ[b1]) + 2 * this.GZ[b1]; if (b2 >= 0) sm += Math.abs(this.FZ[b2]) + 2 * this.GZ[b2];
    var rt = sm / this.vol[j * NR + i]; if (rt > rate) rate = rt;
  }
  this.dtS = 0.45 / rate;
  this.t = 0; this.mass = 0; this.on = false; this.valid = false; this.hist = []; this.lastOut = 0;
  // sondas: cerca de la superficie junto a la pared, fondo al centro, media altura a media distancia
  this.probes = [[NR - 3, NZ - 3], [1, 1], [Math.round(NR * 0.55), Math.round(NZ * 0.55)]];
}
Tracer.prototype.inject = function (where) {
  var F = this.F;
  if (where === 'imp') this.injectAt(F.a * 2 * F.Rr * 0.8, F.c * 2 * F.Rr);
  else this.injectAt(F.Rr * 0.62, F.H - 2.5 * F.dz);
};
function mm(a, b) { if (a * b <= 0) return 0; var m = Math.min(2 * Math.abs(a), 2 * Math.abs(b), 0.5 * Math.abs(a + b)); return a > 0 ? m : -m; } // limitador MC (centrado monotónico)
Tracer.prototype.step = function (dtTot, maxSub) {
  if (!this.on) return 0;
  var F = this.F, NR = F.NR, NZ = F.NZ, c = this.c, n = this.n, vol = this.vol, FR = this.FR, GR = this.GR, FZ = this.FZ, GZ = this.GZ;
  var nsub = Math.ceil(dtTot / this.dtS), lim = maxSub || 4000; if (nsub > lim) { nsub = lim; dtTot = nsub * this.dtS; }
  var dt = dtTot / nsub, i, j, k, q, f, cf, up, fx;
  for (var s = 0; s < nsub; s++) {
    n.set(c);
    for (j = 0; j < NZ; j++) {
      var row = j * NR, fr = j * (NR + 1);
      for (i = 1; i < NR; i++) {
        q = fr + i; f = FR[q]; k = row + i;
        if (f > 0) { up = c[k - 1]; cf = up + 0.5 * mm(up - (i > 1 ? c[k - 2] : up), c[k] - up); }
        else { up = c[k]; cf = up + 0.5 * mm(up - (i < NR - 1 ? c[k + 1] : up), c[k - 1] - up); }
        fx = f * cf - GR[q] * (c[k] - c[k - 1]);
        n[k - 1] -= dt * fx / vol[k - 1]; n[k] += dt * fx / vol[k];
      }
    }
    for (j = 1; j < NZ; j++) {
      var rw = j * NR;
      for (i = 0; i < NR; i++) {
        q = rw + i; f = FZ[q]; k = q;
        if (f > 0) { up = c[k - NR]; cf = up + 0.5 * mm(up - (j > 1 ? c[k - 2 * NR] : up), c[k] - up); }
        else { up = c[k]; cf = up + 0.5 * mm(up - (j < NZ - 1 ? c[k + NR] : up), c[k - NR] - up); }
        fx = f * cf - GZ[q] * (c[k] - c[k - NR]);
        n[k - NR] -= dt * fx / vol[k - NR]; n[k] += dt * fx / vol[k];
      }
    }
    for (k = 0; k < c.length; k++) c[k] = n[k] > 0 ? n[k] : 0;
  }
  this.t += dtTot;
  var out = false, vals = [];
  for (var p = 0; p < this.probes.length; p++) { var pc = this.probes[p], v = c[pc[1] * NR + pc[0]] / this.mean; vals.push(v); if (Math.abs(v - 1) > 0.05) out = true; }
  if (out) this.lastOut = this.t;
  if (!this.hist.length || this.t - this.hist[this.hist.length - 1].t > 0.004 * Math.max(1, this.t)) this.hist.push({ t: this.t, v: vals });
  if (this.hist.length > 900) this.hist = this.hist.filter(function (h, i) { return i % 2 === 0; });
  return dtTot;
};
Tracer.prototype.theta = function () { return this.on && this.t - this.lastOut > Math.max(0.6, 0.25 * this.lastOut) ? this.lastOut : null; };
Tracer.prototype.cov = function () { var m = this.mean, s = 0; for (var k = 0; k < this.c.length; k++) s += this.vol[k] * Math.pow(this.c[k] / m - 1, 2); return Math.sqrt(s / this.Vt); };

/* líneas de corriente: isolíneas de ψ por cuadrados marchantes, encadenadas y orientadas con el flujo */
function streamlines(F, nlev) {
  var NR = F.NR, NZ = F.NZ, psi = F.psi, mx = 0, mn = 0, out = [];
  for (var k = 0; k < psi.length; k++) { if (psi[k] > mx) mx = psi[k]; if (psi[k] < mn) mn = psi[k]; }
  var levels = [];
  [[mx, 1], [mn, -1]].forEach(function (a) { if (Math.abs(a[0]) < 1e-12) return; [0.05, 0.16, 0.33, 0.55, 0.8].forEach(function (f) { levels.push(a[0] * f); }); });
  levels.forEach(function (L) {
    var segs = {}, cnt = 0;
    function key(t, i, j) { return t + i + ',' + j; }
    function pt(t, i, j) { var a, b, ka, kb; if (t === 'h') { ka = F.id(i, j); kb = ka + 1; a = psi[ka]; b = psi[kb]; var f = (L - a) / (b - a); return [(i + f) * F.dr, j * F.dz]; } ka = F.id(i, j); kb = F.id(i, j + 1); a = psi[ka]; b = psi[kb]; var g = (L - a) / (b - a); return [i * F.dr, (j + g) * F.dz]; }
    function add(k1, p1, k2, p2) { (segs[k1] = segs[k1] || []).push([k2, p2, p1]); (segs[k2] = segs[k2] || []).push([k1, p1, p2]); cnt++; }
    for (var j = 0; j < NZ; j++) for (var i = 0; i < NR; i++) {
      var v0 = psi[F.id(i, j)] > L, v1 = psi[F.id(i + 1, j)] > L, v2 = psi[F.id(i + 1, j + 1)] > L, v3 = psi[F.id(i, j + 1)] > L;
      var e = [];
      if (v0 !== v1) e.push(key('h', i, j)); if (v1 !== v2) e.push(key('v', i + 1, j)); if (v3 !== v2) e.push(key('h', i, j + 1)); if (v0 !== v3) e.push(key('v', i, j));
      var ps = e.map(function (kk) { var t = kk[0], ij = kk.slice(1).split(','); return pt(t, +ij[0], +ij[1]); });
      if (e.length === 2) add(e[0], ps[0], e[1], ps[1]);
      else if (e.length === 4) { add(e[0], ps[0], e[1], ps[1]); add(e[2], ps[2], e[3], ps[3]); }
    }
    if (!cnt) return;
    var used = {};
    Object.keys(segs).forEach(function (start) {
      if (used[start]) return;
      var line = [], cur = start, prev = null, guard = 0, first = segs[start][0];
      line.push(first[2]);
      while (cur && !used[cur] && guard++ < 5000) {
        used[cur] = true; var nb = segs[cur], nxt = null;
        for (var q = 0; q < nb.length; q++) if (nb[q][0] !== prev && !used[nb[q][0]]) { nxt = nb[q]; break; }
        if (!nxt) { for (q = 0; q < nb.length; q++) if (nb[q][0] === start && line.length > 2) { line.push(nb[q][1]); } break; }
        line.push(nxt[1]); prev = cur; cur = nxt[0];
      }
      if (line.length < 4) return;
      var m = line[Math.floor(line.length / 2)], m2 = line[Math.floor(line.length / 2) + 1] || line[0], u = sampleUV(F, m[0], m[1]);
      if (u.ur * (m2[0] - m[0]) + u.uz * (m2[1] - m[1]) < 0) line.reverse();
      out.push({ pts: line, lev: Math.abs(L) / Math.max(mx, -mn) });
    });
  });
  return out;
}
Tracer.prototype.injectAt = function (r, z) {
  var F = this.F, ci = clamp(Math.floor(r / F.dr), 0, F.NR - 1), cj = clamp(Math.floor(z / F.dz), 0, F.NZ - 1);
  this.c.fill(0); this.t = 0; this.hist = []; this.lastOut = 0; this.on = true; this.valid = true;
  var m = 0, rad = 2;
  for (var j = Math.max(0, cj - rad); j <= Math.min(F.NZ - 1, cj + rad); j++) for (var i = Math.max(0, ci - rad); i <= Math.min(F.NR - 1, ci + rad); i++) { var k = j * F.NR + i; this.c[k] = 1; m += this.vol[k]; }
  this.mass = m; this.mean = m / this.Vt;
};
return { buildFlow: buildFlow, uTheta: uTheta, sampleUV: sampleUV, Tracer: Tracer, streamlines: streamlines };
})();
export default salida.Flujo;
