/* Browser-only microphone recording. Never uploads recordings. */
if(navigator.mediaDevices?.getUserMedia&&window.MediaRecorder){
 window.StudyAudio=(()=>{
  let recorder=null,stream=null,chunks=[],blob=null,player=null,url='',rstate='idle',busy=false,timer=null,notice='';
  const changed=()=>window.onStudyAudioChanged?.();
  function stopPlayback(){if(player){player.pause();player=null}if(rstate==='playing'){rstate=blob?'recorded':'idle';changed()}}
  async function startRecording(){if(busy||rstate==='recording')return;busy=true;stopPlayback();try{window.speechSynthesis?.cancel();stream=await navigator.mediaDevices.getUserMedia({audio:true});recorder=new MediaRecorder(stream);chunks=[];recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};recorder.onstop=()=>{clearTimeout(timer);stream?.getTracks().forEach(t=>t.stop());stream=null;blob=new Blob(chunks,{type:recorder.mimeType||'audio/webm'});rstate=blob.size?'recorded':'idle';changed()};recorder.start();rstate='recording';timer=setTimeout(stopRecording,60000);notice='';changed()}catch{notice='მიკროფონი მიუწვდომელია. შეამოწმე ბრაუზერის ნებართვა.';stream?.getTracks().forEach(t=>t.stop());changed()}finally{busy=false}}
  function stopRecording(){if(recorder?.state==='recording')recorder.stop()}
  function playRecording(){if(!blob||rstate==='recording')return;stopPlayback();if(url)URL.revokeObjectURL(url);url=URL.createObjectURL(blob);player=new Audio(url);player.onended=()=>{rstate='recorded';changed()};rstate='playing';player.play().catch(()=>{rstate='recorded';changed()});changed()}
  function deleteRecording(){stopPlayback();blob=null;if(url)URL.revokeObjectURL(url);url='';rstate='idle';changed()}
  addEventListener('pagehide',()=>{stopRecording();stopPlayback();stream?.getTracks().forEach(t=>t.stop())});
  return {getRecordingState:()=>rstate,startRecording,stopRecording,playRecording,deleteRecording,stopPlayback,hasAudio:()=>false,getPackState:()=>JSON.stringify({status:'idle',message:notice||'გერმანული ხმა იყენებს ბრაუზერის TTS-ს; აუდიოფაილების პაკეტი Android აპშია.'}),makePack(){notice='აუდიოფაილების პაკეტის შექმნა Android აპშია შესაძლებელი.';changed()},cancelPack(){},clearPack(){}}
 })()
}
