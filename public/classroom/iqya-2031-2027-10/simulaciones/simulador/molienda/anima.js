import Modelo from './modelo.js';
const salida = { Modelo };
/* Las simulaciones de partículas del explorador de siempre. Corren con el reloj del armazón: la página no tiene un
   requestAnimationFrame propio. */
var fmtN = salida.Modelo.fmtN, fmtSize = salida.Modelo.fmtSize;
/* ====================================================================
   Animaciones con física de partículas (canvas 2D)
   - Molino de bolas: elementos discretos (DEM) con resortes, amortiguación
     y fricción de Coulomb; el tambor y sus levantadores giran a la
     fracción φ de la velocidad crítica ωc = √(g/(R − r)). Como el régimen
     depende solo de ω²R/g, la animación es dinámicamente semejante al
     molino real aunque su escala sea otra.
   - Mandíbulas, rodillos y martillos: partículas que caen, chocan con las
     piezas móviles y se fracturan en fragmentos cuando se comprimen entre
     dos superficies o reciben un impacto suficiente.
   - Discos: trayectoria en espiral desde el ojo hasta la periferia.
   Los tamaños son ilustrativos (escala logarítmica entre F₈₀ y P₈₀).
   ==================================================================== */
function MillAnim(canvas) {
  this.cv = canvas; this.ctx = canvas.getContext('2d');
  this.P = []; this.fx = []; this.t = 0; this.kind = null; this.running = true; this.speed = 1;
  this.stats = { broken: 0, out: 0, impacts: 0 };
  this.prm = {};
}
MillAnim.prototype.resize = function () {
  // con la máquina en isométrico a la vista, la simulación corre en un lienzo virtual del tamaño que la figura espera
  if (this.virt) { this.W = this.virt[0]; this.H = this.virt[1]; return; }
  var r = this.cv.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2);
  if (!r.width) return;
  this.W = r.width; this.H = r.height;
  this.cv.width = Math.round(r.width * dpr); this.cv.height = Math.round(r.height * dpr);
  this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
};
MillAnim.prototype.configure = function (res, opts) {
  this.cuch = res.mill.id === 'cuch';
  var kind = this.cuch ? 'mart' : res.mill.id, changed = kind !== this.kind || (kind === 'bolas' && opts && opts.J !== this.prm.J);
  this.res = res; this.opts = opts || {};
  this.prm.color = res.mat.color; this.prm.J = opts.J;
  this.prm.phi = res.ball ? res.ball.phi / 100 : 0.75;
  this.prm.heat = Math.max(0, Math.min(1, (res.Tout - 30) / 70));
  this.prm.over = res.mat.tmax ? res.Tout > res.mat.tmax : false;
  if (changed || !this.W) { this.kind = kind; this.reset(); }
};
MillAnim.prototype.reset = function () {
  this.resize(); this.P = []; this.fx = []; this.t = 0; this.ang = 0; this.stats = { broken: 0, out: 0, impacts: 0 }; this.spawnT = 0;
  if (!this.W) return;
  var W = this.W, H = this.H;
  if (this.kind === 'bolas') {
    /* el tambor del lienzo es el de la figura: 2,9 m por dentro del revestimiento, con bolas de 4 a 6 cm (en promedio
       las de 5 cm del cálculo de N_c) y levantadores de 7 cm. La carga llena la fracción J del tambor */
    var R = Math.min(W, H) * 0.42, rb = R * 2.5 / 145; this.geo = { cx: W / 2, cy: H / 2 + 6, R: R, rb: rb, nl: 14, lhp: R * 0.05, cs: 2.5 * rb };
    var g = this.geo, A = Math.PI * R * R * (this.prm.J || 35) / 100 * 0.8, nb = Math.round(A / (Math.PI * rb * rb));
    g.nOre = Math.round(nb * 0.15); g.gnx = Math.ceil(2 * R / g.cs) + 3;
    // las bolas y el mineral arrancan acomodados en una malla triangular desde el fondo, sin encimarse
    var sp = 2.42 * rb, rowH = sp * 0.866, sites = [];
    for (var yy = g.cy + R - 1.3 * rb; sites.length < nb + g.nOre && yy > g.cy - R; yy -= rowH) {
      var hw = Math.sqrt(Math.max(0, (R - 1.3 * rb) * (R - 1.3 * rb) - (yy - g.cy) * (yy - g.cy))), off = (Math.round((g.cy + R - yy) / rowH) % 2) * sp / 2;
      for (var xx = g.cx - hw + off; xx <= g.cx + hw; xx += sp) sites.push([xx, yy]);
    }
    for (var q = sites.length - 1; q > 0; q--) { var z = Math.floor(Math.random() * (q + 1)), tmp = sites[q]; sites[q] = sites[z]; sites[z] = tmp; }
    sites.sort(function (a, b) { return b[1] - a[1]; });
    var ore = 0;
    for (var i = 0; i < Math.min(sites.length, nb + g.nOre); i++) {
      var isOre = ore < g.nOre && Math.random() < g.nOre / (nb + g.nOre); if (isOre) ore++;
      this.P.push(mkPart(sites[i][0], sites[i][1], 0, 0, rb * (isOre ? 0.35 + Math.random() * 0.25 : 0.8 + Math.random() * 0.4), isOre ? 0.16 : 1, isOre ? 'ore' : 'ball'));
    }
  } else if (this.kind === 'mand') {
    var cxj = W / 2; this.geo = { top: H * 0.2, bot: H * 0.86, xl0: cxj - 95, xl1: cxj - 14, xr0: cxj + 95, xr1: cxj + 0, amp: 12 };
  } else if (this.kind === 'rod') {
    var Rr = Math.min(W * 0.2, H * 0.34); this.geo = { R: Rr, cy: H * 0.56, gap: 7, cx: W / 2 };
  } else if (this.kind === 'mart') {
    var Rc = Math.min(W, H) * 0.42; this.geo = { cx: W / 2, cy: H / 2 + 4, Rc: Rc, rr: Rc * 0.18, L: Rc * 0.62, hole: 4.2 };
  } else if (this.kind === 'disc') {
    this.geo = { cx: W / 2, cy: H / 2, R: Math.min(W, H) * 0.43 };
  }
};
/* una partícula: todas con los mismos campos desde que nacen, para que el motor de JavaScript no recompile la
   simulación cada vez que una gana un campo (el golpe, las grietas o el corrimiento que le pone la figura) */
