(function(){
/* S01E02 切成小包送 — core helpers, beat table, shared builders */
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
const ZOOM=1.1;   // vertical framing: side-view scenes are drawn at landscape size, scaled up about the ground line
const camT=(c0)=>{const c={s:c0.s*ZOOM,cx:c0.cx};return 'translate('+(540-c.cx*c.s).toFixed(1)+'px,'+(GY-GY*c.s).toFixed(1)+'px) scale('+c.s.toFixed(4)+')';};
const camKeys=(t,keys,s0,cx0)=>{let s=s0,cx=cx0;for(const k of keys){if(t<k[0])break;const e=eio((t-k[0])/k[1]);s=lerp(s,k[2],e);cx=lerp(cx,k[3],e);}return {s,cx};};

/* beat table: every action time comes from the voice track */
const T={
 send:W(1,'要'), sendEnd:S(1).end-.15, photoShake:W(2,'整'),
 flash3:W(3,'对'), shatter:W(3,'碎'), pack3:W(3,'一群'), run3:W(3,'老鼠'),
 look4:S(4).start+.1, down5:W(5,'它们'), up5:W(5,'回去'),
 flip6:W(6,'照片'), unroll6:W(6,'其实'), strip6:W(6,'长'),
 cut7:W(7,'剪成'), cutEnd7:W(7,'一段段')+.45, roll7:W(7,'装'), env7:W(7,'信封'), num7:W(7,'写'), numEnd7:W(7,'编号')+.35,
 mice8:S(8).start+.1, take8:W(8,'背'), pk8:W(8,'数据包'), team8:S(8).end-.9,
 go9:W(9,'出发'), split9:W(9,'各走各的'),
 gate10:W(10,'门'), point10:W(10,'指'),
 arr12:S(12).start+.1, mess12:W(12,'乱'),
 ok13:W(13,'没关系'), sort13:W(13,'按'), sorted13:W(13,'排')+.3, open13:W(13,'拼'), join13:W(13,'回'), photo13:W(13,'原图'),
 split14:S(14).start, look14:W(14,'知道'),
 cheer15:S(15).start+.08,
 rp16:W(16,'切成'), rp16b:W(16,'分头'), card16:W(16,'这'),
 brk17:W(17,'断'), swing17:W(17,'改'),
 fork18:S(18).start, scratch18:W(18,'怎么'), env18:W(18,'城堡'),
};
// scene spans: [t0,t1]; neighbours overlap by XF for a cross-fade (cut = 0)
const XF=.22;

/* the photo (landscape), as an SVG data URI */
const PHOTO_SVG='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 400" preserveAspectRatio="xMidYMid slice"><rect width="600" height="400" fill="#bfe0f5"/><circle cx="455" cy="95" r="46" fill="#ffd36b"/><path d="M0 270 L120 140 L210 230 L320 110 L450 250 L520 190 L600 240 V400 H0Z" fill="#8fb39a"/><path d="M0 300 L90 230 L200 300 L330 220 L470 300 L600 260 V400 H0Z" fill="#6f9a7d"/><path d="M0 330 Q300 300 600 330 V400 H0Z" fill="#8fb7d9"/><path d="M60 352 h120 M300 362 h160" stroke="#fffaf0" stroke-width="6" stroke-linecap="round" opacity=".7"/></svg>';
const PHOTO_URL='url("data:image/svg+xml;utf8,'+encodeURIComponent(PHOTO_SVG)+'")';
// bits of the photo: deterministic 0/1 sequence
const BITS=[...Array(24)].map((_,i)=>(K.hash(i*3+7)>.5?1:0));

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
const FURS=['#c7bfd6','#d6b896','#b4c3d6','#dcbccb','#c3cfa9','#d6c79c','#e0c2b4','#bcc9b7','#cdbfdc'];
const BIT_FUR='#c7bfd6';
// scene registry
const SCENES=[];
// spans: [[a,b,fadeIn]] — visible on [a,b]; fades in over fadeIn (0 = hard cut). A cross-fade = next scene starts XF early with fadeIn XF.
function scene(id,spans,build){const el=div('scene','',$('scenes'));el.id=id;const o={id,el,spans,render:null};o.render=build(el);SCENES.push(o);return o;}
function sceneOp(o,t){for(const [a,b,fi] of o.spans){if(t>=a&&t<=b)return fi>0?eio((t-a)/fi):1;}return 0;}
// mouse host flipped to face left: dir=-1 (host is positioned at x, pose x=0)
function poseBitAt(m,x,gy,p,dir){const q=Object.assign({},p,{x:0});poseBit(m,q,gy);if(m.h.style.display==='none')return;m.h.style.left=x.toFixed(1)+'px';m.h.style.transform=dir<0?'scaleX(-1)':'';}
// guard points: mirror the guard so the arm faces dir (-1 left / 1 right), raise the arm to horizontal by k (0..1)
function guardPoint(gate,dir,k){const g=gate.querySelector('[data-part="guard"]'),a=gate.querySelector('[data-part="gArm"]');if(!g||!a)return;
 g.setAttribute('transform','translate(-150,0) scale('+(dir<0?-1:1)+',1)');a.setAttribute('transform','translate(30,-70) rotate('+(100-55*eback(c01(k))).toFixed(1)+')');}
// a strip of ground props below the subtitle (pebbles, tufts, envelopes), placed in camera space under the ground line
function groundProps(cam,kind,seed){const H=K.hash;for(let r=0;r<2;r++)for(let i=0;i<9;i++){const x=-260+i*200+(r?100:0)+60*(H(seed+i*7+r)-.5),y=GY+150+r*120+20*H(seed+i+r*3);let h='';const k=kind[(i+r)%kind.length];
 if(k==='peb')h='<svg width="90" height="50" viewBox="0 0 90 50"><ellipse cx="30" cy="30" rx="26" ry="16" fill="#d8cbb4" stroke="#3b2a5e" stroke-width="5"/><ellipse cx="66" cy="36" rx="16" ry="10" fill="#e6dcc8" stroke="#3b2a5e" stroke-width="5"/></svg>';
 else if(k==='tuft')h='<svg width="90" height="60" viewBox="0 0 90 60"><path d="M10 56 Q18 20 28 4 Q34 30 44 56 Q50 16 62 8 Q64 34 80 56 Z" fill="#a9b88c" stroke="#3b2a5e" stroke-width="5" stroke-linejoin="round"/></svg>';
 else if(k==='env')h='<svg width="96" height="66" viewBox="0 0 96 66"><rect x="5" y="5" width="86" height="56" rx="8" fill="#fffaf0" stroke="#3b2a5e" stroke-width="5"/><path d="M8 9 L48 38 L88 9" fill="none" stroke="#3b2a5e" stroke-width="5" stroke-linejoin="round"/></svg>';
 else if(k==='book')h='<svg width="110" height="50" viewBox="0 0 110 50"><rect x="6" y="20" width="98" height="24" rx="5" fill="#8fb7d9" stroke="#3b2a5e" stroke-width="5"/><rect x="16" y="4" width="80" height="20" rx="5" fill="#d9776a" stroke="#3b2a5e" stroke-width="5"/></svg>';
 div('', 'position:absolute;left:'+x.toFixed(0)+'px;top:'+y.toFixed(0)+'px',cam,h);}}
window.E2={groundProps,guardPoint,TOTAL,S,W,K,C,R,$,stage,clamp,c01,lerp,eio,eo,ei,eback,bump,win,GY,camT,camKeys,T,XF,PHOTO_URL,BITS,div,mkBit,poseBit,runCycle,idleP,FURS,BIT_FUR,idleK,RX,SCENES,scene,sceneOp,poseBitAt,SFX:{click:[],ding:[]},HUD:[]};
})();

