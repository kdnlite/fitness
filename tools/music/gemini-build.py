#!/usr/bin/env python3
"""Import Gemini tracks listed in tools/music/gemini.json: mp3 audio + Gemini's own cover art as thumbnail,
then write src/js/07l-music-data.js. Usage: python3 tools/music/gemini-build.py <folder with staged mp4s>"""
import json, os, subprocess, sys
src = sys.argv[1]; L = json.load(open('tools/music/gemini.json'))
# batch 3: 210 songs in 7 categories; titles come from Gemini (tools/music/titles.json)
QM = json.load(open('tools/music/queue-meta.json')); TT = json.load(open('tools/music/titles.json')) if os.path.exists('tools/music/titles.json') else {}
for tid,(genre,cat) in QM.items():
    if TT.get(tid): L.append([tid, TT[tid], genre, cat, 'kdn-gm3-'+tid+'.mp4'])
os.makedirs('assets/music/thumbs', exist_ok=True)
out = []
for tid, title, meta, pl, f in L:
    mp4 = os.path.join(src, f); mp3 = f'assets/music/{tid}.mp3'; th = f'assets/music/thumbs/{tid}.webp'
    if os.path.exists(mp4) and not (os.path.exists(mp3) and os.path.exists(th) and os.path.getmtime(mp3) >= os.path.getmtime(mp4)):
        subprocess.run(['ffmpeg','-y','-loglevel','error','-i',mp4,'-vn','-codec:a','libmp3lame','-b:a','112k',mp3],check=True)
        subprocess.run(['ffmpeg','-y','-loglevel','error','-ss','1','-i',mp4,'-frames:v','1','-vf','crop=min(iw\\,ih):min(iw\\,ih),scale=360:360','-quality','82',th],check=True)
    if os.path.exists(mp3) and os.path.exists(th):
        import hashlib
        v = hashlib.md5(open(mp3,'rb').read()+open(th,'rb').read()).hexdigest()[:8]
        out.append([tid, title, meta, pl, v])
open('src/js/07l-music-data.js','w').write('  /* Music library: tracks made with Google Gemini (names and cover art from Gemini). Built by tools/music/gemini-build.py */\n  var KMG = '+json.dumps(out, ensure_ascii=False)+';\n')
print(len(out), 'tracks')
