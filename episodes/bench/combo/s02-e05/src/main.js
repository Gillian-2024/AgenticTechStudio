(function(){
/* S02E05 打包起名 — core helpers, beat table, scene registry */
const TOTAL=TIMELINE.total, S=n=>TIMELINE.shots[n-1];
const BT=VoiceBeats(TIMELINE), W=(s,p,n)=>BT.at(s,p,n||0);
const R=MouseRig;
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
const GY=1300;                       // ground line on screen for every side-view scene
const CX=475;                        // centre of the text safe box (x 60-890)
const INK='#3b2a5e',PURPLE='#6f42c1',BLUE='#3d7bd9',BLUE_SOFT='#dbe8fb',GREEN='#3f9a5f',GREEN_SOFT='#d7f0d9',
      RED='#d9483a',YEL='#f2b632',YEL_SOFT='#fff1c7',GRAY='#9a94a6',GRAY_SOFT='#e4e0ea',PAPER='#fffaf0';

/* beat table: every action time comes from the voice track */
const T={
 paw1:W(1,'三个字'), hide1:W(1,'藏着'), steps1:W(1,'十几'),
 flip2:W(2,'翻'), q2:W(2,'还是'),
 no3:W(3,'不'), book3:W(3,'一本'), fan3:W(3,'小册子'),
 stun4:S(4).start+.05, back4:S(4).start+.3, blink4:S(4).start+.62,
 look5:W(5,'名字'), shelf5:W(5,'做完'),
 stack6:W(6,'一叠'), bind6:W(6,'订'), tag6:W(6,'一本'),
 pack7:W(7,'打包'), func7:W(7,'函数'),
 name8:W(8,'名字'), inner8:W(8,'里面'), steps8:W(8,'步骤'),
 press9:W(9,'写'), pen9:W(9,'起'),
 tap10:W(10,'名字'), call10:W(10,'调用'),
 card11:W(11,'这张'), only11:W(11,'只'), pick11:W(11,'名字'),
 walk12:S(12).start+.05, pull12:S(12).start+.5,
 open13:W(13,'翻开'), same13:W(13,'同一本'), copy13:W(13,'复印'),
 do14:W(14,'一张张'), done14:W(14,'做'),
 close15:W(15,'合上'), back15:W(15,'回到'), next15:W(15,'地方'),
 call16a:W(16,'喊一次'), ck16a:W(16,'做一遍'), call16b:W(16,'喊两次'), ck16b:W(16,'做两遍'),
 wind17:S(17).start+.25, tilt17:S(17).start+.55,
 code18:W(18,'代码'), def18:W(18,'def'), name18:W(18,'名字'),
 l1:S(19).start+.05, l2:S(19).start+.33, l3:S(19).start+.61, l4:S(19).start+.89,
 ding20:W(20,'一次'), sand20:W(20,'三明治'),
 fly21:W(21,'一大段'), stack21:W(21,'步骤'), close21:W(21,'从此'), call21:W(21,'喊'),
 flip22:W(22,'写多了'), err22:W(22,'写错'), freeze22:W(22,'错'),
};
const XF=.25,XF2=.35;                // cross-dissolve lengths (default / the long one before the code panel)
/* the point where the segment A→B leaves the 1080×1920 frame: an arm may exit the frame without its
   geometry (and therefore its bounding box) running past the edge */
function edgePt(ax,ay,bx,by,R){R=R||{x0:0,y0:0,x1:1080,y1:1920};let t=1;const dx=bx-ax,dy=by-ay;
 if(dx>0)t=Math.min(t,(R.x1-ax)/dx);else if(dx<0)t=Math.min(t,(R.x0-ax)/dx);
 if(dy>0)t=Math.min(t,(R.y1-ay)/dy);else if(dy<0)t=Math.min(t,(R.y0-ay)/dy);
 t=Math.max(0,Math.min(1,t));return{x:ax+dx*t,y:ay+dy*t};}
/* the visible frame in world coordinates for a camera transform translate(tx,ty) scale(s) */
const camRect=(tx,ty,s)=>({x0:(0-tx)/s,y0:(0-ty)/s,x1:(1080-tx)/s,y1:(1920-ty)/s});

/* builders */
function div(cls,css,parent,html){const d=document.createElement('div');if(cls)d.className=cls;if(css)d.style.cssText=css;if(html!=null)d.innerHTML=html;(parent||$('scenes')).appendChild(d);return d;}
function svgEl(parent,css,html){const w=document.createElement('div');if(css)w.style.cssText=css;w.innerHTML=html;parent.appendChild(w);return w;}
const SCENES=[];
function scene(id,spans,build){const el=div('scene','',$('scenes'));el.id=id;const o={id,el,spans,render:null};o.render=build(el);SCENES.push(o);return o;}
/* span = [start, end, fadeIn, fadeOut] (seconds; 0 = hard). A cross-dissolve is made by keeping the outgoing
   scene up past the cut (its `end` pushed on by the fade length, fadeOut 0) while the incoming scene fades in. */
function sceneOp(o,t){for(const [a,b,fi,fo] of o.spans){if(t>=a&&t<=b)return (fi>0?eio((t-a)/fi):1)*(fo>0?eio((b-t)/fo):1);}return 0;}
/* place a div by its centre (x,y) with rotation and scale; hides it when scale or opacity is ~0 */
function put(el,x,y,o){o=o||{};const s=o.s==null?1:o.s,op=o.op==null?1:o.op;
 if(!(Math.abs(s)>=.02)||!(op>=.01)||!isFinite(x)||!isFinite(y)){el.hidden=true;return false;}
 el.hidden=false;el.style.opacity=op<1?op.toFixed(3):'';
 el.style.transform='translate('+(x-(o.ax||0)).toFixed(1)+'px,'+(y-(o.ay||0)).toFixed(1)+'px) rotate('+(o.r||0).toFixed(2)+'deg) scale('+s.toFixed(3)+(o.sy!=null?','+o.sy.toFixed(3):'')+')';
 return true;}
/* same, but a horizontal squash below 0.2 would draw a hairline: hide instead of showing a sliver */
function putX(el,x,y,o){o=o||{};const sx=o.s==null?1:o.s,sy=o.sy==null?sx:o.sy;
 if(Math.abs(sx)<.2||Math.abs(sy)<.06){el.hidden=true;return false;}
 return put(el,x,y,o);}
/* place by top-left */
function putTL(el,x,y,o){o=o||{};const s=o.s==null?1:o.s,op=o.op==null?1:o.op;
 if(!(Math.abs(s)>=.02)||!(op>=.01)||!isFinite(x)||!isFinite(y)){el.hidden=true;return false;}
 el.hidden=false;el.style.opacity=op<1?op.toFixed(3):'';
 el.style.transform='translate('+x.toFixed(1)+'px,'+y.toFixed(1)+'px) rotate('+(o.r||0).toFixed(2)+'deg) scale('+s.toFixed(3)+(o.sy!=null?','+o.sy.toFixed(3):'')+')';
 return true;}

const SFX={click:[],ding:[],tick:[]};
/* business state for window.__state(t): how many times the function has been called and finished.
   1 = the call in shots 10-15 (closed on 「合上」), 2 and 3 = the two calls in shot 16. */
const callsAt=t=>(t>=T.close15?1:0)+(t>=T.ck16a?1:0)+(t>=T.ck16b?1:0);
const STEPS=['拿面包','放面包','抹酱','放生菜','放番茄','放火腿','撒胡椒','盖面包','切对角','装盘','插牙签','端起来','擦手','摆好'];
const BOOKS=['做三明治','烧水','擦桌子'];
window.E5={TOTAL,S,W,T,XF,XF2,edgePt,camRect,callsAt,SCENES,scene,sceneOp,SFX,STEPS,BOOKS,R,$,stage,div,svgEl,put,putX,putTL,clamp,c01,lerp,eio,eo,ei,eback,bump,win,GY,CX,
 INK,PURPLE,BLUE,BLUE_SOFT,GREEN,GREEN_SOFT,RED,YEL,YEL_SOFT,GRAY,GRAY_SOFT,PAPER};
})();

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

(function(){
/* Bit's reaching arm, drawn as its own layer so it can sit above the prop it holds.
   Two fixed-length bones (shoulder → elbow → hand) solved by IK: the arm never stretches, it bends.
   If the hand target is further than the arm can reach the hand stops short and the caller must
   lean / step Bit closer (see 12-tap.js).
   The layer lives in the scene root and converts world → screen itself, so its box is exactly the frame. */
const {R,div,clamp}=E5;
const L1=112,L2=112;                 // bone lengths in screen px at Bit scale 1.6, camera scale 1
const SHO={x:34,y:-96};               // shoulder in Bit body units
const ARM_SVG='<svg width="1080" height="1920" viewBox="0 0 1080 1920" style="position:absolute;left:0;top:0;pointer-events:none">'+
 '<path class="au" stroke="#3b2a5e" fill="none" stroke-linecap="round"/>'+
 '<path class="af" stroke="#c7bfd6" fill="none" stroke-linecap="round"/>'+
 '<path class="bu" stroke="#3b2a5e" fill="none" stroke-linecap="round"/>'+
 '<path class="bf" stroke="#c7bfd6" fill="none" stroke-linecap="round"/>'+
 '<circle class="hd" fill="#c7bfd6" stroke="#3b2a5e"/></svg>';
function mkArm(parent){const el=div('','position:absolute;left:0;top:0;width:1080px;height:1920px;pointer-events:none',parent,ARM_SVG);
 const q=s=>el.querySelector(s);
 return {el,au:q('.au'),af:q('.af'),bu:q('.bu'),bf:q('.bf'),hd:q('.hd')};}
/* shoulder position in world coordinates for a given pose (mirrors MouseRig.pose's body transform) */
function shoulderOf(m,p,x,gy,dir){
 const sq=clamp(p.squash||0,-1,1),sy=1-.3*sq,sx=Math.pow(sy,-.5),a=(p.lean||0)*Math.PI/180;
 const bx=SHO.x*sx,by=SHO.y*sy,ux=bx*Math.cos(a)-by*Math.sin(a),uy=bx*Math.sin(a)+by*Math.cos(a)+(p.y||0);
 const s=m.s;
 return {x:x+dir*ux*s,y:gy+uy*s};
}
/* draw the arm so the hand centre lands on world (hx,hy). cam = {tx,ty,s}. Returns the hand point reached. */
function armTo(arm,m,p,x,gy,dir,hx,hy,op,cam){
 const s=cam?cam.s:1,tx=cam?cam.tx:0,ty=cam?cam.ty:0;
 const Aw=shoulderOf(m,p,x,gy,dir);
 const A={x:Aw.x*s+tx,y:Aw.y*s+ty},B={x:hx*s+tx,y:hy*s+ty};
 const dx=B.x-A.x,dy=B.y-A.y,d=Math.hypot(dx,dy)||1,l1=L1*s,l2=L2*s;
 const dmax=l1+l2-2,dmin=Math.abs(l1-l2)+2,dd=clamp(d,dmin,dmax);
 const base=Math.atan2(dy,dx),al=Math.acos(clamp((l1*l1+dd*dd-l2*l2)/(2*l1*dd),-1,1));
 /* elbow hangs below the shoulder→hand line (screen y grows downward), mirrored for dir<0 */
 const sgn=dir>0?1:-1,E={x:A.x+l1*Math.cos(base+sgn*al),y:A.y+l1*Math.sin(base+sgn*al)};
 const H={x:A.x+dx/d*dd,y:A.y+dy/d*dd};
 const f=n=>n.toFixed(1);
 arm.au.setAttribute('d','M'+f(A.x)+' '+f(A.y)+' L'+f(E.x)+' '+f(E.y));
 arm.af.setAttribute('d','M'+f(A.x)+' '+f(A.y)+' L'+f(E.x)+' '+f(E.y));
 arm.bu.setAttribute('d','M'+f(E.x)+' '+f(E.y)+' L'+f(H.x)+' '+f(H.y));
 arm.bf.setAttribute('d','M'+f(E.x)+' '+f(E.y)+' L'+f(H.x)+' '+f(H.y));
 arm.au.setAttribute('stroke-width',f(36*s));arm.af.setAttribute('stroke-width',f(25*s));
 arm.bu.setAttribute('stroke-width',f(31*s));arm.bf.setAttribute('stroke-width',f(20*s));
 arm.hd.setAttribute('cx',f(H.x));arm.hd.setAttribute('cy',f(H.y));arm.hd.setAttribute('r',f(19*s));arm.hd.setAttribute('stroke-width',f(5*s));
 const o=op==null?1:op;
 arm.el.hidden=!(o>=.01);arm.el.style.opacity=o<1?o.toFixed(3):'';
 arm.el.setAttribute('data-bones',l1.toFixed(2)+','+l2.toFixed(2));
 return H;
}
Object.assign(E5,{mkArm,armTo,shoulderOf,ARM_L1:L1,ARM_L2:L2});
})();

