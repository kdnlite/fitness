#!/usr/bin/env python3
"""Writes src/js/46b-senior.js from tools/senior-moves.json and the photos in assets/senior/.
Run after adding photos:  python3 tools/senior-data.py && node tools/build.mjs"""
import json, os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
M = json.load(open(os.path.join(ROOT, 'tools', 'senior-moves.json')))
d = os.path.join(ROOT, 'assets', 'senior')
fs = set(os.listdir(d)) if os.path.isdir(d) else set()
ph = {}
for mv in M['moves']:
    for g in 'fm':
        if f"{mv[0]}-{g}-start.webp" in fs and f"{mv[0]}-{g}-end.webp" in fs:
            ph.setdefault(mv[0], {})[g] = 1
js = open(os.path.join(ROOT, 'tools', 'senior-template.js')).read()
js = js.replace('/*@DATA*/', 'var SNM = ' + json.dumps(M['moves'], ensure_ascii=False) + ';\n  var SNG = ' + json.dumps(M['groups']) + ';\n  var SPH = ' + json.dumps(ph) + ';')
open(os.path.join(ROOT, 'src', 'js', '46b-senior.js'), 'w').write(js)
print(len(ph), 'moves with photos;', sum(len(v) for v in ph.values()), 'pairs')
