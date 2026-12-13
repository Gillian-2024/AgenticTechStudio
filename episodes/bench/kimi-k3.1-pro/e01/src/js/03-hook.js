(() => {
const {K,C,$,c01,eio,lerp}=A,net=$('net'),ctx=net.getContext('2d'),NN=[],NS=82;
for(let j=-1;j<=25;j++)for(let i=-1;i<=14;i++)NN.push({i,j,x:i*NS+12+(j%2)*NS/2,y:j*NS-20});
const idx={};NN.forEach((n,q)=>idx[n.i+','+n.j]=q);
const peek=document.createElement('div');peek.innerHTML=K.bit.svg('peekBit',{scale:.82,body:'#c7bfd6'});$('peek').appendChild(peek.firstChild);const peekEl=$('peekBit');
function drawNet(m){
 ctx.clearRect(0,0,1080,1920);if(m.net<.01){net.hidden=true;return}net.hidden=false;
 const z=m.netScale||1,fx=m.netFx==null?540:m.netFx,fy=m.netFy==null?960:m.netFy;
 const P=NN.map(n=>({x:(n.x+5*Math.sin(m.t*1.7+n.j*.6)-fx)*z+540,y:(n.y+6*Math.sin(m.t*1.3+n.i*.7)-fy)*z+960}));
 ctx.globalAlpha=m.net;ctx.lineWidth=3*z;ctx.strokeStyle='rgba(140,170,215,.75)';ctx.shadowColor='rgba(120,170,255,.8)';ctx.shadowBlur=10;ctx.beginPath();
 NN.forEach((n,q)=>{[[1,0],[0,1],[n.j%2?1:0,1]].forEach(([di,dj])=>{const r=idx[(n.i+di)+','+(n.j+dj)];if(r==null)return;ctx.moveTo(P[q].x,P[q].y);ctx.lineTo(P[r].x,P[r].y)})});ctx.stroke();
 // A deceptive central hierarchy: sparse spokes all terminate at the crowned node.
 ctx.strokeStyle='rgba(242,182,50,.52)';ctx.lineWidth=4*z;ctx.beginPath();NN.filter((n,q)=>q%17===0).forEach(n=>{const p=P[NN.indexOf(n)];ctx.moveTo(p.x,p.y);ctx.lineTo((540-fx)*z+540,(960-fy)*z+960)});ctx.stroke();
 ctx.shadowBlur=14;ctx.fillStyle='rgba(190,210,240,.95)';NN.forEach((n,q)=>{ctx.beginPath();ctx.arc(P[q].x,P[q].y,5*z,0,6.283);ctx.fill()});ctx.globalAlpha=1;ctx.shadowBlur=0;
}
function drawHook(m){
 drawNet(m);const d=1-m.dark;$('dark').style.opacity=m.dark.toFixed(3);$('dark').hidden=m.dark<.01;
 const ch=$('crownHook');ch.hidden=m.crown<.01;if(!ch.hidden){ch.style.opacity=m.crown.toFixed(3);ch.style.transform='scale('+(m.crownScale||1).toFixed(3)+') rotate('+(m.crownRot||0)+'deg)'}
 const pk=$('peek');pk.hidden=!m.peek;if(m.peek){const p=m.peek;K.bit.pose(peekEl,Object.assign({x:p.x,y:p.y,tag:' '},p.pose||{}));pk.style.display='';pkElFix()}
}
function pkElFix(){peekEl.querySelectorAll('[data-eye]').forEach(e=>e.style.display=e.getAttribute('opacity')==='0'?'none':'')}
A.drawHook=drawHook;
})();
