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
let CAMS=1;const BK=o=>{if(o&&o.blink)o.blink=CAMS<.95?0:Math.min(o.blink,.3);return o;};
const GY=1240, SGY_B=1280, SGY_AC=1270;   // SGY_B: kingdom ground line on screen (fixed)
const HOME_IP='192.168.1.23', SITE_IP='203.0.113.8';
// camera chain [t0,dur,scale,cx]: each blend starts from the current value, so it is continuous in t
function chainCam(list,t,s0,cx0){const f=v=>typeof v==='function'?v(t):v;let s=s0,cx=f(cx0);for(const k of list){if(t<k[0])break;const e=eio((t-k[0])/k[1]);s=lerp(s,k[2],e);cx=lerp(cx,f(k[3]),e);}return {s,cx};}
function camApply(el,c,sy){el.style.transform='translate(540px,'+(sy||GY)+'px) scale('+c.s.toFixed(4)+') translate('+(-c.cx).toFixed(1)+'px,'+(-GY)+'px)';}
function div(host,cls,css,html){const d=document.createElement('div');if(cls)d.className=cls;if(css)d.style.cssText=css;if(html!=null)d.innerHTML=html;host.appendChild(d);return d;}
function mount(host,html,css){const h=div(host,'host',css,html);return h.firstChild;}
function vis(el,on){el.style.visibility=on?'':'hidden';}
function setT(el,x,y,s,o){if(o!=null&&o<.01||Math.abs(s)<.02){el.style.display='none';return false;}el.style.display='';
 el.style.transform='translate('+x.toFixed(1)+'px,'+y.toFixed(1)+'px) translate(-50%,-50%) scale('+s.toFixed(3)+')';el.style.opacity=o==null||o>=1?'':o.toFixed(3);return true;}
function hop(u,n,h){if(u==null||u<=0||u>=1)return null;const k=u*n*Math.PI;return {y:-Math.abs(Math.sin(k))*(h||18),squash:-.08*Math.abs(Math.sin(k)),tailPhase:22*Math.sin(k)};}
function shadowAt(sh,p,k){const s=R.shadow(p);sh.style.left=s.x+'px';sh.style.top=GY+'px';sh.style.transform='scale('+(s.scaleX*k).toFixed(3)+','+(s.scaleY*k).toFixed(3)+')';sh.style.opacity=(s.opacity*(p.opacity==null?1:p.opacity)).toFixed(3);}

/* ---------------- scenes: A browser, B kingdom, C workshop ---------------- */
const SCN={A:[[0,S(3).start],[S(23).start,S(24).start]],
 B:[[S(3).start,S(11).start],[S(18).start,S(22).start],[S(24).start,TOTAL+1]],
 C:[[S(11).start,S(18).start],[S(22).start,S(23).start]]};
const SC_EL={A:$('scA'),B:$('scB'),C:$('scC')};$('scD').style.display='none';
const HARD=[S(3).start,S(11).start,S(22).start,S(23).start,S(24).start];   // hard cut into the kingdom ("注意")
function sceneAt(t){for(const k in SCN)for(const r of SCN[k])if(t>=r[0]&&t<r[1])return {k,a:r[0]};return {k:'B',a:0};}
function scenes(t){const cur=sceneAt(t);const prev=sceneAt(cur.a-.001);const fade=HARD.some(h=>Math.abs(h-cur.a)<1e-6)||cur.a<=0?1:eio((t-cur.a)/.35);
 for(const k in SC_EL){const e=SC_EL[k];if(k===cur.k){e.style.display='';e.style.opacity=fade<1?fade.toFixed(3):'';e.style.zIndex=2;}
  else if(k===prev.k&&fade<1){e.style.display='';e.style.opacity='';e.style.zIndex=1;}else e.style.display='none';}
 return cur.k;}

/* ---------------- scene A: the browser ---------------- */
const wA=$('wA');
div(wA,'wall');div(wA,'desk');
// desk props below the subtitles: notebook, pencil, mug
div(wA,'','position:absolute;left:120px;top:1470px;width:300px;height:190px;border-radius:14px;background:#fffaf0;border:6px solid #3b2a5e;background-image:repeating-linear-gradient(180deg,transparent 0 34px,#c7bfd6 34px 38px)');
div(wA,'','position:absolute;left:470px;top:1560px;width:260px;height:26px;border-radius:13px;background:#f2b632;border:5px solid #3b2a5e;transform:rotate(-8deg)');
div(wA,'','position:absolute;left:800px;top:1440px;width:150px;height:170px;border-radius:12px 12px 40px 40px;background:#b4c3d6;border:6px solid #3b2a5e');
const bezel=div(wA,'','','');bezel.id='bezel';
bezel.innerHTML='<div id="screen"><div id="abar"><div id="alock"></div><div id="aurl"><i id="ahttps"></i>example.com</div><div id="caret"></div></div><div id="page"></div></div>';
div(wA,'','position:absolute;left:470px;top:1018px;width:140px;height:40px;background:#3b2a5e');
const base=div(wA,'');base.id='base';
for(let r=0;r<2;r++)for(let i=0;i<(r?4:5);i++)div(wA,'key','left:'+(110+i*110+r*40)+'px;top:'+(1060+r*76)+'px;width:'+(r&&i===4?150:90)+'px');
div(wA,'key','left:200px;top:1212px;width:460px;height:22px');
const enter=div(wA,'','','回车');enter.id='enter';
const ripple=div(wA,'','','<div></div>');ripple.id='ripple';
const alock=mount($('alock'),K.lock.svg('alk',{scale:.8}));
const TILES=[[0,0,772,70,'#3b2a5e'],[20,92,350,190,'#b4c3d6'],[392,92,360,24,'#c7bfd6'],[392,132,300,24,'#c7bfd6'],[392,172,330,24,'#c7bfd6'],[20,300,732,24,'#e4e0ea'],[20,340,640,24,'#e4e0ea'],[20,380,700,24,'#e4e0ea']];
const tiles=TILES.map((q,i)=>{const d=div($('page'),'tile','left:'+q[0]+'px;top:'+q[1]+'px;width:'+q[2]+'px;height:'+q[3]+'px;background:'+q[4]+(q[3]<30?';border-width:0;border-radius:12px':''));
 if(i===0)d.innerHTML='<span style="position:absolute;left:24px;top:8px;font-size:34px;font-weight:900;color:#fff1c7">example.com</span>';return d;});
