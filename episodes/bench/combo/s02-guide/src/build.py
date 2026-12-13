import json, os, glob
B = os.path.dirname(os.path.abspath(__file__)) + '/'          # run from repo root
E = 'episodes/bench/combo/s02-guide/'
css = open(B + 'css.txt').read().replace('<style>', '').replace('</style>', '')
body = open(B + 'body.txt').read()
vb = open('assets/voice-beats.js').read()
tl = json.dumps(json.load(open(E + 'timeline.json')), ensure_ascii=False, separators=(',', ':'))
js = '\n'.join(open(p).read() for p in sorted(glob.glob(B + 'js/*.js')))
html = f'''<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<title>S02 GUIDE 比特的作坊 · 程序设计 竖屏</title>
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
{js}
</script>
</body>
</html>
'''
open(E + 'index.html', 'w').write(html)
print('wrote', E + 'index.html', len(html), 'bytes')
