(function(){
'use strict';
const TOTAL=TIMELINE.total, S=n=>TIMELINE.shots[n-1];
const BT=VoiceBeats(TIMELINE), W=(s,p,n)=>BT.at(s,p,n||0);
const K=S01Kit, C=K.C, R=MouseRig;
const $=id=>document.getElementById(id);
const stage=$('stage');
function fit(){const s=Math.min(innerWidth/1080,innerHeight/1920);stage.style.transform='scale('+s+')';stage.style.left=(innerWidth-1080*s)/2+'px';stage.style.top=(innerHeight-1920*s)/2+'px';}
addEventListener('resize',fit);fit();
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),c01=x=>clamp(x,0,1),lerp=(a,b,k)=>a+(b-a)*k;
const eio=x=>{x=c01(x);return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;};
const eo=x=>{x=c01(x);return 1-Math.pow(1-x,3);};
const eback=x=>{x=c01(x);const c=1.7;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2);};
const bump=x=>(x<=0||x>=1?0:Math.sin(Math.PI*x));
const win=(t,a,b,r)=>eio((t-a)/r)*(1-eio((t-b+r)/r));
const BK=o=>{if(o&&o.blink)o.blink=Math.min(o.blink,.55);return o;};
const GY=1280;                       // ground line, same in every scene

/* key times: all from the timeline */
const T={};
for(let i=1;i<=20;i++){T['s'+i]=S(i).start;T['e'+i]=S(i).end;}
Object.assign(T,{
 enter:W(1,'回车'), run:W(1,'跑腿'), bit2:W(2,'比特'), xin3:W(3,'信'), song3:W(3,'送'),
 ent5:W(5,'回车'), web5:W(5,'网页'), meet6:W(6,'伙伴'),
 gate7:W(7,'门卫'), rt7:W(7,'路由器'), tag8:W(8,'门牌'), ip8:W(8,'IP'), owl9:W(9,'猫头鹰'), dns9:W(9,'DNS'),
 tur10:W(10,'乌龟'), tcp10:W(10,'TCP'), rab11:W(11,'兔子'), udp11:W(11,'UDP'), lock12:W(12,'上锁'), tls12:W(12,'TLS'),
 me13:W(13,'我'), pkt13:W(13,'数据包'),
 st15:W(15,'一'), walk15:W(15,'走'),
 a16:W(16,'王国'), b16:W(16,'信'), c16:W(16,'拆'), a17:W(17,'门牌'), b17:W(17,'指路'), c17:W(17,'电话簿'),
 a18:W(18,'打招呼'), b18:W(18,'选快'), c18:W(18,'上锁'), ok19:W(19,'清楚'), what19:W(19,'发生'),
 ready20:W(20,'准备'), ep20:W(20,'第一集')
});

/* DOM helpers */
function div(cls,css,html,host){const d=document.createElement('div');if(cls)d.className=cls;if(css)d.style.cssText=css;if(html)d.innerHTML=html;host.appendChild(d);return d;}
function mount(html,host){const h=div('host',null,html,host);return h.firstChild;}

