/* Shared deterministic renderer. Scene files only provide timeline-derived configuration. */
function islandState(n,t,v){if(n===16)return'gray';if(n===22&&t>=W(22,'互联网')&&t<W(22,'大网'))return'focus';
 if(n===22&&t>=W(22,'大网'))return'gray';return'normal';}
function renderIslands(t,n){ISLES.forEach((o,i)=>{const net=!MAIN.includes(o.p)&&!ALLMAIN.includes(o.p);let show=true,sc=o.sc,born=-1;
 if(net&&n>=4&&n<14)show=false;if((o.p===SITE)&&n<14)show=false;
 if(n===3)born=S(3).start+.12+.32*c01(Math.hypot(o.p.x-540,o.p.y-940)/1600);
 if(n===7&&(o.p===SC||o.p===CO))born=W(7,o.p===SC?'学校':'公司')-.08;
 if(n>=14&&net)born=W(14,'门')+.12+(W(14,'多')-W(14,'门')-.5)*hash(i+2);
 if(born>=0)sc*=pop(t,born,.38);if(sc<.08||!show){o.wrap.style.display='none';return;}
 K._.place(o.el,{x:o.p.x,y:o.p.y,scale:sc});const st=islandState(n,t,o.p);
 const turf=o.el.querySelector('[data-part="turf"]'),houses=o.el.querySelectorAll('[data-part="house"]');
 K._.attr(turf,'fill',st==='gray'?C.graySoft:st==='focus'?C.yellowSoft:C.sage);K._.attr(turf,'stroke',st==='focus'?C.yellow:st==='gray'?C.gray:'#6e9d69');
 houses.forEach(h=>K._.attr(h,'fill',st==='gray'?C.graySoft:C.cream));cull(o.o);});}
function bridgeEnds(e){const pts=[e.a,e.b];if(ALL.includes(e.a)){const d=Math.hypot(e.b.x-e.a.x,e.b.y-e.a.y)||1,r=MAIN.includes(e.a)?190:ALLMAIN.includes(e.a)?180:110;
 pts[0]={x:e.a.x+(e.b.x-e.a.x)*r/d,y:e.a.y+(e.b.y-e.a.y)*r/d};}
 if(ALL.includes(e.b)){const d=Math.hypot(e.a.x-e.b.x,e.a.y-e.b.y)||1,r=MAIN.includes(e.b)?190:ALLMAIN.includes(e.b)?180:110;
 pts[1]={x:e.b.x+(e.a.x-e.b.x)*r/d,y:e.b.y+(e.a.y-e.b.y)*r/d};}return pts;}
function bridgeProgress(e,t,n){if(n<3)return 0;if(n===3)return e.main?eio((t-W(3,'拼')+.18)/Math.max(.25,W(3,'起来')-W(3,'拼')+.35)):0;
 if(!e.main&&n<14)return 0;if(n===14&&!e.main)return eio((t-W(14,'岛连岛')-.05)/Math.max(.3,W(14,'多')-W(14,'岛连岛')));return 1;}
function renderBridges(t,n){EDGES.forEach(e=>{const pr=bridgeProgress(e,t,n),wrap=e.el.parentNode;if(pr<.005){wrap.style.display='none';return;}wrap.style.display='';
 const [a,b]=bridgeEnds(e),d='M'+a.x.toFixed(1)+' '+a.y.toFixed(1)+' L'+b.x.toFixed(1)+' '+b.y.toFixed(1);
 ['bShadow','bEdge','bDeck','bRope'].forEach(k=>K._.attr(K._.q(e.el,k),'d',d));let st='normal';
 if(n<10)st='gray';if(n===10&&((e.a===H||e.a===SC)&&e.b===G1))st=t>=W(10,e.a===H?'架':'桥')-.08?'focus':'gray';
 if(n===14)st=e.main||pr>.1?'focus':'gray';if(n===16)st='gray';if(n===22)st=t>=W(22,'互联网')&&t<W(22,'大网')?'focus':'gray';
 K._.attr(K._.q(e.el,'bEdge'),'stroke',st==='focus'?C.yellow:st==='gray'?C.gray:C.ink);
 K._.attr(K._.q(e.el,'bDeck'),'stroke',st==='gray'?C.graySoft:C.warm);K._.attr(K._.q(e.el,'bRope'),'stroke-dashoffset',(-t*24).toFixed(1));
 e.planks.forEach((l,i)=>{const u=(i+1)/15;if(u>pr){l.style.display='none';return;}l.style.display='';const x=lerp(a.x,b.x,u),y=lerp(a.y,b.y,u),dx=b.x-a.x,dy=b.y-a.y,L=Math.hypot(dx,dy)||1,nx=-dy/L,ny=dx/L;
  K._.attr(l,'x1',(x-nx*24).toFixed(1));K._.attr(l,'x2',(x+nx*24).toFixed(1));K._.attr(l,'y1',(y-ny*24).toFixed(1));K._.attr(l,'y2',(y+ny*24).toFixed(1));});
 const aa=scr(Math.min(a.x,b.x)-30,Math.min(a.y,b.y)-30),bb=scr(Math.max(a.x,b.x)+30,Math.max(a.y,b.y)+30);if(bb.x<0||aa.x>1080||bb.y<0||aa.y>1920)wrap.style.display='none';});}
