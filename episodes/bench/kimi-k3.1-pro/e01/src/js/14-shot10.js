(() => {
const {S,W,base,setCam,road,gate,village,eio,eo,bump}=A;
A.scenes[10]=t=>{const m=base(t),s=S(10),u=eio((t-W(10,'不同')+.05)/.35);setCam(m,.78,380,810);m.home=1;m.homeState=t>=W(10,'不同')?'focus':'normal';m.homeDevices=['ok','ok','normal'];m.homeSign=1;
 village(m,'CO',1,t>=W(10,'小网')?'focus':'normal');village(m,'SC',.8,'gray');m.flags.CO=1;m.flagRot=8*Math.sin((t-W(10,'各'))*8)*bump((t-W(10,'各'))/1.0);m.officeLabel=1;
 gate(m,'G1',1,'gray',0);road(m,'home',1,'normal');road(m,'spur',1,'gray');road(m,'company',1,'gray');return m};
})();
