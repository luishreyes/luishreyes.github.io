/* Las piezas en 3D que comparten todas las plantas: materiales, tubería con su líquido en marcha, bridas, válvulas,
   recipientes de vidrio y el visor con su luz, su cámara y sus botones. Una planta nueva se arma con estas piezas. */
import * as T from 'three';
import { OrbitControls } from './OrbitControls.js';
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
export function brida(r, x, y, z, eje = 'y') {
  const g = new T.Group(), n = 6;
  g.add(cil(r, .05, MAT.blanco, 0, .03, 0, 32), cil(r, .05, MAT.blanco, 0, -.03, 0, 32));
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
    cv.addEventListener('pointerup', e => { if (p0 && Math.hypot(e.clientX - p0[0], e.clientY - p0[1]) < 6) senala(e); p0 = null; });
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
    const p = this.cv.parentElement, w = p.clientWidth, h = p.clientHeight; if (!w || !h) return;
    this.R.setSize(w, h, false); this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); this.sucio = true;
    if (this.vista) this.ver(this.vista, true);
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
  caja(vista) {
    const b = new T.Box3(), v = new T.Vector3(); this.raiz.updateMatrixWorld(true);
    this.raiz.traverse(m => {
      if (!m.isMesh || m.isInstancedMesh) return; let q = m; while (q && !q.userData.parte) q = q.parent;
      if (vista !== 'planta' && (!q || q.userData.parte !== vista) ) return;
      m.geometry.computeBoundingBox(); const c = m.geometry.boundingBox; for (let i = 0; i < 8; i++) b.expandByPoint(v.set(i & 1 ? c.max.x : c.min.x, i & 2 ? c.max.y : c.min.y, i & 4 ? c.max.z : c.min.z).applyMatrix4(m.matrixWorld));
    });
    return b;
  }
  // acomoda la cámara para que la parte llene el recuadro, mirando desde donde ya se mira (o desde el frente, si de = true)
  ver(vista, ya, frente) {
    this.vista = vista; const b = this.caja(vista); if (b.isEmpty()) return;
    const c = b.getCenter(new T.Vector3()), dir = frente || !this.listo ? this.dir.clone() : this.cam.position.clone().sub(this.K.target).normalize();
    const cam = this.cam.clone(); cam.position.copy(c).add(dir); cam.lookAt(c); cam.updateMatrixWorld();
    const X = new T.Vector3().setFromMatrixColumn(cam.matrixWorld, 0), Y = new T.Vector3().setFromMatrixColumn(cam.matrixWorld, 1), ty = Math.tan(this.cam.fov * Math.PI / 360), tx = ty * this.cam.aspect, m = this.o.margen ? this.o.margen(vista) : { x: 1.1, y: 1.1 };
    let d = 0; const v = new T.Vector3();
    for (let i = 0; i < 8; i++) { v.set(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z).sub(c); const z = v.dot(dir); d = Math.max(d, z + Math.abs(v.dot(X)) * m.x / tx, z + Math.abs(v.dot(Y)) * m.y / ty); }
    const pos = c.clone().addScaledVector(dir, d); this.listo = true;
    if (ya || this.reducido) { this.cam.position.copy(pos); this.K.target.copy(c); this.K.update(); this.vuelo = null; this.sucio = true; return; }
    this.vuelo = { t: 0, p0: this.cam.position.clone(), c0: this.K.target.clone(), p1: pos, c1: c };
  }
  acercar(k) { const v = this.cam.position.clone().sub(this.K.target), d = Math.max(this.K.minDistance, Math.min(this.K.maxDistance, v.length() * k)); this.vuelo = { t: .35, p0: this.cam.position.clone(), c0: this.K.target.clone(), p1: this.K.target.clone().add(v.setLength(d)), c1: this.K.target.clone() }; }
  // un punto de la planta en pixeles del recuadro; r lo corre hacia la derecha de quien mira, para salir del equipo
  pixel(x, y, z, r = 0) { const v = new T.Vector3(x, y, z).addScaledVector(new T.Vector3().setFromMatrixColumn(this.cam.matrixWorld, 0), r).project(this.cam), p = this.cv.parentElement; return { x: (v.x + 1) / 2 * p.clientWidth, y: (1 - v.y) / 2 * p.clientHeight, v: v.z < 1 }; }
  cuadro(dt) {
    if (this.vuelo) { const f = this.vuelo; f.t = Math.min(1, f.t + dt / .75); const e = f.t < .5 ? 4 * f.t ** 3 : 1 - Math.pow(-2 * f.t + 2, 3) / 2; this.cam.position.lerpVectors(f.p0, f.p1, e); this.K.target.lerpVectors(f.c0, f.c1, e); if (f.t >= 1) this.vuelo = null; this.sucio = true; }
    this.K.update();
    if (this.sucio) { this.sucio = false; this.R.render(this.escena, this.cam); return true; }
    return false;
  }
}