(function(){
/* scene A (shots 1-2): inside your small castle, phone on the table, press send, push in on the photo */
const {S,T,K,C,div,groundProps,scene,camT,camKeys,eio,eo,bump,c01,lerp,win,GY,PHOTO_URL,SFX}=E2;
scene('sA',[[0,S(3).start,0]],el=>{
 const cam=div('cam','',el);
 div('sky','height:1300px;background:linear-gradient(180deg,#f3e2c4 0%,#f8ecd6 80%)',cam);
 // stone wall courses (it is a castle room)
 for(let r=0;r<6;r++)for(let i=0;i<5;i++)div('', 'position:absolute;left:'+(-180+i*300+(r%2)*150)+'px;top:'+(80+r*190)+'px;width:270px;height:160px;border-radius:14px;background:#efdcbc;opacity:.55',cam);
 const w1=div('win','left:40px;top:430px;width:200px;height:300px',cam), w2=div('win','left:840px;top:430px;width:200px;height:300px',cam);
 const sun=div('', 'position:absolute;left:150px;top:480px;width:60px;height:60px;border-radius:50%;background:#ffd36b;opacity:.8',cam);
 div('', 'position:absolute;left:-400px;top:'+GY+'px;width:1880px;height:1400px;background:#c98a5a repeating-linear-gradient(180deg,transparent 0 120px,rgba(122,84,46,.25) 120px 126px);border-top:14px solid #a8693a',cam);
 // little plant on the table (keeps the frame layered), cup on the other side
 div('', 'position:absolute;left:115px;top:'+(GY-150)+'px;width:110px;height:150px',cam,'<svg width="110" height="150" viewBox="0 0 110 150"><path d="M55 92 C40 60 18 52 10 30 C34 34 50 50 55 80 C58 46 74 22 100 14 C94 46 70 62 57 92" fill="#8fb39a" stroke="#3b2a5e" stroke-width="5" stroke-linejoin="round"/><path d="M22 92 H88 L80 146 H30 Z" fill="#d9776a" stroke="#3b2a5e" stroke-width="6" stroke-linejoin="round"/></svg>');
 div('', 'position:absolute;left:860px;top:'+(GY-110)+'px;width:120px;height:110px',cam,'<svg width="120" height="110" viewBox="0 0 120 110"><path d="M12 20 H88 Q86 104 50 106 Q14 104 12 20 Z" fill="#8fb7d9" stroke="#3b2a5e" stroke-width="6" stroke-linejoin="round"/><path d="M87 36 Q114 36 110 56 Q106 74 84 68" fill="none" stroke="#3b2a5e" stroke-width="6"/></svg>');
 // phone (stands on the table: bottom at GY)
 groundProps(cam,['book','peb'],10);
 const ph=div('phone','left:310px;top:'+(GY-860)+'px',cam);
 const scr=div('scr','',ph);
 div('', 'position:absolute;left:26px;top:18px;font-size:28px;font-weight:900;color:#3b2a5e',scr,'原图 4.2 MB');
 const photo=div('ph','background-image:'+PHOTO_URL,scr);
 const prog=div('prog','',scr), bar=document.createElement('i');prog.appendChild(bar);
 const btn=div('btn','',scr,'发送');
 const ring=div('', 'display:none;position:absolute;left:206px;top:621px;width:0;height:0;border-radius:50%;border:6px solid #3d7bd9',scr);
 div('', 'position:absolute;left:180px;top:18px;width:100px;height:20px;border-radius:10px;background:#2a2238',ph);
 SFX.click.push(T.send);
 const PCX=540, PCY=GY-860+70+60+210;
 return (t)=>{
  const c=camKeys(t,[[.1,1.6,1,540],[S(2).start+.02,.75,1.22,PCX]],.94,540);
  cam.style.transform=camT(c);
  sun.style.transform='scale('+(1+.06*Math.sin(t*1.7))+')';
  w1.style.opacity=w2.style.opacity=(.92+.08*Math.sin(t*1.3)).toFixed(3);
  // press: anticipation squash, release overshoot
  const u=(t-T.send+.12)/.45, pr=u<0?0:u<.3?eo(u/.3):1-eio((u-.3)/.7)*1.15+.15*eio((u-.3)/.7);
  btn.style.transform='scale('+(1-.12*c01(pr)).toFixed(3)+')';btn.style.background=t>=T.send?'#2f5fae':'#3d7bd9';
  const ru=(t-T.send)/.6;ring.style.display=ru>0&&ru<1?'':'none';
  if(ru>0&&ru<1){const r=40+170*eo(ru);ring.style.width=ring.style.height=2*r+'px';ring.style.marginLeft=ring.style.marginTop=-r+'px';ring.style.opacity=(1-ru).toFixed(3);}
  {const w=360*.6*eio((t-T.send)/(T.sendEnd-T.send));bar.style.width=w.toFixed(1)+'px';bar.style.display=w<3?'none':'';}
  // shot 2: the photo's edges tremble (is it going out whole?)
  const sh=(t-T.photoShake+.1)/.9, amp=sh>0&&sh<1?(1-sh):0;
  photo.style.transform='rotate('+(1.6*amp*Math.sin(t*46)).toFixed(2)+'deg) translate('+(3*amp*Math.sin(t*61)).toFixed(1)+'px,0)';
  photo.style.borderColor=amp>0?'#f2b632':'#3b2a5e';
 };
});
})();

