/* ---- build ---- */
const world=$('world'), fg=$('fg');
const home=mount(K.castle.svg('home',{kind:'home',scale:1.5}),world);
const bitSh=div('shadow',null,null,fg);
const bitHost=div('host','top:0',null,fg);
const bit=mount(K.bit.svg('bit',{scale:1,body:'#c7bfd6'}),bitHost);
const hand=bit.querySelector('[data-part="hand"]');
// small work hat for the last shot
const hat=div('', 'position:absolute;left:0;top:0;width:0;height:0',
 '<svg width="1" height="1" style="overflow:visible;position:absolute"><g stroke="#3b2a5e" stroke-width="6" stroke-linejoin="round"><path d="M-62 0 Q-60 -70 0 -74 Q60 -70 62 0 Z" fill="#f2b632"/><rect x="-84" y="-6" width="168" height="18" rx="9" fill="#f2b632"/><path d="M0 -74 V-6" fill="none"/></g></svg>',fg);
const cover=$('cover'), album=$('album'), flip=$('flip'), clip=$('clip'), ftag=$('ftag'), card=$('card'), frame=$('frame');
// rings on the album spine
[180,420,660].forEach(x=>div('ringc','left:'+x+'px',null,album));
['left:-30px;top:-14px;transform:rotate(-28deg)','right:-30px;top:-14px;transform:rotate(28deg)'].forEach(c=>div('tape',c,null,frame));
function cardHTML(pg){
 if(pg.two)return '<div class="two">'+pg.two.map((a,i)=>'<div style="background:'+(i?'#fff1c7':'#d7f0d9')+'"><h2>'+a[0]+'</h2><p>'+a[1]+'</p></div>').join('')+'</div>';
 return '<h2>'+pg.h+'</h2><p>'+pg.p+'</p>'+(pg.q?'<div id="cardq">'+pg.q.map(s=>'<span>'+s+'</span>').join('')+'</div>':'');
}
// quiz
const quiz=$('quiz'), qmark=quiz.querySelector('#qmark b'), qdots=[...quiz.querySelectorAll('.qd')], qtext=$('qtext');
// 3x3 grid
const grid=$('grid');
const gc=PAGES.map((pg,i)=>{const c=i%3,r=(i/3)|0;const d=div('gc','left:'+(60+c*282)+'px;top:'+(300+r*328)+'px',
 '<img src="'+src(pg.clip,15)+'" alt=""><em>'+(i+1)+'</em><h3>'+pg.g[0]+'</h3><p>'+pg.g[1]+'</p>',grid);return d;});
