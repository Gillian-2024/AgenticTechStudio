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
let NOBL=false;const BK=o=>{if(NOBL)return null;if(o&&o.blink)o.blink=Math.min(o.blink,.55);return o;};
const GY=1270;                                     // ground line, pinned on screen at every zoom
const HOME_X=170, G_X=[380,900,1150], SITE_X=1750, BAD_X=2200, GS=.7;
const SITE_IP='203.0.113.8', SITE_NAME='example.com';
let CAMC={s:2.2,cx:540};
const scr=(x,y)=>[540+(x-CAMC.cx)*CAMC.s,GY+(y-GY)*CAMC.s];

/* ---------------- key times (all from the timeline) ---------------- */
const T={
 pw:W(1,'密码'), road:W(1,'路上'), s2:S(2).start, s3:S(3).start, look3:W(3,'偷看'), s4:S(4).start, s5:S(5).start, turn5:W(5,'怎么'),
 s6:S(6).start, r0:W(6,'查'), r1:W(6,'打招呼'), r2:W(6,'送信'), s7:S(7).start, http:W(7,'HTTP'), plain:W(7,'明文'),
 s8:S(8).start, smith:W(8,'锁匠'), snap:W(8,'锁',1), tls:W(8,'TLS'), s9:S(9).start, key:W(9,'对面'), keyEnd:W(9,'开'), s10:S(10).start,
 s11:S(11).start, lock11:W(11,'锁'), https:W(11,'HTTPS'), s12:S(12).start, pry:W(12,'偷改'), recv:W(12,'收'), find:W(12,'发现'),
 s13:S(13).start, seal:W(13,'证书'), prove:W(13,'证明'), s14:S(14).start, plate:W(14,'门牌'), name:W(14,'网站'), guard14:W(14,'门卫'),
 s15:S(15).start, s16:S(16).start, lock16:W(16,'锁'), nope:W(16,'不管'), good:W(16,'好人'), s17:S(17).start
};

/* ---------------- tracks ---------------- */
function chain(list,t,v0){let v=v0;for(const k of list){if(t<k[0])break;v=lerp(v,k[2],eio((t-k[0])/k[1]));}return v;}
const BIT=[[T.s3+.05,1.5,490],[T.s10+.05,1.45,1240],[W(12,'有'),1.35,1540],[T.s15+.05,1.0,1950],[T.nope,.45,1890]];
const RUNS=BIT.filter(k=>k[1]>1);
const bitX=t=>chain(BIT,t,150);
const SMITH=[[T.s5+.1,1.0,660],[T.s10+.1,1.3,240]];
const smithX=t=>chain(SMITH,t,960);
function follow(t){let a=0;for(let i=0;i<6;i++)a+=bitX(t-i*.07);a/=6;return clamp(a+100,250,1e4);}
// [t0,dur,scale,cx|null]; null = follow the bit; every blend starts from the current value
const CAM=[[T.s9+.05,.75,1.1,700],[T.key+.1,(T.keyEnd-T.key)*.8,.64,935],[T.s10,.6,2.2,null],[T.s12,.7,1.15,1500],[T.s15,1.1,1.55,2060],[T.lock16-.1,.9,1.6,2060]];
function camAt(t){let s=2.2,cx=follow(t);for(const k of CAM){if(t<k[0])break;const e=eio((t-k[0])/k[1]);s=lerp(s,k[2],e);cx=lerp(cx,k[3]==null?follow(t):k[3],e);}return {s,cx};}