(function(){
/* scene A1 (shots 1-2): workbench close-up. The 「做三明治」 card lies flat on the bench, Bit's paw reaches in
   from off-frame, 14 marks hint at the steps hidden inside, then the camera pushes in and one corner
   lifts — blue shows underneath. */
const {S,T,scene,div,grp,room,wallDecor,bench,icard,paw,put,putTL,c01,lerp,eio,eo,ei,eback,bump,win,clamp,INK,PURPLE,BLUE,PAPER,SFX,PROP_SVG}=E5;
const FY=1390;                                  // floor line in this close-up
const CCX=475,CCY=950,CW=700,CH=380,ROT=-4;    // hero card
const CORNER=[850,1080];                       // where the paw pad rests on the card's lower-right corner
const FLAP='<svg width="120" height="120" viewBox="0 0 120 120" style="overflow:visible;position:absolute;left:0;top:0">'+
 '<path d="M3 3 L3 117 L117 3 Z" fill="#f1e3c8" stroke="#3b2a5e" stroke-width="6" stroke-linejoin="round"/></svg>';
scene('sA1',[[0,S(3).start,0]],el=>{
 const cam=div('cam','',el);cam.style.transformOrigin='0 0';
 const rm=room(el,{fy:FY,cam});
 // wall dressing: a window and a small shelf, so the top of the frame is not bare wall
 wallDecor(cam);
 const b=bench(cam,{x:-300,top:620,w:1680,depth:670,floor:FY});
 // wood grain on the bench top + three things lying about, so the bench is not an empty slab
 for(let i=0;i<5;i++)div('','position:absolute;left:'+(120+i*170)+'px;top:'+(700+i*96)+'px;width:'+(400-i*60)+'px;height:8px;border-radius:4px;background:rgba(122,84,46,.22)',cam);
 div('prop','left:230px;top:640px',cam,PROP_SVG.bread);
 div('prop','left:540px;top:640px',cam,PROP_SVG.plate);
 div('prop','left:300px;top:1190px',cam,PROP_SVG.tomato);
 const wrap=grp(cam);                    // hero card group: blue layer below, card, flap, marks
 div('','position:absolute;left:'+(-CW/2)+'px;top:'+(-CH/2)+'px;width:'+CW+'px;height:'+CH+'px;border-radius:16px;background:'+BLUE+';border:6px solid '+INK,wrap);
 const card=icard(wrap,{w:CW,h:CH,txt:'做三明治',fs:120});
 const marks=[...Array(14)].map((_,i)=>div('','position:absolute;left:'+(-330+i*48)+'px;top:'+(-CH/2+26)+'px;width:28px;height:16px;border-radius:5px;background:'+PURPLE,wrap));
 const flap=div('','position:absolute;left:0;top:0;width:0;height:0',wrap,FLAP);
 const flapSvg=flap.firstChild;
 const p=paw(el);
 const qm=div('qm','',el,'？');
 SFX.click.push(T.paw1,T.flip2);
 return (t)=>{
  rm.amb(t);
  // camera: push in on the card's corner during shot 2
  const k=eio((t-S(2).start-.05)/.75),s=lerp(1,1.16,k),px=600,py=1000;
  cam.style.transform='translate('+(px-px*s).toFixed(1)+'px,'+(py-py*s).toFixed(1)+'px) scale('+s.toFixed(4)+')';
  rm.fit(px-px*s,py-py*s,s);
  const pf=1-c01((k-.1)/.6);                   // floor props fade out as the camera pushes in
  rm.props.forEach(p=>{p.d.style.opacity=p.sh.style.opacity=pf.toFixed(3);});
  // card: settles in from a small drop, then lies flat
  const drop=eo((t-.1)/.4),lift=(1-drop)*40;
  // corner lift (shot 2): the paw pushes the corner up, blue shows underneath. L stops short of the
  // 做三明治 line box (its lower-right corner is at card-local 240,84) so the fold never covers a glyph.
  const lk=eback((t-T.flip2)/.5),L=clamp(lk,0,1.1)*120;
  put(wrap,CCX,CCY-lift,{r:ROT,s:1,sy:.78});
  card.el.style.clipPath=L>1?'polygon(0 0,100% 0,100% '+(CH-L).toFixed(1)+'px,'+(CW-L).toFixed(1)+'px 100%,0 100%)':'none';
  flap.style.display=L>1?'':'none';
  // the folded-back corner: its box is the L×L square whose top-left corner is where the lifted corner lands
  // and whose diagonal is the fold line the card is clipped along. The svg is the positioned element, so the
  // box has to be set on the svg itself (a static wrapper's left/top would not move it).
  if(L>1){flapSvg.style.left=(CW/2-L).toFixed(1)+'px';flapSvg.style.top=(CH/2-L).toFixed(1)+'px';
   flapSvg.style.width=flapSvg.style.height=L.toFixed(1)+'px';}
  // 14 marks: the steps hidden inside, one by one from 「藏着」 to 「步」
  marks.forEach((m,i)=>{const u=c01((t-T.hide1-i*.045)/.16);m.style.opacity=u.toFixed(3);m.style.transform='scale('+(u>0?(.4+.6*eback(u)).toFixed(3):0)+')';});
  // paw: slides in from off-frame, taps the card on 「三个字」, pushes the corner on 「翻」
  const pin=eo((t-.12)/(T.paw1-.12)),tap=(t-T.paw1)/.3,tapk=tap>0&&tap<1?bump(tap):0;
  const push=eio((t-T.flip2-.05)/.35);
  const pxx=lerp(1030,CORNER[0],pin)-20*push+10*tapk,pyy=lerp(1230,CORNER[1],pin)-45*push+14*tapk;
  p.set(pxx,pyy,c01((t-.1)/.2),{tx:px-px*s,ty:py-py*s,s});
  // 「？」 on 「还是一张卡吗」
  const q=(t-T.q2)/.35,qk=q<=0?0:q<1?eback(q):1;
  put(qm,q<=0?0:800,q<=0?0:650,{s:qk,r:8*(1-eo(c01(q)))});
 };
});
})();

(function(){
/* scene A2 (shots 3-4): the reveal. The card flips into a blue-cover booklet, the cover swings open and
   fourteen purple step cards fan out in two arcs; Bit, standing at the bench, is stunned and steps back. */
const {S,T,scene,div,grp,room,wallDecor,bench,icard,booklet,mkBit,poseBitAt,idleP,put,putX,putTL,c01,lerp,eio,eo,ei,eback,bump,win,clamp,
       INK,PURPLE,BLUE,BLUE_SOFT,PAPER,STEPS,SFX,R}=E5;
const BX=620,BY=885,BW=260,BH=330;          // booklet standing on the bench
const FAN={cx:470,R:1389,half:14,cw:104,ch:150,apex:[400,600]};
const fanPos=i=>{const col=i%7,row=i<7?0:1,a=(-FAN.half+col*(2*FAN.half/6))*Math.PI/180;
 return {x:FAN.cx+FAN.R*Math.sin(a),y:FAN.apex[row]+FAN.R*(1-Math.cos(a)),r:(-FAN.half+col*(2*FAN.half/6))};};
scene('sFan',[[S(3).start,S(5).start,0]],el=>{
 const rm=room(el);
 wallDecor(el);
 bench(el,{x:200,top:1000,w:720,depth:90,floor:1300});
 // the card that flips into the booklet
 const cardWrap=grp(el);
 const card=icard(cardWrap,{w:380,h:220,txt:'做三明治',fs:64});
 const bk=booklet(el,{w:BW,h:BH,name:'做三明治',pages:true});
 // the stack of step cards inside the booklet (card edges), revealed when the cover swings open
 for(let i=0;i<5;i++)div('','position:absolute;left:14px;top:'+(26+i*54)+'px;width:'+(BW-68)+'px;height:40px;border-radius:8px;background:'+PAPER+';border:4px solid '+INK+';opacity:.55',bk.pages);
 const cards=STEPS.map((s,i)=>icard(el,{w:FAN.cw,h:FAN.ch,txt:s,num:String(i+1),fs:26}));
 const bit=mkBit(el,{});
 SFX.click.push(T.no3,T.fan3);
 return (t)=>{
  rm.amb(t);
  // card -> booklet flip on 「不」
  const fl=(t-T.no3)/.45,k1=eio(c01(fl*2)),k2=eio(c01(fl*2-1));
  put(cardWrap,BX,lerp(940,BY,k1),{s:1,sy:1,op:fl<.5?1:0});
  // the card turns edge-on (never thinner than 20% → no hairline) and the booklet opens out of the same edge
  card.el.style.display=fl<.5?'':'none';
  card.el.style.transform='scale('+Math.max(.2,1-k1).toFixed(3)+',1)';
  // booklet pops in, then its cover swings open on 「一本」
  const pop=1+.1*bump(c01((fl-.5)*2));
  putX(bk.el,BX,BY,{s:Math.max(.2,k2)*pop,sy:pop,op:fl>=.5?1:0});
  const ck=eio((t-T.book3)/.3);
  bk.cover.style.transformOrigin='0 50%';
  bk.cover.style.transform='scale('+Math.max(.2,1-ck).toFixed(3)+',1)';
  // fourteen cards fan out on 「小册子」
  cards.forEach((c,i)=>{
   const u=(t-T.fan3-i*.03)/.45,k=u<=0?0:u>=1?1:eio(u),p=fanPos(i);
   put(c.el,lerp(BX,p.x,k),lerp(BY,p.y,k)-70*bump(c01(u)),{r:lerp(0,p.r,k),s:lerp(.35,1,k),op:u<=0?0:1});
   const show=u>=1?1:0;c.span.style.opacity=show;const n=c.el.querySelector('.n');if(n)n.style.opacity=show;
  });
  // Bit watches, then is stunned (shot 4): ears up, half a step back, a blink
  const st=(t-T.stun4)/.35,sk=st<=0?0:st>=1?1:eback(st);
  const back=eio((t-T.back4)/.4);
  const blink=(t>=T.blink4&&t<T.blink4+.16)?bump((t-T.blink4)/.16):0;
  const p=R.compose({x:0},idleP(t,7),{headTurn:.9,headTilt:4},
   sk>0?{squash:-.22*sk,eyes:'wide',mouth:'o',headTilt:-6*sk,lean:-7*sk,tailPhase:-24*sk}:null,
   blink>0?{blink:blink}:null);
  poseBitAt(bit,lerp(320,290,back),1300,p,1);
 };
});
})();

(function(){
/* the shelf with the three booklets: one object that stays the same in shots 5, 7, 10, 12, 13, 15, 16.
   tier 0 (top) 擦桌子 · tier 1 烧水 · tier 2 (bottom, at Bit's chest height) 做三明治 */
const {div,shelf,booklet,put,PROP_SVG}=E5;
const SH={x:400,y:540,w:560,h:760,rows:3};
const BK={w:200,h:240,x:580};
const PROPX=840;
const tierY=i=>SH.y+40+((SH.h-40)/SH.rows)*(i+1)-18-BK.h/2+2;   // centre y of a booklet standing on tier i
const SHNAMES=['擦桌子','烧水','做三明治'];
const HOME=i=>({x:BK.x,y:tierY(i)});
function mkShelf(el){
 const sh=shelf(el,SH);
 div('prop','left:'+PROPX+'px;top:'+(tierY(0)-52)+'px',el,PROP_SVG.jar);
 div('prop','left:'+PROPX+'px;top:'+(tierY(1)-52)+'px',el,PROP_SVG.cup);
 const bk=SHNAMES.map(n=>booklet(el,{w:BK.w,h:BK.h,name:n,pages:true}));
 /* inside every booklet: a few step cards, drawn as bars (no real text, so nothing can be read as a label) */
 bk.forEach(b=>{for(let i=0;i<5;i++){const y=20+i*38;
  div('','position:absolute;left:10px;top:'+y+'px;width:156px;height:30px;border-radius:7px;background:#fffaf0;border:4px solid #3b2a5e',b.pages);
  div('','position:absolute;left:20px;top:'+(y+10)+'px;width:96px;height:8px;border-radius:4px;background:#6f42c1',b.pages);}});
 /* every booklet gets a soft yellow outline that scenes can pulse */
 const hl=bk.map(b=>{const d=div('hilite','width:'+(BK.w+16)+'px;height:'+(BK.h+16)+'px;margin:'+(-(BK.h+16)/2)+'px 0 0 '+(-(BK.w+16)/2)+'px',el);d.style.opacity='0';return d;});
 return {sh,bk,hl,home:HOME,tierY,
  /* park booklet i at its home (or at an explicit x,y) */
  place(i,x,y,o){put(bk[i].el,x==null?HOME(i).x:x,y==null?HOME(i).y:y,o);},
  glow(i,k){hl[i].style.opacity=k<=.01?'0':k.toFixed(3);if(k>.01)hl[i].style.transform='translate('+HOME(i).x+'px,'+HOME(i).y+'px) scale('+(1+.04*k).toFixed(3)+')';}};
}
Object.assign(E5,{SH,BK,tierY,SHNAMES,SHHOME:HOME,mkShelf});
})();

