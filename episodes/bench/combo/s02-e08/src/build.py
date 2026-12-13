import json, os, glob
B = os.path.dirname(os.path.abspath(__file__)) + '/'          # run from the repo root
EP = 'episodes/bench/combo/s02-e08/'
css = open(B + 'css.txt').read().replace('<style>', '').replace('</style>', '')
body = open(B + 'body.txt').read()
js = '\n'.join(open(p).read() for p in sorted(glob.glob(B + 'js/*.js')))
rig = open('assets/characters/mouse-rig.js').read()
vb = open('assets/voice-beats.js').read()
tl = json.dumps(json.load(open(EP + 'timeline.json')), ensure_ascii=False, separators=(',', ':'))
html = f'''<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<title>S02 E8：数据带着本事走——对象</title>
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
const TIMELINE={tl};
</script>
<script>
{js}
</script>
</body>
</html>
'''
open(EP + 'index.html', 'w').write(html)
print('wrote', EP + 'index.html', len(html), 'bytes')