function mkPart(x, y, vx, vy, r, m, k) { return { x: x, y: y, vx: vx, vy: vy, r: r, m: m, k: k, life: 0, hit: 0, cr: 0, sq: 0, jit: null }; }
MillAnim.prototype.mkBallIn = function (kind, r) {
  var g = this.geo, a, rad, x, y, tries = 0;
  do { a = Math.PI * (0.15 + Math.random() * 0.7); rad = Math.sqrt(Math.random()) * (g.R - r - 2); x = g.cx + rad * Math.cos(a); y = g.cy + rad * Math.sin(a); tries++; } while (y < g.cy - g.R * 0.1 && tries < 30);
  return { x: x, y: y, vx: 0, vy: 0, r: r, m: kind === 'ball' ? 1 : 0.16, k: kind, life: 0 };
};
MillAnim.prototype.feedR = function () { return this.kind === 'mand' ? 15 : this.kind === 'rod' ? 10 : this.kind === 'mart' ? 11 : 7; };
MillAnim.prototype.prodR = function () { return this.kind === 'mand' ? 4.6 : this.kind === 'rod' ? 3.4 : this.kind === 'mart' ? 2.6 : 2; };
MillAnim.prototype.spawnFeed = function () {
  var W = this.W, g = this.geo, rF = this.feedR() * (0.75 + Math.random() * 0.5);
  if (this.kind === 'mand') {
    // la alimentación cae solo donde hay hueco: un grano que nace encimado con la carga sale expulsado
    for (var tr = 0; tr < 8; tr++) {
      var x = W * 0.5 + (Math.random() - 0.5) * 80, y = g.top - 40 - Math.random() * 20, ok = true;
      for (var q = 0; q < this.P.length && ok; q++) { var o = this.P[q], dx = o.x - x, dy = o.y - y, rs = o.r + rF + 1; if (dx * dx + dy * dy < rs * rs) ok = false; }
      if (ok) { this.P.push({ x: x, y: y, vx: 0, vy: 40, r: rF, m: 1, k: 'ore', life: 0 }); break; }
    }
  }
  else if (this.kind === 'rod') this.P.push({ x: g.cx + (Math.random() - 0.5) * g.R * 0.9, y: -rF, vx: 0, vy: 60, r: rF, m: 1, k: 'ore', life: 0 });
  else if (this.kind === 'mart') { var a = -Math.PI * 0.62 + (Math.random() - 0.5) * 0.18; this.P.push({ x: g.cx + (g.Rc - rF - 6) * Math.cos(a), y: g.cy + (g.Rc - rF - 6) * Math.sin(a), vx: 30, vy: 120, r: rF, m: 1, k: 'ore', life: 0 }); }
};
MillAnim.prototype.split = function (p, n, impulse) {
  // Los fragmentos nacen dentro del contorno de la partícula madre, repartidos
  // alrededor de su centro: si nacieran afuera quedarían encimados con la pared
  // o entre sí, y el resorte del contacto los dispararía.
  var nr = p.r / Math.sqrt(n) * 0.97, off = Math.max(0, p.r - nr) * 0.95, a0 = Math.random() * Math.PI * 2, out = [];
  for (var i = 0; i < n; i++) {
    var a = a0 + i * Math.PI * 2 / n, s = (impulse || 40) * (0.4 + Math.random());
    out.push(mkPart(p.x + Math.cos(a) * off, p.y + Math.sin(a) * off, p.vx + Math.cos(a) * s, p.vy + Math.sin(a) * s, nr, p.m / n, 'ore'));
  }
  this.stats.broken++;
  this.fx.push({ x: p.x, y: p.y, t: 0, s: p.r * 1.6 });
  return out;
};
/* contacto partícula-superficie: n = normal unitaria (de la superficie hacia la partícula) */
function contact(p, nx, ny, ov, wvx, wvy, kn, cn, mu, acc) {
  var rvx = p.vx - wvx, rvy = p.vy - wvy, vn = rvx * nx + rvy * ny;
  var fn = kn * ov - cn * vn; if (fn < 0) fn = 0;
  var tx = -ny, ty = nx, vt = rvx * tx + rvy * ty, ft = -vt * cn * 1.4, lim = mu * fn;
  if (ft > lim) ft = lim; else if (ft < -lim) ft = -lim;
  acc.x += (fn * nx + ft * tx) / p.m; acc.y += (fn * ny + ft * ty) / p.m;
  return fn;
}
function segContact(p, x1, y1, x2, y2) {
  var dx = x2 - x1, dy = y2 - y1, L2 = dx * dx + dy * dy, t = ((p.x - x1) * dx + (p.y - y1) * dy) / L2;
  t = t < 0 ? 0 : t > 1 ? 1 : t;
  var cx = x1 + t * dx, cy = y1 + t * dy, ex = p.x - cx, ey = p.y - cy, d = Math.sqrt(ex * ex + ey * ey);
  if (d >= p.r || d < 1e-6) return null;
  return { nx: ex / d, ny: ey / d, ov: p.r - d, t: t, cx: cx, cy: cy };
}
MillAnim.prototype.step = function (dtFrame) {
  if (!this.W || !this.kind) return;
  /* el paso de la integración: en la carga de bolas cada partícula toca a varias a la vez y el contacto rígido pide pasos
     de poco más de un milisegundo; con pasos más largos (cuadros lentos o la velocidad 2×) la pila se vuelve inestable y
     lanza bolas a decenas de miles de px/s */
  var span = Math.min(dtFrame, 1 / 30) * this.speed, sub = this.kind === 'bolas' ? Math.min(30, Math.max(8, Math.ceil(span / 0.0014))) : 6, dt = this.kind === 'bolas' ? Math.min(0.0014, span / sub) : span / sub;
  if (this.kind === 'bolas') this.stepBolas(dt, sub);
  else for (var s = 0; s < sub; s++) { this.t += dt; this['step_' + this.kind](dt); }
  for (var i = this.fx.length - 1; i >= 0; i--) { this.fx[i].t += dtFrame; if (this.fx[i].t > 0.45) this.fx.splice(i, 1); }
};
/* fuerzas entre partículas (O(n²); n < 160) */
MillAnim.prototype.pairForces = function (A, kn, cn, mu, onHit) {
  var P = this.P, n = P.length;
  for (var i = 0; i < n; i++) {
    var a = P[i];
    for (var j = i + 1; j < n; j++) {
      var b = P[j], dx = b.x - a.x, dy = b.y - a.y, rs = a.r + b.r;
      if (dx > rs || dx < -rs || dy > rs || dy < -rs) continue;
      var d2 = dx * dx + dy * dy; if (d2 >= rs * rs || d2 < 1e-8) continue;
      var d = Math.sqrt(d2), nx = dx / d, ny = dy / d, ov = rs - d;
      var rvx = b.vx - a.vx, rvy = b.vy - a.vy, vn = rvx * nx + rvy * ny;
      var mEff = a.m * b.m / (a.m + b.m), fn = kn * mEff * ov - cn * mEff * vn; if (fn < 0) fn = 0;
      var tx = -ny, ty = nx, vt = rvx * tx + rvy * ty, ft = -vt * cn * mEff * 0.8, lim = mu * fn;
      if (ft > lim) ft = lim; else if (ft < -lim) ft = -lim;
      var fx = fn * nx + ft * tx, fy = fn * ny + ft * ty;
      A[i].x -= fx / a.m; A[i].y -= fy / a.m; A[j].x += fx / b.m; A[j].y += fy / b.m;
      if (onHit && vn < 0) onHit(a, b, -vn, i, j);
    }
  }
};
MillAnim.prototype.integrate = function (A, dt, g, vmax) {
  for (var i = 0; i < this.P.length; i++) {
    var p = this.P[i]; p.vx += A[i].x * dt; p.vy += (A[i].y + g) * dt;
    // Tope de rapidez: un contacto muy comprimido no puede lanzar una partícula
    // más rápido de lo que la integración alcanza a seguir (atravesaría la pared).
    if (vmax) { var v = Math.sqrt(p.vx * p.vx + p.vy * p.vy); if (v > vmax) { p.vx *= vmax / v; p.vy *= vmax / v; } }
    p.x += p.vx * dt; p.y += p.vy * dt; p.life += dt;
  }
};
/* devuelve a la cámara una partícula que cruzó una pared lineal y le quita la velocidad hacia afuera
   (ix, iy: normal unitaria de la pared que apunta hacia adentro; dist: distancia con signo del centro) */
