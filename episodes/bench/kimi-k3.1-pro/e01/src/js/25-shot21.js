(() => {
const {S,W,base,setCam,road,gate,bit,posOn,walkPose,eio,eo,bump}=A;
A.scenes[21]=t=>{const m=base(t),s=S(21),u=eio((t-W(21,'信使')+.1)/(W(21,'出发')+.25-W(21,'信使')));setCam(m,1.22,220,1100);m.home=1;m.homeState='normal';m.homeSign=1;m.homeWeb=eo((t-W(21,'刷网'))/.35);
 gate(m,'G1',1,'normal',.35);road(m,'home',1,'normal');const p=posOn({x:35,y:1070},{x:370,y:990},u);bit(m,p.x,p.y,Object.assign(walkPose(u,1),{z:1300,squash:u<.08?.2*bump(u/.08):0}));return m};
})();
