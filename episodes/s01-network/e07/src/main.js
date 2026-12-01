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
const vis=(el,on)=>{el.hidden=!on;};

/* ---------------- layout (screen px at camera scale 1) ---------------- */
// lane A = TCP (turtles) on the grass edge, lane B = UDP (rabbits) on the floor edge
const GA=820, GB=1270;
const HOME_X=170, SITE_X=790, FROM=300, TO=640, PIT_X=420, GATE_X=560;
const MS=.58;                    // mouse scale
const HOME_IP='192.168.1.23', SITE_IP='203.0.113.8';

/* ---------------- key times (all from the timeline) ---------------- */
const T={
 s1:S(1).start, gap:W(1,'丢掉'), s2:S(2).start, s3:S(3).start, stamp3:W(3,'包'), pit:W(3,'随机'), fallA:W(3,'掉'), fallB:W(3,'掉',1),
 s4:S(4).start, s5:S(5).start, shrug:W(5,'掉'), s6:S(6).start, tstamp:W(6,'乌龟'), tuck:W(6,'交给'), gate6:W(6,'照着'), tag6:W(6,'门牌'), go6:W(6,'指路'),
 s7:S(7).start, tcp:W(7,'TCP'), s8:S(8).start, open8:W(8,'送到'), reply8:W(8,'回信'),
 s9:S(9).start, lost9:W(9,'了'), want5:W(9,'一个'), re6:W(9,'就'), re5:W(9,'补寄'), order9:W(9,'按顺'),
 s10:S(10).start, s11:S(11).start, udp:W(11,'UDP'), s12:S(12).start, rstamp:W(12,'不'), ruse:W(12,'回信'), rlost:W(12,'丢'),
 s13:S(13).start, s14:S(14).start, hs:W(14,'握手'), rt:W(14,'补发'), s15:S(15).start, s16:S(16).start, wait16:W(16,'补'), hg16:W(16,'等'),
 s17:S(17).start, s18:S(18).start, full:W(18,'完整'), gT:W(18,'乌龟'), live:W(18,'及时'), gR:W(18,'兔子'),
 s19:S(19).start, letter19:W(19,'信'), see19:W(19,'看')
};
const RUN=1.25;                  // home -> site at walking speed (same for both lanes)
const atPit=(t0)=>t0+RUN*(PIT_X-FROM)/(TO-FROM);
const sendFor=(tf)=>tf-RUN*(PIT_X-FROM)/(TO-FROM);   // dispatch so the mouse reaches the pit at tf

/* ---------------- DOM helpers ---------------- */
function div(cls,css,html,host){const d=document.createElement('div');if(cls)d.className=cls;if(css)d.style.cssText=css;if(html)d.innerHTML=html;host.appendChild(d);return d;}
function mount(html,host){const h=div('host',null,html,host);return h.firstChild;}
function hostAt(y,host){return div('host','top:'+y+'px',null,host);}

/* ---------------- background ---------------- */
const BLOBS=[[160,260,300,'#fbe0cf',7.3],[930,330,260,'#ffe1bd',8.9],[880,1600,280,'#ffe8c9',6.1],[180,1700,240,'#f6dcc0',9.7]];
const blobEls=BLOBS.map(b=>div('blob','left:'+(b[0]-b[2])+'px;top:'+(b[1]-b[2])+'px;width:'+2*b[2]+'px;height:'+2*b[2]+'px;background:radial-gradient(circle,'+b[3]+' 0%,'+b[3]+' 45%,rgba(248,236,214,0) 70%)',null,$('bg')));
const CLOUDS=[[120,170,180,11],[640,120,220,13],[380,330,150,9],[820,420,170,12]];
const cloudEls=CLOUDS.map(c=>div('cloud','left:'+c[0]+'px;top:'+c[1]+'px;width:'+c[2]+'px',null,$('bg')));
// floor props below lane B (kept under y 1330 so the subtitle band 1350-1440 stays clear; more below it)
const PROPS=[[140,1560,'#c3cfa9'],[420,1640,'#f5b3c3'],[700,1580,'#c7bfd6'],[950,1680,'#d6c79c'],[260,1800,'#d6b896'],[820,1830,'#c3cfa9']];
const G0={};
// two rows of mail-room props under the subtitle: envelope stacks, stamp blocks and parcels
const ENV=(x,y,n,col)=>{for(let k=0;k<n;k++)div('', 'position:absolute;left:'+(x-58+(k%2)*8)+'px;top:'+(y-k*22)+'px;width:116px;height:74px;border-radius:8px;background:'+col+';border:5px solid #3b2a5e;transform:rotate('+((k%2?3:-4))+'deg);background-image:linear-gradient(32deg,transparent 48%,#3b2a5e 48% 52%,transparent 52%),linear-gradient(-32deg,transparent 48%,#3b2a5e 48% 52%,transparent 52%);background-size:100% 60%;background-repeat:no-repeat',null,stage);};
const STAMP=(x,y,col,txt)=>div('', 'position:absolute;left:'+(x-50)+'px;top:'+(y-60)+'px;width:100px;height:60px;border-radius:10px;background:'+col+';border:5px solid #3b2a5e;color:#3b2a5e;font:900 30px/50px sans-serif;text-align:center',txt,stage);
const BOX=(x,y)=>div('', 'position:absolute;left:'+(x-75)+'px;top:'+(y-110)+'px;width:150px;height:110px;border-radius:10px;background:#d9a86c;border:5px solid #3b2a5e;background-image:linear-gradient(90deg,transparent 44%,#f3e3a8 44% 56%,transparent 56%)',null,stage);
G0.props=()=>{ENV(150,1610,3,'#fff6e4');STAMP(390,1620,'#c3cfa9','');BOX(640,1640);ENV(900,1620,2,'#f9e3ea');
 STAMP(170,1830,'#f5b3c3','');ENV(430,1840,4,'#fff6e4');STAMP(700,1830,'#c7bfd6','');BOX(930,1860);};