/* ---------------- build: road scene ---------------- */
const world=$('world');
function div(cls,css,html,host){const d=document.createElement('div');if(cls)d.className=cls;if(css)d.style.cssText=css;if(html)d.innerHTML=html;(host||world).appendChild(d);return d;}
function mount(html,host){const h=div('host',null,html,host);return h.firstChild;}
div('', 'position:absolute;left:-3000px;top:'+(GY+30)+'px;width:8000px;height:300px;background:radial-gradient(ellipse 22px 6px at 50% 50%,#e0b57c 98%,transparent 100%) 0 0/190px 60px');
div('', 'position:absolute;left:-600px;top:'+(GY+4)+'px;width:3200px;height:20px;border-radius:10px;background:#e3b97f');
const home=mount(K.castle.svg('home',{kind:'home',scale:1}));
const site=mount(K.castle.svg('site',{kind:'site',scale:.8}));
const bad=mount(K.castle.svg('bad',{kind:'site',scale:.8}));
// crooked smiley on the bad castle flag
const smile=div('', 'position:absolute;left:'+(BAD_X+16)+'px;top:'+(GY-416*.8+2)+'px;width:40px;height:40px;transform:rotate(-14deg)',
 '<svg width="40" height="40" viewBox="0 0 40 40"><circle cx="20" cy="20" r="17" fill="#fff1c7" stroke="#3b2a5e" stroke-width="3"/><circle cx="13" cy="15" r="3" fill="#3b2a5e"/><circle cx="27" cy="13" r="3" fill="#3b2a5e"/><path d="M10 26 Q22 34 31 21" stroke="#3b2a5e" stroke-width="3" fill="none" stroke-linecap="round"/></svg>');
const badLock=mount(K.lock.svg('badLock',{scale:1.2}));
const gates=G_X.map((x,i)=>mount(K.gate.svg('gate'+i,{scale:GS,sign:false})));
const smithEl=mount(K.locksmith.svg('smith',{scale:.6}));
const keys=[0,1].map(i=>mount(K.key.svg('key'+i,{kind:'round',scale:1.8})));
const bitSh=div('shadow');
const bit=mount(K.bit.svg('bit',{scale:.7,body:'#c7bfd6'}),div('host','top:'+GY+'px'));lockOnLetter(bit);
// letter peek card above the bit (what the guards can read)
const chip=div('lc','width:150px;height:70px;margin-left:-75px;border-radius:12px;border-width:4px;font-size:30px;line-height:60px');
const xb=div('bb','left:'+(SITE_X-110)+'px;top:'+(GY-462)+'px;color:#fffaf0;background:#d9483a;border-color:#3b2a5e;font-size:40px;padding:0 16px;transform-origin:50% 100%','✕');

/* ---------------- build: overlays ---------------- */
function star(n){let s='';for(let i=0;i<n;i++)s+='<b>*</b>';return s;}
// recap (shot 6): three cards
const recap=$('recap');
const rc=[0,1,2].map(i=>div('rc','top:'+(300+i*330)+'px',null,recap));
const owlR=mount(K.owl.svg('owlR',{scale:.75}),div('host','left:150px;top:286px',null,rc[0]));
const owlBook=div('wt','left:330px;top:110px;font-size:44px;color:#3b2a5e','查电话簿',rc[0]);
const bubR=['在吗？','在 你在吗？','在！'].map((s,i)=>div('bb','left:'+[40,250,520][i]+'px;top:'+[60,150,60][i]+'px',s,rc[1]));
const clerkR=mount(K.clerk.svg('clerkR',{kind:'tcp',scale:.75}),div('host','left:200px;top:290px',null,rc[2]));
const bitR=mount(K.bit.svg('bitR',{scale:.5,body:'#c7bfd6'}),div('host','left:0;top:280px',null,rc[2]));
// zoom (shots 13-14)
const zoom=$('zoom');
const zl=div('', 'position:absolute;left:0;top:0;width:0;height:0',null,zoom);
const bigLock=mount(K.lock.svg('bigLock',{scale:7}),zl);
// certificate card hanging on the lock (not a 章: 章 is reserved for the turtle/rabbit stamps)
const seal=div('', 'position:absolute;left:520px;top:1010px;width:330px;height:220px;transform-origin:30px 0',
 '<div style="position:absolute;left:24px;top:0;width:6px;height:60px;background:#3b2a5e"></div>'+
 '<div class="cert" style="position:absolute;left:0;top:56px;width:312px;height:180px;border-radius:14px;border:7px solid #d9483a;background:#fffaf0">'+
 '<div class="wt" style="left:0;width:298px;top:10px;line-height:44px;text-align:center;font-size:34px;color:#3b2a5e">证书</div>'+
 '<div class="wt cn" style="left:0;width:298px;top:104px;line-height:50px;text-align:center;font-size:40px;color:#d9483a">'+SITE_NAME+'</div></div>',zoom);
