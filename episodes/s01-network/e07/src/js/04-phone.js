(function(){
'use strict';
const G=window.__E07, {T,S,C,$,div,c01,lerp,eio,eo,bump,win}=G;
// phone call screen: shots 1-2 (hook) and 15 (why voice uses UDP)
const NB=28, BW=500/NB;
const bars=[];for(let i=0;i<NB;i++){const b=div('wb','left:'+(i*BW+4)+'px;width:'+(BW-6)+'px',null,$('waves'));bars.push(b);}
const gapBox=$('gapBox');
const GAP0=12, GAP1=16;            // missing slice of the waveform
function amp(k,t){return .25+.75*Math.abs(Math.sin(k*.9+t*5.3)*Math.cos(k*.37-t*2.1));}
G.renderPhone=function(t){
 const sc=$('phoneScene');
 // visible in 1-2 and 15; cross-fades with the castle world
 const w=Math.max(win(t,-1,T.s3+.25,.35),win(t,T.s15-.25,T.s16+.25,.35));
 sc.hidden=w<=.001;if(sc.hidden)return;sc.style.opacity=w.toFixed(3);
 // waveform scrolls left continuously
 const speed=6, off=t*speed;
 const gapOn=t>=T.gap-.05&&t<T.s3;            // hook: a slice is missing
 const ph=$('phone');
 // shot 2: push in on the gap (scale about the gap centre)
 const z=1+.22*eio((t-T.s2+.05)/.6)*(t<T.s3?1:0);
 ph.style.transform='scale('+(1.15*z).toFixed(3)+')';
 ph.style.transformOrigin=(40+(GAP0+GAP1)/2*BW)+'px 570px';
 bars.forEach((b,i)=>{const k=i+Math.floor(off), fr=off-Math.floor(off);
  const h=200*amp(k,0);
  const missing=gapOn&&i>=GAP0&&i<GAP1;
  b.style.left=((i-fr)*BW+4).toFixed(1)+'px';
  b.style.height=(missing?0:h).toFixed(1)+'px';b.style.top=((200-h)/2).toFixed(1)+'px';
  b.style.display=missing||i-fr<0?'none':'';
  b.style.background=t>=T.s15?C.blue:C.ink;});
 vis(gapBox,gapOn);
 if(gapOn){const r=win(t,T.s2,T.s3,.2);gapBox.style.left=(40+GAP0*BW)+'px';gapBox.style.top='470px';gapBox.style.width=((GAP1-GAP0)*BW)+'px';gapBox.style.height='200px';
  gapBox.style.background='rgba(217,72,58,'+(.08+.18*r).toFixed(3)+')';gapBox.style.borderColor=r>.3?C.red:'#e8a39b';}
 ph.querySelector('.st').textContent=t>=T.s15?'通话中':'通话中';
};
function vis(el,on){el.hidden=!on;}
})();
