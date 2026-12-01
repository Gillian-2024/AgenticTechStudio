import os
R=os.path.dirname(os.path.abspath(__file__))+'/../../../../'
rig=open(R+'assets/characters/mouse-rig.js').read()
html='''<!DOCTYPE html>
<html lang="zh-CN"><head><meta charset="utf-8"><title>插入排序 v4.4.1 竖屏封面</title>
<style>
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:1080px;height:1920px;overflow:hidden;background:#f8ecd6;font-family:"PingFang SC","Hiragino Sans GB","Microsoft YaHei",sans-serif;font-variant-numeric:tabular-nums}
#st{position:absolute;inset:0;overflow:hidden}
.blob{position:absolute;border-radius:50%}
#floor{position:absolute;left:0;top:1300px;width:1080px;height:620px;background:#ecc58f repeating-linear-gradient(180deg,transparent 0 72px,#e0b57c 72px 78px);border-top:10px solid #d9a86c}
h1{position:absolute;left:190px;width:700px;text-align:center;top:230px;font-size:180px;white-space:nowrap;letter-spacing:8px;line-height:1.1;font-weight:900;color:#3b2a5e;letter-spacing:12px}
h1 b{color:#ff7a2f}
#sub{position:absolute;left:540px;transform:translateX(-50%);white-space:nowrap;top:500px;padding:16px 32px;border-radius:26px;background:#3b2a5e;color:#fdf3e1;font-size:56px;font-weight:800;letter-spacing:2px}
#sub b{color:#ff9a5c}
.card{position:absolute;width:150px;height:210px;border-radius:20px;background:#fffaf0;border:5px solid #3b2a5e;box-shadow:0 12px 0 rgba(59,42,94,.18);
 font-weight:900;font-size:96px;color:#3b2a5e;display:flex;align-items:center;justify-content:center;transform-origin:50% 100%}
.card i{position:absolute;left:14px;top:4px;font-style:normal;font-size:36px}
.r{color:#d9483a}
#trail{position:absolute;left:0;top:0}
#mice{position:absolute;left:0;top:1300px}
.sh{position:absolute;top:1292px;width:150px;height:22px;margin-left:-75px;border-radius:50%;background:rgba(122,84,46,.28)}
</style></head><body><div id="st">
<div class="blob" style="left:600px;top:-200px;width:760px;height:760px;background:radial-gradient(circle,#fbd6c6 0%,#fbd6c6 45%,rgba(248,236,214,0) 70%)"></div>
<div class="blob" style="left:-200px;top:1100px;width:640px;height:640px;background:radial-gradient(circle,#ffe1bd 0%,#ffe1bd 45%,rgba(248,236,214,0) 70%)"></div>
<div id="floor"></div>
<h1>插入<b>排序</b></h1>
<div id="sub">你打扑克时就在用的<b>算法</b></div>
<svg id="trail" width="1080" height="1920"><path d="M420 900 Q 300 1000 170 1010" fill="none" stroke="#3b2a5e" stroke-width="6" stroke-dasharray="4 22" stroke-linecap="round" opacity=".35"/></svg>
<div id="cards"></div>
<div id="mice"></div>
</div>
<script>'''+rig+'''</script>
<script>
const R=MouseRig,$=id=>document.getElementById(id);
// left: fan of cards (hand already sorted except the flying one)
const fan=[[2,'♦',1],[3,'♥',1],[7,'♠',0],[9,'♣',0]];
fan.forEach(([v,s,red],k)=>{const d=document.createElement('div');d.className='card';
 const a=(k-1.5)*12;d.style.left=(540+(k-1.5)*110-75)+'px';d.style.top=(1020-210)+'px';d.style.transform='rotate('+a+'deg) translateY('+(-Math.cos(a*Math.PI/180)*40+40)+'px)';
 d.innerHTML='<i class="'+(red?'r':'')+'">'+s+'</i>'+v;$('cards').appendChild(d);});
// mice on the right
const V=[5,2,4,6,1,3],FUR={5:'#c7bfd6',2:'#d6b896',4:'#b4c3d6',6:'#dcbccb',1:'#c3cfa9',3:'#d6c79c'};
const X=i=>540+(i-2.5)*165;
V.forEach((v,i)=>{const w=document.createElement('div');w.innerHTML=R.svg('m'+v,{body:FUR[v],scale:.95});const el=w.firstChild;$('mice').appendChild(el);
 const sh=document.createElement('div');sh.className='sh';sh.style.left=X(i)+'px';sh.style.transform='scale(.95)';document.getElementById('st').insertBefore(sh,$('mice'));
 const p={x:X(i),signText:i===0?' ':String(v),signState:'idle',eyes:'open',mouth:'smile',headTurn:-.6,signFlip:1};
 if(i===0)Object.assign(p,{eyes:'wide',mouth:'o',headTurn:-1,lean:-6,headTilt:-6});
 if(i===1)Object.assign(p,{headTurn:-1,eyes:'wide'});
 R.pose(el,R.compose(p));});
// flying card mid-flip, heading to the first mouse's empty sign
const f=document.createElement('div');f.className='card';f.style.left='130px';f.style.top='780px';f.style.width='140px';f.style.height='180px';
f.style.transform='rotate(-14deg) scale(.6,1)';f.style.borderColor='#ff7a2f';f.style.boxShadow='0 0 0 10px rgba(255,122,47,.2),0 12px 0 rgba(59,42,94,.18)';
f.innerHTML='<i class="r">♥</i>5';$('cards').appendChild(f);
</script></body></html>'''
open(R+'samples/01-insertion-sort/v4.4-vertical/cover.html','w').write(html)
