#!/usr/bin/env python3
"""KDN Music: original instrumental tracks made from scratch with code (no samples, no third-party audio).
Each track: drums + bass + chords + lead, built from simple oscillators. Output: WAV -> MP3 via ffmpeg."""
import numpy as np, sys, os, subprocess
from scipy.signal import lfilter, butter
SR = 44100
rng = np.random.default_rng(7)

def note(n):  # midi -> Hz
    return 440.0 * 2 ** ((n - 69) / 12)

def env(n, a=0.005, d=0.1, s=0.6, r=0.1):
    t = np.arange(n) / SR; L = n / SR
    e = np.ones(n) * s
    ai = min(int(a * SR), n // 3); di = min(int(d * SR), n // 3); ri = int(min(r, L * 0.3) * SR)
    if ai: e[:ai] = np.linspace(0, 1, ai)
    if di: e[ai:ai + di] = np.linspace(1, s, len(e[ai:ai + di]))
    if ri: e[-ri:] *= np.linspace(1, 0, ri)
    return e

def osc(f, n, kind='saw', detune=0.0):
    t = np.arange(n) / SR
    out = np.zeros(n)
    for dt in ([0] if not detune else [-detune, 0, detune]):
        ph = (f * (1 + dt) * t) % 1.0
        if kind == 'saw': w = 2 * ph - 1
        elif kind == 'sq': w = np.where(ph < 0.5, 1.0, -1.0)
        elif kind == 'tri': w = 4 * np.abs(ph - 0.5) - 1
        else: w = np.sin(2 * np.pi * ph)
        out += w
    return out / (3 if detune else 1)

def lp(x, fc, order=2):
    b, a = butter(order, min(fc, SR / 2 - 100) / (SR / 2), 'low'); return lfilter(b, a, x)

def hp(x, fc, order=2):
    b, a = butter(order, fc / (SR / 2), 'high'); return lfilter(b, a, x)

def kick(n):
    t = np.arange(n) / SR
    f = 50 + 120 * np.exp(-t * 30)
    ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) * np.exp(-t * 7) * 1.0

def snare(n):
    t = np.arange(n) / SR
    return (hp(rng.standard_normal(n), 1500) * 0.6 + np.sin(2 * np.pi * 190 * t) * 0.4) * np.exp(-t * 18)

def hat(n, open_=False):
    t = np.arange(n) / SR
    return hp(rng.standard_normal(n), 7000) * np.exp(-t * (12 if open_ else 60)) * 0.35

def clap(n):
    t = np.arange(n) / SR; x = hp(rng.standard_normal(n), 1200)
    e = np.exp(-t * 25) + 0.6 * np.exp(-np.maximum(t - 0.012, 0) * 25) * (t > 0.012)
    return x * e * 0.5

def taiko(n):
    t = np.arange(n) / SR
    f = 70 + 60 * np.exp(-t * 18); ph = 2 * np.pi * np.cumsum(f) / SR
    return (np.sin(ph) + 0.25 * lp(rng.standard_normal(n), 400)) * np.exp(-t * 4)

def bell(f, n):
    t = np.arange(n) / SR
    return (np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 2.76 * t) + 0.25 * np.sin(2 * np.pi * f * 5.4 * t)) * np.exp(-t * 0.6) / 1.75

def add(buf, x, at):
    i = int(at * SR); j = min(len(buf), i + len(x))
    if i < len(buf): buf[i:j] += x[:j - i]

def reverb(x, mix=0.25):
    out = x.copy()
    for d, g in ((0.029, .5), (0.037, .45), (0.041, .4), (0.053, .35), (0.067, .3), (0.083, .25)):
        k = int(d * SR); y = np.zeros_like(x); y[k:] = x[:-k] * g
        for _ in range(3):
            y2 = np.zeros_like(y); y2[k:] = y[:-k] * g; y += y2
        out += y * mix / 3
    return out

