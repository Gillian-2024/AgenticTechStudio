(() => {
const {S,base,setCam,road,gate,bit,eio,lerp,bump}=A;
A.scenes[8]=t=>{const m=base(t),s=S(8),u=eio((t-s.start)/(s.end-s.start));setCam(m,1.28,lerp(180,285,u),1110);m.home=1;m.homeState='normal';m.homeSign=1;m.homeDevices=[ 'ok','ok','normal'];gate(m,'G1',1,'gray',0);road(m,'home',1,'gray');
 const w=bump((t-s.start-.25)/.7);bit(m,210,1070,{z:1300,headTurn:-1,eyes:'happy',mouth:'smile',headTilt:-8*w,lean:-5*w,tailPhase:35*w});return m};
})();
