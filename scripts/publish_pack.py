"""Build a manual-publish pack for one episode: video, cover, and per-platform copy.

Usage:
    python publish_pack.py <meta.json> <video.mp4> <cover.png> <out_dir>

No platform offers personal accounts an official upload API (B站 and 小红书 open
platforms require a registered company; unofficial scripts break their terms), so
the last step is a human pasting this copy into each app. meta.json holds the
episode facts; this script only checks platform limits and lays the files out:

{"title": "...", "hook": "...", "points": ["..."], "tags": ["..."], "bili_zone": "..."}
"""

import json
import shutil
import sys
from pathlib import Path

# title limits from common upload-form knowledge, not re-checked against each app; adjust if an app rejects
LIMITS = {"bilibili": 80, "xiaohongshu": 20, "douyin": 30, "shipinhao": 16}


def tags(meta, n):
    return " ".join("#" + x for x in meta["tags"][:n])


def build(meta):
    title, hook, pts = meta["title"], meta["hook"], meta["points"]
    body = "\n".join("· " + p for p in pts)
    out = {
        "bilibili": {
            "标题": f"{title}｜{hook}",
            "分区": meta.get("bili_zone", "知识 › 科学科普"),
            "简介": f"{hook}\n\n{body}\n\n全片代码生成动画，脚本开源：github.com/Gillian-2024/AgenticTechStudio",
            "标签": meta["tags"][:10],
        },
        "xiaohongshu": {
            "标题": meta.get("xhs_title", title),
            "正文": f"{body}\n\n{tags(meta, 8)}",
        },
        "douyin": {"标题": f"{hook} {tags(meta, 5)}"},
        "shipinhao": {"标题": meta.get("short_title", title), "描述": f"{hook} {tags(meta, 3)}"},
    }
    errs = []
    for p, lim in LIMITS.items():
        t = out[p]["标题"]
        if p == "douyin":
            t = hook
        if len(t) > lim:
            errs.append(f"{p} 标题 {len(t)} 字，超过 {lim}")
    return out, errs


def main():
    meta_p, video, cover, out_dir = sys.argv[1:5]
    meta = json.load(open(meta_p, encoding="utf-8"))
    copy, errs = build(meta)
    if errs:
        sys.exit("\n".join(errs))
    d = Path(out_dir)
    d.mkdir(parents=True, exist_ok=True)
    shutil.copy(video, d / Path(video).name)
    shutil.copy(cover, d / "cover.png")
    names = {"bilibili": "B站", "xiaohongshu": "小红书", "douyin": "抖音", "shipinhao": "视频号"}
    lines = [f"# 发布包：{meta['title']}", "", f"视频：`{Path(video).name}`　封面：`cover.png`（竖屏 1080×1920）", ""]
    for p, fields in copy.items():
        lines.append(f"## {names[p]}")
        for k, v in fields.items():
            v = "、".join(v) if isinstance(v, list) else v
            lines += [f"**{k}**", "", "```", v, "```", ""]
    (d / "publish.md").write_text("\n".join(lines), encoding="utf-8")
    print(d / "publish.md")


if __name__ == "__main__":
    main()