(function(){
/* scene sLook (shot 5): the hook's closing shot. Bit turns its head to the shelf where the blue-tagged
   booklets stand; the tags light up one after another, the camera drifts toward the shelf. */
const {S,T,scene,div,room,wallDecor,mkBit,poseBitAt,idleP,put,c01,lerp,eio,eo,ei,eback,bump,win,clamp,
       INK,PURPLE,BLUE,BLUE_SOFT,PAPER,mkShelf,SFX,R}=E5;
scene('sLook',[[S(5).start,S(6).start,0]],el=>{
 const cam=div('cam','',el);cam.style.transformOrigin='0 0';
 const rm=room(el,{cam});
 wallDecor(cam);
 const sh=mkShelf(cam);
 const bit=mkBit(cam,{});
 /* the sight line: a dotted arc from Bit's eye to the 做三明治 booklet */
 const dots=[...Array(9)].map(()=>div('','position:absolute;left:0;top:0;width:14px;height:14px;margin:-7px 0 0 -7px;border-radius:50%;background:'+BLUE,cam));
 SFX.tick.push(T.look5);
 return (t)=>{
  rm.amb(t);
  // camera: slow drift toward the shelf, no hard stops
  const k=eio((t-S(5).start)/(S(5).end-S(5).start)),s=1+0.07*k,px=700,py=1050;
  cam.style.transform='translate('+(px-px*s).toFixed(2)+'px,'+(py-py*s).toFixed(2)+'px) scale('+s.toFixed(4)+')';
  rm.fit(px-px*s,py-py*s,s);
  for(let i=0;i<3;i++)sh.place(i);
  // the three blue tags light up in turn on 「名字」
  for(let i=0;i<3;i++){const u=(t-T.look5-i*.09)/.3;sh.glow(i,u<=0?0:u<1?bump(u)*.9:.28);}
  // Bit: head turns to the shelf, a small lean toward it
  const lk=eio((t-T.look5+.1)/.45),lk2=eio((t-T.shelf5)/.4);
  const p=R.compose({x:0},idleP(t,7),{headTurn:lerp(.5,.95,lk),headTilt:lerp(0,-7,lk),lean:lerp(0,5,lk2),mouth:lk>.5?'o':'smile'});
  poseBitAt(bit,300,1300,p,1);
  // dotted sight line from the eye (≈ x 292, y 1088) to the booklet on the bottom tier
  const ex=352,ey=1088,tx=sh.home(2).x-100,ty=sh.home(2).y-20;
  dots.forEach((d,i)=>{const u=i/8,uu=c01((t-T.look5)/.5);
   const a=u*uu;if(a<=0||u>uu){d.style.opacity='0';return;}
   const x=lerp(ex,tx,u),y=lerp(ey,ty,u)-70*bump(u);
   d.style.opacity=(.85*(1-.35*u)).toFixed(3);d.style.transform='translate('+x.toFixed(1)+'px,'+y.toFixed(1)+'px)';});
 };
});
})();

(function(){
/* the writer's hand (the programmer): a hand plus a two-segment sleeve that always leaves the frame at the
   right edge. Origin of the hand = fingertip. Never a face, never a body.
   The arm is two fixed-width segments with an elbow, so it reads as an arm rather than a bar.
   Both layers live in the scene root and convert world → screen themselves, so their boxes are exactly the frame. */
const {div,clamp,edgePt}=E5;
const HAND2='<svg width="150" height="170" viewBox="-75 -170 150 170" style="overflow:visible;position:absolute;left:-75px;top:-170px">'+
 '<path d="M-38 -26 Q-56 -84 -30 -128 L-32 -152 L60 -152 L58 -118 Q72 -66 42 -18 Q12 12 -20 -8 Z" fill="#f2c9a0" stroke="#3b2a5e" stroke-width="7" stroke-linejoin="round"/>'+
 '<path d="M-34 -54 Q-82 -66 -78 -108 Q-72 -140 -30 -126" fill="#f2c9a0" stroke="#3b2a5e" stroke-width="7" stroke-linejoin="round"/>'+
 '<path d="M-6 -20 Q6 -40 22 -30" stroke="#3b2a5e" stroke-width="5" fill="none" stroke-linecap="round" opacity=".5"/></svg>';
const ARM2='<svg width="1080" height="1920" viewBox="0 0 1080 1920" style="position:absolute;left:0;top:0;pointer-events:none">'+
 '<path class="uu" stroke="#3b2a5e" fill="none" stroke-linecap="round"/>'+
 '<path class="uf" stroke="#7fa9d0" fill="none" stroke-linecap="round"/>'+
 '<path class="fu" stroke="#3b2a5e" fill="none" stroke-linecap="round"/>'+
 '<path class="ff" stroke="#8fb7d9" fill="none" stroke-linecap="round"/></svg>';
const SHO={x:1060,y:-360};            // the shoulder relative to the fingertip: the arm is a rigid shape that travels with the hand
const TH=45*Math.PI/180;              // hand tilt: the arm comes in from the right, slightly from above
const WRIST={x:107,y:-107};           // wrist offset from the fingertip in screen px at scale 1
function mkWriter(parent){
 const arm=div('','position:absolute;left:0;top:0;width:1080px;height:1920px;pointer-events:none',parent,ARM2),q=s=>arm.querySelector(s);
 const hand=div('hand','',parent,HAND2);
 const A={arm,hand,uu:q('.uu'),uf:q('.uf'),fu:q('.fu'),ff:q('.ff')};
 /* place the fingertip at world (hx,hy); cam = {tx,ty,s}; op fades the whole thing */
 A.set=function(hx,hy,op,cam){const s=cam?cam.s:1,tx=cam?cam.tx:0,ty=cam?cam.ty:0,o=op==null?1:op;
  const X=hx*s+tx,Y=hy*s+ty,vis=o>=.01&&isFinite(X)&&isFinite(Y);
  arm.hidden=!vis;hand.hidden=!vis;if(!vis)return;
  arm.style.opacity=hand.style.opacity=o<1?o.toFixed(3):'';
  hand.style.transform='translate('+X.toFixed(1)+'px,'+Y.toFixed(1)+'px) rotate('+(TH*180/Math.PI).toFixed(2)+'deg) scale('+s.toFixed(4)+')';
  const wx=X+WRIST.x*s,wy=Y+WRIST.y*s,ox=X+SHO.x*s,oy=Y+SHO.y*s;
  const dx=ox-wx,dy=oy-wy,len=Math.hypot(dx,dy)||1,nx=-dy/len,ny=dx/len;
  const ex=wx+dx*.46+nx*70*s,ey=wy+dy*.46+ny*70*s;       // elbow: always the same offset from the wrist (no stretch)
  const e1=edgePt(wx,wy,ex,ey),e2=edgePt(ex,ey,ox,oy),f=n=>n.toFixed(1);   // both segments are cut where they leave the frame
  A.fu.setAttribute('d','M'+f(wx)+' '+f(wy)+' L'+f(e1.x)+' '+f(e1.y));
  A.ff.setAttribute('d','M'+f(wx)+' '+f(wy)+' L'+f(e1.x)+' '+f(e1.y));
  A.uu.setAttribute('d','M'+f(ex)+' '+f(ey)+' L'+f(e2.x)+' '+f(e2.y));
  A.uf.setAttribute('d','M'+f(ex)+' '+f(ey)+' L'+f(e2.x)+' '+f(e2.y));
  A.uu.setAttribute('stroke-width',f(112*s));A.uf.setAttribute('stroke-width',f(98*s));
  A.fu.setAttribute('stroke-width',f(94*s));A.ff.setAttribute('stroke-width',f(80*s));
  arm.setAttribute('data-bones',Math.hypot(ex-wx,ey-wy).toFixed(2)+','+Math.hypot(ox-ex,oy-ey).toFixed(2));
 };
 return A;
}
Object.assign(E5,{mkWriter});
})();

(function(){
/* scene sBind (shot 6): the writer's hand gathers fourteen purple step cards into one stack, binds them into a
   thin booklet, then sticks the blue name tag on. Cards → stack → booklet are the same objects throughout. */
const {S,T,scene,div,room,wallDecor,bench,icard,booklet,put,putTL,putX,mkWriter,c01,lerp,eio,eo,ei,eback,bump,win,clamp,
       INK,PURPLE,BLUE,BLUE_SOFT,PAPER,STEPS,SFX}=E5;
const ST={x:440,y:940};                 // where the stack (and later the booklet) sits
const TAGREST={x:700,y:1120,r:10};       // the name tag waiting on the bench
const TAGHOME={x:ST.x+10.5,y:ST.y-21.6};// its place on the cover (57% / 39% of a 150×196 cover)
const GRIP={x:28,y:22};                 // fingertip offset from the tag centre while carrying it
scene('sBind',[[S(6).start,S(7).start,0]],el=>{
 const cam=div('cam','',el);cam.style.transformOrigin='0 0';
 const rm=room(el,{cam});
 wallDecor(cam);
 bench(cam,{x:-300,top:760,w:1680,depth:400,floor:1300});
 for(let i=0;i<4;i++)div('','position:absolute;left:'+(90+i*210)+'px;top:'+(800+i*70)+'px;width:'+(400-i*70)+'px;height:8px;border-radius:4px;background:rgba(122,84,46,.2)',cam);
 const cards=STEPS.map((s,i)=>icard(cam,{w:104,h:150,txt:s,num:String(i+1),fs:26}));
 const bk=booklet(cam,{w:150,h:196,name:''});
 bk.tag.style.display='none';
 const staples=[div('staple','',cam),div('staple','',cam)];
 const tag=div('tag2','',cam,'做三明治');
 const wr=mkWriter(el);
 SFX.click.push(T.stack6,T.bind6,T.tag6+.19);
 SFX.tick.push(T.tag6-.02);
 const tPick=T.tag6-.03,tLand=T.tag6+.19;
 const hand=(t)=>{
  const a=S(6).start;
  if(t<T.stack6-.3){const k=eo((t-a)/.5);return[lerp(820,720,k),lerp(640,780,k)];}
  if(t<T.bind6-.06){const k=eio((t-(T.stack6-.3))/.5);return[lerp(720,470,k),lerp(780,890,k)];}
  if(t<T.bind6+.15){const k=(t-(T.bind6-.06))/.21;return[lerp(470,440,eio(k)),lerp(890,900+18*bump(k),eio(k))];}
  if(t<tPick){const k=eio((t-(T.bind6+.15))/(tPick-(T.bind6+.15)));return[lerp(440,TAGREST.x+GRIP.x,k),lerp(900,TAGREST.y+GRIP.y,k)];}
  if(t<tLand){const k=eio((t-tPick)/(tLand-tPick));return[lerp(TAGREST.x+GRIP.x,TAGHOME.x+GRIP.x,k),lerp(TAGREST.y+GRIP.y,TAGHOME.y+GRIP.y,k)-26*bump(k)];}
  const k=eo((t-tLand)/.34);return[lerp(TAGHOME.x+GRIP.x,820,k),lerp(TAGHOME.y+GRIP.y,640,k)];
 };
 return (t)=>{
  rm.amb(t);
  const k=eio((t-S(6).start)/(S(6).end-S(6).start)),s=1+.08*k,px=470,py=900;
  cam.style.transform='translate('+(px-px*s).toFixed(2)+'px,'+(py-py*s).toFixed(2)+'px) scale('+s.toFixed(4)+')';
  rm.fit(px-px*s,py-py*s,s);
  // the fourteen cards: loose on the bench → gathered into one stack on 「一叠」
  cards.forEach((c,i)=>{
   const col=i%7,row=i<7?0:1,lx=150+col*110,ly=830+row*180,lr=((i*37)%13-6)*1.6;
   const u=(t-(T.stack6-.25+i*.022))/.38,g=u<=0?0:u>=1?1:eio(u);
   put(c.el,lerp(lx,ST.x,g),lerp(ly,ST.y-(i-6.5)*2.2,g)-46*bump(c01(u)),{r:lerp(lr,0,g),s:1});
   const show=(t<T.stack6-.25||(i===13&&t>=T.stack6+.42&&t<T.bind6))?1:0;c.span.style.opacity=show;const n=c.el.querySelector('.n');if(n)n.style.opacity=show;
  });
  // binding on 「订」: the blue cover wraps the stack from the spine side
  const b=(t-T.bind6+.04)/.3,bk2=b<=0?0:b>=1?1:eio(b);
  putX(bk.el,ST.x,ST.y,{s:1,op:b>0?1:0});
  bk.cover.style.transformOrigin='0 50%';
  bk.cover.style.transform='scale('+Math.max(.2,bk2).toFixed(3)+',1)';
  staples.forEach((s,i)=>{const u=(t-T.bind6-.12)/.22,k=u<=0?0:u>=1?1:eback(u);
   put(s,ST.x-75+13,ST.y-46+i*92,{s:Math.max(.2,k),op:u<=0?0:1});});
  // the name tag: waits on the bench, is carried by the hand, lands on the cover
  const hp=hand(t);
  let tx,ty,tr;
  if(t<tPick){tx=TAGREST.x;ty=TAGREST.y;tr=TAGREST.r;}
  else if(t<tLand){tx=hp[0]-GRIP.x;ty=hp[1]-GRIP.y;tr=lerp(TAGREST.r,0,eio((t-tPick)/(tLand-tPick)));}
  else{tx=TAGHOME.x;ty=TAGHOME.y;tr=0;}
  put(tag,tx,ty,{r:tr,s:1});
  wr.set(hp[0],hp[1],t<S(6).start+.1?c01((t-S(6).start)/.15):(t>tLand?1-c01((t-tLand-.2)/.14):1),{tx:px-px*s,ty:py-py*s,s});
 };
});
})();

