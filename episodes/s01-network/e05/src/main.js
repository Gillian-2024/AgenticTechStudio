(function(){
const TOTAL=TIMELINE.total, S=n=>TIMELINE.shots[n-1];
const BT=VoiceBeats(TIMELINE), W=(shot,ph,n)=>BT.at(shot,ph,n||0);
const K=S01Kit, R=MouseRig;
const stage=document.getElementById('stage');
function fit(){const s=Math.min(innerWidth/1080,innerHeight/1920);stage.style.transform='scale('+s+')';stage.style.left=(innerWidth-1080*s)/2+'px';stage.style.top=(innerHeight-1920*s)/2+'px';}
addEventListener('resize',fit);fit();
const $=id=>document.getElementById(id);
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)), c01=x=>clamp(x,0,1), lerp=(a,b,k)=>a+(b-a)*k;
const eio=x=>{x=c01(x);return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;};
const eo=x=>{x=c01(x);return 1-Math.pow(1-x,3);};
const eback=x=>{x=c01(x);const c=1.7;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2);};
const bump=x=>(x<=0||x>=1?0:Math.sin(Math.PI*x));
const win=(t,a,b,r)=>eio((t-a)/r)*(1-eio((t-b+r)/r));
const prog=(t,a,b)=>c01((t-a)/(b-a));
const FL=1300;              // ground line: world y and screen y (camera zooms about the ground, so it never moves on screen)
const URL='example.com', IP='203.0.113.8';

/* ---------- key times (all from the voice track) ---------- */
const T={
 type0:W(1,'你')+.05, type1:W(1,'门根本'),
 cut3:S(3).start, shake:W(3,'认'), ring:W(3,'门牌'),
 look5:W(5,'怎么'), peek:W(5,'门牌'),
 walk0:S(6).start+.05, walk1:W(6,'电话簿'), give0:W(6,'电话簿'), give1:W(6,'老猫头'), owlHi:W(6,'老猫头'),
 dns:W(7,'叫'), flip0:W(8,'本子'), blank:W(8,'没'),
 bb0:W(9,'世上'), bbX:W(9,'没有'), bbBreak:W(9,'总'),
 fly0:S(10).start+.15, fly1:W(10,'后缀')+.2, o1:W(10,'一家'), o2:W(11,'层'), o3:W(11,'下去'),
 ask:W(12,'问到'), tag:W(12,'门牌'), l1:W(13,'每'), l2:W(13,'只管'), l3:W(13,'自己'),
 back0:W(13,'一',0)+.1, back1:S(14).start+.45, stick:S(14).start+.8,
 note:W(15,'老猫头'), write:W(15,'记'),
 m2in:S(16).start, flip2:W(16,'翻'), give2:W(16,'就'),
 hg0:W(17,'所以'), stale:W(17,'过'),
 home0:S(18).start, peekT:S(18).start+.12, nod:S(18).start+.42, open:S(18).start+.78,
 rc0:S(19).start, rcA:W(19,'给'), rcB:W(19,'门牌'),
 end0:S(20).start, throw0:W(20,'信'), throwTop:W(20,'扔'), q20:W(20,'吗'),
};
T.bstep=T.note-.25;   // Bit steps aside for the second mouse
window.__T=T;

/* ---------- camera: cx (world x at screen centre), s (zoom about the ground line) ---------- */
// segments [t0,t1,cx,s]; between segments the value holds. t0===t1 = cut (only under the full-screen cover)
const CAM=[[T.cut3+.2,S(4).end,800,1.7],[T.look5,T.look5+1,1250,1.75],[T.walk0,T.walk1+.1,1560,1.9],[T.dns-.4,T.dns+.4,1540,1.9],
 [T.bb0,T.bb0+.6,1560,1.9],[T.fly0,T.fly1,2600,1.45],[T.back0,T.back1,1680,1.8],[S(17).start-.1,S(17).start+.4,1720,1.75],[T.home0,T.home0+.4,760,1.9],[S(19).start+.35,S(19).start+.35,-760,1.38]];
function camAt(t){let cx=640,s=1.9;for(const [a,b,x,z] of CAM){if(t<a)break;const k=b>a?eio((t-a)/(b-a)):1;cx=lerp(cx,x,k);s=lerp(s,z,k);}
 // pans between the tree and the boughs pull back mid-way (smooth bump, continuous at both ends)
 s*=1-.3*bump(prog(t,T.fly0,T.fly1))-.3*bump(prog(t,T.back0,T.back1));return {cx,s};}
