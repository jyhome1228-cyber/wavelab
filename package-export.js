(()=>{
const canvas=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h})
const blob=(c,type)=>new Promise((ok,fail)=>c.toBlob(b=>b?ok(b):fail(Error()),type,.96))
// A4 landscape. Embed the rendered sheet once, with byte offsets measured in the final PDF.
function pdf(jpg,w,h){
 const parts=[],offsets=[0];let bytes=0
 function put(s){const v=typeof s==='string'?new TextEncoder().encode(s):s;parts.push(v);bytes+=v.size??v.byteLength}
 function object(s){offsets.push(bytes);put(offsets.length-1+' 0 obj\n'+s+'\nendobj\n')}
 put('%PDF-1.4\n%âãÏÓ\n')
 object('<< /Type /Catalog /Pages 2 0 R >>')
 object('<< /Type /Pages /Kids [3 0 R] /Count 1 >>')
 object('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 841.89 595.28] /Resources << /XObject << /Sheet 5 0 R >> >> /Contents 4 0 R >>')
 const op='q 841.89 0 0 595.28 0 0 cm /Sheet Do Q'
 object('<< /Length '+op.length+' >>\nstream\n'+op+'\nendstream')
 offsets.push(bytes)
 put('5 0 obj\n<< /Type /XObject /Subtype /Image /Width '+w+' /Height '+h+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+jpg.size+' >>\nstream\n')
 put(jpg);put('\nendstream\nendobj\n')
 const xref=bytes
 put('xref\n0 6\n0000000000 65535 f \n')
 for(const n of offsets.slice(1))put(String(n).padStart(10,'0')+' 00000 n \n')
 put('trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n'+xref+'\n%%EOF\n')
 return new Blob(parts,{type:'application/pdf'})
}
function sheet(src,name){
 const c=canvas(2526,1786),ctx=c.getContext('2d'),{size,paper,ink,finish}=src.spec
 const label=(s,x,y,sz,color='#201c35',weight=500)=>{
  ctx.fillStyle=color;ctx.font=weight+' '+sz+'px Pretendard, sans-serif';ctx.fillText(s,x,y)
 }
 const rule=(y)=>{ctx.fillStyle='#dad6ed';ctx.fillRect(105,y,2316,3)}
 const purple='#6246df'
 ctx.fillStyle='#fff';ctx.fillRect(0,0,c.width,c.height)
 label('AESOST',105,117,60,purple,800);label('PACKAGE DESIGN',400,114,30,purple,600)
 ctx.textAlign='right';label('전개도 검토용   ·   NOT TO SCALE',2421,113,32);ctx.textAlign='left'
 rule(162)
 const net=canvas(2400,1800);src.renderPlan(net)
 ctx.drawImage(net,0,130,2400,1620,70,245,1866,1259.55)
 const x=1958
 label('제작 사양',x,324,43,purple,700)
 const info=[['패키지 구조',name],['가로 × 세로 × 높이',size.join(' × ')+' mm'],['종이',packOptions[0][paper]],['인쇄',packOptions[1][ink]],['후가공',packOptions[2][finish]]]
 info.forEach(([a,b],i)=>{
  const y=420+i*167
  label(a,x,y,30,'#655f7c');ctx.font='600 42px Pretendard, sans-serif'
  label(b,x,y+68,Math.min(42,42*450/ctx.measureText(b).width),'#201c35',600)
 })
 for(const [n,color,title] of [[0,'#39334e','재단선'],[1,purple,'접는 선']]){
  const y=1310+n*78
  ctx.beginPath();ctx.strokeStyle=color;ctx.lineWidth=5;ctx.setLineDash(n?[24,14]:[]);ctx.moveTo(x,y);ctx.lineTo(x+128,y);ctx.stroke();label(title,x+156,y+12,34)
 }
 rule(1570);label('표기한 치수는 본체 기준입니다. 실제 제작 전에는 종이 두께, 접착 여유, 인쇄 도련을 반영한 칼선을 별도로 확인하세요.',105,1668,32)
 ctx.textAlign='right';label('aesost.com',2421,1668,35,purple,600)
 return c
}
window.attachExports=({dialog,preview,stop,valid,source,render})=>{
 const bar=document.createElement('div');bar.className='downloads'
 bar.innerHTML='<button>입체 PNG 저장</button><button>전개도 PDF 저장</button><span role="status"></span>'
 preview.append(bar)
 const controls=bar.querySelectorAll('button'),status=bar.querySelector('span')
 controls.forEach((btn,i)=>btn.onclick=async()=>{
  if(!valid())return
  const src=source(),name=dialog.querySelector('strong').textContent,base='AESOST_'+name+'_'+src.spec.size.join('x')+'mm'
  controls.forEach(b=>b.disabled=true);status.textContent='저장 준비 중…'
  try{
   if(i)await document.fonts.ready
   const c=i?sheet(src,name):canvas(2400,1600)
   if(!i){stop();render(c.getContext('2d'))}
   const data=i?pdf(await blob(c,'image/jpeg'),c.width,c.height):await blob(c,'image/png')
   const link=document.createElement('a')
   link.href=URL.createObjectURL(data);link.download=base+(i?'_전개도.pdf':'.png');document.body.append(link);link.click();link.remove()
   setTimeout(()=>URL.revokeObjectURL(link.href),60000)
   status.textContent=''
  }catch{status.textContent='파일을 만들 수 없습니다. 다시 시도해 주세요.'}
  finally{controls.forEach(b=>b.disabled=false)}
 })
}
})()
