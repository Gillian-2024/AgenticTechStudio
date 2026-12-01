"""Objective numbers for picking BGM: tempo, time to first sound, loudness spread, loop seam.

Usage: python music_probe.py <track.mp3> [...]
Needs numpy and ffmpeg. Tempo is an onset-envelope autocorrelation estimate (80-160 BPM
range); treat it as a hint and confirm by ear. It cannot judge whether a tune is catchy.
"""

import subprocess
import sys

import numpy as np

SR = 11025


def load(path):
    raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", path, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32)


def probe(path):
    x = load(path)
    hop = 256
    frames = len(x) // hop
    rms = np.sqrt(np.mean(x[: frames * hop].reshape(frames, hop) ** 2, axis=1) + 1e-12)
    db = 20 * np.log10(rms)
    loud = np.max(db)
    start = np.argmax(db > loud - 30) * hop / SR                    # first frame within 30 dB of the peak
    flux = np.maximum(np.diff(db), 0)
    flux -= flux.mean()
    ac = np.correlate(flux, flux, "full")[len(flux) - 1:]
    fps = SR / hop
    lags = np.arange(len(ac))
    ok = (lags >= fps * 60 / 160) & (lags <= fps * 60 / 80)
    lag = lags[ok][np.argmax(ac[ok])]
    bpm = 60 * fps / lag
    sec = lambda s: db[int(s * fps):int((s + 1) * fps)].mean()   # mean level of a 1 s window
    seam = abs(sec(len(x) / SR - 1.5) - sec(start))               # loop seam: end vs start level
    quiet = (db < loud - 25).mean()                                # share of near-silent frames
    return {"file": path.split("/")[-1], "len_s": round(len(x) / SR, 1), "first_sound_s": round(start, 2),
            "bpm": round(bpm), "quiet_pct": round(100 * quiet, 1), "loop_seam_db": round(seam, 1)}


if __name__ == "__main__":
    for p in sys.argv[1:]:
        print(probe(p))
