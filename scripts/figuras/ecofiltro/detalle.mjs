/* ====================================================================
   El círculo de detalle de la vista del libro (capítulo 39): la pared de un canal del empaque estructurado, entre dos
   láminas corrugadas, ampliada unas cien veces. Un trozo de la lámina en la cresta de una corrugación, con la
   biopelícula pegada a ella, la película de agua que la moja y el gas del canal encima; el trozo va cortado por un plano
   perpendicular al canal, que mira al lector, y en ese plano la flecha del H₂S cruza el gas, el agua y la biopelícula,
   donde se consume. Es el dibujo de las tres resistencias en serie. La película de agua tiene su espesor (85 µm, el del
   Explorador del ecofiltro); la biopelícula no tiene espesor medido y va con uno ilustrativo, y la lámina con el de
   una lámina de plástico de empaque (supuesto del dibujo). La curvatura es la de una cresta de unos 3 mm de radio.
   Lo llama build.mjs --detalle [--audit] [--fast]; escribe out/detalle.svg, out/detalle.json y out/preview-detalle.html.
   Unidades: 1 = 10 µm. z hacia arriba; el canal corre a lo largo de y.
   ==================================================================== */
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
const HERE = dirname(fileURLToPath(import.meta.url));
const KIT = process.env.ANATOMY_KIT || fileURLToPath(new URL("../../../.claude/skills/anatomy", import.meta.url));
const k = await import(KIT + "/kit/iso-kit.mjs");
const A = await import(KIT + "/kit/audit.mjs");
const X = await import(join(HERE, "xprism.mjs"));
const FAST = process.argv.includes("--fast");

// las medidas, en 10 µm
const D = {
  RDET: 150,                 // el radio del círculo en pantalla (px de la vista)
  X: 125, L: 70,             // medio ancho del trozo (a lo largo de la corrugación cortada) y medio largo (a lo largo del canal)
  Rc: 300,                   // radio de la cresta de la corrugación: 3 mm (supuesto del dibujo)
  lam: 20,                   // la lámina: 0,2 mm (supuesto del dibujo)
  bio: 26,                   // la biopelícula: espesor ilustrativo
  agua: 8.5,                 // la película de agua: 85 µm (Explorador del ecofiltro)
  gas: 72,                   // la luz del canal entre las dos películas en la cresta (comprimida: el canal real mide milímetros)
  AZ: 62, EL: 16,
};
const W = 2 * D.RDET + 20, H = W;
const sag = (x) => -(x * x) / (2 * D.Rc);                    // la cresta, con su punto alto en x = 0
const zLam0 = (x) => sag(x) - D.lam, zLam1 = sag, zBio1 = (x) => sag(x) + D.bio, zAgua1 = (x) => sag(x) + D.bio + D.agua;
const N = 24, xs = Array.from({ length: N + 1 }, (_, i) => -D.X + (2 * D.X * i) / N);
const band = (lo, hi) => [...xs.map((x) => [x, lo(x)]), ...xs.slice().reverse().map((x) => [x, hi(x)])];
// la lámina de enfrente, en espejo: su cresta mira hacia abajo y su película, hacia el canal
const G0 = D.bio + D.agua + D.gas + D.bio + D.agua, zU = (x) => G0 - sag(x);
const uAgua0 = (x) => zU(x) - D.bio - D.agua, uBio0 = (x) => zU(x) - D.bio, uLam1 = (x) => zU(x) + D.lam;

