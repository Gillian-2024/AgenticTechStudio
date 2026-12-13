(() => {
const {S,W,base,eo,eio,c01,bump}=A;
A.scenes[2]=t=>{const m=base(t),s=S(2),u=eio((t-s.start)/Math.min(.55,s.end-s.start));m.dark=1;m.net=1;m.netScale=1.07+.48*u;m.crown=1;m.crownScale=1.07+.5*u;
 m.peek={x:660-35*eo((t-s.start)/.4),y:1115,pose:{headTurn:-1,eyes:'wide',mouth:'o',headTilt:-8+5*bump((t-W(2,'呢'))/.25),squash:.05}};return m};
})();