const dots=[0,1,2].map(i=>div($('page'),'','position:absolute;left:'+(340+i*44)+'px;top:200px;width:26px;height:26px;border-radius:50%;background:#c7bfd6'));
const TA={press:W(1,'回车'),back:W(2,'一下'),tile0:W(23,'它们'),tileEnd:W(23,'网页'),lockOn:W(23,'浏览器'),done:W(23,'网页')+.3};
const CAMA=[[0,S(1).end,1.08,640],[S(2).start+.02,.7,1.6,735],[S(23).start-.4,.01,1,540]];
function renderA(t){
 camApply(wA,chainCam(CAMA,t,1,560),SGY_AC);
 const dn=t>=TA.press&&t<TA.back?eo((t-TA.press)/.08):t>=TA.back?1-eback((t-TA.back)/.35):0;
 enter.style.transform='translateY('+(10*dn).toFixed(1)+'px)';enter.style.boxShadow='0 '+(10-10*dn).toFixed(1)+'px 0 #d89a12';
 const ru=(t-TA.press)/.6;vis(ripple,ru>0&&ru<1);if(ru>0&&ru<1){ripple.firstChild.style.transform='scale('+(.5+1.2*eo(ru)).toFixed(3)+')';ripple.firstChild.style.opacity=(1-ru).toFixed(3);}
 const second=t>=S(23).start-.5;
 const cr=$('caret');cr.style.left=(84+(second?325:228))+'px';vis(cr,!second&&t<TA.press&&Math.floor(t*3)%2===0);
 $('ahttps').textContent=second&&t>=TA.lockOn?'https://':'';$('ahttps').style.display=$('ahttps').textContent?'':'none';
 {const cA=chainCam(CAMA,t,1,560);$('aurl').style.visibility=cA.s>1.08?'hidden':'';}
 $('aurl').style.left=(second&&t>=TA.lockOn?84:40)+'px';
 const lu=c01((t-TA.lockOn)/.4);K.lock.pose(alock,second&&lu>0?{x:22,y:42,scale:eback(lu),state:t>=TA.done?'ok':'normal'}:{scale:0});
 // loading dots after the press, tiles assemble in shot 23
 dots.forEach((d,i)=>{const on=t>=TA.press+.2&&!second;vis(d,on);if(on)d.style.transform='translateY('+(-14*Math.max(0,Math.sin((t-TA.press)*7-i*.9))).toFixed(1)+'px)';});
 tiles.forEach((d,i)=>{const t0=lerp(TA.tile0-.3,TA.tileEnd-.15,i/(TILES.length-1)),u=c01((t-t0)/.4);
  if(!second||u<=0){d.style.display='none';return;}d.style.display='';d.style.opacity=Math.min(1,u*2).toFixed(3);
  d.style.transform='translate(0,'+(80*(1-eo(u))).toFixed(1)+'px) scale('+(.85+.15*eback(u)).toFixed(3)+')';});
 $('page').style.borderColor=second&&t>=TA.done?'#3f9a5f':'#d8d0e2';$('page').style.borderStyle=second&&t>=TA.done?'solid':'dashed';
 $('abar').style.borderColor=second&&t>=TA.done?'#3f9a5f':'#c7bfd6';
}

/* ---------------- scene B: the kingdom ---------------- */
const wB=$('wB');
const HOME_X=0, OWL_X=300, SITE_X=1260, GATES=[530,770,1010], PIT_X=420, LS_X=650;
const HOME_D=200, OWL_D=240, SITE_D=1080;
div(wB,'wgrass');div(wB,'wfloor');div(wB,'wroad');
for(let i=0;i<40;i++)div(wB,'','position:absolute;left:'+(-1200+i*190+(i%2)*60)+'px;top:'+(GY+250+(i%3)*90)+'px;width:44px;height:12px;border-radius:50%;background:#e0b57c');
for(let i=0;i<34;i++){const x=-1500+i*150;div(wB,'','position:absolute;left:'+x+'px;top:'+(GY+300)+'px;width:96px;height:40px;border-radius:50%;background:#d9c8b0;border:5px solid #3b2a5e');
 if(i%2)div(wB,'','position:absolute;left:'+(x+40)+'px;top:'+(GY+420)+'px;width:70px;height:46px;border-radius:40px 40px 6px 6px;background:#b9cf9a;border:5px solid #3b2a5e');}
