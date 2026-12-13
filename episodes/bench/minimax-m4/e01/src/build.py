import json
import os
import glob

B = os.path.dirname(os.path.abspath(__file__)) + '/'  # run from repo root
E = 'episodes/bench/minimax-m4/e01/'
css = open(B + 'css.txt').read().replace('<style>', '').replace('</style>', '')
body = open(B + 'body.txt').read()
vb = open('assets/voice-beats.js').read()
rig = open('assets/characters/mouse-rig.js').read()
kit = open('assets/s01/kit.js').read()
tl = json.dumps(json.load(open(E + 'timeline.json')), ensure_ascii=False, separators=(',', ':'))
# 分段写：src/js/NN-*.js 按文件名顺序拼接成一个 <script>
js = '\n'.join(open(p).read() for p in sorted(glob.glob(B + 'js/*.js')))
html = f'''<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<title>S01E01 网中之网（bench / minimax-m4）竖屏</title>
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
{js}
</script>
</body>
</html>
'''
open(E + 'index.html', 'w').write(html)
print('wrote', E + 'index.html', len(html), 'bytes')
