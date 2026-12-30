/* Las piezas en 3D que comparten todas las plantas: materiales, tubería con su líquido en marcha, bridas, válvulas,
   recipientes de vidrio y el visor con su luz, su cámara y sus botones. Una planta nueva se arma con estas piezas. */
import * as T from 'three';
import { OrbitControls } from '/classroom/vendor/three/OrbitControls.js';
export { T };

export const MAT = {
  cobre: new T.MeshStandardMaterial({ color: 0xc9793f, metalness: .92, roughness: .3 }),
  cobreOsc: new T.MeshStandardMaterial({ color: 0x9c5628, metalness: .9, roughness: .42 }),
  acero: new T.MeshStandardMaterial({ color: 0xb9c3cc, metalness: .85, roughness: .34 }),
  estructura: new T.MeshStandardMaterial({ color: 0x6d7a88, metalness: .35, roughness: .6 }),
  blanco: new T.MeshStandardMaterial({ color: 0xf1f4f7, metalness: .05, roughness: .45 }),
  oscuro: new T.MeshStandardMaterial({ color: 0x27323f, metalness: .4, roughness: .55 }),
  azul: new T.MeshStandardMaterial({ color: 0x3f86d8, metalness: .15, roughness: .4 }),
  amarillo: new T.MeshStandardMaterial({ color: 0xfff500, metalness: .05, roughness: .45 }),
  rojo: new T.MeshStandardMaterial({ color: 0xd2452f, metalness: .1, roughness: .45 }),
  vidrio: new T.MeshPhysicalMaterial({ color: 0xe8f2fa, transparent: true, opacity: .13, roughness: .08, metalness: 0, envMapIntensity: .8, side: T.DoubleSide, depthWrite: false })
};
export function liquido(color, op = .9) { return new T.MeshStandardMaterial({ color, transparent: op < 1, opacity: op, roughness: .3, metalness: 0, envMapIntensity: .22, emissive: color, emissiveIntensity: .16, toneMapped: false }); }
export function tenir(m, c) { m.color.setRGB(c[0] / 255, c[1] / 255, c[2] / 255, T.SRGBColorSpace); if (m.emissive) m.emissive.copy(m.color); }

export function malla(geo, mat, x = 0, y = 0, z = 0, sombra = true) {
  const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = sombra && !mat.transparent; m.receiveShadow = !mat.transparent; return m;
}
export const cil = (r, h, mat, x, y, z, n = 48) => malla(new T.CylinderGeometry(r, r, h, n), mat, x, y, z);
export const caja = (a, b, c, mat, x, y, z) => malla(new T.BoxGeometry(a, b, c), mat, x, y, z);
export const aro = (r, g, mat, x, y, z) => { const m = malla(new T.TorusGeometry(r, g, 12, 56), mat, x, y, z); m.rotation.x = Math.PI / 2; return m; };
export const torno = (pts, mat, x, y, z) => malla(new T.LatheGeometry(pts.map(p => new T.Vector2(p[0], p[1])), 56), mat, x, y, z);
export function abierto(r, h, mat, x, y, z) { const m = malla(new T.CylinderGeometry(r, r, h, 56, 1, true), mat, x, y, z, false); m.renderOrder = 3; return m; }

// una brida: dos discos con sus pernos
export function brida(r, x, y, z, eje = 'y', ri = r * .5) {
  const g = new T.Group(), n = 6;
  [.03, -.03].forEach(h => g.add(torno([[ri, -.025], [r, -.025], [r, .025], [ri, .025], [ri, -.025]], MAT.blanco, 0, h, 0)));
  for (let i = 0; i < n; i++) { const a = i / n * 2 * Math.PI; g.add(cil(.018, .17, MAT.acero, Math.cos(a) * r * .82, 0, Math.sin(a) * r * .82, 8)); }
  if (eje === 'x') g.rotation.z = Math.PI / 2; if (eje === 'z') g.rotation.x = Math.PI / 2;
  g.position.set(x, y, z); return g;
}
// una válvula de globo con su volante
export function valvula(x, y, z, r = .15, eje = 'y', lado = 1) {
  const g = new T.Group();
  g.add(malla(new T.SphereGeometry(r * 1.25, 24, 16), MAT.blanco), cil(r * .28, r * 3, MAT.acero, 0, r * 1.7, 0, 12));
  const v = new T.Group(); v.position.y = r * 3.1;
  v.add(aro(r * 1.15, r * .17, MAT.azul)); for (let i = 0; i < 3; i++) { const b = caja(r * 2.2, r * .13, r * .16, MAT.azul); b.rotation.y = i * Math.PI / 3; v.add(b); }
  g.add(v);
  if (eje === 'y') g.rotation.x = lado * Math.PI / 2;
  g.position.set(x, y, z); return g;
}
export function flecha(color, x, y, z, dir, s = 1) {
  const m = malla(new T.ConeGeometry(.12 * s, .32 * s, 24), color, x, y, z); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3(...dir).normalize()); return m;
}
// una carátula de manómetro o de termómetro; devuelve el grupo con su aguja en userData.aguja
export function caratula(x, y, z, r = .2, giro = 0) {
  const g = new T.Group(), d = cil(r, .07, MAT.blanco, 0, 0, 0, 40); d.rotation.x = Math.PI / 2;
  const borde = malla(new T.TorusGeometry(r, .022, 10, 40), MAT.acero); borde.position.z = .035;
  const ag = new T.Group(); ag.position.z = .045; ag.add(caja(.022, r * .8, .012, MAT.rojo, 0, r * .32, 0)); const c = cil(.028, .02, MAT.oscuro, 0, 0, 0, 16); c.rotation.x = Math.PI / 2; ag.add(c);
  for (let i = 0; i <= 6; i++) { const a = (i / 6 - .5) * 1.5 * Math.PI, m = caja(.012, r * .16, .008, MAT.oscuro, Math.sin(a) * r * .8, Math.cos(a) * r * .8, .038); m.rotation.z = -a; g.add(m); }
  g.add(d, borde, ag); g.position.set(x, y, z); g.rotation.y = giro; g.userData.aguja = ag; return g;
}

