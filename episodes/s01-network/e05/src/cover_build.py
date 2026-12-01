import os
R=os.path.dirname(os.path.abspath(__file__))+'/../../../../'
rig=open(R+'assets/characters/mouse-rig.js').read(); kit=open(R+'assets/s01/kit.js').read()
html='''<!DOCTYPE html>
<html lang="zh-CN"><head><meta charset="utf-8"><title>S01E05 互联网电话簿 封面</title>
<style>
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:1080px;height:1920px;overflow:hidden;background:#f8ecd6;font-family:"PingFang SC","Hiragino Sans GB","Microsoft YaHei",sans-serif}
#st{position:absolute;inset:0;overflow:hidden;background:#f8ecd6}
#dots{position:absolute;inset:0;opacity:.5;background-image:radial-gradient(circle,#ead7b6 3px,transparent 3.5px);background-size:56px 56px}
.blob{position:absolute;border-radius:50%}
#floor{position:absolute;left:0;top:1460px;width:1080px;height:460px;background:#ecc58f repeating-linear-gradient(180deg,transparent 0 70px,#e0b57c 70px 76px);border-top:10px solid #d9a86c}
h1{position:absolute;left:60px;width:830px;text-align:center;top:240px;font-size:128px;line-height:1.1;font-weight:900;color:#3b2a5e;letter-spacing:6px;white-space:nowrap}
h1 b{color:#3d7bd9}
#sub{position:absolute;left:475px;transform:translateX(-50%);white-space:nowrap;top:440px;padding:16px 30px;border-radius:26px;background:#3b2a5e;color:#fdf3e1;font-size:48px;font-weight:800}
#sub b{color:#ffc79e}
#tree{position:absolute;left:0;top:0}
.slip{position:absolute;padding:12px 26px;border-radius:12px;background:#fffaf0;border:5px solid #3b2a5e;font-size:50px;font-weight:900;color:#3d7bd9;white-space:nowrap}
.tag{position:absolute;padding:10px 24px;border-radius:14px;background:#dbe8fb;border:6px solid #3d7bd9;font-size:48px;font-weight:900;color:#3d7bd9;white-space:nowrap}
#arr{position:absolute;left:0;top:0}
#m{position:absolute;left:0;top:1460px;width:0;height:0}
</style></head><body><div id="st"><div id="dots"></div>
<div class="blob" style="left:600px;top:-200px;width:760px;height:760px;background:radial-gradient(circle,#fbd6c6 0%,#fbd6c6 45%,rgba(248,236,214,0) 70%)"></div>
<svg id="tree" width="1080" height="1920"><circle cx="760" cy="760" r="250" fill="#9cc58a" stroke="#3b2a5e" stroke-width="6"/><circle cx="560" cy="880" r="150" fill="#9cc58a" stroke="#3b2a5e" stroke-width="6"/><circle cx="960" cy="880" r="150" fill="#9cc58a" stroke="#3b2a5e" stroke-width="6"/>
<rect x="580" y="900" width="360" height="570" rx="36" fill="#b07a4a" stroke="#3b2a5e" stroke-width="6"/><ellipse cx="760" cy="1180" rx="140" ry="170" fill="#5a3c2a" stroke="#3b2a5e" stroke-width="6"/><rect x="610" y="1320" width="300" height="24" rx="12" fill="#c98a5a" stroke="#3b2a5e" stroke-width="5"/></svg>
<div id="floor"></div>
<h1>互联网<b>电话簿</b></h1>
<div id="sub">你输的网址 路上的门<b>根本不认</b></div>
<div class="slip" style="left:90px;top:640px;transform:rotate(-5deg)">example.com</div>
<svg id="arr" width="1080" height="1920"><path d="M250 760 Q300 900 250 1000" fill="none" stroke="#3b2a5e" stroke-width="8" stroke-dasharray="4 20" stroke-linecap="round"/><path d="M228 985 L250 1020 L275 988" fill="none" stroke="#3b2a5e" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/></svg>
<div class="tag" style="left:90px;top:1040px;transform:rotate(4deg)">203.0.113.8</div>
<div id="owlh" style="position:absolute;left:0;top:0"></div>
<div id="m"></div>
</div>
<script>'''+rig+'''</script><script>'''+kit+'''</script>
<script>
const K=S01Kit,$=id=>document.getElementById(id);
$('owlh').innerHTML=K.owl.svg('o',{scale:1.05});K.owl.pose($('o'),{x:760,y:1326,scale:1.05,bookOpen:0,glasses:true,headTilt:-6,look:-.6});document.querySelector('#o [data-part=bookTitle]').setAttribute('font-size','30');
$('m').innerHTML=K.bit.svg('b',{scale:1.15});K.bit.pose($('b'),K.compose({x:300,scale:1.15,tag:'',letter:'none',eyes:'wide',mouth:'o',headTurn:.8,headTilt:6}));
</script></body></html>'''
open(R+'episodes/s01-network/e05/cover.html','w').write(html)