const FGL=[0,1,2,3,4,5,6,7,8].map(i=>mount(wB,K.letter.svg('fgl'+i,{scale:1})));
const trailSvg=div(wB,'','position:absolute;left:0;top:0;width:0;height:0','<svg width="1" height="1" style="overflow:visible;position:absolute">'+[0,1,2,3].map(i=>'<path id="tr'+i+'" fill="none" stroke="#f2b632" stroke-width="12" stroke-linecap="round" opacity=".9"/>').join('')+'</svg>');
const TRS=[[HOME_D,OWL_D],[OWL_D,HOME_D],[HOME_D,SITE_D],[SITE_D,HOME_D]];
TRS.forEach((s,i)=>{const p=$('tr'+i),y=GY+14+i*14;p.setAttribute('d','M'+s[0]+' '+y+' L'+s[1]+' '+y);const L=Math.abs(s[1]-s[0])+1;p.setAttribute('stroke-dasharray',L+' '+L);p.__L=L;});
// owl tree
div(wB,'trunk','left:'+OWL_X+'px;top:'+(GY-430)+'px;height:440px');
div(wB,'crown','left:'+(OWL_X-210)+'px;top:'+(GY-760)+'px;width:420px;height:360px');
div(wB,'hole','left:'+OWL_X+'px;top:'+(GY-610)+'px');
const owl=mount(wB,K.owl.svg('owl',{scale:.62}));
const home=mount(wB,K.castle.svg('home',{kind:'home',scale:1.3}));
const site=mount(wB,K.castle.svg('site',{kind:'site',scale:1.1}));
const GWd=76*1.1,GHd=100*1.1;
const leaves=[0,1].map(i=>div(wB,'','position:absolute;left:'+(SITE_X-GWd/2+i*GWd/2)+'px;top:'+(GY-GHd)+'px;width:'+(GWd/2)+'px;height:'+GHd+'px;background:#d9a86c;border:3px solid #3b2a5e;border-radius:'+(i?'0 40px 0 0':'40px 0 0 0')+';transform-origin:'+(i?'100%':'0')+' 50%'));
const plateS=div(wB,'plate','left:'+(SITE_X-250)+'px;top:'+(GY-170)+'px','送完再关');
const gates=GATES.map((x,i)=>mount(wB,K.gate.svg('g'+i,{scale:.75})));
const clerkH=mount(wB,K.clerk.svg('clerkH',{kind:'tcp',scale:.55}));
const clerkS=mount(wB,K.clerk.svg('clerkS',{kind:'tcp',scale:.6}));
const pit=div(wB,'pit','left:'+PIT_X+'px;top:'+(GY+40)+'px');
const lsB=mount(wB,K.locksmith.svg('lsB',{scale:1.3}));
const keys=['round','square'].map((k,i)=>mount(wB,K.key.svg('key'+i,{kind:k,scale:1})));
const pageB=div(wB,'sheet','left:'+(SITE_X-150)+'px;top:'+(GY-640)+'px;width:300px;height:180px','<p style="font-size:40px;line-height:170px;color:#9a94a6">网页</p>');
const slices=[0,1,2,3,4,5].map(i=>mount(wB,K.letter.svg('sl'+i,{scale:1})));
const MFUR=['#d6b896','#b4c3d6','#dcbccb','#c3cfa9','#d6c79c','#c7bfd6','#cdbfdc'];
const mice=MFUR.map((c,i)=>({sh:div(wB,'shadow'),el:mount(wB,K.bit.svg('mm'+i,{scale:.5,body:c}),'top:'+GY+'px')}));
const bitSh=div(wB,'shadow');
const bit=mount(wB,K.bit.svg('bit',{scale:.9,body:'#c7bfd6'}),'top:'+GY+'px');
const drops=[0,1].map(()=>div(wB,'drop'));
const bubH=div($('hud'),'wbub','', '要 5');
const bubS=div(wB,'wbub','', '补寄');

/* key times (all from words) */
const T={
 run3:S(3).start+.08, s4:S(4).start, look5:W(5,'这')-.1, owl6:W(6,'猫头鹰'), book6:W(6,'网址')-.1, tag6:W(6,'门牌'),
 tr7:[W(7,'乌龟'),W(7,'喊'),W(7,'三')+.02], gate8:W(8,'开')-.1, ls9:W(9,'锁匠'), key9:W(9,'配'), fly10:S(10).start+.05, ok10:S(10).start+.65, nod10:S(10).start+.75,
 s18:S(18).start, look18:W(18,'门牌')-.25, go18:W(18,'指路'),
 slice19:W(19,'切成'), out19:W(19,'一群')+.1, s20:S(20).start, s21:S(21).start, s24:S(24).start, s25:S(25).start
};
T.tr7end=T.tr7[2]+.52;
function chain(list,t,v0){let v=v0;for(const k of list){if(t<k[0])break;v=lerp(v,k[2],eio((t-k[0])/k[1]));}return v;}
const BIT=[[T.run3,.32,OWL_D],[T.run3+.38,.28,HOME_D],[T.run3+.72,.5,SITE_D],[T.run3+1.27,.5,HOME_D],
 [W(6,'找'),.45,OWL_D],[T.tr7[0],.5,SITE_D],[T.tr7[1]-.05,.5,HOME_D],[T.tr7[2],.5,SITE_D],
 [S(9).start+.1,.7,HOME_D],[T.s18-.05,.02,260],[T.s18+.1,.9,440],[T.go18,.7,900],[T.s24-.05,.02,HOME_D]];
const RUNS=BIT.filter(k=>k[1]>.2);
const bitX=t=>chain(BIT,t,HOME_D);
// trail progress (0..4 segments) during the hook, full again in shot 24
function trailP(t){if(t>=T.s24-.01)return 4*eio((t-T.s24-.05)/1.2);let p=0;for(let i=0;i<4;i++){const k=BIT[i];p+=c01((t-k[0])/k[1]);}return p;}
// camera: ground pinned
const OV={s:1.45,cx:420};
// follow the bit (continuous in t), framed slightly ahead; local shots instead of a shrunken overview
const FOL=t=>clamp(bitX(t),330,SITE_X-180);
const MOB=t=>{const x=mxAt(t,0);return x==null?SITE_X-180:clamp(x+180,450,SITE_X-180);};
const PAN24=t=>lerp(SITE_X-180,330,eio((t-T.s24-.2)/(TOTAL-T.s24-1.4)));
const CAMB=[[S(3).start,.02,1.45,FOL],[S(4).start,.7,1.8,260],[T.look5,.8,1.7,330],[S(6).start+.05,.7,1.8,330],[S(7).start+.05,.6,1.45,FOL],[S(8).start+.05,.8,1.6,SITE_X-80],[S(9).start+.05,.6,1.5,FOL],
 [T.s18-.4,.02,1.7,330],[T.s18+.1,.9,1.7,470],[T.go18,.8,1.5,880],[S(19).start-.3,.02,1.4,SITE_X-70],[T.s20,.8,1.45,MOB],[T.s21,.9,1.45,360],[T.s24-.4,.02,1.4,SITE_X-180],[T.s24+.05,.4,1.4,PAN24]];
