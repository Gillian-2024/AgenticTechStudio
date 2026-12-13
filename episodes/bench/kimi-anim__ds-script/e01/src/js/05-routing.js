/* Shots 16–23: no master island, local route table, next-hop relay, recap. */
Object.assign(SCENES,{
 16:{cam:{s:.46,x:820,y:1080},camTo:{s:.58,x:680,y:1060}},
 17:{cam:{s:.64,x:600,y:1100},camTo:{s:.7,x:650,y:1080}},
 18:{cam:{s:1.05,x:590,y:970},camTo:{s:1.14,x:600,y:960}},
 19:{cam:{s:.7,x:820,y:1060},camTo:{s:.77,x:850,y:1040}},
 20:{cam:{s:.86,x:590,y:1050},camTo:{s:.9,x:t=>route20Pos(t).x+60,y:1050}},
 21:{cam:{s:.42,x:880,y:1080},camTo:{s:.38,x:900,y:1100}},
 22:{cam:{s:.62,x:540,y:1100},camTo:{s:.67,x:540,y:1080}},
 23:{cam:{s:.88,x:1960,y:850},camTo:{s:.94,x:1960,y:850}}
});
const question=$('question');question.innerHTML='<svg width="1080" height="1920" viewBox="0 0 1080 1920"><g id="qIsland"><ellipse cx="540" cy="1080" rx="260" ry="80" fill="#9a94a6" stroke="#3b2a5e" stroke-width="7"/><path d="M280 1060 Q350 1210 540 1220 Q730 1210 800 1060" fill="#9a94a6" stroke="#3b2a5e" stroke-width="7"/><text id="qmark" x="540" y="1050" text-anchor="middle">?</text></g></svg><div id="xx"><i></i><i></i></div>';
const crumbs=[];for(let i=0;i<28;i++){const d=document.createElement('div');d.className='crumb';question.appendChild(d);crumbs.push({d,a:hash(i+4)*Math.PI*2,r:120+hash(i+8)*300,s:10+hash(i+12)*15});}
function renderQuestion(t,n){const on=n===16||n===17;question.hidden=!on;if(!on)return;const born=n===16?W(16,'总岛主')-.18:S(16).end;
 let sc=pop(t,born,.45),op=1;if(n===17){const gone=c01((t-S(17).start-.55)/.5);op=1-gone;sc*=1+.08*bump(c01((t-S(17).start)/.6));}
 const qi=$('qIsland');qi.style.transformOrigin='540px 1100px';qi.style.transform='scale('+Math.max(0,sc).toFixed(3)+')';qi.style.opacity=op;
 const hit=n===17?c01((t-S(17).start-.22)/.2):0,xx=$('xx');xx.hidden=hit<=0||op<.05;xx.style.opacity=Math.min(1,op);xx.style.transform='translate(540px,930px) scale('+K.popIn(hit,.25).scale+')';
 const cu=n===17?c01((t-S(17).start-.55)/.7):0;crumbs.forEach(o=>{o.d.hidden=cu<=0||cu>=1;if(o.d.hidden)return;const r=o.r*eo(cu);
  o.d.style.width=o.d.style.height=o.s+'px';o.d.style.transform='translate('+(540+Math.cos(o.a)*r-o.s/2)+'px,'+(1030+Math.sin(o.a)*r*.55+150*cu*cu)+'px)';o.d.style.opacity=1-cu;});}
const arrowD=mk('<svg id="nextArrow" width="1" height="1" style="overflow:visible"><g data-part="nextArrow"><path d="M0 0 H190" fill="none" stroke="#f2b632" stroke-width="18" stroke-linecap="round"/><path d="M180-28 L230 0 L180 28Z" fill="#f2b632" stroke="#3b2a5e" stroke-width="5"/></g></svg>','wo');arrowD.style.zIndex='1800';
function renderNextArrow(t,n){const on=n===19&&t>=W(19,'交给')-.1;arrowD.style.display=on?'':'none';if(!on)return;const u=eio((t-W(19,'下一扇门')+.25)/.55),ang=lerp(-72,0,u);
 K._.attr(K._.q(arrowD.firstChild,'nextArrow'),'transform','translate('+G1.x+' '+(G1.y-190)+') rotate('+ang+')');}
function renderRouteCard(t,n){const el=$('routeCard');if(n!==18){el.hidden=true;return;}const turn=eio((t-W(18,'查'))/.42);el.hidden=turn<.015;el.style.opacity=turn;
 el.style.transform='scaleX('+Math.max(.03,turn).toFixed(3)+') translateY('+(1-eo(turn))*35+'px)';el.querySelectorAll('.routeRow').forEach((r,i)=>r.classList.toggle('hi',t>=W(18,i===0?'自己的路':i===1?'标牌':'标牌')&&i===(t>=W(18,'标牌')?1:0)));}
function route20Pos(t){return travel([[S(20).start+.1,G1.x-165,G1.y+20],[W(20,'扇',0)+.12,G1.x+75,G1.y+10],
 [W(20,'再')+.06,SC.x-35,SC.y+20],[W(20,'扇',1)+.12,G2.x+70,G2.y+10],[W(20,'传')+.15,G2.x+185,G2.y]],t);}
function routingBit(t,n){if(n===17){const a=S(17).start+.35,b=S(17).end-.06,u=c01((t-a)/(b-a)),p=travel([[a,H.x+100,H.y],[a+(b-a)*.5,G1.x,G1.y+15],[b,SC.x-150,SC.y]],t);
  return{x:p.x,y:p.y,scale:.58,p:K.compose(idlePose(t,20),runPose(u,p.dir))};}
 if(n===19){const a=W(19,'信使')-.12,b=W(19,'交给')+.18,u=c01((t-a)/(b-a)),p=travel([[a,G1.x-185,G1.y+25],[b,G1.x+70,G1.y+8]],t);
  return{x:p.x,y:p.y,scale:.6,p:K.compose(idlePose(t,21),runPose(u,1))};}
 if(n===20){const p=route20Pos(t),u=c01((t-S(20).start-.1)/(W(20,'传')+.15-S(20).start-.1));return{x:p.x,y:p.y,scale:.56,p:K.compose(idlePose(t,22),runPose(u,p.dir))};}
 if(n===22)return{x:H.x-225,y:H.y+5,scale:.48,p:K.compose(idlePose(t,23),{headTurn:1,eyes:t>=W(22,'大网')?'happy':'open'})};
 if(n===23)return{x:G3.x-90,y:G3.y+135,scale:.74,p:K.compose(idlePose(t,24),{headTurn:1,chestPuff:.55,eyes:t>=W(23,'到底')?'wide':'open',mouth:t>=W(23,'到底')?'o':'smile',headTilt:t>=W(23,'过去')?-8:4})};
 return null;}