/* Una tubería: el eje pasa por los puntos con codos redondeados; lleva su líquido y unas gotas que se mueven con el
   caudal. poner({ color, n, vel }) dice de qué color va, cuántas gotas lleva y qué tan rápido. */
export function tuberia(puntos, o = {}) {
  const r = o.r || .075, rc = o.codo || r * 3.2, P = puntos.map(p => new T.Vector3(...p)), cv = new T.CurvePath();
  let a = P[0];
  for (let i = 1; i < P.length; i++) {
    const b = P[i], sig = P[i + 1];
    if (!sig) { cv.add(new T.LineCurve3(a, b)); break; }
    const d1 = b.clone().sub(a), d2 = sig.clone().sub(b), k = Math.min(rc, d1.length() * .49, d2.length() * .49);
    const e1 = b.clone().addScaledVector(d1.normalize(), -k), e2 = b.clone().addScaledVector(d2.normalize(), k);
    cv.add(new T.LineCurve3(a, e1)); cv.add(new T.QuadraticBezierCurve3(e1, b, e2)); a = e2;
  }
  const g = new T.Group(), L = cv.getLength(), seg = Math.max(40, Math.round(L * 26));
  const pared = o.pared || MAT.vidrio, m = liquido(0xffffff, o.op || .85);
  const fuera = malla(new T.TubeGeometry(cv, seg, r, 18), pared, 0, 0, 0, false); fuera.renderOrder = 4; g.add(fuera);
  const dentro = malla(new T.TubeGeometry(cv, seg, r * (o.lleno || .72), 14), m, 0, 0, 0, false); dentro.renderOrder = 2; g.add(dentro);
  const N = o.max || 60, gota = new T.InstancedMesh(new T.SphereGeometry(o.gota || r * .3, 10, 8), new T.MeshBasicMaterial({ color: o.gotaColor || 0xffffff }), N);
  gota.frustumCulled = false; gota.renderOrder = 5; g.add(gota);
  const M = new T.Matrix4(), V = new T.Vector3(), tabla = cv.getSpacedPoints(400);
  let fase = 0, n = 0, vel = 0;
  g.userData.tuberia = {
    L,
    poner(q) { if (q.color) tenir(m, q.color); if (q.n != null) n = Math.max(0, Math.min(N, Math.round(q.n * L))); if (q.vel != null) vel = q.vel; dentro.visible = q.vacio !== true; this.mover(0); },
    mover(dt) {
      fase = (fase + dt * vel / L) % 1;
      for (let i = 0; i < N; i++) {
        if (i >= n) { M.makeScale(0, 0, 0); gota.setMatrixAt(i, M); continue; }
        const u = (i / n + fase) % 1 * 400, k = Math.min(399, Math.floor(u)); V.lerpVectors(tabla[k], tabla[k + 1], u - k);
        const j = o.nube ? r * .55 : 0; M.makeTranslation(V.x + j * Math.sin(i * 12.9), V.y + j * Math.sin(i * 7.7), V.z + j * Math.cos(i * 4.3)); gota.setMatrixAt(i, M);
      }
      gota.instanceMatrix.needsUpdate = true;
    }
  };
  g.userData.tuberia.mover(0);
  return g;
}

// burbujas que suben dentro de un cilindro: { x, z, r, y0, y1 }
export function burbujas(n, tam, color = 0xffffff, op = .8) {
  const m = new T.InstancedMesh(new T.SphereGeometry(tam, 10, 8), new T.MeshBasicMaterial({ color, transparent: true, opacity: op }), n), M = new T.Matrix4(), S = [];
  for (let i = 0; i < n; i++) { const f = k => { const s = Math.sin(i * k + 3.1) * 43758.5; return s - Math.floor(s); }; S.push([Math.sqrt(f(127.1)), f(311.7) * 2 * Math.PI, f(74.7), .6 + .8 * f(19.3)]); }
  m.frustumCulled = false; m.renderOrder = 4; let t = 0;
  m.userData.mover = (dt, z, frac) => {
    t += dt * z.vel; const h = z.y1 - z.y0;
    for (let i = 0; i < n; i++) {
      if (i / n >= frac || h <= .02) { M.makeScale(0, 0, 0); m.setMatrixAt(i, M); continue; }
      const s = S[i], y = z.y0 + ((s[2] * h + t * s[3]) % h), k = 1; M.makeScale(k, k, k); M.setPosition(z.x + s[0] * z.r * Math.cos(s[1]), y, z.z + s[0] * z.r * Math.sin(s[1])); m.setMatrixAt(i, M);
    }
    m.instanceMatrix.needsUpdate = true;
  };
  return m;
}

/* El visor: luz, piso con sombra, cámara que se acomoda a la parte escogida, giro con el dedo o el ratón y la pieza que se
   señala. alSenalar(nombre, x, y) recibe la clave de la parte (userData.parte) o null. */
