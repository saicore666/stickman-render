#!/usr/bin/env python3
"""Synthesize background music loop + SFX for stickman storytelling."""
import os, wave
import numpy as np

SR = 44100
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "assets")
os.makedirs(OUT, exist_ok=True)

def save(name, x):
    x = np.clip(x, -1, 1)
    with wave.open(os.path.join(OUT, name), "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes((x * 32767).astype(np.int16).tobytes())
    print(name, f"{len(x)/SR:.2f}s peak={np.max(np.abs(x)):.2f}")

def lowpass(x, k):
    if k <= 1:
        return x
    kernel = np.ones(k) / k
    return np.convolve(x, kernel, mode="same")

# ---- music: gentle Am-F-C-G pad + pluck arpeggio, 64 s ----
chords = [
    [110.0, 164.8, 220.0, 261.6],   # Am
    [87.3, 130.8, 174.6, 220.0],    # F
    [130.8, 196.0, 261.6, 329.6],   # C
    [98.0, 146.8, 196.0, 246.9],    # G
]
chord_dur, total = 2.4, 64.0
t = np.arange(int(SR * total)) / SR
music = np.zeros_like(t)
rng = np.random.default_rng(7)
n_chords = int(total / chord_dur) + 1
for ci in range(n_chords):
    start = ci * chord_dur
    freqs = chords[ci % 4]
    # pad
    seg = np.zeros_like(t)
    for f in freqs:
        seg += np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * f * 2 * t)
    env = np.clip((t - start) / 0.7, 0, 1) * np.clip((start + chord_dur + 0.7 - t) / 0.7, 0, 1)
    music += seg * env * 0.055
    # pluck arpeggio: 4 notes per chord from upper tones
    for ni in range(4):
        nt = start + ni * 0.6 + 0.05
        f = freqs[1 + (ni % 3)] * 2
        idx = (t >= nt) & (t < nt + 0.9)
        tt = t[idx] - nt
        music[idx] += (np.sin(2 * np.pi * f * tt) + 0.3 * np.sin(2 * np.pi * f * 3 * tt)) \
            * np.exp(-tt * 5.5) * 0.11
music = lowpass(music, 24)
fade = int(SR * 1.2)
music[:fade] *= np.linspace(0, 1, fade)
music[-fade:] *= np.linspace(1, 0, fade)
music *= 0.55 / max(1e-9, np.max(np.abs(music)))
save("music.wav", music)

# ---- SFX ----
def env_decay(n, tau):
    return np.exp(-np.arange(n) / (SR * tau))

# pop
n = int(SR * 0.16)
tt = np.arange(n) / SR
freq = 620 * np.exp(-tt * 14) + 140
phase = 2 * np.pi * np.cumsum(freq) / SR
save("pop.wav", np.sin(phase) * env_decay(n, 0.045) * 0.8)

# stamp thud
n = int(SR * 0.42)
tt = np.arange(n) / SR
thump = np.sin(2 * np.pi * 68 * tt) * env_decay(n, 0.11)
noise = lowpass(rng.standard_normal(n), 90) * env_decay(n, 0.05)
save("stamp.wav", (thump * 0.95 + noise * 1.6) * 0.9)

# ding
n = int(SR * 0.7)
tt = np.arange(n) / SR
save("ding.wav", (np.sin(2 * np.pi * 1568 * tt) + 0.5 * np.sin(2 * np.pi * 2093 * tt))
     * env_decay(n, 0.22) * 0.5)

# whoosh
n = int(SR * 0.45)
tt = np.arange(n) / SR
noise = rng.standard_normal(n)
sweep = np.zeros(n)
for i in range(n):
    k = int(160 - 130 * (i / n))  # opening filter
    lo = max(0, i - k)
    sweep[i] = noise[lo:i + 1].mean()
sweep *= np.sin(np.pi * tt / tt[-1]) ** 1.5
sweep *= 0.7 / max(1e-9, np.max(np.abs(sweep)))
save("whoosh.wav", sweep)
print("selesai")
