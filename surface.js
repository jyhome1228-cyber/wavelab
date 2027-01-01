(()=>{
const stock=[
 ['AB · 로얄아이보리',242,241,248,6],['IV · 아이보리',246,236,212,9],['CCP',252,252,255,3],['SC 마닐라',207,207,202,17],
 ['뉴에코크라프트',189,143,92,35],['뉴에코블랙',49,47,55,12],['얼스팩',219,201,166,32],
 ['E골',198,159,114,20,8],['B골',179,133,86,26,17],['E골 합지',230,224,211,10,8],['B골 합지',238,238,240,10,17]
]
window.packOptions=[stock.map(row=>row[0]),['무인쇄','보라 별색','CMYK 4도','백색 인쇄'],['가공 없음','금박','은박','형압 · 양각','형압 · 음각','부분 UV','무광 코팅','유광 코팅']]
const tiles=new Map()
function grain(id){
 if(tiles.has(id))return tiles.get(id)
 const tile=document.createElement('canvas'),c=tile.getContext('2d')
 tile.width=tile.height=136
 const pixels=c.createImageData(136,136),[,r,g,b,noise,pitch]=stock[id]
 let seed=313
 for(let j=0;j<136*136;j++){
 seed=seed*16807%2147483647
 const a=seed/2147483647
 const v=(a-.5)*noise+(pitch?Math.cos(j%136*2*Math.PI/pitch)*(id<9?10:3):0)+(a<.018?-noise:0)
 pixels.data.set([r+v,g+v,b+v,255],j*4)
 }
 c.putImageData(pixels,0,0);tiles.set(id,tile);return tile
}
window.packageSurface=(ctx,net,n,[A,B,C],light,angle,k,rings)=>{
 const {paper,ink,finish}=net.spec
 const fill=color=>{ctx.fillStyle=color;ctx.fill('evenodd')}
 ctx.save();ctx.clip('evenodd')
 const texture=ctx.createPattern(grain(paper),'repeat')
 texture.setTransform(new DOMMatrix().scale(1.15/k))
 fill(texture)
 const shade=Math.min(.45,Math.max(0,(1.23-light)*.19))
 fill('rgba(29,21,60,'+shade+')')
 const beam=.5+.43*Math.sin(2*angle+light*.76)
 function sheen(strength,spread){
 const g=ctx.createLinearGradient(0,0,1,.22)
 g.addColorStop(0,'#ffffff00');g.addColorStop(Math.max(0,beam-spread),'#ffffff00')
 g.addColorStop(beam,'rgba(255,255,255,'+strength+')')
 g.addColorStop(Math.min(1,beam+spread),'#ffffff00');g.addColorStop(1,'#ffffff00')
 return g
 }
 const ax=B[0]-A[0],ay=B[1]-A[1],bx=C[0]-A[0],by=C[1]-A[1]
 if(Math.abs(ax*by-ay*bx)<1e-6){ctx.restore();return}
 const screen=ctx.getTransform()
 ctx.transform(ax,ay,bx,by,A[0],A[1])
 const design=net.spec.art?.get(n)
 const turn=[5,11,23].includes(net.i)&&net.printed.has(n)
 const flip=[6,10,12,20,24].includes(net.i)&&net.printed.has(n)
 if(turn){ctx.translate(1,0);ctx.rotate(Math.PI/2)}
 if(flip){ctx.translate(0,1);ctx.scale(1,-1)}
 if(rings){
  const hits=ctx.canvas.dataset.net===undefined?net.hits:net.flatHits
  const inv=ctx.getTransform().inverse()
  if(hits&&Number.isFinite(inv.a))hits.push({n,inv,rings:rings.map(r=>r.map(([x,y])=>screen.transformPoint({x,y})))})
 }
 if(design){
  const p=net.cuts[n],xs=p.filter((_,j)=>j%2===0),ys=p.filter((_,j)=>j%2)
  const w=Math.max(...xs)-Math.min(...xs),h=Math.max(...ys)-Math.min(...ys)
  const W=turn?h:w,H=turn?w:h,im=design.image
  const s=Math.min(W/im.width,H/im.height)*design.scale/100
  ctx.save();ctx.translate(design.x/100,design.y/100);ctx.scale(1/W,1/H);ctx.rotate(design.rotation*Math.PI/180)
  const width=im.width*s,height=im.height*s
  const frame=[-width/2,-height/2,width,height]
  if(finish===3||finish===4){
   const delta=(finish===3?1:-1)*Math.min(W,H)*.009
   ctx.drawImage(design.shadow,frame[0]+delta,frame[1]+delta,width,height)
   ctx.drawImage(design.highlight,frame[0]-delta,frame[1]-delta,width,height)
  }
  ctx.drawImage(im,...frame)
  if(finish===1||finish===2||finish===5||finish===3||finish===4){
   const fx=design.fx,brush=fx.getContext('2d')
   brush.globalCompositeOperation='copy';brush.drawImage(im,0,0,fx.width,fx.height)
   brush.globalCompositeOperation='source-in'
   const colors=finish===1?['#643b13','#e0a337','#fff6bf','#8b4b14','#ffdf78']:finish===2?['#464656','#a7b0bc','#ffffff','#696974','#edf2ff']:finish===5?['#24174333','#24174300','#ffffffaf','#24174300','#24174333']:['#00000033','#ffffff22']
   const shift=(beam-.5)*fx.width
   const g=brush.createLinearGradient(shift,0,fx.width+shift,fx.height*.3)
   colors.forEach((v,j)=>g.addColorStop(j/(colors.length-1),v))
   brush.fillStyle=g;brush.fillRect(0,0,fx.width,fx.height)
   ctx.drawImage(fx,...frame)
  }
  ctx.restore()
 }else if(net.printed.has(n)&&!net.spec.art?.size){


 const pos=net.i===8?.849:.47
 const size=net.spec.size
 const aspect=[5,11,23].includes(net.i)?net.layout.length/size[1]:size[0]/(net.cuts[0][5])
 const maxHeight=net.i===8?.55:.81
 ctx.save();ctx.translate(.5,pos);ctx.scale(Math.min(.72,maxHeight/aspect),Math.min(.72*aspect,maxHeight))
 ctx.scale(.001,.001);ctx.font='800 218px Arial,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle'
 const word=(style,x=0,y=0)=>{ctx.fillStyle=style;ctx.fillText('AESOST',x,y,980)}
 if(ink===1)word('#633ceb')
 if(ink===2){
 const color=ctx.createLinearGradient(-450,0,450,0)
 ;['#009fbe','#5030c3','#d72284','#ef8228'].forEach((v,j)=>color.addColorStop(j/3,v));word(color)
 }
 if(ink===3)word('#fff')
 const inkColor=ctx.fillStyle
 if(ink){
  // Keep the printed motif visible even when foil covers the lettering.
  ctx.fillRect(-132,127,134,22);ctx.fillRect(16,127,74,22);ctx.fillRect(104,127,28,22)
 }
 if(finish===1||finish===2){
 const g=ctx.createLinearGradient(-650+300*Math.sin(angle),-100,620+300*Math.sin(angle),100)
 const colors=finish===1?['#4e2612','#f0b332','#fff6bc','#733509','#ffd983']:['#35384d','#858aa2','#ffffff','#484b59','#edf1fa']
 colors.forEach((color,j)=>g.addColorStop(j/4,color));ctx.strokeStyle=finish===1?'#79390599':'#34384988';ctx.lineWidth=5;ctx.strokeText('AESOST',0,0,980);word(g)
 }else if(finish===3||finish===4){
 const sign=finish===3?1:-1
 word('#22193caa',6*sign,8*sign);word('#ffffffce',-5*sign,-6*sign)
 word(ink?inkColor:'rgb('+stock[paper].slice(1,4).join(',')+')')
 }else if(finish===5){
 const g=ctx.createLinearGradient(-520,-140,520,140)
 g.addColorStop(0,'#24174355');g.addColorStop(beam,'#ffffffbc');g.addColorStop(1,'#24174355');word(g)
 }
 ctx.restore()
 }
 if(finish===7||paper===2&&finish!==6){ctx.fillStyle=sheen(finish===7?.67:.32,.22);ctx.fillRect(-1,-1,3,3)}
 if(finish===6){ctx.fillStyle=sheen(.2,.48);ctx.fillRect(-1,-1,3,3);fill('#f0edff19')}
 ctx.restore()
}
})();
