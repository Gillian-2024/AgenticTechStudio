#!/bin/sh
# Stamp the series badge (「第一季 · 第3集｜计算机网络」) on a finished episode and its cover.
# In the video it shows for the first and last 3 s (fading 0.3 s), top-left of the text
# safe box (x 60, y 214); on the cover it sits centred above the title.
#
# Usage: series_badge.sh <in.mp4> <out.mp4> <cover.png> <tag> <subject> [cover_y=150] [tail=1]
#   tail=0 skips the end badge, for episodes whose last shot already has a title in that corner
#   (S01 guide: the route map title「第一季 · 八站路线」sat under it). Always look at the last
#   3 s after stamping.
#   The page itself must not draw its own season badge: this script is the only source (S01 recap
#   had one in index.html at the same spot and the two stacked).
#   e.g. series_badge.sh s01-e03.mp4 out.mp4 cover.png "第一季 · 第3集" 计算机网络
# The cover with badge is written next to out.mp4 as <name>-cover.png and embedded.
set -e
IN=$1 OUT=$2 COV=$3 TAG=$4 SUBJ=$5 CY=${6:-150} TAIL=${7:-1}
NP=$HOME/.cache/ats-tools/node_modules
T=$(mktemp -d /tmp/badge.XXXXXX)
cat > "$T/b.html" <<EOF
<html><head><meta charset="utf-8"><style>
html,body{margin:0;background:transparent;font-family:"PingFang SC",sans-serif}
.b{display:inline-flex;align-items:center;gap:12px;padding:10px 20px 10px 12px;border-radius:999px;background:rgba(59,42,94,.82);color:#fdf3e1;font-size:30px;font-weight:800;letter-spacing:1px}
.b i{font-style:normal;background:#ffc79e;color:#3b2a5e;border-radius:999px;padding:4px 14px;font-size:26px}
</style></head><body><div class="b" id="b"><i>$TAG</i>$SUBJ</div></body></html>
EOF
cat > "$T/s.js" <<'EOF'
const p=require('puppeteer-core');(async()=>{const b=await p.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});const g=await b.newPage();await g.setViewport({width:900,height:120});await g.goto('file://'+process.argv[2]);const e=await g.$('#b');await e.screenshot({path:process.argv[3],omitBackground:true});await b.close();})();
EOF
NODE_PATH=$NP node "$T/s.js" "$T/b.html" "$T/badge.png"
D=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$IN")
if [ "$TAIL" = 0 ]; then E0=$(awk -v d="$D" 'BEGIN{printf "%.2f", d+10}'); else E0=$(awk -v d="$D" 'BEGIN{printf "%.2f", d-3}'); fi
CV="${OUT%.mp4}-cover.png"
# 封面角标已由 scripts/cover_v2.js 在模板内绘制（.badge, top:232px）；此处不再叠加，否则封面出现两份角标（2026-12-09 验收员实测 y=150 与 y=232 重复）。视频流角标仍由下方 ffmpeg 叠。
cp "$COV" "$CV"
ffmpeg -loglevel error -y -i "$IN" -loop 1 -i "$T/badge.png" -loop 1 -i "$T/badge.png" -i "$CV" -filter_complex \
 "[1]format=rgba,fade=t=in:st=0:d=0.3:alpha=1,fade=t=out:st=2.7:d=0.3:alpha=1[a];[2]format=rgba,fade=t=in:st=$E0:d=0.3:alpha=1[z];[0:v:0][a]overlay=60:214:shortest=1:enable='lt(t,3)'[v1];[v1][z]overlay=60:214:shortest=1:enable='gte(t,$E0)'[v]" \
 -map "[v]" -map 0:a -map 3 -c:v:0 libx264 -pix_fmt yuv420p -crf 18 -c:a copy -c:v:1 png -disposition:v:1 attached_pic -t "$D" "$OUT"
rm -rf "$T"
# explicit AI label (GB 45438-2025 §5.4) goes on every finished episode
sh "$(dirname "$0")/ai_label.sh" "$OUT" "$OUT.ai.mp4" >/dev/null && mv "$OUT.ai.mp4" "$OUT"
echo "$OUT"
