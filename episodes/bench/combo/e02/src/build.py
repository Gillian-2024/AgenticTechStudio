import json
import os
B = os.path.dirname(os.path.abspath(__file__)) + '/'  # run from repo root
E = 'episodes/bench/combo/e02/'
css = open(B + 'css.txt').read()
body = open(B + 'body.txt').read()
vb = open('assets/voice-beats.js').read()
rig = open('assets/characters/mouse-rig.js').read()
kit = open('assets/s01/kit.js').read()
tl = json.dumps(json.load(open(E + 'timeline.json')), ensure_ascii=False, separators=(',', ':'))
main = ''.join(open(B + 'js/' + n).read() + '\n' for n in sorted(os.listdir(B + 'js')) if n.endswith('.js'))
open(B + 'main.js', 'w').write(main)
html = f'''<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<title>S01E02 切成小包送 竖屏（combo）</title>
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
