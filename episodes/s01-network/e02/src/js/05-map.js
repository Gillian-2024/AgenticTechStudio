(function(){
/* scene D (shots 9-11, 14 overview reuse): top-down map. Home village at the bottom, three roads up through three gates
   to the big castle at the top. Dots = mice seen from above; the gate on the left road flashes and its guard points left. */
const {S,T,K,div,scene,eio,eo,eback,bump,c01,lerp,XF,FURS,BIT_FUR,SFX}=E2;
const HOME=[540,1300], SITE=[540,560];
const GATES=[[230,880],[540,860],[850,880]];
// each road: home -> gate -> site, as two kit road segments
const RD=GATES.map((g,i)=>[{from:HOME,to:g,bend:i===1?0:(i===0?60:-60)},{from:g,to:SITE,bend:i===1?0:(i===0?60:-60)}]);
// side road: middle gate -> halfway up the left road (the turn the guard points to)
const SIDE={from:GATES[1],to:null,bend:-40};
// mice: 9 dots, 3 per road; speeds differ; one (road 2, #2) pauses at the corner in shot 11
const MICE=[...Array(9)].map((_,k)=>({road:k%3,lane:Math.floor(k/3),fur:k===4?BIT_FUR:FURS[k%FURS.length]}));
// road choice is made at the first gate fork: for shot 10 the left gate redirects 3 mice
SIDE.to=(()=>{const q=K.road.at(RD[0][1],.45);return [q.x,q.y];})();
function pathPt(road,k){ // k in 0..2 along home->gate(1)->site(2)
 const seg=RD[road][k<1?0:1], u=k<1?k:k-1;return K.road.at(seg,c01(u));}
scene('sD',[[S(9).start,S(12).start+XF,XF]],el=>{
 div('mapg','',el);
 const patches=[[120,420,180],[930,600,150],[160,1520,200],[900,1380,170],[540,1700,240]].map(([x,y,r])=>div('patch','left:'+(x-r)+'px;top:'+(y-r)+'px;width:'+2*r+'px;height:'+2*r+'px',el));
 const roads=RD.flat().concat([SIDE]).map((r,i)=>{const h=div('wo','',el);h.innerHTML=K.road.svg('rD'+i,{width:46});return h.firstChild;});
 const vh=div('wo','left:'+HOME[0]+'px;top:'+(HOME[1]+70)+'px',el);vh.innerHTML=K.castle.svg('hD',{kind:'home',scale:1.05});const home=vh.firstChild;
 const sh=div('wo','left:'+SITE[0]+'px;top:'+(SITE[1]+30)+'px',el);sh.innerHTML=K.castle.svg('sD',{kind:'site',scale:.8});const site=sh.firstChild;
 const gates=GATES.map((g,i)=>{const h=div('wo','left:'+g[0]+'px;top:'+(g[1]+40)+'px',el);h.innerHTML=K.gate.svg('gD'+i,{scale:.56,sign:false});return h.firstChild;});
 // pointing arrow next to the middle gate's guard (no hands drawn)
 const arrow=div('arrow','',el,'<svg width="150" height="70" viewBox="0 0 150 70" style="position:absolute;left:-150px;top:-35px"><path d="M140 35 H40" stroke="#f2b632" stroke-width="16" stroke-linecap="round"/><path d="M52 8 L14 35 L52 62 Z" fill="#f2b632" stroke="#3b2a5e" stroke-width="5" stroke-linejoin="round"/></svg>');
 const dots=MICE.map(m=>{const d=div('mm','',el);d.innerHTML='<svg width="64" height="64" viewBox="-32 -32 64 64" style="position:absolute;left:-32px;top:-32px;overflow:visible;transform:scale(1.25)"><path d="M-10 18 Q-18 34 -8 40" stroke="#e69aae" stroke-width="5" fill="none" stroke-linecap="round"/><ellipse rx="17" ry="22" fill="'+m.fur+'" stroke="#3b2a5e" stroke-width="4"/><circle cx="-13" cy="-16" r="9" fill="'+m.fur+'" stroke="#3b2a5e" stroke-width="3.5"/><circle cx="13" cy="-16" r="9" fill="'+m.fur+'" stroke="#3b2a5e" stroke-width="3.5"/><rect x="-11" y="-2" width="22" height="15" rx="3" fill="#fffaf0" stroke="#3b2a5e" stroke-width="3"/><circle cy="-24" r="3.5" fill="#e5708f"/></svg>';return d;});
 SFX.click.push(T.point10);
 // timing per mouse: depart on 「出发」 staggered, split at gates on 「各走各的」
 const dep=k=>T.go9+.05+MICE[k].lane*.18+MICE[k].road*.05+(MICE[k].road===1&&MICE[k].lane>0?T.point10-T.go9-2.2+MICE[k].lane*.25:0);
 const spd=k=>[.4,.36,.34][MICE[k].road]*(1-.1*MICE[k].lane);   // path units / s
 // left-gate redirect: the 3 mice on road 1 that reach the fork after 「指」 go left instead
 const redirect=k=>MICE[k].road===1&&MICE[k].lane>0;
 const SIDE_L=1.0;  // side road length in path units
 return (t)=>{
  RD.flat().forEach((r,i)=>K.road.pose(roads[i],Object.assign({progress:eio((t-S(9).start-.1-(i%2)*.25-Math.floor(i/2)*.08)/.7),dash:t,state:''},r)));
  K.road.pose(roads[6],Object.assign({progress:eio((t-T.point10)/.45),dash:t,state:t<S(11).end?'focus':''},SIDE));
  K.castle.pose(home,{flagWave:t});K.castle.pose(site,{flagWave:t});
  {const fo=c01((t-S(9).start-XF)/.2).toFixed(3);site.querySelector('[data-part="flagText"]').style.opacity=fo;home.querySelector('[data-part="plateText"]').style.opacity=fo;}   // no text under the cross-fade
  gates.forEach((g,i)=>{const focus=i===1&&t>=T.gate10-.05&&t<S(11).start+.3;
   K.gate.pose(g,K.compose({state:focus?'focus':'',swing:i===1?-eio((t-T.point10)/.35)*.8:0},E2.idleK(t,20+i),focus?{headTilt:-8,bob:.6*bump(c01((t-T.point10)/.4))}:null));
   if(i===1)E2.guardPoint(g,-1,E2.win(t,T.point10-.15,S(11).start+.4,.3));});
  const aw=E2.win(t,T.point10-.05,S(11).start+.55,.2);arrow.style.display=aw>.01?'':'none';
  arrow.style.opacity=aw.toFixed(3);arrow.style.transform='translate('+(GATES[1][0]-60-14*Math.sin(t*8)).toFixed(1)+'px,'+(GATES[1][1]-150).toFixed(1)+'px) scale('+(.7+.3*eback(aw)).toFixed(3)+')';
  dots.forEach((d,k)=>{const m=MICE[k];let s=(t-dep(k))*spd(k);
   if(k===7)s-=.35*eio((t-S(11).start-.3)/.4);   // one mouse pauses at the corner
   if(s<=0){d.style.display='none';return;}
   const lim=redirect(k)?1+SIDE_L+.55:2;s=Math.min(s,lim);let road=m.road;
   let p;
   if(redirect(k)&&s>1){const u=(s-1)/SIDE_L;p=u<1?K.road.at(SIDE,u):pathPt(0,1.45+(s-1-SIDE_L));}
   else p=pathPt(road,s);
   const off=(m.lane-1)*0, arrive=s>=lim;
   d.style.display=arrive?'none':'';
   if(!arrive){const hop=1+.08*Math.abs(Math.sin(s*40));d.style.transform='translate('+(p.x+off).toFixed(1)+'px,'+p.y.toFixed(1)+'px) rotate('+(p.angle+90).toFixed(1)+'deg) scale('+(.95*hop).toFixed(3)+')';}
  });
  patches.forEach((d,i)=>d.style.opacity=(.45+.12*Math.sin(t*.9+i)).toFixed(3));
 };
});
})();
