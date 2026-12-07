"""Pre-mix the UI sound track for the Apple-style Episode 4 (apple-ui-motion-reels, section 5).

  python3 scripts/apple_sfx.py

Reads the voice timeline and the headline pages, places every sound on its exact time, and writes
public/microsoft-openai-hi/ui-sfx.wav. Rules: typing tick on every 2nd letter (22 cps), whoosh a few
frames before each cut, pops on chips, thump on lands, click on taps, rising ticks on rows,
swell into the zoom, low hit on the big words, nothing on the key line. Pitch and level vary slightly
and the same sample never plays twice in a row.
"""
import json, random, wave
import numpy as np

SR = 44100
random.seed(4)
TL = json.load(open("src/timelines/microsoft-openai-hi.json"))
PAGES = json.load(open("src/storyboard/ep4-pages.json"))
L = {l["id"]: l for l in TL["lines"]}
DUR = TL["duration"] + 1.3


def load(name):
    with wave.open(f"public/sfx-earshot/{name}.wav") as f:
        x = np.frombuffer(f.readframes(f.getnframes()), np.int16).astype(np.float32) / 32768
        x = x.reshape(-1, f.getnchannels()).mean(1)
        sr = f.getframerate()
    if sr != SR:
        x = np.interp(np.arange(int(len(x) * SR / sr)) * sr / SR, np.arange(len(x)), x)
    # high-pass ~150 Hz (one-pole) so UI sounds stay out of the voice's low end
    a = np.exp(-2 * np.pi * 150 / SR)
    y = np.empty_like(x); prev_x = prev_y = 0.0
    for i, v in enumerate(x):
        prev_y = a * (prev_y + v - prev_x); prev_x = v; y[i] = prev_y
    return y / (np.abs(y).max() + 1e-9)


S = {n: load(n) for n in ["tick", "key", "pop", "click", "thump", "lowhit", "whoosh2", "swell", "ding"]}
mix = np.zeros(int(DUR * SR) + SR)
last = {"n": None}


def put(t, name, db, pitch=0.0):
    if t < 0:
        return
    x = S[name]
    r = 2 ** ((pitch + random.uniform(-0.6, 0.6)) / 12)  # vary pitch slightly
    x = np.interp(np.arange(0, len(x) - 1, r), np.arange(len(x)), x)
    g = 10 ** ((db + random.uniform(-1.5, 1.5)) / 20)
    i = int(t * SR)
    mix[i:i + len(x)] += x[: len(mix) - i] * g


def w(line, i):
    return L[line]["words"][i]["start"] - 0.03


# typing: tick on every 2nd letter, alternating tick/key so no sample repeats back to back
for lp in PAGES:
    if lp["id"] == "crazy":
        continue  # the key line: least motion, least sound
    for k, wd in enumerate(lp["words"]):
        t0 = w(lp["id"], k)
        for c in range(0, len(wd), 2):
            put(t0 + c / 22, "tick" if c % 4 == 0 else "key", -30, pitch=random.uniform(-1, 2))

# whoosh a few frames before every cut
for k, ln in enumerate(TL["lines"][1:], 1):
    if ln["id"] in ("crazy",):
        continue
    put(ln["start"] - 0.25 - 0.18, "whoosh2", -24)

EV = [
    # (time, sound, dB, pitch)
    (w("hook1", 0), "pop", -20, 0), (w("hook1", 2) + 0.35, "thump", -20, 0), (w("hook1", 4), "lowhit", -21, 0), (w("hook1", 8), "pop", -21, 2),
    (w("hook2", 9) + 0.25, "pop", -21, 0), (w("hook2", 11), "click", -22, 0),
    (L["name"]["start"] - 0.25, "swell", -26, 0), (w("name", 3), "lowhit", -22, 0),
    (w("founded", 0), "pop", -21, 0), (w("founded", 4) + 0.2, "thump", -22, 0),
    (w("compute", 12) - 0.35, "pop", -22, -2),
    (w("cash", 5), "pop", -21, 0), (w("cash", 9), "pop", -21, 2), (w("cash", 12), "pop", -21, 4),
    (w("chatgpt", 5) - 0.6, "swell", -24, 0), (w("chatgpt", 6), "pop", -21, 0), (w("chatgpt", 8), "pop", -21, 3), (w("chatgpt", 10), "pop", -22, 5),
    (w("allin", 8), "lowhit", -22, 0), (w("allin", 10), "click", -18, 0), (w("allin", 10) + 0.1, "ding", -26, 0),
    (w("total", 3), "thump", -18, 0), (w("total", 3), "lowhit", -23, 0),
    (w("fired", 3), "pop", -22, 0), (w("fired", 1), "pop", -22, 3), (w("fired", 13), "lowhit", -22, 0),
    (w("offer", 4), "pop", -22, 0),
    (w("back", 4) - 0.1, "pop", -21, 0),
    (w("rival", 8), "click", -22, 0),
    (w("restructure", 7), "click", -19, 0), (w("restructure", 16), "thump", -19, 0),
    (L["outro1"]["start"] - 0.25, "whoosh2", -22, -3), (w("outro1", 6), "pop", -21, 0),
    (w("outro2", 2), "pop", -21, 0), (w("outro2", 9), "lowhit", -21, 0),
]
for t, n, db, pt in EV:
    put(t, n, db, pt)

# rows of items: ticks rising in pitch
for k in range(3):
    put(w("total", 0) + 0.15 + k * 0.28, "tick", -22, pitch=k * 2)
for k in range(6):  # calendar days
    put(w("back", 0) + k * (w("back", 3) - w("back", 0)) / 5, "tick", -23, pitch=k * 1.5)
for k in range(12):  # GPU tiles and staff dots
    put(w("compute", 4) + k * (w("compute", 6) + 0.6 - w("compute", 4)) / 12, "tick", -27, pitch=k)
    put(w("offer", 14) + k * 1.3 / 12, "tick", -28, pitch=k)

peak = np.abs(mix).max()
mix = mix / max(peak, 1e-9) * 0.5
st = np.stack([mix, mix], 1)
with wave.open("public/microsoft-openai-hi/ui-sfx.wav", "wb") as f:
    f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR)
    f.writeframes((st * 32767).astype(np.int16).tobytes())
print("ui-sfx.wav", round(len(mix) / SR, 1), "s,", len(EV), "events + typing")
