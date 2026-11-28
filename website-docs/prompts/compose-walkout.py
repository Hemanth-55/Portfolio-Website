"""'Walk Out' v2: melodic, Anirudh-style energy. Original melody and chords, synthesised in code.
A minor (harmonic colour: E major as the V), 128 BPM, 16 bars, seamless loop.
Intro (whistle + plucks + parai) -> drop (supersaw hook, claps, sub bass, pumping pads) -> hook variation -> build back."""
import numpy as np
from scipy import signal
import wave, sys

SR = 44100; BPM = 128; BEAT = 60 / BPM; BAR = 4 * BEAT; S16 = BEAT / 4; BARS = 16
L = int(round(BARS * BAR * SR)); TAIL = int(3 * SR)
rng = np.random.default_rng(11)

def buf(): return np.zeros((2, L + TAIL))
def T(d): return np.arange(int(d * SR)) / SR
def place(bus, x, t, pan=0.0, gain=1.0):
    i = int(round(t * SR))
    if x.ndim == 1:
        l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
        x = np.vstack([x * l * 1.414, x * r * 1.414])
    n = min(x.shape[1], bus.shape[1] - i)
    if n > 0: bus[:, i:i + n] += x[:, :n] * gain
def filt(x, kind, f, order=2):
    return signal.sosfilt(signal.butter(order, f, kind, fs=SR, output='sos'), x)
def mtof(m): return 440 * 2 ** ((m - 69) / 12)
def saw(ph): return 2 * (ph % 1) - 1

# ---------------- instruments ----------------
def supersaw(m, dur, bright=3500, voices=7, spread=18, att=.01):
    t = T(dur + .25); f = mtof(m); out = np.zeros((2, len(t)))
    for v in range(voices):
        c = (v - (voices - 1) / 2) / ((voices - 1) / 2) * spread
        s = saw(f * 2 ** (c / 1200) * t + rng.random())
        pan = (v / (voices - 1)) * 2 - 1
        out[0] += s * (1 - pan) * .5; out[1] += s * (1 + pan) * .5
    env = np.minimum(1, t / att) * np.clip((dur + .2 - t) / .2, 0, 1)
    out *= env / voices * 2.2
    return np.vstack([filt(out[0], 'lowpass', bright, 2), filt(out[1], 'lowpass', bright, 2)])

def lead(m, dur):  # bright hook: supersaw + octave-up square for bite, glide-free, slight vibrato
    t = T(dur + .25); f = mtof(m)
    vib = 1 + .004 * np.sin(2 * np.pi * 5.8 * t) * np.clip((t - .18) / .2, 0, 1)
    ph = np.cumsum(f * vib) / SR
    sq = np.sign(np.sin(2 * np.pi * ph * 2)) * .18
    env = np.minimum(1, t / .008) * (.75 + .25 * np.exp(-t / .15)) * np.clip((dur + .06 - t) / .08, 0, 1)
    ss = supersaw(m, dur, bright=5200, voices=7, spread=14, att=.008)[:, :len(t)]
    return ss * .9 + filt(sq * env, 'lowpass', 4500)[None, :] * .5

def whistle(m, dur):  # airy whistle: sine + breath, expressive vibrato and scoop
    t = T(dur + .2); f = mtof(m)
    scoop = 1 - .03 * np.exp(-t / .04)
    vib = 1 + .009 * np.sin(2 * np.pi * 6.2 * t) * np.clip((t - .12) / .15, 0, 1)
    ph = np.cumsum(f * scoop * vib) / SR
    tone = np.sin(2 * np.pi * ph) + .08 * np.sin(4 * np.pi * ph)
    breath = filt(rng.standard_normal(len(t)), 'bandpass', [f * .9, f * 1.6]) * .12
    env = np.minimum(1, t / .03) * np.clip((dur + .1 - t) / .12, 0, 1)
    return (tone + breath) * env * .55

def pluck(m, dur=.22):
    t = T(dur + .15); f = mtof(m)
    x = .6 * saw(f * t + rng.random()) + .4 * saw(f * 1.004 * t + rng.random())
    cut = 600 + 5000 * np.exp(-t / .05)
    y = np.zeros_like(x); s1 = s2 = 0.0  # simple swept 2-pole lowpass
    for i in range(len(x)):
        a = 1 - np.exp(-2 * np.pi * cut[i] / SR); s1 += a * (x[i] - s1); s2 += a * (s1 - s2); y[i] = s2
    return y * np.exp(-t / .16) * .5

def sub(m, dur):
    t = T(dur + .03); f = mtof(m - 24)
    x = np.sin(2 * np.pi * f * t) + .25 * np.sin(4 * np.pi * f * t)
    env = np.minimum(1, t / .004) * np.clip((dur + .02 - t) / .03, 0, 1)
    return np.tanh(x * env * 1.4) * .62

