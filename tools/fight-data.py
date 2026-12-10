#!/usr/bin/env python3
"""Writes src/js/48-fight.js from tools/fight-moves.json and the photos in assets/fight/<sport>/.
Run after adding photos:  python3 tools/fight-data.py && node tools/build.mjs"""
import json, os, re
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
M = json.load(open(os.path.join(ROOT, 'tools', 'fight-moves.json')))
ph = {}
for sp in M:
    d = os.path.join(ROOT, 'assets', 'fight', sp)
    fs = set(os.listdir(d)) if os.path.isdir(d) else set()
    for mv in M[sp]['moves']:
        for g in 'fm':
            if f"{mv[0]}-{g}-start.webp" in fs and f"{mv[0]}-{g}-end.webp" in fs:
                ph.setdefault(sp, {}).setdefault(mv[0], {})[g] = 1
data = {sp: {'n': M[sp]['name'], 'd': M[sp]['lead'], 'm': M[sp]['moves']} for sp in M}
js = open(os.path.join(ROOT, 'tools', 'fight-template.js')).read()
js = js.replace('/*@DATA*/', 'var FT = ' + json.dumps(data, ensure_ascii=False) + ';\n  var FPH = ' + json.dumps(ph) + ';')
open(os.path.join(ROOT, 'src', 'js', '48-fight.js'), 'w').write(js)
print({sp: sum(len(v) for v in ph.get(sp, {}).values()) for sp in M})
