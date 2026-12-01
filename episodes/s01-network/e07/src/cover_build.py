import os
R = os.path.dirname(os.path.abspath(__file__)) + '/../../../../'
rig = open(R + 'assets/characters/mouse-rig.js').read(); kit = open(R + 'assets/s01/kit.js').read()
html = '''<!DOCTYPE html><html lang="zh-CN"><head><meta charset="utf-8"><title>S01E07 封面</title><style>
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:1080px;height:1920px;overflow:hidden;background:linear-gradient(180deg,#e9e3f4,#f8ecd6 60%);font-family:"PingFang SC","Hiragino Sans GB",sans-serif}
#floor{position:absolute;left:0;top:1300px;width:1080px;height:620px;background:#ecc58f repeating-linear-gradient(180deg,transparent 0 72px,#e0b57c 72px 78px);border-top:10px solid #d9a86c}
h1{position:absolute;left:60px;width:830px;text-align:center;top:230px;font-size:150px;line-height:1.1;white-space:nowrap;font-weight:900;color:#3b2a5e;letter-spacing:6px}
h1 b{color:#3f9a5f}h1 i{font-style:normal;color:#d9483a}
#sub{position:absolute;left:475px;transform:translateX(-50%);white-space:nowrap;top:440px;padding:16px 32px;border-radius:26px;background:#3b2a5e;color:#fdf3e1;font-size:46px;font-weight:800}
.m{position:absolute;left:0;top:1300px;width:0;height:0}
</style></head><body>
<div id="floor"></div><h1><b>稳</b>的和<i>快</i>的</h1><div id="sub">语音通话里 丢掉的包常常故意不补</div>
<div class="m" id="a"></div><div class="m" id="b"></div>
<script>''' + rig + '</script><script>' + kit + '''</script><script>
const K=S01Kit,$=id=>document.getElementById(id);
$('a').innerHTML=K.clerk.svg('t',{kind:'tcp',scale:1.9});K.clerk.pose($('t'),{x:290,y:0,eyes:'happy'});
$('b').innerHTML=K.clerk.svg('r',{kind:'udp',scale:1.9});K.clerk.pose($('r'),{x:790,y:0,earFlop:.6});
</script></body></html>'''
open(R + 'episodes/s01-network/e07/cover.html', 'w').write(html)
