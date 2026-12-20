"""Lay the season's BGM under one episode and swap it into the finished MP4 (no re-render).

Usage: python build_bgm.py <episode_dir> <in.mp4> <out.mp4> [music.json]

music.json (optional, sound-designer output; default plan below):
  {"theme": "funny-whistle.mp3", "bed": "upbeat-ukulele.mp3",
   "segments": [{"t0": 0, "t1": 7.9, "track": "theme", "lufs": -26}, ...]}
Default plan: theme over the hook shots and the last shot, bed over the body.

Each track is first brought to a fixed loudness (theme -23, bed -29 LUFS, i.e. 1-7 dB
under the -22 LUFS voice), segments are cut and joined with 0.6 s crossfades, then
scripts/mix_bgm.sh ducks it under the voice (bgm_db 0, levels are already set here)
and scripts/export_mp4.sh's gain + limiter sets the final -16 LUFS.
"""

import json
import math
import os
import subprocess
import sys
import tempfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MUSIC = os.path.join(ROOT, "assets", "music")
DEFAULT = {"theme": "funny-whistle.mp3", "bed": "upbeat-ukulele.mp3"}
LEVEL = {"theme": -23, "bed": -29}
XF = 0.6


def lufs(path):
    out = subprocess.run(["ffmpeg", "-hide_banner", "-i", path, "-af", "ebur128", "-f", "null", "-"],
                         capture_output=True, text=True).stderr
    return float([l for l in out.splitlines() if l.strip().startswith("I:")][-1].split()[1])


def plan(tl, cfg):
    if "segments" in cfg:
        return cfg["segments"]
    shots, hook = tl["shots"], tl.get("hook_shots") or sum(1 for s in tl["shots"] if s.get("segment") == "hook")
    t_hook, t_last = shots[hook - 1]["end"], shots[-1]["start"]
    return [{"t0": 0, "t1": t_hook, "track": "theme"}, {"t0": t_hook, "t1": t_last, "track": "bed"},
            {"t0": t_last, "t1": tl["total"], "track": "theme"}]


def rest_filter(rests, duration):
    """Apply timed rests to the assembled score before adding voice and effects."""
    if not isinstance(rests, list):
        raise ValueError("rests must be a list")
    fades = []
    previous = 0
    for pair in rests:
        if (not isinstance(pair, list) or len(pair) != 2 or
                not all(type(n) in (int, float) and math.isfinite(n) for n in pair)
                or not previous <= pair[0] < pair[1] <= duration):
            raise ValueError("rests must be sorted, disjoint [start, end] pairs within the episode")
        start, previous = pair
        fades.append(f"clip(max(({start}-t)/0.08,(t-{previous})/0.08),0,1)")
    if not fades:
        return None
    return "aeval=exprs='val(ch)*" + "*".join(fades) + "':c=same"


def main():
    ep, src, dst = sys.argv[1:4]
    cfg = dict(DEFAULT)
    if len(sys.argv) > 4:
        cfg.update(json.load(open(sys.argv[4])))
    tl = json.load(open(os.path.join(ep, "timeline.json")))
    total = tl["total"]
    rests = rest_filter(cfg.get("rests", []), total)
    segs = plan(tl, cfg)
    tmp = tempfile.mkdtemp(prefix="bgm-")
    parts = []
    offset = {}
    for i, s in enumerate(segs):
        name = cfg[s["track"]]
        path = os.path.join(MUSIC, name)
        gain = s.get("lufs", LEVEL.get(s["track"], -30)) - lufs(path)
        start = offset.get(name, 0.0)          # the bed continues where it left off, the theme restarts
        if s["track"] == "theme":
            start = 0.0
        dur = s["t1"] - s["t0"] + (XF if i < len(segs) - 1 else 0)
        offset[name] = start + dur
        p = os.path.join(tmp, f"p{i}.wav")
        subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-stream_loop", "-1", "-ss", f"{start:.3f}", "-i", path,
                        "-t", f"{dur:.3f}", "-af", f"aresample=48000,volume={gain:.2f}dB", "-ac", "2", p], check=True)
        parts.append(p)
    bed = os.path.join(tmp, "bgm.wav")
    if len(parts) == 1:
        os.rename(parts[0], bed)
    else:
        ins = sum([["-i", p] for p in parts], [])
        chain, last = [], "[0]"
        for i in range(1, len(parts)):
            out = f"[x{i}]"
            chain.append(f"{last}[{i}]acrossfade=d={XF}:c1=tri:c2=tri{out}")
            last = out
        subprocess.run(["ffmpeg", "-loglevel", "error", "-y", *ins, "-filter_complex", ";".join(chain), "-map", last, bed],
                       check=True)
    if rests:
        quiet_bed = os.path.join(tmp, "bed-with-rests.wav")
        subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", bed, "-af", rests, quiet_bed],
                       check=True)
        bed = quiet_bed
    mixed = os.path.join(tmp, "mixed.m4a")
    subprocess.run(["sh", os.path.join(ROOT, "scripts", "mix_bgm.sh"), os.path.join(ep, "voiceover_sfx.m4a"), bed,
                    str(total), mixed, "0"], check=True, capture_output=True)
    gain = -16 - lufs(mixed)
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", src, "-i", mixed, "-map", "0:v:0", "-map", "1:a", "-map", "0:v:1",
                    "-c:v", "copy", "-disposition:v:1", "attached_pic",
                    "-af", f"aresample=48000,volume={gain:.2f}dB,alimiter=limit=0.75:attack=5:release=80:level=false",
                    "-c:a", "aac", "-b:a", "192k", "-t", str(total), dst], check=True)
    print(dst, f"music {[s['track'] for s in segs]}, final gain {gain:+.2f} dB")
    subprocess.run(["rm", "-rf", tmp])


if __name__ == "__main__":
    main()
