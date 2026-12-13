(function(){
/* scene F (shots 14-15 and 17): top-down map. The team leaves the home castle, splits at the fork into three groups
   heading for three different gates; the middle gate flashes yellow and its guard points left, the mice behind it turn
   left; later they pass the gates, cross a bridge, round a bend — one stops to catch its breath */
const {S,T,K,div,scene,eio,eo,eback,bump,c01,lerp,XF,FURS,BIT_FUR,SFX}=E2;
const HOME=[540,1300], SITE=[540,560];
const GATES=[[220,880],[540,860],[840,880]], GS=.9;
const RD=GATES.map((g,i)=>[{from:HOME,to:g,bend:i===1?0:(i===0?60:-60)},{from:g,to:SITE,bend:i===1?0:(i===0?60:-60)}]);
const SIDE={from:GATES[1],to:null,bend:-40};
SIDE.to=(()=>{const q=K.road.at(RD[0][1],.45);return [q.x,q.y];})();
const SIDE_L=1.0;
// five mice: two on the middle road (they will be sent left), one on the left, two on the right
const MICE=[{road:0,lane:0,fur:FURS[1]},{road:1,lane:0,fur:FURS[2]},{road:1,lane:1,fur:BIT_FUR},{road:2,lane:0,fur:FURS[4]},{road:2,lane:1,fur:FURS[5]}];
const SPD=[1.0,.9,1.05,.95,1.1], V1=.256, V2=.85;
function pathPt(road,k){const seg=RD[road][k<1?0:1], u=k<1?k:k-1;return K.road.at(seg,c01(u));}
const dep=k=>T.go14+.05+MICE[k].lane*.18+MICE[k].road*.05;
const sAt16=k=>(S(16).start-dep(k))*V1*SPD[k];
scene('sF',[[S(14).start,S(16).start+XF,XF],[S(17).start,S(18).start+XF,XF]],el=>{
 div('mapg','',el);
 const patches=[[200,420,180],[930,600,150],[220,1520,200],[900,1380,170],[540,1660,230]].map(([x,y,r])=>div('patch','left:'+(x-r)+'px;top:'+(y-r)+'px;width:'+2*r+'px;height:'+2*r+'px',el));

 // trees and bushes below the subtitle so the bottom of the map is not bare
 [[150,1560,120],[310,1720,90],[820,1660,110],[950,1520,90],[540,1790,130],[100,1840,80],[1000,1820,70]].forEach(([x,y,r])=>div('tree','left:'+(x-r)+'px;top:'+(y-r)+'px;width:'+2*r+'px;height:'+2*r+'px',el));
 const roads=RD.flat().concat([SIDE]).map((r,i)=>{const h=div('wo','',el);h.innerHTML=K.road.svg('rF'+i,{width:46});return h.firstChild;});
 const br=div('bridge','',el);                       // bridge on the middle road, above the gate
 const bp=K.road.at(RD[1][1],.5);br.style.transform='translate('+bp.x.toFixed(1)+'px,'+bp.y.toFixed(1)+'px) rotate(90deg)';
 const vh=div('wo','left:'+HOME[0]+'px;top:'+(HOME[1]+70)+'px',el);vh.innerHTML=K.castle.svg('hF',{kind:'home',scale:1.05});const home=vh.firstChild;
 const sh=div('wo','left:'+SITE[0]+'px;top:'+(SITE[1]+30)+'px',el);sh.innerHTML=K.castle.svg('sF',{kind:'site',scale:.8});const site=sh.firstChild;
 const gates=GATES.map((g,i)=>{const h=div('wo','left:'+g[0]+'px;top:'+(g[1]+40)+'px',el);h.innerHTML=K.gate.svg('gF'+i,{scale:GS,sign:false,guard:i===1});return h.firstChild;});
 const arrow=div('arrow','',el,'<svg width="150" height="70" viewBox="0 0 150 70" style="position:absolute;left:-150px;top:-35px"><path d="M140 35 H40" stroke="#f2b632" stroke-width="16" stroke-linecap="round"/><path d="M52 8 L14 35 L52 62 Z" fill="#f2b632" stroke="#3b2a5e" stroke-width="5" stroke-linejoin="round"/></svg>');
 const dots=MICE.map(m=>{const d=div('mm','',el);d.innerHTML='<svg width="64" height="64" viewBox="-32 -32 64 64" style="position:absolute;left:-32px;top:-32px;overflow:visible;transform:scale(1.35)"><path d="M-10 18 Q-18 34 -8 40" stroke="#e69aae" stroke-width="5" fill="none" stroke-linecap="round"/><ellipse rx="17" ry="22" fill="'+m.fur+'" stroke="#3b2a5e" stroke-width="4"/><circle cx="-13" cy="-16" r="9" fill="'+m.fur+'" stroke="#3b2a5e" stroke-width="3.5"/><circle cx="13" cy="-16" r="9" fill="'+m.fur+'" stroke="#3b2a5e" stroke-width="3.5"/><rect x="-11" y="-2" width="22" height="15" rx="3" fill="#fffaf0" stroke="#3b2a5e" stroke-width="3"/><circle cy="-24" r="3.5" fill="#e5708f"/></svg>';return d;});
 SFX.click.push(T.point15);
 return (t)=>{
  const u0=S(14).start;
  RD.flat().forEach((r,i)=>K.road.pose(roads[i],Object.assign({progress:eio((t-u0-.1-(i%2)*.25-Math.floor(i/2)*.08)/.7),dash:t,state:''},r)));
  K.road.pose(roads[6],Object.assign({progress:eio((t-T.point15)/.45),dash:t,state:t<S(17).start?'focus':''},SIDE));
  K.castle.pose(home,{flagWave:t});K.castle.pose(site,{flagWave:t});
  {const fo=c01((t-u0-XF)/.2).toFixed(3);site.querySelector('[data-part="flagText"]').style.opacity=fo;home.querySelector('[data-part="plateText"]').style.opacity=fo;}
  gates.forEach((g,i)=>{const focus=i===1&&t>=T.gate15-.05&&t<S(16).start;
   K.gate.pose(g,K.compose({state:focus?'focus':'',swing:i===1?-eio((t-T.point15)/.35)*.8:0},E2.idleK(t,20+i),focus?{headTilt:-8,bob:.6*bump(c01((t-T.point15)/.4))}:null));
   if(i===1)E2.guardPoint(g,-1,E2.win(t,T.point15-.15,S(16).start+.4,.3));});
  const aw=E2.win(t,T.point15-.05,S(16).start+.2,.2);arrow.style.display=aw>.01?'':'none';
  arrow.style.opacity=aw.toFixed(3);arrow.style.transform='translate('+(GATES[1][0]-90-14*Math.sin(t*8)).toFixed(1)+'px,'+(GATES[1][1]-150).toFixed(1)+'px) scale('+(.7+.3*eback(aw)).toFixed(3)+')';
  dots.forEach((d,k)=>{const m=MICE[k];
   // progress along the path: steady until the split-pane shot, then a faster leg through the gates
   let s=t<S(17).start?(t-dep(k))*V1*SPD[k]:sAt16(k)+(t-S(17).start)*V2*SPD[k];
   if(k===3)s-=.3*eio((t-S(17).start-.25)/.4);              // one mouse stops at the bend to catch its breath
   if(s<=0){d.style.display='none';return;}
   const redirect=m.road===1;                              // the two on the middle road are sent left at the gate
   const lim=redirect?1+SIDE_L+.55:2;s=Math.min(s,lim);
   let p;
   if(redirect&&s>1){const u=(s-1)/SIDE_L;p=u<1?K.road.at(SIDE,u):pathPt(0,1.45+(s-1-SIDE_L));}
   else p=pathPt(m.road,s);
   const arrive=s>=lim;d.style.display=arrive?'none':'';
   if(!arrive){const hop=1+.08*Math.abs(Math.sin(s*40));d.style.transform='translate('+p.x.toFixed(1)+'px,'+p.y.toFixed(1)+'px) rotate('+(p.angle+90).toFixed(1)+'deg) scale('+(.95*hop).toFixed(3)+')';}
  });
  patches.forEach((d,i)=>d.style.opacity=(.45+.12*Math.sin(t*.9+i)).toFixed(3));
 };
});
})();
