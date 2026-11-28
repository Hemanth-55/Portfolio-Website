"""'Walk Out': an original hard-rock loop for Hemi's site, composed and synthesised in code.
E minor, 150 BPM, 16 bars, seamless loop. No samples, no third-party audio."""
import numpy as np
from scipy import signal
import wave, sys

SR = 44100
BPM = 150
BEAT = 60 / BPM
BAR = 4 * BEAT
S16 = BEAT / 4
BARS = 16
L = int(round(BARS * BAR * SR))
TAIL = int(3 * SR)
rng = np.random.default_rng(7)

def buf():
    return np.zeros((2, L + TAIL))

def place(bus, x, t, pan=0.0, gain=1.0):
    i = int(round(t * SR))
    if x.ndim == 1:
        l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
        x = np.vstack([x * l * 1.414, x * r * 1.414])
    n = min(x.shape[1], bus.shape[1] - i)
    if n > 0:
        bus[:, i:i + n] += x[:, :n] * gain

def bp(x, lo, hi, order=2):
    sos = signal.butter(order, [lo, hi], 'bandpass', fs=SR, output='sos'); return signal.sosfilt(sos, x)
def hp(x, f, order=2):
    sos = signal.butter(order, f, 'highpass', fs=SR, output='sos'); return signal.sosfilt(sos, x)
def lp(x, f, order=2):
    sos = signal.butter(order, f, 'lowpass', fs=SR, output='sos'); return signal.sosfilt(sos, x)
def T(d): return np.arange(int(d * SR)) / SR
def saw(f, t, ph=0.0): return 2 * ((f * t + ph) % 1) - 1
def note(n): return 440 * 2 ** ((n - 69) / 12)  # midi -> Hz

# ---------------- drums ----------------
def kick():
    t = T(.45); f = 48 + 120 * np.exp(-t / .028)
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / .26)
    click = hp(rng.standard_normal(len(t)), 3000) * np.exp(-t / .004) * .5
    return np.tanh((body + click) * 2.2) * .95
def snare():
    t = T(.5)
    n = bp(rng.standard_normal(len(t)), 1500, 7500) * np.exp(-t / .11)
    tone = np.sin(2 * np.pi * 186 * t) * np.exp(-t / .05) + .5 * np.sin(2 * np.pi * 330 * t) * np.exp(-t / .03)
    return np.tanh((n * .9 + tone * .7) * 1.6) * .8
def hat(open_=False):
    t = T(.35 if open_ else .06)
    return hp(rng.standard_normal(len(t)), 7500, 4) * np.exp(-t / (.12 if open_ else .018)) * .35
def tom(f0):
    t = T(.5); f = f0 * (1 + .5 * np.exp(-t / .05))
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / .22) * .8
def crash():
    t = T(2.6)
    return hp(rng.standard_normal(len(t)), 4000) * np.exp(-t / .9) * .32

def reverb_ir(sec=1.6, decay=.45):
    t = T(sec)
    ir = np.vstack([rng.standard_normal(len(t)), rng.standard_normal(len(t))]) * np.exp(-t / decay)
    ir = lp(ir, 6000); ir[:, :int(.012 * SR)] *= np.linspace(0, 1, int(.012 * SR)); return ir / np.abs(ir).sum(axis=1, keepdims=True).max() * 18

def verb(bus, mix, ir):
    wet = np.vstack([signal.fftconvolve(bus[0], ir[0])[:bus.shape[1]], signal.fftconvolve(bus[1], ir[1])[:bus.shape[1]]])
    return bus + wet * mix

# ---------------- guitar ----------------
def power(root_midi, dur, palm=False, detune=0.0):
    t = T(dur + .12)
    v = np.zeros(len(t))
    for semi, g in ((0, 1), (7, .8), (12, .6)):
        f = note(root_midi + semi)
        for c in (-6, 6):
            v += g * saw(f * 2 ** ((c + detune) / 1200), t, rng.random())
    env = np.minimum(1, t / .004)
    rel = np.clip((dur + .1 - t) / .1, 0, 1)
    env *= (np.exp(-t / .07) * .9 + .1 if palm else .75 + .25 * np.exp(-t / .25)) * rel
    x = np.tanh(v * env * 3.2)
    x = hp(x, 90)
    x = lp(x, 1400 if palm else 4200, 4)
    return x * (.5 if palm else .42)

def gtr(bus, root, t0, dur, palm=False):
    place(bus, power(root, dur, palm, -3), t0, -.75)
    place(bus, power(root, dur, palm, 4), t0 + .011, .75)

def bass(bus, root, t0, dur):
    t = T(dur + .05); f = note(root - 12)
    x = .7 * saw(f, t) + .6 * np.sin(2 * np.pi * f * t)
    env = np.minimum(1, t / .003) * np.clip((dur + .04 - t) / .04, 0, 1)
    place(bus, lp(np.tanh(x * env * 1.8), 700, 3) * .55, t0)

def lead(bus, midi, t0, dur):
    t = T(dur + .05); f = note(midi)
    vib = 1 + .006 * np.sin(2 * np.pi * 5.6 * t) * np.clip((t - .15) / .2, 0, 1)
    ph = np.cumsum(f * vib) / SR
    x = .6 * (2 * (ph % 1) - 1) + .4 * np.sign(np.sin(2 * np.pi * ph * 1.003))
    env = np.minimum(1, t / .01) * (.8 + .2 * np.exp(-t / .2)) * np.clip((dur + .04 - t) / .05, 0, 1)
    place(bus, lp(np.tanh(x * env * 1.4), 3200, 2) * .22, t0)

