import os
R = os.path.dirname(os.path.abspath(__file__)) + '/../../../../'
rig = open(R + 'assets/characters/mouse-rig.js').read(); kit = open(R + 'assets/s01/kit.js').read()
html = '''<!DOCTYPE html><html lang="zh-CN"><head><meta charset="utf-8"><title>S01E02 封面</title><style>
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:1080px;height:1920px;overflow:hidden;background:#f8ecd6;font-family:"PingFang SC","Hiragino Sans GB",sans-serif}
#floor{position:absolute;left:0;top:1300px;width:1080px;height:620px;background:#c3cfa9 repeating-linear-gradient(180deg,transparent 0 90px,#b6c39b 90px 96px);border-top:10px solid #a9b88c}
h1{position:absolute;left:60px;width:830px;text-align:center;top:230px;font-size:150px;line-height:1.1;font-weight:900;color:#3b2a5e;letter-spacing:6px}
h1 b{color:#3d7bd9}
#sub{position:absolute;left:475px;transform:translateX(-50%);white-space:nowrap;top:440px;padding:16px 32px;border-radius:26px;background:#3b2a5e;color:#fdf3e1;font-size:42px;font-weight:800}
.seg{position:absolute;width:150px;height:84px;border-radius:12px;background:#fff1c7;border:6px solid #f2b632;font-weight:900;font-size:40px;color:#3b2a5e;display:flex;align-items:center;justify-content:center;letter-spacing:3px}
.m{position:absolute;left:0;top:1300px;width:0;height:0}
</style></head><body>
<div id="floor"></div><h1>切成<b>小包</b>送</h1><div id="sub">一张原图要拆成上千个小包寄出去</div>
<div class="seg" style="left:110px;top:760px;transform:rotate(-8deg)">1110</div><div class="seg" style="left:330px;top:700px;transform:rotate(5deg)">0010</div>
<div class="seg" style="left:560px;top:770px;transform:rotate(-4deg)">1100</div><div class="seg" style="left:760px;top:690px;transform:rotate(9deg)">0011</div>
<div class="m" id="a"></div>
<script>''' + rig + '</script><script>' + kit + '''</script><script>
const K=S01Kit,a=document.getElementById('a');
[[160,'1','#d6b896',-1],[340,'3','#b4c3d6',1],[540,'27','#c7bfd6',0],[740,'2','#dcbccb',1],[920,'5','#c3cfa9',-1]].forEach(([x,tag,c,d],i)=>{
 const w=document.createElement('div');w.innerHTML=K.bit.svg('m'+i,{scale:i===2?1.3:1,body:c});const el=w.firstChild;a.appendChild(el);
 K.bit.pose(el,K.compose({x,tag,letter:'none',headTurn:d*.6,lean:d*6},i===2?{eyes:'wide',mouth:'o',headTilt:-8}:{y:-30*(i%2)}));});
</script></body></html>'''
open(R + 'episodes/s01-network/e02/cover.html', 'w').write(html)
