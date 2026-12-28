/* Los colores del dibujo antes de la paleta del libro (paleta-libro.mjs los cambia por los de cada material). */
import { CSS_PERSONA } from "../persona.mjs";
const shades = (p, f, t, s0, s1, s2, s3) => `--anatomy-paper:${p};--anatomy-face:${f};--anatomy-top:${t};--anatomy-shade-0:${s0};--anatomy-shade-1:${s1};--anatomy-shade-2:${s2};--anatomy-shade-3:${s3}`;
const liso = (c) => shades(c, c, c, c, c, c, c);
const flecha = (n, o, c, wo, wc) => `.${n}-o{fill:none;stroke:${o};stroke-width:${wo}px;stroke-linecap:round;stroke-linejoin:round}.${n}{fill:none;stroke:${c};stroke-width:${wc}px;stroke-linecap:round;stroke-linejoin:round}.${n}-p{fill:${c};stroke:${o};stroke-width:.9px;stroke-linejoin:round}`;
export const CSS = `.mzc-ss,.mzc-ext,.mzc-eje{${shades("#eef0f2", "#eef0f2", "#f7f8f9", "#c9ced3", "#d6dade", "#e1e4e7", "#eceef0")}}
.mzc-int{${shades("#aeb8c2", "#aeb8c2", "#c9d1d9", "#8a96a3", "#8a96a3", "#aeb8c2", "#aeb8c2")}}
.mzc-in{${shades("#d6dade", "#d6dade", "#e1e4e7", "#b3b9bf", "#bfc5ca", "#ccd1d5", "#d6dade")}}
.mzc-cast{${shades("#dfe2e5", "#dfe2e5", "#e9ebed", "#c1c6cb", "#cacfd3", "#d3d7da", "#dadde0")}}
.mzc-paint{${shades("#e4e8ea", "#e4e8ea", "#edf0f1", "#c7cdd1", "#d0d5d8", "#d8dcdf", "#dfe2e4")}}
.mzc-cut{${liso("#a9b1b8")}}.mzc-cut-cast{${liso("#b4bbc1")}}
.mzc-yel{${shades("#f3e9a6", "#f3e9a6", "#f8f1c4", "#dccf7e", "#e4d88d", "#ebe09a", "#efe5a1")}}
.mzc-rub{${shades("#5d666e", "#5d666e", "#6b747c", "#3e464d", "#475057", "#505960", "#576067")}}
.mzc-cut1{${liso("#d6dade")}}.mzc-cut-p{${liso("#c7cdd1")}}.mzc-bron{${liso("#c49e7c")}}.mzc-emp{${liso("#5d666e")}}.mzc-grasa{${liso("#ede1a0")}}.mzc-aire{${liso("#ffffff")}}
.mzc-emp-l{fill:none;stroke:#aeb8c2;stroke-width:.6px}.mzc-rodillo{fill:#f7f8f9;stroke:#19222f;stroke-width:.8px}
.mzc-trazos{fill:none;stroke:#19222f;stroke-width:.9px;stroke-dasharray:3.2 2.4}
.mzc-det-fondo{fill:#ffffff;stroke:none}.mzc-det-marco{fill:none;stroke:#525c64;stroke-width:1.2px}
.mzc-tela{${shades("#f7f5ee", "#f7f5ee", "#fbfaf6", "#dcd8cb", "#e4e1d6", "#ebe9e0", "#f2f0e8")}}
.mzc-se-f{fill:#c6b68f}.mzc-se-t{fill:#d9cfb8}.mzc-se-x{fill:#a89464}
.mzc-g0{fill:none;stroke:#a89464;stroke-width:1.5px;stroke-linecap:round}.mzc-g1{fill:none;stroke:#e3dbc8;stroke-width:1.5px;stroke-linecap:round}
.mzc-hund{fill:#8f7d52;fill-opacity:.34;stroke:none}.mzc-hund-l{fill:none;stroke:#7a5634;stroke-opacity:.55;stroke-width:.6px}
.mzc-hueco{fill:#525c64;stroke:none}
.mzc-reja{fill:none;stroke:#e1e4e7;stroke-width:1.7px}
${flecha("mzc-fs", "#ffffff", "#7a5634", 5.4, 3.2)}
${flecha("mzc-ff", "#525c64", "#ffffff", 4.6, 2.8)}
${flecha("mzc-fg", "#ffffff", "#19222f", 4.6, 1.9)}
.mzc-det-marca{fill:none;stroke:#19222f;stroke-width:1.3px}.mzc-det-linea{fill:none;stroke:#525c64;stroke-width:1.1px}
${CSS_PERSONA}`;