/* background: soft blobs, clouds, and two rows of mail-road props under the subtitle */
const BLOBS=[[160,260,300,'#fbe0cf',7.3],[930,330,260,'#ffe1bd',8.9],[880,1620,280,'#ffe8c9',6.1],[180,1720,240,'#f6dcc0',9.7]];
const blobEls=[];$('bg').style.backgroundImage=BLOBS.map(b=>'radial-gradient(circle '+b[2]+'px at '+b[0]+'px '+b[1]+'px,'+b[3]+' 0%,'+b[3]+' 45%,rgba(248,236,214,0) 100%)').join(',')+','+getComputedStyle($('bg')).backgroundImage.replace(/^none$/,'linear-gradient(transparent,transparent)');
const CLOUDS=[[120,190,180,11],[640,140,220,13],[380,360,150,9],[820,450,170,12]];
const cloudEls=CLOUDS.map(c=>div('cloud','left:'+c[0]+'px;top:'+c[1]+'px;width:'+c[2]+'px',null,$('bg')));
const P=$('props');
const ENV=(x,y,n,col)=>{for(let k=0;k<n;k++)div('','position:absolute;left:'+(x-58+(k%2)*8)+'px;top:'+(y-k*22)+'px;width:116px;height:74px;border-radius:8px;background:'+col+';border:5px solid #3b2a5e;transform:rotate('+((k%2?3:-4))+'deg);background-image:linear-gradient(32deg,transparent 48%,#3b2a5e 48% 52%,transparent 52%),linear-gradient(-32deg,transparent 48%,#3b2a5e 48% 52%,transparent 52%);background-size:100% 60%;background-repeat:no-repeat',null,P);};
const BOX=(x,y)=>div('','position:absolute;left:'+(x-75)+'px;top:'+(y-110)+'px;width:150px;height:110px;border-radius:10px;background:#d9a86c;border:5px solid #3b2a5e;background-image:linear-gradient(90deg,transparent 44%,#f3e3a8 44% 56%,transparent 56%)',null,P);
const STONE=(x,y,w)=>div('','position:absolute;left:'+(x-w/2)+'px;top:'+(y-w*.32)+'px;width:'+w+'px;height:'+(w*.5)+'px;border-radius:50%;background:#c9b9a3;border:4px solid #3b2a5e',null,P);
ENV(150,1640,3,'#fff6e4');STONE(390,1640,90);BOX(640,1660);ENV(910,1640,2,'#f9e3ea');
STONE(170,1850,70);ENV(430,1820,4,'#fff6e4');BOX(720,1870);STONE(950,1850,100);
div('','position:absolute;left:0;top:'+(GY+130)+'px;width:1080px;height:110px;background:radial-gradient(ellipse 20px 6px at 50% 50%,#e0b57c 98%,transparent 100%) 0 0/160px 70px',null,P);

/* bit extras: the rig has no arm, so its round hand is moved for waves / head scratches; wink squeezes one eye */
function hand(el,x,y){const h=el.querySelector('[data-part="hand"]');if(!h)return;h.setAttribute('transform','translate('+x.toFixed(1)+','+y.toFixed(1)+')');
 let a=el.__arm;if(!a){a=document.createElementNS('http://www.w3.org/2000/svg','path');a.setAttribute('stroke',h.getAttribute('fill'));a.setAttribute('stroke-width','20');a.setAttribute('stroke-linecap','round');a.setAttribute('fill','none');h.parentNode.insertBefore(a,h);el.__arm=a;}
 const on=Math.hypot(x,y)>4;a.setAttribute('opacity',on?1:0);a.style.display=on?'':'none';a.setAttribute('d','M'+(x>0?30:-30)+' -80 Q'+(x*.6).toFixed(1)+' '+(-80+y*.3).toFixed(1)+' '+x.toFixed(1)+' '+(y-78).toFixed(1));}
// wave: w 0..1 weight, ph phase (pass t). Raised hand swings over the right side of the head.
function wave(el,w,ph){if(w<=.001){hand(el,0,0);return;}const s=Math.sin(ph*14);hand(el,(70+18*s)*w,(-150+8*Math.abs(s))*w);}
function scratch(el,w,ph){if(w<=.001){hand(el,0,0);return;}hand(el,(-52+6*Math.sin(ph*22))*w,(-170+5*Math.cos(ph*22))*w);}
function wink(el,on){const g=el.querySelector('[data-eye="open"]');if(!g)return;const c=g.children;
 [c[1],c[3]].forEach(n=>n&&n.setAttribute('transform',on?'translate(0,-6) scale(1,.3) translate(0,6)':''));}

/* name / term cards */
function setCard(el,t,a,b,dropFrom){const w=win(t,a,b,.22);el.hidden=w<=.002;if(el.hidden)return;
 const u=eback(c01((t-a)/.4));el.style.opacity=w.toFixed(3);
 el.style.transform='translateX(-50%) translateY('+((1-u)*(dropFrom||-60)).toFixed(1)+'px) scale('+(.7+.3*u).toFixed(3)+')';}
function sceneOn(el,t,a,b){const w=win(t,a,b,.18);el.style.opacity=w.toFixed(3);el.style.visibility=w<=.002?'hidden':'';return w>.002;}