const sealT=seal.querySelector('.cn'),sealC=seal.querySelector('.cert');
const zEnv=mount(K.envelope.svg('zEnv',{scale:4}),zl);lockOnLetter(zEnv);
const zGate=mount(K.gate.svg('zGate',{scale:.8,sign:false}),zl);
const sni=div('nt','left:520px;top:780px;font-size:40px;line-height:54px;padding:4px 18px;border-width:5px;transform-origin:0 100%',SITE_NAME,zoom);
const sniStr=div('', 'position:absolute;left:480px;top:860px;width:6px;height:120px;background:#3b2a5e;transform-origin:50% 0;transform:rotate(-40deg)',null,zoom);
// grid (shot 17)
const grid=$('grid');
const gc=[0,1,2,3,4,5,6,7].map(i=>div('gc','left:'+(i%2?560:160)+'px;top:'+(300+Math.floor(i/2)*270)+'px',null,grid));
gc.forEach((g,i)=>div('gn',null,String(i+1),g));
const gHost=(i,x,y)=>div('host','left:'+x+'px;top:'+y+'px',null,gc[i]);
const gV=mount(K.village.svg('gV',{scale:.75}),gHost(0,180,170));
const gB=[0,1,2].map(i=>mount(K.bit.svg('gB'+i,{scale:.3,body:['#c7bfd6','#d6b896','#b4c3d6'][i]}),gHost(1,90+i*95,215)));
const gE=mount(K.envelope.svg('gE',{scale:1.3}),gHost(2,180,210));
const gG=mount(K.gate.svg('gG',{scale:.5}),gHost(3,190,225));
const gO=mount(K.owl.svg('gO',{scale:.6}),gHost(4,180,225));
const g6=['在吗？','在 你在吗？','在！'].map((s,i)=>div('bb','left:'+[24,120,200][i]+'px;top:'+[50,110,170][i]+'px;font-size:26px;padding:2px 10px',s,gc[5]));
const gT=mount(K.clerk.svg('gT',{kind:'tcp',scale:.5}),gHost(6,95,220));
const gR=mount(K.clerk.svg('gR',{kind:'udp',scale:.5}),gHost(6,265,220));
[[1,'派克队'],[2,'门牌'],[3,'路标牌']].forEach(([i,s])=>div('wt','left:54px;top:10px;font-size:30px;color:#3b2a5e',s,gc[i]));
const gL=mount(K.lock.svg('gL',{scale:2.6}),gHost(7,180,190));
const peek=mount(K.gate.svg('peek',{scale:.8,sign:false}),$('intro'));
// address bar lock icon
$('lockIc').innerHTML='<svg width="60" height="60" viewBox="-30 -50 60 56"><g transform="scale(1)">'+K._.lockMarkup()+'</g></svg>';

