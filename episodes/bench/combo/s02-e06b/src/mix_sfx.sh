#!/usr/bin/env bash
# Mix synthesized SFX into the voiceover. Run from repo root:
#   bash episodes/bench/combo/s02-e06b/src/mix_sfx.sh
# Reads s02-e06b/sfx.json ({"click":[t...],"ding":[t...]}), writes s02-e06b/voiceover_sfx.m4a.
# Refresh sfx.json first if timing changed: it comes from window.__sfx() in index.html
# (node episodes/bench/combo/s02-e06b/src/dump_sidecars.js).
set -euo pipefail
cd "$(dirname "$0")/.."
python3 - <<'PY'
import json, subprocess
s = json.load(open('sfx.json')); cl = sorted(s['click']); dings = sorted(s['ding'])
# click: 40 ms high-passed noise burst
# ding: soft C5-E5-G5 arpeggio with 2nd/3rd partials, 15 ms attack, ~1 s decay, ~8 dB under voice
notes = [(523.25, 0), (659.25, .09), (783.99, .18)]
expr = '+'.join(f"if(gte(t,{o}),(sin(2*PI*{f}*(t-{o}))+0.35*sin(4*PI*{f}*(t-{o}))+0.12*sin(6*PI*{f}*(t-{o})))*min(1,(t-{o})/0.015)*exp(-(t-{o})*3.2),0)" for f, o in notes)
chime = f"aevalsrc='0.09*({expr})':s=48000:d=1.6"
fc = [f"[1]highpass=f=2500,afade=t=out:d=0.04,asplit={len(cl)}" + ''.join(f'[k{i}]' for i in range(len(cl)))]
fc += [f"[k{i}]adelay={int(t*1000)}:all=1[c{i}]" for i, t in enumerate(cl)]
fc += [f"[2]lowpass=f=5000,asplit={len(dings)}" + ''.join(f'[d{i}]' for i in range(len(dings)))]
fc += [f"[d{i}]adelay={int(t*1000)}:all=1[e{i}]" for i, t in enumerate(dings)]
fc += ["[0]" + ''.join(f'[c{i}]' for i in range(len(cl))) + ''.join(f'[e{i}]' for i in range(len(dings))) + f"amix=inputs={len(cl)+len(dings)+1}:duration=first:normalize=0[o]"]
subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', 'voiceover.m4a',
  '-f', 'lavfi', '-i', 'anoisesrc=d=0.04:c=white:a=0.6', '-f', 'lavfi', '-i', chime,
  '-filter_complex', ';'.join(fc), '-map', '[o]', '-c:a', 'aac', '-b:a', '160k', 'voiceover_sfx.m4a'], check=True)
PY
echo "wrote $(pwd)/voiceover_sfx.m4a"
