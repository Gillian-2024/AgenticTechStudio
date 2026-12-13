(function(){
/* S01E02 切成小包送（combo 版）— core helpers, beat table, shared builders */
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
const ei=x=>{x=c01(x);return x*x*x;};
const eback=x=>{x=c01(x);const c=1.7;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2);};
const bump=x=>(x<=0||x>=1?0:Math.sin(Math.PI*x));
const win=(t,a,b,r)=>eio((t-a)/r)*(1-eio((t-b+r)/r));
const GY=1300;   // ground line on screen; every side-view camera keeps it here
// side-view camera: scale s about the ground line, horizontal centre cx (continuous)
const camT=(c)=>'translate('+(540-c.cx*c.s).toFixed(1)+'px,'+(GY-GY*c.s).toFixed(1)+'px) scale('+c.s.toFixed(4)+')';
const camKeys=(t,keys,s0,cx0)=>{let s=s0,cx=cx0;for(const k of keys){if(t<k[0])break;const e=eio((t-k[0])/k[1]);s=lerp(s,k[2],e);cx=lerp(cx,k[3],e);}return {s,cx};};

/* beat table: every action time comes from the voice track */
const T={
 send:W(1,'要'), sendEnd:S(1).end-.15, frame2:W(2,'怎么'), over2:W(2,'上千'),
 flash3:S(3).start, shatter:W(3,'碎'), pack3:W(3,'一群'), run3:W(3,'老鼠'),
 bump4:S(4).start+.05, blink4:S(4).start+.42, down4:S(4).start+.58,
 raise5:W(5,'这些'), light5:W(5,'信封'), up5:W(5,'什么'),
 open6:W(6,'说穿'), pour6:W(6,'照片'), tape6:W(6,'一条'), tapeEnd6:W(6,'长带')+.4,
 slide7:W(7,'一条'), jam7:W(7,'过'), measure7:W(7,'次'), shake7:W(7,'完')-.08,
 panel8:S(8).start+.05, carry8:W(8,'一件'), jam8:W(8,'进'), sweat8:W(8,'窄门'),
 split9:W(9,'拆成'), boards9:W(9,'板子'), num9:W(9,'贴'), line9:W(9,'编号'),
 morph10:W(10,'也'), slide10:W(10,'切'),
 roll11:W(11,'装'), env11:W(11,'信封'), take11:W(11,'背'),
 push12:S(12).start+.05, puff12:W(12,'就是'), pk12:W(12,'数据包'),
 huddle13:W(13,'一群'), nick13:W(13,'叫'), tail13:W(13,'派克队'),
 go14:W(14,'出'), split14:W(14,'各走各的'),
 gate15:W(15,'门卫'), point15:W(15,'挑'),
 look16:W(16,'别人'),
 pause17:S(17).start+.2,
 arr18:S(18).start+.1, nb18:W(18,'编号'), mess18:W(18,'乱'),
 sort19:W(19,'照着'), sorted19:W(19,'排')+.3, open19:W(19,'排')+.5,
 join20:W(20,'长'), photo20:W(20,'原样'),
 cheer21:S(21).start+.08,
 rp22a:W(22,'小包'), rp22b:W(22,'分头'), rp22c:W(22,'这套'), card22:W(22,'分组'),
 brk23:W(23,'断'), swing23:W(23,'改'),
 fork24:S(24).start, scratch24:W(24,'怎么'), env24:W(24,'城堡'),
};
/* scene spans: [t0,t1,fadeIn] — visible on [a,b]; fades in over fadeIn (0 = hard cut). A cross-fade = next scene starts XF early with fadeIn XF. */
const XF=.22;

/* the photo (landscape), as an SVG data URI */
const PHOTO_SVG='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 400" preserveAspectRatio="xMidYMid slice"><rect width="600" height="400" fill="#bfe0f5"/><circle cx="455" cy="95" r="46" fill="#ffd36b"/><path d="M0 270 L120 140 L210 230 L320 110 L450 250 L520 190 L600 240 V400 H0Z" fill="#8fb39a"/><path d="M0 300 L90 230 L200 300 L330 220 L470 300 L600 260 V400 H0Z" fill="#6f9a7d"/><path d="M0 330 Q300 300 600 330 V400 H0Z" fill="#8fb7d9"/><path d="M60 352 h120 M300 362 h160" stroke="#fffaf0" stroke-width="6" stroke-linecap="round" opacity=".7"/></svg>';
const PHOTO_URL='url("data:image/svg+xml;utf8,'+encodeURIComponent(PHOTO_SVG)+'")';
// bits of the photo: deterministic 0/1 sequence
const BITS=[...Array(24)].map((_,i)=>(K.hash(i*3+7)>.5?1:0));
const bits=(i,n)=>BITS.slice(i*n,(i+1)*n).join('');

/* builders */
function div(cls,css,parent,html){const d=document.createElement('div');if(cls)d.className=cls;if(css)d.style.cssText=css;if(html!=null)d.innerHTML=html;(parent||stage).appendChild(d);return d;}
let NID=0;
// a kit mouse in its own ground-anchored host (host.top = ground y in parent px)
function mkBit(parent,opts){const h=div('host','',parent);const sh=div('shadow','',h);const w=document.createElement('div');w.innerHTML=K.bit.svg('b'+(NID++),opts);const el=w.firstChild;h.appendChild(el);return {h,sh,el,s:(opts&&opts.scale)||1};}
// p: pose (x, scale, opacity…), gy: ground y in parent px
function poseBit(m,p,gy){
 const vis=(p.opacity==null?1:p.opacity)>=.01&&Math.abs(p.scale==null?1:p.scale)>=.02&&isFinite(p.x)&&isFinite(gy);
 m.h.style.display=vis?'':'none';if(!vis)return;
 m.h.style.top=gy.toFixed(1)+'px';K.bit.pose(m.el,capB(Object.assign({},p)));
 const sc=(p.scale==null?1:p.scale)*m.s,hgt=1-Math.min(.5,-(p.y||0)/300);
 m.sh.style.transform='translate('+p.x.toFixed(1)+'px,0) scale('+(sc*hgt).toFixed(3)+','+(sc*hgt).toFixed(3)+')';
 m.sh.style.opacity=(p.opacity==null?1:p.opacity).toFixed(3);}
// run cycle (deterministic): small hops + lean, phase from distance
const runCycle=(ph,amt)=>({y:-14*Math.abs(Math.sin(ph))*amt,squash:.08*Math.cos(2*ph)*amt,lean:6*amt,tailPhase:22*Math.sin(ph)*amt});
// blink capped at .6: a fully shut eye collapses to a sliver
const capB=o=>{if(o&&o.blink>.6)o.blink=.6;return o;};
const idleP=(t,seed)=>capB(K.compose({},R.idleBreath(t,seed),R.blinkAt(t,seed)));
const idleK=(t,seed)=>{const o=K.idle(t,seed);if(o.blink>.45)o.blink=.45;return o;};
const RX=480;   // rows of mice centre here so envelope numbers stay in the text safe box (x<=890)
const MX=[160,320,480,640,800];   // five mice in a row, spacing 160
const FURS=['#c7bfd6','#d6b896','#b4c3d6','#dcbccb','#c3cfa9','#d6c79c','#e0c2b4','#bcc9b7','#cdbfdc'];
const BIT_FUR='#c7bfd6';
// scene registry
const SCENES=[];
// spans: [[a,b,fadeIn]] — visible on [a,b]; fades in over fadeIn (0 = hard cut)
function scene(id,spans,build){const el=div('scene','',$('scenes'));el.id=id;const o={id,el,spans,render:null};o.render=build(el);SCENES.push(o);return o;}
function sceneOp(o,t){for(const [a,b,fi] of o.spans){if(t>=a&&t<=b)return fi>0?eio((t-a)/fi):1;}return 0;}
// mouse host flipped to face left: dir=-1 (host is positioned at x, pose x=0)
function poseBitAt(m,x,gy,p,dir){const q=Object.assign({},p,{x:0});poseBit(m,q,gy);if(m.h.style.display==='none')return;m.h.style.left=x.toFixed(1)+'px';m.h.style.transform=dir<0?'scaleX(-1)':'';}
// guard points: mirror the guard so the arm faces dir (-1 left / 1 right), raise the arm to horizontal by k (0..1)
function guardPoint(gate,dir,k){const g=gate.querySelector('[data-part="guard"]'),a=gate.querySelector('[data-part="gArm"]');if(!g||!a)return;
 g.setAttribute('transform','translate(-150,0) scale('+(dir<0?-1:1)+',1)');a.setAttribute('transform','translate(30,-70) rotate('+(100-55*eback(c01(k))).toFixed(1)+')');}
// a strip of ground props below the subtitle (pebbles, tufts, envelopes), placed in camera space under the ground line
function groundProps(cam,kind,seed){const H=K.hash,out=[];for(let r=0;r<2;r++)for(let i=0;i<9;i++){const x=60+i*100+(r?50:0)+30*(H(seed+i*7+r)-.5),y=GY+150+r*120+20*H(seed+i+r*3);let h='';const k=kind[(i+r)%kind.length];
 if(k==='peb')h='<svg width="90" height="50" viewBox="0 0 90 50"><ellipse cx="30" cy="30" rx="26" ry="16" fill="#d8cbb4" stroke="#3b2a5e" stroke-width="5"/><ellipse cx="66" cy="36" rx="16" ry="10" fill="#e6dcc8" stroke="#3b2a5e" stroke-width="5"/></svg>';
 else if(k==='tuft')h='<svg width="90" height="60" viewBox="0 0 90 60"><path d="M10 56 Q18 20 28 4 Q34 30 44 56 Q50 16 62 8 Q64 34 80 56 Z" fill="#a9b88c" stroke="#3b2a5e" stroke-width="5" stroke-linejoin="round"/></svg>';
 else if(k==='env')h='<svg width="96" height="66" viewBox="0 0 96 66"><rect x="5" y="5" width="86" height="56" rx="8" fill="#fffaf0" stroke="#3b2a5e" stroke-width="5"/><path d="M8 9 L48 38 L88 9" fill="none" stroke="#3b2a5e" stroke-width="5" stroke-linejoin="round"/></svg>';
 else if(k==='book')h='<svg width="110" height="50" viewBox="0 0 110 50"><rect x="6" y="20" width="98" height="24" rx="5" fill="#8fb7d9" stroke="#3b2a5e" stroke-width="5"/><rect x="16" y="4" width="80" height="20" rx="5" fill="#d9776a" stroke="#3b2a5e" stroke-width="5"/></svg>';
 else if(k==='box')h='<svg width="110" height="80" viewBox="0 0 110 80"><rect x="8" y="24" width="94" height="50" rx="6" fill="#c98a5a" stroke="#3b2a5e" stroke-width="5"/><path d="M8 34 H102 M55 24 V74" stroke="#3b2a5e" stroke-width="4" opacity=".5"/><rect x="24" y="8" width="62" height="18" rx="4" fill="#d6b896" stroke="#3b2a5e" stroke-width="5"/></svg>';
 out.push(div('', 'position:absolute;left:'+x.toFixed(0)+'px;top:'+y.toFixed(0)+'px',cam,h));}return out;}
// fade a background decoration out as the camera pushes in (keeps it from leaving the frame)
const zf=(c,el)=>{el.style.opacity=(1-eio((c.s-1.02)/.14)).toFixed(3);};
window.E2={zf,groundProps,guardPoint,TOTAL,S,W,K,C,R,$,stage,clamp,c01,lerp,eio,eo,ei,eback,bump,win,GY,camT,camKeys,T,XF,PHOTO_URL,BITS,bits,div,mkBit,poseBit,runCycle,idleP,FURS,BIT_FUR,idleK,RX,MX,SCENES,scene,sceneOp,poseBitAt,SFX:{click:[],ding:[]},HUD:[]};
})();

