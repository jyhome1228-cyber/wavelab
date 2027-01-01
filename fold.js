(()=>{
const pi=Math.PI,Q=pi/2,C=Math.cos,S=Math.sin;
const ease=t=>t<0?0:t>1?1:t*t*(3-2*t)
function rotate(p,a,b,r,origin=0,z=0){
 let x=p[a]-origin,y=p[b]-z;p[a]=origin+x*C(r)-y*S(r);p[b]=z+x*S(r)+y*C(r)
}
const X=(p,r,y=0)=>rotate(p,1,2,r,y),Y=(p,r,x=0)=>rotate(p,0,2,r,x)
function draw(ctx,net,t,yaw){
 net.hits=[];const {cuts,holes,i,layout,unit}=net;
 const stage=(a,b)=>ease((t-a)/(b-a)),body=stage(.04,.48),lift=stage(.39,.77),finish=stage(.71,1),cam=stage(0,.77)
 const carton=[0,1,2,7,8,9,13,15,16,17,18,19,25].includes(i),drawer=[5,11,23].includes(i),book=[20,24].includes(i),mailer=[6,10,12].includes(i)
 const w=cuts[0][2],d=cuts[0][5],h=Math.abs(cuts[1][2]),depth=cuts[1][2]-w;
 function roll(p,u,W,D){
 for(const edge of [2*W+2*D,2*W+D,W+D,W])if(u>edge)Y(p,-Q*stage(.04+.042*([W,W+D,2*W+D,2*W+2*D].indexOf(edge)),.49),edge)
 }
 function tray(p,u,v,W,D,H,sign=1){
 const sx=u<0?-1:u>W?1:0,sy=v<0?-1:v>D?1:0;
 if(sx){
 let edge=sx<0?0:W;
 if(sy)X(p,sy*sign*Q*stage(.06,.39),sy<0?0:D)
 if(Math.abs(u-edge)>H)Y(p,sx*sign*pi*stage(.48,.72),edge+sx*H)
 Y(p,sx*sign*Q*body,edge)
 }else if(sy){
 let edge=sy<0?0:D
 if(Math.abs(v-edge)>H)X(p,sy*sign*pi*stage(.61,.79),edge+sy*H)
 X(p,sy*sign*Q*stage(.31,.61),edge)
 }
 }
 function point(x,y,u,v){
 let p=[x,y,0]
 if(carton){
 const side=u>w&&u<w+depth||u>2*w+depth,roof=[7,19].includes(i),bag=[15,25].includes(i)
 if(v<0){
 const extent=roof?depth*.707:depth
 if(v< -extent&&!bag&&!(i===9&&u>w+depth))X(p,(roof?-1:1)*Q*stage(.66,.94)*(roof?.5:1),-extent)
 if(!(i===9&&u>w+depth)&&!(roof&&side))X(p,bag?pi*lift:roof?Q*.5*finish:Q*(side?stage(.51,.69):finish))
 }
 if(v>d){
 if(v>d+depth)X(p,-Q*stage(.57,.74),d+depth)
 X(p,-Q*(side?stage(.48,.62):stage(.60,u<w?.79:.74)),d)
 }
 roll(p,u,w,depth)
 }else if(drawer&&v>=layout.sleeveY){
 p[0]+=h;p[1]-=layout.sleeveY;roll(p,u+h,d+3*unit,h+3*unit);
 // Align the sleeve beyond the tray before sliding it onto the long axis.
 const clear=stage(.08,.38),align=stage(.38,.68),slide=stage(.69,1),length=layout.length,offset=length+16*unit
 rotate(p,0,1,-Q*align)
 p[0]+=-h+(h-offset)*clear+(offset+(w-length)/2)*slide
 p[1]+=layout.sleeveY*(1-align)+(d+1.5*unit)*align;p[2]+=(h+1.5*unit)*align
 }else if(book&&v>d+h){
 const a=d+h+16*unit;p[1]-=a
 if(v>a+2*d+h)X(p,Q*finish,2*d+h)
 if(v>a+d+h)X(p,Q*stage(.69,1),d+h)
 if(v>a+d)X(p,Q*stage(.53,.75),d)
 p[1]+=a*(1-stage(.12,.52));p[2]-=1.2*unit*stage(0,.1)
 }else if(mailer&&v< -h){
 if(u<0||u>w)Y(p,(u<0?-1:1)*Q*lift,u<0?0:w)
 if(v< -h-d)X(p,-Q*lift,-h-d)
 X(p,-Q*stage(.73,1),-h);X(p,-Q*stage(.31,.61))
 }else if(i===10&&u>w+h){
 let n=u>w+h+12*unit+h?1:0,a=w+h+12*unit+n*h;Y(p,Q*stage(.06,.32),a);p[2]+=h*1.5*(stage(.18,.36)-stage(.59,.72));p[0]+=((n+1)*w/3-a)*stage(.36,.59)
 }else if(!book&&!mailer&&!drawer&&u>w+(i===4?2*h:h)){
 let a=layout.lidX,mid=i===22&&v>=layout.insertY-layout.insert;
 p[0]-=a;p[1]-=mid?layout.insertY:0;
 tray(p,u-a,v-(mid?layout.insertY:0),mid?w-8*unit:w+4*unit,mid?d-8*unit:d+4*unit,mid?layout.insert:layout.lid,mid?1:-1)
 const align=mid?stage(.37,.58):stage(.49,.81)
 p[0]+=a*(1-align)+(mid?4:-2)*unit*align;p[1]+=(mid?layout.insertY:0)*(1-align)+(mid?4:-2)*unit*align
 p[2]+=mid?h*(1.4*body-.63*stage(.58,.77)):(h+2*layout.lid)*body-(2*layout.lid-unit)*stage(.81,1)
 }else tray(p,u,v,w,d,h)
 if(carton)Y(p,-.49*cam+yaw);else rotate(p,0,1,-.51*cam+yaw);X(p,(carton?-.42:.94)*cam)
 return p
 }
 const faces=cuts.map((path,n)=>{
 let xs=path.filter((_,j)=>j%2===0),ys=path.filter((_,j)=>j%2)
 let l=Math.min(...xs),r=Math.max(...xs),a=Math.min(...ys),b=Math.max(...ys),u=(l+r)/2,v=(a+b)/2
 let pts=xs.map((x,j)=>point(x,ys[j],u,v))
 let windows=holes.filter(([x,y,W,H])=>x>=l&&x+W<=r&&y>=a&&y+H<=b).map(([x,y,W,H])=>[[x,y],[x+W,y],[x+W,y+H],[x,y+H]].map(([x,y])=>point(x,y,u,v)))
 let A=pts[0],B=pts[1],D=pts.at(-1),e=B.map((x,k)=>x-A[k]),f=D.map((x,k)=>x-A[k]),[nx,ny,nz]=[e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0]]
 let lum=(nz-.54*nx-.9*ny)*Math.sign(nz)/(Math.hypot(nx,ny,nz)||1)
 const inner=carton?(u>2*w+2*depth||v< -depth||v>d+depth||v<0&&sidePanel()||v>d&&sidePanel()):(!drawer||v<layout.sleeveY)&&(u<0||u>w)&&(v<0||v>d)&&b-a<h&&r-l<=h
 function sidePanel(){return u>w&&u<w+depth||u>2*w+depth}
 const bias=inner?-.23*unit*stage(.48,.83):0
 for(const ring of [pts,...windows])for(const p of ring)p[2]+=bias
 return {n,basis:[[l,a],[r,a],[l,b]].map(([x,y])=>point(x,y,u,v)),pts,windows,normal:[nx,ny,nz],lum}
 })
 // A centroid sort fails when a long flap crosses an edge in projection.
 // Split straddling polygons and their openings at each separating plane.
 function ordered(list){
 if(list.length<2)return list
 const [root,...rest]=list,[a,b,c]=root.normal,O=root.pts[0],scale=Math.sign(c)/(Math.hypot(a,b,c)||1)
 const dist=p=>((p[0]-O[0])*a+(p[1]-O[1])*b+(p[2]-O[2])*c)*scale
 function clip(poly,sign){
 let out=[],prev=poly.at(-1),d=dist(prev)*sign
 for(const p of poly){
 const v=dist(p)*sign
 if((d<0)!=(v<0))out.push(p.map((x,j)=>x+(prev[j]-x)*v/(v-d)))
 if(v>=0)out.push(p)
 prev=p;d=v
 }
 return out
 }
 const front=[],back=[]
 for(const f of rest){
 const z=f.pts.map(dist)
 if(Math.min(...z)>-.001)front.push(f)
 else if(Math.max(...z)<.001)back.push(f)
 else for(const sign of [-1,1]){
 const pts=clip(f.pts,sign),windows=f.windows.map(h=>clip(h,sign)).filter(h=>h.length>=3)
 if(pts.length>=3)(sign>0?front:back).push({...f,pts,windows,outline:f.outline||f.pts})
 }
 }
 return ordered(back).concat(root,ordered(front))
 }
 let all=faces.flatMap(f=>f.pts),xs=all.map(p=>p[0]),ys=all.map(p=>p[1]),x=Math.min(...xs),y=Math.min(...ys),W=Math.max(...xs)-x,H=Math.max(...ys)-y,k=Math.min(990/W,670/H)
 ctx.clearRect(0,0,ctx.canvas.width,ctx.canvas.height);ctx.save();ctx.scale(ctx.canvas.width/1200,ctx.canvas.height/800);ctx.translate(600-(x+W/2)*k,400-(y+H/2)*k);ctx.scale(k,k)
 for(let f of ordered(faces.filter(f=>Math.abs(f.normal[2])>.001))){
 ctx.beginPath()
 for(let pts of [f.pts,...f.windows]){pts.forEach(([x,y],j)=>j?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath()}
 let L=Math.max(-1,Math.min(1.4,f.lum))
 window.packageSurface(ctx,net,f.n,f.basis,L,yaw+t*.28,k,[f.pts,...f.windows])
 ctx.strokeStyle='#453389';ctx.lineWidth=1.65/k;if(f.outline){
 ctx.save();ctx.clip('evenodd');ctx.beginPath();f.outline.forEach(([x,y],j)=>j?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.stroke();ctx.restore()
 }else ctx.stroke()
 }
 ctx.restore()
}
const dialog=document.createElement('dialog');dialog.className='assembly'
dialog.innerHTML='<header><strong></strong><button type="button">닫기</button></header><canvas width="1200" height="800" aria-label="조립 과정"></canvas><div class="transport"><button class="play">재생</button><input type="range" aria-label="조립 진행률" min="0" max="1000" value="0"><output></output></div><label>좌우 회전 <input type="range" min="-180" max="180" value="0"></label><p>접힘과 결합 순서를 보여 주는 구조 예시입니다. 접착·부자재 부착은 생략했습니다.</p>'
document.body.append(dialog)
const q=s=>dialog.querySelector(s),ctx=q('canvas').getContext('2d'),play=q('.play'),slider=q('input'),turn=q('label input')
let model,t=0,raf=0,start;
function paint(){draw(ctx,model,t,+turn.value*pi/180);if(flat.hidden)editor.highlight();slider.value=Math.round(t*1000);q('output').textContent=Math.round(t*100)+'%'}
function stop(){cancelAnimationFrame(raf);raf=0;play.textContent=t===1?'다시 재생':'재생'}
function tick(now){t=Math.max(0,Math.min(1,(now-start)/5600));paint();if(t<1)raf=requestAnimationFrame(tick);else stop()}
play.onclick=()=>{if(raf)return stop();if(t===1)t=0;start=performance.now()-5600*t;play.textContent='일시정지';raf=requestAnimationFrame(tick)}
slider.oninput=()=>{t=slider.value/1000;stop();paint()}
turn.oninput=paint;q('header button').onclick=()=>dialog.close();dialog.onclose=()=>{if(!dialog.open)stop()}
dialog.querySelector('header').insertAdjacentHTML('afterend','<div class="work"><div class="preview"></div><div class="settings"></div></div>')
const preview=q('.preview'),panel=q('.settings'),stageCanvas=q('canvas')
preview.append(stageCanvas,q('.transport'),q('label'))
preview.insertAdjacentHTML('afterbegin','<div class="tabs"><button aria-pressed="true">입체</button><button aria-pressed="false">전개도</button><small></small></div>')
stageCanvas.insertAdjacentHTML('afterend','<canvas hidden width="1200" height="900" aria-label="치수를 적용한 전개도"></canvas>')
const flat=q('canvas[hidden]'),tabs=[...preview.querySelectorAll('button[aria-pressed]')]
panel.innerHTML=`<div class="toolrow"><b>본체 치수 · mm</b><button class="reset">사양 초기화</button></div>
<div class="dims">${['가로','세로','높이'].map(s=>'<label>'+s+'<input inputmode="decimal" type="number" min="1" max="9999" step="0.1" required></label>').join('')}</div>
<small role="alert"></small>
${['종이','인쇄','후가공'].map((name,i)=>'<label>'+name+'<select>'+window.packOptions[i].map(s=>'<option>'+s+'</option>').join('')+'</select></label>').join('')}
<div class="specnote">세로는 앞뒤 폭입니다. 손잡이와 지붕은 높이에서 제외합니다. 업로드한 그림은 원본 색상으로 표시하며 박은 불투명 영역에 적용합니다.</div>`
q('p').textContent='색과 질감은 화면용 예시입니다. 전개도는 접착 여유와 종이 두께를 보정하기 전의 참고용 도면입니다.'
let source
const inputs=[...panel.querySelectorAll('input')],selects=[...panel.querySelectorAll('select')],keys=['paper','ink','finish']
function tab(isFlat){
 stop();flat.hidden=!isFlat;stageCanvas.hidden=isFlat
 q('.transport').hidden=turn.parentElement.hidden=isFlat
 tabs.forEach((b,i)=>b.setAttribute('aria-pressed',i===+isFlat))
 if(isFlat){
  const fc=flat.getContext('2d');fc.clearRect(0,0,1200,900);fc.drawImage(source,0,0);editor.highlight()
 }else{t=1;stop();paint()}
}
tabs[0].onclick=()=>tab(false);tabs[1].onclick=()=>tab(true)
function refresh(){
 const invalid=inputs.some(el=>!el.validity.valid)
 panel.querySelector('small').textContent=invalid?'1~9,999 mm 사이에서 소수 첫째 자리까지 입력하세요.':''
 if(!invalid)source.spec.size=inputs.map(el=>el.valueAsNumber)
 selects.forEach((s,i)=>source.spec[keys[i]]=s.selectedIndex)
 source.ensureDrawing(true);model=source.geometry;source.syncSample?.()
 q('.tabs small').textContent=source.spec.size.join(' × ')+' mm'
 if(!flat.hidden)tab(true);else paint()
}
function sync(){
 inputs.forEach((el,i)=>el.value=source.spec.size[i])
 selects.forEach((el,i)=>el.selectedIndex=source.spec[keys[i]])
 panel.querySelector('small').textContent=''
}
panel.oninput=refresh
q('.reset').onclick=()=>{
 source.spec={...source.spec,size:[...source.defaults],paper:0,ink:1,finish:0}
 turn.value=0;sync();refresh();editor.init(source);tab(!flat.hidden)
}
function openCard(card,animate){
 stop();turn.value=0;source=card.querySelector('canvas');source.ensureDrawing();model=source.geometry
 q('strong').textContent=card.querySelector('strong').textContent
 q('.tabs small').textContent=source.spec.size.join(' × ')+' mm'
 sync();dialog.showModal();dialog.scrollTop=0
 editor.init(source);flat.hidden=true;stageCanvas.hidden=false
 stageCanvas.width=Math.min(1200,3*Math.ceil(stageCanvas.clientWidth*Math.min(Math.max(devicePixelRatio,1.5),2)/3))
 stageCanvas.height=stageCanvas.width*2/3
 tab(false)
 if(animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches){t=0;paint();play.click()}
}
const editor=window.createArtworkEditor({dialog,panel,flat,stageCanvas,refresh,stop,inputs,tab,async capture(canvas){
 canvas.ensureDrawing()
 const image=document.createElement('canvas')
 image.width=900;image.height=600
 const yaw=source===canvas?+turn.value:0
 draw(image.getContext('2d'),{...canvas.geometry},1,yaw*pi/180)
 const encode=c=>new Promise((ok,fail)=>c.toBlob(b=>b&&b.size<380000?ok(b):fail(Error('preview')),'image/webp',.82))
 const solid=encode(image),plan=encode(canvas)
 return {solid:await solid,plan:await plan,yaw}
}})
window.attachExports({dialog,preview,stop,valid:editor.valid,source:()=>source,render:ctx=>{
 const copy={...model}
 draw(ctx,copy,1,+turn.value*pi/180)
}})
document.querySelectorAll('.models details').forEach(card=>{
 const sample=card.querySelector('.guide a[href="request.html"]')
 function syncSample(){
  const canvas=card.querySelector('canvas'),{size,paper,ink,finish}=canvas.spec
  sample.href='request.html#sample='+[+canvas.dataset.net,...size,paper,ink,finish].join(',')
 }
 if(sample){
  sample.addEventListener('click',e=>{
   const canvas=card.querySelector('canvas')
   e.preventDefault();editor.transfer(canvas,'sample')
  })
  syncSample();sample.addEventListener('click',syncSample);card.querySelector('canvas').syncSample=syncSample}
 const btn=document.createElement('button');btn.className='fold';btn.textContent='조립 모션';card.querySelector('.drawing').append(btn)
 const edit=document.createElement('button');edit.className='configure';edit.textContent='치수 · 소재 · 디자인 편집'
 card.querySelector('.drawing').after(edit)
 btn.onclick=()=>openCard(card,true)
 edit.onclick=()=>openCard(card,false)
})
})();
