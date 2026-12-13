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