let CAMNOW={cx:640,s:1.9};
const toScr=(x,y)=>({x:540+(x-CAMNOW.cx)*CAMNOW.s,y:FL+(y-FL)*CAMNOW.s});

/* ---------- background ---------- */
const BLOBS=[[180,330,360,'#ffe1bd',7.3],[930,260,320,'#fbd6c6',8.9],[880,1150,280,'#ffe8c9',6.1],[200,1600,260,'#f6dcc0',9.7]];
const blobEls=BLOBS.map(b=>{const d=document.createElement('div');d.className='blob';
 d.style.cssText='left:'+(b[0]-b[2])+'px;top:'+(b[1]-b[2])+'px;width:'+2*b[2]+'px;height:'+2*b[2]+'px;background:radial-gradient(circle,'+b[3]+' 0%,'+b[3]+' 45%,rgba(248,236,214,0) 70%)';
 $('bg').insertBefore(d,$('dots'));return d;});
const dimDots=document.createElement('div');dimDots.style.cssText='position:absolute;inset:0;opacity:.5;background-image:radial-gradient(circle,#ead7b6 3px,transparent 3.5px);background-size:56px 56px';
$('dim').style.background='#f8ecd6';$('dim').appendChild(dimDots);

/* ---------- world scenery (plain divs, world px) ---------- */
function box(host,cls,x,y,w,h,extra){const d=document.createElement('div');d.className=cls;d.style.cssText='left:'+x+'px;top:'+y+'px;width:'+w+'px;height:'+h+'px;'+(extra||'');$(host).appendChild(d);return d;}
const TREE=1380, BR=2600, OX=[BR-250,BR,BR+250], BY=884;
{const k='#3b2a5e',sw=6,X=v=>v+3200;let g='';
 const crown=(x,y,r)=>g+='<circle cx="'+X(x)+'" cy="'+y+'" r="'+r+'" fill="#9cc58a" stroke="'+k+'" stroke-width="'+sw+'"/>';
 const rr=(x,y,w,h,r,f)=>g+='<rect x="'+X(x)+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+f+'" stroke="'+k+'" stroke-width="'+sw+'"/>';
 crown(TREE,300,330);crown(TREE-250,450,190);crown(TREE+250,450,190);
 rr(TREE-230,500,460,830,40,'#b07a4a');g+='<ellipse cx="'+X(TREE)+'" cy="930" rx="175" ry="210" fill="#5a3c2a" stroke="'+k+'" stroke-width="'+sw+'"/>';
 rr(TREE-185,1104,370,26,13,'#c98a5a');
 crown(BR,170,300);crown(BR-260,260,170);crown(BR+260,260,170);rr(BR-70,330,140,1000,20,'#b07a4a');rr(BR-370,BY-4,740,34,17,'#b07a4a');
 const d=document.createElement('div');d.id='scenery';
 d.style.cssText='position:absolute;left:-3200px;top:0;width:7400px;height:1310px;background:no-repeat url("data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="7400" height="1310">'+g+'</svg>')+'")';
 $('back').appendChild(d);}
{let g='';for(let x=40;x<1040;x+=104){const r=Math.abs((Math.sin(x*12.9898)*43758.5)%1),y=30+((x/104)%2?110:0)+r*30;
 if(r<.45)g+='<path d="M'+x+' '+(y+40)+' l13 -44 l10 38 l13 -52 l10 58 z" fill="#8fb77a" stroke="#3b2a5e" stroke-width="5" stroke-linejoin="round"/>';
 else if(r<.8)g+='<ellipse cx="'+x+'" cy="'+(y+26)+'" rx="'+(22+r*12)+'" ry="14" fill="#cdb79a" stroke="#3b2a5e" stroke-width="5"/>';
 else g+='<rect x="'+(x-36)+'" y="'+y+'" width="72" height="46" rx="6" fill="#fffaf0" stroke="#3b2a5e" stroke-width="5"/><path d="M'+(x-36)+' '+y+' l36 26 l36 -26" fill="none" stroke="#3b2a5e" stroke-width="5"/>';}
 const d=document.createElement('div');d.id='props';d.style.cssText='position:absolute;left:0;top:1560px;width:1080px;height:240px;background:repeat-x url("data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="1040" height="240">'+g+'</svg>')+'")';$('stage').insertBefore(d,$('dim'));}
