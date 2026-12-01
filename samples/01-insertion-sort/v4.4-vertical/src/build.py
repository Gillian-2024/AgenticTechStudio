import json
import os
B = os.path.dirname(os.path.abspath(__file__)) + '/'  # run from repo root
css=open(B+'css.txt').read().replace('<style>','').replace('</style>','')
css+='''#mat{width:1920px;height:1080px;transform-origin:0 0}
#felt{position:absolute;left:90px;top:470px;width:900px;height:1100px;border-radius:70px;background:radial-gradient(ellipse at 50% 42%,#4aa86a 0%,#3f9a5f 55%,#347f4f 100%);border:22px solid #a8693a;box-shadow:inset 0 0 0 6px #7f4c27,0 26px 50px rgba(59,42,94,.28)}
#felt:after{content:"";position:absolute;left:34px;top:34px;right:34px;bottom:34px;border-radius:44px;border:4px dashed rgba(255,250,240,.22)}
#snap{position:absolute;left:0;top:0;width:220px;height:300px;border-radius:30px;border:8px solid #ff7a2f;transform-origin:110px 150px}
#peek{position:absolute;left:0;top:0;width:0;height:0}
#ding{position:absolute;left:0;top:0;width:0;height:0}
.ray{position:absolute;left:-7px;top:-40px;width:14px;height:80px;border-radius:7px;background:#ff7a2f;transform-origin:7px 40px}
'''
body=open(B+'body.txt').read()
body=body.replace('<div id="cards" class="abs"></div>','''<div id="mat" class="abs"><div id="felt"></div></div>
 <div id="cards" class="abs"></div>
 <div id="snap"></div>
 <div id="peekclip" style="position:absolute;left:112px;top:0;width:856px;height:1548px;overflow:hidden"><div style="position:absolute;left:-112px;top:0;width:1080px;height:1920px"><div id="peek"></div></div></div>
 <div id="ding"></div>''')
body=body.replace('<div class="chip">① 从<b>第二只</b>开始，往左看</div>','<div class="chip">① 往<b>左</b>看</div>')
rig=open('assets/characters/mouse-rig.js').read(); vb=open('assets/voice-beats.js').read()
tl=json.dumps(json.load(open('samples/01-insertion-sort/v4.4-vertical/timeline.json')),ensure_ascii=False,separators=(',',':'))
html=f'''<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<title>插入排序：小老鼠排队 v4.4.1 竖屏</title>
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
{open(B+'main.js').read()}
</script>
</body>
</html>
'''
open('samples/01-insertion-sort/v4.4-vertical/index.html','w').write(html)
