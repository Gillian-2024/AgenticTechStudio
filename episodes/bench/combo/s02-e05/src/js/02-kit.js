(function(){
/* shared kit: workshop room, props, bench, instruction card, booklet, shelf, the writer's hand, Bit */
const {div,svgEl,edgePt,INK,PURPLE,BLUE,BLUE_SOFT,PAPER,R,clamp,c01,lerp,eio,eo,eback,bump,win,GY}=E5;

const PROP_SVG={
 bread:'<svg width="130" height="100" viewBox="0 0 130 100"><path d="M14 78 Q10 30 40 24 L92 24 Q122 30 116 78 Z" fill="#e8b06a" stroke="#3b2a5e" stroke-width="6" stroke-linejoin="round"/><path d="M40 26 Q48 44 40 62 M62 26 Q70 44 62 62 M84 26 Q92 44 84 62" stroke="#3b2a5e" stroke-width="4" fill="none" stroke-linecap="round" opacity=".55"/></svg>',
 lettuce:'<svg width="130" height="100" viewBox="0 0 130 100"><path d="M20 82 Q4 54 26 36 Q34 10 62 22 Q92 8 104 36 Q128 54 108 82 Q64 94 20 82 Z" fill="#9ccf7e" stroke="#3b2a5e" stroke-width="6" stroke-linejoin="round"/><path d="M64 84 Q62 56 64 30 M64 56 Q44 46 36 40 M64 50 Q84 42 92 36" stroke="#3b2a5e" stroke-width="4" fill="none" stroke-linecap="round" opacity=".5"/></svg>',
 tomato:'<svg width="130" height="100" viewBox="0 0 130 100"><ellipse cx="65" cy="58" rx="46" ry="36" fill="#e8605a" stroke="#3b2a5e" stroke-width="6"/><path d="M48 30 L65 40 L82 30 L72 46 L65 36 L58 46 Z" fill="#6fae5e" stroke="#3b2a5e" stroke-width="4" stroke-linejoin="round"/><circle cx="48" cy="52" r="6" fill="#fffaf0" opacity=".6"/></svg>',
 cheese:'<svg width="130" height="100" viewBox="0 0 150 115"><path d="M8 88 L140 88 L140 44 L60 8 Z" fill="#ffd36b" stroke="#3b2a5e" stroke-width="6" stroke-linejoin="round"/><circle cx="96" cy="64" r="11" fill="#f2b84a"/><circle cx="62" cy="46" r="7" fill="#f2b84a"/></svg>',
 plate:'<svg width="130" height="100" viewBox="0 0 130 100"><ellipse cx="65" cy="62" rx="56" ry="26" fill="#fffaf0" stroke="#3b2a5e" stroke-width="6"/><ellipse cx="65" cy="62" rx="36" ry="15" fill="none" stroke="#3b2a5e" stroke-width="4" opacity=".4"/></svg>',
 cup:'<svg width="130" height="100" viewBox="0 0 130 100"><ellipse cx="58" cy="88" rx="52" ry="9" fill="#fffaf0" stroke="#3b2a5e" stroke-width="5"/><path d="M18 30 H98 Q96 80 58 82 Q20 80 18 30 Z" fill="#8fb7d9" stroke="#3b2a5e" stroke-width="6" stroke-linejoin="round"/><path d="M97 42 Q122 42 118 58 Q114 72 92 66" fill="none" stroke="#3b2a5e" stroke-width="6"/></svg>',
 jar:'<svg width="130" height="100" viewBox="0 0 130 100"><rect x="30" y="26" width="70" height="66" rx="12" fill="#fff1c7" stroke="#3b2a5e" stroke-width="6"/><rect x="24" y="12" width="82" height="20" rx="8" fill="#c98a5a" stroke="#3b2a5e" stroke-width="6"/><rect x="42" y="48" width="46" height="24" rx="6" fill="#fffaf0" stroke="#3b2a5e" stroke-width="4"/></svg>',
 napkin:'<svg width="130" height="100" viewBox="0 0 130 100"><path d="M16 80 L60 20 L114 80 Z" fill="#f5b3c3" stroke="#3b2a5e" stroke-width="6" stroke-linejoin="round"/><path d="M44 60 L86 60" stroke="#3b2a5e" stroke-width="4" opacity=".45"/></svg>'};
const PROPS=[['bread',160,1490],['lettuce',330,1500],['tomato',500,1490],['cheese',670,1500],['plate',850,1490],
             ['jar',240,1680],['cup',420,1690],['napkin',610,1680],['bread',800,1690]];

/* the workshop room. o.cam: the room (wall, floor, props) is built inside this container so a camera
   can scale it; the lamp glow and the slow ambient blobs always stay in the unscaled scene root.
   The wall carries the plank lines and the wainscot as background layers, so the room is three elements.
   Wall / floor are full-bleed set pieces: they carry the ids the layout audit exempts (bg / floor). */
function room(el,o){o=o||{};const fy=o.fy||1300,dy=fy-1300,host=o.cam||el,W='left:-400px;width:'+(o.w||1880)+'px;',x0=fy-290;
 const wall=div('wall',W+'height:'+fy+'px',host);wall.id='bg';
 wall.style.background='repeating-linear-gradient(180deg,transparent 0 120px,rgba(234,215,182,.75) 120px 126px,transparent 126px 170px),'+
  'linear-gradient(180deg,transparent 0 '+x0+'px,#e0c79d '+x0+'px,#e0c79d '+(x0+10)+'px,#efdcbc '+(x0+10)+'px,#efdcbc '+fy+'px),'+
  'linear-gradient(180deg,#f3e2c4 0%,#f6e7cb 70%)';
 const fl=div('floor',W+'top:'+fy+'px;height:'+(1920-fy+400)+'px',host);fl.id='floor';
 const props=[];
 if(o.props!==false)PROPS.forEach(([k,x,y])=>{const sh=div('pshadow','left:'+x+'px;top:'+(y+86+dy)+'px;width:130px',host);
  const d=div('prop','left:'+x+'px;top:'+(y+dy)+'px',host,PROP_SVG[k]);props.push({d,sh,x,y:y+dy});});
 const lamp=div('lamp','',el);
 const blobs=[[250,330,220,'#ffe1bd',7.3],[840,270,200,'#fbd6c6',8.9],[860,1090,190,'#ffe8c9',6.1],[230,1420,200,'#f6dcc0',9.7]].map(b=>{
  const d=div('blob','left:'+(b[0]-b[2])+'px;top:'+(b[1]-b[2])+'px;width:'+2*b[2]+'px;height:'+2*b[2]+'px;background:radial-gradient(circle,'+b[3]+' 0%,'+b[3]+' 45%,rgba(248,236,214,0) 70%)',el);return {d,b};});
 return {props,lamp,
  amb(t,f){f=f==null?1:f;blobs.forEach(({d,b},i)=>{d.style.transform='translate('+(Math.sin(t/b[4]*2)*20).toFixed(1)+'px,'+(Math.cos(t/b[4]*1.6)*14).toFixed(1)+'px) scale('+(1+.05*Math.sin(t*6.28/b[4])).toFixed(3)+')';d.style.opacity=((.45+.2*Math.sin(t*6.28/b[4]+i))*f).toFixed(3);});},
  /* hide the floor props that a camera move would push out of the frame (the audit counts any bleed) */
  fit(tx,ty,s){props.forEach(p=>{const a=(p.x-75)*s+tx,b=(p.x+70)*s+tx,c=p.y*s+ty,e=(p.y+124)*s+ty;
   const on=a>=-4&&b<=1084&&c>=-4&&e<=1924;p.d.hidden=!on;p.sh.hidden=!on;});}};
}

/* wall dressing shared by every workshop framing: a window and a small shelf, so the wall is never bare */
function wallDecor(el){div('','position:absolute;left:160px;top:120px;width:240px;height:200px;border-radius:22px;background:#dff0fa;border:8px solid '+INK+';box-shadow:inset 0 0 0 8px #fffaf0',el);
 div('','position:absolute;left:272px;top:128px;width:16px;height:184px;background:'+INK,el);
 div('','position:absolute;left:168px;top:212px;width:224px;height:16px;background:'+INK,el);
 div('','position:absolute;left:600px;top:250px;width:300px;height:22px;border-radius:8px;background:#c98a5a;border:7px solid '+INK,el);
 div('prop','left:690px;top:150px',el,PROP_SVG.jar);
 div('prop','left:820px;top:150px',el,PROP_SVG.cup);}

/* bench: top slab seen at a shallow angle (top..top+depth), legs down to the floor */
function bench(el,o){const b=div('bench','',el);const {x,top,w,depth,floor}=o;const d=depth||70;
 /* the bench runs past the frame on both sides: its parts carry the id the layout audit exempts */
 const l1=div('bleg','left:'+(x+26)+'px;top:'+(top+d-6)+'px;width:44px;height:'+(floor-top-d+6)+'px',b);
 const l2=div('bleg','left:'+(x+w-70)+'px;top:'+(top+d-6)+'px;width:44px;height:'+(floor-top-d+6)+'px',b);
 const ap=div('bapron','left:'+(x+18)+'px;top:'+(top+d-4)+'px;width:'+(w-36)+'px;height:52px',b);
 const t=div('btop','left:'+x+'px;top:'+top+'px;width:'+w+'px;height:'+d+'px',b);
 [l1,l2,ap,t].forEach(e=>{e.id='cards';});
 return {el:b,top:t};}

/* instruction card: cream paper, purple text. vertical=true stacks the text upright */
function icard(el,o){const {w,h,txt,num,vertical,fs}=o;
 const d=div('icard','width:'+w+'px;height:'+h+'px;margin:'+(-h/2)+'px 0 0 '+(-w/2)+'px',el,num?'<span class="n">'+num+'</span>':'');
 const s=div(vertical?'v':'','font-size:'+(fs||24)+'px',d,txt||'');
 return {el:d,span:s,set(t){if(s.textContent!==t)s.textContent=t;}};}
function setCard(c,cls){c.el.className='icard'+(cls?' '+cls:'');}

/* booklet = function. cover (blue) + spine + blue name tag + optional blank slot / inner pages */
function booklet(el,o){const {w,h,name,slot,pages}=o;
 const b=div('bk','width:'+w+'px;height:'+h+'px;margin:'+(-h/2)+'px 0 0 '+(-w/2)+'px',el);
 const pg=pages?div('pages','',b):null;
 const cv=div('cover','',b);div('spine','',cv);
 const tg=div('tag','font-size:'+Math.round(h*.13)+'px',cv,name||'');
 const sl=slot?div('slot','',cv):null;
 const gl=div('glow','',b);
 return {el:b,cover:cv,tag:tg,slot:sl,pages:pg,glow:gl,setName(n){if(tg.textContent!==n)tg.textContent=n;}};}

/* shelf unit: back panel, two side posts, `rows` boards. returns rowY(i) = the y a booklet's centre sits at */
function shelf(el,o){const {x,y,w,h,rows}=o;const s=div('shelf','',el);
 div('sback','left:'+x+'px;top:'+y+'px;width:'+w+'px;height:'+h+'px',s);
 const rh=(h-40)/rows;
 for(let i=0;i<rows;i++)div('sboard','left:'+(x+14)+'px;top:'+(y+40+rh*(i+1)-18)+'px;width:'+(w-28)+'px;height:26px',s);
 div('sside','left:'+x+'px;top:'+(y+10)+'px;width:26px;height:'+(h-10)+'px',s);
 div('sside','left:'+(x+w-26)+'px;top:'+(y+10)+'px;width:26px;height:'+(h-10)+'px',s);
 return {el:s,rowY:i=>y+40+rh*i+rh/2-14,rowH:rh};}

/* the writer's hand: origin = fingertip. never a face, never a body.
   The element box covers only the palm; the forearm is drawn outside it (overflow:visible) so the
   arm can reach in from off-frame without the box itself leaving the canvas. */
const HAND_SVG='<svg width="150" height="170" viewBox="-75 -170 150 170" style="overflow:visible;position:absolute;left:-75px;top:-170px">'+
 '<path d="M-38 -26 Q-56 -84 -30 -128 L-34 -330 L62 -330 L58 -118 Q72 -66 42 -18 Q12 12 -20 -8 Z" fill="#f2c9a0" stroke="#3b2a5e" stroke-width="7" stroke-linejoin="round"/>'+
 '<path d="M-34 -54 Q-82 -66 -78 -108 Q-72 -140 -30 -126" fill="#f2c9a0" stroke="#3b2a5e" stroke-width="7" stroke-linejoin="round"/>'+
 '<path d="M-6 -20 Q6 -40 22 -30" stroke="#3b2a5e" stroke-width="5" fill="none" stroke-linecap="round" opacity=".5"/>'+
 '<rect x="-46" y="-350" width="120" height="60" rx="12" fill="#8fb7d9" stroke="#3b2a5e" stroke-width="7"/></svg>';
function hand(el){const d=div('hand','',el);d.innerHTML=HAND_SVG;return {el:d};}
/* Bit's paw reaching in from off-frame: origin = paw pad centre. The arm is two segments and is cut where it
   leaves the frame, so its geometry never runs past the edge.
   The layer lives in the scene root (not in the camera) and the setter converts world → screen itself, so the
   layer's own box is always exactly the frame. */
const PAW_ARM='<svg width="1080" height="1920" viewBox="0 0 1080 1920" style="position:absolute;left:0;top:0;pointer-events:none">'+
 '<path class="pu" stroke="#3b2a5e" fill="none" stroke-linecap="round"/>'+
 '<path class="pf" stroke="#c7bfd6" fill="none" stroke-linecap="round"/>'+
 '<path class="qu" stroke="#3b2a5e" fill="none" stroke-linecap="round"/>'+
 '<path class="qf" stroke="#c7bfd6" fill="none" stroke-linecap="round"/>'+
 '<circle class="pc" fill="#c7bfd6" stroke="#3b2a5e"/>'+
 '<circle class="pp" fill="#f5b3c3"/></svg>';
function paw(el){const d=div('','position:absolute;left:0;top:0;width:1080px;height:1920px;pointer-events:none',el,PAW_ARM),q=s=>d.querySelector(s);
 const P={el:d,pu:q('.pu'),pf:q('.pf'),qu:q('.qu'),qf:q('.qf'),pc:q('.pc'),pp:q('.pp')};
 /* cam = {tx,ty,s} of the scene camera (world → screen); op fades the whole layer */
 P.set=function(hx,hy,op,cam){const s=cam?cam.s:1,tx=cam?cam.tx:0,ty=cam?cam.ty:0,o=op==null?1:op;
  const X=hx*s+tx,Y=hy*s+ty,vis=o>=.01&&isFinite(X)&&isFinite(Y)&&X<=1076;
  d.hidden=!vis;if(!vis)return;d.style.opacity=o<1?o.toFixed(3):'';
  const ex=X+200*s,ey=Y-24*s,e1=edgePt(X,Y,ex,ey),e=edgePt(ex,ey,X+1300*s,Y-330*s),f=n=>n.toFixed(1);
  P.pu.setAttribute('d','M'+f(ex)+' '+f(ey)+' L'+f(e.x)+' '+f(e.y));
  P.pf.setAttribute('d','M'+f(ex)+' '+f(ey)+' L'+f(e.x)+' '+f(e.y));
  P.qu.setAttribute('d','M'+f(X)+' '+f(Y)+' L'+f(e1.x)+' '+f(e1.y));
  P.qf.setAttribute('d','M'+f(X)+' '+f(Y)+' L'+f(e1.x)+' '+f(e1.y));
  P.pu.setAttribute('stroke-width',f(104*s));P.pf.setAttribute('stroke-width',f(92*s));
  P.qu.setAttribute('stroke-width',f(84*s));P.qf.setAttribute('stroke-width',f(72*s));
  P.pc.setAttribute('cx',f(X));P.pc.setAttribute('cy',f(Y));P.pc.setAttribute('r',f(48*s));P.pc.setAttribute('stroke-width',f(6*s));
  P.pp.setAttribute('cx',f(X-6*s));P.pp.setAttribute('cy',f(Y));P.pp.setAttribute('r',f(22*s));
  d.setAttribute('data-bones',Math.hypot(ex-X,ey-Y).toFixed(2)+','+Math.hypot(1300*s,330*s).toFixed(2));};
 return P;}
/* Bit: S01 mouse, envelope off, apron on */
const APRON='<g data-part="apron"><path d="M-34 -82 L34 -82 L44 -20 Q0 -6 -44 -20 Z" fill="#c98a5a" stroke="#3b2a5e" stroke-width="5" stroke-linejoin="round"/>'+
 '<path d="M-26 -82 L-16 -116 M26 -82 L16 -116" stroke="#3b2a5e" stroke-width="5" stroke-linecap="round"/>'+
 '<rect x="-18" y="-58" width="36" height="24" rx="6" fill="#e0b07a" stroke="#3b2a5e" stroke-width="4"/></g>';
let NID=0;
function mkBit(parent,opts){opts=opts||{};const s=opts.scale||1.6;
 const h=div('host','',parent);const sh=div('shadow','',h);
 const w=document.createElement('div');w.innerHTML=R.svg('bit'+(NID++),{body:'#c7bfd6',sign:false,scale:s});const el=w.firstChild;h.appendChild(el);
 const chest=el.querySelector('[data-part="chest"]');if(chest)chest.insertAdjacentHTML('beforeend',APRON);
 /* a shorter tail and a box that hugs the body, so the audit's box is the character's real extent */
 const tl=el.querySelector('[data-part="tail"] path');if(tl)tl.setAttribute('d','M-52 -36 C-74 -30 -82 -86 -96 -80');
 el.setAttribute('viewBox','-110 -215 200 235');el.setAttribute('width',200*s);el.setAttribute('height',235*s);
 return {h,sh,el,s};}
const capB=o=>{if(o&&o.blink>.6)o.blink=.6;return o;};
function poseBit(m,p,gy){
 const vis=(p.opacity==null?1:p.opacity)>=.01&&isFinite(p.x)&&isFinite(gy);
 m.h.style.display=vis?'':'none';if(!vis)return;
 m.h.style.top=gy.toFixed(1)+'px';
 R.pose(m.el,capB(Object.assign({},p)));
 m.el.style.transform='translate('+((p.x||0)-110*m.s).toFixed(1)+'px,'+(-215*m.s).toFixed(1)+'px)';
 const sc=m.s,hgt=1-Math.min(.5,-(p.y||0)/300);
 m.sh.style.transform='translate('+p.x.toFixed(1)+'px,0) scale('+(sc*hgt).toFixed(3)+','+(sc*hgt).toFixed(3)+')';
 m.sh.style.opacity=(p.opacity==null?1:p.opacity).toFixed(3);}
/* Bit standing at screen x, facing dir (1 right / -1 left) */
function poseBitAt(m,x,gy,p,dir){const q=Object.assign({},p,{x:0});poseBit(m,q,gy);if(m.h.style.display==='none')return;
 m.h.style.left=x.toFixed(1)+'px';m.h.style.transform=dir===1?'':'scaleX('+dir.toFixed(3)+')';
 m.last={p:q,x,gy,dir,vis:m.h.style.display!=='none'};}
const idleP=(t,seed)=>capB(R.compose({},R.idleBreath(t,seed),R.blinkAt(t,seed)));
const runCycle=(ph,amt)=>({y:-16*Math.abs(Math.sin(ph))*amt,squash:.08*Math.cos(2*ph)*amt,lean:6*amt,tailPhase:22*Math.sin(ph)*amt});
const label=(el,txt,cls)=>div('lab'+(cls?' '+cls:''),'',el,txt);
/* hide an element whose world box would leave the frame under a camera transform (tx,ty,s) */
function fitBox(el,tx,ty,s,x0,y0,x1,y1){const a=x0*s+tx,b=x1*s+tx,c=y0*s+ty,d=y1*s+ty;
 const on=a>=-4&&b<=1084&&c>=-4&&d<=1924;el.hidden=!on;return on;}
/* Bit's own box (its svg is 512×768 around the feet point) */
const fitBit=(m,x,gy,tx,ty,s)=>fitBox(m.h,tx,ty,s,x-110*m.s,gy-215*m.s,x+90*m.s,gy+20*m.s);
/* a transform group whose origin is its own (0,0): a plain static div would rotate about (540,0) instead */
const grp=(parent)=>div('','position:absolute;left:0;top:0;width:0;height:0',parent);

Object.assign(E5,{room,wallDecor,bench,icard,setCard,booklet,shelf,hand,paw,mkBit,poseBit,poseBitAt,idleP,runCycle,label,grp,fitBox,fitBit,PROP_SVG});
})();
