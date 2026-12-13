(function(){
'use strict';
const TOTAL=TIMELINE.total,S=n=>TIMELINE.shots[n-1],BT=VoiceBeats(TIMELINE);
const W=(shot,phrase,n)=>BT.at(shot,phrase,n||0),K=S01Kit,C=K.C,R=MouseRig;
const $=id=>document.getElementById(id),world=$('world'),stage=$('stage');
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),c01=x=>clamp(x,0,1),lerp=(a,b,k)=>a+(b-a)*k;
const eio=x=>{x=c01(x);return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;};
const eo=x=>1-Math.pow(1-c01(x),3),bump=x=>(x<=0||x>=1?0:Math.sin(Math.PI*x));
const win=(t,a,b,r)=>eio((t-a)/r)*(1-eio((t-b+r)/r));
const hash=K.hash,SCX=540,SCY=1280,SAFE={x0:60,x1:890,y0:200,y1:1460};
const SCENES={};
function fit(){const s=Math.min(innerWidth/1080,innerHeight/1920);stage.style.transform='scale('+s+')';stage.style.left=(innerWidth-1080*s)/2+'px';stage.style.top=(innerHeight-1920*s)/2+'px';}
addEventListener('resize',fit);fit();
function shotAt(t){for(const s of TIMELINE.shots)if(t>=s.start&&t<s.end)return s;return TIMELINE.shots[t>=TOTAL?TIMELINE.shots.length-1:0];}
function sceneAt(t){const s=shotAt(t);return {s,n:s.shot,u:c01((t-s.start)/(s.end-s.start)),cfg:SCENES[s.shot]||{}};}
let cam={s:1,x:540,y:1100};
const scr=(x,y)=>({x:(x-cam.x)*cam.s+SCX,y:(y-cam.y)*cam.s+SCY});
function camAt(t){const q=sceneAt(t),c=q.cfg.cam||{s:.65,x:540,y:1100},d=q.cfg.camTo||c;
 const m=q.cfg.cameraEase===false?q.u:eio(q.u);return {s:lerp(c.s,d.s,m),x:lerp(c.x,typeof d.x==='function'?d.x(t,q):d.x,m),y:lerp(c.y,d.y,m)};}
const objs=[];
function addObj(el,x,y,hw,up,dn){const o={el,x,y,hw,up,dn};objs.push(o);return o;}
function mk(html,cls,host){const d=document.createElement('div');d.className=cls||'wo';d.innerHTML=html;(host||world).appendChild(d);return d;}
function z(el,y){el.style.zIndex=String(1000+Math.round(y));}
function cull(o){if(!o)return true;const a=scr(o.x-o.hw,o.y-o.up),b=scr(o.x+o.hw,o.y+o.dn);
 const off=b.x<-20||a.x>1100||b.y<-20||a.y>1940;o.el.style.display=off?'none':'';return !off;}
function subAt(t){for(const s of TIMELINE.shots)for(const c of(s.subs||[]))if(t>=c.t0&&t<c.t1)return c.text;return '';}
function idlePose(t,seed){const i=K.idle(t,seed);return {squash:.025*i.breath,blink:i.blink,eyes:'open',headTurn:i.look};}
function runPose(u,dir){dir=dir||1;const antic=eio(c01(u/.14)),land=eio(c01((u-.88)/.12)),move=bump(c01((u-.1)/.8));
 return {squash:.48*antic*(1-eio(c01((u-.14)/.08)))+.45*land-.1*move,y:-30*Math.abs(Math.sin(c01((u-.12)/.78)*Math.PI*5))*move,
 lean:(-8*antic*(1-move)+9*move)*dir,headTurn:dir,eyes:move>.2?'wide':'open',tailPhase:16*Math.sin(u*Math.PI*8)*move};}
function pop(t,t0,d){return K.popIn((t-t0)/d).scale;}
function mkLabel(id,text){const d=document.createElement('div');d.id=id;d.className='mapLabel';d.textContent=text;$('labels').appendChild(d);return d;}
function placeLabel(el,x,y,show){const p=scr(x,y),w=el.offsetWidth||120,h=el.offsetHeight||52;
 const ok=show&&p.x-w/2>=SAFE.x0&&p.x+w/2<=SAFE.x1&&p.y-h>=SAFE.y0&&p.y<=SAFE.y1;
 el.hidden=!ok;if(ok){el.style.left=p.x+'px';el.style.top=p.y+'px';}return ok;}
// Slow, seeded ocean life: three depth layers, all pure functions of t.
const glows=[[280,350,560],[720,800,680],[280,1600,520]].map((b,i)=>{const d=document.createElement('div');d.className='seaGlow';
 d.style.cssText='left:'+(b[0]-b[2]/2)+'px;top:'+(b[1]-b[2]/2)+'px;width:'+b[2]+'px;height:'+b[2]+'px';$('bg').appendChild(d);return{d,b,i};});
const waves=[];for(let i=0;i<30;i++){const d=document.createElement('div');d.className='wave';const x=10+hash(i+3)*860,y=180+hash(i+8)*1300;
 d.style.left=x+'px';d.style.top=y+'px';d.style.opacity=.25+.45*hash(i+11);$('bg').appendChild(d);waves.push({d,x,y,seed:i});}
const clouds=[];[[80,150,.8],[730,310,.6],[370,80,.45],[840,1300,.5]].forEach((b,i)=>{const d=document.createElement('div');d.className='cloud';
 d.style.transform='scale('+b[2]+')';$('bg').appendChild(d);clouds.push({d,x:b[0],y:b[1],s:b[2],seed:i});});
function renderBackground(t){glows.forEach(({d,b,i})=>{d.style.transform='translate('+Math.sin(t*.25+i)*22+'px,'+Math.cos(t*.2+i)*18+'px) scale('+(1+.06*Math.sin(t*.4+i))+')';});
 waves.forEach(o=>{o.d.style.transform='translate('+Math.sin(t*.45+o.seed)*24+'px,'+Math.cos(t*.35+o.seed)*7+'px) scaleX('+(1+.12*Math.sin(t*.4+o.seed))+')';});
 clouds.forEach(o=>{o.d.style.left=(o.x+Math.sin(t*.08+o.seed)*34)+'px';o.d.style.top=(o.y+Math.cos(t*.12+o.seed)*10)+'px';});
 $('fore').style.backgroundPosition=Math.sin(t*.25)*18+'px 0,'+Math.cos(t*.2)*25+'px 0';}