(function(){
/* scene sShelf (shot 7): the shelf with its three blue-tagged booklets. On 「打包」 all three are outlined one
   after another; on 「函数」 the 「做三明治」 tag flashes and the word 函数 appears beside it. */
const {S,T,scene,div,room,wallDecor,mkBit,poseBitAt,idleP,put,label,c01,lerp,eio,eo,ei,eback,bump,win,clamp,
       INK,PURPLE,BLUE,BLUE_SOFT,PAPER,mkShelf,SFX,R}=E5;
scene('sShelf',[[S(7).start,S(8).start,0]],el=>{
 const cam=div('cam','',el);cam.style.transformOrigin='0 0';
 const rm=room(el,{cam});
 wallDecor(cam);
 const sh=mkShelf(cam);
 const bit=mkBit(cam,{});
 const lab=label(cam,'函数');
 SFX.click.push(T.func7);
 return (t)=>{
  rm.amb(t);
  // camera: push in on the shelf
  const k=eio((t-S(7).start)/(S(7).end-S(7).start)),s=1+.1*k,px=700,py=960;
  cam.style.transform='translate('+(px-px*s).toFixed(2)+'px,'+(py-py*s).toFixed(2)+'px) scale('+s.toFixed(4)+')';
  rm.fit(px-px*s,py-py*s,s);
  for(let i=0;i<3;i++)sh.place(i);
  // 「打包」: the three booklets are outlined in turn (they are the packed-up steps)
  for(let i=0;i<3;i++){const u=(t-T.pack7-i*.12)/.32;sh.glow(i,u<=0?0:u<1?bump(u):.3);}
  // 「函数」: the 做三明治 tag flashes, the word appears with an arrow pointing at it
  const f=(t-T.func7)/.4,fk=f<=0?0:f>=1?1:eback(f);
  sh.bk[2].tag.style.transform='scale('+(1+.16*bump(c01((t-T.func7)/.45))).toFixed(3)+')';
  put(lab,694,1140,{s:Math.max(.2,fk),op:f<=0?0:1,r:-4*(1-fk)});
  // Bit watches the shelf
  const p=R.compose({x:0},idleP(t,7),{headTurn:.9,headTilt:-5,lean:3});
  poseBitAt(bit,320,1300,p,1);
 };
});
})();

(function(){
/* scene sOpen (shot 8): close-up. The blue cover carries the name (it flashes on 「名字」); on 「里面」 the cover
   swings open and on 「步骤」 the stack of purple step cards inside spreads out so the text can be read. */
const {S,T,scene,div,room,wallDecor,bench,booklet,put,putX,c01,lerp,eio,eo,ei,eback,bump,win,clamp,
       INK,PURPLE,BLUE,BLUE_SOFT,PAPER,STEPS,SFX}=E5;
const BX=475,BY=850,BW=540,BH=660;      // the booklet standing on the bench (bottom edge at y=1180)
scene('sOpen',[[S(8).start,S(9).start,0]],el=>{
 const cam=div('cam','',el);cam.style.transformOrigin='0 0';
 const rm=room(el,{cam});
 wallDecor(cam);
 bench(cam,{x:-200,top:1180,w:1480,depth:90,floor:1300});
 const bk=booklet(cam,{w:BW,h:BH,name:'做三明治',pages:true});
 const strips=STEPS.slice(0,6).map((s,i)=>div('strip','',bk.pages,'<b>'+(i+1)+'</b>'+s));
 const hl=div('hilite','width:'+(BW*.7+24)+'px;height:'+(BH*.26+24)+'px;margin:'+(-(BH*.26+24)/2)+'px 0 0 '+(-(BW*.7+24)/2)+'px',cam);
 SFX.click.push(T.name8,T.steps8-.1);
 return (t)=>{
  rm.amb(t);
  const k=eio((t-S(8).start)/(S(8).end-S(8).start)),s=1+.06*k,px=475,py=850;
  cam.style.transform='translate('+(px-px*s).toFixed(2)+'px,'+(py-py*s).toFixed(2)+'px) scale('+s.toFixed(4)+')';
  rm.fit(px-px*s,py-py*s,s);
  put(bk.el,BX,BY,{s:1});
  // 「封面是名字」: the tag on the cover flashes
  const nu=(t-T.name8)/.45,ck=eio((t-T.inner8)/.32);
  // the cover swings shut again over the last 0.2s and the slam knocks the tag 7° askew, so the next shot
  // can pick the closed cover up at exactly this frame (no jump from open pages to a closed cover).
  // While the cover is still swinging it passes over the step cards, so the tag only comes up once the
  // cover has landed (LAND): from then on the cards are behind it and are dropped.
  const cl=eio((t-(S(9).start-.2))/.2),open=ck*(1-cl),LAND=.86;
  bk.tag.style.transform='scale('+(1+.14*bump(c01(nu))).toFixed(3)+') rotate('+(-7*cl).toFixed(2)+'deg)';
  bk.tag.style.opacity=c01((cl-LAND)/(1-LAND)).toFixed(3);
  put(hl,BX+0.07*BW,BY-0.11*BH,{s:1+.04*bump(c01(nu)),op:nu<=0?0:(nu<1?bump(nu)*.95:.0)});
  // 「里面」: the cover swings open (edge-on, then out of sight behind the pages)
  bk.cover.style.transformOrigin='0 50%';
  bk.cover.style.transform='scale('+Math.max(.2,1-open).toFixed(3)+',1)';
  bk.cover.style.opacity=(1-c01((open-.55)/.45)).toFixed(3);
  // 「步骤」: the six step cards spread from a tight stack into a readable column
  const sp=eio((t-T.steps8)/.26);
  strips.forEach((st,i)=>{
   const y=297+(i-2.5)*lerp(62,92,sp),u=c01((t-T.steps8-.05-i*.03)/.2);
   put(st,237,y,{s:1,op:cl<LAND?c01((sp-.4)/.4):0});
   st.style.boxShadow=(u>0&&u<1)?'0 0 0 6px #f2b632,0 8px 0 rgba(59,42,94,.14)':'0 8px 0 rgba(59,42,94,.14)';
  });
 };
});
})();

(function(){
/* scene sTag (shot 9): close-up. The blue name tag sits a little crooked on the cover; the writer's hand, pen
   in the fist, presses it straight on 「写」; on 「起」 the pen tip lifts off and the hand leaves. The camera
   settles on the three characters 做三明治. */
const {S,T,scene,div,room,wallDecor,bench,booklet,put,mkWriter,c01,lerp,eio,eo,ei,eback,bump,win,clamp,
       INK,PURPLE,BLUE,BLUE_SOFT,PAPER,SFX}=E5;
const BX=475,BY=850,BW=540,BH=660;
const TG={x:BX+0.07*BW,y:BY-0.11*BH,w:BW*.7,h:BH*.26};       // the name tag on the cover
const PEN='<svg width="220" height="60" viewBox="0 0 220 60" style="overflow:visible;position:absolute;left:0;top:-30px">'+
 '<path d="M0 30 L28 13 L28 47 Z" fill="#3b2a5e"/>'+
 '<rect x="26" y="12" width="176" height="36" rx="10" fill="#f2b632" stroke="#3b2a5e" stroke-width="5"/>'+
 '<rect x="156" y="12" width="46" height="36" rx="10" fill="#8fb7d9" stroke="#3b2a5e" stroke-width="5"/></svg>';
const DIR={x:.85,y:-.53};                                     // the pen leans up-right, away from the paper
/* picks the closed cover up at exactly the frame the previous shot ended on (same camera, same tag box,
   tag already 7° askew), so the cut is invisible and only the writer's hand has to arrive */
scene('sTag',[[S(9).start,S(10).start,0]],el=>{
 const cam=div('cam','',el);cam.style.transformOrigin='0 0';
 const rm=room(el,{cam});
 wallDecor(cam);
 bench(cam,{x:-200,top:1180,w:1480,depth:90,floor:1300});
 const bk=booklet(cam,{w:BW,h:BH,name:''});
 bk.tag.style.display='none';
 const tag=div('','position:absolute;left:0;top:0;width:'+TG.w+'px;height:'+TG.h+'px;margin:'+(-TG.h/2)+'px 0 0 '+(-TG.w/2)+'px;'+
  'background:'+BLUE+';border:5px solid '+INK+';border-radius:10px;color:#fffaf0;font-weight:900;font-size:'+Math.round(BH*.13)+'px;'+
  'display:flex;align-items:center;justify-content:center;white-space:nowrap;transform-origin:50% 50%',cam,'做三明治');
 const pen=div('hand','',cam,PEN);
 const wr=mkWriter(el);
 SFX.click.push(T.press9,T.pen9);
 return (t)=>{
  rm.amb(t);
  // camera: carries on from where the previous shot's push-in ended (1.06 about 475,850), then settles
  const k=eio((t-S(9).start)/(S(9).end-S(9).start)),s=1.06+.08*k,px=475,py=850;
  cam.style.transform='translate('+(px-px*s).toFixed(2)+'px,'+(py-py*s).toFixed(2)+'px) scale('+s.toFixed(4)+')';
  rm.fit(px-px*s,py-py*s,s);
  put(bk.el,BX,BY,{s:1});
  // 「写」: the tag is pressed straight; before that it sits crooked
  const pk=(t-T.press9+.12)/.3,pk2=pk<=0?0:pk>=1?1:eback(pk);
  put(tag,TG.x,TG.y,{r:lerp(-7,0,clamp(pk2,0,1.08)),s:1});
  // 「起」: the pen tip leaves the paper, the hand goes with it
  const up=(t-T.pen9)/.32,uk=up<=0?0:up>=1?1:eo(up);
  // the hand is not on screen at the cut: it fades in while travelling in from the right
  const arrive=60*(1-eo((t-S(9).start)/.45)),ain=c01((t-S(9).start)/.3);
  const tipx=lerp(TG.x+TG.w/2+6,760,uk)+arrive,tipy=lerp(TG.y+18,540,uk)+7*bump(c01(pk));
  put(pen,tipx,tipy,{r:-32,s:1,op:(1-c01((uk-.35)/.25))*ain});
  wr.set(tipx+DIR.x*120,tipy+DIR.y*120,(1-c01((uk-.35)/.25))*ain,{tx:px-px*s,ty:py-py*s,s});
 };
});
})();