G0.props();
const pebbles=div('', 'position:absolute;left:0;top:'+(GB+120)+'px;width:1080px;height:110px;background:radial-gradient(ellipse 20px 6px at 50% 50%,#e0b57c 98%,transparent 100%) 0 0/160px 70px',null,stage);
stage.insertBefore(pebbles,$('lane1'));
const grass=div('', 'position:absolute;left:0;top:'+(GA+60)+'px;width:1080px;height:380px;background:radial-gradient(ellipse 16px 5px at 50% 50%,#cfdcaf 98%,transparent 100%) 0 0/140px 60px',null,stage);
stage.insertBefore(grass,$('lane1'));

const G={T,S,W,K,C,R,$,TOTAL,clamp,c01,lerp,eio,eo,eback,bump,win,BK,vis,div,mount,hostAt,GA,GB,HOME_X,SITE_X,FROM,TO,PIT_X,GATE_X,MS,HOME_IP,SITE_IP,RUN,atPit,sendFor,blobEls,BLOBS,cloudEls,CLOUDS};
window.__E07=G;
})();

(function(){
'use strict';
const G=window.__E07, {T,S,K,C,$,div,mount,hostAt,GA,GB}=G;
// castles + clerks: one row per lane. home on the left, site on the right; clerks sit at a desk in front of each castle
const HX=185, SX=790;
G.TO=690;
const FROM=310, TO=690, PIT_X=420, GATE_X=560;
Object.assign(G,{HX,SX,FROM,TO,PIT_X,GATE_X});
const L=[{g:GA,host:$('lane1'),kind:'tcp'},{g:GB,host:$('lane2'),kind:'udp'}];
L.forEach((l,i)=>{
 const h=l.host;
 l.road=div('road','left:'+(FROM-40)+'px;top:'+(l.g-4)+'px;width:'+(TO-FROM+80)+'px',null,h);
 l.home=mount(K.castle.svg('home'+i,{kind:'home',scale:1.2}),hostAt(0,h));
 l.home.querySelector('[data-part="plate"]').style.display='none';
 l.sign=div('tag','left:'+(HX-62)+'px;top:'+(l.g-380)+'px;font-size:34px;line-height:42px','你家',h);
 l.site=mount(K.castle.svg('site'+i,{kind:'site',scale:.7}),hostAt(0,h));
 l.siteSign=div('tag','left:'+(SX-150)+'px;top:'+(l.g-380)+'px;font-size:34px;line-height:42px','网站',h);
 l.pit=div('pit','left:'+PIT_X+'px;top:'+(l.g+4)+'px',null,h);
 if(i===0)l.gate=mount(K.gate.svg('gate',{scale:.62,sign:false}),hostAt(0,h));
 l.mice=hostAt(0,h);
 l.lip=div('lip','left:'+PIT_X+'px;top:'+(l.g+4)+'px',null,h);
 l.clerkH=mount(K.clerk.svg('ch'+i,{kind:l.kind,scale:i?.84:.8}),hostAt(0,h));
 l.clerkS=mount(K.clerk.svg('cs'+i,{kind:l.kind,scale:.8}),hostAt(0,h));
});
G.L=L;

/* ---------------- trips: one mouse element per trip ---------------- */
// {lane, t0, d, dir(1 home->site, -1 back), fall(time at pit or null), txt(letter text), keep(stays at the end), back(lane offset)}
const RUN=1.4, LEAD=RUN*(PIT_X-FROM)/(TO-FROM);
const send=(lane,t0,o)=>Object.assign({lane,t0,d:RUN,dir:1,fall:null,txt:'',keep:false},o||{});
const lost=(lane,tf,o)=>send(lane,tf-LEAD,Object.assign({fall:tf},o||{}));
const TR=[
 // shot 3: both stations keep sending; one mouse in each lane drops into a pit
 send(0,T.stamp3+.15),lost(0,T.fallA),send(0,T.fallA+.25),send(0,T.fallA+.95),
 send(1,T.stamp3+.3),send(1,T.stamp3+1.05),lost(1,T.fallB),
 // shot 5: rabbit stamps the next one and sends it on
 send(1,T.shrug-.5,{lookBack:T.shrug-.05}),send(1,T.shrug+.45),
 // shot 6-9: the TCP story
 send(0,T.go6,{txt:'#3',bit:true,keep:true,keepTo:T.s9+.5}),
 send(0,T.s8+.25,{txt:'#4',keep:true,keepTo:T.order9}),
 lost(0,T.s8+1.0,{txt:'#5'}),
 send(0,T.reply8+.05,{dir:-1,d:.9,txt:'要 4',back:-26}),
 send(0,T.s9+.02,{dir:-1,d:.7,txt:'要 5',back:-26}),
 send(0,T.lost9,{d:1.0,txt:'#6',keep:true,keepTo:T.order9+.5,stop:G.TO-60}),
 send(0,T.s9+.8,{d:1.0,txt:'#5',keep:true,keepTo:T.order9+.5,stop:G.TO-120}),
 // shot 12: rabbit sends two, one is lost, nobody looks back
 send(1,T.rstamp+.2),lost(1,T.rlost),send(1,T.rlost+.25),
 // shot 13: one mouse per lane, side by side, same speed
 send(0,T.s13+.2,{d:2.6,keep:true,keepTo:T.s15,pair:true}),send(1,T.s13+.2,{d:2.6,keep:true,keepTo:T.s15,pair:true}),
 // shot 19: the bit walks up to the gate
 send(0,T.s19+.05,{d:1.0,stop:GATE_X+70,bit:true,keep:true,keepTo:G.TOTAL+1,txt:'#7'})
];
const FURS=['#d6b896','#b4c3d6','#dcbccb','#c3cfa9','#d6c79c'];
TR.forEach((tr,i)=>{
 const l=L[tr.lane];
 tr.sh=div('shadow',null,null,l.mice);
 tr.el=mount(K.bit.svg('m'+i,{scale:G.MS,body:tr.bit?'#c7bfd6':FURS[i%5]}),hostAt(l.g+(tr.back||0),l.mice));
 tr.sh.style.top=(l.g+(tr.back||0))+'px';
 tr.end=tr.stop!=null?tr.stop:(tr.dir>0?TO:FROM);
});
// the bit waits at home with an open envelope in shot 6 (before it leaves)
G.TR=TR;G.LEAD=LEAD;

/* ---------------- fixed text labels (never move) ---------------- */
function tag(txt,x,y,host){const d=div('tag','left:'+x+'px;top:'+y+'px',txt,host||$('hudW'));d.hidden=true;return d;}
G.tagTCP=tag('TCP',470,300,$('hud'));
G.tagUDP=tag('UDP',470,300,$('hud'));
G.tagStable=tag('稳',148,GA-112);G.tagStable.style.cssText+=';font-size:32px;line-height:38px';
G.tagNoWait=tag('不等',126,GB-112);G.tagNoWait.style.cssText+=';font-size:32px;line-height:38px';
// letter peek shown in shot 19 (fixed above the gate)
G.peek=div('note','left:330px;top:'+(GA-330)+'px;color:#3b2a5e;font-size:44px;line-height:56px;z-index:5','信里的字 <b style="color:#d9483a">今晚八点见</b>',$('hudW'));G.peek.hidden=true;
// site-side sorted pile (shot 9): small number slots above the site clerk
G.slots=[0,1,2].map(i=>{const d=div('slot','left:'+(520+i*125)+'px;top:420px','',$('hud'));d.hidden=true;return d;});
})();
window.__E07.reply=(function(){const G=window.__E07;const d=G.div('note','left:300px;top:560px','',G.$('hud'));d.hidden=true;return d;})();

