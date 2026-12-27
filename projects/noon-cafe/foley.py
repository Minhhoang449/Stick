"""Generate the café's original, nonmusical effects and local track manifest."""

from pathlib import Path
import numpy as np
from scipy.signal import butter, sosfilt
from scipy.io.wavfile import write

rate = 48000
mix = np.zeros((60 * rate, 2))
rng = np.random.default_rng(57)


def sound(at, length, frequency, level, pan=0, noise=0, sweep=0, slow=False):
    t = np.arange(int(rate * length)) / rate
    signal = np.sin(2 * np.pi * (frequency * t + sweep * t * t / 2))
    air = sosfilt(
        butter(
            2, [frequency * 0.6, frequency * 1.7], fs=rate, btype="band", output="sos"
        ),
        rng.normal(size=len(t)),
    )
    signal = signal * (1 - noise) + air * noise / (np.std(air) + 1e-8) * 0.38
    envelope = (
        np.sin(np.pi * t / length) ** 2
        if slow
        else np.exp(-6 * t / length) * np.minimum(t * 900, 1)
    )
    i = int(at * rate)
    mix[i : i + len(t)] += (signal * envelope * level)[:, None] * [1 - pan, 1 + pan]


for i in range(60):
    sound(
        i,
        0.13,
        1210 if i % 2 else 870,
        0.17 if i in [3, 4, 29, 30, 49] else 0.028,
        0,
        0.82,
    )
for i in range(6):
    sound(i * 9, 10, 210, 0.034, -0.1, 1, slow=True)
    sound(i * 9, 10, 490, 0.012, 0.2, 1, slow=True)
for at in (5, 30, 50):
    for f, amp in [(723, 0.16), (1217, 0.06), (1931, 0.04), (3042, 0.018)]:
        sound(at, 1.85, f, amp)
for at in (4.4, 7.9, 19.85, 22.3, 30.7, 37.9, 40.1, 45.8, 49.81, 55.75):
    sound(at, 0.84, 470 if at > 55 else 245, 0.14, 0.17, 1, slow=True)
for at in [13.8, 14.45, 15.17, 15.76, 16.1]:
    sound(at, 0.21, rng.uniform(320, 610), 0.125, -0.45, 0.15, 2300)
for at in (26.42, 38.46, 43.45, 49.4, 50.68):
    sound(at, 0.34, 153, 0.24, 0, 0.43, -325)
    sound(at, 0.08, 2700, 0.07, 0.2, 0.93)
sound(50.68, 0.51, 393, 0.39, -0.27, 0.96)
for i in range(37):
    sound(
        50.7 + rng.uniform(0, 0.51),
        0.13,
        rng.uniform(330, 960),
        0.095,
        rng.uniform(-0.6, 0.3),
        0.63,
        -1700,
    )
for i in range(63):
    sound(
        57.35 + rng.random() * 1.75,
        0.12,
        rng.uniform(900, 3400),
        0.046,
        rng.uniform(-0.7, 0.7),
        1,
    )
directory = Path(__file__).parent / "audio"
directory.mkdir(exist_ok=True)
mix = np.tanh(mix * 9)
write(directory / "cafe.wav", rate, (mix / np.max(np.abs(mix)) * 29000).astype("int16"))
(directory / "tracks.json").write_text(
    '[{"kind":"sfx","file":"audio/cafe.wav"}]', "utf8"
)
