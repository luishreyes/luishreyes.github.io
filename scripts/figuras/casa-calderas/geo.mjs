/* Medidas de la casa de calderas del área 300 de la planta de aceite esencial (capítulo 28 del libro de operaciones
   unitarias). Unidades: 1 = 1 mm. z hacia arriba, desde el piso de la casa de calderas; el eje de la caldera H-301 va
   a lo largo de x, con el quemador en +x, y el centro de su planta en x = y = 0. El lector mira desde +x, +y: ve el
   costado de +y de la caldera, abierto por una ventana, el frente con el quemador, y detrás, a la izquierda, el tanque
   de alimentación TK-301 con su cabeza desaireadora V-301 sobre un soporte alto.
   Las medidas del caso y la fuente de cada pieza están en notas/figuras-isometricas.md del libro. Lo que ninguna
   fuente da (el largo de la carcasa, el hogar, la cámara de inversión, el número de tubos, las bombas, el ablandador,
   los tanques, los espesores) es una elección plausible para una caldera de paquete de unos 2 t/h, y va anotada allá
   como supuesta. Las bridas siguen ASME B16.5, clase 150, y los tubos la cédula 40, como en las demás figuras. */
export const CC = {
  AZ: 56, EL: 24,
  /* el caso: vapor saturado a 5 bara (151,8 °C), el agua de alimentación a 90 °C y el calor al vapor */
  caso: { m: 1850, p: 5, T: 151.8, Tal: 90 },
  /* H-301: carcasa de 1700 mm por dentro y 12 mm de lámina, 3200 mm entre las placas de los extremos; 80 mm de lana
     mineral y la chaqueta. El eje a ZA del piso */
  ZA: 1450, R: 850, tp: 12, ins: 80, xR: -1600, xF: 1600,
  win: { x0: -1600, x1: 1250, zw: 650 },     // la ventana del corte: y > 0 y z < ZA + zw, entre x0 y x1
  /* el hogar: 600 mm por fuera y 18 mm de pared, 330 mm bajo el eje; la cámara de inversión de espalda húmeda: 1040 mm
     por fuera, 180 mm bajo el eje, 500 mm de fondo, con 120 mm de agua detrás; 16 mm de lámina */
  hogar: { r: 300, t: 18, dz: -330 },
  camara: { r: 520, t: 16, dz: -180, x0: -1480, x1: -980 },
  NWL: 460,                                  // el nivel normal del agua, sobre el eje
  /* los tubos del segundo y del tercer paso: 63,5 mm por fuera (2½ in), 3,2 mm de pared, a 90 mm entre centros */
  tubo: { ro: 31.75, t: 3.2, p: 90 },
  /* la base: dos perfiles en C bajo la carcasa sobre la losa, dos sillas */
  losa: { x0: -2350, x1: 2900, y0: -1150, y1: 1150, h: 150 },
  skid: { y: 540, h: 200, b: 75, x0: -1850, x1: 2200 },
  sillas: [-1050, 1000],
  /* el frente: la cámara de humos de adelante, la puerta y el quemador; atrás, la caja de humos y la chimenea */
  front: { x0: 1600, x1: 1840, door: 110 },
  quem: { x0: 1950, L: 520, w: 520, h: 520, motorR: 110 },
  rear: { x0: -1960, y: 800, z0: -260, z1: 790 },
  chim: { r: 200, ins: 50, z1: 4700 },
  /* TK-301: 1200 mm por dentro, 6 mm de lámina, 50 mm de aislamiento, 2400 mm entre tangentes, cabezas 2:1; sobre un
     soporte de cuatro patas; V-301 encima */
  tk: { x: -4000, y: -1000, z: 3200, r: 600, t: 6, ins: 50, L: 2400, legs: { dx: 900, dy: 760, z1: 2380 } },
  da: { x: -4350, r: 225, h: 700 },
  /* P-301 A/B: bombas centrífugas multietapa verticales */
  bombas: { x: [-4450, -3550], y: -1000, zPad: 100 },
  /* el tanque de purga, el ablandador con su tanque de salmuera, el tanque de dosificación */
  purga: { x: -2450, y: 830, r: 300, h: 1000, z0: 330 },
  abl: { x: -5750, y: 150, r: 165, h: 1500 },
  salm: { x: -6250, y: 700, r: 280, h: 950 },
  dos: { x: -3700, y: 1650, r: 280, h: 820 },
  /* el vapor: el cabezal de 6 in detrás de la caldera, la línea de 4 in a la batería y la primera bota */
  cab: { y: -1250, z: 3300, x0: -450, x1: 1700 },
  linea: { z: 3700, x1: 4250, xBota: 3450, caida: 0.01 },
  persona: { x: 3350, y: 1150, rumbo: 200 },
};
/* tubo cédula 40 y bridas ASME B16.5 clase 150: radio exterior e interior del tubo, radio y espesor de la brida, radio
   del círculo de pernos y número de pernos */