/* ---------------- poses ---------------- */
function hop(u,n){if(u==null||u<=0||u>=1)return null;const k=u*n*Math.PI;return {y:-Math.abs(Math.sin(k))*16,squash:-.08*Math.abs(Math.sin(k)),tailPhase:22*Math.sin(k)};}
function shadowAt(sh,p,k){const s=R.shadow(p);sh.style.left=s.x+'px';sh.style.top=GY+'px';sh.style.transform='scale('+(s.scaleX*k).toFixed(3)+','+(s.scaleY*k).toFixed(3)+')';sh.style.opacity=(s.opacity*(p.opacity==null?1:p.opacity)).toFixed(3);}
const peekVal=t=>t<T.snap-.7?0:eio((t-T.snap+.7)/.5);
function lockOnLetter(el){const g=el.querySelector('[data-part="envLock"]'),L=el.querySelector('[data-part="letter"]');if(g&&L&&g.parentNode!==L){g.setAttribute('transform','translate(0,-36) scale(.62)');L.appendChild(g);}}
const lockVal=t=>t<T.snap-.35?'':t<T.snap?1-eio((t-T.snap+.35)/.35):'closed';
function lockState(t){if(t>=T.recv&&t<T.s13)return 'bad';return '';}
function bitPose(t){
 const x=bitX(t),d=[R.idleBreath(t,3),BK(R.blinkAt(t,3))];
 for(const k of RUNS){const u=K.local(t,k[0],k[1]);if(u!=null)d.push(hop(u,Math.round(k[1]*3.4)),{headTurn:.8,lean:4*bump(u)});}
 // shot 4: ears up, hug the envelope
 const fu=K.local(t,T.s4,.8);if(fu!=null)d.push(R.flinch(fu,{dir:-1}));
 if(t>=T.s4&&t<T.s5+.4)d.push({eyes:'wide',mouth:'o',squash:-.06});
 if(t>=T.turn5-.3&&t<T.s6)d.push({headTurn:eio((t-T.turn5+.3)/.35)});
 if(t>=T.s8&&t<T.s10)d.push({headTurn:.9});
 if(t>=T.s11&&t<T.s12)d.push({eyes:'happy'});
 const rj=K.local(t,T.recv,.7);if(rj!=null)d.push(R.flinch(rj,{dir:1}));
 const nb=K.local(t,T.nope,.6);if(nb!=null)d.push(R.flinch(nb,{dir:1}),{x:0});
 if(t>=T.good-.1)d.push({eyes:'wide',mouth:'o'});
 // shot 4: envelope pulled tight (shrinks a little, flap stays shut)
 const hug=win(t,T.s4+.1,T.s5+.3,.25);
 const pr=t>=T.pry-.3&&t<T.recv?.7*bump(c01((t-T.pry+.3)/.8)):0;
 return K.compose({x,y:0,envShow:1-.15*hug,tag:SITE_IP,letter:'tcp',lock:lockVal(t),lockState:lockState(t),flap:Math.max(pr,.6*peekVal(t)),letterOut:.45*peekVal(t)},...d);}
function guardPose(t,i){
 const gx=G_X[i]-105*GS,bx=bitX(t),dx=bx-gx,w=t>=T.s3?c01(1-Math.abs(dx)/240):0,ww=eio(w);
 const d=[BK(K.idle(t,11+i)),{look:1.2*Math.sign(dx||1)*ww,headTilt:16*ww,eyes:ww>.5&&(t<T.s8)?'wide':''}];
 if(i===2){const a=K.local(t,T.pry-.35,1.0);if(a!=null)d.push({armRaise:bump(a),look:1.2,headTilt:18*bump(a)});}
 if(t>=T.s4&&t<T.s5+.5&&i===0)d.push({look:.8,headTilt:-6});
 return K.compose({x:G_X[i],y:GY},...d);}
function chipState(t){ // what the guards see
 if(t>=T.s3&&t<T.s4+.5){const u=c01((t-T.s3-.7)/.35),o=1-eio((t-T.s4-.1)/.4);return {show:Math.min(u,o),cls:t>=T.look3?'red':'',txt:'密码 1234'};}
 if(t>=T.s7&&t<T.snap+.05)return {show:.92*c01((t-T.s7-.1)/.35),cls:'',txt:'密码 1234'};
 if(t>=T.snap+.05&&t<T.s9)return {show:.95,cls:'gray',txt:''};
 if(t>=T.s10&&t<T.s11)return {show:c01((t-T.s10)/.3)*(1-c01((t-T.s11+.3)/.3)),cls:'gray',txt:''};
 if(t>=T.pry-.3&&t<T.s13)return {show:c01((t-T.pry+.3)/.3),cls:t>=T.recv?'red':'gray',txt:t>=T.recv?'被撬过':''};
 return {show:0};}

