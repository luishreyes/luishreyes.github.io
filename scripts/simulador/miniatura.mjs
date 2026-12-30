// Las miniaturas del simulador, 800 × 500: la planta de una escena con sus rótulos, sin los botones. Son las de las tarjetas
// del aula (simuladores-banners/) y las de «Para explorar» en el libro.
//   node scripts/simulador/miniatura.mjs op/escena salida.jpg [op/escena salida.jpg …]
//     Tras la escena pueden ir, separados por «|», el caso, el avance y una línea de código: "lotes/lote||.55"
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { abrir } from './comun.mjs';
const a = process.argv.slice(2), { url, nav } = await abrir(), dir = mkdtempSync(path.join(tmpdir(), 'mini-')), er = [];
for (let i = 0; i + 1 < a.length; i += 2) {
  const [donde, cfg, avance, js] = a[i].split('|'), p = await nav.pagina(1440, 1000);
  await p.goto(url + '#' + donde); await p.waitForFunction(() => document.body.dataset.op, null, { timeout: 30000 });
  if (cfg) await p.evaluate(c => SIM.api.cargarCfg(c), cfg); if (avance) await p.evaluate(x => SIM.poner(+x), avance); if (js) await p.evaluate(js);
  // el visor toma la medida de la miniatura y la planta se vuelve a encuadrar en ella
  await p.addStyleTag({ content: '.zoom, .punta, .ley { display: none !important } #visor { position: fixed !important; inset: 0 auto auto 0 !important; width: 800px !important; height: 500px !important; z-index: 99; background: linear-gradient(#1D2A3A, #35506A) }' });
  await p.evaluate(() => dispatchEvent(new Event('resize'))); await p.waitForTimeout(500); await p.evaluate(() => SIM.foto && SIM.foto()); await p.waitForTimeout(1500);
  const png = path.join(dir, i + '.png'); await p.screenshot({ path: png, clip: { x: 0, y: 0, width: 800, height: 500 } });
  execFileSync('python3', ['-c', 'import sys\nfrom PIL import Image\nImage.open(sys.argv[1]).convert("RGB").save(sys.argv[2], quality=86, optimize=True, progressive=True)', png, a[i + 1]]);
  er.push(...p.errores); await p.close(); console.log(a[i + 1]);
}
rmSync(dir, { recursive: true }); er.forEach(e => console.log('ERROR', e)); await nav.cerrar(); process.exit(er.length ? 1 : 0);
