#!/usr/bin/env bash
# 把合成音效混进配音。仓库根目录运行：
#   bash episodes/bench/minimax-m4/e01/src/mix_sfx.sh
# 读 e01/sfx.json（{"click":[t...],"ding":[t]}，由 index.html 的 window.__sfx() 导出），写 e01/voiceover_sfx.m4a。
# click：40ms 高通噪声短促声（门吱呀、门闪黄、木牌弹入）；ding：C5-E5-G5 琶音，约比人声低 8dB。
set -euo pipefail
cd "$(dirname "$0")/.."
python3 - <<'PY'
import json, subprocess
s = json.load(open('sfx.json')); cl = s['click']; d = s['ding'][0]
notes = [(523.25, 0), (659.25, .09), (783.99, .18)]
expr = '+'.join(f"if(gte(t,{o}),(sin(2*PI*{f}*(t-{o}))+0.35*sin(4*PI*{f}*(t-{o}))+0.12*sin(6*PI*{f}*(t-{o})))*min(1,(t-{o})/0.015)*exp(-(t-{o})*3.2),0)" for f, o in notes)
chime = f"aevalsrc='0.09*({expr})':s=48000:d=1.6"
fc = [f"[1]highpass=f=2500,afade=t=out:d=0.04,asplit={len(cl)}" + ''.join(f'[k{i}]' for i in range(len(cl)))]
fc += [f"[k{i}]adelay={int(t*1000)}:all=1[c{i}]" for i, t in enumerate(cl)]
fc += ["[2]lowpass=f=5000,adelay={:d}:all=1[d0]".format(int(d*1000))]
fc += ["[0]" + ''.join(f'[c{i}]' for i in range(len(cl))) + "[d0]amix=inputs={}:duration=first:normalize=0[o]".format(len(cl)+2)]
subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', 'voiceover.m4a',
  '-f', 'lavfi', '-i', 'anoisesrc=d=0.04:c=white:a=0.6', '-f', 'lavfi', '-i', chime,
  '-filter_complex', ';'.join(fc), '-map', '[o]', '-c:a', 'aac', '-b:a', '160k', 'voiceover_sfx.m4a'], check=True)
PY
echo "wrote $(pwd)/voiceover_sfx.m4a"