(function(){
/* scene A (shots 1-2): your small castle room, phone on the table, thumb presses send, push in on the photo;
   a dashed envelope frame floats out around the photo and shrinks — the photo is far bigger than the envelope */
const {S,T,div,groundProps,scene,camT,camKeys,eio,eo,eback,bump,c01,lerp,GY,PHOTO_URL,SFX}=E2;
const PH={x:360,y:570,w:360,h:420};   // photo rect on screen (phone 310,440 + scr 24,70 + ph 26,60)
scene('sA',[[0,S(3).start,0]],el=>{
 const cam=div('cam','',el);
 div('sky wide','height:1300px',cam);
 div('wide','top:0;height:1300px;background-color:#f6e9d0;background-image:repeating-linear-gradient(180deg,transparent 0 118px,rgba(214,184,150,.55) 118px 124px),repeating-linear-gradient(90deg,transparent 0 296px,rgba(214,184,150,.4) 296px 302px)',cam);
 const w1=div('win','position:absolute;left:110px;top:470px;width:200px;height:320px;border:10px solid #d6b896;border-radius:18px;background:linear-gradient(180deg,#bfe0f5,#e8f4fb)',cam);
 const w2=div('win','position:absolute;left:770px;top:470px;width:200px;height:320px;border:10px solid #d6b896;border-radius:18px;background:linear-gradient(180deg,#bfe0f5,#e8f4fb)',cam);
 const sun=div('','position:absolute;left:210px;top:520px;width:60px;height:60px;border-radius:50%;background:#ffd36b;opacity:.85',cam);
 div('wood wide','height:900px',cam);
 // table-top props so the frame has three layers
 const plant=div('','position:absolute;left:90px;top:'+(GY-150)+'px;width:110px;height:150px',cam,'<svg width="110" height="150" viewBox="0 0 110 150"><path d="M55 92 C40 60 18 52 10 30 C34 34 50 50 55 80 C58 46 74 22 100 14 C94 46 70 62 57 92" fill="#8fb39a" stroke="#3b2a5e" stroke-width="5" stroke-linejoin="round"/><path d="M22 92 H88 L80 146 H30 Z" fill="#d9776a" stroke="#3b2a5e" stroke-width="6" stroke-linejoin="round"/></svg>');
 const cup=div('','position:absolute;left:880px;top:'+(GY-110)+'px;width:120px;height:110px',cam,'<svg width="120" height="110" viewBox="0 0 120 110"><path d="M12 20 H88 Q86 104 50 106 Q14 104 12 20 Z" fill="#8fb7d9" stroke="#3b2a5e" stroke-width="6" stroke-linejoin="round"/><path d="M87 36 Q114 36 110 56 Q106 74 84 68" fill="none" stroke="#3b2a5e" stroke-width="6"/></svg>');
 const props=groundProps(cam,['box','peb'],10);
 const ph=div('phone','',cam);
 const scr=div('scr','',ph);
 div('cap','',scr,'原图 4.2 MB');
 const photo=div('ph','background-image:'+PHOTO_URL,scr);
 const prog=div('prog','',scr), bar=document.createElement('i');prog.appendChild(bar);
 const btn=div('btn','',scr,'发送');
 const ring=div('','display:none;position:absolute;left:206px;top:621px;width:0;height:0;border-radius:50%;border:6px solid #3d7bd9',scr);
 div('notch','',ph);
 // thumb: tip at its top edge (transform-origin 50% 0), rests at the right, presses the button on 「要」
 const thumb=div('thumb','width:110px;height:260px;border-radius:55px 55px 30px 30px;transform-origin:50% 0',cam);
 // dashed envelope frame, drawn over the photo in camera space
 const fr=div('dashenv','left:'+PH.x+'px;top:'+PH.y+'px;width:'+PH.w+'px;height:'+PH.h+'px',cam,
  '<svg width="100%" height="100%" viewBox="0 0 360 420" preserveAspectRatio="none"><rect x="7" y="7" width="346" height="406" rx="18" fill="none" stroke="#f2b632" stroke-width="8" stroke-dasharray="26 18"/><path d="M12 16 L180 214 L348 16" fill="none" stroke="#f2b632" stroke-width="8" stroke-dasharray="26 18" stroke-linecap="round"/></svg>');
 SFX.click.push(T.send);
 const BTN={x:516,y:1131};   // send button centre on screen
 return (t)=>{
  const c=camKeys(t,[[.1,1.8,1.05,540],[S(2).start+.02,.85,1.22,540]],1,540);
  cam.style.transform=camT(c);props.forEach(d=>E2.zf(c,d));E2.zf(c,plant);E2.zf(c,cup);
  sun.style.transform='scale('+(1+.06*Math.sin(t*1.7)).toFixed(3)+')';
  w1.style.opacity=w2.style.opacity=(.92+.08*Math.sin(t*1.3)).toFixed(3);
  // thumb: anticipation (pull back) → press lands on 「要」 → release
  const u=(t-T.send+.42)/.42;                      // 0..1 while the thumb travels in
  const k=u<=0?0:u<1?eio(u):1;
  const pr=(t-T.send)/.4, sq=pr<0?0:pr<.3?eo(pr/.3):1-eio((pr-.3)/.7);
  const tx=lerp(760,BTN.x+6,k), ty=lerp(1020,BTN.y-4,k)+6*Math.sin(t*2.2)*(1-k);
  const back=eio((t-T.send-.14)/.45);                     // after the press the thumb withdraws to its rest pose
  thumb.style.transform='translate('+(tx-55).toFixed(1)+'px,'+ty.toFixed(1)+'px) rotate('+lerp(-32,-24,k).toFixed(1)+'deg) scale('+(1-.06*bump(c01(pr))).toFixed(3)+')';
  if(back>0)thumb.style.transform='translate('+(lerp(BTN.x+6,790,back)-55).toFixed(1)+'px,'+lerp(BTN.y-4,1000,back).toFixed(1)+'px) rotate('+lerp(-24,-34,back).toFixed(1)+'deg)';
  // button squash + ripple
  btn.style.transform='scale('+(1-.12*c01(sq)).toFixed(3)+')';btn.style.background=t>=T.send?'#2f5fae':'#3d7bd9';
  const ru=(t-T.send)/.6;ring.style.display=ru>0&&ru<1?'':'none';
  if(ru>0&&ru<1){const r=40+170*eo(ru);ring.style.width=ring.style.height=2*r+'px';ring.style.marginLeft=ring.style.marginTop=-r+'px';ring.style.opacity=(1-ru).toFixed(3);}
  {const w=360*.36*eio((t-T.send)/(T.sendEnd-T.send));bar.style.width=w.toFixed(1)+'px';bar.style.display=w<3?'none':'';}
  // shot 2: the envelope frame floats out, then shrinks; the photo swells — far too big for it
  const pin=eback((t-T.frame2)/.4), shk=eio((t-T.over2+.1)/.6);
  const fs=pin<=0?0:pin*(1-.5*shk);
  fr.style.display=fs>.01?'':'none';
  if(fs>.01){fr.style.transform='scale('+fs.toFixed(3)+')';fr.style.opacity=Math.min(1,pin).toFixed(3);}
  photo.style.transform='scale('+(1+.04*shk).toFixed(3)+')';
  photo.style.borderColor=shk>.05?'#f2b632':'#3b2a5e';
 };
});
})();

