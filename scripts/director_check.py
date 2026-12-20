"""Audit a director's shot plan and optionally a locally rendered episode."""
import argparse
import array
import json
import math
import subprocess
import sys
from bisect import bisect_right
from collections import Counter
from itertools import groupby
from pathlib import Path

BEATS = {"setup", "demo", "question", "pause", "reveal", "reversal", "resolve"}
FPS, WIDTH, HEIGHT, HZ = 4, 24, 22, 8000


def check(condition, message):
    if not condition:
        raise ValueError(message)


def seconds(value, label):
    check(type(value) in (int, float) and math.isfinite(value) and value >= 0, label)
    return value


def join_shots(timeline, direction):
    """Make the voice timeline authoritative. Never silently truncate a zip."""
    src, plan = timeline["shots"], direction["shots"]
    check(isinstance(src, list) and src and isinstance(plan, list) and len(src) == len(plan),
          "时间线和导演表须逐镜对应，且不能为空")
    rows, previous = [], 0
    for i, (clip, shot) in enumerate(zip(src, plan), 1):
        label = f"镜 {i}"
        for entry in (clip, shot):
            check(type(entry["shot"]) is int and entry["shot"] == i, f"{label} 编号或顺序不符")
        for key in ("scene", "framing", "action", "sound", "performance"):
            if key in ("sound", "performance") and key not in shot:
                continue
            check(isinstance(shot.get(key), str) and shot[key].strip(), f"{label} {key}")
        beat = shot.get("beat", "demo")
        check(beat in BEATS, f"{label} 未知 beat {beat}")
        start, end = (seconds(clip[k], f"{label} {k}") for k in ("start", "end"))
        check(start == previous and end > start, f"{label} 起止不连续或时长无效")
        previous = end
        if clip.get("silent"):
            vo_start = vo_end = start
        else:
            vo_start, vo_end = (seconds(clip[k], f"{label} {k}") for k in ("vo_start", "vo_end"))
            check(start <= vo_start <= vo_end <= end, f"{label} 旁白越界")
        rows.append(dict(shot, beat=beat, start=start, end=end, vo_start=vo_start, vo_end=vo_end,
                         hold=seconds(shot.get("hold", 0), f"{label} hold")))
    check(previous == seconds(timeline["total"], "total"), "末镜与总时长不符")
    return rows


def longest_run(rows, keys):
    def signature(row):
        return tuple(row.get(k, "").strip() for k in keys)

    spans = []
    for pattern, items in groupby(rows, signature):
        group = list(items)
        if all(pattern):
            left, right = group[0], group[-1]
            spans.append(dict(first=left["shot"], last=right["shot"], value=list(pattern),
                              seconds=round(right["end"] - left["start"], 3)))
    return max(spans, key=lambda span: span["seconds"], default=None)


def sound_events(cues, rows):
    # Legacy sfx.json groups timestamps by effect. Newer exports use event lists.
    if isinstance(cues, dict):
        check(all(isinstance(v, list) for v in cues.values()), "音效分组应为数组")
        cues = [{"time": t, "type": name} for name, times in cues.items() for t in times]
    check(isinstance(cues, list), "音效清单应为数组或按音效分组的对象")
    ends = [r["end"] for r in rows]
    events = []
    for cue in cues:
        t = seconds(cue.get("time", cue.get("t")), "音效时间无效")
        check(t < ends[-1], f"音效超出片长 {t}")
        kind = next((cue[k] for k in ("type", "kind", "name", "cue", "pitch") if cue.get(k)), None)
        check(kind is not None and str(kind).strip(), f"{t} 秒音效缺少名称或音高")
        shot = bisect_right(ends, t) + 1
        if "shot" in cue:
            check(type(cue["shot"]) is int and cue["shot"] == shot, f"{t} 秒音效镜号错位")
        end = seconds(cue.get("end", t), "音效结束时间无效")
        check(t <= end <= ends[-1], f"{t} 秒音效区间越界")
        events.append((shot, t, str(kind), end))
    return sorted(events)


def mix_level(pcm, start, end):
    """Mono RMS dBFS. A true digital zero is distinct from an unmeasured gap."""
    data = pcm[round(start * HZ):round(end * HZ)]
    if not data:
        return None
    power = sum(v * v for v in data) / len(data)
    return round(10 * math.log10(power / 32768**2), 2) if power else "-inf"


