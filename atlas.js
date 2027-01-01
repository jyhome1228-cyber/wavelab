(()=>{
function net(canvas,i){
const ctx=canvas.getContext('2d'),cuts=[],folds=[],holes=[];
function poly(...v){cuts.push(v)}
function rect(x,y,w,h){poly(x,y,x+w,y,x+w,y+h,x,y+h)}
function fold(x,y,X,Y){folds.push([x,y,X,Y])}
function slot(x,y,w,h){holes.push([x-w/2,y-h/2,w,h])}
function flap(x,y,w,h,k=4){
 poly(x,y,x+w,y,x+w-k,y+h,x+k,y+h);fold(x,y,x+w,y)
}
function tray(x,y,w,d,h,tab=true,double=false){
 rect(x,y,w,d);
 for(let s of [-1,1]){
 let a=x+(s>0?w:0),b=y+(s>0?d:0);
 rect(a,y,s*h,d);fold(a,y,a,y+d);
 rect(x,b,w,s*h);fold(x,b,x+w,b);
 if(tab)for(let t of [y,y+d])flap(Math.min(a,a+s*h),t,h,(t===y?-1:1)*h*.75,2)
 if(double){
 rect(a+s*h,y,s*h,d);fold(a+s*h,y,a+s*h,y+d);
 rect(x,b+s*h,w,s*h);fold(x,b+s*h,x+w,b+s*h)
 }
 }
}
function wrap(x,y,w,d,h,glue=true){
 let p=x;
 for(let v of [w,d,w,d]){rect(p,y,v,h);if(p>x)fold(p,y,p,y+h);p+=v}
 if(glue){poly(p,y,p+11,y+5,p+11,y+h-5,p,y+h);fold(p,y,p,y+h)}
}
if([0,1,2,7,8,9,13,15,16,17,18,19,25].includes(i)){
 const [w,d,h]=({0:[65,44,104],1:[74,58,77],2:[55,42,111],7:[100,62,74],8:[95,60,110],9:[75,35,92],13:[126,59,67],15:[86,43,101],16:[117,82,64],17:[125,65,80],18:[132,62,83],19:[117,69,77],25:[100,37,97]})[i];
 wrap(0,0,w,d,h);
 for(const x of [0,w+d]){
 if([7,19].includes(i)){
 const r=d*.707;rect(x,-r,w,r);fold(x,0,x+w,0);flap(x,-r,w,-22);
 if(i===19)slot(x+w/2,-r-11,43,8);else for(let f of [.31,.69])slot(x+w*f,-r-11,4,4)
 }else if([15,25].includes(i)){
 flap(x,0,w,-17,1);for(let f of [.26,.74])slot(x+w*f,10,4,4)
 }else if(i===16){flap(x,0,w,-d/2,1)}
 else if(i==9&&x>0){flap(x,0,w,-30);slot(x+w/2,-17,26,6)}
 else if(x===(i<3?w+d:0)){
 flap(x,0,w,-d,0);flap(x,-d,w,-13,5);
 if([13,18].includes(i))for(let k of [.3,.7])slot(x+w*k,-d/2,11,4)
 }
 if(i===1){
 let l=d*.62;poly(x,h,x+w,h,x+w-5,h+l,x+w*.67,h+l,x+w*.67,h+l-10,x+w*.33,h+l-10,x+w*.33,h+l,x+5,h+l);fold(x,h,x+w,h)
 }else if(i===2){
 flap(x,h,w,d*.65,1);fold(x,h,x+d*.65,h+d*.65)
 }else if([0,8,9,17].includes(i)){
 if(x===(i===0?w+d:0)){flap(x,h,w,d,0);flap(x,h+d,w,13)}
 }else flap(x,h,w,d*.54,1)
 }
 for(let x of [w,2*w+d]){
 if([7,19].includes(i)){poly(x,0,x+d,0,x+d/2,-d*.5);fold(x,0,x+d,0)}
 else if([15,25].includes(i)){fold(x+d/2,0,x+d/2,h);fold(x,h,x+d/2,h-d/2);fold(x+d/2,h-d/2,x+d,h)}
 else flap(x,0,d,-d*.48,4);
 flap(x,h,d,d*.49,4);
 if(i===2)fold(x,h,x+d*.49,h+d*.49)
 }
 if(i===8)slot(w*.5,h*.43,w*.72,h*.57)
}else if([6,10,12,20,24].includes(i)){
 let w=i===10?150:118,d=82,h=[6,10,12].includes(i)?(i===10?24:i===6?39:52):45;
 if(i===20||i===24){
 tray(0,0,w,d,h,false);let y=d+h+16;
 rect(0,y,w,d);rect(0,y+d,w,h);rect(0,y+d+h,w,d);
 fold(0,y+d,w,y+d);fold(0,y+d+h,w,y+d+h);
 if(i===24){rect(0,y+2*d+h,w,h);fold(0,y+2*d+h,w,y+2*d+h);for(let k of [.2,.8])slot(w*k,y+2*d+1.5*h,6,6)}
 }else{
 tray(0,0,w,d,h,false);rect(0,-h-d,w,d);fold(0,-h,w,-h);flap(0,-h-d,w,-h*.8)
 for(const k of [-1,1]){
 let x=k<0?0:w;rect(x,-h-d,k*h*.65,d);fold(x,-h-d,x,-h);
 if(i!==10){rect(x+k*h,0,k*h,d);fold(x+k*h,0,x+k*h,d);slot(x-k*3,d/2,2,23)}
 for(let t of [0,d])flap(k<0?-h:w,t,h,t===0?-h*.62:h*.62)
 }
 if(i===10)for(let t of [0,1])rect(w+h+12+t*24,0,18,d)
 }
}else if([5,11,23].includes(i)){
 tray(0,0,118,82,40,i!==23);wrap(-40,140,85,43,i===5?87:104,i!==23);
 if(i===11)slot(59,103,18,5);if(i===23)slot(59,103,26,8)
}else{
 let h=({3:36,4:33,14:50,21:47,22:62})[i],rigid=i>19;
 tray(0,0,118,82,h,!rigid,i===4);
 let x=118+(i===4?2*h:h)+(i===4?60:43);
 tray(x,0,122,86,23,!rigid,i===4);
 if(i===22)tray(x,135,110,74,13,false)
}
canvas.geometry={cuts,holes,i};
let pts=cuts.flat(),xs=pts.filter((_,j)=>!(j%2)),ys=pts.filter((_,j)=>j%2),x=Math.min(...xs),y=Math.min(...ys),w=Math.max(...xs)-x,h=Math.max(...ys)-y;
let k=Math.min(1040/w,725/h);ctx.translate(600-(x+w/2)*k,450-(y+h/2)*k);ctx.scale(k,k);
ctx.lineWidth=3/k;ctx.lineJoin='round';ctx.strokeStyle='#39334e';
function draw(p,fill){ctx.beginPath();ctx.moveTo(p[0],p[1]);for(let j=2;j<p.length;j+=2)ctx.lineTo(p[j],p[j+1]);if(fill){ctx.closePath();ctx.fill()}ctx.stroke()}
cuts.forEach((p,j)=>{ctx.fillStyle=j===0?'#e4defe':'#fff';draw(p,true)});
ctx.fillStyle='#f7f7fc';for(const q of holes){ctx.beginPath();ctx.roundRect(...q,Math.min(q[3]*.4,4));ctx.fill();ctx.stroke()}
ctx.strokeStyle='#fff';ctx.lineWidth=5/k;folds.forEach(p=>draw(p,false));ctx.lineWidth=3/k;ctx.strokeStyle='#6446ed';ctx.setLineDash([11/k,7/k]);folds.forEach(p=>draw(p,false))
}
// Allocate a full-size drawing only while its disclosure is open.
document.querySelectorAll('canvas[data-net]').forEach(c=>{
 const card=c.closest('details')
 c.ensureDrawing=()=>{
  if(c.width===1200&&c.geometry)return
  c.width=1200;c.height=900;net(c,+c.dataset.net)
 }
 function sync(){
  if(!card||card.open)c.ensureDrawing()
  else if(c.width!==4){c.width=4;c.height=3}
 }
 card?.addEventListener('toggle',sync)
 sync()
})
})();
(()=>{
const modal=document.createElement('dialog');
modal.innerHTML='<header><strong></strong><button type="button">닫기</button></header><div class="view"></div><div class="legend"><span>재단선</span><span>접는 선</span>구조 참고용</div>';
document.body.append(modal);
modal.querySelector('button').onclick=()=>modal.close();
modal.onclick=e=>{if(e.target===modal)modal.close()};
for(const card of document.querySelectorAll('.models details')){
 card.querySelector('.zoom').onclick=()=>{
 card.querySelector('canvas').ensureDrawing();const image=new Image();image.src=card.querySelector('canvas').toDataURL();image.alt=card.querySelector('canvas').getAttribute('aria-label');
 modal.querySelector('strong').textContent=image.alt;
 modal.querySelector('.view').replaceChildren(image);
 modal.showModal()
 };
}
const alternatives={"4":[["https://recycledpapercompany.co.uk/cdn/shop/files/13_39d991f2-732b-42b1-be89-11d5f5e2124f.jpg?v=1708424913","https://recycledpapercompany.co.uk/cdn/shop/files/13_39d991f2-732b-42b1-be89-11d5f5e2124f.jpg?v=1708424913"],["https://img.kwcdn.com/product/open/4fe9d617ee8643ddadc5ce1a8235e94a-goods.jpeg","https://www.temu.com/dk-en/-sheets-a4-300gsm-heavyweight--paper-dark-brown-premium-durable-paper-for-arts-crafts-drawing-diy-projects-gift-wrapping-29-69x21-01-7-x8-3-paper-craft-drawing-surface--sturdy--professionals-scrapbooking-material-rustic-texture-artists-and-designers-g-601101902434688.html"]],"8":[["https://www.diypack.com/app_themes/DIYPack/assets/img/materials/BFlute.png","https://www.diypack.com/corrugated-materials"],["https://loadeddice.cafe24.com/web/upload/NNEditor/20200205/%EB%B0%95%EC%8A%A4%20%EA%B3%A8%20%EB%91%90%EA%BB%98_shop1_110051.png","https://m.jaynpack.com/product/%EA%B3%A8%ED%8C%90%EC%A7%80%EB%B0%95%EC%8A%A4-%EB%AC%B8%EC%9D%98/611/"]],"9":[["https://gigaplus.makeshop.jp/oobanmaster/long/panel-danboard.jpg","https://ooban-master.com/view/page/101"],["https://pub-e6d3ba74d7cb475dab72d5b44f97494b.r2.dev/categories/corrugated-boxes/printing/detail-shot-1774489392959-cqolqfgnzir.webp","https://www.cubitpackaging.com/categories/corrugated-boxes"]]};
for(const [i,img] of document.querySelectorAll('.stock img').entries()){
 function failed(){
 const src=alternatives[i]?.shift();
 if(src){img.parentElement.href=src[1];img.src=src[0];return}
 img.hidden=true;img.parentElement.classList.add('unavailable')}
 img.addEventListener('error',failed);
 if(img.complete&&!img.naturalWidth)failed()
}
})();