(function(){
/* scene B (shots 3-5): the photo shatters into a glowing 0/1 string, it snaps into pieces, each piece slides into a mouse's
   envelope, the others run off; Bit is knocked about, stares after them, blinks, looks down at its own envelope,
   then holds it up to the light — a 0/1 stretch flows inside — and looks up to the right */
const {S,T,K,div,groundProps,scene,camT,camKeys,eio,eo,ei,eback,bump,c01,lerp,GY,PHOTO_URL,BITS,bits,mkBit,poseBit,runCycle,idleP,FURS,BIT_FUR,SFX}=E2;
const MX=[188,365,542,719,896], SC=1.1, BIT=2;
const SEGS=5, SEG_W=132, STRIP_Y=820;
const segX=i=>542+(i-2)*(SEG_W+14);
const envAt=i=>({x:MX[i]+34*SC,y:GY-62*SC});          // where the satchel envelope sits
const RAISED={x:560,y:GY-260};                        // where Bit holds its envelope up (shots 5-6)
scene('sB',[[S(3).start,S(6).start+E2.XF,0]],el=>{
 const cam=div('cam','',el);
 div('skyo wide','height:1300px',cam);
 const clouds=[[80,300],[700,220],[420,420]].map(([x,y])=>div('cloud','left:'+x+'px;top:'+y+'px',cam));
 div('grass wide','height:900px',cam);
 div('hill','left:-300px;top:'+(GY-260)+'px;width:1700px;height:300px',cam);
 const tree=div('','position:absolute;left:820px;top:'+(GY-250)+'px;width:150px;height:250px',cam,'<svg width="150" height="250" viewBox="0 0 150 250"><rect x="62" y="150" width="26" height="100" fill="#b9814f" stroke="#3b2a5e" stroke-width="5"/><circle cx="75" cy="100" r="70" fill="#a9b88c" stroke="#3b2a5e" stroke-width="5"/><circle cx="40" cy="130" r="38" fill="#a9b88c" stroke="#3b2a5e" stroke-width="5"/><circle cx="112" cy="128" r="40" fill="#a9b88c" stroke="#3b2a5e" stroke-width="5"/></svg>');
 const home=div('host','left:300px;top:'+(GY-60)+'px',cam);home.innerHTML=K.castle.svg('cB',{kind:'home',scale:2});const homeEl=home.firstChild;
 div('road','left:-460px;top:'+(GY-30)+'px;width:2000px;height:90px',cam);
 const props=groundProps(cam,['tuft','peb'],11);
 const glow=div('','position:absolute;left:0;top:0;width:1080px;height:1920px;background:#fffaf0;pointer-events:none',el);
 // light beam for shot 5
 const light=div('light','border-left-width:130px;border-right-width:130px;border-top-width:560px;opacity:0',cam);
 // photo -> strip
 const photo=div('photo','left:190px;top:400px;width:700px;height:470px;background-image:'+PHOTO_URL,cam);
 const segs=[...Array(SEGS)].map((_,i)=>div('tape','left:0;top:0;width:'+SEG_W+'px;height:72px;margin:-36px 0 0 -'+(SEG_W/2)+'px;font-size:36px;box-shadow:0 0 22px rgba(242,182,50,.7)',cam,bits(i,4)));
 const sparks=[...Array(4)].map(()=>div('spark','',cam));
 const mice=MX.map((x,i)=>mkBit(cam,{scale:SC,body:i===BIT?BIT_FUR:FURS[i+1]}));
 // Bit's own envelope, held up to the light
 const eh=div('host','left:'+RAISED.x+'px;top:'+RAISED.y+'px',cam);eh.innerHTML=K.envelope.svg('eB',{scale:1.3});const env=eh.firstChild;
 const flow=div('bitcard','left:'+(RAISED.x-100)+'px;top:'+(RAISED.y-118)+'px;width:200px;height:54px',cam);
 const FLOW=BITS.join('')+BITS.join('');   // the bits that drift through the envelope
 const ring=div('','position:absolute;left:0;top:0;width:110px;height:84px;margin:-42px 0 0 -55px;border-radius:16px;border:6px solid #f2b632',cam);
 SFX.click.push(T.shatter, T.shatter+.12);
 return (t)=>{
  // camera: wide for the burst, push in on Bit for the reaction, closer for the envelope
  const c=camKeys(t,[[T.bump4-.1,.75,1.35,542],[S(5).start+.05,.75,1.6,542]],1,540);
  cam.style.transform=camT(c);props.forEach(d=>E2.zf(c,d));
  clouds.forEach((d,i)=>d.style.transform='translateX('+(14*Math.sin(t*.4+i*2)).toFixed(1)+'px)');
  K.castle.pose(homeEl,{x:0,y:0});
  E2.zf(c,homeEl);clouds.forEach(d=>E2.zf(c,d));E2.zf(c,tree);
  const fl=1-c01((t-S(3).start)/.25);glow.style.display=fl>0?'':'none';glow.style.opacity=(.85*fl).toFixed(3);
  // photo dissolves into the strip between the cut and 「碎」
  const dk=c01((t-S(3).start)/(T.shatter-S(3).start));
  photo.style.display=dk>=1?'none':'';photo.style.opacity=(1-eio(dk)).toFixed(3);
  photo.style.transform='scale('+(1-.25*eio(dk)).toFixed(3)+','+Math.max(.12,1-.85*eio(dk)).toFixed(3)+')';
  const brk=(t-T.shatter)/.3;   // 咔咔: pieces push apart
  segs.forEach((s,i)=>{
   const ap=eio(dk), x0=542+(i-2)*SEG_W, x1=segX(i);
   let x=lerp(x0,x1,eback(brk)), y=STRIP_Y, sc=1, op=ap;
   const fu=(t-T.pack3-i*.06)/.42, e=envAt(i);        // fly into the envelope, staggered, from 「一群」
   if(fu>0){const k=eio(fu);x=lerp(x1,e.x,k);y=lerp(STRIP_Y,e.y,k)-140*bump(c01(fu));sc=1-.85*k;}
   const vis=op>.01&&fu<1;s.style.display=vis?'':'none';
   if(vis){s.style.opacity=op.toFixed(3);s.style.transform='translate('+(x-SEG_W/2).toFixed(1)+'px,'+(y-36).toFixed(1)+'px) scale('+sc.toFixed(3)+') rotate('+(fu>0?-14*bump(c01(fu)):0).toFixed(1)+'deg)';}
  });
  sparks.forEach((d,i)=>{const u=(t-T.shatter-(i>1?.12:0))/.35,x=542+((i%2)*2-1)*(SEG_W/2+6)+(i>1?((i%2)*2-1)*(SEG_W+12):0);
   d.style.display=u>0&&u<1?'':'none';if(u>0&&u<1)d.style.transform='translate('+x.toFixed(1)+'px,'+(STRIP_Y-40*eo(u)).toFixed(1)+'px) scale('+(1-u).toFixed(3)+')';});
  mice.forEach((m,i)=>{
   const seed=i*5+2;let p=K.compose({x:MX[i],tag:'',letter:'none'},idleP(t,seed));
   const pi=(t-T.shatter-.05-Math.abs(i-2)*.05)/.4;p.scale=pi<=0?0:eback(pi);
   const got=(t-T.pack3-i*.06-.38)/.3;if(got>0&&got<1)p=K.compose(p,{squash:.25*bump(got),flap:bump(got)});
   p.headTilt=(p.headTilt||0)-10*bump(c01((t-T.pack3+.2)/.6));
   if(i!==BIT){
    const dir=i<BIT?-1:1, r=(t-T.run3-(Math.abs(i-2)===1?0:.12))/1.3;
    if(r>0){const dist=900*(r<.25?ei(r/.25)*.15:.15+(r-.25)*1.1);
     p=K.compose(p,runCycle(dist/40,1),{lean:6*dir});p.x=MX[i]+dir*(dist-(r<.12?-14*bump(r/.12):0));
     if(r<.12)p.squash=(p.squash||0)+.25*bump(r/.12);
     const edge=dir<0?(p.x-40)/120:(1000-p.x)/120;      // fade out before the rig box leaves the frame
     p.opacity=c01(edge);if(p.opacity<.02)p.tag='';}
   } else {
    // Bit: knocked half round by the others (hop + lean wobble + head sweep), stares after them, blinks twice, looks down
    const b=(t-T.bump4)/.55;
    if(b>0&&b<1){const w=Math.sin(b*Math.PI*3)*(1-b);p=K.compose(p,{y:-46*bump(c01(b*1.4)),squash:.3*bump(c01(b*2))-.15*bump(c01((b-.5)*2)),lean:16*w});}
    const sw=eio((t-T.bump4-.05)/.35)*(1-eio((t-T.down4+.05)/.3));
    p.headTurn=(p.headTurn||0)+.85*sw;p.eyes=(b>0&&b<1)||sw>.4?'wide':'';
    const b2=(t-T.blink4)/.22;if(b2>0&&b2<1)p.blink=Math.max(p.blink||0,bump(b2));
    const b3=(t-T.blink4-.26)/.2;if(b3>0&&b3<1)p.blink=Math.max(p.blink||0,bump(b3));
    const dn=eio((t-T.down4)/.3)*(1-eio((t-T.raise5+.15)/.3));p.headTilt+=16*dn;p.headTurn=(p.headTurn||0)-.35*dn;
    p.envState=dn>.3?'focus':'';
    // shot 5: takes the envelope off its shoulder and holds it up
    const up=eio((t-T.raise5)/.45);p.envShow=1-up;
    const lk=eio((t-T.up5)/.35);p.headTilt-=8*lk;p.headTurn=(p.headTurn||0)+.8*lk;p.eyes=lk>.3?'wide':'';p.mouth=lk>.3?'o':'';
   }
   poseBit(m,p,GY);
  });
  // yellow frame around Bit's satchel while it reads it (shot 4)
  const rw=eio((t-T.down4)/.25)*(1-eio((t-T.raise5+.1)/.3)), e=envAt(BIT);
  ring.style.display=rw>.01?'':'none';ring.style.opacity=rw.toFixed(3);ring.style.transform='translate('+(e.x+3).toFixed(1)+'px,'+(e.y+6).toFixed(1)+'px) scale('+(.9+.1*rw).toFixed(3)+')';
  // raised envelope + light beam + flowing bits (shot 5)
  const ru=(t-T.raise5)/.45, eo1=eback(ru);
  eh.style.display=ru>0?'':'none';
  if(ru>0){K.envelope.pose(env,{x:0,y:0,scale:eo1,flap:1,tag:'',letter:'none'});}
  const lw=eio((t-T.light5)/.4);light.style.display=lw>.01?'':'none';
  if(lw>.01){light.style.opacity=(.6*lw).toFixed(3);light.style.transform='translate(560px,600px) rotate(12deg)';}
  const fk=eio((t-T.light5-.1)/.4);
  flow.style.display=fk>.01?'':'none';
  if(fk>.01){flow.style.opacity=fk.toFixed(3);flow.style.transform='translateY('+(26*(1-fk)).toFixed(1)+'px)';
   flow.textContent=FLOW.slice(Math.floor(t*11)%24,Math.floor(t*11)%24+9);}
 };
});
})();