function keepIn(p, ix, iy, dist, wvx) {
  if (dist >= p.r * 0.35) return;
  var push = p.r * 0.35 - dist; p.x += ix * push; p.y += iy * push;
  var vn = (p.vx - (wvx || 0)) * ix + p.vy * iy;
  if (vn < 0) { p.vx -= 1.3 * vn * ix; p.vy -= 1.3 * vn * iy; }
}
/* ---------- molino de bolas ---------- */
/* Con bolas de 5 cm la carga es un millar de partículas: las sub-iteraciones del cuadro corren sobre arreglos numéricos
   (posición, velocidad, radio y masa), los contactos se buscan en una malla de celdas del tamaño de una bola (cada
   partícula solo mira las nueve celdas de alrededor) y los levantadores, solo los dos que la partícula tiene a los lados.
   La fractura, la descarga y la alimentación van una vez por cuadro. */
MillAnim.prototype.stepBolas = function (dt, sub) {
  var g = this.geo, P = this.P, n = P.length, G = 1700, R = g.R, wc = Math.sqrt(G / (R - g.rb)), w = this.prm.phi * wc;
  var D = this.dem;
  if (!D || D.cap < n || D.nx !== g.gnx) D = this.dem = demAlloc(Math.max(n * 2 + 64, D ? D.cap : 0), g.gnx);
  // un contacto algo más blando que el de las bolas grandes: aguanta pasos de 1,4 ms y la carga se hunde menos de un décimo de radio
  D.n = n; D.kn = 8e4; D.cn = 2 * 0.25 * Math.sqrt(D.kn); D.mu = 0.12; D.cs = g.cs; D.x0 = g.cx - R - g.cs; D.y0 = g.cy - R - g.cs;
  D.cx = g.cx; D.cy = g.cy; D.R = R; D.lp = R - g.lhp; D.nl = g.nl; D.w = w; D.G = G; D.dt = dt; D.vmax = 3 * Math.sqrt(4 * G * R);
  this.loadBolas(n);
  for (var st = 0; st < sub; st++) {
    this.t += dt; this.ang += w * dt; D.ang = this.ang; D.nh = 0;
    demGrid(D); demPairs(D); demWalls(D); demInteg(D);
    for (var h = 0; h < D.nh; h++) { var i = D.hI[h], j = D.hJ[h]; this.hitOre(D.K[i] ? P[i] : P[j], D.hV[h], (D.X[i] + D.X[j]) / 2, (D.Y[i] + D.Y[j]) / 2); }
  }
  this.saveBolas(n, dt * sub);
  this.renewBolas(dt * sub);
};
/* los arreglos de la simulación: posición, velocidad, radio, masa, tipo (1 = mineral), aceleración, la malla y los golpes */
function demAlloc(cap, nx) {
  var F = function () { return new Float64Array(cap); }, I = function () { return new Int32Array(cap); };
  return { cap: cap, nx: nx, n: 0, X: F(), Y: F(), VX: F(), VY: F(), RA: F(), M: F(), K: new Uint8Array(cap), AX: F(), AY: F(), next: I(), cell: I(), head: new Int32Array(nx * nx),
    hI: new Int32Array(512), hJ: new Int32Array(512), hV: new Float64Array(512), nh: 0,
    kn: 0, cn: 0, mu: 0, cs: 1, x0: 0, y0: 0, cx: 0, cy: 0, R: 1, lp: 1, nl: 1, w: 0, G: 0, dt: 0, vmax: 0, ang: 0 };
}
function demGrid(D) {
  var n = D.n, X = D.X, Y = D.Y, head = D.head, next = D.next, cell = D.cell, AX = D.AX, AY = D.AY, nx = D.nx, cs = D.cs, x0 = D.x0, y0 = D.y0;
  head.fill(-1);
  for (var i = 0; i < n; i++) {
    var ix = Math.floor((X[i] - x0) / cs), iy = Math.floor((Y[i] - y0) / cs);
    ix = ix < 0 ? 0 : ix >= nx ? nx - 1 : ix; iy = iy < 0 ? 0 : iy >= nx ? nx - 1 : iy;
    var c = iy * nx + ix; cell[i] = c; next[i] = head[c]; head[c] = i; AX[i] = 0; AY[i] = 0;
  }
}
// bola con bola, bola con mineral y mineral con mineral: resorte, amortiguador y fricción de Coulomb
function demPairs(D) {
  var n = D.n, X = D.X, Y = D.Y, VX = D.VX, VY = D.VY, RA = D.RA, M = D.M, K = D.K, AX = D.AX, AY = D.AY, head = D.head, next = D.next, cell = D.cell, nx = D.nx;
  var kn = D.kn, cn = D.cn, mu = D.mu, hI = D.hI, hJ = D.hJ, hV = D.hV, nh = D.nh;
  for (var i = 0; i < n; i++) {
    var xi = X[i], yi = Y[i], ri = RA[i], mi = M[i], ci = cell[i], cx0 = ci % nx, cy0 = (ci - cx0) / nx;
    // media vecindad: la celda propia (solo las que van después en su lista) y las cuatro de adelante; cada pareja una vez
    for (var q = 0; q < 5; q++) {
      var cx = cx0 + (q === 0 ? 0 : q === 1 ? 1 : q - 3), cy = cy0 + (q < 2 ? 0 : 1);
      if (cx < 0 || cx >= nx || cy >= nx) continue;
      {
        for (var j = q === 0 ? next[i] : head[cy * nx + cx]; j >= 0; j = next[j]) {
          var dx = X[j] - xi, dy = Y[j] - yi, rs = ri + RA[j];
          if (dx > rs || dx < -rs || dy > rs || dy < -rs) continue;
          var d2 = dx * dx + dy * dy; if (d2 >= rs * rs || d2 < 1e-8) continue;
          var d = Math.sqrt(d2), ux = dx / d, uy = dy / d, ov = rs - d, mj = M[j];
          var rvx = VX[j] - VX[i], rvy = VY[j] - VY[i], vn = rvx * ux + rvy * uy;
          var mEff = mi * mj / (mi + mj), fn = kn * mEff * ov - cn * mEff * vn; if (fn < 0) fn = 0;
          var vt = -rvx * uy + rvy * ux, ft = -vt * cn * mEff * 0.8, lim = mu * fn;
          if (ft > lim) ft = lim; else if (ft < -lim) ft = -lim;
          var fx = fn * ux - ft * uy, fy = fn * uy + ft * ux;
          AX[i] -= fx / mi; AY[i] -= fy / mi; AX[j] += fx / mj; AY[j] += fy / mj;
          if (vn < -120 && K[i] !== K[j] && nh < 512) { hI[nh] = i; hJ[nh] = j; hV[nh] = -vn; nh++; }
        }
      }
    }
  }
  D.nh = nh;
}
// la pared y los levantadores, solo cerca de la pared, y solo los dos levantadores que la partícula tiene a los lados
function demWalls(D) {
  var n = D.n, X = D.X, Y = D.Y, RA = D.RA, cx = D.cx, cy = D.cy, R = D.R, lp = D.lp, w = D.w, ang = D.ang, step = Math.PI * 2 / D.nl;
  for (var i = 0; i < n; i++) {
    var qx = X[i] - cx, qy = Y[i] - cy, dd = Math.sqrt(qx * qx + qy * qy), rq = RA[i]; if (dd + rq < lp) continue;
    var ow = dd + rq - R;
    if (ow > 0) demWallF(D, i, -qx / dd, -qy / dd, ow, -w * qy, w * qx, 0.4);
    var l0 = Math.floor((Math.atan2(qy, qx) - ang) / step);
    for (var l = l0; l <= l0 + 1; l++) {
      var an = ang + l * step, ca = Math.cos(an), sa = Math.sin(an), x1 = cx + R * ca, y1 = cy + R * sa, sx = (lp - R) * ca, sy = (lp - R) * sa;
      var tt = ((X[i] - x1) * sx + (Y[i] - y1) * sy) / (sx * sx + sy * sy); tt = tt < 0 ? 0 : tt > 1 ? 1 : tt;
      var px = x1 + tt * sx, py = y1 + tt * sy, ex = X[i] - px, ey = Y[i] - py, de = Math.sqrt(ex * ex + ey * ey);
      if (de < rq && de > 1e-6) demWallF(D, i, ex / de, ey / de, rq - de, -w * (py - cy), w * (px - cx), 0.3);
    }
  }
}
/* el contacto de la partícula i con la pared o un levantador que se mueve a (wvx, wvy); (nx, ny) apunta hacia la partícula */
function demWallF(D, i, nx, ny, ov, wvx, wvy, mu) {
  var rvx = D.VX[i] - wvx, rvy = D.VY[i] - wvy, vn = rvx * nx + rvy * ny;
  var fn = D.kn * ov - D.cn * vn; if (fn < 0) fn = 0;
  var vt = -rvx * ny + rvy * nx, ft = -vt * D.cn * 1.4, lim = mu * fn;
  if (ft > lim) ft = lim; else if (ft < -lim) ft = -lim;
  D.AX[i] += fn * nx - ft * ny; D.AY[i] += fn * ny + ft * nx;
}
// la integración, con un tope de rapidez de tres veces la de una caída libre de un diámetro del tambor
function demInteg(D) {
  var n = D.n, X = D.X, Y = D.Y, VX = D.VX, VY = D.VY, AX = D.AX, AY = D.AY, dt = D.dt, G = D.G, vmax = D.vmax, vmax2 = vmax * vmax;
  for (var i = 0; i < n; i++) {
    VX[i] += AX[i] * dt; VY[i] += (AY[i] + G) * dt;
    var v2 = VX[i] * VX[i] + VY[i] * VY[i]; if (v2 > vmax2) { var kf = vmax / Math.sqrt(v2); VX[i] *= kf; VY[i] *= kf; }
    X[i] += VX[i] * dt; Y[i] += VY[i] * dt;
  }
}
/* de las partículas a los arreglos y de vuelta */
MillAnim.prototype.loadBolas = function (n) {
  var P = this.P, D = this.dem;
  for (var i = 0; i < n; i++) { var p = P[i]; D.X[i] = p.x; D.Y[i] = p.y; D.VX[i] = p.vx; D.VY[i] = p.vy; D.RA[i] = p.r; D.M[i] = p.m; D.K[i] = p.k === 'ore' ? 1 : 0; }
};
MillAnim.prototype.saveBolas = function (n, dt) {
  var P = this.P, D = this.dem;
  for (var i = 0; i < n; i++) { var e = P[i]; e.x = D.X[i]; e.y = D.Y[i]; e.vx = D.VX[i]; e.vy = D.VY[i]; e.life += dt; }
};
/* fractura de mineral y renovación continua (descarga de finos, nueva alimentación), una vez por cuadro y aparte de
   las sub-iteraciones: lo que corre de vez en cuando no debe hacer recompilar el ciclo de los contactos */
