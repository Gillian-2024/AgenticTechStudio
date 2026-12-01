(function(){
/* scene F (shot 14): three stacked panes, one mouse per lane, each runs its own path; they can't see each other,
   just glance down at their own number */
const {S,T,K,div,scene,eio,eo,bump,c01,lerp,mkBit,poseBit,runCycle,idleP,FURS,BIT_FUR,XF}=E2;
const PANES=[{y:240,tag:'1',fur:FURS[1],sp:1.0,bg:'#c3cfa9'},{y:620,tag:'27',fur:BIT_FUR,sp:.82,bg:'#d5dfbd'},{y:1000,tag:'5',fur:FURS[5],sp:.9,bg:'#e6d8ae'}];
const PH=340;
scene('sF',[[S(14).start,S(15).start+XF,XF]],el=>{
 div('', 'position:absolute;left:0;top:0;width:1080px;height:1920px;background:#f8ecd6',el);
 const lanes=PANES.map((P,i)=>{
  const pane=div('pane','top:'+P.y+'px;height:'+PH+'px;background:'+P.bg,el);
  const sky=div('', 'position:absolute;left:0;top:0;width:1000px;height:200px;background:linear-gradient(180deg,#dfeaf3,'+P.bg+')',pane);
  const trees=[...Array(8)].map((_,k)=>div('tree','left:'+(k*170)+'px;top:'+(90+(k%2)*30)+'px;width:'+(90+(k%3)*20)+'px;height:'+(90+(k%3)*20)+'px',pane));
  const road=div('road2','top:'+(PH-110)+'px',pane);div('dash','',road);
  const m=mkBit(pane,{scale:.78,body:P.fur});
  return {pane,trees,road,m,P,i};});
 // the bottom of the frame: grass continues
 div('', 'position:absolute;left:0;top:'+(PANES[2].y+PH+30)+'px;width:1080px;height:'+(1920-PANES[2].y-PH-40)+'px;background:#c3cfa9;border-top:10px solid #a9b88c',el);
 return (t)=>{
  const u=t-S(14).start;
  lanes.forEach(L=>{const P=L.P, d=u*260*P.sp;
   // scroll the world, keep the mouse near x=500 in its pane
   L.trees.forEach((tr,k)=>{let x=((k*170-d*.6)%1360+1360)%1360-180;tr.style.transform='translateX('+(x-k*170).toFixed(1)+'px)';});
   L.road.firstChild.style.transform='translateX('+(-(d%80)).toFixed(1)+'px)';
   let p=K.compose({x:460+30*Math.sin(u*1.3+L.i),tag:P.tag,letter:'none'},runCycle(d/30,1),idleP(t,40+L.i));
   const lk=bump(c01((t-T.look14+L.i*.15)/.8));p.headTilt=(p.headTilt||0)+14*lk;p.headTurn=(p.headTurn||0)+.4*lk;p.envState=lk>.3?'focus':'';
   poseBit(L.m,p,PH-60);});
 };
});
})();
