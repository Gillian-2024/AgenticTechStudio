(function(){
/* scene G (shot 16): three stacked panes, one mouse per lane, each on its own path; they cannot see each other.
   A yellow frame sweeps down the panes and each mouse looks down at the number on its own envelope */
const {S,T,K,div,scene,eio,eo,bump,c01,lerp,mkBit,poseBit,runCycle,idleP,FURS,BIT_FUR,XF}=E2;
const PANES=[{y:240,tag:'1',fur:FURS[1],sp:1.0,bg:'#c3cfa9'},{y:620,tag:'3',fur:BIT_FUR,sp:.82,bg:'#d5dfbd'},{y:1000,tag:'5',fur:FURS[5],sp:.9,bg:'#e6d8ae'}];
const PH=340, MS=.78;
const lookT=i=>S(16).start+.55+i*.85;      // each mouse glances at its number in turn
scene('sG',[[S(16).start,S(17).start+XF,XF]],el=>{
 div('','position:absolute;left:0;top:0;width:1080px;height:1920px;background:#f8ecd6',el);
 const lanes=PANES.map((P,i)=>{
  const pane=div('pane','top:'+P.y+'px;height:'+PH+'px;background:'+P.bg,el);
  div('','position:absolute;left:0;top:0;width:1000px;height:200px;background:linear-gradient(180deg,#dfeaf3,'+P.bg+')',pane);
  const trees=[...Array(6)].map((_,k)=>div('tree','left:'+(k*170)+'px;top:'+(90+(k%2)*30)+'px;width:'+(90+(k%3)*20)+'px;height:'+(90+(k%3)*20)+'px',pane));
  const road=div('road2','top:'+(PH-110)+'px',pane);div('dash','',road);
  const m=mkBit(pane,{scale:MS,body:P.fur});
  const card=div('ncard','width:44px;height:44px;margin:-22px 0 0 -22px;font-size:26px;line-height:34px',pane,P.tag);
  return {pane,trees,road,m,card,P,i};});
 const focus=div('','position:absolute;left:34px;width:1012px;height:352px;border-radius:30px;border:8px solid #f2b632;pointer-events:none',el);
 div('','position:absolute;left:0;top:'+(PANES[2].y+PH+30)+'px;width:1080px;height:'+(1920-PANES[2].y-PH-40)+'px;background:#c3cfa9;border-top:10px solid #a9b88c',el);
 E2.groundProps(el,['env','box','peb'],7);   // props on the ground below the subtitle
 return (t)=>{
  const u=t-S(16).start;
  // the yellow frame steps down the three panes
  const fi=u<.45?0:u<1.3?0:u<2.15?1:2;
  focus.style.top=(PANES[fi].y-6)+'px';
  lanes.forEach(L=>{const P=L.P, d=u*260*P.sp;
   L.trees.forEach((tr,k)=>{let x=((k*170-d*.6)%870+870)%870;tr.style.transform='translateX('+(x-k*170).toFixed(1)+'px)';});
   L.road.firstChild.style.transform='translateX('+(-(d%80)).toFixed(1)+'px)';
   let p=K.compose({x:460+30*Math.sin(u*1.3+L.i),tag:' ',letter:'none'},runCycle(d/30,1),idleP(t,40+L.i));
   const lk=bump(c01((t-lookT(L.i))/.8));p.headTilt=(p.headTilt||0)+14*lk;p.headTurn=(p.headTurn||0)+.4*lk;p.envState=lk>.3?'focus':'';
   p.tailPhase=40+.25*(p.tailPhase||0);
   poseBit(L.m,p,PH-60);
   L.card.style.transform='translate('+(p.x+82*MS).toFixed(1)+'px,'+(PH-60-68*MS).toFixed(1)+'px) scale('+(1+.25*lk).toFixed(3)+')';
  });
 };
});
})();
