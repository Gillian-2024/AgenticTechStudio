import os
R = os.path.dirname(os.path.abspath(__file__)) + '/../../../../'
rig = open(R + 'assets/characters/mouse-rig.js').read(); kit = open(R + 'assets/s01/kit.js').read()
html = '''<!DOCTYPE html><html lang="zh-CN"><head><meta charset="utf-8"><title>S01E08 封面</title><style>
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:1080px;height:1920px;overflow:hidden;background:linear-gradient(180deg,#e9e3f4,#f8ecd6 60%);font-family:"PingFang SC","Hiragino Sans GB",sans-serif}
#floor{position:absolute;left:0;top:1300px;width:1080px;height:620px;background:#ecc58f repeating-linear-gradient(180deg,transparent 0 72px,#e0b57c 72px 78px);border-top:10px solid #d9a86c}
h1{position:absolute;left:60px;width:830px;text-align:center;top:230px;font-size:150px;line-height:1.1;white-space:nowrap;font-weight:900;color:#3b2a5e;letter-spacing:6px}
h1 b{color:#3f9a5f}
#sub{position:absolute;left:475px;transform:translateX(-50%);white-space:nowrap;top:440px;padding:16px 30px;border-radius:26px;background:#3b2a5e;color:#fdf3e1;font-size:38px;font-weight:800}
.m{position:absolute;left:0;top:1300px;width:0;height:0}
</style></head><body>
<div id="floor"></div><h1>加了锁的<b>信</b></h1><div id="sub">没有小锁的网页 你填的密码 路上的门都能看到</div>
<div class="m" id="a"></div><div class="m" id="b"></div><div class="m" id="c"></div>
<script>''' + rig + '</script><script>' + kit + '''</script><script>
const K=S01Kit,$=id=>document.getElementById(id);
$('a').innerHTML=K.locksmith.svg('l',{scale:1.6});K.locksmith.pose($('l'),{x:760,y:0,eyes:'happy',look:-1});
$('b').innerHTML=K.bit.svg('m',{scale:1.6});K.bit.pose($('m'),K.compose({x:380,tag:'203.0.113.8',letter:'tcp',lock:'closed',lockState:'ok',eyes:'happy',headTurn:.6}));
</script></body></html>'''
open(R + 'episodes/s01-network/e08/cover.html', 'w').write(html)
