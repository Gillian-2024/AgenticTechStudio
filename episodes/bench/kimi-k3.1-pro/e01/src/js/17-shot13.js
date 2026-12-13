(() => {
const {S,base,setCam,road,gate,village,bit,posOn,walkPose,eio,c01,lerp,bump}=A;
A.scenes[13]=t=>{const m=base(t),s=S(13),u=c01((t-s.start-.12)/(s.end-s.start-.22));setCam(m,1.12,540,lerp(900,650,eio(u)));m.home=1;m.homeState='normal';m.homeDevices=['ok','ok','normal'];
 village(m,'CO',1,'normal');village(m,'SC',1,'gray');m.flags.CO=1;road(m,'home',1,'normal');road(m,'company',1,'focus');road(m,'spur',1,'gray');gate(m,'G1',1,'focus',eio((t-s.start-.16)/.4));
 const p=u<.52?posOn({x:430,y:950},{x:540,y:835},u/.52):posOn({x:540,y:835},{x:555,y:590},(u-.52)/.48);
 bit(m,p.x,p.y,Object.assign(walkPose(u,1),{z:1300,squash:u>.96?.18*bump((u-.96)/.04):0}));return m};
})();
