import {Bytes,doc,collection,writeBatch} from 'https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js'

// Originals stay inside the same admin-only read boundary. The visible
// request is committed with the last batch so partial uploads never appear.
const block=720*1024
const bytes=async blob=>Bytes.fromUint8Array(new Uint8Array(await blob.arrayBuffer()))
async function digest(file){
 const hash=await crypto.subtle.digest('SHA-256',await file.arrayBuffer())
 return Array.from(new Uint8Array(hash),n=>n.toString(16).padStart(2,'0')).join('')
}
export async function submitRequest(db,data,attachments){
 const {files,preview}=attachments.lock()
 const requests=collection(db,'projectRequests'),receipt=doc(requests)
 const types=data.projectTypes.slice(),idx=Math.max(0,types.findIndex(v=>['인쇄·양산','샘플제작'].includes(v)))
 const job={version:2,label:types[idx],artwork:[],spec:window.packSummary||''}
 if(preview)job.preview={solid:await bytes(preview.solid),plan:await bytes(preview.plan),yaw:preview.yaw}
 if(files.length||job.spec||preview)types[idx]=job
 const total=files.reduce((n,f)=>n+f.file.size,0)
 let batch=writeBatch(db),count=0,sent=0
 for(const [i,{file,...placement}] of files.entries()){
  const parts=Math.ceil(file.size/block)
  const meta={...placement,name:file.name,size:file.size,parts,hashes:[]}
  job.artwork.push(meta)
  for(let part=0;part<parts;part++){
   if(count===4){
    await batch.commit();batch=writeBatch(db);count=0
    attachments.progress(Math.floor(100*sent/total))
   }
   const slice=file.slice(part*block,(part+1)*block)
   meta.hashes.push(await digest(slice))
   const payload={version:2,parent:receipt.id,index:i,part,bytes:await bytes(slice)}
   batch.set(doc(requests,'~'+receipt.id+'_'+i+'_'+part),{
    ...data,company:'',description:'AESOST / attachment segment',budget:'',schedule:'',projectTypes:[payload]
   })
   sent+=slice.size;count++
  }
 }
 batch.set(receipt,{...data,projectTypes:types})
 await batch.commit()
 return {id:receipt.id,count:files.length}
}