(function(){
/* scene C (shots 6-7, and the ground under the inset panel in 8-10): Bit tips its envelope, the 0/1 stretch pours out and
   unrolls into a long tape along the ground; a gate appears, the tape slides at it and jams, both ends lift;
   the guard measures the frame and shakes his head */
const {S,T,K,R,div,groundProps,scene,camT,camKeys,eio,eo,ei,eback,bump,c01,lerp,GY,bits,mkBit,poseBit,idleP,BIT_FUR,SFX}=E2;
const RAISED={x:560,y:GY-260};
const PW=128, N=5, X0=60, TH=60, TY=1310;          // tape: 5 parts of 128 px, left edge 60, lying on the floor in front of Bit
const GATE_X=760, GS=1.2, GATE_Y=1340;              // the gate stands on the tape's line, mirrored so its guard is on the right
const partX=i=>X0+i*PW;
const SLIDE=90;                                      // how far the tape pushes into the gate before it jams
scene('sC',[[S(6).start,S(11).start+E2.XF,E2.XF]],el=>{
 const cam=div('cam','',el);
 div('skyo wide','height:1300px',cam);
 const clouds=[[80,300],[700,220],[420,420]].map(([x,y])=>div('cloud','left:'+x+'px;top:'+y+'px',cam));
 div('grass wide','height:900px',cam);
 div('hill','left:-300px;top:'+(GY-260)+'px;width:1700px;height:300px',cam);
 const home=div('host','left:300px;top:'+(GY-60)+'px',cam);home.innerHTML=K.castle.svg('cC',{kind:'home',scale:2});const homeEl=home.firstChild;
 div('road','left:-460px;top:'+(GY-30)+'px;width:2000px;height:90px',cam);
 const props=groundProps(cam,['tuft','peb'],13);
 const tree=div('','position:absolute;left:820px;top:'+(GY-250)+'px;width:150px;height:250px',cam,'<svg width="150" height="250" viewBox="0 0 150 250"><rect x="62" y="150" width="26" height="100" fill="#b9814f" stroke="#3b2a5e" stroke-width="5"/><circle cx="75" cy="100" r="70" fill="#a9b88c" stroke="#3b2a5e" stroke-width="5"/><circle cx="40" cy="130" r="38" fill="#a9b88c" stroke="#3b2a5e" stroke-width="5"/><circle cx="112" cy="128" r="40" fill="#a9b88c" stroke="#3b2a5e" stroke-width="5"/></svg>');
 const bit=mkBit(cam,{scale:1.1,body:BIT_FUR});
 const eh=div('host','left:'+RAISED.x+'px;top:'+RAISED.y+'px',cam);eh.innerHTML=K.envelope.svg('eC',{scale:1.3});const env=eh.firstChild;
 // the tape: five parts that read as one band while flat (inner borders removed)
 const parts=[...Array(N)].map((_,i)=>div('tape','left:0;top:0;width:'+PW+'px;height:'+TH+'px;margin:-'+(TH/2)+'px 0 0 0;font-size:34px;'+
  'border-radius:'+(i===0?'12px 0 0 12px':i===N-1?'0 12px 12px 0':'0')+';'+(i===0?'':'border-left:0;')+(i===N-1?'':'border-right:0;'),cam,bits(i,4)));
 // the slip that pours out of the envelope
 const slip=div('bitcard','left:0;top:0;width:200px;height:54px;margin:-27px 0 0 -100px',cam,bits(0,4));
 const sparks=[0,1].map(()=>div('spark','',cam));
 // gate + guard (host mirrored: the guard stands on the right, clear of Bit)
 const gh=div('host','left:'+GATE_X+'px;top:'+GATE_Y+'px;transform:scaleX(-1)',cam);gh.innerHTML=K.gate.svg('gC',{scale:GS,sign:false});const gate=gh.firstChild;
 SFX.click.push(T.jam7, T.shake7+.1);
 const unroll=i=>T.pour6+.15+i*(T.tapeEnd6-T.pour6-.5)/N;      // part i unrolls here
 return (t)=>{
  // camera: start as close as shot 5 left it, pull back while the slip pours out
  const c=camKeys(t,[[T.open6,.9,1,540]],1.6,542);cam.style.transform=camT(c);props.forEach(d=>E2.zf(c,d));
  clouds.forEach((d,i)=>d.style.transform='translateX('+(14*Math.sin(t*.4+i*2)).toFixed(1)+'px)');
  K.castle.pose(homeEl,{x:0,y:0});
  E2.zf(c,homeEl);clouds.forEach(d=>E2.zf(c,d));E2.zf(c,tree);
  // Bit: holds the envelope, tips it on 「说穿」, then watches the tape run to the right
  const back=eio((t-T.pour6-.35)/.45);              // after the pour Bit slips the envelope back on its shoulder
  let p=K.compose({x:542,tag:'',letter:'none',envShow:back},idleP(t,51));
  const tip=eio((t-T.open6)/.4)*(1-eio((t-T.pour6-.5)/.5));
  p.headTilt=(p.headTilt||0)+12*tip;const watch=eio((t-T.pour6-.2)/.5);p.headTurn=(p.headTurn||0)+.75*watch;p.headTilt=(p.headTilt||0)-6*watch;
  const jamLook=eio((t-T.jam7)/.3);p.headTurn=(p.headTurn||0)+.2*jamLook;p.eyes=jamLook>.3?'wide':'';
  poseBit(bit,p,GY);
  K.envelope.pose(env,{x:0,y:0,scale:1-back,rot:38*tip,flap:1,tag:'',letter:'none'});
  // the slip pours out of the envelope and lands where the tape will start
  const sk=eio((t-T.open6-.1)/.75), land=c01((t-T.open6-.1)/.75);
  slip.style.display=land>0&&land<1?'':'none';
  if(land>0&&land<1){const x=lerp(RAISED.x,X0+PW/2+8,sk), y=lerp(RAISED.y-90,TY,sk)-90*bump(land);
   slip.style.transform='translate('+x.toFixed(1)+'px,'+y.toFixed(1)+'px) scale('+lerp(1,PW/200,sk).toFixed(3)+','+lerp(1,TH/54,sk).toFixed(3)+') rotate('+(20*bump(land)).toFixed(1)+'deg)';}
  // the tape: unrolls part by part, then pushes at the gate and jams (ends lift)
  const sl=eio((t-T.slide7)/(T.jam7-T.slide7)), jk=(t-T.jam7)/.3, jam=jk<=0?0:jk<1?eback(jk):1;
  const out=1-eio((t-T.slide10)/.4);        // fades when the numbered segments take over (shot 10)
  parts.forEach((d,i)=>{
   const u=(t-unroll(i))/.4, a=u<=0?0:u<1?eo(u):1;
   const settle=eio((t-T.jam7-.3)/.5);            // the buckle overshoots on impact, then relaxes
   const bend=(i===0?-16:i===1?-7:i===3?7:i===4?16:0)*(1-.5*settle);
   const x=partX(i)+SLIDE*sl, y=TY-((i===0||i===4)?16*jam*(1-.5*settle):0);
   d.style.display=a>.01&&out>.01?'':'none';
   if(a>.01&&out>.01){d.style.opacity=(out).toFixed(3);
    d.style.transformOrigin=a<1?'0 50%':(i<2?'100% 50%':i>2?'0 50%':'50% 50%');
    d.style.transform='translate('+x.toFixed(1)+'px,'+y.toFixed(1)+'px) rotate('+(bend*jam).toFixed(1)+'deg) scale('+(Math.max(.02,a)*(1-.05*settle)).toFixed(3)+',1)';}
  });
  sparks.forEach((d,i)=>{const u=(t-T.jam7-i*.08)/.35;d.style.display=u>0&&u<1?'':'none';
   if(u>0&&u<1)d.style.transform='translate('+(GATE_X-70-i*30).toFixed(1)+'px,'+(TY-20-i*30-50*eo(u)).toFixed(1)+'px) scale('+(1-u).toFixed(3)+')';});
  // gate: pops in at the start of shot 7, leaf open so the narrow opening shows
  const gi=(t-S(7).start-.1)/.45, gk=(gi<=0?0:gi<1?eback(gi):1)*(1-eio((t-T.slide10)/.4));   // pops out when the segments take over
  gh.style.display=gk>.01?'':'none';
  if(gk>.01){
   const sh=(t-T.shake7)/.55, shk=sh>0&&sh<1?Math.sin(sh*Math.PI*3)*(1-sh):0;
   K.gate.pose(gate,K.compose({scale:gk,swing:-.8*eio((t-S(7).start-.3)/.4),state:t>=T.jam7&&t<S(8).start?'focus':''},E2.idleK(t,61),{headTilt:10*shk,eyes:sh>0&&sh<1?'closed':'',look:-.5}));
   E2.guardPoint(gate,1,E2.win(t,T.measure7-.1,S(8).start+.3,.3));
  }
 };
});
})();

(function(){
/* scene P (shots 8-10): an inset scene cut into the frame — a wardrobe carried to a narrow door jams and sweats;
   it comes apart into boards, each gets a yellow number card, the boards line up at the door;
   match-cut: the boards turn into equal 0/1 segments, the panel closes and the segments drop onto the ground */
const {S,T,K,div,scene,eio,eo,eback,bump,c01,lerp,bits,mkBit,poseBit,runCycle,idleP,FURS,SFX}=E2;
const PX=80, PY=250;                       // panel origin on screen
const FLOOR=560;                           // floor line inside the panel
const WX0=40, WX1=146, WW=260, WH=300, WB=450;   // wardrobe left edge (start / jammed), size, bottom
const BW=52, BH=300, ROWX=i=>220+i*90;     // boards: 52 wide, row positions inside the panel
const SW=166, SH=60, SX=i=>60+i*SW, SY=1310;    // final segments on the ground (screen space)
const MS=.7;
scene('sP',[[T.panel8,S(11).start,0]],el=>{
 const panel=div('panel','',el);
 div('pwall','',panel);
 for(let r=0;r<4;r++)for(let i=0;i<5;i++)div('pbrick','left:'+(20+i*170+(r%2)*85)+'px;top:'+(40+r*120)+'px;width:150px;height:100px',panel);
 div('pg','',panel);
 div('pdoor','',panel);div('pframe','',panel);div('pframe2','',panel);
 const mice=[mkBit(panel,{scale:MS,body:FURS[1]}),mkBit(panel,{scale:MS,body:FURS[3]})];
 // screen-space pieces: the wardrobe, then the boards that become segments, and their number cards
 const ward=div('ward','width:'+WW+'px;height:'+WH+'px;left:0;top:0',el);
 const drops=[0,1,2].map(()=>div('sweat','',el));
 const boards=[...Array(5)].map((_,i)=>({d:div('board','left:0;top:0;width:'+BW+'px;height:'+BH+'px',el),
  s:div('','position:absolute;left:0;top:0;width:160px;height:56px;margin:-28px 0 0 -80px;font-weight:900;font-size:34px;line-height:56px;letter-spacing:3px;text-align:center;color:#3b2a5e;opacity:0',el,bits(i,4))}));
 const cards=[...Array(5)].map((_,i)=>div('ncard','',el,String(i+1)));
 SFX.click.push(T.jam8, T.split9, T.num9, T.morph10);
 const mouseX=k=>k===0?70:700;              // where the two carriers stand after the wardrobe comes apart
 return (t)=>{
  // panel in / out
  const pin=(t-T.panel8)/.35, close=eio((t-T.slide10)/.3);
  const ps=pin<=0?0:pin<1?eback(pin):1;
  panel.style.display=ps>.01&&close<.99?'':'none';
  if(ps>.01&&close<.99){panel.style.transform='scale('+(ps*(1-.25*close)).toFixed(3)+')';panel.style.opacity=(1-close).toFixed(3);}
  // wardrobe: carried in from the left, jams at the door frame, shudders
  const ck=eio((t-T.carry8)/(T.jam8-T.carry8)), wx=lerp(WX0,WX1,ck), jam=(t-T.jam8)/.35, jk=jam<=0?0:jam<1?eback(jam):1;
  const split=t>=T.split9;
  ward.style.display=split?'none':'';
  if(!split){const sh=jam>0&&jam<1.6?Math.sin(jam*Math.PI*5)*(1-c01((jam-.2)/1.4)):0;
   ward.style.transform='translate('+(PX+wx).toFixed(1)+'px,'+(PY+WB-WH).toFixed(1)+'px) scale('+(1-.05*jk*(1-c01((jam-1)/.6))+.02*sh).toFixed(3)+',1)';}
  drops.forEach((d,i)=>{const u=(t-T.sweat8-i*.13)/.7;d.style.display=u>0&&u<1?'':'none';
   if(u>0&&u<1)d.style.transform='translate('+(PX+wx+WW-30-i*34).toFixed(1)+'px,'+(PY+WB-WH+20+i*26+60*eo(u)).toFixed(1)+'px) scale('+(1.1-.4*u).toFixed(3)+')';});
  // carriers: walk in under the wardrobe, push, then step aside once it comes apart
  mice.forEach((m,k)=>{
   const side=eio((t-T.split9-.1-k*.12)/.6);
   const x=lerp(wx+(k?210:50),mouseX(k),side), walking=ck>0&&ck<1, pushing=jam>0&&jam<1.6;
   let p=K.compose({x,tag:'',letter:'none'},idleP(t,70+k));
   if(walking)p=K.compose(p,runCycle(ck*26,1),{lean:5});
   if(pushing)p=K.compose(p,{lean:9+3*Math.sin(t*20),squash:.12,headTilt:-8});
   if(side>0&&side<1)p=K.compose(p,runCycle(side*16,1));
   poseBit(m,p,FLOOR);
  });
  // boards -> row -> segments -> ground
  boards.forEach((b,i)=>{
   const hop=(t-T.split9-i*.05)/.5, hk=hop<=0?0:hop<1?eback(hop):1;
   const mk=(t-T.morph10-i*.05)/.5, mk2=mk<=0?0:mk<1?eio(mk):1;
   const fl=(t-T.slide10)/.32, fk=fl<=0?0:fl<1?eio(fl):1;      // drop to the ground
   const spread=mk2;                                             // spread sideways while morphing, so the segments never overlap
   // stage 1: wardrobe slot -> row; stage 2: morph into a segment; stage 3: fly to the ground
   const x1=lerp(PX+WX1+i*BW+BW/2,PX+ROWX(i),hk), y1=lerp(PY+WB-BH/2,PY+FLOOR-BH/2,hk)-70*bump(c01(hop));
   const x2=lerp(x1,SX(i)+SW/2,spread), y2=lerp(y1,SY,fk)-120*bump(c01(fl));
   const w=lerp(BW,SW,mk2), h=lerp(BH,SH,mk2), rot=180*mk2;
   const vis=t>=T.split9;
   b.d.style.display=vis?'':'none';b.s.style.display=vis?'':'none';
   if(vis){b.d.style.transformOrigin='50% 50%';b.d.style.width=w.toFixed(1)+'px';b.d.style.height=h.toFixed(1)+'px';
    b.d.style.margin=(-h/2).toFixed(1)+'px 0 0 '+(-w/2).toFixed(1)+'px';
    b.d.style.transform='translate('+x2.toFixed(1)+'px,'+y2.toFixed(1)+'px) rotate('+rot.toFixed(1)+'deg)';
    b.d.style.borderRadius=mk2>.5?'12px':'10px';
    b.d.style.background=mk2>.5?'#fff1c7':'#c98a5a';b.d.style.borderColor=mk2>.5?'#f2b632':'#3b2a5e';
    b.s.style.opacity=c01((mk2-.6)/.4).toFixed(3);b.s.style.transform='translate('+x2.toFixed(1)+'px,'+y2.toFixed(1)+'px)';}
   // number card: sticks on at 「贴」, rides the board, ends just above the segment
   const cu=(t-T.num9-i*.08)/.3, ck2=cu<=0?0:cu<1?eback(cu):1;
   const cy=y2-h/2+lerp(20,-25,mk2);
   cards[i].style.display=ck2>.01?'':'none';
   if(ck2>.01){cards[i].style.opacity=Math.min(1,ck2).toFixed(3);
    cards[i].style.transform='translate('+x2.toFixed(1)+'px,'+cy.toFixed(1)+'px) scale('+ck2.toFixed(3)+') rotate('+(-8+8*fk).toFixed(1)+'deg)';}
  });
 };
});
})();

