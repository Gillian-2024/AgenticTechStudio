(function(){
/* scene sTag (shot 9): close-up. The blue name tag sits a little crooked on the cover; the writer's hand, pen
   in the fist, presses it straight on 「写」; on 「起」 the pen tip lifts off and the hand leaves. The camera
   settles on the three characters 做三明治. */
const {S,T,scene,div,room,wallDecor,bench,booklet,put,mkWriter,c01,lerp,eio,eo,ei,eback,bump,win,clamp,
       INK,PURPLE,BLUE,BLUE_SOFT,PAPER,SFX}=E5;
const BX=475,BY=850,BW=540,BH=660;
const TG={x:BX+0.07*BW,y:BY-0.11*BH,w:BW*.7,h:BH*.26};       // the name tag on the cover
const PEN='<svg width="220" height="60" viewBox="0 0 220 60" style="overflow:visible;position:absolute;left:0;top:-30px">'+
 '<path d="M0 30 L28 13 L28 47 Z" fill="#3b2a5e"/>'+
 '<rect x="26" y="12" width="176" height="36" rx="10" fill="#f2b632" stroke="#3b2a5e" stroke-width="5"/>'+
 '<rect x="156" y="12" width="46" height="36" rx="10" fill="#8fb7d9" stroke="#3b2a5e" stroke-width="5"/></svg>';
const DIR={x:.85,y:-.53};                                     // the pen leans up-right, away from the paper
/* picks the closed cover up at exactly the frame the previous shot ended on (same camera, same tag box,
   tag already 7° askew), so the cut is invisible and only the writer's hand has to arrive */
scene('sTag',[[S(9).start,S(10).start,0]],el=>{
 const cam=div('cam','',el);cam.style.transformOrigin='0 0';
 const rm=room(el,{cam});
 wallDecor(cam);
 bench(cam,{x:-200,top:1180,w:1480,depth:90,floor:1300});
 const bk=booklet(cam,{w:BW,h:BH,name:''});
 bk.tag.style.display='none';
 const tag=div('','position:absolute;left:0;top:0;width:'+TG.w+'px;height:'+TG.h+'px;margin:'+(-TG.h/2)+'px 0 0 '+(-TG.w/2)+'px;'+
  'background:'+BLUE+';border:5px solid '+INK+';border-radius:10px;color:#fffaf0;font-weight:900;font-size:'+Math.round(BH*.13)+'px;'+
  'display:flex;align-items:center;justify-content:center;white-space:nowrap;transform-origin:50% 50%',cam,'做三明治');
 const pen=div('hand','',cam,PEN);
 const wr=mkWriter(el);
 SFX.click.push(T.press9,T.pen9);
 return (t)=>{
  rm.amb(t);
  // camera: carries on from where the previous shot's push-in ended (1.06 about 475,850), then settles
  const k=eio((t-S(9).start)/(S(9).end-S(9).start)),s=1.06+.08*k,px=475,py=850;
  cam.style.transform='translate('+(px-px*s).toFixed(2)+'px,'+(py-py*s).toFixed(2)+'px) scale('+s.toFixed(4)+')';
  rm.fit(px-px*s,py-py*s,s);
  put(bk.el,BX,BY,{s:1});
  // 「写」: the tag is pressed straight; before that it sits crooked
  const pk=(t-T.press9+.12)/.3,pk2=pk<=0?0:pk>=1?1:eback(pk);
  put(tag,TG.x,TG.y,{r:lerp(-7,0,clamp(pk2,0,1.08)),s:1});
  // 「起」: the pen tip leaves the paper, the hand goes with it
  const up=(t-T.pen9)/.32,uk=up<=0?0:up>=1?1:eo(up);
  // the hand is not on screen at the cut: it fades in while travelling in from the right
  const arrive=60*(1-eo((t-S(9).start)/.45)),ain=c01((t-S(9).start)/.3);
  const tipx=lerp(TG.x+TG.w/2+6,760,uk)+arrive,tipy=lerp(TG.y+18,540,uk)+7*bump(c01(pk));
  put(pen,tipx,tipy,{r:-32,s:1,op:(1-c01((uk-.35)/.25))*ain});
  wr.set(tipx+DIR.x*120,tipy+DIR.y*120,(1-c01((uk-.35)/.25))*ain,{tx:px-px*s,ty:py-py*s,s});
 };
});
})();