(function(){
'use strict';
const G=window.__E07, {T,K,C,R,c01,lerp,eio,eo,bump,BK}=G;
function hop(u,n){if(u==null||u<=0||u>=1)return null;const k=u*n*Math.PI;return {y:-Math.abs(Math.sin(k))*14,squash:-.08*Math.abs(Math.sin(k)),tailPhase:22*Math.sin(k)};}
G.hop=hop;
// pose of one trip at time t; returns null when not on screen
function tripPose(tr,t,i){
 const {FROM,TO,PIT_X}=G;
 const pre=tr.bit?.9:.15;                          // fade in at the castle door
 if(t<tr.t0-pre)return null;
 const x0=tr.dir>0?FROM:TO, x1=tr.end;
 const dist=Math.abs(x1-x0), full=Math.abs(TO-FROM), d=tr.d*dist/full;
 let u=c01((t-tr.t0)/d), x=lerp(x0,x1,u), op=c01((t-tr.t0+pre)/pre);
 const ex=[R.idleBreath(t,i),BK(R.blinkAt(t,i))];
 let state='normal',y=0,sc=1;
 if(tr.fall!=null&&t>=tr.fall){                    // drops into the pit, turns red, then fades to gray
  x=PIT_X;const k=c01((t-tr.fall)/.35);y=26*eio(k);sc=1-.35*eio(k);
  const g=c01((t-tr.fall-.9)/1.2);state=g>.5?'gray':'bad';
  ex.push({eyes:'wide',mouth:'o'});
  op*=1-c01((t-tr.fall-2.4)/.6);
 }else if(u>0&&u<1){const lb=tr.lookBack!=null?bump(c01((t-tr.lookBack)/.8)):0;ex.push(hop(u,Math.max(3,Math.round(6*dist/full))),{headTurn:.8*tr.dir*(1-2*lb)});}
 else if(u>=1){ // arrived: walk into the castle unless it stays
  if(!tr.keep)op*=1-c01((t-tr.t0-d)/.25);
  else if(t>tr.keepTo)op*=1-c01((t-tr.keepTo)/.3);
 }
 if(op<.02)return null;
 const letter=tr.dir<0?'tcp':(tr.lane===0?'tcp':'udp');
 return {p:K.compose({x,y,envShow:1,tag:(tr.bit&&!(u>0&&u<1))?G.SITE_IP:'',letter,letterText:'',opacity:op,envState:state},...ex),sc,state,x};
}
G.tripPose=tripPose;
function applyTrip(tr,P){
 if(!P){tr.el.style.display='none';tr.sh.style.opacity=0;return;}
 const p=Object.assign({},P.p);
 if(P.sc!==1)p.scale=(p.scale||1)*P.sc;
 K.bit.pose(tr.el,p);
 tr.el.style.filter=P.state==='bad'?'sepia(1) saturate(4) hue-rotate(-40deg)':P.state==='gray'?'grayscale(1) opacity(.8)':'';
 const s=R.shadow(p);tr.sh.style.left=s.x+'px';tr.sh.style.transform='scale('+(s.scaleX*.45).toFixed(3)+','+(s.scaleY*.45).toFixed(3)+')';tr.sh.style.opacity=(s.opacity*(p.opacity==null?1:p.opacity)*(P.state==='normal'?1:0)).toFixed(3);
}
G.applyTrip=applyTrip;
// green flash on all live mice in shot 10
G.greenOn=t=>t>=T.s10+.2&&t<T.s11-.1;

/* ---------------- clerks ---------------- */
const stampAt=(t,list)=>{for(const s of list){const u=K.local(t,s-.25,.8);if(u!=null)return K.clerk.stamp(u);}return null;};
G.clerkPoses=function(t){
 const {L}=G;
 // stamps happen ~0.3s before each send from that side
 const homeA=G.TR.filter(r=>r.lane===0&&r.dir>0).map(r=>r.t0-.1), homeB=G.TR.filter(r=>r.lane===1&&r.dir>0).map(r=>r.t0-.1);
 const siteA=G.TR.filter(r=>r.lane===0&&r.dir<0).map(r=>r.t0-.1);
 const look=(a,b)=>t>=a&&t<b;
 // home turtle
 const hT=[BK(K.idle(t,20))],sT=[BK(K.idle(t,21))],hR=[BK(K.idle(t,22))],sR=[BK(K.idle(t,23))];
 hT.push(stampAt(t,homeA));hR.push(stampAt(t,homeB));sT.push(stampAt(t,siteA));
 if(look(T.s4,T.s5+.2)){hT.push({look:1,headTilt:8,eyes:'wide'});hR.push({look:1,headTilt:8,eyes:'wide'});}
 let shY=0;if(look(T.shrug-.1,T.shrug+.9)){const u=(t-T.shrug+.1)/1.0,b=bump(u);shY=-16*b;hR.push({headTilt:-16*b,earFlop:b,look:-.8*b,eyes:'happy',mouth:'smile'});}
 const hi=(a,b)=>t>=a&&t<b?'focus':'';
 const tcpHi=hi(T.tcp-.05,T.s8)||hi(T.s6+.05,T.tstamp+.5), udpHi=hi(T.udp-.05,T.s12);
 if(look(T.s10,T.s11)){const u=(t-T.s10)/1.4;hT.push({headTilt:12*bump(c01(u*2)),eyes:'happy'});sT.push({headTilt:12*bump(c01(u*2-.5)),eyes:'happy'});}
 // site turtle counts (shot 8) and orders (shot 9)
 if(look(T.open8,T.reply8))sT.push({headTilt:6*Math.sin(t*8),look:.5*Math.sin(t*3)});
 if(look(T.s12,T.s13))sR.push({eyes:'happy'});
 return {
  hT:K.compose({x:G.HX,y:L[0].g,state:tcpHi,letterText:''},...hT),
  sT:K.compose({x:G.SX,y:L[0].g,state:'',letterText:''},...sT),
  hR:K.compose({x:G.HX,y:L[1].g+shY,state:udpHi},...hR),
  sR:K.compose({x:G.SX,y:L[1].g,letter:t>=T.s12},...sR)
 };
};
})();

