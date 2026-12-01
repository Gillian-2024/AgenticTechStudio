import os
R = os.path.dirname(os.path.abspath(__file__)) + '/../../../../'
rig = open(R + 'assets/characters/mouse-rig.js').read(); kit = open(R + 'assets/s01/kit.js').read()
html = '''<!DOCTYPE html><html lang="zh-CN"><head><meta charset="utf-8"><title>S01E04 封面</title><style>
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:1080px;height:1920px;overflow:hidden;background:#f8ecd6;font-family:"PingFang SC","Hiragino Sans GB",sans-serif}
#floor{position:absolute;left:0;top:1300px;width:1080px;height:620px;background:#ecc58f repeating-linear-gradient(180deg,transparent 0 72px,#e0b57c 72px 78px);border-top:10px solid #d9a86c}
h1{position:absolute;left:90px;width:770px;text-align:center;top:230px;font-size:140px;white-space:nowrap;line-height:1.1;font-weight:900;color:#3b2a5e;letter-spacing:6px}
h1 b{color:#3d7bd9}
#sub{position:absolute;left:475px;transform:translateX(-50%);white-space:nowrap;top:420px;padding:16px 32px;border-radius:26px;background:#3b2a5e;color:#fdf3e1;font-size:46px;font-weight:800}
#plate{position:absolute;left:150px;top:700px;padding:14px 26px;border-radius:22px;background:#dbe8fb;border:8px solid #3d7bd9;font-size:78px;font-weight:900;color:#3d7bd9;transform:rotate(-4deg)}
.m{position:absolute;left:0;top:1300px;width:0;height:0}
</style></head><body>
<div id="floor"></div><h1>门怎么<b>指路</b></h1><div id="sub">路上每扇门都不知道整条路</div>
<div class="m" id="a"></div><div class="m" id="b"></div>
<script>''' + rig + '</script><script>' + kit + '''</script><script>
const K=S01Kit;document.getElementById('a').innerHTML=K.gate.svg('c',{scale:1.6});K.gate.pose(document.getElementById('c'),{x:380,y:0,signLines:['203 开头 → 左','198 开头 → 右','其他 → 直走'],signHi:0,state:'focus',armRaise:.8,look:-.6,swing:-.7});
document.getElementById('b').innerHTML=K.bit.svg('m',{scale:1.2});K.bit.pose(document.getElementById('m'),K.compose({x:900,tag:'203.0.113.8',eyes:'wide',mouth:'o',headTilt:-10,headTurn:-.6}));
</script></body></html>'''
open(R + 'episodes/s01-network/e04/cover.html', 'w').write(html)
