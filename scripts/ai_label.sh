#!/bin/sh
# Stamp the explicit AI label 「AI 生成」 in the top-right corner for the first 3 s (fading 0.3 s),
# per GB 45438-2025 §5.4: text containing AI + 生成, at the start, on an edge or corner,
# text height >= 5% of the short side (1080 -> 54 px; we use 60 px), shown >= 2 s.
# Keeps the audio and the embedded cover untouched. series_badge.sh calls this on its output.
#
# Usage: ai_label.sh <in.mp4> <out.mp4>
set -e
IN=$1 OUT=$2
NP=$HOME/.cache/ats-tools/node_modules
T=$(mktemp -d /tmp/ailabel.XXXXXX)
cat > "$T/l.html" <<'EOF'
<html><head><meta charset="utf-8"><style>
html,body{margin:0;background:transparent;font-family:"PingFang SC",sans-serif}
.l{display:inline-block;padding:8px 22px;border-radius:16px;background:rgba(59,42,94,.82);color:#fdf3e1;font-size:60px;line-height:1;font-weight:800;letter-spacing:2px}
</style></head><body><div class="l" id="l">AI 生成</div></body></html>
EOF
cat > "$T/s.js" <<'EOF'
const p=require('puppeteer-core');(async()=>{const b=await p.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});const g=await b.newPage();await g.setViewport({width:600,height:200});await g.goto('file://'+process.argv[2]);const e=await g.$('#l');await e.screenshot({path:process.argv[3],omitBackground:true});await b.close();})();
EOF
NODE_PATH=$NP node "$T/s.js" "$T/l.html" "$T/l.png"
D=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$IN")
PIC=$(ffprobe -v error -select_streams v -show_entries stream_disposition=attached_pic -of csv=p=0 "$IN" | grep -c '^1' || true)
if [ "$PIC" -gt 0 ]; then MAPPIC="-map 0:v:1 -c:v:1 copy -disposition:v:1 attached_pic"; else MAPPIC=""; fi
ffmpeg -loglevel error -y -i "$IN" -loop 1 -i "$T/l.png" -filter_complex \
 "[1]format=rgba,fade=t=in:st=0:d=0.3:alpha=1,fade=t=out:st=2.7:d=0.3:alpha=1[l];[0:v:0][l]overlay=W-w-60:214:shortest=1:enable='lt(t,3)'[v]" \
 -map "[v]" -map 0:a $MAPPIC -c:v:0 libx264 -pix_fmt yuv420p -crf 18 -c:a copy -t "$D" "$OUT"
rm -rf "$T"
echo "$OUT"