def kick():
    t = T(.38); f = 46 + 140 * np.exp(-t / .022)
    b = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / .2)
    c = filt(rng.standard_normal(len(t)), 'highpass', 2500) * np.exp(-t / .003) * .4
    return np.tanh((b + c) * 2.4) * .9
def clap():
    t = T(.4); n = filt(rng.standard_normal(len(t)), 'bandpass', [900, 6000]); env = np.zeros(len(t))
    for k, d in enumerate((0, .009, .018, .027)):
        env += np.where(t >= d, np.exp(-(t - d) / (.008 if k < 3 else .12)), 0)
    return n * env * .55
def hat(open_=False):
    t = T(.3 if open_ else .05)
    return filt(rng.standard_normal(len(t)), 'highpass', 8000, 4) * np.exp(-t / (.09 if open_ else .014)) * .28
def parai(high=True):  # folk frame drum: slap transient + short tuned body
    t = T(.25); f0 = 260 if high else 170
    body = np.sin(2 * np.pi * np.cumsum(f0 * (1 + .25 * np.exp(-t / .015))) / SR) * np.exp(-t / .07)
    slap = filt(rng.standard_normal(len(t)), 'bandpass', [1200, 5000]) * np.exp(-t / .012)
    return np.tanh((body * .8 + slap * .9) * 1.5) * .5
def snare_roll_hit():
    t = T(.16); return filt(rng.standard_normal(len(t)), 'bandpass', [1500, 7000]) * np.exp(-t / .05) * .45
def riser(dur):
    t = T(dur); n = rng.standard_normal(len(t)); out = np.zeros(len(t)); seg = int(.05 * SR)
    for i in range(0, len(t), seg):
        fc = 400 + 7000 * (i / len(t)) ** 2
        out[i:i + seg] = filt(n[i:i + seg], 'bandpass', [fc * .7, min(fc * 1.4, 20000)], 1)
    return out * (t / dur) ** 2 * .35
def impact():
    t = T(2.2); return filt(rng.standard_normal(len(t)), 'lowpass', 1200) * np.exp(-t / .5) * .5 + np.sin(2 * np.pi * 45 * t) * np.exp(-t / .6) * .5

def reverb_ir(sec=2.2, decay=.6):
    t = T(sec); ir = np.vstack([rng.standard_normal(len(t)), rng.standard_normal(len(t))]) * np.exp(-t / decay)
    ir = np.vstack([filt(ir[0], 'lowpass', 7000), filt(ir[1], 'lowpass', 7000)])
    pre = int(.02 * SR); ir[:, :pre] = 0
    return ir / np.abs(ir).sum(axis=1).max() * 14
def verb(bus, mix, ir):
    return bus + np.vstack([signal.fftconvolve(bus[c], ir[c])[:bus.shape[1]] for c in (0, 1)]) * mix
def echo(bus, steps, fb=.35):
    d = int(steps * S16 * SR); out = bus.copy(); tap = bus.copy()
    for k in range(1, 4):
        tap = np.roll(tap, d, axis=1); tap[:, :d] = 0; tap = tap[[1, 0]] * fb; out += tap
    return out

# ---------------- music ----------------
# chords per bar (A minor, harmonic colour): Am F G E
CH = {'Am': [57, 60, 64], 'F': [53, 57, 60], 'G': [55, 59, 62], 'E': [56, 59, 64]}
ROOT = {'Am': 57, 'F': 53, 'G': 55, 'E': 52}
PROG = ['Am', 'F', 'G', 'E'] * 4
# the hook: one phrase per chord, (midi, start16, len16)
HOOK = {
    'Am': [(69, 0, 2), (72, 2, 2), (76, 4, 3), (74, 7, 1), (76, 8, 2), (79, 10, 2), (76, 12, 4)],
    'F':  [(77, 0, 2), (76, 2, 2), (74, 4, 3), (72, 7, 1), (74, 8, 4), (72, 12, 2), (71, 14, 2)],
    'G':  [(71, 0, 2), (74, 2, 2), (79, 4, 3), (77, 7, 1), (76, 8, 2), (74, 10, 2), (71, 12, 4)],
    'E':  [(68, 0, 2), (71, 2, 2), (76, 4, 3), (74, 7, 1), (72, 8, 2), (71, 10, 2), (68, 12, 2), (71, 14, 2)],
}
HOOK2_E = [(68, 0, 2), (71, 2, 2), (76, 4, 2), (80, 6, 2), (81, 8, 8)]  # lift at the end of the variation

drums, perc, bass, pad, arp, ld, wh, fx = (buf() for _ in range(8))
K, CL, H, HO = kick(), clap(), hat(), hat(True)
kick_times = []

