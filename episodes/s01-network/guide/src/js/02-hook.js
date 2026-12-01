(function(){
'use strict';
// scene 1 (shots 1-4): phone + enter key, a crowd of mice bursts out, one stops and faces the camera = Bit
const G=window.__GD,{T,K,C,R,$,GY,c01,lerp,eio,eo,eback,bump,win,BK,div,mount}=G;
const sc=$('sc1');
const phone=div('phone','',
 '<div class="url">example.com</div><div class="ln" style="top:220px;width:420px"></div><div class="ln" style="top:280px;width:360px"></div><div class="ln" style="top:340px;width:400px"></div><div class="ln" style="top:400px;width:300px"></div><div class="ent">回车</div>',sc);
const finger=div('finger','',null,sc);
// crowd: 7 mice in different fur, Bit is #0 (lilac, same as every episode)
const FURS=['#c7bfd6','#d6b896','#b4c3d6','#dcbccb','#c3cfa9','#d6c79c','#c9b9a3'];
const crowd=FURS.map((c,i)=>{const sh=div('shadow','',null,sc);const el=mount(K.bit.svg('cm'+i,{scale:i?1.05:2.0,body:c}),sc);return {el,sh,i};});
// lanes: start below the phone, run off-screen in fan directions; Bit brakes at screen centre
const LN=[[540,0],[170,-1],[910,1],[320,-1],[760,1],[200,-1],[880,1]];
const name=div('name','left:475px;top:300px',"比特",sc);
const letter=div('letterc','','<div>请把 <b>example.com</b></div><div>的网页给我</div>',sc);
G.renderHook=function(t){
 const on=G.sceneOn(sc,t,-1,T.s5+.1);if(!on)return;
 // phone: press at 回车, then whips away (camera fling) by the end of 回车
 const press=bump(c01((t-T.enter+.12)/.3)), fling=eio(c01((t-T.enter-.2)/.45));
 phone.hidden=fling>=.97;phone.style.opacity=(1-fling).toFixed(3);phone.style.transform='scale('+(1-.25*fling).toFixed(3)+') rotate('+(-8*fling).toFixed(2)+'deg)';
 phone.querySelector('.ent').style.transform='translateY('+(10*press).toFixed(1)+'px)';
 phone.querySelector('.ent').style.background=t>=T.enter?C.green:C.blue;
 const fy=lerp(1300,900,eo(c01((t-.1)/.4)))+60*press;
 finger.hidden=fling>=.97;finger.style.opacity=(1-fling).toFixed(3);finger.style.left='560px';finger.style.top=fy.toFixed(1)+'px';
 // crowd burst: from just below the phone, staggered
 crowd.forEach(m=>{
  const i=m.i, t0=T.enter+.25+i*.07, u=c01((t-t0)/1.1);
  let p;
  if(i===0){
   // Bit: runs up to centre, brakes on 比特 (shot 2), stays as host through shot 4
   const k=eo(c01((t-t0)/.7)), x=540, y=lerp(1420,GY,k);
   if(t<t0){m.el.style.display='none';m.sh.hidden=true;return;}
   const brake=bump(c01((t-T.s2+.15)/.45));
   p=K.compose({x,y:0,scale:.3+.7*eback(c01((t-t0)/.35)),squash:.5*brake-.1*bump(k),lean:-8*brake,envShow:1,tag:k>=1?'203.0.113.8':''},BK(R.blinkAt(t,1)),R.idleBreath(t,1));
   p.headTurn=t<T.s2?.0:0;
   if(t>=T.bit2-.1&&t<T.s3)p.eyes='happy';
   // shot 3: holds the envelope out (envelope swells), shot 4: tuck back
   const show3=win(t,T.xin3-.25,T.s4+.6,.25);
   p.envShow=1+.6*show3;
   if(t>=T.s4){p.eyes=t>=T.s4+.25&&t<T.s4+.75?'':p.eyes;p.mouth='smile';}
   m.el.style.left='0';m.el.parentNode.style.top=y.toFixed(1)+'px';
   K.bit.pose(m.el,p);G.wink(m.el,t>=T.s4+.2&&t<T.s4+.8);
   G.wave(m.el,win(t,T.s2-.05,T.bit2+.9,.2),t);
   m.sh.style.transform='translate('+x+'px,'+(y+2).toFixed(1)+'px) scale(2)';m.sh.hidden=false;
   return;
  }
  const [lx,dir]=LN[i];
  if(u<=0||u>=1){m.el.style.display='none';m.sh.hidden=true;return;}
  const y=lerp(1400,720,eio(u)), x=lx+dir*40*u, s=lerp(1.0,.55,u)*Math.min(1,u/.12)*(u>.88?(1-u)/.12:1);if(s<.3){m.el.style.display='none';m.sh.hidden=true;return;}
  m.el.parentNode.style.top=y.toFixed(1)+'px';
  p=K.compose({x,y:-40*Math.abs(Math.sin(u*18)),squash:.2*Math.sin(u*36),lean:-10*dir,eyes:'happy',mouth:'o',scale:s/1.05,envShow:1,tag:''},R.idleBreath(t,i));
  K.bit.pose(m.el,p);m.sh.hidden=true;
 });
 // name card drops on 比特; letter card on 信 and folds back into the satchel in shot 4
 G.setCard(name,t,T.bit2-.05,T.s3+.15,-80);
 {const a=T.xin3-.2,b=T.s4+.7,w=win(t,a,b,.25);letter.hidden=w<=.002;
  if(!letter.hidden){const tuck=eio(c01((t-T.s4-.2)/.5));letter.style.opacity=w.toFixed(3);
   letter.style.transform='translateY('+(500*tuck).toFixed(1)+'px) scale('+((.7+.3*eback(c01((t-a)/.4)))*(1-.8*tuck)).toFixed(3)+') translateX('+(Math.sin(t*9)*8*(1-tuck)).toFixed(1)+'px)';}}
};
})();
