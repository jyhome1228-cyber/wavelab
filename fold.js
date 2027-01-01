(()=>{
const pi=Math.PI,Q=pi/2,C=Math.cos,S=Math.sin;
const ease=t=>t<0?0:t>1?1:t*t*(3-2*t)
function rotate(p,a,b,r,origin=0,z=0){
 let x=p[a]-origin,y=p[b]-z;p[a]=origin+x*C(r)-y*S(r);p[b]=z+x*S(r)+y*C(r)
}
const X=(p,r,y=0)=>rotate(p,1,2,r,y),Y=(p,r,x=0)=>rotate(p,0,2,r,x)
function draw(ctx,net,t,yaw){
 const {cuts,holes,i}=net;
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
 if(v< -extent)X(p,(roof?-1:1)*Q*stage(.66,.94)*(roof?.5:1),-extent)
 if(!(i===9&&u>w+depth)&&!(roof&&side))X(p,bag?pi*lift:roof?Q*.5*finish:Q*(side?stage(.51,.69):finish))
 }
 if(v>d){
 if(v>d+depth)X(p,-Q*stage(.57,.74),d+depth)
 X(p,-Q*(side?stage(.48,.62):stage(.60,u<w?.79:.74)),d)
 }
 roll(p,u,w,depth)
 }else if(drawer&&v>126){
 p[0]+=40;p[1]-=140;roll(p,u+40,85,43);
 // Align the sleeve beyond the tray before sliding it onto the long axis.
 const clear=stage(.08,.38),align=stage(.38,.68),slide=stage(.69,1),length=i===5?87:104
 rotate(p,0,1,-Q*align)
 p[0]+=-40-80*clear+(120+(w-length)/2)*slide
 p[1]+=140-56.5*align;p[2]+=41.5*align
 }else if(book&&v>d+h){
 const a=d+h+16;p[1]-=a
 if(v>a+2*d+h)X(p,Q*finish,2*d+h)
 if(v>a+d+h)X(p,Q*stage(.69,1),d+h)
 if(v>a+d)X(p,Q*stage(.53,.75),d)
 p[1]+=a*(1-stage(.12,.52));p[2]-=1.2*stage(0,.1)
 }else if(mailer&&v< -h){
 if(u<0||u>w)Y(p,(u<0?-1:1)*Q*lift,u<0?0:w)
 if(v< -h-d)X(p,-Q*lift,-h-d)
 X(p,-Q*stage(.73,1),-h);X(p,-Q*stage(.31,.61))
 }else if(i===10&&u>w+h){
 let n=u>w+h+33?1:0,a=w+h+12+n*24;Y(p,Q*stage(.06,.32),a);p[2]+=36*(stage(.18,.36)-stage(.59,.72));p[0]+=((n+1)*w/3-a)*stage(.36,.59)
 }else if(!book&&!mailer&&!drawer&&u>w+(i===4?2*h:h)){
 let a=118+(i===4?2*h:h)+(i===4?60:43),mid=i===22&&v>110;
 p[0]-=a;p[1]-=mid?135:0;
 tray(p,u-a,v-(mid?135:0),mid?110:122,mid?74:86,mid?13:23,mid?1:-1)
 const align=mid?stage(.37,.58):stage(.49,.81)
 p[0]+=a*(1-align)+(mid?4:-2)*align;p[1]+=(mid?135:0)*(1-align)+(mid?4:-2)*align
 p[2]+=mid?(h+20)*body-34*stage(.58,.77):(h+48)*body-47*stage(.81,1)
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
 const inner=carton?(u>2*w+2*depth||v< -depth||v>d+depth||v<0&&sidePanel()||v>d&&sidePanel()):(!drawer||v<126)&&(u<0||u>w)&&(v<0||v>d)&&b-a<h&&r-l<=h
 function sidePanel(){return u>w&&u<w+depth||u>2*w+depth}
 const bias=inner?-.23*stage(.48,.83):0
 for(const ring of [pts,...windows])for(const p of ring)p[2]+=bias
 return {pts,windows,normal:[nx,ny,nz],lum,accent:carton?v<0||n===1:drawer?v>126:book?v>d+h:mailer?v< -h:u>w+(i===4?2*h:h)}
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
 ctx.fillStyle=f.accent?'hsl(250 82% '+(54+13*L)+'%)':'hsl(244 48% '+(81+12*L)+'%)'
 ctx.fill('evenodd');ctx.strokeStyle='#453389';ctx.lineWidth=1.65/k;if(f.outline){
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
function paint(){draw(ctx,model,t,+turn.value*pi/180);slider.value=Math.round(t*1000);q('output').textContent=Math.round(t*100)+'%'}
function stop(){cancelAnimationFrame(raf);raf=0;play.textContent=t===1?'다시 재생':'재생'}
function tick(now){t=Math.max(0,Math.min(1,(now-start)/5600));paint();if(t<1)raf=requestAnimationFrame(tick);else stop()}
play.onclick=()=>{if(raf)return stop();if(t===1)t=0;start=performance.now()-5600*t;play.textContent='일시정지';raf=requestAnimationFrame(tick)}
slider.oninput=()=>{t=slider.value/1000;stop();paint()}
turn.oninput=paint;q('header button').onclick=()=>dialog.close();dialog.onclose=()=>{if(!dialog.open)stop()}
document.querySelectorAll('.models details').forEach(card=>{
 const btn=document.createElement('button');btn.className='fold';btn.textContent='조립 모션';card.querySelector('.drawing').append(btn)
 btn.onclick=()=>{stop();t=0;turn.value=0;const netCanvas=card.querySelector('canvas');netCanvas.ensureDrawing?.();model=netCanvas.geometry;q('strong').textContent=card.querySelector('strong').textContent+' 조립';dialog.showModal();const c=q('canvas');c.width=Math.min(1200,3*Math.ceil(c.clientWidth*Math.min(devicePixelRatio,2)/3));c.height=c.width*2/3;paint();if(!matchMedia('(prefers-reduced-motion: reduce)').matches)play.click()}
})
})();
