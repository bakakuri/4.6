/* Browser-only progress, portable APK-compatible backup, no remote sync. */
window.WebStore=(()=>{
 const key='deutsch-start-v1',DB='deutsch-start-web-v1';
 let db=null,raw='{}',pending=null,writing=false,failed=false;
 function open(){return new Promise(resolve=>{if(!window.indexedDB)return resolve();try{const req=indexedDB.open(DB,1);req.onupgradeneeded=()=>req.result.createObjectStore('state');req.onsuccess=()=>{db=req.result;resolve()};req.onerror=req.onblocked=()=>resolve()}catch{resolve()}})}
 function read(){return new Promise(resolve=>{if(!db)return resolve(null);try{const req=db.transaction('state').objectStore('state').get(key);req.onsuccess=()=>resolve(typeof req.result==='string'?req.result:null);req.onerror=()=>resolve(null)}catch{resolve(null)}})}
 function local(){try{return localStorage.getItem(key)}catch{return null}}
 function write(s){if(!db){try{localStorage.setItem(key,s);return Promise.resolve(true)}catch{return Promise.resolve(false)}}return new Promise(resolve=>{try{const t=db.transaction('state','readwrite');t.objectStore('state').put(s,key);t.oncomplete=()=>resolve(true);t.onabort=t.onerror=()=>resolve(false)}catch{resolve(false)}})}
 const ready=(async()=>{await open();raw=await read()||local()||'{}'})();
 async function drain(){if(writing)return;writing=true;while(pending!==null){const p=pending;pending=null;failed=!(await write(p));if(failed)document.dispatchEvent(new CustomEvent('ds-storage-error'))}writing=false}
 function save(s){raw=s;pending=s;drain();return !failed}
 async function flush(){while(writing||pending!==null){await drain();await new Promise(r=>setTimeout(r,20))}return !failed}
 function validate(input){if(!input||typeof input!=='object'||Array.isArray(input)||input.format!=='deutsch-start-backup'||input.version!==1||!input.progress||typeof input.progress!=='object'||Array.isArray(input.progress)||typeof input.avatar!=='string')throw Error('format');
  let count=0;function walk(o,d){if(d>32||++count>2000000)throw Error('limits');if(o&&typeof o==='object'){for(const k of Object.keys(o)){if(k.length>2000||['__proto__','prototype','constructor'].includes(k))throw Error('key');walk(o[k],d+1)}}}walk(input.progress,0);
  if(JSON.stringify(input.progress).length>16000000||input.avatar.length>1000000||input.avatar&&!/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(input.avatar))throw Error('limits');
  for(const k of ['words','completed','mistakes','bankDays','profile','exerciseCursor','exerciseRuns'])if(input.progress[k]!=null&&(typeof input.progress[k]!=='object'||Array.isArray(input.progress[k])))throw Error('schema');
  const p=Engine.normalize(input.progress);p.profile.avatar=input.avatar;return p;
 }
 function exportBackup(){const p=JSON.parse(JSON.stringify(state)),avatar=avatarData();delete p.profile.avatar;const obj={format:'deutsch-start-backup',version:1,createdAt:Date.now(),progress:p,avatar};const url=URL.createObjectURL(new Blob([JSON.stringify(obj)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='Deutsch-Start-backup-'+new Date().toISOString().slice(0,10)+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000)}
 function importBackup(){const input=document.createElement('input');input.type='file';input.accept='.json,application/json';input.onchange=async()=>{try{const f=input.files[0];if(!f)return;if(f.size>48000000)throw Error('file');const p=validate(JSON.parse(await f.text()));if(!confirm('ასლიდან აღდგენა ჩაანაცვლებს ამ ბრაუზერის პროგრესს. გავაგრძელოთ?'))return;save(JSON.stringify(p));if(!await flush())throw Error('save');location.reload()}catch{alert('ასლის აღდგენა ვერ მოხერხდა. შეამოწმე ფაილი.')}};input.click()}
 return {ready,get:()=>raw,save,flush,exportBackup,importBackup,validate}
})();
