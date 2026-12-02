"""Export an episode's subtitle cards as SRT, for platforms that take a separate caption file (B站 CC).

Usage:
    python export_srt.py <timeline.json> <out.srt>

Uses the same cards as the burned-in subtitles ("subs" written by subtitles.py), so the two match.
"""

import json
import sys


def ts(t):
    ms = round(t * 1000)
    return f"{ms // 3600000:02d}:{ms // 60000 % 60:02d}:{ms // 1000 % 60:02d},{ms % 1000:03d}"


def main(src, out):
    cards = [c for s in json.load(open(src))["shots"] for c in s.get("subs", [])]
    with open(out, "w", encoding="utf-8") as f:
        for i, c in enumerate(cards, 1):
            f.write(f"{i}\n{ts(c['t0'])} --> {ts(c['t1'])}\n{c['text']}\n\n")
    print(f"{out}: {len(cards)} cards")


if __name__ == "__main__":
    main(*sys.argv[1:3])
