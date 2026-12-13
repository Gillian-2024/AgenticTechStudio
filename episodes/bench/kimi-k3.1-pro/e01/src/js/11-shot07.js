(() => {
const {S,W,base,setCam,road,gate,bit,posOn,walkPose,eio,bump}=A;
A.scenes[7]=t=>{const m=base(t),s=S(7),u=eio((t-s.start-.28)/(W(7,'互通')-s.start-.28));setCam(m,1.28,180,1110);m.home=1;m.homeState='normal';m.homeSign=1;
 m.homeDevices[0]=t>=W(7,'设备')?'ok':'normal';m.homeDevices[1]=t>=W(7,'互通')?'ok':'normal';gate(m,'G1',1,'gray',0);road(m,'home',1,'gray');
 const p=posOn({x:20,y:1070},{x:210,y:1070},u);bit(m,p.x,p.y,Object.assign(walkPose(u,1),{z:1300},u>=1?{squash:.2*bump((t-W(7,'互通'))/.35),eyes:'happy',headTurn:1}:{}));return m};
})();