(function(){
'use strict';
const G=window.__E07, {T,S,C,$,div,c01,lerp,eio,eo,bump,win}=G;
// phone call screen: shots 1-2 (hook) and 15 (why voice uses UDP)
const NB=28, BW=500/NB;
const bars=[];for(let i=0;i<NB;i++){const b=div('wb','left:'+(i*BW+4)+'px;width:'+(BW-6)+'px',null,$('waves'));bars.push(b);}
const gapBox=$('gapBox');
const GAP0=12, GAP1=16;            // missing slice of the waveform
function amp(k,t){return .25+.75*Math.abs(Math.sin(k*.9+t*5.3)*Math.cos(k*.37-t*2.1));}
G.renderPhone=function(t){
 const sc=$('phoneScene');
 // visible in 1-2 and 15; cross-fades with the castle world
 const w=Math.max(win(t,-1,T.s3+.25,.35),win(t,T.s15-.25,T.s16+.25,.35));
 sc.hidden=w<=.001;if(sc.hidden)return;sc.style.opacity=w.toFixed(3);
 // waveform scrolls left continuously
 const speed=6, off=t*speed;
 const gapOn=t>=T.gap-.05&&t<T.s3;            // hook: a slice is missing
 const ph=$('phone');
 // shot 2: push in on the gap (scale about the gap centre)
 const z=1+.22*eio((t-T.s2+.05)/.6)*(t<T.s3?1:0);
 ph.style.transform='scale('+(1.15*z).toFixed(3)+')';
 ph.style.transformOrigin=(40+(GAP0+GAP1)/2*BW)+'px 570px';
 bars.forEach((b,i)=>{const k=i+Math.floor(off), fr=off-Math.floor(off);
  const h=200*amp(k,0);
  const missing=gapOn&&i>=GAP0&&i<GAP1;
  b.style.left=((i-fr)*BW+4).toFixed(1)+'px';
  b.style.height=(missing?0:h).toFixed(1)+'px';b.style.top=((200-h)/2).toFixed(1)+'px';
  b.style.display=missing||i-fr<0?'none':'';
  b.style.background=t>=T.s15?C.blue:C.ink;});
 vis(gapBox,gapOn);
 if(gapOn){const r=win(t,T.s2,T.s3,.2);gapBox.style.left=(40+GAP0*BW)+'px';gapBox.style.top='470px';gapBox.style.width=((GAP1-GAP0)*BW)+'px';gapBox.style.height='200px';
  gapBox.style.background='rgba(217,72,58,'+(.08+.18*r).toFixed(3)+')';gapBox.style.borderColor=r>.3?C.red:'#e8a39b';}
 ph.querySelector('.st').textContent=t>=T.s15?'通话中':'通话中';
};
function vis(el,on){el.hidden=!on;}
})();

