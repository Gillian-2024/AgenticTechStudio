(() => {
const {S,W,base,setCam,road,gate,village,bit,eio,eo,bump,win}=A;
A.scenes[12]=t=>{const m=base(t),s=S(12),turn=eio((t-W(12,'门')+.08)/.6);setCam(m,1.25,540,860);m.home=.8;m.homeState='gray';m.flags.CO=1;m.gateSign=1;
 village(m,'CO',1,'gray');village(m,'SC',1,'gray');['home','spur','company'].forEach(r=>road(m,r,1,'gray'));
 gate(m,'G1',1,t>=W(12,'门')-.18?'focus':'gray',turn*.85);m.gateLabel=win(t,W(12,'路由器')-.08,s.end-.12,.18);
 bit(m,300,900,{z:1300,headTurn:1,eyes:'wide',mouth:t>=W(12,'路由器')?'smile':'o',headTilt:-8+5*bump((t-W(12,'路由器'))/.4)});return m};
})();