(function(){
/* scene B (shots 3-5): photo turns into a glowing 0/1 string, snaps into pieces, each piece goes into a mouse's envelope,
   the others run off, Bit stays, blinks, looks at its number 27, looks up */
const {S,T,K,R,div,groundProps,scene,camT,camKeys,eio,eo,ei,eback,bump,c01,lerp,GY,PHOTO_URL,BITS,mkBit,poseBit,runCycle,idleP,FURS,BIT_FUR,SFX}=E2;
const MX=[160,322,484,646,808], TAGS=['12','3','27','41','8'], SC=.9, BIT=2;
const SEGS=5, SEG_W=132, STRIP_Y=900;
const segX=i=>484+(i-2)*(SEG_W+14);
// each piece lands in an envelope: satchel envelope sits at about (+35,-70) from the feet at this scale
const envAt=i=>({x:MX[i]+34*SC,y:GY-62*SC});
scene('sB',[[S(3).start,S(6).start+E2.XF,0]],el=>{
 const cam=div('cam','',el);
 div('skyo','height:1300px',cam);
 const clouds=[[80,300],[700,220],[420,420]].map(([x,y])=>div('cloud','left:'+x+'px;top:'+y+'px',cam));
 div('grass','height:1400px',cam);
 // far hills + home castle behind
 div('', 'position:absolute;left:-300px;top:'+(GY-260)+'px;width:1700px;height:300px;border-radius:50% 50% 0 0;background:#d5dfbd',cam);
 const home=div('host','left:540px;top:'+(GY-60)+'px',cam);home.innerHTML=K.castle.svg('cB',{kind:'home',scale:1.6});const homeEl=home.firstChild;
 // road from the castle gate to both sides
 div('', 'position:absolute;left:-300px;top:'+(GY-30)+'px;width:1680px;height:90px;border-radius:40px;background:#ecc58f;border-top:6px solid #d9a86c;border-bottom:6px solid #d9a86c',cam);
 groundProps(cam,['tuft','peb'],11);
 const glow=div('', 'position:absolute;left:0;top:0;width:1080px;height:1920px;background:#fffaf0;pointer-events:none',el);
 // photo -> strip
 const photo=div('photo','left:190px;top:520px;width:700px;height:470px;background-image:'+PHOTO_URL,cam);
 const segs=[...Array(SEGS)].map((_,i)=>{const s=div('seg','left:0;top:0;width:'+SEG_W+'px;height:72px;border-radius:12px;background:#fff1c7;border:5px solid #f2b632;box-shadow:0 0 22px rgba(242,182,50,.7);display:flex;align-items:center;justify-content:center;font-weight:900;font-size:36px;color:#3b2a5e;letter-spacing:3px;font-variant-numeric:tabular-nums',cam,BITS.slice(i*4,i*4+4).join(''));return s;});
 const sparks=[...Array(4)].map(()=>div('', 'position:absolute;left:0;top:0;width:22px;height:22px;margin:-11px 0 0 -11px;border-radius:50%;background:#f2b632',cam));
 const mice=MX.map((x,i)=>mkBit(cam,{scale:SC,body:i===BIT?BIT_FUR:FURS[i+1]}));
 const ring=div('', 'position:absolute;left:0;top:0;width:110px;height:84px;margin:-42px 0 0 -55px;border-radius:16px;border:6px solid #f2b632',cam);
 SFX.click.push(T.shatter, T.shatter+.12);
 return (t)=>{
  // camera: wide, then push in on Bit (ground stays put)
  const c=camKeys(t,[[T.look4-.05,1.1,1.5,484]],1,540);
  cam.style.transform=camT(c);
  clouds.forEach((d,i)=>d.style.transform='translateX('+(14*Math.sin(t*.4+i*2)).toFixed(1)+'px)');
  K.castle.pose(homeEl,{x:0,y:0});
  // hard cut flash on 「对」
  const fl=1-c01((t-S(3).start)/.25);glow.style.display=fl>0?'':'none';glow.style.opacity=(.85*fl).toFixed(3);
  // photo dissolves into the strip between 「对」 and 「碎」
  const dk=c01((t-T.flash3)/(T.shatter-T.flash3));
  photo.style.display=dk>=1?'none':'';photo.style.opacity=(1-eio(dk)).toFixed(3);
  photo.style.transform='scale('+(1-.25*eio(dk)).toFixed(3)+',' +Math.max(.12,1-.85*eio(dk)).toFixed(3)+')';
  const brk=(t-T.shatter)/.3;   // 咔咔: pieces push apart
  segs.forEach((s,i)=>{
   const ap=eio(dk), x0=484+(i-2)*SEG_W, x1=segX(i);
   let x=lerp(x0,x1,eback(brk)), y=STRIP_Y, sc=1, op=ap;
   // fly into envelope (staggered), from 「一群」
   const fu=(t-T.pack3-i*.06)/.42, e=envAt(i);
   if(fu>0){const k=eio(fu);x=lerp(x1,e.x,k);y=lerp(STRIP_Y,e.y,k)-140*bump(c01(fu));sc=1-.85*k;}
   const vis=op>.01&&fu<1;s.style.display=vis?'':'none';
   if(vis){s.style.opacity=op.toFixed(3);s.style.transform='translate('+(x-SEG_W/2).toFixed(1)+'px,'+(y-32).toFixed(1)+'px) scale('+sc.toFixed(3)+') rotate('+(fu>0?-14*bump(c01(fu)):0).toFixed(1)+'deg)';}
  });
  sparks.forEach((d,i)=>{const u=(t-T.shatter-(i>1?.12:0))/.35,x=484+((i%2)*2-1)*(SEG_W/2+6)+(i>1?((i%2)*2-1)*(SEG_W+12):0);
   d.style.display=u>0&&u<1?'':'none';if(u>0&&u<1){d.style.transform='translate('+x.toFixed(1)+'px,'+(STRIP_Y-40*eo(u)).toFixed(1)+'px) scale('+(1-u).toFixed(3)+')';}});
  // mice: pop in under the strip on 「碎」, catch their piece, then everyone but Bit runs off
  mice.forEach((m,i)=>{
   const seed=i*5+2;let p=K.compose({x:MX[i],tag:t>=T.pack3+i*.06+.4?TAGS[i]:'',letter:'none'},idleP(t,seed));
   const pi=(t-T.shatter-.05-Math.abs(i-2)*.05)/.4;p.scale=pi<=0?0:eback(pi);
   const got=(t-T.pack3-i*.06-.38)/.3;if(got>0&&got<1)p=K.compose(p,{squash:.25*bump(got),flap:bump(got)});
   p.headTilt=(p.headTilt||0)-10*bump(c01((t-T.pack3+.2)/.6));
   if(i!==BIT){
    const dir=i<BIT?-1:1, r=(t-T.run3-(Math.abs(i-2)===1?0:.12))/1.3;
    if(r>0){const d=ei(Math.min(r,1))*0+eo(0)*0;const dist=900*(r<.25?ei(r/.25)*.15:.15+(r-.25)*1.1);
     p=K.compose(p,runCycle(dist/40,1),{lean:6*dir});p.x=MX[i]+dir*(dist-(r<.12?-14*bump(r/.12):0));
     if(r<.12)p.squash=(p.squash||0)+.25*bump(r/.12);if(Math.abs(p.x-484)>700)p.opacity=0;if(Math.abs(p.x-484)>330)p.tag='';}
   } else {
    // Bit: watches the others go (shot 4), blinks; looks down at 27 then up (shot 5)
    const lw=(t-T.run3-.1)/.5;p.headTurn=(p.headTurn||0)+(-.8*eio(lw)+1.6*eio((t-T.run3-.9)/.6))*(1-eio((t-T.down5+.1)/.3));
    const b2=(t-T.look4-.35)/.24;if(b2>0&&b2<1)p.blink=Math.max(p.blink||0,bump(b2));
    const b3=(t-T.look4-.62)/.2;if(b3>0&&b3<1)p.blink=Math.max(p.blink||0,bump(b3));
    const dn=eio((t-T.down5)/.3)*(1-eio((t-T.up5)/.35));p.headTilt+=16*dn;p.headTurn=(p.headTurn||0)+.35*dn;
    const upk=eio((t-T.up5)/.35);p.headTilt-=8*upk;p.eyes=upk>.3?'wide':'';p.mouth=upk>.3?'o':'';
    p.envState=dn>.3?'focus':'';
   }
   poseBit(m,p,GY);
  });
  // yellow frame around 27 while Bit reads it
  const rw=eio((t-T.down5)/.25)*(1-eio((t-T.up5-.1)/.3)), e=envAt(BIT);
  ring.style.display=rw>.01?'':'none';ring.style.opacity=rw.toFixed(3);ring.style.transform='translate('+(e.x+3).toFixed(1)+'px,'+(e.y+6).toFixed(1)+'px) scale('+(.9+.1*rw).toFixed(3)+')';
 };
});
})();

