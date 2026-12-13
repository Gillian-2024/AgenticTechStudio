#!/usr/bin/env python3
"""Assemble episodes/bench/combo/s02-e06b/index.html from src/. Run from the repo root:

    python3 episodes/bench/combo/s02-e06b/src/build.py

Reads css.txt, body.txt and every js/NN-*.js (concatenated in filename order, wrapped in one
IIFE so the fragments share a scope), and inlines assets/voice-beats.js, assets/characters/
mouse-rig.js, assets/s01/kit.js plus the episode timeline. Nothing outside this episode dir is
written.
"""
import glob
import json
import os

B = os.path.dirname(os.path.abspath(__file__)) + '/'
E = 'episodes/bench/combo/s02-e06b/'

css = open(B + 'css.txt').read()
body = open(B + 'body.txt').read()
vb = open('assets/voice-beats.js').read()
rig = open('assets/characters/mouse-rig.js').read()
kit = open('assets/s01/kit.js').read()
tl = json.dumps(json.load(open(E + 'timeline.json')), ensure_ascii=False, separators=(',', ':'))
parts = [open(f).read() for f in sorted(glob.glob(B + 'js/*.js'))]
js = '(function(){\n' + '\n'.join(parts) + '\n})();'

html = f'''<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<title>S02E06b 回头一步步查 竖屏</title>
{css}
</head>
<body>
{body}<script>
{vb}
</script>
<script>
{rig}
</script>
<script>
{kit}
</script>
<script>
const TIMELINE={tl};
</script>
<script>
{js}
</script>
</body>
</html>
'''
open(E + 'index.html', 'w').write(html)
print('wrote', E + 'index.html', len(parts), 'js fragments')
