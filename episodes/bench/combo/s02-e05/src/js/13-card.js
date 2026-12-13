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