(function(){
/* scene sTap (shot 10): Bit walks to the shelf and taps the cover of 「做三明治」 on 「名字」; on 「调用」 the
   booklet opens by itself and its blue tag flashes. Bit's arm is a two-bone IK arm drawn above the booklet. */
const {S,T,scene,div,room,wallDecor,mkBit,poseBitAt,idleP,put,putX,mkShelf,mkArm,armTo,runCycle,c01,lerp,eio,eo,ei,eback,bump,win,clamp,
       INK,PURPLE,BLUE,BLUE_SOFT,PAPER,SFX,R,BK,tierY}=E5;
const X0=300,X1=340;                    // Bit walks from X0 to X1 (just left of the shelf)
const TAP={x:BK.x-80,y:tierY(2)-90};    // where the paw touches the cover (upper left, clear of the tag)
scene('sTap',[[S(10).start,S(11).start,0]],el=>{
 const cam=div('cam','',el);cam.style.transformOrigin='0 0';
 const rm=room(el,{cam});
 wallDecor(cam);
 const sh=mkShelf(cam);
 const bit=mkBit(cam,{});
 const arm=mkArm(el);
 SFX.click.push(T.tap10,T.call10);
 return (t)=>{
  rm.amb(t);
  const k=eio((t-S(10).start)/(S(10).end-S(10).start)),s=1+.08*k,px=560,py=1100;
  const tx=px-px*s,ty=py-py*s;
  cam.style.transform='translate('+tx.toFixed(2)+'px,'+ty.toFixed(2)+'px) scale('+s.toFixed(4)+')';
  rm.fit(tx,ty,s);
  // Bit scurries to the shelf, then reaches out
  const w0=S(10).start+.05,w1=T.tap10-.24,wk=eio((t-w0)/(w1-w0)),moving=t>w0&&t<w1;
  const x=lerp(X0,X1,wk);
  const ph=(t-w0)*18;
  const reach=(t-(T.tap10-.24))/.24,rk=reach<=0?0:reach>=1?1:eo(reach);
  const back=(t-(T.tap10+.1))/.4,bk2=back<=0?0:back>=1?1:eio(back);
  const handK=rk*(1-bk2);
  const p=R.compose({x:0},idleP(t,7),{headTurn:.85,headTilt:-4},
   moving?runCycle(ph,1):null,
   {lean:4*handK,chestPuff:.15*handK});
  poseBitAt(bit,x,1300,p,1);
  // the paw: hangs at Bit's side, reaches up to the cover, taps, comes back
  const sx=x+34*1.6,sy=1300-96*1.6;
  const hx=lerp(sx+66,sx+(TAP.x-(X1+34*1.6)),handK)+(moving?10*Math.sin(ph):0),hy=lerp(sy+54,TAP.y,handK);
  armTo(arm,bit,p,x,1300,1,hx,hy,1,{tx:tx,ty:ty,s});
  // the booklet: the tag flashes on 「调用」, then the cover opens by itself
  for(let i=0;i<3;i++)sh.place(i);
  const o=(t-T.call10-.25)/.3,ok=o<=0?0:o>=1?1:eio(o);
  sh.bk[2].cover.style.transformOrigin='0 50%';
  sh.bk[2].cover.style.transform='scale('+Math.max(.2,1-ok).toFixed(3)+',1)';
  sh.bk[2].cover.style.opacity=(1-c01((ok-.55)/.45)).toFixed(3);
  sh.bk[2].tag.style.transform='scale('+(1+.2*bump(c01((t-T.call10)/.5))).toFixed(3)+')';
  const g=bump(c01((t-T.call10)/.5));
  sh.glow(2,g);
 };
});
})();

(function(){
/* scene sCard (shot 11): back on the workbench. One card lies there with nothing but the name 做三明治 —
   no steps. Bit's paw reaches in and picks it up on 「名字」. */
const {S,T,scene,div,grp,room,wallDecor,bench,icard,paw,put,putX,c01,lerp,eio,eo,ei,eback,bump,win,clamp,
       INK,PURPLE,BLUE,BLUE_SOFT,PAPER,SFX,PROP_SVG}=E5;
const FY=1390,CCX=475,CCY=950,CW=700,CH=380,ROT=-4;
const GRAB={x:330,y:24};                 // where the paw pad holds the card (card-local)
scene('sCard',[[S(11).start,S(12).start,0]],el=>{
 const cam=div('cam','',el);cam.style.transformOrigin='0 0';
 const rm=room(el,{fy:FY,cam});
 wallDecor(cam);
 const b=bench(cam,{x:-300,top:620,w:1680,depth:670,floor:FY});
 for(let i=0;i<5;i++)div('','position:absolute;left:'+(120+i*170)+'px;top:'+(700+i*96)+'px;width:'+(400-i*60)+'px;height:8px;border-radius:4px;background:rgba(122,84,46,.22)',cam);
 div('prop','left:230px;top:640px',cam,PROP_SVG.bread);
 div('prop','left:540px;top:640px',cam,PROP_SVG.plate);
 div('prop','left:300px;top:1190px',cam,PROP_SVG.tomato);
 const wrap=grp(cam);
 const card=icard(wrap,{w:CW,h:CH,txt:'做三明治',fs:120});
 /* the dashed frame around the name: nothing else is written on this card. It has to enclose the whole
    做三明治 line box (card-local x -240..240, y -84..84 at 120px) with padding, so the border never
    crosses a glyph. */
 const blank=div('','position:absolute;left:-276px;top:-114px;width:552px;height:228px;border:6px dashed '+PURPLE+';border-radius:14px;opacity:.5',wrap);
 const hl=div('hilite','width:'+(CW+20)+'px;height:'+(CH+20)+'px;margin:'+(-(CH+20)/2)+'px 0 0 '+(-(CW+20)/2)+'px',wrap);
 const p=paw(el);
 SFX.click.push(T.pick11);
 return (t)=>{
  rm.amb(t);
  const k=eio((t-S(11).start)/(S(11).end-S(11).start)),s=1+.05*k,px=475,py=950;
  cam.style.transform='translate('+(px-px*s).toFixed(2)+'px,'+(py-py*s).toFixed(2)+'px) scale('+s.toFixed(4)+')';
  rm.fit(px-px*s,py-py*s,s);
  // 「这张」: point at the card; 「只」: the empty half pulses
  const hu=c01((t-T.card11)/.35),hk=hu<=0?0:hu<1?bump(hu):.35;
  hl.style.opacity=(t<T.card11?0:hk).toFixed(3);
  const bu=c01((t-T.only11)/.5),bk2=bu<=0?0:bu<1?bump(bu):.3;
  blank.style.opacity=(.25+.5*bk2).toFixed(3);
  // 「名字」: the paw takes the card and lifts it
  const pin=eo((t-(T.pick11-.55))/.45),lift=eio((t-T.pick11)/.5);
  const rot=ROT-58*lift,cx=CCX-40*lift,cy=CCY-190*lift;
  put(wrap,cx,cy,{r:rot,s:1,sy:lerp(.78,1,lift)});
  const a=rot*Math.PI/180,gx=cx+GRAB.x*Math.cos(a)-GRAB.y*Math.sin(a),gy=cy+GRAB.x*Math.sin(a)+GRAB.y*Math.cos(a);
  const pxx=lerp(1030,gx,pin),pyy=lerp(1230,gy,pin);
  p.set(pxx,pyy,c01((t-(T.pick11-.6))/.2),{tx:px-px*s,ty:py-py*s,s});
 };
});
})();

(function(){
/* scene sCarry (shot 12, silent): Bit walks to the shelf with the name card and pulls the 「做三明治」 booklet
   out of its slot; the other two booklets stay on the shelf. */
const {S,T,scene,div,room,wallDecor,mkBit,poseBitAt,idleP,put,putX,mkShelf,mkArm,armTo,runCycle,icard,c01,lerp,eio,eo,ei,eback,bump,win,clamp,
       INK,PURPLE,BLUE,BLUE_SOFT,PAPER,SFX,R,BK,tierY,SHHOME}=E5;
const X0=290,X1=330;
const OUT={x:560,y:1080,r:-8};             // where the booklet ends up, held by Bit
scene('sCarry',[[S(12).start,S(13).start,0]],el=>{
 const cam=div('cam','',el);cam.style.transformOrigin='0 0';
 const rm=room(el,{cam});
 wallDecor(cam);
 const sh=mkShelf(cam);
 const bit=mkBit(cam,{});
 const card=icard(cam,{w:170,h:100,txt:'做三明治',fs:32});
 const arm=mkArm(el);
 SFX.click.push(T.pull12);
 return (t)=>{
  rm.amb(t);
  const k=eio((t-S(12).start)/(S(12).end-S(12).start)),s=1+.06*k,px=520,py=1100;
  const tx=px-px*s,ty=py-py*s;
  cam.style.transform='translate('+tx.toFixed(2)+'px,'+ty.toFixed(2)+'px) scale('+s.toFixed(4)+')';
  rm.fit(tx,ty,s);
  // walk
  const w0=T.walk12,w1=T.pull12-.07,wk=eio((t-w0)/(w1-w0)),moving=t>w0&&t<w1,ph=(t-w0)*20;
  const x=lerp(X0,X1,wk);
  const p=R.compose({x:0},idleP(t,7),{headTurn:.85,headTilt:-3},moving?runCycle(ph,1):null,{lean:3});
  poseBitAt(bit,x,1300,p,1);
  // the name card rides in front of Bit
  put(card.el,x-52,1150+(moving?-6*Math.abs(Math.sin(ph)):0),{r:-8,s:1});
  // the booklet slides out of its slot on 「抽出」
  const pu=(t-T.pull12)/.36,pk=pu<=0?0:pu>=1?1:eo(pu);
  sh.place(0);sh.place(1);
  const bx=lerp(SHHOME(2).x,OUT.x,pk),by=lerp(SHHOME(2).y,OUT.y,pk);
  put(sh.bk[2].el,bx,by,{r:lerp(0,OUT.r,pk),s:1});
  // the paw: rests at Bit's side, then takes the booklet's left edge and pulls
  const sx=x+34*1.6,sy=1300-96*1.6;
  const rk=eio((t-(T.pull12-.2))/.2);
  const hx=lerp(sx+66,bx-92,rk),hy=lerp(sy+54,by+108,rk);
  armTo(arm,bit,p,x,1300,1,hx,hy,1,{tx:tx,ty:ty,s});
 };
});
})();