def decode(path, duration):
    check(path.is_file(), "成片文件不存在")
    cmd = ["ffmpeg", "-nostdin", "-v", "error", "-xerror", "-protocol_whitelist", "file,pipe",
           "-i", str(path.resolve()), "-t", str(duration + 1)]

    def stream(*args):
        return subprocess.run([*cmd, *args, "pipe:1"], check=True, stdout=subprocess.PIPE).stdout

    # Upper and lower title/subtitle bands are excluded for the portrait template.
    vf = f"fps={FPS},scale={WIDTH}:40:flags=area,format=gray,crop={WIDTH}:{HEIGHT}:0:6"
    raw = stream("-map", "0:V:0", "-vf", vf, "-f", "rawvideo")
    pcm = array.array("h", stream("-map", "0:a:0", "-ac", "1", "-ar", str(HZ), "-f", "s16le"))
    if sys.byteorder == "big":
        pcm.byteswap()
    size = WIDTH * HEIGHT
    frames = [raw[n:n + size] for n in range(0, len(raw), size)]
    check(frames and pcm and abs(len(frames) / FPS - duration) <= 1 / FPS
          and abs(len(pcm) / HZ - duration) <= 1 / FPS, "成片时长与时间线不符，请核对版本")
    return frames, pcm


def screen(rows, media):
    frames, pcm = decode(media, rows[-1]["end"])
    pairs, levels, previous = [], [], None
    for r in rows:
        i = r["shot"]
        n = min(len(frames) - 1, int((r["start"] + r["end"]) * FPS / 2))
        cur = frames[n]
        if previous is not None:
            mad = sum(abs(a - b) for a, b in zip(previous, cur)) / len(cur)
            pairs.append(dict(first=i-1, last=i, gray_delta=round(mad, 2)))
        previous = cur
        if r["beat"] in ("question", "pause", "reversal") or r["hold"]:
            levels.append(dict(shot=i, spoken_dbfs=mix_level(pcm, r["vo_start"], r["vo_end"]),
                               tail_dbfs=mix_level(pcm, r["vo_end"], r["end"])))
    return dict(closest_pairs=sorted(pairs, key=lambda p: p["gray_delta"])[:3],
                mix_levels=levels, pairs_sampled=len(pairs))


def bookend_plan(direction, rows, required):
    if "bookends" not in direction and not required:
        return None
    plan = direction.get("bookends")
    check(isinstance(plan, dict), "导演表缺少 bookends 首尾设计")
    for key in ("first_frame", "last_action", "last_frame", "intent", "sound_mark"):
        check(isinstance(plan.get(key), str) and plan[key].strip(), f"bookends 缺少 {key}")
    last = next((r["vo_end"] for r in reversed(rows) if r["vo_start"] < r["vo_end"]), None)
    return dict(plan, tail_seconds=None if last is None else round(rows[-1]["end"] - last, 3))


def extract_edges(media, folder):
    """Read actual displayed video frames. Uppercase V excludes cover artwork."""
    check(media.is_file(), "未找到成片")
    folder.mkdir(parents=True, exist_ok=True)
    outputs = {}
    for name, seek in (("first", []), ("last", ["-sseof", "-1"])):
        cmd = ["ffmpeg", "-nostdin", "-v", "error", "-xerror", "-protocol_whitelist", "file,pipe",
               *seek, "-i", str(media.resolve()), "-map", "0:V:0", "-vf", "scale=540:-2",
               "-fps_mode", "passthrough", "-c:v", "png", "-threads", "1", "-f", "image2pipe"]
        if name == "first":
            cmd.extend(["-frames:v", "1"])
        data = subprocess.check_output([*cmd, "pipe:1"])
        start = data.rfind(bytes.fromhex("89504e470d0a1a0a"))
        check(start >= 0, f"读取 {name} 帧失败")
        path = folder / (name + ".png")
        check(not path.is_symlink() and path.resolve() != media.resolve(), "检查帧路径冲突")
        path.write_bytes(data[start:])
        outputs[name] = str(path)
    return outputs


