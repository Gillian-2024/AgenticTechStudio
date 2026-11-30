"""Pacing report for a voice-first timeline, checked against hook-pacing thresholds.

Usage:
    python pacing_report.py <timeline.json> [--hook-end SECONDS]

Shots that start before --hook-end (default 15) are the hook segment and use the
stricter thresholds. Prints one line per check with PASS / FAIL.
"""

import argparse
import json

HOOK = {"gap": (0.15, 0.25), "max_silence": 0.5, "rate": (5.0, 6.0), "voice": (0.55, 0.70)}
BODY = {"gap": (0.2, 0.4), "max_silence": 1.0, "rate": (4.5, 5.5), "voice": (0.60, 0.80)}


def chars(line):
    return sum(1 for c in line if not c.isspace() and c not in "，。！？；：、,.!?;:\"'“”‘’（）()")


def check(name, value, lo, hi, unit=""):
    ok = lo <= value <= hi
    print(f"{'PASS' if ok else 'FAIL'}  {name}: {value:.2f}{unit} (要求 {lo}–{hi}{unit})")
    return ok


def segment(label, shots, rules):
    print(f"--- {label}：镜头 {shots[0]['shot']}–{shots[-1]['shot']}")
    span = shots[-1]["end"] - shots[0]["start"]
    voiced = sum(s["vo_end"] - s["vo_start"] for s in shots)
    gaps = [b["vo_start"] - a["vo_end"] for a, b in zip(shots, shots[1:])]
    ok = True
    if gaps:
        ok &= check("最大句间停顿", max(gaps), 0, rules["max_silence"], "s")
        ok &= check("平均句间停顿", sum(gaps) / len(gaps), *rules["gap"], "s")
    ok &= check("语速", sum(chars(s["line"]) for s in shots) / voiced, *rules["rate"], " 字/秒")
    ok &= check("人声占比", voiced / span, *rules["voice"])
    return ok


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("timeline")
    ap.add_argument("--hook-end", type=float, default=15.0)
    args = ap.parse_args()
    shots = json.load(open(args.timeline, encoding="utf-8"))["shots"]

    ok = check("首句起声", shots[0]["vo_start"], 0, 0.5, "s")
    hook = [s for s in shots if s["start"] < args.hook_end]
    body = [s for s in shots if s["start"] >= args.hook_end]
    if hook:
        ok &= segment("钩子段", hook, HOOK)
    if body:
        ok &= segment("正片", body, BODY)
    print("ALL PASS" if ok else "HAS FAIL")


if __name__ == "__main__":
    main()