(function(){
'use strict';
const G=window.__E07, {T,S,C,$,div,c01,lerp,eio,eo,eback,bump,win}=G;
const hud=$('hudW');
// timer boards (shots 13-14): one per lane, fixed above the castles' road, same width
function board(y){const b=div('board','left:240px;top:'+y+'px;width:520px',null,hud);
 b.innerHTML='<div class="seg road2" style="width:200px">路上</div><div class="seg wait hs" style="left:216px;width:140px">握手</div><div class="seg wait rt" style="left:364px;width:140px">补发</div>'+
  '<div class="seg empty e1" style="left:216px;width:140px"></div><div class="seg empty e2" style="left:364px;width:140px"></div>';
 b.hidden=true;return b;}
const bA=board(G.GA-400), bB=board(G.GB-400);
function hg(){return '<svg width="30" height="40" viewBox="0 0 30 40" style="vertical-align:-8px;margin-right:6px"><path d="M4 3 h22 M4 37 h22 M7 3 q0 12 8 17 q-8 5 -8 17 M23 3 q0 12 -8 17 q8 5 8 17" fill="none" stroke="#b57a00" stroke-width="4" stroke-linecap="round"/></svg>';}
bA.querySelector('.hs').innerHTML=hg()+'握手';bA.querySelector('.rt').innerHTML=hg()+'补发';
G.renderBoards=function(t){
 const w=win(t,T.s13+.15,T.s15+.1,.3);
 [bA,bB].forEach((b,i)=>{b.hidden=w<=.001;if(b.hidden)return;b.style.opacity=w.toFixed(3);
  const road=c01((t-T.s13-.2)/2.6);b.querySelector('.road2').style.transform='scaleX('+Math.max(.04,road).toFixed(3)+')';
  const show=(sel,on,tt)=>{const e=b.querySelector(sel);if(!e)return;const u=on?c01((t-tt)/.35):0;e.style.display=u<=0?'none':'';e.style.transform='scaleX('+eback(u).toFixed(3)+')';};
  if(i===0){show('.hs',true,T.hs-.05);show('.rt',true,T.rt-.05);b.querySelector('.e1').style.display='none';b.querySelector('.e2').style.display='none';}
  else{b.querySelector('.hs').style.display='none';b.querySelector('.rt').style.display='none';
   const e=c01((t-T.hs+.05)/.35);['.e1','.e2'].forEach(s=>{const n=b.querySelector(s);n.style.display=e<=0?'none':'';n.style.opacity=e.toFixed(3);});}
 });
};

/* ---------------- shot 16: voice chunks. TCP waits for #5 (queue piles up), UDP keeps flowing ---------------- */
const QN=6;
function chunk(host){const d=div('', 'position:absolute;left:0;top:0;width:44px;height:44px;margin:-44px 0 0 -22px;border-radius:12px;background:#dbe8fb;border:4px solid #3d7bd9',
 '<i style="position:absolute;left:8px;top:10px;width:5px;height:18px;background:#3d7bd9;border-radius:3px"></i><i style="position:absolute;left:18px;top:4px;width:5px;height:30px;background:#3d7bd9;border-radius:3px"></i><i style="position:absolute;left:28px;top:12px;width:5px;height:14px;background:#3d7bd9;border-radius:3px"></i>',host);d.hidden=true;return d;}
const qA=[],qB=[];for(let i=0;i<QN;i++){qA.push(chunk(G.L[0].host));qB.push(chunk(G.L[1].host));}
const hgEl=div('', 'position:absolute;left:0;top:0;width:96px;height:128px;margin:-64px 0 0 -48px',
 '<svg width="96" height="128" viewBox="0 0 30 40"><path d="M4 3 h22 M4 37 h22 M7 3 q0 12 8 17 q-8 5 -8 17 M23 3 q0 12 -8 17 q8 5 8 17" fill="#fff1c7" stroke="#b57a00" stroke-width="3" stroke-linecap="round"/></svg>',G.L[0].host);hgEl.hidden=true;
G.renderQueue=function(t){
 const on=t>=T.s16+.05&&t<T.s17+.2, op=win(t,T.s16+.05,T.s17+.2,.3);
 const gA=G.GA, gB=G.GB, {FROM,TO}=G;
 // UDP: chunks keep moving across the road at the same pace
 qB.forEach((c,i)=>{c.hidden=!on;if(!on)return;const u=((t-T.s16)*.55+i/QN)%1;c.style.left=lerp(FROM,TO,u).toFixed(1)+'px';c.style.top=(gB-40)+'px';c.style.opacity=(op*Math.min(1,u*8,(1-u)*8)).toFixed(3);});
 // TCP: from the wait beat on, chunks stop at the site clerk's window and queue up behind the gap
 const stopT=T.hg16-.4;
 qA.forEach((c,i)=>{c.hidden=!on;if(!on)return;
  const u0=((t-T.s16)*.55+i/QN)%1, x=lerp(FROM,TO,u0);
  let X=x;if(t>=stopT){const slot=TO-90-i*58;X=Math.min(lerp(FROM,TO,((stopT-T.s16)*.55+i/QN)%1)+(t-stopT)*300,slot);}
  c.style.left=X.toFixed(1)+'px';c.style.top=(gA-40)+'px';c.style.opacity=(op*(t>=stopT?1:Math.min(1,u0*8,(1-u0)*8))).toFixed(3);});
 hgEl.hidden=!(t>=T.hg16-.1&&on);
 if(!hgEl.hidden){const u=c01((t-T.hg16+.1)/.6);hgEl.style.left=(TO-10)+'px';hgEl.style.top=(gA-190)+'px';hgEl.style.opacity=op.toFixed(3);
  hgEl.style.transform='scale('+(.5+.5*eback(u)).toFixed(3)+') rotate('+(t<T.hg16+.5?0:180*(Math.floor((t-T.hg16-.5)/1.1)+eio(c01(((t-T.hg16-.5)%1.1)/.5)))).toFixed(1)+'deg)';}
};

/* ---------------- shot 18: download card to the turtle, waveform to the rabbit ---------------- */
const dl=div('ccard','left:0;top:0','<div class="pb"><b></b></div>',hud);dl.hidden=true;
const vw=div('ccard','left:0;top:0','',hud);vw.hidden=true;
for(let i=0;i<9;i++)div('wb','left:'+(30+i*20)+'px;background:#3d7bd9',null,vw);
G.renderRecap=function(t){
 const w=win(t,T.s18,T.s19+.3,.3);
 [dl,vw].forEach(e=>e.hidden=w<=.001);if(w<=.001)return;
 const a=eo(c01((t-T.full+.1)/.6)), b=eo(c01((t-T.live+.1)/.6));
 dl.style.left=lerp(540,G.HX+220,a).toFixed(1)+'px';dl.style.top=lerp(G.GA-520,G.GA-380,a).toFixed(1)+'px';dl.style.opacity=(w*c01(a*3)).toFixed(3);
 {const pw=192*c01((t-T.full)/2.4),pb=dl.querySelector('b');pb.style.width=pw.toFixed(1)+'px';pb.style.display=pw<2?'none':'';}
 vw.style.left=lerp(540,G.HX+220,b).toFixed(1)+'px';vw.style.top=lerp(G.GB-520,G.GB-380,b).toFixed(1)+'px';vw.style.opacity=(w*c01(b*3)).toFixed(3);
 [...vw.children].forEach((c,i)=>{const h=18+50*Math.abs(Math.sin(i*1.3+t*6));c.style.height=h.toFixed(1)+'px';c.style.top=((84-h)/2).toFixed(1)+'px';});
};
})();

