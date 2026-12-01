import json, os, glob
B = os.path.dirname(os.path.abspath(__file__)) + '/'  # run from repo root
E = 'episodes/s01-network/recap/'
css = open(B + 'css.txt').read()
body = open(B + 'body.txt').read()
vb = open('assets/voice-beats.js').read()
rig = open('assets/characters/mouse-rig.js').read()
kit = open('assets/s01/kit.js').read()
tl = json.dumps(json.load(open(E + 'timeline.json')), ensure_ascii=False, separators=(',', ':'))
clips = {}
for d in sorted(glob.glob(E + 'clips/*/clip.json')):
    k = os.path.basename(os.path.dirname(d)); c = json.load(open(d))
    clips[k] = {'n': c['n'], 'fps': c['fps'], 'dir': 'clips/' + k + '/'}  # relative to index.html
js = ''.join(open(f).read() + '\n' for f in sorted(glob.glob(B + 'js/*.js')))
html = f'''<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<title>S01 总结 我的送信相册 竖屏</title>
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
const CLIPS={json.dumps(clips)};
</script>
<script>
{js}</script>
</body>
</html>
'''
open(E + 'index.html', 'w').write(html)
print('wrote', E + 'index.html')
