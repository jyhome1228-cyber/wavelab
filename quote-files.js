(()=>{
 const box=document.querySelector('#quoteFiles'),q=s=>box.querySelector(s)
 const input=q('input'),add=q('[data-add]'),remove=q('[data-remove-all]'),msg=q('p'),list=q('[data-files]'),views=q('[data-preview]')
 const id=new URL(location.href).searchParams.get('art'),size=()=>files.reduce((sum,row)=>sum+row.file.size,0)
 const format=n=>n<1048576?Math.ceil(n/1024)+' KB':(n/1048576).toFixed(2)+' MB'
 let files=[],preview=null,busy=false,missing=false,urls=[]
 const valid=()=>size()<=104857600&&files.length<=20
 function render(){
  add.disabled=busy||missing;remove.disabled=busy;remove.hidden=!files.length&&!preview&&!missing
  list.replaceChildren()
  for(const row of files){
   const item=document.createElement('div'),name=document.createElement('span'),btn=document.createElement('button')
   item.style.cssText='display:flex;align-items:center;gap:12px;justify-content:space-between;border-bottom:1px solid #eeeaf6;padding:8px 0;font-size:14px'
   name.style.overflowWrap='anywhere'
   name.textContent=row.face+' · '+row.file.name+' ('+format(row.file.size)+')'
   btn.type='button';btn.textContent='제외';btn.disabled=busy
   btn.style.cssText='background:white;flex:none;color:#5430b8;border:0;padding:10px;cursor:pointer'
   btn.onclick=()=>{
    files=files.filter(f=>f!==row)
    const removed=preview&&row.face!=='작업 원본'
    if(removed)preview=null
    render();persist()
    if(removed)msg.textContent+=' 제외한 디자인이 담긴 미리보기도 함께 제외했습니다.'
   }
   item.append(name,btn);list.append(item)
  }
  views.replaceChildren();urls.forEach(u=>URL.revokeObjectURL(u));urls=[]
  if(preview)for(const key of ['solid','plan']){
   const img=new Image();img.alt=key==='solid'?'입체 시뮬레이션':'전개도'
   img.style.cssText='width:calc(50% - 4px);max-width:235px;aspect-ratio:1.5;object-fit:contain;background:#f7f6fc;margin-top:12px'
   img.src=URL.createObjectURL(preview[key]);urls.push(img.src);views.append(img)
  }
  msg.textContent=busy?'파일 준비 중…':missing?'임시 파일이 만료되었거나 사양이 다릅니다. 다시 연결하거나 전체 제외를 눌러 주세요.':
    !valid()?'첨부 한도를 초과했습니다. 파일을 제외해 주세요.':(files.length?'총 '+format(size())+' · ':'')+(preview?'입체 이미지와 전개도도 전송됩니다.':'문의 전송 시 원본이 첨부됩니다.')
 }
 function persist(){
  if(id)artworkTransfer.update(id,{files,preview,spec:location.hash.split('=')[1]}).catch(()=>{msg.textContent='첨부 변경 사항은 새로고침하면 사라질 수 있습니다.'})
 }
 function clear(){
  files=[];preview=null;missing=false;busy=false;render()
  if(id){artworkTransfer.remove(id);const u=new URL(location.href);u.searchParams.delete('art');history.replaceState(null,'',u)}
 }
 remove.onclick=()=>{if(!busy)clear()}
 add.onclick=()=>input.click()
 input.onchange=()=>{
  const chosen=Array.from(input.files);input.value=''
  if(busy||missing)return
  if(chosen.some(f=>!f.size||!(/\.(ai|psd|psb|pdf|eps|indd|tiff?|jpe?g|png|webp|zip)$/i.test(f.name)))){msg.textContent='지원 형식과 파일 크기를 확인하세요. 선택한 파일은 추가되지 않았습니다.';return}
  if(size()+chosen.reduce((a,b)=>a+b.size,0)>104857600||files.length+chosen.length>20){msg.textContent='최대 20개, 합계 100 MB까지 가능합니다. 선택한 파일은 추가되지 않았습니다.';return}
  files.push(...chosen.map(file=>({file,face:'작업 원본'})));render();persist()
 }
 window.quoteFiles={
  ready:()=>!busy&&!missing&&valid(),clear,
  lock(){busy=true;render();return {files,preview}},
  progress(n){msg.textContent='원본 전송 중 · '+n+'%'},
  unlock(){busy=false;render()}
 }
 busy=!!id;render()
 if(id)artworkTransfer.read(id).then(value=>{
  if(Array.isArray(value)){files=value;return}
  if(!value.files||!value.spec||value.spec!==location.hash.split('=')[1])throw Error()
  files=value.files;preview=value.preview
 }).catch(()=>{missing=true}).finally(()=>{busy=false;render()})
})()
