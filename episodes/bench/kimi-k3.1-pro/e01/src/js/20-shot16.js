(() => {
const {S,W,eio,eo,lerp}=A;
A.scenes[16]=t=>{const m=A.scenes[15](S(15).end-.001);m.t=t;m.bit.highlight=false;const flash=.5+.5*Math.sin(Math.PI*A.c01((t-W(16,'这'))/.65));
 Object.keys(m.villages).forEach(k=>{if(m.villages[k].scale>.5)m.villages[k].state=t<W(16,'互联网')?'focus':'normal'});m.homeState=t<W(16,'互联网')?'focus':'normal';m.homeRing=flash;
 m.internet=eo((t-W(16,'互联网')+.06)/.28);const u=eio((t-W(16,'互联网')-.45)/.5);m.internetScale=lerp(1,.45,u);m.internetX=lerp(0,-185,u);return m};
})();
