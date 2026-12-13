#!/usr/bin/env python3
"""Assemble episodes/bench/combo/s02-recap/index.html from src/. Run from the repo root:

    python3 episodes/bench/combo/s02-recap/src/build.py

Reads css.txt, body.txt and every js/NN*.js (concatenated in filename order into one script), inlines
assets/voice-beats.js, the episode timeline and the nine flashback frames (src/frames/e1..e9.jpg, grabbed with
scripts/grab_frames.js from the nine episode pages) as data URIs. Nothing outside this episode dir is written.
"""
import base64
import glob
import json
import os

B = os.path.dirname(os.path.abspath(__file__)) + '/'
E = 'episodes/bench/combo/s02-recap/'

css = open(B + 'css.txt').read().replace('<style>', '').replace('</style>', '')
body = open(B + 'body.txt').read()
vb = open('assets/voice-beats.js').read()
tl = json.dumps(json.load(open(E + 'timeline.json')), ensure_ascii=False, separators=(',', ':'))
frames = {i: 'data:image/jpeg;base64,' + base64.b64encode(open(B + 'frames/e%d.jpg' % i, 'rb').read()).decode()
          for i in range(1, 10)}
fr = json.dumps(frames, separators=(',', ':'))
parts = [open(p).read() for p in sorted(glob.glob(B + 'js/*.js'))]
js = '\n'.join(parts)

html = f'''<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<title>S02 RECAP 程序设计总复习 竖屏</title>
<style>{css}</style>
</head>
<body>
{body}<script>
{vb}
</script>
<script>
const TIMELINE={tl};
</script>
<script>
const FRAMES={fr};
</script>
<script>
{js}
</script>
</body>
</html>
'''
open(E + 'index.html', 'w').write(html)
print('wrote', E + 'index.html', len(parts), 'js fragments,', len(html), 'bytes')