(function(){
/* scene E (shots 11-13): each 0/1 segment rolls up and slides into a mouse's envelope, the mice shoulder them one by one
   and the number shows on the envelope corner; push in on Bit — the card 数据包 packet hangs at its envelope, Bit puffs
   its chest; then the group huddles, the nickname 派克队 floats up and every tail swishes together */
const {S,T,K,R,div,groundProps,scene,camT,camKeys,eio,eo,eback,bump,c01,lerp,GY,bits,mkBit,poseBit,runCycle,idleP,FURS,BIT_FUR,XF,HUD,$,SFX}=E2;
const MX=[166,318,470,622,774], SC=.95, BIT=2;
const SW=166, SH=60, SX=i=>60+i*SW, SY=1310;          // segments as scene P left them
const satAt=i=>({x:MX[i]+46*SC,y:GY-50*SC});            // satchel envelope centre
const cardAt=i=>({x:MX[i]+82*SC,y:GY-68*SC});           // number card on the envelope corner
const HX=i=>470+(i-2)*120;                              // huddled positions (shot 13)
scene('sE',[[S(11).start,S(14).start+E2.XF,0]],el=>{
 const cam=div('cam','',el);
 div('skyo wide','height:1300px',cam);
 const clouds=[[80,300],[700,220],[420,420]].map(([x,y])=>div('cloud','left:'+x+'px;top:'+y+'px',cam));
 div('grass wide','height:900px',cam);
 div('hill','left:-300px;top:'+(GY-260)+'px;width:1700px;height:300px',cam);
 const home=div('host','left:300px;top:'+(GY-60)+'px',cam);home.innerHTML=K.castle.svg('cE',{kind:'home',scale:2});const homeEl=home.firstChild;
 div('road','left:-460px;top:'+(GY-30)+'px;width:2000px;height:90px',cam);
 const props=groundProps(cam,['tuft','peb'],15);
 const tree=div('','position:absolute;left:820px;top:'+(GY-250)+'px;width:150px;height:250px',cam,'<svg width="150" height="250" viewBox="0 0 150 250"><rect x="62" y="150" width="26" height="100" fill="#b9814f" stroke="#3b2a5e" stroke-width="5"/><circle cx="75" cy="100" r="70" fill="#a9b88c" stroke="#3b2a5e" stroke-width="5"/><circle cx="40" cy="130" r="38" fill="#a9b88c" stroke="#3b2a5e" stroke-width="5"/><circle cx="112" cy="128" r="40" fill="#a9b88c" stroke="#3b2a5e" stroke-width="5"/></svg>');
 const mice=MX.map((x,i)=>mkBit(cam,{scale:SC,body:i===BIT?BIT_FUR:FURS[i+1]}));
 const segs=[...Array(5)].map((_,i)=>div('tape','left:0;top:0;width:'+SW+'px;height:'+SH+'px;margin:-'+(SH/2)+'px 0 0 -'+(SW/2)+'px;font-size:34px',cam,bits(i,4)));
 const cards=[...Array(5)].map((_,i)=>div('ncard','width:44px;height:44px;margin:-22px 0 0 -22px;font-size:26px;line-height:34px',cam,String(i+1)));
 [0,1,2,3,4].forEach(i=>SFX.click.push(T.roll11+i*.08));
 SFX.click.push(T.pk12);
 return (t)=>{
  // camera: wide, push in on Bit for the packet card, back out for the team
  // shot 12 is a close-up on Bit; shot 13 cuts back to the wide shot of the whole team
  const c=t<S(13).start?camKeys(t,[[T.push12,1.0,1.35,470]],1,540):{s:1,cx:540};cam.style.transform=camT(c);props.forEach(d=>E2.zf(c,d));
  clouds.forEach((d,i)=>d.style.transform='translateX('+(14*Math.sin(t*.4+i*2)).toFixed(1)+'px)');
  K.castle.pose(homeEl,{x:0,y:0});
  homeEl.querySelector('[data-part="plateText"]').style.opacity=c01((t-(S(11).start+XF))/0.15).toFixed(3);
  E2.zf(c,homeEl);clouds.forEach(d=>E2.zf(c,d));E2.zf(c,tree);
  const hud=eio((t-T.huddle13)/.6);                   // shot 13: the group closes up
  const mx=i=>lerp(MX[i],HX(i),hud);                  // where mouse i stands now (the cards ride along)
  mice.forEach((m,i)=>{
   const seed=i*4+31, pi=(t-S(11).start-.05-i*.09)/.35;
   let p=K.compose({x:mx(i),tag:' ',letter:'none',flap:t<T.env11+i*.08?1:1-eio((t-T.env11-i*.08)/.3)},idleP(t,seed));
   p.scale=pi<=0?0:eback(pi);
   const roll=(t-T.roll11-i*.08)/.4, got=roll>=1;
   const take=(t-T.take11-i*.08)/.4;if(take>0&&take<1)p=K.compose(p,{y:-26*bump(take),squash:.22*bump(take),headTilt:-8*bump(take)});
   if(i===BIT){ // Bit steps forward and puffs its chest under the 数据包 card
    const fwd=eio((t-T.push12)/.5)*(1-eio((t-S(13).start)/.5));
    p.scale=(pi<=0?0:eback(pi))*(1+.42*fwd);
    const pf=(t-T.puff12)/1.1;if(pf>0&&pf<1)p=K.compose(p,R.puffChest(pf));
    p.envState=t>=T.pk12-.15&&t<S(13).start?'focus':'';
   }
   // the others step out of the close-up so the packet card can sit on Bit's envelope
   if(i!==BIT)p.opacity=t<S(13).start?1-eio((t-T.push12+.05)/.3):1;
   // tails: curled up behind the body, then one unison swish on 「派克队」
   const sw=bump(c01((t-T.tail13)/.55));
   p.tailPhase=40+.25*(p.tailPhase||0)+34*sw;
   poseBit(m,p,GY);
  });
  segs.forEach((d,i)=>{
   const roll=(t-T.roll11-i*.08)/.4, k=roll<=0?0:roll<1?eio(roll):1, a=satAt(i);
   const vis=k<1;d.style.display=vis?'':'none';
   if(vis){const x=lerp(SX(i)+SW/2,a.x,k), y=lerp(SY,a.y,k)-60*bump(c01(roll));
    d.style.transform='translate('+x.toFixed(1)+'px,'+y.toFixed(1)+'px) scale('+lerp(1,.3,k).toFixed(3)+','+lerp(1,.75,k).toFixed(3)+') rotate('+(14*k).toFixed(1)+'deg)';}
  });
  cards.forEach((d,i)=>{
   const c0={x:SX(i)+SW/2,y:SY-SH/2-25}, c1={x:mx(i)+82*SC,y:GY-68*SC};
   const gone=c01((t-T.roll11-i*.08+.32)/.14), back=eio((t-T.env11-i*.08)/.25);   // leaves with the segment, pops onto the envelope corner
   const k=back, x=lerp(c0.x,c1.x,k), y=lerp(c0.y,c1.y,k)-40*bump(c01((t-T.env11-i*.08)/.25));
   d.style.transform='translate('+x.toFixed(1)+'px,'+y.toFixed(1)+'px) rotate('+(-8+8*k).toFixed(1)+'deg)';
   d.style.opacity=(t<S(13).start?(1-gone+back)*(1-eio((t-T.push12+.05)/.3)):1).toFixed(3);
  });
 };
});
// HUD: the packet card on Bit's envelope (shot 12) and the team nickname (shot 13)
HUD.push(t=>{
 const pk=$('pk'),q=$('pkq'),a=E2.win(t,T.pk12-.15,S(13).start,.25),b=E2.win(t,T.nick13-.1,S(14).start,.25);
 pk.hidden=a<=.01;pk.style.opacity=a.toFixed(3);pk.style.transform='translate(560px,1150px) translateY('+(18*(1-eo(a))).toFixed(1)+'px)';
 q.hidden=b<=.01;q.style.opacity=b.toFixed(3);q.style.transform='translate(400px,930px) scale('+(.9+.1*eback(b)).toFixed(3)+')';
});
})();

