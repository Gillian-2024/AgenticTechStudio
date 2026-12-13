(function(){
/* Bit's reaching arm, drawn as its own layer so it can sit above the prop it holds.
   Two fixed-length bones (shoulder → elbow → hand) solved by IK: the arm never stretches, it bends.
   If the hand target is further than the arm can reach the hand stops short and the caller must
   lean / step Bit closer (see 12-tap.js).
   The layer lives in the scene root and converts world → screen itself, so its box is exactly the frame. */
const {R,div,clamp}=E5;
const L1=112,L2=112;                 // bone lengths in screen px at Bit scale 1.6, camera scale 1
const SHO={x:34,y:-96};               // shoulder in Bit body units
const ARM_SVG='<svg width="1080" height="1920" viewBox="0 0 1080 1920" style="position:absolute;left:0;top:0;pointer-events:none">'+
 '<path class="au" stroke="#3b2a5e" fill="none" stroke-linecap="round"/>'+
 '<path class="af" stroke="#c7bfd6" fill="none" stroke-linecap="round"/>'+
 '<path class="bu" stroke="#3b2a5e" fill="none" stroke-linecap="round"/>'+
 '<path class="bf" stroke="#c7bfd6" fill="none" stroke-linecap="round"/>'+
 '<circle class="hd" fill="#c7bfd6" stroke="#3b2a5e"/></svg>';
function mkArm(parent){const el=div('','position:absolute;left:0;top:0;width:1080px;height:1920px;pointer-events:none',parent,ARM_SVG);
 const q=s=>el.querySelector(s);
 return {el,au:q('.au'),af:q('.af'),bu:q('.bu'),bf:q('.bf'),hd:q('.hd')};}
/* shoulder position in world coordinates for a given pose (mirrors MouseRig.pose's body transform) */
function shoulderOf(m,p,x,gy,dir){
 const sq=clamp(p.squash||0,-1,1),sy=1-.3*sq,sx=Math.pow(sy,-.5),a=(p.lean||0)*Math.PI/180;
 const bx=SHO.x*sx,by=SHO.y*sy,ux=bx*Math.cos(a)-by*Math.sin(a),uy=bx*Math.sin(a)+by*Math.cos(a)+(p.y||0);
 const s=m.s;
 return {x:x+dir*ux*s,y:gy+uy*s};
}
/* draw the arm so the hand centre lands on world (hx,hy). cam = {tx,ty,s}. Returns the hand point reached. */
function armTo(arm,m,p,x,gy,dir,hx,hy,op,cam){
 const s=cam?cam.s:1,tx=cam?cam.tx:0,ty=cam?cam.ty:0;
 const Aw=shoulderOf(m,p,x,gy,dir);
 const A={x:Aw.x*s+tx,y:Aw.y*s+ty},B={x:hx*s+tx,y:hy*s+ty};
 const dx=B.x-A.x,dy=B.y-A.y,d=Math.hypot(dx,dy)||1,l1=L1*s,l2=L2*s;
 const dmax=l1+l2-2,dmin=Math.abs(l1-l2)+2,dd=clamp(d,dmin,dmax);
 const base=Math.atan2(dy,dx),al=Math.acos(clamp((l1*l1+dd*dd-l2*l2)/(2*l1*dd),-1,1));
 /* elbow hangs below the shoulder→hand line (screen y grows downward), mirrored for dir<0 */
 const sgn=dir>0?1:-1,E={x:A.x+l1*Math.cos(base+sgn*al),y:A.y+l1*Math.sin(base+sgn*al)};
 const H={x:A.x+dx/d*dd,y:A.y+dy/d*dd};
 const f=n=>n.toFixed(1);
 arm.au.setAttribute('d','M'+f(A.x)+' '+f(A.y)+' L'+f(E.x)+' '+f(E.y));
 arm.af.setAttribute('d','M'+f(A.x)+' '+f(A.y)+' L'+f(E.x)+' '+f(E.y));
 arm.bu.setAttribute('d','M'+f(E.x)+' '+f(E.y)+' L'+f(H.x)+' '+f(H.y));
 arm.bf.setAttribute('d','M'+f(E.x)+' '+f(E.y)+' L'+f(H.x)+' '+f(H.y));
 arm.au.setAttribute('stroke-width',f(36*s));arm.af.setAttribute('stroke-width',f(25*s));
 arm.bu.setAttribute('stroke-width',f(31*s));arm.bf.setAttribute('stroke-width',f(20*s));
 arm.hd.setAttribute('cx',f(H.x));arm.hd.setAttribute('cy',f(H.y));arm.hd.setAttribute('r',f(19*s));arm.hd.setAttribute('stroke-width',f(5*s));
 const o=op==null?1:op;
 arm.el.hidden=!(o>=.01);arm.el.style.opacity=o<1?o.toFixed(3):'';
 arm.el.setAttribute('data-bones',l1.toFixed(2)+','+l2.toFixed(2));
 return H;
}
Object.assign(E5,{mkArm,armTo,shoulderOf,ARM_L1:L1,ARM_L2:L2});
})();