function gateState(g,t,n){if(n===16)return'gray';if(n===5&&g===g1&&t>=W(5,'什么')-.12)return'focus';
 if(n===11&&g===g1&&t>=W(11,'门')-.12)return'focus';if(n===13&&g===g2&&t>=W(13,'只能')-.1)return'focus';
 if(n===14&&((g.main)||(t>=W(14,'门接门')+hash(g.p.x)*.8&&t<W(14,'多')+.2)))return'focus';
 if(n===19&&g===g2&&t>=W(19,'下一扇门')-.08)return'focus';if(n===20&&((g===g1&&t<W(20,'再'))||(g===g2&&t>=W(20,'再'))))return'focus';
 if(n===21)return Math.sin(t*5+hash(g.p.x)*6)>.25?'focus':'normal';if(n===22)return t>=W(22,'互联网')&&t<W(22,'大网')?'focus':'gray';return'normal';}
function gateSwing(g,t,n){let sw=0;if(n===12&&g===g1)sw=K.gate.swingTo((t-S(12).start-.18)/.45,0,1).swing;
 if(n===13&&g===g2)sw=K.gate.swingTo((t-W(13,'过门'))/.38,0,1).swing;
 if(n===17){const q=c01((t-S(17).start-.45-hash(g.p.x)*.35)/.55);sw=Math.sin(q*Math.PI)*(hash(g.p.y)>.5?1:-1);}
 if(n===18&&g===g1)sw=-.35;if(n>=19&&n<=20&&(g===g1||g===g2))sw=1;if(n===23&&g===g3)sw=1;return sw;}
function renderGates(t,n){GATES.forEach((g,i)=>{let sc=g.sc,born=-1;if(n<3)sc=0;if(!g.main&&n<14)sc=0;if(n===3)born=W(3,'拼')-.05+(g.main?0:.1);
 if(n>=14&&!g.main)born=W(14,'门接门')+(W(14,'多')-W(14,'门接门')-.4)*hash(i+9);if(born>=0)sc*=pop(t,born,.35);
 if(sc<.02){g.wrap.style.display='none';return;}const post=K._.q(g.el,'post'),guard=K._.q(g.el,'guard');if(post)post.style.display=(n===11||n===18)?'':'none';if(guard)guard.style.display=(n===11||n===18)?'':'none';
 K.gate.pose(g.el,{x:g.p.x,y:g.p.y,scale:sc,state:gateState(g,t,n),swing:gateSwing(g,t,n),signLines:n===11?['学校 → 左','公司 → 右']:n===18?['学校 → 左','公司 → 右','远处 → 前']:[],eyes:'open',look:n===18?1:0,breath:Math.sin(t*2+i)});g.el.querySelectorAll('[data-part="leaf"] circle').forEach(c=>c.style.display=Math.abs(gateSwing(g,t,n))>.6?'none':'');g.el.style.filter=gateState(g,t,n)==='focus'?'drop-shadow(0 0 15px #f2b632)':'';cull(g.o);});}
function renderCastles(t,n){CASTLES.forEach(c=>{let show=true,sc=c.sc;if(c.p===SITE&&n<14)show=false;
 if(n===7&&(c.p.x>SC.x-300&&c.p.x<SC.x+300||c.p.x>CO.x-300&&c.p.x<CO.x+300)){const school=c.p.y>800;sc*=pop(t,W(7,school?'学校':'公司')-.04,.35);}
 if(!show||sc<.02){c.wrap.style.display='none';return;}const st=islandState(n,t,c.p);K.castle.pose(c.el,{x:c.p.x,y:c.p.y,scale:sc,state:st,flagText:' ',flagWave:t});cull(c.o);});
 [[flagS,SC,'学校'],[flagC,CO,'公司']].forEach(([f,p,word])=>{const sc=n===7?pop(t,W(7,word)-.04,.35):1;f.wrap.style.display=sc<.02?'none':'';
 f.wrap.style.transform='scale('+sc.toFixed(3)+')';});
 homeFences.forEach(f=>{const st=n===9&&t>=W(9,'自己')-.08?'focus':islandState(n,t,H);K.fence.pose(f.el,{x:0,y:0,state:st==='focus'?'focus':st==='gray'?'gray':'normal'});f.wrap.style.transformOrigin='50% 100%';f.wrap.style.transform='scaleY(.68)';f.el.style.filter=st==='focus'?'drop-shadow(0 0 12px #f2b632)':'';if(st==='focus')f.el.querySelectorAll('[stroke]').forEach(n=>K._.attr(n,'stroke',C.yellow));cull(f.o);});}
