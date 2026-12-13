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
