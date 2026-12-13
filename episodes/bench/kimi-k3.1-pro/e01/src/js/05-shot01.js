(() => {
const {S,W,base,eo,eio,c01}=A;
A.scenes[1]=t=>{const m=base(t),s=S(1);m.dark=1;m.net=eo((t-s.start-.12)/.55);m.netScale=1+.07*c01((t-s.start)/(s.end-s.start));
 m.crown=eo((t-s.start-.2)/.45);m.crownScale=.7+.3*eo((t-s.start-.2)/.45)+.08*Math.sin(Math.PI*c01((t-W(1,'不是'))/.35));return m};
})();