const EXT = [[-D.X * 0.62, D.L, zLam0(0)], [D.X * 0.62, D.L, zLam0(0)], [-D.X * 0.62, D.L, uLam1(0)], [D.X * 0.62, D.L, uLam1(0)]];
const P = k.fitProjection(EXT, W - 70, H - 70, { pad: 0, azimuth: D.AZ, elevation: D.EL });
{ const c = k.iso([0, D.L, G0 / 2], P); P.origin = [P.origin[0] + W / 2 - c[0] + 6, P.origin[1] + H / 2 - c[1]]; }
const C = X.xCam(P), at = (p) => k.iso(p, P);
const r1 = (v) => (Math.round(v * 10) / 10).toString();
const R_ = A.recorder(P, { order: [], spring: {} });
const put = (name, ref, svg, shapes) => R_.put({ piece: "frame", ride: "frame", name, at: ref, svg, shapes, move: [0, 0, 0] });
const F = { o: [0, 0, 0], a: [0, 1, 0], u: [1, 0, 0], v: [0, 0, 1] };
// la lámina sigue fuera del círculo: es un trozo de una pieza que se sostiene sola (ground); lo demás va pegado a ella
function capa(name, poly, cls, owner) {
  const shape = R_.solid(A.prism(F, poly, -D.L, D.L, { name, owner, ...(owner ? {} : { ground: true }) }));
  put(name, [0, 0, poly.reduce((q, p) => q + p[1], 0) / poly.length], `<g class="${cls}">${X.prismSvg(C, poly, -D.L, D.L, { F, tone: "mid" })}</g>`, [shape]);
}
capa("d.lamina", band(zLam0, zLam1), "ef-lamina");
capa("d.bio", band(zLam1, zBio1), "ef-biopel", "d.lamina");
capa("d.agua", band(zBio1, zAgua1), "ef-pelicula", "d.bio");
capa("d.lamina2", band(zU, uLam1), "ef-lamina");
capa("d.bio2", band(uBio0, zU), "ef-biopel", "d.lamina2");
capa("d.agua2", band(uAgua0, uBio0), "ef-pelicula", "d.bio2");

if (!FAST) A.settle(R_, P);
R_.items.sort((a, b) => a.key - b.key);

/* lo que va en el plano del corte (y = L, el que mira al lector): las células de la biopelícula y la flecha del H₂S,
   que entra del gas, cruza el agua y se consume en la biopelícula (se adelgaza hasta apagarse en ella) */
const enCorte = (x, z) => at([x, D.L + 0.2, z]);
let celulas = "";
{ let s = 7; const rnd = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
  for (let i = 0; i < 140; i++) {
    const x = -D.X + 6 + rnd() * (2 * D.X - 12), arriba = i % 2, z = arriba ? zU(x) - 3 - rnd() * (D.bio - 6) : sag(x) + 3 + rnd() * (D.bio - 6), p = enCorte(x, z);
    celulas += `<ellipse class="ef-celula" cx="${r1(p[0])}" cy="${r1(p[1])}" rx="1.5" ry="0.9" transform="rotate(${Math.round(rnd() * 180)} ${r1(p[0])} ${r1(p[1])})"/>`;
  } }
const XH = 26, zTop = uAgua0(26) - 14, zFin = sag(XH) + D.bio * 0.3;
const pa = enCorte(XH, zTop), pb = enCorte(XH, zFin), pm = enCorte(XH, sag(XH) + D.bio * 0.85);
const flecha = (a, b, w, head, cls, hcls) => {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, base = [b[0] - ux * head, b[1] - uy * head];
  return `<path class="${cls}" d="M${r1(a[0])} ${r1(a[1])}L${r1(base[0])} ${r1(base[1])}"/><path class="${hcls}" d="M${r1(b[0])} ${r1(b[1])}L${r1(base[0] - uy * w)} ${r1(base[1] + ux * w)}L${r1(base[0] + uy * w)} ${r1(base[1] - ux * w)}Z"/>`;
};
// la flecha del H₂S: el tramo del gas y del agua entero, y en la biopelícula una cola que se apaga
const h2s = flecha(pa, pm, 4.2, 11, "ef-h2s", "ef-h2s-p") + `<path class="ef-h2s-cola" d="M${r1(pm[0])} ${r1(pm[1])}L${r1(pb[0])} ${r1(pb[1])}"/>`;
// el gas del canal corre a lo largo de y, encima de la película
// (sale del corte hacia el lector, por la luz del canal: lo que corre más atrás queda tapado por la lámina de enfrente)
const XG = 78, zG = zAgua1(XG) + 16, g0 = at([XG, D.L * 0.1, zG]), g1 = at([XG, D.L * 1.7, zG]);
const gas = flecha(g0, g1, 4, 10, "ef-gas", "ef-gas-p");
const extra = `<g class="ef-celulas">${celulas}</g>${gas}${h2s}`;