for bar, ch in enumerate(PROG):
    b0 = bar * BAR; sec = bar // 4  # 0 intro, 1 drop, 2 hook variation, 3 build
    notes = CH[ch]
    # plucked arpeggio (all sections, softer in drop)
    patt = [0, 1, 2, 1, 2, 0, 1, 2, 0, 1, 2, 1, 2, 0, 1, 2]
    for i, k in enumerate(patt):
        m = notes[k] + (12 if i % 8 in (2, 5) else 0)
        place(arp, pluck(m + 12), b0 + i * S16, (-.35 if i % 2 else .35), .55 if sec in (1, 2) else .8)
    # pads (sidechained later)
    for m in notes:
        place(pad, supersaw(m, BAR * .98, bright=1800 if sec == 0 else 2600, att=.12), b0, 0, .22)
    # parai groove (kuthu feel) in intro, variation and build
    if sec in (0, 2, 3):
        for st, hi in ((0, 0), (3, 1), (6, 1), (8, 0), (10, 1), (11, 1), (14, 1)):
            place(perc, parai(bool(hi)), b0 + st * S16, -.25 if hi else .2, .9)
    if sec in (1, 2):
        # kick: four on the floor with an Anirudh-style skip into beat 3
        for st in (0, 4, 8, 12) + ((7,) if bar % 2 else ()):
            place(drums, K, b0 + st * S16); kick_times.append(b0 + st * S16)
        for st in (4, 12): place(drums, CL, b0 + st * S16, .05)
        for i in range(16):
            place(drums, HO if i % 4 == 2 else H, b0 + i * S16, .3, .75 if i % 2 else .35)
        # sub bass: root on the beat, octave bounce on the off-beats
        r = ROOT[ch]
        for st, oc in ((0, 0), (2, 12), (4, 0), (6, 12), (8, 0), (10, 12), (12, 0), (14, 12)):
            place(bass, sub(r + oc, S16 * 1.8), b0 + st * S16)
        # the hook
        phrase = HOOK2_E if (sec == 2 and bar == 11) else HOOK[ch]
        for m, st, ln in phrase:
            place(ld, lead(m, ln * S16 * .95), b0 + st * S16, 0, .55)
        if sec == 2:  # whistle answers an octave below, delayed by half a bar
            for m, st, ln in HOOK[ch][:4]:
                place(wh, whistle(m - 12 + 12, ln * S16), b0 + (st + 8) * S16 if st + 8 < 16 else b0 + st * S16, .3, .55)
    if sec == 0:
        # intro: whistle states the hook, half speed feel
        for m, st, ln in HOOK[ch][::2]:
            place(wh, whistle(m, ln * 2 * S16 * .9), b0 + st * S16, -.15, .8)
        r = ROOT[ch]; place(bass, sub(r, BAR * .95), b0, 0, .55)
        if bar == 3: place(fx, riser(BAR), b0, 0, .9)
    if sec == 3:
        r = ROOT[ch]
        for st in (0, 8): place(drums, K, b0 + st * S16); kick_times.append(b0 + st * S16); place(bass, sub(r, S16 * 7), b0 + st * S16)
        place(drums, CL, b0 + 12 * S16, .05)
        for m, st, ln in HOOK[ch][:3]:
            place(wh, whistle(m, ln * S16 * 1.4), b0 + st * S16, .2, .7)
        if bar == 15:  # snare roll + riser back into the top
            for i in range(16): place(drums, snare_roll_hit(), b0 + i * S16, 0, .25 + .55 * i / 15)
            place(fx, riser(BAR), b0, 0, 1)
    if bar in (4, 8, 0):
        place(fx, impact(), b0, 0, .8 if bar else .45)

# sidechain pump from the kick onto pads, arps and bass tails
duck = np.ones(L + TAIL)
for kt in kick_times:
    i = int(kt * SR); n = int(.28 * SR); seg = 1 - .65 * np.exp(-np.arange(n) / (.07 * SR))
    j = min(n, len(duck) - i); duck[i:i + j] = np.minimum(duck[i:i + j], seg[:j])
pad *= duck; arp *= .5 + .5 * duck; ld *= .85 + .15 * duck

ir = reverb_ir()
ld = verb(echo(ld, 3, .28), .32, ir)
wh = verb(echo(wh, 3, .3), .45, ir)
arp = verb(arp, .25, ir); pad = verb(pad, .3, ir); perc = verb(perc, .15, ir); drums = verb(drums, .08, ir)

mix = drums * 1.0 + perc * .85 + bass * 1.0 + pad * .7 + arp * .6 + ld * 1.0 + wh * .9 + fx * .7
loop = mix[:, :L].copy(); loop[:, :TAIL] += mix[:, L:L + TAIL]
loop = np.vstack([filt(loop[0], 'highpass', 28), filt(loop[1], 'highpass', 28)])
loop = loop / np.abs(loop).max() * 1.5
loop = np.tanh(loop) / np.tanh(1.5) * .89
print(f"length {L/SR:.2f}s  rms {20*np.log10(np.sqrt((loop**2).mean())):.1f} dBFS")
with wave.open(sys.argv[1], 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((loop.T * 32767).astype('<i2').tobytes())