(function(){
/* scene C (shots 6-8): pixels flip into a long 0/1 tape, scissors cut it evenly, each piece rolls into a numbered envelope,
   mice line up and take one each; label 数据包 on Bit's envelope, nickname 派克队 above the group */
const {S,T,K,div,groundProps,scene,camT,camKeys,eio,eo,eback,bump,c01,lerp,GY,PHOTO_URL,BITS,mkBit,poseBit,idleP,FURS,BIT_FUR,XF,HUD,$,SFX}=E2;
const N=5, PW=134, GAP=12, TAPE_Y=860, ENV_Y=1290, BIT=2;
const px=i=>E2.RX+(i-2)*(PW+GAP);          // piece centre after the cut
const MX=[160,322,484,646,808];
const GR=[4,5], CW=720/GR[0], CH=480/GR[1];
scene('sC',[[S(6).start,S(9).start+XF,XF]],el=>{
 const cam=div('cam','',el);
 div('sky','height:1300px',cam);
 for(let r=0;r<6;r++)for(let i=0;i<5;i++)div('', 'position:absolute;left:'+(-180+i*300+(r%2)*150)+'px;top:'+(80+r*190)+'px;width:270px;height:160px;border-radius:14px;background:#efdcbc;opacity:.55',cam);
 div('', 'position:absolute;left:-400px;top:'+GY+'px;width:1880px;height:1400px;background:#c98a5a repeating-linear-gradient(180deg,transparent 0 120px,rgba(122,84,46,.25) 120px 126px);border-top:14px solid #a8693a',cam);
 groundProps(cam,['env','book'],9);
 // photo grid: each cell flips to show a bit
 const grid=div('', 'position:absolute;left:138px;top:400px;width:720px;height:480px;transform-origin:50% 0',cam);
 const cells=[];for(let r=0;r<GR[1];r++)for(let c=0;c<GR[0];c++){const d=div('cell','left:'+(c*CW)+'px;top:'+(r*CH)+'px;width:'+CW+'px;height:'+CH+'px;font-size:54px',grid);
  d.style.backgroundImage=PHOTO_URL;d.style.backgroundSize='720px 480px';d.style.backgroundPosition=(-c*CW)+'px '+(-r*CH)+'px';cells.push({d,r,c,b:BITS[r*GR[0]+c]});}
 // tape pieces (start joined), each 4 bits
 const pieces=[...Array(N)].map((_,i)=>div('', 'position:absolute;left:0;top:0;width:'+PW+'px;height:96px;margin:-48px 0 0 -'+PW/2+'px;background:#fff1c7;border:5px solid #f2b632;border-radius:10px;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:38px;letter-spacing:2px;color:#3b2a5e;font-variant-numeric:tabular-nums',cam,BITS.slice(i*4,i*4+4).join('')));
 const scis=div('scis','',cam,'<svg width="120" height="120" viewBox="-60 -60 120 120" style="position:absolute;left:-60px;top:-60px;overflow:visible"><g data-b="a"><path d="M0 0 L54 -10" stroke="#9a94a6" stroke-width="12" stroke-linecap="round"/><circle cx="-22" cy="10" r="16" fill="none" stroke="#d9483a" stroke-width="9"/></g><g data-b="b"><path d="M0 0 L54 10" stroke="#b9b3c4" stroke-width="12" stroke-linecap="round"/><circle cx="-22" cy="-10" r="16" fill="none" stroke="#d9483a" stroke-width="9"/></g><circle r="5" fill="#3b2a5e"/></svg>');
 const bA=scis.querySelector('[data-b="a"]'), bB=scis.querySelector('[data-b="b"]');
 // envelopes waiting on the table
 const envs=[...Array(N)].map((_,i)=>{const h=div('host','left:'+px(i)+'px;top:'+ENV_Y+'px',cam);h.innerHTML=K.envelope.svg('eC'+i,{scale:1.4});return h.firstChild;});
 const mice=MX.map((x,i)=>mkBit(cam,{scale:1,body:i===BIT?BIT_FUR:FURS[i+1]}));
 const cuts=[1,2,3,4].map(k=>lerp(T.cut7,T.cutEnd7-.2,(k-1)/3));
 cuts.forEach(c=>SFX.click.push(c+.12));
 const rollT=i=>T.roll7+i*.12, numT=i=>T.num7+i*.1, takeT=i=>T.take8-.25+Math.abs(i-2)*.08;
 return (t)=>{
  const c=camKeys(t,[[T.mice8-.2,1.2,1,540]],1,540);cam.style.transform=camT(c);
  // grid -> flip cells left-to-right, then fold into the tape (shot 6)
  const gk=eio((t-T.unroll6)/.9);
  cells.forEach((o,k)=>{const fu=c01((t-T.flip6-.1-(o.c*.07+o.r*.05))/.35), sx=Math.abs(Math.cos(Math.PI*fu));
   const back=fu>.5;o.d.style.backgroundImage=back?'none':PHOTO_URL;o.d.textContent=back?o.b:'';o.d.className='cell'+(back?' on':' ph');
   o.d.style.transform='scaleX('+Math.max(.04,sx).toFixed(3)+')';o.d.style.display=gk>=.98?'none':'';o.d.style.opacity=(1-gk).toFixed(3);});
  grid.style.transform='translateY('+(gk*(TAPE_Y-580)).toFixed(1)+'px) scale('+(1-.3*gk).toFixed(3)+','+(1-.7*gk).toFixed(3)+')';
  // tape appears as the grid folds; slides in from the left like a ribbon
  pieces.forEach((d,i)=>{
   const show=eio((t-T.unroll6-.9-i*.08)/.45); let x=E2.RX+(i-2)*(PW+4), y=TAPE_Y, sc=1, rot=0, op=show;
   const cutK=i===0?eio((t-cuts[0])/.3):eio((t-cuts[i-1])/.3);
   x=lerp(E2.RX+(i-2)*(PW+4),px(i),cutK);
   const rk=eio((t-rollT(i))/.45);   // roll down into envelope
   if(rk>0){y=lerp(TAPE_Y,ENV_Y-50,rk)-60*bump(rk);sc=1-.65*rk;rot=0;}
   if(rk>=.99)op=0;
   d.style.display=op>.01?'':'none';
   if(op>.01){d.style.opacity=op.toFixed(3);d.style.transform='translate('+x.toFixed(1)+'px,'+y.toFixed(1)+'px) rotate('+rot.toFixed(1)+'deg) scale('+sc.toFixed(3)+')';d.style.borderColor=rk>0?'#f2b632':'#f2b632';}
  });
  // scissors travel along the tape and snip at each cut
  let sx=-1;for(let k=0;k<4;k++){const a=cuts[k]-.3,b=cuts[k];if(t>=a-.15&&t<b+.25){sx=lerp(E2.RX+(k-1.5)*PW-PW*.6,E2.RX+(k-1.5)*PW,eio((t-a)/.3));}}
  const sv=t>=cuts[0]-.45&&t<cuts[3]+.3;scis.style.display=sv?'':'none';
  if(sv){if(sx<0){const k=cuts.findIndex(c=>t<c);sx=E2.RX+((k<0?3:k)-1.5)*PW-PW*.6;}
   let o=0;for(const cc of cuts){const u=(t-cc+.18)/.3;if(u>0&&u<1)o=Math.max(o,bump(u));}
   const ang=26*(1-o);bA.setAttribute('transform','rotate('+(-ang)+')');bB.setAttribute('transform','rotate('+ang+')');
   scis.style.transform='translate('+sx.toFixed(1)+'px,'+(TAPE_Y-95).toFixed(1)+'px) rotate(90deg)';}
  // envelopes: pop in on 「信封」, flap closes after the roll, number stamp on 「写」
  envs.forEach((e,i)=>{const pi=(t-T.env7+.25-i*.06)/.35, tk=eio((t-takeT(i))/.4);
   const fl=1-eio((t-rollT(i)-.35)/.25), op=1-tk;
   K.envelope.pose(e,{x:0,y:0,scale:pi<=0?0:eback(pi),opacity:op,flap:t<rollT(i)-.3?eio((t-T.env7)/.3):fl,tag:t>=numT(i)?String(i+1):'',envState:t>=numT(i)&&t<numT(i)+.4?'focus':''});});
  // mice walk in from the sides on shot 8, pick up their envelope
  mice.forEach((m,i)=>{const seed=i*3+11, wk=eio((t-T.mice8-Math.abs(i-2)*.07)/.7), from=i<2?-200:i>2?1280:540;
   let p=K.compose({x:lerp(i===2?484:from,MX[i],wk),letter:'none'},idleP(t,seed));
   if(i===2)p.scale=eback((t-T.mice8)/.4);
   if(wk<1&&i!==2)p=K.compose(p,{y:-12*Math.abs(Math.sin(wk*14)),lean:6*(i<2?1:-1)});
   const tk=(t-takeT(i))/.4;p.envShow=eio(tk);if(tk>0&&tk<1)p=K.compose(p,{squash:.2*bump(tk),headTilt:-8*bump(tk)});
   p.tag=t>=takeT(i)+.2&&wk>=1?String(i+1):'';
   const cheer=(t-T.team8)/.7;if(cheer>0&&cheer<1)p=K.compose(p,{y:-40*bump(cheer),eyes:'happy'});
   p.envState=i===BIT&&t>=T.pk8-.1?'focus':'';
   p.tailPhase=40+.25*(p.tailPhase||0);   // tail curls up behind the body: off the neighbour's envelope and off the frame edge
   p.opacity=t<T.mice8?0:1;
   poseBit(m,p,GY);});
 };
});
// HUD labels for shot 8: fixed positions, fade in/out only
HUD.push(t=>{
 const pk=$('pk'),q=$('pkq'),a=E2.win(t,T.pk8-.15,S(9).start,.25),b=E2.win(t,T.team8,S(9).start,.25);
 pk.hidden=a<=.01;pk.style.opacity=a.toFixed(3);pk.style.transform='translate(300px,905px) translateY('+(16*(1-eo(a))).toFixed(1)+'px)';
 q.hidden=b<=.01;q.style.opacity=b.toFixed(3);q.style.transform='translate(410px,790px) scale('+(.9+.1*eback(b)).toFixed(3)+')';
});
})();