const camB=t=>chainCam(CAMB,t,OV.s,FOL);
// fade side characters out as they reach the frame edge (keeps nothing half-cut)
const edgeOp=(x,hw)=>{const q=scrB(x,GY)[0],h=hw*CB.s;return c01(Math.min(q-h,1080-q-h)/40);};
let CB=OV;const scrB=(x,y)=>[540+(x-CB.cx)*CB.s,SGY_B+(y-GY)*CB.s];
// mice group (shots 19-21): spawn at the site gate, run left through the three gates
const mxAt=(t,i)=>{const t0=T.out19+i*.12;if(t<t0)return null;
 const x0=SITE_X-40, x1=600+i*0, head=lerp(x0,600,c01((t-t0)/(T.s21-t0+.05)))+i*95;
 let x=head;if(t>T.s21){x=lerp(600+i*95,90+i*70,eio((t-T.s21)/.75));}return x;};
const LOST=4, FALL=T.s21+.15, RESEND=T.s21+.55;
function gateOpenT(g){for(let t=T.out19;t<T.s21;t+=.02){const x=mxAt(t,0);if(x!=null&&x<=GATES[g]+150)return t;}return 1e9;}
const GOPEN=GATES.map((g,i)=>gateOpenT(i));
const LS_P=[LS_X,GY];
const KEY_TO=[[HOME_X+70,GY-120],[SITE_X-230,GY-130]];
function tagColor(el,ok){const tg=el.querySelector('[data-part="tag"]'),tt=el.querySelector('[data-part="tagText"]');if(!tg)return;
 tg.setAttribute('fill',ok?C.greenSoft:C.blueSoft);tg.setAttribute('stroke',ok?C.green:C.blue);tt.setAttribute('fill',ok?C.green:C.blue);}
