(function(){
/* scene C (shots 6-7, and the ground under the inset panel in 8-10): Bit tips its envelope, the 0/1 stretch pours out and
   unrolls into a long tape along the ground; a gate appears, the tape slides at it and jams, both ends lift;
   the guard measures the frame and shakes his head */
const {S,T,K,R,div,groundProps,scene,camT,camKeys,eio,eo,ei,eback,bump,c01,lerp,GY,bits,mkBit,poseBit,idleP,BIT_FUR,SFX}=E2;
const RAISED={x:560,y:GY-260};
const PW=128, N=5, X0=60, TH=60, TY=1310;          // tape: 5 parts of 128 px, left edge 60, lying on the floor in front of Bit
const GATE_X=760, GS=1.2, GATE_Y=1340;              // the gate stands on the tape's line, mirrored so its guard is on the right
const partX=i=>X0+i*PW;
const SLIDE=90;                                      // how far the tape pushes into the gate before it jams
scene('sC',[[S(6).start,S(11).start+E2.XF,E2.XF]],el=>{
 const cam=div('cam','',el);
 div('skyo wide','height:1300px',cam);
 const clouds=[[80,300],[700,220],[420,420]].map(([x,y])=>div('cloud','left:'+x+'px;top:'+y+'px',cam));
 div('grass wide','height:900px',cam);
 div('hill','left:-300px;top:'+(GY-260)+'px;width:1700px;height:300px',cam);
 const home=div('host','left:300px;top:'+(GY-60)+'px',cam);home.innerHTML=K.castle.svg('cC',{kind:'home',scale:2});const homeEl=home.firstChild;
 div('road','left:-460px;top:'+(GY-30)+'px;width:2000px;height:90px',cam);
 const props=groundProps(cam,['tuft','peb'],13);
 const tree=div('','position:absolute;left:820px;top:'+(GY-250)+'px;width:150px;height:250px',cam,'<svg width="150" height="250" viewBox="0 0 150 250"><rect x="62" y="150" width="26" height="100" fill="#b9814f" stroke="#3b2a5e" stroke-width="5"/><circle cx="75" cy="100" r="70" fill="#a9b88c" stroke="#3b2a5e" stroke-width="5"/><circle cx="40" cy="130" r="38" fill="#a9b88c" stroke="#3b2a5e" stroke-width="5"/><circle cx="112" cy="128" r="40" fill="#a9b88c" stroke="#3b2a5e" stroke-width="5"/></svg>');
 const bit=mkBit(cam,{scale:1.1,body:BIT_FUR});
 const eh=div('host','left:'+RAISED.x+'px;top:'+RAISED.y+'px',cam);eh.innerHTML=K.envelope.svg('eC',{scale:1.3});const env=eh.firstChild;
 // the tape: five parts that read as one band while flat (inner borders removed)
 const parts=[...Array(N)].map((_,i)=>div('tape','left:0;top:0;width:'+PW+'px;height:'+TH+'px;margin:-'+(TH/2)+'px 0 0 0;font-size:34px;'+
  'border-radius:'+(i===0?'12px 0 0 12px':i===N-1?'0 12px 12px 0':'0')+';'+(i===0?'':'border-left:0;')+(i===N-1?'':'border-right:0;'),cam,bits(i,4)));
 // the slip that pours out of the envelope
 const slip=div('bitcard','left:0;top:0;width:200px;height:54px;margin:-27px 0 0 -100px',cam,bits(0,4));
 const sparks=[0,1].map(()=>div('spark','',cam));
 // gate + guard (host mirrored: the guard stands on the right, clear of Bit)
 const gh=div('host','left:'+GATE_X+'px;top:'+GATE_Y+'px;transform:scaleX(-1)',cam);gh.innerHTML=K.gate.svg('gC',{scale:GS,sign:false});const gate=gh.firstChild;
 SFX.click.push(T.jam7, T.shake7+.1);
 const unroll=i=>T.pour6+.15+i*(T.tapeEnd6-T.pour6-.5)/N;      // part i unrolls here
 return (t)=>{
  // camera: start as close as shot 5 left it, pull back while the slip pours out
  const c=camKeys(t,[[T.open6,.9,1,540]],1.6,542);cam.style.transform=camT(c);props.forEach(d=>E2.zf(c,d));
  clouds.forEach((d,i)=>d.style.transform='translateX('+(14*Math.sin(t*.4+i*2)).toFixed(1)+'px)');
  K.castle.pose(homeEl,{x:0,y:0});
  E2.zf(c,homeEl);clouds.forEach(d=>E2.zf(c,d));E2.zf(c,tree);
  // Bit: holds the envelope, tips it on 「说穿」, then watches the tape run to the right
  const back=eio((t-T.pour6-.35)/.45);              // after the pour Bit slips the envelope back on its shoulder
  let p=K.compose({x:542,tag:'',letter:'none',envShow:back},idleP(t,51));
  const tip=eio((t-T.open6)/.4)*(1-eio((t-T.pour6-.5)/.5));
  p.headTilt=(p.headTilt||0)+12*tip;const watch=eio((t-T.pour6-.2)/.5);p.headTurn=(p.headTurn||0)+.75*watch;p.headTilt=(p.headTilt||0)-6*watch;
  const jamLook=eio((t-T.jam7)/.3);p.headTurn=(p.headTurn||0)+.2*jamLook;p.eyes=jamLook>.3?'wide':'';
  poseBit(bit,p,GY);
  K.envelope.pose(env,{x:0,y:0,scale:1-back,rot:38*tip,flap:1,tag:'',letter:'none'});
  // the slip pours out of the envelope and lands where the tape will start
  const sk=eio((t-T.open6-.1)/.75), land=c01((t-T.open6-.1)/.75);
  slip.style.display=land>0&&land<1?'':'none';
  if(land>0&&land<1){const x=lerp(RAISED.x,X0+PW/2+8,sk), y=lerp(RAISED.y-90,TY,sk)-90*bump(land);
   slip.style.transform='translate('+x.toFixed(1)+'px,'+y.toFixed(1)+'px) scale('+lerp(1,PW/200,sk).toFixed(3)+','+lerp(1,TH/54,sk).toFixed(3)+') rotate('+(20*bump(land)).toFixed(1)+'deg)';}
  // the tape: unrolls part by part, then pushes at the gate and jams (ends lift)
  const sl=eio((t-T.slide7)/(T.jam7-T.slide7)), jk=(t-T.jam7)/.3, jam=jk<=0?0:jk<1?eback(jk):1;
  const out=1-eio((t-T.slide10)/.4);        // fades when the numbered segments take over (shot 10)
  parts.forEach((d,i)=>{
   const u=(t-unroll(i))/.4, a=u<=0?0:u<1?eo(u):1;
   const settle=eio((t-T.jam7-.3)/.5);            // the buckle overshoots on impact, then relaxes
   const bend=(i===0?-16:i===1?-7:i===3?7:i===4?16:0)*(1-.5*settle);
   const x=partX(i)+SLIDE*sl, y=TY-((i===0||i===4)?16*jam*(1-.5*settle):0);
   d.style.display=a>.01&&out>.01?'':'none';
   if(a>.01&&out>.01){d.style.opacity=(out).toFixed(3);
    d.style.transformOrigin=a<1?'0 50%':(i<2?'100% 50%':i>2?'0 50%':'50% 50%');
    d.style.transform='translate('+x.toFixed(1)+'px,'+y.toFixed(1)+'px) rotate('+(bend*jam).toFixed(1)+'deg) scale('+(Math.max(.02,a)*(1-.05*settle)).toFixed(3)+',1)';}
  });
  sparks.forEach((d,i)=>{const u=(t-T.jam7-i*.08)/.35;d.style.display=u>0&&u<1?'':'none';
   if(u>0&&u<1)d.style.transform='translate('+(GATE_X-70-i*30).toFixed(1)+'px,'+(TY-20-i*30-50*eo(u)).toFixed(1)+'px) scale('+(1-u).toFixed(3)+')';});
  // gate: pops in at the start of shot 7, leaf open so the narrow opening shows
  const gi=(t-S(7).start-.1)/.45, gk=(gi<=0?0:gi<1?eback(gi):1)*(1-eio((t-T.slide10)/.4));   // pops out when the segments take over
  gh.style.display=gk>.01?'':'none';
  if(gk>.01){
   const sh=(t-T.shake7)/.55, shk=sh>0&&sh<1?Math.sin(sh*Math.PI*3)*(1-sh):0;
   K.gate.pose(gate,K.compose({scale:gk,swing:-.8*eio((t-S(7).start-.3)/.4),state:t>=T.jam7&&t<S(8).start?'focus':''},E2.idleK(t,61),{headTilt:10*shk,eyes:sh>0&&sh<1?'closed':'',look:-.5}));
   E2.guardPoint(gate,1,E2.win(t,T.measure7-.1,S(8).start+.3,.3));
  }
 };
});
})();