(function(){
/* scene D (shots 9-11, 14 overview reuse): top-down map. Home village at the bottom, three roads up through three gates
   to the big castle at the top. Dots = mice seen from above; the gate on the left road flashes and its guard points left. */
const {S,T,K,div,scene,eio,eo,eback,bump,c01,lerp,XF,FURS,BIT_FUR,SFX}=E2;
const HOME=[540,1300], SITE=[540,560];
const GATES=[[230,880],[540,860],[850,880]];
// each road: home -> gate -> site, as two kit road segments
const RD=GATES.map((g,i)=>[{from:HOME,to:g,bend:i===1?0:(i===0?60:-60)},{from:g,to:SITE,bend:i===1?0:(i===0?60:-60)}]);
// side road: middle gate -> halfway up the left road (the turn the guard points to)
const SIDE={from:GATES[1],to:null,bend:-40};
// mice: 9 dots, 3 per road; speeds differ; one (road 2, #2) pauses at the corner in shot 11
const MICE=[...Array(9)].map((_,k)=>({road:k%3,lane:Math.floor(k/3),fur:k===4?BIT_FUR:FURS[k%FURS.length]}));
// road choice is made at the first gate fork: for shot 10 the left gate redirects 3 mice
SIDE.to=(()=>{const q=K.road.at(RD[0][1],.45);return [q.x,q.y];})();
function pathPt(road,k){ // k in 0..2 along home->gate(1)->site(2)
 const seg=RD[road][k<1?0:1], u=k<1?k:k-1;return K.road.at(seg,c01(u));}
scene('sD',[[S(9).start,S(12).start+XF,XF]],el=>{
 div('mapg','',el);
 const patches=[[120,420,180],[930,600,150],[160,1520,200],[900,1380,170],[540,1700,240]].map(([x,y,r])=>div('patch','left:'+(x-r)+'px;top:'+(y-r)+'px;width:'+2*r+'px;height:'+2*r+'px',el));
 const roads=RD.flat().concat([SIDE]).map((r,i)=>{const h=div('wo','',el);h.innerHTML=K.road.svg('rD'+i,{width:46});return h.firstChild;});
 const vh=div('wo','left:'+HOME[0]+'px;top:'+(HOME[1]+70)+'px',el);vh.innerHTML=K.castle.svg('hD',{kind:'home',scale:1.05});const home=vh.firstChild;
 const sh=div('wo','left:'+SITE[0]+'px;top:'+(SITE[1]+30)+'px',el);sh.innerHTML=K.castle.svg('sD',{kind:'site',scale:.8});const site=sh.firstChild;
 const gates=GATES.map((g,i)=>{const h=div('wo','left:'+g[0]+'px;top:'+(g[1]+40)+'px',el);h.innerHTML=K.gate.svg('gD'+i,{scale:.56,sign:false});return h.firstChild;});
 // pointing arrow next to the middle gate's guard (no hands drawn)
 const arrow=div('arrow','',el,'<svg width="150" height="70" viewBox="0 0 150 70" style="position:absolute;left:-150px;top:-35px"><path d="M140 35 H40" stroke="#f2b632" stroke-width="16" stroke-linecap="round"/><path d="M52 8 L14 35 L52 62 Z" fill="#f2b632" stroke="#3b2a5e" stroke-width="5" stroke-linejoin="round"/></svg>');
 const dots=MICE.map(m=>{const d=div('mm','',el);d.innerHTML='<svg width="64" height="64" viewBox="-32 -32 64 64" style="position:absolute;left:-32px;top:-32px;overflow:visible;transform:scale(1.25)"><path d="M-10 18 Q-18 34 -8 40" stroke="#e69aae" stroke-width="5" fill="none" stroke-linecap="round"/><ellipse rx="17" ry="22" fill="'+m.fur+'" stroke="#3b2a5e" stroke-width="4"/><circle cx="-13" cy="-16" r="9" fill="'+m.fur+'" stroke="#3b2a5e" stroke-width="3.5"/><circle cx="13" cy="-16" r="9" fill="'+m.fur+'" stroke="#3b2a5e" stroke-width="3.5"/><rect x="-11" y="-2" width="22" height="15" rx="3" fill="#fffaf0" stroke="#3b2a5e" stroke-width="3"/><circle cy="-24" r="3.5" fill="#e5708f"/></svg>';return d;});
 SFX.click.push(T.point10);
 // timing per mouse: depart on 「出发」 staggered, split at gates on 「各走各的」
 const dep=k=>T.go9+.05+MICE[k].lane*.18+MICE[k].road*.05+(MICE[k].road===1&&MICE[k].lane>0?T.point10-T.go9-2.2+MICE[k].lane*.25:0);
 const spd=k=>[.4,.36,.34][MICE[k].road]*(1-.1*MICE[k].lane);   // path units / s
 // left-gate redirect: the 3 mice on road 1 that reach the fork after 「指」 go left instead
 const redirect=k=>MICE[k].road===1&&MICE[k].lane>0;
 const SIDE_L=1.0;  // side road length in path units
 return (t)=>{
  RD.flat().forEach((r,i)=>K.road.pose(roads[i],Object.assign({progress:eio((t-S(9).start-.1-(i%2)*.25-Math.floor(i/2)*.08)/.7),dash:t,state:''},r)));
  K.road.pose(roads[6],Object.assign({progress:eio((t-T.point10)/.45),dash:t,state:t<S(11).end?'focus':''},SIDE));
  K.castle.pose(home,{flagWave:t});K.castle.pose(site,{flagWave:t});
  {const fo=c01((t-S(9).start-XF)/.2).toFixed(3);site.querySelector('[data-part="flagText"]').style.opacity=fo;home.querySelector('[data-part="plateText"]').style.opacity=fo;}   // no text under the cross-fade
  gates.forEach((g,i)=>{const focus=i===1&&t>=T.gate10-.05&&t<S(11).start+.3;
   K.gate.pose(g,K.compose({state:focus?'focus':'',swing:i===1?-eio((t-T.point10)/.35)*.8:0},E2.idleK(t,20+i),focus?{headTilt:-8,bob:.6*bump(c01((t-T.point10)/.4))}:null));
   if(i===1)E2.guardPoint(g,-1,E2.win(t,T.point10-.15,S(11).start+.4,.3));});
  const aw=E2.win(t,T.point10-.05,S(11).start+.55,.2);arrow.style.display=aw>.01?'':'none';
  arrow.style.opacity=aw.toFixed(3);arrow.style.transform='translate('+(GATES[1][0]-60-14*Math.sin(t*8)).toFixed(1)+'px,'+(GATES[1][1]-150).toFixed(1)+'px) scale('+(.7+.3*eback(aw)).toFixed(3)+')';
  dots.forEach((d,k)=>{const m=MICE[k];let s=(t-dep(k))*spd(k);
   if(k===7)s-=.35*eio((t-S(11).start-.3)/.4);   // one mouse pauses at the corner
   if(s<=0){d.style.display='none';return;}
   const lim=redirect(k)?1+SIDE_L+.55:2;s=Math.min(s,lim);let road=m.road;
   let p;
   if(redirect(k)&&s>1){const u=(s-1)/SIDE_L;p=u<1?K.road.at(SIDE,u):pathPt(0,1.45+(s-1-SIDE_L));}
   else p=pathPt(road,s);
   const off=(m.lane-1)*0, arrive=s>=lim;
   d.style.display=arrive?'none':'';
   if(!arrive){const hop=1+.08*Math.abs(Math.sin(s*40));d.style.transform='translate('+(p.x+off).toFixed(1)+'px,'+p.y.toFixed(1)+'px) rotate('+(p.angle+90).toFixed(1)+'deg) scale('+(.95*hop).toFixed(3)+')';}
  });
  patches.forEach((d,i)=>d.style.opacity=(.45+.12*Math.sin(t*.9+i)).toFixed(3));
 };
});
})();

