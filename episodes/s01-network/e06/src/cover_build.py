import os
R = os.path.dirname(os.path.abspath(__file__)) + '/../../../../'
rig = open(R + 'assets/characters/mouse-rig.js').read(); kit = open(R + 'assets/s01/kit.js').read()
html = '''<!DOCTYPE html><html lang="zh-CN"><head><meta charset="utf-8"><title>S01E06 封面</title><style>
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:1080px;height:1920px;overflow:hidden;background:linear-gradient(180deg,#e9e3f4,#f8ecd6 60%);font-family:"PingFang SC","Hiragino Sans GB",sans-serif}
#floor{position:absolute;left:0;top:1300px;width:1080px;height:620px;background:#ecc58f repeating-linear-gradient(180deg,transparent 0 72px,#e0b57c 72px 78px);border-top:10px solid #d9a86c}
h1{position:absolute;left:60px;width:830px;text-align:center;top:230px;font-size:128px;line-height:1.1;white-space:nowrap;font-weight:900;color:#3b2a5e;letter-spacing:6px}
h1 b{color:#3f9a5f}
#sub{position:absolute;left:475px;transform:translateX(-50%);white-space:nowrap;top:420px;padding:16px 32px;border-radius:26px;background:#3b2a5e;color:#fdf3e1;font-size:50px;font-weight:800}
.n{position:absolute;top:640px;padding:18px 26px;border-radius:24px;background:#d7f0d9;border:7px solid #3f9a5f;font-size:58px;font-weight:900;color:#3b2a5e;white-space:nowrap}
.m{position:absolute;left:0;top:1300px;width:0;height:0}
</style></head><body>
<div id="floor"></div><h1>先打三声<b>招呼</b></h1><div id="sub">真正送信之前 要先来回喊三声</div>
<div class="n" style="left:90px;transform:rotate(-4deg)">在吗？</div><div class="n" style="left:330px;top:760px">在 你在吗？</div><div class="n" style="left:660px;transform:rotate(4deg)">在！</div>
<div class="m" id="a"></div><div class="m" id="b"></div><div class="m" id="c"></div>
<script>''' + rig + '</script><script>' + kit + '''</script><script>
const K=S01Kit,$=id=>document.getElementById(id);
$('a').innerHTML=K.castle.svg('h',{kind:'home',scale:1.5});K.castle.pose($('h'),{x:200,y:0});
$('c').innerHTML=K.castle.svg('s',{kind:'site',scale:1.0});K.castle.pose($('s'),{x:830,y:0,flagWave:1});
$('b').innerHTML=K.bit.svg('m',{scale:1.3});K.bit.pose($('m'),K.compose({x:500,tag:'203.0.113.8',letter:'tcp',eyes:'wide',mouth:'o',headTilt:-8}));
</script></body></html>'''
open(R + 'episodes/s01-network/e06/cover.html', 'w').write(html)
