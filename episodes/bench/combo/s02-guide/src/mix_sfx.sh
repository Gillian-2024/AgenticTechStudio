#!/usr/bin/env bash
# Mix synthesized SFX into the voiceover. Run from repo root:
#   bash episodes/bench/combo/s02-guide/src/mix_sfx.sh
# Reads s02-guide/sfx.json ({"click":[t...],"pop":[t...],"ding":[t...]}), writes s02-guide/voiceover_sfx.m4a.
# Refresh sfx.json first if timing changed: it comes from window.__sfx() in index.html.
set -euo pipefail
cd "$(dirname "$0")/.."
python3 - <<'PY'
import json, subprocess
s = json.load(open('sfx.json'))
cl = s.get('click', []); po = s.get('pop', []); dg = s.get('ding', [])
# click: 40 ms high-passed noise burst (card lands, jar hits the bread)
# pop:   short sine blip with a fast pitch drop (question mark, card placed, seal stamped)
# ding:  soft C5-E5-G5 arpeggio with 2nd/3rd partials, 15 ms attack, ~1 s decay (sandwich done)
notes = [(523.25, 0), (659.25, .09), (783.99, .18)]
expr = '+'.join(f"if(gte(t,{o}),(sin(2*PI*{f}*(t-{o}))+0.35*sin(4*PI*{f}*(t-{o}))+0.12*sin(6*PI*{f}*(t-{o})))*min(1,(t-{o})/0.015)*exp(-(t-{o})*3.2),0)" for f, o in notes)
chime = f"aevalsrc='0.09*({expr})':s=48000:d=1.6"
blip = "aevalsrc='0.16*sin(2*PI*(880-500*t)*t)*min(1,t/0.005)*exp(-t*22)':s=48000:d=0.18"
inputs = ['-i', 'voiceover.m4a', '-f', 'lavfi', '-i', 'anoisesrc=d=0.04:c=white:a=0.6', '-f', 'lavfi', '-i', chime, '-f', 'lavfi', '-i', blip]
fc = []
mix = ['[0]']
n = 0
if cl:
    fc.append(f"[1]highpass=f=2500,afade=t=out:d=0.04,asplit={len(cl)}" + ''.join(f'[k{i}]' for i in range(len(cl))))
    fc += [f"[k{i}]adelay={int(t*1000)}:all=1[c{i}]" for i, t in enumerate(cl)]
    mix += [f'[c{i}]' for i in range(len(cl))]; n += len(cl)
if dg:
    fc += [f"[2]lowpass=f=5000,adelay={int(t*1000)}:all=1[d{i}]" for i, t in enumerate(dg)]
    mix += [f'[d{i}]' for i in range(len(dg))]; n += len(dg)
if po:
    fc.append(f"[3]asplit={len(po)}" + ''.join(f'[p{i}]' for i in range(len(po))))
    fc += [f"[p{i}]adelay={int(t*1000)}:all=1[b{i}]" for i, t in enumerate(po)]
    mix += [f'[b{i}]' for i in range(len(po))]; n += len(po)
fc.append(''.join(mix) + f"amix=inputs={n+1}:duration=first:normalize=0[o]")
subprocess.run(['ffmpeg', '-loglevel', 'error', '-y'] + inputs + ['-filter_complex', ';'.join(fc), '-map', '[o]',
                '-c:a', 'aac', '-b:a', '160k', 'voiceover_sfx.m4a'], check=True)
PY
echo "wrote $(pwd)/voiceover_sfx.m4a"
