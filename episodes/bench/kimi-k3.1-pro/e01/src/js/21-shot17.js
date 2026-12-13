(() => {
const {S,W,setCam,bit,eo,bump}=A;
A.scenes[17]=t=>{const m=A.scenes[16](S(16).end-.001);m.t=t;setCam(m,.72,650,960);m.internet=.65;m.internetScale=.45;m.internetX=-185;m.qc=eo((t-S(17).vo_start)/.45);m.dim=.28*m.qc;
 Object.keys(m.gates).forEach(k=>m.gates[k].swing=0);bit(m,570,1000,{z:1300,scale:1.05,headTurn:1,headTilt:-12,eyes:'wide',mouth:'o',squash:.12+.05*bump((t-W(17,'机器'))/.35),envShow:1});return m};
})();
