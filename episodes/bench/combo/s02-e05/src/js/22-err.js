(function(){
/* scene sErr (shot 22): Bit turns over the next card on the bench — and one line on it has been crossed out
   in red. Bit stops dead; the picture cuts to black on the last word. */
const {S,T,TOTAL,scene,div,grp,room,wallDecor,bench,icard,paw,put,putX,c01,lerp,eio,eo,ei,eback,bump,win,clamp,
       INK,PURPLE,BLUE,BLUE_SOFT,PAPER,RED,SFX,PROP_SVG}=E5;
const FY=1390,CCX=475,CCY=950,CW=700,CH=380,ROT=-4;
const GRIP={x:330,y:20};
scene('sErr',[[S(22).start,TOTAL+.05,0]],el=>{
 const cam=div('cam','',el);cam.style.transformOrigin='0 0';
 const rm=room(el,{fy:FY,cam});
 wallDecor(cam);
 bench(cam,{x:-300,top:620,w:1680,depth:670,floor:FY});
 for(let i=0;i<5;i++)div('','position:absolute;left:'+(120+i*170)+'px;top:'+(700+i*96)+'px;width:'+(400-i*60)+'px;height:8px;border-radius:4px;background:rgba(122,84,46,.22)',cam);
 div('prop','left:230px;top:640px',cam,PROP_SVG.bread);
 div('prop','left:540px;top:640px',cam,PROP_SVG.plate);
 const wrap=grp(cam);
 // the back of the card: plain paper with a purple band
 const back=div('icard','width:'+CW+'px;height:'+CH+'px;margin:'+(-CH/2)+'px 0 0 '+(-CW/2)+'px',wrap);
 div('','position:absolute;left:0;top:40%;width:100%;height:20%;background:'+PURPLE+';opacity:.25',back);
 // the face: two lines of steps, the second one crossed out in red
 const face=div('icard','width:'+CW+'px;height:'+CH+'px;margin:'+(-CH/2)+'px 0 0 '+(-CW/2)+'px',wrap);
 div('','position:absolute;left:0;top:16%;width:100%;text-align:center;font-size:62px;line-height:1;color:'+PURPLE+';font-weight:900',face,'放生菜');
 const l2=div('','position:absolute;left:0;top:60%;width:100%;text-align:center;font-size:62px;line-height:1;color:'+PURPLE+';font-weight:900',face,'放番茄');
 const scr=[div('','position:absolute;left:150px;top:70%;height:16px;border-radius:8px;background:'+RED+';transform-origin:0 50%',face),
            div('','position:absolute;left:170px;top:76%;height:14px;border-radius:7px;background:'+RED+';transform-origin:0 50%',face)];
 const p=paw(el);
 const blk=div('','position:absolute;left:0;top:0;width:1080px;height:1920px;background:#2a2238;opacity:0;pointer-events:none',el);
 SFX.click.push(T.flip22,T.err22);
 return (t)=>{
  rm.amb(t);
  const k=eio((t-S(22).start)/(S(22).end-S(22).start)),s=1+.07*k,px=475,py=950;
  const tx=px-px*s,ty=py-py*s;
  cam.style.transform='translate('+tx.toFixed(2)+'px,'+ty.toFixed(2)+'px) scale('+s.toFixed(4)+')';
  rm.fit(tx,ty,s);
  // the flip: the back turns edge-on, the face opens out of the same edge
  const fl=(t-T.flip22)/.42,f1=eio(c01(fl*2)),f2=eio(c01(fl*2-1));
  put(wrap,CCX,CCY,{r:ROT,s:1,sy:.78});
  back.style.display=fl<.5?'':'none';
  face.style.display=fl>=.5?'':'none';
  if(fl<.5)back.style.transform='scale('+Math.max(.2,1-f1).toFixed(3)+',1)';
  else face.style.transform='scale('+Math.max(.2,f2).toFixed(3)+',1)';
  // 「写错」: the red pen crosses the second line out
  const e1=(t-T.err22)/.3,e2=(t-T.err22-.12)/.3;
  scr[0].style.width=(420*eo(c01(e1))).toFixed(1)+'px';scr[0].style.transform='rotate(-4deg)';
  scr[1].style.width=(380*eo(c01(e2))).toFixed(1)+'px';scr[1].style.transform='rotate(3deg)';
  scr[0].style.opacity=e1<=0?'0':'1';scr[1].style.opacity=e2<=0?'0':'1';
  // Bit's paw: turns the card, then stops dead
  const pin=eo((t-(T.flip22-.45))/.4),fz=c01((t-T.freeze22)/.12);
  const a=ROT*Math.PI/180,gx=CCX+GRIP.x*Math.cos(a)-GRIP.y*Math.sin(a),gy=CCY+GRIP.x*Math.sin(a)+GRIP.y*Math.cos(a);
  p.set(lerp(1030,gx-40,pin),lerp(1230,gy,pin)-30*bump(c01((t-T.flip22-.1)/.3)),c01((t-(T.flip22-.5))/.2),{tx:tx,ty:ty,s});
  // the picture dims on the tail of the last word but only part-way: the crossed-out card has to stay on
  // screen, the episode must not end on an empty frame
  blk.style.opacity=(.3*c01((t-(TOTAL-.28))/.24)).toFixed(3);
 };
});
})();