export class Visor {
  constructor(cv, o) {
    this.cv = cv; this.o = o; this.reducido = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const R = this.R = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true });
    R.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;
    R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.12;
    const E = this.escena = new T.Scene();
    E.environment = this.entorno();
    const sol = new T.DirectionalLight(0xffffff, 2.1); sol.position.set(-5, 11, 7); sol.castShadow = true;
    sol.shadow.mapSize.set(2048, 2048); const c = sol.shadow.camera; c.left = -9; c.right = 9; c.top = 11; c.bottom = -5; c.far = 32; sol.shadow.bias = -.0006; sol.shadow.normalBias = .02; sol.shadow.radius = 5;
    E.add(sol, new T.HemisphereLight(0xdcebf8, 0x2b3d50, .55));
    const piso = new T.Mesh(new T.PlaneGeometry(80, 80), new T.ShadowMaterial({ opacity: .38 })); piso.rotation.x = -Math.PI / 2; piso.receiveShadow = true; E.add(piso);
    this.cam = new T.PerspectiveCamera(27, 1, .1, 120); this.dir = new T.Vector3(...(o.dir || [-.42, .3, 1])).normalize();
    const K = this.K = new OrbitControls(this.cam, cv); K.enableDamping = !this.reducido; K.dampingFactor = .09; K.enablePan = false; K.minPolarAngle = .25; K.maxPolarAngle = 1.54; K.minDistance = 1.5; K.maxDistance = 46;
    cv.style.touchAction = 'pan-y'; K.enableZoom = !matchMedia('(pointer: coarse)').matches; K.zoomSpeed = .7;
    this.raiz = new T.Group(); E.add(this.raiz);
    this.rayo = new T.Raycaster(); this.sucio = true; this.vuelo = null; K.addEventListener('change', () => { this.sucio = true; }); K.addEventListener('start', () => { this.vuelo = null; });
    const senala = e => { const b = cv.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top; o.alSenalar(this.parteEn(x / b.width * 2 - 1, 1 - y / b.height * 2), x, y); };
    let q = 0; cv.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || e.buttons) return; const t = performance.now(); if (t - q < 40) return; q = t; senala(e); });
    let p0 = null; cv.addEventListener('pointerdown', e => { p0 = [e.clientX, e.clientY]; o.alSenalar(null); });
    cv.addEventListener('pointerup', e => { if (p0 && Math.hypot(e.clientX - p0[0], e.clientY - p0[1]) < 6) { senala(e); if (e.pointerType === 'mouse' && o.alPulsar) { const b = cv.getBoundingClientRect(), n = this.parteEn((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2); if (n) o.alPulsar(n); } } p0 = null; });
    cv.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') o.alSenalar(null); });
    new ResizeObserver(() => this.medir()).observe(cv.parentElement);
  }
  // el entorno que reflejan los metales y el vidrio: un cuarto con cuatro ventanales
  entorno() {
    const s = new T.Scene(), luz = (x, y, z, a, b, k) => { const m = new T.Mesh(new T.PlaneGeometry(a, b), new T.MeshBasicMaterial({ color: new T.Color(k, k, k), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
    s.add(new T.Mesh(new T.BoxGeometry(30, 30, 30), new T.MeshBasicMaterial({ color: 0x33475c, side: T.BackSide })));
    luz(-9, 6, 8, 7, 11, 7); luz(10, 5, 6, 4, 12, 4.5); luz(0, 13, 0, 14, 9, 4); luz(3, 4, -12, 16, 5, 1.6);
    const p = new T.PMREMGenerator(this.R), t = p.fromScene(s, .03).texture; p.dispose(); return t;
  }
  medir() {
    if (!this.raiz.children.length) { this.tam(); return; }
    if (this.tam() && this.vista) this.ver(this.vista, true, false);
  }
  // el tamaño del lienzo; devuelve si cambió
  tam() {
    const p = this.cv.parentElement, w = p.clientWidth, h = p.clientHeight; if (!w || !h || (this.w === w && this.h === h)) return false;
    this.w = w; this.h = h; this.R.setSize(w, h, false); this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); this.sucio = true; return true;
  }
  parteEn(x, y) {
    this.rayo.setFromCamera({ x, y }, this.cam);
    for (const h of this.rayo.intersectObjects(this.raiz.children, true)) { let q = h.object; if (q.isInstancedMesh) continue; while (q && !q.userData.parte) q = q.parent; if (q) return q.userData.parte; }
    return null;
  }
  poner(grupo) {
    this.raiz.children.slice().forEach(g => { this.raiz.remove(g); g.traverse(m => { if (m.geometry) m.geometry.dispose(); }); });
    this.raiz.add(grupo); this.sucio = true;
  }
  // la caja que encierra unas partes (una lista de claves) o, sin lista, toda la planta; lo que lleve userData.fuera no cuenta
  caja(partes) {
    const b = new T.Box3(), v = new T.Vector3(); this.raiz.updateMatrixWorld(true);
    this.raiz.traverse(m => {
      if (!m.isMesh || m.isInstancedMesh || m.visible === false) return; let q = m, f = m; while (f && !f.userData.fuera) f = f.parent; if (f) return; while (q && !q.userData.parte) q = q.parent;
      if (partes && (!q || !partes.includes(q.userData.parte))) return;
      m.geometry.computeBoundingBox(); const c = m.geometry.boundingBox; for (let i = 0; i < 8; i++) b.expandByPoint(v.set(i & 1 ? c.max.x : c.min.x, i & 2 ? c.max.y : c.min.y, i & 4 ? c.max.z : c.min.z).applyMatrix4(m.matrixWorld));
    });
    return b;
  }
  // acomoda la cámara para que unas partes llenen el recuadro. vista: { partes, dir, margen: { x, y }, alto }; ya: sin
  // vuelo; frente: desde la dirección de la vista (o la de la planta) y no desde donde se está mirando
  ver(vista, ya, frente) {
    this.vista = vista; const b = this.caja(vista.partes); if (b.isEmpty()) return;
    const c = b.getCenter(new T.Vector3()), dir = vista.dir ? new T.Vector3(...vista.dir).normalize() : frente || !this.listo ? this.dir.clone() : this.cam.position.clone().sub(this.K.target).normalize(); if (vista.alto) c.y += vista.alto;
    const cam = this.cam.clone(); cam.position.copy(c).add(dir); cam.lookAt(c); cam.updateMatrixWorld();
    const X = new T.Vector3().setFromMatrixColumn(cam.matrixWorld, 0), Y = new T.Vector3().setFromMatrixColumn(cam.matrixWorld, 1), ty = Math.tan(this.cam.fov * Math.PI / 360), tx = ty * this.cam.aspect, m = vista.margen || this.o.margen(vista);
    let d = 0; const v = new T.Vector3();
    for (let i = 0; i < 8; i++) { v.set(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z).sub(c); const z = v.dot(dir); d = Math.max(d, z + Math.abs(v.dot(X)) * m.x / tx, z + Math.abs(v.dot(Y)) * m.y / ty); }
    this.K.maxDistance = Math.max(46, d * 1.6); this.K.minDistance = Math.min(1.5, d * .3);
    const pos = c.clone().addScaledVector(dir, d); this.listo = true;
    if (ya || this.reducido) { this.cam.position.copy(pos); this.K.target.copy(c); this.K.update(); this.vuelo = null; this.sucio = true; return; }
    this.vuelo = { t: 0, p0: this.cam.position.clone(), c0: this.K.target.clone(), p1: pos, c1: c };
  }
  acercar(k) { const v = this.cam.position.clone().sub(this.K.target), d = Math.max(this.K.minDistance, Math.min(this.K.maxDistance, v.length() * k)); this.vuelo = { t: .35, p0: this.cam.position.clone(), c0: this.K.target.clone(), p1: this.K.target.clone().add(v.setLength(d)), c1: this.K.target.clone() }; }
  // un retrato quieto de la planta: acomodar() la deja en el estado que se quiere y grupo, si llega, la reemplaza
  retrato(w, h, vista, acomodar, grupo) {
    const { cam, K, R } = this, a = [cam.position.clone(), K.target.clone(), cam.aspect, this.vista, this.vuelo, this.listo, K.maxDistance, K.minDistance], suyos = this.raiz.children.slice();
    if (grupo) { suyos.forEach(g => this.raiz.remove(g)); this.raiz.add(grupo); } acomodar();
    R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); this.ver(vista, true, true); R.render(this.escena, cam);
    const c = document.createElement('canvas'); c.width = this.cv.width; c.height = this.cv.height; c.getContext('2d').drawImage(this.cv, 0, 0);
    if (grupo) { this.raiz.remove(grupo); grupo.traverse(m => { if (m.geometry) m.geometry.dispose(); }); suyos.forEach(g => this.raiz.add(g)); }
    [, , cam.aspect, this.vista, this.vuelo, this.listo, K.maxDistance, K.minDistance] = a; cam.position.copy(a[0]); K.target.copy(a[1]); R.setSize(this.w || w, this.h || h, false); cam.updateProjectionMatrix(); K.update(); this.sucio = true; return c;
  }
  // un punto de la planta en pixeles del recuadro; r lo corre hacia la derecha de quien mira, para salir del equipo
  pixel(x, y, z, r = 0) { const v = new T.Vector3(x, y, z).addScaledVector(new T.Vector3().setFromMatrixColumn(this.cam.matrixWorld, 0), r).project(this.cam), p = this.cv.parentElement; return { x: (v.x + 1) / 2 * p.clientWidth, y: (1 - v.y) / 2 * p.clientHeight, v: v.z < 1 }; }
  cuadro(dt) {
    if (this.vuelo) { const f = this.vuelo; f.t = Math.min(1, f.t + dt / .75); const e = f.t < .5 ? 4 * f.t ** 3 : 1 - Math.pow(-2 * f.t + 2, 3) / 2; this.cam.position.lerpVectors(f.p0, f.p1, e); this.K.target.lerpVectors(f.c0, f.c1, e); if (f.t >= 1) this.vuelo = null; this.sucio = true; }
    this.K.update();
    if (this.sucio) { this.sucio = false; this.R.render(this.escena, this.cam); return true; }
    return false;
  }
}

/* ════ Las piezas que comparten varias operaciones ════ */
Object.assign(MAT, {
  laton: new T.MeshStandardMaterial({ color: 0xd0a24a, metalness: .85, roughness: .34 }),
  concreto: new T.MeshStandardMaterial({ color: 0x74808c, metalness: 0, roughness: .95 }),
  motor: new T.MeshStandardMaterial({ color: 0x3d6fa8, metalness: .25, roughness: .5 }),
  caucho: new T.MeshStandardMaterial({ color: 0x1b232d, metalness: .05, roughness: .85 }),
  lamina: new T.MeshStandardMaterial({ color: 0xb9c3cc, metalness: .8, roughness: .36, side: T.DoubleSide }),
  corte: new T.MeshStandardMaterial({ color: 0xe9eef2, metalness: 0, roughness: .8 }),
  tela: new T.MeshStandardMaterial({ color: 0xe6dfca, metalness: 0, roughness: .95, side: T.DoubleSide }),
  naranja: new T.MeshStandardMaterial({ color: 0xff9a4a, metalness: .05, roughness: .5 })
});
const Vec = p => Array.isArray(p) ? new T.Vector3(...p) : p.clone();
// una barra cuadrada o una varilla redonda entre dos puntos
export function barra(p1, p2, g = .08, mat = MAT.estructura) { const a = Vec(p1), b = Vec(p2), m = caja(g, a.distanceTo(b), g, mat); m.position.copy(a).add(b).multiplyScalar(.5); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), b.sub(a).normalize()); return m; }
export function varilla(p1, p2, r = .03, mat = MAT.acero, n = 14) { const a = Vec(p1), b = Vec(p2), m = cil(r, a.distanceTo(b), mat, 0, 0, 0, n); m.position.copy(a).add(b).multiplyScalar(.5); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), b.sub(a).normalize()); return m; }
// una estructura de cuatro patas arriostradas con su plataforma: centro x, z; ancho a, fondo b; de y0 a y1
export function estructura(x, z, a, b, y0, y1, o = {}) {
  const g = new T.Group(), xs = [x - a / 2, x + a / 2], zs = [z - b / 2, z + b / 2], t = o.g || .08, h = y1 - y0; if (h < .05) return g;
  xs.forEach(i => zs.forEach(j => g.add(barra([i, y0, j], [i, y1, j], t), caja(t * 2.4, .04, t * 2.4, MAT.estructura, i, y0 + .02, j))));
  const n = Math.max(1, Math.round(h / (o.piso || 1.5)));
  for (let k = 1; k <= n; k++) { const y = y0 + h * k / n, w = y0 + h * (k - 1) / n; zs.forEach(j => { g.add(barra([xs[0], y, j], [xs[1], y, j], t)); if (h > .7) g.add(barra([xs[k % 2], w, j], [xs[1 - k % 2], y, j], t * .55)); }); xs.forEach(i => g.add(barra([i, y, zs[0]], [i, y, zs[1]], t))); }
  if (o.tapa !== false) g.add(caja(a + t, .05, b + t, MAT.estructura, x, y1 + .025, z)); return g;
}
/* Un tanque de vidrio con aros y base de acero. poner({ nivel, color }): el nivel es la altura del líquido sobre el fondo. */
export function tanque(o) {
  const g = new T.Group(), { x = 0, z = 0, y = 0, r = .8, h = 1.8 } = o, m = liquido(0x5b9be0, o.op || .82), mm = o.mat || MAT.acero;
  g.add(cil(r + .03, .07, mm, x, y - .035, z), abierto(r, h, MAT.vidrio, x, y + h / 2, z), aro(r, .035, mm, x, y, z), aro(r, .035, mm, x, y + h, z));
  if (o.tapa) g.add(torno([[r, 0], [r * .8, r * .14], [r * .4, r * .22], [.001, r * .24]], mm, x, y + h, z));
  const l = cil(r - .025, 1, m, x, y, z); l.renderOrder = 1; g.add(l);
  g.userData.tanque = { m, y, h, r, poner(q) { const v = Math.max(.01, Math.min(h - .02, q.nivel)); l.scale.y = v; l.position.y = y + v / 2; l.visible = q.nivel > .01; this.sup = y + v; if (q.color) tenir(m, q.color); } };
  return g;
}
/* Un motor eléctrico con el eje en x: aletas, tapas, caja de bornes y patas. Va centrado en x, y, z. */
export function motor(x, y, z, r, l, mat = MAT.motor) {
  const g = new T.Group(), eje = c => { c.rotation.z = Math.PI / 2; return c; };
  g.add(eje(cil(r * .9, l * .8, mat, 0, 0, 0)));
  for (let i = 0; i < 28; i++) { const a = i / 28 * 2 * Math.PI, f = caja(l * .74, r * .13, r * .035, mat, 0, Math.cos(a) * r * .93, Math.sin(a) * r * .93); f.rotation.x = a; g.add(f); }
  [-1, 1].forEach(s => g.add(eje(cil(r, l * .09, mat, s * l * .42, 0, 0)))); g.add(eje(cil(r * .96, l * .13, MAT.oscuro, l * .5, 0, 0)));
  g.add(caja(l * .3, r * .42, r * .6, mat, -l * .06, r * 1.08, 0)); [-1, 1].forEach(s => g.add(caja(l * .16, r * .3, r * 1.7, mat, s * l * .26, -r * .98, 0)));
  g.position.set(x, y, z); return g;
}
/* Una tubería que cambia de color a lo largo: pintar(u => [r, g, b]) con u de 0 a 1 desde el primer punto. */
export function pintarTubo(t, f) {
  const m = t.children[1], g = m.geometry, n = g.attributes.position.count, uv = g.attributes.uv; let c = g.attributes.color;
  if (!c) { c = new T.BufferAttribute(new Float32Array(n * 3), 3); g.setAttribute('color', c); m.material = new T.MeshStandardMaterial({ vertexColors: true, roughness: .35, metalness: 0, envMapIntensity: .25, toneMapped: false, emissive: 0x222b33 }); }
  const K = new T.Color(); let ua = -1; for (let i = 0; i < n; i++) { const u = uv.getX(i); if (u !== ua) { const q = f(u); K.setRGB(q[0] / 255, q[1] / 255, q[2] / 255, T.SRGBColorSpace); ua = u; } c.setXYZ(i, K.r, K.g, K.b); } c.needsUpdate = true;
}
// una rampa de color: [[0, [r, g, b]], …, [1, [r, g, b]]]
export function rampa(P) { return v => { v = Math.max(P[0][0], Math.min(P.at(-1)[0], v)); for (let i = 1; i < P.length; i++) if (v <= P[i][0]) { const a = P[i - 1], b = P[i], f = (v - a[0]) / (b[0] - a[0]); return a[1].map((q, k) => q + (b[1][k] - q) * f); } return P.at(-1)[1]; }; }
export const degradado = P => 'linear-gradient(90deg,' + P.map(q => `rgb(${q[1].map(Math.round)}) ${Math.round(100 * (q[0] - P[0][0]) / (P.at(-1)[0] - P[0][0]))}%`).join(',') + ')';
/* Muchos granos o gotas iguales: poner(i, x, y, z, escala, giro) y al final listo(). */
export function granos(n, geo, mat) {
  const m = new T.InstancedMesh(geo, mat, n), M = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), S = new T.Vector3(), V = new T.Vector3(), C = new T.Color(); m.frustumCulled = false; m.castShadow = !mat.transparent;
  m.userData = { n, poner(i, x, y, z, s = 1, a = 0, b = 0, c = 0) { E.set(a, b, c); M.compose(V.set(x, y, z), Q.setFromEuler(E), typeof s === 'number' ? S.set(s, s, s) : S.set(...s)); m.setMatrixAt(i, M); }, quitar(i) { M.makeScale(0, 0, 0); m.setMatrixAt(i, M); }, color(i, c) { m.setColorAt(i, C.setRGB(c[0] / 255, c[1] / 255, c[2] / 255, T.SRGBColorSpace)); }, listo() { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; } };
  return m;
}
// un número entre 0 y 1 que siempre es el mismo para el mismo grano
export const azar = (i, k = 1) => { const s = Math.sin(i * 127.1 * k + 311.7 * k) * 43758.5453; return s - Math.floor(s); };
// una curva sólida (una línea de energía, un cable); a trazos si se pide
export function linea(puntos, r, mat, trazo) {
  const g = new T.Group(), P = puntos.map(Vec); let falta = 0, pinta = true;
  for (let i = 1; i < P.length; i++) {
    const a = P[i - 1], b = P[i], L = a.distanceTo(b); if (L < 1e-4) continue; if (!trazo) { g.add(varilla(a, b, r, mat, 8)); continue; }
    let s = 0; while (s < L - 1e-6) { const d = Math.min(L - s, trazo - falta); if (pinta) g.add(varilla(a.clone().lerp(b, s / L), a.clone().lerp(b, (s + d) / L), r, mat, 6)); s += d; falta += d; if (falta >= trazo - 1e-6) { falta = 0; pinta = !pinta; } }
  }
  g.traverse(m => { m.castShadow = false; }); return g;
}

