"""Subtitle cards for each shot, following short-video subtitle conventions.

Usage:
    python subtitles.py <timeline.json> [...]      # adds "subs" to every shot, in place

Rules (see research/motion-quality-spec.md, 字幕):
- No 。，、；： — a pause becomes one space; a card ends where the speaker pauses.
- Keep ？！… 《》 “” · — since they carry tone or prevent ambiguity.
- Vertical video: one line per card, at most MAX_CHARS characters, broken at a
  pause. A long sentence becomes consecutive cards, each shown while its own
  words are spoken (times from the word boundaries), never a third line.
"subs": [{"t0", "t1", "text"}], absolute seconds. The spoken "line" is unchanged.
"""

import json
import re
import sys

MAX_CHARS = 14  # vertical 9:16: 12-16 per line is the common range
DROP = "。，、；：,;:"
KEEP_GLUED = "？！?!…”》"  # never start a card with these


def clean(line):
    s = re.sub("[" + re.escape(DROP) + "]+", " ", line)
    s = re.sub(r"([？！?!…])(?=\S)", r"\1 ", s)  # a mid-line ？！ is followed by a pause
    return re.sub(r"\s+", " ", s).strip()


def width(s):
    return len(s.replace(" ", ""))


SOFT = "的了是在和与或把被就都也又还过"  # good places to end a card when a phrase has no pause


def cut(ph):
    """Where to split a pause-free phrase: after a function word nearest the middle, within MAX_CHARS."""
    n = len(ph)
    lo, hi = max(1, n - MAX_CHARS), min(MAX_CHARS, n - 1)
    mid = n / 2
    soft = [i + 1 for i in range(lo - 1, hi) if ph[i] in SOFT]
    return min(soft, key=lambda k: abs(k - mid)) if soft else max(lo, min(hi, round(mid)))
# A pause-free phrase over MAX_CHARS is a script problem: the warning asks the screenwriter to add a pause.


def chunks(s):
    """Greedy: pack pause-separated phrases into cards of <= MAX_CHARS."""
    cards, cur = [], ""
    for ph in s.split(" "):
        while width(ph) > MAX_CHARS:  # a single phrase too long: split near the middle, after a function word
            if cur:
                cards.append(cur)
                cur = ""
            k = cut(ph)
            print(f"  warn: no pause in {ph!r}, split as {ph[:k]!r} / {ph[k:]!r}", file=sys.stderr)
            cards.append(ph[:k])
            ph = ph[k:]
        nxt = (cur + " " + ph).strip()
        if width(nxt) <= MAX_CHARS:
            cur = nxt
        else:
            cards.append(cur)
            cur = ph
    if cur:
        cards.append(cur)
    return balance(s, len(cards)) or cards


def balance(s, k):
    """Same number of cards, break points chosen so card lengths are as even as possible."""
    ph = s.split(" ")
    if k < 2 or len(ph) < k or any(width(p) > MAX_CHARS for p in ph):
        return None
    best = None

    def go(i, left, acc):
        nonlocal best
        if left == 1:
            card = " ".join(ph[i:])
            if width(card) > MAX_CHARS:
                return
            cand = acc + [card]
            spread = max(map(width, cand)) - min(map(width, cand))
            if best is None or spread < best[0]:
                best = (spread, cand)
            return
        for j in range(i + 1, len(ph) - left + 2):
            card = " ".join(ph[i:j])
            if width(card) > MAX_CHARS:
                break
            go(j, left - 1, acc + [card])

    go(0, k, [])
    return best[1] if best else None


def timed(shot):
    line = shot.get("line", "")
    if not line:
        return []
    cards = chunks(clean(line))
    words = shot.get("words") or []
    spoken = [c for c in "".join(w["text"] for w in words)]
    # map each card to the word boundaries it covers, by counting non-space chars
    out, wi, used = [], 0, 0
    for k, text in enumerate(cards):
        need = width(text)
        t0 = None
        t1 = shot["vo_end"]
        got = 0
        while wi < len(words) and got < need:
            w = words[wi]
            n = len(re.sub(r"[\s" + re.escape(DROP + "？！?!…“”《》·—") + "]", "", w["text"])) or 1
            if t0 is None:
                t0 = w["t"]
            got += n
            t1 = w["t"] + w["d"]
            wi += 1
        if t0 is None:
            t0 = out[-1]["t1"] if out else shot["vo_start"]
        out.append({"t0": round(t0, 3), "t1": round(t1, 3), "text": text})
    if out:
        out[0]["t0"] = min(out[0]["t0"], shot["vo_start"])
        out[-1]["t1"] = max(out[-1]["t1"], shot["vo_end"])
        for a, b in zip(out, out[1:]):  # no flicker between cards
            a["t1"] = b["t0"]
    return out


def main():
    for path in sys.argv[1:]:
        data = json.load(open(path, encoding="utf-8"))
        n = 0
        for s in data["shots"]:
            s["subs"] = timed(s)
            s.pop("sub", None)
            n += len(s["subs"])
        json.dump(data, open(path, "w", encoding="utf-8"), ensure_ascii=False, indent=2)
        print(f"{path}: {n} subtitle cards")


if __name__ == "__main__":
    main()
