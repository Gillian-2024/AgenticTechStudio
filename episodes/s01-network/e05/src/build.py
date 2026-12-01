import json
import os
B = os.path.dirname(os.path.abspath(__file__)) + '/'  # run from repo root
css=open(B+'css.txt').read().replace('<style>','').replace('</style>','')
body=open(B+'body.txt').read()
rig=open('assets/characters/mouse-rig.js').read(); vb=open('assets/voice-beats.js').read(); kit=open('assets/s01/kit.js').read()
tl=json.dumps(json.load(open('episodes/s01-network/e05/timeline.json')),ensure_ascii=False,separators=(',',':'))
html=f'''<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<title>S01E05 互联网电话簿</title>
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
{open(B+'main.js').read()}
</script>
</body>
</html>
'''
open('episodes/s01-network/e05/index.html','w').write(html)
