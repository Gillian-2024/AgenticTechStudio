import json
import os
B = os.path.dirname(os.path.abspath(__file__)) + '/'  # run from repo root
css=open(B+'css.txt').read().replace('<style>','').replace('</style>','')
css+='''#mat{width:1920px;height:1080px;transform-origin:0 0}
#felt{position:absolute;left:330px;top:100px;width:1260px;height:1360px;border-radius:120px;background:#3f9a5f;border:14px solid #2f7a4a}
#felt:after{content:"";position:absolute;left:40px;top:40px;right:40px;bottom:40px;border-radius:90px;border:4px dashed rgba(255,250,240,.25)}
#hand{position:absolute;left:0;top:0;width:180px;height:260px;transform-origin:90px 0}
#snap{position:absolute;left:0;top:0;width:220px;height:300px;border-radius:30px;border:8px solid #ff7a2f;transform-origin:110px 150px}
#peek{position:absolute;left:0;top:0;width:0;height:0}
#ding{position:absolute;left:0;top:0;width:0;height:0}
.ray{position:absolute;left:-7px;top:-40px;width:14px;height:80px;border-radius:7px;background:#ff7a2f;transform-origin:7px 40px}
'''
body=open(B+'body.txt').read()
body=body.replace('<div id="cards" class="abs"></div>','''<div id="mat" class="abs"><div id="felt"></div></div>
 <div id="cards" class="abs"></div>
 <div id="snap"></div>
 <svg id="hand" viewBox="0 0 180 260"><path d="M40 250 L40 120 Q40 96 62 96 L62 40 Q62 18 80 18 Q98 18 98 40 L98 92 Q118 84 132 98 Q150 92 158 112 L158 250 Z" fill="#f4c9a4" stroke="#3b2a5e" stroke-width="7" stroke-linejoin="round"/><path d="M40 150 Q10 130 6 104 Q4 86 22 90 Q36 96 44 124" fill="#f4c9a4" stroke="#3b2a5e" stroke-width="7" stroke-linejoin="round"/><path d="M98 92 L98 130 M132 98 L132 132" stroke="#3b2a5e" stroke-width="5" stroke-linecap="round"/><rect x="34" y="210" width="130" height="50" fill="#ff7a2f" stroke="#3b2a5e" stroke-width="7"/></svg>
 <div id="peekclip" style="position:absolute;left:0;top:0;width:1080px;height:1460px;overflow:hidden"><div id="peek"></div></div>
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