function renderB(t){
 const c=camB(t);CB=c;CAMS=c.s;camApply(wB,c,SGY_B);
 const inA=t<S(11).start, in18=t>=T.s18&&t<S(22).start, end=t>=T.s24;
 // trails
 const tp=trailP(t),trOn=t<S(4).start+.6||end;
 TRS.forEach((s,i)=>{const p=$('tr'+i),k=c01(tp-i),fade=end?1:1-c01((t-S(4).start)/.6);vis(p,trOn&&k>0);if(!(trOn&&k>0))return;
  p.setAttribute('stroke-dashoffset',(p.__L*(1-k)).toFixed(1));p.setAttribute('opacity',(.85*fade).toFixed(3));p.setAttribute('stroke',end&&t>=T.s25?C.green:'#f2b632');});
 // castles, owl, gates
 {const hx=scrB(HOME_X,GY)[0];K.castle.pose(home,{x:HOME_X,y:GY,label:hx>200&&hx<760?'你家':''});}
 const go=eio((t-T.gate8)/1.0);
 {const fx=scrB(SITE_X+150,GY)[0];K.castle.pose(site,{x:SITE_X,y:GY,flagWave:t,gateOpen:go>.3?1:0,flagText:fx<880&&CB.s>.6?'网站':''});}
 leaves.forEach(l=>{const s=1-.92*go;l.style.transform='scaleX('+s.toFixed(3)+')';vis(l,s>.15);});
 const pu=c01((t-T.gate8-.2)/.4);vis(plateS,pu>0&&t<S(9).start+.0&&CB.s>.9);plateS.style.transform='translateX(-50%) scale('+Math.max(.02,eback(pu)).toFixed(3)+')';
 const bu=K.local(t,T.book6,1.8),bk=t>T.book6?K.owl.lookup(Math.min(.9,bu==null?.9:bu)):{};
 K.owl.pose(owl,K.compose({x:OWL_X,y:GY-445,opacity:edgeOp(OWL_X,130),pageL:t<S(7).start?'example.com':'',pageR:t<S(7).start?SITE_IP:''},BK(K.idle(t,4)),bk,t>=T.look5&&t<T.owl6?{look:-1}:null));
 GATES.forEach((gx,i)=>{const op=GOPEN[i],ar=t>=op-.3&&t<op+1.2?win(t,op-.3,op+1.2,.25):0;
  let p={x:gx,y:GY,signLines:['你家 ← 左','网站 → 右'],signHi:ar>.3?0:-1,armRaise:ar,swing:-ar};
  if(in18){const a=win(t,T.look18,T.go18+.6,.25);p={x:gx,y:GY,signLines:['你家 ← 左','网站 → 右'],signHi:i===0&&a>.3?1:-1,armRaise:i===0?eio((t-T.go18+.3)/.3)*a:0,swing:i===0?eio((t-T.go18)/.4):0,look:i===0?a*1.2:0,headTilt:i===0?12*a:0,eyes:i===0&&a>.5?'wide':''};}
  {const gx2=scrB(gx,GY)[0];if(!(gx2-60>200&&gx2+260*CB.s<880&&CB.s>.7))p.signLines=[];}
  K.gate.pose(gates[i],K.compose(p,BK(K.idle(t,11+i))));});
 // clerks
 const clOn=!(t>=S(9).start&&t<S(11).start);
 K.clerk.pose(clerkH,K.compose({x:HOME_X,y:GY-150,deskText:'',letter:false,opacity:clOn?edgeOp(HOME_X,110):0},BK(K.idle(t,7)),t>=FALL+.1&&t<RESEND+.6?{look:1,eyes:'wide'}:null));
 const su=K.local(t,T.slice19,1.2);
 K.clerk.pose(clerkS,K.compose({x:SITE_X+120,y:GY-10,deskText:'',letter:false,opacity:clOn?edgeOp(SITE_X+120,110):0},BK(K.idle(t,9)),su!=null?K.compose(K.clerk.stamp((su*3)%1),{eyes:'open'}):null));
 // locksmith + keys (shots 9-10)
 const lsOn=t>=T.ls9-.25&&t<S(11).start;const lp=K.local(t,T.ls9-.25,.45);
 const nod=K.local(t,T.nod10,.5);
 K.locksmith.pose(lsB,K.compose({x:LS_P[0],y:LS_P[1],holdLock:false,holdKey:t<T.key9,opacity:lsOn?1:0},BK(K.idle(t,30)),lp!=null?K.popIn(lp):null,nod!=null?{headTilt:14*bump(nod),eyes:'happy'}:null,t>=T.key9-.3&&t<T.key9+.3?{armL:1,armR:1}:null));
 keys.forEach((k,i)=>{const u=c01((t-T.key9-.15*i)/.8);if(!lsOn||t<T.key9-.2){K.key.pose(k,{scale:0});return;}
  const a=[LS_P[0]+(i?40:-40),LS_P[1]-150],b=KEY_TO[i],e=eio(u);
  K.key.pose(k,{x:lerp(a[0],b[0],e),y:lerp(a[1],b[1],e)-420*bump(u),rot:(i?1:-1)*360*e,scale:1.6*(t<T.key9?eback((t-T.key9+.2)/.2):1),state:t>=T.ok10?'ok':'normal'});
  k.style.filter=t>=T.ok10&&t<T.ok10+.6?'drop-shadow(0 0 14px #3f9a5f)':'';});
 // the page sheet and its slices (shot 19)
 const s19=t>=S(19).start&&t<S(20).start+.5;
 const pgu=c01((t-S(19).start)/.35);vis(pageB,s19&&t<T.slice19+.1);pageB.style.transform='scale('+eback(pgu).toFixed(3)+')';
 slices.forEach((el,i)=>{const u=c01((t-T.slice19-i*.06)/.45),g=c01((t-T.out19-i*.12+.15)/.3);
  if(!s19||t<T.slice19){K.letter.pose(el,{scale:0});return;}
  const x0=SITE_X-100+i*40,y0=GY-500,x1=SITE_X-300+i*95,y1=GY-650-(i%2)*70;
  K.letter.pose(el,{x:lerp(lerp(x0,x1,eo(u)),SITE_X,eio(g)),y:lerp(lerp(y0,y1,eo(u)),GY-60,eio(g)),scale:1.1*(1-g),stamp:u>.6?'tcp':'',rot:(i-2.5)*4*(1-g)});});
 // pit (shot 21)
 vis(pit,t>=T.s21-.1&&t<S(22).start);
 // mice (shots 19-21)
 mice.forEach((m,i)=>{let x=null,op=1,extra=null,bad=false;
  if(i<6&&t>=S(19).start&&t<S(22).start){x=mxAt(t,i);
   if(i===LOST&&t>=FALL){const f=c01((t-FALL)/.4);x=PIT_X;extra={y:120*eio(f)};op=1-c01((t-FALL-.5)/.3);bad=true;}}
  if(i===6&&t>=RESEND&&t<S(22).start){const u=c01((t-RESEND)/.7);x=lerp(1250,90+LOST*70,eio(u));extra=hop(u,5);}
  if(x==null||op<.02){m.el.style.display='none';m.sh.style.opacity=0;return;}
  const running=i<6?(t<T.s21+.75):(t<RESEND+.7);
  const p=K.compose({x,y:0,envShow:1,tag:(()=>{const q=scrB(x,GY)[0];return q>120&&q<800?HOME_IP:'';})(),letter:'tcp',lock:'closed',opacity:op*edgeOp(x,110),headTurn:-.8,envState:bad?'bad':''},running&&!bad?hop(((t*1.6+i*.17)%1),2,14):null,extra,BK(R.blinkAt(t,20+i)),bad?{eyes:'wide',mouth:'o'}:null);
  K.bit.pose(m.el,p);shadowAt(m.sh,p,.55);m.sh.style.opacity=(bad?0:+m.sh.style.opacity).toFixed(3);});
 [[bubH,0,0,FALL+.15,RESEND+.9]].forEach(([e,x,y,a,b])=>{const w=win(t,a,b,.2);vis(e,w>.01);if(w<=.01)return;
  const q=scrB(HOME_X,GY-430);e.style.left=clamp(q[0],80,700)+'px';e.style.top=q[1]+'px';e.style.transform='scale('+(.5+.5*eback(c01((t-a)/.35))).toFixed(3)+')';e.style.opacity=w.toFixed(3);});
 vis(bubS,false);
 // the bit
 const bitOn=t<S(11).start||in18&&t<S(19).start-.31||end;
 if(!bitOn){bit.style.display='none';bitSh.style.opacity=0;}
 else{const x=bitX(t),d=[R.idleBreath(t,3),BK(R.blinkAt(t,3))];
  for(const k of RUNS){const u=K.local(t,k[0],k[1]);if(u!=null){const dir=Math.sign(k[2]-bitX(k[0]-.001))||1;d.push(hop(u,Math.max(2,Math.round(k[1]*7))),{headTurn:.8*dir,lean:6*dir*bump(u)});}}
  if(in18&&t<T.go18){const u=c01((t-T.s18-.1)/.9);if(u<1)d.push(hop(u,5));}
  if(t>=S(4).start&&t<T.look5+.2)d.push({lean:-12,squash:.12+.07*Math.sin(t*14),mouth:'o',eyes:'closed'});
  if(t>=T.look5&&t<S(6).start+.1)d.push({headTurn:eio((t-T.look5)/.3),headTilt:-6});
  if(t>=T.ok10&&t<S(11).start)d.push({eyes:'happy'});
  if(end)d.push({squash:.22,mouth:'smile'},t>=T.s25?{tailPhase:20*Math.sin(t*6)}:null);
  const bsx=scrB(bitX(t),GY)[0];const tag=t>=T.tag6&&bsx>170&&bsx<760?SITE_IP:'';
  const p=K.compose({x,y:0,opacity:edgeOp(x,150),envShow:1,tag:end?'':tag,letter:in18?'tcp':'',lock:in18?'closed':'none'},...d);
  K.bit.pose(bit,p);shadowAt(bitSh,p,1);tagColor(bit,t>=T.tag6+.35&&!in18);}
 FGL.forEach((e,i)=>K.letter.pose(e,{x:-700+(i>>1)*420+(i%2)*60,y:GY+290-(i%2)*30,scale:1.3,rot:(i%3-1)*8,stamp:i%3?'tcp':''}));
 drops.forEach((e,i)=>{const u=((t-S(4).start)/.45+i*.5)%1,on=t>=S(4).start&&t<T.look5;vis(e,on);if(!on)return;
  e.style.left=(HOME_D+(i?52:-40))+'px';e.style.top=(GY-400+u*120)+'px';e.style.opacity=(1-u).toFixed(3);});
}

