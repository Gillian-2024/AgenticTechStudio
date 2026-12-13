(function(){
/* the shelf with the three booklets: one object that stays the same in shots 5, 7, 10, 12, 13, 15, 16.
   tier 0 (top) 擦桌子 · tier 1 烧水 · tier 2 (bottom, at Bit's chest height) 做三明治 */
const {div,shelf,booklet,put,PROP_SVG}=E5;
const SH={x:400,y:540,w:560,h:760,rows:3};
const BK={w:200,h:240,x:580};
const PROPX=840;
const tierY=i=>SH.y+40+((SH.h-40)/SH.rows)*(i+1)-18-BK.h/2+2;   // centre y of a booklet standing on tier i
const SHNAMES=['擦桌子','烧水','做三明治'];
const HOME=i=>({x:BK.x,y:tierY(i)});
function mkShelf(el){
 const sh=shelf(el,SH);
 div('prop','left:'+PROPX+'px;top:'+(tierY(0)-52)+'px',el,PROP_SVG.jar);
 div('prop','left:'+PROPX+'px;top:'+(tierY(1)-52)+'px',el,PROP_SVG.cup);
 const bk=SHNAMES.map(n=>booklet(el,{w:BK.w,h:BK.h,name:n,pages:true}));
 /* inside every booklet: a few step cards, drawn as bars (no real text, so nothing can be read as a label) */
 bk.forEach(b=>{for(let i=0;i<5;i++){const y=20+i*38;
  div('','position:absolute;left:10px;top:'+y+'px;width:156px;height:30px;border-radius:7px;background:#fffaf0;border:4px solid #3b2a5e',b.pages);
  div('','position:absolute;left:20px;top:'+(y+10)+'px;width:96px;height:8px;border-radius:4px;background:#6f42c1',b.pages);}});
 /* every booklet gets a soft yellow outline that scenes can pulse */
 const hl=bk.map(b=>{const d=div('hilite','width:'+(BK.w+16)+'px;height:'+(BK.h+16)+'px;margin:'+(-(BK.h+16)/2)+'px 0 0 '+(-(BK.w+16)/2)+'px',el);d.style.opacity='0';return d;});
 return {sh,bk,hl,home:HOME,tierY,
  /* park booklet i at its home (or at an explicit x,y) */
  place(i,x,y,o){put(bk[i].el,x==null?HOME(i).x:x,y==null?HOME(i).y:y,o);},
  glow(i,k){hl[i].style.opacity=k<=.01?'0':k.toFixed(3);if(k>.01)hl[i].style.transform='translate('+HOME(i).x+'px,'+HOME(i).y+'px) scale('+(1+.04*k).toFixed(3)+')';}};
}
Object.assign(E5,{SH,BK,tierY,SHNAMES,SHHOME:HOME,mkShelf});
})();