const G={T,S,W,K,C,R,$,TOTAL,GY,clamp,c01,lerp,eio,eo,eback,bump,win,BK,div,mount,hand,wave,scratch,wink,setCard,sceneOn,blobEls,BLOBS,cloudEls,CLOUDS};
window.__GD=G;
})();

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

(function(){
'use strict';
// scene 2: shots 5-6 kingdom wide + Bit trots off; shots 13-14 back on Bit, crowd lines up for "出发"
const G=window.__GD,{T,K,C,R,$,GY,c01,lerp,eio,eo,eback,bump,win,BK,div,mount}=G;
const sc=$('sc2');
const addr=div('addr','','example.com',sc);
const road=mount(K.road.svg('rd',{width:40}),sc);
const home=mount(K.castle.svg('hm',{kind:'home',scale:1.3}),sc);
const site=mount(K.castle.svg('st',{kind:'site',scale:.95}),sc);
const glow=div('','position:absolute;left:0;top:0;width:1080px;height:1920px;pointer-events:none',null,sc);
const sh=div('shadow','',null,sc);
const bit=mount(K.bit.svg('bt2',{scale:1.5,body:'#c7bfd6'}),sc);
const pk=div('name','left:475px;top:300px',"数据包",sc);
// shot 14: six friends run in from both sides and line up beside Bit
const FURS=['#d6b896','#b4c3d6','#dcbccb','#c3cfa9','#d6c79c','#c9b9a3'];
const pals=FURS.map((c,i)=>({el:mount(K.bit.svg('pl'+i,{scale:.95,body:c}),sc),sh:div('shadow','',null,sc),i}));
const SLOT=[190,295,400,680,785,890];
G.renderTour=function(t){
 const a=G.sceneOn(sc,t,T.s5-.05,T.s7+.05), b=t>=T.s13-.1&&t<T.s15+.1;
 if(!a&&!b){sc.style.visibility='hidden';return;}
 if(b){sc.style.visibility='';sc.style.opacity=G.win(t,T.s13-.1,T.s15+.1,.18).toFixed(3);}
 const wide=t<T.s13;
 addr.hidden=!wide;home.style.display=wide?'':'none';site.style.display=wide?'':'none';
 // shot 5: road grows home -> site on 网页; address bar fills in
 const grow=eio(c01((t-T.ent5)/(T.web5+.4-T.ent5)));
 if(wide){
  K.road.pose(road,{from:[190,GY-10],to:[720,GY-10],bend:-90,progress:grow,state:t>=T.web5?'focus':'normal',dash:t});
  K.castle.pose(home,{x:190,y:GY});K.castle.pose(site,{x:720,y:GY,flagWave:t,gateOpen:0});
  addr.style.opacity=c01((t-T.s5)/.3).toFixed(3);
 }else road.style.display='none';
 // Bit: shot 5 stands centre facing camera; shot 6 trots right along the road and turns back to look at us
 let x=460,y=GY,p;
 if(wide){
  const run=c01((t-T.s6)/(T.e6-T.s6)), step=t>=T.s6;
  x=lerp(460,520,eio(run));
  p=K.compose({x,y:0,envShow:1,tag:'203.0.113.8'},BK(R.blinkAt(t,2)),R.idleBreath(t,2));
  if(step){p.y=-26*Math.abs(Math.sin((t-T.s6)*9));p.squash=.15*Math.sin((t-T.s6)*18);p.lean=6;p.headTurn=t>=T.meet6-.1?-.8:.6;p.mouth='o';}
  if(t>=T.meet6)p.eyes='happy';
 }else{
  // shot 13: Bit points at itself on 我, scratches its head on 数据包; shot 14: "出发" pose with friends
  p=K.compose({x,y:0,envShow:1,tag:'203.0.113.8'},BK(R.blinkAt(t,3)),R.idleBreath(t,3));
  const sc13=G.win(t,T.pkt13-.1,T.e13+.1,.2);
  if(t>=T.pkt13&&t<T.s14){p.headTilt=10;p.mouth='flat';}
  if(t>=T.s14){p.eyes='happy';p.mouth='o';const go=c01((t-T.s14-1.2)/.3);p.y=-50*bump(c01((t-T.s14-1.3)/.6));p.squash=.3*bump(c01((t-T.s14-1.1)/.25));}
 }
 sc.style.transform='';
 bit.parentNode.style.top=y+'px';K.bit.pose(bit,p);
 sh.style.transform='translate('+x.toFixed(1)+'px,'+(y+2)+'px) scale(1.5)';
 // hands: wave in shot 5 ("从按下回车" is said to us), scratch in 13, fist up in 14
 if(wide)G.wave(bit,G.win(t,T.s5+.1,T.ent5+.9,.2),t);
 else if(t<T.s14){const sw=G.win(t,T.pkt13-.05,T.e13+.05,.2), me=G.win(t,T.me13-.05,T.pkt13,.15);
  if(sw>me)G.scratch(bit,sw,t);else G.hand(bit,-10*me,-40*me);}
 else{const up=eio(c01((t-T.s14-1.0)/.3));G.hand(bit,60*up,-170*up);}
 G.setCard(pk,t,T.pkt13-.05,T.e13+.2,-80);
 // friends
 pals.forEach(m=>{
  if(t<T.s14){m.el.style.display='none';m.sh.hidden=true;return;}
  const i=m.i, side=i<3?-1:1, t0=T.s14+i%3*.12, u=eio(c01((t-t0)/.9));
  const px=lerp(SLOT[i]-side*60,SLOT[i],u), hop=u<1?-30*Math.abs(Math.sin((t-t0)*10)):0;
  if(u<=0){m.el.style.display='none';m.sh.hidden=true;return;}
  const pp=K.compose({x:px,y:hop,scale:.95*Math.max(.12,eback(c01((t-t0)/.4)))/.95,envShow:1,tag:'',headTurn:u<1?side*-1:0,eyes:u>=1?'happy':''},R.idleBreath(t,10+i),BK(R.blinkAt(t,10+i)));
  if(t>=T.s14+1.3)pp.y=-40*bump(c01((t-T.s14-1.35-i*.03)/.55));
  m.el.parentNode.style.top=(GY+30)+'px';K.bit.pose(m.el,pp);
  const up=eio(c01((t-T.s14-1.05-i*.03)/.3));G.hand(m.el,50*up,-160*up);
  m.sh.hidden=false;m.sh.style.transform='translate('+px.toFixed(1)+'px,'+(GY+32)+'px)';
 });
 glow.style.background='';
};
})();

