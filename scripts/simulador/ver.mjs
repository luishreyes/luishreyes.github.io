// Una captura del simulador único. Levanta su propio servidor sobre public/.
//   node scripts/simulador/ver.mjs op[/escena] [--sal ruta.png] [--m 3d|ambas|graficas|comparar] [--w 1440 --h 900]
//     [--cfg caso] [--js "código en la página"] [--p 0.6] [--foco parte] [--t ms] [--solo 1 (solo la planta)] [--dir "[x,y,z]"]
import { abrir } from './comun.mjs';
const a = process.argv.slice(2), g = (k, d) => { const i = a.indexOf('--' + k); return i < 0 ? d : a[i + 1]; };
const w = +g('w', 1440), h = +g('h', 900), { nav, url } = await abrir(), p = await nav.pagina(w, h), er = p.errores;
await p.goto(url + '#' + a[0]); await p.waitForFunction(() => document.body.dataset.op, null, { timeout: 30000 }).catch(() => er.push('no cargó'));
if (g('cfg')) await p.evaluate(c => SIM.api.cargarCfg(c), g('cfg')); if (g('js')) console.log(JSON.stringify(await p.evaluate(g('js'))));
if (g('m')) await p.evaluate(m => SIM.mostrar(m), g('m')); if (g('p')) await p.evaluate(x => SIM.poner(+x), g('p')); if (g('foco')) await p.evaluate(x => SIM.foco(x), g('foco')); if (g('dir')) await p.evaluate(d => SIM.visor.ver({ dir: JSON.parse(d) }, true), g('dir'));
await p.waitForTimeout(+g('t', 900));
console.log(await p.evaluate(() => ['.izq', '.centro', '.der'].map(s => { const e = document.querySelector(s); return s + ' sobra ' + (e.scrollHeight - e.clientHeight) + '/' + (e.scrollWidth - e.clientWidth); }).join('  ') + '  página ' + (document.documentElement.scrollWidth - innerWidth)));
if (g('solo')) await p.locator('#visor').screenshot({ path: g('sal', 'v.png') }); else await p.screenshot({ path: g('sal', 'v.png'), fullPage: w < 1100 });
er.forEach(e => console.log('ERROR', e)); await nav.cerrar(); process.exit(er.length ? 1 : 0);