def sidechain(x, bpm, depth=0.6):
    beat = 60 / bpm; t = np.arange(len(x)) / SR
    ph = (t % beat) / beat
    return x * (1 - depth * np.exp(-ph * 8))

def chords_prog(key, minor=True):
    # i - VI - III - VII (minor) style progression, as midi roots and triads
    if minor: degs = [(0, [0, 3, 7]), (-4, [0, 4, 7]), (3, [0, 4, 7]), (-2, [0, 4, 7])]
    else: degs = [(0, [0, 4, 7]), (7, [0, 4, 7]), (9, [0, 3, 7]), (5, [0, 4, 7])]
    return [(key + r, [key + r + i for i in tri]) for r, tri in degs]

def edm(bpm, key, bars, name, lead_scale, energy=1.0, swing=0.0):
    beat = 60 / bpm; bar = beat * 4; L = bars * bar + 2
    n = int(L * SR)
    drums = np.zeros(n); bass = np.zeros(n); pad = np.zeros(n); lead = np.zeros(n)
    prog = chords_prog(key)
    K = kick(int(0.45 * SR)); S = snare(int(0.3 * SR)); C = clap(int(0.3 * SR))
    H = hat(int(0.06 * SR)); HO = hat(int(0.25 * SR), True)
    melody_rng = np.random.default_rng(abs(hash(name)) % 2**32)
    motif = melody_rng.choice(lead_scale, 8)
    for b in range(bars):
        sec = b // 8  # 8-bar sections: intro, build, drop, break, drop, outro
        section = ['intro', 'build', 'drop', 'drop', 'break', 'build', 'drop', 'drop', 'outro'][min(sec, 8)]
        root, triad = prog[b % 4]
        t0 = b * bar
        # drums
        for q in range(4):
            if section in ('drop', 'build') or (section == 'intro' and b % 8 >= 4) or section == 'outro':
                add(drums, K, t0 + q * beat)
            if section in ('drop',) and q in (1, 3): add(drums, C * 0.9 + 0 * C, t0 + q * beat)
            if section == 'build' and q in (1, 3): add(drums, S * 0.7, t0 + q * beat)
        for e in range(8):
            if section != 'break':
                sw = swing * beat / 2 if e % 2 else 0
                add(drums, (HO if e % 2 else H) * (0.9 if section == 'drop' else 0.5), t0 + e * beat / 2 + sw)
        if section == 'build' and b % 8 == 7:
            for r16 in range(16): add(drums, S * (0.2 + r16 / 20), t0 + r16 * beat / 4)
        # bass: offbeat 8ths on root
        if section in ('drop', 'build', 'outro') or (section == 'intro' and b % 8 >= 4):
            for e in range(8):
                if e % 2 == 1 or section != 'drop':
                    seg = int(beat / 2 * 0.9 * SR)
                    x = lp(osc(note(root - 24), seg, 'saw', 0.004), 300 + 500 * energy) * env(seg, 0.003, 0.08, 0.7, 0.05)
                    add(bass, x * 0.55, t0 + e * beat / 2)
        # pad chords (every bar)
        seg = int(bar * SR)
        x = sum(osc(note(m), seg, 'saw', 0.006) for m in triad) / 3
        x = lp(x, 900 if section in ('intro', 'break', 'outro') else 2200) * env(seg, 0.2 if section in ('intro', 'break') else 0.02, 0.3, 0.7, 0.3)
        add(pad, x * (0.35 if section != 'break' else 0.5), t0)
        # lead in drops: motif in 8th notes
        if section == 'drop':
            for e in range(8):
                m = motif[(e + (b % 2) * 3) % 8] + root - key
                seg = int(beat / 2 * 0.85 * SR)
                x = lp(osc(note(m + 12), seg, 'sq', 0.005), 3500) * env(seg, 0.004, 0.1, 0.5, 0.06)
                add(lead, x * 0.22, t0 + e * beat / 2)
    pad = sidechain(pad, bpm, 0.55); bass = sidechain(bass, bpm, 0.35)
    mix = drums * 0.9 + bass + reverb(pad, 0.3) + reverb(lead, 0.25)
    return finish(mix)