/* La bomba centrífuga de succión axial, con el eje en x: la succión llega por −x y la descarga sale hacia arriba. La tapa de
   la voluta es de vidrio para ver el impulsor. Las medidas van en radios del impulsor más grande que cabe en la carcasa.
   poner({ rel, n, vel, giro, cav, colores }): rel, el impulsor puesto frente al más grande; n, cuántas gotas (0 a 1); vel, qué
   tan rápido van; giro, en radianes por segundo; cav, de 0 a 1; colores(r, voluta), el color del líquido. */
export function bomba(o = {}) {
  const g = new T.Group(), b = .44, vN = 1.95, r0 = .34, rEje = .1, rV = f => 1.08 + .5 * f / (2 * Math.PI), eje = c => { c.rotation.z = Math.PI / 2; return c; }, base = 1.95;
  // el contorno de la voluta en el plano (z, y), visto desde la succión: crece en el sentido del giro
  const C = []; for (let i = 6; i <= 96; i++) { const f = i / 96 * 2 * Math.PI, r = rV(f); C.push([r * Math.cos(f), r * Math.sin(f)]); } C.push([1.58, vN], [1.06, vN], [1.06, .5]);
  const forma = k => { const s = new T.Shape(); C.forEach((p, i) => { const c = [1.32, 1], q = p[1] > 1.5 ? [c[0] + (p[0] - c[0]) * k, p[1]] : [p[0] * k, p[1] * k]; i ? s.lineTo(...q) : s.moveTo(...q); }); return s; };
  // de (z, y) a la escena: la extrusión, que crece en +z, se acuesta sobre x
  const plano = (geo, mat, x) => { const m = malla(geo, mat); m.rotation.y = -Math.PI / 2; m.scale.x = 1; m.position.x = x; return m; };
  const ext = (s, h) => { const e = new T.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: 12 }); return e; };
  const car = new T.Group(); car.userData.parte = o.parte || 'bomba'; g.add(car);
  car.add(plano(ext(forma(1.03), .1), MAT.motor, b / 2 + .1));
  const borde = [...C, C[0]].map(p => [-b / 2, p[1] * 1.02, p[0] * 1.02]); car.add(linea(borde, .04, MAT.motor)); 
  const vid = plano(ext(forma(1.02), b), MAT.vidrio, b / 2); vid.renderOrder = 4; vid.castShadow = false; car.add(vid);
  // la boquilla de succión y la de descarga
  car.add(eje(abierto(r0 + .03, .5, MAT.vidrio, -b / 2 - .25, 0, 0)), brida(r0 + .2, -b / 2 - .5, 0, 0, 'x', r0 + .02));
  const nz = 1.32; car.add(brida(.42, 0, vN + .03, nz));
  // el líquido, con un color por radio
  const geoL = ext(forma(.96), b * .62), mL = new T.MeshStandardMaterial({ vertexColors: true, transparent: true, opacity: .5, roughness: .4, toneMapped: false, emissive: 0x18222c, depthWrite: false }); geoL.setAttribute('color', new T.BufferAttribute(new Float32Array(geoL.attributes.position.count * 3), 3));
  const liq = plano(geoL, mL, b * .31); liq.castShadow = false; liq.renderOrder = 1; car.add(liq); const mS = liquido(0x5b9be0, .7), suc = eje(cil(r0, .55, mS, -b / 2 - .24, 0, 0)); suc.renderOrder = 1; car.add(suc);
  // el impulsor: la tapa de atrás, seis álabes curvados hacia atrás y la tuerca del ojo
  const imp = new T.Group(); imp.userData.parte = o.impulsor || 'impulsor'; g.add(imp); const giro = new T.Group(); imp.add(giro); let alab = null, rImp = 0;
  function impulsor(rel) {
    if (Math.abs(rel - rImp) < 1e-3) return; rImp = rel; giro.children.slice().forEach(c => { c.traverse(m => m.geometry && m.geometry.dispose()); giro.remove(c); });
    giro.add(eje(cil(rel, .05, MAT.laton, b * .3, 0, 0, 64)), eje(cil(.15, .3, MAT.laton, 0, 0, 0, 24)), eje(malla(new T.SphereGeometry(.15, 20, 12), MAT.laton, -.15, 0, 0)));
    const s = new T.Shape(), n = 22, tb = 1.75, P = [], cr = .028; for (let i = 0; i <= n; i++) { const r = .4 + (rel - .4) * i / n, f = -Math.log(r / .4) * tb; P.push([r, f]); }
    P.forEach(([r, f], i) => { const q = [(r) * Math.cos(f + cr / r), r * Math.sin(f + cr / r)]; i ? s.lineTo(...q) : s.moveTo(...q); }); P.slice().reverse().forEach(([r, f]) => s.lineTo(r * Math.cos(f - cr / r), r * Math.sin(f - cr / r)));
    const ge = ext(s, b * .46); for (let k = 0; k < 6; k++) { const a = new T.Group(), v = plano(ge, MAT.laton, b * .28); a.add(v); a.rotation.x = -k * Math.PI / 3; giro.add(a); }
  }
  // el eje, la caja de rodamientos, el acople y el motor sobre su base
  const acc = new T.Group(); acc.userData.parte = o.motor || 'motor'; g.add(acc); const xm = 3.15 + (o.lm || 1.7) / 2;
  acc.add(eje(cil(rEje, 2.6, MAT.acero, 1.6, 0, 0, 20)), eje(torno([[.62, 0], [.62, .12], [.34, .3], [.3, 1.15], [.38, 1.2], [.38, 1.3], [.16, 1.34]], MAT.motor, b / 2 + .1, 0, 0)));
  acc.children[1].rotation.z = -Math.PI / 2; const ac = new T.Group(); ac.position.x = 2.15; [-.16, .16].forEach(d => ac.add(eje(cil(.27, .14, MAT.acero, d, 0, 0, 28)))); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; ac.add(eje(cil(.035, .5, MAT.oscuro, 0, Math.cos(a) * .2, Math.sin(a) * .2, 8))); } acc.add(ac);
  const guarda = malla(new T.CylinderGeometry(.42, .42, .8, 30, 1, true, Math.PI * .5, Math.PI), MAT.amarillo.clone(), 2.15, 0, 0); guarda.material.side = T.DoubleSide; guarda.rotation.z = Math.PI / 2; guarda.rotation.order = 'XYZ'; acc.add(guarda);
  acc.add(motor(xm, 0, 0, o.rm || .72, o.lm || 1.7), caja(xm + 1.4, .16, 1.9, MAT.estructura, (xm + 1.4) / 2 - .35, -base + .08, .15));
  acc.add(caja(.5, base - 1.2, .5, MAT.motor, .95, -(base + 1.0) / 2 + .24, 0), caja(.9, base - (o.rm || .72) - .22, 1.2, MAT.estructura, xm, -(base + (o.rm || .72)) / 2 - .02, 0)); car.add(caja(.42, .5, .9, MAT.motor, .1, -base + .35, 0));
  // las gotas: entran por el ojo, giran con el impulsor, dan la vuelta a la voluta y suben por la garganta
  const N = o.gotas || 130, got = granos(N, new T.SphereGeometry(.042, 8, 6), new T.MeshBasicMaterial({ color: 0xffffff })), bur = granos(90, new T.SphereGeometry(.05, 10, 8), new T.MeshBasicMaterial({ color: 0xffe9e0 })); got.renderOrder = 5; bur.renderOrder = 6; g.add(got); giro.add(bur);
  const q = { n: 1, vel: 1, giro: 0, cav: 0, rel: 0 }; let t = 0;
  const camino = (a0, s) => {   // s: 0 a 1 en la boquilla, 1 a 2 en el impulsor, después la voluta, de φ0 a 2π, y la garganta
    if (s < 1) return [-b / 2 - .5 + .5 * s, .2 * Math.sin(a0) * (1 + .5 * s), .2 * Math.cos(a0) * (1 + .5 * s)];
    if (s < 2) { const u = s - 1, r = .3 + (rImp - .3) * u, a = a0 + 2.1 * u; return [-.12 + .1 * u, r * Math.sin(a), r * Math.cos(a)]; }
    const a = (a0 + 2.1) % (2 * Math.PI), f0 = a < .2 ? a + 2 * Math.PI : a, L1 = (2 * Math.PI - f0) / 2.1, u = s - 2; let f = f0 + u * 2.1; if (u < L1) { const r = (Math.max(1, rImp) + rV(Math.min(f, 2 * Math.PI))) / 2 + .02, k = Math.min(1, u * 3), R1 = rImp + (r - rImp) * k; return [0, R1 * Math.sin(f), R1 * Math.cos(f)]; }
    const y = (u - L1) * 2.6; return y > vN ? null : [0, y, 1.3];
  };
  g.userData.bomba = {
    succion: [-b / 2 - .53, 0, 0], descarga: [0, vN + .06, nz], base, ojo: [-b / 2, 0, 0], xm, giro,
    poner(e) {
      Object.assign(q, e); if (e.rel) impulsor(e.rel);
      if (e.colores) { const p = geoL.attributes.position, c = geoL.attributes.color, K = new T.Color(); for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), r = Math.hypot(x, y), z = e.colores(r, r > 1.02 || y > 1); K.setRGB(z[0] / 255, z[1] / 255, z[2] / 255, T.SRGBColorSpace); c.setXYZ(i, K.r, K.g, K.b); } c.needsUpdate = true; tenir(mS, e.colores(0, false)); }
      this.mover(0);
    },
    mover(dt) {
      t += dt; giro.rotation.x -= dt * q.giro; ac.rotation.x -= dt * q.giro;
      for (let i = 0; i < N; i++) {
        if (i / N >= q.n) { got.userData.quitar(i); continue; } const a0 = azar(i, 1.7) * 2 * Math.PI, a = (a0 + 2.1) % (2 * Math.PI), fin = 2 + (2 * Math.PI - (a < .2 ? a + 2 * Math.PI : a)) / 2.1 + vN / 2.6;
        const P = camino(a0, (azar(i, 3.1) * fin + t * q.vel) % fin); if (P) got.userData.poner(i, P[0], P[1], P[2]); else got.userData.quitar(i);
      } got.userData.listo();
      for (let i = 0; i < 90; i++) { const u = (azar(i, 2.3) + t * (.5 + .5 * azar(i, 5.1))) % 1; if (i / 90 >= q.cav) { bur.userData.quitar(i); continue; } const k = i % 6, r = .36 + .34 * u, a = -k * Math.PI / 3 + 0 - Math.log(r / .4) * 1.75 + .16; bur.userData.poner(i, -.1 + .12 * azar(i, 7.7), r * Math.sin(a), r * Math.cos(a), (.5 + azar(i, 9.1)) * (u < .7 ? .4 + u : 3.7 * (1 - u))); } bur.userData.listo();
    }
  };
  impulsor(1); return g;
}

