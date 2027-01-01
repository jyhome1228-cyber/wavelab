(()=>{
 const id=new URL(location.href).searchParams.get('art'),limit=900*1024
 const box=document.querySelector('#quoteFiles'),list=box.querySelector('[data-files]'),msg=box.querySelector('p'),shrink=box.querySelector('[data-shrink]'),remove=box.querySelector('[data-remove-all]')
 let files=[],busy=false,missing=false,revision=0
 const total=()=>files.reduce((a,b)=>a+b.file.size,0)
 const kb=n=>Math.ceil(n/1024)+' KB'
 function render(){
  list.replaceChildren();box.hidden=!files.length&&!missing&&!busy
  const size=total()
  msg.textContent=busy?'파일을 준비하고 있습니다.':missing?'임시 파일을 찾지 못했습니다. 시뮬레이터에서 다시 연결하거나 전체 제외를 눌러 주세요.':size>limit?'총 '+kb(size)+' · 900 KB까지 첨부할 수 있습니다. 파일을 제외하거나 WebP 축소본을 선택하세요.':'총 '+kb(size)+' · 문의 보내기를 누르면 위 파일을 함께 전송합니다.'
  shrink.hidden=busy||missing||size<=limit;remove.disabled=busy
  for(const row of files){
   const item=document.createElement('div'),name=document.createElement('span'),btn=document.createElement('button')
   item.style.cssText='display:flex;align-items:center;gap:14px;justify-content:space-between;margin:12px 0;border-bottom:1px solid #eeeaf6;padding:8px 0;font-size:14px'
   name.style.overflowWrap='anywhere'
   name.textContent=row.face+' · '+row.file.name+' ('+kb(row.file.size)+')'
   btn.type='button';btn.textContent='제외';btn.disabled=busy
   btn.style.cssText='background:white;flex:none;color:#5430b8;border:0;padding:10px'
   btn.onclick=()=>{files=files.filter(f=>f!==row);render();persist()}
   item.append(name,btn);list.append(item)
  }
 }
 function persist(){
  if(!files.length)return clear()
  artworkTransfer.update(id,files).catch(()=>{msg.textContent='이 화면에서만 변경됩니다. 새로고침 시 파일을 다시 확인하세요.'})
 }
 function clear(){
  revision++;files=[];missing=false;busy=false;render()
  if(id){artworkTransfer.remove(id);const u=new URL(location.href);u.searchParams.delete('art');history.replaceState(null,'',u)}
 }
 remove.onclick=clear
 shrink.onclick=async()=>{
  busy=true;render()
  try{
   const target=Math.floor(limit/files.length),result=[]
   for(const row of files){
    if(row.file.size<=target){result.push(row);continue}
    const im=await createImageBitmap(row.file)
    try{
     const c=document.createElement('canvas')
     let factor=Math.min(1,1800/Math.max(im.width,im.height)),blob
     for(let i=0;i<12;i++){
      c.width=Math.max(1,Math.round(im.width*factor));c.height=Math.max(1,Math.round(im.height*factor))
      c.getContext('2d').drawImage(im,0,0,c.width,c.height)
      blob=await new Promise(ok=>c.toBlob(ok,'image/webp',.88))
      if(!blob||blob.type!=='image/webp')throw Error()
      if(blob.size<=target)break
      factor*=.75
     }
     if(blob.size>target)throw Error()
     result.push({...row,file:new File([blob],row.file.name.replace(/\.[^.]+$/,'')+'-축소본.webp',{type:blob.type})})
    }finally{im.close()}
   }
   files=result;busy=false;render();persist()
  }catch{busy=false;render();msg.textContent='이 기기에서 축소하지 못했습니다. 파일을 줄이거나 제외해 주세요.'}
 }
 window.quoteFiles={
  ready:()=>!missing&&!busy&&total()<=limit,
  async encode(Bytes){
   if(!this.ready())throw Error('Attachment not ready')
   busy=true;render()
   try{return await Promise.all(files.map(async({file,...placement})=>({...placement,name:file.name,type:file.type,bytes:Bytes.fromUint8Array(new Uint8Array(await file.arrayBuffer()))})))}
   finally{busy=false;render()}
  },clear
 }
 if(!id)return
 busy=true;render()
 const current=revision
 artworkTransfer.read(id).then(rows=>{
  if(current!==revision)return
  if(!rows?.length)throw Error()
  files=rows
 }).catch(()=>{missing=true}).finally(()=>{busy=false;render()})
})()
