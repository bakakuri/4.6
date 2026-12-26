'use strict';
// Two explicit speeds. No audio is sent to any service by this application.
window.TTSV16=(()=>{
 const RATE=Object.freeze({normal:1,slow:0.65});
 const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 function play(text,mode='normal',cachedId=''){
  text=typeof text==='string'?text.trim():'';
  if(!text||text.length>1000||!Object.prototype.hasOwnProperty.call(RATE,mode))return false;
  const n=window.DeutschNative,a=window.StudyAudio;
  try{
   if(a?.getRecordingState?.()==='recording')return false;
   if(n){
    // Use existing device-only recordings when available, even if the TTS voice was removed.
    if(cachedId&&a?.hasAudio?.(cachedId)&&a?.playAudioAtRate){
      n.stopSpeech?.();a.playAudioAtRate(cachedId,mode);return true;
    }
    a?.stopPlayback?.();
    if(n.speakAtRate){n.speakAtRate(text,mode);return true;}
    // An older native bridge can't implement slow synthesis reliably.
    if(mode==='normal'&&n.speak){n.speak(text);return true;}
    return false;
   }
   // Retain the existing browser-preview fallback; prefer a local German voice if available.
   // Native Android never falls back to browser speech.
   if(!window.speechSynthesis||typeof window.SpeechSynthesisUtterance!=='function')return false;
   const utterance=new window.SpeechSynthesisUtterance(text);
   utterance.lang='de-DE';utterance.rate=RATE[mode];
   const voices=window.speechSynthesis.getVoices?.()||[];
   const voice=voices.find(v=>v.localService&&/^de-DE$/i.test(v.lang))||voices.find(v=>v.localService&&/^de(?:-|$)/i.test(v.lang));
   if(voice)utterance.voice=voice;
   window.speechSynthesis.cancel();window.speechSynthesis.speak(utterance);return true;
  }catch{return false;}
 }
 function buttons(text,{className='speech',label='♪ მოსმენა',cachedId=''}={}){
  const cls=String(className).split(/\s+/);
  const inline=cls.includes('inline');
  const full=cls.includes('primary')||cls.includes('secondary');
  const card=cls.includes('card-speech');
  const wrap=['tts-v16',inline?'tts-v16-inline':'',full?'tts-v16-full':'',card?'tts-v16-card':''].filter(Boolean).join(' ');
  const cache=cachedId?' data-id="'+escape(cachedId)+'"':'';
  return '<span class="'+wrap+'" role="group" aria-label="გერმანული გამოთქმის სიჩქარე"><button type="button" class="'+escape(className)+' tts-v16-normal" data-act="speak" data-text="'+escape(text)+'" data-rate="normal"'+cache+' aria-label="ჩვეულებრივი სიჩქარით მოსმენა">'+escape(label)+'</button><button type="button" class="tts-v16-slow '+(full?'secondary':'speech')+'" data-act="tts-v16-speak" data-text="'+escape(text)+'" data-rate="slow"'+cache+' aria-label="ნელი სიჩქარით მოსმენა">'+(inline?'ნელა':'ნელა · 0.65×')+'</button></span>';
 }
 function action(b){
  if(!['speak','tts-v16-speak'].includes(b?.dataset?.act))return false;
  const ok=play(b.dataset.text,b.dataset.rate||'normal',b.dataset.id||'');
  if(!ok){
   // A concise accessible status without replacing the containing screen (or revealing dictation text).
   const old=b.parentElement?.querySelector('.tts-v16-error');
   if(old)old.remove();
   const notice=document.createElement('span');notice.className='tts-v16-error';notice.setAttribute('role','status');
   let recording=false;try{recording=window.StudyAudio?.getRecordingState?.()==='recording'}catch{}
   notice.textContent=recording?'ჯერ დაასრულე ხმის ჩაწერა.':'ხმა მიუწვდომელია.';
   b.parentElement?.append(notice);
   setTimeout(()=>notice.remove(),3500);
  }
  return true;
 }
 return Object.freeze({play,buttons,action,RATE});
})();