(function(){
/* scene F (shots 14-15 and 17): top-down map. The team leaves the home castle, splits at the fork into three groups
   heading for three different gates; the middle gate flashes yellow and its guard points left, the mice behind it turn
   left; later they pass the gates, cross a bridge, round a bend — one stops to catch its breath */
const {S,T,K,div,scene,eio,eo,eback,bump,c01,lerp,XF,FURS,BIT_FUR,SFX}=E2;
const HOME=[540,1300], SITE=[540,560];
const GATES=[[220,880],[540,860],[840,880]], GS=.9;
const RD=GATES.map((g,i)=>[{from:HOME,to:g,bend:i===1?0:(i===0?60:-60)},{from:g,to:SITE,bend:i===1?0:(i===0?60:-60)}]);
const SIDE={from:GATES[1],to:null,bend:-40};
SIDE.to=(()=>{const q=K.road.at(RD[0][1],.45);return [q.x,q.y];})();
const SIDE_L=1.0;
// five mice: two on the middle road (they will be sent left), one on the left, two on the right
const MICE=[{road:0,lane:0,fur:FURS[1]},{road:1,lane:0,fur:FURS[2]},{road:1,lane:1,fur:BIT_FUR},{road:2,lane:0,fur:FURS[4]},{road:2,lane:1,fur:FURS[5]}];
const SPD=[1.0,.9,1.05,.95,1.1], V1=.256, V2=.85;
function pathPt(road,k){const seg=RD[road][k<1?0:1], u=k<1?k:k-1;return K.road.at(seg,c01(u));}
const dep=k=>T.go14+.05+MICE[k].lane*.18+MICE[k].road*.05;
const sAt16=k=>(S(16).start-dep(k))*V1*SPD[k];
scene('sF',[[S(14).start,S(16).start+XF,XF],[S(17).start,S(18).start+XF,XF]],el=>{
 div('mapg','',el);
 const patches=[[200,420,180],[930,600,150],[220,1520,200],[900,1380,170],[540,1660,230]].map(([x,y,r])=>div('patch','left:'+(x-r)+'px;top:'+(y-r)+'px;width:'+2*r+'px;height:'+2*r+'px',el));

 // trees and bushes below the subtitle so the bottom of the map is not bare
 [[150,1560,120],[310,1720,90],[820,1660,110],[950,1520,90],[540,1790,130],[100,1840,80],[1000,1820,70]].forEach(([x,y,r])=>div('tree','left:'+(x-r)+'px;top:'+(y-r)+'px;width:'+2*r+'px;height:'+2*r+'px',el));
 const roads=RD.flat().concat([SIDE]).map((r,i)=>{const h=div('wo','',el);h.innerHTML=K.road.svg('rF'+i,{width:46});return h.firstChild;});
 const br=div('bridge','',el);                       // bridge on the middle road, above the gate
 const bp=K.road.at(RD[1][1],.5);br.style.transform='translate('+bp.x.toFixed(1)+'px,'+bp.y.toFixed(1)+'px) rotate(90deg)';
 const vh=div('wo','left:'+HOME[0]+'px;top:'+(HOME[1]+70)+'px',el);vh.innerHTML=K.castle.svg('hF',{kind:'home',scale:1.05});const home=vh.firstChild;
 const sh=div('wo','left:'+SITE[0]+'px;top:'+(SITE[1]+30)+'px',el);sh.innerHTML=K.castle.svg('sF',{kind:'site',scale:.8});const site=sh.firstChild;
 const gates=GATES.map((g,i)=>{const h=div('wo','left:'+g[0]+'px;top:'+(g[1]+40)+'px',el);h.innerHTML=K.gate.svg('gF'+i,{scale:GS,sign:false,guard:i===1});return h.firstChild;});
 const arrow=div('arrow','',el,'<svg width="150" height="70" viewBox="0 0 150 70" style="position:absolute;left:-150px;top:-35px"><path d="M140 35 H40" stroke="#f2b632" stroke-width="16" stroke-linecap="round"/><path d="M52 8 L14 35 L52 62 Z" fill="#f2b632" stroke="#3b2a5e" stroke-width="5" stroke-linejoin="round"/></svg>');
 const dots=MICE.map(m=>{const d=div('mm','',el);d.innerHTML='<svg width="64" height="64" viewBox="-32 -32 64 64" style="position:absolute;left:-32px;top:-32px;overflow:visible;transform:scale(1.35)"><path d="M-10 18 Q-18 34 -8 40" stroke="#e69aae" stroke-width="5" fill="none" stroke-linecap="round"/><ellipse rx="17" ry="22" fill="'+m.fur+'" stroke="#3b2a5e" stroke-width="4"/><circle cx="-13" cy="-16" r="9" fill="'+m.fur+'" stroke="#3b2a5e" stroke-width="3.5"/><circle cx="13" cy="-16" r="9" fill="'+m.fur+'" stroke="#3b2a5e" stroke-width="3.5"/><rect x="-11" y="-2" width="22" height="15" rx="3" fill="#fffaf0" stroke="#3b2a5e" stroke-width="3"/><circle cy="-24" r="3.5" fill="#e5708f"/></svg>';return d;});
 SFX.click.push(T.point15);
 return (t)=>{
  const u0=S(14).start;
  RD.flat().forEach((r,i)=>K.road.pose(roads[i],Object.assign({progress:eio((t-u0-.1-(i%2)*.25-Math.floor(i/2)*.08)/.7),dash:t,state:''},r)));
  K.road.pose(roads[6],Object.assign({progress:eio((t-T.point15)/.45),dash:t,state:t<S(17).start?'focus':''},SIDE));
  K.castle.pose(home,{flagWave:t});K.castle.pose(site,{flagWave:t});
  {const fo=c01((t-u0-XF)/.2).toFixed(3);site.querySelector('[data-part="flagText"]').style.opacity=fo;home.querySelector('[data-part="plateText"]').style.opacity=fo;}
  gates.forEach((g,i)=>{const focus=i===1&&t>=T.gate15-.05&&t<S(16).start;
   K.gate.pose(g,K.compose({state:focus?'focus':'',swing:i===1?-eio((t-T.point15)/.35)*.8:0},E2.idleK(t,20+i),focus?{headTilt:-8,bob:.6*bump(c01((t-T.point15)/.4))}:null));
   if(i===1)E2.guardPoint(g,-1,E2.win(t,T.point15-.15,S(16).start+.4,.3));});
  const aw=E2.win(t,T.point15-.05,S(16).start+.2,.2);arrow.style.display=aw>.01?'':'none';
  arrow.style.opacity=aw.toFixed(3);arrow.style.transform='translate('+(GATES[1][0]-90-14*Math.sin(t*8)).toFixed(1)+'px,'+(GATES[1][1]-150).toFixed(1)+'px) scale('+(.7+.3*eback(aw)).toFixed(3)+')';
  dots.forEach((d,k)=>{const m=MICE[k];
   // progress along the path: steady until the split-pane shot, then a faster leg through the gates
   let s=t<S(17).start?(t-dep(k))*V1*SPD[k]:sAt16(k)+(t-S(17).start)*V2*SPD[k];
   if(k===3)s-=.3*eio((t-S(17).start-.25)/.4);              // one mouse stops at the bend to catch its breath
   if(s<=0){d.style.display='none';return;}
   const redirect=m.road===1;                              // the two on the middle road are sent left at the gate
   const lim=redirect?1+SIDE_L+.55:2;s=Math.min(s,lim);
   let p;
   if(redirect&&s>1){const u=(s-1)/SIDE_L;p=u<1?K.road.at(SIDE,u):pathPt(0,1.45+(s-1-SIDE_L));}
   else p=pathPt(m.road,s);
   const arrive=s>=lim;d.style.display=arrive?'none':'';
   if(!arrive){const hop=1+.08*Math.abs(Math.sin(s*40));d.style.transform='translate('+p.x.toFixed(1)+'px,'+p.y.toFixed(1)+'px) rotate('+(p.angle+90).toFixed(1)+'deg) scale('+(.95*hop).toFixed(3)+')';}
  });
  patches.forEach((d,i)=>d.style.opacity=(.45+.12*Math.sin(t*.9+i)).toFixed(3));
 };
});
})();

(function(){
/* scene G (shot 16): three stacked panes, one mouse per lane, each on its own path; they cannot see each other.
   A yellow frame sweeps down the panes and each mouse looks down at the number on its own envelope */
const {S,T,K,div,scene,eio,eo,bump,c01,lerp,mkBit,poseBit,runCycle,idleP,FURS,BIT_FUR,XF}=E2;
const PANES=[{y:240,tag:'1',fur:FURS[1],sp:1.0,bg:'#c3cfa9'},{y:620,tag:'3',fur:BIT_FUR,sp:.82,bg:'#d5dfbd'},{y:1000,tag:'5',fur:FURS[5],sp:.9,bg:'#e6d8ae'}];
const PH=340, MS=.78;
const lookT=i=>S(16).start+.55+i*.85;      // each mouse glances at its number in turn
scene('sG',[[S(16).start,S(17).start+XF,XF]],el=>{
 div('','position:absolute;left:0;top:0;width:1080px;height:1920px;background:#f8ecd6',el);
 const lanes=PANES.map((P,i)=>{
  const pane=div('pane','top:'+P.y+'px;height:'+PH+'px;background:'+P.bg,el);
  div('','position:absolute;left:0;top:0;width:1000px;height:200px;background:linear-gradient(180deg,#dfeaf3,'+P.bg+')',pane);
  const trees=[...Array(6)].map((_,k)=>div('tree','left:'+(k*170)+'px;top:'+(90+(k%2)*30)+'px;width:'+(90+(k%3)*20)+'px;height:'+(90+(k%3)*20)+'px',pane));
  const road=div('road2','top:'+(PH-110)+'px',pane);div('dash','',road);
  const m=mkBit(pane,{scale:MS,body:P.fur});
  const card=div('ncard','width:44px;height:44px;margin:-22px 0 0 -22px;font-size:26px;line-height:34px',pane,P.tag);
  return {pane,trees,road,m,card,P,i};});
 const focus=div('','position:absolute;left:34px;width:1012px;height:352px;border-radius:30px;border:8px solid #f2b632;pointer-events:none',el);
 div('','position:absolute;left:0;top:'+(PANES[2].y+PH+30)+'px;width:1080px;height:'+(1920-PANES[2].y-PH-40)+'px;background:#c3cfa9;border-top:10px solid #a9b88c',el);
 E2.groundProps(el,['env','box','peb'],7);   // props on the ground below the subtitle
 return (t)=>{
  const u=t-S(16).start;
  // the yellow frame steps down the three panes
  const fi=u<.45?0:u<1.3?0:u<2.15?1:2;
  focus.style.top=(PANES[fi].y-6)+'px';
  lanes.forEach(L=>{const P=L.P, d=u*260*P.sp;
   L.trees.forEach((tr,k)=>{let x=((k*170-d*.6)%870+870)%870;tr.style.transform='translateX('+(x-k*170).toFixed(1)+'px)';});
   L.road.firstChild.style.transform='translateX('+(-(d%80)).toFixed(1)+'px)';
   let p=K.compose({x:460+30*Math.sin(u*1.3+L.i),tag:' ',letter:'none'},runCycle(d/30,1),idleP(t,40+L.i));
   const lk=bump(c01((t-lookT(L.i))/.8));p.headTilt=(p.headTilt||0)+14*lk;p.headTurn=(p.headTurn||0)+.4*lk;p.envState=lk>.3?'focus':'';
   p.tailPhase=40+.25*(p.tailPhase||0);
   poseBit(L.m,p,PH-60);
   L.card.style.transform='translate('+(p.x+82*MS).toFixed(1)+'px,'+(PH-60-68*MS).toFixed(1)+'px) scale('+(1+.25*lk).toFixed(3)+')';
  });
 };
});
})();

