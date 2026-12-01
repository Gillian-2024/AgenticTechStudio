(function(){
/* scene A (shots 1-2): inside your small castle, phone on the table, press send, push in on the photo */
const {S,T,K,C,div,groundProps,scene,camT,camKeys,eio,eo,bump,c01,lerp,win,GY,PHOTO_URL,SFX}=E2;
scene('sA',[[0,S(3).start,0]],el=>{
 const cam=div('cam','',el);
 div('sky','height:1300px;background:linear-gradient(180deg,#f3e2c4 0%,#f8ecd6 80%)',cam);
 // stone wall courses (it is a castle room)
 for(let r=0;r<6;r++)for(let i=0;i<5;i++)div('', 'position:absolute;left:'+(-180+i*300+(r%2)*150)+'px;top:'+(80+r*190)+'px;width:270px;height:160px;border-radius:14px;background:#efdcbc;opacity:.55',cam);
 const w1=div('win','left:40px;top:430px;width:200px;height:300px',cam), w2=div('win','left:840px;top:430px;width:200px;height:300px',cam);
 const sun=div('', 'position:absolute;left:150px;top:480px;width:60px;height:60px;border-radius:50%;background:#ffd36b;opacity:.8',cam);
 div('', 'position:absolute;left:-400px;top:'+GY+'px;width:1880px;height:1400px;background:#c98a5a repeating-linear-gradient(180deg,transparent 0 120px,rgba(122,84,46,.25) 120px 126px);border-top:14px solid #a8693a',cam);
 // little plant on the table (keeps the frame layered), cup on the other side
 div('', 'position:absolute;left:115px;top:'+(GY-150)+'px;width:110px;height:150px',cam,'<svg width="110" height="150" viewBox="0 0 110 150"><path d="M55 92 C40 60 18 52 10 30 C34 34 50 50 55 80 C58 46 74 22 100 14 C94 46 70 62 57 92" fill="#8fb39a" stroke="#3b2a5e" stroke-width="5" stroke-linejoin="round"/><path d="M22 92 H88 L80 146 H30 Z" fill="#d9776a" stroke="#3b2a5e" stroke-width="6" stroke-linejoin="round"/></svg>');
 div('', 'position:absolute;left:860px;top:'+(GY-110)+'px;width:120px;height:110px',cam,'<svg width="120" height="110" viewBox="0 0 120 110"><path d="M12 20 H88 Q86 104 50 106 Q14 104 12 20 Z" fill="#8fb7d9" stroke="#3b2a5e" stroke-width="6" stroke-linejoin="round"/><path d="M87 36 Q114 36 110 56 Q106 74 84 68" fill="none" stroke="#3b2a5e" stroke-width="6"/></svg>');
 // phone (stands on the table: bottom at GY)
 groundProps(cam,['book','peb'],10);
 const ph=div('phone','left:310px;top:'+(GY-860)+'px',cam);
 const scr=div('scr','',ph);
 div('', 'position:absolute;left:26px;top:18px;font-size:28px;font-weight:900;color:#3b2a5e',scr,'原图 4.2 MB');
 const photo=div('ph','background-image:'+PHOTO_URL,scr);
 const prog=div('prog','',scr), bar=document.createElement('i');prog.appendChild(bar);
 const btn=div('btn','',scr,'发送');
 const ring=div('', 'display:none;position:absolute;left:206px;top:621px;width:0;height:0;border-radius:50%;border:6px solid #3d7bd9',scr);
 div('', 'position:absolute;left:180px;top:18px;width:100px;height:20px;border-radius:10px;background:#2a2238',ph);
 SFX.click.push(T.send);
 const PCX=540, PCY=GY-860+70+60+210;
 return (t)=>{
  const c=camKeys(t,[[.1,1.6,1,540],[S(2).start+.02,.75,1.22,PCX]],.94,540);
  cam.style.transform=camT(c);
  sun.style.transform='scale('+(1+.06*Math.sin(t*1.7))+')';
  w1.style.opacity=w2.style.opacity=(.92+.08*Math.sin(t*1.3)).toFixed(3);
  // press: anticipation squash, release overshoot
  const u=(t-T.send+.12)/.45, pr=u<0?0:u<.3?eo(u/.3):1-eio((u-.3)/.7)*1.15+.15*eio((u-.3)/.7);
  btn.style.transform='scale('+(1-.12*c01(pr)).toFixed(3)+')';btn.style.background=t>=T.send?'#2f5fae':'#3d7bd9';
  const ru=(t-T.send)/.6;ring.style.display=ru>0&&ru<1?'':'none';
  if(ru>0&&ru<1){const r=40+170*eo(ru);ring.style.width=ring.style.height=2*r+'px';ring.style.marginLeft=ring.style.marginTop=-r+'px';ring.style.opacity=(1-ru).toFixed(3);}
  {const w=360*.6*eio((t-T.send)/(T.sendEnd-T.send));bar.style.width=w.toFixed(1)+'px';bar.style.display=w<3?'none':'';}
  // shot 2: the photo's edges tremble (is it going out whole?)
  const sh=(t-T.photoShake+.1)/.9, amp=sh>0&&sh<1?(1-sh):0;
  photo.style.transform='rotate('+(1.6*amp*Math.sin(t*46)).toFixed(2)+'deg) translate('+(3*amp*Math.sin(t*61)).toFixed(1)+'px,0)';
  photo.style.borderColor=amp>0?'#f2b632':'#3b2a5e';
 };
});
})();
