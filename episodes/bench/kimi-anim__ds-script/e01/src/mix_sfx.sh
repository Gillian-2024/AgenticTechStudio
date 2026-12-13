#!/usr/bin/env bash
# Mix timeline-derived clicks and chimes into the fixed voiceover.
set -euo pipefail
cd "$(dirname "$0")/.."
python3 - <<'PY'
import json, subprocess
s = json.load(open('sfx.json'))
clicks, dings = s['click'], s['ding']
notes = [(523.25, 0), (659.25, .09), (783.99, .18)]
fc = [f"[1]highpass=f=2500,afade=t=out:d=0.04,asplit={len(clicks)}" + ''.join(f'[k{i}]' for i in range(len(clicks)))]
fc += [f"[k{i}]adelay={int(t*1000)}:all=1[c{i}]" for i, t in enumerate(clicks)]
outs = ''.join(f'[c{i}]' for i in range(len(clicks)))
for j, d in enumerate(dings):
    fc.append(f"[{j+2}]lowpass=f=5000,adelay={int(d*1000)}:all=1[d{j}]")
    outs += f'[d{j}]'
# ffmpeg input order: voice, noise, one chime generator per ding.
cmd = ['ffmpeg', '-loglevel', 'error', '-y', '-i', 'voiceover.m4a', '-f', 'lavfi', '-i', 'anoisesrc=d=0.04:c=white:a=0.6']
for d in dings:
    expr = '+'.join(f"if(gte(t,{o}),(sin(2*PI*{f}*(t-{o}))+0.35*sin(4*PI*{f}*(t-{o}))+0.12*sin(6*PI*{f}*(t-{o})))*min(1,(t-{o})/0.015)*exp(-(t-{o})*3.2),0)" for f, o in notes)
    cmd += ['-f', 'lavfi', '-i', f"aevalsrc='0.09*({expr})':s=48000:d=1.6"]
fc.append(f"[0]{outs}amix=inputs={1+len(clicks)+len(dings)}:duration=first:normalize=0[o]")
cmd += ['-filter_complex', ';'.join(fc), '-map', '[o]', '-c:a', 'aac', '-b:a', '160k', 'voiceover_sfx.m4a']
subprocess.run(cmd, check=True)
PY
printf 'wrote %s/voiceover_sfx.m4a\n' "$(pwd)"
