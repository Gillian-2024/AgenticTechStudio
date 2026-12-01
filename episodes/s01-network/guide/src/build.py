import json
import os
B = os.path.dirname(os.path.abspath(__file__)) + '/'  # run from repo root
E = 'episodes/s01-network/guide/'
css = open(B + 'css.txt').read()
body = open(B + 'body.txt').read()
vb = open('assets/voice-beats.js').read()
rig = open('assets/characters/mouse-rig.js').read()
kit = open('assets/s01/kit.js').read()
tl = json.dumps(json.load(open(E + 'timeline.json')), ensure_ascii=False, separators=(',', ':'))
import glob
parts = sorted(glob.glob(B + 'js/*.js'))
main = '\n'.join(open(x).read() for x in parts)
open(B + 'main.js', 'w').write(main)
html = f'''<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<title>S01 导览 跟我送一封信 竖屏</title>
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
{main}
</script>
</body>
</html>
'''
open(E + 'index.html', 'w').write(html)
print('wrote', E + 'index.html')