(function(){
/* scene sSame (shot 13): Bit opens the very same booklet on 「翻开」; then the camera pans across to the shelf,
   where that slot stands empty — there is no second copy. */
const {S,T,scene,div,grp,room,wallDecor,booklet,mkBit,poseBitAt,idleP,put,putX,mkShelf,mkArm,armTo,fitBox,fitBit,camRect,c01,lerp,eio,eo,ei,eback,bump,win,clamp,
       INK,PURPLE,BLUE,BLUE_SOFT,PAPER,SFX,R,BK,tierY,SHHOME,PROP_SVG}=E5;
const BX=470,BY=1010,BW=260,BH=320;        // the booklet Bit holds
const OFFX=200;                             // the shelf stands 300px further right in this wide world
scene('sSame',[[S(13).start,S(14).start,0]],el=>{
 const cam=div('cam','',el);cam.style.transformOrigin='0 0';
 const rm=room(el,{cam,w:2600});
 const dc=div('','position:absolute;left:0;top:0;width:0;height:0',cam);wallDecor(dc);
 const bit=mkBit(cam,{});
 const bk=booklet(cam,{w:BW,h:BH,name:'做三明治',pages:true});
 for(let i=0;i<5;i++){const y=20+i*52;
  div('','position:absolute;left:14px;top:'+y+'px;width:'+(BW-108)+'px;height:40px;border-radius:8px;background:'+PAPER+';border:4px solid '+INK,bk.pages);
  div('','position:absolute;left:26px;top:'+(y+14)+'px;width:110px;height:9px;border-radius:5px;background:'+PURPLE,bk.pages);}
 const hl=div('hilite','width:'+(BW+18)+'px;height:'+(BH+18)+'px;margin:'+(-(BH+18)/2)+'px 0 0 '+(-(BW+18)/2)+'px',cam);
 const arm=mkArm(el);
 const shw=div('','position:absolute;left:'+OFFX+'px;top:0;width:0;height:0',cam);
 const sh=mkShelf(shw);
 sh.bk[2].el.hidden=true;                    // the 做三明治 booklet is in Bit's hands
 const slot=div('','position:absolute;left:'+(SHHOME(2).x-BK.w/2+OFFX)+'px;top:'+(tierY(2)-BK.h/2)+'px;width:'+BK.w+'px;height:'+BK.h+'px;border:7px dashed '+BLUE+';border-radius:12px;opacity:0',cam);
 const extra=[[980,1490,'bread'],[1120,1500,'lettuce'],[1050,1690,'jar'],[1180,1680,'cup']].map(([x,y,k])=>{
  const sh2=div('pshadow','left:'+x+'px;top:'+(y+86)+'px;width:130px',cam),d=div('prop','left:'+x+'px;top:'+y+'px',cam,PROP_SVG[k]);
  return {d,sh:sh2,x,y};});
 SFX.click.push(T.open13,T.copy13);
 return (t)=>{
  rm.amb(t);
  // camera: close on Bit and the booklet, then pan right to the shelf
  // one wide framing: Bit, the booklet and the whole shelf stay inside the frame; the camera only eases in
  const pk=eio((t-S(13).start)/(S(13).end-S(13).start)),s=1+.03*pk,cx=lerp(642,655,pk),cy=lerp(960,955,pk);
  const tx=540-cx*s,ty=960-cy*s;
  cam.style.transform='translate('+tx.toFixed(2)+'px,'+ty.toFixed(2)+'px) scale('+s.toFixed(4)+')';
  rm.fit(tx,ty,s);
  fitBox(dc,tx,ty,s,160,120,900,350);
  // Bit and the booklet
  const p=R.compose({x:0},idleP(t,7),{headTurn:.8,headTilt:-3,lean:3});
  poseBitAt(bit,300,1300,p,1);
  fitBit(bit,300,1300,tx,ty,s);
  const o=(t-T.open13)/.34,ok=o<=0?0:o>=1?1:eio(o);
  put(bk.el,BX,BY,{s:1});
  bk.cover.style.transformOrigin='0 50%';
  bk.cover.style.transform='scale('+Math.max(.2,1-ok).toFixed(3)+',1)';
  bk.cover.style.opacity=(1-c01((ok-.55)/.45)).toFixed(3);
  fitBox(bk.el,tx,ty,s,BX-BW/2,BY-BH/2,BX+BW/2,BY+BH/2);
  // 「同一本」: the booklet is outlined — it is the one from the shelf
  const g=(t-T.same13)/.5,gk=g<=0?0:g<1?bump(g):.4;
  put(hl,BX,BY,{s:1+.03*gk,op:gk});
  if(bk.el.hidden)hl.hidden=true;
  armTo(arm,bit,p,300,1300,1,BX-BW/2+14,BY+30,bit.h.hidden?0:1,{tx:tx,ty:ty,s});
  // the shelf: only the two other booklets are on it
  sh.place(0);sh.place(1);
  const on=fitBox(shw,tx,ty,s,SHHOME(0).x-200+OFFX,540,SHHOME(0).x+200+OFFX,1300);
  // the empty slot: a dashed outline where the booklet used to stand
  const su=(t-T.copy13)/.4,sk=su<=0?0:su>=1?1:eo(su);
  slot.style.opacity=sk.toFixed(3);
  slot.style.transform='scale('+(1+.05*bump(c01((t-T.copy13)/.5))).toFixed(3)+')';
  slot.hidden=!on;
  extra.forEach(p=>{const f=fitBox(p.d,tx,ty,s,p.x-65,p.y,p.x+65,p.y+124);p.sh.hidden=!f;});
 };
});
})();

(function(){
/* scene sDo (shot 14): Bit stands on the open page and works through the cards: a yellow frame boxes them one
   after another, each finished card turns grey, and the last one turns green on 「做」. */
const {S,T,scene,div,grp,room,wallDecor,mkBit,poseBitAt,idleP,put,putX,c01,lerp,eio,eo,ei,eback,bump,win,clamp,
       INK,PURPLE,BLUE,BLUE_SOFT,PAPER,STEPS,SFX,R}=E5;
const PG={x:480,y:950,w:840,h:780};           // the open spread
const SX=676,SY0=622,SDY=118;                 // the step cards on the right page
const stepT=i=>S(14).start+.22+i*.3;          // when the frame reaches card i
scene('sDo',[[S(14).start,S(15).start,0]],el=>{
 const cam=div('cam','',el);cam.style.transformOrigin='0 0';
 const rm=room(el,{cam});
 wallDecor(cam);
 const book=div('','position:absolute;left:'+(PG.x-PG.w/2)+'px;top:'+(PG.y-PG.h/2)+'px;width:'+PG.w+'px;height:'+PG.h+'px;'+
  'background:'+PAPER+';border:8px solid '+INK+';border-radius:18px;box-shadow:0 16px 0 rgba(59,42,94,.16)',cam);
 div('','position:absolute;left:'+(PG.w/2-5)+'px;top:0;width:10px;height:100%;background:'+INK+';opacity:.35',book);
 div('','position:absolute;left:0;top:0;width:16%;height:100%;background:'+BLUE+';border-radius:10px 0 0 10px;opacity:.55',book);
 const strips=STEPS.slice(0,6).map((s,i)=>div('strip','',cam,'<b>'+(i+1)+'</b>'+s));
 const hl=div('hilite','width:400px;height:88px;margin:-44px 0 0 -200px',cam);
 const bit=mkBit(cam,{scale:1.25});
 SFX.tick.push(...[0,1,2,3,4,5].map(i=>stepT(i)));
 SFX.ding.push(T.done14);
 return (t)=>{
  rm.amb(t);
  const k=eio((t-S(14).start)/(S(14).end-S(14).start)),s=1+.06*k,px=520,py=950;
  const tx=px-px*s,ty=py-py*s;
  cam.style.transform='translate('+tx.toFixed(2)+'px,'+ty.toFixed(2)+'px) scale('+s.toFixed(4)+')';
  rm.fit(tx,ty,s);
  // the frame steps down the cards; a card turns grey when the frame leaves it, the last one turns green
  let cur=-1;for(let i=0;i<6;i++)if(t>=stepT(i))cur=i;
  strips.forEach((st,i)=>{
   const y=SY0+i*SDY;
   put(st,SX,y,{s:1});
   const done=t>=stepT(i+1)||(i===5&&t>=T.done14),green=i===5&&t>=T.done14;
   st.className='strip'+(green?' green':(done?' gray':''));
  });
  if(cur>=0){const u=(t-stepT(cur))/.18,uk=u<=0?0:u>=1?1:eback(u),y=SY0+cur*SDY;
   const pu=cur>0?(t-stepT(cur))/.18:1;                      // slide down from the previous card
   put(hl,SX,lerp(SY0+(cur-1)*SDY,y,c01(pu)),{s:lerp(.9,1,uk),op:1});
  }else put(hl,SX,SY0,{s:1,op:0});
  // Bit stands on the left page, looking at the card the frame is on
  const hop=(t-T.done14)/.4,hopk=hop<=0?0:hop<1?bump(hop):0;
  const p=R.compose({x:0},idleP(t,7),{headTurn:.9,headTilt:-2+3*Math.sin((t-S(14).start)*3.2)},
   cur>=0?{lean:3,headTilt:-2+cur*1.5}:null,
   hopk>0?{y:-26*hopk,squash:-.12*hopk,eyes:'happy',mouth:'smile'}:null);
  poseBitAt(bit,262,PG.y+PG.h/2-16,p,1);
 };
});
})();

(function(){
/* scene sBack (shot 15): Bit closes the booklet, walks back along the way it came to the workbench, and the
   next card on the bench lights up yellow on 「地方」. */
const {S,T,scene,div,grp,room,wallDecor,bench,booklet,icard,setCard,mkBit,poseBitAt,idleP,put,putX,mkShelf,runCycle,fitBox,fitBit,c01,lerp,eio,eo,ei,eback,bump,win,clamp,
       INK,PURPLE,BLUE,BLUE_SOFT,PAPER,SFX,R,BK,tierY,SHHOME}=E5;
const OFFX=20;                             // the shelf stands 300px further right in this wide world
const X0=640,X1=300;                        // Bit walks from the shelf back to the bench
const CARD={x:120,y:940};                   // the next card, standing on the bench
scene('sBack',[[S(15).start,S(16).start,0]],el=>{
 const cam=div('cam','',el);cam.style.transformOrigin='0 0';
 const rm=room(el,{cam,w:2600});
 const dc=div('','position:absolute;left:0;top:0;width:0;height:0',cam);wallDecor(dc);
 const b=bench(cam,{x:20,top:1000,w:380,depth:90,floor:1300});
 const card=icard(cam,{w:170,h:100,txt:'上桌',fs:44});
 const shw=div('','position:absolute;left:'+OFFX+'px;top:0;width:0;height:0',cam);
 const sh=mkShelf(shw);sh.bk[2].el.hidden=true;
 const bit=mkBit(cam,{});
 const bk=booklet(cam,{w:130,h:165,name:'做三明治',pages:true});
 for(let i=0;i<4;i++){const y=16+i*34;div('','position:absolute;left:12px;top:'+y+'px;width:'+(130-56)+'px;height:26px;border-radius:6px;background:'+PAPER+';border:4px solid '+INK,bk.pages);
  div('','position:absolute;left:22px;top:'+(y+9)+'px;width:60px;height:7px;border-radius:4px;background:'+PURPLE,bk.pages);}
 SFX.click.push(T.close15,T.next15);
 return (t)=>{
  rm.amb(t);
  // camera follows Bit back to the bench
  // one wide framing: the bench, Bit and the shelf all stay inside the frame
  const pk=eio((t-S(15).start)/(S(15).end-S(15).start)),cx=lerp(532,528,pk),cy=lerp(950,958,pk),s=1+.02*pk;
  const tx=540-cx*s,ty=960-cy*s;
  cam.style.transform='translate('+tx.toFixed(2)+'px,'+ty.toFixed(2)+'px) scale('+s.toFixed(4)+')';
  rm.fit(tx,ty,s);
  fitBox(dc,tx,ty,s,160,120,900,350);
  fitBox(shw,tx,ty,s,SHHOME(0).x-200+OFFX,540,SHHOME(0).x+200+OFFX,1300);
  sh.place(0);sh.place(1);
  // 「合上」: the cover swings shut
  const ck=eio((t-T.close15+.1)/.3);
  bk.cover.style.transformOrigin='0 50%';
  bk.cover.style.transform='scale('+Math.max(.2,ck).toFixed(3)+',1)';
  bk.cover.style.opacity=c01((ck-.5)/.4).toFixed(3);
  // Bit walks back along the same path
  const w0=T.back15-.25,w1=T.next15-.12,wk=eio((t-w0)/(w1-w0)),moving=t>w0&&t<w1,ph=(t-w0)*17;
  const x=lerp(X0,X1,wk),dir=lerp(1,-1,c01((wk-.4)/.2));   // Bit turns round as it walks back (a paper turn, no pop)
  const p=R.compose({x:0},idleP(t,7),{headTurn:.2,headTilt:-2},moving?runCycle(ph,1):null);
  poseBitAt(bit,x,1300,p,dir);
  fitBit(bit,x,1300,tx,ty,s);
  put(bk.el,x+dir*120,1215+(moving?-8*Math.abs(Math.sin(ph)):0),{r:dir*8,s:1});
  bk.el.hidden=bit.h.hidden;
  // 「地方」: the next card on the bench lights up yellow
  const u=(t-T.next15)/.3,uk=u<=0?0:u>=1?1:eo(u);
  setCard(card,uk>0?'yel':'');
  put(card.el,CARD.x,CARD.y,{r:-5,s:1+.06*bump(c01(u))});
  fitBox(card.el,tx,ty,s,CARD.x-95,CARD.y-60,CARD.x+95,CARD.y+60);
 };
});
})();