MillAnim.prototype.renewBolas = function (span) {
  var g = this.geo, P = this.P, R = g.R;
  var nOre = 0;
  for (var k = P.length - 1; k >= 0; k--) {
    var o = P[k]; if (o.k !== 'ore') continue; nOre++;
    if (o.cr >= 3 && o.r > g.rb * 0.17) { var fr = this.split(o, 2, 30); P.splice(k, 1); for (var f = 0; f < fr.length; f++) P.push(fr[f]); nOre++; }
  }
  for (var z = P.length - 1, gone = 0; z >= 0 && nOre > g.nOre * 1.15 && gone < 5; z--) if (P[z].k === 'ore' && P[z].r < g.rb * 0.2) { P.splice(z, 1); this.stats.out++; nOre--; gone++; }
  // el mineral nuevo entra por el muñón (cerca del centro del tambor) solo donde no pisa otra partícula
  this.spawnT += span;
  for (var tr = 0; tr < 3 && this.spawnT > 0.012 && nOre < g.nOre; tr++) {
    var nw = mkPart(g.cx - R * 0.15 + (Math.random() - 0.5) * R * 0.25, g.cy - R * 0.1 + (Math.random() - 0.5) * R * 0.25, 0, 0, g.rb * (0.45 + Math.random() * 0.2), 0.16, 'ore');
    if (P.every(function (t2) { var ex2 = t2.x - nw.x, ey2 = t2.y - nw.y, rr = t2.r + nw.r; return ex2 * ex2 + ey2 * ey2 > rr * rr; })) { this.spawnT = 0; P.push(nw); nOre++; }
  }
};
/* un golpe bola-mineral: cuenta para la fractura y a veces deja un destello */
MillAnim.prototype.hitOre = function (ore, vh, x, y) {
  if (ore.hit && this.t - ore.hit <= 0.15) return;
  ore.hit = this.t; this.stats.impacts++;
  if (ore.r > this.geo.rb * 0.16 && Math.random() < Math.min(0.5, vh / 900)) ore.cr = (ore.cr || 0) + 1;
  if (vh > 260 && Math.random() < 0.06) this.fx.push({ x: x, y: y, t: 0, s: 3 + Math.min(vh, 1600) / 90 });
};
/* ---------- trituradora de mandíbulas ---------- */
MillAnim.prototype.jaw = function (t) {
  var g = this.geo, w = 5.5, e = Math.sin(w * t), de = Math.cos(w * t) * w, A = g.amp;
  return { x0: g.xr0 + A * 0.3 * e, y0: g.top, x1: g.xr1 + A * (1 + e) / 2, y1: g.bot, v0: A * 0.3 * de, v1: A * de / 2 };
};
MillAnim.prototype.step_mand = function (dt) {
  var g = this.geo, P = this.P, G = 900, j = this.jaw(this.t), kn = 1.6e5, cn = 2 * 0.3 * Math.sqrt(kn), A = P.map(function () { return { x: 0, y: 0 }; });
  this.pairForces(A, kn, cn, 0.4);
  var hop = [[g.xl0 - 50, g.top - 70, g.xl0, g.top], [g.xr0 + 50, g.top - 70, g.xr0 + 4, g.top]];
  for (var i = 0; i < P.length; i++) {
    var p = P[i], tL = segContact(p, g.xl0, g.top, g.xl1, g.bot), tR = segContact(p, j.x0, j.y0, j.x1, j.y1);
    if (tL) contact(p, tL.nx, tL.ny, tL.ov, 0, 0, kn * p.m, cn * p.m, 0.6, A[i]);
    if (tR) contact(p, tR.nx, tR.ny, tR.ov, j.v0 + (j.v1 - j.v0) * tR.t, 0, kn * p.m, cn * p.m, 0.6, A[i]);
    for (var h = 0; h < 2; h++) { var c = segContact(p, hop[h][0], hop[h][1], hop[h][2], hop[h][3]); if (c) contact(p, c.nx, c.ny, c.ov, 0, 0, kn * p.m, cn * p.m, 0.3, A[i]); }
    p.sq = tL && tR && j.v1 < 0 ? 1 : 0;
  }
  this.integrate(A, dt, G, 800);
  this.containJaw(this.jaw(this.t));
  this.breakAndExit(function (p) { return p.sq && Math.random() < 0.06; }, 3);
  this.spawnT += dt; if (this.spawnT > 0.55 && P.length < 90) { this.spawnT = 0; this.spawnFeed(); }
};
/* La cámara de las mandíbulas y la tolva son paredes con espesor: nada sale por los lados,
   solo por la abertura de descarga de abajo. */
