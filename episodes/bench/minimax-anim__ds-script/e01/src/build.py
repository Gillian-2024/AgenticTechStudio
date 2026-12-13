"""Assemble index.html from src/. Run from the repo root:

    python3 episodes/bench/minimax-anim__ds-script/e01/src/build.py

src/js/*.js are concatenated in filename order into one <script>; every file is a
fragment of the same IIFE (00-core.js opens it, 09-api.js closes it).
"""
import glob
import json
import os

B = os.path.dirname(os.path.abspath(__file__)) + '/'
E = 'episodes/bench/minimax-anim__ds-script/e01/'
css = open(B + 'css.txt').read().replace('<style>', '').replace('</style>', '')
body = open(B + 'body.txt').read()
vb = open('assets/voice-beats.js').read()
rig = open('assets/characters/mouse-rig.js').read()
kit = open('assets/s01/kit.js').read()
tl = json.dumps(json.load(open(E + 'timeline.json')), ensure_ascii=False, separators=(',', ':'))
parts = []
for p in sorted(glob.glob(B + 'js/*.js')):
    parts.append('/* ---- %s ---- */\n%s' % (os.path.basename(p), open(p).read()))
html = f'''<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<title>S01E01 网中之网（群岛版）竖屏</title>
<style>{css}</style>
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
{''.join(parts)}
</script>
</body>
</html>
'''
open(E + 'index.html', 'w').write(html)
print('wrote', E + 'index.html', len(html), 'bytes,', len(parts), 'js parts')