# ---------------- arrangement ----------------
E, G, A, B, C, D = 40, 43, 45, 47, 48, 50  # E2 power-chord roots (low E string)
drums, gt, bs, ld, cym = buf(), buf(), buf(), buf(), buf()
K, S_, H = kick(), snare(), hat()
HO = hat(True)

for bar in range(BARS):
    b0 = bar * BAR
    sec = bar // 4  # 0 chug, 1 riff, 2 riff+lead, 3 big hits + fill
    # drums
    if sec in (0, 1, 2):
        for k in (0, 6, 8, 11) if sec else (0, 8, 10):
            place(drums, K, b0 + k * S16)
        for s in (4, 12):
            place(drums, S_, b0 + s * S16, .1)
        for h in range(8):
            place(drums, HO if (sec and h == 7) else H, b0 + h * 2 * S16, .35, .9 if h % 2 else .6)
    else:
        for k in (0, 3, 6, 8):
            place(drums, K, b0 + k * S16)
        place(drums, S_, b0 + 8 * S16, .1)
        for h in range(4):
            place(drums, HO, b0 + h * 4 * S16, .35, .5)
        if bar == BARS - 1:  # tom fill back to the top
            for i, (f, pos) in enumerate(((160, 8), (160, 9), (130, 10), (130, 11), (105, 12), (105, 13), (88, 14), (88, 15))):
                place(drums, tom(f), b0 + pos * S16, -.4 + i * .1, .9)
            place(drums, S_, b0 + 14 * S16, .1, .7); place(drums, S_, b0 + 15 * S16, .1, .9)
    if bar % 4 == 0:
        place(cym, crash(), b0, -.3)
    # guitars + bass
    if sec == 0:
        pat = [1, 0, 1, 1, 0, 1, 1, 0, 1, 0, 1, 1, 0, 1, 2, 2]
        for i, p in enumerate(pat):
            if p == 1: gtr(gt, E, b0 + i * S16, S16 * .9, palm=True); bass(bs, E, b0 + i * S16, S16 * .9)
            if p == 2: gtr(gt, G if bar % 2 else A, b0 + i * S16, S16 * .95); bass(bs, G if bar % 2 else A, b0 + i * S16, S16 * .9)
    elif sec in (1, 2):
        prog = [(E, 0, 3), (E, 3, 3), (G, 6, 2), (A, 8, 3), (A, 11, 3), (G, 14, 2)] if bar % 2 == 0 else \
               [(C, 0, 3), (C, 3, 3), (D, 6, 2), (B, 8, 6), (B - 12 + 12, 14, 2)]
        for r, st, ln in prog:
            gtr(gt, r, b0 + st * S16, ln * S16 * .96); bass(bs, r, b0 + st * S16, ln * S16 * .95)
    else:
        for r, st, ln in ((E, 0, 3), (E, 3, 3), (E, 6, 2), (G, 8, 4) if bar % 2 == 0 else (C, 8, 4), (A, 12, 4) if bar % 2 == 0 else (B, 12, 4)):
            gtr(gt, r, b0 + st * S16, ln * S16 * .96); bass(bs, r, b0 + st * S16, ln * S16 * .95)
    # lead hook in section 3
    if sec == 2:
        hook = [[(76, 0, 2), (79, 2, 2), (81, 4, 3), (79, 7, 1), (76, 8, 4), (74, 12, 4)],
                [(72, 0, 3), (74, 3, 3), (76, 6, 2), (71, 8, 8)]][bar % 2]
        if bar == 11: hook = [(76, 0, 2), (79, 2, 2), (83, 4, 4), (81, 8, 2), (79, 10, 2), (78, 12, 4)]
        for m, st, ln in hook:
            lead(ld, m, b0 + st * S16, ln * S16 * .97)

ir = reverb_ir()
drums = verb(drums, .18, ir)
ld = verb(ld, .45, ir)
# lead echo (dotted eighth)
d = int(3 * S16 * SR); echo = np.zeros_like(ld); echo[:, d:] = ld[:, :-d] * .32; echo[[0, 1], 2 * d:] += ld[[1, 0], :-2 * d] * .14
ld = ld + echo

mix = drums * 1.0 + gt * .85 + bs * 1.0 + ld * 1.1 + cym * .8
# seamless loop: fold the tail back onto the start
loop = mix[:, :L].copy(); loop[:, :TAIL] += mix[:, L:L + TAIL]
# gentle bus glue + limiter
loop = hp(loop, 30)
peak = np.abs(loop).max(); loop = loop / peak * 1.6
loop = np.tanh(loop) / np.tanh(1.6) * .89
rms = 20 * np.log10(np.sqrt((loop ** 2).mean()))
print(f"length {L / SR:.2f}s  rms {rms:.1f} dBFS  peak {20*np.log10(np.abs(loop).max()):.1f} dBFS")
out = (loop.T * 32767).astype('<i2')
with wave.open(sys.argv[1], 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(out.tobytes())