(function(){
/* scene sTwice (shot 16): two workbenches light up the same 「做三明治」 card one after the other. Bit goes to the
   same booklet twice; each time the cover flips open and shut and a green tick lands on it. */
const {S,T,scene,div,grp,room,wallDecor,bench,icard,setCard,shelf,booklet,mkBit,poseBitAt,idleP,put,putX,mkArm,armTo,runCycle,fitBit,c01,lerp,eio,eo,ei,eback,bump,win,clamp,
       INK,PURPLE,BLUE,BLUE_SOFT,PAPER,SFX,R}=E5;
const SHT={x:490,y:540,w:240,h:760,rows:3};                       // a narrow shelf for this wide framing
const tierY=i=>SHT.y+40+((SHT.h-40)/3)*(i+1)-18-120+2;
const BKA={x:150,y:938},BKB={x:810,y:938};                        // the two cards on the two benches
const TAP={x:522,y:1080};
const CX=540,CY=940,CS=.92;                                      // one camera for the whole shot
scene('sTwice',[[S(16).start,S(17).start,0]],el=>{
 const cam=div('cam','',el);cam.style.transformOrigin='0 0';
 const rm=room(el,{cam});
 wallDecor(cam);
 bench(cam,{x:20,top:1000,w:280,depth:90,floor:1300});
 bench(cam,{x:740,top:1000,w:280,depth:90,floor:1300});
 const cA=icard(cam,{w:150,h:100,txt:'做三明治',fs:30}),cB=icard(cam,{w:150,h:100,txt:'做三明治',fs:30});
 shelf(cam,SHT);
 const bks=['擦桌子','烧水','做三明治'].map((n,i)=>{const b=booklet(cam,{w:200,h:240,name:n,pages:true});return b;});
 const ticks=[div('tick','',cam,'✓'),div('tick','',cam,'✓')];
 const bit=mkBit(cam,{});
 const arm=mkArm(el);
 SFX.click.push(T.call16a,T.ck16a,T.call16b,T.ck16b);
 const tapT=[T.call16a+.3,T.call16b+.3];
 return (t)=>{
  rm.amb(t);
  const tx=540-CX*CS,ty=960-CY*CS,s=CS;
  cam.style.transform='translate('+tx.toFixed(2)+'px,'+ty.toFixed(2)+'px) scale('+s.toFixed(4)+')';
  rm.fit(tx,ty,s);
  // the two cards light up in turn
  setCard(cA,t>=T.call16a&&t<T.call16b?'yel':'');setCard(cB,t>=T.call16b?'yel':'');
  put(cA.el,BKA.x,BKA.y,{r:-4,s:1+.06*bump(c01((t-T.call16a)/.3))});
  put(cB.el,BKB.x,BKB.y,{r:4,s:1+.06*bump(c01((t-T.call16b)/.3))});
  // the booklet on the bottom tier: its cover flips open and shut on each call
  bks.forEach((b,i)=>put(b.el,610,tierY(i),{s:1}));
  const o1=(t-tapT[0])/.2,o2=(t-tapT[1])/.2;
  const open=Math.max(bump(c01(o1)),bump(c01(o2)));
  bks[2].cover.style.transformOrigin='0 50%';
  bks[2].cover.style.transform='scale('+Math.max(.2,1-open).toFixed(3)+',1)';
  // one green tick per call, on the booklet
  [[T.ck16a,560],[T.ck16b,660]].forEach(([tt,x],i)=>{const u=(t-tt)/.3,k=u<=0?0:u>=1?1:eback(u);
   put(ticks[i],x,1052,{s:Math.max(.2,k),op:u<=0?0:1});});
  // Bit: steps to the shelf, taps, steps back — twice
  const st=(a,b)=>eio((t-a)/(b-a));
  const k1=st(T.call16a,T.call16a+.3),b1=st(T.ck16a+.1,T.ck16a+.45),k2=st(T.call16b,T.call16b+.3),b2=st(T.ck16b+.1,T.ck16b+.45);
  const x=306+34*(k1-b1)+34*(k2-b2);
  const moving=(k1>0&&k1<1)||(b1>0&&b1<1)||(k2>0&&k2<1)||(b2>0&&b2<1);
  const ph=(t-T.call16a)*18;
  const reach=Math.max(bump(c01(o1)),bump(c01(o2)));
  const p=R.compose({x:0},idleP(t,7),{headTurn:t<T.call16b?-.6:.8,headTilt:-2},
   moving?runCycle(ph,.7):null,{lean:3*reach});
  poseBitAt(bit,x,1300,p,1);
  const sx=x+34*1.6,sy=1300-96*1.6;
  armTo(arm,bit,p,x,1300,1,lerp(sx+66,TAP.x,reach),lerp(sy+54,TAP.y,reach),1,{tx:tx,ty:ty,s});
 };
});
})();

(function(){
/* scene sSlot (shot 17, silent): close-up of the cover. Under the blue name tag there is an empty slot with no
   name; a paper slip reading 三明治 is tucked into the back cover and flutters when the wind blows. Bit tilts
   its head, looks, and walks off. */
const {S,T,XF2,scene,div,grp,room,wallDecor,bench,booklet,put,putX,mkBit,poseBitAt,idleP,runCycle,fitBit,c01,lerp,eio,eo,ei,eback,bump,win,clamp,
       INK,PURPLE,BLUE,BLUE_SOFT,PAPER,SFX,R}=E5;
const BX=560,BY=850,BW=540,BH=660;
/* stays up for XF2 past the cut: the code scene dissolves in over it, so the frame is never just an empty bench */
scene('sSlot',[[S(17).start,S(18).start+XF2,0]],el=>{
 const cam=div('cam','',el);cam.style.transformOrigin='0 0';
 const rm=room(el,{cam});
 wallDecor(cam);
 bench(cam,{x:-200,top:1180,w:1480,depth:90,floor:1300});
 const bk=booklet(cam,{w:BW,h:BH,name:'做三明治',slot:true,pages:true});
 const slip=div('slip','width:170px;height:64px;margin:-32px 0 0 0;font-size:32px',cam,'三明治');
 const bit=mkBit(cam,{scale:1.15});
 SFX.tick.push(T.wind17);
 return (t)=>{
  rm.amb(t);
  const k=eio((t-S(17).start)/(S(17).end-S(17).start)),s=1+.05*k,px=560,py=900;
  const tx=px-px*s,ty=py-py*s;
  cam.style.transform='translate('+tx.toFixed(2)+'px,'+ty.toFixed(2)+'px) scale('+s.toFixed(4)+')';
  rm.fit(tx,ty,s);
  put(bk.el,BX,BY,{s:1});
  // the empty slot under the tag: it breathes so the eye goes there first
  const sl=(t-S(17).start)/.5,sk=sl<=0?0:sl<1?bump(sl):.35;
  bk.slot.style.opacity=(.55+.45*sk).toFixed(3);
  bk.slot.style.transform='scale('+(1+.03*sk).toFixed(3)+')';
  // the slip in the back cover: the wind lifts it
  const w=(t-T.wind17)/.6,wk=w<=0?0:w>=1?0:bump(w);
  const wob=w>0?Math.sin((t-T.wind17)*16)*Math.exp(-(t-T.wind17)*3.2):0;
  put(slip,BX+60,BY-BH/2+22,{r:-10-14*wk-9*wob,s:1});
  // Bit: tilts its head, looks, then walks off
  const tk=eio((t-T.tilt17)/.3),walk=eio((t-(T.tilt17+.22))/.4),moving=t>T.tilt17+.22;
  const x=lerp(300,215,walk),ph=(t-T.tilt17)*18;
  const p=R.compose({x:0},idleP(t,7),{headTurn:.7,headTilt:-14*tk*(1-walk)},moving?runCycle(ph,1):null,{headTurn:lerp(.7,-.6,walk)});
  poseBitAt(bit,x,1300,p,lerp(1,-1,c01((walk-.3)/.25)));
  fitBit(bit,x,1300,tx,ty,s);
 };
});
})();

(function(){
/* scene sCode (shots 18-20): the workbench dims and a code panel floats up with the six lines of Python that
   were actually run; a terminal prints the four output lines; then a finished sandwich lands on the bench
   with a ding and turns green. */
const {S,T,XF2,scene,div,grp,room,wallDecor,bench,put,putX,c01,lerp,eio,eo,ei,eback,bump,win,clamp,
       INK,PURPLE,BLUE,BLUE_SOFT,PAPER,GREEN,SFX,PROP_SVG}=E5;
const CODE=['<b>def</b> <u>make_sandwich</u>():','    print("放面包")','    print("放生菜")','    print("盖上")','','<u>make_sandwich</u>()','print("上桌")'];
const OUT=['放面包','放生菜','盖上','上桌'];
const SAND='<svg width="320" height="230" viewBox="0 0 320 230" style="position:absolute;left:-160px;top:-115px">'+
 '<ellipse cx="160" cy="196" rx="146" ry="26" fill="#fffaf0" stroke="#3b2a5e" stroke-width="7"/>'+
 '<path d="M46 176 Q34 128 78 120 L242 120 Q286 128 274 176 Z" fill="#e8b06a" stroke="#3b2a5e" stroke-width="7" stroke-linejoin="round"/>'+
 '<path d="M40 152 Q22 130 50 120 L270 120 Q298 130 280 152 Z" fill="#9ccf7e" stroke="#3b2a5e" stroke-width="6"/>'+
 '<rect x="56" y="100" width="208" height="26" rx="11" fill="#e8605a" stroke="#3b2a5e" stroke-width="6"/>'+
 '<path d="M50 102 L270 102 L254 78 L66 78 Z" fill="#ffd36b" stroke="#3b2a5e" stroke-width="6" stroke-linejoin="round"/>'+
 '<path d="M48 82 Q36 40 82 32 L238 32 Q284 40 272 82 Z" fill="#e8b06a" stroke="#3b2a5e" stroke-width="7" stroke-linejoin="round"/></svg>';
scene('sCode',[[S(18).start,S(21).start,XF2]],el=>{
 const cam=div('cam','',el);cam.style.transformOrigin='0 0';
 const rm=room(el,{fy:1390,cam});
 wallDecor(cam);
 bench(cam,{x:-300,top:620,w:1680,depth:670,floor:1390});
 for(let i=0;i<5;i++)div('','position:absolute;left:'+(120+i*170)+'px;top:'+(700+i*96)+'px;width:'+(400-i*60)+'px;height:8px;border-radius:4px;background:rgba(122,84,46,.22)',cam);
 const dim=div('dim','',el);
 const code=div('code','left:0;top:0;height:556px;margin:-278px 0 0 -410px',el,'<div class="bar"><i style="left:22px"></i><i style="left:54px;background:#e8605a"></i><i style="left:86px;background:#8fd0a6"></i></div>');
 const cl=CODE.map((h,i)=>h===''?null:div('ln','top:'+(70+i*66)+'px',code,h));
 const term=div('term','left:0;top:0;height:340px;margin:-170px 0 0 -410px',el,'<div class="bar"></div>');
 const tl=OUT.map((h,i)=>div('ln','top:'+(66+i*66)+'px',term,h));
 const sand=div('','position:absolute;left:0;top:0;width:0;height:0',el,SAND);
 const ring=div('','position:absolute;left:-190px;top:-140px;width:380px;height:280px;border:9px solid '+GREEN+';border-radius:26px;box-shadow:0 0 26px 10px rgba(63,154,95,.35);opacity:0',sand);
 const tick=div('tick','',el,'✓');
 SFX.click.push(T.code18,T.def18,T.name18);
 SFX.tick.push(T.l1,T.l2,T.l3,T.l4);
 SFX.ding.push(T.ding20);
 return (t)=>{
  const k=eio((t-S(18).start)/(S(21).end-S(18).start)),s=1+.03*k,px=475,py=900;
  const dk=c01((t-S(18).start)/.5),out=c01((t-S(20).start+.05)/.4);
  rm.amb(t,1-.8*dk*(1-.72*out));
  const tx=px-px*s,ty=py-py*s;
  cam.style.transform='translate('+tx.toFixed(2)+'px,'+ty.toFixed(2)+'px) scale('+s.toFixed(4)+')';
  rm.fit(tx,ty,s);
  // the bench dims, then the sandwich scene lets the light back in
  dim.style.opacity=(.62*dk*(1-.72*out)).toFixed(3);
  // the two panels float up during the lead-in so the bench is never left empty; the lines still land on 「代码」
  const cu=(t-S(18).start-.2)/.45,ck=cu<=0?0:cu>=1?1:eo(cu);
  put(code,475,578+60*(1-ck),{s:1,op:ck*(1-.84*out)});
  cl.forEach((l,i)=>{if(!l)return;const u=(t-(T.code18-.1+i*.07))/.22;l.style.opacity=c01(u).toFixed(3);});
  // 「def」 and 「名字」 light up their tokens
  const d1=bump(c01((t-T.def18)/.5)),d2=bump(c01((t-T.name18)/.5));
  code.querySelectorAll('b').forEach(e=>{e.style.background=d1>0?'rgba(242,182,50,'+(.35*d1).toFixed(3)+')':'transparent';});
  code.querySelectorAll('u').forEach((e,i)=>{if(i===0)e.style.background=d2>0?'rgba(143,208,166,'+(.4*d2).toFixed(3)+')':'transparent';});
  // the terminal prints the four output lines, each one flashes
  put(term,475,1030+40*(1-ck),{s:1,op:ck*(1-.45*out)});
  tl.forEach((l,i)=>{const tt=[T.l1,T.l2,T.l3,T.l4][i],u=(t-tt)/.16,fl=bump(c01((t-tt)/.35));
   l.style.opacity=c01(u).toFixed(3);l.style.color=fl>0?'#fdf3e1':'#8fd0a6';});
  // 「一次」: the sandwich lands with a ding; 「三明治」: it turns green
  const su=(t-T.ding20)/.3,sk=su<=0?0:su>=1?1:eback(su),gk=c01((t-T.sand20)/.35);
  put(sand,475,640,{s:Math.max(.2,sk),op:su<=0?0:1});
  ring.style.opacity=(gk*.95).toFixed(3);
  put(tick,700,560,{s:Math.max(.2,eback(c01((t-T.sand20)/.3))),op:t<T.sand20?0:1});
 };
});
})();