MillAnim.prototype.containJaw = function (j) {
  var g = this.geo, P = this.P, hop = g.top - 70;
  var side = function (p, x1, y1, x2, y2, sgn, wvx) {
    var dx = x2 - x1, dy = y2 - y1, L = Math.sqrt(dx * dx + dy * dy), ix = sgn * dy / L, iy = -sgn * dx / L;
    keepIn(p, ix, iy, (p.x - x1) * ix + (p.y - y1) * iy, wvx);
  };
  for (var i = 0; i < P.length; i++) {
    var p = P[i];
    // producto ya descargado: cae a la banda casi vertical, sin regarse por debajo de las mandíbulas
    if (p.y > g.bot) { if (p.vx > 120) p.vx = 120; else if (p.vx < -120) p.vx = -120; continue; }
    // sobre la cámara nada sale volando: la subida se frena y la tolva sigue siendo pared hacia arriba
    if (p.y < g.top && p.vy < -260) p.vy = -260;
    if (p.y >= g.top) {
      side(p, g.xl0, g.top, g.xl1, g.bot, 1, 0);
      var f = (p.y - j.y0) / (j.y1 - j.y0); side(p, j.x0, j.y0, j.x1, j.y1, -1, j.v0 + (j.v1 - j.v0) * f);
    } else {
      side(p, g.xl0 - 50, hop, g.xl0, g.top, 1, 0);
      side(p, g.xr0 + 50, hop, g.xr0 + 4, g.top, -1, 0);
    }
  }
};
/* ---------- trituradora de rodillos ---------- */
MillAnim.prototype.step_rod = function (dt) {
  var g = this.geo, P = this.P, G = 900, w = 3.2, xl = g.cx - g.R - g.gap / 2, xr = g.cx + g.R + g.gap / 2;
  this.ang += w * dt;
  var kn = 1.6e5, cn = 2 * 0.3 * Math.sqrt(kn), A = P.map(function () { return { x: 0, y: 0 }; });
  this.pairForces(A, kn, cn, 0.4);
  for (var i = 0; i < P.length; i++) {
    var p = P[i], sq = 0, rolls = [[xl, w], [xr, -w]];
    for (var k = 0; k < 2; k++) {
      var cx = rolls[k][0], om = rolls[k][1], dx = p.x - cx, dy = p.y - g.cy, d = Math.sqrt(dx * dx + dy * dy), ov = g.R + p.r - d;
      if (ov > 0) { contact(p, dx / d, dy / d, ov, -om * dy, om * dx, kn * p.m, cn * p.m, 0.8, A[i]); sq += ov; p['t' + k] = 1; } else p['t' + k] = 0;
    }
    p.sq = p.t0 && p.t1 ? 1 : 0;
  }
  this.integrate(A, dt, G, 1100);
  // tolva de alimentación: dos placas guía sobre los rodillos que dejan caer el material hacia la zona de agarre
  var yb = g.cy - g.R * 1.06, xg = g.R * 0.95;
  for (var q = 0; q < P.length; q++) { var pp = P[q]; if (pp.y < yb) { keepIn(pp, 1, 0, pp.x - (g.cx - xg), 0); keepIn(pp, -1, 0, (g.cx + xg) - pp.x, 0); } }
  this.breakAndExit(function (p) { return p.sq && Math.random() < 0.08; }, 3);
  this.spawnT += dt; if (this.spawnT > 0.32 && P.length < 90) { this.spawnT = 0; this.spawnFeed(); }
};
/* ---------- molino de martillos ---------- */
MillAnim.prototype.step_mart = function (dt) {
  var g = this.geo, P = this.P, G = 900, w = 11, kn = 1.4e5, cn = 2 * 0.25 * Math.sqrt(kn), self = this;
  this.ang += w * dt;
  var A = P.map(function () { return { x: 0, y: 0 }; });
  this.pairForces(A, kn, cn, 0.3);
  for (var i = 0; i < P.length; i++) {
    var p = P[i], dx = p.x - g.cx, dy = p.y - g.cy, d = Math.sqrt(dx * dx + dy * dy), ov = d + p.r - g.Rc;
    if (ov > 0) {
      var ang = Math.atan2(dy, dx), onScreen = ang > Math.PI * 0.18 && ang < Math.PI * 0.82;
      if (onScreen && p.r < g.hole) { p.out = true; continue; }
      contact(p, -dx / d, -dy / d, ov, 0, 0, kn * p.m, cn * p.m, 0.3, A[i]);
    }
    for (var h = 0; h < 4; h++) {
      var a = this.ang + h * Math.PI / 2, x1 = g.cx + g.rr * Math.cos(a), y1 = g.cy + g.rr * Math.sin(a), x2 = g.cx + (g.rr + g.L) * Math.cos(a), y2 = g.cy + (g.rr + g.L) * Math.sin(a);
      var c = segContact(p, x1, y1, x2, y2);
      if (c) {
        var wvx = -w * (c.cy - g.cy), wvy = w * (c.cx - g.cx), rel = Math.abs((p.vx - wvx) * c.nx + (p.vy - wvy) * c.ny);
        contact(p, c.nx, c.ny, c.ov, wvx, wvy, kn * p.m, cn * p.m, 0.2, A[i]);
        if (rel > 180 && p.r > g.hole * 0.9 && (!p.hit || self.t - p.hit > 0.08)) { p.hit = self.t; p.brk = true; }
      }
    }
    var rc = Math.sqrt(dx * dx + dy * dy); if (rc < g.rr + p.r) { contact(p, dx / rc, dy / rc, g.rr + p.r - rc, -w * dy, w * dx, kn * p.m, cn * p.m, 0.2, A[i]); }
  }
  this.integrate(A, dt, G, 2600);
  // la carcasa es una pared con espesor: lo que no pasa por la criba se queda adentro
  for (var m = 0; m < P.length; m++) {
    var pm = P[m]; if (pm.out) continue;
    var ex = pm.x - g.cx, ey = pm.y - g.cy, dm = Math.sqrt(ex * ex + ey * ey) || 1;
    keepIn(pm, -ex / dm, -ey / dm, g.Rc - dm, 0);
  }
  for (var k = P.length - 1; k >= 0; k--) {
    var q = P[k];
    if (q.out) { P.splice(k, 1); this.stats.out++; continue; }
    if (q.brk) { q.brk = false; var fr = this.split(q, 3, 120); P.splice(k, 1); for (var f = 0; f < fr.length; f++) P.push(fr[f]); }
  }
  this.spawnT += dt; if (this.spawnT > 0.16 && P.length < 130) { this.spawnT = 0; this.spawnFeed(); }
};
MillAnim.prototype.breakAndExit = function (crit, n) {
  var P = this.P, H = this.H, rP = this.prodR();
  for (var k = P.length - 1; k >= 0; k--) {
    var q = P[k];
    if (q.y > H + 20) { P.splice(k, 1); this.stats.out++; continue; }
    if (q.r > rP * 1.15 && crit(q)) { var fr = this.split(q, n, 25); P.splice(k, 1); for (var f = 0; f < fr.length; f++) P.push(fr[f]); }
  }
};
/* ---------- molino de discos (vista frontal, cinemática) ---------- */
MillAnim.prototype.step_disc = function (dt) {
  var g = this.geo, P = this.P, w = 4.5;
  this.ang += w * dt;
  this.spawnT += dt; if (this.spawnT > 0.06 && P.length < 160) { this.spawnT = 0; P.push({ rho: g.R * 0.1, th: Math.random() * Math.PI * 2, r0: 6 + Math.random() * 2, k: 'ore' }); }
  for (var k = P.length - 1; k >= 0; k--) {
    var p = P[k]; p.rho += (22 + p.rho * 0.35) * dt; p.th += w * 0.42 * dt;
    var f = Math.min(1, p.rho / g.R); p.r = p.r0 * (1 - f) + 1.4 * f; p.x = g.cx + p.rho * Math.cos(p.th); p.y = g.cy + p.rho * Math.sin(p.th);
    if (p.rho > g.R * 1.02) { P.splice(k, 1); this.stats.out++; }
  }
};
/* ---------- dibujo ---------- */
var BALL_SPR = {};
function ballSprite(bp) {
  var k = bp ? 'b' : 'l'; if (BALL_SPR[k]) return BALL_SPR[k];
  var cv = document.createElement('canvas'), N = 48; cv.width = cv.height = N; var c = cv.getContext('2d'), r = N / 2;
  var gr = c.createRadialGradient(r - r * .35, r - r * .35, r * .1, r, r, r); gr.addColorStop(0, bp ? '#ffffff' : '#f1f3f6'); gr.addColorStop(.55, bp ? '#9fb6cc' : '#8e98a6'); gr.addColorStop(1, bp ? '#4c6d8c' : '#3d4550');
  c.fillStyle = gr; c.beginPath(); c.arc(r, r, r - 0.5, 0, Math.PI * 2); c.fill();
  return (BALL_SPR[k] = cv);
}
function mixHex(a, b, t) { var pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16); var r = Math.round(((pa >> 16) & 255) * (1 - t) + ((pb >> 16) & 255) * t), g = Math.round(((pa >> 8) & 255) * (1 - t) + ((pb >> 8) & 255) * t), bl = Math.round((pa & 255) * (1 - t) + (pb & 255) * t); return 'rgb(' + r + ',' + g + ',' + bl + ')'; }
MillAnim.prototype.draw = function () {
  var c = this.ctx, W = this.W, H = this.H; if (!W || this.virt) return;
  var bp = true;   // en el simulador único el lienzo va siempre sobre el azul de la página
  var ink = bp ? '#e6eef7' : '#19222F', paper = bp ? '#1c2c3c' : '#ffffff', steel = bp ? '#9fb6cc' : '#7c8796';
  c.clearRect(0, 0, W, H);
  if (!bp) { c.fillStyle = paper; c.fillRect(0, 0, W, H); }
  c.strokeStyle = bp ? 'rgba(255,255,255,.05)' : 'rgba(25,34,47,.07)'; c.lineWidth = 1;
  for (var gx = 0; gx < W; gx += 20) { c.beginPath(); c.moveTo(gx + .5, 0); c.lineTo(gx + .5, H); c.stroke(); }
  for (var gy = 0; gy < H; gy += 20) { c.beginPath(); c.moveTo(0, gy + .5); c.lineTo(W, gy + .5); c.stroke(); }
  var heat = this.prm.heat, body = mixHex(bp ? '#22384d' : '#eef1f4', bp ? (this.prm.over ? '#a03c28' : '#7a4a2c') : this.prm.over ? '#f2b8a8' : '#f6d2a6', heat * (bp ? 0.7 : 0.9));
  var col = this.prm.color || '#b9b1a3', fine = mixHex(col.length === 7 ? col : '#b9b1a3', bp ? '#ffffff' : '#fff7ea', 0.35);
  var g = this.geo, self = this;
  var drawOre = function (p) { var f = Math.max(0, Math.min(1, (p.r - self.prodR()) / (self.feedR() - self.prodR() + 1e-6))); c.fillStyle = mixHex(col, '#fff7ea', (1 - f) * 0.45); c.beginPath(); c.arc(p.x, p.y, Math.max(1, p.r), 0, Math.PI * 2); c.fill(); if (p.r > 3) { c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 0.8; c.stroke(); } };
  c.lineJoin = 'round';
  if (this.kind === 'bolas') {
    c.fillStyle = body; c.beginPath(); c.arc(g.cx, g.cy, g.R, 0, Math.PI * 2); c.fill();
    c.strokeStyle = ink; c.lineWidth = 7; c.beginPath(); c.arc(g.cx, g.cy, g.R + 3.5, 0, Math.PI * 2); c.stroke();
    c.lineWidth = 4; c.strokeStyle = steel;
    for (var l = 0; l < g.nl; l++) { var a = this.ang + l * Math.PI * 2 / g.nl; c.beginPath(); c.moveTo(g.cx + g.R * Math.cos(a), g.cy + g.R * Math.sin(a)); c.lineTo(g.cx + (g.R - g.lhp) * Math.cos(a), g.cy + (g.R - g.lhp) * Math.sin(a)); c.stroke(); }
    // las bolas: un mismo dibujo de bola de acero (degradado) para todas, escalado a cada una
    var spr = ballSprite(bp);
    this.P.forEach(function (p) { if (p.k === 'ball') c.drawImage(spr, p.x - p.r, p.y - p.r, 2 * p.r, 2 * p.r); else drawOre(p); });
    /* flecha de giro */
    c.strokeStyle = ink; c.fillStyle = ink; c.lineWidth = 2;
    c.beginPath(); c.arc(g.cx, g.cy, g.R + 18, -Math.PI * 0.42, -Math.PI * 0.12); c.stroke();
    var ea = -Math.PI * 0.12, ex = g.cx + (g.R + 18) * Math.cos(ea), ey = g.cy + (g.R + 18) * Math.sin(ea);
    c.beginPath(); c.moveTo(ex + 7, ey - 2); c.lineTo(ex - 4, ey + 6); c.lineTo(ex - 2, ey - 8); c.closePath(); c.fill();
    /* hombro y pie de la carga: bolas que viajan pegadas a la pared */
    if (this.prm.phi < 0.98) {
      var wv = this.prm.phi * Math.sqrt(1700 / (g.R - g.rb)), th = [];
      this.P.forEach(function (p) {
        if (p.k !== 'ball') return; var dx = p.x - g.cx, dy = p.y - g.cy, d = Math.sqrt(dx * dx + dy * dy); if (d < g.R - g.lhp - g.rb * 2.3) return;
        var vt = (p.vx * -dy + p.vy * dx) / d; if (vt < 0.25 * wv * d) return;
        var a = Math.atan2(dy, dx); if (a < 0) a += Math.PI * 2; if (a > Math.PI * 0.25 && a < Math.PI * 1.75) th.push(a);
      });
      if (th.length > 4) { th.sort(function (a, b) { return a - b; }); this.mark(th[Math.floor(th.length * 0.03)], 'pie', ink); this.mark(th[th.length - 1 - Math.floor(th.length * 0.03)], 'hombro', ink); }
    }
  } else if (this.kind === 'mand') {
    var j = this.jaw(this.t);
    c.fillStyle = body; c.strokeStyle = ink; c.lineWidth = 2;
    c.beginPath(); c.moveTo(g.xl0 - 34, g.top - 6); c.lineTo(g.xl0, g.top); c.lineTo(g.xl1, g.bot); c.lineTo(g.xl1 - 34, g.bot + 6); c.closePath(); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(j.x0 + 36, j.y0 - 10); c.lineTo(j.x0, j.y0); c.lineTo(j.x1, j.y1); c.lineTo(j.x1 + 30, j.y1 + 8); c.closePath(); c.fill(); c.stroke();
    c.lineWidth = 1.2; for (var z = 0; z < 9; z++) { var tz = (z + .5) / 9; var lx = g.xl0 + (g.xl1 - g.xl0) * tz, ly = g.top + (g.bot - g.top) * tz; c.beginPath(); c.moveTo(lx, ly); c.lineTo(lx - 6, ly + 5); c.stroke(); var rx = j.x0 + (j.x1 - j.x0) * tz, ry = j.y0 + (j.y1 - j.y0) * tz; c.beginPath(); c.moveTo(rx, ry); c.lineTo(rx + 6, ry + 5); c.stroke(); }
    c.beginPath(); c.arc(j.x0 + 52, j.y0 - 22, 16, 0, Math.PI * 2); c.stroke(); c.beginPath(); c.arc(j.x0 + 52 + 6 * Math.cos(this.t * 5.5), j.y0 - 22 + 6 * Math.sin(this.t * 5.5), 3.5, 0, Math.PI * 2); c.fillStyle = ink; c.fill();
    c.lineWidth = 2; c.beginPath(); c.moveTo(g.xl0 - 50, g.top - 70); c.lineTo(g.xl0, g.top); c.moveTo(g.xr0 + 50, g.top - 70); c.lineTo(g.xr0 + 4, g.top); c.stroke();
    this.P.forEach(drawOre);
    this.dim(g.xl1, g.bot + 18, j.x1, g.bot + 18, 'abertura de descarga', ink);
  } else if (this.kind === 'rod') {
    var xl = g.cx - g.R - g.gap / 2, xr = g.cx + g.R + g.gap / 2;
    [[xl, 1], [xr, -1]].forEach(function (rl) {
      c.fillStyle = body; c.strokeStyle = ink; c.lineWidth = 2.5; c.beginPath(); c.arc(rl[0], g.cy, g.R, 0, Math.PI * 2); c.fill(); c.stroke();
      c.lineWidth = 1.2; for (var s = 0; s < 18; s++) { var a = rl[1] * self.ang + s * Math.PI / 9; c.beginPath(); c.moveTo(rl[0] + g.R * 0.86 * Math.cos(a), g.cy + g.R * 0.86 * Math.sin(a)); c.lineTo(rl[0] + g.R * Math.cos(a), g.cy + g.R * Math.sin(a)); c.stroke(); }
      c.fillStyle = ink; c.beginPath(); c.arc(rl[0], g.cy, 5, 0, Math.PI * 2); c.fill();
    });
    c.strokeStyle = ink; c.lineWidth = 2; c.beginPath();
    [-1, 1].forEach(function (sg) { var xg = g.cx + sg * g.R * 0.95; c.moveTo(xg, 0); c.lineTo(xg, g.cy - g.R * 1.06); });
    c.stroke();
    this.P.forEach(drawOre);
  } else if (this.kind === 'mart') {
    c.fillStyle = body; c.beginPath(); c.arc(g.cx, g.cy, g.Rc, 0, Math.PI * 2); c.fill();
    c.strokeStyle = ink; c.lineWidth = 3; c.beginPath(); c.arc(g.cx, g.cy, g.Rc + 1.5, Math.PI * 0.82, Math.PI * 2.18); c.stroke();
    c.setLineDash([4, 5]); c.lineWidth = 3; c.strokeStyle = steel; c.beginPath(); c.arc(g.cx, g.cy, g.Rc + 1.5, Math.PI * 0.18, Math.PI * 0.82); c.stroke(); c.setLineDash([]);
    c.strokeStyle = ink; c.lineWidth = 2; c.beginPath(); c.moveTo(g.cx - g.Rc * 1.15, g.cy - g.Rc * 1.05); c.lineTo(g.cx + g.Rc * Math.cos(-Math.PI * 0.66), g.cy + g.Rc * Math.sin(-Math.PI * 0.66)); c.stroke();
    if (this.cuch) {
      /* rotor de tres cuchillas que pasan rozando dos cuchillas fijas de la carcasa */
      for (var kf = 0; kf < 2; kf++) { var fa = kf ? Math.PI * 0.08 : -Math.PI * 0.38; c.lineWidth = 6; c.strokeStyle = ink; c.beginPath(); c.moveTo(g.cx + (g.Rc + 1) * Math.cos(fa), g.cy + (g.Rc + 1) * Math.sin(fa)); c.lineTo(g.cx + (g.Rc - g.Rc * 0.16) * Math.cos(fa), g.cy + (g.Rc - g.Rc * 0.16) * Math.sin(fa)); c.stroke(); }
      for (var kb = 0; kb < 3; kb++) { var ka = this.ang + kb * Math.PI * 2 / 3; c.lineWidth = 3; c.strokeStyle = ink; c.beginPath(); c.moveTo(g.cx + g.rr * Math.cos(ka), g.cy + g.rr * Math.sin(ka)); c.lineTo(g.cx + (g.rr + g.L * 1.08) * Math.cos(ka), g.cy + (g.rr + g.L * 1.08) * Math.sin(ka)); c.stroke();
        c.lineWidth = 1.2; c.beginPath(); c.moveTo(g.cx + (g.rr + g.L * 1.08) * Math.cos(ka), g.cy + (g.rr + g.L * 1.08) * Math.sin(ka)); c.lineTo(g.cx + (g.rr + g.L * 0.7) * Math.cos(ka + 0.22), g.cy + (g.rr + g.L * 0.7) * Math.sin(ka + 0.22)); c.stroke(); }
    } else
    for (var h = 0; h < 4; h++) { var ha = this.ang + h * Math.PI / 2; c.lineWidth = 7; c.strokeStyle = ink; c.beginPath(); c.moveTo(g.cx + g.rr * Math.cos(ha), g.cy + g.rr * Math.sin(ha)); c.lineTo(g.cx + (g.rr + g.L) * Math.cos(ha), g.cy + (g.rr + g.L) * Math.sin(ha)); c.stroke(); }
    c.fillStyle = ink; c.beginPath(); c.arc(g.cx, g.cy, g.rr, 0, Math.PI * 2); c.fill();
    c.globalAlpha = .18; c.strokeStyle = ink; c.lineWidth = 1; c.beginPath(); c.arc(g.cx, g.cy, g.rr + g.L, 0, Math.PI * 2); c.stroke(); c.globalAlpha = 1;
    this.P.forEach(drawOre);
  } else if (this.kind === 'disc') {
    c.fillStyle = body; c.strokeStyle = ink; c.lineWidth = 3; c.beginPath(); c.arc(g.cx, g.cy, g.R, 0, Math.PI * 2); c.fill(); c.stroke();
    c.lineWidth = 1.4; c.strokeStyle = steel;
    for (var s2 = 0; s2 < 24; s2++) { var a2 = this.ang + s2 * Math.PI / 12; c.beginPath(); for (var u = 0; u <= 10; u++) { var rr2 = g.R * (0.22 + 0.78 * u / 10), aa = a2 + u * 0.06; if (u) c.lineTo(g.cx + rr2 * Math.cos(aa), g.cy + rr2 * Math.sin(aa)); else c.moveTo(g.cx + rr2 * Math.cos(aa), g.cy + rr2 * Math.sin(aa)); } c.stroke(); }
    c.fillStyle = paper; c.strokeStyle = ink; c.lineWidth = 2; c.beginPath(); c.arc(g.cx, g.cy, g.R * 0.16, 0, Math.PI * 2); c.fill(); c.stroke();
    this.P.forEach(function (p) { drawOre({ x: p.x, y: p.y, r: p.r * 0.9 }); });
  }
  this.fx.forEach(function (f) { var k = f.t / 0.45; c.globalAlpha = 1 - k; c.strokeStyle = bp ? '#ffd24a' : '#B08A1E'; c.lineWidth = 1.6; for (var s = 0; s < 6; s++) { var a = s * Math.PI / 3 + f.x; c.beginPath(); c.moveTo(f.x + Math.cos(a) * f.s * k * .5, f.y + Math.sin(a) * f.s * k * .5); c.lineTo(f.x + Math.cos(a) * f.s * (.4 + k), f.y + Math.sin(a) * f.s * (.4 + k)); c.stroke(); } c.globalAlpha = 1; });
};
MillAnim.prototype.mark = function (a, label, ink) {
  var g = this.geo, c = this.ctx, x1 = g.cx + (g.R - 2) * Math.cos(a), y1 = g.cy + (g.R - 2) * Math.sin(a), x2 = g.cx + (g.R + 28) * Math.cos(a), y2 = g.cy + (g.R + 28) * Math.sin(a);
  c.strokeStyle = ink; c.fillStyle = ink; c.lineWidth = 1.5; c.setLineDash([3, 3]); c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); c.setLineDash([]);
  c.font = '600 ' + (this.fs || 15) + 'px "ff-dax-pro", "Archivo Variable", sans-serif'; c.textAlign = Math.cos(a) > 0 ? 'left' : 'right'; c.fillText(label, x2 + (Math.cos(a) > 0 ? 4 : -4), y2 + 4);
};
MillAnim.prototype.dim = function (x1, y, x2, y2, label, ink) {
  var c = this.ctx; c.strokeStyle = ink; c.fillStyle = ink; c.lineWidth = 1.2;
  c.beginPath(); c.moveTo(x1, y); c.lineTo(x2, y); c.moveTo(x1, y - 5); c.lineTo(x1, y + 5); c.moveTo(x2, y - 5); c.lineTo(x2, y + 5); c.stroke();
  c.font = '600 ' + (this.fs || 15) + 'px "ff-dax-pro", "Archivo Variable", sans-serif'; c.textAlign = 'center'; c.fillText(label, (x1 + x2) / 2, y + 4 + (this.fs || 15));
};

