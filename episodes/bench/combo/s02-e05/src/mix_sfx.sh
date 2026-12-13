#!/usr/bin/env bash
# 把合成音效混进配音。从仓库根目录运行：
#   bash episodes/bench/combo/s02-e05/src/mix_sfx.sh
# 读 s02-e05/sfx.json（{"click":[t...],"ding":[t...],"tick":[t...]}，由 index.html 的 window.__sfx() 导出），写 voiceover_sfx.m4a。
# 改了动作时刻后先重新导出 sfx.json 再跑本脚本。
set -euo pipefail
cd "$(dirname "$0")/.."
python3 - <<'PY'
import json, subprocess
s = json.load(open('sfx.json')); cl = s['click']; tk = s['tick']; d = s['ding']
# click：40 ms 高通噪声短促一下（翻卡、贴签、敲封面、合上）
# tick：更短更轻的一声（黄框换卡、终端打出一行、货架亮起）
# ding：C5-E5-G5 琶音，带二、三次泛音，15 ms 起音、约 1 s 衰减，比人声低约 8 dB（做完一张卡 / 三明治上桌）
notes = [(523.25, 0), (659.25, .09), (783.99, .18)]
def chime(o):
    expr = '+'.join(f"if(gte(t,{o}+{o2}),(sin(2*PI*{f}*(t-{o}-{o2}))+0.35*sin(4*PI*{f}*(t-{o}-{o2}))+0.12*sin(6*PI*{f}*(t-{o}-{o2})))*min(1,(t-{o}-{o2})/0.015)*exp(-(t-{o}-{o2})*3.2),0)" for f, o2 in notes)
    return f"aevalsrc='0.09*({expr})':s=48000:d=1.6"
ins = ['-i', 'voiceover.m4a']          # input 0
idx = 1
fc, mix = [], []
for tag, times, hp, vol, dur in (('c', cl, 2500, 1.0, 0.04), ('k', tk, 4500, 0.5, 0.02)):
    if not times: continue
    ins += ['-f', 'lavfi', '-i', f'anoisesrc=d={dur}:c=white:a=0.6']
    fc.append(f"[{idx}]highpass=f={hp},afade=t=out:d={dur},asplit={len(times)}" + ''.join(f'[{tag}{i}]' for i in range(len(times))))
    fc += [f"[{tag}{i}]adelay={int(t*1000)}:all=1,volume={vol}[{tag}x{i}]" for i, t in enumerate(times)]
    mix += [f'[{tag}x{i}]' for i in range(len(times))]
    idx += 1
for i, t in enumerate(d):
    ins += ['-f', 'lavfi', '-i', chime(round(t, 3))]
    fc.append(f"[{idx}]lowpass=f=5000,adelay={int(t*1000)}:all=1[d{i}]")
    mix.append(f'[d{i}]')
    idx += 1
fc.append('[0]' + ''.join(mix) + f'amix=inputs={len(mix)+1}:duration=first:normalize=0[o]')
subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', *ins, '-filter_complex', ';'.join(fc), '-map', '[o]', '-c:a', 'aac', '-b:a', '160k', 'voiceover_sfx.m4a'], check=True)
PY
echo "wrote $(pwd)/voiceover_sfx.m4a"
