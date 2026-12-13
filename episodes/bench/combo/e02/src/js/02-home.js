(function(){
/* scene A (shots 1-2): your small castle room, phone on the table, thumb presses send, push in on the photo;
   a dashed envelope frame floats out around the photo and shrinks — the photo is far bigger than the envelope */
const {S,T,div,groundProps,scene,camT,camKeys,eio,eo,eback,bump,c01,lerp,GY,PHOTO_URL,SFX}=E2;
const PH={x:360,y:570,w:360,h:420};   // photo rect on screen (phone 310,440 + scr 24,70 + ph 26,60)
scene('sA',[[0,S(3).start,0]],el=>{
 const cam=div('cam','',el);
 div('sky wide','height:1300px',cam);
 div('wide','top:0;height:1300px;background-color:#f6e9d0;background-image:repeating-linear-gradient(180deg,transparent 0 118px,rgba(214,184,150,.55) 118px 124px),repeating-linear-gradient(90deg,transparent 0 296px,rgba(214,184,150,.4) 296px 302px)',cam);
 const w1=div('win','position:absolute;left:110px;top:470px;width:200px;height:320px;border:10px solid #d6b896;border-radius:18px;background:linear-gradient(180deg,#bfe0f5,#e8f4fb)',cam);
 const w2=div('win','position:absolute;left:770px;top:470px;width:200px;height:320px;border:10px solid #d6b896;border-radius:18px;background:linear-gradient(180deg,#bfe0f5,#e8f4fb)',cam);
 const sun=div('','position:absolute;left:210px;top:520px;width:60px;height:60px;border-radius:50%;background:#ffd36b;opacity:.85',cam);
 div('wood wide','height:900px',cam);
 // table-top props so the frame has three layers
 const plant=div('','position:absolute;left:90px;top:'+(GY-150)+'px;width:110px;height:150px',cam,'<svg width="110" height="150" viewBox="0 0 110 150"><path d="M55 92 C40 60 18 52 10 30 C34 34 50 50 55 80 C58 46 74 22 100 14 C94 46 70 62 57 92" fill="#8fb39a" stroke="#3b2a5e" stroke-width="5" stroke-linejoin="round"/><path d="M22 92 H88 L80 146 H30 Z" fill="#d9776a" stroke="#3b2a5e" stroke-width="6" stroke-linejoin="round"/></svg>');
 const cup=div('','position:absolute;left:880px;top:'+(GY-110)+'px;width:120px;height:110px',cam,'<svg width="120" height="110" viewBox="0 0 120 110"><path d="M12 20 H88 Q86 104 50 106 Q14 104 12 20 Z" fill="#8fb7d9" stroke="#3b2a5e" stroke-width="6" stroke-linejoin="round"/><path d="M87 36 Q114 36 110 56 Q106 74 84 68" fill="none" stroke="#3b2a5e" stroke-width="6"/></svg>');
 const props=groundProps(cam,['box','peb'],10);
 const ph=div('phone','',cam);
 const scr=div('scr','',ph);
 div('cap','',scr,'原图 4.2 MB');
 const photo=div('ph','background-image:'+PHOTO_URL,scr);
 const prog=div('prog','',scr), bar=document.createElement('i');prog.appendChild(bar);
 const btn=div('btn','',scr,'发送');
 const ring=div('','display:none;position:absolute;left:206px;top:621px;width:0;height:0;border-radius:50%;border:6px solid #3d7bd9',scr);
 div('notch','',ph);
 // thumb: tip at its top edge (transform-origin 50% 0), rests at the right, presses the button on 「要」
 const thumb=div('thumb','width:110px;height:260px;border-radius:55px 55px 30px 30px;transform-origin:50% 0',cam);
 // dashed envelope frame, drawn over the photo in camera space
 const fr=div('dashenv','left:'+PH.x+'px;top:'+PH.y+'px;width:'+PH.w+'px;height:'+PH.h+'px',cam,
  '<svg width="100%" height="100%" viewBox="0 0 360 420" preserveAspectRatio="none"><rect x="7" y="7" width="346" height="406" rx="18" fill="none" stroke="#f2b632" stroke-width="8" stroke-dasharray="26 18"/><path d="M12 16 L180 214 L348 16" fill="none" stroke="#f2b632" stroke-width="8" stroke-dasharray="26 18" stroke-linecap="round"/></svg>');
 SFX.click.push(T.send);
 const BTN={x:516,y:1131};   // send button centre on screen
 return (t)=>{
  const c=camKeys(t,[[.1,1.8,1.05,540],[S(2).start+.02,.85,1.22,540]],1,540);
  cam.style.transform=camT(c);props.forEach(d=>E2.zf(c,d));E2.zf(c,plant);E2.zf(c,cup);
  sun.style.transform='scale('+(1+.06*Math.sin(t*1.7)).toFixed(3)+')';
  w1.style.opacity=w2.style.opacity=(.92+.08*Math.sin(t*1.3)).toFixed(3);
  // thumb: anticipation (pull back) → press lands on 「要」 → release
  const u=(t-T.send+.42)/.42;                      // 0..1 while the thumb travels in
  const k=u<=0?0:u<1?eio(u):1;
  const pr=(t-T.send)/.4, sq=pr<0?0:pr<.3?eo(pr/.3):1-eio((pr-.3)/.7);
  const tx=lerp(760,BTN.x+6,k), ty=lerp(1020,BTN.y-4,k)+6*Math.sin(t*2.2)*(1-k);
  const back=eio((t-T.send-.14)/.45);                     // after the press the thumb withdraws to its rest pose
  thumb.style.transform='translate('+(tx-55).toFixed(1)+'px,'+ty.toFixed(1)+'px) rotate('+lerp(-32,-24,k).toFixed(1)+'deg) scale('+(1-.06*bump(c01(pr))).toFixed(3)+')';
  if(back>0)thumb.style.transform='translate('+(lerp(BTN.x+6,790,back)-55).toFixed(1)+'px,'+lerp(BTN.y-4,1000,back).toFixed(1)+'px) rotate('+lerp(-24,-34,back).toFixed(1)+'deg)';
  // button squash + ripple
  btn.style.transform='scale('+(1-.12*c01(sq)).toFixed(3)+')';btn.style.background=t>=T.send?'#2f5fae':'#3d7bd9';
  const ru=(t-T.send)/.6;ring.style.display=ru>0&&ru<1?'':'none';
  if(ru>0&&ru<1){const r=40+170*eo(ru);ring.style.width=ring.style.height=2*r+'px';ring.style.marginLeft=ring.style.marginTop=-r+'px';ring.style.opacity=(1-ru).toFixed(3);}
  {const w=360*.36*eio((t-T.send)/(T.sendEnd-T.send));bar.style.width=w.toFixed(1)+'px';bar.style.display=w<3?'none':'';}
  // shot 2: the envelope frame floats out, then shrinks; the photo swells — far too big for it
  const pin=eback((t-T.frame2)/.4), shk=eio((t-T.over2+.1)/.6);
  const fs=pin<=0?0:pin*(1-.5*shk);
  fr.style.display=fs>.01?'':'none';
  if(fs>.01){fr.style.transform='scale('+fs.toFixed(3)+')';fr.style.opacity=Math.min(1,pin).toFixed(3);}
  photo.style.transform='scale('+(1+.04*shk).toFixed(3)+')';
  photo.style.borderColor=shk>.05?'#f2b632':'#3b2a5e';
 };
});
})();
