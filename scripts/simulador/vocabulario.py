#!/usr/bin/env python3
"""Pasa los textos de una operación al vocabulario de la página única: «explorador» → «simulador», «Configuraciones» → «Casos».
Los comentarios que hablan del explorador anterior no cambian. La referencia de la prueba se cambia igual, para que siga comparando.
    python3 scripts/simulador/vocabulario.py agitacion bombas …"""
import re, sys, glob, os
RAIZ = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
S = os.path.join(RAIZ, 'public/classroom/iqya-2031-2027-10/simulaciones/simulador')
def pasa(s):
    s = re.sub(r"(?<![.\w/-])([Ee])xplorador(?!_|-libro|\.R|\.| anterior| de siempre|es\b|\s*=)", lambda m: 'S' + 'imulador' if m.group(1) == 'E' else 'simulador', s)
    s = re.sub(r"(?<![.\w/-])([Ee])xplorador(?=\.(\s|'|$|<|\"))", lambda m: 'Simulador' if m.group(1) == 'E' else 'simulador', s)
    s = s.replace('están en Configuraciones', 'están en «Casos»').replace('está en Configuraciones', 'está en «Casos»').replace('Abrir las configuraciones', 'Abrir los casos')
    return s
for op in sys.argv[1:]:
    for f in sorted(glob.glob(f'{S}/{op}/*.js')) + [os.path.join(os.path.dirname(os.path.abspath(__file__)), 'numeros', op + '.json')]:
        if not os.path.exists(f): continue
        a = open(f, encoding='utf8').read(); b = pasa(a)
        if a != b: open(f, 'w', encoding='utf8').write(b); print(os.path.relpath(f, RAIZ), sum(x != y for x, y in zip(a.split('\n'), b.split('\n'))), 'renglones')