(function(){
'use strict';
const G=window.__E07, {T,S,K,C,R,$,TOTAL,clamp,c01,lerp,eio,eo,eback,bump,win,L,TR,BK}=G;
// fixed camera: ground lines never move on screen; focus is done by dimming the other lane
// focus camera: shots 6-10 push in on the TCP lane, 11-12 on the UDP lane; the focused ground lands on y 1270
// wide: whole world x1.15 anchored on the lower ground (y 1270 never moves); focus: x1.7, the lane's ground lands on 1270,
// camera pans home side -> site side; every input is continuous in t so the pan never jumps
const KW=1.15, KZ=1.9;
function focus(t){return {a:win(t,T.s6-.1,T.s11,.45), b:win(t,T.s11,T.s13,.45)};}
function cxA(t){return 340+320*eio((t-T.open8+.9)/.8)-160*eio((t-T.reply8+.3)/.7);}
function cxB(t){return 340+160*eio((t-T.s12+.2)/.7);}
function camFor(t,g,w){const k=lerp(KW,KZ,w), cx=g===G.GA?cxA(t):cxB(t);
 const ax=lerp(490,cx,w), ay=lerp(G.GB,g,w), X=540-ax*k, Y=1270-ay*k;
 return 'translate('+X.toFixed(2)+'px,'+Y.toFixed(2)+'px) scale('+k.toFixed(4)+')';}
function laneDim(t,i){const f=focus(t);return 1-(i===1?f.a:f.b);}
function setTag(el,t,a,b,sc){const w=win(t,a,b,.25);el.hidden=w<=.001;if(el.hidden)return;el.style.opacity=w.toFixed(3);el.style.transform='scale('+(.6+.4*eback(c01((t-a)/.35))).toFixed(3)+')';}
const stage=$('stage');
G.L.forEach(l=>{l.sign.__s=l.sign;l.siteSign.__s=l.siteSign;});
G.sceneTexts=[...G.L.flatMap(l=>[l.sign,l.siteSign,...l.host.querySelectorAll('text')])];
function render(t){
 t=clamp(t,0,TOTAL);
 G.blobEls.forEach((el,i)=>{const b=G.BLOBS[i];el.style.transform='translate('+(Math.sin(t/b[4]*2)*24).toFixed(1)+'px,'+(Math.cos(t/b[4]*1.6)*18).toFixed(1)+'px)';});
 G.cloudEls.forEach((el,i)=>{el.style.transform='translateX('+(Math.sin(t/G.CLOUDS[i][3]*2+i)*30).toFixed(1)+'px)';});
 G.renderPhone(t);
 {const ph=$('phoneScene'),full=!ph.hidden&&Number(ph.style.opacity)>=.02;L.forEach(l=>l.host.style.visibility=full?'hidden':'');$('hudW').style.visibility=full?'hidden':'';}
 // castles, gate
 L.forEach((l,i)=>{
  {const f=focus(t),w=i===0?f.a:f.b;l.host.style.opacity=laneDim(t,i).toFixed(3);l.host.style.visibility=laneDim(t,i)<.01?'hidden':l.host.style.visibility;l.host.style.transform=camFor(t,l.g,w);}
  K.castle.pose(l.home,{x:G.HX,y:l.g-95});
  K.castle.pose(l.site,{x:G.SX,y:l.g-95,flagWave:t+i,flagText:''});
  const pitOn=t>=T.pit-.3;const pu=c01((t-T.pit+.3)/.4);
  [l.pit,l.lip].forEach(e=>{e.hidden=!pitOn;e.style.transform='scale('+eback(pu).toFixed(3)+')';});
 });
 // gate: guard only reads the tag; nods in shot 10; peeks at the letter in shot 19
 {const g=L[0].gate;const ok=t>=T.s10&&t<T.s11;const peek=t>=T.letter19-.3;
  K.gate.pose(g,K.compose({x:G.GATE_X,y:G.GA+2,signLines:['203.* → 大城堡','192.* → 你家'],signHi:t>=T.gate6&&t<T.s7?0:-1,swing:ok?.6*eio(c01((t-T.s10)/.4)):0,
   bob:ok?Math.sin((t-T.s10)*8)*.6:0,eyes:peek&&t>=T.see19?'wide':''},BK(K.idle(t,40)),peek?{look:1,headTilt:14*eio(c01((t-T.letter19+.3)/.4))}:null));}
 // clerks
 const cp=G.clerkPoses(t);
 K.clerk.pose(L[0].clerkH,cp.hT);K.clerk.pose(L[0].clerkS,cp.sT);K.clerk.pose(L[1].clerkH,cp.hR);K.clerk.pose(L[1].clerkS,cp.sR);
 // mice
 const grn=G.greenOn(t);
 TR.forEach((tr,i)=>{const P=G.tripPose(tr,t,i);
  if(P&&grn&&P.state==='normal'){P.p.envState='ok';}
  if(P&&tr.bit&&t>=T.letter19){const u=c01((t-T.see19+.2)/.4);P.p=K.compose(P.p,{eyes:'wide',mouth:'o',squash:.15*u,headTurn:-1*u,flap:0});}
  G.applyTrip(tr,P);
  if(P)tr.el.style.filter=grn&&P.state==='normal'?'drop-shadow(0 0 10px #3f9a5f)':tr.el.style.filter;
 });
 {const f=focus(t);$('hudW').style.transform=f.a>=f.b?camFor(t,G.GA,f.a):camFor(t,G.GB,f.b);}
 G.renderBoards(t);G.renderQueue(t);G.renderRecap(t);
 // fixed labels
 setTag(G.tagTCP,t,T.tcp-.05,T.s8+.3);setTag(G.tagUDP,t,T.udp-.05,T.s12+.3);
 setTag(G.tagStable,t,T.s17+.1,T.s18+.05);setTag(G.tagNoWait,t,T.s17+.4,T.s18+.05);
 // shot 9 ordering slots at the site
 {const on=t>=T.s9&&t<T.s10+.3, w=win(t,T.s9,T.s10+.3,.25);
  const arr=r=>t>=r.t0+r.d*Math.abs(r.end-G.FROM)/Math.abs(G.TO-G.FROM);
  const txt=t>=T.order9?['4','5','6']:['4',arr(TR[14])?'5':'',arr(TR[13])?'6':''];
  G.slots.forEach((s,i)=>{s.hidden=!on;if(!on)return;s.style.opacity=w.toFixed(3);s.textContent=txt[i];
   s.style.borderStyle=txt[i]?'solid':'dashed';s.style.borderColor=t>=T.order9?C.green:txt[i]?C.ink:'#b9b3c4';});}
 {const a=win(t,T.reply8-.2,T.s9-.05,.2),b=win(t,T.s9-.05,T.re6+.6,.2),r=G.reply;r.hidden=a+b<=.001;r.textContent=b>a?'要 5':'要 4';r.style.opacity=Math.max(a,b).toFixed(3);r.style.borderColor=b>a?C.red:C.ink;}
 // shot 19 peek
 {const w=win(t,T.letter19-.15,TOTAL+1,.15);G.peek.hidden=w<=.001;G.peek.style.opacity=w.toFixed(3);
  G.peek.querySelector('b').style.color=t>=T.see19-.1?C.red:C.ink;}
 // subtitles: one card per line, only from subs
 let line='',sw=0;for(const s of TIMELINE.shots)for(const q of (s.subs||[]))if(t>=q.t0&&t<q.t1){line=q.text;sw=Math.min(c01((t-q.t0)/.08),c01((q.t1-t)/.08));}
 const sub=$('sub');sub.textContent=line;sub.hidden=!line;sub.style.opacity=Math.max(sw,.02);
 // scenery text baked into kit parts (desk labels, flag, home sign) stays only while fully inside the text safe box
 {const sr=stage.getBoundingClientRect(),z=sr.width/1080;G.sceneTexts.forEach(e=>{e.style.visibility='';const r=e.getBoundingClientRect();if(!r.width)return;
  const x0=(r.left-sr.left)/z,x1=(r.right-sr.left)/z,y0=(r.top-sr.top)/z,y1=(r.bottom-sr.top)/z;
  if(x0<60||x1>890||y0<200||y1>1460||((e===e.__s)&&t>=T.s13&&t<T.s15+.2))e.style.visibility='hidden';});}
 $('bar').style.width=(t/TOTAL*1080).toFixed(1)+'px';
}
G.render=render;
window.__sfx=()=>({fall:TR.filter(r=>r.fall!=null).map(r=>r.fall),click:[...TR.filter(r=>r.dir>0).map(r=>r.t0-.1).filter(x=>x>0)].sort((a,b)=>a-b),ding:[T.order9]});
window.__state=t=>{t=clamp(Number(t)||0,0,TOTAL);
 const lostA=TR.filter(r=>r.lane===0&&r.fall!=null&&t>=r.fall).length, lostB=TR.filter(r=>r.lane===1&&r.fall!=null&&t>=r.fall).length;
 return {order:[lostA,lostB,t>=T.order9?'4,5,6':'',t>=T.re5?'resent':'']};};
let stopped=false,t0=null;
function loop(now){if(stopped)return;if(t0===null)t0=now;const tt=(now-t0)/1000;render(tt);if(tt<TOTAL)requestAnimationFrame(loop);}
window.seek=function(x){stopped=true;render(Number(x)||0);};
render(0);requestAnimationFrame(loop);
})();
