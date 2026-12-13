(() => {
const {S,W,base,setCam,road,gate,village,bit,eio,eo}=A;
A.scenes[9]=t=>{const m=base(t),s=S(9),k=eio((t-s.start-.1)/.65);setCam(m,.78,380,810);m.home=1;m.homeState='normal';m.homeDevices=['ok','ok','normal'];m.homeSign=1;
 village(m,'CO',k,'normal');village(m,'SC',.8,'gray');m.flags.CO=k;m.officeLabel=eo((t-W(9,'公司')+.04)/.3);gate(m,'G1',1,'gray',0);road(m,'home',1,'normal');road(m,'spur',1,'gray');road(m,'company',k,'gray');
 bit(m,210,1070,{z:1300,headTurn:1,headTilt:-10,eyes:'wide'});return m};
})();
