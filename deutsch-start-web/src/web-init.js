WebStore.ready.then(()=>{const s=document.createElement('script');s.src='app.js';document.head.appendChild(s);});
document.addEventListener('ds-storage-error',()=>{let el=document.getElementById('web-storage-warning');if(el)return;el=document.createElement('div');el.id='web-storage-warning';el.setAttribute('role','alert');el.textContent='პროგრესი ვერ შეინახა. შეინახე სარეზერვო ასლი პროფილიდან.';el.style.cssText='position:fixed;bottom:100px;left:8px;right:8px;z-index:1000;background:#fff2df;padding:12px;border-radius:12px;color:#653a14';document.body.appendChild(el)});
if('serviceWorker' in navigator&&location.protocol!=='file:')addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));

// Public Android APK is the same signed release, separate from the browser app.
document.addEventListener('click',e=>{const el=e.target.closest('.web-apk-download');if(el)el.setAttribute('download','Deutsch-Start-v1.9.apk')});
