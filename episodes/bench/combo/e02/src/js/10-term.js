(function(){
/* scene J (shot 22): the term card 分组交换 + a mini replay (tape cut → mice scatter → tape rejoined).
   scene K (shot 23): one gate on the map, the left road turns red and breaks, the guard swings from left to right,
   the mice behind it take the road that is still open */
const {S,T,K,div,scene,eio,eo,eback,bump,c01,lerp,win,XF,FURS,BIT_FUR,HUD,$,SFX}=E2;
scene('sJ',[[S(22).start,S(23).start+XF,XF]],el=>{
 div('','position:absolute;left:0;top:0;width:1080px;height:1920px;background:#f8ecd6',el);
 const blobs=[[330,420,300,'#ffe1bd'],[770,1100,280,'#fbd6c6'],[300,1600,260,'#f6dcc0']].map(([x,y,r,c])=>div('','position:absolute;left:'+(x-r)+'px;top:'+(y-r)+'px;width:'+2*r+'px;height:'+2*r+'px;border-radius:50%;background:radial-gradient(circle,'+c+' 0%,'+c+' 45%,rgba(248,236,214,0) 70%)',el));
 div('','position:absolute;left:-460px;top:1300px;width:2000px;height:700px;background:#ecc58f repeating-linear-gradient(180deg,transparent 0 90px,#e0b57c 90px 96px);border-top:10px solid #d9a86c',el);
 E2.groundProps(el,['env','box'],5);
 return t=>{blobs.forEach((b,i)=>b.style.transform='scale('+(1+.05*Math.sin(t*.9+i)).toFixed(3)+')');};
});
// replay panel: three mini panels inside #replay
const rp=$('replay'), minis=[0,1,2].map(i=>div('mini','left:'+(i*250)+'px',rp));
[1,2].forEach(i=>div('arr','left:'+(i*250-11)+'px',rp));
const segs=[0,1,2].map(i=>[...Array(4)].map(k=>div('segm','width:46px',minis[i])));
// middle panel: four mice, each carrying one envelope, scatter on separate paths
const miceR=[...Array(4)].map((_,k)=>E2.mkBit(minis[1],{scale:.5,body:FURS[k+1]}));
HUD.push(t=>{
 const cw=win(t,T.card22-.3,S(23).start+.15,.3),card=$('card');
 card.hidden=cw<=.01;card.style.opacity=cw.toFixed(3);card.style.transform='translateY('+(30*(1-eo(cw))).toFixed(1)+'px) scale('+(.92+.08*eback(cw)).toFixed(3)+')';
 const rw=win(t,T.rp22a-.1,S(23).start+.15,.3);rp.hidden=rw<=.01;rp.style.opacity=rw.toFixed(3);
 if(rw<=.01)return;
 const k1=eio((t-T.rp22a)/.5), k2=eio((t-T.rp22b)/.6), k3=eio((t-T.rp22c)/.6);
 segs[0].forEach((s,k)=>{s.style.left=(25+k*(46+12*k1)-18*k1)+'px';s.style.top='137px';s.style.borderColor=k1>.5?'#f2b632':'#3d7bd9';s.style.background=k1>.5?'#fff1c7':'#dbe8fb';});
 segs[1].forEach((s,k)=>{const a=[-60,-20,25,65][k];s.style.left=(102+(k-1.5)*30*(1-k2)+70*Math.cos(a*Math.PI/180)*k2-23)+'px';s.style.top=(137+90*Math.sin(a*Math.PI/180)*k2)+'px';s.style.opacity=(.0).toFixed(3);});
 miceR.forEach((m,k)=>{const dx=[-80,80,-80,80][k],dy=[-75,-75,40,40][k];let p=K.compose({x:125+dx*k2,tag:' ',letter:'none',envShow:1},E2.runCycle(k2*14+k,k2<1?1:0));p.opacity=k2>.02?1:0;p.tailPhase=-45;E2.poseBit(m,p,250+dy*k2);});
 segs[2].forEach((s,k)=>{s.style.left=(31+k*46)+'px';s.style.top=(137+(k%2?-60:60)*(1-k3))+'px';s.style.opacity=(.3+.7*k3).toFixed(3);s.style.borderRadius=k3>.95?'0':'6px';s.style.borderColor=k3>.95?'#3f9a5f':'#3d7bd9';s.style.background=k3>.95?'#d7f0d9':'#dbe8fb';});
});
/* scene K */
const G=[540,960], A=[540,1400], SITE=[540,470];
scene('sK',[[S(23).start,S(24).start+XF,XF]],el=>{
 div('mapg','',el);
 const patches=[[200,620,170],[890,900,150],[215,1500,190],[900,1480,170]].map(([x,y,r])=>div('patch','left:'+(x-r)+'px;top:'+(y-r)+'px;width:'+2*r+'px;height:'+2*r+'px',el));

 // trees and bushes below the subtitle so the bottom of the map is not bare
 [[150,1560,120],[310,1720,90],[820,1660,110],[950,1520,90],[540,1790,130],[100,1840,80],[1000,1820,70]].forEach(([x,y,r])=>div('tree','left:'+(x-r)+'px;top:'+(y-r)+'px;width:'+2*r+'px;height:'+2*r+'px',el));
 const roads=[{from:A,to:G,bend:0},{from:G,to:[300,700],bend:60},{from:[300,700],to:SITE,bend:20},{from:G,to:[780,700],bend:-60},{from:[780,700],to:SITE,bend:-20}].map((r,i)=>{const h=div('wo','',el);h.innerHTML=K.road.svg('rK'+i,{width:50});return {el:h.firstChild,r};});
 const brk=div('brk','',el,'<i></i><i></i>');
 const gh=div('wo','left:'+G[0]+'px;top:'+(G[1]+60)+'px',el);gh.innerHTML=K.gate.svg('gK',{scale:.9,sign:false});const gate=gh.firstChild;
 const ch=div('wo','left:'+SITE[0]+'px;top:'+(SITE[1]+40)+'px',el);ch.innerHTML=K.castle.svg('cK',{kind:'site',scale:.75});const site=ch.firstChild;
 const arrows=[-1,1].map(d=>div('arrow','',el,'<svg width="150" height="70" viewBox="0 0 150 70" style="position:absolute;left:'+(d<0?-150:0)+'px;top:-35px;transform:scaleX('+(d<0?1:-1)+')"><path d="M140 35 H40" stroke="#f2b632" stroke-width="16" stroke-linecap="round"/><path d="M52 8 L14 35 L52 62 Z" fill="#f2b632" stroke="#3b2a5e" stroke-width="5" stroke-linejoin="round"/></svg>'));
 const dots=[...Array(5)].map((_,k)=>{const d=div('mm','',el);d.innerHTML='<svg width="64" height="64" viewBox="-32 -32 64 64" style="position:absolute;left:-32px;top:-32px;overflow:visible;transform:scale(1.3)"><ellipse rx="17" ry="22" fill="'+FURS[k+1]+'" stroke="#3b2a5e" stroke-width="4"/><circle cx="-13" cy="-16" r="9" fill="'+FURS[k+1]+'" stroke="#3b2a5e" stroke-width="3.5"/><circle cx="13" cy="-16" r="9" fill="'+FURS[k+1]+'" stroke="#3b2a5e" stroke-width="3.5"/><rect x="-11" y="-2" width="22" height="15" rx="3" fill="#fffaf0" stroke="#3b2a5e" stroke-width="3"/></svg>';return d;});
 SFX.click.push(T.brk23,T.swing23+.2);
 return t=>{
  const u0=S(23).start, bad=t>=T.brk23;
  roads.forEach((o,i)=>{const left=i===1||i===2;
   K.road.pose(o.el,Object.assign({progress:1,dash:t,state:left&&bad?'bad':(!left&&i>2&&t>=T.swing23?'focus':''),opacity:left&&bad?1-.5*eio((t-T.brk23-.3)/.4):1},o.r));});
  const bp=K.road.at(roads[1].r,.55),bk=eback((t-T.brk23)/.35);brk.style.display=bad?'':'none';brk.style.transform='translate('+bp.x.toFixed(1)+'px,'+bp.y.toFixed(1)+'px) scale('+(1.4*bk).toFixed(3)+')';
  const sw=-.8+1.6*eio((t-T.swing23)/.45);
  K.gate.pose(gate,K.compose({state:t>=T.brk23&&t<S(24).start?'focus':'',swing:sw},E2.idleK(t,31),{bob:.6*bump(c01((t-T.swing23)/.45))}));
  // guard: arm points left, drops on the break, flips and points right on 「改」
  const sw2=c01((t-T.swing23+.1)/.35);E2.guardPoint(gate,sw2<.5?-1:1,sw2<.5?(1-eio(c01((t-T.brk23-.2)/.3))*.6)*(1-2*sw2)+0:(2*sw2-1));
  const wl=1-eio((t-T.swing23)/.25), wr=eio((t-T.swing23-.15)/.3);
  arrows.forEach((a,i)=>{const w=i?wr:wl*(t>=u0?1:0);a.style.display=w>.01?'':'none';a.style.opacity=w.toFixed(3);a.style.transform='translate('+(G[0]+(i?150:-150)+(i?1:-1)*10*Math.sin(t*8)).toFixed(1)+'px,'+(G[1]-150)+'px)';});
  K.castle.pose(site,{flagWave:t,state:''});
  dots.forEach((d,k)=>{const st=k<2?u0+.05+k*.32:T.swing23+.25+(k-2)*.38-1/.55;const s=(t-st)*.55;if(s<=0){d.style.display='none';return;}
   // the two ahead reach the gate before the break and go left; the ones behind take the right road after the swing
   const early=k<2;let p;
   if(s<1)p=K.road.at(roads[0].r,s);
   else{const s2=s-1;
    if(early){p=K.road.at(roads[1].r,Math.min(s2,.48));}
    else{p=K.road.at(roads[3].r,c01(s2));if(s2>=1){d.style.display='none';return;}}}
   const stop=early&&s-1>.48;d.style.display='';
   d.style.transform='translate('+p.x.toFixed(1)+'px,'+p.y.toFixed(1)+'px) rotate('+(p.angle+90).toFixed(1)+'deg) scale('+(stop?1:1+.08*Math.abs(Math.sin(s*40))).toFixed(3)+')';});
  patches.forEach((d,i)=>d.style.opacity=(.45+.12*Math.sin(t*.9+i)).toFixed(3));
 };
});
})();