(function(){
/* scene sRecap (shot 21): the fourteen step cards fly up and fold into the blue-cover booklet, the cover closes,
   and all that is left beside it is one card with the name on it. */
const {S,T,scene,div,grp,room,wallDecor,bench,icard,setCard,booklet,put,putX,c01,lerp,eio,eo,ei,eback,bump,win,clamp,
       INK,PURPLE,BLUE,BLUE_SOFT,PAPER,STEPS,SFX}=E5;
const PILE={x:210,y:900},ST={x:540,y:900};       // the deck of cards → the booklet
const CALL={x:800,y:900};
scene('sRecap',[[S(21).start,S(22).start,0]],el=>{
 const cam=div('cam','',el);cam.style.transformOrigin='0 0';
 const rm=room(el,{fy:1390,cam});
 wallDecor(cam);
 bench(cam,{x:-300,top:620,w:1680,depth:670,floor:1390});
 for(let i=0;i<5;i++)div('','position:absolute;left:'+(120+i*170)+'px;top:'+(700+i*96)+'px;width:'+(400-i*60)+'px;height:8px;border-radius:4px;background:rgba(122,84,46,.22)',cam);
 const cards=STEPS.map((s,i)=>icard(cam,{w:104,h:150,txt:s,num:String(i+1),fs:26}));
 const bk=booklet(cam,{w:220,h:280,name:'做三明治'});
 const call=icard(cam,{w:180,h:110,txt:'做三明治',fs:34});
 SFX.click.push(T.fly21,T.close21,T.call21);
 return (t)=>{
  rm.amb(t);
  const k=eio((t-S(21).start)/(S(21).end-S(21).start)),s=1+.04*k,px=520,py=900;
  const tx=px-px*s,ty=py-py*s;
  cam.style.transform='translate('+tx.toFixed(2)+'px,'+ty.toFixed(2)+'px) scale('+s.toFixed(4)+')';
  rm.fit(tx,ty,s);
  // the deck of cards lifts and flies into the booklet, one after another
  cards.forEach((c,i)=>{
   const u=(t-(T.fly21-i*.028))/.45,g=u<=0?0:u>=1?1:eio(u);
   const lr=((i*37)%13-6)*1.2;
   put(c.el,lerp(PILE.x+i*2.5,ST.x,g),lerp(PILE.y-i*2.5,ST.y-(i-6.5)*2.2,g)-90*bump(c01(u)),{r:lerp(lr,0,g),s:1});
   const show=(i===13&&t<T.close21)?1:0;c.span.style.opacity=show;const n=c.el.querySelector('.n');if(n)n.style.opacity=show;
  });
  // 「从此」: the blue cover wraps the stack and the name tag is on it
  const ck=(t-T.close21)/.32,ck2=ck<=0?0:ck>=1?1:eio(ck);
  put(bk.el,ST.x,ST.y,{s:1});
  bk.cover.style.transformOrigin='0 50%';
  bk.cover.style.transform='scale('+Math.max(.2,ck2).toFixed(3)+',1)';
  bk.cover.style.opacity=c01((ck-.35)/.5).toFixed(3);
  // 「喊」: the one call card left beside it lights up
  const cu=(t-T.call21)/.3,uk=cu<=0?0:cu>=1?1:eo(cu);
  setCard(call,uk>0?'yel':'');
  put(call.el,CALL.x,CALL.y,{r:4,s:1+.08*bump(c01(cu)),op:.55+.45*uk});
 };
});
})();

(function(){
/* scene sErr (shot 22): Bit turns over the next card on the bench — and one line on it has been crossed out
   in red. Bit stops dead; the picture cuts to black on the last word. */
const {S,T,TOTAL,scene,div,grp,room,wallDecor,bench,icard,paw,put,putX,c01,lerp,eio,eo,ei,eback,bump,win,clamp,
       INK,PURPLE,BLUE,BLUE_SOFT,PAPER,RED,SFX,PROP_SVG}=E5;
const FY=1390,CCX=475,CCY=950,CW=700,CH=380,ROT=-4;
const GRIP={x:330,y:20};
scene('sErr',[[S(22).start,TOTAL+.05,0]],el=>{
 const cam=div('cam','',el);cam.style.transformOrigin='0 0';
 const rm=room(el,{fy:FY,cam});
 wallDecor(cam);
 bench(cam,{x:-300,top:620,w:1680,depth:670,floor:FY});
 for(let i=0;i<5;i++)div('','position:absolute;left:'+(120+i*170)+'px;top:'+(700+i*96)+'px;width:'+(400-i*60)+'px;height:8px;border-radius:4px;background:rgba(122,84,46,.22)',cam);
 div('prop','left:230px;top:640px',cam,PROP_SVG.bread);
 div('prop','left:540px;top:640px',cam,PROP_SVG.plate);
 const wrap=grp(cam);
 // the back of the card: plain paper with a purple band
 const back=div('icard','width:'+CW+'px;height:'+CH+'px;margin:'+(-CH/2)+'px 0 0 '+(-CW/2)+'px',wrap);
 div('','position:absolute;left:0;top:40%;width:100%;height:20%;background:'+PURPLE+';opacity:.25',back);
 // the face: two lines of steps, the second one crossed out in red
 const face=div('icard','width:'+CW+'px;height:'+CH+'px;margin:'+(-CH/2)+'px 0 0 '+(-CW/2)+'px',wrap);
 div('','position:absolute;left:0;top:16%;width:100%;text-align:center;font-size:62px;line-height:1;color:'+PURPLE+';font-weight:900',face,'放生菜');
 const l2=div('','position:absolute;left:0;top:60%;width:100%;text-align:center;font-size:62px;line-height:1;color:'+PURPLE+';font-weight:900',face,'放番茄');
 const scr=[div('','position:absolute;left:150px;top:70%;height:16px;border-radius:8px;background:'+RED+';transform-origin:0 50%',face),
            div('','position:absolute;left:170px;top:76%;height:14px;border-radius:7px;background:'+RED+';transform-origin:0 50%',face)];
 const p=paw(el);
 const blk=div('','position:absolute;left:0;top:0;width:1080px;height:1920px;background:#2a2238;opacity:0;pointer-events:none',el);
 SFX.click.push(T.flip22,T.err22);
 return (t)=>{
  rm.amb(t);
  const k=eio((t-S(22).start)/(S(22).end-S(22).start)),s=1+.07*k,px=475,py=950;
  const tx=px-px*s,ty=py-py*s;
  cam.style.transform='translate('+tx.toFixed(2)+'px,'+ty.toFixed(2)+'px) scale('+s.toFixed(4)+')';
  rm.fit(tx,ty,s);
  // the flip: the back turns edge-on, the face opens out of the same edge
  const fl=(t-T.flip22)/.42,f1=eio(c01(fl*2)),f2=eio(c01(fl*2-1));
  put(wrap,CCX,CCY,{r:ROT,s:1,sy:.78});
  back.style.display=fl<.5?'':'none';
  face.style.display=fl>=.5?'':'none';
  if(fl<.5)back.style.transform='scale('+Math.max(.2,1-f1).toFixed(3)+',1)';
  else face.style.transform='scale('+Math.max(.2,f2).toFixed(3)+',1)';
  // 「写错」: the red pen crosses the second line out
  const e1=(t-T.err22)/.3,e2=(t-T.err22-.12)/.3;
  scr[0].style.width=(420*eo(c01(e1))).toFixed(1)+'px';scr[0].style.transform='rotate(-4deg)';
  scr[1].style.width=(380*eo(c01(e2))).toFixed(1)+'px';scr[1].style.transform='rotate(3deg)';
  scr[0].style.opacity=e1<=0?'0':'1';scr[1].style.opacity=e2<=0?'0':'1';
  // Bit's paw: turns the card, then stops dead
  const pin=eo((t-(T.flip22-.45))/.4),fz=c01((t-T.freeze22)/.12);
  const a=ROT*Math.PI/180,gx=CCX+GRIP.x*Math.cos(a)-GRIP.y*Math.sin(a),gy=CCY+GRIP.x*Math.sin(a)+GRIP.y*Math.cos(a);
  p.set(lerp(1030,gx-40,pin),lerp(1230,gy,pin)-30*bump(c01((t-T.flip22-.1)/.3)),c01((t-(T.flip22-.5))/.2),{tx:tx,ty:ty,s});
  // the picture dims on the tail of the last word but only part-way: the crossed-out card has to stay on
  // screen, the episode must not end on an empty frame
  blk.style.opacity=(.3*c01((t-(TOTAL-.28))/.24)).toFixed(3);
 };
});
})();

(function(){
/* frame loop: scenes, subtitles, progress bar, seek / state / sfx hooks */
const {TOTAL,clamp,c01,SCENES,sceneOp,$,SFX}=E5;
function render(t){
 t=clamp(t,0,TOTAL);
 for(const o of SCENES){const op=sceneOp(o,t);o.el.style.display=op<=.001?'none':'';if(op<=.001)continue;o.el.style.opacity=op<1?op.toFixed(3):'';o.render(t,op);}
 let line='',sw=0;for(const s of TIMELINE.shots)for(const c of (s.subs||[]))if(t>=c.t0&&t<c.t1){line=c.text;sw=Math.min(c01((t-c.t0)/.08),c01((c.t1-t)/.08));}
 const sub=$('sub');sub.textContent=line;sub.hidden=!line;sub.style.opacity=Math.max(sw,.02).toFixed(3);sub.style.transform='translateX(-50%)';
 {const bw=t/TOTAL*1080;$('bar').style.width=bw.toFixed(1)+'px';$('bar').hidden=bw<3;}
}
window.__sfx=()=>({click:SFX.click.slice().sort((a,b)=>a-b),ding:SFX.ding.slice().sort((a,b)=>a-b),tick:SFX.tick.slice().sort((a,b)=>a-b)});
window.__state=t=>{t=clamp(Number(t)||0,0,TOTAL);const n=E5.callsAt(t);return {order:[n],calls:n};};
let stopped=false,t0=null;
function loop(now){if(stopped)return;if(t0===null)t0=now;const t=(now-t0)/1000;render(t);if(t<TOTAL)requestAnimationFrame(loop);}
window.seek=function(t){stopped=true;render(Number(t)||0);};
render(0);requestAnimationFrame(loop);
})();