(function(){
'use strict';
// scene 3 (shots 7-12): roll call. Each partner gets its own close-up on the right, Bit stays on the left
// facing the camera and introducing it; a term card drops on the keyword.
const G=window.__GD,{T,K,C,R,$,GY,c01,lerp,eio,eo,eback,bump,win,BK,div,mount}=G;
const sc=$('sc3');
const BX=230, CX=650;            // Bit x, partner x
const hosts={};
function host(k){return hosts[k]=hosts[k]||div('host','',null,sc);}
const gate=mount(K.gate.svg('cg',{scale:1.45,sign:false}),host('gate'));
const env=mount(K.envelope.svg('ce',{scale:3.2}),host('env'));
const owl=mount(K.owl.svg('co',{scale:2.2}),host('owl'));
const tur=mount(K.clerk.svg('ct',{kind:'tcp',scale:2.1}),host('tur'));
const rab=mount(K.clerk.svg('cr',{kind:'udp',scale:2.1}),host('rab'));
const lsm=mount(K.locksmith.svg('cl',{scale:2.4}),host('lsm'));
const pSh=div('shadow','',null,sc);
const bSh=div('shadow','',null,sc);
const bit=mount(K.bit.svg('bt3',{scale:1.35,body:'#c7bfd6'}),sc);
function term(k,v){return div('term','','<span class="k">'+k+'</span><span class="v">'+v+'</span>',sc);}
const cards=[term('门卫','路由器'),term('蓝门牌','IP 地址'),term('猫头鹰','DNS'),term('乌龟收发员','TCP'),term('兔子收发员','UDP'),term('锁匠','TLS')];
// each partner's window: [start, end, keyword time]
const SH=[[T.s7,T.e7,T.rt7],[T.s8,T.e8,T.ip8],[T.s9,T.e9,T.dns9],[T.s10,T.e10,T.tcp10],[T.s11,T.e11,T.udp11],[T.s12,T.e12,T.tls12]];
// slide in from the right at the shot start, out to the left at the end (short whip, keeps continuity)
function slide(t,a,b){const i=c01((t-a)/.3), o=c01((t-b+.2)/.2);return {s:Math.max(0,(i<1?K.popIn(i).scale:1)*(1-eio(o))),on:t>=a&&t<b-.01};}
G.renderCast=function(t){
 if(!G.sceneOn(sc,t,T.s7-.05,T.e12+.05))return;
 const els=[gate,env,owl,tur,rab,lsm];
 SH.forEach((w,i)=>{const s=slide(t,w[0],w[1]);const el=els[i];
  if(!s.on){el.style.display='none';return;}
  const x=CX, sc0=s.s<.12?0:s.s, kw=w[2], hit=bump(c01((t-kw+.05)/.4)), id=K.idle(t,30+i);
  if(i===0)K.gate.pose(gate,{x:640,y:GY,scale:sc0,state:t>=kw?'focus':'normal',swing:t>=T.gate7+.3?.5*eio(c01((t-T.gate7-.3)/.5)):0,
   armRaise:G.win(t,T.gate7-.1,T.e7,.25),eyes:t>=kw?'happy':'',blink:Math.min(id.blink,.5),bob:hit,look:-.6});
  if(i===1){const fl=bump(c01((t-T.tag8+.1)/.5));
   K.envelope.pose(env,{x,y:GY-60,rot:-6+6*fl,scale:sc0*(1+.12*fl),tag:'203.0.113.8',letter:'none',envState:t>=T.tag8?'focus':'normal'});
   env.querySelector('[data-part="tag"]').setAttribute('stroke-width',t>=T.tag8?6:3.5);}
  if(i===2)K.owl.pose(owl,K.compose({x,y:GY,scale:sc0},K.owl.lookup(c01((t-T.owl9)/1.4)),{eyes:t>=kw+.2?'happy':'',blink:Math.min(id.blink,.5),breath:id.breath,hop:hit*.6,pageL:'example.com',pageR:'203.0.113.8'}));
  if(i===3)K.clerk.pose(tur,K.compose({x,y:GY,scale:sc0},K.clerk.stamp(c01((t-T.tur10)/1.2)),{breath:id.breath,blink:Math.min(id.blink,.5),deskText:'TCP'}));
  if(i===4)K.clerk.pose(rab,{x,y:GY,scale:sc0,earFlop:Math.sin((t-T.rab11)*8)*G.win(t,T.rab11-.1,T.e11,.2),eyes:t>=kw?'happy':'',blink:Math.min(id.blink,.5),breath:id.breath,look:-.5,deskText:'UDP',letter:false,stampLift:.6*G.win(t,T.rab11,T.e11,.2)});
  if(i===5)K.locksmith.pose(lsm,{x,y:GY,scale:sc0,breath:id.breath,blink:Math.min(id.blink,.5),armL:G.win(t,T.s12+.2,T.e12,.25),armR:G.win(t,T.s12+.2,T.lock12+.2,.2),
   keyTurn:c01((t-T.lock12-.1)/.8),lockState:t>=T.tls12?'ok':'normal',eyes:t>=T.tls12?'happy':''});
  if(i!==1){pSh.style.transform='translate('+x.toFixed(1)+'px,'+(GY+2)+'px) scale(2.2,1.6)';}
  pSh.hidden=i===1||sc0<.05;
 });
 cards.forEach((c,i)=>G.setCard(c,t,SH[i][2]-.08,SH[i][1]-.05,-90));
 // Bit: faces camera, gestures toward the partner on the noun, nods on the keyword; holds up its own envelope in shot 8
 const p=K.compose({x:BX,y:0,envShow:1,tag:'203.0.113.8'},BK(R.blinkAt(t,4)),R.idleBreath(t,4));
 let kw=SH.find(w=>t>=w[0]&&t<w[1]);kw=kw?kw[2]:0;
 const nod=bump(c01((t-kw)/.45));p.headTilt=-6*nod;p.squash=.15*nod;
 if(t>=kw&&kw)p.eyes='happy';
 if(t>=T.s8&&t<T.e8){p.envShow=1+.7*G.win(t,T.s8,T.e8,.3);p.envState=t>=T.tag8?'focus':'normal';}
 if(t>=T.s11&&t<T.e11){p.headTurn=.7;}
 bit.parentNode.style.top=GY+'px';K.bit.pose(bit,p);
 const pt=t>=T.s8&&t<T.e8?0:G.win(t,(SH.find(w=>t>=w[0]&&t<w[1])||[0])[0]+.35,kw+.2,.2);
 G.hand(bit,95*pt,-110*pt);
 bSh.style.transform='translate('+BX+'px,'+(GY+2)+'px) scale(1.4)';
};
})();

