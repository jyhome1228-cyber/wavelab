import {doc,getDoc} from 'https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js'
const elem=(tag,text)=>{const el=document.createElement(tag);if(text)el.textContent=text;return el}
async function original(db,id,index,a,update){
 if(!Number.isInteger(a.parts)||a.parts<1||a.parts>143||a.parts!==a.hashes?.length||a.size>104857600)throw Error()
 const chunks=[]
 for(let start=0;start<a.parts;start+=3){
  await Promise.all(Array.from({length:Math.min(3,a.parts-start)},async(_,k)=>{
   const part=start+k
   const snap=await getDoc(doc(db,'projectRequests','~'+id+'_'+index+'_'+part))
   const piece=snap.data()?.projectTypes?.[0]
   if(piece?.parent!==id||piece.index!==index||piece.part!==part)throw Error()
   const raw=piece.bytes.toUint8Array()
   const hash=await crypto.subtle.digest('SHA-256',raw)
   const hex=Array.from(new Uint8Array(hash),n=>n.toString(16).padStart(2,'0')).join('')
   if(hex!==a.hashes[part])throw Error()
   chunks[part]=raw
  }))
  update(Math.floor(chunks.length/a.parts*100))
 }
 const file=new Blob(chunks,{type:'application/octet-stream'})
 if(file.size!==a.size)throw Error()
 return file
}
export function renderArtwork(db,item,body,dialog){
 const job=item.job,spec=job?.spec||item.description?.match?.(/^\[패키지 견적 사양\]\n([\s\S]*?)\n\[요청 사항\]/)?.[1]
 if(!spec&&!item.artwork.length&&!job?.preview)return
 const section=elem('section');section.className='order-art'
 const urls=[]
 dialog.addEventListener('close',()=>urls.forEach(url=>URL.revokeObjectURL(url)),{once:true})
 section.append(elem('strong','제작 사양 · '+item.id))
 if(spec)section.append(elem('div',String(spec)))
 if(job?.preview){
  const row=elem('div');row.className='art-row'
  for(const [key,title] of [['solid','입체 시뮬레이션'],['plan','전개도']]){
   const buffer=job.preview[key]?.toUint8Array?.()
   if(!buffer)continue
   const link=elem('a'),img=elem('img')
   link.href=img.src=URL.createObjectURL(new Blob([buffer],{type:'image/webp'}));urls.push(img.src)
   img.alt=title;link.download=item.id+'_'+title+'.webp'
   link.append(img,elem('span',title+' 저장'));row.append(link)
  }
  section.append(row)
 }
 if(item.artwork.length)section.append(elem('strong','디자인 첨부파일 · '+item.artwork.length))
 item.artwork.forEach((a,index)=>{
  if(!a||typeof a.name!=='string')return
  const btn=elem('button'),row=elem('div'),subtitle=elem('small')
  btn.type='button'
  const size=a.size||a.bytes?.toUint8Array?.().length||0
  const label=a.face+' · '+a.name+' · '+(size>=1048576?(size/1048576).toFixed(2)+' MB':Math.ceil(size/1024)+' KB')+' · 다운로드'
  btn.textContent=label
  btn.onclick=async()=>{
   btn.disabled=true
   try{
    const file=job?await original(db,item.id,index,a,n=>btn.textContent='원본 확인 중 '+n+'%'):new Blob([a.bytes.toUint8Array()],{type:'application/octet-stream'})
    if(!row.isConnected||!dialog.open)return
    const link=elem('a');link.href=URL.createObjectURL(file)
    const name=a.name.replace(/[\\/:*?"<>|\x00-\x1f\u202a-\u202e\u2066-\u2069]/g,'_')
    link.download=/\.(ai|psd|psb|pdf|eps|indd|tiff?|jpe?g|png|webp|zip)$/i.test(name)?name:'design.bin'
    document.body.append(link);link.click();link.remove()
    setTimeout(()=>URL.revokeObjectURL(link.href),60000);btn.textContent=label
   }catch{btn.textContent=a.name+' · 원본 확인 실패 · 다시 다운로드'}
   finally{btn.disabled=false}
  }
  row.append(btn)
  if(Number.isFinite(a.x)){
   subtitle.textContent='가로 '+a.x+'% · 세로 '+a.y+'% · 크기 '+a.scale+'% · 회전 '+a.rotation+'°'
   row.append(subtitle)
  }
  section.append(row)
 })
 body.prepend(section)
}
