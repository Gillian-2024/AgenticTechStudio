(() => {
const {S,base,setCam,road,gate,village,posOn,walkPose,c01,eio,lerp}=A,D=A.world;
A.scenes[19]=t=>{const m=A.scenes[18](S(18).end-.001),s=S(19);m.t=t;setCam(m,.58,800,1100);m.bit.vis=false;m.qc=0;m.centerCard=1;
 const routes=[[D.H,D.G1,D.SC],[D.CO,D.G1,D.SC],[D.SC,D.G2,D.VR]];
 routes.forEach((r,i)=>{const u=c01((t-s.start-i*.12)/1.25),p=u<.55?posOn(r[0],r[1],u/.55):posOn(r[1],r[2],(u-.55)/.45);
  m.train[i]=Object.assign({vis:true,x:p.x,y:p.y},walkPose(u,1));const gid=i===2?'G2':'G1';if(m.gates[gid]){m.gates[gid].state=u>.25&&u<.85?'focus':'normal';m.gates[gid].swing=.8}});
 ['home','company','spur','middle'].forEach(r=>road(m,r,1,'focus'));return m};
})();