function renderLocals(t,n){locals.forEach(l=>{const show=n===8||n===9;if(!show){l.m.wrap.style.display='none';return;}
 const ph=(t-S(8).start)*2.5+l.seed*1.3,range=n===9&&l.v!==H?0:1;if(!range){l.m.wrap.style.display='none';return;}
 const dir=Math.sign(Math.cos(ph))*(l.k?-1:1),x=l.v.x+(l.k?-1:1)*(45+115*Math.sin(ph)),y=l.v.y-8+l.k*14;
 poseMouse(l.m,K.compose(idlePose(t,l.seed+12),runPose((ph%1+1)%1,dir),{scale:.42}),x,y,true);});}
function renderLabels(t,n){placeLabel(homeLabel,H.x-210,H.y-225,[5,6,9,22].includes(n));placeLabel(schoolLabel,SC.x+100,SC.y-240,([8,10,22].includes(n)||(n===7&&t>=W(7,'学校')-.05)));
 placeLabel(companyLabel,CO.x+90,CO.y-240,([8,10,22].includes(n)||(n===7&&t>=W(7,'公司')-.05)));placeLabel(siteLabel,SITE.x+30,SITE.y-365,n===23);}
function render(t){t=clamp(Number(t)||0,0,TOTAL);const q=sceneAt(t),n=q.n;cam=camAt(t);renderBackground(t);
 world.style.transform=`translate(${(SCX-cam.x*cam.s).toFixed(2)}px,${(SCY-cam.y*cam.s).toFixed(2)}px) scale(${cam.s.toFixed(4)})`;
 const dark=n<=2?.48:n===3?.48*(1-eio((t-S(3).start)/(S(3).end-S(3).start))):0;$('dark').style.opacity=dark;$('dark').hidden=dark<.01;
 net.hidden=!drawNet(t,n);$('dim').style.opacity=n===16?.38:n===17?.2*(1-q.u):0;
 renderBridges(t,n);renderIslands(t,n);renderCastles(t,n);renderGates(t,n);renderLocals(t,n);
 const bp=hookBit(t,n)||bodyBit(t,n)||routingBit(t,n);poseMouse(bit,bp?K.compose(bp.p,{scale:bp.scale}):{scale:0},bp?bp.x:0,bp?bp.y:0,!!bp);
 renderLabels(t,n);renderQuestion(t,n);renderNextArrow(t,n);renderRouteCard(t,n);
 fadeHud($('routerLabel'),n===11?win(t,W(11,'路由器')-.08,S(11).end-.04,.16):0);
 fadeHud($('internetCard'),n===15?win(t,W(15,'互联网')-.08,S(15).end-.04,.2):0);fadeHud($('recapCard'),n===22?win(t,W(22,'大网')-.05,S(22).end-.03,.2):0);
 const sub=$('sub'),txt=subAt(t);sub.textContent=txt;sub.hidden=!txt;$('bar').style.width=(1080*t/TOTAL)+'px';
 const wipe=$('wipe'),hard=[1,3,4,16,17,18].includes(n),wu=hard?1:c01((t-q.s.start)/Math.min(.2,(q.s.end-q.s.start)*.15));
 wipe.style.opacity=wu>0&&wu<1?.55*Math.sin(Math.PI*wu):0;wipe.style.transform='translate('+lerp(0,2800,eio(wu))+'px,0) rotate(12deg)';}
function fadeHud(el,a){el.hidden=a<.01;el.style.opacity=a;}
window.__state=t=>{const q=sceneAt(clamp(Number(t)||0,0,TOTAL));return{order:[],shot:q.n,islandCount:q.n>=14?ALL.length:3};};
window.__sfx=()=>({click:[W(3,'拼'),W(11,'门'),W(13,'过门'),W(18,'查'),W(19,'下一扇门')],ding:[W(15,'互联网'),W(22,'大网')]});
let stopped=false;window.seek=function(t){stopped=true;render(t);};render(0);
const auto0=performance.now();(function loop(){if(stopped)return;render((performance.now()-auto0)/1000%TOTAL);requestAnimationFrame(loop);})();
})();
