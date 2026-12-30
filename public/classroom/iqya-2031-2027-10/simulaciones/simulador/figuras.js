/* ====================================================================
   Lo que comparten las operaciones del simulador en sus gráficas y en su
   cálculo: los números en español (XL.num, XL.un, XL.kn…), las ecuaciones
   que se parten en un celular, las piezas de dibujo en SVG y su paleta
   (XL.dib), los íconos, las preferencias de vista y el ciclo de vida de
   las gráficas (XL.piezas.Ranura), que pueden ser un SVG propio, un lienzo
   canvas o un bloque de HTML.

   JavaScript sin dependencias, en window.XL. KaTeX se carga antes de este
   archivo. No guarda nada en localStorage salvo lo que se pida con XL.pref
   (preferencias de vista). La guía está en SIMULADORES.md.
   ==================================================================== */
(function () {
  'use strict';
  if (window.XL) return;
  var XL = window.XL = {};
  var mq = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  XL.reducido = function () { return !!mq.matches; };
  XL.LIBRO = 'https://libro.luishreyes.com/';

  /* ================= Formato ================= */
  var NB = ' ';
  XL.NB = NB;
  // Número con coma decimal, espacio de miles desde 10 000 y signo menos tipográfico.
  function num(x, d) {
    if (x === Infinity) return '∞';
    if (typeof x !== 'number' || !isFinite(x)) return 'sin dato';
    var t = Math.abs(x).toFixed(d == null ? 0 : d), neg = x < 0 && Number(t) !== 0, p = t.split('.'), e = p[0];
    if (e.length > 4) e = e.replace(/\B(?=(\d{3})+(?!\d))/g, NB);
    return (neg ? '−' : '') + e + (p[1] ? ',' + p[1] : '');
  }
  function un(x, d, u) { return num(x, d) + NB + u; }
  function pct(f, d) { return num(100 * f, d || 0) + NB + '%'; }
  function finito(x) { return typeof x === 'number' && isFinite(x); }
  // el mismo número para KaTeX: {,} decimal, \, de miles y - de menos; sin dato, en texto
  function kn(x, d) {
    if (x === Infinity) return '\\infty';
    if (x === -Infinity) return '-\\infty';
    if (!finito(x)) return '\\text{sin dato}';
    return num(x, d).replace(',', '{,}').replace(/ /g, '\\,').replace('−', '-');
  }
  function man(x) { var e = Math.floor(Math.log10(Math.abs(x))), c = x / Math.pow(10, e); if (Math.abs(c) >= 9.995) { c /= 10; e += 1; } return [c, e]; }
  // en notación científica; el cero es 0 y lo que no es un número, «sin dato»
  function kc(x, d) { if (x === 0) return '0'; if (!finito(x)) return kn(x); var m = man(x); return kn(m[0], d == null ? 2 : d) + '\\times10^{' + m[1] + '}'; }
  function hc(x, d) {
    if (x === 0) return '0';
    if (!finito(x)) return num(x);
    var m = man(x), sup = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '-': '⁻' };
    return num(m[0], d == null ? 2 : d) + NB + '×' + NB + '10' + String(m[1]).split('').map(function (c) { return sup[c]; }).join('');
  }
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  // un símbolo o una unidad dentro de un rótulo en versalitas (t₉₅, ρ, µm, r/min): conserva su caja
  function nt(t) { return '<span class="xl-nt">' + t + '</span>'; }
  // las piezas de una leyenda: una franja de color y una muestra
  function gradiente(colores) { return '<i class="xl-grad" style="background:linear-gradient(90deg,' + colores.join(',') + ')"></i>'; }
  function muestra(color) { return '<i class="xl-muestra" style="background:' + color + '"></i>'; }
  function ico(id) { return '<svg class="xl-ico" aria-hidden="true"><use href="#i-' + id + '"/></svg>'; }
  function K(tex) {
    if (!window.katex) return '<code>' + esc(tex) + '</code>';
    return katex.renderToString(tex, { displayMode: true, throwOnError: false, strict: false });
  }
  function Ki(tex) {
    if (!window.katex) return '<code>' + esc(tex) + '</code>';
    return katex.renderToString(tex, { displayMode: false, throwOnError: false, strict: false });
  }
  /* En pantallas angostas, una ecuación que no cabe se parte en renglones: primero en sus separadores (\\, \qquad,
     \quad y \Rightarrow), después antes de un «=» (o ≥, ≤, ≈) y, si todavía no cabe, antes de un + o un −. Solo se parte
     a nivel 0: nunca dentro de llaves, paréntesis, corchetes, \left…\right o \begin…\end. El ancho se estima en
     caracteres (una fracción vale lo de su parte más ancha); lo que aun así no cabe lo encoge ajustarEcuaciones. */
  // dónde aparece cada patrón a nivel 0: [{ i, p }]
  function aNivel0(t, pats) {
    var out = [], d = 0, i = 0, n = t.length, m;
    while (i < n) {
      if (d === 0) {
        var hit = null;
        for (var j = 0; j < pats.length; j++) {
          var p = pats[j];
          if (t.substr(i, p.length) === p && !(/^\\[a-zA-Z]+$/.test(p) && /[a-zA-Z]/.test(t.charAt(i + p.length)))) { hit = p; break; }
        }
        if (hit) {
          out.push({ i: i, p: hit });
          // un \left o un \frac donde se puede partir sigue abriendo su grupo
          if (hit !== '\\left' && hit !== '\\frac') { i += hit.length; continue; }
        }
      }
      var c = t.charAt(i);
      if (c === '\\') {
        m = /^\\([a-zA-Z]+)/.exec(t.substr(i, 24));
        if (!m) { i += 2; continue; }                       // \{ \} \, \; \\ y demás
        i += m[0].length;
        if (m[1] === 'left' || m[1] === 'right') {
          d += m[1] === 'left' ? 1 : -1;
          while (t.charAt(i) === ' ') i++;
          if (t.charAt(i) === '\\') { var m2 = /^\\([a-zA-Z]+|.)/.exec(t.substr(i, 24)); i += m2 ? m2[0].length : 1; } else i++;
        } else if (m[1] === 'begin' || m[1] === 'end') {
          d += m[1] === 'begin' ? 1 : -1;
          if (t.charAt(i) === '{') { var k = t.indexOf('}', i); i = k < 0 ? n : k + 1; }
        }
        continue;
      }
      if (c === '{' || c === '(' || c === '[') d++;
      else if (c === '}' || c === ')' || c === ']') d--;
      i++;
    }
    return out;
  }
  // el grupo {…} (o el símbolo suelto) que empieza en k: [contenido, fin]
  function grupoTex(t, k) {
    while (t.charAt(k) === ' ') k++;
    if (t.charAt(k) !== '{') {
      if (t.charAt(k) === '\\') { var m = /^\\([a-zA-Z]+|.)/.exec(t.substr(k, 30)); return [m ? m[0] : '', k + (m ? m[0].length : 1)]; }
      return [t.charAt(k), k + 1];
    }
    var d = 0, j = k;
    for (; j < t.length; j++) { var c = t.charAt(j); if (c === '\\') { j++; continue; } if (c === '{') d++; else if (c === '}' && --d === 0) break; }
    return [t.slice(k + 1, j), j + 1];
  }
  var BINARIOS = /^(times|cdot|le|ge|leq|geq|approx|Rightarrow|to|pm|mp|ne|equiv|sim|propto)$/;
  // el ancho aproximado de un TeX, en caracteres de una cifra
  function anchoTex(t) {
    var w = 0, i = 0, n = t.length, g, h;
    while (i < n) {
      var c = t.charAt(i);
      if (c === '\\') {
        var m = /^\\([a-zA-Z]+|.)/.exec(t.substr(i, 30)), nom = m ? m[1] : '';
        i += m ? m[0].length : 1;
        if (nom === 'frac' || nom === 'dfrac' || nom === 'tfrac') { g = grupoTex(t, i); h = grupoTex(t, g[1]); i = h[1]; w += Math.max(anchoTex(g[0]), anchoTex(h[0])) + 0.6; }
        else if (nom === 'sqrt') { g = grupoTex(t, i); i = g[1]; w += anchoTex(g[0]) + 1.2; }
        else if (/^(text|textrm|textit|mathrm|mathit|mathbf|operatorname)$/.test(nom)) { g = grupoTex(t, i); i = g[1]; w += g[0].replace(/\\[a-zA-Z]+|[{}\\]/g, '').length * 0.9; }
        else if (nom === 'left' || nom === 'right') { g = grupoTex(t, i); i = g[1]; w += g[0] === '.' ? 0 : 0.6; }
        else if (nom === 'begin' || nom === 'end') { g = grupoTex(t, i); i = g[1]; }
        else if (nom === 'qquad') w += 4;
        else if (nom === 'quad') w += 2;
        else if (nom === ',' || nom === ';' || nom === ':' || nom === '!' || nom === ' ') w += 0.4;
        else if (BINARIOS.test(nom)) w += 2.4;
        else if (/^(ln|log|exp|max|min|sin|cos|tan|lim)$/.test(nom)) w += nom.length;
        else if (nom) w += 1.1;
        continue;
      }
      if (c === '^' || c === '_') { g = grupoTex(t, i + 1); i = g[1]; w += 0.72 * anchoTex(g[0]); continue; }
      if (c === '{') { g = grupoTex(t, i); i = g[1]; w += anchoTex(g[0]); continue; }
      i++;
      if (c === '}' || c === ' ' || c === '&') continue;
      if (c === '=' || c === '+' || c === '-' || c === '<' || c === '>') w += 2.4;
      else if (c === ',' || c === '.' || c === ';' || c === ':') w += 0.45;
      else w += 1;
    }
    return w;
  }
  var RELACIONES = ['\\approx', '\\geq', '\\leq', '\\ge', '\\le', '='];
  var SUMAS = ['\\times', '\\cdot', '+', '-'];
  var FACTORES = ['\\left', '\\frac'];
  // los trozos de una línea, cada uno empezando en un patrón a nivel 0 (un − o un + que es signo no parte)
  function trozos(l, pats) {
    var cortes = aNivel0(l, pats).filter(function (h) {
      if (!h.i) return false;
      var antes = l.slice(0, h.i).replace(/\s+$/, '');
      if (!antes) return false;
      if (h.p === '\\times' && /^\\times\s*10\^/.test(l.slice(h.i))) return false;   // 1,2 × 10⁵ no se parte
      if (h.p === '+' || h.p === '-') return !/(=|\(|\{|\[|\+|-|\\times|\\cdot|\\ge|\\le|\\geq|\\leq|\\approx|,|;|\\;|\\,|\\quad|\\qquad)$/.test(antes);
      // entre dos factores seguidos (un paréntesis o una fracción), salvo después de una función, un índice o un operador
      if (h.p === '\\left' || h.p === '\\frac') return !/(\\(ln|log|exp|max|min|sin|cos|tan|lim|sqrt)|\^|_|=|\+|-|\\times|\\cdot|\(|\[|\{|\\,|\\;)$/.test(antes);
      return true;
    }).map(function (h) { return h.i; });
    var out = [], a = 0;
    cortes.forEach(function (p) { if (l.slice(a, p).trim()) { out.push(l.slice(a, p)); a = p; } });
    out.push(l.slice(a));
    return out;
  }
  // junta los trozos en renglones de a lo sumo L; un renglón nuevo no empieza con \quad
  function empacar(segs, L) {
    var out = [], cur = '';
    segs.forEach(function (s) {
      if (cur && anchoTex(cur + s) > L) { out.push(cur); cur = s.replace(/^\s*\\q?quad\b\s*/, ''); } else cur += s;
    });
    if (cur.trim()) out.push(cur);
    return out;
  }
  function partirLinea(l, L) {
    if (anchoTex(l) <= L) return [l];
    var segs = trozos(l, ['\\qquad', '\\quad', '\\Rightarrow']);
    if (segs.length > 1) return [].concat.apply([], empacar(segs, L).map(function (x) { return partirRel(x, L); }));
    return partirRel(l, L);
  }
  function partirRel(l, L) {
    if (anchoTex(l) <= L) return [l];
    var r = empacar(trozos(l, RELACIONES), L);
    if (r.every(function (x) { return anchoTex(x) <= L; })) return r;
    var m = empacar(trozos(l, RELACIONES.concat(SUMAS)), L);
    if (m.every(function (x) { return anchoTex(x) <= L; })) return m;
    return empacar(trozos(l, RELACIONES.concat(SUMAS, FACTORES)), L);
  }
  function partir(tex, ancho) {
    var W = ancho || window.innerWidth;
    if (W >= 700) return tex;
    var L = Math.max(16, (W - 92) / 9.2), out = [];
    aNivel0(tex, ['\\\\']).map(function (h) { return h.i; }).concat([tex.length]).reduce(function (a, b) {
      out = out.concat(partirLinea(tex.slice(a, b), L));
      return b + 2;
    }, 0);
    out = out.map(function (x) { return x.trim(); }).filter(function (x) { return x; });
    return out.length > 1 ? '\\begin{gathered}' + out.join('\\\\ ') + '\\end{gathered}' : (out[0] || tex);
  }
  // Lo que aun así no cabe en su recuadro se encoge, hasta el 82 %; si todavía no cabe, el recuadro se desliza de lado.
  // Se mide otra vez cuando llega la letra de KaTeX, que cambia los anchos.
  function ajustarEcuaciones(cont) {
    Array.prototype.forEach.call(cont.querySelectorAll('.xl-ec, .xl-num'), function (e) {
      var ks = Array.prototype.slice.call(e.querySelectorAll('.katex-display > .katex'));
      if (!ks.length) return;
      ks.forEach(function (k) { k.style.fontSize = ''; });
      var base = ks.map(function (k) { return parseFloat(getComputedStyle(k).fontSize); }), f = 1;
      for (var vuelta = 0; vuelta < 3; vuelta++) {
        var exceso = e.scrollWidth - e.clientWidth;
        if (exceso <= 1 || f <= 0.82) break;
        var cs = getComputedStyle(e), util = e.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
        f = Math.max(0.82, f * util / (util + exceso) - 0.005);
        ks.forEach(function (k, i) { k.style.fontSize = (base[i] * f).toFixed(2) + 'px'; });
      }
    });
    if (document.fonts && document.fonts.status === 'loading' && !cont._xlLetra) {
      cont._xlLetra = true;
      document.fonts.ready.then(function () { cont._xlLetra = false; if (cont.isConnected) ajustarEcuaciones(cont); });
    }
  }
  function enlace(ruta, txt) {
    var url = /^(https?:)?\/\//.test(ruta) ? ruta : XL.LIBRO + ruta;
    return '<a href="' + url + '" target="_blank" rel="noopener">' + txt + ico('fuera') + '</a>';
  }
  XL.num = num; XL.un = un; XL.pct = pct; XL.kn = kn; XL.kc = kc; XL.hc = hc; XL.esc = esc; XL.nt = nt;
  XL.ico = ico; XL.K = K; XL.Ki = Ki; XL.partir = partir; XL.enlace = enlace; XL.gradiente = gradiente; XL.muestra = muestra;
  // si la pantalla es la del celular (o una ventana angosta o baja): la misma condición de la hoja
  var mqCel = window.matchMedia ? matchMedia('(max-width: 1099.98px), (max-height: 599.98px)') : { matches: false };
  XL.celular = function () { return !!mqCel.matches; };

  /* ================= Dibujo en SVG ================= */
  var NS = 'http://www.w3.org/2000/svg';
  // La paleta de las figuras del libro: cada color con un solo significado.
  var C = { tinta: '#19222F', sec: '#525C64', guia: '#8A96A3', eje: '#AEB8C2', borde: '#D3D9DF', rej: '#E3E8EE', zona: '#F1F3F5', blanco: '#FFFFFF',
    amarillo: '#FFF500', oliva: '#6E6A00', azul: '#2E5E9E', alerta: '#B3261E', fuera: '#F6D9C8',
    agua: '#E4EEF7', aguaM: '#BCD0E6', aguaO: '#8FB0CF', aceite: '#F3E9BE', aceiteM: '#E3CF7A', aceiteO: '#B08A1E',
    metal: '#C9D1D9', metalM: '#AEB8C2', metalO: '#8A96A3', metalC: '#E1E4E7' };
  function el(tag, at, padre) { var e = document.createElementNS(NS, tag); for (var k in at) e.setAttribute(k, at[k]); if (padre) padre.appendChild(e); return e; }
  function texto(padre, x, y, txt, cls, anc) { var e = el('text', { x: x, y: y, class: cls || 'f-t' }, padre); if (anc) e.setAttribute('text-anchor', anc); e.textContent = txt; return e; }
  function attrs(e, at) { for (var k in at) e.setAttribute(k, at[k]); return e; }
  function hex(c) { return [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)]; }
  function mezcla(a, b, f) { var x = hex(a), y = hex(b); return 'rgb(' + x.map(function (v, i) { return Math.round(v + (y[i] - v) * f); }).join(',') + ')'; }
  function entre(x, a, b) { return Math.max(a, Math.min(b, x)); }
  function azar(semilla) { var a = semilla >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; var t = Math.imul(a ^ (a >>> 15), 1 | a); t ^= t + Math.imul(t ^ (t >>> 7), 61 | t); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function suave(f) { f = entre(f, 0, 1); return f * f * (3 - 2 * f); }
  // instrumento ISA: círculo con las dos líneas del rótulo
  function burbuja(padre, cx, cy, l1, l2) {
    var g = el('g', {}, padre);
    el('circle', { cx: cx, cy: cy, r: 19, fill: C.blanco, stroke: C.tinta, 'stroke-width': 1.4 }, g);
    texto(g, cx, cy - 2, l1, 'f-tag', 'middle'); texto(g, cx, cy + 13, l2, 'f-tag', 'middle');
    return g;
  }
  // válvula de compuerta en una línea vertical, abierta (blanca) o cerrada (llena)
  function valvula(padre, x, y, abierta) {
    return el('path', { d: 'M' + (x - 9) + ' ' + (y - 7) + 'L' + (x + 9) + ' ' + (y + 7) + 'L' + (x + 9) + ' ' + (y - 7) + 'L' + (x - 9) + ' ' + (y + 7) + 'Z',
      fill: abierta ? C.blanco : C.tinta, stroke: C.tinta, 'stroke-width': 1.4, transform: 'rotate(90 ' + x + ' ' + y + ')' }, padre);
  }
  function flecha(padre, x1, y1, x2, y2, color, w) {
    var a = Math.atan2(y2 - y1, x2 - x1), L = 8;
    el('line', { x1: x1, y1: y1, x2: x2 - Math.cos(a) * 4, y2: y2 - Math.sin(a) * 4, stroke: color, 'stroke-width': w || 2 }, padre);
    el('path', { d: 'M' + x2 + ' ' + y2 + 'L' + (x2 - L * Math.cos(a - 0.45)) + ' ' + (y2 - L * Math.sin(a - 0.45)) + 'L' + (x2 - L * Math.cos(a + 0.45)) + ' ' + (y2 - L * Math.sin(a + 0.45)) + 'Z', fill: color }, padre);
  }
  // tangentes exteriores entre dos círculos (para una lupa)
  function tangentes(x1, y1, r1, x2, y2, r2) {
    var dx = x2 - x1, dy = y2 - y1, d = Math.hypot(dx, dy), a = Math.atan2(dy, dx), b = Math.acos((r1 - r2) / d), out = [];
    [a + b, a - b].forEach(function (t) { out.push([x1 + r1 * Math.cos(t), y1 + r1 * Math.sin(t), x2 + r2 * Math.cos(t), y2 + r2 * Math.sin(t)]); });
    return out;
  }
  XL.dib = { NS: NS, C: C, el: el, texto: texto, attrs: attrs, mezcla: mezcla, entre: entre, azar: azar, suave: suave,
    burbuja: burbuja, valvula: valvula, flecha: flecha, tangentes: tangentes };

  /* ================= Íconos (Lucide, en un solo sprite) ================= */
  var SIMBOLOS = {
    x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    rot: '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>',
    abajo: '<path d="m6 9 6 6 6-6"/>',
    der: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
    cuadros: '<rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/>',
    sigma: '<path d="M18 7V5a1 1 0 0 0-1-1H6.5a.5.5 0 0 0-.4.8l4.5 6a2 2 0 0 1 0 2.4l-4.5 6a.5.5 0 0 0 .4.8H17a1 1 0 0 0 1-1v-2"/>',
    ajustes: '<line x1="21" x2="14" y1="4" y2="4"/><line x1="10" x2="3" y1="4" y2="4"/><line x1="21" x2="12" y1="12" y2="12"/><line x1="8" x2="3" y1="12" y2="12"/><line x1="21" x2="16" y1="20" y2="20"/><line x1="12" x2="3" y1="20" y2="20"/><line x1="14" x2="14" y1="2" y2="6"/><line x1="8" x2="8" y1="10" y2="14"/><line x1="16" x2="16" y1="18" y2="22"/>',
    ayuda: '<circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><path d="M12 17h.01"/>',
    ok: '<path d="M20 6 9 17l-5-5"/>',
    alerta: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
    info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
    libro: '<path d="M12 7v14"/><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/>',
    fuera: '<path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
    menos: '<path d="M5 12h14"/>',
    mas: '<path d="M5 12h14"/><path d="M12 5v14"/>',
    play: '<polygon points="6 3 20 12 6 21 6 3"/>',
    pausa: '<rect x="14" y="4" width="4" height="16" rx="1"/><rect x="6" y="4" width="4" height="16" rx="1"/>'
  };
  var sprite = null;
  // XL.simbolos({ id: '<path …/>' }) agrega íconos al sprite; se usan con XL.ico('id').
  XL.simbolos = function (mas) {
    for (var k in mas) SIMBOLOS[k] = mas[k];
    if (sprite) pintarSprite();
  };
  function pintarSprite() {
    var h = '';
    for (var k in SIMBOLOS) h += '<symbol id="i-' + k + '" viewBox="0 0 24 24">' + SIMBOLOS[k] + '</symbol>';
    sprite.innerHTML = h;
  }

  /* ================= Preferencias de vista ================= */
  // Lo único que el simulador recuerda entre visitas: una preferencia de vista (nunca un valor del modelo).
  var PREF = 'xl:';
  XL.pref = function (clave, valor) {
    var k = PREF + (XL._id || 'x') + ':' + clave;
    try {
      if (arguments.length < 2) { var v = localStorage.getItem(k); return v == null ? undefined : JSON.parse(v); }
      if (valor === undefined) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(valor));
    } catch (e) { return undefined; }
  };
  // borra lo que guardaban los exploradores anteriores (por ejemplo, 'pou-molienda:')
  function limpiarViejo(prefijos) {
    try {
      var borrar = [];
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (prefijos.some(function (p) { return k.indexOf(p) === 0; })) borrar.push(k);
      }
      borrar.forEach(function (k) { localStorage.removeItem(k); });
    } catch (e) { /* sin almacenamiento */ }
  }

  /* ================= Las figuras: un ciclo de vida para todos los tipos ================= */
  /* Cada figura pasa por: montar (la primera vez que su escena se abre),
     poner (con cada resultado del modelo: modo 'entrar' al abrir la escena, 'cambio' cuando el estudiante mueve
     algo, 'fijo' cuando solo hay que volver a dibujar, como al cambiar el tamaño), cuadro (cada cuadro de animación
     mientras está activa), pausar y reanudar (deja de estar activa: otra escena, la pestaña oculta, la capa abierta
     o la figura fuera de la pantalla en el celular) y desmontar (al salir de la escena si se declara liberar, y al
     cambiar de operación). */
  function ponerAr(elm, vista) { if (vista && vista[0] && vista[1]) elm.style.setProperty('--ar', vista[0] + ' / ' + vista[1]); }
  // la familia de la letra de la página (la pila --sans), para los lienzos
  var familia = null;
  function familiaSans() { if (!familia) familia = getComputedStyle(document.body).fontFamily || 'sans-serif'; return familia; }
  function div(cls, padre) { var d = document.createElement('div'); d.className = cls; if (padre) padre.appendChild(d); return d; }

  var TIPOS = {};

  // Un dibujo propio en SVG: la página crea el <svg> con su viewBox y la figura dibuja dentro.
  TIPOS.svg = {
    crear: function (f) {
      var s = f.spec, v = s.vista || [400, 400];
      var svg = el('svg', { viewBox: '0 0 ' + v[0] + ' ' + v[1], role: 'img', 'aria-label': s.alt || s.titulo || '', preserveAspectRatio: 'xMidYMid meet', class: 'xl-cuerpo' });
      ponerAr(svg, v);
      return svg;
    },
    montar: function (f, listo) { f.X.svg = f.cuerpo; f.llamar('montar', f.cuerpo); listo(); },
    desmontar: function (f) { while (f.cuerpo.firstChild) f.cuerpo.removeChild(f.cuerpo.firstChild); }
  };

  // Un bloque de HTML libre (una tabla, una tarjeta, un catálogo de gráficas).
  TIPOS.html = {
    crear: function (f) { var d = div('xl-cuerpo xl-html'); if (f.spec.alt) { d.setAttribute('role', 'group'); d.setAttribute('aria-label', f.spec.alt); } ponerAr(d, f.spec.vista); return d; },
    montar: function (f, listo) { f.llamar('montar', f.cuerpo); listo(); },
    desmontar: function (f) { f.cuerpo.innerHTML = ''; }
  };

  // Un lienzo canvas. Con vista: [ancho, alto] la figura dibuja en esas unidades, centradas y a escala (como un
  // viewBox); sin vista, en píxeles CSS del recuadro. Aquí se cuida la densidad de la pantalla y el tamaño.
  TIPOS.canvas = {
    crear: function (f) {
      var d = div('xl-cuerpo xl-lienzo');
      var cv = document.createElement('canvas');
      cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', f.spec.alt || f.spec.titulo || '');
      d.appendChild(cv); f.canvas = cv;
      ponerAr(d, f.spec.vista || f.spec.proporcion || [4, 3]);
      return d;
    },
    montar: function (f, listo) {
      var X = f.X, cv = f.canvas, v = f.spec.vista;
      X.canvas = cv; X.ctx = cv.getContext('2d');
      X.ancho = v ? v[0] : 0; X.alto = v ? v[1] : 0;
      X.limpiar = function () { var c = X.ctx; c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); c.restore(); };
      // el tamaño de letra, en unidades del lienzo, que en pantalla no baja de min px (13 por defecto); y la fuente
      // completa para ctx.font, con la letra de la página
      X.letra = function (tam, min) {
        var k = (X.escala || 1) / (X._dpr || 1);
        tam = tam == null ? 15 : tam; min = min == null ? 13 : min;
        return k > 0 ? Math.max(tam, min / k) : tam;
      };
      X.fuente = function (tam, peso) { return (peso || 400) + ' ' + X.letra(tam).toFixed(2) + 'px ' + familiaSans(); };
      // al volver a montarse se mide siempre, aunque el recuadro no haya cambiado de tamaño
      X._dpr = 0;
      TIPOS.canvas.medir(f);
      f.ro = window.ResizeObserver ? new ResizeObserver(function () { if (TIPOS.canvas.medir(f)) f.redibujar(); }) : null;
      if (f.ro) f.ro.observe(f.cuerpo);
      f.llamar('montar', cv);
      listo();
    },
    medir: function (f) {
      var X = f.X, cv = f.canvas, w = f.cuerpo.clientWidth, h = f.cuerpo.clientHeight, dpr = Math.min(2, window.devicePixelRatio || 1);
      if (!w || !h) return false;
      var W = Math.round(w * dpr), H = Math.round(h * dpr);
      if (cv.width === W && cv.height === H && X._dpr === dpr) return false;
      cv.width = W; cv.height = H; X._dpr = dpr;
      var v = f.spec.vista;
      if (v) {
        var k = Math.min(w / v[0], h / v[1]);
        X.ancho = v[0]; X.alto = v[1]; X.escala = k * dpr;
        X.ctx.setTransform(dpr * k, 0, 0, dpr * k, dpr * (w - v[0] * k) / 2, dpr * (h - v[1] * k) / 2);
      } else {
        X.ancho = w; X.alto = h; X.escala = dpr;
        X.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
      f.llamar('redimensionar', X.ancho, X.alto);
      return true;
    },
    desmontar: function (f) { if (f.ro) f.ro.disconnect(); f.ro = null; if (f.X.limpiar) f.X.limpiar(); }
  };

  XL.tipos = TIPOS;

  // las velocidades de una animación: un número (multiplica el tiempo) o { valor, texto }
  function velValor(v) { return v !== null && typeof v === 'object' ? v.valor : v; }
  function velTexto(v) {
    if (v !== null && typeof v === 'object') return v.texto;
    var f = { 0.25: '¼', 0.5: '½', 0.75: '¾' }[v];
    return (f || num(v, Math.round(v) === v ? 0 : (Math.round(v * 10) === v * 10 ? 1 : 2))) + '×';
  }
  function Fig(spec, ranura, app) {
    this.spec = spec; this.ranura = ranura; this.app = app;
    this.tipo = TIPOS[spec.tipo || 'svg'];
    if (!this.tipo) throw new Error('Tipo de figura desconocido: ' + spec.tipo);
    this.estado = 'vacia'; this.activa = false;
    // la pausa y la velocidad de la animación, si la figura las declara (pausa, velocidades)
    var vs = spec.velocidades;
    this.pausada = false;
    this.vel = spec.velocidad != null ? spec.velocidad : (vs && vs.length ? (vs.map(velValor).indexOf(1) >= 0 ? 1 : velValor(vs[0])) : 1);
    this.ponerVel(this.vel);
    var self = this;
    // el contexto que recibe cada función de la figura
    this.X = { app: app, spec: spec, figura: this, reducido: XL.reducido, R: function () { return app.R(); }, estado: function () { return app.estado(); },
      pausada: function () { return self.pausada; }, velocidad: function () { return self.vel; },
      preferencia: function (clave) { return app.preferencia ? app.preferencia(clave) : undefined; },
      leyenda: function (html, lado) { self.leyenda(html, lado); } };
    this.cuerpo = this.tipo.crear(this);
    if (spec.proporcionCel) this.cuerpo.style.setProperty('--ar-cel', spec.proporcionCel[0] + ' / ' + spec.proporcionCel[1]);
    if (spec.altoCel) { this.cuerpo.style.setProperty('--alto-cel', spec.altoCel + 'px'); this.cuerpo.classList.add('xl-alto-cel'); }
    ranura.el.appendChild(this.cuerpo);
  }
  // la velocidad escogida: un número de la lista multiplica el tiempo; una velocidad { valor, texto } lo deja como está
  Fig.prototype.ponerVel = function (v) {
    var e = (this.spec.velocidades || []).filter(function (x) { return velValor(x) === v; })[0];
    this.vel = v;
    this.multiplica = typeof v === 'number' && (e === undefined || typeof e === 'number');
  };
  // La leyenda de una figura (lienzos y bloques de HTML): un recuadro arriba a la izquierda, o abajo con lado 'abajo'. Sin html, se
  // quita.
  Fig.prototype.leyenda = function (html, lado) {
    var host = this.cuerpo.tagName.toLowerCase() === 'div' ? this.cuerpo : null, d = this.ley;
    if (!host) return;
    if (!html) { if (d) d.hidden = true; return; }
    if (!d || d.parentNode !== host) { d = this.ley = div('xl-ley', host); d.setAttribute('aria-hidden', 'true'); }
    d.hidden = false;
    d.classList.toggle('abajo', lado === 'abajo');
    if (d.innerHTML !== html) d.innerHTML = html;
  };
  Fig.prototype.llamar = function (fn) {
    var f = this.spec[fn];
    if (typeof f !== 'function') return undefined;
    var args = Array.prototype.slice.call(arguments, 1); args.push(this.X);
    return f.apply(this.spec, args);
  };
  Fig.prototype.montar = function () {
    if (this.estado !== 'vacia') return;
    var self = this, token = this.token = {};
    this.estado = 'cargando';
    this.cuerpo.classList.add('xl-cargando');
    var listo = function (err) {
      if (self.token !== token) return;
      self.cuerpo.classList.remove('xl-cargando');
      if (err) { self.estado = 'error'; self.error(err); return; }
      self.estado = 'lista';
      self.app._figLista(self);
    };
    try { this.tipo.montar(this, listo); } catch (e) { listo(e); }
  };
  Fig.prototype.error = function (e) {
    if (window.console) console.error(e);
    var m = div('xl-error', this.cuerpo);
    m.textContent = 'No se pudo cargar la figura.';
  };
  Fig.prototype.poner = function (r, modo) {
    if (this.estado !== 'lista') return;
    this.llamar('poner', r, modo);
  };
  Fig.prototype.redibujar = function () { if (this.estado === 'lista') this.poner(this.app.R(), 'fijo'); };
  // en pausa la figura recibe cuadros con dt = 0 (sigue dibujando lo que no es movimiento); con otra velocidad de la lista, dt va multiplicado por ella
  Fig.prototype.anima = function () { return !!this.spec.cuadro; };
  Fig.prototype.cuadro = function (dt) {
    if (this.estado !== 'lista') return;
    this.llamar('cuadro', this.pausada ? 0 : this.multiplica ? dt * this.vel : dt, this.app.R());
  };
  Fig.prototype.activar = function (on) {
    if (on === this.activa) return;
    this.activa = on;
    if (this.estado === 'lista') this.llamar(on ? 'reanudar' : 'pausar');
  };
  Fig.prototype.desmontar = function () {
    if (this.estado === 'vacia') return;
    this.activar(false);
    if (this.estado === 'lista') this.llamar('desmontar');
    this.token = null;
    if (this.tipo.desmontar) this.tipo.desmontar(this);
    if (this.ley) { this.ley.remove(); this.ley = null; }
    var e = this.cuerpo.querySelector('.xl-error'); if (e) e.remove();
    this.cuerpo.classList.remove('xl-cargando');
    this.estado = 'vacia';
  };
  Fig.prototype.liberable = function () { return !!this.spec.liberar; };
  // Una ranura: el recuadro de una figura en la escena, con su cabecera. Si declara vistas (por ejemplo, dos
  // maneras de ver el mismo dato), cada vista es una figura y la cabecera lleva los botones para escoger.
  function Ranura(spec, i, escena, app) {
    var self = this;
    this.spec = spec; this.escena = escena; this.app = app; this.visible = true;
    var f = this.el = document.createElement('figure');
    f.className = 'xl-fig' + (spec.ancha ? ' ancha' : '') + (i === 0 ? ' primera' : '');
    if (spec.peso) f.style.flexGrow = spec.peso;
    f.hidden = true;
    var cab = this.cab = div('xl-fig-cab', f), tit = document.createElement('span');
    // el título admite un símbolo con su caja (XL.nt)
    tit.className = 'xl-fig-t'; tit.innerHTML = spec.titulo || ''; cab.appendChild(tit);
    var vistas = spec.vistas || [spec];
    this.vista = 0;
    if (spec.vistas) {
      var seg = div('xl-fig-vistas', cab);
      seg.setAttribute('role', 'group'); seg.setAttribute('aria-label', 'Vista de la figura');
      seg.innerHTML = vistas.map(function (v, j) { return '<button type="button" data-vista="' + j + '" aria-pressed="' + (j === 0) + '">' + v.etiqueta + '</button>'; }).join('');
      seg.addEventListener('click', function (ev) { var b = ev.target.closest('[data-vista]'); if (b) self.escoger(+b.dataset.vista); });
      this.seg = seg;
    }
    // la pausa y las velocidades de la animación, si la vista en pantalla las declara
    this.mandos = div('xl-fig-mandos', cab);
    this.mandos.setAttribute('role', 'group'); this.mandos.setAttribute('aria-label', 'La animación');
    this.mandos.addEventListener('click', function (ev) {
      var b = ev.target.closest('button'), g = self.actual(); if (!b) return;
      if (b.dataset.anim === 'pausa') g.pausada = !g.pausada;
      else if (b.dataset.vel != null) g.ponerVel(velValor(g.spec.velocidades[+b.dataset.vel]));
      self.pintarCab();
      var nuevo = self.mandos.querySelector(b.dataset.anim ? '[data-anim]' : '[data-vel="' + b.dataset.vel + '"]'); if (nuevo) nuevo.focus();
      app._actividad();
    });
    this.btnRep = document.createElement('button');
    this.btnRep.type = 'button'; this.btnRep.className = 'xl-mini xl-repetir';
    this.btnRep.addEventListener('click', function () { var g = self.actual(); if (g.estado === 'lista') g.llamar('repetir', app.R()); });
    cab.appendChild(this.btnRep);
    // cada vista hereda de la ranura lo que no declara (el título, el texto alternativo)
    this.figs = vistas.map(function (v) {
      var s = v;
      if (spec.vistas) { s = Object.create(v); ['titulo', 'alt'].forEach(function (k) { if (v[k] == null && spec[k] != null) s[k] = spec[k]; }); }
      return new Fig(s, self, app);
    });
    this.pintarCab();
  }
  Ranura.prototype.actual = function () { return this.figs[this.vista]; };
  Ranura.prototype.pintarCab = function () {
    var g = this.actual(), s = g.spec, red = XL.reducido();
    // con movimiento reducido no aparecen el botón de repetir (salvo repetirReducido: una muestra nueva, por ejemplo)
    // ni la pausa y las velocidades
    var rep = typeof s.repetir === 'function' && s.repetirTexto && (!red || s.repetirReducido) ? s.repetirTexto : '';
    this.btnRep.hidden = !rep;
    this.btnRep.classList.toggle('xl-rep-siempre', !!s.repetirReducido);
    if (rep) this.btnRep.innerHTML = ico('rot') + rep;
    var vs = s.velocidades && s.velocidades.length ? s.velocidades : null, anim = !red && !!(s.pausa || vs);
    this.mandos.hidden = !anim;
    this.mandos.innerHTML = !anim ? '' :
      (s.pausa ? '<button type="button" class="xl-mini xl-pausa" data-anim="pausa" aria-label="' + (g.pausada ? 'Seguir' : 'Pausar') + ' la animación" title="' + (g.pausada ? 'Seguir' : 'Pausar') + '">' + ico(g.pausada ? 'play' : 'pausa') + '</button>' : '') +
      (vs ? '<div class="xl-vel" role="group" aria-label="Velocidad de la animación">' + vs.map(function (v, j) {
        return '<button type="button" data-vel="' + j + '" aria-pressed="' + (velValor(v) === g.vel) + '">' + velTexto(v) + '</button>';
      }).join('') + '</div>' : '');
    // en el celular, una cabecera con vistas o con mandos se parte en dos renglones: el título arriba
    this.cab.classList.toggle('xl-cab-doble', !!(this.seg || anim));
    // con el atributo: un <svg> no tiene la propiedad hidden de los elementos HTML
    this.figs.forEach(function (x, j) { x.cuerpo.toggleAttribute('hidden', j !== this.vista); }, this);
    if (this.seg) this.seg.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', +b.dataset.vista === this.vista ? 'true' : 'false'); }, this);
  };
  Ranura.prototype.escoger = function (j) {
    if (j === this.vista) return;
    var vieja = this.actual();
    vieja.activar(false);
    if (vieja.liberable()) vieja.desmontar();
    this.vista = j;
    this.pintarCab();
    var g = this.actual();
    if (g.estado === 'vacia') g.montar();
    else if (g.estado === 'lista') g.poner(this.app.R(), 'entrar');
    this.app._actividad();
  };

  XL.piezas = { Ranura: Ranura, partir: partir, ajustarEcuaciones: ajustarEcuaciones, limpiarViejo: limpiarViejo,
    sprite: function () { if (!sprite) { sprite = el('svg', { width: 0, height: 0, style: 'position:absolute', 'aria-hidden': 'true', focusable: 'false' }); pintarSprite(); } return sprite; } };
})();
