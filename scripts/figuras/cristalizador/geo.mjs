/* Medidas del cristalizador de circulación forzada V-704 (capítulo 44 del libro de operaciones unitarias).
   Unidades: 1 = 1 mm. z hacia arriba, desde el piso; el eje del cuerpo va en u = 0, n = 0, con u hacia la derecha del
   lector y n hacia él. El cuerpo va cortado por el plano n = 0 y se dibuja su mitad de atrás. Los ángulos se miden desde u
   hacia n, así que la mitad que se dibuja va de 180° a 360°.
   Las medidas del caso y la fuente de cada una están en notas/figuras-isometricas.md del libro. */
export const CZ = {
  AZ: 52, EL: 25,
  /* el cuerpo: radio interior, la pared como se dibuja (más gruesa que la real), el cilindro, la cabeza 2:1 y el cono de 45° */
  cuerpo: { R: 2150, tw: 40, z0: 8120, z1: 11900, zc: 6270, cuelloSup: 13250 },
  nivel: 9500,
  /* el faldón: una camisa concéntrica abierta arriba y abajo (la lámina también va más gruesa), colgada de seis cartelas */
  faldon: { R: 1800, t: 30, z0: 8100, z1: 9800, cartelas: { n: 6, fase: 0, t: 14, z0: 9550, z1: 9770 } },
  /* la entrada de la suspensión: tangente al faldón por dentro; off es la distancia de su eje al del cuerpo y fi el ángulo
     del punto más cercano; boca es la distancia de la boca a ese punto */
  entrada: { z: 9050, off: 1480, fi: 240.8, R: 900, boca: 760, brida: 1000 },
  finos: { z: 9300, deg: 348, cuello: 230 },
  rompe: { z0: 6300, z1: 6850, r: 620, t: 22 },
  vapor: { R: 1000, u1: 1330 },
  /* la tubería que baja, con sus dos boquillas y la pata del codo */
  baja: { z: 1000, R: 914, pata: 300, deg: 20, cuello: 250, producto: 4600, salmuera: 2600 },
  /* la bomba axial, en el codo: q es la distancia al eje del cuerpo a lo largo de la tubería horizontal */
  bomba: { ri: 290, ro: 320, R: 600, q0: 2250, qi: 2720, hub: 92, pala: 282, base: { ancho: 450, h: 400, q0: 2420, q1: 5730 } },
  /* el calentador: el eje queda donde lo pone la entrada tangencial */
  cal: { u: -3600, ro: 420, tw: 26, brida: 505, fuelle: [1744, 2056], conoB: [2152, 2652], espejoB: [2700, 2760], espejoT: [7520, 7580], conoT: [7628, 8150],
    ventana: { z0: 4000, z1: 5700, media: 74 }, soporte: 4850,
    tubo: { ro: 41, p: 111, anillos: 3 },
    cinturon: { r: 625, z0: 6650, z1: 7450 }, vapor: { z: 7050, deg: 148, cuello: 330 },
    cond: { z: 2905, deg: 170, cuello: 210 }, venteo: { z: 3230, deg: 150, cuello: 190 },
    oreja: { z: 6300, h: 300, w: 300, L: 330 } },
  /* la estructura: cuatro columnas y las vigas que llevan las orejas del cuerpo y las del calentador */
  est: { u: 2340, n: 950, col: 200, viga: 150, h: 200, z1: 8200, z2: 6300, uE: -4300 },
  orejas: { degs: [200, 340], z: 8200, h: 320, w: 320, r: 2640 },
  lt: { z: 8800, deg: 356 }, pt: { z: 11250, deg: 356 },
  persona: { u: 1420, n: 1250, rumbo: -28 },
  /* el círculo que amplía el borde del faldón: el centro en el plano del corte, los milímetros de su radio y el radio del
     círculo en el dibujo */
  detalle: { u: -1900, z: 8160, r: 560, RDET: 190 },
};
/* bridas y tubos: radio exterior e interior del tubo, radio y espesor de la brida, círculo y número de pernos */
export const DN = {
  50: { ro: 30, ri: 26, fl: 76, ft: 19, bc: 60, nb: 4 },
  80: { ro: 44.5, ri: 39, fl: 95, ft: 24, bc: 76, nb: 4 },
  100: { ro: 57, ri: 51, fl: 114, ft: 24, bc: 95, nb: 8 },
  150: { ro: 84, ri: 77, fl: 140, ft: 26, bc: 121, nb: 8 },
  600: { ro: 305, ri: 295, fl: 406, ft: 48, bc: 375, nb: 20 },
  650: { ro: 330, ri: 320, fl: 435, ft: 50, bc: 404, nb: 24 },
  1100: { ro: 559, ri: 547, fl: 700, ft: 60, bc: 655, nb: 32 },
};
const D2R = Math.PI / 180;
/* la línea de la suspensión en planta: el punto más cercano al eje del cuerpo, su dirección (hacia adentro del cuerpo) y
   el eje del calentador, que queda en la misma línea */
export function planta() {
  const e = CZ.entrada, f = e.fi * D2R;
  const pie = [e.off * Math.cos(f), e.off * Math.sin(f)], d = [-Math.sin(f), Math.cos(f)];
  const L = (pie[0] - CZ.cal.u) / d[0];
  const E = [pie[0] - L * d[0], pie[1] - L * d[1]], q = Math.hypot(...E);
  return { pie, d, L, E, q, dh: [E[0] / q, E[1] / q] };
}
/* los tubos del calentador, en hexágono: menos y más gruesos que los del caso */
export function tubos() {
  const { p, anillos: m } = CZ.cal.tubo, out = [];
  for (let i = -m; i <= m; i++) for (let j = -m; j <= m; j++) {
    if (Math.abs(i + j) > m) continue;
    out.push([p * (i + j / 2), p * j * Math.sqrt(3) / 2]);
  }
  return out;
}
/* el radio interior del cuerpo a la altura z (el cono, el cilindro) */
export const radio = (z) => { const c = CZ.cuerpo; return z >= c.z0 ? c.R : c.R - (c.z0 - z); };
if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split("/").pop()) && process.argv.includes("--cuentas")) {
  const c = CZ.cuerpo, f = CZ.faldon, R = c.R / 1000, vol = (Math.PI / 3) * 1.85 * (R * R + 0.3 * R + 0.09) + Math.PI * R * R * (CZ.nivel - c.z0) / 1000;
  console.log("volumen bajo el nivel, m³:", vol.toFixed(1), " anillo, m²:", (Math.PI * (R * R - (f.R / 1000) ** 2)).toFixed(2), " calentador:", planta());
}