(function(){
/* scene E (shots 12-13, 15): in front of the big castle. Mice burst in out of order (3 1 5 2 4), numbers above heads;
   they line up 1..5, envelopes open, pieces join into one tape, the tape flips back into the photo (green). Shot 15: cheer + ding. */
const {S,T,K,div,groundProps,scene,camT,camKeys,eio,eo,eback,bump,c01,lerp,win,GY,PHOTO_URL,BITS,mkBit,poseBit,runCycle,idleP,FURS,BIT_FUR,XF,SFX}=E2;
const ARR=[3,1,5,2,4];                       // arrival order (packet numbers)
const SLOT=n=>E2.RX+12+(n-3)*150;   // +12: left-most mouse keeps a margin from the frame edge                  // sorted slot for packet n
const MESS={};ARR.forEach((n,k)=>MESS[n]=SLOT(k+1));  // land in arrival order, left to right: 3 1 5 2 4
const LANE_Y={3:0,1:0,5:0,2:0,4:0};
const FUR={1:FURS[1],2:FURS[2],3:BIT_FUR,4:FURS[4],5:FURS[5]};
const TAPE_Y=450, PH=[630,420];
const arrT=k=>T.arr12+.15+k*((T.mess12-T.arr12)/4.2);   // k-th arrival
const SORT_D=.5, sortT=n=>T.sort13-.05+(n-1)*.04, SORTED=sortT(5)+SORT_D;
const openT=n=>T.open13-.2+(n-1)*.06;
let ORDER_AT=()=>[];
scene('sE',[[S(12).start,S(14).start+XF,XF],[S(15).start,S(16).start+XF,XF]],el=>{
 const cam=div('cam','',el);
 div('skyo','height:1300px',cam);
 const clouds=[[60,240],[760,330],[400,150]].map(([x,y])=>div('cloud','left:'+x+'px;top:'+y+'px',cam));
 div('grass','height:1400px',cam);
 groundProps(cam,['tuft','env','peb'],12);
 const ch=div('host','left:540px;top:'+(GY-40)+'px',cam);ch.innerHTML=K.castle.svg('cE',{kind:'site',scale:1.3});const castle=ch.firstChild, flag=castle.querySelector('[data-part="flag"]');
 div('', 'position:absolute;left:-300px;top:'+(GY-30)+'px;width:1680px;height:90px;border-radius:40px;background:#ecc58f;border-top:6px solid #d9a86c;border-bottom:6px solid #d9a86c',cam);
 const pieces=[1,2,3,4,5].map(n=>div('', 'position:absolute;left:0;top:0;width:134px;height:80px;margin:-40px 0 0 -67px;background:#fff1c7;border:5px solid #f2b632;border-radius:10px;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:40px;letter-spacing:3px;color:#3b2a5e;font-variant-numeric:tabular-nums',cam,BITS.slice((n-1)*4,n*4).join('')));
 const photo=div('photo','left:'+(540-PH[0]/2)+'px;top:'+(TAPE_Y-PH[1]/2)+'px;width:'+PH[0]+'px;height:'+PH[1]+'px;background-image:'+PHOTO_URL,cam);
 const rays=div('', 'position:absolute;left:540px;top:'+TAPE_Y+'px;width:0;height:0',cam);
 const rayEls=[...Array(12)].map(()=>div('ray','',rays));
 const mice={};[1,2,3,4,5].forEach(n=>mice[n]=mkBit(cam,{scale:.95,body:FUR[n]}));
 const nbs={};[1,2,3,4,5].forEach(n=>nbs[n]=div('nb','width:72px;height:72px;margin:-36px 0 0 -36px;line-height:62px;font-size:40px',cam,String(n)));
 SFX.ding.push(T.cheer15+.05);
 ARR.forEach((n,k)=>SFX.click.push(arrT(k)+.32));
 ORDER_AT=t=>{if(t>=SORTED)return [1,2,3,4,5];return ARR.filter((n,k)=>t>=arrT(k)+.3);};
 return (t)=>{
  const c=camKeys(t,[[T.ok13-.2,1.0,1,540]],1,540);cam.style.transform=camT(c);
  clouds.forEach((d,i)=>d.style.transform='translateX('+(14*Math.sin(t*.4+i*2)).toFixed(1)+'px)');
  K.castle.pose(castle,{flagWave:t,state:t>=T.photo13?'ok':'',gateOpen:t<T.sort13?1:0});
  // flag steps aside while the pieces fly up, back once the photo is whole
  flag.style.opacity=c01(1-c01((t-openT(1)+.1)/.2)+c01((t-T.photo13-.4)/.3)).toFixed(3);
  const tapeK=eio((t-T.join13)/.45), flipK=c01((t-T.photo13+.05)/.5);
  [1,2,3,4,5].forEach(n=>{
   const k=ARR.indexOf(n), a=(t-arrT(k))/.55, seed=n*7;
   // burst out of the gate, skid to the messy spot, then walk to the sorted slot
   const gx=540, mx=MESS[n], sx=SLOT(n);
   let x=a<=0?gx:lerp(gx,mx,eo(a)), y=0;
   const sk=(t-sortT(n))/SORT_D, moves=Math.abs(sx-mx)>1;if(sk>0)x=lerp(mx,sx,eio(sk));
   let p=K.compose({x,tag:String(n),letter:'none'},idleP(t,seed));
   p.scale=a<=0?0:Math.min(1,.4+.6*eo(a*1.6));
   if(a>0&&a<1)p=K.compose(p,runCycle(a*18,1-a),{lean:(mx<gx?-1:1)*8*(1-a)});
   const land=(t-arrT(k)-.5)/.25;if(land>0&&land<1)p=K.compose(p,{squash:.3*bump(land)});
   if(sk>0&&sk<1&&moves)p=K.compose(p,{y:-(sx>mx?110:30)*bump(sk),lean:(sx>mx?8:-8)});   // right-movers hop over, left-movers duck under: the swap reads clearly
   const op=(t-openT(n))/.3;p.flap=c01(op*1.5);p.envState=t>=openT(n)&&t<T.photo13?'focus':'';
   const ch=(t-T.cheer15-(n%2)*.08)/1.1;if(ch>0&&ch<1)p=K.compose(p,R.cheer(ch,2));
   if(t>=T.photo13)p.eyes='happy';
   p.tailPhase=40+.25*(p.tailPhase||0);   // tail curls up behind the body: off the neighbour's envelope and off the frame edge
   if(Math.abs(x-540)>720)p.opacity=0;
   poseBit(mice[n],p,GY);
   // number badge above head: fixed height above the ground, follows the mouse in x only
   const bw=win(t,arrT(k)+.15,openT(1)+.05,.2)*(Math.abs(x-540)<720?1:0), bd=nbs[n];
   bd.style.display=bw>.01?'':'none';
   if(bw>.01){bd.style.opacity=bw.toFixed(3);bd.style.transform='translate('+x.toFixed(1)+'px,'+(GY-300+(sk>0&&sk<1&&moves?(sx>mx?-130:0)*bump(sk):0)).toFixed(1)+'px) scale('+(.8+.2*eback(bw)).toFixed(3)+')';
    bd.style.borderColor=t>=SORTED?'#3f9a5f':'#f2b632';bd.style.background=t>=SORTED?'#d7f0d9':'#fff1c7';}
   // the piece rises out of the envelope and joins into the tape
   const pu=eio((t-openT(n)-.15)/.45), pd=pieces[n-1];
   const ex=SLOT(n)+38, ey=GY-90, tx=E2.RX+(n-3)*140;
   const px=lerp(lerp(ex,SLOT(n),pu),tx,tapeK), py=lerp(ey,TAPE_Y+60,pu)-lerp(0,60,tapeK);
   const pv=pu>.01&&flipK<.5;pd.style.display=pv?'':'none';
   if(pv){pd.style.opacity=(pu*(1-c01(flipK*2))).toFixed(3);pd.style.transform='translate('+px.toFixed(1)+'px,'+py.toFixed(1)+'px) scale('+(lerp(.5,1,pu)).toFixed(3)+','+Math.max(.05,1-2*flipK).toFixed(3)+')';pd.style.borderRadius=tapeK>.9?'0':'10px';}
  });
  // flip: tape squashes, photo grows back, border turns green
  const pv=flipK>.5;photo.style.display=pv?'':'none';
  if(pv){const f2=(flipK-.5)*2;photo.style.transform='scale('+(.95+.05*eback(f2)).toFixed(3)+','+Math.max(.05,eback(f2)).toFixed(3)+')';photo.style.borderColor='#3f9a5f';
   const g=1+.04*bump(c01((t-T.cheer15)/.5));photo.style.boxShadow='0 0 0 '+(10*g).toFixed(1)+'px rgba(63,154,95,.25)';}
  const du=(t-T.cheer15-.05)/.8;rays.style.display=du>0&&du<1?'':'none';
  if(du>0&&du<1)rayEls.forEach((r,i)=>{r.style.transform='rotate('+(i*30)+'deg) translateY('+(-PH[1]/2-30-120*eo(du)).toFixed(1)+'px) scaleY('+(1-du).toFixed(3)+')';r.style.opacity=(1-du).toFixed(3);});
 };
});
const R=E2.R;
E2.state=t=>({order:ORDER_AT(t)});
})();

