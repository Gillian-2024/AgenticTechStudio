(function(){
/* scene sSame (shot 13): Bit opens the very same booklet on 「翻开」; then the camera pans across to the shelf,
   where that slot stands empty — there is no second copy. */
const {S,T,scene,div,grp,room,wallDecor,booklet,mkBit,poseBitAt,idleP,put,putX,mkShelf,mkArm,armTo,fitBox,fitBit,camRect,c01,lerp,eio,eo,ei,eback,bump,win,clamp,
       INK,PURPLE,BLUE,BLUE_SOFT,PAPER,SFX,R,BK,tierY,SHHOME,PROP_SVG}=E5;
const BX=470,BY=1010,BW=260,BH=320;        // the booklet Bit holds
const OFFX=200;                             // the shelf stands 300px further right in this wide world
scene('sSame',[[S(13).start,S(14).start,0]],el=>{
 const cam=div('cam','',el);cam.style.transformOrigin='0 0';
 const rm=room(el,{cam,w:2600});
 const dc=div('','position:absolute;left:0;top:0;width:0;height:0',cam);wallDecor(dc);
 const bit=mkBit(cam,{});
 const bk=booklet(cam,{w:BW,h:BH,name:'做三明治',pages:true});
 for(let i=0;i<5;i++){const y=20+i*52;
  div('','position:absolute;left:14px;top:'+y+'px;width:'+(BW-108)+'px;height:40px;border-radius:8px;background:'+PAPER+';border:4px solid '+INK,bk.pages);
  div('','position:absolute;left:26px;top:'+(y+14)+'px;width:110px;height:9px;border-radius:5px;background:'+PURPLE,bk.pages);}
 const hl=div('hilite','width:'+(BW+18)+'px;height:'+(BH+18)+'px;margin:'+(-(BH+18)/2)+'px 0 0 '+(-(BW+18)/2)+'px',cam);
 const arm=mkArm(el);
 const shw=div('','position:absolute;left:'+OFFX+'px;top:0;width:0;height:0',cam);
 const sh=mkShelf(shw);
 sh.bk[2].el.hidden=true;                    // the 做三明治 booklet is in Bit's hands
 const slot=div('','position:absolute;left:'+(SHHOME(2).x-BK.w/2+OFFX)+'px;top:'+(tierY(2)-BK.h/2)+'px;width:'+BK.w+'px;height:'+BK.h+'px;border:7px dashed '+BLUE+';border-radius:12px;opacity:0',cam);
 const extra=[[980,1490,'bread'],[1120,1500,'lettuce'],[1050,1690,'jar'],[1180,1680,'cup']].map(([x,y,k])=>{
  const sh2=div('pshadow','left:'+x+'px;top:'+(y+86)+'px;width:130px',cam),d=div('prop','left:'+x+'px;top:'+y+'px',cam,PROP_SVG[k]);
  return {d,sh:sh2,x,y};});
 SFX.click.push(T.open13,T.copy13);
 return (t)=>{
  rm.amb(t);
  // camera: close on Bit and the booklet, then pan right to the shelf
  // one wide framing: Bit, the booklet and the whole shelf stay inside the frame; the camera only eases in
  const pk=eio((t-S(13).start)/(S(13).end-S(13).start)),s=1+.03*pk,cx=lerp(642,655,pk),cy=lerp(960,955,pk);
  const tx=540-cx*s,ty=960-cy*s;
  cam.style.transform='translate('+tx.toFixed(2)+'px,'+ty.toFixed(2)+'px) scale('+s.toFixed(4)+')';
  rm.fit(tx,ty,s);
  fitBox(dc,tx,ty,s,160,120,900,350);
  // Bit and the booklet
  const p=R.compose({x:0},idleP(t,7),{headTurn:.8,headTilt:-3,lean:3});
  poseBitAt(bit,300,1300,p,1);
  fitBit(bit,300,1300,tx,ty,s);
  const o=(t-T.open13)/.34,ok=o<=0?0:o>=1?1:eio(o);
  put(bk.el,BX,BY,{s:1});
  bk.cover.style.transformOrigin='0 50%';
  bk.cover.style.transform='scale('+Math.max(.2,1-ok).toFixed(3)+',1)';
  bk.cover.style.opacity=(1-c01((ok-.55)/.45)).toFixed(3);
  fitBox(bk.el,tx,ty,s,BX-BW/2,BY-BH/2,BX+BW/2,BY+BH/2);
  // 「同一本」: the booklet is outlined — it is the one from the shelf
  const g=(t-T.same13)/.5,gk=g<=0?0:g<1?bump(g):.4;
  put(hl,BX,BY,{s:1+.03*gk,op:gk});
  if(bk.el.hidden)hl.hidden=true;
  armTo(arm,bit,p,300,1300,1,BX-BW/2+14,BY+30,bit.h.hidden?0:1,{tx:tx,ty:ty,s});
  // the shelf: only the two other booklets are on it
  sh.place(0);sh.place(1);
  const on=fitBox(shw,tx,ty,s,SHHOME(0).x-200+OFFX,540,SHHOME(0).x+200+OFFX,1300);
  // the empty slot: a dashed outline where the booklet used to stand
  const su=(t-T.copy13)/.4,sk=su<=0?0:su>=1?1:eo(su);
  slot.style.opacity=sk.toFixed(3);
  slot.style.transform='scale('+(1+.05*bump(c01((t-T.copy13)/.5))).toFixed(3)+')';
  slot.hidden=!on;
  extra.forEach(p=>{const f=fitBox(p.d,tx,ty,s,p.x-65,p.y,p.x+65,p.y+124);p.sh.hidden=!f;});
 };
});
})();
