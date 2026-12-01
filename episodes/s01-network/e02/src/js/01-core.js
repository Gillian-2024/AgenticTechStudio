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