(function(){
/* scene F (shot 14): three stacked panes, one mouse per lane, each runs its own path; they can't see each other,
   just glance down at their own number */
const {S,T,K,div,scene,eio,eo,bump,c01,lerp,mkBit,poseBit,runCycle,idleP,FURS,BIT_FUR,XF}=E2;
const PANES=[{y:240,tag:'1',fur:FURS[1],sp:1.0,bg:'#c3cfa9'},{y:620,tag:'27',fur:BIT_FUR,sp:.82,bg:'#d5dfbd'},{y:1000,tag:'5',fur:FURS[5],sp:.9,bg:'#e6d8ae'}];
const PH=340;
scene('sF',[[S(14).start,S(15).start+XF,XF]],el=>{
 div('', 'position:absolute;left:0;top:0;width:1080px;height:1920px;background:#f8ecd6',el);
 const lanes=PANES.map((P,i)=>{
  const pane=div('pane','top:'+P.y+'px;height:'+PH+'px;background:'+P.bg,el);
  const sky=div('', 'position:absolute;left:0;top:0;width:1000px;height:200px;background:linear-gradient(180deg,#dfeaf3,'+P.bg+')',pane);
  const trees=[...Array(8)].map((_,k)=>div('tree','left:'+(k*170)+'px;top:'+(90+(k%2)*30)+'px;width:'+(90+(k%3)*20)+'px;height:'+(90+(k%3)*20)+'px',pane));
  const road=div('road2','top:'+(PH-110)+'px',pane);div('dash','',road);
  const m=mkBit(pane,{scale:.78,body:P.fur});
  return {pane,trees,road,m,P,i};});
 // the bottom of the frame: grass continues
 div('', 'position:absolute;left:0;top:'+(PANES[2].y+PH+30)+'px;width:1080px;height:'+(1920-PANES[2].y-PH-40)+'px;background:#c3cfa9;border-top:10px solid #a9b88c',el);
 return (t)=>{
  const u=t-S(14).start;
  lanes.forEach(L=>{const P=L.P, d=u*260*P.sp;
   // scroll the world, keep the mouse near x=500 in its pane
   L.trees.forEach((tr,k)=>{let x=((k*170-d*.6)%1360+1360)%1360-180;tr.style.transform='translateX('+(x-k*170).toFixed(1)+'px)';});
   L.road.firstChild.style.transform='translateX('+(-(d%80)).toFixed(1)+'px)';
   let p=K.compose({x:460+30*Math.sin(u*1.3+L.i),tag:P.tag,letter:'none'},runCycle(d/30,1),idleP(t,40+L.i));
   const lk=bump(c01((t-T.look14+L.i*.15)/.8));p.headTilt=(p.headTilt||0)+14*lk;p.headTurn=(p.headTurn||0)+.4*lk;p.envState=lk>.3?'focus':'';
   poseBit(L.m,p,PH-60);});
 };
});
})();

(function(){
/* scene G (shot 16): term card 分组交换 + mini replay (cut -> scatter -> rejoin).
   scene H (shot 17): one gate on a map, left road turns red and breaks, the gate swings right, mice behind take the other road. */
const {S,T,K,div,scene,eio,eo,eback,bump,c01,lerp,win,XF,FURS,BIT_FUR,HUD,$,SFX}=E2;
scene('sG',[[S(16).start,S(17).start+XF,XF]],el=>{
 div('', 'position:absolute;left:0;top:0;width:1080px;height:1920px;background:#f8ecd6',el);
 const blobs=[[180,420,300,'#ffe1bd'],[920,1100,280,'#fbd6c6'],[300,1600,260,'#f6dcc0']].map(([x,y,r,c])=>div('', 'position:absolute;left:'+(x-r)+'px;top:'+(y-r)+'px;width:'+2*r+'px;height:'+2*r+'px;border-radius:50%;background:radial-gradient(circle,'+c+' 0%,'+c+' 45%,rgba(248,236,214,0) 70%)',el));
 div('', 'position:absolute;left:-100px;top:1300px;width:1280px;height:700px;background:#ecc58f repeating-linear-gradient(180deg,transparent 0 90px,#e0b57c 90px 96px);border-top:10px solid #d9a86c',el);
 E2.groundProps(el,['env','book'],5);
 return t=>{blobs.forEach((b,i)=>b.style.transform='scale('+(1+.05*Math.sin(t*.9+i)).toFixed(3)+')');};
});
// replay panel: three mini panels inside #replay
const rp=$('replay'), minis=[0,1,2].map(i=>{const m=div('mini','left:'+(i*250)+'px',rp);return m;});
[1,2].forEach(i=>div('arr','left:'+(i*250-11)+'px',rp));
const segs=[0,1,2].map(i=>[...Array(4)].map(k=>div('seg','width:46px',minis[i])));
// middle panel: four mice, each carrying one envelope, scatter on separate paths
const miceR=[...Array(4)].map((_,k)=>E2.mkBit(minis[1],{scale:.75,body:FURS[k+1]}));
HUD.push(t=>{
 const cw=win(t,T.card16-.3,S(17).start+.15,.3),card=$('card');
 card.hidden=cw<=.01;card.style.opacity=cw.toFixed(3);card.style.transform='translateY('+(30*(1-eo(cw))).toFixed(1)+'px) scale('+(.92+.08*eback(cw)).toFixed(3)+')';
 const rw=win(t,T.rp16-.1,S(17).start+.15,.3);rp.hidden=rw<=.01;rp.style.opacity=rw.toFixed(3);
 if(rw<=.01)return;
 const k1=eio((t-T.rp16)/.5), k2=eio((t-T.rp16b)/.6), k3=eio((t-T.card16)/.6);
 segs[0].forEach((s,k)=>{s.style.left=(25+k*(46+12*k1)-18*k1)+'px';s.style.top=(137)+'px';s.style.borderColor=k1>.5?'#f2b632':'#3d7bd9';});
 segs[1].forEach((s,k)=>{const a=[-60,-20,25,65][k];s.style.left=(102+ (k-1.5)*30*(1-k2)+ 70*Math.cos(a*Math.PI/180)*k2 - 23)+'px';s.style.top=(137+90*Math.sin(a*Math.PI/180)*k2)+'px';s.style.opacity=(.4+.6*k2).toFixed(3);});
 segs[1].forEach(s=>s.style.display='none');
 miceR.forEach((m,k)=>{const a=[-60,-20,25,65][k];const dx=[-80,80,-80,80][k],dy=[-75,-75,40,40][k];let p=K.compose({x:125+dx*k2,tag:String(k+1),letter:'none',envShow:1},E2.runCycle(k2*14+k,k2<1?1:0));p.opacity=k2>.02?1:0;p.scale=.8;p.tailPhase=-45;E2.poseBit(m,p,250+dy*k2);});
 segs[2].forEach((s,k)=>{s.style.left=(31+k*46*1)+'px';s.style.top=(137+(k%2?-60:60)*(1-k3))+'px';s.style.opacity=(.3+.7*k3).toFixed(3);s.style.borderRadius=k3>.95?'0':'6px';s.style.borderColor=k3>.95?'#3f9a5f':'#3d7bd9';s.style.background=k3>.95?'#d7f0d9':'#dbe8fb';});
});
/* scene H */
const G=[540,960], A=[540,1380], L=[250,540], Rr=[830,540];
scene('sH',[[S(17).start,S(18).start+XF,XF]],el=>{
 div('mapg','',el);
 const roads=[{from:A,to:G,bend:0},{from:G,to:L,bend:40},{from:G,to:Rr,bend:-40}].map((r,i)=>{const h=div('wo','',el);h.innerHTML=K.road.svg('rH'+i,{width:50});return {el:h.firstChild,r};});
 const brk=div('brk','',el,'<i></i><i></i>');
 const gh=div('wo','left:'+G[0]+'px;top:'+(G[1]+60)+'px',el);gh.innerHTML=K.gate.svg('gH',{scale:.75,sign:false});const gate=gh.firstChild;
 const ch=[L,Rr].map((p,i)=>{const h=div('wo','left:'+p[0]+'px;top:'+(p[1]-10)+'px',el);h.innerHTML=K.castle.svg('cH'+i,{kind:'site',scale:.55});return h.firstChild;});
 const arrows=[-1,1].map(d=>div('arrow','',el,'<svg width="150" height="70" viewBox="0 0 150 70" style="position:absolute;left:'+(d<0?-150:0)+'px;top:-35px;transform:scaleX('+(d<0?1:-1)+')"><path d="M140 35 H40" stroke="#f2b632" stroke-width="16" stroke-linecap="round"/><path d="M52 8 L14 35 L52 62 Z" fill="#f2b632" stroke="#3b2a5e" stroke-width="5" stroke-linejoin="round"/></svg>'));
 const dots=[...Array(6)].map((_,k)=>{const d=div('mm','',el);d.innerHTML='<svg width="64" height="64" viewBox="-32 -32 64 64" style="position:absolute;left:-32px;top:-32px;overflow:visible;transform:scale(1.3)"><ellipse rx="17" ry="22" fill="'+FURS[k+1]+'" stroke="#3b2a5e" stroke-width="4"/><circle cx="-13" cy="-16" r="9" fill="'+FURS[k+1]+'" stroke="#3b2a5e" stroke-width="3.5"/><circle cx="13" cy="-16" r="9" fill="'+FURS[k+1]+'" stroke="#3b2a5e" stroke-width="3.5"/><rect x="-11" y="-2" width="22" height="15" rx="3" fill="#fffaf0" stroke="#3b2a5e" stroke-width="3"/></svg>';return d;});
 SFX.click.push(T.brk17,T.swing17+.2);
 return t=>{
  const u0=S(17).start, bad=t>=T.brk17;
  roads.forEach((o,i)=>K.road.pose(o.el,Object.assign({progress:1,dash:t,state:i===1&&bad?'bad':i===2&&t>=T.swing17?'focus':'',opacity:i===1&&bad?1-.5*eio((t-T.brk17-.3)/.4):1},o.r)));
  const bp=K.road.at(roads[1].r,.55),bk=eback((t-T.brk17)/.35);brk.style.display=bad?'':'none';brk.style.transform='translate('+bp.x.toFixed(1)+'px,'+bp.y.toFixed(1)+'px) scale('+(1.4*bk).toFixed(3)+')';
  const sw=-.8+1.6*eio((t-T.swing17)/.45);
  K.gate.pose(gate,K.compose({state:t>=T.brk17&&t<S(18).start?'focus':'',swing:sw},E2.idleK(t,31),{bob:.6*bump(c01((t-T.swing17)/.45))}));
  // guard: arm points left, drops on the break, flips and points right on 「改」
  const sw2=c01((t-T.swing17+.1)/.35);E2.guardPoint(gate,sw2<.5?-1:1,sw2<.5?(1-eio(c01((t-T.brk17-.2)/.3))*.6)*(1-2*sw2)+0:(2*sw2-1));
  const wl=1-eio((t-T.swing17)/.25), wr=eio((t-T.swing17-.15)/.3);
  arrows.forEach((a,i)=>{const w=i?wr:wl*(t>=u0?1:0);a.style.display=w>.01?'':'none';a.style.opacity=w.toFixed(3);a.style.transform='translate('+(G[0]+(i?150:-150)+(i?1:-1)*10*Math.sin(t*8)).toFixed(1)+'px,'+(G[1]-150)+'px)';});
  K.castle.pose(ch[0],{flagWave:t,state:''});K.castle.pose(ch[1],{flagWave:t+1,state:t>=T.swing17?'focus':''});
  dots.forEach((d,k)=>{const st=k<2?u0+.05+k*.32:T.swing17+.25+(k-2)*.38-1/.55;const s=(t-st)*.55;if(s<=0){d.style.display='none';return;}
   // mice that reach the gate before the break go left (two of them, ahead); later ones go right after the swing
   const early=k<2;let p;
   if(s<1)p=K.road.at(roads[0].r,s);
   else{const s2=s-1;
    if(early){p=K.road.at(roads[1].r,Math.min(s2,.48));}
    else{p=K.road.at(roads[2].r,c01(s2));if(s2>=1){d.style.display='none';return;}}}
   const stop=early&&s-1>.48;d.style.display='';
   d.style.transform='translate('+p.x.toFixed(1)+'px,'+p.y.toFixed(1)+'px) rotate('+(p.angle+90).toFixed(1)+'deg) scale('+(stop?1:1+.08*Math.abs(Math.sin(s*40))).toFixed(3)+')';});
 };
});
})();