const PLQ=['根','.com',URL].map((s,i)=>{const d=box('front','plaque',OX[i]+[0,-60,60][i],BY+42,0,0,'width:auto;height:auto');d.textContent=s;d.style.fontSize=i===2?'28px':'34px';return d;});
// big castle for the last shot
const CAS=-760;
/* ---------- kit objects ---------- */
function mount(host,html){const w=document.createElement('div');w.innerHTML=html;const el=w.firstChild;$(host).appendChild(el);return el;}
const gate=mount('objs',K.gate.svg('gate',{scale:1.5,sign:false}));
const castle=mount('objs',K.castle.svg('castle',{kind:'site',scale:1.35}));
const owl=mount('objs',K.owl.svg('owl',{scale:1.25}));
const owls=[0,1,2].map(i=>mount('objs',K.owl.svg('owl'+i,{scale:.85,body:['#c7bfd6','#d6c79c','#c3cfa9'][i]})));
const SH={};
function shadow(id){const d=document.createElement('div');d.className='shadow';$('mice').appendChild(d);SH[id]=d;return d;}
shadow('bit');shadow('m2');
const bit=mount('mice',K.bit.svg('bit',{scale:1.1}));
const m2=mount('mice',K.bit.svg('m2',{scale:1.1,body:'#d6b896'}));
const envF=mount('front',K.envelope.svg('envF',{scale:1.1}));
// props in world space
function prop(host,cls,html){const d=document.createElement('div');d.className=cls;d.innerHTML=html||'';d.style.left='0';d.style.top='0';$(host).appendChild(d);return d;}
const slip=prop('front','slip',URL), slip2=prop('front','slip',URL);
const ring=prop('front','ring');ring.style.width='130px';ring.style.height='54px';
const qm=prop('front','qm','?');
const tagF=prop('front','tag',IP), tagF2=prop('front','tag',IP);
const card=prop('front','',"<b>DNS</b><span>域名系统</span>");card.id='dnscard';
const note=prop('front','','<p id="n1"></p><p id="n2"></p>');note.id='note';note.style.left=(TREE-155)+'px';note.style.top='548px';
const bub=prop('front','bubble'), bub2=prop('front','bubble');bub.innerHTML='<b>.com</b> 问它';bub2.innerHTML='<b>'+URL+'</b> 问它';
const HG='<svg width="70" height="110" viewBox="-35 -55 70 110"><path d="M-28 -50 h56 M-28 50 h56" stroke="#3b2a5e" stroke-width="7" stroke-linecap="round"/><path d="M-22 -46 L22 -46 L4 0 L22 46 L-22 46 L-4 0 Z" fill="#fffaf0" stroke="#3b2a5e" stroke-width="5" stroke-linejoin="round"/><path d="M-14 -38 L14 -38 L2 -6 L-2 -6 Z" fill="#f2b632"/><path d="M-14 40 L14 40 L0 22 Z" fill="#f2b632"/></svg>';
const hg1=prop('front','hg',HG), hg2=prop('front','hg',HG);
const hl1=prop('front','hlab','第一次'), hl2=prop('front','hlab','第二次');
const ok2=prop('front','hlab','✓');ok2.style.color='#3f9a5f';ok2.style.fontSize='56px';

/* ---------- helpers ---------- */
function put(el,x,y,sc,rot,op){if(op!=null&&op<=.01||sc!=null&&Math.abs(sc)<.02){el.style.display='none';return;}el.style.display='';
 el.style.transform='translate('+x.toFixed(1)+'px,'+y.toFixed(1)+'px) translate(-50%,-50%) scale('+(sc==null?1:sc).toFixed(3)+') rotate('+(rot||0).toFixed(1)+'deg)';el.style.opacity=op==null||op>=1?'':op.toFixed(3);}
const walkBob=(t,a,b)=>t>a&&t<b?{y:-14*Math.abs(Math.sin((t-a)*9)),squash:-.05*Math.abs(Math.sin((t-a)*9))}:null;
// Bit's x over the episode
function bitX(t){let x=900;
 x=lerp(x,1660,eio(prog(t,T.walk0,T.walk1)));
 x=lerp(x,1480,eio(prog(t,T.m2in,T.m2in+.6)));
 x=lerp(x,780,eio(prog(t,T.home0,T.home0+.45)));
 if(t>=S(19).start+.35)x=CAS;return x;}
