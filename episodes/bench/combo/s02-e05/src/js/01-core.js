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
