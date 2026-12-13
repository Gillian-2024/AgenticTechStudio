import json, os, glob
B = os.path.dirname(os.path.abspath(__file__)) + '/'  # run from repo root
E = 'episodes/bench/deepseek-v4.1-flash/e01/'
css = open(B + 'css.txt').read().replace('<style>', '').replace('</style>', '')
body = open(B + 'body.txt').read()
vb = open('assets/voice-beats.js').read()
rig = open('assets/characters/mouse-rig.js').read()
kit = open('assets/s01/kit.js').read()
tl = json.dumps(json.load(open(E + 'timeline.json')), ensure_ascii=False, separators=(',', ':'))
js = '\n'.join(open(f).read() for f in sorted(glob.glob(B + 'js/*.js')))
html = f'''<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<title>S01E01 网中之网 竖屏</title>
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
print('wrote', E + 'index.html')