def audit(timeline, direction, cues=None, media=None, *, require_bookends=False):
    rows = join_shots(timeline, direction)
    notes = []
    report = dict(shots=len(rows), seconds=rows[-1]["end"],
                  scenes=len({r["scene"].strip() for r in rows}),
                  framings=len({r["framing"].strip() for r in rows}),
                  longest_layout=longest_run(rows, ("scene", "framing")),
                  longest_framing=longest_run(rows, ("framing",)),
                  longest_performance=longest_run(rows, ("performance",)),
                  acted_shots=sum("performance" in r for r in rows),
                  sound_plans=sum("sound" in r for r in rows), turns=[], notes=notes)
    plan = bookend_plan(direction, rows, require_bookends)
    if plan is not None:
        report["bookends"] = plan
    if len(rows) > 1 and report["framings"] == 1:
        notes.append("整片同一景别，复查反差出现时视线是否移动到证据。")
    for shot in timeline["shots"]:
        text = str(shot.get("line", "")).replace(" ", "")
        if any(tag in text for tag in ("我是小牛", "我叫小牛")):
            notes.append(f"镜 {shot['shot']} 复核自称，角色名是比特。")
    if not report["acted_shots"]:
        notes.append("未记录角色表演，核对是否刻意采用无角色视角。")
    if report["sound_plans"] != len(rows):
        notes.append("部分镜头未标声音意图，确认留白或补入声点。")
    for i, r in enumerate(rows):
        if r["beat"] in ("question", "pause", "reveal", "reversal") or r["hold"]:
            gap = round(r["end"] - r["vo_end"], 3)
            report["turns"].append(dict(shot=i+1, beat=r["beat"], at=r["start"], tail=gap))
            if gap < r["hold"]:
                notes.append(f"镜 {i+1} 预留 {r['hold']} 秒，口播后实际仅 {gap} 秒。")
        if r["beat"] == "pause" and r["vo_end"] > r["vo_start"]:
            notes.append(f"镜 {i+1} 标注无口播停顿，但仍有旁白。")
        if r["beat"] == "reversal":
            if not r.get("performance"):
                notes.append(f"镜 {i+1} 反转没有表演记录，检查角色如何回应。")
            if i and all(rows[i-1].get(k) == r.get(k) for k in
                         ("scene", "framing", "sound", "performance")):
                notes.append(f"镜 {i+1} 反转沿用上镜的画面位置、表演和声音。")
    if not any(r["beat"] in ("question", "pause", "reversal") for r in rows):
        notes.append("未标提问、停顿或反转，请确认叙事的变化在哪里。")
    if cues is not None:
        events = sound_events(cues, rows)
        occupied = sorted({e[0] for e in events})
        gaps = [b - a for a, b in zip(occupied, occupied[1:])]
        kinds = Counter(e[2] for e in events)
        report["effects"] = dict(count=len(events), kinds=dict(kinds), shots=occupied)
        if len(gaps) >= 2 and len(set(gaps)) == 1:
            notes.append(f"音效固定每 {gaps[0]} 镜响起，核对是否跟随真实动作。")
        if len(events) > 1 and len(kinds) == 1:
            notes.append("音效清单只用一种声音，复查不同动作能否听出区别。")
        for i, t, kind, end in events:
            for row in rows[i-1:]:
                if row["shot"] > i and row["start"] >= end:
                    break
                if row.get("sound") in ("静音", "silence"):
                    notes.append(f"镜 {row['shot']} 计划静音，与 {t} 秒的 {kind} 重叠。")
    if media is not None:
        report["media"] = screen(rows, media)
    return report


def load(path):
    return json.loads(path.read_text(encoding="utf-8"))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("timeline", type=Path)
    parser.add_argument("direction", type=Path)
    parser.add_argument("--sfx", type=Path)
    parser.add_argument("--media", type=Path)
    parser.add_argument("--require-bookends", action="store_true")
    parser.add_argument("--edge-dir", type=Path, help="从实际 MP4 提取首尾两帧")
    parser.add_argument("--json", action="store_true")
    args = parser.parse_args()
    try:
        effects = load(args.sfx) if args.sfx else None
        check(not args.sfx or effects is not None, "音效清单不能是 null")
        result = audit(load(args.timeline), load(args.direction),
                       effects, args.media, require_bookends=args.require_bookends)
        if args.edge_dir:
            check(args.media is not None, "--edge-dir 需要 --media")
            result["edge_frames"] = extract_edges(args.media, args.edge_dir)
    except (OSError, ValueError, TypeError, KeyError, AttributeError, subprocess.CalledProcessError) as exc:
        parser.error(str(exc))
    if args.json:
        print(json.dumps(result, ensure_ascii=False, indent=2, allow_nan=False))
    else:
        print(f"{result['shots']} 镜，{result['seconds']} 秒，"
              f"{result['scenes']} 个场景，{result['framings']} 种景别")
        for field in ("longest_layout", "longest_framing", "longest_performance"):
            span = result[field]
            if span:
                print(f"{field}  {span['first']}–{span['last']} 镜  {span['seconds']} 秒  "
                      + " / ".join(span["value"]))
        for name in ("bookends", "edge_frames"):
            if name in result:
                print(name, json.dumps(result[name], ensure_ascii=False))
        if "effects" in result:
            print(f"音效 {result['effects']['count']} 次，{len(result['effects']['kinds'])} 种标识")
        if "media" in result:
            print(json.dumps(result["media"], ensure_ascii=False))
        for note in result["notes"]:
            print("·", note)
        print("请独立审片。上述线索不代表自动通过或否决。")


if __name__ == "__main__":
    main()