/* ---------------- scene C: inside the small castle (workshop) ---------------- */
const wC=$('wC');
div(wC,'bricks');
div(wC,'','position:absolute;left:380px;top:540px;width:220px;height:200px;border-radius:120px 120px 14px 14px;background:linear-gradient(180deg,#dbe8fb,#e9e3f4);border:10px solid #c98a5a');
div(wC,'table');
// workshop bench props below the subtitles: envelope heaps and stamp pad
const FGC=[0,1,2,3,4,5].map(i=>mount(wC,K.envelope.svg('fge'+i,{scale:1})));
div(wC,'','position:absolute;left:760px;top:1480px;width:200px;height:70px;border-radius:14px;background:#f2b632;border:6px solid #3b2a5e');
const lsC=mount(wC,K.locksmith.svg('lsC',{scale:1.4}));
const clC=mount(wC,K.clerk.svg('clC',{kind:'tcp',scale:1.2}));
const envC=mount(wC,K.envelope.svg('envC',{scale:1}));
const letC=mount(wC,K.letter.svg('letC',{scale:1}));
const minis=[3,1,2].map((n,i)=>mount(wC,K.letter.svg('mi'+i,{scale:1})));
const sheet=div(wC,'sheet','left:0;top:0;width:560px;height:200px;padding-top:34px;font-size:46px;line-height:64px','<p id="ct0"></p><p id="ct1"></p>');
const lockC=mount(sheet,K.lock.svg('lockC',{scale:1}),'left:520px;top:206px');
const ring=div(wC,'ring','width:120px;height:120px');
const TC={w11:W(11,'写'),end11:W(11,'我')+.25,http:W(12,'HTTP'),lockT:W(13,'上锁'),stampT:W(13,'盖章'),envT:W(13,'装'),
 s14:S(14).start,flap15:W(15,'外面')-.1,ip15:W(15,'门牌'),tcp15:W(15,'乌龟章'),out15:W(15,'再'),tls15:W(15,'锁'),s16:S(16).start,s17:S(17).start,lay17:W(17,'一层'),fc17:W(17,'分层'),
 s22:S(22).start,un22:W(22,'拆门牌'),ord22:W(22,'排'),open22:W(22,'开锁')};
const CT0='请把 ',URL='example.com',CT1='的网页给我';
const EX=475,EY=GY-30,ES=4.2;
const CAMC=[[TC.s14+.05,1.0,1.3,EX],[TC.flap15,.7,1.15,540],[TC.s22-.3,.01,1.15,540]];
// pack state: content out of letter (cOut), letter out of envelope (lOut), flap, layout (shot 17)
function pack(t){
 if(t>=TC.s22){const lo=eio((t-TC.un22-.15)/.5),co=eio((t-TC.ord22-.1)/.45);
  return {cOut:co,lOut:lo,flap:Math.min(1,eio((t-TC.un22+.2)/.35)),env:1-eio((t-TC.un22-.1)/.3),letter:co<1?1:1-eio((t-TC.open22-.1)/.4),layout:0,lk:1-eio((t-TC.open22-.05)/.35)};}
 let cOut=1,lOut=1,flap=1,env=0,letter=0,layout=0,lk=0;
 lk=t>=TC.lockT-.35?(t<TC.lockT?1:1):0;
 const lkClose=K.lock.snap(c01((t-TC.lockT)/.35),false).open; // 1 open -> 0 closed
 letter=t<TC.stampT-.75?0:eback((t-TC.stampT+.75)/.35);
 cOut=1-eio((t-TC.stampT+.45)/.4);
 env=t<TC.envT-.35?0:eback((t-TC.envT+.35)/.35);
 lOut=1-eio((t-TC.envT-.05)/.5); flap=1-eio((t-TC.envT+.4)/.3)+eio((t-TC.envT+.4)/.3)*(1-eio((t-TC.envT-.55)/.3));
 if(t<TC.envT-.4)flap=1;
 if(t>=TC.flap15){flap=eio((t-TC.flap15)/.3);lOut=eio((t-TC.ip15-.05)/.5);cOut=eio((t-TC.out15-.05)/.5);}
 if(t>=TC.s16){flap=1-eio((t-TC.s16-1.15)/.3);cOut=1-eio((t-TC.s16-.05)/.5);lOut=1-eio((t-TC.s16-.6)/.5);}
 if(t>=TC.s17){layout=eio((t-TC.s17-.05)/.9);}
 return {cOut,lOut,flap,env,letter,layout,lk:t<TC.lockT?(t>=TC.lockT-.35?1-1:0):1,lockOpen:t<TC.lockT?1:lkClose,lockVis:t>=TC.lockT-.35};}