export const DN = {
  15: { ro: 10.65, ri: 7.9, fl: 44.45, ft: 11.2, bc: 30.15, nb: 4 },
  20: { ro: 13.35, ri: 10.45, fl: 49.3, ft: 12.7, bc: 34.95, nb: 4 },
  25: { ro: 16.7, ri: 13.3, fl: 54, ft: 14.2, bc: 39.7, nb: 4 },
  32: { ro: 21.1, ri: 17.5, fl: 58.65, ft: 15.7, bc: 44.45, nb: 4 },
  40: { ro: 24.15, ri: 20.45, fl: 63.5, ft: 17.5, bc: 49.2, nb: 4 },
  50: { ro: 30.15, ri: 26.25, fl: 76.2, ft: 19.1, bc: 60.35, nb: 4 },
  65: { ro: 36.5, ri: 31.35, fl: 89, ft: 22.4, bc: 69.85, nb: 4 },
  80: { ro: 44.45, ri: 38.95, fl: 95.25, ft: 23.9, bc: 76.2, nb: 4 },
  100: { ro: 57.15, ri: 51.05, fl: 114.3, ft: 23.9, bc: 95.25, nb: 8 },
  150: { ro: 84.15, ri: 77.05, fl: 139.7, ft: 25.4, bc: 120.65, nb: 8 },
};
const B = CC;
export const RS = B.R + B.tp;                    // la carcasa por fuera
export const RC = RS + B.ins;                    // la chaqueta
/* los tubos, en el plano (y, z) del corte, con z desde el eje: los del segundo paso salen de la cámara (entre el hogar
   y la pared de la cámara) y los del tercero pasan por fuera de ella (entre la cámara y la carcasa), todos bajo el agua */
export function tubos() {
  const { ro, p } = B.tubo, lig = 45;            // el puente entre dos agujeros y entre un tubo y una pared
  const hz = B.hogar.dz, cz = B.camara.dz;
  const dentro = (y, z, cx, cz2, r) => Math.hypot(y - cx, z - cz2) <= r;
  const seg = [], ter = [];
  for (let z = -260; z <= 330; z += 80) for (let i = -8; i <= 8; i++) {
    const y = (i + 0.5) * p + ((Math.round((z + 260) / 80) % 2) ? p / 2 : 0);
    // segundo paso: dentro de la cámara (menos el puente) y fuera del hogar
    if (dentro(y, z, 0, cz, B.camara.r - B.camara.t - lig - ro) && !dentro(y, z, 0, hz, B.hogar.r + lig + ro) && z + ro < B.NWL - 120) seg.push([y, z]);
  }
  for (let z = -170; z <= 340; z += 85) for (let i = -10; i <= 10; i++) {
    const y = (i + 0.5) * p + ((Math.round((z + 170) / 85) % 2) ? p / 2 : 0);
    if (!dentro(y, z, 0, cz, B.camara.r + lig + ro) && dentro(y, z, 0, 0, B.R - lig - ro) && z + ro <= B.NWL - 80) ter.push([y, z]);
  }
  return { seg, ter };
}
/* las cuentas de la nota: el área del hogar, de cada paso, el espejo del agua y la tasa con que sale el vapor, el
   volumen de TK-301 */
export function cuentas() {
  const { seg, ter } = tubos(), di = 2 * (B.tubo.ro - B.tubo.t) / 1000;
  const Lh = (B.camara.x1 - B.xF) / -1000, L3 = (B.xF - B.xR) / 1000;
  const aHogar = Math.PI * (2 * (B.hogar.r - B.hogar.t) / 1000) * Lh;
  const a2 = seg.length * Math.PI * di * Lh, a3 = ter.length * Math.PI * di * L3;
  const espejo = 2 * Math.sqrt(B.R ** 2 - B.NWL ** 2) / 1000 * L3;
  const tasa = B.caso.m / 3600 / espejo;
  const rt = B.tk.r / 1000, Ltk = B.tk.L / 1000, vTk = Math.PI * rt * rt * Ltk + 2 * (Math.PI * (2 * rt) ** 3 / 24);
  return { n2: seg.length, n3: ter.length, aHogar, a2, a3, area: aHogar + a2 + a3, espejo, tasa, vTk, horas: (vTk * 0.67 * 965) / B.caso.m };
}
