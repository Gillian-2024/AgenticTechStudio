"""Voice-first timeline: synthesize each storyboard line, then derive shot timings.

Usage:
    python build_timeline.py <script.md> <out_dir> [--hook-shots N]
        [--voice zh-CN-XiaoyiNeural] [--hook-rate +20%] [--body-rate +12%]

Outputs in <out_dir>:
    vo/<n>.mp3       one clip per shot
    voiceover.m4a    all clips placed on the timeline
    timeline.json    [{shot, segment, start, end, vo_start, vo_end, line, words}], seconds
                     words: [{t, d, text}] per spoken character, absolute time,
                     so animation can land actions on the exact spoken word.

The first N shots are the hook segment (see .claude/skills/hook-pacing): faster
speech and 0.2 s between lines, then a single 0.1 s breath before the body. Body
shots get 0.3 s between lines. Each gap is split across the cut, half before and
half after. "voice" is the spoken span measured from word boundaries: TTS clips
carry ~0.1 s leading and ~0.8 s trailing silence, which earlier versions counted
as speech. A shot lasts max(lead + voice + tail, min_seconds); extra time becomes
silence at the end of the shot, which pacing_report.py will flag if it is too long.
A shot whose line is "（无旁白）" is a visual-only beat: no clip, it lasts min_seconds.
--breath-after lists shots that end a part (e.g. 7,14); the gap after them is
PART_BREATH instead of BODY_GAP, so animation has room between parts.
Requires: edge-tts (pip), ffmpeg/ffprobe.
"""

import argparse
import asyncio
import json
import re
import subprocess
from pathlib import Path

import edge_tts

FIRST_LEAD = 0.25  # first line starts here; hook-pacing requires <= 0.5 s
HOOK_GAP = 0.2     # between hook lines (hook-pacing: 0.15-0.25 s)
HOOK_BREATH = 0.1  # single breath between the hook and the body
BODY_GAP = 0.3     # between body lines (hook-pacing: 0.2-0.4 s)
PART_BREATH = 0.8  # between body parts (--breath-after), room for the animation
END_TAIL = 0.5     # after the very last line
SILENT = "（无旁白）"
ROW =re.compile(r"^\|\s*(\d+)\s*\|\s*([\d.]+)\s*\|\s*(.+?)\s*\|\s*(.+?)\s*\|\s*$")


def duration(path):
    out = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(path)],
        capture_output=True, text=True, check=True,
    )
    return float(out.stdout.strip())


