# Trilha institucional original (sintetizada) — uso: python3 trilha.py saida.wav [duracao_s]
import sys, wave, numpy as np

SR = 44100
DUR = float(sys.argv[2]) if len(sys.argv) > 2 else 72.0
N = int(SR * DUR)
BPM = 100.0
BEAT = 60.0 / BPM
BAR = 4 * BEAT
rng = np.random.default_rng(7)

L = np.zeros(N); R = np.zeros(N)

def midi(m): return 440.0 * 2 ** ((m - 69) / 12)

def env(n, a, d, s, r, sus_len):
    a, d, r = int(a * SR), int(d * SR), int(r * SR); sl = max(0, int(sus_len * SR) - a - d)
    e = np.concatenate([np.linspace(0, 1, max(a, 1)), np.linspace(1, s, max(d, 1)), np.full(sl, s), np.linspace(s, 0, max(r, 1))])
    return e[:n] if len(e) >= n else np.pad(e, (0, n - len(e)))

def add(sig, t0, gain, pan=0.0):
    i = int(t0 * SR); j = min(N, i + len(sig))
    if i >= N or j <= i: return
    gl, gr = gain * np.sqrt(0.5 * (1 - pan)), gain * np.sqrt(0.5 * (1 + pan))
    L[i:j] += sig[:j - i] * gl; R[i:j] += sig[:j - i] * gr

def pad(freqs, t0, dur):
    n = int((dur + 1.5) * SR); t = np.arange(n) / SR; s = np.zeros(n)
    for f in freqs:
        for det in (-0.12, 0.0, 0.13):  # leve desafinação = som "largo"
            ff = f * 2 ** (det / 12)
            s += np.sin(2 * np.pi * ff * t + rng.random() * 6) + 0.3 * np.sin(4 * np.pi * ff * t) + 0.12 * np.sin(6 * np.pi * ff * t)
    lfo = 0.85 + 0.15 * np.sin(2 * np.pi * 0.25 * t)
    return s * lfo * env(n, 0.9, 0.6, 0.8, 1.5, dur) / (len(freqs) * 3)

def piano(f, dur=1.6):
    n = int(dur * SR); t = np.arange(n) / SR
    s = sum(np.sin(2 * np.pi * f * k * t) * (0.55 ** (k - 1)) * np.exp(-t * (2.2 + k * 0.9)) for k in range(1, 6))
    return s * np.minimum(1, t / 0.004)

def bass(f, dur):
    n = int(dur * SR); t = np.arange(n) / SR
    s = np.sin(2 * np.pi * f * t) + 0.25 * np.sin(4 * np.pi * f * t)
    return s * env(n, 0.01, 0.15, 0.7, 0.12, dur * 0.85)

def kick():
    n = int(0.35 * SR); t = np.arange(n) / SR
    f = 50 + 70 * np.exp(-t * 30)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 9)

def hat(dur=0.05):
    n = int(dur * SR); t = np.arange(n) / SR
    x = rng.standard_normal(n); x = np.diff(np.concatenate([[0], x]))  # brilho (passa-alta simples)
    return x * np.exp(-t * 70)

def swell(dur):
    n = int(dur * SR); t = np.arange(n) / SR
    x = np.convolve(rng.standard_normal(n), np.ones(12) / 12, 'same')  # sopro suave (passa-baixa)
    return x * (t / dur) ** 3 * 0.6

# Progressão em Ré maior: D – A – Bm – G (I–V–vi–IV)
CH = [[62, 66, 69, 74], [61, 64, 69, 73], [62, 66, 71, 74], [62, 67, 71, 74]]
ROOT = [38, 33, 35, 31]
ARP = [[74, 78, 81, 78], [73, 76, 81, 76], [74, 78, 83, 78], [74, 79, 83, 79]]

T_BEAT_IN, T_TR, T_FULL, T_END = 5.4, 21.6, 23.6, 66.4
if len(sys.argv) > 3: T_BEAT_IN, T_TR, T_FULL, T_END = map(float, sys.argv[3].split(','))
nbars = int(np.ceil(DUR / BAR))
for b in range(nbars):
    t0 = b * BAR; c = b % 4
    if t0 >= DUR: break
    final = t0 >= T_END
    if final:  # resolução em Ré, sustentada
        add(pad([m for m in [62, 66, 69, 74, 78]] and [midi(m) for m in [62, 66, 69, 74, 78]], t0, DUR - t0), t0, 0.22)
        add(bass(midi(38), DUR - t0), t0, 0.28)
        add(piano(midi(74), 4), t0, 0.22, 0.2); add(piano(midi(81), 4), t0 + 0.02, 0.15, -0.2)
        break
    add(pad([midi(m) for m in CH[c]], t0, BAR), t0, 0.2)
    # arpejo de "piano" em colcheias
    dens = 8 if t0 >= T_BEAT_IN else 4
    for k in range(dens):
        m = ARP[c][k % 4] + (12 if (t0 >= T_FULL and k % 8 == 7) else 0)
        add(piano(midi(m)), t0 + k * BAR / dens, 0.16 if t0 >= T_BEAT_IN else 0.12, 0.35 if k % 2 else -0.35)
    if t0 >= T_BEAT_IN and not (T_TR <= t0 < T_FULL):
        for k in range(4): add(bass(midi(ROOT[c]), BEAT * 0.95), t0 + k * BEAT, 0.3)
        for k in range(4):
            if k in (0, 2): add(kick(), t0 + k * BEAT, 0.42)
        if t0 >= T_FULL:
            for k in range(8): add(hat(), t0 + k * BEAT / 2 + 0.005, 0.05 if k % 2 else 0.03, 0.25)
            add(hat(0.18), t0 + 1 * BEAT, 0.05, -0.2); add(hat(0.18), t0 + 3 * BEAT, 0.05, -0.2)
add(swell(T_FULL - T_TR), T_TR, 0.5)

# reverb (convolução com cauda exponencial estéreo)
def reverb(x, seed):
    g = np.random.default_rng(seed); n = int(2.4 * SR); t = np.arange(n) / SR
    ir = g.standard_normal(n) * np.exp(-t * 2.6); ir[0] = 0
    m = 1 << int(np.ceil(np.log2(len(x) + n)))
    y = np.fft.irfft(np.fft.rfft(x, m) * np.fft.rfft(ir, m), m)[:len(x)]
    return y / np.max(np.abs(ir)) * 0.004
L, R = L + reverb(L, 1), R + reverb(R, 2)

# fades e normalização
fade = np.ones(N); fi, fo = int(1.2 * SR), int(4.0 * SR)
fade[:fi] = np.linspace(0, 1, fi); fade[-fo:] = np.linspace(1, 0, fo) ** 1.5
L *= fade; R *= fade
pk = max(np.max(np.abs(L)), np.max(np.abs(R))); L, R = L / pk * 0.89, R / pk * 0.89
data = (np.stack([L, R], 1) * 32767).astype('<i2')
with wave.open(sys.argv[1], 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(data.tobytes())
print('ok', sys.argv[1], DUR, 's')