(function(){
'use strict';
// scene 4 (shots 15-20): the season route. 8 station boards in two columns (1-4 left, 5-8 right) zig-zag
// down the middle of the frame; a dashed route links them in order. Lights follow the voice.
const G=window.__GD,{T,K,C,R,$,GY,c01,lerp,eio,eo,eback,bump,win,BK,div,mount}=G;
const sc=$('sc4');
const NM=['网中之网','数据包','IP地址','路由','DNS','三次握手','TCP和UDP','HTTPS'];
const corner=div('corner','','第一季 · 八站路线',sc);
const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.id='route';sc.appendChild(svg);
const path=document.createElementNS('http://www.w3.org/2000/svg','path');
path.setAttribute('fill','none');path.setAttribute('stroke','#b9b3c4');path.setAttribute('stroke-width','12');path.setAttribute('stroke-linecap','round');path.setAttribute('stroke-dasharray','2 26');
svg.appendChild(path);
// column x (board left) and row y (board top); station centres for the route
const COL=[80,480], ROW=[300,468,636,804];
const POS=NM.map((_,i)=>({x:COL[i<4?0:1],y:ROW[i%4]}));
const ctr=i=>[POS[i].x+195,POS[i].y+75];
{let d='';for(let i=0;i<8;i++){const [x,y]=ctr(i);d+=(i?' L':'M')+x+' '+y;}path.setAttribute('d',d);}
const st=NM.map((n,i)=>div('st','left:'+POS[i].x+'px;top:'+POS[i].y+'px','<div class="no">'+(i+1)+'</div><div class="nm">'+n+'</div><div class="ep">第 '+(i+1)+' 集</div>',sc));
// small Bit at the bottom: watches the route, then waves goodbye and runs to station 1
const bSh=div('shadow','',null,sc);
const bit=mount(K.bit.svg('bt4',{scale:1.6,body:'#c7bfd6'}),sc);
const site=mount(K.castle.svg('st4',{kind:'site',scale:.6}),sc);
// light-up times: 8 stations spread over 一站站走 (shot 15), then highlight groups 16/17/18, all green at 清楚
const on15=i=>lerp(T.st15,T.walk15+.25,i/7);
const HI=[[0,T.a16],[1,T.c16],[2,T.a17],[3,T.b17],[4,T.c17],[5,T.a18],[6,T.b18],[7,T.c18]];
const groupEnd=i=>i<2?T.e16:i<5?T.e17:T.e18;
G.renderRoute=function(t){
 if(!G.sceneOn(sc,t,T.s15-.1,G.TOTAL+1))return;
 G.setCard(corner,t,T.s15,G.TOTAL+1,-40);
 st.forEach((el,i)=>{
  const ta=on15(i), u=c01((t-ta)/.35);
  if(t<ta-.01){el.style.visibility='hidden';return;}el.style.visibility='';
  const hiT=HI[i][1], hi=t>=hiT-.05&&t<groupEnd(i), ok=t>=T.ok19-.05;
  el.className='st'+(ok?' ok':hi?' hi':' on');
  const pop=bump(c01((t-hiT+.05)/.4))+(ok?bump(c01((t-T.ok19-i*.05)/.4)):0);
  el.style.transform='scale('+((.6+.4*eback(u))*(1+.12*pop)).toFixed(3)+')';
 });
 // route draws through the lit stations
 const lit=st.filter((_,i)=>t>=on15(i)).length;
 path.setAttribute('stroke',t>=T.ok19?C.green:C.ink);path.style.opacity='0';
 {const L=[0];for(let i=1;i<8;i++){const a=ctr(i-1),b=ctr(i);L.push(L[i-1]+Math.hypot(b[0]-a[0],b[1]-a[1]));}
  const k=Math.max(0,lit-1),tot=L[7];path.style.clipPath='';path.setAttribute('stroke-dashoffset','0');
  path.setAttribute('d',(function(){let d='';for(let i=0;i<Math.max(1,lit);i++){const [x,y]=ctr(i);d+=(i?' L':'M')+x+' '+y;}return d;})());}
 // big castle opens at 发生了什么 (shot 19 end of route)
 K.castle.pose(site,{x:820,y:GY,flagWave:t,gateOpen:t>=T.what19?1:0,scale:t>=T.s19?1:0.0001});
 // Bit: faces us; in 19 cheers on 清楚; in 20 waves on 准备, turns and runs left toward station 1 on 第一集
 let x=540,y=GY;
 const p=K.compose({x:0,y:0,envShow:1,tag:'203.0.113.8'},BK(R.blinkAt(t,6)),R.idleBreath(t,6));
 if(t<T.s19){p.headTurn=-.3;p.headTilt=4*Math.sin(t*2);}
 if(t>=T.ok19&&t<T.s20){Object.assign(p,K.compose(p,R.cheer(c01((t-T.ok19)/1.1),2)));}
 const run=c01((t-T.ep20)/.9);
 if(t>=T.ep20){x=lerp(540,300,eio(run));p.scale=Math.max(0,1-eio(c01((run-.4)/.6)));p.headTurn=-1;p.lean=-8;p.y=-24*Math.abs(Math.sin((t-T.ep20)*10));p.eyes='happy';p.tag='';}
 bit.parentNode.style.top=y+'px';p.x=x;K.bit.pose(bit,p);
 G.wave(bit,G.win(t,T.ready20-.1,T.ep20+.1,.2),t);
 if(p.scale!==undefined&&p.scale<.12)bit.style.display='none';bSh.hidden=x<-100||(p.scale!==undefined&&p.scale<.12);bSh.style.transform='translate('+x.toFixed(1)+'px,'+(y+2)+'px) scale(1.6)';
};
G.sfx=()=>({click:[T.enter,...NM.map((_,i)=>on15(i))],ding:[T.ok19]});
})();

