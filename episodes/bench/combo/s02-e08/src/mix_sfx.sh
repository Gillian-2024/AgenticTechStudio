#!/usr/bin/env bash
# 把合成音效混进配音。从仓库根目录运行：
#   bash episodes/bench/combo/s02-e08/src/mix_sfx.sh
# 读 s02-e08/sfx.json（{"click":[t...],"ding":[t]}，由 index.html 的 window.__sfx() 导出），写 s02-e08/voiceover_sfx.m4a。
# 改了动作时刻后先重新导出 sfx.json 再跑本脚本。
set -euo pipefail
cd "$(dirname "$0")/.."
python3 - <<'PY'
import json, subprocess
s = json.load(open('sfx.json')); cl = sorted(s['click']); dl = sorted(s['ding'])
# click：40 ms 高通噪声短促一下（翻开、拆开、合上、落位）
# ding：C5-E5-G5 琶音，带二、三次泛音，15 ms 起音、约 1 s 衰减，比人声低约 8 dB（终端打出 120）
notes = [(523.25, 0), (659.25, .09), (783.99, .18)]
expr = '+'.join(f"if(gte(t,{o}),(sin(2*PI*{f}*(t-{o}))+0.35*sin(4*PI*{f}*(t-{o}))+0.12*sin(6*PI*{f}*(t-{o})))*min(1,(t-{o})/0.015)*exp(-(t-{o})*3.2),0)" for f, o in notes)
chime = f"aevalsrc='0.09*({expr})':s=48000:d=1.6"
fc = [f"[1]highpass=f=2500,afade=t=out:d=0.04,asplit={len(cl)}" + ''.join(f'[k{i}]' for i in range(len(cl)))]
fc += [f"[k{i}]adelay={int(t*1000)}:all=1[c{i}]" for i, t in enumerate(cl)]
fc += [f"[2]lowpass=f=5000,asplit={len(dl)}" + ''.join(f'[j{i}]' for i in range(len(dl)))]
fc += [f"[j{i}]adelay={int(t*1000)}:all=1[d{i}]" for i, t in enumerate(dl)]
fc += ["[0]" + ''.join(f'[c{i}]' for i in range(len(cl))) + ''.join(f'[d{i}]' for i in range(len(dl))) + f"amix=inputs={len(cl)+len(dl)+1}:duration=first:normalize=0[o]"]
subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', 'voiceover.m4a',
  '-f', 'lavfi', '-i', 'anoisesrc=d=0.04:c=white:a=0.6', '-f', 'lavfi', '-i', chime,
  '-filter_complex', ';'.join(fc), '-map', '[o]', '-c:a', 'aac', '-b:a', '160k', 'voiceover_sfx.m4a'], check=True)
PY
echo "wrote $(pwd)/voiceover_sfx.m4a"
