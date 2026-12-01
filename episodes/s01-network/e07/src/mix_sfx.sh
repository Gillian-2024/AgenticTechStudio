#!/usr/bin/env bash
# Mix synthesized SFX into the voiceover. Run from repo root:
#   bash episodes/s01-network/e07/src/mix_sfx.sh
# Reads e07/sfx.json ({"click":[t...],"ding":[t]}), writes e07/voiceover_sfx.m4a.
# Refresh sfx.json first if timing changed: it comes from window.__sfx() in index.html.
set -euo pipefail
cd "$(dirname "$0")/.."
python3 - <<'PY'
import json, subprocess
s = json.load(open('sfx.json')); cl = s['click']; d = s['ding'][0]; fa = s.get('fall', [])
# click: 40 ms high-passed noise burst
# ding: soft C5-E5-G5 arpeggio with 2nd/3rd partials, 15 ms attack, ~1 s decay, ~8 dB under voice
notes = [(523.25, 0), (659.25, .09), (783.99, .18)]
expr = '+'.join(f"if(gte(t,{o}),(sin(2*PI*{f}*(t-{o}))+0.35*sin(4*PI*{f}*(t-{o}))+0.12*sin(6*PI*{f}*(t-{o})))*min(1,(t-{o})/0.015)*exp(-(t-{o})*3.2),0)" for f, o in notes)
chime = f"aevalsrc='0.09*({expr})':s=48000:d=1.6"
fc = [f"[1]highpass=f=2500,afade=t=out:d=0.04,asplit={len(cl)}" + ''.join(f'[k{i}]' for i in range(len(cl)))]
fc += [f"[k{i}]adelay={int(t*1000)}:all=1[c{i}]" for i, t in enumerate(cl)]
fc += [f"[2]lowpass=f=5000,adelay={int(d*1000)}:all=1[d0]"]
fc += [f"[3]asplit={len(fa)}" + ''.join(f'[q{i}]' for i in range(len(fa)))]
fc += [f"[q{i}]adelay={int(t*1000)}:all=1[p{i}]" for i, t in enumerate(fa)]
fc += ["[0]" + ''.join(f'[c{i}]' for i in range(len(cl))) + f"[d0]" + ''.join(f'[p{i}]' for i in range(len(fa))) + f"amix=inputs={len(cl)+2+len(fa)}:duration=first:normalize=0[o]"]
subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', 'voiceover.m4a',
  '-f', 'lavfi', '-i', 'anoisesrc=d=0.04:c=white:a=0.6', '-f', 'lavfi', '-i', chime, '-f', 'lavfi', '-i', "aevalsrc='0.12*sin(2*PI*(700*t-714*t*t))*exp(-t*4)':s=48000:d=0.35",
  '-filter_complex', ';'.join(fc), '-map', '[o]', '-c:a', 'aac', '-b:a', '160k', 'voiceover_sfx.m4a'], check=True)
PY
echo "wrote $(pwd)/voiceover_sfx.m4a"
