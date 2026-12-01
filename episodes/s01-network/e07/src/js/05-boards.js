(function(){
'use strict';
const G=window.__E07, {T,S,C,$,div,c01,lerp,eio,eo,eback,bump,win}=G;
const hud=$('hudW');
// timer boards (shots 13-14): one per lane, fixed above the castles' road, same width
function board(y){const b=div('board','left:240px;top:'+y+'px;width:520px',null,hud);
 b.innerHTML='<div class="seg road2" style="width:200px">路上</div><div class="seg wait hs" style="left:216px;width:140px">握手</div><div class="seg wait rt" style="left:364px;width:140px">补发</div>'+
  '<div class="seg empty e1" style="left:216px;width:140px"></div><div class="seg empty e2" style="left:364px;width:140px"></div>';
 b.hidden=true;return b;}
const bA=board(G.GA-400), bB=board(G.GB-400);
function hg(){return '<svg width="30" height="40" viewBox="0 0 30 40" style="vertical-align:-8px;margin-right:6px"><path d="M4 3 h22 M4 37 h22 M7 3 q0 12 8 17 q-8 5 -8 17 M23 3 q0 12 -8 17 q8 5 8 17" fill="none" stroke="#b57a00" stroke-width="4" stroke-linecap="round"/></svg>';}
bA.querySelector('.hs').innerHTML=hg()+'握手';bA.querySelector('.rt').innerHTML=hg()+'补发';
G.renderBoards=function(t){
 const w=win(t,T.s13+.15,T.s15+.1,.3);
 [bA,bB].forEach((b,i)=>{b.hidden=w<=.001;if(b.hidden)return;b.style.opacity=w.toFixed(3);
  const road=c01((t-T.s13-.2)/2.6);b.querySelector('.road2').style.transform='scaleX('+Math.max(.04,road).toFixed(3)+')';
  const show=(sel,on,tt)=>{const e=b.querySelector(sel);if(!e)return;const u=on?c01((t-tt)/.35):0;e.style.display=u<=0?'none':'';e.style.transform='scaleX('+eback(u).toFixed(3)+')';};
  if(i===0){show('.hs',true,T.hs-.05);show('.rt',true,T.rt-.05);b.querySelector('.e1').style.display='none';b.querySelector('.e2').style.display='none';}
  else{b.querySelector('.hs').style.display='none';b.querySelector('.rt').style.display='none';
   const e=c01((t-T.hs+.05)/.35);['.e1','.e2'].forEach(s=>{const n=b.querySelector(s);n.style.display=e<=0?'none':'';n.style.opacity=e.toFixed(3);});}
 });
};

/* ---------------- shot 16: voice chunks. TCP waits for #5 (queue piles up), UDP keeps flowing ---------------- */
const QN=6;
function chunk(host){const d=div('', 'position:absolute;left:0;top:0;width:44px;height:44px;margin:-44px 0 0 -22px;border-radius:12px;background:#dbe8fb;border:4px solid #3d7bd9',
 '<i style="position:absolute;left:8px;top:10px;width:5px;height:18px;background:#3d7bd9;border-radius:3px"></i><i style="position:absolute;left:18px;top:4px;width:5px;height:30px;background:#3d7bd9;border-radius:3px"></i><i style="position:absolute;left:28px;top:12px;width:5px;height:14px;background:#3d7bd9;border-radius:3px"></i>',host);d.hidden=true;return d;}
const qA=[],qB=[];for(let i=0;i<QN;i++){qA.push(chunk(G.L[0].host));qB.push(chunk(G.L[1].host));}
const hgEl=div('', 'position:absolute;left:0;top:0;width:96px;height:128px;margin:-64px 0 0 -48px',
 '<svg width="96" height="128" viewBox="0 0 30 40"><path d="M4 3 h22 M4 37 h22 M7 3 q0 12 8 17 q-8 5 -8 17 M23 3 q0 12 -8 17 q8 5 8 17" fill="#fff1c7" stroke="#b57a00" stroke-width="3" stroke-linecap="round"/></svg>',G.L[0].host);hgEl.hidden=true;
G.renderQueue=function(t){
 const on=t>=T.s16+.05&&t<T.s17+.2, op=win(t,T.s16+.05,T.s17+.2,.3);
 const gA=G.GA, gB=G.GB, {FROM,TO}=G;
 // UDP: chunks keep moving across the road at the same pace
 qB.forEach((c,i)=>{c.hidden=!on;if(!on)return;const u=((t-T.s16)*.55+i/QN)%1;c.style.left=lerp(FROM,TO,u).toFixed(1)+'px';c.style.top=(gB-40)+'px';c.style.opacity=(op*Math.min(1,u*8,(1-u)*8)).toFixed(3);});
 // TCP: from the wait beat on, chunks stop at the site clerk's window and queue up behind the gap
 const stopT=T.hg16-.4;
 qA.forEach((c,i)=>{c.hidden=!on;if(!on)return;
  const u0=((t-T.s16)*.55+i/QN)%1, x=lerp(FROM,TO,u0);
  let X=x;if(t>=stopT){const slot=TO-90-i*58;X=Math.min(lerp(FROM,TO,((stopT-T.s16)*.55+i/QN)%1)+(t-stopT)*300,slot);}
  c.style.left=X.toFixed(1)+'px';c.style.top=(gA-40)+'px';c.style.opacity=(op*(t>=stopT?1:Math.min(1,u0*8,(1-u0)*8))).toFixed(3);});
 hgEl.hidden=!(t>=T.hg16-.1&&on);
 if(!hgEl.hidden){const u=c01((t-T.hg16+.1)/.6);hgEl.style.left=(TO-10)+'px';hgEl.style.top=(gA-190)+'px';hgEl.style.opacity=op.toFixed(3);
  hgEl.style.transform='scale('+(.5+.5*eback(u)).toFixed(3)+') rotate('+(t<T.hg16+.5?0:180*(Math.floor((t-T.hg16-.5)/1.1)+eio(c01(((t-T.hg16-.5)%1.1)/.5)))).toFixed(1)+'deg)';}
};

/* ---------------- shot 18: download card to the turtle, waveform to the rabbit ---------------- */
const dl=div('ccard','left:0;top:0','<div class="pb"><b></b></div>',hud);dl.hidden=true;
const vw=div('ccard','left:0;top:0','',hud);vw.hidden=true;
for(let i=0;i<9;i++)div('wb','left:'+(30+i*20)+'px;background:#3d7bd9',null,vw);
G.renderRecap=function(t){
 const w=win(t,T.s18,T.s19+.3,.3);
 [dl,vw].forEach(e=>e.hidden=w<=.001);if(w<=.001)return;
 const a=eo(c01((t-T.full+.1)/.6)), b=eo(c01((t-T.live+.1)/.6));
 dl.style.left=lerp(540,G.HX+220,a).toFixed(1)+'px';dl.style.top=lerp(G.GA-520,G.GA-380,a).toFixed(1)+'px';dl.style.opacity=(w*c01(a*3)).toFixed(3);
 {const pw=192*c01((t-T.full)/2.4),pb=dl.querySelector('b');pb.style.width=pw.toFixed(1)+'px';pb.style.display=pw<2?'none':'';}
 vw.style.left=lerp(540,G.HX+220,b).toFixed(1)+'px';vw.style.top=lerp(G.GB-520,G.GB-380,b).toFixed(1)+'px';vw.style.opacity=(w*c01(b*3)).toFixed(3);
 [...vw.children].forEach((c,i)=>{const h=18+50*Math.abs(Math.sin(i*1.3+t*6));c.style.height=h.toFixed(1)+'px';c.style.top=((84-h)/2).toFixed(1)+'px';});
};
})();
