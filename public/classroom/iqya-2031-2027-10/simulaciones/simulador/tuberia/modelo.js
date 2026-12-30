const salida = {};
(function () {
/* ====================================================================
   Explorador de Bernoulli · el modelo, alineado con los capítulos 10 y 11 del libro
   El balance de energía mecánica entre la superficie del tanque de succión y la llegada, con un tramo de succión y
   uno de descarga en serie: el agua de IAPWS-95 en tablas, los factores de fricción del libro (Colebrook, Haaland y
   Churchill; Swamee y Jain queda como del explorador), los K de la tabla 10.2 y de la tabla 13.3, la ampliación de
   la brida por Borda, el trazado del caso con su tramo alto, la bomba 2×3-8 del capítulo 11 (la del Explorador de
   bombas centrífugas), el motor y el NPSH con las reglas del capítulo 11. Lo que el libro no trae va marcado como del
   explorador. Funciones puras, en SI; no toca la página.
   ==================================================================== */
// la gravedad normal, 9,80665 m/s², la de las tablas del capítulo 10 (herramientas/linea-agua.py del libro)
var G = 9.80665;
// del trazado del caso (tabla 10.1 y figura 10.1): la succión sale del costado del tanque 1,5 m bajo su nivel y la
// descarga entrega 1 m bajo el nivel de llegada
var HT_S = 1.5, HT_D = 1.0;

/* ---------- propiedades de los fluidos ---------- */
function antoineKPa(A, B, C, T) { return Math.pow(10, A - B / (C + T)) * 0.133322; }
/* El agua del libro: IAPWS-95 (líquido saturado; la viscosidad, de IAPWS 2008), cada grado de 0 a 100 °C:
   [T (°C), pᵥ (kPa), ρ (kg/m³), μ (mPa·s)]. Es la tabla del Explorador de bombas centrífugas, que sale del archivo de
   tablas que el libro escribe con iapws 1.5.4 (herramientas/explorador-condensador/tablas.json). Se interpola ln pᵥ,
   ρ y ln μ con la temperatura. */
var AGUA = [[0,0.6112,999.98,1.7605],[1,0.6571,1000.0,1.7306],[2,0.706,1000.04,1.6731],[3,0.7581,1000.07,1.6187],[4,0.8135,1000.07,1.567],[5,0.8726,999.92,1.5183],[6,0.9354,999.89,1.4716],[7,1.0021,999.86,1.4272],[8,1.073,999.8,1.3848],[9,1.1483,999.74,1.3445],[10,1.2282,999.65,1.306],[11,1.313,999.56,1.2692],[12,1.4028,999.45,1.2341],[13,1.4981,999.33,1.2005],[14,1.599,999.2,1.1684],[15,1.7058,999.06,1.1376],[16,1.8188,998.9,1.1081],[17,1.9384,998.73,1.0798],[18,2.0647,998.55,1.0527],[19,2.1983,998.36,1.0267],[20,2.3393,998.16,1.0016],[21,2.4882,997.95,0.9776],[22,2.6453,997.73,0.9544],[23,2.8111,997.5,0.9321],[24,2.9858,997.25,0.9107],[25,3.1699,997.0,0.89],[26,3.3639,996.74,0.8701],[27,3.5681,996.47,0.8509],[28,3.783,996.19,0.8324],[29,4.0092,995.9,0.8145],[30,4.247,995.61,0.7972],[31,4.4969,995.3,0.7805],[32,4.7596,994.99,0.7644],[33,5.0354,994.66,0.7488],[34,5.3251,994.33,0.7337],[35,5.629,993.99,0.7191],[36,5.9479,993.64,0.705],[37,6.2823,993.29,0.6913],[38,6.6328,992.92,0.678],[39,7.0002,992.55,0.6652],[40,7.3849,992.17,0.6527],[41,7.7878,991.79,0.6406],[42,8.2096,991.4,0.6289],[43,8.6508,991.0,0.6175],[44,9.1124,990.59,0.6065],[45,9.595,990.17,0.5958],[46,10.0994,989.75,0.5853],[47,10.6265,989.32,0.5752],[48,11.177,988.89,0.5654],[49,11.7519,988.45,0.5558],[50,12.352,988.0,0.5465],[51,12.9781,987.54,0.5374],[52,13.6312,987.08,0.5286],[53,14.3123,986.61,0.5201],[54,15.0222,986.14,0.5117],[55,15.7621,985.66,0.5036],[56,16.5329,985.17,0.4957],[57,17.3356,984.68,0.488],[58,18.1714,984.18,0.4805],[59,19.0413,983.67,0.4732],[60,19.9464,983.16,0.466],[61,20.8879,982.64,0.4591],[62,21.867,982.12,0.4523],[63,22.8848,981.59,0.4456],[64,23.9426,981.06,0.4392],[65,25.0416,980.52,0.4329],[66,26.1831,979.97,0.4267],[67,27.3685,979.42,0.4207],[68,28.599,978.86,0.4149],[69,29.876,978.3,0.4091],[70,31.2009,977.73,0.4035],[71,32.5752,977.16,0.3981],[72,34.0003,976.58,0.3927],[73,35.4777,976.0,0.3875],[74,37.0089,975.41,0.3824],[75,38.5954,974.82,0.3774],[76,40.2388,974.22,0.3725],[77,41.9408,973.61,0.3677],[78,43.703,973.0,0.3631],[79,45.5269,972.39,0.3585],[80,47.4145,971.77,0.354],[81,49.3673,971.14,0.3497],[82,51.3871,970.51,0.3454],[83,53.4758,969.88,0.3412],[84,55.6351,969.24,0.3371],[85,57.867,968.59,0.3331],[86,60.1733,967.94,0.3291],[87,62.5559,967.29,0.3253],[88,65.0169,966.63,0.3215],[89,67.5581,965.96,0.3178],[90,70.1818,965.29,0.3142],[91,72.8898,964.62,0.3106],[92,75.6843,963.94,0.3071],[93,78.5675,963.26,0.3037],[94,81.5415,962.57,0.3004],[95,84.6085,961.88,0.2971],[96,87.7707,961.18,0.2939],[97,91.0304,960.48,0.2907],[98,94.39,959.77,0.2876],[99,97.8517,959.06,0.2846],[100,101.418,958.35,0.2816]];
function aguaEn(T, k) {
  var x = Math.max(0, Math.min(100, T)), i = Math.min(99, Math.floor(x)), f = x - i, a = AGUA[i][k], b = AGUA[i + 1][k];
  return k === 2 ? a + (b - a) * f : Math.exp(Math.log(a) + (Math.log(b) - Math.log(a)) * f);
}
function waterRho(T) { return aguaEn(T, 2); }          // kg/m³
function waterMu(T) { return aguaEn(T, 3) / 1000; }    // Pa·s
function waterPv(T) { return aguaEn(T, 1); }           // kPa
var GLY_T = [10, 20, 30, 40, 50, 60, 70, 80, 90, 100];
var GLY_MU = [3900, 1410, 612, 284, 142, 81.3, 50.6, 31.9, 21.3, 14.8]; // mPa·s, Segur y Oberstar (1951)
function glyMu(T) {
  if (T <= GLY_T[0]) return GLY_MU[0] / 1000;
  for (var i = 1; i < GLY_T.length; i++) if (T <= GLY_T[i]) {
    var t = (T - GLY_T[i - 1]) / (GLY_T[i] - GLY_T[i - 1]);
    return Math.exp(Math.log(GLY_MU[i - 1]) + t * (Math.log(GLY_MU[i]) - Math.log(GLY_MU[i - 1]))) / 1000;
  }
  return GLY_MU[GLY_MU.length - 1] / 1000;
}
// ISO VG 32 con Walther (ASTM D341) por dos puntos: 32 cSt a 40 °C, la del grado, y 86 cSt a 20 °C, la del ejemplo 10.7
// del libro; a 100 °C da 5,4 cSt, la de un aceite de índice de viscosidad cercano a 100
function oilNu(T) { var lg = 9.503710 - 3.735718 * Math.log10(T + 273.15); return Math.pow(10, Math.pow(10, lg)) - 0.7; } // cSt
var FLUIDS = [
  { id: 'agua', name: 'Agua', color: '#3F86D1', T: [1, 100], src: 'ρ y pᵥ: IAPWS-95, como el libro · μ: IAPWS 2008',
    props: function (T) { return { rho: waterRho(T), mu: waterMu(T), Pv: waterPv(T) }; },
    note: 'Agua de servicios y de proceso. La viscosidad cae a la tercera parte entre 20 y 80 °C; la presión de vapor sube de 2,3 a 47 kPa.' },
  { id: 'etanol', name: 'Etanol', color: '#8DB9E4', T: [0, 70], src: 'del explorador: ρ lineal · μ: Andrade · pᵥ: Antoine',
    props: function (T) { return { rho: 806.4 - 0.85 * T, mu: Math.exp(-5.702 + 1725 / (T + 273.15)) / 1000, Pv: antoineKPa(8.20417, 1642.89, 230.3, T) }; },
    note: 'Solvente de proceso de uso común. Muy volátil: a 40 °C su presión de vapor ya es 18 kPa, así que la succión se vuelve el punto crítico.' },
  { id: 'glicerina', name: 'Glicerina', color: '#D9B54E', T: [10, 100], src: 'del explorador: μ de Segur y Oberstar (1951)',
    props: function (T) { return { rho: 1261 - 0.62 * (T - 20), mu: glyMu(T), Pv: 0.0001 }; },
    note: 'Líquido newtoniano muy viscoso: a 20 °C es 1400 veces más viscoso que el agua. Útil para ver el flujo laminar y su perfil parabólico.' },
  { id: 'aceite', name: 'Aceite ISO VG 32', color: '#BF8F2A', T: [0, 100], src: 'ν: Walther (ASTM D341) por 32 cSt a 40 °C y los 86 cSt a 20 °C del ejemplo 10.7 · ρ: 857 kg/m³ a 20 °C, lineal, del explorador',
    props: function (T) { var rho = 857 - 0.63 * (T - 20); return { rho: rho, mu: oilNu(T) * rho / 1e6, Pv: 0.0001 }; },
    note: 'Aceite mineral ligero (grado ISO VG 32, típico de lubricación e hidráulica). Cae en flujo laminar o de transición en casi toda la escala de diseño.' },
  { id: 'acuoso', name: 'Solución acuosa caliente', color: '#D0913A', T: [20, 90], custom: 'mu', project: true, src: 'ρ y pᵥ del agua (IAPWS-95); μ a medir',
    props: function (T, s) { return { rho: waterRho(T) + 8, mu: s.pMu / 1000, Pv: waterPv(T) }; },
    note: 'Un líquido acuoso de proceso con algo de sólidos disueltos (≈ 1 %), como un extracto vegetal o un jarabe diluido, que se bombea caliente. Su densidad y su presión de vapor son las del agua a la misma temperatura; la viscosidad depende de lo que lleve disuelto y puede no ser newtoniana, así que el valor que se usa aquí es un dato de referencia que en un caso real se mide.' },
  { id: 'custom', name: 'Personalizado', color: '#6F9BC4', T: null, custom: 'all', src: 'propiedades del usuario',
    props: function (T, s) { return { rho: s.cRho, mu: Math.pow(10, s.cMuExp), Pv: s.cPv }; },
    note: 'Defina densidad, viscosidad y presión de vapor a la temperatura de proceso.' }
];

/* ---------- tubería: diámetros comerciales (ASME B36.10M, tabla 10.11 del libro; PVC según ASTM D1785) ---------- */
var NPS = [
  { n: '½', od: 21.3, s40: 15.80, s80: 13.87 }, { n: '¾', od: 26.7, s40: 20.93, s80: 18.85 },
  { n: '1', od: 33.4, s40: 26.64, s80: 24.31 }, { n: '1¼', od: 42.2, s40: 35.05, s80: 32.46 },
  { n: '1½', od: 48.3, s40: 40.89, s80: 38.10 }, { n: '2', od: 60.3, s40: 52.50, s80: 49.25 },
  { n: '2½', od: 73.0, s40: 62.71, s80: 59.00 }, { n: '3', od: 88.9, s40: 77.93, s80: 73.66 },
  { n: '4', od: 114.3, s40: 102.26, s80: 97.18 }, { n: '5', od: 141.3, s40: 128.19, s80: 122.25 },
  { n: '6', od: 168.3, s40: 154.05, s80: 146.33 }, { n: '8', od: 219.1, s40: 202.72, s80: 193.68 },
  { n: '10', od: 273.1, s40: 254.51, s80: 242.87 }, { n: '12', od: 323.9, s40: 303.23, s80: 288.90 }
];
// rugosidad absoluta equivalente, la de la tabla 10.6 del libro (White y Darby); el plástico, el vidrio y el inoxidable
// estirados van con el extremo bajo de 0,0015 a 0,002 mm, y el concreto con los dos extremos, alisado y rugoso
var MATS = [
  { id: 'pvc', name: 'PVC o plástico estirado', eps: 0.0015 },
  { id: 'vidrio', name: 'Vidrio', eps: 0.0015 },
  { id: 'inox', name: 'Acero inoxidable estirado', eps: 0.0015 },
  { id: 'acero', name: 'Acero comercial nuevo', eps: 0.046 },
  { id: 'galv', name: 'Acero galvanizado', eps: 0.15 },
  { id: 'fundidoA', name: 'Hierro fundido asfaltado', eps: 0.12 },
  { id: 'fundido', name: 'Hierro fundido nuevo', eps: 0.26 },
  { id: 'oxidoL', name: 'Acero con óxido ligero', eps: 0.3 },
  { id: 'oxidoG', name: 'Acero con óxido general', eps: 2.0 },
  { id: 'concretoA', name: 'Concreto alisado', eps: 0.04 },
  { id: 'concretoR', name: 'Concreto rugoso', eps: 2.0 }
];

/* ---------- accesorios ----------
   K: la columna de un K por accesorio de la tabla 10.2 del libro (Perry, tabla 6-4); la bola abierta, de
   Darby (tabla 7.3). La compuerta y la diafragma a medio abrir, de la tabla 13.3. Klam: los K laminares que da el libro a
   Re = 1000 (sección 10.12.6, Kittredge y Rowley), que el explorador usa en todo el laminar. Del explorador (expl): el codo
   a inglete, la bola a medio abrir (Munson), la válvula de pie con colador (Perry), la característica de la globo,
   K = K_abierta/x², y las Lₑ/D de Crane TP-410 para el método de la longitud equivalente. */
var FIT = [
  { id: 'codoR', name: 'Codo de 90° estándar', K: 0.75, Klam: 0.9, LeD: 30, kind: 'elbow' },
  { id: 'codoB', name: 'Codo de 90° de radio largo', K: 0.45, LeD: 20, kind: 'elbow' },
  { id: 'codoM', name: 'Codo de 90° a inglete', K: 1.1, LeD: 60, kind: 'elbow', expl: true },
  { id: 'codo45', name: 'Codo de 45°', K: 0.35, LeD: 16, kind: 'e45' },
  { id: 'teL', name: 'Te, paso directo', K: 0.4, LeD: 20, kind: 'tee' },
  { id: 'teR', name: 'Te, por la rama', K: 1.0, LeD: 60, kind: 'teeB' },
  { id: 'compuerta', name: 'Válvula de compuerta', K: 0.17, Klam: 1.2, LeD: 8, kind: 'gate', ops: [100, 75, 50, 25], Kop: { 100: 0.17, 75: 0.9, 50: 4.5, 25: 24 } },
  { id: 'bola', name: 'Válvula de bola', K: 0.065, LeD: 3, kind: 'ball', ops: [100, 67, 33], Kop: { 100: 0.065, 67: 5.5, 33: 210 } },
  { id: 'globo', name: 'Válvula de globo', K: 6.0, Klam: 11, LeD: 340, kind: 'globe', cont: true },
  { id: 'diafragma', name: 'Válvula de diafragma', K: 2.3, LeD: 120, kind: 'diaph', ops: [100, 75, 50, 25], Kop: { 100: 2.3, 75: 2.6, 50: 4.3, 25: 21 } },
  { id: 'check', name: 'Retención de bisagra', K: 2.0, Klam: 4, LeD: 100, kind: 'check' },
  { id: 'pie', name: 'Válvula de pie con colador', K: 15, LeD: 420, kind: 'foot', only: 's', expl: true }
];
// entradas desde el tanque: canto vivo 0,5 y bien redondeada 0,05, del libro (sección 10.4, Darby); la reentrante y la
// ligeramente redondeada son del explorador
var ENTR = [
  { id: 'reentrante', name: 'Reentrante', K: 0.8, expl: true },
  { id: 'aguda', name: 'Canto vivo', K: 0.5 },
  { id: 'ligera', name: 'Ligeramente redondeada', K: 0.12, expl: true },
  { id: 'redonda', name: 'Bien redondeada (r/D > 0,2)', K: 0.05 }
];
// las bridas de la 2×3-8 del capítulo 11: succión de 3 in (77,9 mm) y descarga de 2 in (52,5 mm)
var BRIDA = { s: 0.0779, d: 0.0525 };
// las velocidades de partida de la tabla 10.9 del libro (la regla de la sección 10.6 para los líquidos poco viscosos; la fila
// de los viscosos); el umbral de viscosidad, 10 mPa·s, es del explorador
var V_REC = { s: [1, 2], d: [1.5, 2.5], sVisc: [0.06, 0.25], dVisc: [0.15, 0.6], muVisc: 0.01 };
var IEC_MOTORS = [0.18, 0.25, 0.37, 0.55, 0.75, 1.1, 1.5, 2.2, 3, 4, 5.5, 7.5, 11, 15, 18.5, 22, 30, 37, 45, 55, 75, 90, 110, 132, 160, 200, 250, 315, 355, 400, 450, 500, 560, 630, 710, 800, 900, 1000];
var MODES = { diseno: 'Bomba por calcular', operacion: 'Bomba dada', gravedad: 'Sin bomba · por gravedad' };
var ARRS = { '1': 'una bomba', serie: 'dos bombas en serie', paralelo: 'dos bombas en paralelo' };
function modeName(s) { return s.mode === 'operacion' && s.pArr && s.pArr !== '1' ? 'Dos bombas en ' + s.pArr : MODES[s.mode]; }

function byId(list, id) { for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i]; return list[0]; }
function patmKPa(alt) { return 101.325 * Math.pow(1 - 2.25577e-5 * alt, 5.25588); } // atmósfera estándar (tabla 11.21)
function effK(ft, op) {
  if (ft.cont) { var x = Math.max(0.05, (op == null ? 100 : op) / 100); return ft.K / (x * x); }
  if (ft.Kop && op != null && ft.Kop[op] != null) return ft.Kop[op];
  return ft.K;
}
function effLeD(ft, op) { return ft.LeD * effK(ft, op) / ft.K; }
// el K de un accesorio en su tramo: en laminar, el laminar del libro si lo tiene y está abierto del todo
function Kde(o, t) { return t && t.reg === 'laminar' && o.ft.Klam != null && !(o.op != null && o.op < 100) ? o.ft.Klam : o.K; }

/* ---------- factor de fricción (sección 10.3 del libro) ---------- */
var RE_LAM = 2100, RE_TURB = 4000;
function fSwamee(Re, rr) { var d = Math.log10(rr / 3.7 + 5.74 / Math.pow(Re, 0.9)); return 0.25 / (d * d); }   // del explorador
function fHaaland(Re, rr) { var x = -1.8 * Math.log10(Math.pow(rr / 3.7, 1.11) + 6.9 / Re); return 1 / (x * x); } // ec. 10.9
function fColebrook(Re, rr) {                                                                                       // ec. 10.8
  var f = 0.02, it = 0;
  for (; it < 60; it++) {
    var x = -2 * Math.log10(rr / 3.7 + 2.51 / (Re * Math.sqrt(f))), fn = 1 / (x * x);
    if (Math.abs(fn - f) / fn < 1e-6) { f = fn; it++; break; }
    f = fn;
  }
  return { f: f, it: it };
}
function fChurchill(Re, rr) {                                                                                       // ec. 10.24, con Darcy
  var A = Math.pow(2.457 * Math.log(1 / (Math.pow(7 / Re, 0.9) + 0.27 * rr)), 16), B = Math.pow(37530 / Re, 16);
  return 8 * Math.pow(Math.pow(8 / Re, 12) + 1 / Math.pow(A + B, 1.5), 1 / 12);
}
function fTurb(Re, rr, corr) {
  if (corr === 'swamee') return fSwamee(Re, rr);
  if (corr === 'haaland') return fHaaland(Re, rr);
  if (corr === 'churchill') return fChurchill(Re, rr);
  return fColebrook(Re, rr).f;
}
// laminar hasta 2100, transición hasta 4000 y turbulento después (sección 10.2). En la transición Colebrook, Haaland y
// Swamee y Jain se usan como en turbulento, el lado seguro; Churchill vale en los tres regímenes y se usa en todos
function friction(Re, rr, corr) {
  if (!(Re > 0)) return { f: 0, reg: 'reposo', alpha: 1 };
  var reg = Re <= RE_LAM ? 'laminar' : (Re < RE_TURB ? 'transición' : 'turbulento');
  if (corr === 'churchill') return { f: fChurchill(Re, rr), reg: reg, alpha: reg === 'laminar' ? 2 : 1 };
  if (reg === 'laminar') return { f: 64 / Re, reg: reg, alpha: 2 };
  return { f: fTurb(Re, rr, corr), reg: reg, alpha: 1 };
}

/* ---------- trazado ---------- */
function pipeOf(s, idx, mat) {
  var p = NPS[Math.max(0, Math.min(NPS.length - 1, idx))];
  var D = (s.sch === 80 ? p.s80 : p.s40) / 1000;
  return { nps: p.n, od: p.od / 1000, D: D, A: Math.PI * D * D / 4, eps: mat.eps / 1000, rr: mat.eps / 1000 / D };
}
/* La succión sale del tanque, corre medio metro a la altura de la boquilla, baja o sube al eje de la bomba y sigue al
   eje hasta la bomba, como en el caso del libro. La descarga corre un tercio de su tramo horizontal al eje, sube y,
   con tramo alto, cruza por encima del tanque de llegada y baja dentro de él (el caso: 3 m, 13 de subida, 6 a 13 m de
   cota y 2 de bajada); sin tramo alto, sube o baja a la cota de la salida y corre a esa cota. */
function geometry(s) {
  var zn1 = s.z1 - HT_S, vS = Math.abs(zn1), LsE = Math.max(s.Ls, vS + 1), hS = LsE - vS;
  var jet = s.dest === 'chorro', zOut = jet ? s.z2 : s.z2 - HT_D;
  var alto = !jet && s.alto === 'si' && s.zA > Math.max(0, zOut) + 0.05 ? s.zA : null;
  var vD = alto != null ? alto : Math.abs(zOut), vD2 = alto != null ? alto - zOut : 0;
  var LdE = Math.max(s.Ld, vD + vD2 + 1), hD = LdE - vD - vD2;
  var hS1 = vS > 0.01 ? Math.min(0.5, hS / 2) : hS, hS2 = vS > 0.01 ? hS - hS1 : 0;
  var hD1, hD2;
  if (alto != null) { hD1 = hD / 3; hD2 = hD - hD1; } else { hD1 = vD > 0.01 ? Math.min(hD * 0.12, 4) : 0; hD2 = hD - hD1; }
  var segs = [], sd = LsE, zTop = alto != null ? alto : zOut;
  segs.push({ t: 's', kind: 'h', s0: 0, len: hS1, z0: zn1, z1: zn1 });
  if (vS > 0.01) { segs.push({ t: 's', kind: 'v', s0: hS1, len: vS, z0: zn1, z1: 0 }); segs.push({ t: 's', kind: 'h', s0: hS1 + vS, len: hS2, z0: 0, z1: 0 }); }
  if (vD > 0.01) { segs.push({ t: 'd', kind: 'h', s0: sd, len: hD1, z0: 0, z1: 0 }); sd += hD1; segs.push({ t: 'd', kind: 'v', s0: sd, len: vD, z0: 0, z1: zTop }); sd += vD; }
  segs.push({ t: 'd', kind: 'h', s0: sd, len: hD2, z0: zTop, z1: zTop }); sd += hD2;
  if (alto != null) segs.push({ t: 'd', kind: 'v', s0: sd, len: vD2, z0: alto, z1: zOut });
  var cornersS = vS > 0.01 ? [hS1, hS1 + vS] : [], cornersD = vD > 0.01 ? [LsE + hD1, LsE + hD1 + vD] : [];
  if (alto != null) cornersD.push(LsE + hD1 + vD + hD2);
  return { zn1: zn1, zOut: zOut, zA: alto, LsE: LsE, LdE: LdE, Ltot: LsE + LdE, segs: segs, cornersS: cornersS, cornersD: cornersD,
    clampS: s.Ls < vS + 1, clampD: s.Ld < vD + vD2 + 1, hS1: hS1, hD1: hD1, hD2: hD2, vS: vS, vD: vD, vD2: vD2 };
}
function zAt(geo, sv) {
  for (var i = 0; i < geo.segs.length; i++) { var g = geo.segs[i]; if (sv <= g.s0 + g.len + 1e-9) { var t = g.len > 0 ? (sv - g.s0) / g.len : 0; return g.z0 + (g.z1 - g.z0) * Math.max(0, Math.min(1, t)); } }
  return geo.segs[geo.segs.length - 1].z1;
}
/* los accesorios en su lugar: los codos en los cambios de dirección y los demás en planta; en la succión, la válvula de
   pie a la entrada y las demás en el tramo largo desde 1 m después del último codo, cada 0,8 m (el caso: la compuerta a
   2,0 m); en la descarga, la retención y la compuerta junto a la bomba, cada 0,8 m (el caso: 0,8 y 1,6 m), y las demás
   repartidas en el tramo alto o en el último (el caso: la globo a 19 m) */
function placeFittings(s, geo, which) {
  var cnt = s.fit[which] || {}, ops = s.op[which] || {}, out = [], elbows = [], other = [];
  FIT.forEach(function (ft) {
    if (ft.only && ft.only !== which) return;
    var n = cnt[ft.id] || 0;
    for (var i = 0; i < n; i++) (ft.kind === 'elbow' ? elbows : other).push({ ft: ft, op: ops[ft.id] });
  });
  var corners = which === 's' ? geo.cornersS : geo.cornersD;
  corners.forEach(function (sc) { if (elbows.length) { var e = elbows.shift(); e.s = sc; e.corner = true; out.push(e); } });
  var extraElbows = elbows.length;
  elbows.forEach(function (e) { e.plan = true; });
  if (which === 'd') {
    var near = [], far = [];
    other.forEach(function (o) { ((o.ft.kind === 'check' || o.ft.kind === 'gate') && geo.hD1 > 0 ? near : far).push(o); });
    near.sort(function (a, b) { return (a.ft.kind === 'check' ? 0 : 1) - (b.ft.kind === 'check' ? 0 : 1); });
    var paso = Math.min(0.8, geo.hD1 / (near.length + 1));
    near.forEach(function (o, i) { o.s = geo.LsE + paso * (i + 1); out.push(o); });
    far = far.concat(elbows);
    var fa = geo.LsE + geo.hD1 + geo.vD, fb = fa + geo.hD2;
    far.forEach(function (o, i) { o.s = fa + (fb - fa) * (i + 1) / (far.length + 1); out.push(o); });
  } else {
    var foot = other.filter(function (o) { return o.ft.kind === 'foot'; }), rest = other.filter(function (o) { return o.ft.kind !== 'foot'; }).concat(elbows);
    foot.forEach(function (o) { o.s = Math.min(0.2, geo.LsE / 4); out.push(o); });
    var a = geo.cornersS.length ? geo.hS1 + geo.vS : 0, b = geo.LsE, d0 = Math.min(1.0, (b - a) / (rest.length + 1)), st = Math.min(0.8, (b - a - d0) / Math.max(1, rest.length));
    rest.forEach(function (o, i) { o.s = Math.min(b - 0.1, a + d0 + st * i); out.push(o); });
  }
  out.forEach(function (o) { o.K = effK(o.ft, o.op); o.LeD = effLeD(o.ft, o.op); });
  out.sort(function (a, b) { return a.s - b.s; });
  return { list: out, extraElbows: extraElbows };
}
function sumFit(list, t) { var K = 0, LeD = 0; list.forEach(function (o) { K += Kde(o, t); LeD += o.LeD; }); return { K: K, LeD: LeD }; }

/* evaluación hidráulica de un tramo a un caudal */
function evalTramo(pipe, L, fits, Q, P, corr) {
  var v = Q / pipe.A, Re = P.rho * v * pipe.D / P.mu, fr = friction(Re, pipe.rr, corr), vh = v * v / (2 * G);
  var sf = sumFit(fits, fr);
  return { v: v, Re: Re, f: fr.f, reg: fr.reg, alpha: fr.alpha, vh: vh, L: L, D: pipe.D,
    hf: fr.f * L / pipe.D * vh, hmK: sf.K * vh, hmLe: fr.f * sf.LeD * vh, sumK: sf.K, sumLeD: sf.LeD };
}
/* las bridas de la bomba: en la descarga, del diámetro de la brida al del tubo (una ampliación: Borda, ec. 10.12, sobre
   la velocidad de la brida; una contracción: K = 0,5(1 − A₂/A₁), sobre la del tubo); en la succión, del tubo a la brida */
function transicion(dDe, dA) {
  if (Math.abs(dDe - dA) < 5e-4) return { K: 0, D: dA, tipo: '' };   // menos de medio milímetro: el mismo tubo
  if (dA > dDe) { var r = dDe * dDe / (dA * dA); return { K: (1 - r) * (1 - r), D: dDe, tipo: 'ampliación' }; }
  return { K: 0.5 * (1 - dA * dA / (dDe * dDe)), D: dA, tipo: 'reducción' };
}
// las bridas son las de la 2×3-8 del caso: cuentan con la bomba por calcular y con la 2×3-8 dada, no con la genérica
function conBridas(s) { return s.brida === 'si' && s.mode !== 'gravedad' && !(s.mode === 'operacion' && s.bomba !== 'carta'); }
function bridas(C, pS, pD) {
  if (!conBridas(C.s)) return { s: { K: 0, D: pS.D, tipo: '' }, d: { K: 0, D: pD.D, tipo: '' } };
  return { s: transicion(pS.D, BRIDA.s), d: transicion(BRIDA.d, pD.D) };
}
/* cabeza del sistema H(Q): todo lo que la bomba debe entregar para mover Q */
function sysCalc(C, Q, opt) {
  opt = opt || {};
  var ts = evalTramo(C.pS, C.geo.LsE, C.fitS, Q, C.P, C.corr);
  var dPipe = opt.pD || C.pD;
  var td = evalTramo(dPipe, C.geo.LdE, C.fitD, Q, C.P, C.corr);
  var br = bridas(C, C.pS, dPipe), vb = function (t) { var v = Q / (Math.PI * t.D * t.D / 4); return t.K * v * v / (2 * G); };
  var hbS = vb(br.s), hbD = vb(br.d);
  var useLe = (opt.minor || C.minor) === 'Le';
  var hmS = (useLe ? ts.hmLe : ts.hmK) + hbS, hmD = (useLe ? td.hmLe : td.hmK) + (opt.extraK || 0) * td.vh + hbD;
  var hent = C.Kent * ts.vh;
  var jet = C.dest === 'chorro';
  var hexit = jet ? 0 : td.alpha * td.vh;          // descarga sumergida: K = α
  var hkin = jet ? td.alpha * td.vh : 0;           // chorro libre: la energía cinética sale con el líquido
  var stat = (C.z2 - C.z1) + (C.P2 - C.P1) * 1000 / (C.P.rho * G);
  var hL = ts.hf + td.hf + hmS + hmD + hent + hexit;
  return { Q: Q, ts: ts, td: td, hmS: hmS, hmD: hmD, hbS: hbS, hbD: hbD, br: br, hent: hent, hexit: hexit, hkin: hkin, stat: stat, dz: C.z2 - C.z1,
    dp: (C.P2 - C.P1) * 1000 / (C.P.rho * G), hL: hL, hfs: ts.hf + hmS + hent, H: stat + hkin + hL };
}
function bisect(fn, lo, hi, it) { var flo = fn(lo); for (var i = 0; i < (it || 80); i++) { var m = 0.5 * (lo + hi), fm = fn(m); if ((fm > 0) === (flo > 0)) { lo = m; flo = fm; } else hi = m; } return 0.5 * (lo + hi); }

/* ---------- la bomba 2×3-8 del capítulo 11: el modelo del Explorador de bombas centrífugas, copiado tal cual ---------- */
var RHO_W = 998;
// la bomba lleva su propia g, 9,81 m/s², como el Explorador de bombas y la carta del capítulo 11
var BOMBA = (function () {
var G = 9.81;
// carcasa de referencia 2×3-8 (impulsor máximo de 8 pulgadas)
var REF = { D2max: 0.203, b2: 0.00931, beta2: 27, z: 6, D1: 0.080, dh: 0.025, kf: 56100, A: 19.6, Qsf: 0.01528, QL: 0.03, Cdf: 0.0025, Pm: 250, Rrec: 0.0095, tau: 0.92, Nref: 3500 };
var SIGMA = 1 - Math.sqrt(Math.sin(REF.beta2 * Math.PI / 180)) / Math.pow(REF.z, 0.7); // Wiesner
function gShock(t) { return (Math.sqrt(t * t + 0.04) - 0.2) / (Math.sqrt(1.04) - 0.2); }

/* ---------- bomba con agua ---------- */
function pumpW(N, D, cas) {
  var lam = cas.lam, w = N * Math.PI / 30, n = N / REF.Nref, Qsf = REF.Qsf * n * lam * lam * lam;
  var b2 = REF.b2 * lam, A2 = Math.PI * D * b2 * REF.tau, u2 = w * D / 2, tb2 = Math.tan(REF.beta2 * Math.PI / 180);
  var D1 = REF.D1 * lam, dh = REF.dh * lam, A1 = Math.PI / 4 * (D1 * D1 - dh * dh), r1 = 0.45 * D1, u1 = w * r1;
  var kf = REF.kf / Math.pow(lam, 4), Ash = REF.A * n * n * lam * lam, cdisk = RHO_W * Math.pow(w, 3) * Math.pow(D / 2, 5);
  function Hth(Q) { return (SIGMA * u2 * u2 - u2 * (Q / A2) / tb2) / G; }
  function H(Q) { return Hth(Q) - kf * Q * Q - Ash * gShock((Qsf - Q) / Qsf); }
  function P(Q) { var ht = Hth(Q), QL = REF.QL * Qsf * Math.sqrt(Math.max(ht, 0.1) / (93 * n * n * lam * lam)); return RHO_W * G * (Q + QL) * ht + REF.Cdf * cdisk + REF.Pm * Math.pow(n, 1.5) * lam * lam * lam + REF.Rrec * cdisk * Math.pow(Math.max(0, 1 - Q / Qsf), 1.5); }
  function eta(Q) { return Q > 0 ? Math.max(0, RHO_W * G * Q * H(Q) / P(Q)) : 0; }
  function npsh3(Q) { var c1 = Q / A1, w1s = c1 * c1 + u1 * u1, x = Q / Qsf; return (1.1 * c1 * c1 + 0.22 * w1s) / (2 * G) * (1 + 0.3 * Math.pow(Math.max(0, 0.6 - x) / 0.6, 2)); }
  // BEP por sección dorada
  var a = 0.2 * Qsf, b = 1.6 * Qsf, gr = 0.618034;
  for (var i = 0; i < 60; i++) { var c = b - gr * (b - a), d = a + gr * (b - a); if (eta(c) > eta(d)) b = d; else a = c; }
  var qB = 0.5 * (a + b);
  var qZ = bisect(function (q) { return H(q); }, Qsf * 0.5, Qsf * 3);
  return { N: N, D: D, cas: cas, lam: lam, w: w, n: n, Qsf: Qsf, u2: u2, u1: u1, A1: A1, A2: A2, tb2: tb2, r1: r1, r2: D / 2, D1: D1, dh: dh, b2: b2,
    Hth: Hth, H: H, P: P, eta: eta, npsh3: npsh3, qB: qB, hB: H(qB), eB: eta(qB), qZero: qZ, beta1B: Math.atan((Qsf / A1) / u1) * 180 / Math.PI };
}
/* ---------- corrección por viscosidad: ANSI/HI 9.6.7 ---------- */
function hiCorr(pw, nuCst) {
  // forma SI de la norma: Q en m³/h, H en m, ν en cSt, N en rpm (la de EE. UU., con GPM y pie, lleva 26,6)
  var Qh = pw.qB * 3600, Hm = pw.hB;
  var B = 16.5 * Math.sqrt(Math.max(nuCst, 0.01)) * Math.pow(Hm, 0.0625) / (Math.pow(Qh, 0.375) * Math.pow(pw.N, 0.25));
  if (B <= 1) return { B: B, CQ: 1, CHb: 1, Ce: 1, on: false, valid: true, CH: function () { return 1; } };
  var Bc = Math.min(B, 40), CQ = Math.pow(2.71, -0.165 * Math.pow(Math.log10(Bc), 3.15)), Ce = Math.pow(Bc, -0.0547 * Math.pow(Bc, 0.69));
  return { B: B, CQ: CQ, CHb: CQ, Ce: Ce, on: true, valid: B < 40, CH: function (Qw) { return 1 - (1 - CQ) * Math.pow(Math.max(Qw, 0) / pw.qB, 0.75); } };
}
/* ---------- bomba con el fluido del proceso ---------- */
function pumpF(pw, P, hi) {
  var rr = P.rho / RHO_W;
  return { pw: pw, hi: hi,
    H: function (Q) { var qw = Q / hi.CQ; return hi.CH(qw) * pw.H(qw); },
    eta: function (Q) { return hi.Ce * pw.eta(Q / hi.CQ); },
    P: function (Q) { var qw = Q / hi.CQ; return rr * hi.CQ * hi.CH(qw) / hi.Ce * pw.P(qw); },
    npsh3: function (Q) { return pw.npsh3(Q / hi.CQ); },
    qB: pw.qB * hi.CQ, hB: pw.hB * hi.CHb, eB: pw.eB * hi.Ce, qEnd: 1.3 * pw.qB * hi.CQ, qZero: pw.qZero * hi.CQ };
}
// caída de cabeza por cavitación: 3 % cuando NPSHa = NPSH3 (definición del ensayo)
function cavDrop(ratio) { if (!(ratio > 0)) return 1; if (ratio >= 1) return 0.03 * Math.exp(-(ratio - 1) * 7); return Math.min(1, 0.03 + 0.97 * Math.pow(1 - ratio, 0.8)); }
return { REF: REF, pumpW: pumpW, hiCorr: hiCorr, pumpF: pumpF, cavDrop: cavDrop };
})();
var REF = BOMBA.REF, pumpW = BOMBA.pumpW, hiCorr = BOMBA.hiCorr, pumpF = BOMBA.pumpF, cavDrop = BOMBA.cavDrop;
var CAS_M = { id: 'm', name: '2×3-8', lam: 1.0, nozS: 77.9, nozD: 52.5 };
/* El motor, con las reglas del capítulo 11 del libro (sección 11.16.1 y tabla 11.20):
   - Su eficiencia crece con el tamaño: la de la tabla 11.20 (Geankoplis), interpolada en línea recta con la potencia,
     que a 3 kW da el 83 % del ejemplo 11.2.
   - Su potencia nominal vale hasta 1000 m y 40 °C; más arriba se reduce. El libro interpola la tabla 3:7 de Atlas Copco
     (2019, p. 71) para Bogotá: 95 % con aire de menos de 30 °C y 89 % entre 30 y 40 °C. Aquí van esas dos columnas
     entre 1000 y 4000 m, sin pasar del 100 %, y el factor se redondea al punto entero, como lo da el libro.
   - Se escoge el tamaño IEC cuya potencia en el sitio cubre la mayor potencia al eje de la curva publicada, con la
     densidad del líquido. El factor de servicio, 1,15, queda de reserva y no entra en la selección. */
var ETA_MOTOR = [[0.5, 0.77], [2, 0.82], [5, 0.85], [20, 0.88], [50, 0.90], [100, 0.91], [500, 0.93]];
function etaMotor(kW) {
  var t = ETA_MOTOR; if (kW <= t[0][0]) return t[0][1];
  for (var i = 1; i < t.length; i++) if (kW <= t[i][0]) return t[i - 1][1] + (t[i][1] - t[i - 1][1]) * (kW - t[i - 1][0]) / (t[i][0] - t[i - 1][0]);
  return t[t.length - 1][1];
}
var ALT_MOTOR = { alt: [1000, 1500, 2000, 2500, 3000, 3500, 4000], frio: [100, 100, 100, 96, 92, 88, 82], tibio: [100, 97, 94, 90, 86, 82, 77] };
function factorAltitud(alt, aire) {
  var A = ALT_MOTOR.alt, c = ALT_MOTOR[aire === 'frio' ? 'frio' : 'tibio'], f = 100;
  if (alt > A[0]) { for (var i = 1; i < A.length; i++) if (alt <= A[i] || i === A.length - 1) { f = c[i - 1] + (c[i] - c[i - 1]) * (alt - A[i - 1]) / (A[i] - A[i - 1]); break; } }
  return Math.round(Math.min(100, f)) / 100;
}
/* la regla del margen de NPSH del libro (sección 11.9, ecuación 11.17, el mínimo de Gülich): el NPSH disponible tiene que ser por lo
   menos el mayor entre 1,25 NPSH3 y NPSH3 + 0,6 m */
function margenNPSH(n3) { return Math.max(1.25 * n3, n3 + 0.6); }
// el tamaño IEC más pequeño que, con el factor de la altitud, da por lo menos Pmax
function motorPick(Pmax, fAlt) { for (var i = 0; i < IEC_MOTORS.length; i++) if (IEC_MOTORS[i] * fAlt >= Pmax - 1e-9) return IEC_MOTORS[i]; return null; }

/* Las bombas con una misma interfaz: H1(q1, nn), la cabeza de una a su velocidad relativa nn; H(Q, nn), la del arreglo;
   eta(Q, nn); P1(q1, nn), la potencia al eje de una en kW; npsh3(q1, nn) si la bomba lo trae; qBn(nn), el caudal del
   punto de máxima eficiencia de una; qEnd(nn), el final de su curva publicada; Qmax(nn), el caudal del arreglo con cabeza cero;
   nFor(Q, H), la velocidad relativa que da H con Q. */
/* la genérica del explorador: H = H0·n² − a·Q², H0 = 1,25·H_BEP; η = η_BEP·(2x − x²), x = (Q/n)/Q_BEP. Dos bombas
   iguales (sección 11.8 del libro): en serie se suman las cabezas al mismo caudal; en paralelo, los caudales a la
   misma cabeza */
function pumpModel(s, P) {
  var qB = s.qB / 3600, H0 = 1.25 * s.hB, a = (H0 - s.hB) / (qB * qB), n = s.N / 100;
  var ns = s.pArr === 'serie' ? 2 : 1, np = s.pArr === 'paralelo' ? 2 : 1, rho = P ? P.rho : 1000;
  var H1 = function (Q, nn) { nn = nn == null ? n : nn; return H0 * nn * nn - a * Q * Q; };
  var eta1 = function (q1, nn) { nn = nn == null ? n : nn; var x = q1 / nn / qB; return Math.max(0, s.eB * (2 * x - x * x)); };
  return { tipo: 'generica', qB: qB, hB: s.hB, eB: s.eB, H0: H0, a: a, n: n, ns: ns, np: np, count: ns * np, H1: H1, npsh3: null,
    H: function (Q, nn) { return ns * H1(Q / np, nn); },
    eta: function (Q, nn) { return eta1(Q / np, nn); },
    P1: function (q1, nn) { return rho * G * q1 * Math.max(0, H1(q1, nn)) / Math.max(eta1(q1, nn), 0.05) / 1000; },
    qBn: function (nn) { return qB * (nn == null ? n : nn); },
    qEnd: function (nn) { return 1.3 * qB * (nn == null ? n : nn); },
    Qmax: function (nn) { nn = nn == null ? n : nn; return np * nn * Math.sqrt(H0 / a); },
    nFor: function (Q, H) { return Math.sqrt((H / ns + a * Math.pow(Q / np, 2)) / H0); } };
}
/* la 2×3-8 del caso a 1750 r/min con su impulsor (152 a 203 mm), con el líquido del proceso (la corrección de ANSI/HI
   9.6.7 si es viscoso); el variador la lleva a otra velocidad con el mismo modelo, como el Explorador de bombas */
function bombaCarta(s, P) {
  var D = Math.max(0.152, Math.min(0.203, s.D / 1000)), n = s.N / 100, ns = s.pArr === 'serie' ? 2 : 1, np = s.pArr === 'paralelo' ? 2 : 1, cache = {};
  function at(nn) {
    nn = nn == null ? n : nn;
    var k = nn.toFixed(5);
    if (!cache[k]) { var pw = pumpW(1750 * nn, D, CAS_M), hi = hiCorr(pw, P.nu * 1e6); cache[k] = pumpF(pw, P, hi); }
    return cache[k];
  }
  var b1 = at(1);
  var H1 = function (q1, nn) { return at(nn).H(q1); };
  return { tipo: 'carta', D: D, N0: 1750, qB: b1.qB, hB: b1.hB, eB: b1.eB, H0: b1.H(1e-9), n: n, ns: ns, np: np, count: ns * np, at: at, H1: H1,
    H: function (Q, nn) { return ns * H1(Q / np, nn); },
    eta: function (Q, nn) { return at(nn).eta(Q / np); },
    P1: function (q1, nn) { return at(nn).P(q1) / 1000; },
    npsh3: function (q1, nn) { return at(nn).npsh3(q1); },
    qBn: function (nn) { return at(nn).qB; },
    qEnd: function (nn) { return at(nn).qEnd; },
    Qmax: function (nn) { return np * at(nn).qZero; },
    nFor: function (Q, H) { return bisect(function (nn) { return ns * at(nn).H(Q / np) - H; }, 0.2, 1.6, 50); } };
}
function setup(s) {
  var fl = byId(FLUIDS, s.fluid), T = fl.T ? Math.max(fl.T[0], Math.min(fl.T[1], s.T)) : s.T;
  var P = fl.props(T, s); P.nu = P.mu / P.rho;
  var mat = byId(MATS, s.mat), geo = geometry(s);
  var pS = pipeOf(s, s.nS, mat), pD = pipeOf(s, s.nD, mat);
  var fs = placeFittings(s, geo, 's'), fd = placeFittings(s, geo, 'd');
  var ent = byId(ENTR, s.ent);
  var P2 = s.dest === 'chorro' ? 0 : s.P2, Patm = patmKPa(s.alt);
  return { s: s, fl: fl, T: T, P: P, mat: mat, geo: geo, pS: pS, pD: pD, fitS: fs.list, fitD: fd.list, extraS: fs.extraElbows, extraD: fd.extraElbows,
    ent: ent, Kent: ent.K, corr: s.corr, minor: s.minor, dest: s.dest, z1: s.z1, z2: s.z2, P1: s.P1, P2: P2, Patm: Patm,
    // la parte del NPSH disponible que no depende del caudal (ec. 11.16): (p0 − pv)/ρg + z0, con p0 la absoluta del tanque
    npsh0: (Patm + s.P1 - P.Pv) * 1000 / (P.rho * G) + s.z1 };
}
function H_of(C) { return function (Q) { return sysCalc(C, Q).H; }; }

/* perfil de energía a lo largo de la tubería (s en m de desarrollo) */
function R_PUMP_LAB(hA) { return hA > 0 ? 'Entrada de la bomba' : 'Punto bajo (z = 0)'; }
function buildProfile(C, sc, hA, extraEnd) {
  var P = C.P, rg = P.rho * G, geo = C.geo, pts = [], evs = [];
  var ts = sc.ts, td = sc.td, Ls = geo.LsE, Lt = geo.Ltot;
  var egl = C.z1 + C.P1 * 1000 / rg;
  function tr(sv) { return sv < Ls ? ts : td; }
  function push(sv, e, lab, kind, tt) { var t = tt || tr(sv), z = zAt(geo, sv); pts.push({ s: sv, z: z, egl: e, hgl: e - t.alpha * t.vh, lab: lab, kind: kind }); }
  pts.push({ s: 0, z: C.z1, egl: egl, hgl: egl, lab: 'Superficie del tanque 1', kind: 'start' });
  egl -= C.Kent * ts.vh; push(0, egl, 'Entrada (' + C.ent.name.toLowerCase() + ')', 'ent');
  evs.push({ s: 0, dh: C.Kent * ts.vh, lab: 'Entrada', kind: 'ent' });
  var events = [];
  C.fitS.forEach(function (o) { events.push({ s: o.s, o: o }); });
  events.push({ s: Ls, pump: true });
  C.fitD.forEach(function (o) { events.push({ s: o.s, o: o }); });
  geo.segs.forEach(function (g) { events.push({ s: g.s0, brk: true }); });
  events.sort(function (a, b) { return a.s - b.s || (a.pump ? 1 : 0) - (b.pump ? 1 : 0); });
  var useLe = C.minor === 'Le', cur = 0;
  function slope(sv) { var t = tr(sv); return t.f / t.D * t.vh; }
  events.forEach(function (ev) {
    if (ev.s > cur) { egl -= slope(cur + 1e-9) * (ev.s - cur); cur = ev.s; }
    if (ev.brk) { if (Math.abs(ev.s - Ls) > 1e-9) push(ev.s, egl, null, 'brk', ev.s < Ls ? ts : td); return; }
    if (ev.pump) {
      if (sc.hbS > 0) { push(Ls, egl, null, 'pre', ts); egl -= sc.hbS; push(Ls, egl, (sc.br.s.tipo === 'ampliación' ? 'Ampliación' : 'Reducción') + ' a la brida de succión', 'fit', ts); evs.push({ s: Ls, dh: sc.hbS, lab: 'Brida de succión', kind: 'brida' }); }
      push(Ls, egl, R_PUMP_LAB(hA), 'pin', ts);
      egl += hA;
      pts.push({ s: Ls, z: 0, egl: egl, hgl: egl - td.alpha * td.vh, lab: hA > 0 ? 'Salida de la bomba' : 'Eje de la bomba', kind: 'pout' });
      if (sc.hbD > 0) { egl -= sc.hbD; push(Ls, egl, (sc.br.d.tipo === 'ampliación' ? 'Ampliación' : 'Reducción') + ' de la brida de descarga', 'fit', td); evs.push({ s: Ls, dh: sc.hbD, lab: 'Brida de descarga', kind: 'brida' }); }
      return;
    }
    var t = tr(ev.s), dh = (useLe ? t.f * ev.o.LeD : Kde(ev.o, t)) * t.vh;
    push(ev.s, egl, null, 'pre');
    egl -= dh; push(ev.s, egl, ev.o.ft.name + (ev.o.plan ? ' (en planta)' : '') + (ev.o.op != null && ev.o.op < 100 ? ' al ' + fmtN(ev.o.op, 0) + ' %' : ''), 'fit');
    evs.push({ s: ev.s, dh: dh, lab: ev.o.ft.name, kind: ev.o.ft.kind, op: ev.o.op });
  });
  if (Lt > cur) { egl -= slope(cur + 1e-9) * (Lt - cur); cur = Lt; }
  if (extraEnd > 0) { push(Lt, egl, null, 'pre'); egl -= extraEnd; push(Lt, egl, 'Cabeza sobrante (debe estrangularse)', 'fit'); evs.push({ s: Lt, dh: extraEnd, lab: 'Cabeza sobrante', kind: 'excess' }); }
  push(Lt, egl, C.dest === 'chorro' ? 'Boquilla de descarga' : 'Salida al tanque 2', 'out');
  if (C.dest !== 'chorro') {
    egl -= td.alpha * td.vh;
    pts.push({ s: Lt, z: C.z2, egl: egl, hgl: egl, lab: 'Superficie del tanque 2', kind: 'end' });
    evs.push({ s: Lt, dh: td.alpha * td.vh, lab: 'Salida sumergida', kind: 'exit' });
  }
  pts.forEach(function (p) { p.pg = (p.hgl - p.z) * rg / 1000; p.pabs = p.pg + C.Patm; });
  return { pts: pts, evs: evs, closure: egl };
}

/* ---------- cálculo completo ---------- */
function compute(s) {
  var C = setup(s), P = C.P, rg = P.rho * G, Hs = H_of(C);
  var Qd = Math.pow(10, s.lQ) / 3600, mode = s.mode;
  var pm = s.bomba === 'carta' ? bombaCarta(s, P) : pumpModel(s, P);
  var Q = Qd, hA = 0, eta = s.eta, noFlow = false, op = null, excess = 0, drop = 0;
  var H0sys = Hs(1e-9);
  var npshaQ = function (q) { return C.npsh0 - sysCalc(C, q).hfs; };
  // la cabeza del arreglo con la cavitación de la 2×3-8 (la primera bomba del arreglo es la que puede cavitar)
  var Hbomba = function (q) {
    var q1 = q / pm.np, h1 = pm.H1(q1), dr = pm.npsh3 ? cavDrop(npshaQ(q) / pm.npsh3(q1)) : 0;
    return pm.ns === 2 ? h1 * (1 - dr) + h1 : h1 * (1 - dr);
  };
  if (mode === 'operacion') {
    var fn = function (q) { return Hbomba(q) - Hs(q); };
    if (fn(1e-7) <= 0) { noFlow = true; Q = 0; }
    else Q = bisect(fn, 1e-7, pm.Qmax());
    hA = noFlow ? 0 : Hbomba(Q); eta = noFlow ? 0 : pm.eta(Q);
    op = { Q: Q, H: hA };
    if (!noFlow && pm.npsh3) drop = cavDrop(npshaQ(Q) / pm.npsh3(Q / pm.np));
  } else if (mode === 'gravedad') {
    if (H0sys >= 0) { noFlow = true; Q = 0; }
    else { var hi = 0.001; while (Hs(hi) < 0 && hi < 50) hi *= 2; Q = bisect(Hs, 1e-9, hi); }
    hA = 0;
  } else {
    var hreq = Hs(Qd);
    if (hreq < 0) { excess = -hreq; hA = 0; } else hA = hreq;
  }
  var Qc = noFlow ? 1e-9 : Q;
  var sc = sysCalc(C, Qc);
  var prof = buildProfile(C, sc, noFlow ? 0 : hA, mode === 'diseno' ? excess : 0);
  function ptAt(kind) { for (var i = 0; i < prof.pts.length; i++) if (prof.pts[i].kind === kind) return prof.pts[i]; return null; }
  var pin = ptAt('pin'), pout = ptAt('pout');
  var minP = null; prof.pts.forEach(function (p) { if (p.kind === 'start' || p.kind === 'end') return; if (!minP || p.pabs < minP.pabs) minP = p; });
  // el NPSH disponible con la ecuación 11.16: (p0 − pv)/ρg + z0 − h_f,s
  var npsha = pin ? C.npsh0 - sc.hfs : null;
  // la potencia al eje con las ecuaciones 11.4 y 11.5: la hidráulica entre la eficiencia, la de la curva con la bomba
  // dada y la supuesta sin ella
  var nP = mode === 'operacion' ? pm.count : 1, Phyd = rg * Q * hA / 1000, Pshaft = 0;
  if (mode !== 'gravedad' && !noFlow && eta > 0) Pshaft = Phyd / eta;
  /* el motor con las reglas del capítulo 11 (sección 11.16.1 y tabla 11.20), como el Explorador de bombas centrífugas: el
     mínimo es el menor tamaño IEC que, con el factor de la altitud, cubre la mayor potencia al eje de la curva de cada
     bomba; el factor de servicio queda de reserva. Sin curva (la bomba por calcular), el explorador cubre la potencia del
     punto de diseño. El motor instalado es un dato del sistema (s.imotor, su lugar en la serie IEC; el caso lleva el de
     3,0 kW, como el libro): la potencia eléctrica y la eficiencia del motor salen de él */
  var motor = null;
  if (mode !== 'gravedad' && !noFlow) {
    var Pmax = 0, cubre = 'curva';
    if (mode === 'operacion') { var qe = pm.qEnd(); for (var i = 0; i <= 60; i++) Pmax = Math.max(Pmax, pm.P1(Math.max(qe * i / 60, 1e-7))); }
    else { Pmax = Pshaft; cubre = 'punto'; }
    var fAlt = factorAltitud(s.alt, s.aire), min = motorPick(Pmax, fAlt);
    var im = s.imotor == null ? (min ? IEC_MOTORS.indexOf(min) : IEC_MOTORS.length - 1) : Math.max(0, Math.min(IEC_MOTORS.length - 1, Math.round(s.imotor)));
    var kw = IEC_MOTORS[im], sitio = kw * fAlt, P1op = Pshaft / nP;
    motor = { kW: kw, min: min, fAlt: fAlt, Pmax: Pmax, cubre: cubre, sitio: sitio, reserva: sitio * s.FS, FS: s.FS, etaM: etaMotor(kw),
      ok: sitio >= Pmax - 1e-9, punto: sitio >= P1op - 1e-9, P1op: P1op };
  }
  var Pelec = motor && motor.etaM ? Pshaft / motor.etaM : 0;
  // el NPSH3 y la regla del margen (sección 11.9: el mayor entre 1,25 NPSH3 y NPSH3 + 0,6 m), con la 2×3-8
  var npsh3 = mode === 'operacion' && !noFlow && pm.npsh3 ? pm.npsh3(Q / pm.np) : null;
  var npshReq = npsh3 != null ? margenNPSH(npsh3) : null;
  var x = mode === 'operacion' && !noFlow ? (Q / pm.np) / pm.qBn() : null;
  var scd = sysCalc(C, Qd);
  var R = { s: s, C: C, P: P, fl: C.fl, T: C.T, mat: C.mat, geo: C.geo, pS: C.pS, pD: C.pD, mode: mode, Q: Q, Qd: Qd, noFlow: noFlow,
    sc: sc, scd: scd, hA: hA, H0sys: H0sys, eta: eta, Phyd: Phyd, Pshaft: Pshaft, Pelec: Pelec, motor: motor, prof: prof, pin: pin, pout: pout, minP: minP,
    npsha: npsha, npsh3: npsh3, npshReq: npshReq, drop: drop, x: x, excess: excess, pm: pm, op: op, Hs: Hs, Patm: C.Patm, rg: rg, nP: nP, npshaQ: npshaQ };
  R.thr = mode === 'operacion' ? throttleVsVfd(C, pm, Qd) : null;
  R.bridas = conBridas(s);
  R.etaE = mode === 'operacion' ? pm.eta(Qd, 1) : s.eta;
  R.sweep = diameterSweep(C, Qd, R.etaE);
  R.corrs = corrTable(sc.td.Re, C.pD.rr);
  R.vmin = vminRetencion(P.rho);
  R.warn = diagnose(R);
  return R;
}
// la velocidad que abre del todo una retención de bisagra (sección 10.12.7, Crane: 35·ρ^−1/2 ft/s con ρ en lbm/ft³)
function vminRetencion(rho) { return 35 / Math.sqrt(rho * 0.0624280) * 0.3048; }
/* regulación del caudal requerido Qd: estrangular la válvula o bajar la velocidad (sección 11.7) */
function throttleVsVfd(C, pm, Qd) {
  var sc = sysCalc(C, Qd), Hsys = sc.H, Hp = pm.H(Qd, 1);
  var out = { Qd: Qd, Hsys: Hsys, Hp100: Hp, can: Hp >= Hsys && Hsys > 0, grav: Hsys <= 0 };
  if (!out.can) return out;
  var vh = sc.td.vh;
  out.dHvalve = Hp - Hsys; out.Kadd = vh > 0 ? out.dHvalve / vh : 0;
  var rg = C.P.rho * G;
  out.etaThr = pm.eta(Qd, 1); out.Pthr = rg * Qd * Hp / Math.max(out.etaThr, 0.05) / 1000;
  out.nV = pm.nFor(Qd, Hsys);
  out.etaV = pm.eta(Qd, out.nV); out.Pvfd = rg * Qd * Hsys / Math.max(out.etaV, 0.05) / 1000;
  out.save = 1 - out.Pvfd / out.Pthr;
  var gl = C.fitD.filter(function (o) { return o.ft.id === 'globo'; });
  if (gl.length) { var K0 = byId(FIT, 'globo').K, Kg = gl[0].K + out.Kadd / gl.length; out.globeOpen = 100 * Math.sqrt(K0 / Kg); }
  return out;
}
/* la descarga con cada diámetro comercial al caudal del proceso, como el ejemplo 10.4: la velocidad, f, la pérdida
   de la descarga (tubo, accesorios, brida y salida), la cabeza de la línea y la energía que se va en esa fricción en
   8000 h, con la potencia al eje de la ecuación 10.14 */
var HORAS = 8000;
function diameterSweep(C, Qd, eta) {
  return NPS.map(function (p, i) {
    var pipe = pipeOf(C.s, i, C.mat), sc = sysCalc(C, Qd, { pD: pipe }), hf = sc.td.hf + sc.hmD + sc.hexit;
    var Pf = C.P.rho * G * Qd * hf / Math.max(eta || 0, 0.05) / 1000;
    return { i: i, nps: p.n, D: pipe.D, v: sc.td.v, f: sc.td.f, H: sc.H, hf: hf, Re: sc.td.Re, Pf: Pf, E: Pf * HORAS };
  });
}
function corrTable(Re, rr) {
  if (!(Re > RE_LAM)) return null;
  var c = fColebrook(Re, rr), sj = fSwamee(Re, rr), ha = fHaaland(Re, rr), ch = fChurchill(Re, rr), bl = Re < 1e5 ? 0.316 / Math.pow(Re, 0.25) : null;
  return { Re: Re, rr: rr, col: c.f, it: c.it, sj: sj, ha: ha, ch: ch, bl: bl };
}

/* ---------- diagnóstico ---------- */
function diagnose(R) {
  var w = [], s = R.s, P = R.P, ts = R.sc.ts, td = R.sc.td, visc = P.mu > V_REC.muVisc;
  function add(sev, t) { w.push({ sev: sev, t: t }); }
  if (R.noFlow) {
    if (R.mode === 'gravedad') add('c', 'No hay flujo por gravedad: la energía en la superficie del tanque 1 (' + fmtN(R.C.z1 + R.C.P1 * 1000 / R.rg, 1) + ' m) no supera la del destino (' + fmtN(R.C.z2 + R.C.P2 * 1000 / R.rg, 1) + ' m). Instale una bomba («Una bomba dada»).');
    else add('c', 'La bomba no vence la cabeza estática del sistema: su cabeza a caudal cero (' + fmtN(R.pm.H(1e-9), 1) + ' m) es menor que ' + fmtN(R.H0sys, 1) + ' m. No hay punto de operación.');
  }
  if (R.mode === 'diseno' && R.excess > 0) add('w', 'A este caudal el sistema no necesita bomba: sobran ' + fmtN(R.excess, 1) + ' m de cabeza que una válvula tendría que disipar. Quite la bomba («Ninguna») para ver cuánto fluye solo.');
  if (!R.noFlow) {
    if (R.minP && R.minP.pabs < P.Pv) {
      var where = R.minP.lab ? '«' + R.minP.lab.toLowerCase() + '»' : (R.minP.s < R.geo.LsE ? 'la succión' : 'la descarga') + ' (s = ' + fmtN(R.minP.s, 1) + ' m)';
      add('c', 'Vaporización en ' + where + ': el balance pide una presión absoluta de ' + fmtN(R.minP.pabs, 1) + ' kPa, por debajo de la presión de vapor (' + fmtN(P.Pv, 1) + ' kPa)' + (R.minP.pabs < 0 ? ', lo que es físicamente imposible' : '') + '. El líquido hierve, la columna se rompe y el caudal calculado no se alcanza.');
    }
    if (R.mode !== 'gravedad' && R.npsha != null) {
      if (R.npsh3 != null) {
        if (R.npsha < R.npsh3) add('c', 'NPSH disponible de ' + fmtN(R.npsha, 2) + ' m, menos que el NPSH3 de la bomba (' + fmtN(R.npsh3, 2) + ' m): la bomba cavita y pierde ' + fmtN(100 * R.drop, 0) + ' % de su cabeza.');
        else if (R.npsha < R.npshReq) add('w', 'NPSH disponible de ' + fmtN(R.npsha, 2) + ' m: no cumple la regla del margen del capítulo 11, que pide ' + fmtN(R.npshReq, 2) + ' m (el mayor entre 1,25 NPSH3 y NPSH3 + 0,6 m, con NPSH3 = ' + fmtN(R.npsh3, 2) + ' m).');
      } else if (R.npsha < 0.6) add('c', 'NPSH disponible de ' + fmtN(R.npsha, 2) + ' m: con menos de 0,6 m ninguna bomba cumple la regla del margen del capítulo 11 (NPSH3 + 0,6 m como mínimo). Suba el nivel del tanque, acorte o agrande la succión, o enfríe el líquido.');
    }
    // las velocidades de partida de la tabla 10.9 son de líneas bombeadas: por gravedad no se revisan
    var rs = visc ? V_REC.sVisc : V_REC.s, rd = visc ? V_REC.dVisc : V_REC.d, bombeada = R.mode !== 'gravedad';
    [['succión', ts, true], ['descarga', td, false]].forEach(function (a) {
      var t = a[1], nm = a[0];
      if (t.reg === 'transición') add('w', 'Tramo de ' + nm + ' en régimen de transición (Re = ' + fmtRe(t.Re) + '): f es incierto. ' + (s.corr === 'churchill' ? 'Churchill da un valor razonable ahí.' : 'Se calcula como turbulento, que es lo conservador.'));
      if (a[2] && R.mode !== 'gravedad' && t.v > rs[1]) add('w', 'Velocidad en la succión de ' + fmtN(t.v, 2) + ' m/s, sobre la de partida de la tabla 10.9 (entre ' + fmtN(rs[0], 2) + ' y ' + fmtN(rs[1], 2) + ' m/s' + (visc ? ', líquido viscoso' : '') + '): aumente el diámetro de la succión.');
      if (!a[2] && bombeada) {
        if (t.v > rd[1]) add('w', 'Velocidad en la descarga de ' + fmtN(t.v, 2) + ' m/s, sobre la de partida de la tabla 10.9 (entre ' + fmtN(rd[0], 2) + ' y ' + fmtN(rd[1], 2) + ' m/s' + (visc ? ', líquido viscoso' : '') + '): más pérdidas, erosión y ruido. Pruebe un diámetro mayor.');
        else if (t.v < rd[0]) add('w', 'Velocidad en la descarga de ' + fmtN(t.v, 2) + ' m/s, bajo la de partida de la tabla 10.9 (entre ' + fmtN(rd[0], 2) + ' y ' + fmtN(rd[1], 2) + ' m/s): la tubería quedó sobredimensionada' + (t.v < 0.3 && !visc ? ' y hay riesgo de sedimentación' : '') + '.');
      }
    });
    if ((ts.reg === 'laminar' || td.reg === 'laminar') && (ts.sumK + td.sumK) > 0) add('w', 'Flujo laminar con accesorios: el codo estándar, la compuerta, la globo y la retención llevan los K laminares que el libro da a Re = 1000; los demás llevan los de turbulento, que se quedan cortos a bajo Re (sección 10.12.6).');
    var chk = R.C.fitS.concat(R.C.fitD).filter(function (o) { return o.ft.id === 'check'; });
    if (chk.length) {
      var vck = Math.min.apply(null, chk.map(function (o) { return o.s < R.geo.LsE ? ts.v : td.v; }));
      if (vck < R.vmin) add('w', 'La retención de bisagra va a ' + fmtN(vck, 2) + ' m/s, menos que los ' + fmtN(R.vmin, 2) + ' m/s que la abren del todo (sección 10.12.7): pierde más de lo que dice su K.');
    }
    if (R.mode === 'operacion' && R.x != null && (R.x < 0.7 || R.x > 1.1)) add('w', 'La bomba opera al ' + fmtN(100 * R.x, 0) + ' % de su caudal de máxima eficiencia (BEP), fuera de la ventana del capítulo 11 del libro, entre el 70 y el 110 %: más vibración, recirculación o riesgo de cavitación. η = ' + fmtN(100 * R.eta, 0) + ' %.');
    if (s.corr === 'swamee' && td.Re > RE_LAM && (td.Re < 1e4 || td.Re > 1e8)) add('w', 'Swamee-Jain se usa fuera de su rango de validez (10⁴ < Re < 10⁸). Compare con Colebrook en la escena del factor de fricción.');
    var gl = R.C.fitD.filter(function (o) { return o.ft.id === 'globo' && o.op < 50; });
    if (gl.length) add('w', 'La válvula de globo está estrangulada al ' + fmtN(gl[0].op, 0) + ' %: disipa ' + fmtN(gl[0].K * td.vh, 1) + ' m de cabeza. Un variador de velocidad entregaría el mismo caudal sin ese gasto.');
    var mo = R.motor, fm = function (v) { return fmtN(v, v < 1 ? 2 : (v < 10 || Math.round(v) !== v ? 1 : 0)); };
    if (mo && mo.min === null) add('c', 'No hay motor de la tabla IEC que dé ' + fmtN(mo.Pmax, 1) + ' kW a ' + fmtN(s.alt, 0) + ' m de altitud.');
    else if (mo && !mo.punto) add('c', 'El motor instalado, de ' + fm(mo.kW) + ' kW, da ' + fmtN(mo.sitio, 2) + ' kW a ' + fmtN(s.alt, 0) + ' m y la bomba pide ' + fmtN(mo.P1op, 2) + ' kW en el punto: se sobrecarga. La regla del libro pide por lo menos el de ' + fm(mo.min) + ' kW (sección 11.16.1, El motor).');
    else if (mo && !mo.ok) add('w', 'El motor instalado, de ' + fm(mo.kW) + ' kW, cubre el punto pero no la potencia máxima de la curva: da ' + fmtN(mo.sitio, 2) + ' kW a ' + fmtN(s.alt, 0) + ' m y la curva llega a ' + fmtN(mo.Pmax, 2) + ' kW. Si el punto se corre, se sobrecarga; la regla del libro pide por lo menos el de ' + fm(mo.min) + ' kW (sección 11.16.1, El motor).');
  }
  if (R.geo.clampS || R.geo.clampD) add('w', 'La longitud de ' + (R.geo.clampS ? 'succión' : 'descarga') + ' es menor que el desnivel que debe recorrer; se usa la mínima posible (' + fmtN(R.geo.clampS ? R.geo.LsE : R.geo.LdE, 1) + ' m).');
  var needS = R.geo.cornersS.length, needD = R.geo.cornersD.length;
  var hasS = R.C.fitS.filter(function (o) { return o.corner; }).length, hasD = R.C.fitD.filter(function (o) { return o.corner; }).length;
  if (hasS < needS || hasD < needD) add('w', 'El trazado necesita ' + (needS + needD) + ' codos de 90° para los cambios de dirección (' + needS + ' en succión y ' + needD + ' en descarga) y usted declaró menos. Agréguelos en los accesorios de cada tramo.');
  if (s.alto === 'si' && s.dest !== 'chorro' && R.geo.zA == null) add('w', 'El tramo alto queda por debajo de la salida: el explorador lo quita y la descarga sube derecho a la cota de la salida.');
  if (!w.length) add('ok', 'Sistema coherente: régimen definido, velocidades dentro de las de partida y sin riesgo de vaporización.');
  return w;
}

/* ---------- formato ---------- */
function fmtN(n, d) {
  if (n === null || n === undefined || !isFinite(n)) return '—';
  d = d === undefined ? 1 : d;
  var neg = n < 0 && Math.abs(n) >= 0.5 * Math.pow(10, -d), s = Math.abs(n).toFixed(d), p = s.split('.'), int = p[0];
  if (int.length > 4) int = int.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  return (neg ? '−' : '') + int + (p[1] ? ',' + p[1] : '');
}
var SUP = { '-': '⁻', '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' };
function sup(n) { return String(n).split('').map(function (c) { return SUP[c] || c; }).join(''); }
function fmtSci(x, d) { if (!(x > 0)) return fmtN(x, d); var e = Math.floor(Math.log10(x)), m = x / Math.pow(10, e); if (m >= 9.995) { m /= 10; e++; } return fmtN(m, d == null ? 2 : d) + '×10' + sup(e); }
function fmtRe(Re) { if (!(Re > 0)) return '0'; if (Re < 1e4) return fmtN(Re, Re < 100 ? 1 : 0); return fmtSci(Re, 2); }
function fmtF(f) { return f >= 1 ? fmtN(f, 2) : (f >= 0.1 ? fmtN(f, 3) : fmtN(f, 4)); }
function fmtMu(mu) { return mu >= 0.1 ? fmtN(mu, 2) + ' Pa·s' : fmtN(mu * 1000, mu < 0.01 ? 3 : 1) + ' mPa·s'; }
function fmtQ(Qs) { var h = Qs * 3600; return fmtN(h, h < 10 ? 2 : (h < 100 ? 1 : 0)); }
function fmtKW(k) { return k < 10 ? fmtN(k, 2) : fmtN(k, 1); }

/* ---------- el estado plano del armazón ----------
   El armazón guarda un número o un texto por clave; los accesorios y sus aperturas, que el modelo lee anidados
   (fit.s, fit.d, op.s, op.d), van en claves propias: fs_codoR (succión), fd_check (descarga), os_globo, od_compuerta. */
var OP_IDS = ['compuerta', 'bola', 'globo', 'diafragma'];
function anidado(e) {
  var s = {}, k;
  for (k in e) if (!/^(fs|fd|os|od)_/.test(k)) s[k] = e[k];
  s.fit = { s: {}, d: {} }; s.op = { s: {}, d: {} };
  FIT.forEach(function (f) {
    if (f.only !== 'd') s.fit.s[f.id] = e['fs_' + f.id] || 0;
    if (f.only !== 's') s.fit.d[f.id] = e['fd_' + f.id] || 0;
  });
  OP_IDS.forEach(function (id) { s.op.s[id] = e['os_' + id]; s.op.d[id] = e['od_' + id]; });
  return s;
}
// de un estado anidado al plano; un fit o un op que viene reemplaza los de la base enteros
function plano(s) {
  var e = {}, k;
  for (k in s) if (['fit', 'op', 'lines', 'grid', 'cfg', 'cfgMod'].indexOf(k) < 0) e[k] = s[k];
  if (s.fit) FIT.forEach(function (f) {
    if (f.only !== 'd') e['fs_' + f.id] = (s.fit.s && s.fit.s[f.id]) || 0;
    if (f.only !== 's') e['fd_' + f.id] = (s.fit.d && s.fit.d[f.id]) || 0;
  });
  if (s.op) OP_IDS.forEach(function (id) {
    e['os_' + id] = s.op.s && s.op.s[id] != null ? s.op.s[id] : 100;
    e['od_' + id] = s.op.d && s.op.d[id] != null ? s.op.d[id] : 100;
  });
  return e;
}
/* el caso: la línea de agua de servicios de los capítulos 10 y 11 (tabla 10.1), a 25 m³/h, con la eficiencia de la
   bomba del caso en ese caudal (72,3 %) y la 2×3-8 con su impulsor de 190 mm para cuando la bomba es dada */
var BASE = { mode: 'diseno', fluid: 'agua', T: 25, pMu: 4, cRho: 1000, cMuExp: -3, cPv: 2.3, lQ: Math.log10(25), mat: 'acero', sch: 40, nS: 7, nD: 6, Ls: 9.5, Ld: 24, ent: 'aguda',
  fit: { s: { codoR: 2, compuerta: 1 }, d: { codoR: 3, check: 1, compuerta: 1, globo: 1 } }, op: { s: {}, d: {} },
  z1: 2, P1: 0, dest: 'tanque', z2: 12, P2: 0, alt: 2600, alto: 'si', zA: 13, brida: 'si',
  bomba: 'carta', D: 190, qB: 25.5, hB: 17.5, eB: 0.73, N: 100, eta: 0.723, pArr: '1', corr: 'colebrook', minor: 'K', aire: 'tibio', FS: 1.15, imotor: IEC_MOTORS.indexOf(3) };
var CASO = plano(BASE);
function calcular(e) { return compute(anidado(e)); }
salida.Modelo = { CASO: CASO, BASE: BASE, calcular: calcular, compute: compute, anidado: anidado, plano: plano,
  G: G, HT_S: HT_S, HT_D: HT_D, FLUIDS: FLUIDS, NPS: NPS, MATS: MATS, FIT: FIT, ENTR: ENTR, BRIDA: BRIDA, V_REC: V_REC, IEC_MOTORS: IEC_MOTORS, MODES: MODES, ARRS: ARRS, RE_LAM: RE_LAM, RE_TURB: RE_TURB,
  modeName: modeName, byId: byId, patmKPa: patmKPa, effK: effK, effLeD: effLeD, Kde: Kde, fSwamee: fSwamee, fHaaland: fHaaland, fColebrook: fColebrook, fChurchill: fChurchill, fTurb: fTurb, friction: friction,
  pipeOf: pipeOf, geometry: geometry, zAt: zAt, sysCalc: sysCalc, pumpModel: pumpModel, bombaCarta: bombaCarta, setup: setup, bisect: bisect, throttleVsVfd: throttleVsVfd, transicion: transicion,
  etaMotor: etaMotor, factorAltitud: factorAltitud, motorPick: motorPick, margenNPSH: margenNPSH, vminRetencion: vminRetencion, cavDrop: cavDrop,
  conBridas: conBridas, HORAS: HORAS, waterRho: waterRho, waterMu: waterMu, waterPv: waterPv, oilNu: oilNu, glyMu: glyMu, antoineKPa: antoineKPa, AGUA: AGUA,
  fmtN: fmtN, fmtSci: fmtSci, fmtRe: fmtRe, fmtF: fmtF, fmtMu: fmtMu, fmtQ: fmtQ, fmtKW: fmtKW };
})();
export default salida.Modelo;