def ambient(key, minutes, name, bells=True, drone=True, bpm=60):
    L = minutes * 60; n = int(L * SR); out = np.zeros(n)
    prog = chords_prog(key, minor=False); bar = 8.0
    i = 0; t = 0.0
    while t < L - 1:
        root, triad = prog[i % 4]; seg = int(min(bar + 3, L - t) * SR)
        x = sum(osc(note(m), seg, 'tri', 0.003) for m in triad + [triad[0] + 12]) / 4
        x = lp(x, 1200) * env(seg, 2.5, 1.0, 0.8, 3.0)
        add(out, x * 0.35, t); t += bar; i += 1
    if drone:
        out += lp(osc(note(key - 24), n, 'saw', 0.002), 220) * 0.12 * (0.8 + 0.2 * np.sin(2 * np.pi * np.arange(n) / SR / 13))
    if bells:
        scale = [0, 2, 4, 7, 9, 12, 14, 16]; r2 = np.random.default_rng(abs(hash(name)) % 2**32)
        tt = 2.0
        while tt < L - 6:
            f = note(key + 12 + r2.choice(scale)); add(out, bell(f, int(6 * SR)) * 0.18, tt); tt += r2.choice([2.0, 3.0, 4.0, 6.0])
    return finish(reverb(out, 0.5))

def lofi(bpm, key, bars, name):
    beat = 60 / bpm; bar = beat * 4; n = int((bars * bar + 2) * SR)
    out = np.zeros(n); prog = [(key, [key, key + 4, key + 7, key + 11]), (key + 9, [key + 9, key + 12, key + 16, key + 19]),
                              (key + 2, [key + 2, key + 5, key + 9, key + 12]), (key + 7, [key + 7, key + 11, key + 14, key + 17])]
    K = kick(int(0.4 * SR)) * 0.8; S = snare(int(0.25 * SR)) * 0.5; H = hat(int(0.05 * SR)) * 0.5
    for b in range(bars):
        root, ch = prog[b % 4]; t0 = b * bar
        seg = int(bar * SR)
        x = sum(osc(note(m), seg, 'tri') for m in ch) / 4
        add(out, lp(x, 1400) * env(seg, 0.01, 0.6, 0.5, 0.4) * 0.4, t0)
        add(out, lp(osc(note(root - 24), seg, 'sine'), 200) * env(seg, 0.01, 0.4, 0.6, 0.2) * 0.45, t0)
        for q, s in ((0, K), (1, S), (2.5, K), (3, S)): add(out, s, t0 + q * beat)
        for e in range(8): add(out, H, t0 + e * beat / 2 + (beat * 0.08 if e % 2 else 0))
    noise = lp(rng.standard_normal(n), 3000) * 0.012
    return finish(lp(out, 5000) + noise)

def taiko_track(bpm, key, bars, name):
    beat = 60 / bpm; bar = beat * 4; n = int((bars * bar + 2) * SR); out = np.zeros(n)
    T = taiko(int(1.0 * SR)); Ts = taiko(int(0.5 * SR)) * 0.6
    pat = [(0, T), (1.5, Ts), (2, T), (3, Ts), (3.5, Ts)]
    scale = [0, 3, 5, 7, 10]; r2 = np.random.default_rng(abs(hash(name)) % 2**32)
    for b in range(bars):
        t0 = b * bar
        for q, s in pat: add(out, s, t0 + q * beat)
        if b % 2 == 0:
            seg = int(bar * 2 * SR)
            add(out, lp(osc(note(key - 12), seg, 'saw', 0.004), 500) * env(seg, 0.5, 0.5, 0.6, 1.0) * 0.2, t0)
        if b >= 4 and b % 8 < 6:
            for e in range(4):
                m = key + 12 + r2.choice(scale); seg = int(beat * 0.9 * SR)
                add(out, lp(osc(note(m), seg, 'tri'), 2500) * env(seg, 0.05, 0.2, 0.6, 0.2) * 0.18, t0 + e * beat)
    return finish(reverb(out, 0.35))