(function(){
/* scene I (shots 18-21): in front of the big castle. The mice burst in out of order (5 2 4 1 3) and their numbers light up;
   they line up by number, the envelopes open and the 0/1 stretches hang in the air; the stretches join into one tape,
   the tape turns back into the photo (green); cheer + ding, the camera pulls back and the 网站 flag rises */
const {S,T,K,R,div,groundProps,scene,camT,camKeys,eio,eo,eback,bump,c01,lerp,win,GY,PHOTO_URL,bits,mkBit,poseBit,runCycle,idleP,FURS,BIT_FUR,XF,SFX}=E2;
const ARR=[5,2,4,1,3];                                   // arrival order (packet numbers)
const SLOT=n=>470+(n-3)*155;                            // sorted slot for packet n
const MESS={};ARR.forEach((n,k)=>MESS[n]=SLOT(k+1));     // land left to right in arrival order
const FUR={1:FURS[1],2:FURS[2],3:BIT_FUR,4:FURS[4],5:FURS[5]};
const TAPE_Y=495, PH=[700,470], PY=230, HOVER=880;
const arrT=k=>T.arr18+.15+k*((T.mess18-T.arr18)/4.2);
const SORT_D=.5, sortT=n=>T.sort19-.05+(n-1)*.04, SORTED=sortT(5)+SORT_D;
const openT=n=>T.open19-.2+(n-1)*.06;
let ORDER_AT=()=>[];
scene('sI',[[S(18).start,S(22).start+XF,XF]],el=>{
 const cam=div('cam','',el);
 div('skyo wide','height:1300px',cam);
 const clouds=[[60,240],[760,330],[400,150]].map(([x,y])=>div('cloud','left:'+x+'px;top:'+y+'px',cam));
 div('grass wide','height:900px',cam);
 groundProps(cam,['tuft','env','peb'],12);
 const ch=div('host','left:540px;top:'+(GY-40)+'px',cam);ch.innerHTML=K.castle.svg('cI',{kind:'site',scale:1.3});const castle=ch.firstChild, flag=castle.querySelector('[data-part="flag"]');
 div('road','left:-460px;top:'+(GY-30)+'px;width:2000px;height:90px',cam);
 const pieces=[1,2,3,4,5].map(n=>div('tape','left:0;top:0;width:140px;height:80px;margin:-40px 0 0 -70px;font-size:36px',cam,bits(n-1,4)));
 const photo=div('photo','left:'+(540-PH[0]/2)+'px;top:'+PY+'px;width:'+PH[0]+'px;height:'+PH[1]+'px;background-image:'+PHOTO_URL,cam);
 const rays=div('','position:absolute;left:540px;top:'+(PY+PH[1]/2)+'px;width:0;height:0',cam);
 const rayEls=[...Array(12)].map(()=>div('ray','',rays));
 const mice={},nbs={},cards={};
 [1,2,3,4,5].forEach(n=>{mice[n]=mkBit(cam,{scale:.95,body:FUR[n]});
  nbs[n]=div('nb','width:72px;height:72px;margin:-36px 0 0 -36px;line-height:62px;font-size:40px',cam,String(n));
  cards[n]=div('ncard','width:44px;height:44px;margin:-22px 0 0 -22px;font-size:26px;line-height:34px',cam,String(n));});
 SFX.ding.push(T.cheer21+.05);
 ARR.forEach((n,k)=>SFX.click.push(arrT(k)+.32));
 ORDER_AT=t=>{if(t>=SORTED)return [1,2,3,4,5];return ARR.filter((n,k)=>t>=arrT(k)+.3);};
 return (t)=>{
  const c=camKeys(t,[[T.cheer21+.1,1.0,.9,540]],1,540);cam.style.transform=camT(c);
  clouds.forEach((d,i)=>d.style.transform='translateX('+(14*Math.sin(t*.4+i*2)).toFixed(1)+'px)');
  K.castle.pose(castle,{flagWave:t,state:t>=T.photo20?'ok':'',gateOpen:t<T.sort19?1:0});
  // the flag steps aside while the stretches fly up, then rises on the cheer
  const fk=eio((t-T.cheer21)/.5), hide=c01(1-c01((t-openT(1)+.1)/.2)+c01((t-T.photo20-.3)/.3));
  flag.style.opacity=(hide*(.35+.65*fk)).toFixed(3);
  flag.setAttribute('transform','translate(3,'+(-416+70*(1-fk)).toFixed(1)+')');
  const tapeK=eio((t-T.join20)/.45), flipK=c01((t-T.photo20+.05)/.5);
  [1,2,3,4,5].forEach(n=>{
   const k=ARR.indexOf(n), a=(t-arrT(k))/.55, seed=n*7;
   const gx=540, mx=MESS[n], sx=SLOT(n);
   let x=a<=0?gx:lerp(gx,mx,eo(a)), y=0;
   const sk=(t-sortT(n))/SORT_D, moves=Math.abs(sx-mx)>1;if(sk>0)x=lerp(mx,sx,eio(sk));
   let p=K.compose({x,tag:' ',letter:'none'},idleP(t,seed));
   p.scale=a<=0?0:Math.min(1,.4+.6*eo(a*1.6));
   if(a>0&&a<1)p=K.compose(p,runCycle(a*18,1-a),{lean:(mx<gx?-1:1)*8*(1-a)});
   const land=(t-arrT(k)-.5)/.25;if(land>0&&land<1)p=K.compose(p,{squash:.3*bump(land)});
   if(sk>0&&sk<1&&moves)p=K.compose(p,{y:-(sx>mx?110:30)*bump(sk),lean:(sx>mx?8:-8)});   // right-movers hop over, left-movers duck under
   const op=(t-openT(n))/.3;p.flap=c01(op*1.5);p.envState=t>=openT(n)&&t<T.photo20?'focus':'';
   const ch2=(t-T.cheer21-(n%2)*.08)/1.1;if(ch2>0&&ch2<1)p=K.compose(p,R.cheer(ch2,2));
   if(t>=T.photo20)p.eyes='happy';
   p.tailPhase=40+.25*(p.tailPhase||0);
   if(Math.abs(x-540)>720)p.opacity=0;
   poseBit(mice[n],p,GY);
   // number badge above the head: fixed height above the ground, follows the mouse in x only
   const bw=win(t,arrT(k)+.15,T.join20+.1,.2)*(Math.abs(x-540)<720?1:0), bd=nbs[n], pulse=1+.18*bump(c01((t-T.nb18)/.4));
   bd.style.display=bw>.01?'':'none';
   if(bw>.01){bd.style.opacity=bw.toFixed(3);bd.style.transform='translate('+x.toFixed(1)+'px,'+(GY-290+(sk>0&&sk<1&&moves?(sx>mx?-130:0)*bump(sk):0)).toFixed(1)+'px) scale('+((.8+.2*eback(bw))*pulse).toFixed(3)+')';
    bd.style.borderColor=t>=SORTED?'#3f9a5f':'#f2b632';bd.style.background=t>=SORTED?'#d7f0d9':'#fff1c7';}
   // the number card rides on the envelope corner
   const cd=cards[n];cd.style.display=a>0?'':'none';
   if(a>0)cd.style.transform='translate('+(x+78).toFixed(1)+'px,'+(GY-65+(p.y||0)).toFixed(1)+'px)';
   // the stretch rises out of the envelope, hangs in the air, then joins the tape
   const pu=eio((t-openT(n)-.15)/.45), pd=pieces[n-1];
   const ex=SLOT(n)+38, ey=GY-90, tx=540+(n-3)*140;
   const px=lerp(lerp(ex,SLOT(n),pu),tx,tapeK), py=lerp(lerp(ey,HOVER,pu),TAPE_Y,tapeK);
   const pv=pu>.01&&flipK<.5;pd.style.display=pv?'':'none';
   if(pv){pd.style.opacity=(pu*(1-c01(flipK*2))).toFixed(3);pd.style.transform='translate('+px.toFixed(1)+'px,'+py.toFixed(1)+'px) scale('+(lerp(.5,1,pu)).toFixed(3)+','+Math.max(.05,1-2*flipK).toFixed(3)+')';pd.style.borderRadius=tapeK>.9?'0':'10px';}
  });
  // flip: the tape squashes flat, the photo grows back, the border turns green
  const pv=flipK>.5;photo.style.display=pv?'':'none';
  if(pv){const f2=(flipK-.5)*2;photo.style.transform='scale('+(.95+.05*eback(f2)).toFixed(3)+','+Math.max(.05,eback(f2)).toFixed(3)+')';photo.style.borderColor='#3f9a5f';
   const g=1+.04*bump(c01((t-T.cheer21)/.5));photo.style.boxShadow='0 0 0 '+(10*g).toFixed(1)+'px rgba(63,154,95,.25)';}
  const du=(t-T.cheer21-.05)/.8;rays.style.display=du>0&&du<1?'':'none';
  if(du>0&&du<1)rayEls.forEach((r,i)=>{r.style.transform='rotate('+(i*30)+'deg) translateY('+(-PH[1]/2-30-120*eo(du)).toFixed(1)+'px) scaleY('+(1-du).toFixed(3)+')';r.style.opacity=(1-du).toFixed(3);});
 };
});
E2.state=t=>({order:ORDER_AT(t)});
})();