const bitWalking=t=>(t>T.m2in&&t<T.m2in+.6)||(t>T.walk0&&t<T.walk1)||(t>T.home0&&t<T.home0+.45);
const envSpot=x=>({x:x+53,y:FL-40});    // tag slot on the satchel envelope (scale 1.1)
// old owl path
const HOLLOW={x:TREE,y:1110,s:1.1}, PERCH={x:BR,y:FL,s:.95};
function owlPos(t){let p=HOLLOW;
 const u=prog(t,T.fly0,T.fly1),v=prog(t,T.back0,T.back1);
 if(t>=T.fly0&&t<T.back0){const k=eio(u);p={x:lerp(HOLLOW.x,PERCH.x,k),y:lerp(HOLLOW.y,PERCH.y,k)-260*bump(u),s:lerp(HOLLOW.s,PERCH.s,k),fly:bump(u)};}
 if(t>=T.back0){const k=eio(v);p={x:lerp(PERCH.x,HOLLOW.x,k),y:lerp(PERCH.y,HOLLOW.y,k)-260*bump(v),s:lerp(PERCH.s,HOLLOW.s,k),fly:bump(v)};}
 return p;}
const m2X=t=>lerp(2040,1730,eo(prog(t,T.m2in,T.m2in+.8)));

const cap=p=>{if(p&&p.blink>.7)p.blink=.7;return p;};
function render(t){
 t=clamp(t,0,TOTAL);
 const cam=camAt(t);CAMNOW=cam;
 $('world').style.transform='translate(540px,'+FL+'px) scale('+cam.s.toFixed(4)+') translate('+(-cam.cx).toFixed(2)+'px,'+(-FL)+'px)';
 $('dots').style.transform='translateX('+(-((cam.cx*.06)%56)).toFixed(1)+'px)';
 blobEls.forEach((el,i)=>{const b=BLOBS[i];el.style.transform='translate('+(Math.sin(t/b[4]*2)*24-cam.cx*.04)+'px,'+(Math.cos(t/b[4]*1.6)*18)+'px) scale('+(1+.06*Math.sin(t*6.28/b[4]))+')';});
 $('bar').style.width=(t/TOTAL*1080)+'px';
 // cover layer: browser (1-2), giant phonebook (9), recap (19)
 const dimA=Math.max(1-eio((t-T.cut3)/.22),win(t,S(9).start,S(9).end,.28)*.9,win(t,S(19).start,S(19).end+.02,.3));
 const dim=$('dim');dim.hidden=dimA<=.01;dim.style.opacity=dimA;
 {const bw=1-eio((t-T.cut3)/.22),br=$('browser');br.hidden=bw<=.01;br.style.opacity=bw;br.style.transform='scale('+(1+.04*eio(t/2.2))+')';
  const n=Math.round(URL.length*prog(t,T.type0,T.type1));$('urlTxt').textContent=URL.slice(0,n);
  $('caret').style.opacity=t<T.type1?1:(Math.floor((t-T.type1)/.4)%2?0:1);}
 {const bb=win(t,S(9).start+.1,S(9).end,.25),g=$('bigbook');g.hidden=bb<=.01;g.style.opacity=bb;
  const ap=eback((t-T.bb0)/.45),br=eio((t-T.bbBreak)/.6);
  $('bbTitle').style.transform='translateY('+(1-eo((t-T.bb0)/.45))*-30+'px)';$('bbTitle').style.opacity=c01((t-T.bb0)/.3)*(1-br);
  $('bbL').style.transform='translate('+(-160*br)+'px,'+(220*br*br)+'px) rotate('+(-28*br)+'deg) scale('+ap+')';$('bbL').style.opacity=1-br;
  $('bbR').style.transform='translate('+(160*br)+'px,'+(240*br*br)+'px) rotate('+(30*br)+'deg) scale('+ap+')';$('bbR').style.opacity=1-br;
  const xs=[...$('bbX').children];xs.forEach((d,i)=>{const k=eo((t-T.bbX-i*.18)/.3);d.style.transform='rotate('+(i?-38:38)+'deg) scaleX('+Math.max(.02,k)+')';d.style.opacity=(k>.02?1:0)*(1-br);});}
 {const rw=win(t,S(19).start+.1,S(19).end,.25),g=$('recap');g.hidden=rw<=.01;g.style.opacity=rw;
  const a=eback((t-S(19).start-.15)/.4),b=eo((t-T.rcA)/.35),c=eback((t-T.rcB+.05)/.4);
  $('rcSlip').style.transform='scale('+a+')';$('rcBook').style.transform='scale('+eback((t-T.rcA+.15)/.4)+')';
  $('rcA1').style.transform='scaleX('+Math.max(.02,b)+')';$('rcA1').style.opacity=b>.02?1:0;
  $('rcA2').style.transform='scaleX('+Math.max(.02,eo((t-T.rcB)/.35))+')';$('rcA2').style.opacity=t>T.rcB?1:0;
  $('rcTag').style.transform='scale('+c+')';}
 // subtitles: only the timeline's cards
 let line='',sw=0;for(const s of TIMELINE.shots)for(const c of (s.subs||[]))if(t>=c.t0&&t<c.t1){line=c.text;sw=Math.min(c01((t-c.t0)/.08),c01((c.t1-t)/.08));}
 const sub=$('sub');sub.textContent=line;sub.hidden=!line;sub.style.opacity=Math.max(sw,.02);sub.style.transform='translateX(-50%)';

 /* --- gate + guard --- */
 {const shake=t>T.shake&&t<T.shake+1.3?Math.sin((t-T.shake)*12)*24*bump(prog(t,T.shake,T.shake+1.3)):0;
  const nod=Math.sin(prog(t,T.nod,T.nod+.36)*Math.PI*2)*16*bump(prog(t,T.nod,T.nod+.36))+(t>T.peekT&&t<T.nod+.36?14*win(t,T.peekT,T.nod+.36,.12):0);
  K.gate.pose(gate,cap(K.compose({x:610,y:FL,scale:1.2,opacity:Math.max(1-c01((t-T.look5)/.35),c01((t-T.home0+.05)/.15))*(t<S(19).start?1:0),swing:eio(prog(t,T.open,T.open+.3))*-1,headTilt:shake+nod,look:t>T.home0?1:.4,
   eyes:shake?'closed':t>T.nod?'happy':'open',state:t>T.open?'ok':'normal'},K.idle(t,4))));}
 /* --- Bit --- */
 const bx=bitX(t);
 {const hasTag=t>=T.stick;
  let ex={};
  if(t>T.cut3&&t<S(5).start){const u=prog(t,S(4).start,S(4).end);ex={eyes:'wide',mouth:'o',headTilt:t<S(4).start?-6:-10*Math.cos(u*Math.PI*2),headTurn:-.3};}
  if(t>=T.look5&&t<T.walk0+.1)ex={headTurn:eo(prog(t,T.look5,T.look5+.3)),eyes:'wide',headTilt:4};
  if(t>=T.stick&&t<T.stick+.6)ex=R.cheer(prog(t,T.stick+.02,T.stick+.55),1);
  if(t>=S(17).start&&t<S(17).end)ex={headTilt:-4,mouth:'flat'};
  if(t>=T.stick+.6&&t<T.home0)ex={headTurn:-.7};if(t>=T.home0)ex={headTurn:-.6};
  if(t>=T.end0){const a=eio(prog(t,T.throw0-.3,T.throwTop));ex={lean:-10*a,squash:.12*a,headTilt:-12*a,headTurn:.2,eyes:t>T.q20?'wide':'open',mouth:t>T.q20?'o':'smile'};}
  K.bit.pose(bit,K.compose({x:bx,scale:1.1,tag:hasTag&&!(t>=T.throw0-.15)?IP:'',letter:'none',envState:hasTag&&t<S(19).start?'ok':'normal',envShow:t>=T.end0?1-c01((t-T.throw0+.1)/.15):1},
   R.idleBreath(t,1),cap(R.blinkAt(t,1)),bitWalking(t)?walkBob(t,0,99):null,ex));
  SH.bit.style.left=bx+'px';}
 /* --- second mouse (shots 16-17) --- */
 {const on=t>=T.m2in&&t<S(18).start,x=m2X(t);
  if(!on){m2.style.display='none';SH.m2.style.display='none';}
  else{SH.m2.style.display='';SH.m2.style.left=x+'px';
   const has=t>=T.give2+.35;
   K.bit.pose(m2,K.compose({x,scale:1.1,tag:has?IP:'',letter:'none',envState:has?'ok':'normal',headTurn:-1},R.idleBreath(t,7),cap(R.blinkAt(t,7)),t<T.m2in+.8?walkBob(t,T.m2in,T.m2in+.8):null,
    has&&t<has+.5?R.cheer(prog(t,T.give2+.35,T.give2+.85),1):null,t>S(17).end-.4?{opacity:1-c01((t-S(17).end+.4)/.3)}:null));}}
 /* --- old owl --- */
 const op=owlPos(t);
 {let ex={};
  if(t>=T.peek-.2&&t<T.walk1)ex={hop:bump(prog(t,T.peek-.2,T.peek+.35)),look:-1};if(t>=T.walk1&&t<T.flip0)ex.look=.8;
  if(t>=T.give1&&t<T.dns)ex={state:'focus',hop:bump(prog(t,T.owlHi,T.owlHi+.4))};
  if(t>=T.flip0&&t<S(9).end)ex=K.compose(K.owl.lookup(Math.min(.55,prog(t,T.flip0,T.flip0+1.6))),{headTilt:t>T.blank?Math.sin((t-T.blank)*7)*10:0,eyes:t>T.blank?'wide':''});
  if(op.fly)ex={eyes:'happy',hop:0,headTilt:6*Math.sin(t*9)};
  if(t>=T.note&&t<S(15).end)ex={headTilt:8,look:.8,glasses:true,state:t>T.write?'focus':'normal'};
  if(t>=T.flip2&&t<T.give2+.3)ex={headTilt:10,look:.8,glasses:true,state:'focus'};
  if(t>=S(17).start&&t<S(18).start)ex={look:.8};
  const vis=t<S(19).start,pin=t<T.look5+.6?K.popIn(prog(t,T.look5,T.look5+.5)).scale:1;
  K.owl.pose(owl,cap(K.compose({x:op.x,y:op.y,scale:vis?op.s*pin:0},K.idle(t,11),ex)));}
 /* --- three owls on the boughs --- */
 const LIT=[T.o1,T.o2,T.o3],L13=[T.l1,T.l2,T.l3];
 owls.forEach((o,i)=>{const fl=win(t,LIT[i],LIT[i]+.9,.15)||win(t,L13[i],S(13).end-.05,.15);
  let ex={state:fl>.5?'focus':'normal',hop:bump(prog(t,LIT[i],LIT[i]+.35))*.6};
  if(i===2&&t>=T.ask-.2&&t<T.tag+.6)ex=K.compose(ex,K.owl.lookup(Math.min(.5,prog(t,T.ask-.2,T.ask+.6))),{pageL:URL,pageR:IP,glasses:true});
  if(i<2)ex.look=.7;
  K.owl.pose(o,cap(K.compose({x:OX[i],y:BY,scale:.85},K.idle(t,20+i),ex)));
  PLQ[i].className='plaque'+(fl>.5?' on':'');});
 /* --- castle (last shot only) --- */
 K.castle.pose(castle,{x:CAS,y:FL,scale:t>=S(19).start+.35?1.35:0,flagWave:t});
 /* --- props --- */
 // URL slip: floats over Bit's head, handed to the owl
 {const g=eio(prog(t,T.give0,T.give1)),hx=bx-40,hy=FL-380,ox=HOLLOW.x+200,oy=800;
  const on=t>=T.cut3+.15&&t<S(7).start+.2;
  const sx0=lerp(hx-90,ox,g),sc0=toScr(sx0,0).x,hw=175*CAMNOW.s;put(slip,CAMNOW.cx+(clamp(sc0,60+hw,890-hw)-540)/CAMNOW.s,lerp(hy,oy,g)-90*bump(g)+Math.sin(t*3)*4,on?eback((t-T.cut3-.15)/.4)*(1-.2*g):0,-4+6*g,on?1-c01((t-S(7).start+.1)/.3):0);}
 {const on=t>=T.m2in+.6&&t<T.flip2+.4,g=eio(prog(t,T.flip2-.1,T.flip2+.3)),x=m2X(t);
  put(slip2,lerp(x-120,HOLLOW.x+200,g),lerp(FL-380,1060,g)-120*bump(g)+Math.sin(t*3+1)*4,on?eback((t-T.m2in-.6)/.4):0,-4,on?1-c01((t-T.flip2-.45)/.2):0);}
 // empty tag slot (shots 3-4)
 {const w=win(t,T.ring-.05,S(5).start+.3,.2),e=envSpot(bx);put(ring,e.x,e.y,w>.01?.8+.2*eback((t-T.ring)/.35):0,0,w);}
 // question mark: Bit (shot 4), old owl (shot 8), envelope (shot 20)
 {let w=0,x=0,y=0;
  const a=win(t,S(4).start,S(5).start+.1,.15),b=win(t,T.blank+.1,S(9).start+.15,.15),c=win(t,T.q20,TOTAL+1,.15);
  if(a>.01){w=a;x=bx-20;y=FL-560;}if(b>.01){w=b;x=HOLLOW.x+150;y=760;}if(c>.01){w=c;x=CAS+200;y=740;}
  put(qm,x,y+Math.sin(t*5)*6,w>.01?eback(w):0,8*Math.sin(t*3),w);}
 // DNS card hangs off the phonebook
 {const w=win(t,T.dns-.1,S(8).start+.35,.2);put(card,HOLLOW.x,1170,w>.01?eback((t-T.dns+.1)/.35):0,7*Math.sin((t-T.dns)*5)*Math.exp(-(t-T.dns)*1.5)*(t>T.dns?1:0),w);}
 // bubbles: each owl points to the next one
 {const w1=win(t,T.o1,T.o2-.05,.15),w2=win(t,T.o2,S(11).end+.1,.15);
  put(bub,(OX[0]+OX[1])/2,560,w1>.01?.85+.15*eback((t-T.o1)/.3):0,0,w1);put(bub2,(OX[1]+OX[2])/2,560,w2>.01?.85+.15*eback((t-T.o2)/.3):0,0,w2);}
 // IP tag: owl3's book -> old owl -> Bit's envelope
 {let x,y,s=1,on=t>=T.tag-.05&&t<T.stick+.05;
  const A={x:OX[2]-150,y:BY-120},B={x:PERCH.x+225,y:1075};
  if(t<T.tag+.45){const k=eio(prog(t,T.tag-.05,T.tag+.45));x=lerp(A.x,B.x,k);y=lerp(A.y,B.y,k)-260*bump(k);s=lerp(.9,.8,k);}
  else if(t<T.back0){x=B.x;y=B.y+Math.sin(t*3)*5;s=.8;}
  else if(t<T.back1){x=op.x+250*op.s/.95;y=op.y-190;s=.8;}
  else{const k=eio(prog(t,T.back1,T.stick)),e=envSpot(bx);x=lerp(op.x+250*op.s/.95,e.x,k);y=lerp(op.y-190,e.y,k)-60*bump(k);s=lerp(.8,.5,k);}
  put(tagF,x||0,y||0,on?s:0,0,on?1-c01((t-T.stick+.3)/.25):0);}
 {const on=t>=T.give2-.1&&t<T.give2+.4,k=eio(prog(t,T.give2-.1,T.give2+.35)),e=envSpot(m2X(t));
  put(tagF2,lerp(HOLLOW.x+190,e.x,k),lerp(900,e.y,k)-80*bump(k),on?lerp(.6,.38,k):0,0,on?1:0);}
 // notebook (cache)
 {const w=win(t,T.note-.1,S(17).start+.12,.2);note.hidden=w<=.01;note.style.opacity=w;note.style.transform='scale('+(.9+.1*eback((t-T.note+.1)/.4))+')';
  const k=prog(t,T.write,T.write+.8),a=URL.length,full=(a+2+IP.length);let n=Math.round(full*k);
  $('n1').textContent=URL.slice(0,Math.min(a,n));$('n2').textContent=n>a?('→ '+IP).slice(0,n-a):'';$('n1').hidden=!$('n1').textContent;$('n2').hidden=!$('n2').textContent;
  const stale=t>T.stale+.1&&t<S(18).start;
  note.className=(stale?'old':'')+((t>T.write&&t<T.write+.9)||(t>T.flip2-.1&&t<T.give2+.3)?' on':'');}
 // hourglasses (shot 17): first ask turns 3 times, second ask once
 {const w=win(t,S(17).start+.12,S(17).end+.1,.2),u=prog(t,T.hg0,T.hg0+1.8);
  put(hg1,bitX(t),840,w>.01?1.7:0,360*Math.floor(u*3)+360*eio((u*3)%1),w);
  put(hg2,m2X(t),840,w>.01?1.7:0,360*eio(prog(t,T.hg0,T.hg0+.6)),w);
  put(hl1,bitX(t),680,w>.01?1:0,0,w);put(hl2,m2X(t),680,w>.01?1:0,0,w);
  const kw=win(t,T.hg0+.65,S(17).end+.1,.15);put(ok2,m2X(t)+95,840,kw>.01?eback((t-T.hg0-.65)/.3):0,0,kw);}
 // flying envelope (last shot): lifted from the satchel, stopped mid-air
 {const on=t>=T.throw0-.1,u=eio(prog(t,T.throw0-.1,T.throwTop+.1));
  K.envelope.pose(envF,{x:CAS+60+20*u,y:FL-30-330*u+Math.sin(t*4)*6*u,scale:on?lerp(.75,1.1,u):0,rot:-18*u,tag:IP});}
 // cull world text that is off camera (it would otherwise sit outside the frame)
 const offCam=x=>{const p=toScr(x,0).x;return p<-300||p>1380;};
 {const nb=c01(1-(Math.abs(cam.cx-2700)-40)/160)*c01((t-T.tag-.4)/.2)*(1-c01((t-T.back0+.25)/.2));PLQ.forEach(el=>{el.style.opacity=nb;el.style.visibility=nb<.02?'hidden':'';});}
 const offM=x=>{const p=toScr(x,0).x;return p<-220||p>1300;};
 bit.style.visibility=SH.bit.style.visibility=offM(bx)?'hidden':'';
 [gate].forEach(el=>{el.style.visibility=offCam(610)?'hidden':'';});
 owl.style.visibility=offCam(op.x)?'hidden':'';
 owls.forEach((o,i)=>{o.style.visibility=offCam(OX[i])?'hidden':'';});
 owls.forEach(o=>{o.style.opacity=(1-c01((t-T.back0)/.25)).toFixed(3);if(t>T.back0+.25)o.style.visibility='hidden';});
 [owl,...owls].forEach((o,i)=>{const x=toScr(i?OX[i-1]:op.x,0).x;o.querySelectorAll('[data-part=bookTitle],[data-part=pageL],[data-part=pageR]').forEach(e=>e.style.opacity=c01(Math.min(x-120,800-x)/60).toFixed(2));});
 {const ds=$('dnscard').querySelector('span');const dso=c01((t-T.dns-.25)/.2);ds.style.opacity=dso.toFixed(2);ds.style.visibility=dso<.02?'hidden':'';}
 // keep world text inside the text safe box (x 60-890, y 200-1460): nudge in world units
 {const st=$('stage').getBoundingClientRect(),k=st.width/1080;
  document.querySelectorAll('#front .tag,#front .plaque,#front .slip,#front .bubble,#front .qm,#front .hlab,#note,#dnscard').forEach(el=>{el.style.translate='';
   if(el.hidden||getComputedStyle(el).visibility==='hidden')return;const r=el.getBoundingClientRect();if(r.width<2)return;
   const L=(r.left-st.left)/k,R=(r.right-st.left)/k,U=(r.top-st.top)/k,B=(r.bottom-st.top)/k;
   let dx=0,dy=0;if(L<64)dx=64-L;else if(R>886)dx=886-R;if(U<204)dy=204-U;else if(B>1456)dy=1456-B;
   if(dx||dy)el.style.translate=(dx/CAMNOW.s).toFixed(1)+'px '+(dy/CAMNOW.s).toFixed(1)+'px';});}
 {const p=$('props');if(p)p.style.backgroundPosition=(-(CAMNOW.cx*CAMNOW.s)%1040).toFixed(1)+'px 0';}
}
window.__sfx=()=>{const c=[];for(let i=1;i<=URL.length;i++)c.push(+(T.type0+(T.type1-T.type0)*(i-.5)/URL.length).toFixed(3));
 return {click:c.concat([+T.stick.toFixed(3),+(T.give2+.35).toFixed(3),+T.open.toFixed(3)]),ding:[+T.stick.toFixed(3)]};};
// state: lookup steps finished so far (root -> .com -> example.com -> got tag -> cached -> cache hit -> door open)
window.__state=t=>{t=clamp(Number(t)||0,0,TOTAL);const o=[];
 if(t>=T.o1)o.push('root');if(t>=T.o2)o.push('com');if(t>=T.tag)o.push('example');if(t>=T.stick)o.push('tagged');
 if(t>=T.write)o.push('cached');if(t>=T.give2)o.push('hit');if(t>=T.open)o.push('open');return {order:o,cam:camAt(t)};};
let stopped=false,t0=null;
function loop(now){if(stopped)return;if(t0===null)t0=now;const t=(now-t0)/1000;render(t);if(t<TOTAL)requestAnimationFrame(loop);}
window.seek=function(t){stopped=true;render(Number(t)||0);};
render(0);requestAnimationFrame(loop);
})();