const LAY={c:[330,600,.72],l:[310,880,3.2],e:[310,1130,3.2]};
function renderC(t){
 const cam=chainCam(CAMC,t,1.15,540);camApply(wC,cam,SGY_AC);
 FGC.forEach((e,i)=>K.envelope.pose(e,{x:120+(i>>1)*220+(i%2)*50,y:GY+330-(i%2)*36,scale:1.6,tag:'',letter:'none',flap:0}));
 const P=pack(t),home=t>=TC.s22,L=P.layout;
 const chOn=t<TC.s17+1.2;   // characters step aside for the layout
 const chOp=1-eio((t-TC.s17)/.4)+(home?1:0);
 // locksmith
 const kt=K.local(t,TC.lockT-.2,.5),ko=home?K.local(t,TC.open22-.3,.6):null;
 K.locksmith.pose(lsC,K.compose({x:290,y:GY,holdLock:!home&&t<TC.lockT-.35,lockOpen:0,opacity:Math.min(1,chOp)},BK(K.idle(t,30)),kt!=null?{keyTurn:kt,look:1}:null,ko!=null?{keyTurn:ko,look:1}:null,home&&t>=TC.open22+.3?{eyes:'happy'}:null));
 const sp=K.local(t,TC.stampT-.25,.75),so=home?K.local(t,TC.ord22-.3,.9):null;
 K.clerk.pose(clC,K.compose({x:785,y:GY,deskText:'',letter:false,opacity:Math.min(1,chOp)*(1-win(t,TC.s14-.1,TC.flap15+.6,.3))},BK(K.idle(t,9)),sp!=null?K.clerk.stamp(sp):null,so!=null?{headTilt:-12*bump(so),look:-1.2*bump(so)}:null));
 // envelope (packed: internal letter; layout: empty)
 const useInt=P.env>.02&&L<.01&&P.lOut<.999||(P.env>.02&&L<.01&&!home&&t>=TC.envT-.35&&t<TC.s16+2);
 const ex=lerp(EX,LAY.e[0],L),ey=lerp(EY,LAY.e[1],L),es=lerp(ES,LAY.e[2],L);
 const tagHi=win(t,TC.ip15-.1,TC.tcp15,.15)>.5||win(t,TC.lay17,TC.fc17+.4,.2)>.5&&L>.5;
 K.envelope.pose(envC,{x:ex,y:ey,scale:es*Math.min(1,P.env),tag:SITE_IP,letter:useInt?'tcp':'none',letterOut:P.lOut,flap:P.flap});
 {const tg=envC.querySelector('[data-part="tag"]'),tt=envC.querySelector('[data-part="tagText"]');tg.setAttribute('fill',tagHi?C.blue:C.blueSoft);tt.setAttribute('fill',tagHi?C.paper:C.blue);}
 // standalone letter
 const lx0=EX,ly0=EY-(6+66*eio(P.lOut))*ES,ls0=.94*ES;
 const lx=lerp(lx0,LAY.l[0],L),ly=lerp(ly0,LAY.l[1],L),lsc=lerp(ls0,LAY.l[2],L);
 const letOn=!useInt&&P.letter>.02;
 const stamped=t>=TC.stampT+.12;
 K.letter.pose(letC,letOn?{x:lx,y:ly,scale:lsc*Math.min(1,P.letter)*(1+.06*bump(c01((t-TC.stampT-.1)/.3))),stamp:stamped?'tcp':'',state:win(t,TC.tcp15-.05,TC.out15,.15)>.5?'focus':'normal'}:{scale:0});
 // ring on the stamp (shot 15 / layout)
 const rw=win(t,TC.tcp15-.05,TC.out15+.1,.15);vis(ring,rw>.01);
 if(rw>.01){const sx=lx+28*lsc,sy=ly-48*lsc;ring.style.left=sx+'px';ring.style.top=sy+'px';ring.style.width=ring.style.height=(40*lsc)+'px';ring.style.opacity=rw.toFixed(3);}
 // content sheet
 const cy0=lerp(ly-35*lsc,620,eio(P.cOut)),cs0=lerp(.08,1,eio(P.cOut));
 let cx=lerp(EX,LAY.c[0],L),cy=lerp(cy0,LAY.c[1],L),cs=lerp(cs0,LAY.c[2],L);
 const cOn=t>=S(11).start&&(P.cOut>.04||L>.01)&&!(home&&t>=TC.ord22-.4&&t<TC.open22-.1);
 if(cOn)cs*=t<S(11).start+.4?eback((t-S(11).start)/.4):1;
 if(!cOn||cs<.06){sheet.style.display='none';}else{sheet.style.display='';sheet.style.transform='translate('+(cx-280).toFixed(1)+'px,'+(cy-100).toFixed(1)+'px) scale('+cs.toFixed(3)+')';sheet.style.transformOrigin='50% 50%';}
 const nch=Math.floor(lerp(0,CT0.length+URL.length+CT1.length,c01((t-TC.w11)/(TC.end11-TC.w11))));
 const full=CT0+URL;const a=Math.min(nch,full.length),b=Math.max(0,nch-full.length);
 const h0=CT0.slice(0,Math.min(a,CT0.length)),h1=URL.slice(0,Math.max(0,a-CT0.length));
 const k0=$('ct0').__k;const key=h0+'|'+h1+'|'+b;if(k0!==key){$('ct0').innerHTML=h0+(h1?'<b>'+h1+'</b>':'');$('ct1').textContent=CT1.slice(0,b);$('ct0').__k=key;}$('ct0').style.display=h0?'':'none';$('ct1').style.display=b?'':'none';
 const lockOpen=home?(1-P.lk):P.lockOpen, gray=lockOpen<.5&&(home||t>=TC.lockT+.1);
 sheet.style.color=gray?'transparent':'';sheet.style.textShadow=gray?'0 0 16px #9a94a6':'';sheet.querySelector('b')&&(sheet.querySelector('b').style.color=gray?'transparent':'');
 const lockVis=home||P.lockVis;
 K.lock.pose(lockC,lockVis?{x:0,y:0,open:lockOpen,scale:2.2*(home?1:eback((t-TC.lockT+.35)/.3)),state:win(t,TC.tls15-.05,TC.s16+.3,.15)>.5||home&&t>=TC.open22+.3?'ok':'normal'}:{scale:0});
 lockC.style.filter=win(t,TC.tls15-.05,TC.s16+.3,.15)>.5?'drop-shadow(0 0 12px #3f9a5f)':'';
 // mini letters (shot 22): the turtle puts them back in order
 const ORD0=[3,1,2];minis.forEach((m,i)=>{const n=ORD0[i],u=c01((t-TC.un22-.3)/.35),o=eio((t-TC.ord22-.15)/.5);
  if(!home||u<=0||t>TC.open22+.2){K.letter.pose(m,{scale:0});return;}
  const x=lerp(310+i*175,310+(n-1)*175,o),y=1180-150*bump(o)*(n===3?1:n===1?-.0:0)-(n===1?0:0);
  K.letter.pose(m,{x,y,scale:1.6*eback(u)*(1-eio((t-TC.open22)/.2)),stamp:'tcp',text:String(n),state:o>=1?'ok':'normal'});});
}