/* Una sección de empaque estructurado: láminas corrugadas a 45°, con el pliegue cruzado de una a la siguiente.
   R, el radio; h, la altura; per, el período de la corrugación; alto, el del pliegue. */
export function laminas(R, h, per, alto) {
  const P = [], N = [], n = Math.floor(2 * R / alto), corta = (Q, u0, dir, s) => { const o = []; for (let i = 0; i < Q.length; i++) { const a = Q[i], b = Q[(i + 1) % Q.length], da = dir * (a[0] + s * a[1] - u0), db = dir * (b[0] + s * b[1] - u0); if (da >= 0) o.push(a); if (da * db < 0) { const f = da / (da - db); o.push([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]); } } return o; };
  for (let k = 0; k < n; k++) {
    const z0 = -R + alto * (k + .5), w = Math.sqrt(Math.max(0, R * R - z0 * z0)); if (w < per * .6) continue; const s = k % 2 ? 1 : -1, d = per / 2, u0 = -w - (s < 0 ? h : 0), u1 = w + (s > 0 ? h : 0), i0 = Math.floor(u0 / d), i1 = Math.ceil(u1 / d), am = alto * .46;
    for (let i = i0; i < i1; i++) {
      let Q = [[-w, 0], [w, 0], [w, h], [-w, h]]; Q = corta(Q, i * d, 1, s); if (Q.length > 2) Q = corta(Q, (i + 1) * d, -1, s); if (Q.length < 3) continue;
      const sg = i & 1 ? 1 : -1, z = q => z0 + sg * am * (1 - 2 * ((q[0] + s * q[1]) / d - i)), g = sg * am * 2 / d, m = Math.hypot(g, s * g, 1), nn = [g / m, s * g / m, 1 / m];
      for (let j = 1; j < Q.length - 1; j++) [Q[0], Q[j], Q[j + 1]].forEach(q => { P.push(q[0], q[1], z(q)); N.push(...nn); });
    }
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(P), 3)); g.setAttribute('normal', new T.BufferAttribute(new Float32Array(N), 3)); return g;
}
export const matLamina = () => new T.MeshStandardMaterial({ color: 0xb9c3cc, metalness: .35, roughness: .42, side: T.DoubleSide, envMapIntensity: .7 });
