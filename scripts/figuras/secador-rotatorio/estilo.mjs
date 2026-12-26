/* Los colores del dibujo antes de la paleta del libro (paleta-libro.mjs los cambia por los de cada material). */
import { CSS_PERSONA } from "../persona.mjs";
const shades = (p, f, t, s0, s1, s2, s3) => `--anatomy-paper:${p};--anatomy-face:${f};--anatomy-top:${t};--anatomy-shade-0:${s0};--anatomy-shade-1:${s1};--anatomy-shade-2:${s2};--anatomy-shade-3:${s3}`;
const liso = (c) => shades(c, c, c, c, c, c, c);
const ACERO = shades("#eef0f2", "#eef0f2", "#f7f8f9", "#c9ced3", "#d6dade", "#e1e4e7", "#eceef0");
const FUND = shades("#dfe2e5", "#dfe2e5", "#e9ebed", "#c1c6cb", "#cacfd3", "#d3d7da", "#dadde0");
const PINT = shades("#e4e8ea", "#e4e8ea", "#edf0f1", "#c7cdd1", "#d0d5d8", "#d8dcdf", "#dfe2e4");
export const CSS = `.sr-ss,.sr-lev,.sr-lev2{${ACERO}}.sr-in{${ACERO}}.sr-cast,.sr-gear{${FUND}}.sr-paint,.sr-motor,.sr-burn{${PINT}}
.sr-cut{${liso("#c9ced3")}}
.sr-conc{${shades("#e8e6e1", "#e8e6e1", "#efede9", "#d2cfc8", "#d9d6d0", "#dfddd7", "#e4e2dc")}}
.sr-refr{${shades("#e8e6e1", "#e8e6e1", "#efede9", "#d2cfc8", "#d9d6d0", "#dfddd7", "#e4e2dc")}}.sr-refr-cut{${liso("#d2cfc8")}}
.sr-yel{${shades("#f3e9a6", "#f3e9a6", "#f8f1c4", "#dccf7e", "#e4d88d", "#ebe09a", "#efe5a1")}}
.sr-rub{${shades("#5d666e", "#5d666e", "#6b747c", "#3e464d", "#475057", "#505960", "#576067")}}
.sr-hu{${shades("#ecb267", "#ecb267", "#f0c48a", "#dc9a45", "#e2a453", "#e8ad60", "#ecb267")}}
.sr-se{${shades("#c4b48c", "#c4b48c", "#d0c29f", "#a89464", "#b19e70", "#baa97e", "#c4b48c")}}
.sr-hu-t0{fill:#f5d9b3;stroke:#9a5b12;stroke-width:.35px}
.sr-hu-t1{fill:#e0922f;stroke:#9a5b12;stroke-width:.35px}
.sr-hu-t2{fill:#ecb267;stroke:#9a5b12;stroke-width:.35px}
.sr-se-t0{fill:#d9cfb8;stroke:#7a5634;stroke-width:.35px}
.sr-se-t1{fill:#a89464;stroke:#7a5634;stroke-width:.35px}
.sr-se-t2{fill:#c4b48c;stroke:#7a5634;stroke-width:.35px}
.sr-hu-e{fill:none;stroke:#e0922f;stroke-width:.7px;stroke-linecap:round}.sr-se-e{fill:none;stroke:#a89464;stroke-width:.7px;stroke-linecap:round}
.sr-fondo{fill:#f4f6f8;stroke:none}.sr-hueco{fill:#525c64;stroke:none}.sr-boca{fill:#525c64;stroke:none}
.sr-llama{fill:#e9a57e;fill-opacity:.9;stroke:#c2410c;stroke-width:.6px}.sr-llama-n{fill:#f6d9c8;stroke:none}
.sr-fl-o{fill:none;stroke:#ffffff;stroke-width:4.6px;stroke-linecap:round;stroke-linejoin:round}.sr-fl{fill:none;stroke:#c2410c;stroke-width:2.8px;stroke-linecap:round;stroke-linejoin:round}.sr-fl-p{fill:#c2410c;stroke:#ffffff;stroke-width:0.8px;stroke-linejoin:round}
.sr-ff-o{fill:none;stroke:#525c64;stroke-width:4.6px;stroke-linecap:round;stroke-linejoin:round}.sr-ff{fill:none;stroke:#ffffff;stroke-width:2.8px;stroke-linecap:round;stroke-linejoin:round}.sr-ff-p{fill:#ffffff;stroke:#525c64;stroke-width:0.9px;stroke-linejoin:round}
.sr-fg-o{fill:none;stroke:#ffffff;stroke-width:4.6px;stroke-linecap:round;stroke-linejoin:round}.sr-fg{fill:none;stroke:#19222f;stroke-width:1.8px;stroke-linecap:round;stroke-linejoin:round}.sr-fg-p{fill:#19222f;stroke:#ffffff;stroke-width:0.7px;stroke-linejoin:round}
.sr-fs-o{fill:none;stroke:#ffffff;stroke-width:4.6px;stroke-linecap:round;stroke-linejoin:round}.sr-fs{fill:none;stroke:#9a5b12;stroke-width:2.8px;stroke-linecap:round;stroke-linejoin:round}.sr-fs-p{fill:#9a5b12;stroke:#ffffff;stroke-width:0.8px;stroke-linejoin:round}
${CSS_PERSONA}`;