(function(){
/* scene I (shot 18): Bit at a fork, a big castle on each side; tilts its head (no hands), looks at the blank spot on its envelope, a "?" pops up */
const {S,T,K,R,div,groundProps,scene,camT,camKeys,eio,eo,eback,bump,c01,lerp,GY,mkBit,poseBit,idleP,BIT_FUR,XF}=E2;
scene('sI',[[S(18).start,E2.TOTAL+1,XF]],el=>{
 const cam=div('cam','',el);
 div('skyo','height:1300px',cam);
 const clouds=[[100,260],[720,200],[430,380]].map(([x,y])=>div('cloud','left:'+x+'px;top:'+y+'px',cam));
 div('grass','height:1400px',cam);
 // fork: road from the bottom splits to two castles
 const rs=[{from:[540,1700],to:[540,1330],bend:0},{from:[540,1330],to:[250,1150],bend:-60},{from:[540,1330],to:[810,1150],bend:60}].map((r,i)=>{const h=div('wo','',cam);h.innerHTML=K.road.svg('rI'+i,{width:60});return {el:h.firstChild,r};});
 const cs=[250,810].map((x,i)=>{const h=div('host','left:'+x+'px;top:1160px',cam);h.innerHTML=K.castle.svg('cI'+i,{kind:'site',scale:.6});return h.firstChild;});
 groundProps(cam,['tuft','peb'],10);
 const bit=mkBit(cam,{scale:1.35,body:BIT_FUR});
 const qm=div('', 'position:absolute;left:0;top:0;font-size:130px;font-weight:900;color:#3b2a5e;line-height:1;width:100px;margin-left:-50px;text-align:center;transform-origin:50% 100%',cam,'?');
 return t=>{
  const c=camKeys(t,[[S(18).start,2.6,1.06,580]],1,580);cam.style.transform=camT(c);
  clouds.forEach((d,i)=>d.style.transform='translateX('+(14*Math.sin(t*.4+i*2)).toFixed(1)+'px)');
  rs.forEach(o=>K.road.pose(o.el,Object.assign({progress:1,dash:t},o.r)));
  cs.forEach((e,i)=>K.castle.pose(e,{flagWave:t+i,flagText:'网站'}));
  const u=t-S(18).start;
  let p=K.compose({x:540,tag:'',letter:'none'},idleP(t,51));
  // look left, then right (shot start), then head tilt on 「怎么」, then down at the blank tag on 「城堡」, up on the end
  const lr=eio(u/.4)*(1-eio((u-.6)/.4)), rl=eio((u-.6)/.4)*(1-eio((t-T.scratch18)/.3));
  p.headTurn=(p.headTurn||0)-.9*lr+.9*rl;
  const tl=(t-T.scratch18)/1.0;if(tl>0)p=K.compose(p,R.shakeHead(c01(tl),1.5),{headTilt:-10*eio(tl/.3)*(1-eio((t-T.env18)/.3))});
  const dn=eio((t-T.env18)/.3)*(1-eio((t-T.env18-.9)/.3));p.headTilt=(p.headTilt||0)+18*dn;p.envState=dn>.3?'focus':'';
  const up=eio((t-T.env18-.9)/.35);p.headTilt-=6*up;p.eyes=up>.3?'wide':'';p.mouth=up>.3?'o':'';
  poseBit(bit,p,GY);
  const qw=eback((t-T.scratch18-.15)/.45);qm.style.display=qw>.01?'':'none';
  if(qw>.01)qm.style.transform='translate(640px,'+(GY-440)+'px) scale('+qw.toFixed(3)+') rotate('+(8*Math.sin(t*3)).toFixed(1)+'deg)';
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