(function(){
'use strict';
const G=window.__GD,{T,TOTAL,clamp,c01,$}=G;
function render(t){
 t=clamp(t,0,TOTAL);
 G.blobEls.forEach((el,i)=>{const b=G.BLOBS[i];el.style.transform='translate('+(Math.sin(t/b[4]*2)*24).toFixed(1)+'px,'+(Math.cos(t/b[4]*1.6)*18).toFixed(1)+'px)';});
 G.cloudEls.forEach((el,i)=>{el.style.transform='translateX('+(Math.sin(t/G.CLOUDS[i][3]*2+i)*30).toFixed(1)+'px)';});
 ['renderHook','renderTour','renderCast','renderRoute'].forEach(k=>G[k]&&G[k](t));
 // subtitles: one card per line, only from subs
 let line='',sw=0;for(const s of TIMELINE.shots)for(const q of (s.subs||[]))if(t>=q.t0&&t<q.t1){line=q.text;sw=Math.min(c01((t-q.t0)/.08),c01((q.t1-t)/.08));}
 const sub=$('sub');sub.textContent=line;sub.hidden=!line;sub.style.opacity='1';
 $('bar').style.width=(t/TOTAL*1080).toFixed(1)+'px';
}
G.render=render;
window.__sfx=()=>(G.sfx?G.sfx():{click:[T.enter],ding:[T.ok19]});
window.__state=t=>({order:[]});
let stopped=false,t0=null;
function loop(now){if(stopped)return;if(t0===null)t0=now;const tt=(now-t0)/1000;render(tt);if(tt<TOTAL)requestAnimationFrame(loop);}
window.seek=function(x){stopped=true;render(Number(x)||0);};
render(0);requestAnimationFrame(loop);
})();