def finish(x):
    x = hp(x, 30)
    x = np.tanh(x * 1.2)
    peak = np.max(np.abs(x)) or 1
    x = x / peak * 0.89
    f = int(1.5 * SR); x[:f] *= np.linspace(0, 1, f); x[-f * 2:] *= np.linspace(1, 0, f * 2)
    return x

TRACKS = {
  'gym-power-128':    lambda: edm(128, 57, 72, 'gym-power', [57, 60, 62, 64, 67, 69, 72], 1.0),
  'cardio-rush-140':  lambda: edm(140, 62, 80, 'cardio-rush', [62, 65, 67, 69, 72, 74, 77], 1.2),
  'iron-will-124':    lambda: edm(124, 52, 64, 'iron-will', [52, 55, 57, 59, 62, 64, 67], 0.8, swing=0.1),
  'lofi-cooldown-84': lambda: lofi(84, 60, 48, 'lofi'),
  'yoga-flow':        lambda: ambient(57, 3.0, 'yoga-flow', bells=True, drone=False),
  'meditation-calm':  lambda: ambient(50, 4.0, 'meditation', bells=True, drone=True),
  'dojo-drums-100':   lambda: taiko_track(100, 50, 56, 'dojo'),
  'beast-mode-130':   lambda: edm(130, 55, 72, 'beast-mode', [55, 58, 60, 62, 65, 67, 70], 1.1),
  'heavy-lift-126':   lambda: edm(126, 45, 64, 'heavy-lift', [45, 48, 50, 52, 55, 57, 60], 0.7),
  'pump-up-132':      lambda: edm(132, 60, 72, 'pump-up', [60, 63, 65, 67, 70, 72, 75], 1.0, swing=0.05),
  'sprint-150':       lambda: edm(150, 64, 80, 'sprint', [64, 67, 69, 71, 74, 76, 79], 1.3),
  'treadmill-run-136':lambda: edm(136, 59, 72, 'treadmill', [59, 62, 64, 66, 69, 71, 74], 1.0),
  'hiit-blast-145':   lambda: edm(145, 53, 80, 'hiit', [53, 56, 58, 60, 63, 65, 68], 1.2),
  'fight-night-128':  lambda: edm(128, 50, 72, 'fight-night', [50, 53, 55, 57, 60, 62, 65], 0.9, swing=0.12),
  'warrior-drums-110':lambda: taiko_track(110, 48, 60, 'warrior'),
  'shadow-fight-118': lambda: taiko_track(118, 55, 64, 'shadow'),
  'lofi-stretch-78':  lambda: lofi(78, 65, 44, 'lofi-stretch'),
  'sunrise-yoga':     lambda: ambient(62, 3.0, 'sunrise', bells=True, drone=False),
  'deep-breath':      lambda: ambient(53, 3.4, 'deep-breath', bells=False, drone=True),
  'sleep-calm':       lambda: ambient(48, 4.0, 'sleep', bells=True, drone=True),
}
if __name__ == '__main__':
    out = sys.argv[1]; os.makedirs(out, exist_ok=True)
    names = sys.argv[2:] or list(TRACKS)
    for k in names:
        x = TRACKS[k]()
        st = np.stack([x, np.roll(x, int(0.006 * SR)) * 0.98], 1)  # light stereo width
        wav = os.path.join(out, k + '.wav')
        import wave
        with wave.open(wav, 'wb') as w:
            w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((st * 32767).astype('<i2').tobytes())
        mp3 = os.path.join(out, k + '.mp3')
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', wav, '-codec:a', 'libmp3lame', '-b:a', '160k', mp3], check=True)
        os.remove(wav)
        print(k, round(len(x) / SR), 's', os.path.getsize(mp3) // 1024, 'KB')