async def synthesize(text, voice, rate, clip):
    """Write the clip and return word boundaries relative to clip start."""
    words = []
    comm = edge_tts.Communicate(text, voice, rate=rate, boundary="WordBoundary")
    with open(clip, "wb") as f:
        async for chunk in comm.stream():
            if chunk["type"] == "audio":
                f.write(chunk["data"])
            elif chunk["type"] == "WordBoundary":
                words.append({"t": chunk["offset"] / 1e7, "d": chunk["duration"] / 1e7,
                              "text": chunk["text"]})
    return words


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("script_md")
    ap.add_argument("out_dir")
    ap.add_argument("--hook-shots", type=int, default=0,
                    help="number of leading shots that form the hook segment")
    ap.add_argument("--breath-after", default="",
                    help="comma-separated shot numbers that end a body part")
    ap.add_argument("--voice", default="zh-CN-XiaoyiNeural")
    ap.add_argument("--hook-rate", default="+20%")
    ap.add_argument("--body-rate", default="+12%")
    args = ap.parse_args()

    out = Path(args.out_dir)
    (out / "vo").mkdir(parents=True, exist_ok=True)

    shots = []
    for line in Path(args.script_md).read_text(encoding="utf-8").splitlines():
        m = ROW.match(line)
        if m:
            shots.append({"shot": int(m[1]), "min": float(m[2]), "line": m[3], "visual": m[4]})

    breaths = {int(n) for n in args.breath_after.split(",") if n}

    def gap_after(i):
        """Silence between shot i's line and the next line."""
        if i == len(shots) - 1:
            return END_TAIL
        if i < args.hook_shots - 1:
            return HOOK_GAP
        if i == args.hook_shots - 1:
            return HOOK_BREATH
        if shots[i]["shot"] in breaths:
            return PART_BREATH
        return BODY_GAP

    t = 0.0
    timeline = []
    for i, s in enumerate(shots):
        in_hook = i < args.hook_shots
        if s["line"] == SILENT:
            timeline.append({
                "shot": s["shot"], "segment": "hook" if in_hook else "body", "silent": True,
                "start": round(t, 3), "end": round(t + s["min"], 3),
                "vo_start": round(t, 3), "vo_end": round(t, 3),
                "line": "", "visual": s["visual"], "words": [],
            })
            t += s["min"]
            continue
        clip = out / "vo" / f"{s['shot']:02d}.mp3"
        rate = args.hook_rate if in_hook else args.body_rate
        for attempt in range(3):  # edge-tts occasionally stalls; retry with a timeout
            try:
                words = asyncio.run(asyncio.wait_for(
                    synthesize(s["line"], args.voice, rate, clip), 20))
                break
            except asyncio.TimeoutError:
                if attempt == 2:
                    raise
        # TTS clips carry ~0.1 s leading and ~0.8 s trailing silence. Time the
        # shot on the spoken span from word boundaries, not on the file length.
        pad = words[0]["t"]
        vo = words[-1]["t"] + words[-1]["d"] - pad
        lead = FIRST_LEAD if i == 0 else gap_after(i - 1) / 2
        tail = gap_after(i) if i == len(shots) - 1 else gap_after(i) / 2
        length = max(lead + vo + tail, s["min"])
        vo_start = t + lead
        clip_start = vo_start - pad
        timeline.append({
            "shot": s["shot"],
            "segment": "hook" if in_hook else "body",
            "start": round(t, 3),
            "end": round(t + length, 3),
            "vo_start": round(vo_start, 3),
            "vo_end": round(vo_start + vo, 3),
            "line": s["line"],
            "visual": s["visual"],
            "breath_after": s["shot"] in breaths,
            "clip_start": round(clip_start, 3),
            "words": [{"t": round(clip_start + w["t"], 3), "d": round(w["d"], 3), "text": w["text"]}
                      for w in words],
        })
        t += length

    inputs, filters, labels = [], [], []
    for i, seg in enumerate(s for s in timeline if not s.get("silent")):
        inputs += ["-i", str(out / "vo" / f"{seg['shot']:02d}.mp3")]
        ms = int(seg["clip_start"] * 1000)
        filters.append(f"[{i}:a]adelay={ms}|{ms}[a{i}]")
        labels.append(f"[a{i}]")
    total = timeline[-1]["end"]
    # Clips overlap by their silent padding; amix sums them, and silence adds nothing.
    graph = ";".join(filters) + ";" + "".join(labels) + \
        f"amix=inputs={len(labels)}:normalize=0,apad=whole_dur={total},atrim=0:{total}[out]"
    subprocess.run(
        ["ffmpeg", "-y", "-loglevel", "error", *inputs, "-filter_complex", graph,
         "-map", "[out]", "-t", str(total), "-c:a", "aac", "-b:a", "160k", str(out / "voiceover.m4a")],
        check=True,
    )

    (out / "timeline.json").write_text(
        json.dumps({"total": round(total, 3), "voice": args.voice,
                    "hook_shots": args.hook_shots,
                    "breath_after": sorted(breaths),
                    "rates": {"hook": args.hook_rate, "body": args.body_rate},
                    "shots": timeline},
                   ensure_ascii=False, indent=2),
        encoding="utf-8",
    )
    for seg in timeline:
        print(f"{seg['shot']:>2} {seg['segment']:<4} {seg['start']:6.2f}-{seg['end']:6.2f}"
              f"  vo {seg['vo_end'] - seg['vo_start']:.2f}s")
    print(f"total {total:.2f}s")


if __name__ == "__main__":
    main()
