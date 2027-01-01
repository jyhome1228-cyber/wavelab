(()=>{
function nameFace(g,n){
 const {i,cuts,layout,printed}=g,p=cuts[n],W=cuts[0][2],D=cuts[0][5],H=Math.abs(cuts[1][2])
 const x=p.filter((_,i)=>!(i%2)),y=p.filter((_,i)=>i%2)
 const u=(Math.min(...x)+Math.max(...x))/2,v=(Math.min(...y)+Math.max(...y))/2
 if(cuts[1][2]>0){
  if(n<5)return ['앞면','오른쪽 면','뒷면','왼쪽 면','접착 날개'][n]
  if(v<0&&[7,19].includes(i))return x.length===3?'지붕 옆면':v<-(cuts[1][2]-W)*.707?'손잡이':'지붕'
  if(i===9&&v<0&&u>W&&x[1]-x[0]===W)return '걸이 탭'
  return (v<0?'윗면':'밑면')+(Math.max(...x)-Math.min(...x)<W||v<-(cuts[1][2]-W)?' 날개':'')
 }
 if([5,11,23].includes(i)&&v>=layout.sleeveY)return '슬리브 '+['윗면','옆면','밑면','반대쪽','접착 날개'][n-[...printed][0]]
 if([20,24].includes(i)&&v>D+H)return ['표지 바닥','책등','표지 윗면','여밈'][n-[...printed][0]+2]
 if([6,10,12].includes(i)&&v< -H)return printed.has(n)?'덮개':'덮개 날개'
 if(i===10&&u>W+H)return '칸막이'
 if(layout.lidX&&u>W+(i===4?2:1)*H){
  if(printed.has(n))return '뚜껑 윗면'
  return v>=layout.insertY-layout.insert?'중간 트레이':'뚜껑 옆면'
 }
 if(!n)return '바닥'
 if((u<0||u>W)&&(v<0||v>D))return '접이 날개'
 return u<0?'왼쪽 면':u>W?'오른쪽 면':v<0?'뒷면':'앞면'
}
function layer(width,height){
 const c=document.createElement('canvas');c.width=width;c.height=height;return c
}
function tint(im,color){
 const c=layer(im.width,im.height),ctx=c.getContext('2d')
 ctx.drawImage(im,0,0);ctx.globalCompositeOperation='source-in';ctx.fillStyle=color;ctx.fillRect(0,0,c.width,c.height);return c
}
window.createArtworkEditor=({dialog,panel,flat,stageCanvas,refresh,stop,inputs,tab,capture})=>{
 const shell=document.createElement('section')
 shell.className='customPanel';panel.before(shell);shell.append(panel)
 panel.insertAdjacentHTML('beforebegin','<div class="mode"><button aria-pressed="true">제작 사양</button><button aria-pressed="false">면별 디자인</button></div>')
 panel.insertAdjacentHTML('afterend',`<div class="art" hidden>
 <label>적용할 면<select class="face"></select></label>
 <label class="pick"><input type="file" accept="image/png,image/jpeg,image/webp"><span>로고 · 디자인 업로드</span></label>
 <small class="msg" role="status"></small>
 <div class="moves">${['가로 위치','세로 위치','크기','회전'].map((v,i)=>'<label>'+v+'<input aria-label="'+v+'" type="range" min="'+[0,0,5,-180][i]+'" max="'+[100,100,300,180][i]+'"><span></span></label>').join('')}</div>
 <div class="actions"><button>가운데</button><button>면 채우기</button><button>삭제</button></div>
 <small>입체나 전개도에서 면을 누르고 그림을 드래그하세요. 창과 재단선 바깥은 가려집니다.</small>
 </div>
 <button class="toQuote">이 사양으로 견적 문의</button>
 <small class="localOnly">문의 화면에서 첨부할 파일을 확인하거나 뺄 수 있습니다.</small>`)
 const q=s=>shell.querySelector(s),modes=[...shell.querySelectorAll('.mode button')],art=q('.art'),face=q('.face'),file=q('[type=file]'),sliders=[...art.querySelectorAll('[type=range]')],buttons=[...art.querySelectorAll('button')],msg=q('.msg')
 const keys=['x','y','scale','rotation'],initial={x:50,y:50,scale:75,rotation:0}
 let src,serial=0,drag
 const designs=()=>src.spec.art,active=()=>designs().get(+face.value)
 function show(){
  const d=active();sliders[2].max=Math.max(300,d?.scale||0)
  sliders.forEach((el,i)=>{el.disabled=!d;el.value=(d||initial)[keys[i]];el.nextElementSibling.textContent=el.value+(i===3?'°':'%')})
  buttons.forEach(b=>b.disabled=!d)
  for(const o of face.options)o.textContent=o.dataset.label+(designs().has(+o.value)?' · 적용':'')
  msg.textContent=d?d.name+' · 드래그로 이동':'PNG, JPG, WebP · 최대 100 MB'
 }
 function highlight(){
  if(!src||art.hidden)return
  const c=flat.hidden?stageCanvas:flat,ctx=c.getContext('2d'),list=(flat.hidden?src.geometry.hits:src.geometry.flatHits)||[]
  ctx.save();ctx.strokeStyle='#7953ff';ctx.lineWidth=3;ctx.setLineDash([9,6])
  for(const f of list)if(f.n===+face.value){ctx.beginPath();f.rings[0].forEach((p,j)=>j?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.closePath();ctx.stroke()}
  ctx.restore()
 }
 function redraw(){refresh();show()}
 function mode(index){
  panel.hidden=!!index;art.hidden=!index
  modes.forEach((b,i)=>b.setAttribute('aria-pressed',i===index))
  if(index)stop()
  redraw()
 }
 modes.forEach((b,i)=>b.onclick=()=>mode(i))
 function init(canvas){
  serial++;src=canvas;drag=null;src.spec.art??=new Map()
  face.replaceChildren()
  const g=src.geometry
  g.cuts.forEach((_,i)=>{
   const label=String(i+1).padStart(2,'0')+'  '+(nameFace(g,i)||'접이 면')
   const o=new Option(label,i);o.dataset.label=label;face.add(o)
  })
  face.value=String(src.spec.selected??[...g.printed][0]??0)
  panel.hidden=false;art.hidden=true;modes.forEach((b,i)=>b.setAttribute('aria-pressed',i===0));show()
 }
 face.onchange=()=>{
  src.spec.selected=+face.value;stop()
  if(flat.hidden&&!src.geometry.hits?.some(h=>h.n===+face.value))tab(true)
  redraw()
 }
 file.onchange=async()=>{
  const f=file.files[0];file.value='';if(!f)return
  const task=++serial,n=+face.value,owner=src
  if(!['image/png','image/jpeg','image/webp'].includes(f.type)||f.size>104857600){msg.textContent='100 MB 이하의 PNG, JPG, WebP 파일을 선택하세요.';return}
  file.disabled=true;const url=URL.createObjectURL(f)
  try{
   msg.textContent='이미지를 읽고 있어요.'
   const img=new Image();img.src=url;await img.decode()
   if(task!==serial||owner!==src||!dialog.open)return
   if(img.naturalWidth*img.naturalHeight>40000000)throw Error()
   const factor=Math.min(1,1024/Math.max(img.naturalWidth,img.naturalHeight))
   const image=layer(Math.max(1,Math.round(img.naturalWidth*factor)),Math.max(1,Math.round(img.naturalHeight*factor)))
   image.getContext('2d').drawImage(img,0,0,image.width,image.height)
   const prev=designs().get(n)
   designs().set(n,{...initial,...Object.fromEntries(keys.map(k=>[k,prev?.[k]??initial[k]])),file:f,image,name:f.name,fx:layer(image.width,image.height),get shadow(){return this.dark??=tint(this.image,'#18102e99')},get highlight(){return this.lit??=tint(this.image,'#ffffffbb')},dark:null,lit:null})
   stop();redraw()
  }catch{if(task===serial)msg.textContent='파일을 열 수 없어요. 4천만 화소 이하의 이미지로 다시 선택하세요.'}
  finally{file.disabled=false;URL.revokeObjectURL(url)}
 }
 sliders.forEach((el,i)=>el.oninput=()=>{if(active()){active()[keys[i]]=+el.value;stop();redraw()}})
 buttons[0].onclick=()=>{Object.assign(active(),{x:50,y:50});redraw()}
 buttons[1].onclick=()=>{
  const d=active(),g=src.geometry,p=g.cuts[+face.value],xs=p.filter((_,i)=>!(i%2)),ys=p.filter((_,i)=>i%2)
  let w=Math.max(...xs)-Math.min(...xs),h=Math.max(...ys)-Math.min(...ys)
  if([5,11,23].includes(g.i)&&g.printed.has(+face.value))[w,h]=[h,w]
  const a=w/d.image.width,b=h/d.image.height
  Object.assign(d,{x:50,y:50,rotation:0,scale:Math.ceil(100*Math.max(a,b)/Math.min(a,b))})
  sliders[2].max=Math.max(300,d.scale);redraw()
 }
 buttons[2].onclick=()=>{serial++;designs().delete(+face.value);redraw()}
 function point(c,e){
  const box=c.getBoundingClientRect(),k=Math.min(box.width/c.width,box.height/c.height)
  return {x:(e.clientX-box.left-box.width/2)/k+c.width/2,y:(e.clientY-box.top-box.height/2)/k+c.height/2}
 }
 for(const c of [flat,stageCanvas]){
  c.onpointerdown=e=>{
   if(art.hidden||!e.isPrimary)return
   const ptr=point(c,e),list=c===flat?src.geometry.flatHits:src.geometry.hits
   const hit=[...list].reverse().find(f=>{
    const path=new Path2D()
    for(const ring of f.rings){ring.forEach((p,i)=>i?path.lineTo(p.x,p.y):path.moveTo(p.x,p.y));path.closePath()}
    return c.getContext('2d').isPointInPath(path,ptr.x,ptr.y,'evenodd')
   })
   if(!hit)return
   face.value=String(hit.n);face.onchange()
   if(active()){
    c.setPointerCapture(e.pointerId)
    drag={id:e.pointerId,inv:hit.inv,origin:hit.inv.transformPoint(ptr),x:active().x,y:active().y}
   }
  }
  c.onpointermove=e=>{
   if(!drag||drag.id!==e.pointerId||!active())return
   const dest=drag.inv.transformPoint(point(c,e))
   for(const k of ['x','y'])active()[k]=Math.max(0,Math.min(100,Math.round(drag[k]+100*(dest[k]-drag.origin[k]))))
   redraw()
  }
  c.onlostpointercapture=()=>drag=null
 }
 function valid(){
  const bad=inputs.find(el=>!el.validity.valid)
  if(bad){mode(0);bad.reportValidity();return false}
  if(file.disabled){msg.textContent='이미지를 적용한 뒤 다시 시도하세요.';return false}
  return true
 }
 async function transfer(canvas,kind){
  const {size,paper,ink,finish,art}=canvas.spec
  const data=[+canvas.dataset.net,...size,paper,ink,finish]
  const files=Array.from(art||[],([n,d])=>({file:d.file,face:(n+1)+' '+nameFace(canvas.geometry,n),x:d.x,y:d.y,scale:d.scale,rotation:d.rotation}))
  let query=''
  {
   try{
    const preview=await capture(canvas)
    query='?art='+await artworkTransfer.save({files,preview,spec:data.join(',')})
   }
   catch(error){console.error(error);alert('이 브라우저에 파일을 임시 저장할 수 없습니다. 브라우저 저장 공간을 확인해 주세요.');return}
  }
  location.assign('request.html'+query+'#'+kind+'='+data.join(','))
 }
 q('.toQuote').onclick=async()=>{
  if(!valid())return
  const btn=q('.toQuote');btn.disabled=true
  try{await transfer(src,'pack')}finally{btn.disabled=false}
 }
 return {init,highlight,valid,transfer}
}
})();