(function(){
/* scene J (shot 22): the term card 分组交换 + a mini replay (tape cut → mice scatter → tape rejoined).
   scene K (shot 23): one gate on the map, the left road turns red and breaks, the guard swings from left to right,
   the mice behind it take the road that is still open */
const {S,T,K,div,scene,eio,eo,eback,bump,c01,lerp,win,XF,FURS,BIT_FUR,HUD,$,SFX}=E2;
scene('sJ',[[S(22).start,S(23).start+XF,XF]],el=>{
 div('','position:absolute;left:0;top:0;width:1080px;height:1920px;background:#f8ecd6',el);
 const blobs=[[330,420,300,'#ffe1bd'],[770,1100,280,'#fbd6c6'],[300,1600,260,'#f6dcc0']].map(([x,y,r,c])=>div('','position:absolute;left:'+(x-r)+'px;top:'+(y-r)+'px;width:'+2*r+'px;height:'+2*r+'px;border-radius:50%;background:radial-gradient(circle,'+c+' 0%,'+c+' 45%,rgba(248,236,214,0) 70%)',el));
 div('','position:absolute;left:-460px;top:1300px;width:2000px;height:700px;background:#ecc58f repeating-linear-gradient(180deg,transparent 0 90px,#e0b57c 90px 96px);border-top:10px solid #d9a86c',el);
 E2.groundProps(el,['env','box'],5);
 return t=>{blobs.forEach((b,i)=>b.style.transform='scale('+(1+.05*Math.sin(t*.9+i)).toFixed(3)+')');};
});
// replay panel: three mini panels inside #replay
const rp=$('replay'), minis=[0,1,2].map(i=>div('mini','left:'+(i*250)+'px',rp));
[1,2].forEach(i=>div('arr','left:'+(i*250-11)+'px',rp));
const segs=[0,1,2].map(i=>[...Array(4)].map(k=>div('segm','width:46px',minis[i])));
// middle panel: four mice, each carrying one envelope, scatter on separate paths
const miceR=[...Array(4)].map((_,k)=>E2.mkBit(minis[1],{scale:.5,body:FURS[k+1]}));
HUD.push(t=>{
 const cw=win(t,T.card22-.3,S(23).start+.15,.3),card=$('card');
 card.hidden=cw<=.01;card.style.opacity=cw.toFixed(3);card.style.transform='translateY('+(30*(1-eo(cw))).toFixed(1)+'px) scale('+(.92+.08*eback(cw)).toFixed(3)+')';
 const rw=win(t,T.rp22a-.1,S(23).start+.15,.3);rp.hidden=rw<=.01;rp.style.opacity=rw.toFixed(3);
 if(rw<=.01)return;
 const k1=eio((t-T.rp22a)/.5), k2=eio((t-T.rp22b)/.6), k3=eio((t-T.rp22c)/.6);
 segs[0].forEach((s,k)=>{s.style.left=(25+k*(46+12*k1)-18*k1)+'px';s.style.top='137px';s.style.borderColor=k1>.5?'#f2b632':'#3d7bd9';s.style.background=k1>.5?'#fff1c7':'#dbe8fb';});
 segs[1].forEach((s,k)=>{const a=[-60,-20,25,65][k];s.style.left=(102+(k-1.5)*30*(1-k2)+70*Math.cos(a*Math.PI/180)*k2-23)+'px';s.style.top=(137+90*Math.sin(a*Math.PI/180)*k2)+'px';s.style.opacity=(.0).toFixed(3);});
 miceR.forEach((m,k)=>{const dx=[-80,80,-80,80][k],dy=[-75,-75,40,40][k];let p=K.compose({x:125+dx*k2,tag:' ',letter:'none',envShow:1},E2.runCycle(k2*14+k,k2<1?1:0));p.opacity=k2>.02?1:0;p.tailPhase=-45;E2.poseBit(m,p,250+dy*k2);});
 segs[2].forEach((s,k)=>{s.style.left=(31+k*46)+'px';s.style.top=(137+(k%2?-60:60)*(1-k3))+'px';s.style.opacity=(.3+.7*k3).toFixed(3);s.style.borderRadius=k3>.95?'0':'6px';s.style.borderColor=k3>.95?'#3f9a5f':'#3d7bd9';s.style.background=k3>.95?'#d7f0d9':'#dbe8fb';});
});
/* scene K */
const G=[540,960], A=[540,1400], SITE=[540,470];
scene('sK',[[S(23).start,S(24).start+XF,XF]],el=>{
 div('mapg','',el);
 const patches=[[200,620,170],[890,900,150],[215,1500,190],[900,1480,170]].map(([x,y,r])=>div('patch','left:'+(x-r)+'px;top:'+(y-r)+'px;width:'+2*r+'px;height:'+2*r+'px',el));

 // trees and bushes below the subtitle so the bottom of the map is not bare
 [[150,1560,120],[310,1720,90],[820,1660,110],[950,1520,90],[540,1790,130],[100,1840,80],[1000,1820,70]].forEach(([x,y,r])=>div('tree','left:'+(x-r)+'px;top:'+(y-r)+'px;width:'+2*r+'px;height:'+2*r+'px',el));
 const roads=[{from:A,to:G,bend:0},{from:G,to:[300,700],bend:60},{from:[300,700],to:SITE,bend:20},{from:G,to:[780,700],bend:-60},{from:[780,700],to:SITE,bend:-20}].map((r,i)=>{const h=div('wo','',el);h.innerHTML=K.road.svg('rK'+i,{width:50});return {el:h.firstChild,r};});
 const brk=div('brk','',el,'<i></i><i></i>');
 const gh=div('wo','left:'+G[0]+'px;top:'+(G[1]+60)+'px',el);gh.innerHTML=K.gate.svg('gK',{scale:.9,sign:false});const gate=gh.firstChild;
 const ch=div('wo','left:'+SITE[0]+'px;top:'+(SITE[1]+40)+'px',el);ch.innerHTML=K.castle.svg('cK',{kind:'site',scale:.75});const site=ch.firstChild;
 const arrows=[-1,1].map(d=>div('arrow','',el,'<svg width="150" height="70" viewBox="0 0 150 70" style="position:absolute;left:'+(d<0?-150:0)+'px;top:-35px;transform:scaleX('+(d<0?1:-1)+')"><path d="M140 35 H40" stroke="#f2b632" stroke-width="16" stroke-linecap="round"/><path d="M52 8 L14 35 L52 62 Z" fill="#f2b632" stroke="#3b2a5e" stroke-width="5" stroke-linejoin="round"/></svg>'));
 const dots=[...Array(5)].map((_,k)=>{const d=div('mm','',el);d.innerHTML='<svg width="64" height="64" viewBox="-32 -32 64 64" style="position:absolute;left:-32px;top:-32px;overflow:visible;transform:scale(1.3)"><ellipse rx="17" ry="22" fill="'+FURS[k+1]+'" stroke="#3b2a5e" stroke-width="4"/><circle cx="-13" cy="-16" r="9" fill="'+FURS[k+1]+'" stroke="#3b2a5e" stroke-width="3.5"/><circle cx="13" cy="-16" r="9" fill="'+FURS[k+1]+'" stroke="#3b2a5e" stroke-width="3.5"/><rect x="-11" y="-2" width="22" height="15" rx="3" fill="#fffaf0" stroke="#3b2a5e" stroke-width="3"/></svg>';return d;});
 SFX.click.push(T.brk23,T.swing23+.2);
 return t=>{
  const u0=S(23).start, bad=t>=T.brk23;
  roads.forEach((o,i)=>{const left=i===1||i===2;
   K.road.pose(o.el,Object.assign({progress:1,dash:t,state:left&&bad?'bad':(!left&&i>2&&t>=T.swing23?'focus':''),opacity:left&&bad?1-.5*eio((t-T.brk23-.3)/.4):1},o.r));});
  const bp=K.road.at(roads[1].r,.55),bk=eback((t-T.brk23)/.35);brk.style.display=bad?'':'none';brk.style.transform='translate('+bp.x.toFixed(1)+'px,'+bp.y.toFixed(1)+'px) scale('+(1.4*bk).toFixed(3)+')';
  const sw=-.8+1.6*eio((t-T.swing23)/.45);
  K.gate.pose(gate,K.compose({state:t>=T.brk23&&t<S(24).start?'focus':'',swing:sw},E2.idleK(t,31),{bob:.6*bump(c01((t-T.swing23)/.45))}));
  // guard: arm points left, drops on the break, flips and points right on 「改」
  const sw2=c01((t-T.swing23+.1)/.35);E2.guardPoint(gate,sw2<.5?-1:1,sw2<.5?(1-eio(c01((t-T.brk23-.2)/.3))*.6)*(1-2*sw2)+0:(2*sw2-1));
  const wl=1-eio((t-T.swing23)/.25), wr=eio((t-T.swing23-.15)/.3);
  arrows.forEach((a,i)=>{const w=i?wr:wl*(t>=u0?1:0);a.style.display=w>.01?'':'none';a.style.opacity=w.toFixed(3);a.style.transform='translate('+(G[0]+(i?150:-150)+(i?1:-1)*10*Math.sin(t*8)).toFixed(1)+'px,'+(G[1]-150)+'px)';});
  K.castle.pose(site,{flagWave:t,state:''});
  dots.forEach((d,k)=>{const st=k<2?u0+.05+k*.32:T.swing23+.25+(k-2)*.38-1/.55;const s=(t-st)*.55;if(s<=0){d.style.display='none';return;}
   // the two ahead reach the gate before the break and go left; the ones behind take the right road after the swing
   const early=k<2;let p;
   if(s<1)p=K.road.at(roads[0].r,s);
   else{const s2=s-1;
    if(early){p=K.road.at(roads[1].r,Math.min(s2,.48));}
    else{p=K.road.at(roads[3].r,c01(s2));if(s2>=1){d.style.display='none';return;}}}
   const stop=early&&s-1>.48;d.style.display='';
   d.style.transform='translate('+p.x.toFixed(1)+'px,'+p.y.toFixed(1)+'px) rotate('+(p.angle+90).toFixed(1)+'deg) scale('+(stop?1:1+.08*Math.abs(Math.sin(s*40))).toFixed(3)+')';});
  patches.forEach((d,i)=>d.style.opacity=(.45+.12*Math.sin(t*.9+i)).toFixed(3));
 };
});
})();

(function(){
/* scene L (shot 24): Bit at a fork, a castle on each side; it tilts its head (no hands on this rig), looks down at the
   blank blue tag on its envelope, and a "?" pops up — the hook for the next episode */
const {S,T,K,R,div,groundProps,scene,camT,camKeys,eio,eo,eback,bump,c01,lerp,GY,mkBit,poseBit,idleP,BIT_FUR,XF}=E2;
const BS=1.6;
scene('sL',[[S(24).start,E2.TOTAL+1,XF]],el=>{
 const cam=div('cam','',el);
 div('skyo wide','height:1300px',cam);
 const clouds=[[100,260],[720,200],[430,380]].map(([x,y])=>div('cloud','left:'+x+'px;top:'+y+'px',cam));
 div('grass wide','height:900px',cam);
 // fork: one road from the bottom splits to two castles
 const rs=[{from:[540,1700],to:[540,1330],bend:0},{from:[540,1330],to:[250,1150],bend:-60},{from:[540,1330],to:[810,1150],bend:60}].map((r,i)=>{const h=div('wo','',cam);h.innerHTML=K.road.svg('rL'+i,{width:60});return {el:h.firstChild,r};});
 const cs=[250,810].map((x,i)=>{const h=div('host','left:'+x+'px;top:1160px',cam);h.innerHTML=K.castle.svg('cL'+i,{kind:'site',scale:.6});return h.firstChild;});
 const props=groundProps(cam,['tuft','peb'],10);
 const bit=mkBit(cam,{scale:BS,body:BIT_FUR});
 const ring=div('','position:absolute;left:0;top:0;width:150px;height:110px;margin:-55px 0 0 -75px;border-radius:18px;border:6px solid #f2b632',cam);
 const qm=div('qm','',cam,'?');
 return t=>{
  const c=camKeys(t,[[S(24).start,2.6,1.06,560]],1,560);cam.style.transform=camT(c);
  clouds.forEach((d,i)=>d.style.transform='translateX('+(14*Math.sin(t*.4+i*2)).toFixed(1)+'px)');
  rs.forEach(o=>K.road.pose(o.el,Object.assign({progress:1,dash:t},o.r)));
  cs.forEach((e,i)=>K.castle.pose(e,{flagWave:t+i,flagText:'网站'}));
  const u=t-S(24).start;
  let p=K.compose({x:540,tag:' ',letter:'none'},idleP(t,51));
  // look left, then right, then the head tilt on 「怎么」, then down at the blank tag on 「城堡」, then up at the end
  const lr=eio(u/.4)*(1-eio((u-.6)/.4)), rl=eio((u-.6)/.4)*(1-eio((t-T.scratch24)/.3));
  p.headTurn=(p.headTurn||0)-.9*lr+.9*rl;
  const tl=(t-T.scratch24)/1.0;if(tl>0)p=K.compose(p,R.shakeHead(c01(tl),1.5),{headTilt:-10*eio(tl/.3)*(1-eio((t-T.env24)/.3))});
  const dn=eio((t-T.env24)/.3)*(1-eio((t-T.env24-.9)/.3));p.headTilt=(p.headTilt||0)+18*dn;p.envState=dn>.3?'focus':'';
  const up=eio((t-T.env24-.9)/.35);p.headTilt-=6*up;p.eyes=up>.3?'wide':'';p.mouth=up>.3?'o':'';
  poseBit(bit,p,GY);
  // yellow frame on the blank blue tag while Bit looks at it
  const rw=dn, e={x:540+48*BS,y:GY-34*BS};
  ring.style.display=rw>.01?'':'none';ring.style.opacity=rw.toFixed(3);ring.style.transform='translate('+e.x.toFixed(1)+'px,'+e.y.toFixed(1)+'px) scale('+(.9+.1*rw).toFixed(3)+')';
  const qw=eback((t-T.scratch24-.15)/.45);qm.style.display=qw>.01?'':'none';
  if(qw>.01)qm.style.transform='translate(700px,'+(GY-470)+'px) scale('+qw.toFixed(3)+') rotate('+(8*Math.sin(t*3)).toFixed(1)+'deg)';
 };
});
})();

(function(){
/* frame loop: scenes, subtitles, progress bar, seek/state hooks */
const {TOTAL,clamp,c01,SCENES,sceneOp,$,SFX}=E2;
const HUD=E2.HUD;
function render(t){
 t=clamp(t,0,TOTAL);
 for(const o of SCENES){const op=sceneOp(o,t);o.el.style.display=op<=.001?'none':'';if(op<=.001)continue;o.el.style.opacity=op<1?op.toFixed(3):'';o.render(t,op);}
 for(const h of HUD)h(t);
 let line='',sw=0;for(const s of TIMELINE.shots)for(const c of (s.subs||[]))if(t>=c.t0&&t<c.t1){line=c.text;sw=Math.min(c01((t-c.t0)/.08),c01((c.t1-t)/.08));}
 const sub=$('sub');sub.textContent=line;sub.hidden=!line;sub.style.opacity=Math.max(sw,.02).toFixed(3);sub.style.transform='translateX(-50%)';
 {const bw=t/TOTAL*1080;$('bar').style.width=bw.toFixed(1)+'px';$('bar').hidden=bw<3;}
}
window.__sfx=()=>({click:SFX.click.slice().sort((a,b)=>a-b),ding:SFX.ding.slice()});
window.__state=t=>{t=clamp(Number(t)||0,0,TOTAL);return E2.state?E2.state(t):{};};
let stopped=false,t0=null;
function loop(now){if(stopped)return;if(t0===null)t0=now;const t=(now-t0)/1000;render(t);if(t<TOTAL)requestAnimationFrame(loop);}
window.seek=function(t){stopped=true;render(Number(t)||0);};
render(0);requestAnimationFrame(loop);
})();

