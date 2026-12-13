(() => {
const {S,W,base,setCam,road,gate,village,bit,posOn,walkPose,eio,bump}=A;
A.scenes[11]=t=>{const m=base(t),s=S(11),u=eio((t-s.start-.25)/(W(11,'村')-s.start-.25));setCam(m,.98,390,1000);m.home=1;m.homeState='normal';m.homeSign=1;m.homeDevices=['ok','ok','normal'];
 village(m,'CO',1,'normal');village(m,'SC',.8,'gray');m.flags.CO=1;m.officeLabel=1;gate(m,'G1',1,'gray',0);road(m,'home',1,'normal');road(m,'company',.32,'gray');road(m,'spur',.2,'gray');
 const p=posOn({x:210,y:1070},{x:440,y:970},u),moving=u<1;bit(m,p.x,p.y,Object.assign(moving?walkPose(u,1):{headTurn:1,eyes:'wide',headTilt:-8,squash:.08*bump((t-W(11,'村'))/.3)},{z:1300}));return m};
})();
