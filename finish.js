(()=>{
const modes=[
['금박','금속성 필름을 전사해 로고가 따뜻한 금빛으로 반사됩니다. 각도를 바꾸면 어두운 황동색과 밝은 금색이 교차합니다.'],
['은박','반사광이 차가운 회백색으로 보입니다. 밝은 조명에서는 흰색에 가까워지고 빛을 비껴 놓으면 짙은 회색이 됩니다.'],
['형압 · 양각','종이를 밀어 올려 로고에 높이를 만듭니다. 빛을 옮겨 돌출된 가장자리의 하이라이트와 반대편 그림자를 보세요.'],
['형압 · 음각','로고를 안으로 눌러 홈을 만듭니다. 양각과 나란히 두면 테두리의 밝고 어두운 방향이 바뀝니다.'],
['부분 UV','로고에만 투명 광택층을 올립니다. 빛이 로고를 지날 때 배경은 그대로 유지됩니다.'],
['무광 코팅','전면에 넓고 부드러운 반사가 생깁니다. 밝은 영역에서도 인쇄 무늬와 로고의 대비가 비교적 잘 유지됩니다.'],
['유광 코팅','전면에 선명한 반사 띠가 나타납니다. 로고뿐 아니라 바탕과 얇은 선에도 빛이 이어집니다.'],
['일반 인쇄','보라색 바탕에 진한 보라색 로고를 인쇄한 기준 시편입니다. 별도의 금속 반사나 돌출 효과가 없습니다.']]
const cards=[...document.querySelectorAll('.samples section')],light=document.querySelector('.lightbar input')
const W=660,H=440
function surface(mask){
 const a=document.createElement('canvas');a.width=W;a.height=H;const c=a.getContext('2d')
 if(!mask){
 c.fillStyle='#493694';c.fillRect(0,0,W,H)
 c.strokeStyle='#9c85f3';c.lineWidth=1.4
 for(let i=0;i<39;i++){c.beginPath();c.ellipse(445+i*4,410,260+i*2,78+i*3,-.36,0,Math.PI*2);c.stroke()}
 c.fillStyle='#493694';c.fillRect(50,148,560,136)
 c.fillStyle='#e0dbff';c.font='bold 15px sans-serif';c.fillText('PAPER   /   FINISH',40,53);c.fillText('AESOST  STUDIO',480,403)
 }else{
 c.fillStyle='white';c.textAlign='center';c.font='bold 111px Arial,sans-serif';c.fillText('AESOST',W/2,256)
 }
 return c.getImageData(0,0,W,H).data
}
const mask=surface(true),base=surface(false),grain=Float32Array.from({length:W*H},()=>Math.random()-.5)
const edge=new Float32Array(W*H)
for(let j=0;j<edge.length;j++){for(let d=1;d<=5;d++)edge[j]+=((mask[(j+d)*4+3]||0)-(mask[(j-d)*4+3]||0)+.56*((mask[(j+d*W)*4+3]||0)-(mask[(j-d*W)*4+3]||0)))/1275}
function render(card){
 const m=card.querySelector('select').selectedIndex,ctx=card.querySelector('canvas').getContext('2d'),img=ctx.createImageData(W,H),out=img.data
 const tilt=light.value/100
 for(let y=0,j=0;y<H;y++)for(let x=0;x<W;x++,j++){
 const p=j*4,a=mask[p+3]/255,u=x/W-.5+(y/H-.5)*.33-tilt*.78,noise=grain[j],v=u+noise*.009
 const beam=1/(1+v*v*210),wide=1/(1+v*v*12),metal=.54+.4*Math.cos(12*v)+.18*Math.cos(30*v)+.4*beam
 const rel=(m===2||m===3)?edge[j]*(m===2?1:-1)*(tilt*150+32):0
 const gloss=m===4?a*beam*170:m===5?wide*33:m===6?beam*163:wide*12
 for(let k=0;k<3;k++){
 let paper=base[p+k]*(m===6?.86:1)+noise*13
 let logo=m===0?[114,64,21][k]+[147,144,108][k]*metal+noise*19:m===1?58+k*6+174*metal+noise*21:m===2||m===3?paper:[37,22,89][k]+noise*7
 out[p+k]=(1-a)*paper+a*logo+gloss+rel
 }
 out[p+3]=255
 }
 ctx.putImageData(img,0,0)
}
cards.forEach((card,i)=>{
 const s=card.querySelector('select');modes.forEach(([name])=>s.add(new Option(name,name)))
 s.selectedIndex=i?4:0;s.onchange=()=>{card.querySelector('p').textContent=modes[s.selectedIndex][1];render(card)};s.onchange()
})
let frame;light.oninput=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>cards.forEach(render))}
document.querySelector('.lightbar button').onclick=()=>{light.value=0;light.oninput()}
})();