/* ---------------- HUD ---------------- */
const CHIPS=[['cHTTP',TC.http,0],['cTLS',TC.lockT,0],['cTCP',TC.stampT,0],['cIP',W(13,'门牌'),0]];
const LABS=[['lb0',W(17,'一层')],['lb1',W(17,'管')],['lb2',W(17,'事')]];
const EPS=['村和门','派克队','门牌','路标牌','电话簿','三声招呼','两种收发员','锁'];
$('grid').innerHTML=EPS.map((s,i)=>'<div class="cell" style="left:'+((i%4)*207)+'px;top:'+(Math.floor(i/4)*104)+'px">'+s+'</div>').join('');
const cells=[...$('grid').children];
const EPT=k=>lerp(W(25,'八'),W(25,'遍'),k/7);
const SUBS=[];for(const s of TIMELINE.shots)for(const q of (s.subs||[]))SUBS.push(q);
function renderHUD(t){
 if(sceneAt(t).k!=='B')vis(bubH,false);
 // three-shout notes (shot 7)
 for(let i=0;i<3;i++){const n=$('n'+i),tin=T.tr7[i]-.05,w=win(t,tin,S(8).end-.1,.2);n.hidden=w<=.01;if(n.hidden)continue;
  n.style.opacity=w.toFixed(3);n.style.transform='scale('+(.4+.6*eback(c01((t-tin)/.35))).toFixed(3)+')';
  const ok=t>=T.tr7end;n.style.background=ok?C.greenSoft:C.paper;n.style.borderColor=ok?C.green:C.ink;}
  // protocol chips (shots 12-13), fixed row at the top
 const chOn=t>=TC.http-.1&&t<S(14).start+.2;$('chips').hidden=!chOn;
 if(chOn){$('chips').style.opacity=(1-c01((t-S(14).start)/.2)).toFixed(3);
  CHIPS.forEach(([id,t0])=>{const e=$(id),u=c01((t-t0+.05)/.35);e.style.visibility=u>0?'':'hidden';e.style.transform='scale('+(.4+.6*eback(u)).toFixed(3)+')';});}
 // layering labels (shot 17)
 const l17=win(t,TC.s17,S(17).end+.05,.25);$('ltitle').hidden=t<TC.fc17-.1||l17<.01;
 if(!$('ltitle').hidden){const u=c01((t-TC.fc17+.1)/.35);$('ltitle').style.transform='scale('+(.4+.6*eback(u)).toFixed(3)+')';$('ltitle').style.opacity=l17.toFixed(3);}
 LABS.forEach(([id,t0])=>{const e=$(id),u=c01((t-t0+.05)/.35);e.hidden=u<=0||l17<.01;if(e.hidden)return;e.style.opacity=l17.toFixed(3);e.style.transform='scaleX('+(.3+.7*eback(u)).toFixed(3)+')';});
 // recap grid (shot 25)
 const g=$('grid');g.hidden=t<T.s25;
 if(!g.hidden){g.style.opacity=c01((t-T.s25)/.3).toFixed(3);cells.forEach((c,i)=>{const on=t>=EPT(i);c.className='cell'+(on?' on':'');c.style.transform='scale('+(1+.12*bump(c01((t-EPT(i))/.3))).toFixed(3)+')';});}
 // subtitles: only subs, one line per card
 let line='',sw=0;for(const q of SUBS)if(t>=q.t0&&t<q.t1){line=q.text;sw=Math.min(c01((t-q.t0)/.08),c01((q.t1-t)/.08));}
 const sub=$('sub');sub.textContent=line;sub.hidden=!line;sub.style.opacity=Math.max(sw,.02);sub.style.transform='translateX(-50%)';
 $('bar').style.width=(t/TOTAL*1080).toFixed(1)+'px';
}
function render(t){
 t=clamp(t,0,TOTAL);const k=scenes(t);
 const cur=sceneAt(t),prev=sceneAt(cur.a-.001),fading=t-cur.a<.35&&cur.a>0;
 const need={A:k==='A'||fading&&prev.k==='A',B:k==='B'||fading&&prev.k==='B',C:k==='C'||fading&&prev.k==='C'};
 if(need.A)renderA(t);if(need.B)renderB(t);if(need.C)renderC(t);
 renderHUD(t);
}
window.__sfx=()=>({click:[TA.press,T.tag6,...T.tr7.map(x=>x+.05),T.key9,TC.lockT,TC.stampT+.12,TC.envT,TC.open22,...EPS.map((_,i)=>EPT(i))],ding:[T.tr7end,T.ok10,TA.done]});
window.__state=t=>{t=clamp(Number(t)||0,0,TOTAL);
 return {order:[t>=T.tag6?'ip':'',t>=T.tr7end?'tcp':'',t>=T.ok10?'keys':'',t>=TC.envT?'packed':'',t>=TA.done?'page':'']};};
let stopped=false,t0=null;
function loop(now){if(stopped)return;if(t0===null)t0=now;const t=(now-t0)/1000;render(t);if(t<TOTAL)requestAnimationFrame(loop);}
window.seek=function(t){stopped=true;render(Number(t)||0);};
render(0);requestAnimationFrame(loop);
})();