const CSS = `.ef-lamina{--anatomy-paper:#EEF0F2;--anatomy-face:#EEF0F2;--anatomy-top:#F7F8F9;--anatomy-shade-0:#C9CED3;--anatomy-shade-1:#D6DADE;--anatomy-shade-2:#E1E4E7;--anatomy-shade-3:#ECEEF0}
.ef-biopel{--anatomy-paper:#c9c48a;--anatomy-face:#c9c48a;--anatomy-top:#d7d3a3;--anatomy-shade-0:#9a9550;--anatomy-shade-1:#aaa565;--anatomy-shade-2:#b8b476;--anatomy-shade-3:#c2bd82}
.ef-pelicula{--anatomy-paper:#E4EEF7;--anatomy-face:#E4EEF7;--anatomy-top:#EEF4FA;--anatomy-shade-0:#BCD0E6;--anatomy-shade-1:#C9D9EB;--anatomy-shade-2:#D6E3F1;--anatomy-shade-3:#DDE8F4}
.ef-celula{fill:#6E6A00;fill-opacity:.55}
.ef-h2s{fill:none;stroke:#19222F;stroke-width:2.2px;stroke-linecap:round}.ef-h2s-p{fill:#19222F}
.ef-h2s-cola{fill:none;stroke:#19222F;stroke-width:2.2px;stroke-linecap:round;stroke-dasharray:2 3.5}
.ef-gas{fill:none;stroke:#C2410C;stroke-width:2px;stroke-linecap:round}.ef-gas-p{fill:#C2410C}
.ef-det-fondo{fill:#FFFFFF}.ef-det-marco{fill:none;stroke:#525C64;stroke-width:1px}`;
const groups = R_.items.map((it) => `<g class="it" data-name="${it.name}">${it.svg}</g>`).join("");
const svg = k.figureSvg({ width: W, height: H, label: "La pared de un canal del empaque, ampliada", body: [`<style>${CSS}</style><defs><clipPath id="efDet"><circle cx="${W / 2}" cy="${H / 2}" r="${D.RDET}"/></clipPath></defs><g class="ef-items" clip-path="url(#efDet)"><circle class="ef-det-fondo" cx="${W / 2}" cy="${H / 2}" r="${D.RDET}"/>${groups}${extra}</g><circle class="ef-det-marco" cx="${W / 2}" cy="${H / 2}" r="${D.RDET}"/>`] });
// las anclas de los rótulos del círculo, en pantalla (px del círculo)
const ANCLAS = {
  D_LAMINA: enCorte(72, sag(72) - D.lam / 2), D_BIO: enCorte(84, sag(84) + D.bio / 2), D_AGUA: enCorte(60, zBio1(60) + D.agua / 2),
  D_GAS: at([XG, D.L * 1.2, zG]), D_H2S: enCorte(XH, (zTop + zAgua1(XH)) / 2 + 6),
};
mkdirSync(join(HERE, "out"), { recursive: true });
writeFileSync(join(HERE, "out", "detalle.svg"), svg);
writeFileSync(join(HERE, "out", "detalle.json"), JSON.stringify({ W, H, RDET: D.RDET, ANCLAS }));
writeFileSync(join(HERE, "out", "preview-detalle.html"), k.pageHtml({ title: "Ecofiltro: detalle", theme: "light", width: 400, body: `<div class="iso-stage">${svg}</div>`, script: "" }));
console.log("detalle: items", R_.items.length, "scale", P.scale.toFixed(3));
if (!FAST) A.auditOrExit(R_, P, {});
