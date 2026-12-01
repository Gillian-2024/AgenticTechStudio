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