/* ---------------- render ---------------- */
function vis(el,on){el.style.visibility=on?'':'hidden';}
function safeFade(el,x,y){const d=Math.min(x-60,890-x,y-200,1460-y);el.style.opacity=c01(d/50).toFixed(3);}
function render(t){
 t=clamp(t,0,TOTAL);NOBL=t>=T.s9&&t<T.s10+.2;
 const c=camAt(t);CAMC=c;vis(world,t>=T.s3&&t<T.s17+.4);
 world.style.transform='translate(540px,'+GY+'px) scale('+c.s.toFixed(4)+') translate('+(-c.cx).toFixed(1)+'px,'+(-GY)+'px)';
 // ---- castles
 K.castle.pose(home,{x:HOME_X,y:GY,label:'你家',state:win(t,T.keyEnd-.1,T.s10+.2,.15)>.5?'ok':'normal'});
 site.style.opacity=(1-c01((t-T.s15+.1)/.2)).toFixed(3);vis(site,t<T.s15+.1);bad.style.opacity=(t<T.s15?1:c01((t-T.s15-.35)/.3)).toFixed(3);K.castle.pose(site,{x:SITE_X,y:GY,flagWave:t,state:t>=T.recv&&t<T.s13?'bad':win(t,T.keyEnd-.1,T.s10+.2,.15)>.5?'ok':'normal'});
 K.castle.pose(bad,{x:BAD_X,y:GY,flagWave:t+1,flagText:'',state:t>=T.good?'bad':'normal'});
 {const pl=home.querySelector('[data-part="plateText"]');const q=scr(HOME_X,GY-98);safeFade(pl,q[0],q[1]);
  const ft=site.querySelector('[data-part="flagText"]');const q2=scr(SITE_X+60,GY-390*.8);safeFade(ft,q2[0],q2[1]);}
 K.lock.pose(badLock,{x:BAD_X,y:GY-88,state:t>=T.lock16+.1?'ok':'normal'});
 badLock.style.filter=t>=T.lock16+.1?'drop-shadow(0 0 6px #3f9a5f)':'';
 // ---- gates
 gates.forEach((g,i)=>K.gate.pose(g,guardPose(t,i)));
 gates.forEach((g,i)=>{const gd=g.querySelector('[data-part="guard"]');const w=t>=T.s10&&t<T.s11?eio(c01(1-Math.abs(bitX(t)-(G_X[i]-105*GS))/260)):0;gd.setAttribute('transform','translate('+(-150-70*w).toFixed(1)+',0)');});
 // ---- locksmith
 const sx=smithX(t),son=t>=T.s5&&t<T.s10+.85;vis(smithEl,son);
 if(son){const walk=K.local(t,T.s5+.1,1.0)||K.local(t,T.s10+.1,1.3);const d=[BK(K.idle(t,21))];
  if(walk!=null)d.push({y:-10*Math.abs(Math.sin(walk*Math.PI*4)),look:t<T.s10?-1:-1.2});
  if(t>=T.s7&&t<T.s10)d.push({look:-1});
  const sn=K.local(t,T.snap-.7,.9);if(sn!=null)d.push({armL:-1.2*bump(sn),headTilt:-8*bump(sn)});
  const kk=K.local(t,T.key-.5,.7);if(kk!=null)d.push({armR:1.2*bump(kk)});
  K.locksmith.pose(smithEl,K.compose({x:sx,y:GY,holdLock:t<T.snap-.2,holdKey:t<T.key-.2||t>T.s10},...d));
  const g=win(t,T.smith-.1,T.snap+.4,.2);smithEl.style.filter=g>0?'drop-shadow(0 0 '+(18*g).toFixed(1)+'px #f2b632)':'';}
 // ---- keys: made at the locksmith, one flies back to the home castle, one into the big castle (high arcs, above the gates)
 keys.forEach((k,i)=>{const t0=T.key-.2,u=(t-t0)/(T.keyEnd-t0),on=t>=t0&&t<T.s10+.3;vis(k,on);if(!on)return;
  const a=[sx+(i?90:-90),GY-170],b=i?[SITE_X-200,GY-262*.8-40]:[HOME_X+150,GY-260],e=eio(u);
  const x=Math.min(lerp(a[0],b[0],e),CAMC.cx+(690-540)/CAMC.s),y=lerp(a[1],b[1],e)-260*bump(c01(u));
  const pop=K.popIn(c01((t-t0)/.3)).scale,fade=1-c01((t-T.s10+.35)/.3);
  K.key.pose(k,{x,y,rot:i?-20+20*e:200-20*e,scale:pop*fade<.15?0:pop*fade,state:t>=T.keyEnd-.1?'ok':'normal'});
  k.style.filter=t>=T.keyEnd-.1?'drop-shadow(0 0 10px #3f9a5f)':'';});
 // ---- bit
 const bp=bitPose(t);K.bit.pose(bit,bp);shadowAt(bitSh,bp,.7);
 // ---- letter peek card
 const cs=chipState(t);vis(chip,cs.show>.02);
 if(cs.show>.02){const hiC=t>=T.pry-.3&&t<T.s13;chip.style.left=(hiC?Math.max(SITE_X-200,(200-540)/CAMC.s+CAMC.cx):Math.max(bitX(t),(205-540)/CAMC.s+CAMC.cx))+'px';chip.style.top=(hiC?GY-470:GY-262)+'px';chip.style.opacity=cs.show.toFixed(3);chip.className='lc'+(cs.cls?' '+cs.cls:'');
  if(cs.txt){if(chip.textContent!==cs.txt)chip.textContent=cs.txt;}else if(!chip.querySelector('svg'))chip.innerHTML='<svg width="44" height="44" viewBox="-30 -50 60 56" style="margin-top:9px">'+K._.lockMarkup()+'</svg>';
  chip.style.transform='scale('+(cs.cls==='red'&&t>=T.look3&&t<T.s4?1+.08*bump(c01((t-T.look3)/.35)):1).toFixed(3)+')';}
 // ---- reject X at the big castle
 const xw=t>=T.recv+.1&&t<T.s13;vis(xb,xw);if(xw)xb.style.transform='scale('+eback(c01((t-T.recv-.1)/.35)).toFixed(3)+')';
 // ---- intro (shots 1-2)
 const intro=$('intro');intro.hidden=t>=T.s3;
 if(!intro.hidden){
  {const u=eo(c01((t-T.pw+.2)/.6)),lk=eio(c01((t-T.road+.2)/.4));K.gate.pose(peek,K.compose({x:lerp(1260,1000,u),y:900},BK(K.idle(t,50)),{look:-1.3*lk,headTilt:-16*lk,eyes:lk>.5?'wide':''}));vis(peek,false);}
  const n=t<T.pw?0:Math.min(6,1+Math.floor((t-T.pw)/.17));
  const st=$('stars');if(st.childElementCount!==n)st.innerHTML=star(n);
  [...st.children].forEach((b,i)=>{const u=K.local(t,T.s2+.35+i*.12,.4);b.style.transform='translateY('+(-18*(u==null?0:bump(u))).toFixed(1)+'px)';b.style.color=t>=T.s2?C.red:C.ink;});
  $('caret').style.opacity=Math.floor(t*2.4)%2?'0':'1';
  const z=eio((t-T.s2-.05)/.6);$('card').style.transform='scale('+(1+.1*z).toFixed(3)+')';
  $('card').style.transformOrigin='370px 470px';
 }
 // ---- recap (shot 6)
 recap.hidden=!(t>=T.s6&&t<T.s7);
 if(!recap.hidden){const on=[T.r0,T.r1,T.r2].map(x=>t>=x-.05);rc.forEach((r,i)=>{r.className='rc'+(on[i]?' on':'');r.style.transform='scale('+(1+.04*bump(c01((t-[T.r0,T.r1,T.r2][i]+.05)/.35))).toFixed(3)+')';});
  K.owl.pose(owlR,K.compose({x:0,y:0},BK(K.idle(t,4)),t>=T.r0-.05?K.owl.lookup(c01((t-T.r0+.05)/.9)):null,t>=T.r0+.85?{bookOpen:1}:null));
  bubR.forEach((b,i)=>{const u=c01((t-T.r1+.05-i*.18)/.3);b.style.opacity=u.toFixed(3);b.style.transform='scale('+(.5+.5*eback(u)).toFixed(3)+')';});
  const su=K.local(t,T.r2-.05,.6);K.clerk.pose(clerkR,K.compose({x:0,y:0,deskText:'TCP'},BK(K.idle(t,7)),su!=null?K.clerk.stamp(su):{stamped:t>T.r2}));
  const hu=c01((t-T.r2-.3)/.6);K.bit.pose(bitR,K.compose({x:420+120*eio(hu),y:0,envShow:1,tag:SITE_IP,letter:'tcp'},R.idleBreath(t,5),hu>0&&hu<1?hop(hu,3):null,{headTurn:.8}));
 }
 // ---- zoom (shots 13-14)
 zoom.hidden=!(t>=T.s13&&t<T.s15);
 if(!zoom.hidden){const is13=t<T.s14;
  vis(bigLock,is13);vis(seal,is13);vis(zEnv,!is13);vis(zGate,!is13);vis(sni,!is13);vis(sniStr,!is13);
  if(is13){const pu=eback(c01((t-T.s13)/.4));K.lock.pose(bigLock,{x:475,y:1150,scale:Math.max(.05,pu),state:'normal'});
   const su=c01((t-T.seal+.05)/.35),ok=t>=T.prove;seal.style.transform='rotate('+(-6+4*Math.sin(t*2.6)).toFixed(2)+'deg) scale('+(.3+.7*eback(su)).toFixed(3)+')';seal.style.opacity=su.toFixed(3);
   sealC.style.borderColor=ok?C.green:C.red;sealC.style.background=ok?C.greenSoft:C.paper;sealT.style.color=ok?C.green:C.red;
   sealC.style.boxShadow=ok?'0 0 '+(30*bump(c01((t-T.prove)/.8))).toFixed(1)+'px #3f9a5f':'';}
  else{const hi=t>=T.plate;K.envelope.pose(zEnv,{x:380,y:1200,tag:SITE_IP,letter:'tcp',lock:'closed',flap:.6,letterOut:.45});
   const tg=zEnv.querySelector('[data-part="tag"]'),tt=zEnv.querySelector('[data-part="tagText"]');tg.setAttribute('fill',hi?C.blue:C.blueSoft);tt.setAttribute('fill',hi?C.paper:C.blue);
   zEnv.style.transform+=' scale('+(1+.05*bump(c01((t-T.plate)/.4))).toFixed(3)+')';
   const nu=c01((t-T.name+.05)/.35);sni.style.opacity=nu.toFixed(3);sniStr.style.opacity=nu.toFixed(3);sni.style.transform='rotate('+(-4+3*Math.sin(t*3)).toFixed(2)+'deg) scale('+(.5+.5*eback(nu)).toFixed(3)+')';
   const gw=eio((t-T.guard14+.2)/.4);K.gate.pose(zGate,K.compose({x:840,y:1200},BK(K.idle(t,30)),{look:-1.3*gw,headTilt:-12*gw,eyes:gw>.5?'wide':''}));}
 }
 // ---- grid (shot 17)
 grid.hidden=t<T.s17;
 if(!grid.hidden){const t0=T.s17+.1,step=(W(17,'起来')-t0)/8;
  gc.forEach((g,i)=>{const u=c01((t-t0-i*step)/.3),done=t>=W(17,'起来')+.2;g.className='gc'+(done?' ok':u>0?' on':'');g.style.transform='scale('+(.85+.15*eback(c01((t-T.s17-i*.04)/.35))+.05*bump(u)).toFixed(3)+')';});
  K.village.pose(gV,{x:0,y:0,label:''});gB.forEach((b,i)=>K.bit.pose(b,K.compose({x:0,y:0,envShow:1,tag:'',letter:''},hop(((t*1.3+i*.3)%1),2),{headTurn:.8})));
  K.envelope.pose(gE,{x:0,y:0,tag:SITE_IP,letter:'tcp'});K.gate.pose(gG,K.compose({x:0,y:0,signLines:['往这走']},(o=>{o=Object.assign({},o);delete o.blink;return o;})(K.idle(t,40))));{const bt=gG.querySelector('[data-part="boardText"]');bt.setAttribute('font-size','40');bt.setAttribute('y','14');}
  K.owl.pose(gO,K.compose({x:0,y:0,bookOpen:1},BK(K.idle(t,41))));K.clerk.pose(gT,K.compose({x:0,y:0,deskText:''},BK(K.idle(t,42))));K.clerk.pose(gR,K.compose({x:0,y:0,deskText:''},BK(K.idle(t,43))));
  K.lock.pose(gL,{x:0,y:0,state:t>=t0+7*step?'ok':'normal'});}
 // ---- address bar (shot 11)
 const aw=win(t,T.s11,T.s12+.2,.3),addr=$('addr');addr.hidden=aw<=.01;
 if(!addr.hidden){addr.style.opacity=aw.toFixed(3);addr.style.transform='translateY('+(-30*(1-aw)).toFixed(1)+'px)';
  const lw=eback(c01((t-T.https+.2)/.35));$('lockIc').style.width=(64*c01(lw)).toFixed(1)+'px';vis($('lockIc'),lw>.05);$('lockIc').style.marginRight=(10*c01(lw)).toFixed(1)+'px';
  const s=t>=T.https-.2,pre=$('pre');pre.textContent=s?'https':'http';pre.style.color=s?C.blue:C.ink;$('rest').style.color=s?C.blue:C.ink;
  pre.style.transform='translateY('+(-8*bump(c01((t-T.https+.2)/.4))).toFixed(1)+'px)';}
 // ---- term card
 const term=$('term');let tt='',tw=0;
 if(t>=T.http-.05&&t<T.s8+.2){tt='HTTP';tw=win(t,T.http-.05,T.s8+.2,.2);}
 else if(t>=T.tls-.05&&t<T.s10){tt='TLS';tw=win(t,T.tls-.05,T.s10,.2);}
 term.hidden=tw<=.01;if(!term.hidden){if(term.textContent!==tt)term.textContent=tt;term.style.opacity=tw.toFixed(3);term.style.transform='translateX(-50%) scale('+(.6+.4*eback(c01((t-(tt==='HTTP'?T.http:T.tls)+.05)/.35))).toFixed(3)+')';}
 // ---- subtitles: one card per line, only from subs
 let line='',sw=0;for(const s of TIMELINE.shots)for(const q of (s.subs||[]))if(t>=q.t0&&t<q.t1){line=q.text;sw=Math.min(c01((t-q.t0)/.08),c01((q.t1-t)/.08));}
 const sub=$('sub');sub.textContent=line;sub.hidden=!line;sub.style.opacity=1;sub.style.transform='translateX(-50%)';
 world.__tx=world.__tx||[...world.querySelectorAll('text')];world.__tx.forEach(e=>{if(!e.textContent)return;const b=e.getBoundingClientRect(),k=stage.getBoundingClientRect().width/1080;const x0=(b.left-stage.getBoundingClientRect().left)/k,y0=(b.top-stage.getBoundingClientRect().top)/k,x1=x0+b.width/k,y1=y0+b.height/k;const out=x0<62||x1>888||y0<202||y1>1458;e.style.visibility=out?'hidden':'';});
 {const k=stage.getBoundingClientRect(),z=k.width/1080;[home,bad,...gates].forEach(el=>{el.style.visibility='';});[home,site,bad,smithEl,...gates].forEach(el=>{if(el.style.visibility==='hidden')return;const b=el.getBoundingClientRect();if(!b.width)return;const x0=(b.left-k.left)/z,x1=(b.right-k.left)/z;if(x0<-2||x1>1082)el.style.visibility='hidden';});}
 $('props').style.backgroundPositionX=(-(c.cx*c.s*.9)).toFixed(1)+'px';
 $('bar').style.width=(t/TOTAL*1080).toFixed(1)+'px';
}
window.__sfx=()=>({click:[T.snap+.02,T.recv,T.prove,T.lock11],ding:[T.keyEnd-.1]});
window.__state=t=>{t=clamp(Number(t)||0,0,TOTAL);return {order:[t>=T.snap?1:0,t>=T.https?1:0]};};
let stopped=false,t0=null;
function loop(now){if(stopped)return;if(t0===null)t0=now;const t=(now-t0)/1000;render(t);if(t<TOTAL)requestAnimationFrame(loop);}
window.seek=function(t){stopped=true;render(Number(t)||0);};
render(0);requestAnimationFrame(loop);
})();
