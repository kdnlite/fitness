#!/usr/bin/env python3
"""17 extra original meditation tracks: drones, bowls, rain, ocean, flute-like tones. Made from scratch in code."""
import sys, os, subprocess, wave, numpy as np
sys.path.insert(0, os.path.dirname(__file__))
from synth import SR, osc, lp, hp, env, bell, add, reverb, finish, note, chords_prog, ambient
def noise(n, seed): return np.random.default_rng(seed).standard_normal(n)
def rain(n, seed):
    x = hp(lp(noise(n, seed), 6000), 400) * 0.05
    r = np.random.default_rng(seed + 1)
    for t in r.uniform(0, n / SR - 0.05, int(n / SR * 25)):
        k = int(0.02 * SR); add(x, hp(noise(k, int(t * 100)), 2500) * np.exp(-np.arange(k) / SR * 300) * r.uniform(.02, .08), t)
    return x
def ocean(n, seed):
    t = np.arange(n) / SR
    return lp(noise(n, seed), 900) * (0.35 + 0.65 * (0.5 + 0.5 * np.sin(2 * np.pi * t / 9.0)) ** 2) * 0.18
def drone(key, n, kind='saw', fc=260, lvl=.16):
    t = np.arange(n) / SR
    x = lp(osc(note(key - 24), n, kind, 0.002) + 0.6 * osc(note(key - 17), n, kind, 0.002), fc)
    return x * lvl * (0.75 + 0.25 * np.sin(2 * np.pi * t / 17))
def bowls(key, n, seed, gap=(6, 11), lvl=.22):
    out = np.zeros(n); r = np.random.default_rng(seed); t = 1.5
    while t < n / SR - 8:
        f = note(key + r.choice([0, 7, 12, 19])); add(out, bell(f, int(10 * SR)) * lvl, t); t += r.uniform(*gap)
    return out
def flute(key, n, seed, lvl=.12):
    out = np.zeros(n); r = np.random.default_rng(seed); scale = [0, 2, 4, 7, 9, 12]; t = 4.0
    while t < n / SR - 6:
        d = r.uniform(2.0, 4.0); k = int(d * SR); tt = np.arange(k) / SR
        f = note(key + 12 + r.choice(scale)) * (1 + 0.004 * np.sin(2 * np.pi * 5 * tt))
        ph = 2 * np.pi * np.cumsum(f) / SR
        x = (np.sin(ph) + 0.15 * np.sin(2 * ph)) + 0.03 * lp(noise(k, int(t)), 3000)
        add(out, x * env(k, 0.6, 0.3, 0.8, 1.0) * lvl, t); t += d + r.uniform(1.5, 4.0)
    return out
def om(key, n):
    t = np.arange(n) / SR; f = note(key - 24)
    x = sum(np.sin(2 * np.pi * f * h * t) / h for h in (1, 2, 3, 4, 5))
    return lp(x, 500) * 0.14 * (0.6 + 0.4 * np.sin(2 * np.pi * t / 12 - 1.5) ** 2)
def pad(key, n, seed, minor=False):
    out = np.zeros(n); prog = chords_prog(key, minor=minor); t = 0.0; i = 0
    while t < n / SR - 1:
        _, tri = prog[i % 4]; k = int(min(11, n / SR - t) * SR)
        x = sum(osc(note(m), k, 'tri', 0.003) for m in tri) / 3
        add(out, lp(x, 1000) * env(k, 3.0, 1.0, 0.8, 3.0) * 0.28, t); t += 9; i += 1
    return out
M = 60
T = {
 'med-rain-calm':      lambda n: pad(57, n, 1) + rain(n, 1),
 'med-ocean-breath':   lambda n: pad(52, n, 2) + ocean(n, 2),
 'med-tibetan-bowls':  lambda n: drone(50, n) + bowls(50, n, 3),
 'med-om-chant':       lambda n: om(48, n) + bowls(48, n, 4, (10, 16), .15),
 'med-bamboo-flute':   lambda n: pad(62, n, 5) + flute(62, n, 5),
 'med-night-forest':   lambda n: drone(45, n, 'tri', 200) + rain(n, 6) * .5 + flute(57, n, 6, .07),
 'med-morning-light':  lambda n: pad(64, n, 7) + bowls(64, n, 7, (5, 9), .14),
 'med-deep-focus':     lambda n: drone(47, n, 'saw', 320, .2) + pad(59, n, 8, True) * .7,
 'med-heart-calm':     lambda n: pad(55, n, 9) + flute(55, n, 9, .09),
 'med-chakra-tones':   lambda n: om(53, n) + pad(53, n, 10) * .6 + bowls(65, n, 10, (8, 12), .12),
 'med-cloud-float':    lambda n: pad(60, n, 11) * 1.2 + ocean(n, 11) * .4,
 'med-mountain-wind':  lambda n: drone(43, n, 'tri', 300) + hp(lp(noise(n, 12), 1200), 200) * .05 * (0.6 + 0.4 * np.sin(2 * np.pi * np.arange(n) / SR / 11)),
 'med-temple-bells':   lambda n: drone(52, n, 'tri', 220, .12) + bowls(64, n, 13, (4, 7), .18),
 'med-river-flow':     lambda n: pad(58, n, 14) + hp(lp(noise(n, 14), 2500), 300) * .04,
 'med-inner-peace':    lambda n: om(50, n) * .8 + pad(62, n, 15) * .8 + flute(62, n, 15, .06),
 'med-starlight':      lambda n: pad(61, n, 16, True) + bowls(73, n, 16, (3, 6), .1),
 'med-gentle-sleep':   lambda n: drone(41, n, 'sine', 180, .25) + pad(53, n, 17) * .6 + ocean(n, 17) * .3,
}
if __name__ == '__main__':
    out = sys.argv[1]; names = sys.argv[2:] or list(T)
    for k in names:
        n = int(4 * M * SR)
        x = finish(reverb(T[k](n), 0.45))
        st = np.stack([x, np.roll(x, int(0.008 * SR)) * 0.98], 1)
        w = os.path.join(out, k + '.wav')
        with wave.open(w, 'wb') as f:
            f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes((st * 32767).astype('<i2').tobytes())
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', w, '-b:a', '96k', os.path.join(out, k + '.mp3')], check=True); os.remove(w)
        print(k, os.path.getsize(os.path.join(out, k + '.mp3')) // 1024, 'KB', flush=True)