/* ====================================================================
   Tamizadora animada: cada partícula se muestrea de la Rosin-Rammler
   calculada (x = x′·[−ln(1 − u)]^(1/n)) y queda retenida en el primer
   tamiz cuya abertura es menor que ella. Lo que se acumula en cada
   bandeja converge al % retenido de la tabla.
   ==================================================================== */
function SieveAnim(canvas) { this.cv = canvas; this.ctx = canvas.getContext('2d'); this.parts = []; this.t = 0; }
SieveAnim.prototype.resize = MillAnim.prototype.resize;
SieveAnim.prototype.configure = function (res) {
  this.res = res; this.rows = res.rows.slice(); this.resize(); this.parts = []; this.t = 0; this.done = 0; this.total = 360;
  this.counts = this.rows.map(function () { return 0; }); this.counts.push(0);
};
SieveAnim.prototype.sample = function () {
  var u = Math.random(); return this.res.x63 * Math.pow(-Math.log(1 - u), 1 / this.res.n);
};
SieveAnim.prototype.step = function (dt) {
  if (!this.W || !this.rows) return;
  this.t += dt;
  var n = this.rows.length + 1, top = 34, hTray = (this.H - top - 16) / n;
  if (this.done < this.total && Math.random() < 0.9) for (var k = 0; k < 3 && this.done < this.total; k++) { var x = this.sample(), lvl = this.rows.length; for (var i = 0; i < this.rows.length; i++) if (x >= this.rows[i].a) { lvl = i; break; } this.parts.push({ x: this.W * (0.22 + Math.random() * 0.4), y: top - 20 - Math.random() * 30, vy: 0, size: x, lvl: lvl, settled: false }); this.done++; }
  var self = this;
  this.parts.forEach(function (p) {
    if (p.settled) return;
    var floorY = top + (p.lvl + 1) * hTray - 6 - Math.min(hTray * 0.55, self.counts[p.lvl] * 0.18);
    p.vy += 900 * dt; p.y += p.vy * dt;
    if (p.y >= floorY) { p.y = floorY; p.settled = true; self.counts[p.lvl]++; }
  });
};
SieveAnim.prototype.draw = function () {
  var c = this.ctx, W = this.W, H = this.H; if (!W || !this.rows || this.virt) return;
  var bp = true, ink = bp ? '#e6eef7' : '#19222F';
  c.clearRect(0, 0, W, H); if (!bp) { c.fillStyle = '#fff'; c.fillRect(0, 0, W, H); }
  var n = this.rows.length + 1, top = 34, hTray = (H - top - 16) / n, shake = this.done < this.total || this.parts.some(function (p) { return !p.settled; }) ? Math.sin(this.t * 38) * 3 : 0;
  var x0 = W * 0.16 + shake, x1 = W * 0.70 + shake, col = this.res.mat.color, tot = Math.max(1, this.counts.reduce(function (a, b) { return a + b; }, 0));
  var lmin = Math.log(Math.max(5, this.res.x63 * 0.02)), lmax = Math.log(this.res.rows[0].hi), rpx = function (s) { var f = (Math.log(s) - lmin) / (lmax - lmin); return 1 + Math.max(0, Math.min(1, f)) * 5; };
  c.font = '600 ' + (this.fs || 15) + 'px "ff-dax-pro", "Archivo Variable", sans-serif';
  for (var i = 0; i < n; i++) {
    var yb = top + (i + 1) * hTray - 2;
    c.strokeStyle = ink; c.lineWidth = 2; c.beginPath(); c.moveTo(x0, yb - hTray + 6); c.lineTo(x0, yb); c.lineTo(x1, yb); c.lineTo(x1, yb - hTray + 6); c.stroke();
    if (i < n - 1) { c.setLineDash([2, 3]); c.lineWidth = 1; c.beginPath(); c.moveTo(x0, yb - 1); c.lineTo(x1, yb - 1); c.stroke(); c.setLineDash([]); }
    c.fillStyle = ink; c.textAlign = 'right'; c.fillText(i < n - 1 ? this.rows[i].m : 'Fondo', x0 - 10, yb - hTray / 2 + 4);
    c.textAlign = 'left'; c.fillStyle = bp ? '#c3d2e0' : '#525C64';
    var pct = 100 * this.counts[i] / tot, tgt = i < n - 1 ? this.rows[i].ret : this.res.fondo;
    c.fillText(fmtN(pct, 1) + ' %', x1 + 12, yb - hTray / 2); c.fillText('tabla ' + fmtN(tgt, 1) + ' %', x1 + 12, yb - hTray / 2 + (this.fs || 15));
  }
  this.parts.forEach(function (p) { c.fillStyle = col; c.beginPath(); c.arc(p.x + shake, p.y, rpx(p.size), 0, Math.PI * 2); c.fill(); });
  c.fillStyle = ink; c.textAlign = 'left'; c.fillText('Muestra: ' + this.done + ' partículas', x0, 18);
};
export { MillAnim, SieveAnim };
