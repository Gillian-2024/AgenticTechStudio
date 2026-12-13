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
