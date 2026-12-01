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
