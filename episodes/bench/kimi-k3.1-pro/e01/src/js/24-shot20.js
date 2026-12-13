(() => {
const {S,W,setCam,bit,eo}=A;
A.scenes[20]=t=>{const m=A.scenes[15](S(15).end-.001);m.t=t;setCam(m,.52,800,1120);m.bit.vis=false;m.homeState=t>=W(20,'村')?'focus':'normal';
 if(m.villages.CO)m.villages.CO.state=t>=W(20,'村里')?'focus':'normal';
 [['G1','门管'],['G2','门管'],['G3','相连']].forEach(([g,w],i)=>{if(m.gates[g]){const on=t>=W(20,w)+(i===1?.18:0);m.gates[g].state=on?'focus':'normal';m.gates[g].swing=on?.75:0}});
 bit(m,240,1080,{z:1300,headTurn:1,eyes:'happy'});return m};
})();
