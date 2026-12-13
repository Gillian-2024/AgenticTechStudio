(() => {
const {S,W,bit,eo,eio,bump}=A;
A.scenes[18]=t=>{const m=A.scenes[17](S(17).end-.001);m.t=t;m.qc=1;m.qGone=eio((t-W(18,'没有')-.06)/.55);m.dim=.28*(1-m.qGone);m.centerCard=eo((t-W(18,'没有')-.15)/.3);m.internet=0;
 Object.values(m.gates).forEach((g,i)=>{g.state='normal';g.swing=(i%2?-.7:.8)*eio((t-W(18,'没有')-.12-i*.025)/.45)});bit(m,570,1000,{z:1300,scale:1.05,headTurn:1,eyes:'happy',mouth:'smile',squash:.16*bump((t-W(18,'没有'))/.4)});return m};
})();
