(()=>{
// Keep the original files out of navigation URLs and the text-only form draft.
const key='aesost-artwork',timeout=30*60*1000
async function transaction(action){
 const db=await new Promise((resolve,reject)=>{
  const req=indexedDB.open(key,1)
  req.onupgradeneeded=()=>req.result.createObjectStore('files')
  req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)
 })
 try{return await new Promise((resolve,reject)=>{
  const tx=db.transaction('files','readwrite'),store=tx.objectStore('files')
  const cursor=store.openCursor()
  cursor.onsuccess=()=>{const c=cursor.result;if(c){if(c.value.expires<=Date.now())c.delete();c.continue()}}
  const req=action(store)
  tx.oncomplete=()=>resolve(req?.result);tx.onabort=()=>reject(tx.error)
 })}finally{db.close()}
}
window.artworkTransfer={
 async save(files){
  const id=crypto.randomUUID()
  await transaction(store=>store.put({files,expires:Date.now()+timeout},id))
  return id
 },
 update(id,files){return transaction(s=>s.put({files,expires:Date.now()+timeout},id))},
 async read(id){
  const result=await transaction(s=>s.get(id))
  if(!result||result.expires<=Date.now())throw Error()
  return result.files
 },
 remove(id){return transaction(s=>s.delete(id)).catch(()=>{})}
}
})()
