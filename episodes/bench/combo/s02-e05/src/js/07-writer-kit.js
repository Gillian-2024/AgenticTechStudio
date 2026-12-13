(function(){
/* the writer's hand (the programmer): a hand plus a two-segment sleeve that always leaves the frame at the
   right edge. Origin of the hand = fingertip. Never a face, never a body.
   The arm is two fixed-width segments with an elbow, so it reads as an arm rather than a bar.
   Both layers live in the scene root and convert world → screen themselves, so their boxes are exactly the frame. */
const {div,clamp,edgePt}=E5;
const HAND2='<svg width="150" height="170" viewBox="-75 -170 150 170" style="overflow:visible;position:absolute;left:-75px;top:-170px">'+
 '<path d="M-38 -26 Q-56 -84 -30 -128 L-32 -152 L60 -152 L58 -118 Q72 -66 42 -18 Q12 12 -20 -8 Z" fill="#f2c9a0" stroke="#3b2a5e" stroke-width="7" stroke-linejoin="round"/>'+
 '<path d="M-34 -54 Q-82 -66 -78 -108 Q-72 -140 -30 -126" fill="#f2c9a0" stroke="#3b2a5e" stroke-width="7" stroke-linejoin="round"/>'+
 '<path d="M-6 -20 Q6 -40 22 -30" stroke="#3b2a5e" stroke-width="5" fill="none" stroke-linecap="round" opacity=".5"/></svg>';
const ARM2='<svg width="1080" height="1920" viewBox="0 0 1080 1920" style="position:absolute;left:0;top:0;pointer-events:none">'+
 '<path class="uu" stroke="#3b2a5e" fill="none" stroke-linecap="round"/>'+
 '<path class="uf" stroke="#7fa9d0" fill="none" stroke-linecap="round"/>'+
 '<path class="fu" stroke="#3b2a5e" fill="none" stroke-linecap="round"/>'+
 '<path class="ff" stroke="#8fb7d9" fill="none" stroke-linecap="round"/></svg>';
const SHO={x:1060,y:-360};            // the shoulder relative to the fingertip: the arm is a rigid shape that travels with the hand
const TH=45*Math.PI/180;              // hand tilt: the arm comes in from the right, slightly from above
const WRIST={x:107,y:-107};           // wrist offset from the fingertip in screen px at scale 1
function mkWriter(parent){
 const arm=div('','position:absolute;left:0;top:0;width:1080px;height:1920px;pointer-events:none',parent,ARM2),q=s=>arm.querySelector(s);
 const hand=div('hand','',parent,HAND2);
 const A={arm,hand,uu:q('.uu'),uf:q('.uf'),fu:q('.fu'),ff:q('.ff')};
 /* place the fingertip at world (hx,hy); cam = {tx,ty,s}; op fades the whole thing */
 A.set=function(hx,hy,op,cam){const s=cam?cam.s:1,tx=cam?cam.tx:0,ty=cam?cam.ty:0,o=op==null?1:op;
  const X=hx*s+tx,Y=hy*s+ty,vis=o>=.01&&isFinite(X)&&isFinite(Y);
  arm.hidden=!vis;hand.hidden=!vis;if(!vis)return;
  arm.style.opacity=hand.style.opacity=o<1?o.toFixed(3):'';
  hand.style.transform='translate('+X.toFixed(1)+'px,'+Y.toFixed(1)+'px) rotate('+(TH*180/Math.PI).toFixed(2)+'deg) scale('+s.toFixed(4)+')';
  const wx=X+WRIST.x*s,wy=Y+WRIST.y*s,ox=X+SHO.x*s,oy=Y+SHO.y*s;
  const dx=ox-wx,dy=oy-wy,len=Math.hypot(dx,dy)||1,nx=-dy/len,ny=dx/len;
  const ex=wx+dx*.46+nx*70*s,ey=wy+dy*.46+ny*70*s;       // elbow: always the same offset from the wrist (no stretch)
  const e1=edgePt(wx,wy,ex,ey),e2=edgePt(ex,ey,ox,oy),f=n=>n.toFixed(1);   // both segments are cut where they leave the frame
  A.fu.setAttribute('d','M'+f(wx)+' '+f(wy)+' L'+f(e1.x)+' '+f(e1.y));
  A.ff.setAttribute('d','M'+f(wx)+' '+f(wy)+' L'+f(e1.x)+' '+f(e1.y));
  A.uu.setAttribute('d','M'+f(ex)+' '+f(ey)+' L'+f(e2.x)+' '+f(e2.y));
  A.uf.setAttribute('d','M'+f(ex)+' '+f(ey)+' L'+f(e2.x)+' '+f(e2.y));
  A.uu.setAttribute('stroke-width',f(112*s));A.uf.setAttribute('stroke-width',f(98*s));
  A.fu.setAttribute('stroke-width',f(94*s));A.ff.setAttribute('stroke-width',f(80*s));
  arm.setAttribute('data-bones',Math.hypot(ex-wx,ey-wy).toFixed(2)+','+Math.hypot(ox-ex,oy-ey).toFixed(2));
 };
 return A;
}
Object.assign(E5,{mkWriter});
})();
