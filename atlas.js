(()=>{
const sizes=[
 [65,44,104],[74,58,77],[55,42,111],[118,82,36],[118,82,33],[118,82,40],[118,82,39],[100,62,74],[95,60,110],[75,35,92],[150,82,24],[118,82,40],[118,82,52],
 [126,59,67],[118,82,50],[86,43,101],[117,82,64],[125,65,80],[132,62,83],[117,69,77],[118,82,45],[118,82,47],[118,82,62],[118,82,40],[118,82,45],[100,37,97]
]
function net(canvas,i){
const spec=canvas.spec,[W,D,H]=spec.size
const unit=Math.min(W,D,H,40)/40
const layout={sleeveY:D+H+16*unit,length:W*(i===5?.74:.88),lid:H*.56,insert:H*.21}
const printed=new Set()
function mark(){printed.add(cuts.length)}

const ctx=canvas.getContext('2d'),cuts=[],folds=[],holes=[];
function poly(...v){cuts.push(v)}
function rect(x,y,w,h){poly(x,y,x+w,y,x+w,y+h,x,y+h)}
function fold(x,y,X,Y){folds.push([x,y,X,Y])}
function slot(x,y,w,h){holes.push([x-w/2,y-h/2,w,h])}
function flap(x,y,w,h,k=4){
 k=Math.min(k,w*.14);poly(x,y,x+w,y,x+w-k,y+h,x+k,y+h);fold(x,y,x+w,y)
}
function tray(x,y,w,d,h,tab=true,double=false){
 rect(x,y,w,d);
 for(let s of [-1,1]){
 let a=x+(s>0?w:0),b=y+(s>0?d:0);
 rect(a,y,s*h,d);fold(a,y,a,y+d);
 rect(x,b,w,s*h);fold(x,b,x+w,b);
 if(tab)for(let t of [y,y+d])flap(Math.min(a,a+s*h),t,h,(t===y?-1:1)*Math.min(h*.75,w*.47),2)
 if(double){
 rect(a+s*h,y,s*h,d);fold(a+s*h,y,a+s*h,y+d);
 rect(x,b+s*h,w,s*h);fold(x,b+s*h,x+w,b+s*h)
 }
 }
}
function wrap(x,y,w,d,h,glue=true){
 let p=x;
 for(let v of [w,d,w,d]){rect(p,y,v,h);if(p>x)fold(p,y,p,y+h);p+=v}
 if(glue){poly(p,y,p+11*unit,y+5*unit,p+11*unit,y+h-5*unit,p,y+h);fold(p,y,p,y+h)}
}
if([0,1,2,7,8,9,13,15,16,17,18,19,25].includes(i)){
 const [w,d,h]=spec.size
 mark()
 wrap(0,0,w,d,h);
 for(const x of [0,w+d]){
 if([7,19].includes(i)){
 const r=d*.707;rect(x,-r,w,r);fold(x,0,x+w,0);flap(x,-r,w,-22*unit);
 if(i===19)slot(x+w/2,-r-11*unit,Math.min(43,w*.45),8*unit);else for(let f of [.31,.69])slot(x+w*f,-r-11*unit,4*unit,4*unit)
 }else if([15,25].includes(i)){
 flap(x,0,w,-Math.min(17,h*.45),1);for(let f of [.26,.74])slot(x+w*f,10*unit,4*unit,4*unit)
 }else if(i===16){flap(x,0,w,-d/2,1)}
 else if(i==9&&x>0){flap(x,0,w,-30*unit);slot(x+w/2,-17*unit,Math.min(w*.55,26),6*unit)}
 else if(x===(i<3?w+d:0)){
 flap(x,0,w,-d,0);flap(x,-d,w,-13*unit,5*unit);
 if([13,18].includes(i))for(let k of [.3,.7])slot(x+w*k,-d/2,11*unit,4*unit)
 }
 if(i===1){
 let l=d*.62;poly(x,h,x+w,h,x+w-5*unit,h+l,x+w*.67,h+l,x+w*.67,h+l-Math.min(l*.32,10),x+w*.33,h+l-Math.min(l*.32,10),x+w*.33,h+l,x+5*unit,h+l);fold(x,h,x+w,h)
 }else if(i===2){
 flap(x,h,w,d*.65,1);fold(x,h,x+Math.min(w,d*.65),h+d*.65)
 }else if([0,8,9,17].includes(i)){
 if(x===(i===0?w+d:0)){flap(x,h,w,d,0);flap(x,h+d,w,13*unit)}
 }else flap(x,h,w,d*.54,1)
 }
 for(let x of [w,2*w+d]){
 if([7,19].includes(i)){poly(x,0,x+d,0,x+d/2,-d*.5);fold(x,0,x+d,0)}
 else if([15,25].includes(i)){fold(x+d/2,0,x+d/2,h);fold(x,h,x+d/2,h-Math.min(h*.48,d/2));fold(x+d/2,h-Math.min(h*.48,d/2),x+d,h)}
 else flap(x,0,d,-Math.min(d*.48,w*.48),4);
 flap(x,h,d,Math.min(d*.49,w*.48),4);
 if(i===2)fold(x,h,x+Math.min(d*.49,w*.48),h+Math.min(d*.49,w*.48))
 }
 if(i===8)slot(w*.5,h*.43,w*.72,h*.57)
}else if([6,10,12,20,24].includes(i)){
 const [w,d,h]=spec.size;
 if(i===20||i===24){
 tray(0,0,w,d,h,false);let y=d+h+16*unit;
 rect(0,y,w,d);rect(0,y+d,w,h);mark();rect(0,y+d+h,w,d);
 fold(0,y+d,w,y+d);fold(0,y+d+h,w,y+d+h);
 if(i===24){rect(0,y+2*d+h,w,h);fold(0,y+2*d+h,w,y+2*d+h);for(let k of [.2,.8])slot(w*k,y+2*d+1.5*h,6*unit,6*unit)}
 }else{
 tray(0,0,w,d,h,false);mark();rect(0,-h-d,w,d);fold(0,-h,w,-h);flap(0,-h-d,w,-h*.8)
 for(const k of [-1,1]){
 let x=k<0?0:w;rect(x,-h-d,k*Math.min(h*.65,w*.48),d);fold(x,-h-d,x,-h);
 if(i!==10){rect(x+k*h,0,k*h,d);fold(x+k*h,0,x+k*h,d);slot(x-k*3*unit,d/2,2*unit,23*unit)}
 for(let t of [0,d])flap(k<0?-h:w,t,h,(t===0?-1:1)*Math.min(h*.62,w*.48))
 }
 if(i===10)for(let t of [0,1])rect(w+h+12*unit+t*h,0,h*.75,d)
 }
}else if([5,11,23].includes(i)){
 tray(0,0,W,D,H,i!==23);mark()
 wrap(-H,layout.sleeveY,D+3*unit,H+3*unit,layout.length,i!==23)
 if(i!==5)slot(W/2,D+H*.52,(i===11?18:26)*unit,5*unit)
}else{
 const rigid=i>19,b=i===4?2:1
 tray(0,0,W,D,H,!rigid,i===4)
 layout.lidX=W+b*(H+layout.lid)+12*unit
 layout.insertY=D+4*unit+b*layout.lid+layout.insert+12*unit
 mark();tray(layout.lidX,0,W+4*unit,D+4*unit,layout.lid,!rigid,i===4)
 if(i===22)tray(layout.lidX,layout.insertY,W-8*unit,D-8*unit,layout.insert,false)
}
canvas.geometry={cuts,holes,i,spec,layout,printed,unit,flatHits:[]};
let pts=cuts.flat(),xs=pts.filter((_,j)=>!(j%2)),ys=pts.filter((_,j)=>j%2),x=Math.min(...xs),y=Math.min(...ys),w=Math.max(...xs)-x,h=Math.max(...ys)-y;
ctx.scale(canvas.width/1200,canvas.height/900)
ctx.save()
ctx.fillStyle='#6246df';ctx.font='600 32px sans-serif';ctx.textAlign='center'
ctx.fillText(spec.size.join(' × ')+' mm',600,59)
ctx.restore()
let k=Math.min(1040/w,704/h);ctx.translate(600-(x+w/2)*k,450-(y+h/2)*k);ctx.scale(k,k);
ctx.lineWidth=3/k;ctx.lineJoin='round';ctx.strokeStyle='#39334e';
function draw(p,fill){ctx.beginPath();ctx.moveTo(p[0],p[1]);for(let j=2;j<p.length;j+=2)ctx.lineTo(p[j],p[j+1]);if(fill){ctx.closePath();ctx.fill()}ctx.stroke()}
cuts.forEach((p,j)=>{ctx.fillStyle='#fff';draw(p,true)
 const sx=p.filter((_,i)=>!(i%2)),sy=p.filter((_,i)=>i%2)
 const x=Math.min(...sx),y=Math.min(...sy)
 canvas.coat(ctx,canvas.geometry,j,[[x,y],[Math.max(...sx),y],[x,Math.max(...sy)]],.94,0,k,[p.reduce((a,x,i)=>{if(!(i%2))a.push([x,p[i+1]]);return a},[])])
 ctx.strokeStyle='#39334e';ctx.stroke()});
ctx.fillStyle='#f7f7fc';for(const q of holes){ctx.beginPath();ctx.roundRect(...q,Math.min(q[3]*.4,4));ctx.fill();ctx.stroke()}
ctx.strokeStyle='#fff';ctx.lineWidth=5/k;folds.forEach(p=>draw(p,false));ctx.lineWidth=3/k;ctx.strokeStyle='#6446ed';ctx.setLineDash([11/k,7/k]);folds.forEach(p=>draw(p,false))
}
// Allocate a full-size drawing only while its disclosure is open.
document.querySelectorAll('canvas[data-net]').forEach(c=>{
 const card=c.closest('details')
 c.defaults=sizes[+c.dataset.net]
 c.spec={size:[...c.defaults],paper:0,ink:1,finish:0}
 c.coat=window.packageSurface
 c.renderPlan=target=>{target.dataset.net=c.dataset.net;target.coat=c.coat;target.spec=c.spec;net(target,+c.dataset.net)}
 c.ensureDrawing=(force=false)=>{
  if(!force&&c.width===1200&&c.geometry)return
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
